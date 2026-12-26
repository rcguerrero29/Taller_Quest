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
/* WHAT A PERSON IS MADE OF THAT AN ENGINE BEFORE NEVER LEARNED (test/lib/bodies.js, rider.js, heads.js, bike-boot.js and bike-3d.js, which hold a person to the engine
   before, point by point). Each row: `what` it is, in words; `mark`, what stands in the text of an engine that learned it, asked of the older engine's own text and never of a
   version or a day; and what of him was made anew by it: `parts`, by what they are and the joint they hang from, in every way he stands but those of `posed`, which has its
   own (`joints`, where he may be of another number of pieces too); or `stands`, the ways he stands that are posed anew. `off` says all of that in words, for the line that tells it. Only that is let off, only beside an engine without
   the mark, and whoever lets it off says NOT ASKED and the words; every other part of him is held to the last bit. A row does nothing once the engine before has its mark, nor where this engine has lost it, so none can let off for good */
const LEARNED = Object.freeze([
  { what: 'a head built as a skull is, and a neck of its own', mark: /^const HEADALL=/m, off: 'his head and his neck, and all that hangs from them', joints: ['head', 'neck'], parts: / on (head|neck)$/ },
  { what: 'a hand of four fingers and a thumb that holds what it is given, and an arm that ends at it', mark: /\bconst fore=\(r,len\)/, off: 'his hands, a petal held in one, his forearms with their sleeves, and, while he pulls his hood, both arms whole from the shoulder down',
    parts: /^((skin|shirt|jacket) on (wrist|elbow)_[lr]|petal on \w+)$/, posed: { 'pulling the hood': / on (wrist|elbow|shoulder)_[lr]$/ } },
  { what: 'a rider posed by what the motorbike says of itself', mark: /^function t3PoseLaid\(/m, off: 'the whole of a person riding or getting on', stands: ['riding', 'getting on'] }]);
/* before, now: the text of each engine's engine.js and engine3d.js, one after the other -> the rows the one before never learned */
const unlearned = (before, now) => LEARNED.filter(r => r.mark.test(now) && !r.mark.test(before));
/* whether those rows let off the part called `name` ("skin on neck") of somebody standing `how` */
const letOff = (rows, name, how) => rows.some(r => { const p = r.posed && r.posed[how] || r.parts; return !!p && p.test(name); });
/* the rule asked of itself, wherever test/lib/diagonal.js runs: what it lets off, and what it must not */
function unreadFaults() {
  const w = { msg: 'st[7] front 3 piece 1 says "walk", which a shop does not have' }, same = { msg: 'st[7] would stand on "x" at (1,2), and a building stands on plain floor only' }, other = { msg: 'st[2] is 0.1 high' };
  return [['a new word', [w], [], 'walk'], ['a new word and what follows from it at the same building', [w, same], [], 'walk'], ['a new kind of piece', [{ msg: 'st[0] front 0 piece 2 kind is "shop", and a piece is "bay" or "wall"' }], [], 'shop'],
    ['a new kind of goods', [{ msg: 'st[7] front 3 piece 1 walk thing 2 goods is "bags": one of "bread", "cakes"' }], [], 'bags'], ['nothing refused', [], [], null], ['no new word', [same], [], null],
    ['a fault at another building beside it', [w, other], [], null], ['a pack this engine refuses too', [w], [w], null]]
    .filter(([, b, n, want]) => (r => r === null ? want !== null : r.join() !== want)(unread(b, n))).map(([what]) => 'a world the engine before cannot read: with ' + what + ', the rule says the wrong thing (test/lib/unread.js)')
    /* and what a person is made of: each row let off beside an engine without its mark and beside no other, and never a part no row names */
    .concat((() => { const full = 'const HEADALL=1;\nconst M=1,x=2;const fore=(r,len)=>r;\nfunction t3PoseLaid(C){}', bare = 'const T3=1;', every = ['shirt on spine', 'trousers on upleg_l', 'shoe on ankle_r', 'joint on elbow_l', 'collar on spine'], F = [], say = m => F.push('what a person is made of that the engine before never learned: ' + m + ' (test/lib/unread.js)');
      if (unlearned(bare, full).length !== LEARNED.length) say('beside an engine that learned none of it, not every row is let off');
      if (unlearned(full, full).length || unlearned(bare, bare).length || unlearned(full, bare).length) say('a row is let off beside an engine that learned it, or by one that did not');
      LEARNED.forEach((r, i) => { const left = unlearned(full.split('\n').filter((l, j) => j !== i).join('\n'), full); if (left.length !== 1 || left[0] !== r) say('beside an engine that never learned ' + r.what + ', that row alone is let off, and it was ' + left.length + ' of them'); });
      every.forEach(n => { if (letOff(LEARNED, n, 'standing')) say(n + ' is let off, and no row names it'); });
      if (!letOff(LEARNED, 'skin on neck', 'standing') || !letOff(LEARNED, 'skin on wrist_r', 'riding') || letOff([], 'skin on neck', 'standing') || letOff(LEARNED, 'shirt on shoulder_r', 'standing') || !letOff(LEARNED, 'shirt on shoulder_r', 'pulling the hood')) say('the parts let off are not the ones its rows name');
      return F; })());
}
module.exports = { unread, unreadFaults, unlearned, letOff };
