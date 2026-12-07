#!/usr/bin/env node
/* THE PLANT CHECK — plants made of leaves are built as their files say, the same on every visit, and a file with any fault
   builds nothing and says why (mq-v325; the owner's confirmed goal of 2026-12-06, the first step of the plant work).
   Plain node, no browser: the plant builder (engine/engine3d.js, between its two sentinel comments, grep
   `plant-builder:begin`) is loaded with the shape builder above it (test/lib/parts.js) against vendor/three.min.js.

     node test/plants.js              read this repository
     node test/plants.js --selftest   its own red cases: each fault planted, one at a time, in a copy of the engine's text
                                      held in memory, and each must be red in its own sentence; the working tree is not touched

   What it asks:
     A  the plant builder is marked once at each end, loads reading only THREE, T3, tc, t3Note, PARTKEYS, t3MeshOf,
        t3CornerMix and the world's LEAFSHAPES from outside, and gives plantFaults and t3PlantMesh
     B  the leaf shapes are the world's (the engine holds none; the check's world declares the seven in test/lib/leaf-shapes.js):
        every one of them is taken; a world with none grows plants of primitives only; a shape that breaks any rule (three
        numbers a corner, a normal of length 1 and a k from 0 to 1 for each, triangles whose corners all exist, every number
        real, a unit long, within the ceilings) is refused, and so is every plant that names it; and a shape once taken stays
        as it was checked when the world's table changes
     C  a good plant builds: its primitives exactly as the shape builder builds the same parts (byte for byte, same material),
        its leaves one child mesh, as many triangles as its leaves have, drawn on both faces, in T3.tintables so the time of
        day reaches it, and the theme applied to their colours
     D  the same file builds the same bytes in two separate builders; another seed lays the same number of leaves elsewhere
     E  a cloud's sx, sy and sz say where its leaves sit, not their shape: a cloud twice as wide lays leaves of the same size
     F  a leaf's corner takes its colour from its part's c and cb by the corner's k, through t3CornerMix
     G  every rule refuses: a file with one fault of each kind is refused, its fault named, and nothing is built
*/
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = require('./lib/parts.js');
const SH = require('./lib/leaf-shapes.js'); /* the check's world's leaf shapes */
const ROOT = path.join(__dirname, '..');
const BEGIN = 'plant-builder:begin', END = 'plant-builder:end';

function cutPlants(src) {
  const nb = src.split(BEGIN).length - 1, ne = src.split(END).length - 1;
  if (nb !== 1 || ne !== 1) throw new Error('engine/engine3d.js marks the plant builder ' + nb + ' time(s) at the start and ' + ne + ' at the end; it must be once each.');
  const b = src.indexOf(BEGIN), open = src.indexOf('*/', b), e = src.indexOf(END), close = src.lastIndexOf('/*', e);
  if (open < 0 || close < 0 || !(open < close)) throw new Error('engine/engine3d.js has the plant builder\'s end mark before its start mark, or a mark outside a comment.');
  return src.slice(open + 2, close);
}
/* a builder pair: the shape builder, then the plant builder handed only what it may read */
function load(src) {
  const shapes = P.loadBuilder(src, 'engine/engine3d.js');
  const code = cutPlants(src);
  const ctx = vm.createContext({ console });
  vm.runInContext(P.threeText(), ctx, { filename: 'vendor/three.min.js' });
  const factory = vm.runInContext('(function(T3,tc,t3Note,PARTKEYS,t3MeshOf,t3CornerMix,LEAFSHAPES){' + code +
    '\n;return {plantFaults:typeof plantFaults==="function"?plantFaults:undefined,t3PlantMesh:typeof t3PlantMesh==="function"?t3PlantMesh:undefined};})',
    ctx, { filename: 'engine/engine3d.js (plant builder)' });
  /* fresh() is a builder in the check's world; fresh(table) one in a world that declares that table, fresh(undefined) none */
  return (...w) => {
    const B = shapes.fresh(), notes = [], tab = w.length ? w[0] : SH;
    let X;
    try { X = factory(B.T3, B.tc, (w, m) => notes.push(w + ': ' + String((m && m.message) || m)), B.PARTKEYS, B.t3MeshOf, B.t3CornerMix, tab); }
    catch (e) { throw new Error('the plant builder failed as it loaded: ' + String(e.message || e).slice(0, 160) + ' — it may only read THREE, T3, tc, t3Note, PARTKEYS, t3MeshOf, t3CornerMix and the world\'s LEAFSHAPES from outside its boundary.'); }
    return Object.assign(X, { B, notes, THREE: ctx.THREE });
  };
}

/* a small plant of every kind of part: two primitives, one leaf and one cloud in each mode */
const GOOD = () => ({ kind: 'check_plant', category: 'flora', height: 1.2, leafTypes: ['oak_leaf', 'marigold_leaf'],
  parts: [
    { s: 'cyl', rt: 0.05, rb: 0.08, h: 0.9, y: 0.45, c: '#7E5940', cb: '#5A3E2B' },
    { s: 'sph', r: 0.1, x: 0.3, y: 0.1, c: '#3E7030' },
    { s: 'leaf', leaf: 'oak_leaf', x: 0.2, y: 0.5, z: 0.1, ry: 0.7, rz: -0.4, sx: 0.2, sy: 0.2, sz: 0.2, c: '#7CB05A', cb: '#527B3A' },
    { s: 'leaf_fill', leaf: 'oak_leaf', mode: 'canopy', shape: 'sph', r: 0.4, sx: 1.2, sy: 0.8, sz: 1.1, lsc: 0.16, count: 40, seed: 7, y: 1.0, c: '#7CB05A', cb: '#527B3A' },
    { s: 'leaf_fill', leaf: 'marigold_leaf', mode: 'mound', shape: 'sph', r: 0.3, lsc: 0.1, count: 30, seed: 11, x: -0.4, y: 0.1, c: '#5C9145' },
    { s: 'leaf_fill', leaf: 'oak_leaf', mode: 'drape', shape: 'sph', r: 0.35, lsc: 0.12, count: 34, seed: 3, y: 0.9, rx: 0.1, c: '#6DB852', cb: '#3E7030' },
    { s: 'leaf_fill', leaf: 'oak_leaf', mode: 'pad', shape: 'sph', r: 0.3, sy: 0.5, lsc: 0.12, count: 20, seed: 5, x: 0.3, y: 1.1, c: '#6DB852' },
    { s: 'leaf_fill', leaf: 'oak_leaf', mode: 'rosette', shape: 'sph', r: 0.3, lsc: 0.14, count: 12, seed: 9, c: '#679A4B' }] });
const leafCount = p => p.mode === 'drape' ? 8 * Math.max(4, Math.round(p.count / 8)) : p.count;
const triOf = (X, p) => SH[p.leaf].i.length / 3;
const arr = a => a ? Array.from(a.array) : [];
const sameArr = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const leavesOf = m => m && m.children.find(c => c.userData && c.userData.leaves);

function check(src) {
  const red = [], say = (k, m) => red.push(k + '  ' + m);
  let fresh;
  try { fresh = load(src); fresh(); } catch (e) { say('A', String(e.message || e)); return red; }
  const X = fresh();
  if (!X.plantFaults || !X.t3PlantMesh) { say('A', 'the plant builder does not give plantFaults and t3PlantMesh'); return red; }

  /* B: the leaf shapes are the world's; each is checked when a plant first names it, and kept as it was checked */
  Object.keys(SH).forEach(t => { const one = { kind: 'one_leaf', category: 'flora', height: 0.3, leafTypes: [t], parts: [{ s: 'leaf', leaf: t, sx: 0.2, sy: 0.2, sz: 0.2, c: '#7CB05A' }] };
    const F0 = X.plantFaults(one); if (F0.length) say('B', 'the leaf ' + t + ', as the check\'s world declares it, is refused: ' + F0.map(f => f.msg).join('; ')); });
  { const W = fresh(undefined), prim = { kind: 'prims_only', category: 'flora', height: 0.5, leafTypes: [], parts: [{ s: 'cyl', rt: 0.05, rb: 0.05, h: 0.4, y: 0.2, c: '#7E5940' }] };
    let F0; try { F0 = W.plantFaults(GOOD()); } catch (e) { F0 = null; say('B', 'in a world that declares no leaf shapes, plantFaults throws on a plant with leaves instead of refusing it'); }
    if (F0 && !F0.some(f => /declares no leaf shapes/.test(f.msg))) say('B', 'in a world that declares no leaf shapes, a plant with leaves is not refused for it');
    let ok = false; try { ok = !W.plantFaults(prim).length && !!W.t3PlantMesh(prim, {}, null); } catch (e) {}
    if (!ok) say('B', 'in a world that declares no leaf shapes, a plant of primitives only does not grow'); }
  const BAD = [
    ['its corners are not three numbers each', L => { L.v = L.v.slice(0, -1); }, /three numbers a corner/],
    ['a normal is missing', L => { L.n = L.n.slice(0, -3); }, /three numbers a corner/],
    ['a k is missing', L => { L.k = L.k.slice(0, -1); }, /three numbers a corner/],
    ['a corner is not a real number', L => { L.v[4] = NaN; }, /not a real number/],
    ['a k is text', L => { L.k[0] = '0.5'; }, /not a real number/],
    ['a k is 1.5', L => { L.k[0] = 1.5; }, /a k outside 0 to 1/],
    ['a triangle names a corner it does not have', L => { L.i[2] = L.v.length / 3; }, /name a corner it does not have/],
    ['a triangle\'s corner is 1.5', L => { L.i[2] = 1.5; }, /triangles are not whole/],
    ['a triangle is cut short', L => { L.i = L.i.slice(0, -1); }, /triangles are not whole/],
    ['a normal 2 long', L => { L.n[0] *= 2; L.n[1] *= 2; L.n[2] *= 2; }, /normal at corner 0 is not 1 long/],
    ['the leaf is 2 units long', L => { L.v = L.v.map((x, i) => i % 3 === 0 ? x * 2 : x); }, /a unit long/],
    ['a corner far off its length', L => { L.v[1] = 3; }, /from its length/],
    ['more triangles than the ceiling', L => { L.i = Array.from({ length: 3 * 1501 }, (_, j) => j % 3); }, /within the ceilings/],
    ['its corners are not a list', L => { L.v = 'many'; }, /within the ceilings/],
    ['the shape is not an object', () => 7, /is not an object/]];
  BAD.forEach(([what, make, why]) => {
    const L = JSON.parse(JSON.stringify(SH.oak_leaf)), r = make(L), tab = { oak_leaf: r === undefined ? L : r, marigold_leaf: SH.marigold_leaf };
    const W = fresh(tab); let F2;
    try { F2 = W.plantFaults(GOOD()); } catch (e) { say('B', 'a world whose leaf shape ' + what + ' makes plantFaults throw instead of refusing it'); return; }
    if (!F2.some(f => (f.rule === 'leaf' || f.rule === 'leafTypes') && why.test(f.msg))) say('B', 'a world whose leaf shape ' + what + ' is not refused for it' + (F2.length ? ' (refused only as: ' + F2.map(f => f.msg).join('; ').slice(0, 160) + ')' : ''));
    else { let mm = null; try { mm = W.t3PlantMesh(GOOD(), {}, null); } catch (e) {} if (mm) say('B', 'a world whose leaf shape ' + what + ' grows the plant anyway'); } });
  { const tab = { oak_leaf: JSON.parse(JSON.stringify(SH.oak_leaf)), marigold_leaf: SH.marigold_leaf }, W = fresh(tab);
    const k1 = leavesOf(W.t3PlantMesh(GOOD(), {}, null));
    tab.oak_leaf.v[0] = 0.3; tab.oak_leaf.i[0] = 99999; /* the world's table changed, and broken, after the first plant grew */
    let k2 = null; try { k2 = leavesOf(W.t3PlantMesh(GOOD(), {}, null)); } catch (e) {}
    if (!k1 || !k2 || !sameArr(arr(k1.geometry.attributes.position), arr(k2.geometry.attributes.position)))
      say('B', 'a world that changes its leaf table after a plant grew changes the next plant (or stops it), where the engine builds from each shape as it first checked it'); }

  /* C: a good plant builds */
  const g = GOOD(), F = X.plantFaults(g);
  if (F.length) { say('C', 'the check\'s own good plant is refused: ' + F.map(f => f.msg).join('; ')); return red; }
  const m = X.t3PlantMesh(g, { check: 1 }, null);
  if (!m) { say('C', 'the check\'s own good plant built nothing: ' + X.notes.join('; ')); return red; }
  const Y = fresh(), ref = Y.B.t3MeshOf(g.parts.filter(p => p.s !== 'leaf' && p.s !== 'leaf_fill'), { check: 1 }, null);
  const A = P.partsOf(m, X.B.T3), Bref = P.partsOf(ref, Y.B.T3);
  const gm = A.main, gr = Bref.main;
  if (!(gm.position && gr.position && gm.position.equals(gr.position) && gm.normal.equals(gr.normal) && gm.color.equals(gr.color) && A.object === Bref.object))
    say('C', 'a plant\'s primitives are not built byte for byte as the shape builder builds the same parts');
  if (JSON.stringify(A.material) !== JSON.stringify(Bref.material)) say('C', 'a plant\'s primitives are drawn with another material than the shape builder\'s');
  const lm = leavesOf(m);
  if (!lm) say('C', 'a plant with leaves has no child mesh of leaves');
  else {
    const want = g.parts.filter(p => p.s === 'leaf' || p.s === 'leaf_fill').reduce((s, p) => s + (p.s === 'leaf' ? 1 : leafCount(p)) * triOf(X, p), 0);
    const got = lm.geometry.attributes.position.count / 3;
    if (got !== want) say('C', 'the plant\'s leaves are ' + got + ' triangles, where its leaves have ' + want + ' (each cloud lays its count, a drape eight strands of an equal number)');
    if (lm.material.side !== X.THREE.DoubleSide) say('C', 'the leaves are drawn on one face only, so a leaf seen from behind is not there');
    if (!X.B.T3.tintables.includes(lm.material)) say('C', 'the leaves\' material is not in T3.tintables, so the time of day does not reach them');
    if (lm.material.vertexColors !== true) say('C', 'the leaves are not drawn with their corners\' colours');
  }
  /* the theme: build one leaf with the check's theme and compare with the colour the part asks for */
  { const one = { kind: 'one_leaf', category: 'flora', height: 0.3, leafTypes: ['oak_leaf'], parts: [{ s: 'leaf', leaf: 'oak_leaf', sx: 0.2, sy: 0.2, sz: 0.2, c: '#123456' }] };
    const W = fresh(), mm = W.t3PlantMesh(one, {}, null), l = leavesOf(mm), col = l ? arr(l.geometry.attributes.color) : [];
    const c = new W.THREE.Color(P.THEME_TC('#123456')), raw = new W.THREE.Color('#123456');
    if (!col.length) say('F', 'a single leaf built no corners');
    else {
      if (Math.abs(col[0] - c.r) > 1e-6 && Math.abs(col[0] - raw.r) <= 1e-6) say('C', 'the leaves are coloured as the part asks, without the player\'s colour theme');
      else if (!col.every((v, i) => Math.abs(v - [c.r, c.g, c.b][i % 3]) <= 1e-6)) say('F', 'a leaf with no cb is not one colour, its c, on every corner');
    } }

  /* D: the same on every visit; another seed lays as many leaves elsewhere */
  { const a1 = leavesOf(fresh().t3PlantMesh(GOOD(), {}, null)), a2 = leavesOf(fresh().t3PlantMesh(GOOD(), {}, null));
    if (!a1 || !a2 || !sameArr(arr(a1.geometry.attributes.position), arr(a2.geometry.attributes.position)) || !sameArr(arr(a1.geometry.attributes.color), arr(a2.geometry.attributes.color)))
      say('D', 'the same plant file does not build the same leaves in two separate builders, so a plant would change between visits');
    const g2 = GOOD(); g2.parts[3].seed = 8;
    const b1 = leavesOf(fresh().t3PlantMesh(g2, {}, null));
    if (b1 && a1) { const p1 = arr(a1.geometry.attributes.position), p2 = arr(b1.geometry.attributes.position);
      if (p1.length !== p2.length) say('D', 'another seed lays another number of leaves, where it should lay the same number elsewhere');
      else if (sameArr(p1, p2)) say('D', 'another seed lays the cloud exactly where the first did, so every copy of a plant would be the same cloud'); } }

  /* E: a cloud's axes place its leaves and leave their size alone */
  { const cloud = s => ({ kind: 'one_cloud', category: 'flora', height: 1, leafTypes: ['oak_leaf'], parts: [{ s: 'leaf_fill', leaf: 'oak_leaf', mode: 'canopy', r: 0.4, sx: s, lsc: 0.15, count: 10, seed: 4, c: '#7CB05A' }] });
    const e1 = leavesOf(fresh().t3PlantMesh(cloud(1), {}, null)), e2 = leavesOf(fresh().t3PlantMesh(cloud(2), {}, null));
    const edges = l => { const p = arr(l.geometry.attributes.position), o = []; for (let i = 0; i < p.length; i += 9) o.push(Math.hypot(p[i] - p[i + 3], p[i + 1] - p[i + 4], p[i + 2] - p[i + 5])); return o; };
    const near = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= 1e-5);  /* stored as 32-bit numbers: a leaf moved elsewhere rounds a little differently */
    const span = l => { const p = arr(l.geometry.attributes.position), xs = p.filter((_, i) => i % 3 === 0); return Math.max(...xs) - Math.min(...xs); };
    if (!e1 || !e2) say('E', 'a cloud built no leaves');
    else {
      if (!near(edges(e1), edges(e2))) say('E', 'a cloud twice as wide lays leaves of another size or shape: sx is stretching the leaves, where it is the cloud\'s own axis');
      if (!(span(e2) > span(e1) * 1.4)) say('E', 'a cloud twice as wide along x is not wider, so sx does not reach where its leaves sit');
    } }

  /* F: the colour by the corner's k, through t3CornerMix */
  { const one = { kind: 'one_leaf', category: 'flora', height: 0.3, leafTypes: ['oak_leaf'], parts: [{ s: 'leaf', leaf: 'oak_leaf', sx: 0.3, sy: 0.3, sz: 0.3, c: '#E0E0E0', cb: '#202020' }] };
    const W = fresh(), l = leavesOf(W.t3PlantMesh(one, {}, null)), col = l ? arr(l.geometry.attributes.color) : [];
    const L = SH.oak_leaf, top = new W.THREE.Color(P.THEME_TC('#E0E0E0')), foot = new W.THREE.Color(P.THEME_TC('#202020'));
    let bad = 0; L.i.forEach((vi, j) => { const k = L.k[vi], want = [foot.r + (top.r - foot.r) * k, foot.g + (top.g - foot.g) * k, foot.b + (top.b - foot.b) * k];
      for (let q = 0; q < 3; q++) if (Math.abs(col[3 * j + q] - want[q]) > 1e-5) bad++; });
    if (!col.length || bad) say('F', 'a leaf\'s corners are not coloured from its c and cb by each corner\'s own k (' + bad + ' channels off), so a leaf is not darker at its foot as its file says'); }

  /* F, the light: a turned leaf's normals are its shape's normals turned with it, or the sun lights it from the wrong side */
  { const one = { kind: 'one_leaf', category: 'flora', height: 0.3, leafTypes: ['oak_leaf'], parts: [{ s: 'leaf', leaf: 'oak_leaf', ry: 1.2, rx: 0.4, sx: 0.3, sy: 0.3, sz: 0.3, c: '#7CB05A' }] };
    const W = fresh(), l = leavesOf(W.t3PlantMesh(one, {}, null)), nor = l ? arr(l.geometry.attributes.normal) : [];
    const T = W.THREE, L = SH.oak_leaf, q = new T.Quaternion().setFromEuler(new T.Euler(0.4, 1.2, 0, 'YXZ'));
    let off = 0; L.i.forEach((vi, j) => { const v = new T.Vector3(L.n[3 * vi], L.n[3 * vi + 1], L.n[3 * vi + 2]).applyQuaternion(q).normalize();
      if (Math.abs(v.x - nor[3 * j]) > 1e-4 || Math.abs(v.y - nor[3 * j + 1]) > 1e-4 || Math.abs(v.z - nor[3 * j + 2]) > 1e-4) off++; });
    if (!nor.length || off) say('F', 'a turned leaf\'s normals are not its shape\'s normals turned with it (' + off + ' corners off), so the sun lights it as if it had not turned'); }

  /* G: every rule refuses, names its fault, and nothing is built */
  const R = [
    ['shape', 'the plant is not an object', () => []],
    ['key', 'the plant says a key a plant file may not say', g => { g.notes = 'x'; }],
    ['kind', 'the kind is not a name', g => { g.kind = 'Big Tree!'; }],
    ['category', 'the category is not flora', g => { g.category = 'fauna'; }],
    ['height', 'the height is 0', g => { g.height = 0; }],
    ['leafTypes', 'leafTypes is not a list', g => { g.leafTypes = 'oak_leaf'; }],
    ['leafTypes', 'leafTypes lists a leaf the world does not declare', g => { g.leafTypes.push('fern_frond'); }],
    ['leafTypes', 'a part names a leaf leafTypes does not list', g => { g.leafTypes = ['oak_leaf']; }],
    ['parts', 'the parts are an empty list', g => { g.parts = []; }],
    ['parts', 'the parts are more than the ceiling', g => { g.parts = Array.from({ length: 401 }, () => ({ s: 'box' })); }],
    ['s', 'a part is a shape no one knows', g => { g.parts[1].s = 'cube'; }],
    ['key', 'a part says a key its kind may not say (glass on a primitive)', g => { g.parts[1].a = 0.5; }],
    ['key', 'a leaf says a cloud\'s key', g => { g.parts[2].count = 4; }],
    ['number', 'a place that is not a number', g => { g.parts[2].x = NaN; }],
    ['number', 'a place past the ceiling', g => { g.parts[2].y = 9; }],
    ['number', 'a stretch of 0', g => { g.parts[2].sx = 0; }],
    ['number', 'a turn past the ceiling', g => { g.parts[2].rz = 30; }],
    ['number', 'a size that is text', g => { g.parts[0].h = '0.9'; }],
    ['colour', 'a colour that is not #rrggbb', g => { g.parts[2].c = 'green'; }],
    ['leaf', 'a leaf no shape holds', g => { g.parts[2].leaf = 'fern_frond'; }],
    ['leaf', 'a leaf named after something every object has', g => { g.parts[2].leaf = 'constructor'; g.leafTypes.push('constructor'); }],
    ['mode', 'a cloud in a mode the engine does not know', g => { g.parts[3].mode = 'lawn'; }],
    ['shape', 'a cloud on a shape that is neither sph nor cone', g => { g.parts[3].shape = 'cube'; }],
    ['count', 'a cloud of 0 leaves', g => { g.parts[3].count = 0; }],
    ['count', 'a cloud of 1.5 leaves', g => { g.parts[3].count = 1.5; }],
    ['count', 'a cloud past the ceiling', g => { g.parts[3].count = 2001; }],
    ['seed', 'a seed below 0', g => { g.parts[3].seed = -1; }],
    ['r', 'a cloud with no radius', g => { delete g.parts[3].r; }],
    ['lsc', 'a cloud whose leaves have no length', g => { g.parts[3].lsc = 0; }],
    ['tris', 'leaves past the ceiling of triangles', g => { g.parts[3].leaf = 'marigold_leaf'; g.parts[3].count = 1990; g.parts[4].count = 1990; g.parts[5].leaf = 'marigold_leaf'; g.parts[5].count = 1000; }]];
  R.forEach(([rule, what, make]) => {
    let g = GOOD(); const r = make(g); if (r !== undefined) g = r;
    let F2; try { F2 = fresh().plantFaults(g); } catch (e) { say('G', 'a plant where ' + what + ' throws in plantFaults (' + String(e.message || e).slice(0, 80) + ') instead of being refused'); return; }
    if (!F2.some(f => f.rule === rule)) { say('G', 'a plant where ' + what + ' is not refused by the rule "' + rule + '"' + (F2.length ? ' (it is refused only as: ' + F2.map(f => f.rule).join(', ') + ')' : '')); return; }
    const W = fresh(); let mm;
    try { mm = W.t3PlantMesh(g, {}, null); } catch (e) { say('G', 'a plant where ' + what + ' throws as it is built instead of being refused'); return; }
    if (mm) say('G', 'a plant where ' + what + ' is refused, and built anyway');
    else if (!W.notes.some(n => /nothing is built/.test(n))) say('G', 'a plant where ' + what + ' builds nothing and does not say why'); });
  return red;
}

function main() {
  const src = fs.readFileSync(path.join(ROOT, 'engine', 'engine3d.js'), 'utf8');
  const red = check(src);
  if (red.length) { red.forEach(r => console.log('FAIL ' + r)); console.log('\nTHE PLANT CHECK: ' + red.length + ' red.'); return 1; }
  console.log('green: the plant builder holds no leaf shape of its own; it takes the ' + Object.keys(SH).length + ' a world declares (' + Object.keys(SH).join(', ') + '), checks each once and keeps it as checked, grows plants of primitives only in a world with none, refuses a shape that breaks any of 15 faults, builds a plant of every kind of part the same on every visit, its primitives byte for byte as the shape builder and its leaves on both faces in the time of day, places a cloud\'s leaves by its own axes without changing their size, colours each leaf corner by its own k, and refuses a file with any of 30 faults, building nothing.');
  return 0;
}

/* ---- the check's own red cases: each planted in a copy of the engine's text held in memory ---- */
function selftest() {
  const src = fs.readFileSync(path.join(ROOT, 'engine', 'engine3d.js'), 'utf8');
  const plant = (from, to) => { const n = src.split(from).length - 1; if (n !== 1) throw new Error('the plant "' + from.slice(0, 60) + '" is found ' + n + ' times in engine/engine3d.js, not once'); return src.replace(from, () => to); };
  const CASES = [
    ['the cloud\'s seed ignored', () => plant('leafDice(p.seed===undefined?1:p.seed)', 'leafDice(1)'), /another seed lays the cloud exactly where the first did/],
    ['a cloud\'s axes stretching its leaves', () => plant('if(p.s==="leaf_fill")sc.set(1,1,1);else sc.set', 'if(false)sc.set(1,1,1);else sc.set'), /sx is stretching the leaves/],
    ['a cloud\'s axes left out of where its leaves sit', () => plant('ax=r*(p.sx||1)', 'ax=r'), /sx does not reach where its leaves sit/],
    ['a leaf coloured by nothing but its c', () => plant('t3CornerMix(c,cb,g.k[i],at,mix)', 't3CornerMix(c,cb,1,at,mix)'), /not coloured from its c and cb by each corner's own k/],
    ['the leaves drawn on one face', () => plant('const lm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})', 'const lm=new THREE.MeshLambertMaterial({vertexColors:true})'), /drawn on one face only/],
    ['the leaves left out of the time of day', () => plant('T3.tintables.push(lm);', ''), /the time of day does not reach them/],
    ['the leaves coloured without the theme', () => plant('c.set(tint(p.c||"#888888"));cb.copy(c);', 'c.set(p.c||"#888888");cb.copy(c);'), /without the player's colour theme/],
    ['a faulty file built anyway', () => plant('if(F.length){t3Note(', 'if(false&&F.length){t3Note('), /is refused, and built anyway/],
    ['a faulty file refused without a word', () => plant('if(F.length){t3Note(', 'if(F.length){(()=>{})('), /builds nothing and does not say why/],
    ['a key a part may not say let through', () => plant('if(!PLANTKEYS[kind].includes(k))say(', 'if(false)say('), /says a key its kind may not say/],
    ['the count ceiling removed', () => plant('p.count>=1&&p.count<=PLANTMAX.count', 'p.count>=1'), /a cloud past the ceiling is not refused/],
    ['the triangle ceiling removed', () => plant('if(tris>PLANTMAX.tris)', 'if(false)'), /leaves past the ceiling of triangles is not refused/],
    ['a drape hung with more leaves a strand than its count gives', () => plant('const S=8,per=Math.max(4,Math.round(n/S))', 'const S=8,per=Math.max(5,Math.round(n/S))'), /a drape eight strands/],
    /* not planted: a name looked up through what every object has ("constructor") is refused twice over, by the own-name
       rule and by the shape rules after it, so taking out the first alone leaves the check green; G asks it all the same */
    ['a shape read from the world each time, not kept', () => plant('if(typeof t==="string"&&LEAFKEPT.has(t))return LEAFKEPT.get(t);', ''), /changes its leaf table after a plant grew/],
    ['a world with no leaf shapes let through', () => plant('if(!tab||typeof tab!=="object")return {why:"the world declares no leaf shapes"};', ''), /declares no leaf shapes/],
    ['a shape\'s normals let be any length', () => plant('if(Math.abs(Math.hypot(C.n[3*c],C.n[3*c+1],C.n[3*c+2])-1)>0.01)return', 'if(false)return'), /a normal 2 long is not refused/],
    ['a shape\'s k let past 0 to 1', () => plant('if(!C.k.every(x=>x>=0&&x<=1))return', 'if(false)return'), /a k is 1\.5 is not refused/],
    ['a triangle let name a corner past the shape', () => plant('C.i.every(c=>Number.isInteger(c)&&c>=0&&c<nv)', 'C.i.every(c=>Number.isInteger(c)&&c>=0)'), /names a corner it does not have is not refused/],
    ['a shape let be any length', () => plant('if(Math.abs(lo+0.5)>0.002||Math.abs(hi-0.5)>0.002)return', 'if(false)return'), /is 2 units long is not refused/],
    ['the shape ceilings removed', () => plant('Array.isArray(a)&&a.length<=most?a.slice():null', 'Array.isArray(a)?a.slice():null'), /more triangles than the ceiling is not refused/],
    ['a shape\'s numbers not asked to be real', () => plant('if(!real(C.v)||!real(C.n)||!real(C.k))return', 'if(false)return'), /a corner is not a real number is not refused/],
    ['a shape\'s lists not asked to match', () => plant('C.n.length===C.v.length&&C.k.length===nv', 'true'), /a normal is missing is not refused/],
    ['a plant\'s primitives built with their own material', () => plant('const m=t3MeshOf(prims,tag,at);', 'const m=t3MeshOf(prims,tag,at);m.material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});'), /another material than the shape builder's/],
    ['a leaf\'s normal left unturned', () => plant('.applyMatrix3(nm).normalize()', '.normalize()'), /normals are not its shape's normals turned with it/],
    ['the plant builder reading the page\'s window', () => plant('const PLANTHEX=', 'const PLANTW=window.innerWidth;const PLANTHEX='), /may only read THREE, T3, tc, t3Note, PARTKEYS, t3MeshOf, t3CornerMix and the world's LEAFSHAPES/],
    ['the end mark doubled', () => plant('/* ---- plant-builder:end ---- */', '/* ---- plant-builder:end ---- */\n/* plant-builder:end */'), /once each/]];
  let bad = 0, n = 0;
  CASES.forEach(([name, make, want]) => {
    let s; try { s = make(); } catch (e) { console.log('FAIL the plant "' + name + '" could not be made: ' + e.message); bad++; return; }
    if (want === null) return; /* written down as a plant this check does not catch: see below */
    n++;
    const red = check(s);
    if (!red.some(r => want.test(r))) { console.log('FAIL the plant "' + name + '" is not red in its own sentence' + (red.length ? ' (it printed: ' + red.slice(0, 2).join(' | ').slice(0, 300) + ')' : ' (the check stayed green)')); bad++; }
    else console.log('red, as it should be: ' + name);
  });
  const clean = check(src);
  if (clean.length) { console.log('FAIL the engine as it is, with nothing planted, is red: ' + clean[0]); bad++; }
  console.log(bad ? '\nTHE PLANT CHECK\'S SELF-TEST: ' + bad + ' red.' : '\nTHE PLANT CHECK\'S SELF-TEST: all ' + n + ' planted faults red, each in its own sentence, and the engine as it is green.');
  return bad ? 1 : 0;
}

if (require.main === module) process.exit(process.argv.includes('--selftest') ? selftest() : main());
module.exports = { check, cutPlants };
