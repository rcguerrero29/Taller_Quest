'use strict';
/* A SHOP WALKED INTO — the check (engine/engine.js, grep "A SHOP WALKED INTO"; engine/engine3d.js, grep "A SHOP WALKED INTO, IN 3D").
   Run alone: `node test/lib/walkin.js [--node] [--index <shell>] [--base <ref>] [--only skeleton,front,doors,inside,near,wear,lamps-paper,doorway | --ready]`; also from
   test/engine.smoke.js. Sentences 1 to 4 and W8 are plain node (--node asks them and the lanes' node halves alone); the rest stand on a
   page of this check's own, where a small world ("wk") is laid before the engine loads and OUTLINES is declared as a pack does.

   1. THE RULES, each red on its own plant and in its own words; the good shop names nothing on any of the four sides, whichever way
      its building's ring is written; and nothing thrown at the edge is an error.
   2. THE SQUARES. On each side the open ones, the shut ones, the doorway, the keeper's and the way out are the ones worked out here by
      hand and turned, none shared; what a pack holds of it after the boot cannot be changed.
   3. CUT FROM ITS BUILDING. The building's one mesh holds nothing inside the shop's block and reaches it on every side; the group
      stands where the block does, and each square of the room, taken to the shop's frame, lies in the room.
   4. OFF WHERE NOTHING ASKS. Buildings whose fronts say no `walk` (a shop of the old kind, urns, tiles, a low wall, a ledge) are built byte
      for byte as the base's engine builds them, and stand no group. And WHO STANDS BESIDE ONE is as he was: a whole shop on either
      side of a shop walked into, on one front, is triangle for triangle the shop the base's engine builds beside a plain wall.
   5. IN AND OUT ON FOOT, by real keys, with no change of place: straight up into the shop, to the keeper's side of the counter, and
      out again; and with two keys held, from either side of the doors, wherever diagonals are on. The furniture stops him, the walls and
      windows stop him, and nobody else's square changed.
   6. HE IS SEEN. In each of the four turns of the camera, on every open square, no wall and no roof of the shop or its building stands
      solid between the camera and him; back on the street every one of them is there again.
   7. OFF, IN A PAGE. The same world with a shop of the old kind lays the base's rows, solid letters and buildings, stands the base's
      scene, and every step from every square is the base's.
   W8. EACH IS DRAWN AS IT WAS. A shop walked into of every top and every pair of windows the base knows, its doorway one square wide or two, painted or not, is
      byte for byte the shop the base's engine draws: its building, its front, its roof, its walls, its floor, its things and its doors. A change that means
      to alter some of them names them in MEANT, and says so aloud.
   And each lane's own, in a file of its own: walkin-front.js (the front and how it opens), walkin-doors.js (the two leaves),
   walkin-inside.js (the room, the furniture, the goods), walkin-near.js (a street of six, 2026-12-25); and each pair of trades' own,
   walkin-wear.js (clothes and bags) and walkin-lamps-paper.js, the same day. A sentence nobody has written yet is told,
   NOT YET, and is a fault of a whole run. While the three are being filled the build check asks --ready: the skeleton's own and those
   of each lane whose file says `ready: true`, naming aloud the ones that do not; `--only` asks some of them. */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const parts = require('./parts.js'), ROOT = parts.ROOT, { unread } = require('./unread.js');
const LANES = ['front', 'doors', 'inside', 'near', 'wear', 'lamps-paper', 'doorway'];

/* ── the check's own world and shop: 24 squares each way, plain floor in a wall; a building 14 wide and 9.5 deep whose south side runs
   through the middle of row 14; the shop 8 wide in the middle of it, its doorway at (12,14), its room 8 squares wide and 5 deep ── */
const N = 24, ROWS = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => x && y && x < N - 1 && y < N - 1 ? '.' : '#').join(''));
const RING = [[5, 5], [19, 5], [19, 14.5], [5, 14.5]];
const WALK = { deep: 5.5, door: [12, 14], keeper: [10, 9], h: 4.6, things: [{ kind: 'counter', at: [9, 10], w: 3 }, { kind: 'shelf', at: [15, 9], d: 4, goods: 'bread' }, { kind: 'shelf', at: [8, 12], d: 2, goods: 'cakes' }, { kind: 'table', at: [13, 11], d: 2, goods: 'bread' }] };
const clone = v => JSON.parse(JSON.stringify(v));
const shopPiece = (walk, more) => Object.assign({ kind: 'shop', w: 8, rise: 0.4, name: 'SOLPAN', c: '#E9C98F', roof: '#8A5A3A' }, walk ? { walk: clone(walk) } : {}, more || {});
const building = (walk, more) => Object.assign({ pts: clone(RING), wall: '#D9925A', cap: '#CDC4B2', h: 4.2, roof: { kind: 'flat', wall: walk ? 0.3 : 0.2 }, fronts: [{ edge: 2, pieces: [{ kind: 'wall', w: 3 }, shopPiece(walk), { kind: 'wall', w: 3 }] }] }, more || {});
/* the same building for an engine from before there was a shop at all: a plain wall in its place, as wide. An engine that does not know a word refuses the
   building whole and stands none, so beside such a one (test/lib/unread.js says when, by its own words) all the rest of it is asked with the wall, and the shop is named as not asked */
const walled = o => { const b = clone(o); (b.fronts || []).forEach(f => { f.pieces = f.pieces.map(p => p.kind === 'shop' ? { kind: 'wall', w: p.w } : p); }); return b; };
const notKnown = (E, B, o) => { const [now, was] = [E, B].map(q => q.outlineFaults({ t: [o] }, { t: ROWS }, [])); return unread(was, now); };
/* the other square of a doorway two squares wide, beside `door` along the building's side, before anything is turned; and the good shop with one */
const second = (o, w) => [w.door[0] + 1, w.door[1]], WIDE = Object.assign({}, WALK, { wide: 2 });
/* a quarter turn of the whole world, k times: a point (x,y) to (N-y,x), a square to the square it lies on */
const pt = ([x, y], k) => k ? pt([N - y, x], k - 1) : [x, y], sq = ([x, y], k) => k ? sq([N - 1 - y, x], k - 1) : [x, y];
function turned(o, k) { const b = clone(o); b.pts = b.pts.map(p => pt(p, k)); b.fronts.forEach(f => f.pieces.forEach(p => { if (p.soon) p.soon.door = sq(p.soon.door, k); const w = p.walk; if (!w) return; w.door = (w.wide === 2 ? [w.door, second(o, w)] : [w.door]).map(q => sq(q, k)).sort((a, b) => a[0] + a[1] - b[0] - b[1])[0]; w.keeper = sq(w.keeper, k);
  w.things.forEach(q => { for (let j = 0; j < k; j++) { const W = q.w || 1, D = q.d || 1; q.at = [N - 1 - (q.at[1] + D - 1), q.at[0]]; q.w = D; q.d = W; } }); })); return b; }
/* the same building, its ring written the other way round */
function backward(o) { const b = clone(o), n = b.pts.length; b.pts.reverse(); b.fronts.forEach(f => { f.edge = (2 * n - 2 - f.edge) % n; f.pieces.reverse(); }); return b; }
/* by hand: the squares of the furniture, and of the room */
const HANDSHUT = [[9, 10], [10, 10], [11, 10], [15, 9], [15, 10], [15, 11], [15, 12], [8, 12], [8, 13], [13, 11], [13, 12]];
const HANDOPEN = [[12, 14]].concat(...[9, 10, 11, 12, 13].map(y => [8, 9, 10, 11, 12, 13, 14, 15].map(x => [x, y]))).filter(t => !HANDSHUT.some(s => s[0] === t[0] && s[1] === t[1]));

/* ── the engine's own code, cut out of a tree or a commit, as test/lib/outlines.js cuts it ── */
function loadEngine(read, label) {
  const cut = (src, from, to) => { const a = src.indexOf(from), b = a < 0 ? -1 : src.indexOf(to, a); if (a < 0 || b < 0) throw new Error(label + ' has no ' + JSON.stringify(from) + ' … ' + JSON.stringify(to)); return src.slice(a, b); };
  const line = (src, start) => { const l = src.split('\n').find(x => x.startsWith(start)); if (!l) throw new Error(label + ' has no line starting ' + JSON.stringify(start)); return l; };
  const e = read('engine/engine.js'), e3 = read('engine/engine3d.js'), ctx = vm.createContext({ console });
  vm.runInContext(parts.threeText(), ctx, { filename: 'vendor/three.min.js' });
  const helpers = ['const hex2rgb=', 'const rgb2hex=', 'const mixHex=', 'const shadeHex='].map(s => line(e, s)).join('\n');
  const names = ['outlineFaults', 'outlineIn', 'olWalks', 'olWalkPlace', 'olWalkCopy', 'WALKIN', 'WALKKEYS', 'WALKTHING', 'WALKGOODS', 'WALKHOLDS', 'WALKLOOK', 'WALKPORT', 'SOONKEYS', 'SOONGOODS', 'SOONLOOK', 'SOONFRONT', 'olSoonFaults', 'olSoonOf', 'olSoons', 'olSoonCopy', 'soonsOf', 'olSoonBay', 'olSoonTop', 'olSoonLook', 'olRoofAt', 'T3FRONT', 't3FrontParts', 't3Skin', 'T3SOON', 'T3SOONGOODS', 'T3SOONSHELL', 't3SoonGlass', 't3SoonArches', 't3SoonShop', 'SHOPG', 'OUTLINEG', 'SHOPFRONT', 't3Outlines', 't3WalkIns', 't3WalkAt', 't3WalkCut', 't3WalkRuns', 't3WalkFront', 't3WalkRoom', 't3WalkThings', 'T3WALKGOODS', 'T3WALKWARES', 'T3WALKWEAR', 'T3WALKWEAROF', 'T3WALKOF', 'T3WALKLAID', 't3WalkThingSee', 't3WalkHull', 't3WalkTop', 't3WalkAbove', 't3WalkRoof', 't3WalkDoors', 't3WalkDoorTick', 't3WalkDoorX', 't3WalkSee', 't3WalkSignTick', 't3WalkFlush', 't3WalkTuck', 'WALKSIGN', 't3BakeParts', 'T3ABC', 'shadeHex', 'structTop'];
  const code = '(function(tc,T3,document){let tintCol=null,tintDark=false,SOONWORDS=null;let world="t",AT=[0,0];const OUTL={};const T3GHOST=0.68;const t3Note=()=>{};const focusTile=()=>AT;const walkDoorWant=()=>false;\n' + helpers + '\n' + parts.cutBuilder(e3, label + "'s engine3d.js").code + '\n' + cut(e, 'const OUTLINEG=', '/* the tiles the game stands a person on') + '\n' +
    cut(e, 'const STRUCTCREST=', '/* whether any of a straight line on the ground') + '\n' +
    cut(e3, '/* THE BUILDINGS FROM OUTLINES (engine.js', '\nfunction t3Build(') + '\n;return {OUTL,stand:p=>{AT=p;},theme(c,d,f){tintCol=c;tintDark=!!d;tc=f;},words(w){SOONWORDS=w;},' + names.map(n => n + ':typeof ' + n + '!=="undefined"?' + n + ':undefined').join(',') + '};})';
  const T3 = { tintables: [], yaw: 0 }, paper = parts.paperDoc();   /* what the engine paints on a board is painted on this and can be read back; `theme` is its colour theme, `words` those a game gives the fronts that open soon */
  return Object.assign(vm.runInContext(code, ctx, { filename: label })(parts.THEME_TC, T3, paper.document), { T3, label, papers: paper.made, THREE: ctx.THREE });
}
const fromTree = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const fromGit = ref => f => execFileSync('git', ['-C', ROOT, 'show', ref + ':' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
/* a building stood in the cut engine: its own mesh and its shops' groups */
function stand(E, o) { const s = clone(o); if (E.olWalks) { const w = E.olWalks(s); if (w.length) s.shops = w; } E.OUTL.t = [s]; const g = new E.THREE.Group(); E.t3Outlines(g); if (E.t3WalkIns) E.t3WalkIns(g); g.updateMatrixWorld(true); E.T3.group = g; return { s, g, mesh: g.children.find(m => m.userData.building), groups: g.children.filter(m => m.userData.walkin) }; }

/* ── 1 · each rule on its own plant: [what is wrong, the change to the good shop, words its message must carry] ── */
const W_ = f => () => { const b = building(WALK), p = b.fronts[0].pieces[1]; f(p.walk, p, b); return b; };
const REDS = [
  ['walk is a word', W_((w, p) => { p.walk = 'yes'; }), 'it is an object'], ['walk is a list', W_((w, p) => { p.walk = []; }), 'it is an object'], ['walk is null', W_((w, p) => { p.walk = null; }), 'it is an object'],
  ['a key it does not have', W_(w => { w.sell = 1; }), 'walk says "sell"'],
  ['no depth', W_(w => { delete w.deep; }), 'deep is undefined'], ['off the half tile', W_(w => { w.deep = 5.3; }), 'deep is 5.3'], ['too shallow', W_(w => { w.deep = 2; }), 'deep is 2'], ['deeper than any', W_(w => { w.deep = 9; }), 'deep is 9'],
  ['deeper than the building', W_(w => { w.deep = 8; }, 0), null, b => { b.pts = [[5, 8], [19, 8], [19, 14.5], [5, 14.5]]; return b; }, 'would stand out of the back'],
  ['a height under a shop\'s', W_(w => { w.h = 3; }), 'h is 3'], ['a height in words', W_(w => { w.h = 'tall'; }), 'h is "tall"'],
  ['a top nobody builds', W_(w => { w.top = 'dome'; }), 'top is "dome"'], ['a roof with a thing on it nobody builds', W_(w => { w.top = 'timber'; w.above = 'pool'; }), 'above is "pool"'], ['plants on a sloped roof', W_(w => { w.top = 'tiles'; w.above = 'plants'; }), 'that stands on a flat roof'], ['plants, and no word of a flat roof', W_(w => { delete w.top; w.above = 'plants'; }), 'that stands on a flat roof'], ['windows nobody builds', W_(w => { w.windows = 'round'; }), 'windows is "round"'],
  ['a colour by name', W_(w => { w.floor = 'brown'; }), 'floor is "brown"'], ['markup for a colour', W_(w => { w.awn = '<b>'; }), 'awn is "<b>"'],
  ['no doorway', W_(w => { delete w.door; }), 'door is undefined'], ['a doorway between squares', W_(w => { w.door = [12.5, 14]; }), 'door is 12.5,14'],
  ['a doorway a row inside', W_(w => { w.door = [12, 13]; }), 'is not a square whose middle side 2 runs through'], ['a doorway at the end of the front', W_(w => { w.door = [8, 14]; }), 'nearer than 0.6 to the end'],
  ['a side that runs between two rows', () => { const b = building(WALK); b.pts = [[5, 5], [19, 5], [19, 14], [5, 14]]; return b; }, 'is not a square whose middle side 2 runs through'],
  ['a slanted side', () => { const b = building(WALK); b.pts = [[5, 5], [19, 5], [19, 14.5], [5, 13.5]]; const L = Math.hypot(14, 1); b.fronts[0].pieces[2].w = L - 11; return b; }, 'runs along neither x nor y'],
  ['no things', W_(w => { w.things = []; }), 'things is 0 long'], ['things in words', W_(w => { w.things = 'a table'; }), 'things is "a table"'], ['a thing that is null', W_(w => { w.things[3] = null; }), 'thing 3 is null'],
  ['a thing nobody makes', W_(w => { w.things[3].kind = 'piano'; }), 'thing 3 kind is "piano"'], ['a thing with a key it has not', W_(w => { w.things[3].price = 3; }), 'thing 3 says "price"'], ['a thing half a square wide', W_(w => { w.things[3].w = 0.5; }), 'thing 3 w is 0.5'], ['a thing 9 squares wide', W_(w => { w.things[3].w = 9; }), 'thing 3 w is 9'],
  ['a thing between squares', W_(w => { w.things[3].at = [13.5, 11]; }), 'thing 3 at is 13.5,11'], ['goods nobody makes', W_(w => { w.things[1].goods = 'cars'; }), 'thing 1 goods is "cars"'],
  ['a thing in the wall', W_(w => { w.things[1].d = 6; }), 'thing 1, a shelf, stands on (15,14)'], ['a thing out on the street', W_(w => { w.things[3].at = [13, 16]; }), 'is not in the room'],
  ['two things side by side', W_(w => { w.things[3].at = [14, 11]; }), 'things 1 and 3 have no clear square between them'], ['two things corner to corner', W_(w => { w.things[3].at = [12, 11]; }), 'things 0 and 3 have no clear square between them'],
  ['a thing in the way in', W_(w => { w.things[3] = { kind: 'table', at: [12, 13] }; }), 'the square inside its doors (12,13) is not clear'],
  ['no counter', W_(w => { w.things[0].kind = 'table'; }), 'it has 0 counters'], ['two counters', W_(w => { w.things[3].kind = 'counter'; }), 'it has 2 counters'],
  ['a keeper across the room', W_(w => { w.keeper = [13, 9]; }), 'does not stand beside the counter'], ['a keeper on the counter', W_(w => { w.keeper = [10, 10]; }), 'does not stand beside the counter'],
  ['a counter with its back to the wall', W_(w => { w.things[0].at = [9, 9]; w.keeper = [10, 8]; }), 'at the keeper\'s side of the counter is not clear'],
  ['a corner nobody can reach', W_(w => { w.things = [{ kind: 'counter', at: [9, 10], w: 6 }, { kind: 'shelf', at: [8, 12] }]; w.door = [12, 14]; w.keeper = [10, 9]; }), null, b => { b.fronts[0].pieces[1].walk.things = [{ kind: 'counter', at: [10, 9], d: 5 }]; b.fronts[0].pieces[1].walk.keeper = [11, 10]; return b; }, 'cannot be walked to from its doors'],
  /* read again after its rules named it, a bad one stopped the page at boot (2026-12-25): each of these is refused in words, and nothing is thrown */
  ...[['null', null], ['a number', 5], ['nothing', undefined], ['an object', {}], ['words', 'x'], ['one number', [1]]].map(([n, v]) => ['a keeper that is ' + n, W_(w => { w.keeper = v; }), 'keeper is ']),
  ['no keeper', W_(w => { delete w.keeper; }), 'keeper is undefined'], ['a doorway that is null', W_(w => { w.door = null; }), 'door is null'], ['a thing with no place', W_(w => { delete w.things[1].at; }), 'thing 1 at is undefined'],
  ['a gap in the list of things', W_(w => { delete w.things[1]; }), 'things is '], ['a list of things that carries a name of its own', W_(w => { w.things.constructor = 'x'; }), 'things is '], ['a keeper that carries a name of its own', W_(w => { w.keeper = Object.assign([10, 9], { constructor: 'x' }); }), 'keeper is '],
  ['a side by a name every object has', W_((w, p, b) => { b.fronts[0].edge = '__proto__'; }), 'edge is "__proto__"'], ['a piece that is null beside it', W_((w, p, b) => { b.fronts[0].pieces[0] = null; }), 'piece 0 is null'],
  /* what it inherits is not in the copy the game keeps, and the rules went on and threw (2026-12-25) */
  ['a walk that inherits every field', W_((w, p) => { p.walk = Object.create(w); }), 'walk only inherits its deep'], ['a walk that inherits its colour alone', W_((w, p) => { const c = Object.assign(Object.create({ floor: '#AA7744' }), w); p.walk = c; }), 'walk only inherits its floor'], ['a thing that inherits its size', W_(w => { w.things[3] = Object.assign(Object.create({ d: 2 }), { kind: 'table', at: [13, 11] }); }), 'thing 3 only inherits its d'], ['a thing that inherits every field', W_(w => { w.things[1] = Object.create(w.things[1]); }), 'thing 1 only inherits its kind'],
  /* a doorway two squares wide (mq-v413): whatever is asked of a doorway's square is asked of both, and its leaves sweep over the squares beside the two in front as well */
  ...[3, 0, 1.5, '2', 'two', null, true, [2], {}, Infinity].map(v => ['a doorway ' + JSON.stringify(v) + ' wide', W_(w => { w.wide = v; }), ': its doorway is 1 square wide, or 2']),
  ['a second square at the end of the front', W_(w => { w.wide = 2; w.door = [14, 14]; }), 'its doorway (15,14) stands nearer than 0.6 to the end'], ['a second square past the end of the front', W_(w => { w.wide = 2; w.door = [15, 14]; }), 'its doorway ('],
  ['a thing inside the second door', W_(w => { w.wide = 2; w.things[3] = { kind: 'table', at: [13, 13] }; }), 'the square inside its doors (13,13) is not clear'],
  ...[[11, 15], [12, 15], [13, 15], [14, 15], [12, 16], [13, 16]].map(([x, y]) => ['a wide doorway with a planter at ' + x + ',' + y, W_(w => { w.wide = 2; }), null, null, 'its doors open over (' + x + ',' + y + ')', rows => rows.map((r, j) => j === y ? r.slice(0, x) + 'P' + r.slice(x + 1) : r)]),
  ['a building under a hip roof', W_((w, p, b) => { b.roof = { kind: 'hip', rise: 1 }; }), 'is not a flat one with a low wall'],
  ['a door that opens over a planter', W_(() => {}), null, null, 'its doors open over (12,15)', rows => rows.map((r, y) => y === 15 ? r.slice(0, 12) + 'P' + r.slice(13) : r)],
  ['a door with a planter two squares off', W_(() => {}), null, null, 'its doors open over (12,16)', rows => rows.map((r, y) => y === 16 ? r.slice(0, 12) + 'P' + r.slice(13) : r)],
];
/* a size or a place out of all measure: refused at once, never counted out square by square until the page stops. Asked in a process of
   its own, with a little memory and a time to be done in, so a fault is a red and not a check that never ends: [why, the change, the words] */
const HUGE = [1e9, 1e300, Infinity].flatMap(v => [['a thing ' + v + ' wide', W_(w => { w.things[0].w = v; }), 'thing 0 w is '], ['a thing ' + v + ' deep', W_(w => { w.things[1].d = v; }), 'thing 1 d is '], ['a shop ' + v + ' wide', W_((w, p) => { p.w = v; }), 'piece 1 w is '], ['a shop ' + v + ' deep', W_(w => { w.deep = v; }), 'deep is ']])
  .concat([[2 ** 53, 2], [2 ** 53, 1], [1e300, 1], [-(2 ** 53), 3]].map(([v, n]) => ['a thing ' + n + ' wide at ' + v, W_(w => { w.things[3].at = [v, 11]; w.things[3].w = n; }), 'thing 3']), [['a doorway at ' + 2 ** 53, W_(w => { w.door = [2 ** 53, 14]; }), 'door'], ['a keeper at 1e300', W_(w => { w.keeper = [1e300, 9]; }), 'keeper']]);
function askHuge(F) { const kid = i => { try { return execFileSync(process.execPath, ['--max-old-space-size=300', __filename, '--huge', String(i)], { encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return String(e.stdout || ''); } };
  /* one process for them all; the one it stops at is named, and the next carries on after it */
  for (let i = 0, stops = 0; i < HUGE.length && stops < 3;) { const got = kid(i).split('\n').filter(Boolean).map(l => JSON.parse(l)); got.forEach(([why, ok, named]) => { if (!ok) F.push('1 · the rules: ' + why + ' is not refused in words: ' + named); }); i += got.length; if (i < HUGE.length) { F.push('1 · the rules: ' + HUGE[i][0] + ' is not refused at once: the engine counted it out until it was stopped'); i++; stops++; } } }
function hugeKid(E, from) { HUGE.slice(from).forEach(([why, make, words]) => { let got; try { got = E.outlineFaults({ t: [make()] }, { t: ROWS }, []); } catch (e) { got = [{ rule: 'threw', msg: e.message }]; }
  fs.writeSync(1, JSON.stringify([why, got.some(f => f.rule === 'front' && f.msg.includes(words)), got.map(f => f.rule + ' (' + f.msg + ')').slice(0, 3).join('; ') || 'nothing named']) + '\n'); }); }
function askRules(E, F, say) {
  let n = 0; const ask = (o, rows, people) => E.outlineFaults({ t: [o].flat() }, { t: rows || ROWS }, [], people);
  for (const [why, make, words, more, words2, rows] of REDS) { let b = make(); if (more) b = more(b); n++; const want = words || words2; let got;
    try { got = ask(b, rows && rows(ROWS)); } catch (e) { F.push('1 · the rules: ' + why + ' throws: ' + e.message); continue; }
    if (!got.some(f => f.rule === 'front' && f.msg.includes(want))) F.push('1 · the rules: ' + why + ' did not go red saying ' + JSON.stringify(want) + ': it named ' + (got.map(f => f.rule + ' (' + f.msg + ')').join('; ') || 'nothing')); }
  /* another building in front of the doors */
  const twin = [building(WALK), { pts: [[11, 16], [14, 16], [14, 18], [11, 18]], wall: '#AA8866', cap: '#664433', h: 2 }]; n++;
  if (!ask(twin).some(f => /stands in front of its doors/.test(f.msg))) F.push('1 · the rules: a building right in front of the doors is not refused');
  /* and in front of the second square of a wide doorway, or beside it, where a leaf sweeps */
  for (const [x, y] of [[13, 16], [14, 15]]) { n++; const L = [building(WIDE), { pts: [[x, y], [x + 2, y], [x + 2, y + 2], [x, y + 2]], wall: '#AA8866', cap: '#664433', h: 2 }]; if (!ask(L).some(f => /stands in front of its doors/.test(f.msg))) F.push('1 · the rules: a building at (' + x + ',' + y + '), where a wide doorway opens, is not refused'); }
  /* what stands one square further is none of its doors' */
  for (const [x, y] of [[10, 15], [15, 15], [11, 16], [14, 16], [12, 17]]) ask(building(WIDE), ROWS.map((r, j) => j === y ? r.slice(0, x) + 'P' + r.slice(x + 1) : r)).forEach(f => F.push('1 · the rules: a planter at (' + x + ',' + y + '), clear of a wide doorway, is refused: ' + f.msg));
  for (let k = 0; k < 4; k++) for (const w of [WALK, WIDE, Object.assign({}, WALK, { wide: 1 })]) for (const o of [turned(building(w), k), backward(turned(building(w), k))]) ask(o).forEach(f => F.push('1 · the rules: the good shop on side ' + k + ' is refused: ' + f.msg));
  /* the keeper's letter: a person laid on plain floor, on that square and no other */
  const lay = (x, y) => ROWS.map((r, j) => j === y ? r.slice(0, x) + 'k' + r.slice(x + 1) : r), P = { t: { k: { npc: 'x', floor: true } } }, floor = g => g.filter(f => f.rule === 'floor').length;
  if (floor(ask(building(WALK), lay(10, 9), P))) F.push('1 · the rules: the keeper laid as a person on his own square is refused');
  if (!floor(ask(building(WALK), lay(12, 12), P))) F.push('1 · the rules: a person laid on another square of the shop is let through');
  if (!floor(ask(building(WALK), lay(10, 9), { t: { k: { npc: 'x' } } })) || !floor(ask(building(WALK), lay(10, 9)))) F.push('1 · the rules: a letter that is nobody on plain floor is let through on the keeper\'s square');
  /* the list of what a world may write (docs/TAGS.md) says of each thing made for some goods the very goods it takes */
  const tags = fromTree('docs/TAGS.md'); if (/the archive copy, not the live register/.test(tags)) say.push('NOT ASKED here, where docs/TAGS.md is an archive: what it says of each thing\'s goods');
  else { const row = tags.split('\n').find(l => l.startsWith('| Shop walked into |')) || '', list = (/\(`WALKHOLDS`\): (.*?); `top`/.exec(row) || [])[1]; if (!list) F.push('1 · the rules: docs/TAGS.md does not say what each thing holds'); else { const told = list.split('; ').map(t => t.replace(/[`:]/g, '')).sort().join('; '), so = Object.keys(E.WALKHOLDS).map(k => k + ' ' + (E.WALKHOLDS[k].join(' ') || 'nothing')).sort().join('; '); if (told !== so) F.push('1 · the rules: docs/TAGS.md says "' + told + '", and the engine lets through "' + so + '"'); } }
  askHuge(F);
  say.push((n + HUGE.length) + ' plants each named their rule, and the good shop named nothing on four sides and two ways round');
}
function askSquares(E, F) { const S = L => L.map(String).sort().join(' ');
  for (let k = 0; k < 4; k++) for (const [nm, o] of [['', turned(building(WALK), k)], [' (its ring backward)', backward(turned(building(WALK), k))]]) { const L = E.olWalks(o), at = '2 · the squares, side ' + k + nm + ': ', s = L[0];
    if (L.length !== 1) { F.push(at + L.length + ' shops read, and one was laid'); continue; }
    if (S(s.open) !== S(HANDOPEN.map(t => sq(t, k)))) F.push(at + 'the open squares are ' + S(s.open));
    if (S(s.shut) !== S(HANDSHUT.map(t => sq(t, k)))) F.push(at + 'the furniture\'s squares are ' + S(s.shut));
    if (String(s.out) !== String([[0, 1], [-1, 0], [0, -1], [1, 0]][k])) F.push(at + 'its doors open toward ' + s.out);
    if (String(s.open[0]) !== String(sq([12, 14], k)) || !s.has(...sq([12, 14], k)) || !s.has(...sq([9, 10], k)) || s.has(...sq([12, 15], k)) || s.has(...sq([11, 14], k))) F.push(at + 'the doorway, a thing, the street or a window is taken for the wrong side of the shop');
    const was = JSON.stringify(s); 'use strict'; for (const f of [() => { s.door[0] = 99; }, () => { s.open.push([1, 1]); }, () => { s.things[0].kind = 'x'; }, () => { s.walk.deep = 1; }, () => { s.w = 1; }, () => { s.things.push(1); }]) try { f(); } catch (e) {}
    if (JSON.stringify(s) !== was) F.push(at + 'what was read of it can be changed afterward'); } }
/* a doorway two squares wide, on each side and either way round: its two squares, the four its leaves sweep over and the open ones, worked out here by hand and turned */
function askSquaresWide(E, F) { const S = L => L.map(String).sort().join(' '), pair = [[12, 14], [13, 14]];
  for (let k = 0; k < 4; k++) for (const [nm, o] of [['', turned(building(WIDE), k)], [' (its ring backward)', backward(turned(building(WIDE), k))]]) { const s = E.olWalks(o)[0], at = '2 · the squares of a wide doorway, side ' + k + nm + ': ', T = L => S(L.map(t => sq(t, k)));
    if (S(s.doors) !== T(pair)) F.push(at + 'its doorway is ' + S(s.doors)); if (S(s.open.slice(0, 2)) !== T(pair) || S(s.open) !== T(HANDOPEN.concat([[13, 14]]))) F.push(at + 'the open squares are ' + S(s.open)); if (S(s.shut) !== T(HANDSHUT)) F.push(at + 'the furniture\'s squares are ' + S(s.shut));
    if (S(s.swing) !== T([[11, 15], [12, 15], [13, 15], [14, 15]])) F.push(at + 'its doors sweep over ' + S(s.swing)); if (pair.some(t => !s.has(...sq(t, k)))) F.push(at + 'a square of the doorway is taken for the street');
    const was = JSON.stringify(s); 'use strict'; for (const f of [() => { s.doors.push([1, 1]); }, () => { s.doors[1][0] = 99; }, () => { s.swing[0][0] = 99; }, () => { s.swing.pop(); }]) try { f(); } catch (e) {} if (JSON.stringify(s) !== was) F.push(at + 'what was read of it can be changed afterward'); }
  const one = E.olWalks(building(WALK))[0], said = E.olWalks(building(Object.assign({}, WALK, { wide: 1 })))[0]; if (S(one.doors) !== '12,14' || S(one.swing) !== '12,15' || S(said.doors) !== '12,14' || S(said.swing) !== '12,15' || S(said.open) !== S(one.open)) F.push('2 · the squares: a doorway one square wide, said or not, is ' + S(one.doors) + ' and ' + S(said.doors) + ', its doors over ' + S(one.swing) + ' and ' + S(said.swing)); }
function askCut(E, F) {
  for (let k = 0; k < 4; k++) for (const o of [turned(building(WALK), k), backward(turned(building(WALK), k))]) { const at = '3 · cut from its building, side ' + k + ': ', { s, mesh, groups } = stand(E, o), p = mesh.geometry.attributes.position.array, sh = s.shops[0];
    let inside = 0; const edge = [0, 0, 0]; for (let i = 0; i < p.length; i += 9) { const c = [(p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3], [t, d] = sh.of(...c); if (t > 0.01 && t < sh.w - 0.01 && d > -0.6 && d < sh.deep + E.WALKIN.wall - 0.01) inside++; }
    for (let i = 0; i < p.length; i += 3) { const [t, d] = sh.of(p[i], p[i + 2]); if (Math.abs(t) < 1e-4) edge[0]++; if (Math.abs(t - sh.w) < 1e-4) edge[1]++; if (Math.abs(d - sh.deep - E.WALKIN.wall) < 1e-4) edge[2]++; }
    if (inside) F.push(at + inside + ' triangle(s) of the building stand in the shop\'s block'); if (edge.some(v => !v)) F.push(at + 'the building does not reach the block on every side (' + edge + ')');
    if (groups.length !== 1) { F.push(at + groups.length + ' groups stand for one shop'); continue; }
    const g = groups[0], A = E.t3WalkAt(sh), names = g.children.map(m => m.userData.part); for (const q of ['front', 'roof', 'back', 'left', 'right', 'floor']) if (names.filter(n => n === q).length !== 1) F.push(at + 'the shop has ' + names.filter(n => n === q).length + ' piece(s) "' + q + '"'); if (g.children.filter(m => m.userData.part === 'things').map(m => m.userData.thing).join() !== sh.things.map((q, i) => i).join()) F.push(at + 'its furniture is not one piece each');
    sh.open.concat(sh.shut).forEach(([x, y], i) => { const [X, Z] = A.in(x + 0.5, y + 0.5), v = new E.THREE.Vector3(X, 0, Z).applyMatrix4(g.matrixWorld); if (Math.abs(v.x - x - 0.5) + Math.abs(v.z - y - 0.5) > 1e-4) F.push(at + 'the frame puts (' + x + ',' + y + ') at ' + v.x + ',' + v.z); if (i && (Math.abs(X) > sh.w / 2 - 0.3 || Z > -0.5 || Z < -sh.deep)) F.push(at + '(' + x + ',' + y + ') is not in the room'); });
    if (Math.abs(E.t3WalkDoorX(sh)) > sh.w / 2 || Math.abs(A.in(sh.door[0] + 0.5, sh.door[1] + 0.5)[1]) > 1e-9) F.push(at + 'the doorway is not on the building\'s side'); } }
function askOff(E, B, F, say) { const old = (more, f) => { const b = building(null, more); if (f) f(b); return b; }; let n = 0; const news = new Set();
  const L = [old(), old({ roof: undefined }), old({ h: 3.6 }), old({}, b => { b.fronts[0].tiles = '#B5553A'; b.fronts[0].urns = true; b.fronts[0].upper = '#CCAA88'; }), old({}, b => { b.fronts[0].pieces = [{ kind: 'arch', w: 4 }, { kind: 'gate', w: 5, lift: 1 }, { kind: 'arch', w: 4, display: 'shoes' }, { kind: 'wall', w: 1 }]; b.roof = { kind: 'flat', ledge: { out: 0.2, thick: 0.2 } }; }), old({}, b => { delete b.fronts; b.pts = [[5, 5], [19, 6], [18, 14.5], [5, 13]]; })];
  L.forEach((o, i) => [0, 1, 2, 3].forEach(k => { if (i === 5 && k) return; let q = o.fronts ? turned(o, k) : o; const word = notKnown(E, B, q); if (word) { word.forEach(w => news.add(w)); q = walled(q); } const bad = E.outlineFaults({ t: [q] }, { t: ROWS }, []), bb = B.outlineFaults({ t: [q] }, { t: ROWS }, []); if (JSON.stringify(bad) !== JSON.stringify(bb)) F.push('4 · off where nothing asks: building ' + i + ' names other faults than the base\'s');
    const a = stand(E, q), b = stand(B, q), hx = m => ['position', 'normal', 'color'].map(t => Buffer.from(m.geometry.attributes[t].array.buffer).toString('base64')).join('|'); n++;
    if (a.g.children.length !== b.g.children.length || a.groups.length) F.push('4 · off where nothing asks: building ' + i + ' stands ' + a.g.children.length + ' things, and the base ' + b.g.children.length);
    const u = [a.mesh, ...a.mesh.children].map(hx), v = [b.mesh, ...b.mesh.children].map(hx); if (u.join() !== v.join()) F.push('4 · off where nothing asks: building ' + i + ', side ' + k + ', is not the base\'s byte for byte'); }));
  say.push(n + ' buildings with no shop walked into are the base\'s byte for byte'); if (news.size) say.push('NOT ASKED, the engine at ' + B.label + ' not knowing ' + [...news].join(', ') + ': the shop of the old kind in them, a plain wall as wide in its place on both'); }

/* two whole shops with one walked into between them on a side 20 wide, each held to the shop the base builds beside a plain wall as wide:
   every triangle of the building, its panes and its lights that stands in that shop's own width, clear of the line it shares (2026-12-25:
   the whole neighbour could go undrawn, and no check said so) */
function askBeside(E, B, F, say) { const row = walk => { const o = building(walk ? WALK : null), whole = (name, c) => ({ kind: 'shop', w: 6, rise: 0.4, name, c, roof: '#8A5A3A' }); o.roof.wall = 0.2; o.pts = [[2, 5], [22, 5], [22, 14.5], [2, 14.5]]; o.fronts[0].pieces = [whole('SOL', '#F2E4D9'), walk ? o.fronts[0].pieces[1] : { kind: 'wall', w: 8 }, whole('PAN', '#B9D2C0')]; return o; };
  { const word = notKnown(E, B, row(false)); if (word) { say.push('NOT ASKED, the engine at ' + B.label + ' not knowing ' + word.join(', ') + ', and so building none to hold them to: a whole shop on either side of one'); return; } }
  let n = 0; const past = 0.01, dp = q => Math.round(q * 1e3) / 1e3 || 0;
  for (let k = 0; k < 4; k++) { const [o, w] = [turned(row(true), k), turned(row(false), k)], bad = E.outlineFaults({ t: [o] }, { t: ROWS }, []).concat(B.outlineFaults({ t: [w] }, { t: ROWS }, [])); if (bad.length) { F.push('4 · who stands beside it: the row on side ' + k + ' is refused: ' + bad[0].msg); continue; }
    const a = stand(E, o), b = stand(B, w), sh = a.s.shops[0], of = (m, side) => { const P = m.geometry.attributes.position, C = m.geometry.attributes.color, L = []; for (let i = 0; i < P.count; i += 3) { const v = [i, i + 1, i + 2], u = v.map(j => sh.of(P.getX(j), P.getZ(j))[0]); if (side ? u.every(t => t < -past) : u.every(t => t > sh.w + past)) L.push(v.map(j => [P.getX(j), P.getY(j), P.getZ(j), C.getX(j), C.getY(j), C.getZ(j)].map(dp).join()).sort().join('|')); } return L; };
    [0, 1].forEach(side => { const got = [a, b].map(q => [q.mesh, ...q.mesh.children].map(m => of(m, side))), at = '4 · who stands beside it, side ' + k + ', the shop ' + (side ? 'before' : 'after') + ' it: ';
      if (got[1].length !== 3 || got[1].some(L => L.length < 100)) { F.push(at + 'the base stands ' + got[1].map(L => L.length) + ' triangles of it, its panes and its lights, too few to be a shop, so nothing was asked'); return; }
      got[1].forEach((L, i) => { const what = ['its walls, name and goods', 'its panes', 'its lights'][i], mine = got[0][i] || [], A = new Set(mine), Z = new Set(L), gone = L.filter(t => !A.has(t)).length, more = mine.filter(t => !Z.has(t)).length; n += L.length; if (gone || more) F.push(at + 'of the ' + L.length + ' triangles of ' + what + ', ' + gone + ' are not drawn and ' + more + ' are new'); }); }); }
  say.push('a whole shop on either side of one, ' + n + ' triangles the base\'s'); }

/* W8 · the shops walked into, each held to the base's own. The looks are the base's list, since what is kept is what a world has today; which of them has an awning, a taller
   front and colours of its own goes round, so each top, each pair of windows and each doorway is asked with an awning and without.
   MEANT: the looks a change means to draw otherwise, by the names below ('tiles, arches, painted'). Each is not asked, and is told; a name that is no look is a fault.
   Empty it once the base has the change */
const MEANT = [];
const WIDEST = 'tiles, square, one square, 12 wide';
const DOORWAYS = [['one square', {}], ['two squares', { wide: 2 }], ['painted', { doorway: { c: '#B0302A', mark: 'key' } }], ['painted, two squares', { wide: 2, doorway: { c: '#F1D9A0', mark: 'gate' } }]];
function looksOf(E) { const L = []; if (!E.WALKLOOK) return L; E.WALKLOOK.top.forEach((top, i) => E.WALKLOOK.windows.forEach((windows, j) => DOORWAYS.forEach(([door, more], k) => { const w = Object.assign({}, WALK, { top, windows }, more), odd = (i + j + k) % 2; if (odd) Object.assign(w, { awn: '#2F6B5E', h: 5.4 }); if (k % 2) Object.assign(w, { floor: '#AA7744', inner: '#F2E8D8', wood: '#5A3A28' });
  const o = building(w); o.fronts[0].pieces[1].name = odd ? 'SEGUNDA' : 'PRIMERA'; if (i === 1) o.fronts[0].pieces[1].rise = 0.7; L.push([top + ', ' + windows + ', ' + door, turned(o, (i + 2 * j + k) % 4)]); })));
  /* and one 12 wide, its door well to one side, for how many windows there is room for is worked out from the width: the longer stretch, 7.3, takes three square ones of 3.6 at the most and two of 3.7 */
  { const o = building(Object.assign({}, WALK, { windows: 'square', door: [9, 14] })), p = o.fronts[0].pieces; p[0].w = p[2].w = 1; p[1].w = 12; L.push([WIDEST, turned(o, 1)]); }
  return L; }
/* everything that is drawn of a building and its shops, piece by piece: what it is called, where it stands, its material and every number of its shape */
function drawn(E, o) { const { mesh, groups } = stand(E, o), out = []; const go = (m, name) => { const u = m.userData, own = u.building ? 'the building' : u.walkin ? 'the shop' : u.part ? (u.leaf === undefined && name.startsWith(u.part + ' ') ? name : u.part) + (u.thing !== undefined ? ' ' + u.thing : '') + (u.leaf !== undefined ? ' ' + u.leaf : '') : null; name = own || name + (u.glass ? ', its glass' : u.lit ? ', its lights' : ', a part of it');
    out.push({ name, is: JSON.stringify([m.type, m.visible, m.renderOrder, [...m.matrixWorld.elements], m.material && [m.material.type, m.material.transparent, m.material.opacity, m.material.depthWrite, m.material.vertexColors, m.material.side]]), geo: m.geometry ? ['position', 'normal', 'color'].map(t => m.geometry.attributes[t].array) : [] }); m.children.forEach(c => go(c, name)); };
  [mesh, ...groups].filter(Boolean).forEach(m => go(m, '')); return out; }
function askAsBase(E, B, F, say) { const at = 'W8 · the shops walked into: ', L = looksOf(B), names = L.map(l => l[0]); let n = 0, all = 0; const news = new Set();
  if (!B.WALKLOOK) { say.push('NOT ASKED, the engine at ' + B.label + ' having no shop walked into: whether each is drawn as it was'); return; }
  MEANT.filter(m => !names.includes(m)).forEach(m => F.push(at + 'MEANT names "' + m + '", and there is no such look: ' + names.join(' / ')));
  for (const [name, o] of L) { if (MEANT.includes(name)) { say.push('NOT ASKED, a change that is meant: a shop walked into with ' + name + ', drawn as it was'); continue; }
    const word = notKnown(E, B, o); if (word) { word.forEach(w => news.add(w)); continue; }
    const bad = [E, B].map(q => q.outlineFaults({ t: [o] }, { t: ROWS }, [])).flat(); if (bad.length) { F.push(at + 'one with ' + name + ' is refused, so nothing was asked of it: ' + bad[0].msg); continue; }
    const [a, b] = [drawn(E, o), drawn(B, o)], list = d => d.map(p => p.name).join(' / '); n++;
    for (const p of ['front', 'roof', 'back', 'left', 'right', 'floor', 'doors -1', 'doors 1']) if (!b.some(q => q.name === p && q.geo.length && q.geo[0].length)) F.push(at + 'with ' + name + ', ' + B.label + ' draws no "' + p + '", so it was not asked');
    if (list(a) !== list(b)) { F.push(at + 'with ' + name + ', it is of other pieces than ' + B.label + ' draws: ' + list(a) + ', and it was ' + list(b)); continue; }
    const off = []; b.forEach((q, i) => { const p = a[i]; let d = 0, sum = 0; const longer = q.geo.some((g, k) => g.length !== p.geo[k].length); q.geo.forEach((g, k) => { sum += g.length; if (!longer && !Buffer.from(g.buffer, g.byteOffset, g.byteLength).equals(Buffer.from(p.geo[k].buffer, p.geo[k].byteOffset, p.geo[k].byteLength))) for (let j = 0; j < g.length; j++) if (!Object.is(g[j], p.geo[k][j])) d++; }); all += sum;
      if (longer) off.push(q.name + ' (' + p.geo[0].length / 9 + ' triangles, and it was ' + q.geo[0].length / 9 + ')'); else if (d) off.push(q.name + ' (' + d + ' of its ' + sum + ' numbers)'); else if (p.is !== q.is) off.push(q.name + ' (where it stands, or what it is made of)'); });
    if (off.length) F.push(at + 'with ' + name + ', it is not drawn as ' + B.label + ' draws it: ' + off.join(', ')); }
  if (news.size) say.push('NOT ASKED, the engine at ' + B.label + ' not knowing ' + [...news].join(', ') + ': whether the shops walked into that say so are drawn as they were');
  if (!n && !news.size) F.push(at + 'not one was asked, and that is not a pass'); else say.push(n + ' shops walked into held to the base\'s byte for byte, ' + all + ' numbers of their shapes'); }

/* ── a page of the check's own: `outl` the world's OUTLINES (a list), `more` lines laid before the engine, `engine` another engine's two files ── */
/* the page's own clock, moved on by hand; and it is noon in it, unless a sentence says another hour: the slanted camera lays an evening over its picture from 18 to 8, and there
   I8 and N8 were red by the hour they were run at (2026-12-25) */
const CLOCK = `(()=>{const D=Date;window.Date=class extends D{constructor(...a){if(a.length)super(...a);else{super();this.setHours(12,0,0,0);}}};let now=1000,q=[];performance.now=()=>now;window.requestAnimationFrame=f=>q.push(f);window.__tick=ms=>{now+=ms;const c=q;q=[];c.forEach(f=>f(now));};})();`;
function inPage() {
  enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
  window.__draw = draw;   /* a flat camera's picture, for whoever asks one */
  ['draw', 'troTick', 'dogUpdate', 'catUpdate', 'pigUpdate', 'loroTick', 'critUpdate', 'ballUpdate', 'dogThingsUpdate', 'wanderUpdate', 'fredCheck', 'petalMomentTick', 'save'].forEach(f => { if (typeof window[f] === 'function') window[f] = () => {}; });
  window.__put = (x, y, d) => { world = 'wk'; moving = false; held = null; mt = 0; px = fx = x; py = fy = y; dir = d || 'up'; portalHold = ''; portalT = warpT = 0; };
  /* `n` frames of `ms` lived through and not painted: all of a frame but the drawing, for what is read off the scene and not off the picture (2026-12-25: a check that
     drew every one of them took 20 minutes on a slow machine). `last`: the last of them is painted, for whoever reads the picture after */
  window.__pass = (n, ms, last) => { const R = T3.renderer, was = R && R.render; if (R) R.render = () => {}; try { for (let i = 0; i < n; i++) { if (R && last && i === n - 1) R.render = was; __tick(ms); draw3d(); } } finally { if (R) R.render = was; } };
  window.__run = (ms, f) => { const o = []; let a = px + ',' + py; for (let n = Math.round(ms / (f || 8)); n-- > 0;) { __tick(f || 8); const b = px + ',' + py; if (b !== a) { o.push([px, py]); a = b; } } return o; };
  /* how he is seen from the camera, turned q quarters: the solid things of the scene the line from the camera to him goes through, each by name */
  window.__hid = q => { T3.yaw = q * Math.PI / 2; T3.turn = null; draw3d(); T3.scene.updateMatrixWorld(true); const to = new THREE.Vector3(px + 0.5, 0.5, py + 0.5), fr = T3.cam.position.clone(), v = to.clone().sub(fr), R = new THREE.Raycaster(fr, v.clone().normalize(), 0, v.length() - 0.25);
    const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, nm = o => { for (let p = o; p; p = p.parent) if (p.userData && (p.userData.part || p.userData.building)) return p.userData.part || 'building'; return null; };
    return [...new Set(R.intersectObject(T3.group, true).filter(h => h.object.isMesh && seen(h.object) && nm(h.object) && !(h.object.material.transparent && h.object.material.opacity < 0.5)).map(h => nm(h.object)))]; };
}
/* `own`: the page as the game ships it, nothing laid on it and nothing of the pack's set aside */
async function openPage({ browser, file, boot, outl, more, engine, clock = true, viewport, own }) {
  const { packOwnOut } = require('./bike-boot.js'), pp = await browser.newPage({ viewport: viewport || { width: 900, height: 700 } }), err = [], told = [], hit = [], handed = [];
  pp.on('pageerror', e => err.push(e.message.split('\n')[0])); pp.on('console', m => { if (/outline:/.test(m.text())) told.push(m.text()); });
  if (clock) await pp.addInitScript({ content: CLOCK });
  const prefix = own ? '' : ';WORLD_DEFS.wk=' + JSON.stringify(ROWS) + ';const OUTLINES=' + JSON.stringify({ wk: outl }) + ';\n' + (more || '');
  await pp.route('**', r => { const u = r.request().url().split('?')[0], js = body => r.fulfill({ status: 200, contentType: 'text/javascript', body }); if (!u.startsWith('file://')) return r.abort();
    if (u.endsWith('/engine/boot.js')) return js(prefix + fs.readFileSync(path.join(ROOT, 'engine/boot.js'), 'utf8'));
    { const k = engine && /\/engine\/(engine|engine3d)\.js$/.exec(u); if (k) { handed.push(k[1]); return js(engine[k[1] + '.js']); } }
    if (!own && /\/content\/[^?]*\.js$/.test(u)) { const s = fs.readFileSync(decodeURIComponent(u.slice(7)), 'utf8'), d = (packOwnOut(u, hit) || s).replace(/^([ \t]*)(?:const|let|var)[ \t]+(DIAGTAKE|OUTLINES|STRUCTURES|TREES|VISITTAKE)[ \t]*=/gm, '$1const $2_OF_THE_PACK='); if (d !== s) return js(d); }
    return r.continue(); });
  await pp.goto('file://' + file); await boot(pp); await pp.evaluate(inPage);
  const ev = (f, a) => pp.evaluate(f, a), g = { pp, err, told, handed, ev, k: pp.keyboard, put: (x, y, d) => ev(a => __put(...a), [x, y, d]), run: (ms, f) => ev(a => __run(...a), [ms, f || 8]), at: () => ev(() => [world, px, py]),
    /* keys held down together for ms, then let go: the squares he came to */
    hold: async (keys, ms) => { for (const k of keys) await pp.keyboard.down(k); const o = await g.run(ms); for (const k of keys) await pp.keyboard.up(k); await g.run(400); return o; } };
  return g;
}
async function askPage(ctx, F, say) {
  const sh = v => JSON.stringify(v), g = await openPage(Object.assign({}, ctx, { outl: [building(WALK)], more: 'const DIAGTAKE=["player"];\n' }));
  try {
    if (g.told.length || await g.ev(() => OUTLBAD.length)) F.push('5 · in and out: the good shop is refused at boot: ' + (g.told[0] || await g.ev(() => OUTLBAD[0].msg)));
    const laid = await g.ev(() => { const w = WORLDS.wk, L = {}; ['rows', 'rows0', 'grid'].forEach(f => { L[f] = (w[f] || []).map(r => Array.isArray(r) ? r.join('') : r); }); return { L, G: OUTLINEG, S: SHOPG, solid: SOLID.has(SHOPG) }; });
    for (const f of Object.keys(laid.L)) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const inn = x >= 5 && x < 19 && y >= 5 && y <= 14, want = HANDSHUT.some(t => t[0] === x && t[1] === y) ? laid.S : HANDOPEN.some(t => t[0] === x && t[1] === y) ? '.' : inn ? laid.G : ROWS[y][x]; if (laid.L[f][y] && laid.L[f][y][x] !== want) { F.push('5 · in and out: ' + f + ' lays ' + sh(laid.L[f][y][x]) + ' at (' + x + ',' + y + '), and it is ' + sh(want)); y = N; break; } }
    if (!laid.solid) F.push('5 · in and out: the letter under the furniture is not solid');
    const go = async (from, keys, ms, want, why) => { await g.put(...from); await g.hold(keys, ms); const [w, x, y] = await g.at(); if (w !== 'wk' || String([x, y]) !== String(want)) F.push('5 · in and out: ' + why + ': he is at ' + w + ' ' + x + ',' + y + ', and it is ' + want); };
    await go([12, 18, 'up'], ['ArrowUp'], 3200, [12, 9], 'straight up from the street');
    await go([12, 9, 'down'], ['ArrowDown'], 3200, [12, 22], 'straight down and out again'); await go([12, 9, 'left'], ['ArrowLeft'], 1400, [8, 9], 'along the back, behind the counter, to the wall');
    for (const [x, K] of [[10, ['ArrowUp', 'ArrowRight']], [14, ['ArrowUp', 'ArrowLeft']], [11, ['ArrowRight', 'ArrowUp']], [13, ['ArrowLeft', 'ArrowUp']]]) { await g.put(x, 16, 'up'); const p = await g.hold(K, 1700); if (!p.some(t => t[1] < 14 && t[1] > 8)) F.push('5 · in and out: ' + K + ' held from (' + x + ',16): he never got in, by ' + sh(p)); }
    for (const [f, k, why] of [[[12, 10, 'left'], 'ArrowLeft', 'the counter'], [[12, 11, 'right'], 'ArrowRight', 'the table'], [[14, 11, 'right'], 'ArrowRight', 'the shelf'], [[10, 15, 'up'], 'ArrowUp', 'a window from the street'], [[10, 13, 'down'], 'ArrowDown', 'a window from inside'], [[10, 9, 'up'], 'ArrowUp', 'the back wall'], [[12, 14, 'left'], 'ArrowLeft', 'the side of the doorway']]) await go(f, [k], 500, f.slice(0, 2), why + ' does not stop him');
    /* 6 · seen, in every turn, on every open square */
    const has3d = await g.ev(() => { if (!window.THREE || CAMS.indexOf('3d') < 0) return false; camSet('3d'); return true; });
    /* a shell that offers no 3D camera (the measuring world's plain one, 2026-12-25) is asked all that is not a picture, and says so; the game's own page must have one */
    if (!has3d) { if (ctx.game) F.push('6 · he is seen: the game\'s own page has no 3D camera, so nothing was asked'); else say.push('NOT ASKED, this shell has no 3D camera: how it is seen'); } else { let n = 0;
      for (const [x, y] of HANDOPEN) { await g.put(x, y); for (let q = 0; q < 4; q++) { n++; const h = (await g.ev(q => __hid(q), q)).filter(p => p !== 'things' && p !== 'doors'); if (h.length) F.push('6 · he is seen: at (' + x + ',' + y + '), the camera turned ' + q + ', ' + h.join(' and ') + ' hides him'); } }
      await g.put(12, 17); for (let q = 0; q < 4; q++) { const off = await g.ev(q => { __hid(q); const s = T3.group.children.find(o => o.userData.walkin), b = T3.group.children.find(o => o.userData.building); return s.children.concat(b.children, s, b).filter(m => !m.visible).map(m => m.userData.part || 'building'); }, q); if (off.length) F.push('6 · he is seen: back on the street, the camera turned ' + q + ', the shop is still without its ' + off.join(', ')); }
      if (await g.ev(() => T3.fail)) F.push('6 · he is seen: the 3D camera gave up'); say.push('seen from ' + n + ' places and turns'); }
    if (g.err.length) F.push('the page threw: ' + g.err[0].slice(0, 200));
    for (const m of ctx.lanes) for (const s of m.sentences) if (s.page && (has3d || s.flat) && (ctx.game || !s.game)) await s.page({ g, F, say, ctx, building, WALK, openPage });
  } finally { await g.pp.close(); }
}
/* 7 · the old kind of shop, on this engine and on the base's */
async function askOffPage(ctx, F, say) {
  let engine; try { engine = Object.fromEntries(['engine.js', 'engine3d.js'].map(f => [f, fromGit(ctx.base)('engine/' + f)])); } catch (e) { F.push('7 · off, in a page: the engine at ' + ctx.base + ' could not be read'); return; }
  const look = async o => { const out = [], bad = [];
  for (const e of [null, engine]) { const g = await openPage(Object.assign({}, ctx, { outl: [o], engine: e })); try { bad.push(await g.ev(() => OUTLBAD)); out.push(await g.ev(() => {
    const w = WORLDS.wk, geo = m => m.geometry ? [...['position', 'color'].map(t => { const a = m.geometry.attributes[t]; if (!a) return 0; let h = 7; for (let i = 0; i < a.array.length; i++) h = (h * 31 + Math.round(a.array[i] * 1e4)) | 0; return h; }), m.geometry.attributes.position.count] : 0;
    const steps = []; camSet('top'); const keep = [checkTalk, toast]; checkTalk = toast = () => {}; for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) { world = 'wk'; if (isSolid(x, y)) continue; for (const d of ['up', 'down', 'left', 'right']) { __put(x, y); held = d; tryStep(); steps.push(px - x, py - y); } } [checkTalk, toast] = keep; moving = false; held = null;
    __put(12, 17); const c = document.createElement('canvas'); c.width = c.height = 800; const was = ctx; ctx = c.getContext('2d'); olTop(0, 0); ctx = was; const top = c.toDataURL();
    /* the whole picture in each flat camera, nobody in it and no hour over it */
    const kept = [drawPerson, drawAmbient, drawDaylight, drawWindows, Date.now], flat = {}; drawPerson = drawAmbient = drawDaylight = drawWindows = () => {}; Date.now = () => 1e12; for (const k of ['top', 'front', 'iso']) if (CAMS.includes(k)) { camMode = k; __put(12, 15); __draw(); flat[k] = cv.toDataURL(); } [drawPerson, drawAmbient, drawDaylight, drawWindows, Date.now] = kept;
    const see = [], d3 = CAMS.indexOf('3d') >= 0; if (d3) { camSet('3d'); T3.yaw = 0; draw3d(); T3.group.traverse(o => { if (o.isMesh) see.push([geo(o), o.visible, o.position.toArray(), o.material && o.material.opacity]); }); }
    return { rows: w.rows.join('\n'), grid: w.grid.map(r => r.join('')).join('\n'), solid: [...SOLID].join(''), outl: JSON.stringify(OUTL), steps: steps.join(''), top, flat: JSON.stringify(flat), see: JSON.stringify(see), fail: d3 && T3.fail }; })); if (g.err.length) F.push('7 · off, in a page: it threw: ' + g.err[0].slice(0, 160)); } finally { await g.pp.close(); } } return [out, unread(bad[1], bad[0])]; };
  let [out, news] = await look(building(null)); if (news) { say.push('NOT ASKED, the engine at ' + ctx.base + ' not knowing ' + news.join(', ') + ' and so standing no building: a shop of the old kind in a page, a plain wall as wide in its place on both'); [out, news] = await look(walled(building(null))); }
  for (const k of Object.keys(out[0])) if (out[0][k] !== out[1][k]) F.push('7 · off, in a page: with no shop walked into, its ' + ({ rows: 'rows are', grid: 'squares are', solid: 'solid letters are', outl: 'buildings are', steps: 'steps are', top: 'roofs from above are', flat: 'pictures in the flat cameras are', see: 'scene is', fail: '3D camera is' })[k] + ' not ' + ctx.base + '\'s');
  if (out[0].fail) F.push('7 · off, in a page: the 3D camera gave up'); say.push('off in a page, ' + out[0].steps.length + ' steps and the scene the base\'s');
}
/* everything: `only` the lanes asked (left out, all of them), `node` the node half alone */
async function walkinCheck({ browser, file, boot, node, only, ready, base = 'origin/main' }) {
  const F = [], say = []; if (ready) { const on = LANES.filter(l => require('./walkin-' + l + '.js').ready === true), off = LANES.filter(l => !on.includes(l)); only = ['skeleton'].concat(on); if (off.length) say.push('NOT ASKED, not built yet: ' + off.join(', ')); }
  const lanes = LANES.filter(l => !only || only.includes(l)).map(l => require('./walkin-' + l + '.js')), own = !only || only.includes('skeleton');
  /* asked of another shell than the game's own (the measuring worlds and the oven's), only what a page can change is asked: the half
     without a page, and the sentences marked `game`, read the engine alone and are asked with the game's page (2026-12-25: 140 s a shell to about 50) */
  const game = node || !file || path.resolve(file) === path.join(ROOT, 'index.html');
  let E, B; try { E = loadEngine(fromTree, 'this tree'); } catch (e) { return ['the engine could not be read: ' + e.message]; }
  if (own) { try { B = loadEngine(fromGit(base), base); } catch (e) { F.push('4 · off where nothing asks: today\'s engine (' + base + ') could not be read: ' + String(e.message).split('\n')[0]); }
    if (game) { askRules(E, F, say); askSquares(E, F); askSquaresWide(E, F); askCut(E, F); if (B) { askOff(E, B, F, say); askBeside(E, B, F, say); askAsBase(E, B, F, say); } } }
  if (!game) say.push('NOT ASKED again, being the same whatever page is open: the rules and the shapes, and the pictures of the engine\'s own things');
  if (game) for (const m of lanes) for (const s of m.sentences) { if (!s.node && !s.page) F.push('NOT YET (' + m.lane + '): ' + s.says); else if (s.node) await s.node({ E, F, say, building, WALK, turned, stand }); }
  if (!node && browser) { const ctx = { browser, file, boot, base, lanes, game }; if (own || lanes.some(m => m.sentences.some(s => s.page))) try { await askPage(ctx, F, say); } catch (e) { F.push('the page stopped the check: ' + String(e.message).split('\n')[0].slice(0, 240)); }
    if (own) try { await askOffPage(ctx, F, say); } catch (e) { F.push('7 · off, in a page: stopped: ' + String(e.message).split('\n')[0].slice(0, 240)); } }
  if (say.length) console.log('  COUNT-ONLY: a shop walked into: ' + say.join('; '));
  return F;
}
module.exports = Object.assign(walkinCheck, { building, WALK, WIDE, turned, backward, stand, loadEngine, openPage, HANDOPEN, HANDSHUT, ROWS, pt, sq, fromTree, fromGit });

if (require.main === module && process.argv[2] === '--huge') hugeKid(loadEngine(fromTree, 'this tree'), +process.argv[3] || 0);
else if (require.main === module) (async () => {
  const args = process.argv.slice(2), arg = k => args.includes(k) ? args[args.indexOf(k) + 1] : undefined, node = args.includes('--node'), only = arg('--only') && arg('--only').split(','), ready = args.includes('--ready');
  if (only && only.some(l => !['skeleton'].concat(LANES).includes(l))) { console.log('FAIL: --only takes skeleton, ' + LANES.join(', ')); process.exitCode = 1; return; }
  let browser, F; if (!node) { const { chromium } = require('playwright-core'), C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
    let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {} if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
    if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; } browser = await chromium.launch({ executablePath: exe }); }
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 60000, polling: 50 }); await p.waitForTimeout(400); };
  try { F = await walkinCheck({ browser, file: path.resolve(ROOT, arg('--index') || 'index.html'), boot, node, only, ready, base: arg('--base') || 'origin/main' }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ')]; }
  if (browser) await browser.close(); F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with a shop walked into.' : 'OK — a shop walked into: refused with any fault, walked in and out of with no change of place, open round him and whole without him, and nothing where no world asks' + (ready ? ' (asked: the skeleton, and each lane that says it is ready)' : only ? ' (asked: ' + only.join(', ') + ')' : '') + '.');
  process.exitCode = F.length ? 1 : 0;
})();

/* PLANTED for W8, each alone in a copy, each red in its own sentence. In T3WALKF moved by 0.01: `sill`, and `jamb` (every look). How far out a step of the roofline
   reaches (the looks with steps, alone); how thick a leaf is (the doors, alone); the last digit of the floor's colour (the floor, and only where a shop names none);
   how high a painted doorway goes (the painted ones, alone); the roof's tiles wider (the tiled ones, alone, by how many triangles); the room 0.01 deeper than it says
   (its building). The widest a square window may be, 3.7 for 3.6 (the one 12 wide, alone). Each of the numbers a front is made by when nobody says otherwise (T3WALKOPT), one lower or a little off, or off where it is on. A look in MEANT that there is not. And a space moved in the engine's text, or a look named in MEANT, turns nothing red. */
