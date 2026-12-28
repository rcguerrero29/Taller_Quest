#!/usr/bin/env node
/* WHERE EACH LEAF SHAPE IS USED — one world's own record of which of its plants use each of the engine's leaf shapes, so
   that before a shape is edited every plant it changes is known and looked at together (the owner's confirmed goal of
   2026-12-07). The engine holds the shapes and may not name any world's plants, so each world keeps this record in its own
   pack: content/<world>/leaf-uses.json, written from that world's plant files, content/<world>/plants/<kind>.json. A plant
   file is read as data (JSON.parse) and never run.

     node scripts/leaf-uses.js                 write each world's record from its plant files
     node scripts/leaf-uses.js --check         red when a world's record and its plant files disagree, when a plant names a
                                               leaf shape the engine does not hold, or when a file cannot be read
     node scripts/leaf-uses.js --shape <name>  every plant in this repository that uses that shape, and every world whose own
                                               drawings (its art.js) name it in quotes: run it before editing one
     node scripts/leaf-uses.js --selftest      its own red cases, in worlds it writes outside the repository

   A world with no plants folder grows no plants and keeps no record; today that is every world. */
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..');
const KIND = /^[a-z][a-z0-9_]{0,63}$/, MOST = 1 << 20;

/* the names of the engine's leaf shapes, read by the plant check's own loader from the engine as it is */
function engineShapes(root) {
  const { load } = require(path.join(root, 'test', 'plants.js'));
  const X = load(fs.readFileSync(path.join(root, 'engine', 'engine3d.js'), 'utf8'))();
  return new Set(Object.keys(X.LEAFSHAPES || {}));
}
function worldsOf(root) {
  const c = path.join(root, 'content');
  return fs.readdirSync(c, { withFileTypes: true }).filter(d => d.isDirectory() && KIND.test(d.name)).map(d => d.name).sort();
}
/* one world's plants, each as {kind, leaves}; faults go to `bad` */
function plantsOf(root, w, bad) {
  const dir = path.join(root, 'content', w, 'plants');
  if (!fs.existsSync(dir)) return null;
  const out = [];
  fs.readdirSync(dir).sort().forEach(f => {
    const at = 'content/' + w + '/plants/' + f;
    if (!f.endsWith('.json') || !KIND.test(f.slice(0, -5))) { bad.push(at + ' is not named <kind>.json with a kind of small letters, digits and _'); return; }
    const full = path.join(dir, f), st = fs.statSync(full);
    if (!st.isFile() || st.size > MOST) { bad.push(at + ' is not a file of at most 1 MB'); return; }
    let a; try { a = JSON.parse(fs.readFileSync(full, 'utf8')); } catch (e) { bad.push(at + ' is not JSON a plant file can be read as'); return; }
    if (!a || typeof a !== 'object' || !Array.isArray(a.parts)) { bad.push(at + ' has no list of parts'); return; }
    const leaves = new Set();
    (Array.isArray(a.leafTypes) ? a.leafTypes : []).forEach(t => leaves.add(String(t)));
    a.parts.forEach(p => { if (p && (p.s === 'leaf' || p.s === 'leaf_fill') && p.leaf !== undefined) leaves.add(String(p.leaf)); });
    out.push({ kind: f.slice(0, -5), leaves: [...leaves].sort() });
  });
  return out;
}
/* the record one world's plants make: each shape, and the plants that use it, in order */
function recordOf(plants) {
  const uses = {};
  plants.forEach(p => p.leaves.forEach(t => { (uses[t] = uses[t] || []).push(p.kind); }));
  const sorted = {}; Object.keys(uses).sort().forEach(t => { sorted[t] = uses[t].sort(); });
  return { about: 'Which of this world\'s plants use each of the engine\'s leaf shapes. Written by scripts/leaf-uses.js from plants/*.json; do not edit by hand. Before editing a shape, run: node scripts/leaf-uses.js --shape <name>', uses: sorted };
}
const text = r => JSON.stringify(r, null, 2) + '\n';

function run(root, mode) {
  const bad = [], shapes = engineShapes(root), wrote = [];
  worldsOf(root).forEach(w => {
    const plants = plantsOf(root, w, bad), file = path.join(root, 'content', w, 'leaf-uses.json'), at = 'content/' + w + '/leaf-uses.json';
    if (plants === null) { if (fs.existsSync(file)) bad.push(at + ' is kept, but the world has no plants folder: a record of no plants is a stale record'); return; }
    plants.forEach(p => p.leaves.forEach(t => { if (!shapes.has(t)) bad.push('content/' + w + '/plants/' + p.kind + '.json names the leaf shape ' + JSON.stringify(t.slice(0, 40)) + ', which the engine does not hold'); }));
    const want = text(recordOf(plants));
    if (mode === 'write') { fs.writeFileSync(file, want); wrote.push(at); return; }
    let have = null; try { have = fs.readFileSync(file, 'utf8'); } catch (e) {}
    if (have === null) bad.push(at + ' is missing: the world has plants, so it keeps a record of which use each leaf shape (run node scripts/leaf-uses.js)');
    else if (have !== want) bad.push(at + ' disagrees with the world\'s plant files (run node scripts/leaf-uses.js and look at what changed)');
  });
  return { bad, wrote };
}
/* every plant in this repository that uses a shape, as world/kind, and then the test page's, as test garden/kind (test/garden,
   the plant files the test page grows, which belong to no world: an edit to a shape changes them too) */
function usesOf(name, root = ROOT) {
  const out = [], bad = [];
  worldsOf(root).forEach(w => { const ps = plantsOf(root, w, bad); (ps || []).forEach(p => { if (p.leaves.includes(name)) out.push(w + '/' + p.kind); });
    /* a world's drawings lay leaves too (a part of a tile's shape may be one), and an edit to a shape changes them as well */
    let art = ''; try { art = fs.readFileSync(path.join(root, 'content', w, 'art.js'), 'utf8'); } catch (e) {}
    if (new RegExp('["\'`]' + name + '["\'`]').test(art)) out.push(w + '/art.js'); });
  const g = path.join(root, 'test', 'garden');
  if (fs.existsSync(g)) fs.readdirSync(g).filter(f => f.endsWith('.json') && KIND.test(f.slice(0, -5))).sort().forEach(f => {
    let a = null; try { a = JSON.parse(fs.readFileSync(path.join(g, f), 'utf8')); } catch (e) { return; }   /* a garden file that cannot be read is the plant check's red */
    const leaves = new Set((a && Array.isArray(a.leafTypes) ? a.leafTypes : []).map(String));
    (a && Array.isArray(a.parts) ? a.parts : []).forEach(p => { if (p && p.leaf !== undefined) leaves.add(String(p.leaf)); });
    if (leaves.has(name)) out.push('test garden/' + f.slice(0, -5)); });
  return out;
}

function selftest() {
  let n = 0, fails = 0;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'leaf-uses-'));
  const world = (files, record) => {
    const r = fs.mkdtempSync(path.join(tmp, 'w-'));
    fs.mkdirSync(path.join(r, 'engine')); fs.mkdirSync(path.join(r, 'test')); fs.mkdirSync(path.join(r, 'content', 'green', 'plants'), { recursive: true });
    fs.copyFileSync(path.join(ROOT, 'engine', 'engine3d.js'), path.join(r, 'engine', 'engine3d.js'));
    fs.symlinkSync(path.join(ROOT, 'test', 'plants.js'), path.join(r, 'test', 'plants.js')); fs.symlinkSync(path.join(ROOT, 'test', 'lib'), path.join(r, 'test', 'lib'));
    fs.symlinkSync(path.join(ROOT, 'vendor'), path.join(r, 'vendor'));
    Object.keys(files).forEach(f => fs.writeFileSync(path.join(r, 'content', 'green', 'plants', f), files[f]));
    if (record !== undefined) fs.writeFileSync(path.join(r, 'content', 'green', 'leaf-uses.json'), record);
    return r; };
  const plant = (...leaves) => JSON.stringify({ kind: 'k', category: 'flora', height: 1, leafTypes: leaves, parts: leaves.map(t => ({ s: 'leaf', leaf: t })) });
  const good = { 'bush.json': plant('lobed_leaf_1'), 'tree.json': plant('lobed_leaf_1', 'feathered_leaf_1') };
  const goodRecord = text(recordOf([{ kind: 'bush', leaves: ['lobed_leaf_1'] }, { kind: 'tree', leaves: ['feathered_leaf_1', 'lobed_leaf_1'] }]));
  const CASES = [
    ['a plant added and the record left as it was', world(Object.assign({ 'hedge.json': plant('lobed_leaf_1') }, good), goodRecord), /disagrees with the world's plant files/],
    ['a plant taken away and the record left as it was', world({ 'bush.json': good['bush.json'] }, goodRecord), /disagrees with the world's plant files/],
    ['a world with plants and no record', world(good), /leaf-uses\.json is missing/],
    ['a plant naming a shape the engine does not hold', world({ 'bush.json': plant('oak_leaf') }, text(recordOf([{ kind: 'bush', leaves: ['oak_leaf'] }]))), /names the leaf shape "oak_leaf", which the engine does not hold/],
    ['a plant file that is not JSON', world(Object.assign({ 'broken.json': '{parts:' }, good), goodRecord), /broken\.json is not JSON/],
    ['a plant file with a name that is not a kind', world(Object.assign({ 'Big Tree.json': plant('lobed_leaf_1') }, good), goodRecord), /is not named <kind>\.json/]];
  CASES.forEach(([name, r, want]) => { n++; const { bad } = run(r, 'check');
    if (bad.some(b => want.test(b))) console.log('red, as it should be: ' + name);
    else { fails++; console.log('FAIL the case "' + name + '" is not red in its own sentence' + (bad.length ? ' (it said: ' + bad[0] + ')' : ' (it stayed green)')); } });
  { n++; const r = world(good); fs.rmSync(path.join(r, 'content', 'green', 'plants'), { recursive: true }); fs.writeFileSync(path.join(r, 'content', 'green', 'leaf-uses.json'), goodRecord);
    const { bad } = run(r, 'check'); if (bad.some(b => /a stale record/.test(b))) console.log('red, as it should be: a record kept for a world with no plants'); else { fails++; console.log('FAIL a record kept for a world with no plants is not red'); } }
  { const r = world(good, goodRecord), { bad } = run(r, 'check');
    if (bad.length) { fails++; console.log('FAIL a world whose record agrees with its plants is red: ' + bad[0]); }
    const u = usesOf('lobed_leaf_1', r), v = usesOf('feathered_leaf_1', r);
    if (u.join() !== 'green/bush,green/tree' || v.join() !== 'green/tree') { fails++; console.log('FAIL --shape does not list exactly the plants that use a shape: ' + u.join() + ' | ' + v.join()); }
    fs.writeFileSync(path.join(r, 'content', 'green', 'art.js'), 'const BED=[{s:"leaf",leaf:"round_petal_1"}]; /* and lobed_leaf_1, only spoken of */');
    const d = usesOf('round_petal_1', r), e = usesOf('lobed_leaf_1', r);
    if (d.join() !== 'green/art.js' || e.join() !== 'green/bush,green/tree') { fails++; console.log('FAIL --shape does not list a world whose drawings lay the shape, or lists one that only speaks of it: ' + d.join() + ' | ' + e.join()); }
    const w = world(good); run(w, 'write'); if (run(w, 'check').bad.length) { fails++; console.log('FAIL a record the script wrote does not then pass its own check'); } }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? '\nTHE LEAF-USES SELF-TEST: ' + fails + ' red.' : '\nTHE LEAF-USES SELF-TEST: all ' + n + ' faults red, each in its own sentence; a world that agrees is green, a written record passes its own check, and --shape lists exactly the plants that use a shape.');
  return fails ? 1 : 0;
}

function main() {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) return selftest();
  const si = a.indexOf('--shape');
  if (si >= 0) {
    const name = a[si + 1] || '', shapes = engineShapes(ROOT);
    if (!shapes.has(name)) { console.log(JSON.stringify(name.slice(0, 40)) + ' is not a leaf shape the engine holds. It holds: ' + [...shapes].join(', ')); return 1; }
    const u = usesOf(name);
    console.log(u.length ? 'the leaf shape ' + name + ' is used by ' + u.length + ' plant(s) or drawings here: ' + u.join(', ') + '\nan edit to its numbers changes every one of them: look at each before and after.' : 'the leaf shape ' + name + ' is used by no plant in this repository.');
    return 0;
  }
  const { bad, wrote } = run(ROOT, a.includes('--check') ? 'check' : 'write');
  if (bad.length) { bad.forEach(b => console.log('FAIL ' + b)); console.log('\nWHERE EACH LEAF SHAPE IS USED: ' + bad.length + ' red.'); return 1; }
  const ws = worldsOf(ROOT).filter(w => fs.existsSync(path.join(ROOT, 'content', w, 'plants')));
  console.log(a.includes('--check') ? 'green: ' + (ws.length ? 'every world with plants (' + ws.join(', ') + ') keeps a record of where each leaf shape is used that agrees with its plant files' : 'no world here grows plants yet, so none keeps a record of where each leaf shape is used, and none is kept stale') : (wrote.length ? 'wrote ' + wrote.join(', ') : 'no world here grows plants yet; nothing to write'));
  return 0;
}
if (require.main === module) process.exit(main());
module.exports = { usesOf, recordOf };
