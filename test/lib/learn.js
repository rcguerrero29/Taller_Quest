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

/*BROWSER*/
module.exports = {};
Object.assign(module.exports, { nodeHalf, LEARNOF });
if (require.main === module) (async () => { const F = nodeHalf();
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with learning.' : 'OK — learning: the rules.');
  process.exitCode = F.length ? 1 : 0;
})();
