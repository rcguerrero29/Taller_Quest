#!/usr/bin/env node
/* THE GATE NAMES EVERY PART (2026-11-13). The public check runs in parts, and the job named `smoke` is the gate: the
   main line waits for it alone, and it fails unless every part passed. That holds only for the parts the gate is told
   about. A part added to the workflow and left out of the gate's `needs`, or taken out of the list its first step
   asks about, would run, could fail, and would block nothing: no red anywhere. This reads the workflow and fails
   unless
     · the first job is the gate, and it is the job the gate's step runs in;
     · the gate runs whatever the parts did (`if: ${{ always() }}`), because a required job that is skipped counts as
       passed on GitHub;
     · every other job in the workflow is in the gate's `needs`, and nothing is in `needs` that is not a job;
     · the list the gate's first step asks about is the same list as `needs`;
     · PRIVACY FIRST (the owner's confirmed goal of 2026-11-25): a part named `privacy` runs the privacy scans and waits for
       nothing, and every other part waits for it (`needs: [privacy]`), so nothing starts until they are green;
     · THE ENGINE IN ITS PARTS (the same goal): the part `engine` runs, side by side and none stopping the others, exactly the
       parts test/engine.smoke.js has (`--part`), each handed to it, so a part added to the file is never left unrun;
     · EVERY BLOCK IN EXACTLY ONE PART (2026-12-25): in test/engine.smoke.js every check stands inside one stretch,
       `if (runs('<part>')) {` to its own closing brace, so a check added later is neither left unrun nor run twice; every part
       has a stretch; nothing inside a stretch asks which part is running, so no check sits under a condition no part meets;
       and the file's usage line and the lists in test/gauge.js and test/horno.js name the same parts;
     · EVERY CALL OF A CHECK KEPT IN A FILE OF ITS OWN (2026-12-28): the engine's check calls checks that live in test/lib/. A
       call deleted asked nothing and nothing said so. The checks it calls are listed below (CALLED), each with how many times;
     · NOTHING SWITCHED OFF: no part leaves a leg out of its matrix (`exclude:`, `include:`), runs on a condition (`if:`) or
       passes with a red inside it (`continue-on-error:`).
   It reads the file as text, with no YAML library, so what it cannot read is a red, never a pass.
     node test/gate.js              reads .github/workflows/ci.yml
     node test/gate.js --selftest   its own red cases, on copies of the real file held in memory */
const fs = require('fs'), path = require('path');
const FILE = '.github/workflows/ci.yml';

function judge(src, engineParts) {
  const P = [], say = s => P.push(s);
  if (typeof src !== 'string' || !src.trim()) return [FILE + ' could not be read, so nobody can say the gate names every part'];
  const lines = src.split('\n'), at = lines.findIndex(l => /^jobs:\s*$/.test(l));
  if (at < 0) return [FILE + ' has no `jobs:` this check can find, so the gate could not be read'];
  const jobs = [];
  for (let i = at + 1; i < lines.length; i++) {
    const m = /^ {2}([A-Za-z_][\w-]*):\s*$/.exec(lines[i]);
    if (m) jobs.push({ id: m[1], from: i, to: lines.length }); else if (/^\S/.test(lines[i]) && lines[i].trim() && !lines[i].startsWith('#')) break;
  }
  jobs.forEach((j, k) => { if (jobs[k + 1]) j.to = jobs[k + 1].from; });
  if (jobs.length < 2) return [FILE + ' names ' + jobs.length + ' job(s); the gate and at least one part are expected, so the workflow was not read as it is'];
  const gate = jobs[0], body = lines.slice(gate.from, gate.to), parts = jobs.slice(1).map(j => j.id);
  if (gate.id !== 'smoke') say('the first job in ' + FILE + ' is `' + gate.id + '`, where the gate named `smoke` is expected first: the main line waits for the first job');
  const needsLine = body.filter(l => /^ {4}needs:/.test(l));
  if (needsLine.length !== 1) { say('the gate has ' + needsLine.length + ' `needs:` line(s) this check can read (one, written `needs: [a, b]`, is expected), so which parts it waits for is not known'); return P; }
  const nm = /^ {4}needs:\s*\[([^\]]*)\]\s*$/.exec(needsLine[0]);
  if (!nm) { say('the gate\'s `needs:` is not written as a list on one line (`needs: [a, b]`), so this check cannot read which parts it waits for'); return P; }
  const needs = nm[1].split(',').map(s => s.trim()).filter(Boolean);
  if (!body.some(l => /^ {4}if:\s*\$\{\{\s*always\(\)\s*\}\}\s*$/.test(l))) say('the gate does not run whatever the parts did (`if: ${{ always() }}` is missing or changed): a part that fails would leave the gate skipped, and a skipped required job counts as passed');
  parts.filter(p => !needs.includes(p)).forEach(p => say('the part `' + p + '` is not in the gate\'s `needs`, so it can fail and block nothing'));
  needs.filter(n => !parts.includes(n)).forEach(n => say('the gate waits for `' + n + '`, which is not a job in ' + FILE));
  const wl = body.filter(l => /const want\s*=\s*\[/.test(l));
  if (wl.length !== 1) { say('the gate\'s first step has ' + wl.length + ' list(s) of the parts it asks about (`const want = [...]`), where one is expected'); return P; }
  const want = (/\[([^\]]*)\]/.exec(wl[0])[1].match(/"([^"]+)"/g) || []).map(s => s.slice(1, -1));
  needs.filter(n => !want.includes(n)).forEach(n => say('the gate waits for `' + n + '` and its first step does not ask whether it passed'));
  want.filter(n => !needs.includes(n)).forEach(n => say('the gate\'s first step asks about `' + n + '`, which the gate does not wait for'));
  if (!body.some(l => /PARTS:\s*\$\{\{\s*toJSON\(needs\)\s*\}\}/.test(l))) say('the gate\'s first step is no longer handed the parts\' results (`PARTS: ${{ toJSON(needs) }}`), so it cannot tell a red part from a green one');
  const job = id => jobs.find(j => j.id === id), jl = j => lines.slice(j.from, j.to);
  const pv = job('privacy');
  if (!pv) say('there is no part named `privacy`, so nothing makes the other parts wait for the privacy scans');
  else {
    if (jl(pv).some(l => /^ {4}needs:/.test(l))) say('the part `privacy` waits for another part, where it runs first');
    jobs.slice(1).filter(j => j.id !== 'privacy').forEach(j => { const n = jl(j).filter(l => /^ {4}needs:/.test(l)), m = n.length === 1 ? /^ {4}needs:\s*\[([^\]]*)\]\s*$/.exec(n[0]) : null;
      if (!m || !m[1].split(',').map(x => x.trim()).includes('privacy')) say('the part `' + j.id + '` does not wait for the privacy scans (`needs: [privacy]`), so it can start before they are green'); });
    ['scripts/private-terms.js', 'test/authors.js', 'test/vendored.js', 'test/keys.js', 'test/quotes.js'].forEach(f => { if (!jl(pv).some(l => l.includes(f) && !/^\s*#/.test(l))) say('the part `privacy` does not run ' + f); });
  }
  /* a part switched off where it stands: the gate would still be told it passed. Read as keys, on a line of their own or in braces */
  const OFF = { exclude: 'leaves legs out of its matrix, so what they ask is never asked', include: 'adds to or changes the legs of its matrix, where this check reads the one list of them',
    if: 'runs, or runs a step of it, only on a condition, and a step that is skipped counts as passed', 'continue-on-error': 'passes with a red inside it, so the gate would be told it is green' };
  jobs.slice(1).forEach(j => jl(j).forEach((l, i) => { const m = /^\s*#/.test(l) ? null : /(?:^\s*(?:-\s+)*|[{,]\s*)["']?(exclude|include|if|continue-on-error)["']?\s*:(?:\s|$)/.exec(l);
    if (m) say('the part `' + j.id + '` has `' + m[1] + ':` (' + FILE + ' line ' + (j.from + i + 1) + '): it ' + OFF[m[1]]); }));
  const en = job('engine');
  if (!en) say('there is no part named `engine`');
  else if (!Array.isArray(engineParts) || !engineParts.length) say('test/engine.smoke.js names no parts this check can read, so whether the part `engine` runs them all is not known');
  else { const b = jl(en), ml = b.find(l => /^ {8}part:\s*\[/.test(l)), mp = ml ? /\[([^\]]*)\]/.exec(ml)[1].split(',').map(x => x.trim()).filter(Boolean) : null;
    if (!mp) say('the part `engine` does not run in parts (no `part: [...]` in its matrix), where test/engine.smoke.js has ' + engineParts.join(', '));
    else { engineParts.filter(x => !mp.includes(x)).forEach(x => say('the engine\'s part `' + x + '` is never run: the part `engine` runs ' + mp.join(', ')));
      mp.filter((x, i) => mp.indexOf(x) !== i).forEach(x => say('the part `engine` runs its part `' + x + '` twice'));
      mp.filter(x => !engineParts.includes(x)).forEach(x => say('the part `engine` runs a part `' + x + '` that test/engine.smoke.js does not have')); }
    if (!b.some(l => /^ {6}fail-fast:\s*false\s*$/.test(l))) say('the part `engine` stops its other parts when one fails (`fail-fast: false` is missing), so a red in one hides what the others find');
    if (!b.some(l => /--part\s+"\$PART"/.test(l)) || !b.some(l => /PART:\s*\$\{\{\s*matrix\.part\s*\}\}/.test(l))) say('the part `engine` does not hand its part to test/engine.smoke.js (`--part "$PART"`, with PART from matrix.part), so each leg would run the whole file'); }
  return P;
}

/* EVERY BLOCK IN EXACTLY ONE PART. The engine's check is one long run of blocks cut into stretches where the blocks stand, each
   stretch the body of `if (runs('<part>')) {` at the file's own indent. Code between two stretches would be asked by every part,
   code under a part's name nobody runs by none, and code under two names twice. So: from the end of the opening to the closing
   report there are stretches and, between them, only comments; each stretch is one whole block (its text up to a closing brace
   reads as code by itself; it is only read, never run); its part is one the file lists; `runs('<part>')` is asked nowhere
   else; and nothing else asks which part is running (`part === null`, `part !== 'rest'`): GitHub, the gauge and the oven world
   always name a part, so a check under `part === null` would be asked by nobody. A `part` compared with any other word is a
   check's own (a part of the dogs' course, of a bike) and is let be. What every part asks on opening and closing its page (that the game has what test/has.js says, that the dice
   started where they were told, that nothing was refused) is COMMON findings, counted, so one more is a red too. */
const COMMON = 3;
const reads = body => { try { new (Object.getPrototypeOf(async function () {}).constructor)(body); return true; } catch (e) { return false; } };
const bare = t => t.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, '')).replace(/^\s*\/\/.*$/gm, '');
function blocks(src, parts) {
  const P = [], F = 'test/engine.smoke.js', say = s => P.push(s);
  if (typeof src !== 'string' || !src.trim() || !Array.isArray(parts) || !parts.length) return [F + ' or its list of parts could not be read, so whether every block is in one part is not known'];
  const L = src.split('\n'), one = (re, what) => { const a = L.map((l, i) => re.test(l) ? i : -1).filter(i => i >= 0); if (a.length !== 1) say(F + ' has ' + a.length + ' line(s) that are ' + what + ', where one is expected, so its parts could not be read'); return a.length === 1 ? a[0] : -1; };
  const def = one(/^ {2}const runs = w => part === null \|\| part === w;$/, 'the rule for which part runs (`const runs = w => part === null || part === w;`)');
  const from = one(/^ {2}let r = null;/, 'the end of the opening (`let r = null;`)'), to = one(/^ {2}if \(part !== null\) console\.log\(/, 'the start of the closing report (`if (part !== null) console.log(`)');
  if (def < 0 || from < 0 || to < 0) return P;
  const HEAD = /^ {2}if \(runs\('([\w-]+)'\)\) \{(?:\s*\/\*.*\*\/)?\s*$/, heads = L.map((l, i) => HEAD.test(l) ? i : -1).filter(i => i >= 0);
  if (!heads.length) return P.concat(F + ' has no stretch this check can read (`  if (runs(\'<part>\')) {`), so no block is in any part');
  const loose = (a, b) => { const t = bare(L.slice(a, b).join('\n')).split('\n'), i = t.findIndex(l => l.trim()); return i < 0 ? null : { line: a + i + 1, text: t[i].trim().slice(0, 80) }; };
  const stray = o => { if (o) say(F + ' line ' + o.line + ' (`' + o.text + '`) stands in no part, so every part asks it: put it inside the stretch of one part'); };
  stray(loose(from + 1, heads[0]));
  L.forEach((l, i) => { if (heads.includes(i) || i === def) return;
    if (/\bruns\s*\(\s*['"`](?!<)/.test(l)) say(F + ' line ' + (i + 1) + ' asks for a part by name where no stretch begins (`' + l.trim().slice(0, 80) + '`), so what it holds is in two parts or in none: a block stands in one stretch, at the file\'s own indent'); });
  const own = i => i === def || i === to || (i < from && (/^ {2}const part = args\.includes\('--part'\)/.test(L[i]) || /^ {2}if \(part !== null && !\[[^\]]*\]\.includes\(part\)\) \{ console\.error\(/.test(L[i])));
  const q = '(?:null\\b|undefined\\b|[\'"`](?:' + parts.join('|') + ')[\'"`])', v = '(?<![\\w$.])part(?![\\w$])', rest = L.map((l, i) => own(i) ? '' : l).join('\n');
  const asks = new RegExp([v + '\\s*[!=]==?\\s*' + q, q + '\\s*[!=]==?\\s*' + v, '\\b(?:includes|indexOf)\\(\\s*part\\s*\\)', '\\b(?:if|switch)\\s*\\(\\s*part\\s*\\)', '!\\s*part(?![\\w$.\\[(])', '[\'"]--part[\'"]'].join('|'), 'g');
  for (const m of rest.matchAll(asks)) { const i = rest.slice(0, m.index).split('\n').length - 1;
    say(F + ' line ' + (i + 1) + ' asks which part is running (`' + L[i].trim().slice(0, 80) + '`), so what hangs on it may be asked by no part, or by one that is not its own: a check stands in a stretch, on no other condition of the part'); }
  heads.forEach((h, k) => { const name = HEAD.exec(L[h])[1], next = k + 1 < heads.length ? heads[k + 1] : to;
    if (!parts.includes(name)) say(F + ' line ' + (h + 1) + ' opens a stretch of the part `' + name + '`, which the file does not list (' + parts.join(', ') + '), so no part asks what is in it');
    let end = -1; for (let i = h + 1; i < next && end < 0; i++) if (/^ {2}\}\s*$/.test(L[i]) && reads(L.slice(h + 1, i).join('\n'))) end = i;
    if (end < 0) { say(F + ' line ' + (h + 1) + ' opens a stretch of the part `' + name + '` that is not closed by line ' + next + ', where ' + (next === to ? 'the closing report begins' : 'another stretch opens') + ', so what lies between is in two parts, or cannot be read'); return; }
    if (!bare(L.slice(h + 1, end).join('\n')).trim()) say(F + ' line ' + (h + 1) + ' opens a stretch of the part `' + name + '` with nothing in it');
    stray(loose(end + 1, next)); });
  parts.filter((p, i) => parts.indexOf(p) !== i).forEach(p => say(F + ' lists the part `' + p + '` twice'));
  parts.filter(p => !heads.some(h => HEAD.exec(L[h])[1] === p)).forEach(p => say('the part `' + p + '` of ' + F + ' has no stretch, so it would ask nothing and pass'));
  const common = bare(L.slice(0, from).concat(L.slice(to)).join('\n')).split('fails.push(').length - 1;
  if (common !== COMMON) say(F + ' has ' + common + ' finding(s) outside every part (`fails.push(` before the first stretch or after the last), where ' + COMMON + ' are expected: each is asked once more by every part, so a new one belongs in a stretch');
  return P;
}
/* EVERY CALL OF A CHECK KEPT IN A FILE OF ITS OWN. Each check of test/lib/ that test/engine.smoke.js calls, and how many calls it has
   there (a line in pieces has two, and which part each asks is held by test/lib/pieces.js, `division`). A call is a block that requires
   the file, waits for it and puts what it found among the fails, or `.ask(` of the two that read the engine's files. HELPERS are read
   by the checks written in that file, and are no check. A file on neither list is a red: put it on one */
const CALLED = { outlines: 1, 'structures-seam': 1, 'structures-3d': 1, trees: 1, 'kept-fronts': 1, soon: 1, 'bike-boot': 1, 'bike-3d': 1, diagonal: 1, 'talk-neighbour': 1, lines: 1, moments: 1,
  learn: 1, 'save-place': 1, 'crew-builds': 1, visitors: 1, 'turn-focus': 1, pieces: 2, walkin: 1, 'walkin-count': 1, mapseam: 1, heads: 1, bodies: 1, skylook: 1 }, HELPERS = ['setaside', 'unread'];
function calls(src) {
  const F = 'test/engine.smoke.js', t = bare(String(src || '')), n = {}, add = m => { n[m] = (n[m] || 0) + 1; };
  for (const m of t.matchAll(/^ {2}\{\s*\n {4}const (\w+) = require\('\.\/lib\/([\w-]+)\.js'\);\s*\n {4}const (\w+) = await \1\(\{ browser,[^\n]*\n\s*fails\.push\(\.\.\.\3\./gm)) add(m[2]);
  for (const m of t.matchAll(/^ {2}(?:else|if \(!measured\)) fails\.push\(\.\.\.require\('\.\/lib\/([\w-]+)\.js'\)\.ask\(/gm)) add(m[1]);
  return Object.keys(CALLED).filter(c => (n[c] || 0) !== CALLED[c]).map(c => F + ' has ' + (n[c] || 0) + ' call(s) of the check test/lib/' + c + '.js whose findings it keeps, where ' + CALLED[c] + ' ' + (CALLED[c] === 1 ? 'is' : 'are') + ' expected, so what it asks may be asked in no world, or twice')
    .concat([...new Set([...t.matchAll(/['"`]\.\/lib\/([\w-]+)(?:\.js)?['"`]/g)].map(m => m[1]))].filter(c => !(c in CALLED) && !HELPERS.includes(c)).map(c => F + ' reads test/lib/' + c + '.js, which test/gate.js does not list, so nothing would notice its call deleted: add it to CALLED, or to HELPERS if it asks nothing itself'));
}
/* the other places that name the engine's parts, read as text: each has one list, and it is the file's own */
const LISTS = [['test/engine.smoke.js', /\[--part ([\w-]+(?:\|[\w-]+)*)\]/g, 'its usage line, which the check runner cuts its slices by'],
  ['test/gauge.js', /for \(const part of \[([^\]]*)\]\)/g, 'the parts it asks of each world'], ['test/horno.js', /for \(const part of \[([^\]]*)\]\)/g, 'the parts it asks of its world']];
function lists(read, parts) {
  return LISTS.flatMap(([f, re, what]) => { const got = [...String(read(f) || '').matchAll(re)].map(m => (m[1].match(/[\w-]+/g) || []));
    if (got.length !== 1) return [f + ' has ' + got.length + ' list(s) of the engine\'s parts this check can read (' + what + '), where one is expected'];
    const a = got[0], b = parts || [];
    return b.filter(p => !a.includes(p)).map(p => f + ' leaves out the engine\'s part `' + p + '` (' + what + '), so what that part asks is not asked there')
      .concat(a.filter((p, i) => !b.includes(p) || a.indexOf(p) !== i).map(p => f + ' names a part `' + p + '` ' + (b.includes(p) ? 'twice' : 'that test/engine.smoke.js does not have') + ' (' + what + ')')); });
}

const root = path.join(__dirname, '..');
const text = f => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch (e) { return ''; } };
let real; try { real = fs.readFileSync(path.join(root, FILE), 'utf8'); } catch (e) { real = null; }
/* the engine check's parts, as the file itself lists them (the list it refuses any other part by) */
let EP = null; try { const m = /!\[([^\]]*)\]\.includes\(part\)/.exec(text('test/engine.smoke.js')); if (m) EP = (m[1].match(/'([^']+)'/g) || []).map(x => x.slice(1, -1)); } catch (e) { EP = null; }

if (process.argv.includes('--selftest')) {
  const bad = []; let plants = 0;
  const expect = (name, src, re, ep) => { if (re !== null) plants++; const P = judge(src, ep || EP); if (re === null ? P.length : !P.some(s => re.test(s))) bad.push(name + ': ' + (re === null ? 'expected no finding, got: ' + P.join(' | ') : 'expected a finding like ' + re + ', got: ' + (P.join(' | ') || 'none'))); };
  if (typeof real !== 'string') { console.log('FAIL — ' + FILE + ' could not be read, so the red cases have nothing to be planted in'); process.exit(1); }
  const rep = (a, b) => { if (!real.includes(a)) { bad.push('the plant could not be made: the real file no longer holds ' + JSON.stringify(a)); return real; } return real.replace(a, b); };
  expect('the real workflow', real, null);
  expect('nothing to read', '', /could not be read/);
  expect('a part left out of needs', rep('needs: [privacy, content, engine, gauge, horno, site]', 'needs: [privacy, content, engine, gauge, horno]'), /`site` is not in the gate's `needs`/);
  expect('a new part nobody listed', real + '\n  extra:\n    needs: [privacy]\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"\n', /`extra` is not in the gate's `needs`/);
  expect('a part the step does not ask about', rep('const want = ["privacy", "content", "engine", "gauge", "horno", "site"];', 'const want = ["privacy", "content", "engine", "gauge", "horno"];'), /waits for `site` and its first step does not ask/);
  expect('always() taken off', rep('    if: ${{ always() }}\n', ''), /does not run whatever the parts did/);
  expect('the gate renamed', rep('\n  smoke:\n', '\n  check:\n'), /first job .* is `check`/);
  expect('needs written another way', rep('needs: [privacy, content, engine, gauge, horno, site]', 'needs:\n      - content'), /`needs:`/);
  expect('the results not handed in', rep('PARTS: ${{ toJSON(needs) }}', 'PARTS: ""'), /no longer handed the parts' results/);
  expect('a need that is no job', rep('needs: [privacy, content, engine, gauge, horno, site]', 'needs: [privacy, content, engine, gauge, horno, site, ghost]'), /waits for `ghost`, which is not a job/);
  expect('a part that starts before the privacy scans', rep('\n  content:\n    needs: [privacy]\n', '\n  content:\n'), /`content` does not wait for the privacy scans/);
  expect('a new part that does not wait for them', real + '\n  extra:\n    runs-on: ubuntu-latest\n    steps:\n      - run: "true"\n', /`extra` does not wait for the privacy scans/);
  expect('no privacy part', rep('\n  privacy:\n', '\n  scans:\n'), /no part named `privacy`/);
  expect('the privacy part waiting for another', rep('\n  privacy:\n    runs-on:', '\n  privacy:\n    needs: [site]\n    runs-on:'), /`privacy` waits for another part/);
  expect('a privacy scan dropped', rep('run: node test/keys.js\n', 'run: "true"\n'), /`privacy` does not run test\/keys\.js/);
  expect('the engine in one piece', rep('        part: [map, body, street, rest]\n', ''), /does not run in parts/);
  expect('an engine part never run', rep('        part: [map, body, street, rest]\n', '        part: [map, body, street]\n'), /part `rest` is never run/);
  expect('an engine part run twice', rep('part: [map, body, street, rest]', 'part: [map, body, street, rest, street]'), /runs its part `street` twice/);
  expect('an engine part the file does not have', rep('        part: [map, body, street, rest]\n', '        part: [map, body, street, rest, ghost]\n'), /runs a part `ghost` that/);
  expect('a part added to the file and not run', real, /part `extra` is never run/, ['map', 'body', 'street', 'rest', 'extra']);
  expect('one red stopping the others', rep('      fail-fast: false\n      matrix:\n        part:', '      matrix:\n        part:'), /stops its other parts when one fails/);
  expect('the part not handed', rep('--part "$PART"', ''), /does not hand its part/);
  const MX = '        part: [map, body, street, rest]\n', WX = '        world: [plain, 3d, lib]\n', ER = '        run: node test/engine.smoke.js --index index.html', HR = '        run: node test/horno.js';
  expect('an engine part left out by exclude', rep(MX, MX + '        exclude:\n          - part: street\n'), /`engine` has `exclude:`/);
  expect('an engine leg changed by include', rep(MX, MX + '        include: [{ part: rest, PART: map }]\n'), /`engine` has `include:`/);
  expect('a world left out by exclude', rep(WX, WX + '        exclude: [{ world: lib }]\n'), /`gauge` has `exclude:`/);
  expect('the engine\'s red let through', rep(ER, '        continue-on-error: true\n' + ER), /`engine` has `continue-on-error:`/);
  expect('the gauge\'s red let through, for the whole part', rep('\n  gauge:\n', '\n  gauge:\n    continue-on-error: true\n'), /`gauge` has `continue-on-error:`/);
  expect('the oven world\'s red let through', rep(HR, '        continue-on-error: true\n' + HR), /`horno` has `continue-on-error:`/);
  expect('the engine\'s step skipped', rep(ER, '        if: matrix.part != \'street\'\n' + ER), /`engine` has `if:`/);
  expect('a leg left out, written in braces', rep('      matrix:\n' + WX, '      matrix: { world: [plain, 3d, lib], exclude: [{ world: 3d }] }\n'), /`gauge` has `exclude:`/);
  /* the engine's own file, planted in memory: a block in no part, in two, under a name nobody runs, and the lists that name the parts */
  const eng = text('test/engine.smoke.js'), judged = (name, P, re) => { plants++; if (!P.some(x => re.test(x))) bad.push(name + ': expected a finding like ' + re + ', got: ' + (P.join(' | ') || 'none')); };
  { const clean = blocks(eng, EP).concat(lists(text, EP), calls(eng)); if (clean.length) bad.push('the engine\'s file as it is: expected no finding, got: ' + clean.join(' | ')); }
  const L = eng.split('\n'), heads = L.map((l, i) => /^  if \(runs\('/.test(l) ? i : -1).filter(i => i >= 0), sect = L.findIndex((l, i) => i > heads[0] && l === '  {');
  const put = (i, ...t) => L.slice(0, i).concat(t, L.slice(i)).join('\n'), swap = (i, t) => L.map((l, j) => j === i ? t : l).join('\n'), BLOCK = "  { fails.push('planted'); }";
  if (heads.length < 2 || sect < 0) bad.push('the plants could not be made: test/engine.smoke.js has no two stretches, or no block standing by itself in the first');
  else {
    heads.slice(1).forEach((h, k) => judged('a block between two stretches (' + (k + 1) + ')', blocks(put(h, BLOCK), EP), new RegExp('line ' + (h + 1) + ' .*stands in no part')));
    judged('a block before the first stretch', blocks(put(heads[0], BLOCK), EP), /stands in no part/);
    judged('a block after the last stretch', blocks(put(L.findIndex(l => /^  if \(part !== null\) console/.test(l)), BLOCK), EP), /stands in no part/);
    judged('a finding added to the opening', blocks(put(L.findIndex(l => /^  let r = null;/.test(l)), BLOCK), EP), /outside every part/);
    judged('a finding added to the closing report', blocks(put(L.findIndex(l => /^  if \(part !== null\) console/.test(l)) + 1, BLOCK), EP), /outside every part/);
    judged('a block in two parts, by an or', blocks(put(heads[1], "  if (runs('" + EP[0] + "') || runs('" + EP[1] + "')) {", BLOCK, '  }'), EP), /in two parts or in none/);
    judged('a block in two parts, a stretch opened inside another', blocks(put(sect, "  if (runs('" + EP[0] + "')) {", BLOCK, '  }'), EP), /in two parts, or cannot be read/);
    judged('a block of one part held inside another\'s stretch', blocks(put(sect, "    if (runs('" + EP[0] + "')) " + BLOCK.trim()), EP), /in two parts or in none/);
    judged('a stretch of a part nobody runs', blocks(put(heads[1], "  if (runs('ghost')) {", BLOCK, '  }'), EP), /part `ghost`, which the file does not list/);
    [["if (part === null) {", 'only the whole file'], ["if (part !== '" + EP[0] + "') {", 'every part but one'], ["if ('" + EP[1] + "' == part) {", 'one part, by its name first'], ['if (!part) {', 'no part'],
      ['if (part) {', 'any part'], ["if (['" + EP[0] + "'].includes(part)) {", 'a list of parts'], ['if (part ===\n      null) {', 'only the whole file, on two lines'], ["if (!args.includes('--part')) {", 'the word on the command line']]
      .forEach(([open, what]) => judged('a check inside a stretch, asked of ' + what, blocks(put(sect, '  ' + open, BLOCK, '  }'), EP), new RegExp('line ' + (sect + 1) + ' asks which part is running')));
    judged('a check in the opening, asked of only the whole file', blocks(put(L.findIndex(l => /^  let r = null;/.test(l)), '  if (part === null) {', BLOCK, '  }'), EP), /asks which part is running/);
    { const P = blocks(put(sect, "  { const on = part => part !== 'pace', all = ['pace'].filter(on), p = { part: 'rest' }; if (p.part === 'rest' && !p.part) all.push(1); }"), EP); if (P.length) bad.push('a check\'s own `part`, let be: expected no finding, got: ' + P.join(' | ')); }
    judged('a stretch emptied', blocks(put(heads[1], "  if (runs('" + EP[0] + "')) {", '  /* nothing */', '  }'), EP), /nothing in it/);
    judged('a part with no stretch', blocks(eng, EP.concat('extra')), /part `extra` of .* has no stretch/);
    judged('the rule for which part runs changed', blocks(eng.replace('const runs = w => part === null || part === w;', 'const runs = w => true;'), EP), /the rule for which part runs/);
    judged('nothing to read', blocks('', EP), /could not be read/);
    judged('no stretches at all', blocks(eng.replace(/^  if \(runs\('[\w-]+'\)\) \{/gm, '  {'), EP), /no stretch this check can read/);
    LISTS.forEach(([f]) => { const without = g => g === f ? text(g).replace(new RegExp("(?:\\||, ?)'?" + EP[EP.length - 1] + "'?(?=\\])", 'g'), '') : text(g);
      judged(f + ' leaving a part out', lists(without, EP), new RegExp(f.replace(/\./g, '\\.') + ' leaves out the engine\'s part `' + EP[EP.length - 1] + '`')); });
    /* every call of a check kept in a file of its own, deleted; and one emptied, commented out, made twice, and a new one nobody listed */
    const CALL = c => new RegExp("^ {2}\\{\\n {4}const \\w+ = require\\('\\./lib/" + c + "\\.js'\\);\\n[^\\n]*\\n[^\\n]*\\n {2}\\}\\n|^ {2}(?:else|if \\(!measured\\)) fails\\.push\\(\\.\\.\\.require\\('\\./lib/" + c + "\\.js'\\)[^\\n]*\\n", 'm');
    const without = (c, to) => { if (!CALL(c).test(eng)) bad.push('the plant could not be made: no call of test/lib/' + c + '.js was found to take out'); return eng.replace(CALL(c), to || (() => '')); }, left = (c, n) => new RegExp('has ' + n + ' call\\(s\\) of the check test/lib/' + c + '\\.js');
    Object.keys(CALLED).forEach(c => judged('the call of ' + c + ' deleted', calls(without(c)), left(c, CALLED[c] - 1)));
    judged('a call whose findings are thrown away', calls(without('trees', m => m.replace(/^ {4}fails\.push.*\n/m, ''))), left('trees', 0));
    judged('a call commented out', calls(without('trees', m => '  /*\n' + m + '  */\n')), left('trees', 0));
    judged('a call made twice', calls(without('trees', m => m + m)), left('trees', 2));
    judged('a check nobody listed', calls(without('trees', m => m + m.replace(/trees\.js/, 'ghost.js'))), /test\/lib\/ghost\.js, which test\/gate\.js does not list/);
    judged('a list that could not be read', lists(g => g === 'test/gauge.js' ? '' : text(g), EP), /test\/gauge\.js has 0 list/);
  }
  if (bad.length) { console.log('FAIL — the gate check\'s own red cases:'); bad.forEach(b => console.log('- ' + b)); process.exit(1); }
  console.log('OK — the gate check went red for each of ' + plants + ' plants, with its sentence, and green on the workflow as it is.');
  process.exit(0);
}
const P = judge(real, EP).concat(blocks(text('test/engine.smoke.js'), EP), lists(text, EP), calls(text('test/engine.smoke.js')));
if (P.length) { console.log('FAIL — the gate does not name every part, or a check is not in exactly one, or is not called:'); P.forEach(s => console.log('- ' + s)); process.exit(1); }
console.log('OK — the gate named smoke is first, runs whatever the parts did, waits for every other job in the workflow, and asks about each of them; the privacy scans run first and every other part waits for them; the engine runs its parts (' + (EP || []).join(', ') + ') side by side, every block of its file is in exactly one of them and none asks which part is running, each of the ' + Object.keys(CALLED).length + ' checks it keeps in files of their own is called, no part is switched off in the workflow, and the gauge and the oven world ask them all.');
