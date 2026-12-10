/* THE PORCH's own measures (engine/shapes.js, grep "THE PORCH"; asked by test/structures.js). The numbers are the person's
   and the street's: under a one-storey row of shops (6.75 m) to the tops of its finials; a person walks in through the front
   and through the open side without stooping (a clear 2.1 m, more under the arch); its back on the shop front behind it. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
/* THE PORCH AS IT WAS BUILT before it took a setting for its walled side or its finials (claude/piece-porch at 2d676db): the
   fingerprint (sha256) of its parts written out (JSON) when it is asked for nothing new, on each side. A porch asked for
   nothing new is that porch, byte for byte; a change to it is a new decision, and its fingerprint is written here again then. */
const AS_BUILT = [[{}, '7b1ba9db4ec307b82ea6320ad43309a432f4122b12c2bcb1cfb031fcc4e63835'],
                  [{ side: -1 }, 'e61ebf8f646d1a3ceaebe5657fe3cc5512680fe5b74251174d54404bf5188202']];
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
  const { ext, f3, M, span, build, geo, lum } = arg, R = [], [w, d] = span;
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
    const plain = base[s];
    if (ways(plain).length) R.push('with its ' + sideName + ' side plain, a person walks through the wall there');
    if (glassOf(plain).length) R.push('with its ' + sideName + ' side plain, there is glass in the wall');
    ['door', 'window'].forEach(kind => { const o = Object.assign({ wall: kind }, at(s)), k = 'told ' + J(o) + ', ', q = again(o, { finials: true });
      if (!sound(o, q)) return;
      const rest = x => J(x.filter(p => !WALLOWN(p)));
      if (rest(q) !== rest(plain)) R.push(k + 'more of it changes than its walled side');
      if (!q.some(p => WALLOWN(p) && inLine(p, 0.15))) R.push(k + 'its ' + sideName + ' side is no longer walled');
      const runs = ways(q, kind === 'door'), glass = glassOf(q);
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
        /* a frame round the opening, not a part that only says it is one: iron bars down both sides of the glass from its sill
           and one across it where its round head springs, the sides reaching up to that bar, every bar inside the wall's own
           thickness and inside the opening, all of them the porch's iron (its lantern's, the darkest colour the lantern is), each a real
           bar and solid (below) */
        const frame = q.filter(p => p.part === 'window frame'), fb = frame.map(box), FT = 0.01;
        if (!frame.length) R.push(k + 'its window has no frame (window frame)');
        else {
          const walls = q.filter(p => p.part === 'wall' && inLine(p, 0.15)).map(box);
          if (!walls.length) R.push(k + 'its window has no wall round it to sit in');
          else { const wx0 = Math.min(...walls.map(b => b.x0)), wx1 = Math.max(...walls.map(b => b.x1));
            fb.forEach(b => { const out = Math.max(wx0 - b.x0, b.x1 - wx1, g.z0 - b.z0, b.z1 - g.z1, g.lo - b.lo, b.hi - g.hi);
              if (out > 0.005) R.push(k + 'a bar of its window\'s frame (x ' + f3(b.x0) + ' to ' + f3(b.x1) + ', z ' + f3(b.z0) + ' to ' + f3(b.z1) + ', up ' + f3(b.lo) + ' to ' + f3(b.hi) + ') stands ' + f3(out) + ' outside the wall\'s thickness (x ' + f3(wx0) + ' to ' + f3(wx1) + ') or the opening (z ' + f3(g.z0) + ' to ' + f3(g.z1) + ', up ' + f3(g.lo) + ' to ' + f3(g.hi) + '), and a window\'s frame sits in its wall, round its opening'); }); }
          const heads = fb.filter(b => b.z0 < g.z0 + FT && b.z1 > g.z1 - FT && (b.lo + b.hi) / 2 > (g.lo + g.hi) / 2 && b.hi - b.lo < 0.1), head = heads.length ? Math.min(...heads.map(b => b.lo)) : null;
          if (head === null) R.push(k + 'its window\'s frame has no bar across the whole opening at its head (from ' + f3(g.z0) + ' to ' + f3(g.z1) + ', in the upper half of the glass)');
          [['one side', g.z0, b => b.z0 < g.z0 + FT && b.z1 > g.z0 - FT && b.z1 < g.z0 + 0.06], ['the other side', g.z1, b => b.z1 > g.z1 - FT && b.z0 < g.z1 + FT && b.z0 > g.z1 - 0.06]].forEach(([nm, ez, at]) => {
            const up = fb.filter(at), lo = up.length ? Math.min(...up.map(b => b.lo)) : null, hi = up.length ? Math.max(...up.map(b => b.hi)) : null;
            if (!up.length) R.push(k + 'its window\'s frame has no bar down ' + nm + ' of the glass (at z ' + f3(ez) + ')');
            else { if (lo > g.lo + FT) R.push(k + 'its window\'s frame down ' + nm + ' of the glass starts ' + f3(lo - g.lo) + ' over the sill, and it runs from the sill');
              if (head !== null && hi < head - 0.005) R.push(k + 'its window\'s frame down ' + nm + ' of the glass stops ' + f3(head - hi) + ' short of the bar across its head, and the frame is closed round the opening'); } });
          const iron = q.filter(p => p.part === 'lantern').map(p => p.c).sort((a, b) => lum(a) - lum(b))[0];
          if (!iron || lum(iron) > 80) R.push(k + 'there is no dark iron in its lanterns (' + J(iron) + ') to measure its window\'s frame by');
          else frame.filter(p => p.c !== iron).forEach(p => R.push(k + 'a bar of its window\'s frame is ' + p.c + ', and the frame is the porch\'s iron (' + iron + ', its lanterns\')'));
          /* every bar a real bar: its cross-section (its two thinner sizes as the builder draws it; the third is its length) no
             thinner than the frame's thinner side as built, less 0.002 (about 4 mm). That side is read off the frame itself, the
             thinner side of its stoutest bar, so one bar thinned is measured against the others; and the frame is no thinner than
             the pane it holds (the glass's own thickness, read off its glass) nor than FRAMEMIN. FRAMEMIN, 0.02 (about 3.6 cm), is
             THE BUILDER'S CHOICE, not the owner's: under the 0.025 the porch is built with, so that a frame thinned all together,
             which moves the side it is read by with it, is still seen */
          const FRAMEMIN = 0.02, sect = b => [b.x1 - b.x0, b.hi - b.lo, b.z1 - b.z0].sort((a, c) => a - c);
          const stout = Math.max(...fb.map(b => sect(b)[0])), panes = glass.filter(p => p.part !== 'window frame' && (p.s || 'box') === 'box').map(p => sect(box(p))[0]);
          const pane = panes.length ? Math.max(...panes) : 0, least = Math.max(stout, pane, FRAMEMIN);
          fb.forEach(b => { const [t1, t2] = sect(b);
            if (t1 < least - 0.002) R.push(k + 'a bar of its window\'s frame (x ' + f3(b.x0) + ' to ' + f3(b.x1) + ', z ' + f3(b.z0) + ' to ' + f3(b.z1) + ', up ' + f3(b.lo) + ' to ' + f3(b.hi) + ') is ' + f3(t1) + ' by ' + f3(t2) + ' across, and every bar of the frame is a real bar, no thinner than ' + f3(least) + ' (the frame\'s thinner side as built is ' + f3(stout) + ', the glass it holds is ' + f3(pane) + ' thick, and the least a bar may be is ' + f3(FRAMEMIN) + ', the builder\'s choice)'); });
          /* and solid, as the lanterns' iron is: a bar with `a` under 1 is glass to the engine (it hangs every part with a < 1 in
             its see-through mesh; engine/engine3d.js, grep "glass=parts.filter"), and the same test is asked here */
          frame.filter(p => p.a < 1).forEach(p => R.push(k + 'a bar of its window\'s frame is see-through (a ' + J(p.a) + '), and the frame is solid iron, as its lanterns\' iron is (no a under 1)'));
        }
        /* through the glass is light: across the wall's whole depth, nothing but the glass and its frame over its lower half */
        const inside = (p, t) => (p.s || 'box') === 'box' ? geo.boxDist(p, t) === 0 : (b => b.x0 < t[0] && b.x1 > t[0] && b.lo < t[1] && b.hi > t[1] && b.z0 < t[2] && b.z1 > t[2])(box(p));
        const solid = q.filter(p => !(typeof p.a === 'number' && p.a < 1) && p.part !== 'window frame' && inLine(p, 0.2));
        let blocked = 0, n = 0;
        for (let y = g.lo + 0.02; y < g.lo + (g.hi - g.lo) / 2; y += 0.02) for (let z = g.z0 + 0.03; z < g.z1 - 0.03; z += 0.02) for (const dx of [-0.1, 0, 0.1]) { n++;
          if (solid.some(p => inside(p, [wx + dx, y, z]))) blocked++; }
        if (!n) R.push(k + 'its window\'s glass is too small to look through');
        else if (blocked) R.push(k + 'its window is walled up behind its glass: ' + blocked + ' of ' + n + ' points over its lower half are inside something solid');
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
     the urn's foot, within 0.002, about 4 mm), the same colour and as solid, and the whole urn as drawn the same width, depth and
     height */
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
      if ((p.a < 1) !== (r.a < 1) || (p.a < 1 && p.a !== r.a)) say('has a ' + aSaid(p.a) + ', and on the front-east urn it has a ' + aSaid(r.a)); });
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
