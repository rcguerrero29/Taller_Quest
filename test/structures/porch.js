/* THE PORCH's own measures (engine/shapes.js, grep "THE PORCH"; asked by test/structures.js). The numbers are the person's
   and the street's: under a one-storey row of shops (6.75 m) to the tops of its finials; a person walks in through the front
   and through the open side without stooping (a clear 2.1 m, more under the arch); its back on the shop front behind it.
   PLANTED (2026-12-12, each alone in a copy outside the repository, run there as `node test/structures.js`, each red): the
   piers in the base's colour ("its pier 0 is #CDBB98, and its piers are cream"); the window's flat pane at an `a` of 0.9
   ("has a 0.9, and its glass is as clear as it was built or clearer"); the doorway 0.72 m wide ("its doorway is 0.400 wide"); the back finials raised 0.1 ("floats 0.098 over what is
   under it"); the porch refusing in no sentence ("it says nothing of refusing it"); the wall under the window raised over
   the glass ("its window is walled up behind its glass"). */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
/* THE PORCH AS IT WAS BUILT before it took a setting for its walled side or its finials (claude/piece-porch at 2d676db): the
   fingerprint (sha256) of its parts written out (JSON) when it is asked for nothing new, on each side. A porch asked for
   nothing new is that porch, byte for byte; a change to it is a new decision, and its fingerprint is written here again then. */
const AS_BUILT = [[{}, '7b1ba9db4ec307b82ea6320ad43309a432f4122b12c2bcb1cfb031fcc4e63835'],
                  [{ side: -1 }, 'e61ebf8f646d1a3ceaebe5657fe3cc5512680fe5b74251174d54404bf5188202']];
/* THE WINDOW AS IT WAS BUILT (claude/piece-porch-openings at 25b1854, the porch told a window, on either side): the numbers its
   window is measured by. Each was read off that porch and is WRITTEN HERE, not read off the porch being measured, because a
   number read off the thing it measures moves with the fault (a frame made into a plate is its own widest bar, and dark glass
   its own colour). A change to the window that moves one of these is a new decision, and the number here is written again then.
     open      the share of the glass's box, seen straight through the wall, that nothing solid stands in (the rest is the wall,
               the ring and the voussoirs round the corners of its round head): 0.920 as built
     clear     the share of that opening the frame leaves clear, seen straight through the wall: 0.819 as built
     bar       how wide the frame's widest bar is across the opening, the smaller of its two sizes in the wall's plane: 0.025
               (about 4.5 cm), every bar as built
     glassA    how see-through the glass is, its `a`: 0.5 as built; no piece of glass is less see-through than that
     glassRGB  the glass's colour, its red, green and blue: a grey blue as built
   A share may fall short of the porch as built by SHARE_TOL (0.02, two hundredths), THE BUILDER'S CHOICE: room for a frame
   redrawn a little stouter, none for a bar or a plate added across the glass. A bar may be 0.002 (about 4 mm) wider. */
const WINDOW = Object.freeze({ open: 0.920, clear: 0.819, bar: 0.025, glassA: 0.5, glassRGB: Object.freeze([124, 149, 161]) });
const SHARE_TOL = 0.02;
/* HOW FAR EACH PART OF THE WALLED SIDE STANDS PAST A FACE OF ITS WALL, as built, by its name: the courses none, the ring of the
   window's arch none, its voussoirs 0.015 (they stand proud of the wall, as the porch's arches' do), the window's sill 0.04, the
   doorway's frame 0.03 (its keystone; its jambs and head 0.02), the glass and the frame none (they sit inside it). The wall's two
   faces are the plain wall's, read off the porch built for nothing, which AS_BUILT above holds byte for byte. A part of the
   walled side whose name is not here is refused, not passed: a new part is a new decision, and its line is written here then. */
const OVER = Object.freeze({ wall: 0, 'door frame': 0.03, 'window sill': 0.04, 'window ring': 0, 'window voussoir': 0.015, 'window glass': 0, 'window frame': 0 });
/* WHAT IS SEEN STRAIGHT THROUGH A WALL that stands across x: over a stretch of the wall's plane (z along it, y up it), on a grid
   of SEE (0.005, about 9 mm), which cells a line straight through the wall (along x) meets a part on, between x0 and x1. Each
   part is baked through the engine's own builder (`bake`), so a part turned, pitched or round is read as it is drawn, every
   triangle of it, and not as the box it fills: the line meets a part where it crosses one of its triangles inside x0 to x1, or
   where it crosses it on both sides of that stretch (a part deeper than the stretch). A part whose box does not reach the
   stretch is not baked. Answers `hit` (one per cell, 1 where the line meets a part) and `each(f)`, which calls f(z, y, cell). */
const SEE = 0.005;
function seenThrough(parts, bake, ext, x0, x1, z0, z1, y0, y1) {
  const nz = Math.max(1, Math.round((z1 - z0) / SEE)), ny = Math.max(1, Math.round((y1 - y0) / SEE)), cz = (z1 - z0) / nz, cy = (y1 - y0) / ny;
  const hit = new Uint8Array(nz * ny);
  parts.forEach(p => { const b = ext([p]); if (b.x1 < x0 || b.x0 > x1 || b.z1 < z0 || b.z0 > z1 || b.hi < y0 || b.lo > y1) return;
    const a = bake([p]).pos, lo = new Float64Array(nz * ny).fill(Infinity), hi = new Float64Array(nz * ny).fill(-Infinity), inn = new Uint8Array(nz * ny);
    for (let t = 0; t < a.length; t += 9) {
      const ax = a[t], ay = a[t + 1], az = a[t + 2], bx = a[t + 3], by = a[t + 4], bz = a[t + 5], qx = a[t + 6], qy = a[t + 7], qz = a[t + 8];
      const det = (bz - az) * (qy - ay) - (qz - az) * (by - ay); if (Math.abs(det) < 1e-12) continue;   /* a face seen edge-on lays nothing */
      const i0 = Math.max(0, Math.ceil((Math.min(az, bz, qz) - z0) / cz - 0.5)), i1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, qz) - z0) / cz - 0.5));
      const j0 = Math.max(0, Math.ceil((Math.min(ay, by, qy) - y0) / cy - 0.5)), j1 = Math.min(ny - 1, Math.floor((Math.max(ay, by, qy) - y0) / cy - 0.5));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const pz = z0 + (i + 0.5) * cz, py = y0 + (j + 0.5) * cy;
        const u = ((pz - az) * (qy - ay) - (qz - az) * (py - ay)) / det, v = ((bz - az) * (py - ay) - (pz - az) * (by - ay)) / det;
        if (u < -1e-9 || v < -1e-9 || u + v > 1 + 1e-9) continue;
        const x = ax + u * (bx - ax) + v * (qx - ax), c = i * ny + j;
        if (x >= x0 && x <= x1) inn[c] = 1; if (x < lo[c]) lo[c] = x; if (x > hi[c]) hi[c] = x; } }
    for (let c = 0; c < hit.length; c++) if (inn[c] || (lo[c] < x0 && hi[c] > x1)) hit[c] = 1; });
  const each = f => { for (let i = 0; i < nz; i++) for (let j = 0; j < ny; j++) f(z0 + (i + 0.5) * cz, y0 + (j + 0.5) * cy, i * ny + j); };
  return { hit, each };
}
/* the porch's four corners, by the compass (east is +x, the front +z) */
const CORNERS = ['front-west', 'front-east', 'back-west', 'back-east'];
/* settings the porch must refuse, each falling back to the porch as it is when asked for nothing new: a word it does not
   know, a name its own table's prototype would answer, a thing that is not a word, a list that is not a list or is too long */
const sparse = []; sparse[2] = 'front-east';
const BAD = [{ wall: 'Door' }, { wall: 'doorway' }, { wall: '' }, { wall: ' door' }, { wall: '__proto__' }, { wall: 'constructor' }, { wall: 'toString' },
  { wall: 1 }, { wall: null }, { wall: true }, { wall: ['door'] }, { wall: {} }, { wall: new String('door') },   // eslint-disable-line no-new-wrappers
  { finials: 'front-east' }, { finials: null }, { finials: 4 }, { finials: { 0: 'back-east', length: 1 } }, { finials: ['middle'] }, { finials: ['front-east', 'middle'] },
  { finials: ['__proto__'] }, { finials: ['constructor'] }, { finials: ['hasOwnProperty'] }, { finials: ['FRONT-EAST'] }, { finials: ['east'] },
  { finials: [1] }, { finials: [null] }, { finials: [['back-east']] }, { finials: sparse },
  { finials: ['front-east', 'front-east', 'front-west', 'front-west', 'back-east'] }];
module.exports = (arg) => {
  const { ext, f3, M, span, build, geo, lum, skyFaults, bake } = arg, R = [], [w, d] = span;
  R.push(...measure(arg, { finials: true }));
  /* the porch's settings, read off the engine's own library (its `refused`, which says in a sentence what it will not do) */
  let lib = null;
  try { lib = new Function(fs.readFileSync(path.join(__dirname, '..', '..', 'engine', 'shapes.js'), 'utf8') + '\n;return SHAPES;')(); } catch (err) { R.push('engine/shapes.js did not load: ' + err.message); }
  const refused = lib && lib.porch && typeof lib.porch.refused === 'function' ? lib.porch.refused : null;
  if (!refused) R.push('it says nothing of what it refuses (SHAPES.porch.refused, a sentence for each setting it will not take)');
  const J = q => JSON.stringify(q), said = o => J(o, (k, v) => v === undefined ? 'undefined' : v) + (Array.isArray(o.finials) && o.finials.length !== Object.keys(o.finials).length ? ' (a list with a gap)' : '');
  const sides = [1, -1], at = s => s === 1 ? {} : { side: -1 }, base = { 1: build({}), '-1': build({ side: -1 }) };
  /* 1 · ASKED FOR NOTHING NEW, it is the porch it was */
  AS_BUILT.forEach(([o, h]) => { const got = crypto.createHash('sha256').update(J(build(o))).digest('hex');
    if (got !== h) R.push('told ' + J(o) + ' and nothing new, it is not the porch it was before it took a wall or finials setting (its parts\' fingerprint is ' + got.slice(0, 12) + '…, and was ' + h.slice(0, 12) + '…)'); });
  sides.forEach(s => {
    const as = Object.assign({ wall: 'plain', finials: ['front-west', 'front-east'] }, at(s));
    if (J(build(as)) !== J(base[s])) R.push('told ' + J(as) + ', which is what it does when asked for nothing, it builds something else');
    /* 2 · A SETTING IT DOES NOT KNOW falls back to the porch as it is, and is refused in a sentence */
    BAD.forEach(b => { const o = Object.assign({}, b, at(s)); let got;
      try { got = build(o); } catch (err) { R.push('told ' + said(o) + ', it throws (' + err.message + '), and a setting it does not know leaves it as it is'); return; }
      if (J(got) !== J(base[s])) R.push('told ' + said(o) + ', it builds something other than the porch as it is, and a setting it does not know leaves it as it is');
      if (refused && s === 1) { const r = refused(o); if (!Array.isArray(r) || !r.length || !r.every(t => typeof t === 'string' && t.length > 20)) R.push('told ' + said(o) + ', it says nothing of refusing it (refused gave ' + J(r) + ')'); } });
    [Object.create({ wall: 'door' }), Object.create({ finials: ['back-east'] })].forEach(o => { if (s === -1) o.side = -1;
      if (J(build(o)) !== J(base[s])) R.push('handed a setting it does not own (' + J(Object.getPrototypeOf(o)) + ', on the prototype of what it is handed), it took it, and it reads only what it is handed itself'); });
  });
  /* WHAT ITS COMMENT PROMISES of a prototype, it does: the comment over the porch (WHAT IT MAY BE TOLD) lists its settings, and
     where it says a setting is read only off what it is handed itself ("never off a prototype"), that setting handed on a
     prototype leaves the porch as it is. A sentence that names no setting but says "each", "every" or "all" means all of them. */
  const TRY = { side: { side: -1 }, wall: { wall: 'door' }, finials: { finials: ['back-east'] } };   /* each one away from what it is told by default */
  let doc = '';
  try { const src = fs.readFileSync(path.join(__dirname, '..', '..', 'engine', 'shapes.js'), 'utf8'), i = src.indexOf('WHAT IT MAY BE TOLD'); if (i >= 0) doc = src.slice(i, src.indexOf('*/', i)); } catch (err) { /* said below */ }
  const listed = [...doc.matchAll(/^\s{4,}([a-z]+)\s{2,}\S/gm)].map(m => m[1]);
  if (!doc || J(listed) !== J(Object.keys(TRY))) R.push('the comment over the porch does not list its settings (WHAT IT MAY BE TOLD: side, wall, finials), so what it promises of them cannot be checked; it listed ' + J(listed));
  doc.replace(/\s+/g, ' ').split(/(?<=[.;])\s/).filter(t => /never off a prototype/.test(t)).forEach(t => {
    const named = listed.filter(n => t.includes('`' + n + '`')), own = named.length ? named : /\b(each|every|all)\b/i.test(t) ? listed : [];
    if (!own.length) R.push('the comment over the porch says something is never read off a prototype without saying which setting: "' + t + '"');
    own.filter(n => Object.prototype.hasOwnProperty.call(TRY, n)).forEach(n => { const o = TRY[n];
      if (J(build(Object.create(o))) !== J(base[1])) R.push('its comment says ' + n + ' is never read off a prototype ("' + t + '"), and handed ' + J(o) + ' on the prototype of what it is handed, it takes it'); }); });
  /* and `side` handed on a prototype is taken as it always was (the porch as built took it; a caller that hands one gets what it got) */
  if (J(build(Object.create({ side: -1 }))) !== J(base[-1])) R.push('handed side -1 on the prototype of what it is handed, it builds something other than it did before these settings came (the porch as built took it)');
  if (refused) {
    const r = refused({ finials: ['front-east', 'middle'] });
    if (!Array.isArray(r) || !r.some(t => /middle/.test(t) && CORNERS.every(c => t.includes(c)))) R.push('told finials ["front-east","middle"], its sentence does not name the corner it has not got (middle) and the four it has');
    [{}, { side: -1 }, { wall: 'plain' }, { wall: 'door' }, { wall: 'window' }, { finials: [] }, { finials: CORNERS.slice() }, ...CORNERS.map(c => ({ finials: [c] })), null, undefined]
      .forEach(o => { let r; try { r = refused(o); } catch (err) { r = err.message; } if (!Array.isArray(r) || r.length) R.push('told ' + J(o) + ', a setting it takes, it says it refuses it: ' + J(r)); });
  }
  /* what is measured of each part, once (its box as the builder draws it) */
  const boxes = new Map(), box = p => { if (!boxes.has(p)) boxes.set(p, ext([p])); return boxes.get(p); };
  const bmid = q => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 });
  /* every porch it builds is sound as the structures check asks of the one it builds for nothing: named parts, numbers that are
     numbers, on the floor and inside its span; and the rest of the porch's own measures hold */
  const sound = (o, q) => { const k = 'told ' + J(o) + ', ';
    if (!Array.isArray(q) || !q.length) { R.push(k + 'it builds no list of parts'); return false; }
    q.forEach((p, i) => { if (typeof p.part !== 'string' || !p.part) R.push(k + 'its part ' + i + ' does not say what it is (part)');
      ['x', 'y', 'z', 'w', 'h', 'd', 'r', 'rt', 'rb', 't', 'arc', 'rx', 'ry', 'rz', 'sx', 'sy', 'sz', 'a'].forEach(n => { if (n in p && !(typeof p[n] === 'number' && isFinite(p[n]))) R.push(k + 'its part ' + i + ' (' + p.part + ') says ' + n + ' is ' + J(p[n])); }); });
    const x = ext(q);
    if (Math.abs(x.lo) > 0.005) R.push(k + 'its lowest point is at ' + f3(x.lo) + ', and it stands on the floor (0)');
    if (x.x0 < -w / 2 - 0.001 || x.x1 > w / 2 + 0.001 || x.z0 < -d / 2 - 0.001 || x.z1 > d / 2 + 0.001) R.push(k + 'it reaches out of its span (' + w + ' by ' + d + ')');
    if (J(q) !== J(build(o))) R.push(k + 'built twice, it is not the same thing twice');
    /* what of it is open to the sky says so (top), asked of this build as the structures check asks it of the porch built for
       nothing: a finial on a back corner, a doorway's frame or a window's sill is as much under snow as the roof */
    if (typeof skyFaults !== 'function') R.push('the structures check hands no sky check (skyFaults), so what of each porch it builds is open to the sky is not asked');
    else skyFaults(q).forEach(t => R.push(k + t));
    return true; };
  const again = (o, opt) => { const q = build(o), of2 = n => q.filter(p => p.part === n);
    measure(Object.assign({}, arg, { ps: q, e: ext(q), of: of2 }), Object.assign({ side: o.side }, opt)).forEach(t => R.push('told ' + J(o) + ', ' + t)); return q; };
  /* 3 · THE WALLED SIDE: plain, a doorway or a window, always where the arch is not */
  const WALLOWN = p => p.part === 'wall' || /^(door|window) /.test(p.part);
  sides.forEach(s => {
    /* the walled side's line: between its two piers, front and back, on the side away from the narrow arch (read off the piers,
       not off the wall, so a wall that stops short is seen) */
    const pw = base[s].filter(p => p.part === 'pier').map(p => ext([p])).filter(q => -s * (q.x0 + q.x1) / 2 > 0).sort((a, b) => a.z0 - b.z0);
    if (pw.length !== 2) { R.push('its walled ' + (s === 1 ? 'west' : 'east') + ' side has ' + pw.length + ' piers, and it is walled between two, front and back'); return; }
    const wl = { z0: pw[0].z1, z1: pw[1].z0 }, wx = (pw[0].x0 + pw[0].x1) / 2, wz = (wl.z0 + wl.z1) / 2, sideName = s === 1 ? 'west' : 'east';
    const inLine = (p, half) => { const q = box(p); return q.x1 > wx - half && q.x0 < wx + half; };
    /* where along the walled side a person walks through: no part but the floor between ankle height and 2.1 m. Asked "is the
       wall shut?" it looks at the wall's line (a gap in the wall is a gap whatever stands beyond it); asked "can a person walk
       through?" it looks along the whole way through, from the porch's outer edge on that side, through the wall's whole
       thickness, to half a tile inside, so a door leaf set in the wall's depth or hung on either face of it shuts the way */
    const through = { x0: Math.min(-s * w / 2, wx + s * 0.5), x1: Math.max(-s * w / 2, wx + s * 0.5) };
    const inWay = p => { const b = box(p); return b.x1 > through.x0 && b.x0 < through.x1; };
    const ways = (q, walk) => { const stops = q.filter(p => p.part !== 'floor' && (walk ? inWay(p) : inLine(p, 0.1))).map(box).filter(b => b.hi > 0.06 && b.lo < M(2.1) - 0.002), runs = [];
      let cur = null;
      for (let z = wl.z0 + 0.0025; z < wl.z1; z += 0.005) { const open = !stops.some(b => b.z0 < z && b.z1 > z);
        if (open) { if (!cur) runs.push(cur = { z0: z, z1: z }); else cur.z1 = z; } else cur = null; }
      return runs.map(r => ({ z0: r.z0 - 0.0025, z1: r.z1 + 0.0025 })).filter(r => r.z1 - r.z0 > 0.1); };
    const glassOf = q => q.filter(p => typeof p.a === 'number' && p.a < 1 && inLine(p, 0.15) && box(p).z1 > wl.z0 && box(p).z0 < wl.z1);
    const plain = base[s], where = b => 'x ' + f3(b.x0) + ' to ' + f3(b.x1) + ', z ' + f3(b.z0) + ' to ' + f3(b.z1) + ', up ' + f3(b.lo) + ' to ' + f3(b.hi);
    /* THE WALL'S TWO FACES: the plain wall's, read off the porch built for nothing (held byte for byte by AS_BUILT), never off
       the wall being measured, so a course moved off the wall does not move the faces it is measured by */
    const pw0 = plain.filter(p => p.part === 'wall' && inLine(p, 0.15)), pwall = pw0.length ? ext(pw0) : null;
    if (!pwall) R.push('with its ' + sideName + ' side plain, it has no wall there to measure its doorway and its window by');
    if (ways(plain).length) R.push('with its ' + sideName + ' side plain, a person walks through the wall there');
    if (glassOf(plain).length) R.push('with its ' + sideName + ' side plain, there is glass in the wall');
    ['door', 'window'].forEach(kind => { const o = Object.assign({ wall: kind }, at(s)), k = 'told ' + J(o) + ', ', q = again(o, { finials: true });
      if (!sound(o, q)) return;
      const rest = x => J(x.filter(p => !WALLOWN(p)));
      if (rest(q) !== rest(plain)) R.push(k + 'more of it changes than its walled side');
      if (!q.some(p => WALLOWN(p) && inLine(p, 0.15))) R.push(k + 'its ' + sideName + ' side is no longer walled');
      const runs = ways(q, kind === 'door'), glass = glassOf(q);
      /* EVERY PART OF THE WALLED SIDE SITS IN THE WALL (2026-12-10): the courses, a doorway's frame, a window's sill, the ring of
         its arch and its voussoirs, its glass and its frame, each across the wall's thickness between its two faces (above), or
         standing past either face, out to the street or in to the porch, no further than that part does as built (OVER), and
         touching the wall. Both ways: a frame or a sill set off the wall's inner face, in the porch, is as wrong as one off its
         outer face */
      if (pwall) { const off = new Map();
        q.filter(WALLOWN).forEach(p => { const b = box(p), own = Object.prototype.hasOwnProperty.call(OVER, p.part) ? OVER[p.part] : null;
          if (own === null) { R.push(k + 'its walled side has a part named ' + J(p.part) + ', and this check has no measure of how far that part may stand off the wall (OVER), so it is refused rather than passed'); return; }
          const out = Math.max(pwall.x0 - b.x0, b.x1 - pwall.x1), clear = b.x1 < pwall.x0 - 0.002 || b.x0 > pwall.x1 + 0.002;
          if (clear || out > own + 0.002) { const o = off.get(p.part) || { n: 0, out: -1, b: null, clear: false }; o.n++; o.clear = o.clear || clear;
            if (out > o.out) { o.out = out; o.b = b; } off.set(p.part, o); } });
        off.forEach((o, n) => { const all = q.filter(p => p.part === n).length;
          R.push(k + (o.n === 1 ? 'its ' + n + ' (' : o.n + ' of the ' + all + ' pieces of its ' + n + ' (the furthest ') + where(o.b) + ') stand' + (o.n === 1 ? 's ' : ' ') + f3(o.out) + ' past a face of its wall' +
            (o.clear ? ', clear of the wall altogether' : '') + ' (the wall is x ' + f3(pwall.x0) + ' to ' + f3(pwall.x1) + ', as the plain wall is built), and every part of the walled side sits in the wall\'s thickness, past either face no further than it does as built (' + f3(OVER[n]) + ' for its ' + n + ') and touching the wall'); }); }
      if (kind === 'door') {
        if (runs.length !== 1) { const inMid = q.filter(p => p.part !== 'floor' && inWay(p) && box(p).z0 < wz && box(p).z1 > wz && box(p).hi > 0.06 && box(p).lo < M(2.1) - 0.002).map(p => p.part);
          R.push(k + 'a person walks through its ' + sideName + ' wall in ' + runs.length + ' places, and a doorway is one' + (runs.length ? '' : ' (in the way at its middle, below 2.1 m: ' + ([...new Set(inMid)].join(', ') || 'nothing at the very middle') + ')')); return; }
        const r = runs[0], wide = r.z1 - r.z0, mz = (r.z0 + r.z1) / 2;
        if (wide < M(0.8)) R.push(k + 'its doorway is ' + f3(wide) + ' wide (' + (wide * 1.8).toFixed(2) + ' m), and a person walks through a doorway 0.8 m wide or more');
        if (Math.abs(mz - wz) > 0.02) R.push(k + 'its doorway is ' + f3(mz - wz) + ' off the middle of its wall, and it is centred');
        const over = q.filter(p => p.part !== 'floor' && inLine(p, 0.1)).map(box).filter(b => b.z0 < mz && b.z1 > mz && b.lo >= M(2.1) - 0.002);
        const head = over.length ? Math.min(...over.map(b => b.lo)) : null;
        if (head === null) R.push(k + 'nothing is over its doorway: the wall over it is gone');
        else if (head > M(2.1) + 0.01) R.push(k + 'its doorway is ' + (head * 1.8).toFixed(2) + ' m tall, and it is as tall as the clear way under the side arch, 2.1 m');
      } else {
        if (runs.length) R.push(k + 'a person walks through its ' + sideName + ' wall, and a window is not a doorway');
        if (!glass.length) { R.push(k + 'there is no glass in its ' + sideName + ' wall (a part with a under 1)'); return; }
        const g = ext(glass), gz = (g.z0 + g.z1) / 2;
        if (Math.abs(g.lo - M(1.0)) > M(0.05)) R.push(k + 'its window\'s sill is ' + (g.lo * 1.8).toFixed(2) + ' m up, and it is about 1 m up (0.95 to 1.05 m)');
        if (Math.abs(gz - wz) > 0.02) R.push(k + 'its window is ' + f3(gz - wz) + ' off the middle of its wall, and it is centred');
        const roof = ext(q.filter(p => p.part === 'roof'));
        if (g.hi > roof.lo - 0.1) R.push(k + 'its window reaches ' + f3(g.hi) + ', into the roof over it (' + f3(roof.lo) + ')');
        /* THE GLASS SITS IN THE OPENING, in the wall: every piece of glass inside the wall's own thickness, and along the wall and
           up it between the wall's courses either side of the opening (the courses that stand beside the middle of the glass's
           height), and all of it one pane in one plane: each piece of glass, across the wall's thickness, touches the flat pane's
           (its box glass) within a tenth of that pane's own thickness, read off the glass as built (0.02, so 0.002, about 4 mm) */
        const walls = q.filter(p => p.part === 'wall' && inLine(p, 0.15)).map(box);
        const flat = glass.filter(p => (p.s || 'box') === 'box'), pane = flat.length ? ext(flat) : null;
        const own = p => [Math.abs((p.w || 0) * (p.sx === undefined ? 1 : p.sx)), Math.abs((p.h || 0) * (p.sy === undefined ? 1 : p.sy)), Math.abs((p.d || 0) * (p.sz === undefined ? 1 : p.sz))];
        const paneT = flat.length ? Math.max(...flat.map(p => Math.min(...own(p)))) : 0, HOLD = paneT / 10;
        const across = (b, c) => Math.max(b.x0 - c.x1, c.x0 - b.x1);   /* how far apart two boxes stand across the wall's thickness (x), under 0 when they overlap */
        if (!walls.length) R.push(k + 'its window has no wall round it to sit in');
        if (!pane) R.push(k + 'its window has no flat pane of glass (a box with a under 1) to measure the rest of its glass and its frame by');
        if (walls.length && pwall) { const wx0 = pwall.x0, wx1 = pwall.x1, gm = (g.lo + g.hi) / 2;
          const beside = walls.filter(b => b.lo < gm && b.hi > gm), lft = beside.filter(b => (b.z0 + b.z1) / 2 < wz), rgt = beside.filter(b => (b.z0 + b.z1) / 2 > wz);
          if (!lft.length || !rgt.length) R.push(k + 'its window has no wall course on both sides of its opening (beside the middle of its glass\'s height), so the opening it sits in is not there');
          else { const oz0 = Math.max(...lft.map(b => b.z1)), oz1 = Math.min(...rgt.map(b => b.z0));
            glass.forEach(p => { const b = box(p), out = Math.max(wx0 - b.x0, b.x1 - wx1), side_ = Math.max(oz0 - b.z0, b.z1 - oz1);
              if (out > 0.002) R.push(k + 'a piece of its window\'s glass (a ' + (p.s || 'box') + ', ' + where(b) + ') stands ' + f3(out) + ' out of the wall\'s thickness (x ' + f3(wx0) + ' to ' + f3(wx1) + '), and a window\'s glass sits in its wall');
              if (side_ > 0.002) R.push(k + 'a piece of its window\'s glass (a ' + (p.s || 'box') + ', ' + where(b) + ') runs ' + f3(side_) + ' into the wall beside its opening (the opening is z ' + f3(oz0) + ' to ' + f3(oz1) + '), and a window\'s glass sits in its opening'); }); } }
        /* THE PANE BY ITS OWN SIZE AND TURN (2026-12-10): every piece of glass, the flat pane and its round head, square to its
           opening (turned only by quarter turns, as built), so its box is its own size; no deeper through the wall than the
           pane's own thickness and a tenth of it, so it lies in the wall's plane (a pane turned in its opening, or a round head
           turned out of the pane's plane, is deeper); and its middle, across the wall's thickness, within that tenth of the
           pane's: one pane in one plane. Square, a bar's box and the pane's are their own sizes, so a bar that touches the pane's
           box touches the pane */
        const turns = p => ['rx', 'ry', 'rz'].filter(n => p[n]).map(n => n + ' ' + f3(p[n])).join(', ') || 'not at all';
        const square = p => geo.rot(p).every(r => r.every(v => Math.abs(v) < 1e-6 || Math.abs(Math.abs(v) - 1) < 1e-6));
        const glassName = p => 'a piece of its window\'s glass (a ' + (p.s || 'box') + ', ' + where(box(p)) + ')';
        glass.forEach(p => { const b = box(p);
          if (!square(p)) { R.push(k + glassName(p) + ' is turned ' + turns(p) + ', off square to its opening, and its glass is a flat pane square to its opening, as built (turned only by quarter turns)'); return; }
          if (!pane) return;
          if (b.x1 - b.x0 > paneT + HOLD + 1e-9) R.push(k + glassName(p) + ' is ' + f3(b.x1 - b.x0) + ' deep through the wall, and every piece of its glass lies in the pane\'s plane, no deeper through the wall than the pane\'s own thickness and a tenth of it (' + f3(paneT + HOLD) + ')');
          if (Math.abs((b.x0 + b.x1) / 2 - (pane.x0 + pane.x1) / 2) > HOLD + 1e-9) R.push(k + glassName(p) + ' has its middle ' + f3(Math.abs((b.x0 + b.x1) / 2 - (pane.x0 + pane.x1) / 2)) + ' off the middle of the pane across the wall\'s thickness, and its glass is one pane in one plane (within ' + f3(HOLD) + ', a tenth of the pane\'s own thickness)'); });
        /* THE GLASS STAYS CLEAR (2026-12-10): every piece of it as see-through as the glass as built or more (an `a` no higher
           than WINDOW.glassA), every colour it carries (its colour, and the one it shades to, cb, if it says one) the glass's
           colour as built, read as red, green and blue, so the same colour written in small letters is the same; and nothing
           else said of it: where it stands, its size, its turn, its stretch, its colours, how see-through it is and its name. A
           key a piece of glass may not say is refused whatever it is (a key that draws it as light is not let through by being new) */
        const GLASSKEYS = ['s', 'x', 'y', 'z', 'w', 'h', 'd', 'r', 'rt', 'rb', 't', 'arc', 'rx', 'ry', 'rz', 'sx', 'sy', 'sz', 'c', 'cb', 'a', 'part'];
        const rgb = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? [16, 8, 0].map(n => parseInt(v.slice(1), 16) >> n & 255) : null;
        glass.forEach(p => {
          if (!(p.a <= WINDOW.glassA)) R.push(k + glassName(p) + ' has a ' + J(p.a) + ', and its glass is as clear as it was built or clearer (a ' + WINDOW.glassA + ' or less)');
          ['c', 'cb'].forEach(n => { if (n === 'cb' && !(n in p)) return; const v = rgb(p[n]);
            if (!v || v.some((x, i) => x !== WINDOW.glassRGB[i])) R.push(k + glassName(p) + ' is ' + J(p[n]) + (n === 'cb' ? ' at its foot (cb, the colour it shades to)' : '') + ', and every colour its glass carries is the glass\'s colour as built (red, green and blue ' + WINDOW.glassRGB.join(', ') + ', a grey blue)'); });
          Object.keys(p).filter(n => !GLASSKEYS.includes(n)).forEach(n => R.push(k + glassName(p) + ' says ' + n + ' ' + J(p[n]) + ', and a piece of glass says only where it stands, its size, its turn, its stretch, its colours, how see-through it is and its name')); });
        if (pane) glass.filter(p => !flat.includes(p)).forEach(p => { const b = box(p), gap = across(b, pane);
          if (gap > HOLD) R.push(k + 'a piece of its window\'s glass (a ' + (p.s || 'box') + ', ' + where(b) + ') stands ' + f3(gap) + ' off its flat pane across the wall\'s thickness (the pane is x ' + f3(pane.x0) + ' to ' + f3(pane.x1) + '), and its glass is one pane in one plane (within ' + f3(HOLD) + ', a tenth of the pane\'s own thickness)'); });
        /* a frame round the opening, not a part that only says it is one: iron bars down both sides of the glass from its sill
           and one across it where its round head springs, the sides reaching up to that bar, every bar inside the wall's own
           thickness and inside the opening, each touching the pane it holds, every colour each bar carries the porch's iron (its
           lantern's, the darkest colour the lantern is) and nothing else said of it, each a real bar, square to its opening, and
           solid (below) */
        const frame = q.filter(p => p.part === 'window frame'), fb = frame.map(box), FT = 0.01;
        if (!frame.length) R.push(k + 'its window has no frame (window frame)');
        else {
          if (pwall) { const wx0 = pwall.x0, wx1 = pwall.x1;
            fb.forEach(b => { const out = Math.max(wx0 - b.x0, b.x1 - wx1, g.z0 - b.z0, b.z1 - g.z1, g.lo - b.lo, b.hi - g.hi);
              if (out > 0.005) R.push(k + 'a bar of its window\'s frame (x ' + f3(b.x0) + ' to ' + f3(b.x1) + ', z ' + f3(b.z0) + ' to ' + f3(b.z1) + ', up ' + f3(b.lo) + ' to ' + f3(b.hi) + ') stands ' + f3(out) + ' outside the wall\'s thickness (x ' + f3(wx0) + ' to ' + f3(wx1) + ') or the opening (z ' + f3(g.z0) + ' to ' + f3(g.z1) + ', up ' + f3(g.lo) + ' to ' + f3(g.hi) + '), and a window\'s frame sits in its wall, round its opening'); }); }
          /* each bar holds the pane: across the wall's thickness it touches the flat pane, within a tenth of the pane's own
             thickness, as the glass's pieces touch each other (above) */
          if (pane) frame.forEach((p, i) => { const b = fb[i], gap = across(b, pane);
            if (gap > HOLD) R.push(k + 'a bar of its window\'s frame (' + where(b) + ') stands ' + f3(gap) + ' off the pane it holds across the wall\'s thickness (the pane is x ' + f3(pane.x0) + ' to ' + f3(pane.x1) + '), and a frame holds its glass: each bar touches the pane, within ' + f3(HOLD) + ' (a tenth of the pane\'s own thickness)'); });
          const heads = fb.filter(b => b.z0 < g.z0 + FT && b.z1 > g.z1 - FT && (b.lo + b.hi) / 2 > (g.lo + g.hi) / 2 && b.hi - b.lo < 0.1), head = heads.length ? Math.min(...heads.map(b => b.lo)) : null;
          if (head === null) R.push(k + 'its window\'s frame has no bar across the whole opening at its head (from ' + f3(g.z0) + ' to ' + f3(g.z1) + ', in the upper half of the glass)');
          [['one side', g.z0, b => b.z0 < g.z0 + FT && b.z1 > g.z0 - FT && b.z1 < g.z0 + 0.06], ['the other side', g.z1, b => b.z1 > g.z1 - FT && b.z0 < g.z1 + FT && b.z0 > g.z1 - 0.06]].forEach(([nm, ez, at]) => {
            const up = fb.filter(at), lo = up.length ? Math.min(...up.map(b => b.lo)) : null, hi = up.length ? Math.max(...up.map(b => b.hi)) : null;
            if (!up.length) R.push(k + 'its window\'s frame has no bar down ' + nm + ' of the glass (at z ' + f3(ez) + ')');
            else { if (lo > g.lo + FT) R.push(k + 'its window\'s frame down ' + nm + ' of the glass starts ' + f3(lo - g.lo) + ' over the sill, and it runs from the sill');
              if (head !== null && hi < head - 0.005) R.push(k + 'its window\'s frame down ' + nm + ' of the glass stops ' + f3(head - hi) + ' short of the bar across its head, and the frame is closed round the opening'); } });
          const iron = q.filter(p => p.part === 'lantern').map(p => p.c).sort((a, b) => lum(a) - lum(b))[0];
          if (!iron || lum(iron) > 80) R.push(k + 'there is no dark iron in its lanterns (' + J(iron) + ') to measure its window\'s frame by');
          else frame.forEach(p => ['c', 'cb'].forEach(n => { if (n === 'c' ? p.c !== iron : (n in p && p.cb !== iron))
            R.push(k + 'a bar of its window\'s frame is ' + J(p[n]) + (n === 'cb' ? ' at its foot (cb, the colour it shades to)' : '') + ', and every colour a bar of the frame carries is the porch\'s iron (' + iron + ', its lanterns\')'); }));
          /* and nothing else is said of a bar: where it stands, its size, its turn, its stretch, its colours and its name, the
             keys the frame is built with (and `a`, refused below in its own sentence). A key a bar may not say is refused, whatever
             it is: a later key that draws a bar as light, or fine, or as anything but iron, is not let through by being new (a
             bar that is not a box is refused below, in a sentence of its own) */
          const BARKEYS = ['s', 'x', 'y', 'z', 'w', 'h', 'd', 'rx', 'ry', 'rz', 'sx', 'sy', 'sz', 'c', 'cb', 'part', 'a'];
          frame.forEach((p, i) => (p.s || 'box') === 'box' && Object.keys(p).filter(n => !BARKEYS.includes(n)).forEach(n => R.push(k + 'a bar of its window\'s frame (' + where(fb[i]) + ') says ' + n + ' ' + J(p[n]) + ', and a bar of the frame says only where it stands, its size, its turn, its stretch, its colours (the iron) and its name')));
          /* every bar a real bar, measured by its OWN size, not by the box it fills in the world (a blade 1 mm thick turned 45
             degrees about its length fills a box 3 cm square): a bar is a box, and its cross-section is its two thinner sizes as
             it is drawn, w, h and d each times its stretch (sx, sy, sz); the third is its length. No bar thinner than the frame's
             thinner side as built, less 0.002 (about 4 mm). That side is read off the frame itself, the thinner side of its
             stoutest bar, so one bar thinned is measured against the others; and the frame is no thinner than the pane it holds
             (the flat glass's own thickness) nor than FRAMEMIN. FRAMEMIN, 0.02 (about 3.6 cm), is THE BUILDER'S CHOICE, not the
             owner's: under the 0.025 the porch is built with, so that a frame thinned all together, which moves the side it is
             read by with it, is still seen.
             And every bar SQUARE TO ITS OPENING: turned only by quarter turns, so its own sides run along the wall, up it and
             through it, as the frame is built (none of its bars is turned any other way). That is also the builder's choice: a
             frame that wants a bar on the slant is a new decision, and this line changes with it. A bar of another shape (a
             round rod) is not measured here, so it is refused in a sentence rather than passed */
          const FRAMEMIN = 0.02, sect = p => own(p).sort((a, c) => a - c), bars = frame.filter(p => (p.s || 'box') === 'box');
          frame.filter(p => !bars.includes(p)).forEach(p => R.push(k + 'a bar of its window\'s frame (' + where(box(p)) + ') is a ' + p.s + ', and the frame is built of square bars (boxes), the only bar this check measures by its own size'));
          bars.forEach(p => { if (!square(p)) R.push(k + 'a bar of its window\'s frame (' + where(box(p)) + ') is turned ' + turns(p) + ', off square to its opening, and every bar of the frame runs along the wall, up it or through it (turned only by quarter turns), as built'); });
          const stout = bars.length ? Math.max(...bars.map(p => sect(p)[0])) : 0;
          const least = Math.max(stout, paneT, FRAMEMIN);
          bars.forEach(p => { const [t1, t2] = sect(p);
            if (t1 < least - 0.002) R.push(k + 'a bar of its window\'s frame (' + where(box(p)) + ') is ' + f3(t1) + ' by ' + f3(t2) + ' across, by its own size, and every bar of the frame is a real bar, no thinner than ' + f3(least) + ' (the frame\'s thinner side as built is ' + f3(stout) + ', the glass it holds is ' + f3(paneT) + ' thick, and the least a bar may be is ' + f3(FRAMEMIN) + ', the builder\'s choice)'); });
          /* and no wider across the opening than the frame's widest bar as built (WINDOW.bar): a bar's width across the opening is
             the smaller of its two sizes in the wall's plane, along the wall and up it, as it is drawn. A bar not square fills a
             wider box than it is, and is refused above in its own sentence */
          fb.forEach(b => { const wide = Math.min(b.z1 - b.z0, b.hi - b.lo);
            if (wide > WINDOW.bar + 0.002) R.push(k + 'a bar of its window\'s frame (' + where(b) + ') is ' + f3(wide) + ' wide across its opening, and no bar of the frame is wider across it than its widest bar as built (' + f3(WINDOW.bar) + ', about 4.5 cm)'); });
          /* and solid, as the lanterns' iron is: a bar with `a` under 1 is glass to the engine (it hangs every part with a < 1 in
             its see-through mesh; engine/engine3d.js, grep "glass=parts.filter"), and the same test is asked here */
          frame.filter(p => p.a < 1).forEach(p => R.push(k + 'a bar of its window\'s frame is see-through (a ' + J(p.a) + '), and the frame is solid iron, as its lanterns\' iron is (no a under 1)'));
        }
        /* SEEN STRAIGHT THROUGH THE WALL (2026-12-10), over the glass's box, along the whole way through on that side, from the
           porch's outer edge, through the wall's thickness, to half a tile inside (as a doorway is looked through, above), every
           part read as it is drawn (seenThrough): where nothing solid stands is the window's opening, and the frame is not
           solid's exception. Three things are asked of it:
             - over the lower half of the glass (inside it by 0.02 at its foot and 0.03 at its sides, where the wall and its
               frame meet the glass), nothing solid at all: the window is not walled up behind its glass;
             - the opening is at least WINDOW.open of the glass's box, less SHARE_TOL: nothing solid stands across its head
               either, where the lower half does not look;
             - and the frame leaves at least WINDOW.clear of the opening clear, less SHARE_TOL: a frame covers no more than a
               frame's share of its window, however many bars it has and however it is named (a plate named a bar, or a grille
               of bars each as wide as a bar, shuts the window as a wall does) */
        if (typeof bake !== 'function') R.push(k + 'the structures check hands no builder (bake), so what is seen through its window cannot be measured');
        else { const sol = q.filter(p => !(typeof p.a === 'number' && p.a < 1) && p.part !== 'window frame'), frm = q.filter(p => p.part === 'window frame');
          const S = seenThrough(sol, bake, ext, through.x0, through.x1, g.z0, g.z1, g.lo, g.hi), F = seenThrough(frm, bake, ext, through.x0, through.x1, g.z0, g.z1, g.lo, g.hi);
          let all = 0, opening = 0, clear = 0, low = 0, blocked = 0;
          S.each((z, y, c) => { all++; if (!S.hit[c]) { opening++; if (!F.hit[c]) clear++; }
            if (y > g.lo + 0.02 && y < g.lo + (g.hi - g.lo) / 2 && z > g.z0 + 0.03 && z < g.z1 - 0.03) { low++; if (S.hit[c]) blocked++; } });
          const share = v => (v * 100).toFixed(1) + '%';
          if (!low) R.push(k + 'its window\'s glass is too small to look through');
          else if (blocked) R.push(k + 'its window is walled up behind its glass: ' + blocked + ' of ' + low + ' points over its lower half have something solid in the way, seen straight through the wall');
          if (all && opening / all < WINDOW.open - SHARE_TOL) R.push(k + 'its window\'s opening, seen straight through the wall, is ' + share(opening / all) + ' of its glass\'s box, and as built it is ' + share(WINDOW.open) + ' (no less than ' + share(WINDOW.open - SHARE_TOL) + '): something solid stands across it');
          if (opening && clear / opening < WINDOW.clear - SHARE_TOL) R.push(k + 'its window\'s frame leaves ' + share(clear / opening) + ' of its opening clear, seen straight through the wall, and as built it leaves ' + share(WINDOW.clear) + ' (no less than ' + share(WINDOW.clear - SHARE_TOL) + '): a frame covers no more than a frame\'s share of its window');
          if (!opening) R.push(k + 'nothing of its window is seen through the wall: it is shut'); }
      } });
  });
  /* 4 · THE FINIALS: on the corners it is told, each on a pier, standing on what is under it, the same urn on every corner */
  const piersOf = q => q.filter(p => p.part === 'pier').map(p => ({ p, b: box(p) }));
  const cornersOf = q => { const pi = piersOf(q), zm = (Math.max(...pi.map(o => bmid(o.b).z)) + Math.min(...pi.map(o => bmid(o.b).z))) / 2, g = new Map();
    q.filter(p => p.part === 'finial').forEach(p => { const m = bmid(box(p)); let best = null, bd = Infinity;
      pi.forEach(o => { const c = bmid(o.b), dd = Math.hypot(c.x - m.x, c.z - m.z); if (dd < bd) { bd = dd; best = o; } });
      const c = bmid(best.b), name = (c.z > zm ? 'front-' : 'back-') + (c.x > 0 ? 'east' : 'west');
      if (!g.has(name)) g.set(name, { parts: [], pier: best.b }); g.get(name).parts.push(p); });
    return g; };
  /* THE URN every finial is measured by: the one on the front-east corner of the porch as it is built for nothing. A finial is the
     same urn when it has as many pieces, each piece the same primitive, the same size and set at the same place on the urn (from
     the urn's foot, within 0.002, about 4 mm), the same colour and as solid, saying the same of itself in every other key it
     says (whether the sky sees its top, `top`, and any key a part may carry, now or later: a key on one and not the other is a
     difference), and the whole urn as drawn the same width, depth and height */
  const ref = (() => { const g = cornersOf(base[1]).get('front-east'); return g ? { parts: g.parts, b: ext(g.parts) } : null; })();
  if (!ref) R.push('the porch built for nothing has no finial on its front-east corner, so there is no urn to measure the others by');
  const aSaid = v => v === undefined ? 'of none (solid)' : J(v);
  const SIZE = ['w', 'h', 'd', 'r', 'rt', 'rb', 't', 'arc', 'sx', 'sy', 'sz', 'rx', 'ry', 'rz'], UT = 0.002;
  const sameUrn = (G, b) => { if (!ref) return [];
    if (G.parts.length !== ref.parts.length) return ['is ' + G.parts.length + ' pieces, and the front-east urn is ' + ref.parts.length];
    const out = [], foot = B => ({ x: (B.x0 + B.x1) / 2, y: B.lo, z: (B.z0 + B.z1) / 2 }), f0 = foot(b), r0 = foot(ref.b);
    G.parts.forEach((p, i) => { const r = ref.parts[i], say = t => out.push('its piece ' + i + ' (a ' + (r.s || 'box') + ') ' + t);
      if ((p.s || 'box') !== (r.s || 'box')) { say('is a ' + (p.s || 'box') + ', and on the front-east urn it is a ' + (r.s || 'box')); return; }
      SIZE.forEach(n => { const a = n in p ? p[n] : undefined, c = n in r ? r[n] : undefined, dflt = /^s[xyz]$/.test(n) ? 1 : 0;
        const av = a === undefined ? dflt : a, cv = c === undefined ? dflt : c;
        if (!(typeof av === 'number' && Math.abs(av - cv) <= UT)) say('has ' + n + ' ' + J(a) + ', and on the front-east urn it is ' + J(c)); });
      ['x', 'y', 'z'].forEach(n => { const a = (p[n] || 0) - f0[n], c = (r[n] || 0) - r0[n];   /* across, either way round (a corner may be the mirror of another); up, as it is */
        if (n === 'y' ? Math.abs(a - c) > UT : Math.abs(Math.abs(a) - Math.abs(c)) > UT) say('is set ' + f3(a) + ' from the urn\'s foot along ' + n + ', and on the front-east urn ' + f3(c)); });
      if (p.c !== r.c || p.cb !== r.cb) say('is ' + J(p.c) + (p.cb ? ' to ' + J(p.cb) : '') + ', and on the front-east urn ' + J(r.c) + (r.cb ? ' to ' + J(r.cb) : ''));
      /* see-through or solid, as the engine reads it (a part with a under 1 is glass), and when see-through, as see-through */
      if ((p.a < 1) !== (r.a < 1) || (p.a < 1 && p.a !== r.a)) say('has a ' + aSaid(p.a) + ', and on the front-east urn it has a ' + aSaid(r.a));
      /* and every other key either says, said the same: what is read above (its primitive, its sizes, its place, its colours,
         its glass) is read there; all else, `top` among it, is compared as it is written, so no key is left out by not being listed */
      const READ = ['s', 'x', 'y', 'z', 'c', 'cb', 'a', ...SIZE];
      [...new Set([...Object.keys(p), ...Object.keys(r)])].filter(n => !READ.includes(n)).forEach(n => { if (J(p[n]) !== J(r[n]))
        say('says ' + n + ' ' + (n in p ? J(p[n]) : 'nothing') + ', and on the front-east urn ' + (n in r ? J(r[n]) : 'nothing') + (n === 'top' ? ' (whether the sky sees its top, so a later layer of snow finds it)' : '')); }); });
    [['wide', 'x0', 'x1'], ['deep', 'z0', 'z1'], ['tall', 'lo', 'hi']].forEach(([n, a, c]) => { const got = b[c] - b[a], want = ref.b[c] - ref.b[a];
      if (Math.abs(got - want) > 0.005) out.push('is ' + f3(got) + ' ' + n + ' as drawn, and the front-east urn is ' + f3(want)); });
    return out; };
  const finialsOf = (o, want) => { const q = build(o), k = 'told ' + J(o) + ', ', g = cornersOf(q), got = CORNERS.filter(c => g.has(c));
    if (J(got) !== J(want)) R.push(k + 'its finials stand on ' + (got.join(', ') || 'no corner') + ', and it was told ' + (want.join(', ') || 'none'));
    g.forEach((G, c) => { const b = ext(G.parts), m = bmid(b), pb = G.pier;
      /* over a pier: the finial's whole footprint inside the footprint of the pier it is nearest (a back half pier is 0.24 deep, so
         a nearness allowance would let a finial stand half off it) */
      const off = Math.max(pb.x0 - b.x0, b.x1 - pb.x1, pb.z0 - b.z0, b.z1 - pb.z1);
      if (off > 0.002) R.push(k + 'its finial on its ' + c + ' corner reaches ' + f3(off) + ' past the pier under it (its footprint x ' + f3(b.x0) + ' to ' + f3(b.x1) + ', z ' + f3(b.z0) + ' to ' + f3(b.z1) + '; the pier\'s x ' + f3(pb.x0) + ' to ' + f3(pb.x1) + ', z ' + f3(pb.z0) + ' to ' + f3(pb.z1) + '), and a finial stands over a pier');
      /* solid, every piece of it, as the engine reads a part (a under 1 is glass): so a see-through urn is red on the front-east
         corner too, which the others are measured by */
      const clear = G.parts.filter(p => p.a < 1);
      if (clear.length) R.push(k + 'its finial on its ' + c + ' corner is see-through in ' + clear.length + ' of its ' + G.parts.length + ' pieces (a ' + [...new Set(clear.map(p => J(p.a)))].join(', ') + '), and a finial is solid, as the urn it is cut from is (no a under 1)');
      const un = sameUrn(G, b);   /* the first three differences, and how many more, so a finial drawn at another size is one red and not thirty */
      if (un.length) R.push(k + 'its finial on its ' + c + ' corner is not the urn on its front-east corner, and it is the same urn on every corner: ' + un.slice(0, 3).join('; ') + (un.length > 3 ? '; and ' + (un.length - 3) + ' more' : ''));
      const under = q.filter(p => p.part !== 'finial').map(box).filter(x => x.x0 < m.x && x.x1 > m.x && x.z0 < m.z && x.z1 > m.z), top = under.length ? Math.max(...under.map(x => x.hi)) : 0;
      if (b.lo > top + 0.01) R.push(k + 'its finial on its ' + c + ' corner floats ' + f3(b.lo - top) + ' over what is under it');
      if (b.lo < top - 0.01) R.push(k + 'its finial on its ' + c + ' corner is sunk ' + f3(top - b.lo) + ' into what is under it'); });
    return q; };
  sides.forEach(s => {
    const S = at(s), curve = x => J(x.filter(p => p.part === 'parapet' || p.part === 'coping'));
    finialsOf(S, ['front-west', 'front-east']);
    const tries = [CORNERS.slice(), [], ...CORNERS.map(c => [c]), ['back-west', 'back-east'], ['front-east', 'back-west']];
    tries.forEach(f => { const o = Object.assign({ finials: f }, S), q = finialsOf(o, CORNERS.filter(c => f.includes(c)));
      if (!sound(o, q)) return;
      const rest = x => J(x.filter(p => p.part !== 'finial'));
      if (rest(q) !== rest(base[s])) R.push('told ' + J(o) + ', more of it changes than its finials');
      if (curve(q) !== curve(base[s])) R.push('told ' + J(o) + ', the curve of its top edge changes, and it sweeps down as it did');
      again(o, { finials: false }); });
    /* told a walled side and all four finials at once, it is that walled side and those finials together, and sound (the sky
       check among it): each setting changes only its own parts */
    ['door', 'window'].forEach(kind => { const o = Object.assign({ wall: kind, finials: CORNERS.slice() }, S), q = finialsOf(o, CORNERS.slice());
      if (!sound(o, q)) return;
      const wallOnly = build(Object.assign({ wall: kind }, S)), finOnly = build(Object.assign({ finials: CORNERS.slice() }, S));
      if (J(q.filter(p => p.part !== 'finial')) !== J(wallOnly.filter(p => p.part !== 'finial')) || J(q.filter(p => !WALLOWN(p))) !== J(finOnly.filter(p => !WALLOWN(p))))
        R.push('told ' + J(o) + ', it is not its ' + kind + ' and its four finials together: one setting changes the other\'s parts'); });
    const a = build(Object.assign({ finials: ['back-west', 'front-east', 'back-west'] }, S)), b = build(Object.assign({ finials: ['front-east', 'back-west'] }, S));
    if (J(a) !== J(b)) R.push('told the same corners in another order or twice, it builds something else');
  });
  return [...new Set(R)];
};

/* the porch's own measures, of the parts handed (with `finials` false, what is asked of its finials when it stands as it
   was built — two, one on each front corner, on the pedestals — is left to the measures of the corners above; `side` -1 when
   it was told its narrow arch is on its west side) */
function measure({ ps, e, of, ext, f3, lum, M, span, build }, opt) {
  const R = [], [w, d] = span, mid = q => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 });
  const sg = opt.side === -1 ? -1 : 1, open = sg === 1 ? 'east' : 'west', shut = sg === 1 ? 'west' : 'east';   /* the side its narrow arch is on, and the walled one */
  if (e.hi > M(6.75)) R.push('it stands ' + f3(e.hi) + ' (' + (e.hi * 1.8).toFixed(1) + ' m) to its finials, over the one-storey shop (6.75 m) it stands in front of');
  if (e.hi < M(4.5)) R.push('it stands ' + f3(e.hi) + ' (' + (e.hi * 1.8).toFixed(1) + ' m), too low for a porch of arches a person walks under (4.5 m or more)');
  if (Math.abs(e.z0 + d / 2) > 0.01) R.push('its back is at ' + f3(e.z0) + ', not on the shop front behind it (' + f3(-d / 2) + ')');
  const first = k => ps.findIndex(p => p.part === k), ORDER = ['base', 'pier', 'arch', 'voussoir', 'ledge', 'finial'];
  ORDER.forEach(k => { if (first(k) < 0 && (opt.finials || k !== 'finial')) R.push('it has no ' + k); });
  for (let i = 1; i < ORDER.length; i++) if (first(ORDER[i - 1]) >= 0 && first(ORDER[i]) >= 0 && first(ORDER[i]) < first(ORDER[i - 1]))
    R.push('its ' + ORDER[i] + 's are put up before its ' + ORDER[i - 1] + 's — it is built ' + ORDER.join(', then '));
  /* square cream piers on raised bases, two of them free at the front corners */
  const piers = of('pier'), bases = of('base');
  const front = piers.filter(p => { const q = ext([p]); return q.z1 > d / 2 - 0.9 && Math.abs(mid(q).x) > w / 2 - 0.5; });
  if (front.length !== 2) R.push(front.length + ' of its piers stand free at its front corners, and a corner porch has two');
  piers.forEach((p, i) => { const q = ext([p]);
    if (lum(p.c) < 200) R.push('its pier ' + i + ' is ' + p.c + ', and its piers are cream (a light of 200 or more)');
    if (front.includes(p) && Math.abs((q.x1 - q.x0) - (q.z1 - q.z0)) > 0.05) R.push('its front pier ' + i + ' is ' + f3(q.x1 - q.x0) + ' by ' + f3(q.z1 - q.z0) + ', and a free pier is square');
    const b = bases.filter(f => { const r = ext([f]), m = mid(q); return m.x > r.x0 && m.x < r.x1 && m.z > r.z0 && m.z < r.z1; });
    if (!b.length) R.push('its pier ' + i + ' stands on no base');
    else { const be = ext(b);
      if (be.hi < 0.12) R.push('its pier ' + i + ' stands on a base ' + f3(be.hi) + ' high, and its bases are raised (0.12 or more)');
      if (be.x1 - be.x0 < q.x1 - q.x0 + 0.04) R.push('the base under its pier ' + i + ' is no wider than the pier');
      if (Math.abs(q.lo - be.hi) > 0.01) R.push('its pier ' + i + ' starts at ' + f3(q.lo) + ', not on its base (' + f3(be.hi) + ')'); } });
  /* the voussoirs stand proud of the wall laid over them, so where each narrow course is cut to the arch is behind them */
  const vous = of('voussoir'), laid = of('spandrel');
  if (vous.length && laid.length && Math.min(...vous.map(p => p.d)) < Math.max(...laid.map(p => p.d)) + 0.02)
    R.push('its voussoirs stand ' + f3((Math.min(...vous.map(p => p.d)) - Math.max(...laid.map(p => p.d))) / 2) + ' proud of the wall over them, and they stand out at least 0.010 so the wall\'s cut courses do not show on its face');
  /* two arches: a wide one on the front, a narrower one on the open side */
  const arches = of('arch').map(p => ext([p])), fa = arches.find(q => q.x1 - q.x0 > q.z1 - q.z0), sa = arches.find(q => q.z1 - q.z0 > q.x1 - q.x0);
  if (arches.length !== 2 || !fa || !sa) R.push('it turns ' + arches.length + ' arches, and a corner porch turns two: one across its front and one on its open side');
  else { if (fa.x1 - fa.x0 < 1.3 * (sa.z1 - sa.z0)) R.push('its front arch (' + f3(fa.x1 - fa.x0) + ') is not wide beside its side arch (' + f3(sa.z1 - sa.z0) + ')');
    if (mid(fa).z < d / 2 - 0.9) R.push('its wide arch is not on its front'); if (sg * mid(sa).x < w / 2 - 0.6) R.push('its narrow arch is not on its ' + open + ' side'); }
  /* a person walks in through the front and through the open side; the other side is a wall */
  const through = (x0, x1, z0, z1, k) => ps.forEach(p => { if (p.part === 'floor') return; const q = ext([p]);
    if (q.x1 > x0 && q.x0 < x1 && q.z1 > z0 && q.z0 < z1 && q.lo < M(2.1) && q.hi > 0.06) R.push('its ' + p.part + ' stands in the way into it through its ' + k + ' (below ' + f3(M(2.1)) + ', 2.1 m)'); });
  if (fa) through(mid(fa).x - 0.3, mid(fa).x + 0.3, mid(fa).z - 0.3, mid(fa).z + 0.3, 'front arch');
  if (sa) through(mid(sa).x - 0.3, mid(sa).x + 0.3, mid(sa).z - 0.3, mid(sa).z + 0.3, 'side arch');
  if (fa && fa.lo < M(2.1)) R.push('its front arch springs at ' + f3(fa.lo) + ', under a person\'s reach (2.1 m)');
  const wall = ps.filter(p => p.part === 'wall' || /^(door|window) /.test(p.part));
  if (!wall.some(p => sg * mid(ext([p])).x < -(w / 2 - 0.6))) R.push('its ' + shut + ' side is not walled, and a corner porch is open on its front and one side');
  const west = build({ side: -1 }), wa = west.filter(p => p.part === 'arch').map(p => ext([p])).find(q => q.z1 - q.z0 > q.x1 - q.x0);
  if (!wa || mid(wa).x > -(w / 2 - 0.6)) R.push('told side -1, its narrow arch is not on its west side');
  /* a heavy ledge, the parapet sweeping down to the shop, finials on top */
  const led = of('ledge');
  if (!led.length) R.push('it has no ledge'); else { const le = ext(led), pe = ext(piers);
    if (le.hi - le.lo < 0.2) R.push('its ledge is ' + f3(le.hi - le.lo) + ' deep, and a heavy ledge is 0.2 or more (0.36 m)');
    if (le.x1 - pe.x1 < 0.08) R.push('its ledge stands out ' + f3(le.x1 - pe.x1) + ' past its piers, and a heavy ledge oversails them (0.08 or more)'); }
  const side = of('parapet').filter(p => { const q = ext([p]); return mid(q).x > w / 2 - 0.4 && q.z1 - q.z0 < 0.5; }).map(p => ext([p])).sort((a, b) => mid(b).z - mid(a).z);
  if (side.length < 4) R.push('its parapet on its open side is ' + side.length + ' pieces, and a curve is laid in four or more');
  else { const hi = side.map(q => q.hi), fall = hi[0] - hi[hi.length - 1];
    if (hi.some((h, i) => i && h > hi[i - 1] + 0.001)) R.push('its parapet\'s top edge rises again on its way back to the shop front');
    if (fall < 0.15) R.push('its parapet\'s top edge falls ' + f3(fall) + ' toward the shop front, and it sweeps down (0.15 or more)');
    const zf = mid(side[0]).z, zb = mid(side[side.length - 1]).z, k = Math.floor(side.length / 2), lin = hi[0] + (hi[hi.length - 1] - hi[0]) * (mid(side[k]).z - zf) / (zb - zf);
    if (Math.abs(hi[k] - lin) < 0.03) R.push('its parapet\'s top edge falls in a straight line, and it sweeps down in a curve'); }
  const fin = of('finial');
  if (!opt.finials) { /* measured corner by corner */ } else if (!fin.length) R.push('it has no finials');
  else { const corners = new Set(fin.map(p => Math.sign(p.x)));
    if (corners.size < 2) R.push('its finials stand on one corner only, and there is one on each top corner');
    if (ext(fin).lo < ext(of('pedestal').length ? of('pedestal') : led).hi - 0.01) R.push('its finials do not stand on top of it'); }
  if (!of('light').some(p => p.lit) || !of('lantern').length) R.push('it has no lantern, lit, on its piers');
  if (new Set(ps.filter(p => /^urn /.test(p.part)).map(p => Math.sign(p.x))).size < 2) R.push('it has no urn at the foot of each front pier');
  if (!ps.some(p => p.part === 'urn plant')) R.push('its urns have nothing planted in them');
  /* what is open to the sky on top is its own part, marked: the roof, the upper ledge, the copings and the pedestals' caps */
  ['roof', 'ledge', 'coping', 'pedestal'].forEach(k => { if (!of(k).some(p => p.top)) R.push('no part of its ' + k + ' is marked open to the sky on top (top), and a later layer of snow finds its top surfaces by that'); });
  if (of('coping').some(p => !p.top)) R.push(of('coping').filter(p => !p.top).length + ' pieces of its coping are not marked open to the sky on top (top)');
  return R;
}
