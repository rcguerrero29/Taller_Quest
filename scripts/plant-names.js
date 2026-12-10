#!/usr/bin/env node
/* RENAMING A PLANT FILE'S LEAVES — the step between the plant files as they are made and the engine, outside the engine (the
   owner's confirmed goal of 2026-12-08, the second step of the plant work). The files are made naming each leaf by the plant
   it was drawn for (oak_leaf); the engine names each shape by its look and a number (lobed_leaf_1), since one world's plants
   may not be named in the engine. This step renames those leaves and does NOTHING else: every other number and word of the
   file is written as it came. A file is read as data (JSON.parse) and never run.

     node scripts/plant-names.js <from-folder> <to-folder>   rename every plant file in the first folder and write each one
                                                              that then builds, as <kind>.json, into the second
     node scripts/plant-names.js --table                      the renaming table, one line a leaf
     node scripts/plant-names.js --selftest                   its own red cases, in folders it writes outside the repository

   Each renamed file must pass the engine's own check of a plant file (plantFaults, read by the plant check's own loader from
   the engine as it is); a file with any fault is refused whole, nothing of it is written, and the reason is said. So is a
   file naming a leaf this table does not know. A run that refused any file ends red, after writing the ones that passed. */
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..');
const KIND = /^[a-z][a-z0-9_]{0,63}$/, MOST = 1 << 20;

/* THE TABLE: a leaf as the plant files name it → the engine's shape. A leaf joins when a plant that uses it is brought in,
   and its shape joins the engine the same day (engine/engine3d.js, grep "const LEAFSHAPES"). */
const RENAME = Object.freeze({
  oak_leaf: 'lobed_leaf_1', jacaranda_leaf: 'feathered_leaf_1', jacaranda_blossom: 'trumpet_blossom_1', jacaranda_petal: 'round_petal_1',
  marigold_leaf: 'feathered_leaf_2', marigold_petal: 'frilled_petal_1', marigold_floret: 'ruffled_floret_1',
  aspen_leaf: 'rounded_leaf_1', catkin_tassel: 'tassel_1', snow_ridge: 'snow_ridge_1', birch_leaf: 'toothed_leaf_1',
  cherry_leaf: 'oval_leaf_1', jacaranda_pod: 'seed_pod_1',
  maple_leaf: 'hand_leaf_1', willow_leaf: 'narrow_leaf_1',
  cherry_bunch: 'blossom_cluster_1', cherry_petal: 'notched_petal_1', pine_needle: 'needle_spray_1', pine_snow_pad: 'snow_pad_1',
  fan_palm_leaf: 'fan_leaf_1'
});

/* the engine's check of a plant file, and the names of its shapes, read from the engine as it is */
function engineOf(root) {
  const { load } = require(path.join(root, 'test', 'plants.js'));
  const X = load(fs.readFileSync(path.join(root, 'engine', 'engine3d.js'), 'utf8'))();
  return { plantFaults: X.plantFaults, shapes: new Set(Object.keys(X.LEAFSHAPES || {})) };
}
/* one file renamed: a copy whose leafTypes and leaf parts carry the engine's names, or the leaves the table does not know */
function renamed(a, table = RENAME) {
  const b = JSON.parse(JSON.stringify(a)), unknown = new Set();
  const to = t => { if (typeof t === 'string' && Object.prototype.hasOwnProperty.call(table, t)) return table[t]; unknown.add(String(t).slice(0, 40)); return t; };
  if (Array.isArray(b.leafTypes)) b.leafTypes = b.leafTypes.map(to);
  if (Array.isArray(b.parts)) b.parts.forEach(p => { if (p && typeof p === 'object' && (p.s === 'leaf' || p.s === 'leaf_fill') && p.leaf !== undefined) p.leaf = to(p.leaf); });
  return { b, unknown: [...unknown] };
}
/* every file of a folder renamed and checked; the ones that pass written to the second folder */
function run(from, to, root = ROOT) {
  const E = engineOf(root), refused = [], wrote = [], kinds = new Set();
  const files = fs.readdirSync(from).filter(f => f.endsWith('.json')).sort();
  if (!files.length) refused.push(from + ' holds no .json plant file');
  files.forEach(f => {
    const full = path.join(from, f), st = fs.statSync(full);
    if (!st.isFile() || st.size > MOST) { refused.push(f + ' is not a file of at most 1 MB'); return; }
    let a; try { a = JSON.parse(fs.readFileSync(full, 'utf8')); } catch (e) { refused.push(f + ' is not JSON a plant file can be read as'); return; }
    if (!a || typeof a !== 'object' || Array.isArray(a)) { refused.push(f + ' is not a plant file (not an object)'); return; }
    const { b, unknown } = renamed(a);
    if (unknown.length) { refused.push(f + ' names the leaf ' + unknown.map(t => JSON.stringify(t)).join(', ') + ', which the renaming table does not know, so nothing of it is written'); return; }
    if (!(typeof b.kind === 'string' && KIND.test(b.kind))) { refused.push(f + '\'s kind is not a name of small letters, digits and _, so it cannot be written as <kind>.json'); return; }
    if (kinds.has(b.kind)) { refused.push(f + ' is a second file of the kind ' + b.kind + ', so nothing of it is written'); return; }
    const F = E.plantFaults(b);
    if (F.length) { refused.push(f + ' (' + b.kind + ') has ' + F.length + ' fault(s), so nothing of it is written: ' + [...new Set(F.map(x => x.msg))].slice(0, 3).join('; ')); return; }
    kinds.add(b.kind);
    fs.mkdirSync(to, { recursive: true });
    fs.writeFileSync(path.join(to, b.kind + '.json'), JSON.stringify(b) + '\n');
    wrote.push(b.kind);
  });
  return { refused, wrote, shapes: E.shapes };
}

function selftest() {
  let n = 0, fails = 0;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plant-names-'));
  const folder = files => { const d = fs.mkdtempSync(path.join(tmp, 'in-')); Object.keys(files).forEach(f => fs.writeFileSync(path.join(d, f), files[f])); return d; };
  const plant = (kind, leaves, extra) => Object.assign({ kind, category: 'flora', height: 1, leafTypes: leaves,
    parts: [{ s: 'cyl', h: 0.5, rt: 0.03, rb: 0.05, c: '#6B4A2E' }].concat(leaves.map((t, i) => ({ s: 'leaf_fill', leaf: t, mode: 'canopy', r: 0.3, lsc: 0.12, count: 12, seed: i + 1, y: 0.6, c: '#4A7E35', cb: '#2E5022' }))) }, extra || {});
  const good = plant('test_tree', ['oak_leaf', 'snow_ridge']);
  const CASES = [
    ['a file naming a leaf the table does not know', { 'a.json': JSON.stringify(plant('a', ['palm_frond'])) }, /names the leaf "palm_frond", which the renaming table does not know/],
    ['a file with a fault once renamed (a count of none)', { 'b.json': JSON.stringify(Object.assign(plant('b', ['oak_leaf']), { parts: [{ s: 'leaf_fill', leaf: 'oak_leaf', mode: 'canopy', r: 0.3, lsc: 0.1, count: 0 }] })) }, /\(b\) has 1 fault\(s\), so nothing of it is written: part 0's count is not a whole number/],
    ['a file a ball of which is drawn finer than the engine draws', { 'c.json': JSON.stringify(Object.assign(plant('c', ['oak_leaf']), { parts: plant('c', ['oak_leaf']).parts.concat([{ s: 'sph', r: 0.1, ws: 40, hs: 30 }]) })) }, /part 2's ws is not a whole number from 3 to 20/],
    ['a file that is not JSON', { 'd.json': '{parts:' }, /d\.json is not JSON/],
    ['a file whose kind cannot be a file name', { 'e.json': JSON.stringify(plant('Big Tree', ['oak_leaf'])) }, /kind is not a name of small letters/],
    ['two files of one kind', { 'f.json': JSON.stringify(good), 'g.json': JSON.stringify(good) }, /a second file of the kind test_tree/],
    ['an empty folder', {}, /holds no \.json plant file/]];
  CASES.forEach(([name, files, want]) => { n++; const out = path.join(tmp, 'out-' + n), r = run(folder(files), out);
    const whole = !/two files/.test(name) ? !fs.existsSync(out) : fs.readdirSync(out).length === 1;
    if (r.refused.some(b => want.test(b)) && whole) console.log('red, as it should be: ' + name);
    else { fails++; console.log('FAIL the case "' + name + '" is not red in its own sentence, or wrote what it refused' + (r.refused.length ? ' (it said: ' + r.refused[0] + ')' : ' (it stayed green)')); } });
  { const out = path.join(tmp, 'out-good'), r = run(folder({ 'any-name.json': JSON.stringify(good) }), out);
    let b = null; try { b = JSON.parse(fs.readFileSync(path.join(out, 'test_tree.json'), 'utf8')); } catch (e) { /* said below */ }
    const back = b && JSON.parse(JSON.stringify(b)); if (back) { const un = Object.fromEntries(Object.entries(RENAME).map(([k, v]) => [v, k]));
      back.leafTypes = back.leafTypes.map(t => un[t]); back.parts.forEach(p => { if (p.leaf) p.leaf = un[p.leaf]; }); }
    if (r.refused.length || !b) { fails++; console.log('FAIL a good file was not written as <kind>.json: ' + (r.refused[0] || 'nothing written')); }
    else if (JSON.stringify(b.leafTypes) !== JSON.stringify(['lobed_leaf_1', 'snow_ridge_1'])) { fails++; console.log('FAIL a good file\'s leaves were not renamed: ' + JSON.stringify(b.leafTypes)); }
    else if (JSON.stringify(back) !== JSON.stringify(good)) { fails++; console.log('FAIL renaming changed something besides the leaves\' names'); }
    else console.log('green, as it should be: a good file is written as its kind, its leaves renamed and nothing else changed'); }
  { const E = engineOf(ROOT), missing = Object.values(RENAME).filter(t => !E.shapes.has(t));
    if (missing.length) { fails++; console.log('FAIL the table renames to shapes the engine does not hold: ' + missing.join(', ')); }
    else console.log('green, as it should be: every shape the table names is one the engine holds'); }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? '\nTHE PLANT-NAMES SELF-TEST: ' + fails + ' red.' : '\nTHE PLANT-NAMES SELF-TEST: all ' + n + ' faults red, each in its own sentence and nothing of a refused file written; a good file renamed and nothing else changed.');
  return fails ? 1 : 0;
}

function main() {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) return selftest();
  if (a.includes('--table')) { Object.keys(RENAME).forEach(k => console.log(k.padEnd(20) + ' → ' + RENAME[k])); return 0; }
  if (a.length !== 2) { console.log('usage: node scripts/plant-names.js <from-folder> <to-folder>   (or --table, or --selftest)'); return 2; }
  const { refused, wrote } = run(path.resolve(a[0]), path.resolve(a[1]));
  if (wrote.length) console.log('written, each renamed and passing the engine\'s check (' + wrote.length + '): ' + wrote.join(', '));
  refused.forEach(r => console.log('REFUSED ' + r));
  console.log(refused.length ? '\n' + refused.length + ' file(s) refused, nothing of each written.' : '\nevery file renamed and written.');
  return refused.length ? 1 : 0;
}
if (require.main === module) process.exit(main());
module.exports = { RENAME, renamed };
