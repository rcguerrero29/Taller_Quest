'use strict';
/* A SHOP THAT OPENS SOON, IN A PAGE — the page halves of L2, G1, B1, B2 and B3 (test/lib/soon.js asks them where it is given a browser; that file's head says how).
   The page is test/lib/walkin.js's: small worlds laid before the engine loads, each with one front, on one side of its building. What the plain-node halves put in the
   game's place is here the game's own: the keys pressed, the loop that reads them, the message box, the painted board.
   THE PAGE'S CLOCK IS ONE, and moved on by hand: the frames, the time of day the pause between two lines is counted by, and the timers a message waits for go together, so ten
   seconds of a held key are ten seconds for all of them and none for whoever runs this. Every wait names what it waits for and has a limit, and a limit that runs out is a
   fault in words; there is no pause that only lets time go by. A page that does not start, or throws, is a fault of the sentence that asked for it.
   Asked with the game's own page alone: the engine is the same whatever page is open. */
const path = require('path');
const walkin = require('./walkin.js'), parts = require('./parts.js'), door = require('./soon-door.js'), { turned, ROWS, sq } = walkin, { keyOf, plain, DOOR, INSIDE, SAID } = door, clone = v => JSON.parse(JSON.stringify(v)), sh = v => JSON.stringify(v), N = ROWS.length;
const KEYS = { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'] }; for (const v of ['up', 'down']) for (const w of ['left', 'right']) KEYS[v + w] = [...KEYS[v], ...KEYS[w]];
/* each look on each side: the world it is laid in, and the one beside it with a plain wall in its place. The world of the page's own name is the first of them */
const casesOf = ({ front, GLASS, ARCHES }, more = []) => [['with glass', GLASS], ['with arches', ARCHES], ...more].flatMap(([nm, p]) => [0, 1, 2, 3].map(k => ({ nm, p, k, o: turned(front(p), k), at: nm + ', side ' + k }))).map((c, i) => Object.assign(c, { w: i ? 'sf' + i : 'wk', v: 'sw' + i }));

/* ── in the page ── */
function inSoon() {
  camSet('3d'); T3.yaw = 0; T3.turn = null;
  /* the one clock: a timer set from here on is rung by it, in its turn, before the frame */
  const T = []; let id = 1e6; const tick = window.__tick, clear = window.clearTimeout, t0 = 1.7e12 - performance.now(); window.Date.now = () => t0 + performance.now();
  window.setTimeout = (f, ms, ...a) => { T.push({ id: ++id, f, a, at: performance.now() + (+ms || 0) }); return id; }; window.clearTimeout = i => { const j = T.findIndex(t => t.id === i); if (j >= 0) T.splice(j, 1); else clear.call(window, i); };
  /* what the message box shows: every line that comes up in it, for how long */
  const box = document.getElementById('toast'); let up = false; const L = window.__told = [];
  const look = () => { const on = box.classList.contains('on'), now = performance.now(), last = L[L.length - 1]; if (up && (!on || box.textContent !== last.text)) { last.ms = Math.round(now - last.from); up = false; } if (on && !up) { L.push({ text: box.textContent, tags: box.children.length, from: now, ms: null }); up = true; } };
  const step = ms => { tick(ms); for (let n = 0; n < 1000; n++) { const now = performance.now(), i = T.reduce((b, t, j) => t.at <= now && (b < 0 || t.at < T[b].at) ? j : b, -1); if (i < 0) break; const [t] = T.splice(i, 1); t.f(...t.a); look(); } look(); };
  /* lived through until `till` says so, `ms` at the most: the squares he came to, and whether it came */
  let quiet = 0; const TILL = { said: n => L.length > n, square: () => !moving && !held, rest: () => quiet >= 400 };   /* a line that waits its turn comes 300 ms after the one before: 400 with none is the end of them */
  window.__live = (ms, till, n) => { const went = []; let a = px + ',' + py, t = 0, done = false; quiet = 0; while (t < ms && !(done = !!till && TILL[till](n))) { step(16); t += 16; quiet = up || toastQ.length || moving ? 0 : quiet + 16; const b = px + ',' + py; if (b !== a) { went.push([px, py]); a = b; } } done = done || !!till && TILL[till](n); return { went, done, ms: t }; };
  window.__stand = (w, x, y, ride) => { __put(x, y); world = w; BIKERIDE = false; if (ride) { bikeAt({ world: w, x, y, dir: 'up' }); bikeHead('up'); bikeSwap('seated'); } toastQ.length = 0; clearTimeout(toastT); box.classList.remove('on'); box.textContent = ''; up = false; L.length = 0; lastBump = 0; T3.yaw = 0; return !!bikeRidden() === !!ride && world === w; };
  /* what of its place is walked on, and what is shut */
  window.__ground = w => { const W = WORLDS[w], was = world, shut = []; world = w; for (let y = 0; y < W.H; y++) for (let x = 0; x < W.W; x++) if (isSolid(x, y)) shut.push(x + ',' + y); world = was; return { rows: JSON.stringify([W.rows, W.rows0, W.grid, OUTL[w] && OUTL[w][0].tiles]), shut, solid: [...SOLID].sort().join('') }; };
}
/* the page of one sentence. What it says when it cannot be had, or when it throws, is said in that sentence's name */
async function withPage(a, R, cases, walls, f) {
  const { F, say, browser, file, boot } = a; if (file && path.resolve(file) !== path.join(parts.ROOT, 'index.html')) { say.push('NOT ASKED, being asked with the game\'s own page alone: ' + R.slice(0, 2) + ' in a page'); return; }
  const t0 = Date.now(), was = F.length, laid = {}; cases.forEach((c, i) => { if (i || c.rows) laid[c.w] = c; if (walls) laid[c.v] = { o: plain(c.o) }; });   /* `rows`: a place of its own size */
  const more = 'const DIAGTAKE=["player","motorbike"];const BIKEAT={world:"wk",x:3,y:3,turn:0};const OPENSOON=' + sh(a.WORDS) + ';' + Object.entries(laid).map(([w, c]) => 'WORLD_DEFS.' + w + '=' + sh(c.rows || ROWS) + ';OUTLINES.' + w + '=' + sh([c.o].flat()) + ';').join('') + '\n';
  /* a page that throws while it starts is not waited for, and what it threw is what is told */
  let g, pp, threw; const stop = new Promise((_, no) => { threw = e => { stop.first = stop.first || e.message; no(e); }; }); stop.catch(() => {}); const start = p => { const up = boot(p); up.catch(() => {}); return Promise.race([stop, up]); };
  const own = { newPage: async o => { pp = await browser.newPage(o); pp.on('pageerror', e => threw(e)); return pp; } };
  try { g = await walkin.openPage({ browser: own, file, boot: start, outl: [cases[0].o].flat(), more }); } catch (e) { if (pp) await pp.close().catch(() => {}); F.push(R + 'the page did not start, so nothing was asked: ' + String(stop.first || e && e.message).split('\n')[0].slice(0, 200)); return; }
  try { const ready = await g.ev(ws => { if (typeof camSet !== 'function' || typeof CAMS === 'undefined' || !window.THREE || !CAMS.includes('3d')) return 'the page has no 3D camera'; const no = ws.filter(w => !(OUTL[w] || []).length); return no.length ? 'its worlds are refused at boot: ' + ((OUTLBAD[0] || {}).msg || no.join(', ')) : BIKEPARK.bad.length ? 'its motorbike is refused at boot: ' + BIKEPARK.bad[0].msg : ''; }, ['wk', ...Object.keys(laid)]);
    if (ready) { F.push(R + ready + ', so nothing was asked'); return; } await g.ev(inSoon); const n = await f(Object.assign(g, tools(g, F, R)));
    if (await g.ev(() => T3.fail)) F.push(R + 'the 3D camera gave up'); if (g.err.length) F.push(R + 'the page threw: ' + g.err[0].slice(0, 200)); if (F.length === was) say.push(R.slice(0, 2) + ' in a page: ' + n + ', in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  } catch (e) { F.push(R + 'the page stopped: ' + (g.err[0] || String(e && e.message).split('\n')[0]).slice(0, 200)); } finally { await g.pp.close().catch(() => {}); }
}
/* what a sentence does on its page: keys down and up by their names, and time lived through until something is so */
const tools = (g, F, R) => ({
  stand: (w, x, y, ride) => g.ev(q => __stand(...q), [w, x, y, !!ride]), down: async (d, back) => { for (const k of back ? KEYS[d].slice().reverse() : KEYS[d]) await g.k.down(k); }, up: async d => { for (const k of KEYS[d]) await g.k.up(k); },
  live: (ms, till, n) => g.ev(q => __live(...q), [ms, till, n]), told: () => g.ev(() => __told.map(t => Object.assign({}, t))), where: () => g.ev(() => [px, py]),
  /* a key down until he has come to a square, and let go; and the end of all that is still to be said */
  step: async (d, why) => { await g.down(d); const r = await g.ev(() => { const a = px + ',' + py; for (let t = 0; t < 2000; t += 16) { __live(16); if (px + ',' + py !== a) return true; } return false; }); await g.up(d); const s = await g.live(2000, 'square'); if (!r || !s.done) F.push(R + why + ': he took no step ' + d + ' in 2 s of a held key'); return r; },
  hush: async why => { const r = await g.live(20000, 'rest'); if (!r.done) F.push(R + why + ': 20 s after the key was let go there are still lines to come'); return r.done; } });

/* ── G1 ── */
const askGround = a => { const R = 'G1 · its ground, in a page: ', C = casesOf(a); return withPage(a, R, C, true, async g => { const { F } = a;
  for (const c of C) { const at = R + c.at + ': ', [s, w] = await g.ev(q => q.map(__ground), [c.w, c.v]), hand = new Set(INSIDE.map(t => String(sq(t, c.k)))), got = new Set(s.shut), d = sq(DOOR, c.k);
    if (s.rows !== w.rows || sh(s.shut) !== sh(w.shut)) F.push(at + 'the ground is not the ground a plain wall there leaves'); if (!got.has(String(d))) F.push(at + 'the square its doors stand on is open to him');
    const wrong = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = x + ',' + y, want = !x || !y || x === N - 1 || y === N - 1 || hand.has(q); if (got.has(q) !== want) wrong.push(q); } if (wrong.length) F.push(at + 'the square (' + wrong[0] + ') is ' + (got.has(wrong[0]) ? 'shut' : 'open') + ', and by hand it is the other (' + wrong.length + ' such squares)'); }
  return C.length + ' buildings beside as many with a plain wall'; }); };

/* ── B1 ── */
const askBump = a => { const R = 'B1 · at its doors, by real keys: ', C = casesOf(a, [['with arches and marks in its name', Object.assign(clone(a.ARCHES), { name: 'ÑANDÚÉ' })]]); return withPage(a, R, C, false, async g => { const { F } = a; let n = 0, seen = false;
  for (const l of ['en', 'es']) { await g.ev(l => document.getElementById(l === 'es' ? 'optEs' : 'optEn').click(), l);   /* the language as he chooses it, in Settings */
    for (const c of C) { const at = R + c.at + ', in ' + l + ': ', to = keyOf(0, -1, c.k), stop = sq([12, 15], c.k), want = SAID[c.p.name][l], was = sh(await g.ev(w => __ground(w), c.w)); if (!await g.stand(c.w, ...sq([12, 18], c.k))) { F.push(at + 'he could not be put before it, so nothing was asked'); continue; } n++;
      await g.down(to); const r = await g.live(4000, 'said', 0); if (!r.done) F.push(at + 'the key held for 4 s, nothing is said in the message box; he is at ' + await g.where());
      if (!seen && r.done) { seen = true; try { await g.pp.waitForFunction(() => { const e = document.getElementById('toast'), b = e.getBoundingClientRect(), s = getComputedStyle(e); return e.classList.contains('on') && +s.opacity > 0.95 && s.visibility === 'visible' && b.width > 40 && b.height > 10 && b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; }, null, { timeout: 10000, polling: 50 }); } catch (e) { F.push(at + 'the message box says it and is not seen on the screen in 10 s'); } }
      const more = await g.live(2000); await g.up(to); await g.hush(at.slice(R.length, -2)); const [x, y] = await g.where(), told = await g.told();
      if (String([x, y]) !== String(stop)) F.push(at + 'the key held toward its doors he stands on (' + [x, y] + '), and it is (' + stop + ')'); if (r.went.concat(more.went).some(q => String(q) === String(sq(DOOR, c.k)))) F.push(at + 'he stood on the square of its doors');
      if (sh(told.map(t => t.text)) !== sh([want])) F.push(at + 'the message box says ' + sh(told.map(t => t.text)) + ', and it is ' + sh(want)); else if (told[0].tags || Math.abs(told[0].ms - 2400) > 32) F.push(at + 'its line stands ' + told[0].ms + ' ms' + (told[0].tags ? ' and is read as markup' : '') + ', and it is plain text for 2400');
      if (sh(await g.ev(w => __ground(w), c.w)) !== was) F.push(at + 'the ground changed when he came to its doors'); } }
  return n + ' doors walked up to'; }); };

/* ── B2 ── */
const askOnce = a => { const R = 'B2 · once, by real keys: ', C = casesOf(a); return withPage(a, R, C, false, async g => { const { F } = a; let n = 0; await g.ev(() => document.getElementById('optEn').click());
  for (const riding of [false, true]) for (const c of C) { const why = c.at + (riding ? ', riding' : ', on foot'), at = R + why + ': ', [to, away] = [[0, -1], [0, 1]].map(q => keyOf(...q, c.k)), want = SAID[c.p.name].en; if (!await g.stand(c.w, ...sq([12, 17], c.k), riding)) { F.push(at + 'he could not be put before it' + (riding ? ' on the motorbike' : '') + ', so nothing was asked'); continue; } n++;
    /* held as a real key is: it is told again and again while it is down */
    const hold = async ms => { for (let t = 0; t < ms; t += 1000) { await g.down(to); await g.live(1000); } await g.up(to); await g.hush(why); };
    const told = async (m, when) => { const L = (await g.told()).map(t => t.text), [x, y] = await g.where(); if (sh(L) !== sh(Array(m).fill(want))) F.push(at + when + ' the message box has said ' + sh(L) + ', and it is its line ' + (m > 1 ? 'twice' : 'once')); if (String([x, y]) !== String(sq([12, 15], c.k))) F.push(at + when + ' he stands on (' + [x, y] + '), and it is (' + sq([12, 15], c.k) + ')'); if (await g.ev(() => !!bikeRidden()) !== riding) F.push(at + when + ' he is ' + (riding ? 'off' : 'on') + ' the motorbike'); };
    await g.down(to); const r = await g.live(4000, 'said', 0); if (!r.done) F.push(at + 'the key held for 4 s, nothing is said in the message box'); await hold(10000); await told(1, 'the key held for ten seconds more,');
    await g.step(away, why); await hold(4000); await told(2, 'gone back a square and come again,'); }
  return n + ' doors stood before for ten seconds and come back to'; }); };

/* ── B3 ── */
const askDiagonal = a => { const R = 'B3 · on a diagonal, by real keys: ', C = casesOf(a); return withPage(a, R, C, false, async g => { const { F } = a; let n = 0, slid = 0, across = 0;
  for (const riding of [false, true]) for (const c of C) { const at = R + c.at + (riding ? ', riding' : ', on foot') + ': ', hand = new Set(INSIDE.map(t => String(sq(t, c.k)))), into = [], stood = [];
    for (const way of [1, -1]) { const d = keyOf(way, -1, c.k);
      for (const [x, y, back] of [[12, 15], [12, 15, true], [12 - way, 15], [12 - way, 16], [12 - 2 * way, 17], [12, 17], [12 - 3 * way, 15]]) { if (!await g.stand(c.w, ...sq([x, y], c.k), riding)) { F.push(at + 'he could not be put before it, so nothing was asked'); continue; } n++;
        await g.down(d, back); /* before the doors either key may be the last pressed, and it is that one the slide asks first */ const r = await g.live(1700); await g.up(d); const s = await g.live(2000, 'square'); if (!s.done) F.push(at + 'the keys let go, he does not come to rest in 2 s'); const went = r.went.concat(s.went), bad = went.find(q => hand.has(String(q))); let p = sq([x, y], c.k); for (const q of went) { if (q[0] !== p[0] && q[1] !== p[1]) across++; p = q; }
        if (bad) into.push([x, y, d, bad]); else if (!went.length) stood.push([x, y, d]);
        /* from well to one side of its doors, along the front, past them and on */
        if (x === 12 - 3 * way) { const want = [1, 2, 3, 4, 5].map(i => sq([x + i * way, 15], c.k)); slid++; if (!bad && sh(went.slice(0, 5)) !== sh(want)) F.push(at + 'held along the front he goes ' + went.join(' ') + ', and past its doors it is ' + want.join(' ')); const L = await g.told(); if (!bad && L.length) F.push(at + 'sliding past its doors he is told ' + sh(L.map(t => t.text))); } } }
    if (into.length) F.push(at + 'from (' + sq(into[0].slice(0, 2), c.k) + ') the keys ' + into[0][2] + ' take him into the building, onto (' + into[0][3] + ') (' + into.length + ' such ways)'); if (stood.length) F.push(at + 'from (' + sq(stood[0].slice(0, 2), c.k) + ') the keys ' + stood[0][2] + ' do not move him along the front (' + stood.length + ' such ways)'); }
  if (!across) F.push(R + 'no step went diagonally, so nothing was asked of one'); return n + ' ways held toward the building, ' + across + ' steps diagonal, ' + slid + ' slides past its doors'; }); };

/* ── L2 ── */
/* in the page: every line a canvas is asked to paint is noted beside it, and a label's picture is read back point by point */
function inPaper() { const P = CanvasRenderingContext2D.prototype, was = P.fillText, notes = new WeakMap(); P.fillText = function (t, ...r) { const c = this.canvas; if (!notes.has(c)) notes.set(c, []); notes.get(c).push(String(t)); return was.call(this, t, ...r); };
  const stood = () => T3.group.children.filter(m => m.userData.building).flatMap(m => m.children.filter(k => k.userData.soon)), hash = d => { let h = 7; const u = new Uint32Array(d.buffer); for (let i = 0; i < u.length; i++) h = Math.imul(h, 31) + u[i] | 0; return h; };
  /* the ink of the upper half and of the lower: where it lies, from side to side and from top to foot, in parts of the board, and its colour. Ink is what is far from the board's own colour, and a strip that runs the whole width is none */
  const read = c => { const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data, at = (x, y) => (y * W + x) * 4, bg = at(W >> 1, H >> 1) , g = [d[bg], d[bg + 1], d[bg + 2]], ink = i => Math.abs(d[i] - g[0]) + Math.abs(d[i + 1] - g[1]) + Math.abs(d[i + 2] - g[2]) > 240;
    const half = (a, b) => { let l = W, r = -1, t = H, f = -1, n = 0, s = [0, 0, 0]; for (let y = a; y < b; y++) { if (ink(at(0, y)) && ink(at(W - 1, y)) && ink(at(W >> 1, y))) continue; for (let x = 0; x < W; x++) { const i = at(x, y); if (!ink(i)) continue; n++; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); f = Math.max(f, y); s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } } return { n, l: l / W, r: (r + 1) / W, t: t / H, f: (f + 1) / H, c: s.map(v => Math.round(v / (n || 1))) }; };
    return { text: notes.get(c) || [], hash: hash(d), board: g, up: half(0, H * 0.5 | 0), low: half(H * 0.5 | 0, H) }; };
  window.__label = (w, words) => { if (words) { SOONWORDS = Object.freeze({ label: Object.freeze(words), say: SOONWORDS.say }); } __put(3, 20); world = w; t3Invalidate(); draw3d(); if (T3.fail) throw new Error('the 3D camera gave up on ' + w); const L = stood(); return L.length ? Object.assign(read(L[0].material.map.image), { n: L.length, id: L[0].material.map.uuid, one: L.every(k => k.material.map === L[0].material.map) }) : { n: 0 }; };
  window.__none = () => { t3SoonInk = null; };   /* the picture let go of, so the next is painted from nothing */
  /* the label as it stands in the picture of the game: the points it changes, and where its red ones and its dark ones lie, counted from the top */
  window.__inView = (w, x, y, yaw) => { __put(x, y); world = w; T3.yaw = yaw; T3.turn = null; t3Invalidate(); for (let i = 0; i < 24; i++) { __tick(40); draw3d(); } const gl = T3.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, shot = () => { T3.renderer.render(T3.scene, T3.cam); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; }, a = shot(), L = stood(); L.forEach(k => { k.visible = false; }); const b = shot(); L.forEach(k => { k.visible = true; });
    const o = { n: 0, red: [0, 0], dark: [0, 0] }; let l = W, r = -1, t = H, f = -1; const P = []; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) { const X = (i / 4) % W, Y = H - 1 - Math.floor(i / 4 / W); o.n++; l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); f = Math.max(f, Y); P.push([X, Y, a[i], a[i + 1], a[i + 2]]); }
    const lit = P.map(p => p[2] + p[3] + p[4]).sort((p, q) => p - q)[Math.floor(P.length * 0.9)];   /* the board itself, in this light */
    P.forEach(([X, Y, R, G, B]) => { const y = (Y - t) / (f - t); if (y < 0.1 || y > 0.9) return;   /* the red strips along its edges */ const k = R > 1.5 * G && R > 1.5 * B ? 'red' : R + G + B < 0.65 * lit ? 'dark' : null; if (k) { o[k][0]++; o[k][1] += y; } }); ['red', 'dark'].forEach(k => { o[k][1] = +(o[k][1] / (o[k][0] || 1)).toFixed(3); }); o.size = [r - l + 1, f - t + 1]; return o; }; }
const askPaper = a => { const R = 'L2 · its words, in a page: ', two = door.twoOf(a), C = casesOf(a).filter(c => c.k === 0).concat([{ w: 'sf9', o: two }]); return withPage(a, R, C, false, async g => { const { F, WORDS } = a; let n = 0; await g.ev(inPaper); const label = (w, words) => g.ev(q => __label(...q), [w, words]), pc = v => Math.round(100 * v);
  const LONG = ['W'.repeat(14), 'ÑÁÉÍÓÚÜ 012345']; let mark = 0, bare = 0;
  for (const words of [WORDS.label, WORDS.label.slice().reverse(), ['YA', 'W'.repeat(14)], LONG, ['<b>MUY</b>', '&lt;i>'], ['MUY', '<i']]) { const at = R + sh(words) + ': ', r = await label('wk', words); n++; if (r.n !== 1) { F.push(at + 'the front carries ' + r.n + ' labels'); continue; }
    if (sh(r.text) !== sh(words)) F.push(at + 'it paints ' + sh(r.text) + ', and it is the two lines as they are written, in that order');
    for (const [k, line] of [['up', words[0]], ['low', words[1]]]) { const q = r[k]; if (q.n < 500) { F.push(at + 'where ' + sh(line) + ' is painted there is no ink to speak of (' + q.n + ' points)'); continue; } if (q.l < 0.02 || q.r > 0.98 || q.t < 0.03 || q.f > 0.97 || Math.abs(q.l + q.r - 1) > 0.05) F.push(at + sh(line) + ' lies from ' + pc(q.l) + ' to ' + pc(q.r) + ' in a hundred across and ' + pc(q.t) + ' to ' + pc(q.f) + ' down: it is in the middle, and on the board whole'); }
    if (!(r.up.c[0] > 1.7 * r.up.c[1] && r.up.c[0] > 1.7 * r.up.c[2]) || r.low.c[0] > 1.5 * r.low.c[2]) F.push(at + 'its first line is red and its second dark, and they are ' + r.up.c + ' and ' + r.low.c);
    if (words[0] === 'YA' && !(r.up.r - r.up.l < 0.5 * (r.low.r - r.low.l))) F.push(at + 'the short line is not over the long one: they are ' + pc(r.up.r - r.up.l) + ' and ' + pc(r.low.r - r.low.l) + ' in a hundred of the board wide');
    if (words[0] === '<b>MUY</b>') mark = r.up.r - r.up.l; if (words[0] === 'MUY') bare = r.up.r - r.up.l; }
  if (!(mark > bare * 1.2)) F.push(R + '"<b>MUY</b>" is as wide as "MUY" (' + pc(mark) + ' and ' + pc(bare) + ' in a hundred), so its signs are read and not painted');
  /* one picture for all of them */
  { const r = await label('sf9', WORDS.label), s = await label(C[1].w); if (r.n !== 2 || !r.one) F.push(R + 'two fronts of one building do not share one picture (' + r.n + ' labels)'); if (s.id !== r.id) F.push(R + 'the front of another place has a picture of its own'); }
  /* a colour theme shows in it, whatever the theme is called: two palettes of his own under one name, a theme by day and by dark, and each as it is painted from nothing */
  const looks = [], paint = async why => { n++; const r = await label('wk'); await g.ev(() => __none()); const fresh = await label('wk'); if (r.hash !== fresh.hash) F.push(R + why + ', the label shows the colours of the theme before'); looks.push([why, r.hash, await g.ev(() => String(tintCol) + tintDark)]); };
  const own = async c => { await g.ev(c => { customTheme = JSON.parse(JSON.stringify(Object.assign({ n: 'x' }, THEMES.forest))); customTheme.light.accent = c; themeName = 'custom'; applyTheme(); }, c); await paint('in a palette of his own of ' + c); };
  await paint('in the theme the page opens with'); await own('#2E7D4F'); await own('#C02060'); await g.ev(() => { themeName = 'forest'; applyTheme(); }); await paint('in the theme forest'); await g.pp.emulateMedia({ colorScheme: 'dark' }); await g.ev(() => applyTheme()); await paint('in the theme forest by dark'); await g.pp.emulateMedia({ colorScheme: 'light' }); await g.ev(() => { themeName = 'meridian'; applyTheme(); });
  if (new Set(looks.map(p => p[2])).size < 4) F.push(R + 'the colour themes asked are of ' + new Set(looks.map(p => p[2])).size + ' colours, so little was asked'); looks.forEach((p, i) => looks.slice(0, i).forEach(q => { if ((p[1] === q[1]) !== (p[2] === q[2])) F.push(R + p[0] + ' it shows ' + (p[1] === q[1] ? 'the' : 'not the') + ' picture it shows ' + q[0]); }));
  /* and it is seen on the doors, from where he stands before them: the red line over the dark one */
  for (const c of C.slice(0, 2)) { await label(c.w, WORDS.label); const v = await g.ev(q => __inView(...q), [c.w, 12, 16, 0]); n++; if (v.n < 400 || v.red[0] < 40 || v.dark[0] < 40) F.push(R + c.nm + ', from two squares before its doors, the label is ' + v.n + ' points of the picture, ' + v.red[0] + ' of them red words and ' + v.dark[0] + ' dark ones: it cannot be read'); else if (!(v.red[1] < v.dark[1])) F.push(R + c.nm + ', in the picture of the game, the red line is not over the dark one (' + v.red[1] + ' and ' + v.dark[1] + ' down the board)'); else a.say.push('L2: ' + c.nm + ' the label is ' + v.size.join(' by ') + ' points in the picture, ' + v.red[0] + ' of red words and ' + v.dark[0] + ' of dark'); }
  return n + ' labels painted and read back'; }); };

module.exports = { withPage, askPaper, askGround, askBump, askOnce, askDiagonal };

/* PLANTED, each alone in a copy outside the repository, each red in its own sentence of the page run. In engine.js:
   B1: soonAt that reads x and y swapped; the name as the sign writes it; one language for all; 2000 ms; the message box never up, up and hidden, up and half off the screen, and its
   words read as markup; the ground changed as he is told. B2: the told mark not kept, and never forgotten; a rider told to get off first. B3 (and G1 and B1): the door's square opened;
   B3 alone: a diagonal's corners not asked, and the slide stopped at the doors.
   L2, in engine3d.js: the two lines swapped; the picture told by the theme's name, and without the theme; painted anew for every label; no width asked of a line; a mark-up taken out; the
   board behind the leaves, and upside down.
   All five: an engine that throws as it starts, and fronts refused at boot; each says so in its own name, in under a second.
   None could be red before the code it holds, which was there: only the plants turn them red. The page half of K1 is kept-fronts.js's, and its plants are at the foot of that file. */
