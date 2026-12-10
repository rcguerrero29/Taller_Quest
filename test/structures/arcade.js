/* THE ARCADE's own measures (engine/shapes.js, grep "THE ARCADE"; asked by test/structures.js). The numbers are the walkway's
   and the person's: four tiles across, its ends on the blocks' walls either side; a person walks under each arch with room
   (3 m clear); under the one-storey row of shops it joins (6.75 m); warm orange stucco with a cream cap on top. */
'use strict';
const rgb = h => { const n = parseInt(String(h || '#000000').slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
module.exports = ({ ps, e, of, ext, f3, lum, M, span }) => {
  const R = [], [w] = span, mid = q => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 });
  if (e.x1 - e.x0 < 3.8) R.push('it is ' + f3(e.x1 - e.x0) + ' across, and it crosses a walkway four tiles wide (3.8 or more)');
  if (e.hi > M(6.75)) R.push('it stands ' + f3(e.hi) + ' (' + (e.hi * 1.8).toFixed(1) + ' m), over the one-storey shops it joins (6.75 m)');
  const first = k => ps.findIndex(p => p.part === k), ORDER = ['pier', 'arch', 'voussoir', 'wall', 'cap'];
  ORDER.forEach(k => { if (first(k) < 0) R.push('it has no ' + k); });
  for (let i = 1; i < ORDER.length; i++) if (first(ORDER[i - 1]) >= 0 && first(ORDER[i]) >= 0 && first(ORDER[i]) < first(ORDER[i - 1]))
    R.push('its ' + ORDER[i] + ' is put up before its ' + ORDER[i - 1] + 's — it is built ' + ORDER.join(', then '));
  /* its ends on the blocks' walls, from the floor to its top */
  const piers = of('pier').map(p => ext([p]));
  [-1, 1].forEach(s => { const end = piers.find(q => (s < 0 ? q.x0 : q.x1) * s >= w / 2 - 0.005);
    if (!end) R.push('no pier of it stands against the block on its ' + (s < 0 ? 'west' : 'east') + ' side (at ' + f3(s * w / 2) + ')');
    else if (end.hi < e.hi - 0.3) R.push('its ' + (s < 0 ? 'west' : 'east') + ' end meets the block only to ' + f3(end.hi) + ', and it joins the block up to its cap'); });
  /* three round arches in a row across, alike. Round is a half circle, read on the part itself: a ring (torus) drawn over
     half a turn (arc π), not turned about its own axis or tipped out of its wall (rx and rz 0, ry a whole or half turn), and
     scaled the same across as up (sx equal to sy), so it is a circle and not an ellipse, a segment or a lintel. And as
     drawn it rises from where it springs half as far as it spans, within 3%, what straight facets take off its crown
     (eight facets to the half circle take 2%) */
  const arches = of('arch').map(p => Object.assign(ext([p]), { p })).sort((a, b) => mid(a).x - mid(b).x), ROUND = 0.03, IMPOST = 0.05;
  if (arches.length !== 3) R.push('it turns ' + arches.length + ' arches, and an arcade of three turns three');
  else { const ws = arches.map(q => q.x1 - q.x0);
    if (Math.max(...ws) - Math.min(...ws) > 0.01) R.push('its arches are ' + ws.map(f3).join(', ') + ' wide, and an arcade\'s arches are alike');
    const near = (v, k) => Math.abs(v - k) < 1e-6, whole = v => near(Math.abs(Math.round(v / Math.PI) * Math.PI - v), 0);
    arches.forEach((q, i) => { const x = mid(q).x, rise = q.hi - q.lo, half = (q.x1 - q.x0) / 2, a = q.p;
      if (a.s !== 'torus') R.push('its arch ' + i + ' is a ' + (a.s || 'box') + ', not a ring turned as a half circle (a torus)');
      else { const bad = [];
        if (!near(a.arc === undefined ? 2 * Math.PI : a.arc, Math.PI)) bad.push('drawn over ' + f3(a.arc === undefined ? 2 * Math.PI : a.arc) + ' of a turn, not half (π)');
        if (!near(a.rx || 0, 0) || !near(a.rz || 0, 0) || !whole(a.ry || 0)) bad.push('turned (rx ' + f3(a.rx || 0) + ', ry ' + f3(a.ry || 0) + ', rz ' + f3(a.rz || 0) + ') out of a half circle standing upright in its wall');
        if (!near(a.sx === undefined ? 1 : a.sx, a.sy === undefined ? 1 : a.sy)) bad.push('scaled ' + f3(a.sx === undefined ? 1 : a.sx) + ' across and ' + f3(a.sy === undefined ? 1 : a.sy) + ' up, an ellipse and not a circle');
        if (bad.length) R.push('its arch ' + i + ' is not round: ' + bad.join('; ')); }
      if (Math.abs(rise / half - 1) > ROUND) R.push('its arch ' + i + ' rises ' + f3(rise) + ' over a span of ' + f3(2 * half) + ', ' + (rise / half).toFixed(2) + ' of its half span, and a round arch rises its half span (within ' + Math.round(100 * ROUND) + '%)');
      /* the whole opening under it, from the inside of the ring on one side to the other as it is drawn (scaled across), less
         the imposts' lip (0.04) */
      const open = a.s === 'torus' ? ((a.r || 0) - (a.t || 0)) * (a.sx === undefined ? 1 : a.sx) - IMPOST : half - 0.14 - IMPOST;
      ps.forEach(p => { const r = ext([p]); if (r.x1 > x - open && r.x0 < x + open && r.lo < M(3) && r.hi > 0.02 && p.part !== 'arch')
        R.push('its ' + p.part + ' stands in the way under its arch ' + i + ' (below ' + f3(M(3)) + ', 3 m, within ' + f3(open) + ' of its middle)'); });
      if (q.lo < M(3)) R.push('its arch ' + i + ' springs at ' + f3(q.lo) + ', under 3 m (' + f3(M(3)) + ')'); }); }
  /* the voussoirs stand proud of the wall laid over them, so where each narrow course is cut to the arch is behind them */
  const vous = of('voussoir'), laid = of('wall');
  if (vous.length && laid.length && Math.min(...vous.map(p => p.d)) < Math.max(...laid.map(p => p.d)) + 0.02)
    R.push('its voussoirs stand ' + f3((Math.min(...vous.map(p => p.d)) - Math.max(...laid.map(p => p.d))) / 2) + ' proud of the wall over them, and they stand out at least 0.010 so the wall\'s cut courses do not show on its face');
  /* warm orange stucco, a cream cap on top, marked open to the sky */
  of('pier').concat(of('wall')).forEach(p => { const [r, g, b] = rgb(p.c);
    if (!(r > 180 && r - b > 70 && r > g && g > b)) R.push('its ' + p.part + ' is ' + p.c + ', and it is warm orange stucco'); });
  const cap = of('cap');
  if (!cap.length) R.push('it has no cap');
  else { if (cap.some(p => lum(p.c) < 200)) R.push('its cap is ' + cap.map(p => p.c).join(', ') + ', and its cap is cream (a light of 200 or more)');
    if (ext(cap).hi < e.hi - 0.001) R.push('its cap is not on top of it');
    if (ext(cap).x1 - ext(cap).x0 < w - 0.01) R.push('its cap does not run the whole way across');
    if (!cap.some(p => p.top) || ext(cap.filter(p => p.top)).hi < e.hi - 0.001) R.push('the top of its cap is not marked open to the sky on top (top), and a later layer of snow finds it by that'); }
  return R;
};
