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
       construction on any commit whose engine is the base's; planted red in a copy (PLANTED, below).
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
       told at boot in red and draw nothing; and PLANZOOM {max: 99} is held to 6.
   4 · THE DIRECTORY LOOK (mq-v339, engine/engine.js grep "THE DIRECTORY LOOK OF THE MAP"), ON PAGES OF ITS OWN (never in any
       pack's content): PLANDIRECTORY true, with two buildings from outlines of different heights and colours planted on plain
       floor of the first panel (where it has room), and a tall one by the north edge of the second, BESIDE any the world
       declares itself (added to its OUTLINES as the engine reads them, so a world that declares its own with `const` takes
       them too; every one of its own still stands, and the planted ones as well). Nothing is told at boot;
       every place is taken, and zoom is on to 3 with no PLANZOOM. Every panel of the plan, and a room the plan does not draw made a panel for the asking, is drawn by the look,
       and the map shows it (at least half the panel's pixels unlike the engine's own tiles). Drawn alone, finer, by the
       engine's own function: each building stands up (its roof colour above its footprint and over it, its wall colour below
       the roof); the room is a floor plan (a wall over floor is, up the screen from its foot, floor, the wall's face, the
       wall's top, the top the lighter; a quarter of it at least in the floor's cream, or, in a room less than half floor
       (a narrow passage, mostly wall), at least half as much of it as its floor tiles are of it; a thing with floor round it a small flat
       shape with floor at its corner; its door gold). On the map as the player sees it (the live canvas, through the engine's
       own seam, a place with water made a panel for the asking): each planted building shows its roof colour and its wall
       colour, a road is road grey with its dashed middle where it is two tiles or more across, water is water blue and grass is
       grass green, where the tiles' letters put them. Two labels planted in a pale colour, each on a tall planted building
       (one in the first panel, one by the north edge of the second): each is written in the look's ink, in small capitals, and
       risen with its roof, and the one by the north edge stays inside its own panel. At zoom 1 and at the highest zoom every
       mark is tapped where it is drawn,
       through the canvas's own click handler with nothing on the screen over it (a mark outside the frame brought into it by
       standing the player beside it), and one by the mouse; the ◉ reaches as far on the screen at both, within a pixel.
       Closed, on two more pages: PLANDIRECTORY "yes" is told at boot in red, draws nothing and turns no zoom on; a name that is
       no place is told in red and dropped, and the good names are not told; PLANZOOM false keeps zoom off; a place with a
       drawing of its own (PLANDRAW) keeps it; and the look that throws leaves the engine's tiles, pixel for pixel, told once.
   5 · THE CHECK'S OWN SETTINGS, EVEN IN A GAME THAT DECLARES ITS OWN (2026-12-15; test/lib/setaside.js, whose header says how).
       On every page of 2, 3, 4, 4b and 6, PLANDRAW, PLANZOOM, PLANDIRECTORY and PLANPAGE are all four this check's own: the ones it plants,
       and the rest unset. A game that declares any of them in its own files has that one declaration set aside as the file is
       served, said aloud; once the page is up, each is read as the engine reads it and must be the check's own, or that page
       is a red naming it ("… so what this page asks of PLANZOOM was not asked"). Before any page, the renaming is asked of
       small files whose answer is known (setaside's selfCheck). The planting and the reading back go in pairs: a page given
       its settings by setaside's own() and opened without the words that say which page it is would be read back by no one,
       so it is a red of its own. 1 still asks its question only of a world that declares none of the four, as before, and
       says so where one does.
   6 · A PAGE OF ITS OWN ON THE MAP (PLANPAGE, mq-v380, engine/engine.js grep "A PAGE OF ITS OWN ON THE MAP"), in a file of its
       own, test/lib/mappage.js, called here: its sentences and its plants are written there.

   PLANTED, each in a copy outside the repository, and each red; written here on 2026-12-12 from the pull requests that made
   this check (178 and 181, both merged 2026-12-09) and the two that mended it (200 and 201, both merged 2026-12-11), where
   what each printed was recorded word for word.
   · The world's own drawing and its zoom (178): the unset map changed by a shade, the fold's shadow .13 to .14 ("60 of 60
     plans differ … 280 of 298 rows of pixels differ"); the engine never calling the world's drawing ("the engine never
     called the world's own drawing of its map", and "called 0 time(s)" from the closed page); zoom one step past its limit
     ("zoom up to 3 steps through [1,1.5,2.25,3,4.5]", "the zoom went outside its limits", and PLANZOOM {max: 99} "zooms to
     9, and it is held to 6"); the ring scaled with the zoom ("reaches 35.1 px on the screen at zoom 3 and 11.6 px at zoom
     1").
   · The directory look (181): the engine's labels drawn in the look's hand with no key ("60 of 60 plans differ … 73 of 298
     rows"); zoom on with the look and no PLANZOOM ("with the directory look and no PLANZOOM the map does not zoom, and it
     zooms"); the look skipping the first panel ("never called for st, a panel of the plan"); buildings drawn flat ("is not
     raised: above its footprint the look draws grass", and its roof colour where its south wall stands); walls flat and
     furniture filling its tile ("is not a raised strip on a floor", "is not a small flat shape on the floor"); doors in the
     floor's colour ("drawn as the floor, and a door is marked in gold"); a tap read without the zoom ("a tap on the mark
     drawn at 27,7 chose nothing", at zoom 1 and at 3); the ring growing with the zoom on the look ("reaches 30.3 px on the
     screen at zoom 3 and 11.7 px at zoom 1"); the closing undone ("PLANDIRECTORY "yes" was not told at boot in red", a bad
     name kept, "PLANZOOM false with the directory look still zooms", and the look drawn over a place's own PLANDRAW); a
     throw let out of the drawing ("threw out of the drawing of the map: a planted fault"). After review, five more: the
     look handed no outlines ("where its roof stands, and it is its roof colour"); roads read as floor ("a road is road grey
     in only 0 of 75 tile(s)", and "dashed along its middle in only 0 of 28 tile(s)"); water read as floor ("water is water
     blue in only 0 of 14 tile(s)"); a label that does not rise with its roof ("rises 0.0 px with a roof 12.6 px up"); the
     light-or-dark test flipped ("is written in #f2eee0, and a pale label is written in the look's ink #3b3328").
   · Mended since (200 and 201): the engine letting only one of two outlined buildings stand ("1 of the 2 buildings planted
     for the directory look stand"); the room's floor drawn grey ("only 0% of the room is drawn in the floor's cream, and 54%
     of its tiles are floor, so at least 25% is").
   · Its own settings (5, 2026-12-15): before it, a copy of the game whose config declared PLANZOOM {max:6} made this check
     blame the engine seven times ("zoom up to 3 steps through [1,1.5,2.25,3.375,5.0625,6], and it is [1, 1.5, 2.25, 3]")
     and pass PLANZOOM {max: 99} "held to 6" on the game's own 6. Its plants, the setting-aside undone among them, are
     written in test/lib/setaside.js. The closed page's open() called without its `where`, as a later page might be: red,
     "a page of this check's was given PLANDRAW, PLANZOOM, PLANDIRECTORY as its own settings (setaside's own) and opened
     without saying which page it is (open's `where`), so its files were served as they are and none of them was read
     back: whether they are this check's own on it was not asked". */
'use strict';
const path = require('path'), fs = require('fs');
const SA = require('./setaside.js');
/* the map's settings this check plants on its own pages: on each, all four are the check's own, planted or left unset (5) */
const MAPSET = ['PLANDRAW', 'PLANZOOM', 'PLANDIRECTORY', 'PLANPAGE'];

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

/* IN THE PAGE, PLANTING NOTHING: the first panel's world and another; and for the directory look, two places on plain floor of
   the first panel where a building from an outline may stand (3 × 2 tiles, no door's landing, no person's spot, a tile apart),
   a block on plain floor near the second panel's north edge, a room: the place the plan does not draw with the most wall,
   held only if it has a wall standing on floor, and the place the plan does not draw with the most water */
function dirSpots() {
  const id = planPanels()[0].world, other = Object.keys(WORLDS).find(k => k !== id) || null, w = WORLDS[id];
  const places = outlinePlaces().concat(arrivals()), isPlace = (x, y) => places.some(p => p.world === id && p.x === x && p.y === y);
  const free = (x, y) => x >= 0 && y >= 0 && x < w.W && y < w.H && w.rows0[y][x] === '.' && w.grid[y][x] === '.' && !isPlace(x, y);
  /* each block is three by two, and the row in front of it (south, nearer the eye) is plain floor too: anything raised there
     is drawn over the block's low south wall, as it should be, and the wall could not be asked about */
  const blocks = [];
  for (let y = 1; y + 2 <= w.H - 1 && blocks.length < 2; y++) for (let x = 0; x + 3 <= w.W && blocks.length < 2; x++) {
    let ok = true; for (let dy = 0; dy < 3 && ok; dy++) for (let dx = 0; dx < 3 && ok; dx++) ok = free(x + dx, y + dy);
    if (ok && blocks.every(b => x + 3 < b[0] || x > b[0] + 3 || y + 2 < b[1] || y > b[1] + 2)) blocks.push([x, y]); }
  /* and, in the second panel, a block on plain floor as near its north edge as there is (rows 0 to 2), for a tall building
     whose label would rise out of the panel into the one above it */
  const id2 = (planPanels()[1] || {}).world || null, w2 = id2 && WORLDS[id2];
  const free2 = (x, y) => !!w2 && x >= 0 && y >= 0 && x < w2.W && y < w2.H && w2.rows0[y][x] === '.' && w2.grid[y][x] === '.' && !places.some(p => p.world === id2 && p.x === x && p.y === y);
  let north = null;
  for (let y = 0; y <= 2 && w2 && !north; y++) for (let x = 0; x + 3 <= w2.W && !north; x++) {
    let ok = true; for (let dy = 0; dy < 2 && ok; dy++) for (let dx = 0; dx < 3 && ok; dx++) ok = free2(x + dx, y + dy);
    if (ok) north = [x, y]; }
  const drawn = new Set(planPanels().map(p => p.world));
  let room = null, most = 0;
  Object.keys(WORLDS).filter(k => !drawn.has(k)).forEach(k => { const r = WORLDS[k].rows; let n = 0, onFloor = false;
    r.forEach((row, y) => [...row].forEach((g, x) => { if (pdKind(g) === 'wall') { n++; if (r[y + 1] && r[y + 1][x] === '.') onFloor = true; } }));
    if (onFloor && n > most) { most = n; room = k; } });
  /* and the place the plan does not draw with the most water, for the asking whether water is drawn as water */
  let wet = null, wetN = 0;
  Object.keys(WORLDS).filter(k => !drawn.has(k)).forEach(k => { const n = WORLDS[k].rows.reduce((a, row) => a + [...row].filter(g => (TILES[g] || {}).kind === 'water').length, 0);
    if (n > wetN) { wetN = n; wet = k; } });
  return [id, other, { blocks, room, second: id2, north, wet, own: (OUTL[id] || []).length }];
}

/* IN THE PAGE: the directory look of world `id` alone, on a canvas of its own `k` times finer, by the engine's own drawing, and a
   reader of its pixels: px(x, y) the mean of 3 × 3 canvas pixels round x,y (px of the plan), named by the nearest of `names` */
function dirSolo(id, k) {
  const w = WORLDS[id], s = 10, c = document.createElement('canvas'); c.width = w.W * s * k; c.height = w.H * s * k;
  const g = c.getContext('2d', { willReadFrequently: true }); g.scale(k, k);
  planDirectory(g, { world: id, rows: Object.freeze(w.rows.slice()), W: w.W, H: w.H, outlines: JSON.parse(JSON.stringify(OUTL[id] || [])), s, zoom: 1, you: null, lang });
  const rgb = h => { const v = parseInt(h.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
  const px = (x, y, names) => { const d = g.getImageData(Math.round(x * k) - 1, Math.round(y * k) - 1, 3, 3).data, m = [0, 0, 0];
    for (let i = 0; i < 36; i += 4) { m[0] += d[i] / 9; m[1] += d[i + 1] / 9; m[2] += d[i + 2] / 9; }
    let best = null, bd = 1e9; Object.keys(names).forEach(n => { const q = rgb(names[n]), e = Math.hypot(m[0] - q[0], m[1] - q[1], m[2] - q[2]); if (e < bd) { bd = e; best = n; } });
    return best; };
  return { c, g, px, rgb };
}

/* IN THE PAGE: every mark on the plan tapped where it is drawn, at the zoom the map is at, through the canvas's own click
   handler (dispatched, so nothing on the street moves between the look and the tap), and nothing on the screen over it. A mark
   outside the frame is brought into it by standing the player on floor beside it, as the zoom centres on him; he is put back */
function dirTaps() {
  const cv = document.getElementById('mapcv'), s = 10, out = { n: 0, bad: [], moved: 0, none: [] };
  const keep = { world, px, py, fx, fy };
  const shot = q => { const V = planView, W = cv.width / V.k, H = cv.height / V.k - 18 - PLANTOP;
    const X = V.tx + (q.gx * s + s / 2) * V.z, Y = V.ty + (q.gy * s + s / 2) * V.z;
    if (X < 4 || Y < 4 || X > W - 4 || Y > H - 4) return null;
    const r = cv.getBoundingClientRect(), k = Math.min(r.width / cv.width, r.height / cv.height), dx = (r.width - cv.width * k) / 2, dy = (r.height - cv.height * k) / 2;
    return { x: r.left + dx + X * V.k * k, y: r.top + dy + (PLANTOP + Y) * V.k * k }; };
  try {
    planMarks().forEach(q => { out.n++; mapDest = null; drawTown();
      let at = shot(q);
      if (!at) {
        const pn = planPanels().find(p2 => q.gx >= p2.ox && q.gy >= p2.oy && q.gx < p2.ox + WORLDS[p2.world].W && q.gy < p2.oy + WORLDS[p2.world].H);
        if (pn) { const w = WORLDS[pn.world], mx = q.gx - pn.ox, my = q.gy - pn.oy; let spot = null;
          for (let r = 0; r <= 4 && !spot; r++) for (let y = my - r; y <= my + r && !spot; y++) for (let x = mx - r; x <= mx + r && !spot; x++)
            if (y >= 0 && x >= 0 && y < w.H && x < w.W && w.grid[y][x] === '.') spot = [x, y];
          if (spot) { world = pn.world; px = fx = spot[0]; py = fy = spot[1]; drawTown(); at = shot(q); out.moved++; } } }
      if (!at) { out.none.push(q.gx + ',' + q.gy); return; }
      const top = document.elementFromPoint(at.x, at.y);
      if (top !== cv) { out.bad.push('the mark drawn at ' + q.gx + ',' + q.gy + ' is under ' + (top ? top.tagName + (top.id ? '#' + top.id : '') : 'nothing on the screen')); return; }
      cv.dispatchEvent(new MouseEvent('click', { clientX: at.x, clientY: at.y, bubbles: true }));
      if (!mapDest || mapDest.gx !== q.gx || mapDest.gy !== q.gy) out.bad.push('a tap on the mark drawn at ' + q.gx + ',' + q.gy + ' chose ' + (mapDest ? mapDest.gx + ',' + mapDest.gy : 'nothing')); });
  } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; mapDest = null; drawTown(); }
  return out;
}

/* IN THE PAGE: the first mark inside the frame as the map stands, where it is on the screen, for a tap by the mouse; or null */
function dirFirst() {
  const cv = document.getElementById('mapcv'), s = 10; mapDest = null; drawTown();
  const V = planView, W = cv.width / V.k, H = cv.height / V.k - 18 - PLANTOP, r = cv.getBoundingClientRect();
  const k = Math.min(r.width / cv.width, r.height / cv.height), dx = (r.width - cv.width * k) / 2, dy = (r.height - cv.height * k) / 2;
  for (const q of planMarks()) { const X = V.tx + (q.gx * s + s / 2) * V.z, Y = V.ty + (q.gy * s + s / 2) * V.z;
    if (X > 20 && Y > 20 && X < W - 20 && Y < H - 20) return { x: r.left + dx + X * V.k * k, y: r.top + dy + (PLANTOP + Y) * V.k * k, gx: q.gx, gy: q.gy }; }
  return null;
}

/* IN THE PAGE: the map as it is on the screen (the canvas the player sees, drawn by drawTown at zoom 1, every panel through the
   engine's own seam, and a place with water the plan does not draw made a panel for the asking), read where the planted
   buildings, a road, water and grass are. Tiles are found from their letters and
   TILES, never through the look's own reading of them, so a look that reads a road as floor is caught. The plan's words are
   set aside while it is read (they are written over the ground, and are asked about on their own below); the marks stay, so a
   building is read at three points across it and the most of them counts. Each sample is the mean of 3 × 3 canvas pixels (one,
   on a road's thin dashed middle), named by the nearest of the colours asked about, each as the paper's own shade over the
   plan leaves it there (drawTown's vignette, the same gradient worked out here) and as a raised thing's soft shadow does */
function dirLive([id, wet]) {
  /* a world may have no words on its plan at all (TOWNLBL undeclared, as the test worlds): then there is nothing to set aside */
  const LBL = typeof TOWNLBL !== 'undefined' && Array.isArray(TOWNLBL) ? TOWNLBL : null;
  const cv = document.getElementById('mapcv'), g = cv.getContext('2d'), s = 10, P = PLANDIR, keep = LBL ? LBL.splice(0, LBL.length) : [];
  const added = wet && typeof TOWNPLAN !== 'undefined' && Array.isArray(TOWNPLAN) && !planPanelOf(wet) ?
    (TOWNPLAN.push({ world: wet, ox: 0, oy: Math.max(...planPanels().map(q => q.oy + WORLDS[q.world].H)) + 1 }), true) : false;
  let d, V, panels, drew, CVW, CVH;
  try { mapDest = null; drawTown(); V = planView; CVW = cv.width; CVH = cv.height; d = g.getImageData(0, 0, CVW, CVH).data; panels = planPanels(); drew = new Set(PLANDIRDREW); }
  finally { if (LBL) LBL.push(...keep); if (added) TOWNPLAN.pop(); drawTown(); }
  const CW = Math.max(...panels.map(q => q.ox + WORLDS[q.world].W)) * s, CH = Math.max(...panels.map(q => q.oy + WORLDS[q.world].H)) * s;
  const r0 = Math.min(CW, CH) * 0.32, r1 = Math.max(CW, CH) * 0.62;
  const rgb = h => { const v = parseInt(h.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
  const mix = (c, q, a) => c.map((v, i) => v * (1 - a) + q[i] * a), SH = (P.shadow.match(/[\d.]+/g) || []).map(Number);
  let last = '';
  const px = (X, Y, names, r) => { const cx = Math.round((V.tx + V.z * X) * V.k), cy = Math.round((PLANTOP + V.ty + V.z * Y) * V.k), m = [0, 0, 0]; let n = 0;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { if (x < 0 || y < 0 || x >= CVW || y >= CVH) continue;
      const i = (y * CVW + x) * 4; m[0] += d[i]; m[1] += d[i + 1]; m[2] += d[i + 2]; n++; }
    if (!n) return 'off the canvas'; m[0] /= n; m[1] /= n; m[2] /= n; last = 'rgb(' + m.map(Math.round).join(',') + ')';
    const t = Math.max(0, Math.min(1, (Math.hypot(X - CW / 2, Y - CH / 2) - r0) / (r1 - r0))) * 0.16;
    let best = null, bd = 1e9; Object.keys(names).forEach(k => { const c0 = rgb(names[k]);
      [c0, mix(c0, SH, SH[3])].forEach(c => { const q = mix(c, [58, 44, 20], t), e = Math.hypot(m[0] - q[0], m[1] - q[1], m[2] - q[2]); if (e < bd) { bd = e; best = k; } }); });
    return best; };
  const flat = { 'road': P.road, 'the road\'s line': P.roadLine, 'the floor': P.floor, 'the ground': P.ground, 'grass': P.grass, 'water': P.water, 'a bed': P.plant };
  const out = { buildings: [], road: { n: 0, ok: 0, bad: null }, dash: { n: 0, ok: 0, bad: null }, water: { n: 0, ok: 0, bad: null }, grass: { n: 0, ok: 0, bad: null } };
  const pn0 = planPanelOf(id);
  const most = (X0, X1, Y, names, want) => { const got = [0.25, 0.5, 0.75].map(f => [px(X0 + (X1 - X0) * f, Y, names, 1), last]), ok = got.filter(q => q[0] === want).length;
    return ok >= 2 ? want : got.filter(q => q[0] !== want).map(q => q[0] + ', ' + q[1]).join('; '); };
  (OUTL[id] || []).forEach(o => { const xs = o.pts.map(q => q[0]), ys = o.pts.map(q => q[1]), y0 = Math.min(...ys) * s, y1 = Math.max(...ys) * s, hh = o.h * P.K * s;
    const X0 = (Math.min(...xs) + pn0.ox) * s, X1 = (Math.max(...xs) + pn0.ox) * s, oy = pn0.oy * s;
    const names = { ...flat, 'its roof colour': olCap(o), 'its wall colour': o.wall };
    out.buildings.push({ h: o.h, roof: most(X0, X1, oy + (y0 + y1) / 2 - hh, names, 'its roof colour'), face: most(X0, X1, oy + y1 - Math.min(hh, y1 - y0) / 2, names, 'its wall colour') }); });
  const kindOf = c => c === '≈' || (TILES[c] || {}).kind === 'road' ? 'road' : c === '-' ? 'cross' : (TILES[c] || {}).kind;
  const tally = (t, got, want, at) => { t.n++; if (got === want) t.ok++; else if (!t.bad) t.bad = at + ' reads ' + got + ', ' + last; };
  panels.filter(q => drew.has(q.world)).forEach(q => { const w = WORLDS[q.world], r = w.rows, H = w.H, W = w.W;
    const k = (x, y) => (y >= 0 && y < H && x >= 0 && x < W) ? kindOf(r[y][x]) : '', on = (x, y) => k(x, y) === 'road' || k(x, y) === 'cross';
    const run = (x, y, dx, dy) => { let a = 0, b = 0; while (on(x - dx * (a + 1), y - dy * (a + 1))) a++; while (on(x + dx * (b + 1), y + dy * (b + 1))) b++; return [a, b]; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const kd = k(x, y), X = (x + q.ox) * s, Y = (y + q.oy) * s, at = q.world + ' ' + x + ',' + y;
      if (kd === 'road') { const [u, dn] = run(x, y, 0, 1), [l, rt] = run(x, y, 1, 0), across = u + dn + 1, along = l + rt + 1;
        if (across >= 2 && along >= across && along >= 3) { const c = (y - u) + across / 2;
          tally(out.road, px(X + s * 0.5, Y + s * 0.2, flat, 1), 'road', at);
          if (y < c && c <= y + 1) tally(out.dash, px(X + s * 0.45, (c + q.oy) * s, flat, 0), 'the road\'s line', at); }
        else if (along >= 2 && across > along && across >= 3) { const c = (x - l) + along / 2;
          tally(out.road, px(X + s * 0.2, Y + s * 0.5, flat, 1), 'road', at);
          if (x < c && c <= x + 1) tally(out.dash, px((c + q.ox) * s, Y + s * 0.45, flat, 0), 'the road\'s line', at); }
        else tally(out.road, px(X + s * 0.5, Y + s * 0.5, flat, 1), 'road', at); }
      else if (kd === 'water' && (x + y) % 3 !== 0) tally(out.water, px(X + s * 0.5, Y + s * 0.5, flat, 1), 'water', at);
      else if (kd === 'nature' && !SOLID.has(r[y][x]) && (x * 7 + y * 3) % 4 !== 0) tally(out.grass, px(X + s * 0.5, Y + s * 0.5, flat, 1), 'grass', at); } });
  return out;
}

/* IN THE PAGE: two labels planted in the pale colour a label for a dark building is written in, each on a tall building from an
   outline: one in the first panel, one in the second near its north edge, where a label rising with its roof would leave its
   panel for the one above. The map is drawn as the player sees it, and each label is read as the engine records it, with the
   fill it was written in (planWord, wrapped for the asking); then both are taken away and the map drawn again */
function dirLabels([a, b]) {
  const s = 10, V = planView, P = PLANDIR, rec = {}, real = planWord, L = [];
  const plant = (t, world, o, y) => { if (!o) return; const xs = o.pts.map(q => q[0]), ys = o.pts.map(q => q[1]);
    const l = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: Math.min(...ys) + y, s: 10, c: '#F2EEE0', en: t, es: t };
    if (world) l.world = world; L.push({ t, l, o, world }); TOWNLBL.push(l); };
  plant('PLANTED ON A ROOF', null, a && OUTL[a.world][a.i], 1.5);
  plant('PLANTED BY THE EDGE', b && b.world, b && OUTL[b.world][b.i], 1.2);
  planWord = (g2, t, x, y) => { const w = real(g2, t, x, y); if (L.some(q => q.t === t)) rec[t] = { ...w, fill: String(g2.fillStyle).toLowerCase() }; return w; };
  try { mapDest = null; drawTown(); }
  finally { planWord = real; L.forEach(q => { const i = TOWNLBL.indexOf(q.l); if (i >= 0) TOWNLBL.splice(i, 1); }); drawTown(); }
  return L.map(q => { const pn = q.world ? planPanelOf(q.world) : planPanels()[0];
    return { t: q.t, world: pn.world, h: q.o.h, sz: q.l.s, lift: V.z * q.o.h * P.K * s, base: V.ty + V.z * (q.l.y + pn.oy) * s, top: V.ty + V.z * pn.oy * s,
      ink: P.ink.toLowerCase(), got: rec[q.t] || null }; });
}

module.exports = async function mapSeamCheck({ browser, file, root, boot, rafs }) {
  const F = [], said = [], aside = new Map();
  /* 5 · the check's own settings on its own pages: the renaming that sets a game's own declaration aside, asked first */
  SA.selfCheck().forEach(m => F.push(m));
  const begin = async p => { await p.click('.classes button[data-c="architect"]'); await p.click('#begin');
    try { await p.waitForFunction(() => !document.getElementById('world').hidden, null, { timeout: 5000 }); } catch (e) { return false; }
    await rafs(p); return true; };
  /* `where`, on a page where the check plants the map's settings (each given by SA.own): a game's own declaration of any of them
     is set aside as its files are served, and once the page is up each must be the check's own, or it is a red (5). The two
     go together: a page given its settings by SA.own and opened without `where` would be served as it is and read back by
     no one, so that page is a red of its own, never a page that asked its questions unwatched */
  const open = async (ctx, errs, route, where) => { const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e.message).split('\n')[0]));
    const pass = route || (r => r.request().url().startsWith('file://') ? r.continue() : r.abort()), log = { done: [], bad: [] };
    await p.route('**', where ? SA.route(root, MAPSET, pass, log) : pass);
    await p.goto('file://' + file); await boot(p);
    if (where) { log.bad.forEach(m => F.push(where + ': ' + m)); log.done.forEach(d => aside.set(d.file + ':' + d.name, d));
      (await SA.held(p, MAPSET, where)).forEach(m => F.push(m)); }
    else { const kept = await p.evaluate(() => window.__setAsideKept ? Object.keys(window.__setAsideKept.values) : null);
      if (kept) F.push('a page of this check\'s was given ' + kept.join(', ') + ' as its own settings (setaside\'s own) and opened without saying which page it is (open\'s `where`), so its files were served as they are and none of them was read back: whether they are this check\'s own on it was not asked'); }
    return p; };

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
      const declared = await a.evaluate(() => [typeof PLANDRAW !== 'undefined' && 'PLANDRAW', typeof PLANZOOM !== 'undefined' && 'PLANZOOM', typeof PLANDIRECTORY !== 'undefined' && 'PLANDIRECTORY', typeof PLANPAGE !== 'undefined' && 'PLANPAGE'].filter(Boolean));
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

  /* where the plan's first panel is, read from a page that plants nothing; and, for the directory look (4), where two
     buildings from outlines may stand on plain floor of it, and a room the plan does not draw */
  let first = null, other = null, spots = null;
  { const c0 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    try { const p0 = await open(c0, []); [first, other, spots] = await p0.evaluate(dirSpots); }
    finally { await c0.close(); } }

  /* ---- 2 · a world that draws its own map and zooms ---- */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), errs = [];
    await SA.own(ctx, MAPSET, plant, [first, other, 'good']);
    try {
      const p = await open(ctx, errs, null, 'the page with a world\'s own drawing of its map');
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
          if (L.keys !== 'H,W,directory,lang,mark,outlines,rows,s,world,you,zoom') F.push('the world\'s drawing was handed ' + L.keys + ', and it is handed H,W,directory,lang,mark,outlines,rows,s,world,you,zoom');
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
    await SA.own(ctx, MAPSET, plant, [first, other, 'bad']);
    try {
      const p = await open(ctx, errs, null, 'the page with a faulty drawing of its map');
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

  /* ---- 4 · the directory look, on pages of its own (never in any pack's content) ---- */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), errs = [];
    const LOOK = [{ wall: '#9C5A3C', cap: '#E8C9A0', h: 1.2 }, { wall: '#5E7FA3', cap: '#BFD0E0', h: 3 }];
    const decl = spots && spots.blocks.length ? { [first]: spots.blocks.map(([x, y], i) => Object.assign({ pts: [[x, y], [x + 3, y], [x + 3, y + 2], [x, y + 2]] }, LOOK[i])) } : null;
    /* and a tall one by the north edge of the second panel, for a label that would rise out of it */
    const north = decl && spots.second && spots.north ? (([x, y]) => ({ pts: [[x, y], [x + 3, y], [x + 3, y + 2], [x, y + 2]], wall: '#7A6A8C', cap: '#D8CDE6', h: 8 }))(spots.north) : null;
    if (north) decl[spots.second] = [north];
    await SA.own(ctx, MAPSET, () => { window.PLANDIRECTORY = true; });
    /* the planted buildings go in BESIDE the world's own: an init script cannot reach a world's `const OUTLINES` (the page's
       own declaration shadows anything set on window before it), so they are added to it at the head of the engine, which
       reads OUTLINES as it loads; a world that declares none gets them as its OUTLINES, as before */
    const beside = decl ? '(function(d){if(typeof OUTLINES==="undefined"){window.OUTLINES=d;return;}' +
      'Object.keys(d).forEach(function(k){OUTLINES[k]=(OUTLINES[k]||[]).concat(d[k]);});})(' + JSON.stringify(decl) + ');\n' : '';
    const withBeside = r => { const u = r.request().url();
      if (!u.startsWith('file://')) return r.abort();
      if (!beside || !/\/engine\/engine\.js$/.test(u.split(/[?#]/)[0])) return r.continue();
      return r.fulfill({ contentType: 'text/javascript', body: beside + fs.readFileSync(require('url').fileURLToPath(u.split(/[?#]/)[0]), 'utf8') }); };
    try {
      const p = await open(ctx, errs, withBeside, 'the page with the directory look');
      if (!await begin(p)) F.push('the game did not start with the directory look planted, so it was not asked about');
      else {
        await p.evaluate('window.__dirSolo = ' + dirSolo.toString());
        const b = await p.evaluate(id => ({ told: (typeof mqLog !== 'undefined' ? mqLog : []).filter(e => e.kind === 'plan' || e.kind === 'outline').map(e => e.msg),
          on: PLANZ.on, levels: PLANZ.levels, missed: Object.keys(WORLDS).filter(k => !planDirWants(k)).sort().join(), stood: (OUTL[id] || []).length }), first);
        if (b.told.length) F.push('the directory look, planted with ' + (decl ? decl[first].length : 0) + ' building(s), was told at boot: ' + b.told[0]);
        if (b.missed) F.push('PLANDIRECTORY true leaves out ' + b.missed + ', and it is every place');
        if (!b.on || JSON.stringify(b.levels) !== JSON.stringify([1, 1.5, 2.25, 3])) F.push('with the directory look and no PLANZOOM the map ' + (b.on ? 'zooms through ' + JSON.stringify(b.levels) : 'does not zoom') + ', and it zooms through [1, 1.5, 2.25, 3]');
        if (decl && b.stood !== spots.own + decl[first].length) F.push((b.stood - spots.own) + ' of the ' + decl[first].length + ' buildings planted for the directory look stand' +
          (spots.own ? ', beside the ' + spots.own + ' of the world\'s own' : ''));
        await p.click('#mapbtn', { timeout: 15000 });
        await p.waitForFunction(() => !document.getElementById('mapov').hidden, null, { timeout: 3000 }).catch(() => {});
        /* every panel the plan draws is drawn by the look, and is what the map shows; and a room, made a panel here, is too */
        const pn = await p.evaluate(room => {
          const cv = document.getElementById('mapcv'), g = cv.getContext('2d'), s = 10, calls = {}, real = planDirectory, out = [];
          planDirectory = (gg, m) => { calls[m.world] = (calls[m.world] || 0) + 1; return real(gg, m); };
          const added = room && typeof TOWNPLAN !== 'undefined' && Array.isArray(TOWNPLAN) && !planPanelOf(room) ?
            (TOWNPLAN.push({ world: room, ox: 0, oy: Math.max(...planPanels().map(q => q.oy + WORLDS[q.world].H)) + 1 }), true) : false;
          try {
            drawTown();
            const V = planView, k = V.k;
            planPanels().forEach(q => { const w = WORLDS[q.world];
              const box = [Math.floor(q.ox * s * k), Math.floor((PLANTOP + q.oy * s) * k), Math.floor(w.W * s * k), Math.floor(w.H * s * k)];
              const mine = g.getImageData(...box).data;
              PLANDIRS.delete(q.world); drawTown(); const theirs = g.getImageData(...box).data; PLANDIRS.add(q.world); drawTown();
              let diff = 0; for (let i = 0; i < mine.length; i += 4) if (mine[i] !== theirs[i] || mine[i + 1] !== theirs[i + 1] || mine[i + 2] !== theirs[i + 2]) diff++;
              out.push({ world: q.world, calls: calls[q.world] || 0, diff, px: mine.length / 4, room: q.world === room }); });
          } finally { planDirectory = real; if (added) TOWNPLAN.pop(); drawTown(); }
          return out; }, spots && spots.room);
        pn.forEach(q => { if (!q.calls) F.push('the directory look was never called for ' + q.world + (q.room ? ' (a room, made a panel of the plan)' : '') + ', a panel of the plan');
          else if (q.diff < q.px * 0.5) F.push('the map shows the engine\'s own tiles where the directory look draws ' + q.world + ': only ' + q.diff + ' of ' + q.px + ' pixels differ from them'); });
        /* a building from an outline stands up: its roof, in its roof colour, above its own footprint, its south wall in the wall colour below it */
        const up = decl ? await p.evaluate(id => { const S = __dirSolo(id, 4), P = PLANDIR, s = 10;
          return (OUTL[id] || []).map(o => { const xs = o.pts.map(q => q[0]), ys = o.pts.map(q => q[1]), y0 = Math.min(...ys) * s, y1 = Math.max(...ys) * s, cx = (Math.min(...xs) + Math.max(...xs)) / 2 * s, hh = o.h * P.K * s;
            const names = { 'its roof colour': olCap(o), 'its wall colour': o.wall, 'the floor': P.floor, 'the ground': P.ground, 'grass': P.grass, 'road': P.road };
            return { h: o.h, above: S.px(cx, y0 - hh / 2, names), roof: S.px(cx, (y0 + y1) / 2 - hh, names), face: S.px(cx, y1 - Math.min(hh, y1 - y0) / 2, names) }; }); }, first) : [];
        up.forEach((o, i) => {
          if (o.above !== 'its roof colour') F.push('building ' + i + ' (' + o.h + ' tall) is not raised: above its footprint the look draws ' + o.above + ', and its roof stands there');
          if (o.roof !== 'its roof colour') F.push('building ' + i + ' (' + o.h + ' tall) has ' + o.roof + ' where its roof is drawn, and it is its roof colour');
          if (o.face !== 'its wall colour') F.push('building ' + i + ' (' + o.h + ' tall) shows ' + o.face + ' where its south wall stands below its roof, and it is its wall colour'); });
        if (!decl) said.push('COUNT-ONLY: the first panel has no plain floor for a building from an outline, so a raised building was not asked about');
        /* a room is a floor plan: cream floor, walls raised as strips with their tops lighter, furniture flat shapes, a door in gold */
        const room = spots && spots.room ? await p.evaluate(id => { const S = __dirSolo(id, 4), P = PLANDIR, s = 10, w = WORLDS[id], r = w.rows, L = P.lift * s;
          const col = { ...BASECOL, ...(typeof MAPCOL !== 'undefined' ? MAPCOL : {}) }, wall = (x, y) => !!r[y] && pdKind(r[y][x]) === 'wall', o = { id };
          let at = null;
          for (let y = 1; y < w.H - 2 && !at; y++) for (let x = 1; x < w.W - 1 && !at; x++)
            if (wall(x - 1, y) && wall(x, y) && wall(x + 1, y) && r[y + 1][x - 1] === '.' && r[y + 1][x] === '.' && r[y + 1][x + 1] === '.') at = [x, y];
          if (at) { const [x, y] = at, T = pdWallTones(r[y][x], col), n = { 'the wall\'s top': T.top, 'the wall\'s face': T.face, 'the floor': P.floor, 'the ground': P.ground };
            o.wall = { x, y, light: S.rgb(T.top).reduce((a, v) => a + v, 0) > S.rgb(T.face).reduce((a, v) => a + v, 0),
              top: S.px((x + 0.5) * s, (y + 0.5) * s - L, n), face: S.px((x + 0.5) * s, (y + 1) * s - L / 2, n), floor: S.px((x + 0.5) * s, (y + 1.3) * s, n) }; }
          const d = S.g.getImageData(0, 0, S.c.width, S.c.height).data, F0 = S.rgb(P.floor); let fl = 0, all = 0;
          for (let i = 0; i < d.length; i += 16) { all++; if (Math.hypot(d[i] - F0[0], d[i + 1] - F0[1], d[i + 2] - F0[2]) < 14) fl++; }
          o.floorShare = fl / all;
          /* how much of the room is floor by its letters: a room mostly wall (a passage) has less cream to show than a quarter */
          o.floorTiles = r.reduce((a, row) => a + [...row].filter(g => g === '.').length, 0) / (w.W * w.H);
          const free = (x, y) => !!r[y] && r[y][x] === '.';
          for (let y = 1; y < w.H - 1 && !o.thing; y++) for (let x = 1; x < w.W - 1 && !o.thing; x++) { const g = r[y][x];
            if (pdKind(g) === 'thing' && free(x - 1, y) && free(x + 1, y) && free(x, y - 1) && free(x, y + 1)) {
              const t = pdOk(col[g]) ? pdMix(col[g], P.cream, 0.35) : P.thing, n = { 'a flat shape': t, 'the floor': P.floor };
              o.thing = { g, x, y, middle: S.px((x + 0.5) * s, (y + 0.5) * s, n), corner: S.px((x + 0.06) * s + 0.4, (y + 0.06) * s + 0.4, n) }; } }
          const door = portalsOf(id)[0];
          if (door) o.door = { x: door.x, y: door.y, is: S.px((door.x + 0.5) * s, (door.y + 0.5) * s, { 'gold': P.gold, 'the floor': P.floor, 'the ground': P.ground, 'a wall': P.wallTop }) };
          return o; }, spots.room) : null;
        if (!room) said.push('COUNT-ONLY: no place the plan does not draw has a wall standing on floor, so a room drawn as a floor plan was not asked about');
        else {
          if (!room.wall) said.push('COUNT-ONLY: ' + room.id + ' has no run of three wall tiles over floor, so its raised wall was not asked about');
          else { const W2 = room.wall;
            if (!W2.light) F.push('in ' + room.id + ' the wall\'s top is no lighter than its face');
            if (W2.top !== 'the wall\'s top' || W2.face !== 'the wall\'s face' || W2.floor !== 'the floor') F.push('in ' + room.id + ' the wall at ' + W2.x + ',' + W2.y + ' is not a raised strip on a floor: up the screen from its foot the look draws ' + W2.floor + ', ' + W2.face + ', ' + W2.top + ', and it is the floor, the wall\'s face, the wall\'s top'); }
          const floorWant = Math.min(0.25, room.floorTiles / 2);
          if (room.floorShare < floorWant) F.push('in ' + room.id + ' only ' + Math.round(room.floorShare * 100) + '% of the room is drawn in the floor\'s cream, and ' +
            Math.round(room.floorTiles * 100) + '% of its tiles are floor, so at least ' + Math.round(floorWant * 100) + '% is');
          if (room.thing && (room.thing.middle !== 'a flat shape' || room.thing.corner !== 'the floor')) F.push('in ' + room.id + ' the thing "' + room.thing.g + '" at ' + room.thing.x + ',' + room.thing.y + ' is not a small flat shape on the floor: its middle is ' + room.thing.middle + ' and its corner ' + room.thing.corner);
          if (room.door && room.door.is !== 'gold') F.push('in ' + room.id + ' the door at ' + room.door.x + ',' + room.door.y + ' is drawn as ' + room.door.is + ', and a door is marked in gold'); }
        /* the map as the player sees it, not a drawing made for the asking: the planted buildings stand in their colours, a road
           is road with its dashed middle, water is water and grass is grass, where the tiles' letters put them */
        const live = await p.evaluate(dirLive, [first, spots && spots.wet]);
        live.buildings.forEach((o, i) => {
          if (o.roof !== 'its roof colour') F.push('on the map as it is shown, building ' + i + ' (' + o.h + ' tall) has ' + o.roof + ' where its roof stands, and it is its roof colour');
          if (o.face !== 'its wall colour') F.push('on the map as it is shown, building ' + i + ' (' + o.h + ' tall) has ' + o.face + ' where its south wall stands, and it is its wall colour'); });
        if (decl && !live.buildings.length) F.push('on the map as it is shown no building from an outline stands in ' + first + ', and ' + decl[first].length + ' were planted');
        const most = (t, what, want) => { if (!t.n) said.push('COUNT-ONLY: no panel of the plan has ' + what + ', so its colour on the map was not asked about');
          else if (t.ok * 2 <= t.n) F.push('on the map as it is shown, ' + what + ' is ' + want + ' in only ' + t.ok + ' of ' + t.n + ' tile(s) (' + t.bad + ')'); };
        most(live.road, 'a road', 'road grey'); most(live.dash, 'a road two tiles or more across', 'dashed along its middle'); most(live.water, 'water', 'water blue'); most(live.grass, 'grass', 'grass green');
        /* a label on a raised building, in a pale colour: written in the look's ink, in small capitals, risen with the roof; and one
           by the north edge of a lower panel kept inside its own panel */
        /* a world with no words on its plan (TOWNLBL undeclared) draws none, so there is no label to ask about: said, not passed */
        const words = await p.evaluate(() => typeof TOWNLBL !== 'undefined' && Array.isArray(TOWNLBL));
        if (decl && !words) said.push('COUNT-ONLY: this world has no words on its plan (no TOWNLBL), so how the directory look writes a label was not asked here');
        const lab = decl && words ? await p.evaluate(dirLabels, [{ world: first, i: decl[first].length - 1 }, north ? { world: spots.second, i: 0 } : null]) : [];
        lab.forEach(q => { const g = q.got, who = 'a pale label on a building ' + q.h + ' tiles tall in ' + q.world;
          if (!g) { F.push(who + ' was not written on the map'); return; }
          if (g.fill !== q.ink) F.push(who + ' is written in ' + g.fill + ', and a pale label is written in the look\'s ink ' + q.ink);
          if (g.fvc !== 'small-caps') F.push(who + ' is written in ' + (g.fvc === undefined ? 'letters whose case style the canvas does not say' : '"' + g.fvc + '" letters') + ', and the look writes small capitals');
          if (!(g.y < q.base - 0.5)) F.push(who + ' stands at ' + g.y.toFixed(1) + ' px on its own row (' + q.base.toFixed(1) + ' px), and it rises with the roof');
          if (q.world !== first) {
            if (q.base - q.lift - q.sz * 0.8 >= q.top) said.push('COUNT-ONLY: the label by the north edge of ' + q.world + ' would not reach the panel above, so keeping it in its panel was not asked about');
            else if (g.b[1] < q.top - 0.5) F.push(who + ', by its north edge, reaches ' + g.b[1].toFixed(1) + ' px, above the top of its panel at ' + q.top.toFixed(1) + ' px, into the panel above'); }
          else if (!(g.y <= q.base - q.lift / 2)) F.push(who + ' rises ' + (q.base - g.y).toFixed(1) + ' px with a roof ' + q.lift.toFixed(1) + ' px up'); });
        if (decl && words && !lab.length) F.push('no label was planted on a building for the directory look');
        if (decl && !north) said.push('COUNT-ONLY: the second panel has no plain floor by its north edge, so a label there was not asked about');
        /* every mark tapped at zoom 1 and at the highest zoom, the ◉ the same size at both */
        const taps = [], ring = [];
        const level = async (z) => { ring.push(await p.evaluate(ringPx));
          const one = await p.evaluate(dirFirst);
          if (one) { await p.mouse.click(one.x, one.y); const got = await p.evaluate(() => mapDest && [mapDest.gx, mapDest.gy]);
            if (!got || got[0] !== one.gx || got[1] !== one.gy) F.push('at zoom ' + z + ' a tap by the mouse on the mark drawn at ' + one.gx + ',' + one.gy + ' chose ' + (got ? got.join(',') : 'nothing'));
            await p.evaluate(() => { mapDest = null; drawTown(); }); }
          const t = await p.evaluate(dirTaps); taps.push(t);
          t.bad.forEach(m => F.push('at zoom ' + z + ', ' + m));
          if (t.none.length) F.push('at zoom ' + z + ' the mark(s) drawn at ' + t.none.join(' ') + ' could not be brought inside the frame to be tapped'); };
        await level(1);
        for (let i = 1; i < b.levels.length; i++) await p.click('#mapZoomIn');
        const zTop = await p.evaluate(() => planView.z);
        await level(zTop);
        if (ring[0] === null || ring[1] === null) F.push('the ◉ was not found on the directory look ' + (ring[0] === null ? 'at zoom 1' : 'at zoom ' + zTop) + ', so whether it keeps its size was not asked — that is not a pass');
        else if (Math.abs(ring[1] - ring[0]) > 1) F.push('on the directory look the ◉ reaches ' + ring[1].toFixed(1) + ' px on the screen at zoom ' + zTop + ' and ' + ring[0].toFixed(1) + ' px at zoom 1');
        if (!taps[0].n) said.push('COUNT-ONLY: the plan has no mark at the start of a game, so tapping one on the directory look was not asked about');
        if (!F.length) said.push('the directory look draws every panel (' + pn.map(q => q.world + (q.room ? ', a room made a panel' : '')).join(', ') + ') and the map shows it; '
          + up.length + ' building(s) from outlines stand raised, roof over wall, on the map as shown too; road grey on ' + live.road.ok + ' of ' + live.road.n + ' road tile(s), dashed on ' + live.dash.ok + ' of ' + live.dash.n
          + ', water on ' + live.water.ok + ' of ' + live.water.n + ', grass on ' + live.grass.ok + ' of ' + live.grass.n + '; ' + lab.length + ' pale label(s) on roofs in the look\'s ink, small capitals, risen'
          + (lab.length > 1 ? ', the one by a lower panel\'s north edge inside it' : '') + '; ' + (room ? room.id + ' is a floor plan (' + Math.round(room.floorShare * 100) + '% floor, walls raised with lighter tops' + (room.thing ? ', its "' + room.thing.g + '" a flat shape' : '') + (room.door ? ', its door gold' : '') + ')' : 'no room')
          + '; zoom on by itself to ' + zTop + '; ' + taps[0].n + ' mark(s) each chosen by a tap at zoom 1 and at ' + zTop + ' (' + taps[1].moved + ' brought into the frame), the ◉ ' + (ring[0] || 0).toFixed(1) + ' px and ' + (ring[1] || 0).toFixed(1) + ' px');
      }
      if (errs.length) F.push('the page with the directory look threw: ' + errs[0]);
    } finally { await ctx.close(); }
  }

  /* ---- 4b · the directory look, closed: a value that is no list, a name that is no place, PLANZOOM false, a world's own drawing first, and a throw ---- */
  for (const how of ['not a list', 'named']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), errs = [], own = spots && spots.second || other;
    await SA.own(ctx, MAPSET, ([how, first, own]) => { window.__own = 0;
      if (how === 'not a list') window.PLANDIRECTORY = 'yes';
      else { window.PLANDIRECTORY = [first, own, 'no-such-world'].filter(Boolean); window.PLANZOOM = false;
        if (own) window.PLANDRAW = { [own]: () => { window.__own++; } }; } }, [how, first, own]);
    try {
      const p = await open(ctx, errs, null, 'the page with a faulty directory look (' + how + ')');
      if (!await begin(p)) { F.push('the game did not start with a faulty directory look planted (' + how + ')'); continue; }
      const r = await p.evaluate(([first, own]) => {
        const told = () => (typeof mqLog !== 'undefined' ? mqLog : []).filter(e => e.kind === 'plan').map(e => ({ msg: e.msg, n: e.n, crit: e.crit }));
        const o = { boot: told(), dirs: [...PLANDIRS].sort().join(), on: PLANZ.on, ownOn: own ? planDirOn(own) : null };
        openMap(); o.btn = !!document.getElementById('mapZoomIn'); document.getElementById('mapov').hidden = true;
        o.ownCalls = window.__own; o.ownPanel = !!(own && planPanelOf(own));
        if (PLANDIRS.has(first)) { const cv = document.getElementById('mapcv'), g = cv.getContext('2d'), real = planDirectory; let threw = 0;
          planDirectory = () => { threw++; throw new Error('a planted fault'); };
          try { drawTown(); const a = Array.from(g.getImageData(0, 0, cv.width, cv.height).data); drawTown(); drawTown();
            PLANDIRS.delete(first); drawTown(); const b = Array.from(g.getImageData(0, 0, cv.width, cv.height).data); PLANDIRS.add(first);
            let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
            o.threw = threw; o.diff = d; o.same = a.length === b.length; o.after = told().filter(e => /threw/.test(e.msg)); }
          catch (e) { o.escaped = String(e && e.message || e).slice(0, 80); }
          finally { planDirectory = real; PLANDIRS.add(first); try { drawTown(); } catch (e) { /* told above */ } } }
        return o; }, [first, own]);
      const has = re => r.boot.find(e => re.test(e.msg));
      if (how === 'not a list') {
        if (!has(/PLANDIRECTORY is/) || !has(/PLANDIRECTORY is/).crit) F.push('PLANDIRECTORY "yes" was not told at boot in red');
        if (r.dirs) F.push('PLANDIRECTORY "yes" drew the directory look for ' + r.dirs);
        if (r.on || r.btn) F.push('PLANDIRECTORY "yes", which draws nothing, turned zoom on');
      } else {
        if (!has(/no-such-world/) || !has(/no-such-world/).crit) F.push('a PLANDIRECTORY name that is no place was not told at boot in red');
        if (r.boot.filter(e => !/no-such-world/.test(e.msg)).length) F.push('a good PLANDIRECTORY name was told at boot: ' + r.boot.filter(e => !/no-such-world/.test(e.msg))[0].msg);
        if (r.dirs !== [first, own].filter(Boolean).sort().join()) F.push('PLANDIRECTORY with a name that is no place kept ' + JSON.stringify(r.dirs) + ', and only the places it names are kept');
        if (r.on || r.btn) F.push('PLANZOOM false with the directory look still zooms' + (r.btn ? ', with buttons under the map' : ''));
        if (own && r.ownOn) F.push('a place with a drawing of its own (PLANDRAW) is drawn in the directory look as well');
        if (own && r.ownPanel && !r.ownCalls) F.push('the directory look took ' + own + ' from its own drawing (PLANDRAW), which was never called');
        if (r.escaped) F.push('a directory look that throws threw out of the drawing of the map: ' + r.escaped);
        else if (r.threw < 3) F.push('a directory look that throws was called ' + r.threw + ' time(s) in three drawings of the map');
        if (!r.escaped && (!r.after || r.after.length !== 1 || r.after[0].n !== 1 || !r.after[0].crit)) F.push('a directory look that throws was told ' + (r.after || []).reduce((n, e) => n + e.n, 0) + ' time(s) over three drawings, and it is told once, in red');
        if (!r.escaped && (!r.same || r.diff)) F.push('a directory look that throws leaves ' + r.diff + ' value(s) of the map unlike the engine\'s own tiles');
      }
      if (errs.length) F.push('the page with a faulty directory look (' + how + ') threw out of it: ' + errs[0]);
    } finally { await ctx.close(); }
  }
  if (!F.length) said.push('the directory look closed: "yes" told at boot in red and draws nothing, with no zoom; a name that is no place told in red and dropped; PLANZOOM false keeps zoom off; a place with its own drawing keeps it; a throw leaves the engine\'s tiles, told once');
  [...aside.values()].forEach(d => said.push('this game declares ' + d.name + ' itself (' + d.file + ', line ' + d.line + '): on this check\'s own pages it was set aside as the file was served, and the check\'s own ' + d.name + ' read in its place'));
  /* ---- 6 · a page of its own on the map ---- */
  F.push(...(await require('./mappage.js')({ browser, file, root, boot, rafs, MAPSET, drawEvery })).map(m => 'mappage: ' + m));
  said.forEach(m => console.log('  ' + (/^COUNT-ONLY/.test(m) ? '' : 'OK: mapseam: ') + m));
  return F;
};

module.exports.plant = plant;   /* the planted drawing, for a script that takes pictures of it */

/* ALONE: node test/lib/mapseam.js --index <shell> */
function alone(check, name, ok) {
  (async () => {
    const args = process.argv.slice(2), idx = args[args.indexOf('--index') + 1];
    if (!args.includes('--index') || !idx) { console.error('usage: node test/lib/' + name + '.js --index <path to an index.html>'); process.exit(2); }
    const { chromium } = require('playwright-core');
    const exe = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
      '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } })
      || (() => { try { return chromium.executablePath(); } catch (e) { return null; } })();
    if (!exe) { console.error('No Chromium found. Set CHROMIUM_PATH.'); process.exit(1); }
    const root = path.resolve(__dirname, '..', '..'), file = path.resolve(root, idx), browser = await chromium.launch({ executablePath: exe });
    const rafs = (p, n = 2) => p.evaluate(n => new Promise(r => { let k = 0; const t = setTimeout(r, 400); const f = () => { if (++k >= n) { clearTimeout(t); r(); } else requestAnimationFrame(f); }; requestAnimationFrame(f); }), n);
    const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 30000 }); await rafs(p); };
    let F;
    try { F = await check({ browser, file, root, boot, rafs, MAPSET, drawEvery }); } finally { await browser.close(); }
    if (F.length) { console.log('FAIL (' + idx + ')\n- ' + F.map(m => name + ': ' + m).join('\n- ')); process.exit(1); }
    console.log('OK — ' + idx + ': ' + ok);
  })().catch(e => { console.error('FAIL', e); process.exit(1); });
}
module.exports.alone = alone;   /* for a check that shares this one's run alone (test/lib/mappage.js) */
if (require.main === module) alone(module.exports, 'mapseam', 'a world that says nothing gets today\'s map, a world that draws its own and zooms is called and held to its limits, and the directory look draws every panel, raised, and is closed, and a world may be a page of its own');
