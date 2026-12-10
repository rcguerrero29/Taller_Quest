/* THE PLANTER BED's own measures (engine/shapes.js, grep "THE PLANTER BED"; asked by test/structures.js). The numbers are the
   person's: a raised bed knee to thigh high (0.45 to 0.9 m) and a sitter's reach across (1.0 to 2.0 m deep), in clay-coloured
   block, its edge scalloped, its plants spiky and one round, standing over its rim. */
'use strict';
const rgb = h => { const n = parseInt(String(h || '#000000').slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
module.exports = ({ ps, e, of, ext, f3, M }) => {
  const R = [];
  const first = k => ps.findIndex(p => p.part === k), ORDER = ['block', 'coping', 'scallop', 'soil'];
  ORDER.forEach(k => { if (first(k) < 0) R.push('it has no ' + k); });
  for (let i = 1; i < ORDER.length; i++) if (first(ORDER[i - 1]) >= 0 && first(ORDER[i]) >= 0 && first(ORDER[i]) < first(ORDER[i - 1]))
    R.push('its ' + ORDER[i] + ' is laid before its ' + ORDER[i - 1] + ' — it is built ' + ORDER.join(', then '));
  const blocks = of('block'), cop = of('coping'), sc = of('scallop');
  const wall = blocks.concat(cop);
  if (wall.length) { const we = ext(wall);
    if (we.hi < M(0.45) || we.hi > M(0.9)) R.push('its wall stands ' + f3(we.hi) + ' (' + (we.hi * 1.8).toFixed(2) + ' m), and a raised bed is knee to thigh high (0.45 to 0.9 m)');
    if (we.z1 - we.z0 < M(1.0) || we.z1 - we.z0 > M(2.0)) R.push('it is ' + f3(we.z1 - we.z0) + ' deep, and a bed is tended from its sides (1.0 to 2.0 m)'); }
  /* clay block, from one batch: every block one height, laid in courses with the joints moved along */
  blocks.forEach(p => { const [r, g, b] = rgb(p.c); if (!(r > 150 && r > g + 40 && g > b)) R.push('a block of it is ' + p.c + ', and it is clay-coloured'); });
  if (new Set(blocks.map(p => p.h)).size > 1) R.push('its blocks are ' + new Set(blocks.map(p => p.h)).size + ' heights, and blocks from one batch are one');
  const courses = [...new Set(blocks.map(p => Math.round(p.y * 1000)))].sort((a, b) => a - b);
  if (courses.length < 2) R.push('it is laid in ' + courses.length + ' course of block');
  else { const joints = c => new Set(blocks.filter(p => Math.round(p.y * 1000) === c && p.w > p.d).map(p => Math.round((p.x + p.w / 2) * 100)));
    const a = joints(courses[0]), b = joints(courses[1]), shared = [...a].filter(x => b.has(x) && Math.abs(x) < 95);
    if (shared.length) R.push('a joint of its first course runs straight up into its second (' + shared.length + ' of them), and block is laid a half block along'); }
  /* the scalloped edge: rounds standing above the coping along all four sides */
  if (sc.length < 12) R.push('its edge has ' + sc.length + ' scallops, too few to read as a scalloped edge (12 or more)');
  else if (cop.length) { const ce = ext(cop), se = ext(sc);
    if (se.hi < ce.hi + 0.04) R.push('its scallops rise ' + f3(se.hi - ce.hi) + ' over its coping, and a scalloped edge stands proud (0.04 or more)');
    if (new Set(sc.map(p => Math.sign(Math.round(p.x * 10)) + ',' + Math.sign(Math.round(p.z * 10)))).size < 4) R.push('its scallops do not run round it'); }
  /* the soil and the coping open to the sky; the plants over the rim */
  if (!cop.some(p => p.top) || !of('soil').some(p => p.top)) R.push('its coping and its soil are not marked open to the sky on top (top), and a later layer of snow finds them by that');
  const sp = of('spiky plant'), sh = of('shrub');
  if (sp.length < 8) R.push('it has ' + sp.length + ' spiky leaves, and a spiky plant is a rosette of eight or more');
  if (!sh.length) R.push('it has no round shrub');
  if (sp.some(p => p.s !== 'cone')) R.push('its spiky plant has leaves that are not points (cones)');
  if (sh.some(p => p.s !== 'sph')) R.push('its round shrub is not round (balls)');
  if (cop.length && sp.length && sh.length) { const top = ext(cop).hi;
    if (ext(sp).hi < top + 0.2) R.push('its spiky plants reach ' + f3(ext(sp).hi - top) + ' over its rim, and planted they stand over it (0.2 or more)');
    if (ext(sh).hi < top + 0.2) R.push('its shrub reaches ' + f3(ext(sh).hi - top) + ' over its rim (0.2 or more)'); }
  /* two rosettes, each grown its own way: not one rosette stamped twice */
  const by = {}; sp.forEach(p => { const k = p.x < 0 ? 'w' : 'e'; (by[k] = by[k] || []).push(p); });
  if (Object.keys(by).length < 2) R.push('it has one spiky rosette, and it is planted with two');
  else if (by.w.length === by.e.length && by.w.every((p, i) => Math.abs(p.h - by.e[i].h) < 1e-6 && Math.abs(p.rx - by.e[i].rx) < 1e-6)) R.push('its two spiky rosettes are one rosette stamped twice, and each grew its own way');
  return R;
};
