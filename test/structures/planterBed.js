/* THE PLANTER BED's own measures (engine/shapes.js, grep "THE PLANTER BED"; asked by test/structures.js). The numbers are the
   person's: a raised bed knee to thigh high (0.45 to 0.9 m) and a sitter's reach across (1.0 to 2.0 m deep), in clay-coloured
   block, its edge scalloped, its plants spiky and one round, standing over its rim.
   PLANTED (2026-12-12, each alone in a copy outside the repository, run there as `node test/structures.js`, each red): the
   marigolds' second row 0.04 closer ("grow into each other"); the tree's refusal with its height rounded ("without saying
   how tall it is (1.67)"); the leafy plant listed 0.6 tall ("planted it measures 0.505"); the bed's blocks 0.2 high ("its
   wall stands 0.640 (1.15 m)", after the bed's own fingerprint line); the agave planted a leaf short ("1 of its own part(s) left out"). */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const rgb = h => { const n = parseInt(String(h || '#000000').slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
/* THE BED AS DRAWN (the owner's confirmed rule of 2026-12-10): with no plant chosen, every part it gives, in order, exactly as it
   was drawn when he looked at it (mq-v343, the branch it was drawn on), fingerprinted; and so with a setting it cannot use. */
const AS_DRAWN = 'f9957d02e5c5ae418f6a48ebfe086c40178f29df06b2c1fb7b07e6de7926d8f4';
const print = q => crypto.createHash('sha256').update(JSON.stringify(q)).digest('hex');
/* A PLANT THAT STAYS IN ONE ROW (the owner's confirmed choice of 2026-12-10 puts the small plants in two staggered rows and
   changes nothing else): planted in one row down the middle, every part, in order, exactly as it was planted before the rows
   (mq-v347 as first pushed), fingerprinted. A plant planted in one row with no fingerprint here is a red: say what it was. */
const ONE_ROW = { leafyPlant: 'a76ba77197f8610abf31b652f695a44a83d80988beca11790af1e3278530a493',
  grassTuft: 'ad46ef88555731f8e544f46d8bb042c171c56635177f6c2daf51fb0b9cc68cfa' };
/* EVERY PLANT THE GAME HAS BUILT, as found in the shape library on 2026-12-10: the name a bed is planted with, and the shape it
   grows in. The leaf-built trees of the test garden (test/garden/) and a world's own dressed plants are not the library's, and
   the library cannot reach them. A tree is in the list so that it can be turned down. */
const FOUND = { leafyPlant: 'plant', marigold: 'planter', beddingFlowers: 'bowlPlanter', agave: 'urn', grassTuft: 'grass', tree: 'tree' };
const PERSON = 1.0;   /* a person's height: a plant a bed takes does not stand taller than a person once it is planted */
/* settings a bed cannot use, each of which must leave it as drawn and throw nothing */
const BAD = [['a name nobody built', 'cactus'], ['a name in other letters', 'Marigold'], ['a name with a space', ' marigold'], ['an empty name', ''],
  ['__proto__', '__proto__'], ['constructor', 'constructor'], ['toString', 'toString'], ['hasOwnProperty', 'hasOwnProperty'], ['valueOf', 'valueOf'],
  ['a number', 42], ['not a number', NaN], ['true', true], ['an object', {}], ['a list', ['marigold']], ['a function', () => 'marigold']];
/* the engine's own palette (engine/engine.js `const C`), which the potted plant's leaves are painted from in the game */
const palette = () => { const m = fs.readFileSync(path.join(__dirname, '..', '..', 'engine', 'engine.js'), 'utf8').match(/\nconst C=(\{[\s\S]*?\});/);
  return m ? new Function('return (' + m[1] + ');')() : null; };
const plantsOf = (q, PARTS) => q.filter(p => !PARTS.includes(p.part));
/* EACH PLANT WHOLE, as the game grew it: this check's own reading of each shape a plant comes from (not the bed's), saying which
   of that shape's parts are the plant, given the ones the bed took. All of them go into the bed, and nothing else: a plant set
   in without its stem, a leaf, a blade or its crown is not the plant as it was made. */
const green = c => { const [r, g, b] = rgb(c); return g > r && g > b; };
const oneAxis = (a, b) => Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.z - b.z) < 1e-9;
const idx = (src, f) => src.map((p, i) => f(p) ? i : -1).filter(i => i >= 0);
const WHOLE = {
  /* the potted plant's living parts, its stem and every leaf mass (green); its pot, rim and soil stay behind */
  leafyPlant: src => idx(src, p => green(p.c)),
  /* every blade of the tuft (the cones), the one gone to straw too; the fist of soil it holds stays behind */
  grassTuft: src => idx(src, p => p.s === 'cone'),
  /* every leaf of the agave in the urn (the urn names them "plant"); the urn stays behind */
  agave: src => idx(src, p => p.part === 'plant'),
  /* one marigold of the bed: a head as it grew on its stem, the dark collar under it, the head and its paler crown (three
     rounds on one axis), and the mound of leaves (a round spread wide) nearest it */
  marigold: (src, took) => { const h = took.find(p => src.filter(s => s.s === 'sph' && oneAxis(s, p)).length >= 3); if (!h) return null;
    const head = idx(src, s => s.s === 'sph' && oneAxis(s, h)), mounds = idx(src, s => s.s === 'sph' && (s.sx || 1) > 1);
    if (!mounds.length) return null;
    const m = mounds.reduce((b, i) => Math.hypot(src[i].x - h.x, src[i].z - h.z) < Math.hypot(src[b].x - h.x, src[b].z - h.z) ? i : b);
    return head.concat([m]); },
  /* one plant of the bowl's ring: a mound of its leaves, and every flower nearest that mound of all the ring's */
  beddingFlowers: (src, took) => { const L = idx(src, s => s.part === 'leaves'), m = L.filter(i => took.includes(src[i])); if (m.length !== 1) return null;
    const near = f => L.reduce((b, i) => Math.hypot(src[i].x - f.x, src[i].z - f.z) < Math.hypot(src[b].x - f.x, src[b].z - f.z) ? i : b);
    return m.concat(idx(src, f => f.part === 'flower' && near(f) === m[0])); } };
/* WHERE EACH PLANT STANDS in what it grew in, this check's own reading (not the bed's): where its stem, its crown or its blades
   meet the soil, the point a gardener sets on the row's line. A bed plants each by it, so the rows are measured by it. */
const ROOT = {
  leafyPlant: src => { const s = src.find(p => green(p.c) && p.s === 'cyl'); return s ? [s.x, s.z] : null; },   /* its stem */
  grassTuft: src => src[0] && src[0].s === 'cyl' ? [src[0].x, src[0].z] : null,                        /* the fist of soil it holds */
  agave: src => { const l = src.find(p => p.part === 'lip'); return l ? [l.x, l.z] : null; },           /* the urn's mouth */
  marigold: (src, took) => { const h = took.find(p => src.filter(s => s.s === 'sph' && oneAxis(s, p)).length >= 3); return h ? [h.x, h.z] : null; },   /* its head's stem */
  beddingFlowers: (src, took) => { const m = took.filter(p => p.part === 'leaves'); return m.length === 1 ? [m[0].x, m[0].z] : null; } };   /* its mound */

/* HOW FAR A PLANT PASSES INTO THE BED'S WALL. The soil's edge is not the wall's: the coping is laid on the wall's top course
   and overhangs the soil, so a leaf can stand inside the soil's edge and still pass into the coping. So every triangle the
   builder would draw of a plant is measured against every part of the wall as the bed built it (its blocks, its coping and its
   scallops, each the box the builder bakes round it; a scallop's box is a little more than its round, and stands outside the
   soil). A triangle is cut down to what lies inside a box drawn `t` in from every face: if anything is left, some of it is `t`
   or more inside. How deep it goes, to the nearest face, is found by halving `t`. Touching a wall is allowed (0.001); passing
   into it is not. */
const clip = (poly, a, v, s) => { const out = [];
  for (let i = 0; i < poly.length; i++) { const P = poly[i], Q = poly[(i + 1) % poly.length], dp = s * (P[a] - v), dq = s * (Q[a] - v);
    if (dp >= 0) out.push(P);
    if ((dp >= 0) !== (dq >= 0)) { const t = dp / (dp - dq); out.push(P.map((c, k) => c + (Q[k] - c) * t)); } }
  return out; };
const reaches = (tri, b, t) => { let poly = tri;
  for (let a = 0; a < 3 && poly.length; a++) { poly = clip(poly, a, b.min[a] + t, 1); if (poly.length) poly = clip(poly, a, b.max[a] - t, -1); }
  return poly.length > 0; };
const into = (pos, boxes, tol) => { let deep = 0, where = null;
  for (let i = 0; i + 8 < pos.length; i += 9) { const tri = [[pos[i], pos[i + 1], pos[i + 2]], [pos[i + 3], pos[i + 4], pos[i + 5]], [pos[i + 6], pos[i + 7], pos[i + 8]]];
    boxes.forEach(b => { if ([0, 1, 2].some(a => Math.max(tri[0][a], tri[1][a], tri[2][a]) <= b.min[a] + tol || Math.min(tri[0][a], tri[1][a], tri[2][a]) >= b.max[a] - tol)) return;
      if (!reaches(tri, b, Math.max(tol, deep))) return;
      let lo = Math.max(tol, deep), hi = Math.min(...[0, 1, 2].map(a => (b.max[a] - b.min[a]) / 2));
      for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (reaches(tri, b, m)) lo = m; else hi = m; }
      deep = lo; where = b.part; }); }
  return { deep, where }; };

module.exports = ({ ps, e, of, ext, f3, M, build, judge, shapes, bake }) => {
  const R = [];
  const hadC = Object.prototype.hasOwnProperty.call(globalThis, 'C'), oldC = globalThis.C;
  if (!hadC) globalThis.C = palette();
  try { planted({ ps, ext, f3, build, judge, shapes, bake, R }); } finally { if (!hadC) delete globalThis.C; else globalThis.C = oldC; }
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

/* THE BED PLANTED WITH A PLANT ALREADY BUILT (the owner's confirmed rules of 2026-12-10): chosen by name when it is placed; only a
   plant that fits a bed, a tree turned down with a sentence saying why; anything else leaves the bed as drawn. A plant goes in
   the way it was made: set into the soil, inside the walls, as many as fit the bed's length at its own spread. */
function planted({ ps, ext, f3, build, judge, shapes, bake, R }) {
  const fn = shapes && shapes.planterBed;
  if (print(ps) !== AS_DRAWN) R.push('with no plant chosen it is not the bed as drawn (its fingerprint moved), and with none chosen it keeps its own planting as drawn');
  let bare; try { bare = build(); } catch (err) { bare = err; }
  if (bare instanceof Error || print(bare) !== AS_DRAWN) R.push('built with no setting at all it is not the bed as drawn' + (bare instanceof Error ? ' (it throws: ' + bare.message + ')' : ''));
  const asDrawn = (o, say) => { let q; try { q = build(o); } catch (err) { R.push(say + ', it throws (' + err.message + '), and a setting it cannot use leaves the bed as drawn'); return; }
    if (print(q) !== AS_DRAWN) R.push(say + ', it is not the bed as drawn, and a setting it cannot use leaves it as drawn with its own planting'); };
  BAD.forEach(([what, v]) => asDrawn({ plant: v }, 'asked for ' + what + ' as its plant'));
  asDrawn({ plant: undefined }, 'with its plant left unsaid'); asDrawn({ plant: null }, 'with its plant said to be none');
  asDrawn(null, 'given nothing (null) for its settings'); asDrawn('marigold', 'given a word for its settings instead of a list of them');
  asDrawn({ get plant() { throw new Error('a setting that throws when it is read'); } }, 'given a setting that throws when it is read');
  /* the list it is planted from: own names only, each what the library grows */
  const T = fn && fn.plants, choose = fn && fn.choose;
  if (!T || typeof T !== 'object' || typeof choose !== 'function') { R.push('it has no list of the plants it can be planted with (SHAPES.planterBed.plants) and no way to ask for one by name (SHAPES.planterBed.choose)'); return; }
  if (!Object.isFrozen(T) || Object.values(T).some(k => !Object.isFrozen(k))) R.push('its list of plants can be changed after it is built, and a list a setting is looked up in is fixed');
  const names = Object.keys(T);
  Object.keys(FOUND).filter(n => !names.includes(n)).forEach(n => R.push('its list leaves out the ' + n + ' (SHAPES.' + FOUND[n] + '), a plant the game has built'));
  names.filter(n => FOUND[n] === undefined || !Object.prototype.hasOwnProperty.call(FOUND, n)).forEach(n => R.push('its list names a ' + n + ', which is not a plant the game has built'));
  names.filter(n => Object.prototype.hasOwnProperty.call(FOUND, n) && T[n].from !== FOUND[n]).forEach(n => R.push('its ' + n + ' says it grows in SHAPES.' + T[n].from + ', and it grows in SHAPES.' + FOUND[n]));
  BAD.forEach(([what, v]) => { let c; try { c = choose(v); } catch (err) { R.push('asked by name for ' + what + ', it throws (' + err.message + ')'); return; }
    if (!c || c.plant !== null || typeof c.why !== 'string' || c.why.length < 20) R.push('asked by name for ' + what + ', it does not say, in a sentence, that it keeps its own planting');
    else if (typeof v === 'string' && v.trim().length > 2 && !Object.keys(FOUND).some(n => n.includes(v.trim())) && c.why.includes(v.trim())) R.push('asked by name for ' + what + ', its sentence repeats the name it was given, and words nobody checked are not said back'); });
  const none = choose(undefined); if (!none || none.plant !== null || none.why !== null) R.push('asked for no plant, it answers ' + JSON.stringify(none) + ', and no plant chosen is nothing to explain');
  /* the bed as drawn, round the plant: what a chosen plant changes is the planting and nothing else */
  const PARTS = ['block', 'coping', 'scallop', 'soil'], walls = JSON.stringify(ps.filter(p => PARTS.includes(p.part)));
  const soil = ps.find(p => p.part === 'soil'); if (!soil) return;
  const top = soil.y + soil.h / 2, sx = soil.w / 2, sz = soil.d / 2;
  /* THE LINE between a plant that fits a bed and one too tall for it (SHAPES.planterBed.line, over the plant's soil): a number,
     no higher than lets a plant at it, set in this bed's soil, stand as tall as a person and no taller; and every plant falls on
     the side of it its own measured height puts it (below), so the sentence that turns a tree down is true */
  const line = fn.line;
  if (typeof line !== 'number' || !isFinite(line) || line <= 0) { R.push('its line between a plant that fits and one too tall (SHAPES.planterBed.line) is ' + JSON.stringify(line) + ', and it is a height over the soil, a number'); return; }
  /* THE LINE between a plant planted in two staggered rows and one that stays in one (SHAPES.planterBed.rowLine, a spread front
     to back): a number, no more than half the soil's depth, so that two plants as deep as it allows fit across the soil */
  const rowLine = fn.rowLine;
  if (typeof rowLine !== 'number' || !isFinite(rowLine) || rowLine <= 0) { R.push('its line between a plant planted in two rows and one in one row (SHAPES.planterBed.rowLine) is ' + JSON.stringify(rowLine) + ', and it is a spread front to back, a number'); return; }
  if (2 * rowLine > soil.d + 0.001) R.push('its line for two rows is ' + rowLine + ' front to back, and two plants that deep (' + f3(2 * rowLine) + ') do not fit across its soil (' + f3(soil.d) + ')');
  if (top + line > PERSON + 0.001) R.push('its line between a plant that fits and one too tall is ' + line + ' over its soil, and a plant that tall, set in its soil (' + f3(top) + ' up), stands ' + f3(top + line) + ' over the ground, taller than a person (' + PERSON + ')');
  names.filter(n => Object.prototype.hasOwnProperty.call(FOUND, n)).forEach(n => {
    const k = T[n], src = shapes[k.from], seed = Array.isArray(k.seed) ? k.seed : [0, 0], c = choose(n), say = 'with ' + n + ' chosen';
    if (typeof src !== 'function') return;
    /* how tall it stands as the game grew it, from where it meets its soil: the tree from the floor, the rest from the bed */
    if (k.from === 'tree') { const t = ext(src({ x: seed[0], y: seed[1] })).hi;
      if (top + t <= PERSON) R.push('a tree (' + f3(t) + ' tall) would stand no taller than a person in it, and a tree is too tall for a bed');
      if (t <= line) R.push('the tree measures ' + f3(t) + ' over its soil, at or under the bed\'s line (' + line + '), and a plant at or under the line is not too tall for a bed: the sentence turning it down is not true');
      if (Math.abs(k.height - t) > 0.02) R.push('its list says the tree is ' + k.height + ' tall, and it measures ' + f3(t));
      if (!c || c.plant !== null || typeof c.why !== 'string' || !/too tall/.test(c.why)) R.push('asked by name for a tree, it does not turn it down with a sentence saying it is too tall for a bed');
      else if (!c.why.includes(String(k.height))) R.push('it turns the tree down without saying how tall it is (' + k.height + ')');
      else if (!c.why.includes(String(line))) R.push('it turns the tree down without saying the height a bed takes plants up to (its line, ' + line + ')');
      let q; try { q = build({ plant: n }); } catch (err) { R.push('asked for a tree, it throws (' + err.message + ')'); return; }
      if (print(q) !== AS_DRAWN) R.push('asked for a tree, it does not keep its own planting as drawn');
      return; }
    if (!c || c.plant !== n || c.why !== null) { R.push('asked by name for its ' + n + ', it does not plant it (' + JSON.stringify(c) + ')'); return; }
    let q; try { q = build({ plant: n }); } catch (err) { R.push(say + ', it throws (' + err.message + ')'); return; }
    judge(q).forEach(t => R.push(say + ': ' + t));
    let again; try { again = build({ plant: n }); } catch (err) { again = err; }
    if (JSON.stringify(q) !== JSON.stringify(again)) R.push(say + ', built twice it is not the same bed twice, and a bed is planted once, the same every time it is built');
    if (JSON.stringify(q.filter(p => PARTS.includes(p.part))) !== walls) R.push(say + ', its walls, coping, scallops or soil are not the bed as drawn');
    const pl = plantsOf(q, PARTS);
    if (pl.some(p => p.part === 'spiky plant' || p.part === 'shrub')) R.push(say + ', its own planting is still in it beside it');
    const rows = []; pl.forEach(p => { if (!Number.isInteger(p.plant) || p.plant < 0) return; (rows[p.plant] = rows[p.plant] || []).push(p); });
    /* the wall the plants stand inside, as this bed built it: its blocks, its coping and its scallops, each as the builder bakes it */
    const wallBoxes = typeof bake === 'function' ? q.filter(p => p.part === 'block' || p.part === 'coping' || p.part === 'scallop').map(p => { const x = ext([p]);
      return { part: p.part, min: [x.x0, x.lo, x.z0], max: [x.x1, x.hi, x.z1] }; }) : [];
    if (!wallBoxes.length || !wallBoxes.some(b => b.part === 'coping')) R.push(say + ', this check has no wall of it to measure its plants against (its blocks and its coping, baked)');
    if (pl.some(p => !Number.isInteger(p.plant) || p.plant < 0)) R.push(say + ', ' + pl.filter(p => !Number.isInteger(p.plant)).length + ' of its parts do not say which plant of the bed they are (plant)');
    /* one row or two, by its spread front to back as planted: the deepest of its plants, front to back, against the line */
    const box = rows.map(r => r && ext(r)), deep = Math.max(...box.filter(Boolean).map(x => x.z1 - x.z0)), two = deep <= rowLine;
    if (typeof k.depth !== 'number' || Math.abs(k.depth - deep) > 0.02) R.push('its list says the ' + n + ' spreads ' + k.depth + ' front to back, and planted its deepest measures ' + f3(deep));
    const n_ = Math.floor(soil.w / k.spacing + 1e-9), want_ = two ? 2 * n_ - 1 : n_, got = rows.filter(Boolean).length;
    if (got !== want_ || rows.length !== want_) R.push(say + ', it is planted with ' + got + ', and ' + (two ? n_ + ' in a first row and ' + (n_ - 1) + ' in a second row in its gaps (' + want_ + ')' : n_) +
      ' fit its length (' + f3(soil.w) + ') at its spread (' + k.spacing + ')' + (two ? ', a plant ' + f3(deep) + ' deep front to back going in two rows (' + rowLine + ' or less)' : ''));
    let tallest = 0; const roots = [];
    rows.forEach((r, j) => { if (!r) return; const x = ext(r);
      tallest = Math.max(tallest, x.hi - top);
      if (x.x0 < -sx - 0.001 || x.x1 > sx + 0.001 || x.z0 < -sz - 0.001 || x.z1 > sz + 0.001) R.push(say + ', its plant ' + j + ' reaches out over the walls (x ' + f3(x.x0) + ' to ' + f3(x.x1) + ', z ' + f3(x.z0) + ' to ' + f3(x.z1) + '; the soil is ' + f3(2 * sx) + ' by ' + f3(2 * sz) + ')');
      /* and inside the WALLS, not only the soil: no leaf passes into the coping that overhangs the soil, nor into a block or a scallop */
      const tris = wallBoxes.length ? bake(r).pos : [];
      if (wallBoxes.length && !tris.length) R.push(say + ', its plant ' + j + ' bakes to no triangles at all, so there was nothing of it to measure against the walls');
      const w_ = into(tris, wallBoxes, 0.001);
      if (w_.deep > 0) R.push(say + ', its plant ' + j + ' passes ' + w_.deep.toFixed(4) + ' into the bed\'s ' + w_.where + ' (touching is allowed, 0.001), and every plant stands whole inside the walls');
      if (x.lo < top - 0.05 || x.lo > top + 0.06) R.push(say + ', its plant ' + j + ' meets the ground at ' + f3(x.lo) + ', and it is set into the soil (' + f3(top) + ')');
      if (x.hi > PERSON + 0.001) R.push(say + ', its plant ' + j + ' stands ' + f3(x.hi) + ' over the ground, taller than a person (' + PERSON + '), and a bed takes the low and middle plants');
      /* grown as the game grew it: every part one of the parts it grows with in the shape it came from, from its own seed, all
         moved by one step and nothing else changed */
      const from = src({ x: seed[0], y: seed[1] + j }), KEEP = q2 => { const o = Object.assign({}, q2); delete o.x; delete o.y; delete o.z; delete o.part; delete o.top; delete o.plant; return JSON.stringify(o); };
      let dv = null, used = new Set(), bad = 0;
      r.forEach(p => { const i = from.findIndex((s0, ii) => !used.has(ii) && KEEP(s0) === KEEP(p) && (!dv || [p.x - s0.x, p.y - s0.y, p.z - s0.z].every((v, a) => Math.abs(v - dv[a]) < 1e-9)));
        if (i < 0) { bad++; return; } used.add(i); if (!dv) dv = [p.x - from[i].x, p.y - from[i].y, p.z - from[i].z]; });
      if (bad) R.push(say + ', ' + bad + ' part(s) of its plant ' + j + ' are not the ' + n + ' as SHAPES.' + k.from + ' grows it from its seed (' + seed[0] + ', ' + (seed[1] + j) + '), moved as one');
      /* and the other way: every part of the plant as it grew is there, and no part of what it grew in */
      const want = WHOLE[n] && WHOLE[n](from, [...used].map(i => from[i])), kinds = l => l.map(i => from[i].s).join(', ');
      if (!want) { R.push(say + ', its plant ' + j + ' is not one ' + n + ' as SHAPES.' + k.from + ' grows it (this check cannot find the plant it was taken from)'); return; }
      const rt = dv && ROOT[n] && ROOT[n](from, [...used].map(i => from[i]));
      if (rt) roots[j] = [rt[0] + dv[0], rt[1] + dv[2]]; else R.push(say + ', this check cannot find where its plant ' + j + ' stands (its stem, its crown or its blades)');
      const left = want.filter(i => !used.has(i)), more = [...used].filter(i => !want.includes(i));
      if (left.length) R.push(say + ', its plant ' + j + ' is planted with ' + left.length + ' of its own part(s) left out (' + kinds(left) + '), and a plant goes in whole, as SHAPES.' + k.from + ' grew it');
      if (more.length) R.push(say + ', its plant ' + j + ' is planted with ' + more.length + ' part(s) of what it grew in, or of another plant (' + kinds(more) + ')'); });
    /* THE ROWS, measured where each plant stands: one row down the middle, or a first row at its spread along the bed and a
       second row behind it, each plant half a spacing along, in the gap between two of the first row's */
    const lines = {}; roots.forEach((r, j) => { if (r) (lines[Math.round(r[1] * 1e6)] = lines[Math.round(r[1] * 1e6)] || []).push(j); });
    const L = Object.keys(lines).map(Number).sort((a, b) => b - a).map(z => lines[z].sort((a, b) => roots[a][0] - roots[b][0]));   /* the front row first */
    const xs = l => l.map(j => roots[j][0]), zOf = l => roots[l[0]][1];
    if (L.length !== (two ? 2 : 1)) R.push(say + ', its plants stand in ' + L.length + ' row(s) front to back, and ' + (two ? 'a plant whose deepest spreads ' + f3(deep) + ' front to back (half its soil, ' + rowLine + ', or less) is planted in two staggered rows' :
      'a plant that spreads ' + f3(deep) + ' front to back (more than ' + rowLine + ') stays in one row down the middle'));
    else {
      const first = xs(L[0]);
      if (first.length !== n_) R.push(say + ', its first row has ' + first.length + ' plants, and ' + n_ + ' fit its length at its spread (' + k.spacing + ')');
      first.slice(1).forEach((x, i) => { if (Math.abs(x - first[i] - k.spacing) > 1e-6) R.push(say + ', two neighbours of its first row stand ' + f3(x - first[i]) + ' apart, and a row is planted at its spread (' + k.spacing + ')'); });
      if (Math.abs(first[0] + first[first.length - 1]) > 1e-6) R.push(say + ', its first row is not in the middle of the bed\'s length (it runs ' + f3(first[0]) + ' to ' + f3(first[first.length - 1]) + ')');
      if (!two && Math.abs(zOf(L[0])) > 1e-6) R.push(say + ', its one row stands ' + f3(zOf(L[0])) + ' off the middle of the bed, front to back, and one row goes down the middle');
      if (two) { const second = xs(L[1]);
        if (second.length !== n_ - 1) R.push(say + ', its second row has ' + second.length + ' plants, and one fewer than its first (' + (n_ - 1) + ') sit in the first row\'s gaps');
        second.forEach((x, i) => { const mid = first[i + 1] === undefined ? NaN : (first[i] + first[i + 1]) / 2;
          if (!(Math.abs(x - mid) <= 1e-6)) R.push(say + ', a plant of its second row stands at ' + f3(x) + ' along the bed, and the second row is set half a spacing along from the first, each in the gap between two of the first row\'s' + (isFinite(mid) ? ' (' + f3(mid) + ')' : '')); }); } }
    /* LEAVES THAT MEET AND DO NOT PASS THROUGH EACH OTHER. Along a row, today's rule (2026-12-10): neighbours' leaves overlap by
       no more than 0.001 along the bed, and the closest two of the first row are no more than 0.05 apart, so the list's spread is
       the room the plant takes (the second row is held to the first row's spacing by the stagger, below, and its plants, grown
       from later seeds, may come smaller: the marigold's closest two there are 0.089 apart). And
       between the two rows, the same 0.001: no plant's leaves pass into another's both along the bed and front to back at once,
       and where a plant of one row stands across from one of the other the closest leaves are no more than 0.05 apart, so the
       rows are planted no thinner than their leaves need */
    L.forEach((l, row) => { const gaps = [];
      l.slice(1).forEach((j, i) => { const a = box[l[i]], b = box[j]; if (b.x0 < a.x1 - 0.001) R.push(say + ', its plants ' + l[i] + ' and ' + j + ' grow into each other (' + f3(a.x1 - b.x0) + ')'); gaps.push(b.x0 - a.x1); });
      if (row === 0 && gaps.length && Math.min(...gaps) > 0.05) R.push('its list spaces the ' + n + ' ' + k.spacing + ' apart, and planted so the closest two of its first row are still ' + f3(Math.min(...gaps)) + ' apart, so the row is planted thinner than its spread (0.05 or less)'); });
    if (L.length === 2) { let across = Infinity;
      L[0].forEach(a => L[1].forEach(b => { const A = box[a], B_ = box[b], ox = Math.min(A.x1, B_.x1) - Math.max(A.x0, B_.x0), oz = Math.min(A.z1, B_.z1) - Math.max(A.z0, B_.z0);
        if (ox > 0.001 && oz > 0.001) R.push(say + ', its plants ' + a + ' (first row) and ' + b + ' (second row) grow into each other (' + f3(ox) + ' along the bed and ' + f3(oz) + ' front to back)');
        if (ox > 0.001) across = Math.min(across, -oz); }));
      if (!isFinite(across)) R.push(say + ', no plant of its second row stands across from one of its first, and the rows are staggered so each sits in a gap');
      else if (across > 0.05) R.push(say + ', its two rows are planted ' + f3(across) + ' apart where their leaves come closest, thinner than their leaves need (0.05 or less)');
      /* THE PLANTING IN THE MIDDLE OF THE SOIL, front to back: the bare soil left in front of the first row's leaves and behind the
         second's the same, within 0.005 (a centimetre), so the bed does not read as planted against one wall */
      const all = ext(pl), front = sz - all.z1, back = all.z0 + sz;
      if (!(Math.abs(front - back) <= 0.005)) R.push(say + ', its two rows leave ' + f3(front) + ' of bare soil in front of their leaves and ' + f3(back) + ' behind them, and the planting is set in the middle of the soil, the room the same at the front and the back (within 0.005)'); }
    if (!two && (!Object.prototype.hasOwnProperty.call(ONE_ROW, n) || print(q) !== ONE_ROW[n])) R.push(say + ', planted in one row it is not the bed as it was planted in one row before the two rows' +
      (Object.prototype.hasOwnProperty.call(ONE_ROW, n) ? ' (its fingerprint moved)' : ' (this check has no fingerprint of it: say what it was)') + ', and a plant that stays in one row is planted as before');
    const alike = rows.filter(Boolean).map(r => JSON.stringify(r.map(p => { const o = Object.assign({}, p); o.x -= r[0].x; o.z -= r[0].z; delete o.plant; return o; })));   /* each as it stands round its own first part */
    if (alike.length > 1 && new Set(alike).size === 1) R.push(say + ', its ' + alike.length + ' plants are one plant stamped ' + alike.length + ' times, and each grew its own way');
    if (Math.abs(k.height - tallest) > 0.02) R.push('its list says the ' + n + ' is ' + k.height + ' tall, and planted it measures ' + f3(tallest));
    if (tallest > line + 0.001) R.push(say + ', it stands ' + f3(tallest) + ' over its soil, over the bed\'s line (' + line + '), and the bed takes it as if it fitted');
  });
}

