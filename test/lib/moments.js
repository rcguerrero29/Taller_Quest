'use strict';
/* A MOMENT TO DECIDE — the check (engine/moments.js, and the two things it stands on: a page beside a world and the small card of
   a line; mq-v396).

   Run alone: `node test/lib/moments.js` asks the rules, in plain node; `--index <shell>` asks the browser half too. The browser half
   is also called from test/engine.smoke.js, in the part `rest`.

   IN PLAIN NODE. The rules are cut out of engine/moments.js between its two marks, and those of the lines out of engine/lines.js:
   a. THE EVENT THIS WAS BUILT FOR PASSES, whole, before anything bad is asked: its two pages at 8:06, its three choices, what each
      came to, its board of words. It comes back as it was written, frozen all the way down.
   b. EVERY RULE, ON ITS OWN PLANTS: each bad moment is refused under its own rule, once, and alone: the one beside it stays.
   c. NOTHING IN THE DATA IS EVER RUN: a function, a getter, a class's object, each refused unrun.
   d. THE FILE HAS NO CLOCK, NO STORE, NO WIRE AND NO MARKUP in it: nothing that waits, keeps, sends or writes HTML.
   IN A BROWSER, with lines and a room of this check's own and voices of its own standing in for the device's:
   1. A PAGE MAY ASK TO STAND BESIDE THE WORLD (`beside:true`). At 1160 wide and over it is at the right, the world's view whole
      beside it and drawn live; a pixel under 1160 it covers the view, as any page does, and nothing is drawn under it. The keys
      walk nobody. In full screen it stays in full screen, the view whole beside it and none of the view's buttons under it, also when
      full screen is entered with it open.
      Closed, or with another page over it, the shell is as it was to the pixel. Handed over in a quest it is a page like any other.
   2. A PAGE THAT DOES NOT ASK is where it always was.
   3. THE SMALL CARD: who says it to whom and how formal it is, the writing with its sound under each piece, the meaning beside it
      where it fits, one action button at most; Listen, and on the second tap slower, which the button says before it is tapped.
      It moves on to slower only when the voice begins (mq-v409): a press that brings no sound, at either pace, leaves it at Listen
      and says so on the card, and so does one whose voice ends at once; a voice that begins late moves it on then.
      With no voice there is one sentence and the action stays; voices a second late bring Listen and leave the action
      button, and the keyboard on it, alone. Words are text, never markup.
   4. A PACK LOADS engine/moments.js only when it declares both LINES and MOMENTS; with one or neither nothing more is asked for,
      and what is saved is what it was. A bad moment is said once and the good one stays. A moment nobody wrote is a sentence.
   5. ALL THE WAYS THROUGH, in both languages: each page says its own time, who says what to whom, the choices in the order they
      were written; whatever is in Japanese has its sound and its meaning on the same card. The two pages at 8:06 move nothing.
      Each choice moves the clock and the people as it says; Back gives the page, the people and the things of the step before,
      exactly; the start is one press away. Nobody's square, the floor, the hearts, the points or the save is ever touched.
   6. NOTHING MOVES BY ITSELF: ten seconds with no press, and the page, the clock, the people and the things are the same.
   7. IT FITS: at 1280 by 680 and 1440 by 790, in both languages, with a voice, with none, and with one a second late, every choice
      is whole in view with no scrolling, and so is the way on from the first page; at 1160, where the page first stands beside the
      room, too, and the room is whole beside it. A pixel under that, and on a phone, nothing runs off the side.
   8. THE LANGUAGE CHANGED WHILE IT IS OPEN is the same page at the same time in the other language.
   9. THE KEYBOARD: after every page the focus is on that page's own time; Enter chooses, and a second Enter chooses nothing.
      A turned page is shown from its top, asked on a window small enough for it to scroll.
   10. ESCAPE, CLOSE, ANOTHER PAGE OVER IT and the page put away each put the room back, and opened again it starts at the start.
      With a panel open over the room (Settings, the map) Escape puts down the panel first, the moment stays on its step at its time,
      and the panel is not under the page; where the page covers the view, the page goes first, as it always did.
   11. WHERE THE PLAYER STANDS on a square somebody moves to, that person stands beside it, and nobody stands on anybody.
   12. NO JUDGEMENT: no page says right, wrong, slip, points or streak.
   13. ONE PRESS, ONE STEP: a double click, or a slow second click in the same place, on every button that turns a page goes one step.
   14. THEY WALK TO THEIR PLACES (mq-v410), in a room of this check's own (WROOM), the game's time handed to them a little at a time:
      after a choice whoever has another place goes there square by square, at a neighbour's pace, over open floor, round the player and
      round each other, and stands exactly where a scene with no walk would stand him; one who is not moved any more walks home. The page
      is the same page meanwhile, and a choice pressed while they walk sends them on from where they are. Back and the start put everybody
      in place at once. One with no way, two in each other's way (six steps' time), somebody who asks for less movement, a page that covers the room (or
      comes to cover it), less movement asked for while they walk: in place at once. Neighbours who change squares, and
      four who each take the next one's, do it on foot where there is open floor beside them. The open map stops them, as it stops the world. Closed in the middle, everybody is where he was. The language changed in the middle moves
      nobody. Nothing of it is kept. And once with nobody handing them time: the game's own frames walk them there.
   And the engine as it boots asks the REAL ROOM who may be moved and where to: bad ones for each, beside sound ones. A pack that
   declares moments and forgets its lines is told so once, and loads nothing.

   PLANTED: see the foot of this file. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { STAND, VOICES, NETONLY, SILENT } = require('./lines.js');

/* ── THE EVENT THIS WAS BUILT FOR: a neighbour brings a toaster to a bakery at 8:06. Its lines, its room, its people ── */
const words = (en, es) => ({ en, es });
const say = (id, tone, en, es, ...parts) => ({ id, learn: 'ja', parts, mean: words(en, es), tone });
const LINESOF = () => ({ v: 1, sets: [], lines: [
  say('ohayo-gozaimasu', 'polite', 'Good morning.', 'Buenos días.', ['おはよう', 'Ohayō'], ['ございます。', 'gozaimasu.']),
  say('toaster-broke', 'polite', 'The toaster broke.', 'Se me descompuso el tostador.', ['トースターが', 'Tōsutā ga'], ['こわれました。', 'kowaremashita.']),
  say('take-a-look', 'polite', 'Could you take a look at it?', '¿Me lo puede revisar?', ['みて', 'Mite'], ['もらえますか。', 'moraemasu ka?']),
  say('pan', 'polite', 'Bread', 'Pan', ['パン', 'pan']), say('reji', 'polite', 'Counter', 'Caja', ['レジ', 'reji']),
  say('messeji', 'polite', 'Messages', 'Mensajes', ['メッセージ', 'messēji']), say('shuri', 'polite', 'Repairs', 'Reparaciones', ['しゅうり', 'shūri']),
  say('nico-fix-toaster', 'polite', 'Nico, please fix the toaster.', 'Nico, arregla el tostador, por favor.', ['ニコさん、', 'Niko-san,'], ['トースターを', 'tōsutā o'], ['なおしてください。', 'naoshite kudasai.']),
  say('one-moment', 'formal', 'One moment, please.', 'Un momento, por favor.', ['しょうしょう', 'Shōshō'], ['おまちください。', 'omachi kudasai.']),
  say('chispa-cake-first', 'polite', 'Chispa, please answer the cake message first.', 'Chispa, contesta primero el mensaje del pastel, por favor.',
    ['チスパさん、', 'Chisupa-san,'], ['さきに', 'saki ni'], ['ケーキの', 'kēki no'], ['メッセージに', 'messēji ni'], ['へんじを', 'henji o'], ['してください。', 'shite kudasai.']),
  say('bread-burned', 'polite', 'The bread burned.', 'Se quemó el pan.', ['パンが', 'Pan ga'], ['こげました。', 'kogemashita.']),
  say('do-it-again', 'polite', 'I\'ll do it again.', 'Lo hago otra vez.', ['もういちど', 'Mō ichido'], ['やります。', 'yarimasu.']),
  say('ready-tomorrow', 'polite', 'Yes, it can be ready tomorrow.', 'Sí, mañana queda listo.', ['はい、', 'Hai,'], ['あした', 'ashita'], ['できます。', 'dekimasu.']),
  say('your-name', 'polite', 'Your name, please.', '¿Me da su nombre, por favor?', ['おなまえを', 'Onamae o'], ['おねがいします。', 'onegaishimasu.']),
  say('thank-you', 'polite', 'Thank you.', 'Muchas gracias.', ['ありがとう', 'Arigatō'], ['ございます。', 'gozaimasu.']),
  say('its-done', 'polite', 'It\'s done.', 'Ya quedó.', ['できました。', 'Dekimashita.']),
  say('replied', 'polite', 'I replied.', 'Ya contesté.', ['へんじを', 'Henji o'], ['しました。', 'shimashita.']),
  say('sumimasen', 'polite', 'Excuse me.', 'Disculpe.', ['すみません。', 'Sumimasen.']),
  say('odd', 'casual', 'Bread &amp; &lt;b&gt;salt&lt;/b&gt;', 'Pan &amp; &lt;b&gt;sal&lt;/b&gt;', ['塩パン', 'shiopan']),
  { id: 'congrats', learn: 'es', parts: [['¡Felicitaciones!', 'feh-lee-see-tah-syoh-nehs']], mean: words('Congratulations!', '¡Felicitaciones!'), tone: 'polite' }] });

/* the room: ten by eleven, a wall round it, two ovens along the back, a counter, a bench. The letters are its people's */
const ROOM = ['##########', '###......#', '#j.......#', '#........#', '#.k...#..#', '####.....#', '#.....q..#', '#.l......#', '#..m.....#', '#...o....#', '##########'];
const FOLK = { j: ['monico', 'Nico', 'Nico'], k: ['motere', 'Tere', 'Tere'], l: ['mocli1', 'Customer', 'Clienta'], m: ['mocli2', 'Customer', 'Clienta'], o: ['mocli3', 'Customer', 'Cliente'], q: ['motencha', 'Doña Tencha', 'Doña Tencha'] };
const TOASTER = () => ({ id: 'toaster', world: 'moroom', learn: 'ja', start: 'arrive', cast: { chispa: words('Chispa', 'Chispa') },
  note: words('No native speaker has listened to these lines yet.', 'Todavía no ha escuchado estas frases una persona que hable japonés de nacimiento.'),
  steps: [
    { id: 'arrive', clock: '8:06', say: [['motencha', 'you', 'toaster-broke'], ['motencha', 'you', 'take-a-look']],
      board: [['pan', words('Nico, 4 minutes left', 'Nico, faltan 4 minutos')], ['reji', words('Tere, 3 in line', 'Tere, 3 en la fila')], ['messeji', words('Chispa, a big cake order', 'Chispa, un pedido de pastel grande')], ['shuri', words('nobody, 1 waiting', 'nadie, 1 espera')]],
      choices: [{ to: 'choose', act: words('Decide what to do', 'Decidir qué hacer') }] },
    { id: 'choose', clock: '8:06', ask: words('Nobody is at repairs. What do you do?', 'No hay nadie en reparaciones. ¿Qué haces?'), choices: [
      { to: 'burned', say: ['you', 'monico', 'nico-fix-toaster'], act: words('Send Nico to the toaster', 'Mandar a Nico a ver el tostador') },
      { to: 'noted', say: ['motere', 'motencha', 'one-moment'], act: words('Tere says one line, takes the toaster and writes down a name', 'Tere le dice una frase, recibe el tostador y anota un nombre') },
      { to: 'cake', say: ['you', 'chispa', 'chispa-cake-first'], act: words('Answer the big cake message first', 'Contestar primero el mensaje del pastel grande') }] },
    { id: 'burned', clock: '8:11', say: [['motere', 'you', 'bread-burned'], ['monico', 'you', 'do-it-again']], show: ['burned', 'on-bench'], at: [['monico', 5, 4], ['mocli3', 7, 9]],
      tell: words('Nico was watching the oven. He went to the toaster, and nobody took the bread out. The toaster is open on the bench, and one customer is on the way to the door.', 'Nico cuidaba el horno. Se fue a ver el tostador y nadie sacó el pan. El tostador está abierto en la mesa, y un cliente ya va hacia la puerta.'), choices: [] },
    { id: 'noted', clock: '8:07', say: [['motere', 'motencha', 'ready-tomorrow'], ['motere', 'motencha', 'your-name'], ['motencha', 'motere', 'thank-you']], show: ['on-bench'],
      tell: words('It took one minute. The toaster waits on the bench with a name on it, and the bread still has 3 minutes. A customer who knows when it will be ready can go home.', 'Tomó un minuto. El tostador espera en la mesa con un nombre, y al pan le faltan 3 minutos. Quien sabe cuándo estará listo puede irse a su casa.'), choices: [] },
    { id: 'cake', clock: '8:10', say: [['chispa', 'you', 'replied'], ['monico', 'you', 'its-done'], ['motencha', 'you', 'sumimasen']],
      tell: words('The big order is safe and the bread came out in time. Doña Tencha has waited four minutes, and nobody has spoken to her yet.', 'El pedido grande está a salvo y el pan salió a tiempo. Doña Tencha lleva cuatro minutos esperando, y nadie le ha hablado todavía.'), choices: [] }] });
/* a second room, for what only the real game can answer: who stands still and who walks about, who has a name in both languages, which
   floor is a wall's and which a doorway's. Its letters: t and v stand still, u walks about, w has no name in Spanish; E is its door */
const YARD = ['#######', '#t...u#', '#.....#', '#v...w#', '###E###'];
const YARDFOLK = { t: ['mostill', 'Still', 'Quieta'], v: ['mosecond', 'Second', 'Segunda'], u: ['mowalks', 'Walker', 'Andante'], w: ['monospanish', 'Nameless', ''] };
const YARDS = () => { const m = (id, at, who) => ({ id, world: 'moyard', learn: 'ja', start: 'a', steps: [{ id: 'a', clock: '9:00', say: [[who || 'mostill', 'you', 'thank-you']], choices: [{ to: 'b', say: ['you', 'mostill', 'sumimasen'], act: words('Ask', 'Preguntar') }] }, Object.assign({ id: 'b', clock: '9:01', say: [['mostill', 'you', 'thank-you']], choices: [] }, at ? { at: [at] } : {})] });
  return { good: [m('yard-floor', ['mostill', 3, 2]), m('yard-taken-left', ['mosecond', 3, 3])], bad: [['square', 'yard-wall', ['mostill', 2, 0]], ['square', 'yard-door', ['mostill', 3, 4]], ['square', 'yard-on-one', ['mostill', 1, 3]], ['who', 'yard-walker', ['mowalks', 3, 2]], ['who', 'yard-nameless', null, 'monospanish'], ['who', 'yard-stranger', null, 'motere']].map(([rule, id, at, who]) => ({ rule, id, m: m(id, at, who) })) }; };
/* a second one, small and sound, so that what is refused is seen to be refused alone */
const SMALL = () => ({ id: 'small', world: 'moroom', learn: 'ja', start: 'a', steps: [{ id: 'a', clock: '23:50', say: [['motere', 'you', 'thank-you']], choices: [] }] });
const MOMENTSOF = () => ({ v: 1, list: [TOASTER(), SMALL()] });

/* a long one: `n` steps in a row, each as full as a busy one is (three lines, a question, what came of it, two words on the board, four people
   moved, three choices; the last ends it) */
const LONG = n => ({ id: 'long', world: 'moroom', learn: 'ja', start: 's0', steps: Array.from({ length: n }, (_, i) => ({ id: 's' + i, clock: '9:' + String(i).padStart(2, '0'), ask: words('What now?', '¿Y ahora?'), tell: words('It is done.', 'Ya está.'),
  say: [['motere', 'you', 'its-done'], ['you', 'motere', 'thank-you'], ['mocli1', 'you', 'sumimasen']], board: [['pan', words('ready', 'listo')], ['reji', words('two in line', 'dos en la fila')]], show: ['on-bench'],
  at: [['monico', 5, 4], ['mocli3', 7, 9], ['mocli1', 5, 7], ['motere', 3, 3]], choices: i === n - 1 ? [] : ['one-moment', 'its-done', 'thank-you'].map(l => ({ to: 's' + (i + 1), say: ['you', 'motere', l], act: words('Go on', 'Seguir') })) })) });
/* THE ROOM THEY WALK IN (14). a and e stand at the two ends of the lane at the left; c is shut in, and so are d and g, in a place one wide, where neither
   can pass the other; h stands in the row a walks along. The player stands at (4,6), in the row below */
const WROOM = ['##############', '#a......h....#', '#.####.###...#', '#.#..#.#g#...#', '#.#.c#.#d#...#', '#.####.###...#', '#e..........f#', '#............#', '##############'];
const WFOLK = { a: ['mowa', 'Ada', 'Ada'], c: ['mowc', 'Cata', 'Cata'], d: ['mowd', 'Dario', 'Darío'], e: ['mowe', 'Eva', 'Eva'], f: ['mowf', 'Fito', 'Fito'], g: ['mowg', 'Gil', 'Gil'], h: ['mowh', 'Hilda', 'Hilda'] };
const WALKS = () => { const to = (id, l) => ({ to: id, say: ['you', 'mowf', l], act: words('Go to ' + id, 'Ir a ' + id) }), st = (id, clock, at, ...choices) => Object.assign({ id, clock, say: [['mowf', 'you', 'thank-you']], choices }, at ? { at } : {});
  return { id: 'toaster', world: 'moroom', learn: 'ja', start: 's0', steps: [ st('s0', '9:00', null, to('far', 'its-done'), to('swap', 'one-moment'), to('shut', 'thank-you'), to('row', 'sumimasen')),
    st('far', '9:01', [['mowa', 11, 1], ['mowe', 1, 1]], to('on', 'its-done'), to('row', 'sumimasen')), st('on', '9:02', [['mowa', 11, 7]]),
    st('swap', '9:01', [['mowd', 8, 3], ['mowg', 8, 4]], to('turns', 'its-done')), st('turns', '9:02', [['mowa', 11, 1], ['mowc', 1, 1]]), st('shut', '9:01', [['mowc', 11, 3]]), st('row', '9:03', [['mowe', 7, 6]], to('four', 'its-done')),
    st('four', '9:04', [['mowa', 10, 3], ['mowe', 11, 3], ['mowh', 11, 4], ['mowf', 10, 4]], to('trade', 'its-done')), st('trade', '9:05', [['mowa', 11, 3], ['mowe', 10, 3], ['mowh', 11, 4], ['mowf', 10, 4]], to('round', 'its-done')),
    st('round', '9:06', [['mowa', 11, 4], ['mowe', 11, 3], ['mowh', 10, 4], ['mowf', 10, 3]]) ] }; };

/* ── a to d, in plain node ── */
const LAND = () => { const people = []; ROOM.forEach((r, y) => r.split('').forEach((c, x) => { if (FOLK[c]) people.push({ world: 'moroom', x, y, who: FOLK[c][0], still: true, named: true }); }));
  people.push({ world: 'moroom', x: 8, y: 8, who: 'mowalker', still: false, named: true }, { world: 'moroom', x: 7, y: 8, who: 'monameless', still: true, named: false }, { world: 'moroom', x: 1, y: 3, who: 'motwin', still: true, named: true }, { world: 'moroom', x: 2, y: 3, who: 'motwin', still: true, named: true }, { world: 'other', x: 1, y: 1, who: 'mofar', still: true, named: true });
  return { worlds: { moroom: { W: 10, H: 11 }, other: { W: 3, H: 3 } }, people, open: (w, x, y) => w === 'moroom' && !!ROOM[y] && !!ROOM[y][x] && ROOM[y][x] !== '#' && !(x === 8 && y === 1), line: new Map(LINESOF().lines.map(l => [l.id, l])) }; };
function nodeHalf() { const F = []; let src, lsrc; try { src = read('engine/moments.js'); lsrc = read('engine/lines.js'); } catch (e) { return ['engine/moments.js is not there, so nothing about a moment was asked']; }
  const cut = (s, k) => { const a = s.indexOf(k + '-rules:begin'), b = s.indexOf('/* ---- ' + k + '-rules:end'); return a < 0 || b < a ? null : '/* ' + s.slice(a, b); }, A = cut(lsrc, 'lines'), B = cut(src, 'moments');
  if (!A || !B) return ['engine/moments.js does not mark where its rules begin and end, so they cannot be asked'];
  let R; try { R = vm.runInNewContext(A + '\n' + B + '\n;({moFaults,MORULES,MOSHOWS,MOMAX})', { Object, Array, Number, String, Reflect, JSON, Set, Map, isFinite }); } catch (e) { return ['the rules cannot run on their own: ' + e.message]; }
  const said = r => r.said.map(s => s.rule + ': ' + s.msg).join(' | '), J = JSON.stringify;
  /* a · the event itself, first */
  const g0 = R.moFaults(MOMENTSOF(), LAND()); if (g0.said.length || J(g0.list) !== J(MOMENTSOF().list)) F.push('the event this was built for is not taken whole: ' + (said(g0) || J(g0.list).slice(0, 300)));
  const loose = (o, at) => { if (o && typeof o === 'object') { if (!Object.isFrozen(o)) F.push('what the rules hand back can be changed afterwards, at ' + at); Object.keys(o).forEach(k => loose(o[k], at + '.' + k)); } }; g0.list.forEach((m, i) => loose(m, 'moment ' + i));
  let ran = 0; const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), T = g => g.list[0], S = (g, id) => T(g).steps.find(s => s.id === id), getter = (o, k) => { const v = o[k]; Object.defineProperty(o, k, { enumerable: true, configurable: true, get() { ran++; return v; } }); };
  const long = n => 'word '.repeat(Math.ceil(n / 5)).slice(0, n - 1) + 'x';
  /* [rule, what it is, plant, what stays]: 'one' (or nothing) the toaster alone goes; 'none' all goes; 'both' nothing goes */
  const P = [
    ['kind', 'a function in a step', g => { S(g, 'burned').tell.en = () => { ran++; }; }], ['kind', 'a function as a key of its own', g => { T(g).run = () => { ran++; }; }],
    ['kind', 'a getter for the time', g => getter(S(g, 'burned'), 'clock')], ['kind', 'a getter for a choice', g => getter(S(g, 'choose').choices, 0)], ['kind', 'a getter for its name', g => getter(T(g), 'id')], ['kind', 'a getter in the list', g => getter(g.list, 0)],
    ['kind', 'a moment made by a class', g => { class Moment { constructor(o) { Object.assign(this, o); } } g.list[0] = new Moment(T(g)); }], ['kind', 'words that are a String object', g => { S(g, 'burned').tell.en = new String('x'); }], ['kind', 'a key that is a symbol', g => { S(g, 'burned')[Symbol('x')] = 'x'; }],
    ['kind', 'a hidden key', g => { Object.defineProperty(S(g, 'burned'), 'html', { value: 'x', enumerable: false }); }], ['kind', 'a key named __proto__', g => { Object.defineProperty(S(g, 'burned'), '__proto__', { value: { a: 'b' }, enumerable: true }); }], ['kind', 'a hole in its steps', g => { delete T(g).steps[4]; }],
    ['kind', 'a moment that throws when it is looked at', g => { g.list[0] = new Proxy(T(g), { ownKeys() { throw new Error('no'); } }); }], ['kind', 'a moment that is a word', g => { g.list[0] = 'toaster'; }], ['kind', 'steps that are not a list', g => { T(g).steps = 'arrive'; }], ['kind', 'choices that are not a list', g => { S(g, 'burned').choices = {}; }],
    ['kind', 'a time written as a number', g => { S(g, 'burned').clock = 811; }], ['kind', 'a number for a word', g => { S(g, 'burned').tell.en = 5; }], ['kind', 'a number in a choice', g => { S(g, 'choose').choices[0].to = 2; }], ['kind', 'a number for a person', g => { S(g, 'burned').at[0][0] = 3; }],
    ['kind', 'half a square', g => { S(g, 'burned').at[0][1] = 5.5; }], ['kind', 'a square that is no number', g => { S(g, 'burned').at[0][1] = NaN; }], ['kind', 'a square written as a word', g => { S(g, 'burned').at[0][1] = '5'; }], ['kind', 'words nine lists deep', g => { S(g, 'burned').tell.en = [[[[[[['x']]]]]]]; }], ['kind', 'a step with 5000 words', g => { S(g, 'burned').show = many(5000, () => 'burned'); }],
    ['kind', 'true for a word', g => { S(g, 'burned').show = [true]; }], ['kind', 'nothing for a list', g => { S(g, 'burned').at = null; }],
    ['kind', 'another format', g => { g.v = 2; }, 'none'], ['kind', 'a format that is a getter', g => getter(g, 'v'), 'none'], ['kind', 'moments that are not a list', g => { g.list = {}; }, 'none'], ['kind', 'moments behind a getter', g => getter(g, 'list'), 'none'],
    ['key', 'a moment with a key of its own', g => { T(g).points = 'x'; }], ['key', 'a step with a key of its own', g => { S(g, 'burned').after = '5'; }], ['key', 'a choice with a key of its own', g => { S(g, 'choose').choices[0].right = 'yes'; }], ['key', 'a third language', g => { S(g, 'burned').tell.fr = 'x'; }], ['key', 'a declaration with a key of its own', g => { g.onload = 'x'; }, 'both'],
    ['id', 'a moment named with a capital', g => { T(g).id = 'Toaster'; }], ['id', 'a moment named as every object is', g => { T(g).id = 'constructor'; }], ['id', 'two moments with one name', g => { g.list.push(SMALL()); }, 'both'], ['id', 'one of the cast named with a capital', g => { T(g).cast.Lamp = words('Lamp', 'Lámpara'); }], ['id', 'a step named with a space', g => { S(g, 'arrive').id = 'the start'; T(g).start = 'the start'; }], ['id', 'two steps with one name', g => { S(g, 'cake').id = 'noted'; }],
    ['learn', 'a language there is no name for', g => { T(g).learn = 'xx'; }], ['learn', 'no language', g => { delete T(g).learn; }], ['world', 'a world nobody laid', g => { T(g).world = 'moon'; }], ['world', 'a world named as every object has', g => { T(g).world = 'toString'; }],
    ['who', 'a line said by somebody who is not in the room', g => { S(g, 'burned').say[0][0] = 'mofar'; }], ['who', 'a line said to nobody anybody knows', g => { S(g, 'burned').say[0][1] = 'ghost'; }], ['who', 'a line a person says to himself', g => { S(g, 'burned').say[0][1] = 'motere'; }], ['who', 'a choice said by a stranger', g => { S(g, 'choose').choices[1].say[0] = 'ghost'; }], ['who', 'a person with no name in both languages', g => { S(g, 'burned').say[0][0] = 'monameless'; }],
    ['who', 'one of the cast named as a person in the room', g => { T(g).cast.monico = words('Nico', 'Nico'); }], ['who', 'one of the cast named you', g => { T(g).cast.you = words('You', 'Tú'); }], ['who', 'one of the cast moved', g => { S(g, 'burned').at[0][0] = 'chispa'; }], ['who', 'the player moved', g => { S(g, 'burned').at[0][0] = 'you'; }],
    ['who', 'somebody moved who walks about by himself', g => { S(g, 'burned').at[0][0] = 'mowalker'; }], ['who', 'somebody moved who is there twice', g => { S(g, 'burned').at[0][0] = 'motwin'; }], ['who', 'somebody moved twice in one step', g => { S(g, 'burned').at[1] = ['monico', 7, 9]; }],
    ['line', 'a line nobody wrote', g => { S(g, 'burned').say[0][2] = 'ghost'; }], ['line', 'a choice whose line nobody wrote', g => { S(g, 'choose').choices[2].say[2] = 'ghost'; }], ['line', 'a word on the board nobody wrote', g => { S(g, 'arrive').board[0][0] = 'ghost'; }], ['line', 'a line in another language', g => { S(g, 'burned').say[0][2] = 'congrats'; }],
    ['line', 'two choices, one with no line', g => { delete S(g, 'choose').choices[1].say; }],
    ['clock', 'a time that is not one', g => { S(g, 'burned').clock = '8:61'; }], ['clock', 'no time', g => { delete S(g, 'burned').clock; }], ['clock', 'a time in words', g => { S(g, 'burned').clock = 'soon'; }], ['clock', 'a clock that runs back', g => { S(g, 'burned').clock = '8:05'; }], ['clock', 'a page turned that moves the clock', g => { ['burned', 'noted', 'cake', 'choose'].forEach(i => { S(g, i).clock = '9:00'; }); }],
    ['clock', 'a page turned that moves a person', g => { S(g, 'choose').at = [['monico', 5, 4]]; }], ['clock', 'a page turned that changes what is shown', g => { S(g, 'choose').show = ['burned']; }],
    ['square', 'a person in a wall', g => { S(g, 'burned').at[0] = ['monico', 6, 4]; }], ['square', 'a person outside the room', g => { S(g, 'burned').at[0] = ['monico', 12, 4]; }], ['square', 'a person left of the room', g => { S(g, 'burned').at[0] = ['monico', -1, 4]; }], ['square', 'two people moved to one square', g => { S(g, 'burned').at[1] = ['mocli3', 5, 4]; }], ['square', 'a person moved on to one who stays', g => { S(g, 'burned').at[0] = ['monico', 6, 6]; }], ['square', 'a person in a doorway', g => { S(g, 'burned').at[0] = ['monico', 8, 1]; }],
    ['show', 'a thing the engine has no name for', g => { S(g, 'burned').show = ['flood']; }], ['show', 'a thing shown twice', g => { S(g, 'burned').show = ['burned', 'burned']; }], ['show', 'a thing named as every list has', g => { S(g, 'burned').show = ['length']; }],
    ['count', 'no steps', g => { T(g).steps = []; }], ['count', '49 steps', g => { while (T(g).steps.length < 49) T(g).steps.push({ id: 's' + T(g).steps.length, clock: '8:06', tell: words('x', 'x'), choices: [] }); }], ['count', 'five choices', g => { const c = S(g, 'choose').choices; c.push(Object.assign({}, c[0]), Object.assign({}, c[0])); }], ['count', 'a step with nothing on it', g => { const s = S(g, 'burned'); delete s.say; delete s.tell; }],
    ['count', 'a line with nobody it is said to', g => { S(g, 'burned').say[0] = ['motere', 'bread-burned']; }], ['count', 'seven lines in a step', g => { S(g, 'burned').say = many(7, () => ['motere', 'you', 'bread-burned']); }], ['count', 'a board of seven', g => { S(g, 'arrive').board = many(7, () => ['pan', words('x', 'x')]); }], ['count', 'a word on the board and a third thing', g => { S(g, 'arrive').board[0][2] = 'x'; }], ['count', 'a place with no row', g => { S(g, 'burned').at[0] = ['monico', 5]; }], ['count', 'seven in the cast', g => { many(6, i => { T(g).cast['c' + i] = words('x', 'x'); }); }], ['count', '25 moments', g => { while (g.list.length < 25) g.list.push(Object.assign(SMALL(), { id: 'm' + g.list.length })); }, 24],
    ['text', 'markup in what is told', g => { S(g, 'burned').tell.en = 'The <b>bread</b>'; }], ['text', 'markup on a button', g => { S(g, 'choose').choices[0].act.es = '<img src=x onerror=alert(1)>'; }], ['text', 'an opening mark alone in a question', g => { S(g, 'choose').ask.en = 'a < b'; }], ['text', 'markup in the note', g => { T(g).note.en = '<i>x</i>'; }], ['text', 'markup in a name of the cast', g => { T(g).cast.chispa.en = '<i>'; }], ['text', 'markup on the board', g => { S(g, 'arrive').board[0][1].es = 'x>'; }],
    ['text', 'an unseen letter', g => { S(g, 'burned').tell.en = 'The br\u200bead'; }], ['text', 'a letter that turns text round', g => { S(g, 'burned').tell.es = 'El \u202epan'; }], ['text', 'nothing told in Spanish', g => { delete S(g, 'burned').tell.es; }], ['text', 'a blank button', g => { S(g, 'choose').choices[0].act.en = ' '; }], ['text', 'a choice with no button', g => { delete S(g, 'choose').choices[0].act; }],
    ['text', '241 letters told', g => { S(g, 'burned').tell.en = long(241); }], ['text', 'a button of 81 letters', g => { S(g, 'choose').choices[0].act.en = long(81); }], ['text', 'a question of 81 letters', g => { S(g, 'choose').ask.en = long(81); }], ['text', 'a note of 161 letters', g => { T(g).note.es = long(161); }], ['text', 'a word of 29 letters', g => { S(g, 'burned').tell.en = 'b'.repeat(29); }],
    ['way', 'a choice that leads nowhere', g => { S(g, 'choose').choices[0].to = 'ghost'; }], ['way', 'a start nobody wrote', g => { T(g).start = 'ghost'; }], ['way', 'no start', g => { delete T(g).start; }], ['way', 'a step nothing leads to', g => { S(g, 'choose').choices.pop(); }], ['way', 'a step that leads to itself', g => { S(g, 'cake').choices = [{ to: 'cake', act: words('Again', 'Otra vez') }]; }],
    ['way', 'a way that goes round', g => { S(g, 'cake').choices = [{ to: 'noted', say: ['you', 'chispa', 'thank-you'], act: words('On', 'Sigue') }]; S(g, 'noted').clock = '8:10'; S(g, 'noted').choices = [{ to: 'cake', say: ['you', 'chispa', 'thank-you'], act: words('On', 'Sigue') }]; }] ];
  const rules = ['kind', 'key', 'id', 'learn', 'world', 'who', 'line', 'clock', 'square', 'show', 'count', 'text', 'way']; rules.filter(r => !P.some(p => p[0] === r)).forEach(r => F.push('no plant asks the rule ' + r)); if (J(R.MORULES) !== J(rules)) F.push('the engine\'s rules are ' + J(R.MORULES) + ', and this check plants ' + J(rules));
  P.forEach(([rule, what, plant, stays]) => { const g = MOMENTSOF(); plant(g); let r; try { r = R.moFaults(g, LAND()); } catch (e) { F.push(what + ' made the rules throw: ' + e.message); return; }
    if (r.said.length !== 1 || r.said[0].rule !== rule) F.push(what + ' was to be refused once, under ' + rule + ', and was said: ' + (said(r) || 'nothing'));
    const want = stays === 'none' ? '' : stays === 'both' ? 'toaster,small' : stays === 24 ? null : 'small', got = r.list.map(m => m.id).join(); if (want === null ? r.list.length !== 24 : got !== want) F.push(what + ' left the moments ' + J(got) + ', and ' + J(want) + ' were to stay'); });
  /* what is let through at the very edge */
  [['240 letters told', g => { S(g, 'burned').tell.en = long(240); }], ['a person who takes the square of one who left it', g => { S(g, 'burned').at = [['monico', 5, 4], ['mocli3', 1, 2]]; }], ['a clock that stands still along a choice', g => { S(g, 'burned').clock = '8:06'; }], ['two ways to one step', g => { S(g, 'choose').choices[0].to = 'noted'; T(g).steps = T(g).steps.filter(s => s.id !== 'burned'); }], ['no cast and no note', g => { delete T(g).note; }],
    ['a scene of 40 full steps', g => { g.list[0] = LONG(40); }], ['a scene of 48 steps', g => { g.list[0] = LONG(48); }]].forEach(([what, f]) => { const g = MOMENTSOF(); f(g); const r = R.moFaults(g, LAND()); if (r.said.length || r.list.length !== 2) F.push(what + ' is sound, and was refused: ' + said(r)); });
  [undefined, null, 7, 'x', [], () => { ran++; }].forEach(d => { let r; try { r = R.moFaults(d, LAND()); } catch (e) { F.push('a pack that hands ' + String(d) + ' makes the rules throw'); return; } if (r.list.length || r.said.length !== 1) F.push('a pack that hands ' + String(d) + ' is not refused once, out loud'); });
  { const r = R.moFaults({ v: 1, list: many(24, () => 7) }, LAND()), last = r.said[r.said.length - 1]; if (r.said.length !== 21 || !/\b4 more\b/.test(last.msg)) F.push('24 refusals were to be said as the first 20 and a count of the rest, and were said as ' + r.said.length); }
  if (ran) F.push('something written in a moment was run, ' + ran + ' time(s)');
  /* d · said of the file as it stands, its comments and its words aside */
  const bare = src.replace(/\/\*[\s\S]*?\*\//g, ' '), no = bare.match(/\b(setTimeout|setInterval|requestAnimationFrame|Date|performance|localStorage|sessionStorage|indexedDB|cookie|save|fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource|Image|innerHTML|outerHTML|insertAdjacentHTML|eval|Function|import|write|src|href|grid)\b/g); if (no) F.push('engine/moments.js uses ' + [...new Set(no)].join(', ') + ', and it is to have no clock, no store, no wire, no markup and no hand on the floor\'s squares');
  if (!F.length) console.log('  COUNT-ONLY: moments, the rules: the event itself passes, and ' + P.length + ' bad ones are each refused under their own rule of ' + rules.length);
  return F; }

/* ── the browser half ── */
/* engine/boot.js is handed to the page with these lines before it: after the pack's content, before the engine. The pack's own
   lines are set aside on this page. Every person stands on plain floor, so a world with other letters draws nothing of theirs */
const PREFIX = `;(function(S){if(!S)return;
if(S.nolines){if(!S.none)window.MOMENTS={v:1,list:[]};return;}
if(typeof LINES==="undefined")window.LINES={v:1,sets:[],lines:[]};
LINES.sets.splice(0,LINES.sets.length);LINES.lines.splice.apply(LINES.lines,[0,LINES.lines.length].concat(S.lines.lines));
if(typeof DOCS==="undefined")window.DOCS={};
DOCS.mobeside={title:{en:"Beside",es:"Al lado"},beside:true,build:function(){return [{p:"A page beside the world."}];}};
DOCS.moplain={title:{en:"Plain",es:"Simple"},build:function(){return [{p:"x"}];}};
DOCS.mocards={title:{en:"Cards",es:"Tarjetas"},beside:true,build:function(){return ["nico-fix-toaster","one-moment","chispa-cake-first","bread-burned","odd","congrats"].map(function(id,i){return {node:function(box){
  lnSmall(box,LN.by[id],i<3?{who:"You to Nico",act:"Do "+id,run:function(){(window.__ran=window.__ran||[]).push(id);}}:{});}};});}};
if(!S.moments)return;
WORLD_DEFS.moroom=S.room;PORTALS.moroom={};WNPC.moroom={};Object.keys(S.folk).forEach(function(k){var f=S.folk[k];WNPC.moroom[k]={npc:f[0],q:[],chat:1,still:true,floor:true};NPCN.en[f[0]]=f[1];NPCN.es[f[0]]=f[2];if(typeof NPCLOOK!=="undefined")NPCLOOK[f[0]]=NPCLOOK[Object.keys(NPCLOOK)[0]];});
if(S.yard){WORLD_DEFS.moyard=S.yard;PORTALS.moyard={E:{to:"moroom",x:4,y:8,dir:"up"}};WNPC.moyard={};Object.keys(S.yardfolk).forEach(function(k){var f=S.yardfolk[k];WNPC.moyard[k]=k==="u"?{npc:f[0],q:[],chat:1,floor:true}:{npc:f[0],q:[],chat:1,still:true,floor:true};NPCN.en[f[0]]=f[1];if(f[2])NPCN.es[f[0]]=f[2];if(typeof NPCLOOK!=="undefined")NPCLOOK[f[0]]=NPCLOOK[Object.keys(NPCLOOK)[0]];});}
if(typeof MOMENTS==="undefined")window.MOMENTS={v:1,list:[]};
MOMENTS.list.splice.apply(MOMENTS.list,[0,MOMENTS.list.length].concat(S.moments));
DOCS.toaster={title:{en:"The toaster",es:"El tostador"},beside:true,build:function(){return momentDoc("toaster");}};
DOCS.ghost={title:{en:"Ghost",es:"Fantasma"},beside:true,build:function(){return momentDoc("ghost");}};
})(window.__MOST);
`;
/* FAR: what was asked of anywhere but this device, each once: the address and the names of the fields after its question mark, in order, so a new field on an address the pack asks already is told.
   Not what the fields hold: a time or a page's number changes from one run to the next, so other words in a field the pack fills itself are not told here (test/lib/learn.js reads this too) */
const FAR = q => [...new Set(q.filter(u => !/^(file|data|blob):/.test(u)).map(u => { const [at, f] = u.split('#')[0].split(/\?(.*)/s), n = [...new Set(new URLSearchParams(f || '').keys())].sort(); return at + (n.length ? '?' + n.map(encodeURIComponent).join('&') : ''); }))];
/* what a pack's own page asks can come one after another, each when the last is answered or refused: its page is waited on until nothing new was asked for 800 ms, twenty looks at most */
const asksOver = async ({ pp, asked }) => { for (let i = 0, n = -1, still = 0; i < 20 && still < 2; i++) { still = asked.length === n ? still + 1 : 0; n = asked.length; await pp.waitForTimeout(400); } };
async function open(H, o) { const { browser, file, boot } = H, pp = await browser.newPage({ viewport: { width: o.w || 1280, height: o.h || 680 } }), err = [], asked = [], refused = [];
  pp.on('pageerror', e => err.push(e.message.split('\n')[0]));
  pp.on('console', m => { if (/Content Security|Refused to/i.test(m.text())) refused.push(m.text().slice(0, 160)); });
  if (o.voices) await pp.addInitScript(STAND, { vs: o.voices, old: false });
  if (!o.plain) await pp.addInitScript(d => { window.__MOST = d; }, o.nolines ? { nolines: true, none: !!o.none } : o.bare ? { lines: LINESOF() } : { yard: o.yard && YARD, yardfolk: YARDFOLK, lines: LINESOF(), room: o.room || ROOM, folk: o.folk || FOLK, moments: o.moments || [TOASTER()] });
  await pp.route('**', r => { const u = r.request().url(); asked.push(u); if (!u.startsWith('file://')) return r.abort();
    if (!o.plain && /engine\/boot\.js/.test(u)) return r.fulfill({ status: 200, contentType: 'text/javascript', body: PREFIX + read('engine/boot.js') });
    /* the pack's own moments and its table of lessons, and for a page with no lines its lines too, are set aside by their name, so what this page declares is all there is (2026-12-25: a pack has both;
       2026-12-28: a pack's lesson had the name of this check's own page, and with learning off the engine rightly kept it shut. What the switch does to a moment is asked in learn.js) */
    if (!o.plain && /\/content\/(?:[\w-]+\/)?[\w.-]+\.js$/.test(u.split(/[?#]/)[0])) { let b = null; try { b = fs.readFileSync(decodeURIComponent(new URL(u).pathname), 'utf8'); } catch (e) { return r.continue(); }
      const c = b.replace(o.nolines ? /^const (MOMENTS|LEARN|LINES)=/gm : /^const (MOMENTS|LEARN)=/gm, 'const PACK$1='); if (c !== b) return r.fulfill({ status: 200, contentType: 'text/javascript', body: c }); }
    return r.continue(); });
  await pp.goto('file://' + file); await boot(pp);
  /* past the first screen, into the world, as a player is when a page opens */
  await pp.evaluate(() => { ['intro', 'creator', 'card'].forEach(i => { document.getElementById(i).hidden = true; }); document.getElementById('world').hidden = false; document.querySelectorAll('.settings').forEach(p => { p.hidden = true; }); sizeCanvas(); });
  return { pp, err, asked, refused }; }

/* how the shell stands: the world's view, the page's box, whether the world is drawn beside it. Counted over twelve of the game's own
   frames and not over a quarter of a second: a slow machine draws two in that time and nothing is wrong (seen 2026-12-25) */
const STANDS = async () => { const b = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, on: r.top + scrollY }; }, vp = document.getElementById('vp'), rd = document.getElementById('reader');
  let n = 0; const d0 = window.draw; window.draw = function () { n++; return d0.apply(this, arguments); }; await new Promise(r => { const t0 = performance.now(); let k = 0; const f = () => { k++; if (k >= 12 && performance.now() - t0 >= 260 || performance.now() - t0 > 20000) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); window.draw = d0;
  const cv = ['cv', 'cv3'].map(id => document.getElementById(id)).filter(e => e && e.getClientRects().length).map(b)[0];
  return { vp: b(vp), rd: rd.hidden ? null : b(rd), paper: rd.hidden ? null : b(document.getElementById('paperSheet')), cv, drawn: n, W: innerWidth, H: innerHeight, fs: vp.classList.contains('fs'), inVp: vp.contains(rd), beside: kitBeside(), at: [world, px, py].join() }; };

async function besideHalf(H) { const F = [], { pp, err } = await open(H, { voices: VOICES }), st = () => pp.evaluate(STANDS), J = JSON.stringify, say = m => F.push(m);
  const near = (a, b) => Math.abs(a - b) <= 1, box = (a, b) => a && b && ['l', 'on', 'w', 'h'].every(k => near(a[k], b[k]));   /* where it stands on its page: a page taller than the window may be scrolled a little by the press that opens another over it, and nothing has moved */
  const put = f => pp.evaluate(f), close = () => put(() => { document.getElementById('docClose').click(); });
  /* the view whole beside the page, and every button it has in reach: what lies on top at its middle is itself */
  const REACH = () => ['mapbtn', 'fsbtn', 'gear', 'rot3d', 'cmd'].filter(i => { const e = document.getElementById(i), r = e && e.getBoundingClientRect(); if (!r || !r.width || getComputedStyle(e).visibility === 'hidden') return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(h && (h === e || e.contains(h))); });
  for (const [w, h] of [[1280, 680], [1440, 790], [1160, 680], [1159, 680], [1920, 1000]]) { const at = 'at ' + w + ' by ' + h + ' ';
    await pp.setViewportSize({ width: w, height: h }); await pp.waitForTimeout(80); const was = await st();
    await put(() => docOpen('moplain')); const plain = await st(); if (plain.beside || plain.drawn || plain.rd.w < w - 1) say(at + 'a page that never asked to stand beside the world does not cover it: ' + J([plain.beside, plain.drawn, plain.rd]));
    if (!box(plain.vp, was.vp)) say(at + 'a page that never asked moved the world\'s view'); await close();
    await put(() => docOpen('mobeside')); const on = await st();
    if (w < 1160) { if (on.beside || on.drawn || on.rd.w < w - 1) say(at + 'a page that asks is to cover the view, as any page does on a window this narrow, and stands so: ' + J([on.beside, on.drawn, on.rd])); if (!box(on.vp, was.vp)) say(at + 'a page that covers the view moved it'); }
    else { if (!on.beside || on.drawn < 3) say(at + 'the world is not drawn beside a page that asks to stand beside it (drawn ' + on.drawn + ' times in twelve frames)');
      if (on.vp.r > on.rd.l + 1 || on.vp.l < -1 || on.vp.t < -1 || on.vp.b > h + 1) say(at + 'the world\'s view is not whole beside the page: the view ' + J(on.vp) + ', the page from ' + on.rd.l);
      if (on.paper.r > w + 1 || on.paper.b > h + 1 || on.paper.w < 380) say(at + 'the page is not whole at the right: ' + J(on.paper)); if (on.vp.w < 540) say(at + 'the world\'s view is left ' + on.vp.w + ' wide');
      { const hid = await put(REACH); if (hid.length) say(at + 'the page lies over the view\'s own buttons: ' + hid.join(', ')); }
      if (on.cv && !near(on.cv.w, on.vp.w)) say(at + 'the picture is ' + on.cv.w + ' wide in a view of ' + on.vp.w); }
    if (w === 1280) { await pp.keyboard.press('ArrowLeft'); await pp.keyboard.press('ArrowRight'); await pp.keyboard.press('ArrowUp'); await pp.waitForTimeout(400); const k = await st(); if (k.at !== was.at) say('with a page beside the world the arrow keys walked the player from ' + was.at + ' to ' + k.at);
      await put(() => docOpen('moplain')); const over = await st(); if (!box(over.vp, was.vp) || over.beside || over.rd.w < w - 1) say('a page that never asked, opened over one beside the world, does not stand where it always did: ' + J([over.vp, was.vp, over.rd]));
      await put(() => docOpen('mobeside', 'card')); const card = await st(); if (card.beside || card.rd.w < w - 1) say('a page handed over in a quest stands beside a world that is not on the screen'); await put(() => { docBack = null; }); }
    await close(); const off = await st(); if (!box(off.vp, was.vp) || !box(off.cv, was.cv)) say(at + 'closing the page did not put the shell back: the view ' + J([was.vp, off.vp]) + ', the picture ' + J([was.cv, off.cv])); }
  /* full screen */
  await pp.setViewportSize({ width: 1280, height: 680 }); await put(() => { document.documentElement.requestFullscreen = () => Promise.resolve(); document.getElementById('fsbtn').click(); }); await pp.waitForTimeout(150);
  const good = async (s, how) => { if (s.rd && (s.vp.r > s.rd.l + 1 || s.vp.l < -1 || s.vp.t < -1 || s.vp.b > s.H + 1 || s.vp.w < s.W / 2 || s.vp.h < s.H - 1)) say(how + ' the world\'s view is not whole beside the page: the view ' + J(s.vp) + ', the page from ' + s.rd.l); if (s.cv && !(near(s.cv.w, s.vp.w) && near(s.cv.h, s.vp.h))) say(how + ' the picture is ' + s.cv.w + ' by ' + s.cv.h + ' in a view of ' + s.vp.w + ' by ' + s.vp.h);
    const hid = await put(REACH); if (hid.length) say(how + ' the page lies over the view\'s own buttons: ' + hid.join(', ')); if (!s.fs || !s.inVp || !s.beside || s.drawn < 3 || s.rd.r > s.W + 1 || s.rd.l < s.W / 2) say(how + ' the page does not stand beside the world inside full screen: ' + J([s.fs, s.inVp, s.beside, s.drawn, s.rd])); };
  await put(() => docOpen('mobeside')); await good(await st(), 'opened in full screen,'); await close(); let s = await st(); if (!s.fs || s.inVp) say('closing the page in full screen left ' + (s.fs ? 'the page\'s box inside the view' : 'full screen'));
  await put(() => { document.getElementById('fsbtn').click(); }); await pp.waitForTimeout(120); await put(() => { docOpen('mobeside'); document.getElementById('fsbtn').click(); }); await pp.waitForTimeout(120); await good(await st(), 'with full screen entered while it is open,');
  await put(() => { document.getElementById('fsbtn').click(); }); await pp.waitForTimeout(120); s = await st(); if (s.fs || s.inVp || !s.beside) say('full screen left with the page open: it does not stand beside the world any more: ' + J([s.fs, s.inVp, s.beside])); await close();
  /* 3 · the small card */
  F.push(...await pp.evaluate(cards, [VOICES, NETONLY, LINESOF(), SILENT]).catch(e => ['the page of small cards threw: ' + e.message.split('\n')[0]]));
  if (err.length) F.push('the page beside the world threw: ' + err[0]); await pp.close(); return F; }

async function cards([VS, NET, L, SAID]) { const R = [], say = m => R.push(m), J = JSON.stringify, body = document.getElementById('docBody'), H = window.__heard, tick = () => new Promise(r => setTimeout(r, 30)), spoken = () => H.filter(h => h !== 'stop'), NEAR = 1.5;
  if (typeof lnSmall !== 'function') return ['engine/lines.js has no small card'];
  const ink = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, card = id => body.querySelector('[data-line="' + id + '"]'), bt = c => [...c.querySelectorAll('button')], act = id => bt(card(id)).find(b => b.textContent === 'Do ' + id), hear = id => bt(card(id)).find(b => b !== act(id));
  const TW = { en: { formal: 'Formal', polite: 'Polite', casual: 'Casual' }, es: { formal: 'Formal', polite: 'Cortés', casual: 'Informal' } }, UW = { en: ['Listen', 'Slower'], es: ['Escuchar', 'Más despacio'] };
  for (const l2 of ['en', 'es']) { lang = l2; window.__voices(VS); docOpen('mocards'); const paper = document.getElementById('paperSheet').getBoundingClientRect(), cs = [...body.querySelectorAll('[data-line]')]; if (cs.length !== 6) { say('the page has ' + cs.length + ' small cards, and it was given 6'); continue; }
    cs.forEach((c, i) => { const l = L.lines.find(q => q.id === c.dataset.line), at = 'the small card ' + l.id + ' in ' + l2, ps = [...c.querySelectorAll('[data-piece]')], mean = c.querySelector('[data-mean]'), tone = c.querySelector('[data-tone]'); if (ps.length !== l.parts.length || !mean || !tone) { say(at + ' lacks its pieces, its meaning or its tone'); return; }
      const w = ps.map(p => ink(p.firstElementChild)), s = ps.map(p => ink(p.lastElementChild)), m = ink(mean), all = [...w, ...s]; l.parts.forEach((p, k) => { if (ps[k].firstElementChild.textContent !== p[0] || ps[k].lastElementChild.textContent !== p[1]) say(at + ' writes ' + J(ps[k].textContent) + ' for ' + J(p)); if (ps[k].firstElementChild.lang !== l.learn) say(at + ' does not say what language it is in');
        if (s[k].top < w[k].bottom - 6 || s[k].top - w[k].bottom > 8 || s[k].left > w[k].right) say(at + ': the sound ' + p[1] + ' is not right under its piece'); if (!(s[k].height > 5 && w[k].height > 9)) say(at + ' has a piece nobody can see'); });
      if (mean.textContent !== l.mean[l2] || mean.children.length) say(at + ' says the meaning ' + J(mean.innerHTML)); if (tone.textContent.indexOf(TW[l2][l.tone]) < 0) say(at + ' does not say how formal it is: ' + J(tone.textContent)); if (i < 3 && tone.textContent.indexOf('You to Nico') < 0) say(at + ' does not say who says it to whom');
      const beside = m.left >= Math.max(...all.map(q => q.right)) + 4 && m.top <= w[0].bottom + 4; if (l.learn === 'ja' && !beside) say(at + ': the meaning is not beside the writing'); if (!beside && m.top < Math.max(...all.map(q => q.bottom)) - NEAR) say(at + ': the meaning is written over the writing');
      const b = bt(c); if (b.length !== (i < 3 ? 2 : 1)) say(at + ' has ' + b.length + ' buttons'); b.forEach(q => { const r = q.getBoundingClientRect(); if (r.width < 44 || r.height < 43.5) say(at + ' has a button smaller than a finger'); if (r.right > paper.right - 4 || q.scrollWidth > q.clientWidth + 1) say(at + ': the button ' + J(q.textContent) + ' is cut'); });
      if (b.length && b[b.length - 1].textContent !== UW[l2][0]) say(at + ' does not say Listen on its last button: ' + J(b[b.length - 1].textContent)); });
    if (body.scrollWidth > body.clientWidth + 1) say('the page of small cards in ' + l2 + ' scrolls sideways');
    /* Listen, then slower, then Listen */
    const n = spoken().length, q = hear('one-moment'), wide = q.getBoundingClientRect().width; if (q.getAttribute('aria-label').indexOf(L.lines.find(z => z.id === 'one-moment').mean[l2]) < 0) say('Listen on a small card does not tell a screen reader which line it plays');
    q.click(); window.__ends(); if (q.textContent !== UW[l2][1] || q.getAttribute('aria-label').indexOf(UW[l2][1]) !== 0) say('after one tap the button does not say the next is slower: ' + J([q.textContent, q.getAttribute('aria-label')])); if (Math.abs(q.getBoundingClientRect().width - wide) > 1) say('the button changes its width as it changes its word');
    q.click(); window.__ends(); if (q.textContent !== UW[l2][0]) say('after the slower one the button does not say Listen again: ' + J(q.textContent)); q.click(); window.__ends();
    const got = spoken().slice(n); if (got.length !== 3 || got[0].rate !== 1 || !(got[1].rate >= 0.5 && got[1].rate <= 0.8) || got[2].rate !== 1 || got.some(h => h.say !== 'しょうしょうおまちください。' || h.lang !== 'ja-JP')) say('three taps on a small card said ' + J(got));
    /* a press that brings no sound. The clock is the stand-in's (STAND, test/lib/lines.js) */
    window.__hold(true); const no = SAID[l2], word = () => hear('one-moment').textContent, st = () => card('one-moment').querySelector('[role=status]').textContent, pace = () => (spoken().pop() || {}).rate, off = () => { window.__mute = window.__fails = window.__throws = false; };
    const failed = (what, slow) => { if (word() !== UW[l2][0] || hear('one-moment').getAttribute('aria-label').indexOf(UW[l2][0]) !== 0) say('in ' + l2 + ', ' + (slow ? 'at the slower pace, ' : '') + what + ' brought no sound, and the button says ' + J(word()) + ' and not Listen'); if (st() !== no) say('in ' + l2 + ', ' + what + ' brought no sound, and the small card says ' + J(st())); };
    for (const slow of [false, true]) for (const [what, fail] of [['a voice that never begins', () => { window.__mute = true; hear('one-moment').click(); if (!slow && word() !== UW[l2][0]) say('in ' + l2 + ', the button moved on to ' + J(word()) + ' before any voice began'); window.__pass(3000); }], ['a voice that reports an error', () => { window.__fails = true; hear('one-moment').click(); }],
      ['a voice that throws', () => { window.__throws = true; hear('one-moment').click(); }], ['a voice that ends at once', () => { hear('one-moment').click(); window.__ends(0); }], ['a voice that ends at once with no word of its start', () => { window.__mute = true; hear('one-moment').click(); window.__ends(0); }], ['a voice that is not there any more', () => { window.__hush(true); hear('one-moment').click(); window.__hush(false); }]]) {
      off(); docOpen('mocards'); if (slow) { hear('one-moment').click(); window.__ends(); if (word() !== UW[l2][1]) say('the button did not reach the slower pace, so nothing was asked of it'); } fail(); failed(what, slow); off(); hear('one-moment').click(); if (pace() !== 1 || st()) say('in ' + l2 + ', after ' + what + ' the next press says the line at the pace ' + pace() + ' with the words ' + J(st())); window.__ends(); }
    off(); docOpen('mocards'); window.__mute = true; hear('one-moment').click(); window.__pass(5000); window.__starts(); if (word() !== UW[l2][1] || st()) say('in ' + l2 + ', a voice began late, and the small card says ' + J([word(), st()])); window.__ends(); if (word() !== UW[l2][1] || st()) say('in ' + l2 + ', a voice began late and ended, and the small card says ' + J([word(), st()]));
    docOpen('mocards'); hear('one-moment').click(); window.__pass(1000); hear('one-moment').click(); if (pace() !== 1) say('in ' + l2 + ', pressed again before any voice began, the line was said slower, and it had not been heard once'); window.__pass(10000); failed('a line pressed twice', false); if (window.speechSynthesis.speaking) say('in ' + l2 + ', on a small card a voice that has not begun after 10 seconds is not given up'); off(); window.__hold(false); }
  lang = 'en'; docOpen('mocards'); window.__ran = []; act('one-moment').click(); if (J(window.__ran) !== '["one-moment"]') say('the action of a small card ran ' + J(window.__ran)); if (spoken().length && window.speechSynthesis.speaking) say('the action of a small card spoke');
  /* no voice, then voices late */
  const notes = () => [...body.querySelectorAll('.dnote')].filter(e => e.getClientRects().length); window.__voices(NET); docOpen('mocards'); if (notes().length !== 1) say('with no voice for it the page of small cards says so ' + notes().length + ' times'); if (hear('one-moment')) say('with no voice a small card has a Listen button'); if (!act('one-moment')) say('with no voice a small card lost its action'); 
  const a = act('chispa-cake-first'); a.focus(); await tick(); window.__voices(VS); if (!hear('one-moment') || !hear('bread-burned')) say('voices that arrived late did not bring Listen to the small cards'); if (act('chispa-cake-first') !== a || document.activeElement !== a) say('voices that arrived late built the action again, or took the keyboard off it'); hear('one-moment').focus(); window.__voices(VS); if (bt(card('one-moment')).length !== 2 || document.activeElement !== hear('one-moment')) say('voices that arrived a second time gave a small card another Listen, or took the keyboard off it'); if (notes().length) say('voices arrived and the page of small cards still says there are none');
  hear('one-moment').click(); document.getElementById('docClose').click(); await tick(); if (window.speechSynthesis.speaking) say('closing the page of small cards left the voice speaking'); return R; }

/* what a page about a moment says, and how the room stands: read off the page, off the people and off the save */
const LOOK = () => { const body = document.getElementById('docBody'), seen = e => e && e.getClientRects().length > 0, T = q => [...body.querySelectorAll(q)].filter(seen), one = q => (T(q)[0] || { textContent: '' }).textContent, H = T('[data-clock]')[0];
  const line = c => ({ id: c.dataset.line, who: (c.querySelector('[data-tone]') || { textContent: '' }).textContent, ja: [...c.querySelectorAll('[data-piece]')].map(p => [p.firstElementChild.textContent, p.lastElementChild.textContent]), mean: (c.querySelector('[data-mean]') || { textContent: '' }).textContent });
  return { open: !document.getElementById('reader').hidden, title: document.getElementById('docTitle').textContent, clock: H ? H.dataset.clock : '', head: H ? H.textContent : '', on: document.activeElement === H, lines: T('[data-line]').map(line), tell: one('[data-tell]'), note: one('[data-note]'), go: T('[data-go]').map(b => [b.dataset.go, b.textContent]), back: T('[data-back]').map(b => [b.dataset.back, b.textContent]),
    kana: T('[data-line]').length ? [...document.createTreeWalker(body, 4) && (function* (w) { let n; while ((n = w.nextNode())) yield n; })(document.createTreeWalker(body, 4))].filter(n => /[\u3040-\u30ff\u4e00-\u9fff]/.test(n.textContent) && !n.parentElement.closest('[data-piece]')).map(n => n.textContent) : [],
    going: WORLDS.moroom.npcs.filter(n => 'go' in n).map(n => n.npc).join(),
    people: WORLDS.moroom.npcs.map(n => [n.npc, n.x, n.y, 'fx' in n, n.fx, 'fy' in n, n.fy].join()), grid: WORLDS.moroom.grid.map(r => r.join('')).join('/'), show: MOSHOWS.filter(momentShows), me: [world, px, py, fx, fy, xp, hearts].join(), text: body.textContent, bar: ['docCopy', 'docDl'].map(i => document.getElementById(i).hidden).join() }; };
const ENTER = () => { heroName = 'Ana'; world = 'moroom'; px = fx = 4; py = fy = 8; setWorldTag(); checkTalk(); save(); };
/* whoever is still walking is handed the game's time until he is there (14 asks how he goes; an engine whose people do not walk has nothing to hand it to) */
const THERE = () => { for (let i = 0; i < 2000 && Object.values(WORLDS).some(w => w.npcs.some(n => 'go' in n)); i++) momentWalk(40); };
/* does the page fit: every one of these whole in the window, uncut, and nothing scrolled */
const FITS = q => { const R = [], sc = document.getElementById('paperScroll'), bar = document.querySelector('#paperSheet .docbar'), low = Math.min(innerHeight, bar && bar.getClientRects().length ? bar.getBoundingClientRect().top + 1 : 1e9), v = document.getElementById('vp').getBoundingClientRect();
  document.querySelectorAll('#docBody ' + q).forEach(e => { if (!e.getClientRects().length) return; const r = e.getBoundingClientRect(); if (r.top < -0.5 || r.bottom > low + 0.5 || r.right > innerWidth + 0.5) R.push((e.textContent || '').slice(0, 24) + ' ' + Math.round(r.top) + ' to ' + Math.round(r.bottom) + ' of ' + Math.round(low)); });
  document.querySelectorAll('#docBody button').forEach(b => { const r = b.getBoundingClientRect(); if (r.height < 43.5) R.push('the button ' + b.textContent.slice(0, 20) + ' is ' + r.height + ' high'); if (b.scrollWidth > b.clientWidth + 1) R.push('the button ' + b.textContent.slice(0, 20) + ' is cut'); });
  for (const e of [sc, document.getElementById('docBody'), document.getElementById('reader')]) if (e && e.scrollWidth > e.clientWidth + 1) R.push('it runs ' + (e.scrollWidth - e.clientWidth) + ' off the side');
  return { R, n: document.querySelectorAll('#docBody ' + q).length, scrolls: [sc, document.getElementById('reader')].some(e => e && e.scrollHeight > e.clientHeight + 1), beside: kitBeside(), vp: v.left >= -1 && v.top >= -1 && v.bottom <= innerHeight + 1 && v.right <= document.getElementById('reader').getBoundingClientRect().left + 1 }; };

async function momentHalf(H) { const F = [], J = JSON.stringify, T0 = TOASTER(), step = id => T0.steps.find(s => s.id === id);
  /* 4 · which packs load it, and what is kept */
  /* what this pack's own page asks the network for with neither a line nor a moment in it: most ask for nothing, and then a moment may ask for nothing. Read off a page of its own, never listed */
  const q0 = await open(H, { nolines: true, none: true }); await asksOver(q0); await q0.pp.close(); const OWN = FAR(q0.asked); if (OWN.length) console.log('  COUNT-ONLY: this pack asks for ' + OWN.length + ' address(es) of its own with no moment in it, and a moment may add none: ' + OWN.join(', '));
  const kept = [], KEPT = () => { heroName = 'Ana'; world = PL.home; px = fx = PL.spawn[0]; py = fy = PL.spawn[1]; dir = 'down'; save(); return [Object.keys(localStorage).filter(k => k !== SK('log')).sort().join(), localStorage.getItem(SK('1')).replace(/"(t|ts|at|when|seen|last\w*)":[\d.]+/g, '')].join(' | '); };
  for (const [what, o] of [['a pack with lines and no moments', { bare: true }], ['a pack with both', {}]]) { const { pp, err, asked } = await open(H, o), hit = asked.filter(u => /engine\/moments\.js/.test(u)).length; if (hit !== (o.bare ? 0 : 1)) F.push(what + ' asked for engine/moments.js ' + hit + ' times'); if (o.bare && await pp.evaluate(() => typeof momentDoc !== 'undefined')) F.push(what + ' has moments all the same');
    if (!o.bare) await pp.evaluate(ENTER).then(() => pp.evaluate(() => { docOpen('toaster'); document.querySelector('[data-go]').click(); document.querySelector('[data-go=burned]').click(); save(); document.getElementById('docClose').click(); })).catch(e => F.push('a moment played through threw: ' + e.message.split('\n')[0]));
    kept.push(await pp.evaluate(KEPT)); if (err.length) F.push(what + ' threw: ' + err[0]); const far = FAR(asked).filter(u => !OWN.includes(u)); if (far.length) F.push(what + ' asked for ' + far[0]); await pp.close(); }
  if (kept[0] !== kept[1]) { let i = 0; while (kept[0][i] === kept[1][i]) i++; F.push('with a moment played through, what is saved is not what it was: …' + kept[1].slice(Math.max(0, i - 60), i + 60) + ' where it was …' + kept[0].slice(Math.max(0, i - 60), i + 60)); }
  { const bad = TOASTER(); bad.id = 'bad'; bad.steps[2].clock = '8:01'; const { pp } = await open(H, { moments: [bad, TOASTER()] }), r = await pp.evaluate(() => ({ ids: MO.list.map(m => m.id), log: mqLog.filter(l => J(l).indexOf('moment') >= 0).length, all: J(mqLog), J: 0 })).catch(() => pp.evaluate(() => ({ ids: MO.list.map(m => m.id), all: JSON.stringify(mqLog) })));
    if (J(r.ids) !== '["toaster"]') F.push('a bad moment beside a good one left ' + J(r.ids)); if ((r.all.match(/"msg":"clock: moment bad/g) || []).length !== 1) F.push('a bad moment is not said once in the log');
    await pp.evaluate(ENTER); await pp.evaluate(() => docOpen('ghost')); const g = await pp.evaluate(() => [document.getElementById('docBody').textContent, !!MO.now].join()); if (!/nothing to decide/.test(g) || !/false$/.test(g)) F.push('a page that asks for a moment nobody wrote says ' + g); await pp.close(); }
  /* what the rules ask of the real game (MOLAND): each bad only by how the room stands, beside two that are sound */
  { const Y = YARDS(), { pp, err } = await open(H, { moments: [...Y.good, ...Y.bad.map(b => b.m)], yard: true }), r = await pp.evaluate(() => ({ ids: MO.list.map(m => m.id), said: MO.said.map(s => s.rule + ': ' + s.msg), log: mqLog.filter(l => l.kind === 'moments').length, walks: wanders(WORLDS.moyard.npcs.find(n => n.npc === 'mowalks')) }));
    if (!r.walks) F.push('the person who is to walk about does not, so nothing asked whether one may be moved'); if (J(r.ids) !== J(Y.good.map(m => m.id))) F.push('of the moments the real room must judge, these stand: ' + J(r.ids)); Y.bad.forEach(b => { const g = r.said.filter(q => q.indexOf('moment ' + b.id + ' ') >= 0); if (g.length !== 1 || g[0].indexOf(b.rule + ': ') !== 0) F.push(b.id + ' was to be refused once by the real room, under ' + b.rule + ', and was said: ' + (g.join(' | ') || 'nothing')); }); if (r.log !== Y.bad.length) F.push('the log holds ' + r.log + ' refusals, and there were ' + Y.bad.length); if (err.length) F.push('a room with moments of its own threw: ' + err[0]); await pp.close(); }
  /* moments declared and no lines: nothing loaded, and said once; with neither, not a word */
  for (const [what, o, n] of [['moments and no lines', { nolines: true }, 1], ['neither', { nolines: true, none: true }, 0]]) { const { pp, asked, err } = await open(H, o), r = await pp.evaluate(() => ({ said: mqLog.filter(l => l.kind === 'moments' && l.crit && /LINES/.test(l.msg)).map(l => l.n).join(), mo: typeof momentDoc })); if (asked.some(u => /engine\/moments\.js/.test(u)) || r.mo !== 'undefined') F.push('a pack that declares ' + what + ' loaded engine/moments.js'); if (r.said !== (n ? '1' : '')) F.push('a pack that declares ' + what + ' is told of it so many times: ' + (r.said || 'none')); if (err.length) F.push('a pack that declares ' + what + ' threw: ' + err[0]); await pp.close(); }
  /* 5 to 13 */
  const { pp, err, refused } = await open(H, { voices: VOICES }), look = () => pp.evaluate(LOOK), say = m => F.push(m), there = () => pp.evaluate(THERE), press = q => pp.evaluate(s => { const b = document.querySelector('#docBody ' + s); if (!b) throw new Error('no ' + s); b.click(); }, q), op = () => pp.evaluate(() => docOpen('toaster')), shut = async () => { await pp.evaluate(() => document.getElementById('docClose').click()); await pp.waitForTimeout(40); };
  await pp.evaluate(ENTER); const home = await look(), store = () => pp.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k !== SK('log') && k !== SK('lang') && k !== SK('drawers')).sort().map(k => [k, localStorage.getItem(k)])));
  const st0 = await store(), names = { en: { you: ['You', 'you', ' to '], chispa: 'Chispa' }, es: { you: ['Tú', 'ti', ' a '], chispa: 'Chispa' } }; Object.values(FOLK).forEach(f => { names.en[f[0]] = f[1]; names.es[f[0]] = f[2]; });
  const wants = (v, id, l, how) => { const s = step(id), nm = names[l], who = q => (q[0] === 'you' ? nm.you[0] : nm[q[0]]) + nm.you[2] + (q[1] === 'you' ? nm.you[1] : nm[q[1]]), L = LINESOF().lines; if (v.clock !== s.clock || v.head.indexOf(s.clock) !== 0) say(how + ' the time is ' + J(v.head) + ', and it is ' + s.clock); if (s.ask && v.head.indexOf(s.ask[l]) < 0) say(how + ' the question is not asked: ' + J(v.head));
    if (v.tell !== (s.tell ? s.tell[l] : '')) say(how + ' what came of it reads ' + J(v.tell)); const want = [...(s.say || []), ...(s.board || []).map(b => ['', '', b[0], b[1][l]]), ...s.choices.filter(c => c.say).map(c => c.say)]; if (J(v.lines.map(q => q.id)) !== J(want.map(q => q[2]))) say(how + ' the lines are ' + J(v.lines.map(q => q.id)));
    else want.forEach((q, i) => { const g = v.lines[i], w = L.find(z => z.id === q[2]); if (q[0] && g.who.indexOf(who(q)) !== 0) say(how + ' the line ' + q[2] + ' says ' + J(g.who) + ', and it is ' + who(q)); if (J(g.ja) !== J(w.parts)) say(how + ' the line ' + q[2] + ' is written ' + J(g.ja)); if (g.mean.indexOf(w.mean[l]) !== 0 || q[3] && g.mean.indexOf(q[3]) < 0) say(how + ' the line ' + q[2] + ' means ' + J(g.mean)); });
    if (v.kana.length) say(how + ' there is Japanese with no sound beside it: ' + J(v.kana)); if (J(v.go) !== J(s.choices.map(c => [c.to, c.act[l]]))) say(how + ' the choices are ' + J(v.go)); if (J(v.show.slice().sort()) !== J((s.show || []).slice().sort())) say(how + ' the room shows ' + J(v.show)); if (!v.on) say(how + ' the keyboard is not on the page\'s time');
    const at = new Map((s.at || []).map(a => [a[0], a])); v.people.forEach((p, i) => { const a = at.get(p.split(',')[0]), h = home.people[i].split(','); if (a) { h[4] = a[1]; h[6] = a[2]; h[3] = h[5] = true; } if (p !== h.join()) say(how + ' a person stands ' + p + ', and it is ' + h.join()); }); if (v.grid !== home.grid) say(how + ' the floor\'s squares are not what they were'); if (v.me !== home.me) say(how + ' the player is not as he was: ' + v.me);
    if (/\b(right answer|wrong|correct|mistake|points|streak|score|slip)\b|\b(correcto|incorrecto|puntos|racha|fallaste)\b/i.test(v.text)) say(how + ' the page judges: ' + v.text.match(/\b(right answer|wrong|correct|mistake|points|streak|score|slip|correcto|incorrecto|puntos|racha|fallaste)\b/i)[0]); };
  const same = (a, b, how) => ['people', 'grid', 'me', 'show', 'bar', 'going'].forEach(k => { if (J(a[k]) !== J(b[k])) say(how + ' the ' + k + ' is not as it was: ' + J(b[k]).slice(0, 160)); });
  for (const l of ['en', 'es']) { await pp.evaluate(q => { lang = q; applyLang(); }, l); await op(); let v = await look(); const at = 'in ' + l + ', ';
    wants(v, 'arrive', l, at + 'at the start'); if (v.note !== T0.note[l]) say(at + 'the first page does not say that nobody has listened to the lines: ' + J(v.note)); if (v.back.length) say(at + 'the first page has a way back to nowhere'); if (v.bar !== 'true,true') say(at + 'a moment\'s page still offers Copy and Download');
    await press('[data-go=choose]'); const ch = await look(); wants(ch, 'choose', l, at + 'choosing'); if (J(ch.people) !== J(v.people) || ch.clock !== v.clock) say(at + 'the page turned moved the clock or a person'); if (ch.back.length !== 1) say(at + 'choosing, there are ' + ch.back.length + ' ways back');
    for (const c of step('choose').choices) { await press('[data-go=' + c.to + ']'); await there(); v = await look(); wants(v, c.to, l, at + 'after ' + c.to); if (J(v.back.map(b => b[0])) !== '["one","start"]' || v.back[0][1].indexOf('8:06') < 0) say(at + 'after ' + c.to + ' the ways back are ' + J(v.back));
      await press('[data-back=one]'); const b = await look(); if (J(b) !== J(ch)) say(at + 'back from ' + c.to + ' the page or the room is not what it was before the choice'); }
    await press('[data-go=burned]'); await press('[data-back=start]'); wants(await look(), 'arrive', l, at + 'back at the start'); await press('[data-go=choose]'); await press('[data-back=one]'); wants(await look(), 'arrive', l, at + 'a page back'); await shut(); same(home, await look(), at + 'closed,'); }
  /* the room's shapes are built again when what it shows is another thing, and only then */
  { const n = await pp.evaluate(() => { if (typeof t3Invalidate !== 'function') return null; let k = 0; const t = window.t3Invalidate, on = [], go = q => { k = 0; document.querySelector('#docBody ' + q).click(); on.push(k > 0); }; window.t3Invalidate = function () { k++; return t.apply(this, arguments); }; docOpen('toaster'); go('[data-go=choose]'); go('[data-go=burned]'); go('[data-back=one]'); go('[data-go=cake]'); go('[data-back=one]'); go('[data-go=noted]'); k = 0; document.getElementById('docClose').click(); return new Promise(r => setTimeout(() => { window.t3Invalidate = t; on.push(k > 0); r(on.join()); }, 40)); });
    if (n !== null && n !== 'false,true,true,false,false,true,true') say('the room\'s shapes are to be built again when what it shows changes and only then (a page, burned, back, the cake, back, a name written, closed), and were: ' + n); }
  /* 8 · the language, changed while it is open */
  await op(); await press('[data-go=choose]'); await press('[data-go=burned]'); await there(); await pp.evaluate(() => { lang = 'en'; applyLang(); }); const en = await look(); wants(en, 'burned', 'en', 'with the language changed while it is open,'); if (en.title !== 'The toaster') say('with the language changed while it is open the title is ' + J(en.title));
  await pp.evaluate(() => { window.__b = document.getElementById('langQuick') || document.getElementById('optEs'); document.getElementById('settings') && (document.getElementById('settings').hidden = false); for (let e = document.getElementById('optEs').parentElement; e; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true; document.getElementById('optEs').focus(); document.getElementById('optEs').click(); }); if (await pp.evaluate(() => document.getElementById('optEs').getClientRects().length && document.activeElement.id !== 'optEs')) say('changing the language on a panel took the keyboard off its button'); await pp.evaluate(() => { document.getElementById('settings') && (document.getElementById('settings').hidden = true); lang = 'en'; applyLang(); });
  /* 6 · nothing moves by itself */
  const b0 = await look(); await pp.waitForTimeout(10000); const b1 = await look(); ['clock', 'text', 'people', 'show', 'grid', 'me'].forEach(k => { if (J(b0[k]) !== J(b1[k])) say('ten seconds with nothing pressed, and the ' + k + ' is another'); });
  /* 10 · every way out */
  const outs = { Escape: () => pp.keyboard.press('Escape'), 'another page opened over it': () => pp.evaluate(() => docOpen('moplain')), 'the page put away by the engine': () => pp.evaluate(() => { document.getElementById('reader').hidden = true; }) };
  for (const how of Object.keys(outs)) { await outs[how](); await pp.waitForTimeout(60); const v = await look(); same(home, v, 'after ' + how); if (how === 'Escape' && v.open) say('Escape did not close the page'); await shut(); await op(); wants(await look(), 'arrive', 'en', 'opened again after ' + how + ','); await press('[data-go=choose]'); await press('[data-go=burned]'); }
  await op(); wants(await look(), 'arrive', 'en', 'opened again over itself,'); await shut(); same(home, await look(), 'opened over itself and closed,');
  /* 10 · a panel open over the room beside the page: Escape puts down the panel, and the moment stays where he was */
  const over = () => pp.evaluate(() => { const p = topPanel(), b = p && (p.querySelector('.box') || p).getBoundingClientRect(), r = document.getElementById('reader').getBoundingClientRect(); return { id: p && p.id, clear: !b || b.right <= r.left + 1 && b.left >= -1 }; }), full = async () => { await pp.evaluate(() => { document.documentElement.requestFullscreen = () => Promise.resolve(); document.getElementById('fsbtn').click(); }); await pp.waitForTimeout(150); };
  for (const how of ['', 'in full screen, ']) { if (how) await full(); await op(); await press('[data-go=choose]'); await press('[data-go=burned]'); await there();
    for (const b of ['gear', 'mapbtn']) { const at = how + 'with the panel of ' + b + ' open over the room, ', before = await look(); await pp.mouse.click(...await pp.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, b)); await pp.waitForTimeout(250); const p = await over(); if (!p.id) { say(how + 'pressing ' + b + ' beside a moment opened no panel'); continue; } if (!p.clear) say(at + 'the page lies over it');
      await pp.keyboard.press('Escape'); await pp.waitForTimeout(80); const v = await look(); if ((await over()).id) say(at + 'Escape left it open'); if (!v.open) { say(at + 'Escape closed the moment under it'); await op(); await press('[data-go=choose]'); await press('[data-go=burned]'); await there(); } else ['clock', 'text', 'people', 'show', 'me'].forEach(k => { if (J(v[k]) !== J(before[k])) say(at + 'Escape changed the ' + k + ' of the moment'); });
      await pp.evaluate(() => document.querySelectorAll('.settings:not(.reader)').forEach(q => { q.hidden = true; })); }
    await pp.keyboard.press('Escape'); await pp.waitForTimeout(60); if ((await look()).open) say(how + 'with no panel open Escape does not close the moment'); if (how) await full(); }
  await pp.setViewportSize({ width: 1159, height: 680 }); await op(); await pp.evaluate(() => { document.getElementById('settings').hidden = false; }); await pp.keyboard.press('Escape'); if ((await look()).open || (await over()).id !== 'settings') say('where the page covers the view, Escape is to put down the page before a panel under it, as it always did'); await pp.evaluate(() => { document.getElementById('settings').hidden = true; }); await shut(); await pp.setViewportSize({ width: 1280, height: 680 });
  /* 13 · one press, one step: a second click that comes with the first, quick (the browser calls it a double click) or slow (it does
     not), lands on whatever the new page has put there, and is no choice of his. A third, or one after the mouse has moved, is */
  /* the world's picture is not asked about in the two long tables below (this one, and whether the page fits), and drawing it is most of
     what they cost: put aside while they run, and back before anything looks at it again */
  const picture = on => pp.evaluate(q => { if (q) { window.draw = window.__draw; delete window.__draw; } else { window.__draw = window.draw; window.draw = () => {}; } }, on);
  const WAYS = [['choose'], ...['burned', 'noted', 'cake'].map(c => ['choose', c])], trail = () => pp.evaluate(() => MO.now ? MO.now.trail.join('>') : 'closed'), spot = q => pp.evaluate(s => { const b = document.querySelector('#docBody ' + s); b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, q), walk = async w => { await op(); for (const c of w) await press('[data-go=' + c + ']'); await pp.mouse.move(5, 5); };
  const twice = { 'a double click': xy => pp.mouse.dblclick(...xy, { delay: 15 }), 'two slow clicks': async xy => { await pp.mouse.click(...xy); await pp.waitForTimeout(120); await pp.mouse.click(...xy); } };
  await picture(false);
  for (const [w, h] of [[1280, 680], [1440, 790], [1366, 650], [390, 844]]) for (const l of ['en', 'es']) { await pp.setViewportSize({ width: w, height: h }); await pp.evaluate(q => { lang = q; applyLang(); }, l);
    for (const how of Object.keys(twice)) { const at = 'at ' + w + ' by ' + h + ' in ' + l + ', ' + how + ' on '; for (const w2 of WAYS) { await walk(w2.slice(0, -1)); await twice[how](await spot('[data-go=' + w2[w2.length - 1] + ']')); const t = await trail(), want = ['arrive', ...w2].join('>'); if (t !== want) say(at + 'the choice ' + w2[w2.length - 1] + ' went to ' + t + ', and one step is ' + want); }
      for (const w2 of WAYS) for (const b of w2.length > 1 ? ['one', 'start'] : ['one']) { await walk(w2); await twice[how](await spot('[data-back=' + b + ']')); const t = await trail(), want = w2.length > 1 && b === 'one' ? 'arrive>choose' : 'arrive'; if (t !== want) say(at + 'the way back (' + b + ') from ' + w2[w2.length - 1] + ' went to ' + t + ', and one step is ' + want); } } }
  await picture(true); await pp.setViewportSize({ width: 1280, height: 680 }); await pp.evaluate(() => { lang = 'es'; applyLang(); });
  { /* where a place is shared by the first page's button and a choice, the third press there, and one after the mouse has moved away */
    const share = async () => { await walk([]); const a = await spot('[data-go=choose]'); await press('[data-go=choose]'); return pp.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), b = e && e.closest('[data-go]'); return b ? { go: b.dataset.go, xy: [x, y] } : null; }, a); }, s = await share();
    if (s) { await walk([]); await pp.mouse.click(...s.xy); await pp.mouse.click(...s.xy); await pp.mouse.click(...s.xy); if (await trail() !== 'arrive>choose>' + s.go) say('a third press in one place is his own, and it went to ' + await trail()); await walk([]); await pp.mouse.click(...s.xy); await pp.mouse.move(s.xy[0] - 60, s.xy[1] - 90, { steps: 4 }); await pp.mouse.click(...s.xy); if (await trail() !== 'arrive>choose>' + s.go) say('a press after the mouse has moved away and back is his own, and it went to ' + await trail()); }
    await walk([]); const n = await pp.evaluate(() => window.__heard.filter(q => q !== 'stop').length), y = await pp.evaluate(() => { const b = [...document.querySelectorAll('#docBody [data-line] button')][0].getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }); await pp.mouse.dblclick(...y); const got = await pp.evaluate(k => window.__heard.filter(q => q !== 'stop').slice(k).map(q => q.rate), n); if (got.length !== 2 || got[0] !== 1 || !(got[1] < 1)) say('two quick taps on Listen are to say the line and then slower, and said ' + J(got)); }
  await shut(); await pp.evaluate(() => { lang = 'en'; applyLang(); });
  /* 9 · the keyboard */
  await op(); await pp.keyboard.press('Tab'); for (let i = 0; i < 12 && !await pp.evaluate(() => document.activeElement.dataset.go); i++) await pp.keyboard.press('Tab'); await pp.keyboard.press('Enter'); await pp.keyboard.press('Enter'); await pp.keyboard.press('Space'); await pp.waitForTimeout(60); wants(await look(), 'choose', 'en', 'by the keyboard, Enter and then Enter and Space again,'); await shut();
  await pp.setViewportSize({ width: 390, height: 500 }); await op(); { const low = () => pp.evaluate(() => { const sc = [document.getElementById('paperScroll'), document.getElementById('reader')].find(e => e.scrollHeight > e.clientHeight + 40); if (!sc) return -1; sc.scrollTop = 1e6; return sc.scrollTop; }), top = () => pp.evaluate(() => Math.max(document.getElementById('paperScroll').scrollTop, document.getElementById('reader').scrollTop)); for (const q of ['[data-go=choose]', '[data-go=burned]', '[data-back=one]']) { const n = await low(); if (n < 20) say('on a small window the page before ' + q + ' does not scroll (' + n + '), so nothing asked whether a turned page is shown from its top'); await press(q); const t = await top(); if (t) say('a page turned by ' + q + ' is shown ' + t + ' below its top'); } } await shut(); await pp.setViewportSize({ width: 1280, height: 680 });
  /* 11 · the player on a square somebody moves to */
  await pp.evaluate(() => { px = fx = 5; py = fy = 4; }); const h2 = await look(); await op(); await press('[data-go=choose]'); await press('[data-go=burned]'); await there(); const hv = await look(), sq = hv.people.map(p => { const q = p.split(','); return q[4] + ',' + q[6]; }).concat('5,4'), nico = hv.people.find(p => /^monico/.test(p)).split(','); if (new Set(sq).size !== sq.length) say('with the player on a square somebody moves to, two stand on one: ' + J(sq)); if (Math.abs(nico[4] - 5) + Math.abs(nico[6] - 4) !== 1) say('with the player on his square, Nico stands at ' + nico[4] + ',' + nico[6] + ', which is not beside it'); await shut(); same(h2, await look(), 'closed with the player on that square,'); await pp.evaluate(ENTER);
  /* 7 · it fits */
  await picture(false);
  for (const [w, h, vs] of [[1280, 680, 'on'], [1280, 680, 'off'], [1280, 680, 'late'], [1440, 790, 'on'], [1440, 790, 'off'], [1440, 790, 'late'], [1160, 680, 'on'], [1159, 680, 'on'], [390, 844, 'off']]) for (const l of ['en', 'es']) { const at = 'at ' + w + ' by ' + h + ' in ' + l + ', voice ' + vs + ', '; await pp.setViewportSize({ width: w, height: h }); await pp.evaluate(([q, v]) => { lang = q; applyLang(); window.__voices(v); }, [l, vs === 'on' ? VOICES : NETONLY]); await op(); const box = w >= 1160 && h > 600, tight = w >= 1280;
    const fit = async (q, n, what) => { const r = await pp.evaluate(FITS, q); if (r.n !== n) say(at + what + ' there are ' + r.n + ' of ' + q); if (r.beside !== box) say(at + 'the page ' + (r.beside ? 'stands beside the room' : 'covers the room')); if (box && !r.vp) say(at + what + ' the room is not whole beside the page'); if (tight && r.R.length) say(at + what + ' not in view: ' + r.R.join('; ')); if (!tight) r.R.filter(m => /side|cut|high/.test(m)).forEach(m => say(at + what + ' ' + m)); if (tight && q !== '[data-back]' && r.scrolls) say(at + what + ' the page scrolls'); };
    if (vs === 'late') { await pp.waitForTimeout(1000); await pp.evaluate(v => window.__voices(v), VOICES); }
    await fit('[data-go]', 1, 'the first page:'); await pp.evaluate(v => window.__voices(v), vs === 'on' ? VOICES : NETONLY); await press('[data-go=choose]'); if (vs === 'late') { await pp.waitForTimeout(1000); await pp.evaluate(v => window.__voices(v), VOICES); }
    await fit('[data-choice]', 3, 'choosing:'); for (const c of ['burned', 'noted', 'cake']) { await press('[data-go=' + c + ']'); await fit('[data-back]', 2, 'after ' + c + ':'); await press('[data-back=one]'); } await shut(); }
  await picture(true);
  { const st1 = await store(); let i = 0; while (st1[i] && st1[i] === st0[i]) i++; if (st1 !== st0) say('what the device keeps is not what it was before the moments: …' + st1.slice(Math.max(0, i - 60), i + 80) + ' where it was …' + st0.slice(Math.max(0, i - 60), i + 80)); } if (refused.length) say('the page\'s own security rule refused something: ' + refused[0]); if (err.length) say('a moment threw: ' + err[0]); await pp.close(); return F; }

/* 14 · they walk to their places. Everything is read inside the page in one go, with the game's own frames held (its loop asks momentWalk,
   put aside here) and the time handed over 40 ms at a time, so a slow machine sees what a quick one does */
const WALKING = async rooms => { const R = [], say = m => R.push(m), J = JSON.stringify, own = window.momentWalk; if (typeof own !== 'function') return ['the engine has no momentWalk: after a choice everybody appears at his new place in one frame'];
  const N = {}; WORLDS.moroom.npcs.forEach(n => { N[n.npc] = n; }); const at = k => { const n = N[k]; return [n.fx === undefined ? n.x : n.fx, n.fy === undefined ? n.y : n.fy]; }, all = Object.keys(N), pos = () => all.map(k => k + '@' + at(k).map(v => +v.toFixed(3)).join()).join(' '), home = pos(), raw = () => J(all.map(k => ['fx' in N[k], N[k].fx, 'fy' in N[k], N[k].fy, 'go' in N[k]])), raw0 = raw();
  const body = document.getElementById('docBody'), press = q => { const b = body.querySelector(q); if (!b) throw new Error('no ' + q); b.click(); }, go = id => press('[data-go=' + id + ']'), open = () => docOpen('toaster'), shut = async () => { document.getElementById('docClose').click(); await new Promise(r => setTimeout(r, 30)); }, going = () => all.filter(k => 'go' in N[k]), HURRY = 420;
  const is = (k, x, y) => at(k).join() === x + ',' + y;
  /* hands them `ms`, and watches every bit of the way */
  const walk = (ms, how) => { let t = 0; const bad = new Set(), was = {}; all.forEach(k => { was[k] = at(k); });
    for (; t < ms && going().length; t += 40) { own(40); all.forEach((k, i) => { const p = at(k), d = Math.abs(p[0] - was[k][0]) + Math.abs(p[1] - was[k][1]), sq = [[Math.floor(p[0] + 0.001), Math.floor(p[1] + 0.001)], [Math.ceil(p[0] - 0.001), Math.ceil(p[1] - 0.001)]];
        if (d > 40 / HURRY + 0.002) bad.add(k + ' went ' + d.toFixed(2) + ' squares in 40 ms, and a neighbour walks one in ' + HURRY); if (d > 0) sq.forEach(q => { if (rooms[q[1]][q[0]] === '#') bad.add(k + ' walked through the wall at ' + q); if (q[0] === px && q[1] === py) bad.add(k + ' walked over the player'); });
        if (d > 0 && Math.abs(p[0] - Math.round(p[0])) > 0.002 && Math.abs(p[1] - Math.round(p[1])) > 0.002) bad.add(k + ' walked slantwise'); if (d > 0) all.forEach(o => { if (o !== k && Math.hypot(at(o)[0] - p[0], at(o)[1] - p[1]) < 0.6) bad.add(k + ' walked over ' + o); }); was[k] = p; }); }
    [...bad].forEach(b => say(how + ' ' + b)); return t; };
  const keep = () => { save(); return (localStorage.getItem(SK('1')) || '').replace(/"(t|ts|at|when|seen|last\w*)":[\d.]+/g, ''); }, kept0 = keep(); window.momentWalk = () => {};
  try { /* to a far place, round h who stands in the row, and another into the square the first one left */
    open(); if (pos() !== home) say('opened, the scene has moved somebody already'); go('far'); const text = body.textContent; if (!is('mowa', 1, 1) || !is('mowe', 1, 6)) say('right after a choice somebody has left his square without walking: ' + pos());
    if (going().join() !== 'mowa,mowe') say('after a choice that moves two, these walk: ' + J(going())); const t = walk(20000, 'on the way to a far place'); if (!is('mowa', 11, 1) || !is('mowe', 1, 1) || going().length) say('after the walk they do not stand where the step says: ' + pos());
    if (t < 20 * HURRY || t > 21 * HURRY) say('the far place is 20 squares away round the one in the row, and it took ' + t + ' ms of the game\'s time where a neighbour takes ' + 20 * HURRY); if (body.textContent !== text) say('the page changed by itself while they walked');
    /* one who is not moved any more walks home, and stands there as if he had never been moved */
    go('on'); if (!is('mowe', 1, 1)) say('one who goes home has left his place without walking'); walk(20000, 'on the way home'); if (!is('mowe', 1, 6) || !is('mowa', 11, 7)) say('after the second choice they do not stand where the step says: ' + pos()); if (J(['fx' in N.mowe, 'fy' in N.mowe]) !== J([raw0.indexOf('[true') >= 0, raw0.indexOf('[true') >= 0]) || going().length) say('one who walked home is not as he was: ' + raw());
    /* back, in one press, no walk */
    press('[data-back=one]'); if (!is('mowa', 11, 1) || !is('mowe', 1, 1) || going().length) say('a page back does not put everybody in place at once: ' + pos()); press('[data-back=one]'); if (raw() !== raw0) say('back at the first step everybody is to be where he was at once: ' + pos());
    /* a choice pressed while they walk */
    go('far'); walk(700, 'on the way'); const mid = pos(), a = at('mowa'), e = at('mowe'); if (Number.isInteger(a[0]) && Number.isInteger(a[1])) say('700 ms after a choice nobody is on his way: ' + mid); go('row'); if (pos() !== mid) say('a choice pressed while they walk made somebody jump, from ' + mid + ' to ' + pos());
    walk(20000, 'sent on to the newest place'); if (!is('mowe', 7, 6) || !is('mowa', 1, 1) || going().length) say('a choice pressed while they walk does not send them on to the newest place: ' + pos());
    press('[data-back=start]'); if (raw() !== raw0) say('back at the start everybody is to be where he was at once: ' + pos()); go('far'); walk(700, 'on the way again'); press('[data-back=one]'); if (raw() !== raw0) say('back pressed while they walk leaves somebody on the way: ' + pos());
    /* the language, in the middle */
    go('far'); walk(700, 'before the language changed'); { const m = pos(), l = lang; lang = l === 'en' ? 'es' : 'en'; applyLang(); if (pos() !== m || going().join() !== 'mowa,mowe') say('the language changed while they walk moved somebody, from ' + m + ' to ' + pos()); lang = l; applyLang(); }
    /* nothing of it is kept, and closing in the middle */
    { const m = keep(); await shut(); if (raw() !== raw0) say('closed while they walk, somebody is not where he was: ' + pos()); if (!kept0 || m !== kept0 || keep() !== kept0) say('a walk is in what is saved'); }
    /* no way, and two in each other's way */
    open(); go('shut'); if (!is('mowc', 11, 3) || going().length) say('one who has no way to his place is to be there at once, and is at ' + at('mowc')); press('[data-back=one]'); go('swap'); { let t = 0, on = false; for (; t < 20000 && going().length; t += 40) { own(40); on = on || Math.hypot(at('mowd')[0] - at('mowg')[0], at('mowd')[1] - at('mowg')[1]) < 0.6; } if (on) say('two who cannot pass each other walk over each other'); if (t < 5 * HURRY || t > 7 * HURRY) say('two who cannot pass each other wait ' + t + ' ms before they are put in place, and six steps\' time is ' + 6 * HURRY); const n = going().length; if (n || !is('mowd', 8, 3) || !is('mowg', 8, 4)) say('two who cannot pass each other never come to their places: ' + pos()); }
    /* one with no way, to the square of one who is only now leaving it: not before he has left */
    go('turns'); { let near = 9; for (let i = 0; i < 500 && going().length; i++) { near = Math.min(near, Math.hypot(at('mowa')[0] - at('mowc')[0], at('mowa')[1] - at('mowc')[1])); own(40); } if (near < 0.6) say('one with no way is put on a square somebody is still leaving'); if (!is('mowc', 1, 1) || !is('mowa', 11, 1) || going().length) say('one with no way never comes to the square somebody has left: ' + pos()); } await shut();
    /* neighbours who change squares, and four who each take the next one's, with open floor beside them: on foot too, one of them stepping aside */
    open(); go('row'); go('four'); walk(40000, 'on the way to stand by four'); if (!is('mowa', 10, 3) || !is('mowe', 11, 3) || !is('mowh', 11, 4) || !is('mowf', 10, 4)) say('they do not come to stand by four, and nothing was asked of changing squares: ' + pos());
    go('trade'); { const t = walk(20000, 'where two neighbours change squares,'); if (!is('mowa', 11, 3) || !is('mowe', 10, 3) || going().length) say('two neighbours who change squares never come to their places: ' + pos()); if (t < 2 * HURRY || t > 5 * HURRY) say('two neighbours change squares in ' + t + ' ms, and with open floor beside them it is a walk of two to five steps, ' + HURRY + ' ms each'); }
    go('round'); { const t = walk(20000, 'where four each take the next one\'s square,'); if (!is('mowa', 11, 4) || !is('mowe', 11, 3) || !is('mowh', 10, 4) || !is('mowf', 10, 3) || going().length) say('four who each take the next one\'s square never come to their places: ' + pos()); if (t > 8 * HURRY) say('four who each take the next one\'s square need ' + t + ' ms, and eight steps\' time is ' + 8 * HURRY); } await shut();
    /* one who has walked round and round for longer than any room is wide is put there */
    open(); go('far'); { const k = MO.now.kept.find(q => q.n === N.mowa); if (k.go) k.go.far = 1000; own(HURRY); if (!is('mowa', 11, 1)) say('nothing ends the walk of one who has gone 1000 squares: ' + pos()); } await shut();
    /* another room, or another world: nobody sees them */
    { const w = world; open(); world = Object.keys(WORLDS).find(k => k !== 'moroom'); go('far'); if (!is('mowa', 11, 1) || going().length) say('with the player in another place they are to be in place at once: ' + pos()); world = w; await shut(); }
    if (raw() !== raw0) say('after it all somebody is not as he was: ' + raw());
  } finally { window.momentWalk = own; } return R; };
async function walkHalf(H) { const F = [], say = m => F.push(m), { pp, err } = await open(H, { voices: VOICES, w: 1440, h: 900, moments: [WALKS()], room: WROOM, folk: WFOLK });
  await pp.evaluate(() => { heroName = 'Ana'; world = 'moroom'; px = fx = 4; py = fy = 6; setWorldTag(); checkTalk(); save(); }); if (!await pp.evaluate(() => MO.list.length)) return ['the scene they are to walk in is refused: ' + await pp.evaluate(() => MO.said.map(s => s.msg).join())];
  const no = await pp.evaluate(WALKING, WROOM); F.push(...no); if (no.length && /no momentWalk/.test(no[0])) { await pp.close(); return F; }
  /* put in place at once: who asks for less movement, and a page over the room, from the first or while they walk */
  const now = () => pp.evaluate(() => { const n = WORLDS.moroom.npcs.find(q => q.npc === 'mowa'); return [n.fx, n.fy, 'go' in n].join(); }), far = () => pp.evaluate(() => { docOpen('toaster'); document.querySelector('#docBody [data-go=far]').click(); }), shut = async () => { await pp.evaluate(() => document.getElementById('docClose').click()); await pp.waitForTimeout(40); }, THEREAT = '11,1,false';
  await pp.emulateMedia({ reducedMotion: 'reduce' }); await far(); if (await now() !== THEREAT) say('for somebody who asks for less movement they are to be in place at once: ' + await now()); await shut(); await pp.emulateMedia({ reducedMotion: 'no-preference' });
  await pp.setViewportSize({ width: 1159, height: 900 }); await pp.waitForTimeout(80); await far(); if (await now() !== THEREAT) say('under a page that covers the room they are to be in place at once: ' + await now()); await shut(); await pp.setViewportSize({ width: 1440, height: 900 }); await pp.waitForTimeout(80);
  /* and by the game's own frames, nobody handing them time; then the window made narrow in the middle */
  const seen = await pp.evaluate(() => new Promise(done => { docOpen('toaster'); document.querySelector('#docBody [data-go=row]').click(); const n = WORLDS.moroom.npcs.find(q => q.npc === 'mowe'), S = new Set(), t0 = performance.now(), f = () => { S.add([n.fx, n.fy].join()); if (!('go' in n) || performance.now() - t0 > 60000) done([S.size, n.fx, n.fy, 'go' in n]); else requestAnimationFrame(f); }; f(); }));
  if (seen.slice(1).join() !== '7,6,false' || seen[0] < 12) say('left to the game\'s own frames they do not walk to their places: ' + JSON.stringify(seen)); await shut();
  await far(); await pp.waitForFunction(() => { const n = WORLDS.moroom.npcs.find(q => q.npc === 'mowa'); return n.fx % 1 || n.fy % 1; }, null, { timeout: 30000 }).catch(() => say('nobody set out in 30 seconds')); await pp.setViewportSize({ width: 1000, height: 900 }); await pp.waitForFunction(() => !('go' in WORLDS.moroom.npcs.find(q => q.npc === 'mowa')), null, { timeout: 3000 }).catch(() => {}); if (await now() !== THEREAT) say('a page that comes to cover the room while they walk leaves somebody on the way: ' + await now()); await shut(); await pp.setViewportSize({ width: 1440, height: 900 });
  /* less movement asked for in the middle; and the map open over the room, which stops the world, stops them, and shut again they go on */
  const onWay = async () => { await far(); await pp.waitForFunction(() => { const n = WORLDS.moroom.npcs.find(q => q.npc === 'mowa'); return n.fx % 1 || n.fy % 1; }, null, { timeout: 30000 }).catch(() => say('nobody set out in 30 seconds')); }, frames = () => pp.evaluate(() => new Promise(r => { const t0 = performance.now(); let k = 0; const f = () => { k++; if (k >= 12 && performance.now() - t0 >= 500) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  await onWay(); await pp.emulateMedia({ reducedMotion: 'reduce' }); await pp.waitForFunction(() => !('go' in WORLDS.moroom.npcs.find(q => q.npc === 'mowa')), null, { timeout: 3000 }).catch(() => {}); if (await now() !== THEREAT) say('less movement asked for while they walk leaves somebody on the way: ' + await now()); await shut(); await pp.emulateMedia({ reducedMotion: 'no-preference' });
  await onWay(); await pp.evaluate(() => openMap()); if (!await pp.evaluate(() => mapStill())) say('the map did not open while they walk, and nothing was asked of it'); else { await pp.waitForTimeout(60); const m = await now(); await frames(); if (await now() !== m) say('with the map open the world stands still, and they walk on under it, from ' + m + ' to ' + await now());
    await pp.keyboard.press('Escape'); await frames(); if (await pp.evaluate(() => mapStill())) say('the map did not shut'); else if (await now() === m) say('the map shut again, they do not go on: ' + m); } await shut();
  /* their body in the 3D camera turns the way they go and steps, where a world gives them one */
  const body = await pp.evaluate(async () => { if (typeof t3PeopleBodies !== 'function' || typeof T3 === 'undefined' || !T3.scene || typeof PEOPLEON === 'undefined') return null; const n = WORLDS.moroom.npcs.find(q => q.npc === 'mowe'), B = () => T3.peopleOn && T3.peopleOn.get(n), had = PEOPLEON.has('mowe'); PEOPLEON.add('mowe');
    const until = async (f, ms) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < ms) await new Promise(r => setTimeout(r, 30)); return f(); }; docOpen('toaster'); if (!await until(() => B() && B().visible, 20000)) { PEOPLEON.delete('mowe'); document.getElementById('docClose').click(); return null; }
    const own = window.momentWalk; window.momentWalk = () => {}; document.querySelector('#docBody [data-go=far]').click(); const p0 = B().userData.phase || 0, out = []; for (let i = 0; i < 6; i++) { own(40); t3PeopleBodies(0.04); } out.push(B().userData.yaw, (B().userData.phase || 0) - p0, n.go && n.go.join()); window.momentWalk = own; if (!had) PEOPLEON.delete('mowe'); document.getElementById('docClose').click(); return out; });
  if (!body) console.log('  COUNT-ONLY: no 3D body to look at here, so how a body walks to its place was not asked'); else { if (Math.abs(Math.cos(body[0]) + 1) > 0.01) say('a body that walks up the room does not face the way it goes: turned ' + body[0]); if (!(body[1] > 0.1)) say('a body that walks to its place slides, its legs still: ' + body[1]); }
  if (err.length) say('people walking to their places threw: ' + err[0]); await pp.close(); return F; }

async function browserHalf(H) { return [...await besideHalf(H), ...await momentHalf(H), ...await walkHalf(H)]; }
module.exports = browserHalf;
Object.assign(module.exports, { LINESOF, TOASTER, ROOM, FOLK, FAR, WROOM, WFOLK, WALKS, THERE, asksOver, nodeHalf, walkHalf, open });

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
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with the moments.' : 'OK — a moment to decide: ' + (i >= 0 ? 'the rules, the page beside a world, and all the ways through in a browser.' : 'the rules (no browser was asked; --index <shell> asks it).'));
  process.exitCode = F.length ? 1 : 0;
})();
/* PLANTED (mq-v396, each in a copy of the tree outside the repository, and each RED here).
   The rules: every one of the 47 refusals in engine/moments.js taken away, one at a time. 46 were missed, the last two of
   them (a cast name with a capital, a third thing on the board) only after a plant was added for each. The one that is not missed is the first of three
   that hold a function or a true, and the next one refuses them under the same rule.
   In the browser, twenty-three, by what was broken:
   · a page handed over in a quest stands beside the world; the page stands beside it from 1150; closing leaves the shell moved over;
     full screen entered with the page open leaves it outside; the world is not drawn beside it.
   · the second tap at the same pace; the button never says slower; the pieces at 20; every card shown again each
     time the device says its voices changed, GREEN until the voices here arrived a second time with the keyboard on Listen.
   · the file loaded for lines alone; a choice that keeps something on the device.
   · opening a page asks an address the pack asks already, with one field more after the question mark, GREEN until the fields' names were
     compared (asked of a pack whose own page asks for something).
   · Back leaves the people of the step before; closing leaves them there; a person moved on the floor itself; the player's square not
     asked; the room's shapes never built again.
   · the page not drawn again when the language changes; Escape and Close not heard; the keyboard left behind when a page turns; a page
     that turns itself after four seconds; the no-voice sentence said by a card and not the page; who says it to whom the other way round.
   Red on the engine before: the page beside the world and the small card, 16 lines.
   Planted after a second reading, sixteen, and red on the engine as that reading found it, 36 lines:
   · somebody who walks about may be moved; a person with no name in Spanish accepted; a doorway open floor; a wall open floor. These four
     were GREEN until the engine was asked in a room of its own (YARD).
   · a turned page not brought back to its top, GREEN until asked on a window small enough for it to scroll.
   · the quick second click heard; the slow one heard; a place that stays shut to every later press; one that stays shut after the mouse has
     moved away; Listen held to one tap too.
   · Escape puts down the page before the panel beside it; the panel first where the page covers the view; the page over the right of the view
     in full screen; a panel under the page; moments with no lines and nothing said; something said to a pack that declares neither.
   Planted for the walk (14, mq-v410), thirty-four, each alone, and red on the engine before it: "the engine has no momentWalk":
   · in plain node: 12 steps, 64, 1500 things, 3500, 9000.
   · nobody walks; they hurry; through walls, over the player, over each other; slantwise; one who goes home jumps; the page changes as somebody
     arrives; the scene opens with somebody moved.
   · a second choice keeps the first end; a second choice jumps, GREEN until the plant was of the step under way and not of what is drawn, which the
     same frame writes over; Back walks; the start walks; Back forgets who was walking; the new language puts them in place; closing leaves them.
   · no way and he waits; two in a lane wait for ever; one put on a square somebody is leaving; no end to a walk that goes on and on; the mark of a
     walk left on who arrived; a walk that touches the save.
   · less movement not asked, the page over the room not asked, nor while they walk, nor whether the player is in the room; the game's frames give
     them no time; a body that faces the camera as it walks; a body whose legs are still.
   Planted after a second reading of the walk, eight, each alone; the first is the engine as that reading found it, and the first of the map's and
   the one of less movement were GREEN until they were asked for in the middle of a walk:
   · neighbours who change squares are put there; only two of them step aside, and not four; he who stepped aside goes straight back; he never goes
     on; he steps aside on to somebody.
   · the open map does not stop them; shut again it still does; less movement asked for while they walk goes unheard.
   Planted for a press that brings no sound (mq-v409), seven, each red, and red on the engine as it was, 57 lines: the button moves on at the
   press; moves on at the press and is put back only when nothing came; is not told of a failure; stays at slower after a failed slower
   press; does not move on for a late start; keeps its old word; the line never given up. */
