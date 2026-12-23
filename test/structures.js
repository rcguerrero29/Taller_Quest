#!/usr/bin/env node
/* THE WALKWAY'S STRUCTURES — the check (engine/shapes.js, grep "THE WALKWAY'S STRUCTURES"). Plain node, no browser:
   `node test/structures.js`.

   A structure is a piece of the engine's shape library bigger than a tile (a canopy, a porch, an arcade …): a function in
   SHAPES that says its footprint (`span`, [w, d] in tiles) and where it stands (`at`). No letter binds one, so no world
   lays one; this check and the test page (test/structures.html) are all that build them today. The shape library is read
   from engine/shapes.js and every structure is baked through the engine's own shape builder (cut out of engine/engine3d.js
   by test/lib/parts.js) on vendor/three.min.js, so what is measured is what a camera would be handed.

   1 · EVERY STRUCTURE, the same questions. There is at least one (nothing to measure is a red, not a pass); none is bound to
       a letter; its span is two sizes and `at` one of the three places (both as written down before anything was built, and
       every question asked of that copy); nothing any build or footprint does stays behind: every structure's own properties
       (its span, where it stands and every other, deep-copied) and what each builds with nothing said (its fingerprint) are
       written down before the first build, every structure's properties read again after every build and footprint asked,
       and all of it read and built again after every structure was checked, so a leak into a structure checked earlier is
       red too; a footprint a caller was handed and changed leaves its span and its footprint as they were; it builds, and builds the same twice, and the same
       with a name or without one but for the name; every part is a primitive the builder knows, every number in it is a
       number (every size, place, turn and scale a number and finite; text such as "0.5" is not one), and every part says what
       it is (`part`); the builder notes no fault; its lowest point is on the floor; and
       nothing of it reaches out of its own span. And what is open to the sky on top is a part of its own that says so (`top`),
       so a later layer laid on what is uppermost (snow) can find it: at least one, and what says so is open to the sky (below:
       until 2026-12-10 this was read from the parts' boxes, and a box over a part is not the part over it). What the sky sees is
       measured, not guessed: every part is baked alone, every triangle of it is laid on a grid of 0.005 (0.9 cm) over the span,
       sixteen points to every 0.02, so a thin strip or a ring is read at its own size and not at where the grid falls, and
       each point keeps the part whose surface is uppermost there (`sky`). What is uppermost over 0.005 or more (a square of
       about 13 cm in the world, the size of a hand) is open to the sky and must say `top`: summed over the parts of one name
       that do not say it, and over all the parts that do not say it together, so four hundred tiles a hand's width apart are
       read as the floor they make; smaller than that in all, a lamp's cap or a rivet, snow would not find it worth a layer.
       And a part that says `top` is open to the sky: uppermost over a tenth of its own top or 0.005, whichever is less (a
       part under another's foot shows none of itself; a tenth leaves room for the ring of a collar showing round what stands
       on it), unless the structure names it as covered on purpose (`covered`, a list of part names, on its SHAPES function). The
       per-structure checks are handed `sky`, and `geo` to measure a part as it is drawn: a stick's two ends, and how far
       a point is from a box turned and scaled as the builder turns and scales it; `bake`, the engine's own builder, so a check
       can read a part's every triangle as it is drawn (what is seen straight through a wall, say); and `skyFaults`, the questions
       of what is open to the sky asked of any other build of the structure, so one that may be told other things (the porch's
       walled side, its finials) asks them of each thing it builds.
       A structure that takes a setting builds other things with other words; `judge` puts every question above, the sky's
       among them, to any such build (each answer a sentence, none when all is well), and `shapes` is the library itself, so a
       check can build what a structure takes a part from and compare.
   2 · EACH STRUCTURE ITS OWN, in test/structures/<its name>.js: a function handed the built parts, what is measured of
       them, and the structure itself to build again with other words, which answers with what is wrong, each in a sentence. Its numbers are the person's and the world's (a person
       about 1.0 tall, a tile 1.0, 1.8 m in the world that will use them), never the structure's own. Every structure must
       have one and every one must name a structure: a structure nobody measures is a red.
   3 · COUNT-ONLY, the triangles each structure costs.

   PLANTED (2026-12-12, 51 faults, each alone in a copy outside the repository and run there as `node test/structures.js`;
   49 red, 2 green, each green written down as what it is; the plants of each structure's own file are in that file):
   · 1, red: the five structures taken off the library ("the shape library has no structure at all"); a letter bound to the
     pergola; the pergola's span one size; the pergola said to stand at "wall"; the arcade writing the depth it is built at
     into its own span; the planter bed, planted, writing into the porch's span; the planter bed, planted, replacing the shared
     Math.hypot with one 0.1% long, so every stick built after it grows and no property moves ("it is not what it built
     with nothing said before anything was built"); the arcade's footprint handing
     out its own span; one footprint list shared by every caller; the pergola reading a name that is not there (it throws);
     the pergola handing back an object, not a list; the canopy's slat tilt given a random 0 to 0.0001 more (not the same thing twice); the
     canopy's board wider when it has a name; a strap of a kind the builder does not know; a strap's height written as text;
     the straps without a part name; the canopy's footings 0.01 below the floor; the canopy's beams 0.2 longer (out of its
     own span); no part of the pergola saying `top`; the pergola's battens without `top`; the porch's urn handles without
     `top`, each name under 0.005 and over it together; the pergola's column shaft, under its capital, saying `top` ("it is
     buried under what lies on it"); the marigold's flower heads without `top` in a planted bed; a back-corner finial's urn
     saying `top` 0 (the porch's own same-urn line first, then "2 of its finial parts are uppermost").
   · 1, GREEN: the hoop rods of the canopy as it was before mq-v384 in a colour the builder cannot read ("iron"), and the check said "OK — 5 structure(s)
     built". three.js warns and leaves the colour as it was, so the rods draw in the colour of the part baked before them
     (here the hoop's own, so nothing shows; first in a list, a part so written draws white). A hole: the builder notes
     nothing while it bakes a list of parts, so "the builder notes no fault" cannot go red for a structure as it is wired
     today, and no colour of a structure's part is held to the builder's form here (only the porch's file holds its glass).
   · 2, red: a sixth structure with no file of its own ("nothing measures it"); the pergola listed in the shape library under
     another name ("measures a structure the shape library does not have").
   · 3, green, as its sentence says it must be: the canopy's straps drawn as round rods moved its count from 2164 to 2220.
     And eight lamps on the canopy's hoop for six, planted against sentence 3, moved its count from 2164 to 2404 and were
     caught by sentence 1's sky rule instead ("8 of its light parts are uppermost"). */
'use strict';
const fs = require('fs'), path = require('path');
const P = require('./lib/parts.js');
const ROOT = path.join(__dirname, '..'), DIR = path.join(__dirname, 'structures');
const AT = ['walkway', 'front', 'ground'];
const M = m => m / 1.8;   /* metres in tiles, in the world that will use them (a tile 1.8 m, a person about 1.0 tall) */

function loadShapes(src) {
  return new Function(src + '\n;return {SHAPES:SHAPES,SHAPEBIND:SHAPEBIND};')();   /* shapes.js runs no code at load (its header) */
}
const lum = h => { const n = parseInt(String(h || '#000000').slice(1, 7), 16); return 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255); };
const f3 = v => (Math.round(v * 1000) / 1000).toFixed(3);
const SKYCELL = 0.005, OPEN = 0.005, OWN = 0.1;    /* the grid the sky is read on; the least top a later layer looks for; the share of
                                                      its own top a part marked top must be uppermost over */
const NUM = ['x', 'y', 'z', 'w', 'h', 'd', 'r', 'rt', 'rb', 't', 'arc', 'rx', 'ry', 'rz', 'sx', 'sy', 'sz', 'a'];   /* the keys that are numbers */

/* WHAT THE SKY SEES of a structure: over its span, on a grid of SKYCELL, the height of the uppermost surface at each point and
   whose part it is, each part baked alone through the engine's builder (`bake`), so a part turned or pitched is read as it is
   drawn. Upright faces are seen edge-on from above and lay nothing. `area[i]` is how much of the span part i is uppermost
   over, `own[i]` how much it covers seen alone; `each(f)` calls f(x, z, y, i) at every point, i the part uppermost there
   (-1 where the sky sees the floor). */
function skyOf(ps, w, d, bake) {
  const x0 = -w / 2, z0 = -d / 2, nx = Math.ceil(w / SKYCELL), nz = Math.ceil(d / SKYCELL);
  const Y = new Float64Array(nx * nz).fill(-Infinity), W = new Int32Array(nx * nz).fill(-1), seen = new Int32Array(nx * nz), own = new Float64Array(ps.length);
  ps.forEach((p, i) => { const a = bake([p]).pos;
    for (let t = 0; t < a.length; t += 9) {
      const ax = a[t], ay = a[t + 1], az = a[t + 2], bx = a[t + 3], by = a[t + 4], bz = a[t + 5], cx = a[t + 6], cy = a[t + 7], cz = a[t + 8];
      const det = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(det) < 1e-12) continue;
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / SKYCELL - 0.5)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - x0) / SKYCELL - 0.5));
      const j0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - z0) / SKYCELL - 0.5)), j1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, cz) - z0) / SKYCELL - 0.5));
      for (let ii = i0; ii <= i1; ii++) for (let jj = j0; jj <= j1; jj++) {
        const px = x0 + (ii + 0.5) * SKYCELL, pz = z0 + (jj + 0.5) * SKYCELL;
        const u = ((px - ax) * (cz - az) - (cx - ax) * (pz - az)) / det, v = ((bx - ax) * (pz - az) - (px - ax) * (bz - az)) / det;
        if (u < -1e-9 || v < -1e-9 || u + v > 1 + 1e-9) continue;
        const y = ay + u * (by - ay) + v * (cy - ay), c = ii * nz + jj; if (seen[c] !== i + 1) { seen[c] = i + 1; own[i] += SKYCELL * SKYCELL; }
        if (y > Y[c] + 1e-7) { Y[c] = y; W[c] = i; } } } });
  const area = new Float64Array(ps.length); W.forEach(i => { if (i >= 0) area[i] += SKYCELL * SKYCELL; });
  const each = f => { for (let ii = 0; ii < nx; ii++) for (let jj = 0; jj < nz; jj++) { const c = ii * nz + jj; f(x0 + (ii + 0.5) * SKYCELL, z0 + (jj + 0.5) * SKYCELL, Y[c], W[c]); } };
  return { cell: SKYCELL, area, own, each };
}

/* WHAT IS OPEN TO THE SKY SAYS SO, of one build of a structure (`ps`, over its span w by d; `covered` the part names it covers on
   purpose; `bake` the engine's builder): every sentence of what is wrong, the same sentences whichever build it is asked of. The
   check below asks it of each structure built for nothing, and hands it to the structure's own check (`skyFaults`) so a
   structure that may be told other things asks it of each of them too. */
function skyCheck(ps, w, d, covered, bake) {
  const R = [], say = s => R.push(s);
  const tops = ps.filter(p => p.top);
  if (!tops.length) say('none of its parts is marked as open to the sky on top (top), so nothing laid on it later could find its top surfaces');
  const sky = skyOf(ps, w, d, bake), bare_ = {};
  ps.forEach((p, i) => { if (!p.top && sky.area[i] > 0) { const b = bare_[p.part] = bare_[p.part] || { n: 0, a: 0 }; b.n++; b.a += sky.area[i]; } });
  let bareAll = 0;
  Object.entries(bare_).forEach(([n, b]) => { bareAll += b.a; if (b.a >= OPEN) say((b.n === 1 ? 'its ' + n + ' is' : b.n + ' of its ' + n + ' parts are') + ' uppermost, open to the sky, over ' +
    f3(b.a) + (b.n === 1 ? '' : ' in all') + ' (' + f3(OPEN) + ' or more) and ' + (b.n === 1 ? 'does' : 'do') + ' not say so (top), so a later layer laid on what is uppermost would not find ' + (b.n === 1 ? 'it' : 'them')); });
  if (bareAll >= OPEN && Object.values(bare_).every(b => b.a < OPEN)) say('the parts of it that do not say top (' + Object.keys(bare_).join(', ') + ') are uppermost, open to the sky, over ' + f3(bareAll) +
    ' together (' + f3(OPEN) + ' or more), so a later layer laid on what is uppermost would not find them');
  ps.forEach((p, i) => { if (p.top && !covered.includes(p.part) && sky.area[i] < Math.min(OPEN, OWN * sky.own[i]))
    say('its ' + p.part + ' (part ' + i + ') says it is open to the sky on top, and it is uppermost over ' + f3(sky.area[i]) + ' of its own ' + f3(sky.own[i]) +
      ' (' + OWN + ' of it, or ' + f3(OPEN) + ', at least): it is buried under what lies on it' + (covered.length ? '' : ', and the structure does not name it as covered on purpose (covered)')); });
  return R;
}

/* A PART AS IT IS DRAWN: the builder turns a part by ry, then rx, then rz (each about the part's own middle) after scaling it
   by sx, sy, sz. `ends(p)` is where a stick (a box drawn along its depth) ends; `boxDist(p, q)` how far the point q is from
   the box p as drawn, 0 inside it. */
const geo = (() => {
  const rot = p => { const [a, b, c] = [p.rx || 0, p.ry || 0, p.rz || 0], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const X = [[1, 0, 0], [0, ca, -sa], [0, sa, ca]], Yr = [[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]], Z = [[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]];
    const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
    return mul(mul(Yr, X), Z); };
  const ends = p => { const R = rot(p), L = (p.d || 0) / 2 * (p.sz || 1), u = [R[0][2], R[1][2], R[2][2]];
    return [-1, 1].map(s => [(p.x || 0) + s * L * u[0], (p.y || 0) + s * L * u[1], (p.z || 0) + s * L * u[2]]); };
  const boxDist = (p, q) => { const R = rot(p), v = [q[0] - (p.x || 0), q[1] - (p.y || 0), q[2] - (p.z || 0)];
    const half = [(p.w || 0) / 2 * (p.sx || 1), (p.h || 0) / 2 * (p.sy || 1), (p.d || 0) / 2 * (p.sz || 1)];
    let s2 = 0; for (let j = 0; j < 3; j++) { const l = R[0][j] * v[0] + R[1][j] * v[1] + R[2][j] * v[2], o = Math.abs(l) - half[j]; if (o > 0) s2 += o * o; }
    return Math.sqrt(s2); };
  return { rot, ends, boxDist };
})();

function check() {
  const R = [], C = [];
  const B = P.loadBuilder(fs.readFileSync(path.join(ROOT, 'engine/engine3d.js'), 'utf8'), 'engine/engine3d.js').fresh();
  const kinds = P.kindsOf(P.cutBuilder(fs.readFileSync(path.join(ROOT, 'engine/engine3d.js'), 'utf8')).code);
  let L;
  try { L = loadShapes(fs.readFileSync(path.join(ROOT, 'engine/shapes.js'), 'utf8')); }
  catch (e) { return { R: ['engine/shapes.js did not load on its own: ' + e.message], C }; }
  const { SHAPES, SHAPEBIND } = L;
  const ext = ps => { const b = B.t3BakeParts(ps, h => h); let lo = Infinity;
    for (let i = 1; i < b.pos.length; i += 3) if (b.pos[i] < lo) lo = b.pos[i];
    return { lo, hi: b.top, x0: b.span[0], x1: b.span[1], z0: b.span[2], z1: b.span[3], tris: b.pos.length / 9 }; };
  const names = Object.keys(SHAPES).filter(k => typeof SHAPES[k] === 'function' && SHAPES[k].span !== undefined);
  if (!names.length) R.push('the shape library has no structure at all (no SHAPES function says its span), so there was nothing to measure');
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)) : [];
  files.filter(f => !names.includes(f)).forEach(f => R.push('test/structures/' + f + '.js measures a structure the shape library does not have (SHAPES.' + f + ' with a span)'));
  const bound = Object.values(SHAPEBIND);
  /* EVERY STRUCTURE AS IT WAS BEFORE ANYTHING WAS BUILT, and the same after everything. A world reads a structure's own
     properties to lay it (its span, where it stands, its footprint at a setting, what it covers on purpose) and builds it
     after whatever it built before, so nothing one build does may stay behind: not in its own properties, not in another
     structure's, and not in the shape library, where it would change what a later build makes. So before the first build,
     every structure's own properties are written down (`first`: every own enumerable property of the shape function, each
     deep-copied as written text with every value's kind, a function by which function it is) and then each is built with
     nothing said (`print`, its fingerprint). After every build and every footprint asked, by any structure's check, every
     structure's own properties are read again (`held`), so what changes is said at the first moment it is seen, with what
     was being done then, once for each structure and property. And after ALL of them have been checked, every structure's
     own properties are read again and each is built again with nothing said, and both are compared with what was written
     down first: a structure checked before the one that leaks into it would otherwise never be asked again. Measured
     against the shape's properties themselves, a leak would move both sides of every comparison together and pass */
  const told = o => { try { const j = JSON.stringify(o); return j === undefined ? String(o) : j; } catch (err) { return String(o); } };
  const fns = new Map(), fnId = v => { if (!fns.has(v)) fns.set(v, fns.size + 1); return fns.get(v); };
  const kind = (key, v) => typeof v === 'number' ? 'n:' + (Object.is(v, -0) ? '-0' : String(v)) : typeof v === 'string' ? 's:' + v : v === undefined ? 'u:'
    : typeof v === 'function' ? 'f:' + fnId(v) : typeof v === 'symbol' || typeof v === 'bigint' ? typeof v + ':' + String(v) : v;
  const writ = v => { try { return JSON.stringify(v, kind); } catch (err) { return 'unreadable (' + err.message + ')'; } };
  const shown = v => typeof v === 'function' ? 'a function' : told(v);
  const ownOf = fn => { const o = {}; Object.keys(fn).forEach(p => { let v; try { v = fn[p]; o[p] = { w: writ(v), s: shown(v) }; } catch (err) { o[p] = { w: 'unreadable', s: 'unreadable (' + err.message + ')' }; } }); return o; };
  const NAME = 'Los Jacarandas';   /* the name every structure is built with, and handed to its own check to try beside its other settings */
  const first = {}, print = {}, gone = new Set();
  names.forEach(k => { const fn = SHAPES[k]; first[k] = { fn, own: ownOf(fn), span: Array.isArray(fn.span) ? fn.span.slice() : fn.span, at: fn.at }; });
  const held = (when, by) => names.forEach(m => { const was = first[m], fn = SHAPES[m], whose = 'the structure SHAPES.' + m + ': ' + (by === undefined || by === m ? when : 'while SHAPES.' + by + ' was checked (' + when + ')');
    if (fn !== was.fn) { if (!gone.has(m)) { gone.add(m); R.push(whose + ', the shape library holds another thing under its name (SHAPES.' + m + ' is ' + (typeof fn) + ', not the shape it held before anything was built)'); } return; }
    const now = ownOf(fn);
    [...new Set(Object.keys(was.own).concat(Object.keys(now)))].forEach(p => { const a = was.own[p], b = now[p];
      if (a && b && a.w === b.w || gone.has(m + '.' + p)) return; gone.add(m + '.' + p);
      R.push(whose + ', ' + (!b ? 'its own ' + p + ' (SHAPES.' + m + '.' + p + ') is gone, and before anything was built it was ' + a.s
        : !a ? 'it has an own ' + p + ' (SHAPES.' + m + '.' + p + ') of ' + b.s + ' it did not have before anything was built'
        : b.s === a.s ? 'its own ' + p + ' (SHAPES.' + m + '.' + p + ') is another ' + (b.s === 'a function' ? 'function' : b.s) + ' than the one it held before anything was built'
        : 'its own ' + p + ' (SHAPES.' + m + '.' + p + ') reads ' + b.s + ', and before anything was built it was ' + a.s) +
        ': what a build or a footprint asked leaves in the shape itself' + (p === 'span' ? ', and a world lays it by that span' : p === 'at' ? ', and a world stands it by that' : '')); }); });
  const fresh = k => { let q; try { q = SHAPES[k]({}); } catch (err) { return { w: 'throws: ' + err.message, n: 0, parts: [], each: [] }; }
    return { w: writ(q), n: Array.isArray(q) ? q.length : 0, parts: Array.isArray(q) ? q.map(p => p && p.part) : [], each: Array.isArray(q) ? q.map(writ) : [] }; };
  names.forEach(k => { print[k] = fresh(k); held('built with nothing said, before any structure was checked', k); });
  for (const k of names) {
    const fn = SHAPES[k], say = s => R.push('the structure SHAPES.' + k + ': ' + s);
    if (!files.includes(k)) say('nothing measures it — it has no test/structures/' + k + '.js');
    if (bound.includes(k)) say('a letter binds it (SHAPEBIND), so a world could lay it on one tile, and it covers several');
    const sp0 = first[k].span;
    if (!Array.isArray(sp0) || sp0.length !== 2 || !sp0.every(v => typeof v === 'number' && isFinite(v) && v > 0)) { say('its span is ' + JSON.stringify(sp0) + ', and a span is [w, d], two sizes in tiles'); continue; }
    if (!AT.includes(first[k].at)) say('it says it stands at ' + JSON.stringify(first[k].at) + ', and a structure stands at one of ' + AT.join(', '));
    /* every question below is asked of its span and where it stands as they were before anything was built (`first`, the span
       copied and frozen), and its own check is handed `held` to read every structure again after what else it asks, such as
       a footprint at a setting */
    const sp = Object.freeze(sp0.slice());
    const build = o => { const q = fn(o); held('built with ' + told(o), k); return q; };
    let ps, again, named;
    try { ps = build({}); again = build({}); named = build({ name: NAME }); } catch (e) { say('it throws when it is built: ' + e.message); continue; }
    if (!Array.isArray(ps) || !ps.length) { say('it builds ' + JSON.stringify(ps) + ', not a list of parts'); continue; }
    if (JSON.stringify(ps) !== JSON.stringify(again)) say('built twice, it is not the same thing twice');
    const bare = q => JSON.stringify(q.map(p => { const c = Object.assign({}, p); delete c.text; return c; }));
    if (bare(ps) !== bare(named)) say('given a name it builds something else, and a name changes nothing but the words on it');
    /* what is open to the sky, asked of any build of it (skyCheck, above): by the questions below and by its own check (`skyFaults`) */
    const covered = Array.isArray(fn.covered) ? fn.covered : [], skyFaults = q => skyCheck(q, sp[0], sp[1], covered, q2 => B.t3BakeParts(q2, h => h));
    /* the questions every build of it answers: the bare one here, and each build its own check makes with other words (`judge`) */
    const judge = (ps, say) => {
    ps.forEach((p, i) => {
      if (!kinds.includes(p.s || 'box')) say('its part ' + i + ' is a "' + p.s + '", which the builder does not know');
      Object.keys(p).forEach(key => { if ((typeof p[key] === 'number' || NUM.includes(key)) && !(typeof p[key] === 'number' && isFinite(p[key])))
        say('its part ' + i + ' (' + p.part + ') says ' + key + ' is ' + JSON.stringify(p[key]) + (typeof p[key] === 'number' ? '' : ', ' + typeof p[key] + ' and not a number')); });
    });
    const nameless = ps.filter(p => typeof p.part !== 'string' || !p.part).length;
    if (nameless) say(nameless + ' of its parts do not say what they are (part)');
    const before = B.notes.length, e = ext(ps);
    if (B.notes.length > before) say('the builder noted ' + B.notes.slice(before).join('; '));
    if (Math.abs(e.lo) > 0.005) say('its lowest point is at ' + f3(e.lo) + ' — a structure stands on the floor (0)');
    const [w, d] = sp;
    if (e.x0 < -w / 2 - 0.001 || e.x1 > w / 2 + 0.001 || e.z0 < -d / 2 - 0.001 || e.z1 > d / 2 + 0.001)
      say('it reaches out of its own span (' + w + ' by ' + d + '): x ' + f3(e.x0) + ' to ' + f3(e.x1) + ', z ' + f3(e.z0) + ' to ' + f3(e.z1));
    const sky = skyOf(ps, w, d, q => B.t3BakeParts(q, h => h));
    skyFaults(ps).forEach(say);
    return { e, sky }; };
    const { e, sky } = judge(ps, say);
    C.push(k + ' ' + e.tris);
    let own; try { own = require(path.join(DIR, k + '.js')); } catch (err) { if (files.includes(k)) say('test/structures/' + k + '.js does not load: ' + err.message); continue; }
    if (typeof own !== 'function') { say('test/structures/' + k + '.js is not a function of the parts'); continue; }
    const of = key => ps.filter(p => p.part === key);
    const out = own({ ps, e, of, ext, f3, lum, M, span: sp, at: first[k].at, named, name: NAME, build, held: when => held(when, k), shape: fn, sky, geo,
      skyFaults, skyOver: (q, w2, d2) => skyCheck(q, w2, d2, covered, q2 => B.t3BakeParts(q2, h => h)), shapes: SHAPES, bake: q => B.t3BakeParts(q, h => h), judge: q => { const r = []; judge(q, t => r.push(t)); return r; } });
    if (!Array.isArray(out)) say('test/structures/' + k + '.js answered ' + JSON.stringify(out) + ', not a list of what is wrong');
    else out.forEach(s => say(s));
    held('after its own check (test/structures/' + k + '.js) built it and asked what it asks', k);
    /* THE FOOTPRINT IT HANDS OUT IS THE CALLER'S. Told nothing and told {}, a caller changes the footprint it was handed and
       adds to it: the shape's own span (read by `held`) and the footprint asked again are what they were. A footprint that
       hands out the span itself, or one list to every caller, would let any caller rewrite where a world lays it */
    if (typeof fn.spanOf === 'function') [[undefined, 'nothing said'], [{}, 'empty settings ({})']].forEach(([o, s]) => {
      let v, again_; try { v = fn.spanOf(o); } catch (err) { say('asked its footprint with ' + s + ', it throws: ' + err.message); return; }
      if (v !== null && typeof v === 'object') try { v[0] = 9; v[1] = 9; if (Array.isArray(v)) v.push(9); } catch (err) { /* a footprint handed out frozen cannot be changed, and that is fine */ }
      held('a caller changed the footprint it was handed with ' + s + ' (spanOf)', k);
      try { again_ = fn.spanOf(o); } catch (err) { say('asked its footprint with ' + s + ' again, it throws: ' + err.message); return; }
      if (JSON.stringify(again_) !== JSON.stringify(sp)) say('asked its footprint with ' + s + ' again, after a caller changed the one it was handed, it says ' + told(again_) +
        ', and with nothing said it is ' + JSON.stringify(sp) + ': the footprint it hands out is shared with whoever asked before'); });
  }
  /* AFTER EVERY STRUCTURE WAS CHECKED: every structure's own properties read again, and each built again with nothing said,
     both against what was written down before anything was built */
  held('after every structure was checked');
  names.forEach(k => { if (gone.has(k)) return; const was = print[k], now = fresh(k); held('built with nothing said after every structure was checked', k);
    if (now.w === was.w) return;
    const i = now.each.findIndex((p, j) => p !== was.each[j]);
    R.push('the structure SHAPES.' + k + ': built with nothing said after every structure was checked, it is not what it built with nothing said before anything was built (' +
      (now.n !== was.n ? was.n + ' parts then, ' + now.n + ' now' : 'the same ' + now.n + ' parts') + (i >= 0 ? ', the first that differs part ' + i + ' (' + (i < now.n ? now.parts[i] : 'gone') + ')' : '') +
      '): something a build left behind, in the shape library or in a structure\'s own properties, changes what it builds from then on, and a world builds it after others'); });
  return { R: [...new Set(R)], C, names };   /* a fault true of several like parts is said once */
}

if (require.main === module) {
  const { R, C, names } = check();
  if (C.length) console.log('COUNT-ONLY: the structures, triangles each: ' + C.join(', '));
  if (R.length) { R.forEach(s => console.log('FAIL — ' + s)); process.exit(1); }
  console.log('OK — ' + names.length + ' structure(s) built, on the floor, inside their spans, and measured: ' + names.join(', '));
}
module.exports = { check, skyCheck };
