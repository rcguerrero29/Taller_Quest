#!/usr/bin/env node
/* THE PLANT CHECK — plants made of leaves are built as their files say, the same on every visit, and a file with any fault
   builds nothing and says why (mq-v325; the owner's confirmed goal of 2026-12-06, the first step of the plant work).
   Plain node, no browser: the plant builder (engine/engine3d.js, between its two sentinel comments, grep
   `plant-builder:begin`) is loaded with the shape builder above it (test/lib/parts.js) against vendor/three.min.js.

     node test/plants.js              read this repository
     node test/plants.js --selftest   its own red cases: each fault planted, one at a time, in a copy of the engine's text
                                      held in memory, and each must be red in its own sentence; the working tree is not touched

   What it asks:
     A  the plant builder is marked once at each end, loads reading only THREE, T3, tc, t3Note, PARTKEYS, t3MeshOf, t3CornerMix and
        PLANTDIALS (the world's switch for the dials) from outside, and gives plantFaults, t3PlantMesh and LEAFSHAPES
     B  every leaf shape is whole: three numbers a corner, a normal of length 1 and a k from 0 to 1 for each, triangles whose
        corners all exist, every number real, and a unit long (from -0.5 to 0.5 along its length); the table, every shape
        and every list of numbers is frozen; no shape is more than LEAFMOST (400) triangles, since one leaf is laid hundreds
        of times in a plant and a heavier one is drawn lighter before it comes in; every name is a look and a number, each look's numbers running from 1 with no
        gap; and every shape keeps its facts (look, added, from) and nothing else beside its numbers
     N  given --base <ref>: every leaf shape the base's engine holds is still here under the same name, since a name once
        given is never changed or reused; a shape whose numbers changed is listed with every plant that uses it
     C  a good plant builds: its primitives exactly as the shape builder builds the same parts (byte for byte, same material),
        its leaves one child mesh, as many triangles as its leaves have, drawn on both faces, in T3.tintables so the time of
        day reaches it, and the theme applied to their colours
     D  the same file builds the same bytes in two separate builders; another seed lays the same number of leaves elsewhere
     E  a cloud's sx, sy and sz say where its leaves sit, not their shape: a cloud twice as wide lays leaves of the same size
     F  a leaf's corner takes its colour from its part's c and cb by the corner's k, through t3CornerMix
     J  a branch cloud lays its count of leaves along its own path, each within its r and a leaf of it, from foot to tip, twice
        as far along a path twice as long, the same on every visit; far, about the far share of them as cards, each exactly
        where it is near and still from foot to tip; and every fault of a branch's path, droop or keys is refused
     G  every rule refuses: a file with one fault of each kind is refused, its fault named, and nothing is built
     H  far: every leaf is its card of four triangles whose front faces its normal; the crown reaches about as far as near;
        a cloud lays fewer leaves, except a small one; the leaves on a crown's innermost shell are left out; and every leaf
        that stays is exactly where it is near; and light (PLANTVIEW.light), a bunch of flowers is one triangle a petal, of the same surface and shade
     I  copies: one plant at many spots is three meshes however many copies; each copy's leaves are near or far by the
        camera's distance; each stands at its spot; nothing is culled for standing away from the shape's middle; and spots
        that are not real numbers inside the ceilings build nothing and say why
     L  the second plant set's three settings: a ball drawn as round as it says (ws, hs), never finer than the finest the
        engine draws, and everything else drawn as before once a plant is built; holes in a cloud (cutouts), read in the plant's
        own frame, leaving out the leaves in them and moving no other; and a leaf keeping its own shading (preserveRelY); a branch
        may say its shape is "sph", the default the files write, and no other; and a cone's layers (tier): every leaf of its count
        inside the cone's height and width, its foot hanging lower than its tip, far about the far share of them, each where it
        is near and none of the inner shell, and a layer with no height or another shape refused
     P  the test garden (test/garden/<kind>.json, the plant files the test page grows, renamed by scripts/plant-names.js):
        every file is named for its kind, passes every rule above and builds, near and far; and the test page's list of trees
        in their seasons (GARDEN in test/garden-lib.js) names every file in the folder, once, and no file the folder lacks; each
        of its places is a season or "every" (an evergreen, one look all year), and an evergreen tree is in no season of its
        own and has at most four files, one to each of the four places in its row
     K  the dials: locked in a world that does not say exactly PLANTDIALS=true, where a dial asked for builds the file as it
        is, byte for byte, and says so; open, each dial changes what it says and nothing else (leaves times the dial, at least
        one; every cylinder and cone as thick times the dial; up to four extra branches, copies of a branch that marks its
        wood, each with its wood, round the plant into the widest gaps, its leaves from their own seed); the file is never
        changed; a plant the dials take over a ceiling, a dial out of its range, a dial no one knows, and a wood mark that
        is not one of the plant's cylinders or cones are all refused and say why
*/
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = require('./lib/parts.js');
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
  const factory = vm.runInContext('(function(T3,tc,t3Note,PARTKEYS,t3MeshOf,t3CornerMix,PLANTDIALS){' + code +
    '\n;return {plantFaults:typeof plantFaults==="function"?plantFaults:undefined,t3PlantMesh:typeof t3PlantMesh==="function"?t3PlantMesh:undefined,' +
    'LEAFSHAPES:typeof LEAFSHAPES!=="undefined"?LEAFSHAPES:undefined,PLANTVIEW:typeof PLANTVIEW!=="undefined"?PLANTVIEW:undefined,' +
    'leafCloud:typeof leafCloud==="function"?leafCloud:undefined,t3PlantCopies:typeof t3PlantCopies==="function"?t3PlantCopies:undefined,' +
    'plantDialed:typeof plantDialed==="function"?plantDialed:undefined,PLANTDIALRANGE:typeof PLANTDIALRANGE!=="undefined"?PLANTDIALRANGE:undefined};})', ctx, { filename: 'engine/engine3d.js (plant builder)' });
  /* fresh() is a world that says nothing about the dials; fresh(v) one whose PLANTDIALS is v */
  return (...dials) => {
    const B = shapes.fresh(), notes = [];
    let X;
    try { X = factory(B.T3, B.tc, (w, m) => notes.push(w + ': ' + String((m && m.message) || m)), B.PARTKEYS, B.t3MeshOf, B.t3CornerMix, dials.length ? dials[0] : undefined); }
    catch (e) { throw new Error('the plant builder failed as it loaded: ' + String(e.message || e).slice(0, 160) + ' — it may only read THREE, T3, tc, t3Note, PARTKEYS, t3MeshOf, t3CornerMix and PLANTDIALS from outside its boundary.'); }
    return Object.assign(X, { B, notes, THREE: ctx.THREE });
  };
}

/* a small plant of every kind of part: two primitives, one leaf and one cloud in each mode */
const GOOD = () => ({ kind: 'check_plant', category: 'flora', height: 1.2, leafTypes: ['lobed_leaf_1', 'feathered_leaf_2'],
  parts: [
    { s: 'cyl', rt: 0.05, rb: 0.08, h: 0.9, y: 0.45, c: '#7E5940', cb: '#5A3E2B' },
    { s: 'sph', r: 0.1, x: 0.3, y: 0.1, c: '#3E7030' },
    { s: 'leaf', leaf: 'lobed_leaf_1', x: 0.2, y: 0.5, z: 0.1, ry: 0.7, rz: -0.4, sx: 0.2, sy: 0.2, sz: 0.2, c: '#7CB05A', cb: '#527B3A' },
    { s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'canopy', shape: 'sph', r: 0.4, sx: 1.2, sy: 0.8, sz: 1.1, lsc: 0.16, count: 40, seed: 7, y: 1.0, c: '#7CB05A', cb: '#527B3A' },
    { s: 'leaf_fill', leaf: 'feathered_leaf_2', mode: 'mound', shape: 'sph', r: 0.3, lsc: 0.1, count: 30, seed: 11, x: -0.4, y: 0.1, c: '#5C9145' },
    { s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'drape', shape: 'sph', r: 0.35, lsc: 0.12, count: 34, seed: 3, y: 0.9, rx: 0.1, c: '#6DB852', cb: '#3E7030' },
    { s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'pad', shape: 'sph', r: 0.3, sy: 0.5, lsc: 0.12, count: 20, seed: 5, x: 0.3, y: 1.1, c: '#6DB852' },
    { s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'rosette', shape: 'sph', r: 0.3, lsc: 0.14, count: 12, seed: 9, c: '#679A4B' }] });
const leafCount = p => p.mode === 'drape' ? 8 * Math.max(4, Math.round(p.count / 8)) : p.count;
const triOf = (X, p) => X.LEAFSHAPES[p.leaf].i.length / 3;
const arr = a => a ? Array.from(a.array) : [];
const sameArr = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const leavesOf = m => m && m.children.find(c => c.userData && c.userData.leaves);
/* a leaf shape's name: its look, in words joined by _, and a number from 1 */
const LEAFMOST = 400; /* the most triangles one leaf shape may have (the lighter cherry bunch, 2026-12-08: 371 of its 744) */
const LEAFNAME = /^([a-z]+(?:_[a-z]+)*)_([1-9][0-9]*)$/;

/* N: the names against the base's engine. Every name the base holds is still here, so none is changed or reused;
   a shape whose numbers differ is handed back, so the run can list every plant that uses it */
function namesAgainst(src, baseSrc) {
  const red = [], changed = [];
  let B; try { B = load(baseSrc)(); } catch (e) { return { red, changed, none: true }; }
  if (!B.LEAFSHAPES) return { red, changed, none: true };
  let X; try { X = load(src)(); } catch (e) { return { red: ['N  the plant builder does not load: ' + String(e.message || e).slice(0, 120)], changed }; }
  Object.keys(B.LEAFSHAPES).forEach(t => {
    if (!X.LEAFSHAPES || !Object.prototype.hasOwnProperty.call(X.LEAFSHAPES, t)) { red.push('N  the leaf shape ' + t + ', which the base holds, is gone: a name once given is never changed or reused, so a plant that names it would lose its leaves'); return; }
    const a = B.LEAFSHAPES[t], b = X.LEAFSHAPES[t];
    if (!['v', 'n', 'k', 'i'].every(k => sameArr(Array.from(a[k]), Array.from(b[k])))) changed.push(t); });
  return { red, changed };
}

function check(src) {
  const red = [], say = (k, m) => red.push(k + '  ' + m);
  let fresh;
  try { fresh = load(src); fresh(); } catch (e) { say('A', String(e.message || e)); return red; }
  const X = fresh();
  if (!X.plantFaults || !X.t3PlantMesh || !X.LEAFSHAPES || !X.PLANTVIEW || !X.leafCloud || !X.t3PlantCopies || !X.plantDialed || !X.PLANTDIALRANGE) { say('A', 'the plant builder does not give plantFaults, t3PlantMesh, LEAFSHAPES, PLANTVIEW, leafCloud, t3PlantCopies, plantDialed and PLANTDIALRANGE'); return red; }

  /* B: every leaf shape is whole */
  const names = Object.keys(X.LEAFSHAPES);
  if (!Object.isFrozen(X.LEAFSHAPES)) say('B', 'LEAFSHAPES is not frozen, so code that runs later could change a leaf');
  names.forEach(t => { const L = X.LEAFSHAPES[t];
    if (!Object.isFrozen(L) || !['v', 'n', 'k', 'i'].every(a => Object.isFrozen(L[a]))) say('B', 'the leaf ' + t + ' or one of its lists of numbers is not frozen, so code that runs later could change its numbers');
    if (!LEAFNAME.test(t)) say('B', 'the leaf shape ' + t + ' is not named by its look and a number (feathered_leaf_1): a name says what a shape looks like, never which plant or world uses it');
    const extra = Object.keys(L).filter(k => !['look', 'added', 'from', 'v', 'n', 'k', 'i'].includes(k));
    if (extra.length) say('B', 'the leaf ' + t + ' says ' + extra.join(', ') + ', which is neither one of its numbers nor one of its facts (look, added, from)');
    if (!(typeof L.look === 'string' && L.look.length >= 10)) say('B', 'the leaf ' + t + ' does not say what it looks like (look)');
    if (!(typeof L.added === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(L.added))) say('B', 'the leaf ' + t + ' does not say the day it was added (added, YYYY-MM-DD)');
    if (!(typeof L.from === 'string' && L.from.length >= 10)) say('B', 'the leaf ' + t + ' does not say where it came from (from)'); });
  { const byLook = {}; names.filter(t => LEAFNAME.test(t)).forEach(t => { const m = t.match(LEAFNAME); (byLook[m[1]] = byLook[m[1]] || []).push(+m[2]); });
    Object.keys(byLook).forEach(l => { const ns = byLook[l].sort((a, b) => a - b); if (!ns.every((n, i) => n === i + 1)) say('B', 'the look ' + l + ' is numbered ' + ns.join(', ') + ', not from 1 with no gap: a new shape of a look takes its next number'); }); }
  if (names.length < 1) say('B', 'LEAFSHAPES holds no leaf shape');
  names.forEach(t => { const L = X.LEAFSHAPES[t], nv = L.v.length / 3;
    const fin = a => a.every(v => typeof v === 'number' && Number.isFinite(v));
    if (!(Number.isInteger(nv) && L.n.length === L.v.length && L.k.length === nv && L.i.length % 3 === 0 && L.i.length > 0)) { say('B', 'the leaf ' + t + ' does not have three numbers a corner, a normal and a k for each corner, and whole triangles'); return; }
    if (!fin(L.v) || !fin(L.n) || !fin(L.k)) say('B', 'the leaf ' + t + ' holds a number that is not a real number');
    if (!L.i.every(i => Number.isInteger(i) && i >= 0 && i < nv)) say('B', 'the leaf ' + t + ' has a triangle with a corner it does not have');
    for (let i = 0; i < nv; i++) { const l = Math.hypot(L.n[3 * i], L.n[3 * i + 1], L.n[3 * i + 2]); if (Math.abs(l - 1) > 0.01) { say('B', 'the leaf ' + t + '\'s normal at corner ' + i + ' is ' + l.toFixed(3) + ' long, not 1'); break; } }
    if (!L.k.every(k => k >= 0 && k <= 1)) say('B', 'the leaf ' + t + ' has a k outside 0 to 1');
    const xs = L.v.filter((_, i) => i % 3 === 0), lo = Math.min(...xs), hi = Math.max(...xs);
    if (Math.abs(lo + 0.5) > 0.002 || Math.abs(hi - 0.5) > 0.002) say('B', 'the leaf ' + t + ' runs from ' + lo.toFixed(3) + ' to ' + hi.toFixed(3) + ' along its length, not a unit from -0.5 to 0.5');
    if (L.i.length / 3 > LEAFMOST) say('B', 'the leaf ' + t + ' is ' + L.i.length / 3 + ' triangles, more than ' + LEAFMOST + ': one leaf is laid hundreds of times in a plant, so a shape that heavy is drawn lighter before it comes in'); });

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
  { const one = { kind: 'one_leaf', category: 'flora', height: 0.3, leafTypes: ['lobed_leaf_1'], parts: [{ s: 'leaf', leaf: 'lobed_leaf_1', sx: 0.2, sy: 0.2, sz: 0.2, c: '#123456' }] };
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
  { const cloud = s => ({ kind: 'one_cloud', category: 'flora', height: 1, leafTypes: ['lobed_leaf_1'], parts: [{ s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'canopy', r: 0.4, sx: s, lsc: 0.15, count: 10, seed: 4, c: '#7CB05A' }] });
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
  { const one = { kind: 'one_leaf', category: 'flora', height: 0.3, leafTypes: ['lobed_leaf_1'], parts: [{ s: 'leaf', leaf: 'lobed_leaf_1', sx: 0.3, sy: 0.3, sz: 0.3, c: '#E0E0E0', cb: '#202020' }] };
    const W = fresh(), l = leavesOf(W.t3PlantMesh(one, {}, null)), col = l ? arr(l.geometry.attributes.color) : [];
    const L = W.LEAFSHAPES.lobed_leaf_1, top = new W.THREE.Color(P.THEME_TC('#E0E0E0')), foot = new W.THREE.Color(P.THEME_TC('#202020'));
    let bad = 0; L.i.forEach((vi, j) => { const k = L.k[vi], want = [foot.r + (top.r - foot.r) * k, foot.g + (top.g - foot.g) * k, foot.b + (top.b - foot.b) * k];
      for (let q = 0; q < 3; q++) if (Math.abs(col[3 * j + q] - want[q]) > 1e-5) bad++; });
    if (!col.length || bad) say('F', 'a leaf\'s corners are not coloured from its c and cb by each corner\'s own k (' + bad + ' channels off), so a leaf is not darker at its foot as its file says'); }

  /* F, the light: a turned leaf's normals are its shape's normals turned with it, or the sun lights it from the wrong side */
  { const one = { kind: 'one_leaf', category: 'flora', height: 0.3, leafTypes: ['lobed_leaf_1'], parts: [{ s: 'leaf', leaf: 'lobed_leaf_1', ry: 1.2, rx: 0.4, sx: 0.3, sy: 0.3, sz: 0.3, c: '#7CB05A' }] };
    const W = fresh(), l = leavesOf(W.t3PlantMesh(one, {}, null)), nor = l ? arr(l.geometry.attributes.normal) : [];
    const T = W.THREE, L = W.LEAFSHAPES.lobed_leaf_1, q = new T.Quaternion().setFromEuler(new T.Euler(0.4, 1.2, 0, 'YXZ'));
    let off = 0; L.i.forEach((vi, j) => { const v = new T.Vector3(L.n[3 * vi], L.n[3 * vi + 1], L.n[3 * vi + 2]).applyQuaternion(q).normalize();
      if (Math.abs(v.x - nor[3 * j]) > 1e-4 || Math.abs(v.y - nor[3 * j + 1]) > 1e-4 || Math.abs(v.z - nor[3 * j + 2]) > 1e-4) off++; });
    if (!nor.length || off) say('F', 'a turned leaf\'s normals are not its shape\'s normals turned with it (' + off + ' corners off), so the sun lights it as if it had not turned'); }

  /* H: far */
  { const W = fresh(), V = W.PLANTVIEW, nm = W.t3PlantMesh(GOOD(), {}, null, V.near), fm = fresh().t3PlantMesh(GOOD(), {}, null, V.far);
    const nl = leavesOf(nm), fl = leavesOf(fm);
    if (!nl || !fl) say('H', 'a plant built far has no leaves');
    else {
      const nt = nl.geometry.attributes.position.count / 3, ft = fl.geometry.attributes.position.count / 3;
      const singles = GOOD().parts.filter(p => p.s === 'leaf').length, few = GOOD().parts.filter(p => p.s === 'leaf_fill' && p.count <= V.few).reduce((s, p) => s + leafCount(p), 0);
      if (ft % 4 || ft > nt / 6) say('H', 'far, the leaves are ' + ft + ' triangles against ' + nt + ' near: every far leaf should be its card of four triangles, and a cloud should lay fewer');
      const want = 4 * (singles + few + GOOD().parts.filter(p => p.s === 'leaf_fill' && p.count > V.few).reduce((s, p) => s + (p.mode === 'drape' ? 8 * Math.max(1, Math.round(Math.max(4, Math.round(p.count / 8)) * V.far.keep)) : Math.round(p.count * V.far.keep)), 0));
      if (ft > want) say('H', 'far, the leaves are ' + ft + ' triangles, more than the ' + want + ' of a card for each leaf a far cloud keeps: the innermost shell is not left out');
      const box = l => { const p = arr(l.geometry.attributes.position), b = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
        for (let i = 0; i < p.length; i += 3) for (let a = 0; a < 3; a++) { b[2 * a] = Math.min(b[2 * a], p[i + a]); b[2 * a + 1] = Math.max(b[2 * a + 1], p[i + a]); } return b; };
      const bn = box(nl), bf = box(fl), far = [0, 1, 2].find(a => Math.abs((bf[2 * a + 1] - bf[2 * a]) - (bn[2 * a + 1] - bn[2 * a])) > 0.2 * (bn[2 * a + 1] - bn[2 * a]));
      if (far !== undefined) say('H', 'far, the crown is ' + (bf[2 * far + 1] - bf[2 * far]).toFixed(2) + ' across along ' + 'xyz'[far] + ' against ' + (bn[2 * far + 1] - bn[2 * far]).toFixed(2) + ' near, more than a fifth apart, so the plant changes size as the camera backs away');
      /* the card's front faces its normal, or the sun lights its back */
      const P3 = arr(fl.geometry.attributes.position), N3 = arr(fl.geometry.attributes.normal); let back = 0;
      for (let i = 0; i < P3.length; i += 9) { const ux = P3[i + 3] - P3[i], uy = P3[i + 4] - P3[i + 1], uz = P3[i + 5] - P3[i + 2], vx = P3[i + 6] - P3[i], vy = P3[i + 7] - P3[i + 1], vz = P3[i + 8] - P3[i + 2];
        const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx; if (cx * N3[i] + cy * N3[i + 1] + cz * N3[i + 2] < 0) back++; }
      if (back) say('H', back + ' far card triangles face away from their own normal, so the sun lights their back and the far plant is darker than the near one');
    }
    /* the innermost shell, and every leaf that stays exactly where it is near */
    const cl = { s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'canopy', r: 0.4, lsc: 0.15, count: 60, seed: 21 };
    const all = W.leafCloud(cl, V.near), out = W.leafCloud(cl, Object.assign({}, V.near, { inner: false }));
    const per = W.LEAFSHAPES.lobed_leaf_1.v.length, chunks = c => { const o = []; for (let i = 0; i < c.pos.length; i += per) o.push(c.pos.slice(i, i + per).join(',')); return o; };
    const A = chunks(all), O = chunks(out);
    if (!(O.length < A.length)) say('H', 'a canopy with its innermost shell left out lays as many leaves as with it (' + O.length + ' of ' + A.length + ')');
    let j = 0; O.forEach(c => { while (j < A.length && A[j] !== c) j++; j++; });
    if (j > A.length) say('H', 'a leaf that stays when the innermost shell is left out is not where it is near: leaving a leaf out moves the others');
    const small = { s: 'leaf_fill', leaf: 'ruffled_floret_1', mode: 'mound', r: 0.2, lsc: 0.1, count: 12, seed: 2 };
    if (W.leafCloud(small, V.far).idx.length / 3 !== 12 * 4) say('H', 'far, a cloud of 12 flowers does not keep all 12 as cards, so a bed\'s few flowers thin out with distance');
    /* light: a shape of many parts is a triangle a part, of the same surface, the same shade and the same middle, its front facing its normal */
    Object.keys(W.LEAFSHAPES).forEach(name => { const L = W.LEAFSHAPES[name], at = s => W.leafCloud(Object.assign({}, small, { leaf: name, count: 1, preserveRelY: true }), s), T = V.light && at(V.light), F = at(V.near);
      if (!T) { if (name === 'lobed_leaf_1') say('H', 'the plant builder has no light view'); return; }
      const sum = c => { let A = 0, k = 0, back = 0; const m = [0, 0, 0]; for (let i = 0; i < c.idx.length; i += 3) { const [a, b, d] = [0, 1, 2].map(j => c.pos.slice(3 * c.idx[i + j], 3 * c.idx[i + j] + 3)), u = b.map((v, j) => v - a[j]), w = d.map((v, j) => v - a[j]), x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], s = Math.hypot(...x) / 2, n = c.nor.slice(3 * c.idx[i], 3 * c.idx[i] + 3);
          A += s; k += s * (c.k[c.idx[i]] + c.k[c.idx[i + 1]] + c.k[c.idx[i + 2]]) / 3; for (let j = 0; j < 3; j++) m[j] += s * (a[j] + b[j] + d[j]) / 3; if (x[0] * n[0] + x[1] * n[1] + x[2] * n[2] < 0) back++; } return { A, k: k / A, m: m.map(v => v / A), back, n: c.idx.length / 3 }; };
      const l = sum(T), f = sum(F); if (l.back) say('H', 'light, ' + l.back + ' triangles of ' + name + ' face away from their own normal'); if (name !== 'blossom_cluster_1') { if (l.n * 4 > f.n) say('H', 'light, ' + name + ' is ' + l.n + ' triangles against ' + f.n); return; }
      if (l.n !== 25) say('H', 'light, ' + name + ' is ' + l.n + ' triangles, and it is one for each of its 25 petals'); else if (!(l.A > 0.8 * f.A && l.A < 1.2 * f.A)) say('H', 'light, ' + name + ' has ' + (l.A / f.A).toFixed(2) + ' times as much surface'); else if (Math.abs(l.k - f.k) > 0.03) say('H', 'light, ' + name + ' is shaded ' + l.k.toFixed(3) + ' against ' + f.k.toFixed(3));
      else if (Math.hypot(...l.m.map((v, j) => v - f.m[j])) > 0.02 * small.lsc * 5) say('H', 'light, the middle of ' + name + ' is not where it is'); }); }

  /* I: copies */
  { const W = fresh(), spots = [{ x: 0, z: 0 }, { x: 3, z: 1, ry: 1 }, { x: 30, z: 0 }, { x: 40, z: 5 }, { x: 50, z: -5, ry: 2 }];
    const g = W.t3PlantCopies(GOOD(), spots, {}, null);
    if (!g) say('I', 'five copies of a good plant built nothing: ' + W.notes.join('; '));
    else {
      if (g.children.length !== 3) say('I', 'copies of one plant are ' + g.children.length + ' meshes, where they should be three (the primitives, the near leaves, the far leaves) however many copies');
      const big = fresh().t3PlantCopies(GOOD(), Array.from({ length: 60 }, (_, i) => ({ x: i, z: 0 })), {}, null);
      if (big && big.children.length !== g.children.length) say('I', '60 copies are ' + big.children.length + ' meshes and 5 are ' + g.children.length + ': a copy costs a draw call');
      const by = n => g.children.find(c => c.userData && c.userData.copies === n);
      const r1 = g.t3Place(0, 6, 0), nl = by('near leaves'), fl = by('far leaves'), pr = by('primitives');
      if (!(r1 && r1.near === 2 && r1.far === 3 && nl && fl && nl.count === 2 && fl.count === 3)) say('I', 'with the camera above the first copy, the near leaves draw ' + (nl && nl.count) + ' copies and the far ' + (fl && fl.count) + ', where the two within ' + W.PLANTVIEW.farFrom + ' tiles should be near and the three beyond far');
      if (!pr || pr.count !== 5) say('I', 'the primitives do not draw all five copies');
      const r2 = g.t3Place(200, 6, 0);
      if (!(r2.far === 5 && nl.count === 0 && fl.count === 5)) say('I', 'with the camera far from every copy, ' + nl.count + ' copies still draw near');
      g.t3Place(0, 6, 0);
      const T = W.THREE, m4 = new T.Matrix4(), v = new T.Vector3();
      nl.getMatrixAt(1, m4); v.setFromMatrixPosition(m4);
      if (Math.abs(v.x - 3) > 1e-6 || Math.abs(v.z - 1) > 1e-6) say('I', 'the second near copy stands at ' + v.x.toFixed(2) + ', ' + v.z.toFixed(2) + ', not at its spot 3, 1');
      if (g.children.some(c => c.frustumCulled !== false)) say('I', 'a mesh of copies can be culled as if every copy stood at the shape\'s middle, so copies at the screen\'s edge vanish');
      if (g.children.some(c => !W.B.T3.tintables.includes(c.material))) say('I', 'a mesh of copies is not in T3.tintables, so the time of day does not reach it');
    }
    [['spots that are not a list', 'x'], ['a spot that is not a number', [{ x: NaN, z: 0 }]], ['a spot past the ceiling', [{ x: 5000, z: 0 }]], ['more copies than the ceiling', Array.from({ length: 4097 }, () => ({ x: 0, z: 0 }))]].forEach(([what, sp]) => {
      const Q = fresh(); let r; try { r = Q.t3PlantCopies(GOOD(), sp, {}, null); } catch (e) { say('I', what + ' throws instead of being refused'); return; }
      if (r) say('I', what + ' is built anyway'); else if (!Q.notes.some(n => /nothing is built/.test(n))) say('I', what + ' builds nothing and does not say why'); }); }

  /* J: leaves along a branch's own path */
  { const W = fresh(), V = W.PLANTVIEW, path = [[0, 0, 0], [0.3, 0.4, 0], [0.7, 0.6, 0.1], [1.1, 0.55, 0.3]];
    const br = (pts, o) => ({ s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'branch', pts, r: 0.12, lsc: 0.1, count: 40, seed: 6, droop: 0.4, ...o });
    const plantOf = c => ({ kind: 'one_branch', category: 'flora', height: 1.5, leafTypes: ['lobed_leaf_1'], parts: [{ s: 'cyl', rt: 0.02, rb: 0.03, h: 0.5, y: 0.25, c: '#5A3E2B' }, c] });
    const F0 = W.plantFaults(plantOf(br(path)));
    if (F0.length) say('J', 'a plant with a branch cloud is refused: ' + F0.map(f => f.msg).join('; '));
    else {
      const per = W.LEAFSHAPES.lobed_leaf_1.v.length, leavesAt = c => { const o = []; for (let i = 0; i < c.pos.length; i += per) { let x = 0, y = 0, z = 0; for (let j = i; j < i + per; j += 3) { x += c.pos[j]; y += c.pos[j + 1]; z += c.pos[j + 2]; } o.push([x / (per / 3), y / (per / 3), z / (per / 3)]); } return o; };
      const near = W.leafCloud(br(path), V.near), at = leavesAt(near);
      if (at.length !== 40) say('J', 'a branch cloud of 40 lays ' + at.length + ' leaves near, not its count');
      /* how far along the path each leaf sits (0 at its foot, 1 at its tip), and how far from it */
      const seg = [], cum = [0]; for (let i = 0; i < path.length - 1; i++) { seg.push([path[i], path[i + 1]]); cum.push(cum[i] + Math.hypot(...[0, 1, 2].map(a => path[i + 1][a] - path[i][a]))); }
      const along = q => { let best = [Infinity, 0]; seg.forEach(([A, B], i) => { const d = [0, 1, 2].map(a => B[a] - A[a]), L2 = d.reduce((s, v) => s + v * v, 0), t = Math.max(0, Math.min(1, [0, 1, 2].reduce((s, a) => s + (q[a] - A[a]) * d[a], 0) / L2)), c = [0, 1, 2].map(a => A[a] + d[a] * t), dist = Math.hypot(...[0, 1, 2].map(a => q[a] - c[a]));
        if (dist < best[0]) best = [dist, (cum[i] + t * Math.sqrt(L2)) / cum[cum.length - 1]]; }); return best; };
      const A = at.map(along);
      if (A.some(([d]) => d > 0.12 + 0.13)) say('J', 'a branch cloud lays a leaf ' + Math.max(...A.map(a => a[0])).toFixed(2) + ' from its path, further than its r and a leaf\'s length: its leaves do not follow the branch');
      if (!(A.some(([, u]) => u < 0.15) && A.some(([, u]) => u > 0.85))) say('J', 'a branch cloud does not cover its path from foot to tip');
      const long = leavesAt(W.leafCloud(br(path.map(q => q.map(v => v * 2))), V.near)), sp = a => Math.max(...a.map(q => q[0])) - Math.min(...a.map(q => q[0]));
      if (!(sp(long) > sp(at) * 1.6)) say('J', 'a branch twice as long does not lay its leaves twice as far: the path does not place them');
      const again = leavesAt(fresh().leafCloud(br(path), V.near)), other = leavesAt(W.leafCloud(br(path, { seed: 7 }), V.near));
      if (JSON.stringify(again) !== JSON.stringify(at)) say('J', 'the same branch cloud lays its leaves elsewhere on another visit');
      if (JSON.stringify(other) === JSON.stringify(at)) say('J', 'another seed lays a branch cloud exactly where the first did');
      /* far: cards, spread along the whole path, each exactly where it is near */
      const farc = W.leafCloud(br(path), V.far), cards = farc.idx.length / 12, want = Math.round(40 * V.far.keep);
      if (Math.abs(cards - want) > 1) say('J', 'far, a branch cloud of 40 keeps ' + cards + ' leaves, not about ' + want);
      const nearK = W.leafCloud(br(path), Object.assign({}, V.far, { card: false, grow: 1 })), kept = leavesAt(nearK);
      const key = q => q.map(v => v.toFixed(6)).join(','), nearSet = new Set(at.map(key));
      if (!kept.every(q => nearSet.has(key(q)))) say('J', 'far, a leaf a branch keeps is not where it is near: leaving a leaf out moves the others');
      const KA = kept.map(along);
      if (!(KA.some(([, u]) => u < 0.15) && KA.some(([, u]) => u > 0.85))) say('J', 'far, the leaves a branch keeps do not reach from its foot to its tip, so a far branch is bare at one end');
    }
    const RB = [
      ['key', 'a canopy that says pts', c => { c.mode = 'canopy'; delete c.droop; }, /says pts, which only a branch cloud may say/],
      ['key', 'a canopy that says droop', c => { c.mode = 'canopy'; delete c.pts; }, /says droop, which only a branch cloud may say/],
      ['pts', 'a branch with no pts', c => { delete c.pts; }, /pts are not a list/],
      ['pts', 'a branch of one point', c => { c.pts = [[0, 0, 0]]; }, /pts are not a list/],
      ['pts', 'a branch of 33 points', c => { c.pts = Array.from({ length: 33 }, (_, i) => [i / 10, 0, 0]); }, /pts are not a list/],
      ['pts', 'a branch point that is not a number', c => { c.pts[1] = [0.3, NaN, 0]; }, /pts are not a list/],
      ['pts', 'a branch point past the ceiling', c => { c.pts[1] = [9, 0, 0]; }, /pts are not a list/],
      ['pts', 'a branch with no length', c => { c.pts = [[0.2, 0.2, 0.2], [0.2, 0.2, 0.2]]; }, /path has no length/],
      ['droop', 'a droop of 2', c => { c.droop = 2; }, /droop is not a number from 0 to 1/],
      ['key', 'a branch that says sx', c => { c.sx = 2; }, /only a cloud round a ball may say/],
      ['key', 'a branch that says its shape is a cone', c => { c.shape = 'cone'; }, /a branch may say only "sph"/]];
    { const a = fresh().leafCloud(br(path), V.near), b = fresh().leafCloud(br(path, { shape: 'sph' }), V.near), F3 = fresh().plantFaults(plantOf(br(path, { shape: 'sph' })));
      if (F3.length) say('J', 'a branch that says its shape is "sph", the default the plant files write on every cloud, is refused: ' + F3[0].msg);
      else if (JSON.stringify(a.pos) !== JSON.stringify(b.pos)) say('J', 'a branch that says its shape is "sph" lays its leaves elsewhere than one that says nothing, where the shape says nothing to a branch'); }
    RB.forEach(([rule, what, make, why]) => { const c = br(path.map(q => q.slice())); make(c); const g = plantOf(c); let F2;
      try { F2 = fresh().plantFaults(g); } catch (e) { say('J', what + ' throws in plantFaults instead of being refused'); return; }
      if (!F2.some(f => f.rule === rule && why.test(f.msg))) say('J', what + ' is not refused by the rule "' + rule + '"' + (F2.length ? ' (refused only as: ' + F2.map(f => f.msg).join('; ').slice(0, 140) + ')' : ''));
      else { const Q = fresh(); let mm = null; try { mm = Q.t3PlantMesh(g, {}, null); } catch (e) {} if (mm) say('J', what + ' is refused, and built anyway'); } }); }

  /* L: the three settings the second plant set brought (the owner's confirmed goal of 2026-12-08) */
  /* L1, how round a ball is: drawn ws round and hs from top to bottom, never finer than the finest the engine draws; a ball
     that says neither is the shape builder's own, and once a plant is built every other thing is drawn as before */
  { const ball = e => ({ kind: 'one_ball', category: 'flora', height: 0.3, leafTypes: [], parts: [Object.assign({ s: 'sph', r: 0.1, y: 0.1, c: '#3E7030' }, e)] });
    const W = fresh(), want = (ws, hs) => new W.THREE.SphereGeometry(0.1, ws, hs).toNonIndexed().attributes.position.count;
    const count = e => { const m = fresh().t3PlantMesh(ball(e), {}, null); return m ? m.geometry.attributes.position.count : -1; };
    if (count({ ws: 9, hs: 5 }) !== want(9, 5)) say('L', 'a ball that says ws 9 and hs 5 is not drawn 9 round and 5 from top to bottom (' + count({ ws: 9, hs: 5 }) + ' corners, where such a ball has ' + want(9, 5) + ')');
    if (count({ ws: 20, hs: 14 }) !== want(20, 14)) say('L', 'a ball as fine as the finest the engine draws (20 by 14) is not drawn so');
    if (count({ ws: 7 }) !== want(7, 6)) say('L', 'a ball that says only ws 7 is not drawn 7 round and, from top to bottom, as every ball is (6)');
    const Q = fresh(), two = { kind: 'two_balls', category: 'flora', height: 0.3, leafTypes: [], parts: [{ s: 'sph', r: 0.1, ws: 9, hs: 5, c: '#3E7030' }, { s: 'sph', r: 0.1, x: 0.3, c: '#3E7030' }] };
    const m2 = Q.t3PlantMesh(two, {}, null), n2 = m2 ? m2.geometry.attributes.position.count : -1;
    if (n2 !== want(9, 5) + want(8, 6)) say('L', 'a plant of a ball that says 9 by 5 and a ball of the same size that says nothing does not draw the second as every ball is (' + n2 + ' corners, where they have ' + (want(9, 5) + want(8, 6)) + ')');
    /* the very ball the plant asked for, handed to the shape builder afterwards as any other part: drawn as every ball is */
    const after = Q.B.t3BakeParts([two.parts[0]], h => h).pos.length / 3;
    if (after !== want(8, 6)) say('L', 'after a plant is built, the shape builder draws a ball that says ws and hs as the plant asked (' + after + ' corners), where outside a plant a ball is drawn as it always was'); }
  /* L2, holes: no leaf of a cloud with a hole has its middle inside the hole, and every leaf it keeps is exactly where the same
     cloud lays it with no hole, so a hole moves no other leaf; a hole is in the plant's frame, so it follows the cloud's place */
  { const W = fresh(), per = W.LEAFSHAPES.lobed_leaf_1.v.length;
    const cloud = o => Object.assign({ s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'canopy', r: 0.4, lsc: 0.12, count: 60, seed: 5, x: 0.2, y: 0.8, z: -0.1, c: '#7CB05A' }, o);
    const leaves = c => { const o = []; for (let i = 0; i < c.pos.length; i += per) o.push(c.pos.slice(i, i + per).map(v => v.toFixed(6)).join(',')); return o; };
    const mid = (c, i) => { const q = [0, 0, 0], n = per / 3; for (let j = i * per; j < (i + 1) * per; j += 3) for (let a = 0; a < 3; a++) q[a] += c.pos[j + a] / n; return q; };
    const H = [0.2 + 0.3, 0.8 + 0.1, -0.1, 0.25], whole = W.leafCloud(cloud(), W.PLANTVIEW.near), holed = W.leafCloud(cloud({ cutouts: [H] }), W.PLANTVIEW.near);
    const all = new Set(leaves(whole)), kept = leaves(holed);
    if (!(kept.length < leaves(whole).length)) say('L', 'a cloud with a hole of radius 0.25 inside its crown lays as many leaves as with none, so the hole leaves nothing out');
    if (!kept.every(k => all.has(k))) say('L', 'a leaf a cloud with a hole keeps is not where the same cloud lays it with no hole: leaving a leaf out moves the others');
    const Lw = whole.pos.length / per; let inHole = 0;
    for (let i = 0; i < Lw; i++) { const q = mid(whole, i), k = leaves({ pos: whole.pos.slice(i * per, (i + 1) * per) })[0], d = Math.hypot(q[0] + 0.2 - H[0], q[1] + 0.8 - H[1], q[2] - 0.1 - H[2]);
      if (d < H[3] * 0.92 - 0.06 && kept.includes(k)) inHole++; }   /* the corners' mean is within half a leaf (0.06) of the leaf's middle */
    if (inHole) say('L', inHole + ' leaf/leaves of a cloud with a hole keep their middle inside the hole');
    /* the cloud and its hole moved together by 0.3 leave out the same leaves of it; a hole read in the cloud's own frame would not */
    const moved = W.leafCloud(cloud({ x: 0.5, cutouts: [[H[0] + 0.3, H[1], H[2], H[3]]] }), W.PLANTVIEW.near);
    if (JSON.stringify(leaves(moved)) !== JSON.stringify(kept)) say('L', 'a cloud moved 0.3 with its hole does not leave out the same leaves of it, so a hole is not read in the plant\'s own frame'); }
  /* L3, a leaf keeping its own shading: each corner's k is its leaf's own k a little darkened low in the cloud, and a cloud that
     does not say so is laid exactly as before */
  { const W = fresh(), c = o => Object.assign({ s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'canopy', r: 0.4, lsc: 0.12, count: 30, seed: 2, c: '#7CB05A' }, o);
    const a = W.leafCloud(c(), W.PLANTVIEW.near), b = W.leafCloud(c({ preserveRelY: false }), W.PLANTVIEW.near), k = W.leafCloud(c({ preserveRelY: true }), W.PLANTVIEW.near);
    if (JSON.stringify(a) !== JSON.stringify(b)) say('L', 'a cloud that says preserveRelY false is not laid exactly as one that says nothing');
    if (JSON.stringify(a.pos) !== JSON.stringify(k.pos)) say('L', 'a cloud that keeps its leaves\' own shading lays its leaves elsewhere, where only their shading should change');
    const K = W.LEAFSHAPES.lobed_leaf_1.k, nv = K.length; let off = 0;
    for (let i = 0; i < k.k.length; i++) { const own = K[i % nv]; if (!(k.k[i] <= own + 1e-9 && k.k[i] >= own * 0.72 - 1e-9)) off++; }
    if (off) say('L', off + ' corner(s) of a cloud that keeps its leaves\' own shading are not their leaf\'s own k, from 0.72 of it to all of it'); }

  /* L4, one layer of a cone */
  { const W = fresh(), V = W.PLANTVIEW, per = W.LEAFSHAPES.lobed_leaf_1.v.length;
    const tier = o => Object.assign({ s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'tier', shape: 'cone', r: 0.6, h: 0.5, sx: 1, sz: 1, lsc: 0.16, count: 80, seed: 21, c: '#396D48', cb: '#20432B' }, o);
    const plantOf = c => ({ kind: 'one_layer', category: 'flora', height: 1, leafTypes: ['lobed_leaf_1'], parts: [c] });
    const F0 = W.plantFaults(plantOf(tier()));
    if (F0.length) say('L', 'a plant of one cone layer is refused: ' + F0[0].msg);
    else {
      const near = W.leafCloud(tier(), V.near), n = near.pos.length / per;
      if (n !== 80) say('L', 'a cone layer of 80 lays ' + n + ' leaves near, not its count');
      let out = 0; for (let i = 0; i < near.pos.length; i += 3) { const x = near.pos[i], y = near.pos[i + 1], z = near.pos[i + 2]; if (Math.abs(y) > 0.25 + 0.2 || Math.hypot(x, z) > 0.6 + 0.2) out++; }
      if (out) say('L', out + ' corner(s) of a cone layer 0.5 high and 0.6 wide lie outside its height or width and a leaf\'s length');
      const ys = []; for (let i = 0; i < near.pos.length; i += per) { let y = 0; for (let j = i + 1; j < i + per; j += 3) y += near.pos[j] / (per / 3); ys.push(y); }
      if (!(Math.max(...ys) > 0.1 && Math.min(...ys) < -0.1)) say('L', 'a cone layer\'s leaves do not reach from near its tip to near its rim');
      const tall = W.leafCloud(tier({ h: 1 }), V.near), span = c => { let a = Infinity, b = -Infinity; for (let i = 1; i < c.pos.length; i += 3) { a = Math.min(a, c.pos[i]); b = Math.max(b, c.pos[i]); } return b - a; };
      if (!(span(tall) > span(near) * 1.5)) say('L', 'a cone layer twice as high is not taller, so its height does not place its leaves');
      const far = W.leafCloud(tier(), V.far), cards = far.idx.length / 12, want = Math.round(80 * V.far.keep * 0.75);
      if (Math.abs(cards - want) > 3) say('L', 'far, a cone layer of 80 keeps ' + cards + ' leaves, not about ' + want + ' (the far share of its outer shell)');
      const nearK = W.leafCloud(tier(), Object.assign({}, V.far, { card: false, grow: 1 })), key = q => q.map(v => v.toFixed(6)).join(',');
      const leaf = c => { const o = []; for (let i = 0; i < c.pos.length; i += per) o.push(key(c.pos.slice(i, i + per))); return o; }, all = new Set(leaf(near));
      if (!leaf(nearK).every(k => all.has(k))) say('L', 'far, a leaf a cone layer keeps is not where it is near: leaving a leaf out moves the others');
    }
    [['h', 'a cone layer with no height', c => { delete c.h; }, /one layer of a cone with no height/], ['shape', 'a cone layer that says it is a ball', c => { c.shape = 'sph'; }, /a layer may say only "cone"/]].forEach(([rule, what, make, why]) => {
      const c = tier(); make(c); const F2 = fresh().plantFaults(plantOf(c));
      if (!F2.some(f => f.rule === rule && why.test(f.msg))) say('L', what + ' is not refused by the rule "' + rule + '"' + (F2.length ? ' (refused only as: ' + F2[0].msg + ')' : '')); }); }

  /* K: the dials */
  { const TREE = () => ({ kind: 'dial_tree', category: 'flora', height: 1.6, leafTypes: ['lobed_leaf_1'], parts: [
      { s: 'cyl', rt: 0.04, rb: 0.07, h: 1.0, y: 0.5, c: '#5A3E2B' },
      { s: 'cyl', r: 0.02, h: 0.5, x: 0.2, y: 0.9, rz: -1.0, c: '#5A3E2B' },
      { s: 'cone', r: 0.03, h: 0.2, y: 1.1, c: '#5A3E2B' },
      { s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'branch', pts: [[0.06, 0.03, 0], [0.3, 0.2, 0], [0.5, 0.25, 0.05]], r: 0.1, lsc: 0.1, count: 20, seed: 4, x: 0.05, y: 0.8, wood: 1, c: '#6DB852' },
      { s: 'leaf_fill', leaf: 'lobed_leaf_1', mode: 'canopy', r: 0.3, lsc: 0.12, count: 3, seed: 2, y: 1.3, c: '#7CB05A' }] });
    const T = TREE(); { const F0 = fresh().plantFaults(T); if (F0.length) say('K', 'the check\'s own tree with a marked branch is refused: ' + F0.map(f => f.msg).join('; ')); }
    const bytes = mm => { if (!mm) return null; const o = []; mm.traverse(n => { if (n.geometry) ['position', 'normal', 'color'].forEach(a => { if (n.geometry.attributes[a]) o.push(arr(n.geometry.attributes[a])); }); }); return JSON.stringify(o); };
    const deepFreeze = o => { Object.values(o).forEach(v => { if (v && typeof v === 'object') deepFreeze(v); }); return Object.freeze(o); };
    const plain = bytes(fresh().t3PlantMesh(TREE(), {}, null));
    /* locked: a world that says nothing, or anything but exactly true */
    [[[], 'a world that says nothing about the dials'], [['yes'], 'a world whose PLANTDIALS is "yes"'], [[1], 'a world whose PLANTDIALS is 1']].forEach(([args, who]) => {
      const W = fresh(...args), mm = W.t3PlantMesh(TREE(), {}, null, undefined, { leaves: 2, trunk: 1.5, branches: 2 });
      if (bytes(mm) !== plain) say('K', 'in ' + who + ', a plant asked for with its dials turned is not built as its file says: the dials are not locked');
      else if (!W.notes.some(n => /dials are locked/.test(n))) say('K', 'in ' + who + ', a dial asked for changes nothing and does not say the dials are locked'); });
    const O = fresh(true);
    /* open, a dial left alone changes nothing */
    if (bytes(O.t3PlantMesh(TREE(), {}, null, undefined, {})) !== plain) say('K', 'open, a plant with no dial turned is not built byte for byte as its file says');
    /* the file is never changed: a frozen file is dialed without a throw, and comes out the same */
    { const f = deepFreeze(TREE()), before = JSON.stringify(f); let mm = null;
      try { mm = O.t3PlantMesh(f, {}, null, undefined, { leaves: 2, trunk: 1.5, branches: 4 }); } catch (e) { say('K', 'turning the dials writes to the plant\'s file (' + String(e.message || e).slice(0, 60) + ')'); }
      if (JSON.stringify(f) !== before) say('K', 'turning the dials changed the plant\'s file');
      if (!mm) say('K', 'open, a tree with every dial turned inside its range builds nothing: ' + O.notes.slice(-1).join('')); }
    /* leaves: every cloud's count times the dial, at least one */
    { const L2 = O.plantDialed(TREE(), { leaves: 2 }), Lq = O.plantDialed(TREE(), { leaves: 0.25 });
      if (L2.parts[3].count !== 40 || L2.parts[4].count !== 6) say('K', 'the leaves dial at 2 makes clouds of 20 and 3 into ' + L2.parts[3].count + ' and ' + L2.parts[4].count + ', not 40 and 6');
      if (Lq.parts[3].count !== 5 || Lq.parts[4].count !== 1) say('K', 'the leaves dial at a quarter makes clouds of 20 and 3 into ' + Lq.parts[3].count + ' and ' + Lq.parts[4].count + ', not 5 and at least 1');
      const lm = leavesOf(O.t3PlantMesh(TREE(), {}, null, undefined, { leaves: 2 })), want = (40 + 6) * triOf(O, TREE().parts[3]);
      if (!lm || lm.geometry.attributes.position.count / 3 !== want) say('K', 'a plant built with the leaves dial at 2 does not have twice its leaves\' triangles');
      if (JSON.stringify(L2.parts.slice(0, 3)) !== JSON.stringify(TREE().parts.slice(0, 3))) say('K', 'the leaves dial changes the wood'); }
    /* trunk: every cylinder and cone, the trunk and the branches together */
    { const Tk = O.plantDialed(TREE(), { trunk: 1.5 }), t = TREE(), near = (a, b) => Math.abs(a - b) < 1e-9;
      if (!(near(Tk.parts[0].rt, 0.06) && near(Tk.parts[0].rb, 0.105))) say('K', 'the trunk dial at 1.5 does not make the trunk one and a half times as thick at both ends');
      if (!(near(Tk.parts[1].rt, 0.03) && near(Tk.parts[1].rb, 0.03))) say('K', 'the trunk dial at 1.5 does not make a branch that says only r one and a half times as thick');
      if (!near(Tk.parts[2].r, 0.045)) say('K', 'the trunk dial at 1.5 does not make a cone one and a half times as thick');
      if (Tk.parts.some((p, i) => p.h !== t.parts[i].h || p.y !== t.parts[i].y)) say('K', 'the trunk dial changes a part\'s height or place, not only how thick it is');
      if (JSON.stringify(Tk.parts.slice(3)) !== JSON.stringify(t.parts.slice(3))) say('K', 'the trunk dial changes the leaves'); }
    /* branches: copies of the marked branch, each with its wood, round the plant into the widest gaps */
    { const Bx = O.plantDialed(TREE(), { branches: 3 }), add = Bx.parts.slice(5);
      if (add.length !== 6) say('K', 'the branches dial at 3 adds ' + add.length + ' parts to a tree with one marked branch, not three branches of wood and leaves');
      else {
        const clouds = Bx.parts.filter(p => p.s === 'leaf_fill' && p.mode === 'branch');
        if (!clouds.every(c => Number.isInteger(c.wood) && Bx.parts[c.wood] && Bx.parts[c.wood].s === 'cyl')) say('K', 'a copied branch does not name its own wood');
        if (new Set(clouds.map(c => c.wood)).size !== clouds.length) say('K', 'two branches name the same wood: a copy did not bring its own');
        if (new Set(clouds.map(c => c.seed)).size !== clouds.length) say('K', 'two branches share a seed, so their leaves would match');
        const ang = clouds.map(c => { const t = c.pts[c.pts.length - 1], v = new O.THREE.Vector3(...t).applyEuler(new O.THREE.Euler(c.rx || 0, c.ry || 0, c.rz || 0, 'YXZ')); return Math.atan2((c.z || 0) + v.z, (c.x || 0) + v.x); }).sort((a, b) => a - b);
        const gaps = ang.map((a, i) => (i + 1 < ang.length ? ang[i + 1] : ang[0] + 2 * Math.PI) - a);
        if (Math.min(...gaps) < 1.4) say('K', 'four branches of one tree stand ' + (Math.min(...gaps) * 180 / Math.PI).toFixed(0) + '° apart at the closest, not spread round the trunk into its gaps');
        /* each copy's wood still meets its leaves: the foot of its path, where the source's did */
        const src = Bx.parts[3], foot = c => new O.THREE.Vector3(...c.pts[0]).applyEuler(new O.THREE.Euler(c.rx || 0, c.ry || 0, c.rz || 0, 'YXZ')).add(new O.THREE.Vector3(c.x || 0, c.y || 0, c.z || 0));
        const rel = c => { const w = Bx.parts[c.wood]; return foot(c).sub(new O.THREE.Vector3(w.x || 0, w.y || 0, w.z || 0)).length(); };
        if (clouds.some(c => Math.abs(rel(c) - rel(src)) > 1e-6)) say('K', 'a copied branch\'s leaves do not start where its wood is, as the branch it copies does');
        if (Bx.parts.slice(0, 5).some((p, i) => JSON.stringify(p) !== JSON.stringify(TREE().parts[i]))) say('K', 'the branches dial changes the plant\'s own parts');
        const l0 = leavesOf(O.t3PlantMesh(TREE(), {}, null)), l3 = leavesOf(O.t3PlantMesh(TREE(), {}, null, undefined, { branches: 3 }));
        if (!l3 || l3.geometry.attributes.position.count !== l0.geometry.attributes.position.count + 3 * 20 * triOf(O, src) * 3) say('K', 'a plant built with the branches dial at 3 does not have three more branches of leaves');
      }
      const none = TREE(); delete none.parts[3].wood;
      { let nb = null; try { nb = O.plantDialed(none, { branches: 4 }); } catch (e) { say('K', 'the branches dial throws on a plant that marks no branch (' + String(e.message || e).slice(0, 60) + ')'); }
        if (nb && nb.parts.length !== 5) say('K', 'a plant that marks no branch is given branches by the branches dial'); }
      if (bytes(O.t3PlantMesh(TREE(), {}, null, undefined, { branches: 2 })) !== bytes(fresh(true).t3PlantMesh(TREE(), {}, null, undefined, { branches: 2 }))) say('K', 'the same dials build another plant on another visit'); }
    /* over a ceiling, refused whole */
    { const big = TREE(); big.parts[4].count = 1500; const W = fresh(true), mm = W.t3PlantMesh(big, {}, null, undefined, { leaves: 2 });
      if (mm) say('K', 'a plant the leaves dial takes past the ceiling of leaves is built anyway');
      else if (!W.notes.some(n => /nothing is built/.test(n))) say('K', 'a plant the dials take past a ceiling builds nothing and does not say why'); }
    /* every dial out of its range, and a dial no one knows */
    [[{ leaves: 3 }, 'a leaves dial of 3'], [{ leaves: 0.2 }, 'a leaves dial of 0.2'], [{ trunk: 0.4 }, 'a trunk dial of 0.4'], [{ trunk: 1.6 }, 'a trunk dial of 1.6'],
     [{ branches: 5 }, 'a branches dial of 5'], [{ branches: 1.5 }, 'a branches dial of 1.5'], [{ branches: -1 }, 'a branches dial of -1'], [{ leaves: NaN }, 'a leaves dial that is not a number'],
     [{ leaves: '2' }, 'a leaves dial that is text'], [{ bark: 1 }, 'a dial no one knows'], [[1], 'dials that are a list'], ['big', 'dials that are text']].forEach(([d, what]) => {
      const W = fresh(true); let mm = null; try { mm = W.t3PlantMesh(TREE(), {}, null, undefined, d); } catch (e) { say('K', what + ' throws instead of being refused'); return; }
      if (mm) say('K', what + ' is built anyway');
      else if (!W.notes.some(n => /nothing is built/.test(n))) say('K', what + ' builds nothing and does not say why'); });
    /* the copies take the dials too, and are locked the same way */
    { const spots = [{ x: 0, y: 0, z: 0, ry: 0 }, { x: 3, y: 0, z: 1, ry: 1 }];
      const Wl = fresh(), cl = Wl.t3PlantCopies(TREE(), spots, {}, null, { leaves: 2 });
      if (!cl || !Wl.notes.some(n => /dials are locked/.test(n))) say('K', 'locked, copies of a plant asked for with its dials do not build as the file says and say so');
      const Wo = fresh(true), co = Wo.t3PlantCopies(TREE(), spots, {}, null, { leaves: 0.25 }), c0 = fresh(true).t3PlantCopies(TREE(), spots, {}, null);
      const leafTris = g => { let n = 0; if (g) g.traverse(o => { if (o.isInstancedMesh && o.material && o.material.side === Wo.THREE.DoubleSide) n += o.geometry.attributes.position.count; }); return n; };
      if (!co || !c0 || !(leafTris(co) < leafTris(c0))) say('K', 'open, copies of a plant built with the leaves dial at a quarter do not have fewer leaves'); }
    /* the wood mark */
    const RW = [
      ['key', 'a canopy that marks wood', p => { p.parts[4].wood = 0; }, /says wood, which only a branch cloud may say/],
      ['wood', 'a branch whose wood is a ball', p => { p.parts.push({ s: 'sph', r: 0.05, c: '#5A3E2B' }); p.parts[3].wood = 5; }, /wood is not the number of a cylinder or cone/],
      ['wood', 'a branch whose wood is a part the plant does not have', p => { p.parts[3].wood = 9; }, /wood is not the number/],
      ['wood', 'a branch whose wood is not a whole number', p => { p.parts[3].wood = 1.5; }, /wood is not the number/],
      ['wood', 'a branch whose wood is text', p => { p.parts[3].wood = '1'; }, /wood is not the number/],
      ['wood', 'a branch whose wood is its own leaves', p => { p.parts[3].wood = 3; }, /wood is not the number/],
      ['wood', 'a branch whose wood is a name every list has', p => { p.parts[3].wood = 'length'; }, /wood is not the number/]];
    RW.forEach(([rule, what, make, why]) => { const p = TREE(); make(p); let F2;
      try { F2 = fresh(true).plantFaults(p); } catch (e) { say('K', what + ' throws in plantFaults instead of being refused'); return; }
      if (!F2.some(f => f.rule === rule && why.test(f.msg))) say('K', what + ' is not refused by the rule "' + rule + '"' + (F2.length ? ' (refused only as: ' + F2.map(f => f.msg).join('; ').slice(0, 140) + ')' : ''));
      else { let mm = null; try { mm = fresh(true).t3PlantMesh(p, {}, null, undefined, { branches: 2 }); } catch (e) {} if (mm) say('K', what + ' is refused, and built anyway'); } }); }

  /* G: every rule refuses, names its fault, and nothing is built */
  const R = [
    ['shape', 'the plant is not an object', () => []],
    ['key', 'the plant says a key a plant file may not say', g => { g.notes = 'x'; }],
    ['kind', 'the kind is not a name', g => { g.kind = 'Big Tree!'; }],
    ['category', 'the category is not flora', g => { g.category = 'fauna'; }],
    ['height', 'the height is 0', g => { g.height = 0; }],
    ['leafTypes', 'leafTypes is not a list', g => { g.leafTypes = 'lobed_leaf_1'; }],
    ['leafTypes', 'leafTypes lists a leaf the engine does not hold', g => { g.leafTypes.push('fern_frond'); }],
    ['leafTypes', 'a part names a leaf leafTypes does not list', g => { g.leafTypes = ['lobed_leaf_1']; }],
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
    ['round', 'a ball drawn finer than the finest the engine draws', g => { g.parts[1].ws = 21; }],
    ['round', 'a ball of one piece from top to bottom', g => { g.parts[1].hs = 1; }],
    ['round', 'a ball of 9.5 pieces round', g => { g.parts[1].ws = 9.5; }],
    ['key', 'a cylinder that says how round it is', g => { g.parts[0].ws = 9; }],
    ['cutouts', 'a hole of three numbers', g => { g.parts[3].cutouts = [[0, 1, 0]]; }],
    ['cutouts', 'a hole of radius 0', g => { g.parts[3].cutouts = [[0, 1, 0, 0]]; }],
    ['cutouts', 'more holes than the ceiling', g => { g.parts[3].cutouts = Array.from({ length: 17 }, () => [0, 1, 0, 0.1]); }],
    ['cutouts', 'holes that are not a list', g => { g.parts[3].cutouts = 'here'; }],
    ['preserveRelY', 'preserveRelY that is neither true nor false', g => { g.parts[3].preserveRelY = 'yes'; }],
    ['key', 'a single leaf that says it has holes', g => { g.parts[2].cutouts = [[0, 1, 0, 0.1]]; }],
    ['tris', 'leaves past the ceiling of triangles', g => { g.parts[3].leaf = 'feathered_leaf_2'; g.parts[3].count = 1990; g.parts[4].count = 1990; g.parts[5].leaf = 'feathered_leaf_2'; g.parts[5].count = 1000; }]];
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

/* P: every plant file of the test garden builds; a folder that is missing or empty is red, since the test page grows nothing.
   Given the test page's list (kinds), it must name each file in the folder once and nothing else, or the page shows an empty
   place for a tree that is there, or asks for a file that is not */
function garden(dir, fresh, kinds) {
  const red = [], say = m => red.push('P  ' + m);
  let files; try { files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort(); } catch (e) { say('the test garden (' + path.relative(ROOT, dir) + ') cannot be read'); return { red, n: 0 }; }
  if (!files.length) say('the test garden (' + path.relative(ROOT, dir) + ') holds no plant file');
  files.forEach(f => { let a; try { a = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { say('test/garden/' + f + ' is not JSON a plant file can be read as'); return; }
    if (!a || a.kind + '.json' !== f) { say('test/garden/' + f + ' is not named for its kind (' + JSON.stringify(String(a && a.kind).slice(0, 40)) + ')'); return; }
    const W = fresh(), F = W.plantFaults(a);
    if (F.length) { say('test/garden/' + f + ' is refused: ' + F.slice(0, 2).map(x => x.msg).join('; ')); return; }
    if (!W.t3PlantMesh(a, {}, null) || !W.t3PlantMesh(a, {}, null, W.PLANTVIEW.far)) say('test/garden/' + f + ' builds nothing near or far: ' + W.notes.slice(0, 1).join('')); });
  if (kinds) {
    const have = new Set(files.map(f => f.slice(0, -5)));
    kinds.forEach((k, i) => { if (kinds.indexOf(k) !== i) say('the test page names ' + k + ' twice'); else if (!have.has(k)) say('the test page names ' + k + ', which the test garden does not hold'); });
    files.forEach(f => { if (!kinds.includes(f.slice(0, -5))) say('test/garden/' + f + ' is not on the test page\'s list of trees in their seasons (test/garden-lib.js)'); });
  }
  return { red, n: files.length };
}

/* P, the page's list: each tree's places are seasons, or "every" for a tree that has one look all year (an evergreen, the
   palm's from 2026-12-10), whose files stand across its row in the four places the seasons have, so it has at most four
   and is in no season besides, or one of its files would be drawn over another */
const PLACES = ['spring', 'summer', 'autumn', 'winter', 'every'];
function places(list) {
  const red = [], say = m => red.push('P  ' + m), byTree = {};
  list.forEach(g => { if (!PLACES.includes(g.season)) say('the test page puts ' + g.kind + ' in ' + JSON.stringify(String(g.season).slice(0, 20)) + ', which is neither a season nor "every"');
    (byTree[g.tree] = byTree[g.tree] || []).push(g); });
  Object.keys(byTree).forEach(t => { const ev = byTree[t].filter(g => g.season === 'every');
    if (!ev.length) return;
    if (ev.length < byTree[t].length) say('the test page has the ' + t + ' both in every season and in a season of its own, so one of its files would be drawn over another');
    if (ev.length > 4) say('the test page gives the evergreen ' + t + ' ' + ev.length + ' files, more than the four places in its row'); });
  return red;
}

function main() {
  const src = fs.readFileSync(path.join(ROOT, 'engine', 'engine3d.js'), 'utf8'), GL = require('./garden-lib.js').GARDEN;
  const red = check(src), G = red.length ? { red: [], n: 0 } : garden(path.join(ROOT, 'test', 'garden'), load(src), GL.map(g => g.kind));
  red.push(...G.red, ...places(GL));
  const bi = process.argv.indexOf('--base'), notes = [];
  if (bi > 0) {
    const ref = process.argv[bi + 1] || '';
    if (!/^[A-Za-z0-9_./^~-]+$/.test(ref) || ref.startsWith('-')) red.push('N  --base is given no reference this check can read');
    else {
      let baseSrc = null;
      try { baseSrc = require('child_process').execFileSync('git', ['show', ref + ':engine/engine3d.js'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); }
      catch (e) { red.push('N  the base ' + ref + ' cannot be read, so whether a leaf shape\'s name was changed or reused is not known'); }
      if (baseSrc !== null) {
        const r = namesAgainst(src, baseSrc); red.push(...r.red);
        if (r.none) notes.push('NOTE: the base ' + ref + ' holds no leaf shapes yet, so no name could have been changed or reused');
        else notes.push('NOTE: every leaf shape the base ' + ref + ' holds is still here under its name');
        r.changed.forEach(t => { const u = require('../scripts/leaf-uses.js').usesOf(t);
          notes.push('COUNT-ONLY: the leaf shape ' + t + ' has new numbers; ' + (u.length ? 'every plant that uses it: ' + u.join(', ') : 'no plant in this repository uses it')); });
      }
    }
  } else notes.push('NOTE: no --base given, so the leaf shapes\' names were not compared with a base');
  if (red.length) { red.forEach(r => console.log('FAIL ' + r)); console.log('\nTHE PLANT CHECK: ' + red.length + ' red.'); return 1; }
  const X = load(src)();
  notes.forEach(n => console.log(n));
  console.log('green: the test garden\'s ' + G.n + ' plant files each pass every rule and build, near and far, and the test page names each of them once and nothing else');
  console.log('green: the plant builder holds ' + Object.keys(X.LEAFSHAPES).length + ' leaf shapes, each named by its look and a number and keeping its facts (' + Object.keys(X.LEAFSHAPES).join(', ') + '), builds a plant of every kind of part the same on every visit, its primitives byte for byte as the shape builder and its leaves on both faces in the time of day, places a cloud\'s leaves by its own axes without changing their size, colours each leaf corner by its own k, refuses a file with any of 30 faults, building nothing; and far away draws each leaf as a card of four triangles, keeping every leaf that stays where it is near, and draws any number of copies of a plant in three draws; and lays a branch cloud\'s leaves along its own path from foot to tip, far away too.');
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
    ['a key a part may not say let through', () => plant('if(!PLANTKEYS[kind].includes(k)&&', 'if(false&&'), /says a key its kind may not say/],
    ['the count ceiling removed', () => plant('p.count>=1&&p.count<=PLANTMAX.count', 'p.count>=1'), /a cloud past the ceiling is not refused/],
    ['the triangle ceiling removed', () => plant('if(tris>PLANTMAX.tris)', 'if(false)'), /leaves past the ceiling of triangles is not refused/],
    ['a drape hung with more leaves a strand than its count gives', () => plant('per=Math.max(1,Math.round(Math.max(4,Math.round(p.count/S))*o.keep))', 'per=Math.max(1,Math.round(Math.max(5,Math.round(p.count/S))*o.keep))'), /a drape eight strands/],
    ['a leaf name looked up through what every object has', () => plant('if(!(typeof p.leaf==="string"&&Object.prototype.hasOwnProperty.call(LEAFSHAPES,p.leaf))){say("leaf",', 'if(!(typeof p.leaf==="string"&&(p.leaf in LEAFSHAPES))){say("leaf",'), /a leaf named after something every object has/],
    ['a plant\'s primitives built with their own material', () => plant('const m=t3MeshOf(prims,tag,at,round);', 'const m=t3MeshOf(prims,tag,at,round);m.material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});'), /another material than the shape builder's/],
    ['the leaf table left open to change', () => plant('Object.freeze(L);});return Object.freeze(t);}', 'Object.freeze(L);});return t;}'), /LEAFSHAPES is not frozen/],
    ['the heavy cherry bunch in the engine', () => plant('["v","n","k","i"].forEach(a=>Object.freeze(L[a]));', 'if(L.i.length>1000)L.i=L.i.concat(L.i);["v","n","k","i"].forEach(a=>Object.freeze(L[a]));'), /blossom_cluster_1 is 742 triangles, more than 400/],
    ['a leaf\'s numbers left open to change', () => plant('["v","n","k","i"].forEach(a=>Object.freeze(L[a]));', ''), /one of its lists of numbers is not frozen/],
    ['a leaf named after its plant', () => plant('\n  lobed_leaf_1:{', '\n  oak_leaf:{'), /is not named by its look and a number/],
    ['a look numbered with a gap', () => plant('\n  feathered_leaf_2:{', '\n  feathered_leaf_3:{'), /numbered 1, 3, not from 1 with no gap/],
    ['a leaf that does not say what it looks like', () => plant('lobed_leaf_1:{look:"a leaf with rounded lobes along both edges, four fifths as wide as it is long",', 'lobed_leaf_1:{'), /does not say what it looks like/],
    ['a leaf that does not say where it came from', () => plant('from:"the first plant set (December 2026), its leaf type 1 of 64",', ''), /does not say where it came from/],
    ['a leaf\'s normal left unturned', () => plant('.applyMatrix3(nm).normalize()', '.normalize()'), /normals are not its shape's normals turned with it/],
    ['the plant builder reading the page\'s window', () => plant('const PLANTHEX=', 'const PLANTW=window.innerWidth;const PLANTHEX='), /may only read THREE, T3, tc, t3Note, PARTKEYS, t3MeshOf, t3CornerMix and PLANTDIALS/],
    ['the innermost shell never left out', () => plant('if(o.inner||radF>=PLANTVIEW.innerBelow)put(', 'put('), /the innermost shell is not left out|lays as many leaves as with it/],
    ['a leaf left out moving the others', () => plant('uz*az*radF],fwd,[0,1,0],roll,ls,hr)', 'uz*az*radF],fwd,[0,1,0],(rnd()-0.5)*0.85,ls,hr)'), /leaving a leaf out moves the others/],
    ['far leaves drawn as the full leaf', () => plant('const L=o.card?leafCard(p.leaf,o.card):LEAFSHAPES[p.leaf]', 'const L=LEAFSHAPES[p.leaf]'), /every far leaf should be its card of four triangles/],
    ['a light bunch of flowers drawn as one sheet', () => plant('if(by==="parts")return leafParts(name);', ''), /blossom_cluster_1 is 4 triangles/],
    ['a light petal shaded without the dark hearts left out', () => plant('off=mean(P)-mean(big)', 'off=0.1'), /shaded [\d.]+ against/],
    ['a light petal too large', () => plant('r=Math.sqrt(p.A/', 'r=1.5*Math.sqrt(p.A/'), /times as much surface/],
    ['the far card wound backwards', () => plant('i:[0,5,1,1,5,2,2,5,4,2,4,3]', 'i:[0,1,5,1,2,5,2,4,5,2,3,4]'), /face away from their own normal/],
    ['far leaves grown too big', () => plant('far:Object.freeze({keep:0.6,grow:1.15,', 'far:Object.freeze({keep:0.6,grow:2.5,'), /more than a fifth apart/],
    ['a bed\'s few flowers thinned far', () => plant('if(p.count<=PLANTVIEW.few)o=', 'if(false)o='), /a cloud of 12 flowers does not keep all 12/],
    ['every copy drawn near', () => plant('<PLANTVIEW.farFrom,im=', '<Infinity,im='), /should be near and the three beyond far/],
    ['a branch\'s leaves laid round the middle instead of along its path', () => plant('c=[A[0]+(B[0]-A[0])*lt+rd[0]*off,A[1]+(B[1]-A[1])*lt+rd[1]*off-dr*0.3*off,A[2]+(B[2]-A[2])*lt+rd[2]*off]', 'c=[rd[0]*off,rd[1]*off-dr*0.3*off,rd[2]*off]'), /its leaves do not follow the branch|does not cover its path|the path does not place them/],
    ['a far branch keeping only the leaves near its foot', () => plant('if(o.keep>=1||Math.floor((q+1)*o.keep)>Math.floor(q*o.keep))put(c,', 'if(q<Math.round(all*o.keep))put(c,'), /bare at one end/],
    ['a far branch drawing new numbers for the leaves it keeps', () => plant('const P=p.pts,cum=[0],dr=p.droop===undefined?0.45:p.droop,all=p.count;', 'const P=p.pts,cum=[0],dr=p.droop===undefined?0.45:p.droop,all=Math.max(1,Math.round(p.count*o.keep));'), /a leaf a branch keeps is not where it is near/],
    ['a branch\'s path ceiling removed', () => plant('P.length>=2&&P.length<=PLANTMAX.pts&&P.every(pt)', 'P.length>=2&&P.every(pt)'), /a branch of 33 points is not refused/],
    ['pts let through on a cloud round a ball', () => plant('else ["pts","droop","wood"].forEach(k=>{if(p[k]!==undefined)say(', 'else ["droop"].forEach(k=>{if(p[k]!==undefined)say('), /a canopy that says pts is not refused/],
    ['the copies culled', () => plant('im.count=0;im.frustumCulled=false;', 'im.count=0;im.frustumCulled=true;'), /can be culled/],
    ['a bed\'s few flowers thinned far by leaving their inner shell out', () => plant('o=Object.assign({},o,{keep:1,grow:1,inner:true})', 'o=Object.assign({},o,{keep:1,grow:1})'), /a cloud of 12 flowers does not keep all 12/],
    ['a mesh for each copy', () => plant('const M={prim:make(near,"primitives")', 'spots.slice(1).forEach(()=>g.add(new THREE.Mesh(near.geometry,near.material)));const M={prim:make(near,"primitives")'), /a copy costs a draw call|meshes, where they should be three/],
    ['a copy stood at the wrong spot', () => plant('compose(new THREE.Vector3(s.x,0,s.z)', 'compose(new THREE.Vector3(s.z,0,s.x)'), /not at its spot 3, 1/],
    ['a spot past the ceiling let through', () => plant('Math.abs(v)<=PLANTMAX.reach', 'true'), /a spot past the ceiling is built anyway/],
    ['the dials never locked', () => plant('function plantDialsOn(){return typeof PLANTDIALS!=="undefined"&&PLANTDIALS===true;}', 'function plantDialsOn(){return true;}'), /dials are not locked/],
    ['the dials opened by anything that is not false', () => plant('&&PLANTDIALS===true;}', '&&!!PLANTDIALS;}'), /PLANTDIALS is "yes".*dials are not locked/],
    ['the dials locked without a word', () => plant('t3Note(who,"the plant dials are locked', '(()=>{})(who,"the plant dials are'), /does not say the dials are locked/],
    ['a cloud dialed down to no leaves', () => plant('Math.max(1,Math.round(p.count*lv))', 'Math.floor(p.count*lv)'), /not 5 and at least 1/],
    ['the trunk dial thickening only a cylinder\'s top', () => plant('p.rb=(p.rb!==undefined?p.rb:(p.r||0.1))*tk;', ''), /one and a half times as thick at both ends/],
    ['the trunk dial passing the cones by', () => plant('else if(p.s==="cone")p.r=(p.r||0.1)*tk;', ''), /cone one and a half times as thick/],
    ['a copied branch sharing its source\'s wood', () => plant('cloud.wood=b.parts.length-1;', 'cloud.wood=src.wood;'), /name the same wood/],
    ['a copied branch keeping its source\'s seed', () => plant('cloud.seed=(((src', 'cloud.seed0=(((src'), /share a seed/],
    ['a copied branch moved round and not turned', () => plant('q.ry=(q.ry||0)+turn;', ''), /do not start where its wood is|not spread round the trunk/],
    ['copied branches bunched beside the first', () => plant('want=wrap(from0+gap/2)', 'want=wrap(srt[0]+0.3)'), /not spread round the trunk/],
    ['a branch with no wood copied anyway', () => plant('p.mode==="branch"&&p.wood!==undefined);', 'p.mode==="branch");'), /marks no branch/],
    ['a dial past its top let through', () => plant('&&v>=lo&&v<=hi&&', '&&v>=lo&&'), /a leaves dial of 3 is built anyway/],
    ['a dial no one knows let through', () => plant('F.push("there is no dial called "', '(()=>{})("there is no dial called "'), /a dial no one knows is built anyway/],
    ['the copies passing the dials by', () => plant('a=plantWithDials(a,d,"plant copies "', 'void plantWithDials(a,d,"plant copies "'), /copies of a plant built with the leaves dial at a quarter/],
    ['a canopy let mark wood', () => plant('["pts","droop","wood"].forEach', '["pts","droop"].forEach'), /a canopy that marks wood is not refused/],
    ['a wood mark on a ball let through', () => plant('&&(w.s==="cyl"||w.s==="cone")', ''), /a branch whose wood is a ball is not refused/],
    ['how round a ball is never handed to the shape builder', () => plant('const m=t3MeshOf(prims,tag,at,round);', 'const m=t3MeshOf(prims,tag,at);'), /a ball that says ws 9 and hs 5 is not drawn/],
    ['a ball drawn as the plant asked everywhere after', () => plant('finally{T3ROUND=was;}', 'finally{}'), /after a plant is built, the shape builder draws a ball that says ws and hs/],
    ['the finest ball let past', () => plant('ws:Object.freeze([3,20])', 'ws:Object.freeze([3,40])'), /a ball drawn finer than the finest the engine draws is not refused/],
    ['the holes never looked at', () => plant('if(holes&&inHole(c,fwd,ls))return;', ''), /lays as many leaves as with none/],
    ['a hole read in the cloud\'s own frame', () => plant('holes&&new THREE.Matrix4().compose(new THREE.Vector3(p.x||0,p.y||0,p.z||0)', 'holes&&new THREE.Matrix4().compose(new THREE.Vector3(0,0,0)'), /a hole is not read in the plant's own frame|the hole leaves nothing out/],
    ['a leaf left out of a hole drawn from the dice afresh', () => plant('const put=(c,fwd,up,roll,ls,hr)=>{if(holes&&inHole(c,fwd,ls))return;', 'const put=(c,fwd,up,roll,ls,hr)=>{if(holes&&inHole(c,fwd,ls)){rnd();return;}'), /leaving a leaf out moves the others/],
    ['a leaf\'s own shading never kept', () => plant('keepY?K[i]*(0.72+0.28*hr):', 'false?K[i]*(0.72+0.28*hr):'), /are not their leaf's own k/],
    ['a branch let say a cone', () => plant('if(p.shape!==undefined&&p.shape!=="sph")say(', 'if(false)say('), /a branch that says its shape is a cone is not refused/],
    ['a cone layer laid flat whatever its height', () => plant('py=h*(0.5-u)', 'py=0.5-u'), /twice as high is not taller|outside its height/],
    ['a cone layer keeping its inner shell far', () => plant('&&(o.inner||!isInner))put([px,py,pz]', ')put([px,py,pz]'), /far, a cone layer of 80 keeps/],
    ['a cone layer with no height let through', () => plant('if(!(typeof p.h==="number"&&p.h>0))say("h"', 'if(false)say("h"'), /a cone layer with no height is not refused/],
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
  /* P: a garden file planted with a fault, misnamed, or the garden emptied, each in a folder outside the repository */
  { const os = require('os'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'garden-')), fresh = load(src);
    const one = fs.readdirSync(path.join(ROOT, 'test', 'garden')).filter(f => f.endsWith('.json'))[0];
    const good = one ? JSON.parse(fs.readFileSync(path.join(ROOT, 'test', 'garden', one), 'utf8')) : null;
    const G = [['a garden file with a ball drawn finer than the engine draws', d => { const a = JSON.parse(JSON.stringify(good)); a.parts.push({ s: 'sph', r: 0.1, ws: 30 }); fs.writeFileSync(path.join(d, a.kind + '.json'), JSON.stringify(a)); }, /is refused: part \d+'s ws is not a whole number/],
      ['a garden file not named for its kind', d => { fs.writeFileSync(path.join(d, 'other.json'), JSON.stringify(good)); }, /is not named for its kind/],
      ['an empty garden', () => {}, /holds no plant file/],
      ['the test page naming a tree the garden does not hold', d => { fs.writeFileSync(path.join(d, good.kind + '.json'), JSON.stringify(good)); }, /the test page names no_such_tree, which the test garden does not hold/, () => [good.kind, 'no_such_tree']],
      ['a garden file the test page does not name', d => { fs.writeFileSync(path.join(d, good.kind + '.json'), JSON.stringify(good)); }, /is not on the test page's list/, () => []]];
    G.forEach(([name, make, want, kinds], i) => { n++; const d = path.join(tmp, 'g' + i); fs.mkdirSync(d); if (good) make(d); const r = garden(d, fresh, kinds && good ? kinds() : undefined).red;
      if (!good || !r.some(x => want.test(x))) { console.log('FAIL the plant "' + name + '" is not red in its own sentence' + (r.length ? ' (it printed: ' + r[0].slice(0, 200) + ')' : ' (the check stayed green)')); bad++; }
      else console.log('red, as it should be: ' + name); });
    fs.rmSync(tmp, { recursive: true, force: true }); }
  /* P, the page's list: a place that is no season, an evergreen also in a season, and an evergreen with five files */
  { const e = (tree, season, kind) => ({ tree, season, kind }), ok = [e('oak', 'spring', 'a'), e('palm', 'every', 'b'), e('palm', 'every', 'c')];
    [['a tree put in a place that is neither a season nor every', ok.concat([e('oak', 'monsoon', 'd')]), /puts d in "monsoon", which is neither a season nor "every"/],
     ['an evergreen tree also put in a season of its own', ok.concat([e('palm', 'winter', 'd')]), /has the palm both in every season and in a season of its own/],
     ['an evergreen tree with more files than its row has places', ok.concat(['d', 'f', 'g'].map(k => e('palm', 'every', k))), /gives the evergreen palm 5 files, more than the four places/]].forEach(([name, list, want]) => {
      n++; const r = places(list);
      if (!r.some(x => want.test(x))) { console.log('FAIL the plant "' + name + '" is not red in its own sentence' + (r.length ? ' (it printed: ' + r[0].slice(0, 200) + ')' : ' (the check stayed green)')); bad++; }
      else console.log('red, as it should be: ' + name); });
    if (places(ok).length) { console.log('FAIL a good list of places is red: ' + places(ok)[0]); bad++; } }
  /* N, against a base: the engine as it is stands for the base, and a change renames one of its shapes */
  { n++; const renamed = plant('\n  round_petal_1:{', '\n  round_petal_2:{'), r = namesAgainst(renamed, src);
    if (!r.red.some(x => /round_petal_1, which the base holds, is gone/.test(x))) { console.log('FAIL the plant "a leaf shape renamed between the base and the change" is not red in its own sentence'); bad++; }
    else console.log('red, as it should be: a leaf shape renamed between the base and the change');
    n++; const edited = plant('lobed_leaf_1:{look:', 'lobed_leaf_1:{look:').replace(/(\n  lobed_leaf_1:\{[^\n]*?v:\[)-?[.0-9]+/, '$10.0001'), r2 = namesAgainst(edited, src);
    if (r2.red.length || !(r2.changed.length === 1 && r2.changed[0] === 'lobed_leaf_1')) { console.log('FAIL the plant "a leaf shape\'s numbers edited" is not listed as changed, alone and without a red'); bad++; }
    else console.log('listed, as it should be: a leaf shape\'s numbers edited, under its own name');
    const same = namesAgainst(src, src); if (same.red.length || same.changed.length) { console.log('FAIL the engine against itself is not the same names and numbers'); bad++; } }
  const clean = check(src);
  if (clean.length) { console.log('FAIL the engine as it is, with nothing planted, is red: ' + clean[0]); bad++; }
  console.log(bad ? '\nTHE PLANT CHECK\'S SELF-TEST: ' + bad + ' red.' : '\nTHE PLANT CHECK\'S SELF-TEST: all ' + n + ' planted faults red, each in its own sentence, and the engine as it is green.');
  return bad ? 1 : 0;
}

if (require.main === module) process.exit(process.argv.includes('--selftest') ? selftest() : main());
module.exports = { check, cutPlants, load, namesAgainst, LEAFNAME };
