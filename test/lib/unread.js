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
    ['a new kind of goods', [{ msg: 'st[7] front 3 piece 1 walk thing 2 goods is "bags": one of "bread", "cakes"' }], [], 'bags'],
    ['a shop that opens soon', [{ msg: 'st[7] front 3 piece 1 rise is undefined, and a shop\'s rise is a number of tiles from 0.3 to 1.5' }, { msg: 'st[7] front 3 piece 1 says "soon", which a shop does not have' }], [], 'soon'],
    ['a new kind of goods in one', [{ msg: 'st[7] front 3 piece 1 is a shop that opens soon, and goods is "hats": one of "beauty", "clothes"' }], [], 'hats'], ['nothing refused', [], [], null], ['no new word', [same], [], null],
    ['a fault at another building beside it', [w, other], [], null], ['a pack this engine refuses too', [w], [w], null]]
    .filter(([, b, n, want]) => (r => r === null ? want !== null : r.join() !== want)(unread(b, n))).map(([what]) => 'a world the engine before cannot read: with ' + what + ', the rule says the wrong thing (test/lib/unread.js)')
    /* and what a person is made of: each row let off beside an engine without its mark and beside no other, and never a part no row names */
    .concat((() => { const full = 'const HEADALL=1;\nconst M=1,x=2;const fore=(r,len)=>r;\nfunction t3PoseLaid(C){}', bare = 'const T3=1;', every = ['shirt on spine', 'trousers on upleg_l', 'shoe on ankle_r', 'joint on elbow_l', 'collar on spine'], F = [], say = m => F.push('what a person is made of that the engine before never learned: ' + m + ' (test/lib/unread.js)');
      if (unlearned(bare, full).length !== LEARNED.length) say('beside an engine that learned none of it, not every row is let off');
      if (unlearned(full, full).length || unlearned(bare, bare).length || unlearned(full, bare).length) say('a row is let off beside an engine that learned it, or by one that did not');
      LEARNED.forEach((r, i) => { const left = unlearned(full.split('\n').filter((l, j) => j !== i).join('\n'), full); if (left.length !== 1 || left[0] !== r) say('beside an engine that never learned ' + r.what + ', that row alone is let off, and it was ' + left.length + ' of them'); });
      every.forEach(n => { if (letOff(LEARNED, n, 'standing')) say(n + ' is let off, and no row names it'); });
      if (!letOff(LEARNED, 'skin on neck', 'standing') || !letOff(LEARNED, 'skin on wrist_r', 'riding') || letOff([], 'skin on neck', 'standing') || letOff(LEARNED, 'shirt on shoulder_r', 'standing') || !letOff(LEARNED, 'shirt on shoulder_r', 'pulling the hood')) say('the parts let off are not the ones its rows name');
      return F; })())
    /* and a tile drawn with a part the engine before never learned */
    .concat(asideRuleFaults());
}
/* A TILE DRAWN WITH A PART THE ENGINE BEFORE NEVER LEARNED (test/lib/bike-boot.js and bike-3d.js, sentence 1 of each, which draw the pack as it ships on this engine and on
   the one before it and ask for the same 3D picture). Where a tile's shape says a word this engine has just learned (a petal: `leaf`), the engine before draws that part as something else, so
   that tile, and no other, is set aside on both: its mesh hidden for the frame and left out of the list of what the world holds. What it takes, all of it:
     · each engine's own list of what a part may say (PARTKEYS) is read off its page; one that cannot be read lets nothing off and is a red;
     · some part of the tile says a key this engine's list has and the engine before's has not. A key neither has is a pack's own marker, which nothing draws by: it lets nothing off;
     · the engine before, asked again on its own page, agrees that it does not know the tile's parts (`knows`), or it is a red;
     · the same tiles, of the same letters, stand as shapes on both pages, each in the same place, drawn in the same material (but that it may
       show both its faces: a petal is a thin sheet, seen from both) and with parts that say the same, and its parts without a new key are baked by both engines to the same bytes;
     · and the mesh this engine drew there holds every triangle of those bytes, by place, normal and colour, as many times over (a see-through part's in the see-through mesh of its own
       `a`), so a bed's kerb is still held as it is drawn, where only its petals are not. A bake of the short list alone cannot say that: the engine's way with a new part never runs in
       it. A part's second colour shades over that part's own height, so what stands beside it changes none of its bytes. The engine before is not asked, drawing the new part as another;
     · and a world with every shape in it set aside was asked nothing of its shapes, and is a red.
   Nothing here names a letter or a kind of part, and it ends by itself once the engine before has the key.
     partsPage()           evaluated in a page: stands window.__NEWPARTS there
     setAside(before, now) before, now: what __NEWPARTS.asked(ids, time) says on each page -> { red } or { news, out: {world: {"x,y": letter}}, n, letters }
     asideFaults(...)      what the two pages' __NEWPARTS.told() say of the tiles they hid, held to each other -> [red, …] */
function partsPage() {
  const N = window.__NEWPARTS = {}, D0 = Date;
  const list = () => { try { return typeof PARTKEYS === 'object' && PARTKEYS ? Object.assign({}, PARTKEYS) : null; } catch (e) { return null; } };
  const hash = a => { const b = new Uint8Array(new Float32Array(a).buffer); let h = 0x811c9dc5; for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 16777619) >>> 0; } return h.toString(16) + ':' + a.length; };
  /* the parts the pack answers for one tile, as the 3D camera asks for them (engine/engine3d.js, t3MeshTile), the clock held at `time` and handed back as it was found: a frame's own clock may be held already */
  const partsAt = (id, x, y, g, time) => { const w0 = world, was = Date; let p = null;
    try { world = id; Date = class extends D0 { constructor(...a) { super(...(a.length ? a : [time])); } static now() { return time; } };
      const v = typeof tileView === 'function' && tileView(g, 'mesh'); p = typeof v === 'function' ? v({ x, y }) : v; } catch (e) { p = null; } finally { Date = was; world = w0; }
    return Array.isArray(p) && p.length ? p : null; };
  N.asked = (ids, time) => { const W = {}; ids.forEach(id => { W[id] = []; const w = WORLDS[id]; if (!w) return;
    for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) { const g = w.grid[y][x], p = partsAt(id, x, y, g, time); if (p) W[id].push({ at: x + ',' + y, g, keys: [...new Set(p.flatMap(q => Object.keys(q)))].sort() }); } });
    return { list: list(), W }; };
  /* the shapes set aside in the world just built: hidden while draw() runs, and handed to it */
  const shapes = () => T3.group.children.filter(o => o.userData && o.userData.mesh === true && o.userData.g !== undefined);
  N.of = (id, S) => { const out = S && S.out[id]; return out ? shapes().filter(o => out[o.userData.x + ',' + o.userData.y] === o.userData.g) : []; };
  /* how many of the triangles that `kept`, a tile's parts without a new key, bake to are not in the mesh `o` drawn for it, and of how many: what is solid asked of its own mesh, what is
     see-through of the child of that `a`. A list with a new part puts these first, but the order is not asked */
  const lacks = (o, kept, at) => { let n = 0, of = 0;
    const key = (P, i) => { let s = ''; for (const A of P) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) s += A[i[c] * 3 + k] + ' '; return s; }, by = {};
    kept.forEach(p => { const a = p.a < 1 ? String(+p.a) : ''; (by[a] = by[a] || []).push(p); });
    Object.keys(by).forEach(a => { const b = t3BakeParts(by[a], tc, at), P = [b.pos, b.nor, b.col].map(q => new Float32Array(q)), bag = new Map();
      for (let i = 0; i < P[0].length / 3; i += 3) { const s = key(P, [i, i + 1, i + 2]); bag.set(s, (bag.get(s) || 0) + 1); n++; of++; }
      (a === '' ? [o] : o.children.filter(c => c.isMesh && c.userData.glass === true && String(+c.userData.a) === a)).forEach(m => { const g = m.geometry, ix = g.index, D = ['position', 'normal', 'color'].map(q => g.attributes[q].array), end = Math.min(ix ? ix.count : g.attributes.position.count, g.drawRange.start + g.drawRange.count);
        for (let i = g.drawRange.start; i + 2 < end; i += 3) { const s = key(D, [i, i + 1, i + 2].map(j => ix ? ix.getX(j) : j)), k = bag.get(s); if (k) { bag.set(s, k - 1); n--; } } }); });
    return { n, of }; };
  /* the material, the place and the turn of a tile's mesh and of each see-through one in it, but that it may show both its faces (one that shows only its backs is another material) */
  const look = o => JSON.stringify([o, ...o.children].map(m => { const t = m.material.toJSON(); ['uuid', 'metadata'].forEach(k => { delete t[k]; }); if (t.side === THREE.DoubleSide) delete t.side; return [m.visible, m.layers.mask, m.renderOrder, hash(m.matrixWorld.elements), t]; }));
  /* and what is said of them, asked while the clock is held as it was for the drawing: nowKeys, this engine's own keys; news, the ones the engine before has not */
  N.told = (id, S) => { const L = list() || {}, has = k => Object.prototype.hasOwnProperty.call(L, k), all = shapes();
    return { shapes: all.length, tiles: N.of(id, S).map(o => { const u = o.userData, p = partsAt(id, u.x, u.y, u.g, Date.now()) || [], at = { world: id, x: u.x, y: u.y }; o.updateMatrixWorld(true);
      const kept = p.filter(q => !S.news.some(k => q[k] !== undefined)), b = kept.length ? t3BakeParts(kept, tc, at) : null;
      return { at: u.x + ',' + u.y, g: u.g, knows: p.every(q => Object.keys(q).every(k => has(k) || !S.nowKeys.includes(k))), stands: hash(o.matrixWorld.elements), parts: JSON.stringify(p), kept: b ? [b.pos, b.nor, b.col, [b.top], b.span].map(hash).join() : 'none',
        look: look(o), lacks: p.length && S.news.every(has) ? lacks(o, kept, at) : null }; }) }; };
}
function setAside(before, now) {
  const ok = L => !!L && typeof L === 'object' && L.s === 'shape' && Object.keys(L).every(k => typeof L[k] === 'string');
  if (!ok(before && before.list)) return { red: 'the list of what a part may say (PARTKEYS) could not be read on the engine before, so whether it knows every part of this pack was not asked, and that is not a pass' };
  if (!ok(now && now.list)) return { red: 'this engine\'s list of what a part may say (PARTKEYS) could not be read, so whether the engine before knows every part of this pack was not asked, and that is not a pass' };
  const nowKeys = Object.keys(now.list), news = nowKeys.filter(k => !Object.prototype.hasOwnProperty.call(before.list, k)), out = {}, letters = new Set(); let n = 0;
  Object.keys(now.W).forEach(id => now.W[id].forEach(t => { if (!t.keys.some(k => news.includes(k))) return; (out[id] = out[id] || {})[t.at] = t.g; letters.add(t.g); n++; }));
  return { news, nowKeys, out, n, letters: [...letters].sort() };
}
/* one world: S, what was set aside; a, b, what this engine's page and the one before's told of it; ref, that engine's name */
function asideFaults(id, S, a, b, ref) {
  const F = [], names = r => r.tiles.map(t => t.g + ' at ' + t.at).sort().join(' '), want = Object.keys(S.out[id] || {}).map(at => S.out[id][at] + ' at ' + at).sort().join(' ');
  if (names(a) !== want || names(b) !== want) F.push(id + ': the tiles set aside are ' + (want || 'none') + ', and the shapes hidden were ' + (names(a) || 'none') + ' on this engine and ' + (names(b) || 'none') + ' on ' + ref + '\'s');
  const wrong = b.tiles.filter(t => t.knows); if (wrong.length) F.push(id + ': ' + wrong.length + ' tile(s) set aside, the first ' + wrong[0].g + ' at ' + wrong[0].at + ', and ' + ref + '\'s engine knows every part of it, so it is held as any other is');
  if (a.shapes && a.tiles.length === a.shapes) F.push(id + ': every one of its ' + a.shapes + ' tiles with a shape was set aside, so nothing of its shapes was held to ' + ref + '\'s engine');
  a.tiles.forEach(t => { const o = b.tiles.find(q => q.at === t.at); if (!o) return; const at = id + ': the tile set aside, ' + t.g + ' at ' + t.at + ', ';
    if (t.parts !== o.parts) F.push(at + 'is handed other parts than on ' + ref + '\'s engine');
    else if (t.kept !== o.kept) F.push(at + 'draws the parts both engines know differently from on ' + ref + '\'s engine');
    if (!t.lacks) F.push(at + 'could not be asked for the parts both engines know as this engine draws them, and that is not a pass');
    else if (t.lacks.n) F.push(at + 'is drawn on this engine without ' + t.lacks.n + ' of the ' + t.lacks.of + ' triangles of the parts both engines know: they are gone, moved or of another colour');
    if (t.look !== o.look) F.push(at + 'is drawn in another material, or its see-through parts elsewhere, than on ' + ref + '\'s engine');
    if (t.stands !== o.stands) F.push(at + 'stands elsewhere than on ' + ref + '\'s engine'); });
  return F;
}
/* the line that names it, or null when nothing was set aside */
const asideSaid = (S, ref) => S.n ? S.n + ' tile(s) in ' + Object.keys(S.out).map(id => id + ' (' + Object.keys(S.out[id]).length + ')').join(', ') + ', of the letter(s) ' + S.letters.join(' ') + ', set aside in the 3D camera on both engines: their shapes say ' + S.news.join(', ')
  + ', which the engine at ' + ref + ' has not in its list of what a part may say; where each stands and its other parts, as this engine draws them, are held, and so is everything else in those worlds; how the parts that say it look is not' : null;
function asideRuleFaults() {
  const old = { s: 'shape', c: 'colour' }, now = { s: 'shape', c: 'colour', leaf: 'leaf' }, W = { w: [{ at: '1,1', g: 'x', keys: ['c', 's'] }, { at: '2,1', g: 'y', keys: ['c', 'leaf', 's'] }, { at: '3,1', g: 'z', keys: ['c', 'mark', 's'] }] }, F = [];
  const say = m => F.push('a tile drawn with a part the engine before never learned: ' + m + ' (test/lib/unread.js)'), S = setAside({ list: old }, { list: now, W });
  if (S.red || S.n !== 1 || JSON.stringify(S.out) !== '{"w":{"2,1":"y"}}') say('the tile that says the new key, and it alone, is not what is set aside');
  if (setAside({ list: now }, { list: now, W }).n !== 0 || setAside({ list: now }, { list: old, W }).n !== 0) say('a tile is set aside beside an engine that knows its parts');
  [null, {}, { s: 1 }].forEach(l => { if (!setAside({ list: l }, { list: now, W }).red || !setAside({ list: old }, { list: l, W }).red) say('a list that cannot be read is no red'); });
  const t = { at: '2,1', g: 'y', knows: false, stands: '1', parts: 'p', kept: 'k', look: 'l', lacks: { n: 0, of: 9 } }, r = (more, n) => ({ shapes: n || 3, tiles: [Object.assign({}, t, more)] }), f = (a, b) => asideFaults('w', S, a, b, 'the older').length;
  if (f(r(), r()) || f(r(), r({ lacks: null }))) say('a tile set aside as it should be is a red');
  if (!f(r(), r({ knows: true })) || !f(r({}, 1), r({}, 1)) || !f(r(), r({ kept: 'j' })) || !f(r(), r({ parts: 'q' })) || !f(r(), r({ stands: '2' })) || !f(r({ lacks: { n: 1, of: 9 } }), r()) || !f(r({ lacks: null }), r()) || !f(r(), r({ look: 'm' })) || !f({ shapes: 3, tiles: [] }, r()) || !f(r(), { shapes: 3, tiles: [] })) say('one of the faults it must say is not said');
  return F;
}
module.exports = { unread, unreadFaults, unlearned, letOff, partsPage, setAside, asideFaults, asideSaid };
