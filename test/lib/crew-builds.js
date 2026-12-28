'use strict';
/* THE CREW BUILDS WHAT YOU CHOOSE — the check (engine/crew-builds.js, mq-v392).

   Run alone: `node test/lib/crew-builds.js` asks the rules, in plain node; `--index <shell>` asks the browser half too. The browser
   half is also called from test/engine.smoke.js, in the part `street`.

   IN PLAIN NODE. The rules are cut out of engine/crew-builds.js between its two marks and run with PARTKEYS from the engine's own
   shape builder and nothing else.
   1. A GOOD PACK IS SAID NOTHING ABOUT, and is handed back frozen all the way down.
   2. EVERY RULE, ON ITS OWN PLANTS, one for each thing the rule asks: each bad declaration is refused under its own rule, said
      once, and nothing else is said; a bad build is refused alone and the lot offers the rest; a bad lot is removed alone. And
      somebody nobody could reach before the lot was there does not count against it.
   3. NOTHING IN THE DATA IS EVER RUN: a function, a getter, a class's object, each refused unrun.
   4. HOW FAR A PART REACHES is worked out as the shape builder draws it: every baked corner is inside it, and a box's exactly.
   IN A BROWSER, on a small street of this check's own (a pack's own lots set aside on that page):
   5. A PACK WITH NO LOTS loads no engine/crew-builds.js, and what its save keeps and reads back is unchanged by a `cb` in it.
   6. CHOOSING shuts every square of the lot and stands one mesh; choosing another swaps that one mesh, the old one disposed and
      off the time of day's list; clearing opens every square and leaves nothing. Nothing else is built again, nobody is moved.
   7. SOMETHING IN THE WAY: the player, a step not finished, a person, one stepping there, every animal, a ball, a stick, a bowl
      of water, the motorbike and floor that is no longer plain each keep it waiting; it goes up by itself once a step has ended
      with the lot clear, and the line that said it was waiting comes down with it, in whichever language it was said.
   8. A REWIND of the world (rebuildWorld) leaves it standing, squares and all.
   9. THE SAVE: hostile entries are dropped whole; a look no longer made leaves the lot empty, is said once and replaced by no other, and
      it counts as said only when it has been; a lot that is gone is said once too; a player saved where a build stands is set on
      the lot's step in the same world; a new game starts empty.
   10. WALKED BACK INTO: a change made while he was elsewhere shows on the first frame he is back, once.
   11. IT MAY HIDE HIM: with him behind it, it is on the list of what hides him and goes to glass, and a swap leaves no material behind.
   12. THE PAGE: one button a look, a tap starts nothing, "You choose" starts nothing, "Build this one" does; in both languages.
      Where a lot offers ONE build the page is that build, with nothing to choose. A build no longer made says so before it can be
      lost, right after the line that names it and never as if it were the new one. Its picture is drawn, is not blank, and leaves nothing behind; with no 3D the page is words alone.
   13. EVERY LINE is there in both languages, and nothing on the page or said out loud ever reads "undefined".
   14. THE FLAT CAMERAS mark every square a build shuts and no other, and what is said there says where the build shows.
   15. THE BUILDER STANDS ON PLAIN FLOOR (`floor:true`): his letter says where he stands and is never drawn, on the map or under him,
      from the start and after a rewind that puts him back; a person who does not say so keeps the letter.

   PLANTED: see the foot of this file. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* ── A SMALL STREET, one empty lot, one builder; the same data for both halves ── */
const box = (x, y, z, w, h, d, c, more) => Object.assign({ s: 'box', x, y, z, w, h, d, c }, more || {});
const words = (en, es) => ({ en, es });
const LOOK = (id, c, more) => Object.assign({ id, name: words('The ' + id, 'El ' + id), tell: words('A ' + id + ' look.', 'Un puesto ' + id + '.'), stages: [
  { parts: [box(0, 0.35, 0, 2.4, 0.7, 1.2, c)], temp: [box(0, 1.6, 0, 0.1, 1.4, 0.1, '#FFFFFF')], say: words('Boards up.', 'Ya van las tablas.'), word: 'tabla' },
  { parts: [{ s: 'cyl', x: 1, y: 0.8, z: 0.5, r: 0.05, h: 1.6, c: '#7A5230' }, box(0, 1.7, 0.2, 3.2, 0.12, 2.2, c)] }] }, more || {});
const GOOD = () => ({
  lots: [{ id: 'cb-lot', world: 'cb', x: 5, y: 4, w: 3, h: 2, step: [4, 5], crew: 'cbmason', builds: ['red', 'blue', 'old'] }],
  builds: { v: 1, builds: [LOOK('red', '#C0392B'), LOOK('blue', '#2B6CB0'), LOOK('old', '#777777', { retired: true })] } });
const CB = ['##############', '#............#', '#..m.........#', '#............#', '#............#', '#............#', '#............#', '#............#', '#............#', '######E#######'];
const CB2 = ['##########', '#........#', '#........#', '#........#', '####E#####'];
const ROOM = rows => ({ rows, W: rows[0].length, H: rows.length });
const LAND = () => ({ worlds: { cb: { rows: CB.slice(), W: 14, H: 10 }, thin: ROOM(['#######', '#.....#', '###.###', '#.....#', '#######']),
    nook: ROOM(['#######', '###.###', '#.....#', '#.....#', '#.....#', '#######']), gap: ROOM(['#######', '#.....#', '###..##', '#.....#', '#######']),
    pocket: ROOM(['#########', '#.....#.#', '###.###.#', '#.....#.#', '#########']), ring: ROOM(['#######', '#.....#', '#.....#', '#.###.#', '#.....#', '#.....#', '#######']) },
  people: [{ world: 'cb', x: 3, y: 2, who: 'cbmason', still: true }, { world: 'cb', x: 10, y: 2, who: 'cbwalker', still: false }, { world: 'thin', x: 1, y: 1, who: 'cbmason', still: true },
    { world: 'cb', x: 0, y: 0, who: 'cbwalled', still: true },   /* in the wall: nobody could ever reach him, so no lot is to blame for it */
    { world: 'nook', x: 5, y: 4, who: 'cbmason', still: true }, { world: 'gap', x: 1, y: 1, who: 'cbmason', still: true }, { world: 'ring', x: 3, y: 1, who: 'cbmason', still: true }, { world: 'pocket', x: 1, y: 1, who: 'cbmason', still: true }],
  places: [{ world: 'cb', x: 6, y: 8, why: 'the landing of a door from cb2' }, { world: 'cb', x: 11, y: 5, why: 'the parked motorbike' }],
  lines: [{ world: 'cb', row: 1, from: 12, to: 1, stops: [{ x: 9, y: 2 }] }], stops: l => l.stops, shut: g => g === '#' || g === 'N', known: k => k === 'cbmason' });

/* ── 1 to 4, in plain node ── */
function nodeHalf() {
  const F = []; let src; try { src = read('engine/crew-builds.js'); } catch (e) { return ['engine/crew-builds.js is not there, so nothing about a build was asked']; }
  const a = src.indexOf('crew-rules:begin'), b = src.indexOf('/* ---- crew-rules:end');
  if (a < 0 || b < a) return ['engine/crew-builds.js does not mark where its rules begin and end, so they cannot be asked'];
  const B = require('./parts.js').loadBuilder(read('engine/engine3d.js'), 'engine/engine3d.js').fresh();
  const cut = '/* ' + src.slice(a, b) + '\n;({crewFaults,crewReach,CREWMAX,CREWKEYS})';
  let R; try { R = vm.runInNewContext(cut, { PARTKEYS: B.PARTKEYS, Object, Array, Number, String, Math, Set, Reflect, isFinite, JSON }); } catch (e) { return ['the rules cannot run on their own: ' + e.message]; }
  /* handed the way a pack hands them: with this realm's own Object, which is why Object is passed in above */
  const ask = f => { const g = GOOD(), t = LAND(); const o = f ? f(g, t) || g : g; return R.crewFaults(o.lots, o.builds, t); };
  const said = r => r.said.map(s => s.rule + ': ' + s.msg).join(' | ');
  const g0 = ask();
  if (g0.said.length || g0.lots.length !== 1 || g0.builds.length !== 3 || g0.lots[0].builds.join() !== 'red,blue,old') F.push('a good pack is not taken whole: ' + (said(g0) || JSON.stringify([g0.lots.length, g0.builds.length])));
  const loose = (o, at) => { if (o && typeof o === 'object') { if (!Object.isFrozen(o)) F.push('what the rules hand back can be changed afterwards, at ' + at); Object.keys(o).forEach(k => loose(o[k], at + '.' + k)); } };
  g0.lots.forEach((l, i) => loose(l, 'lot ' + i)); g0.builds.forEach((l, i) => loose(l, 'build ' + i));

  const red = g => g.builds.builds[0], p0 = g => red(g).stages[0].parts[0], L = g => g.lots[0], many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  /* a lot of one square or a few in a small room, with builds small enough for it */
  const small = (g, lot) => { Object.assign(L(g), lot); g.builds.builds.forEach(b => { b.stages = [{ parts: [box(0, 0.3, 0, 0.5, 0.5, 0.5, '#123456')] }, { parts: [] }]; }); };
  const second = (g, more) => { g.lots.push(Object.assign({}, L(g), { id: 'far', x: 10, y: 7, w: 2, h: 1, step: [9, 7] }, more)); };
  const him = (t, w) => t.people.find(p => p.world === w && p.who === 'cbmason');
  let ran = 0;
  /* [rule, what it is, plant, 'build' (refused alone) or 'lot' (removed alone) or 'all'] ; two rules in a list: one thing said under each, in that order */
  const P = [
    ['kind', 'a build with a function in it', g => { red(g).stages[0].say = () => { ran++; }; }, 'build'],
    ['kind', 'a part that is a getter', g => { Object.defineProperty(p0(g), 'x', { enumerable: true, get() { ran++; return 0; } }); }, 'build'],
    ['kind', 'a part made by a class', g => { class Part { constructor() { Object.assign(this, box(0, 0.3, 0, 1, 0.5, 1, '#123456')); } } red(g).stages[0].parts[0] = new Part(); }, 'build'],
    ['kind', 'a number that is not finite', g => { p0(g).x = NaN; }, 'build'],
    ['kind', 'a place written as text', g => { p0(g).x = '0'; }, 'build'],
    ['kind', 'a key named __proto__', g => { g.builds.builds[0] = Object.assign(JSON.parse('{"__proto__":{"a":1}}'), red(g)); Object.defineProperty(g.builds.builds[0], '__proto__', { value: { a: 1 }, enumerable: true, configurable: true, writable: true }); }, 'build'],
    ['kind', 'a build retired by a word', g => { g.builds.builds[2].retired = 'no'; }, 'retired'],
    ['kind', 'a line that goes ten deep', g => { let o = {}; for (let i = 0; i < 10; i++) o = { en: o }; red(g).stages[0].say = o; }, 'build'],
    ['kind', 'a list of parts with a gap in it', g => { const q = red(g).stages[0].parts; q[2] = q[0]; }, 'build'],
    ['kind', 'a stage that is a word', g => { red(g).stages[1] = 'roof'; }, 'build'],
    ['kind', 'builds handed as something a class made', g => { class Pack {} g.builds = Object.assign(new Pack(), g.builds); }, 'all'],
    ['kind', 'another format', g => { g.builds.v = 2; }, 'all'],
    ['key', 'a part with a key of its own', g => { p0(g).lit = 1; }, 'build'],
    ['key', 'a lot that can be turned', g => { L(g).turn = 0; }, 'lot'],
    ['id', 'a build named with a capital', g => { red(g).id = 'Red'; L(g).builds = ['blue']; }, 'build'],
    ['id', 'a build named as every object is', g => { red(g).id = 'constructor'; L(g).builds = ['blue']; }, 'build'],
    ['id', 'a build named with 33 letters', g => { red(g).id = 'r'.repeat(33); L(g).builds = ['blue']; }, 'build'],
    ['id', 'a stage\'s word that is not a plain name', g => { red(g).stages[0].word = 'La tabla <b>'; }, 'build'],
    ['id', 'a lot named with a capital', g => { L(g).id = 'Corner'; }, 'lot'],
    ['id', 'two lots with one name', g => { second(g, { id: 'cb-lot' }); }, 'second'],
    ['id', 'a lot that offers the same build twice', g => { L(g).builds = ['red', 'blue', 'red']; }, 'lot'],
    [['colour', 'id'], 'a lot left with no sound build', g => { p0(g).c = 'red'; L(g).builds = ['red']; }, 'bare'],
    ['id', 'two builds with one name', g => { g.builds.builds.push(LOOK('blue', '#111111')); }, 'none'],
    ['id', 'a lot that offers a build nobody wrote', g => { L(g).builds.push('ghost'); }, 'none'],
    ['shape', 'a part of a shape there is none of', g => { p0(g).s = 'teapot'; }, 'build'],
    ['colour', 'a colour by name', g => { p0(g).c = 'red'; }, 'build'],
    ['colour', 'no colour at all', g => { delete p0(g).c; }, 'build'],
    ['colour', 'a second colour that is not one', g => { p0(g).cb = '#12345'; }, 'build'],
    ['colour', 'a passing part\'s colour by name', g => { red(g).stages[0].temp[0].c = 'red'; }, 'build'],
    ['count', 'a lot that offers nothing', g => { L(g).builds = []; }, 'lot'],
    ['count', 'a lot that offers thirteen', g => { L(g).builds = many(13, i => 'b' + i); }, 'lot'],
    ['count', '261 parts', g => { red(g).stages[1].parts = many(259, () => box(0, 0.3, 0, 0.1, 0.1, 0.1, '#123456')); }, 'build'],
    ['count', 'a build with nothing that stays', g => { red(g).stages.forEach(q => { q.temp = q.parts; q.parts = []; }); }, 'build'],
    ['count', 'one stage', g => { red(g).stages.pop(); }, 'build'],
    ['count', 'nine lots', g => { g.lots = many(9, i => Object.assign({}, L(g), { id: 'l' + i })); }, 'all'],
    ['count', 'thirteen builds', g => { g.builds.builds = many(13, i => LOOK('b' + i, '#123456')); }, 'all'],
    ['size', 'a size of nothing', g => { p0(g).w = 0; }, 'build'],
    ['size', 'a size of 4.1', g => { p0(g).w = 4.1; }, 'build'],
    ['size', 'a glass of 1.5', g => { p0(g).a = 1.5; }, 'build'],
    ['key', 'a part that names a leaf shape', g => { p0(g).leaf = 'frilled_petal_1'; }, 'build'], ['shape', 'a part that is a leaf', g => { p0(g).s = 'leaf'; }, 'build'],
    ['size', 'an angle of 8', g => { p0(g).ry = 8; }, 'build'],
    ['place', 'a counter out of the lot', g => { p0(g).x = 0.4; }, 'build'],
    ['place', 'a counter turned out of the lot', g => { p0(g).ry = Math.PI / 2; }, 'build'],
    ['place', 'a roof 0.6 past the lot', g => { red(g).stages[1].parts[1].x = 0.5; }, 'build'],
    ['place', 'a passing part out of the lot', g => { red(g).stages[0].temp[0].x = 2.2; }, 'build'],
    ['place', 'a part under the floor', g => { p0(g).y = 0.3; }, 'build'],
    ['place', 'a part over 3 high', g => { red(g).stages[1].parts[1].y = 2.95; }, 'build'],
    ['text', 'a name in one language', g => { red(g).name.es = ''; }, 'build'],
    ['text', 'a name with markup in it', g => { red(g).name.en = '<b>Red</b>'; }, 'build'],
    ['text', 'a name of 41 letters', g => { red(g).name.en = 'r'.repeat(41); }, 'build'],
    ['text', 'a line on how it differs, in one language', g => { delete red(g).tell.es; }, 'build'],
    ['text', 'a line on how it differs, with markup in it', g => { red(g).tell.en = 'Red <img src=x>'; }, 'build'],
    ['text', 'a line on how it differs, of 121 letters', g => { red(g).tell.es = 'r'.repeat(121); }, 'build'],
    ['text', 'a stage\'s line in one language', g => { red(g).stages[0].say.es = ' '; }, 'build'],
    ['text', 'a stage\'s line with markup in it', g => { red(g).stages[0].say.es = 'Ya van <b>las tablas</b>'; }, 'build'],
    ['text', 'a stage\'s line of 141 letters', g => { red(g).stages[0].say.en = 'r'.repeat(141); }, 'build'],
    ['floor', 'a lot on a wall', g => { L(g).x = 11; }, 'lot'],
    ['floor', 'a lot outside its world', g => { L(g).x = 12; }, 'lot'],
    ['floor', 'a lot in no world', g => { L(g).world = 'nowhere'; }, 'lot'],
    ['floor', 'a lot on the tram\'s way', (g, t) => { t.lines[0].row = 4; }, 'lot'],
    ['floor', 'a lot where the tram stops', (g, t) => { t.lines[0].stops[0] = { x: 6, y: 4 }; }, 'lot'],
    ['floor', 'a lot three squares and a half wide', g => { L(g).w = 3.5; }, 'lot'],
    ['floor', 'a lot five squares wide', g => { L(g).w = 5; }, 'lot'],
    ['floor', 'two lots that touch', g => { g.lots.push(Object.assign({}, L(g), { id: 'near', x: 8 })); }, 'second'],
    ['who', 'a lot where somebody stands', (g, t) => { t.people[1].x = 6; t.people[1].y = 4; }, 'lot'],
    ['who', 'a lot where a door sets you down', (g, t) => { t.places[0].y = 5; }, 'lot'],
    ['who', 'a lot under the motorbike', (g, t) => { t.places[1].x = 7; t.places[1].y = 4; }, 'lot'],
    ['who', 'a builder nobody knows', g => { L(g).crew = 'ghost'; }, 'lot'],
    ['who', 'a builder with no name in the pack, who stands there', (g, t) => { t.people.push({ world: 'cb', x: 10, y: 3, who: 'ghost', still: true }); L(g).crew = 'ghost'; }, 'lot'],
    ['who', 'a builder who is not in that world', (g, t) => { t.people.shift(); }, 'lot'],
    ['who', 'a step inside the lot', g => { L(g).step = [5, 4]; }, 'lot'],
    ['who', 'a step in a wall', g => { L(g).step = [0, 4]; }, 'lot'],
    ['who', 'a step on a wall right beside its lot', g => { Object.assign(L(g), { x: 1, step: [0, 4] }); }, 'lot'],
    ['who', 'a step written with three numbers', g => { L(g).step = [4, 5, 1]; }, 'lot'],
    ['who', 'a step far from its lot', g => { L(g).step = [2, 7]; }, 'lot'],
    ['who', 'a step at the corner of its lot', g => { L(g).step = [4, 3]; }, 'lot'],
    ['who', 'a step where somebody stands', (g, t) => { t.people.push({ world: 'cb', x: 4, y: 5, who: 'cbsitter', still: true }); }, 'lot'],
    ['who', 'a step that lies on another lot', g => { second(g, { step: [7, 5] }); }, 'second'],
    ['who', 'a lot that shuts the only way, with its step in a closed pocket where nobody can tell', g => { small(g, { world: 'pocket', x: 3, y: 2, w: 1, h: 1, step: [7, 1] }); }, 'lot'],
    ['way', 'a lot that shuts the only way through', g => { small(g, { world: 'thin', x: 3, y: 2, w: 1, h: 1, step: [3, 1] }); }, 'lot'],
    ['way', 'a lot that shuts the way past somebody who stands in the other half of it', (g, t) => { t.people.push({ world: 'gap', x: 3, y: 2, who: 'cbsitter', still: true }); small(g, { world: 'gap', x: 4, y: 2, w: 1, h: 1, step: [4, 1] }); }, 'lot'],
    ['way', 'a second lot that shuts the way the first one left', g => { small(g, { world: 'ring', x: 1, y: 3, w: 1, h: 1, step: [1, 2] }); second(g, { x: 5, y: 3, w: 1, h: 1, step: [5, 2] }); }, 'second'],
    ['way', 'a lot that walls in its own builder', (g, t) => { Object.assign(him(t, 'nook'), { x: 3, y: 1 }); small(g, { world: 'nook', x: 2, y: 2, w: 3, h: 1, step: [1, 2] }); }, 'lot'],
    ['way', 'a lot that shuts the way past its own builder, one who walks about, in the other half of it', (g, t) => { Object.assign(him(t, 'gap'), { x: 3, y: 2, still: false }); small(g, { world: 'gap', x: 4, y: 2, w: 1, h: 1, step: [4, 1] }); }, 'lot'],
    ['way', 'a lot that walls in somebody else', (g, t) => { t.people.push({ world: 'nook', x: 3, y: 1, who: 'cbsitter', still: true }); small(g, { world: 'nook', x: 2, y: 2, w: 3, h: 1, step: [1, 2] }); }, 'lot'],
  ];
  const rules = ['kind', 'key', 'id', 'shape', 'colour', 'count', 'size', 'place', 'text', 'floor', 'who', 'way'];
  rules.filter(r => !P.some(p => p[0] === r)).forEach(r => F.push('no plant asks the rule ' + r));
  P.forEach(([rule, what, plant, goes]) => { let r; try { r = ask((g, t) => { plant(g, t); }); } catch (e) { F.push(what + ': the rules threw, ' + e.message); return; }
    const want = [].concat(rule); if (r.said.map(s => s.rule).join() !== want.join()) F.push(what + ' was to be refused once, under ' + want.join(' and then ') + ', and was said: ' + (said(r) || 'nothing'));
    const lots = r.lots.length, offers = lots ? r.lots[0].builds.join() : '';
    if (goes === 'build' && (lots !== 1 || !/^blue/.test(offers))) F.push(what + ': the lot was to stay, offering the rest, and offers ' + JSON.stringify(offers));
    if (goes === 'lot' && lots !== 0) F.push(what + ': the lot was to be removed, and stands');
    if (goes === 'lot' && r.builds.length !== 3) F.push(what + ': the builds were to be left alone, and ' + r.builds.length + ' of 3 are');
    if (goes === 'bare' && (lots || r.builds.length !== 2)) F.push(what + ': the lot was to be removed and the other two builds left alone, and there are ' + lots + ' lot(s) and ' + r.builds.length + ' builds');
    if (goes === 'retired' && offers !== 'red,blue') F.push(what + ': the lot was to stay, offering the rest, and offers ' + JSON.stringify(offers));
    if (goes === 'second' && (lots !== 1 || r.lots[0].id !== 'cb-lot')) F.push(what + ': the first was to stay and the second go');
    if (goes === 'none' && lots !== 1) F.push(what + ': the lot was to stay, and is gone');
    if (goes === 'all' && (lots || r.builds.length)) F.push(what + ': nothing was to be taken, and something was'); });
  /* the same small rooms with nothing wrong in them are taken, so it is the fault that is refused and not the room */
  [['a way two squares wide, one of them kept', g => small(g, { world: 'gap', x: 4, y: 2, w: 1, h: 1, step: [4, 1] })], ['a room with a way round', g => small(g, { world: 'ring', x: 1, y: 3, w: 1, h: 1, step: [1, 2] })],
    ['a nook with nobody in it that stays open', g => small(g, { world: 'nook', x: 1, y: 3, w: 3, h: 1, step: [4, 3] })], ['two lots apart', g => { small(g, {}); second(g, {}); }]].forEach(([what, f]) => { const r = ask(f); if (r.said.length || r.lots.length !== ask(f).lots.length || !r.lots.length) F.push(what + ' was to be taken, and was said: ' + (said(r) || 'nothing')); });
  if (ran) F.push('something written in a build was run, ' + ran + ' time(s)');
  [[undefined, 1], [null, {}], [7, GOOD().builds], [GOOD().lots, undefined]].forEach(([l, b]) => { let r; try { r = R.crewFaults(l, b, LAND()); } catch (e) { F.push('a pack that hands ' + JSON.stringify([l, b]).slice(0, 40) + ' makes the rules throw'); return; } if (r.lots.length || !r.said.length) F.push('a pack that hands nothing readable is not refused out loud'); });

  /* 4 · against the shape builder itself */
  let n = 0; const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 400; i++) { const s = ['box', 'sph', 'cyl', 'cone', 'torus'][i % 5], f = (a, b) => a + (b - a) * rnd(), p = { s, c: '#123456', x: f(-1, 1), y: f(0, 2), z: f(-1, 1), rx: f(-3, 3), ry: f(-3, 3), rz: f(-3, 3), sx: f(0.4, 2), sy: f(0.4, 2), sz: f(0.4, 2) };
    if (i % 7) ({ box: ['w', 'h', 'd'], sph: ['r'], cyl: ['rt', 'rb', 'h'], cone: ['r', 'h'], torus: ['r', 't'] })[s].forEach(k => { p[k] = f(0.05, 1); });
    const K = B.t3BakeParts([p], h => h, null), at = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity], q = R.crewReach(p);
    for (let j = 0; j < K.pos.length; j++) { const k = (j % 3) * 2; at[k] = Math.min(at[k], K.pos[j]); at[k + 1] = Math.max(at[k + 1], K.pos[j]); }
    const out = at.some((v, k) => k % 2 ? v > q[k] + 1e-4 : v < q[k] - 1e-4), wide = at.some((v, k) => Math.abs(v - q[k]) > (s === 'box' ? 1e-4 : 0.6));
    if (out || wide) { F.push('a ' + s + ' reaches ' + at.map(v => v.toFixed(3)) + ' as it is drawn, and the rules make it ' + Array.from(q).map(v => v.toFixed(3))); break; } n++; }
  if (!F.length) console.log('  COUNT-ONLY: a crew\'s builds, the rules: ' + P.length + ' bad declarations each refused under its own rule of ' + rules.length + ', and the reach of ' + n + ' parts held to the shape builder');
  return F;
}

/* ── the browser half ── */
/* engine/boot.js is handed to the page with these lines before it: after the pack's content, before the engine */
const PREFIX = `;(function(S){if(!S)return;
WORLD_DEFS.cb=S.cb.slice();WORLD_DEFS.cb2=S.cb2.slice();PORTALS.cb={E:{to:"cb2",x:4,y:3,dir:"up"}};PORTALS.cb2={E:{to:"cb",x:6,y:8,dir:"up"}};
if(typeof CAMERAS!=="undefined"&&CAMERAS.indexOf("3d")<0)CAMERAS.push("3d");
WNPC.cb={m:{npc:"cbmason",q:[],chat:1,still:true,floor:true,doc:"cbdoc"}};if(typeof NPCN!=="undefined"){NPCN.en.cbmason="Mason";NPCN.es.cbmason="Mason";}
if(typeof NPCLOOK!=="undefined")NPCLOOK.cbmason=S.look;if(typeof CHILL==="undefined")window.CHILL=[];CHILL.push({name:{en:"Walker",es:"Walker"},world:"cb",x:10,y:2,look:S.look});
if(typeof CRITTERS==="undefined")window.CRITTERS=[];CRITTERS.push({world:"cb",x:11,y:7,kind:"dog",name:"Probe",leashOnly:false});
if(typeof ANIMALS==="undefined")window.ANIMALS={};ANIMALS.dog={world:"cb2",x:2,y:2};ANIMALS.cat={world:"cb2",x:3,y:2};ANIMALS.pig={world:"cb2",x:5,y:2};ANIMALS.loro={world:"cb2",x:6,y:2};
if(typeof DOCS==="undefined")window.DOCS={};DOCS.cbdoc={title:{en:"The lot",es:"El lote"},build:function(){return crewDoc("cb-lot");}};
if(typeof CREWLOTS==="undefined")window.CREWLOTS=[];CREWLOTS.splice.apply(CREWLOTS,[0,CREWLOTS.length].concat(S.lots));
if(typeof CREWBUILDS==="undefined")window.CREWBUILDS={v:1,builds:[]};CREWBUILDS.builds.splice.apply(CREWBUILDS.builds,[0,CREWBUILDS.builds.length].concat(S.builds));
})(window.__CREWST);
`;
const FACE = { skin: '#B97E52', hair: '#2A2421', shirt: '#33691E', style: 'short', hat: 'none', beard: 'none' };
const street = () => { const g = GOOD(), bad = LOOK('bad', 'red'); g.builds.builds.push(bad); g.lots[0].builds.push('bad'); return { cb: CB, cb2: CB2, look: FACE, lots: g.lots, builds: g.builds.builds }; };

async function plainPage(H) { const { browser, file, boot } = H, F = [], pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), hit = [], err = [];
  pp.on('pageerror', e => err.push(e.message));
  await pp.route('**', r => { const u = r.request().url(); if (/engine\/crew-builds\.js/.test(u)) hit.push(u); return u.startsWith('file://') ? r.continue() : r.abort(); });
  await pp.goto('file://' + file); await boot(pp);
  const r = await pp.evaluate(() => { const has = typeof CREWLOTS !== 'undefined', s = { n: 'Ana', w: PL.home, d: [], v: 2, hairV: 2 }, cb = { 'cb-lot': { b: 'red', s: 2, t: 1 } };
    const a = JSON.stringify(sanitizeSave(Object.assign({}, s))), b = JSON.stringify(sanitizeSave(Object.assign({ cb }, s)));
    heroName = 'Ana'; save(); return { has, a, b, kept: localStorage.getItem(SK('1')), api: typeof crewPick, said: has && typeof CREW === 'object' ? CREW.said.map(q => q.rule + ': ' + q.msg) : [], lots: has && typeof CREW === 'object' ? CREW.lots.length : 0 }; }).catch(e => ({ err: e.message }));
  await pp.close();
  if (err.length || r.err) F.push('the pack\'s own page threw: ' + (r.err || err[0]).split('\n')[0]);
  else if (!r.has) { if (hit.length || r.api !== 'undefined') F.push('this pack keeps no lots and engine/crew-builds.js was loaded all the same');
    if (r.a !== r.b) F.push('this pack keeps no lots, and a save that says it has a build reads back differently: ' + r.b.slice(-80));
    if (/"cb"/.test(r.kept)) F.push('this pack keeps no lots, and its save says cb'); }
  else { if (hit.length !== 1 || r.api !== 'function') F.push('this pack keeps lots, and engine/crew-builds.js was asked for ' + hit.length + ' time(s)');
    if (r.said.length || !r.lots) F.push('this pack\'s own lots are not all sound: ' + r.said.join(' | ')); }
  return F; }

/* everything that can be asked of the street in one page; each line of R is a thing wrong */
function inPage(HATES) { const R = window.__crewR = [], say = m => R.push(m), J = JSON.stringify;
  if (typeof crewPick !== 'function' || typeof crewFaults !== 'function' || typeof t3CrewSync !== 'function') return ['the engine has no crewPick, crewFaults or t3CrewSync, so nothing can be built'];
  enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
  if (typeof troTick === 'function') window.troTick = function () {};
  const ID = 'cb-lot', L = crewLot(ID); if (!L) return ['the street\'s own lot was refused: ' + J(CREW.said)];
  const w = WORLDS.cb, at = (x, y) => { world = 'cb'; px = fx = x; py = fy = y; moving = false; held = null; };
  const hush = () => w.npcs.forEach(n => { n.wnext = Infinity; }); hush();
  const sq = () => { const o = []; for (let y = 4; y < 6; y++) for (let x = 5; x < 8; x++) o.push(w.grid[y][x] + w.rows[y][x]); return o.join(' '); };
  const SHUT = Array(6).fill(STRUCTG + STRUCTG).join(' '), OPEN = Array(6).fill('..').join(' ');
  const kept = () => (JSON.parse(localStorage.getItem(SK('1'))) || {}).cb;
  heroName = 'Ana'; at(4, 7); camSet('3d'); T3.yaw = 0;
  if (!draw3d() || T3.fail) return ['the street does not draw in 3D'];
  const up = () => { draw3d(); return T3.group.children.filter(o => o.userData && o.userData.crew === ID); };
  /* refused at boot, alone and out loud */
  const warn = mqLog.filter(e => e.kind === 'crew'); if (warn.length !== 1 || !warn[0].crit || !/^colour: /.test(warn[0].msg)) say('the one bad look of the street was to be said once, critical, under colour, and the log has ' + J(warn.map(e => [e.crit, e.msg])));
  if (L.builds.join() !== 'red,blue,old') say('the lot offers ' + L.builds.join() + ', and its three sound looks are red, blue and old');
  /* 6 */
  const g0 = T3.group, kids = g0.children.slice(), tint0 = T3.tintables.length, dirty = T3.dirty, folk = () => J(w.npcs.map(n => [n.npc || n.key, n.x, n.y])), folk0 = folk();
  if (up().length) say('an empty lot stands something in 3D'); if (sq() !== OPEN) say('an empty lot is shut: ' + sq());
  [['nowhere', 'red', 'no-lot'], [ID, 'ghost', 'no-build'], [ID, '__proto__', 'no-build'], [ID, 'bad', 'no-build'], [ID, {}, 'no-build'], [ID, 'old', 'retired']].forEach(([a, b, want]) => { const r = crewPick(a, b); if (r !== want) say('choosing ' + J(b) + ' on ' + a + ' answered ' + J(r) + ', and it is ' + J(want)); });
  if (sq() !== OPEN || kept()) say('a refused choice shut a square or was saved');
  let r = crewPick(ID, 'red'); if (r !== true) say('choosing the red one on a clear lot answered ' + J(r));
  if (sq() !== SHUT) say('with a build standing the lot\'s squares are ' + sq() + ', not all shut'); if (!isSolid(5, 4)) say('the player may walk into a build');
  let m = up(); if (m.length !== 1) say('one build stands as ' + m.length + ' meshes'); if (J(kept()) !== J({ [ID]: { b: 'red', s: 2, t: 0 } })) say('the save keeps ' + J(kept()));
  if (T3.group !== g0 || T3.dirty !== dirty || kids.some(k => k.parent !== g0)) say('choosing built the whole scene again, and only the one mesh is to change');
  if (m[0]) { const bb = new THREE.Box3().setFromObject(m[0]); if (Math.abs(bb.min.x - 4.9) > 0.02 || Math.abs(bb.max.x - 8.1) > 0.02 || bb.min.y < -0.01) say('the build does not stand on its lot: ' + J([bb.min, bb.max]));
    if (T3.tintables.indexOf(m[0].material) < 0) say('the time of day does not reach the build'); if (bb.max.y > 1.8) say('a passing part of the first stage was left standing on the finished build: ' + bb.max.y); }
  const old = m[0]; let shut = 0; if (old) old.geometry.addEventListener('dispose', () => { shut++; });
  r = crewPick(ID, 'blue'); m = up(); if (r !== true || m.length !== 1 || m[0] === old) say('choosing another answered ' + J(r) + ' and leaves ' + m.length + ' meshes' + (m[0] === old ? ', the old one' : ''));
  if (old && (!shut || old.parent)) say('the old build was not taken out and let go'); if (old && T3.tintables.indexOf(old.material) >= 0) say('the old build is still on the time of day\'s list');
  if (sq() !== SHUT) say('after the swap the squares are ' + sq());
  if (folk() !== folk0) say('choosing moved somebody: ' + folk() + ', and it was ' + folk0);
  /* 8 · and 15: he stands on the plain floor, before a rewind and after it, moved or not */
  const him = w.npcs.find(n => n.npc === 'cbmason'), under = when => { const [x, y] = [3, 2], g = String((w.rows[y] || '')[x]), s = 10, ink = r => { const c = document.createElement('canvas'); c.width = c.height = s; const g2 = c.getContext('2d');
      planTile(g2, Object.assign({}, w, { rows: r }), x, y, 0, 0, s, BASECOL); return Array.from(g2.getImageData(0, 0, s, s).data).join(); };
    if (g !== '.') say(when + ', the square under a person who stands on plain floor is "' + g + '", his own letter, and not "."');
    if (ink(w.rows) !== ink(w.rows.map(r => '.'.repeat(r.length)))) say(when + ', the map draws something under a person who stands on plain floor');
    if (!him || him.x !== x || him.y !== y || w.grid[y][x] !== 'N') say(when + ', a person who stands on plain floor is not at his place, or his square is open: ' + J([him && him.x, him && him.y, w.grid[y][x]])); };
  under('as the game starts'); if (him) { w.grid[2][3] = w.rows[2][3]; him.x = 4; w.grid[2][4] = 'N'; }
  rebuildWorld('cb'); under('after a rewind');
  Object.keys(WNPC).forEach(id => { if (id !== 'cb' && WORLDS[id]) WORLDS[id].npcs.forEach(n => { const d = (WNPC[id] || {})[n.key]; if (d && !d.floor && !n.mv && WORLDS[id].rows0[n.y][n.x] === n.key && WORLDS[id].rows[n.y][n.x] !== n.key) say(id + ' lost the letter of ' + n.npc + ', who never asked for plain floor'); }); });
  if (sq() !== SHUT) say('a rewind of the world lost the build\'s squares: ' + sq()); if (up().length !== 1) say('a rewind of the world lost the build');
  if (crewClear(ID) !== true || crewClear('nowhere') !== 'no-lot') say('clearing answers wrongly');
  if (sq() !== OPEN) say('clearing left the squares ' + sq()); if (up().length) say('clearing left the build standing'); if (kept()) say('clearing left ' + J(kept()) + ' in the save');
  if (T3.tintables.length !== tint0) say('after building, changing and clearing, the time of day\'s list holds ' + T3.tintables.length + ', and it held ' + tint0);
  if (folk() !== folk0) say('somebody was moved: ' + folk() + ', and it was ' + folk0);
  /* 7 */
  const n = w.npcs.find(q => q.key !== 'm'), c = CRIT.find(q => q.name === 'Probe'); if (!n || !c) say('the street has no walker or no dog of its own');
  const keepD = Object.assign({}, DOG), dogAt = ANI('dog'), keepW = dogAt && dogAt.world, bike0 = window.bikeAt;
  const WAY = [['the player', () => at(6, 4), () => at(4, 7)],
    ['the player, still drawn over it as he steps off', () => { at(4, 4); fx = 4.6; }, () => at(4, 7)],
    ['a person', () => { n.k = [n.x, n.y]; n.x = n.fx = 6; n.y = n.fy = 4; }, () => { n.x = n.fx = n.k[0]; n.y = n.fy = n.k[1]; }],
    ['a person stepping there', () => { n.mv = [7, 5]; }, () => { n.mv = null; }],
    ['a dog of the pack\'s', () => { c.k = [c.x, c.y]; c.x = c.fx = 7; c.y = c.fy = 5; }, () => { c.x = c.fx = c.k[0]; c.y = c.fy = c.k[1]; }],
    ['a dog drawn over it', () => { c.k = [c.x, c.y]; c.fx = 6.8; c.fy = 5; }, () => { c.fx = c.k[0]; c.fy = c.k[1]; }],
    ['the motorbike', () => { window.bikeAt = () => ({ world: 'cb', x: 5, y: 5, turn: 0 }); }, () => { window.bikeAt = bike0; }]];
  [['the kitchen cat', 'cat', CAT], ['the pigeon', 'pig', PIG], ['the parrot', 'loro', LORO]].forEach(([who, k, o]) => { const a = ANI(k), k0 = Object.assign({}, o), w0 = a && a.world; if (!a) return say('the street has no place of its own for ' + who);
    WAY.push([who, () => { a.world = 'cb'; o.x = o.fx = 7; o.y = o.fy = 4; }, () => { a.world = w0; Object.assign(o, k0); }]); });
  WAY.push(['a ball lying there', () => { BALL = { world: 'cb', fx: 6, fy: 4, tx: 6, ty: 4, phase: 'ground' }; }, () => { BALL = null; }], ['a ball on its way there', () => { BALL = { world: 'cb', fx: 2, fy: 7, tx: 5, ty: 5, phase: 'fly' }; }, () => { BALL = null; }]);
  const thing = o => [() => { DOGTHINGS.push(Object.assign({ world: 'cb' }, o)); }, () => { DOGTHINGS.length = 0; }];
  WAY.push(['a dog\'s stick lying there', ...thing({ kind: 'stick', fx: 7, fy: 4, phase: 'ground' })], ['a dog\'s stick on its way there', ...thing({ kind: 'stick', fx: 2, fy: 7, tx: 6, ty: 5, phase: 'fly' })], ['a bowl of water half over it', ...thing({ kind: 'bowl', fx: 4.45, fy: 5, phase: 'ground' })]);
  WAY.push(['the star dog', () => { dogAt.world = 'cb'; DOG.x = DOG.fx = 6; DOG.y = DOG.fy = 5; }, () => { dogAt.world = keepW; Object.assign(DOG, keepD); }]);
  WAY.forEach(([who, on, off]) => { on(); const a = crewPick(ID, 'red'), s = sq(), m1 = crewStands(L);
    if (a !== 'waiting' || s !== OPEN || m1) say('with ' + who + ' on the lot, choosing answered ' + J(a) + ' and the squares are ' + s + '; it waits');
    crewBeat(); if (crewStands(L)) say('with ' + who + ' still on the lot, the build went up at the end of a step');
    off(); crewBeat(); if (!crewStands(L) || sq() !== SHUT) say('once ' + who + ' had left, the end of a step did not start the build'); crewClear(ID); });
  if (BALL || DOGTHINGS.length) say('the check left a ball or a stick behind');
  /* and what is in another world is in nobody's way; nor is a floor that is no longer plain built on */
  DOGTHINGS.push({ kind: 'stick', world: 'cb2', fx: 6, fy: 4, phase: 'ground' }); if (crewPick(ID, 'red') !== true) say('a stick in another world keeps the build waiting'); DOGTHINGS.length = 0; crewClear(ID);
  { const r4 = w.rows[4]; w.rows[4] = r4.slice(0, 6) + 'g' + r4.slice(7); w.grid[4][6] = 'g'; const a = crewPick(ID, 'red'); if (a !== 'waiting' || w.grid[4][6] !== 'g' || w.grid[4][5] !== '.') say('with something growing on the lot, choosing answered ' + J(a) + ' and the row is ' + w.grid[4].join('')); w.rows[4] = r4; w.grid[4][6] = '.'; crewClear(ID); }
  /* 9, the cleaning */
  const good = { b: 'red', s: 2, t: 1 }, wash = cb => { const s = sanitizeSave({ n: 'Ana', w: 'cb', d: [], v: 2, hairV: 2, cb }); return s.cb; };
  if (J(wash({ [ID]: good })) !== J({ [ID]: good })) say('a good entry does not come back out of the save: ' + J(wash({ [ID]: good })));
  HATES.forEach(([what, text]) => { let o; try { o = wash(JSON.parse(text)); } catch (e) { say('a save with ' + what + ' throws: ' + e.message); return; } if (o !== undefined) say('a save with ' + what + ' reads back as ' + J(o)); });
  const nine = {}; for (let i = 0; i < 9; i++) nine['l' + i] = good; if (Object.keys(wash(nine) || {}).length !== 8) say('a save with nine lots keeps ' + Object.keys(wash(nine) || {}).length + ', and eight is the most');
  if (({}).b !== undefined) say('a save reached the prototype of every object');
  /* 9, a look no longer made */
  at(4, 7); const said = []; const t0 = toast, st0 = setTimeout; window.toast = m2 => { said.push(m2); }; window.setTimeout = f => { f(); return 0; };
  try { crewRestore({ [ID]: { b: 'gone-look', s: 2, t: 1 } }); if (crewStands(L) || sq() !== OPEN || up().length) say('a look no longer made was replaced by ' + J(crewStands(L) && crewStands(L).b.id));
    if (said.length !== 1) say('a look no longer made was said ' + said.length + ' time(s)'); if (J(kept()) !== J({ [ID]: { b: 'gone-look', s: 0, t: 1 } })) say('a look no longer made leaves ' + J(kept()) + ' in the save');
    crewRestore(kept()); if (said.length !== 1) say('a look no longer made is said again the next time');
    crewRestore({ [ID]: { b: 'old', s: 2, t: 1 } }); if (!crewStands(L) || said.length !== 1) say('a look that is only no longer offered does not stay standing');
    crewRestore({ [ID]: { b: 'red', s: 0, t: 0 } }); if (!crewStands(L)) say('a choice that was waiting is not begun when the game is opened again');
    crewRestore({}); if (crewStands(L) || sq() !== OPEN) say('a save with no choice leaves the last one standing');
    /* it counts as said only once it has been: saved and closed before that, it is still to say; a new game begun meanwhile hears nothing */
    let later = []; window.setTimeout = f => { later.push(f); return 0; }; const go = () => { const l = later; later = []; l.forEach(f => f()); };
    said.length = 0; crewRestore({ [ID]: { b: 'gone-look', s: 2, t: 1 } }); save(); if (said.length || (kept()[ID] || {}).t !== 0) say('a look no longer made is kept as said before anybody said it: ' + J(kept()));
    crewRestore(kept()); later.shift(); go(); if (said.length !== 1 || (kept()[ID] || {}).t !== 1) say('closed before it was said, a look no longer made is said ' + said.length + ' time(s) the next time, and the save keeps ' + J(kept()));
    said.length = 0; crewRestore({ [ID]: { b: 'gone-look', s: 2, t: 1 } }); crewRestore(); go(); if (said.length) say('a new game is told about the last one\'s build: ' + said[0]);
    /* a lot this pack no longer has: said once, and what he chose is kept */
    window.setTimeout = f => { f(); return 0; }; said.length = 0; crewRestore({ 'lot-away': { b: 'red', s: 2, t: 1 }, 'lot-too': { b: 'red', s: 2, t: 1 } }); if (said.length !== 1 || said[0].indexOf(CREWSAY[lang].lost) < 0) say('two lots that are gone are said ' + said.length + ' time(s): ' + J(said));
    if (J(kept()) !== J({ 'lot-away': { b: 'red', s: 0, t: 1 }, 'lot-too': { b: 'red', s: 0, t: 1 } })) say('a lot that is gone leaves ' + J(kept()) + ' in the save'); crewRestore(kept()); if (said.length !== 1) say('a lot that is gone is said again the next time');
    crewRestore(); } finally { window.toast = t0; window.setTimeout = st0; }
  /* 10 */
  crewPick(ID, 'red'); up(); world = 'cb2'; px = fx = 4; py = fy = 2; draw3d(); if (T3.group.children.some(o => o.userData && o.userData.crew)) say('the build is drawn in another world');
  crewPick(ID, 'blue'); draw3d(); at(4, 7); m = up(); if (m.length !== 1 || (T3.group.userData.crewAt || {})[ID].key.indexOf('blue') !== 0) say('a change made from another world shows as ' + m.length + ' meshes, ' + J(((T3.group.userData.crewAt || {})[ID] || {}).key));
  crewClear(ID); up();
  /* 11 */
  crewPick(ID, 'red'); at(6, 3); T3.yaw = 0; m = up(); draw3d(); if (!(T3.near || []).some(q => q.o === m[0])) say('with the player behind it the build is not on the list of what hides him');
  else if (!m[0].userData.glass3 || m[0].material !== m[0].userData.glass3) say('with the player behind it the build does not go to glass');
  const two = m[0] ? [m[0].userData.solid3, m[0].userData.glass3].filter(Boolean) : []; let let2 = 0; two.forEach(q => q.addEventListener('dispose', () => { let2++; }));
  crewPick(ID, 'blue'); up(); if (let2 !== two.length) say('of the ' + two.length + ' materials the old build wore, ' + let2 + ' were let go'); if (two.some(q => T3.tintables.indexOf(q) >= 0)) say('a build swapped while it was glass is still on the time of day\'s list');
  if ((T3.near || []).some(q => q.o && !q.o.parent)) say('a build taken away is still on the list of what hides him');
  crewClear(ID); up(); at(4, 7);
  /* 12 */
  const body = document.getElementById('docBody'), bt = () => [...body.querySelectorAll('button')], byText = t => bt().find(b => b.textContent.indexOf(t) >= 0), l0 = lang;
  ['en', 'es'].forEach(l => { lang = l; const S = CREWSAY[l], nm = id => crewBuild(id).name[l];
    docOpen('cbdoc'); const names = ['red', 'blue'].map(nm); names.forEach(t => { if (!byText(t)) say('the page in ' + l + ' has no button for ' + t); }); if (byText(nm('old'))) say('a look no longer offered is on the page');
    if (/undefined|\[object/.test(body.textContent)) say('the page in ' + l + ' says ' + body.textContent.slice(0, 80));
    const tap = t => { const b = byText(t); if (!b) { say('the page in ' + l + ' has no button that says ' + t); return false; } b.click(); return true; };
    if (tap(S.choose)) { if (crewSt[ID]) say('"' + S.choose + '" started a build'); if (!byText(S.build)) say('"' + S.choose + '" does not show the one it chose'); tap(S.back); }
    if (tap(nm('blue'))) { if (crewSt[ID]) say('a tap on a look started a build'); if (body.textContent.indexOf(crewBuild('blue').tell[l]) < 0) say('a look opened on its own does not say how it differs');
      tap(S.build); if (!crewStands(L) || crewStands(L).b.id !== 'blue') say('"' + S.build + '" did not build it'); if (!document.getElementById('reader').hidden) say('the page stays open over the build'); }
    docOpen('cbdoc'); if (tap(S.clear) && crewSt[ID]) say('"' + S.clear + '" did not clear the lot'); $('docClose').click(); });
  lang = l0;
  /* 12, a lot that offers one build: the page is that build, and there is nothing to choose */
  const lots0 = CREW.lots, el = document.getElementById('toast'), quiet = () => { clearTimeout(toastT); el.classList.remove('on'); toastQ = []; toastHeld = []; }, inked = c => { if (!c || !c.width) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set(); let n2 = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n2++; seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); } return seen.size > 3 ? n2 / (d.length / 4) : 0; };
  const heard = [], t1 = toast; window.toast = function (m2, ...a) { heard.push(m2); return t1(m2, ...a); };
  const reads = what => { if (/undefined|\[object|NaN/.test(body.textContent)) say(what + ' reads ' + J(body.textContent.slice(0, 160))); };
  CREW.lots = Object.freeze([Object.freeze(Object.assign(Object.create(null), L, { builds: Object.freeze(['blue']) }))]);
  ['en', 'es'].forEach(l => { lang = l; const S = CREWSAY[l], b = crewBuild('blue'), has = t => body.textContent.indexOf(t) >= 0, at1 = 'the page of the one build, in ' + l + ','; quiet();
    docOpen('cbdoc'); reads(at1); if (!has(b.name[l]) || !has(b.tell[l]) || !has(S.one)) say(at1 + ' does not say what it is: ' + body.textContent.slice(0, 120));
    if (bt().length !== 1 || !byText(S.buildOne)) say(at1 + ' was to have one button, ' + J(S.buildOne) + ', and has ' + J(bt().map(q => q.textContent))); if (has(S.empty)) say(at1 + ' asks which one he likes');
    const c1 = body.querySelector('canvas'), ink = inked(c1); if (!(ink > 0.1)) say(at1 + ' shows no picture of it (' + ink + ')'); else if (!c1.getAttribute('aria-label') || c1.getAttribute('aria-label').indexOf(b.name[l]) < 0) say(at1 + ' has a picture that does not say what it is');
    if (byText(S.buildOne)) byText(S.buildOne).click(); if (!crewStands(crewLot(ID))) say(at1 + ' does not build it'); if (!document.getElementById('reader').hidden) say(at1 + ' stays open over the build');
    docOpen('cbdoc'); reads(at1); if (!has(S.up(b.name[l])) || !has(S.take) || has(S.swap)) say(at1 + ' once it stands says ' + body.textContent.slice(0, 120)); if (bt().length !== 1 || !byText(S.clear)) say(at1 + ' once it stands has the buttons ' + J(bt().map(q => q.textContent)));
    if (byText(S.clear)) byText(S.clear).click(); if (crewSt[ID]) say(at1 + ' does not clear the lot'); $('docClose').click();
    crewRestore({ [ID]: { b: 'old-name', s: 0, t: 1 } }); docOpen('cbdoc'); reads(at1); if (!has(S.gone) || !has(S.goneOne) || has(S.goneMany) || !byText(S.buildOne) || byText(S.clear)) say(at1 + ' after a look no longer made says ' + body.textContent.slice(0, 160)); $('docClose').click(); crewRestore(); });
  /* one build is offered and another, no longer made, stands: the warning is about the one standing, so it comes before the new one's name and picture */
  CREW.lots = Object.freeze([Object.freeze(Object.assign(Object.create(null), L, { builds: Object.freeze(['blue', 'old']) }))]);
  ['en', 'es'].forEach(l => { lang = l; const S = CREWSAY[l]; crewRestore({ [ID]: { b: 'old', s: 2, t: 1 } }); docOpen('cbdoc'); reads('the page of one build with another standing');
    const seq = [...body.children].map(k => k.textContent.trim()), a1 = seq.indexOf(S.up(crewBuild('old').name[l])), w1 = seq.indexOf(S.last), n1 = seq.indexOf(crewBuild('blue').name[l]), pic1 = body.querySelector('canvas');
    if (a1 < 0 || w1 !== a1 + 1 || n1 < w1 || !pic1 || !byText(S.buildOne)) say('in ' + l + ', with one build offered and one no longer made standing, the line that it cannot come back was to follow the line that names the one standing, before the new one and its picture, and the page reads ' + J(seq)); $('docClose').click(); crewRestore(); });
  CREW.lots = Object.freeze([Object.freeze(Object.assign(Object.create(null), L, { builds: Object.freeze(['old']) }))]); docOpen('cbdoc'); reads('the page with nothing to offer'); if (bt().length || body.textContent.indexOf(CREWSAY[lang].none) < 0) say('the page of a lot with nothing to offer says ' + body.textContent.slice(0, 120)); $('docClose').click();
  CREW.lots = lots0;
  /* 12, a build no longer made says so before it can be lost; one that is made does not */
  ['en', 'es'].forEach(l => { lang = l; const S = CREWSAY[l], has = t => body.textContent.indexOf(t) >= 0; crewRestore({ [ID]: { b: 'old', s: 2, t: 1 } });
    docOpen('cbdoc'); reads('the page'); const note = [...body.querySelectorAll('p')].find(q => q.textContent === S.last), clr = byText(S.clear); if (!note || !clr || !(note.compareDocumentPosition(clr) & 4)) say('in ' + l + ', the page lets him clear a build no longer made without saying first that it cannot come back'); if (has(S.swap) || has(S.take)) say('in ' + l + ', the page says a build no longer made can be changed whenever he likes');
    const over = () => { const q = [...body.querySelectorAll('p')].find(k => k.textContent === S.last), b4 = q && q.previousElementSibling; return !!b4 && b4.textContent.trim() === S.up(crewBuild('old').name[l]); };   /* the line just above it names the one it is about */
    if (!over()) say('in ' + l + ', the line that a build is no longer made does not follow the line that names the one standing');
    byText(crewBuild('red').name[l]).click(); if (has(S.last) && !over()) say('in ' + l + ', beside another look, the line that a build is no longer made does not say it is the one standing that is meant'); if (!has(S.last)) say('in ' + l + ', another look can take the place of a build no longer made without a word'); $('docClose').click();
    crewPick(ID, 'red'); docOpen('cbdoc'); if (has(S.last)) say('in ' + l + ', the page says a build that is made is no longer made'); if (!has(S.swap)) say('in ' + l + ', the page does not say it can be changed'); $('docClose').click(); crewClear(ID); });
  /* 12, the pictures: one a look, and nothing of them left in the 3D camera; with no 3D, words */
  lang = 'en'; crewPick(ID, 'red'); up(); crewPics.clear(); const mem = () => J([T3.renderer.info.memory.geometries, T3.renderer.info.memory.textures, T3.tintables.length, T3.group.children.length]), m0 = (docOpen('cbdoc'), mem());
  const cells = [...body.querySelectorAll('.dcell canvas')]; if (cells.length !== 2 || cells.some(c2 => !(inked(c2) > 0.1))) say('the two looks show ' + cells.length + ' pictures, of ' + J(cells.map(inked))); for (let i = 0; i < 4; i++) { crewPics.clear(); docOpen('cbdoc'); }
  if (mem() !== m0) say('drawing the pictures four more times leaves something behind: ' + mem() + ', and it was ' + m0); if (T3.renderer.getRenderTarget() !== null) say('drawing a picture leaves the camera drawing off the screen');
  T3.fail = true; crewPics.clear(); docOpen('cbdoc'); if (body.querySelector('canvas') || !byText(crewBuild('red').name.en)) say('with no 3D the page was to be words alone, with every look on it'); if (body.textContent.indexOf(CREWSAY.en.flat) < 0) say('with no 3D the page does not say where the build shows'); T3.fail = false; $('docClose').click(); crewClear(ID);
  /* 7, the line that said it was waiting comes down when the build goes up, and another in the queue is not lost */
  ['en', 'es'].forEach(l => { lang = l; const S = CREWSAY[l]; quiet(); at(6, 4); docOpen('cbdoc'); byText(crewBuild('red').name[l]).click(); byText(S.build).click(); if (el.textContent.indexOf(S.wait) < 0 || !el.classList.contains('on')) say('in ' + l + ', a build that has to wait does not say so: ' + el.textContent);
    toastQ.push(['Another line', 900]); at(4, 7); crewBeat(); if (!crewStands(L)) say('in ' + l + ', the build that waited did not go up'); if (el.classList.contains('on') && el.textContent.indexOf(S.wait) >= 0) say('in ' + l + ', the build stands and the screen still says it waits');
    if (el.textContent !== 'Another line' || !toastQ.some(q => q[0].indexOf(S.here(crewBuild('red').name[l])) >= 0)) say('in ' + l + ', the line behind the one taken down was lost, or the build going up was not said: ' + J([el.textContent, toastQ])); crewClear(ID); });
  /* and in the words it was said in: he chooses, the language changes, he chooses again, and neither line outlives the wait */
  [['en', 'es'], ['es', 'en']].forEach(([l, o]) => { quiet(); at(6, 4); [l, o].forEach(k => { lang = k; docOpen('cbdoc'); byText(crewBuild('red').name[k]).click(); byText(CREWSAY[k].build).click(); });
    const lines = () => (el.classList.contains('on') ? [el.textContent] : []).concat(toastQ.map(q => q[0])).filter(q => [l, o].some(k => q.indexOf(CREWSAY[k].wait) >= 0)), n1 = lines().length; at(4, 7); crewBeat();
    if (n1 !== 2 || !crewStands(L)) say('a build that has to wait, chosen in ' + l + ' and again in ' + o + ', was said ' + n1 + ' time(s), or did not go up'); if (lines().length) say('the language changed from ' + l + ' to ' + o + ' while a build waited, and once it stands the screen still says it waits: ' + J(lines())); crewClear(ID); });
  /* 14, the flat cameras: every square it shuts is marked and none beside it is, and he says where it shows */
  const shot = () => { draw(); const T2 = ctx.getTransform(), d = ctx.getImageData(0, 0, cv.width, cv.height).data; return (X, Y) => { const p = T2.transformPoint(new DOMPoint(X, Y)), i = (Math.round(p.y) * cv.width + Math.round(p.x)) * 4; return d[i] + ',' + d[i + 1] + ',' + d[i + 2]; }; };
  lang = 'en'; quiet(); ['top', 'front', 'iso'].filter(c2 => CAMS.includes(c2)).forEach(c2 => { at(4, 7); camSet(c2); const a = shot(); crewPick(ID, 'red'); const b = shot(); crewClear(ID); const z = shot(), off = { top: 0, front: 0, iso: 0 };
    for (let y = 3; y < 7; y++) for (let x = 4; x < 9; x++) { const mid = c2 === 'iso' ? [(x - y) * ISW / 2 + isoOg[0], (x + y) * ISH / 2 + isoOg[1]] : [x * TS - camXg + TS / 2, y * TS - camYg + TS / 2], k2 = c2 === 'iso' ? 3 : 7, P5 = [[0, 0], [-k2, 0], [k2, 0], [0, -k2], [0, k2]].map(([u, v]) => [mid[0] + u, mid[1] + v]);
      const on = P5.filter(([u, v]) => a(u, v) !== b(u, v)).length, back = P5.filter(([u, v]) => a(u, v) !== z(u, v)).length, inside = x >= 5 && x < 8 && y >= 4 && y < 6; if (inside ? on < 4 : on) say('in the ' + c2 + ' camera the square (' + x + ',' + y + ')' + (inside ? ', which a build shuts, is not marked' : ', which is open, is marked') + ' (' + on + ' of 5)'); if (back) say('in the ' + c2 + ' camera the square (' + x + ',' + y + ') stays marked once the lot is cleared'); }
    ['en', 'es'].forEach(l => { lang = l; const S = CREWSAY[l], n2 = crewBuild('red').name[l]; heard.length = 0; docOpen('cbdoc'); if (body.textContent.indexOf(S.flat) < 0) say('in the ' + c2 + ' camera the page does not say where the build shows'); byText(n2).click(); byText(S.build).click(); if (heard.length !== 1 || heard[0].indexOf(S.hereFlat(n2)) < 0) say('in the ' + c2 + ' camera, in ' + l + ', building was to be said as ' + J(S.hereFlat(n2)) + ', and is ' + J(heard)); crewClear(ID); quiet(); }); lang = 'en'; });
  camSet('3d'); heard.length = 0; draw3d(); docOpen('cbdoc'); byText(crewBuild('red').name.en).click(); byText(CREWSAY.en.build).click(); if (heard.length !== 1 || heard[0].indexOf(CREWSAY.en.here(crewBuild('red').name.en)) < 0) say('in 3D, building is said as ' + J(heard)); crewClear(ID); quiet();
  /* 13 */
  const both = Object.keys(CREWSAY.en), es2 = Object.keys(CREWSAY.es); if (both.slice().sort().join() !== es2.slice().sort().join()) say('the lines are not the same in both languages: ' + both.filter(k => es2.indexOf(k) < 0).concat(es2.filter(k => both.indexOf(k) < 0)).join(', '));
  ['en', 'es'].forEach(l => both.forEach(k => { const v = CREWSAY[l][k], out = typeof v === 'function' ? v('Qq') : v; if (typeof v !== typeof CREWSAY.en[k] || typeof out !== 'string' || !out.trim() || /undefined/.test(out) || (typeof v === 'function' && out.indexOf('Qq') < 0)) say('the line ' + k + ' says ' + J(out) + ' in ' + l); }));
  lang = 'es'; { const o = crewWord('no-such-line'); if (o !== '') say('a line nobody wrote is said as ' + J(o)); } lang = l0;
  heard.concat(tickerLines).forEach(m2 => { if (/undefined/.test(m2)) say('he said ' + J(m2)); }); window.toast = t1; at(4, 7);
  /* 9, a new game */
  crewPick(ID, 'red'); crewRestore(); if (crewSt[ID] || sq() !== OPEN) say('a new game starts with a build standing');
  crewPick(ID, 'red'); m = up(); const tr = m[0] && m[0].geometry ? m[0].geometry.attributes.position.count / 3 : 0; crewClear(ID); up();
  window.__crewsaid = 'one mesh of ' + tr + ' triangles, ' + WAY.length + ' things in the way'; return R; }

async function browserHalf(H) { const { browser, file, boot } = H, F = await plainPage(H), said = [];
  let boots = ''; try { boots = read('engine/boot.js'); } catch (e) {}
  const open = async seed => { const pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), err = []; pp.on('pageerror', e => err.push(e.message));
    await pp.addInitScript(d => { window.__CREWST = d; }, street());
    await pp.route('**', r => { const u = r.request().url(); if (!u.startsWith('file://')) return r.abort();
      if (/engine\/boot\.js/.test(u)) return r.fulfill({ status: 200, contentType: 'text/javascript', body: PREFIX + boots }); return r.continue(); });
    await pp.goto('file://' + file); await boot(pp);
    if (seed) { await pp.evaluate(s => { localStorage.setItem(SK('1'), s); }, JSON.stringify(seed)); await pp.reload(); await boot(pp); } return { pp, err }; };
  const HATES = [['an id every object has', '{"__proto__":{"b":"red","s":2,"t":1}}'], ['a look every object has', '{"cb-lot":{"b":"constructor","s":2,"t":1}}'], ['a look of 33 letters', JSON.stringify({ 'cb-lot': { b: 'r'.repeat(33), s: 2, t: 1 } })],
    ['a lot of 41 letters', JSON.stringify({ ['l'.repeat(41)]: { b: 'red', s: 2, t: 1 } })], ['markup for a look', '{"cb-lot":{"b":"<img>","s":2,"t":1}}'], ['a stage of 7', '{"cb-lot":{"b":"red","s":7,"t":1}}'], ['a stage of a half', '{"cb-lot":{"b":"red","s":0.5,"t":1}}'], ['a list', '[{"b":"red","s":2,"t":1}]'], ['a word', '"red"'], ['no stage', '{"cb-lot":{"b":"red"}}']];
  { const { pp, err } = await open(); const r = await pp.evaluate(inPage, HATES).catch(async e => (await pp.evaluate(() => window.__crewR || []).catch(() => [])).concat('the street\'s page threw: ' + e.message.split('\n')[0])); r.forEach(m => F.push(m)); const s = await pp.evaluate(() => window.__crewsaid).catch(() => ''); if (s) said.push(s);
    /* 7, by walking: he chooses standing on the lot, steps off with a key, and the engine's own loop starts it */
    if (!r.length) { const p = await pp.evaluate(() => { world = 'cb'; px = fx = 5; py = fy = 5; moving = false; held = null; crewPick('cb-lot', 'red'); return [typeof crewStands(crewLot('cb-lot')), !!crewStands(crewLot('cb-lot'))]; });
      if (p[1]) F.push('with the player on the lot, choosing stood a build on him');
      await pp.keyboard.down('ArrowDown'); const went = await pp.waitForFunction(() => py >= 6 && !moving, null, { timeout: 5000 }).then(() => true, () => false); await pp.keyboard.up('ArrowDown');
      const ok = await pp.waitForFunction(() => !!crewStands(crewLot('cb-lot')), null, { timeout: 5000 }).then(() => true, () => false);
      if (!went) F.push('the player could not be walked off the lot with a key, so nothing was asked of the end of a step'); else if (!ok) F.push('the player walked off the lot and the build he chose never went up'); }
    if (err.length) F.push('the street\'s page threw: ' + err[0].split('\n')[0]); await pp.close(); }
  { const { pp, err } = await open({ n: 'Ana', c: '', w: 'cb', px: 6, py: 4, d: [], v: 2, hairV: 2, cb: { 'cb-lot': { b: 'blue', s: 2, t: 1 } } });
    const r = await pp.evaluate(() => { document.getElementById('continueBtn').click(); const s = typeof crewStands === 'function' && crewLot('cb-lot') ? crewStands(crewLot('cb-lot')) : null; return { world, px, py, b: s && s.b.id, solid: isSolid(6, 4) }; }).catch(e => ({ err: e.message.split('\n')[0] }));
    if (r.err) F.push('Continue threw: ' + r.err); else { if (r.world !== 'cb' || r.px !== 4 || r.py !== 5) F.push('a player saved where a build stands comes back at ' + r.world + ' (' + r.px + ',' + r.py + '), and the lot\'s step is cb (4,5)'); if (r.b !== 'blue' || !r.solid) F.push('Continue stands ' + JSON.stringify(r.b) + ', and he had chosen blue'); }
    if (err.length) F.push('the page that continues threw: ' + err[0].split('\n')[0]); await pp.close(); }
  if (!F.length) console.log('  COUNT-ONLY: a crew\'s builds, on a street of this check\'s own: ' + said.join('; '));
  return F; }
module.exports = browserHalf;
module.exports.nodeHalf = nodeHalf;

if (require.main === module) (async () => {
  const args = process.argv.slice(2), i = args.indexOf('--index'), F = nodeHalf();
  if (i >= 0) { const { chromium } = require('playwright-core');
    const C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
    let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {}
    if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
    if (!exe) F.push('no Chromium found (CHROMIUM_PATH)');
    else { const browser = await chromium.launch({ executablePath: exe }), file = path.resolve(ROOT, args[i + 1] || 'index.html');
      const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 30000 }); await p.waitForTimeout(400); };
      try { F.push(...await browserHalf({ browser, file, boot })); } catch (e) { F.push('the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')); }
      await browser.close(); } }
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with what a crew builds.' : 'OK — what a crew builds: ' + (i >= 0 ? 'the rules, and the street in a browser.' : 'the rules (no browser was asked; --index <shell> asks it).'));
  process.exitCode = F.length ? 1 : 0;
})();

/* PLANTED (2026-12-24, 112 faults, each alone in a copy outside the repository, run there as `node test/lib/crew-builds.js` for the
   rules (34) and with `--index index.html` for the rest (78); every one red, four of them only after this check was sharpened):
   · each of the twelve rules made to refuse nothing, and each clause on its own: the words of a build, of a stage, a stage's word,
     its passing parts, `retired`; two lots of one name, a build offered twice, none or thirteen offered; a tram's stop and its row;
     lots touching; a step not beside, at a corner, or where somebody stands; the builder walled in, somebody else walled in, a
     second lot asked as if the first were open; markup; half a square. Red under its own rule ("a step at the corner of its lot was
     to be refused once, under who, and was said: nothing").
   · somebody moved to make room. In the way: the player, a person stepping there, the star dog, the cat, the pigeon, the parrot, the motorbike, the ball, sticks
     and bowls, where a thrown one will land, a bowl half over it, a floor changed since: "with a dog's stick lying there on the lot,
     choosing answered true …; it waits". The end of a step not asked: "the build he chose never went up".
   · what is said: fifteen Spanish lines taken out one at a time, one left empty, one that forgets its name, a missing one said as
     "undefined"; the line that waits left up, the line behind it lost; a flat camera told he can see it, a page with no 3D too.
   · the save: said before it is said, said each time, a lot that is gone unsaid or forgotten, a look replaced by another; names every
     object has, 33 letters and nine lots let through; a player saved on the lot sent home; a new game keeping the build.
   · the flat cameras: no boards in each of the three, an empty lot marked, one square short, one over.
   · the builder on plain floor: his letter left under him as the game starts, or put back by a rewind; a rewind that cannot find his
     square; and everybody in the pack losing the letter for it.
   · the page: one build that asks to choose, "Build it" missing or offered over itself, a build no longer made cleared without a word
     or with the word under the button, "Clear" with nothing there, no picture, a blank one, a picture that leaves its target, its mesh
     or the camera behind, "You choose" starting a build.
   · clearing leaves a square shut; a rewind forgets the lot; the old mesh left in the scene; the old materials left on the time of
     day's list; the swap building the whole scene again; a build left off the list of what hides him; a pack with no lots loading
     the file, and reading `cb`.
   · FIRST GREEN, then sharpened: somebody moved to make room (the rewind a few lines on put him back before he was looked at; now
     asked before it), the passing parts of a stage left standing (they were lower than the roof; now they are higher), a lot at half
     a square (its own parts reached out of it first; now it is three and a half wide), and a line in the engine that stopped the last
     game's news in a new one, which nothing could tell from the line after it: it was taken out.
   PLANTED AGAIN (2026-12-24, after a second reader), ten more for the rules, each the clause taken out alone in a copy, all red: a step on a
     wall, a step of three numbers, a builder with no name in the pack, a lot left with no sound build, a builder who walks about not
     counted as in the way, a line ten deep, a list with a gap, a stage that is a word, builds a class made, a build with nothing that
     stays. Four refusals (not plain data, a word in a list, worked out when read, outside the world) can each be taken out unseen,
     because the next line refuses the same thing under the same rule.
   And red on the engine as it was before: the line that a build is no longer made under the picture of the new one, and beside another look with
     no word of which it meant; and, the language changed while a build waited, "once it stands the screen still says it waits". */
