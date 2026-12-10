/* THE CANOPY's own measures (engine/shapes.js, grep "THE CANOPY"; asked by test/structures.js). The numbers are the
   walkway's and the person's: a walkway four tiles wide; its peak 9 to 10 m up, over a one-storey row of shops (7 m); the
   walk under it open below 4 m but at its four corners; a hoop wider than a person is tall, under the peak and over the walk. */
'use strict';
module.exports = ({ ps, e, of, ext, f3, lum, M, span, named }) => {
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
  /* an open roof: slats with the sky between them, four hips and rafters under them */
  const slats = of('slat');
  if (of('hip').length !== 4) R.push('it has ' + of('hip').length + ' hip rafters, and a four-sided roof has four');
  if (of('rafter').length < 12) R.push('it has ' + of('rafter').length + ' rafters up its faces, under the 12 that carry slats across four faces');
  if (slats.length < 16) R.push('it has ' + slats.length + ' slats, under the 16 a roof of slats on four faces needs');
  else { const area = slats.reduce((a, p) => { const q = ext([p]); return a + (q.x1 - q.x0) * (q.z1 - q.z0); }, 0), roof = (e.x1 - e.x0) * (e.z1 - e.z0);
    if (area > 0.75 * roof) R.push('its slats cover ' + Math.round(100 * area / roof) + '% of the roof seen from above, and an open roof of slats shows the sky between them (75% at most)');
    if (area < 0.3 * roof) R.push('its slats cover ' + Math.round(100 * area / roof) + '% of the roof seen from above — a few sticks, not a roof (30% at least)'); }
  /* the hoop, under the peak and over the walk, with its lights */
  const hoop = of('hoop'), kp = of('king post');
  if (!hoop.length) R.push('it has no hoop hanging under its peak');
  else { const he = ext(hoop);
    if (Math.abs((he.x0 + he.x1) / 2) > 0.15 || Math.abs((he.z0 + he.z1) / 2) > 0.15) R.push('its hoop hangs at (' + f3((he.x0 + he.x1) / 2) + ', ' + f3((he.z0 + he.z1) / 2) + '), not under the peak');
    if (he.x1 - he.x0 < 1.1) R.push('its hoop is ' + f3(he.x1 - he.x0) + ' across — a large ring, wider than a person is tall (1.1 or more)');
    if (he.lo < M(4)) R.push('its hoop hangs down to ' + f3(he.lo) + ', in the way of the walk under it (' + f3(M(4)) + ')');
    if (!kp.length) R.push('it has no king post for its peak, and its hoop hangs from one');
    else if (he.hi > ext(kp).lo) R.push('its hoop reaches ' + f3(he.hi) + ', over the foot of the king post it hangs from (' + f3(ext(kp).lo) + ')'); }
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
  return R;
};
