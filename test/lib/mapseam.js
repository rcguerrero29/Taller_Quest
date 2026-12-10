/* A WORLD'S OWN DRAWING OF ITS MAP, AND ZOOM ON THE MAP — the check (engine/engine.js, grep "A WORLD'S OWN DRAWING OF ITS
   MAP"), called by test/engine.smoke.js (grep `mapseam:`, in its part `map`) against whichever shell it is pointed at, and
   runnable alone, so a fault can be planted against this check without the rest of the suite:
     node test/lib/mapseam.js --index <path to an index.html>

   1 · A WORLD THAT SAYS NOTHING GETS TODAY'S MAP. The engine before this change (every file of engine/ at the commit this
       branch grew from, git merge-base with origin/main, read from git as test/engine.smoke.js reads it) and the engine under
       test open the same shell side by side, each starts a game, and both are put in the same state: the people where the
       first page has them, nothing chosen, at the start of a game and with every district open, in each language the world
       speaks. Standing in EVERY world in turn, the plan is drawn twice by each engine (the two must agree, or nothing here
       could be held) and the two engines' plans are held pixel for pixel, the whole canvas, its size included. Then the map
       is opened by its own function on each: the overlay holds the same elements on both, and no zoom button. Green by
       construction on any commit whose engine is the base's; planted red in a copy (see the pull request).
   2 · A WORLD THAT DRAWS ITS OWN MAP AND ZOOMS, ON A PAGE OF ITS OWN (never in any pack's content): the first panel of the
       plan is given a plain drawing (cream boxes raised a little, and made-up labels), and zoom up to 3. The map is opened
       with its real button. The engine must call the drawing, for that world, with a copy of its rows that cannot be changed,
       its size, its outlines, the scale, the zoom, where the player stands in it (and nothing where he is elsewhere) and the
       language, on a context moved to the panel's corner at the zoom; and what it draws must be what the map shows. The two
       zoom buttons carry names a screen reader reads and are reached by the keyboard: pressed with Enter and Space they step
       through 1, 1.5, 2.25 and 3 and no further, back down to 1 and no lower, each end saying so; at every level the plan is
       centred on where you are unless that would show past the paper's edge, the paper is never inside the frame, and the
       canvas has at least the screen's pixels. Only the ground grows: the ◉ reaches as far on the screen at zoom 3 as at
       zoom 1, within a pixel. A tap on a mark at the highest zoom chooses that mark.
   3 · CLOSED, ON A SECOND PAGE OF ITS OWN: a drawing that throws leaves its panel to the engine's own tiles, pixel for pixel,
       and is told once however often the map is drawn; a key that names no world, and one whose value is not a function, are
       told at boot in red and draw nothing; and PLANZOOM {max: 99} is held to 6. */
'use strict';
const path = require('path'), fs = require('fs');

/* the engine at the commit this branch grew from, as test/engine.smoke.js reads it; null where git or origin/main is missing */
function baseEngine(root) {
  const { execFileSync } = require('child_process');
  const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
  try {
    const base = git('merge-base', 'origin/main', 'HEAD').trim(), files = {};
    git('ls-tree', '--name-only', base, 'engine/').split('\n').filter(f => /\.js$/.test(f)).forEach(f => { files[f] = git('show', base + ':' + f); });
    if (!Object.keys(files).length) return null;
    const now = fs.readdirSync(path.join(root, 'engine')).filter(f => /\.js$/.test(f)).map(f => 'engine/' + f);
    const same = now.length === Object.keys(files).length && now.every(f => files[f] !== undefined && fs.readFileSync(path.join(root, f), 'utf8') === files[f]);
    return { base: base.slice(0, 7), files, same };
  } catch (e) { return null; }
}

/* IN THE PAGE: every world, both states, each language, the plan drawn twice; snap: the people as the other page has them */
function drawEvery(snap) {
  const out = { pics: {}, twice: true, snap: {}, grown: false, dom: null, zoomBtn: false, style: '' };
  const people = () => { const o = {}; Object.keys(WORLDS).forEach(id => { o[id] = (WORLDS[id].npcs || []).map(n => [n.x, n.y, n.fx, n.fy]); }); return o; };
  const put = s => Object.keys(s || {}).forEach(id => (WORLDS[id] ? WORLDS[id].npcs || [] : []).forEach((n, i) => { const v = s[id][i]; if (v) { n.x = v[0]; n.y = v[1]; n.fx = v[2]; n.fy = v[3]; } }));
  const keep = { world, px, py, fx, fy, mapDest, lang };
  const cv = document.getElementById('mapcv'), g = cv.getContext('2d', { willReadFrequently: true });
  const pic = () => { const W = cv.width, H = cv.height, d = g.getImageData(0, 0, W, H).data, rows = [];
    for (let y = 0; y < H; y++) { let h = 2166136261; const o = y * W * 4; for (let x = 0; x < W * 4; x++) h = Math.imul(h ^ d[o + x], 16777619) >>> 0; rows.push(h); }
    return { W, H, rows }; };
  const spot = id => { const w = WORLDS[id], cx = w.W >> 1, cy = w.H >> 1; let best = null, bd = 1e9;
    for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) { const c = (w.grid[y] || [])[x]; if (c === undefined || SOLID.has(c) || c === 'N') continue;
      const d = Math.abs(x - cx) + Math.abs(y - cy); if (d < bd) { bd = d; best = [x, y]; } }
    return best || [cx, cy]; };
  const langs = ['en', 'es'].filter(L => typeof UI !== 'undefined' && UI[L]);
  try {
    for (const grown of [false, true]) {
      if (grown) {
        if (typeof CHAPTERS === 'undefined' || !CHAPTERS.length || typeof applyGrowth !== 'function') break;
        CHAPTERS.forEach(c => (c.quests || []).forEach(i => done.add(i))); chSeen = CHAPTERS.length; applyGrowth(); out.grown = true; }
      const key = grown ? 'grown' : 'start';
      if (snap) put(snap[key]); out.snap[key] = snap ? snap[key] : people();
      const when = grown ? 'with every district open' : 'at the start of a game';
      for (const L of langs) { lang = L;
        Object.keys(WORLDS).sort().forEach(id => { const [x, y] = spot(id); world = id; px = fx = x; py = fy = y; mapDest = null;
          drawTown(); const a = pic(); drawTown(); const b = pic();
          if (a.rows.join() !== b.rows.join()) out.twice = false;
          out.pics['standing in ' + id + ' at ' + x + ',' + y + ', in ' + L + ', ' + when] = a; }); }
    }
  } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; mapDest = keep.mapDest; lang = keep.lang; }
  openMap();
  out.dom = [...document.querySelectorAll('#mapov *')].map(e => e.tagName + (e.id ? '#' + e.id : ''));
  out.zoomBtn = !!(document.getElementById('mapZoom') || document.getElementById('mapZoomIn') || document.getElementById('mapZoomOut'));
  out.style = cv.getAttribute('style') || '';
  document.getElementById('mapov').hidden = true;
  return out;
}

/* IN THE PAGE: how far the ◉'s violet reaches from its middle (where the zoom draws it), in CSS px of the screen, looked for round where the zoom draws
   the player (planHere, through planView); null where none of it is found */
function ringPx() {
  const cv = document.getElementById('mapcv'), g = cv.getContext('2d'), V = planView, dot = planHere(); if (!dot) return null;
  const k = V.k, x0 = k * (V.tx + V.z * (dot[0] * 10 + 5)), y0 = k * (PLANTOP + V.ty + V.z * (dot[1] * 10 + 5)), R = Math.ceil(30 * k);
  const X = Math.max(0, Math.floor(x0 - R)), Y = Math.max(0, Math.floor(y0 - R)), W = Math.min(cv.width - X, 2 * R), H = Math.min(cv.height - Y, 2 * R);
  const d = g.getImageData(X, Y, W, H).data, pts = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4;
    if (Math.abs(d[i] - 122) < 28 && Math.abs(d[i + 1] - 63) < 28 && Math.abs(d[i + 2] - 224) < 28) pts.push([X + x, Y + y]); }
  if (!pts.length) return null;
  /* from the ◉'s own middle, where the zoom puts it (a pixel's middle is half a pixel in): a word the ring is see-through
     over takes pixels off it, never its reach */
  const far = Math.max(...pts.map(q => Math.hypot(q[0] + 0.5 - x0, q[1] + 0.5 - y0)));
  return far * cv.getBoundingClientRect().width / cv.width;
}

/* IN THE PAGE, BEFORE THE PACK: the planted drawing for world `id`, and zoom. `mode` 'good' or 'bad' */
function plant([id, other, mode]) {
  window.__seam = { calls: [], threw: 0 };
  if (mode === 'good') {
    window.PLANZOOM = { max: 3 };
    window.PLANDRAW = { [id]: (g, m) => {
      const T = g.getTransform(), w = WORLDS[m.world];
      window.__seam.calls.push({ world: m.world, W: m.W, H: m.H, s: m.s, zoom: m.zoom, lang: m.lang, you: m.you,
        frozen: Object.isFrozen(m.rows), rows: m.rows.join('\n') === w.rows.join('\n') && m.rows !== w.rows,
        outlines: Array.isArray(m.outlines) ? m.outlines.length : -1, olWant: (typeof OUTL !== 'undefined' && OUTL[m.world] || []).length,
        keys: Object.keys(m).sort().join(','), T: [T.a, T.b, T.c, T.d, T.e, T.f] });
      try { m.rows.push('x'); } catch (e) { /* a frozen copy refuses, as it should */ }
      /* a plain placeholder: cream ground, boxes raised a little, made-up labels */
      const s = m.s, W = m.W * s, H = m.H * s;
      g.fillStyle = '#F3EAD2'; g.fillRect(0, 0, W, H);
      const boxes = [[0.06, 0.08, 0.36, 0.30, 'Hall A'], [0.52, 0.08, 0.40, 0.22, 'Kiosk'], [0.08, 0.52, 0.30, 0.36, 'Hall B'],
        [0.48, 0.44, 0.44, 0.44, 'Garden Court']];
      const lift = Math.max(2, s * 0.35);
      boxes.forEach(([x, y, bw, bh, name], i) => { const X = x * W, Y = y * H, BW = bw * W, BH = bh * H;
        g.fillStyle = '#CDBF9C'; g.fillRect(X + lift * 0.6, Y + lift, BW, BH);            /* its side, so it stands up a little */
        g.fillStyle = '#FBF5E4'; g.fillRect(X, Y, BW, BH);
        g.strokeStyle = '#8C7A52'; g.lineWidth = 1 / m.zoom; g.strokeRect(X, Y, BW, BH);
        g.fillStyle = '#4A3E22'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '700 ' + Math.max(3, Math.min(BW / 6, 9)) + 'px sans-serif'; g.fillText(name, X + BW / 2, Y + BH / 2);
        if (m.zoom >= 2) { g.font = '600 ' + Math.max(2, Math.min(BW / 10, 4)) + 'px sans-serif'; g.fillText('Unit ' + (i + 1), X + BW / 2, Y + BH / 2 + 6); } });
    } };
  } else {
    window.PLANZOOM = { max: 99 };
    const D = { [id]: () => { window.__seam.threw++; throw new Error('a planted fault'); }, 'no-such-world': () => {} };
    if (other) D[other] = 7;
    window.PLANDRAW = D;
  }
}

module.exports = async function mapSeamCheck({ browser, file, root, boot, rafs }) {
  const F = [], said = [];
  const begin = async p => { await p.click('.classes button[data-c="architect"]'); await p.click('#begin');
    try { await p.waitForFunction(() => !document.getElementById('world').hidden, null, { timeout: 5000 }); } catch (e) { return false; }
    await rafs(p); return true; };
  const open = async (ctx, errs, route) => { const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e.message).split('\n')[0]));
    await p.route('**', route || (r => r.request().url().startsWith('file://') ? r.continue() : r.abort()));
    await p.goto('file://' + file); await boot(p); return p; };

  /* ---- 1 · a world that says nothing gets today's map ---- */
  const before = baseEngine(root);
  if (!before) F.push('the engine before this change cannot be read here (no git, or no origin/main), so whether a world that says nothing still gets today\'s map was not asked — that is not a pass');
  else {
    const cA = await browser.newContext({ viewport: { width: 390, height: 844 } }), cB = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const eA = [], eB = [], eng = require('url').pathToFileURL(path.join(root, 'engine')).href + '/';
    try {
      const a = await open(cA, eA);
      const b = await open(cB, eB, r => { const u = r.request().url();
        if (u.startsWith(eng)) { const f = 'engine/' + decodeURIComponent(u.slice(eng.length).split(/[?#]/)[0]);
          return before.files[f] === undefined ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: before.files[f] }); }
        return u.startsWith('file://') ? r.continue() : r.abort(); });
      const declared = await a.evaluate(() => [typeof PLANDRAW !== 'undefined' && 'PLANDRAW', typeof PLANZOOM !== 'undefined' && 'PLANZOOM'].filter(Boolean));
      if (declared.length) said.push('this world declares ' + declared.join(' and ') + ', so the map it draws is its own: the question of a world that says nothing is asked of every other shell');
      else if (!await begin(a) || !await begin(b)) F.push('the game did not start on both engines, so the map of a world that says nothing was not held against the engine before this change' + (eB.length ? ' (the engine before it threw: ' + eB[0] + ')' : ''));
      else {
        const now = await a.evaluate(drawEvery, null), was = await b.evaluate(drawEvery, now.snap);
        if (!now.twice || !was.twice) F.push('the plan is not drawn the same twice in a row by ' + (!now.twice ? 'this engine' : 'the engine at ' + before.base) + ', so whether it changed cannot be asked — the difference would be the clock');
        else {
          const keys = Object.keys(now.pics), off = [];
          keys.forEach(k => { const x = now.pics[k], y = was.pics[k];
            if (!y) { off.push(k + ': the engine at ' + before.base + ' drew no plan there'); return; }
            if (x.W !== y.W || x.H !== y.H) { off.push(k + ': the plan is ' + x.W + '×' + x.H + ' px, and the engine at ' + before.base + ' drew it ' + y.W + '×' + y.H); return; }
            const rows = x.rows.map((h, i) => h !== y.rows[i] ? i : -1).filter(i => i >= 0);
            if (rows.length) off.push(k + ': ' + rows.length + ' of ' + x.H + ' rows of pixels differ from the engine at ' + before.base + ', the first row ' + rows[0]); });
          if (off.length) F.push('a world that says nothing does not get today\'s map: ' + off.length + ' of ' + keys.length + ' plans differ — ' + off.slice(0, 3).join('; ') + (off.length > 3 ? ' …' : ''));
          if (now.dom.join('|') !== was.dom.join('|')) F.push('a world that says nothing opens a map whose overlay holds ' + now.dom.filter(e => !was.dom.includes(e)).join(', ') + ' beyond what the engine at ' + before.base + ' showed (and lacks ' + (was.dom.filter(e => !now.dom.includes(e)).join(', ') || 'nothing') + ')');
          if (now.zoomBtn) F.push('a world that says nothing about zoom has zoom buttons on its map');
          if (now.style !== was.style) F.push('a world that says nothing draws its plan\'s canvas with style "' + now.style + '", where the engine at ' + before.base + ' gave it "' + was.style + '"');
          if (!F.length) said.push(keys.length + ' plans of a world that says nothing (every world stood in, ' + (now.grown ? 'at the start and with every district open' : 'at the start: this world grows no districts') + ', in each language), each the same pixel for pixel as the engine at ' + before.base + (before.same ? ' (its files are this engine\'s, byte for byte, so this could not have failed)' : '') + ', and the overlay the same, with no zoom button');
        }
      }
      if (eA.length) F.push('the page on this engine threw while the map was drawn: ' + eA[0]);
    } finally { await cA.close(); await cB.close(); }
  }

  /* where the plan's first panel is, read from a page that plants nothing */
  let first = null, other = null;
  { const c0 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    try { const p0 = await open(c0, []); [first, other] = await p0.evaluate(() => { const id = planPanels()[0].world; return [id, Object.keys(WORLDS).find(k => k !== id) || null]; }); }
    finally { await c0.close(); } }

  /* ---- 2 · a world that draws its own map and zooms ---- */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), errs = [];
    await ctx.addInitScript(plant, [first, other, 'good']);
    try {
      const p = await open(ctx, errs);
      if (!await begin(p)) F.push('the game did not start with a world\'s own drawing of its map planted, so it was not asked about');
      else {
        const boot1 = await p.evaluate(() => (typeof mqLog !== 'undefined' ? mqLog : []).filter(e => e.kind === 'plan').map(e => e.msg));
        if (boot1.length) F.push('a good drawing and a good zoom were told at boot: ' + boot1[0]);
        await p.click('#mapbtn', { timeout: 15000 });
        await p.waitForFunction(() => !document.getElementById('mapov').hidden, null, { timeout: 3000 }).catch(() => {});
        const r = await p.evaluate(id => {
          const o = { calls: window.__seam.calls.length, last: window.__seam.calls[window.__seam.calls.length - 1] || null };
          const pn = planPanels().find(q => q.world === id), V = planView;
          o.here = world === id ? { x: fx, y: fy } : null; o.lang = lang; o.V = V; o.ox = pn.ox; o.oy = pn.oy; o.top = PLANTOP;
          o.W = WORLDS[id].W; o.H = WORLDS[id].H;
          /* what the map shows in the panel, against the engine's own tiles there */
          const cv = document.getElementById('mapcv'), g = cv.getContext('2d'), k = V.k, s = 10;
          const box = [Math.floor(pn.ox * s * k), Math.floor((PLANTOP + pn.oy * s) * k), Math.floor(WORLDS[id].W * s * k), Math.floor(WORLDS[id].H * s * k)];
          const grab = () => Array.from(g.getImageData(box[0], box[1], box[2], box[3]).data);
          const mine = grab(), f = PLANDRAWS[id];
          delete PLANDRAWS[id]; drawTown(); const theirs = grab(); PLANDRAWS[id] = f; drawTown();
          let diff = 0; for (let i = 0; i < mine.length; i += 4) if (mine[i] !== theirs[i] || mine[i + 1] !== theirs[i + 1] || mine[i + 2] !== theirs[i + 2]) diff++;
          o.diff = diff; o.px = mine.length / 4;
          /* and standing in the world, where it is told where you are */
          const keep = { world, px, py, fx, fy };
          world = id; px = fx = 1; py = fy = 1; drawTown(); const c2 = window.__seam.calls[window.__seam.calls.length - 1]; o.youIn = c2 && c2.you; o.youWant = { x: fx, y: fy };
          world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; drawTown();
          return o; }, first);
        const L = r.last;
        if (!r.calls || !L) F.push('the engine never called the world\'s own drawing of its map');
        else {
          const want = { world: first, W: r.W, H: r.H, s: 10, zoom: 1, lang: r.lang };
          Object.keys(want).forEach(k => { if (L[k] !== want[k]) F.push('the world\'s drawing was handed ' + k + ' ' + JSON.stringify(L[k]) + ', and it is ' + JSON.stringify(want[k])); });
          if (L.keys !== 'H,W,lang,outlines,rows,s,world,you,zoom') F.push('the world\'s drawing was handed ' + L.keys + ', and it is handed H,W,lang,outlines,rows,s,world,you,zoom');
          if (!L.rows) F.push('the world\'s drawing was not handed a copy of the world\'s rows as they stand');
          if (!L.frozen) F.push('the world\'s drawing was handed rows it can change');
          if (L.outlines !== L.olWant) F.push('the world\'s drawing was handed ' + L.outlines + ' outline(s), and the world has ' + L.olWant);
          if (JSON.stringify(L.you) !== JSON.stringify(r.here)) F.push('the world\'s drawing was told the player stands at ' + JSON.stringify(L.you) + ', and he stands ' + (r.here ? 'at ' + JSON.stringify(r.here) : 'in another world'));
          if (JSON.stringify(r.youIn) !== JSON.stringify(r.youWant)) F.push('standing in the world, its drawing was told the player stands at ' + JSON.stringify(r.youIn) + ', and he stands at ' + JSON.stringify(r.youWant));
          const V = r.V, near = (x, y) => Math.abs(x - y) < 1e-6, T = L.T;
          const tw = [V.k * V.z, 0, 0, V.k * V.z, V.k * (V.tx + r.ox * 10 * V.z), V.k * (r.top + V.ty + r.oy * 10 * V.z)];
          if (!T.every((v, i) => near(v, tw[i]))) F.push('the world\'s drawing was handed a context at [' + T.join(', ') + '], and the panel\'s corner at the zoom is [' + tw.join(', ') + ']');
          if (r.diff < r.px * 0.5) F.push('the map shows the engine\'s own tiles where the world draws its own: only ' + r.diff + ' of ' + r.px + ' pixels of the panel differ from them');
        }
        /* the buttons, by the keyboard */
        const st = () => p.evaluate(() => { const i = document.getElementById('mapZoomIn'), o = document.getElementById('mapZoomOut'), d = e => e && e.getAttribute('aria-disabled');
          const c = window.__seam.calls[window.__seam.calls.length - 1], V = planView, dot = planHere(), cv = document.getElementById('mapcv');
          const W = cv.width / V.k, H = cv.height / V.k - 18 - PLANTOP, r = cv.getBoundingClientRect();
          return { z: V.z, tx: V.tx, ty: V.ty, k: V.k, W, H, dot, inD: d(i), outD: d(o), callZ: c && c.zoom, levels: PLANZ.levels, at: planZoomAt,
            sharp: cv.width >= r.width * devicePixelRatio - 1 || (V.k + 1) * Math.max(W, H + 18 + PLANTOP) > 4096, cw: cv.width, rw: r.width * devicePixelRatio }; });
        const btns = await p.evaluate(() => ['mapZoomIn', 'mapZoomOut'].map(id => { const b = document.getElementById(id); if (!b) return { id, none: true };
          b.focus(); return { id, tag: b.tagName, type: b.type, name: (b.getAttribute('aria-label') || '').trim(), tab: b.tabIndex, dis: b.disabled, focus: document.activeElement === b,
            shown: !!b.offsetParent && b.getBoundingClientRect().width >= 40 && b.getBoundingClientRect().height >= 40 }; }));
        btns.forEach(b => { if (b.none) { F.push('a world that asks for zoom has no ' + b.id + ' on its map'); return; }
          if (b.tag !== 'BUTTON' || b.type !== 'button') F.push(b.id + ' is not a button (' + b.tag + ' ' + b.type + ')');
          if (!b.name) F.push(b.id + ' has no name a screen reader reads');
          if (b.tab < 0 || b.dis || !b.focus) F.push(b.id + ' cannot be reached by the keyboard (tabIndex ' + b.tab + (b.dis ? ', disabled' : '') + (b.focus ? '' : ', focus refused') + ')');
          if (!b.shown) F.push(b.id + ' is not shown at least 40 px square'); });
        if (btns.some(b => b.name) && btns[0].name === btns[1].name) F.push('the two zoom buttons are named alike, "' + btns[0].name + '"');
        const seen = [], ends = [];
        const look = async how => { const s = await st(); seen.push(s.z);
          if (s.callZ !== s.z) F.push('after ' + how + ' the world\'s drawing was last handed zoom ' + s.callZ + ', and the map is at ' + s.z);
          if (s.tx > 1e-6 || s.tx < s.W - s.W * s.z - 1e-6 || s.ty > 1e-6 || s.ty < s.H - s.H * s.z - 1e-6) F.push('after ' + how + ' (zoom ' + s.z + ') the frame shows past the paper\'s edge (moved ' + s.tx + ',' + s.ty + ')');
          if (s.dot) { const X = s.tx + (s.dot[0] * 10 + 5) * s.z, Y = s.ty + (s.dot[1] * 10 + 5) * s.z;
            const cx = Math.abs(X - s.W / 2) < 0.01 || Math.abs(s.tx) < 1e-6 || Math.abs(s.tx - (s.W - s.W * s.z)) < 1e-6;
            const cy = Math.abs(Y - s.H / 2) < 0.01 || Math.abs(s.ty) < 1e-6 || Math.abs(s.ty - (s.H - s.H * s.z)) < 1e-6;
            if (!cx || !cy) F.push('after ' + how + ' (zoom ' + s.z + ') the plan is not centred on where you are: you are drawn at ' + X.toFixed(1) + ',' + Y.toFixed(1) + ' of ' + s.W + '×' + s.H + ', and no edge of the paper holds it there'); }
          if (!s.sharp) F.push('at zoom ' + s.z + ' the plan\'s canvas is ' + s.cw + ' px wide on ' + Math.round(s.rw) + ' px of screen');
          return s; };
        let s0 = await look('opening the map');
        const ring1 = await p.evaluate(ringPx);
        if (s0.z !== 1) F.push('the map opens at zoom ' + s0.z + ', and it opens on the whole plan, 1');
        if (s0.outD !== 'true' || s0.inD !== 'false') F.push('at the whole plan, zoom out says aria-disabled ' + s0.outD + ' and zoom in ' + s0.inD + ': out is at its end, in is not');
        await p.focus('#mapZoomOut'); await p.keyboard.press('Enter'); s0 = await look('zoom out pressed at the whole plan');
        if (s0.z !== 1) F.push('zoom out at the whole plan went to ' + s0.z);
        await p.focus('#mapZoomIn');
        for (const key of ['Enter', 'Space', 'Enter', 'Enter', 'Space']) { await p.keyboard.press(key); ends.push(await look('zoom in pressed with ' + key)); }
        const top = ends[ends.length - 1], ring3 = await p.evaluate(ringPx);
        /* the ◉ keeps its size on the screen whatever the zoom: only the ground is drawn larger */
        if (ring1 === null || ring3 === null) F.push('the ◉ was not found on the map ' + (ring1 === null ? 'at zoom 1' : 'at zoom 3') + ', so whether it keeps its size was not asked — that is not a pass');
        else if (Math.abs(ring3 - ring1) > 1) F.push('the ◉ reaches ' + ring3.toFixed(1) + ' px on the screen at zoom 3 and ' + ring1.toFixed(1) + ' px at zoom 1: it grows with the zoom and covers what a closer look should show');
        if (JSON.stringify(top.levels) !== JSON.stringify([1, 1.5, 2.25, 3])) F.push('zoom up to 3 steps through ' + JSON.stringify(top.levels) + ', and it is [1, 1.5, 2.25, 3]');
        if (JSON.stringify(ends.map(e => e.z)) !== JSON.stringify([1.5, 2.25, 3, 3, 3])) F.push('zoom in pressed five times by the keyboard went ' + ends.map(e => e.z).join(' → ') + ', and it is 1.5 → 2.25 → 3 → 3 → 3');
        if (top.inD !== 'true' || top.outD !== 'false') F.push('at zoom 3 zoom in says aria-disabled ' + top.inD + ' and zoom out ' + top.outD + ': in is at its end, out is not');
        /* a tap on a mark at the highest zoom chooses it */
        /* where no mark is inside the frame from where the player stands, he is stood on floor of the panel's world within
           three tiles of one (and put back after), so the tap is always asked where the world has a mark at all */
        const tap = await p.evaluate(id => { const cv = document.getElementById('mapcv'), s = 10;
          const inFrame = () => { const V = planView, W = cv.width / V.k, H = cv.height / V.k - 18 - PLANTOP; mapDest = null;
            return planMarks().map(q => ({ q, X: V.tx + (q.gx * s + s / 2) * V.z, Y: V.ty + (q.gy * s + s / 2) * V.z }))
              .filter(o => o.X > 20 && o.Y > 20 && o.X < W - 20 && o.Y < H - 20); };
          let m = inFrame(), moved = null;
          if (!m.length) { const pn = planPanels().find(q => q.world === id), w = WORLDS[id];
            for (const q of planMarks()) { const mx = q.gx - pn.ox, my = q.gy - pn.oy; if (mx < 0 || my < 0 || mx >= w.W || my >= w.H) continue;
              for (let r = 1; r <= 3 && !moved; r++) for (let y = my - r; y <= my + r && !moved; y++) for (let x = mx - r; x <= mx + r && !moved; x++)
                if (y >= 0 && x >= 0 && y < w.H && x < w.W && w.rows[y][x] === '.' && w.grid[y][x] === '.') moved = [x, y];
              if (moved) break; }
            if (moved) { window.__seamKeep = { world, px, py, fx, fy }; world = id; px = fx = moved[0]; py = fy = moved[1]; drawTown(); m = inFrame(); } }
          if (!m.length) return null;
          const V = planView, r = cv.getBoundingClientRect(), k = Math.min(r.width / cv.width, r.height / cv.height), dx = (r.width - cv.width * k) / 2, dy = (r.height - cv.height * k) / 2;
          const o = m[0];
          return { x: r.left + dx + o.X * V.k * k, y: r.top + dy + (PLANTOP + o.Y) * V.k * k, gx: o.q.gx, gy: o.q.gy, moved }; }, first);
        if (!tap) said.push('COUNT-ONLY: at zoom 3 no mark of this world was inside the frame, even with the player stood beside one, so a tap there was not asked about');
        else { await p.mouse.click(tap.x, tap.y);
          const got = await p.evaluate(() => mapDest && [mapDest.gx, mapDest.gy]);
          if (!got || got[0] !== tap.gx || got[1] !== tap.gy) F.push('at zoom 3 a tap on the mark drawn at ' + tap.gx + ',' + tap.gy + ' chose ' + (got ? got.join(',') : 'nothing'));
          await p.evaluate(() => { const k = window.__seamKeep; if (k) { world = k.world; px = k.px; py = k.py; fx = k.fx; fy = k.fy; delete window.__seamKeep; } mapDest = null; drawTown(); }); }
        /* clicked with force at the end too: aria-disabled is what a screen reader hears, and the button still takes a press */
        await p.focus('#mapZoomOut');
        const downs = []; for (let i = 0; i < 5; i++) { await p.click('#mapZoomOut', { force: true }); downs.push((await look('zoom out clicked')).z); }
        if (JSON.stringify(downs) !== JSON.stringify([2.25, 1.5, 1, 1, 1])) F.push('zoom out clicked five times from 3 went ' + downs.join(' → ') + ', and it is 2.25 → 1.5 → 1 → 1 → 1');
        if (Math.max(...seen) > 3 || Math.min(...seen) < 1) F.push('the zoom went outside its limits: from ' + Math.min(...seen) + ' to ' + Math.max(...seen) + ', and they are 1 and 3');
        if (!F.length) said.push('the world\'s drawing of its own panel (' + first + ') called with all it needs, shown on the map, and zoom by both buttons from the keyboard through 1, 1.5, 2.25 and 3 and no further, centred on where you are, inside the paper, at ' + s0.k + ' canvas px a px of the plan, the ◉ ' + (ring1 || 0).toFixed(1) + ' px on the screen at zoom 1 and ' + (ring3 || 0).toFixed(1) + ' px at zoom 3' + (tap ? ', a tap at zoom 3 choosing its mark' : ''));
      }
      if (errs.length) F.push('the page with a world\'s own drawing threw: ' + errs[0]);
    } finally { await ctx.close(); }
  }

  /* ---- 3 · closed ---- */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), errs = [];
    await ctx.addInitScript(plant, [first, other, 'bad']);
    try {
      const p = await open(ctx, errs);
      if (!await begin(p)) F.push('the game did not start with a faulty drawing of its map planted, so it was not asked about');
      const r = await p.evaluate(id => {
        const told = () => (typeof mqLog !== 'undefined' ? mqLog : []).filter(e => e.kind === 'plan').map(e => ({ msg: e.msg, n: e.n, crit: e.crit }));
        const o = { boot: told(), levels: PLANZ.levels };
        const cv = document.getElementById('mapcv'), g = cv.getContext('2d');
        drawTown(); const a = Array.from(g.getImageData(0, 0, cv.width, cv.height).data); drawTown(); drawTown();
        o.threw = window.__seam.threw; o.after = told();
        const f = PLANDRAWS[id]; delete PLANDRAWS[id]; drawTown(); const b = Array.from(g.getImageData(0, 0, cv.width, cv.height).data); PLANDRAWS[id] = f;
        let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
        o.diff = d; o.same = a.length === b.length; o.drawn = Object.keys(PLANDRAWS);
        return o; }, first);
      const has = (L, re) => L.find(e => re.test(e.msg));
      if (!has(r.boot, /no-such-world/) || !has(r.boot, /no-such-world/).crit) F.push('a PLANDRAW key that names no world was not told at boot in red');
      if (other && (!has(r.boot, /is not a function/) || !has(r.boot, /is not a function/).crit)) F.push('a PLANDRAW value that is not a function was not told at boot in red');
      if (r.drawn.join() !== first) F.push('a PLANDRAW with faults kept ' + JSON.stringify(r.drawn) + ' to draw, and only ' + first + ' is a world with a function');
      if (r.threw < 3) F.push('a drawing that throws was called ' + r.threw + ' time(s) in three drawings of the map');
      const t = r.after.filter(e => /threw/.test(e.msg));
      if (t.length !== 1 || t[0].n !== 1 || !t[0].crit) F.push('a drawing that throws was told ' + t.reduce((n, e) => n + e.n, 0) + ' time(s) in ' + t.length + ' line(s) over three drawings, and it is told once, in red');
      if (!r.same || r.diff) F.push('a drawing that throws leaves ' + r.diff + ' value(s) of the map unlike the engine\'s own tiles');
      if (r.levels[r.levels.length - 1] !== 6) F.push('PLANZOOM {max: 99} zooms to ' + r.levels[r.levels.length - 1] + ', and it is held to 6');
      if (errs.length) F.push('the page with a faulty drawing threw out of it: ' + errs[0]);
      if (!F.length) said.push('closed: a drawing that throws leaves the engine\'s own tiles and is told once; a key naming no world' + (other ? ' and a value that is not a function are' : ' is') + ' told at boot in red; PLANZOOM {max: 99} held to 6');
    } finally { await ctx.close(); }
  }
  said.forEach(m => console.log('  ' + (/^COUNT-ONLY/.test(m) ? '' : 'OK: mapseam: ') + m));
  return F;
};

module.exports.plant = plant;   /* the planted drawing, for a script that takes pictures of it */

/* ALONE: node test/lib/mapseam.js --index <shell> */
if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2), idx = args[args.indexOf('--index') + 1];
    if (!args.includes('--index') || !idx) { console.error('usage: node test/lib/mapseam.js --index <path to an index.html>'); process.exit(2); }
    const { chromium } = require('playwright-core');
    const exe = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
      '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } })
      || (() => { try { return chromium.executablePath(); } catch (e) { return null; } })();
    if (!exe) { console.error('No Chromium found. Set CHROMIUM_PATH.'); process.exit(1); }
    const root = path.resolve(__dirname, '..', '..'), file = path.resolve(root, idx), browser = await chromium.launch({ executablePath: exe });
    const rafs = (p, n = 2) => p.evaluate(n => new Promise(r => { let k = 0; const t = setTimeout(r, 400); const f = () => { if (++k >= n) { clearTimeout(t); r(); } else requestAnimationFrame(f); }; requestAnimationFrame(f); }), n);
    const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 30000 }); await rafs(p); };
    let F;
    try { F = await module.exports({ browser, file, root, boot, rafs }); } finally { await browser.close(); }
    if (F.length) { console.log('FAIL (' + idx + ')\n- ' + F.map(m => 'mapseam: ' + m).join('\n- ')); process.exit(1); }
    console.log('OK — ' + idx + ': a world that says nothing gets today\'s map, and a world that draws its own and zooms is called and held to its limits');
  })().catch(e => { console.error('FAIL', e); process.exit(1); });
}
