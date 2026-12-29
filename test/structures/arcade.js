/* THE ARCADE's own measures (engine/shapes.js, grep "THE ARCADE"; asked by test/structures.js). The numbers are the walkway's
   and the person's: four tiles across, its ends on the blocks' walls either side; a person walks under each arch with room
   (3 m clear); under the one-storey row of shops it joins (6.75 m); warm orange stucco with a cream cap on top.
   PLANTED (2026-12-12, each alone in a copy outside the repository, run there as `node test/structures.js`, each red): the
   arches springing at 1.6 ("under 3 m"); the keystones one depth at every depth ("does not follow the depth", after its
   footprint line "it reaches out of the footprint it says"); the arcade taking its deepest depth, 1.5, as out of range and
   building the default ("at a depth of 1.5 … it says its footprint is 0.7 deep").
   PLANTED (2026-12-22, mq-v383): the ground a join says it is over cut to a third ("is not the ground it stands on"). */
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
   quarter of a tile to a tile and a half (LEAST, MOST), those two included and nothing past them, not by a hair: the engine
   allows no tolerance at either end. WHOSE NUMBERS THESE ARE: the default, half a tile, with the arches, the
   trim and the top following the depth, is the owner's, and so is the deepest, a tile and a half (MOST, 2.7 m), deep enough
   to read as a covered passage or a short hall (each arch then a passage 1.65 times as long as it is wide). The shallowest, a
   quarter of a tile (LEAST, 0.45 m), is the BUILDER'S CHOICE, not the owner's: it is half the default, and there each free
   pier is still 0.25 deep against 0.34 wide (0.74 of its width, the end piers 0.83 of theirs), so it reads as a pier and not
   as a slab with holes in it. Everything of it that runs front to back follows the depth: the plinth, the piers, the soffit
   under each arch, the voussoirs and the imposts on both faces, the keystones, the wall over the arches and the cap, so every
   part is as much deeper or shallower as the arcade is, and nothing across or up moves. Every rule above holds, every part is
   its default part but for how deep it is, and the footprint it says holds it and is as wide as the default's, at every depth
   swept below (SWEEP). THE SWEEP IS A SAMPLE, not every depth there is: every step of 0.05 from the least to the most, the
   default, named depths between the steps, and a dense sample drawn at random but from a fixed seed, so every run measures
   the same depths and no two consecutive depths are more than GAP apart. A fault that shows over a stretch of depths wider
   than GAP is certainly found; one narrower than that may fall between two measured depths. A depth it does not take (not a
   number, not finite, outside the range by any amount, not a plain number but a Number or a String wrapped as an object, or
   not the setting's own: one the settings inherit, an object's prototype answering for it) builds the arcade as it is by
   default, and so does a setting it does not know. `spanOf(settings)` is its footprint at that depth. Nothing carries over
   from one build to the next: told nothing straight after its deepest or its shallowest, it is the arcade by default again,
   its footprint told nothing is the default's after every build and footprint of the sweep, and its own span (what a world
   lays it by) is never written into. Which depths the sweep built is taken down as each build is told, and read against the
   list. Every comparison is to within what the engine's own rounding leaves (SIZE, PLACE, FOOT, EDGE, measured below).
   None of these numbers is read from the arcade. */
const DEFAULT = 0.5, LEAST = 0.25, MOST = 1.5;
/* every depth it is built at and measured: the steps of 0.05 from the least to the most (counted in hundredths, so 0.05 added
   twenty-five times does not drift past the most), the default, and depths between the steps, near each end and in the middle */
const STEP = 0.05, BETWEEN = [0.2501, 0.31, 0.4999, 0.5001, 0.618, 0.777, 0.93, 1.0499, 1.234, 1.4999];
/* and the dense sample: the range cut into STRATA slices of equal width (0.005 of a tile each, 0.9 cm), one depth drawn at
   random inside each, from a fixed SEED (mulberry32), so no two neighbours are more than two slices apart and every run draws
   the same 250 */
const SEED = 20261210, STRATA = 250;
const rand = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(SEED);
const SAMPLE = [...Array(STRATA).keys()].map(k => LEAST + (k + rand()) * (MOST - LEAST) / STRATA);
const SWEEP = [...new Set([...Array(Math.round((MOST - LEAST) / STEP) + 1).keys()].map(k => Math.round((LEAST + k * STEP) * 100) / 100)
  .concat(DEFAULT, BETWEEN, SAMPLE))].sort((a, b) => a - b);
/* THE SWEEP IS PINNED BY NUMBERS WRITTEN HERE, not by the constants it is made from (a guard that checks a list against the
   recipe that made it passes whatever the recipe says). SWEPT is how many depths it measures: 26 steps, the 10 between and
   the 250 drawn (the default is a step); a list cut short, a step made coarse, the between emptied or the sample thinned all
   change it, and a change to the sweep is a change to this number, said in the commit. GAP is the widest two neighbouring
   depths may be apart, 0.01 of a tile (1.8 cm): two slices of the sample, and under a fifth of a step, so a fault that shows
   only over a few hundredths of a tile (a keystone wrong only from 0.26 to 0.29, which no step reaches) is still hit. And the
   sweep runs from the least to the most exactly, both ends measured. */
const SWEPT = 286, GAP = 0.01;
/* HOW CLOSE IS CLOSE ENOUGH, each a little above what the engine's own arithmetic leaves, measured over the whole sweep on
   2026-12-10 and written here, so a fault of a millimetre is red and only the computer's rounding passes. The builder hands
   back each part's corners as single-precision numbers (about seven digits), so a size or a place read off them is off by up
   to about 1e-7 of a tile; the footprint is worked out in full-precision numbers (about sixteen digits).
   SIZE: how much deeper each part is than at the default, against how much deeper the arcade is: the most it was off is
     8.8e-8 of a tile, so 1e-6 (about 0.002 mm in the world); it was 0.002, and a part off by 0.0015 of a tile (2.7 mm) passed.
   PLACE: how far a part moved across, up or along, or changed across or up: the most it was off is 0, so 1e-6, as it was.
   FOOT: how much deeper the footprint is than at the default, against how much deeper the arcade is: the most it was off is
     1.1e-16, so 1e-12; it was 0.001, and a footprint 0.0009 of a tile (1.6 mm) too deep passed.
   EDGE: how far a part reaches past the footprint's edge or out from under the coping: the most was 3.0e-8 past the
     footprint and 0 past the coping, so 1e-6; it was 0.001. */
const SIZE = 1e-6, PLACE = 1e-6, FOOT = 1e-12, EDGE = 1e-6;
const f6 = v => typeof v === 'number' ? (Math.round(v * 1e6) / 1e6).toFixed(6) : String(v);
const DEEP = ['d', 'sz'];   /* what of a part the depth may change: how deep it is, and a ring's scale front to back */
const DEFAULT_SHA = '264c44fd189d27d516f8be55f2d17607353d46ce2fc2815f584025fb43f5cc08';
const crypto = require('crypto');
const sha = v => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
/* the nearest number a computer can hold above or below another (one step of its last binary digit), for a hair past an end */
const nudge = (v, s) => { const f = new Float64Array([v]), b = new BigInt64Array(f.buffer); b[0] += BigInt(s); return f[0]; };
/* what settings say, their own keys and values, to see whether building with them changed them */
const look = o => o !== null && typeof o === 'object' ? JSON.stringify(Object.getOwnPropertyNames(o).map(k => [k, typeof o[k], String(o[k])])) : typeof o + ' ' + String(o);
module.exports = h0 => {
  /* the bake of a part (test/structures.js's ext) is the same for the same part, and the sweep asks it of the same part about
     five times at each depth (under each arch, its size, under the coping), so each is baked once and handed out as a copy. The
     key is every key and value the parts say, each value with its kind (plain JSON would write not a number, no end and null
     all as null, and leave out a key that says nothing, so two different parts could share a bake). This takes the whole
     structures check from about 3.6 s to about 1.7 s */
  const tag = (k, v) => typeof v === 'number' ? 'n:' + (Object.is(v, -0) ? '-0' : String(v)) : typeof v === 'string' ? 's:' + v
    : v === undefined ? 'u:' : typeof v === 'function' || typeof v === 'symbol' || typeof v === 'bigint' ? typeof v + ':' + String(v) : v;
  const baked = new Map(), h = Object.assign({}, h0, { ext: q => { const k = JSON.stringify(q, tag);
    if (!baked.has(k)) baked.set(k, h0.ext(q)); return Object.assign({}, baked.get(k)); } });
  const { ps, ext, f3, span, shape } = h, R = [], at = d => 'at a depth of ' + d + ' (' + (d * 1.8).toFixed(2) + ' m): ';
  /* every build and every footprint asked goes through these two, which say so if the settings it was told came back changed:
     settings a caller hands on to the next build would carry what one build wrote into them */
  /* ITS SPAN, AS IT WAS BEFORE ANYTHING WAS BUILT: `span` is a frozen copy test/structures.js took before the first build, and
     every comparison here is with it. `held(when)` reads every structure's own properties again (SHAPES.arcade.span, what a
     world lays it by, its `at`, and every other, and the other structures' too) and says, once for each, what is not as it
     was before anything was built: test/structures.js calls it after every build, and here it is called after every
     footprint asked too. Without it, a build or a footprint that wrote into the shape's span, or into another structure,
     would pass */
  if (typeof h.held !== 'function' || !Object.isFrozen(span)) R.push('test/structures.js did not hand its check a frozen copy of its span and a way to read the span again (held), so a build that writes into its span could pass');
  const held = typeof h.held === 'function' ? h.held : () => {};
  let buildTape = null;   /* while it is a list, the depth every build was told, in order, as it was handed to the build */
  const build = (o, say) => { if (buildTape) buildTape.push(o !== null && typeof o === 'object' ? o.depth : o); const was = look(o), q = h.build(o); if (look(o) !== was) R.push('told ' + say + ', it changes the settings it was told (' + was + ', and after ' + look(o) + '), and a caller that hands them on carries that into the next build'); return q; };
  rules(ps, h).forEach(s => R.push(s));
  /* by default, as it was */
  if (sha(ps) !== DEFAULT_SHA) R.push('built with nothing said, it is not the arcade it was before its depth became a setting (its parts differ from the ones it gave, byte for byte)');
  let half; try { half = build({ depth: DEFAULT }, 'a depth of ' + DEFAULT); } catch (err) { half = null; R.push('told a depth of ' + DEFAULT + ', it throws: ' + err.message); }
  if (half && JSON.stringify(half) !== JSON.stringify(ps)) R.push('told a depth of ' + DEFAULT + ', the default, it builds something other than what it builds told nothing');
  /* the footprint it says, for each depth, asked of the very arcade test/structures.js builds (so what one build leaves
     behind for the footprint is seen), and checked to be two sizes in tiles */
  let footTape = null;   /* while it is a list, the depth every footprint asked was told, in order */
  const spanOf = shape && typeof shape.spanOf === 'function' ? (o, say) => { if (footTape) footTape.push(o !== null && typeof o === 'object' ? o.depth : o);
    const was = look(o), v = shape.spanOf(o);
    if (look(o) !== was) R.push('asked its footprint ' + say + ', it changes the settings it was told (' + was + ', and after ' + look(o) + ')');
    held('asked its footprint ' + say); return v; } : null;
  const two = v => Array.isArray(v) && v.length === 2 && v.every(n => typeof n === 'number' && isFinite(n) && n > 0);
  if (!spanOf) R.push('it does not say its footprint at a depth (spanOf), so nothing can lay the walkway or the blocks either side of a deeper one');
  else if (JSON.stringify(spanOf({}, 'told nothing')) !== JSON.stringify(span)) R.push('its footprint told nothing is ' + JSON.stringify(spanOf({}, 'told nothing')) + ', and its footprint is ' + JSON.stringify(span));
  /* at each depth: the rules above, every part its default part but for how deep it is (so of a kind the builder knows, every number
     a number, and the same marked open to the sky), on the floor, inside its footprint, under its coping, and every part following */
  /* a part's size front to back as it is drawn: a box's as built; a ring's (the arch, whose tube is drawn with six facets, so
     as built it reaches only cos 30° of its depth) as its tube is drawn, twice its thickness as scaled front to back */
  const sizes = q => { const r = ext([q]); return { a: r.x1 - r.x0, u: r.hi - r.lo, d: q.s === 'torus' ? 2 * (q.t || 0) * (q.sz === undefined ? 1 : q.sz) : r.z1 - r.z0,
    x: (r.x0 + r.x1) / 2, y: (r.hi + r.lo) / 2, z: (r.z0 + r.z1) / 2 }; };
  const s0 = ps.map(sizes);
  /* nothing to sweep is not a pass, and a sweep cut short is not one either: read against SWEPT and GAP, written above as numbers */
  const gaps = SWEEP.slice(1).map((d, i) => d - SWEEP[i]), widest = gaps.length ? Math.max(...gaps) : Infinity;
  if (!Array.isArray(SWEEP) || SWEEP.length !== SWEPT || SWEEP[0] !== LEAST || SWEEP[SWEEP.length - 1] !== MOST || !SWEEP.includes(DEFAULT) ||
      SWEEP.some(d => !(typeof d === 'number' && d >= LEAST && d <= MOST)) || gaps.some(g => !(g > 0)) || !(widest <= GAP))
    R.push('its depths are measured at ' + SWEEP.length + ' depths from ' + SWEEP[0] + ' to ' + SWEEP[SWEEP.length - 1] + ', at most ' + f3(widest) + ' apart, and they are ' + SWEPT +
      ' depths from ' + LEAST + ' to ' + MOST + ', both ends, the default among them, rising, and no two neighbours more than ' + GAP + ' apart');
  const firsts = new Map();   /* what each depth built first, to build it again later and compare */
  /* WHICH DEPTHS IT BUILT, not how many times the loop ran: every depth a build was told and every depth a footprint was
     asked at, taken down as each was handed over, and every depth measured to the end, each list read against SWEEP in order.
     A loop that builds another depth in place of one in the list (1 where the list says 1.2) runs as many times and is red.
     And after every build and every footprint at a depth, the footprint told nothing is the default's: `unsaid` asks it
     straight (not through the taped footprint above), with nothing and with {} */
  const doneAt = [], unsaid = when => { if (!spanOf || unsaid.said) return;
    [[undefined, 'nothing said'], [{}, 'empty settings ({})']].forEach(([o, say]) => { const v = shape.spanOf(o); held('asked its footprint with ' + say + ' ' + when);
      if (!unsaid.said && JSON.stringify(v) !== JSON.stringify(span)) { unsaid.said = true; R.push('asked its footprint with ' + say + ' ' + when + ', it says ' + JSON.stringify(v) + ', and with nothing said it is ' + JSON.stringify(span) + ': something of that depth stayed behind'); } }); };
  buildTape = []; footTape = [];
  SWEEP.forEach(d => {
    let q; try { q = build({ depth: d }, 'a depth of ' + d); } catch (err) { R.push(at(d) + 'it throws: ' + err.message); return; }
    unsaid('straight after a build at a depth of ' + d);
    if (!Array.isArray(q) || !q.length) { R.push(at(d) + 'it builds ' + JSON.stringify(q) + ', not a list of parts'); return; }
    firsts.set(d, JSON.stringify(q));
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
    /* the footprint at this depth: two sizes; as wide as the default's, exactly, for the walkway between the blocks is as wide
       at every depth (the footprint lays the walkway and the blocks either side of it); as much deeper as the arcade is; and
       holding it */
    if (spanOf) { const sp = spanOf({ depth: d }, 'at a depth of ' + d); unsaid('straight after its footprint asked at a depth of ' + d);
      if (!two(sp)) R.push(at(d) + 'it says its footprint is ' + JSON.stringify(sp) + ', and a footprint is [w, d], two sizes in tiles');
      else { const [sw, sd] = sp;
        if (sw !== span[0]) R.push(at(d) + 'it says its footprint is ' + sw + ' wide, and it is ' + span[0] + ' wide at every depth, as at the default: the depth changes it front to back only, and the footprint lays the walkway and the blocks either side');
        if (Math.abs(sd - span[1] - (d - DEFAULT)) > FOOT) R.push(at(d) + 'it says its footprint is ' + sd + ' deep, and it is ' + (span[1] + d - DEFAULT) + ' deep there (within ' + FOOT + '), as much deeper as the arcade is');
        if (e.x0 < -sw / 2 - EDGE || e.x1 > sw / 2 + EDGE || e.z0 < -sd / 2 - EDGE || e.z1 > sd / 2 + EDGE)
          R.push(at(d) + 'it reaches out of the footprint it says (' + sw + ' by ' + f6(sd) + ', within ' + EDGE + '): x ' + f6(e.x0) + ' to ' + f6(e.x1) + ', z ' + f6(e.z0) + ' to ' + f6(e.z1)); } }
    /* seen from above, every part is under its coping, so the coping is what a later layer finds on top (test/structures.js
       reads what the sky sees at the default only) */
    const cop = q.filter(p => p.part === 'cap' && p.top);
    if (cop.length) { const c = ext(cop); q.forEach((p, i) => { const r = ext([p]);
      if (r.x0 < c.x0 - EDGE || r.x1 > c.x1 + EDGE || r.z0 < c.z0 - EDGE || r.z1 > c.z1 + EDGE) R.push(at(d) + 'its ' + p.part + ' (part ' + i + ') reaches out from under its coping (x ' + f6(r.x0) + ' to ' + f6(r.x1) + ', z ' + f6(r.z0) + ' to ' + f6(r.z1) + ', the coping x ' + f6(c.x0) + ' to ' + f6(c.x1) + ', z ' + f6(c.z0) + ' to ' + f6(c.z1) + ', within ' + EDGE + '), open to the sky and not marked so'); }); }
    /* each part as much deeper as the arcade, the same across and up, standing where it stood: what runs front to back follows the
       depth and the trim stands as far proud of each face as it did */
    const kept = {}, moved = {};
    q.forEach((p, i) => { const a = sizes(p), b = s0[i];
      if (Math.abs(a.d - b.d - (d - DEFAULT)) > SIZE) (kept[p.part] = kept[p.part] || []).push(f6(a.d) + ' (' + f6(a.d - b.d - (d - DEFAULT)) + ' off)');
      if (Math.abs(a.a - b.a) > PLACE || Math.abs(a.u - b.u) > PLACE || Math.abs(a.x - b.x) > PLACE || Math.abs(a.y - b.y) > PLACE || Math.abs(a.z - b.z) > PLACE) moved[p.part] = (moved[p.part] || 0) + 1; });
    Object.entries(kept).forEach(([n, v]) => R.push(at(d) + 'its ' + n + ' ' + (v.length > 1 ? '(' + v.length + ' parts) ' : '') + 'runs ' + [...new Set(v)].join(', ') +
      ' front to back, and it does not follow the depth: each of its parts is ' + f6(d - DEFAULT) + ' deeper or shallower than at half a tile, as the arcade is (within ' + SIZE + ')'));
    Object.entries(moved).forEach(([n, c]) => R.push(at(d) + (c > 1 ? c + ' of its ' + n + ' parts' : 'its ' + n) + ' changed across or up or moved, and the depth changes the arcade front to back only'));
    doneAt.push(d);
  });
  const tapes = [['the depths it was built at', buildTape], ['the depths its footprint was asked at', footTape], ['the depths measured to the end', doneAt]];
  buildTape = null; footTape = null;
  /* every depth in the list built, its footprint asked and measured to the end, in its order, and no other depth: not
     skipped, not left early without a fault said, and not swapped for another */
  tapes.forEach(([what, got]) => { if ((!spanOf && got === tapes[1][1]) || got.length === SWEEP.length && got.every((v, i) => Object.is(v, SWEEP[i]))) return;
    const i = got.findIndex((v, j) => !Object.is(v, SWEEP[j])), at_ = i < 0 ? Math.min(got.length, SWEEP.length) : i;
    R.push(what + ' are not the ' + SWEEP.length + ' depths of its sweep: ' + got.length + ' of them, and ' + (at_ < SWEEP.length ? 'depth number ' + (at_ + 1) + ' is ' + (at_ < got.length ? String(got[at_]) : 'missing') + ' where the sweep says ' + SWEEP[at_] : 'more than the sweep has') +
      ' (' + (n => n === 1 ? 'one of them differs' : n + ' of them differ')(got.filter((v, j) => !Object.is(v, SWEEP[j])).length) + ')'); });
  /* NOTHING CARRIES OVER FROM ONE BUILD TO THE NEXT. Straight after its deepest, its shallowest and a depth in the middle, told
     nothing and told {} it says the default's footprint and builds the arcade by default, byte for byte. Both ways round, so
     neither a build nor a footprint asked can leave something behind for the next: built at that depth, then the footprint
     told nothing, then a build told nothing; and the footprint asked at that depth, then a build told nothing, then the
     footprint told nothing. Each starts fresh at that depth, so nothing asked in between can put it right. Built at that depth
     again, it is what it was the first time. (What one build hands back is its own: that is asked last, below, as it changes
     what it is handed.) */
  const plain = [['nothing said', () => undefined], ['empty settings ({})', () => ({})]];
  const asDefault = (o, say, d) => { const tail = ' straight after ' + say + ' at a depth of ' + d;
    return { foot: () => { if (!spanOf) return; const sp = spanOf(o(), 'told ' + o.say + tail);
        if (JSON.stringify(sp) !== JSON.stringify(span)) R.push('asked its footprint with ' + o.say + tail + ', it says ' + JSON.stringify(sp) + ', and with nothing said it is ' + JSON.stringify(span) + ': something of the deeper or shallower one stayed behind'); },
      made: () => { let z; try { z = build(o(), o.say + tail); } catch (err) { R.push('told ' + o.say + tail + ', it throws: ' + err.message); return; }
        if (sha(z) !== DEFAULT_SHA) R.push('built with ' + o.say + tail + ', it is not the arcade by default (its parts differ from the ones it gave, byte for byte): something of the deeper or shallower one stayed behind'); } }; };
  [MOST, LEAST, 0.777].forEach(d => {
    plain.forEach(([say, mk]) => { const o = Object.assign(mk, { say });
      let q; try { q = build({ depth: d }, 'a depth of ' + d); } catch (err) { R.push(at(d) + 'it throws: ' + err.message); return; }
      if (firsts.has(d) && JSON.stringify(q) !== firsts.get(d)) R.push('built at a depth of ' + d + ' again, after the other depths, it is not what it was the first time');
      const b = asDefault(o, 'a build', d); b.foot(); b.made();
      if (spanOf) spanOf({ depth: d }, 'at a depth of ' + d);
      const f = asDefault(o, 'its footprint asked', d); f.made(); f.foot(); }); });
  /* what it does not take, it builds as by default */
  const odd = Object.create({ depth: 1 });
  const bad = [['the words "1"', { depth: '1' }], ['nothing (null)', { depth: null }], ['not a number', { depth: NaN }], ['no end', { depth: Infinity }],
    ['less than nothing', { depth: -0.5 }], ['nothing at all', { depth: 0 }], ['just under the least', { depth: LEAST - 0.001 }], ['just over the most', { depth: MOST + 0.001 }],
    ['a millionth under the least', { depth: LEAST - 1e-6 }], ['a millionth over the most', { depth: MOST + 1e-6 }],
    ['a hair under the least (' + nudge(LEAST, -1) + ', the nearest number below it)', { depth: nudge(LEAST, -1) }], ['a hair over the most (' + nudge(MOST, 1) + ', the nearest number above it)', { depth: nudge(MOST, 1) }],
    ['a list', { depth: [1] }], ['yes', { depth: true }], ['a box', { depth: { valueOf: () => 1 } }],
    ['a number wrapped as an object (new Number(1))', { depth: new Number(1) }], ['text wrapped as an object (new String("1"))', { depth: new String('1') }], ['a depth its settings inherit', odd],
    ['a depth hidden under __proto__', JSON.parse('{"__proto__":{"depth":1}}')], ['a setting it does not know', { width: 9 }], ['no settings at all', undefined], ['null settings', null], ['a number for settings', 7]];
  bad.forEach(([say, o]) => { let q; try { q = build(o, say + ' for its depth'); } catch (err) { R.push('told ' + say + ' for its depth, it throws: ' + err.message); return; }
    if (JSON.stringify(q) !== JSON.stringify(ps)) R.push('told ' + say + ' for its depth, it builds something other than the arcade as it is by default (it takes a number from ' + LEAST + ' to ' + MOST + ' and nothing else)');
    if (spanOf && JSON.stringify(spanOf(o, say + ' for its depth')) !== JSON.stringify(span)) R.push('told ' + say + ' for its depth, it says a footprint of ' + JSON.stringify(spanOf(o, say + ' for its depth')) + ', not the one it has by default'); });
  /* ITS DEPTH BESIDE THE OTHER SETTING test/structures.js builds every structure with, its name (`name`, handed over): told a
     depth and a name together, at its shallowest, deepest and a depth between, it builds what it builds told the depth alone
     but for the words on it (text), and says the same footprint. A depth that is read only when nothing else is said would
     pass every question above, each of which says the depth alone */
  const bareOf = q => JSON.stringify(q.map(p => { const c = Object.assign({}, p); delete c.text; return c; }));
  if (typeof h.name !== 'string' || !h.name) R.push('test/structures.js did not hand its check the name it builds every structure with (name), so a depth told beside a name is not tried');
  else [LEAST, 0.777, MOST].forEach(d => { const both = { depth: d, name: h.name }, say = 'a depth of ' + d + ' and a name';
    let a, b; try { a = build({ depth: d }, 'a depth of ' + d); b = build(both, say); } catch (err) { R.push('told ' + say + ', it throws: ' + err.message); return; }
    if (!Array.isArray(b) || bareOf(a) !== bareOf(b)) R.push(at(d) + 'told a name beside it, it builds something other than it builds told the depth alone (but for the words on it), and a name changes nothing but the words');
    if (spanOf && JSON.stringify(spanOf(both, 'at ' + say)) !== JSON.stringify(spanOf({ depth: d }, 'at a depth of ' + d)))
      R.push(at(d) + 'told a name beside it, it says a footprint of ' + JSON.stringify(spanOf(both, 'at ' + say)) + ', and told the depth alone ' + JSON.stringify(spanOf({ depth: d }, 'at a depth of ' + d)) + ': a name does not change where it stands'); });
  /* JOINED (mq-v382): told an end carries on to a building, the arcade is the one it was, part for part, and past that end
     stands the same wall, solid from the floor to its top all the way out, and all the way back where it turns; the other end
     and the way through are left as they were. What it does not take it refuses, and builds as if it had not been told.
     PLANTED (2026-12-22, each red): a slit left at each side of the join ("its wall is open 0.020 past the arches"); the end not
     turned back ("its end is open 0.020 back toward the building"); the two ends changed about ("it adds 5 parts at the end
     that joins nothing"); no limit on how far out ("told an end too far out, it does not refuse it") */
  { const J = (o, say) => { try { return build(o, say); } catch (err) { R.push('told ' + say + ', it throws: ' + err.message); return null; } };
    const solid = (q, x, z) => { const hit = q.filter(p => { const b = ext([p]); return x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1; }).map(p => ext([p])).sort((a, b) => a.lo - b.lo);
      let y = 0; hit.forEach(b => { if (b.lo <= y + 1e-6) y = Math.max(y, b.hi); }); return y; };
    [[0.5, { out: 1 }, null], [0.5, null, { out: 1.05, back: 0.85 }], [1.5, { out: 0.3, back: 0.3 }, { out: 0.55 }], [0.5, { out: 0.1 }, { out: 0.65, back: 0.75 }, 6], [1, null, { out: 1 }, 6]].forEach(([d, a, b, wide]) => { const say = 'a depth of ' + d + (wide ? ', a width of ' + wide : '') + ' and the joins ' + JSON.stringify([a, b]), own = wide ? { depth: d, wide } : { depth: d };
      const q = J(Object.assign({ join: [a, b] }, own), say), base = J(own, 'the same with no join'); if (!q || !base) return; const YT = Math.max(...base.map(p => p.part === 'cap' ? ext([p]).hi : 0));
      if (JSON.stringify(q.slice(0, base.length)) !== JSON.stringify(base)) R.push('told ' + say + ', the arches themselves are not the ones it builds with no join');
      const more = q.slice(base.length), ends = typeof h.shape.joinEnds === 'function' ? h.shape.joinEnds(Object.assign({ join: [a, b] }, own)) : [];
      if (more.some(p => p.part !== 'join')) R.push('told ' + say + ', a part it adds does not say it is a join');
      [a, b].forEach((e, i) => { const sd = i ? 1 : -1, side = more.filter(p => Math.sign(p.x) === sd), w2 = (wide || span[0]) / 2;
        if (!e) { if (side.length) R.push('told ' + say + ', it adds ' + side.length + ' parts at the end that joins nothing'); if (ends[i]) R.push('told ' + say + ', it says where an end that joins nothing meets a building'); return; }
        for (let x = 0.02; x < e.out - 0.01; x += 0.05) for (const z of [-d / 2 + 0.03, 0, d / 2 - 0.03]) if (solid(q, sd * (w2 + x), z) < YT - 1e-6) { R.push('told ' + say + ', its wall is open ' + f3(x) + ' past the arches, at ' + f3(z) + ' of its depth: it is solid to its top (' + f3(YT) + ')'); return; }
        for (let z = 0.02; z < (e.back || 0) - 0.01; z += 0.05) if (solid(q, sd * (w2 + e.out - 0.03), -d / 2 - z) < YT - 1e-6) { R.push('told ' + say + ', its end is open ' + f3(z) + ' back toward the building'); return; }
        /* the ground it says it is over is all of the ground it is over, the trim and the cap with it, and no more than a tenth
           past it (mq-v384: two caps could cross by a twentieth of a tile); and its end is the wall's, from back corner to front */
        const E = ends[i] || {}, bx = E.boxes || [], all = side.map(p => ext([p])), past = all.find(p => { for (const x of [p.x0, p.x1]) for (const z of [p.z0, p.z1]) if (!bx.some(b => x > b[0] - 1e-6 && x < b[2] + 1e-6 && z > b[1] - 1e-6 && z < b[3] + 1e-6)) return true; return false; });
        if (past) R.push('told ' + say + ', the ground it says its join is over is not the ground it stands on (' + JSON.stringify(bx) + '): a part of it runs x ' + f3(past.x0) + ' to ' + f3(past.x1) + ', z ' + f3(past.z0) + ' to ' + f3(past.z1));
        const u = all.reduce((m, p) => [Math.min(m[0], p.x0), Math.min(m[1], p.z0), Math.max(m[2], p.x1), Math.max(m[3], p.z1)], [9, 9, -9, -9]);
        if (bx.some(b => b[0] < u[0] - 0.101 || b[1] < u[1] - 0.101 || b[2] > u[2] + 0.101 || b[3] > u[3] + 0.101)) R.push('told ' + say + ', it says its join is over more ground than it stands on (' + JSON.stringify(bx) + ')');
        const P = E.end || [], near = (p, z) => p && Math.abs(p[0] - sd * (w2 + e.out)) <= 0.051 && Math.abs(p[1] - z) <= 0.051 && Math.abs(p[0]) < w2 + e.out;
        if (P.length !== 2 || !near(P[0], -d / 2 - (e.back || 0)) || !near(P[1], d / 2)) R.push('told ' + say + ', it says its end is ' + JSON.stringify(P) + ', and its wall ends at ' + f3(sd * (w2 + e.out)) + ', from ' + f3(-d / 2 - (e.back || 0)) + ' to ' + f3(d / 2)); }); });
    [['a join that is no list', { join: { out: 1 } }], ['a list of one', { join: [null] }], ['an end of nothing', { join: [{ out: 0 }, null] }], ['an end too far out', { join: [{ out: 3.01 }, null] }], ['an end in words', { join: [null, { out: '1' }] }],
      ['an end turned back too far', { join: [{ out: 1, back: 1.51 }, null] }], ['an end that says something else', { join: [{ out: 1, up: 1 }, null] }], ['an end that is a number', { join: [1, null] }]].forEach(([say, o]) => {
      const q = J(o, say); if (typeof h.shape.refused !== 'function' || !h.shape.refused(o).length) R.push('told ' + say + ', it does not refuse it'); if (q && JSON.stringify(q) !== JSON.stringify(ps)) R.push('told ' + say + ', it builds something other than the arcade with no join'); }); }
  /* ITS WIDTH IS A SETTING (mq-v413): `wide`, 4 as it always was, or 6, each arch then two tiles. Told 4 it is the arcade told nothing.
     Told 6 it keeps every rule above, at its shallowest, its default and its deepest; it is six tiles across and says so; its piers stand
     on the lines between tiles, a whole tile and the half person beside it clear of each; two people go through each arch side by side,
     and it is under the one-storey shops still. Any other width it refuses in words, and builds as told nothing.
     PLANTED (2026-12-27, each alone in a copy, each red): free piers a half tile over, end piers as thick as at four tiles, the arches as wide
     as at four, the footprint left at four, a join that starts where the narrow one's would, a width of 5 taken, a width of 3 not refused. */
  { const four = build({ wide: 4 }, 'a width of 4'); if (JSON.stringify(four) !== JSON.stringify(ps)) R.push('told a width of 4, the one it always had, it builds something other than it builds told nothing');
    [undefined, LEAST, MOST].forEach(d => { const o = d === undefined ? { wide: 6 } : { wide: 6, depth: d }, say = 'a width of 6' + (d === undefined ? '' : ' and a depth of ' + d), q = build(o, say), foot = spanOf ? spanOf(o, 'at ' + say) : [], e = ext(q);
      rules(q, Object.assign({}, h, { span: foot })).forEach(s => R.push('told ' + say + ': ' + s));
      if (JSON.stringify(foot) !== JSON.stringify([6, (d === undefined ? DEFAULT : d) + 0.2])) R.push('told ' + say + ', it says its footprint is ' + JSON.stringify(foot)); if (Math.abs(e.x0 + 3) > EDGE || Math.abs(e.x1 - 3) > EDGE || e.z1 > foot[1] / 2 + EDGE || e.z0 < -foot[1] / 2 - EDGE) R.push('told ' + say + ', it runs from ' + f3(e.x0) + ' to ' + f3(e.x1) + ' across and ' + f3(e.z0) + ' to ' + f3(e.z1) + ' deep, and it is its footprint');
      const low = q.filter(p => ext([p]).lo < 1.1).map(p => ext([p])), body = 0.2; for (let t = -2.5; t < 3; t++) { const by = low.find(p => p.x1 > t - body && p.x0 < t + body); if (by) R.push('told ' + say + ', a part of it from ' + f3(by.x0) + ' to ' + f3(by.x1) + ' stands in the tile whose middle is ' + t + ', where a person walks'); }
      const arch = q.filter(p => p.part === 'arch').map(p => ext([p])).sort((a, b) => a.x0 - b.x0); arch.forEach((a, i) => { const m = (a.x0 + a.x1) / 2; if (Math.abs(m - (i - 1) * 2) > PLACE) R.push('told ' + say + ', the middle of its arch ' + i + ' is at ' + f3(m) + ', and it is on the line between its two tiles, at ' + (i - 1) * 2); if (low.some(p => p.x1 > m - 0.75 && p.x0 < m + 0.75)) R.push('told ' + say + ', less than 1.5 tiles are clear under its arch ' + i + ', and two people go through it side by side'); }); });
    [['3', 3], ['5', 5], ['8', 8], ['the words "6"', '6'], ['nothing (null)', null], ['not a number', NaN], ['no end', Infinity], ['a hair over 6', 6.000001], ['a list', [6]], ['a number wrapped as an object', new Number(6)], ['yes', true]].forEach(([say, v]) => { const o = { wide: v }, no = typeof shape.refused === 'function' ? shape.refused(o) : []; if (!no.some(m => /^wide is /.test(m))) R.push('told a width of ' + say + ', it does not refuse it in words: ' + JSON.stringify(no)); if (JSON.stringify(build(o, 'a width of ' + say)) !== JSON.stringify(ps)) R.push('told a width of ' + say + ', it builds something other than it builds told nothing'); });
    { const o = Object.create({ wide: 6 }); if (JSON.stringify(build(o, 'a width it only inherits')) !== JSON.stringify(ps)) R.push('a width its settings only inherit is built'); } if ([{}, { wide: 4 }, { wide: 6 }, undefined].some(o => shape.refused(o).length)) R.push('told nothing, 4 or 6 for its width, it refuses'); }
  /* WHAT ONE BUILD HANDS BACK IS ITS OWN, asked last because it changes what it is handed: told nothing, and told its deepest,
     a caller changes every part it was handed and adds one; built the same way again, it is what it was (by its fingerprint,
     and the deepest as it was first built), not the changed parts. A build that hands out one list to every caller shares
     whatever any of them does to it */
  [[undefined, 'nothing said'], [MOST, 'a depth of ' + MOST]].forEach(([d, say]) => { const o = () => d === undefined ? undefined : { depth: d };
    let a, b; try { a = build(o(), say); a.forEach(p => { p.d = 9; p.c = '#abcdef'; }); a.push({ s: 'box', part: 'planted' }); b = build(o(), say); }
    catch (err) { R.push('told ' + say + ' twice, the parts of the first changed in between, it throws: ' + err.message); return; }
    if (d === undefined ? sha(b) !== DEFAULT_SHA : JSON.stringify(b) !== firsts.get(d)) R.push('told ' + say + ', after a caller changed the parts an earlier build like it handed back, it builds those changed parts: what one build hands back is shared with the next'); });
  return R;
};
