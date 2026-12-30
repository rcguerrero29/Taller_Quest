'use strict';
/* WHAT A SHOP THAT OPENS SOON COSTS TO DRAW, AND HOW MUCH OF IT GLOWS — F7 and F8 (test/lib/soon.js asks them, in plain node).
   Both are counted beside the first shop, `shop` with neither `walk` nor `soon`, as wide and with the same name, in the same run: the triangles of the whole building as it stands, its panes,
   its lights and its label with it, less those of the same building with plain wall there. Nothing is asked of the engine about itself: the points of the meshes are counted. */
const walkin = require('./walkin.js'), { building } = walkin, clone = v => JSON.parse(JSON.stringify(v)), wall = w => ({ kind: 'wall', w });
const SHARE = 60;   /* in a hundred of the first shop: what a front may cost at the most */
/* and what one may cost by itself, by its width: the dearest measured there on 2026-12-29, whatever its goods, its door's place, its height and its rise, its name PRIMERA, and a tenth more */
const MOST = { glass: { 6: 6210, 7.75: 8220, 12: 11030 }, arches: { 6: 14410, 7.75: 17590, 12: 25970 } };
const KINDS = ['beauty', 'clothes'];

/* a building with `p` on it from x `x0`, or none; what it is made of: triangles, and the area of those that are lights */
const stood = (E, p, x0, wallH) => { const b = building(null); b.roof.wall = wallH; b.fronts[0].pieces = p ? [wall(19 - x0 - p.w), p, wall(x0 - 5)].filter(q => q.w > 0) : [wall(14)]; const S = walkin.stand(E, b), r = { n: 0, lit: 0, b };
  S.mesh.traverse(m => { if (!m.geometry) return; const P = m.geometry.attributes.position, ix = m.geometry.index, at = i => { const k = (ix ? ix.array[i] : i) * 3; return [P.array[k], P.array[k + 1], P.array[k + 2]]; }, n = (ix ? ix.count : P.count) / 3; r.n += n; if (!m.userData.lit) return;
    for (let i = 0; i < n; i++) { const [p, q, s] = [0, 1, 2].map(j => at(i * 3 + j)), e = q.map((v, k) => v - p[k]), f = s.map((v, k) => v - p[k]); r.lit += Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) / 2; } }); return r; };
/* every front asked, each once: the three widths, a square of the front after another for the door, both kinds of goods, as low and flat as the example and as tall and steep as may be */
let KEPT = null;
function weighed({ E, F, GLASS, ARCHES }) { if (KEPT && KEPT.E === E) return KEPT; const L = [], first = {}, bare = {}, old = building(null).fronts[0].pieces[1], base = h => bare[h] || (bare[h] = stood(E, null, 0, h));
  for (const [W, x0] of [[6, 9], [7.75, 8], [12, 6]]) { for (const name of ['PRIMERA']) { const p = Object.assign(clone(old), { w: W, name }), r = stood(E, p, x0, 0.05); first[W] = { n: r.n - base(0.05).n, lit: (r.lit - base(0.05).lit) / W }; }
    for (const [look, P, more] of [['glass', GLASS, [{}, { h: 6 }]], ['arches', ARCHES, [{}, { h: 6, rise: 1.5 }]]]) for (const goods of KINDS) for (const m of more) for (let d = x0; d < x0 + W; d++) { const p = clone(P); p.w = W; p.name = 'PRIMERA'; if (m.rise) p.rise = m.rise; if (m.h) p.soon.h = m.h; p.soon.door = [d, 14]; p.soon.goods = goods; const r = stood(E, p, x0, 0.3);
      if (E.outlineFaults({ t: [r.b] }, { t: walkin.ROWS }, []).length) continue; L.push({ W, look, goods, d: d - x0, tall: !!m.h, n: r.n - base(0.3).n, lit: (r.lit - base(0.3).lit) / W, why: 'with ' + (look === 'glass' ? look : 'arches') + ', ' + W + ' wide, ' + goods + ', its door ' + (d - x0) + ' squares along' + (m.h ? ', as tall as it may be' : '') }); } }
  return KEPT = { E, L, first }; }
const max = (L, f) => L.reduce((m, q) => f(q) > f(m) ? q : m), each = (L, f) => { for (const look of ['glass', 'arches']) for (const W of [6, 7.75, 12]) f(L.filter(q => q.look === look && q.W === W), look, W); };

/* ── F7 · what it costs ── */
function askCost(a) { const { F, say } = a, N = 'F7 · what it costs: ', { L, first } = weighed(a), told = [];
  each(L, (S, look, W) => { const at = N + 'with ' + look + ', ' + W + ' wide: '; if (S.length < 8 || !(first[W].n > 5000)) { F.push(at + 'too little was asked: ' + S.length + ' fronts, beside a first shop of ' + first[W].n + ' triangles'); return; }
    const q = max(S, q => q.n), share = 100 * q.n / first[W].n; told.push(look + ' ' + W + ': ' + q.n + ', ' + share.toFixed(1)); if (share > SHARE) F.push(N + q.why + ', is ' + q.n + ' triangles, ' + share.toFixed(1) + ' in a hundred of the first shop\'s ' + first[W].n + ' at that width, and it is ' + SHARE + ' at the most');
    if (q.n > MOST[look][W]) F.push(N + q.why + ', is ' + q.n + ' triangles, and a front as wide is ' + MOST[look][W] + ' at the most'); });
  say.push('F7: the dearest of ' + L.length + ' fronts, in triangles and in a hundred of the first shop: ' + told.join('; ')); }

/* ── F8 · how much of it glows ── */
function askGlow(a) { const { F, say } = a, N = 'F8 · how much of it glows: ', { L, first } = weighed(a), told = [];
  each(L, (S, look, W) => { const at = N + 'with ' + look + ', ' + W + ' wide: '; if (S.length < 8 || !(first[W].lit > 0.05)) { F.push(at + 'too little was asked: ' + S.length + ' fronts, beside a first shop with ' + first[W].lit.toFixed(3) + ' of light to a square of its width'); return; }
    const q = max(S, q => q.lit); told.push(look + ' ' + W + ': ' + q.lit.toFixed(3) + ' and ' + first[W].lit.toFixed(3)); if (q.lit > first[W].lit) F.push(N + q.why + ', has ' + q.lit.toFixed(3) + ' of light to a square of its width, and the first shop ' + first[W].lit.toFixed(3)); });
  say.push('F8: light to a square of its width, and the first shop\'s: ' + told.join('; ')); }

module.exports = { askCost, askGlow };

/* PLANTED, each alone in a copy outside the repository, each red in its own sentence.
   F7, in engine3d.js: a roof tile with both its ends; whole tiles; their undersides; the goods whole; the goods' undersides; the parts of a front that show nothing at their backs drawn all
   round. Marks on the stucco back to 420, as many as a shop walked into has, turn nothing red: a mark is two
   triangles, and they add 438, 432 and 452 at the three widths.
   F8, green from the first: the wall behind the goods lit, which is twelve times the first shop's light and more. */
