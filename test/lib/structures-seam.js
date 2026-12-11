/* STRUCTURES STOOD IN A WORLD — the check (engine/engine.js, grep "STRUCTURES STOOD IN A WORLD").
   SKELETON (AGENTS.md §5¼): the session wrote the sentences below; a builder fills in the check, plants each fault in a copy
   outside the repository, and quotes what it printed. Every sentence must be seen RED on its plant before it is trusted.
   Runs in plain node, no browser: `node test/lib/structures-seam.js` (the seam's code is cut out of engine/engine.js and the
   shape library out of engine/shapes.js, as test/lib/outlines.js cuts the outlines' code).

   1 · THE RULES, EACH ON ITS OWN PLANT. structFaults is handed one bad declaration per rule (shape, key, world, name, grid,
       turn, set, bounds, floor — each of its three ways —, front, overlap, letter, shut) and must name that rule and no other;
       a good declaration of the porch, the arcade and the canopy on one plain floor must name nothing.
   2 · ONLY THE POST OR PIER SHUTS. On a plain floor, each of the five structures at each of the four turns: every tile it shuts
       is a tile a floor part's footprint overlaps within BODYR of its centre, and no other tile is shut; a part at or over KNEE
       (a roof, a ledge, a beam, a lantern) shuts nothing. The canopy shuts exactly the tiles its four posts stand near.
   3 · A WALKWAY STAYS A WALKWAY. The arcade at "walkway", placed on a whole tile and on a half tile, leaves at least one line of
       tiles open from its front to its back; the check prints how many, COUNT-ONLY. A planted arcade whose piers shut every line
       is red with rule "shut".
   4 · THE TOPS ARE KEPT. Every part of every structure that says `top:1` is in its STRUCT entry's `tops` after placing, in
       world tiles, at the place and turn it was stood with; a planted copy that drops one is red.
   5 · TURNED THE RIGHT WAY. At turn 0 the porch's front faces +y; at 1, -x; at 2, -y; at 3, +x (read from its parts: the open
       arch is on the front). The footprint of a structure with span [w,d] is w across and d deep at turns 0 and 2, and d across
       and w deep at 1 and 3.
   6 · CLOSED BY DEFAULT, OFF BY DEFAULT. A declaration with one fault stamps no tile of any world. A pack with no STRUCTURES
       stamps nothing, lays no STRUCTG, and its rows, grid and SOLID set are the same, byte for byte, as on the engine it
       replaced (origin/main, or --base <ref>).
   7 · DRAWN AS FLOOR. A tile carrying STRUCTG draws as plain floor in the top camera, the front camera, the iso camera and the
       map (the browser half, in test/engine.smoke.js, grep `structures:`): the same pixels as the same tile with ".".
   8 · THE LIBRARY LOADS. A shell whose pack declares STRUCTURES loads the shape library with the 3D camera off, and a shell
       whose pack declares none loads exactly the scripts it loaded before (engine/boot.js).

   HOW EACH IS ASKED (the builder's, 2026-12-11).
   · Everything in 1 to 6 and 8 is plain node. The seam is CUT from engine/engine.js, from `const OUTLINEG=` (the outlines
     whose buildings a structure at "front" stands against, and the places a person is stood on, come with it) to the line
     that starts building the worlds; it is run with the globals it reads handed in, and nothing else. The rule's own numbers
     (BODYR, KNEE, STEPH) are read from the cut engine, never written here. The shape library is engine/shapes.js, read as it
     ships.
   · 2, 4 and 5 measure each part as it is DRAWN, not as the seam reasons about it: every placed part is baked alone through
     the engine's own shape builder (test/lib/parts.js, on vendor/three.min.js) and its corners read. So "a part stands on
     the floor" is the baked part's lowest corner under KNEE (and its top over STEPH, under which it is walked on, as paving
     is); "a tile is shut" is held to the baked part's outline seen from above. A round part's footprint is, by the seam's
     rule, the square round its circle, so a tile may be shut up to (√2 − 1) of the part's radius farther out than its baked
     ring reaches; that, and nothing more, is allowed.
   · 7 is the browser half (module.exports, called by test/engine.smoke.js): an arcade is planted on a page of its own, never
     in any pack's content, on plain floor where it cuts nobody off; its shut tiles are drawn in each flat camera and the map
     and the same tiles drawn again with "." in their place, every pixel of the tile and of the tile under it compared; the
     person may not step onto a shut tile and walks through its open arch from its front to its back; the 3D camera stands
     nothing on a shut tile (the structure itself is slice 1b's). And a declaration with a fault, on a page of its own, stands
     nothing and says so at boot.
   Run:  node test/lib/structures-seam.js                 this tree, held to origin/main for 6 and 8
         node test/lib/structures-seam.js --base <ref>    … to another commit
         node test/lib/structures-seam.js --engine <dir>  the engine in <dir> (its engine/engine.js, engine/shapes.js and
                                                          engine/boot.js) in place of this tree's: how a check is shown red
                                                          on a copy with a fault planted in it, outside the repository */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const parts = require('./parts.js');
const ROOT = parts.ROOT;

/* ---- the seam, cut out of an engine ---- */
const SEAM_FROM = 'const OUTLINEG=', SEAM_TO = 'Object.keys(WORLD_DEFS).forEach(id=>{';
const NAMES = ['structFaults', 'structParts', 'structShut', 'structFoot', 'structPartFoot', 'flatG', 'STRUCT', 'STRUCTAT', 'STRUCTBAD',
  'STRUCTG', 'STRUCTKEYS', 'BODYR', 'KNEE', 'STEPH', 'stAt', 'OUTL', 'OUTLINEG', 'outlineFaults', 'outlinePlaces'];
function cutSeam(src, label) {
  const a = src.indexOf(SEAM_FROM), b = a < 0 ? -1 : src.indexOf(SEAM_TO, a);
  if (a < 0 || b < 0) throw new Error(label + ' has no ' + JSON.stringify(SEAM_FROM) + ' … ' + JSON.stringify(SEAM_TO) + ', so the seam cannot be cut out of it');
  return src.slice(a, b);
}
/* run the seam as boot runs it: `g` the globals it reads (WORLD_DEFS is changed in place, as at boot) */
function runSeam(code, label, g) {
  const keys = ['WORLD_DEFS', 'SOLID', 'SHAPES', 'mqwarn', 'PL', 'PORTALS', 'TRV', 'OUTLINES', 'STRUCTURES'];
  const body = code + '\n;return {' + NAMES.map(n => n + ':typeof ' + n + '!=="undefined"?' + n + ':undefined').join(',') + '};';
  let f;
  try { f = new Function(...keys, body); } catch (e) { throw new Error('the seam cut from ' + label + ' is not code that runs: ' + e.message); }
  return f(...keys.map(k => g[k]));
}
const loadShapes = (src, label) => { try { return new Function(src + '\n;return SHAPES;')(); } catch (e) { throw new Error(label + ' did not load on its own: ' + e.message); } };

/* ---- geometry the check does for itself ---- */
function hull(P) {
  const Q = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  Q.forEach(q => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-12) lo.pop(); lo.push(q); });
  Q.reverse().forEach(q => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-12) up.pop(); up.push(q); });
  const H = lo.slice(0, -1).concat(up.slice(0, -1));
  return H.length ? H : [Q[0]];
}
/* how far (x,y) is from an outline seen from above: nought inside it */
function distTo(H, x, y) {
  const n = H.length;
  if (n > 2) { let inside = true; for (let i = 0; i < n; i++) { const a = H[i], b = H[(i + 1) % n]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) { inside = false; break; } } if (inside) return 0; }
  let d = Infinity;
  for (let i = 0; i < n; i++) { const a = H[i], b = H[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy,
    t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0; d = Math.min(d, Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y)); }
  return d;
}
const plain = (W, H) => Array.from({ length: H }, () => '.'.repeat(W));
const key = t => t[0] + ',' + t[1];
const PLACE = (x, y, why) => ({ world: 't', x, y, why: why || 'a planted spawn' });

/* ═══ 1 · THE RULES, EACH ON ITS OWN PLANT ═══
   One world, `t`, 30 by 20 of plain floor, with a building from an outline across its top (y 0 to 4, x 2 to 28) for a structure
   at "front" to stand against, a "#" at (20,15) and a person stood at (1,18). The porch at (6,5) faces down the rows with its
   back edge 0.15 inside the building's wall; the arcade at (10.5,7.5) is on a half tile, where its middle arch is open; the
   canopy at (15,10) on whole tiles. */
const BLD = { pts: [[2, 0], [28, 0], [28, 4], [2, 4]], wall: '#B5653A', cap: '#6B3A26', h: 2 };
const GOOD = [{ shape: 'porch', x: 6, y: 5, turn: 0 }, { shape: 'arcade', x: 10.5, y: 7.5, turn: 0 }, { shape: 'canopy', x: 15, y: 10, turn: 0 }];
const PLACES = [PLACE(1, 18)];
const g1 = (e, k, v) => Object.assign({}, e, { [k]: v });
/* a library a plant may hand in place of the real one: the real shapes, and one planted shape over them */
const libWith = (lib, name, fn, span, at, settings) => { const f = Object.assign(fn, { span, at }); if (settings) f.settings = settings; return Object.assign({}, lib, { [name]: f }); };
/* [the rule that must be named, what is wrong, the declaration, {defs, places, lib} when not the usual] */
function reds(lib) {
  const P = GOOD[0], A = GOOD[1], Cn = GOOD[2];
  /* a post at the very edge of a footprint, whose centre-tile is outside the footprint: it shuts a tile nobody stands it on */
  const edgePost = libWith(lib, 'edgePost', () => [{ s: 'box', x: 0, y: 0.5, z: 0.25, w: 0.1, h: 1, d: 0.12, c: '#888888', part: 'post' }], [1, 0.6], 'ground');
  /* a porch that refuses a side it does not know (the real one takes any and keeps 1): the "throws" branch of the rule */
  const fussy = libWith(lib, 'porch', o => { if (o && o.side !== undefined && o.side !== 1 && o.side !== -1) throw new Error('a porch is open on the side 1 or -1'); return lib.porch(o); }, lib.porch.span, lib.porch.at, lib.porch.settings);
  /* an arcade whose piers are each three times as wide: every arch shut, at the half tile where the real one leaves one open */
  const fat = libWith(lib, 'arcade', () => lib.arcade().map(q => q.part === 'pier' || q.part === 'plinth' ? Object.assign({}, q, { w: q.w * 3 }) : q), lib.arcade.span, lib.arcade.at);
  return [
    ['shape', 'STRUCTURES is a list', [P]],
    ['shape', 'STRUCTURES is a word', 'porch'],
    ['shape', 'a world\'s structures are one structure, not a list', { t: P }],
    ['shape', 'a structure is a word', { t: ['porch'] }],
    ['shape', 'a structure is a list', { t: [[6, 5]] }],
    ['key', 'a structure says a key it does not have', { t: [g1(P, 'side', -1)] }],
    ['key', 'a structure says its height', { t: [g1(Cn, 'h', 3)] }],
    ['world', 'a world the pack does not lay', { nowhere: [P] }],
    ['world', 'a world whose name every object answers to', { constructor: [P] }],
    ['name', 'a shape there is not', { t: [g1(P, 'shape', 'fountain')] }],
    ['name', 'a shape of the library that is no structure (it says no span)', { t: [g1(P, 'shape', 'bench')] }],
    ['name', 'a shape whose name every object answers to', { t: [g1(P, 'shape', 'constructor')] }],
    ['name', 'a shape named by a number', { t: [g1(P, 'shape', 7)] }],
    ['name', 'no shape at all', { t: [{ x: 6, y: 5, turn: 0 }] }],
    ['grid', 'a middle off the half tiles', { t: [g1(Cn, 'x', 15.3)] }],
    ['grid', 'a middle in words', { t: [g1(Cn, 'y', '10')] }],
    ['grid', 'a middle without end', { t: [g1(Cn, 'x', Infinity)] }],
    ['grid', 'a middle that is not a number', { t: [g1(Cn, 'y', NaN)] }],
    ['grid', 'no middle across', { t: [{ shape: 'canopy', y: 10, turn: 0 }] }],
    ['turn', 'four quarter turns', { t: [g1(Cn, 'turn', 4)] }],
    ['turn', 'half a quarter turn', { t: [g1(Cn, 'turn', 0.5)] }],
    ['turn', 'a turn in words', { t: [g1(Cn, 'turn', '1')] }],
    ['turn', 'no turn', { t: [{ shape: 'canopy', x: 15, y: 10 }] }],
    ['turn', 'a turn backwards', { t: [g1(Cn, 'turn', -1)] }],
    ['set', 'settings that are a word', { t: [g1(P, 'set', 'east')] }],
    ['set', 'settings that are a list', { t: [g1(P, 'set', [-1])] }],
    ['set', 'a setting the porch does not list', { t: [g1(P, 'set', { colour: '#FFFFFF' })] }],
    ['set', 'a setting on the arcade, which lists none', { t: [g1(A, 'set', { name: 'Arcos' })] }],
    ['set', 'a setting the shape refuses (it throws)', { t: [g1(P, 'set', { side: 2 })] }, { lib: fussy }],
    ['bounds', 'a canopy over the west edge', { t: [g1(Cn, 'x', 1)] }],
    ['bounds', 'a canopy over the south edge', { t: [g1(Cn, 'y', 18.5)] }],
    ['bounds', 'an arcade turned across the east edge', { t: [{ shape: 'arcade', x: 29.5, y: 10, turn: 2 }] }],
    ['floor', 'a canopy on a "#"', { t: [{ shape: 'canopy', x: 20, y: 15, turn: 0 }] }],
    ['floor', 'a canopy over a building from an outline', { t: [{ shape: 'canopy', x: 22, y: 5, turn: 0 }] }],
    ['floor', 'a canopy over the place a person is stood', { t: [{ shape: 'canopy', x: 15, y: 10, turn: 0 }] }, { places: [PLACE(14, 9, 'a planted door\'s landing')] }],
    ['front', 'a porch a step out from the building', { t: [g1(P, 'y', 6)] }],
    ['front', 'a porch turned with its back to the street', { t: [g1(P, 'turn', 2)] }],
    ['front', 'a porch on open ground with no building anywhere', { t: [{ shape: 'porch', x: 6, y: 12, turn: 0 }] }],
    ['front', 'a pergola a tile out from the building', { t: [{ shape: 'pergola', x: 12, y: 6, turn: 0 }] }],
    ['overlap', 'two canopies over one patch', { t: [Cn, g1(Cn, 'x', 17)] }],
    ['overlap', 'an arcade under a canopy', { t: [Cn, { shape: 'arcade', x: 15.5, y: 10.5, turn: 0 }] }],
    ['letter', 'a world that lays the letter itself', { t: [Cn] }, { defs: 'letter' }],
    ['shut', 'a post at the edge shuts the place a person is stood, which is not under it', { t: [{ shape: 'edgePost', x: 5.5, y: 10, turn: 0 }] }, { lib: edgePost, places: [PLACE(5, 10)] }],
    ['shut', 'the arcade on a whole tile across and a half tile deep: its four piers shut all four ways through', { t: [{ shape: 'arcade', x: 10, y: 7.5, turn: 0 }] }],
    ['shut', 'a planted arcade, its piers three times as wide, on the half tile', { t: [A] }, { lib: fat }],
  ];
}
/* the world of 1, as the outlines stamp it, and the outlines that stand */
function world1(E0, withLetter) {
  const rows = plain(30, 20); rows[15] = rows[15].slice(0, 20) + '#' + rows[15].slice(21);
  if (withLetter) rows[19] = rows[19].slice(0, 29) + E0.STRUCTG;
  const defs = { t: rows }, S = new Set(['#']);
  const E = runSeam(E0.code, E0.label, { WORLD_DEFS: defs, SOLID: S, SHAPES: E0.lib, mqwarn: () => {}, PL: {}, OUTLINES: { t: [BLD] } });
  return { defs, outl: E.OUTL };
}

/* ═══ the node half ═══ */
function nodeCheck(argv) {
  const arg = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  const base = arg('--base') || 'origin/main', engDir = arg('--engine');
  const F = [], said = [];
  const treeRead = f => fs.readFileSync(path.join(engDir ? path.resolve(engDir) : ROOT, f), 'utf8');
  const baseRead = f => execFileSync('git', ['-C', ROOT, 'show', base + ':' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
  const label = engDir ? 'the engine in ' + engDir : 'this tree';
  let E0, B;
  try {
    const lib = loadShapes(treeRead('engine/shapes.js'), label + '\'s engine/shapes.js');
    E0 = { code: cutSeam(treeRead('engine/engine.js'), label + '\'s engine/engine.js'), label, lib };
    E0.E = runSeam(E0.code, label, { WORLD_DEFS: {}, SOLID: new Set(), SHAPES: lib, mqwarn: () => {}, PL: {} });
    Object.assign(E0, { STRUCTG: E0.E.STRUCTG });
    B = parts.loadBuilder(treeRead('engine/engine3d.js'), label + '\'s engine/engine3d.js').fresh();
  } catch (e) { console.log('FAIL: ' + e.message); return 1; }
  const E = E0.E, lib = E0.lib;
  const need = ['structFaults', 'structParts', 'structShut', 'structFoot', 'structPartFoot'].filter(n => typeof E[n] !== 'function');
  if (need.length) { console.log('FAIL: ' + label + ' has no ' + need.join(', ') + ', so no structure can be stood or checked'); return 1; }
  ['BODYR', 'KNEE', 'STEPH'].forEach(n => { if (typeof E[n] !== 'number' || !isFinite(E[n]) || E[n] < 0) F.push(label + '\'s ' + n + ' is ' + E[n] + ', and the rule needs it as a number'); });
  if (typeof E.STRUCTG !== 'string' || E.STRUCTG.length !== 1) F.push(label + '\'s STRUCTG is ' + JSON.stringify(E.STRUCTG) + ', and a tile is one letter');
  if (F.length) { F.forEach(m => console.log('FAIL: ' + m)); return 1; }
  const { BODYR, KNEE, STEPH } = E;
  const NAMES5 = Object.keys(lib).filter(k => typeof lib[k] === 'function' && Array.isArray(lib[k].span) && typeof lib[k].at === 'string');
  if (NAMES5.length < 5) F.push('the shape library has ' + NAMES5.length + ' structure(s) (' + NAMES5.join(', ') + '), and this check asks the five of the walkway');

  /* ---- 1 · the rules, each on its plant; the good declaration names nothing ---- */
  {
    const w = world1(E0, false), wl = world1(E0, true), R = reds(lib);
    const good = E.structFaults({ t: GOOD }, w.defs, PLACES, w.outl, lib);
    good.forEach(f => F.push('the good declaration (a porch, an arcade and a canopy on one plain floor) is refused: ' + f.rule + ': ' + f.msg));
    const ruleSet = new Set();
    R.forEach(([rule, why, decl, o]) => { o = o || {};
      const W1 = o.defs === 'letter' ? wl : w;
      const got = E.structFaults(decl, W1.defs, o.places || PLACES, W1.outl, o.lib || lib);
      const named = got.filter(f => f.rule === rule), other = got.filter(f => f.rule !== rule);
      if (!named.length) F.push('the rule "' + rule + '" did not go red on its plant (' + why + '): it named ' + (got.map(f => f.rule + ' (' + f.msg + ')').join(', ') || 'nothing'));
      else if (other.length) F.push('the plant for "' + rule + '" (' + why + ') named another rule as well: ' + other.map(f => f.rule + ' (' + f.msg + ')').join(', '));
      else ruleSet.add(rule); });
    const ALL = ['shape', 'key', 'world', 'name', 'grid', 'turn', 'set', 'bounds', 'floor', 'front', 'overlap', 'letter', 'shut'];
    const missing = ALL.filter(r => !R.some(x => x[0] === r));
    if (missing.length) F.push('no plant asks the rule(s) ' + missing.join(', '));
    /* the floor rule's three ways, each its own plant, each saying which */
    [['a "#"', /would stand on "#"/], ['a building', /inside a building from an outline/], ['a person', /would stand on a planted door's landing/]].forEach(([w3, re], i) => {
      const r = R.filter(x => x[0] === 'floor')[i]; if (!r) return;
      const W1 = w, got = E.structFaults(r[2], W1.defs, (r[3] && r[3].places) || PLACES, W1.outl, lib);
      if (!got.some(f => f.rule === 'floor' && re.test(f.msg))) F.push('the floor rule on ' + w3 + ' did not say so: ' + got.map(f => f.msg).join(' | ')); });
    said.push(R.length + ' plants each named their rule and no other (' + [...ruleSet].join(', ') + '), and the good declaration named nothing');
  }

  /* ---- the baked parts, as a camera is handed them ---- */
  const bakeOf = p => { const pos = B.t3BakeParts([p], h => h).pos, xy = []; let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < pos.length; i += 3) { lo = Math.min(lo, pos[i + 1]); hi = Math.max(hi, pos[i + 1]); xy.push([pos[i], pos[i + 2]]); }
    if (!xy.length) return null;
    const cx = p.x || 0, cz = p.z || 0, R = Math.max(...xy.map(q => Math.hypot(q[0] - cx, q[1] - cz)));
    return { lo, hi, H: hull(xy), pos, slack: (p.s || 'box') === 'box' ? FL : R * (Math.SQRT2 - 1) + FL }; };
  const FL = 1e-5;   /* a baked corner is a 32-bit float: at thirteen tiles from the origin it is good to about a millionth of a tile */
  const W2 = 26, H2 = 20, rows2 = plain(W2, H2);
  const at2 = [[13, 10], [13.5, 10.5]];

  /* ---- 2 · only the post or pier shuts ----
     Part by part, so a part whose footprint is wrong is seen even where another part shuts the same tile: each part that
     stands on the floor (its baked corners: lowest under KNEE, top over STEPH) must shut every tile a person stood on would
     overlap it, and no tile farther than a person's half width from it (and, round, the square round its circle); each part
     that does not shuts nothing. Two shapes planted HERE, never in the library, stand with the five, so a turn about the
     upright and a round footprint are asked whatever the five happen to have on the floor: a low wall set askew, and round
     posts, a ball and a cone in a row. */
  {
    let asked = 0, tiles = 0, parts2 = 0;
    const tell = {};
    const LIB2 = Object.assign({}, lib, {
      askew: Object.assign(() => [{ s: 'box', x: 0, y: 0.4, z: 0, w: 2.6, h: 0.8, d: 0.12, ry: 0.5, c: '#888888', part: 'wall' },
        { s: 'box', x: 0.2, y: 2, z: 0.3, w: 2.6, h: 0.2, d: 0.6, ry: 0.5, c: '#888888', part: 'beam' }], { span: [3, 2], at: 'ground' }),
      rounds: Object.assign(() => [{ s: 'cyl', x: -1.2, y: 0.5, z: 0.1, r: 0.15, h: 1, c: '#888888', part: 'post' },
        { s: 'sph', x: 0, y: 0.25, z: -0.2, r: 0.22, c: '#888888', part: 'ball' }, { s: 'cone', x: 1.1, y: 0.3, z: 0.25, r: 0.25, h: 0.6, c: '#888888', part: 'cone' },
        { s: 'cyl', x: 0.6, y: 0.4, z: 0, r: 0.08, h: 0.8, rz: 0.4, c: '#888888', part: 'leaning post' }], { span: [3, 1], at: 'ground' }) });
    NAMES5.concat(['askew', 'rounds']).forEach(nm => [0, 1, 2, 3].forEach(turn => at2.forEach(([x, y]) => {
      const e = { shape: nm, x, y, turn }, ps = E.structParts(e, LIB2), shut = E.structShut(ps, W2, H2), S = new Set(shut.map(key));
      const where = 'the ' + nm + ' at (' + x + ',' + y + ') turned ' + turn;
      const baked = ps.map(bakeOf), floor = baked.map(b => !!b && b.lo < KNEE && b.hi > STEPH);
      if (!floor.some(Boolean)) { F.push(where + ' has no part standing on the floor, so nothing about what it shuts could be asked'); return; }
      asked++; tiles += shut.length;
      const union = new Set();
      ps.forEach((p, i) => { const b = baked[i]; if (!b) return;
        const Si = E.structShut([p], W2, H2); Si.forEach(t => union.add(key(t)));
        if (!floor[i]) { if (Si.length) F.push(where + ': its ' + p.part + ', which does not stand on the floor (lowest ' + b.lo.toFixed(3) + ', top ' + b.hi.toFixed(3) + '), shuts ' + Si.map(t => '(' + t + ')').join(' ')); return; }
        parts2++;
        const Ki = new Set(Si.map(key)), xs = b.H.map(q => q[0]), ys = b.H.map(q => q[1]);
        for (let ty = Math.max(0, Math.floor(Math.min(...ys) - 1)); ty <= Math.min(H2 - 1, Math.ceil(Math.max(...ys) + 1)); ty++)
          for (let tx = Math.max(0, Math.floor(Math.min(...xs) - 1)); tx <= Math.min(W2 - 1, Math.ceil(Math.max(...xs) + 1)); tx++) {
            const d = distTo(b.H, tx + 0.5, ty + 0.5);
            if (d < BODYR - FL && !Ki.has(tx + ',' + ty)) F.push(where + ': a person may stand on (' + tx + ',' + ty + ') with its ' + p.part + ' inside them, ' + d.toFixed(3) + ' from the tile\'s middle (it does not shut the tile)');
            if (Ki.has(tx + ',' + ty) && !(d < BODYR + b.slack)) F.push(where + ': its ' + p.part + ' shuts (' + tx + ',' + ty + '), and stands ' + d.toFixed(3) + ' from that tile\'s middle, farther than a person\'s half width (' + BODYR + ')'); }
      });
      if (union.size !== S.size || shut.some(t => !union.has(key(t)))) F.push(where + ' shuts ' + S.size + ' tiles in all, and its parts one by one shut ' + union.size);
      if (nm === 'canopy') { const posts = ps.map((p, i) => i).filter(i => /^(post|footing)$/.test(ps[i].part));
        const near = new Set(); for (let ty = 0; ty < H2; ty++) for (let tx = 0; tx < W2; tx++) if (posts.some(i => distTo(baked[i].H, tx + 0.5, ty + 0.5) < BODYR + baked[i].slack)) near.add(tx + ',' + ty);
        const extra = shut.filter(t => !near.has(key(t))), lost = [...near].filter(k => !S.has(k) && posts.some(i => distTo(baked[i].H, +k.split(',')[0] + 0.5, +k.split(',')[1] + 0.5) < BODYR - FL));
        const postsShut = ps.filter(p => p.part === 'post').filter(p => E.structShut([p].concat(ps.filter(q => q.part === 'footing' && Math.abs(q.x - p.x) < 1e-9 && Math.abs(q.z - p.z) < 1e-9)), W2, H2).length).length;   /* a post and the footing it stands on */
        if (extra.length) F.push(where + ' shuts ' + extra.map(t => '(' + t + ')').join(' ') + ', where none of its four posts stands');
        if (lost.length) F.push(where + ' leaves open ' + lost.map(k => '(' + k + ')').join(' ') + ', where a post stands');
        if (postsShut !== 4) F.push(where + ': ' + postsShut + ' of its posts, each with its footing, shut a tile, and all four stand on the floor');
      }
      tell[nm] = tell[nm] || {}; tell[nm][x === Math.floor(x) ? 'whole' : 'half'] = (tell[nm][x === Math.floor(x) ? 'whole' : 'half'] || []).concat(shut.length); })));
    if (asked) said.push('only the post or pier shuts: ' + asked + ' placements asked part by part (' + parts2 + ' parts on the floor), ' + tiles + ' tiles shut in all (by turn 0..3, on a whole tile / a half: ' +
      NAMES5.concat(['askew', 'rounds']).map(n => n + ' ' + ((tell[n] || {}).whole || []).join(',') + ' / ' + ((tell[n] || {}).half || []).join(',')).join('; ') + '; the last two planted here)');
  }

  /* ---- 3 · a walkway stays a walkway (COUNT-ONLY, how many ways stay open) ---- */
  {
    const ways = (e, shut) => { const f = E.structFoot(e, lib[e.shape].span), odd = e.turn % 2 === 1, S = new Set(shut.map(key));
      const a0 = odd ? f[1] : f[0], a1 = odd ? f[3] : f[2], d0 = odd ? f[0] : f[1], d1 = odd ? f[2] : f[3]; let had = 0, open = 0;
      for (let c = Math.floor(a0); c < Math.ceil(a1); c++) { if (!(c + 0.5 > a0 + 1e-9 && c + 0.5 < a1 - 1e-9)) continue;
        const T = []; for (let r = Math.floor(d0); r < Math.ceil(d1); r++) if (Math.min(r + 1, d1) - Math.max(r, d0) > 1e-9) T.push(odd ? [r, c] : [c, r]);
        if (!T.length) continue; had++; if (!T.some(t => S.has(key(t)))) open++; }
      return { had, open }; };
    const C = [];
    [[13, 10, 'a whole tile'], [13.5, 10.5, 'a half tile'], [13, 10.5, 'a whole tile across and a half deep'], [13.5, 10, 'a half tile across and a whole deep']].forEach(([x, y, how], i) =>
      [0, 1].forEach(turn => { const e = { shape: 'arcade', x, y, turn }, sh = E.structShut(E.structParts(e, lib), W2, H2), wy = ways(e, sh);
        C.push(how + (turn ? ', turned' : '') + ': ' + wy.open + ' of ' + wy.had + ' open, ' + sh.length + ' tile(s) shut');
        if (i < 2 && !wy.open) F.push('the arcade on ' + how + (turn ? ' turned a quarter' : '') + ' shuts every way through it (' + wy.had + ' lines of tiles cross it, ' + sh.length + ' tiles shut): a walkway it was built across is closed');
        if (i < 2 && !E.structFaults({ t: [e] }, { t: rows2 }, [], {}, lib).every(f => f.rule !== 'shut')) F.push('the arcade on ' + how + ' is refused with rule "shut", and it leaves a way through'); }));
    said.push('the arcade at "walkway", ways through it left open: ' + C.join('; '));
  }

  /* ---- 4 · the tops are kept, and 5 · turned the right way ---- */
  {
    /* a world with a building along its top and another down its east side, so a structure at "front" can face either way */
    const rows = plain(34, 24), defs = { t: rows }, S = new Set(), warn = [];
    const BE = { pts: [[30, 6], [34, 6], [34, 24], [30, 24]], wall: '#B5653A', cap: '#6B3A26', h: 2 };
    const decl = { t: [
      { shape: 'porch', x: 6, y: 5, turn: 0 }, { shape: 'pergola', x: 12, y: 4.5, turn: 0, }, { shape: 'porch', x: 29, y: 9, turn: 1, set: { side: -1 } },
      { shape: 'pergola', x: 29.5, y: 15, turn: 1 }, { shape: 'arcade', x: 10.5, y: 9.5, turn: 0 }, { shape: 'arcade', x: 20.5, y: 9.5, turn: 3 },
      { shape: 'canopy', x: 16, y: 16, turn: 2 }, { shape: 'canopy', x: 9.5, y: 19.5, turn: 1, set: { name: 'Sombra' } },
      { shape: 'planterBed', x: 22, y: 18.5, turn: 2 }, { shape: 'planterBed', x: 4.5, y: 14, turn: 3 }] };
    const R = runSeam(E0.code, label, { WORLD_DEFS: defs, SOLID: S, SHAPES: lib, mqwarn: (k, m, c) => warn.push([k, m, c]), PL: {}, OUTLINES: { t: [BLD, BE] }, STRUCTURES: decl });
    if (R.STRUCTBAD && R.STRUCTBAD.length) F.push('the declaration of ten structures at every turn was refused, so no top could be asked: ' + R.STRUCTBAD.slice(0, 3).map(f => f.rule + ': ' + f.msg).join(' | '));
    else {
      const L = (R.STRUCT && R.STRUCT.t) || [];
      if (L.length !== decl.t.length) F.push(L.length + ' of the ' + decl.t.length + ' declared structures stand');
      let n = 0;
      L.forEach((s, i) => { const e = decl.t[i], where = 'the ' + e.shape + ' at (' + e.x + ',' + e.y + ') turned ' + e.turn;
        const raw = lib[e.shape](e.set).filter(p => p.top), tops = s.tops || [];
        if (!raw.length) F.push(where + ' has no part open to the sky, so nothing about its tops was asked');
        if (tops.length !== raw.length) F.push(where + ' keeps ' + tops.length + ' tops, and it has ' + raw.length + ' parts open to the sky: snow would miss ' + Math.abs(raw.length - tops.length));
        const th = -e.turn * Math.PI / 2, c = Math.cos(th), sn = Math.sin(th);
        raw.forEach((p, j) => { const t = tops[j]; if (!t) return;
          const a = B.t3BakeParts([p], h => h).pos, b = B.t3BakeParts([t], h => h).pos;
          let worst = a.length === b.length ? 0 : Infinity;
          for (let k = 0; k < a.length && worst < 1e-6; k += 3) { const x = a[k] * c + a[k + 2] * sn + e.x, z = -a[k] * sn + a[k + 2] * c + e.y;
            worst = Math.max(worst, Math.abs(x - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(z - b[k + 2])); }
          if (!(worst < 1e-6)) F.push(where + ': its top ' + j + ' (the ' + p.part + ') is kept away from where it stands, out by ' + (isFinite(worst) ? worst.toFixed(4) : 'its whole shape') + ' tiles');
          else n++; }); });
      if (n) said.push(n + ' tops of ' + L.length + ' structures, every turn, kept where they stand, in world tiles');
      /* and what was stamped is exactly what was shut, in the rows; the letter is solid; stAt names the structure */
      L.forEach((s, i) => { const sh = s.shut || []; sh.forEach(([x, y]) => { if (rows[y][x] !== R.STRUCTG) F.push('(' + x + ',' + y + ') is shut by the ' + s.shape + ' and its row does not carry the letter');
        if (typeof R.stAt === 'function' && R.stAt('t', x, y) !== s) F.push('stAt does not name the ' + s.shape + ' at (' + x + ',' + y + ')'); }); });
      const stamped = rows.reduce((k, r) => k + [...r].filter(ch => ch === R.STRUCTG).length, 0), shutAll = L.reduce((k, s) => k + (s.shut || []).length, 0);
      if (stamped !== shutAll) F.push(stamped + ' tiles carry the letter, and ' + shutAll + ' are shut');
      if (shutAll && !S.has(R.STRUCTG)) F.push('the letter a structure shuts a tile with is not solid, so a person walks through the piers');
      if (warn.length) F.push('the good declaration was told at boot: ' + warn[0][1]);
    }
    /* 5 · the porch's front, read from its parts: the keystone is on the front arch only */
    const dirs = [[0, 1], [-1, 0], [0, -1], [1, 0]], DN = ['+y', '-x', '-y', '+x'];
    [0, 1, 2, 3].forEach(turn => { const e = { shape: 'porch', x: 10, y: 10, turn }, ks = E.structParts(e, lib).filter(p => p.part === 'keystone');
      if (ks.length !== 1) { F.push('the porch has ' + ks.length + ' keystone(s), and its front is read from the one over its front arch'); return; }
      const dx = ks[0].x - e.x, dy = ks[0].z - e.y, [wx, wy] = dirs[turn];
      if (!(dx * wx + dy * wy > 0.2 && Math.abs(dx * wy - dy * wx) < 1e-6)) F.push('the porch turned ' + turn + ' has its front arch toward (' + dx.toFixed(2) + ',' + dy.toFixed(2) + ') from its middle, and turned ' + turn + ' it faces ' + DN[turn]); });
    let fit = 0;
    NAMES5.forEach(nm => [0, 1, 2, 3].forEach(turn => { const e = { shape: nm, x: 13, y: 10, turn }, [w, d] = lib[nm].span, f = E.structFoot(e, lib[nm].span);
      const want = turn % 2 ? [d, w] : [w, d];
      if (Math.abs(f[2] - f[0] - want[0]) > 1e-9 || Math.abs(f[3] - f[1] - want[1]) > 1e-9 || Math.abs((f[0] + f[2]) / 2 - e.x) > 1e-9 || Math.abs((f[1] + f[3]) / 2 - e.y) > 1e-9)
        F.push('the ' + nm + ' turned ' + turn + ' has the footprint ' + JSON.stringify(f) + ', and it is ' + want[0] + ' across and ' + want[1] + ' deep round (13,10)');
      let out = 0; E.structParts(e, lib).forEach(p => { const b = bakeOf(p); if (b) for (let k = 0; k < b.pos.length; k += 3) if (b.pos[k] < f[0] - 1e-6 || b.pos[k] > f[2] + 1e-6 || b.pos[k + 2] < f[1] - 1e-6 || b.pos[k + 2] > f[3] + 1e-6) out++; });
      if (out) F.push('the ' + nm + ' turned ' + turn + ' reaches out of its footprint at ' + out + ' corner(s) of its parts: the footprint is not turned with it'); else fit++; }));
    said.push('the porch faces +y, -x, -y and +x at turns 0 to 3, and ' + fit + ' placed structures stay inside their turned footprints');
  }

  /* ---- 6 · closed by default, off by default ---- */
  {
    const defs = { a: plain(30, 20), b: plain(30, 20) }, was = JSON.stringify(defs), S = new Set(['#']), warn = [];
    const R = runSeam(E0.code, label, { WORLD_DEFS: defs, SOLID: S, SHAPES: lib, mqwarn: (k, m, c) => warn.push([k, m, c]), PL: {},
      STRUCTURES: { a: [{ shape: 'canopy', x: 15, y: 10, turn: 0 }], b: [{ shape: 'canopy', x: 15, y: 10, turn: 5 }] } });
    if (JSON.stringify(defs) !== was) F.push('a declaration with one fault (a turn of 5 in one world) still stamped a tile: the rows of ' + Object.keys(defs).filter(k => JSON.stringify(defs[k]) !== JSON.stringify(JSON.parse(was)[k])).join(', ') + ' changed');
    if (S.has(R.STRUCTG)) F.push('a declaration with one fault still made the letter solid');
    if (Object.keys(R.STRUCT || {}).length) F.push('a declaration with one fault still stood ' + Object.keys(R.STRUCT).join(', '));
    if (!warn.some(([k, m, c]) => k === 'structure' && c && /^turn: /.test(m))) F.push('a declaration with one fault was refused without a word at boot: it said ' + JSON.stringify(warn));
    /* off: every pack's worlds, and a plain one, through this engine and the one it replaced, with no STRUCTURES */
    let Bcode = null;
    try { Bcode = cutSeam(baseRead('engine/engine.js'), base + '\'s engine/engine.js'); }
    catch (e) { F.push('the engine it replaced (' + base + ') could not be read, so a pack with no structures was not held to it: ' + String(e.message).split('\n')[0]); }
    if (Bcode) { let same = 0;
      const packs = fs.readdirSync(path.join(ROOT, 'content')).filter(p => fs.existsSync(path.join(ROOT, 'content', p, 'maps.js')));
      const sets = packs.map(p => { try { return [p, new Function(fs.readFileSync(path.join(ROOT, 'content', p, 'maps.js'), 'utf8') + ';return WORLD_DEFS;')()]; } catch (e) { F.push('content/' + p + '/maps.js did not load on its own (' + e.message + '), so its worlds were not held to ' + base); return null; } }).filter(Boolean);
      sets.push(['a plain world', { t: plain(30, 20) }]);
      if (sets.length < 2) F.push('no pack\'s worlds could be read, so only a plain world was held to ' + base);
      sets.forEach(([p, W0]) => { const run = (code, lab) => { const d = JSON.parse(JSON.stringify(W0)), S = new Set(['#', 'D']), w = [];
          const R = runSeam(code, lab, { WORLD_DEFS: d, SOLID: S, SHAPES: lib, mqwarn: (k, m) => w.push(m), PL: {} }); return { d, S: [...S].join(''), w, R }; };
        const t = run(E0.code, label), b = run(Bcode, base);
        const grid = d => JSON.stringify(Object.keys(d).map(k => d[k].map(r => r.split(''))));
        if (JSON.stringify(t.d) !== JSON.stringify(b.d) || grid(t.d) !== grid(b.d)) F.push(p + ': with no STRUCTURES its rows are not the rows ' + base + ' builds');
        else if (t.S !== b.S) F.push(p + ': with no STRUCTURES the solid set is ' + JSON.stringify(t.S) + ', and ' + base + ' makes it ' + JSON.stringify(b.S));
        else if (Object.keys(t.d).some(k => t.d[k].some(r => r.indexOf(t.R.STRUCTG) >= 0))) F.push(p + ': with no STRUCTURES a world lays the letter');
        else if (t.w.length !== b.w.length) F.push(p + ': with no STRUCTURES boot says ' + t.w.length + ' thing(s), and ' + base + ' says ' + b.w.length);
        else same++; });
      if (same === sets.length) said.push(same + ' sets of worlds (' + sets.map(s => s[0]).join(', ') + ') with no STRUCTURES are built byte for byte as ' + base + ' builds them');
    }
  }

  /* ---- 8 · the library loads ---- */
  {
    let Bboot = null;
    try { Bboot = baseRead('engine/boot.js'); } catch (e) { F.push('the engine it replaced (' + base + ') has no boot.js to hold this one to: ' + String(e.message).split('\n')[0]); }
    const Tboot = treeRead('engine/boot.js');
    const loads = (src, g) => { const out = [], ctx = vm.createContext(Object.assign({ document: { currentScript: { src: 'https://example.invalid/q/engine/boot.js' }, write: s => out.push(s) } }, g));
      vm.runInContext(src, ctx, { filename: 'engine/boot.js' }); return out.map(s => (s.match(/src="https:\/\/example\.invalid\/q\/([^"]+)"/) || [])[1] || s); };
    const CASES = [['a pack that says no cameras', {}], ['a pack with only flat cameras', { CAMERAS: ['top', 'front'] }], ['a pack with a 3D camera', { CAMERAS: ['top', 'front', 'iso', '3d'] }], ['a pack with a list that is no list', { CAMERAS: 'top' }]];
    let same = 0;
    if (Bboot) CASES.forEach(([why, g]) => { const t = loads(Tboot, g), b = loads(Bboot, g);
      if (JSON.stringify(t) !== JSON.stringify(b)) F.push(why + ' and no STRUCTURES loads ' + t.join(', ') + ', and on ' + base + ' it loaded ' + b.join(', ')); else same++; });
    const flat = loads(Tboot, { CAMERAS: ['top', 'front'], STRUCTURES: {} }), i3 = flat.indexOf('engine/shapes.js'), ie = flat.indexOf('engine/engine.js');
    if (i3 < 0) F.push('a pack with only flat cameras that declares STRUCTURES does not load the shape library: it loads ' + flat.join(', '));
    else if (!(i3 < ie)) F.push('the shape library loads after engine.js for a pack that declares STRUCTURES, so the seam runs before SHAPES exists');
    if (flat.indexOf('vendor/three.min.js') >= 0) F.push('a pack with only flat cameras that declares STRUCTURES loads three.js as well, which it never uses');
    const with3 = loads(Tboot, { CAMERAS: ['top', '3d'], STRUCTURES: {} }), no3 = loads(Tboot, { CAMERAS: ['top', '3d'] });
    if (JSON.stringify(with3) !== JSON.stringify(no3)) F.push('a pack with a 3D camera that declares STRUCTURES loads ' + with3.join(', ') + ', and without it ' + no3.join(', '));
    if (Bboot && same === CASES.length && i3 >= 0) said.push('the shape library loads for a pack with structures and only flat cameras, and ' + same + ' shells with none load what they loaded on ' + base);
  }

  if (F.length) { F.forEach(m => console.log('FAIL: ' + m)); console.log('\n' + F.length + ' thing(s) wrong with structures stood in a world.'); return 1; }
  said.forEach(m => console.log('COUNT-ONLY: ' + m));
  console.log('OK — structures stood in a world: every rule red on its plant, only the post or pier shuts, the tops kept, turned the right way, closed and off by default, and the library loads.');
  return 0;
}

/* ═══ 7 · THE BROWSER HALF, called by test/engine.smoke.js (grep `structures:`) ═══ */
module.exports = async function structuresCheck({ browser, file, page, boot }) {
  const P = [], said = [];
  const plan = await page.evaluate(() => {
    if (typeof STRUCTG === 'undefined' || typeof structFaults !== 'function') return { engine: false };
    const declared = typeof STRUCTURES !== 'undefined';
    const out = { engine: true, declared, bad: STRUCTBAD.map(f => f.rule + ': ' + f.msg), stood: Object.keys(STRUCT).reduce((n, k) => n + STRUCT[k].length, 0),
      laid: Object.keys(WORLDS).filter(k => ['rows', 'rows0', 'grid'].some(f => (WORLDS[k][f] || []).some(r => (Array.isArray(r) ? r.join('') : r).indexOf(STRUCTG) >= 0))),
      solid: SOLID.has(STRUCTG), shapes: typeof SHAPES === 'object' && !!SHAPES && typeof SHAPES.arcade === 'function', reach0: typeof auditReach === 'function' ? auditReach(true) : [] };
    if (declared) return out;
    /* where an arcade on a half tile fits: five tiles of plain floor across and three deep, none a place a person is stood on,
       with its open middle line the way from the row above to the row below */
    const places = outlinePlaces().concat(typeof arrivals === 'function' ? arrivals() : []), isPlace = (id, x, y) => places.some(p => p.world === id && p.x === x && p.y === y);
    const open = (w, id, x, y) => x >= 0 && y >= 0 && x < w.W && y < w.H && w.rows0[y][x] === '.' && w.grid[y][x] === '.' && !isPlace(id, x, y);
    const pass = (w, x, y, cut) => { if (x < 0 || y < 0 || x >= w.W || y >= w.H || cut.has(x + ',' + y)) return false; const g = w.grid[y][x];
      return !SOLID.has(g) && g !== 'N' && !(typeof shutToPeople === 'function' && shutToPeople(g)); };
    const flood = (w, s, cut) => { const seen = new Set([s.join(',')]), q = [s];
      while (q.length) { const [cx, cy] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const x = cx + dx, y = cy + dy, k = x + ',' + y;
        if (!seen.has(k) && pass(w, x, y, cut)) { seen.add(k); q.push([x, y]); } }); }
      return seen; };
    for (const id of Object.keys(WORLDS)) { const w = WORLDS[id]; let tries = 0;
      for (let b = 1; b < w.H - 1; b++) for (let a = 0; a + 4 < w.W; a++) {
        let ok = true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = 0; dx <= 4 && ok; dx++) ok = open(w, id, a + dx, b + dy);
        if (!ok) continue; if (tries++ > 80) break;
        const cut = new Set([[a, b], [a + 1, b], [a + 3, b], [a + 4, b]].map(t => t.join(','))), hero = [a + 2, b - 1];
        const before = flood(w, hero, new Set()), after = flood(w, hero, cut);
        if ([...before].some(k => !after.has(k) && !cut.has(k))) continue;
        out.at = { id, a, b }; return out; } }
    return out; });
  if (!plan.engine) { P.push('the engine has no structFaults, so no structure can be stood or checked'); return P; }
  if (plan.declared) {
    plan.bad.forEach(m => P.push('this pack\'s STRUCTURES: ' + m));
    if (!plan.bad.length) said.push(plan.stood + ' structure(s) of this pack\'s own stand, every rule held');
    if (!plan.shapes) P.push('this pack declares STRUCTURES and the shape library did not load, so every structure was refused by name');
  } else {
    if (plan.laid.length || plan.solid || plan.stood) P.push('this pack declares no STRUCTURES, and ' + (plan.laid.length ? 'the letter is laid in ' + plan.laid.join(', ') : plan.solid ? 'the letter is solid' : plan.stood + ' structure(s) stand'));
    else said.push('no world in this pack declares STRUCTURES: none stands, no world lays the letter and it is not solid');
  }
  if (plan.declared || !plan.at) { if (!plan.declared) said.push('no world of this pack has five tiles of plain floor across and three deep that an arcade cuts nobody off on, so NOTHING about one standing in a world was asked here');
    if (!P.length) console.log('  COUNT-ONLY: structures: ' + said.join('; ')); return P; }

  const { id, a, b } = plan.at, decl = { [id]: [{ shape: 'arcade', x: a + 2.5, y: b + 0.5, turn: 0 }] };
  const newPage = async d => { const pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), err = []; pp.on('pageerror', e => err.push(e.message));
    await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
    await pp.addInitScript(d => { window.STRUCTURES = d; }, d);
    await pp.goto('file://' + file); await boot(pp); return { pp, err }; };
  {
    const { pp, err } = await newPage(decl);
    const r = await pp.evaluate(([id, a, b, reach0]) => {
      const R = [], w = WORLDS[id], L = STRUCT[id] || [];
      if (STRUCTBAD.length) { R.push('the planted arcade was refused: ' + STRUCTBAD[0].rule + ': ' + STRUCTBAD[0].msg); return { R }; }
      if (L.length !== 1) { R.push(L.length + ' structure(s) stand for the one arcade planted'); return { R }; }
      const shut = [[a, b], [a + 1, b], [a + 3, b], [a + 4, b]], free = [a + 2, b];
      const shutNow = L[0].shut.map(t => t.join(',')).sort().join(' '), want = shut.map(t => t.join(',')).sort().join(' ');
      if (shutNow !== want) R.push('the arcade on a half tile shuts ' + shutNow + ', and its four piers stand on ' + want);
      const carries = ([x, y]) => w.rows[y][x] === STRUCTG && w.rows0[y][x] === STRUCTG && w.grid[y][x] === STRUCTG;
      shut.forEach(t => { if (!carries(t)) R.push('(' + t + ') under a pier does not carry the letter in the rows, the rows it is rebuilt from and the grid'); });
      if (carries(free) || w.grid[b][a + 2] !== '.') R.push('the open arch at (' + free + ') is not plain floor');
      if (!SOLID.has(STRUCTG)) R.push('the letter a pier stamps is not solid');
      rebuildWorld(id); shut.forEach(t => { if (!carries(t)) R.push('after the world is rebuilt (' + t + ') no longer carries the letter'); });
      const reach1 = typeof auditReach === 'function' ? auditReach(true) : [];
      reach1.filter(l => reach0.indexOf(l) < 0).slice(0, 2).forEach(l => R.push('with the arcade planted, the engine\'s own reach audit now says: ' + l));
      enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
      const rd = document.getElementById('reader'); if (rd) rd.hidden = true;
      const keep = { world, px, py, fx, fy, cam: camMode, dir, held, moving }, now0 = Date.now, t0 = Date.now();
      try {
        /* WALKING: a pier stops him, the open arch lets him through, front to back */
        const step = (from, d) => { world = id; px = fx = from[0]; py = fy = from[1]; moving = false; held = d; warpT = 0; camSet('top'); tryStep(); const at = [px, py]; moving = false; held = null; return at; };
        let at = step([a + 2, b - 1], 'down');
        if (at[0] !== a + 2 || at[1] !== b) R.push('he could not step from (' + (a + 2) + ',' + (b - 1) + ') into the open arch at (' + free + '): he is at (' + at + ')');
        at = step([a + 2, b], 'down'); if (at[0] !== a + 2 || at[1] !== b + 1) R.push('he could not step out of the open arch to the back, (' + (a + 2) + ',' + (b + 1) + '): he is at (' + at + ')');
        at = step([a + 2, b + 1], 'up'); if (at[0] !== a + 2 || at[1] !== b) R.push('he could not step back in from behind: he is at (' + at + ')');
        shut.forEach(t => { const s = step([t[0], t[1] - 1], 'down'); if (s[0] === t[0] && s[1] === t[1]) R.push('he walked onto the pier at (' + t + ')'); });
        { const s = step([a + 2, b], 'left'); if (s[0] === a + 1) R.push('he walked sideways out of the arch into the pier at (' + (a + 1) + ',' + b + ')'); }
        /* DRAWN AS FLOOR: each shut tile and the tile under it, the same pixels as with "." in its place */
        Date.now = () => t0;
        const set = (t, g) => { w.rows[t[1]] = w.rows[t[1]].slice(0, t[0]) + g + w.rows[t[1]].slice(t[0] + 1); w.grid[t[1]][t[0]] = g; };
        const grab = cam => { draw(); const T = ctx.getTransform(), o = [];
          shut.forEach(t => [[t[0], t[1]], [t[0], t[1] + 1]].forEach(([x, y]) => { let x0, y0, W, H;
            if (cam === 'iso') { const P = (gx, gy) => [(gx - gy) * ISW / 2 + isoOg[0], (gx + gy) * ISH / 2 + isoOg[1]], [cx, cy] = P(x, y); x0 = cx - ISW / 2; y0 = cy - ISH / 2 - 24; W = ISW; H = ISH + 24; }
            else { x0 = x * TS - camXg; y0 = y * TS - camYg - 20; W = TS; H = TS + 20; }
            const p = T.transformPoint({ x: x0, y: y0 }), q = T.transformPoint({ x: x0 + W, y: y0 + H });
            const X = Math.max(0, Math.round(p.x)), Y = Math.max(0, Math.round(p.y)), X1 = Math.min(ctx.canvas.width, Math.round(q.x)), Y1 = Math.min(ctx.canvas.height, Math.round(q.y));
            o.push(X1 > X && Y1 > Y ? Array.from(ctx.getImageData(X, Y, X1 - X, Y1 - Y).data).join(',') : null); }));
          return o; };
        const flat = ['top', 'front', 'iso'];
        world = id; px = fx = a + 2; py = fy = b; moving = false;
        flat.forEach(cam => { camSet(cam);
          try { const withG = grab(cam); shut.forEach(t => set(t, '.')); const withDot = grab(cam); shut.forEach(t => set(t, STRUCTG));
            const seen = withG.filter(v => v !== null).length;
            if (!seen) R.push('the ' + cam + ' camera shows none of the shut tiles, so whether it draws them as floor was not asked');
            const diff = withG.map((v, i) => v !== withDot[i] ? i : -1).filter(i => i >= 0);
            if (diff.length) R.push('the ' + cam + ' camera draws ' + diff.length + ' of the shut tiles (or the tile under one) unlike the same tile of plain floor'); }
          catch (e) { R.push(id + ' in ' + cam + ' throws: ' + e.message); shut.forEach(t => set(t, STRUCTG)); } });
        { const col = { ...BASECOL, ...(typeof MAPCOL !== 'undefined' ? MAPCOL : {}) }, cv = document.createElement('canvas'); cv.width = cv.height = 30; const g2 = cv.getContext('2d');
          const tile = () => shut.concat([[a + 2, b]]).map(([x, y]) => { g2.clearRect(0, 0, 30, 30); planTile(g2, w, x, y, 10, 10, 10, col); return Array.from(g2.getImageData(0, 0, 30, 30).data).join(','); });
          try { const withG = tile(); shut.forEach(t => set(t, '.')); const withDot = tile(); shut.forEach(t => set(t, STRUCTG));
            const diff = withG.filter((v, i) => v !== withDot[i]).length; if (diff) R.push('the map draws ' + diff + ' of the shut tiles (or the open arch beside them) unlike plain floor'); }
          catch (e) { R.push('the map throws on a shut tile: ' + e.message); shut.forEach(t => set(t, STRUCTG)); } }
        Date.now = now0;
        /* 3D: nothing stands on a shut tile, and it is as high as the floor */
        const has3d = typeof T3 !== 'undefined' && typeof draw3d === 'function' && !!window.THREE && (typeof CAMS === 'undefined' || CAMS.indexOf('3d') >= 0);
        if (has3d) { camSet('3d'); let ok = false; try { ok = draw3d(); } catch (e) { R.push(id + ' in 3d throws: ' + e.message); }
          if (!ok || T3.fail) R.push(id + ' with an arcade planted did not render in 3D');
          else { const on = T3.group.children.filter(q => { const u = q.userData || {}; return u.x !== undefined && shut.some(([x, y]) => u.x === x && u.y === y); });
            if (on.length) R.push(on.length + ' thing(s) stand in 3D on a shut tile, the first tagged ' + JSON.stringify(on[0].userData) + ': the structure itself is not stood until slice 1b');
            shut.forEach(([x, y]) => { const t = t3TileTop(x, y), f = t3TileTop(a + 2, b); if (Math.abs(t - f) > 1e-9) R.push('t3TileTop at (' + x + ',' + y + ') says ' + t + ', and the floor beside it is ' + f); }); } }
        return { R, has3d };
      } finally { Date.now = now0; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; dir = keep.dir; held = keep.held; moving = keep.moving; camSet(keep.cam); }
    }, [id, a, b, plan.reach0]);
    r.R.forEach(m => P.push(m));
    if (err.length) P.push('the page with an arcade planted threw: ' + err[0].split('\n')[0]);
    await pp.close();
    if (!r.R.length && !err.length) said.push('an arcade planted on a half tile at ' + id + ' (' + (a + 2.5) + ',' + (b + 0.5) + ') shuts its four piers\' tiles, lets him through its open arch front to back and not onto a pier, and draws as plain floor in the top, front and iso cameras and the map' + (r.has3d ? ', with nothing of it in 3D yet' : ' (this shell has no 3D)'));
  }
  /* closed by default: a fault stands nothing and says so */
  {
    const { pp, err } = await newPage({ [id]: [{ shape: 'arcade', x: a + 2.5, y: b + 0.5, turn: 0 }, { shape: 'arcade', x: a + 2.5, y: b + 0.5, turn: 0 }] });
    const c = await pp.evaluate(() => ({ stood: Object.keys(STRUCT).length, solid: SOLID.has(STRUCTG), rows: Object.keys(WORLDS).filter(k => WORLDS[k].rows.some(r => r.indexOf(STRUCTG) >= 0)),
      said: mqLog.filter(e => e.kind === 'structure' && e.crit).map(e => e.msg) }));
    if (c.stood || c.solid || c.rows.length) P.push('two arcades on one patch still stood (' + c.stood + ' world(s), the letter ' + (c.solid ? '' : 'not ') + 'solid, laid in ' + (c.rows.join(', ') || 'no world') + ')');
    if (!c.said.some(m => /^overlap: /.test(m))) P.push('two arcades on one patch were refused without a word at boot: the log says ' + JSON.stringify(c.said));
    if (err.length) P.push('the page with two arcades on one patch threw: ' + err[0].split('\n')[0]);
    await pp.close();
    if (!P.length) said.push('two arcades on one patch stood nothing and said so at boot');
  }
  if (!P.length) console.log('  COUNT-ONLY: structures: ' + said.join('; '));
  return P;
};
module.exports.nodeCheck = nodeCheck;
if (require.main === module) process.exitCode = nodeCheck(process.argv.slice(2));
