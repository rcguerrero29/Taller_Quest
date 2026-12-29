/* STRUCTURES STOOD IN A WORLD — the check (engine/engine.js, grep "STRUCTURES STOOD IN A WORLD").
   SKELETON: the sentences below were written first, by the session that held the plan; a builder filled in the check, planted
   each fault in a copy outside the repository, and quoted what it printed. Every sentence must be seen RED on its plant
   before it is trusted.

   Runs in plain node, no browser: `node test/lib/structures-seam.js` (the seam's code is cut out of engine/engine.js and the
   shape library out of engine/shapes.js, as test/lib/outlines.js cuts the outlines' code).

   1 · THE RULES, EACH ON ITS OWN PLANT. structFaults is handed one bad declaration per rule (shape, key, world, name, grid,
       turn, set, bounds, floor — each of its three ways —, front, overlap, join, letter, shut) and must name that rule and no other;
       a good declaration of the porch, the arcade and the canopy on one plain floor must name nothing.
   2 · ONLY THE POST OR PIER SHUTS. On a plain floor, each of the five structures at each of the four turns: every tile it shuts
       is a tile a floor part's footprint overlaps within BODYR of its centre, or the end nearer it (both, when as near) of a step
       between neighbours' centres that passes within BODYR of it (the builder's, after a review found a pier on the line between
       two tiles walked through: movement is centre to centre, engine/engine.js grep `function tryStep`; nearer only, after a
       second review found a thin post moved off a tile's middle shutting the tile beyond it too), and no other tile is shut;
       a part at or over KNEE
       (a roof, a ledge, a beam, a lantern) shuts nothing. The canopy shuts exactly the tiles its four posts stand near.
   3 · A WALKWAY STAYS A WALKWAY. The arcade at "walkway", placed on a half tile, leaves at least one line of tiles open from its
       front to its back; on a whole tile it leaves none and is refused with "shut" (the sentence asked a whole tile too: see the
       check itself, grep `The skeleton's sentence 3`); the check prints how many, COUNT-ONLY. A planted arcade whose piers shut
       every line is red with rule "shut".
   4 · THE TOPS ARE KEPT. Every part of every structure that says `top:1` is in its STRUCT entry's `tops` after placing, in
       world tiles, at the place and turn it was stood with; a planted copy that drops one is red.
   5 · TURNED THE RIGHT WAY. At turn 0 the porch's front faces +y; at 1, -x; at 2, -y; at 3, +x (read from its parts: the open
       arch is on the front); and so does the canopy's, read from the board its name goes on, which hangs flat across it. The footprint of a structure with span [w,d] is w across and d deep at turns 0 and 2, and d across
       and w deep at 1 and 3.
   6 · CLOSED BY DEFAULT, OFF BY DEFAULT. A declaration with one fault stamps no tile of any world. A pack with no STRUCTURES
       stamps nothing, lays no STRUCTG, and its rows, grid and SOLID set are the same, byte for byte, as on the engine it
       replaced (origin/main, or --base <ref>).
   7 · DRAWN AS FLOOR. A tile carrying STRUCTG draws as plain floor in the top camera, the front camera, the iso camera and the
       map (the browser half, in test/engine.smoke.js, grep `structures:`): the same pixels as the same tile with ".".
   8 · THE LIBRARY LOADS. A shell whose pack declares STRUCTURES loads the shape library with the 3D camera off, and a shell
       whose pack declares none loads exactly the scripts it loaded before (engine/boot.js).

   HOW EACH IS ASKED (the builder's, 2026-12-11).
   · Everything in 1 to 6 and 8 is plain node. The seam is CUT from engine/engine.js, from `const OUTLINEG=` (the outlines
     whose buildings a structure at "front" stands against, and the places a person is stood on, come with it) to the line
     that starts building the worlds; it is run with the globals it reads handed in, and nothing else. The rule's own numbers
     (BODYR, KNEE, STEPH) are read from the cut engine, never written here. The shape library is engine/shapes.js, read as it
     ships.
   · 2, 4 and 5 measure each part as it is DRAWN, not as the seam reasons about it: every placed part is baked alone through
     the engine's own shape builder (test/lib/parts.js, on vendor/three.min.js) and its corners read. So "a part stands on
     the floor" is the baked part's lowest corner under KNEE (and its top over STEPH, under which it is walked on, as paving
     is); "a tile is shut" is held to the baked part's outline seen from above. A round part's footprint is, by the seam's
     rule, the square round its circle, so a tile may be shut up to (√2 − 1) of the part's radius farther out than its baked
     ring reaches; that, and nothing more, is allowed.
   · 7 is the browser half (module.exports, called by test/engine.smoke.js): an arcade is planted on a page of its own, never
     in any pack's content, on plain floor where it cuts nobody off; its shut tiles are drawn in each flat camera and the map
     and the same tiles drawn again with "." in their place, every pixel of the tile and of the tile under it compared; the
     person may not step onto a shut tile and walks through its open arch from its front to its back; the 3D camera stands
     nothing on a shut tile (the structure itself is one mesh of its own, held by test/lib/structures-3d.js). And a declaration with a fault, on a page of its own, stands
     nothing and says so at boot.
   PLANTED for the joins (mq-v382, 2026-12-22, four faults, each alone in a copy outside the repository, all red): the join rule
   never asked ('the rule "join" did not go red on its plant (a canopy joined at the end where there is no building)'); where
   an end meets its building read the wrong way round as it is turned ("no building from an outline is there, at (15,10.3)");
   a building's own tile stamped by the wall that meets it ("takes 1 of the building's own tiles (8,3)"); and that tile told as
   ground that is not plain floor ("would shut (8,3), which is "▓"").
   PLANTED (2026-12-12, 53 faults, each alone in a copy outside the repository and run there as
   `node test/lib/structures-seam.js --base HEAD`; 50 red, 3 green, each green written down as what it is):
   · 1, red, each making a rule miss its own plant (naming nothing, or another rule) or the good declaration name one:
     the grid taking whole tiles only (the good declaration refused: "grid: t[1] x is 10.5"); STRUCTURES allowed to be a
     list (shape); the list of keys letting "side" and "h" through (key); a world the pack does not lay skipped without a
     word (world); an unknown shape reported under "shape" (name); the span and `at` tests both dropped (name); the
     half-tile test dropped (grid); the turn tested as a range, so 0.5 passes (turn); the shape's own refusals never asked
     (set); the south edge not tested (bounds); the footprint read from the span, not from spanOf (bounds); a "#" and a
     place a person is stood each let under a footprint, and a building refused without saying it is one (floor); the
     building looked for behind turn 0 whatever the turn (front); overlap measured on the span, not spanOf (overlap); a row
     asked whether it is the letter, not whether it holds it (letter); a shut tile where a person is stood let through, and
     only a structure at "front" asked for a way through (shut; sentence 3's own line red too: "the arcade on a whole tile
     leaves no way through it, and stands").
   · 1, GREEN: the name rule's span test dropped alone. No shape of the library says where it stands without saying its span
     too, so the `at` test still refuses it, and no plant asks either half alone. Harmless today; a hole the day a shape says
     one and not the other.
   · 1, GREEN until 2026-12-13, red since: a shape that lists no settings taking any setting it is handed. The plant "a
     setting on the arcade, which lists none" went out of date when the arcade began to list its depth (2026-12-11), and no
     plant handed a setting to the pergola, the one structure that lists none. The pergola now has a plant of its own ("a
     setting on the pergola, which lists none"), and the arcade's says what it asks today ("a setting the arcade does not
     list"). Planted in a copy outside the repository (the settings test asked only of a shape that lists some), the new
     plant goes red: 'the rule "set" did not go red on its plant (a setting on the pergola, which lists none)'; the check
     as it was stays green on the same copy.
   · 2, red: the knee-height test dropped (a lantern shuts its tile); the walked-on test dropped (a floor shuts four); a step
     that brushes a part shutting both its ends; a part as near to both ends shutting only the first; the step rule never
     shutting anything; a ball's footprint at half its radius; the wrong sign on a part's turn about the upright; a part's
     stretch ignored; a half ring's footprint taken from its two ends only; the canopy's hoop hung down to the floor (it shuts
     tiles where none of its four posts stands).
   · 3, red: the plinths under the arcade's free piers widened, 0.6 added to their width where 0.06 was (every way through it
     shut); no way ever counted open.
   · 4, red: every top but the first kept ("snow would miss 1"); the tops kept where the library builds them, not where the
     structure stands ("out by 6.0000 tiles").
   · 5, red: the quarter turn running the other way; turn 3 not swapping width and depth; each part's own turn reversed (red
     on sentence 4's lines only: a box turned half round has the same footprint, so sentence 5's own lines stay quiet).
     The canopy's lines, planted 2026-12-22, red: its board hung at the back of it ("the canopy turned 0 has its name's
     board -1.90 to -1.89 from its middle toward +y"); the canopy alone turned the other way round; and back to front.
   · 6, red: the structures standing despite a fault; a fault refused without a word; the letter solid with nothing declared;
     boot logging a line with nothing declared; the letter laid in each world's first row with nothing declared.
   · The check's own additions, in its block for 4 and 5, red: boot finding the tiles without the rows; stamping never making
     the letter solid; stAt naming the world's first structure for every tile.
   · 7, red: flatG drawing the letter as "#"; flatG turning the outlines' letter into floor as well. GREEN here: the top camera
     handed the raw letter, which only the browser half sees; that half was not run in this round, so whether it catches
     this plant is untested.
   · 8, red: the library not loading with flat cameras; three.js loading too; every flat shell loading the library; the
     library loading after engine.js.
   · The joins (2026-12-22, mq-v383), each red as the rule that did not go red on its own plant in the list below: short posts
     in the air over a roof let through; beams through a taller building, or through the low wall round a roof, let through; only
     the middle of the three posts asked; a join over another structure, across the last way through one, or out of the world let
     through (the last asked at the south edge alone, and a join over another's join, too; and the ways asked of the pair one way
     round only, or with every turn taken as odd); a join's end that only inherits its reach taken. And boot shutting no tile of a joined structure: "does not shut
     its wall and its piers and leave its middle arch open".
   · The four gaps (2026-12-23, mq-v384), this check run on the engine as it was before them, 12 lines red: every plant below
     that names a pitched roof, a roof in sections, a taller building past or on the way to a low one, an entrance block, ground
     that is not plain floor, a porch, two joins together and piers with nothing joined named nothing; the second arcade joined
     was blamed for what its piers alone do; and an arcade meeting a building forward of it, or at the middle of its end, was
     refused. And, in the shape: the piers told by their middles only (the pier half over the wall's face stands), and a join's
     ground told without its cap (two caps cross).
   · For whoever plants next: a plant that writes the seam's end marker (the text that starts building the worlds) inside the
     seam cuts the seam short, and goes red for that ("0 of the 15 declared structures stand"), not for its own fault.

   Run:  node test/lib/structures-seam.js                 this tree, held to origin/main for 6 and 8
         node test/lib/structures-seam.js --base <ref>    … to another commit
         node test/lib/structures-seam.js --engine <dir>  the engine in <dir> (its engine/engine.js, engine/shapes.js and
                                                          engine/boot.js) in place of this tree's: how a check is shown red
                                                          on a copy with a fault planted in it, outside the repository
   · What a review of those rules found (2026-12-23), this check run on them as they first were, 6 lines red: two beds before a
     canopy joined at both ends, with open ground past them; a bed before one half and a bed behind the other; a tall roof section
     far from the beams; a pier on the line two buildings share; an arcade flat against a wall; and a neighbour's ledge through
     the canopy's roof, which was let stand.
   · The arcade six tiles wide (2026-12-27), red: the shape no longer saying that every way through it stays open (shut); its joins starting
     where the narrow one's would (join). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const parts = require('./parts.js');
const ROOT = parts.ROOT;

/* ---- the seam, cut out of an engine ---- */
const SEAM_FROM = 'const OUTLINEG=', SEAM_TO = 'Object.keys(WORLD_DEFS).forEach(id=>{';
const NAMES = ['structFaults', 'structParts', 'structShut', 'structStand', 'structFoot', 'structPartFoot', 'flatG', 'STRUCT', 'STRUCTAT', 'STRUCTBAD',
  'STRUCTG', 'STRUCTKEYS', 'BODYR', 'KNEE', 'STEPH', 'stAt', 'OUTL', 'OUTLINEG', 'outlineFaults', 'outlinePlaces'];
function cutSeam(src, label) {
  const a = src.indexOf(SEAM_FROM), b = a < 0 ? -1 : src.indexOf(SEAM_TO, a);
  if (a < 0 || b < 0) throw new Error(label + ' has no ' + JSON.stringify(SEAM_FROM) + ' … ' + JSON.stringify(SEAM_TO) + ', so the seam cannot be cut out of it');
  return src.slice(a, b);
}
/* run the seam as boot runs it: `g` the globals it reads (WORLD_DEFS is changed in place, as at boot) */
function runSeam(code, label, g) {
  const keys = ['WORLD_DEFS', 'SOLID', 'SHAPES', 'mqwarn', 'PL', 'PORTALS', 'TRV', 'OUTLINES', 'STRUCTURES', 'UI'];
  const body = code + '\n;return {' + NAMES.map(n => n + ':typeof ' + n + '!=="undefined"?' + n + ':undefined').join(',') + '};';
  let f;
  try { f = new Function(...keys, body); } catch (e) { throw new Error('the seam cut from ' + label + ' is not code that runs: ' + e.message); }
  return f(...keys.map(k => k === 'UI' ? { en: {}, es: {} } : g[k]));   /* UI, the game's languages, which the boot asks of what a shop that opens soon says */
}
const loadShapes = (src, label) => { try { return new Function(src + '\n;return SHAPES;')(); } catch (e) { throw new Error(label + ' did not load on its own: ' + e.message); } };

/* ---- geometry the check does for itself ---- */
function hull(P) {
  const Q = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  Q.forEach(q => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-12) lo.pop(); lo.push(q); });
  Q.reverse().forEach(q => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-12) up.pop(); up.push(q); });
  const H = lo.slice(0, -1).concat(up.slice(0, -1));
  return H.length ? H : [Q[0]];
}
/* how far (x,y) is from an outline seen from above: nought inside it */
function distTo(H, x, y) {
  const n = H.length;
  if (n > 2) { let inside = true; for (let i = 0; i < n; i++) { const a = H[i], b = H[(i + 1) % n]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) { inside = false; break; } } if (inside) return 0; }
  let d = Infinity;
  for (let i = 0; i < n; i++) { const a = H[i], b = H[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy,
    t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0; d = Math.min(d, Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y)); }
  return d;
}
const plain = (W, H) => Array.from({ length: H }, () => '.'.repeat(W));
const key = t => t[0] + ',' + t[1];
const PLACE = (x, y, why) => ({ world: 't', x, y, why: why || 'a planted spawn' });

/* ═══ 1 · THE RULES, EACH ON ITS OWN PLANT ═══
   One world, `t`, 30 by 20 of plain floor, with a building from an outline across its top (y 0 to 4, x 2 to 28) for a structure
   at "front" to stand against, a "#" at (20,15) and a person stood at (1,18). The porch at (6,5) faces down the rows with its
   back edge 0.15 inside the building's wall; the arcade at (10.5,7.5) is on a half tile, where its middle arch is open; the
   canopy at (15,10) on whole tiles. */
const BLD = { pts: [[2, 0], [28, 0], [28, 4], [2, 4]], wall: '#B5653A', cap: '#6B3A26', h: 2 };
const GOOD = [{ shape: 'porch', x: 6, y: 5, turn: 0 }, { shape: 'arcade', x: 10.5, y: 7.5, turn: 0 }, { shape: 'canopy', x: 15, y: 10, turn: 0 }];
/* a canopy a tile off the building's street wall, its left end toward it, and an arcade that stands in front of it (mq-v382) */
const NEAR = { shape: 'canopy', x: 15, y: 7, turn: 1 }, BACK = { shape: 'arcade', x: 10.5, y: 5.5, turn: 0 };
const BOX = (x0, y0, x1, y1) => Object.assign({}, BLD, { pts: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] });
/* a canopy with two ways through it, and an arcade on either side joined to a post of a building in front of its middle, each
   across one of them (mq-v384) */
const TWO = [{ shape: 'canopy', x: 15, y: 10, turn: 0 }, { shape: 'arcade', x: 10.5, y: 12.5, turn: 0, set: { join: [null, { out: 2.5 }] } }, { shape: 'arcade', x: 19.5, y: 12.5, turn: 0, set: { join: [{ out: 2.5 }, null] } }];
const PLACES = [PLACE(1, 18)];
const g1 = (e, k, v) => Object.assign({}, e, { [k]: v });
/* a library a plant may hand in place of the real one: the real shapes, and one planted shape over them */
const libWith = (lib, name, fn, span, at, settings) => { const f = Object.assign(fn, { span, at }); if (settings) f.settings = settings; return Object.assign({}, lib, { [name]: f }); };
/* [the rule that must be named, what is wrong, the declaration, {defs, places, lib} when not the usual] */
function reds(lib) {
  const P = GOOD[0], A = GOOD[1], Cn = GOOD[2];
  /* a post at the very edge of a footprint, whose centre-tile is outside the footprint: it shuts a tile nobody stands it on */
  const edgePost = libWith(lib, 'edgePost', () => [{ s: 'box', x: 0, y: 0.5, z: 0.25, w: 0.1, h: 1, d: 0.12, c: '#888888', part: 'post' }], [1, 0.6], 'ground');
  /* a porch that refuses a side it does not know (the real one takes any and keeps 1): the "throws" branch of the rule */
  const fussy = libWith(lib, 'porch', o => { if (o && o.side !== undefined && o.side !== 1 && o.side !== -1) throw new Error('a porch is open on the side 1 or -1'); return lib.porch(o); }, lib.porch.span, lib.porch.at, lib.porch.settings);
  /* an arcade whose piers are each three times as wide: every arch shut, at the half tile where the real one leaves one open */
  const fat = libWith(lib, 'arcade', () => lib.arcade().map(q => q.part === 'pier' || q.part === 'plinth' ? Object.assign({}, q, { w: q.w * 3 }) : q), lib.arcade.span, lib.arcade.at);
  return [
    ['shape', 'STRUCTURES is a list', [P]],
    ['shape', 'STRUCTURES is a word', 'porch'],
    ['shape', 'a world\'s structures are one structure, not a list', { t: P }],
    ['shape', 'a structure is a word', { t: ['porch'] }],
    ['shape', 'a structure is a list', { t: [[6, 5]] }],
    ['key', 'a structure says a key it does not have', { t: [g1(P, 'side', -1)] }],
    ['key', 'a structure says its height', { t: [g1(Cn, 'h', 3)] }],
    ['world', 'a world the pack does not lay', { nowhere: [P] }],
    ['world', 'a world whose name every object answers to', { constructor: [P] }],
    ['name', 'a shape there is not', { t: [g1(P, 'shape', 'fountain')] }],
    ['name', 'a shape of the library that is no structure (it says no span)', { t: [g1(P, 'shape', 'bench')] }],
    ['name', 'a shape whose name every object answers to', { t: [g1(P, 'shape', 'constructor')] }],
    ['name', 'a shape named by a number', { t: [g1(P, 'shape', 7)] }],
    ['name', 'no shape at all', { t: [{ x: 6, y: 5, turn: 0 }] }],
    ['grid', 'a middle off the half tiles', { t: [g1(Cn, 'x', 15.3)] }],
    ['grid', 'a middle in words', { t: [g1(Cn, 'y', '10')] }],
    ['grid', 'a middle without end', { t: [g1(Cn, 'x', Infinity)] }],
    ['grid', 'a middle that is not a number', { t: [g1(Cn, 'y', NaN)] }],
    ['grid', 'no middle across', { t: [{ shape: 'canopy', y: 10, turn: 0 }] }],
    ['turn', 'four quarter turns', { t: [g1(Cn, 'turn', 4)] }],
    ['turn', 'half a quarter turn', { t: [g1(Cn, 'turn', 0.5)] }],
    ['turn', 'a turn in words', { t: [g1(Cn, 'turn', '1')] }],
    ['turn', 'no turn', { t: [{ shape: 'canopy', x: 15, y: 10 }] }],
    ['turn', 'a turn backwards', { t: [g1(Cn, 'turn', -1)] }],
    ['set', 'settings that are a word', { t: [g1(P, 'set', 'east')] }],
    ['set', 'settings that are a list', { t: [g1(P, 'set', [-1])] }],
    ['set', 'settings that are a number', { t: [g1(P, 'set', 5)] }],
    ['set', 'settings that are true', { t: [g1(P, 'set', true)] }],
    ['set', 'a porch whose walled side is a word it does not know (it would quietly build a plain wall)', { t: [g1(P, 'set', { wall: 'tower' })] }],
    ['set', 'a planter bed planted with a tree, too tall for a bed (it would quietly keep its own planting)', { t: [{ shape: 'planterBed', x: 15, y: 12, turn: 0, set: { plant: 'tree' } }] }],
    ['set', 'a setting the porch does not list', { t: [g1(P, 'set', { colour: '#FFFFFF' })] }],
    ['set', 'a setting the arcade does not list (it lists its depth, its joins and its width)', { t: [g1(A, 'set', { name: 'Arcos' })] }],
    ['set', 'a setting on the pergola, which lists none', { t: [{ shape: 'pergola', x: 6, y: 5, turn: 0, set: { name: 'Arcos' } }] }],
    ['set', 'a setting the shape refuses (it throws)', { t: [g1(P, 'set', { side: 2 })] }, { lib: fussy }],
    ['bounds', 'a canopy over the west edge', { t: [g1(Cn, 'x', 1)] }],
    ['bounds', 'a canopy over the south edge', { t: [g1(Cn, 'y', 18.5)] }],
    ['bounds', 'an arcade turned across the east edge', { t: [{ shape: 'arcade', x: 29.5, y: 10, turn: 2 }] }],
    ['set', 'an arcade five tiles wide', { t: [g1(A, 'set', { wide: 5 })] }, { says: /wide is 5: it is 4 tiles, or 6/ }], ['set', 'an arcade whose width is a word', { t: [g1(A, 'set', { wide: 'wide' })] }, { says: /wide is "wide"/ }],
    ['bounds', 'an arcade six tiles wide over the east edge, which only its width takes over', { t: [{ shape: 'arcade', x: 28, y: 10, turn: 0, set: { wide: 6 } }] }],
    ['overlap', 'an arcade six tiles wide beside a planter bed, which only its width reaches', { t: [{ shape: 'arcade', x: 10, y: 12, turn: 0, set: { wide: 6 } }, { shape: 'planterBed', x: 13.5, y: 12, turn: 0 }] }],
    ['join', 'an arcade six tiles wide joined to where a narrow one would meet the building', { t: [{ shape: 'arcade', x: 14, y: 12, turn: 0, set: { wide: 6, join: [{ out: 3 }, null] } }] }, { outl: { t: [BOX(8.5, 11, 9.5, 14)] } }],
    ['bounds', 'an arcade a tile and a half deep over the south edge, which only its depth takes over', { t: [{ shape: 'arcade', x: 10.5, y: 19.5, turn: 0, set: { depth: 1.5 } }] }],
    ['bounds', 'a canopy six tiles deep over the south edge, which only its depth takes over', { t: [{ shape: 'canopy', x: 15, y: 17.5, turn: 0, set: { depth: 6 } }] }],
    ['set', 'a canopy deeper than it may be', { t: [g1(Cn, 'set', { depth: 9 })] }],
    ['floor', 'a canopy on a "#"', { t: [{ shape: 'canopy', x: 20, y: 15, turn: 0 }] }],
    ['floor', 'a canopy over a building from an outline', { t: [{ shape: 'canopy', x: 22, y: 5, turn: 0 }] }],
    ['floor', 'a canopy over the place a person is stood', { t: [{ shape: 'canopy', x: 15, y: 10, turn: 0 }] }, { places: [PLACE(14, 9, 'a planted door\'s landing')] }],
    ['front', 'a porch a step out from the building', { t: [g1(P, 'y', 6)] }],
    ['front', 'a porch turned with its back to the street', { t: [g1(P, 'turn', 2)] }],
    ['front', 'a porch on open ground with no building anywhere', { t: [{ shape: 'porch', x: 6, y: 12, turn: 0 }] }],
    ['front', 'a pergola a tile out from the building', { t: [{ shape: 'pergola', x: 12.5, y: 6, turn: 0 }] }],
    ['overlap', 'two canopies over one patch', { t: [Cn, g1(Cn, 'x', 17)] }],
    ['overlap', 'an arcade under a canopy', { t: [Cn, { shape: 'arcade', x: 15.5, y: 10.5, turn: 0 }] }],
    ['overlap', 'two arcades a tile and a half deep, a tile apart, which only their depth makes meet', { t: [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0, set: { depth: 1.5 } }, { shape: 'arcade', x: 10.5, y: 13.5, turn: 0, set: { depth: 1.5 } }] }],
    ['set', 'an arcade joined farther out than it may be', { t: [g1(A, 'set', { join: [{ out: 4 }, null] })] }],
    ['set', 'an arcade whose join is one end, not a list of two', { t: [g1(A, 'set', { join: { out: 1 } })] }],
    ['set', 'a canopy joined with an end that turns back, which only a wall does', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.5, back: 0.5 }, null] } })] }],
    ['set', 'a canopy raised higher than it may be', { t: [g1(Cn, 'set', { rise: 3 })] }],
    ['join', 'a canopy joined at the end where there is no building', { t: [Object.assign({}, NEAR, { set: { join: [null, { out: 1.5 }] } })] }],
    ['join', 'a canopy whose join stops short of the building', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 0.8 }, null] } })] }],
    ['join', 'a canopy joined at a corner, one of its three piers over the street', { t: [Object.assign({}, NEAR, { x: 3.5, set: { join: [{ out: 1.5, rest: 1.2 }, null] } })] }],
    ['join', 'a canopy whose short posts end in the air over the roof', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.5 }, null] } })] }],
    ['join', 'a canopy whose beams run into a tall building\'s wall', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.5, rest: 1.2 }, null] } })] }, { outl: { t: [Object.assign({}, BLD, { h: 3.4 })] } }],
    ['join', 'a canopy whose beams run through the low wall round a roof', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.5, rest: 1.2 }, null] } })] }, { outl: { t: [Object.assign({}, BLD, { h: 3, roof: { kind: 'flat', wall: 0.3 } })] } }],
    ['bounds', 'a canopy whose join reaches out of the world', { t: [{ shape: 'canopy', x: 10, y: 17, turn: 1, set: { join: [null, { out: 1.5, rest: 1.2 }] } }] }, { outl: { t: [BOX(5, 19.2, 15, 20.6)] } }],
    ['overlap', 'an arcade whose join runs through a planter bed', { t: [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0, set: { join: [{ out: 3 }, null] } }, { shape: 'planterBed', x: 7, y: 12.5, turn: 1 }] }, { outl: { t: [BOX(5.2, 11, 5.8, 14)] } }],
    ['shut', 'an arcade whose join walls up the only way through another', { t: [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0, set: { join: [{ out: 3 }, null] } }, { shape: 'arcade', x: 4.5, y: 12.5, turn: 1 }] }, { outl: { t: [BOX(5.2, 11, 5.8, 14)] } }],
    ['shut', 'an arcade walled up by the join of one listed after it, both across the rows', { t: [{ shape: 'arcade', x: 9.5, y: 10.5, turn: 0 }, { shape: 'arcade', x: 14.5, y: 11.5, turn: 2, set: { join: [null, { out: 3, back: 0.8 }] } }] }, { outl: { t: [BOX(6, 12, 11, 14)] } }],
    ['bounds', 'a canopy whose join reaches out past the first column', { t: [{ shape: 'canopy', x: 3, y: 13, turn: 0, set: { join: [{ out: 1.5, rest: 1.2 }, null] } }] }, { outl: { t: [BOX(-0.6, 10, 0.05, 16)] } }],
    ['overlap', 'two arcades whose joins run into each other', { t: [{ shape: 'arcade', x: 5.5, y: 12.5, turn: 0, set: { join: [null, { out: 3 }] } }, { shape: 'arcade', x: 14.5, y: 12.5, turn: 0, set: { join: [{ out: 3 }, null] } }] }, { outl: { t: [BOX(9.4, 11, 10.6, 14)] } }],
    ['set', 'an arcade whose join is a list with an empty place', { t: [g1(A, 'set', { join: [, null] })] }],
    ['set', 'an arcade whose join end only inherits how far it runs', { t: [g1(A, 'set', { join: [Object.create({ out: 1 }), null] })] }],
    ['join', 'an arcade whose end turns back short of the building behind it', { t: [Object.assign({}, BACK, { set: { join: [{ out: 0.5, back: 1.1 }, null] } })] }],
    /* the joins' four gaps, closed (mq-v384). The beams, held to every building they pass over and to what each has on top */
    ['join', 'a canopy whose beams run through a pitched roof, its walls low enough', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.5, rest: 1.2 }, null] } })] }, { outl: { t: [Object.assign({}, BLD, { roof: { kind: 'hip', rise: 1.2 } })] } }],
    ['join', 'a canopy whose beams run through a roof in sections', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.5, rest: 1.2 }, null] } })] }, { outl: { t: [Object.assign({}, BLD, { roof: { kind: 'sections', sections: [{ pts: [[2, 0], [28, 0], [28, 4], [2, 4]], kind: 'gable', rise: 1.2, along: 'x' }] } })] } }],
    ['join', 'a canopy whose beams run through a taller building past the low one it stands on', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.5, rest: 1.2 }, null] } })] }, { outl: { t: [BOX(2, 3.2, 28, 4), Object.assign(BOX(2, 0, 28, 3.2), { h: 4 })] } }],
    ['join', 'a canopy whose beams run through a taller building on the way to a lower one', { t: [{ shape: 'canopy', x: 15, y: 8, turn: 1, set: { join: [{ out: 2.5, rest: 1.2 }, null] } }] }, { outl: { t: [BLD, Object.assign(BOX(12, 4.2, 18, 5.4), { h: 4 })] } }],
    ['join', 'a canopy whose beams run through an entrance block that stands over a low roof', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.5, rest: 1.2 }, null] } })] }, { outl: { t: [Object.assign({}, BLD, { fronts: [{ edge: 2, pieces: [{ kind: 'wall', w: 11 }, { kind: 'gate', w: 4, lift: 1.4 }, { kind: 'wall', w: 11 }] }] })] } }],
    ['join', 'a canopy whose beams run through the roof of a shop on a low building', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.5, rest: 1.2 }, null] } })] }, { outl: { t: [Object.assign({}, BLD, { fronts: [{ edge: 2, pieces: [{ kind: 'wall', w: 9 }, { kind: 'shop', w: 8, rise: 0.9, name: 'LUNA' }, { kind: 'wall', w: 9 }] }] })] } }],
    ['join', 'a canopy whose piers stand half over the wall\'s face', { t: [Object.assign({}, NEAR, { set: { join: [{ out: 1.25, rest: 1.2 }, null] } })] }],
    ['overlap', 'two arcades whose joins cross by the edge of their caps alone', { t: [{ shape: 'arcade', x: 14.5, y: 12.5, turn: 0, set: { depth: 0.25, join: [{ out: 3 }, null] } }, { shape: 'arcade', x: 6.5, y: 12, turn: 0, set: { join: [null, { out: 3 }] } }] }, { outl: { t: [BOX(9, 12.3, 10, 13), BOX(11.2, 11, 12, 12)] } }],
    /* ways through, closed by others whatever stands before or behind, however many close it together, and the red says how */
    ['shut', 'an arcade whose join walls up the only way through another whose far side is not plain floor', { t: [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0, set: { join: [{ out: 3 }, null] } }, { shape: 'arcade', x: 4.5, y: 12.5, turn: 1 }] }, { outl: { t: [BOX(5.2, 11, 5.8, 14)] }, lay: [3, 12, ','], says: /^t\[0\] is joined across the last way through t\[1\]$/ }],
    ['shut', 'an arcade whose join walls up the whole front of a porch', { t: [{ shape: 'porch', x: 6, y: 5, turn: 0 }, { shape: 'arcade', x: 10.5, y: 6.5, turn: 0, set: { join: [{ out: 3 }, null] } }] }, { outl: { t: [BLD, BOX(5, 6.1, 5.8, 7)] }, says: /^t\[1\] is joined across the last way through t\[0\]$/ }],
    ['shut', 'two arcades whose joins close a canopy\'s two ways together, and neither alone', { t: TWO }, { outl: { t: [BOX(14.9, 12, 15.1, 13)] }, says: /^t\[1\] and t\[2\] are joined across the last way through t\[0\]$/ }],
    ['shut', 'an arcade a tile over in front of another, its piers in the way, and nothing joined', { t: [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0 }, { shape: 'arcade', x: 11.5, y: 13.5, turn: 0 }] }, { says: /^t\[1\] stands across the last way through t\[0\]$/ }],
    ['shut', 'two beds that close the whole mouth of a canopy together, each half of it', { t: [{ shape: 'canopy', x: 15, y: 10, turn: 0 }, { shape: 'planterBed', x: 14, y: 12.5, turn: 0 }, { shape: 'planterBed', x: 16, y: 12.5, turn: 0 }] }, { says: /^t\[1\] and t\[2\] stand across the last way through t\[0\]$/ }],
    ['join', 'a canopy whose roof runs through the ledge of a taller building behind it', { t: [{ shape: 'canopy', x: 15, y: 10, turn: 0, set: { join: [{ out: 1.5, rest: 1.2 }, null] } }] }, { outl: { t: [BOX(6, 8, 12.5, 14), Object.assign(BOX(13, 2, 24, 7.9), { h: 4, roof: { kind: 'flat', ledge: { out: 0.6, thick: 0.3 } } })] } }],
    ['shut', 'the same with the second joined, and still its piers alone in the way', { t: [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0 }, { shape: 'arcade', x: 11.5, y: 13.5, turn: 0, set: { join: [null, { out: 1 }] } }] }, { outl: { t: [BOX(14.2, 13, 15, 14)] }, says: /^t\[1\] stands across the last way through t\[0\]$/ }],
    ['letter', 'a world that lays the letter itself', { t: [Cn] }, { defs: 'letter' }],
    ['shut', 'a post at the edge shuts the place a person is stood, which is not under it', { t: [{ shape: 'edgePost', x: 5.5, y: 10, turn: 0 }] }, { lib: edgePost, places: [PLACE(5, 10)] }],
    ['shut', 'the arcade on a whole tile across and a half tile deep: its four piers shut all four ways through', { t: [{ shape: 'arcade', x: 10, y: 7.5, turn: 0 }] }],
    ['shut', 'the arcade six tiles wide with its middle on a half tile, a pier in the middle of four of its lines', { t: [{ shape: 'arcade', x: 10.5, y: 12, turn: 0, set: { wide: 6 } }] }, { says: /leaves 3 of the 5 lines of tiles through it open/ }],
    ['shut', 'the arcade six tiles wide and three quarters of a tile deep, nobody able to step past its piers', { t: [{ shape: 'arcade', x: 10, y: 12, turn: 0, set: { wide: 6, depth: 0.75 } }] }],
    ['shut', 'a planted arcade, its piers three times as wide, on the half tile', { t: [A] }, { lib: fat }],
  ];
}
/* the world of 1, as the outlines stamp it, and the outlines that stand */
function world1(E0, withLetter) {
  const rows = plain(30, 20); rows[15] = rows[15].slice(0, 20) + '#' + rows[15].slice(21);
  if (withLetter) rows[19] = rows[19].slice(0, 29) + E0.STRUCTG;
  const defs = { t: rows }, S = new Set(['#']);
  const E = runSeam(E0.code, E0.label, { WORLD_DEFS: defs, SOLID: S, SHAPES: E0.lib, mqwarn: () => {}, PL: {}, OUTLINES: { t: [BLD] } });
  return { defs, outl: E.OUTL };
}

/* ═══ the node half ═══ */
function nodeCheck(argv) {
  const arg = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  const base = arg('--base') || 'origin/main', engDir = arg('--engine');
  const F = [], said = [];
  const treeRead = f => fs.readFileSync(path.join(engDir ? path.resolve(engDir) : ROOT, f), 'utf8');
  const baseRead = f => execFileSync('git', ['-C', ROOT, 'show', base + ':' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
  const label = engDir ? 'the engine in ' + engDir : 'this tree';
  let E0, B;
  try {
    const lib = loadShapes(treeRead('engine/shapes.js'), label + '\'s engine/shapes.js');
    E0 = { code: cutSeam(treeRead('engine/engine.js'), label + '\'s engine/engine.js'), label, lib };
    E0.E = runSeam(E0.code, label, { WORLD_DEFS: {}, SOLID: new Set(), SHAPES: lib, mqwarn: () => {}, PL: {} });
    Object.assign(E0, { STRUCTG: E0.E.STRUCTG });
    B = parts.loadBuilder(treeRead('engine/engine3d.js'), label + '\'s engine/engine3d.js').fresh();
  } catch (e) { console.log('FAIL: ' + e.message); return 1; }
  const E = E0.E, lib = E0.lib;
  const need = ['structFaults', 'structParts', 'structShut', 'structStand', 'structFoot', 'structPartFoot'].filter(n => typeof E[n] !== 'function');
  if (need.length) { console.log('FAIL: ' + label + ' has no ' + need.join(', ') + ', so no structure can be stood or checked'); return 1; }
  ['BODYR', 'KNEE', 'STEPH'].forEach(n => { if (typeof E[n] !== 'number' || !isFinite(E[n]) || E[n] < 0) F.push(label + '\'s ' + n + ' is ' + E[n] + ', and the rule needs it as a number'); });
  if (typeof E.STRUCTG !== 'string' || E.STRUCTG.length !== 1) F.push(label + '\'s STRUCTG is ' + JSON.stringify(E.STRUCTG) + ', and a tile is one letter');
  if (F.length) { F.forEach(m => console.log('FAIL: ' + m)); return 1; }
  const { BODYR, KNEE, STEPH } = E;
  const NAMES5 = Object.keys(lib).filter(k => typeof lib[k] === 'function' && Array.isArray(lib[k].span) && typeof lib[k].at === 'string');
  if (NAMES5.length < 5) F.push('the shape library has ' + NAMES5.length + ' structure(s) (' + NAMES5.join(', ') + '), and this check asks the five of the walkway');

  /* ---- 1 · the rules, each on its plant; the good declaration names nothing ---- */
  {
    const w = world1(E0, false), wl = world1(E0, true), R = reds(lib);
    const good = E.structFaults({ t: GOOD }, w.defs, PLACES, w.outl, lib);
    good.forEach(f => F.push('the good declaration (a porch, an arcade and a canopy on one plain floor) is refused: ' + f.rule + ': ' + f.msg));
    /* joined to the building they stand by, both are taken; and no tile of the building is counted among those they shut, so
       the letter of the building stays the letter it was (mq-v382) */
    const J = [Object.assign({}, NEAR, { set: { join: [{ out: 1.5, rest: 1.2 }, null] } }), Object.assign({}, BACK, { set: { depth: 1, join: [{ out: 0.5, back: 1.4 }, null] } })];
    E.structFaults({ t: J }, w.defs, PLACES, w.outl, lib).forEach(f => F.push('a canopy and an arcade joined to the building beside them are refused: ' + f.rule + ': ' + f.msg));
    const BED1 = { shape: 'planterBed', x: 14, y: 12.5, turn: 0 }, BED2 = { shape: 'planterBed', x: 16, y: 12.5, turn: 0 };
    /* and what those rules must let stand (mq-v384): an arcade's wall whose building stands level with its front or its middle
       and not its back, as its mirror image is; a canopy over a low roof with an entrance block elsewhere on it, or one that stands
       under its beams; an arcade joined across one of a canopy's two ways, the other left; and the canopy joined at both ends */
    [['an arcade whose wall meets a building that stands forward of it', [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0, set: { join: [{ out: 1 }, null] } }], [BOX(6, 12.6, 7.7, 15)]],
      ['an arcade whose wall ends a twentieth of a tile inside a building, its asked line along that building\'s side', [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0, set: { join: [{ out: 1 }, null] } }], [BOX(3, 11.9, 7.55, 12.6)]],
      ['an arcade whose wall, turned back, ends a twentieth of a tile inside a building behind it', [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0, set: { join: [{ out: 1, back: 0.5 }, null] } }], [BOX(3, 10, 8.4, 11.8)]],
      ['a canopy joined at both ends over two beds, its walk open past them on either side', [{ shape: 'canopy', x: 15, y: 10, turn: 0, set: { join: [{ out: 2, rest: 1.2 }, { out: 2, rest: 1.2 }] } }, BED1, BED2], [BOX(6, 6, 11.5, 16), BOX(18.5, 6, 24, 16)]],
      ['a canopy with one bed before half of it and one behind the other half, a way between them', [{ shape: 'canopy', x: 15, y: 10, turn: 0 }, BED1, { shape: 'planterBed', x: 16, y: 7.5, turn: 0 }], []],
      ['a canopy over a roof in sections, the tall one far from it', [J[0]], [Object.assign({}, BLD, { roof: { kind: 'sections', sections: [{ pts: [[22, 0], [28, 0], [28, 4], [22, 4]], kind: 'gable', rise: 1.2, along: 'x' }] } })]],
      ['a canopy whose pier ends on the line two buildings share, the lower one listed first', [{ shape: 'canopy', x: 15, y: 10, turn: 0, set: { join: [{ out: 2.41, rest: 1.2 }, null] } }], [Object.assign(BOX(11, 6, 13, 14), { h: 1.6 }), BOX(6, 6, 11, 14)]],
      ['the same arcade turned to face the other way', [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 2, set: { join: [null, { out: 1 }] } }], [BOX(6, 12.6, 7.7, 15)]],
      ['an arcade whose wall meets a building at the middle of its end', [{ shape: 'arcade', x: 10.5, y: 12.5, turn: 0, set: { join: [{ out: 1 }, null], depth: 1.5 } }], [BOX(6, 12.3, 7.7, 12.7)]],
      ['a canopy over a low roof whose entrance block is not under it', [J[0]], [Object.assign({}, BLD, { fronts: [{ edge: 2, pieces: [{ kind: 'gate', w: 4, lift: 1.4 }, { kind: 'wall', w: 22 }] }] })]],
      ['a canopy over a low roof whose shop is not under it', [J[0]], [Object.assign({}, BLD, { fronts: [{ edge: 2, pieces: [{ kind: 'shop', w: 8, rise: 0.9, name: 'LUNA' }, { kind: 'wall', w: 18 }] }] })]],
      ['a canopy whose beams clear a low pitched roof', [J[0]], [Object.assign({}, BLD, { roof: { kind: 'hip', rise: 0.8 } })]],
      ['an arcade joined across one of a canopy\'s two ways through', TWO.slice(0, 2), [BOX(14.9, 12, 15.1, 13)]],
      ['a canopy joined to a building at both ends', [{ shape: 'canopy', x: 15, y: 10, turn: 0, set: { name: 'A B', palm: true, join: [{ out: 1, rest: 1.2 }, { out: 2, rest: 1.2 }] } }], [BOX(9, 8, 12.5, 12), BOX(18.4, 7, 22, 13)]],
    ].forEach(([why, L, O]) => E.structFaults({ t: L }, w.defs, PLACES, { t: O }, lib).forEach(f => F.push(why + ' is refused: ' + f.rule + ': ' + f.msg)));
    { const rows = plain(30, 20).map((r, y) => y > 1 && y < 7 ? r.slice(0, 6) + E.OUTLINEG.repeat(14) + r.slice(20) : r);   /* its wall stamped, as the engine stamps it */
      E.structFaults({ t: [{ shape: 'arcade', x: 10.5, y: 7.5, turn: 0 }, { shape: 'planterBed', x: 11, y: 8.5, turn: 0 }] }, { t: rows }, PLACES, { t: [BOX(6, 2, 20, 7)] }, lib)
        .forEach(f => F.push('an arcade flat against a wall, which never had a way through, and a bed before it is refused: ' + f.rule + ': ' + f.msg)); }
    { const rows = plain(30, 20), S = new Set(['#']), defs = { t: rows };
      const Q = runSeam(E0.code, E0.label, { WORLD_DEFS: defs, SOLID: S, SHAPES: lib, mqwarn: () => {}, PL: {}, OUTLINES: { t: [BLD] }, STRUCTURES: { t: J } });
      const lost = []; for (let y = 0; y < 4; y++) for (let x = 2; x < 28; x++) if (defs.t[y][x] !== Q.OUTLINEG) lost.push(x + ',' + y);
      if (!Q.STRUCT.t) F.push('a canopy and an arcade joined to the building beside them do not stand');
      else if (![[8, 5], [9, 5], [11, 5]].every(([x, y]) => defs.t[y][x] === Q.STRUCTG) || defs.t[5][10] !== '.') F.push('an arcade joined to a building does not shut its wall and its piers and leave its middle arch open: its row reads ' + defs.t[5].slice(6, 15));
      else if (lost.length) F.push('a structure joined to a building takes ' + lost.length + ' of the building\'s own tiles (' + lost[0] + ')');
      else if (Q.STRUCT.t.some(s => s.shut.some(([x, y]) => y < 4 && x >= 2 && x < 28))) F.push('a structure joined to a building says it shuts a tile of the building'); }
    const ruleSet = new Set();
    R.forEach(([rule, why, decl, o]) => { o = o || {};
      const W1 = o.defs === 'letter' ? wl : w, lay = o.lay;   /* `lay`: one tile of the world laid as another letter */
      const defs1 = lay ? { t: W1.defs.t.map((r, y) => y === lay[1] ? r.slice(0, lay[0]) + lay[2] + r.slice(lay[0] + 1) : r) } : W1.defs;
      const got = E.structFaults(decl, defs1, o.places || PLACES, o.outl || W1.outl, o.lib || lib);
      const named = got.filter(f => f.rule === rule), other = got.filter(f => f.rule !== rule);
      if (!named.length) F.push('the rule "' + rule + '" did not go red on its plant (' + why + '): it named ' + (got.map(f => f.rule + ' (' + f.msg + ')').join(', ') || 'nothing'));
      else if (o.says && !named.some(f => o.says.test(f.msg))) F.push('the plant for "' + rule + '" (' + why + ') is red, and not in the words that say whose fault it is (' + o.says + '): ' + named.map(f => f.msg).join(', '));
      else if (other.length) F.push('the plant for "' + rule + '" (' + why + ') named another rule as well: ' + other.map(f => f.rule + ' (' + f.msg + ')').join(', '));
      else ruleSet.add(rule); });
    const ALL = ['shape', 'key', 'world', 'name', 'grid', 'turn', 'set', 'bounds', 'floor', 'front', 'overlap', 'join', 'letter', 'shut'];
    const missing = ALL.filter(r => !R.some(x => x[0] === r));
    if (missing.length) F.push('no plant asks the rule(s) ' + missing.join(', '));
    /* the floor rule's three ways, each its own plant, each saying which */
    [['a "#"', /would stand on "#"/], ['a building', /inside a building from an outline/], ['a person', /would stand on a planted door's landing/]].forEach(([w3, re], i) => {
      const r = R.filter(x => x[0] === 'floor')[i]; if (!r) return;
      const W1 = w, got = E.structFaults(r[2], W1.defs, (r[3] && r[3].places) || PLACES, W1.outl, lib);
      if (!got.some(f => f.rule === 'floor' && re.test(f.msg))) F.push('the floor rule on ' + w3 + ' did not say so: ' + got.map(f => f.msg).join(' | ')); });
    said.push(R.length + ' plants each named their rule and no other (' + [...ruleSet].join(', ') + '), and the good declaration named nothing');
  }

  /* ---- the baked parts, as a camera is handed them ---- */
  const bakeOf = p => { const pos = B.t3BakeParts([p], h => h).pos, xy = []; let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < pos.length; i += 3) { lo = Math.min(lo, pos[i + 1]); hi = Math.max(hi, pos[i + 1]); xy.push([pos[i], pos[i + 2]]); }
    if (!xy.length) return null;
    const cx = p.x || 0, cz = p.z || 0, R = Math.max(...xy.map(q => Math.hypot(q[0] - cx, q[1] - cz)));
    return { lo, hi, H: hull(xy), pos, slack: (p.s || 'box') === 'box' ? FL : R * (Math.SQRT2 - 1) + FL }; };
  const FL = 1e-5;   /* a baked corner is a 32-bit float: at thirteen tiles from the origin it is good to about a millionth of a tile */
  const W2 = 26, H2 = 20, rows2 = plain(W2, H2);
  const at2 = [[13, 10], [13.5, 10.5]];

  /* ---- 2 · only the post or pier shuts ----
     Part by part, so a part whose footprint is wrong is seen even where another part shuts the same tile: each part that
     stands on the floor (its baked corners: lowest under KNEE, top over STEPH) must shut every tile a person stood on would
     overlap it, and one end of every step between neighbours (centre to centre, across or down) that a person would brush it
     on, the end nearer it (or either, as near); and no tile farther than a person's half width from it, nor one that is the
     far end of every step past it it lies across (and, round, the square round its circle); each part that does not shuts
     nothing. The whole structure is held to the same on every step: no step it
     leaves open passes through any of its parts on the floor. Three shapes planted HERE, never in the library, stand with the
     five, so a turn about the upright, a round footprint, a ring, a stretched ball and the height a part must stand under
     are asked whatever the five happen to have on the floor: a low wall set askew; round posts, a ball, a cone, an upright
     half ring and a stretched stone (its middle on a tile's corner, so only its stretched ends reach a step) in a row; and a low rail with a lantern hung beside it. The rail and the lantern carry
     the meaning, not the number: a rail at shin height trips anybody, so it shuts; a lantern at head height stops nobody, so
     it shuts nothing; neither is asked through KNEE. */
  {
    let asked = 0, tiles = 0, parts2 = 0, steps = 0;
    const tell = {};
    /* how far a person stepping straight from (ax,ay) to (bx,by) comes to an outline seen from above: nought across it */
    const segTo = (H, ax, ay, bx, by) => {
      const side = (o, p, q) => Math.sign((p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])), A = [ax, ay], B = [bx, by], n = H.length;
      let d = Math.min(distTo(H, ax, ay), distTo(H, bx, by));
      for (let i = 0; i < n; i++) { const p = H[i], q = H[(i + 1) % n], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy,
        t = L ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L)) : 0;
        d = Math.min(d, Math.hypot(ax + t * dx - p[0], ay + t * dy - p[1]));
        if (n > 1 && side(A, B, p) * side(A, B, q) < 0 && side(p, q, A) * side(p, q, B) < 0) d = 0; }
      return d; };
    /* how much farther than the other end the end it shuts may be measured here: the engine measures the outline it reasons
       about (a round part's square), this check the baked one, each end off by up to the part's slack */
    const NEAR = b => 2 * b.slack + FL;
    const NB = (tx, ty) => [[tx + 1, ty], [tx - 1, ty], [tx, ty + 1], [tx, ty - 1]].filter(([u, v]) => u >= 0 && v >= 0 && u < W2 && v < H2);
    const LIB2 = Object.assign({}, lib, {
      askew: Object.assign(() => [{ s: 'box', x: 0, y: 0.4, z: 0, w: 2.6, h: 0.8, d: 0.12, ry: 0.5, c: '#888888', part: 'wall' },
        { s: 'box', x: 0.2, y: 2, z: 0.3, w: 2.6, h: 0.2, d: 0.6, ry: 0.5, c: '#888888', part: 'beam' }], { span: [3, 2], at: 'ground' }),
      rounds: Object.assign(() => [{ s: 'cyl', x: -1.2, y: 0.5, z: 0.1, r: 0.15, h: 1, c: '#888888', part: 'post' },
        { s: 'sph', x: 0, y: 0.25, z: -0.2, r: 0.22, c: '#888888', part: 'ball' }, { s: 'cone', x: 1.1, y: 0.3, z: 0.25, r: 0.25, h: 0.6, c: '#888888', part: 'cone' },
        { s: 'cyl', x: 0.6, y: 0.4, z: 0, r: 0.08, h: 0.8, rz: 0.4, c: '#888888', part: 'leaning post' },
        { s: 'torus', x: -0.6, y: 0, z: -0.25, r: 0.3, t: 0.05, arc: Math.PI, ry: 0.4, c: '#888888', part: 'hoop' },
        { s: 'sph', x: 0, y: 0.15, z: 0, r: 0.15, sx: 2.2, sz: 0.6, ry: 0.3, c: '#888888', part: 'stretched stone' }], { span: [3, 1], at: 'ground' }),
      hung: Object.assign(() => [{ s: 'box', x: -0.8, y: 0.25, z: 0, w: 0.8, h: 0.1, d: 0.08, c: '#888888', part: 'low rail' },
        { s: 'sph', x: 0.8, y: 0.7, z: 0, r: 0.12, c: '#888888', part: 'lantern' }], { span: [3, 1], at: 'ground' }) });
    const OWN = ['askew', 'rounds', 'hung'];
    NAMES5.concat(OWN).forEach(nm => [0, 1, 2, 3].forEach(turn => at2.forEach(([x, y]) => {
      const e = { shape: nm, x, y, turn }, ps = E.structParts(e, LIB2), shut = E.structShut(ps, W2, H2), S = new Set(shut.map(key));
      const where = 'the ' + nm + ' at (' + x + ',' + y + ') turned ' + turn;
      if (nm === 'hung') ps.forEach(p => { const n = E.structShut([p], W2, H2).length;
        if (p.part === 'low rail' && !n) F.push(where + ': its low rail, a bar at shin height that anybody trips over, shuts no tile');
        if (p.part === 'lantern' && n) F.push(where + ': its lantern, hung at head height where it stops nobody, shuts ' + n + ' tile(s)'); });
      const baked = ps.map(bakeOf), floor = baked.map(b => !!b && b.lo < KNEE && b.hi > STEPH);
      if (!floor.some(Boolean)) { F.push(where + ' has no part standing on the floor, so nothing about what it shuts could be asked'); return; }
      asked++; tiles += shut.length;
      const union = new Set();
      ps.forEach((p, i) => { const b = baked[i]; if (!b) return;
        const Si = E.structShut([p], W2, H2); Si.forEach(t => union.add(key(t)));
        if (!floor[i]) { if (Si.length) F.push(where + ': its ' + p.part + ', which does not stand on the floor (lowest ' + b.lo.toFixed(3) + ', top ' + b.hi.toFixed(3) + '), shuts ' + Si.map(t => '(' + t + ')').join(' ')); return; }
        parts2++;
        const Ki = new Set(Si.map(key)), xs = b.H.map(q => q[0]), ys = b.H.map(q => q[1]);
        for (let ty = Math.max(0, Math.floor(Math.min(...ys) - 2)); ty <= Math.min(H2 - 1, Math.ceil(Math.max(...ys) + 2)); ty++)
          for (let tx = Math.max(0, Math.floor(Math.min(...xs) - 2)); tx <= Math.min(W2 - 1, Math.ceil(Math.max(...xs) + 2)); tx++) {
            const d = distTo(b.H, tx + 0.5, ty + 0.5), k = tx + ',' + ty;
            if (d < BODYR - FL && !Ki.has(k)) F.push(where + ': a person may stand on (' + tx + ',' + ty + ') with its ' + p.part + ' inside them, ' + d.toFixed(3) + ' from the tile\'s middle (it does not shut the tile)');
            NB(tx, ty).forEach(([u, v]) => { if (u < tx || v < ty) return; steps++;
              const ds = segTo(b.H, tx + 0.5, ty + 0.5, u + 0.5, v + 0.5);
              if (ds < BODYR - FL && !Ki.has(k) && !Ki.has(u + ',' + v)) F.push(where + ': a person may step from (' + tx + ',' + ty + ') to (' + u + ',' + v + ') through its ' + p.part + ', ' + ds.toFixed(3) + ' from the step (it shuts neither end)');
              /* one end shut and the other open is right where the shut end is shut for a person stood on it, or is the end
                 whose middle is nearer the part (the step rule shuts that end only, and both only when they are as near) */
              else if (ds < BODYR - FL && Ki.has(k) !== Ki.has(u + ',' + v)) { const [sx, sy, ox, oy] = Ki.has(k) ? [tx, ty, u, v] : [u, v, tx, ty];
                const dS = distTo(b.H, sx + 0.5, sy + 0.5), dO = distTo(b.H, ox + 0.5, oy + 0.5);
                /* both ends, when as near: measured on the outline the engine reasons about, since "as near" is said of that one */
                const Fe = E.structPartFoot(p);
                if (Fe && Math.abs(distTo(Fe, sx + 0.5, sy + 0.5) - distTo(Fe, ox + 0.5, oy + 0.5)) <= 1e-7) F.push(where + ': its ' + p.part + ' lies across the step from (' + tx + ',' + ty + ') to (' + u + ',' + v + '), as near to both ends, and it shuts only (' + sx + ',' + sy + ')');
                if (!(dS < BODYR + b.slack) && !(dS <= dO + NEAR(b))) F.push(where + ': its ' + p.part + ' lies across the step from (' + tx + ',' + ty + ') to (' + u + ',' + v + '), and it shuts only (' + sx + ',' + sy + '), the end ' + dS.toFixed(3) + ' from it, and not (' + ox + ',' + oy + '), ' + dO.toFixed(3) + ' from it'); } });
            /* a tile it shuts: a person stood on it would overlap it, or it is the nearer end (or as near) of a step out of it that
               passes within a person's half width of it; never the far end of a step whose other end is nearer */
            if (Ki.has(k) && !(d < BODYR + b.slack)) { const past = NB(tx, ty).filter(([u, v]) => segTo(b.H, tx + 0.5, ty + 0.5, u + 0.5, v + 0.5) < BODYR + b.slack);
              if (!past.length) F.push(where + ': its ' + p.part + ' shuts (' + tx + ',' + ty + '), and stands ' + d.toFixed(3) + ' from that tile\'s middle and farther than a person\'s half width (' + BODYR + ') from every step out of it');
              else if (!past.some(([u, v]) => d <= distTo(b.H, u + 0.5, v + 0.5) + NEAR(b))) F.push(where + ': its ' + p.part + ' shuts (' + tx + ',' + ty + '), ' + d.toFixed(3) + ' from it, the far end of every step past it: ' +
                past.map(([u, v]) => '(' + u + ',' + v + ') is ' + distTo(b.H, u + 0.5, v + 0.5).toFixed(3)).join(', ')); } }
      });
      const extra = shut.filter(t => !union.has(key(t)));
      if (extra.length) F.push(where + ' shuts ' + extra.map(t => '(' + t + ')').join(' ') + ', which none of its parts shuts alone');
      /* and the whole: no step it leaves open, from a tile it leaves open, passes through a part of it on the floor */
      for (let ty = 0; ty < H2; ty++) for (let tx = 0; tx < W2; tx++) NB(tx, ty).forEach(([u, v]) => { if (u < tx || v < ty || S.has(tx + ',' + ty) || S.has(u + ',' + v)) return;
        const hit = ps.findIndex((p, i) => floor[i] && segTo(baked[i].H, tx + 0.5, ty + 0.5, u + 0.5, v + 0.5) < BODYR - FL);
        if (hit >= 0) F.push(where + ': a person may step from (' + tx + ',' + ty + ') to (' + u + ',' + v + ') through its ' + ps[hit].part + ', and it shuts neither end'); });
      if (nm === 'canopy') { const posts = ps.map((p, i) => i).filter(i => /^(post|footing)$/.test(ps[i].part));
        const near = new Set(); for (let ty = 0; ty < H2; ty++) for (let tx = 0; tx < W2; tx++) if (posts.some(i => distTo(baked[i].H, tx + 0.5, ty + 0.5) < BODYR + baked[i].slack ||
          NB(tx, ty).some(([u, v]) => segTo(baked[i].H, tx + 0.5, ty + 0.5, u + 0.5, v + 0.5) < BODYR + baked[i].slack))) near.add(tx + ',' + ty);
        const extra = shut.filter(t => !near.has(key(t))), lost = [...near].filter(k => !S.has(k) && posts.some(i => distTo(baked[i].H, +k.split(',')[0] + 0.5, +k.split(',')[1] + 0.5) < BODYR - FL));
        const postsShut = ps.filter(p => p.part === 'post').filter(p => E.structShut([p].concat(ps.filter(q => q.part === 'footing' && Math.abs(q.x - p.x) < 1e-9 && Math.abs(q.z - p.z) < 1e-9)), W2, H2).length).length;   /* a post and the footing it stands on */
        if (extra.length) F.push(where + ' shuts ' + extra.map(t => '(' + t + ')').join(' ') + ', where none of its four posts stands');
        if (lost.length) F.push(where + ' leaves open ' + lost.map(k => '(' + k + ')').join(' ') + ', where a post stands');
        if (postsShut !== 4) F.push(where + ': ' + postsShut + ' of its posts, each with its footing, shut a tile, and all four stand on the floor');
      }
      tell[nm] = tell[nm] || {}; tell[nm][x === Math.floor(x) ? 'whole' : 'half'] = (tell[nm][x === Math.floor(x) ? 'whole' : 'half'] || []).concat(shut.length); })));
    if (asked) said.push('only the post or pier shuts: ' + asked + ' placements asked part by part (' + parts2 + ' parts on the floor, ' + steps + ' steps beside them), ' + tiles + ' tiles shut in all (by turn 0..3, on a whole tile / a half: ' +
      NAMES5.concat(OWN).map(n => n + ' ' + ((tell[n] || {}).whole || []).join(',') + ' / ' + ((tell[n] || {}).half || []).join(',')).join('; ') + '; the last three planted here)');
  }

  /* ---- 3 · a walkway stays a walkway (COUNT-ONLY, how many ways stay open) ----
     The skeleton's sentence 3 asked a way open on a whole tile as well; the code says otherwise, and the arcade's shape is not
     this slice's to change. On a whole tile its free piers stand on the line between two rows, so a person stepping down either
     middle column walks into one, and each end pier's plinth (engine/shapes.js, grep `part:"plinth"` in the arcade: 0.32 wide,
     0.02 wider than the end pier) comes 0.18 from the line down each end column, inside a person's half width: every way is
     shut, and the engine refuses it with "shut". So: on a half tile it leaves at least one way open and stands; anywhere, it is
     refused with "shut" exactly when it leaves no way open; and the counts are printed. */
  {
    const ways = (e, shut, L) => { const fn = (L || lib)[e.shape], f = E.structFoot(e, typeof fn.spanOf === 'function' ? fn.spanOf(e.set) : fn.span), odd = e.turn % 2 === 1, S = new Set(shut.map(key));
      const a0 = odd ? f[1] : f[0], a1 = odd ? f[3] : f[2], d0 = odd ? f[0] : f[1], d1 = odd ? f[2] : f[3]; let had = 0, open = 0;
      for (let c = Math.floor(a0); c < Math.ceil(a1); c++) { if (!(c + 0.5 > a0 + 1e-9 && c + 0.5 < a1 - 1e-9)) continue;
        const T = []; for (let r = Math.floor(d0); r < Math.ceil(d1); r++) if (Math.min(r + 1, d1) - Math.max(r, d0) > 1e-9) T.push(odd ? [r, c] : [c, r]);
        if (!T.length) continue; had++; if (!T.some(t => S.has(key(t)))) open++; }
      return { had, open }; };
    const C = [];
    [[13, 10, 'a whole tile'], [13.5, 10.5, 'a half tile'], [13, 10.5, 'a whole tile across and a half deep'], [13.5, 10, 'a half tile across and a whole deep']].forEach(([x, y, how], i) =>
      [0, 1].forEach(turn => { const e = { shape: 'arcade', x, y, turn }, sh = E.structShut(E.structParts(e, lib), W2, H2), wy = ways(e, sh);
        const refused = E.structFaults({ t: [e] }, { t: rows2 }, [], {}, lib).some(f => f.rule === 'shut');
        C.push(how + (turn ? ', turned' : '') + ': ' + wy.open + ' of ' + wy.had + ' open, ' + sh.length + ' tile(s) shut' + (refused ? ', refused' : ''));
        if (i === 1 && !wy.open) F.push('the arcade on ' + how + (turn ? ' turned a quarter' : '') + ' shuts every way through it (' + wy.had + ' lines of tiles cross it, ' + sh.length + ' tiles shut): a walkway it was built across is closed');
        if (refused && wy.open) F.push('the arcade on ' + how + (turn ? ' turned a quarter' : '') + ' is refused with rule "shut", and it leaves ' + wy.open + ' way(s) through');
        if (!refused && wy.had && !wy.open) F.push('the arcade on ' + how + (turn ? ' turned a quarter' : '') + ' leaves no way through it, and stands: the rule "shut" let it'); }));
    said.push('the arcade at "walkway", ways through it left open: ' + C.join('; '));
    /* and the arcade six tiles wide (`wide:6`, mq-v413), its middle on a whole tile across, and deep, whichever way it is turned:
       all six lines of tiles through it are open, no tile is shut, and nothing is said against it; and joined to a building on either side, the same */
    { const Q = []; for (let turn = 0; turn < 4; turn++) for (const [across, deep, set] of [[13, 10, {}], [13, 9, { depth: 0.25 }], [13, 10, { join: [{ out: 1 }, { out: 0.65, back: 0.75 }] }]]) { const odd = turn % 2 === 1, x = odd ? deep + 3 : across, y = odd ? 10 : deep, e = { shape: 'arcade', x, y, turn, set: Object.assign({ wide: 6 }, set) }, joined = !!set.join, ps = E.structParts(e, lib), sh = E.structShut(ps.filter(p => p.part !== 'join'), W2, H2), wy = ways(e, sh);
      const b = turn ? [BOX(9.2, 8, 9.4, 12), BOX(16.9, 8, 17.4, 12)] : [BOX(8.6, 8, 9.1, 12), BOX(16.6, 8, 17.2, 12)], bad = E.structFaults({ t: [e] }, { t: rows2 }, [], joined && !odd ? { t: b } : {}, lib).filter(f => !(joined && odd && f.rule === 'join')), how = 'the arcade six tiles wide' + (set.depth ? ', ' + set.depth + ' deep' : '') + (joined ? ', joined' : '') + ' at (' + x + ',' + y + '), turned ' + turn;
      if (wy.had !== 6 || wy.open !== 6 || sh.length) F.push(how + ': ' + wy.open + ' of ' + wy.had + ' lines of tiles through it are open and ' + sh.length + ' tiles shut, and all six are open'); bad.forEach(f => F.push(how + ' is refused: ' + f.rule + ': ' + f.msg)); Q.push(wy.open); }
      said.push('the arcade six tiles wide, ' + Q.length + ' ways to stand it: ' + [...new Set(Q)].join(',') + ' of 6 open'); }
    /* and room to reshape it: an arcade-like shape planted HERE, never in the library, four arches each one tile wide, its
       piers (a half pier at each end) stood where the lines between tiles cross, its middle on a whole tile across and deep.
       The walking rule reads where each pier stands, so every arch is open, with no change to the rule; it stands, and is
       not refused with "shut" */
    const wide = libWith(lib, 'oneTileArches', () => { const p = [];
      [[-1.925, 0.15], [-1, 0.3], [0, 0.3], [1, 0.3], [1.925, 0.15]].forEach(([x, w]) => p.push(
        { s: 'box', x, y: 0.14, z: 0, w: w + 0.04, h: 0.28, d: 0.56, c: '#A9552B', part: 'plinth' },
        { s: 'box', x, y: 1.48, z: 0, w, h: 2.4, d: 0.5, c: '#DB7A41', part: 'pier' }));
      p.push({ s: 'box', x: 0, y: 2.4, z: 0, w: 4, h: 0.6, d: 0.5, c: '#DB7A41', part: 'wall' }, { s: 'box', x: 0, y: 2.76, z: 0, w: 4, h: 0.12, d: 0.6, c: '#F2E7CE', part: 'cap', top: 1 });
      return p; }, [4, 0.7], 'walkway');
    const D = [];
    [0, 1].forEach(turn => { const e = { shape: 'oneTileArches', x: 13, y: 10, turn }, sh = E.structShut(E.structParts(e, wide), W2, H2, E.structStand(rows2)), wy = ways(e, sh, wide);
      const refused = E.structFaults({ t: [e] }, { t: rows2 }, [], {}, wide).filter(f => f.rule === 'shut' || f.rule === 'floor');
      D.push((turn ? 'turned: ' : '') + wy.open + ' of ' + wy.had + ' open, ' + sh.length + ' tile(s) shut' + (refused.length ? ', refused' : ''));
      if (wy.had !== 4 || wy.open !== wy.had) F.push('an arcade of four arches each one tile wide, its piers where the lines between tiles cross' + (turn ? ', turned a quarter' : '') + ', leaves ' + wy.open + ' of ' + wy.had + ' arches open (' + sh.map(t => '(' + t + ')').join(' ') + ' shut), and the rule opens every one');
      refused.forEach(f => F.push('an arcade of four arches each one tile wide, its piers where the lines between tiles cross' + (turn ? ', turned a quarter' : '') + ', is refused: ' + f.rule + ': ' + f.msg)); });
    said.push('an arcade-like shape planted here, four arches each one tile wide with its piers where the lines between tiles cross: ' + D.join('; '));
  }

  /* ---- 4 · the tops are kept, and 5 · turned the right way ---- */
  {
    /* a world with a building along its top and another down its east side, so a structure at "front" can face either way */
    const rows = plain(34, 24), defs = { t: rows }, S = new Set(), warn = [];
    const BE = { pts: [[30, 6], [34, 6], [34, 24], [30, 24]], wall: '#B5653A', cap: '#6B3A26', h: 2 };
    const decl = { t: [
      { shape: 'porch', x: 6, y: 5, turn: 0 }, { shape: 'pergola', x: 12, y: 4.5, turn: 0, }, { shape: 'porch', x: 29, y: 9, turn: 1, set: { side: -1 } },
      { shape: 'pergola', x: 29.5, y: 15, turn: 1 }, { shape: 'arcade', x: 10.5, y: 9.5, turn: 0 }, { shape: 'arcade', x: 20.5, y: 9.5, turn: 3 },
      { shape: 'canopy', x: 16, y: 16, turn: 2 }, { shape: 'canopy', x: 9.5, y: 19.5, turn: 1, set: { name: 'Sombra' } },
      { shape: 'planterBed', x: 22, y: 18.5, turn: 2 }, { shape: 'planterBed', x: 4.5, y: 14, turn: 3 },
      { shape: 'arcade', x: 16.5, y: 12.5, turn: 0, set: { depth: 1.5 } }, { shape: 'planterBed', x: 26, y: 13.5, turn: 1, set: { plant: 'marigold' } },
      /* a pergola whose every shut tile is shut by the step rule and none by a person stood beside a column, so a boot that
         stamped only the tiles a person stood on overlaps would stamp nothing of it. Across a half tile, as the one at (12,4.5)
         is not: on a whole tile across its columns' steps shut both ways through it and it is refused with "shut" */
      { shape: 'pergola', x: 24.5, y: 4.5, turn: 0 },
      /* a planter bed and an arcade near enough that the planter shuts tiles the arcade's piers would shut too: so a boot that
         found the arcade's tiles on the rows after the planter's were stamped would stand it with fewer, and is red below */
      { shape: 'planterBed', x: 27, y: 22, turn: 0 }, { shape: 'arcade', x: 24.5, y: 21, turn: 0 }] };
    const R = runSeam(E0.code, label, { WORLD_DEFS: defs, SOLID: S, SHAPES: lib, mqwarn: (k, m, c) => warn.push([k, m, c]), PL: {}, OUTLINES: { t: [BLD, BE] }, STRUCTURES: decl });
    if (R.STRUCTBAD && R.STRUCTBAD.length) F.push('the declaration of ' + decl.t.length + ' structures at every turn was refused, so no top could be asked: ' + R.STRUCTBAD.slice(0, 3).map(f => f.rule + ': ' + f.msg).join(' | '));
    else {
      const L = (R.STRUCT && R.STRUCT.t) || [];
      if (L.length !== decl.t.length) F.push(L.length + ' of the ' + decl.t.length + ' declared structures stand');
      let n = 0;
      L.forEach((s, i) => { const e = decl.t[i], where = 'the ' + e.shape + ' at (' + e.x + ',' + e.y + ') turned ' + e.turn;
        const raw = lib[e.shape](e.set).filter(p => p.top), tops = s.tops || [];
        if (!raw.length) F.push(where + ' has no part open to the sky, so nothing about its tops was asked');
        if (tops.length !== raw.length) F.push(where + ' keeps ' + tops.length + ' tops, and it has ' + raw.length + ' parts open to the sky: snow would miss ' + Math.abs(raw.length - tops.length));
        const th = -e.turn * Math.PI / 2, c = Math.cos(th), sn = Math.sin(th);
        raw.forEach((p, j) => { const t = tops[j]; if (!t) return;
          const a = B.t3BakeParts([p], h => h).pos, b = B.t3BakeParts([t], h => h).pos;
          let worst = a.length === b.length ? 0 : Infinity;
          for (let k = 0; k < a.length && worst < 1e-6; k += 3) { const x = a[k] * c + a[k + 2] * sn + e.x, z = -a[k] * sn + a[k + 2] * c + e.y;
            worst = Math.max(worst, Math.abs(x - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(z - b[k + 2])); }
          if (!(worst < 1e-6)) F.push(where + ': its top ' + j + ' (the ' + p.part + ') is kept away from where it stands, out by ' + (isFinite(worst) ? worst.toFixed(4) : 'its whole shape') + ' tiles');
          else n++; }); });
      if (n) said.push(n + ' tops of ' + L.length + ' structures, every turn, kept where they stand, in world tiles');
      /* what boot shut is what the rule says: each structure's tiles as structShut finds them, from this check's own run of the
         seam, on the rows as they were before any structure was stamped (the letter put back to plain floor, which is all a
         structure stands on), with whether a person may stand on each tile asked of those rows. So a boot that hands the rule
         something else (no rows, a rule of its own, the rows after the others were stamped) is red here, not only a boot whose
         rows disagree with its own list */
      const before = rows.map(r => r.split(R.STRUCTG).join('.'));
      let agree = 0;
      L.forEach((s, i) => { const e = decl.t[i], want = E.structShut(s.parts || [], before[0].length, before.length, E.structStand(before)), got = s.shut || [];
        if (JSON.stringify(got) !== JSON.stringify(want)) F.push('the ' + e.shape + ' at (' + e.x + ',' + e.y + ') turned ' + e.turn + ' stood with ' + got.length + ' tile(s) shut (' + got.map(t => '(' + t + ')').join(' ') +
          '), and the rule shuts ' + want.length + ' (' + want.map(t => '(' + t + ')').join(' ') + ') on the rows it was stood on');
        else agree++; });
      if (agree === L.length) said.push('boot shut, for each of ' + agree + ' structures, exactly the tiles the rule shuts on the rows as they were (' + L.reduce((k, s) => k + (s.shut || []).length, 0) + ' tiles)');
      /* and what was stamped is exactly what was shut, in the rows; the letter is solid; stAt names the structure */
      L.forEach((s, i) => { const sh = s.shut || []; sh.forEach(([x, y]) => { if (rows[y][x] !== R.STRUCTG) F.push('(' + x + ',' + y + ') is shut by the ' + s.shape + ' and its row does not carry the letter');
        /* two structures may shut one tile (the planter bed and the arcade above do); stAt names one of them, and the only one
           when only one shuts it */
        const by = L.filter(q => (q.shut || []).some(t => t[0] === x && t[1] === y));
        if (typeof R.stAt === 'function' && (by.length === 1 ? R.stAt('t', x, y) !== s : by.indexOf(R.stAt('t', x, y)) < 0)) F.push('stAt does not name the ' + s.shape + ' at (' + x + ',' + y + ')'); }); });
      /* every tile shut by any structure, each counted once however many shut it */
      const stamped = rows.reduce((k, r) => k + [...r].filter(ch => ch === R.STRUCTG).length, 0), shutAll = new Set(L.reduce((k, s) => k.concat((s.shut || []).map(key)), [])).size;
      if (stamped !== shutAll) F.push(stamped + ' tiles carry the letter, and ' + shutAll + ' are shut');
      if (shutAll && !S.has(R.STRUCTG)) F.push('the letter a structure shuts a tile with is not solid, so a person walks through the piers');
      if (warn.length) F.push('the good declaration was told at boot: ' + warn[0][1]);
      /* the footprint each stands with is the one its settings give it: every corner of every part, as drawn, inside it */
      let inside = 0;
      L.forEach((s, i) => { const e = decl.t[i], f = s.foot || [], where = 'the ' + e.shape + ' at (' + e.x + ',' + e.y + ') turned ' + e.turn + (e.set ? ' with ' + JSON.stringify(e.set) : '');
        let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
        (s.parts || []).forEach(p => { const b = bakeOf(p); if (b) for (let k = 0; k < b.pos.length; k += 3) { lo = [Math.min(lo[0], b.pos[k]), Math.min(lo[1], b.pos[k + 2])]; hi = [Math.max(hi[0], b.pos[k]), Math.max(hi[1], b.pos[k + 2])]; } });
        if (!(lo[0] >= f[0] - 1e-6 && lo[1] >= f[1] - 1e-6 && hi[0] <= f[2] + 1e-6 && hi[1] <= f[3] + 1e-6))
          F.push(where + ' stands with the footprint x ' + f[0] + '..' + f[2] + ', y ' + f[1] + '..' + f[3] + ', and its parts reach x ' + lo[0].toFixed(3) + '..' + hi[0].toFixed(3) + ', y ' + lo[1].toFixed(3) + '..' + hi[1].toFixed(3));
        else inside++; });
      if (inside) said.push(inside + ' structures standing, settings and all, each inside the footprint it stands with');
    }
    /* 5 · the porch's front, read from its parts: the keystone is on the front arch only */
    const dirs = [[0, 1], [-1, 0], [0, -1], [1, 0]], DN = ['+y', '-x', '-y', '+x'];
    [0, 1, 2, 3].forEach(turn => { const e = { shape: 'porch', x: 10, y: 10, turn }, ks = E.structParts(e, lib).filter(p => p.part === 'keystone');
      if (ks.length !== 1) { F.push('the porch has ' + ks.length + ' keystone(s), and its front is read from the one over its front arch'); return; }
      const dx = ks[0].x - e.x, dy = ks[0].z - e.y, [wx, wy] = dirs[turn];
      if (!(dx * wx + dy * wy > 0.2 && Math.abs(dx * wy - dy * wx) < 1e-6)) F.push('the porch turned ' + turn + ' has its front arch toward (' + dx.toFixed(2) + ',' + dy.toFixed(2) + ') from its middle, and turned ' + turn + ' it faces ' + DN[turn]); });
    /* and the canopy's, from its name's board: over a tile out from the middle that way, on the middle line, flat across the front */
    [0, 1, 2, 3].forEach(turn => { const e = { shape: 'canopy', x: 10, y: 10, turn, set: { name: 'A' } }, bs = E.structParts(e, lib).filter(p => p.slot === 'name');
      if (bs.length !== 1) { F.push('the canopy has ' + bs.length + ' board(s) for a name, and its front is read from the one it has'); return; }
      const [wx, wy] = dirs[turn], pos = bakeOf(bs[0]).pos, o = [], a = []; for (let k = 0; k < pos.length; k += 3) { const x = pos[k] - e.x, y = pos[k + 2] - e.y; o.push(x * wx + y * wy); a.push(x * wy - y * wx); }
      const o0 = Math.min(...o), o1 = Math.max(...o), a0 = Math.min(...a), a1 = Math.max(...a);
      if (!(o0 > 1 && o1 - o0 < 0.1 && a1 - a0 > 1 && Math.abs(a0 + a1) < 1e-3)) F.push('the canopy turned ' + turn + ' has its name\'s board ' + o0.toFixed(2) + ' to ' + o1.toFixed(2) + ' from its middle toward ' + DN[turn] + ' and ' + a0.toFixed(2) + ' to ' + a1.toFixed(2) + ' across, and turned ' + turn + ' it hangs across the front, which faces ' + DN[turn]); });
    let fit = 0;
    const SETS = { arcade: [undefined, { depth: 1.5 }, { depth: 0.25 }], canopy: [undefined, { depth: 6 }] };
    NAMES5.forEach(nm => (SETS[nm] || [undefined]).forEach(set => [0, 1, 2, 3].forEach(turn => { const e = Object.assign({ shape: nm, x: 13, y: 10, turn }, set ? { set } : {}),
      span = typeof lib[nm].spanOf === 'function' ? lib[nm].spanOf(set) : lib[nm].span, [w, d] = span, f = E.structFoot(e, span);
      const want = turn % 2 ? [d, w] : [w, d];
      if (Math.abs(f[2] - f[0] - want[0]) > 1e-9 || Math.abs(f[3] - f[1] - want[1]) > 1e-9 || Math.abs((f[0] + f[2]) / 2 - e.x) > 1e-9 || Math.abs((f[1] + f[3]) / 2 - e.y) > 1e-9)
        F.push('the ' + nm + ' turned ' + turn + ' has the footprint ' + JSON.stringify(f) + ', and it is ' + want[0] + ' across and ' + want[1] + ' deep round (13,10)');
      let out = 0; E.structParts(e, lib).forEach(p => { const b = bakeOf(p); if (b) for (let k = 0; k < b.pos.length; k += 3) if (b.pos[k] < f[0] - 1e-6 || b.pos[k] > f[2] + 1e-6 || b.pos[k + 2] < f[1] - 1e-6 || b.pos[k + 2] > f[3] + 1e-6) out++; });
      if (out) F.push('the ' + nm + (set ? ' with ' + JSON.stringify(set) : '') + ' turned ' + turn + ' reaches out of its footprint at ' + out + ' corner(s) of its parts: the footprint is not turned with it'); else fit++; })));
    said.push('the porch and the canopy face +y, -x, -y and +x at turns 0 to 3, and ' + fit + ' placed structures stay inside their turned footprints');
  }

  /* ---- 6 · closed by default, off by default ---- */
  {
    const defs = { a: plain(30, 20), b: plain(30, 20) }, was = JSON.stringify(defs), S = new Set(['#']), warn = [];
    const R = runSeam(E0.code, label, { WORLD_DEFS: defs, SOLID: S, SHAPES: lib, mqwarn: (k, m, c) => warn.push([k, m, c]), PL: {},
      STRUCTURES: { a: [{ shape: 'canopy', x: 15, y: 10, turn: 0 }], b: [{ shape: 'canopy', x: 15, y: 10, turn: 5 }] } });
    if (JSON.stringify(defs) !== was) F.push('a declaration with one fault (a turn of 5 in one world) still stamped a tile: the rows of ' + Object.keys(defs).filter(k => JSON.stringify(defs[k]) !== JSON.stringify(JSON.parse(was)[k])).join(', ') + ' changed');
    if (S.has(R.STRUCTG)) F.push('a declaration with one fault still made the letter solid');
    if (Object.keys(R.STRUCT || {}).length) F.push('a declaration with one fault still stood ' + Object.keys(R.STRUCT).join(', '));
    if (!warn.some(([k, m, c]) => k === 'structure' && c && /^turn: /.test(m))) F.push('a declaration with one fault was refused without a word at boot: it said ' + JSON.stringify(warn));
    /* off: every pack's worlds, and a plain one, through this engine and the one it replaced, with no STRUCTURES */
    let Bcode = null;
    try { Bcode = cutSeam(baseRead('engine/engine.js'), base + '\'s engine/engine.js'); }
    catch (e) { F.push('the engine it replaced (' + base + ') could not be read, so a pack with no structures was not held to it: ' + String(e.message).split('\n')[0]); }
    if (Bcode) { let same = 0;
      const packs = fs.readdirSync(path.join(ROOT, 'content')).filter(p => fs.existsSync(path.join(ROOT, 'content', p, 'maps.js')));
      const sets = packs.map(p => { try { return [p, new Function(fs.readFileSync(path.join(ROOT, 'content', p, 'maps.js'), 'utf8') + ';return WORLD_DEFS;')()]; } catch (e) { F.push('content/' + p + '/maps.js did not load on its own (' + e.message + '), so its worlds were not held to ' + base); return null; } }).filter(Boolean);
      sets.push(['a plain world', { t: plain(30, 20) }]);
      if (sets.length < 2) F.push('no pack\'s worlds could be read, so only a plain world was held to ' + base);
      sets.forEach(([p, W0]) => { const run = (code, lab) => { const d = JSON.parse(JSON.stringify(W0)), S = new Set(['#', 'D']), w = [];
          const R = runSeam(code, lab, { WORLD_DEFS: d, SOLID: S, SHAPES: lib, mqwarn: (k, m) => w.push(m), PL: {} }); return { d, S: [...S].join(''), w, R }; };
        const t = run(E0.code, label), b = run(Bcode, base);
        const grid = d => JSON.stringify(Object.keys(d).map(k => d[k].map(r => r.split(''))));
        if (JSON.stringify(t.d) !== JSON.stringify(b.d) || grid(t.d) !== grid(b.d)) F.push(p + ': with no STRUCTURES its rows are not the rows ' + base + ' builds');
        else if (t.S !== b.S) F.push(p + ': with no STRUCTURES the solid set is ' + JSON.stringify(t.S) + ', and ' + base + ' makes it ' + JSON.stringify(b.S));
        else if (Object.keys(t.d).some(k => t.d[k].some(r => r.indexOf(t.R.STRUCTG) >= 0))) F.push(p + ': with no STRUCTURES a world lays the letter');
        else if (t.w.length !== b.w.length) F.push(p + ': with no STRUCTURES boot says ' + t.w.length + ' thing(s), and ' + base + ' says ' + b.w.length);
        else same++; });
      if (same === sets.length) said.push(same + ' sets of worlds (' + sets.map(s => s[0]).join(', ') + ') with no STRUCTURES are built byte for byte as ' + base + ' builds them');
    }
  }

  /* ---- 7, the node half · only the letter is drawn as floor ----
     flatG is what every flat camera and the map draw a tile with (engine/engine.js, grep `const flatG`). It must hand back
     every letter a world may lay as it is, and turn only STRUCTG into plain floor: a letter it turned too would be drawn as
     floor wherever it stands, its wall or its counter gone from the picture and still there to walk into. Asked of every
     letter in every pack's rows (each maps file), every letter a pack makes solid (SOLIDX) or says the meaning of
     (TILEMETA), and every key of the engine's own TILES table (cut from this engine with the SOLID set it is built from). */
  {
    const eng = treeRead('engine/engine.js'), L = new Set(), from = [];
    try {
      const a = eng.indexOf('const SOLID=new Set('), a1 = eng.indexOf(']);', a), t = eng.indexOf('const TILES={};'), t1 = eng.indexOf('\n', eng.indexOf('if(typeof TILEMETA!=="undefined")Object.entries(TILEMETA)', t));
      if (a < 0 || a1 < 0 || t < 0 || t1 < 0) throw new Error('its SOLID set or its TILES table could not be found');
      const T = new Function('TILEMETA', eng.slice(a, a1 + 3) + '\n' + eng.slice(t, t1) + '\n;return TILES;')(undefined);
      Object.keys(T).forEach(c => L.add(c)); from.push(Object.keys(T).length + ' TILES keys');
    } catch (e) { F.push(label + '\'s TILES table could not be read on its own, so its letters were not asked of flatG: ' + e.message); }
    fs.readdirSync(path.join(ROOT, 'content')).forEach(p => { let n = 0;
      fs.readdirSync(path.join(ROOT, 'content', p)).filter(f => /\.js$/.test(f)).forEach(f => { const src = fs.readFileSync(path.join(ROOT, 'content', p, f), 'utf8');
        const has = k => new RegExp('^const ' + k + '\\s*=', 'm').test(src);
        if (!has('WORLD_DEFS') && !has('SOLIDX') && !has('TILEMETA')) return;
        let o; try { o = new Function(src + ';return {W:typeof WORLD_DEFS!=="undefined"?WORLD_DEFS:{},X:typeof SOLIDX!=="undefined"?SOLIDX:"",T:typeof TILEMETA!=="undefined"?TILEMETA:{}};')(); }
        catch (e) { F.push('content/' + p + '/' + f + ' did not load on its own (' + e.message + '), so its letters were not asked of flatG'); return; }
        Object.keys(o.W).forEach(k => (o.W[k] || []).forEach(r => [...String(r)].forEach(c => L.add(c))));
        [...String(o.X)].forEach(c => L.add(c)); Object.keys(o.T).forEach(c => L.add(c)); n++; });
      if (n) from.push(p); });
    /* and the two letters the engine itself writes: the outlines' into the rows, a person's into the grid */
    L.add(E.OUTLINEG); L.add('N'); from.push('the outlines\' and a person\'s letters');
    const fg = E.flatG;
    if (typeof fg !== 'function') F.push(label + ' has no flatG, so no camera can draw a shut tile as floor');
    else {
      if (fg(E.STRUCTG) !== '.') F.push('flatG draws the letter a structure shuts a tile with as ' + JSON.stringify(fg(E.STRUCTG)) + ', and it is drawn as plain floor');
      const bad = [...L].filter(c => c !== E.STRUCTG && fg(c) !== c);
      if (bad.length) F.push('flatG changes ' + bad.length + ' letter(s) a world lays: ' + bad.slice(0, 8).map(c => JSON.stringify(c) + ' to ' + JSON.stringify(fg(c))).join(', ') + ', and it turns only ' + JSON.stringify(E.STRUCTG) + ' into plain floor');
      else said.push('flatG hands back each of ' + L.size + ' letters (' + from.join(', ') + ') as it is, and turns only the structures\' letter into plain floor');
    }
  }

  /* ---- 8 · the library loads ---- */
  {
    let Bboot = null;
    try { Bboot = baseRead('engine/boot.js'); } catch (e) { F.push('the engine it replaced (' + base + ') has no boot.js to hold this one to: ' + String(e.message).split('\n')[0]); }
    const Tboot = treeRead('engine/boot.js');
    const loads = (src, g) => { const out = [], ctx = vm.createContext(Object.assign({ document: { currentScript: { src: 'https://example.invalid/q/engine/boot.js' }, write: s => out.push(s) } }, g));
      vm.runInContext(src, ctx, { filename: 'engine/boot.js' }); return out.map(s => (s.match(/src="https:\/\/example\.invalid\/q\/([^"]+)"/) || [])[1] || s); };
    const CASES = [['a pack that says no cameras', {}], ['a pack with only flat cameras', { CAMERAS: ['top', 'front'] }], ['a pack with a 3D camera', { CAMERAS: ['top', 'front', 'iso', '3d'] }], ['a pack with a list that is no list', { CAMERAS: 'top' }]];
    let same = 0;
    if (Bboot) CASES.forEach(([why, g]) => { const t = loads(Tboot, g), b = loads(Bboot, g);
      if (JSON.stringify(t) !== JSON.stringify(b)) F.push(why + ' and no STRUCTURES loads ' + t.join(', ') + ', and on ' + base + ' it loaded ' + b.join(', ')); else same++; });
    const flat = loads(Tboot, { CAMERAS: ['top', 'front'], STRUCTURES: {} }), i3 = flat.indexOf('engine/shapes.js'), ie = flat.indexOf('engine/engine.js');
    if (i3 < 0) F.push('a pack with only flat cameras that declares STRUCTURES does not load the shape library: it loads ' + flat.join(', '));
    else if (!(i3 < ie)) F.push('the shape library loads after engine.js for a pack that declares STRUCTURES, so the seam runs before SHAPES exists');
    if (flat.indexOf('vendor/three.min.js') >= 0) F.push('a pack with only flat cameras that declares STRUCTURES loads three.js as well, which it never uses');
    const with3 = loads(Tboot, { CAMERAS: ['top', '3d'], STRUCTURES: {} }), no3 = loads(Tboot, { CAMERAS: ['top', '3d'] });
    if (JSON.stringify(with3) !== JSON.stringify(no3)) F.push('a pack with a 3D camera that declares STRUCTURES loads ' + with3.join(', ') + ', and without it ' + no3.join(', '));
    if (Bboot && same === CASES.length && i3 >= 0) said.push('the shape library loads for a pack with structures and only flat cameras, and ' + same + ' shells with none load what they loaded on ' + base);
  }

  if (F.length) { F.forEach(m => console.log('FAIL: ' + m)); console.log('\n' + F.length + ' thing(s) wrong with structures stood in a world.'); return 1; }
  said.forEach(m => console.log('COUNT-ONLY: ' + m));
  console.log('OK — structures stood in a world: every rule red on its plant, only the post or pier shuts, the tops kept, turned the right way, closed and off by default, and the library loads.');
  return 0;
}

/* ═══ 7 · THE BROWSER HALF, called by test/engine.smoke.js (grep `structures:`) ═══ */
module.exports = async function structuresCheck({ browser, file, page, boot }) {
  const P = [], said = [];
  const plan = await page.evaluate(() => {
    if (typeof STRUCTG === 'undefined' || typeof structFaults !== 'function') return { engine: false };
    const declared = typeof STRUCTURES !== 'undefined';
    const out = { engine: true, declared, bad: STRUCTBAD.map(f => f.rule + ': ' + f.msg), stood: Object.keys(STRUCT).reduce((n, k) => n + STRUCT[k].length, 0),
      laid: Object.keys(WORLDS).filter(k => ['rows', 'rows0', 'grid'].some(f => (WORLDS[k][f] || []).some(r => (Array.isArray(r) ? r.join('') : r).indexOf(STRUCTG) >= 0))),
      solid: SOLID.has(STRUCTG), shapes: typeof SHAPES === 'object' && !!SHAPES && typeof SHAPES.arcade === 'function', reach0: typeof auditReach === 'function' ? auditReach(true) : [] };
    if (declared) return out;
    /* where an arcade on a half tile fits: five tiles of plain floor across and three deep, none a place a person is stood on,
       with its open middle line the way from the row above to the row below */
    const places = outlinePlaces().concat(typeof arrivals === 'function' ? arrivals() : []), isPlace = (id, x, y) => places.some(p => p.world === id && p.x === x && p.y === y);
    const open = (w, id, x, y) => x >= 0 && y >= 0 && x < w.W && y < w.H && w.rows0[y][x] === '.' && w.grid[y][x] === '.' && !isPlace(id, x, y);
    const pass = (w, x, y, cut) => { if (x < 0 || y < 0 || x >= w.W || y >= w.H || cut.has(x + ',' + y)) return false; const g = w.grid[y][x];
      return !SOLID.has(g) && g !== 'N' && !(typeof shutToPeople === 'function' && shutToPeople(g)); };
    const flood = (w, s, cut) => { const seen = new Set([s.join(',')]), q = [s];
      while (q.length) { const [cx, cy] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const x = cx + dx, y = cy + dy, k = x + ',' + y;
        if (!seen.has(k) && pass(w, x, y, cut)) { seen.add(k); q.push([x, y]); } }); }
      return seen; };
    find: for (const id of Object.keys(WORLDS)) { const w = WORLDS[id]; let tries = 0;
      for (let b = 1; b < w.H - 1; b++) for (let a = 0; a + 4 < w.W; a++) {
        let ok = true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = 0; dx <= 4 && ok; dx++) ok = open(w, id, a + dx, b + dy);
        if (!ok) continue; if (tries++ > 80) break;
        const cut = new Set([[a, b], [a + 1, b], [a + 3, b], [a + 4, b]].map(t => t.join(','))), hero = [a + 2, b - 1];
        const before = flood(w, hero, new Set()), after = flood(w, hero, cut);
        if ([...before].some(k => !after.has(k) && !cut.has(k))) continue;
        out.at = { id, a, b }; break find; } }
    /* a place a person arrives that the rules are not handed (arrivals() finds more than outlinePlaces()), on plain floor,
       and an arcade on a half tile, every rule held, with a pier on it: only the structures' own audit at boot can see it */
    const handed = new Set(outlinePlaces().map(p => p.world + ':' + p.x + ',' + p.y));
    if (typeof SHAPES === 'object' && SHAPES) for (const ar of (typeof arrivals === 'function' ? arrivals() : [])) { if (out.land || handed.has(ar.world + ':' + ar.x + ',' + ar.y)) continue;
      for (const off of [0, 1, 3, 4]) { const d = { [ar.world]: [{ shape: 'arcade', x: ar.x - off + 2.5, y: ar.y + 0.5, turn: 0 }] };
        if (!structFaults(d, WORLD_DEFS, outlinePlaces(), OUTL, SHAPES).length) { out.land = { why: ar.why, world: ar.world, x: ar.x, y: ar.y, decl: d }; break; } } }
    return out; });
  if (!plan.engine) { P.push('the engine has no structFaults, so no structure can be stood or checked'); return P; }
  if (plan.declared) {
    plan.bad.forEach(m => P.push('this pack\'s STRUCTURES: ' + m));
    if (!plan.bad.length) said.push(plan.stood + ' structure(s) of this pack\'s own stand, every rule held');
    if (!plan.shapes) P.push('this pack declares STRUCTURES and the shape library did not load, so every structure was refused by name');
  } else {
    if (plan.laid.length || plan.solid || plan.stood) P.push('this pack declares no STRUCTURES, and ' + (plan.laid.length ? 'the letter is laid in ' + plan.laid.join(', ') : plan.solid ? 'the letter is solid' : plan.stood + ' structure(s) stand'));
    else said.push('no world in this pack declares STRUCTURES: none stands, no world lays the letter and it is not solid');
  }
  if (plan.declared || !plan.at) { if (!plan.declared) said.push('no world of this pack has five tiles of plain floor across and three deep that an arcade cuts nobody off on, so NOTHING about one standing in a world was asked here');
    if (!P.length) console.log('  COUNT-ONLY: structures: ' + said.join('; ')); return P; }

  const { id, a, b } = plan.at, decl = { [id]: [{ shape: 'arcade', x: a + 2.5, y: b + 0.5, turn: 0 }] };
  const newPage = async d => { const pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), err = []; pp.on('pageerror', e => err.push(e.message));
    await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
    await pp.addInitScript(d => { window.STRUCTURES = d; }, d);
    await pp.goto('file://' + file); await boot(pp); return { pp, err }; };
  {
    const { pp, err } = await newPage(decl);
    const r = await pp.evaluate(([id, a, b, reach0]) => {
      const R = [], w = WORLDS[id], L = STRUCT[id] || [];
      if (STRUCTBAD.length) { R.push('the planted arcade was refused: ' + STRUCTBAD[0].rule + ': ' + STRUCTBAD[0].msg); return { R }; }
      if (L.length !== 1) { R.push(L.length + ' structure(s) stand for the one arcade planted'); return { R }; }
      const shut = [[a, b], [a + 1, b], [a + 3, b], [a + 4, b]], free = [a + 2, b];
      const shutNow = L[0].shut.map(t => t.join(',')).sort().join(' '), want = shut.map(t => t.join(',')).sort().join(' ');
      if (shutNow !== want) R.push('the arcade on a half tile shuts ' + shutNow + ', and its four piers stand on ' + want);
      const carries = ([x, y]) => w.rows[y][x] === STRUCTG && w.rows0[y][x] === STRUCTG && w.grid[y][x] === STRUCTG;
      shut.forEach(t => { if (!carries(t)) R.push('(' + t + ') under a pier does not carry the letter in the rows, the rows it is rebuilt from and the grid'); });
      if (carries(free) || w.grid[b][a + 2] !== '.') R.push('the open arch at (' + free + ') is not plain floor');
      if (!SOLID.has(STRUCTG)) R.push('the letter a pier stamps is not solid');
      rebuildWorld(id); shut.forEach(t => { if (!carries(t)) R.push('after the world is rebuilt (' + t + ') no longer carries the letter'); });
      const reach1 = typeof auditReach === 'function' ? auditReach(true) : [];
      reach1.filter(l => reach0.indexOf(l) < 0).slice(0, 2).forEach(l => R.push('with the arcade planted, the engine\'s own reach audit now says: ' + l));
      enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
      const rd = document.getElementById('reader'); if (rd) rd.hidden = true;
      const keep = { world, px, py, fx, fy, cam: camMode, dir, held, moving }, now0 = Date.now, t0 = Date.now();
      try {
        /* WALKING: a pier stops him, the open arch lets him through, front to back */
        const step = (from, d) => { world = id; px = fx = from[0]; py = fy = from[1]; moving = false; held = d; warpT = 0; camSet('top'); tryStep(); const at = [px, py]; moving = false; held = null; return at; };
        let at = step([a + 2, b - 1], 'down');
        if (at[0] !== a + 2 || at[1] !== b) R.push('he could not step from (' + (a + 2) + ',' + (b - 1) + ') into the open arch at (' + free + '): he is at (' + at + ')');
        at = step([a + 2, b], 'down'); if (at[0] !== a + 2 || at[1] !== b + 1) R.push('he could not step out of the open arch to the back, (' + (a + 2) + ',' + (b + 1) + '): he is at (' + at + ')');
        at = step([a + 2, b + 1], 'up'); if (at[0] !== a + 2 || at[1] !== b) R.push('he could not step back in from behind: he is at (' + at + ')');
        shut.forEach(t => { const s = step([t[0], t[1] - 1], 'down'); if (s[0] === t[0] && s[1] === t[1]) R.push('he walked onto the pier at (' + t + ')'); });
        { const s = step([a + 2, b], 'left'); if (s[0] === a + 1) R.push('he walked sideways out of the arch into the pier at (' + (a + 1) + ',' + b + ')'); }
        /* DRAWN AS FLOOR: each shut tile and the tile under it, the same pixels as with "." in its place */
        Date.now = () => t0;
        const set = (t, g) => { w.rows[t[1]] = w.rows[t[1]].slice(0, t[0]) + g + w.rows[t[1]].slice(t[0] + 1); w.grid[t[1]][t[0]] = g; };
        const grab = cam => { draw(); const T = ctx.getTransform(), o = [];
          shut.forEach(t => [[t[0], t[1]], [t[0], t[1] + 1]].forEach(([x, y]) => { let x0, y0, W, H;
            if (cam === 'iso') { const P = (gx, gy) => [(gx - gy) * ISW / 2 + isoOg[0], (gx + gy) * ISH / 2 + isoOg[1]], [cx, cy] = P(x, y); x0 = cx - ISW / 2; y0 = cy - ISH / 2 - 24; W = ISW; H = ISH + 24; }
            else { x0 = x * TS - camXg; y0 = y * TS - camYg - 20; W = TS; H = TS + 20; }
            const p = T.transformPoint({ x: x0, y: y0 }), q = T.transformPoint({ x: x0 + W, y: y0 + H });
            const X = Math.max(0, Math.round(p.x)), Y = Math.max(0, Math.round(p.y)), X1 = Math.min(ctx.canvas.width, Math.round(q.x)), Y1 = Math.min(ctx.canvas.height, Math.round(q.y));
            o.push(X1 > X && Y1 > Y ? Array.from(ctx.getImageData(X, Y, X1 - X, Y1 - Y).data).join(',') : null); }));
          return o; };
        const flat = ['top', 'front', 'iso'];
        world = id; px = fx = a + 2; py = fy = b; moving = false;
        /* plain floor is drawn with a mark of its own while the cameras are asked, so a camera that hands its tile painter the
           letter in place of "." is seen even where no pack draws "." (the same page, put back after) */
        const td = Object.prototype.hasOwnProperty.call(TILEDRAW, '.'), td0 = TILEDRAW['.'];
        TILEDRAW['.'] = rc => { ctx.fillStyle = '#123456'; ctx.fillRect(rc.sx + 4, rc.sy + 4, 8, 8); };
        try {
        flat.forEach(cam => { camSet(cam);
          try { const withG = grab(cam); shut.forEach(t => set(t, '.')); const withDot = grab(cam); shut.forEach(t => set(t, STRUCTG));
            const seen = withG.filter(v => v !== null).length;
            if (!seen) R.push('the ' + cam + ' camera shows none of the shut tiles, so whether it draws them as floor was not asked');
            const diff = withG.map((v, i) => v !== withDot[i] ? i : -1).filter(i => i >= 0);
            if (diff.length) R.push('the ' + cam + ' camera draws ' + diff.length + ' of the shut tiles (or the tile under one) unlike the same tile of plain floor'); }
          catch (e) { R.push(id + ' in ' + cam + ' throws: ' + e.message); shut.forEach(t => set(t, STRUCTG)); } });
        } finally { if (td) TILEDRAW['.'] = td0; else delete TILEDRAW['.']; }
        { const col = { ...BASECOL, ...(typeof MAPCOL !== 'undefined' ? MAPCOL : {}) }, cv = document.createElement('canvas'); cv.width = cv.height = 30; const g2 = cv.getContext('2d');
          const tile = () => shut.concat([[a + 2, b]]).map(([x, y]) => { g2.clearRect(0, 0, 30, 30); planTile(g2, w, x, y, 10, 10, 10, col); return Array.from(g2.getImageData(0, 0, 30, 30).data).join(','); });
          try { const withG = tile(); shut.forEach(t => set(t, '.')); const withDot = tile(); shut.forEach(t => set(t, STRUCTG));
            const diff = withG.filter((v, i) => v !== withDot[i]).length; if (diff) R.push('the map draws ' + diff + ' of the shut tiles (or the open arch beside them) unlike plain floor'); }
          catch (e) { R.push('the map throws on a shut tile: ' + e.message); shut.forEach(t => set(t, STRUCTG)); } }
        /* the map's directory look (PLANDIRECTORY): what kind each shut tile is to it, and its picture of the world, pixel for pixel */
        if (typeof pdKind === 'function') shut.forEach(t => { if (pdKind(w.rows[t[1]][t[0]]) !== pdKind('.')) R.push('the directory look draws (' + t + ') as ' + pdKind(w.rows[t[1]][t[0]]) + ', not as plain floor'); });
        if (typeof planDirectory === 'function') { const S = 8, cv = document.createElement('canvas'); cv.width = w.W * S; cv.height = w.H * S; const g2 = cv.getContext('2d');
          const pic = () => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, cv.width, cv.height);
            planDirectory(g2, { world: id, rows: Object.freeze(w.rows.slice()), W: w.W, H: w.H, outlines: JSON.parse(JSON.stringify(OUTL[id] || [])), s: S, zoom: 1, you: null, lang: typeof lang !== 'undefined' ? lang : 'en' });
            return shut.map(([x, y]) => Array.from(g2.getImageData(Math.max(0, (x - 1) * S), Math.max(0, (y - 1) * S), 3 * S, 3 * S).data).join(',')); };
          try { const withG = pic(); shut.forEach(t => set(t, '.')); const withDot = pic(); shut.forEach(t => set(t, STRUCTG));
            const diff = withG.filter((v, i) => v !== withDot[i]).length; if (diff) R.push('the directory look draws ' + diff + ' of the shut tiles (or the tiles round one) unlike plain floor'); }
          catch (e) { R.push('the directory look throws on a shut tile: ' + e.message); shut.forEach(t => set(t, STRUCTG)); } }
        else R.push('the engine has no directory look (planDirectory), so whether it draws a shut tile as floor was not asked');
        Date.now = now0;
        /* 3D: nothing stands on a shut tile, and it is as high as the floor */
        const has3d = typeof T3 !== 'undefined' && typeof draw3d === 'function' && !!window.THREE && (typeof CAMS === 'undefined' || CAMS.indexOf('3d') >= 0);
        /* the 3D ground under it: every shut tile and the eight round it baked as they are baked with "." in its place, pixel for
           pixel (its floor art, its petals, and no shadow from a pier that is not stood yet); plain floor marked, as above */
        if (has3d && typeof t3GroundBake === 'function') { const td = Object.prototype.hasOwnProperty.call(TILEDRAW, '.'), td0 = TILEDRAW['.'];
          TILEDRAW['.'] = rc => { ctx.fillStyle = '#123456'; ctx.fillRect(rc.sx + 4, rc.sy + 4, 8, 8); };
          Date.now = () => t0;
          const bake = () => { const gc = t3GroundBake(w, 0, 0, w.W, w.H, 1, 0), g = gc.getContext('2d');
            return shut.map(([x, y]) => { const out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const u = x + dx, v = y + dy;
              out.push(u >= 0 && v >= 0 && u < w.W && v < w.H ? Array.from(g.getImageData(u * 32, v * 32, 32, 32).data).join(',') : ''); } return out; }); };
          try { const withG = bake(); shut.forEach(t => set(t, '.')); const withDot = bake(); shut.forEach(t => set(t, STRUCTG));
            let n = 0; withG.forEach((L, i) => L.forEach((v, j) => { if (v !== withDot[i][j]) n++; }));
            if (n) R.push('the 3D ground paints ' + n + ' of the shut tiles and the tiles round them unlike the same ground with plain floor in their place'); }
          catch (e) { R.push('the 3D ground throws on a shut tile: ' + e.message); shut.forEach(t => set(t, STRUCTG)); }
          finally { Date.now = now0; if (td) TILEDRAW['.'] = td0; else delete TILEDRAW['.']; } }
        else if (has3d) R.push('this shell has a 3D camera and no t3GroundBake, so whether its ground draws a shut tile as floor was not asked');
        if (has3d) { camSet('3d'); let ok = false; try { ok = draw3d(); } catch (e) { R.push(id + ' in 3d throws: ' + e.message); }
          if (!ok || T3.fail) R.push(id + ' with an arcade planted did not render in 3D');
          else { const on = T3.group.children.filter(q => { const u = q.userData || {}; return u.x !== undefined && shut.some(([x, y]) => u.x === x && u.y === y); });
            if (on.length) R.push(on.length + ' thing(s) stand in 3D on a shut tile, the first tagged ' + JSON.stringify(on[0].userData) + ': the structure itself is one mesh of its own, standing on no tile');
            shut.forEach(([x, y]) => { const t = t3TileTop(x, y), f = t3TileTop(a + 2, b); if (Math.abs(t - f) > 1e-9) R.push('t3TileTop at (' + x + ',' + y + ') says ' + t + ', and the floor beside it is ' + f); }); } }
        return { R, has3d };
      } finally { Date.now = now0; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; dir = keep.dir; held = keep.held; moving = keep.moving; camSet(keep.cam); }
    }, [id, a, b, plan.reach0]);
    r.R.forEach(m => P.push(m));
    if (err.length) P.push('the page with an arcade planted threw: ' + err[0].split('\n')[0]);
    await pp.close();
    if (!r.R.length && !err.length) said.push('an arcade planted on a half tile at ' + id + ' (' + (a + 2.5) + ',' + (b + 0.5) + ') shuts its four piers\' tiles, lets him through its open arch front to back and not onto a pier, and draws as plain floor in the top, front and iso cameras, the map and its directory look' + (r.has3d ? ', and the 3D ground, with nothing in 3D standing on a shut tile of its own' : ' (this shell has no 3D)'));
  }
  /* closed by default: a fault stands nothing and says so */
  {
    const { pp, err } = await newPage({ [id]: [{ shape: 'arcade', x: a + 2.5, y: b + 0.5, turn: 0 }, { shape: 'arcade', x: a + 2.5, y: b + 0.5, turn: 0 }] });
    const c = await pp.evaluate(() => ({ stood: Object.keys(STRUCT).length, solid: SOLID.has(STRUCTG), rows: Object.keys(WORLDS).filter(k => WORLDS[k].rows.some(r => r.indexOf(STRUCTG) >= 0)),
      said: mqLog.filter(e => e.kind === 'structure' && e.crit).map(e => e.msg) }));
    if (c.stood || c.solid || c.rows.length) P.push('two arcades on one patch still stood (' + c.stood + ' world(s), the letter ' + (c.solid ? '' : 'not ') + 'solid, laid in ' + (c.rows.join(', ') || 'no world') + ')');
    if (!c.said.some(m => /^overlap: /.test(m))) P.push('two arcades on one patch were refused without a word at boot: the log says ' + JSON.stringify(c.said));
    if (err.length) P.push('the page with two arcades on one patch threw: ' + err[0].split('\n')[0]);
    await pp.close();
    if (!P.length) said.push('two arcades on one patch stood nothing and said so at boot');
  }
  /* the structures' own audit at boot: an arcade, every rule held, whose pier stands on a door's landing the rules are not handed */
  if (!plan.land) said.push('no arrival of this pack outside the places the rules are handed has an arcade that holds every rule over it, so the structures\' audit at boot was NOT asked here');
  else {
    const L = plan.land, { pp, err } = await newPage(L.decl);
    const c = await pp.evaluate(() => ({ bad: STRUCTBAD.length, stood: Object.keys(STRUCT).length,
      said: mqLog.filter(e => e.kind === 'structure' && e.crit).map(e => e.msg) }));
    const re = /stands the player on a tile a structure shuts/;
    if (c.bad || !c.stood) P.push('an arcade over ' + L.why + ' at ' + L.world + ' (' + L.x + ',' + L.y + ') did not stand, so the audit was not asked');
    else if (!c.said.some(m => re.test(m) && m.indexOf('(' + L.x + ',' + L.y + ')') >= 0)) P.push('an arcade whose pier shuts ' + L.why + ' at ' + L.world + ' (' + L.x + ',' + L.y + ') stood and nothing was said at boot: the log says ' + JSON.stringify(c.said));
    else said.push('an arcade whose pier shuts ' + L.why + ' at ' + L.world + ' (' + L.x + ',' + L.y + '), which the rules are not handed, was told at boot');
    if (err.length) P.push('the page with an arcade over a landing threw: ' + err[0].split('\n')[0]);
    await pp.close();
  }
  if (!P.length) console.log('  COUNT-ONLY: structures: ' + said.join('; '));
  return P;
};
module.exports.nodeCheck = nodeCheck;
if (require.main === module) process.exitCode = nodeCheck(process.argv.slice(2));
