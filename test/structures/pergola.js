/* THE PERGOLA's own measures (engine/shapes.js, grep "THE PERGOLA"; asked by test/structures.js). The numbers are the person's
   and the shop's: a person walks under its beam into the door (2.5 m clear); under the one-storey shop it stands against
   (6.75 m); its back on the shop's wall; dark timber on round cream columns.
   PLANTED (2026-12-12, each alone in a copy outside the repository, run there as `node test/structures.js`, each red, this
   file's own as-drawn fingerprint line printed first for every one): the beam at 1.3 ("its beam is 1.300 up"); the brackets
   0.055 short of the ledger ("not pressed up under the ledger or the beam"); the battens cream ("its batten is #EEE5CF, and
   its timber is dark"); the rafters cut from 7 to 2 ("it has 4 rafters": the rule counts each rafter's two parts, so it
   would pass three rafters). */
'use strict';
const crypto = require('crypto');
/* THE PERGOLA AS DRAWN (the owner's confirmed rule of 2026-12-10, the first of the planter bed's three): every part it gives, in
   order, exactly as it was drawn when he looked at it (mq-v343, the branch the pergola was drawn on), fingerprinted. A change to
   the pergola is a new drawing he has not seen: it is made on purpose, shown to him, and this fingerprint moved with his yes. */
const AS_DRAWN = 'f268c241fe52c84b4c01952d845fbc1e94b36b183e68dd5c80aebc20298737c1';
const print = q => crypto.createHash('sha256').update(JSON.stringify(q)).digest('hex');
module.exports = ({ ps, e, of, ext, f3, lum, M, span, geo, build }) => {
  const R = [], [w, d] = span, mid = q => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 });
  let bare; try { bare = build(); } catch (err) { bare = err; }
  if (print(ps) !== AS_DRAWN || bare instanceof Error || print(bare) !== AS_DRAWN)
    R.push('it is not the pergola as drawn: its parts are not, one for one, the 33 it was drawn with (its fingerprint moved), and the pergola stays as drawn');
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
  /* its brackets carry, measured as each is drawn: its foot on the shop's wall (the bracket as baked reaches the wall, within
     0.005), its head pressed up under the ledger or the beam it carries (the head's end is over that part's underside, and
     the bracket as baked reaches its underside, no gap over 0.005 and no deeper into it than 0.03), and most of it (0.6 of
     its length or more) out in the open below, not hidden inside the ledger or the beam, so it is seen to carry */
  const GAP = 0.005, INTO = 0.03, SEEN = 0.6, carried = ['ledger', 'beam'].map(k => of(k)).flat();
  of('bracket').forEach((p, i) => { const [foot, head] = geo.ends(p).sort((a, b) => a[1] - b[1]), be = ext([p]);
    if (be.z0 > -d / 2 + GAP) R.push('its bracket ' + i + ' reaches back to ' + f3(be.z0) + ', off the shop\'s wall (' + f3(-d / 2) + ', within ' + f3(GAP) + ')');
    if (foot[2] > head[2]) R.push('its bracket ' + i + ' has its foot at (' + foot.map(f3).join(', ') + '), out from the wall past its head');
    const under = carried.filter(q => { const qe = ext([q]); return head[0] >= qe.x0 && head[0] <= qe.x1 && head[2] >= qe.z0 && head[2] <= qe.z1 && be.hi >= qe.lo - GAP && be.hi <= qe.lo + INTO; });
    if (!under.length) R.push('its bracket ' + i + ' reaches up to ' + f3(be.hi) + ' with its head at (' + head.map(f3).join(', ') + '), not pressed up under the ledger or the beam (their undersides ' +
      carried.map(q => f3(ext([q]).lo)).join(', ') + ', no gap over ' + f3(GAP) + ' and no deeper than ' + f3(INTO) + '), so it carries nothing');
    let out = 0; const N = 40; for (let k = 0; k <= N; k++) { const t = k / N, q = [0, 1, 2].map(j => foot[j] + t * (head[j] - foot[j]));
      if (carried.every(c => geo.boxDist(c, q) > 0)) out++; }
    if (out / (N + 1) < SEEN) R.push('its bracket ' + i + ' is ' + Math.round(100 * out / (N + 1)) + '% out in the open and the rest inside the ledger or the beam, hidden (' + Math.round(100 * SEEN) + '% at least)'); });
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
