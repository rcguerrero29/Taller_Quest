# The vocabulary — Toño's ledger

*Opened 2026-09-09 at the owner's word: a new persona who makes sure every tag for the stories,
buildings and graphics can be reused for custom games — more precisely, an open-world
template.*

**This file is the register of the words**, not of the code. A tag — a tile `kind`, a glyph, a
chapter field, a seam name — is the joint between the shared `engine/` and a per-game content pack.
If the vocabulary is Meridian's, the template is a lie however good the engine is.

Read it before proposing any tag. Append to it whenever you find a word that does not travel,
**whether or not anyone is going to fix it today** — the register is the deliverable; a fix is a
ticket.

Everything below was verified against the code on 2026-09-09 by three agents working in parallel,
and the sharpest claims were re-checked by hand. Line numbers are as of that day.

---

## The two rules

They came from two people who never spoke to each other, about opposite halves of the problem, and
they turned out to be the same rule: **describe the mechanism, not the meaning.**

**1 · Name the geometry, not the noun** — for anything that gets drawn. It is a `kind` only if you
can finish this about every tile that will ever carry it, without using the object's name:

> *"This is a **box / billboard / floor paint**, it stands **N tiles** tall from its feet, it is
> **solid / walkable**, and it shows art on **four faces / two / one**."*

Four answers, one tag. If you cannot answer all four it is a **label**, not a kind — put it in a
different field, because `kind` is what the renderer obeys and a label it silently ignores.

**2 · Write it for a world with no lesson and no career** — for anything with words. Fill the field
in for a game about something else entirely. **If the honest value is blank, or a borrowed lie, the
tag is Meridian's word, not the template's.**

| Passes rule 2 | Fails rule 2 |
|---|---|
| `tags` · `chapter` · `need` · `late` · `season` · `ok/mid/bad` | `role` · `industry` · `concept` · `codex` |

**3 · One part, one name; one name, one part.** See *Collisions* below. This is not a style
complaint: it is why nobody can write a validator, a form, or a document that says what a tag *is*.

---

## The inventory

| Category | Defined in | Size |
|---|---|---|
| Solid glyphs | `engine/engine.js:48` `SOLID`, extended by pack `SOLIDX` | 17 + 24 Meridian + 5 town; the engine's own grew to 23 on 2026-10-29 (the kitchen wall's six) and to 25 on 2026-10-30 (a kitchen column `◧` and the closet `⎕`), and to 30 on 2026-12-08 (the street's five, `⫯ ◡ ⚱ ⨅ ⊺`), registered below |
| Door glyphs | `engine/engine.js:51` `DOORSET` (default `"+ELO"`), pack `DOORS` | 4 / 9 / 8 |
| Tile `kind` | `engine/engine.js:1327–1355`, merged with pack `TILEMETA` at `:1356` | 16 |
| Tile flags | same block | `lift` `stand` `light` `win` `awn` `vary` `box` |
| Critter `kind` | `engine/engine.js:639–644` (+`1491`, `1590`) | 6, **closed** |
| Animal slots | `engine/engine.js:1684` `ANIDEF` | 4, **closed** |
| Dog commands | `engine/engine.js:4599–4612` | 5, **closed** |
| Decal `kind` | `engine/engine.js:1398–1403` | 2, **closed** |
| Decor `deco` | `DECODRAW` + pack `DECOART` | 2 + 8 |
| Fiesta prop `kind` | `content/meridian/config.js:147–152` | 3, **closed** |
| Swag `mount` | `engine/engine.js`, grep `WHERE A STRING HANGS` (the words: `SWAG_MOUNTS`) | 3, **closed**: `poles` (default) · `wall` · `ceiling`; an unknown word hangs on poles and is a red in `test/engine.smoke.js` — registered below |
| Swag `reach` | `engine/engine.js`, grep `HOW FAR A WALL STRING HANGS DOWN ITS WALL` (the range: `SWAG_REACH`) | a number, `0`–`32`; unset is where a wall string always hung; read on a `wall` string only; anything else hangs as if unset and is a red in `test/engine.smoke.js` — registered below |
| Shape `open` | `engine/shapes.js`, grep `HOW FAR A THING IS OPEN` (`openOf`) | a number, `0`–`1`; unset, `0` and anything not a number are shut, past `1` is `1`; read by the fridge and the kitchen wall's pieces with a door or a drawer — registered below |
| Part keys | `engine/engine3d.js`, grep `THE ONE LIST OF WHAT A PART MAY SAY` (`PARTKEYS`) | 22, each with its kind: `s` shape · `leaf` which leaf shape, when `s` is `leaf` · `x y z` place · `w h d r rt rb t` size · `arc rx ry rz` angle · `sx sy sz` stretch · `c cb` colour · `a` glass; the one list every reader of parts takes its keys from, and `cb`, a second colour by height, added 2026-11-08 — registered below |
| Kitchen kinds and rows | `engine/kitchen.js` `KITCHEN` | 7 kinds, **closed and only ever added to**; 3 rows (`upper` `counter` `lower`) and `tall`; 3 fullnesses (`room` `almost` `full`, 2026-10-30); 4 finishes (`wood` `white` `violet` `grey`, 2026-10-30, **only ever added to**), `unfinished` (`counter`), `most` (40) and the rules (`add` `move` `canMove` `moveTo` `remove` `paint` `paintAll` `compact`), with `gaps` (sprint 5) — registered below |
| Kitchen layout | pack `KITCHENWALLS` (by room) or `kitchenLay(room, layout)`; `engine/engine.js`, grep `THE KITCHEN LAYOUT` | `wall` `free` `places` `page` `store` `gaps` `things` `keep`; a place's `kind` `row` `col` `name` `full` `finish` `id`; a thing's `id` `n` `name` `parts` `stand` `pic`; **closed**: any other key refuses the layout whole, and a thing off its list is refused whole — registered below |
| Map drawing and zoom | pack `PLANDRAW` (by world), `PLANZOOM`; `engine/engine.js`, grep `A WORLD'S OWN DRAWING OF ITS MAP` | `PLANDRAW`: a function `(g, m)` per world id, called in place of the engine's tiles for that world's panel of the map, `m` closed: `world` `rows` `W` `H` `outlines` `s` `zoom` `you` `lang` `mark` `directory()` (the last two `mq-v380`); `PLANZOOM`: `true` or `{max}`, held to `1.5`–`6` (unset 3); unset is today's map and no zoom — registered below |
| Map directory look | pack `PLANDIRECTORY`; `engine/engine.js`, grep `THE DIRECTORY LOOK OF THE MAP` | `true` (every place) or a list of place ids; turns `PLANZOOM` on unless the pack says it; reads the tile kinds `wall` `facade` `water` `road` (new, only read here) `nature` `tree` `fence` `stair` and the engine's `≈` road and `-` crossing; unset is today's map — registered below |
| Map page | pack `PLANPAGE` (by world); `engine/engine.js`, grep `A PAGE OF ITS OWN ON THE MAP` | `{}` or `{zoom}` per world id, `zoom` a number from `1.5` to `6`; standing in that world, the map is that world alone; unset is today's map — registered below |
| Camera zoom | pack `CAMZOOM`; `engine/engine.js`, grep `THE CAMERA'S ZOOM` | `true` or `{min, max}`, each a number held to `0.4`–`2`; unset is no zoom — registered below |
| Outfit | a look's `outfit`; pack `OUTFITTAKE`; `engine/engine.js`, grep `THE OUTFITS A WORLD TURNS ON` | `formal` for every world · `apron` on request, only where the world's `OUTFITTAKE` names it · every other word the everyday clothes; a list written wrong turns nothing on and is told once at boot, `CRIT outfit: …` in the console — registered below |
| Body | pack `BODYTAKE`, `BODYREST`; `engine/engine3d.js`, grep `THE JOINTED BODY` (`SKELETONS`, `BODYNEAR`) | 1 skeleton, **only ever added to**: `person`, 19 joints (`hips spine chest neck head`, `shoulder elbow wrist` and `upleg knee ankle toe` each `_l` `_r`); turned on only where `BODYTAKE` names it; unset is the card — registered below |
| Starting body | `engine/engine3d.js`, grep `THE STARTING BODIES` (`BODYSTART`, `bodyStart`, `bodyStartSet`) | what a person's body is drawn from before any of his choices: `today`, first and the only one drawn unless a check or the page's console says another, `quiet` and `fuller` (each a shaped trunk, legs in one piece, a sneaker); **no pack, look or save says one**; a name the table does not have is `today` |
| Panel | pack `PANELTAKE`; `engine/engine.js`, grep `THE CUSTOMIZING PANEL A WORLD TAKES FROM THE ENGINE` | 1 panel, **only ever added to**: `creator` (the creator at a new game, the barber's chair and a closet, opened as a modal dialog the engine builds); taken only where `PANELTAKE` names it; unset is the creator as before; a list written wrong takes nothing and is told once at boot, `CRIT panel: …` — registered below |
| Building outline | pack `OUTLINES` (by world); `engine/engine.js`, grep `BUILDINGS FROM OUTLINES` (the rules: `outlineFaults`) | 6 keys, **closed**: `pts` (corners in tile units, each on a whole or half tile, three or more, none repeated, inside the world, enclosing something, not crossing itself) · `wall` · `cap` (`#rrggbb`) · `h` (tiles, above nought) · `roof` (mq-v329; an object, its `kind` **closed**, 5: `flat` with `wall` 0.05–0.6 or (mq-v357) `ledge` `{out` 0.05–0.6, `thick` 0.1–0.6`}`, never both · `hip` `rise` 0.1–3, on a rectangle along x and y · `gable` `rise` 0.1–3 and `along` (`x` or `y`, on such a rectangle) or (mq-v358) `ends` (a side, 0–3, on any four corners that turn the same way), never both · `tower` `rise` 0.2–6, on a convex ring · `sections` (mq-v359) `sections`, a list of 1–12 (`OLSECTMAX`), each `{pts` (four corners, each on a whole or half tile, none repeated) `kind` (`gable` or `hip`, **closed**) `rise` `c`?, and a gable's `along` or `ends}`, each on its own corners as its kind takes them and within the ring, sections free to cross; each may say `c`) · `fronts` (mq-v330; a list, a front's keys **closed**, 6: `edge` · `pieces` · `trim` · `upper` · `urns` · `tiles` (mq-v334); a piece's `kind` **closed**, 8, each with its width `w`: `bay` (`awn` `canopy` `shutter` `lamp` `display`) · `gate` (`lift`, `c`, `crest` mq-v335) · `fan` · `arch` (mq-v334; `awn` `display`) · `niche` (mq-v335; `c`) · `portal` (mq-v335; `c`), `shop` (mq-v386; `name`, `rise`, `c`, `roof`) · `wall`; a `display` (mq-v331) one of 6, **closed** (`FRONTDISPLAY`): `clothes` `shoes` `sport` `bags` `jewellery` `cafe`); stamps the engine's reserved solid letter `▓` on plain floor (`.`) only, never on a door, a portal, a spawn or a stop, and two outlines may not overlap; a declaration with any fault stands nothing and is told at boot, `CRIT outline: …`, each rule a red in `test/engine.smoke.js` and, without a browser, `test/lib/outlines.js` (2026-12-05; roofs and fronts from 2026-12-07) |
| Shop walked into | `walk` on a `shop` piece of a front (`OUTLINES`); `engine/engine.js`, grep `A SHOP WALKED INTO` (the rules: `olWalkFaults`; what is read of it: `olWalks`) | 16 keys, **closed** (`WALKKEYS`): `deep` · `door` · `keeper` · `things` · `h` · `top` · `above` (mq-v420; **closed**, 3: `plants` `panels` `windows`; only on a flat `top`) · `windows` · `awn` · `floor` · `inner` · `wood` · `doorway` (mq-v403; an object, its keys **closed**, 2: `c`, `#rrggbb`, and `mark`, **closed**, 7, `WALKPORT.marks`: `key` `stamp` `brush` `book` `hammer` `wrench` `gate`) · `wide` (mq-v413; 1 or 2) · `count` (mq-v417; a whole number from 0 to 99, or a function that answers one) · `lamp` (mq-v417; `true` or `false`, or a function that answers one). A thing: `kind`, `at`, `w`, `d`, `goods`; `kind` **closed**, 9 (`WALKTHING`): `counter` `shelf` `table` `rail` `form` `hooks` `mirror` `frame` `stand`; `goods` **closed**, 14 (`WALKGOODS`): `bread` `cakes` `shirts` `trousers` `dresses` `handbags` `backpacks` `marketbags` `lamps` `candles` `notebooks` `paper` `pens` `cards`; what a thing made for some of them takes, **closed** (`WALKHOLDS`): `rail`: `shirts` `trousers` `dresses` `handbags` `backpacks` `marketbags`; `form`: `shirts` `trousers` `dresses`; `hooks`: `handbags` `backpacks` `marketbags`; `mirror`: nothing; `frame`: `lamps`; `stand`: `cards`; `top` **closed**, 4: `tiles` `ledge` `steps` `timber`; `windows` **closed**, 2: `arches` `square` (`WALKLOOK`). Read by the squares, the bump and the two-key steps; the 3D camera (`t3WalkIns`), from mq-v400 |
| Shop that opens soon | `soon` on a `shop` piece of a front (`OUTLINES`), never beside `walk`; `engine/engine.js`, grep `A SHOP THAT OPENS SOON` (the rules: `olSoonFaults`; what is read of it: `olSoons`) | 9 keys, **closed** (`SOONKEYS`): `door` · `goods` · `deep` · `h` · `windows` · `top` · `awn` · `wood` · `board`; `goods` **closed**, 2 (`SOONGOODS`): `beauty` `clothes`; `windows` and `top` a pair, **closed**, 2 (`SOONLOOK`): `arches` with `tiles` (the default) · `glass` with `flat`; `board` with `glass` only; the 3D camera's alone, from mq-v414 — registered below |
| Words of a shop that opens soon | pack `OPENSOON`, one object for the whole game; `engine/engine.js`, grep `A SHOP THAT OPENS SOON` (the rules: `olSoonWords`; what is kept of it: `SOONWORDS`) | 2 keys, **closed**: `label` (two lines, painted top to bottom, each 1–14 capitals, marked ones too, numbers and spaces) · `say` (one sentence for each language of the game and no other, 1–100 characters, none of them a control or format character, `{name}` where the shop's name goes); asked for only where a front opens soon or it is declared; plain text, never markup and never a function; from mq-v414 — registered below |
| Portal `mark` | `engine/engine.js:2919` | 1 named |
| Structure stood in a world | pack `STRUCTURES` (by world); `engine/engine.js`, grep `STRUCTURES STOOD IN A WORLD` (the rules: `structFaults`) | 5 keys, **closed**: `shape` (a structure of the shape library by name: `porch` · `arcade` · `canopy` · `pergola` · `planterBed`) · `x` `y` (the middle of its footprint, on a whole or half tile) · `turn` (0–3, quarter turns of its front, 0 facing down the rows) · `set` (only the settings its shape lists: a porch `side` `wall` `finials`, an arcade `depth` and `join`, a canopy `name` (written on its board in 3D from mq-v381), `palm` (true or false, from mq-v384: a small palm on the board after the name's first word), `rise` (0 to 2 tiles higher) and `join`: both from mq-v382, `[left,right]`, each null or `{out, back?}` for an arcade (3 and 1.5 at most), `{out, rest?}` for a canopy (3 and 2 at most; `rest` from mq-v383), carried on to the building there or refused, a canopy also when its piers miss the roof or its beams come lower than the top of any building under them, and any structure that closes the last way through another (mq-v384), a planter bed `plant`, a pergola none); each structure says its `span` and where it stands, `at`, **closed**, 3: `walkway` · `front` · `ground`; stamps the reserved solid letter `▒` only where a post or pier itself would stop a person; drawn by the 3D camera only (mq-v356); a declaration with any fault stands nothing, `CRIT structure: …`, each rule a red in `test/lib/structures-seam.js` (mq-v354) |
| Tree stood in a world | pack `TREES` (by world); `engine/engine.js`, grep `TREES STOOD IN A WORLD` (the rules: `treeFaults`) | a tree, 5 keys, **closed**: `x` `y` (a whole tile of plain floor, no place a person is stood on) · `turn` (0–3, may be left out) · `always` (the look it wears with the seasons off) · `looks` (one or more, by a name of the pack's own); a look, 3 keys, **closed**: `file` (a plant file of the page's own, its address ending `plants/<kind>.json`) · `from` `to` (`[month, day]`, both days in it; the looks cover the year once, no day in two); 24 trees a world at most; stamped as the reserved letter `♣` |
| World with a sky and an open ground of its own | pack `SKYLOOK`; `engine/engine.js`, grep `THE SKY OVER A WORLD` (the rules: `skyFaults`) | an object keyed by the pack's own world ids; each says `sky`, `ground` or both, **closed**. `sky`: `#rrggbb`, or an object of hours, **closed**, 3: `day` `evening` `night`, `day` required. `ground`: `#rrggbb` | `test/lib/skylook.js` |
| World whose visitors stand as bodies | pack `VISITTAKE`; `engine/engine.js`, grep `WHICH WORLDS GIVE THEIR VISITORS BODIES` (the rules: `visitFaults`; who is one: `visitorOf`) | a list of 1 to 40 of the pack's own world ids, none twice, each alone or with `:shops` after it for the visitors in its walk-in shops only (mq-v417), in a pack whose `BODYTAKE` takes `person`; a fault anywhere turns the whole list off, `CRIT visitors: …`; unset, every visitor is a card; drawn by `engine/engine3d.js`, grep `THE VISITORS' BODIES`; held by `test/lib/visitors.js` (mq-v403) |
| Motorbike parked in a world | pack `BIKEAT` (maps.js, one object); `engine/engine.js`, grep `THE MOTORBIKE PARKED IN A WORLD` (the rules: `bikeFaults`) and `THE MOTORBIKE AT BOOT` (`bikeBoot`, `BIKEPARK`) | 5 keys, **closed**: `world` (a world the pack lays) · `x` `y` (a whole tile of plain floor, no place a person is stood on, off the tram's rails and stops, with plain floor beside it) · `turn` (0–3, quarter turns of its front, 0 facing down the rows, as a structure's) · `way` (a colourway of the shape library's motorbike by name; left out, its first); read once at boot (mq-v361): a declaration with any fault parks nothing and says one warning, the first fault's, `CRIT bike: …`; a game with no 3D camera parks nothing and says so (`CRIT bike: camera: …`) until the flat cameras' slice; drawn in the 3D camera alone (mq-v362; `engine/engine3d.js`, grep `THE MOTORBIKE PARKED IN 3D`, `t3Bike`): one mesh of the library's on the middle of its square, turned as `turn` says, lit by the hour, nothing lit of its own and no shadow yet; nothing in the flat cameras yet; in the way in the 3D camera alone (mq-v364; `engine/engine.js`, grep `THE MOTORBIKE IN YOUR WAY`, `bikeInWay`, asked by the step only): a step into its square turns you where you stand; each rule a red in `test/lib/bike-seam.js`, the boot in `test/lib/bike-boot.js`, the 3D in `test/lib/bike-3d.js` |
| Line to learn | pack `LINES` (`{v:1,sets,lines}`); `engine/lines.js` (the rules: `lnFaults`), loaded only for a pack that declares `LINES` | a line, 9 keys, **closed**: `id` · `learn` (`ja` · `es` · `en`) · `parts` (1 to 16 of `[writing, sound]`, the sound in Latin letters) · `mean` (`{en,es}`) · `tone` (`formal` · `polite` · `casual`) · `area` (`{en,es}`, may be left out) · `say` (may be left out) · `pieces` (may be left out; 1 to 16, mq-v411: the line taken apart); a piece, 5 keys, **closed**: `writing` · `sound` (Latin letters, one at least) · `say` (may be left out) · `mean` (`{en,es}`) · `does` (`{en,es}`, what it does there), all together the line's own writing and sound; `find` (may be left out; mq-v412, only on a line of 2 pieces or more: its question), 2 keys, **closed**: `ask` (`{en,es}`) · `piece` (the `writing` of the one piece that answers, and no other piece with those same letters); a page (`sets`), 4 keys, **closed**: `id` · `learn` · `name` (`{en,es}`) · `lines` (1 to 40 ids); a bad line is refused alone and a bad page alone, `CRIT lines: <rule>: …`, the rules `kind` · `key` · `id` · `learn` · `tone` · `count` · `text`; shown with `linesDoc(page)` or `lineBlock(line)`; held by `test/lib/lines.js` |
| Page beside the world | pack `DOCS[id].beside`; `engine/kitchen-room.js`, grep `A PAGE THAT ASKS TO STAND BESIDE THE WORLD` (`docBeside`, `kitBeside`) | exactly `true`; left out, the page stands where every page does; beside the world on a window 1160 wide or more, and never for a page handed over in a quest; held by `test/lib/moments.js` (mq-v396) |
| Moment to decide | pack `MOMENTS` (`{v:1,list}`); `engine/moments.js` (the rules: `moFaults`), loaded only for a pack that declares `LINES` and `MOMENTS` | a moment, 7 keys, **closed**: `id` · `world` · `learn` · `start` · `cast` (`{name:{en,es}}`, may be left out) · `note` (`{en,es}`, may be left out) · `steps` (1 to 48, mq-v410; 12 before); a step, 9 keys, **closed**: `id` · `clock` (`"8:06"`) · `ask` · `say` (`[who,to,line]`) · `board` (`[line,{en,es}]`) · `tell` · `show` (`burned` · `on-bench` · `bread-out` · `answered`) · `at` (`[who,x,y]`) · `choices` (0 to 4); a choice, 3 keys, **closed**: `to` · `say` · `act`; a bad moment is refused alone, `CRIT moments: <rule>: …`, the rules `kind` · `key` · `id` · `learn` · `world` · `who` · `line` · `clock` · `square` · `show` · `count` · `text` · `way`; shown with `momentDoc(id)`, and a room's art asks `momentShows(name)`; whoever `at` gives another square after a choice walks there; while learning is on (`LEARN`) the page after a choice shows its line (mq-v411); held by `test/lib/moments.js` (mq-v396) |
| Lesson | pack `LEARN` (`{v:1,areas,places,school,list}`); `engine/learn.js` (the rules: `lrFaults`), loaded only for a pack that declares `LEARN`; `engine/engine.js`, grep `ONE GATE FOR EVERY LESSON` (`lessonShut`) | a table, 5 keys, **closed**: `v` · `areas` (1 to 8, `{name:{en,es}}`) · `places` (`{en,es}`, may be left out) · `school` (`order`, ids; `at`, `{world,who}`, may be left out) · `list` (60 at most); a lesson, 11 keys, **closed**: `id` · `opens` (its page of `DOCS`, where that is not the id) · `pages` (12 more at most) · `area` · `at` (`{world,who}`) · `minutes` (1 to 60) · `name` `place` (40 letters) `teaches` (90), each `{en,es}` · `marks` (3 at most, `{world,x,y}`) · `first` (4 ids at most); a bad lesson is refused alone and its pages stay shut, `CRIT learn: <rule>: …`, the rules `kind` · `key` · `id` · `page` · `area` · `at` · `minutes` · `text` · `square` · `first` · `order` · `count`; the choice is kept as the letter `1` under the pack's prefix and `learn`, never in the save; held by `test/lib/learn.js` (mq-v405) |
| Lot a crew builds on | pack `CREWLOTS` (a list) and `CREWBUILDS` (`{v:1,builds}`); `engine/crew-builds.js` (the rules: `crewFaults`), loaded only for a pack that declares `CREWLOTS` | a lot, 9 keys, **closed**: `id` · `world` · `x` `y` `w` `h` (plain floor, 4 by 4 at most) · `step` (the open square right beside it, from an edge, a player is set down on) · `crew` (who builds, a person standing in that world) · `builds` (ids); a build, 5 keys, **closed**: `id` · `name` · `tell` (each `{en,es}`) · `stages` (2 to 6, each `parts`, `temp`, `say`, `word`) · `retired` (exactly `true`); a part says only what the shape builder reads (`PARTKEYS`), in 5 shapes: `box` · `sph` · `cyl` · `cone` · `torus`; a bad build is refused alone and a bad lot removed alone, `CRIT crew: <rule>: …`, the rules `kind` · `key` · `id` · `shape` · `colour` · `count` · `size` · `place` · `text` · `floor` · `who` · `way`; while a build stands its whole lot is shut with the reserved letter `▒`; the build is drawn in the 3D camera alone, for now; the choice is kept in the save as `cb`; each rule a red in `test/lib/crew-builds.js` (mq-v392) |
| Way out ridden through | pack `PORTALS[world][letter].ride` (mq-v377); `engine/engine.js`, grep `THE MOTORBIKE ACROSS A WORLD'S EDGE` (`bikeWaysBoot`, `bikeWay`, `BIKEWAYS`; the landing's square asked by `bikeTile`, the parking rules' own) | exactly `true`, **closed by default**: a way out that says nothing is not ridden through; read once at boot, only where a motorbike is parked; refused, with one warning each (`CRIT bike: <rule>: …`), under `ride` (anything but `true`) · `edge` (a door, a stair, a letter nobody walks on, plain floor, or a square of it off the world's outer rows and columns) · `land` (a landing in no world, on no whole square, or on a square a parked motorbike may not stand on); a way out laid by where it stands (`PORTALSAT`) is never ridden through; held by `test/lib/bike-3d.js` sentence 21 and `test/lib/bike-seam.js` |
| Motorbike's own points and pose | on the shape, `engine/shapes.js` (`motorbike.points`, `.gripR`, `.front`, `.wheels`; mq-v394); read by `engine/engine3d.js`, grep `WHAT A MOTORBIKE SAYS ABOUT ITSELF` (`t3BikeModel`, `t3RidePose`) | `points`: `seat` · `grip_l` `grip_r` · `peg_l` `peg_r` · `cover` `cover_front` `cover_side` (the cover behind the seat: its top, its front edge, its left side) · `axle_front` `axle_rear`; `gripR`, a grip from its middle; `pose`, a table a model may leave out: the rows of `SITPOSE` (`tilt` · `elbow` · `back` · `straight` · `fore` · `tuck` · `lean` · `look` · `neck`), `hold` (`seated` · `stand`), `walk` · `on` · `off`; what it leaves out is the common setting. A row by build: `mid` · `less` · `more` (height) · `wide` · `both` · `held`, or one number for everybody. Held by `test/lib/rider.js` sentence 5 (`docs/NEW-WORLD.md`, *A motorbike of another shape*) |
| Who steps diagonally | pack `DIAGTAKE`; `engine/engine.js`, grep `DIAGONAL STEPS` (`DIAGS`, `DIAGON`, `diagMay`) and, for which way the motorbike points, `THE WAY THE MOTORBIKE FACES` (`bikeFace`) | a list, **only ever added to**: `player` (the person you steer, on foot, mq-v388), `motorbike` (the motorbike he rides, mq-v395); each alone or both; unset is four ways, as before; a list written wrong turns nothing on and is told once at boot, `CRIT diag: …`; held by `test/lib/diagonal.js` — registered below |
| Plant dials | pack `PLANTDIALS`; `engine/engine3d.js`, grep `THE PLANT DIALS` (the ranges: `PLANTDIALRANGE`) | exactly `true` turns on 3 dials, **closed**: `leaves` (0.25–2 times every cloud's count) · `trunk` (0.5–1.5 times as thick) · `branches` (0–4 extra); anything else leaves them locked, and a dial asked for changes nothing and says so (2026-12-06, 2026-12-07) |
| Plant part kinds | a plant file's parts, `content/<world>/plants/<kind>.json`; `engine/engine3d.js`, `PLANTPRIM` and `PLANTKEYS` | the five primitives (`box` `sph` `cyl` `cone` `torus`) and two of a plant's own, **closed**: `leaf` (one leaf of a named shape) · `leaf_fill` (a cloud of them, `mode` `shape` `count` `seed` and the rest); each kind's keys listed and nothing else taken; where each leaf shape is used is the world's own record, `content/<world>/leaf-uses.json`, compared by `scripts/leaf-uses.js --check`; a world with no plants folder keeps none, which today is every world |
| Chapter ids | `content/meridian/config.js:209–248` | 6 |
| World ids | `content/meridian/maps.js:3` | 12 |
| Answer grade `r` | `engine/engine.js:3174–3189` | `ok` `mid` `bad` |
| Hair `style` | `engine/engine.js:2426–2527` | 18 (a pack uses 7) |
| Doc `tmpl` | `content/meridian/docs.js` | 7 bare numbers, no registry |
| Doc block kinds | `engine/engine.js`, grep `function docRender` | 13 (`h p note red blank kv t q btn sel form docs art`) |
| Doc `art` modifiers | same block | `aspect` `wide` `cap` `grab` — `grab` added 2026-09-23, registered below |
| Pack seams | 40 `typeof X!=="undefined"` guards in `engine/engine.js` | see NEW-WORLD.md |

### What is genuinely reusable

Glyph→meaning really is data. `SOLIDX`, `DOORS`, `DOORLOOK`, `TILEMETA` (`lift`/`kind`/`win`/`awn`),
`MAPCOL`, `MAPDOT`, `TOWNLBL`, `TILEART`/`TILEART_SIDE`, `DECOART`, world ids, portal keys, NPC
letters, `PLACES`, `STOREPFX`, the `SEASONS` key set, `BUILDTPL` part ids, and the `ok/mid/bad`
grade. **A second world proves it:** its `art.js` adds one glyph with a `TILEMETA` row
and no engine change at all.

---

## The leak register — tags that look universal and are not

*This is the part of the file that earns its keep. A second game breaks on exactly these.*

**2026-09-10 — the register stopped guessing.** Every leak L1–L15 was found by *reading code*, and
nobody had ever built a second game to check which one a real pack hits first. So one was built: five
tiles, two people, one room, booted against the unmodified engine, driven through a quest, and run
against the shared suite. **The order it hit them is not the order they were written in.**

| | |
|---|---|
| **Blocks a five-tile pack** | `L7` `L11` `L13` — and `L16`, which is hit *first* and was not on the register at all |
| **Annoys** | `L1` `L2` `L6` `L10` `L14` |
| **Never tripped at that size** | `L3` `L4` `L5` `L8` `L9` |
| **Already fixed, register was stale** | `L12` |

Three corrections came out of it, and they matter more than the ranking: **`L12` was fixed in the
engine and the register never said so**; **the fix is still forbidden by the shared suite**, which is
a failure mode this file had not seen — *a leak can be closed in the engine and stay shut by the
gate*; and **the first thing a new pack actually hits (`L16`) was unregistered**, because it lives in
a default rather than in a name.

### L1 · The engine carries Meridian's alphabet
`engine/engine.js:1329–1355` pre-assigns about **thirty glyphs** — `# B Q Z D K T A S H I W V F G C
X P J ~ ^ 1 ⊓ ≡ ▲ ▼ ◺ 3 4 5` — each with a kind, a height, window rectangles. A new game inherits
thirty opinions before writing a line.
**The file says so about itself.** Inside that block a comment explains that a hardcoded `"345"`
glyph list was removed from `engine3d.js` because *"engine code naming a pack's glyphs is the
portability law wearing a different hat"* — three lines above `"3"`, `"4"`, `"5"` being named in
engine code. The rule was seen, written down, applied once, and the surrounding table never held to
it. `test/smoke.js` scans for business and NPC names, not glyphs, so this passes CI today.

### L2 · The merge is a spread, not a replacement
`engine/engine.js:1356` — `TILES[g]={...(TILES[g]||{}),...m}`. A pack that redeclares a glyph the
engine pre-owns **inherits fields it never asked for**. Redeclare `C` as a facade and you keep
`stand:true, light:true` — a storefront you walk through and kick. Redeclare `B` as furniture and
`win:[[5,10,8,9],[19,10,8,9]]` rides along. No warning.

### L3 · Six enums are closed engine if-chains
Critter species, animal slots, dog commands, decal types, fiesta props, hair styles. They look like
data and are hardcoded branches. A new game gets butterflies and beagles or nothing — and
`beagle`/`lab`/`chi` exist because of one dog, `gato`/`colibri`/`loro` are Spanish words in engine
code.

### L4 · `ANIDEF` bakes Meridian's map into the engine
`engine/engine.js:1684` — `dog:{world:"hq",x:12,y:5}, cat:{world:"lc",x:16,y:9},
pig:{world:"st",x:4,y:1}, loro:{world:"st",x:17,y:5}`. World **ids and coordinates**, as engine
defaults. There is a pack seam (`ANIMALS`) to override it, which is not a defence: a new game
inherits Meridian's geography until it discovers it needs to.

### L5 · Five glyphs are known by literal
`⊓ ≡ ▲ ▼ ◺` appear about **29 times as string literals** across `engine.js` and `engine3d.js`.
`docs/NEW-WORLD.md:127` already admits this ("The engine owns five glyphs") — registered here so it
is counted, not re-discovered.

### L6 · `"N"` is the hardcoded NPC glyph
About 20 places in `engine/engine.js`. A pack cannot rename it. `"9"` (a doghouse) is likewise
hardcoded in engine walkability.

### L7 · Half the tile kinds do nothing
Eight drive geometry — `wall facade fence tree water bridge furniture appliance`. Seven are inert
labels no renderer reads — `prop marker site nature gear transit stair` — surviving only in
`test/engine.smoke.js`'s allow-list. `"site"` means *La Obra, the construction site*: Meridian's
noun in what claims to be a class. Stair geometry does not come from `kind:"stair"` at all; it comes
from the glyph literals of L5.

> **2026-09-29: `gear` has a reader now, and it is not a renderer.** The park dog's agility course is
> every `kind:"gear"` tile in the park's own map, in the order you read it (`engine/engine.js`, grep
> `function agilityCourse`). It replaced `const AGILITY`, three of Meridian's tile coordinates the
> engine carried, which sent every park's dog round Meridian's course whatever its park held; that
> was L4's class and was never on this register. So **deleting `kind:"gear"` from a tile takes that
> piece off the course**, and trimming this entry's list would take Meridian's dog off its own. Six
> inert kinds remain. Held by `test/engine.smoke.js` (grep `A PARK DOG RUNS THE COURSE`) and
> `test/smoke.js` (grep `out.agility`).
>
> **2026-10-03 (mq-v232): and the order is a LINE now.** The same reading of the map decides which way each
> piece is turned and which way the dog takes it (`gearLine`): from the piece before to the piece after, on the
> stronger axis. Which piece is which is `GEARROLE` (engine.js), the engine reading its own three letters; a gear
> letter a pack invents is run straight across, as every piece was before. Held by `test/engine.smoke.js` (grep
> `THE PARK'S GEAR IS GEAR`).

### L8 · `bridge` and `water` are one specific bridge and one specific river
`engine.js:1004–1011`, `1242–1255`, `engine3d.js:334–368` — the geometry is the rainbow bridge, and a
comment cites the owner asking for it. `kind:"water"` is floor paint, a blue rug: the mechanism for
real depth exists but is welded to the well glyphs. `light:true` on `C` means *the ball you kick*.

### L9 · Quests have no identifiers
They are **array indices**, everywhere: `CHAPTERS[].quests:[24,25…]`, `GROWTH.staged.quests:[12,13]`,
`wardrobeQuest:15`, `WNPC` `q:[24,28,30]`. Insert a quest in the middle and you renumber a world.
Meridian never noticed because its quest list is finished; a template's never is. **This is the
single largest blocker to an open-world template.**

### L10 · The town already fails the test, visibly
A second world's `config.js` declares the pack *"trains no role, carries no curriculum and
awards no grade that means anything about the player."* Its `strings.js` ships
`levels:["Junior","Delivery Lead","Senior Lead","AI LEGEND"]` and
`repL.roles:"Roles practiced"`. Meridian's career ladder, copied whole into a world that explicitly
disclaims having one. Nobody decided it; it rode along in a copied file. **The config is the true
side.**

### L11 · Retry-until-correct is compiled in
`engine.js:3195` completes a quest only when `o.r==="ok"`. An open world's choices are often
preferences, not answers. The only ungraded conversation today is `INTERVIEW`, which is not a quest
and pays nothing.

### L12 · `ENDLESS` is the district-advance switch, not a story flag — **HALF CLOSED 2026-09-10**

> **The engine half shipped and nobody updated this entry.** `chOpenDue()` (`engine/engine.js:311`,
> the city) and `chDue()` (`:312`, the ceremony) are split, and `chAdvance()` (`:315`) runs from the
> Next handler whether or not the world ends. The recommendation below — *split, not rename* — is
> exactly what was built. **Everything after this box describes the world before that fix**; the line
> numbers `:303` and `:3439` no longer point at anything. It is left standing rather than deleted
> because the reasoning is still the best statement of why the coupling was wrong.
>
> **The half still open is in the TEST, not the engine.** `test/engine.smoke.js:734` fails any pack
> declaring `ENDLESS` and `CHAPTERS` together. That assertion was correct while the two were one
> switch; after the split it forbids the exact configuration the engine was taught to handle, because
> `CHAPTERS` does double duty — it is both **the endings** and **the districts**, and a world that
> never ends may still have a second neighbourhood. **A leak can be fixed in the engine and stay shut
> by the gate**, which is a failure mode this register had not seen before and should now look for.
>
> Found by building a real two-district endless pack and pressing Next, not by reading — `chSeen`
> went 0→1 with no ending panel. It is measured, not inferred.

`engine/engine.js:303`, `:3439`, and that world's `config.js`. It reads as "skip the epilogue."
It is not. `chDue()` returns false when `ENDLESS` is set, so the ending panel never opens — and
`$("endGo")`'s click handler is the **only** writer of `chSeen` in the engine. `chSeen` gates which
quests are on offer (`:291`), which storefronts are up (`ribbonUp`, `:305`) and `GROWTH` staging.
**An endless pack with two or more districts never opens the second, silently.** That world is
immune only because it declares no `CHAPTERS` and receives one synthesised district.
It is two settings wearing one coat — *"does an ending panel play"* and *"how does this world open
its next district"* — and the second has no tag at all. The recommendation on the register is to
**split, not rename**: `ENDING:false` for the panel, and give the advance its own trigger, which is
also what `docs/OWNER.md`'s *"a day may end, it may never close anything"* has been asking for.

### L13 · `flat` does not exist, and `water` is doing its job under a noun
`engine/engine3d.js:401` is the only path that renders a **solid tile with no standing geometry**,
and it is reached by `kind==="water"`. A pack wanting a flower bed, a plot, a puddle or a rug either
walks through it or gets a cardboard cutout (`:461`). The honest kind is `flat` — *drawn into the
ground plane, zero height, no standing geometry* — which is `water` with the noun taken out;
solidity keeps coming from `SOLIDX`, because **`kind` has never set walkability.**
Register the coupling too: `kind:"water"` triggers Meridian's marigold petal spill (`engine.js:585`,
`:1427`) and the bridge's orientation test (`:1005`), so `~` keeps `water` as an alias until those
move to a flag. That is the migration.

### L14 · `kind` does not decide walkability, and half the vocabulary assumes it does
`SOLID`/`SOLIDX` decides. `engine3d.js:399` skips every non-solid glyph **before `kind` is ever
read**. The renderer knows exactly five shapes — box (`wall`/`facade`), billboard panel (`fence`),
trunk-plus-canopy (`tree`), freestanding box (`box:true`, and only with a `TILEART_SIDE` drawing),
and floor paint (`water`) — and everything else falls through to a cardboard cutout. Anyone planning
by `kind` alone is planning against nothing. This is the mechanism behind L7 and the reason the seven
inert kinds went unnoticed for so long.

### L15 · A game cannot choose which cameras it has — **CLOSED 2026-09-10**
> **Built.** `CAMERAS` is a pack seam: a camera a game does not declare has no button and cannot be
> reached, even by a stale saved choice. **And the art half closed with it** — `TILEART` now takes
> `{top, side, crown, iso}` — and `mesh` since 2026-09-21, a list of primitives for the 3D camera — so a pack can draw its own tree, its own isometric view, and its own shapes.
> **A thing the engine builds itself is asked for by KIND through the same table** — `prop:ofrenda` (the season's altar; 2026-09-21), `prop:bridge` (what stands on a deck: the engine adds the pack's parts to its own deck and rails and never replaces them) and `prop:tram` (the trolley's body; the wheels and the driver stay the engine's) — crew iteration 11, 2026-09-21. A part with `a:` under 1 is glass, drawn as a second transparent mesh under the tile's.
> **Still open, deliberately:** Meridian's jacaranda is still the engine's *default* crown. The seam
> exists and nothing is forced through it yet; moving that drawing into the pack is step two, in
> `docs/ARCH-LOG.md` A5.
`engine/engine.js:575` — `const CAMS=["top","front","iso","3d"];` — **hardcoded in the engine.**
`CAMDEF` lets a pack pick its *default* camera (`:576`), and that is all: every pack ships all four,
and the button row offers all four whether or not the game wants them.

**The owner found this, 2026-09-09:** why lose the art for the isometric camera, when it could
switch with the goal — and a game may not need 3D at all. Both halves are right and they are
one fault.

A 2D-only game still ships the whole 3D renderer, still shows a ⛰ button, and still exposes ◆
isometric — which `docs/BEAUTIFY.md` records as losing about **90% of the art**: trees become a
brown box with three green circles glued on the top face, and the bridge, the playground props and
the doghouse **disappear entirely**. A pack has no way to say *"this game is played from above"* and
be spared all of it.

**The seam is two things, not one.** *Which cameras does this game offer* (a list, defaulting to all
four so nothing changes for either shipping game), and *what does this glyph look like in each*
(already half-solved — `TILEART` and `TILEART_SIDE` exist; there is no third for iso, which is
exactly why iso falls back to extruding a box and losing the drawing).

**Why it matters beyond tidiness:** it is the cheapest possible answer to "maybe a game does not need
3D." A pack that declares `top` and `front` only never pays for `engine3d.js`, never has an iso
button to be disappointed by, and never has to answer for art in a camera it does not use.

---

### L16 · `PLDEF` — the room roles fall back to Meridian's world ids, and a partial answer is worse than none
**Registered 2026-09-10. Found by MEASUREMENT: it is the FIRST thing a five-tile pack hits, before any
leak already on this register.**

`[CODE]` `const PLDEF={home:"hq",spawn:[10,11],street:"st",park:"pk",…,friends:["st","me","lc","lo"],
upstairs:"f2"}` (`engine/engine.js:37`), merged as `const PL=Object.assign({},PLDEF,PLACES||{})`
(`:39`).

The seam is real and it works. **The defaults are Meridian's**, and `Object.assign` merges
key-by-key, so a pack that declares the two roles it actually has —

    const PLACES={home:"room",spawn:[1,1]};

— silently inherits `street:"st"`, `park:"pk"`, `friends:["st","me","lc","lo"]` and `upstairs:"f2"`,
none of which exist in it. Measured: the shared suite fails immediately with *"PLACES.street names a
missing world st"* and *"no PLACES.friends world exists"*. **A pack that declares nothing at all is
in better shape than one that declares half**, which is the opposite of what a reader expects from a
table of optional settings.

**Why it is not caught by the portability guard:** `test/smoke.js:2225` deliberately exempts the line
matching `PLDEF=` / `ANIDEF=`, because those two tables are the one sanctioned home for a world id in
engine code. That exemption is correct. Its consequence — that Meridian's ids are the fallback for
every future game — is what was never written down.

**Why it matters more than it reads:** `docs/TAGS.md`'s own inventory lists `PLACES` under *"What is
genuinely reusable."* The **seam** is reusable. Its **defaults** are one town's proper nouns. This is
`L4` (`ANIDEF`) wearing a different name, and `L4` was registered while this one was not.

| Option | What it costs | Note |
|---|---|---|
| **Warn on a partial `PLACES`** ← *recommended* | small; one boot check naming the roles that fell back to a world the pack does not have | Turns a confusing suite failure into a sentence that says what to do |
| Empty defaults, every role required | a migration for both packs, and a longer first day for every new world | Honest, and hostile to the five-minute start |
| Fall back to `home` for every unset role | tiny | A world where the park and the street are the kitchen. Wrong, but never broken |
| Leave it | nothing | Every new pack's first hour is spent on an error about a town it has never heard of |

---

### L17 · The engine still names Meridian's career classes and its star dog
**Registered 2026-09-10. Both verified in live code, not comments.**

`[CODE]` `const SHIRTS={architect:"#E0A430",diplomat:"#8B5CF6",operator:"#2AA47C"}`
(`engine/engine.js:341`), read at `:3443`. Meridian's three career roles, with their colours, in the
shared engine. A pack whose people are not architects, diplomats and operators cannot rename them —
and the shell's character creator is keyed to the same three (`index.html:386-388`), so the town
carries them too, unused.

`[CODE]` `CRIT.find(c=>isDog(c)&&c.name==="Sonny")` (`engine/engine.js:4679`) — **the pack's star dog, by
name, in a conditional in the shared engine.** Not a comment. The paw menu's last-resort fallback.

**The part worth the entry:** `test/smoke.js:2204-2209` is a 38-name blocklist built exactly to catch
this, and it lists `chelo`, `nando`, `perla`, `pelusa`, `frijol` — and **not `sonny`**. The guard that
exists to stop one pack's names reaching the engine is missing the one name every player of this pack
meets first. `[TRAINING]` A blocklist is a list of the mistakes somebody already made; it can only ever be
as complete as yesterday. `docs/NEW-WORLD.md` §3 already says the honest fix is to make the scan
generic — *scan the pack for capitalised names and forbid them in `engine/`* — and this is the
evidence for doing it rather than adding a 39th word.

**The dog half, closed 2026-09-30 (#264, `mq-v204`).** The engine finds the star by `role:"star"` in
`CRITTERS` and names him from the pack's `DOGNAMES` pool; it never spells a name. `test/smoke.js` (grep
`the engine finds an animal by its role`) reads every name the pack gives an animal, and every name the
pool could give, off the page that ships, and fails the engine for spelling one in code — the generic
scan this entry asked for, for animals. **Planted 2026-09-30**, in a copy: the old name lookup put back
into the paw menu's fallback printed *"engine/engine.js:7019 names "Sonny" in code — the engine finds an
animal by its role, never by the name a pack gave it"*. It runs on every build. The career classes are
still open.

---

### L18 · A pack may not have more than 99 quests, and nothing says so
**Registered 2026-09-10.**

`[CODE]` `sanitizeSave` clamps every persisted quest index to **0–98** (`engine/engine.js:442`, `:445`,
`:452`) and keeps at most **64** `qa` keys (`:444`) and 64 `hd` entries (`:454`).

The clamps are right — they are the guard against a hand-edited or corrupted save — but the bound is a
**literal, undocumented, and lower than a real course**. A pack with 100 quests writes a save whose
hundredth quest is silently dropped on load: not an error, not a warning, a quietly shorter game.
Meridian has 56 and has never been near it.

It belongs on this register rather than in a bug list because it is a **template ceiling wearing a
sanitizer's clothes** — the number that decides how big a second world may be lives in a validation
helper, and the person who hits it will be reading their content files, not `sanitizeSave`.


## Collisions — one word, several jobs

| Word | How many meanings | Where |
|---|---|---|
| `kind` | **seven** — tile class, critter species, decal type, fiesta prop, dog command, sign subtype, and (2026-10-29) a kitchen's kind of place | `engine.js:1329`, `:1839`, `:1398`, `config.js:148`, `:4599`, a second world's `maps.js`, `engine/kitchen.js` `KITCHEN.kinds` |
| `counter` | **two** — the engine's `K`, a café counter with an espresso machine on every third tile (`SHAPES.counter`), and a kitchen's kind and row `counter`, whose piece is a worktop (`SHAPES.worktop`, `━`), not `K` | `engine/shapes.js`, `engine/kitchen.js` |
| `mark` | **four** — portal direction, calavera accent colour, per-quest attempt tally, `kind:"marker"` | `maps.js:185`, `engine.js:2345`, `:261`, `:1338` |
| one district | **four names** — chapter id `mercado`, world id `me`, ribbon id `me`, DOCS key `mercado`, plus a 1-based `district:` number inferred from array position | `config.js:213/66/78`, `docs.js:119` |
| walkability | **three overlapping tags** — `SOLID`, `stand`, `standsUp`, plus `kind:"door"` duplicating `DOORSET` | `engine.js:1359–1360`, `:4882` |
| `wall` | **two scopes**: the tile `kind` (never a facade) and a swag's `mount` (the face of any upright solid, `wall` or `facade`, not a window somebody works in) | `engine/engine.js`, grep `const upright` |
| `hold` | **three**: a tram's waiting state, a door's timing, the walls a taped string's record says hold it up | `engine/engine.js`, grep `TRO.state="hold"` · `DOORMS` · `function fiestaTaped` |
| `apron` | **two**: the 3D camera's dim frame laid past the map's edge (`userData.apron`), and since 2026-11-10 the outfit word a world turns on with `OUTFITTAKE`, the apron a person wears | `engine/engine3d.js`, grep `THE APRON. Past the edge` · `engine/engine.js`, grep `THE OUTFITS A WORLD TURNS ON` |
| `box` | **three spellings of one geometry** — `m.box \|\| m.kind==="furniture" \|\| m.kind==="appliance"`, and the only one named for the geometry is the flag. `furniture` and `appliance` are Meridian's nouns for the same box and no renderer can tell them apart | `engine3d.js:241` |

---

## Gaps — what a new game needs and cannot say

- **An id on a quest** (L9). Everything else here is smaller than this one.
- **A tag a pack can invent** for a critter, decal, dog command, fiesta prop, or animal — all six are
  closed engine enums (L3).
- **Metadata on `deco`.** It has art but no height, no solidity, no kind — so decor never occludes
  correctly.
- **Tile kinds that do not exist:** a vehicle (the tram is hand-built boxes driven by `TRO`), a thing
  that hangs at a height (piñatas are welded to a seasonal seam), a thing you climb, a roof or
  ceiling, a liquid other than water, a window in a floor.
- **A cast vocabulary.** A second world had to invent "named person / townsfolk / note / animal" in prose
  (in its own story file) because no field says what a person *is*.
- **A choice that sets world state.** The only thing an answer can change is index-keyed `GROWTH`.
  No flags: nothing can remember that you took the money.
- **Declared unlock relations.** Meridian's order lives in *prose* — Chelo phones Tacho inside a
  quest node. A second world needs the graph as data.
- **Ambient lines with a `when`.** `docs/STORY.md` open item 4 is filed as Meridian-only; with a
  second world it is a template blocker.
- ~~**A wall cannot say which of its windows a decoration leaves.**~~ **CLOSED 2026-09-17** — a
  `DECOS` row may carry `wins:[i,…]`, the indices of its glyph's `TILES.win` that survive whatever is
  painted on the tile; no `wins` leaves them all, `wins:[]` blanks the wall. One reader, `winsKept`,
  and three things go through it — the decor's own art, `propSill` (where a sill prop may stand), and
  the dusk lighting. Registered because it is the first time a *decoration* has been allowed to
  change what the *tile* is, and that is exactly the kind of power a second world will reach for.
  Bought by the owner's fifth report of the same bug: a sugar skull on a window a mural had painted
  over. See `docs/BEAUTIFY.md`, "The data was right for two years and nobody drew it".
- ~~**A pack cannot design its own paper.**~~ **CLOSED 2026-09-16** — `PAPER`, a string of CSS the
  engine re-roots at `.paper` and injects. It passes this file's standing test (*name the geometry,
  not the noun*) the only way a style seam can: **the pack names its own geometry and the engine
  names none of it.** The tag is registered here because a second world will look for it: it is
  optional, a pack that omits it gets today's behaviour exactly, and what it may touch is
  `docs/BOUNDARY.md`, "The paper seam", not prose. `ARCH-LOG.md` A15.
- **Registered 2026-10-19 — `mount` on a season's swag: `"poles"` · `"wall"` · `"ceiling"`.** Where a
  string of cut paper hangs. Rule 1's sentence finishes for each without the word *papel picado*: a strip of flags
  over open ground between two things that stand there, a pole where nothing does, two rows (`poles`); one row laid
  flat on the face of the wall north of its row, at that wall's top, one continuous strip a stretch of wall, broken
  where nothing stands behind it (`wall`); one row strung along its row at the height of the walls round it (`ceiling`).
  **Saying nothing is `poles`**, so a pack that never heard of the key hangs exactly as before. One reader,
  `fiestaTaped` in `engine/engine.js`, so the four cameras cannot disagree; one list of the words, `SWAG_MOUNTS`, which
  the engine and `test/engine.smoke.js` both read; and in the 3D scene the taped parts carry the same word, `mount`.
  **Reviewed by Toño, 2026-10-19: yes.** `poles` is what every swag already said by saying nothing. `wall` and
  `ceiling` are **untested** here: no world this repository publishes declares either, and only the probe rooms in
  `test/engine.smoke.js` hang them. `ceiling` names the room's ceiling line, today the walls' top; a ceiling or roof
  kind, when one exists, feeds this same value, never a second word. The row count follows the mount (taped is one
  row); a pack that ever needs to choose rows gets its own key, never a fourth value. If `mount` is ever offered to
  other hung things, a prop's `sill:true` (grep `function propSill`) is the same part under another name and becomes
  `mount:"sill"` in that ticket. A misspelt mount hangs on poles at runtime; it is the suite that reds it. **Not**
  decided: a wall to the south, east or west of a row (only the north wall is a wall here, the one the home camera
  faces); whether a `hangs` entry (the piñata) takes the same key; and a ceiling of its own — `ceiling` borrows the
  walls' height and adds no tile kind, so the gap above, *a roof or ceiling*, stays open.
- **Registered 2026-10-20 — `reach` on a season's swag: a number from `0` to `32`.** How far down its wall a `wall`
  string's flags hang. Rule 1's sentence finishes without the word *papel picado*: the strip's bottom edge, its hems,
  stands this many 32nds of the wall's face below the wall's top edge — 32 tile pixels in the front and top cameras, the
  wall's height in 3D, its block's south face in iso — and its string one flag's depth above that. **`0` keeps the flags
  wholly above the wall's face**: the face, top edge down, is what the engine calls *the painted face*, because a wall's
  own art and a decor painted on it may use any of its 32 rows and the engine cannot know which a pack leaves bare, so
  the top edge is the one line nothing painted on a wall rises above; a pack that paints below a coping writes the
  coping's depth to keep the flags just clear of its paint. `32` puts the hems at the wall's foot. **Saying nothing is
  where a wall string always hung**, byte for byte in every camera (in 3D its string 0.02 under the wall's top and its
  flags 0.22 tall under that; in front and top its hems 6.8 of the face's 32 down), so a pack that never heard of the key
  hangs exactly as before. One range, `SWAG_REACH`, which `swagReach` and `test/engine.smoke.js` both read; one reader
  for the four cameras, `tapedHem`; and the 3D scene's paper says the reach it was built at in the same word. Ignored on
  a string on `poles` or on a `ceiling` — it says how far down *a wall*. Two touching wall spans that say different
  reaches are two strings. A value outside the range, or not a number, hangs as if unset at runtime; it is the suite
  that reds it, by season, world and row. The unit is the grid a pack already paints its walls in, so a pack's own
  number for where its paint starts is the value it writes. **Not** decided: a reach for a string on poles (how low it
  sags) or on a ceiling (how far it hangs from it) — those would be this same key read by those mounts, never a second
  word; and a wall whose foot is not the floor (the face is taken as floor to top).
- **Registered 2026-10-29 — the kitchen wall's six letters: `▉` `⬒` `⬓` `☷` `⊤` `━`.** The pieces a kitchen wall is made of
  that the engine had no letter for: the freezer, upper cupboards, lower cupboards, drawers, a wall shelf and a worktop
  (the fridge is `W`; `S` is a bookcase on the floor and `K` a café counter, and neither changes). Rule 1's sentence
  finishes for each without the noun: a **mesh**, solid, standing in its square from the floor to 0.95 (`▉`), from 0.70 to
  1.00 against the wall behind it (`⬒`, `⊤`), from the floor to 0.54 with its back on the wall (`⬓`, `☷`), or 0.54 to 0.69
  across the square with its back on the wall (`━`); flat, a box wearing its front on **four faces** and its top on the lid
  (`TILESIDE`, `TILEDRAW`). Each is in the engine's `SOLID`, has a `TILES` row (`appliance` for `▉`, `furniture` for the
  rest), a top and a side drawing, and is bound in `SHAPEBIND` to a shape that says it was built from that drawing
  (`.drawing`), which `test/engine.smoke.js` measures. **Chosen because no pack, shell, test or document in either
  repository writes any of them** (searched 2026-10-29, every world's maps on this engine included), and each draws what it is in
  its square, so a map row can be read; **no world's `SHAPETAKE` names them**, so nothing anywhere draws differently today.
  L1 grows by six: a new game now inherits the kitchen's letters too, and this is the place that says so.
- **Registered 2026-10-29 — `open` in a shape's argument: a number from `0` to `1`.** How far whatever opens on a piece is
  open: every door turned on its hinge, up to 100° at `1`, every drawer slid out on its runners, 0.7 of its own depth at
  `1`. Rule 1 passes without a noun: it moves the parts that hang on a hinge or a runner and nothing else. **Saying
  nothing is shut**, and so is `0`, a number below `0` and anything that is not a number; a number past `1` is `1`. One
  reader, `openOf` in `engine/shapes.js`. Read by the fridge (`W`, whose shut parts are exactly what they were before it
  could open, pinned in `test/engine.smoke.js`) and by `▉` `⬒` `⬓` `☷`; `⊤` and `━` have nothing to open and do not read
  it. The parts that move say so, with the markers the table's `cloth` and `plate` already used: `door`, `drawer`,
  `front`, `handle`, `inside`, and on the others `carcass`, `shelf`, `kick`, `plank`, `slab`, `splash` — read by the suite,
  never by the bake. **Not** decided: which door of a pair a world may open alone, a door hung on the other side, and how
  far `1` is for a piece made another way; each of those is this same key read by that piece, never a second word.
- **Registered 2026-10-29 — `KITCHEN`, in `engine/kitchen.js`: `kinds`, `order`, `rows`, `rank`, `template`, `pieces`,
  `bands`.** The kinds of place a kitchen wall has (`fridge` `freezer` `upper-cupboards` `lower-cupboards` `drawers`
  `shelves` `counter`), each with its row; the rows (`upper` `counter` `lower`, and `tall`, which stands the whole height
  on its own) and their rank top to bottom; the order a list of kinds is offered in; where a kitchen starts (seven places
  in four columns); the shape each kind is built with; and each kind's height band. Moved, unchanged, out of Simmer's My
  kitchen page, which now reads this as its one copy. Rule 2 passes: every word is a kitchen's, in a game about anything
  that has one. **The kinds are closed and only ever added to**: a kind taken away makes every kitchen saved with one in
  it unreadable to a page that checks a save against the list, so `test/engine.smoke.js` pins all seven, the rows, the
  rank and the seven starting places, and holds every band clear of the others in its column. `counter` and `kind` each
  collide with a word already here (above). **Not** decided: a kind a world adds of its own, a finish (the cabinets are
  the theme's furniture wood), and a layout of more than one wall — the layout is sprint 3's word.
- **Registered 2026-10-30 — two letters: `◧` a kitchen column and `⎕` the closet.** Both in the engine's `SOLID`, each with
  a `TILES` row (`furniture`), a top and a side drawing, an iso height and an iso colour. Rule 1 for `◧`: a **mesh**, solid,
  standing in its square as the places a layout puts in it stand, each in its own band, from the floor to at most 1.00;
  flat, its places' own letters drawn one over another, the lowest first; the iso block as tall as its tallest place. It
  means "a column of a kitchen wall", whatever is in it, so one letter serves every column of every layout, and a square
  no layout names is a plain carcass. It is **not** offered in `SHAPEBIND`: a world asks for it by declaring a layout,
  and the engine binds it then, unless the world gave the letter a mesh of its own. Rule 1 for `⎕`: a **mesh**, solid, a
  wardrobe from the floor to 0.98 with its back on the wall; flat, the same front on four faces; offered in `SHAPEBIND`
  as `wardrobe`, which a world takes in `SHAPETAKE` like any shape and which says it was built from its drawing
  (`.drawing`, measured in `test/engine.smoke.js`). Beside one, the slot offers the character creator (below). **Chosen
  because no pack, shell, test or document in either repository wrote either** (searched 2026-10-30). L1 grows by two.
- **Registered 2026-10-30 — the kitchen layout: `KITCHENWALLS` and `kitchenLay`.** `KITCHENWALLS = { <room>: layout }` in a
  pack, laid at boot once the device's own map edits are on, or `kitchenLay(<room>, layout)` at any time, which answers
  the refusal's sentence or `null`. A layout is `wall` (the columns' squares in order, `[[x,y], …]`, 1 to 40, each `◧` in
  the map, every `◧` in the room on it; its Open is offered on the first side of it a person can stand at, south, east,
  west, north, and a column with none stands and is tapped but offers no Open), `places` (1 to 120, each `{kind, row, col, name, full}`: a kind of `KITCHEN.kinds`,
  a tall kind in `tall` and any other in one of `KITCHEN.rows`, as My kitchen saves them; a column of the wall; a name of
  1 to 30 characters, trimmed, with nothing that cannot be shown, as My kitchen's names; a fullness of `KITCHEN.fulls`)
  and an optional `page`, `(place, lang) => sections`, the reader's blocks for that place. **Closed**: a key a layout or a
  place does not have refuses it, and so does anything off a list, two places in one spot, a tall piece with anything else
  in its column, two pieces whose bands overlap, an empty column. **A layout is taken whole or refused whole**: a refusal is
  a critical line in the log, kind `kitchen`, and leaves that room no kitchen at all. A card a world places on a column's
  square (its `READS`) is shown at the end of every page that column opens; with `row` on its entry, one of the column's
  rows, at the end of that place's page alone (registered 2026-10-30, read only on a kitchen column's square). Parts of a column's shape carry
  `place`, the place's index, read by the suite and never by the bake. **Not** decided: a kitchen of more than one wall in
  a room (one layout a room), a column whose places are taken from one side only, and a fullness a game counts for itself.
- **Registered 2026-10-30 — `KITCHEN.fulls`: `room` `almost` `full`.** How full a place may be said to be, the words My
  kitchen already saved, in the order a choice offers them; unset means nobody said. Added to and never taken away, like
  `kinds`; pinned in `test/engine.smoke.js`.
- **Registered 2026-12-24 — `DIAGTAKE` and the walker `player`.** A list, `const DIAGTAKE=["player"];`, in a pack file the
  page loads before `engine/boot.js`, read once by its bare name as `PANELTAKE` is. Where it names `player`, the person you
  steer steps diagonally: two arrow keys held together, or one of the on-screen pad's four corners, which are blank otherwise.
  The four diagonals (`upleft` `upright` `downleft` `downright`) are a table of their own, `DIAGS`; `DIRS` stays four. Rule 2
  passes: a step is a step in any world. Each kind of walker is a word of its own, so people and animals can be added later
  without turning them on where a world asked for the player alone. **Not** decided here: a step round one shut corner, a door
  or a tram's stop entered on a diagonal, the joystick and a swipe in eight ways, and talking on a diagonal.
  **Added 2026-12-24 (mq-v395) — `motorbike`**, the motorbike he rides: a word of its own, so a world that named the player alone
  rides four ways as it did. Ridden, it points between its turns; parked, its `turn` is one of the four, always. **Not done:** a dog that follows him walks four ways still, so he falls further behind on a diagonal: after 8
  seconds of it 17 to 46 squares behind in twelve walks, counted square by square, where a straight walk left him 7 to 23; accepted
  for this slice.
- **Registered 2026-10-30 — `CAMZOOM`.** `true`, or `{min, max}`: how near and how far the 3D camera may come, as a share
  of where it stands today, each held to `0.4`–`2` (unset `0.5` and `1.6`). The camera keeps its angle and moves along its
  own line. Moved by the wheel over the 3D picture, two fingers, and two buttons beside the turn; kept for the visit, never
  stored. **Saying nothing is no zoom**: no buttons, no wheel, no pinch, the camera exactly where it stood.
- **Registered 2026-12-22 — `PLANPAGE`, and `mark` and `directory()` in a drawing's `m`.** `PLANPAGE`, an object by world id,
  each `{}` or `{zoom}` (`1.5`–`6`): while the player stands in that world the map is that world alone, at 0,0; everywhere
  else it is what `TOWNPLAN` says, and a page joins no other map. `zoom` is that page's alone, and `PLANZOOM` has no say on it.
  On a page wider than 38 tiles everything drawn at its size is drawn larger by one number, handed to the world's own drawing
  as `m.mark` (1 on every other map), and held whole inside the paper; `m.directory()` draws the engine's directory look of
  the panel, during the call only.
  Rule 1: the name says what it is, a page of the plan. Rule 2 passes: any world large enough to need a map has one. No
  collision: `TOWNPLAN` lays panels on one sheet, this turns the sheet. Faults make no page and are told once at boot in red.
  **Leaving it out is today's map, pixel for pixel** (`test/lib/mapseam.js`, `test/lib/mappage.js`). **Not** decided: a page
  of more than one world, and turning from a page to the street's map by hand.
- **Registered 2026-12-10 — `PLANDIRECTORY`, and the tile kind `road`.** `PLANDIRECTORY`, `true` or a list of place ids:
  the engine draws those places' panels of the map itself, as a printed directory (a cream ground, buildings and walls
  raised a little at a slant, doors in gold, labels in small capitals with a halo), from the rows, the `OUTLINES`, `MAPCOL`
  and `TOWNLBL` a world already has. With it, `PLANZOOM` is `true` unless the pack declares `PLANZOOM` (`false` is no zoom).
  A world's own `PLANDRAW` of a place wins. Faults (not `true`, not a list, a name that is no place) draw nothing and are told
  at boot in red. Rule 1: the name says what the map is drawn as, and every rule of the look is geometry read off a tile's
  `kind` (a wall stands `lift` up, a floor is flat), never off a letter. Rule 2 passes: any world with places has a map.
  `road`, a tile `kind` read only by this look (a world may give it in `TILEMETA` to have a letter of its own drawn as road;
  the engine's `≈` is road without it): flat, walkable, drawn as carriageway — it changes nothing in any camera. No
  collision: `PLANDRAW` is a world's own drawing, this is the engine's. **Leaving it out is today's map, pixel for pixel**
  (`test/lib/mapseam.js`). **Not** decided: car-park bay lines (no tile says "parking" yet), a label tied to the building it
  names rather than to its place.
- **Registered 2026-12-09 — `PLANDRAW` and `PLANZOOM`.** `PLANDRAW`, an object by world id, each a function `(g, m)`
  the engine calls in place of its own tiles for that world's panel of the map: `g` the map's context, moved to the panel's
  corner, clipped to it and zoomed; `m` exactly `world` `rows` (a copy that cannot change) `W` `H` `outlines` (a copy) `s`
  `zoom` `you` (`{x, y}` in that world, or `null`) `lang` (and since 2026-12-22 `mark` and `directory()`, above). The folds, labels, marks and ◉ are still drawn over it. A key
  naming no world or a value that is not a function draws nothing and is told at boot in red; a drawing that throws leaves
  the engine's tiles and is told once. `PLANZOOM`, `true` or `{max}` (`1.5`–`6`, unset `3`): two buttons under the map step
  from 1 by ×1.5 to `max`, the ground drawn larger round where you are and never past the paper's edge, the labels, marks
  and ◉ moved with their places at their size at 1, named with `zoomIn` `zoomOut` (below:
  the camera's words, now read by the map's zoom too). Rule 1 passes: a drawing of a map and how near it is drawn. Rule 2
  passes: every field is a map's in any world. Neither collides with a word already here (`PLANSCALE` is the map's layout,
  not its drawing). **Saying neither is today's map, pixel for pixel, and no buttons**; `test/lib/mapseam.js` holds it there
  against the engine before the change, in every world. **Not** decided: panning a zoomed map by hand, pinch and wheel.
- **Registered 2026-10-30 — a world's words for the kitchen, the closet and the zoom**, in its `UI` strings per language:
  `kitOpen` (the slot's word for Open), `kitKinds` (a kind's name, `{fridge: …}`, for a place with no name of its own),
  `kitWhich` (the title of the page that offers each place of a column), `closet` (the slot beside a closet), `closetTitle`
  `closetDone` `closetAfter` (the creator's title, its way out, and what is said once it is closed), `zoomIn` `zoomOut`
  (the buttons' names). Each falls back to a plain English word or the chair's own words, so a world that says none still
  works; none is read by a world that lays no kitchen, no closet and asks for no zoom.
- **Registered 2026-10-30 (sprint 4 of the 3D kitchen) — `KITCHEN.finishes`, `KITCHEN.unfinished`, `KITCHEN.most`, and the
  finish names `wood` `white` `violet` `grey`.** What a piece is finished in, from a short list in one place (never a
  colour typed in, the list built to grow), the first, `wood`, what a place naming
  none is finished in. Each finish is `{body, front, goods, flat}`: `body` a cabinet's carcass (its sides and top), `front`
  what you touch (doors' frames and sunk panels, drawer fronts, the whole of an open shelf), `goods` the white goods'
  enamel `{body, front}` or `null` for their own steel and frost (wood's), and `flat` the one colour a 2D wall paints the
  piece in, measured off the 3D front so the two views agree. `unfinished` names the kinds no finish goes on (the
  counter, stone and tile). `most` is how many pieces a kitchen holds (40, My kitchen's). Rule 2 passes: every word is a
  kitchen's, in any game that has one. **Added to and never taken away**, like `kinds`: a finish taken off the list makes
  every kitchen kept with one unreadable to the check. `wood` is pinned in `test/engine.smoke.js` to the theme's
  furniture wood (`C.desk`, `C.deskTop`) and the white goods' own colours, and every piece built with no finish is pinned
  to its parts before there were finishes. A shape reads `finish` by name only (`engine/shapes.js`, `finishOf`); a name
  off the list, or anything else, is wood. `finish` collides with nothing already here. **Not** decided: a finish a world
  adds of its own, a finish for the counter, and a handle's metal.
- **Registered 2026-10-30 (sprint 4) — `KITCHEN.rules`: `add` `move` `canMove` `remove` `paint` `paintAll` `compact`, and their
  refusal codes `layout` `place` `kind` `most` `side` `still` `finish` `bare`.** Where a piece goes when a kitchen is
  changed, one copy, made from Simmer's My kitchen page, which calls it (2026-10-30). Each
  takes a layout (`{places}`, anything else carried over) and answers `{layout, i, did, …}` (`did`: `added` `moved`
  `removed` `painted` `compacted`) or `{why, code}`; a move's side is one of `left` `right` `up` `down`. Pure: it reads only what it is
  handed and changes nothing it is handed. Held against My kitchen's own functions in `test/engine.smoke.js`, grep
  `THE KITCHEN'S RULES`.
- **Registered 2026-10-30 (sprint 4) — the layout's `free` and `store`; a place's `finish` and `id`.** `free`: squares of
  the wall that hold no place yet, `[[x,y], …]`, each `◧` in the map, in the order the wall grows into them, the wall and
  they at most 40 together; in 3D the fitter's blue tape on the floor, flat the same, in iso the floor. `store`: `(layout)
  => …`, where a world keeps a change the builder makes, handed a plain copy `{wall, free, places}`; a throw keeps the
  change from being made; a layout with no store is never changed by the builder. `finish`: a name on `KITCHEN.finishes`,
  never on a kind `KITCHEN.unfinished` names. `id`: the world's own name for a place, 1 to 30 of `A–Z a–z 0–9 - _`, no
  two alike, carried through every change so what a world keeps in a place follows it; the engine never reads it. All
  optional; a layout that names none is read exactly as before. A card whose `row` no place of its column stands in any
  more (moved by the builder) ends every page of that column again, so Open never hides it.
- **Registered 2026-10-30 (sprint 4) — the kitchen builder: `kitBuildOn`, `KITB`, and a world's words for it**, in its `UI`
  strings per language: `kbTitle` `kbNone` `kbPick` `kbKeys` (the bar's title, "nothing picked", the hint, the keys);
  `kbPrev` `kbNext` `kbLeft` `kbRight` `kbUp` `kbDown` `kbPaint` `kbAdd` `kbRemove` `kbUndo` (each button's name);
  `kbWhole` (paint the whole kitchen); `kbFin_<finish>` (a finish's name, one per finish on the list); `kbAgain` (with
  `{name}`), or `kbAgainKinds` and `kbAgainYesKinds` kind by kind, and `kbAgainYes` `kbNo` (a kind the kitchen has asks
  first); `kbRemoveAsk` (with `{name}`) and `kbRemoveYes`; `kbAdded` `kbMoved` `kbRemoved` (with `{name}`), `kbPainted`
  (`{name}`, `{finish}`), `kbPaintedAll` (`{finish}`), `kbUndone` `kbNothing`; and the refusals `kbNoRoom` (no free
  square), `kbMost` (`{n}`), `kbBare` (the counter), `kbStill` `kbNotKept` `kbLast`. Each falls back to plain English.
  The builder is offered only in a world with `BUILDER`, in builder mode (`admin`), in a room whose layout has a `store`;
  in any other world none of it runs and none of these words is read. Its keys: `[` `]` pick, Shift and an arrow move,
  Delete or Backspace ask to remove, Ctrl or ⌘ and Z undo, Escape puts a row away. A picked piece's frame parts carry
  `picked`, read by the suite and never by the bake; the free square's tape carries `tape`.
- **Registered 2026-10-30 (sprint 4) — a picture's own words: `kv` beside `art`** on a reader's section. Not shown again
  under the picture (the picture shows them); what a screen reader is told it is (`role="img"` and its label) and what
  Copy and Download write, as `kv` always was. A picture with no `kv` is exactly as before.
- **Registered 2026-10-30 (sprint 5) — `gaps` on a layout, and `KITCHEN.rules.moveTo` with the refusal codes `gaps`
  `square` `taken` `room`.** `gaps: true` (exactly true; anything else is off) turns gaps on for that wall, set by the
  world in its own code: the rules number no column again, a column a move or a remove leaves empty stays empty, left and
  right step onto empty squares (a piece that is not tall still skipping a tall one's column), a tall piece moves onto an
  empty square or swaps as before, nothing goes left of the first column or past the wall's squares (its `wall` and
  `free` together where the layout lists them, else 40), an added piece takes the first column with room (a tall one the
  first empty column), and compact changes nothing. `moveTo(layout, i, col)` puts a place on a column with room for it,
  only with gaps on. The engine's check takes a wall column with nothing in it only with gaps on and draws it as a free
  square; the builder puts the piece picked on an empty square by a tap; `store` is never handed `gaps`. Off, or left
  out, every rule is as before, held row for row against My kitchen's wall. `gaps` collides with nothing already here.
- **Registered 2026-10-30 (sprint 5) — a layout's `things` and `keep`, and a thing's `id` `n` `name` `parts` `stand`
  `pic`.** `things: (place, lang) => [thing, …]`, what a place keeps, asked again every time the engine draws it and never
  remembered: `id` (the world's own, 1 to 30 of `A–Z a–z 0–9 - _`, compared only), `n` (whole, 1 to 999), `name` (text, 1
  to 40, shown as text only), `parts` (at most 24, each a part the engine already draws, `box` `sph` `cyl` `cone`
  `torus`, with only a part's own keys, numbers finite within a piece and a colour `#rrggbb`; no glass), `stand` (how many
  copies stand in 3D, 1 to 3, never past `n`) and `pic` (`(g, px)`, the world's own picture on a square canvas). At most 24
  things a place. Checked at the edge: a thing that fails is refused whole, with one sentence in the log said once, and a
  place holding one gives and takes nothing. Shown where a place's inside shows (a piece with doors or drawers while it
  is open, the shelf and the counter always), on its shelves, its top drawer or its top, each made smaller to fit and
  never larger; its parts carry `thing`, read by the suite and never by the bake. `keep: (change) => …` is where a world
  keeps a thing moved: ONE change, `{<place id>: [{id, n}, …], <place id>: […]}`, the two places' new lists; a throw keeps
  it from being made. The engine keeps no contents and the hand lasts the visit. Both optional; a layout with neither is
  read and drawn exactly as before.
- **Registered 2026-10-30 (sprint 5) — the hand: `KITHAND`, `#kitHand`, and a world's words for it**, in its strings per
  language: `khTitle` (In your hand), `khBack` (✕'s name), `khTake` `khInHand` (a thing's button, told to a screen
  reader), `khPutHere` `khPutBack` (with `{name}` and `{n}`, the offer first on a place's page), and the refusals `khNoId`
  `khUnread` `khFull` (`{n}`) `khMany` (`{n}`) `khNotKept`; and the builder's `kbTaken` (no room on that square). Each
  falls back to plain English. Escape puts a thing in hand back.
- **Registered 2026-10-30 (sprint 5) — a reader's `grid` block, and the reader's `data-kit`.** `{grid: [{pic, label, sub,
  on, aria, run}]}`: a row of buttons a finger's size, each with what `pic(css)` hands back (a canvas), its label and a
  line under it, pressed when `on`, `run` on a press; Copy and Download write each as `- label sub`. The reader carries
  `data-kit` while a kitchen place's page is open, and only then, so a shell may leave the room in view beside it. A page
  with no grid, and every page that is not a kitchen place's, is exactly as before.
- **Registered 2026-10-30 — the closet's parts: `rail`, `hanger`, `garment`**, beside `carcass`, `inside`, `shelf`, `door`,
  `handle` and `kick`, as the table's `cloth` and `plate` say what they are (`garment` and not `cloth`, which is the
  table's: one name, one part); read by the suite, never by the bake.
- **Registered 2026-11-08 — the one list of what a part may say (`PARTKEYS`), and a part's second colour `cb`.** In
  `engine/engine3d.js` (grep `THE ONE LIST OF WHAT A PART MAY SAY`), frozen: every key a part may carry and what kind of
  thing it is: `s` shape; `x y z` place; `w h d r rt rb t` size; `arc rx ry rz` angle; `sx sy sz` stretch; `c cb` colour;
  `a` glass. A length is a place or a size. The kitchen takes from it the keys a thing's part may say (every one but
  glass), how far each may go (one bound for each kind) and the keys it makes smaller to fit a shelf (the sizes), in place
  of the two lists it kept; the shape gate's harvest takes its keys and which of them are text from it too, and whatever
  else reads parts should do the same. `test/prims.js` holds it to exactly the keys the shape builder reads, and each key
  to being drawn as its kind says. `cb` (`#rrggbb`): the part shades evenly from `c` at its highest point to `cb` at its
  lowest, by height as it stands after its turns, worked out once as it is built; both through the colour theme, one
  material for the time of day. It is a colour, not a size: the kitchen never makes it smaller. A part without it, and
  every world that writes none, is built exactly as before. `cb` collides with nothing already here.
- **Registered 2026-12-26 — a part that is a leaf: `s:"leaf"`, and the key `leaf`** (mq-v406). `leaf` joins `PARTKEYS` with a kind of
  its own, `leaf`: the name of one of the engine's leaf shapes (`LEAFSHAPES`), read only on a part whose `s` is `leaf`. `s:"leaf"`
  was free among a tile's parts and already means the same thing in a plant's file. The kitchen and a crew's builds refuse both. One
  leaf shape is new, `feathered_leaf_3`. Markers a pack keeps on its own parts and the engine does not read: `head`, `foliage` (since
  2026-09-21), `petal`, `loose`, `bud`.
- **Registered 2026-12-12, after the fact — the street's five letters: `⫯` a lamp post, `◡` a bowl planter, `⚱` an urn,
  `⨅` a bench, `⊺` a short post** (added to the engine 2026-12-08 and written down here four days later). All five in the engine's `SOLID`, each with an iso height and colour, and offered in `SHAPEBIND` as
  `lampPost`, `bowlPlanter`, `urn`, `bench` and `shortPost`, which a world takes in `SHAPETAKE` like any shape. Chosen
  because no world laid any of them before. L1 grows by five.
- **Registered 2026-12-12, after the fact — `STRUCTURES` and the reserved letter `▒`** (mq-v354; drawn in 3D from mq-v356).
  A world stands the shape library's walkway structures by name (the inventory row above). `▒` is stamped only on a tile a
  post or pier itself stops a person on, and drawn as plain floor in every camera; the structure is the 3D camera's
  alone, for now, as today. Like `▓` for outlines, a world that says nothing gets no `▒` in any row.
- **Registered 2026-12-25 — `walk` on a shop piece, and the reserved letter `⊡`** (mq-v400). `⊡` is stamped only on the squares the
  furniture of a shop walked into stands on, and drawn in the flat cameras as floor with the thing on it (plain floor on the map); its open squares stay plain floor. A world
  that lays no such shop gets no `⊡` in any row.
- **Registered 2026-12-26 — `LEARN`** (mq-v405; the inventory row above). Which pages of a pack are lessons, and the areas, minutes, places and order they
  are listed by. An area is the pack's own name and no list of the engine's; `learn:"<lesson id>"` on a section of a page or on a line of `chat` says that part goes with the lesson.
  There is no key that locks a lesson, and none that says a player has done one.
- **Registered 2026-12-28 — `pieces` on a line to learn** (mq-v411). The line cut as it is explained, where `parts` is the line cut as it is laid out: the two may differ, and together each is the
  whole line. `writing`, `sound`, `say` and `mean` are the words the ledger had for a line; `does` is new, what a piece does in that line, in the player's own language. There is no key for a little word
  joined to its neighbour: whoever writes the line writes the two in one piece. None says how often a player has met a piece, and none scores one.
- **Registered 2026-12-28 — `find` on a line to learn** (mq-v412). The question of a line taken apart, and the piece that answers it. `ask` is the word a scene's step has for its question, and `piece` names a piece by its own `writing`, as every other
  name here is a word and not a place in a list: cut the line another way and a wrong answer is refused, where a number would point at the next piece without a word. `find` is one game's own, so another game with the pieces is a key beside it and not another meaning of this one.
  There is no key for points, for a time, for how often it was played, or for words about a right or a wrong press: what is told is the piece's own `mean` and `does`.
- **Registered 2026-12-29 — `soon` on a shop piece, and `OPENSOON`** (mq-v414). A shop that is not open yet: goods in its windows and its doors shut. It stamps no square and has no reserved letter: every square of its building
  stays shut, the door's too, and only the two before the doors are kept clear. `soon` takes the words `walk` has for the same things (`door` `deep` `h` `windows` `top` `awn` `wood`), so one day `walk` may take its place with them; what
  differs is `goods`, one word for the whole front and a list of its own, and `board`, the band behind a glass front's name. There is no key for the label's size, for its slant or for how many doors: they are the same on every front.
  The engine holds none of the words. `OPENSOON` is the world's, said once for all its fronts, and a world with such a front and no `OPENSOON` stands none of its buildings and says why.
- **Registered 2027-01-01 — `above`, on `walk`** (mq-v420). What stands on a flat roof, one of three. A word and not a list: a roof holds one of them, and a mix waits until a picture asks for it.
- **Registered 2027-01-01 — `SKYLOOK`** (mq-v419; the inventory row above). `LOOK` and not `TAKE`, since a world says what it looks like and turns nothing of the engine's on. No clouds, no sun and no hills: a colour each, until a picture asks for more.
- **Registered 2027-01-01 — `timber`, a fourth word of `top`** (mq-v418). A roof of a shop walked into, flat, with a deep edge of boards out over the walk. No key of its own: the edge is a little deeper than `rise`, and `roof` is the colour of the wood.
- **Registered 2026-12-30 — `count` and `lamp` on the `walk` of a shop walked into** (mq-v417). A small number after the shop's name and a small lamp beside its sign, and nothing but a look: neither stamps a square or opens a way.
  They are the first keys here that take a function: the world's own code, asked with nothing handed to it, when the rules are read and then once a frame while the shop is in the frame, and its answer held to the same rule as a value each time.
  There is no key for what the count counts, for a colour, or for where the lamp stands; `count` is a number and never words, so nothing a world answers is ever written on the sign as text.
- **Registered 2026-12-26 — `doorway` on the `walk` of a shop walked into** (mq-v403). A painted doorway, `{c, mark}`, and nothing but a look: it stamps no square and
  opens no way. A mark is a name on the list, never a drawing or an address.
- **Registered 2026-12-26 — `VISITTAKE`** (mq-v403; the inventory row above). A list of worlds, `const VISITTAKE=["yard"];`, whose visitors, the people added while the game
  runs, stand in the 3D camera as bodies and not as cards. It names worlds and never a visitor: whoever is added there has a body in the look they were added with.
- **Registered 2026-12-26 — the marked letters of a shop's `name`** (mq-v403). `name` on a `shop` piece takes `Á É Í Ó Ú Ü Ñ` beside A to Z
  (`SHOPFRONT.marked`, **closed**, 7), and on a shop walked into a longer name, written smaller (`olNameRoom`). A name of plain letters that was taken before is
  drawn as it was.
- **Registered 2026-12-25 — `TREES` and the reserved letter `♣`** (mq-v402; the inventory row above). A world stands a tree on one of
  its squares, grown from the pack's plant files. `♣` is stamped only on the tree's own square, which nobody walks or rides through,
  and drawn as plain floor with the tree on it; every square round it is walked as before. A world that stands none gets no `♣` in any
  row and fetches nothing.
- **Registered 2026-12-12, after the fact — `PLANTDIALS` and the plant part kinds `leaf` and `leaf_fill`** (the dials from
  mq-v328, 2026-12-07, on the goals of 2026-12-06 and 2026-12-07; the inventory rows above). A world that wants the dials says exactly `const PLANTDIALS=true;`; a world that
  grows plants from files keeps `content/<world>/leaf-uses.json`, which the build check compares with its plant files; today no world grows plants from files, so none keeps one.
- **Registered 2026-11-16 — `PANELTAKE` and the panel `creator`.** A list, `const PANELTAKE=["creator"];`, in a pack file
  the page loads before `engine/boot.js`, read once by its bare name as `BODYTAKE` is. Where it names `creator`, the creator
  (a new game, the barber's chair, a closet) opens as the browser's own modal dialog that the engine builds: the page behind
  inert and dimmed, the title pinned at the top, the main button at the foot, every control at least 44 by 44, Escape doing
  what Done does except at a new game, and on a phone the screen's whole height. Rule 2 passes: a panel for choosing how a
  person looks is a person's in any world. Saying nothing, or a list without `creator`, is the creator exactly as before; a
  list written wrong (not a list, or a word that is not a panel the engine builds) takes nothing and is said once at boot.
  `test/engine.smoke.js` (grep `THE CUSTOMIZING PANEL A WORLD TAKES FROM THE ENGINE`) asks it.
- **Registered 2026-11-11 — `BODYTAKE`, `BODYREST` and the skeleton `person`.** A list, `const BODYTAKE=["person"];`, in a
  pack file the page loads before `engine/boot.js`, read once by its bare name as `OUTFITTAKE` is. Where it names `person`,
  the person you steer, within `BODYNEAR` (3) squares of the 3D camera's focus, stands as a jointed body (`bodyMake`) on the
  skeleton `SKELETONS.person`, and is his card again past `BODYNEAR` plus `BODYHYST` (half a square), so standing at the edge
  never flickers. `BODYREST`, optional, moves a joint's rest place by hand: `{joint:[x,y,z]}`, squares from its parent, each
  number under 1; anything else is ignored. The joint names are the skeleton's, and a skeleton is only ever added to.
  Rule 2 passes: a body is a person's in any world. Saying nothing, or a list without `person`, is every person's card
  exactly as before. `test/engine.smoke.js` (grep `THE PERSON YOU STEER STANDS AS A JOINTED BODY`) asks it.
- **Registered 2026-11-10 — `OUTFITTAKE`, the outfits a world turns on, and the outfit word `apron`.** A list of outfit
  words, `const OUTFITTAKE=["apron"];`, in a pack file the page loads before `engine/boot.js`. Read once, as the engine
  loads, as `CAMERAS` is: a list declared in a file loaded after `engine/boot.js` is never seen, and nothing says so; and it is the world's own
  `const`, read by its bare name (a `const` is never a property of `window`). Rule 2 passes: every word is a garment's, in a game about
  anything with people in it. The outfit words the engine draws: `formal` for every world (darker trousers, a collar and a
  tie); `apron` on request, only in a world whose list names it (a strap round the neck, a bib, a skirt over the top of the
  legs, and a waistband whose tapes go round and are tied at the back); every other word, the everyday clothes. **Saying
  nothing is every person exactly as before**, whatever outfit word reaches the world: a save keeps any word of up to
  eight letters and a Trolley Pass carries it, so the drawing is gated by the world's list and never by the word alone. A
  list written wrong (a word where the list goes, `["Apron"]` in capitals, an object) turns nothing on, and the engine
  says so once at boot (`outfitAudit`), in one line of the browser's console, where the world's author reads it:
  `CRIT outfit: OUTFITTAKE is "apron", not a list of outfit words such as ["apron"], so this world turns no outfit on`,
  or, for a word it has no drawing for,
  `CRIT outfit: OUTFITTAKE names "Apron": not an outfit this engine draws (casual, formal, apron), so nothing is turned on for it`.
  The same line is kept in the game's log, critical, of kind `outfit`. The drawings a world may turn on are one list,
  `OUTFITOWN`, beside it. `test/engine.smoke.js` (grep `THE APRON IS DRAWN ONLY`) asks the page what a player or a
  world's author would notice: that a world without the list draws every outfit word but `formal` as the everyday
  clothes, the apron among them, and `formal`, the control, otherwise; that the apron is drawn in a world that turns it
  on, in the creator's preview, by the person painter whichever way he faces, inside the card the 3D camera bakes and in
  the 3D room; that a list written wrong turns nothing on and is told in that one line; that a list loaded after
  `engine/boot.js` draws no apron; and that a world saying nothing and one whose list is written right log the same
  lines. It does not ask that `OUTFITOWN` is the only list. **Not** decided: an outfit a world draws for itself, and a
  second drawing to turn on; each would be a word on `OUTFITOWN`, never a second list. `apron` already had a job, the
  3D camera's dim frame past the map's edge: see *Collisions* above.
- **A named `tmpl`.** `"01"`–`"07"` are bare numbers with no registry.
- `STAKES.mode:"budget"` is a declared tag with **no implementation** (`config.js:45`).

---

## Contradictions found on the way, reported rather than absorbed

1. `docs/OWNER.md` says *"the engine may never name a pack's content."* L1, L4, L5 and L6 are the
   engine naming a pack's content. The rule is right; the code has not been held to it.
2. `docs/NEW-WORLD.md` §1's nine-file list is stale — the town has no `room.js` and adds `record.js`.
3. `docs/IDEAS.md` §15.25 declares three tile categories; the code has three *walkability* categories
   and **eight** *shape* behaviours, and no document states the second list. This file is now the
   first place it is written down.
4. `test/smoke.js`'s portability blocklist is still Meridian's proper nouns. **A vocabulary role
   cannot enforce anything until that scan is generic** — that is the first thing to build if this
   register is ever to become a test.

### L19 · A fixture standing beside a stop holds the vehicle forever

**The tag.** `still:true` on an NPC (`content/meridian/npcs.js:10`) means *this person does not
wander*. It is a perfectly portable tag and it is not the leak.

**The leak** is that `troAtStop` (`engine/engine.js:1190-1192`) sniffs a 3×3 block for a stop glyph
and asks *"is somebody at the stop"* — and the obvious generalisation, from the player to anyone,
silently turns every permanent fixture next to a stop into a passenger who never boards.

**The live case, which is why this is a register entry and not a hypothetical.** Doña Meche is
declared `still:true` at `ex` and her `m` stands at column 21 row 3 (`content/meridian/maps.js:67`) —
**diagonally adjacent to the only `ex` stop at (20,2), permanently.** The day anyone widens that sniff
beyond the player, she holds the tram on every pass for the rest of the game, and the symptom is *"the
trolley is broken"*, not *"the tamale lady is standing too close."*

**Found by** Rigo, 2026-09-11, grounding the boarding job — not by running anything, by knowing that
a stop is a place and asking who is standing at it.

**The rule.** **Only the player is a passenger.** A second world that puts a bench, a vendor, a
statue or a sleeping dog beside a transit tile hits this the same way; nothing in the vocabulary
distinguishes *waiting here* from *living here*, and the two look identical to a 3×3 scan. Any engine
question of the form *"is somebody at X"* must say which somebodies count, in the code, at the point
it asks.

### L20 · The engine guards the transit **brand** and not the transit **glyph** — **CLOSED 2026-09-11**

> **Closed by the `stops` seam.** Both mechanism sites moved together, as this entry demanded: the
> stop query and the travel-panel trigger now read `troIsStop`, which reads what the line *declares*
> rather than what the map *paints*. The three art/mural sites stay and are L1's, not this entry's.
> **And the citations below had all slid again by the time it was closed** — a register that cites
> line numbers rots faster than the code it cites. Grep the identifier.


**The guard that exists.** `test/smoke.js:3283-3288` fails the build if `\bMQT\b` appears in
`engine/engine.js` or `engine/engine3d.js`, with the message *"a pack name in engine code is the one
thing the portability law forbids."* It is a good guard. It passes.

**The thing it cannot see.** `"Y"` — Meridian's stop glyph, declared by the pack at
`content/meridian/art.js:198` — appears in `engine/engine.js` **five times**: `:706` (isometric
colour), `:1216` (`troAtStop`, *where the vehicle serves*), `:2982` (stepping here opens the travel
panel), `:4400` (`BASECOL`), `:4601` (a mural may not paint here). Nothing objects. **Three lines
below a comment in the same test saying a hardcoded pack glyph list was deleted because engine code
naming a pack's glyphs is the portability law wearing a different hat.**

**This is the fourth time in this repository.** `docs/REGRESSION.md` R8 read *what `index.html`
loads* when it meant *what we publish*; the mutant net read source with comments stripped when it
meant *every line*; the version test asked whether two strings were **equal** when what mattered was
that one **moved**. Now the portability guard reads a **name** when it means a **glyph**. Same shape,
fourth instance, and the rule bought with the last one is at the top of `REGRESSION.md`: **a guard has
to read the noun it actually means.**

**What a second game hits.** Its own stop glyph does nothing — no braking, no travel panel, no
colour — while its map's `Y`s, whatever they mean in its alphabet, come out red, are protected from
murals, and open a menu it never declared.

**The fix, and the part of it that is not negotiable.** Two of the five sites are **mechanism** and
they are *the same fact said twice*: `:1191` asks where the vehicle serves, `:2890` asks where the
pass opens. **They move to the seam together or not at all** — splitting them ships an engine that
locates a stop one way for the tram and another way for the panel, which is two names for one part
created deliberately inside the change whose whole purpose is to stop having two. `:679` and `:4300`
are art and are already L1. `:4501` is the interesting leftover: after this change it is the only
trolley-shaped `Y` left in the engine **and it is not trolley-shaped at all** — it is a mural rule
wearing a transit glyph, and it wants a `protect:true` flag in the tile, not a letter.

**And the tag on the tile fails rule 1.** `"Y":{lift:13,kind:"transit",stand:true}`. Run it out loud:
it is a **billboard**, it stands **1.3 tiles**, it is **walkable**, it shows art on **two faces**
(`art.js:107`, `:166`). Four clean geometry answers and not one of them is the word *transit*.
`kind:"transit"` has **zero readers in the repository** — verified by grep, the declaration is its
only occurrence. L7 predicted it; it is now confirmed live. **It is not a kind, it is a label**, and
it should not survive the change that gives the stop a real home.

**Found by** Toño, 2026-09-11, on the gap analysis the owner asked for by name.

### L21 · One world, one line — `.find()` is the ceiling, and three dead words are inside it

**`engine/engine.js:1152`** — `const L=TROLLEYAT.find(r=>r.world===(wid||world))`. **A pack that
declares two lines in one world silently loses the second.** No error, no warning. And `TROLLEYAT`
entries carry no `id`, so nothing anywhere can refer to a line in order to complain about it.

Dead vocabulary found in the same block, all verified by grep:

- **`troCall()` (`engine/engine.js:1167`) has zero callers in the entire repository** — its own
  definition is its only occurrence. Summoning happens inline at `:1171`. **The verb the owner asked
  for by name** (`docs/ASKS.md:52`, a trolley that comes when called) **exists as an unreachable function.**
- **`TRO.said` (`:1151`)** is declared and never read.
- **`kind:"transit"`** — see L20.

And `TROLLEYAT` is **absent from `docs/NEW-WORLD.md`'s optional-seam list** while `TRV` is on it: a
new world is told about the menu and not about the line.

**The related collision, four lines apart in one file:** `TROLLEYAT` uses `world`
(`content/meridian/maps.js:281`) and `TRV` uses `w` (`:282`). One part, two names. `world` is the
name that keeps.

### L22 · `TRO_LEN` is not merely undeclared — it is unrepresentable

Three of the four trolley constants (`TRO_SPEED`, `TRO_EVERY`, `TRO_HOLD`, `engine/engine.js:1150`)
are engine-wide values a pack cannot set; a second world's tram runs at Meridian's speed on
Meridian's headway. That is an ordinary seam gap.

**`TRO_LEN` is worse in kind.** It is read at **mesh build time**, inside `if(!T3.tram)` —
`engine/engine3d.js:601` `BoxGeometry(TRO_LEN-0.1-CAB*2,…)`, `:603` `(TRO_LEN-0.06,…)`, `:605`
`(TRO_LEN-0.02,…)`, plus `:619` and `:637`. The geometry is baked once and cached. **So a second
length is not undeclared, it is unrepresentable without rebuilding the mesh** — a distinction no
amount of asking a second pack would ever have surfaced, because the town declares no tram at all.

**Which is the register's own lesson this round:** the town can answer **yes**, **no**, or **nothing
at all**, and *silence is not a pass.* A tag the town never declares has not been tested by the town;
it has been skipped by it. Say **untested**, not *travels*.

### L23 · A pack may hand `syncChill` the whole cast, and cannot change anybody already standing

*Added 2026-09-13 from Beto's run; the mechanism re-verified against the code 2026-09-14.*

`syncChill` takes the entire desired set as data (`engine/engine.js`, grep `function syncChill`) and
reads like a declarative API: hand it the cast, it makes the world match. **It does not.** `addChill`
bakes `NPCLOOK[key]=c.look` **once** (grep `NPCLOOK[key]=c.look`), along with the name (`CHILLN[key]`)
and the egg (`CHILLEGG[key]`), and `syncChill` returns early for any body already standing on its tile
(grep `if(here&&c&&c.world===at.world`). So **`look`, `name` and `egg` are write-once per id.** Only
the fields a pack decorates itself afterwards are live: a second world re-writes `doc`, `tier` and
`issue` on every `place()` (its `record.js`, grep `n.doc=this.doc(i)`), which is
exactly why a document change lands on a person already standing and a shirt change does not.

**What a second pack hits.** Any state it wants to *show* on a person — claimed, sick, on shift,
holding something — must be **part of the id**, or the world is right after a reload and wrong for the
whole session. A second world pays this in `bodyId` (its `record.js`, grep
`bodyId(i,slot)`), which concatenates the claim into the id so `syncChill` sends the old body home and
spawns a new one on the same tile.

**Untested by Meridian, but not for the reason first written.** Meridian *does* declare a chill cast —
`const CHILL=[…]` in `content/meridian/npcs.js` (Yola la paletera) — and the engine places it once at
boot (grep `.forEach(c=>addChill(c))`). What Meridian never does is call `syncChill`: it never asks a
person already standing to become different. **Silence here is still not a pass**, and the first draft
of this entry said "Meridian declares no chill cast at all", which is false — corrected here rather
than quietly, per `docs/SOURCES.md` rule 5.

**Measured, not inferred, 2026-09-13:** place the same issue twice, the second time with
`taken: beto` — `{"pattern":null,"sameKey":true}`.


---

## Leak register · near-miss, 2026-09-13 — **a crew persona, caught at plan time**

**Proposed:** make Meridian's tram driver *Rigo the tranviario* — a crew persona from a private pack,
forty-one years on the trolleys, nine as line inspector.

**Refused before a file was touched**, by Nacho, on the rule in `CLAUDE.md`: Meridian's content is
never edited for another world's sake. **Never written. Zero occurrences in `engine/`; four in
`content/meridian/`, all of them Don Tacho's cousin, who is a different man and nine days older.**

**Logged here and NOT in `docs/QA-PASS.md`.** That file's escape register is for what reached the
owner; this reached nobody. Putting a near-miss in a register of escapes is a false entry, and a
register that cries wolf stops being read.

> **The rule this near-miss actually establishes, and it is the useful part:
> THE NAME IS NOT THE LEAK. A BIOGRAPHY IS.**
> Eight of the nineteen crew personas share a name with a shipped Meridian NPC — *because they were
> named after the cast*, not the reverse. Name overlap between the crew and the city is the house
> pattern. What may never cross is a persona's **history**: Rigo's forty-one years, Melo's bicycle,
> Chema's negatives. Those belong on the wall that records how we work.
>
> **Check before you call one a leak:** `grep -rnw "<Name>" content/ engine/` — word-boundary and
> case-sensitive. `grep -i` on a short name matches inside other words; the first run of this very
> check was finding **"marigold"**. See `docs/POSTMORTEM.md` §11½.

### L24 · The exporter is one dog's care sheet, and the engine's export schema says "meridian"
**Registered 2026-09-14 by Toño, verifying the brief for the eating-habits game (filed by the
session from his return, `docs/meetings/2026-09-14-cooking-world-disena.md`). Extends L17 — same
shape, two more instances, and this one reaches the player's files.**

`[CODE]` `treats` and `fredQ` are **engine globals** (`engine/engine.js:437`), persisted as save keys
`tr` and `fq` (`:503`), clamped in `sanitizeSave` (`:553`). `exportData()` emits
`schema:"meridian-export-v1"` (`:4684`) and a top-level key
`frederick:{name:"Frederick",treats,bandana:fredQ>=2,carePackUnlocked:fredQ>=1}` (`:4688`).
`icsData()` (`:4706`) emits **exactly five events** on fixed RRULEs, stamps every one
`UID:mq-care-<i>@meridian-quest` (`:4716`), and the download is named `…-care-reminders.ics`
(`:4753`). The tab is gated `$("exTabCare").hidden=fredQ<1` (`:4735`) — a Meridian quest counter
deciding whether an engine UI exists.

**What a second game hits.** A pack that wants reminders — *"Sunday, soak the beans"*, seven
dinners, [a cooking day] — gets one pet's five-row schedule it cannot change, gated behind a quest it
does not have, and every calendar entry it hands the player is stamped with another game's name. Its
JSON export claims to be a Meridian export.

**Why the guard does not see it.** `test/smoke.js:2228-2232` is the 39-name portability blocklist.
It contains `chelo`, `frijol`, `pelusa`, `bolillo` — and **neither `frederick` nor `meridian`**, the
pack's own folder name, which appears in engine code eleven times. L17 found the list missing
`sonny`; this is the same list missing the game. **A blocklist is a list of yesterday's mistakes** —
`docs/NEW-WORLD.md` §3's generic scan is the fix, and this is the second piece of evidence for it.

### L25 · A pack cannot put anything in the save, and the pass carries nothing a pack wrote
**Registered 2026-09-14. Extends L18, which found the 99-quest clamp in the same function and
stopped there. This is the larger half.**

`[CODE]` `save()` writes a **fixed twenty-key blob** (`engine/engine.js:503`). `sanitizeSave()` does
not filter a save — it **rebuilds one**, returning an object literal with exactly those twenty named
keys (`:553-563`), and `loadSave()` (`:565`) runs *every* local load through it. So a key a pack adds
is not merely unvalidated: **it is dropped on the next load, silently.** Two of the twenty (`wr`,
`wc`) are the dog's three cosmetic slots.

`passURL()` (`:4881`) serialises `{v:1,l:lang,s:loadSave()}` — **the engine's save and nothing
else.** Everything a pack persists goes through `SK()` (`:13`) into its own key, as a second world does
(`SK("filter")`), and therefore **never crosses the
Trolley Pass, never appears in the export, and is never sanitised on arrival.** `SK("room")` — the
INTERVIEW answers, which `docs/OWNER.md` calls the design conversation with a playtester — is in that category
today.

**What a second game hits.** A pantry, a week's meal plan and a cookbook *are* an eating game's
save. All three land outside the save, outside the pass and outside the export, and the player who
scans the QR onto their second phone arrives with their character and without their kitchen. **The
gap is one seam: a pack-declared slot, sanitised by a schema the pack supplies** — G1 in
`docs/cooking-world.md` §5.

### L26 · The engine does not only name Meridian's alphabet — it draws Meridian's kitchen
**Registered 2026-09-14. L1 registered the metadata table; nobody registered the pictures.**

`[CODE]` `TILESIDE` (`engine/engine.js:1650`) holds engine-side profile drawings for Meridian's
glyphs, and four of them are the four objects a kitchen is made of: `TILESIDE["T"]` a restaurant
table with gingham and plates (`:1651`), `TILESIDE["S"]` shelving (`:1672`), `TILESIDE["K"]` a
counter *with a coffee machine on every third tile* (`:1683`), `TILESIDE["V"]` **a stove — burners,
knobs, an oven window** (`:1802`). `sideArt=g=>TILESIDE[g]||TILEDRAW[g]` (`:1836`) prefers the
engine's drawing; a pack reaches it only by overriding the same letter, which then trips L2 (the
merge is a spread, so `V` keeps `lift:8, kind:"appliance"`).

**What a second game hits.** A cooking pack inherits somebody else's stove, counter, shelf and table
before it draws anything — and they are drawn well enough that nobody notices they were never
chosen. **This is the most expensive instance of L1 precisely because it is the most useful one.**

### L27 · The index and the search are the town's, not the engine's
**Registered 2026-09-14, against a brief that called them an engine capability.**

`[CODE]` The engine supplies **widgets**: a dropdown with option groups (`s2.sel`,
`engine/engine.js:3475`), a form (`s2.form`, `:3485`), a table (`s2.t`, `:3457`). The **index** —
categories, tag search, sort, persistence, plain-language hits — is ~500 lines of *pack* code in
a second world's `record.js` (`search`, `indexDoc()`, `setFilter/setSort`). `tlFindNext` (`engine/engine.js:4592`) is find-in-a-textarea in the admin text lab, not
a search over content.

**What a second game hits.** "Find my recipe with beans" is not a seam it turns on; it is a thing it
writes again from scratch. Say **"a dropdown and one town's implementation"**, never "we have
search".

### L28 · `concept` is the rule-2 failure that lives in ENGINE code — and an eating game would entrench it
**Registered 2026-09-14, pre-emptively, which is the only time this entry is worth anything.**

`[CODE]` this file's own rule-2 table lists `concept` as failing. It is read in engine code at
`:3356`, `:3390`, `:3469`, `:3841`, `:4610`, `:4613`, and the decision report's *Concepts* section is
built out of it (`:4674`, `:4677`). It is not a pack field the engine ignores; it is load-bearing.

**The trap, and it is specific.** A nutrition game *has* concepts — nixtamalization,
*ichijū-sansai*, the *sa-shi-su-se-so* order. It would be **the first pack to make the word look
correct**, and that is exactly how a curriculum word becomes a template word with nobody deciding it.
The reusable field under it is *"the named thing this moment taught"*, which is blank in a game with
no lesson. **Register the entrenchment before it happens, because after it happens there are two
packs' worth of content behind it.**

### Amendment to L3 — it is SEVEN closed enums, not six
`[CODE]` `WEAR={bandana:[…],collar:[…],cape:[…]}` (`engine/engine.js:448`) — three fixed cosmetic
slots with **literal colour arrays in engine code**, read by the swatch builder (`:4858`), mirrored by
engine globals `wear`/`wearCat` (`:451`, `:452`), and written into the save contract by `wearIn`
inside `sanitizeSave`. It is not an owned-things seam and it must not be described as one: a pack
cannot add a slot, rename one, or change a colour. *(Toño, 2026-09-14.)*

**And one row for the Gaps list, filed here because that list is a table of its own date:** *a
clickable source on a document.* `docRender` has no `<a>`; the reader can show a note saying where a
claim came from and cannot let the player open it. Directly the owner's ask for places to check these
facts, so it is known where the information comes from.
