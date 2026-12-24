'use strict';
/* STEPPING DIAGONALLY, ONLY WHERE A WORLD ASKS — the check (engine/engine.js, grep "DIAGONAL STEPS"; mq-v388, slice 1: the
   person you steer, on open ground, with the keyboard and the on-screen pad).
   Run alone: `node test/lib/diagonal.js --index <shell> [--base <ref>]`; also from test/engine.smoke.js's rest part, beside the
   motorbike in 3D. Sentence 1 is plain node; the rest stand on pages of this check's own, where a small world of its own ("dg")
   is laid before the engine loads and DIAGTAKE is declared as a pack declares it. The clock is held and moved by hand, frame by
   frame, so no answer hangs on how fast the machine is; the keys are the browser's own, pressed and let go.

   1. THE RECORD AND THE TABLES. DIRS is the four straight ways and nothing else, word for word; the diagonals are a table beside
      it; docs/TAGS.md, docs/NEW-WORLD.md and scripts/pick-checks.js know the switch and this check.
   2. OFF WHERE NOTHING ASKS. With no DIAGTAKE: nobody is named, the pad has its four buttons and its blanks, and every open square
      of every world, stepped each of the four ways, answers as on the base's engine; and one long walk by real keys and the pad
      (one key, two held, let go in either order, W with shift let go first, on the motorbike) is the base's, frame by frame.
   3. A LIST WRITTEN WRONG (a word, a name in capitals, an object) turns nothing on and says one warning.
   4. TWO KEYS, ONE DIAGONAL SQUARE, in each of the four, in either order, and with the 3D camera a quarter turned; AT THE SAME
      PACE: squares a second on a diagonal within PACE of a straight walk's.
   5. SHUT, IT SLIDES OR STAYS. Two corners that touch refuse it and he stays; one shut corner, a shut square, a door's square and a
      door at the side each send him one straight step along whichever way is open, the key pressed last first.
   6. LETTING GO OF TWO KEYS A MOMENT APART adds no straight step, whichever is first and wherever in a step it falls, up to GAP ms;
      holding on to one of them walks that way after it.
   7. THE PAD'S CORNERS are four buttons, named in both languages, no two alike, each a real press to its own diagonal; the middle
      stays blank.
   8. WHAT STAYS FOUR-WAY: the drone flies and the motorbike rides straight under two keys and under a corner, with no page error,
      the motorbike facing the way it goes.
   9. A CONE KICKED ON A DIAGONAL goes on, or to a side, never between two things that touch and never back.
   10. HOW HE LOOKS: his flat picture on a diagonal is his side; his body in 3D turns 45 degrees.
   11. LEFT WITH KEYS DOWN (the page loses the keyboard): he stops, and the next key walks its own way alone.
   PLANTED (2026-12-24, each alone in a copy outside the repository, run there as `node test/lib/diagonal.js --index index.html`;
   all red, exit 1, with the first FAIL line it printed, cut short here): the switch and its table missing (the engine before): 2
   "the engine has no switch (DIAGON)"; root 2 taken out of the step's time: 4 "a diagonal walk goes 5.41 squares a second and a
   straight one 4.17"; both side squares left unasked: 5 "two corners that touch: … he went to 6,8"; one of the two enough: 5 "one
   shut corner: … he went to 11,8"; a door like any square: 5 "a door's square: … he went to 15,8"; no sliding: 5 "one shut corner:
   … he went to 10,7"; on by default: 2 "with no DIAGTAKE 1 kind(s) step diagonally"; the drone reading what is held: 8 "the drone
   under two keys went nowhere, stopped by an error"; the motorbike let through stepWay: 8 "he took 6 of 6 steps that are not
   straight"; no grace, or a repeated key ending it: 6; the cone's old three tries: 9; TURN turning a diagonal the wrong way: 4; the
   flat picture and the 3D body not told: 10; the page's loss of the keyboard unheard: 11; a corner's Spanish in English: 7. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const { packOwnOut } = require('./bike-boot.js');   /* a pack's own motorbike taken out of a page of a check's own, never copied */
const PACE = 0.02, GAP = 70, FRAME = 4;
/* the check's own world: open ground above; two corners that touch round (5,7)→(6,8); one wall at (10,8); a door, E, alone at (15,8) */
const DG = [
  '####################',
  '#..................#',
  '#..................#',
  '#..................#',
  '#..................#',
  '#..................#',
  '#..................#',
  '#.....#............#',
  '#....#....#....E...#',
  '#..................#',
  '#..................#',
  '####################',
];
const PREFIX = `;WORLD_DEFS.dg=${JSON.stringify(DG)};PORTALS.dg={E:{to:"dg",x:1,y:1,dir:"down"}};\n`;
const CLOCK = `(()=>{let now=1000,q=[];performance.now=()=>now;window.requestAnimationFrame=f=>q.push(f);
window.__tick=ms=>{now+=ms;const c=q;q=[];c.forEach(f=>f(now));};})();`;
const DIAG = { upleft: ['ArrowUp', 'ArrowLeft', -1, -1], upright: ['ArrowUp', 'ArrowRight', 1, -1], downleft: ['ArrowDown', 'ArrowLeft', -1, 1], downright: ['ArrowDown', 'ArrowRight', 1, 1] };
const PACKDIAG = /^([ \t]*)(?:const|let|var)[ \t]+DIAGTAKE[ \t]*=/gm;

/* ── 1 · in plain node ── */
function recordFaults() {
  const F = [], read = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return ''; } };
  const src = read('engine/engine.js');
  if (!src.split('\n').includes('const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};')) F.push('DIRS is not the four straight ways, word for word; the diagonals are a table beside it');
  if (!/^const DIAGS=/m.test(src)) F.push('engine/engine.js has no table of the four diagonals (const DIAGS=)');
  if (!read('docs/TAGS.md').split('\n').some(l => /^\| /.test(l) && l.includes('pack `DIAGTAKE`') && l.includes('`DIAGONAL STEPS`'))) F.push('docs/TAGS.md has no row for DIAGTAKE');
  const nw = read('docs/NEW-WORLD.md');
  if (!nw.split('\n').some(l => /\bPETPASS PLANTDIALS\b/.test(l) && /\bDIAGTAKE\b/.test(l))) F.push('docs/NEW-WORLD.md does not list DIAGTAKE among what a pack may declare');
  if (!nw.includes('**`DIAGTAKE`**')) F.push('docs/NEW-WORLD.md has no paragraph for DIAGTAKE');
  if (!read('scripts/pick-checks.js').includes("self: 'test/lib/diagonal.js'")) F.push('scripts/pick-checks.js has no row for test/lib/diagonal.js');
  return F;
}

/* ── in a page ── */
function setUp() {
  enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
  ['draw', 'troTick', 'dogUpdate', 'catUpdate', 'pigUpdate', 'loroTick', 'critUpdate', 'ballUpdate', 'dogThingsUpdate', 'wanderUpdate', 'fredCheck', 'petalMomentTick', 'save'].forEach(f => { if (typeof window[f] === 'function') window[f] = () => {}; });
  camSet('top');
  window.__put = (x, y, d) => { world = 'dg'; moving = false; held = null; mt = 0; px = fx = x; py = fy = y; dir = d || 'down'; portalHold = ''; portalT = warpT = 0; };
  window.__st = () => ({ x: px, y: py, dir, moving, held });
  /* n frames of ms each; every square he comes to, in order, and how far he went */
  window.__run = (n, ms) => { const o = { path: [], far: 0, ms: 0 }; let a = px + ',' + py, x = fx, y = fy;
    for (; n-- > 0;) { __tick(ms); const d = Math.hypot(fx - x, fy - y); if (d > 1e-9) { o.far += d; o.ms += ms; } x = fx; y = fy; const b = px + ',' + py; if (b !== a) { o.path.push([px, py, dir]); a = b; } } return o; };
}
/* every open square of every world, stepped each of the four ways by the engine's own step */
function everyStep() {
  const out = []; let n = 0; const keep = [checkTalk, toast, DICE.roll]; checkTalk = toast = () => {}; DICE.roll = () => 0.5;
  try { for (const id of Object.keys(WORLDS)) { const w = WORLDS[id];
    for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) { world = id; if (isSolid(x, y)) continue;
      for (const d of ['up', 'down', 'left', 'right']) { moving = false; px = fx = x; py = fy = y; dir = 'down'; warpT = 0; held = d; tryStep(); n++; out.push(px - x, py - y, dir[0], +moving); propsReset(); } } } }
  finally { [checkTalk, toast, DICE.roll] = keep; moving = false; held = null; }
  return { n, s: out.join('') };
}

async function diagonalCheck({ browser, file, boot, alone }) {
  const F = recordFaults(), said = [];
  const i = process.argv.indexOf('--base'), ref = i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : 'origin/main';
  let base = null; try { base = execFileSync('git', ['-C', ROOT, 'show', ref + ':engine/engine.js'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 }); }
  catch (e) { F.push('the engine at ' + ref + ' could not be read, so the switch-off page was held to nothing: fetch it first (git fetch origin), or name with --base a commit this clone holds'); }
  const open = async ({ take, engine, bike }) => {
    const pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), err = [], warns = [], hit = [];
    pp.on('pageerror', e => err.push(e.message.split('\n')[0])); pp.on('console', m => { if (/diag:/.test(m.text())) warns.push(m.text()); });
    if (alone) await pp.addInitScript({ content: '(()=>{const g=crypto.getRandomValues.bind(crypto);let first=true;crypto.getRandomValues=a=>{if(first&&a instanceof Uint32Array&&a.length===1){first=false;a[0]=12345;return a;}return g(a);};})();' });
    await pp.addInitScript({ content: CLOCK });
    await pp.route('**', r => { const u = r.request().url().split('?')[0], js = body => r.fulfill({ status: 200, contentType: 'text/javascript', body }); if (!u.startsWith('file://')) return r.abort();
      if (u.endsWith('/engine/boot.js')) return js((take ? 'const DIAGTAKE=' + take + ';\n' : '') + (bike ? 'const BIKEAT={world:"dg",x:3,y:2,turn:3};\n' : '') + PREFIX + fs.readFileSync(path.join(ROOT, 'engine/boot.js'), 'utf8'));
      if (engine && u.endsWith('/engine/engine.js')) return js(engine);
      if (/\/content\/[^?]*\.js$/.test(u)) { const s = fs.readFileSync(decodeURIComponent(u.slice(7)), 'utf8'), b = packOwnOut(u, hit) || s, d = b.replace(PACKDIAG, '$1const DIAGTAKE_OF_THE_PACK='); if (d !== s) return js(d); }
      return r.continue(); });
    await pp.goto('file://' + file); await boot(pp); await pp.evaluate(setUp);
    const g = { pp, err, warns, k: pp.keyboard, ev: (f, a) => pp.evaluate(f, a), put: (x, y, d) => pp.evaluate(a => __put(...a), [x, y, d]), run: (ms, f = FRAME) => pp.evaluate(a => __run(...a), [Math.round(ms / f), f]), st: () => pp.evaluate(() => __st()),
      down: async (...K) => { for (const k of K) await pp.keyboard.down(k); }, up: async (...K) => { for (const k of K) await pp.keyboard.up(k); },
      /* a corner or an arrow of the pad pressed as a finger presses it */
      press: async (d, ms) => { const b = await (await pp.$('.dpad button[data-d="' + d + '"]')).boundingBox(); await pp.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await pp.mouse.down(); const o = await g.run(ms); await pp.mouse.up(); return o; } };
    return g; };
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), sh = v => JSON.stringify(v);
  const pageErrs = (nm, g) => { if (g.err.length) F.push(nm + ': the page threw: ' + g.err[0].slice(0, 200)); };
  /* on the motorbike of this check's own page, by its own rule, and the movement over; false where this shell has no 3D camera */
  const mount = async g => { const on = await g.ev(() => { if (CAMS.indexOf('3d') < 0 || !window.THREE) return null; camSet('3d'); __put(2, 2, 'right'); return bikeSwap(true); }); if (on !== 'on') return on === null ? null : false; await g.run(1600, 16); return g.ev(() => !!bikeRidden()); };

  /* ── 2 · off where nothing asks ── */
  const walk = async g => { const log = []; const w = async ms => { log.push(await g.ev(n => { const o = []; for (; n-- > 0;) { __tick(16); o.push([fx, fy, px, py, dir, held, moving].join()); } return o; }, Math.round(ms / 16))); };
    await g.put(9, 5); for (const [a, b] of [['ArrowUp', 'ArrowRight'], ['KeyS', 'KeyA'], ['ArrowLeft', 'ArrowUp']]) { await g.down(a); await w(300); await g.down(b); await w(700); await g.up(a); await w(400); await g.down(a); await w(300); await g.up(a); await w(200); await g.up(b); await w(300); }
    await g.down('Shift', 'KeyD'); await w(300); await g.up('Shift', 'KeyD'); await w(300);
    await g.ev(() => { ctl = 'pad'; applyCtl(); }); await g.put(9, 5); for (const d of ['up', 'right', 'down', 'left']) { const b = await (await g.pp.$('.dpad button[data-d="' + d + '"]')).boundingBox(); await g.pp.mouse.move(b.x + 9, b.y + 9); await g.pp.mouse.down(); await w(400); await g.pp.mouse.up(); await w(100); }
    const m = await mount(g); log.push(m); if (m) { await g.down('ArrowRight'); await w(300); await g.down('ArrowDown'); await w(400); await g.up('ArrowDown'); await w(200); await g.up('ArrowRight'); await w(200); }
    return log; };
  { const off = await open({ bike: true });
    const s = await off.ev(() => ({ on: typeof DIAGON === 'undefined' ? null : DIAGON.size, pad: document.querySelectorAll('.dpad button[data-d]').length, blank: document.querySelectorAll('.dpad .blank').length }));
    if (s.on !== 0) F.push('with no DIAGTAKE ' + (s.on === null ? 'the engine has no switch (DIAGON)' : s.on + ' kind(s) step diagonally') + ', and nobody does until a world asks');
    if (s.pad !== 4 || s.blank !== 5) F.push('with no DIAGTAKE the pad has ' + s.pad + ' buttons and ' + s.blank + ' blanks, and it has 4 and 5');
    if (base) { const was = await open({ engine: base, bike: true }), [a, b] = [await off.ev(everyStep), await was.ev(everyStep)];
      if (a.n < 400) F.push('only ' + a.n + ' steps were asked of the worlds, too few to say they are the base\'s');
      if (a.s !== b.s) F.push('with no DIAGTAKE a single step is not ' + ref + '\'s: ' + a.n + ' steps asked and ' + b.n + ' there');
      const [c, d] = [await walk(off), await walk(was)], k = c.findIndex((v, j) => !eq(v, d[j]));
      if (k >= 0) { const f = Array.isArray(c[k]) ? c[k].findIndex((v, j) => v !== d[k][j]) : -1; F.push('with no DIAGTAKE a walk by the keys and the pad is not ' + ref + '\'s: at stretch ' + k + ', frame ' + f + ', ' + (f < 0 ? sh(c[k]) + ' and ' + sh(d[k]) : c[k][f] + ' and ' + d[k][f])); }
      if (c.includes(false)) F.push('the motorbike could not be got on, so the ride was not held to ' + ref + '\'s');
      said.push('off: ' + a.n + ' single steps and ' + c.flat().length + ' frames of a walk as ' + ref + (c.includes(null) ? ' (no 3D camera here, so no ride)' : ', a ride among them'));
      pageErrs(ref + '\'s page', was); await was.pp.close(); }
    pageErrs('with no DIAGTAKE', off); await off.pp.close(); if (s.on === null) return F; }

  /* ── 3 · a list written wrong ── */
  for (const t of ['"player"', '["Player"]', '{player:true}']) { const g = await open({ take: t }), n = await g.ev(() => DIAGON.size);
    if (n || g.warns.length !== 1 || !/^CRIT diag: DIAGTAKE /.test(g.warns[0])) F.push('DIAGTAKE=' + t + ': ' + n + ' kind(s) turned on and ' + g.warns.length + ' warning(s) said (' + (g.warns[0] || '') + '), and it turns nothing on and says one');
    pageErrs('DIAGTAKE=' + t, g); await g.pp.close(); }

  const g = await open({ take: '["player"]', bike: true }), { put, run, st, down, up, ev } = g;
  try {
    if (g.warns.length) F.push('DIAGTAKE=["player"] says a warning: ' + g.warns[0]);
    /* ── 4 ── */
    const pace = async (...K) => { await put(3, 3); await down(...K); const o = await run(2000); await up(...K); await run(500); return o.far / o.ms * 1000; };
    for (const [d, [a, b, x, y]] of Object.entries(DIAG)) for (const K of [[a, b], [b, a]]) { await put(9, 4); await down(...K); await run(100); const s = await st(); await up(...K); await run(500); const e = await st();
      if (s.x !== 9 + x || s.y !== 4 + y || s.dir !== d) F.push(K.join(' and ') + ' held on open ground: he went to ' + (s.x - 9) + ',' + (s.y - 4) + ' facing ' + s.dir + ', and it is one square ' + d);
      if (e.x !== s.x || e.y !== s.y || e.moving) F.push(K.join(' and ') + ' let go in the middle of a step: he ended at ' + e.x + ',' + e.y + ', and the step ends at ' + s.x + ',' + s.y); }
    const [p1, p2] = [await pace('ArrowRight'), await pace('ArrowDown', 'ArrowRight')];
    if (!(Math.abs(p2 / p1 - 1) <= PACE)) F.push('a diagonal walk goes ' + p2.toFixed(2) + ' squares a second and a straight one ' + p1.toFixed(2) + ', and they are the same pace');
    said.push('straight ' + p1.toFixed(2) + ' squares a second, diagonal ' + p2.toFixed(2));
    const turned = await ev(() => { if (CAMS.indexOf('3d') < 0 || !window.THREE) return null; camSet('3d'); const y0 = T3.yaw, bad = [];
      for (let q = 0; q < 4; q++) { T3.yaw = q * Math.PI / 2; Object.keys(DIAGS).forEach(d => { const v = d.startsWith('up') ? 'up' : 'down', h = d.slice(v.length), a = DIRS[worldDir(v)], b = DIRS[worldDir(h)], c = DIAGS[worldDir(d)]; if (!c || c[0] !== a[0] + b[0] || c[1] !== a[1] + b[1]) bad.push(d + ' at turn ' + q + ' goes ' + worldDir(d)); if (t3ScreenDir(worldDir(d)) !== d) bad.push(d + ' at turn ' + q + ' is seen as ' + t3ScreenDir(worldDir(d))); }); }
      T3.yaw = Math.PI / 2; return bad; });
    if (turned) { if (turned.length) F.push('with the camera turned, a diagonal is not its two straight ways together: ' + turned.join('; '));
      await put(9, 4); await down('ArrowUp', 'ArrowRight'); await run(100); const s = await st(); await up('ArrowUp', 'ArrowRight'); await run(500);
      if (s.x !== 8 || s.y !== 3) F.push('up and right, the camera a quarter turned: he went to ' + (s.x - 9) + ',' + (s.y - 4) + ', and up and right on the screen is -1,-1 there'); }
    await ev(() => { T3 && (T3.yaw = 0); camSet('top'); });

    /* ── 5 · [what, from, keys, where he stands after one step] ── */
    for (const [nm, at, K, to] of [['two corners that touch', [5, 7], ['ArrowDown', 'ArrowRight'], [5, 7]], ['the same two from below', [6, 8], ['ArrowUp', 'ArrowLeft'], [6, 8]],
      ['one shut corner', [10, 7], ['ArrowRight', 'ArrowDown'], [11, 7]], ['a shut square, right pressed last', [9, 7], ['ArrowDown', 'ArrowRight'], [10, 7]], ['a shut square, down pressed last', [9, 7], ['ArrowRight', 'ArrowDown'], [9, 8]],
      ['the wall of the world', [9, 1], ['ArrowRight', 'ArrowUp'], [10, 1]], ['a corner of the world', [1, 1], ['ArrowLeft', 'ArrowUp'], [1, 1]],
      ['a door\'s square', [14, 7], ['ArrowDown', 'ArrowRight'], [15, 7]], ['a door at the side', [15, 7], ['ArrowDown', 'ArrowRight'], [16, 7]]]) {
      await put(...at); await down(...K); await run(60); const s = await st(); await up(...K); await run(500);
      if (s.x !== to[0] || s.y !== to[1] || /../.test(['up', 'down', 'left', 'right'].includes(s.dir) ? '' : s.dir)) F.push(nm + ': from ' + at + ' with ' + K.join(' and ') + ' he went to ' + s.x + ',' + s.y + ' facing ' + s.dir + ', and it is ' + to + ', facing a straight way'); }

    /* ── 6 · let go of one, then the other `gap` ms later, at every phase of a step ── */
    { let asked = 0, stray = 0, first = null; const sweep = async gap => { let n = 0, bad = 0; for (const K of [['ArrowDown', 'ArrowRight'], ['ArrowRight', 'ArrowDown']]) for (let t = 340; t < 680; t += 34) {
        await put(3, 2); await down('ArrowDown', 'ArrowRight'); const a = await run(t); await up(K[0]); if (K[1] === 'ArrowRight') await down(K[1]); /* the last key pressed repeats, as a keyboard does */ const b = await run(gap); await up(K[1]); const c = await run(500), P = a.path.concat(b.path, c.path).filter(q => q[2].length < 6); n++;
        if (P.length) { bad++; first = first || K[0] + ' let go ' + t + ' ms in and ' + K[1] + ' ' + gap + ' ms after: ' + sh(P[0]); } } return [n, bad]; };
      const table = []; for (const gap of alone ? [20, 40, GAP, 120, 200] : [40, GAP]) { const [n, bad] = await sweep(gap); table.push(gap + ' ms ' + bad + ' of ' + n); if (gap <= GAP) { asked += n; stray += bad; } }
      if (stray) F.push('letting go of two keys up to ' + GAP + ' ms apart added a straight step ' + stray + ' times of ' + asked + ' (' + first + '; ' + table.join(', ') + ')');
      said.push('a stray straight step when two keys are let go apart by ' + table.join(', '));
      await put(3, 2); await down('ArrowDown', 'ArrowRight'); await run(500); await up('ArrowDown'); const o = await run(1500); await up('ArrowRight'); await run(500);
      if (o.path.filter(q => q[2] === 'right').length < 3) F.push('one of the two keys held on to: he took ' + o.path.length + ' steps in a second and a half after it, and he walks on that way'); }

    /* ── 7 · the pad ── */
    { await ev(() => { ctl = 'pad'; applyCtl(); }); const L = await ev(() => { const o = {}, l0 = lang; ['en', 'es'].filter(l => UI[l]).forEach(l => { lang = l; applyLang(); o[l] = [...document.querySelectorAll('.dpad button[data-d]')].filter(b => b.dataset.d in DIAGS).map(b => [b.dataset.d, b.getAttribute('aria-label'), b.textContent, getComputedStyle(b).visibility]); }); lang = l0; applyLang(); return { o, blank: document.querySelectorAll('.dpad .blank').length }; });
      const all = Object.values(L.o).flat(); if (all.some(b => !b[1] || !b[2] || b[3] !== 'visible') || Object.values(L.o).some(v => v.length !== 4) || new Set(all.map(b => b[1])).size !== all.length || L.blank !== 1) F.push('the pad\'s corners are ' + sh(L) + ', and they are four buttons seen, each named in each language, no two alike, round one blank');
      for (const [d, v] of Object.entries(DIAG)) { await put(9, 4); if (!L.o.en.some(b => b[0] === d)) continue; const o = await g.press(d, 100); await run(500); const s = await st(); if (s.x !== 9 + v[2] || s.y !== 4 + v[3] || s.moving) F.push('the pad\'s ' + d + ' corner pressed once: he went ' + sh(o.path) + ' and stands at ' + s.x + ',' + s.y + ', and it is one square ' + d); } }

    /* ── 9 · a cone, kicked down and right from (3,3): what is shut round it, where it goes ── */
    for (const [nm, shut, to] of [['nothing', [], [5, 5]], ['one corner', [[5, 4]], [4, 5]], ['two that touch', [[5, 4], [4, 5]], [4, 4]], ['the square ahead', [[5, 5]], [5, 4]]]) {
      const got = await ev(([shut, X]) => { __put(3, 3); const G = WORLDS.dg.grid, k = shut.concat([[4, 4]]).map(([x, y]) => [x, y, G[y][x]]), r = WORLDS.dg.rows.slice(); shut.forEach(([x, y]) => { G[y][x] = '#'; }); G[4][4] = 'C';
        const light = isLight('C'); kickProp(4, 4, 1, 1); const at = []; G.forEach((row, y) => row.forEach((c, x) => { if (c === 'C') at.push([x, y]); })); G.forEach(row => row.forEach((c, x) => { if (c === 'C') row[x] = '.'; })); k.forEach(([x, y, c]) => { G[y][x] = c; }); WORLDS.dg.rows = r; propEdits = []; return { light, at }; }, [shut]);
      if (!got.light) { said.push('a cone is nothing you kick here, so it was not asked'); break; }
      if (!eq(got.at, [to])) F.push('a cone kicked on a diagonal with ' + nm + ' shut round it went to ' + sh(got.at) + ', and it goes to ' + to); }

    /* ── 10 · how he looks ── */
    { const flat = await ev(() => { const P = (lk, d) => { const c = document.createElement('canvas'); c.width = c.height = 40; const now = Date.now; Date.now = () => 5000; try { drawPerson(c.getContext('2d'), 4, 4, lk, { dir: d }); } finally { Date.now = now; } return c.toDataURL(); }, bad = [];
        const me = look; if (P(me, 'left') === P(me, 'right')) return ['his left and his right are one picture, so nothing was asked']; ['upleft', 'downleft'].forEach(d => { if (P(me, d) !== P(me, 'left')) bad.push(d); }); ['upright', 'downright'].forEach(d => { if (P(me, d) !== P(me, 'right')) bad.push(d); }); return bad; });
      if (flat.length) F.push('his flat picture on a diagonal is not his side: ' + flat.join(', '));
      const yaw = await ev(() => { if (CAMS.indexOf('3d') < 0 || !window.THREE || !BODYON) return null; camSet('3d'); const o = {}; for (const d of Object.keys(DIAGS)) { __put(9, 4, d); for (let i = 0; i < 40; i++) { draw3d(); __tick(16); } if (!T3.body || !T3.bodyOn) return { none: true }; o[d] = Math.round(T3.body.rotation.y * 180 / Math.PI); } camSet('top'); return o; });
      if (!yaw) said.push('no 3D body in this shell, so its turn was not asked'); else if (!eq(yaw, { upleft: -135, upright: 135, downleft: -45, downright: 45 })) F.push('his body in 3D turns ' + sh(yaw) + ' degrees on the four diagonals, and it is -135, 135, -45 and 45'); }

    /* ── 11 ── */
    await put(9, 4); await down('ArrowUp', 'ArrowRight'); await run(100); await ev(() => window.dispatchEvent(new Event('blur'))); await run(500); const s1 = await st(); await run(500); const s2 = await st(); await down('ArrowDown'); await run(100); const s3 = await st(); await up('ArrowDown', 'ArrowUp', 'ArrowRight'); await run(500);
    if (s1.x !== s2.x || s1.y !== s2.y || s2.moving || s3.x !== s2.x || s3.y !== s2.y + 1) F.push('the page left with two keys down: he was at ' + s1.x + ',' + s1.y + ', then ' + s2.x + ',' + s2.y + ', and down took him to ' + s3.x + ',' + s3.y + '; he stops, and down is one square down');

    /* ── 8 · last, since it leaves him on the motorbike ── */
    { await put(9, 4); await ev(() => { camSet('top'); if (!droneUp()) Object.assign(DRONE, { on: true, land: false, want: 0, w: world, x: px, y: py, fx, fy, sx: px, sy: py, mt: 1, sdx: 1, sdy: 0 }); });
      const fly = async f => { const a = await ev(() => [DRONE.x, DRONE.y]); try { await f(); } catch (e) { return 'nowhere, stopped by an error: ' + String(e.message).split('\n')[0].slice(0, 120); } finally { await up('ArrowDown', 'ArrowRight'); await g.pp.mouse.up(); } const b = await ev(() => [DRONE.x, DRONE.y]); return [b[0] - a[0], b[1] - a[1]]; }, e0 = g.err.length;
      const a = await fly(async () => { await down('ArrowDown', 'ArrowRight'); await run(20); await up('ArrowDown', 'ArrowRight'); await run(600); }), b = await fly(async () => { await g.press('downleft', 20); await run(600); }), s = await st();
      if (!eq(a, [1, 0]) || !eq(b, [-1, 0]) || g.err.length > e0) F.push('the drone under two keys went ' + a + ' and under the pad\'s corner ' + b + (g.err.length > e0 ? ', and the page threw: ' + g.err[e0] : '') + '; it flies one straight square, right and then left');
      if (s.x !== 9 || s.y !== 4) F.push('the drone\'s keys walked him to ' + s.x + ',' + s.y);
      await ev(() => { dronePut(false); }); }
    { const m = await mount(g); if (m === null) said.push('no 3D camera in this shell, so the motorbike was not ridden'); else if (!m) F.push('the motorbike could not be got on, so two keys on it were not asked');
      else { const ride = async f => { const a = await ev(() => [px, py]), o = await f(), b = await ev(() => ({ at: bikeAt(), front: DIRS[BIKETURN[bikeAt().turn]] })); let q = a; const bad = o.path.filter(p => { const r = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) !== 1 || p[2].length > 5; q = p; return r; });
          return !o.path.length ? 'did not move' : bad.length ? 'took ' + bad.length + ' of ' + o.path.length + ' steps that are not straight (' + sh(bad[0]) + ')' : !eq([q[0], q[1]], [b.at.x, b.at.y]) ? 'left the motorbike behind' : !eq(b.front, await ev(() => DIRS[dir])) ? 'faces another way than he goes' : ''; };
        const a = await ride(async () => { await down('ArrowDown', 'ArrowRight'); const o = await run(700); await up('ArrowDown', 'ArrowRight'); await run(300); return o; }), b = await ride(async () => { const o = await g.press('downright', 300); await run(300); return o; });
        if (a) F.push('on the motorbike with two keys held he ' + a + '; it is ridden four ways'); if (b) F.push('on the motorbike with the pad\'s corner pressed he ' + b + '; it is ridden four ways'); } }
  } catch (e) { F.push('the switch-on page stopped the check: ' + String(e.message).split('\n')[0].slice(0, 200)); }
  pageErrs('with DIAGTAKE=["player"]', g); await g.pp.close();
  if (!F.length) console.log('  COUNT-ONLY: diagonal steps: ' + said.join('; '));
  return F;
}
module.exports = diagonalCheck;

if (require.main === module) (async () => {
  const args = process.argv.slice(2), idx = args.includes('--index') ? args[args.indexOf('--index') + 1] : 'index.html';
  const { chromium } = require('playwright-core');
  const C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {}
  if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
  if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; }
  const browser = await chromium.launch({ executablePath: exe }), file = path.resolve(ROOT, idx);
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 30000, polling: 50 }); await p.waitForTimeout(400); };
  let F; try { F = await diagonalCheck({ browser, file, boot, alone: true }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')]; }
  await browser.close();
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with diagonal steps.' : 'OK — diagonal steps: off where no world asks, and where one does, one square, the same pace, never between two corners that touch.');
  process.exitCode = F.length ? 1 : 0;
})();
