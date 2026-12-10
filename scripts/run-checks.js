#!/usr/bin/env node
/* ONE CHECK RUNNER: the checks a change needs, run in slices, kept as they end, and reported with their times.

     node scripts/run-checks.js [--base origin/main]            run every check the change needs, and report
     node scripts/run-checks.js [--base origin/main] --resume   the same, skipping each slice already green for this code
     node scripts/run-checks.js [--base origin/main] --plan     the slices, which need a browser, and the estimate; runs nothing
     node scripts/run-checks.js --selftest                      its own red cases, in plain node (no browser)

   WHAT IT RUNS. Exactly the list the check picker gives for the change (scripts/pick-checks.js, planFor: the same function
   its own command line prints from), nothing added and nothing left out. The comparison point is read strictly and must be
   a point git knows; given wrongly, nothing runs and it exits 2.
   IN SLICES. A check whose file says it can be asked in parts (`[--part a|b|c]` in its own usage line, today the engine's
   check) runs as one slice per part, the parts read from that line so a part added there is a slice here. The plan is
   checked against the picker's list before anything runs: a slice missing or one too many, and nothing runs.
   AT ONCE, OR IN THE QUEUE. A slice whose check opens a browser waits for one of the machine's two browser slots,
   browser.lock and browser2.lock in the agents' shared temporary folder (claude-<user id> under /tmp, whatever TMPDIR
   says), the same two every other run on this machine takes (held
   with flock, so the slot is free the moment its holder ends, crashes included). A check opens a browser when its own
   file or a module it requires loads Playwright, or when it starts another check that does (test/gauge.js starts the
   engine's check). Those slices go longest first, by the times kept from earlier runs; one with no kept time goes first
   of all. Every other slice starts at once, a few side by side, with no slot.
   KEPT THE MOMENT IT ENDS. Each slice writes one line the moment it ends (its exit, its seconds, its command, when it
   started) OUTSIDE the repository, under $CHECKS_DIR or ~/.cache/taller-quest-checks, filed under the code it ran on: the
   commit, the comparison point, and anything not yet committed. --resume skips each slice whose last line for exactly
   that code is green, so a stop loses only the slices in progress. A line that is not exactly the shape this writes is
   not trusted, and its slice runs again.
   A RED IS RUN AGAIN ALONE. When every slice has ended, each red runs once more holding BOTH browser slots, so nothing
   else on the machine opens a browser beside it; the report says when one then passed alone, and a red that stays red
   carries the lines that explain it and the file that holds its whole output.
   THE REPORT gives each slice's time, the time from start to end, and what the slices' own times add up to, in plain
   words, then the list a pull request carries. The green times are kept for the next run's order and estimate. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const P = require('./pick-checks.js');
const LOCK_DIR = path.join('/tmp', 'claude-' + (typeof process.getuid === 'function' ? process.getuid() : 0));
const LOCKS = [path.join(LOCK_DIR, 'browser.lock'), path.join(LOCK_DIR, 'browser2.lock')];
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
  const parts = row && withBase(row.run, ctx) === cmd ? partsOf(ctx.read(file)) : null;
  if (parts) return parts.map(p => ({ cmd: cmd + ' --part ' + p, of: cmd, browser }));
  return [{ cmd, of: cmd, browser }];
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
function realCtx(base) {
  return { table: P.CHECKS, base, depsOf: f => P.deps(f), read: f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return ''; } } };
}

/* ---------- what is kept, outside the repository ---------- */
function storeDir(root) {
  const d = path.resolve(process.env.CHECKS_DIR || path.join(os.homedir(), '.cache', 'taller-quest-checks'));
  const rel = path.relative(path.resolve(root), d);
  if (!rel.startsWith('..') && !path.isAbsolute(rel)) throw new Error('what the runner keeps would be inside the repository (' + d + '); it is kept outside it');
  return d;
}
/* the code a run is for: the commit, the comparison point, and a fingerprint of anything not yet committed */
function codeKey(root, baseSha) {
  const git = a => cp.execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
  const head = git(['rev-parse', 'HEAD']).trim(), h = crypto.createHash('sha256');
  h.update(git(['diff', 'HEAD', '--binary']));
  git(['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean).sort().forEach(f => { h.update(f + '\0'); try { h.update(fs.readFileSync(path.join(root, f))); } catch (e) {} h.update('\0'); });
  return head.slice(0, 12) + '-' + baseSha.slice(0, 12) + '-' + h.digest('hex').slice(0, 16);
}
const SHAPE = ['v', 'key', 'cmd', 'code', 'seconds', 'start', 'alone'];
function readKept(file, key) {
  let text = ''; try { text = fs.readFileSync(file, 'utf8'); } catch (e) { return { last: new Map(), untrusted: 0 }; }
  const last = new Map(); let untrusted = 0;
  text.split('\n').filter(Boolean).forEach(l => {
    let o; try { o = JSON.parse(l); } catch (e) { untrusted++; return; }
    const ok = o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).sort().join() === [...SHAPE].sort().join() && o.v === 1 &&
      typeof o.key === 'string' && typeof o.cmd === 'string' && (Number.isInteger(o.code) || o.code === 'timed out' || o.code === 'stopped') && Number.isInteger(o.seconds) && o.seconds >= 0 &&
      typeof o.start === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(o.start) && typeof o.alone === 'boolean';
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
    const started = path.join(logDir, 'started-' + process.pid + '-' + (++n));
    const inner = ['bash', '-c', 'date +%s%N > "$RUN_CHECKS_STARTED"; exec bash -c "$RUN_CHECKS_CMD"'];
    const locks = mode.slot ? [mode.slot] : mode.both || [];
    locks.forEach(l => { try { fs.mkdirSync(path.dirname(l), { recursive: true }); } catch (e) {} });
    /* -n: a slot held by someone else is said at once (flock's own exit, 75 here, and no start written) */
    const argv = mode.slot ? ['flock', '-n', '-E', '75', mode.slot].concat(inner) : mode.both ? ['flock', mode.both[0], 'flock', mode.both[1]].concat(inner) : inner;
    const env = Object.assign({}, process.env, { RUN_CHECKS_STARTED: started, RUN_CHECKS_CMD: slice.run });
    /* where this machine keeps Playwright: put after whatever NODE_PATH already says, never in place of it */
    const TOOLS = '/opt/node-tools/node_modules';
    if (fs.existsSync(TOOLS) && !(env.NODE_PATH || '').split(':').includes(TOOLS)) env.NODE_PATH = (env.NODE_PATH ? env.NODE_PATH + ':' : '') + TOOLS;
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
function stopAll() { LIVE.forEach(ch => { try { process.kill(-ch.pid, 'SIGTERM'); } catch (e) {} }); }

/* ---------- the run: o = { slices, exec, kept: {file, key}, times: file, locks, log, sleep, now } ---------- */
async function runPlan(o) {
  const { slices, exec, log } = o, locks = o.locks || LOCKS, sleep = o.sleep || (ms => new Promise(r => setTimeout(r, ms))), now = o.now || (() => Date.now());
  const k = readKept(o.kept.file, o.kept.key), times = readTimes(o.times), res = new Map(), t0 = now();
  if (k.untrusted) log(k.untrusted + ' kept line(s) are not the shape this writes, so they are not trusted');
  const todo = [];
  slices.forEach(s => { const g = o.resume && k.last.get(s.cmd); if (g && g.code === 0) res.set(s.cmd, { kept: g }); else todo.push(s); });
  const finish = (s, r, start, alone) => {
    const rec = { v: 1, key: o.kept.key, cmd: s.cmd, code: r.code, seconds: Math.round((now() - start) / 1000), start: new Date(start).toISOString(), alone };
    keep(o.kept.file, rec);
    if (r.code === 0) keepTime(o.times, s.cmd, rec.seconds);
    log((alone ? 'alone: ' : '') + (r.code === 0 ? 'green' : 'RED (' + r.code + ')') + ' in ' + span(rec.seconds) + ' — ' + s.cmd);
    return Object.assign({ rec, tail: r.code === 0 ? '' : P.redLines(r.out), out: r.out }, r);
  };
  const runOne = async (s, mode) => { const start = now(); const r = await exec(Object.assign({ run: s.run || s.cmd }, s), mode); return { r, start: Number.isFinite(r.startedAt) ? r.startedAt : start }; };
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
    const { r, start } = await runOne(s, { both: locks }); x.again = finish(s, r, start, true);
  }
  return { res, seconds: Math.round((now() - t0) / 1000) };
}

/* ---------- the report ---------- */
function report(slices, run, base) {
  const lines = [], md = [];
  let own = 0, red = 0;
  slices.forEach(s => {
    const x = run.res.get(s.cmd);
    if (x.kept) { lines.push(`- ${s.cmd}: already green for this code (kept from ${x.kept.start}, ${span(x.kept.seconds)})`); md.push(`- \`${s.cmd}\`: passed (kept green for this code)`); return; }
    const f = x.first, a = x.again; own += f.rec.seconds + (a ? a.rec.seconds : 0);
    if (f.code === 0) { lines.push(`- ${s.cmd}: passed in ${span(f.rec.seconds)}`); md.push(`- \`${s.cmd}\`: passed`); }
    else if (a && a.code === 0) { lines.push(`- ${s.cmd}: failed (${f.code}) in ${span(f.rec.seconds)}, then passed alone in ${span(a.rec.seconds)}`); md.push(`- \`${s.cmd}\`: failed (${f.code}), then passed alone`); }
    else { red++; const w = a || f; lines.push(`- ${s.cmd}: FAILED (${f.code}${a ? ', and again alone: ' + a.code : ''}) — ${w.tail}${w.log ? ' (the whole output: ' + w.log + ')' : ''}`); md.push(`- \`${s.cmd}\`: FAILED (${f.code}${a ? `, and again alone: ${a.code}` : ''})`); }
  });
  const head = `${slices.length} slice(s): ${red ? red + ' RED' : 'every one green'}. From start to end ${span(run.seconds)}; the slices' own times add up to ${span(own)}.`;
  return { red, text: [head, ''].concat(lines, ['', `### Checks run by hand (run by scripts/run-checks.js against ${base}; every check also runs on GitHub)`, ''], md).join('\n') };
}
/* a red's whole output goes to a file outside the repository, named in the report */
function saveLogs(run, dir) {
  run.res.forEach((x, cmd) => [x.first, x.again].forEach((w, i) => { if (!w || w.code === 0) return;
    try { fs.mkdirSync(dir, { recursive: true }); w.log = path.join(dir, crypto.createHash('sha1').update(cmd).digest('hex').slice(0, 10) + (i ? '-alone' : '') + '.log'); fs.writeFileSync(w.log, '$ ' + cmd + '\n' + w.out); } catch (e) { w.log = null; } }));
}

/* ---------- its own red cases: plain node, made-up slices, files outside the repository ---------- */
async function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'run-checks-selftest-')), bad = [];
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
    want(es.join() === 'map,body,rest', 'the engine\'s check runs as its three parts', es.join());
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
    const mf = path.join(tmp, 'mal.jsonl'), mk1 = c => ({ v: 1, key: 'm', cmd: c, code: 0, seconds: 2, start: '2026-01-01T00:00:00.000Z', alone: false });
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
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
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
  const { bad, r } = P.planFor(A.base);
  if (bad.length) { console.log('THE TABLE IS OUT OF DATE — nothing run:\n- ' + bad.join('\n- ')); return 2; }
  const ctx = realCtx(A.base), picked = r.run.map(l => withBase(l.split('  — ')[0], ctx));
  const slices = planOf(picked, ctx), wrong = checkPlan(picked, slices, ctx);
  if (wrong.length) { console.log('THE PLAN DOES NOT MATCH THE PICKER\'S LIST — nothing run:\n- ' + wrong.join('\n- ')); return 2; }
  let store; try { store = storeDir(ROOT); } catch (e) { console.log('RED — ' + e.message); return 1; }
  const key = codeKey(ROOT, b.sha), timesFile = path.join(store, 'times.json'), times = readTimes(timesFile), est = estimate(slices, times);
  console.log(r.out.join('\n'));
  console.log(`\n${picked.length} check(s) picked against ${A.base}, run as ${slices.length} slice(s); ${slices.filter(s => s.browser).length} wait for a browser slot.`);
  console.log(est.unknown === slices.length ? 'No estimate yet: no slice has a kept time from an earlier run.' : `Estimate from the kept times: about ${span(est.seconds)}${est.unknown ? ` for the slices that have one; ${est.unknown} slice(s) have none yet and are not counted, so it may be longer` : ''}.`);
  if (A.plan) {
    queueOrder(slices, times).forEach(s => console.log(`- ${s.cmd}${s.browser ? '  [browser slot]' : ''}${Number.isInteger(times[s.cmd]) ? '  (' + span(times[s.cmd]) + ' last time)' : ''}`));
    console.log(`\nSkipped (${r.skip.length}):\n- ` + r.skip.join('\n- ')); return 0;
  }
  ['SIGINT', 'SIGTERM'].forEach(sig => process.on(sig, () => { stopAll(); console.log('\nstopped: each slice that had ended is kept; run again with --resume to carry on'); process.exit(130); }));
  const run = await runPlan({ slices, exec: realExec(ROOT, store), kept: { file: path.join(store, 'runs', key + '.jsonl'), key }, times: timesFile, resume: A.resume, log: l => process.stderr.write(l + '\n') });
  saveLogs(run, path.join(store, 'logs', key));
  const rep = report(slices, run, A.base);
  console.log('\n' + rep.text + `\n\nSkipped (${r.skip.length}):\n- ` + r.skip.join('\n- '));
  return rep.red ? 1 : 0;
}
if (require.main === module) main().then(c => process.exit(c), e => { console.error(e && e.stack || e); process.exit(1); });
module.exports = { readArgs, resolveBase, partsOf, slicesOf, planOf, checkPlan, queueOrder, estimate, runPlan, report, readKept, LOCKS };
