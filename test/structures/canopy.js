/* THE CANOPY's own measures (engine/shapes.js, grep "THE CANOPY"; asked by test/structures.js). The numbers are the
   walkway's and the person's: a walkway four tiles wide; its peak 9 to 10 m up, over a one-storey row of shops (7 m); the
   walk under it open below 4 m but at its four corners; a hoop wider than a person is tall, under the peak and over the walk.
   PLANTED (2026-12-12, each alone in a copy outside the repository, run there as `node test/structures.js`, each red): the
   peak raised ("its peak is at 6.080 (10.9 m)"); the hoop rods 0.1 short of the king post ("touching neither the king post
   nor the frame"); the sign board light ("#A47C52"); the slats twice as close ("its front face is 98% covered", after a
   footing buried by the new slats).
   PLANTED for the joins and their short posts (2026-12-22, mq-v383, the same way, each red): the join's beams starting 0.7 past
   the ring ("its left beam at -1.72 is broken at 1.931 from the middle"); no slats laid across them ("has no slats at 2.150");
   the three short posts all in the middle ("does not stand on one short post from 3.500 up to it"); the right end not built, and
   built at the left ("it adds something at its left end, which joins nothing"); `rest` passed over ("from 2.600 up to it"); and
   the shape telling the engine its posts stand higher than it builds them ("that is not where it is built"). */
'use strict';
module.exports = h => {
  const { ps, e, of, ext, f3, lum, M, span, named, sky, geo } = h;
  const R = [], [w, d] = span;
  if (e.hi < M(9) || e.hi > M(10)) R.push('its peak is at ' + f3(e.hi) + ' (' + (e.hi * 1.8).toFixed(1) + ' m), and a tall canopy over a row of one-storey shops peaks 9 to 10 m up (' + f3(M(9)) + ' to ' + f3(M(10)) + ')');
  if (e.x1 - e.x0 < 3.6 || e.z1 - e.z0 < 3.6) R.push('it is ' + f3(e.x1 - e.x0) + ' across and ' + f3(e.z1 - e.z0) + ' deep, and it covers the mouth of a walkway four tiles wide (3.6 or more each way)');
  /* the order it goes up in */
  const first = k => ps.findIndex(p => p.part === k), ORDER = ['footing', 'post', 'beam', 'hip', 'rafter', 'slat'];
  ORDER.forEach(k => { if (first(k) < 0) R.push('it has no ' + k); });
  for (let i = 1; i < ORDER.length; i++) if (first(ORDER[i - 1]) >= 0 && first(ORDER[i]) >= 0 && first(ORDER[i]) < first(ORDER[i - 1]))
    R.push('its ' + ORDER[i] + 's are put up before its ' + ORDER[i - 1] + 's — it is built ' + ORDER.join(', then '));
  /* four posts at the corners, each from its footing to the beams */
  const posts = of('post'), feet = of('footing'), beams = of('beam');
  if (posts.length !== 4) R.push('it stands on ' + posts.length + ' posts, and a canopy over a walkway stands on four, one at each corner');
  const corner = q => Math.abs(q.x) >= w / 2 - 0.45 && Math.abs(q.z) >= d / 2 - 0.45;
  posts.forEach((p, i) => { const pe = ext([p]), mid = { x: (pe.x0 + pe.x1) / 2, z: (pe.z0 + pe.z1) / 2 };
    if (!corner(mid)) R.push('its post ' + i + ' stands at (' + f3(mid.x) + ', ' + f3(mid.z) + '), not at a corner');
    const foot = feet.find(f => { const fe = ext([f]); return mid.x > fe.x0 && mid.x < fe.x1 && mid.z > fe.z0 && mid.z < fe.z1; });
    if (!foot) R.push('its post ' + i + ' stands on no footing');
    else if (Math.abs(pe.lo - ext([foot]).hi) > 0.01) R.push('its post ' + i + ' starts at ' + f3(pe.lo) + ', not on its footing (' + f3(ext([foot]).hi) + ')');
    if (beams.length && Math.abs(pe.hi - ext(beams).lo) > 0.01) R.push('its post ' + i + ' ends at ' + f3(pe.hi) + ', and the beams it carries start at ' + f3(ext(beams).lo)); });
  /* the walk under it is open: below 4 m, nothing but at its corners */
  ps.forEach(p => { const pe = ext([p]);
    if (pe.lo < M(4) && !corner({ x: (pe.x0 + pe.x1) / 2, z: (pe.z0 + pe.z1) / 2 }))
      R.push('its ' + p.part + ' comes down to ' + f3(pe.lo) + ' (' + (pe.lo * 1.8).toFixed(1) + ' m) away from the corners, in the way of the walk under it (4 m, ' + f3(M(4)) + ')'); });
  /* an open roof, on each of its four faces, measured as it is drawn. A face is the quarter of the roof seen from above
     between two hips. Each hip is a stick from its eave corner (where two eaves meet, the slats' outer edge) up to the king
     post at the peak, touching it; there are four, one at each corner. Each rafter runs up its face from the eave to a hip
     or the king post, touching it, and is at least 0.8 of the run from the eave to that hip where it stands (a stub at the
     eave carries no slat). Each face has three or more rafters and four or more slats. Covered is whatever the sky sees
     over the roof's footprint above the hoop's ring (slat, rafter, hip, beam, a board laid over the slats or a ceiling
     under them), but the cap and the king post on the peak, which are small; each face's covered share is read on its own. */
  const slats = of('slat'), FACE = ['front', 'east', 'back', 'west'], TOUCH = 0.03, CORNER = 0.12;
  const midOf = p => { const q = ext([p]); return { x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 }; };
  const faceOf = m => Math.abs(m.z) >= Math.abs(m.x) ? (m.z > 0 ? 0 : 2) : (m.x > 0 ? 1 : 3);
  const out_ = (f, q) => [q[2], q[0], -q[2], -q[0]][f], along_ = (f, q) => [q[0], q[2], q[0], q[2]][f];   /* out from the middle, and along the face */
  const se = slats.length ? ext(slats) : null, eave = se ? Math.max(-se.x0, se.x1, -se.z0, se.z1) : 0;
  const kp = of('king post'), hips = of('hip'), atPeak = q => kp.some(k => geo.boxDist(k, q) <= TOUCH);
  if (hips.length !== 4) R.push('it has ' + hips.length + ' hip rafters, and a four-sided roof has four, one down each corner');
  const corners = new Set();
  hips.forEach((p, i) => { const [lo, up] = geo.ends(p).sort((a, b) => a[1] - b[1]);
    const atCorner = Math.abs(Math.abs(lo[0]) - eave) <= CORNER && Math.abs(Math.abs(lo[2]) - eave) <= CORNER;
    if (!atCorner) R.push('its hip ' + i + ' starts at (' + lo.map(f3).join(', ') + '), not at an eave corner (within ' + f3(CORNER) + ' of ' + f3(eave) + ' each way)');
    else corners.add(Math.sign(lo[0]) + ',' + Math.sign(lo[2]));
    if (!atPeak(up)) R.push('its hip ' + i + ' ends at (' + up.map(f3).join(', ') + '), not at the king post on the peak (within ' + f3(TOUCH) + ')'); });
  if (hips.length === 4 && corners.size !== 4) R.push('its hips start from ' + corners.size + ' of its four eave corners');
  const onHip = q => hips.some(h => geo.boxDist(h, q) <= TOUCH);
  const raf = [0, 0, 0, 0];
  of('rafter').forEach((p, i) => { const [a, b] = geo.ends(p), f = faceOf(midOf(p)), [lo, up] = out_(f, a) > out_(f, b) ? [a, b] : [b, a];
    const off = Math.abs(along_(f, lo)), run = out_(f, lo) - out_(f, up), need = 0.8 * (out_(f, lo) - Math.max(off, 0.1));
    if (Math.abs(out_(f, lo) - eave) > CORNER) R.push('its rafter ' + i + ' starts ' + f3(out_(f, lo)) + ' out from the middle, not at the eave (' + f3(eave) + ')');
    else if (!onHip(up) && !atPeak(up)) R.push('its rafter ' + i + ' ends at (' + up.map(f3).join(', ') + '), touching neither a hip nor the king post (within ' + f3(TOUCH) + ')');
    else if (run < need) R.push('its rafter ' + i + ' runs ' + f3(run) + ' up its face, under 0.8 of the ' + f3(need / 0.8) + ' from the eave to the hip where it stands');
    else raf[f]++; });
  raf.forEach((n, f) => { if (n < 3) R.push('its ' + FACE[f] + ' face has ' + n + ' rafters from the eave to a hip or the peak, under the 3 that carry slats up a face'); });
  const per = k => { const n = [0, 0, 0, 0]; of(k).forEach(p => n[faceOf(midOf(p))]++); return n; };
  per('slat').forEach((n, f) => { if (n < 4) R.push('its ' + FACE[f] + ' face has ' + n + ' slats, under the 4 a face of slats needs'); });
  const PEAK = ['cap', 'king post'];
  PEAK.forEach(k => { const a = ps.reduce((t, p, i) => t + (p.part === k ? sky.area[i] : 0), 0);
    if (a > 0.1) R.push('its ' + k + ' covers ' + f3(a) + ' of the roof seen from above, and what crowns the peak is small (0.1 at most)'); });
  if (se) { const ring = of('hoop').length ? ext(of('hoop')).hi : se.lo - 0.05, cov = [0, 0, 0, 0], all = [0, 0, 0, 0];
    sky.each((x, z, y, i) => { if (Math.max(Math.abs(x), Math.abs(z)) > eave) return; const f = faceOf({ x, z }); all[f]++;
      if (i >= 0 && y > ring && !PEAK.includes(ps[i].part)) cov[f]++; });
    all.forEach((n, f) => { const share = n ? cov[f] / n : 0;
      if (share > 0.75) R.push('its ' + FACE[f] + ' face is ' + Math.round(100 * share) + '% covered seen from above, and an open roof of slats shows the sky between them (75% at most)');
      if (share < 0.3) R.push('its ' + FACE[f] + ' face is ' + Math.round(100 * share) + '% covered seen from above — a few sticks, not a roof (30% at least)'); }); }
  /* the hoop, under the peak and over the walk, with its lights */
  const hoop = of('hoop');
  if (!hoop.length) R.push('it has no hoop hanging under its peak');
  else { const he = ext(hoop);
    if (Math.abs((he.x0 + he.x1) / 2) > 0.15 || Math.abs((he.z0 + he.z1) / 2) > 0.15) R.push('its hoop hangs at (' + f3((he.x0 + he.x1) / 2) + ', ' + f3((he.z0 + he.z1) / 2) + '), not under the peak');
    if (he.x1 - he.x0 < 1.1) R.push('its hoop is ' + f3(he.x1 - he.x0) + ' across — a large ring, wider than a person is tall (1.1 or more)');
    if (he.lo < M(4)) R.push('its hoop hangs down to ' + f3(he.lo) + ', in the way of the walk under it (' + f3(M(4)) + ')');
    if (!kp.length) R.push('it has no king post for its peak, and its hoop hangs from one');
    else if (he.hi > ext(kp).lo) R.push('its hoop reaches ' + f3(he.hi) + ', over the foot of the king post it hangs from (' + f3(ext(kp).lo) + ')');
    /* it hangs on rods, each from the ring to the king post or the frame over it, touching both, measured as drawn: the
       lower end on the ring's tube, the upper end inside the king post, a beam or a hip as each is drawn (turned) */
    const rods = of('rod'), END = 0.05, IN = 0.03, rings = hoop.filter(p => p.s === 'torus');
    if (rods.length < 3) R.push('its hoop hangs on ' + rods.length + ' rods, and a ring hangs level on three or more');
    const holds = ['king post', 'beam', 'hip'].map(k => of(k)).flat();
    rods.forEach((p, i) => { const [lo, up] = geo.ends(p).sort((a, b) => a[1] - b[1]);
      const onRing = rings.some(q => Math.abs(Math.hypot(lo[0] - (q.x || 0), lo[2] - (q.z || 0)) - q.r * (q.sx || 1)) <= END && Math.abs(lo[1] - (q.y || 0)) <= (q.t || 0) + IN);
      if (!onRing) R.push('its rod ' + i + ' ends below at (' + lo.map(f3).join(', ') + '), not on its ring (within ' + f3(END) + ')');
      if (!holds.some(q => geo.boxDist(q, up) <= IN)) R.push('its rod ' + i + ' ends above at (' + up.map(f3).join(', ') + '), touching neither the king post nor the frame (within ' + f3(IN) + ')'); }); }
  if (of('light').filter(p => p.lit).length < 4) R.push('its hoop carries ' + of('light').filter(p => p.lit).length + ' lights, and a hoop of lamps carries four or more, lit');
  /* the sign board, dark, across one face, its face left for a name */
  const sign = of('sign'), slot = ps.filter(p => p.slot === 'name');
  if (!sign.length) R.push('it has no sign board');
  else { const se = ext(sign), board = sign.reduce((a, p) => { const q = ext([p]); return (q.x1 - q.x0) * (q.hi - q.lo) > (a.x1 - a.x0) * (a.hi - a.lo) ? Object.assign(q, { c: p.c }) : a; }, { x0: 0, x1: 0, hi: 0, lo: 0 });
    if (lum(board.c) > 70) R.push('its sign board is ' + board.c + ', and the board is dark (a light of 70 at most), for light letters on it');
    if (se.x1 - se.x0 < 0.6 * w) R.push('its sign board is ' + f3(se.x1 - se.x0) + ' wide, and it runs across a face (' + f3(0.6 * w) + ' or more)');
    if (Math.abs((se.z0 + se.z1) / 2) < 0.8 * d / 2) R.push('its sign board is not on a face (its middle ' + f3((se.z0 + se.z1) / 2) + ' from the middle)'); }
  if (slot.length !== 1) R.push('it leaves ' + slot.length + ' places for its name (slot "name"), and its board has one');
  else { const nm = named.filter(p => p.slot === 'name');
    if (!nm.length || nm[0].text !== 'Los Jacarandas') R.push('given the name "Los Jacarandas", its board\'s face carries ' + JSON.stringify(nm.length ? nm[0].text : undefined));
    if (ext(slot).x1 - ext(slot).x0 < 2) R.push('the place for its name is ' + f3(ext(slot).x1 - ext(slot).x0) + ' wide, too short for a name read from the walk (2 or more)'); }
  /* what is open to the sky on top is its own part, marked: every slat, and the cap on the peak */
  if (slats.some(p => !p.top)) R.push(slats.filter(p => !p.top).length + ' of its slats are not marked open to the sky on top (top), and a later layer of snow finds them by that');
  if (!of('cap').some(p => p.top)) R.push('the cap on its peak is not marked open to the sky on top (top)');
  /* RAISED AND JOINED (mq-v382). Raised, its posts stand where they stood and everything they carry goes up by as much; the
     footings do not move. Joined, it is the one it was, and at that end only beams, slats and the short posts they rest on run
     out over the roof beside it, all of them well over a person; what it does not take it refuses and leaves out.
     PLANTED (2026-12-22, each red): the beams left behind as the roof goes up ("its post 4 reaches 3.180, not the beam it
     carried"); the ring left behind ("its rod (part 79) goes up 0.001"); the short posts too long ("comes down to 2.800"); an
     end let turn back, which only a wall's does ("told an end that turns back, it does not refuse it") */
  { const J = (o, say) => { try { return h.build(o, say); } catch (err) { R.push('told ' + say + ', it throws: ' + err.message); return null; } }, UP = 0.82;
    const low = q => q.filter(p => ext([p]).lo < 0.35), foot = q => JSON.stringify(low(q).map(p => { const b = ext([p]); return [b.x0, b.x1, b.z0, b.z1].map(f3); }));
    const plain = J({}, 'nothing'), up = J({ rise: UP }, 'a rise of ' + UP);
    if (plain && up) { if (foot(plain) !== foot(up)) R.push('raised by ' + UP + ', it does not stand on the ground it stood on');
      if (plain.length !== up.length) R.push('raised by ' + UP + ', it has ' + up.length + ' parts, and ' + plain.length + ' before');
      else plain.forEach((p, i) => { const a = ext([p]), b = ext([up[i]]); if (a.lo < 0.35) { if (p.part === 'post' && Math.abs(b.hi - a.hi - UP) > 1e-6) R.push('raised by ' + UP + ', its post ' + i + ' reaches ' + f3(b.hi) + ', not the beam it carried'); }
        else if (Math.abs(b.lo - a.lo - UP) > 1e-6 || Math.abs(b.hi - a.hi - UP) > 1e-6) R.push('raised by ' + UP + ', its ' + p.part + ' (part ' + i + ') goes up ' + f3(b.lo - a.lo)); }); }
    const beam = Math.min(...of('beam').map(p => ext([p]).lo)) + UP, bh = ext(of('beam')).x1;
    [[[{ out: 1.5 }, null], 0.5], [[null, { out: 2, rest: 1.4 }], 1.4], [[{ out: 1, rest: 0.9 }, { out: 2.5, rest: 0.9 }], 0.9]].forEach(([J2, rest]) => { const say = 'joined ' + JSON.stringify(J2) + ', ', q = J({ rise: UP, join: J2 }, 'a rise and the joins ' + JSON.stringify(J2)); if (!q || !up) return;
      if (JSON.stringify(q.slice(0, up.length)) !== JSON.stringify(up)) R.push(say + 'the canopy itself is not the one it builds with no join');
      const more = q.slice(up.length), ends = typeof h.shape.joinEnds === 'function' ? h.shape.joinEnds({ rise: UP, join: J2 }) : []; if (more.some(p => p.part !== 'join')) R.push(say + 'a part it adds does not say it is a join');
      J2.forEach((g, i) => { const sd = i ? 1 : -1, way = i ? 'right' : 'left', mine = more.filter(p => Math.sign(p.x) === sd), E = ends[i];
        if (!g) { if (mine.length || E) R.push(say + 'it adds something at its ' + way + ' end, which joins nothing'); return; }
        const B = mine.map(p => ext([p])), tip = 2 + g.out, over = (x, z, lo, hi) => B.some(b => sd * x > b.x0 - 1e-6 && sd * x < b.x1 + 1e-6 && z > b.z0 - 1e-6 && z < b.z1 + 1e-6 && b.lo >= lo - 1e-6 && b.hi <= hi + 1e-6);
        /* three beams from the ring of beams to the tip, no break in them; slats over them, no more than a hand apart; a post under each beam */
        for (const z of [-1.72, 0, 1.72]) { for (let x = bh + 0.001; x < tip - 0.01; x += 0.02) if (!over(x, z, beam, beam + 0.25)) { R.push(say + 'its ' + way + ' beam at ' + z + ' is broken at ' + f3(x) + ' from the middle'); break; }
          const post = B.filter(b => b.hi <= beam + 0.01 && Math.abs((b.z0 + b.z1) / 2 - z) < 0.01 && Math.abs(Math.abs(b.x0 + b.x1) / 2 - (tip - 0.2)) < 0.01);
          if (post.length !== 1 || Math.abs(post[0].hi - beam) > 0.01 || Math.abs(post[0].lo - (beam - rest)) > 1e-6) R.push(say + 'its ' + way + ' beam at ' + z + ' does not stand on one short post from ' + f3(beam - rest) + ' up to it'); }
        let bare = 0; for (let x = bh + 0.02; x < tip - 0.02; x += 0.02) { bare = over(x, 0.8, beam + 0.2, beam + 0.4) ? 0 : bare + 0.02; if (bare > 0.2) { R.push(say + 'its ' + way + ' end has no slats at ' + f3(x) + ' from the middle'); break; } }
        const all = ext(mine); if (Math.abs((sd > 0 ? all.x1 : -all.x0) - tip) > 0.06) R.push(say + 'its ' + way + ' end reaches ' + f3(sd > 0 ? all.x1 : -all.x0) + ', not ' + f3(tip)); if (all.lo < beam - rest - 1e-6) R.push(say + 'a part of its ' + way + ' end comes down to ' + f3(all.lo) + ', under its short posts\' foot');
        if (!E || E.at.length !== 3 || E.at.some(([x, z], k) => Math.abs(x - sd * (tip - 0.2)) > 1e-6 || Math.abs(z - [-1.72, 0, 1.72][k]) > 1e-6) || Math.abs(E.foot - (beam - rest)) > 1e-6 || Math.abs(E.beam - beam) > 1e-6 || !E.boxes.some(b => b[0] <= all.x0 + 0.08 && b[2] >= all.x1 - 0.08 && b[1] <= all.z0 + 1e-6 && b[3] >= all.z1 - 1e-6)) R.push(say + 'it says its ' + way + ' end stands at ' + JSON.stringify(E) + ', and that is not where it is built'); }); });
    [['a rise below the ground', { rise: -0.1 }], ['a rise too high', { rise: 2.01 }], ['a rise in words', { rise: '1' }], ['a join that is no list', { join: 1 }], ['an end that turns back', { join: [{ out: 1, back: 0.5 }, null] }], ['a short post too long', { join: [{ out: 1, rest: 2.01 }, null] }], ['a short post of nothing', { join: [{ out: 1, rest: 0 }, null] }], ['an end too far out', { join: [null, { out: 3.01 }] }]].forEach(([say, o]) => {
      const q = J(o, say); if (typeof h.shape.refused !== 'function' || !h.shape.refused(o).length) R.push('told ' + say + ', it does not refuse it'); if (q && plain && JSON.stringify(q) !== JSON.stringify(plain)) R.push('told ' + say + ', it builds something other than the canopy as it is'); }); }
  return R;
};
