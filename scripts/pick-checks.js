#!/usr/bin/env node
/* PICK THE CHECKS A CHANGE TOUCHES (the owner's confirmed goal of 2026-11-23 on running checks by hand).

   Every check below runs on GitHub on every pull request, all of them, for now, as today. This is for the checks a
   person or an agent runs BY HAND before opening one: only the checks that read what the change touches, picked from
   ONE table rather than from memory.

     node scripts/pick-checks.js [--base origin/main]          what would run, and why; what is skipped, and why
     node scripts/pick-checks.js [--base origin/main] --run    run them one at a time, rerun each failure once alone,
                                                               and print the list a pull request carries
     node scripts/pick-checks.js --selftest                    its own red cases

   HOW A CHECK IS PICKED. Each row of CHECKS names the file the check is (`self`), the command that runs it, and what it
   reads (`reads`: folders ending in "/" and files). A check runs when a changed file is one it reads, its own file, or a
   module its own file requires. Its self-test (`selftest`) runs when its own file or a module it requires changed, or
   any file its own file names (its planted faults are written into copies of those files, so a change to one can break
   the plant); a row that lists its `plants` is read by that list instead. A row marked `quick` (it takes seconds) runs
   on every change: listing what it reads still matters, because that is how a changed file is known at all.
   THE SAFE DEFAULT. A changed file that no row reads, and that no check is or requires, is a file the table does not
   know: then EVERY check runs, and the file is named, so the gap costs time and never a missed check. The same when the
   workflow that lists the checks changes. A change to this table runs its own red cases (its row below), which prove
   how it picks; the files the same change touches pick the rest as any change's do.
   THE GUARD. Every check the workflow names (.github/workflows/ci.yml) must be a row here, and every row's file must
   exist; otherwise nothing is picked and it exits 2, so a new check cannot be skipped without anyone noticing. It reads
   a check in a sub-folder too (test/lib/outlines.js): reading only one folder deep, it missed that one until 2026-12-09.
   A check that fails is run once more, alone, before it counts as a failure (a busy machine fails some of them). */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const ROOT = path.resolve(__dirname, '..');
const WORKFLOW = '.github/workflows/ci.yml';
const SELF = 'scripts/pick-checks.js';

/* what the published site is made of (scripts/build-site.sh copies these, and test/public.js reads the copy) */
const SITE = ['index.html', 'shell.css', 'sw.js', 'sw-register.js', 'frame-guard.js', 'qr.js', 'manifest.webmanifest', 'icon-192.png',
  'icon-512.png', 'engine/', 'vendor/', 'content/', 'scripts/build-site.sh'];
const GAME = ['engine/', 'vendor/', 'index.html', 'shell.css', 'sw.js', 'sw-register.js', 'frame-guard.js', 'manifest.webmanifest'];
const NOTES = ['docs/', '.claude/', '.github/', 'AGENTS.md', 'CLAUDE.md', 'README.md', 'CONTRIBUTING.md', 'SECURITY.md', 'LICENSING.md',
  'LICENSE', 'LICENSE-ART-AND-WRITING.txt', '.gitignore'];

/* THE ONE TABLE. `run`: how it is run by hand (a base ref is put where {base} stands). `gh`: it needs what only the
   GitHub run hands it, so by hand it is listed, not run, with that reason. */
const CHECKS = [
  { self: SELF, selftest: 'node scripts/pick-checks.js --selftest', quick: true, reads: [] },
  { self: 'scripts/run-checks.js', selftest: 'node scripts/run-checks.js --selftest', quick: true, reads: [] },
  { self: 'test/keys.js', run: 'node test/keys.js', selftest: 'node test/keys.js --selftest', quick: true, reads: ['*'] },
  { self: 'test/authors.js', run: 'node test/authors.js {base} HEAD', selftest: 'node test/authors.js --selftest', quick: true, reads: ['*'] },
  { self: 'test/vendored.js', run: 'node test/vendored.js', quick: true, reads: ['vendor/', 'qr.js', 'test/vendor.sha256'] },
  { self: 'test/quotes.js', run: 'node test/quotes.js --range {base}..HEAD', selftest: 'node test/quotes.js --selftest', quick: true, reads: ['*'] },
  { self: 'test/pointers.js', run: 'node test/pointers.js', selftest: 'node test/pointers.js --selftest', quick: true, reads: NOTES },
  { self: 'test/gate.js', run: 'node test/gate.js', selftest: 'node test/gate.js --selftest', quick: true, reads: ['.github/'] },
  { self: 'test/publish.js', run: 'node test/publish.js', selftest: 'node test/publish.js --selftest', quick: true, reads: ['.github/workflows/pages.yml'] },
  { self: 'test/protect.js', selftest: 'node test/protect.js --selftest', quick: true, reads: ['.github/'] },
  { self: 'test/pushguard.js', selftest: 'node test/pushguard.js --selftest', quick: true, reads: ['.claude/'] },
  { self: 'scripts/clean-copy.js', selftest: 'node scripts/clean-copy.js --selftest', quick: true, reads: [] },
  { self: 'scripts/private-terms.js', selftest: 'node scripts/private-terms.js --selftest', quick: true, reads: ['*'],
    gh: 'its run over a range needs the private list of terms, which a session runs among its scans before every push' },
  { self: 'test/toolguard.js', selftest: 'node test/toolguard.js --selftest', quick: true, reads: ['.claude/', 'docs/'] },
  { self: 'test/dice.js', run: 'node test/dice.js', selftest: 'node test/dice.js --selftest', quick: true, reads: ['engine/', 'content/', 'test/', 'sw.js'] },
  { self: 'test/plants.js', run: 'node test/plants.js --base origin/main', selftest: 'node test/plants.js --selftest', quick: true, reads: ['engine/engine3d.js', 'test/lib/', 'vendor/', 'scripts/leaf-uses.js', 'content/', 'test/garden/'] },
  { self: 'scripts/leaf-uses.js', run: 'node scripts/leaf-uses.js --check', selftest: 'node scripts/leaf-uses.js --selftest', quick: true, reads: ['engine/engine3d.js', 'test/plants.js', 'test/lib/', 'vendor/', 'content/', 'test/garden/'] },
  { self: 'scripts/plant-names.js', selftest: 'node scripts/plant-names.js --selftest', quick: true, reads: ['engine/engine3d.js', 'test/plants.js', 'test/lib/', 'vendor/'] },
  { self: 'test/bump.js', run: 'node test/bump.js {base}', quick: true, reads: ['engine/', 'content/meridian/config.js', 'content/horno/config.js', 'content/gauge/', 'sw.js'] },
  /* buildings from outlines in plain node: it cuts the outline code out of the engine's two drawing files and runs it on the
     vendored 3D library, against the same code at {base} (test/engine.smoke.js also calls it in the browser) */
  { self: 'test/lib/outlines.js', run: 'node test/lib/outlines.js --base {base}', quick: true, reads: ['engine/engine.js', 'engine/engine3d.js', 'vendor/'] },
  /* the walkway's structures in plain node: the shape library's pieces bigger than a tile, each through the engine's builder,
     each measured by its own file in test/structures/ */
  { self: 'test/structures.js', run: 'node test/structures.js', quick: true, reads: ['engine/shapes.js', 'engine/engine3d.js', 'test/structures/', 'vendor/'] },
  /* --ci reads what the workflow hands it; by hand it is told it is a pull request into main, as GitHub would tell it */
  { self: 'test/prims.js', run: 'EVENT=pull_request BASE_REF=main node test/prims.js --ci', selftest: 'node test/prims.js --selftest', reads: ['content/meridian/', 'content/horno/', 'engine/engine3d.js', 'engine/shapes.js', 'vendor/'] },
  { self: 'test/smoke.js', run: 'node test/smoke.js', reads: ['content/meridian/', 'test/has.js'].concat(GAME) },
  { self: 'test/kitchen-seams.js', run: 'node test/kitchen-seams.js', reads: GAME },
  { self: 'test/engine.smoke.js', run: 'node test/engine.smoke.js --index index.html', reads: ['content/', 'docs/REGRESSION.md', 'test/has.js'].concat(GAME) },
  { self: 'test/gauge.js', run: 'node test/gauge.js --world plain && node test/gauge.js --world 3d && node test/gauge.js --world lib', reads: ['content/gauge/', 'content/meridian/'].concat(GAME) },
  { self: 'test/horno.js', run: 'node test/horno.js', reads: ['content/horno/', 'content/meridian/'].concat(GAME) },
  { self: 'test/offline.js', run: 'node test/offline.js', reads: ['content/horno/', 'content/meridian/'].concat(GAME) },
  /* `lock`: the one fixed folder it builds into, which every run on the machine shares; the check runner holds
     `<that folder>.lock` while it runs (scripts/run-checks.js) */
  { self: 'test/public.js', run: 'bash scripts/build-site.sh /tmp/_site && node test/public.js /tmp/_site', lock: '/tmp/_site', reads: SITE },
];

/* ---------- reading the table ---------- */
const covers = (pat, f) => pat === '*' || (pat.endsWith('/') ? f.startsWith(pat) : f === pat);
const exists = f => fs.existsSync(path.join(ROOT, f));
/* a check's own modules: what its file requires from this repository, and what those require */
function deps(file, seen) {
  seen = seen || new Set();
  if (seen.has(file) || !exists(file)) return seen;
  seen.add(file);
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8'), re = /require\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g;
  let m;
  while ((m = re.exec(src))) {
    let r = path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1]));
    if (!/\.[a-z]+$/.test(r)) r += '.js';
    deps(r, seen);
  }
  return seen;
}
/* every file of this repository its own file names in a string: where its planted faults are written */
function named(file) {
  if (!exists(file)) return new Set();
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8'), out = new Set(), re = /['"`]((?:\.\.\/)*(?:[\w.-]+\/)+[\w.-]+\.[a-z0-9]+)/gi;
  let m;
  while ((m = re.exec(src))) { const f = m[1].replace(/^(\.\.\/)+/, ''); if (exists(f)) out.add(f); }
  return out;
}
/* the guard: the workflow's checks against the table */
function guard(table, workflowText) {
  const listed = new Set(), re = /node\s+((?:test|scripts|docs\/templates|\.github\/scripts)\/(?:[\w.-]+\/)*[\w.-]+\.js)/g;
  let m;
  while ((m = re.exec(workflowText))) listed.add(m[1]);
  const rows = new Set(table.map(c => c.self)), bad = [];
  listed.forEach(f => { if (!rows.has(f)) bad.push(`the workflow runs ${f}, and the table has no row for it: add one, saying what it reads`); });
  table.forEach(c => { if (!exists(c.self)) bad.push(`the table has a row for ${c.self}, which does not exist`); });
  return bad;
}
/* the pick: for each check, whether it runs and its self-test runs, and why; and the files nothing knows */
function pick(table, changed) {
  const always = changed.filter(f => f === WORKFLOW);
  const info = table.map(c => ({ c, own: deps(c.self), names: named(c.self) }));
  const planted = (c, names, f) => c.plants ? c.plants.some(p => covers(p, f)) : names.has(f);
  const known = f => info.some(({ c, own, names }) => c.reads.some(p => p !== '*' && covers(p, f)) || own.has(f) || planted(c, names, f));
  const unknown = changed.filter(f => !known(f) && !always.includes(f));
  const all = unknown.length > 0 || always.length > 0;
  const rows = info.map(({ c, own, names }) => {
    const hitRead = changed.find(f => c.reads.some(p => covers(p, f))), hitOwn = changed.find(f => own.has(f)), hitName = changed.find(f => planted(c, names, f));
    let main = null, self = null;
    if (c.run) main = all ? 'every check runs' : c.quick ? 'quick: it runs on every change' : hitOwn ? `its own file changed (${hitOwn})` : hitRead ? `it reads ${hitRead}` : null;
    if (c.selftest) self = all ? 'every check runs' : c.quick ? 'quick: it runs on every change' : hitOwn ? `its own file changed (${hitOwn})` : hitName ? `its planted faults are written into ${hitName}` : null;
    return { c, main, self };
  });
  return { rows, unknown, always, all };
}
/* the comparison point, read strictly: a name git knows as a commit, turned into its sha. A name that starts with '-'
   would reach git as an option, and a branch name may hold shell characters, so only the sha is ever passed on */
function resolvePoint(name, root) {
  if (typeof name !== 'string' || !name || name.startsWith('-')) return { error: '--base needs the point to compare with after it (--base origin/main)' };
  const r = cp.spawnSync('git', ['rev-parse', '--verify', '--quiet', '--end-of-options', name + '^{commit}'], { cwd: root || ROOT, encoding: 'utf8' });
  const sha = String(r.stdout || '').trim();
  return r.status === 0 && /^[0-9a-f]{40}$/.test(sha) ? { sha } : { error: 'git knows no commit called ' + name + ', so there is nothing to compare with' };
}
const isSha = s => /^[0-9a-f]{40}$/.test(String(s));
function changedFiles(base) {
  if (!isSha(base)) throw new Error('the comparison point must be a resolved commit');
  const sh = a => cp.execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const set = new Set(sh(['diff', '--name-only', '--end-of-options', base, '--']).concat(sh(['ls-files', '--others', '--exclude-standard'])));
  return [...set].sort();
}
function report(p, changed) {
  const out = [`${changed.length} file(s) changed.`];
  if (p.always.length) out.push(`EVERY CHECK RUNS: the workflow that lists the checks changed (${p.always.join(', ')}).`);
  if (p.unknown.length) out.push(`EVERY CHECK RUNS: no row of the table reads ${p.unknown.join(', ')} — add what reads it, so the next change is picked.`);
  const run = [], skip = [];
  p.rows.forEach(({ c, main, self }) => {
    if (c.gh) { skip.push(`${c.self}: its run is not done by hand — ${c.gh}`); if (!c.selftest) return; }
    if (c.run) (main ? run : skip).push(main ? `${c.run}  — ${main}` : `${c.run}  — skipped: it reads none of the changed files`);
    if (c.selftest) (self ? run : skip).push(self ? `${c.selftest}  — ${self}` : `${c.selftest}  — skipped: neither it nor what it plants into changed`);
  });
  return { out, run, skip };
}

/* ---------- running them ---------- */
/* WHAT A RED SAID (2026-11-28, the running findings on faster checks): a red's last three lines were often counted
   lines, not the red, so finding it cost a rerun of the whole check. The red lines themselves are kept (from the last line
   that starts with FAIL, seven lines), with the dice's starting number where the check prints one, and the whole output
   goes to a file outside the repository, named in the report. */
function redLines(text) {
  const lines = String(text || '').trim().split('\n').filter(l => !/dbus|^\[pid=/.test(l));
  const at = lines.map((l, i) => /^\s*FAIL\b/.test(l) ? i : -1).filter(i => i >= 0).pop();
  const reds = at === undefined ? lines.slice(-3) : lines.slice(at, at + 7);
  const dice = lines.filter(l => /^\s*THE DICE: the dice started from/.test(l)).slice(-1);
  return reds.concat(dice.filter(d => !reds.includes(d))).map(l => l.trim()).join(' / ');
}
/* the folder a row's own lock guards, for a command as the table writes it ({base} still in it), or null */
const lockOf = cmd => { const row = CHECKS.find(c => c.lock && (c.run === cmd || c.selftest === cmd)); return row ? row.lock : null; };
/* runs each command, and once more alone when red. A row that names a folder it builds into (`lock`) runs inside
   `flock <that folder>.lock`, the same lock the check runner takes, so the two never build there at once */
function runAll(cmds, base, lockFor) {
  if (!isSha(base)) throw new Error('the comparison point must be a resolved commit');
  const lockOfCmd = lockFor || lockOf;
  const res = [], dir = path.join(os.tmpdir(), 'pick-checks-' + process.pid); let n = 0;
  const once = cmd => { const lk = lockOfCmd(cmd), argv = (lk ? ['flock', path.resolve(lk) + '.lock'] : []).concat(['bash', '-c', cmd.replace(/\{base\}/g, base)]);
    const r = cp.spawnSync(argv[0], argv.slice(1), { cwd: ROOT, encoding: 'utf8', timeout: 25 * 60 * 1000, maxBuffer: 1 << 28 });
    const all = (r.stdout || '') + (r.stderr || ''); let log = null;
    try { fs.mkdirSync(dir, { recursive: true }); log = path.join(dir, (++n) + '.log'); fs.writeFileSync(log, '$ ' + cmd + '\n' + all); } catch (e) { log = null; }
    return { code: r.status === null ? 'timed out' : r.status, tail: redLines(all), log }; };
  cmds.forEach(cmd => { process.stderr.write(`running ${cmd}\n`); res.push({ cmd, first: once(cmd) }); });
  res.filter(r => r.first.code !== 0).forEach(r => { process.stderr.write(`again, alone: ${r.cmd}\n`); r.again = once(r.cmd); });
  return res;
}

/* ---------- its own red cases ---------- */
function selftest() {
  const fails = [], ok = (cond, what) => { cases++; if (!cond) fails.push(what); };
  let cases = 0;
  const has = (p, file, which) => p.rows.some(r => r.c.self === file && r[which]);
  let p = pick(CHECKS, ['engine/engine.js']);
  ok(has(p, 'test/smoke.js', 'main') && has(p, 'test/engine.smoke.js', 'main') && has(p, 'test/gauge.js', 'main'), 'a change to the engine runs the game\'s suites');
  ok(!p.all, 'a change to a file the table knows does not run every check');
  p = pick(CHECKS, ['content/horno/maps.js']);
  ok(has(p, 'test/horno.js', 'main') && !has(p, 'test/smoke.js', 'main'), 'a change to the oven world runs its checks and not Meridian\'s own');
  p = pick(CHECKS, ['docs/3D-LOG.md']);
  ok(!has(p, 'test/smoke.js', 'main') && !has(p, 'test/engine.smoke.js', 'main') && has(p, 'test/pointers.js', 'main'), 'a change to the notes runs only the checks that read them');
  p = pick(CHECKS, ['docs/REGRESSION.md']);
  ok(has(p, 'test/engine.smoke.js', 'main'), 'the one note the engine suite reads runs it');
  p = pick(CHECKS, ['newfolder/thing.txt']);
  ok(p.all && p.rows.every(r => !r.c.run || r.main), 'a file the table does not know runs every check');
  ok(p.unknown.includes('newfolder/thing.txt'), 'the file the table does not know is named');
  p = pick(CHECKS, [WORKFLOW]);
  ok(p.all, 'a change to the workflow that lists the checks runs every check');
  p = pick(CHECKS, [SELF]);
  ok(!p.all && has(p, SELF, 'self'), 'a change to the table runs its own red cases, not every check');
  p = pick(CHECKS, ['test/prims.js']);
  ok(has(p, 'test/prims.js', 'main') && has(p, 'test/prims.js', 'self'), 'a change to a check runs it and its self-test');
  const wf = fs.readFileSync(path.join(ROOT, WORKFLOW), 'utf8');
  ok(guard(CHECKS, wf).length === 0, 'the table has a row for every check the workflow runs: ' + guard(CHECKS, wf).join('; '));
  ok(guard(CHECKS.filter(c => c.self !== 'test/horno.js'), wf).some(s => /test\/horno\.js/.test(s)), 'a check the workflow runs with no row is caught');
  ok(guard(CHECKS.filter(c => c.self !== 'test/lib/outlines.js'), wf).some(s => /test\/lib\/outlines\.js/.test(s)), 'a check the workflow runs from a sub-folder, with no row, is caught');
  ok(guard([], 'run: node test/lib/a/b.js --base x && node scripts/c.js').join(' ').includes('test/lib/a/b.js'), 'a check two folders down is read whole, not cut at its first folder');
  p = pick(CHECKS, ['engine/engine3d.js']);
  ok(has(p, 'test/lib/outlines.js', 'main'), 'a change to the engine\'s 3D file runs the outline check');
  ok(guard(CHECKS.concat([{ self: 'test/no-such-check.js', reads: [] }]), wf).some(s => /no-such-check/.test(s)), 'a row for a file that does not exist is caught');
  /* the comparison point: only a resolved sha goes on, to git or into a command */
  const head = cp.execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(), scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'pick-checks-selftest-'));
  ok(resolvePoint('HEAD').sha === head && /needs the point/.test(resolvePoint('--output=' + path.join(scratch, 'x')).error || '') && /no commit called/.test(resolvePoint('x;touch${IFS}pwned;#').error || ''), 'a comparison point is turned into its sha; one that starts with - or that git does not know is refused');
  let threw = 0; try { changedFiles('HEAD'); } catch (e) { threw++; } try { runAll(['echo {base}'], 'x;echo pwned'); } catch (e) { threw++; }
  ok(threw === 2, 'git and the commands are given only a resolved sha, never a name');
  const cliOut = path.join(scratch, 'written-by-git');
  const cli = cp.spawnSync(process.execPath, [__filename, '--base', '--output=' + cliOut], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  const cli2 = cp.spawnSync(process.execPath, [__filename, '--base', 'x;touch${IFS}' + path.join(scratch, 'pwned') + ';#', '--run'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
  ok(cli.status === 2 && !fs.existsSync(cliOut) && cli2.status === 2 && !fs.existsSync(path.join(scratch, 'pwned')) && /ASKED WRONGLY/.test(cli.stdout + cli2.stdout), 'the command line refuses --base --output=<file> and a name git does not know, and nothing is written or run: ' + cli.status + ' ' + cli2.status);
  fs.rmSync(scratch, { recursive: true, force: true });
  /* --run holds a row's own lock too: a command that tries the same lock without waiting finds it held */
  const lockScratch = fs.mkdtempSync(path.join(os.tmpdir(), 'pick-checks-lock-')), lockDir = path.join(lockScratch, 'site');
  const held = runAll(['flock -n -E 7 ' + JSON.stringify(lockDir + '.lock') + ' true'], head, () => lockDir), free = runAll(['true'], head, () => null);
  fs.rmSync(lockScratch, { recursive: true, force: true }); fs.rmSync(path.join(os.tmpdir(), 'pick-checks-' + process.pid), { recursive: true, force: true });
  ok(held[0].first.code === 7 && free[0].first.code === 0 && lockOf('bash scripts/build-site.sh /tmp/_site && node test/public.js /tmp/_site') === '/tmp/_site', '--run builds the published site inside the lock beside its folder, as the check runner does');
  const locked = CHECKS.filter(c => c.lock);
  ok(locked.length > 0 && locked.every(c => path.isAbsolute(c.lock) && String(c.run).includes(c.lock)), 'a row\'s own lock names, in full, the folder its command builds into');
  const red = redLines('  THE DICE: the dice started from 7 on every page\nCOUNT-ONLY: one\nFAIL (index.html)\n- the tram drives through the cat\nError: the page closed\n    at one (x.js:1)\n    at two (x.js:2)\n    at three (x.js:3)\n[pid=12][err] dbus noise');
  ok(/the tram drives through the cat/.test(red), 'a red\'s own line is kept, not only its last lines: ' + red);
  ok(/started from 7/.test(red), 'the dice\'s starting number is kept with a red: ' + red);
  ok(/the third/.test(redLines('one\ntwo\nthe third')) && !/FAIL/.test(redLines('one\ntwo\nthe third')), 'a check with no FAIL line keeps its last lines');
  if (fails.length) { console.log('RED — the check picker:\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log(`OK — the check picker: ${cases} cases, each as it should be.`);
}

/* ---------- the command line ---------- */
/* the change's list against a comparison point: what this file's command line prints, and what the check runner
   (scripts/run-checks.js) runs, from this one function, so the two never pick differently */
function planFor(base) {
  const bad = guard(CHECKS, fs.readFileSync(path.join(ROOT, WORKFLOW), 'utf8'));
  if (bad.length) return { bad };
  const changed = changedFiles(base), p = pick(CHECKS, changed);
  return { bad, changed, p, r: report(p, changed) };
}
if (require.main === module) {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) { selftest(); process.exit(0); }
  const bi = a.indexOf('--base'), name = bi >= 0 ? a[bi + 1] : 'origin/main', point = resolvePoint(name);
  if (point.error) { console.log('THE CHECK PICKER WAS ASKED WRONGLY — nothing picked: ' + point.error); process.exit(2); }
  const base = point.sha;
  const { bad, r } = planFor(base);
  if (bad.length) { console.log('THE TABLE IS OUT OF DATE — nothing picked:\n- ' + bad.join('\n- ')); process.exit(2); }
  console.log(r.out.join('\n'));
  if (!a.includes('--run')) { console.log(`\nTO RUN (${r.run.length}):\n- ` + r.run.join('\n- ') + `\n\nSKIPPED (${r.skip.length}):\n- ` + r.skip.join('\n- ')); process.exit(0); }
  const res = runAll(r.run.map(l => l.split('  — ')[0]), base);
  const failed = res.filter(x => x.first.code !== 0 && (!x.again || x.again.code !== 0));
  console.log(`\n### Checks run by hand (picked by scripts/pick-checks.js against ${name} (${base.slice(0, 12)}); every check also runs on GitHub)\n`);
  res.forEach(x => console.log(`- \`${x.cmd.replace(/\{base\}/g, base)}\`: ${x.first.code === 0 ? 'passed' : x.again && x.again.code === 0 ? `failed (${x.first.code}), then passed run alone` : `FAILED (${x.first.code}${x.again ? `, and again alone: ${x.again.code}` : ''}) — ${(x.again || x.first).tail}${(x.again || x.first).log ? ` (the whole output: ${(x.again || x.first).log})` : ''}`}`));
  console.log(`\nSkipped (${r.skip.length}):\n- ` + r.skip.join('\n- '));
  process.exit(failed.length ? 1 : 0);
}
module.exports = { CHECKS, pick, guard, deps, named, redLines, planFor, resolvePoint };
