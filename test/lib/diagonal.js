'use strict';
/* STEPPING DIAGONALLY, ONLY WHERE A WORLD ASKS — the check (engine/engine.js, grep "DIAGONAL STEPS"; mq-v388, slice 1: the
   person you steer, on open ground, with the keyboard and the on-screen pad).
   Run alone: `node test/lib/diagonal.js --index <shell> [--base <ref>]`; also from test/engine.smoke.js's street part, beside the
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
   8. WHAT STAYS FOUR-WAY: the drone flies straight under two keys and under a corner, with no page error, and so does the motorbike
      ride in a world that names the player alone, facing the way it goes; one long walk and ride by keys and pad there is the
      base's, frame by frame, the motorbike as it is drawn and its wheels among them.
   9. A CONE KICKED ON A DIAGONAL goes on, or to a side, never between two things that touch and never back.
   10. HOW HE LOOKS: his flat picture on a diagonal is his side; his body in 3D turns 45 degrees.
   11. LEFT WITH KEYS DOWN (the page loses the keyboard): he stops, and the next key walks its own way alone.
   12. PAST A DOOR: walking along a wall with a door in it, the key toward it held too and pressed last, he walks on past; one key
      alone goes in, and so do two where the other way is shut.
   13. A KEY LET GO UNHEARD (a view over the page that keeps its keys to itself, a panel, a keyup nothing hears): he does not walk
      on his own after it, and the next key walks its own way alone.
   14. A TRAM'S STOP is refused on a diagonal and slid past, as a door is, and opens no menu; one key alone steps onto it, and it does.
   15. TWO KEYS LANDING A MOMENT APART, from standing still, up to LAND ms: the first step is the diagonal; a key tapped for any time
      at all still takes its one step, and the wait is not added to the steps of a walk.
   16. THE MOTORBIKE AND THE DRONE, two keys let go a moment apart: neither goes a square the way of the key it was not following,
      and letting that one go first does not hold them up.
   17. ONE DIAGONAL INTO ANOTHER, a third key pressed before the first is let go: no straight step and no frame standing still.
   THE MOTORBIKE, WHERE A WORLD NAMES IT TOO (mq-v395), on pages of their own, ridden by real keys:
   18. TWO KEYS OR A CORNER, ONE DIAGONAL SQUARE, in each of the four and in each quarter turn of the camera; a diagonal takes root 2
      times a ridden straight step's RIDEMS, and its pace is within PACE of it.
   19. SHUT, IT SLIDES OR STAYS, by the table of 5; a way out ridden through at the world's edge is refused as a door is, and past
      either he is not told to get off first; a tram's stop refuses nothing, and is ridden onto on a diagonal with no menu.
   20. IT FACES THE WAY IT RIDES: in every frame drawn its front and his are the way it goes, it stands where he does, he is on its seat
      as he is on a straight, and its wheels have rolled as far as it has gone; stopped, it keeps the way it faces. One motorbike, and
      not one draw call or triangle more than facing straight on the same square.
   21. PARKED, IT STANDS STRAIGHT: its turn is one of the four in every frame, ridden or not. Pressed to get off facing a diagonal, it
      turns with him, no more than LEAP degrees between two frames and in no more than QUICK ms, to the way of the key pressed last,
      or to its side; from there every frame is that of getting off facing that way. Where it must roll back first, it turns, rolls
      back and is left straight. With no room to get off it does not turn. The flat camera in the middle of the turn leaves it straight.
      A panel opened in the middle of the turn holds it, and he gets off once the panel is shut.
   22. TWO KEYS A MOMENT APART, landing or let go, as 15 and 6 ask of a walk; a key tapped rides one square.
   23. EACH WORD ALONE. "motorbike" without "player": it rides the diagonals, and every step on foot is the base's with no DIAGTAKE,
      frame by frame; a corner walks him to its side. The 3D camera left with two keys down, he is on foot and goes the way of the key
      pressed last, stops when that one is let go, and never walks on with no key down.
   PLANTED (2026-12-24, each alone in a copy outside the repository, run there as `node test/lib/diagonal.js --index index.html`;
   all red, exit 1, with the first FAIL line it printed, cut short here): the switch and its table missing (the engine before): 2
   "the engine has no switch (DIAGON)"; root 2 taken out of the step's time: 4 "a diagonal walk goes 5.41 squares a second and a
   straight one 4.17"; both side squares left unasked: 5 "two corners that touch: … he went to 6,8"; one of the two enough: 5 "one
   shut corner: … he went to 11,8"; a door like any square: 5 "a door's square: … he went to 15,8"; no sliding: 5 "one shut corner:
   … he went to 10,7"; on by default: 2 "with no DIAGTAKE 1 kind(s) step diagonally"; the drone reading what is held: 8 "the drone
   under two keys went nowhere, stopped by an error"; the motorbike let through stepWay: 8 "he took 6 of 6 steps that are not
   straight"; no grace, or a repeated key ending it: 6; the cone's old three tries: 9; TURN turning a diagonal the wrong way: 4; the
   flat picture and the 3D body not told: 10; the page's loss of the keyboard unheard: 11; a corner's Spanish in English: 7.
   PLANTED for 12 to 17: on the engine as this slice first had it, all of 12, 13, 14 and 17, the pair of 15 and the first half of 16: "along
   a wall with a door in it, right and then down held: he went … [7,11,"down"]", "with right held [[4,3,"upright"]…", "a tram's stop on
   a diagonal: … the travel menu opened 1 time(s)", "8 of 8 began with no diagonal step", "it went a square down 4 times of 10", "it
   went down 3 times of 10", "2 times of 10 with a pause or a straight step"; and alone: a door never entered with two keys down: 12;
   a panel that forgets nothing, and a keyup heard on its way up only: 13, one each; a tap forgotten, a tap judged by the clock and not
   by the frame, and the wait put on every step: 15; the motorbike held up whichever key is let go: 16 "it stood still"; a stop left
   out of what leads off: 14.
   PLANTED for 18 to 23 (2026-12-24, each alone in a copy outside the repository, on the motorbike's own pages alone, or on all where it says
   whole; all red, exit 1). On the engine before, 29 FAIL lines, 18 first: "went wrong 48 times of 48". Then: 18, root 2 left out of
   the ridden step: "goes 11.55 squares a second on a diagonal and 8.33 straight". 19, a stop that refuses the rider: "went
   [[9,4,"right"]]"; a way out ridden through taken for any square: "from 18,3 … it went to 19,3"; one of the two sides enough: "one shut
   corner: … it went to 11,8 facing downright". 20, the motorbike turned by its turn: "its front points along 1,0, and it is
   0.707,0.707"; he turned by it: "he faces 1,0"; the slide of a straight step alone: "it is drawn at 4,3"; the roll along the new
   front: "rolled 4.1618 squares, and it has gone 4.2426"; a front longer than one: "rolled 0.1886 …"; the way forgotten as he stops:
   "it stands, facing -1,0"; a mesh drawn on a diagonal alone: "282" draw calls and "280". 21, off at once, and a turn of 40 ms: "it turned and it, or he on its
   seat, jumped"; 700 ms: "688 ms after the press"; its turn always the side: "facing 1,0 (turn 3), and it is 10,5, facing down"; turned with
   no room, rolled back before it turns, kept through the flat camera: one each; a turn that is not one of the four: "its turn is "3"";
   a panel that does not hold the turn: "a panel opened 80 ms into the turn and shut again: he still sits on it". 22, no wait at the
   start, none at the let-go, a tap forgotten: "8 of 8", "6 times of 40", "4 time(s) of 7". 23, the keys remembered on foot (whole): "a walk on foot is not origin/main's"; the corners
   for the player alone: "the pad's upright corner, on foot: he went []"; the 3D camera left, the way of two keys never let go of: ""downright" still held",
   turned to the key still down, and dropped with either key: one each. 8 (whole), the motorbike let onto the diagonals where the
   player alone is named: "he took 5 of 5 steps that are not straight" */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const { unread, unreadFaults } = require('./unread.js');   /* a world the base's engine cannot read */
const { packOwnOut } = require('./bike-boot.js');   /* a pack's own motorbike taken out of a page of a check's own, never copied */
const PACE = 0.02, GAP = 70, LAND = 40, FRAME = 4;
const RIDEMS = 120, LEAP = 8, QUICK = 300;   /* a ridden straight step, ms; the most it may turn between two frames of 16 ms, degrees; the longest it may take to turn straight */
/* the check's own world: open ground above; two corners that touch round (5,7)→(6,8); one wall at (10,8); a door, E, alone at (15,8), and another in the bottom wall at (7,11); a way out ridden through, ⇛, on the edge at (19,3) */
const DG = [
  '####################',
  '#..................#',
  '#..................#',
  '#..................⇛',
  '#..................#',
  '#..................#',
  '#..................#',
  '#.....#............#',
  '#....#....#....E...#',
  '#..................#',
  '#..................#',
  '#######E############',
];
const PREFIX = `;WORLD_DEFS.dg=${JSON.stringify(DG)};PORTALS.dg={E:{to:"dg",x:1,y:1,dir:"down"},"⇛":{to:"dg",x:2,y:9,dir:"right",ride:true}};\n`;
const CLOCK = `(()=>{let now=1000,q=[];performance.now=()=>now;window.requestAnimationFrame=f=>q.push(f);
window.__lag=ms=>{now+=ms;};window.__tick=ms=>{now+=ms;const c=q;q=[];c.forEach(f=>f(now));};
/* a view that keeps a key let go to itself ("view"), and a keyup nothing at all hears ("lost"): both only while asked for (13) */
window.addEventListener('keyup',e=>{if(window.__deaf==='view')e.stopPropagation();if(window.__deaf==='lost')e.stopImmediatePropagation();},true);})();`;
const DIAG = { upleft: ['ArrowUp', 'ArrowLeft', -1, -1], upright: ['ArrowUp', 'ArrowRight', 1, -1], downleft: ['ArrowDown', 'ArrowLeft', -1, 1], downright: ['ArrowDown', 'ArrowRight', 1, 1] };
const PACKDIAG = /^([ \t]*)(?:const|let|var)[ \t]+DIAGTAKE[ \t]*=/gm;

/* ── 1 · in plain node ── */
function recordFaults(records) {   /* records false: the engine's own two lines alone, in a tree that keeps no documents of this */
  const F = [], read = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return ''; } };
  const src = read('engine/engine.js');
  if (!src.split('\n').includes('const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};')) F.push('DIRS is not the four straight ways, word for word; the diagonals are a table beside it');
  if (!/^const DIAGS=/m.test(src)) F.push('engine/engine.js has no table of the four diagonals (const DIAGS=)');
  if (!records) return F;
  if (!read('docs/TAGS.md').split('\n').some(l => /^\| /.test(l) && l.includes('pack `DIAGTAKE`') && l.includes('`DIAGONAL STEPS`'))) F.push('docs/TAGS.md has no row for DIAGTAKE');
  const nw = read('docs/NEW-WORLD.md');
  if (!nw.split('\n').some(l => /\bPETPASS PLANTDIALS\b/.test(l) && /\bDIAGTAKE\b/.test(l))) F.push('docs/NEW-WORLD.md does not list DIAGTAKE among what a pack may declare');
  if (!nw.includes('**`DIAGTAKE`**')) F.push('docs/NEW-WORLD.md has no paragraph for DIAGTAKE');
  for (const [f, t] of [['docs/TAGS.md', read('docs/TAGS.md').split('\n').find(l => /^\| /.test(l) && l.includes('pack `DIAGTAKE`'))], ['docs/NEW-WORLD.md', nw.split('\n\n').find(p => p.startsWith('**`DIAGTAKE`**'))]])
    if (!(t || '').includes('`motorbike`')) F.push(f + ' does not say that DIAGTAKE takes the word `motorbike`');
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
/* ridden, once he has got on: him and the motorbike set on a square, facing d; and n frames of ms each, drawn, each read off the picture's own things.
   A world that takes no body for him (BODYTAKE) draws his flat card, which has no seat and no front: there his, seat and body are null, and what is
   asked is the motorbike under him. Where he stands as a body it is read, and a body missing there stops the check. */
function setRide() {
  window.__bike = (x, y, d) => { __put(x, y, d); if (typeof KEYSDOWN !== 'undefined') KEYSDOWN.clear();   /* an engine from before the diagonals keeps no list of the keys held down: `held`, which __put clears, is all it has */
    BIKERIDE = true; bikeAt({ world: 'dg', x, y, dir: d }); };
  window.__look = () => { draw3d(); const m = T3.group.userData.bikeMesh, B = BODYON && bodyScreenOK() ? T3.body : null, P = bikeAt(), flat = (v, q) => { const w = new THREE.Vector3(...v).applyQuaternion(q); return [w.x, w.z]; };
    m.updateMatrixWorld(true); if (BODYON && bodyScreenOK() && !B) throw new Error('this world stands him as a body here, and there is none'); const L = B && m.worldToLocal(B.position.clone()); let n = 0; T3.group.traverse(o => { if (o.userData && o.userData.bike) n++; });
    return { p: [px, py], f: [fx, fy], dir, moving, ridden: !!bikeRidden(), mount: !!bikeMount(), turn: P.turn, park: [P.x, P.y], at: [m.position.x - 0.5, m.position.z - 0.5], front: flat(SHAPES.motorbike.front, m.quaternion), his: B && flat([0, 0, 1], B.quaternion), seat: L && [L.x, L.y, L.z], body: B && B.position.toArray(), roll: m.t3Roll, n }; };
  window.__ride = (n, ms) => { const o = []; for (; n-- > 0;) { __tick(ms); o.push(__look()); } return o; };
}
/* every open square of every world, stepped each of the four ways by the engine's own step */
function everyStep(not) {   /* not: the worlds left out (unread, below) */
  const out = []; let n = 0; const keep = [checkTalk, toast, DICE.roll]; checkTalk = toast = () => {}; DICE.roll = () => 0.5;
  try { for (const id of Object.keys(WORLDS)) { if (not && not.includes(id)) continue; const w = WORLDS[id];
    for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) { world = id; if (isSolid(x, y)) continue;
      for (const d of ['up', 'down', 'left', 'right']) { moving = false; px = fx = x; py = fy = y; dir = 'down'; warpT = 0; held = d; tryStep(); n++; out.push(px - x, py - y, dir[0], +moving); propsReset(); } } } }
  finally { [checkTalk, toast, DICE.roll] = keep; moving = false; held = null; }
  return { n, s: out.join('') };
}

async function diagonalCheck({ browser, file, boot, alone, records = true }) {   /* records: false only from --records-elsewhere (test/engine.smoke.js) */
  const F = recordFaults(records).concat(unreadFaults()), said = [];
  const i = process.argv.indexOf('--base'), ref = i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : 'origin/main';
  let base = null; try { base = Object.fromEntries(['engine.js', 'engine3d.js'].map(f => [f, require('./resized.js').resized(f, execFileSync('git', ['-C', ROOT, 'show', ref + ':engine/' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 }), fs.readFileSync(path.join(ROOT, 'engine', f), 'utf8'))])); }   /* its two that name each other: the walking and the 3D camera */
  catch (e) { F.push('the engine at ' + ref + ' could not be read, so the switch-off page was held to nothing: fetch it first (git fetch origin), or name with --base a commit this clone holds'); }
  const open = async ({ take, engine, bike }) => {
    const pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), err = [], warns = [], hit = [];
    pp.on('pageerror', e => err.push(e.message.split('\n')[0])); pp.on('console', m => { if (/diag:/.test(m.text())) warns.push(m.text()); });
    if (alone) await pp.addInitScript({ content: '(()=>{const g=crypto.getRandomValues.bind(crypto);let first=true;crypto.getRandomValues=a=>{if(first&&a instanceof Uint32Array&&a.length===1){first=false;a[0]=12345;return a;}return g(a);};})();' });
    await pp.addInitScript({ content: CLOCK });
    await pp.route('**', r => { const u = r.request().url().split('?')[0], js = body => r.fulfill({ status: 200, contentType: 'text/javascript', body }); if (!u.startsWith('file://')) return r.abort();
      if (u.endsWith('/engine/boot.js')) return js((take ? 'const DIAGTAKE=' + take + ';\n' : '') + (bike ? 'const BIKEAT={world:"dg",x:3,y:2,turn:3};\n' : '') + PREFIX + fs.readFileSync(path.join(ROOT, 'engine/boot.js'), 'utf8'));
      { const k = engine && /\/engine\/(engine|engine3d)\.js$/.exec(u); if (k) return js(engine[k[1] + '.js']); }
      if (/\/content\/[^?]*\.js$/.test(u)) { const s = fs.readFileSync(decodeURIComponent(u.slice(7)), 'utf8'), b = packOwnOut(u, hit) || s, d = b.replace(PACKDIAG, '$1const DIAGTAKE_OF_THE_PACK='); if (d !== s) return js(d); }
      return r.continue(); });
    await pp.goto('file://' + file); await boot(pp); await pp.evaluate(setUp); await pp.evaluate(setRide);
    const g = { pp, err, warns, k: pp.keyboard, ev: (f, a) => pp.evaluate(f, a), put: (x, y, d) => pp.evaluate(a => __put(...a), [x, y, d]), run: (ms, f = FRAME) => pp.evaluate(a => __run(...a), [Math.round(ms / f), f]), st: () => pp.evaluate(() => __st()),
      down: async (...K) => { for (const k of K) await pp.keyboard.down(k); }, up: async (...K) => { for (const k of K) await pp.keyboard.up(k); },
      /* a corner or an arrow of the pad pressed as a finger presses it */
      press: async (d, ms) => { const el = await pp.$('.dpad button[data-d="' + d + '"]'); if (!el) return g.run(ms); /* no such button: nothing is pressed */ const b = await el.boundingBox(); await pp.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await pp.mouse.down(); const o = await g.run(ms); await pp.mouse.up(); return o; } };
    return g; };
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), sh = v => JSON.stringify(v);
  const pageErrs = (nm, g) => { if (g.err.length) F.push(nm + ': the page threw: ' + g.err[0].slice(0, 200)); };
  /* on the motorbike of this check's own page, by its own rule, and the movement over; false where this shell has no 3D camera */
  const mount = async g => { const on = await g.ev(() => { if (CAMS.indexOf('3d') < 0 || !window.THREE) return null; camSet('3d'); __put(2, 2, 'right'); return bikeSwap(true); }); if (on !== 'on') return on === null ? null : false; await g.run(1600, 16); return g.ev(() => !!bikeRidden()); };

  /* ── 2 · off where nothing asks ── */
  const walk = async (g, foot) => { const log = []; const w = async ms => { log.push(await g.ev(n => { const o = []; for (; n-- > 0;) { __tick(16); o.push([fx, fy, px, py, dir, held, moving].join()); } return o; }, Math.round(ms / 16))); };
    await g.put(9, 5); for (const [a, b] of [['ArrowUp', 'ArrowRight'], ['KeyS', 'KeyA'], ['ArrowLeft', 'ArrowUp']]) { await g.down(a); await w(300); await g.down(b); await w(700); await g.up(a); await w(400); await g.down(a); await w(300); await g.up(a); await w(200); await g.up(b); await w(300); }
    await g.down('Shift', 'KeyD'); await w(300); await g.up('Shift', 'KeyD'); await w(300);
    await g.ev(() => { ctl = 'pad'; applyCtl(); }); await g.put(9, 5); for (const d of ['up', 'right', 'down', 'left']) { const b = await (await g.pp.$('.dpad button[data-d="' + d + '"]')).boundingBox(); await g.pp.mouse.move(b.x + 9, b.y + 9); await g.pp.mouse.down(); await w(400); await g.pp.mouse.up(); await w(100); }
    if (foot) return log;
    const m = await mount(g); log.push(m); if (m) { await g.down('ArrowRight'); await w(300); await g.down('ArrowDown'); await w(400); await g.up('ArrowDown'); await w(200); await g.up('ArrowRight'); await w(200);
      /* the same drawn: where the motorbike stands, how it is turned and how far its wheels have rolled */
      await g.ev(() => { __bike(4, 2, 'right'); T3.yaw = 0; }); for (const [d, u] of [[['ArrowRight'], []], [['ArrowDown'], []], [[], ['ArrowRight']], [[], ['ArrowDown']]]) { await g.down(...d); await g.up(...u); log.push((await g.ev(() => __ride(12, 16))).map(o => [o.f, o.dir, o.at, o.front, o.turn, o.roll].join())); } }
    return log; };
  /* a walk held to the base's; c and d, one list of frames for each stretch */
  const same = (nm, c, d) => { const k = c.findIndex((v, j) => !eq(v, d[j])); if (k < 0) return; const f = Array.isArray(c[k]) ? c[k].findIndex((v, j) => v !== d[k][j]) : -1;
    F.push(nm + ' is not ' + ref + '\'s: at stretch ' + k + ', frame ' + f + ', ' + (f < 0 ? sh(c[k]) + ' and ' + sh(d[k]) : c[k][f] + ' and ' + d[k][f])); };
  let baseWalk = null; { const off = await open({ bike: true });
    const s = await off.ev(() => ({ on: typeof DIAGON === 'undefined' ? null : DIAGON.size, pad: document.querySelectorAll('.dpad button[data-d]').length, blank: document.querySelectorAll('.dpad .blank').length }));
    if (s.on !== 0) F.push('with no DIAGTAKE ' + (s.on === null ? 'the engine has no switch (DIAGON)' : s.on + ' kind(s) step diagonally') + ', and nobody does until a world asks');
    if (s.pad !== 4 || s.blank !== 5) F.push('with no DIAGTAKE the pad has ' + s.pad + ' buttons and ' + s.blank + ' blanks, and it has 4 and 5');
    if (base) { const was = await open({ engine: base, bike: true }), told = g => g.ev(() => typeof OUTLBAD === 'undefined' ? [] : OUTLBAD), news = unread(await told(was), await told(off)),
        not = news ? await off.ev(() => Object.keys(OUTLINES)) : [], [a, b] = [await off.ev(everyStep, not), await was.ev(everyStep, not)];
      if (news) said.push('NOT ASKED, the engine at ' + ref + ' not knowing ' + news.join(', ') + ' and so standing no building there: single steps in ' + not.join(', '));
      if (a.n < 400) F.push('only ' + a.n + ' steps were asked of the worlds, too few to say they are the base\'s');
      if (a.s !== b.s) F.push('with no DIAGTAKE a single step is not ' + ref + '\'s: ' + a.n + ' steps asked and ' + b.n + ' there');
      const [c, d] = [await walk(off), await walk(was)]; same('with no DIAGTAKE a walk by the keys and the pad', c, d); baseWalk = d;
      if (c.includes(false)) F.push('the motorbike could not be got on, so the ride was not held to ' + ref + '\'s');
      said.push('off: ' + a.n + ' single steps and ' + c.flat().length + ' frames of a walk as ' + ref + (c.includes(null) ? ' (no 3D camera here, so no ride)' : ', a ride among them'));
      pageErrs(ref + '\'s page', was); await was.pp.close(); }
    pageErrs('with no DIAGTAKE', off); await off.pp.close(); if (s.on === null) return F; }

  /* ── 3 · a list written wrong ── */
  for (const t of ['"player"', '["Player"]', '{player:true}']) { const g = await open({ take: t }), n = await g.ev(() => DIAGON.size);
    if (n || g.warns.length !== 1 || !/^CRIT diag: DIAGTAKE /.test(g.warns[0])) F.push('DIAGTAKE=' + t + ': ' + n + ' kind(s) turned on and ' + g.warns.length + ' warning(s) said (' + (g.warns[0] || '') + '), and it turns nothing on and says one');
    pageErrs('DIAGTAKE=' + t, g); await g.pp.close(); }

  /* the table of 5, asked of him on foot and riding: [what, from, keys, where he stands after one step] */
  const SHUT = [['two corners that touch', [5, 7], ['ArrowDown', 'ArrowRight'], [5, 7]], ['the same two from below', [6, 8], ['ArrowUp', 'ArrowLeft'], [6, 8]],
    ['one shut corner', [10, 7], ['ArrowRight', 'ArrowDown'], [11, 7]], ['a shut square, right pressed last', [9, 7], ['ArrowDown', 'ArrowRight'], [10, 7]], ['a shut square, down pressed last', [9, 7], ['ArrowRight', 'ArrowDown'], [9, 8]],
    ['the wall of the world', [9, 1], ['ArrowRight', 'ArrowUp'], [10, 1]], ['a corner of the world', [1, 1], ['ArrowLeft', 'ArrowUp'], [1, 1]],
    ['a door\'s square', [14, 7], ['ArrowDown', 'ArrowRight'], [15, 7]], ['a door at the side', [15, 7], ['ArrowDown', 'ArrowRight'], [16, 7]]];

  /* ── 18 to 23 · the motorbike, where a world names it ── */
  async function ridden() { const TAKE = '["player","motorbike"]', g = await open({ take: TAKE, bike: true }), { run, st, down, up, ev } = g, bike = (x, y, d) => ev(a => __bike(...a), [x, y, d || 'right']), drawn = (ms, f = 16) => ev(a => __ride(...a), [Math.round(ms / f), f]);
    try { if (g.warns.length) F.push('DIAGTAKE=' + TAKE + ' says a warning: ' + g.warns[0]);
      const m = await mount(g); if (m === null) { said.push('no 3D camera in this shell, so the motorbike was asked nothing on the diagonals'); return; } if (!m) { F.push('with DIAGTAKE=' + TAKE + ' the motorbike could not be got on, so its diagonals were not asked'); return; }
      await ev(() => { window.__said = []; toast = t => { __said.push(String(t)); }; ctl = 'pad'; applyCtl(); T3.yaw = 0; T3.turn = null; });
      const near = (a, b, e = 1e-6) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= e), him = (a, b, e) => a === null || near(a, b, e) /* of his body, where he has one */, unit = v => { const n = Math.hypot(...v); return v.map(c => c / n); }, deg = v => Math.atan2(v[0], v[1]) * 180 / Math.PI, r3 = v => v.map(n => +n.toFixed(3)), apart = (a, b) => { const d = Math.abs(deg(a) - deg(b)) % 360; return Math.min(d, 360 - d); }, STR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

      /* ── 18 ── */
      { const bad = []; let n = 0; for (let q = 0; q < 4; q++) { await ev(a => { T3.yaw = a * Math.PI / 2; }, q);
          for (const [d, [a, b, x, y]] of Object.entries(DIAG)) { let to = [x, y]; for (let i = 0; i < q; i++) to = [to[1], -to[0]];
            for (const K of [[a, b], [b, a], null]) { await bike(9, 4); if (K) { await down(...K); await run(100); await up(...K); } else await g.press(d, 100); await run(500); const s = await st(); n++; if (s.x - 9 !== to[0] || s.y - 4 !== to[1] || s.moving || !(await ev(() => !!bikeRidden() && bikeAt().x === px && bikeAt().y === py))) bad.push((K ? K.join(' and ') : 'the pad\'s ' + d + ' corner') + ', the camera turned ' + q + ' quarter(s): he went ' + (s.x - 9) + ',' + (s.y - 4) + ', and it is ' + to); } } }
        await ev(() => { T3.yaw = 0; }); if (bad.length) F.push('the motorbike ridden on a diagonal went wrong ' + bad.length + ' times of ' + n + ' (' + bad[0] + ')');
        const time = async (...K) => { await bike(3, 1); await down(...K); const o = await run(60 + RIDEMS * 6, 1); await up(...K); await run(500); return [o.far / o.ms * 1000, o.path.map(p => p[2])]; }, [[p1], [p2, how]] = [await time('ArrowRight'), await time('ArrowDown', 'ArrowRight')];
        if (how[0] !== 'downright') F.push('down and right held on the motorbike: it began ' + how[0] + ', so the pace of a diagonal was not asked');
        else if (!(Math.abs(p1 * RIDEMS / 1000 - 1) <= PACE && Math.abs(p2 / p1 - 1) <= PACE)) F.push('the motorbike goes ' + p2.toFixed(2) + ' squares a second on a diagonal and ' + p1.toFixed(2) + ' straight, and both are ' + (1000 / RIDEMS).toFixed(2));
        const bodied = await ev(() => !!BODYON && bodyScreenOK()); if (!bodied) said.push('this world draws him riding as a flat card, so his seat and his front were asked nothing');
        said.push('ridden straight ' + p1.toFixed(2) + ' squares a second, diagonal ' + p2.toFixed(2)); }

      /* ── 19 ── */
      for (const [nm, at, K, to] of SHUT.concat([['a way out ridden through', [18, 2], ['ArrowDown', 'ArrowRight'], [18, 3]], ['a way out ridden through at the side', [18, 3], ['ArrowDown', 'ArrowRight'], [18, 4]]])) {
        await bike(...at, 'left'); await ev(() => { __said.length = 0; }); await down(...K); await run(60); const s = await st(), t = await ev(() => ({ said: __said.filter(s => s === bikeWord('bikeOffFirst')), on: !!bikeRidden(), at: [bikeAt().x, bikeAt().y] })); await up(...K); await run(700);
        if (s.x !== to[0] || s.y !== to[1] || !STR[s.dir] || !t.on || !eq(t.at, to) || t.said.length) F.push('the motorbike and ' + nm + ': from ' + at + ' with ' + K.join(' and ') + ' it went to ' + s.x + ',' + s.y + ' facing ' + s.dir + (t.said.length ? ', and was told ' + sh(t.said) : '') + '; it is ' + to + ', facing a straight way, and nobody tells him to get off'); }
      await bike(18, 3); await down('ArrowRight'); await run(60); const thr = await st(); await up('ArrowRight'); await run(1500); const out = await st(); if (thr.x !== 19 || out.x !== 2 || out.y !== 9) F.push('right alone at the way out ridden through: he went to ' + thr.x + ',' + thr.y + ' and stands at ' + out.x + ',' + out.y + ', and he rides through it to 2,9');
      { const has = await ev(() => { if (typeof TROLLEYAT === 'undefined' || !Array.isArray(TROLLEYAT)) return false; window.__menu = 0; window.__travel = openTravel; openTravel = () => { __menu++; }; TROLLEYAT.push({ world: 'dg', row: 6, from: 0, to: 19, stops: [{ x: 9, y: 5 }] }); return troIsStop('dg', 9, 5); });
        if (has) { for (const [nm, at] of [['onto', [8, 4]], ['past', [9, 4]]]) { await bike(...at); await down('ArrowDown', 'ArrowRight'); const o = await run(60); await up('ArrowDown', 'ArrowRight'); await run(500); const n = await ev(() => __menu); if (!eq(o.path, [[at[0] + 1, 5, 'downright']]) || n) F.push('the motorbike ' + nm + ' a tram\'s stop on a diagonal: it went ' + sh(o.path) + ' and the travel menu opened ' + n + ' time(s); it is ridden over, with no menu'); } }
        await ev(h => { if (h) TROLLEYAT.pop(); if (window.__travel) openTravel = __travel; }, has); }

      /* ── 20 · [keys down, keys up, ms], drawn frame by frame ── */
      { await bike(3, 2); const rest = (await drawn(16))[0], bad = []; let was = rest, gone = 0, slant = 0, odd = '';
        for (const [d, u, ms] of [[['ArrowDown', 'ArrowRight'], [], 420], [['ArrowUp'], ['ArrowDown'], 400], [[], ['ArrowUp'], 300], [[], ['ArrowRight'], 300], [['ArrowDown', 'ArrowLeft'], [], 400], [[], ['ArrowDown', 'ArrowLeft'], 400]]) { await down(...d); await up(...u);
          for (const o of await drawn(ms)) { const go = unit(DIAG[o.dir] ? DIAG[o.dir].slice(2) : STR[o.dir]), way = [o.at[0] - was.at[0], o.at[1] - was.at[1]], far = Math.hypot(...way), say = s => bad.push('riding ' + o.dir + ' at ' + r3(o.f) + ', ' + s); gone += far; if (DIAG[o.dir]) slant++;
            if (!near(o.front, go)) say('its front points along ' + r3(o.front) + ', and it is ' + r3(go)); if (!him(o.his, go)) say('he faces ' + r3(o.his) + ', and it is ' + r3(go));
            if (!near(o.at, o.f)) say('it is drawn at ' + r3(o.at)); if (!him(o.seat, rest.seat)) say('he sits at ' + r3(o.seat) + ' of its own frame, and at rest at ' + r3(rest.seat));
            if (Math.abs(o.roll - rest.roll - gone) > 1e-6) say('its wheels have rolled ' + (o.roll - rest.roll).toFixed(4) + ' squares, and it has gone ' + gone.toFixed(4)); if (o.n !== rest.n) say('the scene holds ' + o.n + ' of it');
            if (![0, 1, 2, 3].includes(o.turn)) odd = odd || 'ridden ' + o.dir + ' its turn is ' + sh(o.turn) + ', and whoever reads it sees one of the four'; was = o; } }
        if (odd) F.push(odd); if (slant < 60) F.push('only ' + slant + ' frames of the ride were on a diagonal, too few to say how it faces there'); if (bad.length) F.push('the motorbike ridden on the diagonals is drawn wrong ' + bad.length + ' times: ' + bad[0]);
        if (was.moving || was.dir !== 'downleft' || !near(was.front, unit([-1, 1]))) F.push('stopped after a diagonal, down and left: it ' + (was.moving ? 'still moves' : 'stands') + ', facing ' + r3(was.front) + ', and it keeps the way it faces');
        const cost = await ev(() => { const I = T3.renderer.info, c = () => { draw3d(); I.autoReset = false; I.reset(); draw3d(); /* every pass of the frame, not the last alone */ const r = [I.render.calls, I.render.triangles]; I.autoReset = true; let n = 0; T3.scene.traverse(o => { if (o.isMesh) n++; }); return r.concat(n); }, a = c(); bikeAt({ x: px, y: py, dir: 'left' }); return [a, c()]; });
        if (cost[0][2] !== cost[1][2] || cost[0][0] > cost[1][0] || cost[0][1] > cost[1][1] || !cost[1][0]) F.push('facing a diagonal the scene is ' + sh(cost[0]) + ' (draw calls, triangles, meshes) and facing straight on the same square ' + sh(cost[1]) + ', and it costs no more'); said.push('facing a diagonal ' + cost[0] + ' and straight ' + cost[1] + ' (draw calls, triangles, meshes)'); }

      /* ── 21 ── */
      { const off = async (from, K, how) => { await bike(...from); if (how) await g.press(how, 100); else { await down(...K); await run(100); await up(...K); } await run(400); const on = (await drawn(16))[0]; await down('Escape'); await up('Escape'); return [on, await drawn(2400)]; };
        let whole = 0; for (const [K, how, to] of [[['ArrowDown', 'ArrowRight'], null, 'right'], [['ArrowRight', 'ArrowDown'], null, 'down'], [['ArrowUp', 'ArrowLeft'], null, 'left'], [['ArrowLeft', 'ArrowUp'], null, 'up'], [null, 'upright', 'right'], [null, 'downleft', 'left']]) {
          const nm = 'got off after ' + (how ? 'the pad\'s ' + how + ' corner' : K.join(' and ')), [on, L] = await off([9, 4], K, how), i = L.findIndex(o => !o.ridden), want = ['down', 'left', 'up', 'right'].indexOf(to);
          if (!on.ridden || !DIAG[on.dir]) { F.push(nm + ': he was ' + (on.ridden ? 'facing ' + on.dir : 'off it') + ' before, and he sits facing a diagonal'); continue; } if (i < 0) { F.push(nm + ': he never got off'); continue; }
          const T = L.slice(0, i + 1); let prev = on, top = 0; for (const o of T) { top = Math.max(top, apart(o.front, prev.front), o.his ? apart(o.his, prev.his) : 0); if (!near(o.at, on.at) || (o.ridden ? !him(o.seat, on.seat) : o.body && Math.hypot(o.body[0] - prev.body[0], o.body[2] - prev.body[2]) > 0.005)) top = 999; prev = o; }
          if (top > LEAP) F.push(nm + ': it turned ' + (top === 999 ? 'and it, or he on its seat, jumped' : top.toFixed(1) + ' degrees between two frames') + ', and it is no more than ' + LEAP); if (i * 16 > QUICK || i < 2) F.push(nm + ': he began to get off ' + i * 16 + ' ms after the press, and it turns straight first, in no more than ' + QUICK);
          if (!T.every(o => him(o.his, o.front) || !o.ridden)) F.push(nm + ': he did not turn with it'); whole = Math.max(whole, i * 16);
          const e = L[L.length - 1]; if (e.turn !== want || !near(e.front, STR[to]) || e.mount || e.ridden || !eq(e.park, on.p)) F.push(nm + ': it is left at ' + e.park + ' facing ' + r3(e.front) + ' (turn ' + e.turn + '), and it is ' + on.p + ', facing ' + to);
          /* the same square, facing that way from the start */
          await bike(...on.p, to); await drawn(16); await down('Escape'); await up('Escape'); const S = await drawn(1500), j = S.findIndex(o => !o.ridden), n = 1200 / 16 - 2, w = (A, k) => A.slice(k, k + n).map(o => [o.body, o.his, o.front, o.at, o.p].flat());
          const a = w(L, i + 1), b = w(S, Math.max(j, 0))   /* the turn ends in a frame of its own; a key pressed is seen a frame on */, k = a.findIndex((v, q) => !b[q] || !near(v, b[q]));
          if (j < 0 || a.length < n || k >= 0) F.push(nm + ': once straight, getting off is not what it is facing ' + to + ' from the start (frame ' + k + ' of ' + a.length + ': ' + sh(a[k]) + ' and ' + sh(b[k]) + ')'); }
        said.push('turned straight in ' + whole + ' ms before he gets off');
        /* over the door at (7,11), which it would shut */
        { const [on, L] = await off([6, 9], ['ArrowDown', 'ArrowRight']), e = L[L.length - 1]; let top = 0, slid = 0, prev = on; for (const o of L.filter(o => o.ridden)) { top = Math.max(top, apart(o.front, prev.front), o.his ? apart(o.his, prev.his) : 0); slid = Math.max(slid, Math.hypot(o.at[0] - prev.at[0], o.at[1] - prev.at[1])); prev = o; }
          if (!eq(on.p, [7, 10]) || on.dir !== 'downright') F.push('ridden down and right to 7,10 it is at ' + on.p + ' facing ' + on.dir); else if (top > LEAP || slid > 16 / RIDEMS + 1e-6 || eq(e.park, [7, 10]) || e.ridden || !near(e.front, STR.right) || e.turn !== 3) F.push('got off after a diagonal where it would shut a door: it turned ' + top.toFixed(1) + ' degrees and slid ' + slid.toFixed(3) + ' between two frames, and is left at ' + e.park + ' facing ' + r3(e.front) + '; it turns, rolls back off 7,10 and is left straight'); }
        /* no room: every side shut once he is there */
        { await bike(9, 4); await down('ArrowDown', 'ArrowRight'); await run(100); await up('ArrowDown', 'ArrowRight'); await run(400); await ev(() => { __said.length = 0; const G = WORLDS.dg.grid; [[10, 4], [10, 6], [9, 5], [11, 5]].forEach(([x, y]) => { G[y][x] = '#'; }); }); await down('Escape'); await up('Escape'); const e = (await drawn(400)).pop(), t = await ev(() => { const G = WORLDS.dg.grid; [[10, 4], [10, 6], [9, 5], [11, 5]].forEach(([x, y]) => { G[y][x] = '.'; }); return __said.length; });
          if (!e.ridden || !near(e.front, unit([1, 1])) || t !== 1) F.push('with no room to get off after a diagonal he ' + (e.ridden ? 'sits' : 'is off it') + ', facing ' + r3(e.front) + ', told ' + t + ' time(s); he stays as he was, and is told once'); }
        /* the flat camera halfway through the turn */
        { await bike(9, 4); await down('ArrowDown', 'ArrowRight'); await run(100); await up('ArrowDown', 'ArrowRight'); await run(400); await down('Escape'); await up('Escape'); const half = (await drawn(64)).pop(); await ev(() => camSet('top')); await run(64, 16); await ev(() => camSet('3d')); const e = (await drawn(400)).pop();
          if (!half.ridden || near(half.front, unit([1, 1])) || near(half.front, STR.right)) F.push('64 ms after the press he is not in the middle of the turn (facing ' + r3(half.front) + '), so leaving the 3D camera there was not asked'); else if (e.ridden || !near(e.front, STR.right) || e.turn !== 3) F.push('the flat camera in the middle of the turn: it stands facing ' + r3(e.front) + (e.ridden ? ', still ridden' : '') + ', and it is parked facing right');
          /* and got on again it is straight, and off again without a turn */
          await ev(() => { px = fx = bikeAt().x - 1; py = fy = bikeAt().y; dir = 'right'; portalT = warpT = 0; }); const r = await ev(() => bikeSwap(true)); await run(1600, 16); const b = (await drawn(16))[0]; if (r !== 'on' || !b.ridden || !near(b.front, STR.right)) F.push('got on again after that (' + r + ') he rides facing ' + r3(b.front) + ', and it is right'); }
        /* a panel opened halfway through the turn, and shut again: at the first frame, in the middle, and at the last before its end */
        for (const ms of [16, 80, 160]) { await bike(9, 4); await down('ArrowDown', 'ArrowRight'); await run(100); await up('ArrowDown', 'ArrowRight'); await run(400); await down('Escape'); await up('Escape'); const half = (await drawn(ms)).pop(); await ev(() => { document.getElementById('settings').hidden = false; }); const under = (await drawn(600)).pop(); await ev(() => { document.getElementById('settings').hidden = true; }); const L = await drawn(2400), e = L[L.length - 1]; let top = apart(L[0].front, half.front), prev = L[0]; for (const o of L.filter(o => o.ridden)) { top = Math.max(top, apart(o.front, prev.front)); prev = o; }
          if (!half.ridden || near(half.front, STR.right)) F.push(ms + ' ms after the press he is not in the turn (facing ' + r3(half.front) + '), so a panel there was not asked'); else if (!under.ridden || top > LEAP || e.ridden || e.mount || !near(e.front, STR.right) || e.turn !== 3) F.push('a panel opened ' + ms + ' ms into the turn and shut again: he ' + (e.ridden ? 'still sits on it' : under.ridden ? 'is off it' : 'got off behind the panel') + ', it faces ' + r3(e.front) + ' and turned ' + top.toFixed(1) + ' degrees between two frames; the turn waits, goes on from where it was, and he gets off'); } }

      /* ── 22 ── */
      { const late = [], taps = []; for (const K of [['ArrowDown', 'ArrowRight'], ['ArrowRight', 'ArrowDown']]) for (const gap of [8, 16, 32, LAND]) { await bike(3, 2); await down(K[0]); const a = await run(gap); await down(K[1]); const b = await run(200), p = a.path.concat(b.path); await up(...K); await run(500); if (!p.length || p[0][2] !== 'downright') late.push(K[1] + ' ' + gap + ' ms after ' + K[0] + ': ' + sh(p)); }
        if (late.length) F.push('riding, two keys pressed up to ' + LAND + ' ms apart from standing still: ' + late.length + ' of 8 began with no diagonal step (' + late[0] + ')');
        for (const ms of [4, 20, 40, 44, 48, 60, 100]) { await bike(3, 3); await down('ArrowRight'); const a = await run(ms); await up('ArrowRight'); const p = a.path.concat((await run(500)).path); if (!eq(p, [[4, 3, 'right']])) taps.push(ms + ' ms: ' + sh(p)); }
        if (taps.length) F.push('riding, one key tapped rides one square, and it did not ' + taps.length + ' time(s) of 7: ' + taps[0]);
        let n = 0, stray = 0, first = ''; for (const gap of [40, GAP]) for (const K of [['ArrowDown', 'ArrowRight'], ['ArrowRight', 'ArrowDown']]) for (let t = 230; t < 400; t += 17) { await bike(3, 2); await down('ArrowDown', 'ArrowRight'); const a = await run(t); await up(K[0]); const b = await run(gap); await up(K[1]); const c = await run(400), P = a.path.concat(b.path, c.path).filter(q => q[2].length < 6); n++; if (P.length || !a.path.length) { stray++; first = first || K[0] + ' let go ' + t + ' ms in and ' + K[1] + ' ' + gap + ' ms after: ' + sh(P[0]); } }
        if (stray) F.push('riding, two keys let go up to ' + GAP + ' ms apart added a straight step ' + stray + ' times of ' + n + ' (' + first + ')'); }
    } catch (e) { F.push('the motorbike\'s page stopped the check: ' + String(e.message).split('\n')[0].slice(0, 200)); }
    finally { pageErrs('with DIAGTAKE=' + TAKE, g); await g.pp.close(); } }

  /* ── 23 ── */
  async function eachWord() { const o = await open({ take: '["motorbike"]', bike: true }); if (o.warns.length) F.push('DIAGTAKE=["motorbike"] says a warning: ' + o.warns[0]);
      if (baseWalk) { const c = await walk(o, true); same('with DIAGTAKE=["motorbike"] a walk on foot', c, baseWalk.slice(0, c.length)); }
      await o.ev(() => { camSet('top'); ctl = 'pad'; applyCtl(); }); await o.put(9, 4); const p = (await o.press('upright', 100)).path; await o.run(500); if (!eq(p, [[10, 4, 'right']])) F.push('with DIAGTAKE=["motorbike"] the pad\'s upright corner, on foot: he went ' + sh(p) + ', and he walks one square right');
      if (await mount(o)) { await o.ev(() => { T3.yaw = 0; __bike(9, 4, 'right'); }); await o.down('ArrowDown', 'ArrowRight'); const q = (await o.run(100)).path; await o.up('ArrowDown', 'ArrowRight'); await o.run(500); if (!eq(q, [[10, 5, 'downright']])) F.push('with DIAGTAKE=["motorbike"] and down and right held, riding: it went ' + sh(q) + ', and it is one square down and right');
        /* the 3D camera left (as when its picture is lost) with two keys down; K[1] is the key pressed last */
        for (const K of [['ArrowDown', 'ArrowRight'], ['ArrowRight', 'ArrowDown']]) for (const first of K) { const way = K[1].slice(5).toLowerCase(), other = K.find(k => k !== first); await o.ev(() => { camSet('3d'); T3.yaw = 0; __bike(3, 2, 'right'); }); await o.down(...K); const rode = (await o.run(250)).path; await o.ev(() => camSet('top')); const foot = await o.ev(() => !bikeRidden()); await o.run(240); await o.up(first);
          const a = (await o.run(700)).path, on = first === K[0]; await o.up(other); const b = (await o.run(300)).path, c = (await o.run(1500)).path, e = await o.st(), nm = 'with DIAGTAKE=["motorbike"], ' + K.join(' and then ') + ' held and the 3D camera left, ' + first + ' let go first: ';
          if (!rode.length || rode.some(p => p[2] !== 'downright') || !foot) F.push(nm + 'he ' + (foot ? 'rode ' + sh(rode) : 'is still riding') + ' before it, so it was not asked');
          else if ((on ? a.length < 2 : a.length) || a.some(p => p[2] !== way) || b.length || c.length || e.moving || e.held) F.push(nm + 'he went ' + sh(a) + ', then with no key down ' + sh(b.concat(c)) + (e.held ? ', "' + e.held + '" still held' : '') + '; he goes ' + way + ' while the key pressed last is down, and stands once it is let go');
          await o.ev(() => { held = null; KEYSDOWN.clear(); }); await o.run(400); } }
      pageErrs('with DIAGTAKE=["motorbike"]', o); await o.pp.close(); }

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

    /* ── 5 ── */
    for (const [nm, at, K, to] of SHUT) {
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

    /* ── 12 · along the bottom wall, a door in it at (7,11) ── */
    { const at = async (from, K, ms) => { await put(...from); await down(K[0]); const a = await run(K[1] ? 100 : ms); if (!K[1]) return a.path; await down(K[1]); const b = await run(ms); return a.path.concat(b.path); }, off = async (...K) => { await up(...K); await run(1500); };
      const along = await at([4, 10], ['ArrowRight', 'ArrowDown'], 2000); await off('ArrowRight', 'ArrowDown');
      if (along.length < 7 || along.some(p => p[1] !== 10 || p[2] !== 'right')) F.push('along a wall with a door in it, right and then down held: he went ' + sh(along) + ', and he walks on past the door');
      await put(15, 7); await down('ArrowRight', 'ArrowDown'); const side = await run(60); await off('ArrowRight', 'ArrowDown'); if (!eq(side.path, [[16, 7, 'right']])) F.push('a door below him in the open, down pressed last: he went ' + sh(side.path) + ', and it is one square right, past it');
      const one = await at([7, 10], ['ArrowDown'], 60); await up('ArrowDown'); await run(1500); const e = await st();
      if (!eq(one, [[7, 11, 'down']]) || e.x !== 1 || e.y !== 1) F.push('down alone at the door: he went ' + sh(one) + ' and stands at ' + e.x + ',' + e.y + ', and he goes in');
      await ev(() => { WORLDS.dg.grid[10][8] = '#'; }); await put(7, 10); await down('ArrowRight', 'ArrowDown'); const two = await run(60); await off('ArrowRight', 'ArrowDown'); await ev(() => { WORLDS.dg.grid[10][8] = '.'; });
      if (!eq(two.path, [[7, 11, 'down']])) F.push('at the door with the way beside it shut, right and down held: he went ' + sh(two.path) + ', and he goes in'); }

    /* ── 13 · up held, let go where the engine does not hear it; then right alone ── */
    for (const [nm, deaf, panel] of [['a view over the page that keeps its keys to itself', 'view', false], ['a panel, and a keyup nothing hears', 'lost', true]]) {
      await put(3, 5); await down('ArrowUp'); await run(100); await ev(([d, p]) => { window.__deaf = d; if (p) document.getElementById('settings').hidden = false; held = null; }, [deaf, panel]); await run(400);
      await up('ArrowUp'); await run(100); await ev(p => { window.__deaf = ''; if (p) document.getElementById('settings').hidden = true; }, panel); const a = await run(600); await down('ArrowRight'); const b = await run(700); await up('ArrowRight'); const c = await run(1200);
      if (a.path.length || b.path.length < 2 || b.path.concat(c.path).some(p => p[2] !== 'right') || c.path.length) F.push('up let go behind ' + nm + ': he then went ' + sh(a.path) + ', with right held ' + sh(b.path) + ' and with nothing held ' + sh(c.path) + '; he stands, walks right, and stands');
      await ev(() => { KEYSDOWN.clear(); held = null; }); await run(400); }

    /* ── 14 · a stop of this check's own at (9,5) ── */
    { const has = await ev(() => { if (typeof TROLLEYAT === 'undefined' || !Array.isArray(TROLLEYAT)) return false; window.__menu = 0; window.__travel = openTravel; openTravel = () => { __menu++; }; TROLLEYAT.push({ world: 'dg', row: 6, from: 0, to: 19, stops: [{ x: 9, y: 5 }] }); return troIsStop('dg', 9, 5); });
      if (!has) said.push('no tram line can be laid in this shell, so a stop was not asked');
      else { for (const [nm, at, K, to, menu] of [['on a diagonal', [8, 4], ['ArrowDown', 'ArrowRight'], [9, 4, 'right'], 0], ['below him, down pressed last', [9, 4], ['ArrowRight', 'ArrowDown'], [10, 4, 'right'], 0], ['below him, down alone', [9, 4], ['ArrowDown'], [9, 5, 'down'], 1]]) {
          await put(...at); await ev(() => { __menu = 0; }); await down(...K); const o = await run(60); await up(...K); await run(600); const n = await ev(() => __menu);
          if (!eq(o.path, [to]) || n !== menu) F.push('a tram\'s stop ' + nm + ': he went ' + sh(o.path) + ' and the travel menu opened ' + n + ' time(s), and it is ' + sh(to) + ' and ' + menu); }
        await ev(() => { TROLLEYAT.pop(); openTravel = __travel; }); } }

    /* ── 15 ── */
    { const bad = [], taps = []; for (const K of [['ArrowDown', 'ArrowRight'], ['ArrowRight', 'ArrowDown']]) for (const gap of [8, 16, 32, LAND]) { await put(3, 2); await down(K[0]); const a = await run(gap); await down(K[1]); const b = await run(300), p = a.path.concat(b.path); await up(...K); await run(600); if (!p.length || p[0][2] !== 'downright') bad.push(K[1] + ' ' + gap + ' ms after ' + K[0] + ': ' + sh(p)); }
      if (bad.length) F.push('two keys pressed up to ' + LAND + ' ms apart from standing still: ' + bad.length + ' of 8 began with no diagonal step (' + bad[0] + ')');
      for (const f of [4, 16, 50]) for (const n of f === 4 ? [1, 5, 10, 11, 12, 13, 25] : [1, 2, 3, 4]) { await put(3, 3); await down('ArrowRight'); const a = await run(n * f, f); await up('ArrowRight'); const b = await run(600, f), p = a.path.concat(b.path); if (!eq(p, [[4, 3, 'right']])) taps.push(n * f + ' ms in frames of ' + f + ': ' + sh(p)); }
      for (const late of [12, 15]) { await put(3, 3); await down('ArrowRight'); await run(32, 16); await ev(ms => __lag(ms), late); await up('ArrowRight'); const p = (await run(600, 16)).path; if (!eq(p, [[4, 3, 'right']])) taps.push(32 + late + ' ms, let go between two frames: ' + sh(p)); }
      if (taps.length) F.push('one key tapped takes one step, and it did not ' + taps.length + ' time(s) of 17: ' + taps[0]);
      await put(3, 3); await down('ArrowRight'); const o = await run(45 + 5 * 240 + 30); await up('ArrowRight'); await run(500); if (o.path.length !== 6) F.push('right held for ' + (45 + 5 * 240 + 30) + ' ms: he began ' + o.path.length + ' steps, and it is 6, the wait before the first alone'); }

    /* ── 17 · up and right, down pressed, then up let go, at every phase of a step ── */
    { let n = 0, bad = 0, first = ''; for (let t = 340; t < 680; t += 34) { await put(2, 5); await down('ArrowRight', 'ArrowUp'); const a = await run(t); await down('ArrowDown'); const b = await run(48); await up('ArrowUp'); const c = await run(400); await up('ArrowDown', 'ArrowRight'); await run(600); n++;
        const p = a.path.concat(b.path, c.path), still = t + 48 + 400 - a.ms - b.ms - c.ms; if (still > 4 * FRAME || p.some(q => q[2].length < 6) || p[p.length - 1][2] !== 'downright') { bad++; first = first || t + ' ms in: ' + sh(p) + ', standing still for ' + still + ' ms'; } }
      if (bad) F.push('up and right turned into down and right ' + bad + ' times of ' + n + ' with a pause or a straight step (' + first + ')'); }

    /* ── 8 · last, since it leaves him on the motorbike ── */
    { await put(9, 4); await ev(() => { camSet('top'); if (!droneUp()) Object.assign(DRONE, { on: true, land: false, want: 0, w: world, x: px, y: py, fx, fy, sx: px, sy: py, mt: 1, sdx: 1, sdy: 0 }); });
      const fly = async f => { const a = await ev(() => [DRONE.x, DRONE.y]); try { await f(); } catch (e) { return 'nowhere, stopped by an error: ' + String(e.message).split('\n')[0].slice(0, 120); } finally { await up('ArrowDown', 'ArrowRight'); await g.pp.mouse.up(); } const b = await ev(() => [DRONE.x, DRONE.y]); return [b[0] - a[0], b[1] - a[1]]; }, e0 = g.err.length;
      const a = await fly(async () => { await down('ArrowDown', 'ArrowRight'); await run(20); await up('ArrowDown', 'ArrowRight'); await run(600); }), b = await fly(async () => { await g.press('downleft', 20); await run(600); }), s = await st();
      if (!eq(a, [1, 0]) || !eq(b, [-1, 0]) || g.err.length > e0) F.push('the drone under two keys went ' + a + ' and under the pad\'s corner ' + b + (g.err.length > e0 ? ', and the page threw: ' + g.err[e0] : '') + '; it flies one straight square, right and then left');
      if (s.x !== 9 || s.y !== 4) F.push('the drone\'s keys walked him to ' + s.x + ',' + s.y);
      /* 16, the drone: down and then right, so it flies right */
      let n = 0, stray = 0; for (let t = 300; t < 460; t += 16) { await ev(() => Object.assign(DRONE, { x: 5, y: 2, fx: 5, fy: 2, sx: 5, sy: 2, mt: 1 })); await down('ArrowDown', 'ArrowRight'); await run(t); await up('ArrowRight'); await run(48); await up('ArrowDown'); await run(500); n++; if (await ev(() => DRONE.y) !== 2) stray++; }
      if (stray) F.push('the drone flown right with down held too, right let go and down 48 ms after: it went a square down ' + stray + ' times of ' + n);
      await ev(() => { dronePut(false); }); }
    { const m = await mount(g); if (m === null) said.push('no 3D camera in this shell, so the motorbike was not ridden'); else if (!m) F.push('the motorbike could not be got on, so two keys on it were not asked');
      else { const ride = async f => { const a = await ev(() => [px, py]), o = await f(), b = await ev(() => ({ at: bikeAt(), front: DIRS[BIKETURN[bikeAt().turn]] })); let q = a; const bad = o.path.filter(p => { const r = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) !== 1 || p[2].length > 5; q = p; return r; });
          return !o.path.length ? 'did not move' : bad.length ? 'took ' + bad.length + ' of ' + o.path.length + ' steps that are not straight (' + sh(bad[0]) + ')' : !eq([q[0], q[1]], [b.at.x, b.at.y]) ? 'left the motorbike behind' : !eq(b.front, await ev(() => DIRS[dir])) ? 'faces another way than he goes' : ''; };
        const a = await ride(async () => { await down('ArrowDown', 'ArrowRight'); const o = await run(700); await up('ArrowDown', 'ArrowRight'); await run(300); return o; }), b = await ride(async () => { const o = await g.press('downright', 300); await run(300); return o; });
        /* 16, the motorbike: the same, and then down let go first */
        const back = () => ev(() => { px = fx = 3; py = fy = 2; moving = false; held = null; bikeAt({ x: 3, y: 2, dir: 'right' }); }); let n = 0, stray = 0, slow = 0; for (let t = 300; t < 460; t += 16) { await back(); await down('ArrowDown', 'ArrowRight'); await run(t); await up('ArrowRight'); const p = await run(48); await up('ArrowDown'); const q = await run(500); n++; if (p.path.concat(q.path).some(s => s[2] !== 'right')) stray++;
          await back(); await down('ArrowDown', 'ArrowRight'); await run(t); await up('ArrowDown'); const o = await run(480); await up('ArrowRight'); await run(300); if (480 - o.ms > 4 * FRAME) slow++; }
        if (stray) F.push('the motorbike ridden right with down held too, right let go and down 48 ms after: it went down ' + stray + ' times of ' + n);
        if (slow) F.push('the motorbike ridden right with down held too, down let go first: it stood still in the middle of the ride ' + slow + ' times of ' + n);
        if (a) F.push('on the motorbike with two keys held he ' + a + '; it is ridden four ways'); if (b) F.push('on the motorbike with the pad\'s corner pressed he ' + b + '; it is ridden four ways'); } }
  } catch (e) { F.push('the switch-on page stopped the check: ' + String(e.message).split('\n')[0].slice(0, 200)); }
  pageErrs('with DIAGTAKE=["player"]', g); await g.pp.close();
  if (base) { const [a, b] = [await open({ take: '["player"]', bike: true }), await open({ take: '["player"]', bike: true, engine: base })];
    /* an engine that never learned the switch walks him the four ways whatever a world names, and keeps no key held down beside another: there the walk is not asked, and
       of the ride, four ways on both, the stretches before a key is let go beside another (counted from where he gets on), without the word for what is held (the sixth of a
       frame's seven), which that one has no diagonal of */
    const [c, d] = [await walk(a), await walk(b)], from = await b.ev(() => typeof DIAGON !== 'undefined') ? 0 : c.findIndex(v => !Array.isArray(v)), nm = 'with DIAGTAKE=["player"] a ';
    if (!from) same(nm + 'walk and a ride by the keys and the pad', c, d);
    else { const [x, y] = [c, d].map(L => [0, 1, 2, 5, 6].filter(k => from + k < L.length).map(k => L[from + k]).map(v => Array.isArray(v) ? v.map(f => { const q = f.split(','); if (q.length === 7) q.splice(5, 1); return q.join(); }) : v));
      same(nm + 'ride by the keys, before any is let go,', x, y); said.push('NOT ASKED, the engine at ' + ref + ' not knowing DIAGTAKE: a walk where a world names the player, and a ride there once one of two keys is let go, and which key it says is held on the ride before that; ' + (x[0] ? 'the ride before it, ' + x.filter(Array.isArray).flat().length + ' frames, is as there' : 'and no 3D camera here, so no ride')); }
    await a.pp.close(); await b.pp.close(); }
  await ridden(); try { await eachWord(); } catch (e) { F.push('the page with DIAGTAKE=["motorbike"] stopped the check: ' + String(e.message).split('\n')[0].slice(0, 200)); }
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
