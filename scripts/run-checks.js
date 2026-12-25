#!/usr/bin/env node
/* ONE CHECK RUNNER: the checks a change needs, run in slices, kept as they end, and reported with their times.

     node scripts/run-checks.js [--base origin/main]            run every check the change needs, and report
     node scripts/run-checks.js [--base origin/main] --resume   the same, skipping each slice already green for this code
     node scripts/run-checks.js [--base origin/main] --plan     the slices, which need a browser, and the estimate; runs nothing
     node scripts/run-checks.js --selftest                      its own red cases, in plain node (no browser)

   WHAT IT RUNS. Exactly the list the check picker gives for the change (scripts/pick-checks.js, planFor: the same function
   its own command line prints from), nothing added and nothing left out. The comparison point is read strictly and must be
   a point git knows; given wrongly, nothing runs and it exits 2. Only the commit it names (its sha) is put into the
   commands, never the name as typed: a branch name may hold ; $ & | or a backtick, and the commands run through a shell.
   IN SLICES. A check whose file says it can be asked in parts (`[--part a|b|c]` in its own usage line, today the engine's
   check) runs as one slice per part, the parts read from that line so a part added there is a slice here. The plan is
   checked against the picker's list before anything runs: a slice missing or one too many, and nothing runs.
   AT ONCE, OR IN THE QUEUE. A slice whose check opens a browser waits for one of two browser slots, browser.lock and
   browser2.lock in the slot folder: $CHECK_SLOTS_DIR, or check-slots in the system's temporary folder. Runs that share a
   machine take turns only when they point CHECK_SLOTS_DIR at the same folder; the report's first line names the folder
   used. The slots are held with flock, so a slot is free the moment its holder ends, crashes included. A check whose
   row names a folder it builds into (`lock`: the published-site check builds into one fixed folder) holds `<that
   folder>.lock` while it runs, beside the folder it guards, so every run that builds there takes the same lock whatever
   its slot folder. Playwright is found through the caller's NODE_PATH. A check opens a browser when its own
   file or a module it requires loads Playwright, or when it starts another check that does (test/gauge.js starts the
   engine's check). Those slices go longest first, by the times kept from earlier runs; one with no kept time goes first
   of all. Every other slice starts at once, a few side by side, with no slot.
   KEPT THE MOMENT IT ENDS. Each slice writes one line the moment it ends (its exit, its seconds, its command, when it
   started) OUTSIDE the repository, under $CHECKS_DIR or ~/.cache/taller-quest-checks, filed under the code it ran on: the
   commit, the comparison point, origin/main (several checks compare with it on their own, through git merge-base), every
   comparison point a check names on its own (plants' --base origin/main, prims' BASE_REF), and anything not yet
   committed. The code is read again as each slice ends: a slice that ran while the code
   changed is not kept, and the report says so. --resume skips each slice whose last line for exactly that code is
   green, so a stop loses only the slices in progress; one that passed only alone is reported as such again. A line that
   is not exactly the shape this writes is not trusted, and its slice runs again.
   STOPPED. On SIGINT, SIGTERM or SIGHUP every slice still running is sent SIGTERM with its whole process group and given
   a few seconds to clean up after itself (a browser check closes its browser); whatever is left then is killed. Nothing
   new starts once a stop is asked, a slice that ends after it is neither kept nor counted as passed, whatever its exit,
   and the run ends with 130 and no report. On any other end it can catch, whatever is still running is killed.
   A RED IS RUN AGAIN ALONE. When every slice has ended, each red runs once more holding BOTH browser slots, so nothing
   else on the machine opens a browser beside it; the report says when one then passed alone, and a red that stays red
   carries the lines that explain it and the file that holds its whole output.
   THE REPORT gives each slice's time, the time from start to end, and what the slices' own times add up to, in plain
   words, then the list a pull request carries. The green times are kept for the next run's order and estimate. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const P = require('./pick-checks.js');
const LOCK_DIR = path.resolve(process.env.CHECK_SLOTS_DIR || path.join(os.tmpdir(), 'check-slots'));
const LOCKS = [path.join(LOCK_DIR, 'browser.lock'), path.join(LOCK_DIR, 'browser2.lock')];
/* a check's own lock sits beside the folder it guards, so it depends on that folder only */
const ownLock = folder => { if (!path.isAbsolute(String(folder))) throw new Error('a check\'s own lock names the folder it guards, in full: ' + folder); return path.resolve(folder) + '.lock'; };
const GRACE = 5000;                   // how long a stopped slice has to clean up after itself before it is killed
const AT_ONCE = 4;                    // slices with no browser that run side by side
const TIMEOUT = 30 * 60 * 1000;       // a slice that has not ended in half an hour is stopped and counts as red
const WAIT = 3000;                    // how often a slot held by someone else is tried again

/* ---------- what the command line may say, read strictly ---------- */
function readArgs(a) {
  const out = { selftest: false, resume: false, plan: false, base: 'origin/main' };
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    if (x === '--selftest') out.selftest = true;
    else if (x === '--resume') out.resume = true;
    else if (x === '--plan') out.plan = true;
    else if (x === '--base') { const v = a[i + 1]; if (!v || v.startsWith('-')) return { error: '--base needs the point to compare with after it (--base origin/main)' }; out.base = v; i++; }
    else if (x.startsWith('-')) return { error: 'it does not know ' + x + ': it takes --base <point>, --resume, --plan and --selftest' };
    else return { error: 'it was given ' + x + ' bare; a point to compare with goes after --base (--base ' + x + '), so nothing was run' };
  }
  if (out.selftest && (out.resume || out.plan || a.includes('--base'))) return { error: '--selftest is asked alone' };
  return out;
}
/* a run inside one of its own slices (the runner's self-test is a slice, and a self-test that starts the command line
   could start a whole run) is refused: only --plan, which runs nothing, is answered there */
function nested(env, A) { return !!env.RUN_CHECKS_STARTED && !A.plan && !A.selftest ? 'it was started inside one of its own slices, and a run inside a run would start its checks again, without end' : null; }
/* the comparison point, as a commit git knows; anything else is refused before the picker is asked */
function resolveBase(base, root) {
  const r = cp.spawnSync('git', ['rev-parse', '--verify', '--quiet', base + '^{commit}'], { cwd: root || ROOT, encoding: 'utf8' });
  return r.status === 0 && /^[0-9a-f]{40}$/.test(r.stdout.trim()) ? { sha: r.stdout.trim() } : { error: 'git knows no commit called ' + base + ', so there is nothing to compare with' };
}

/* ---------- the picker's list, cut into slices ---------- */
const BROWSER = /require\(\s*['"]playwright(?:-core)?['"]\s*\)/;
/* a call that starts node (or a shell) on another file: its argument list, read for the names of files it starts */
const STARTS = /\b(?:execFileSync|execFile|spawnSync|spawn|execSync|exec)\(\s*(?:process\.execPath|['"](?:node|bash)['"])\s*,\s*\[([^\]]*)\]/g;
const fileOf = cmd => { const m = /^node\s+(\S+\.js)(?:\s|$)/.exec(cmd); return m ? m[1] : null; };
/* the parts a check's own usage line offers: "[--part map|body|rest]" → ['map', 'body', 'rest'] */
function partsOf(src) {
  const m = /\[--part ([\w-]+(?:\|[\w-]+)+)\]/.exec(String(src || ''));
  return m ? m[1].split('|') : null;
}
/* ctx: { table, base, read(file) → text or '', depsOf(file) → Set of files } */
const withBase = (cmd, ctx) => cmd && ctx.base ? cmd.replace(/\{base\}/g, ctx.base) : cmd;
/* the table's row a picked command comes from: the row whose run or self-test it is, else the row of the file it starts */
function rowOf(cmd, ctx) {
  return ctx.table.find(r => withBase(r.run, ctx) === cmd || withBase(r.selftest, ctx) === cmd) || ctx.table.find(r => r.self === fileOf(cmd)) || null;
}
/* the checks of the table a file starts by name (gauge starts the engine's check): their files */
function startsOf(file, ctx) {
  const src = ctx.read(file), out = new Set(); let m;
  STARTS.lastIndex = 0;
  while ((m = STARTS.exec(src))) {
    const names = [...m[1].matchAll(/['"`]([\w./-]+\.js)['"`]/g)].map(x => path.posix.basename(x[1]));
    ctx.table.forEach(r => { if (r.self !== file && names.includes(path.posix.basename(r.self))) out.add(r.self); });
  }
  return out;
}
function usesBrowser(file, ctx, seen) {
  if (!file) return false;
  seen = seen || new Set(); if (seen.has(file)) return false; seen.add(file);
  const own = [...ctx.depsOf(file)];
  return own.some(f => BROWSER.test(ctx.read(f))) || own.some(f => [...startsOf(f, ctx)].some(g => usesBrowser(g, ctx, seen)));
}
function slicesOf(cmd, ctx) {
  const row = rowOf(cmd, ctx), file = row ? row.self : fileOf(cmd), browser = usesBrowser(file, ctx);
  const lock = row && row.lock && withBase(row.run, ctx) === cmd ? { lock: row.lock } : {};
  const parts = row && withBase(row.run, ctx) === cmd ? partsOf(ctx.read(file)) : null;
  if (parts) return parts.map(p => Object.assign({ cmd: cmd + ' --part ' + p, of: cmd, browser }, lock));
  return [Object.assign({ cmd, of: cmd, browser }, lock)];
}
function planOf(picked, ctx) { return picked.flatMap(c => slicesOf(c, ctx)); }
/* the plan against the picker's list: every picked check has every one of its slices once, and nothing else is there */
function checkPlan(picked, slices, ctx) {
  const bad = [], want = new Map();
  picked.forEach(c => slicesOf(c, ctx).forEach(s => want.set(s.cmd, c)));
  const seen = new Map(); slices.forEach(s => seen.set(s.cmd, (seen.get(s.cmd) || 0) + 1));
  want.forEach((c, s) => { if (!seen.has(s)) bad.push('the slice ' + s + ' of ' + c + ' is missing from the plan'); });
  seen.forEach((n, s) => { if (!want.has(s)) bad.push('the plan runs ' + s + ', which the picker did not ask for'); else if (n > 1) bad.push('the plan runs ' + s + ' ' + n + ' times'); });
  return bad;
}
/* the picker's list as commands to run: the comparison point put in as its sha, never as the name it was given */
function planCommands(runLines, sha) {
  if (!/^[0-9a-f]{40}$/.test(String(sha))) throw new Error('the comparison point must be a resolved commit');
  return runLines.map(l => l.split('  — ')[0].replace(/\{base\}/g, sha));
}
/* the comparison points a command names on its own, not the run's: `--base <ref>` and `BASE_REF=<branch>` (origin/<branch>) */
function ownPoints(cmds, sha) {
  const out = new Set();
  cmds.forEach(c => {
    for (const m of String(c).matchAll(/--base\s+(\S+)/g)) if (m[1] !== sha) out.add(m[1]);
    for (const m of String(c).matchAll(/\bBASE_REF=(\S+)/g)) out.add('origin/' + m[1]);
  });
  return [...out].sort();
}
function realCtx(base) {
  return { table: P.CHECKS, base, depsOf: f => P.deps(f), read: f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return ''; } } };
}

/* ---------- what is kept, outside the repository ---------- */
/* a path with every link in it followed: the real path of its nearest folder that exists, and the rest after it */
function realNearest(p) {
  let q = path.resolve(p); const rest = [];
  while (!fs.existsSync(q)) { const up = path.dirname(q); if (up === q) break; rest.unshift(path.basename(q)); q = up; }
  return path.join(fs.realpathSync(q), ...rest);
}
function isInside(root, d) {
  const rel = path.relative(realNearest(root), realNearest(d));
  return rel === '' || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel));
}
function storeDir(root) {
  const d = path.resolve(process.env.CHECKS_DIR || path.join(os.homedir(), '.cache', 'taller-quest-checks'));
  if (isInside(root, d)) throw new Error('what the runner keeps would be inside the repository (' + d + '); it is kept outside it');
  return d;
}
/* the code a run is for: the commit, the comparison point, origin/main (checks compare with it on their own, through git
   merge-base), the commits of the points checks name on their own, and a fingerprint of anything not yet committed */
const MAINLINE = 'origin/main';
function codeKey(root, baseSha, points) {
  const git = a => cp.execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
  const head = git(['rev-parse', 'HEAD']).trim(), h = crypto.createHash('sha256');
  [...new Set([MAINLINE].concat(points || []))].forEach(p => { const r = cp.spawnSync('git', ['rev-parse', '--verify', '--quiet', '--end-of-options', p + '^{commit}'], { cwd: root, encoding: 'utf8' }); h.update(p + '=' + (r.status === 0 ? r.stdout.trim() : 'none') + '\0'); });
  h.update(git(['diff', 'HEAD', '--binary']));
  git(['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean).sort().forEach(f => { h.update(f + '\0'); try { h.update(fs.readFileSync(path.join(root, f))); } catch (e) {} h.update('\0'); });
  return head.slice(0, 12) + '-' + baseSha.slice(0, 12) + '-' + h.digest('hex').slice(0, 16);
}
const SHAPE = ['v', 'key', 'cmd', 'code', 'seconds', 'start', 'alone', 'first'];
const okCode = c => Number.isInteger(c) || c === 'timed out' || c === 'stopped';
function readKept(file, key) {
  let text = ''; try { text = fs.readFileSync(file, 'utf8'); } catch (e) { return { last: new Map(), untrusted: 0 }; }
  const last = new Map(); let untrusted = 0;
  text.split('\n').filter(Boolean).forEach(l => {
    let o; try { o = JSON.parse(l); } catch (e) { untrusted++; return; }
    const ok = o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).sort().join() === [...SHAPE].sort().join() && o.v === 2 &&
      typeof o.key === 'string' && typeof o.cmd === 'string' && okCode(o.code) && Number.isInteger(o.seconds) && o.seconds >= 0 &&
      typeof o.start === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(o.start) && typeof o.alone === 'boolean' &&
      (o.alone ? okCode(o.first) && o.first !== 0 : o.first === null);
    if (!ok) untrusted++; else if (o.key === key) last.set(o.cmd, o);
  });
  return { last, untrusted };
}
function keep(file, rec) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.appendFileSync(file, JSON.stringify(rec) + '\n'); }
function readTimes(file) { try { const o = JSON.parse(fs.readFileSync(file, 'utf8')); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
function keepTime(file, cmd, seconds) {
  const t = readTimes(file); t[cmd] = seconds; fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.' + process.pid + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(t, null, 1) + '\n'); fs.renameSync(tmp, file);
}
/* the browser queue's order: no kept time first, then the longest kept time first */
function queueOrder(slices, times) {
  const t = s => Number.isInteger(times[s.cmd]) ? times[s.cmd] : Infinity;
  return slices.slice().sort((a, b) => t(b) - t(a));
}
/* the estimate: the browser queue on two slots, longest first, beside the slices with no browser */
function estimate(slices, times) {
  const known = slices.filter(s => Number.isInteger(times[s.cmd])), unknown = slices.length - known.length;
  const slot = [0, 0]; queueOrder(known.filter(s => s.browser), times).forEach(s => { const i = slot[0] <= slot[1] ? 0 : 1; slot[i] += times[s.cmd]; });
  const quick = known.filter(s => !s.browser).reduce((n, s) => n + times[s.cmd], 0) / AT_ONCE;
  return { seconds: Math.round(Math.max(slot[0], slot[1], quick)), unknown };
}
const span = s => s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + (s % 60) + ' s';

/* ---------- running one slice: on its own, in one slot, or holding both ---------- */
/* exec(slice, mode) → Promise<{code, out, slotTaken, startedAt}>; mode is {} (no slot), {slot: lockfile}, or {both: [lock,
   lock]}. A slot held by someone else is said by slotTaken, never by an exit code a check could also give; startedAt is
   when the check itself started, after any wait for a slot, so a slice's time is its own and not the queue's. A slice
   that never started for any other reason (flock could not open its lock) is a red, with what flock said. */
function realExec(root, logDir) {
  let n = 0; fs.mkdirSync(logDir, { recursive: true });
  return (slice, mode) => new Promise(resolve => {
    if (STOPPING) return resolve({ code: 'stopped', out: 'not started: the run was being stopped\n', slotTaken: false, startedAt: null });
    const started = path.join(logDir, 'started-' + process.pid + '-' + (++n));
    const inner = ['bash', '-c', 'date +%s%N > "$RUN_CHECKS_STARTED"; exec bash -c "$RUN_CHECKS_CMD"'];
    const own = slice.lockFile ? [slice.lockFile] : [];
    const locks = (mode.slot ? [mode.slot] : mode.both || []).concat(own);
    locks.forEach(l => { try { fs.mkdirSync(path.dirname(l), { recursive: true }); } catch (e) {} });
    /* -n: a slot held by someone else is said at once (flock's own exit, 75 here, and no start written); a lock of the
       check's own is waited for inside the slot, and the check starts only once it holds every lock it needs */
    const ownPart = own.flatMap(l => ['flock', l]);
    const argv = (mode.slot ? ['flock', '-n', '-E', '75', mode.slot] : mode.both ? ['flock', mode.both[0], 'flock', mode.both[1]] : []).concat(ownPart, inner);
    const env = Object.assign({}, process.env, { RUN_CHECKS_STARTED: started, RUN_CHECKS_CMD: slice.run });
    const ch = cp.spawn(argv[0], argv.slice(1), { cwd: root, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    LIVE.add(ch); let out = '', done = false;
    ch.on('error', e => { out += 'could not start ' + argv[0] + ': ' + e.message + '\n'; });
    ch.stdout.on('data', d => { out += d; }); ch.stderr.on('data', d => { out += d; });
    const timer = setTimeout(() => { try { process.kill(-ch.pid, 'SIGKILL'); } catch (e) {} done = 'timed out'; }, TIMEOUT);
    ch.on('close', code => {
      clearTimeout(timer); LIVE.delete(ch);
      let at = null; try { at = Math.round(Number(fs.readFileSync(started, 'utf8').trim()) / 1e6) || null; fs.unlinkSync(started); } catch (e) {}
      const taken = at === null && !!mode.slot && code === 75;
      resolve({ code: done || (code === null ? 'stopped' : at === null && !taken && code === 0 ? 1 : code), out, slotTaken: taken, startedAt: at });
    });
  });
}
const LIVE = new Set();
let STOPPING = false;
const isStopping = () => STOPPING;
/* once a stop is asked, the run ends only through the stop (130): the caller waits here instead of reporting */
function whenStopped() { return STOPPING ? new Promise(() => {}) : null; }
function stopAll(sig) { LIVE.forEach(ch => { try { process.kill(-ch.pid, sig || 'SIGTERM'); } catch (e) {} }); }
/* every slice still running is stopped with its process group. On SIGINT, SIGTERM or SIGHUP: SIGTERM first, then a wait of
   up to `grace` for them to end (their own cleanup runs), then SIGKILL to what is left, then the exit. On any other exit
   it can catch: SIGKILL. */
function installStops(say, grace) {
  const g = grace === undefined ? GRACE : grace;
  ['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(sig => process.on(sig, () => {
    if (STOPPING) return;
    STOPPING = true; stopAll('SIGTERM'); if (say) say(sig);
    const t0 = Date.now(), tick = () => { if (LIVE.size && Date.now() - t0 < g) return setTimeout(tick, 50); stopAll('SIGKILL'); process.exit(130); };
    tick();
  }));
  process.on('exit', () => stopAll('SIGKILL'));
}

/* ---------- the run: o = { slices, exec, kept: {file, key}, times: file, locks, log, sleep, now } ---------- */
async function runPlan(o) {
  const { slices, exec, log } = o, locks = o.locks || LOCKS, sleep = o.sleep || (ms => new Promise(r => setTimeout(r, ms))), now = o.now || (() => Date.now());
  const k = readKept(o.kept.file, o.kept.key), times = readTimes(o.times), res = new Map(), t0 = now();
  if (k.untrusted) log(k.untrusted + ' kept line(s) are not the shape this writes, so they are not trusted');
  const todo = [];
  slices.forEach(s => { const g = o.resume && k.last.get(s.cmd); if (g && g.code === 0) res.set(s.cmd, { kept: g }); else todo.push(s); });
  /* the code is read again as each slice ends: a slice that ran while it changed is not kept under the old key */
  const stopping = o.stopping || isStopping;
  const finish = (s, r, start, alone, first) => {
    /* a slice that ends once a stop is asked was cut short, whatever its exit: it is neither kept nor passed */
    if (stopping()) r = Object.assign({}, r, { code: 'stopped', out: (r.out || '') + '\nstopped with the run\n' });
    const rec = { v: 2, key: o.kept.key, cmd: s.cmd, code: r.code, seconds: Math.round((now() - start) / 1000), start: new Date(start).toISOString(), alone, first: alone ? first : null };
    let keyNow = o.kept.key; try { keyNow = o.keyNow ? o.keyNow() : o.kept.key; } catch (e) { keyNow = null; }
    const moved = keyNow !== o.kept.key;
    if (!moved && !stopping()) keep(o.kept.file, rec);
    if (r.code === 0 && !moved) keepTime(o.times, s.cmd, rec.seconds);
    log((alone ? 'alone: ' : '') + (r.code === 0 ? 'green' : 'RED (' + r.code + ')') + ' in ' + span(rec.seconds) + ' — ' + s.cmd + (moved ? ' (the code changed while it ran: not kept)' : ''));
    return Object.assign({ rec, moved, tail: r.code === 0 ? '' : P.redLines(r.out), out: r.out }, r);
  };
  const runOne = async (s, mode) => { const start = now(); const r = await exec(Object.assign({ run: s.run || s.cmd }, s, s.lock ? { lockFile: (o.ownLock || ownLock)(s.lock) } : {}), mode); return { r, start: Number.isFinite(r.startedAt) ? r.startedAt : start }; };
  /* no browser: a few at once, from the start */
  const quick = todo.filter(s => !s.browser), queue = queueOrder(todo.filter(s => s.browser), times);
  const quickWorker = async () => { for (let s; (s = quick.shift());) { const { r, start } = await runOne(s, {}); res.set(s.cmd, { first: finish(s, r, start, false) }); } };
  /* a browser: one queue, two slots, each slot tried again while someone else holds it. A slot with nothing to take stays
     until no slice is out on the other one, since a slice out on a slot someone else holds comes back to the queue */
  let out = 0;
  const slotWorker = async lock => {
    for (;;) {
      if (!queue.length) { if (!out) return; await sleep(WAIT); continue; }
      const s = queue.shift(); out++;
      let x; try { x = await runOne(s, { slot: lock }); } finally { out--; }
      const { r, start } = x;
      if (r.slotTaken) { queue.unshift(s); await sleep(WAIT); continue; }
      res.set(s.cmd, { first: finish(s, r, start, false) });
    }
  };
  await Promise.all([...Array(Math.min(AT_ONCE, quick.length || 1))].map(quickWorker).concat(locks.map(slotWorker)));
  /* each red once more, alone, holding both slots */
  for (const s of slices) {
    const x = res.get(s.cmd);
    if (!x || x.kept || x.first.code === 0) continue;
    log('again, alone, holding both browser slots: ' + s.cmd);
    const { r, start } = await runOne(s, { both: locks }); x.again = finish(s, r, start, true, x.first.code);
  }
  return { res, seconds: Math.round((now() - t0) / 1000) };
}

/* ---------- the report ---------- */
function report(slices, run, base, slotDir) {
  const lines = [], md = [];
  let own = 0, red = 0, moved = 0;
  slices.forEach(s => {
    const x = run.res.get(s.cmd);
    if (x.kept && x.kept.alone) { lines.push(`- ${s.cmd}: failed (${x.kept.first}), then passed alone, already for this code (kept from ${x.kept.start}, ${span(x.kept.seconds)} alone)`); md.push(`- \`${s.cmd}\`: failed (${x.kept.first}), then passed alone (kept for this code)`); return; }
    if (x.kept) { lines.push(`- ${s.cmd}: already green for this code (kept from ${x.kept.start}, ${span(x.kept.seconds)})`); md.push(`- \`${s.cmd}\`: passed (kept green for this code)`); return; }
    const f = x.first, a = x.again; own += f.rec.seconds + (a ? a.rec.seconds : 0);
    const last = a || f;
    if (last.moved && last.code === 0) { moved++; lines.push(`- ${s.cmd}: passed in ${span(last.rec.seconds)}, but the code changed while it ran, so it is not kept and does not count as green`); md.push(`- \`${s.cmd}\`: NOT COUNTED — the code changed while it ran`); return; }
    if (f.code === 0) { lines.push(`- ${s.cmd}: passed in ${span(f.rec.seconds)}`); md.push(`- \`${s.cmd}\`: passed`); }
    else if (a && a.code === 0) { lines.push(`- ${s.cmd}: failed (${f.code}) in ${span(f.rec.seconds)}, then passed alone in ${span(a.rec.seconds)}`); md.push(`- \`${s.cmd}\`: failed (${f.code}), then passed alone`); }
    else { red++; const w = a || f; lines.push(`- ${s.cmd}: FAILED (${f.code}${a ? ', and again alone: ' + a.code : ''}) — ${w.tail}${w.log ? ' (the whole output: ' + w.log + ')' : ''}`); md.push(`- \`${s.cmd}\`: FAILED (${f.code}${a ? `, and again alone: ${a.code}` : ''})`); }
  });
  const verdict = red || moved ? [red ? red + ' RED' : '', moved ? moved + ' ran while the code changed' : ''].filter(Boolean).join(', ') : 'every one green';
  const head = `${slices.length} slice(s): ${verdict}. From start to end ${span(run.seconds)}; the slices' own times add up to ${span(own)}.`;
  const slots = `Browser slots: ${slotDir || LOCK_DIR} (CHECK_SLOTS_DIR; runs on one machine share slots only when it names the same folder).`;
  return { red, moved, text: [slots, head, ''].concat(lines, ['', `### Checks run by hand (run by scripts/run-checks.js against ${base}; every check also runs on GitHub)`, ''], md).join('\n') };
}
/* a red's whole output goes to a file outside the repository, named in the report */
function saveLogs(run, dir) {
  run.res.forEach((x, cmd) => [x.first, x.again].forEach((w, i) => { if (!w || w.code === 0) return;
    try { fs.mkdirSync(dir, { recursive: true }); w.log = path.join(dir, crypto.createHash('sha1').update(cmd).digest('hex').slice(0, 10) + (i ? '-alone' : '') + '.log'); fs.writeFileSync(w.log, '$ ' + cmd + '\n' + w.out); } catch (e) { w.log = null; } }));
}

/* ---------- its own red cases: plain node, made-up slices, files outside the repository ---------- */
async function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'run-checks-selftest-')), bad = [];
  /* the self-test ends 0 only by reaching its last line: if its event loop runs dry early (a wait that never settles),
     the process ends 1 and says so, never 0 with cases left unrun */
  let finished = false; process.exitCode = 1;
  process.on('exit', () => { if (!finished) console.log('\nTHE CHECK RUNNER SELF-TEST ENDED BEFORE ALL ITS CASES RAN — red.'); });
  const want = (cond, what, got) => { if (cond) console.log('as it should be: ' + what); else { bad.push(what); console.log('FAIL ' + what + ' — ' + got); } };
  try {
    /* 1. a comparison point given wrongly: nothing runs */
    [[['origin/main'], /given origin\/main bare/], [['--base'], /needs the point/], [['--base', '--resume'], /needs the point/], [['--bsae', 'x'], /does not know --bsae/], [['--selftest', '--resume'], /asked alone/]]
      .forEach(([a, re]) => { const r = readArgs(a); want(r.error && re.test(r.error), 'refused: ' + a.join(' '), JSON.stringify(r)); });
    const g = readArgs(['--base', 'origin/x', '--resume']);
    want(!g.error && g.base === 'origin/x' && g.resume && !g.plan, 'read: --base origin/x --resume', JSON.stringify(g));
    want(!!resolveBase('no-such-point-' + process.pid).error, 'a point git does not know is refused before the picker is asked', 'not refused');
    /* --plan beside it, so a command line that wrongly took the point would only print a plan, never run the checks */
    const cli = cp.spawnSync(process.execPath, [__filename, 'origin/main', '--plan'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
    want(cli.status === 2 && /ASKED WRONGLY — nothing run/.test(cli.stdout), 'the command line given a bare point exits 2 having run nothing', cli.status + ' ' + cli.stdout.trim());
    want(!!nested({ RUN_CHECKS_STARTED: '/x' }, readArgs(['--base', 'origin/main'])) && !nested({ RUN_CHECKS_STARTED: '/x' }, readArgs(['--plan'])) && !nested({}, readArgs([])),
      'a run started inside one of its own slices is refused; a plan there, or a run anywhere else, is not', 'not refused');
    const cli2 = cp.spawnSync(process.execPath, [__filename, '--base', 'no-such-point-' + process.pid, '--plan'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
    want(cli2.status === 2 && /git knows no commit called no-such-point/.test(cli2.stdout), 'the command line given a point git does not know exits 2 having run nothing', cli2.status + ' ' + cli2.stdout.trim());

    /* 2. the picker's list into slices, on a made-up table */
    const PW = 'playwright';   /* only ever joined to require( at run time, so this file is not itself taken for one that opens a browser */
    const XF = 'execFile' + 'Sync';  /* the same for a call that starts another check */
    const files = { 't/eng.js': "require('" + PW + "-core');\nconsole.error('usage: x [--part map|body|rest]')", 't/pan.js': "require('./lib/b.js')", 't/lib/b.js': "x = require( '" + PW + "' )", 't/q.js': '// the word playwright, said, opens nothing',
      't/gau.js': XF + "('node', [path.join(root, 't', 'eng.js'), '--index', shell])", 't/self.js': XF + "(process.execPath, [path.join(__dirname, 'self.js')])", 't/two.js': '' };
    const ctx = { table: [{ self: 't/eng.js', run: 'node t/eng.js --index i.html' }, { self: 't/pan.js', run: 'node t/pan.js', selftest: 'node t/pan.js --selftest' }, { self: 't/q.js', run: 'node t/q.js', selftest: 'node t/q.js --selftest' },
      { self: 't/gau.js', run: 'node t/gau.js --world a && node t/gau.js --world b' }, { self: 't/self.js', run: 'A=1 node t/self.js --base {base}' }],
      base: 'origin/x', read: f => files[f] || '', depsOf: f => new Set(f === 't/pan.js' ? [f, 't/lib/b.js'] : [f]) };
    const picked = ['node t/eng.js --index i.html', 'node t/pan.js', 'node t/pan.js --selftest', 'node t/q.js', 'node t/q.js --selftest', 'node t/gau.js --world a && node t/gau.js --world b', 'A=1 node t/self.js --base origin/x'];
    const plan = planOf(picked, ctx);
    want(plan.map(s => s.cmd).join('|') === 'node t/eng.js --index i.html --part map|node t/eng.js --index i.html --part body|node t/eng.js --index i.html --part rest|node t/pan.js|node t/pan.js --selftest|node t/q.js|node t/q.js --selftest|node t/gau.js --world a && node t/gau.js --world b|A=1 node t/self.js --base origin/x',
      'a check that offers parts runs one slice per part, and every other check runs as one slice', plan.map(s => s.cmd).join('|'));
    want(plan.filter(s => s.browser).length === 6 && !plan.find(s => s.cmd === 'node t/q.js').browser, 'a browser is known by a module that loads Playwright, its own or one it requires; the word alone is not one', plan.map(s => s.browser).join());
    want(plan.find(s => /t\/gau\.js/.test(s.cmd)).browser, 'a check that starts another check which opens a browser waits for a slot too', 'not queued');
    want(!plan.find(s => /t\/self\.js/.test(s.cmd)).browser, 'a check that starts only itself, or names a file that opens nothing, takes no slot', 'queued');
    files['t/eng.js'] = "require('" + PW + "-core');\nconsole.error('usage: x [--part map|body|rest|light]')";
    want(planOf(picked, ctx).filter(s => / --part /.test(s.cmd)).length === 4, 'a part added to the check\'s own usage line is a slice here', planOf(picked, ctx).length);
    files['t/eng.js'] = "require('" + PW + "-core');\nconsole.error('usage: x [--part map|body|rest]')";

    /* 3. a slice dropped from the plan, or one added: nothing runs */
    want(checkPlan(picked, plan, ctx).length === 0, 'the whole plan matches the picker\'s list', checkPlan(picked, plan, ctx).join('; '));
    const dropped = plan.filter(s => !/--part body$/.test(s.cmd)), dp = checkPlan(picked, dropped, ctx);
    want(dp.length === 1 && /--part body of node t\/eng\.js .* is missing/.test(dp[0]), 'a slice dropped from the plan is named, and the plan refused', dp.join('; '));
    const added = plan.concat([{ cmd: 'node t/two.js', of: 'node t/two.js' }]), ad = checkPlan(picked, added, ctx);
    want(ad.length === 1 && /which the picker did not ask for/.test(ad[0]), 'a slice the picker did not ask for is named, and the plan refused', ad.join('; '));
    want(checkPlan(picked, plan.concat([plan[0]]), ctx).some(b => /2 times/.test(b)), 'a slice twice in the plan is named', 'not named');

    /* 4. the real table: the checks known to open a browser are known, and the quick ones are not */
    const R = realCtx('origin/main'), real = c => slicesOf(c, R)[0], runOf = f => withBase(P.CHECKS.find(r => r.self === f).run, R);
    const br = ['test/smoke.js', 'test/kitchen-seams.js', 'test/horno.js', 'test/offline.js', 'test/gauge.js', 'test/engine.smoke.js'].map(runOf).filter(c => !real(c).browser);
    want(br.length === 0, 'the checks that open a browser are known as such, the one that starts the engine\'s check among them', br.join(', '));
    const nb = ['node scripts/run-checks.js --selftest', 'node scripts/pick-checks.js --selftest', 'node test/keys.js', 'node test/quotes.js --selftest', 'node test/authors.js --selftest', 'node test/dice.js']
      .concat(['test/prims.js', 'test/public.js', 'test/plants.js', 'test/bump.js', 'test/lib/outlines.js'].map(runOf)).filter(c => real(c).browser);
    want(nb.length === 0, 'the checks with no browser are not queued for a slot', nb.join(', '));
    const er = P.CHECKS.find(r => r.self === 'test/engine.smoke.js'), es = slicesOf(er.run, R).map(s => s.cmd.split(' --part ')[1]);
    want(es.join() === 'map,body,street,rest', 'the engine\'s check runs as its four parts', es.join());
    want(slicesOf(runOf('test/bump.js'), R).length === 1 && slicesOf(runOf('test/bump.js'), R)[0].cmd === 'node test/bump.js origin/main', 'a check given the comparison point is found by its row, and run with the point put in', JSON.stringify(slicesOf(runOf('test/bump.js'), R)));

    /* 5. a red in one slice keeps the others' results; a red is run again alone holding both slots */
    const store = path.join(tmp, 'store'), keptFile = path.join(store, 'runs', 'k.jsonl'), timesFile = path.join(store, 'times.json');
    const S = [{ cmd: 'q1' }, { cmd: 'q2' }, { cmd: 'b1', browser: true }, { cmd: 'b2', browser: true }, { cmd: 'b3', browser: true }];
    let calls = [], clock = 0, active = 0, most = 0;
    const fake = (rule, stopAt) => async (s, mode) => {
      calls.push(s.cmd + (mode.both ? '@both' : mode.slot ? '@slot' : ''));
      if (stopAt && calls.length > stopAt) throw new Error('stopped');
      if (mode.slot) { active++; most = Math.max(most, active); }
      await new Promise(r => setImmediate(r)); clock += 5000; if (mode.slot) active--;
      return { code: rule(s, mode), out: 'one\nFAIL ' + s.cmd + ' said what\n', slotTaken: false };
    };
    const go = (exec, x) => runPlan(Object.assign({ slices: S, exec, kept: { file: keptFile, key: 'k' }, times: timesFile, locks: ['L1', 'L2'], log: () => {}, sleep: () => new Promise(x => setImmediate(x)), now: () => clock }, x || {}));
    let r = await go(fake((s, m) => s.cmd === 'b2' ? 1 : s.cmd === 'q2' && !m.both ? 1 : 0));
    const k1 = readKept(keptFile, 'k').last;
    want(['q1', 'b1', 'b3'].every(c => k1.get(c) && k1.get(c).code === 0) && !!k1.get('b2') && k1.get('b2').code === 1, 'a red in one slice keeps every other slice\'s green', [...k1.values()].map(v => v.cmd + ':' + v.code).join());
    want(calls.filter(c => /@both$/.test(c)).sort().join() === 'b2@both,q2@both' && !!k1.get('q2') && k1.get('q2').alone && k1.get('q2').code === 0, 'each red runs once more, alone, holding both slots', calls.join());
    want(most <= 2, 'no more than two browser slices at once', most);
    const rep = report(S, r, 'origin/main');
    want(/q2: failed \(1\) in \d+ s, then passed alone in \d+ s/.test(rep.text) && /b2: FAILED \(1, and again alone: 1\) — .*FAIL b2 said what/.test(rep.text) && rep.red === 1, 'the report says which passed alone and which stays red, with its red lines', rep.text);
    let sum = -1; try { sum = fs.readFileSync(keptFile, 'utf8').trim().split('\n').map(l => JSON.parse(l).seconds).reduce((a, b) => a + b, 0); } catch (x) {}
    want(new RegExp('From start to end ' + span(r.seconds) + '; the slices\' own times add up to ' + span(sum) + '\\.').test(rep.text), 'the report gives the time from start to end and what the slices add up to', rep.text.split('\n')[0] + ' (kept: ' + sum + ' s)');
    const tk = readTimes(timesFile);
    want(Object.keys(tk).sort().join() === 'b1,b3,q1,q2' && !!k1.get('q2') && tk.q2 === k1.get('q2').seconds, 'the green times are kept for the next estimate, and a red\'s is not', JSON.stringify(tk));

    /* 6. resume after a stop: only what is not yet green runs */
    fs.rmSync(store, { recursive: true, force: true }); calls = [];
    let stopped = false; try { await go(fake(() => 0, 3)); } catch (e) { stopped = /stopped/.test(e.message); }
    await new Promise(x => setTimeout(x, 50));
    const before = readKept(keptFile, 'k').last;
    want(stopped && before.size >= 2, 'a run stopped part way keeps each slice that had ended', before.size + ' kept');
    calls = []; r = await go(fake(() => 0), { resume: true });
    want(calls.length === S.length - before.size && [...before.keys()].every(c => !calls.some(x => x.startsWith(c + '@') || x === c)), '--resume runs only the slices not yet green', calls.join());
    calls = []; await go(fake(() => 0), { resume: true });
    want(calls.length === 0, '--resume after a whole green run runs nothing', calls.join());
    calls = []; await go(fake(() => 0), { resume: true, kept: { file: keptFile, key: 'other' } });
    want(calls.length === S.length, 'other code trusts nothing kept for the old', calls.length + ' run');
    calls = []; await go(fake(() => 0));
    want(calls.length === S.length, 'without --resume every slice runs', calls.length + ' run');
    fs.appendFileSync(keptFile, JSON.stringify({ v: 1, key: 'k', cmd: 'b9', code: 0, seconds: 1, start: 'x', alone: false }) + '\n{not json\n');
    want(readKept(keptFile, 'k').untrusted === 2, 'a kept line of another shape is not trusted', readKept(keptFile, 'k').untrusted);
    /* a malformed green kept for a slice is not trusted: --resume runs that slice again */
    const mf = path.join(tmp, 'mal.jsonl'), mk1 = c => ({ v: 2, key: 'm', cmd: c, code: 0, seconds: 2, start: '2026-01-01T00:00:00.000Z', alone: false, first: null });
    fs.writeFileSync(mf, [JSON.stringify(mk1('q1')), JSON.stringify(Object.assign(mk1('q2'), { seconds: '2' })), JSON.stringify(Object.assign(mk1('b1'), { extra: 1 })), JSON.stringify(mk1('b2')).replace('"code":0', '"code":"0"'), JSON.stringify(mk1('b3'))].join('\n') + '\n');
    calls = []; await go(fake(() => 0), { resume: true, kept: { file: mf, key: 'm' } });
    want(calls.map(c => c.split('@')[0]).sort().join() === 'b1,b2,q2', 'a kept green of another shape (a time as text, a field too many, an exit as text) is not trusted, and its slice runs again', calls.join());

    /* a slot with nothing to take waits while a slice is out on the other, which someone else holds */
    let takenL1 = 3; const seen = [];
    const ex = async (s, mode) => { await new Promise(x => setImmediate(x)); if (mode.slot === 'L1' && takenL1-- > 0) return { slotTaken: true, code: 75, out: '' }; seen.push(s.cmd + '@' + mode.slot); return { code: 0, out: '' }; };
    await runPlan({ slices: [{ cmd: 'only', browser: true }], exec: ex, kept: { file: path.join(tmp, 'one.jsonl'), key: 'o' }, times: path.join(tmp, 'one-times.json'), locks: ['L1', 'L2'], log: () => {}, sleep: () => new Promise(x => setImmediate(x)) });
    want(seen.join() === 'only@L2', 'a slice that finds its slot held goes to the other slot, which waited for it', seen.join());

    /* a slice's time is its own: the wait for a slot is not counted in it */
    let wclock = 0; const waitExec = async () => { wclock += 600000; const startedAt = wclock; wclock += 7000; return { code: 0, out: '', startedAt }; };
    const wr = await runPlan({ slices: [{ cmd: 'w', browser: true }], exec: waitExec, kept: { file: path.join(tmp, 'w.jsonl'), key: 'w' }, times: path.join(tmp, 'w-times.json'), locks: ['L1'], log: () => {}, now: () => wclock });
    want(wr.res.get('w').first.rec.seconds === 7, 'a slice that waited ten minutes for its slot and ran for seven seconds is kept as seven seconds', wr.res.get('w').first.rec.seconds + ' s');

    /* 7. longest first; no kept time goes first of all */
    const q = queueOrder([{ cmd: 'a' }, { cmd: 'b' }, { cmd: 'c' }], { a: 10, c: 90 }).map(s => s.cmd).join();
    want(q === 'b,c,a', 'the browser queue goes: no kept time, then longest first', q);
    const e = estimate([{ cmd: 'a', browser: true }, { cmd: 'b', browser: true }, { cmd: 'c', browser: true }, { cmd: 'd' }], { a: 100, b: 60, c: 50, d: 8 });
    want(e.seconds === 110 && e.unknown === 0, 'the estimate puts the queue on two slots, longest first', JSON.stringify(e));

    /* 8. the real slots: a slot someone else holds is waited for, never shared */
    const L = [path.join(tmp, 'a.lock'), path.join(tmp, 'b.lock')], logDir = path.join(tmp, 'logs'); fs.mkdirSync(logDir);
    const marks = path.join(tmp, 'marks');
    const holder = cp.spawn('flock', [L[0], 'sleep', '3'], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 300));
    const mk = n => ({ cmd: 'slot ' + n, run: `echo "start ${n} $(date +%s%N)" >> ${marks}; sleep 0.6; echo "end ${n} $(date +%s%N)" >> ${marks}`, browser: true });
    const t1 = Date.now();
    const realRun = await runPlan({ slices: [mk(1), mk(2), mk(3)], exec: realExec(ROOT, logDir), kept: { file: path.join(tmp, 'real.jsonl'), key: 'r' }, times: path.join(tmp, 'rt.json'), locks: L, log: () => {}, sleep: ms => new Promise(x => setTimeout(x, 200)) });
    holder.kill();
    const ev = fs.readFileSync(marks, 'utf8').trim().split('\n').map(l => l.split(' ')).map(([w, n, t]) => ({ w, n, t: Number(t) / 1e6 }));
    let live = 0, peak = 0; ev.sort((a, b) => a.t - b.t).forEach(x => { live += x.w === 'start' ? 1 : -1; peak = Math.max(peak, live); });
    let held = 0, heldPeak = 0; ev.filter(x => x.t < t1 + 1400).forEach(x => { held += x.w === 'start' ? 1 : -1; heldPeak = Math.max(heldPeak, held); });
    const firsts = [...realRun.res.values()].map(x => x.first.code + (x.again ? '/alone' : '')).join();
    want(firsts === '0,0,0', 'a slot held by someone else is waited for, not counted as a red', firsts);
    const lastStart = Math.max(...ev.filter(x => x.w === 'start').map(x => x.t)) - t1;
    want(lastStart < 2200, 'while one slot is held for three seconds, the other slot takes every slice: none sits waiting on the held one', Math.round(lastStart) + ' ms');
    want(ev.length === 6 && peak <= 2 && heldPeak === 1, 'with one slot held by someone else, the slices take turns on the other, and never more than two at once', JSON.stringify({ n: ev.length, peak, heldPeak }));
    const L2 = [path.join(tmp, 'c.lock'), path.join(tmp, 'd.lock')], h2 = cp.spawn('flock', [L2[1], 'sleep', '1.5'], { stdio: 'ignore' });
    await new Promise(x => setTimeout(x, 200)); const t2 = Date.now();
    const alone = await realExec(ROOT, logDir)({ cmd: 'alone', run: 'date +%s%N' }, { both: L2 }); h2.kill();
    const waited = Number(alone.out.trim()) / 1e6 - t2;
    want(alone.code === 0 && waited > 1000, 'a red run again alone waits until it holds both slots, the second one too', Math.round(waited) + ' ms');
    want(Math.abs(alone.startedAt - Number(alone.out.trim()) / 1e6) < 500, 'the slot says when the check itself started, after its wait', (alone.startedAt - t2) + ' ms');
    /* a check that exits with flock's own "held" number is a red, not a slot held by someone else */
    const own75 = await realExec(ROOT, logDir)({ cmd: 'exits 75', run: 'exit 75' }, { slot: path.join(tmp, 'e.lock') });
    want(own75.code === 75 && !own75.slotTaken, 'a check that itself exits 75 is a red, not a held slot', JSON.stringify({ code: own75.code, taken: own75.slotTaken }));
    /* a lock in a folder that is not there yet: the folder is made, and the slice runs (it never waits forever) */
    const deep = await realExec(ROOT, logDir)({ cmd: 'deep', run: 'true' }, { slot: path.join(tmp, 'no', 'such', 'dir', 'x.lock') });
    want(deep.code === 0 && !deep.slotTaken, 'a lock whose folder is not there yet is made, and the slice runs', JSON.stringify({ code: deep.code, taken: deep.slotTaken }));
    const was = process.env.CHECKS_DIR; process.env.CHECKS_DIR = path.join(ROOT, 'kept');
    let refused = false; try { storeDir(ROOT); } catch (x) { refused = /inside the repository/.test(x.message); }
    if (was === undefined) delete process.env.CHECKS_DIR; else process.env.CHECKS_DIR = was;
    want(refused, 'what the runner keeps, asked to be inside the repository, is refused', 'not refused');
    /* the same, by a folder whose name starts with two dots, or through a link that leads into the repository */
    const link = path.join(tmp, 'into-repo'); fs.symlinkSync(ROOT, link);
    const refusedAt = d => { const w = process.env.CHECKS_DIR; process.env.CHECKS_DIR = d; let no = false; try { storeDir(ROOT); } catch (x) { no = /inside the repository/.test(x.message); } if (w === undefined) delete process.env.CHECKS_DIR; else process.env.CHECKS_DIR = w; return no; };
    want(refusedAt(path.join(ROOT, '..kept')) && refusedAt(path.join(link, 'kept')) && refusedAt(link), 'a store in a folder named ..kept inside the repository, or reached through a link into it, is refused', 'not refused');
    want(!refusedAt(path.join(tmp, 'store-outside')) && !refusedAt(path.join(ROOT, '..', path.basename(ROOT) + '-kept')), 'a store outside the repository, beside it included, is not refused', 'refused');

    /* 9. the comparison point goes into the commands as its sha, never as the name it was given */
    const SHA = 'a'.repeat(40), evil = 'x;touch${IFS}pwned;`id`|$(id)&';
    const pc = planCommands(['node t/a.js {base} HEAD  — quick', 'node t/b.js --range {base}..HEAD  — reads x'], SHA);
    want(pc.join('|') === 'node t/a.js ' + SHA + ' HEAD|node t/b.js --range ' + SHA + '..HEAD' && !pc.join('').includes(evil), 'the commands carry the comparison point\'s sha, not its name', pc.join('|'));
    let thrown = false; try { planCommands(['node t/a.js {base}'], evil); } catch (x) { thrown = true; }
    want(thrown, 'a name that is not a resolved sha is never put into a command', 'put in');
    const cli3 = cp.spawnSync(process.execPath, [__filename, '--base', 'HEAD', '--plan'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
    const headSha = cp.execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
    want(cli3.status === 0 && !/ HEAD\.\.HEAD| HEAD HEAD/.test(cli3.stdout) && cli3.stdout.includes(headSha.slice(0, 12)), 'the plan names the point as its commit, not as the word given', cli3.stdout.split('\n').filter(l => /HEAD/.test(l)).slice(0, 3).join(' / '));

    /* 10. the key: the points a check names on its own are part of it, and the code is read again as each slice ends */
    const op = ownPoints(['node test/plants.js --base origin/main', 'EVENT=pull_request BASE_REF=next node test/prims.js --ci', 'node test/lib/outlines.js --base ' + SHA, 'node test/bump.js ' + SHA], SHA);
    want(op.join() === 'origin/main,origin/next', 'a check\'s own --base and BASE_REF are read as comparison points of its own', op.join());
    const k0 = codeKey(ROOT, headSha, []), k1x = codeKey(ROOT, headSha, ['HEAD']), k2x = codeKey(ROOT, headSha, ['HEAD~1']);
    want(k0 !== k1x && k1x !== k2x && k1x === codeKey(ROOT, headSha, ['HEAD']), 'the key changes when a point a check names on its own moves, and only then', [k0, k1x, k2x].join(' '));
    /* origin/main is in every key, moved or gone: checks compare with it on their own */
    const gr = path.join(tmp, 'mainline'), gm = (...a) => cp.execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false'].concat(a), { cwd: gr, encoding: 'utf8' });
    fs.mkdirSync(gr); gm('init', '-q'); gm('commit', '-q', '--allow-empty', '-m', 'one'); gm('commit', '-q', '--allow-empty', '-m', 'two');
    const c1 = gm('rev-parse', 'HEAD~1').trim(), c2 = gm('rev-parse', 'HEAD').trim();
    gm('update-ref', 'refs/remotes/origin/main', c1); const km1 = codeKey(gr, c2, []);
    gm('update-ref', 'refs/remotes/origin/main', c2); const km2 = codeKey(gr, c2, []);
    gm('update-ref', '-d', 'refs/remotes/origin/main'); const km3 = codeKey(gr, c2, []);
    want(km1 !== km2 && km2 !== km3 && km1 !== km3 && km3 === codeKey(gr, c2, []), 'the key changes when origin/main moves or is gone, though no check names it', [km1, km2, km3].join(' '));
    const mvFile = path.join(tmp, 'moved.jsonl'); let mvKey = 'k1', mvCalls = 0;
    const mvExec = async s => { mvCalls++; if (s.cmd === 'm2') { await new Promise(x => setTimeout(x, 50)); mvKey = 'k2'; } return { code: 0, out: '' }; };
    const mv = await runPlan({ slices: [{ cmd: 'm1' }, { cmd: 'm2' }], exec: mvExec, kept: { file: mvFile, key: 'k1' }, keyNow: () => mvKey, times: path.join(tmp, 'mv-times.json'), locks: ['L1', 'L2'], log: () => {} });
    const mvRep = report([{ cmd: 'm1' }, { cmd: 'm2' }], mv, 'x', '/slots');
    want(!readKept(mvFile, 'k1').last.has('m2') && readKept(mvFile, 'k1').last.has('m1') && mvRep.moved === 1 && /m2: passed in \d+ s, but the code changed while it ran, so it is not kept/.test(mvRep.text) && /1 ran while the code changed/.test(mvRep.text),
      'a slice that ran while the code changed is not kept as green, and the report says so', mvRep.text);
    want(mvRep.text.split('\n')[0] === 'Browser slots: /slots (CHECK_SLOTS_DIR; runs on one machine share slots only when it names the same folder).', 'the report\'s first line names the slot folder', mvRep.text.split('\n')[0]);
    const envSlots = d => cp.spawnSync(process.execPath, ['-e', 'console.log(require(process.argv[1]).LOCKS.join())', __filename], { encoding: 'utf8', env: Object.assign({}, process.env, d === undefined ? { CHECK_SLOTS_DIR: '' } : { CHECK_SLOTS_DIR: d }) }).stdout.trim();
    want(envSlots(path.join(tmp, 'sl')) === [path.join(tmp, 'sl', 'browser.lock'), path.join(tmp, 'sl', 'browser2.lock')].join() && envSlots(undefined) === [path.join(os.tmpdir(), 'check-slots', 'browser.lock'), path.join(os.tmpdir(), 'check-slots', 'browser2.lock')].join(),
      'the slots are in CHECK_SLOTS_DIR, or in check-slots in the temporary folder', envSlots(path.join(tmp, 'sl')) + ' / ' + envSlots(undefined));

    /* 11. a slice that passed only alone is kept as such, and --resume reports it the same way */
    const afFile = path.join(tmp, 'alone.jsonl'), afS = [{ cmd: 'f1' }, { cmd: 'f2' }];
    await runPlan({ slices: afS, exec: async (s, m) => ({ code: s.cmd === 'f2' && !m.both ? 3 : 0, out: 'FAIL once\n' }), kept: { file: afFile, key: 'a' }, times: path.join(tmp, 'af-times.json'), locks: ['L1', 'L2'], log: () => {} });
    let afCalls = 0; const afRun = await runPlan({ slices: afS, exec: async () => { afCalls++; return { code: 0, out: '' }; }, kept: { file: afFile, key: 'a' }, times: path.join(tmp, 'af-times.json'), locks: ['L1', 'L2'], log: () => {}, resume: true });
    const afRep = report(afS, afRun, 'x');
    want(afCalls === 0 && /f2: failed \(3\), then passed alone, already for this code/.test(afRep.text) && /`f2`: failed \(3\), then passed alone \(kept for this code\)/.test(afRep.text) && /`f1`: passed \(kept green/.test(afRep.text),
      '--resume reports a slice that passed only alone as it did the first time', afRep.text);

    /* 12. a check's own lock: the published-site check holds one, and waits for it */
    const pub = slicesOf(withBase(P.CHECKS.find(r => r.self === 'test/public.js').run, R), R);
    want(pub.length === 1 && pub[0].lock === '/tmp/_site' && !pub[0].browser, 'the published-site check, which builds into one fixed folder, holds a lock of its own and no browser slot', JSON.stringify(pub));
    const lockIn = env => cp.spawnSync(process.execPath, ['-e', 'console.log(require(process.argv[1]).ownLock("/tmp/_site"))', __filename], { encoding: 'utf8', env: Object.assign({}, process.env, env) }).stdout.trim();
    const la = lockIn({ CHECK_SLOTS_DIR: path.join(tmp, 'sa'), TMPDIR: path.join(tmp, 'ta') }), lb = lockIn({ CHECK_SLOTS_DIR: path.join(tmp, 'sb'), TMPDIR: path.join(tmp, 'tb') });
    let rel = false; try { ownLock('site'); } catch (x) { rel = true; }
    want(la === '/tmp/_site.lock' && lb === la && rel, 'the site lock sits beside the folder it guards, the same whatever the slot folder or the temporary folder; a bare name is refused', la + ' / ' + lb + ' / ' + rel);
    const own = path.join(tmp, 'own.lock'), h3 = cp.spawn('flock', [own, 'sleep', '1.5'], { stdio: 'ignore' });
    await new Promise(x => setTimeout(x, 200)); const t3 = Date.now();
    const ownRun = await realExec(ROOT, logDir)({ cmd: 'own', run: 'date +%s%N', lockFile: own }, {}); h3.kill();
    want(ownRun.code === 0 && Number(ownRun.out.trim()) / 1e6 - t3 > 1000, 'a slice with a lock of its own waits while another run holds it', Math.round(Number(ownRun.out.trim()) / 1e6 - t3) + ' ms');
    let lf = null; await runPlan({ slices: [{ cmd: 'p', lock: '/x/_site' }], exec: async s => { lf = s.lockFile; return { code: 0, out: '' }; }, kept: { file: path.join(tmp, 'lf.jsonl'), key: 'l' }, times: path.join(tmp, 'lf-times.json'), locks: ['L1', 'L2'], log: () => {} });
    want(lf === '/x/_site.lock', 'the run hands a slice the lock beside the folder its row names', String(lf));

    /* 13. stopped for any reason it can catch: the slices still running go with their whole process group.
       A process number is read only once the file holds a whole number above 0: a file still being written reads
       empty, and an empty read is 0, which would pass a case whether or not its slice was left running. */
    const readPid = async (file, ms) => {
      for (const end = Date.now() + ms; ; await new Promise(x => setTimeout(x, 100))) {
        let t = ''; try { t = fs.readFileSync(file, 'utf8').trim(); } catch (e) {}
        if (/^[1-9][0-9]*$/.test(t) && Number(t) > 0) return Number(t);
        if (Date.now() >= end) return null;
      }
    };
    const pidT = path.join(tmp, 'pid-read');
    fs.writeFileSync(pidT, ''); const pE = await readPid(pidT, 300); fs.writeFileSync(pidT, '0'); const p0 = await readPid(pidT, 300); fs.writeFileSync(pidT, '-4'); const pN = await readPid(pidT, 300);
    fs.writeFileSync(pidT, ''); setTimeout(() => fs.writeFileSync(pidT, '4242\n'), 250); const pL = await readPid(pidT, 3000);
    want(pE === null && p0 === null && pN === null && pL === 4242, 'a process number is read only once its file holds a whole number above 0: empty, 0 and below are waited past, never used',
      JSON.stringify({ empty: pE, zero: p0, below: pN, late: pL }));
    const stopCase = async how => {
      const pidf = path.join(tmp, 'stop-' + how), js = path.join(tmp, 'stop-' + how + '.js');
      fs.writeFileSync(js, 'const R = require(' + JSON.stringify(__filename) + '); R.installStops();\n' +
        'R.realExec(' + JSON.stringify(tmp) + ', ' + JSON.stringify(path.join(tmp, 'stoplogs')) + ')({ cmd: "s", run: "echo $$ > ' + pidf + '.tmp && mv -f ' + pidf + '.tmp ' + pidf + '; exec sleep 30" }, {});\n' +
        (how === 'exit' ? 'setTimeout(() => process.exit(3), 700);\n' : 'setInterval(() => {}, 1000);\n'));
      const c = cp.spawn(process.execPath, [js], { stdio: 'ignore' });
      let exited = false; c.on('exit', () => { exited = true; });
      try {
        const pid = await readPid(pidf, 8000);
        if (!pid) return 'its slice never wrote its process number (a whole number above 0) within 8 s';
        if (how !== 'exit') c.kill(how);
        const ended = await new Promise(x => { if (exited || c.exitCode !== null || c.signalCode !== null) return x(true); c.on('exit', () => x(true)); setTimeout(() => x(false), 10000); });
        if (!ended) return 'its runner did not end within 10 s of the ' + how;
        await new Promise(x => setTimeout(x, 500));
        let alive = false; try { process.kill(pid, 0); alive = !/\) Z /.test(fs.readFileSync('/proc/' + pid + '/stat', 'utf8')); } catch (x) { alive = false; }
        if (alive) try { process.kill(pid, 'SIGKILL'); } catch (x) {}
        return alive;
      } finally { if (!exited) try { c.kill('SIGKILL'); } catch (x) {} }
    };
    for (const how of ['SIGHUP', 'SIGINT', 'exit']) { const left = await stopCase(how); want(!left, 'a slice still running is stopped with the runner on ' + how, left === true ? 'it was left running' : left); }
    /* a check's own SIGTERM handler runs before anything is killed; one that ignores SIGTERM is killed after the grace */
    const cleanCase = async (name, ignores) => {
      const ready = path.join(tmp, name + '-ready'), mark = path.join(tmp, name + '-clean'), child = path.join(tmp, name + '-child.js'), js = path.join(tmp, name + '.js');
      fs.writeFileSync(child, 'const fs = require("fs");\nprocess.on("SIGTERM", () => { ' + (ignores ? '' : 'setTimeout(() => { fs.writeFileSync(' + JSON.stringify(mark) + ', "x"); process.exit(0); }, 300);') + ' });\n' +
        'fs.writeFileSync(' + JSON.stringify(ready + '.tmp') + ', String(process.pid)); fs.renameSync(' + JSON.stringify(ready + '.tmp') + ', ' + JSON.stringify(ready) + '); setInterval(() => {}, 1000);\n');
      fs.writeFileSync(js, 'const R = require(' + JSON.stringify(__filename) + '); R.installStops(null, 1500);\n' +
        'R.realExec(' + JSON.stringify(tmp) + ', ' + JSON.stringify(path.join(tmp, 'stoplogs')) + ')({ cmd: "c", run: "exec " + ' + JSON.stringify(JSON.stringify(process.execPath) + ' ' + JSON.stringify(child)) + ' }, {});\nsetInterval(() => {}, 1000);\n');
      const c = cp.spawn(process.execPath, [js], { stdio: 'ignore' });
      let exited = false; c.on('exit', () => { exited = true; });
      try {
        const pid = await readPid(ready, 8000);
        if (!pid) return { error: 'its check never wrote its process number (a whole number above 0) within 8 s, so nothing was stopped' };
        const t0 = Date.now();
        c.kill('SIGTERM'); const ended = await new Promise(x => { if (exited) return x(true); c.on('exit', () => x(true)); setTimeout(() => x(false), 10000); }); const took = Date.now() - t0; await new Promise(x => setTimeout(x, 200));
        let alive = false; try { process.kill(pid, 0); alive = !/\) Z /.test(fs.readFileSync('/proc/' + pid + '/stat', 'utf8')); } catch (x) { alive = false; }
        if (alive) try { process.kill(pid, 'SIGKILL'); } catch (x) {}
        return { cleaned: fs.existsSync(mark), alive, took, ended };
      } finally { if (!exited) try { c.kill('SIGKILL'); } catch (x) {} }
    };
    const cl = await cleanCase('cleans', false);
    want(cl.cleaned && !cl.alive && cl.ended, 'a stopped slice\'s own SIGTERM handler runs to its end before the runner exits', JSON.stringify(cl));
    const ig = await cleanCase('ignores', true);
    want(!ig.alive && ig.ended && ig.took >= 1400 && ig.took < 6000, 'a slice that ignores SIGTERM is killed once the grace has run out', JSON.stringify(ig));
    const stK = path.join(tmp, 'stopping.jsonl'), stRun = await runPlan({ slices: [{ cmd: 'z1' }], exec: async () => ({ code: 0, out: '' }), kept: { file: stK, key: 's' }, times: path.join(tmp, 'st-times.json'), locks: ['L1', 'L2'], log: () => {}, stopping: () => true });
    want(stRun.res.get('z1').first.code === 'stopped' && !fs.existsSync(stK) && report([{ cmd: 'z1' }], stRun, 'x').red === 1, 'a slice that exits 0 once a stop is asked counts as stopped, not passed, and is not kept', JSON.stringify(stRun.res.get('z1').first.code));
    /* a slice whose cleanup exits 0 after the stop is not kept and not passed, and the run ends with 130 */
    const sr = path.join(tmp, 'sr-ready'), sk = path.join(tmp, 'sr.jsonl'), sjs = path.join(tmp, 'sr.js');
    fs.writeFileSync(sjs, 'const R = require(' + JSON.stringify(__filename) + '); R.installStops(null, 3000);\n' +
      'R.runPlan({ slices: [{ cmd: "cleans", run: ' + JSON.stringify("echo $$ > " + JSON.stringify(sr) + "; trap 'sleep 0.3; exit 0' TERM; sleep 30 & wait") + ' }], exec: R.realExec(' + JSON.stringify(tmp) + ', ' + JSON.stringify(path.join(tmp, 'srlogs')) + '), kept: { file: ' + JSON.stringify(sk) + ', key: "k" }, times: ' + JSON.stringify(path.join(tmp, 'sr-times.json')) + ', locks: ["L1", "L2"], log: () => {} })\n' +
      '  .then(run => { const halt = R.whenStopped(); if (halt) return halt; process.exit(run.res.get("cleans").first.code === 0 ? 0 : 1); });\n');
    const sc = cp.spawn(process.execPath, [sjs], { stdio: 'ignore' }); let scode = null; const sdone = new Promise(x => sc.on('exit', (code, sig) => { scode = code === null ? sig : code; x(); }));
    for (let i = 0; i < 80 && !fs.existsSync(sr); i++) await new Promise(x => setTimeout(x, 100));
    if (fs.existsSync(sr)) sc.kill('SIGINT');
    await Promise.race([sdone, new Promise(x => setTimeout(x, 10000))]); if (scode === null) try { sc.kill('SIGKILL'); } catch (x) {}
    let srKept = ''; try { srKept = fs.readFileSync(sk, 'utf8').trim(); } catch (x) {}
    want(fs.existsSync(sr) && scode === 130 && srKept === '', 'a slice whose cleanup exits 0 after a stop is neither kept nor passed, and the run ends with 130, not 0', JSON.stringify({ started: fs.existsSync(sr), exit: scode, kept: srKept }));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  finished = true;
  console.log(bad.length ? '\nTHE CHECK RUNNER SELF-TEST: ' + bad.length + ' red.' : '\nTHE CHECK RUNNER SELF-TEST: every case as it should be.');
  return bad.length ? 1 : 0;
}

/* ---------- the command line ---------- */
async function main() {
  const A = readArgs(process.argv.slice(2));
  if (A.error) { console.log('THE CHECK RUNNER WAS ASKED WRONGLY — nothing run: ' + A.error); return 2; }
  if (A.selftest) return selftest();
  const inside = nested(process.env, A);
  if (inside) { console.log('THE CHECK RUNNER WAS ASKED WRONGLY — nothing run: ' + inside); return 2; }
  const b = resolveBase(A.base);
  if (b.error) { console.log('THE CHECK RUNNER WAS ASKED WRONGLY — nothing run: ' + b.error); return 2; }
  if (cp.spawnSync('flock', ['--version'], { stdio: 'ignore' }).status !== 0) { console.log('THE CHECK RUNNER CANNOT RUN HERE — nothing run: it needs flock (util-linux) to hold the browser slots'); return 2; }
  const { bad, r } = P.planFor(b.sha);
  if (bad.length) { console.log('THE TABLE IS OUT OF DATE — nothing run:\n- ' + bad.join('\n- ')); return 2; }
  const ctx = realCtx(b.sha), picked = planCommands(r.run, b.sha), points = ownPoints(picked, b.sha);
  const slices = planOf(picked, ctx), wrong = checkPlan(picked, slices, ctx);
  if (wrong.length) { console.log('THE PLAN DOES NOT MATCH THE PICKER\'S LIST — nothing run:\n- ' + wrong.join('\n- ')); return 2; }
  let store; try { store = storeDir(ROOT); } catch (e) { console.log('RED — ' + e.message); return 1; }
  const key = codeKey(ROOT, b.sha, points), timesFile = path.join(store, 'times.json'), times = readTimes(timesFile), est = estimate(slices, times);
  console.log(r.out.join('\n'));
  console.log(`Browser slots: ${LOCK_DIR}`);
  console.log(`\n${picked.length} check(s) picked against ${A.base} (${b.sha.slice(0, 12)}), run as ${slices.length} slice(s); ${slices.filter(s => s.browser).length} wait for a browser slot.`);
  console.log(est.unknown === slices.length ? 'No estimate yet: no slice has a kept time from an earlier run.' : `Estimate from the kept times: about ${span(est.seconds)}${est.unknown ? ` for the slices that have one; ${est.unknown} slice(s) have none yet and are not counted, so it may be longer` : ''}.`);
  if (A.plan) {
    queueOrder(slices, times).forEach(s => console.log(`- ${s.cmd}${s.browser ? '  [browser slot]' : ''}${Number.isInteger(times[s.cmd]) ? '  (' + span(times[s.cmd]) + ' last time)' : ''}`));
    console.log(`\nSkipped (${r.skip.length}):\n- ` + r.skip.join('\n- ')); return 0;
  }
  installStops(() => console.log('\nstopped: each slice that had ended is kept; run again with --resume to carry on'));
  const run = await runPlan({ slices, exec: realExec(ROOT, store), kept: { file: path.join(store, 'runs', key + '.jsonl'), key }, keyNow: () => codeKey(ROOT, b.sha, points), times: timesFile, resume: A.resume, log: l => process.stderr.write(l + '\n') });
  const halt = whenStopped(); if (halt) return halt;
  saveLogs(run, path.join(store, 'logs', key));
  const rep = report(slices, run, `${A.base} (${b.sha.slice(0, 12)})`);
  console.log('\n' + rep.text + `\n\nSkipped (${r.skip.length}):\n- ` + r.skip.join('\n- '));
  return rep.red || rep.moved ? 1 : 0;
}
if (require.main === module) main().then(c => process.exit(c), e => { console.error(e && e.stack || e); process.exit(1); });
module.exports = { readArgs, resolveBase, partsOf, slicesOf, planOf, checkPlan, planCommands, ownPoints, codeKey, storeDir, queueOrder, estimate, realExec, installStops, whenStopped, runPlan, report, readKept, ownLock, LOCKS, LOCK_DIR };
