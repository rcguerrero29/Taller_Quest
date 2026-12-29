'use strict';
/* THE SQUARE YOU STOOD ON, AFTER A RELOAD (engine/engine.js, grep "THE SQUARE YOU STOOD ON").
   Run alone: `node test/lib/save-place.js [--index <shell>]`; also from test/engine.smoke.js. On a page of its own, where a world 100
   squares wide and 80 deep ("sp") and a small one ("ss") are laid before the engine loads, as a pack lays them.

   1. WHERE HE STOOD. Saved, reloaded and Continue really pressed: he is in the same place on the same square, on the last open square of
      the wide world, just past its 64th across and just past it down, and in the small one.
   2. WHAT A SAVE MAY SAY. In the wide world, a number past its last square is brought back to that square, one under none to the first, and
      what is no number is the place a new game starts from; the same by a link somebody else wrote.
   3. AS IT WAS. In every world of the game no wider and no deeper than 64, in the small one, in a place nobody has and in names every object
      answers to, each of these comes out as it always did: rounded, and held between 0 and 63.
   The faults planted are at the foot of the file. */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const W = 100, H = 80, rows = (w, h) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x && y && x < w - 1 && y < h - 1 ? '.' : '#').join(''));
const LAID = ';WORLD_DEFS.sp=' + JSON.stringify(rows(W, H)) + ';WORLD_DEFS.ss=' + JSON.stringify(rows(20, 12)) + ';\n';

async function savePlace({ browser, file, boot }) {
  const F = [], pp = await browser.newPage({ viewport: { width: 480, height: 800 } }), err = [];
  pp.on('pageerror', e => err.push(e.message.split('\n')[0]));
  try {
    await pp.route('**', r => { const u = r.request().url().split('?')[0].split('#')[0]; if (!u.startsWith('file://')) return r.abort();
      if (u.endsWith('/engine/boot.js')) return r.fulfill({ status: 200, contentType: 'text/javascript', body: LAID + fs.readFileSync(path.join(ROOT, 'engine/boot.js'), 'utf8') }); return r.continue(); });
    await pp.goto('file://' + file); await boot(pp);
    const laid = await pp.evaluate(() => ['sp', 'ss'].map(w => WORLDS[w] && [WORLDS[w].W, WORLDS[w].H, SOLID.has('.'), SOLID.has('#')].join()).join(' '));
    if (laid !== W + ',' + H + ',false,true 20,12,false,true') return ['the two worlds of this check were not laid (' + laid + '), so nothing was asked'];
    for (const [w, x, y] of [['sp', W - 2, H - 2], ['sp', 64, 20], ['sp', 20, 64], ['ss', 18, 10]]) {
      const kept = await pp.evaluate(([w, x, y]) => { heroName = heroName || 'Ana'; world = w; px = fx = x; py = fy = y; return save() && JSON.parse(localStorage.getItem(SK('1'))); }, [w, x, y]);
      if (!kept || kept.w !== w || kept.px !== x || kept.py !== y) { F.push('1 · where he stood: ' + w + ' ' + x + ',' + y + ' could not be saved (' + JSON.stringify(kept && [kept.w, kept.px, kept.py]) + '), so nothing was asked'); continue; }
      await pp.reload(); await boot(pp); await pp.click('#continueBtn', { timeout: 30000 });
      try { await pp.waitForFunction(() => !document.getElementById('world').hidden, null, { timeout: 30000 }); } catch (e) { F.push('1 · where he stood: Continue did not open the world'); }
      const got = await pp.evaluate(() => [world, px, py]); if (String(got) !== String([w, x, y])) F.push('1 · where he stood: he stood in ' + w + ' at ' + x + ',' + y + ', reloaded and pressed Continue, and is in ' + got[0] + ' at ' + got[1] + ',' + got[2]); }
    const r = await pp.evaluate(() => { const O = { sp: [], link: [], old: [], n: 0, small: 0 }, ask = (w, v) => { const s = sanitizeSave({ n: 'Ana', w, px: v, py: v }); return [s.px, s.py]; };
      const V = [['past every square', 1e9], ['one past the last', 100], ['the last', 99], ['under none', -7], ['a half', 70.4], ['words that are a number', '71'], ['words', 'x'], ['nothing', undefined], ['no number', NaN], ['a number with no end', Infinity], ['an object', {}], ['a list of two', [70, 71]], ['markup', '<b>70</b>']];
      V.forEach(([why, v]) => O.sp.push([why, ...ask('sp', v)]));
      /* the same by a link: what it says goes through the reader a link goes through */
      const keep = location.href; [1e9, 70, '<b>'].forEach(v => { history.replaceState(null, '', '#save=' + b64u(JSON.stringify({ v: 1, l: 'en', s: { n: 'Ana', w: 'sp', px: v, py: v } }))); const p = readPass(); O.link.push(p && p.s ? [p.s.w, p.s.px, p.s.py] : null); }); history.replaceState(null, '', keep);
      /* as it was, worked out here */
      const was = (v, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(0, Math.min(63, Math.round(v))) : d; }, many = V.map(q => q[1]).concat([...Array(70).keys()]);
      Object.keys(WORLDS).filter(w => WORLDS[w].W <= 64 && WORLDS[w].H <= 64).concat('nowhere', '__proto__', 'constructor', '', 'x'.repeat(50), 7).forEach(w => { O.small++; many.forEach(v => { O.n++; const g = ask(w, v), e = [was(v, 10), was(v, 11)]; if (String(g) !== String(e)) O.old.push([String(w).slice(0, 14), String(v), g, e]); }); });
      const home = WORLDS[PL.home]; O.home = [home.W, home.H]; return O; });
    const want = { 'past every square': [99, 79], 'one past the last': [99, 79], 'the last': [99, 79], 'under none': [0, 0], 'a half': [70, 70], 'words that are a number': [71, 71] };
    r.sp.forEach(([why, x, y]) => { const e = want[why] || [10, 11]; if (x !== e[0] || y !== e[1]) F.push('2 · what a save may say: ' + why + ' came out as ' + x + ',' + y + ', and it is ' + e); });
    if (JSON.stringify(r.link) !== '[["sp",99,79],["sp",70,70],["sp",10,11]]') F.push('2 · what a save may say: by a link, too far, 70 and markup came out as ' + JSON.stringify(r.link));
    if (r.small < 7) F.push('3 · as it was: only ' + r.small + ' places were asked');
    if (r.home[0] > 64 || r.home[1] > 64) F.push('3 · as it was: this game\'s home is ' + r.home + ', larger than this check was written for');
    if (r.old.length) F.push('3 · as it was: ' + r.old.length + ' of ' + r.n + ' came out otherwise; in ' + r.old[0][0] + ', ' + r.old[0][1] + ' is ' + r.old[0][2] + ' and was ' + r.old[0][3]);
    if (err.length) F.push('the page threw: ' + err[0].slice(0, 200));
    if (!F.length) console.log('  COUNT-ONLY: the square he stood on: woke on it four times, and ' + r.n + ' saves in ' + r.small + ' places no larger than 64 came out as they always did');
  } catch (e) { F.push('the page stopped the check: ' + String(e.message).split('\n')[0].slice(0, 240)); } finally { await pp.close(); }
  return F; }
module.exports = savePlace;

if (require.main === module) (async () => {
  const args = process.argv.slice(2), arg = k => args.includes(k) ? args[args.indexOf(k) + 1] : undefined, { chromium } = require('playwright-core'), C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {} if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
  if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; } const browser = await chromium.launch({ executablePath: exe });
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 60000, polling: 50 }); await p.waitForTimeout(200); };
  let F; try { F = await savePlace({ browser, file: path.resolve(ROOT, arg('--index') || 'index.html'), boot }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ')]; }
  await browser.close(); F.forEach(m => console.log('FAIL: ' + m)); console.log(F.length ? '\n' + F.length + ' thing(s) wrong with the square he stood on.' : 'OK — after a reload he is on the square he stood on, in a world of any size.'); process.exitCode = F.length ? 1 : 0;
})();

/* PLANTED, each alone in a copy, each red (2026-12-27): the square cut at 63 as it was, read as 1 and 2; no last square at all, and one past the last,
   read as 2; the way down held by the width, 2; and a world smaller than 64 held to its own last square, 3. */
