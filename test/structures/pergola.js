/* THE PERGOLA's own measures (engine/shapes.js, grep "THE PERGOLA"; asked by test/structures.js). The numbers are the person's
   and the shop's: a person walks under its beam into the door (2.5 m clear); under the one-storey shop it stands against
   (6.75 m); its back on the shop's wall; dark timber on round cream columns. */
'use strict';
module.exports = ({ ps, e, of, ext, f3, lum, M, span }) => {
  const R = [], [w, d] = span, mid = q => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 });
  if (e.hi > M(6.75)) R.push('it stands ' + f3(e.hi) + ' (' + (e.hi * 1.8).toFixed(1) + ' m), over the one-storey shop it stands against (6.75 m)');
  if (Math.abs(e.z0 + d / 2) > 0.01) R.push('its back is at ' + f3(e.z0) + ', not on the shop\'s wall behind it (' + f3(-d / 2) + ')');
  const first = k => ps.findIndex(p => p.part === k), ORDER = ['column', 'beam', 'rafter', 'batten'];
  ORDER.forEach(k => { if (first(k) < 0) R.push('it has no ' + k); });
  for (let i = 1; i < ORDER.length; i++) if (first(ORDER[i - 1]) >= 0 && first(ORDER[i]) >= 0 && first(ORDER[i]) < first(ORDER[i - 1]))
    R.push('its ' + ORDER[i] + 's are put up before its ' + ORDER[i - 1] + 's — it is built ' + ORDER.join(', then '));
  /* round cream columns, two, standing free at the front, each from the floor to the beam */
  const cols = of('column'), shafts = cols.filter(p => p.s === 'cyl' && p.h > 0.5);
  if (shafts.length !== 2) R.push('it stands on ' + shafts.length + ' round column shafts, and a pergola against a front stands on two at its front');
  cols.forEach(p => { if (lum(p.c) < 190) R.push('a piece of its columns is ' + p.c + ', and its columns are cream (a light of 190 or more)'); });
  const beam = of('beam');
  if (beam.length && cols.length) { const be = ext(beam);
    new Set(cols.map(p => Math.sign(p.x))).forEach(s => { const ce = ext(cols.filter(p => Math.sign(p.x) === s));
      if (ce.lo > 0.005) R.push('its ' + (s < 0 ? 'west' : 'east') + ' column does not stand on the floor');
      if (Math.abs(ce.hi - be.lo) > 0.01) R.push('its ' + (s < 0 ? 'west' : 'east') + ' column ends at ' + f3(ce.hi) + ', and the beam it carries starts at ' + f3(be.lo));
      if (mid(ce).z < d / 2 - 0.6) R.push('its ' + (s < 0 ? 'west' : 'east') + ' column does not stand at its front'); });
    if (be.lo < M(2.5)) R.push('its beam is ' + f3(be.lo) + ' up, under the 2.5 m (' + f3(M(2.5)) + ') a person walks under into a door'); }
  /* dark timber: the beam, the ledger, the rafters and battens */
  ['beam', 'ledger', 'rafter', 'batten'].forEach(k => of(k).forEach(p => { if (lum(p.c) > 90) R.push('its ' + k + ' is ' + p.c + ', and its timber is dark (a light of 90 at most)'); }));
  if (!of('ledger').length || ext(of('ledger')).z0 > -d / 2 + 0.01) R.push('nothing of it is fixed to the shop\'s wall behind it (a ledger)');
  /* its brackets carry: each runs from its foot on the wall to its head under the ledger or the beam it holds up, and both
     ends touch (a bracket's ends are where its stick ends: its middle, half its length along the way it is turned) */
  const WALL = 0.06, IN = 0.03, held = ['ledger', 'beam'].map(k => of(k)).flat().map(p => ext([p]));
  of('bracket').forEach((p, i) => { const L = (p.d || 0) / 2, rx = p.rx || 0, ry = p.ry || 0, u = [Math.cos(rx) * Math.sin(ry), -Math.sin(rx), Math.cos(rx) * Math.cos(ry)];
    const [foot, head] = [-1, 1].map(s => [p.x + s * L * u[0], p.y + s * L * u[1], p.z + s * L * u[2]]).sort((a, b) => a[1] - b[1]);
    if (foot[2] > -d / 2 + WALL) R.push('its bracket ' + i + ' has its foot at (' + foot.map(f3).join(', ') + '), off the shop\'s wall (within ' + f3(WALL) + ' of ' + f3(-d / 2) + ')');
    if (!held.some(q => head[0] >= q.x0 - IN && head[0] <= q.x1 + IN && head[2] >= q.z0 - IN && head[2] <= q.z1 + IN && head[1] >= q.lo - IN && head[1] <= q.hi + IN))
      R.push('its bracket ' + i + ' ends at (' + head.map(f3).join(', ') + '), under neither the ledger nor the beam (within ' + f3(IN) + '), so it carries nothing'); });
  if (of('rafter').length < 5) R.push('it has ' + of('rafter').length + ' rafters, and a pergola\'s roof is five or more');
  /* the tails of the rafters run on past the beam */
  const r = of('rafter').length && ext(of('rafter')), b = beam.length && ext(beam);
  if (r && b && r.z1 < b.z1 + 0.1) R.push('its rafters stop ' + f3(r.z1 - b.z1) + ' past its beam, and their tails run on past it (0.1 or more)');
  /* the battens on top, open to the sky */
  const bt = of('batten');
  if (!bt.length || bt.some(p => !p.top)) R.push('its battens are not all marked open to the sky on top (top), and a later layer of snow finds them by that');
  else if (ext(bt).hi < e.hi - 0.001) R.push('its battens are not on top of it');
  return R;
};
