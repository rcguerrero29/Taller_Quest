'use strict';
/* LINES TO LEARN — the check (engine/lines.js, mq-v391).

   Run alone: `node test/lib/lines.js` asks the rules, in plain node; `--index <shell>` asks the browser half too. The browser half
   is also called from test/engine.smoke.js, in the part `street`.

   IN PLAIN NODE. The rules are cut out of engine/lines.js between its two marks and run with nothing of the engine's.
   1. A GOOD DECLARATION IS SAID NOTHING ABOUT, and is handed back frozen all the way down.
   2. EVERY RULE, ON ITS OWN PLANT: each bad declaration is refused under its own rule, said once, and nothing else is said; a bad
      line is refused alone and its page keeps the rest; a bad page is refused alone and every line stays.
   2b. A LINE TAKEN APART (`pieces`, mq-v411) is held to the same rules piece by piece, and all its pieces together are the line, its writing and
      its sound: one left out, out of order or spelt another way and the line goes whole. The page of pieces is test/lib/pieces.js's.
   2c. A QUESTION FOR IT (`find`, mq-v412): in both languages, of a line taken apart in 2 or more, and its answer is the writing of one of its pieces and of
      one alone, a full stop or a comma being no difference between two. The game is test/lib/pieces.js's too.
   3. NOTHING IN THE DATA IS EVER RUN: a function, a getter, a class's object, each refused unrun.
   IN A BROWSER, with lines of this check's own (the pack's own set aside on that page) and voices of its own standing in for the
   device's (a machine that runs checks has none):
   4a. Two of these lines are taken apart, and with no table of lessons there is no button to their pieces and no engine/pieces.js asked for (5 and 9).
   4. A PACK THAT DECLARES NO LINES loads no engine/lines.js, asks for nothing more, and saves as it did.
   5. THE LOOK, at 320, 390 and 1280 wide, in both languages, of lines in Japanese, Spanish and English: the writing, each piece's
      sound right under it and under nothing else, the meaning in the player's language to the side (or, where a long word in Latin
      letters leaves it no room, wholly below), how formal it is in words; no word cut, nothing over anything else, a line long
      enough to wrap among them, and the widest thing the rules let through. Text is put on the page as text.
   6. THE VOICE: only one on the device itself, in the language learned; Kyoko first, her better voice before the plain one; the
      novelty voices last, and used where there is nothing else. Listen, and a smaller and slower Slower.
   7. NOTHING IS SPOKEN BEFORE A TAP; closing the page, another page over it, hiding the game and leaving it each stop the voice,
      also after the late end of a line cut short.
   7b. NO SOUND IS SAID (mq-v409), in the player's own language and in these words exactly: when the voice has not begun 3 seconds
      after the press, reports an error, throws, is not there any more, or ends before it can have said the line (40 ms a letter,
      from its start or, where it told of none, from the press), at both paces. A voice that begins after that takes the words away;
      one that has not begun after 10 seconds is given up. One sentence at a time on a page; nothing speaks again by itself; no
      word of it in the game's log or on the device. The clock is this check's own (STAND), so none of it is waited for.
   8. NO VOICE: no button, one sentence, and the written sound stays; voices that arrive late bring the buttons and take the
      sentence away.
   9. NOTHING IS KEPT AND NOTHING IS ASKED FOR: the save and the storage are what they are without lines, nothing is asked of another
      site that the pack's own page does not ask for already, and the page's content rules refuse nothing.
   10. WHO TEACHES THEM MAY STAND ON PLAIN FLOOR (`floor:true` in WNPC): the letter says where a person stands and is then "." on the
      map and under him, as the game starts and after a rewind that puts him back; one who does not say so keeps the letter.

   PLANTED: see the foot of this file. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* ── A FEW LINES OF THIS CHECK'S OWN; the same data for both halves ── */
const words = (en, es) => ({ en, es });
const piece = (writing, sound, en, es, den, des, more) => Object.assign({ writing, sound, mean: words(en, es), does: words(den, des) }, more || {});
const GOOD = () => ({ v: 1,
  sets: [{ id: 'first', learn: 'ja', name: words('At the bakery', 'En la panadería'), lines: ['morning', 'bread', 'rain', 'tasty', 'certainly'] },
    { id: 'odd', learn: 'ja', name: words('Odd ones', 'Las raras'), lines: ['salt', 'long'] },
    { id: 'spanish', learn: 'es', name: words('At the counter', 'En el mostrador'), lines: ['congrats', 'where', 'days'] },
    { id: 'english', learn: 'en', name: words('On the phone', 'Por teléfono'), lines: ['sadly', 'wide'] }],
  lines: [
    { id: 'morning', learn: 'ja', parts: [['おはよう', 'ohayou'], ['ございます。', 'gozaimasu.']], mean: words('Good morning.', 'Buenos días.'), tone: 'polite' },
    { id: 'bread', learn: 'ja', parts: [['パンを', 'pan o'], ['ひとつ', 'hitotsu'], ['ください。', 'kudasai.']], mean: words('One bread roll, please.', 'Un pan, por favor.'), tone: 'polite',
      /* taken apart, its little word joined to its neighbour */
      pieces: [piece('パンを', 'pan o', 'bread', 'pan', 'What you ask for. を (o) marks it.', 'Lo que pides. を (o) lo marca.'), piece('ひとつ', 'hitotsu', 'one', 'uno', 'How many.', 'Cuántos.'), piece('ください', 'kudasai', 'please', 'por favor', 'Makes it a polite request. It comes last.', 'Lo vuelve una petición cortés. Va al final.')] },
    { id: 'rain', learn: 'ja', parts: [['雨が', 'ame ga'], ['降ったら、', 'futtara,'], ['駅まで', 'eki made'], ['いっしょに', 'issho ni'], ['歩いて', 'aruite'], ['行きたいと', 'ikitai to'], ['思っています。', 'omotte imasu.']],
      mean: words('If it rains, I would like to walk to the station with you.', 'Si llueve, me gustaría caminar contigo hasta la estación.'), tone: 'polite',
      /* cut finer than it is laid out, its little words on their own; one is read another way when it stands alone */
      pieces: [piece('雨', 'ame', 'rain', 'lluvia', 'What falls.', 'Lo que cae.'), piece('が', 'ga', 'a little word', 'una palabrita', 'Marks who or what does it.', 'Marca quién o qué lo hace.', { say: 'があ' }), piece('降ったら', 'futtara', 'if it falls', 'si cae', 'Sets the condition.', 'Pone la condición.'),
        piece('駅', 'eki', 'station', 'estación', 'The place.', 'El lugar.'), piece('まで', 'made', 'as far as', 'hasta', 'Says where it ends.', 'Dice dónde termina.'), piece('いっしょに', 'issho ni', 'together', 'juntos', 'With you.', 'Contigo.'), piece('歩いて', 'aruite', 'walking', 'caminando', 'How you go.', 'Cómo van.'),
        piece('行きたいと', 'ikitai to', 'want to go', 'querer ir', 'What is wanted.', 'Lo que se quiere.'), piece('思っています。', 'omotte imasu.', 'I am thinking', 'estoy pensando', 'Makes the wish softer.', 'Suaviza el deseo.')],
      find: { ask: words('Which piece says where you will walk to?', '¿Qué parte dice adónde van a caminar?'), piece: '駅' } },
    { id: 'tasty', learn: 'ja', parts: [['めっちゃ', 'meccha'], ['うまい！', 'umai!']], mean: words('So tasty!', '¡Qué rico!'), tone: 'casual', area: words('the hill villages', 'los pueblos del cerro') },
    { id: 'certainly', learn: 'ja', parts: [['承りました。', 'uketamawarimashita.']], mean: words('Certainly, consider it done.', 'Con mucho gusto, inmediatamente.'), tone: 'formal' },
    { id: 'salt', learn: 'ja', parts: [['塩', 'shio'], ['パン', 'pan']], say: 'しおパン', mean: words('Bread &amp; &lt;b&gt;salt&lt;/b&gt;', 'Pan &amp; &lt;b&gt;sal&lt;/b&gt;'), tone: 'casual' },
    /* a sound with nowhere to break; long words in Latin letters; and the widest thing every rule lets through */
    { id: 'long', learn: 'ja', parts: [['長い長いことば', 'nagainagaikotobanagainagaikotobanagaikot']], mean: words('A long, long word', 'Una palabra larguísima'), tone: 'casual' },
    { id: 'congrats', learn: 'es', parts: [['¡Felicitaciones!', 'feh-lee-see-tah-syoh-nehs']], mean: words('Congratulations!', '¡Felicitaciones!'), tone: 'polite' },
    { id: 'where', learn: 'es', parts: [['¿Dónde está', 'dohn-deh ehs-tah'], ['el restaurante?', 'ehl rehs-tow-rahn-teh']], mean: words('Where is the restaurant?', '¿Dónde está el restaurante?'), tone: 'polite' },
    { id: 'days', learn: 'es', parts: [['Buenos', 'bweh-nohs'], ['días.', 'dee-ahs']], mean: words('Good morning.', 'Buenos días.'), tone: 'polite' },
    { id: 'sadly', learn: 'en', parts: [['Unfortunately,', 'an-for-chu-nat-li'], ['yes.', 'yes']], mean: words('Sadly, yes.', 'Desgraciadamente, sí.'), tone: 'formal' },
    { id: 'wide', learn: 'en', parts: [['W'.repeat(16), 'W'.repeat(40)]], mean: words('W'.repeat(28), 'W'.repeat(28)), tone: 'casual', area: words('W'.repeat(28), 'W'.repeat(28)) }] });

/* ── 1 to 3, in plain node ── */
function nodeHalf() {
  const F = []; let src; try { src = read('engine/lines.js'); } catch (e) { return ['engine/lines.js is not there, so nothing about a line to learn was asked']; }
  const a = src.indexOf('lines-rules:begin'), b = src.indexOf('/* ---- lines-rules:end');
  if (a < 0 || b < a) return ['engine/lines.js does not mark where its rules begin and end, so they cannot be asked'];
  let R; try { R = vm.runInNewContext('/* ' + src.slice(a, b) + '\n;({lnFaults,LNMAX,LNKEYS})', { Object, Array, Number, String, Reflect, JSON, Set, isFinite }); } catch (e) { return ['the rules cannot run on their own: ' + e.message]; }
  const ask = f => { const g = GOOD(); if (f) f(g); const r = R.lnFaults(g); if (r.said.some(s => !s || typeof s.rule !== 'string' || typeof s.msg !== 'string')) throw new Error('a refusal has no words'); return r; };
  const said = r => r.said.map(s => s.rule + ': ' + s.msg).join(' | ');
  const all = GOOD().lines.map(l => l.id), first = GOOD().sets[0].lines, odd = GOOD().sets[1].lines.join(), PAGES = GOOD().sets.length;
  const g0 = ask();
  if (g0.said.length || g0.lines.map(l => l.id).join() !== all.join() || g0.sets.length !== PAGES || g0.sets[0].lines.join() !== first.join()) F.push('a good declaration is not taken whole: ' + (said(g0) || JSON.stringify([g0.lines.length, g0.sets.length])));
  if (g0.lines[0] && JSON.stringify(g0.lines) !== JSON.stringify(GOOD().lines)) F.push('a good line is not handed back as it was written');
  const loose = (o, at) => { if (o && typeof o === 'object') { if (!Object.isFrozen(o)) F.push('what the rules hand back can be changed afterwards, at ' + at); Object.keys(o).forEach(k => loose(o[k], at + '.' + k)); } };
  g0.lines.forEach((l, i) => loose(l, 'line ' + i)); g0.sets.forEach((l, i) => loose(l, 'set ' + i));

  const L = g => g.lines[1], S = g => g.sets[0], many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  let ran = 0; const getter = (o, k, v) => { const was = v === undefined ? o[k] : v; Object.defineProperty(o, k, { enumerable: true, configurable: true, get() { ran++; return was; } }); };
  /* the letters nobody sees, or that join, hide or turn round the ones beside them, one of each family */
  const UNSEEN = [0x7f, 0x85, 0xad, 0x34f, 0x61c, 0x115f, 0x1160, 0x17b4, 0x180b, 0x180e, 0x200b, 0x200d, 0x200f, 0x2028, 0x2029, 0x202a, 0x202e, 0x2060, 0x2066, 0x2069, 0x206f, 0x2800, 0x3164, 0xfe0f, 0xfeff, 0xffa0, 0xfff9, 0xfffb, 0xfffc, 0xfffd, 0xe000, 0xe0041, 0xe0100, 0xd800, 0xdc00];
  /* a sound question for the line `bread`, for each plant to spoil */
  const ASKS = g => (L(g).find = { ask: words('Which piece says what you want?', '¿Qué parte dice lo que quieres?'), piece: 'パンを' });
  /* [rule, what it is, plant, what goes]: 'line' the line `bread` alone; 'set' the page `first` alone; 'none' nothing but the
     thing said; 'all' everything; a number, how many lines are left */
  const P = [
    ['kind', 'a line that throws nothing at all', g => { g.lines[1] = new Proxy(L(g), { ownKeys() { throw null; } }); }, 'line'],   /* first, before any other refusal */
    ['kind', 'a line with a function in it', g => { L(g).mean.en = () => { ran++; }; }, 'line'],
    ['kind', 'a line whose tone is a getter', g => { Object.defineProperty(L(g), 'tone', { enumerable: true, get() { ran++; return 'polite'; } }); }, 'line'],
    ['kind', 'a line whose name is a getter', g => { Object.defineProperty(L(g), 'id', { enumerable: true, get() { ran++; return 'bread'; } }); S(g).lines.splice(1, 1); }, 'line'],
    ['kind', 'a line made by a class', g => { class Line { constructor(o) { Object.assign(this, o); } } g.lines[1] = new Line(L(g)); }, 'line'],
    ['kind', 'words that are a String object', g => { L(g).mean.en = new String('One bread'); }, 'line'],
    ['kind', 'a hidden key', g => { Object.defineProperty(L(g), 'html', { value: 'x', enumerable: false }); }, 'line'],
    ['kind', 'a key that is a symbol', g => { L(g)[Symbol('x')] = 'x'; }, 'line'],
    ['kind', 'a key named __proto__', g => { Object.defineProperty(L(g), '__proto__', { value: { a: 'b' }, enumerable: true }); }, 'line'],
    ['kind', 'a line that is a word', g => { g.lines[1] = 'bread'; S(g).lines.splice(1, 1); }, 'line'],
    ['kind', 'a hole in the list of lines', g => { delete g.lines[1]; S(g).lines.splice(1, 1); }, 'line'],
    ['kind', 'pieces that are not a list', g => { L(g).parts = 'パンを'; }, 'line'],
    ['kind', 'a line that throws when it is looked at', g => { g.lines[1] = new Proxy(L(g), { ownKeys() { throw new Error('no'); } }); }, 'line'],
    ['kind', 'another format', g => { g.v = 2; }, 'all'],
    ['kind', 'a format written as a word', g => { g.v = '1'; }, 'all'],
    ['kind', 'a format that is a getter', g => getter(g, 'v'), 'all'],
    ['kind', 'lines that are not a list', g => { g.lines = {}; g.sets = []; }, 'all'],
    ['kind', 'lines that are a getter', g => getter(g, 'lines'), 'all'],
    ['kind', 'pages that are not a list', g => { g.sets = {}; }, 'all'],
    ['kind', 'pages that are a getter', g => getter(g, 'sets'), 'all'],
    ['kind', 'a list with a key of its own', g => { L(g).parts.html = 'x'; }, 'line'],
    ['kind', 'words seven lists deep', g => { L(g).mean.en = [[[[[['bread']]]]]]; }, 'line'],
    ['kind', '500 words for pieces', g => { L(g).parts = many(500, () => 'x'); }, 'line'],
    ['kind', 'a line with 500 keys', g => { many(500, i => { L(g)['k' + i] = 'x'; }); }, 'line'],
    ['kind', 'a line that throws a thing which throws when it is read', g => { const bad = new Proxy({}, { get() { throw new Error('x'); }, has() { throw new Error('x'); }, getPrototypeOf() { throw new Error('x'); }, getOwnPropertyDescriptor() { throw new Error('x'); } }); g.lines[1] = new Proxy(L(g), { ownKeys() { throw bad; } }); }, 'line'],
    ['kind', 'a line that throws what looks like a refusal', g => { g.lines[1] = new Proxy(L(g), { ownKeys() { throw { rule: 'text', msg: 'x', lines: 'text' }; } }); }, 'line'],
    ['kind', 'a list of pages that throws when it is counted', g => { g.sets = new Proxy(g.sets, { getOwnPropertyDescriptor() { throw new Error('x'); } }); }, 'pages'],
    ['kind', 'a page that is a getter', g => { Object.defineProperty(g.sets, 0, { enumerable: true, get() { ran++; return GOOD().sets[0]; } }); }, 'set'],
    ['key', 'a line with a key of its own', g => { L(g).html = 'x'; }, 'line'],
    ['key', 'a meaning in a third language', g => { L(g).mean.fr = 'Un pain'; }, 'line'],
    ['key', 'a page with a key of its own', g => { S(g).run = 'x'; }, 'set'],
    ['key', 'a declaration with a key of its own', g => { g.onload = 'x'; }, 'none'],
    ['id', 'a line named with a capital', g => { L(g).id = 'Bread'; S(g).lines[1] = 'Bread'; }, 'line'],
    ['id', 'a line named as every object is', g => { L(g).id = 'constructor'; S(g).lines[1] = 'constructor'; }, 'line'],
    ['id', 'a line named prototype', g => { L(g).id = 'prototype'; S(g).lines[1] = 'prototype'; }, 'line'],
    ['id', 'a page named with a capital', g => { S(g).id = 'First'; }, 'set'],
    ['id', 'a line named with 41 letters', g => { L(g).id = 'b'.repeat(41); S(g).lines[1] = 'b'.repeat(41); }, 'line'],
    ['id', 'two lines with one name', g => { g.lines.push(Object.assign({}, g.lines[1], { mean: words('Another', 'Otro') })); }, 'none'],
    ['id', 'two pages with one name', g => { g.sets.push(Object.assign({}, g.sets[1])); }, 'none'],
    ['id', 'a page that names a line nobody wrote', g => { S(g).lines.push('ghost'); }, 'none'],
    ['id', 'a page that names a line twice', g => { S(g).lines.push('bread'); }, 'none'],
    ['learn', 'a language there is no name for', g => { L(g).learn = 'xx'; }, 'line'],
    ['learn', 'no language', g => { delete L(g).learn; }, 'line'],
    ['learn', 'a page in another language than its lines', g => { g.sets[1].learn = 'es'; }, 'odd'],
    ['tone', 'a tone there is none of', g => { L(g).tone = 'rude'; }, 'line'],
    ['tone', 'no tone', g => { delete L(g).tone; }, 'line'],
    ['count', 'a line with no pieces', g => { L(g).parts = []; }, 'line'],
    ['count', '17 pieces', g => { L(g).parts = many(17, () => ['パン', 'pan']); }, 'line'],
    ['count', 'a piece with no sound of its own', g => { L(g).parts[1] = ['ひとつ']; }, 'line'],
    ['count', '201 lines', g => { while (g.lines.length < 201) g.lines.push(Object.assign({}, g.lines[1], { id: 'l' + g.lines.length })); }, 200],
    ['count', 'a page with 41 lines', g => { S(g).lines = many(41, i => 'l' + i); g.lines.push(...many(41, i => Object.assign({}, g.lines[1], { id: 'l' + i }))); }, 'set'],
    ['count', '25 pages', g => { const n = PAGES; while (g.sets.length < 25) g.sets.push(Object.assign({}, g.sets[1], { id: 'p' + (g.sets.length - n) })); }, '24 pages'],
    ['count', 'a page with none', g => { S(g).lines = []; }, 'set'],
    ['text', 'no meaning in Spanish', g => { delete L(g).mean.es; }, 'line'],
    ['text', 'a blank meaning in English', g => { L(g).mean.en = '  '; }, 'line'],
    ['text', 'a blank sound', g => { L(g).parts[0][1] = ''; }, 'line'],
    ['text', 'a sound not in Latin letters', g => { L(g).parts[0][1] = 'ぱん'; }, 'line'],
    ['text', 'markup in a meaning', g => { L(g).mean.en = 'One <b>bread</b>'; }, 'line'],
    ['text', 'markup in the writing', g => { L(g).parts[0][0] = '<i>パン'; }, 'line'],
    ['text', 'markup in what the voice reads', g => { L(g).say = '<speak>'; }, 'line'],
    ['text', 'an opening mark alone', g => { L(g).mean.en = 'One < two'; }, 'line'],
    ['text', 'a closing mark alone', g => { L(g).mean.en = 'Two > one'; }, 'line'],
    ...UNSEEN.map(c => ['text', 'the unseen letter U+' + c.toString(16) + ' in a meaning', g => { L(g).mean.en = 'One br' + String.fromCodePoint(c) + 'ead'; }, 'line']),
    ['text', 'a writing that only looks blank', g => { L(g).parts[0][0] = '\u3164'; }, 'line'],
    ['text', 'a new line inside a meaning', g => { L(g).mean.en = 'One\nbread'; }, 'line'],
    ['text', 'a meaning of 161 letters', g => { L(g).mean.en = 'bread '.repeat(27).slice(0, 161); }, 'line'],
    ['text', 'a word of 29 letters', g => { L(g).mean.en = 'b'.repeat(29); }, 'line'],
    ...[0xa0, 0x202f, 0x2007].map(c => ['text', 'a word of 60 letters held together by the space U+' + c.toString(16) + ', where no browser breaks a row', g => { L(g).mean.en = ('bread' + String.fromCodePoint(c)).repeat(10); }, 'line']),
    ['text', 'an area of 61 letters', g => { L(g).area = words('hill '.repeat(13).slice(0, 61), 'x'); }, 'line'],
    ['text', 'a page named in 61 letters', g => { S(g).name.en = 'hill '.repeat(13).slice(0, 61); }, 'set'],
    ['text', '161 letters for the voice to read', g => { L(g).say = 'パン'.repeat(81).slice(0, 161); }, 'line'],
    ['text', 'a piece of 17 letters', g => { L(g).parts[0][0] = 'パ'.repeat(17); }, 'line'],
    ['text', 'a sound of 41 letters', g => { L(g).parts[0][1] = 'pan '.repeat(11).slice(0, 41); }, 'line'],
    ['text', 'an area in one language', g => { L(g).area = { en: 'the hills' }; }, 'line'],
    /* a line taken apart: whichever piece is bad, the line goes whole, and nobody is shown the rest of it */
    ['kind', 'pieces taken apart that are not a list', g => { L(g).pieces = 'パンを'; }, 'line'],
    ['kind', 'a piece taken apart that is a list, as a part is', g => { L(g).pieces[1] = ['ひとつ', 'hitotsu']; }, 'line'],
    ['kind', 'a getter for what a piece does', g => getter(L(g).pieces[1], 'does'), 'line'],
    ['kind', 'a getter for all the pieces', g => getter(L(g), 'pieces'), 'line'],
    ['key', 'a piece with a key of its own', g => { L(g).pieces[0].score = 'x'; }, 'line'],
    ['key', 'a piece that means something in a third language', g => { L(g).pieces[0].mean.fr = 'pain'; }, 'line'],
    ['count', 'a line taken apart in none', g => { L(g).pieces = []; }, 'line'],
    ['count', 'a line taken apart in 17', g => { L(g).parts = many(16, () => ['パン', 'pan']); L(g).pieces = many(17, () => L(g).pieces[0]); }, 'line'],
    ['text', 'a piece with no writing', g => { delete L(g).pieces[0].writing; }, 'line'],
    ['text', 'a piece that is a full stop alone', g => { L(g).pieces.push(piece('。', '.', 'x', 'x', 'x', 'x')); }, 'line'],
    ['text', 'a piece of 17 letters', g => { L(g).pieces[0].writing = 'パ'.repeat(17); }, 'line'],
    ['text', 'a piece with no sound', g => { delete L(g).pieces[0].sound; }, 'line'],
    ['text', 'a piece whose sound is three full stops, its letters with the next one', g => { L(g).pieces[0].sound = '...'; L(g).pieces[1].sound = 'pan o hitotsu'; }, 'line'],
    ['text', 'a piece whose sound is not in Latin letters', g => { L(g).pieces[0].sound = 'ぱんを'; }, 'line'],
    ['text', 'a piece whose sound has a mark no sound is written with', g => { L(g).pieces[0].sound = 'pan (o)'; }, 'line'],
    ['text', 'a piece whose sound has 42 letters, two parts in one', g => { L(g).parts = [['パンを', 'p'.repeat(21)], ['ください。', 'q'.repeat(21)]]; L(g).pieces = [piece('パンをください', 'p'.repeat(21) + 'q'.repeat(21), 'x', 'x', 'x', 'x')]; }, 'line'],
    ['text', 'markup in what the voice reads of a piece', g => { L(g).pieces[0].say = '<speak>'; }, 'line'],
    ['text', 'a piece with no meaning in Spanish', g => { delete L(g).pieces[0].mean.es; }, 'line'],
    ['text', 'a piece that means 61 letters', g => { L(g).pieces[0].mean.en = 'bread '.repeat(11).slice(0, 61); }, 'line'],
    ['text', 'markup in what a piece means', g => { L(g).pieces[0].mean.en = '<b>bread</b>'; }, 'line'],
    ['text', 'a piece that says in one language alone what it does', g => { delete L(g).pieces[2].does.en; }, 'line'],
    ['kind', 'a piece that says nothing of what it does', g => { delete L(g).pieces[2].does; }, 'line'],
    ['text', 'a piece that says in 121 letters what it does', g => { L(g).pieces[2].does.es = 'pan y '.repeat(21).slice(0, 121); }, 'line'],
    ['text', 'an unseen letter in what a piece does', g => { L(g).pieces[2].does.en = 'Pol\u200bite'; }, 'line'],
    ['text', 'a piece left out', g => { L(g).pieces.splice(1, 1); }, 'line'],
    ['text', 'two pieces in the wrong order', g => { L(g).pieces.reverse(); }, 'line'],
    ['text', 'a piece written as the line is not', g => { L(g).pieces[1].writing = 'ふたつ'; }, 'line'],
    ['text', 'a piece that sounds as the line does not', g => { L(g).pieces[1].sound = 'futatsu'; }, 'line'],
    /* the question of a line taken apart: a bad one takes the line with it, and its page of pieces too */
    ['kind', 'a question that is words and not an object', g => { ASKS(g); L(g).find = 'Which piece?'; }, 'line'],
    ['kind', 'a question that is a list of two', g => { ASKS(g); L(g).find = [L(g).find, L(g).find]; }, 'line'],
    ['kind', 'a getter for the question', g => { ASKS(g); getter(L(g), 'find'); }, 'line'],
    ['kind', 'a getter for the answer', g => { ASKS(g); getter(L(g).find, 'piece'); }, 'line'],
    ['kind', 'an answer that is a place in the line and not a writing', g => { ASKS(g); L(g).find.piece = 0; }, 'line'],
    ['kind', 'a find with no question', g => { ASKS(g); delete L(g).find.ask; }, 'line'],
    ['key', 'a question with points for it', g => { ASKS(g); L(g).find.score = 'x'; }, 'line'],
    ['key', 'a question in a third language', g => { ASKS(g); L(g).find.ask.fr = 'Quoi ?'; }, 'line'],
    ['count', 'a question for a line that is not taken apart', g => { ASKS(g); delete L(g).pieces; }, 'line'],
    ['count', 'a question for a line taken apart in one', g => { L(g).parts = [['パン。', 'Pan.']]; L(g).pieces = [piece('パン', 'pan', 'bread', 'pan', 'All of it.', 'Todo.')]; ASKS(g).piece = 'パン'; }, 'line'],
    ['text', 'a question with no Spanish', g => { ASKS(g); delete L(g).find.ask.es; }, 'line'],
    ['text', 'a question of 121 letters', g => { ASKS(g).ask.en = 'bread '.repeat(21).slice(0, 120) + '?'; }, 'line'],
    ['text', 'a question with a word of 29 letters', g => { ASKS(g).ask.es = 'p'.repeat(29); }, 'line'],
    ['text', 'markup in a question', g => { ASKS(g).ask.en = 'Which <b>piece</b>?'; }, 'line'],
    ['text', 'a question with no answer', g => { ASKS(g); delete L(g).find.piece; }, 'line'],
    ['text', 'an answer of 17 letters', g => { ASKS(g).piece = 'パ'.repeat(17); }, 'line'],
    ['id', 'an answer that is none of the pieces', g => { ASKS(g).piece = 'ふたつ'; }, 'line'],
    ['id', 'an answer that is a part of the line and no piece of it', g => { ASKS(g).piece = 'ください。'; }, 'line'],
    ['id', 'an answer that two pieces are written as', g => { L(g).parts[1] = ['パンを', 'pan o']; L(g).pieces[1] = piece('パンを', 'pan o', 'bread again', 'pan otra vez', 'The same.', 'Lo mismo.'); ASKS(g); }, 'line'],
    ['id', 'an answer that two pieces are written as, but for a full stop', g => { L(g).parts[1] = ['パンを。', 'pan o.']; L(g).pieces[1] = piece('パンを。', 'pan o', 'bread again', 'pan otra vez', 'The same.', 'Lo mismo.'); ASKS(g); }, 'line'],
    ['id', 'an answer with a comma that its piece has not', g => { ASKS(g).piece = 'パンを、'; }, 'line'],
    ['text', 'a page with a name in one language', g => { S(g).name.es = ''; }, 'set'],
  ];
  const rules = ['kind', 'key', 'id', 'learn', 'tone', 'count', 'text'];
  rules.filter(r => !P.some(p => p[0] === r)).forEach(r => F.push('no plant asks the rule ' + r));
  P.forEach(([rule, what, plant, goes]) => { let r; try { r = ask(g => { plant(g); }); } catch (e) { F.push(what + ': the rules threw, ' + e.message); return; }
    if (r.said.length !== 1 || r.said[0].rule !== rule) F.push(what + ' was to be refused once, under ' + rule + ', and was said: ' + (said(r) || 'nothing'));
    /* one that throws as it is read can be told no more than that; any other is told what is wrong */
    if (r.said.some(s => / could not be read$/.test(s.msg)) && !/ (thrown|throws|proxy)/.test(what)) F.push(what + ' is refused, and whoever wrote it is told only that it could not be read');
    if (r.said.some(s => (s.rule + ': ' + s.msg).length > 160)) F.push(what + ' is said in more letters than a warning keeps');
    const got = r.lines.map(l => l.id).join(), page = id => { const s = r.sets.find(q => q.id === id); return s ? s.lines.join() : 'no page'; }, less = all.filter(i => i !== 'bread');
    if (goes === 'line' && (got !== less.join() || page('first') !== first.filter(i => i !== 'bread').join() || page('odd') !== odd)) F.push(what + ': that line was to go alone, and what is left is ' + got + ' with the pages ' + page('first') + ' and ' + page('odd'));
    if (goes === 'set' && (!got.startsWith(all.join()) || page('first') !== 'no page' || page('odd') !== odd)) F.push(what + ': that page was to go alone, and what is left is ' + got + ' with the pages ' + page('first') + ' and ' + page('odd'));
    if (goes === 'odd' && (got !== all.join() || page('odd') !== 'no page' || page('first') !== first.join())) F.push(what + ': that page was to go alone');
    if (goes === 'none' && (got !== all.join() || page('first') !== first.join() || page('odd') !== odd || r.sets.length !== PAGES)) F.push(what + ': everything else was to stay, and what is left is ' + got + ' with ' + r.sets.length + ' pages');
    if (goes === 'pages' && (got !== all.join() || r.sets.length)) F.push(what + ': the pages were to go and every line to stay, and what is left is ' + got + ' with ' + r.sets.length + ' pages');
    if (goes === '24 pages' && (r.sets.length !== 24 || got !== all.join() || page('first') !== first.join())) F.push(what + ': 24 pages were to be left, and ' + r.sets.length + ' are');
    if (goes === 'all' && (r.lines.length || r.sets.length)) F.push(what + ': nothing was to be taken, and something was');
    if (typeof goes === 'number' && (r.lines.length !== goes || page('first') !== first.join())) F.push(what + ': ' + goes + ' lines were to be left, and ' + r.lines.length + ' are'); });
  /* what is let through at the very edge of a line taken apart */
  [['16 pieces, each as full as it may be', g => { L(g).parts = many(16, () => ['パ'.repeat(16), 'p'.repeat(40)]); L(g).pieces = many(16, () => piece('パ'.repeat(16), 'p'.repeat(40), 'bread '.repeat(10).slice(0, 59) + 'x', 'pan', 'bread '.repeat(20).slice(0, 119) + 'x', 'pan', { say: 'パ'.repeat(160) })); L(g).area = words('x', 'x'); L(g).say = 'x'; }],
    ['one piece alone', g => { L(g).parts = [['パン。', 'Pan.']]; L(g).pieces = [piece('パン', 'pan', 'bread', 'pan', 'All of it.', 'Todo.')]; }],
    ['a piece with its capital, its comma and its space elsewhere', g => { L(g).pieces[0].sound = 'Pan-o,'; }],
    ['a sound question', g => { ASKS(g); }], ['a question for a line in two pieces', g => { L(g).parts.pop(); L(g).pieces.pop(); ASKS(g); }], ['two pieces written alike, and a question that a third answers', g => { L(g).parts[1] = L(g).parts[2] = ['ひとつ', 'hitotsu']; L(g).pieces[2] = L(g).pieces[1]; ASKS(g); }],
    ['a question of 120 letters, with an answer of 16, over 16 pieces as full as they may be', g => { L(g).parts = many(16, i => [(i ? 'パ' : 'ポ').repeat(16), 'p'.repeat(40)]); L(g).pieces = many(16, i => piece((i ? 'パ' : 'ポ').repeat(16), 'p'.repeat(40), 'bread '.repeat(10).slice(0, 59) + 'x', 'pan', 'bread '.repeat(20).slice(0, 119) + 'x', 'pan', { say: 'パ'.repeat(160) }));
      const q = 'bread '.repeat(20).slice(0, 119) + '?'; L(g).find = { ask: words(q, q), piece: 'ポ'.repeat(16) }; }]].forEach(([what, f]) => { const r = ask(f); if (r.said.length || r.lines.length !== all.length) F.push(what + ' is to be let through, and was said: ' + said(r)); });
  /* what is no fault of one thing alone */
  const both = (what, plant) => { try { return ask(plant); } catch (e) { F.push(what + ': the rules threw, ' + e.message); return { lines: [], sets: [], said: [] }; } };
  { const r = both('a page whose only line was refused', g => { L(g).tone = 'rude'; g.sets.push({ id: 'one', learn: 'ja', name: words('One', 'Una'), lines: ['bread'] }); });
    if (r.sets.some(s => !s.lines.length || s.id === 'one') || r.sets.length !== PAGES || r.said.map(s => s.rule).join() !== 'tone,count') F.push('a page whose only line was refused was to go too, and be said once; the pages left are ' + r.sets.map(s => s.id + ' (' + s.lines.length + ')').join() + ', and what was said is ' + said(r));
    r.sets.forEach((s, i) => loose(s, 'page ' + i + ', a line of it refused')); }
  { /* a list far too long is refused after its first few hundred things, never copied whole first: counted, not timed */
    let reads = 0, listed = 0; const r = both('a list of 20000 words for pieces', g => { L(g).parts = new Proxy(many(20000, () => 'x'), { getOwnPropertyDescriptor(t, k) { reads++; return Reflect.getOwnPropertyDescriptor(t, k); }, ownKeys(t) { listed++; return Reflect.ownKeys(t); } }); });
    if (r.said.length !== 1 || r.said[0].rule !== 'kind' || r.lines.length !== all.length - 1) F.push('a list of 20000 words for pieces was to be refused once, under kind, and was said: ' + (said(r) || 'nothing'));
    if (reads > 1000 || listed) F.push('a list of 20000 words was read ' + reads + ' times and gone through ' + listed + ' time(s) before it was refused, and it is to be let go by its length alone'); }
  { /* a declaration bad all through does not fill the device's log, which holds 30 warnings of every kind */
    const r = both('24 pages that each name 39 lines nobody wrote', g => { g.sets = many(24, i => ({ id: 'p' + i, learn: 'ja', name: words('P', 'P'), lines: ['bread'].concat(many(39, j => 'ghost-' + i + '-' + j)) })); });
    const last = r.said[r.said.length - 1]; if (r.sets.length !== 24 || r.said.length !== 21 || !last || !/\b916 more\b/.test(last.msg)) F.push('936 refusals were to be said as the first 20 and a count of the other 916, and ' + r.said.length + ' were said, the last: ' + (last ? last.msg : 'nothing')); }
  if (ran) F.push('something written in a line was run, ' + ran + ' time(s)');
  [undefined, null, 7, 'x', [], () => { ran++; }].forEach(d => { let r; try { r = R.lnFaults(d); } catch (e) { F.push('a pack that hands ' + String(d) + ' makes the rules throw'); return; } if (r.lines.length || r.said.length !== 1) F.push('a pack that hands ' + String(d) + ' is not refused once, out loud'); });
  if (!F.length) console.log('  COUNT-ONLY: lines to learn, the rules: ' + P.length + ' bad declarations each refused under its own rule of ' + rules.length);
  return F;
}

/* ── the browser half ── */
/* engine/boot.js is handed to the page with these lines before it: after the pack's content, before the engine. One line of the
   pack is a getter and one holds markup; both are to be refused, and the getter never run. */
const PREFIX = `;(function(S){if(!S)return;window.__ran=0;
Object.defineProperty(S.lines[S.lines.length-1],"tone",{enumerable:true,get:function(){window.__ran++;return "polite";}});
if(typeof LINES==="undefined")window.LINES={v:1,sets:[],lines:[]};
LINES.sets.splice.apply(LINES.sets,[0,LINES.sets.length].concat(S.sets));LINES.lines.splice.apply(LINES.lines,[0,LINES.lines.length].concat(S.lines));
if(typeof DOCS==="undefined")window.DOCS={};
DOCS.lnfirst={title:{en:"Lines to learn",es:"Frases para aprender"},build:function(){return linesDoc("first");}};
DOCS.lnodd={title:{en:"Odd ones",es:"Las raras"},build:function(){return linesDoc("odd");}};
DOCS.lnspanish={title:{en:"Spanish",es:"Español"},build:function(){return linesDoc("spanish");}};
DOCS.lnenglish={title:{en:"English",es:"Inglés"},build:function(){return linesDoc("english");}};
DOCS.lnalone={title:{en:"A page of its own",es:"Una página propia"},build:function(){return [{p:"x"},lineBlock("morning"),lineBlock("bread")];}};
DOCS.lnlost={title:{en:"Lost",es:"Perdida"},build:function(){return linesDoc("ghost").concat([lineBlock("ghost")]);}};
DOCS.lnplain={title:{en:"Plain",es:"Simple"},build:function(){return [{p:"x"}];}};
})(window.__LNST);
`;
/* 10 · a street of the check's own with two people on it, one on plain floor and one who says nothing of it */
const STREET = `;WORLD_DEFS.lnstreet=["..........","..........","...j..k...","..........",".........."];if(!PORTALS.lnstreet)PORTALS.lnstreet={};
WNPC.lnstreet={j:{npc:"lnteacher",q:[],chat:1,still:true,floor:true},k:{npc:"lnother",q:[],chat:1,still:true}};
NPCN.en.lnteacher=NPCN.es.lnteacher="Teacher";NPCN.en.lnother=NPCN.es.lnother="Other";
`;
/* the voices standing in for the device's: a speaker that writes down what it is told, starts and ends only when asked to.
   __mute: it says nothing of starting; __late: a line cut short says it ended, a moment later, as browsers do; __fails and
   __throws: it cannot speak. `old`: a browser that tells of its voices only through onvoiceschanged.
   THE CLOCK (2026-12-28): performance.now and every wait of a second or more are this check's. __pass(ms) lets that much time go by at
   once, each wait that comes due run in its turn; __hold(true) stops the clock in between, so a slow machine adds nothing, and
   __hold(false) lets it run on. __ends(ms) ends the line after that long, or after as long as a voice takes, a tenth of a second a letter. */
const STAND = ({ vs, old }) => { const heard = [], evs = {}; let list = vs, now = null; window.__heard = heard; window.__asks = 0;
  const later = window.setTimeout.bind(window), drop = window.clearTimeout.bind(window), real = performance.now.bind(performance), waits = new Map(); let held = null, skew = 0;
  const at = () => held === null ? real() + skew : held, run = (id, t) => { waits.delete(id); drop(t.real); t.f(...t.a); }, arm = (id, t) => { t.real = later(() => { if (held === null) run(id, t); }, Math.max(0, t.at - at())); return t.real; };
  Object.defineProperty(performance, 'now', { value: at, configurable: true });
  window.setTimeout = (f, ms, ...a) => { if (!(ms >= 1000) || typeof f !== 'function') return later(f, ms, ...a); const t = { f, a, at: at() + ms }, id = arm(0, t); drop(id); waits.set(id, t); arm(id, t); return id; };
  window.clearTimeout = id => { const t = waits.get(id); if (t) { waits.delete(id); drop(t.real); } else drop(id); };
  window.__hold = on => { if (on) held = at(); else if (held !== null) { skew = held - real(); held = null; waits.forEach((t, id) => { drop(t.real); arm(id, t); }); } };
  window.__pass = ms => { const end = at() + ms, to = x => { if (held === null) skew += Math.max(0, x - at()); else held = Math.max(held, x); };
    for (;;) { const n = [...waits].filter(q => q[1].at <= end).sort((p, q) => p[1].at - q[1].at)[0]; if (!n) break; to(n[1].at); run(...n); } to(end); };
  const V = v => v.map(([name, lang, localService, uri]) => ({ name, lang, localService, voiceURI: uri || name }));
  const S = { getVoices: () => { window.__asks++; return V(list); }, get speaking() { return !!now; },
    speak(u) { if (window.__throws) throw new Error('cannot'); heard.push({ say: u.text, voice: u.voice && u.voice.name, uri: u.voice && u.voice.voiceURI, rate: u.rate, lang: u.lang });
      if (window.__fails) { u.onerror && u.onerror({ error: 'synthesis-failed' }); return; } now = u; if (!window.__mute && u.onstart) u.onstart({}); },
    cancel() { const u = now; now = null; heard.push('stop'); if (!u) return; if (window.__late) later(() => u.onend && u.onend({}), 10); else if (u.onerror) u.onerror({ error: 'interrupted' }); } };
  if (old) S.onvoiceschanged = null; else { S.addEventListener = (k, f) => { (evs[k] = evs[k] || []).push(f); }; S.removeEventListener = () => {}; }
  window.__voices = v => { list = v; (evs.voiceschanged || []).forEach(f => f({})); if (S.onvoiceschanged) S.onvoiceschanged({}); };
  window.__starts = () => { if (now && now.onstart) now.onstart({}); };
  window.__ends = ms => { const u = now; if (!u) return; window.__pass(ms === undefined ? [...u.text].length * 100 / u.rate : ms); if (now === u) now = null; if (u.onend) u.onend({}); };
  window.__breaks = () => { const u = now; now = null; if (u && u.onerror) u.onerror({ error: 'synthesis-failed' }); };
  window.__stray = () => { if (now && now.onend) now.onend({}); };   /* the line is told it ended, and it goes on */
  let hushed = null; window.__hush = on => { if (on) { hushed = list; list = []; } else list = hushed; };   /* the list is empty for a moment, and nobody is told */
  Object.defineProperty(window, 'speechSynthesis', { value: S, configurable: true }); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; };
/* what the page says when no sound came, word for word (7b) */
const SILENT = { en: 'No sound came. Check the volume, and on a phone that it is not on silent, then press Listen again. If it stays silent, quit the browser completely and open it again.',
  es: 'No se oyó nada. Revisa el volumen y, en un teléfono, que no esté en silencio; luego presiona Escuchar otra vez. Si sigue sin oírse, cierra el navegador por completo y vuelve a abrirlo.' };
const VOICES = [['Google 日本語', 'ja-JP', false], ['Kyoko (Net)', 'ja-JP', 'true'], ['Kyoko', 'ja-JP'], ['Eddy (Japanese (Japan))', 'ja-JP', true], ['O-Ren', 'ja-JP', true], ['Kyoko', 'ja_JP', true, 'plain.Kyoko'], ['Kyoko (Enhanced)', 'ja-JP', true, 'better.Kyoko'], ['Paulina', 'es-MX', true], ['Java', 'jav-ID', true]];
const NETONLY = [['Google 日本語', 'ja-JP', false], ['Paulina', 'es-MX', true]];
const declared = () => { const g = GOOD(), bad = JSON.parse(JSON.stringify(g.lines[1])), getter = JSON.parse(JSON.stringify(g.lines[1])); bad.id = 'markup'; bad.mean.en = '<img src=x onerror=alert(1)>'; getter.id = 'getter'; g.lines.push(bad, getter); g.sets[0].lines.push('markup', 'getter'); return g; };

async function open(H, o) { const { browser, file, boot } = H, pp = await browser.newPage({ viewport: { width: o.w || 390, height: 844 } }), err = [], asked = [], refused = []; let boots = ''; try { boots = read('engine/boot.js'); } catch (e) {}
  pp.on('pageerror', e => err.push(e.message.split('\n')[0]));
  pp.on('console', m => { if (/Content Security|Refused to/i.test(m.text())) refused.push(m.text().slice(0, 160)); });
  if (o.dumb) await pp.addInitScript(() => { ['speechSynthesis', 'SpeechSynthesisUtterance'].forEach(k => Object.defineProperty(window, k, { value: undefined, configurable: true })); });
  if (o.voices) await pp.addInitScript(STAND, { vs: o.voices, old: !!o.old });
  if (o.lines) await pp.addInitScript(d => { window.__LNST = d; }, declared());
  await pp.route('**', r => { const u = r.request().url(); asked.push(u); if (!u.startsWith('file://')) return r.abort();
    if ((o.lines || o.street) && /engine\/boot\.js/.test(u)) return r.fulfill({ status: 200, contentType: 'text/javascript', body: (o.lines ? PREFIX : '') + (o.street ? STREET : '') + boots });
    /* the pack's own table of lessons is set aside by its name on a page with this check's lines, as in moments.js: with one, two of these lines
       have a button to their pieces, which is asked in pieces.js, and 4a, 5 and 9 ask what stands with no such table */
    if (o.lines && /\/content\/(?:[\w-]+\/)?[\w.-]+\.js$/.test(u.split(/[?#]/)[0])) { let b = null; try { b = fs.readFileSync(decodeURIComponent(new URL(u).pathname), 'utf8'); } catch (e) { return r.continue(); }
      const c = b.replace(/^const LEARN=/gm, 'const PACKLEARN='); if (c !== b) return r.fulfill({ status: 200, contentType: 'text/javascript', body: c }); }
    return r.continue(); });
  await pp.goto('file://' + file); await boot(pp);
  return { pp, err, asked, refused }; }
/* what a save and the storage hold: read on a page with lines and on one without, and held to be the same */
const KEPT = () => { const s = { n: 'Ana', w: PL.home, d: [], v: 2, hairV: 2 }; heroName = 'Ana'; save();
  return { keys: Object.keys(localStorage).filter(k => k !== SK('log')).sort().join(), save: Object.keys(JSON.parse(localStorage.getItem(SK('1'))) || {}).sort().join(),
    back: JSON.stringify(sanitizeSave(Object.assign({}, s))), more: JSON.stringify(sanitizeSave(Object.assign({ lines: { n: 3, w: { bread: [1, 1] } } }, s))) }; };

const outside = u => !/^(file|data|blob):/.test(u);
async function plainPage(H) { const F = [], { pp, err, asked } = await open(H, {});
  const r = await pp.evaluate(() => ({ has: typeof LINES !== 'undefined', api: typeof lineBlock, said: typeof LINES !== 'undefined' && typeof LN === 'object' ? LN.said.map(q => q.rule + ': ' + q.msg) : [], n: typeof LN === 'object' ? LN.lines.length : 0 })).catch(e => ({ err: e.message }));
  const kept = r.err ? null : await pp.evaluate(KEPT).catch(e => ({ err: e.message })); await pp.close();
  const hit = asked.filter(u => /engine\/lines\.js/.test(u)).length;
  if (err.length || r.err || !kept || kept.err) F.push('the pack\'s own page threw: ' + (r.err || err[0] || kept.err));
  else if (!r.has) { if (hit || r.api !== 'undefined') F.push('this pack declares no lines and engine/lines.js was loaded all the same');
    if (kept.back !== kept.more) F.push('this pack declares no lines, and a save that says it knows some reads back differently: ' + kept.more.slice(-80)); }
  else { if (hit !== 1 || r.api !== 'function') F.push('this pack declares lines, and engine/lines.js was asked for ' + hit + ' time(s)'); if (r.said.length || !r.n) F.push('this pack\'s own lines are not all sound: ' + r.said.join(' | ')); }
  return { F, kept, has: r.has, asked: asked.map(u => u.replace(/^.*\/(?=(engine|content|vendor)\/)/, '')), out: asked.filter(outside) }; }

/* 5 · everything that can be measured of the page as it stands */
function look([L, page, wide, voice]) { const R = [], say = m => R.push(m), J = JSON.stringify, NEAR = 1.5, en = lang === 'es' ? 'es' : 'en';
  if (typeof linesDoc !== 'function') return ['the engine has no linesDoc, so there is no page to look at'];
  const SET = L.sets.find(s => s.id === page); docOpen('ln' + page); const body = document.getElementById('docBody'), paper = document.querySelector('#reader .paper').getBoundingClientRect(), cards = [...body.querySelectorAll('[data-line]')];
  const want = SET.lines; if (cards.map(c => c.dataset.line).join() !== want.join()) return ['the page shows the lines ' + cards.map(c => c.dataset.line).join() + ', and its sound ones are ' + want.join()];
  if (body.textContent.indexOf(SET.name[en]) < 0) say('the page does not say its own name in ' + en);
  const ink = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > NEAR && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > NEAR;
  /* the widest word of an element as it is drawn, and the room a line has from side to side */
  const widest = e => { const c = e.cloneNode(true); Object.assign(c.style, { display: 'inline-block', width: 'min-content', maxWidth: 'none', overflowWrap: 'normal', position: 'absolute' }); e.parentNode.append(c); const w = c.getBoundingClientRect().width; c.remove(); return w; };
  let wraps = 0, under = 0;
  cards.forEach(c => { const l = L.lines.find(q => q.id === c.dataset.line), at = 'the line ' + l.id + ' in ' + en + ' at ' + wide, ps = [...c.querySelectorAll('[data-piece]')], mean = c.querySelector('[data-mean]'), tone = c.querySelector('[data-tone]');
    if (ps.length !== l.parts.length || !mean || !tone) { say(at + ' has ' + ps.length + ' pieces of ' + l.parts.length + (mean ? '' : ', no meaning') + (tone ? '' : ', no tone')); return; }
    const W = ps.map(p => p.firstElementChild), S = ps.map(p => p.lastElementChild), w = W.map(ink), s = S.map(ink), m = ink(mean), t = ink(tone);
    [...w, ...s, m, t].forEach(q => { if (!(q.width > 2 && q.height > 5)) say(at + ' has something on it nobody can see'); });
    l.parts.forEach((p, i) => { if (W[i].textContent !== p[0] || S[i].textContent !== p[1]) say(at + ' writes ' + J([W[i].textContent, S[i].textContent]) + ' for ' + J(p));
      if (W[i].lang !== l.learn) say(at + ' does not tell a screen reader what language ' + p[0] + ' is in');
      if (s[i].top < w[i].bottom - 6 || s[i].top - w[i].bottom > 8) say(at + ': the sound ' + p[1] + ' is not right under ' + p[0]);
      if (Math.min(w[i].right, s[i].right) - Math.max(w[i].left, s[i].left) < Math.min(w[i].width, s[i].width) - NEAR) say(at + ': the sound ' + p[1] + ' does not stand under ' + p[0]);
      if (!(parseFloat(getComputedStyle(W[i]).fontSize) >= 20 && parseFloat(getComputedStyle(S[i]).fontSize) >= 13)) say(at + ' is written too small'); });
    const box = [...w, ...s]; box.forEach((a, i) => box.forEach((b, j) => { if (j > i && over(a, b)) say(at + ': two pieces are written over each other'); }));
    if (w.some(q => q.top > w[0].top + 10)) wraps++;
    if (mean.textContent !== l.mean[en]) say(at + ' says the meaning ' + J(mean.textContent)); const jaR = Math.max(...box.map(q => q.right));
    /* the meaning stands to the side. Only where a word in Latin letters and a word of the meaning cannot share a row does it stand below, and then wholly */
    const beside = m.left >= jaR + 4 && m.top <= w[0].bottom + 4, room = c.getBoundingClientRect().width, need = Math.max(...W.map(widest)) + Math.max(widest(mean), widest(tone)) + 28;
    if (l.id === 'congrats' && en === 'en' && wide === 390 && !beside) say(at + ': a single word of 16 letters is to share its row with its meaning at 390, and the meaning is not to the side');
    if (l.learn === 'ja' || need < room - 2) { if (!beside) say(at + ': the meaning is not to the side of the writing'); }
    else if (need > room + 2) { under++; if (Math.min(m.top, t.top) < Math.max(...box.map(q => q.bottom)) - NEAR) say(at + ': the meaning is written over the writing, which has no room beside it'); }
    const TW = { en: { formal: 'formal', polite: 'polite', casual: 'casual' }, es: { formal: 'formal', polite: 'cortés', casual: 'informal' } }[en][l.tone]; if (tone.textContent.toLowerCase().indexOf(TW) < 0) say(at + ' does not say in words that it is ' + l.tone + ': ' + J(tone.textContent));
    if (l.area ? tone.textContent.indexOf(l.area[en]) < 0 : /undefined|null/.test(tone.textContent)) say(at + ' does not say where it is said: ' + J(tone.textContent)); if (t.top < m.bottom - NEAR || over(t, m)) say(at + ': the tone is written over the meaning');
    [...ps.flatMap(p => [...p.children]), mean, tone, ...c.querySelectorAll('button')].forEach(e => { const r = ink(e), b = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') say(at + ': ' + J(e.textContent) + ' is cut');
      if (r.left < paper.left + 8 || r.right > paper.right - 8 || b.right > paper.right - 8) say(at + ': ' + J(e.textContent) + ' runs off the paper'); });
    /* no word broken in two: every word of the meaning and the tone stands on one row */
    [mean, tone].forEach(e => { const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) for (const q of n.data.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(n, q.index); r.setEnd(n, q.index + q[0].length); if (l.id !== 'wide' && new Set([...r.getClientRects()].map(x => Math.round(x.top))).size > 1) say(at + ': the word ' + J(q[0]) + ' is broken in two'); } });
    const bt = [...c.querySelectorAll('button')]; if (bt.length !== (voice ? 2 : 0)) { say(at + ' has ' + bt.length + ' buttons, and ' + (voice ? 'Listen and Slower are two' : 'with no voice there are none')); return; } if (!voice) return;
    bt.forEach(e => { if (e.getAttribute('aria-label') !== e.textContent + ': ' + l.mean[en]) say(at + ': a button does not tell a screen reader which line it plays: ' + J(e.getAttribute('aria-label'))); });
    const [a, b] = bt.map(e => e.getBoundingClientRect()), U = en === 'es' ? ['Escuchar', 'Más despacio'] : ['Listen', 'Slower'];
    if (bt[0].textContent !== U[0] || bt[1].textContent !== U[1]) say(at + ' has the buttons ' + bt.map(e => e.textContent).join(', ')); if (Math.abs(a.top + a.height / 2 - b.top - b.height / 2) > 3 || b.left < a.right + 6) say(at + ': Listen and Slower are not side by side');
    if (!(b.height <= a.height && parseFloat(getComputedStyle(bt[1]).fontSize) < parseFloat(getComputedStyle(bt[0]).fontSize))) say(at + ': Slower is not the smaller button'); if (a.height < 44 || b.height < 44 || a.width < 44 || b.width < 44) say(at + ' has a button smaller than a finger');
    if (a.top < Math.max(...box.map(q => q.bottom), m.bottom, t.bottom) - NEAR) say(at + ': a button stands over the words'); });
  cards.forEach((c, i) => { if (i && c.getBoundingClientRect().top < cards[i - 1].getBoundingClientRect().bottom - NEAR) say('two lines stand over each other'); });
  if (page === 'first' && wide === 390 && !wraps) say('no line of this check wraps at 390, so nothing was asked of one that does');
  if (page === 'spanish' && wide === 320 && !under) say('no line of this check is too long to share its row at 320, so nothing was asked of one that is');
  if (body.scrollWidth > body.clientWidth + 1) say('the page ' + page + ' in ' + en + ' at ' + wide + ' scrolls sideways');
  const note = [...body.querySelectorAll('.dnote')].filter(e => e.getClientRects().length); if (note.length !== (voice ? 0 : 1)) say('the page ' + page + ' in ' + en + ' ' + (voice ? 'has a voice and' : 'has no voice and') + ' shows ' + note.length + ' notes about it');
  if (!voice && note[0]) { const x = note[0].textContent; if (x.indexOf({ ja: ['Japanese', 'japonés'], es: ['Spanish', 'español'], en: ['English', 'inglés'] }[SET.learn][en === 'es' ? 1 : 0]) < 0 || (x.match(/[.!?](\s|$)/g) || []).length !== 1) say('with no voice the page does not say so in one sentence: ' + J(x)); }
  return R; }

/* 6 to 8 · the voice, in one page; each line of R is a thing wrong */
async function voice([VS, NET, SAID]) { const R = [], say = m => R.push(m), J = JSON.stringify, H = window.__heard, body = document.getElementById('docBody'), tick = () => new Promise(r => setTimeout(r, 30));
  if (typeof linesDoc !== 'function') return ['the engine has no linesDoc, so nothing can be heard'];
  const card = id => body.querySelector('[data-line="' + id + '"]'), bt = (id, i) => card(id) && card(id).querySelectorAll('button')[i], spoken = () => H.filter(h => h !== 'stop'), now = () => window.speechSynthesis.speaking;
  const warns = mqLog.filter(e => e.kind === 'lines'); if (window.__ran) say('a getter in a line was run'); if (warns.length !== 2 || warns.some(e => !e.crit || e.n !== 1) || !/^text: line markup/.test(warns[0].msg) || !/^kind: line getter/.test(warns[1].msg)) say('the two bad lines were to be said once each, critical, and the log has ' + J(warns.map(e => [e.n, e.msg])));
  if (!window.__asks) say('the device was not asked for its voices when the game started, and some browsers only fetch them once asked');
  lang = 'en'; docOpen('lnfirst'); await tick(); if (spoken().length) say('opening the page spoke before anything was tapped');
  if (!bt('rain', 0)) return R.concat('there is no Listen on the line rain');
  bt('rain', 0).click(); let h = spoken()[0]; const all = '雨が降ったら、駅までいっしょに歩いて行きたいと思っています。';
  if (!h || h.say !== all || h.voice !== 'Kyoko (Enhanced)' || h.rate !== 1 || h.lang !== 'ja-JP') say('Listen said ' + J(h) + ', and it says the whole line in Kyoko\'s better voice');
  if (bt('rain', 0).getAttribute('aria-busy') !== 'true') say('nothing shows that a line is being spoken'); window.__ends(); if (bt('rain', 0).hasAttribute('aria-busy')) say('a line that ended still shows as being spoken');
  bt('rain', 1).click(); h = spoken()[1]; if (!h || h.say !== all || !(h.rate >= 0.5 && h.rate <= 0.8)) say('Slower said ' + J(h));
  bt('bread', 0).click(); if (H.lastIndexOf('stop') !== H.length - 2) say('a second line was started over the first'); if (bt('rain', 1).hasAttribute('aria-busy')) say('a line cut short still shows as being spoken'); if (card('rain').querySelector('[role=status]').textContent) say('a line cut short by another says no sound came');
  /* 7 */
  if (!now()) say('the line bread is not being spoken'); document.getElementById('docClose').click(); await tick(); if (now()) say('closing the page left the voice speaking');
  docOpen('lnfirst'); await tick(); bt('bread', 0).click(); await tick(); docOpen('lnplain'); await tick(); if (now()) say('another page over it left the voice speaking');
  docOpen('lnfirst'); await tick(); bt('bread', 0).click(); await tick(); document.getElementById('reader').hidden = true; await tick(); if (now()) say('the page put away left the voice speaking');
  docOpen('lnfirst'); bt('bread', 0).click(); Object.defineProperty(document, 'hidden', { value: true, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); if (now()) say('hiding the game left the voice speaking');
  delete document.hidden; delete document.visibilityState; const n = spoken().length; document.dispatchEvent(new Event('visibilitychange')); await tick(); if (spoken().length !== n) say('coming back to the game spoke by itself');
  docOpen('lnfirst'); bt('bread', 0).click(); window.dispatchEvent(new Event('pagehide')); if (now()) say('leaving the game left the voice speaking');
  /* a browser says a line cut short has ended a moment later: that is not the end of the line that cut it */
  docOpen('lnfirst'); await tick(); window.__late = true; bt('rain', 0).click(); bt('bread', 0).click(); await tick(); if (!now() || bt('bread', 0).getAttribute('aria-busy') !== 'true') say('the late end of a line cut short took the line after it for ended');
  document.getElementById('docClose').click(); await tick(); if (now()) say('after the late end of a line cut short, closing the page left the voice speaking'); window.__late = false;
  /* the voice goes from the device while it speaks */
  docOpen('lnfirst'); await tick(); bt('bread', 0).click(); window.__voices(NET); if (now()) say('the voice went from the device and was left speaking, with no button to stop it'); window.__voices(VS);
  /* what the voice reads, where a line says it apart, and words that look like markup */
  docOpen('lnodd'); bt('salt', 0).click(); if (spoken().pop().say !== 'しおパン') say('a line that says how it is read was read as it is written'); const m = card('salt').querySelector('[data-mean]'); if (m.textContent !== 'Bread &amp; &lt;b&gt;salt&lt;/b&gt;' || m.children.length) say('words were put on the page as markup: ' + J(m.innerHTML));
  /* who speaks, as voices come and go */
  const who = v => { window.__voices(v); const b = bt('salt', 0); if (!b) return 'nobody'; b.click(); window.__ends(); return spoken().pop().voice; };
  [['Kyoko', VS.filter(v => v[3] !== 'better.Kyoko')], ['O-Ren', VS.filter(v => !/Kyoko/.test(v[0]))], ['Eddy (Japanese (Japan))', VS.filter(v => !/Kyoko|O-Ren/.test(v[0]))], ['nobody', NET], ['nobody', [['Java', 'jav-ID', true]]], ['nobody', [['Kyoko', 'ja-JP', 'true']]], ['nobody', []]].forEach(([want, v]) => { const got = who(v); if (got !== want) say('of the voices ' + v.map(q => q[0] + (q[2] === true ? '' : ' (not the device\'s own)')).join(', ') + ', ' + got + ' speaks, and it is ' + want); });
  const uri = v => { who(v); return (spoken().pop() || {}).uri; }, plain = ['Kyoko', 'ja-JP', true, 'plain.Kyoko'];
  if (uri([plain, ['Kyoko', 'ja-JP', true, 'voice.enhanced.ja-JP.Kyoko']]) !== 'voice.enhanced.ja-JP.Kyoko') say('Kyoko\'s better voice, told apart by its address alone, is not the one that speaks');
  if (uri([plain, ['Kyoko (Premium)', 'ja-JP', true, 'best']]) !== 'best') say('Kyoko\'s best voice, named (Premium), is not the one that speaks');
  if (who([['Kyoko', 'JA-JP', true]]) !== 'Kyoko') say('a voice whose language is written in capitals is not heard of');
  /* 8 · on any page: one sentence, whoever shows the lines; then the voices arrive */
  const notes = () => [...body.querySelectorAll('.dnote')].filter(e => e.getClientRects().length);
  for (const d of ['lnfirst', 'lnalone']) { window.__voices(NET); docOpen(d); const cs = () => [...body.querySelectorAll('[data-line]')];
    if (body.querySelectorAll('[data-line] button').length) say('with no voice of the device\'s own ' + d + ' has a button'); if (notes().length !== 1) say('with no voice ' + d + ' says so ' + notes().length + ' times'); if (cs().some(c => [...c.querySelectorAll('[data-piece]')].some(p => !p.lastElementChild.getClientRects().length))) say('with no voice the written sound went too');
    const keep = cs()[0]; window.__voices(VS); if (cs().some(c => c.querySelectorAll('button').length !== 2)) say('voices that arrived late did not bring the buttons to ' + d); if (notes().length) say('voices arrived and ' + d + ' still says there are none'); if (cs()[0] !== keep) say('voices arriving built the page again under the reader');
    const f = bt('morning', 0); if (f) { f.focus(); window.__voices(VS.slice()); if (document.activeElement !== f) say('the voices\' list read again took the keyboard\'s place away'); } }
  /* a page or a line nobody wrote */
  docOpen('lnlost'); if (!body.textContent.trim() || /undefined|null/.test(body.textContent)) say('a page of lines that are not there shows ' + J(body.textContent)); if (mqLog.filter(e => e.kind === 'lines').length !== 4) say('a page and a line nobody wrote are not each said');
  /* 7b · no sound, and the page says so. The line bread is 11 letters for the voice: 440 ms is the least it can take */
  window.__hold(true); const pass = window.__pass, starts = window.__starts, ends = window.__ends, st = (id = 'bread') => card(id).querySelector('[role=status]').textContent, busy = (id, i) => bt(id, i).hasAttribute('aria-busy'),     /* what is kept, to see that a press wrote nothing. These presses last many frames of the game, and in them an animal may be asked its
       temper for the first time: the game then draws it from the dice and keeps it (personaOf), which is the animal's doing and none of
       a press's. So the tempers are left out of what is compared, and nothing else is: from the dice 1455457060 an office dog drew his
       in the middle of these presses and this check called it a press written down. */
    calm = (k, v) => { if (k !== SK('park')) return v; try { const o = JSON.parse(v); if (!o || typeof o !== 'object' || Array.isArray(o)) return v; delete o.persona; return J(o); } catch (e) { return v; } },
    keptNow = () => [['the log', J(mqLog)]].concat(Object.keys(localStorage).sort().map(k => [k, calm(k, localStorage.getItem(k))])), kept = () => J(keptNow()), kept00 = keptNow(), kept0 = kept();
  const FLOOR = [...'パンをひとつください。'].length * 40, fresh = () => { document.getElementById('docClose').click(); docOpen('lnfirst'); window.__mute = window.__fails = window.__throws = false; };
  for (const l2 of ['en', 'es']) { lang = l2; const no = SAID[l2], at = 'in ' + l2 + ', ', is = (want, what) => { if (st() !== want) say(at + what + (want ? ' is to be said on the page as ' + J(want) + ', and the page says ' + J(st()) : ' and the page still says ' + J(st()))); };
    for (const i of [0, 1]) { const how = i ? 'the slower line ' : 'the line '; fresh();
      /* never begins: told at 3 seconds from the press, let be until 10, then given up */
      window.__mute = true; bt('bread', i).click(); if (!busy('bread', i)) say(at + how + 'does not show that it is being waited for'); pass(2999); if (st()) say(at + how + 'is said to have made no sound before 3 seconds are up'); pass(1); is(no, how + 'that has not begun after 3 seconds');
      if (busy('bread', i)) say(at + how + 'still shows as being spoken beside the words that no sound came'); if (!now()) say(at + how + 'was stopped at 3 seconds, and a voice slow to load could still begin');
      /* begins late: the words go, and it shows as spoken again until it ends */
      pass(4000); starts(); is('', how + 'began late,'); if (!busy('bread', i)) say(at + how + 'began late and does not show as being spoken'); pass(5000); if (!now()) say(at + how + 'began late and was cut off'); ends(); is('', how + 'began late and ended,'); if (busy('bread', i)) say(at + how + 'began late, ended, and still shows as being spoken');
      { const n = spoken().length; bt('bread', i).click(); pass(9999); if (!now()) say(at + how + 'was given up before 10 seconds'); pass(1); if (now()) say(at + how + 'that has not begun after 10 seconds is not given up, and may start long after the player has moved on'); is(no, how + 'given up after 10 seconds'); starts(); pass(60000); if (spoken().length !== n + 1) say(at + 'after no sound came, something spoke with no press'); }
      /* begins and ends too soon, and just not too soon */
      fresh(); bt('bread', i).click(); ends(FLOOR - 1); is(no, how + 'that ended ' + (FLOOR - 1) + ' ms after it began'); if (busy('bread', i)) say(at + how + 'ended too soon and still shows as being spoken'); pass(60000); is(no, how + 'that ended too soon, a minute later,');
      fresh(); bt('bread', i).click(); ends(FLOOR); is('', how + 'took ' + FLOOR + ' ms, which is time enough,');
      /* told of an end that is not its own, it is said and not stopped, and closing the page still stops it */
      fresh(); await tick(); bt('bread', i).click(); window.__stray(); is(no, how + 'told at once that it ended'); if (!now()) say(at + how + 'was stopped because it was told of an end too soon to be its own'); document.getElementById('docClose').click(); await tick(); if (now()) say(at + how + 'told of an end too soon went on speaking after the page was closed'); fresh(); await tick();
      /* from its own start: a voice that takes 2 seconds to begin and then ends at once has said nothing */
      window.__mute = true; bt('bread', i).click(); pass(2000); starts(); ends(5); is(no, how + 'that began after 2 seconds and ended at once');
      /* no word of its start: counted from the press */
      fresh(); window.__mute = true; bt('bread', i).click(); ends(0); is(no, how + 'that ended at once with no word of its start'); fresh(); window.__mute = true; bt('bread', i).click(); ends(FLOOR); is('', how + 'told nothing of its start and ended after ' + FLOOR + ' ms,'); pass(3000); is('', how + 'told nothing of its start and ended in good time, and 3 seconds passed,');
      /* an error, at once and after it began; and one that throws */
      fresh(); window.__fails = true; bt('bread', i).click(); is(no, how + 'that reported an error'); if (busy('bread', i)) say(at + how + 'reported an error and still shows as being spoken'); window.__fails = false; bt('bread', i).click(); is('', how + 'was spoken after all,'); pass(1500); window.__breaks(); is(no, how + 'that reported an error after it began');
      fresh(); window.__throws = true; let threw = ''; const onerr = e => { threw = e.message; e.preventDefault(); }; window.addEventListener('error', onerr); bt('bread', i).click(); window.removeEventListener('error', onerr); window.__throws = false; is(no, how + 'whose voice throws'); if (threw) say(at + how + 'broke the tap: ' + threw);
      /* the button is there and the voice is not, and no word came of its going */
      fresh(); window.__hush(true); bt('bread', i).click(); window.__hush(false); is(no, how + 'whose voice is not there any more'); }
    /* one page, one sentence: another line pressed takes it away; the same line pressed again starts its 3 seconds again */
    fresh(); window.__mute = true; bt('bread', 0).click(); pass(3000); window.__mute = false; bt('rain', 0).click(); is('', 'another line was pressed'); pass(5000); if (!now() || st('rain')) say(at + 'a line longer than the wait was cut off, or said to have made no sound: ' + J(st('rain'))); ends();
    window.__mute = true; bt('bread', 0).click(); pass(2000); bt('rain', 0).click(); pass(2000); is('', 'it was cut short before it began, another took its place,'); if (st('rain')) say(at + 'a line pressed 2 seconds ago is said to have made no sound'); pass(1000); if (st('rain') !== no) say(at + 'the second line of two pressed did not begin, and the page says ' + J(st('rain')));
    fresh(); window.__mute = true; bt('bread', 0).click(); pass(2000); bt('bread', 0).click(); pass(2999); is('', 'it was pressed again, and 3 seconds from that press are not up,'); pass(1); is(no, 'the line pressed twice that never began'); pass(6999); if (!now()) say(at + 'the wait of a first press gave up the second'); pass(1); if (now()) say(at + 'a line pressed twice is never given up');
    /* put down while it is waited for: the voice is let go, before the words and after */
    for (const ms of [1000, 4000]) { fresh(); await tick(); window.__mute = true; bt('bread', 0).click(); pass(ms); document.getElementById('docClose').click(); await tick(); if (now()) say(at + 'the page closed ' + ms / 1000 + ' seconds after a press that had brought no sound left the voice waiting to speak'); }
    fresh(); }
  if (kept() !== kept0) { const n = keptNow(), was = new Map(kept00), d = n.filter(e => was.get(e[0]) !== e[1]).map(e => e[0]).concat(kept00.filter(e => !n.some(m => m[0] === e[0])).map(e => e[0] + ' (gone)')); say('a press that brought no sound was written down by the game, under ' + J(d) + ': ' + kept().slice(-160)); } window.__fails = true; lang = 'en'; docOpen('lnfirst'); bt('bread', 0).click(); window.__voices(NET); if (st()) say('the voices went, and the page still says to check the volume and press again'); window.__voices(VS); window.__fails = false;
  document.getElementById('docClose').click(); window.__hold(false);
  window.__lnsaid = spoken().length; return R; }

function floor() { const R = [], say = m => R.push(m), w = WORLDS.lnstreet, who = n => w && w.npcs.find(q => q.npc === n), him = who('lnteacher'), oth = who('lnother');
  if (!him || !oth) return ['the street of this check has not its two people, so nothing was asked'];
  const ink = (rows, x, y) => { const c = document.createElement('canvas'); c.width = c.height = 10; const g = c.getContext('2d'); planTile(g, Object.assign({}, w, { rows }), x, y, 0, 0, 10, BASECOL); return Array.from(g.getImageData(0, 0, 10, 10).data).join(); };
  const bare = w.rows0.map(r => '.'.repeat(r.length)); if (ink(w.rows0, 3, 2) === ink(bare, 3, 2)) say('the letter of a person is drawn as plain floor here whatever is said, so nothing was asked of the map');
  const at = when => { const g = w.rows[2][3]; if (g !== '.') say(when + ', the square under a person who stands on plain floor is "' + g + '", his own letter, and not "."');
    if (ink(w.rows, 3, 2) !== ink(bare, 3, 2)) say(when + ', the map draws something under a person who stands on plain floor');
    if (him.x !== 3 || him.y !== 2 || w.grid[2][3] !== 'N') say(when + ', a person who stands on plain floor is not at his place, or his square is open: ' + [him.x, him.y, w.grid[2][3]]);
    if (w.rows[2][6] !== 'k' || oth.x !== 6 || w.grid[2][6] !== 'N') say(when + ', a person who never asked for plain floor lost his letter or his place: ' + [w.rows[2][6], oth.x, w.grid[2][6]]); };
  at('as the game starts'); w.grid[2][3] = w.rows[2][3]; him.x = 4; w.grid[2][4] = 'N'; rebuildWorld('lnstreet'); at('after a rewind'); if (w.grid[2][4] !== '.') say('after a rewind the square he had moved to is still shut');
  return R; }

async function browserHalf(H) { const p0 = await plainPage(H), F = p0.F, g = GOOD(), told = []; let looks = 0;
  if (F.length) return F;
  /* a page in each language learned, with a voice and with none. The Spanish voice is there in both lists, the English one in neither */
  const PG = ['first', 'odd', 'spanish', 'english'];
  for (const w of [320, 390, 1280]) { const { pp, err } = await open(H, { w, lines: true, voices: VOICES });
    for (const vs of [VOICES, NETONLY]) for (const l of ['en', 'es']) for (const page of PG) { const voice = vs.some(v => v[2] === true && v[1].slice(0, 3) === g.sets.find(s => s.id === page).learn + '-'); looks++;
      F.push(...await pp.evaluate(([l2, v]) => { lang = l2; window.__voices(v); }, [l, vs]).then(() => pp.evaluate(look, [g, page, w, voice])).catch(e => ['the page of lines threw: ' + e.message.split('\n')[0]])); }
    if (err.length) F.push('the page of lines threw: ' + err[0]); await pp.close(); }
  { const { pp, err, asked, refused } = await open(H, { lines: true, voices: VOICES });
    F.push(...await pp.evaluate(voice, [VOICES, NETONLY, SILENT]).catch(e => ['the page that speaks threw: ' + e.message.split('\n')[0]])); told.push(await pp.evaluate(() => window.__lnsaid).catch(() => 0));
    /* 9 */
    const kept = await pp.evaluate(KEPT).catch(e => ({ err: e.message })); ['keys', 'save', 'back', 'more'].forEach(k => { if (kept[k] !== p0.kept[k]) F.push('with lines declared, heard and closed, what is kept differs (' + k + '): ' + String(kept[k]).slice(-90) + ', and without it is ' + String(p0.kept[k]).slice(-90)); });
    const names = asked.map(u => u.replace(/^.*\/(?=(engine|content|vendor)\/)/, '')), more = names.filter(u => !p0.asked.includes(u) && u !== 'engine/lines.js'); const out = asked.filter(u => outside(u) && !p0.out.includes(u));   /* a pack may read a record of its own as it opens, lines or none: what its own page asked for is not the lines' asking */
    if (more.length || out.length) F.push('a page with lines asked for ' + [...new Set(more.concat(out))].join(', ')); if (names.filter(u => u === 'engine/lines.js').length !== 1) F.push('a pack that declares lines does not load engine/lines.js once');
    if (refused.length) F.push('the page\'s content rules refused something of the lines: ' + refused[0]); if (err.length) F.push('the page that speaks threw: ' + err[0]); await pp.close(); }
  { const { pp, err } = await open(H, { street: true }); F.push(...await pp.evaluate(floor).catch(e => ['the street with a person on plain floor threw: ' + e.message.split('\n')[0]])); if (err.length) F.push('the street with a person on plain floor threw: ' + err[0]); await pp.close(); }
  { /* a device with no speech at all: the page stands, with its sentence and no button */
    const { pp, err } = await open(H, { lines: true, dumb: true }); for (const l of ['en', 'es']) F.push(...await pp.evaluate(l2 => { lang = l2; }, l).then(() => pp.evaluate(look, [g, 'first', 390, false])).then(r => r.map(m => 'on a device that cannot speak at all: ' + m)).catch(e => ['a device with no speech threw: ' + e.message.split('\n')[0]]));
    if (err.length) F.push('a device with no speech threw: ' + err[0]); await pp.close(); }
  { /* a browser that tells of its voices the older way, and tells late */
    const { pp, err } = await open(H, { lines: true, voices: [], old: true });
    F.push(...await pp.evaluate(vs => { lang = 'en'; docOpen('lnfirst'); const n = () => document.querySelectorAll('#docBody [data-line] button').length, a = n(); window.__voices(vs); return a || !n() ? ['in a browser that tells of its voices only through onvoiceschanged, voices that arrived late brought ' + n() + ' buttons'] : []; }, VOICES).catch(e => ['the older way of telling of voices threw: ' + e.message.split('\n')[0]]));
    if (err.length) F.push('the older way of telling of voices threw: ' + err[0]); await pp.close(); }
  if (!F.length) console.log('  COUNT-ONLY: lines to learn, on pages of this check\'s own: ' + looks + ' looks measured (320, 390 and 1280, in Japanese, Spanish and English, read in English and Spanish, with a voice and without), ' + told[0] + ' lines spoken by a tap');
  return F; }
module.exports = browserHalf;
Object.assign(module.exports, { nodeHalf, open, VOICES, NETONLY, STAND, SILENT });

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
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with the lines to learn.' : 'OK — lines to learn: ' + (i >= 0 ? 'the rules, and the pages in a browser.' : 'the rules (no browser was asked; --index <shell> asks it).'));
  process.exitCode = F.length ? 1 : 0;
})();

/* PLANTED (2026-12-24, 65 faults, each alone in a copy outside the repository, run there as `node test/lib/lines.js` for the rules
   and with `--index index.html` for the rest, eight at most to a slice; every one red but the one named last):
   · the rules, 30: each of the seven made to refuse nothing, one way or several ("markup in a meaning was to be refused once, under
     text, and was said: nothing"); a getter read; what comes back left unfrozen; a refused line said again by its page; one bad
     line taking the rest down.
   · the voice: one that is not the device's own let through, and one that says only "true"; any language, or one that begins with the
     same letters; Kyoko not first, her better voice not first, the novelty voices not last; Slower as fast as Listen; a line's
     `say` not read: each by its own sentence ("of the voices …, O-Ren speaks, and it is Kyoko").
   · speaking on opening the page; going on after the page is closed, after another page, after the game is hidden; a second line
     over the first; no word when no sound came.
   · no voice: the sentence taken away, from a page of lines and from any other; said on every line; voices that arrive late unheard;
     the buttons built again under the keyboard.
   · the look: a sound moved off its piece, pieces that do not wrap, the meaning under and not to the side, a word broken in two, a
     button smaller than a finger, no tone, always English, words put on as markup.
   · a pack with no lines loading the file, one with lines not loading it, a voice kept on the device, a picture asked of another
     site, a refusal said twice: one red each.
   · FIRST GREEN, then sharpened: another page over a line being spoken (the page's own closing a moment before hid it), a line cut
     short by another saying no sound came (nobody looked at the first line's words), and a device with no speech at all (only the
     buttons were counted, and now the whole page is looked at).
   · GREEN and rightly: the getter's own refusal taken out alone. Its value is then nothing, which is refused under the same rule,
     and the getter is still never run.
   PLANTED AGAIN (2026-12-24, after two reviews): every rule taken out alone, 105 in plain node, and 40 of the voice and the look in a
   browser, five to a slice. New to this check, each red in its own sentence: an ordinary long Spanish or English word at 320 and 390
   with its meaning beside it ("the meaning is written over the writing"); 60 letters held together by spaces no browser breaks at; one
   of each family of unseen letters; a list of 20000 words read whole before it is refused; what is thrown read, and throwing again;
   936 refusals said one by one; a top list or the format behind a getter; the late end of a line cut short; a line longer than the
   wait; a slow voice stopped; a voice that fails, throws, or goes from the device as it speaks; the sentence left behind as voices
   change; leaving the game; a browser that knows only onvoiceschanged; the device never asked at the start; Kyoko's better voice told by its address or
   by (Premium); a language in capitals; a button that does not say its line. FIRST GREEN, then sharpened: the wait of a line cut short
   before it began, and the wide face for Latin letters, which only cost the meaning its place to the side.
   · GREEN and rightly, 17 of the rules: each only says less clearly what the line after it refuses (a symbol, `constructor` or
     `prototype` as a key, a gap in a list, an object where a list was meant, a page with no lines, a page's own `learn`, a line named
     twice said once), or guards what nothing here can show (a copy with no prototype).
   PLANTED AGAIN (2026-12-24, on plain floor and what is asked for, in a browser): red first with the engine as it was ("the square
   under a person who stands on plain floor is "j""), then a rewind that leaves the letter, everybody losing his letter, a rewind that
   loses the person's place. A page of lines that reads another site its own policy lets it reach is red as "a page with lines asked
   for …" in a pack that reads a record of its own as it opens, and nothing planted there is green; where the policy lets it reach
   none, it is red as refused by the page's content rules.
   PLANTED AGAIN (2026-12-28, a line taken apart, mq-v411, 20 faults in the rules, each alone in a copy outside the repository). Red first on the engine as it was, which has no
   such key: every sentence of this half. Then each refusal taken out, a limit one more or one less, the letters compared with their full stops, the writing alone compared, or the sound alone: each red. A piece
   that is a full stop alone, a sound with a mark in it and a sound too long were FIRST GREEN, refused by the comparison with the line, until each was written so that the comparison holds.
   Pieces that are one word and no list were FIRST GREEN too, refused under the same rule and told only that they could not be read, until every refusal but of what throws was asked to say what is wrong.
   PLANTED AGAIN (2026-12-28, 2c, a question for a line, mq-v412, 11 faults in the rules, each alone in a copy outside the repository, each red). Red first on the engine as it was, which has no such key. Then each refusal
   taken out, the whole of it not asked, a question for one piece let through, 121 letters and 119, an answer that two pieces are written as, one that none is, and one compared without its full stop.
   PLANTED AGAIN (2026-12-28, 7b, mq-v409, 33 faults in engine/lines.js, each alone in a copy outside the repository, every one red in
   its own sentence). Red first with the engine as it was, 56 lines. Then: said at 6 seconds, and at 2; never given up, and at 8; no least
   time, one of 60 ms a letter, one longer for the slower pace, one always counted from the press; an end with no start taken for heard;
   an error not listened to, or leaving the line shown as spoken; a throw swallowed, and let out; nothing said where the voice is gone;
   always in English; shown as spoken beside the words, or never while it is waited for; stopped at 3 seconds; a late start that leaves
   the words, is not shown, or is cut off at 10; the words left under another line, or as the voices go; the 3 and the 10 seconds not
   asking whose turn it is, nor whether the line ended; written in the log; tried again by itself; an end too soon that stops the line,
   or lets go of it; let go of once said; not stopped as the page is closed, or only while it is shown as spoken.
   PLANTED AGAIN (2026-12-29, a pack with a table of lessons of its own, three faults, each alone in a copy outside the repository, with
   `--index index.html`). Red first with this check as it was: the game's pack given a table of lessons, 62 lines, every one of them a
   button to a line's pieces, or one of the two files that come with it, where 4a, 5 and 9 ask for none; with the table set aside by
   its name on this check's pages, green, and the same 48 looks and 74 lines measured as before. Then the table declared with another
   word than `const`, which the setting aside does not read: red, the same 62, so a pack this misses is told and never passed. Then no
   table at all and the file for a line's pieces loaded all the same: red.
   PLANTED AGAIN (2026-12-30, 7b, what is kept across the presses). Red first with this check as it was, from the dice 1455457060: an animal
   drew its temper while the presses were made, and the check said a press had been written down. With the tempers left out of what is
   compared, green from the same dice. Then, each alone in a copy outside the repository, a press that brought no sound made to write: an
   entry of its own; and a word beside the tempers, in the entry that holds them. Each red, and each names the entry. */
