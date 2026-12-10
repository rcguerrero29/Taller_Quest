/* THE PORCH's own measures (engine/shapes.js, grep "THE PORCH"; asked by test/structures.js). The numbers are the person's
   and the street's: under a one-storey row of shops (6.75 m) to the tops of its finials; a person walks in through the front
   and through the open side without stooping (a clear 2.1 m, more under the arch); its back on the shop front behind it. */
'use strict';
module.exports = ({ ps, e, of, ext, f3, lum, M, span, build }) => {
  const R = [], [w, d] = span, mid = q => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 });
  if (e.hi > M(6.75)) R.push('it stands ' + f3(e.hi) + ' (' + (e.hi * 1.8).toFixed(1) + ' m) to its finials, over the one-storey shop (6.75 m) it stands in front of');
  if (e.hi < M(4.5)) R.push('it stands ' + f3(e.hi) + ' (' + (e.hi * 1.8).toFixed(1) + ' m), too low for a porch of arches a person walks under (4.5 m or more)');
  if (Math.abs(e.z0 + d / 2) > 0.01) R.push('its back is at ' + f3(e.z0) + ', not on the shop front behind it (' + f3(-d / 2) + ')');
  const first = k => ps.findIndex(p => p.part === k), ORDER = ['base', 'pier', 'arch', 'voussoir', 'ledge', 'finial'];
  ORDER.forEach(k => { if (first(k) < 0) R.push('it has no ' + k); });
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
    if (mid(fa).z < d / 2 - 0.9) R.push('its wide arch is not on its front'); if (mid(sa).x < w / 2 - 0.6) R.push('its narrow arch is not on its east side'); }
  /* a person walks in through the front and through the open side; the other side is a wall */
  const through = (x0, x1, z0, z1, k) => ps.forEach(p => { if (p.part === 'floor') return; const q = ext([p]);
    if (q.x1 > x0 && q.x0 < x1 && q.z1 > z0 && q.z0 < z1 && q.lo < M(2.1) && q.hi > 0.06) R.push('its ' + p.part + ' stands in the way into it through its ' + k + ' (below ' + f3(M(2.1)) + ', 2.1 m)'); });
  if (fa) through(mid(fa).x - 0.3, mid(fa).x + 0.3, mid(fa).z - 0.3, mid(fa).z + 0.3, 'front arch');
  if (sa) through(mid(sa).x - 0.3, mid(sa).x + 0.3, mid(sa).z - 0.3, mid(sa).z + 0.3, 'side arch');
  if (fa && fa.lo < M(2.1)) R.push('its front arch springs at ' + f3(fa.lo) + ', under a person\'s reach (2.1 m)');
  const wall = of('wall');
  if (!wall.some(p => mid(ext([p])).x < -(w / 2 - 0.6))) R.push('its west side is not walled, and a corner porch is open on its front and one side');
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
  if (!fin.length) R.push('it has no finials');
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
};
