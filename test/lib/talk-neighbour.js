'use strict';
/* A NEIGHBOUR WHO STEPS UP BESIDE YOU, OR STEPS AWAY, IS OFFERED BY TALK, OR NO LONGER — ride step 5 (mq-v366).
   People who wander are moved by their own tick (wanderUpdate, engine/engine.js). Until mq-v366 only the hero's own step or
   turn asked again who stands beside him (checkTalk), so a neighbour who stopped beside a hero standing still was not offered
   by Talk until he moved or turned, and one who walked off stayed offered. Now a wanderer's finished step asks again when it
   starts or ends beside him.

   Run alone: `node test/lib/talk-neighbour.js --index <shell>`; also from test/engine.smoke.js, beside the motorbike in 3D.

   THE SENTENCES, each read from the Talk button as a player sees it (hidden or not), on a page of its own, the top camera:
   1. ARRIVING. A wanderer of this shell, two squares from the hero with the square between them free and nobody else beside
      him, is stepped by wanderUpdate itself (its step given, the tick asked with a whole step's time) onto the square beside
      him: before, Talk is hidden; after, Talk is shown.
   2. LEAVING. The same wanderer, beside him, is stepped back the same way: Talk is hidden again.
   Everyone else in that world is held where they stand for the asking, so nobody else walks up. A shell with nobody who
   wanders says so, COUNT-ONLY, and asks nothing.

   PLANTED (2026-12-17, each alone in a copy outside the repository, run there as `node test/lib/talk-neighbour.js --index
   index.html`): today's engine before the fix (nobody asks again): red on sentence 1; asking again only when a step ends
   beside him: red on sentence 2. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');

function pageCheck() {
  const $ = id => document.getElementById(id), shown = () => { const b = $('talk'); return !!b && !b.hidden; };
  if (typeof wanderUpdate !== 'function' || typeof wanders !== 'function' || typeof WANDER_MS === 'undefined') return { err: 'this engine has no wanderUpdate, wanders or WANDER_MS' };
  try { if (typeof enterWorld === 'function') enterWorld(false); } catch (e) {}
  document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
  if (typeof troTick === 'function') window.troTick = function () {};
  camSet('top');
  const free = (w, x, y) => x >= 0 && y >= 0 && x < w.W && y < w.H && !SOLID.has(w.grid[y][x]) && w.grid[y][x] !== 'N' && !DOORSET.has(w.rows[y][x]);
  const nobodyBeside = (w, x, y, but) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => { const a = x + dx, b = y + dy;
    return (a === but[0] && b === but[1]) || !(w.grid[b] && w.grid[b][a] === 'N'); });
  /* somebody Talk offers at all: stood on B with the hero at H and asked once, then put back. A person with nothing to say is
     never offered, wherever they stand, so they measure nothing (the gauge's Mira, 2026-12-17) */
  const talkable = (id, w, n, B, H) => { const A = [n.x, n.y];
    world = id; px = fx = H[0]; py = fy = H[1]; moving = false; held = null;
    w.grid[A[1]][A[0]] = w.rows[A[1]][A[0]]; n.x = n.fx = B[0]; n.y = n.fy = B[1]; w.grid[B[1]][B[0]] = 'N'; checkTalk(); const ok = shown();
    w.grid[B[1]][B[0]] = w.rows[B[1]][B[0]]; n.x = n.fx = A[0]; n.y = n.fy = A[1]; w.grid[A[1]][A[0]] = 'N'; checkTalk(); return ok; };
  let scene = null;
  for (const id of Object.keys(WORLDS)) { const w = WORLDS[id];
    for (const n of w.npcs || []) { if (!wanders(n)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const B = [n.x + dx, n.y + dy], H = [n.x + 2 * dx, n.y + 2 * dy];
        if (free(w, B[0], B[1]) && free(w, H[0], H[1]) && nobodyBeside(w, H[0], H[1], B) && talkable(id, w, n, B, H)) { scene = { id, w, n, A: [n.x, n.y], B, H }; break; } }
      if (scene) break; }
    if (scene) break; }
  if (!scene) return { none: true };
  const { id, w, n, A, B, H } = scene, held0 = (w.npcs || []).map(o => o.wnext);
  (w.npcs || []).forEach(o => { if (o !== n) o.wnext = Infinity; });
  try {
    world = id; px = fx = H[0]; py = fy = H[1]; moving = false; held = null; checkTalk();
    const before = shown();
    const step = to => { n.mv = to; n.mt = 0; n.wnext = Infinity; w.grid[to[1]][to[0]] = 'N'; wanderUpdate(WANDER_MS); };
    step(B); const arrived = shown(), at1 = [n.x, n.y];
    step(A); const left = shown(), at2 = [n.x, n.y];
    return { who: n.name || n.npc, id, A, B, H, before, arrived, left, at1, at2 };
  } finally { (w.npcs || []).forEach((o, i) => { o.wnext = held0[i]; }); }
}

async function talkNeighbourCheck({ browser, file, boot }) {
  const F = [], pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), err = [];
  pp.on('pageerror', e => err.push(e.message));
  await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
  await pp.goto('file://' + file); await boot(pp);
  const r = await pp.evaluate(pageCheck).catch(e => ({ err: e.message }));
  await pp.close();
  if (err.length) F.push('the page threw: ' + err[0].split('\n')[0].slice(0, 200));
  if (r.err) { F.push(r.err + ', so nothing was asked'); return F; }
  if (r.none) { console.log('  COUNT-ONLY: a neighbour beside you: nobody in this shell wanders, has something to say and has two free squares beside them, so nothing was asked'); return F; }
  const where = r.who + ' in ' + r.id + ', the hero at ' + r.H.join(',');
  if (r.at1[0] !== r.B[0] || r.at1[1] !== r.B[1] || r.at2[0] !== r.A[0] || r.at2[1] !== r.A[1]) F.push(where + ': the wanderers\' tick did not take the steps given (' + r.at1 + ' then ' + r.at2 + '), so nothing was measured');
  else if (r.before) F.push(where + ': Talk is shown with nobody beside him, so it measures nothing');
  else {
    if (!r.arrived) F.push(where + ': ' + r.who + ' stepped up beside him and Talk stayed hidden; a neighbour who stops beside you is offered without you moving');
    if (r.arrived && r.left) F.push(where + ': ' + r.who + ' stepped away and Talk stayed shown; it goes out when they leave');
  }
  if (!F.length) console.log('  COUNT-ONLY: a neighbour beside you: ' + where + ': Talk shown when they stepped up, hidden when they stepped away');
  return F;
}
module.exports = talkNeighbourCheck;

if (require.main === module) (async () => {
  const args = process.argv.slice(2), idx = args.includes('--index') ? args[args.indexOf('--index') + 1] : 'index.html';
  const { chromium } = require('playwright-core');
  const C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {}
  if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
  if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; }
  const browser = await chromium.launch({ executablePath: exe }), file = path.resolve(ROOT, idx);
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 30000 }); await p.waitForTimeout(400); };
  let F; try { F = await talkNeighbourCheck({ browser, file, boot }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')]; }
  await browser.close();
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with a neighbour beside you.' : 'OK — a neighbour who steps up beside you is offered by Talk, and one who steps away is not.');
  process.exitCode = F.length ? 1 : 0;
})();
