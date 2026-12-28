/* A PAGE OF ITS OWN ON THE MAP — the check (engine/engine.js, grep "A PAGE OF ITS OWN ON THE MAP"), called by
   test/lib/mapseam.js (so by test/engine.smoke.js, in its part `map`) against whichever shell it is pointed at, and runnable
   alone, so a fault can be planted against it without the rest:
     node test/lib/mappage.js --index <path to an index.html>

   Everything it stands on is invented, on pages of its own, never in any pack's content: "pgw", a place 200 tiles wide and 60
   down with five buildings from outlines; "pgr", a room inside it; small rooms that are given the bad declarations; a door
   between the plan's first street and pgw, and one between pgw and pgr, set by coordinate (PORTALSAT) once the page is up;
   one person with something to read in the street, in pgw and in pgr; and two labels, one of pgw's and one that names no
   world. The four settings of the map (mapseam's MAPSET) are the check's own on every page (test/lib/setaside.js).

   1 · THE STREET'S MAP IS THE MAP IT WAS. Two pages, one with PLANPAGE for pgw and one without, everything else the same:
       standing in every world but pgw, at the start and with everything built, in each language, the plan is the same
       pixel for pixel, the whole canvas, though pgw's page is drawn in between; and the canvas's own style is the same,
       whatever the shell itself wrote there: nothing, or either word for its image-rendering.
   2 · STANDING IN IT, THE MAP IS THAT PLACE ALONE: one panel, pgw at 0,0, the canvas its shape and the line under it; the
       world's own drawing called for it and for no other world; no word on it but its own label and the line under the plan;
       and the pack's list of panels as it was. In the room inside it the map is the ordinary plan again, the ◉ on the
       street's door to pgw.
   3 · THE SIZE ON THE SCREEN, at 390 px and at 1280 px wide: the ◉'s violet reaches as far as it does on a plan 38 tiles wide
       shown as wide as the page is (measured on the street by the same page, tile for tile), within 15 in the hundred; a mark, a
       label, the words of the line under the plan and the strip they stand on are the size they are there, within a tenth, and
       that line is written in the middle; and it stays so at the highest zoom. So are where he is going, its disc and its
       flag, and the ring he is on a marked door: how wide and how high their colour is.
   3b · WHOLE AT THE PAPER'S EDGE: at a door on each edge of the page and in two of its corners, the whole page shown and at
       zoom 4, the ◉, his ring, where he is going with its flag, and a mark are each all on the paper: as much of the colour as
       in the middle of the page. A click on that disc and on its flag clears it, and a mark is reached from where it is drawn.
   4 · ZOOM ON THE PAGE ONLY: with zoom 4 on pgw and no PLANZOOM, no button on the street, two on the page stepping through
       1, 1.5, 2.25, 3.375 and 4 and no further, none once the page is left, and the page as near as it was left when he is
       back; a tap on a mark at the nearest zoom chooses it, and the finger reaches as far as on an ordinary plan. With
       PLANZOOM and a page that says no zoom: buttons on the street, none on the page, and the street's zoom kept.
   5 · A DESTINATION CARRIED ACROSS: a person of the street chosen on the street is drawn on the page at the door out, one of
       the page chosen there is drawn on the street at the door in, and on the page again where he stands; the place itself,
       chosen by its door on the street, is on the page the person waiting there, and the bearing and arriving read the same
       spot. A click by the mouse on the disc clears each one. From a place no door leads out of, it is not drawn. And so with
       "Somewhere to go", pressed: somebody of the street and somebody of the room inside pgw, picked on the page, are drawn on
       the street where the street puts them; somebody of the page and somebody of the street, picked on the street, on the page.
       Where the shell shows the ordinary plan in a window of its own and not on #mapcv, the click there is made on the paper
       (mapPick) instead of the screen, and the check says so.
   6 · A SPOT A PACK WROTE DOWN (MAPDOT) for a place no door leads to stands, on the page, at the door toward the street.
   7 · THE DRAWING MAY START FROM THE ENGINE'S: a drawing that only calls m.directory() draws, to the pixel, what the directory
       look draws there; it leaves the drawing's own style as it was; called after the drawing is over it draws nothing; and
       m.mark is 200/38 on the page and 1 on the street's panel.
   8 · CLOSED: a PLANPAGE that is no object of worlds; a name that is no world, "__proto__", "constructor" and "toString"
       among them; a page that is no {} or {zoom}; a zoom that is no number from 1.5 to 6: each told once, in red, kind
       "plan"; none makes a page, and standing in a place named badly the map is the one it is with no PLANPAGE, pixel for
       pixel, with no button.

   PLANTED, 2026-12-22. Red first on the engine as it was at c38958e ("standing in the place PLANPAGE names, the map is the one it
   is with no PLANPAGE", and 31 more), then green; then each fault alone in a copy outside the repository, with the first red
   line it printed:
   · the page set below the streets instead of alone: "at 390 px, standing in pgw the map draws [st, ex, pgw], and it is pgw
     alone at 0,0";
   · what keeps its size not scaled (planView.u 1): "the page's canvas is 2000×618 px of the plan, and it is 2000 by 600 and a
     line under it of 95", with 13 more, the ◉'s, a mark's, a label's and the line's sizes at both widths among them;
   · the buttons left when the page is: "once pgw's page is left the zoom buttons are still there";
   · the finger reaching three tiles of the page: "a tap 14 tiles from a mark, less than a fingertip on the screen, chose null";
   · a destination kept at the spot it was chosen at: "a person of the street, seen from pgw's page, is drawn at 28,14, and it
     is at 100,58";
   · a name every object has taken for a world (`in` for own-property): "PLANPAGE's name "__proto__" was told 0 time(s)";
   · a zoom of 9 let through: "PLANPAGE's {zoom:9} was told 0 time(s) at boot, and it is told once, in red";
   · the smoothing left on the street's canvas: "with a page left, the plan's canvas has style "image-rendering: auto;"";
   · m.directory() still drawing once the drawing is over: "m.directory() called after the drawing was over drew on the map";
   · m.directory() letting its style out: "left the drawing's style #e0b45c,0.8999999761581421, and it was #123456,7";
   · m.mark always 1: "m.mark on a page 200 tiles wide is 1, and it is 5.2631578947368425";
   · a label naming no world written on the page: "pgw's page is written with … "NO WORLD NAMED", which is not its own";
   · a written-down spot put on the page at the street's numbers: "from a page with no way out, a person of the street is
     {"to":[22,10], …}, and he is not drawn, and stays chosen";
   · a place chosen by its door left at the street's numbers inside it: "the bearing says {"mode":"go","tx":2,"ty":1}, and it
     is toward the person waiting there at 160,30";
   · the line under the page written from its middle on: "is not written in its middle (it runs on from there)";
   · PLANZOOM taken on a page that says no zoom: "a page that says no zoom has zoom buttons, PLANZOOM's".
   PLANTED AGAIN, the same day, for what a second reading asked. Red first on the engine as it was at c3dd4ea, 42 red; then each
   fault alone, in the same way:
   · what is at the paper's edge not held inside it: "on pgw's page at its east edge (199,30), the ◉ is cut: 57 in the hundred of
     what it is in the middle of the page", and the ring 65, and where he is going 63;
   · the flag always to the right: "at its east edge (199,30), where he is going, its disc and flag is cut: 19.6 px wide and 26.0
     high, and in the middle of the page 22.2 and 26.0";
   · the ring and what stands in it held apart: "the ring he is on a marked door is cut: 94 in the hundred";
   · the finger reading a mark at its tile and not where it is drawn: "a tap a fingertip from where the mark at its east edge is
     drawn chose null";
   · a tap looking for the flag on the right: "a click on the flag of where he is going does not clear it";
   · the shell's own image-rendering wiped: "a shell that writes image-rendering "crisp-edges" on its map canvas has "" there on
     the street's map";
   · a random pick that forgets the page it was made on: "somebody of the street, chosen by "Somewhere to go" and carried across,
     is drawn at 100,58, and it is at 28,14";
   · where he is going at half size on a page: "its disc and flag, is 5.9 px of an ordinary plan wide on a page 200 tiles wide,
     and on the street 20.0";
   · the ring at a quarter of its size on a page: "the ring he is on a marked door, is 8.4 px of an ordinary plan wide on a page
     200 tiles wide, and on the street 20.0".
*/
'use strict';
const path = require('path'), fs = require('fs');
const SA = require('./setaside.js');

/* the bad declarations, each on a room of its own: [the value, what the engine says of it] */
const BAD = [['{zoom:9}', /zoom is 9,/], ['{zoom:1}', /zoom is 1,/], ['{zoom:"3"}', /zoom is "3",/], ['{zoom:null}', /zoom is null,/], ['{zoom:undefined}', /zoom is undefined,/],
  ['{zoom:NaN}', /zoom is NaN,/], ['{zoom:true}', /zoom is true,/], ['true', / is true,/], ['[]', / is \[\],/], ['{Zoom:3}', / is \{"Zoom":3\},/], ['null', / is null,/]];
const NOWORLD = ['no-such-world', '__proto__', 'constructor', 'toString', 'hasOwnProperty'];

/* AHEAD OF THE ENGINE, once the pack's own files have run: the invented places, their buildings, their people's names, and the
   kind of mark their people carry */
function places(n) {
  const W = 200, H = 60, rows = [];
  for (let y = 0; y < H; y++) rows.push(y === 0 || y === H - 1 ? '#'.repeat(W) : '#' + '.'.repeat(W - 2) + '#');
  WORLD_DEFS.pgw = rows;
  const room = () => ['#'.repeat(8), ...Array.from({ length: 5 }, () => '#......#'), '#'.repeat(8)];
  WORLD_DEFS.pgr = room();
  for (let i = 0; i < n; i++) WORLD_DEFS['pgb' + i] = room();
  const box = (x, y, w, h, tall, wall, cap) => ({ pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], wall, cap, h: tall });
  const O = { pgw: [box(10, 8, 50, 12, 4, '#9C5A3C', '#E8C9A0'), box(80, 8, 40, 16, 5, '#5E7FA3', '#BFD0E0'), box(140, 8, 50, 12, 4, '#7A6A8C', '#D8CDE6'),
    box(10, 38, 70, 14, 4, '#6E8B5A', '#DCE6C9'), box(110, 38, 80, 14, 6, '#A8743C', '#F0DDB8')] };
  if (typeof OUTLINES === 'undefined') window.OUTLINES = O; else Object.assign(OUTLINES, O);
  if (typeof MAPMARK === 'undefined') window.MAPMARK = ['read']; else if (!MAPMARK.includes('read')) MAPMARK.push('read');
  ['pga', 'pgb', 'pgc'].forEach((k, i) => Object.keys(NPCN).forEach(L => { NPCN[L][k] = 'Planted ' + 'ABC'[i]; }));
  if (typeof NPCLOOK !== 'undefined') ['pga', 'pgb', 'pgc'].forEach(k => { NPCLOOK[k] = NPCLOOK[Object.keys(NPCLOOK)[0]]; });
}

/* IN THE PAGE, once it is up: the doors by coordinate, the people, the labels and the places' names; what it stood where */
function stand() {
  const st = planPanels()[0].world, w = WORLDS[st], far = arrivals().filter(a => a.world === st), free = (x, y) => w.rows0[y] && w.rows0[y][x] === '.' && w.grid[y][x] === '.' && !far.some(a => a.x === x && a.y === y);
  const spots = []; for (let y = 1; y < w.H - 1; y++) for (let x = 1; x < w.W - 1; x++) if (free(x, y)) spots.push([x, y]);
  const door = spots[0], person = spots.slice().sort((a, b) => Math.hypot(b[0] - door[0], b[1] - door[1]) - Math.hypot(a[0] - door[0], a[1] - door[1]))[0];
  const link = (f, x, y, to, tx, ty) => { (PORTALSAT[f] = PORTALSAT[f] || {})[x + ',' + y] = { to, x: tx, y: ty, dir: 'down' }; };
  link(st, door[0], door[1], 'pgw', 100, 57); link('pgw', 100, 58, st, door[0], door[1]);
  link('pgw', 30, 30, 'pgr', 3, 3); link('pgr', 3, 5, 'pgw', 30, 31);
  const put = (id, npc, x, y) => { WORLDS[id].npcs = (WORLDS[id].npcs || []).concat([{ npc, x, y, fx: x, fy: y, doc: 'planted', q: [], dir: 'down' }]); };
  put(st, 'pga', person[0], person[1]); put('pgw', 'pgb', 160, 30); put('pgr', 'pgc', 5, 2);
  Object.keys(UI).forEach(L => { if (UI[L].locs) Object.assign(UI[L].locs, { pgw: 'Planted place', pgr: 'Planted room' }); });
  if (typeof TOWNLBL !== 'undefined' && Array.isArray(TOWNLBL)) TOWNLBL.push({ world: 'pgw', x: 100, y: 34, s: 10, c: '#3A2F17', en: 'PLANTED LABEL', es: 'PLANTED LABEL' }, { x: 2, y: 2, s: 10, en: 'NO WORLD NAMED', es: 'NO WORLD NAMED' });
  const o = planPanels()[0], onSheet = q => [q[0] + o.ox, q[1] + o.oy];   /* a panel need not begin at the sheet's corner */
  window.__pg = { st, door, person, doorAt: onSheet(door), personAt: onSheet(person), calls: [], labels: typeof TOWNLBL !== 'undefined' && Array.isArray(TOWNLBL) };
  window.__go = (id, x, y) => { world = id; px = fx = x; py = fy = y; openMap(); };
  return window.__pg;
}

/* IN THE PAGE: the map as it is drawn now, read as the player sees it: the ◉'s violet, how far it reaches from its own middle,
   on the screen; every word and every mark written on the plan, its size on the screen; the panels; the buttons; the strip */
function look() {
  const cv = document.getElementById('mapcv'), g = cv.getContext('2d'), texts = [], marks = [], real = drawMark;
  g.fillText = function (t, x, y) { const T = this.getTransform(); texts.push({ t, px: parseFloat((this.font.match(/([\d.]+)px/) || [])[1]) * T.a, x: T.a * x + T.e, y: T.d * y + T.f, mid: this.textAlign === 'center' ? (T.a * x + T.e) / cv.width : null }); return CanvasRenderingContext2D.prototype.fillText.call(this, t, x, y); };
  drawMark = function (gg, cx, cy, k, r) { if (gg.canvas === cv) { const T = gg.getTransform(); marks.push({ k, r: r * T.a, x: T.a * cx + T.e, y: T.d * cy + T.f }); } return real(gg, cx, cy, k, r); };
  try { drawTown(); } finally { delete g.fillText; drawMark = real; }
  const box = cv.getBoundingClientRect(), css = Math.min(box.width / cv.width, box.height / cv.height), V = planView, dot = planHere(), PWT = Math.max(...planPanels().map(q => q.ox + WORLDS[q.world].W));
  const page = typeof planPageNow === 'function' ? !!planPageNow() : planPanels()[0].world === 'pgw';
  const at = (gx, gy) => [V.k * (V.tx + V.z * (gx * 10 + 5)), V.k * (PLANTOP + V.ty + V.z * (gy * 10 + 5))];
  /* one px of an ordinary plan, in the canvas's own px, and all there is of a colour on the canvas: how much of it, in those px
     squared, and the box it fills, in those px, from the canvas's corner */
  const one = cv.width / ((page ? 38 : PWT) * 10);
  const all = (c, tol) => { const d = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) { const i = (y * cv.width + x) * 4;
      if (Math.abs(d[i] - c[0]) < tol && Math.abs(d[i + 1] - c[1]) < tol && Math.abs(d[i + 2] - c[2]) < tol) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    return n ? { n: n / one / one, w: (x1 - x0 + 1) / one, h: (y1 - y0 + 1) / one, box: [x0, y0, x1 + 1, y1 + 1] } : { n: 0, w: 0, h: 0 }; };
  const near = (c, tol) => (gx, gy, R) => { const [x0, y0] = at(gx, gy), X = Math.max(0, Math.floor(x0 - R)), Y = Math.max(0, Math.floor(y0 - R)), W = Math.min(cv.width - X, Math.ceil(2 * R)), H = Math.min(cv.height - Y, Math.ceil(2 * R));
    if (W < 1 || H < 1) return null;
    const d = g.getImageData(X, Y, W, H).data; let far = null, n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4;
      if (Math.abs(d[i] - c[0]) < tol && Math.abs(d[i + 1] - c[1]) < tol && Math.abs(d[i + 2] - c[2]) < tol) { n++; const q = Math.hypot(X + x + 0.5 - x0, Y + y + 0.5 - y0); if (q <= R) far = Math.max(far || 0, q); } }
    return { far, n }; };
  /* what one px of an ordinary plan is on the screen: the plan's own, or, on a page, a plan 38 tiles wide shown as wide */
  const unit = cv.width * css / ((page ? 38 : PWT) * 10), reach = 13 * cv.width / ((page ? 38 : PWT) * 10);
  const v = dot ? near([122, 63, 224], 28)(dot[0], dot[1], reach) : null;
  const to = typeof destXY === 'function' ? destXY() : null, b = to ? near([85, 174, 242], 20)(to[0], to[1], reach * 1.2) : null;
  const btn = ['mapZoomOut', 'mapZoomIn'].map(id => { const e = document.getElementById(id); return !!(e && e.getClientRects().length); });
  return { shown: box.width > 0 && box.height > 0, one, you: all([122, 63, 224], 28), going: all([85, 174, 242], 20), left: box.left + (box.width - cv.width * css) / 2, top: box.top + (box.height - cv.height * css) / 2,
    far: v && v.far !== null ? v.far / one : null, panels: planPanels(), w: cv.width, h: cv.height, k: V.k, z: V.z, css, unit, ring: v && v.far !== null ? v.far * css : null, dot, to, blue: b ? b.n : 0,
    dest: to ? (([x, y]) => ({ x: box.left + (box.width - cv.width * css) / 2 + x * css, y: box.top + (box.height - cv.height * css) / 2 + y * css }))(at(to[0], to[1])) : null,
    texts: texts.map(q => ({ t: q.t, px: q.px * css, mid: q.mid })), marks: marks.map(m => ({ k: m.k, r: m.r * css, x: m.x, y: m.y, R: m.r })), btn, style: cv.getAttribute('style') || '', note: document.getElementById('mapNote').textContent,
    mapDest: mapDest && { ...mapDest }, aim: mapDest ? destAim() : null, strip: (cv.height / V.k - PLANTOP - Math.max(...planPanels().map(q => q.oy + WORLDS[q.world].H)) * 10) * V.k * css };
}

module.exports = async function mapPageCheck({ browser, file, root, boot, rafs, MAPSET, drawEvery }) {
  const F = [], said = [], SRC = fs.readFileSync(path.join(root, 'engine', 'engine.js'), 'utf8');
  const open = async (ctx, errs, where, decl, rooms = 1) => {
    await SA.own(ctx, MAPSET, new Function('', decl));
    const p = await ctx.newPage(), log = { done: [], bad: [] }; p.setDefaultTimeout(15000);
    p.on('pageerror', e => errs.push(String(e.message).split('\n')[0]));
    const next = r => { const u = r.request().url(); if (!u.startsWith('file://')) return r.abort();
      return /\/engine\/engine\.js$/.test(u.split(/[?#]/)[0]) ? r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: '(' + places.toString() + ')(' + rooms + ');\n' + SRC }) : r.continue(); };
    await p.route('**', SA.route(root, MAPSET, next, log));
    await p.goto('file://' + file); await boot(p);
    log.bad.forEach(m => F.push(where + ': ' + m)); (await SA.held(p, MAPSET, where)).forEach(m => F.push(m));
    await p.click('.classes button[data-c="architect"]'); await p.click('#begin');
    await p.waitForFunction(() => !document.getElementById('world').hidden, null, { timeout: 5000 }); await rafs(p);
    return p; };
  const told = p => p.evaluate(() => mqLog.filter(e => e.kind === 'plan').map(e => ({ msg: e.msg, n: e.n, crit: e.crit })));
  const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 };
  /* the planted drawing: a cream ground, and what it was handed kept */
  const DRAW = 'window.PLANDRAW={pgw:function(g,m){window.__m=m;(window.__pg?window.__pg.calls:[]).push(m.world);m.directory&&m.directory();}};';
  let ctx = await browser.newContext(phone), errs = [];
  try {
    /* ---- 1 · the street's map with and without a page ---- */
    const where = 'the page with a page of its own on the map', p = await open(ctx, errs, where, 'window.PLANPAGE={pgw:{zoom:4}};' + DRAW);
    const c2 = await browser.newContext(phone);
    let S;
    try {
      const q = await open(c2, errs, 'the page with no PLANPAGE', DRAW);
      S = await p.evaluate(stand); await q.evaluate(stand);
      const t = await told(p); if (t.length) F.push('a good PLANPAGE was told at boot: ' + t[0].msg);
      const a = await p.evaluate(drawEvery, null), b = await q.evaluate(drawEvery, a.snap);
      if (!a.twice || !b.twice) F.push('the plan is not drawn the same twice in a row, so the street\'s map with and without a page could not be held');
      const mine = Object.keys(a.pics).filter(k => k.startsWith('standing in pgw ')), keys = Object.keys(a.pics).filter(k => !mine.includes(k));
      const same = (x, y) => y && x.W === y.W && x.H === y.H && x.rows.join() === y.rows.join();
      const off = keys.filter(k => !same(a.pics[k], b.pics[k]));
      if (off.length) F.push('a page of its own changes the map elsewhere: ' + off.length + ' of ' + keys.length + ' plans drawn standing outside it differ from the same with no PLANPAGE, the first ' + off[0]);
      const eq = mine.filter(k => same(a.pics[k], b.pics[k]));
      if (eq.length) F.push('standing in the place PLANPAGE names, the map is the one it is with no PLANPAGE: ' + eq[0]);
      const said1 = t => t.replace(/\s*([:;])\s*/g, '$1').replace(/;$/, '');   /* the browser writes a style it changed out again with its own spaces */
      if (said1(a.style) !== said1(b.style)) F.push('with a page left, the plan\'s canvas has style "' + a.style + '", and with no PLANPAGE "' + b.style + '"');
      /* whatever the shell wrote on its canvas: kept on the street, put back once a page is left, and never touched with no page */
      const words = async (pp, st, page) => pp.evaluate(([st, page]) => { const cv = document.getElementById('mapcv'), keep = cv.style.imageRendering, o = [];
        for (const w of ['crisp-edges', 'pixelated', '']) { cv.style.imageRendering = w; __go(st, 3, 3); drawTown(); const before = cv.style.imageRendering; let on = null; if (page) { __go('pgw', 100, 30); drawTown(); on = cv.style.imageRendering; __go(st, 3, 3); drawTown(); } o.push([w, before, on, cv.style.imageRendering]); }
        cv.style.imageRendering = keep; document.getElementById('mapov').hidden = true; return o; }, [st, page]);
      for (const [pp, page] of [[p, true], [q, false]]) for (const [w, before, on, after] of await words(pp, S.st, page)) {
        if (before !== w || after !== w) F.push('a shell that writes image-rendering "' + w + '" on its map canvas has "' + (before !== w ? before : after) + '" there on the street\'s map' + (before !== w ? '' : ' once a page is left') + (page ? '' : ', with no PLANPAGE'));
        if (page && on !== 'auto') F.push('over a shell\'s own image-rendering "' + w + '" pgw\'s page is shown with "' + on + '", and a page is shown smoothed'); }
      if (a.zoomBtn && await p.evaluate(() => !!document.getElementById('mapZoomIn').getClientRects().length)) F.push('a page\'s zoom put buttons on the street\'s map');
      if (!off.length) said.push(keys.length + ' plans drawn standing outside a page of its own, each the same pixel for pixel as with no PLANPAGE');
    } finally { await c2.close(); }
    const see = async (id, x, y) => { await p.evaluate(([id, x, y]) => { __pg.calls.length = 0; __go(id, x, y); }, [id, x, y]); await rafs(p); return p.evaluate(look); };
    const none = () => p.evaluate(() => { mapDest = null; drawTown(); });
    const mid = await p.evaluate(st => { const w = WORLDS[st]; for (let r = 0; r < 40; r++) for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (Math.abs(x - (w.W >> 1)) + Math.abs(y - (w.H >> 1)) === r && w.grid[y][x] === '.' && planMarks().every(m => Math.hypot(m.gx - x, m.gy - y) > 3)) return [x, y]; return [w.W >> 1, w.H >> 1]; }, S.st);
    const size = async at => {
      /* ---- 2 · the page alone, and 3 · the sizes ---- */
      const st = await see(S.st, mid[0], mid[1]), pg = await see('pgw', 100, 30);
      const calls = await p.evaluate(() => __pg.calls.slice());
      if (JSON.stringify(pg.panels) !== '[{"world":"pgw","ox":0,"oy":0}]') { F.push('at ' + at + ', standing in pgw the map draws ' + JSON.stringify(pg.panels) + ', and it is pgw alone at 0,0'); return null; }
      if (pg.w / pg.k !== 2000 || Math.abs(pg.h / pg.k - 600 - 18 * 200 / 38) > 1) F.push('at ' + at + ', the page\'s canvas is ' + pg.w / pg.k + '×' + pg.h / pg.k + ' px of the plan, and it is 2000 by 600 and a line under it of ' + (18 * 200 / 38).toFixed(0));
      if (!calls.length || calls.some(c => c !== 'pgw')) F.push('at ' + at + ', on pgw\'s page the world\'s own drawing was called for ' + (calls.join(', ') || 'nobody') + ', and it is called for pgw');
      const words = pg.texts.filter(t => t.t !== 'PLANTED LABEL' && !/◉/.test(t.t)).map(t => t.t);
      if (words.length) F.push('at ' + at + ', pgw\'s page is written with ' + words.map(w => '"' + w + '"').join(', ') + ', which is not its own');
      if (st.ring === null || pg.ring === null) F.push('at ' + at + ', the ◉ was not found on the ' + (st.ring === null ? 'street' : 'page') + ', so its size was not asked — that is not a pass');
      const hold = (what, got, want, by = 0.1) => { if (!(Math.abs(got - want) <= want * by)) F.push('at ' + at + ', ' + what + ' is ' + (got || 0).toFixed(1) + ' px on the screen on a page 200 tiles wide, and on a plan 38 tiles wide it is ' + want.toFixed(1)); };
      /* the street's canvas is a px a px of the plan, so the round edge of its ◉ is read up to half a px short of 4 */
      if (st.far && pg.far) hold('the ◉\'s reach', pg.ring, st.far * pg.unit, 0.15);
      /* where he is going, its disc and flag, on the person of each plan; and the ring he is, standing on that person's own tile */
      /* (the street's canvas is a px a px, so the flag's point and each round edge there are read up to a px short) */
      const like = (what, a, b) => [['w', 'wide'], ['h', 'high']].forEach(([k, n]) => { if (!(b[k] > 0) || !(Math.abs(a[k] - b[k]) <= b[k] * 0.15)) F.push('at ' + at + ', ' + what + ' is ' + a[k].toFixed(1) + ' px of an ordinary plan ' + n + ' on a page 200 tiles wide, and on the street ' + b[k].toFixed(1)); });
      const go = async (id, x, y, px, py) => { await see(id, px, py); await p.evaluate(([x, y]) => { mapDest = null; mapPick(x + 0.5, y + 0.5); }, [x, y]); const L = await p.evaluate(look); await none(); return L; };
      const from = [mid[0], mid[1]], gS = await go(S.st, S.personAt[0], S.personAt[1], ...from), gP = await go('pgw', 160, 30, 100, 30);
      like('where he is going, its disc and flag,', gP.going, gS.going);
      like('the ring he is on a marked door,', (await see('pgw', 160, 30)).you, (await see(S.st, S.person[0], S.person[1])).you);
      const L0 = pg.texts.find(t => /◉/.test(t.t)); if (L0 && !(Math.abs(L0.mid - 0.5) < 0.002)) F.push('at ' + at + ', the line under pgw\'s page is not written in its middle (' + (L0.mid === null ? 'it runs on from there' : 'it stands at ' + L0.mid.toFixed(2)) + ')');
      const lab = pg.texts.find(t => t.t === 'PLANTED LABEL'), cap = pg.texts.find(t => /◉/.test(t.t)), mk = pg.marks[0];
      if (S.labels) hold('a label', lab ? lab.px : 0, 10 * pg.unit); hold('the line under the plan', cap ? cap.px : 0, 9 * pg.unit); hold('the strip it stands on', pg.strip, 18 * pg.unit); hold('a mark', mk ? mk.r : 0, 5.6 * pg.unit);
      return { st, pg }; };
    const s390 = await size('390 px');
    if (s390) {
      const { st, pg } = s390;
      if (st.btn[0] || st.btn[1]) F.push('with zoom on pgw\'s page alone, the street\'s map has zoom buttons');
      if (!pg.btn[0] || !pg.btn[1]) F.push('pgw\'s page says zoom 4 and shows no zoom buttons');
      const room = await see('pgr', 4, 3);
      if (room.panels.some(q => q.world === 'pgw') || !room.panels.some(q => q.world === S.st)) F.push('in the room inside pgw the map draws ' + JSON.stringify(room.panels) + ', and it is the ordinary plan');
      if (JSON.stringify(room.dot) !== JSON.stringify(S.doorAt)) F.push('in the room inside pgw the ◉ stands at ' + room.dot + ' on the street\'s map, and pgw\'s door is at ' + S.doorAt);
      if (room.btn[0] || room.btn[1]) F.push('once pgw\'s page is left the zoom buttons are still there');
      /* ---- 4 · zoom on the page only ---- */
      if (pg.btn[0] && pg.btn[1]) {
        await see('pgw', 100, 30); const zs = [];
        for (let i = 0; i < 5; i++) { await p.click('#mapZoomIn', { force: true }); zs.push(await p.evaluate(() => planView.z)); }
        if (zs.join() !== '1.5,2.25,3.375,4,4') F.push('zoom in pressed five times on pgw\'s page went ' + zs.join(' → ') + ', and it is 1.5 → 2.25 → 3.375 → 4 → 4');
        const near = await see('pgw', 155, 30);
        if (near.z !== 4) F.push('pgw\'s page left at zoom 4 opened at ' + near.z);
        if (near.ring === null || Math.abs(near.ring - pg.ring) > 1) F.push('on pgw\'s page the ◉ reaches ' + (near.ring || 0).toFixed(1) + ' px on the screen at zoom 4 and ' + pg.ring.toFixed(1) + ' at zoom 1');
        const m = await p.evaluate(() => { const V = planView, cv = document.getElementById('mapcv'), r = cv.getBoundingClientRect(), k = Math.min(r.width / cv.width, r.height / cv.height);
          return { x: r.left + (r.width - cv.width * k) / 2 + V.k * (V.tx + V.z * 1605) * k, y: r.top + (r.height - cv.height * k) / 2 + V.k * (V.ty + V.z * 305) * k }; });
        await p.mouse.click(m.x, m.y); const got = await p.evaluate(() => mapDest && mapDest.who);
        if (got !== 'pgb') F.push('at zoom 4 on pgw\'s page a tap on the mark drawn at 160,30 chose ' + got);
        await none();
        const street = await see(S.st, mid[0], mid[1]); if (street.z !== 1) F.push('pgw\'s zoom was carried onto the street\'s map, at ' + street.z);
        if (street.btn[0] || street.btn[1]) F.push('back on the street the page\'s zoom buttons are still there');
        await see('pgw', 100, 30); for (let i = 0; i < 5; i++) await p.click('#mapZoomOut', { force: true });
        if (await p.evaluate(() => planView.z) !== 1) F.push('zoom out on pgw\'s page did not come back to the whole of it');
      }
      /* the finger's reach on the page, at the whole plan: three tiles of an ordinary plan, which are 3 × 200/38 of this one */
      const tap = (x, y) => p.evaluate(([x, y]) => { mapDest = null; mapPick(x, y); const w = mapDest && mapDest.who; mapDest = null; drawTown(); return w; }, [x, y]);
      const inn = await tap(160.5 + 14, 30.5), out = await tap(160.5 + 17.5, 30.5);
      if (inn !== 'pgb') F.push('on pgw\'s page a tap 14 tiles from a mark, less than a fingertip on the screen, chose ' + inn);
      if (out !== null) F.push('on pgw\'s page a tap 17.5 tiles from a mark, more than a fingertip on the screen, chose ' + out);
      /* ---- 5 · a destination carried across ---- */
      const choose = async (x, y) => p.evaluate(([x, y]) => { mapDest = null; mapPick(x + 0.5, y + 0.5); return mapDest && { ...mapDest }; }, [x, y]);
      let onPaper = 0;
      const at = async (what, L, spot) => { if (!L.to || L.to[0] !== spot[0] || L.to[1] !== spot[1]) { F.push(what + ' is drawn at ' + (L.to ? L.to.join(',') : 'no spot') + ', and it is at ' + spot.join(',')); return; }
        if (!L.blue) { F.push(what + ' is not on the paper at ' + spot.join(',') + ': none of its colour is there'); return; }
        if (L.shown) await p.mouse.click(L.dest.x, L.dest.y);
        else { onPaper++; await p.evaluate(([x, y]) => mapPick(x + 0.5, y + 0.5), spot); }   /* the shell shows this plan in a window of its own: the finger is put on the paper instead */
        const still = await p.evaluate(() => mapDest && [mapDest.w, mapDest.who, mapDest.gx, mapDest.gy]); if (still) F.push('a tap on ' + what + ' left ' + still.join(' ') + ' chosen, and it clears it'); };
      await see(S.st, mid[0], mid[1]); let d = await choose(...S.personAt);
      if (!d || d.who !== 'pga') F.push('the planted person of the street could not be chosen on the street (' + JSON.stringify(d) + ')');
      else { await at('a person of the street, seen from pgw\'s page,', await see('pgw', 60, 30), [100, 58]);
        await see(S.st, mid[0], mid[1]); await choose(...S.personAt); await see('pgw', 60, 30); await at('a person of the street, back on the street,', await see(S.st, mid[0], mid[1]), S.personAt); }
      await see('pgw', 60, 30); d = await choose(160, 30);
      if (!d || d.who !== 'pgb') F.push('the planted person of pgw could not be chosen on its page (' + JSON.stringify(d) + ')');
      else { await at('a person of pgw, seen from the street,', await see(S.st, mid[0], mid[1]), S.doorAt);
        await see('pgw', 60, 30); await choose(160, 30); await see(S.st, mid[0], mid[1]); await at('a person of pgw, back on its page,', await see('pgw', 60, 30), [160, 30]); }
      await see(S.st, mid[0], mid[1]); d = await choose(...S.doorAt);
      if (!d || d.w !== 'pgw' || d.who) F.push('pgw\'s door on the street chose ' + JSON.stringify(d) + ', and it is the place itself');
      else { const L = await see('pgw', 100, 30); if (!L.aim || L.aim.mode !== 'go' || L.aim.tx !== 160 || L.aim.ty !== 30) F.push('inside pgw, chosen as a place, the bearing says ' + JSON.stringify(L.aim) + ', and it is toward the person waiting there at 160,30');
        await at('pgw, chosen as a place on the street, seen on its own page,', L, [160, 30]); }
      /* "Somewhere to go", pressed, with the dice turned until it falls on somebody of the kind asked: `ask` is what kind, read off
         the destination it chose. Where the other plan puts him is worked out here, from his panel or the door that leads to him */
      const any = async (from, to, ask, what) => {
        await see(...from);
        const d = await p.evaluate(ask => { const ok = new Function('d', 'return ' + ask), real = DICE.roll; mapDest = null;
          try { for (let i = 0; i < 300; i++) { DICE.roll = () => (i + 0.5) / 300; document.getElementById('mapAny').click(); if (mapDest && ok(mapDest)) return { ...mapDest }; } } finally { DICE.roll = real; }
          return null; }, ask);
        if (!d) { F.push('"Somewhere to go" never chose ' + what + ', so carrying him across was not asked — that is not a pass'); return; }
        const L = await see(...to), spot = await p.evaluate(d => { const q = planPanels().find(q => q.world === d.w); if (q) return [d.x + q.ox, d.y + q.oy]; const a = planPlace(d.w); return a && [a.gx, a.gy]; }, d);
        await at(what + ', chosen by "Somewhere to go" and carried across,', L, spot || ['no', 'spot']); };
      const ST = [S.st, mid[0], mid[1]], PG = ['pgw', 60, 30];
      await any(PG, ST, 'd.w===__pg.st', 'somebody of the street');
      await any(PG, ST, 'd.w==="pgr"', 'somebody of the room behind pgw\'s door');
      await any(ST, PG, 'd.w==="pgw"', 'somebody of pgw');
      await any(ST, PG, 'd.w===__pg.st', 'somebody of the street, chosen there,');
      await none();
      if (onPaper) said.push('the street\'s plan is not shown on #mapcv by this shell, so ' + onPaper + ' of the clicks on where he is going were made on the paper, not on the screen');
      /* ---- 3b · whole at the paper's edge ---- */
      if (pg.btn[0] && pg.btn[1]) {
        const zoomTo = n => p.evaluate(n => { for (let i = 0; i < 9; i++) planZoomBy(-1); for (let i = 0; i < n; i++) planZoomBy(1); }, n);
        /* one person moved to each spot, nobody else on the page: [the spot, where he stands to choose it] */
        const move = q => p.evaluate(q => { const n = WORLDS.pgw.npcs; if (!__pg.keep) __pg.keep = n; WORLDS.pgw.npcs = q ? [{ ...__pg.keep.find(e => e.npc === 'pgb'), x: q[0], y: q[1], fx: q[0], fy: q[1] }] : []; }, q);
        const ports = await p.evaluate(() => { const k = PORTALSAT.pgw; PORTALSAT.pgw = {}; return k; });
        for (const [steps, off] of [[0, 30], [4, 14]]) {
          await see('pgw', 100, 30); await zoomTo(steps);
          const three = async (x, y, fx, fy) => { await move(null); await p.evaluate(() => { mapDest = null; }); const you = (await see('pgw', x, y)).you;
            await move([x, y]); const ring = (await see('pgw', x, y)).you, M = await see('pgw', fx, fy); await p.evaluate(([x, y]) => { mapDest = null; mapPick(x + 0.5, y + 0.5); }, [x, y]); const G = await p.evaluate(look); return { you, ring, going: G.going, M, G }; };
          const mid2 = await three(100, 25, 100 - off, 25), when = steps ? ', at zoom 4' : '';
          for (const [x, y, fx, fy, side] of [[199, 30, 199 - off, 30, 'east edge'], [0, 30, off, 30, 'west edge'], [40, 0, 40 + off, 0, 'north edge'], [40, 59, 40 + off, 59, 'south edge'], [199, 0, 199 - off, 0, 'north-east corner'], [0, 59, off, 59, 'south-west corner']]) {
            const e = await three(x, y, fx, fy), where = 'on pgw\'s page at its ' + side + ' (' + x + ',' + y + ')' + when;
            [['you', 'the ◉'], ['ring', 'the ring he is on a marked door'], ['going', 'where he is going, its disc and flag']].forEach(([k, n]) => { if (!(mid2[k].n > 20)) F.push('in the middle of pgw\'s page' + when + ' ' + n + ' was not found, so its edges were not asked — that is not a pass'); else if (!(e[k].n > mid2[k].n * 0.95)) F.push(where + ', ' + n + ' is cut: ' + (100 * e[k].n / mid2[k].n).toFixed(0) + ' in the hundred of what it is in the middle of the page');
              /* and as wide and as high: a flag's point is little of its colour */
              else if (e[k].w < mid2[k].w - 0.6 || e[k].h < mid2[k].h - 0.6) F.push(where + ', ' + n + ' is cut: ' + e[k].w.toFixed(1) + ' px wide and ' + e[k].h.toFixed(1) + ' high, and in the middle of the page ' + mid2[k].w.toFixed(1) + ' and ' + mid2[k].h.toFixed(1)); });
            const m = e.M.marks[0], r = m ? m.R * 1.2 : 0; if (!m || m.x - r < 0 || m.y - r < 0 || m.x + r > e.M.w || m.y + r > e.M.h) F.push(where + ', a mark is not whole on the paper: its middle is at ' + (m ? m.x.toFixed(0) + ',' + m.y.toFixed(0) + ' of ' + e.M.w + ' by ' + e.M.h + ' and it reaches ' + r.toFixed(0) : 'nowhere'));
            /* the disc is the tall part of the blue: its middle is the box's far side from the flag */
            if (e.going.n && e.G.shown) { const [x0, y0, x1, y1] = e.going.box, R = 9.7 * e.G.one;
              const g = await p.evaluate(([b, half]) => { const cv = document.getElementById('mapcv'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, blue = (x, y) => { const i = (y * cv.width + x) * 4; return Math.abs(d[i] - 85) < 20 && Math.abs(d[i + 1] - 174) < 20 && Math.abs(d[i + 2] - 242) < 20; };
                /* the flag flies to the side of the box farther from the disc's middle; more than half its length out, past what the pole answers for */
                const row = y => { let a = 1e9, z = -1; for (let x = b[0]; x < b[2]; x++) if (blue(x, y)) { a = Math.min(a, x); z = Math.max(z, x); } return [a, z]; };
                const wide = q => q[1] - q[0];
                const discLow = wide(row(Math.round(b[3] - half))) > wide(row(Math.round(b[1] + half))), cy = discLow ? b[3] - half : b[1] + half, dq = row(Math.round(cy)), mx = (dq[0] + dq[1]) / 2, end = b[2] - mx > mx - b[0] ? b[2] : b[0];
                return { disc: [mx, cy], flag: [mx + (end - mx) * 0.6, discLow ? b[1] + half * 0.38 : b[3] - half * 0.38] }; }, [[x0, y0, x1, y1], R]);
              for (const [n, q] of [['disc', g.disc], ['flag', g.flag]]) {
                /* chosen, and then nobody waits there: a mark under the finger would clear it by itself, and what is asked is the disc and the flag */
                await move([x, y]); await p.evaluate(([x, y]) => { mapDest = null; mapPick(x + 0.5, y + 0.5); }, [x, y]); await move(null);
                await p.mouse.click(e.G.left + q[0] * e.G.css, e.G.top + q[1] * e.G.css);
                if (await p.evaluate(() => !!mapDest)) F.push(where + ', a click on the ' + n + ' of where he is going does not clear it'); } }
          }
          /* the finger, from where the mark is drawn: at the whole page it stands four tiles in from the last column */
          if (!steps) { await move([199, 30]); await see('pgw', 100, 30); const got = await p.evaluate(() => { mapDest = null; mapPick(199.5 - 19, 30.5); const w = mapDest && mapDest.who; mapDest = null; return w; });
            if (got !== 'pgb') F.push('on pgw\'s page a tap a fingertip from where the mark at its east edge is drawn chose ' + got); }
        }
        await p.evaluate(k => { PORTALSAT.pgw = k; WORLDS.pgw.npcs = __pg.keep; mapDest = null; }, ports); await see('pgw', 100, 30); await zoomTo(0);
      }
      /* a place no door leads out of: nothing of the street is on its map, and nothing breaks */
      await see(S.st, mid[0], mid[1]); await choose(...S.personAt);
      const shut = await p.evaluate(() => { const keep = PORTALSAT.pgw; PORTALSAT.pgw = {}; try { __go('pgw', 60, 30); return { to: typeof destXY === 'function' ? destXY() : 'where it was chosen', took: mapPick(5, 50), dest: !!mapDest }; } finally { PORTALSAT.pgw = keep; } });
      if (shut.to || shut.took || !shut.dest) F.push('from a page with no way out, a person of the street is ' + JSON.stringify(shut) + ', and he is not drawn, and stays chosen');
      await none();
      /* ---- 6 · a spot a pack wrote down ---- */
      const dot = await p.evaluate(() => { const own = typeof MAPDOT !== 'undefined'; if (!own) window.MAPDOT = {}; MAPDOT.pgb0 = [3, 4];
        try { __go('pgw', 60, 30); const a = planPlace('pgb0'); __go(__pg.st, 3, 3); const b = planPlace('pgb0'); return { page: a && [a.gx, a.gy], street: b && [b.gx, b.gy] }; } finally { delete MAPDOT.pgb0; if (!own) delete window.MAPDOT; } });
      if (String(dot.page) !== '100,58' || String(dot.street) !== '3,4') F.push('a place a pack wrote down at 3,4 of the ordinary plan stands at ' + dot.page + ' of pgw\'s page and at ' + dot.street + ' of the street\'s, and they are the door out, 100,58, and 3,4');
      /* ---- 7 · m.directory and m.mark ---- */
      const dir = await p.evaluate(() => { const cv = document.getElementById('mapcv'), g = cv.getContext('2d'), o = {}, grab = () => { drawTown(); return g.getImageData(0, 0, cv.width, 600 * planView.k).data; };
        const LB = __pg.labels ? TOWNLBL.splice(0) : [], f = PLANDRAWS.pgw; mapDest = null;
        try { __go('pgw', 60, 30); let leak = null, late = null;
          PLANDRAWS.pgw = (gg, m) => { gg.fillStyle = '#123456'; gg.lineWidth = 7; m.directory(); leak = [gg.fillStyle, gg.lineWidth].join(); late = m.directory; o.mark = m.mark; };
          const a = grab(); o.leak = leak; const T = g.getImageData(0, 0, cv.width, cv.height).data; late(); const U = g.getImageData(0, 0, cv.width, cv.height).data; o.late = T.some((v, i) => v !== U[i]);
          delete PLANDRAWS.pgw; const plain = grab(); PLANDIRS.add('pgw'); const b = grab(); PLANDIRS.delete('pgw');
          o.px = a.length / 4; o.off = 0; o.tiles = 0; for (let i = 0; i < a.length; i += 4) { if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) o.off++; if (a[i] !== plain[i] || a[i + 1] !== plain[i + 1] || a[i + 2] !== plain[i + 2]) o.tiles++; }
          const st = __pg.st, had = PLANDRAWS[st]; PLANDRAWS[st] = (gg, m) => { o.stMark = m.mark; }; try { __go(st, 3, 3); drawTown(); } finally { if (had) PLANDRAWS[st] = had; else delete PLANDRAWS[st]; } }
        catch (e) { o.err = String(e && e.message || e); } finally { PLANDRAWS.pgw = f; if (LB.length) TOWNLBL.push(...LB); }
        return o; });
      if (dir.err) F.push('a drawing that calls m.directory() broke: ' + dir.err);
      else { if (dir.off || !dir.tiles) F.push('a drawing that only calls m.directory() is ' + (dir.tiles ? dir.off + ' of ' + dir.px + ' pixels unlike the directory look' : 'the engine\'s own tiles, not the directory look'));
        if (dir.leak !== '#123456,7') F.push('m.directory() left the drawing\'s style ' + dir.leak + ', and it was #123456,7');
        if (dir.late) F.push('m.directory() called after the drawing was over drew on the map');
        if (Math.abs(dir.mark - 200 / 38) > 1e-9) F.push('m.mark on a page 200 tiles wide is ' + dir.mark + ', and it is ' + (200 / 38));
        if (dir.stMark !== 1) F.push('m.mark on the street\'s panel is ' + dir.stMark + ', and it is 1'); }
      await p.setViewportSize({ width: 1280, height: 800 }); await rafs(p); const s1280 = await size('1280 px'); await p.setViewportSize(phone.viewport);
      if (!F.length && s1280) said.push('a page of its own shows its place alone; the ◉ reaches ' + pg.ring.toFixed(1) + ' px on the screen at 390 px wide and ' + s1280.pg.ring.toFixed(1) + ' at 1280, ' + pg.far.toFixed(1) + ' px of an ordinary plan, and ' + st.far.toFixed(1) + ' on the street; at the paper\'s edge it, its ring, a mark and where he is going are whole; its zoom is its own, to 4, and gone with it; a destination is carried across both ways; a drawing starts from the directory look to the pixel');
    }
    if (errs.length) F.push('the page with a page of its own on the map threw: ' + errs[0]);
  } finally { await ctx.close(); }

  /* ---- 4b · PLANZOOM, and a page that says no zoom ---- */
  ctx = await browser.newContext(phone); errs = [];
  try { const p = await open(ctx, errs, 'the page with PLANZOOM and a page with no zoom', 'window.PLANPAGE={pgw:{}};window.PLANZOOM={max:3};'); const S = await p.evaluate(stand);
    const see = async (id, x, y) => { await p.evaluate(a => __go(...a), [id, x, y]); await rafs(p); return p.evaluate(look); };
    let st = await see(S.st, 3, 3); if (!st.btn[0] || !st.btn[1]) F.push('with PLANZOOM and a page that says no zoom, the street\'s map has no zoom buttons');
    else { await p.click('#mapZoomIn', { force: true });
      const pg = await see('pgw', 100, 30); if (pg.btn[0] || pg.btn[1]) F.push('a page that says no zoom has zoom buttons, PLANZOOM\'s'); if (pg.z !== 1) F.push('a page that says no zoom is drawn at zoom ' + pg.z);
      if (pg.panels[0].world !== 'pgw') F.push('a page declared {} is not a page: the map draws ' + JSON.stringify(pg.panels));
      if (!/image-rendering: auto/.test(pg.style)) F.push('a page that says no zoom is shown in hard pixels (style "' + pg.style + '"), and a page is shown smoothed');
      st = await see(S.st, 3, 3); if (!st.btn[0] || st.z !== 1.5) F.push('back on the street its own zoom is ' + st.z + (st.btn[0] ? '' : ', with no buttons') + ', and it was left at 1.5'); }
    if (errs.length) F.push('the page with PLANZOOM and a page with no zoom threw: ' + errs[0]);
  } finally { await ctx.close(); }

  /* ---- 8 · closed ---- */
  const shape = [['"yes"', 'a word'], ['["pgw"]', 'a list'], ['null', 'null']];
  const bads = '{' + BAD.map(([v], i) => 'pgb' + i + ':' + v).join(',') + ',' + NOWORLD.map(n => '["' + n + '"]:{}').join(',') + ',pgw:{zoom:2}}';
  for (const [v, name] of [[bads, null], ...shape]) {
    ctx = await browser.newContext({ viewport: phone.viewport }); errs = [];
    try { const p = await open(ctx, errs, 'the page with a faulty PLANPAGE (' + (name || 'names and values') + ')', 'window.PLANPAGE=' + v + ';', BAD.length), t = await told(p); await p.evaluate(stand);
      const once = (re, what) => { const L = t.filter(e => re.test(e.msg)); if (L.length !== 1 || L[0].n !== 1 || !L[0].crit) F.push(what + ' was told ' + L.reduce((n, e) => n + e.n, 0) + ' time(s)' + (L.length && !L[0].crit ? ', not in red' : '') + ' at boot, and it is told once, in red'); };
      if (name) once(/^PLANPAGE is not an object of worlds/, 'a PLANPAGE that is ' + name);
      else { BAD.forEach(([b, re], i) => once(new RegExp('^PLANPAGE\\.pgb' + i + '\\b.*' + re.source), 'PLANPAGE\'s ' + b)); NOWORLD.forEach(n => once(new RegExp('^PLANPAGE names "' + n + '", which is not a world'), 'PLANPAGE\'s name "' + n + '"')); }
      const want = name ? 1 : BAD.length + NOWORLD.length; if (t.length !== want) F.push('a faulty PLANPAGE (' + (name || 'names and values') + ') said ' + t.length + ' thing(s) at boot, and it is ' + want + ': ' + t.map(e => e.msg).slice(0, 3).join('; '));
      const r = await p.evaluate(n => { const o = { pages: typeof PLANPAGES === 'undefined' ? null : Object.keys(PLANPAGES), drawn: [], btn: [] };
        for (let i = 0; i < n; i++) { __go('pgb' + i, 3, 3); if (planPanels().some(q => q.world === 'pgb' + i)) o.drawn.push('pgb' + i); if (document.getElementById('mapZoomIn') && document.getElementById('mapZoomIn').getClientRects().length) o.btn.push('pgb' + i); }
        /* a name every object has, as the place you stand in: no page comes of it */
        const keep = world; ['constructor', '__proto__'].forEach(k => { world = k; try { if (planPanels().some(q => q.world === k)) o.drawn.push(k); } catch (e) { o.drawn.push(k + ' (threw)'); } }); world = keep;
        return o; }, BAD.length);
      const good = name ? '' : 'pgw'; if (!r.pages || r.pages.join() !== good) F.push('a faulty PLANPAGE (' + (name || 'names and values') + ') made ' + (r.pages && r.pages.length ? 'pages of ' + r.pages.join(', ') : 'no page') + ', and it is ' + (good || 'none'));
      if (r.drawn.length || r.btn.length) F.push('a place named badly in PLANPAGE has a page (' + (r.drawn.join(', ') || 'none drawn') + ') or zoom buttons (' + (r.btn.join(', ') || 'none') + ')');
      if (errs.length) F.push('the page with a faulty PLANPAGE (' + (name || 'names and values') + ') threw: ' + errs[0]);
    } finally { await ctx.close(); }
  }
  if (!F.length) said.push('PLANPAGE closed: ' + (BAD.length + NOWORLD.length + shape.length) + ' bad declarations each told once in red, and none makes a page');
  said.forEach(m => console.log('  OK: mappage: ' + m));
  return F;
};

/* ALONE: node test/lib/mappage.js --index <shell> */
if (require.main === module) require('./mapseam.js').alone(module.exports, 'mappage', 'a world PLANPAGE names is a page of its own on the map, the street\'s map is as it was, and a bad declaration makes none');
