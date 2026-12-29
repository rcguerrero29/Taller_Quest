/* BUILDINGS FROM OUTLINES — the check (engine/engine.js, grep "BUILDINGS FROM OUTLINES"), called by test/engine.smoke.js
   (grep `outlines:`) against whichever shell it is pointed at. Kept in a file of its own so a planted fault can be run against
   this check alone, without the rest of the suite.

   1 · THE PACK AS IT STANDS. A pack that declares OUTLINES is held to every rule: a fault the engine found at boot, or a door
       that lands in a building, is a red. A pack that declares none says so, COUNT-ONLY, and is not passed quietly.
   2 · THE RULES, EACH ON ITS OWN PLANT. outlineFaults is handed one bad declaration per rule (and one for each of the three
       ways two outlines overlap, each found where the other two do not hold) and must name that rule; the good one must name
       nothing. A rule that stops firing is a red here, whatever the pack declares.
   3 · TWO BUILDINGS PLANTED ON A PAGE OF THEIR OWN (never in any pack's content): placed by this check on plain floor of the
       first world with room for both, where they take no tile anybody could reach except their own. The page must stamp them
       into the rows, the rows a world is rebuilt from and the grid; keep them through a rebuild; refuse the player a step into
       one; draw them in every camera (the roof in its cap colour from above, the wall in its wall colour from the front, the
       roof colour on the map); and in 3D stand ONE mesh each and no tile of either, answer a tile's height with the
       building's, ghost the building that hides the player and only that one, and hand a tap on its roof back with no tile.
       Where no world has room for two, one is planted and the question about a second is said not asked; where none has
       room for even one, that is said aloud, COUNT-ONLY, and only the rules above were asked.
   3½ · ROOFS (mq-v329), ON TWO PAGES OF THEIR OWN, in the same two places: first a flat roof on the slanted building and a hip
       on the square one, then a tower on the slanted one (over walls too low to hide anybody) and a gable on the square one.
       Each must stand with its roof as declared; in 3D one mesh each, with the triangles its kind costs, its top at h and the
       rise (a flat roof's low wall), the roof's colour on it; a tile under it as high as the roof is over the tile's middle;
       the cutaway asking the roof where the line crosses it (the tower's slope hides the player though its walls cannot); and
       from above and on the map, a sloped roof in its own colour, a flat one still in its cap.
   3¾ · FRONTS (mq-v330), ON A PAGE OF THEIR OWN, in the same two places: the entrance block on the slanted building, a bay and
       a fan on the square one's south side and plain wall with urns on its north. Each must stand with its fronts as declared
       and draw in every camera; in 3D its building's one mesh carries every triangle its fronts' parts cost, the entrance
       block as tall as its lift, tinted by the time of day, and see-through, fronts and all, when it hides the player.
   4 · CLOSED BY DEFAULT. A page declaring two outlines that overlap stamps nothing and says so at boot, in red.
   5 · IN PLAIN NODE, NO BROWSER: `node test/lib/outlines.js` (grep `function nodeCheck`). The outline code is cut out of the
       engine's two files and run on vendor/three.min.js: every rule on its plant as in 2; a building with no roof built here
       and on the engine it replaced (origin/main, or --base <ref>), byte for byte; each kind of roof's triangles, top, colours,
       slopes and the faces it turns to the light; a flat roof's low wall along every side of an L; and the height the
       cutaway and a tile ask of a roof, held to the roof the mesh draws; and (mq-v359) a roof in sections, its triangles, its
       top, its flat top kept, each slope in its section's colour and its height the highest section over each point, and one
       section on a ring held, triangle for triangle, to the roof that ring carries plainly; every front rule on its plant; and each kind of front
       piece built into its building's one mesh after the building as it is with none, on the floor, out from its own sides
       and within their ends, the entrance block as tall as its lift. And (mq-v334) a front that says neither an arch nor tiles
       built as the engine it replaced builds it, part for part and byte for byte; every arch under its eave, on the floor and
       within its width, with no band across it; the tiles one slope to each run of pieces between entrance blocks, none over one.
       And (mq-v335) every front the engine it replaced can say (so none of a niche, a portal or a crest) built as that engine
       builds it, part for part and byte for byte; every niche under its eave, off the floor, within its width, shallow and with
       no glass; every portal under the cornice, its opening's crown above any shop arch's on its building, reaching both its
       ends; no band across a niche or a portal, the tiles stopping at a portal as at an entrance block; and a gate's crest
       standing its rise above the block, in the front's trim, where a gate with none has nothing above its top. */
'use strict';
const OK = { pts: [[1, 0], [4, 0], [4, 2], [1.5, 2]], wall: '#AA8866', cap: '#664433', h: 2 };
const DEFS = { t: ['..........', '..........', '..........', '....E.....'] };
const PLACES = [{ world: 't', x: 7, y: 1, why: 'a planted spawn' }];
const o = (k, v) => Object.assign({}, OK, { [k]: v });
const RECT = [[1, 0], [4, 0], [4, 2], [1, 2]], RECT_BACK = RECT.slice().reverse(), ELL = [[1, 0], [4, 0], [4, 1], [2, 1], [2, 2], [1, 2]];
/* A ROOF IN SECTIONS (mq-v359): an L six across and four deep, its notch at the bottom right (clear of the door at (4,3) and the
   planted spawn), and its two good sections: a gable along x over its top arm, and a gable that says its ends over its left arm,
   crossing the first over the corner they share, as the two halves of a cross gable do */
const SECT_L = [[0, 0], [6, 0], [6, 2], [2, 2], [2, 4], [0, 4]];
const SA = { pts: [[0, 0], [6, 0], [6, 2], [0, 2]], kind: 'gable', rise: 1, along: 'x' }, SB = { pts: [[0, 1], [2, 1], [2, 4], [0, 4]], kind: 'gable', rise: 1, ends: 0 };
const sect = (k, v) => Object.assign({}, SA, { [k]: v });
/* numbers JSON cannot carry, for the trip into the page and back */
const enc = v => JSON.parse(JSON.stringify(v, (k, x) => x === Infinity ? '__inf__' : typeof x === 'number' && x !== x ? '__nan__' : x === undefined ? '__undef__' : x));
/* [the rule that must be named, what is wrong, the declaration, defs (DEFS when left out), words its message must carry (any, when left out)] */
const SHOPRECT = [[0, 0], [8, 0], [8, 3], [0, 3]];
const WIDE = { t: Array(14).fill('.'.repeat(22)) };   /* a world wide enough for a building with more than one shop */
/* the letters of a shop's sign as a person reads them, five across and seven down, written here by hand and not taken from the engine */
const LETTERS = {
  A: '..#../..#../.###./.#.#./#####/##.##/#...#', B: '####./##.##/##.##/####./##.##/##.##/####.',
  C: '.###./##.##/#..../#..../#..../##.##/.###.', D: '####./##.##/#...#/#...#/#...#/##.##/####.',
  E: '#####/##.../##.../####./##.../##.../#####', F: '#####/##.../##.../####./##.../##.../##...',
  G: '.###./##.##/#..../#.###/#..##/##.##/.###.', H: '##.##/##.##/##.##/#####/##.##/##.##/##.##',
  I: '#####/.###./.###./.###./.###./.###./#####', J: '.####/...##/...##/...##/...##/##.##/.###.',
  K: '##.##/##.#./####./###../####./##.#./##.##', L: '##.../##.../##.../##.../##.../##.../#####',
  M: '#...#/##.##/##.##/#####/#.#.#/#...#/#...#', N: '##.##/##.##/#####/#####/#.###/#..##/#..##',
  O: '.###./##.##/#...#/#...#/#...#/##.##/.###.', P: '####./##.##/##.##/#####/###../##.../##...',
  Q: '.###./##.##/#...#/#...#/#.###/##.##/.####', R: '####./##.##/##.##/####./##.#./##.##/##.##',
  S: '.###./##.##/##.../.###./...##/##.##/.###.', T: '#####/#####/..#../..#../..#../..#../..#..',
  U: '##.##/##.##/##.##/##.##/##.##/##.##/.###.', V: '#...#/##.##/##.##/.#.#./.###./..#../..#..',
  W: '#...#/#...#/#.#.#/#####/#####/.#.#./.#.#.', X: '##.##/.#.#./.###./..#../.###./.#.#./##.##',
  Y: '##.##/##.##/.###./.###./..#../..#../..#..', Z: '#####/...##/..##./..#../.##../##.../#####' };
const REDS = [
  ['shape', 'OUTLINES is a list', [OK]],
  ['shape', 'an outline is a word', { t: ['a building'] }],
  ['world', 'a world the pack does not lay', { nowhere: [OK] }],
  ['key', 'an outline says a key it does not have', { t: [o('door', 1)] }],
  ['colour', 'a wall colour by name', { t: [o('wall', 'red')] }],
  ['colour', 'a roof colour one digit short', { t: [o('cap', '#12345')] }],
  ['height', 'a height of nought', { t: [o('h', 0)] }],
  ['height', 'a height below the floor', { t: [o('h', -1)] }],
  ['height', 'a height without end', { t: [o('h', Infinity)] }],
  ['height', 'a height in words', { t: [o('h', '2')] }],
  ['points', 'two corners', { t: [o('pts', [[1, 0], [2, 0]])] }],
  ['points', 'a corner with one number', { t: [o('pts', [[1, 0], [2], [2, 2]])] }],
  ['repeat', 'the first corner given again at the end', { t: [o('pts', [[1, 0], [4, 0], [4, 2], [1, 0]])] }],
  ['area', 'three corners in a line', { t: [o('pts', [[1, 0], [2, 0], [3, 0]])] }],
  ['cross', 'a bow tie', { t: [o('pts', [[1, 0], [4, 2], [4, 0], [1, 1]])] }],
  ['cross', 'a wall that doubles back', { t: [o('pts', [[1, 0], [4, 0], [4, 2], [4, 1]])] }, null, 'doubles back'],   /* it crosses too: the words say which */
  ['bounds', 'a corner east of the world', { t: [o('pts', [[1, 0], [11, 0], [4, 2]])] }],
  ['bounds', 'a corner north of the world', { t: [o('pts', [[1, -0.5], [4, 0], [4, 2]])] }],
  ['grid', 'a corner off the half tiles', { t: [o('pts', [[1, 0], [4.3, 0], [4, 2]])] }],
  ['empty', 'a sliver that holds no tile', { t: [o('pts', [[1, 0], [2, 0], [2, 0.5]])] }],
  ['floor', 'a building on a door', { t: [o('pts', [[3, 2], [6, 2], [6, 4], [3, 4]])] }],
  ['floor', 'a building on the spawn', { t: [o('pts', [[6, 0], [9, 0], [9, 2], [6, 2]])] }],
  ['letter', 'a world that lays the letter itself', { t: [OK] }, { t: ['..........', '..........', '..........', '.........▓'] }],
  ['overlap', 'two that cross and share no tile', { t: [o('pts', [[4, 1.5], [4, 3], [5, 0]]), o('pts', [[5, 2.5], [3, 2], [2.5, 0], [1.5, 2]])] }, { t: ['......', '......', '......', '......'] }],
  ['overlap', 'a corner of one inside the other, and no tile shared', { t: [o('pts', [[2, 2], [5.5, 1], [4, 2.5]]), o('pts', [[1.5, 2], [6, 4], [4.5, 2]])] }, { t: ['......', '......', '......', '......'] }],
  ['overlap', 'two that share a tile and nothing else', { t: [o('pts', [[4.5, 1.5], [5.5, 2.5], [4, 3], [6, 2.5]]), o('pts', [[1.5, 0], [5.5, 2.5], [1, 3.5], [0.5, 2.5]])] }, { t: ['......', '......', '......', '......'] }],
  /* ROOFS (mq-v329): every way a roof can be wrong, each by its rule and the words that say which */
  ...[
    ['a roof that is a number', 1, 'roof is 1'],
    ['a roof that is nothing', null, 'roof is null'],
    ['a roof that is a list', [], 'a roof is an object'],
    ['a roof of a kind there is not', { kind: 'dome', rise: 1 }, 'roof kind is "dome", and a roof is "flat", "hip", "gable", "tower" or "sections"'],
    ['a roof that names no kind', { rise: 1 }, 'roof kind is undefined'],
    ['a roof whose kind is a word every object answers to', { kind: 'constructor' }, 'roof kind is "constructor"'],
    ['a hip that says a flat roof\'s low wall', { kind: 'hip', rise: 1, wall: 0.2 }, 'roof says "wall"', 'R'],
    ['a hip that says which way its ridge runs', { kind: 'hip', rise: 1, along: 'x' }, 'roof says "along"', 'R'],
    ['a flat roof that says a rise', { kind: 'flat', wall: 0.2, rise: 1 }, 'roof says "rise"'],
    ['a flat roof\'s low wall too low', { kind: 'flat', wall: 0.04 }, 'roof wall is 0.04'],
    ['a flat roof\'s low wall too tall', { kind: 'flat', wall: 0.61 }, 'roof wall is 0.61'],
    ['a flat roof with no low wall', { kind: 'flat' }, 'roof wall is undefined'],
    ['a hip too low', { kind: 'hip', rise: 0.09 }, 'roof rise is 0.09', 'R'],
    ['a hip too tall', { kind: 'hip', rise: 3.01 }, 'roof rise is 3.01', 'R'],
    ['a hip without end', { kind: 'hip', rise: Infinity }, 'roof rise is Infinity', 'R'],
    ['a hip that is not a number', { kind: 'hip', rise: NaN }, 'roof rise is NaN', 'R'],
    ['a hip\'s rise in words', { kind: 'hip', rise: '1' }, 'roof rise is "1"', 'R'],
    ['a gable too tall', { kind: 'gable', rise: 3.5, along: 'x' }, 'roof rise is 3.5', 'R'],
    ['a tower too low', { kind: 'tower', rise: 0.19 }, 'roof rise is 0.19'],
    ['a tower too tall', { kind: 'tower', rise: 6.01 }, 'roof rise is 6.01'],
    ['a gable that says no axis', { kind: 'gable', rise: 1 }, 'roof along is undefined', 'R'],
    ['a gable along an axis the floor has not', { kind: 'gable', rise: 1, along: 'z' }, 'roof along is "z"', 'R'],
    ['a roof colour by name', { kind: 'tower', rise: 1, c: 'red' }, 'roof c is "red"'],
    ['a roof colour one digit short', { kind: 'flat', wall: 0.2, c: '#12345' }, 'roof c is "#12345"'],
    ['a roof colour in numbers', { kind: 'hip', rise: 1, c: 0x123456 }, 'roof c is 1193046', 'R'],
    ['a hip on a ring that is no rectangle', { kind: 'hip', rise: 1 }, 'four-cornered rectangle'],
    ['a gable on a ring that is no rectangle', { kind: 'gable', rise: 1, along: 'y' }, 'four-cornered rectangle'],
    ['a hip on a square turned on its corner', { kind: 'hip', rise: 1 }, 'four-cornered rectangle', [[2.5, 0], [3.5, 1], [2.5, 2], [1.5, 1]]],
    ['a hip on an L', { kind: 'hip', rise: 1 }, 'four-cornered rectangle', 'L'],
    ['a tower on an L', { kind: 'tower', rise: 1 }, 'convex outline: this one turns inward at corner 3', 'L'],
    /* A FLAT ROOF'S LEDGE (mq-v357): in place of its low wall, never with it, each number in its range */
    ['a flat roof that says a low wall and a ledge', { kind: 'flat', wall: 0.2, ledge: { out: 0.25, thick: 0.3 } }, 'roof says a low wall and a ledge'],
    ['a ledge that is a number', { kind: 'flat', ledge: 1 }, 'roof ledge is 1'],
    ['a ledge that is nothing', { kind: 'flat', ledge: null }, 'roof ledge is null'],
    ['a ledge that is a list', { kind: 'flat', ledge: [0.25, 0.3] }, 'a ledge is an object'],
    ['a ledge that says a key it has not', { kind: 'flat', ledge: { out: 0.25, thick: 0.3, rise: 1 } }, 'roof ledge says "rise"'],
    ['a ledge that sticks out too little', { kind: 'flat', ledge: { out: 0.04, thick: 0.3 } }, 'roof ledge out is 0.04'],
    ['a ledge that sticks out too far', { kind: 'flat', ledge: { out: 0.61, thick: 0.3 } }, 'roof ledge out is 0.61'],
    ['a ledge too thin', { kind: 'flat', ledge: { out: 0.25, thick: 0.09 } }, 'roof ledge thick is 0.09'],
    ['a ledge too deep', { kind: 'flat', ledge: { out: 0.25, thick: 0.61 } }, 'roof ledge thick is 0.61'],
    ['a ledge that says not how far it sticks out', { kind: 'flat', ledge: { thick: 0.3 } }, 'roof ledge out is undefined'],
    ['a ledge\'s depth in words', { kind: 'flat', ledge: { out: 0.25, thick: '0.3' } }, 'roof ledge thick is "0.3"'],
    ['a hip that says a ledge', { kind: 'hip', rise: 1, ledge: { out: 0.25, thick: 0.3 } }, 'roof says "ledge"', 'R'],
    /* A GABLE THAT SAYS ITS ENDS (mq-v358): a side for its ends, a whole number 0 to 3, never with an axis; on four corners that
       each turn the same way, and on no other ring */
    ['a gable that says an axis and its ends', { kind: 'gable', rise: 1, along: 'x', ends: 1 }, 'roof says along and ends', 'R'],
    ['a gable whose ends are a side past the last', { kind: 'gable', rise: 1, ends: 4 }, 'roof ends is 4'],
    ['a gable whose ends are a side before the first', { kind: 'gable', rise: 1, ends: -1 }, 'roof ends is -1'],
    ['a gable whose ends are half a side', { kind: 'gable', rise: 1, ends: 0.5 }, 'roof ends is 0.5'],
    ['a gable whose ends are in words', { kind: 'gable', rise: 1, ends: '1' }, 'roof ends is "1"'],
    ['a gable whose ends are nothing', { kind: 'gable', rise: 1, ends: null }, 'roof ends is null'],
    ['a hip that says its ends', { kind: 'hip', rise: 1, ends: 1 }, 'roof says "ends"', 'R'],
    ['a tower that says its ends', { kind: 'tower', rise: 1, ends: 1 }, 'roof says "ends"'],
    ['a gable that says its ends on an L', { kind: 'gable', rise: 1, ends: 0 }, 'it takes only a ring of four corners: this one has 6', 'L'],
    ['a gable that says its ends on four corners, one turned inward', { kind: 'gable', rise: 1, ends: 0 }, 'turns inward at corner 2', [[1, 0], [4, 0], [2, 1], [1, 3]]],
    ['a gable that says its ends on four corners, one on a straight run', { kind: 'gable', rise: 1, ends: 0 }, 'runs straight on at corner 1', [[1, 0], [2.5, 0], [4, 0], [2.5, 2]]],
    ['a gable that says its ends on three corners', { kind: 'gable', rise: 1, ends: 0 }, 'this one has 3', [[1, 0], [4, 0], [4, 2]]],
    /* A ROOF IN SECTIONS (mq-v359): its list, each section on its own as a roof of its kind, its corners, its shape, and lying
       within the ring; on the L, each with its good sections but the one thing wrong */
    ['a roof in sections that lists them not', { kind: 'sections', sections: 'two' }, 'roof sections is "two"', SECT_L],
    ['a roof in sections that says no sections', { kind: 'sections' }, 'roof sections is undefined', SECT_L],
    ['a roof in sections with none', { kind: 'sections', sections: [] }, 'roof sections has 0', SECT_L],
    ['a roof in thirteen sections', { kind: 'sections', sections: Array(13).fill(SA) }, 'roof sections has 13', SECT_L],
    ['a roof in sections that says a rise of its own', { kind: 'sections', rise: 1, sections: [SA] }, 'roof says "rise", which a sections roof does not have', SECT_L],
    ['a roof in sections in a colour by name', { kind: 'sections', c: 'red', sections: [SA] }, 'roof c is "red"', SECT_L],
    ['a section that is a word', { kind: 'sections', sections: [SA, 'the left arm'] }, 'roof section 1 is "the left arm"', SECT_L],
    ['a section that is a list', { kind: 'sections', sections: [[SA]] }, 'roof section 0 is', SECT_L],
    ['a flat section', { kind: 'sections', sections: [sect('kind', 'flat')] }, 'roof section 0 kind is "flat"', SECT_L],
    ['a tower section', { kind: 'sections', sections: [sect('kind', 'tower')] }, 'roof section 0 kind is "tower"', SECT_L],
    ['a section in sections', { kind: 'sections', sections: [SB, sect('kind', 'sections')] }, 'roof section 1 kind is "sections"', SECT_L],
    ['a section that names no kind', { kind: 'sections', sections: [sect('kind', undefined)] }, 'roof section 0 kind is undefined', SECT_L],
    ['a section too tall', { kind: 'sections', sections: [sect('rise', 3.5)] }, 'roof section 0 rise is 3.5', SECT_L],
    ['a section with no rise', { kind: 'sections', sections: [SB, Object.assign({}, SA, { rise: undefined })] }, 'roof section 1 rise is undefined', SECT_L],
    ['a gable section with no axis and no ends', { kind: 'sections', sections: [sect('along', undefined)] }, 'roof section 0 along is undefined', SECT_L],
    ['a gable section with an axis and its ends', { kind: 'sections', sections: [sect('ends', 1)] }, 'roof section 0 says along and ends', SECT_L],
    ['a hip section that says its ends', { kind: 'sections', sections: [{ pts: SA.pts, kind: 'hip', rise: 1, ends: 0 }] }, 'roof section 0 says "ends", which a hip roof does not have', SECT_L],
    ['a section that says a key no section has', { kind: 'sections', sections: [sect('door', 1)] }, 'roof section 0 says "door"', SECT_L],
    ['a section in a colour by name', { kind: 'sections', sections: [SB, sect('c', 'red')] }, 'roof section 1 c is "red"', SECT_L],
    ['a section with no corners', { kind: 'sections', sections: [sect('pts', undefined)] }, 'roof section 0 has no corners', SECT_L],
    ['a section on three corners', { kind: 'sections', sections: [sect('pts', [[0, 0], [6, 0], [6, 2]])] }, 'roof section 0 has 3 corner(s)', SECT_L],
    ['a section on five corners', { kind: 'sections', sections: [sect('pts', [[0, 0], [3, 0], [6, 0], [6, 2], [0, 2]])] }, 'roof section 0 has 5 corner(s)', SECT_L],
    ['a section with a corner in words', { kind: 'sections', sections: [sect('pts', [[0, 0], [6, 0], ['6', 2], [0, 2]])] }, 'roof section 0 has 4 corner(s) not all [x,y] in numbers', SECT_L],
    ['a section with a corner off the half tiles', { kind: 'sections', sections: [sect('pts', [[0, 0], [6, 0], [6, 1.75], [0, 1.75]])] }, 'roof section 0 corner 2 (6,1.75) is not on a whole or a half tile', SECT_L],
    ['a section with a corner said twice', { kind: 'sections', sections: [sect('pts', [[0, 0], [6, 0], [6, 2], [6, 0]])] }, 'roof section 0 corner 3 repeats corner 1', SECT_L],
    ['a hip section on four corners that are no rectangle', { kind: 'sections', sections: [{ pts: [[0, 0], [6, 0], [6, 2], [0.5, 2]], kind: 'hip', rise: 1 }] }, 'section 0 has a hip roof, and a hip roof takes only a four-cornered rectangle', SECT_L],
    ['a gable section along an axis on four corners that are no rectangle', { kind: 'sections', sections: [SB, sect('pts', [[0, 0], [6, 0], [6, 2], [0.5, 2]])] }, 'section 1 has a gable roof, and a gable roof takes only a four-cornered rectangle', SECT_L],
    ['a gable section that says its ends on four corners, one turned inward', { kind: 'sections', sections: [{ pts: [[0, 0], [6, 0], [1, 1], [0, 2]], kind: 'gable', rise: 1, ends: 0 }] }, 'section 0 has a gable roof that says its ends, and it takes only four corners that turn the same way: this one turns inward at corner 2', SECT_L],
    ['a gable section that says its ends on four corners in a straight run', { kind: 'sections', sections: [{ pts: [[0, 0], [3, 0], [6, 0], [3, 2]], kind: 'gable', rise: 1, ends: 0 }] }, 'section 0 has a gable roof that says its ends, and it takes only four corners that each turn: this one runs straight on at corner 1', SECT_L],
    ['a section with a corner outside the building', { kind: 'sections', sections: [sect('pts', [[0, 0], [6, 0], [6, 3], [0, 3]])] }, 'section 0 runs outside the building: its side from corner 1 (6,0) to corner 2 (6,3) leaves the ring', SECT_L],
    ['a section whose corners are all within the L and whose side runs across its notch', { kind: 'sections', sections: [{ pts: [[1, 1], [6, 1], [6, 2], [1, 4]], kind: 'gable', rise: 1, ends: 0 }] }, 'section 0 runs outside the building: its side from corner 2 (6,2) to corner 3 (1,4) leaves the ring', SECT_L],
    ['a section wholly outside the building', { kind: 'sections', sections: [SA, { pts: [[3, 2.5], [5, 2.5], [5, 3.5], [3, 3.5]], kind: 'hip', rise: 1 }] }, 'section 1 runs outside the building', SECT_L],
    ['a gable section on a bow tie, its corners written in reading order', { kind: 'sections', sections: [SA, { pts: [[0, 1], [2, 1], [0, 4], [2, 4]], kind: 'gable', rise: 1, ends: 0 }] }, 'section 1 crosses itself', SECT_L],
    ['a hip section that doubles back on itself', { kind: 'sections', sections: [{ pts: [[0, 0], [4, 0], [2, 0], [2, 2]], kind: 'hip', rise: 1 }] }, 'section 0 crosses itself', SECT_L],
    ['a gable section whose corners all lie on one line', { kind: 'sections', sections: [{ pts: [[0, 0], [2, 0], [4, 0], [6, 0]], kind: 'gable', rise: 1, ends: 0 }] }, 'section 0 crosses itself', SECT_L],
  ].map(([why, roof, words, pts]) => ['roof', why, { t: [Object.assign({}, OK, { roof }, pts ? { pts: pts === 'R' ? RECT : pts === 'L' ? ELL : pts } : {})] }, null, words]),
  /* a section's side that leaves the ring only away from its middle (mq-v359), on rings of their own in a wider world: across a
     narrow gap in a U, and along the ring's edge over a notch, so that the side is cut where it crosses the ring and where it
     meets a corner of it, and not only asked at its ends and its middle */
  ['roof', 'a section whose side crosses the gap of a U away from its middle', { t: [Object.assign({}, OK, { pts: [[0, 0], [10, 0], [10, 8], [3, 8], [3, 4], [2, 4], [2, 8], [0, 8]], roof: { kind: 'sections', sections: [{ pts: [[1, 5], [9, 5], [9, 7], [1, 7]], kind: 'hip', rise: 1 }] } })] }, { t: Array(9).fill('.'.repeat(12)) }, 'section 0 runs outside the building: its side from corner 0 (1,5) to corner 1 (9,5) leaves the ring'],
  ['roof', 'a section whose side runs along the ring over a notch away from its middle', { t: [Object.assign({}, OK, { pts: [[0, 0], [10, 0], [10, 4], [3, 4], [3, 2], [2, 2], [2, 4], [0, 4]], roof: { kind: 'sections', sections: [{ pts: [[1, 1], [9, 1], [9, 4], [1, 4]], kind: 'hip', rise: 1 }] } })] }, { t: Array(9).fill('.'.repeat(12)) }, 'section 0 runs outside the building: its side from corner 2 (9,4) to corner 3 (1,4) leaves the ring'],
  /* FRONTS (mq-v330): every way a front can be wrong, each by its rule and the words that say which; on the rectangle, whose
     side 0 is three tiles long and side 1 two, at h 2 unless the plant says another height */
  ...[
    ['fronts that are one front, not a list', { edge: 0, pieces: [{ kind: 'wall', w: 3 }] }, 'fronts are a list'],
    ['a front that is a number', [3], 'front 0 is 3'],
    ['a front that says a key it does not have', [{ edge: 0, pieces: [{ kind: 'wall', w: 3 }], door: 1 }], 'front 0 says "door"'],
    ['a front\'s trim by name', [{ edge: 0, pieces: [{ kind: 'wall', w: 3 }], trim: 'white' }], 'front 0 trim is "white"'],
    ['a front\'s upper storey one digit short', [{ edge: 0, pieces: [{ kind: 'wall', w: 3 }], upper: '#12345' }], 'front 0 upper is "#12345"'],
    ['urns that are a word', [{ edge: 0, pieces: [{ kind: 'wall', w: 3 }], urns: 'yes' }], 'front 0 urns is "yes"'],
    ['a side the ring has not', [{ edge: 4, pieces: [{ kind: 'wall', w: 3 }] }], 'front 0 edge is 4'],
    ['a side below nought', [{ edge: -1, pieces: [{ kind: 'wall', w: 3 }] }], 'front 0 edge is -1'],
    ['half a side', [{ edge: 0.5, pieces: [{ kind: 'wall', w: 3 }] }], 'front 0 edge is 0.5'],
    ['a front that names no side', [{ pieces: [{ kind: 'wall', w: 3 }] }], 'front 0 edge is undefined'],
    ['two fronts on one side', [{ edge: 1, pieces: [{ kind: 'wall', w: 2 }] }, { edge: 1, pieces: [{ kind: 'wall', w: 2 }] }], 'front 1 stands on side 1, and front 0 already does'],
    ['a front with no pieces', [{ edge: 0, pieces: [] }], 'front 0 has no pieces'],
    ['a front whose pieces are not a list', [{ edge: 0, pieces: { kind: 'wall', w: 3 } }], 'front 0 has no pieces'],
    ['a piece that is a word', [{ edge: 0, pieces: ['bay'] }], 'front 0 piece 0 is "bay"'],
    ['a piece of a kind there is not', [{ edge: 0, pieces: [{ kind: 'tower', w: 3 }] }], 'front 0 piece 0 kind is "tower"'],
    ['a piece whose kind is a word every object answers to', [{ edge: 0, pieces: [{ kind: 'toString', w: 3 }] }], 'front 0 piece 0 kind is "toString"'],
    ['a piece that says a key its kind has not', [{ edge: 0, pieces: [{ kind: 'wall', w: 3, awn: '#2F4F8A' }] }], 'front 0 piece 0 says "awn", which a wall does not have'],
    ['a gate that says a bay\'s lamp', [{ edge: 0, pieces: [{ kind: 'gate', w: 3, lift: 1, lamp: true }] }], 'front 0 piece 0 says "lamp", which a gate does not have'],
    ['a bay too narrow', [{ edge: 0, pieces: [{ kind: 'bay', w: 0.5 }, { kind: 'wall', w: 2.5 }] }], 'front 0 piece 0 w is 0.5'],
    ['a bay too wide', [{ edge: 0, pieces: [{ kind: 'bay', w: 4.5 }] }], 'front 0 piece 0 w is 4.5'],
    ['a gate too narrow', [{ edge: 0, pieces: [{ kind: 'gate', w: 1.5, lift: 1 }, { kind: 'wall', w: 1.5 }] }], 'front 0 piece 0 w is 1.5'],
    ['a fan too wide', [{ edge: 1, pieces: [{ kind: 'fan', w: 3.5 }] }], 'front 0 piece 0 w is 3.5'],
    ['a piece with no width', [{ edge: 0, pieces: [{ kind: 'wall' }] }], 'front 0 piece 0 w is undefined'],
    ['a width without end', [{ edge: 0, pieces: [{ kind: 'wall', w: Infinity }] }], 'front 0 piece 0 w is Infinity'],
    ['a width in words', [{ edge: 0, pieces: [{ kind: 'wall', w: '3' }] }], 'front 0 piece 0 w is "3"'],
    ['a gate with no lift', [{ edge: 0, pieces: [{ kind: 'gate', w: 3 }] }], 'front 0 piece 0 lift is undefined'],
    ['a gate lifted too little', [{ edge: 0, pieces: [{ kind: 'gate', w: 3, lift: 0.4 }] }], 'front 0 piece 0 lift is 0.4'],
    ['a gate lifted too far', [{ edge: 0, pieces: [{ kind: 'gate', w: 3, lift: 3.01 }] }], 'front 0 piece 0 lift is 3.01'],
    ['a gate\'s colour in numbers', [{ edge: 0, pieces: [{ kind: 'gate', w: 3, lift: 1, c: 0xF2EDE4 }] }], 'front 0 piece 0 c is 15920612'],
    ['an awning by name', [{ edge: 0, pieces: [{ kind: 'bay', w: 3, awn: 'blue' }] }], 'front 0 piece 0 awn is "blue"'],
    ['a lamp that is a word', [{ edge: 0, pieces: [{ kind: 'bay', w: 3, lamp: 'on' }] }], 'front 0 piece 0 lamp is "on"'],
    ['a bay with an awning and a canopy', [{ edge: 0, pieces: [{ kind: 'bay', w: 3, awn: '#2F4F8A', canopy: '#3A3A3A' }] }], 'both an awning and a canopy'],
    ['a window display by a name it does not have', [{ edge: 0, pieces: [{ kind: 'bay', w: 3, display: 'toys' }] }], 'front 0 piece 0 display is "toys"'],
    ['a window display that is only true', [{ edge: 0, pieces: [{ kind: 'bay', w: 3, display: true }] }], 'front 0 piece 0 display is true'],
    ['a window display on a fan', [{ edge: 0, pieces: [{ kind: 'fan', w: 1, display: 'clothes' }, { kind: 'wall', w: 2 }] }], 'says "display", which a fan does not have'],
    ['a bay on a building too low for two storeys', [{ edge: 0, pieces: [{ kind: 'bay', w: 3 }] }], 'needs 1.5 or more', 1.4],
    ['a fan on a building too low for two storeys', [{ edge: 0, pieces: [{ kind: 'fan', w: 1 }, { kind: 'wall', w: 2 }] }], 'needs 1.5 or more', 1],
    /* the arched bay and the tiles (mq-v334) */
    ['an arch too narrow', [{ edge: 0, pieces: [{ kind: 'arch', w: 0.5 }, { kind: 'wall', w: 2.5 }] }], 'front 0 piece 0 w is 0.5, and an arch is from 1 to 4 tiles wide'],
    ['an arch too wide', [{ edge: 0, pieces: [{ kind: 'arch', w: 4.5 }] }], 'front 0 piece 0 w is 4.5'],
    ['an arch that says a bay\'s lamp', [{ edge: 0, pieces: [{ kind: 'arch', w: 3, lamp: true }] }], 'front 0 piece 0 says "lamp", which an arch does not have'],
    ['an arch that says a bay\'s canopy', [{ edge: 0, pieces: [{ kind: 'arch', w: 3, canopy: '#3A3A3A' }] }], 'front 0 piece 0 says "canopy", which an arch does not have'],
    ['an arch that opens soon', [{ edge: 0, pieces: [{ kind: 'arch', w: 3, soon: { door: [1, 1], goods: 'clothes' } }] }], 'front 0 piece 0 says "soon", which an arch does not have'],
    ['an arch\'s awning by name', [{ edge: 0, pieces: [{ kind: 'arch', w: 3, awn: 'blue' }] }], 'front 0 piece 0 awn is "blue", not #rrggbb'],
    ['an arch\'s window display by a name it does not have', [{ edge: 0, pieces: [{ kind: 'arch', w: 3, display: 'toys' }] }], 'front 0 piece 0 display is "toys", and an arch\'s display is one of'],
    ['an arch on a building too low for its one tall storey', [{ edge: 0, pieces: [{ kind: 'arch', w: 3 }] }], 'front 0 piece 0 is an arch, which is one tall storey, and the building is 1.4 tiles tall: it needs 1.5 or more', 1.4],
    ['tiles by name', [{ edge: 0, pieces: [{ kind: 'wall', w: 3 }], tiles: 'red' }], 'front 0 tiles is "red", not #rrggbb'],
    ['tiles that are only true', [{ edge: 0, pieces: [{ kind: 'wall', w: 3 }], tiles: true }], 'front 0 tiles is true'],
    ['tiles on a building too low for a band at the eave', [{ edge: 0, pieces: [{ kind: 'wall', w: 3 }], tiles: '#A5452B' }], 'front 0 says tiles, a band at the eave, and the building is 1 tiles tall: it needs 1.5 or more', 1],
    /* the niche, the portal and the gate's crest (mq-v335); on side 1, two tiles long, where a piece's width needs it */
    ['a niche too narrow', [{ edge: 0, pieces: [{ kind: 'niche', w: 0.5 }, { kind: 'wall', w: 2.5 }] }], 'front 0 piece 0 w is 0.5, and a niche is from 1 to 2 tiles wide'],
    ['a niche too wide', [{ edge: 0, pieces: [{ kind: 'niche', w: 2.5 }, { kind: 'wall', w: 0.5 }] }], 'front 0 piece 0 w is 2.5, and a niche is from 1 to 2 tiles wide'],
    ['a niche that says a door', [{ edge: 1, pieces: [{ kind: 'niche', w: 2, door: true }] }], 'front 0 piece 0 says "door", which a niche does not have'],
    ['a niche that says a window display', [{ edge: 1, pieces: [{ kind: 'niche', w: 2, display: 'clothes' }] }], 'front 0 piece 0 says "display", which a niche does not have'],
    ['a niche\'s back by name', [{ edge: 1, pieces: [{ kind: 'niche', w: 2, c: 'ochre' }] }], 'front 0 piece 0 c is "ochre", not #rrggbb'],
    ['a niche on a building too low for its one tall storey', [{ edge: 1, pieces: [{ kind: 'niche', w: 2 }] }], 'front 0 piece 0 is a niche, which is one tall storey, and the building is 1.4 tiles tall: it needs 1.5 or more', 1.4],
    ['a portal too narrow', [{ edge: 0, pieces: [{ kind: 'portal', w: 1.5 }, { kind: 'wall', w: 1.5 }] }], 'front 0 piece 0 w is 1.5, and a portal is from 2 to 4 tiles wide'],
    ['a portal too wide', [{ edge: 0, pieces: [{ kind: 'portal', w: 4.5 }] }], 'front 0 piece 0 w is 4.5, and a portal is from 2 to 4 tiles wide'],
    ['a portal that says a gate\'s lift', [{ edge: 0, pieces: [{ kind: 'portal', w: 3, lift: 1 }] }], 'front 0 piece 0 says "lift", which a portal does not have'],
    ['a portal that says an awning', [{ edge: 0, pieces: [{ kind: 'portal', w: 3, awn: '#2F4F8A' }] }], 'front 0 piece 0 says "awn", which a portal does not have'],
    ['a portal\'s surround one digit short', [{ edge: 0, pieces: [{ kind: 'portal', w: 3, c: '#F2EDE' }] }], 'front 0 piece 0 c is "#F2EDE", not #rrggbb'],
    ['a portal on a building too low for it, though tall enough for an arch', [{ edge: 0, pieces: [{ kind: 'portal', w: 3 }] }], 'front 0 piece 0 is a portal, which rises through both storeys, and the building is 1.9 tiles tall: it needs 2 or more', 1.9],
    ['a gate\'s crest that is a word', [{ edge: 0, pieces: [{ kind: 'gate', w: 3, lift: 1, crest: 'yes' }] }], 'front 0 piece 0 crest is "yes", and it is true or false'],
    ['a crest on a bay', [{ edge: 0, pieces: [{ kind: 'bay', w: 3, crest: true }] }], 'front 0 piece 0 says "crest", which a bay does not have'],
    ['a crest on a portal', [{ edge: 0, pieces: [{ kind: 'portal', w: 3, crest: true }] }], 'front 0 piece 0 says "crest", which a portal does not have'],
    ['a crest said on the front, not its gate', [{ edge: 0, crest: true, pieces: [{ kind: 'gate', w: 3, lift: 1 }] }], 'front 0 says "crest", which a front does not have'],
    ['a crest in a trim by name', [{ edge: 0, trim: 'cream', pieces: [{ kind: 'gate', w: 3, lift: 1, crest: true }] }], 'front 0 trim is "cream", not #rrggbb'],
    ['a gate with a crest on a building too low for two storeys', [{ edge: 0, pieces: [{ kind: 'gate', w: 3, lift: 1, crest: true }] }], 'front 0 piece 0 is a gate, which has two storeys, and the building is 1.4 tiles tall: it needs 1.5 or more', 1.4],
    /* the shop (mq-v386); on a building eight wide, three deep and four tall, where nothing else is said */
    ...[['a shop too narrow', { w: 5 }, 'front 0 piece 0 w is 5, and a shop is from 6 to 12 tiles wide'],
      ['a shop too wide', { w: 12.5 }, 'front 0 piece 0 w is 12.5, and a shop is from 6 to 12 tiles wide'],
      ['a shop with no roof to it', { rise: undefined }, 'front 0 piece 0 rise is undefined, and a shop\'s rise is a number of tiles from 0.3 to 1.5'],
      ['a shop with a roof too steep', { rise: 2 }, 'front 0 piece 0 rise is 2'],
      ['a shop with its stucco by name', { c: 'cream' }, 'front 0 piece 0 c is "cream", not #rrggbb'],
      ['a shop with its tiles one digit short', { roof: '#B5583' }, 'front 0 piece 0 roof is "#B5583", not #rrggbb'],
      ['a shop with no name', { name: undefined }, 'front 0 piece 0 name is undefined, and a shop\'s name is a word in capitals'],
      ['a shop with an empty name', { name: '' }, 'front 0 piece 0 name is "", and a shop\'s name is a word in capitals'],
      ['a shop named in small letters', { name: 'PASOluna' }, 'front 0 piece 0 name holds "l", and the sign has a shape for A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y, Z, Á, É, Í, Ó, Ú, Ü, Ñ and no other'],
      ['a shop named with a letter the sign has no shape for', { name: 'GARÇON' }, 'front 0 piece 0 name holds "Ç"'],   /* every plain capital has one since mq-v400, and the letters Spanish marks since mq-v403 */
      ['a shop named with a mark written apart from its letter', { name: 'LU\u0301Z' }, 'front 0 piece 0 name holds "\u0301"'],
      ['a shop named with markup', { name: '<LUNA' }, 'front 0 piece 0 name holds "<"'],
      ['a shop with a name too long for it', { name: 'PASOLUNAPASOL' }, 'front 0 piece 0 name is 13 letters long, and a shop 8 tiles wide has room for 12'],
      ['a shop that says a window display', { display: 'shoes' }, 'front 0 piece 0 says "display", which a shop does not have'],
      ['a shop on a building too low for it', {}, 'front 0 piece 0 is a shop, with its name over its arches, and the building is 3.2 tiles tall: it needs 3.3 or more', { h: 3.2 }],
      ['a shop on a building too shallow for its room', {}, 'front 0 piece 0 is a shop, and the building is not 2 tiles deep behind the whole of it', { pts: [[0, 0], [8, 0], [8, 1.5], [0, 1.5]] }],
      ['a shop on a building with a step in its back, its room out of one end', {}, 'front 0 piece 0 is a shop, and the building is not 2 tiles deep behind the whole of it', { pts: [[0, 0], [8, 0], [8, 1], [6, 1], [6, 3], [0, 3]] }],
      ['a shop on a building with a notch in its back, its room standing in the open there', {}, 'front 0 piece 0 is a shop, and the building is not 2 tiles deep behind the whole of it', { pts: [[0, 0], [8, 0], [8, 3], [5, 3], [5, 1], [3, 1], [3, 3], [0, 3]] }],
      ['a shop with its name and its eave under a ledge', {}, 'front 0 piece 0 is a shop, with a roof of its own, and the building\'s roof says a ledge', { roof: { kind: 'flat', ledge: { out: 0.35, thick: 0.4 } } }],
      ['a shop with the building\'s low wall through its tiles', { rise: 0.3 }, 'front 0 piece 0 is a shop whose roof rises 0.3, and the building\'s low wall, 0.3 high, would stand through its tiles: 0.19 or less', { roof: { kind: 'flat', wall: 0.3 } }],
    ].map(([why, more, words, o]) => [why, [{ edge: 0, pieces: [Object.assign({ kind: 'shop', w: 8, rise: 0.65, name: 'PASOLUNA' }, more)].concat(more.w < 8 ? [{ kind: 'wall', w: 8 - more.w }] : []) }], words, Object.assign({ h: 4, pts: SHOPRECT }, o)]),
    ['pieces short of their side', [{ edge: 0, pieces: [{ kind: 'bay', w: 2 }] }], 'front 0 pieces are 2 tiles wide in all, and side 0 is 3 long'],
    ['pieces past the end of their side', [{ edge: 1, pieces: [{ kind: 'bay', w: 1.5 }, { kind: 'wall', w: 1 }] }], 'front 0 pieces are 2.5 tiles wide in all, and side 1 is 2 long'],
    /* and what two of them, or one that is not first on its side, may not do */
    ['two shops back to back, each room in the other', [{ edge: 0, pieces: [{ kind: 'shop', w: 8, rise: 0.65, name: 'LUNA' }] }, { edge: 2, pieces: [{ kind: 'shop', w: 8, rise: 0.65, name: 'LUNA' }] }], 'front 1 piece 0 is a shop, and its room would stand in the room of another shop of this building', { h: 4, pts: SHOPRECT }],
    ['two shops round a corner, one room across the other\'s door', [{ edge: 0, pieces: [{ kind: 'shop', w: 8, rise: 0.65, name: 'LUNA' }] }, { edge: 1, pieces: [{ kind: 'shop', w: 8, rise: 0.65, name: 'LUNA' }] }], 'front 1 piece 0 is a shop, and its room would stand in the room of another shop of this building', { h: 4, pts: [[0, 0], [8, 0], [8, 8], [0, 8]], world: WIDE }],
    ['a shop past a run of wall, the building shallow behind it and deep behind the wall', [{ edge: 0, pieces: [{ kind: 'wall', w: 8 }, { kind: 'shop', w: 8, rise: 0.65, name: 'LUNA' }] }], 'front 0 piece 1 is a shop, and the building is not 2 tiles deep behind the whole of it', { h: 4, pts: [[0, 0], [16, 0], [16, 1], [8, 1], [8, 3], [0, 3]], world: WIDE }],
    ['a shop at the end of a front with urns', [{ edge: 0, urns: true, pieces: [{ kind: 'wall', w: 2 }, { kind: 'shop', w: 8, rise: 0.65, name: 'LUNA' }] }], 'front 0 says urns, which stand on the roofline at its two ends, and piece 1 is a shop'.replace('piece 1', 'front 0 piece 1'), { h: 4, pts: [[0, 0], [10, 0], [10, 3], [0, 3]] }],
  ].map(([why, fronts, words, h]) => ['front', why, { t: [Object.assign({}, OK, { pts: RECT, fronts }, h && typeof h === 'object' ? Object.fromEntries(Object.entries(h).filter(([k]) => k !== 'world')) : h ? { h } : {})] }, h && h.world || null, words]),
];
/* and every roof that is right names nothing, each kind at both ends of its range, with a colour and without one */
const GOODS = [
  ['a flat roof on the slanted ring', { kind: 'flat', wall: 0.05 }],
  ['a flat roof on an L, its own colour', { kind: 'flat', wall: 0.6, c: '#D9C7A0' }, 'L'],
  ['a hip on a rectangle', { kind: 'hip', rise: 0.1 }, 'R'],
  ['a hip on a rectangle written the other way round', { kind: 'hip', rise: 3, c: '#8C2F1C' }, RECT_BACK],
  ['a gable along x', { kind: 'gable', rise: 1, along: 'x' }, 'R'],
  ['a gable along y, its own colour', { kind: 'gable', rise: 3, along: 'y', c: '#7a3b2a' }, 'R'],
  ['a gable on the slanted ring, its ends on its first side and the side across', { kind: 'gable', rise: 0.1, ends: 0 }],
  ['a gable on the slanted ring, its ends on its last side, its own colour', { kind: 'gable', rise: 3, ends: 3, c: '#7a3b2a' }],
  ['a gable that says its ends on a rectangle', { kind: 'gable', rise: 1, ends: 2 }, 'R'],
  ['a gable that says its ends on a rectangle written the other way round', { kind: 'gable', rise: 1, ends: 1 }, RECT_BACK],
  ['a tower on the slanted ring', { kind: 'tower', rise: 0.2 }],
  ['a tower on a convex ring with a corner in a straight side', { kind: 'tower', rise: 6, c: '#4A5A7A' }, [[1, 0], [2.5, 0], [4, 0], [4, 2], [1, 2]]],
  ['a roof that is said and left undefined', undefined],
  ['a flat roof with a ledge, at the ends of its ranges', { kind: 'flat', ledge: { out: 0.05, thick: 0.6 } }],
  ['a flat roof with a ledge on an L, its own colour, at the other ends', { kind: 'flat', ledge: { out: 0.6, thick: 0.1 }, c: '#D9C7A0' }, 'L'],
  /* a roof in sections (mq-v359) */
  ['a roof in two sections crossing on an L: a gable along x, and a gable that says its ends', { kind: 'sections', sections: [SA, SB] }, SECT_L],
  ['a roof in one section, the rest of the L its flat top, in the roof\'s own colour', { kind: 'sections', sections: [SB], c: '#7a3b2a' }, SECT_L],
  ['a hip section and a gable section along y, each its own colour, at the ends of their rises', { kind: 'sections', sections: [{ pts: SA.pts, kind: 'hip', rise: 3, c: '#8C2F1C' }, { pts: [[0, 2], [2, 2], [2, 4], [0, 4]], kind: 'gable', rise: 0.1, along: 'y', c: '#4A5A7A' }] }, SECT_L],
  ['twelve sections, the most a roof in sections has', { kind: 'sections', sections: Array.from({ length: 12 }, (_, k) => ({ pts: [[k / 2, 0], [k / 2 + 0.5, 0], [k / 2 + 0.5, 2], [k / 2, 2]], kind: 'gable', rise: 0.2, along: 'y' })) }, SECT_L],
  ['one section on the slanted ring\'s own four corners', { kind: 'sections', sections: [{ pts: OK.pts, kind: 'gable', rise: 1, ends: 3 }] }],
  ['a section that touches the L\'s inside corner with a corner of its own', { kind: 'sections', sections: [{ pts: [[0, 0], [2, 0], [2, 2], [0, 2]], kind: 'hip', rise: 1 }] }, SECT_L],
  ['a section whose side runs through the L\'s inside corner and stays within it', { kind: 'sections', sections: [{ pts: [[0, 0], [4, 0], [1, 3], [0, 3]], kind: 'gable', rise: 1, ends: 0 }] }, SECT_L],
].map(([why, roof, pts]) => [why, Object.assign({}, OK, { roof }, pts ? { pts: pts === 'R' ? RECT : pts === 'L' ? ELL : pts } : {})]).concat([
  /* and every front that is right names nothing: each kind at both ends of its width, with every thing it may say and without */
  ['a front of plain wall on the slanted ring\'s first side', { fronts: [{ edge: 0, pieces: [{ kind: 'wall', w: 3 }] }] }],
  ['a front on a slanting side, its widths adding up to its length', { fronts: [{ edge: 2, pieces: [{ kind: 'wall', w: 2.5 }] }] }],
  ['a bay and a fan at their narrowest, and a bay with a canopy and no lamp', { pts: RECT, fronts: [{ edge: 0, pieces: [{ kind: 'bay', w: 1 }, { kind: 'fan', w: 1 }, { kind: 'bay', w: 1, canopy: '#3A3A3A', lamp: false }] }] }],
  ['every key a front and a bay may say', { pts: RECT, fronts: [{ edge: 0, trim: '#F2EDE4', upper: '#C98A4B', urns: true, pieces: [{ kind: 'bay', w: 3, awn: '#2F4F8A', shutter: '#3F6B4A', lamp: true }] }] }],
  ['a gate at its narrowest, lifted least and most, its own colour', { pts: RECT, fronts: [{ edge: 1, pieces: [{ kind: 'gate', w: 2, lift: 0.5 }] }, { edge: 3, pieces: [{ kind: 'gate', w: 2, lift: 3, c: '#f2ede4' }] }] }],
  ['a bay at its widest, a fan at its widest', { pts: [[0, 0], [7, 0], [7, 1], [0, 1]], fronts: [{ edge: 0, pieces: [{ kind: 'bay', w: 4 }, { kind: 'fan', w: 3 }] }, { edge: 2, pieces: [{ kind: 'wall', w: 0.5 }, { kind: 'wall', w: 6.5 }] }] }],
  ['two storeys on a building just tall enough', { pts: RECT, h: 1.5, fronts: [{ edge: 0, pieces: [{ kind: 'bay', w: 3 }] }] }],
  ['every window display, one a bay', { pts: [[0, 0], [6, 0], [6, 1], [0, 1]], fronts: [{ edge: 0, pieces: ['clothes', 'shoes', 'sport', 'bags', 'jewellery', 'cafe'].map(d => ({ kind: 'bay', w: 1, display: d })) }] }],
  ['plain wall on a building too low for two storeys', { pts: RECT, h: 0.5, fronts: [{ edge: 0, pieces: [{ kind: 'wall', w: 3 }] }] }],
  ['an arch at its narrowest with an awning, and at its widest with a window display', { pts: [[0, 0], [5, 0], [5, 1], [0, 1]], fronts: [{ edge: 0, pieces: [{ kind: 'arch', w: 1, awn: '#2F4F8A' }, { kind: 'arch', w: 4, display: 'cafe' }] }] }],
  ['tiles over arches either side of the entrance block', { pts: [[0, 0], [6, 0], [6, 1], [0, 1]], fronts: [{ edge: 0, tiles: '#A5452B', trim: '#F2EDE4', pieces: [{ kind: 'arch', w: 2 }, { kind: 'gate', w: 2, lift: 1 }, { kind: 'arch', w: 2 }] }] }],
  ['tiles over two bays and a fan', { pts: RECT, fronts: [{ edge: 0, tiles: '#a5452b', pieces: [{ kind: 'bay', w: 1 }, { kind: 'fan', w: 1 }, { kind: 'bay', w: 1 }] }] }],
  ['an arch under tiles on a building just tall enough', { pts: RECT, h: 1.5, fronts: [{ edge: 0, tiles: '#A5452B', pieces: [{ kind: 'arch', w: 3 }] }] }],
  ['a niche at its narrowest and at its widest, one with its own back', { pts: RECT, fronts: [{ edge: 0, pieces: [{ kind: 'niche', w: 1 }, { kind: 'niche', w: 2, c: '#B98A5A' }] }] }],
  ['a portal at its narrowest and at its widest, one in its own colour', { pts: [[0, 0], [6, 0], [6, 1], [0, 1]], fronts: [{ edge: 0, pieces: [{ kind: 'portal', w: 2 }, { kind: 'portal', w: 4, c: '#e8dcc4' }] }] }],
  ['a portal on a building just tall enough for it', { pts: RECT, h: 2, fronts: [{ edge: 0, pieces: [{ kind: 'portal', w: 3 }] }] }],
  ['a niche on a building just tall enough for it', { pts: RECT, h: 1.5, fronts: [{ edge: 1, tiles: '#A5452B', pieces: [{ kind: 'niche', w: 2 }] }] }],
  ['a gate with a crest and a gate that says it has none', { pts: RECT, fronts: [{ edge: 1, pieces: [{ kind: 'gate', w: 2, lift: 0.5, crest: true }] }, { edge: 3, pieces: [{ kind: 'gate', w: 2, lift: 3, crest: false }] }] }],
  ['tiles over arches and niches either side of a portal', { pts: [[0, 0], [7, 0], [7, 1], [0, 1]], fronts: [{ edge: 0, tiles: '#A5452B', pieces: [{ kind: 'arch', w: 1 }, { kind: 'niche', w: 1 }, { kind: 'portal', w: 3 }, { kind: 'niche', w: 1 }, { kind: 'arch', w: 1 }] }] }],
  ['two shops side by side on a corner building, and one round the corner past their rooms', { pts: [[0, 0], [20, 0], [20, 12], [0, 12]], h: 4, roof: { kind: 'flat', wall: 0.33 }, fronts: [{ edge: 0, pieces: [{ kind: 'shop', w: 8, rise: 0.65, name: 'LUNA' }, { kind: 'shop', w: 8, rise: 0.65, name: 'LUNA' }, { kind: 'wall', w: 4 }] }, { edge: 1, urns: true, pieces: [{ kind: 'wall', w: 2 }, { kind: 'shop', w: 8, rise: 0.65, name: 'LUNA' }, { kind: 'wall', w: 2 }] }] }, WIDE],
  ['a shop at its narrowest on a building just tall and just deep enough', { pts: [[0, 0], [6, 0], [6, 2], [0, 2]], h: 3.3, fronts: [{ edge: 0, pieces: [{ kind: 'shop', w: 6, rise: 0.3, name: 'LUNA' }] }] }],
  ['no fronts at all, said as an empty list', { fronts: [] }],
  ['fronts said and left undefined', { fronts: undefined }],
].map(([why, more, W]) => [why, Object.assign({}, OK, more), W]));

module.exports = async function outlineCheck({ browser, file, page, boot }) {
  const P = [], said = [];
  /* ---- 1 · the pack as it stands, and the place two buildings may be planted ---- */
  const plan = await page.evaluate(() => {
    if (typeof OUTLINEG === 'undefined' || typeof outlineFaults !== 'function') return { engine: false };
    const declared = typeof OUTLINES !== 'undefined';
    const out = { engine: true, declared, bad: OUTLBAD.map(f => f.rule + ': ' + f.msg), audit: outlineAudit(), stood: Object.keys(OUTL).reduce((n, k) => n + OUTL[k].length, 0), reach0: typeof auditReach === 'function' ? auditReach(true) : [] };
    if (declared) return out;
    const places = outlinePlaces().concat(arrivals()), isPlace = (id, x, y) => places.some(p => p.world === id && p.x === x && p.y === y);
    const pass = (w, id, x, y, cut) => { if (x < 0 || y < 0 || x >= w.W || y >= w.H || cut.has(x + ',' + y)) return false;
      const g = w.grid[y][x]; if (!SOLID.has(g) && g !== 'N' && !(typeof shutToPeople === 'function' && shutToPeople(g))) return true;
      const n = g === 'N' && typeof whoAt === 'function' ? whoAt(id, x, y) : null; return !!n && typeof wanders === 'function' && wanders(n); };
    const flood = (w, id, s, cut) => { const seen = new Set([s.join(',')]), q = [s];
      while (q.length) { const [cx, cy] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const x = cx + dx, y = cy + dy, k = x + ',' + y;
        if (!seen.has(k) && pass(w, id, x, y, cut)) { seen.add(k); q.push([x, y]); } }); }
      return seen; };
    const block = (w, id, x, y) => { for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const tx = x + dx, ty = y + dy;
      if (ty >= w.H || tx >= w.W || w.rows0[ty][tx] !== '.' || w.grid[ty][tx] !== '.' || isPlace(id, tx, ty)) return false; } return true; };
    let single = null;   /* where one building fits, if no world has room for two */
    for (const id of Object.keys(WORLDS)) { const w = WORLDS[id], cand = [];
      for (let y = 1; y < w.H - 1; y++) for (let x = 0; x < w.W - 1; x++) if (block(w, id, x, y)) cand.push([x, y]);
      let tries = 0;
      for (const A of cand) { if (tries++ > 60) break;
        const hero = [A[0] + 1, A[1] - 1]; if (!pass(w, id, hero[0], hero[1], new Set())) continue;
        const cutA = new Set([[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => (A[0] + dx) + ',' + (A[1] + dy)));
        const before = flood(w, id, hero, new Set());
        if (!single) { const after = flood(w, id, hero, cutA); if (![...before].some(k => !after.has(k) && !cutA.has(k))) single = { id, A, B: null, hero }; }
        let bt = 0;
        for (const B of cand) { if (bt++ > 300) break;
          if (Math.abs(B[0] - A[0]) < 3 && Math.abs(B[1] - A[1]) < 3) continue;          /* a tile of floor between them at least */
          if (!(B[0] + 1 < A[0] - 1 || B[0] > A[0] + 2 || B[1] + 1 < A[1] - 1)) continue; /* never between the player and the camera */
          const cut = new Set([...cutA, ...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => (B[0] + dx) + ',' + (B[1] + dy))]);
          const after = flood(w, id, hero, cut);
          if ([...before].some(k => !after.has(k) && !cut.has(k))) continue;             /* it cuts somebody off: not here */
          out.at = { id, A, B, hero }; return out; } } }
    out.at = single; return out; });
  if (!plan.engine) { P.push('the engine has no outlineFaults, so no building from an outline can be laid or checked'); return P; }
  if (plan.declared) {
    plan.bad.forEach(m => P.push('this pack\'s OUTLINES: ' + m));
    plan.audit.forEach(m => P.push('this pack\'s OUTLINES: ' + m));
    if (!plan.bad.length && !plan.audit.length) said.push(plan.stood + ' building(s) of this pack\'s own stand, every rule held');
  } else said.push('no world in this pack declares OUTLINES, so no building of its own was asked');

  /* ---- 2 · each rule red on its own plant ---- */
  const reds = await page.evaluate(([REDS, OK, DEFS, PLACES, GOODS]) => {
    const fix = v => { const back = x => Array.isArray(x) ? x.map(back) : x && typeof x === 'object' ? Object.keys(x).reduce((a, k) => { a[k] = back(x[k]); return a; }, {}) : x === '__inf__' ? Infinity : x === '__nan__' ? NaN : x === '__undef__' ? undefined : x; return back(v); };
    const good = outlineFaults({ t: [OK] }, DEFS, PLACES).map(f => f.rule + ': ' + f.msg)
      .concat(...GOODS.map(([why, g, W]) => outlineFaults({ t: [fix(g)] }, fix(W) || DEFS, fix(W) ? [] : PLACES).map(f => why + ', ' + f.rule + ': ' + f.msg)));
    return { good, cases: REDS.map(([rule, why, decl, defs, words]) => { const F = outlineFaults(fix(decl), defs || DEFS, PLACES);
      return { rule, why, named: F.some(f => f.rule === rule && (!words || f.msg.indexOf(words) >= 0)), got: F.map(f => f.rule + ' (' + f.msg + ')').join(', ') || 'nothing' }; }) };
  }, [enc(REDS), OK, DEFS, PLACES, enc(GOODS)]);
  if (reds.good.length) P.push('the good plant is refused: ' + reds.good[0]);
  reds.cases.forEach(c => { if (!c.named) P.push('the rule "' + c.rule + '" did not go red on its plant (' + c.why + '): it named ' + c.got); });
  const rulesSeen = [...new Set(reds.cases.filter(c => c.named).map(c => c.rule))];

  /* ---- 3 · two buildings on a page of their own (one, where a pack's worlds have room for only one; none, said aloud) ---- */
  let planted = 'none';
  if (!plan.declared && !plan.at) said.push('no world of this pack has room on plain floor for a building that cuts nobody off, so NOTHING about one standing was asked here');
  else if (!plan.declared) {
    const { id, A, B, hero } = plan.at;
    const decl = { [id]: [{ pts: [[A[0], A[1]], [A[0] + 2, A[1]], [A[0] + 2, A[1] + 2], [A[0] + 0.5, A[1] + 2]], wall: '#B5653A', cap: '#6B3A26', h: 2.4 }] };   /* a slanted west wall */
    if (B) decl[id].push({ pts: [[B[0], B[1]], [B[0] + 2, B[1]], [B[0] + 2, B[1] + 2], [B[0], B[1] + 2]], wall: '#5E7FA3', cap: '#2E4560', h: 1.6 });
    planted = id + ' (' + A + ')' + (B ? ' and (' + B + ')' : ', the only one with room');
    const pp = await browser.newPage({ viewport: { width: 480, height: 900 } });
    const err = []; pp.on('pageerror', e => err.push(e.message));
    await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
    await pp.addInitScript(d => { window.OUTLINES = d; }, decl);
    await pp.goto('file://' + file);
    await boot(pp);
    const r = await pp.evaluate(([id, A, B, hero, reach0]) => {
      const R = [], w = WORLDS[id], L = OUTL[id] || [], N = B ? 2 : 1;
      if (OUTLBAD.length) R.push('the planted outlines were refused: ' + OUTLBAD[0].rule + ': ' + OUTLBAD[0].msg);
      if (L.length !== N) { R.push(L.length + ' of the ' + N + ' planted buildings stand'); return { R }; }
      outlineAudit().forEach(m => R.push('at boot: ' + m));
      { const was = arrivals; let n = -1;   /* and the boot audit can see a door that lands in one: a landing planted on its corner */
        try { arrivals = () => was().concat([{ why: 'a planted landing', world: id, x: A[0], y: A[1] }]); n = outlineAudit().length; } finally { arrivals = was; }
        if (n !== 1) R.push('a landing planted inside a building was told ' + n + ' time(s) by the boot audit, and it is once'); }
      const tilesOf = b => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => [b[0] + dx, b[1] + dy]);
      const all = tilesOf(A).concat(B ? tilesOf(B) : []);
      const stamped = () => all.filter(([x, y]) => w.rows[y][x] === OUTLINEG && w.rows0[y][x] === OUTLINEG && w.grid[y][x] === OUTLINEG).length;
      if (stamped() !== all.length) R.push(stamped() + ' of the ' + all.length + ' tiles under the buildings carry the letter in the rows, the rows it is rebuilt from and the grid');
      L.forEach((b, i) => { if (b.tiles.length !== 4) R.push('building ' + i + ' stamps ' + b.tiles.length + ' tiles, and it covers four tile centres'); });
      if (!SOLID.has(OUTLINEG)) R.push('the letter a building is stamped with is not solid');
      rebuildWorld(id); if (stamped() !== all.length) R.push('after the world is rebuilt, ' + stamped() + ' of the ' + all.length + ' tiles still carry the letter');
      const reach1 = typeof auditReach === 'function' ? auditReach(true) : [];
      reach1.filter(l => reach0.indexOf(l) < 0).slice(0, 2).forEach(l => R.push('with the buildings planted, the engine\'s own reach audit now says: ' + l));
      enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
      const rd = document.getElementById('reader'); if (rd) rd.hidden = true;
      const keep = { world, px, py, fx, fy, cam: camMode, dir, held, moving, yaw: typeof T3 !== 'undefined' && T3 ? T3.yaw : 0 };
      const ax = A[0] + 1, ay = A[1];   /* the top row of A: no row below it draws over it in the front camera */
      try {
        /* the player may not step in */
        world = id; px = fx = hero[0]; py = fy = hero[1]; moving = false; held = 'down'; warpT = 0; camSet('top'); tryStep();
        if (px === hero[0] && py === hero[1] + 1) R.push('the player walked into the building at ' + id + ' (' + hero[0] + ',' + (hero[1] + 1) + ')');
        moving = false; held = null; px = fx = hero[0]; py = fy = hero[1];
        /* the flat cameras: the colour on the tile must follow the outline's own */
        const pix = (x, y) => { const T = ctx.getTransform(), p = T.transformPoint({ x: x * TS - camXg + 16, y: y * TS - camYg + 16 });
          const d = ctx.getImageData(Math.round(p.x), Math.round(p.y), 1, 1).data; return [d[0], d[1], d[2]]; };
        const follows = (cam, key, x, y) => { const was = L[0][key]; camSet(cam);
          try { L[0][key] = '#00FF00'; draw(); const g = pix(x, y); L[0][key] = '#FF00FF'; draw(); const m = pix(x, y);
            if (!(g[1] - m[1] > 100 && m[0] - g[0] > 100)) R.push('the ' + cam + ' camera does not draw the building in its ' + key + ' colour (green ' + g + ', magenta ' + m + ')'); }
          catch (e) { R.push(id + ' in ' + cam + ' throws: ' + e.message); } finally { L[0][key] = was; } };
        follows('top', 'cap', ax, ay + 1);
        follows('front', 'wall', ax, ay);
        camSet('iso'); try { draw(); } catch (e) { R.push(id + ' in iso throws: ' + e.message); }
        /* the map */
        const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g2 = cv.getContext('2d');
        const col = { ...BASECOL, ...(typeof MAPCOL !== 'undefined' ? MAPCOL : {}) };
        try { planTile(g2, w, ax, ay, 0, 0, 16, col); const d = g2.getImageData(8, 8, 1, 1).data, want = L[0].cap.match(/\w\w/g).map(h => parseInt(h, 16));
          if (want.some((v, i) => Math.abs(v - d[i]) > 2)) R.push('the map paints the building ' + [d[0], d[1], d[2]] + ', not its roof colour ' + want); }
        catch (e) { R.push('the map throws on a building: ' + e.message); }
        /* 3D */
        const has3d = typeof T3 !== 'undefined' && typeof draw3d === 'function' && !!window.THREE && (typeof CAMS === 'undefined' || CAMS.indexOf('3d') >= 0);
        if (has3d) { camSet('3d'); T3.yaw = 0; T3.turn = null; let ok = false; try { ok = draw3d(); } catch (e) { R.push(id + ' in 3d throws: ' + e.message); }
          if (!ok || T3.fail) R.push(id + ' with two buildings did not render in 3D');
          else {
            const bl = T3.group.children.filter(q => q.userData && q.userData.building);
            if (bl.length !== N) R.push(bl.length + ' building meshes stand in 3D for the ' + N + ' outline(s), and it is one each');
            const onTile = T3.group.children.filter(q => { const u = q.userData || {}; return u.x !== undefined && all.some(([x, y]) => u.x === x && u.y === y); });
            if (onTile.length) R.push(onTile.length + ' thing(s) stand in 3D on a building\'s own tiles, the first tagged ' + JSON.stringify(onTile[0].userData));
            bl.forEach(q => { if (T3.tintables.indexOf(q.userData.solid3 || q.material) < 0)   /* its own material, not the glass copy the cutaway may have put on it */
              R.push('building ' + q.userData.outline + '\'s material is not tinted by the time of day');
              const c = q.geometry.attributes.color.array, nr = q.geometry.attributes.normal.array, cap = new THREE.Color(tc(L[q.userData.outline].cap));
              let up = 0, right = 0; for (let i = 0; i < nr.length; i += 3) if (nr[i + 1] > 0.99) { up++; if (Math.abs(c[i] - cap.r) < 1e-3 && Math.abs(c[i + 1] - cap.g) < 1e-3 && Math.abs(c[i + 2] - cap.b) < 1e-3) right++; }
              if (!up || up !== right) R.push('building ' + q.userData.outline + ' has ' + up + ' roof corner(s), ' + right + ' in its roof colour'); });
            [[A, L[0].h]].concat(B ? [[B, L[1].h]] : []).forEach(([b, h]) => tilesOf(b).forEach(([x, y]) => { const t = t3TileTop(x, y); if (Math.abs(t - h) > 1e-9) R.push('t3TileTop at (' + x + ',' + y + ') says ' + t + ', and the building there is ' + h + ' tall'); }));
            const near = t3Near(hero[0], hero[1], 0).map(p => p.o), bA = bl.find(q => q.userData.outline === 0), bB = bl.find(q => q.userData.outline === 1);
            if (near.indexOf(bA) < 0) R.push('the building between the player and the camera does not get out of the way');
            if (bB && near.indexOf(bB) >= 0) R.push('a building that hides nobody goes to glass as well');
            draw3d();
            if (!(bA.userData.glass3 && bA.material === bA.userData.glass3)) R.push('the building that hides the player is not drawn see-through');
            if (bB && bB.userData.glass3 && bB.material === bB.userData.glass3) R.push('the building that hides nobody is drawn see-through');
            T3.cam.updateMatrixWorld(); const cx = A[0] + 1.25, cz = A[1] + 1, v = new THREE.Vector3(cx, L[0].h, cz).project(T3.cam), rc = T3.renderer.domElement.getBoundingClientRect();
            const hit = t3Pick(rc.left + (v.x + 1) / 2 * rc.width, rc.top + (1 - v.y) / 2 * rc.height);
            if (!hit || hit.object !== bA) R.push('a tap on the roof of the building found ' + (hit ? JSON.stringify(hit.object.userData) : 'nothing'));
            else if (hit.object.userData.x !== undefined || hit.object.userData.y !== undefined || hit.object.userData.g !== undefined) R.push('a tap on a building hands back a tile, ' + JSON.stringify(hit.object.userData));
            if (typeof kitTap === 'function') { try { kitTap(rc.left + (v.x + 1) / 2 * rc.width, rc.top + (1 - v.y) / 2 * rc.height); } catch (e) { R.push('a tap on a building throws: ' + e.message); } }
            if (T3.errors && T3.errors.length) R.push('the 3D camera noted: ' + String(T3.errors[0]).slice(0, 160));
          } }
        return { R, has3d };
      } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; dir = keep.dir; held = keep.held; moving = keep.moving; if (typeof T3 !== 'undefined' && T3) T3.yaw = keep.yaw; camSet(keep.cam); }
    }, [id, A, B, hero, plan.reach0]);
    r.R.forEach(m => P.push(m));
    if (err.length) P.push('the page with two buildings threw: ' + err[0].split('\n')[0]);
    await pp.close();
    if (!r.R.length && !err.length) said.push((B ? 'two buildings' : 'one building') + ' planted at ' + planted + ' stand in every camera' + (r.has3d ? ', 3D included,' : ' (this shell has no 3D)') + ' and cut nobody off' + (B ? '' : '; with no room for a second, a building that hides nobody was not asked'));
  }

  /* ---- 3½ · roofs, every kind, in the same two places, on two pages of their own ---- */
  if (!plan.declared && plan.at) {
    const { id, A, B, hero } = plan.at;
    const slant = [[A[0], A[1]], [A[0] + 2, A[1]], [A[0] + 2, A[1] + 2], [A[0] + 0.5, A[1] + 2]];
    const square = B ? [[B[0], B[1]], [B[0] + 2, B[1]], [B[0] + 2, B[1] + 2], [B[0], B[1] + 2]] : null;
    /* each building as declared, with what it must come to: the triangles its kind costs (2n walls, n-2 top, and the roof's:
       flat 6n, hip 4 on a square, gable 6, tower n), its top, and the height of a tile under it over the tile's middle
       (on these two-by-two rings every tile's middle is half a tile in from two sides, so a hip or a gable is half way up) */
    const ROUNDS = [
      [{ o: { pts: slant, wall: '#B5653A', cap: '#6B3A26', h: 2.4, roof: { kind: 'flat', wall: 0.3, c: '#D9C7A0' } }, tris: 8 + 2 + 24, top: 2.7, tile: 2.4 },
       { o: { pts: square, wall: '#5E7FA3', cap: '#2E4560', h: 1.6, roof: { kind: 'hip', rise: 1.2, c: '#8C2F1C' } }, tris: 8 + 4, top: 2.8, tile: 2.2 }],
      /* the tower stands on walls too low to hide anybody at any distance: only its slope can hide the player */
      [{ o: { pts: slant, wall: '#B5653A', cap: '#6B3A26', h: 0.5, roof: { kind: 'tower', rise: 2.4, c: '#4A5A7A' } }, tris: 8 + 4, top: 2.9, tile: 'between' },
       { o: { pts: square, wall: '#5E7FA3', cap: '#2E4560', h: 1.6, roof: { kind: 'gable', rise: 1, along: 'x', c: '#7A3B2A' } }, tris: 8 + 6, top: 2.6, tile: 2.1 }],
      /* roofs in sections (mq-v359): one section that says its ends on the slanted ring, and on the square two that cross, a
         gable along x over its top half and a gable along y over its left half, its bottom right tile left to the flat top: the
         four tiles' heights in the order tilesOf gives them, a ridge over each of the first three and h over the last */
      [{ o: { pts: slant, wall: '#B5653A', cap: '#6B3A26', h: 2.4, roof: { kind: 'sections', c: '#7A3B2A', sections: [{ pts: slant, kind: 'gable', rise: 1, ends: 1 }] } }, tris: 8 + 2 + 6, top: 3.4, tile: 'between' },
       { o: { pts: square, wall: '#5E7FA3', cap: '#2E4560', h: 1.6, roof: { kind: 'sections', c: '#8C2F1C', sections: square ? [
         { pts: [[B[0], B[1]], [B[0] + 2, B[1]], [B[0] + 2, B[1] + 1], [B[0], B[1] + 1]], kind: 'gable', rise: 0.6, along: 'x' },
         { pts: [[B[0], B[1]], [B[0] + 1, B[1]], [B[0] + 1, B[1] + 2], [B[0], B[1] + 2]], kind: 'gable', rise: 0.6, along: 'y' }] : [] } }, tris: 8 + 2 + 6 + 6, top: 2.2, tile: [2.2, 2.2, 2.2, 1.6] }],
    ].map(r => B ? r : r.slice(0, 1));
    const seen = [];
    for (const round of ROUNDS) {
      const decl = { [id]: round.map(w => w.o) };
      const pp = await browser.newPage({ viewport: { width: 480, height: 900 } });
      const err = []; pp.on('pageerror', e => err.push(e.message));
      await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
      await pp.addInitScript(d => { window.OUTLINES = d; }, decl);
      await pp.goto('file://' + file);
      await boot(pp);
      const kinds = round.map(w => w.o.roof.kind).join(' and ');
      const r = await pp.evaluate(([id, A, B, hero, want]) => {
        const R = [], w = WORLDS[id], L = OUTL[id] || [], N = want.length;
        if (OUTLBAD.length) R.push('the planted roofs were refused: ' + OUTLBAD[0].rule + ': ' + OUTLBAD[0].msg);
        if (L.length !== N) { R.push(L.length + ' of the ' + N + ' planted roofed buildings stand'); return { R }; }
        if (typeof olCap !== 'function' || typeof olRoofAt !== 'function') { R.push('the engine has no olCap and olRoofAt, so no camera can ask a roof anything'); return { R }; }
        want.forEach((wt, i) => { if (JSON.stringify(L[i].roof) !== JSON.stringify(wt.o.roof)) R.push('building ' + i + ' stands with the roof ' + JSON.stringify(L[i].roof) + ', and it was declared ' + JSON.stringify(wt.o.roof)); });
        if (R.length) return { R };   /* a roof that does not stand as declared is said here, and nothing below asks it anything more */
        enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
        const rd = document.getElementById('reader'); if (rd) rd.hidden = true;
        const keep = { world, px, py, fx, fy, cam: camMode, dir, held, moving, yaw: typeof T3 !== 'undefined' && T3 ? T3.yaw : 0 };
        const tilesOf = b => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => [b[0] + dx, b[1] + dy]);
        try {
          world = id; px = fx = hero[0]; py = fy = hero[1]; moving = false; held = null;
          const pix = (x, y) => { const T = ctx.getTransform(), p = T.transformPoint({ x: x * TS - camXg + 16, y: y * TS - camYg + 16 });
            if (p.x < 0 || p.y < 0 || p.x >= ctx.canvas.width || p.y >= ctx.canvas.height) throw new Error('the tile (' + x + ',' + y + ') is off the screen, so its colour cannot be read');
            const d = ctx.getImageData(Math.round(p.x), Math.round(p.y), 1, 1).data; return [d[0], d[1], d[2]]; };
          /* from above: does the colour at (x,y) follow `set`? (should: it must; should not: it must not) */
          const follows = (cam, what, set, x, y, should) => { camSet(cam);
            try { set('#00FF00'); draw(); const g = pix(x, y); set('#FF00FF'); draw(); const m = pix(x, y);
              const did = g[1] - m[1] > 100 && m[0] - g[0] > 100;
              if (did !== should) R.push('the ' + cam + ' camera ' + (should ? 'does not show' : 'shows') + ' ' + what + ' (green ' + g + ', magenta ' + m + ')'); }
            catch (e) { R.push(id + ' in ' + cam + ' throws: ' + e.message); } finally { set(null); } };
          const roofC = i => { const was = L[i].roof.c; return v => { L[i].roof.c = v === null ? was : v; }; };
          const capOf = i => { const was = L[i].cap; return v => { L[i].cap = v === null ? was : v; }; };
          want.forEach((wt, i) => { const b = i ? B : A, x = b[0] + 1, y = b[1] + 1, k = wt.o.roof.kind;
            px = fx = b[0] + 1; py = fy = b[1] - 1;   /* the camera over this building, the player on the floor north of it */
            if (k === 'flat') { follows('top', 'a flat roof\'s top in its low wall\'s colour, and its top is its cap', roofC(i), x, y, false); follows('top', 'a flat roof\'s top in its cap', capOf(i), x, y, true); }
            else { follows('top', 'a ' + k + ' roof in its own colour', roofC(i), x, y, true); follows('top', 'a ' + k + ' roof in its cap, though it gives a colour of its own', capOf(i), x, y, false); }
            const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g2 = cv.getContext('2d');
            const col = { ...BASECOL, ...(typeof MAPCOL !== 'undefined' ? MAPCOL : {}) };
            try { planTile(g2, w, x, y, 0, 0, 16, col); const d = g2.getImageData(8, 8, 1, 1).data, sh = (k === 'flat' ? wt.o.cap : wt.o.roof.c).match(/\w\w/g).map(h => parseInt(h, 16));
              if (sh.some((v, j) => Math.abs(v - d[j]) > 2)) R.push('the map paints the ' + k + ' roof ' + [d[0], d[1], d[2]] + ', and it is ' + sh); }
            catch (e) { R.push('the map throws on a ' + k + ' roof: ' + e.message); } });
          px = fx = hero[0]; py = fy = hero[1];
          ['front', 'iso'].forEach(c => { camSet(c); try { draw(); } catch (e) { R.push(id + ' with roofs in ' + c + ' throws: ' + e.message); } });
          const has3d = typeof T3 !== 'undefined' && typeof draw3d === 'function' && !!window.THREE && (typeof CAMS === 'undefined' || CAMS.indexOf('3d') >= 0);
          if (!has3d) return { R, has3d };
          camSet('3d'); T3.yaw = 0; T3.turn = null; let ok = false; try { ok = draw3d(); } catch (e) { R.push(id + ' with roofs in 3d throws: ' + e.message); }
          if (!ok || T3.fail) { R.push(id + ' with roofs did not render in 3D'); return { R, has3d }; }
          const bl = T3.group.children.filter(q => q.userData && q.userData.building);
          if (bl.length !== N) R.push(bl.length + ' building meshes stand in 3D for the ' + N + ' roofed outline(s), and it is one each, roof and all');
          want.forEach((wt, i) => { const q = bl.find(m => m.userData.outline === i), k = wt.o.roof.kind, h = wt.o.h; if (!q) return;
            const P = q.geometry.attributes.position, C = q.geometry.attributes.color.array, n = P.count / 3;
            if (n !== wt.tris) R.push('the ' + k + ' roof\'s building costs ' + n + ' triangles, and it is ' + wt.tris);
            let ymax = -Infinity; for (let j = 0; j < P.count; j++) ymax = Math.max(ymax, P.getY(j));
            if (Math.abs(ymax - wt.top) > 1e-5) R.push('the ' + k + ' roof\'s top stands at ' + ymax + ', and it is ' + wt.top);
            if (Math.abs(t3Top(q) - wt.top) > 1e-5) R.push('the ' + k + ' roof\'s building says it is ' + t3Top(q) + ' tall, and it is ' + wt.top);
            const rc = new THREE.Color(tc(wt.o.roof.c)); let inC = 0; for (let j = 0; j < C.length; j += 3) if (Math.abs(C[j] - rc.r) < 1e-3 && Math.abs(C[j + 1] - rc.g) < 1e-3 && Math.abs(C[j + 2] - rc.b) < 1e-3) inC++;
            if (!inC) R.push('nothing of the ' + k + ' roof is in its colour ' + wt.o.roof.c);
            if (T3.tintables.indexOf(q.userData.solid3 || q.material) < 0) R.push('the ' + k + ' roof\'s building is not tinted by the time of day');
            tilesOf(i ? B : A).forEach(([x, y], ti) => { const t = t3TileTop(x, y), wtt = Array.isArray(wt.tile) ? wt.tile[ti] : wt.tile;
              if (wtt === 'between' ? !(t > h + 1e-6 && t <= wt.top + 1e-9) : Math.abs(t - wtt) > 1e-9) R.push('t3TileTop at (' + x + ',' + y + ') under the ' + k + ' roof says ' + t + ', and it is ' + (wtt === 'between' ? 'above ' + h + ' and at most ' + wt.top : wtt)); }); });
          /* the cutaway asks the roof where the line crosses it */
          const near = t3Near(hero[0], hero[1], 0).map(p => p.o), bA = bl.find(q => q.userData.outline === 0), bB = bl.find(q => q.userData.outline === 1);
          if (want[0].o.roof.kind === 'tower') { let walls = false; for (let t = 0.5; t < T3CAMD; t += 0.25) if (t3Hides(want[0].o.h, t)) walls = true;
            if (walls) R.push('the tower\'s walls (' + want[0].o.h + ') could hide the player by themselves, so this plant no longer asks whether the roof counts'); }
          if (near.indexOf(bA) < 0) R.push('the building with a ' + want[0].o.roof.kind + ' roof between the player and the camera does not get out of the way');
          if (bB && near.indexOf(bB) >= 0) R.push('the building with a ' + want[1].o.roof.kind + ' roof that hides nobody goes to glass as well');
          draw3d();
          if (!(bA.userData.glass3 && bA.material === bA.userData.glass3)) R.push('the building with a ' + want[0].o.roof.kind + ' roof that hides the player is not drawn see-through');
          if (T3.errors && T3.errors.length) R.push('the 3D camera noted: ' + String(T3.errors[0]).slice(0, 160));
          return { R, has3d };
        } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; dir = keep.dir; held = keep.held; moving = keep.moving; if (typeof T3 !== 'undefined' && T3) T3.yaw = keep.yaw; camSet(keep.cam); }
      }, [id, A, B, hero, round]);
      r.R.forEach(m => P.push('roofs (' + kinds + '): ' + m));
      if (err.length) P.push('the page with ' + kinds + ' roofs threw: ' + err[0].split('\n')[0]);
      await pp.close();
      if (!r.R.length && !err.length) seen.push(kinds + (r.has3d ? '' : ' (no 3D in this shell)'));
    }
    if (seen.length === ROUNDS.length) said.push('roofs planted in the same places stand in every camera, ' + seen.join(', then ') + (B ? '' : ' (with room for one building only, the hip and the gable were NOT asked)'));
  }

  /* ---- 3¾ · fronts (mq-v330), in the same two places, on a page of their own: the entrance block on the slanted building's
     first side; on the square, a bay with an awning and lanterns and a fan on its south side and plain wall with urns on its
     north. Each stands as declared, in every camera; in 3D in its building's one mesh, every triangle its parts cost; the
     entrance block as tall as its lift; the building tinted by the time of day, and see-through, fronts and all, when it hides
     the player ---- */
  if (!plan.declared && plan.at) {
    const { id, A, B, hero } = plan.at;
    const slant = [[A[0], A[1]], [A[0] + 2, A[1]], [A[0] + 2, A[1] + 2], [A[0] + 0.5, A[1] + 2]];
    const square = B ? [[B[0], B[1]], [B[0] + 2, B[1]], [B[0] + 2, B[1] + 2], [B[0], B[1] + 2]] : null;
    const want = [{ o: { pts: slant, wall: '#D8B98A', cap: '#C9A877', h: 2.4, roof: { kind: 'flat', wall: 0.3 },
        fronts: [{ edge: 0, pieces: [{ kind: 'gate', w: 2, lift: 0.8, c: '#F2EDE4' }] }] }, walls: 8 + 2 + 24, top: 3.2 }]
      .concat(B ? [{ o: { pts: square, wall: '#7A7F45', cap: '#5E6236', h: 1.6, fronts: [{ edge: 2, trim: '#B5562F', pieces: [{ kind: 'bay', w: 1, awn: '#2F4F8A', lamp: true }, { kind: 'fan', w: 1 }] },
        { edge: 0, urns: true, pieces: [{ kind: 'wall', w: 2 }] }] }, walls: 8 + 2, top: null }] : []);
    const decl = { [id]: want.map(w => w.o) };
    const pp = await browser.newPage({ viewport: { width: 480, height: 900 } });
    const err = []; pp.on('pageerror', e => err.push(e.message));
    await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
    await pp.addInitScript(d => { window.OUTLINES = d; }, decl);
    await pp.goto('file://' + file);
    await boot(pp);
    const r = await pp.evaluate(([id, hero, want]) => {
      const R = [], L = OUTL[id] || [], N = want.length;
      if (OUTLBAD.length) R.push('the planted fronts were refused: ' + OUTLBAD[0].rule + ': ' + OUTLBAD[0].msg);
      if (L.length !== N) { R.push(L.length + ' of the ' + N + ' planted buildings with fronts stand'); return { R }; }
      want.forEach((wt, i) => { if (JSON.stringify(L[i].fronts) !== JSON.stringify(wt.o.fronts)) R.push('building ' + i + ' stands with the fronts ' + JSON.stringify(L[i].fronts) + ', and it was declared ' + JSON.stringify(wt.o.fronts)); });
      if (R.length) return { R };   /* a front that does not stand as declared is said here, and nothing below asks it anything more */
      if (typeof t3FrontParts !== 'function' || typeof t3BakeParts !== 'function') { R.push('the engine has no t3FrontParts and t3BakeParts, so no front can be built'); return { R }; }
      enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
      const rd = document.getElementById('reader'); if (rd) rd.hidden = true;
      const keep = { world, px, py, fx, fy, cam: camMode, dir, held, moving, yaw: typeof T3 !== 'undefined' && T3 ? T3.yaw : 0 };
      try {
        world = id; px = fx = hero[0]; py = fy = hero[1]; moving = false; held = null;
        ['top', 'front', 'iso'].forEach(c => { camSet(c); try { draw(); } catch (e) { R.push(id + ' with fronts in ' + c + ' throws: ' + e.message); } });
        const has3d = typeof T3 !== 'undefined' && typeof draw3d === 'function' && !!window.THREE && (typeof CAMS === 'undefined' || CAMS.indexOf('3d') >= 0);
        if (!has3d) return { R, has3d };
        camSet('3d'); T3.yaw = 0; T3.turn = null; let ok = false; try { ok = draw3d(); } catch (e) { R.push(id + ' with fronts in 3d throws: ' + e.message); }
        if (!ok || T3.fail) { R.push(id + ' with fronts did not render in 3D'); return { R, has3d }; }
        const bl = T3.group.children.filter(q => q.userData && q.userData.building);
        if (bl.length !== N) R.push(bl.length + ' building meshes stand in 3D for the ' + N + ' outline(s) with fronts, and it is one each, fronts and all');
        want.forEach((wt, i) => { const q = bl.find(m => m.userData.outline === i); if (!q) return;
          const n = q.geometry.attributes.position.count / 3, f = t3BakeParts(t3FrontParts(L[i]), tc, null).pos.length / 9;
          if (!f) R.push('building ' + i + '\'s fronts are built of nothing');
          if (n !== wt.walls + f) R.push('building ' + i + ' costs ' + n + ' triangles, and with its fronts it is ' + (wt.walls + f) + ' (' + wt.walls + ' its own, ' + f + ' its fronts\')');
          if (wt.top !== null) { let ymax = -Infinity; const P = q.geometry.attributes.position; for (let j = 0; j < P.count; j++) ymax = Math.max(ymax, P.getY(j));
            if (Math.abs(ymax - wt.top) > 1e-5) R.push('building ' + i + '\'s entrance block reaches ' + ymax + ', and with its lift it is ' + wt.top); }
          if (T3.tintables.indexOf(q.userData.solid3 || q.material) < 0) R.push('building ' + i + ' with fronts is not tinted by the time of day'); });
        const bA = bl.find(q => q.userData.outline === 0), near = t3Near(hero[0], hero[1], 0).map(p => p.o);
        if (bA && near.indexOf(bA) >= 0) { draw3d();
          if (!(bA.userData.glass3 && bA.material === bA.userData.glass3)) R.push('the building with fronts that hides the player is not drawn see-through');
          if (bA.children.length) R.push('the building with fronts that hides the player carries ' + bA.children.length + ' mesh(es) of its own, which its glass does not reach'); }
        if (T3.errors && T3.errors.length) R.push('the 3D camera noted: ' + String(T3.errors[0]).slice(0, 160));
        return { R, has3d, hid: !!(bA && near.indexOf(bA) >= 0) };
      } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; dir = keep.dir; held = keep.held; moving = keep.moving; if (typeof T3 !== 'undefined' && T3) T3.yaw = keep.yaw; camSet(keep.cam); }
    }, [id, hero, want]);
    r.R.forEach(m => P.push('fronts: ' + m));
    if (err.length) P.push('the page with fronts threw: ' + err[0].split('\n')[0]);
    await pp.close();
    if (!r.R.length && !err.length) said.push('fronts planted in the same places stand in every camera' + (r.has3d ? ', in 3D in their buildings\' one mesh, every triangle their parts cost' + (r.hid ? ', and see-through with the building that hides the player' : ' (no building hid the player, so the glass was NOT asked)') : ' (this shell has no 3D)') + (B ? '' : ' (with room for one building only, the bay and the fan were NOT asked)'));
  }

  /* ---- 4 · closed by default: a declaration with a fault stands nothing ---- */
  if (!plan.declared && plan.at) {
    const { id, A } = plan.at, sq = [[A[0], A[1]], [A[0] + 2, A[1]], [A[0] + 2, A[1] + 2], [A[0], A[1] + 2]];
    const pp = await browser.newPage({ viewport: { width: 480, height: 900 } });
    const err = []; pp.on('pageerror', e => err.push(e.message));
    await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
    await pp.addInitScript(d => { window.OUTLINES = d; }, { [id]: [{ pts: sq, wall: '#B5653A', cap: '#6B3A26', h: 2 }, { pts: sq.slice().reverse(), wall: '#B5653A', cap: '#6B3A26', h: 2 }] });
    await pp.goto('file://' + file);
    await boot(pp);
    const c = await pp.evaluate(() => ({ stood: Object.keys(OUTL).length, solid: SOLID.has(OUTLINEG), rows: Object.keys(WORLDS).filter(k => WORLDS[k].rows.some(r => r.indexOf(OUTLINEG) >= 0)),
      said: mqLog.filter(e => e.kind === 'outline' && e.crit).map(e => e.msg) }));
    if (c.stood || c.solid || c.rows.length) P.push('two outlines that overlap still stood (' + c.stood + ' world(s), the letter ' + (c.solid ? '' : 'not ') + 'solid, laid in ' + (c.rows.join(', ') || 'no world') + ')');
    if (!c.said.some(m => /^overlap: /.test(m))) P.push('two outlines that overlap were refused without a word at boot: the log says ' + JSON.stringify(c.said));
    if (err.length) P.push('the page with two overlapping outlines threw: ' + err[0].split('\n')[0]);
    await pp.close();
  }
  if (!P.length) console.log('  COUNT-ONLY: outlines: ' + said.join('; ') + '; ' + reds.cases.length + ' plants each named their rule (' + rulesSeen.join(', ') + ')' + (plan.at && !plan.declared ? '; a declaration that overlaps stood nothing and said so' : ''));
  return P;
};

/* ═══ 5 · IN PLAIN NODE, NO BROWSER (mq-v329, roofs) ═══
   Run:  node test/lib/outlines.js                     this tree, its building with no roof held to origin/main's
         node test/lib/outlines.js --base <ref>        … to another commit's (CI hands the pull request's base)
         node test/lib/outlines.js --engine <dir>      the engine in <dir> (its engine/engine.js and engine/engine3d.js) in
                                                       place of this tree's: how a check is shown red on an engine without
                                                       roofs, or with a fault planted in a copy
   The outline code is CUT from the engine's own two files, never copied here: engine.js from `const OUTLINEG=` to the line
   that opens outlinePlaces, with the four colour helpers a wall's foot is shaded with; engine3d.js from the comment over
   t3Outlines to `function t3Build(`. Each is run in a vm on this tree's vendor/three.min.js (both engines on the same one: a
   change of library is test/prims.js's to see), with a fixed one-to-one colour theme (parts.js, THEME_TC), so a mesh that
   drops the theme changes colour. What it does NOT read: where a building stands in a world, the cameras, the cutaway's list,
   a tap: those are the browser part's (1 to 4, through test/engine.smoke.js). */
function nodeCheck(argv) {
  const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
  const parts = require('./parts.js');
  const arg = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  const ROOT = parts.ROOT, base = arg('--base') || 'origin/main', engDir = arg('--engine');
  const F = [], said = [];
  const treeRead = f => fs.readFileSync(path.join(engDir ? path.resolve(engDir) : ROOT, f), 'utf8');
  const baseRead = f => execFileSync('git', ['-C', ROOT, 'show', base + ':' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
  const cut = (src, from, to, label) => { const a = src.indexOf(from), b = a < 0 ? -1 : src.indexOf(to, a);
    if (a < 0 || b < 0) throw new Error(label + ' has no ' + JSON.stringify(from) + ' … ' + JSON.stringify(to) + ', so its outline code cannot be cut out of it');
    return src.slice(a, b); };
  const line = (src, start, label) => { const l = src.split('\n').find(x => x.startsWith(start)); if (!l) throw new Error(label + ' has no line starting ' + JSON.stringify(start)); return l; };
  const three = parts.threeText(), ctx = vm.createContext({ console });
  vm.runInContext(three, ctx, { filename: 'vendor/three.min.js' });
  const load = (read, label) => {
    const e = read('engine/engine.js'), e3 = read('engine/engine3d.js');
    const helpers = ['const hex2rgb=', 'const rgb2hex=', 'const mixHex=', 'const shadeHex='].map(s => line(e, s, label + "'s engine.js")).join('\n');
    const ol = cut(e, 'const OUTLINEG=', '/* the tiles the game stands a person on', label + "'s engine.js");
    const t3 = cut(e3, '/* THE BUILDINGS FROM OUTLINES (engine.js', '\nfunction t3Build(', label + "'s engine3d.js");
    const names = ['outlineFaults', 't3Outlines', 'olRoofAt', 'olTopAt', 'olCap', 'olRise', 'olMid', 'outlineIn', 't3FrontParts', 'OLFRONT', 'FRONTDISPLAY', 'T3DISPLAY', 't3BakeParts', 'T3FRONT', 't3Eave', 't3BandY', 'shadeHex', 'T3F', 'T3CREST', 'SHOPFRONT', 'T3SHOP', 'T3ABC'];
    /* the shape builder too (its sentinels, parts.cutBuilder), for a front is baked by its bake; an engine whose outlines read
       nothing of it builds every building exactly as it would without it */
    const sb = parts.cutBuilder(e3, label + "'s engine3d.js").code;
    const code = '(function(tc,T3){const tintCol=null,tintDark=false,SOONWORDS=null;let world="t";const OUTL={};const t3Note=()=>{};\n' + helpers + '\n' + sb + '\n' + ol + '\n' + t3 + '\n;return {OUTL,' +
      names.map(n => n + ':typeof ' + n + '!=="undefined"?' + n + ':undefined').join(',') + '};})';
    const T3 = { tintables: [] };
    return Object.assign(vm.runInContext(code, ctx, { filename: label + ' (outlines)' })(parts.THEME_TC, T3), { T3, label });
  };
  const build = (E, outline) => { E.OUTL.t = [outline]; const g = new ctx.THREE.Group(); E.t3Outlines(g); return g.children; };
  let T, B = null;
  try { T = load(treeRead, engDir ? 'the engine in ' + engDir : 'this tree'); }
  catch (e) { console.log('FAIL: ' + e.message); return 1; }
  try { B = load(baseRead, base); }
  catch (e) { F.push('today\'s engine (' + base + ') could not be read, so a building with no roof was not held to it: ' + String(e.message).split('\n')[0]); }

  /* ---- the rules, each on its plant, and every good roof names nothing ---- */
  if (typeof T.outlineFaults !== 'function') F.push(T.label + ' has no outlineFaults');
  else {
    REDS.forEach(([rule, why, decl, defs, words]) => { const got = T.outlineFaults(decl, defs || DEFS, PLACES);
      if (!got.some(f => f.rule === rule && (!words || f.msg.indexOf(words) >= 0)))
        F.push('the rule "' + rule + '" did not go red on its plant (' + why + (words ? ', saying ' + JSON.stringify(words) : '') + '): it named ' + (got.map(f => f.rule + ' (' + f.msg + ')').join(', ') || 'nothing')); });
    [['the good outline', OK]].concat(GOODS).forEach(([why, g, W]) => T.outlineFaults({ t: [g] }, W || DEFS, W ? [] : PLACES).forEach(f => F.push(why + ' is refused: ' + f.rule + ': ' + f.msg)));
    said.push(REDS.length + ' plants each named their rule, ' + REDS.filter(r => r[0] === 'roof').length + ' of them a roof\'s and ' + REDS.filter(r => r[0] === 'front').length + ' a front\'s, and ' + (GOODS.length + 1) + ' good outlines named nothing');
  }

  /* ---- a building with no roof is today's, byte for byte ---- */
  const PLAIN = [
    ['the slanted one the browser part plants', [[3, 1], [5, 1], [5, 3], [3.5, 3]], 2.4],
    ['a square, written one way', [[1, 1], [3, 1], [3, 3], [1, 3]], 1.6],
    ['the same square, written the other way', [[1, 3], [3, 3], [3, 1], [1, 1]], 1.6],
    ['an L', ELL, 0.5],
    ['a triangle', [[0, 0], [4, 0], [1.5, 2.5]], 3],
    ['a ring with a slope of one in two', [[0, 0], [3, 0], [4, 2], [2, 3], [0, 2.5]], 1.1],
  ];
  if (B) { let same = 0;
    PLAIN.forEach(([why, pts, h]) => {
      const mk = () => ({ pts: pts.map(p => p.slice()), wall: '#B5653A', cap: '#6B3A26', h, tiles: [] });
      const a = build(B, mk()), b = build(T, mk());
      if (a.length !== 1 || b.length !== 1) { F.push(why + ': today stands ' + a.length + ' mesh(es) and this engine ' + b.length + ', and it is one'); return; }
      const pa = parts.partsOf(a[0], B.T3), pb = parts.partsOf(b[0], T.T3), diff = [];
      ['position', 'normal', 'color'].forEach(k => { if (!pa.main[k] || !pb.main[k] || !pa.main[k].equals(pb.main[k])) diff.push('its ' + k + ' bytes (' + (pa.main[k] ? pa.main[k].length : 0) + ' today, ' + (pb.main[k] ? pb.main[k].length : 0) + ' now)'); });
      [['top', 'how tall it says it is'], ['tag', 'its tag'], ['object', 'how it stands']].forEach(([k, w]) => { if (JSON.stringify(pa[k]) !== JSON.stringify(pb[k])) diff.push(w + ' (' + JSON.stringify(pa[k]) + ' today, ' + JSON.stringify(pb[k]) + ' now)'); });
      if (JSON.stringify(pa.material) !== JSON.stringify(pb.material)) diff.push('what it is drawn with');
      if (diff.length) F.push('a building with no roof (' + why + ') is not built as ' + base + ' builds it: ' + diff.join('; ')); else same++; });
    if (same === PLAIN.length) said.push('a building with no roof is built byte for byte as ' + base + ' builds it, in ' + same + ' rings');
  }

  /* ---- each kind of roof ---- */
  const tc3 = hex => new ctx.THREE.Color(parts.THEME_TC(hex));
  const near = (u, v) => Math.abs(u - v) < 1e-5;
  const isCol = (c, i, col) => near(c[i], col.r) && near(c[i + 1], col.g) && near(c[i + 2], col.b);
  const R3 = [3, 1, 6, 3];   /* a rectangle three across and two deep */
  const rect = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  /* [what, corners, h, roof, the triangles it costs (2n walls, n-2 top, and the roof's), its top, the roof's colour] */
  const KINDS = [
    ['a flat roof on a rectangle', rect(R3), 2, { kind: 'flat', wall: 0.3 }, 8 + 2 + 24, 2.3, '#B5653A'],
    ['a flat roof on an L, its own colour', ELL, 1.5, { kind: 'flat', wall: 0.6, c: '#D9C7A0' }, 12 + 4 + 36, 2.1, '#D9C7A0'],
    ['a hip on a rectangle', rect(R3), 2, { kind: 'hip', rise: 1.2, c: '#8C2F1C' }, 8 + 6, 3.2, '#8C2F1C'],
    ['a hip on a rectangle deeper than wide', rect([1, 0, 3, 3]), 2, { kind: 'hip', rise: 1 }, 8 + 6, 3, '#6B3A26'],
    ['a hip on a square, to a point', rect([1, 1, 3, 3]), 1.6, { kind: 'hip', rise: 1.2 }, 8 + 4, 2.8, '#6B3A26'],
    ['a gable along x', rect(R3), 2, { kind: 'gable', rise: 1, along: 'x', c: '#7A3B2A' }, 8 + 6, 3, '#7A3B2A'],
    ['a gable along y', rect(R3), 2, { kind: 'gable', rise: 3, along: 'y' }, 8 + 6, 5, '#6B3A26'],
    ['a gable along x, one across and two deep', rect([2, 0, 3, 2]), 1, { kind: 'gable', rise: 0.8, along: 'x' }, 8 + 6, 1.8, '#6B3A26'],
    ['a tower on the slanted ring', [[3, 1], [5, 1], [5, 3], [3.5, 3]], 0.5, { kind: 'tower', rise: 2.4, c: '#4A5A7A' }, 8 + 4, 2.9, '#4A5A7A'],
    /* a gable that says its ends (mq-v358): on a ring with two sides alongside each other, its ends on the slanted one and its
       way across, then on the two that run alongside; and on four corners no two sides of which run alongside */
    ['a gable on the slanted ring, its ends on its sides 1 and 3', [[3, 1], [5, 1], [5, 3], [3.5, 3]], 1, { kind: 'gable', rise: 1.2, ends: 1, c: '#7A3B2A' }, 8 + 6, 2.2, '#7A3B2A'],
    ['a gable on the slanted ring, its ends on its sides 0 and 2', [[3, 1], [5, 1], [5, 3], [3.5, 3]], 2, { kind: 'gable', rise: 1, ends: 0 }, 8 + 6, 3, '#6B3A26'],
    ['a gable on four corners with no two sides alongside', [[1, 0], [4, 0.5], [3.5, 3], [0.5, 2]], 1.5, { kind: 'gable', rise: 0.8, ends: 2 }, 8 + 6, 2.3, '#6B3A26'],
    ['a tower on six corners', [[1, 0], [3, 0], [4, 1.5], [3, 3], [1, 3], [0, 1.5]], 2, { kind: 'tower', rise: 6 }, 12 + 6, 8, '#6B3A26'],
  ];
  if (typeof T.olRoofAt !== 'function' || typeof T.olTopAt !== 'function' || typeof T.olCap !== 'function' || typeof T.olRise !== 'function')
    F.push(T.label + ' has no olRoofAt, olTopAt, olCap and olRise, so nothing can ask how high a roof stands or what colour its top shows');
  KINDS.forEach(([why, pts, h, roof, tris, top, rc]) => {
    const ol = { pts, wall: '#B5653A', cap: '#6B3A26', h, roof, tiles: [] };
    const bad = typeof T.outlineFaults === 'function' ? T.outlineFaults({ t: [{ pts, wall: ol.wall, cap: ol.cap, h, roof }] }, { t: Array(4).fill('.'.repeat(8)) }, []) : [];
    if (bad.length) { F.push(why + ' is refused: ' + bad[0].rule + ': ' + bad[0].msg); return; }
    let ms; try { ms = build(T, ol); } catch (e) { F.push(why + ' throws as it is built: ' + e.message); return; }
    if (ms.length !== 1) { F.push(why + ' stands ' + ms.length + ' meshes, and it is one, roof and all'); return; }
    const m = ms[0], g = m.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, n = P.length / 9;
    if (n !== tris) F.push(why + ' costs ' + n + ' triangles, and it is ' + tris);
    let ymax = -Infinity; for (let i = 1; i < P.length; i += 3) ymax = Math.max(ymax, P[i]);
    if (!near(ymax, top)) F.push(why + ': its top is at ' + ymax + ', and it is ' + top);
    if (!near(m.t3Top, top)) F.push(why + ' says it is ' + m.t3Top + ' tall, and its top is at ' + top);
    const want = tc3(rc), wall = tc3('#B5653A'), cap = tc3('#6B3A26');
    let roofCorners = 0, inCol = 0, down = 0, wound = 0, unit = 0, outside = 0, endWalls = 0;
    for (let t = 0; t < n; t++) { const i = t * 9, v = k => [P[i + 3 * k], P[i + 3 * k + 1], P[i + 3 * k + 2]];
      const [a, b, c] = [v(0), v(1), v(2)], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], nv = [N[i], N[i + 1], N[i + 2]];
      if (cr[0] * nv[0] + cr[1] * nv[1] + cr[2] * nv[2] <= 0) wound++;
      for (let k = 0; k < 3; k++) { const j = i + 3 * k; if (!near(Math.hypot(N[j], N[j + 1], N[j + 2]), 1)) unit++;
        if (!T.outlineIn(pts, P[j], P[j + 2]) && !pts.some((p, q) => { const r = pts[(q + 1) % pts.length], d = Math.hypot(r[0] - p[0], r[1] - p[1]);
          return Math.abs((r[0] - p[0]) * (P[j + 2] - p[1]) - (r[1] - p[1]) * (P[j] - p[0])) / d < 1e-4; })) outside++; }
      const above = [a, b, c].every(p => p[1] > h - 1e-6) && [a, b, c].some(p => p[1] > h + 1e-6);
      if (!above) continue;
      if (Math.abs(nv[1]) < 1e-6 && roof.kind === 'gable' && [0, 1, 2].every(k => isCol(C, i + 3 * k, wall))) { endWalls++; continue; }
      roofCorners += 3; for (let k = 0; k < 3; k++) if (isCol(C, i + 3 * k, want)) inCol++;
      if (nv[1] < -1e-6) down++; }
    if (wound) F.push(why + ': ' + wound + ' triangle(s) are wound away from the way they face, so the camera sees through them');
    if (unit) F.push(why + ': ' + unit + ' corner(s) carry a normal that is not one long, so the light on them is wrong');
    if (outside) F.push(why + ': ' + outside + ' corner(s) stand outside its outline');
    if (!roofCorners) F.push(why + ' has nothing above its walls');
    else if (inCol !== roofCorners) F.push(why + ': ' + inCol + ' of the ' + roofCorners + ' corners above its walls are in its roof colour ' + rc);
    if (down) F.push(why + ': ' + down + ' face(s) above its walls look down');
    if (roof.kind === 'gable' && endWalls !== 2) F.push(why + ' has ' + endWalls + ' end wall(s) in the wall colour, and a gable has two');
    /* a gable that says its ends stands one end wall on each of the two sides it names, and none on the other two: each end
       wall's three corners on its side's line and within its ends, from h to its peak over the side's middle */
    if (roof.kind === 'gable' && roof.ends !== undefined) {
      const onSide = (s, x, z) => { const a = pts[s % 4], b = pts[(s + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (L * L);
        return Math.abs((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / L < 1e-6 && t > -1e-6 && t < 1 + 1e-6; };
      const got = [0, 1, 2, 3].map(() => 0);
      for (let t = 0; t < n; t++) { const i = t * 9; if (Math.abs(N[i + 1]) > 1e-6 || ![0, 1, 2].every(k => isCol(C, i + 3 * k, wall))) continue;
        if (![0, 1, 2].some(k => P[i + 3 * k + 1] > h + 1e-6)) continue;
        [0, 1, 2, 3].forEach(s => { if ([0, 1, 2].every(k => onSide(s, P[i + 3 * k], P[i + 3 * k + 2]))) got[s]++; }); }
      const e = roof.ends, want = [0, 1, 2, 3].map(s => s === e || s === (e + 2) % 4 ? 1 : 0);
      if (JSON.stringify(got) !== JSON.stringify(want)) F.push(why + ' stands its end walls on its sides ' + JSON.stringify(got) + ' (how many on side 0, 1, 2, 3), and it says its ends are side ' + e + ' and the side across, so ' + JSON.stringify(want));
      /* and its peaks: over each end side's middle, at the top */
      [e, (e + 2) % 4].forEach(s => { const a = pts[s], b = pts[(s + 1) % 4], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let hit = false;
        for (let j = 0; j < P.length; j += 3) if (near(P[j], mx) && near(P[j + 1], top) && near(P[j + 2], mz)) { hit = true; break; }
        if (!hit) F.push(why + ': nothing of it stands at its top over the middle of side ' + s + ', its end, where its peak is'); });
      /* and each slope, from its eave to the ridge, folded so it creases upward and never into a hollow: over every point of a
         quarter-tile grid, the height asked is the higher of the slope's two ways of folding, worked out here from its corners */
      const at3 = (T3, x, z) => { let best = null; T3.forEach(([a, b, c]) => { const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-12) return;
        const l0 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, l1 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, l2 = 1 - l0 - l1;
        if (l0 < -1e-9 || l1 < -1e-9 || l2 < -1e-9) return; const v = l0 * a[1] + l1 * b[1] + l2 * c[1]; if (best === null || v > best) best = v; }); return best; };
      const mid = s => [(pts[s % 4][0] + pts[(s + 1) % 4][0]) / 2, (pts[s % 4][1] + pts[(s + 1) % 4][1]) / 2], M1 = mid(e), M2 = mid(e + 2);
      const lo = p => [p[0], h, p[1]], hi = p => [p[0], top, p[1]];
      let hollow = null, held = 0;
      [[pts[(e + 1) % 4], pts[(e + 2) % 4], M2, M1], [pts[(e + 3) % 4], pts[e], M1, M2]].forEach(([a, b, B, A]) => {
        const one = [[lo(a), lo(b), hi(B)], [lo(a), hi(B), hi(A)]], two = [[lo(a), lo(b), hi(A)], [lo(b), hi(B), hi(A)]];
        const xs = [a[0], b[0], A[0], B[0]], zs = [a[1], b[1], A[1], B[1]];
        for (let x = Math.min(...xs) + 0.125; x < Math.max(...xs); x += 0.25) for (let z = Math.min(...zs) + 0.125; z < Math.max(...zs); z += 0.25) {
          const u = at3(one, x, z), v = at3(two, x, z); if (u === null && v === null) continue;
          const want = Math.max(u === null ? -Infinity : u, v === null ? -Infinity : v), got = T.olRoofAt(ol, x, z); held++;
          if (!(Math.abs(got - want) < 1e-6)) hollow = hollow || [x, z, got, want]; } });
      if (!held) F.push(why + ': no point of a grid lay over either slope, so how each folds was never asked');
      if (hollow) F.push(why + ': over (' + hollow[0] + ',' + hollow[1] + ') its slope is asked ' + hollow[2] + ', and folded to crease upward it is ' + hollow[3]);
    }
    /* the top at h: a flat roof keeps it in the cap colour; a sloped roof has none */
    let deck = 0; for (let t = 0; t < n; t++) { const i = t * 9; if ([0, 1, 2].every(k => near(P[i + 3 * k + 1], h)) && N[i + 1] > 0.99 && isCol(C, i, cap)) deck++; }
    if (roof.kind === 'flat' && deck !== pts.length - 2) F.push(why + ' keeps ' + deck + ' triangle(s) of its top at h in the cap colour, and it is ' + (pts.length - 2));
    if (roof.kind !== 'flat' && deck) F.push(why + ' keeps ' + deck + ' triangle(s) of a top at h under its slopes');
    /* a flat roof's low wall stands along every side, outside face on the side itself, from h to the top */
    if (roof.kind === 'flat') {
      pts.forEach((p, q) => { const r = pts[(q + 1) % pts.length]; let got = 0;
        [[p, h], [r, h], [p, top], [r, top]].forEach(([s, y]) => { for (let j = 0; j < P.length; j += 3) if (near(P[j], s[0]) && near(P[j + 1], y) && near(P[j + 2], s[1]) && Math.abs(N[j + 1]) < 1e-6 &&
          Math.abs((r[0] - p[0]) * N[j] + (r[1] - p[1]) * N[j + 2]) < 1e-6) { got++; break; } });
        if (got !== 4) F.push(why + ': the side from (' + p + ') to (' + r + ') has no low wall standing on it from ' + h + ' to ' + top); });
      let inner = 0; for (let j = 0; j < P.length; j += 3) if (near(P[j + 1], top) && Math.abs(N[j + 1]) < 1e-6 && T.outlineIn(pts, P[j], P[j + 2], true)) inner++;
      if (inner !== 3 * pts.length) F.push(why + ': its low wall has ' + inner + ' corner(s) of an inside face at its top, and it is ' + (3 * pts.length) + ', three a side (two triangles), so from inside it is not a wall all round'); }
    /* and the height asked of it (olRoofAt, olTopAt) is the height the mesh draws, over every point of a quarter-tile grid inside it */
    if (typeof T.olRoofAt === 'function') {
      const [x0, y0, x1, y1] = [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
      let asked = 0, off = null;
      for (let x = x0 + 0.125; x < x1; x += 0.25) for (let z = y0 + 0.125; z < y1; z += 0.25) { if (!T.outlineIn(pts, x, z, true)) continue;
        let hy = -Infinity;   /* the highest face over the point, its height there */
        for (let t = 0; t < n; t++) { const i = t * 9; if (Math.abs(N[i + 1]) < 1e-6) continue;
          const ax = P[i], az = P[i + 2], bx = P[i + 3], bz = P[i + 5], cx = P[i + 6], cz = P[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
          if (Math.abs(d) < 1e-12) continue;
          const l0 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, l1 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, l2 = 1 - l0 - l1;
          if (l0 < -1e-9 || l1 < -1e-9 || l2 < -1e-9) continue;
          hy = Math.max(hy, l0 * P[i + 1] + l1 * P[i + 4] + l2 * P[i + 7]); }
        const want = roof.kind === 'flat' ? h : T.olRoofAt(ol, x, z); asked++;
        if (!(Math.abs(hy - want) < 1e-4) && !(roof.kind === 'flat' && near(hy, top))) { off = off || [x, z, hy, want]; } }
      if (!asked) F.push(why + ': no point of the grid is inside it, so its height was never asked');
      if (off) F.push(why + ': over (' + off[0] + ',' + off[1] + ') the mesh is ' + off[2] + ' high and olRoofAt says ' + off[3]);
      /* asked where it is tallest: the middle of the ring, where every other roof's ridge or point stands; for a gable that says
         its ends (mq-v358), the middle of its ridge, which is the four corners' average and not always the middle of its area */
      if (typeof T.olTopAt === 'function') { const c = roof.kind === 'gable' && roof.ends !== undefined ? [pts.reduce((s, p) => s + p[0], 0) / 4, pts.reduce((s, p) => s + p[1], 0) / 4] : T.olMid(pts), tp = T.olTopAt(ol, c[0], c[1]);
        if (!near(tp, top)) F.push(why + ': the cutaway asks ' + tp + ' of its middle, and its top there is ' + top); }
      if (!near(T.olRoofAt(ol, pts[0][0], pts[0][1]), h)) F.push(why + ': at its corner its roof is ' + T.olRoofAt(ol, pts[0][0], pts[0][1]) + ' high, and it is ' + h);
      /* and just off the ring, a tenth of a tile out from the middle of each side, a roof answers the eave's height, h: every
         side of a hip, a tower and a gable that says its ends (mq-v358), and the two long sides of a gable along an axis, whose
         ridge runs on past its end walls in what it is asked (as it has since mq-v329; nothing asks a roof off its own ring) */
      pts.forEach((p, q) => { if (roof.kind === 'gable' && roof.ends === undefined && (roof.along === 'x' ? p[1] === pts[(q + 1) % pts.length][1] : p[0] === pts[(q + 1) % pts.length][0]) === false) return;
        const r = pts[(q + 1) % pts.length], L = Math.hypot(r[0] - p[0], r[1] - p[1]); let nx = (r[1] - p[1]) / L, nz = -(r[0] - p[0]) / L;
        const mx = (p[0] + r[0]) / 2, mz = (p[1] + r[1]) / 2; if (T.outlineIn(pts, mx + nx * 0.1, mz + nz * 0.1)) { nx = -nx; nz = -nz; }
        const off = T.olRoofAt(ol, mx + nx * 0.1, mz + nz * 0.1); if (!near(off, h)) F.push(why + ': a tenth of a tile off its side ' + q + ' its roof is asked ' + off + ', and off the ring it is the eave\'s height, ' + h); });
      const capShown = roof.kind !== 'flat' && roof.c ? roof.c : '#6B3A26';
      if (T.olCap(ol) !== capShown) F.push(why + ': the flat cameras show its top in ' + T.olCap(ol) + ', and it is ' + capShown);
    }
  });
  /* ---- a flat roof's ledge (mq-v357): in place of the low wall, a slab round the whole edge, its top at h, sticking out `out`
     beyond every side and `thick` deep, in the roof's colour: six triangles a side (top, underside, outer face), nothing above h */
  const OCT = [[2, 0], [4, 0], [5.5, 1.5], [5.5, 3.5], [4, 5], [2, 5], [0.5, 3.5], [0.5, 1.5]];   /* a round building, eight-sided */
  const LEDGES = [
    ['a ledge on a rectangle', rect(R3), 2, { kind: 'flat', ledge: { out: 0.25, thick: 0.3 } }, '#B5653A'],
    ['a ledge on an L, its own colour', ELL, 1.5, { kind: 'flat', ledge: { out: 0.6, thick: 0.1 }, c: '#D9C7A0' }, '#D9C7A0'],
    ['a ledge on an eight-sided round building, about 7 metres tall', OCT, 3.9, { kind: 'flat', ledge: { out: 0.25, thick: 0.31 } }, '#B5653A'],
  ];
  LEDGES.forEach(([why, pts, h, roof, rc]) => {
    const ol = { pts, wall: '#B5653A', cap: '#6B3A26', h, roof, tiles: [] }, n0 = pts.length, { out, thick } = roof.ledge;
    const bad = typeof T.outlineFaults === 'function' ? T.outlineFaults({ t: [{ pts, wall: ol.wall, cap: ol.cap, h, roof }] }, { t: Array(6).fill('.'.repeat(8)) }, []) : [];
    if (bad.length) { F.push(why + ' is refused: ' + bad[0].rule + ': ' + bad[0].msg); return; }
    let ms; try { ms = build(T, ol); } catch (e) { F.push(why + ' throws as it is built: ' + e.message); return; }
    if (ms.length !== 1) { F.push(why + ' stands ' + ms.length + ' meshes, and it is one, roof and all'); return; }
    const m = ms[0], g = m.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, n = P.length / 9;
    const tris = 2 * n0 + (n0 - 2) + 6 * n0;
    if (n !== tris) F.push(why + ' costs ' + n + ' triangles, and it is ' + tris + ' (its walls, its top, and six a side for its ledge)');
    let ymax = -Infinity, ymin = Infinity; for (let i = 1; i < P.length; i += 3) { ymax = Math.max(ymax, P[i]); }
    if (!near(ymax, h)) F.push(why + ': its top is at ' + ymax + ', and a ledge stands nothing above the roof, so it is ' + h);
    if (!near(m.t3Top, h)) F.push(why + ' says it is ' + m.t3Top + ' tall, and its top is at ' + h);
    const c = T.olMid(pts);
    if (T.olRise(ol) !== 0) F.push(why + ': olRise says ' + T.olRise(ol) + ', and a ledge rises nothing above the roof');
    if (!near(T.olTopAt(ol, c[0], c[1]), h)) F.push(why + ': the cutaway asks ' + T.olTopAt(ol, c[0], c[1]) + ' of its middle, and its top there is ' + h);
    if (T.olCap(ol) !== '#6B3A26') F.push(why + ': the flat cameras show its top in ' + T.olCap(ol) + ', and a flat roof\'s top is its cap');
    const want = tc3(rc), cap = tc3('#6B3A26');
    /* each side's outward normal, read from the ring as the engine reads it */
    const NS = pts.map((p, j) => { const q = pts[(j + 1) % n0], dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); let nx = dz / len, nz = -dx / len;
      if (T.outlineIn(pts, (p[0] + q[0]) / 2 + nx * 0.01, (p[1] + q[1]) / 2 + nz * 0.01, true)) { nx = -nx; nz = -nz; } return [nx, nz]; });
    const dist = (j, x, z) => (x - pts[j][0]) * NS[j][0] + (z - pts[j][1]) * NS[j][1];   /* how far out from side j's line */
    let wound = 0, unit = 0, deck = 0, band = 0, under = 0, notCol = 0, below = 0; const faces = pts.map(() => 0);
    for (let t = 0; t < n; t++) { const i = t * 9, v = k => [P[i + 3 * k], P[i + 3 * k + 1], P[i + 3 * k + 2]];
      const [a, b, cc] = [v(0), v(1), v(2)], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]];
      const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], nv = [N[i], N[i + 1], N[i + 2]];
      if (cr[0] * nv[0] + cr[1] * nv[1] + cr[2] * nv[2] <= 0) wound++;
      for (let k = 0; k < 3; k++) { const j = i + 3 * k; if (!near(Math.hypot(N[j], N[j + 1], N[j + 2]), 1)) unit++; }
      const ys = [a[1], b[1], cc[1]], inLedge = [0, 1, 2].every(k => isCol(C, i + 3 * k, want));
      if (ys.every(y => near(y, h)) && nv[1] > 0.99 && [0, 1, 2].every(k => isCol(C, i + 3 * k, cap))) { deck++; continue; }
      if (ys.every(y => near(y, h)) && nv[1] > 0.99) { band++; if (!inLedge) notCol++; continue; }
      if (ys.every(y => near(y, h - thick)) && nv[1] < -0.99) { under++; if (!inLedge) notCol++; continue; }
      if (Math.abs(nv[1]) < 1e-6 && ys.every(y => y > h - thick - 1e-6)) {   /* a face standing up, in the ledge's depth: whose? */
        const j = NS.findIndex((s, q) => near(s[0], nv[0]) && near(s[1], nv[2]) && [a, b, cc].every(p => near(dist(q, p[0], p[2]), out)));
        if (j >= 0) { faces[j]++; if (!inLedge) notCol++; continue; } }
      if (ys.some(y => y > h - thick + 1e-6 && y < h - 1e-6) && !(Math.abs(nv[1]) < 1e-6 && [a, b, cc].every(p => pts.some((s, q) => near(dist(q, p[0], p[2]), 0))))) below++; }
    if (wound) F.push(why + ': ' + wound + ' triangle(s) are wound away from the way they face, so the camera sees through them');
    if (unit) F.push(why + ': ' + unit + ' corner(s) carry a normal that is not one long, so the light on them is wrong');
    if (deck !== n0 - 2) F.push(why + ' keeps ' + deck + ' triangle(s) of its top at h in the cap colour, and it is ' + (n0 - 2));
    if (band !== 2 * n0) F.push(why + ': its ledge has ' + band + ' triangle(s) of top at h facing up, and it is ' + (2 * n0) + ', two a side');
    if (under !== 2 * n0) F.push(why + ': its ledge has ' + under + ' triangle(s) of underside at ' + (h - thick) + ' facing down, and it is ' + (2 * n0) + ', two a side');
    faces.forEach((f, j) => { if (f !== 2) F.push(why + ': the side from (' + pts[j] + ') to (' + pts[(j + 1) % n0] + ') has ' + f + ' triangle(s) of ledge face standing ' + out + ' out from it, from ' + (h - thick) + ' to ' + h + ', and it is two'); });
    if (notCol) F.push(why + ': ' + notCol + ' triangle(s) of its ledge are not in its roof colour ' + rc);
    if (below) F.push(why + ': ' + below + ' triangle(s) stand in the ledge\'s depth that are neither its faces nor the walls');
  });
  if (!F.some(f => LEDGES.some(k => f.startsWith(k[0])))) said.push(LEDGES.length + ' flat roofs with a ledge, on a rectangle, an L and an eight-sided round building: each six triangles a side and nothing more, its top at h with nothing above it, its top at h in the cap, its ledge\'s top, underside and outer face on every side, the outer face standing exactly as far out as it says, all in the roof\'s colour');
  if (typeof T.olRoofAt === 'function') {   /* with no roof, every answer is the building's own, as before */
    const ol = { pts: rect(R3), wall: '#B5653A', cap: '#6B3A26', h: 1.7, tiles: [] };
    const got = [T.olRoofAt(ol, 4.5, 2), T.olTopAt(ol, 4.5, 2), T.olRise(ol), T.olCap(ol)];
    if (JSON.stringify(got) !== JSON.stringify([1.7, 1.7, 0, '#6B3A26'])) F.push('a building with no roof is asked its height and its colour and answers ' + JSON.stringify(got) + ', and it is [1.7,1.7,0,"#6B3A26"]');
  }
  /* a gable that says its ends on a rectangle (mq-v358) is the gable along the axis between those ends: over every point of a
     quarter-tile grid, the height asked of the one is the height asked of the other. Side 0 of rect() runs along x, so ends on
     sides 0 and 2 put the ridge along y, and ends on 1 and 3 along x */
  if (typeof T.olRoofAt === 'function') {
    const pts = rect(R3), [x0, y0, x1, y1] = R3; let asked = 0;
    [[0, 'y'], [1, 'x'], [2, 'y'], [3, 'x']].forEach(([ends, along]) => {
      const a = { pts, wall: '#B5653A', cap: '#6B3A26', h: 2, roof: { kind: 'gable', rise: 1.3, ends }, tiles: [] },
        b = { pts, wall: '#B5653A', cap: '#6B3A26', h: 2, roof: { kind: 'gable', rise: 1.3, along }, tiles: [] };
      let off = null;
      for (let x = x0 + 0.125; x < x1; x += 0.25) for (let z = y0 + 0.125; z < y1; z += 0.25) { asked++;
        const u = T.olRoofAt(a, x, z), v = T.olRoofAt(b, x, z); if (!(Math.abs(u - v) < 1e-9)) off = off || [x, z, u, v]; }
      if (off) F.push('a gable on a rectangle with its ends on side ' + ends + ' is asked ' + off[2] + ' over (' + off[0] + ',' + off[1] + '), and the gable along ' + along + ' ' + off[3] + ': they are one roof'); });
    if (!asked) F.push('a gable that says its ends was never held to the gable along an axis');
  }
  /* ---- A ROOF IN SECTIONS (mq-v359): each section the roof of its kind on its own four corners, crossing where they cross, on
     the building's flat top at h, kept wherever no section covers it. The height asked of it is the highest section over the
     point, worked out here from each section asked as a roof of its own, and h where none is over it; the mesh draws that
     height; it costs its walls, its top and each section's own triangles; every slope is in its own section's colour (its own
     c, else the roof's, else the cap); and one section on a ring is, triangle for triangle, the roof that ring carries plainly,
     with the flat top at h added under it ---- */
  /* [what, corners, h, roof, the triangles its sections cost (gable 6, hip 6, or 4 on a square)] */
  const SECTS = [
    ['a roof in two sections crossing on an L', SECT_L, 2, { kind: 'sections', sections: [SA, SB] }, 6 + 6],
    /* its taller section listed last, so the roof's rise is the tallest section's and not the first's */
    ['a gable section along y and a hip section on an L, each its own colour', SECT_L, 1.5, { kind: 'sections', c: '#7A3B2A', sections: [{ pts: [[0, 2], [2, 2], [2, 4], [0, 4]], kind: 'gable', rise: 0.5, along: 'y', c: '#4A5A7A' }, { pts: SA.pts, kind: 'hip', rise: 1.2, c: '#8C2F1C' }] }, 6 + 6],
    /* its end walls on tile middles, where the height a tile asks (over its middle) falls on the section's edge */
    ['a gable section whose end walls stand on the middles of tiles', SECT_L, 2, { kind: 'sections', sections: [{ pts: [[0.5, 0], [5.5, 0], [5.5, 2], [0.5, 2]], kind: 'gable', rise: 1, along: 'x' }] }, 6],
    ['one section on an L, the rest its flat top, the section in the roof\'s colour', SECT_L, 2, { kind: 'sections', c: '#7A3B2A', sections: [SB] }, 6],
    ['a hip section on a square in the corner of an L, to a point', SECT_L, 2, { kind: 'sections', sections: [{ pts: [[0, 0], [2, 0], [2, 2], [0, 2]], kind: 'hip', rise: 1 }] }, 4],
  ];
  const own = (sc, h) => { const r = Object.assign({}, sc); delete r.pts; return { pts: sc.pts, wall: '#B5653A', cap: '#6B3A26', h, roof: r, tiles: [] }; };
  SECTS.forEach(([why, pts, h, roof, sTris]) => {
    const ol = { pts, wall: '#B5653A', cap: '#6B3A26', h, roof, tiles: [] }, n0 = pts.length, S = roof.sections;
    const bad = typeof T.outlineFaults === 'function' ? T.outlineFaults({ t: [{ pts, wall: ol.wall, cap: ol.cap, h, roof }] }, { t: Array(4).fill('.'.repeat(8)) }, []) : [];
    if (bad.length) { F.push(why + ' is refused: ' + bad[0].rule + ': ' + bad[0].msg); return; }
    let ms; try { ms = build(T, ol); } catch (e) { F.push(why + ' throws as it is built: ' + e.message); return; }
    if (ms.length !== 1) { F.push(why + ' stands ' + ms.length + ' meshes, and it is one, roof and all'); return; }
    const m = ms[0], g = m.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, n = P.length / 9;
    const tris = 2 * n0 + (n0 - 2) + sTris, rise = Math.max(...S.map(sc => sc.rise)), top = h + rise;
    if (n !== tris) F.push(why + ' costs ' + n + ' triangles, and it is ' + tris + ' (its walls, its flat top, and its sections\' own)');
    let ymax = -Infinity; for (let i = 1; i < P.length; i += 3) ymax = Math.max(ymax, P[i]);
    if (!near(ymax, top)) F.push(why + ': its top is at ' + ymax + ', and its tallest section puts it at ' + top);
    if (!near(m.t3Top, top)) F.push(why + ' says it is ' + m.t3Top + ' tall, and its top is at ' + top);
    if (T.olRise(ol) !== rise) F.push(why + ': olRise says ' + T.olRise(ol) + ', and its tallest section rises ' + rise);
    const capShown = roof.c || '#6B3A26';
    if (T.olCap(ol) !== capShown) F.push(why + ': the flat cameras show its top in ' + T.olCap(ol) + ', and it is ' + capShown);
    const wall = tc3('#B5653A'), cap = tc3('#6B3A26'), colOf = sc => sc.c || roof.c || '#6B3A26';
    let deck = 0, wrongCol = 0, down = 0, wound = 0, above = 0;
    for (let t = 0; t < n; t++) { const i = t * 9, v = k => [P[i + 3 * k], P[i + 3 * k + 1], P[i + 3 * k + 2]];
      const [a, b, c] = [v(0), v(1), v(2)], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      if (cr[0] * N[i] + cr[1] * N[i + 1] + cr[2] * N[i + 2] <= 0) wound++;
      if ([a, b, c].every(p => near(p[1], h)) && N[i + 1] > 0.99 && isCol(C, i, cap)) { deck++; continue; }
      if (!([a, b, c].every(p => p[1] > h - 1e-6) && [a, b, c].some(p => p[1] > h + 1e-6))) continue;
      above++;
      if (Math.abs(N[i + 1]) < 1e-6 && [0, 1, 2].every(k => isCol(C, i + 3 * k, wall))) continue;   /* a gable section's end wall */
      if (N[i + 1] < -1e-6) down++;
      /* the sections this triangle lies within, by its three corners: its colour is one of theirs */
      const mine = S.filter(sc => [a, b, c].every(p => T.outlineIn(sc.pts, p[0], p[2])));
      if (!mine.length || !mine.some(sc => [0, 1, 2].every(k => isCol(C, i + 3 * k, tc3(colOf(sc)))))) wrongCol++; }
    if (wound) F.push(why + ': ' + wound + ' triangle(s) are wound away from the way they face, so the camera sees through them');
    if (deck !== n0 - 2) F.push(why + ' keeps ' + deck + ' triangle(s) of its flat top at h in the cap colour, and it is ' + (n0 - 2));
    if (!above) F.push(why + ' has nothing above its walls');
    if (wrongCol) F.push(why + ': ' + wrongCol + ' slope triangle(s) are not in the colour of a section they lie within');
    if (down) F.push(why + ': ' + down + ' face(s) above its walls look down');
    /* the height: over every point of a quarter-tile grid inside the ring, what is asked and what is drawn, against the highest
       section over it asked as a roof of its own */
    const [x0, y0, x1, y1] = [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
    let asked = 0, overSect = 0, onEdge = 0, offAsk = null, offDraw = null;
    /* a quarter-tile grid between the lines, and the whole and half lines themselves, where a tile's middle and a section's
       sides lie */
    const grid = []; for (let x = x0 + 0.125; x < x1; x += 0.25) for (let z = y0 + 0.125; z < y1; z += 0.25) grid.push([x, z]);
    for (let x = x0 + 0.5; x < x1; x += 0.5) for (let z = y0 + 0.5; z < y1; z += 0.5) grid.push([x, z]);
    for (const [x, z] of grid) { if (!T.outlineIn(pts, x, z, true)) continue;
      if (S.some(sc => T.outlineIn(sc.pts, x, z) && !T.outlineIn(sc.pts, x, z, true))) onEdge++;
      let want = h; S.forEach(sc => { if (T.outlineIn(sc.pts, x, z)) { overSect++; want = Math.max(want, T.olRoofAt(own(sc, h), x, z)); } });
      const got = T.olRoofAt(ol, x, z); asked++;
      if (!(Math.abs(got - want) < 1e-9)) offAsk = offAsk || [x, z, got, want];
      let hy = -Infinity;
      for (let t = 0; t < n; t++) { const i = t * 9; if (Math.abs(N[i + 1]) < 1e-6) continue;
        const ax = P[i], az = P[i + 2], bx = P[i + 3], bz = P[i + 5], cx = P[i + 6], cz = P[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
        if (Math.abs(d) < 1e-12) continue;
        const l0 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, l1 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, l2 = 1 - l0 - l1;
        if (l0 < -1e-9 || l1 < -1e-9 || l2 < -1e-9) continue;
        hy = Math.max(hy, l0 * P[i + 1] + l1 * P[i + 4] + l2 * P[i + 7]); }
      if (!(Math.abs(hy - want) < 1e-4)) offDraw = offDraw || [x, z, hy, want];
      const tp = T.olTopAt(ol, x, z); if (!(Math.abs(tp - want) < 1e-9)) offAsk = offAsk || [x, z, tp, want]; }
    if (!asked || !overSect) F.push(why + ': no point of the grid lay inside it' + (asked ? ' under a section' : '') + ', so its height was never asked');
    if (!onEdge) F.push(why + ': no point of the grid lay on a section\'s side, so the height a section answers on its own edge was never asked');
    if (offAsk) F.push(why + ': over (' + offAsk[0] + ',' + offAsk[1] + ') its roof is asked ' + offAsk[2] + ', and the highest section over it is ' + offAsk[3]);
    if (offDraw) F.push(why + ': over (' + offDraw[0] + ',' + offDraw[1] + ') the mesh is ' + offDraw[2] + ' high, and the highest section over it is ' + offDraw[3]);
  });
  /* one section on a ring's own corners is that ring's roof said plainly: triangle for triangle, in position, light and colour,
     once the flat top at h (its own triangles, said nowhere in the plain roof) is taken out; its colour from the section, or from
     the roof when the section says none */
  [
    ['a gable along x', rect(R3), 2, { kind: 'gable', rise: 1, along: 'x', c: '#7A3B2A' }, null],
    ['a hip on a rectangle', rect(R3), 2, { kind: 'hip', rise: 1.2 }, null],
    ['a gable that says its ends on the slanted ring, its colour the roof\'s', [[3, 1], [5, 1], [5, 3], [3.5, 3]], 1, { kind: 'gable', rise: 1.2, ends: 1, c: '#7A3B2A' }, '#7A3B2A'],
  ].forEach(([why, pts, h, plain, rc]) => {
    const sc = Object.assign({ pts }, plain); if (rc) delete sc.c;
    const a = { pts, wall: '#B5653A', cap: '#6B3A26', h, roof: plain, tiles: [] }, b = { pts, wall: '#B5653A', cap: '#6B3A26', h, roof: Object.assign({ kind: 'sections', sections: [sc] }, rc ? { c: rc } : {}), tiles: [] };
    let ma, mb; try { ma = build(T, a); mb = build(T, b); } catch (e) { F.push(why + ' in one section throws as it is built: ' + e.message); return; }
    if (ma.length !== 1 || mb.length !== 1) { F.push(why + ' in one section stands ' + mb.length + ' mesh(es), and plainly ' + ma.length); return; }
    const cap = tc3('#6B3A26'), keep = (m, out) => { const g = m.geometry, A = ['position', 'normal', 'color'].map(k => g.attributes[k].array), R = [[], [], []];
      for (let t = 0; t < A[0].length / 9; t++) { const i = t * 9, P = A[0], N = A[1];
        if (out && [0, 1, 2].every(k => near(P[i + 3 * k + 1], h)) && N[i + 1] > 0.99 && isCol(A[2], i, cap)) continue;
        for (let k = 0; k < 3; k++) R[k].push(...Array.from(A[k].slice(i, i + 9))); }
      return R; };
    const pa = keep(ma[0], false), pb = keep(mb[0], true), what = ['position', 'light', 'colour'];
    const diff = [0, 1, 2].filter(k => pa[k].length !== pb[k].length || pa[k].some((v, j) => !(Math.abs(v - pb[k][j]) < 1e-9))).map(k => what[k]);
    if (diff.length) F.push(why + ' in one section is not the plain roof, its flat top taken out: its ' + diff.join(' and ') + ' differ (' + pa[0].length / 9 + ' triangles plainly, ' + pb[0].length / 9 + ' in one section)');
  });
  if (!F.some(f => SECTS.some(k => f.startsWith(k[0])) || / in one section /.test(f))) said.push(SECTS.length + ' roofs in sections, each its walls, its flat top and its sections\' own triangles, its top where its tallest section puts it, every slope in its own section\'s colour, and the height asked of it and drawn the highest section over each point; and three roofs, each in one section on its own ring, triangle for triangle the plain roof with the flat top added under it');
  if (!F.some(f => KINDS.some(k => f.startsWith(k[0])))) said.push(KINDS.length + ' roofs, every kind, each the triangles its kind costs (flat 6 a side, hip 6 or 4 on a square, gable 6, tower 1 a side), its top where its rise puts it, its slopes facing the sky in its colour, and the height asked of it the height it draws; a gable that says its ends with an end wall on each of its two sides, a peak over each one\'s middle and each slope creased upward, and on a rectangle the gable along the axis between them');
  /* ---- each kind of front (mq-v330): baked into the building's one mesh, every triangle its parts cost and nothing more; out
     from its own side and no other, along it and not past its ends; on the floor and no lower; the entrance block as tall as
     its lift; nothing of it in a building that says no fronts ---- */
  const FRONTS = [
    ['a bay with an awning and lanterns, a fan and a bay with a canopy, on the south side', rect([1, 0, 4, 2]), 2, { kind: 'flat', wall: 0.2 },
      [{ edge: 2, urns: true, upper: '#C98A4B', pieces: [{ kind: 'bay', w: 1, awn: '#2F4F8A', lamp: true }, { kind: 'fan', w: 1 }, { kind: 'bay', w: 1, canopy: '#3A3A3A' }] }]],
    ['the entrance block between two bays, on the north side of a ring written the other way round', rect([0, 0, 5, 2]).reverse(), 2.2, undefined,
      [{ edge: 2, trim: '#F1E6D2', pieces: [{ kind: 'bay', w: 1.5 }, { kind: 'gate', w: 2, lift: 0.9, c: '#F2EDE4' }, { kind: 'bay', w: 1.5, shutter: '#2F4F3A' }] }]],
    ['fronts on two sides, one of plain wall, under a tower roof', rect([1, 1, 3, 3]), 1.5, { kind: 'tower', rise: 1 },
      [{ edge: 0, pieces: [{ kind: 'wall', w: 2 }] }, { edge: 1, urns: true, pieces: [{ kind: 'fan', w: 2 }] }]],
    ['a fan on each straight side of an eight-sided round building, stucco on each slanted one', [[1.5, 0], [2.5, 0], [3.5, 1], [3.5, 2], [2.5, 3], [1.5, 3], [0.5, 2], [0.5, 1]], 1.8, { kind: 'tower', rise: 1.3, c: '#B5562F' },
      [0, 2, 4, 6].map(edge => ({ edge, pieces: [{ kind: 'fan', w: 1 }] })).concat([1, 3, 5, 7].map(edge => ({ edge, pieces: [{ kind: 'wall', w: Math.SQRT2 }] })))],
    ['four window displays, two with awnings and one with lanterns, on the south side', rect([1, 0, 7, 2]), 2.2, { kind: 'flat', wall: 0.2 },
      [{ edge: 2, pieces: [{ kind: 'bay', w: 1.5, display: 'clothes', awn: '#B5562F', lamp: true }, { kind: 'bay', w: 1.5, display: 'shoes' },
        { kind: 'bay', w: 1, display: 'jewellery', awn: '#3E6B4A' }, { kind: 'bay', w: 2, display: 'cafe' }] }]],
    /* the arched bay and the tiles (mq-v334) */
    ['four arches under tiles, two with awnings and one with a window display, either side of the entrance block, on the south side', rect([0, 0, 8, 2]), 2.4, { kind: 'flat', wall: 0.2 },
      [{ edge: 2, tiles: '#A5452B', trim: '#F1E6D2', pieces: [{ kind: 'arch', w: 1.5, awn: '#2F4F8A' }, { kind: 'arch', w: 1.5, display: 'clothes' }, { kind: 'gate', w: 2, lift: 0.9 },
        { kind: 'arch', w: 1.5 }, { kind: 'arch', w: 1.5, awn: '#B5562F' }] }]],
    ['an arch at its widest under tiles, on a building just tall enough, its ring written the other way round', rect([0, 0, 4, 2]).reverse(), 1.5, undefined,
      [{ edge: 0, tiles: '#8C3A22', pieces: [{ kind: 'arch', w: 4 }] }]],
    ['arches without tiles beside a bay, under a hip roof', rect([0, 0, 5, 2]), 2, { kind: 'hip', rise: 1 },
      [{ edge: 0, pieces: [{ kind: 'arch', w: 1 }, { kind: 'bay', w: 2 }, { kind: 'arch', w: 2, awn: '#3E6B4A' }] }]],
    /* the niche, the portal and the gate's crest (mq-v335) */
    ['niches between arches under tiles, one with its own back, on the south side', rect([0, 0, 7, 2]), 2.4, { kind: 'flat', wall: 0.2 },
      [{ edge: 2, tiles: '#A5452B', trim: '#F1E6D2', pieces: [{ kind: 'arch', w: 1.5, awn: '#2F4F8A' }, { kind: 'niche', w: 1 }, { kind: 'arch', w: 1.5 },
        { kind: 'niche', w: 1, c: '#B98A5A' }, { kind: 'arch', w: 2 }] }]],
    ['a portal between arches under tiles, the band stopping at it', rect([0, 0, 7, 2]), 2.4, { kind: 'flat', wall: 0.2 },
      [{ edge: 2, tiles: '#A5452B', trim: '#F1E6D2', pieces: [{ kind: 'arch', w: 2, awn: '#2F4F8A' }, { kind: 'portal', w: 3 }, { kind: 'arch', w: 2 }] }]],
    ['a gate with a crest between arches under tiles', rect([0, 0, 7, 2]), 2.4, { kind: 'flat', wall: 0.2 },
      [{ edge: 2, tiles: '#A5452B', trim: '#F1E6D2', pieces: [{ kind: 'arch', w: 2.5 }, { kind: 'gate', w: 2, lift: 0.9, c: '#E8D9BC', crest: true }, { kind: 'arch', w: 2.5 }] }]],
    ['a portal at its widest in its own colour and a niche at its widest, on a building just tall enough, its ring written the other way round', rect([0, 0, 6, 2]).reverse(), 2, undefined,
      [{ edge: 0, pieces: [{ kind: 'portal', w: 4, c: '#E8DCC4' }, { kind: 'niche', w: 2 }] }]],
    ['a portal at its narrowest between two bays, and two crested gates, the widest lifted most, under a hip roof', rect([0, 0, 6, 3]), 2.2, { kind: 'hip', rise: 1 },
      [{ edge: 0, pieces: [{ kind: 'bay', w: 2 }, { kind: 'portal', w: 2 }, { kind: 'bay', w: 2 }] }, { edge: 1, pieces: [{ kind: 'gate', w: 3, lift: 0.5, crest: true }] },
        { edge: 2, tiles: '#8C3A22', pieces: [{ kind: 'gate', w: 6, lift: 3, crest: true }] }]],
    /* the shop (mq-v386) */
    ['a shop filling the south side, the building just deep enough', rect([0, 0, 8, 2]), 4.2, { kind: 'flat', wall: 0.2 }, [{ edge: 2, pieces: [{ kind: 'shop', w: 8, rise: 0.65, name: 'PASOLUNA', c: '#F2E4D9', roof: '#B5583A' }] }]],
    ['a shop at its narrowest beside an arch under tiles, on a building just tall enough, its ring written the other way round', rect([0, 0, 8, 3]).reverse(), 3.3, undefined,
      [{ edge: 0, tiles: '#A5452B', upper: '#112233', pieces: [{ kind: 'arch', w: 2 }, { kind: 'shop', w: 6, rise: 1.5, name: 'SOL' }] }]],
    ['a shop at its widest, with the longest name it has room for, all in the letter that costs the most', rect([0, 0, 12, 3]), 4.2, undefined, [{ edge: 2, pieces: [{ kind: 'shop', w: 12, rise: 0.65, name: 'Ó'.repeat(19) }] }]],
  ];
  const SHOP = fs => fs.some(f => f.pieces.some(q => q.kind === 'shop'));
  if (typeof T.t3FrontParts !== 'function') F.push(T.label + ' has no t3FrontParts, so no front can be built');
  else FRONTS.forEach(([why, pts, h, roof, fronts]) => {
    const decl = { pts, wall: '#D8B98A', cap: '#C9A877', h, fronts }; if (roof) decl.roof = roof;
    const bad = T.outlineFaults({ t: [decl] }, { t: Array(4).fill('.'.repeat(12)) }, []);
    if (bad.length) { F.push(why + ' is refused: ' + bad[0].rule + ': ' + bad[0].msg); return; }
    const mk = withFronts => { const ol = { pts, wall: decl.wall, cap: decl.cap, h, tiles: [] }; if (roof) ol.roof = roof; if (withFronts) ol.fronts = fronts; return ol; };
    let a, b; try { a = build(T, mk(false)); b = build(T, mk(true)); } catch (e) { F.push(why + ' throws as it is built: ' + e.message); return; }
    if (b.length !== 1) { F.push(why + ' stands ' + b.length + ' meshes, and it is one, fronts and all'); return; }
    const n0 = a[0].geometry.attributes.position.count / 3, n1 = b[0].geometry.attributes.position.count / 3;
    const fp = T.t3FrontParts(mk(true));
    const P = b[0].geometry.attributes.position.array, A0 = a[0].geometry.attributes.position.array;
    let same = true; for (let i = 0; i < A0.length && same; i++) if (P[i] !== A0[i]) same = false;
    if (!same && !SHOP(fronts)) F.push(why + ': the building under its fronts is not built as it is with none (its first ' + A0.length / 9 + ' triangles differ)');
    if (n1 <= n0) F.push(why + ' costs ' + n1 + ' triangles with its fronts and ' + n0 + ' with none, so nothing of its fronts stands');
    if (!fp.length) F.push(why + ': its fronts are built of no parts');
    /* every corner the fronts add: on the floor or above it; outside the ring only by its fronted sides, out from them and within
       reach of them; and along them, not past their ends */
    const N = pts.length, sides = fronts.map(f => { const p = pts[f.edge], q = pts[(f.edge + 1) % N], len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return { p, q, len, ux: (q[0] - p[0]) / len, uz: (q[1] - p[1]) / len, out: T.outlineIn(pts, (p[0] + q[0]) / 2 + (q[1] - p[1]) / len * 0.01, (p[1] + q[1]) / 2 - (q[0] - p[0]) / len * 0.01, true) ? -1 : 1 }; });
    let below = 0, stray = 0, past = 0, ymax = -Infinity; const out = sides.map(() => 0);
    for (let j = A0.length; j < P.length; j += 3) { const x = P[j], y = P[j + 1], z = P[j + 2]; ymax = Math.max(ymax, y);
      if (y < -1e-6) below++;
      if (T.outlineIn(pts, x, z)) continue;
      sides.forEach((sd, k) => { const rx = x - sd.p[0], rz = z - sd.p[1], along = rx * sd.ux + rz * sd.uz, off = Math.abs(rx * sd.uz - rz * sd.ux);
        if (off > 0.05 && off <= 0.5 && along > -0.05 && along < sd.len + 0.05) out[k]++; });
      const at = sides.map(sd => { const rx = x - sd.p[0], rz = z - sd.p[1], along = rx * sd.ux + rz * sd.uz, off = Math.abs(rx * sd.uz - rz * sd.ux), back = (rx * sd.uz - rz * sd.ux) * sd.out < 0;
        return off > (!SHOP(fronts) ? 0.5 : back ? T.SHOPFRONT.roof + 0.1 : T.SHOPFRONT.out) ? 0 :   /* a shop's roof runs back over the building, a hand past its ends, and its eave stands further out */
          along < -0.1 || along > sd.len + 0.1 ? 1 : 2; });
      if (at.indexOf(2) < 0) { if (at.indexOf(1) >= 0) past++; else stray++; } }
    if (below) F.push(why + ': ' + below + ' corner(s) of its fronts stand below the floor');
    out.forEach((k, i) => { if (!k) F.push(why + ': nothing of the front on side ' + fronts[i].edge + ' stands out from that side'); });
    if (stray) F.push(why + ': ' + stray + ' corner(s) of its fronts stand outside the building away from every side that has a front');
    if (past) F.push(why + ': ' + past + ' corner(s) of its fronts reach past the end of their side');
    const gates = fronts.flatMap(f => f.pieces).filter(q => q.kind === 'gate'), crest = T.T3CREST ? T.T3CREST.rise : 0;
    if (gates.length) { const want = h + Math.max(...gates.map(q => q.lift + (q.crest ? crest : 0)));
      if (!(ymax >= want - 1e-6 && ymax <= want + 1e-6)) F.push(why + ': its entrance block reaches ' + ymax + ', and with its lift' + (gates.some(q => q.crest) ? ' and its crest' : '') + ' it is ' + want); }
    else { const urns = fronts.some(f => f.urns), roofTop = h + (roof ? (roof.kind === 'flat' ? roof.wall : roof.rise) : 0);
      if (!urns && !SHOP(fronts) && ymax > h + 1e-6 && ymax > roofTop + 1e-6) F.push(why + ': its fronts reach ' + ymax + ', above its walls and its roof, with no entrance block and no urns'); }
    if (!near(b[0].t3Top, a[0].t3Top)) F.push(why + ' says it is ' + b[0].t3Top + ' tall with its fronts and ' + a[0].t3Top + ' without');
    /* a window display (grep "THE WINDOW DISPLAYS"): its glass a see-through child of the building, its light a child the night
       does not dim, its goods in the building's one mesh drawn fine; a building with none has no children at all */
    const shows = SHOP(fronts) || fronts.some(f => f.pieces.some(q => q.display)), kids = b[0].children.map(k => k.userData || {});
    const glassK = kids.filter(k => k.glass).length, litK = kids.filter(k => k.lit).length;
    if (!shows && kids.length) F.push(why + ' has no window display and stands ' + kids.length + ' child mesh(es) under its building');
    if (shows) {
      if (glassK !== 1) F.push(why + ': its window displays stand ' + glassK + ' glass meshes, and they are one, see-through');
      if (litK !== 1) F.push(why + ': its window displays stand ' + litK + ' lit meshes, and they are one, which the night does not dim');
      const lit = b[0].children.find(k => k.userData && k.userData.lit);
      if (lit && (T.T3.tintables.indexOf(lit.material) >= 0 || lit.material.type !== 'MeshBasicMaterial')) F.push(why + ': its window light is dimmed at night (' + lit.material.type + (T.T3.tintables.indexOf(lit.material) >= 0 ? ', washed with the hour' : '') + ')');
      const bare = q => { const r = Object.assign({}, q); delete r.lit; delete r.fine; delete r.skin; return r; };
      const solid = fp.filter(q => !q.lit && !q.fine && !(q.a < 1)).map(bare), goods = fp.filter(q => q.fine && !q.lit && !(q.a < 1)).map(bare);
      const tri = L => T.t3BakeParts(L, null, null).pos.length / 9, coarse = tri(goods), drawn = n1 - n0 - tri(solid);
      if (!goods.length) F.push(why + ': its window displays hold no goods');
      else if (!SHOP(fronts) && !(drawn > coarse * 2)) F.push(why + ': its goods cost ' + drawn + ' triangles in the building, and drawn coarse they cost ' + coarse + ': they are not drawn fine');
    }
  });
  /* the displays a bay may say and the goods the 3D camera stands for them are one list */
  if (T.FRONTDISPLAY && T.T3DISPLAY && JSON.stringify(T.FRONTDISPLAY.slice().sort()) !== JSON.stringify(Object.keys(T.T3DISPLAY).sort()))
    F.push('the window displays a bay may say are ' + T.FRONTDISPLAY.join(', ') + ', and the 3D camera stands goods for ' + Object.keys(T.T3DISPLAY).join(', '));
  /* ---- the arched bay and the tiles (mq-v334); the niche, the portal and the gate's crest (mq-v335) ---- */
  const NEW3 = fs => fs.some(f => f.pieces.some(q => q.kind === 'niche' || q.kind === 'portal' || q.kind === 'shop' || q.crest !== undefined));
  const NEW = fs => NEW3(fs) || fs.some(f => f.tiles !== undefined || f.pieces.some(q => q.kind === 'arch'));
  /* every front the engine it replaced can say is built as that engine builds it: the same parts, and the same bytes in its
     mesh. A front that engine refuses is passed over only where it says what that engine had not yet (an arch or tiles before
     mq-v334; a niche, a portal or a crest before mq-v335; a shop before mq-v386): a front it refuses for anything else is a red */
  if (B && typeof B.t3FrontParts === 'function' && typeof T.t3FrontParts === 'function' && typeof B.outlineFaults === 'function') { let same = 0, asked = 0, none = 0;
    FRONTS.forEach(([why, pts, h, roof, fronts]) => {
      const decl = { pts, wall: '#D8B98A', cap: '#C9A877', h, fronts }; if (roof) decl.roof = roof;
      if (B.outlineFaults({ t: [decl] }, { t: Array(4).fill('.'.repeat(12)) }, []).length) { if (!NEW(fronts)) F.push(why + ': ' + base + ' refuses its fronts, and they say nothing it had not'); return; }
      asked++; if (!NEW3(fronts)) none++;
      const mk = () => { const ol = { pts: pts.map(p => p.slice()), wall: '#D8B98A', cap: '#C9A877', h, tiles: [], fronts: JSON.parse(JSON.stringify(fronts)) }; if (roof) ol.roof = roof; return ol; };
      const pa = JSON.stringify(B.t3FrontParts(mk())), pb = JSON.stringify(T.t3FrontParts(mk()));
      if (pa !== pb) { F.push(why + ': its fronts, which ' + base + ' can say, are not the parts it builds'); return; }
      const a = build(B, mk()), b = build(T, mk()), diff = [];
      ['position', 'normal', 'color'].forEach(k => { const u = a[0].geometry.attributes[k].array, v = b[0].geometry.attributes[k].array;
        if (u.length !== v.length || u.some((x, i) => x !== v[i])) diff.push(k); });
      if (diff.length) F.push(why + ': its fronts, which ' + base + ' can say, are not its mesh (its ' + diff.join(', ') + ' bytes)'); else same++; });
    if (!none) F.push('no front ' + base + ' can say was built here, so nothing held a front that says none of a niche, a portal or a crest to it');
    else if (same === asked) said.push(same + ' buildings whose fronts ' + base + ' can say (' + none + ' of them with none of a niche, a portal or a crest) are built as it builds them, part for part and byte for byte');
  }
  const MEASURE = ['t3Eave', 't3BandY', 'shadeHex', 't3BakeParts', 't3FrontParts'];
  if (typeof T.T3FRONT === 'object' && T.T3FRONT && ['arch', 'niche', 'portal', 'gate'].every(k => typeof T.T3FRONT[k] === 'function') && MEASURE.every(k => typeof T[k] === 'function') && T.T3F && T.T3CREST) {
    let arches = 0, niches = 0, portals = 0, crests = 0;
    const bake = q => T.t3BakeParts([q], null, null).pos;
    const box = L => { const o = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, z1: -Infinity };
      L.forEach(q => { const v = bake(q); for (let j = 0; j < v.length; j += 3) { o.x0 = Math.min(o.x0, v[j]); o.x1 = Math.max(o.x1, v[j]); o.y0 = Math.min(o.y0, v[j + 1]); o.y1 = Math.max(o.y1, v[j + 1]); o.z1 = Math.max(o.z1, v[j + 2]); } });
      return o; };
    const STOP = ['gate', 'portal', 'shop'], NOBAND = ['arch', 'niche', 'portal', 'shop'], wide = (b, w) => Math.max(-b.x0, b.x1) > w / 2 + 1e-6;
    FRONTS.forEach(([why, pts, h, roof, fronts]) => { if (!NEW(fronts)) return;
      fronts.forEach(f => { const trim = f.trim || T.shadeHex('#D8B98A', 0.15), eave = T.t3Eave(h, !!f.tiles), yb = T.t3BandY(h);
        const c = { h, yb, trim, upper: f.upper || '#D8B98A', eave };
        /* the highest a shop arch's glass reaches on this front, at any width it may be */
        const archTop = Math.max(...[1, 2, 3, 4].map(w => box(T.T3FRONT.arch({ kind: 'arch', w }, c).filter(q => q.c === T.T3F.pane)).y1));
        f.pieces.forEach((p, i) => { const L = T.T3FRONT[p.kind](p, c);
          /* every arch: nothing of it above its eave (its keystone may touch the band under the tiles), below the floor or past its sides */
          if (p.kind === 'arch') { arches++; const b = box(L);
            if (b.y1 > eave + 0.03 + 1e-6) F.push(why + ': arch ' + i + ' reaches ' + b.y1 + ', above its eave at ' + eave);
            if (b.y0 < -1e-6) F.push(why + ': arch ' + i + ' reaches ' + b.y0 + ', below the floor');
            if (wide(b, p.w)) F.push(why + ': arch ' + i + ' is ' + 2 * Math.max(-b.x0, b.x1) + ' wide, wider than its ' + p.w); }
          /* every niche: under its eave, on a sill off the floor, within its width, shallow, and no glass, no iron, no opening */
          if (p.kind === 'niche') { niches++; const b = box(L);
            if (b.y1 > eave + 1e-6) F.push(why + ': niche ' + i + ' reaches ' + b.y1 + ', above its eave at ' + eave);
            if (b.y0 < 0.15) F.push(why + ': niche ' + i + ' reaches down to ' + b.y0 + ', and it stands on a sill off the floor');
            if (wide(b, p.w)) F.push(why + ': niche ' + i + ' is ' + 2 * Math.max(-b.x0, b.x1) + ' wide, wider than its ' + p.w);
            if (b.z1 > 0.12 + 1e-6) F.push(why + ': niche ' + i + ' stands ' + b.z1 + ' out from its wall, and it is shallow (0.12 at most)');
            const see = L.filter(q => [T.T3F.pane, T.T3F.iron, T.T3F.dark].indexOf(q.c) >= 0 || q.a < 1).length;
            if (see) F.push(why + ': niche ' + i + ' has ' + see + ' part(s) of glass, iron or a dark opening, and it is a blind arch'); }
          /* every portal: on the floor and under the wall's top, from one end of its width to the other, its opening's crown
             above a shop arch's glass on the same front */
          if (p.kind === 'portal') { portals++; const b = box(L), op = box(L.filter(q => q.c === T.T3F.dark)).y1;
            if (b.y1 > h + 1e-6) F.push(why + ': portal ' + i + ' reaches ' + b.y1 + ', above its wall at ' + h);
            if (b.y0 < -1e-6) F.push(why + ': portal ' + i + ' reaches ' + b.y0 + ', below the floor');
            if (wide(b, p.w) || b.x0 > -p.w / 2 + 1e-6 || b.x1 < p.w / 2 - 1e-6) F.push(why + ': portal ' + i + ' stands from ' + b.x0 + ' to ' + b.x1 + ', and its pilasters stand at its two ends, ' + p.w / 2 + ' either side');
            if (!(op > archTop + 0.1)) F.push(why + ': portal ' + i + '\'s opening reaches ' + op + ', and a shop arch\'s on its front ' + archTop + ': it stands no taller'); }
          /* every gate: with a crest, the crest its rise above the block's top, in the front's trim, no wider than the gate; with
             none, nothing above the block's top (a part counted by whether it rises above it, so a crest sunk into it counts) */
          if (p.kind === 'gate') { const H = h + p.lift, up = L.filter(q => box([q]).y1 > H + 1e-6);   /* what rises above its top */
            if (!p.crest) { if (up.length) F.push(why + ': gate ' + i + ' says no crest and stands ' + up.length + ' part(s) on its top'); }
            else { crests++; const b = box(up), cols = [trim, T.shadeHex(trim, 0.08)], off = up.filter(q => cols.indexOf(q.c) < 0).length;
              if (!up.length) F.push(why + ': gate ' + i + ' says a crest and stands nothing on its top');
              else if (Math.abs(b.y1 - (H + T.T3CREST.rise)) > 1e-6) F.push(why + ': gate ' + i + '\'s crest reaches ' + b.y1 + ', and it stands ' + T.T3CREST.rise + ' above the block, at ' + (H + T.T3CREST.rise));
              if (up.length && wide(b, p.w)) F.push(why + ': gate ' + i + '\'s crest is ' + 2 * Math.max(-b.x0, b.x1) + ' wide, wider than its gate');
              if (off) F.push(why + ': gate ' + i + '\'s crest has ' + off + ' part(s) not in the front\'s trim ' + trim); } } });
        /* the trim: no band at mid-height across an arch, a niche or a portal; and the tiles in one slope a run, none over the
           entrance block or a portal */
        const len = f.pieces.reduce((s, p) => s + p.w, 0), spans = []; let u = 0; f.pieces.forEach(p => { spans.push([u, u + p.w, p.kind]); u += p.w; });
        const parts = T.t3FrontParts({ pts, wall: '#D8B98A', cap: '#C9A877', h, tiles: [], fronts: [f] }), a = pts[f.edge], b = pts[(f.edge + 1) % pts.length];
        const ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, along = (x, z) => (x - a[0]) * ux + (z - a[1]) * uz;
        const tc = f.tiles ? [f.tiles, T.shadeHex(f.tiles, -0.22), T.shadeHex(f.tiles, 0.08)] : [];
        let slopes = 0, over = 0, bands = 0, piers = 0;
        parts.forEach(q => { const v = bake(Object.assign({}, q, { x: 0, z: 0 })); let y0 = Infinity, y1 = -Infinity;
          for (let j = 1; j < v.length; j += 3) { y0 = Math.min(y0, v[j]); y1 = Math.max(y1, v[j]); }
          const m = along(q.x, q.z), hw = (q.w || 0) / 2;
          if (q.c === trim && q.s === 'box' && Math.abs(q.y - yb) < 1e-6 && y1 - y0 < 0.2 && spans.some(([s0, s1, k]) => NOBAND.indexOf(k) >= 0 && m + hw > s0 + 0.15 && m - hw < s1 - 0.15)) bands++;
          /* a pillar of the trim (as tall as the wall, a pillar wide) at either end of a portal, which stands on its own pilasters, or of a shop, on its own piers */
          if (q.c === trim && q.s === 'box' && Math.abs(q.w - T.T3F.pillar) < 1e-9 && Math.abs(q.h - (h - 0.04)) < 1e-6 && spans.some(([s0, s1, k]) => (k === 'portal' || k === 'shop') && (Math.abs(m - s0) < T.T3F.pillar || Math.abs(m - s1) < T.T3F.pillar))) piers++;
          if (tc.indexOf(q.c) >= 0) { if (q.c === f.tiles && q.w > 0.1) slopes++;
            if (spans.some(([s0, s1, k]) => STOP.indexOf(k) >= 0 && m + hw > s0 + 1e-6 && m - hw < s1 - 1e-6)) over++; } });
        if (f.tiles) { const runs = spans.reduce((r, [, , k], i) => r + (STOP.indexOf(k) < 0 && (i === 0 || STOP.indexOf(spans[i - 1][2]) >= 0) ? 1 : 0), 0);
          if (slopes !== runs) F.push(why + ': its tiles stand in ' + slopes + ' slope(s), and the pieces between entrance blocks and portals make ' + runs + ' run(s)');
          if (over) F.push(why + ': ' + over + ' part(s) of its tiles stand over an entrance block or a portal'); }
        if (bands) F.push(why + ': ' + bands + ' band(s) at mid-height cross an arch, a niche or a portal');
        if (piers) F.push(why + ': ' + piers + ' pillar(s) of the trim stand against a portal or a shop, which stand on their own'); }); });
    if (!F.some(f => FRONTS.some(k => NEW(k[4]) && f.startsWith(k[0]))))
      said.push(arches + ' arches each under its eave, on the floor and within its width; ' + niches + ' niches each under its eave, off the floor, within its width, shallow and blind; ' + portals +
        ' portals each on the floor, under its wall, from end to end of its width, its opening higher than a shop arch\'s and no pillar of the trim against it; ' + crests + ' crests each its rise above its gate in the front\'s trim, and no gate without one standing anything on its top; no band across an arch, a niche or a portal; the tiles one slope to a run of pieces and none over an entrance block or a portal');
    /* ---- the shop (mq-v386), read off the building as it is drawn and not off its parts: its roof as high as the engine says a
       front there stands; the building the same behind it but for the hole in its wall; its sign the letters of its name, read
       as a person facing it reads them; its three openings looked into, the door's to the room; its marks and its tiles drawn
       on the faces that are seen and no others; its colours the ones it says; its lights lit; and what it costs held ---- */
    let shops = 0; const SF = T.SHOPFRONT, SH = T.T3SHOP;
    if (!SF || !SH || !T.T3ABC) F.push(T.label + ' has no SHOPFRONT, T3SHOP or T3ABC, so no shop can be built');
    else { if (Object.keys(LETTERS).sort().join('') !== Object.keys(T.T3ABC).sort().join('')) F.push('a shop\'s sign has shapes for ' + Object.keys(T.T3ABC).join('') + ', and there is a picture by hand of ' + Object.keys(LETTERS).join(''));
      if ([...SF.abc].sort().join('') !== Object.keys(T.T3ABC).sort().join('')) F.push('a shop\'s name may be written in ' + SF.abc + ', and its sign has shapes for ' + Object.keys(T.T3ABC).join(''));
      FRONTS.filter(k => SHOP(k[4])).forEach(([why, pts, h, roof, fronts]) => { shops++; const bad = m => F.push(why + ': ' + m);
        const f = fronts.find(q => q.pieces.some(p => p.kind === 'shop')), i = f.pieces.findIndex(p => p.kind === 'shop'), p = f.pieces[i], u0 = f.pieces.slice(0, i).reduce((s, q) => s + q.w, 0);
        const a = pts[f.edge], b = pts[(f.edge + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, sg = T.outlineIn(pts, (a[0] + b[0]) / 2 + uz * 0.01, (a[1] + b[1]) / 2 - ux * 0.01, true) ? -1 : 1;
        /* a triangle as a person facing the shop sees it: [to their right from its middle, up, toward them], and its colour */
        const see = (x, y, z) => [sg * -((x - a[0]) * ux + (z - a[1]) * uz - u0 - p.w / 2), y, sg * ((x - a[0]) * uz - (z - a[1]) * ux)];
        const meshes = fs => { const o = { pts, wall: '#D8B98A', cap: '#C9A877', h, tiles: [] }, r = []; if (roof) o.roof = roof; if (fs) o.fronts = fs;
          build(T, o)[0].traverse(k => { if (!k.geometry) return; const P = k.geometry.attributes.position.array, C = (k.geometry.attributes.color || {}).array || [], N = k.geometry.attributes.normal.array, t = [];
            for (let j = 0; j < P.length; j += 9) { const v = [0, 3, 6].map(q => see(P[j + q], P[j + q + 1], P[j + q + 2])), n = see(a[0] + N[j] + N[j + 3] + N[j + 6], N[j + 1] + N[j + 4] + N[j + 7], a[1] + N[j + 2] + N[j + 5] + N[j + 8]), l = [v[1].map((q, k2) => q - v[0][k2]), v[2].map((q, k2) => q - v[0][k2])];
              let w = [l[0][1] * l[1][2] - l[0][2] * l[1][1], l[0][2] * l[1][0] - l[0][0] * l[1][2], l[0][0] * l[1][1] - l[0][1] * l[1][0]]; const m = Math.hypot(...w) || 1; w = w.map(q => q / m);
              t.push({ v, w, c: [...C.slice(j, j + 9)], key: [...P.slice(j, j + 9), ...N.slice(j, j + 9), ...C.slice(j, j + 9)].join() }); }
            r.push([k, t]); }); return r; };
        const M = meshes(fronts), body = M[0][1], bare = meshes()[0][1], count = L => L.reduce((s, [, t]) => s + t.length, 0), tile = p.roof || '#B5583A', wall = p.c || '#D8C6BA';
        const top = Math.max(...body.map(t => Math.max(t.v[0][1], t.v[1][1], t.v[2][1]))), says = h + SF.eave + p.rise + SF.ridge; if (Math.abs(top - says) > 0.02) bad('its roof reaches ' + top + ', and the engine takes it to stand ' + says);
        /* the building behind it: every triangle it has with no front, in its order and its colours, but the wall behind the shop, which is all there but the hole, shaded as it was */
        const flat = t => t.v.every(q => Math.abs(q[2]) < 1e-6 && q[1] < h + 1e-6), area = L => L.reduce((s, t) => s + Math.abs((t.v[1][0] - t.v[0][0]) * (t.v[2][1] - t.v[0][1]) - (t.v[2][0] - t.v[0][0]) * (t.v[1][1] - t.v[0][1])) / 2, 0);
        const rest = bare.filter(t => !flat(t)), at = rest.map(t => body.findIndex(q => q.key === t.key)), lost = at.filter(j => j < 0).length, end = Math.max(...at) + 1; if (lost) bad(lost + ' triangles of the building it stands on are not built as they are with no front');
        const mine = body.slice(0, end).filter(flat), hole = (p.w - 0.4) * (SH.crown + 0.1), W0 = area(bare.filter(flat)), W1 = area(mine); if (Math.abs(W0 - W1 - hole) > 0.01) bad('the building\'s own wall is ' + W1.toFixed(2) + ' of ' + W0.toFixed(2) + ' there, and the hole behind a shop is ' + hole.toFixed(2));
        const shade = {}; bare.filter(flat).forEach(t => t.v.forEach((q, k) => { shade[q[1] < h / 2 ? 0 : 1] = t.c.slice(k * 3, k * 3 + 3); }));
        if (!mine.every(t => t.v.every((q, k) => [0, 1, 2].every(m => Math.abs(t.c[k * 3 + m] - (shade[0][m] + (shade[1][m] - shade[0][m]) * q[1] / h)) < 1e-4)))) bad('the building\'s own wall is not shaded there as it is with no shop');
        /* a straight look in at (x, y): how far toward the person the first face is */
        const inTri = (t, i1, i2, x, y) => { const [A, B2, C2] = t.v, d = (B2[i1] - A[i1]) * (C2[i2] - A[i2]) - (C2[i1] - A[i1]) * (B2[i2] - A[i2]); if (Math.abs(d) < 1e-9) return null;
          const s = ((x - A[i1]) * (C2[i2] - A[i2]) - (C2[i1] - A[i1]) * (y - A[i2])) / d, t2 = ((B2[i1] - A[i1]) * (y - A[i2]) - (x - A[i1]) * (B2[i2] - A[i2])) / d; return s >= -1e-9 && t2 >= -1e-9 && s + t2 <= 1 + 1e-9 ? [s, t2] : null; };
        const look = (x, y, i1, i2, i3, L) => { let best = -Infinity; (L || body).forEach(t => { const q = inTri(t, i1, i2, x, y); if (q) best = Math.max(best, t.v[0][i3] + q[0] * (t.v[1][i3] - t.v[0][i3]) + q[1] * (t.v[2][i3] - t.v[0][i3])); }); return best; };
        const ow = (p.w - 2 * SH.end - 2 * SH.pier) / 3; ['first window', 'second window', 'door'].forEach((n, k) => { const x = -p.w / 2 + SH.end + ow / 2 + k * (ow + SH.pier) + 0.06 * ow, ys = [0.3, 0.8, 1.2, 1.55, 1.64], shut = ys.filter(y => !(look(x, y, 0, 1, 2) < (k === 2 ? -0.2 : 0)));
          if (shut.length) bad('something stands across its ' + n + ' ' + shut.map(y => y + ' up').join(', ') + ', before the room'); });
        /* the sign: all that stands out from the wall as far as a letter's face, cut at the gaps between letters, each read on five by seven */
        const cell = 0.02, ink = new Set(), z1 = SH.deep + 0.09; body.forEach(t => { if (!t.v.every(q => Math.abs(q[2] - SH.deep - 0.095) < 0.004 && q[1] > SH.crown + 0.2)) return; const xs = t.v.map(q => q[0]), ys = t.v.map(q => q[1]);
          if (t.w[2] < 0.9) return; for (let X = Math.ceil(Math.min(...xs) / cell); X <= Math.max(...xs) / cell; X++) for (let Y = Math.ceil(Math.min(...ys) / cell); Y <= Math.max(...ys) / cell; Y++) if (inTri(t, 0, 1, X * cell, Y * cell)) ink.add(X + ',' + Y); });
        const letter = r => { const far = (m, n) => [...m].filter((q, k) => q !== n[k]).length, all = [].concat(...Object.keys(LETTERS).map(k => [[k, far(r, LETTERS[k])], ['?', far(r, LETTERS[k].split('/').map(q => [...q].reverse().join('')).join('/')) + 0.5]])).sort((m, n) => m[1] - n[1]); return all[0][1] <= 7 ? all[0][0] : '?'; };   /* the letter it is nearest, unless it is nearer one written backwards */
        const cols = [...new Set([...ink].map(k => +k.split(',')[0]))].sort((m, n) => m - n), runs = []; cols.forEach(X => { const r = runs[runs.length - 1]; if (r && X - r[1] <= 2) r[1] = X; else runs.push([X, X]); });
        const all = new Set([...ink].map(k => +k.split(',')[1])), rows = []; for (let Y = Math.min(...all); all.has(Y) || all.has(Y + 1); Y++) rows.push(Y);   /* the letters, from their feet up to the first gap: a mark over one is read by test/lib/walkin-front.js */
        const lo = rows[0], hi = rows[rows.length - 1], plain = p.name.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), read = runs.map(([m, n]) => [6, 5, 4, 3, 2, 1, 0].map(r => [0, 1, 2, 3, 4].map(c => ink.has(Math.round(m + (n - m) * (c + 0.5) / 5) + ',' + Math.round(lo + (hi - lo) * (r + 0.5) / 7)) ? '#' : '.').join('')).join('/'));
        const word = read.map(r => letter(r)).join(''); if (word !== plain) bad('its sign reads "' + word + '", and its name is ' + p.name + (process.env.SHOW ? ' ' + read.join(' ') : ''));
        /* the marks on its stucco, drawn on the face that looks out and not on the others; the tiles lying on its roof, closed at the eave, and not drawn underneath */
        const parts = T.t3FrontParts({ pts, wall: '#D8B98A', cap: '#C9A877', h, tiles: [], roof, fronts }), marks = parts.filter(q => q.skin === 'out').length, near = body.slice(end).filter(t => t.v.every(q => q[2] > SH.deep + 0.0025 && q[2] < SH.deep + 0.0142 && q[1] > 0.4)), out = near.filter(t => t.w[2] > 0.9).length;
        if (marks < 300 || out < 2 * marks) bad(out + ' triangles of its ' + marks + ' marks face the street, and each mark has two'); if (near.length > out) bad((near.length - out) + ' triangles of its marks face where nobody can see');
        const zo = SH.deep + SH.over, eave = h + SF.eave, slope = z => eave + (zo - z) / (zo + SH.back) * p.rise, over = body.filter(t => t.v.some(q => q[1] > eave - 0.05));
        const ends = over.filter(t => t.w[2] > 0.72 && t.v.every(q => q[2] > zo + 0.03)).length; let gaps = 0, n0 = 0; for (let k = 0; k < 40; k++) { const x = (k + 0.5) / 40 * p.w - p.w / 2; [0.5, 0.1, -0.4, -0.85].forEach(z => { n0++; if (!(look(x, z, 0, 2, 1, over) > slope(z) + 0.02)) gaps++; }); }
        if (ends < 30 * p.w) bad('its roof tiles are open at the eave: ' + ends + ' triangles close them, and there are ' + 30 * p.w + ' or more'); if (gaps > n0 / 3) bad('its roof has no tile over ' + gaps + ' of ' + n0 + ' places');
        const under = over.filter(t => t.w[1] < -0.5 && t.w[2] < 0.3 && t.v.every(q => q[2] < zo - 0.1 && q[2] > 0.1 - SH.back && q[1] > slope(q[2]) - 0.1)).length; if (under > 60) bad(under + ' triangles under its roof tiles are drawn, where nobody can see');
        const big = parts.filter(q => q.s === 'box' && Math.abs(q.w - p.w) < 1e-6).map(q => q.c), clay = parts.filter(q => q.s === 'cyl' && q.h > p.w).map(q => q.c); if (!big.includes(wall)) bad('its wall is not the colour it says, ' + wall); if (!clay.includes(T.shadeHex(tile, -0.1))) bad('its ridge is not the colour it says, ' + tile);
        const lit = [].concat(...M.filter(([k]) => k.userData.lit).map(([, t]) => t)); if (!M.some(([k, t]) => k.userData.glass && t.length)) bad('no glass'); if (!lit.some(t => t.v.every(q => q[2] < -0.3 && q[1] > SH.crown - 0.1))) bad('no light under its room\'s ceiling'); if (!lit.some(t => t.v.every(q => q[2] > SH.deep))) bad('its lantern is not lit');
        const cost = count(M) - bare.length, most = 15000 + 3400 * p.w; if (cost > most) bad('it costs ' + cost + ' triangles, and one ' + p.w + ' wide is held to ' + most); else said.push('a shop ' + p.w + ' wide with ' + p.name.length + ' letters costs ' + cost + ' triangles'); }); }
    if (!shops) F.push('no shop was built here');
  } else F.push(T.label + ' has no T3FRONT.arch, niche, portal and gate, or no T3F, T3CREST, ' + MEASURE.join(', ') + ' to measure them by, so no arch, niche, portal or crest can be built');
  if (!F.some(f => FRONTS.some(k => f.startsWith(k[0])))) said.push(FRONTS.length + ' buildings with fronts, every kind of piece, each its building as it is with none and its fronts after it in the same one mesh, on the floor, out from its own sides and within their ends, the entrance block as tall as its lift');
  F.forEach(f => console.log('FAIL: outlines: ' + f));
  if (!F.length) console.log('OK: outlines in plain node: ' + said.join('; '));
  return F.length ? 1 : 0;
}
module.exports.nodeCheck = nodeCheck; module.exports.LETTERS = LETTERS;   /* the pictures by hand, for every check that reads a sign */
if (require.main === module) process.exitCode = nodeCheck(process.argv.slice(2));
