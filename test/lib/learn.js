'use strict';
/* LEARNING, TURNED ON BY THE PLAYER — the check (engine/learn.js, and the one gate engine/engine.js asks; mq-v405).

   Run alone: `node test/lib/learn.js` asks the rules, in plain node; `--index <shell>` asks the browser half too. The browser half
   is also called from test/engine.smoke.js, in the part `rest`. Every lesson, room and person here is this check's own.

   IN PLAIN NODE. The rules are cut out of engine/learn.js between its two marks:
   a. A SOUND TABLE PASSES, whole, before anything bad is asked, and comes back as it was written, frozen all the way down.
   b. EVERY RULE, ON ITS OWN PLANTS: each bad lesson is refused under its own rule, once, and alone: the others stay, and its pages
      are named among those that stay shut.
   c. NOTHING IN THE TABLE IS EVER RUN: a function, a getter, a class's object, each refused unrun.
   d. A TABLE THAT CANNOT BE READ AT ALL leaves no lesson, and still names every page it can, to be shut.
   e. THE FILE HAS NO CLOCK OF ITS OWN, NO WIRE AND NO MARKUP in it, and is written by engine/boot.js for a pack that declares LEARN alone.

   PLANTED: see the foot of this file. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { STAND, VOICES } = require('./lines.js'), { LINESOF, TOASTER, ROOM: MROOM, FOLK } = require('./moments.js');
const J = JSON.stringify, words = (en, es) => ({ en, es });

/* ── A VILLAGE THAT TEACHES: three lessons in two of its three areas, one of them with a second page and two that help before it ── */
const LEARNOF = () => ({ v: 1,
  areas: { living: words('Everyday living', 'Vida diaria'), about: words('Getting about', 'Moverse'), health: words('Health', 'Salud') },
  places: words('Practise in the village', 'Practicar en la aldea'), school: { order: ['first-loaf', 'sore-throat'] },
  list: [
    { id: 'first-loaf', area: 'living', at: { world: 'lebakery', who: 'leana' }, minutes: 4, name: words('The first loaf', 'El primer pan'), place: words('The bakery', 'La panadería'), teaches: words('ask for bread, please', 'pedir pan, por favor'), marks: [{ world: 'lelane', x: 4, y: 1 }] },
    { id: 'sore-throat', opens: 'throat-page', pages: ['throat-two'], area: 'health', at: { world: 'leclinic', who: 'leluz' }, minutes: 6, name: words('A sore throat', 'Dolor de garganta'), place: words('The clinic', 'La clínica'), teaches: words('say where it hurts', 'decir dónde duele'), marks: [{ world: 'lelane', x: 10, y: 1 }, { world: 'leclinic', x: 3, y: 3 }], first: ['first-loaf', 'good-morning'] },
    { id: 'good-morning', area: 'living', at: { world: 'lelane', who: 'lebeto' }, minutes: 3, name: words('Good morning', 'Buenos días'), place: words('The lane', 'La calle'), teaches: words('greet a neighbour', 'saludar a un vecino') }] });

/* ── the rules, in plain node ── */
const PAGES = ['first-loaf', 'throat-page', 'throat-two', 'good-morning', 'spare', 'spare-two'].concat(Array.from({ length: 70 }, (_, i) => 'p' + i));
const LAND = () => ({ worlds: { lelane: { W: 14, H: 6 }, lebakery: { W: 8, H: 6 }, leclinic: { W: 8, H: 6 } }, page: p => PAGES.includes(p), stands: (w, who) => ({ lelane: ['lebeto'], lebakery: ['leana'], leclinic: ['leluz'] })[w].includes(who),
  open: (w, x, y) => x > 0 && y > 0 && !(w === 'lelane' && x === 4 && y === 0) });
function nodeHalf() { const F = []; let src; try { src = read('engine/learn.js'); } catch (e) { return ['engine/learn.js is not there, so nothing about learning was asked']; }
  const a = src.indexOf('learn-rules:begin'), b = src.indexOf('/* ---- learn-rules:end'); if (a < 0 || b < a) return ['engine/learn.js does not mark where its rules begin and end, so they cannot be asked'];
  let R; try { R = vm.runInNewContext('/* ' + src.slice(a, b) + '\n;({lrFaults,LRRULES,LRMAX})', { Object, Array, Number, String, Reflect, JSON, Set, Map }); } catch (e) { return ['the rules cannot run on their own: ' + e.message]; }
  const said = r => r.said.map(s => s.rule + ': ' + s.msg).join(' | '), ids = r => r.list.map(l => l.id).join();
  /* a · the sound one, first */
  const g0 = R.lrFaults(LEARNOF(), LAND()); if (g0.said.length || J(g0.list) !== J(LEARNOF().list) || J(g0.areas) !== J(LEARNOF().areas) || J(g0.places) !== J(LEARNOF().places) || J(g0.order) !== J(LEARNOF().school.order) || g0.shut.length) F.push('a sound table is not taken whole: ' + (said(g0) || J(g0).slice(0, 300)));
  const loose = (o, at) => { if (o && typeof o === 'object') { if (!Object.isFrozen(o)) F.push('what the rules hand back can be changed afterwards, at ' + at); Object.keys(o).forEach(k => loose(o[k], at + '.' + k)); } }; g0.list.forEach(l => loose(l, l.id));
  let ran = 0; const run = () => { ran++; }, L = (g, i) => g.list[i || 0], getter = (o, k) => { const v = o[k]; Object.defineProperty(o, k, { enumerable: true, configurable: true, get() { ran++; return v; } }); }, long = n => 'word '.repeat(Math.ceil(n / 5)).slice(0, n - 1) + 'x';
  const spare = o => { const l = Object.assign(LEARNOF().list[0], { id: 'spare' }, o); delete l.marks; return l; };
  /* [rule, what it is, plant, what stays]: the lesson whose number is given is the only one gone (nothing: the first), 'none' all go, 'all' none goes */
  const P = [
    ['kind', 'a function where words should be', g => { L(g).teaches.en = run; }], ['kind', 'a getter for its name', g => getter(L(g), 'name')], ['kind', 'a getter for its id', g => getter(L(g, 2), 'id'), 2], ['kind', 'a lesson made by a class', g => { class Lesson { constructor(o) { Object.assign(this, o); } } g.list[0] = new Lesson(L(g)); }], ['kind', 'words that are a String object', g => { L(g).name.en = new String('x'); }],
    ['kind', 'a key that is a symbol', g => { L(g)[Symbol('x')] = 'x'; }], ['kind', 'a hidden key', g => { Object.defineProperty(L(g), 'html', { value: 'x', enumerable: false }); }], ['kind', 'a key named __proto__', g => { Object.defineProperty(L(g), '__proto__', { value: {}, enumerable: true }); }], ['kind', 'a lesson that is a word', g => { g.list[2] = 'good-morning'; }, 2],
    ['kind', 'a lesson that throws when it is looked at', g => { g.list[2] = new Proxy({}, { ownKeys() { throw new Error('no'); }, getOwnPropertyDescriptor() { throw new Error('no'); } }); }, 2], ['kind', 'true for a word', g => { L(g).pages = [true]; }], ['kind', 'pages that are not a list', g => { L(g).pages = 'spare'; }], ['kind', 'marks with a hole', g => { L(g).marks = [, { world: 'lelane', x: 4, y: 1 }]; }], ['kind', 'words nine lists deep', g => { L(g).first = [[[[[[['x']]]]]]]; }], ['kind', 'a lesson with 3000 pages', g => { L(g).pages = Array(3000).fill('spare'); }],
    ['kind', 'half a minute', g => { L(g).minutes = 4.5; }], ['kind', 'half a square', g => { L(g).marks[0].x = 4.5; }],
    ['kind', 'another format', g => { g.v = 2; }, 'none'], ['kind', 'lessons that are not a list', g => { g.list = {}; }, 'none'], ['kind', 'lessons behind a getter', g => getter(g, 'list'), 'none'], ['kind', 'areas that are a word', g => { g.areas = 'living'; }, 'none'], ['kind', 'a second way that is a function', g => { g.places = run; }, 'all'], ['kind', 'a school that is a word', g => { g.school = 'x'; }, 'all'],
    ['key', 'a lesson that says it is locked', g => { L(g).locked = 1; }], ['key', 'a third language', g => { L(g).name.fr = 'x'; }], ['key', 'a mark with a key of its own', g => { L(g).marks[0].z = 1; }], ['key', 'an `at` with a key of its own', g => { L(g).at.x = 1; }], ['key', 'a table with a key of its own', g => { g.onload = 'x'; }, 'all'], ['key', 'a school with a key of its own', g => { g.school.need = 1; }, 'all'],
    ['id', 'an id with a capital', g => { L(g, 2).id = 'Good'; g.list[1].first = []; L(g, 2).opens = 'good-morning'; }, 2], ['id', 'an id named as every object is', g => { L(g, 2).id = 'constructor'; g.list[1].first = []; L(g, 2).opens = 'good-morning'; }, 2], ['id', 'an id of 41 letters', g => { L(g, 2).id = 'a'.repeat(41); g.list[1].first = []; L(g, 2).opens = 'good-morning'; }, 2], ['id', 'an id used twice', g => { g.list.push(spare({ id: 'good-morning', opens: 'spare' })); }, 'all'], ['id', 'an area named with a space', g => { g.areas['the rest'] = words('x', 'x'); }, 'all'],
    ['page', 'a page nobody wrote', g => { L(g).opens = 'ghost'; }], ['page', 'a second page nobody wrote', g => { L(g).pages = ['ghost']; }], ['page', 'a page of its own named twice', g => { L(g).pages = ['spare', 'spare']; }], ['page', 'another lesson\'s page', g => { g.list.push(spare({ opens: 'throat-two' })); }, 'all'], ['page', 'a page named as every object has', g => { L(g).opens = 'toString'; }],
    ['area', 'an area the table does not have', g => { L(g).area = 'cooking'; }], ['area', 'no area', g => { delete L(g).area; }], ['area', 'an area named as every object has', g => { L(g).area = 'toString'; }],
    ['at', 'a room this game does not lay', g => { L(g).at.world = 'moon'; }], ['at', 'somebody who is in another room', g => { L(g).at.who = 'leluz'; }], ['at', 'nobody', g => { delete L(g).at.who; }], ['at', 'a room named as every object has', g => { L(g).at.world = 'toString'; }], ['at', 'somebody who does not keep the school', g => { g.school.at = { world: 'lelane', who: 'ghost' }; }, 'all'],
    ['minutes', 'no minutes', g => { delete L(g).minutes; }], ['minutes', 'none at all', g => { L(g).minutes = 0; }], ['minutes', '61 minutes', g => { L(g).minutes = 61; }], ['minutes', 'minutes in words', g => { L(g).minutes = '4'; }],
    ['text', 'markup in a name', g => { L(g).name.en = '<b>Loaf</b>'; }], ['text', 'markup in what it teaches', g => { L(g).teaches.es = '<img src=x onerror=alert(1)>'; }], ['text', 'an unseen letter', g => { L(g).place.en = 'The b\u200bakery'; }], ['text', 'a letter that turns text round', g => { L(g).place.es = 'La \u202epan'; }], ['text', 'no name in Spanish', g => { delete L(g).name.es; }], ['text', 'a blank place', g => { L(g).place.en = ' '; }],
    ['text', 'a name of 41 letters', g => { L(g).name.en = long(41); }], ['text', 'a place of 41 letters', g => { L(g).place.en = long(41); }], ['text', '91 letters taught', g => { L(g).teaches.en = long(91); }], ['text', 'a word of 29 letters', g => { L(g).teaches.en = 'b'.repeat(29); }], ['text', 'a second way with markup', g => { g.places.en = '<i>x</i>'; }, 'all'], ['text', 'an area with no Spanish, and nobody in it', g => { delete g.areas.about.es; }, 'all'],
    ['square', 'a mark in a wall', g => { L(g).marks[0].y = 0; L(g).marks[0].x = 7; }], ['square', 'a mark on a doorway', g => { L(g).marks[0].y = 0; }], ['square', 'a mark outside the room', g => { L(g).marks[0].x = 14; }], ['square', 'a mark in no room', g => { L(g).marks[0].world = 'moon'; }], ['square', 'a mark with no row', g => { delete L(g).marks[0].y; }], ['square', 'a mark twice', g => { L(g).marks.push({ world: 'lelane', x: 4, y: 1 }); }],
    ['first', 'a lesson that asks for itself', g => { L(g).first = ['first-loaf']; }], ['first', 'a lesson that asks for nobody\'s', g => { L(g).first = ['ghost']; }], ['first', 'one asked for twice', g => { L(g, 1).first = ['first-loaf', 'first-loaf']; }, 1],
    ['order', 'a school that takes nobody\'s lesson', g => { g.school.order.push('ghost'); }, 'all'], ['order', 'a school that takes one twice', g => { g.school.order.push('first-loaf'); }, 'all'], ['order', 'a school that takes a function', g => { g.school.order = ['first-loaf', 'sore-throat', 7]; }, 'all'],
    ['count', '13 more pages', g => { L(g).pages = PAGES.slice(6, 19); }], ['count', 'four marks', g => { L(g).marks = [1, 2, 3, 4].map(x => ({ world: 'lelane', x, y: 2 })); }], ['count', 'five that help first', g => { L(g).first = Array(5).fill('good-morning'); }], ['count', 'nine areas', g => { for (let i = 0; i < 6; i++) g.areas['a' + i] = words('x', 'x'); }, 'all'], ['count', '61 lessons', g => { for (let i = 0; i < 58; i++) g.list.push(spare({ id: 'p' + i })); }, 60] ];
  const rules = ['kind', 'key', 'id', 'page', 'area', 'at', 'minutes', 'text', 'square', 'first', 'order', 'count']; rules.filter(r => !P.some(p => p[0] === r)).forEach(r => F.push('no plant asks the rule ' + r)); if (J(R.LRRULES) !== J(rules)) F.push('the engine\'s rules are ' + J(R.LRRULES) + ', and this check plants ' + J(rules));
  const all = ['first-loaf', 'sore-throat', 'good-morning'], own = [['first-loaf'], ['throat-page', 'throat-two'], ['good-morning']];
  P.forEach(([rule, what, plant, stays]) => { const g = LEARNOF(); plant(g); let r; try { r = R.lrFaults(g, LAND()); } catch (e) { F.push(what + ' made the rules throw: ' + e.message); return; }
    if (r.said.length !== 1 || r.said[0].rule !== rule) F.push(what + ' was to be refused once, under ' + rule + ', and was said: ' + (said(r) || 'nothing'));
    if (stays === 60) { if (r.list.length !== 60 || !r.shut.includes('p57')) F.push(what + ' left ' + r.list.length + ' and shut ' + J(r.shut)); return; }
    const gone = stays === 'all' ? [] : stays === 'none' ? [0, 1, 2] : [stays || 0], want = all.filter((_, i) => !gone.includes(i)).join(); if (ids(r) !== want) F.push(what + ' left the lessons ' + J(ids(r)) + ', and ' + J(want) + ' were to stay');
    r.list.forEach(l => (l.first || []).forEach(f => { if (!r.list.some(k => k.id === f)) F.push(what + ': ' + l.id + ' is still said to be helped by ' + f + ', which is refused'); })); r.order.forEach(f => { if (!r.list.some(k => k.id === f)) F.push(what + ': the school still takes ' + f + ', which is refused'); });
    /* shut whatever can still be named: not a page a getter or a class hides, and never one a sound lesson has */
    const blind = /getter for its id|that is a word|that throws|behind a getter|lessons that are not a list/.test(what), odd = /^a page (nobody wrote|named as every)/.test(what); if (!blind && !odd) gone.forEach(i => own[i].forEach(p => { if (!r.shut.includes(p)) F.push(what + ': its page ' + p + ' is not named to stay shut'); }));
    r.shut.forEach(p => { if (r.list.some(l => [l.opens || l.id].concat(l.pages || []).includes(p))) F.push(what + ': ' + p + ' is shut, and it is a sound lesson\'s'); }); });
  /* two that each ask for the other first: both go, each said once, and the third stays */
  { const g = LEARNOF(); L(g).first = ['sore-throat']; const r = R.lrFaults(g, LAND()); if (ids(r) !== 'good-morning' || said(r).split(' | ').filter(s => /^first: .*goes round/.test(s)).length !== 1 && r.said.length !== 2) F.push('two that ask for each other first left ' + J(ids(r)) + ', saying ' + said(r)); if (!['first-loaf', 'throat-page', 'throat-two'].every(p => r.shut.includes(p))) F.push('two that ask for each other first leave a page open: ' + J(r.shut)); }
  /* what is let through at the very edge */
  [['90 letters taught', g => { L(g).teaches.en = long(90); }], ['60 minutes', g => { L(g).minutes = 60; }], ['12 more pages', g => { L(g).pages = PAGES.slice(6, 18); }], ['no name for the second way', g => { delete g.places; }], ['no school', g => { delete g.school; }], ['a school with somebody to keep it', g => { g.school.at = { world: 'lelane', who: 'lebeto' }; }], ['no marks, and nothing first', g => { g.list.forEach(l => { delete l.marks; delete l.first; }); }]].forEach(([what, f]) => { const g = LEARNOF(); f(g); const r = R.lrFaults(g, LAND()); if (r.said.length || r.list.length !== 3) F.push(what + ' was refused: ' + said(r)); });
  /* d · a table that cannot be read at all */
  [undefined, null, 7, 'x', [], run].forEach(d => { let r; try { r = R.lrFaults(d, LAND()); } catch (e) { F.push('a pack that hands ' + String(d) + ' makes the rules throw'); return; } if (r.list.length || r.said.length !== 1) F.push('a pack that hands ' + String(d) + ' is not refused once, out loud'); });
  { const g = LEARNOF(); g.list = Array(40).fill(7); const r = R.lrFaults(g, LAND()), last = r.said[r.said.length - 1]; if (r.said.length !== 21 || !/\b20 more\b/.test(last.msg)) F.push('40 refusals were to be said as the first 20 and a count of the rest, and were said as ' + r.said.length + ': ' + last.msg); }
  if (ran) F.push('something written in a table was run, ' + ran + ' time(s)');
  /* e · said of the files as they stand, their comments aside */
  const bare = src.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/"http:\/\/www\.w3\.org\/2000\/svg"/, '""'), no = bare.match(/\b(setInterval|requestAnimationFrame|Date|sessionStorage|indexedDB|cookie|fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource|Image|innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|eval|Function|import|write|writeln|src|href|https?)\b/g); if (no) F.push('engine/learn.js uses ' + [...new Set(no)].join(', ') + ', and it is to have no wire and no markup');
  const wrote = read('engine/boot.js').split('\n').filter(l => /engine\/learn\.js/.test(l)); if (wrote.length !== 1 || !/^\s*if\(typeof LEARN!=="undefined"\)w\("engine\/learn\.js"\);/.test(wrote[0])) F.push('engine/boot.js does not write engine/learn.js once, for a pack that declares LEARN alone: ' + J(wrote));
  if (!F.length) console.log('  COUNT-ONLY: learning, the rules: a sound table passes, and ' + P.length + ' bad ones are each refused under their own rule of ' + rules.length);
  return F; }

/* ── the browser half ── */
/* the village: a lane with three doors, a bakery with the moment of test/lib/moments.js in it, a clinic; and one road on the plan */
const LANE = ['####E#####C###', '#............#', '#..b......r..#', '#............#', '#............#', '##############'];
const BAKERY = MROOM.map((r, y) => y === 2 ? '#j......n#' : y === 10 ? '##E#######' : r), CLINIC = ['########', '#...v..#', '#......#', '#.w....#', '#......#', '###E####'];
const VILLAGE = () => { const t = TOASTER(); t.world = 'lebakery'; const g = LEARNOF(); g.list[1].teaches = words('say where it hurts &amp; &lt;b&gt;why&lt;/b&gt;', 'decir dónde duele &amp; &lt;b&gt;por qué&lt;/b&gt;');
  return { learn: g, lines: LINESOF(), moments: [t], rooms: { lelane: LANE, lebakery: BAKERY, leclinic: CLINIC }, plan: 'lelane', name: { lelane: words('The lane', 'La calle'), lebakery: words('The bakery', 'La panadería'), leclinic: words('The clinic', 'La clínica') },
    doors: { lelane: { E: { to: 'lebakery', x: 2, y: 9, dir: 'up' }, C: { to: 'leclinic', x: 3, y: 4, dir: 'up' } }, lebakery: { E: { to: 'lelane', x: 4, y: 1, dir: 'down' } }, leclinic: { E: { to: 'lelane', x: 10, y: 1, dir: 'down' } } },
    folk: { lelane: { b: ['lebeto', 'Beto', 'Beto', 'good-morning'], r: ['lerosa', 'Rosa', 'Rosa', 'leorder'] }, lebakery: Object.assign({ n: ['leana', 'Ana', 'Ana', 'first-loaf'] }, FOLK), leclinic: { v: ['leluz', 'Luz', 'Luz', 'throat-page'], w: ['lepaco', 'Paco', 'Paco'] } },
    reads: [{ world: 'lelane', x: 7, y: 3, doc: 'good-morning' }, { world: 'lelane', x: 12, y: 4, doc: 'leorder' }] }; };
/* another world altogether: one house on an island the plan does not draw, one lesson, no school, no name for the second way, and one bad lesson */
const ISLAND = () => ({ learn: { v: 1, areas: { sea: words('The sea', 'El mar') }, list: [{ id: 'tie-a-knot', area: 'sea', at: { world: 'lehut', who: 'letono' }, minutes: 2, name: words('Tie a knot', 'Hacer un nudo'), place: words('The boat house', 'La casa del bote'), teaches: words('ask how it is tied', 'preguntar cómo se ata') }, { id: 'lost', area: 'sea', at: { world: 'lehut', who: 'nobody' }, minutes: 2, name: words('Lost', 'Perdido'), place: words('Nowhere', 'En ninguna parte'), teaches: words('x', 'x') }] },
  rooms: { lehut: ['#######', '#..t..#', '#.....#', '#######'] }, name: { lehut: words('The hut', 'La cabaña') }, doors: { lehut: {} }, folk: { lehut: { t: ['letono', 'Toño', 'Toño', 'tie-a-knot'] } }, reads: [{ world: 'lehut', x: 1, y: 2, doc: 'lost' }] });
/* engine/boot.js is handed to the page with these lines before it: after the pack's content, before the engine */
const PREFIX = `;(function(S){if(!S)return;
if(typeof DOCS==="undefined")window.DOCS={};var P=function(en,es,b){return {title:{en:en,es:es},build:b};},T=function(t){return function(){return [{p:t}];};};
if(S.moments){if(typeof LINES==="undefined")window.LINES={v:1,sets:[],lines:[]};LINES.sets.splice(0,LINES.sets.length);LINES.lines.splice.apply(LINES.lines,[0,LINES.lines.length].concat(S.lines.lines));window.MOMENTS={v:1,list:S.moments};
DOCS["first-loaf"]=P("The first loaf","El primer pan",function(){return momentDoc("toaster");});DOCS["first-loaf"].beside=true;}
DOCS["throat-page"]=P("A sore throat","Dolor de garganta",function(){return [{p:"Throat, page one."},{docs:["throat-two"]}];});DOCS["throat-two"]=P("The second page","La segunda página",T("Throat, page two."));
DOCS["good-morning"]=P("Good morning","Buenos días",T("Good morning, page."));DOCS["tie-a-knot"]=P("Tie a knot","Hacer un nudo",T("A knot."));DOCS.lost=P("Lost","Perdido",T("Nobody reads this."));
DOCS.leorder=P("Order book","Libro de pedidos",function(){return [{h:"Orders"},{p:"Twelve rolls."},{learn:"good-morning",p:"How to say good morning."},{learn:"ghost",p:"A part of nothing."},{docs:["good-morning","leplain"]}];});DOCS.leplain=P("Prices","Precios",T("Prices."));
Object.keys(S.rooms).forEach(function(w){WORLD_DEFS[w]=S.rooms[w];PORTALS[w]=S.doors[w];WNPC[w]={};["en","es"].forEach(function(l){if(UI[l]&&UI[l].locs)UI[l].locs[w]=S.name[w][l];});
Object.keys(S.folk[w]).forEach(function(k){var f=S.folk[w][k];WNPC[w][k]={npc:f[0],q:[],chat:1,still:true,floor:true};if(f[3])WNPC[w][k].doc=f[3];NPCN.en[f[0]]=f[1];NPCN.es[f[0]]=f[2];if(typeof NPCLOOK!=="undefined")NPCLOOK[f[0]]=NPCLOOK[Object.keys(NPCLOOK)[0]];
["en","es"].forEach(function(l){if(UI[l]){UI[l].chat=UI[l].chat||{};UI[l].chat[f[0]]=["Just "+f[1]+"."].concat(f[0]==="lebeto"?[{learn:"good-morning",t:"Learn with me."}]:[]);}});});});
if(typeof READS==="undefined")window.READS=[];READS.push.apply(READS,S.reads);
if(S.plan){if(typeof TOWNPLAN==="undefined")window.TOWNPLAN=[{world:PLACES.street,ox:0,oy:0}];TOWNPLAN.push({world:S.plan,ox:0,oy:60});}
if(S.bike)window.BIKEAT=S.bike;
if(S.learn)window.LEARN=S.learn;
})(window.__LRST);
`;
async function open(H, o) { const { browser, file, boot } = H, pp = await browser.newPage({ viewport: { width: o.w || 1280, height: o.h || 720 } }), err = [], asked = [], said = [];
  pp.on('pageerror', e => err.push(e.message.split('\n')[0])); pp.on('console', m => said.push(m.text().slice(0, 200)));
  if (o.voices) await pp.addInitScript(STAND, { vs: o.voices, old: false });
  await pp.addInitScript(([d, kept, lg]) => { window.__LRST = d; try { if (kept !== null && !sessionStorage.getItem('lrseen')) { sessionStorage.setItem('lrseen', '1'); window.__kept = kept; } } catch (e) {} window.__lg = lg; }, [o.world || null, o.kept === undefined ? null : o.kept, o.lang || null]);
  await pp.route('**', r => { const u = r.request().url(); asked.push(u); if (!u.startsWith('file://')) return r.abort(); if (o.lose && u.indexOf(o.lose) >= 0) return r.abort();
    if (o.world && /engine\/boot\.js/.test(u)) return r.fulfill({ status: 200, contentType: 'text/javascript', body: PREFIX + (o.run || '') + 'if(window.__kept!==undefined)localStorage.setItem(((typeof STOREPFX==="string"&&STOREPFX)||"mq")+"learn",window.__kept);\n' + read('engine/boot.js') });
    if (o.world && /\/content\/(?:[\w-]+\/)?[\w.-]+\.js$/.test(u.split(/[?#]/)[0])) { let b = null; try { b = fs.readFileSync(decodeURIComponent(new URL(u).pathname), 'utf8'); } catch (e) { return r.continue(); }
      const c = b.replace(/^const (MOMENTS|LEARN|BIKEAT)=/m, 'const PACK$1='); if (c !== b) return r.fulfill({ status: 200, contentType: 'text/javascript', body: c }); }
    return r.continue(); });
  await pp.goto('file://' + file); await boot(pp); if (!await pp.evaluate(() => typeof sizeCanvas === 'function')) throw new Error('the page did not come up: ' + err.join(' | '));
  const at = o.at || (o.world ? { village: ['lelane', 7, 4], island: ['lehut', 3, 2] }[o.world.plan ? 'village' : 'island'] : null);
  await pp.evaluate(([at, lg]) => { ['intro', 'creator', 'card'].forEach(i => { document.getElementById(i).hidden = true; }); document.getElementById('hud').hidden = false; document.getElementById('world').hidden = false; document.querySelectorAll('.settings').forEach(p => { p.hidden = true; }); if (at) { world = at[0]; px = fx = at[1]; py = fy = at[2]; }
    if (lg) { lang = lg; applyLang(); } sizeCanvas(); hud(); setWorldTag(); checkTalk(); }, [at, o.lang || null]);
  return { pp, err, asked, said }; }
const clean = (F, what, { err, asked, said }, warns) => { err.forEach(e => F.push(what + ' the page threw: ' + e)); const out = asked.filter(u => !/^(file|data|blob):/.test(u)); if (out.length) F.push(what + ' something was asked of ' + out[0]);
  const W = said.filter(s => /learn/i.test(s) && !/^\[/.test(s)); if (W.length !== (warns || 0)) F.push(what + ' the log says of learning ' + W.length + ' thing(s) and not ' + (warns || 0) + ': ' + W.join(' | ')); if (said.some(s => /Content Security|Refused to/i.test(s))) F.push(what + ' the page\'s own rules refused something'); };
const TURN = on => learnSet(on);
const shown = () => !document.getElementById('reader').hidden ? document.getElementById('docTitle').textContent : null;

/* 1 to 6 and a half · the gate: what shows of a lesson with learning off, and on */
async function gateHalf(H) { const F = [], say = m => F.push(m), world = VILLAGE();
  /* what of a lesson can be seen or opened anywhere, asked of the page itself */
  const SEE = () => { const R = [], sh = () => !document.getElementById('reader').hidden, shut = () => { if (sh()) document.getElementById('docClose').click(); }, L = ['first-loaf', 'throat-page', 'throat-two', 'good-morning'];
    L.forEach(k => { docOpen(k); if (sh()) R.push('opened ' + k); shut(); docOpen(DOCS[k]); if (sh()) R.push('handed ' + k); shut(); if (docSections(k)) R.push('sections ' + k); if (docMarkdown(k)) R.push('copied ' + k); });
    const at = (w, x, y) => { world = w; px = fx = x; py = fy = y; held = null; moving = false; setWorldTag(); checkTalk(); checkRead(); };
    [['lelane', 3, 3, 'lebeto'], ['lebakery', 8, 3, 'leana'], ['leclinic', 4, 2, 'leluz']].forEach(([w, x, y, who]) => { at(w, x, y); const n = WORLDS[w].npcs.find(q => q.npc === who), tb = document.getElementById('talk'); if (hasSay(n)) R.push('a mark over ' + who); if (markOf(n) === 'read') R.push('on the plan ' + who); if (svcKind(who, n) === 'doc') R.push('served by ' + who); if (/“/.test(tb.textContent)) R.push('named by ' + who);
      if (tb.hidden) R.push('NOBODY to talk to at ' + who); const real = DICE.roll; DICE.roll = () => 0; tb.click(); DICE.roll = real; if (sh()) R.push('talked open ' + who); shut(); const L2 = (typeof learnRows === 'function' ? learnRows : a => a)((T().chat || {})[who] || []); if (L2.some(l => l.t === 'Learn with me.')) R.push('a line of ' + who); if (!L2.some(l => /^Just /.test(l))) R.push('NO line of his own ' + who); });
    at('lelane', 7, 4); const rd = document.getElementById('read'); if (!rd.hidden) R.push('a paper'); if (readMarks().some(r => r.doc === 'good-morning')) R.push('a paper\'s mark'); if (/❗/.test(document.getElementById('worldTag').textContent) !== true) R.push('NO mark on the tag for Rosa');
    at('lelane', 12, 3); if (rd.hidden || !/Order|Libro/.test(rd.textContent)) R.push('NO paper of the shop\'s own');
    at('lelane', 10, 3); if (!hasSay(WORLDS.lelane.npcs.find(q => q.npc === 'lerosa'))) R.push('NO mark over Rosa'); document.getElementById('talk').click(); const t = document.getElementById('docBody').textContent; if (!sh() || !/Twelve rolls/.test(t) || !/Prices|Precios/.test(t)) R.push('NO page of Rosa\'s own'); if (/How to say/.test(t)) R.push('a part of Rosa\'s page'); if (/A part of nothing/.test(t)) R.push('a part of nobody\'s lesson'); if ([...document.querySelectorAll('#docBody button')].some(b => /Good morning|Buenos/.test(b.textContent))) R.push('a row of Rosa\'s page'); if (/How to say|Good morning/.test(docMarkdown('leorder'))) R.push('copied in Rosa\'s page'); shut();
    return R.sort(); };
  const ALL = L => ['first-loaf', 'throat-page', 'throat-two', 'good-morning'].flatMap(k => ['opened ', 'handed ', 'sections ', 'copied '].map(w => w + k)).concat(...['lebeto', 'leana', 'leluz'].map(w => ['a mark over ', 'served by ', 'named by ', 'talked open '].map(a => a + w).concat(L.mark ? ['on the plan ' + w] : [])), ['a line of lebeto', 'a paper', 'a paper\'s mark', 'a part of Rosa\'s page', 'a row of Rosa\'s page', 'copied in Rosa\'s page']).sort();
  const p = await open(H, { world, voices: VOICES }), { pp } = p, put = (f, a) => pp.evaluate(f, a);
  const off0 = await put(SEE); if (off0.length) say('a new player starts with learning off, and of the lessons there is: ' + off0.join(', '));
  if (await put(() => LR.on || localStorage.getItem(SK('learn')) !== null)) say('a new player does not start with learning off and nothing kept');
  await put(TURN, true); const on0 = await put(SEE), marks = await put(() => markKinds().includes('read')), want = ALL({ mark: marks }); const miss = want.filter(w => !on0.includes(w)), more = on0.filter(w => !want.includes(w)); if (miss.length || more.length) say('with learning on there is not: ' + miss.join(', ') + '; and there is too: ' + more.join(', '));
  if (await put(() => localStorage.getItem(SK('learn'))) !== '1') say('learning on is not kept on the device as the one letter 1');
  /* 7 · nothing that leaves the device says it is on */
  const OUT = () => { save(); const all = Object.keys(localStorage).filter(k => k !== SK('learn') && k !== SK('log')).sort().map(k => k + '=' + localStorage.getItem(k)).join('\n'), out = [exportData(), decisionReport(), docMarkdown('leplain')].map(x => String(x).replace(/"exported":\s*"[^"]*"/, '').replace(/\d{1,2}:\d\d(:\d\d)?/g, '')); return { all: all.replace(/"\w*at":\d+/g, ''), pass: passURL(), out: out.join('\n') }; };
  const a = await put(OUT); await put(TURN, false); const b = await put(OUT); Object.keys(a).forEach(k => { let i = 0; while (a[k][i] && a[k][i] === b[k][i]) i++; if (a[k] !== b[k]) say('what is ' + ({ all: 'kept on the device', pass: 'in the pass', out: 'copied, reported or taken away' })[k] + ' says whether learning is on: …' + a[k].slice(Math.max(0, i - 60), i + 60)); }); if (a.pass.length < 40 || a.out.length < 200) say('there was no pass or report to read here');
  if (await put(() => localStorage.getItem(SK('learn'))) !== null) say('learning turned off is still kept as something');
  const off1 = await put(SEE); if (off1.length) say('learning turned off leaves of the lessons: ' + off1.join(', '));
  /* 6 · in the middle of a scene */
  const STAND0 = () => { world = 'lebakery'; px = fx = 5; py = fy = 6; setWorldTag(); checkTalk(); }, ROOMNOW = () => WORLDS.lebakery.npcs.map(n => [n.npc, n.x, n.y, n.fx, n.fy].join()).join(' ') + ' ' + momentShows('burned') + ' ' + [world, px, py].join();
  await put(TURN, true); await put(STAND0); const was = await put(ROOMNOW), CLOCK = () => MO.now ? MO.now.trail.join('>') + ' ' + moStep(MO.now.trail[MO.now.trail.length - 1]).clock : 'no scene', GO = to => { MO.now.trail.push(to); moTurn(); };
  await put(() => docOpen('first-loaf')); await put(GO, 'choose'); await put(GO, 'burned'); const mid = await put(CLOCK); if (!/burned 8:11$/.test(mid)) say('the scene did not reach its third step here, and nothing was asked of leaving it: ' + mid); const acted = await put(ROOMNOW); if (acted === was) say('the scene moved nobody, and nothing was asked of putting them back');
  await put(TURN, false);
  await pp.waitForTimeout(60);
  if (await put(shown)) say('learning turned off in a scene leaves its page open'); if (await put(ROOMNOW) !== was) say('learning turned off in a scene does not put everybody back: ' + await put(ROOMNOW)); if (await put(() => JSON.stringify(localStorage).includes('burned'))) say('where he was in the scene is written on the device');
  await put(TURN, true); await put(() => docOpen('first-loaf')); const back = await put(CLOCK); if (back !== mid) say('on again, the scene opens at ' + back + ' and it was left at ' + mid); if (await put(ROOMNOW) !== acted) say('on again, the people do not stand as the scene had them');
  await put(() => document.getElementById('docClose').click()); await pp.waitForTimeout(60); await put(() => docOpen('first-loaf')); const third = await put(CLOCK); if (!/^arrive 8:06$/.test(third)) say('closed as any page is, the scene opens at ' + third + ' and not at its start'); await put(() => document.getElementById('docClose').click());
  /* a plain lesson of two pages, and an ordinary page with a part */
  await put(() => { docOpen('throat-page'); docOpen('throat-two'); }); await put(on => { learnSet(on); }, false); if (await put(shown)) say('learning turned off leaves a lesson\'s second page open'); await put(TURN, true); await put(() => docOpen('throat-page')); if (await put(() => docCur) !== 'throat-two') say('on again, the lesson does not open at the page he was on'); await put(() => { document.getElementById('docClose').click(); docOpen('throat-page'); }); if (await put(() => docCur) !== 'throat-page') say('the page he was on is kept more than once'); await put(() => document.getElementById('docClose').click());
  await put(() => { docOpen('leorder'); learnSet(false); }); let t = await put(() => [document.getElementById('reader').hidden, document.getElementById('docBody').textContent]); if (t[0] || !/Twelve/.test(t[1]) || /How to say/.test(t[1])) say('an ordinary page open as learning is turned off does not stay without its lesson part: ' + J(t)); await put(() => learnSet(true)); t = await put(() => document.getElementById('docBody').textContent); if (!/How to say/.test(t)) say('an ordinary page open as learning is turned on does not gain its lesson part');
  /* a new game */
  await put(() => { document.getElementById('docClose').click(); }); await put(() => { document.getElementById('begin').click(); }); if (await put(() => LR.on || localStorage.getItem(SK('learn')) !== null)) say('a new game does not start with learning off');
  clean(F, 'in the village', p, 1); if (!p.said.some(s => /goes with the lesson "ghost", which is not there/.test(s))) say('a part that goes with a lesson that is not there is not said once'); await pp.close();
  /* 5 · the kept word */
  for (const w of ['1', 'true', 'on', '1 ', '01', '{"on":1}', '<img src=x onerror=alert(1)>', '']) { const q = await open(H, { world: VILLAGE(), kept: w }), r = await q.pp.evaluate(() => [LR.on, (docOpen('good-morning'), !document.getElementById('reader').hidden), document.documentElement.outerHTML, JSON.stringify(mqLog)]); if (r[0] !== (w === '1') || r[1] !== (w === '1')) say('the kept word ' + J(w) + ' turns learning ' + (r[0] ? 'on' : 'off')); if (w.length > 4 && (r[2].includes(w) || r[3].includes('onerror') || q.said.some(s => s.includes(w)))) say('the odd word kept on the device is shown or logged: ' + w); clean(F, 'with ' + J(w) + ' kept,', q); await q.pp.close(); }
  { const run = 'const G=Storage.prototype.getItem,S=Storage.prototype.setItem;Storage.prototype.getItem=function(k){if(/learn$/.test(k))throw new Error("no");return G.call(this,k);};Storage.prototype.setItem=function(k,v){if(/learn$/.test(k))throw new Error("no");return S.call(this,k,v);};\n'; const q = await open(H, { world: VILLAGE(), run }); const r = await q.pp.evaluate(() => { const a = LR.on; learnSet(true); docOpen('good-morning'); return [a, LR.on, !document.getElementById('reader').hidden]; }); if (J(r) !== '[false,true,true]') say('a device that keeps nothing does not start off, and turn on until the page is closed: ' + J(r)); clean(F, 'on a device that keeps nothing,', q, 1); await q.pp.close(); }
  /* 8 · a bad one among three; a table that cannot be read; a file that never came */
  const OPENS = () => ['first-loaf', 'throat-page', 'throat-two', 'good-morning', 'leorder'].filter(k => { docOpen(k); const o = !document.getElementById('reader').hidden; if (o) document.getElementById('docClose').click(); return o; }).join();
  { const g = VILLAGE(); g.learn.list[1].at.who = 'nobody'; const q = await open(H, { world: g }), a = await q.pp.evaluate(OPENS); await q.pp.evaluate(() => learnSet(true)); const b = await q.pp.evaluate(OPENS); if (a !== 'leorder' || b !== 'first-loaf,good-morning,leorder') say('one bad lesson of three: off there open ' + a + ', and on ' + b); if (!q.said.some(s => /CRIT learn: at: lesson sore-throat/.test(s))) say('a bad lesson is not said by name: ' + q.said.join(' | ')); clean(F, 'with one bad lesson,', q, 2); await q.pp.close(); }
  { const g = VILLAGE(); g.learn.v = 2; const q = await open(H, { world: g, kept: '1' }), a = await q.pp.evaluate(OPENS); await q.pp.evaluate(() => learnSet(true)); const b = await q.pp.evaluate(OPENS); if (a !== 'leorder' || b !== 'leorder' || await q.pp.evaluate(() => LR.on || !!document.getElementById('learnBtn'))) say('a table that cannot be read leaves open ' + a + ' and ' + b + ', or a button'); clean(F, 'with a table that cannot be read,', q, 2); await q.pp.close(); }
  { const q = await open(H, { world: VILLAGE(), kept: '1', lose: 'engine/learn.js' }), a = await q.pp.evaluate(OPENS); if (a !== 'leorder') say('with engine/learn.js missing there open ' + a); if (await q.pp.evaluate(() => WORLDS.lelane.npcs.filter(n => hasSay(n)).map(n => n.npc).join()) !== 'lerosa') say('with engine/learn.js missing somebody offers a lesson'); q.err.forEach(e => say('with engine/learn.js missing the page threw: ' + e)); await q.pp.close(); }
  return F; }

/* 0 · a pack that keeps no table: the shell's own page, untouched */
async function plainHalf(H) { const F = [], q = await open(H, {}), r = await q.pp.evaluate(() => [typeof LEARN, typeof learnShut, !!document.getElementById('learnBtn'), typeof LEARNS === 'undefined' || LEARNS, localStorage.getItem(SK('learn')), typeof lessonShut === 'undefined' || lessonShut('x'), RD().length === ((typeof READS !== 'undefined' ? READS : []).length + (bldReads || []).length)]), hit = q.asked.filter(u => /engine\/learn\.js/.test(u)).length;
  if (r[0] === 'undefined') { if (hit || r[1] !== 'undefined' || r[2] || r[3] || r[4] !== null || r[5] || !r[6]) F.push('this pack keeps no table of lessons, and something of learning is there: ' + J([hit].concat(r))); clean(F, 'on the pack\'s own page', q); }
  else if (hit !== 1 || r[1] !== 'function') F.push('this pack keeps a table, and engine/learn.js was asked for ' + hit + ' time(s)');
  await q.pp.close(); return F; }

async function browserHalf(H) { const F = [];
  for (const f of [plainHalf, gateHalf,
  ]) { try { F.push(...await f(H)); } catch (e) { F.push(f.name + ' threw: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ')); } }
  if (!F.length) console.log('  COUNT-ONLY: learning, in a browser: the gate, the kept choice and the middle of a scene, in a village and on an island');
  return F; }

module.exports = browserHalf;
Object.assign(module.exports, { nodeHalf, open, LEARNOF, VILLAGE, ISLAND });
if (require.main === module) (async () => { const F = nodeHalf(), args = process.argv.slice(2), i = args.indexOf('--index');
  if (i >= 0) { const { chromium } = require('playwright-core'), C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium']; let exe = null; try { const root = '/opt/pw-browsers'; fs.readdirSync(root).filter(d => /^chromium/.test(d)).forEach(d => C.push(path.join(root, d, 'chrome-linux', 'chrome'), path.join(root, d, 'chrome-linux', 'headless_shell'))); } catch (e) {}
    C.push('/usr/bin/chromium', '/usr/bin/google-chrome'); exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
    if (!exe) F.push('no Chromium found (CHROMIUM_PATH)');
    else { const browser = await chromium.launch({ executablePath: exe }), file = path.resolve(ROOT, args[i + 1] || 'index.html'), boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 60000 }); await p.waitForTimeout(400); };
      try { F.push(...await browserHalf({ browser, file, boot })); } catch (e) { F.push('the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')); }
      await browser.close(); } }
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with learning.' : 'OK — learning: the rules' + (i >= 0 ? ', and all it does in a browser.' : ' (no browser was asked; --index <shell> asks it).'));
  process.exitCode = F.length ? 1 : 0;
})();
