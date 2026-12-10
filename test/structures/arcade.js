/* THE ARCADE's own measures (engine/shapes.js, grep "THE ARCADE"; asked by test/structures.js). The numbers are the walkway's
   and the person's: four tiles across, its ends on the blocks' walls either side; a person walks under each arch with room
   (3 m clear); under the one-storey row of shops it joins (6.75 m); warm orange stucco with a cream cap on top. */
'use strict';
const rgb = h => { const n = parseInt(String(h || '#000000').slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rules = (ps, { ext, f3, lum, M, span }) => {
  const R = [], [w] = span, mid = q => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 }), e = ext(ps), of = key => ps.filter(p => p.part === key);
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

/* ITS DEPTH IS A SETTING (2026-12-10): `depth`, in tiles, front to back. Half a tile when nothing says otherwise, and then the
   very parts it gave before it took a setting, byte for byte (DEFAULT_SHA below is what it gave on the day the setting came:
   a change to the arcade as it stands by default is a change to this number, said in the commit). It takes a depth from a
   quarter of a tile to a tile and a half (LEAST, MOST). WHOSE NUMBERS THESE ARE: the default, half a tile, with the arches, the
   trim and the top following the depth, is the owner's, and so is the deepest, a tile and a half (MOST, 2.7 m), deep enough
   to read as a covered passage or a short hall (each arch then a passage 1.65 times as long as it is wide). The shallowest, a
   quarter of a tile (LEAST, 0.45 m), is the BUILDER'S CHOICE, not the owner's: it is half the default, and there each free
   pier is still 0.25 deep against 0.34 wide (0.74 of its width, the end piers 0.83 of theirs), so it reads as a pier and not
   as a slab with holes in it. Everything of it that runs front to back follows the depth: the plinth, the piers, the soffit
   under each arch, the voussoirs and the imposts on both faces, the keystones, the wall over the arches and the cap, so every
   part is as much deeper or shallower as the arcade is, and nothing across or up moves. Every rule above holds, every part is
   its default part but for how deep it is, and the footprint it says holds it, at EVERY depth it takes, swept below (SWEEP):
   every step of 0.05 from the least to the most, the default, and depths between the steps, so a fault that shows only in
   part of the range is found. A depth it does not take (not a number, not finite, outside the range, not a plain number but
   a Number or a String wrapped as an object, or not the setting's own: one the settings inherit, an object's prototype
   answering for it) builds the arcade as it is by default, and so does a setting it does not know. `spanOf(settings)` is its
   footprint at that depth. None of these numbers is read from the arcade. */
const DEFAULT = 0.5, LEAST = 0.25, MOST = 1.5;
/* every depth it is built at and measured: the steps of 0.05 from the least to the most (counted in hundredths, so 0.05 added
   twenty-five times does not drift past the most), the default, and depths between the steps, near each end and in the middle */
const STEP = 0.05, BETWEEN = [0.2501, 0.31, 0.4999, 0.5001, 0.618, 0.777, 0.93, 1.0499, 1.234, 1.4999];
const SWEEP = [...new Set([...Array(Math.round((MOST - LEAST) / STEP) + 1).keys()].map(k => Math.round((LEAST + k * STEP) * 100) / 100)
  .concat(DEFAULT, BETWEEN))].sort((a, b) => a - b);
const DEEP = ['d', 'sz'];   /* what of a part the depth may change: how deep it is, and a ring's scale front to back */
const DEFAULT_SHA = '264c44fd189d27d516f8be55f2d17607353d46ce2fc2815f584025fb43f5cc08';
const crypto = require('crypto'), fs = require('fs'), path = require('path');
/* the footprint at a depth is said on the arcade itself (SHAPES.arcade.spanOf), which test/structures.js does not hand on: it is
   read from the same file, loaded as test/structures.js loads it */
const LIB = () => new Function(fs.readFileSync(path.join(__dirname, '..', '..', 'engine', 'shapes.js'), 'utf8') + '\n;return SHAPES;')();
const sha = v => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
module.exports = h => {
  const { ps, ext, f3, build, span } = h, R = [], at = d => 'at a depth of ' + d + ' (' + (d * 1.8).toFixed(2) + ' m): ';
  rules(ps, h).forEach(s => R.push(s));
  /* by default, as it was */
  if (sha(ps) !== DEFAULT_SHA) R.push('built with nothing said, it is not the arcade it was before its depth became a setting (its parts differ from the ones it gave, byte for byte)');
  let half; try { half = build({ depth: DEFAULT }); } catch (err) { half = null; R.push('told a depth of ' + DEFAULT + ', it throws: ' + err.message); }
  if (half && JSON.stringify(half) !== JSON.stringify(ps)) R.push('told a depth of ' + DEFAULT + ', the default, it builds something other than what it builds told nothing');
  /* the footprint it says, for each depth */
  const own = LIB().arcade, spanOf = own && typeof own.spanOf === 'function' ? own.spanOf : null;
  if (!spanOf) R.push('it does not say its footprint at a depth (spanOf), so nothing can lay the walkway or the blocks either side of a deeper one');
  else if (JSON.stringify(spanOf({})) !== JSON.stringify(span)) R.push('its footprint told nothing is ' + JSON.stringify(spanOf({})) + ', and its footprint is ' + JSON.stringify(span));
  /* at each depth: the rules above, every part its default part but for how deep it is (so of a kind the builder knows, every number
     a number, and the same marked open to the sky), on the floor, inside its footprint, under its coping, and every part following */
  /* a part's size front to back as it is drawn: a box's as built; a ring's (the arch, whose tube is drawn with six facets, so
     as built it reaches only cos 30° of its depth) as its tube is drawn, twice its thickness as scaled front to back */
  const sizes = q => { const r = ext([q]); return { a: r.x1 - r.x0, u: r.hi - r.lo, d: q.s === 'torus' ? 2 * (q.t || 0) * (q.sz === undefined ? 1 : q.sz) : r.z1 - r.z0,
    x: (r.x0 + r.x1) / 2, y: (r.hi + r.lo) / 2, z: (r.z0 + r.z1) / 2 }; };
  const s0 = ps.map(sizes);
  /* nothing to sweep is not a pass: the sweep starts at the least, ends at the most, holds the default and every step between */
  const steps = [...Array(Math.round((MOST - LEAST) / STEP) + 1).keys()].map(k => LEAST + k * STEP), has = v => SWEEP.some(d => Math.abs(d - v) < 1e-9);
  if (SWEEP[0] !== LEAST || SWEEP[SWEEP.length - 1] !== MOST || steps.length < 2 || !steps.concat(DEFAULT, BETWEEN).every(has) || SWEEP.some(d => !(d >= LEAST && d <= MOST)))
    R.push('its depths are measured at ' + SWEEP.join(', ') + ', and they run from ' + LEAST + ' to ' + MOST + ' by ' + STEP + ', with the default (' + DEFAULT + ') and the depths between');
  SWEEP.forEach(d => {
    let q; try { q = build({ depth: d }); } catch (err) { R.push(at(d) + 'it throws: ' + err.message); return; }
    if (!Array.isArray(q) || !q.length) { R.push(at(d) + 'it builds ' + JSON.stringify(q) + ', not a list of parts'); return; }
    rules(q, h).forEach(s => R.push(at(d) + s));
    if (q.length !== ps.length || q.some((p, i) => p.part !== ps[i].part)) { R.push(at(d) + 'it is built of other parts than at the default (' + q.length + ' parts, and ' + ps.length + ' at the default, in the same order)'); return; }
    /* every part the default's in all but how deep it is. test/structures.js asks its questions of the arcade as built by
       default only: that every part is a kind the builder knows, that every number is a number (text such as "0.5" is not one),
       and that what says it is open to the sky on top (top) is uppermost and what is uppermost says so. A part that is its
       default part but for its depth keeps all three: the same kind, the same marks, the same colours and the same numbers,
       and only how deep it is (d, and for the ring its scale front to back, sz) a number of its own, finite and more than
       nothing. So at each depth every key of every part is either one of those two, a number, or what it is at the default */
    const odd = {};
    q.forEach((p, i) => { const b = ps[i];
      [...new Set(Object.keys(b).concat(Object.keys(p)))].forEach(k => { const v = p[k], u = b[k], key = p.part + '\u0000' + k;
        const fault = DEEP.includes(k) ? !(typeof v === 'number' && isFinite(v) && v > 0)
          : typeof v !== typeof u || (typeof v === 'number' ? !Object.is(v, u) : JSON.stringify(v) !== JSON.stringify(u));
        if (fault) (odd[key] = odd[key] || { n: p.part, k, deep: DEEP.includes(k), i: [], v: [], u: [] }).i.push(i), odd[key].v.push(v), odd[key].u.push(u); }); });
    const said = v => v === undefined ? 'nothing' : typeof v === 'number' ? String(v) : JSON.stringify(v) + (typeof v === 'string' ? ' (text)' : '');
    const uniq = a => [...new Set(a.map(said))].join(', ');
    const kinds = a => [...new Set(a.map(v => JSON.stringify(v === undefined ? 'box' : v)))].join(', ');
    Object.values(odd).forEach(o => { const who = 'its ' + o.n + ' (part' + (o.i.length > 1 ? 's ' : ' ') + o.i.join(', ') + ')';
      if (o.deep) R.push(at(d) + who + ' says ' + o.k + ' is ' + uniq(o.v) + ', and how deep a part is, is a number, finite and more than nothing');
      else if (o.k === 's') R.push(at(d) + who + ' is a ' + kinds(o.v) + ', and at the default a ' + kinds(o.u) + ': the depth changes how deep a part is, not what kind of part it is, and only the default\'s kinds are asked whether the builder knows them');
      else if (o.k === 'top') R.push(at(d) + who + ' says top is ' + uniq(o.v) + ', and at the default ' + uniq(o.u) + ': what is open to the sky on top is the same at every depth (the coping), and only the default is asked what the sky sees');
      else R.push(at(d) + who + ' says ' + o.k + ' is ' + uniq(o.v) + ', and at the default ' + uniq(o.u) + ': the depth changes how deep a part is (d, and a ring\'s sz) and nothing else of it'); });
    const e = ext(q);
    if (Math.abs(e.lo) > 0.005) R.push(at(d) + 'its lowest point is at ' + f3(e.lo) + ' — it stands on the floor (0)');
    if (spanOf) { const [sw, sd] = spanOf({ depth: d });
      if (Math.abs(sd - span[1] - (d - DEFAULT)) > 0.001) R.push(at(d) + 'it says its footprint is ' + f3(sd) + ' deep, and it is ' + f3(span[1] + d - DEFAULT) + ' deep there, as much deeper as the arcade is');
      if (e.x0 < -sw / 2 - 0.001 || e.x1 > sw / 2 + 0.001 || e.z0 < -sd / 2 - 0.001 || e.z1 > sd / 2 + 0.001)
        R.push(at(d) + 'it reaches out of the footprint it says (' + sw + ' by ' + f3(sd) + '): x ' + f3(e.x0) + ' to ' + f3(e.x1) + ', z ' + f3(e.z0) + ' to ' + f3(e.z1)); }
    /* seen from above, every part is under its coping, so the coping is what a later layer finds on top (test/structures.js
       reads what the sky sees at the default only) */
    const cop = q.filter(p => p.part === 'cap' && p.top);
    if (cop.length) { const c = ext(cop); q.forEach((p, i) => { const r = ext([p]);
      if (r.x0 < c.x0 - 0.001 || r.x1 > c.x1 + 0.001 || r.z0 < c.z0 - 0.001 || r.z1 > c.z1 + 0.001) R.push(at(d) + 'its ' + p.part + ' (part ' + i + ') reaches out from under its coping (z ' + f3(r.z0) + ' to ' + f3(r.z1) + ', the coping ' + f3(c.z0) + ' to ' + f3(c.z1) + '), open to the sky and not marked so'); }); }
    /* each part as much deeper as the arcade, the same across and up, standing where it stood: what runs front to back follows the
       depth and the trim stands as far proud of each face as it did */
    const kept = {}, moved = {};
    q.forEach((p, i) => { const a = sizes(p), b = s0[i];
      if (Math.abs(a.d - b.d - (d - DEFAULT)) > 0.002) (kept[p.part] = kept[p.part] || []).push(f3(a.d));
      if (Math.abs(a.a - b.a) > 1e-6 || Math.abs(a.u - b.u) > 1e-6 || Math.abs(a.x - b.x) > 1e-6 || Math.abs(a.y - b.y) > 1e-6 || Math.abs(a.z - b.z) > 1e-6) moved[p.part] = (moved[p.part] || 0) + 1; });
    Object.entries(kept).forEach(([n, v]) => R.push(at(d) + 'its ' + n + ' ' + (v.length > 1 ? '(' + v.length + ' parts) ' : '') + 'runs ' + [...new Set(v)].join(', ') +
      ' front to back, and it does not follow the depth: each of its parts is ' + f3(d - DEFAULT) + ' deeper or shallower than at half a tile, as the arcade is'));
    Object.entries(moved).forEach(([n, c]) => R.push(at(d) + (c > 1 ? c + ' of its ' + n + ' parts' : 'its ' + n) + ' changed across or up or moved, and the depth changes the arcade front to back only'));
  });
  /* what it does not take, it builds as by default */
  const odd = Object.create({ depth: 1 });
  const bad = [['the words "1"', { depth: '1' }], ['nothing (null)', { depth: null }], ['not a number', { depth: NaN }], ['no end', { depth: Infinity }],
    ['less than nothing', { depth: -0.5 }], ['nothing at all', { depth: 0 }], ['just under the least', { depth: LEAST - 0.001 }], ['just over the most', { depth: MOST + 0.001 }],
    ['a list', { depth: [1] }], ['yes', { depth: true }], ['a box', { depth: { valueOf: () => 1 } }],
    ['a number wrapped as an object (new Number(1))', { depth: new Number(1) }], ['text wrapped as an object (new String("1"))', { depth: new String('1') }], ['a depth its settings inherit', odd],
    ['a depth hidden under __proto__', JSON.parse('{"__proto__":{"depth":1}}')], ['a setting it does not know', { width: 9 }], ['no settings at all', undefined], ['null settings', null], ['a number for settings', 7]];
  bad.forEach(([say, o]) => { let q; try { q = build(o); } catch (err) { R.push('told ' + say + ' for its depth, it throws: ' + err.message); return; }
    if (JSON.stringify(q) !== JSON.stringify(ps)) R.push('told ' + say + ' for its depth, it builds something other than the arcade as it is by default (it takes a number from ' + LEAST + ' to ' + MOST + ' and nothing else)');
    if (spanOf && JSON.stringify(spanOf(o)) !== JSON.stringify(span)) R.push('told ' + say + ' for its depth, it says a footprint of ' + JSON.stringify(spanOf(o)) + ', not the one it has by default'); });
  return R;
};
