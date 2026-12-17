'use strict';
/* AFTER THE 3D CAMERA'S BUTTONS, ENTER TALKS — ride step 6 (mq-v367).
   A key counts as the game's only when nothing else holds the focus (keyForWorld, engine/engine.js): Enter and Space on a
   focused button press the button. The 3D camera's turn button (#rot3d) and its two zoom buttons kept the focus after a
   click, so walking up to a person and pressing Enter turned or zoomed the camera again instead of talking. Now each gives
   the focus back after its click, as the drone's buttons do.

   Run alone: `node test/lib/turn-focus.js --index <shell>`; also from test/engine.smoke.js.

   THE SENTENCE, for each of the three buttons, on a page of its own with REAL input (a mouse click, a key press): the hero
   stands beside a person, facing them, with Talk shown; the button is clicked with the mouse; Enter is pressed. Talk was
   pressed (the game's own Talk button counts a click), the button does not hold the focus, and Enter did not press the
   button again (the camera's turn and zoom are the same before and after Enter). A shell with no 3D camera, or no person
   to stand beside, says so, COUNT-ONLY, and asks nothing; the zoom is turned on for this page alone (CAMZOOM, as a pack declares it), so its two buttons are asked in every shell.

   PLANTED (2026-12-17, each alone in a copy outside the repository, run there as `node test/lib/turn-focus.js --index
   index.html`): the engine before the fix (red for all three); the turn button alone left keeping the focus (red for it alone). */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');

/* in a page: the hero beside a person, facing them, Talk shown, in the 3D camera; Talk's clicks counted */
function setScene() {
  const $ = id => document.getElementById(id);
  if (typeof CAMS === 'undefined' || CAMS.indexOf('3d') < 0 || !window.THREE) return { no3d: true };
  try { if (typeof enterWorld === 'function') enterWorld(false); } catch (e) {}
  document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
  ['wanderUpdate', 'troTick', 'portalNudge'].forEach(f => { if (typeof window[f] === 'function') window[f] = function () {}; });
  const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  for (const id of Object.keys(WORLDS)) { const w = WORLDS[id];
    for (const n of w.npcs || []) for (const k of Object.keys(D)) { const x = n.x - D[k][0], y = n.y - D[k][1];
      if (x < 0 || y < 0 || x >= w.W || y >= w.H || SOLID.has(w.grid[y][x]) || w.grid[y][x] === 'N' || DOORSET.has(w.rows[y][x])) continue;
      world = id; px = fx = x; py = fy = y; dir = k; moving = false; held = null; camSet('3d'); checkTalk();
      if ($('talk') && !$('talk').hidden) {
        window.__TF = { talks: 0 }; $('talk').addEventListener('click', () => { window.__TF.talks++; }, true);
        return { id, x, y, who: n.npc }; } } }
  return { none: true };
}
/* in a page: the hero put back beside the person, Talk's count reset, the card shut; the camera's state read */
function reset(s) { const $ = id => document.getElementById(id);
  ['card', 'reader'].forEach(i => { if ($(i)) $(i).hidden = true; }); if ($('world')) $('world').hidden = false;   /* the talk card the last Enter opened shut, and the world shown again */
  world = s.id; px = fx = s.x; py = fy = s.y; moving = false; held = null; camSet('3d'); checkTalk(); window.__TF.talks = 0;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  return !$('talk').hidden; }
function cam() { return { yaw: Math.round(T3.yaw * 1000), turning: !!T3.turn, zoom: typeof camZoom === 'number' ? Math.round(camZoom * 1000) : null,
  focus: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : null, talks: window.__TF.talks }; }

async function turnFocusCheck({ browser, file, boot }) {
  const F = [], said = [], pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), err = [];
  pp.on('pageerror', e => err.push(e.message));
  await pp.addInitScript({ content: 'window.CAMZOOM=true;' });   /* the zoom buttons on for this page alone, so they are asked too (a pack's own CAMZOOM still wins) */
  await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
  await pp.goto('file://' + file); await boot(pp);
  const s = await pp.evaluate(setScene).catch(e => ({ err: e.message }));
  try {
    if (s.err) { F.push('the scene could not be set (' + s.err + '), so nothing was asked'); return F; }
    if (s.no3d) { console.log('  COUNT-ONLY: after the 3D buttons: this shell has no 3D camera, so nothing was asked'); return F; }
    if (s.none) { console.log('  COUNT-ONLY: after the 3D buttons: nobody in this shell has a free square beside them to talk from, so nothing was asked'); return F; }
    for (const [id, name] of [['rot3d', 'the turn button'], ['zoomIn3d', 'the zoom-in button'], ['zoomOut3d', 'the zoom-out button']]) {
      if (!(await pp.evaluate(reset, s))) { F.push(name + ': Talk is not shown beside ' + s.who + ' in ' + s.id + ', so nothing was measured'); continue; }
      const b = await pp.$('#' + id);
      if (!b || !(await b.isVisible())) { if (id === 'rot3d') F.push(name + ' (#' + id + ') is not on screen in the 3D camera, so it was not asked'); else said.push(name + ' is not in this shell (no zoom), so it was not asked'); continue; }
      if (await b.isDisabled()) await pp.evaluate(i => { if (i === 'zoomIn3d') camZoomBy(1.2); else camZoomBy(1 / 1.2); }, id);
      await b.click(); await pp.waitForTimeout(700);
      const a = await pp.evaluate(cam); await pp.keyboard.press('Enter'); await pp.waitForTimeout(300); const z = await pp.evaluate(cam);
      const where = name + ', beside ' + s.who + ' in ' + s.id;
      if (a.focus === id) F.push(where + ': after its click it still holds the focus, so the next Enter presses it, not Talk');
      if (z.talks < 1) F.push(where + ': Enter after its click did not talk (Talk pressed ' + z.talks + ' times)');
      if (z.yaw !== a.yaw || z.turning || z.zoom !== a.zoom) F.push(where + ': Enter after its click moved the camera again (turn ' + a.yaw + ' → ' + z.yaw + ', zoom ' + a.zoom + ' → ' + z.zoom + ')');
      if (!F.some(f => f.startsWith(where))) said.push(name + ' then Enter talked'); }
  } finally { await pp.close(); }
  if (err.length) F.push('the page threw: ' + err[0].split('\n')[0].slice(0, 200));
  if (!F.length) console.log('  COUNT-ONLY: after the 3D buttons, beside ' + s.who + ' in ' + s.id + ': ' + said.join('; '));
  return F;
}
module.exports = turnFocusCheck;

if (require.main === module) (async () => {
  const args = process.argv.slice(2), idx = args.includes('--index') ? args[args.indexOf('--index') + 1] : 'index.html';
  const { chromium } = require('playwright-core');
  const C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {}
  if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
  if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; }
  const browser = await chromium.launch({ executablePath: exe }), file = path.resolve(ROOT, idx);
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 30000 }); await p.waitForTimeout(400); };
  let F; try { F = await turnFocusCheck({ browser, file, boot }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')]; }
  await browser.close();
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong after the 3D buttons.' : 'OK — after the 3D camera\'s turn and zoom buttons, Enter beside a person talks.');
  process.exitCode = F.length ? 1 : 0;
})();
