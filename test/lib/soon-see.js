'use strict';
/* A SHOP THAT OPENS SOON, SEEN FROM THE WALK — S1 and S2, AND ITS LINE ON THE NARROWEST PHONE — S3 (test/lib/soon.js asks them where it is given a browser). A page alone: what is asked is what the 3D camera draws.
   The place: a building with the front looking south; before it the street he walks, by real keys; across the street a long low building between him and the camera, which carries a
   front of the other look on ITS south side, so its label is before the camera all the while; and, in half the worlds, a shop walked into far off to the south. Each frame of a walk
   there and back is lived through and drawn as the game does it, and the picture is painted where it is read.
   HOW MUCH IS LEFT of a building or a label is read off the materials it wears, and in the picture too: how far its points change when it is painted black, beside how far they do
   when all of it is solid. Where he is before a front, where the camera is and what is in the way are written here by hand. */
const walkin = require('./walkin.js'), page = require('./soon-page.js'), { building, WALK } = walkin, clone = v => JSON.parse(JSON.stringify(v));
const WIDE = 40, HIGH = 46, ROWS = Array.from({ length: HIGH }, (_, y) => Array.from({ length: WIDE }, (_, x) => x && y && x < WIDE - 1 && y < HIGH - 1 ? '.' : '#').join(''));
const wall = w => ({ kind: 'wall', w }), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/* across the street, from x0 to x1: its south side at 21.5, a front of `p` on it with its door at (d,21), and east of it plain wall. A lamp-lit bay where there is room for one */
const across = (p, x0, x1, d) => { const q = clone(p), w0 = d - 4, bay = w0 - x0 > 4; delete q.soon.deep; q.soon.door = [d, 21]; q.soon.h = 4.9;
  return building(null, { pts: box(x0, 19, x1, 21.5), roof: { kind: 'flat', wall: 0.2 }, fronts: [{ edge: 2, pieces: [wall(x1 - w0 - q.w), q, ...(bay ? [{ kind: 'bay', w: 3, lamp: true, display: 'shoes' }, wall(w0 - x0 - 3)] : [wall(w0 - x0)])].filter(s => s.w > 0) }] }); };
/* the shop walked into, 25 squares further south than walkin.js has it: nothing he does here is before it */
const awayShop = () => { const o = building(WALK), W = o.fronts[0].pieces[1].walk; o.pts.forEach(q => { q[1] += 25; }); [W.door, W.keeper, ...W.things.map(t => t.at)].forEach(t => { t[1] += 25; }); return o; };
/* a shop walked into to the south and a front that opens soon to the north, of one shallow building: with the camera to the north its own building is what he is hidden by */
const through = p => { const o = building(WALK), W = o.fronts[0].pieces[1].walk, q = clone(p); o.pts = box(5, 8.5, 19, 14.5); W.deep = 3; W.keeper = [10, 12]; W.things = [{ kind: 'counter', at: [9, 13], w: 2 }]; delete q.soon.deep; q.soon.door = [12, 8]; q.soon.h = 4.9; o.fronts.push({ edge: 0, pieces: [wall(3.25), q, wall(3)] }); return o; };
/* a front on a building that comes round the street and stands across the way from it itself: a building is no way across to its own front */
const round = (a, p) => Object.assign(a.front(p), { pts: [[5, 4], [28, 4], [28, 21.5], [5, 21.5], [5, 19], [24, 19], [24, 14.5], [5, 14.5]], fronts: [{ edge: 6, pieces: [wall(8.25), clone(p), wall(3)] }] });
/* the same place seen from the other side: what looks south looks north, and the street, the camera and all that stands there are over against where they were. East and west stay */
const facing = o => { const q = clone(o); q.pts = q.pts.map(([x, y]) => [x, HIGH - y]); q.fronts.forEach(f => f.pieces.forEach(p => { if (p.soon) p.soon.door = [p.soon.door[0], HIGH - 1 - p.soon.door[1]]; })); return q; };
/* one more front on the other side of a building, listed before the one it has: what is asked of a place is asked of every front in it, and not of the first */
const second = (o, p) => { const q = clone(p), b = clone(o); delete q.soon.deep; q.soon.door = [12, 3]; b.pts = b.pts.map(([x, y]) => [x, y === 5 ? 3.5 : y]); b.fronts.forEach(f => f.pieces.forEach(s => { if (s.soon) delete s.soon.deep; })); b.fronts.unshift({ edge: 0, pieces: [wall(3.25), q, wall(3)] }); return b; };
const EASTMOST = 17;   /* the front asked ends at 15.75, and this is the last square east of it that is before it: 2.5 past its end */
const CLEAR = 0.12, GHOST = 0.68;   /* what is left of a building that has gone clear for a shop, and of any building that hides him */

/* ── in the page ── */
function inSee() { draw3d(); const R = () => T3.renderer, blds = () => T3.group.children.filter(o => o.userData.building), bld = i => blds().find(o => o.userData.outline === i), tags = b => b.children.filter(k => k.userData.soon);
  const one = m => !m || !m.visible ? 0 : m.material.transparent ? m.material.opacity : 1, left = b => 1 - (1 - one(b)) * (1 - one(b.userData.coat3));
  /* one frame lived through and drawn, and not painted */
  const frame = () => { __live(16); const r = R(), was = r.render; r.render = () => {}; try { if (!draw3d()) throw new Error('the 3D camera gave up: ' + JSON.stringify(T3.errors || '')); } finally { r.render = was; } };
  const shot = () => { const g = R().getContext(), W = g.drawingBufferWidth, H = g.drawingBufferHeight, a = new Uint8Array(W * H * 4); R().render(T3.scene, T3.cam); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, a); return a; };
  /* how far the picture changes, point by point, when `ms` are painted black */
  const dark = ms => { const a = shot(), was = ms.map(m => m.color.clone()); ms.forEach(m => m.color.set(0)); const b = shot(); ms.forEach((m, i) => m.color.copy(was[i])); const d = new Float32Array(a.length / 4); for (let i = 0; i < d.length; i++) d[i] = Math.abs(a[i * 4] - b[i * 4]) + Math.abs(a[i * 4 + 1] - b[i * 4 + 1]) + Math.abs(a[i * 4 + 2] - b[i * 4 + 2]); return d; };
  const share = (d, ref) => { let n = 0, p = 0, q = 0; for (let i = 0; i < ref.length; i++) if (ref[i] > 90) { n++; p += d[i]; q += ref[i]; } return { n, a: n ? p / q : null }; };
  let whole = null; const meshes = () => blds().flatMap(b => [b, ...b.children]), own = m => whole.get(m);
  /* as they are before he sets out: every building, pane, light and label in its own material */
  window.__mark = () => { whole = new Map(meshes().map(m => [m, [m.material, m.renderOrder]])); return blds().every(b => left(b) === 1) && meshes().every(m => m.visible && (!m.userData.soon || !m.material.transparent)); };
  /* as if building `i` were solid: what `f` reads then */
  const solid = (i, f) => { const b = bld(i), L = [b, ...b.children], was = L.map(m => [m.material, m.renderOrder, m.visible]), C = [b.userData.film3, b.userData.coat3].filter(Boolean), cv = C.map(c => c.visible); L.forEach(m => { [m.material, m.renderOrder] = own(m); m.visible = true; }); C.forEach(c => { c.visible = false; });
    try { return f(); } finally { L.forEach((m, j) => { [m.material, m.renderOrder, m.visible] = was[j]; }); C.forEach((c, j) => { c.visible = cv[j]; }); } };
  /* in the picture: how much of building `i`'s label is left, and how much is seen, past building `i`, of building `past` */
  const label = i => { const b = bld(i), k = tags(b)[0], ref = solid(i, () => dark([own(k)[0]])), o = share(dark([k.material]), ref), film = b.userData.film3;
    /* and, while it is one film and nothing else, how much of the building's own colour is seen under its label: any at all, and one sees less through the label than through the wall beside it */
    if (film && film.visible && !b.userData.coat3.visible) o.under = share(dark([b.material]), ref).a; return o; };
  window.__seen = (i, past) => { const b = bld(i), P = bld(past), ms = [...new Set([P, ...P.children].map(m => m.material))], d = dark(ms), C = [b, b.userData.film3, b.userData.coat3].filter(Boolean), v = C.map(c => c.visible); C.forEach(c => { c.visible = false; }); const ref = dark(ms); C.forEach((c, j) => { c.visible = v[j]; }); return share(d, ref); };
  /* in the picture, with building `j` between them and the camera: how much is left of building `i`'s label, and of building `i`, beside what they are when `j` is away and they are solid */
  window.__behind = (i, j) => { const b = bld(i), k = tags(b)[0], n = bld(j), C = [n, n.userData.film3, n.userData.coat3].filter(Boolean), away = f => { const v = C.map(c => c.visible); C.forEach(c => { c.visible = false; }); try { return f(); } finally { C.forEach((c, q) => { c.visible = v[q]; }); } };
    const ref = away(() => solid(i, () => [dark([own(k)[0]]), dark([own(b)[0]])])), W = R().getContext().drawingBufferWidth; let l = 1e9, r = -1, t = 1e9, f = -1; ref[0].forEach((v, q) => { if (v > 90) { const x = q % W, y = Math.floor(q / W); l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); f = Math.max(f, y); } });
    const w = (r - l) / 2; ref[1] = ref[1].map((v, q) => { const x = q % W, y = Math.floor(q / W); return x >= l - w && x <= r + w && y >= t && y <= f ? v : 0; });   /* of the building, what lies beside its label */
    return { v: [left(b), left(n)], label: share(dark([k.material]), ref[0]), wall: share(dark([b.material, b.userData.coat3 && b.userData.coat3.material].filter(Boolean)), ref[1]) }; };
  window.__pose = (w, x, y, q) => { __stand(w, x, y); T3.yaw = q * Math.PI / 2; T3.turn = null; };
  /* `n` frames, or fewer where `end` is so: of each where he is, how much is left of building `i`, whether it hides him (t3Reveal's own list), and of its labels; and, in the picture, of its first label,
     wherever the building is on its way and in every `each`th frame beside. `odd`: a pane or a light left on its way when the building is at rest */
  window.__frames = (n, i, end, each) => { const done = end ? new Function('return ' + end) : () => false, o = []; let last = null; for (let f = 0; f < n; f++) { frame(); const b = bld(i), v = left(b), r = { at: [px, py], v, hid: (T3.near || []).some(p => p.o === b), tags: tags(b).map(one), by: !!b.userData.by }; if (each && (f % each === 0 || (last !== null && Math.abs(v - last) > 1e-6 && f % 3 === 0))) r.seen = label(i); last = v; o.push(r); if (done()) break; } return o; };
  window.__whole = () => meshes().filter(m => { const k = own(m); return !k || m.material !== k[0] || m.renderOrder !== k[1] || !m.visible; }).map(m => m.userData.building ? 'building ' + m.userData.outline : m.userData.soon ? 'the label of building ' + m.parent.userData.outline : 'the panes and lights of building ' + m.parent.userData.outline).concat(blds().filter(b => ['film3', 'coat3'].some(k => b.userData[k] && b.userData[k].visible)).map(b => 'the film of building ' + b.userData.outline));
  /* the hour this page's clock stands at; and whether each label has the light of that hour */
  { const D = Date; window.__hour = 12; window.Date = class extends D { constructor(...a) { super(...a); if (!a.length) this.setHours(window.__hour, 0, 0, 0); } }; }
  window.__dusk = (i, h) => { window.__hour = h; __frames(2, i); const c = T3.tint.getHexString(), o = { v: left(bld(i)), tint: c, label: tags(bld(i)).map(k => k.material.color.getHexString()) }; window.__hour = 12; __frames(1, i); return o; }; }

const pc = v => Math.round(100 * v), SHOPS = [[false, 'in a world with no shop walked into'], [true, 'in a world with a shop walked into']];
/* a key held until `end`, and let go; then rested a while: the frames of both */
const walk = async (g, d, i, end, each) => { await g.down(d); const a = await g.ev(q => __frames(...q), [900, i, end, each]); await g.up(d); return a.concat(await g.ev(q => __frames(...q), [40, i, null, each && 13])); };
const lay = (w, L, more) => Object.assign({ w, o: L, rows: ROWS }, more);

/* ── S1 ── */
const askAcross = a => { const R = 'S1 · the building across the way: ', C = []; let n = 0;
  for (const [shop, where] of SHOPS) { const far = shop ? [awayShop()] : [];
    for (const [nm, p, q] of [['with glass', a.GLASS, a.ARCHES], ['with arches', a.ARCHES, a.GLASS]]) C.push(lay('', [a.front(p), across(q, 5, 24, 16), building(null, { pts: box(1, 15, 6, 18), fronts: [] }), ...far], { at: 'before a new front ' + nm + ', ' + where, kind: 'new' }));
    C.push(lay('', [a.front(a.GLASS), across(a.ARCHES, 5, 14, 9), ...far], { at: 'before the east end of a new front, ' + where + ', where it stands before the west end alone', kind: 'part' }));
    C.push(lay('', [building(null), across(a.GLASS, 5, 24, 16), ...far], { at: 'before the first shop, ' + where, kind: 'first' })); }
  C.push(lay('', [second(a.front(a.GLASS), a.ARCHES), across(a.ARCHES, 5, 24, 16), building(null, { pts: box(1, 15, 6, 18), fronts: [] })].map(facing), { at: 'before a new front that looks north, not the first of its place', kind: 'new', north: true }));
  C.push(lay('', [round(a, a.ARCHES)], { at: 'where it is the front\'s own building, come round the street', kind: 'own' }));
  C.forEach((c, i) => { c.w = i ? 'sf' + i : 'wk'; });
  return page.withPage(a, R, C, false, async g => { const { F, say } = a; await g.ev(inSee); let most = 0;
    for (const c of C) { const at = R + c.at + ': ', no = m => F.push(at + m), Y = c.north ? HIGH - 1 - 18 : 18, Q = c.north ? 2 : 0, [west, east] = c.north ? ['right', 'left'] : ['left', 'right'];
      if (c.kind === 'own') { await g.ev(w => __pose(w, 12, 18, 0), c.w); const r = (await g.ev(() => __frames(30, 0)))[29]; if (!r.hid) no('it does not hide him, so nothing was asked'); else if (Math.abs(r.v - GHOST) > 1e-6) no(pc(r.v) + ' in a hundred of it is left, and it is glass as whatever hides him, ' + pc(GHOST)); continue; }
      n++; await g.ev(q => __pose(...q), [c.w, 30, Y, Q]); const rest = await g.ev(() => __frames(30, 1)); if (rest[29].v !== 1 || !await g.ev(() => __mark())) { no('it is not whole when he is far off, so nothing was asked'); continue; }
      const go = await walk(g, west, 1, 'px<=' + (c.kind === 'part' ? 15 : 12)), stood = go[go.length - 1], x = stood.at[0], back = x === (c.kind === 'part' ? 15 : 12) && await g.ev(() => __seen(1, 0)), home = await walk(g, east, 1, 'px>=30'), end = home[home.length - 1], all = go.concat(home);
      if (!back) { no('he came no further than (' + stood.at + ')'); continue; } if (end.at[0] !== 30) { no('he came back no further than (' + end.at + ')'); continue; } if (back.n < 500) { no('there is nothing to see of the front past it (' + back.n + ' points), so nothing was asked'); continue; }
      /* by degrees, but for the one change any building makes at once: from whole to the glass of what hides him, and back */
      const jump = all.findIndex((r, i) => i && Math.abs(r.v - all[i - 1].v) > 0.1 && !(Math.abs(Math.max(r.v, all[i - 1].v) - 1) < 1e-6 && Math.abs(Math.min(r.v, all[i - 1].v) - GHOST) < 1e-6)); if (jump > 0) no('at (' + all[jump].at + ') what is left of it goes from ' + pc(all[jump - 1].v) + ' to ' + pc(all[jump].v) + ' in a hundred in one frame');
      if (c.kind === 'first') { const wrong = all.find(r => Math.abs(r.v - (r.hid ? GHOST : 1)) > 1e-6); if (wrong) no('at (' + wrong.at + ') ' + pc(wrong.v) + ' in a hundred of it is left, and before the first shop it stays as it is today: ' + (wrong.hid ? 'the glass of whatever hides him, ' + pc(GHOST) : 'whole')); if (!all.some(r => r.hid)) no('it never stood between him and the camera, so nothing was asked'); }
      else { if (Math.abs(stood.v - CLEAR) > 0.005) no('he stands at (' + stood.at + ') before the front, and ' + pc(stood.v) + ' in a hundred of it is left: it goes clear, to ' + pc(CLEAR)); if (back.a < 0.8) no('from (' + stood.at + ') ' + pc(back.a) + ' in a hundred of the front is seen through it, and it is 80 or more'); most = Math.max(most, 1 - back.a);
        /* the whole time he is before it, but for the quarter of a second it takes; and nowhere else */
        let k = 0; const late = all.find(r => { k = r.at[0] <= EASTMOST ? k + 1 : 0; return k > 18 && r.v > CLEAR + 0.005; }); if (late && Math.abs(stood.v - CLEAR) <= 0.005) no('at (' + late.at + '), before the front, ' + pc(late.v) + ' in a hundred of it is left');
        let e = 0; const early = all.find(r => { e = r.at[0] > EASTMOST + 1 ? e + 1 : 0; return e > 18 && Math.abs(r.v - (r.hid ? GHOST : 1)) > 1e-6; }); if (early) no('at (' + early.at + '), before no front, ' + pc(early.v) + ' in a hundred of it is left, and it is any building again');
        if (c.kind === 'part' && all.some(r => r.hid)) no('it hides him, and it was to hide the front alone'); if (c.kind === 'new' && !home.some(r => Math.abs(r.v - GHOST) < 1e-6)) no('on his way back it is never the glass of whatever hides him, so its coming back was not all asked');
        /* set down there from far off he finds it clear, and back again whole */
        await g.ev(q => __pose(...q), [c.w, x, Y, Q]); const down = await g.ev(() => __frames(2, 1)); if (Math.abs(down[1].v - CLEAR) > 0.005) no('set down before the front from far off, he finds ' + pc(down[1].v) + ' in a hundred of it left'); await g.ev(q => { __pose(...q); __frames(2, 1); }, [c.w, 30, Y, Q]); }
      const odd = await g.ev(() => __whole()); if (end.v !== 1 || odd.length) no('when he has gone on, not all is as it was: ' + (odd.join(', ') || pc(end.v) + ' in a hundred of it is left'));
      /* the camera along the street: what stands at his side is no way across, and is any building */
      if (c.kind === 'new') { await g.ev(q => __pose(...q), [c.w, 9, c.north ? HIGH - 1 - 17 : 17, 3]); const side = (await g.ev(() => __frames(30, 2)))[29]; if (!side.hid) no('the building at his side does not hide him from a camera along the street, so nothing was asked of one'); else if (Math.abs(side.v - GHOST) > 1e-6) no('with the camera along the street ' + pc(side.v) + ' in a hundred of the building at his side is left, and it is glass as whatever hides him, ' + pc(GHOST)); } }
    say.push('S1: past the building across at most ' + pc(most) + ' in a hundred of a new front is lost'); return n + ' walks there and back'; }); };

/* ── S2 ── */
const askLabel = a => { const R = 'S2 · its label and its building: ', C = [];
  for (const [shop, where] of SHOPS) for (const [nm, p, q] of [['of glass', a.ARCHES, a.GLASS], ['of arches', a.GLASS, a.ARCHES]]) C.push(lay('', [a.front(p), across(q, 5, 24, 16), ...(shop ? [awayShop()] : [])], { at: 'on a front ' + nm + ' across the way, ' + where, i: 1, from: [30, 18, 0], legs: [['left', 'px<=12'], ['right', 'px>=30']] }));
  for (const [nm, p] of [['of glass', a.GLASS], ['of arches', a.ARCHES]]) C.push(lay('', [through(p)], { at: 'on a front ' + nm + ' behind a shop he walks into, the camera on its side', i: 0, from: [12, 24, 2], legs: [['down', 'py<=12'], ['up', 'py>=24']] }));
  C.push(lay('', [a.front(a.ARCHES), across(a.GLASS, 5, 24, 16), building(null, { pts: box(5, 24, 24, 25), h: 5, fronts: [] })], { at: 'behind another building that has gone clear too', i: 1, two: true }));
  C.forEach((c, i) => { c.w = i ? 'sf' + i : 'wk'; });
  return page.withPage(a, R, C, false, async g => { const { F, say } = a; await g.ev(inSee); let n = 0, m = 0, worst = 0, most = 0;
    for (const c of C) { const at = R + c.at + ': ', no = s => F.push(at + s);
      if (c.two) { await g.ev(w => { __pose(w, 30, 18, 0); __frames(30, 1); }, c.w); if (!await g.ev(() => __mark())) { no('they are not whole when he is far off, so nothing was asked'); continue; } await g.ev(w => { __pose(w, 14, 18, 0); __frames(40, 1); }, c.w); const r = await g.ev(() => __behind(1, 2));
        if (r.v.some(v => Math.abs(v - CLEAR) > 0.005) || r.label.n < 150 || r.wall.n < 150) no('the two are not both clear with the label behind them, so nothing was asked (' + r.v.map(pc) + ' in a hundred left; ' + r.label.n + ' and ' + r.wall.n + ' points)'); else if (Math.abs(r.label.a - r.wall.a) > 0.02) no('the picture shows ' + pc(r.label.a) + ' in a hundred of the label and ' + pc(r.wall.a) + ' of its building beside it'); continue; }
      await g.ev(q => __pose(...q), [c.w, ...c.from]); await g.ev(i => __frames(30, i), c.i); if (!await g.ev(() => __mark())) { no('it is not whole when he is far off, so nothing was asked'); continue; }
      const all = []; for (const [d, end] of c.legs) all.push(...await walk(g, d, c.i, end, 40)); n += all.length; const last = all[all.length - 1]; if (String(last.at) !== String(c.from.slice(0, 2))) { no('he did not come back: he is at (' + last.at + ')'); continue; }
      if (all.some(r => r.tags.length !== 1)) { no('the building carries ' + all[0].tags.length + ' labels'); continue; }
      const off = all.filter(r => Math.abs(r.tags[0] - r.v) > 0.005); if (off.length) { const r = off.reduce((p, q) => Math.abs(q.tags[0] - q.v) > Math.abs(p.tags[0] - p.v) ? q : p); no('at (' + r.at + ') ' + pc(r.tags[0]) + ' in a hundred of the label is left and ' + pc(r.v) + ' of its building (' + off.length + ' of ' + all.length + ' frames)'); }
      /* and in the picture: on its way too, where the camera has the label before it all the while (behind a shop walked into it has it only once he is well inside). A sliver of it at the picture's edge, under 150 points and half of them under an awning's end, is not read */
      const seen = all.filter(r => r.seen && r.seen.n >= 150), way = seen.filter(r => r.v < 0.995 && Math.abs(r.v - GHOST) > 0.005 && r.v > CLEAR + 0.005), wrong = seen.filter(r => Math.abs(r.seen.a - r.v) > 0.02); m += seen.length; seen.forEach(r => { worst = Math.max(worst, Math.abs(r.seen.a - r.v)); });
      if (wrong.length) no('at (' + wrong[0].at + ') the picture shows ' + pc(wrong[0].seen.a) + ' in a hundred of the label, and ' + pc(wrong[0].v) + ' of its building is left (' + wrong.length + ' of ' + seen.length + ' pictures)');
      const film = seen.filter(r => r.seen.under !== undefined), under = film.reduce((m, r) => Math.max(m, r.seen.under), 0); if (film.length < 2) no('its building was a film with the label in the picture ' + film.length + ' times, so what is under the label was not asked'); else if (under > 0.02) no('the picture shows ' + pc(under) + ' in a hundred of the wall under the label, and it is none while the building is clear: less is seen through the one than through the other'); most = Math.max(most, under);
      if ((c.i && way.length < 4) || !seen.some(r => Math.abs(r.v - CLEAR) < 0.005)) no('the label was in the picture ' + way.length + ' times while its building was on its way' + (seen.some(r => Math.abs(r.v - CLEAR) < 0.005) ? '' : ', and never when it was clear') + ', so too little was asked');
      if (!all.some(r => Math.abs(r.v - CLEAR) < 0.005)) no('its building never goes clear, so the label was not asked to'); const odd = await g.ev(() => __whole()); if (last.v !== 1 || odd.length) no('when he has gone on, not all is as it was: ' + (odd.join(', ') || pc(last.v) + ' in a hundred is left'));
      if (c.i) { await g.ev(w => { __pose(w, 12, 18, 0); __frames(2, 1); }, c.w); const day = await g.ev(() => __dusk(1, 12)), t = await g.ev(() => __dusk(1, 22)); if (day.tint === t.tint || t.v === 1) no('night did not come while its building was clear, so its light was not asked'); else if (t.label.some(q => q !== t.tint)) no('at night, clear, it has the light of another hour (' + t.label + ', and it is ' + t.tint + ')'); } }
    say.push('S2: ' + m + ' pictures of the label, at most ' + (100 * worst).toFixed(1) + ' in a hundred from its building, and at most ' + (100 * most).toFixed(1) + ' of the wall under it'); return C.length + ' labels through ' + n + ' frames'; }); };

/* ── S3 ── */
/* in the page: every line of words a box shows, as it is laid on the screen, and whether anything of it is cut off or stands past the screen's edge; `name`, the lines the name stands on */
function inNarrow() { window.__fits = (id, name) => { const e = document.getElementById(id), box = e.getBoundingClientRect(), s = getComputedStyle(e), text = e.textContent, lines = r => { const o = []; for (const q of r.getClientRects()) if (q.width > 0 && !o.some(p => Math.abs(p.top - q.top) < 3)) o.push(q); return o; };
    const all = document.createRange(); all.selectNodeContents(e); const W = [...all.getClientRects()], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), on = []; for (let t; (t = w.nextNode());) { const i = t.data.indexOf(name); if (i < 0) continue; const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + name.length); on.push(lines(r).length); }
    return { text, on, lines: lines(all).length, screen: [innerWidth, innerHeight], box: [box.left, box.top, box.right, box.bottom], words: [Math.min(...W.map(q => q.left)), Math.min(...W.map(q => q.top)), Math.max(...W.map(q => q.right)), Math.max(...W.map(q => q.bottom))], cut: e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1, shown: s.visibility === 'visible' && s.display !== 'none' && +s.opacity > 0.95 }; }; }
const NARROW = [320, 568], LONG = ['W'.repeat(19), 'QUIEROMASNOMBRESLAR', 'M'.repeat(19)];   /* the narrowest phone the project's checks open (lines.js, learn.js); the longest names there may be, two of them of the widest letters */
const askNarrow = a => { const R = 'S3 · the line on the narrowest phone: ', C = LONG.flatMap(name => [['with glass', a.GLASS], ['with arches', a.ARCHES]].map(([nm, p]) => ({ name, at: nm + ', named ' + name, o: a.front(Object.assign(clone(p), { name })) }))); C.forEach((c, i) => { c.w = i ? 'sf' + i : 'wk'; });
  return page.withPage(a, R, C, false, async g => { const { F, say, WORDS } = a, L = []; await g.pp.setViewportSize({ width: NARROW[0], height: NARROW[1] }); await g.ev(inNarrow);
    for (const l of ['en', 'es']) { await g.ev(l => document.getElementById(l === 'es' ? 'optEs' : 'optEn').click(), l);
      for (const c of C) { const at = R + c.at + ', in ' + l + ': ', name = c.name[0] + c.name.slice(1).toLowerCase(), want = WORDS.say[l].replace('{name}', name); if (!await g.stand(c.w, 12, 17)) { F.push(at + 'he could not be put before it, so nothing was asked'); continue; }
        await g.down('up'); const r = await g.live(4000, 'said', 0); await g.up('up'); if (!r.done) { F.push(at + 'the key held for 4 s, nothing is said'); continue; }
        try { await g.pp.waitForFunction(() => +getComputedStyle(document.getElementById('toast')).opacity > 0.95, null, { timeout: 10000, polling: 50 }); } catch (e) { F.push(at + 'the message box is not seen in 10 s'); continue; }
        /* the message box, and the record of the last lines at the side */
        for (const [id, what] of [['toast', 'the message box'], ['ticker', 'the record at the side']]) { const q = await g.ev(q => __fits(...q), [id, name]), no = m => F.push(at + what + ' ' + m), f = v => v.map(n => Math.round(n)); if (q.screen[0] !== NARROW[0]) { no('is on a screen ' + q.screen[0] + ' wide, so nothing was asked'); continue; } if (!q.shown) { no('does not show it'); continue; }
          if (id === 'toast' ? q.text !== want : !q.text.includes(want)) { no('says ' + JSON.stringify(q.text) + ', and it is ' + JSON.stringify(want)); continue; }
          if (q.box[0] < 0 || q.box[1] < 0 || q.box[2] > q.screen[0] || q.box[3] > q.screen[1]) no('runs off the screen: it is ' + f(q.box) + ' on one of ' + q.screen.join(' by ')); if (q.cut || q.words[0] < q.box[0] - 0.5 || q.words[1] < q.box[1] - 0.5 || q.words[2] > q.box[2] + 0.5 || q.words[3] > q.box[3] + 0.5) no('does not hold its words: they are ' + f(q.words) + ' and it is ' + f(q.box)); if (!q.on.length || q.on.some(n => n !== 1)) no('breaks the name in ' + q.on + ' pieces');
          if (id === 'toast') L.push(q.lines + ' lines, ' + Math.round(q.box[2] - q.box[0]) + ' wide'); } await g.hush(c.at); } }
    say.push('S3: at ' + NARROW[0] + ' wide the message box is at the most ' + L.sort((p, q) => parseInt(q.split(', ')[1]) - parseInt(p.split(', ')[1]))[0]); return 2 * C.length + ' lines read on the screen'; }); };

module.exports = { askAcross, askLabel, askNarrow };

/* PLANTED in engine3d.js, each alone in a copy outside the repository, each red in its own sentence.
   S1: the early return left in, so a world with no shop walked into is never asked; the new fronts not asked; only what hides him cleared, and not what stands before the front alone; the
   building across cleared before the first shop too; the way the camera looks not asked; a front's own building taken for one across; whoever is set down there not told from one who
   walks; all of it at once; the first front of a place alone asked; every front taken to look the way the first of them does.
   S2: the label laid over its building when it is one film, so the wall is coloured under it; t3WalkClear handling the label too; nobody seeing to it; the label at the glass of any building whatever its own is; a frame late; never whole again; writing no depth, so the wall is
   coloured under it; laid before the film, so it shows through another building that is clear; the light of another hour; t3Reveal with a hand on it too, which traps the see-through copy.
   Green from the first, for the engine did it: the first shop's walks, a camera along the street, and the front's own building come round. Only the plants turn them red.
   Not asked: a building on its side (north and south are; the four sides are F1's and L1's), the drone, and whoever asks for less motion, who go by the lines a shop walked into goes by.
   S3, green from the first, for the game's own message box did it: a name of 40 letters (the rules refuse it, and let by there it runs out of its box, and out of the record at the side);
   the box kept on one line; a box that breaks a word anywhere; a box wider than the screen; no record. */
