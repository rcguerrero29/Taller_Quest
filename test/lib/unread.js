/* A WORLD THE ENGINE BEFORE CANNOT READ (test/engine.smoke.js, the map; test/lib/diagonal.js, a single step). A check that holds this
   engine to the one before it opens a pack in both. Where the pack uses a word this engine has just learned (a kind of front piece, a
   shop's `walk`, a kind of goods), the engine before refuses that world's buildings, every one of them, so it stands none: its map
   has no buildings on it and its steps go through them, and there is nothing there to hold this engine to.
   What it takes to be let off, all of it:
     · the engine before says, in its own words, that it does not know a word;
     · whatever else it refuses is at the same building as such a word: a fault anywhere else is no new word, and lets nothing off;
     · and this engine refuses nothing.
   It ends by itself, once the engine before knows the word.
     unread(before, now)  before, now: what each says of the pack ([{rule, msg}], OUTLBAD)
       -> null, or [word, …]: the words the engine before does not know. */
'use strict';
const WORD = [/^(\S+) .*\bkind is "([a-z]+)", and a piece is /, /^(\S+) .*\bsays "([^"]+)", which .+ does not have$/, /^(\S+) .*\bgoods is "([a-z]+)": one of /];
function unread(before, now) {
  if (!Array.isArray(before) || !Array.isArray(now) || now.length || !before.length) return null;
  const at = m => String(m).split(' ')[0], news = before.map(f => WORD.map(r => r.exec(String(f.msg))).find(Boolean)).filter(Boolean), where = new Set(news.map(m => m[1]));
  return news.length && before.every(f => where.has(at(f.msg))) ? [...new Set(news.map(m => m[2]))] : null;
}
/* the rule asked of itself, wherever test/lib/diagonal.js runs: what it lets off, and what it must not */
function unreadFaults() {
  const w = { msg: 'st[7] front 3 piece 1 says "walk", which a shop does not have' }, same = { msg: 'st[7] would stand on "x" at (1,2), and a building stands on plain floor only' }, other = { msg: 'st[2] is 0.1 high' };
  return [['a new word', [w], [], 'walk'], ['a new word and what follows from it at the same building', [w, same], [], 'walk'], ['a new kind of piece', [{ msg: 'st[0] front 0 piece 2 kind is "shop", and a piece is "bay" or "wall"' }], [], 'shop'],
    ['a new kind of goods', [{ msg: 'st[7] front 3 piece 1 walk thing 2 goods is "bags": one of "bread", "cakes"' }], [], 'bags'], ['nothing refused', [], [], null], ['no new word', [same], [], null],
    ['a fault at another building beside it', [w, other], [], null], ['a pack this engine refuses too', [w], [w], null]]
    .filter(([, b, n, want]) => (r => r === null ? want !== null : r.join() !== want)(unread(b, n))).map(([what]) => 'a world the engine before cannot read: with ' + what + ', the rule says the wrong thing (test/lib/unread.js)');
}
module.exports = { unread, unreadFaults };
