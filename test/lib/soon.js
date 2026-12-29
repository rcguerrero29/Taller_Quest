'use strict';
/* A SHOP THAT OPENS SOON — the check (engine/engine.js, grep "A SHOP THAT OPENS SOON").
   Run alone: `node test/lib/soon.js [--node] [--ready] [--index <shell>] [--base <ref>] [--only rules,ground,front,goods,label,door,see,off]`.
   Every sentence it will ever ask is in SENTENCES, below, with its lane, its half (plain node, a page, or both) and the slice of the
   work that writes it; two more are held by checks of their own and named there. The words are the sentences' own, so they are not
   said again here.

   A SENTENCE NOBODY HAS WRITTEN IS A FAULT, NOT YET, and so is a rule of the table nobody has built: the run is red until there is none,
   so none can be forgotten. `--ready` asks the written ones alone, for the days the front is being built: it says aloud, one by one,
   what is NOT YET and how many, and is red only for what is written and wrong. The build check must run it WITHOUT `--ready`.
   Each rule is asked for its whole message, and that nothing else is named beside it. */
const path = require('path'), fs = require('fs'), vm = require('vm');
const walkin = require('./walkin.js'), parts = require('./parts.js'), { building, WALK, turned, backward, loadEngine, ROWS, pt, sq, fromTree, fromGit } = walkin, clone = v => JSON.parse(JSON.stringify(v));
const LANES = ['rules', 'ground', 'front', 'goods', 'label', 'door', 'see', 'off'];

/* ── the check's own two fronts, one of each look, in the middle of the south side of walkin.js's building: 7.75 wide from x 8 to 15.75, the door at (12,14).
   The side runs from its east end to its west, so the piece written first is the east one ── */
const GLASS = { kind: 'shop', w: 7.75, name: 'PRIMERA', c: '#E6BD8E', soon: { door: [12, 14], goods: 'beauty', windows: 'glass', top: 'flat', deep: 5.5, h: 4.9, awn: '#3B3835', wood: '#2B2825', board: '#5A2F45' } };
const ARCHES = { kind: 'shop', w: 7.75, rise: 0.6, name: 'SEGUNDA', c: '#FFE7C6', roof: '#A67B58', soon: { door: [12, 14], goods: 'clothes', h: 4.6, awn: '#33363B' } };
const fronted = p => { const b = building(null); b.roof.wall = 0.3; b.fronts[0].pieces = [{ kind: 'wall', w: 3.25 }, clone(p), { kind: 'wall', w: 3 }]; return b; };
const ask = (E, o, rows) => E.outlineFaults({ t: [o].flat() }, { t: rows || ROWS }, []);
/* one call, stopped if it does not come back: a size counted out square by square would never end, and a check that never ends is no red */
const timed = f => vm.runInNewContext('f()', { f }, { timeout: 20000 });

/* ── R1 · each rule on its own plant: [what is wrong, the change to a good front, the whole of what is named]. `<P>` as in the messages ── */
const P_ = 'front 0 piece 1 is a shop that opens soon, and ', HERE = 'front 0 piece 1 ';
const on = base => f => () => { const b = fronted(base), p = b.fronts[0].pieces[1]; const r = f(p.soon, p, b); return r || b; }, G = on(GLASS), A = on(ARCHES);
const UNREAD = '<P>soon cannot be read as it is written: each field is a plain value of its own', thrower = () => { throw new Error('read'); };
const getter = (o, k, get) => { delete o[k]; Object.defineProperty(o, k, { enumerable: true, configurable: true, get }); };
/* every number here is written out by hand, each look's own two with them: how near an end its door may stand, and how low it may be */
const rules = () => { const J = 1.4, LO = 4.3; return [
  ...[['3', 3], ['1e+300', 1e300], ['null', null], ['true', true], ['"yes"', 'yes'], ['[]', []], ['[12,14]', [12, 14]], ['NaN', NaN]].map(([w, v]) => ['soon is ' + w, A((k, p) => { p.soon = v; }), '<P>soon is ' + w + ': it is an object']),
  ['a field it does not have', A(k => { k.size = 2; }), '<P>soon says "size", which it does not have'], ['a field by a name every object has', A(k => { k.constructor = 1; }), '<P>soon says "constructor", which it does not have'],
  ['a field that is there and says nothing', A(k => { k.size = undefined; }), '<P>soon says "size", which it does not have'],
  ['a label of its own', A(k => { k.label = 2; }), '<P>soon says "label": its label is as wide as its doors, and no front chooses its size'],
  ['wide', A(k => { k.wide = 2; }), '<P>soon says "wide": its doors are 1 square wide'], ['doors', A(k => { k.doors = 1.5; }), '<P>soon says "doors": its doors are 1 square wide'], ['slant', A(k => { k.slant = 0.1; }), '<P>soon says "slant": its label is straight'],
  ['a door it only inherits', A((k, p) => { const { door, ...own } = k; p.soon = Object.assign(Object.create({ door }), own); }), '<P>soon only inherits its door: each field is its own'],
  ['a colour it only inherits', A((k, p) => { p.soon = Object.assign(Object.create({ awn: '#112233' }), { door: k.door, goods: k.goods }); }), '<P>soon only inherits its awn: each field is its own'],
  /* what cannot be read is refused and never an error */
  ['a door that throws when it is read', A(k => getter(k, 'door', thrower)), UNREAD], ['a top that throws when it is read', G(k => getter(k, 'top', thrower)), UNREAD], ['a height worked out when it is read', A(k => getter(k, 'h', () => 4.6)), UNREAD],
  ['a door no copy of it would hold', A(k => Object.defineProperty(k, 'door', { enumerable: false, value: [12, 14] }) && undefined), UNREAD],
  ['a soon that throws when it is read', A((k, p) => getter(p, 'soon', thrower)), UNREAD], ['a soon its piece only inherits', A((k, p, b) => { const { soon, ...own } = p; b.fronts[0].pieces[1] = Object.assign(Object.create({ soon }), own); }), UNREAD],
  ['a door inherited that throws', A((k, p) => { const o = {}; getter(o, 'door', thrower); p.soon = Object.assign(Object.create(o), { goods: 'clothes' }); }), UNREAD],
  ['goods that cannot be shown', A(k => { k.goods = Object.create(null); }), UNREAD], ['a soon that answers nothing', A((k, p) => { p.soon = new Proxy({}, { ownKeys: thrower, get: thrower, has: thrower, getOwnPropertyDescriptor: thrower }); }), UNREAD],
  ['walk beside soon', () => { const b = building(WALK); b.fronts[0].pieces[1].soon = clone(ARCHES.soon); return b; }, HERE + 'says both walk and soon: a shop is walked into or opens soon, never both'],
  ...[['bay', 3], ['niche', 2], ['portal', 3], ['gate', 3, { lift: 1 }], ['fan', 3], ['wall', 3]].map(([kind, w, more]) => ['soon on a ' + kind, () => { const b = building(null); b.fronts[0].pieces = [Object.assign({ kind, w, soon: clone(ARCHES.soon) }, more), { kind: 'wall', w: 14 - w }]; return b; }, 'front 0 piece 0 says "soon", which a ' + kind + ' does not have']),
  ['soon on an arch', () => { const b = building(null); b.fronts[0].pieces = [{ kind: 'arch', w: 4, soon: clone(ARCHES.soon) }, { kind: 'wall', w: 10 }]; return b; }, 'front 0 piece 0 says "soon", which an arch does not have'],
  /* the door */
  ...[['undefined', undefined], ['null', null], ['[12.5,14]', [12.5, 14]], ['[12]', [12]], ['[12,14,1]', [12, 14, 1]], ['[1e+300,14]', [1e300, 14]], ['"12,14"', '12,14'], ['[object Object]', {}]].map(([w, v]) => ['a door that is ' + w, A(k => { k.door = v; }), '<P>door is ' + w + ': a square of the world, [x,y] in whole numbers']),
  ['no door', A(k => { delete k.door; }), '<P>door is undefined: a square of the world, [x,y] in whole numbers'],
  ['a door a row out', A(k => { k.door = [12, 15]; }), '<P>its door (12,15) is not a square whose middle side 2 runs through'], ['a door a row in', G(k => { k.door = [12, 13]; }), '<P>its door (12,13) is not a square whose middle side 2 runs through'],
  ['a side between two rows', A((k, p, b) => { b.pts = [[5, 5], [19, 5], [19, 14], [5, 14]]; }), '<P>its door (12,14) is not a square whose middle side 2 runs through'],
  ...[8, 7, 15, 999999].map(x => ['with arches, a door at ' + x, A(k => { k.door = [x, 14]; }), '<P>its door (' + x + ',14) stands nearer than 0.6 to the end of its front']),
  ...[8, 9, 14].map(x => ['with glass, a door at ' + x, G(k => { k.door = [x, 14]; }), '<P>its door (' + x + ',14) stands nearer than ' + J + ' to the end of its front']),
  ['a slanted side', A((k, p, b) => { b.pts = [[5, 5], [19, 5], [19, 14.5], [5, 13.5]]; b.fronts[0].pieces[2].w = Math.hypot(14, 1) - 11; }), '<P>side 2 runs along neither x nor y'],
  /* what is seen of it */
  ['goods nobody makes', A(k => { k.goods = 'hats'; }), '<P>goods is "hats": one of "beauty", "clothes"'], ['no goods', G(k => { delete k.goods; }), '<P>goods is undefined: one of "beauty", "clothes"'], ['goods in a list', G(k => { k.goods = ['beauty']; }), '<P>goods is [beauty]: one of "beauty", "clothes"'],
  ['windows nobody builds', A(k => { k.windows = 'round'; }), '<P>windows is "round": one of "arches", "glass"'], ['windows in a list', G(k => { k.windows = ['glass']; }), '<P>windows is [glass]: one of "arches", "glass"'], ['windows by a name every object has', A(k => { k.windows = 'constructor'; }), '<P>windows is "constructor": one of "arches", "glass"'], ['windows null', A(k => { k.windows = null; }), '<P>windows is null: one of "arches", "glass"'],
  ['a top nobody builds', A(k => { k.top = 'dome'; }), '<P>top is "dome": one of "tiles", "flat"'],
  ...[['glass under tiles', G((k, p) => { k.top = 'tiles'; p.rise = 0.6; }), 'glass', 'tiles'], ['glass that says no top', G((k, p) => { delete k.top; p.rise = 0.6; }), 'glass', 'tiles'], ['arches under a flat top', A((k, p) => { k.top = 'flat'; delete p.rise; }), 'arches', 'flat']]
    .map(([why, f, w, t]) => [why, f, '<P>its windows are "' + w + '" and its top "' + t + '": the two that go together are glass with flat, and arches with tiles']),
  ['a rise under tiles past its most', A((k, p) => { p.rise = 2; }), HERE + 'rise is 2, and a shop\'s rise is a number of tiles from 0.3 to 1.5'], ['tiles and no rise', A((k, p) => { delete p.rise; }), HERE + 'rise is undefined, and a shop\'s rise is a number of tiles from 0.3 to 1.5'],
  ...[0.6, 'x', null, 1e300].map(v => ['a flat top and a rise of ' + v, G((k, p) => { p.rise = v; }), '<P>it says rise, and a flat top has none']),
  ...[['9', 9], ['3.7', 3.7], ['"tall"', 'tall'], ['1e+300', 1e300], ['null', null], ['NaN', NaN]].map(([w, v]) => ['with arches, h ' + w, A(k => { k.h = v; }), '<P>h is ' + w + ': a number of tiles from 3.8 to 6']),
  ...[['6.1', 6.1], ['3.3', 3.3]].map(([w, v]) => ['with glass, h ' + w, G(k => { k.h = v; }), '<P>h is ' + w + ': a number of tiles from ' + LO + ' to 6']),
  ...[['2', 2], ['8.5', 8.5], ['5.3', 5.3], ['1e+300', 1e300], ['Infinity', Infinity], ['"5"', '5'], ['null', null]].map(([w, v]) => ['deep ' + w, G(k => { k.deep = v; }), '<P>deep is ' + w + ': a number of tiles from 3 to 8, on a half tile']),
  ...['awn', 'wood', 'board'].flatMap(q => [['black', '"black"'], ['<b>', '"<b>"'], ['#abc', '"#abc"'], ['#AABBCCDD', '"#AABBCCDD"'], [null, 'null'], [0, '0']].map(([v, w]) => [q + ' ' + w, G(k => { k[q] = v; }), '<P>' + q + ' is ' + w + ', not #rrggbb'])),
  ['a board over arches', A(k => { k.board = '#5A2F45'; }), '<P>it says board, which only a glass front has'],
  /* and what the shop of the old kind is refused for, this one is too */
  ['a name with a letter the sign has not', A((k, p) => { p.name = 'SEGUNDA?'; }), null, m => m.startsWith('t[0] ' + HERE + 'name holds "?", and the sign has a shape for ')], ['no name', G((k, p) => { delete p.name; }), HERE + 'name is undefined, and a shop\'s name is a word in capitals'],
  ['a building not 2 tiles deep behind it', A((k, p, b) => { b.pts = [[5, 13], [19, 13], [19, 14.5], [5, 14.5]]; }), HERE + 'is a shop, and the building is not 2 tiles deep behind the whole of it: its room would stand out of the back'],
  ['a roof with a ledge', A((k, p, b) => { b.roof = { kind: 'flat', ledge: { out: 0.3, thick: 0.3 } }; }), HERE + 'is a shop, with a roof of its own, and the building\'s roof says a ledge, which would run across it'],
  ['urns at the end where it stands', A((k, p, b) => { b.fronts[0].urns = true; b.fronts[0].pieces = [p, { kind: 'wall', w: 6.25 }]; }), 'front 0 says urns, which stand on the roofline at its two ends, and piece 0 is a shop', m => m.includes('front 0 says urns, which stand on the roofline at its two ends, and front 0 piece 0 is a shop')],
  ['a shop 1e300 wide', A((k, p) => { p.w = 1e300; }), HERE + 'w is 1e+300, and a shop is from 6 to 12 tiles wide']]; };
/* the rules of the same table that are not built yet: [the slice, what must be refused, its words]. Each becomes a row above */
const RULESLATER = [
  [7, 'a front, its height said or its building\'s, under the least for its windows', '<P>its front is 4.2 tall, and with glass it needs 4.3 or more'], [7, 'a front lower than its building', '<P>its front is 4 tall, and its building 4.2: it is as tall or taller'],
  [7, 'a low wall that would stand through its roof', '<P>the building\'s low wall, 0.3 high, would stand through its roof: h of N or more'], [7, 'with deep, a block that does not lie in the building', '<P>its walls would stand out of the building'],
  [7, 'with deep, a roof its room could not be cut from', '<P>its building\'s roof is not a flat one with a low wall, which its room could be cut from'], [7, 'with deep, the ground of two shops', 'its room would stand in the room of another shop of this building'],
  [7, 'a name longer than its own front has room for', 'the sentence there is, with its own number'],
  [6, 'the two squares before the door, no plain floor', 't[0] has a shop that opens soon by the square (12,14), and (12,15) before its doors is not plain floor'], [6, 'another building on them', 't[0] has a shop that opens soon by the square (12,14), and t[1] stands in front of its doors']];

function askRules({ E, F, say }) { const R = 'R1 · the rules: ', L = rules(), was = F.length;
  for (const [why, make, want, how] of L) { const words = want && 't[0] ' + want.replace('<P>', P_); let got; try { const b = make(); got = timed(() => ask(E, b)); } catch (e) { F.push(R + why + (/timed out/.test(e.message) ? ' is not refused at once: the engine was still counting after 20 s' : ' throws: ' + e.message)); continue; }
    if (got.length !== 1 || got[0].rule !== 'front' || !(how ? how(got[0].msg) : got[0].msg === words)) F.push(R + why + ' is not refused in its own words alone, ' + JSON.stringify(words || String(how)) + ': it named ' + (got.map(f => f.rule + ' (' + f.msg + ')').join('; ') || 'nothing')); }
  if (F.length === was) say.push('R1: ' + L.length + ' plants each named their own rule and no other'); }

/* ── R2 · the good ones, on four sides and both ways round, and where they are said to lie, worked out here by hand and turned ── */
const swept = L => L.map(p => p.map(v => +v.toFixed(6)).join()).sort().join(' ');
const GOOD = { 'with glass': GLASS, 'with arches': ARCHES, 'with arches, saying what is left out anyway': Object.assign({}, ARCHES, { soon: Object.assign({ windows: 'arches', top: 'tiles', deep: 3, wood: '#223344' }, ARCHES.soon) }), 'with glass, saying only what it must': { kind: 'shop', w: 7.75, name: 'PRIMERA', soon: { door: [12, 14], goods: 'clothes', windows: 'glass', top: 'flat', h: 6 } },
  'with arches, saying only what it must': { kind: 'shop', w: 7.75, rise: 0.6, name: 'SEGUNDA', soon: { door: [12, 14], goods: 'beauty' } } };
/* a colour is written in small letters or large, as today's rule for a shop's own takes it */
GOOD['with glass, its colours in small letters'] = Object.assign(clone(GLASS), { c: '#e6bd8e', soon: Object.assign({}, GLASS.soon, { awn: '#3b3835', wood: '#2b2825', board: '#5a2f45' }) });
/* as near an end as a door may stand: the squares either side of these are refused, in R1 */
[[GLASS, 10], [GLASS, 13], [ARCHES, 9], [ARCHES, 14]].forEach(([p, x]) => { const q = clone(p); q.soon.door = [x, 14]; GOOD[(p === GLASS ? 'with glass' : 'with arches') + ', its door at ' + x] = q; });
function askGood({ E, F, say }) { const R = 'R2 · the good ones: ', was0 = F.length; let n = 0;
  for (const [nm, p] of Object.entries(GOOD)) for (let k = 0; k < 4; k++) for (const back of [false, true]) { const b0 = turned(fronted(p), k), b = back ? backward(b0) : b0, at = nm + ', side ' + k + (back ? ', the ring the other way' : ''), x = p.soon.door[0]; n++;
    let got, L; try { got = timed(() => ask(E, b)); } catch (e) { F.push(R + at + ' throws: ' + e.message); continue; } got.forEach(f => F.push(R + at + ' is refused: ' + f.msg));
    try { L = E.olSoons(b); } catch (e) { F.push(R + at + ': where it lies could not be read: ' + e.message); continue; }
    if (L.length !== 1) { F.push(R + at + ': the engine lists ' + L.length + ' fronts that open soon, and there is one'); continue; }
    const s = L[0], deep = p.soon.deep ? p.soon.deep + E.WALKIN.wall : 2, want = { door: sq([x, 14], k), fore: [sq([x, 15], k), sq([x, 16], k)], block: swept([[8, 14.5], [15.75, 14.5], [15.75, 14.5 - deep], [8, 14.5 - deep]].map(q => pt(q, k))) };
    const said = { door: s.door, fore: s.fore, block: swept(s.block) }; Object.keys(want).forEach(q => { if (JSON.stringify(said[q]) !== JSON.stringify(want[q])) F.push(R + at + ': its ' + ({ door: 'door is', fore: 'two squares before the door are', block: 'ground is' })[q] + ' ' + JSON.stringify(said[q]) + ', and by hand ' + JSON.stringify(want[q])); });
    const mid = s.of(s.door[0] + 0.5, s.door[1] + 0.5), hand = back ? x + 0.5 - 8 : 15.75 - x - 0.5, along = Math.abs(mid[0] - hand) < 1e-9; if (Math.abs(mid[1]) > 1e-9 || !along || swept([s.at(mid[0], mid[1])]) !== swept([[s.door[0] + 0.5, s.door[1] + 0.5]])) F.push(R + at + ': the middle of its door is said to lie ' + mid + ' along its front, and by hand ' + hand);
    const what = [s.front, s.piece, s.edge, s.w, s.h, s.name, s.c, s.roof, s.rise, s.windows, s.top, s.doors], hold = [0, 1, b.fronts[0].edge, 7.75, p.soon.h || 4.2, p.name, p.c, p.roof, p.rise, p.soon.windows || 'arches', p.soon.top || 'tiles', [s.door]]; if (JSON.stringify(what) !== JSON.stringify(hold)) F.push(R + at + ': it is read as ' + JSON.stringify(what) + ', and it says ' + JSON.stringify(hold));
    if (s.has(...s.door)) F.push(R + at + ': it says he may stand on its door\'s square'); if (E.olWalks(b).length) F.push(R + at + ': it is listed among the shops walked into'); }
  /* one that is not sound is listed nowhere, and asking is no error; nor is a building with none, or none of a building */
  [['with goods nobody makes', () => { const b = fronted(ARCHES); b.fronts[0].pieces[1].soon.goods = 'hats'; return b; }], ['with a door that throws', () => { const b = fronted(ARCHES); getter(b.fronts[0].pieces[1].soon, 'door', thrower); return b; }], ['1e300 wide', () => { const b = fronted(ARCHES); b.fronts[0].pieces[1].w = 1e300; return b; }], ['that is null', () => { const b = fronted(ARCHES); b.fronts[0].pieces[1].soon = null; return b; }],
    ['beside walk', () => { const b = building(WALK); b.fronts[0].pieces[1].soon = clone(ARCHES.soon); return b; }], ['on a side there is not', () => { const b = fronted(ARCHES); b.fronts[0].edge = 9; return b; }], ['of the old kind', () => building(null)], ['walked into', () => building(WALK)], ['on no building', () => null], ['on a building with no fronts', () => ({ pts: [] })]]
    .forEach(([why, make]) => { let L; try { const b = make(); L = timed(() => E.olSoons(b)); } catch (e) { F.push(R + 'asked for the fronts that open soon, a shop ' + why + ' throws: ' + e.message); return; } if (!L || L.length !== 0) F.push(R + 'a shop ' + why + ' is listed as one that opens soon'); });
  { const b = building(null), two = [[GLASS, 14], [ARCHES, 6]].map(([p, x]) => { const q = clone(p); q.soon.door = [x, 14]; return q; }); b.pts[0][0] = b.pts[3][0] = 3; b.roof.wall = 0.3; b.fronts[0].pieces = [...two, { kind: 'wall', w: 0.5 }];
    ask(E, b).forEach(f => F.push(R + 'two on one side are refused: ' + f.msg)); const L = E.olSoons(b).map(s => [s.piece, s.u0, s.door]); if (JSON.stringify(L) !== '[[0,0,[14,14]],[1,7.75,[6,14]]]') F.push(R + 'of two on one side the engine lists ' + JSON.stringify(L)); }
  if (F.length === was0) say.push('R2: ' + n + ' good fronts named nothing, and lie where they lie by hand'); }

/* ── R5 · the boot, as the engine runs it: its own lines, on this check's worlds ── */
function booted(read, label, OUTLINES) { const e = read('engine/engine.js'), cut = (from, to) => { const a = e.indexOf(from), b = a < 0 ? -1 : e.indexOf(to, a); if (a < 0 || b < 0) throw new Error(label + ' has no ' + JSON.stringify(from) + ' … ' + JSON.stringify(to)); return e.slice(a, b); };
  const WORLD_DEFS = Object.fromEntries(Object.keys(OUTLINES).map(id => [id, ROWS.slice()]));
  return vm.runInContext('(function(OUTLINES,WORLD_DEFS){const outlinePlaces=()=>[],SOLID=new Set(),mqwarn=()=>{};\n' + cut('const OUTLINEG=', '/* the tiles the game stands a person on') + '\n' + cut('const OUTL={},OUTLAT={}', '/* the outline standing on a tile of a world') + '\nreturn {OUTL,OUTLBAD,rows:WORLD_DEFS,soonsOf:typeof soonsOf==="undefined"?undefined:soonsOf};})', vm.createContext({ console }), { filename: label })(OUTLINES, WORLD_DEFS); }
function askKept({ E, F, say, base }) { const R = 'R5 · what a pack holds of it: ', PACK = { g: [fronted(GLASS)], a: [fronted(ARCHES)], none: [building(null)], w: [building(WALK)], both: [{ pts: [[1, 1], [4, 1], [4, 4], [1, 4]], wall: '#D9925A', cap: '#CDC4B2', h: 2 }, fronted(GLASS)] }; let B; try { B = booted(fromTree, 'this tree', PACK); } catch (e) { F.push(R + 'the boot could not be run: ' + e.message); return; }
  if (B.OUTLBAD.length || !B.OUTL.g || !B.OUTL.a) { F.push(R + 'the good fronts were not taken at boot, so nothing was asked: ' + B.OUTLBAD.map(f => f.msg).slice(0, 2).join('; ')); return; }
  /* everything reached from it is shut, and a change tried on it does nothing; the pack's own lines, changed after the boot, change nothing either */
  const open = (v, at, seen = new Set()) => !v || typeof v !== 'object' || seen.has(v) ? [] : (seen.add(v), (Object.isFrozen(v) ? [] : [at]).concat(...Object.keys(v).map(k => open(v[k], at + '.' + k, seen)))); let held = 0;
  for (const id of ['g', 'a']) { const soon = B.OUTL[id][0].fronts[0].pieces[1].soon, was = JSON.stringify(soon), said = JSON.stringify(PACK[id][0].fronts[0].pieces[1].soon); if (was !== said) { F.push(R + 'of ' + said + ' the game keeps ' + was); continue; }
    if (!B.soonsOf) { F.push(R + 'the engine has no list of a world\'s fronts that open soon'); continue; }
    const L = B.soonsOf(id); if (L.length !== 1) { F.push(R + 'the world that lays one is said to have ' + L.length); continue; } if (B.soonsOf(id) !== L) F.push(R + 'the list of a world\'s fronts is worked out again each time it is asked'); if (JSON.stringify(L[0].soon) !== said) F.push(R + 'in the list, what it says is ' + JSON.stringify(L[0].soon));
    open(soon, 'soon').concat(open(L, 'the list')).forEach(at => F.push(R + 'it can still be changed after the boot: ' + at)); const list = JSON.stringify(L);
    [() => { soon.goods = 'hats'; }, () => { soon.door[0] = 1; }, () => { delete soon.h; }, () => { L[0].fore[0][0] = 1; }, () => { L.length = 0; }, () => { L[0].soon.door[1] = 1; }].forEach(f => { try { f(); } catch (e) {} }); const p = PACK[id][0].fronts[0].pieces[1].soon; if (Object.isFrozen(p) || Object.isFrozen(p.door)) { F.push(R + 'the pack\'s own lines were shut at boot, and not a copy of them'); continue; } p.door[0] = 3; p.goods = 'hats';
    if (JSON.stringify(soon) !== was) F.push(R + 'changed after the boot, it says ' + JSON.stringify(soon)); else if (JSON.stringify(B.soonsOf(id)) !== list) F.push(R + 'changed after the boot, the list of a world\'s fronts is another'); else held++; }
  if (B.soonsOf && B.soonsOf('both').length !== 1) F.push(R + 'the front on a world\'s second building is not in its list');
  if (B.soonsOf && (B.soonsOf('none').length || B.soonsOf('none') !== B.soonsOf('w') || B.soonsOf('none') !== B.soonsOf('nowhere') || !Object.isFrozen(B.soonsOf('none')))) F.push(R + 'the worlds without one do not share one empty list that is shut');
  /* a building's own keys are the ones it had, and one with none is kept letter for letter as the base's engine keeps it */
  const keys = o => Object.keys(o).join(), plain = keys(B.OUTL.none[0]); ['g', 'a'].forEach(id => { if (keys(B.OUTL[id][0]) !== plain) F.push(R + 'the building with one keeps ' + keys(B.OUTL[id][0]) + ', and one with a shop of the old kind ' + plain); });
  let O; try { O = booted(fromGit(base), base, { none: [building(null)], w: [building(WALK)] }); } catch (e) { F.push(R + 'the engine at ' + base + ' could not be booted: ' + String(e.message).split('\n')[0]); return; }
  if (!O.OUTL.none || !O.OUTL.w) F.push(R + 'the engine at ' + base + ' stood no building, so none was held to it'); else ['none', 'w'].forEach(id => { if (JSON.stringify(B.OUTL[id]) !== JSON.stringify(O.OUTL[id])) F.push(R + 'a building with ' + (id === 'w' ? 'a shop walked into' : 'a shop of the old kind') + ' is not kept as ' + base + ' keeps it'); });
  const n = askOnce(F);
  say.push('R5: ' + held + ' fronts kept as they were said at boot, two buildings with none as ' + base + ' keeps them, and ' + n + ' that change their answer refused or kept as first read'); }
/* a `soon` that answers one thing the first `n` times it is read and another after: refused, or kept whole as it answered first, and the page goes on. Changed at each reading in turn, so
   whichever reading the rules go by, what is kept is the one they went by */
function askOnce(F) { const R = 'R5 · what a pack holds of it: ', said = JSON.stringify(ARCHES.soon); let n = 0;
  const turns = (o, key, after, times) => { let k = 0; const now = () => { const a = k++ < times ? o[key] : after; if (a === thrower) thrower(); return a; }; return new Proxy(o, { get: (t, q) => q === key ? now() : t[q], getOwnPropertyDescriptor: (t, q) => q === key ? { value: now(), enumerable: true, configurable: true, writable: true } : Object.getOwnPropertyDescriptor(t, q) }); };
  const WAYS = [...[['door', null], ['door', [99, 99]], ['door', thrower], ['h', 'tall'], ['h', thrower], ['goods', 'hats']].map(([key, after]) => ['its ' + key + ', then ' + (after === thrower ? 'an error' : JSON.stringify(after)), (p, k) => { p.soon = turns(p.soon, key, after, k); }]),
    ['the first number of its door, then 99', (p, k) => { p.soon.door = turns(p.soon.door, '0', 99, k); }]];
  for (const [why, make] of WAYS) for (let k = 1; k <= 30; k++) { const b = fronted(ARCHES); make(b.fronts[0].pieces[1], k); n++; let B; const at = R + 'one that says ' + why + ', changed after ' + k + ' reading' + (k > 1 ? 's' : '') + ', '; try { B = booted(fromTree, 'this tree', { t: [b] }); } catch (e) { F.push(at + 'stops the boot: ' + e.message); break; }
    if (B.OUTLBAD.length) continue; let was; try { was = JSON.stringify(B.OUTL.t[0].fronts[0].pieces[1].soon); if (B.soonsOf('t').length !== 1) { F.push(at + 'is let by and stands nowhere'); break; } } catch (e) { was = 'an error'; } if (was !== said) { F.push(at + 'is let by and kept as ' + was); break; } }
  /* and a front whose list of pieces gives another piece the next time: the one nobody judged keeps no `soon`, whatever it says */
  let swapped = 0; for (const other of [{ door: null }, { door: [99, 99], goods: 'hats' }, 3]) for (let k = 0; k <= 30; k++) { const b = fronted(ARCHES), f = b.fronts[0], L = f.pieces, M = [L[0], Object.assign({}, L[1], { soon: other }), L[2]]; let i = 0; Object.defineProperty(f, 'pieces', { enumerable: true, configurable: true, get: () => i++ < k ? L : M }); n++; const at = R + 'a list of pieces that gives another front after ' + k + ' reading' + (k === 1 ? '' : 's') + ', ' + JSON.stringify(other) + ', ';
    try { const B = booted(fromTree, 'this tree', { t: [b] }); if (B.OUTLBAD.length) continue; const p = B.OUTL.t[0].fronts[0].pieces[1]; if (p.soon === undefined) { swapped++; continue; } if (JSON.stringify(p.soon) !== said) { F.push(at + 'is kept with a `soon` nobody judged: ' + JSON.stringify(p.soon)); break; } } catch (e) { F.push(at + 'stops the boot: ' + e.message); break; } }
  if (!swapped && !F.some(m => m.includes('nobody judged'))) F.push(R + 'no list of pieces changed between the rules and the boot, so nothing was asked of one that does');
  /* and the other way, wrong at first and right after: it is refused by what it answered first, whatever it answers later */
  for (const [key, first] of [['door', [99, 99]], ['h', 'tall'], ['goods', 'hats']]) for (let k = 1; k <= 30; k++) { const b = fronted(ARCHES), p = b.fronts[0].pieces[1], good = p.soon[key]; p.soon = turns(Object.assign({}, p.soon, { [key]: first }), key, good, k); n++; const at = R + 'one whose ' + key + ' is ' + JSON.stringify(first) + ' for ' + k + ' reading' + (k > 1 ? 's' : '') + ' and right after, ';
    try { if (!booted(fromTree, 'this tree', { t: [b] }).OUTLBAD.length) { F.push(at + 'is let by'); break; } } catch (e) { F.push(at + 'stops the boot: ' + e.message); break; } }
  return n; }

/* ── THE FRONT AS IT IS DRAWN (F1 to F4, D1). Read in the frame of a person facing it: x to his right from the front's middle, y up, z toward him from the building's side,
   worked out here by hand from where the check laid it and never asked of the engine. `stood` is the building's own mesh as it stands in the scene, its glass and its lights
   with it, and `laid` the parts it was made from, which alone say what each is ── */
const { looker, readSign } = require('./walkin-front.js'), { LETTERS } = require('./outlines.js');
const steps = (a, b, d) => { const n = Math.max(1, Math.round((b - a) / d)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); }, f2 = v => Math.round(v * 100) / 100, some = (F, at, L, m) => { if (L.length) F.push(at + m(L[0]) + ' (' + L.length + ' such places)'); };
/* a front `w` wide that starts at x `x0`, its door at `door`, on a building `b` says more of */
const laidOut = (base, w, x0, door, more, b) => { const o = fronted(base), p = o.fronts[0].pieces[1]; o.fronts[0].pieces = [{ kind: 'wall', w: 19 - x0 - w }, p, { kind: 'wall', w: x0 - 5 }].filter(q => q.w > 0); p.w = w; p.soon.door = [door, 14]; const { name, rise, ...soon } = more || {}; if (name) p.name = name; if (rise) { p.rise = rise; if (rise < 0.6) o.roof.wall = 0.1; } Object.entries(soon).forEach(([k, v]) => { if (v === undefined) delete p.soon[k]; else p.soon[k] = v; }); return Object.assign(o, b || {}); };
/* each look's own numbers, written here by hand: how low it may be, how near an end its door may stand, and how far up one sees through each of its windows (under a hood, less) */
const LOW = { glass: 4.3, arches: 3.8 }, JAMB = { glass: 1.4, arches: 0.6 }, REACH = { glass: 2.3, arches: 1.95 }, HEAD = 2.55, CAP = 0.39, INK = [1, 0.96, 0.88], BAR = 2.04, DOWN = 0.5;   /* the wall is whole again from HEAD up; and CAP, how tall a plain name's capitals are at the least, which is what LOW was measured by. INK, the least of the name's colour. BAR, the foot of the bar across a glass front's windows, and DOWN, how steeply the game's own camera looks down at that bar with him a square or two before the window: it stands 6.2 up and 7.4 behind him */
const SHELLS = { glass: () => [['the example', 7.75, 8, 12], ['at its narrowest', 6, 9, 12], ['at its narrowest, its door to one side', 6, 9, 11], ['at its widest', 12, 6, 12], ['at its widest, its door near one end', 12, 6, 8], ['at its widest, its door near the other end', 12, 6, 15], ['its door as near an end as it may stand', 7, 12 - JAMB.glass, 12], ['a window by its door hardly wider than a form', 7, 10.3, 12], ['as low as it may be', 7.75, 8, 12, { h: LOW.glass }], ['at its tallest', 9, 7, 12, { h: 6 }]].map(([why, w, x0, door, more]) => ({ why: 'with glass, ' + why, w, x0, door, h: more && more.h || 4.9, rise: 0, make: (m, b) => laidOut(GLASS, w, x0, door, Object.assign({}, more, m), b) })),
  arches: () => [['the example', 7.75, 8, 12], ['at its narrowest', 6, 9, 12], ['at its widest, its roof at its flattest', 12, 6, 13, { rise: 0.3 }], ['its door as near one end as it may stand', 7, 12 - JAMB.arches, 12], ['its door as near the other end', 7, 6 + JAMB.arches, 12], ['as low as it may be', 7.75, 8, 12, { h: LOW.arches }], ['as low, its roof at its steepest', 6, 9, 11, { h: LOW.arches, rise: 1.5 }], ['at its tallest and steepest', 9, 7, 12, { h: 6, rise: 1.5 }]].map(([why, w, x0, door, more]) => ({ why: 'with arches, ' + why, w, x0, door, h: more && more.h || 4.6, rise: more && more.rise || 0.6, make: (m, b) => laidOut(ARCHES, w, x0, door, Object.assign({}, more, m), b) })) };
const triOf = (B, put, more) => { const o = []; for (let i = 0; i < B.pos.length; i += 9) o.push(Object.assign({ v: [0, 3, 6].map(j => put(B.pos[i + j], B.pos[i + j + 1], B.pos[i + j + 2])), c: B.col && [0, 3, 6].map(j => [B.col[i + j], B.col[i + j + 1], B.col[i + j + 2]]) }, more)); return o; };
const span = (T, k) => { let lo = Infinity, hi = -Infinity; T.forEach(t => t.v.forEach(q => { if (q[k] < lo) lo = q[k]; if (q[k] > hi) hi = q[k]; })); return [lo, hi]; };
const facing = (t, d) => { const [p, q, r] = t.v, e = [0, 1, 2].map(k => q[k] - p[k]), f = [0, 1, 2].map(k => r[k] - p[k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; return n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0; };
function seen(E, L, o, k = 0) { const mid = L.x0 + L.w / 2, put = (x, y, z) => { const [X, Z] = pt([x, z], (4 - k) % 4); return [X - mid, y, Z - 14.5]; }, S = walkin.stand(E, o), s = E.olSoons(o)[0], p = o.fronts[0].pieces.find(q => q.soon), kin = q => q.lit ? 'lit' : q.a < 1 ? 'glass' : 'solid';
  const own = E.T3FRONT.shop(p, { h: o.h }, s), all = E.t3FrontParts(o), laid = all.slice(all.length - own.length).map(q => ({ q, T: triOf(E.t3BakeParts([q], h => h, null), put, { q, kind: kin(q) }) }));
  const stood = []; S.mesh.traverse(m => { if (m.geometry) stood.push(...triOf({ pos: m.geometry.attributes.position.array }, put, { kind: m.userData.glass ? 'glass' : m.userData.lit ? 'lit' : 'solid' })); });
  return { s, laid, of: f => [].concat(...laid.filter(l => f(l.q)).map(l => l.T)), stood: stood.filter(t => t.v.some(q => Math.abs(q[0]) < L.w / 2 + 0.01) && t.v.some(q => q[2] > -2.2)), dx: L.door + 0.5 - mid }; }
/* every look, laid once: a look the rules refuse is told, and nothing is asked of it */
let LAID = null;
function fronts({ E, F }) { if (LAID && LAID.E === E) return LAID.L; const L = [].concat(...Object.values(SHELLS).map(f => f())).filter(l => { const o = l.make(), bad = ask(E, o); if (bad.length) { F.push('F1 · its doors: ' + l.why + ' is refused by the rules (' + bad[0].msg + '), so nothing was asked of it'); return false; } l.o = o; Object.assign(l, seen(E, l, o)); l.wins = e => (e.T3SOONSHELL && e.T3SOONSHELL[l.s.windows] ? e.T3SOONSHELL[l.s.windows](l.s).wins : []).slice().sort((p, q) => p.x0 - q.x0); l.look = looker(l.stood); l.solid = l.stood.filter(t => t.kind !== 'glass'); return true; }); LAID = { E, L }; return L; }

/* ── F1 · the doors ── */
function askDoors(a) { const { E, F, say } = a, N1 = 'F1 · its doors: '; let n = 0; const top = 2.01, same = (S, T) => S.length === T.length && S.every((t, i) => t.v.every((q, j) => q.every((v, m) => Math.abs(v - T[i].v[j][m]) < 1e-5)));
  for (const l of fronts(a)) { let first; for (let k = 0; k < 4; k++) for (const back of [false, true]) { const at = N1 + l.why + ', side ' + k + (back ? ', the ring the other way' : '') + ': ', o0 = turned(l.o, k), V = seen(E, l, back ? backward(o0) : o0, k), T = V.of(q => q.leaf !== undefined), dx = V.dx; n++;
    if (!T.length) { F.push(at + 'there are no leaves'); break; }
    const hand = [-1, 1].map(h => T.filter(t => h * ((t.v[0][0] + t.v[1][0] + t.v[2][0]) / 3 - dx) > 0)), [L, R] = hand.map(t => span(t, 0)); if (hand.some(t => !t.length)) { F.push(at + 'there is but one leaf on the door\'s square'); break; }
    if (L[0] < dx - 0.5 - 1e-6 || R[1] > dx + 0.5 + 1e-6) F.push(at + 'its leaves run from ' + f2(L[0] - dx) + ' to ' + f2(R[1] - dx) + ' of its door\'s middle, and its square ends at 0.5'); if (L[0] > dx - 0.48 || R[1] < dx + 0.48) F.push(at + 'its leaves do not reach the sides of the doorway: ' + f2(L[0] - dx) + ' to ' + f2(R[1] - dx));
    if (!(R[0] - L[1] < 0.02 && R[0] - L[1] >= 0)) F.push(at + 'its leaves stand ' + (R[0] - L[1]).toFixed(3) + ' apart where they meet, and shut it is less than 0.02');
    const z = span(T, 2); if (z[0] < 0 || z[1] > 0.26) F.push(at + 'its leaves stand from ' + f2(z[0]) + ' to ' + f2(z[1]) + ' out, and they belong in the thickness of the wall'); const y = span(T, 1); if (y[0] > 0.03 || y[1] < top) F.push(at + 'its leaves are from ' + f2(y[0]) + ' to ' + f2(y[1]) + ' up');
    /* shut: each leaf's pane lies along the side */
    hand.forEach((t, i) => { const g = t.filter(q => q.kind === 'glass'), d = span(g, 2); if (!g.length) F.push(at + 'its ' + ['left', 'right'][i] + ' leaf has no glass'); else if (d[1] - d[0] > 0.02) F.push(at + 'its ' + ['left', 'right'][i] + ' leaf is not shut: its pane reaches ' + f2(d[1] - d[0]) + ' out of the front'); });
    /* the bars one pushes: what stands furthest out of each leaf, on a slant, high where the leaves meet, so each leaf hangs from its outer side */
    if (l.why.startsWith('with glass')) hand.forEach((t, i) => { const zz = span(t, 2)[1], bar = t.filter(q => q.v.every(v => v[2] > zz - 0.031)), P = bar.flatMap(q => q.v), mid = P.reduce((m, q) => m + q[0], 0) / P.length, h = f => { const Q = P.filter(f); return Q.reduce((m, q) => m + q[1], 0) / Q.length; }, near = h(q => Math.abs(q[0] - dx) < Math.abs(mid - dx)), far = h(q => Math.abs(q[0] - dx) >= Math.abs(mid - dx)); if (!(near - far > 0.05)) F.push(at + 'the bar of its ' + ['left', 'right'][i] + ' leaf is ' + f2(near) + ' up where the leaves meet and ' + f2(far) + ' at its hinges: it slants from its hinges up'); });
    /* or the pull one takes hold of: near where the leaves meet, and long enough to be seen under the board that will hang over them, whose foot is 1.16 up */
    else hand.forEach((t, i) => { const zz = span(t, 2)[1], P = t.filter(q => q.v.every(v => v[2] > zz - 0.02)), y = span(P, 1), x = span(P, 0).map(v => Math.abs(v - dx)); if (!(y[0] < 0.7 && y[1] - y[0] > 0.5 && y[1] < 1.6 && Math.max(...x) < 0.14)) F.push(at + 'the pull of its ' + ['left', 'right'][i] + ' leaf is from ' + f2(y[0]) + ' to ' + f2(y[1]) + ' up and ' + f2(Math.max(...x)) + ' from the middle: it is a long one, near where the leaves meet, that begins under 0.7'); });
    const whole = V.of(() => true); if (first === undefined) first = whole; else if (!same(whole, first)) F.push(at + 'it is another front than on side 0'); }
    /* they fill it: a straight look at any place of the doorway comes first to a leaf */
    const T = l.of(() => true), look = looker(T), open = []; for (const X of steps(l.dx - 0.488, l.dx + 0.488, 0.024)) for (const Y of steps(0.045, top - 0.01, 0.05)) { if (Math.abs(X - l.dx) < 0.0125) continue; const h = look([X, Y, 3], [X, Y, -1.2])[0]; if (!h || h[1].q.leaf === undefined) open.push([X - l.dx, Y]); }
    some(F, N1 + l.why + ': ', open, q => 'its doorway is not filled by its leaves at ' + f2(q[0]) + ' from its middle and ' + f2(q[1]) + ' up');
    /* what a part says for this check is drawn by nobody */
    const all = l.laid.map(q => q.q), bare = all.map(q => { const { sign, goods, leaf, ...r } = q; return r; }), b = L => { const B = E.t3BakeParts(L, h => h, null); return B.pos.join() + B.col.join(); }; if (b(all) !== b(bare)) F.push(N1 + l.why + ': the words its parts carry for this check change what is drawn'); }
  /* one of each on two sides of one building: each side is drawn as it is without the other */
  { const o = fronted(GLASS), q = clone(ARCHES), alone = f => JSON.stringify(E.t3FrontParts(Object.assign({}, o, { fronts: f }))); o.pts = [[5, 3.5], [19, 3.5], [19, 14.5], [5, 14.5]]; q.soon.door = [12, 3]; o.fronts.push({ edge: 0, pieces: [{ kind: 'wall', w: 3.25 }, q, { kind: 'wall', w: 3 }] });
    ask(E, o).forEach(f => F.push(N1 + 'one of each on two sides are refused: ' + f.msg)); const [p, r] = o.fronts; if (alone([p, r]) !== (alone([p]) + alone([r])).replace('][', ',')) F.push(N1 + 'one of each on two sides of a building: a side is not drawn as it is without the other'); }
  say.push('F1: its leaves on ' + n + ' fronts'); }

/* ── F2 · its place ── */
function askPlace(a) { const { E, F, say } = a, N2 = 'F2 · its place: ', S = E.SOONFRONT; let far = -Infinity; const over = {};
  for (const l of fronts(a)) { const at = N2 + l.why + ': ', T = l.of(() => true), [x, y, z] = [0, 1, 2].map(k => span(T, k)), W = l.w / 2; far = Math.max(far, z[1]); const lid = l.h + l.rise, up = l.s.windows; over[up] = Math.max(over[up] === undefined ? -Infinity : over[up], y[1] - lid);
    if (x[0] < -W - 1e-4 || x[1] > W + 1e-4) F.push(at + 'it runs from ' + f2(x[0]) + ' to ' + f2(x[1]) + ', and its width ends at ' + W); if (z[1] > S.out + 1e-6) F.push(at + 'it stands ' + z[1].toFixed(3) + ' out, and it said ' + S.out); if (z[0] < -S.back - 1e-6) F.push(at + 'it goes ' + f2(-z[0]) + ' behind the side, and it asked for ' + S.back);
    if (y[0] < -1e-6) F.push(at + 'it goes ' + f2(-y[0]) + ' under the ground'); if (y[1] > lid + S.over[up] + 1e-6) F.push(at + 'it stands ' + (y[1] - lid).toFixed(3) + ' over its height and its rise, and it said ' + S.over[up]); if (y[1] < lid - 0.01) F.push(at + 'it reaches ' + f2(y[1]) + ', and it is ' + lid + ' tall with its roof');
    /* over a building as low as a shop may stand on, from behind it, from either side and from above: every look comes first to a face turned to whoever looks, and to nothing else;
       and from above, to its own roof, nowhere to the building's under it. With tiles, up to the slope a hand lays from its two eaves to its ridge */
    const V = seen(E, l, l.make({}, { h: 3.3 })), see = looker(V.stood.filter(t => t.kind === 'solid')), hole = [], ask1 = (p, q, w, least) => { const h = see(p, q)[0]; if (!h || !facing(h[1], [0, 1, 2].map(k => q[k] - p[k])) || p[1] + (q[1] - p[1]) * h[0] < least) hole.push([w, ...p]); }, deep = S.back - (l.rise ? 0.05 : 0.02), roofAt = Z => l.rise ? l.h + l.rise * (1 - Math.abs(Z + 0.57) / 0.83) : l.h - 0.24;
    for (const Y of steps(3.63, Math.max(3.7, l.rise ? lid : l.h - 0.24), 0.07)) { for (const X of steps(-W + 0.03, W - 0.03, 0.31)) if (Y <= l.h || Math.abs(X) < W - 0.1) ask1([X, Y, -3], [X, Y, 0.1], 'behind');   /* the tiles keep a hand's breadth clear of the ends of its place */
      for (const Z of steps(-deep, 0.2, 0.11)) for (const d of [-1, 1]) if (Y <= roofAt(Z)) ask1([d * (W + 1), Y, Z], [0, Y, Z], 'the side'); } for (const X of steps(-W + 0.03, W - 0.03, 0.31)) for (const Z of steps(-deep, 0.2, 0.11)) ask1([X, lid + 1, Z], [X, 3, Z], 'above', l.h - 0.3);
    some(F, at, hole, q => 'from ' + q[0] + ' one sees into it past its walls, looking from ' + q.slice(1).map(f2)); }
  if (far < S.out - 0.02) F.push(N2 + 'no front stands further out than ' + far.toFixed(3) + ', and it is said to be ' + S.out); Object.keys(S.over).forEach(k => { if (!(over[k] >= S.over[k] - 0.02)) F.push(N2 + 'with ' + k + ', no front stands more than ' + (over[k] || 0).toFixed(3) + ' over its height and its rise, and it is said to be ' + S.over[k]); }); say.push('F2: they stand out ' + far.toFixed(3) + ' at the most, and over their height and rise ' + Object.keys(over).map(k => over[k].toFixed(3) + ' with ' + k).join(', ')); }

/* ── F3 · its name: each name on each look, the longest its width lets through too, and every letter there is ── */
const longest = w => Math.min(19, Math.floor((w - 0.6) / 0.6 + 1e-9));
/* a sign read three times, on three nets, each about as fine as a walk-in shop's sign is read on or finer (68, 84 and 100 steps to a capital, `k` more for the marks over it):
   where a net falls badly on a letter, M most of all, the reader is not sure and says "?", and another net settles it. Two nets that are sure and say two letters are a "?" */
function readFine(T, tall, k) { const R = [68, 84, 100].map(n => { const c = tall / (n * k); return { c, r: readSign(T, c) }; }), W = R.map(q => [...q.r.word]), n = W[0].length;
  const word = W.some(w => w.length !== n) ? W.map(w => w.join('')).join(' / ') : W[0].map((_, i) => { const s = new Set(W.map(w => w[i]).filter(q => q !== '?')); return s.size === 1 ? [...s][0] : '?'; }).join(''); return { word, r: R[0].r, c: R[0].c }; }
function askSign(a) { const { E, F, say } = a, N3 = 'F3 · its name: '; let n = 0, small = Infinity, on = '';
  for (const l of fronts(a)) { const most = longest(l.w), LONG = 'QUIEROMASNOMBRESLAR', names = ['PRIMERA', 'W'.repeat(most), LONG.slice(0, most), 'ÁÉÍÓÚÜÑ', 'I']; if (l.why.endsWith('the example')) [...Object.keys(LETTERS)].join('').match(/.{1,9}/g).forEach(q => names.push(q)); if (l.why.includes('as low')) names.push('Ñ'.repeat(most));
    if (!ask(E, l.make({ name: 'A'.repeat(most + 1) })).length) F.push(N3 + l.why + ': a name of ' + (most + 1) + ' letters is let by, and there is room for ' + most);
    for (const nm of names) { const at = N3 + nm + ', ' + l.why + ': ', o = l.make({ name: nm }), bad = ask(E, o); n++; if (bad.length) { F.push(at + 'it is refused: ' + bad[0].msg); continue; } const V = seen(E, l, o), T = V.of(q => q.sign); if (!T.length) { F.push(at + 'no letter is drawn'); continue; }
      const z = span(T, 2)[1], face = T.filter(t => t.v.every(v => v[2] > z - 0.002)), h = span(face, 1), { r, c, word } = readFine(face, h[1] - h[0], /^[A-Z]*$/.test(nm) ? 1 : 1.4); if (r.cap < small) { small = r.cap; on = nm + ', ' + l.why; }
      if (nm === 'PRIMERA' && r.cap < CAP) F.push(at + 'its capitals are ' + f2(r.cap) + ' tall, and they are ' + CAP + ' or more');
      /* pale cream, near white, and still not lit: as pale as INK or paler, and a little warm */
      if (nm === 'PRIMERA') { const c = face.flatMap(t => t.c), low = [0, 1, 2].map(k => Math.min(...c.map(q => q[k]))); if (low.some((v, k) => v < INK[k] - 0.002) || !(low[0] > low[2] + 0.02)) F.push(at + 'its letters are ' + low.map(f2) + ', and they are a cream as pale as ' + INK.map(f2)); if (T.some(t => t.kind !== 'solid')) F.push(at + 'its letters are lit'); }
      if (word !== nm) F.push(at + 'it reads "' + word + '"'); const pts = [...r.ink].filter((q, i) => i % 89 === 0).map(q => q.split(',').map(v => v * c)), solid = V.of(q => !(q.a < 1)), look = looker(solid), hid = pts.filter(([x, y]) => { const q = look([x, y, 5], [x, y, -0.1])[0]; return !q || !q[1].q.sign; }), back = looker(V.of(q => !(q.a < 1) && !q.sign && q.d !== 0.004)), off = pts.filter(([x, y]) => { const q = back([x, y, 5], [x, y, -0.1])[0]; return !q || z - (5 - q[0] * 5.1) > 0.06; });
      some(F, at, hid, q => 'a letter is behind something at ' + f2(q[0]) + ',' + f2(q[1])); some(F, at, off, q => 'a letter hangs off its board at ' + f2(q[0]) + ',' + f2(q[1])); } }
  if (n < 40) F.push(N3 + 'only ' + n + ' names were asked'); say.push('F3: ' + n + ' names read back, the smallest letters ' + f2(small) + ' tall (' + on + ')'); }

/* ── F4 · its windows: from straight before it, from above, from below and from either side, a look that comes through the glass goes on to what stands behind it ── */
const LEAN = [[0, 0], [0, -0.8], [0, 0.6], [0.9, 0], [-0.9, 0], [0.7, -0.7], [-0.7, -0.7]];
function askWall(a) { const { F, say } = a, N4 = 'F4 · its windows: '; let n = 0, clear = 0;
  for (const l of fronts(a)) { const at = N4 + l.why + ': ', W = l.w / 2, wall = [], empty = [], bare = [], wins = l.wins(a.E); let top = 0, own = 0;
    for (const X of steps(-W + 0.02, W - 0.02, 0.06)) for (const Y of steps(0.04, l.h - 0.03, 0.06)) for (const [u, v] of LEAN) { n++; const h = l.look([X - u * 3, Y - v * 3, 3.07], [X + u * 1.2, Y + v * 1.2, -1.13]), z = q => 3.07 - q[0] * 4.2, i = h.findIndex(q => q[1].kind !== 'glass'), hit = i < 0 ? null : h[i];
      if (hit && z(hit) > 0.01) continue; const pane = h.some((q, j) => q[1].kind === 'glass' && (i < 0 || j < i)); if (Y - v * 0.19 < 0 || Y + v * 0.07 < 0 || (Y < 2.1 && Math.abs(X - l.dx) < 0.0125)) continue;   /* the gap where the leaves meet is F1's, and nobody looks from under the ground */
      if (hit && z(hit) > -0.004 && hit[1].v.some(q => Math.abs(q[2]) > 0.004)) continue;   /* the side of an opening, met at its very back: the building's wall lies flat at 0 */
      if (hit && z(hit) > -0.004) wall.push([X, Y]); else if (!hit) empty.push([X, Y, u, v]); if (!pane && !(hit && z(hit) > -0.004)) bare.push([X, Y]);
      if (!u && !v) { clear++; top = Math.max(top, Y); if (wins.some(w => X > w.x0 && X < w.x1 && Y > w.y0 && Y < w.y1)) own++; else if (!(Math.abs(X - l.dx) < 0.5)) bare.push([X, Y]); } }
    some(F, at, wall, q => 'the building\'s own wall stands behind the glass at ' + f2(q[0]) + ' across and ' + f2(q[1]) + ' up'); some(F, at, empty, q => 'one sees past what is behind the glass into the empty building at ' + f2(q[0]) + ' across and ' + f2(q[1]) + ' up, looking ' + q.slice(2)); some(F, at, bare, q => 'the front is open and no window is there, at ' + f2(q[0]) + ' across and ' + f2(q[1]) + ' up');
    /* and it is shut everywhere else: over the windows' heads, and at the front's two ends, the building's own wall is there behind the front, though nobody sees it from the street */
    const gone = [], own1 = looker(l.solid.filter(t => t.v.every(q => Math.abs(q[2]) < 0.002))); for (const X of steps(-W + 0.05, W - 0.05, 0.1)) for (const Y of steps(0.1, 4.1, 0.1)) if (Y > HEAD || Math.abs(X) > W - 0.15) if (!own1([X, Y, 0.1], [X, Y, -0.1]).length) gone.push([X, Y]);
    some(F, at, gone, q => 'the building\'s own wall is open where there is no window, at ' + f2(q[0]) + ' across and ' + f2(q[1]) + ' up');
    /* and each window is one: glass from its sill to its top and from side to side, but for its bars */
    if (!own) F.push(at + 'no window was looked through, so nothing was asked'); wins.forEach((w, i) => { const P = steps(w.x0 + 0.02, w.x1 - 0.02, 0.05).flatMap(X => steps(w.y0 + 0.02, w.y1 - 0.02, 0.05).map(Y => [X, Y])), g = P.filter(([X, Y]) => { const h = l.look([X, Y, 3], [X, Y, 0.03]); return h.length && h.every(q => q[1].kind === 'glass'); }).length / P.length; if (g < 0.8) F.push(at + 'window ' + i + ' is clear glass over ' + Math.round(100 * g) + ' in a hundred of itself, and it is 80 or more'); if (w.y1 < REACH[l.s.windows]) F.push(at + 'window ' + i + ' reaches ' + f2(w.y1) + ' up, and it is ' + REACH[l.s.windows] + ' or more');
      /* over an arched one the hood shuts the arch, into its corners: no look comes in between the cloth and the wall */
      if (l.s.windows === 'arches') { const gap = []; for (const X of steps(w.x0 - 0.05, w.x1 + 0.05, 0.02)) for (const Y of steps(w.y1 + 0.01, 2.5, 0.02)) for (const [u, v] of [[0, 0], [0, -0.8], [0.7, -0.4], [-0.7, -0.4]]) { const h = l.look([X - u * 3, Y - v * 3, 3.07], [X + u * 1.2, Y + v * 1.2, -1.13]).find(q => q[1].kind !== 'glass'); if (!h || 3.07 - h[0] * 4.2 < 0.01) gap.push([X, Y]); } some(F, at + 'window ' + i + ': ', gap, q => 'one sees in over its hood at ' + f2(q[0]) + ' across and ' + f2(q[1]) + ' up'); } }); }
  say.push('F4: ' + n + ' looks at its fronts'); }

/* ── F9 · clean faces: what a person sees flicker or step ── */
function askClean(a) { const { F, say } = a, N9 = 'F9 · clean faces: '; let ends = 0, pairs = 0;
  for (const l of fronts(a)) { const at = N9 + l.why + ': ';
    /* the awnings of the glass front: looked at from above, over every upright line of them, their own ends' too, the top goes from the wall out in one straight slope; and under it, from either side, an end is shut */
    if (l.s.windows === 'glass') { const T = l.stood.filter(t => t.kind === 'solid' && t.v.some(q => q[2] > 0.42) && t.v.every(q => q[1] > 2.4 && q[1] < 3.3)), look = looker(T), xs = [...new Set(T.flatMap(t => t.v.map(q => Math.round(q[0] * 1e4) / 1e4)))].sort((p, q) => p - q), runs = [], step = [];
      const over = (X, Z) => { const h = look([X, 4, Z], [X, 2.4, Z])[0]; return h ? 4 - 1.6 * h[0] : null; };
      for (let i = 1; i < xs.length; i++) { if (xs[i] - xs[i - 1] < 0.0008) continue; const X = (xs[i] + xs[i - 1]) / 2; if (over(X, 0.45) === null) { runs.push(null); continue; }
        let far = 0.45; while (over(X, far + 0.01) !== null) far += 0.01; const P = steps(0.45, far - 0.04, 0.007).map(Z => [Z, over(X, Z)]), [p, q] = [P[0], P[P.length - 1]], k = (q[1] - p[1]) / (q[0] - p[0]); if (!(k < -0.1)) step.push([X, 0, k]);
        P.forEach(([Z, Y]) => { const d = Y - p[1] - k * (Z - p[0]); if (Math.abs(d) > 0.003) step.push([X, Z, d]); }); const r = runs[runs.length - 1]; if (r) r.x1 = xs[i]; else runs.push({ x0: xs[i - 1], x1: xs[i], P }); }
      some(F, at, step, q => 'the top of an awning is no straight slope: at ' + f2(q[0]) + ' across and ' + f2(q[1]) + ' out it is off by ' + q[2].toFixed(3)); const real = runs.filter(Boolean), hole = []; if (real.length !== l.wins(a.E).length - 1) F.push(at + 'there are ' + real.length + ' awnings, and one over the bay and one over each window beside it are ' + (l.wins(a.E).length - 1));
      real.forEach(r => [[r.x0, 1], [r.x1, -1]].forEach(([x, d]) => { ends++; r.P.forEach(([Z, Y]) => { for (const Q of steps(Y - 0.025, 2.58, 0.03)) if (!look([x - d * 0.02, Q, Z], [x + d * 0.03, Q, Z]).length) hole.push([x, Z, Q]); }); })); some(F, at, hole, q => 'an awning\'s end is open at ' + f2(q[0]) + ' across, ' + f2(q[1]) + ' out and ' + f2(q[2]) + ' up'); }
    /* no two faces of two colours lie in one plane, turned the same way, where somebody on the street sees them: neither would know which is in front. Two colours are two that differ by
       SHADE of all there is: the soft patches on the stucco lie as near as this to one another, and marks and seams of nearly one colour cross, and nobody could tell. Asked of the parts, whose colours are their own, but only of the faces that are drawn */
    const spot = (t, o) => [0, 1, 2].map(k => Math.floor((t.v[0][k] + t.v[1][k] + t.v[2][k]) / 3 * 1000 + o)).join(), drawn = [0, 0.5].map(o => new Set(l.stood.map(t => spot(t, o))));
    const S = l.of(q => !(q.a < 1) && !q.lit).filter(t => drawn[0].has(spot(t, 0)) || drawn[1].has(spot(t, 0.5))).map(t => { const [p, q, r] = t.v, e = [0, 1, 2].map(k => q[k] - p[k]), f = [0, 1, 2].map(k => r[k] - p[k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], s = Math.hypot(...n); if (s < 1e-9) return null; const u = n.map(v => v / s); return { t, n: u, d: u[0] * p[0] + u[1] * p[1] + u[2] * p[2], k: [0, 1, 2].sort((i, j) => Math.abs(u[j]) - Math.abs(u[i]))[0] }; }).filter(Boolean), by = new Map(), key = (n, d) => n.map(v => Math.round(v * 40)).join() + '|' + d;
    const FLAT = 0.0004, SHADE = 0.15, see = looker(l.stood.filter(t => t.kind === 'solid')), two = []; S.forEach(q => { const k = key(q.n, Math.floor(q.d / 0.002)); if (!by.has(k)) by.set(k, []); by.get(k).push(q); });
    const cut = (P, Q) => { const area = L => L.reduce((m, p, i) => { const q = L[(i + 1) % L.length]; return m + p[0] * q[1] - q[0] * p[1]; }, 0) / 2; if (area(Q) < 0) Q = Q.slice().reverse(); let o = P; for (let i = 0; i < 3 && o.length; i++) { const [a0, b0] = [Q[i], Q[(i + 1) % 3]], side = p => (b0[0] - a0[0]) * (p[1] - a0[1]) - (b0[1] - a0[1]) * (p[0] - a0[0]), r = []; o.forEach((p, j) => { const q = o[(j + 1) % o.length], m = side(p), n = side(q); if (m >= 0) r.push(p); if (m * n < 0) r.push([0, 1].map(k => p[k] + (q[k] - p[k]) * m / (m - n))); }); o = r; } return o.length > 2 && Math.abs(area(o)) > 2e-6 ? o : null; };
    const tint = (q, ax, p) => { const [A, B, C] = q.t.v.map(v => ax.map(k => v[k])), D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]), u = ((p[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (p[1] - A[1])) / D, v = ((B[0] - A[0]) * (p[1] - A[1]) - (p[0] - A[0]) * (B[1] - A[1])) / D; return [0, 1, 2].map(k => q.t.c[0][k] * (1 - u - v) + q.t.c[1][k] * u + q.t.c[2][k] * v); };
    const EYES = [[0, 0, 1], [0.8, 0.2, 0.6], [-0.8, 0.2, 0.6], [0.55, 0.65, 0.55], [-0.55, 0.65, 0.55], [0.3, 0.1, 1], [-0.3, 0.1, 1], [0.95, 0.1, 0.25], [-0.95, 0.1, 0.25]];
    by.forEach((L, k) => { const at0 = k.lastIndexOf('|'), next = by.get(k.slice(0, at0 + 1) + (+k.slice(at0 + 1) + 1)) || []; L.forEach((p, i) => { const ax = [0, 1, 2].filter(q => q !== p.k), flat = q => q.t.v.map(v => ax.map(m => v[m])), P = flat(p); for (const q of L.slice(i + 1).concat(next)) { if (Math.abs(p.d - q.d) > FLAT) continue; const Q = flat(q); if ([0, 1].some(m => Math.max(...P.map(v => v[m])) <= Math.min(...Q.map(v => v[m])) || Math.max(...Q.map(v => v[m])) <= Math.min(...P.map(v => v[m])))) continue; pairs++;
      const o = cut(P, Q); if (!o) continue; const c = [0, 1].map(m => o.reduce((s, v) => s + v[m], 0) / o.length), m = tint(p, ax, c), n = tint(q, ax, c); if (!m.some((v, j) => Math.abs(v - n[j]) > SHADE)) continue;
      const g = []; ax.forEach((x, j) => { g[x] = c[j]; }); g[p.k] = (p.d - ax.reduce((s, x) => s + p.n[x] * g[x], 0)) / p.n[p.k]; if (EYES.some(e => { if (e[0] * p.n[0] + e[1] * p.n[1] + e[2] * p.n[2] < 0.05) return false; const h = see(g.map((v, j) => v + e[j] * 5), g)[0]; return !h || h[0] > 0.9995; })) two.push(g); } }); });
    some(F, at, two, q => 'two faces of two colours lie in one plane, turned the same way, at ' + f2(q[0]) + ' across, ' + f2(q[1]) + ' up and ' + f2(q[2]) + ' out: they would flicker'); }
  if (!ends || !pairs) F.push(N9 + 'nothing was asked: ' + ends + ' ends of awnings and ' + pairs + ' pairs of faces'); say.push('F9: ' + ends + ' ends of awnings, and ' + pairs + ' pairs of faces in one plane'); }

/* ── D1 · the goods ── */
const KINDS = ['beauty', 'clothes'];
function askGoods(a) { const { E, F, say } = a, N5 = 'D1 · the goods: '; let n = 0;
  for (const l of fronts(a)) for (const kind of KINDS) { const at = N5 + kind + ', ' + l.why + ': ', V = seen(E, l, l.make({ goods: kind })), wins = l.wins(E), P = V.laid.filter(q => q.q.goods !== undefined), look = looker(V.of(() => true)); if (!P.length) { F.push(at + 'there are no goods'); continue; }
    const mid = q => { const [m, k] = span(q.T, 0); return (m + k) / 2; }, by = wins.map(w => P.filter(q => mid(q) > w.x0 && mid(q) < w.x1)), lost = P.length - by.reduce((m, q) => m + q.length, 0); if (lost) F.push(at + lost + ' of its goods\' parts are in no window');
    const sets = wins.map((w, i) => { n++; const T = by[i].flatMap(q => q.T), nm = at + 'window ' + i + ' ', c = (w.x0 + w.x1) / 2; if (!T.length) { F.push(nm + 'has no goods'); return ''; } const [x, y, z] = [0, 1, 2].map(k => span(T, k));
      if (x[0] < w.x0 - 1e-6 || x[1] > w.x1 + 1e-6 || y[0] < w.y0 - 1e-6 || y[1] > w.y1 + 1e-6 || z[0] < -1 || z[1] > 0) F.push(nm + 'has goods outside it: they run from ' + x.map(f2) + ' across, ' + y.map(f2) + ' up and ' + z.map(f2) + ' in, and it is ' + [w.x0, w.x1].map(f2) + ' by ' + [w.y0, w.y1].map(f2));
      /* the bar across a glass front's window hides the top of none of them, looked at level; nor of the beauty goods, which stand on shelves, from the game's own camera, which looks down over the bar's near edge, 0.1 out */
      if (l.s.windows === 'glass') { const up = Math.max(...T.flatMap(t => t.v.map(v => v[1] + (kind === 'beauty' ? (0.1 - v[2]) * DOWN : 0)))); if (up > BAR) F.push(nm + 'has goods whose tops stand behind the bar across it: ' + f2(y[1]) + ' up, and ' + f2(up - BAR) + ' too high' + (kind === 'beauty' ? ' for the game\'s own camera' : '')); }
      const Q = steps(w.x0 + 0.02, w.x1 - 0.02, 0.04).flatMap(X => steps(w.y0 + 0.02, w.y1 - 0.02, 0.05).map(Y => [X, Y])), g = Q.filter(([X, Y]) => { const h = look([X, Y, 3], [X, Y, -1.2]).find(q => q[1].kind !== 'glass'); return h && h[1].q.goods !== undefined; }).length / Q.length; if (g < 0.2) F.push(nm + 'shows goods over ' + Math.round(100 * g) + ' in a hundred of itself, and it is 20 or more');
      return by[i].map(q => q.T.map(t => t.v.map(v => [v[0] - c, v[1] - w.y0, v[2]].map(e => Math.round(e * 500))).join()).join() + q.q.c).sort().join('|'); });
    sets.forEach((q, i) => { if (i && q && q === sets[i - 1]) F.push(at + 'windows ' + (i - 1) + ' and ' + i + ', side by side, are one display twice'); }); }
  say.push('D1: ' + n + ' windows with goods in them'); }

/* ── every sentence: its number, its lane, its half ("node", "page" or both), the slice that writes it, what it says; once it is written, what asks it ── */
const SENTENCES = [
  { id: 'W8', lane: 'front', half: 'node', slice: 1, says: 'Every shop walked into is drawn byte for byte as the base\'s engine draws it', at: 'test/lib/walkin.js' },
  { id: 'R1', lane: 'rules', half: 'node', slice: 2, says: 'Every rule is refused in its own words, and nothing thrown at the edge is an error (null, a list, 1e300, an inherited field, a field that throws)', node: askRules },
  { id: 'R2', lane: 'rules', half: 'node', slice: 2, says: 'Both good fronts are named nothing on all four sides, with the ring written either way, and lie where they lie by hand', node: askGood },
  { id: 'R3', lane: 'rules', half: 'node', slice: 5, says: 'OPENSOON: each fault in its words; asked only when a front opens soon or it is declared; a call without `more` answers as before' },
  { id: 'R4', lane: 'rules', half: 'node', slice: 7, says: 'Kept for later: the arches with `deep`, `soon` replaced by `walk` with the same door, deep, h, awn and wood and a keeper and things added, are named nothing' },
  { id: 'R5', lane: 'rules', half: 'node', slice: 2, says: 'What a pack holds of it after the boot cannot be changed', node: askKept },
  { id: 'G1', lane: 'ground', half: 'node page', slice: 6, says: 'The ground is exactly the ground with a plain wall piece there: rows, shut squares, the door\'s square too' },
  { id: 'G2', lane: 'ground', half: 'node', slice: 6, says: 'A structure, a tree, a parked motorbike, another building or a person laid on the door or the two squares before it is refused; one square to the side is taken' },
  { id: 'F1', lane: 'front', half: 'node', slice: '3 and 4', says: 'Each shell on each side and each way of the ring: the leaves stand on the door\'s square, shut, less than 0.02 apart, and fill the doorway', node: askDoors },
  { id: 'F2', lane: 'front', half: 'node', slice: '3 and 4', says: 'Nothing of the front lies outside its width, further out than `out`, or behind the ground it asked for; the back walls face out at the lowest `h` allowed', node: askPlace },
  { id: 'F3', lane: 'front', half: 'node', slice: '3 and 4', says: 'The name reads letter by letter, the longest allowed included, and stays on its board', node: askSign },
  { id: 'F4', lane: 'front', half: 'node', slice: '3 and 4', says: 'The wall is open behind every window up to its top and shut everywhere else', node: askWall },
  { id: 'F5', lane: 'front', half: 'node', slice: 8, says: 'In a row, beside another, the first shop or a shop walked into, and at an inside and an outside corner, no two parts lie in one plane and nothing pokes through' },
  { id: 'F6', lane: 'front', half: 'node', slice: 8, says: '`structTop` and `t3TileTop` stand at or over the highest baked point over all its ground; a covered walk over each look is refused when too low and taken when clear' },
  { id: 'F7', lane: 'front', half: 'node', slice: 10, says: 'It costs at most 60% of the first shop at the same width, measured in the same run, and at most the fixed limit' },
  { id: 'F8', lane: 'front', half: 'node', slice: 10, says: 'Lit area per square of width is at most the first shop\'s' },
  { id: 'F9', lane: 'front', half: 'node', slice: '3 and 4', says: 'An awning\'s end follows its sloped cloth in one straight line, with no part standing over it and nothing open under it; and no two faces of two colours lie in one plane, turned the same way, where they are seen', node: askClean },
  { id: 'D1', lane: 'goods', half: 'node', slice: '3 and 4', says: 'Each kind in each shell: every window has goods, all inside its box; two windows side by side are not the same set', node: askGoods },
  { id: 'L1', lane: 'label', half: 'node', slice: 5, says: 'One label per front, 0.94 by 0.54, straight, over both leaves and in front of them and their bars, facing out on all four sides' },
  { id: 'L2', lane: 'label', half: 'node page', slice: 5, says: 'It paints the world\'s two lines in the world\'s order, as text; 14 letters fit; two themes make two pictures, two fronts share one' },
  { id: 'B1', lane: 'door', half: 'page', slice: 6, says: 'On foot, by real keys: he stops before the door, the ground does not change, the line shows in each language with the name written right' },
  { id: 'B2', lane: 'door', half: 'page', slice: 6, says: 'Key held for 10 s: one line. Away and back: one more. Riding: the same line and not "get off first"' },
  { id: 'B3', lane: 'door', half: 'page', slice: 6, says: 'On a diagonal he never enters a square of the building; sliding past the door is allowed' },
  { id: 'S1', lane: 'see', half: 'page', slice: 9, says: 'The building across the way goes clear before a new front and comes back after, in a world with a shop walked into and in one without; before the first shop it stays as it is today' },
  { id: 'S2', lane: 'see', half: 'page', slice: 9, says: 'The label is as clear as its building every frame, there and back, in both those worlds' },
  { id: 'S3', lane: 'see', half: 'page', slice: 10, says: 'At the narrowest phone width the project tests, the line with the longest name allowed (19 letters) fits in both languages' },
  { id: 'K1', lane: 'label', half: 'node page', slice: 5, says: 'Kept shapes: one building of each look; every field of `soon` changed alone gives a new shape (to be held by test/lib/kept-fronts.js)' },
  { id: 'O1', lane: 'off', half: 'page', slice: 11, says: 'The game\'s own page, this engine and the base\'s: no OUTLINES, no label picture, no extra child, the same scene, flat pictures, steps, dice rolls and lines' }];
/* the list itself, so a sentence dropped from it is told and not merely no longer asked */
/* and how many rules are still to be built: lowered on purpose, by hand, with each slice that builds some, so a row dropped is told */
const LEFT = 9;
const ALL = 'W8 R1 R2 R3 R4 R5 G1 G2 F1 F2 F3 F4 F5 F6 F7 F8 F9 D1 L1 L2 B1 B2 B3 S1 S2 S3 K1 O1';

/* everything: `only` the lanes asked (left out, all of them), `node` the node half alone, `ready` the written ones alone -> [fault, …] */
async function soonCheck({ browser, file, boot, node, only, ready, base = 'origin/main' }) {
  const F = [], say = [], later = [], asked = s => !only || only.includes(s.lane), halves = s => s.half.split(' ');
  if (SENTENCES.map(s => s.id).join(' ') !== ALL) F.push('the list of sentences is not the one this check was opened with: ' + SENTENCES.map(s => s.id).join(' ') + ', and it is ' + ALL);
  if (RULESLATER.length !== LEFT) F.push('the rules still to be built are ' + RULESLATER.length + ', and they are said to be ' + LEFT);
  let E; try { E = loadEngine(fromTree, 'this tree'); } catch (e) { return F.concat('the engine could not be read: ' + e.message); }
  for (const s of SENTENCES.filter(asked)) { if (s.at) { say.push(s.id + ' is held by ' + s.at + ', and is not asked here'); continue; }
    for (const h of halves(s)) { if (!s[h]) later.push('NOT YET (slice ' + s.slice + ', ' + s.lane + ', ' + (h === 'node' ? 'plain node' : 'a page') + '): ' + s.id + ' · ' + s.says);
      else if (h === 'page' && (node || !browser)) say.push('NOT ASKED, there being no page: ' + s.id);
      else try { await s[h]({ E, F, say, base, browser, file, boot }); } catch (e) { F.push(s.id + ' · stopped: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')); } } }
  const rows = !only || only.includes('rules') ? RULESLATER : []; rows.forEach(([n, why, words]) => later.push('NOT YET (slice ' + n + ', rules, plain node): R1 · ' + why + ' is refused: ' + words));
  if (say.length) console.log('  COUNT-ONLY: a shop that opens soon: ' + say.join('; '));
  if (later.length) { const n = later.length - rows.length; if (ready) later.forEach(m => console.log('  ' + m)); console.log('  NOT YET, in all: ' + n + ' halves of sentences and ' + rows.length + ' rules' + (ready ? ', let by only because --ready was asked' : ', each a fault of this run')); }
  return ready ? F : F.concat(later);
}
module.exports = Object.assign(soonCheck, { GLASS, ARCHES, fronted, booted, SENTENCES });

if (require.main === module) (async () => {
  const args = process.argv.slice(2), arg = k => args.includes(k) ? args[args.indexOf(k) + 1] : undefined, node = args.includes('--node'), only = args.includes('--only') ? String(arg('--only')).split(',') : undefined, ready = args.includes('--ready');
  if (only && only.some(l => !LANES.includes(l))) { console.log('FAIL: --only takes ' + LANES.join(', ')); process.exitCode = 1; return; }
  let browser, F; if (!node && SENTENCES.some(s => s.page && (!only || only.includes(s.lane)))) { const { chromium } = require('playwright-core'), C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
    let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {} if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
    if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; } browser = await chromium.launch({ executablePath: exe }); }
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 60000, polling: 50 }); await p.waitForTimeout(400); };
  try { F = await soonCheck({ browser, file: path.resolve(parts.ROOT, arg('--index') || 'index.html'), boot, node, only, ready, base: arg('--base') || 'origin/main' }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ')]; }
  if (browser) await browser.close(); F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with a shop that opens soon.' : 'OK — a shop that opens soon' + (ready ? ', as far as it is built' : '') + (only ? ' (asked: ' + only.join(', ') + ')' : '') + '.');
  process.exitCode = F.length ? 1 : 0;
})();

/* PLANTED, each alone in a copy outside the repository, each red in its own sentence.
   R1, in engine.js. Taken out, one by one: the object test; the inherited fields' test; the closed list; the words of `label`, `wide`, `doors` and `slant`; the tests of
   `goods`, `windows`, `top`, the pair, a rise under a flat top, `h` (and its most, alone), `deep`, the board's colour, a board over arches, a door that is a square, an upright
   side, a door on the side, a door too near one end, and too near the other; `walk` beside `soon`. The arches' numbers used for glass (`h`, and the ends). `windows` taken by any
   name an object has. The number of a rise asked under a flat top, and not asked under tiles. `soon` let by on every kind of piece (outlines.js is red too). A throw let out of the
   rules, and out of the reader; a field worked out when it is read let by, in `soon` and on the piece; a `soon` the piece inherits; a field no copy holds. The reader asking a field
   before the object test. And the door's place asked with a `deep` nobody has checked: stopped after 20 s, and named.
   R2: the door's place read as if every ring ran one way; the square before the door on the wrong side of it; one square before it and not two; the ground without `deep` as deep as
   the wall behind it more; its `h` always the building's; `windows` left out read as glass; a front with a fault listed; a width out of all measure not asked.
   R5: the copy not shut; its door not shut; its door the pack's own; no copy at boot; the world's list not shut, and not kept; the squares before the door not shut; the fronts kept
   on the building. A front read again by the boot, by the rules after the boot's reading, and a door whose own list is read as it stands.
   R1, the glass front's two numbers in SOONFRONT, 4.2 and 1.3.
   F1, in engine3d.js as all that follow: the leaves' bars slanting the other way; one leaf turned by 0.2; both half a square aside; 0.03 apart; not mirrored with their side.
   F2: the deep awning 0.2 further out; a shallow one 0.2 longer; the back walls from 3.9 up; the block 0.1 deeper; no lid on it; the band 0.1 higher; more said for `out` than there is.
   F3: a letter dropped; room for one letter too many; a board too narrow; no room made for a mark; the name behind the awning.
   F4: the opening as high as the first shop's; none; the space with no ceiling; a window with no glass; a window half walled up.
   D1: a rack 0.3 wider; `i` ignored; a rack too tall; one window empty; the goods before the glass.
   THE ARCHED FRONT AND THE CLOTHES. R1: the arches' number in SOONFRONT, 3.7. F1: the leaves of a shop walked into, 0.028 apart; one turned by 0.2; the short pull; both half
   a square aside; leaves too low for the doorway. F2: a hood 0.4 wider; the block 0.1 deeper; no top beside its tiles; no fill under the boards; more said for `over` than there
   is; an eave as far out over a steep roof as over a flat one. F3: the eave of a shop walked into, over the name; the name not lowered under it; a letter dropped. F4: the opening
   as high as the first shop's; hoods that stop at the curve; none; hoods too low; no head over the leaves. D1: a rail 0.3 wider; a rail too high; forms too large for a narrow
   window; `i` ignored, of clothes and of beauty. In walkin.js, W8: `ring`, `side`, `glow` and T3DOOR.pull moved, each one's own number a shop walked into had.
   THE FIVE MENDS. R5: the boot keeping a `soon` nobody judged. F3: either front's letters the cream they were, and white; the arches' letters lit. F9: an awning's ends in strips
   under a cloth no wider than they are; no leaning board; the wall behind the stone feet not set in at the shop's ends; the feet not out into the doorway; their top as far out as the
   ledge; the lining of an arch out to the wall's face; a hinge flush with its leaf. D1: the rack as tall as it was. In walkin.js, W8: `foot`, `reveal` and `ink` moved, each one's
   own number a shop walked into has. Strips under the wider cloth turn nothing red: the cloth hides them.
   And of the check: a sentence dropped from the list. A space moved in the engine's text turns nothing red.
   Not told by it: the leaves drawn in the other order, which is the same drawing. */
