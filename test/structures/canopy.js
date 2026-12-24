/* THE CANOPY's own measures (engine/shapes.js, grep "THE CANOPY"; asked by test/structures.js). The numbers are the walkway's
   and the person's: a walkway four tiles wide; one wide, low gable over it, its ridge along the walk, its peak over a
   one-storey row of shops (6.75 m); the walk under it open below 4 m but at its corners, and, joined to a building at both
   ends, open everywhere; a ring wider than a person is tall, under the middle and over the walk.
   PLANTED (mq-v384, 2026-12-23, each alone in a copy outside the repository, run there as `node test/structures.js`, the copy
   green before the first and each red after it): the ring left behind as the roof goes up, every other piece of it left out,
   its rods short of the purlins; the ridge a tenth off the middle; the roof half as steep again; one rib a side; a post left in
   the walkway at a joined end; the piers a tenth too low; the short posts short of the plate; the beams stopped at the piers;
   half the slats, and the slats shut; the board light, and standing over the roof; the palm on the first word, the board keeping
   one face with a palm, and a palm taken with a name of one word; the piers told to the engine by their middles only; and the
   beams told higher than they come. After a review, nine shapes it had let through, each red now: near-black timber; the ring up
   among the beams, and half as wide again; the slats lifted off the beams, their bearers left out, and the bearers lifted; the palm
   lifted, and sunk in the board; and a bar laid across the open front under the plate's name. The board left low as the joins run
   out, hanging in the air, is red too.
   PLANTED for its depth (mq-v385, 2026-12-23, the same way), fifteen, each red here: the beams, or the piers, as many whatever
   the depth; the posts, the join's ground and the piers it tells left where a canopy four tiles deep has them; the roof stopped
   short at the back; the ring under the middle, and at the back; its footprint told as four by four; nine tiles taken, three
   taken, and a wrong depth not refused; its beams told higher than they come; and its slopes twice as steep, and nearly flat.
   Then six more, five of them found let through by a review, red since: its footprint told as four by four once it is joined, and nine deep when told
   nine, which it refuses; its purlins as long as a four tile roof's; its ribs begun well in from the back, and with a gap in them; and the palm left
   where a four tile canopy's board is. */
'use strict';
module.exports = h => {
  const { ps, e, of, ext, f3, lum, M, span, named, sky, geo } = h;
  const R = [], [w, d] = span, TOUCH = 0.03;
  const many = (q, k) => q.filter(p => p.part === k), mid = p => { const b = ext([p]); return { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 }; };
  if (e.hi < M(7.5) || e.hi > M(9)) R.push('its peak is at ' + f3(e.hi) + ' (' + (e.hi * 1.8).toFixed(1) + ' m), and a low gable over a row of one-storey shops peaks 7.5 to 9 m up (' + f3(M(7.5)) + ' to ' + f3(M(9)) + ')');
  if (e.x1 - e.x0 < 3.6 || e.z1 - e.z0 < 3.6) R.push('it is ' + f3(e.x1 - e.x0) + ' across and ' + f3(e.z1 - e.z0) + ' deep, and it covers the mouth of a walkway four tiles wide (3.6 or more each way)');
  /* the order it goes up in */
  const first = k => ps.findIndex(p => p.part === k), ORDER = ['footing', 'post', 'plate', 'beam', 'purlin', 'roof'];
  ORDER.concat(['rib', 'ridge', 'ring', 'rod', 'sign']).forEach(k => { if (first(k) < 0) R.push('it has no ' + k); });
  for (let i = 1; i < ORDER.length; i++) if (first(ORDER[i - 1]) >= 0 && first(ORDER[i]) >= 0 && first(ORDER[i]) < first(ORDER[i - 1]))
    R.push('its ' + ORDER[i] + 's are put up before its ' + ORDER[i - 1] + 's — it is built ' + ORDER.join(', then '));
  /* four posts at the corners, each from its footing to the plate it carries */
  const posts = of('post'), feet = of('footing'), corner = q => Math.abs(q.x) >= w / 2 - 0.45 && Math.abs(q.z) >= d / 2 - 0.45;
  if (posts.length !== 4) R.push('it stands on ' + posts.length + ' posts, and a canopy standing alone stands on four, one at each corner');
  posts.forEach((p, i) => { const pe = ext([p]), m = mid(p);
    if (!corner(m)) R.push('its post ' + i + ' stands at (' + f3(m.x) + ', ' + f3(m.z) + '), not at a corner');
    const foot = feet.find(f => { const b = ext([f]); return m.x > b.x0 && m.x < b.x1 && m.z > b.z0 && m.z < b.z1; });
    if (!foot) R.push('its post ' + i + ' stands on no footing');
    else if (Math.abs(pe.lo - ext([foot]).hi) > 0.01) R.push('its post ' + i + ' starts at ' + f3(pe.lo) + ', not on its footing (' + f3(ext([foot]).hi) + ')');
    if (!of('plate').some(q => geo.boxDist(q, [m.x, pe.hi, m.z]) <= 0.01)) R.push('its post ' + i + ' ends at ' + f3(pe.hi) + ', touching no plate'); });
  /* the walk under it is open: below 4 m, nothing but at its corners */
  ps.forEach(p => { const pe = ext([p]); if (pe.lo < M(4) && !corner(mid(p)))
    R.push('its ' + p.part + ' comes down to ' + f3(pe.lo) + ' (' + (pe.lo * 1.8).toFixed(1) + ' m) away from the corners, in the way of the walk under it (4 m, ' + f3(M(4)) + ')'); });
  /* THE GABLE, asked of any build of it (`q`, `say` what it was told, `J` its joins): the roof seen from above, on a line across
     the walk at five places along it (`D` how deep it was told to be). It is highest over the ridge, midway between what holds it up on either side, and falls
     the same way on both; it is whole, ridge to edge, on each side; it is ribbed; and its ends are open, no part standing in them
     under the beams but the board. Its beams run in pairs from the ridge down over the plate, four or more, each resting on it;
     its purlins cross the beams, touching them. */
  const gable = (q, say, J, D = d) => { const S = s => R.push(say + s), roof = many(q, 'roof').concat(many(q, 'rib')), hold = [-1, 1].map((sd, i) => { const k = many(q, J[i] ? 'pier' : 'post').map(mid).filter(m => Math.sign(m.x) === sd); return k.length ? k.reduce((a, m) => a + m.x, 0) / k.length : NaN; });
    const X0 = (hold[0] + hold[1]) / 2; if (!isFinite(X0) || !many(q, 'roof').length) { S('it has no roof held up on both sides, so its gable was not measured'); return NaN; }
    const pos = h.bake(many(q, 'roof')).pos, at = (x, z) => { let y = -Infinity; for (let t = 0; t < pos.length; t += 9) { const [ax, ay, az, bx, by, bz, cx, cy, cz] = pos.slice(t, t + 9), D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(D) < 1e-9) continue;
        const u = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / D, v = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / D; if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) y = Math.max(y, ay + u * (by - ay) + v * (cy - ay)); } return y; };
    const zs = [0.2 - D / 2, 1.1 - D / 2, 0, D / 2 - 1.1, D / 2 - 0.2], edge = [0, 1].map(i => J[i] ? Math.abs(hold[i] - X0) - 0.36 : Math.abs(hold[i] - X0) + 0.15), tan = [];
    [-1, 1].forEach((sd, i) => { for (const z of zs) { const y0 = at(X0 + sd * 0.12, z), y1 = at(X0 + sd * edge[i], z);
        for (let u = 0.12; u < edge[i]; u += 0.1) if (!(at(X0 + sd * u, z) > 0)) { S('its metal roof is open at ' + f3(X0 + sd * u) + ', ' + f3(z)); return; }
        tan.push((y0 - y1) / (edge[i] - 0.12)); } });
    if (tan.some(t => !(t >= 0.3 && t <= 0.55))) S('its roof falls ' + f3(Math.min(...tan)) + ' to ' + f3(Math.max(...tan)) + ' of a tile for each tile out from the ridge, and a low gable falls 0.3 to 0.55, the same way down on either side');
    else if (Math.max(...tan) - Math.min(...tan) > 0.01) S('its two sides do not slope alike (' + f3(Math.min(...tan)) + ' and ' + f3(Math.max(...tan)) + ')');
    [-1, 1].forEach(sd => { const n = new Set(many(q, 'rib').filter(p => Math.sign(p.x - X0) === sd && p.top).map(p => Math.round(p.z * 100))).size; if (n < 3 * D) S('its ' + (sd < 0 ? 'left' : 'right') + ' side has ' + n + ' ribs, under the ' + 3 * D + ' that read as ribbed metal'); });
    const rg = many(q, 'ridge').map(p => ext([p])); if (!rg.some(b => Math.abs((b.x0 + b.x1) / 2 - X0) < 0.02 && b.z1 - b.z0 > D - 0.4)) S('its ridge does not run along the walk over the middle, at ' + f3(X0));
    const bs = many(q, 'beam'); [-1, 1].forEach((sd, i) => { const side = bs.filter(p => Math.sign(mid(p).x - X0) === sd); if (side.length < 4) S('it has ' + side.length + ' beams down its ' + (i ? 'right' : 'left') + ' side, under four');
      { const Z = side.map(p => mid(p).z).sort((a, b) => a - b), step = Z.slice(1).map((z, k) => z - Z[k]); if (!(Math.max(...step) <= 1.45 && Math.min(...step) >= 1) || Z[0] > 0.3 - D / 2 || Z[Z.length - 1] < D / 2 - 0.3) S('its beams down its ' + (i ? 'right' : 'left') + ' side stand at ' + Z.map(f3).join(', ') + ' along the walk, and they stand 1 to 1.45 apart from its back to its front'); }
      side.forEach((p, k) => { const [lo, up] = geo.ends(p).sort((a, b) => a[1] - b[1]), f = (hold[i] - up[0]) / (lo[0] - up[0]);
        if (Math.abs(up[0] - X0) > 0.02) S('its beam ' + k + ' starts ' + f3(up[0] - X0) + ' off the ridge'); if (!(f > 0 && f <= 1)) { S('its beam ' + k + ' on its ' + (i ? 'right' : 'left') + ' stops short of what holds that side up'); return; }
        const under = [hold[i], up[1] + f * (lo[1] - up[1]), up[2]], half = (p.h || 0) / 2 / Math.cos(Math.atan2(up[1] - lo[1], Math.abs(up[0] - lo[0]))); if (!many(q, 'plate').some(b => geo.boxDist(b, [under[0], under[1] - half, under[2]]) <= 0.01)) S('its beam ' + k + ' on its ' + (i ? 'right' : 'left') + ' does not rest on the plate'); }); });
    /* the purlins and the ribs run the whole way along the walk, front to back, as the roof does */
    ['purlin', 'rib'].forEach(k => [-1, 1].forEach(sd => { const L = many(q, k).filter(p => Math.sign(p.x - X0) === sd), b = L.length ? ext(L) : null; if (b && (b.z0 > 0.4 - D / 2 || b.z1 < D / 2 - 0.4)) S('its ' + k + 's on its ' + (sd < 0 ? 'left' : 'right') + ' run from ' + f3(b.z0) + ' to ' + f3(b.z1) + ' along the walk, and the roof is ' + D + ' deep');
      if (k === 'purlin') L.forEach((p, i) => { const e1 = ext([p]); if (e1.z1 - e1.z0 < D - 0.4) S('its purlin ' + i + ' on its ' + (sd < 0 ? 'left' : 'right') + ' is ' + f3(e1.z1 - e1.z0) + ' long, and it runs under the whole roof'); });
      else { const Z = [...new Set(L.map(p => Math.round(p.z * 100)))].sort((m, n) => m - n), gap = Math.max(...Z.slice(1).map((z, i) => z - Z[i])); if (gap > 35) S('its ribs leave ' + f3(gap / 100) + ' of its roof bare'); } }));
    many(q, 'purlin').forEach((p, k) => { const b = mid(p); if (!bs.some(q2 => { const [a, c] = geo.ends(q2); return Math.abs(a[2] - b.z) < D / 2 - 0.05 && geo.boxDist(q2, [p.x, p.y, a[2]]) <= 0.06; })) S('its purlin ' + k + ' lies on no beam'); });
    /* pale timber, and every slat lies on a bearer that lies on a beam */
    { const dk = q.filter(p => ['post', 'plate', 'beam', 'purlin', 'ridge', 'short post', 'bearer', 'slat'].includes(p.part)).find(p => lum(p.c) < 150 || p.cb && lum(p.cb) < 130); if (dk) S('its ' + dk.part + ' is ' + dk.c + ', and its timber is pale (a light of 150 or more, 130 at the foot)'); }
    const over = (a, b) => { for (let t = 0; t <= 1; t += 0.02) { const L = a.w > a.d ? [(t - 0.5) * a.w, 0, 0] : [0, 0, (t - 0.5) * a.d], R_ = geo.rot(a), v = R_ ? [0, 1, 2].map(i => R_[i][0] * L[0] + R_[i][1] * L[1] + R_[i][2] * L[2]) : L; if (geo.boxDist(b, [a.x + v[0], a.y + v[1], a.z + v[2]]) <= 0.09) return true; } return false; };
    many(q, 'slat').forEach((p, k) => { if (!many(q, 'bearer').some(b => over(p, b))) S('its slat ' + k + ' lies on no bearer'); }); many(q, 'bearer').forEach((p, k) => { if (!bs.some(b => over(p, b))) S('its bearer ' + k + ' lies on no beam'); });
    /* the ends are open: across the walk between what holds it up, nothing at its front or its back under the beams but the board, the ring and its rods */
    const yb = Math.min(...many(q, 'plate').map(p => ext([p]).lo)); q.forEach(p => { if (['sign', 'palm', 'ring', 'rod', 'beam', 'purlin', 'roof', 'rib', 'ridge'].includes(p.part)) return; const b = ext([p]), m = mid(p); if (p.part === 'plate' && b.x1 - b.x0 < 0.3) return;
      if (b.hi > yb && Math.abs(m.x - X0) < Math.min(...hold.map(v => Math.abs(v - X0))) - 0.3) S('its ' + p.part + ' stands in the gable\'s open end, at ' + f3(m.x) + ', ' + f3(m.z)); });
    /* THE RING, under the ridge and over the walk: one flat band all the way round, open in the middle, level, pale metal; on
       four or more rods, each from the band to a purlin over it, touching both */
    const ring = many(q, 'ring'); if (!ring.length) { S('it has no ring hanging under its middle'); return X0; } const re = ext(ring), cx = (re.x0 + re.x1) / 2, cz = (re.z0 + re.z1) / 2, rr = (re.x1 - re.x0) / 2, ry = (re.lo + re.hi) / 2;
    if (Math.abs(cx - X0) > 0.02 || Math.abs(D / 2 - cz - 2) > 0.3) S('its ring hangs at (' + f3(cx) + ', ' + f3(cz) + '), not under the ridge two tiles in from its front');
    if (rr * 2 > 2.7) S('its ring is ' + f3(rr * 2) + ' across, wider than the walk leaves it (2.7 at most)'); if (ring.some(p => bs.concat(many(q, 'plate')).some(b => geo.boxDist(b, [p.x, p.y + (p.h || 0) / 2, p.z]) <= 0.02))) S('its ring runs through what carries the roof'); if (rr * 2 < 1.9) S('its ring is ' + f3(rr * 2) + ' across — a large ring, wider than a person can reach (1.9 or more)');
    if (re.hi - re.lo > 0.3) S('its ring is not level: it is ' + f3(re.hi - re.lo) + ' from its lowest to its highest'); if (re.lo < M(4)) S('its ring hangs down to ' + f3(re.lo) + ', in the way of the walk under it (' + f3(M(4)) + ')');
    for (let a = 0; a < 72; a++) { const t = a / 72 * Math.PI * 2; if (!ring.some(p => geo.boxDist(p, [cx + Math.sin(t) * (rr - 0.055), ry, cz + Math.cos(t) * (rr - 0.055)]) <= 0.03)) { S('its ring is broken at ' + (a * 5) + ' degrees round'); break; } }
    if (ring.some(p => Math.hypot(p.x - cx, p.z - cz) < 0.8 * rr)) S('its ring is not open in the middle'); if (ring.some(p => lum(p.c) < 150)) S('its ring is ' + ring.find(p => lum(p.c) < 150).c + ', and it is pale metal (a light of 150 or more)');
    const rods = many(q, 'rod'); if (rods.length < 4) S('its ring hangs on ' + rods.length + ' rods, and it hangs level on four'); rods.forEach((p, i) => { const [lo, up] = geo.ends(p).sort((a, b) => a[1] - b[1]);
      if (!ring.some(k => geo.boxDist(k, lo) <= TOUCH)) S('its rod ' + i + ' ends below at (' + lo.map(f3).join(', ') + '), not on its ring'); if (!many(q, 'purlin').some(k => geo.boxDist(k, up) <= TOUCH)) S('its rod ' + i + ' ends above at (' + up.map(f3).join(', ') + '), touching no purlin'); });
    /* THE BOARD, dark, long, level, across the front, fixed to the front pair of beams; it stands no higher than the roof over it */
    const sg = many(q, 'sign'), bd = sg.length ? sg.reduce((a, p) => ext([p]).x1 - ext([p]).x0 > ext([a]).x1 - ext([a]).x0 ? p : a) : null; if (!bd) { S('it has no sign board'); return X0; } const b = ext([bd]);
    if (lum(bd.c) > 70) S('its sign board is ' + bd.c + ', and the board is dark (a light of 70 at most), for light letters on it'); if (bd.rz || bd.rx || bd.ry) S('its sign board is not level across the front');
    if (b.x1 - b.x0 < 0.6 * w || b.x1 - b.x0 < Math.min(5.2, 1.4 * Math.abs(hold[1] - X0))) S('its sign board is ' + f3(b.x1 - b.x0) + ' wide, and it runs across the front'); if (Math.abs((b.x0 + b.x1) / 2 - X0) > 0.02) S('its sign board is not over the middle of the front');
    if ((b.z0 + b.z1) / 2 < D / 2 - 0.4) S('its sign board is not on its front (its middle ' + f3((b.z0 + b.z1) / 2) + ' from the middle)');
    [-1, 1].forEach(sd => { const fb = bs.filter(p => Math.sign(mid(p).x - X0) === sd).sort((m, n) => mid(n).z - mid(m).z)[0], hit = fb && (() => { const [m, n] = geo.ends(fb); for (let t = 0; t <= 1; t += 0.01) { const y = m[1] + t * (n[1] - m[1]), x = m[0] + t * (n[0] - m[0]); if (x > b.x0 && x < b.x1 && y + fb.h / 2 > b.lo && y - fb.h / 2 < b.hi) return ext([fb]).z1 >= b.z0 - 0.08; } return false; })(); if (!hit) S('its sign board is not fixed to its front beam on the ' + (sd < 0 ? 'left' : 'right')); });
    [b.x0, b.x1].forEach(x => { const y = at(x, D / 2 - 0.3); if (y < b.hi) S('its sign board stands ' + f3(b.hi - y) + ' over the roof at its end, ' + f3(x)); });
    return X0; };
  gable(ps, '', [null, null]);
  /* its name on the board: one face without a palm; with one, two faces, the first word and the rest, left to right, the palm
     standing between them with its fronds over the board; and nothing else of it changes */
  const slot = ps.filter(p => p.slot === 'name');
  if (slot.length !== 1) R.push('it leaves ' + slot.length + ' places for its name (slot "name"), and its board has one');
  else { const nm = named.filter(p => p.slot === 'name');
    if (!nm.length || nm[0].text !== 'Los Jacarandas') R.push('given the name "Los Jacarandas", its board\'s face carries ' + JSON.stringify(nm.length ? nm[0].text : undefined));
    if (ext(slot).x1 - ext(slot).x0 < 2) R.push('the place for its name is ' + f3(ext(slot).x1 - ext(slot).x0) + ' wide, too short for a name read from the walk (2 or more)'); }
  const J_ = (o, say) => { try { return h.build(o, say); } catch (err) { R.push('told ' + say + ', it throws: ' + err.message); return null; } };
  [{}, { rise: 1.77, join: [{ out: 2, rest: 1.35 }, { out: 1.5, rest: 1.15 }] }, { depth: 6, rise: 1.77, join: [{ out: 2, rest: 1.35 }, { out: 1.5, rest: 1.15 }] }, { depth: 8 }].forEach(o => { const D = o.depth || d, say = 'told a palm' + (o.join ? ' and joined at both ends' : '') + (o.depth ? ' and ' + D + ' deep' : '') + ', ', q = J_(Object.assign({ name: 'Los Jacarandas Altos', palm: true }, o), 'a palm'), no = J_(Object.assign({ name: 'Los Jacarandas Altos' }, o), 'a name'); if (!q || !no) return;
    const f = q.filter(p => p.slot === 'name'), bd = ext(many(q, 'sign')), rest = L => JSON.stringify(L.filter(p => p.slot !== 'name' && p.part !== 'palm'));
    if (f.map(p => p.text).join('|') !== 'Los|Jacarandas Altos') { R.push(say + 'its board\'s faces read ' + JSON.stringify(f.map(p => p.text)) + ', not its first word and the rest'); return; } if (rest(q) !== rest(no)) R.push(say + 'something else of it changes');
    const [a, b] = f.map(p => ext([p])), palm = many(q, 'palm'), green = p => { const n = parseInt(p.c.slice(1), 16); return (n >> 8 & 255) > (n >> 16 & 255) + 40; }, fr = palm.filter(green), tr = palm.filter(p => !green(p)), pe = palm.length ? ext(palm) : null;
    if (a.x0 < bd.x0 || b.x1 > bd.x1 || a.x1 > b.x0) R.push(say + 'its two words do not stand one after the other on the board'); if (!pe || fr.length < 5) { R.push(say + 'it has ' + fr.length + ' green fronds, and a palm reads as one with five or more'); return; }
    if (!tr.length || ext(tr).x0 < a.x1 - 1e-6 || ext(tr).x1 > b.x0 + 1e-6) R.push(say + 'its trunk does not stand between the two words'); if (tr.length && !(ext(tr).lo > bd.lo - 1e-6 && ext(tr).lo < bd.hi - 0.2 && ext(tr).z0 > bd.z1 - 0.08 && ext(tr).z0 < bd.z1 + 0.05 && ext(tr).z1 > bd.z1 + 0.02)) R.push(say + 'its trunk does not stand on the face of the board'); if (!(pe.hi > bd.hi + 0.1)) R.push(say + 'its fronds do not stand over the board'); if (pe.hi - pe.lo > 1 || pe.z1 > D / 2 + 1e-6) R.push(say + 'its palm is not a small one on the board'); });
  /* DEEPER, standing alone: its footprint is as deep as it was told; it is the same gable, on the same four posts at its corners,
     with nothing else on the ground; every part is within that footprint, and what is open to the sky says so */
  [4, 5.5, 6, 8].forEach(D => { const say = 'told a depth of ' + D + ', ', q = J_({ depth: D }, 'a depth'); if (!q) return; const sp = typeof h.shape.spanOf === 'function' ? h.shape.spanOf({ depth: D }) : null, b = ext(q);
    if (JSON.stringify(sp) !== JSON.stringify([w, D])) R.push(say + 'it says its footprint is ' + JSON.stringify(sp)); if (b.x0 < -w / 2 - 1e-6 || b.x1 > w / 2 + 1e-6 || b.z0 < -D / 2 - 1e-6 || b.z1 > D / 2 + 1e-6 || b.z1 - b.z0 < D - 0.4) R.push(say + 'it reaches from ' + f3(b.z0) + ' to ' + f3(b.z1) + ' along the walk, and ' + f3(b.x0) + ' to ' + f3(b.x1) + ' across');
    if (D === d && JSON.stringify(q) !== JSON.stringify(ps)) R.push(say + 'which is its own, it is not the canopy told nothing'); gable(q, say, [null, null], D); h.skyOver(q, w, D).forEach(s => R.push(say + s));
    const low = q.filter(p => ext([p]).lo < M(4)); if (many(low, 'post').length !== 4 || many(low, 'footing').length !== 4 || low.length !== 8 || low.some(p => Math.abs(mid(p).x) < w / 2 - 0.45 || Math.abs(mid(p).z) < D / 2 - 0.45)) R.push(say + 'it does not stand on four posts at its corners alone'); });
  /* RAISED. Its posts stand where they stood and everything they carry goes up by as much; the footings do not move */
  { const UP = 0.82, low = q => q.filter(p => ext([p]).lo < 0.35), foot = q => JSON.stringify(low(q).map(p => { const b = ext([p]); return [b.x0, b.x1, b.z0, b.z1].map(f3); })), plain = J_({}, 'nothing'), up = J_({ rise: UP }, 'a rise of ' + UP);
    if (plain && up) { if (foot(plain) !== foot(up)) R.push('raised by ' + UP + ', it does not stand on the ground it stood on');
      if (plain.length !== up.length) R.push('raised by ' + UP + ', it has ' + up.length + ' parts, and ' + plain.length + ' before');
      else plain.forEach((p, i) => { const a = ext([p]), b = ext([up[i]]); if (a.lo < 0.35) { if (p.part === 'post' && Math.abs(b.hi - a.hi - UP) > 1e-6) R.push('raised by ' + UP + ', its post ' + i + ' reaches ' + f3(b.hi) + ', not the plate it carried'); }
        else if (Math.abs(b.lo - a.lo - UP) > 1e-6 || Math.abs(b.hi - a.hi - UP) > 1e-6) R.push('raised by ' + UP + ', its ' + p.part + ' (part ' + i + ') goes up ' + f3(b.lo - a.lo)); }); }
    const plate = Math.min(...of('plate').map(p => ext([p]).lo)) + UP;
    /* JOINED. At that end nothing of it is on the ground: a row of piers, three or more, stands on the roof, `rest` under the plate, two short posts
       on each up to it; the beams run on past them, under open slats; and what it tells the engine is where it is built */
    [[[{ out: 1.5 }, null], [0.5, 0]], [[null, { out: 2, rest: 1.4 }], [0, 1.4]], [[{ out: 2, rest: 1.35 }, { out: 1.5, rest: 1.15 }], [1.35, 1.15]], [[{ out: 1, rest: 0.9 }, { out: 3, rest: 2 }], [0.9, 2]], [[{ out: 3, rest: 2 }, { out: 3, rest: 2 }], [2, 2]],
      [[{ out: 2, rest: 1.35 }, { out: 1.5, rest: 1.15 }], [1.35, 1.15], 6], [[null, { out: 2, rest: 1.4 }], [0, 1.4], 4.5], [[{ out: 3, rest: 2 }, { out: 1, rest: 0.9 }], [2, 0.9], 8]].forEach(([J, rest, deep]) => { const D = deep || d, told = Object.assign({ rise: UP, join: J }, deep ? { depth: deep } : {}), say = 'joined ' + JSON.stringify(J) + (deep ? ' and ' + deep + ' deep' : '') + ', ', q = J_(told, 'a rise and the joins ' + JSON.stringify(J)); if (!q) return;
      const X0 = gable(q, say, J, D), ends = typeof h.shape.joinEnds === 'function' ? h.shape.joinEnds(told) : [];
      { const sp = typeof h.shape.spanOf === 'function' ? h.shape.spanOf(told) : null; if (JSON.stringify(sp) !== JSON.stringify([w, D])) R.push(say + 'it says its footprint is ' + JSON.stringify(sp)); }
      h.skyOver(q, 12, D).forEach(s => R.push(say + s));
      if (J[0] && J[1] && low(q).length) R.push(say + 'its ' + low(q)[0].part + ' is on the ground, and joined at both ends it stands on the two buildings');
      J.forEach((g, i) => { const sd = i ? 1 : -1, way = i ? 'right' : 'left', E = ends[i], mine = q.filter(p => Math.sign(mid(p).x) === sd && ['footing', 'post', 'pier', 'short post'].includes(p.part));
        if (!g) { if (E) R.push(say + 'it says where its ' + way + ' end meets a building, and it joins nothing there'); if (many(mine, 'post').length !== 2 || many(mine, 'footing').length !== 2 || many(mine, 'pier').length) R.push(say + 'its ' + way + ' side, which joins nothing, does not stand on two posts of its own'); return; }
        const at = sd * (1.8 + g.out), P = many(mine, 'pier'), B = P.map(p => ext([p])); if (many(mine, 'post').length || many(mine, 'footing').length) R.push(say + 'a post still stands on the ground at its ' + way + ' side');
        const PZ = B.map(b => (b.z0 + b.z1) / 2).sort((a, b) => a - b), step = PZ.slice(1).map((z, k) => z - PZ[k]);
        if (P.length < 3 || Math.max(...step) > 1.85 || Math.min(...step) < 1.15 || PZ[0] > 0.6 - D / 2 || PZ[P.length - 1] < D / 2 - 0.6 || B.some(b => Math.abs((b.x0 + b.x1) / 2 - at) > 1e-6 || Math.abs(b.lo - (plate - rest[i])) > 1e-6)) { R.push(say + 'its ' + way + ' side does not stand on a row of three piers or more at ' + f3(at) + ', 1.15 to 1.85 apart from its back to its front (it has ' + PZ.map(f3).join(', ') + '), their feet at ' + f3(plate - rest[i])); return; }
        B.forEach((b, k) => { const s = many(mine, 'short post').map(p => ext([p])).filter(c => c.x0 > b.x0 && c.x1 < b.x1 && c.z0 > b.z0 && c.z1 < b.z1); if (s.length !== 2 || s.some(c => Math.abs(c.lo - b.hi) > 0.01 || Math.abs(c.hi - plate) > 0.01)) R.push(say + 'the pier ' + k + ' at its ' + way + ' side carries no pair of short posts from its top (' + f3(b.hi) + ') up to the plate (' + f3(plate) + ')'); });
        /* past the piers: the beams run on, and slats over them, open */
        const tips = many(q, 'beam').map(p => ext([p])).filter(b => sd > 0 ? b.x1 > X0 + 1 : b.x0 < X0 - 1).map(b => sd * (sd > 0 ? b.x1 : b.x0) - sd * at); if (!tips.length || Math.min(...tips) < 0.8) R.push(say + 'its beams stop ' + f3(Math.min(...tips)) + ' past the piers at its ' + way + ' end, and they run on over that roof (0.8 or more)');
        const sl = many(q, 'slat').map(p => ext([p])).filter(b => Math.sign(b.x0 + b.x1) === sd); let over = 0, n = 0, bare = 0, gap = 0; for (let z = 0.2 - D / 2; z <= D / 2 - 0.3; z += 0.01) { n++; if (sl.some(b => z > b.z0 && z < b.z1 && sd * (sd > 0 ? b.x1 : b.x0) > sd * at + 0.8 && sd * (sd > 0 ? b.x0 : b.x1) < sd * at)) { over++; bare = 0; } else { bare += 0.01; gap = Math.max(gap, bare); } }
        if (over / n < 0.2 || over / n > 0.6 || gap > 0.25) R.push(say + 'the slats past its ' + way + ' piers cover ' + Math.round(100 * over / n) + '% with gaps up to ' + f3(gap) + ', and they are open slats (20 to 60%, no gap over 0.25)');
        if (!E || !Array.isArray(E.at) || !Array.isArray(E.boxes)) { R.push(say + 'it does not say where its ' + way + ' end stands'); return; }
        const want = B.flatMap(b => [[b.x0, b.z0], [b.x1, b.z0], [b.x0, b.z1], [b.x1, b.z1]]), has = (A, p) => A.some(c => Math.abs(c[0] - p[0]) < 1e-6 && Math.abs(c[1] - p[1]) < 1e-6);
        if (E.at.length !== 4 * P.length || want.some(p => !has(E.at, p))) R.push(say + 'it says its ' + way + ' piers stand at ' + JSON.stringify(E.at) + ', and those are not every corner of each');
        if (Math.abs(E.foot - (plate - rest[i])) > 1e-6) R.push(say + 'it says its ' + way + ' piers stand at ' + f3(E.foot) + ' up, and that is not where they are built');
        const past = q.map(p => Object.assign(ext([p]), { part: p.part })).filter(b => sd > 0 ? b.x1 > 2 + 1e-6 : b.x0 < -2 - 1e-6), U = past.reduce((m, b) => [Math.min(m[0], b.x0), Math.min(m[1], b.z0), Math.max(m[2], b.x1), Math.max(m[3], b.z1)], [9, 9, -9, -9]), X = E.boxes[0];
        if (E.boxes.length !== 1 || U[1] < X[1] - 1e-6 || U[3] > X[3] + 1e-6 || (sd > 0 ? U[2] > X[2] + 1e-6 || X[2] > U[2] + 0.1 || X[0] > 2 : U[0] < X[0] - 1e-6 || X[0] < U[0] - 0.1 || X[2] < -2)) R.push(say + 'it says its ' + way + ' end is over ' + JSON.stringify(E.boxes) + ', and it reaches ' + JSON.stringify(U.map(f3)));
        const lowest = Math.min(...past.filter(b => b.part !== 'pier' && b.part !== 'short post').map(b => b.lo)); if (!(E.beam <= lowest + 1e-6 && E.beam > lowest - 0.02)) R.push(say + 'it says its beams come as low as ' + f3(E.beam) + ' at its ' + way + ' end, and the lowest of what runs over the roof there is at ' + f3(lowest)); }); });
    [['a rise below the ground', { rise: -0.1 }], ['a rise too high', { rise: 2.01 }], ['a rise in words', { rise: '1' }], ['a join that is no list', { join: 1 }], ['an end that turns back', { join: [{ out: 1, back: 0.5 }, null] }], ['a short post too long', { join: [{ out: 1, rest: 2.01 }, null] }], ['a short post of nothing', { join: [{ out: 1, rest: 0 }, null] }], ['an end too far out', { join: [null, { out: 3.01 }] }],
      ['a depth too short', { depth: 3.9 }], ['a depth too long', { depth: 8.1 }], ['a depth in words', { depth: '6' }], ['a palm in words', { palm: 'yes' }], ['a palm with no name', { palm: true }]].forEach(([say, o]) => {
      const q = J_(o, say); if (typeof h.shape.refused !== 'function' || !h.shape.refused(o).length) R.push('told ' + say + ', it does not refuse it'); if (q && plain && JSON.stringify(q) !== JSON.stringify(plain)) R.push('told ' + say + ', it builds something other than the canopy as it is');
      if (typeof h.shape.spanOf === 'function' && JSON.stringify(h.shape.spanOf(o)) !== JSON.stringify(span)) R.push('told ' + say + ', it says its footprint is ' + JSON.stringify(h.shape.spanOf(o))); });
    if (!h.shape.refused({ palm: true, name: ' Jacarandas ' }).length) R.push('told a palm and a name of one word, it does not refuse it'); if (h.shape.refused({ palm: true, name: 'Los Jacarandas' }).length || h.shape.refused({ palm: false }).length) R.push('told a palm and a name of two words, it refuses it'); }
  /* what is open to the sky on top is its own part, marked: the metal roof and the top of every rib and the ridge */
  if (of('roof').concat(of('ridge')).some(p => !p.top)) R.push('its roof is not marked open to the sky on top (top), and a later layer of snow finds it by that');
  return R;
};
