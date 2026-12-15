/* A CHECK'S OWN SETTING ON A PAGE OF ITS OWN, EVEN IN A GAME THAT DECLARES THE SAME ONE — for every check that plants one of
   the engine's settings on a page of its own: test/lib/mapseam.js (the map's PLANDRAW, PLANZOOM and PLANDIRECTORY) and the
   map's PLANSCALE in test/engine.smoke.js (grep "setaside").

   A check plants its value on `window` before the game loads. A game that declares the same name at the top of one of its own
   files (`const PLANZOOM={max:6}` in its config, or let, var, function or class) puts its own in place over it: the engine
   reads the game's, and the check asks its question of a value it never planted. Seen on 2026-12-15, a copy of the public
   game whose config declared PLANZOOM {max:6}, test/lib/mapseam.js on main: seven reds that blamed the engine for the game's
   own setting ("zoom up to 3 steps through [1,1.5,2.25,3.375,5.0625,6], and it is [1, 1.5, 2.25, 3]", "PLANDIRECTORY "yes",
   which draws nothing, turned zoom on", "PLANZOOM false with the directory look still zooms, with buttons under the map"),
   and one green that asked nothing: PLANZOOM {max: 99} "held to 6" passed on the game's own 6. So, on a check's own pages and
   nowhere else:

   1 · own(target, names, fn, arg) is the page's one init script: the check's own planting, fn(arg), and then each of `names`
       it left unset put on window as undefined (the engine reads every one of them through typeof, so it reads them unset, as
       before, and a game that reads its own setting finds it unset rather than throwing), and every value kept for 3. One
       script, so nothing rests on the order the browser runs two in.
   2 · route(root, names, next, log) is the page's route. A script of the game's (any .js the page loads from file://, outside
       the engine's own folder) that declares one of `names` at its top is served with that declaration's one word renamed
       (`const PLANZOOM=` becomes `const PLANZOOM__setAside=`) and nothing else changed, so every read of the name, the
       engine's and the game's own, finds the check's value on window. Which word is the declaration is not guessed from the
       text: V8 itself (node's vm; the browser's JavaScript engine is V8 too) is asked whether the file declares the name at
       its top, and the word renamed is the first whose renaming alone leaves a file V8 reads that no longer declares it. A
       file that declares it where no one word sets it aside (declared twice), or that node cannot read, goes into log.bad in
       a sentence with its name, and is served as it is. Every other request goes to `next` unchanged; the engine's own files
       are never changed. What was set aside goes into log.done, to be said aloud.
   3 · held(page, names, where), once the page has loaded: each name is read as the engine reads it, a bare name evaluated in
       the page, and it must be the very value the check planted (or unset where it planted nothing); and read again with a
       mark of the check's own put on window for that moment, it must be the mark, so a declaration of the game's still in
       place is found even where its value happens to be the check's (both unset at load, as on the PLANSCALE page, which
       plants its values later). Where either fails (a declaration in a file this route did not serve, a script that assigns
       the name, anything 2 missed) it is a red in a sentence, "… so what this page asks of PLANZOOM was not asked", never a
       silent pass.
   4 · selfCheck() asks 2's renaming, in node alone, of small files whose answer is known: every way a file declares a name at
       its top is set aside by one word, and nothing else in it is changed (the name in a comment, a string, a property, a
       read of it, a declaration inside a block or a function); a file that declares it twice, and one node cannot read, are
       refused with a reason; a file that never declares it is left byte for byte. Its reds are the reds of whichever check
       calls it (test/lib/mapseam.js, first).

   PLANTED, each in a copy outside the repository, and each red; written here on 2026-12-15 from the runs that made this
   file, with what each printed word for word.
   · The fix undone (2 serving every file as it is), in a game that declares all three of the map's settings itself
     (`const PLANDRAW={}, PLANZOOM={max:6};` and `let PLANDIRECTORY=true;` in its config): test/lib/mapseam.js red on every
     page of its own, three times each, as "the page with a world's own drawing of its map: PLANZOOM is still declared by
     the game itself, where this page could not set it aside (it reads {"max":6}, and this check put {"max":3} on window):
     the game's own PLANZOOM is in place of the check's, so what this page asks of PLANZOOM was not asked"; and the second
     read found the one whose value was the check's own: "the page with the directory look: PLANDIRECTORY is still declared
     by the game itself, where this page could not set it aside (it reads true, and this check put true on window)". The
     same copy with the fix: green, every question asked of the check's own values, and "this game declares PLANZOOM itself
     (content/meridian/config.js, line 4): on this check's own pages it was set aside as the file was served, and the
     check's own PLANZOOM read in its place".
   · A game that assigns the setting instead of declaring it (`PLANZOOM={max:6};`), which 2 rightly leaves alone: red by 3,
     "the page with a faulty drawing of its map: PLANZOOM is {"max":6}, and this check put {"max":99} there: the game's own
     PLANZOOM is in place of the check's, so what this page asks of PLANZOOM was not asked".
   · 2 renaming the first word it finds, declaration or not: red by 4, twice. The file whose first PLANZOOM stands in a
     comment was served with the comment's word renamed ("PLANZOOM__setAside is the zoom") and its declaration left, "and it
     is" the declaration renamed; and "setaside: "var PLANZOOM = 1;\nvar PLANZOOM = 2;" was served as "var PLANZOOM__setAside
     = 1;\nvar PLANZOOM = 2;", and it is refused, with its reason".
   · The map's PLANSCALE page, the fix undone, in a game whose config says `let PLANSCALE;` (unset at load, the very value
     the page starts from, so only 3's second read can tell): test/engine.smoke.js --part map red, "the page where a pack's
     PLANSCALE was made to answer badly: PLANSCALE is still declared by the game itself, where this page could not set it
     aside (it reads unset, and this check put unset on window): the game's own PLANSCALE is in place of the check's, so
     what this page asks of PLANSCALE was not asked", beside the red that blamed the engine without it, "A pack's PLANSCALE
     that answers badly (at 1280×800): the engine's log said so 0 time(s) in 0 line(s), where once is enough". */
'use strict';
const fs = require('fs'), path = require('path'), url = require('url'), vm = require('vm'), crypto = require('crypto');

const NAME = /^[A-Za-z_$][\w$]*$/, STOP = '__setAsideStop__', SUFFIX = '__setAside';
const word = n => new RegExp('(?<![\\w$])' + n.replace(/\$/g, '\\$') + '(?![\\w$])', 'g');
const named = names => { (names || []).forEach(n => { if (typeof n !== 'string' || !NAME.test(n)) throw new Error('setaside: ' + JSON.stringify(n) + ' is not a setting\'s name'); }); return names; };

/* does V8 find `name` declared at the top of `src`? true or false; or, where node cannot read the file, why, as a string. The
   file is read whole and declared whole (that is the first thing a script does), and stopped before its first line runs */
function declares(src, name) {
  const ctx = vm.createContext({});
  try { vm.runInContext('throw ' + JSON.stringify(STOP) + ';\n' + src, ctx); }
  catch (e) { if (e !== STOP) return String(e && e.message || e).split('\n')[0]; }
  try { vm.runInContext('typeof ' + name, ctx); } catch (e) { return true; }   /* let, const, class: declared and not yet set, so reading it throws */
  return vm.runInContext('Object.prototype.hasOwnProperty.call(globalThis, ' + JSON.stringify(name) + ')', ctx) === true;   /* var, function */
}

/* `src` with its own top-level declaration of `name` set aside by one word: { src, line } (src unchanged where it declares none),
   or { bad } with the reason it cannot be */
const asked = new Map();
function setAside(src, name) {
  const key = crypto.createHash('sha1').update(name + '\0' + src).digest('hex');
  if (asked.has(key)) return asked.get(key);
  let out;
  if (!word(name).test(src)) out = { src };
  else {
    const d = declares(src, name);
    if (d === false) out = { src };
    else if (d !== true) out = { bad: 'node could not read it (' + d + '), so whether it declares ' + name + ' itself could not be asked' };
    else {
      let alias = name + SUFFIX; while (src.includes(alias)) alias += '_';
      const re = word(name); let m;
      while (!out && (m = re.exec(src))) { const s2 = src.slice(0, m.index) + alias + src.slice(m.index + name.length);
        if (declares(s2, name) === false) out = { src: s2, line: src.slice(0, m.index).split('\n').length, alias }; }
      if (!out) out = { bad: 'it declares ' + name + ' at its top where no one word can be renamed to set it aside (declared twice?)' };
    }
  }
  asked.set(key, out); return out;
}

/* 1 · the page's one init script: the check's own planting, then every name it left unset put on window as undefined, and kept */
async function own(target, names, fn, arg) {
  named(names);
  const keep = ns => { const k = {};
    ns.forEach(n => { if (!Object.prototype.hasOwnProperty.call(window, n)) window[n] = undefined; k[n] = window[n]; });
    Object.defineProperty(window, '__setAsideKept', { value: Object.freeze(k) }); };
  await target.addInitScript({ content: (fn ? '(' + fn.toString() + ')(' + JSON.stringify(arg === undefined ? null : arg) + ');\n' : '') +
    '(' + keep.toString() + ')(' + JSON.stringify(names) + ');' });
}

/* 2 · the page's route */
function route(root, names, next, log) {
  named(names);
  const eng = path.resolve(root, 'engine') + path.sep;
  return r => {
    const u = r.request().url();
    if (!u.startsWith('file://')) return next(r);
    let f; try { f = url.fileURLToPath(u.split(/[?#]/)[0]); } catch (e) { return next(r); }
    if (!/\.m?js$/.test(f) || path.resolve(f).startsWith(eng)) return next(r);
    let src; try { src = fs.readFileSync(f, 'utf8'); } catch (e) { return next(r); }
    const rel = path.relative(root, f) || f; let body = src;
    for (const n of names) { const a = setAside(body, n);
      if (a.bad) { if (log) log.bad.push(rel + ': ' + a.bad); }
      else if (a.src !== body) { body = a.src; if (log) log.done.push({ file: rel, line: a.line, name: n }); } }
    return body === src ? next(r) : r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body });
  };
}

/* 3 · each name, read as the engine reads it, is the value the check put there: [] or the reds, each a sentence */
async function held(page, names, where) {
  named(names);
  /* in the page, every name of its own begins $sa, so no setting's name is read as one of them instead of the page's. Each name
     is read twice: as it stands, and with a mark of this check's own put on window for the moment of reading it (then put
     back, in the same breath, so nothing of the page runs between), so a declaration of the game's still in place is found
     even where its value is the same as the check's at load (unset, both of them), and a check that plants the name again
     later, as the map's PLANSCALE does, would still be planting under it */
  const one = n => '(() => { let $saV, $saM; const $saN = ' + JSON.stringify(n) + ', $saMark = { mark: "setaside" }, $saHad = Object.prototype.hasOwnProperty.call(window, $saN), $saWas = window[$saN];' +
    ' try { $saV = typeof ' + n + ' === "undefined" ? undefined : ' + n + '; window[$saN] = $saMark; $saM = typeof ' + n + ' === "undefined" ? undefined : ' + n + '; }' +
    ' catch ($saE) { return { n: $saN, err: String($saE && $saE.message || $saE).slice(0, 80) }; } finally { if ($saHad) window[$saN] = $saWas; else delete window[$saN]; }' +
    ' const $saW = $saK[$saN]; return { n: $saN, shadow: $saM !== $saMark, same: Object.is($saV, $saW), v: $saSay($saV), w: $saSay($saW) }; })()';
  const say = v => v === undefined ? 'unset' : typeof v === 'function' ? 'a function' : v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).some(k => typeof v[k] === 'function') ?
    'an object of ' + Object.keys(v).join(', ') : (() => { try { return String(JSON.stringify(v)).slice(0, 60); } catch (e) { return typeof v; } })();
  const got = await page.evaluate('(() => { const $saK = window.__setAsideKept; if (!$saK) return null; const $saSay = ' + say.toString() + '; return [' + names.map(one).join(', ') + ']; })()');
  if (!got) return [where + ': the page kept no settings to hold them to (it was not given its settings by setaside\'s own()), so whether ' + names.join(', ') + ' are this check\'s own on it was not asked'];
  return got.filter(o => o.err || o.shadow || !o.same).map(o => where + ': ' + o.n + (o.err ? ' could not be read (' + o.err + ')' :
    o.shadow ? ' is still declared by the game itself, where this page could not set it aside (it reads ' + o.v + ', and this check put ' + o.w + ' on window)' :
    ' is ' + o.v + ', and this check put ' + o.w + ' there') +
    ': the game\'s own ' + o.n + ' is in place of the check\'s, so what this page asks of ' + o.n + ' was not asked');
}

/* 4 · the renaming asked of files whose answer is known: [] or the reds */
function selfCheck() {
  const F = [], N = 'PLANZOOM', A = N + SUFFIX;
  const sets = [['const PLANZOOM={max:6};', 'const ' + A + '={max:6};'], ['let PLANZOOM;', 'let ' + A + ';'], ['var PLANZOOM = 1;', 'var ' + A + ' = 1;'],
    ['function PLANZOOM() { return 1; }', 'function ' + A + '() { return 1; }'], ['class PLANZOOM {}', 'class ' + A + ' {}'],
    ['const A = 1,\n  PLANZOOM = { max: 2 };', 'const A = 1,\n  ' + A + ' = { max: 2 };'], ['const { PLANZOOM } = { PLANZOOM: 1 };', 'const { ' + A + ' } = { PLANZOOM: 1 };'],
    ['"use strict";\n/* PLANZOOM is the zoom */ const x = "PLANZOOM", o = { PLANZOOM: 2 };\nconst PLANZOOM = o.PLANZOOM;\nconst y = PLANZOOM + 1;',
      '"use strict";\n/* PLANZOOM is the zoom */ const x = "PLANZOOM", o = { PLANZOOM: 2 };\nconst ' + A + ' = o.PLANZOOM;\nconst y = PLANZOOM + 1;']];
  sets.forEach(([src, want]) => { const a = setAside(src, N);
    if (a.bad || a.src !== want) F.push('setaside: ' + JSON.stringify(src) + ' was served as ' + (a.bad ? 'it was, refused: ' + a.bad : JSON.stringify(a.src)) + ', and it is ' + JSON.stringify(want)); });
  ['/* const PLANZOOM = 1 */ const x = 1;', 'if (true) { const PLANZOOM = 1; }', 'function f() { var PLANZOOM = 1; return PLANZOOM; }', 'PLANZOOM = 3;', 'window.PLANZOOM = 3;',
    'const s = `PLANZOOM`;', 'const PLANZOOMS = 1;', 'const x = 1;'].forEach(src => { const a = setAside(src, N);
    if (a.bad || a.src !== src) F.push('setaside: ' + JSON.stringify(src) + ', which declares no PLANZOOM at its top, was served as ' + (a.bad ? 'it was, and called a red: ' + a.bad : JSON.stringify(a.src)) + ', and it is served as it is'); });
  [['var PLANZOOM = 1;\nvar PLANZOOM = 2;', /declared twice/], ['const PLANZOOM = ;', /could not read/]].forEach(([src, why]) => { const a = setAside(src, N);
    if (!a.bad || !why.test(a.bad)) F.push('setaside: ' + JSON.stringify(src) + ' was ' + (a.bad ? 'refused for another reason: ' + a.bad : 'served as ' + JSON.stringify(a.src)) + ', and it is refused, with its reason'); });
  return F;
}

module.exports = { own, route, held, selfCheck, setAside };
