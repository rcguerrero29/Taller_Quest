'use strict';
/* A SHOP THAT OPENS SOON: ITS GROUND AND ITS SHUT DOORS — the node halves of G1, G2, B1, B2, B3 and O1 (test/lib/soon.js asks them; that file's head says how).
   The game's own lines are run here with no page: what a pack declares stood at boot, as the boot stands it (the buildings, the structures, the trees, the parked motorbike, the
   people), and then his step as the keys ask for it (tryStep and all it asks). What this check puts in their place is written in PRELUDE and nowhere else: the clock, the dice, what
   shows a message, what a door or a tram would do, and a page that never answers, so a tree's files never come. Where the check stands him, and what he must be told, are worked out here by hand and never asked of the engine.
   The page halves, by real keys and with the message on the screen, are soon-page.js's. */
const vm = require('vm'), fs = require('fs'), path = require('path');
const walkin = require('./walkin.js'), parts = require('./parts.js'), { building, WALK, turned, backward, ROWS, pt, sq, fromTree, fromGit } = walkin, clone = v => JSON.parse(JSON.stringify(v)), N = ROWS.length;

/* ── the game's own lines ── */
const PRELUDE = `const {WORLD_DEFS,OUTLINES,OPENSOON,STRUCTURES,TREES,BIKEAT,DIAGTAKE,SHAPES}=G,WNPC=G.WNPC||{},PL={},PORTALS={},WORLDS={},CAMS=['3d'],SOLID=new Set(['#']),warned=[],mqwarn=(k,m)=>warned.push(k+' '+m);
  const FL={'#':['a fence, one','a fence, two','a fence, three'],'\u2593':['a wall, one','a wall, two','a wall, three']},UI={en:{flavor:FL},es:{flavor:FL}},T=()=>UI[lang],arrivals=()=>outlinePlaces(),wanders=n=>!!n.mv,shutToPeople=g=>SOLID.has(g);
  const said=[],rolls=[],turns={n:0},toast=(m,ms,crit)=>said.push(crit?[m,ms,crit]:[m,ms]),bikeWord=k=>'('+k+')',checkTalk=()=>{turns.n++;},DICE={roll:k=>{rolls.push(k);return (rolls.length*7919%1000)/1000;}};
  const RIDE={on:false},DRONE={on:false,want:false},KEYSDOWN=new Map(),window={THREE:{}},document={addEventListener(){}},T3={yaw:0,fail:false},performance={now:()=>now},wDate=()=>now,worldCovered=()=>false,gearBarTouch=()=>{},kickProp=()=>{},troIsStop=()=>false,bikeWay=()=>null;
  let now=1e6,world='t',lang='en',camMode='3d',px=2,py=2,fx=2,fy=2,mt=0,moving=false,held=null,heldFirst=true,heldWait=0,warpT=0,dir='down',lastBump=0;\n`;
const HANDLES = `\nbikeBoot();return {OUTL,OUTLBAD,STRUCTBAD,TREEBAD,BIKEPARK,WORLDS,SOLID,WORLD_DEFS,said,rolls,turns,warned,places:()=>olDoorPlaces(),solid:(x,y)=>isSolid(x,y),shop:(x,y)=>olShopAt(world,x,y),at:(x,y)=>olAt(world,x,y),
  lang(l){lang=l;},put(x,y){px=fx=x;py=fy=y;moving=false;if(BIKERIDE)bikeAt({x,y,dir:'down'});},ride(on){BIKERIDE=on;return !!bikeRidden()===on;},where:()=>[px,py],
  key(k,ms){now+=ms;held=k;KEYSDOWN.clear();const two=DIAGS[k];if(two){KEYSDOWN.set(1,two[1]<0?'up':'down');KEYSDOWN.set(2,two[0]<0?'left':'right');}tryStep();const went=moving;moving=false;held=null;fx=px;fy=py;return [px,py,dir,went];}};`;
function game(read, label, G) { const e = read('engine/engine.js'), cut = (from, to) => { const a = e.indexOf(from), b = a < 0 ? -1 : e.indexOf(to, a); if (a < 0 || b < 0) throw new Error(label + ' has no ' + JSON.stringify(from) + ' … ' + JSON.stringify(to)); return e.slice(a, b); };
  const code = '(function(G){' + PRELUDE + cut('const OUTLINEG=', '/* ═══════════ THE MOTORBIKE, GETTING ON AND OFF') + '\n' + cut('const DIRS=', '/* a key tapped and let go before') + HANDLES + '})';
  return vm.runInContext(code, vm.createContext({ console }), { filename: label })(Object.assign({ WORLD_DEFS: { t: ROWS.slice() } }, G)); }
let LIB; const shapes = () => LIB || (LIB = new Function(fs.readFileSync(path.join(parts.ROOT, 'engine/shapes.js'), 'utf8') + '\n;return SHAPES;')());

/* ── what the check lays, and where: worked out for the south side by hand, and turned ── */
const DOOR = [12, 14], FORE = [[12, 15], [12, 16]], BESIDE = [[11, 15], [13, 15], [11, 16], [13, 16]], INSIDE = []; for (let y = 5; y <= 14; y++) for (let x = 5; x <= 18; x++) INSIDE.push([x, y]);
const NAMES = { '0,-1': 'up', '0,1': 'down', '-1,0': 'left', '1,0': 'right', '-1,-1': 'upleft', '1,-1': 'upright', '-1,1': 'downleft', '1,1': 'downright' };
/* the key that goes from one square of the south side toward another, on the side `k` */
const keyOf = (dx, dy, k) => { const a = sq([12, 12], k), b = sq([12 + dx, 12 + dy], k); return NAMES[(b[0] - a[0]) + ',' + (b[1] - a[1])]; };
const plain = o => { const b = clone(o); b.fronts.forEach(f => { f.pieces = f.pieces.map(p => p.kind === 'shop' ? { kind: 'wall', w: p.w } : p); }); return b; };
const BOTH = ({ GLASS, ARCHES }) => [['with glass', GLASS], ['with arches', ARCHES]];
const stands = (g, F, at) => { if (!g.OUTLBAD.length && g.OUTL.t) return true; F.push(at + 'the building was not taken at boot, so nothing was asked: ' + g.OUTLBAD.map(f => f.msg).slice(0, 2).join('; ')); return false; };
const setWith = (g, squares) => squares.filter(([x, y]) => !g.solid(x, y));

/* a building with one of them on its south side and another on its north */
const twoOf = ({ GLASS, ARCHES }) => { const o = building(null), q = clone(ARCHES); q.soon.door = [12, 3]; o.pts = [[5, 3.5], [19, 3.5], [19, 14.5], [5, 14.5]]; o.fronts[0].pieces = [{ kind: 'wall', w: 3.25 }, clone(GLASS), { kind: 'wall', w: 3 }]; o.fronts.push({ edge: 0, pieces: [{ kind: 'wall', w: 3.25 }, q, { kind: 'wall', w: 3 }] }); return o; };

/* ── G1 · the ground ── */
function askGround({ F, say, front, WORDS, GLASS, ARCHES }) { const R = 'G1 · its ground: ', was0 = F.length; let n = 0, shut = 0;
  const flat = g => JSON.stringify([g.WORLD_DEFS.t, g.WORLDS.t.rows, g.WORLDS.t.rows0, g.WORLDS.t.grid, [...g.SOLID].sort(), g.OUTL.t[0].tiles]);
  for (const [nm, p] of BOTH({ GLASS, ARCHES })) for (let k = 0; k < 4; k++) for (const back of [false, true]) { const at = R + nm + ', side ' + k + (back ? ', the ring the other way' : '') + ': ', o0 = turned(front(p), k), o = back ? backward(o0) : o0;
    const g = game(fromTree, 'this tree', { OUTLINES: { t: [o] }, OPENSOON: WORDS }), w = game(fromTree, 'this tree', { OUTLINES: { t: [plain(o)] } }); if (!stands(g, F, at) || !stands(w, F, at + 'with a plain wall there, ')) continue; n++;
    if (flat(g) !== flat(w)) F.push(at + 'the ground is not the ground a plain wall there leaves');
    const hand = new Set(INSIDE.map(t => String(sq(t, k)))), wrong = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const edge = !x || !y || x === N - 1 || y === N - 1, want = edge || hand.has(x + ',' + y); if (want && !edge) shut++; if (g.solid(x, y) !== want || !!g.at(x, y) !== hand.has(x + ',' + y)) wrong.push([x, y]); }
    if (wrong.length) F.push(at + 'the square (' + wrong[0] + ') is ' + (g.solid(...wrong[0]) ? 'shut' : 'open') + ', and by hand it is the other (' + wrong.length + ' such squares)');
    const d = sq(DOOR, k); if (!g.solid(...d)) F.push(at + 'the square its doors stand on is open to him'); if (g.shop(...d) || g.OUTL.t[0].shops) F.push(at + 'it is read as a shop he walks into'); }
  if (F.length === was0) say.push('G1: ' + n + ' buildings leave the ground a plain wall leaves, ' + shut + ' squares shut by hand'); }

/* ── G2 · what may not stand at its doors ── */
function askKeep({ F, say, front, WORDS, GLASS, ARCHES }) { const R = 'G2 · kept clear: ', was0 = F.length, L = { looks: { a: { file: 'content/plants/pink.json', from: [1, 1], to: [12, 31] } }, always: 'a' }; let no = 0, yes = 0;
  const rowsWith = (ch, [x, y]) => ROWS.map((r, i) => i === y ? r.slice(0, x) + ch + r.slice(x + 1) : r);
  /* each thing laid so that it stands on the south side's square `s`: what is declared, and who refuses it */
  const THINGS = {
    'a structure': (s, k) => { const far = s[0] < 12 ? [s[0], s[1] + 0.5] : [s[0] + 1, s[1] + 0.5], [x, y] = pt(far, k); return [{ SHAPES: shapes(), STRUCTURES: { t: [{ shape: 'planterBed', x, y, turn: k % 2 }] } }, g => g.STRUCTBAD]; },   /* a bed of flowers, two squares long and solid, so it is said to stand there and to shut it: from this one away from the doors, or from the way to them to one side */
    /* every square round a tree must be free to walk on, so none stands along the wall, beside the doors or not: it is asked in the second row alone */
    'a tree': (s, k) => { const [x, y] = sq(s, k); return [{ TREES: { t: [Object.assign({ x, y }, clone(L))] } }, g => g.TREEBAD]; },
    'a parked motorbike': (s, k) => { const [x, y] = sq(s, k); return [{ SHAPES: shapes(), BIKEAT: { world: 't', x, y, turn: k } }, g => g.BIKEPARK.bad]; },
    'a person on plain floor': (s, k) => [{ WORLD_DEFS: { t: rowsWith('p', sq(s, k)) }, WNPC: { t: { p: { npc: 0, floor: true } } } }, g => g.OUTLBAD], 'a person': (s, k) => [{ WORLD_DEFS: { t: rowsWith('p', sq(s, k)) }, WNPC: { t: { p: { npc: 0 } } } }, g => g.OUTLBAD],
    'another building': (s, k) => { const a = s[0] < 12 ? [s[0] - 2, s[0] + 1] : [s[0], s[0] + 3], y = s[1] === 14 ? 14 : s[1]; return [{ more: { pts: [[a[0], y], [a[1], y], [a[1], y + 3], [a[0], y + 3]].map(q => pt(q, k)), wall: '#D9925A', cap: '#CDC4B2', h: 2 } }, g => g.OUTLBAD]; } };
  for (const [nm, p] of BOTH({ GLASS, ARCHES })) for (let k = 0; k < 4; k++) { const o = turned(front(p), k), at = R + nm + ', side ' + k + ': ', lay = (thing, s) => { const [{ more, ...G }, bad] = THINGS[thing](s, k); return bad(game(fromTree, 'this tree', Object.assign({ OUTLINES: { t: more ? [o, more] : [o] }, OPENSOON: WORDS }, G))); };
    const by = 't[0] has a shop that opens soon by the square (' + sq(DOOR, k) + '), and ';
    for (const thing of Object.keys(THINGS)) { for (const s of [DOOR, ...FORE]) { const got = lay(thing, s), where = '(' + sq(s, k) + ')'; no++; if (!got.length) { F.push(at + thing + ' laid on ' + (s === DOOR ? 'the doors\' square ' : 'the way to them ') + where + ' is not refused'); continue; }
          if (s === DOOR) continue;   /* there it is the building that is in the way, and each says so in the words it has */
          const want = /person/.test(thing) ? m => m === by + where + ' before its doors is not plain floor' : thing === 'another building' ? m => m === by + 't[1] stands in front of its doors' : m => m.includes('the way to a shop\'s doors') && m.includes(where);
          if (got.length > (thing === 'a structure' ? 2 : 1) || !got.every(f => want(f.msg))) F.push(at + thing + ' laid on ' + where + ' is refused in other words: ' + got.map(f => f.msg).join('; ')); }
      for (const s of BESIDE.filter(s => thing !== 'a tree' || s[1] === 16)) { const got = lay(thing, s); yes++; if (got.length) F.push(at + thing + ' one square to the side, on (' + sq(s, k) + '), is refused: ' + got[0].msg); } }
    const g = game(fromTree, 'this tree', { OUTLINES: { t: [o] }, OPENSOON: WORDS }), got = g.places().map(q => [q.world, q.x, q.y, q.why]), want = [['t', ...sq(DOOR, k), 'a shop\'s doorway'], ...FORE.map(s => ['t', ...sq(s, k), 'the way to a shop\'s doors'])]; if (JSON.stringify(got) !== JSON.stringify(want)) F.push(at + 'the squares kept clear are ' + JSON.stringify(got) + ', and by hand ' + JSON.stringify(want)); }
  /* its own building turned round before its doors is in their way too, and so is the end of the world */
  { const o = front(GLASS); o.pts = [[5, 5], [21, 5], [21, 20], [10, 20], [10, 16], [19, 16], [19, 14.5], [5, 14.5]]; o.fronts[0].edge = 6; const got = game(fromTree, 'this tree', { OUTLINES: { t: [o] }, OPENSOON: WORDS }).OUTLBAD.map(f => f.msg), want = ['t[0] has a shop that opens soon by the square (12,14), and (12,16) before its doors is not plain floor']; no++;
    if (JSON.stringify(got) !== JSON.stringify(want)) F.push(R + 'with its own building across the way to its doors it named ' + JSON.stringify(got)); }
  { const rows = Array.from({ length: 16 }, () => '.'.repeat(N)), got = game(fromTree, 'this tree', { WORLD_DEFS: { t: rows }, OUTLINES: { t: [front(GLASS)] }, OPENSOON: WORDS }).OUTLBAD.map(f => f.msg), want = ['t[0] has a shop that opens soon by the square (12,14), and (12,16) before its doors is not plain floor']; no++; if (JSON.stringify(got) !== JSON.stringify(want)) F.push(R + 'where the world ends a square before its doors it named ' + JSON.stringify(got)); }
  /* and where a building has two of them, the way to each is kept, and asked for plain floor */
  { const o = twoOf({ GLASS, ARCHES }), got = game(fromTree, 'this tree', { OUTLINES: { t: [o] }, OPENSOON: WORDS }).places().map(q => [q.x, q.y]), want = [DOOR, ...FORE, [12, 3], [12, 2], [12, 1]]; if (JSON.stringify(got) !== JSON.stringify(want)) F.push(R + 'where a building has two of them the squares kept clear are ' + JSON.stringify(got) + ', and by hand ' + JSON.stringify(want));
    for (const [s, door] of [[[12, 16], '12,14'], [[12, 1], '12,3']]) { const m = game(fromTree, 'this tree', { WORLD_DEFS: { t: rowsWith('p', s) }, OUTLINES: { t: [o] }, OPENSOON: WORDS }).OUTLBAD.map(f => f.msg), w = ['t[0] has a shop that opens soon by the square (' + door + '), and (' + s + ') before its doors is not plain floor']; no++; if (JSON.stringify(m) !== JSON.stringify(w)) F.push(R + 'where a building has two of them, with a letter on (' + s + ') it named ' + JSON.stringify(m)); } }
  if (F.length === was0) say.push('G2: ' + no + ' things in the way of its doors refused, ' + yes + ' beside them taken'); }

/* ── what he does at its doors ── */
const SAID = { PRIMERA: { en: 'Primera is not open yet.', es: 'Primera abre muy pronto.' }, SEGUNDA: { en: 'Segunda is not open yet.', es: 'Segunda abre muy pronto.' }, 'ÑANDÚÉ': { en: 'Ñandúé is not open yet.', es: 'Ñandúé abre muy pronto.' } };
const lines = g => g.said.map(s => s[0]);
const BIKE = { SHAPES: null, BIKEAT: { world: 't', x: 3, y: 3, turn: 0 } }, bike = () => ({ SHAPES: shapes(), BIKEAT: clone(BIKE.BIKEAT) });
/* ── B1 ── */
function askBump({ F, say, front, WORDS, GLASS, ARCHES }) { const R = 'B1 · at its doors: ', was0 = F.length; let n = 0; const marked = Object.assign(clone(ARCHES), { name: 'ÑANDÚÉ' });
  for (const [nm, p] of BOTH({ GLASS, ARCHES }).concat([['with arches and marks in its name', marked]])) for (let k = 0; k < 4; k++) for (const l of ['en', 'es']) { const at = R + nm + ', side ' + k + ', in ' + l + ': ', g = game(fromTree, 'this tree', { OUTLINES: { t: [turned(front(p), k)] }, OPENSOON: WORDS }); if (!stands(g, F, at)) continue; g.lang(l); n++;
    const ground = () => JSON.stringify([g.WORLDS, [...g.SOLID]]), was = ground(), to = keyOf(0, -1, k), want = SAID[p.name][l]; g.put(...sq([12, 17], k)); for (let i = 0; i < 4; i++) g.key(to, 160);
    if (String(g.where()) !== String(sq([12, 15], k))) F.push(at + 'he walks up to its doors and stands on (' + g.where() + '), and it is (' + sq([12, 15], k) + ')');
    if (JSON.stringify(g.said) !== JSON.stringify([[want, 2400]])) F.push(at + 'at its doors he is told ' + JSON.stringify(g.said) + ', and it is ' + JSON.stringify(want) + ' for 2400 ms'); if (g.rolls.length) F.push(at + 'its line rolls the dice'); if (ground() !== was) F.push(at + 'the ground changed when he came to its doors');
    if (g.turns.n) F.push(at + 'walking straight up to its doors, who he may talk to was asked again');
    /* beside its doors it is a wall as any other, with a wall's words */
    for (const x of [11, 13]) { const s = g.said.length; g.put(...sq([x, 15], k)); g.key(to, 2000); if (String(g.where()) !== String(sq([x, 15], k)) || !/^a wall, /.test(lines(g)[s])) F.push(at + 'at the wall beside its doors he is told ' + JSON.stringify(lines(g).slice(s))); } }
  /* the words are the world's, as they are written: a name twice, no name, and signs that mean something elsewhere are plain text */
  for (const [say1, want] of [['{name}, {name}!', 'Primera, Primera!'], ['Not yet.', 'Not yet.'], ['$& {name} $1 <b>x</b> {NAME}', '$& Primera $1 <b>x</b> {NAME}']]) { const g = game(fromTree, 'this tree', { OUTLINES: { t: [front(GLASS)] }, OPENSOON: { label: WORDS.label, say: { es: 'x', en: say1 } } }); if (!stands(g, F, R)) continue; n++; g.put(12, 15); g.key('up', 160); if (JSON.stringify(lines(g)) !== JSON.stringify([want])) F.push(R + 'where a world says ' + JSON.stringify(say1) + ' he is told ' + JSON.stringify(lines(g))); }
  /* two on one building, and the same squares in a world with none: each door says its own, and only there */
  { const two = front(GLASS), q = clone(ARCHES); two.pts = [[5, 3.5], [19, 3.5], [19, 14.5], [5, 14.5]]; q.soon.door = [12, 3]; two.fronts.push({ edge: 0, pieces: [{ kind: 'wall', w: 3.25 }, q, { kind: 'wall', w: 3 }] }); const g = game(fromTree, 'this tree', { OUTLINES: { t: [two] }, OPENSOON: WORDS }); if (stands(g, F, R)) { n++; g.put(12, 15); g.key('up', 160); g.put(12, 2); g.key('down', 2000); if (JSON.stringify(lines(g)) !== JSON.stringify([SAID.PRIMERA.en, SAID.SEGUNDA.en])) F.push(R + 'at the doors of two shops he is told ' + JSON.stringify(lines(g))); } }
  if (F.length === was0) say.push('B1: ' + n + ' doors walked up to'); }

/* ── B2 ── */
function askOnce({ F, say, front, WORDS, GLASS, ARCHES }) { const R = 'B2 · once: ', was0 = F.length; let n = 0;
  for (const [nm, p] of BOTH({ GLASS, ARCHES })) for (let k = 0; k < 4; k++) for (const riding of [false, true]) { const at = R + nm + ', side ' + k + (riding ? ', riding' : ', on foot') + ': ', g = game(fromTree, 'this tree', Object.assign({ OUTLINES: { t: [turned(front(p), k)] }, OPENSOON: WORDS }, bike())); if (!stands(g, F, at)) continue; if (riding && !g.ride(true)) { F.push(at + 'he could not be put on the motorbike, so nothing was asked: ' + JSON.stringify(g.BIKEPARK.bad)); continue; } n++;
    const [to, away, side, back] = [[0, -1], [0, 1], [1, 0], [-1, 0]].map(q => keyOf(...q, k)), want = SAID[p.name].en, hold = ms => { for (let t = 0; t < ms; t += 16) g.key(to, 16); }, told = (m, why) => { if (JSON.stringify(lines(g)) !== JSON.stringify(Array(m).fill(want))) F.push(at + why + ' he is told ' + JSON.stringify(lines(g)) + ', and it is its line ' + m + ' time' + (m > 1 ? 's' : '')); };
    g.put(...sq([12, 16], k)); g.key(to, 160); hold(10000); told(1, 'the key held for ten seconds,'); g.key(away, 160); g.key(to, 160); hold(3000); told(2, 'gone back a square and come again,'); g.key(side, 160); g.key(back, 160); hold(3000); told(3, 'gone one to the side and come again,');
    /* and a wall's words wait for its line as it waits for theirs */
    g.said.length = 0; g.put(...sq([12, 16], k)); g.key(to, 5000); g.key(to, 16); g.key(side, 160); g.key(to, 160); if (JSON.stringify(lines(g)) !== JSON.stringify([want])) F.push(at + 'a moment after its line, at the wall beside its doors, he is told ' + JSON.stringify(lines(g)) + ', and it is its line alone'); g.key(back, 160);
    /* the words of any wall are said no oftener than so, and this line waits for them and is not lost */
    g.said.length = 0; g.key(side, 5000); g.key(to, 160); if (g.said.length !== 1 || !/^a wall, /.test(g.said[0][0])) { F.push(at + 'the wall beside its doors said nothing, so nothing was asked of the wait: ' + JSON.stringify(g.said)); continue; }
    g.key(back, 160); let ms = 160; while (g.said.length < 2 && ms < 6000) { g.key(to, 16); ms += 16; } hold(3000); if (g.said.length !== 2 || g.said[1][0] !== want || !(ms > 1700 && ms < 1900)) F.push(at + 'told of the wall just before, he hears ' + JSON.stringify(lines(g).slice(1)) + ' after ' + ms + ' ms, and it is its line, once, as soon as 1800 are over'); }
  /* turned to a fence beside him and back to the doors, with no step between, he has not come to them again */
  { const g = game(fromTree, 'this tree', { WORLD_DEFS: { t: ROWS.map((r, y) => y === 15 ? r.slice(0, 11) + '#' + r.slice(12) : r) }, OUTLINES: { t: [front(GLASS)] }, OPENSOON: WORDS }); if (stands(g, F, R)) { g.put(12, 15); g.key('up', 2000); g.key('left', 2000); g.key('up', 2000); if (g.said.length !== 2 || g.said[0][0] !== SAID.PRIMERA.en || !/^a fence, /.test(g.said[1][0])) F.push(R + 'turned to a fence beside him and back, with no step, he is told ' + JSON.stringify(lines(g))); } }
  /* and the line a door tells a rider is there to be heard: at a shop walked into it is */
  { const g = game(fromTree, 'this tree', Object.assign({ OUTLINES: { t: [building(WALK)] } }, bike())); if (stands(g, F, R) && g.ride(true)) { g.put(12, 15); g.key('up', 2000); if (String(lines(g)) !== '(bikeOffFirst)') F.push(R + 'riding up to a shop walked into he is told ' + JSON.stringify(lines(g)) + ', so what is asked of a rider here asks nothing'); } }
  if (F.length === was0) say.push('B2: ' + n + ' doors stood before'); }

/* ── B3 ── */
function askDiagonal({ F, say, front, WORDS, GLASS, ARCHES }) { const R = 'B3 · on a diagonal: ', was0 = F.length; let n = 0, slid = 0, across = 0;
  for (const [nm, p] of BOTH({ GLASS, ARCHES })) for (let k = 0; k < 4; k++) for (const riding of [false, true]) { const at = R + nm + ', side ' + k + (riding ? ', riding' : ', on foot') + ': ', o = turned(front(p), k), G = Object.assign({ DIAGTAKE: ['player', 'motorbike'] }, bike()), g = game(fromTree, 'this tree', Object.assign({ OUTLINES: { t: [o] }, OPENSOON: WORDS }, G)), w = game(fromTree, 'this tree', Object.assign({ OUTLINES: { t: [plain(o)] } }, G)); if (!stands(g, F, at) || !stands(w, F, at)) continue; if (riding && !(g.ride(true) && w.ride(true))) { F.push(at + 'he could not be put on the motorbike, so nothing was asked'); continue; }
    const hand = new Set(INSIDE.map(t => String(sq(t, k)))), into = [], other = []; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { if (hand.has(x + ',' + y)) continue; for (const d of Object.values(NAMES)) { g.put(x, y); w.put(x, y); const a = g.key(d, 16), b = w.key(d, 16); n++; if (a[0] !== x && a[1] !== y) across++; if (hand.has(a[0] + ',' + a[1])) into.push([x, y, d]); if (String(a) !== String(b)) other.push([x, y, d]); } }
    if (into.length) F.push(at + 'from (' + into[0].slice(0, 2) + ') the way ' + into[0][2] + ' takes him into the building (' + into.length + ' such steps)'); if (other.length) F.push(at + 'from (' + other[0].slice(0, 2) + ') the way ' + other[0][2] + ' does not go as it goes before a plain wall (' + other.length + ' such steps)');
    /* two keys held along the front take him past its doors, a square at a time, and he is told nothing */
    for (const way of [1, -1]) { g.said.length = 0; g.put(...sq([12 - 2 * way, 15], k)); const went = []; for (let i = 0; i < 4; i++) went.push(g.key(keyOf(way, -1, k), 2000).slice(0, 2)); const want = [1, 2, 3, 4].map(i => sq([12 - 2 * way + i * way, 15], k)); slid++; if (JSON.stringify(went) !== JSON.stringify(want)) F.push(at + 'held along the front he goes ' + went.join(' ') + ', and past its doors it is ' + want.join(' ')); if (g.said.length) F.push(at + 'sliding past its doors he is told ' + JSON.stringify(lines(g))); } }
  if (!across) F.push(R + 'no step went diagonally, so nothing was asked of one'); if (F.length === was0) say.push('B3: ' + n + ' steps, ' + across + ' of them diagonal, and ' + slid + ' slides past its doors'); }

/* ── O1 · where no front opens soon, his step is the base's: the same squares, the same words, the same dice, at the same moment ── */
function askOff({ F, say, base }) { const R = 'O1 · where none opens soon: ', was0 = F.length; let n = 0, heard = 0, rolled = 0; const WORLDS = { 'no OUTLINES at all': {}, 'a building with no front': { OUTLINES: { t: [building(null, { fronts: undefined })] } }, 'a shop of the old kind': { OUTLINES: { t: [building(null)] } }, 'a shop walked into': { OUTLINES: { t: [building(WALK)] } } };
  for (const [why, G] of Object.entries(WORLDS)) for (const riding of [false, true]) for (const DIAGTAKE of [undefined, ['player', 'motorbike']]) { const at = R + 'with ' + why + (riding ? ', riding' : ', on foot') + (DIAGTAKE ? ', diagonals on' : '') + ': ', logs = [[fromTree, 'this tree'], [fromGit(base), base]].map(([read, label]) => { const g = game(read, label, Object.assign({ DIAGTAKE }, clone(G), bike())); if (g.OUTLBAD.length || riding && !g.ride(true)) { F.push(at + label + ' does not stand what is asked: ' + JSON.stringify([g.OUTLBAD, g.BIKEPARK.bad])); return null; }
      const log = [], ways = Object.values(NAMES); let r = 12345, x = 2, y = 2; const next = m => { r = (r * 1103515245 + 12345) % 2147483648; return Math.floor(r / 2147483648 * m); };
      for (let i = 0; i < 6000; i++) { if (i % 40 === 0) { do { x = 1 + next(N - 2); y = 1 + next(N - 2); } while (g.solid(x, y)); g.put(x, y); } const d = ways[next(8)], hold = 1 + next(4), ms = [16, 160, 700, 1900][next(4)]; for (let j = 0; j < hold; j++) log.push([g.key(d, ms), g.said.length, g.rolls.length, g.turns.n].join()); }
      heard += g.said.length; rolled += g.rolls.length; return { log, end: JSON.stringify([g.said, g.rolls, g.WORLDS, g.places()]) }; });
    if (!logs[0] || !logs[1]) continue; n += logs[0].log.length; const i = logs[0].log.findIndex((q, j) => q !== logs[1].log[j]); if (i >= 0) F.push(at + 'at key ' + (i + 1) + ' this engine goes ' + logs[0].log[i] + ' (his square, the way, whether he went, the lines, the dice, the turns), and ' + base + ' ' + logs[1].log[i]); else if (logs[0].end !== logs[1].end) F.push(at + 'what he is told, the dice, the ground or the squares kept clear are not ' + base + '\'s'); }
  if (!heard || !rolled) F.push(R + 'nothing was said and no dice rolled, so nothing was asked'); if (F.length === was0) say.push('O1: ' + n + ' keys as at ' + base + ', with ' + heard + ' lines and ' + rolled + ' rolls of the dice in both together'); }

module.exports = { askGround, askKeep, askBump, askOnce, askDiagonal, askOff, game, shapes, keyOf, plain, twoOf, DOOR, INSIDE, SAID };

/* PLANTED in engine.js, each alone in a copy outside the repository, each red in its own sentence.
   R1 and G2, the two squares before its doors: not asked for plain floor; the first alone asked; its own building not counted in the way (G2 alone); another building not asked, and
   asked one way only. G2: olDoorPlaces that lists the door alone, nothing of it, and one square of the two.
   G1: the door's square opened (B1, B2 and B3 are red too); the front listed among the shops he walks into (R5, G2 and B2 too).
   B1: soonAt that reads x and y swapped, that answers with the world's first front whatever the door, and at the wall beside the doors; the name as the sign writes it, and all in
   small letters; only the first {name} filled in; one language for all; 2000 ms.
   B2: SOONTOLD not kept, and never forgotten; the pause not asked; marked as told while the pause still ran; a wall's words said after it; a rider told to get off first, and told
   a wall's words.
   B3: a diagonal's corners not asked; the slide stopped at the doors; the door's square stepped into where diagonals are on.
   O1: a roll of the dice in soonAt (B1 too); the pause touched where there is no such door; an answer taken where there is none, which stops all four.
   Green before the code they hold was written, since what they ask was so already: G1, B3 and O1. Only their plants turn them red. */
