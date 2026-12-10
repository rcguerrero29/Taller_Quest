#!/usr/bin/env node
/* THE WALKWAY'S STRUCTURES — the check (engine/shapes.js, grep "THE WALKWAY'S STRUCTURES"). Plain node, no browser:
   `node test/structures.js`.

   A structure is a piece of the engine's shape library bigger than a tile (a canopy, a porch, an arcade …): a function in
   SHAPES that says its footprint (`span`, [w, d] in tiles) and where it stands (`at`). No letter binds one, so no world
   lays one; this check and the test page (test/structures.html) are all that build them today. The shape library is read
   from engine/shapes.js and every structure is baked through the engine's own shape builder (cut out of engine/engine3d.js
   by test/lib/parts.js) on vendor/three.min.js, so what is measured is what a camera would be handed.

   1 · EVERY STRUCTURE, the same questions. There is at least one (nothing to measure is a red, not a pass); none is bound to
       a letter; its span is two sizes and `at` one of the three places; it builds, and builds the same twice, and the same
       with a name or without one but for the name; every part is a primitive the builder knows, every number in it is a
       number, and every part says what it is (`part`); the builder notes no fault; its lowest point is on the floor; and
       nothing of it reaches out of its own span. And what is open to the sky on top is a part of its own that says so (`top`),
       so a later layer laid on what is uppermost (snow) can find it: at least one, and nothing lies on it but what stands on
       it (no part marked top is under another part's foot by more than a sliver of its own area). What the sky sees is
       measured, not guessed: every part is baked alone, every triangle of it is laid on a grid of 0.02 (3.6 cm) over the span, and
       each point of the grid keeps the part whose surface is uppermost there (`sky`). Any part uppermost over 0.005 or more
       (a square of about 13 cm in the world, the size of a hand) is open to the sky and must say `top`; smaller than that,
       a lamp's cap or a rivet, snow would not find it worth a layer. The per-structure checks are handed `sky` too.
   2 · EACH STRUCTURE ITS OWN, in test/structures/<its name>.js: a function handed the built parts, what is measured of
       them, and the structure itself to build again with other words, which answers with what is wrong, each in a sentence. Its numbers are the person's and the world's (a person
       about 1.0 tall, a tile 1.0, 1.8 m in the world that will use them), never the structure's own. Every structure must
       have one and every one must name a structure: a structure nobody measures is a red.
   3 · COUNT-ONLY, the triangles each structure costs. */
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
const SKYCELL = 0.02, OPEN = 0.005;   /* the grid the sky is read on, and the least of a part's top a later layer looks for */

/* WHAT THE SKY SEES of a structure: over its span, on a grid of SKYCELL, the height of the uppermost surface at each point and
   whose part it is, each part baked alone through the engine's builder (`bake`), so a part turned or pitched is read as it is
   drawn. Upright faces are seen edge-on from above and lay nothing. `area[i]` is how much of the span part i is uppermost
   over; `each(f)` calls f(x, z, y, i) at every point, i the part uppermost there (-1 where the sky sees the floor). */
function skyOf(ps, w, d, bake) {
  const x0 = -w / 2, z0 = -d / 2, nx = Math.ceil(w / SKYCELL), nz = Math.ceil(d / SKYCELL);
  const Y = new Float64Array(nx * nz).fill(-Infinity), W = new Int32Array(nx * nz).fill(-1);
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
        const y = ay + u * (by - ay) + v * (cy - ay), c = ii * nz + jj; if (y > Y[c] + 1e-7) { Y[c] = y; W[c] = i; } } } });
  const area = new Float64Array(ps.length); W.forEach(i => { if (i >= 0) area[i] += SKYCELL * SKYCELL; });
  const each = f => { for (let ii = 0; ii < nx; ii++) for (let jj = 0; jj < nz; jj++) { const c = ii * nz + jj; f(x0 + (ii + 0.5) * SKYCELL, z0 + (jj + 0.5) * SKYCELL, Y[c], W[c]); } };
  return { cell: SKYCELL, area, each };
}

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
  for (const k of names) {
    const fn = SHAPES[k], say = s => R.push('the structure SHAPES.' + k + ': ' + s);
    if (!files.includes(k)) say('nothing measures it — it has no test/structures/' + k + '.js');
    if (bound.includes(k)) say('a letter binds it (SHAPEBIND), so a world could lay it on one tile, and it covers several');
    const sp = fn.span;
    if (!Array.isArray(sp) || sp.length !== 2 || !sp.every(v => typeof v === 'number' && isFinite(v) && v > 0)) { say('its span is ' + JSON.stringify(sp) + ', and a span is [w, d], two sizes in tiles'); continue; }
    if (!AT.includes(fn.at)) say('it says it stands at ' + JSON.stringify(fn.at) + ', and a structure stands at one of ' + AT.join(', '));
    let ps, again, named;
    try { ps = fn({}); again = fn({}); named = fn({ name: 'Los Jacarandas' }); } catch (e) { say('it throws when it is built: ' + e.message); continue; }
    if (!Array.isArray(ps) || !ps.length) { say('it builds ' + JSON.stringify(ps) + ', not a list of parts'); continue; }
    if (JSON.stringify(ps) !== JSON.stringify(again)) say('built twice, it is not the same thing twice');
    const bare = q => JSON.stringify(q.map(p => { const c = Object.assign({}, p); delete c.text; return c; }));
    if (bare(ps) !== bare(named)) say('given a name it builds something else, and a name changes nothing but the words on it');
    ps.forEach((p, i) => {
      if (!kinds.includes(p.s || 'box')) say('its part ' + i + ' is a "' + p.s + '", which the builder does not know');
      Object.keys(p).forEach(key => { if (typeof p[key] === 'number' && !isFinite(p[key])) say('its part ' + i + ' (' + p.part + ') says ' + key + ' is ' + p[key]); });
    });
    const nameless = ps.filter(p => typeof p.part !== 'string' || !p.part).length;
    if (nameless) say(nameless + ' of its parts do not say what they are (part)');
    const before = B.notes.length, e = ext(ps);
    if (B.notes.length > before) say('the builder noted ' + B.notes.slice(before).join('; '));
    if (Math.abs(e.lo) > 0.005) say('its lowest point is at ' + f3(e.lo) + ' — a structure stands on the floor (0)');
    const [w, d] = sp;
    if (e.x0 < -w / 2 - 0.001 || e.x1 > w / 2 + 0.001 || e.z0 < -d / 2 - 0.001 || e.z1 > d / 2 + 0.001)
      say('it reaches out of its own span (' + w + ' by ' + d + '): x ' + f3(e.x0) + ' to ' + f3(e.x1) + ', z ' + f3(e.z0) + ' to ' + f3(e.z1));
    const tops = ps.filter(p => p.top);
    if (!tops.length) say('none of its parts is marked as open to the sky on top (top), so nothing laid on it later could find its top surfaces');
    tops.forEach(t => { const te = ext([t]);
      const over = ps.filter(p => !p.top && p !== t && (() => { const q = ext([p]); const ox = Math.min(q.x1, te.x1) - Math.max(q.x0, te.x0), oz = Math.min(q.z1, te.z1) - Math.max(q.z0, te.z0);
        return ox > 0 && oz > 0 && ox * oz > 0.5 * (te.x1 - te.x0) * (te.z1 - te.z0) && q.lo >= te.hi - 0.02 && q.lo < te.hi + 0.5 && (q.x1 - q.x0) * (q.z1 - q.z0) > 0.5 * (te.x1 - te.x0) * (te.z1 - te.z0); })());
      if (over.length) say('its ' + t.part + ' is marked open to the sky on top, and its ' + over[0].part + ' covers it'); });
    const sky = skyOf(ps, w, d, q => B.t3BakeParts(q, h => h)), bare_ = {};
    ps.forEach((p, i) => { if (!p.top && sky.area[i] >= OPEN) (bare_[p.part] = bare_[p.part] || []).push(sky.area[i]); });
    Object.entries(bare_).forEach(([n, a]) => say((a.length === 1 ? 'its ' + n + ' is' : a.length + ' of its ' + n + ' parts are') + ' uppermost, open to the sky, over ' +
      a.map(f3).join(', ') + ' (' + f3(OPEN) + ' or more) and ' + (a.length === 1 ? 'does' : 'do') + ' not say so (top), so a later layer laid on what is uppermost would not find ' + (a.length === 1 ? 'it' : 'them')));
    C.push(k + ' ' + e.tris);
    let own; try { own = require(path.join(DIR, k + '.js')); } catch (err) { if (files.includes(k)) say('test/structures/' + k + '.js does not load: ' + err.message); continue; }
    if (typeof own !== 'function') { say('test/structures/' + k + '.js is not a function of the parts'); continue; }
    const of = key => ps.filter(p => p.part === key);
    const out = own({ ps, e, of, ext, f3, lum, M, span: sp, at: fn.at, named, build: o => fn(o), sky });
    if (!Array.isArray(out)) say('test/structures/' + k + '.js answered ' + JSON.stringify(out) + ', not a list of what is wrong');
    else out.forEach(s => say(s));
  }
  return { R: [...new Set(R)], C, names };   /* a fault true of several like parts is said once */
}

if (require.main === module) {
  const { R, C, names } = check();
  if (C.length) console.log('COUNT-ONLY: the structures, triangles each: ' + C.join(', '));
  if (R.length) { R.forEach(s => console.log('FAIL — ' + s)); process.exit(1); }
  console.log('OK — ' + names.length + ' structure(s) built, on the floor, inside their spans, and measured: ' + names.join(', '));
}
module.exports = { check };
