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
   VERSION NUMBERS ALONE. A file whose change against the comparison point is only version-number lines does not count
   as touching the checks that read it, except the checks that read the version numbers themselves. Version-number
   lines are exactly: `const GAMEV="<name>-v<number>";` in a file named config.js, `const CACHE = "<name>-v<number>";` in
   a file named sw.js (that literal and at most a trailing comment, nothing else on the line), and the changelog
   comments in the unbroken run of them straight after GAMEV (each opens its line with the version it records,
   `/* mq-v339 (2026-12-11): ...`, and closes at the end of a line with nothing after it, on its first line or a later
   one). The texts decide, not the diff's hunks: with the version line marked in place and the changelog comments taken
   out of each side, the rest must be the same, line for line, so a version line added, dropped or moved still counts.
   A file added, deleted, renamed, binary or with its mode changed, or with any other line changed, counts as usual.
   A check still runs when its own file or a module it requires reads a version number from the text (`GAMEV =` or
   `CACHE =` in what it matches: today the version check, the lockstep in test/smoke.js and test/public.js, and the
   update in test/offline.js), when its own file is such a file, requires it or plants into it; the quick checks run
   on every change anyway; and a file no row reads is still every check, as before.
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
  { self: 'test/gate.js', run: 'node test/gate.js', selftest: 'node test/gate.js --selftest', quick: true, reads: ['.github/', 'test/engine.smoke.js', 'test/gauge.js', 'test/horno.js'] },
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
  /* a shop walked into: its rules, its squares and its block cut from the building, in plain node, against the same code at {base}
     (test/engine.smoke.js also calls its browser half) */
  { self: 'test/lib/walkin.js', run: 'node test/lib/walkin.js --node --base {base}', quick: true, reads: ['engine/engine.js', 'engine/engine3d.js', 'vendor/', 'test/lib/walkin-front.js', 'test/lib/walkin-doors.js', 'test/lib/walkin-inside.js', 'test/lib/walkin-near.js', 'test/lib/walkin-wear.js', 'test/lib/walkin-lamps-paper.js', 'test/lib/walkin-doorway.js'] },
  /* his head on his shoulders, in plain node: it cuts his body's maker out of the engine's two files, runs it on the vendored 3D
     library and measures his skull, his neck, his ear and his jaw as they are drawn (test/engine.smoke.js also calls it, `--part body`) */
  { self: 'test/lib/heads.js', run: 'node test/lib/heads.js', selftest: 'node test/lib/heads.js --selftest', quick: true, reads: ['engine/engine.js', 'engine/engine3d.js', 'vendor/'] },
  /* structures stood in a world, in plain node: it cuts the structures' code out of the engine and stands the shape
     library's pieces in test worlds, then holds every pack's worlds and the boot loader to the same code at {base} */
  { self: 'test/lib/structures-seam.js', run: 'node test/lib/structures-seam.js --base {base}', quick: true, reads: ['engine/engine.js', 'engine/engine3d.js', 'engine/shapes.js', 'engine/boot.js', 'content/', 'test/lib/parts.js', 'vendor/'] },
  /* the motorbike's parking rules in plain node: it cuts the rules out of the engine and the motorbike out of the shape library,
     asks every rule on its own plant in worlds of its own, and reads every pack and every engine file for a BIKEAT or a call */
  { self: 'test/lib/bike-seam.js', run: 'node test/lib/bike-seam.js', quick: true, reads: ['engine/', 'content/', 'index.html'] },
  /* the rider and the hands in plain node: it makes the engine's bodies whole and asks their triangles about the hands, what they hold, and
     a rider on the library's motorbike and on made-up ones, some of it held to the same code at {base} */
  { self: 'test/lib/rider.js', run: 'node test/lib/rider.js --base {base}', quick: true, reads: ['engine/engine.js', 'engine/engine3d.js', 'engine/shapes.js', 'vendor/'] },
  /* the starting bodies in plain node: it holds today's body to the same code at {base}, point by point, on differently built and dressed people,
     asks the list and the one place that says which body is drawn, reads every file the game loads for one that changes it, and measures
     every other body of the list. Two to three minutes, so not marked quick: it runs where something it reads changed
     (test/engine.smoke.js also calls it, `--part body`, without a base) */
  { self: 'test/lib/bodies.js', run: 'node test/lib/bodies.js --base {base}', reads: ['engine/', 'content/', 'index.html', 'sw.js', 'test/lib/rider.js', 'vendor/'] },
  /* the motorbike at boot, in a browser: pages of its own stand a test street by the boot's first lines and a BIKEAT by init
     script, and read what the boot parked or said; the pack as it ships is held to the base's engine/engine.js ({base}), and
     the record (its rows in the docs and this row) is read in plain node (test/engine.smoke.js also calls it) */
  { self: 'test/lib/bike-boot.js', run: 'node test/lib/bike-boot.js --index index.html --base {base}', reads: ['engine/', 'content/', 'index.html', 'docs/TAGS.md', 'docs/NEW-WORLD.md', 'scripts/pick-checks.js'] },
  /* the motorbike parked in 3D, in a browser: pages of its own stand bike-boot's test street and a BIKEAT declared as a pack
     declares it, and read the 3D camera's scene and frames; the pack as it ships and the street with none are held to the
     base's engine ({base}), and the record (its rows in the docs and this row) is read in plain node (test/engine.smoke.js
     also calls it) */
  { self: 'test/lib/bike-3d.js', run: 'node test/lib/bike-3d.js --index index.html --base {base}', reads: ['engine/', 'content/', 'index.html', 'vendor/', 'test/lib/bike-boot.js', 'docs/TAGS.md', 'docs/3D-LOG.md', 'docs/BEAUTIFY.md', 'scripts/pick-checks.js'] },
  /* stepping diagonally, in a browser: pages of its own lay a small world and declare DIAGTAKE as a pack does; with none
     declared, every step is held to the base's engine/engine.js ({base}) (test/engine.smoke.js also calls it) */
  { self: 'test/lib/diagonal.js', run: 'node test/lib/diagonal.js --index index.html --base {base}', reads: ['engine/', 'content/', 'index.html', 'shell.css', 'vendor/', 'test/lib/bike-boot.js', 'docs/TAGS.md', 'docs/NEW-WORLD.md', 'scripts/pick-checks.js'] },
  { self: 'test/lib/talk-neighbour.js', run: 'node test/lib/talk-neighbour.js --index index.html', reads: ['engine/', 'content/', 'index.html', 'vendor/'] },
  /* lines to learn in another language: their rules in plain node, then pages of its own in a browser (test/engine.smoke.js also
     calls the browser half) */
  { self: 'test/lib/lines.js', run: 'node test/lib/lines.js --index index.html', reads: ['engine/', 'content/', 'index.html', 'shell.css', 'vendor/'] },
  /* a moment to decide, the page beside the world it is read on, and the small card of a line: a room of its own in a browser
     (test/engine.smoke.js also calls the browser half) */
  { self: 'test/lib/moments.js', run: 'node test/lib/moments.js --index index.html', reads: ['engine/', 'content/', 'index.html', 'shell.css', 'vendor/', 'test/lib/lines.js'] },
  /* learning, turned on by the player: its rules in plain node, then two small worlds of its own in a browser, and every public
     world with no table held to what it was (test/engine.smoke.js also calls the browser half) */
  { self: 'test/lib/learn.js', run: 'node test/lib/learn.js --index index.html', reads: ['engine/', 'content/', 'index.html', 'shell.css', 'vendor/', 'test/lib/lines.js', 'test/lib/moments.js'] },
  /* a line to learn, piece by piece, in the same small village: a sentence for each thing asked, in a browser; `--only load|page|scene|hear|chosen` asks one part
     (test/engine.smoke.js also calls the browser half) */
  { self: 'test/lib/pieces.js', run: 'node test/lib/pieces.js --index index.html', reads: ['engine/', 'content/', 'index.html', 'shell.css', 'vendor/', 'test/lib/lines.js', 'test/lib/moments.js', 'test/lib/learn.js', 'test/engine.smoke.js'] },
  /* what a crew builds on a pack's empty lot: its rules in plain node, then a street of its own in a browser (test/engine.smoke.js
     also calls the browser half) */
  { self: 'test/lib/crew-builds.js', run: 'node test/lib/crew-builds.js --index index.html', reads: ['engine/', 'content/', 'index.html', 'vendor/', 'test/lib/parts.js'] },
  /* the square he stood on, after a reload: a world larger than 64 squares each way on a page of its own (test/engine.smoke.js
     also calls it) */
  { self: 'test/lib/save-place.js', run: 'node test/lib/save-place.js --index index.html', reads: ['engine/', 'content/', 'index.html', 'vendor/'] },
  { self: 'test/lib/turn-focus.js', run: 'node test/lib/turn-focus.js --index index.html', reads: ['engine/', 'content/', 'index.html', 'vendor/'] },
  /* a tree stood in a world, grown from a plant file: its rules in plain node, then pages of its own in a browser, and a pack that
     stands none held to the same code at {base} (test/engine.smoke.js also calls the browser half) */
  { self: 'test/lib/trees.js', run: 'node test/lib/trees.js --index index.html --base {base}', reads: ['engine/', 'content/', 'index.html', 'vendor/', 'test/garden/'] },
  /* a building's shape, kept from one build of its scene to the next: the engine's own lines in plain node, then three small worlds of
     buildings on a page of test/lib/walkin.js's in a browser (test/engine.smoke.js also calls the browser half) */
  { self: 'test/lib/kept-fronts.js', run: 'node test/lib/kept-fronts.js --index index.html', reads: ['engine/', 'content/', 'index.html', 'vendor/', 'test/lib/parts.js', 'test/lib/walkin.js', 'test/lib/bike-boot.js'] },
  /* a shop that opens soon: its rules, its front, its goods, its label and its cost in plain node, about four and a half minutes, so not marked
     quick; then small worlds of its own in a browser, by real keys, and the game's own page held to the same page at {base}
     (test/engine.smoke.js also calls the browser half) */
  { self: 'test/lib/soon.js', run: 'node test/lib/soon.js --index index.html --base {base}', reads: ['engine/', 'content/', 'index.html', 'shell.css', 'vendor/', 'test/lib/soon-door.js', 'test/lib/soon-beside.js', 'test/lib/soon-page.js', 'test/lib/soon-see.js', 'test/lib/soon-weight.js', 'test/lib/walkin.js', 'test/lib/walkin-front.js', 'test/lib/outlines.js', 'test/lib/parts.js', 'test/lib/bike-boot.js'] },
  /* a count after a shop's name and a lamp beside its sign: the rules, the digits read back, the lamp measured and a shop that asks
     for neither held to {base} in plain node; then a page of test/lib/walkin.js's in a browser, the picture by day, at dusk and at
     night (test/engine.smoke.js also calls the browser half) */
  { self: 'test/lib/walkin-count.js', run: 'node test/lib/walkin-count.js --index index.html --base {base}', selftest: 'node test/lib/walkin-count.js --selftest --base {base}', reads: ['engine/', 'content/', 'index.html', 'vendor/', 'test/lib/walkin.js', 'test/lib/walkin-front.js', 'test/lib/parts.js'] },
  /* a world's visitors as bodies: the rules in plain node, then pages of its own in a browser, and a world that asks for none held
     to the same page at {base} (test/engine.smoke.js also calls the browser half) */
  { self: 'test/lib/visitors.js', run: 'node test/lib/visitors.js --index index.html --base {base}', reads: ['engine/', 'content/', 'index.html', 'vendor/', 'test/lib/walkin.js'] },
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

/* ---------- version numbers alone ---------- */
const VERSION_LITERAL = String.raw`("[a-z]+-v\d+"|'[a-z]+-v\d+')`, TRAIL = String.raw`\s*;?\s*(\/\*(?:(?!\*\/).)*\*\/\s*)?$`;
const VERSION_LINE = { 'config.js': new RegExp(String.raw`^\s*const\s+GAMEV\s*=\s*` + VERSION_LITERAL + TRAIL),
  'sw.js': new RegExp(String.raw`^\s*const\s+CACHE\s*=\s*` + VERSION_LITERAL + TRAIL) };
const CHANGELOG = /^\s*\/\*\s*[a-z]+-v\d+\b/;
/* a check reads a version number from the text when it matches the assignment itself: GAMEV or CACHE, then = */
const READS_VERSION = /\b(?:GAMEV|CACHE)(?:\s|\\s[*+?]?)*=(?!=)/;
/* a line some check could read as code by its text alone, comment or not (a check may find `const NAME=` line by line,
   or scan every file for a font set to a small size): a line that starts with a declaration word, a declaration anywhere on it, or
   anything shaped like an assignment anywhere on it (a name, a member or an index, then =, +=, **=, ||=, ??= and the
   like; not ==, => or <=), or a line that starts with = (an assignment split over two lines). When in doubt it counts
   as code, and the change counts */
const DECLARED = /^\s*(?:const|let|var|function|class|export|import)\b|^\s*=(?![=>])|\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=(?!=)|[\w$\]]\s*(?:\*\*|<<|>>>?|&&|\|\||\?\?|[-+*\/%&|^])?=(?![=>])/;
/* where a changelog comment that opens on line j ends: the line it closes on, with nothing after the close; -1 when it is
   not one (it does not open with a version, it never closes, something follows its close, or a line of it looks like a
   declaration) */
function changelogEnd(lines, j) {
  if (j >= lines.length || !CHANGELOG.test(lines[j])) return -1;
  for (let k = j; k < lines.length; k++) {
    const l = k === j ? lines[k].replace(/^\s*\/\*\s*[a-z]+-v\d+/, '') : lines[k], at = l.indexOf('*/');
    if (DECLARED.test(l)) return -1;
    if (at >= 0) return /^\*\/\s*$/.test(l.slice(at)) ? k : -1;
  }
  return -1;
}
/* a text with its version literal masked in place and its changelog comments (in a config.js, the run straight after GAMEV)
   taken out; null when the file's name is not one that holds a version */
function withoutVersions(file, text) {
  const re = VERSION_LINE[path.posix.basename(file)];
  if (!re) return null;
  const lines = String(text).split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    if (!re.test(lines[i])) { out.push(lines[i]); continue; }
    /* only the version literal is set aside: anything else on the line (a comment after it included) must be unchanged */
    out.push(lines[i].replace(new RegExp(VERSION_LITERAL), '"\u0000 the version"'));
    if (path.posix.basename(file) !== 'config.js') continue;
    for (let end; (end = changelogEnd(lines, i + 1)) >= 0;) i = end;
  }
  return out.join('\n');
}
/* is this file's change only version-number lines? diff: `git diff -U0 base -- file` (read for what it says about the file
   itself: added, deleted, renamed, binary, its mode); before/after: the whole text */
function versionOnlyDiff(file, diff, before, after) {
  if (!VERSION_LINE[path.posix.basename(file)] || typeof before !== 'string' || typeof after !== 'string' || before === after) return false;
  if (/^(new|deleted) file mode|^old mode|^rename |^similarity |^Binary files|^GIT binary patch/m.test(String(diff))) return false;
  return withoutVersions(file, before) === withoutVersions(file, after);
}
function versionOnlyFiles(base, changed) {
  return changed.filter(f => {
    if (!VERSION_LINE[path.posix.basename(f)]) return false;
    try {
      const diff = cp.execFileSync('git', ['diff', '-U0', '--end-of-options', base, '--', f], { cwd: ROOT, encoding: 'utf8' });
      const before = cp.execFileSync('git', ['show', base + ':' + f], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      return versionOnlyDiff(f, diff, before, fs.readFileSync(path.join(ROOT, f), 'utf8'));
    } catch (e) { return false; }
  });
}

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
function readsVersions(own) { return [...own].some(f => { try { return READS_VERSION.test(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { return false; } }); }
function pick(table, changed, versionOnly) {
  const vo = Array.isArray(versionOnly) ? versionOnly.filter(f => changed.includes(f)) : [];
  const always = changed.filter(f => f === WORKFLOW);
  const info = table.map(c => { const own = deps(c.self); return { c, own, names: named(c.self), versions: vo.length > 0 && readsVersions(own) }; });
  const planted = (c, names, f) => c.plants ? c.plants.some(p => covers(p, f)) : names.has(f);
  const known = f => info.some(({ c, own, names }) => c.reads.some(p => p !== '*' && covers(p, f)) || own.has(f) || planted(c, names, f));
  const unknown = changed.filter(f => !known(f) && !always.includes(f));
  const all = unknown.length > 0 || always.length > 0;
  const rows = info.map(({ c, own, names, versions }) => {
    const read = versions ? changed : changed.filter(f => !vo.includes(f));
    const hitRead = read.find(f => c.reads.some(p => covers(p, f))), hitOwn = changed.find(f => own.has(f)), hitName = changed.find(f => planted(c, names, f));
    let main = null, self = null;
    const why = f => vo.includes(f) ? `it reads the version numbers in ${f}` : `it reads ${f}`;
    if (c.run) main = all ? 'every check runs' : c.quick ? 'quick: it runs on every change' : hitOwn ? `its own file changed (${hitOwn})` : hitRead ? why(hitRead) : null;
    if (c.selftest) self = all ? 'every check runs' : c.quick ? 'quick: it runs on every change' : hitOwn ? `its own file changed (${hitOwn})` : hitName ? `its planted faults are written into ${hitName}` : null;
    const vonly = !main && !!c.run && !versions && changed.some(f => vo.includes(f) && c.reads.some(p => covers(p, f)));
    return { c, main, self, vonly };
  });
  return { rows, unknown, always, all, versionOnly: vo };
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
  if (p.versionOnly && p.versionOnly.length) out.push(`VERSION NUMBERS ALONE in ${p.versionOnly.join(', ')}: they pick only the checks that read the version numbers.`);
  if (p.unknown.length) out.push(`EVERY CHECK RUNS: no row of the table reads ${p.unknown.join(', ')} — add what reads it, so the next change is picked.`);
  const run = [], skip = [];
  p.rows.forEach(({ c, main, self, vonly }) => {
    if (c.gh) { skip.push(`${c.self}: its run is not done by hand — ${c.gh}`); if (!c.selftest) return; }
    if (c.run) (main ? run : skip).push(main ? `${c.run}  — ${main}` : `${c.run}  — skipped: ${vonly ? 'what it reads changed only in its version numbers' : 'it reads none of the changed files'}`);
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
  /* VERSION NUMBERS ALONE: a pack's config and the worker before and after, as git gives them */
  const CFG = ['const GAMENAME="T";', 'const GAMEV="mq-v5";', '/* mq-v5 (2026-12-01): five */', '/* mq-v4 (2026-11-30): four,', '   on two lines */',
    'const LEVELS=[0,45];', '/* mq-v3 (2026-11-01): a comment further down, not beside GAMEV */', ''];
  const SW = ['/* the worker */', 'const CACHE = "mq-v5";   /* moved with GAMEV */', 'const PFX = "mq-";', ''];
  const ed = (lines, i, l) => lines.map((x, j) => j === i ? l : x);
  const ins = (lines, i, l) => lines.slice(0, i).concat([].concat(l), lines.slice(i));
  const vo = (file, d, a0, a1) => versionOnlyDiff(file, d, a0.join('\n'), a1.join('\n'));
  const BUMP = ins(ed(CFG, 1, 'const GAMEV="mq-v6";'), 2, '/* mq-v6 (2026-12-09): six */');
  const dBump = '@@ -2 +2 @@\n-' + CFG[1] + '\n+' + BUMP[1] + '\n@@ -2,0 +3 @@\n+' + BUMP[2] + '\n';
  const SW2 = ed(SW, 1, 'const CACHE = "mq-v6";   /* moved with GAMEV */'), dSw = '@@ -2 +2 @@\n-' + SW[1] + '\n+' + SW2[1] + '\n';
  const MCFG = 'content/meridian/config.js';
  ok(vo(MCFG, dBump, CFG, BUMP) && vo('sw.js', dSw, SW, SW2), 'a change to version numbers alone (GAMEV, its changelog line, CACHE beside an unchanged comment) is read as such');
  ok(!vo('sw.js', '', SW, ed(SW, 1, 'const CACHE = "mq-v6";   /* moved with GAMEV, six */')) && !vo('sw.js', '', SW, ed(SW, 1, 'const CACHE = "mq-v6";   /* const PFX = "x"; */'))
    && !vo(MCFG, '', CFG, ed(CFG, 1, 'const GAMEV="mq-v6"; /* sign labels: ctx.font=' + '"bold 5px sans-serif" */')) && !vo(MCFG, '', CFG, ed(CFG, 1, 'const GAMEV="mq-v6"; /* const LEVELS=[0,99]; */')),
    'a version line whose comment changed, or gained one, counts as a change: only the version itself is set aside');
  ok(!vo(MCFG, '', CFG, ins(BUMP, 3, ['/* mq-v6 (2026-12-11): sign labels: label.font', '   ="5px sans" */'])) && vo(MCFG, '', CFG, ins(BUMP, 3, ['/* mq-v6 (2026-12-11): six, a => b', '   == c, nothing else */'])),
    'an assignment split over two changelog lines (a line that starts with =) counts as a change; == and => at a line\'s start do not');
  const LONG = ins(ed(CFG, 1, 'const GAMEV="mq-v6";'), 2, ['/* mq-v6 (2026-12-09): six, said', '   over three lines, with a /* inside', '   (engine/engine.js, grep "SIX") */']);
  ok(vo(MCFG, '', CFG, LONG), 'a changelog comment over several lines, beside GAMEV, is version numbers alone');
  const ALL = [MCFG, 'sw.js'];
  p = pick(CHECKS, ALL, ALL);
  ok(!p.all && ['test/engine.smoke.js', 'test/gauge.js', 'test/horno.js', 'test/kitchen-seams.js', 'test/prims.js'].every(f => !has(p, f, 'main')), 'version numbers alone pick no check that only reads the files they are in');
  ok(['test/bump.js', 'test/smoke.js', 'test/public.js', 'test/offline.js'].every(f => has(p, f, 'main')), 'version numbers alone still pick the checks that read the version numbers: the version check, the lockstep and the update');
  ok(/reads the version numbers|quick/.test(p.rows.find(r => r.c.self === 'test/smoke.js').main) && /VERSION NUMBERS ALONE/.test(report(p, ALL).out.join('\n'))
    && report(p, ALL).skip.some(l => /^node test\/engine\.smoke\.js .*changed only in its version numbers/.test(l)), 'the pick says why: version numbers alone, and the checks that read them');
  p = pick(CHECKS, ALL, ['sw.js']);
  ok(has(p, 'test/engine.smoke.js', 'main') && has(p, 'test/horno.js', 'main'), 'a file beside them that is not version numbers alone still picks its checks');
  p = pick(CHECKS, ALL.concat(['engine/engine.js']), ALL);
  ok(['test/engine.smoke.js', 'test/gauge.js', 'test/horno.js', 'test/kitchen-seams.js', 'test/smoke.js', 'test/offline.js'].every(f => has(p, f, 'main')), 'version numbers with an engine file still pick every check that reads the engine');
  p = pick(CHECKS, ALL, null);
  ok(has(p, 'test/engine.smoke.js', 'main'), 'with nothing read as version numbers alone, the config picks as before');
  const NEXT = ed(ed(CFG, 1, BUMP[1]), 5, 'const LEVELS=[0,50];');
  ok(!vo(MCFG, '@@ -2 +2 @@\n-' + CFG[1] + '\n+' + NEXT[1] + '\n@@ -6 +6 @@\n-' + CFG[5] + '\n+' + NEXT[5] + '\n', CFG, NEXT), 'a version line next to a real change counts as a change');
  const DCFG = ed(ed(CFG, 3, '/* mq-v4 (2026-11-30): four, with a line of code in it'), 4, 'const CATPOSETAKE=["greet","back"]; */');
  ok(!vo(MCFG, '', DCFG, ed(DCFG, 4, 'const CATPOSETAKE=["greet","purr"]; */')) && !vo(MCFG, '', CFG, ins(BUMP, 3, 'const CATPOSETAKE=["curl"]; */').map((x, i) => i === 2 ? '/* mq-v6 (2026-12-09): six,' : x)),
    'a changelog line that starts like a declaration (const NAME=, which a check may read by its text) counts as a change');
  ok(['let A = 1;', '  var B=2', 'function f() {', 'class K {', 'LEVELS = [0]', 'X += 1', ' then const Y = 2'].every(l => !vo(MCFG, '', CFG, ins(CFG, 2, ['/* mq-v6 (2026-12-09): six,', l, '   done */'])))
    && !vo(MCFG, '', CFG, ins(CFG, 2, '/* mq-v6 const Z=1 */')), 'a changelog comment with any line that looks like a declaration or an assignment counts as a change');
  ok(['/* mq-v6 (2026-12-11): sign labels drawn with ctx.font=' + '"bold 5px sans-serif" */', '/* mq-v6 (2026-12-11): label.font = ' + '"6px x" */'].every(l => !vo(MCFG, '', CFG, ins(CFG, 2, l)))
    && ['a[b] = 1', 'window.X=1', 'Q ||= 1', 'x **= 2', 'y >>= 1', 'z ??= 3', 'o?.k = 1', 'a.b += 2', 'm["k"]=0'].every(l => !vo(MCFG, '', CFG, ins(CFG, 2, ['/* mq-v6 (2026-12-11): six,', '   ' + l + ' */']))),
    'a changelog comment with a member or index assignment, or any assignment operator, anywhere on a line counts as a change');
  ok(vo(MCFG, '', CFG, ins(CFG, 2, ['/* mq-v6 (2026-12-11): a => b, x == y, 3 <= 4, 5 >= 2,', '   a !== b, and nothing else changed */'])), 'a changelog comment with only comparisons and arrows in its words is still version numbers alone');
  const LOG = ins(CFG, 2, '/* mq-v5 (2026-12-02): a note added to the changelog */');
  ok(vo(MCFG, '@@ -2,0 +3 @@\n+' + LOG[2] + '\n', CFG, LOG), 'a changelog line alone, beside GAMEV, is version numbers alone');
  ok(!vo(MCFG, '', CFG, ed(CFG, 5, 'const LEVELS=[0,99];')), 'any other edit to the same file counts as a change');
  ok(!vo(MCFG, '', CFG, ed(CFG, 6, '/* mq-v3 (2026-11-01): reworded, further down */')), 'a changelog-looking comment not beside GAMEV counts as a change');
  ok(!vo(MCFG, '', CFG, ed(CFG, 1, 'const GAMEV="mq-v6"; fetch("x");')), 'a version line with anything else on it counts as a change');
  ok(!vo(MCFG, '', CFG, ed(CFG, 1, 'const GAMEV="";')) && !vo(MCFG, '', CFG, ed(CFG, 1, 'const GAMEV="mq-v6" + X;')) && !vo(MCFG, '', CFG, ed(CFG, 1, 'const GAMEV=`mq-v6`;')), 'a version that is not a plain name-v-number literal counts as a change');
  const OPEN = '/* mq-v6 (2026-12-09): a comment left open';
  ok(!vo(MCFG, '', CFG, ins(CFG, 5, OPEN)) && !vo(MCFG, '', CFG.slice(0, 6), ins(CFG.slice(0, 6), 5, OPEN)), 'a changelog comment left open, which swallows the code after it or never closes, counts as a change');
  ok(vo(MCFG, '', CFG, ins(CFG, 2, OPEN)), 'a changelog comment left open that closes with the next changelog comment holds only comments, and is version numbers alone');
  ok(!vo(MCFG, '', CFG, ins(CFG, 2, ['/* mq-v6 (2026-12-09): closed,', '   then code */ const X = 1;'])) && !vo(MCFG, '', CFG, ins(CFG, 2, '/* mq-v6 */ LEVELS.push(9);')), 'a changelog comment with anything after its close counts as a change');
  const SHORT = ['const GAMENAME="T";', 'const GAMEV="mq-v5";', 'const LEVELS=[0,45];', ''];
  ok(!vo(MCFG, '', SHORT, ins(SHORT, 3, 'const GAMEV="mq-v6";')) && !vo(MCFG, '', SHORT, [SHORT[1], SHORT[0]].concat(SHORT.slice(2))) && !vo(MCFG, '', SHORT, SHORT.filter((x, i) => i !== 1)),
    'a version line added a second time, moved, or taken away counts as a change');
  ok(!vo('content/meridian/other.js', dBump, CFG, BUMP) && !vo('sw.js', dBump, CFG, BUMP) && !vo(MCFG, dSw, SW, SW2), 'GAMEV counts as a version line only in a config.js, CACHE only in sw.js');
  ok(!vo('sw.js', 'new file mode 100644\n' + dSw, SW, SW2) && !vo('sw.js', 'old mode 100644\nnew mode 100755\n' + dSw, SW, SW2) && !vo('sw.js', '', SW, SW), 'a new file, a mode change, or no change at all is not version numbers alone');
  ok(!vo('sw.js', dSw, SW, ed(SW2, 2, 'const PFX = "xx-";')), 'a diff that does not say every change is not trusted: the file\'s other line changed counts');
  ok(READS_VERSION.test('const CACHE = (sw.match(/const CACHE = "([^"]+)"/) || [])[1];') && READS_VERSION.test(String.raw`/GAMEV\s*=\s*"([^"]+)"/`) && !READS_VERSION.test('if (typeof GAMEV !== "string" || T3CACHE = 1 || GAMEV === x)'), 'a check that matches a version assignment reads the version numbers; one that only uses the value does not');
  /* the command line picks with the version-only files too: a merge that keeps an older call would drop the rule quietly */
  const calls = fs.readFileSync(__filename, 'utf8').match(/\bpick\(CHECKS, changed\b[^)]*\)?[^;\n]*/g) || [];
  ok(calls.length > 0 && calls.every(c => /^pick\(CHECKS, changed, versionOnlyFiles\(base, changed\)\)/.test(c)), 'every pick the command line makes is given the version-only files: ' + calls.join(' | '));
  if (fails.length) { console.log('RED — the check picker:\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log(`OK — the check picker: ${cases} cases, each as it should be.`);
}

/* ---------- the command line ---------- */
/* the change's list against a comparison point: what this file's command line prints, and what the check runner
   (scripts/run-checks.js) runs, from this one function, so the two never pick differently */
function planFor(base) {
  const bad = guard(CHECKS, fs.readFileSync(path.join(ROOT, WORKFLOW), 'utf8'));
  if (bad.length) return { bad };
  const changed = changedFiles(base), p = pick(CHECKS, changed, versionOnlyFiles(base, changed));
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
