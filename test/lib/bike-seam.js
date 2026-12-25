/* THE MOTORBIKE'S PARKING RULES — the check (engine/engine.js, grep "THE MOTORBIKE PARKED IN A WORLD").
   SKELETON: the sentences below were written first, by the session that held the plan (ride step 1 of 17: the rules a
   world must meet to park the motorbike, each refusal one sentence, nothing in play yet); a builder filled in the check,
   planted each fault in a copy outside the repository, and quoted what it printed. Every sentence must be seen RED on its
   plant before it is trusted. A sentence the code shows to be wrong is challenged with a file and a line, not built round.

   Plain node, no browser: `node test/lib/bike-seam.js` (the rules are CUT out of engine/engine.js and the motorbike out of
   engine/shapes.js, as test/lib/structures-seam.js cuts the structures' code).

   1 · TWELVE RULES, EACH ON ITS OWN PLANT: shape, key, world, grid, bounds, floor, place, rails, reach, turn, way, library.
       Each plant is one bad declaration; it must draw EXACTLY ONE refusal, under its own rule, and no refusal under any other
       rule. A rule that cannot be asked because an earlier one failed is not asked (an out-of-bounds tile is named by bounds
       alone, never by floor or reach).
   2 · ONE SENTENCE, TWO HALVES: every refusal is "<what is wrong>; <how to fix it>", one sentence. Each plant holds the words
       of BOTH halves and each half is matched WHOLE (anchored at both ends), never in part. A tile is named "<world> (x,y)",
       x first. A refusal that says the two halves in two different sentences is red.
   3 · EVERY EDGE AND END: bounds is planted one past each of the four edges (x=-1, x=W, y=-1, y=H) of the world; the rails
       rule is planted on the tram line's first tile, a middle tile and its last tile, and on a stop.
   4 · EVERY WORLD ASKED, NOT THE FIRST ONE: the rules read and name the declaration's own world. Refusal plants stand in the
       SECOND world laid as well as the first (for example a wall in the second world where the first has floor; one past the
       second world's east wall but inside the first's width). Good declarations stand in the second world on squares where
       the FIRST world would refuse (its rails, its stop, its walls, where it walls a tile in). The two worlds differ in
       height AND width. The second world has no tram line; a good declaration on the first world's rails squares there must
       name nothing (if the second world held none of those squares, or had a tram line of its own, that is a red of the
       check).
   5 · NO MORE THAN THE RULE: good declarations stand on every plain-floor tile beside each refused tile that no plant names
       (beside the rails, beside the stop, beside a person's place, beside a building), and each names nothing. A borderless
       world (floor on its edges) holds good declarations on its last column and last row and on its first.
   6 · THE TURN: the turn's fix names the facings built from the engine's own turn table and DIRS, never typed and never
       matched loosely; turn 0..3 each face the way the turn table says, checked against DIRS.
   7 · EVERY REFUSAL FITS A WARNING (under the warning limit); ONLY ITS OWN KEYS READ (a declaration with a getter on an
       unknown key never has it read); PURE (bikeFaults changes nothing it is handed: declaration, rows, places, tram lines,
       colourways — checked after EVERY call, not only at the end); a throwing bikeFaults is a red with a sentence, not a
       crash.
   8 · OFF, CLOSED, AND CALLED ONCE: Meridian, the gauge and the oven world declare no BIKEAT; the rules (bikeFaults) are
       called exactly once, by bikeBoot, and bikeBoot exactly once, from the boot (ride step 2, mq-v361: this sentence read
       "nothing in the engine calls the new code yet" until then); the grep is red on a second call anywhere. Outside the two
       blocks, the boot's copy (BIKEPARK) and the turns (BIKETURN) are READ by the motorbike parked in 3D alone (ride step 3,
       mq-v362: its block in engine/engine3d.js, "THE MOTORBIKE PARKED IN 3D"), and only read; every other engine file and
       line names none of them, even in a comment. A tree missing engine/shapes.js, any of the new tables, DIRS, or
       content/meridian is a red with its own sentence (fail closed), never a pass.
   COUNT-ONLY lines print how many plants, good declarations and refusals were asked, and the longest refusal. */
/*
   HOW EACH IS ASKED (the builder's, 2026-12-16).
   · The rules are CUT out of engine/engine.js: the block from `const BIKEKEYS=` to the end of `function bikeFaults(`, with
     the few statements it leans on cut one by one (OUTLINEG, STRUCTG, troStops), and DIRS, structParts and outlinePlaces
     for the check's own use. Each is found at the start of a line and cut to its end; a statement that is not there is a
     red that names it. The block runs with every top-level name of engine/engine.js that it does not declare itself (each name a line of the
     engine starts by declaring, so a guarded read of any engine function is seen too) instead of what it is handed (the
     worlds, the doors, the tram lines, the places, the shape library, the world the player is in) handed in as a trap
     that writes down any touch, and a touch is a red. The motorbike is engine/shapes.js, read as it ships.
   · Two worlds of the check's own: "yard" laid first, 16 by 10, walled round, with the tram line (row 3, declared from 11
     to 4, so backwards as a street of Meridian's is, and a stop at (7,2)), a building from an outline, a tile a structure
     shuts, a door, a wall, a tile walled in, and a tile open on one side only for each of the four sides; and "lane" laid
     second, 12 by 8, floor to its edges, with its own building, structure tile, door, wall and tile walled in, and no tram
     line. The places are outlinePlaces' own, cut from the engine and handed a spawn, a way into the park, two doors and a
     trolley pass, with a storefront's doorstep and a place with a very long name added as arrivals would add them.
   · Every tile of both worlds is asked, not only the plants: a tile a plant names is held to that plant's two halves;
     every other tile that is not plain floor must draw exactly one refusal, under floor, in the words its letter calls
     for; and every other tile of plain floor is a good declaration and must name nothing. So "no more than the rule"
     holds on every tile, and sentence 5's tiles (beside a refused tile, on the borderless world's edges) and sentence 4's
     (the second world on the first world's refused squares) are counted from that sweep and each must be there.
   · Every call goes through one door (`ask`): the declaration, the rows, the places, the tram lines, the doors and the
     library handed in behind a watch that refuses and writes down every change (a list reversed and put back is seen),
     and of the declaration every read of a key BIKEKEYS does not list; each thing handed is also compared, as JSON,
     before and after the call. A throw is a red with the plant's name, never a crash.
   · After the sweep, the cases a single sweep cannot reach (the second round, below): the tram line declared forwards as
     well as backwards; a second line in the same world, which never runs; a third world, "nook", whose corners open only
     off its own edges; world ids and words too long to show whole; one declaration with four faults, which must draw all
     four; a colourway said as null; a declaration with no prototype; and the first world asked again with one wall
     opened, so a rule that keeps what it saw on an earlier call is seen. Each world has its own door letter ("E" in yard,
     "D" in lane), and each holds the other's letter as a plain tile that is no door.
   · Sentence 8 since ride step 2 (2026-12-16): the boot's block, its opening comment ("THE MOTORBIKE AT BOOT") and its code
     from `const BIKEPARK=` to the end of `function bikeBoot(`, with its comments and words in quotes blanked out, names
     bikeFaults exactly once, inside bikeBoot's own body and called there, and bikeBoot once, where it is declared; outside
     both blocks every engine file and the shell name none of the rules' names, BIKEAT or the boot's own (BOOTNEW), except
     bikeBoot ONCE in engine/engine.js, as a line that opens with `bikeBoot();`, in the boot section after structureAudit.
     The pack files are read for the boot's names too. Since ride step 3 (2026-12-16) a third block is set aside, in
     engine/engine3d.js: its opening comment ("THE MOTORBIKE PARKED IN 3D") and its code to the end of `function t3Bike(`; that
     code, its comments and its words in quotes blanked out, names BIKEPARK and BIKETURN and no other of the names above or
     BIKEAT, and never writes to either (an assignment or an update after any chain of keys, a delete, or either handed to
     Object.assign, defineProperty, defineProperties or setPrototypeOf). Since ride step 4 (2026-12-17) a fourth block is set aside
     the same way, in engine/engine.js: its opening comment ("THE MOTORBIKE IN YOUR WAY") and its code to the end of
     `function bikeInWay(`; it names BIKEPARK alone and only reads it. Before step 2 it read, as below:
   · Sentence 8 reads every file of the three packs for BIKEAT or any of the block's names; every engine file and the shell
     (index.html) for any of them outside the block; and the block itself, with its comments and its words in quotes
     blanked out, for bikeFaults named more than once (where it is declared) or BIKEAT named at all. Only the block's
     opening comment and the code from `const BIKEKEYS=` to the end of bikeFaults are set aside from the engine-wide read,
     so code put between them is read; and a template literal is read as code, so a call inside its ${} is found.

   PLANTED (2026-12-16, 56 faults, each alone in a cp -a copy of the tree outside the repository, run there as
   `node test/lib/bike-seam.js`; all 56 red, exit 1, each with the first FAIL line it printed, word for word; the four
   marked (extra) are the builder's, for sentence 8, beyond the fourteen kinds asked for):
   · (a) shape never fires:
       FAIL: the rule "shape" did not go red on its plant (a list): it named key (BIKEAT says "0", which a parked motorbike does not have; say only world, x, y, turn and way), world (BIKEAT world is undefined, which is no world this pack lays; name one of its worlds by its id), grid (BIKEAT x is undefined, not a whole number; park it on a whole tile), grid (BIKEAT y is undefined, not a whole number; park it on a whole tile), turn (BIKEAT turn is undefined, not 0, 1, 2 or 3; say 0 to face down, 1 to face left, 2 to face up or 3 to face right)
   · (a) key never fires:
       FAIL: the rule "key" did not go red on its plant (a colour it does not have, in the first world): it named nothing
   · (a) world never fires:
       FAIL: the rule "world" did not go red on its plant (a world the pack does not lay): it named nothing
   · (a) grid never fires:
       FAIL: the rule "grid" did not go red on its plant (x on half a tile): it named floor (yard (2.5,7) is undefined, not plain floor; park it on plain floor, ".")
   · (a) bounds never fires:
       FAIL: the rule "bounds" did not go red on its plant (one past the west edge of yard, at (-1,4)): it named floor (yard (-1,4) is undefined, not plain floor; park it on plain floor, ".")
   · (a) floor never fires (all four ways):
       FAIL: the rule "floor" did not go red on its plant (the letter "#" at yard (0,0)): it named reach (yard (0,0) has no plain floor beside it; park it where a person can walk up to it from one side or more)
   · (a) place never fires:
       FAIL: the rule "place" did not go red on its plant (the landing of a door from lane, yard (13,1)): it named nothing
   · (a) rails never fires (rails and stop):
       FAIL: the rule "rails" did not go red on its plant (the tram stop, yard (7,2)): it named nothing
   · (a) reach never fires:
       FAIL: the rule "reach" did not go red on its plant (a tile walled in on four sides, yard (3,6)): it named nothing
   · (a) turn never fires:
       FAIL: the rule "turn" did not go red on its plant (turn 4): it named nothing
   · (a) way never fires:
       FAIL: the rule "way" did not go red on its plant (a colourway there is not): it named nothing
   · (a) library never fires:
       FAIL: the rule "library" did not go red on its plant (a library with no motorbike, a colourway said): it named way (BIKEAT way is "red and cream", no colourway of the motorbike; say )
   · (b) bounds y>=H made y>H:
       FAIL: the rule "bounds" did not go red on its plant (one past the south edge of yard, at (7,10)): it named floor (yard (7,10) is "e", not plain floor; park it on plain floor, ".")
   · (b) bounds x<0 made x<-1:
       FAIL: the rule "bounds" did not go red on its plant (one past the west edge of yard, at (-1,4)): it named floor (yard (-1,4) is undefined, not plain floor; park it on plain floor, ".")
   · (b) bounds x>=W made x>W:
       FAIL: the rule "bounds" did not go red on its plant (one past the east edge of yard, at (16,4)): it named floor (yard (16,4) is undefined, not plain floor; park it on plain floor, ".")
   · (b) bounds y<0 made y<-1:
       FAIL: the rule "bounds" did not go red on its plant (one past the north edge of yard, at (7,-1)): it named floor (yard (7,-1) is "e", not plain floor; park it on plain floor, ".")
   · (c) every tile named (y,x):
       FAIL: the refusal of one past the west edge of yard, at (-1,4) says what is wrong as "yard (4,-1) is outside the world, 16 by 10", and its plant holds "yard (-1,4) is outside the world, 16 by 10"
   · (c) the bounds tile alone named (y,x):
       FAIL: the refusal of one past the west edge of yard, at (-1,4) says what is wrong as "yard (4,-1) is outside the world, 16 by 10", and its plant holds "yard (-1,4) is outside the world, 16 by 10"
   · (d) the rails rule's world comparison dropped:
       FAIL: the good declaration on plain floor at lane (7,2) was refused: rails: lane (7,2) is a tram stop; park it off the stop, where people wait for the tram
   · (d) the stop read in every world:
       FAIL: the good declaration on plain floor at lane (7,2) was refused: rails: lane (7,2) is a tram stop; park it off the stop, where people wait for the tram
   · (e) rails x<=lastX made x<lastX:
       FAIL: the rule "rails" did not go red on its plant (the first tile of the line, yard (11,3)): it named nothing
   · (e) rails x>=firstX made x>firstX:
       FAIL: the rule "rails" did not go red on its plant (the last tile of the line, yard (4,3)): it named nothing
   · (f) the rails fix names the wrong row:
       FAIL: the refusal of the last tile of the line, yard (4,3) says how to fix it as "park it off row 4, where the tram never runs", and its plant holds "park it off row 3, where the tram never runs"
   · (g) a refusal names the first world laid:
       FAIL: the refusal of one past the west edge of lane, at (-1,3) says what is wrong as "yard (-1,3) is outside the world, 12 by 8", and its plant holds "lane (-1,3) is outside the world, 12 by 8"
   · (g) floor reads the first world's rows:
       FAIL: the good declaration on plain floor at lane (0,0) was refused: floor: lane (0,0) is "#", not plain floor; park it on plain floor, "."
   · (g) reach reads the first world's rows:
       FAIL: the good declaration on plain floor at lane (0,0) was refused: reach: lane (0,0) has no plain floor beside it; park it where a person can walk up to it from one side or more
   · (g) bounds reads W from the first world:
       FAIL: the refusal of one past the west edge of lane, at (-1,3) says what is wrong as "lane (-1,3) is outside the world, 16 by 8", and its plant holds "lane (-1,3) is outside the world, 12 by 8"
   · (g) bounds reads H from the first world:
       FAIL: the refusal of one past the west edge of lane, at (-1,3) says what is wrong as "lane (-1,3) is outside the world, 12 by 10", and its plant holds "lane (-1,3) is outside the world, 12 by 8"
   · (h) rails refuses the rows beside the line too:
       FAIL: the good declaration on plain floor at yard (4,2) was refused: rails: yard (4,2) is on the tram's rails; park it off row 3, where the tram never runs
   · (h) a stop matched by x alone:
       FAIL: the good declaration on plain floor at yard (7,1) was refused: rails: yard (7,1) is a tram stop; park it off the stop, where people wait for the tram
   · (h) place matched by world and x, y ignored:
       FAIL: the good declaration on plain floor at yard (2,1) was refused: place: yard (2,1) is a trolley pass stop; park it a tile away
   · (h) bounds refusing the last column and row:
       FAIL: the rule "floor" did not go red on its plant (the letter "#" at yard (15,0)): it named bounds (yard (15,0) is outside the world, 16 by 10; park it at x 0 to 15 and y 0 to 9)
   · (i) the turn fix's facings 1 and 3 swapped, the table untouched:
       FAIL: the refusal of turn 4 says how to fix it as "say 0 to face down, 1 to face right, 2 to face up or 3 to face left", and its plant holds "say 0 to face down, 1 to face left, 2 to face up or 3 to face right"
   · (j) a building refused twice under floor:
       FAIL: the plant for "floor" (the letter "▓" at yard (11,5)) drew 2 refusals, and a plant draws one: yard (11,5) is inside a building; park it on plain floor outside the building | yard (11,5) is "▓", not plain floor; park it on plain floor, "."
   · (j) a refusal says its halves in two sentences:
       FAIL: the refusal of a list is not one sentence in two halves, what is wrong and how to fix it: "BIKEAT is a list, not one object. Declare it as one object: {world, x, y, turn, way}."
   · (k) place reads only its first place:
       FAIL: the rule "place" did not go red on its plant (the landing of a door from lane, yard (13,1)): it named nothing
   · (k) place ignores the world:
       FAIL: the good declaration on plain floor at yard (10,2) was refused: place: yard (10,2) is a storefront's handover doorstep; park it a tile away
   · (k) reach looks only one way:
       FAIL: the good declaration on plain floor at yard (1,1) was refused: reach: yard (1,1) has no plain floor beside it; park it where a person can walk up to it from one side or more
   · (l) bikeFaults reverses the places list twice per call:
       FAIL: bikeFaults threw on a list: 'set' on proxy: trap returned falsish for property '0'
   · (l) bikeFaults changes the declaration:
       FAIL: bikeFaults, asked about a colour it does not have, in the first world, set the declaration[seen], and it reads only its own keys and changes nothing it is handed
   · (m) the second world made as tall as the first:
       FAIL: the second world is as tall as the first (10), so a rule that reads the first world's height would not be seen
   · (m) the second world given a tram line:
       FAIL: the second world has a tram line of its own, so the first world's rails read in it would not be seen
   · (m) the borderless world given a wall border:
       FAIL: the borderless world (the second) is not floor to its edges, so its last column and row hold no good declaration
   · (n) engine/shapes.js deleted:
       FAIL: this tree has no engine/shapes.js, so the motorbike and its colourways cannot be read, and no rule that names them was asked
   · (n) BIKEKEYS renamed:
       FAIL: engine/engine.js has no line that starts "const BIKEKEYS=", the first of the motorbike's tables, so its rules cannot be cut out
   · (n) BIKERULES renamed:
       FAIL: engine/engine.js has no BIKERULES, one of the motorbike's tables, so a rule that reads it was not asked
   · (n) BIKETURN renamed:
       FAIL: engine/engine.js has no BIKETURN, one of the motorbike's tables, so a rule that reads it was not asked
   · (n) BIKESAYN renamed:
       FAIL: engine/engine.js has no BIKESAYN, one of the motorbike's tables, so a rule that reads it was not asked
   · (n) DIRS renamed:
       FAIL: engine/engine.js has no line that starts "const DIRS=", so the turn's facings cannot be held to DIRS
   · (extra) the rules called inside their own block as the engine loads:
       FAIL: the motorbike's block names bikeFaults 2 time(s) outside its comments and its words, and it is named once, where it is declared: nothing calls it yet
   · (extra) Meridian declares a BIKEAT:
       FAIL: content/meridian/maps.js:209 says BIKEAT, and no world parks the motorbike or calls its rules yet
   · (extra) the 3D camera calls the rules:
       FAIL: the motorbike's rules are named outside their own block, and nothing may call them yet: engine/engine3d.js:8 (bikeFaults), engine/engine3d.js:8 (bikeFaults)
   · (extra) the gauge names a table of the rules:
       FAIL: content/gauge/maps.js:13 says BIKEKEYS, and no world parks the motorbike or calls its rules yet
   · (n) content/meridian removed:
       FAIL: this tree has no content/meridian, so whether that world declares a BIKEAT was not asked

   SECOND ROUND (2026-12-16, after the fresh reader found five kinds of fault the first version passed: the tram line only
   ever declared backwards, doors never asked in their own world, reach never asked at a world's edge, two holes in the
   call read, and only twelve engine names trapped; the fixes are the cases listed under HOW EACH IS ASKED. Each fault
   planted alone in a cp -a copy outside the repository, as above; all 18 red, exit 1, first FAIL line word for word.
   The 54 above were planted again on the fixed check, all 54 still red.):
   · the rails rule reads every line as declared backwards:
       FAIL: the rule "rails" did not go red on its plant (the line declared forwards, yard (4,3)): it named nothing
   · the door letter read from the first world's doors:
       FAIL: the refusal of a door, lane (2,1) says what is wrong as "lane (2,1) is \"D\", not plain floor", and its plant holds "lane (2,1) is a door, \"D\""
   · the door letter read from any world's doors:
       FAIL: the refusal of the letter "D" at yard (8,8) says what is wrong as "yard (8,8) is a door, \"D\"", and its plant holds "yard (8,8) is \"D\", not plain floor"
   · reach counts a side off the world as plain floor:
       FAIL: the rule "reach" did not go red on its plant (a corner whose only open sides are off its world, nook (0,0)): it named nothing
   · the tile's world id shown whole:
       FAIL: the refusal of one past the west edge of a world with a long id says what is wrong as "a_world_whose_id_runs_far_past_twenty (-1,3) is outside the world, 12 by 8", and its plant holds "a_world_whose_id_run… (-1,3) is outside the world, 12 by 8"
   · the world refusal shows the world id whole:
       FAIL: the refusal of a world whose id is far too long to show says what is wrong as "BIKEAT world is \"wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww\", which is no world this pack lays", and its plant holds "BIKEAT world is \"wwwwwwwwwwwwwwwwwwww…\", which is no world this pack lays"
   · bikeFaults keeps only its first fault:
       FAIL: a declaration with four faults drew key, and bikeFaults names every fault: key, bounds, turn, way
   · rails reads the world's last line, not its first:
       FAIL: the good declaration on a second line of the same world, which never runs, yard (5,5) was refused: rails: yard (5,5) is on the tram's rails; park it off row 5, where the tram never runs
   · a colourway said as null taken as left out:
       FAIL: the rule "way" did not go red on its plant (a colourway said as null): it named nothing
   · rails reads the engine's own tram lines when they are there:
       FAIL: bikeFaults, asked about a colour it does not have, in the first world, reached for troLine.(), which it was not handed
   · floor reads the engine's own door lookup when it is there:
       FAIL: bikeFaults, asked about the letter "#" at yard (0,0), reached for portalAt.(), which it was not handed
   · a call between the block's opening comment and its tables:
       FAIL: the motorbike's rules are named outside their own block, and nothing may call them yet: engine/engine.js:815 (bikeFaults), engine/engine.js:815 (BIKEAT), engine/engine.js:815 (BIKEAT)
   · a call inside the block, hidden in a template literal:
       FAIL: the motorbike's block names bikeFaults 2 time(s) outside its comments and its words, and it is named once, where it is declared: nothing calls it yet
   · bikeFaults keeps each world's rows from its first call:
       FAIL: the good declaration on a tile walled in by the rows first handed and open in the rows handed now, yard (3,6) was refused: reach: yard (3,6) has no plain floor beside it; park it where a person can walk up to it from one side or more
   · grid shows a value in words whole:
       FAIL: the refusal of y in words far too long to show says what is wrong as "BIKEAT y is \"yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy\", not a whole number", and its plant holds "BIKEAT y is \"yyyyyyyyyyyyyyyyyyyy…\", not a whole number"
   · (e) again, in the motorbike's rails rule alone: x<=max made x<max:
       FAIL: the rule "rails" did not go red on its plant (the first tile of the line, yard (11,3)): it named nothing
   · shape refuses a declaration with no prototype:
       FAIL: the good declaration with no prototype, at yard (4,2) was refused: shape: BIKEAT is an object, not one object; declare it as one object: {world, x, y, turn, way}
   · shape refuses a declaration whose prototype is not the usual one:
       FAIL: the rule "world" did not go red on its plant (a world it only inherits): it named shape (BIKEAT is an object, not one object; declare it as one object: {world, x, y, turn, way})
   · (ride step 3, after a fresh reader's attack) the 3D block reads the turn from BIKEAT by a name built at run time, through
     eval, which the name read cannot see:
       FAIL: engine/engine3d.js:1449 reaches for eval in the motorbike parked in 3D, a road to a name this check cannot read, and it names BIKEPARK and BIKETURN alone and only reads them
   · (ride step 3, the same) the 3D block writes to BIKEPARK through Reflect.set, which the write read cannot see:
       FAIL: engine/engine3d.js:1451 reaches for Reflect in the motorbike parked in 3D, a road to a name this check cannot read, and it names BIKEPARK and BIKETURN alone and only reads them

   ACROSS A WORLD'S EDGE (mq-v377). The parking rules' square (the bounds, floor, place, rails and reach rules) is one function
   of the rules' own block, bikeTile, which bikeFaults asks for BIKEAT and the motorbike across a world's edge asks for the landing
   of each way out marked ride; it is cut and run here with the rest of the block, so all of the above holds it. bikeTile joins the
   rules' names (NEW), and a sixth reading block is set aside the same way: its opening comment ("THE MOTORBIKE ACROSS A WORLD'S
   EDGE") and its code to the end of `function bikeWaysBoot(`; it reads BIKEPARK and the rules' bikeTile, bikeSay, bikeShow and
   bikeCut, and only reads them, and BIKEWAYS is its own, named nowhere else (WAYSNEW). Planted 2026-12-21, alone in a copy
   outside the repository, red, exit 1 (test/lib/bike-3d.js, sentence 21, holds the rest):
   · the door that swaps the world reading BIKEWAYS by name:
       FAIL: the motorbike's rules or its boot are named outside their own blocks, and only the boot calls bikeBoot, once: engine/engine.js:7343 (BIKEWAYS)

   IT SHUTS NOTHING (mq-v379). A block of its own, set aside the same way: its opening comment ("THE MOTORBIKE SHUTS NOTHING") and
   its code to the end of `function bikeBack(`; it reads BIKETURN and the rules' bikeTile, and BIKEBACK and BIKEBACKMAX are its own,
   named nowhere else (BACKNEW). Planted 2026-12-22, each alone in a copy outside the repository, red, exit 1 (test/lib/bike-3d.js,
   sentence 23, holds the rest):
   · the loop reading BIKEBACK by name:
       FAIL: the motorbike's rules or its boot are named outside their own blocks, and only the boot calls bikeBoot, once: engine/engine.js:7791 (BIKEBACK)
   · the roll back reading the ridden state by name, not through bikeRidden:
       FAIL: engine/engine.js:1077 names BIKERIDE in the roll back that shuts nothing, and it reads BIKETURN and bikeTile alone and its own BIKEBACK and BIKEBACKMAX

   NOT COVERED, each planted and still green, and why it is left:
   · outlinePlaces giving a door's landing one tile off: the expected places are outlinePlaces' own, so a fault there
     moves the expectation with it. outlinePlaces is older than this step; the step that reads the places at boot pins
     them by hand.
   · an empty world (no rows) taken as a world: every tile of it is refused under bounds all the same.
   · the key rule reading keys a declaration only inherits: a pack declares a plain object, so none is asked.

   Run:  node test/lib/bike-seam.js */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');

/* ---- cutting the rules out of the engine ---- */
/* where a statement that starts at i ends: a `function` at its closing brace, anything else at its first semicolon, outside
   any bracket, string or comment; -1 when it runs away (the block holds no regular expression, so none is read here) */
function stmtEnd(src, i) {
  const fn = /^function\b/.test(src.slice(i, i + 9));
  let depth = 0;
  for (let j = i; j < src.length && j - i < 60000; j++) {
    const c = src[j], d = src[j + 1];
    if (c === '/' && d === '/') { j = src.indexOf('\n', j); if (j < 0) return -1; continue; }
    if (c === '/' && d === '*') { j = src.indexOf('*/', j + 2); if (j < 0) return -1; j++; continue; }
    if (c === '"' || c === "'" || c === '`') { for (j++; j < src.length && src[j] !== c; j++) if (src[j] === '\\') j++; continue; }
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}') { if (--depth < 0) return -1; if (!depth && c === '}' && fn) return j + 1; }
    else if (c === ';' && !depth) return j + 1;
  }
  return -1;
}
/* code with its comments and its words in quotes blanked out, so a name is found only where it is code */
function blank(src) {
  let out = '';
  for (let j = 0; j < src.length; j++) {
    const c = src[j], d = src[j + 1];
    if (c === '/' && (d === '/' || d === '*')) { const e = d === '/' ? src.indexOf('\n', j) : src.indexOf('*/', j + 2) + 1; const k = e <= 0 ? src.length - 1 : e; out += ' '.repeat(k - j + 1); j = k; continue; }
    if (c === '"' || c === "'") { let k = j + 1; for (; k < src.length && src[k] !== c; k++) if (src[k] === '\\') k++; out += ' '.repeat(Math.min(k, src.length - 1) - j + 1); j = k; continue; }
    out += c;
  }
  return out;
}
/* the start of a statement that opens a line with `head`, or -1 */
const lineAt = (src, head) => { const i = src.indexOf('\n' + head); return i < 0 ? -1 : i + 1; };
function cut(src, head, what) {
  const i = lineAt(src, head);
  if (i < 0) throw new Error('engine/engine.js has no line that starts ' + JSON.stringify(head) + ', so ' + what);
  const j = stmtEnd(src, i);
  if (j < 0) throw new Error('engine/engine.js\'s ' + JSON.stringify(head) + ' never ends where this check can find its end, so ' + what);
  return src.slice(i, j);
}
const NEW = ['BIKEKEYS', 'BIKERULES', 'BIKETURN', 'BIKESAYN', 'bikeCut', 'bikeShow', 'bikeList', 'bikeSay', 'bikeTile', 'bikeFaults'];
const TABLES = ['BIKEKEYS', 'BIKERULES', 'BIKETURN', 'BIKESAYN'];
const MARK = 'THE MOTORBIKE PARKED IN A WORLD', BOOTMARK = 'THE MOTORBIKE AT BOOT';
/* the motorbike parked in 3D (ride step 3): the one block outside the boot's that may name the boot's copy and the turns, to read them */
const MARK3D = 'THE MOTORBIKE PARKED IN 3D', READ3D = ['BIKEPARK', 'BIKETURN'];
const MARKWAY = 'THE MOTORBIKE IN YOUR WAY', READWAY = ['BIKEPARK'];
const MARKRIDE = 'THE MOTORBIKE RIDDEN', RIDENEW = ['BIKERIDE'];
/* getting on and off as a movement (ride step 19): BIKEMOUNT is its block's own, named nowhere else */
const MARKMOUNT = 'THE MOTORBIKE, THE MOVEMENT ON AND OFF', MOUNTNEW = ['BIKEMOUNT'];
/* across a world's edge (mq-v377): BIKEWAYS, the ways out ridden through, is its block's own, named nowhere else */
const MARKWAYS = 'THE MOTORBIKE ACROSS A WORLD\'S EDGE', WAYSNEW = ['BIKEWAYS'];
/* it shuts nothing (mq-v379): BIKEBACK, the roll back before he gets off, and BIKEBACKMAX, how far, are their block's own, named nowhere else */
const MARKBACK = 'THE MOTORBIKE SHUTS NOTHING', BACKNEW = ['BIKEBACK', 'BIKEBACKMAX'];
/* the way it faces (mq-v395): BIKEHEAD, which way it points while it is ridden, is its block's own, named nowhere else */
const MARKFACE = 'THE WAY THE MOTORBIKE FACES', FACENEW = ['BIKEHEAD'];
const MARKPLACE = 'THE MOTORBIKE\'S PLACE', PLACENEW = ['BIKEHERE'];   /* its place (ride step 9a): BIKEHERE is its block's own, named nowhere else */   /* ridden (ride step 7): BIKERIDE is its block's own, named nowhere else */
/* the boot's own names (ride step 2): read only inside its block, and bikeBoot called once from the boot */
const BOOTNEW = ['bikeBoot', 'BIKEPARK', 'bikeSnap', 'bikePlaces', 'BIKECAM', 'bikeRead'];
/* what this check stands the engine's globals on: anything the rules reach for that they were not handed */
const GLOBALS = ['WORLD_DEFS', 'WORLDS', 'PORTALS', 'PORTALSAT', 'TROLLEYAT', 'TRV', 'PL', 'SHAPES', 'SOLID', 'world', 'OUTL', 'STRUCT'];
function trap(name, log) {
  const note = k => { log.push(name + (k === undefined ? '' : '.' + String(k))); };
  return new Proxy(function () {}, { get(t, k) { note(k); return undefined; }, has(t, k) { note(k); return false; }, apply() { note('()'); },
    construct() { note('new'); return {}; }, ownKeys() { note('keys'); return ['prototype']; }, set(t, k) { note(k); return false; } });
}

/* ---- the fixtures: two worlds of the check's own ---- */
/* "B" is a building from an outline and "S" a tile a structure shuts: each is swapped for the engine's own letter */
const YARD = [
  '#############E##',
  '#...#.#........#',
  '#..............#',
  '#..............#',
  '#..............#',
  '#..#.......BBB.#',
  '#.#.#...#..BBB.#',
  '##.#..S.......##',
  '#.......D.#....#',
  '################'];
const LANE = [
  '............',
  '..D......B..',
  '............',
  '............',
  '.S....#.....',
  '.....#.#....',
  '......#.E...',
  '............'];
const LINE = { world: 'yard', row: 3, from: 11, to: 4, stops: [{ x: 7, y: 2 }] };
const PORTALSF = { yard: { E: { to: 'lane', x: 9, y: 5 } }, lane: { D: { to: 'yard', x: 13, y: 1 } } };
const PLF = { home: 'yard', spawn: [10, 4], park: 'lane', parkIn: [10, 6] };
const TRVF = [{ w: 'yard', x: 2, y: 4, dir: 'right' }];
const ARRIVED = [{ why: 'a storefront\'s handover doorstep', world: 'lane', x: 10, y: 2 },
  { why: 'the step-out of a building site whose pack gave it a name far longer than any sentence should carry', world: 'yard', x: 12, y: 8 }];
/* the tiles that tell each way of a rule apart, by world */
const POCKET = { yard: [3, 6], lane: [6, 5] };
const ONESIDE = { right: ['yard', 1, 8], left: ['yard', 14, 8], up: ['yard', 9, 8], down: ['yard', 5, 1] };

/* the expected words: each refusal's two halves, written out whole */
const H = {
  shape: v => ['BIKEAT is ' + v + ', not one object', 'declare it as one object: {world, x, y, turn, way}'],
  key: k => ['BIKEAT says ' + k + ', which a parked motorbike does not have', 'say only world, x, y, turn and way'],
  world: v => ['BIKEAT world is ' + v + ', which is no world this pack lays', 'name one of its worlds by its id'],
  grid: (k, v) => ['BIKEAT ' + k + ' is ' + v + ', not a whole number', 'park it on a whole tile'],
  bounds: (at, W, Hh) => [at + ' is outside the world, ' + W + ' by ' + Hh, 'park it at x 0 to ' + (W - 1) + ' and y 0 to ' + (Hh - 1)],
  building: at => [at + ' is inside a building', 'park it on plain floor outside the building'],
  structure: at => [at + ' is shut by a structure\'s post or pier', 'park it on plain floor clear of the structure'],
  door: (at, ch) => [at + ' is a door, ' + JSON.stringify(ch), 'park it on plain floor, out of the doorway'],
  letter: (at, ch) => [at + ' is ' + JSON.stringify(ch) + ', not plain floor', 'park it on plain floor, "."'],
  place: (at, why) => [at + ' is ' + why, 'park it a tile away'],
  rails: (at, row) => [at + ' is on the tram\'s rails', 'park it off row ' + row + ', where the tram never runs'],
  stop: at => [at + ' is a tram stop', 'park it off the stop, where people wait for the tram'],
  reach: at => [at + ' has no plain floor beside it', 'park it where a person can walk up to it from one side or more'],
  turn: (v, T) => ['BIKEAT turn is ' + v + ', not 0, 1, 2 or 3', 'say ' + said(T.map((d, k) => k + ' to face ' + d), 'or')],
  way: (v, names) => ['BIKEAT way is ' + v + ', no colourway of the motorbike', 'say ' + said(names.map(n => JSON.stringify(n)), 'or')],
  library: () => ['BIKEAT is declared, and the shape library has no motorbike', 'load the shape library, engine/shapes.js, with the pack'],
};
/* the check's own joining of a list as a sentence says it ("a, b or c"), so the engine's is held to it, not borrowed */
const said = (L, last) => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' ' + last + ' ' + L[L.length - 1];
const RULES = ['shape', 'key', 'world', 'grid', 'bounds', 'floor', 'place', 'rails', 'reach', 'turn', 'way', 'library'];
const KEYS = ['world', 'x', 'y', 'turn', 'way'];
const tileName = (w, x, y) => w + ' (' + x + ',' + y + ')';

function nodeCheck() {
  const F = [], said2 = [];
  const read = f => { const p = path.join(ROOT, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
  /* ---- 8 · fail closed: what the check needs is there, or it says what is not ---- */
  const src = read('engine/engine.js'), shapesSrc = read('engine/shapes.js');
  if (src === null) { console.log('FAIL: this tree has no engine/engine.js, so the motorbike\'s parking rules cannot be cut out of it'); return 1; }
  if (shapesSrc === null) { console.log('FAIL: this tree has no engine/shapes.js, so the motorbike and its colourways cannot be read, and no rule that names them was asked'); return 1; }
  ['content/meridian', 'content/gauge', 'content/horno'].forEach(d => { if (!fs.existsSync(path.join(ROOT, d)) || !fs.statSync(path.join(ROOT, d)).isDirectory())
    F.push('this tree has no ' + d + ', so whether that world declares a BIKEAT was not asked'); });
  let E, P0, lib;
  try {
    lib = new Function(shapesSrc + '\n;return typeof SHAPES!=="undefined"?SHAPES:undefined;')();
    if (!lib || typeof lib.motorbike !== 'function') throw new Error('engine/shapes.js has no motorbike, so its colourways and its front cannot be read');
  } catch (e) { console.log('FAIL: ' + (/^engine\/shapes\.js/.test(e.message) ? e.message : 'engine/shapes.js did not load on its own: ' + e.message)); return 1; }
  let region, pieces;
  try {
    const a = lineAt(src, 'const BIKEKEYS=');
    if (a < 0) throw new Error('engine/engine.js has no line that starts "const BIKEKEYS=", the first of the motorbike\'s tables, so its rules cannot be cut out');
    const b = lineAt(src, 'function bikeFaults(');
    if (b < 0 || b < a) throw new Error('engine/engine.js has no line that starts "function bikeFaults(" after its tables, so the rules cannot be cut out');
    const e = stmtEnd(src, b);
    if (e < 0) throw new Error('engine/engine.js\'s bikeFaults never ends where this check can find its end');
    region = { from: a, to: e, code: src.slice(a, e) };
    pieces = {
      OUTLINEG: cut(src, 'const OUTLINEG=', 'the rules have no letter for a building from an outline'),
      STRUCTG: cut(src, 'const STRUCTG=', 'the rules have no letter for a tile a structure shuts'),
      troStops: cut(src, 'function troStops(', 'the rules cannot say which tiles are a tram line\'s stops'),
      DIRS: cut(src, 'const DIRS=', 'the turn\'s facings cannot be held to DIRS'),
      structParts: cut(src, 'function structParts(', 'the turn convention of a structure cannot be read'),
      outlinePlaces: cut(src, 'function outlinePlaces(', 'the places a person is stood on cannot be built as the engine builds them'),
      mqwarn: cut(src, 'function mqwarn(', 'the length a warning keeps cannot be read'),
    };
  } catch (e) { console.log('FAIL: ' + e.message); return 1; }
  /* the places, as the engine builds them from a spawn, a park, the doors and a trolley pass */
  try { P0 = new Function('PL', 'PORTALS', 'TRV', pieces.outlinePlaces + '\n;return outlinePlaces();')(PLF, PORTALSF, TRVF); }
  catch (e) { console.log('FAIL: outlinePlaces, cut from engine/engine.js, did not run: ' + e.message); return 1; }
  const touched = [];
  try {
    const code = [pieces.OUTLINEG, pieces.STRUCTG, pieces.troStops, pieces.DIRS, pieces.structParts, region.code].join('\n');
    const out = ['OUTLINEG', 'STRUCTG', 'troStops', 'DIRS', 'structParts'].concat(NEW);
    const RES = new Set('await break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static implements interface package private protected public arguments eval undefined NaN Infinity'.split(' '));
    const declared = new Set(); { const b = blank(code); let m; const re = /\b(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/g; while ((m = re.exec(b))) declared.add(m[1]); const re2 = /,\s*([A-Za-z_$][\w$]*)\s*=(?!=)/g; while ((m = re2.exec(b))) declared.add(m[1]); }
    const tops = new Set(GLOBALS); { let m; const re = /^(?:async\s+)?(?:function\s*\*?\s*|const\s+|let\s+|var\s+)([A-Za-z_$][\w$]*)/gm; while ((m = re.exec(src))) tops.add(m[1]); }
    const ALL = [...tops].filter(n => !declared.has(n) && !RES.has(n));
    E = new Function(...ALL, code + '\n;return {' + out.map(n => n + ':typeof ' + n + '!=="undefined"?' + n + ':undefined').join(',') + '};')(...ALL.map(g => trap(g, touched)));
  } catch (e) { console.log('FAIL: the motorbike\'s rules, cut from engine/engine.js, are not code that runs: ' + e.message); return 1; }
  const missing = TABLES.concat(['DIRS']).filter(n => E[n] === undefined);
  missing.forEach(n => F.push('engine/engine.js has no ' + n + (n === 'DIRS' ? ', so the turn\'s facings cannot be held to the engine\'s own directions' : ', one of the motorbike\'s tables, so a rule that reads it was not asked')));
  ['bikeFaults', 'bikeSay'].forEach(n => { if (typeof E[n] !== 'function') F.push('engine/engine.js has no ' + n + ', so no rule was asked'); });
  if (typeof E.OUTLINEG !== 'string' || E.OUTLINEG.length !== 1 || typeof E.STRUCTG !== 'string' || E.STRUCTG.length !== 1 || E.OUTLINEG === E.STRUCTG)
    F.push('engine/engine.js\'s OUTLINEG and STRUCTG are ' + JSON.stringify(E.OUTLINEG) + ' and ' + JSON.stringify(E.STRUCTG) + ', and each is one letter of its own');
  if (F.length) { F.forEach(m => console.log('FAIL: ' + m)); console.log('\n' + F.length + ' thing(s) wrong with the motorbike\'s parking rules.'); return 1; }

  /* ---- the tables, against the plan and against the engine's own numbers ---- */
  const T = E.BIKETURN;
  if (JSON.stringify(E.BIKERULES) !== JSON.stringify(RULES)) F.push('BIKERULES is ' + JSON.stringify(E.BIKERULES) + ', and the twelve rules are ' + RULES.join(', ') + ', in that order');
  if (JSON.stringify(E.BIKEKEYS) !== JSON.stringify(KEYS)) F.push('BIKEKEYS is ' + JSON.stringify(E.BIKEKEYS) + ', and a parked motorbike says ' + KEYS.join(', '));
  TABLES.filter(n => typeof E[n] === 'object').forEach(n => { if (!Object.isFrozen(E[n])) F.push(n + ' is not frozen, so anything that reads it could change it'); });
  const keep = (/\.slice\(0,(\d+)\)/.exec(pieces.mqwarn) || [])[1];
  if (!keep) F.push('mqwarn keeps no number of characters this check can read, so whether a refusal fits a warning was not asked');
  else if (E.BIKESAYN !== +keep) F.push('BIKESAYN is ' + E.BIKESAYN + ', and mqwarn keeps ' + keep + ' characters of a warning');
  const LIMIT = keep ? Math.min(+keep, E.BIKESAYN) : E.BIKESAYN;

  /* ---- 6 · the turn: the facings are DIRS' own, each the way a structure's front faces at that turn ---- */
  if (!Array.isArray(T) || T.length !== 4) F.push('BIKETURN is ' + JSON.stringify(T) + ', and a parked motorbike has four turns, 0 to 3');
  else {
    const probe = { probe: () => [{ x: 0, y: 0, z: 1 }] };
    T.forEach((d, k) => {
      if (typeof d !== 'string' || !Object.prototype.hasOwnProperty.call(E.DIRS, d)) { F.push('BIKETURN[' + k + '] is ' + JSON.stringify(d) + ', which is no direction of DIRS (' + Object.keys(E.DIRS).join(', ') + ')'); return; }
      const p = E.structParts({ shape: 'probe', x: 0, y: 0, turn: k }, probe)[0], face = [Math.round(p.x), Math.round(p.z)];
      if (JSON.stringify(E.DIRS[d]) !== JSON.stringify(face)) F.push('at turn ' + k + ' a structure\'s front faces ' + JSON.stringify(face) + ', and BIKETURN says ' + d + ', which DIRS makes ' + JSON.stringify(E.DIRS[d]));
    });
    if (new Set(T).size !== 4) F.push('BIKETURN names a facing twice: ' + T.join(', '));
  }
  if (JSON.stringify(lib.motorbike.front) !== '[0,0,1]') F.push('the motorbike\'s front is ' + JSON.stringify(lib.motorbike.front) + ', and a structure\'s turns are counted from +z, so BIKETURN would not say the way it faces');
  /* the facings and the colourways are never typed in the engine: each facing is written once, in BIKETURN, and no colourway's
     name is written in the block at all */
  const code = region.code;
  (Array.isArray(T) ? T : []).forEach(d => { const n = code.split(JSON.stringify(d)).length - 1; if (n !== 1) F.push('the motorbike\'s block writes ' + JSON.stringify(d) + ' ' + n + ' time(s), and a facing is written once, in BIKETURN, and read from there'); });
  const NAMES = Array.isArray(lib.motorbike.colourways) ? lib.motorbike.colourways.map(w => w && w.name) : [];
  if (!NAMES.length || !NAMES.every(n => typeof n === 'string')) F.push('the motorbike\'s colourways are ' + JSON.stringify(lib.motorbike.colourways) + ', and each has a name');
  NAMES.forEach(n => { if (typeof n === 'string' && code.indexOf(n) >= 0) F.push('the motorbike\'s block writes the colourway ' + JSON.stringify(n) + ', and a colourway is read from the shape library, never written in the engine'); });
  if (F.length) { F.forEach(m => console.log('FAIL: ' + m)); console.log('\n' + F.length + ' thing(s) wrong with the motorbike\'s parking rules.'); return 1; }

  /* ---- the worlds, as the engine's own letters lay them ---- */
  const lay = rows => rows.map(r => r.replace(/B/g, E.OUTLINEG).replace(/S/g, E.STRUCTG));
  const DEFS = { yard: lay(YARD), lane: lay(LANE) };
  const PLACES = P0.concat(ARRIVED), LINES = [LINE];
  const dims = w => ({ W: DEFS[w][0].length, H: DEFS[w].length });

  /* ---- every call goes through here ---- */
  let calls = 0, refusals = 0, longest = '';
  function watch(o, label, log, keysOk) {
    if (o === null || (typeof o !== 'object' && typeof o !== 'function')) return o;
    return new Proxy(o, {
      get(t, k, r) { if (keysOk && (typeof k !== 'string' || keysOk.indexOf(k) < 0)) log.push('read ' + label + '[' + String(k) + ']');
        const v = Reflect.get(t, k, r), d = Object.getOwnPropertyDescriptor(t, k);
        return !d || !('value' in d) || (!d.configurable && !d.writable) ? v : watch(v, label + '[' + JSON.stringify(String(k)) + ']', log, null); },
      set(t, k) { log.push('set ' + label + '[' + String(k) + ']'); return false; },
      defineProperty(t, k) { log.push('defined ' + label + '[' + String(k) + ']'); return false; },
      deleteProperty(t, k) { log.push('deleted ' + label + '[' + String(k) + ']'); return false; },
      setPrototypeOf() { log.push('set the prototype of ' + label); return false; },
      preventExtensions() { log.push('froze ' + label); return false; } });
  }
  /* the declaration is read by its descriptors, so a getter on it is never called by the check itself */
  const byDesc = d => d && typeof d === 'object' ? Object.getOwnPropertyNames(d).map(k => { const q = Object.getOwnPropertyDescriptor(d, k);
    return [k, 'value' in q ? q.value : 'a getter', q.enumerable, q.writable, q.configurable]; }).concat([Object.getPrototypeOf(d) === Object.prototype]) : typeof d === 'function' ? 'a function' : d;
  const snap = (decl, o) => { try { return JSON.stringify([byDesc(decl), o.defs, o.places, o.lines, o.doors,
    o.lib && typeof o.lib.motorbike === 'function' ? [Object.keys(o.lib).length, o.lib.motorbike.colourways, o.lib.motorbike.front] : Object.keys(o.lib || {})]); } catch (e) { return 'unreadable: ' + e.message; } };
  /* ask the rules about one declaration; `o` may hand other rows, places, lines, doors or library than the fixtures' */
  function ask(what, decl, o) {
    o = Object.assign({ defs: DEFS, places: PLACES, lib, lines: LINES, doors: PORTALSF }, o || {});
    const log = [], before = snap(decl, o), t0 = touched.length;
    let got;
    try { got = E.bikeFaults(watch(decl, 'the declaration', log, KEYS), watch(o.defs, 'the rows', log), watch(o.places, 'the places', log),
      watch(o.lib, 'the shape library', log), watch(o.lines, 'the tram lines', log), watch(o.doors, 'the doors', log)); }
    catch (e) { F.push('bikeFaults threw on ' + what + ': ' + String(e && e.message || e).split('\n')[0]); return null; }
    calls++;
    if (log.length) F.push('bikeFaults, asked about ' + what + ', ' + log.slice(0, 3).join(', ') + (log.length > 3 ? ' and ' + (log.length - 3) + ' more' : '') + ', and it reads only its own keys and changes nothing it is handed');
    const after = snap(decl, o);
    if (after !== before) F.push('bikeFaults, asked about ' + what + ', changed what it was handed');
    if (touched.length > t0) F.push('bikeFaults, asked about ' + what + ', reached for ' + touched.slice(t0, t0 + 3).join(', ') + ', which it was not handed');
    if (!Array.isArray(got) || !got.every(f => f && typeof f.rule === 'string' && typeof f.msg === 'string')) { F.push('bikeFaults, asked about ' + what + ', answered ' + JSON.stringify(got) + ', and it answers a list of {rule, msg}'); return null; }
    got.forEach(f => { refusals++; const w = f.rule + ': ' + f.msg; if (w.length > longest.length) longest = w;
      if (w.length > LIMIT) F.push('the refusal of ' + what + ' is ' + w.length + ' characters said as a warning, and a warning keeps ' + LIMIT + ': ' + w);
      if (E.BIKERULES.indexOf(f.rule) < 0) F.push('bikeFaults names a rule BIKERULES does not list, ' + JSON.stringify(f.rule) + ', on ' + what); });
    return got;
  }
  /* ---- 1 and 2 · a plant: exactly one refusal, under its own rule, its two halves each matched whole ---- */
  const plants = [], goods = [];
  function red(rule, what, decl, halves, o) {
    plants.push({ rule, what, decl });
    const got = ask(what, decl, o); if (!got) return;
    const own = got.filter(f => f.rule === rule), other = got.filter(f => f.rule !== rule);
    if (!own.length) { F.push('the rule "' + rule + '" did not go red on its plant (' + what + '): it named ' + (got.map(f => f.rule + ' (' + f.msg + ')').join(', ') || 'nothing')); return; }
    if (other.length) F.push('the plant for "' + rule + '" (' + what + ') named another rule as well: ' + other.map(f => f.rule + ' (' + f.msg + ')').join(', '));
    if (own.length > 1) F.push('the plant for "' + rule + '" (' + what + ') drew ' + own.length + ' refusals, and a plant draws one: ' + own.map(f => f.msg).join(' | '));
    const h = own[0].msg.split('; ');
    if (h.length !== 2) { F.push('the refusal of ' + what + ' is not one sentence in two halves, what is wrong and how to fix it: ' + JSON.stringify(own[0].msg)); return; }
    if (h[0] !== halves[0]) F.push('the refusal of ' + what + ' says what is wrong as ' + JSON.stringify(h[0]) + ', and its plant holds ' + JSON.stringify(halves[0]));
    if (h[1] !== halves[1]) F.push('the refusal of ' + what + ' says how to fix it as ' + JSON.stringify(h[1]) + ', and its plant holds ' + JSON.stringify(halves[1]));
  }
  function good(what, decl, o) { goods.push(what); const got = ask(what, decl, o);
    if (got && got.length) F.push('the good declaration ' + what + ' was refused: ' + got.map(f => f.rule + ': ' + f.msg).join(' | ')); }

  /* ---- the fixtures hold what the sentences need, or the check says which of its own is weak (m) ---- */
  const A = dims('yard'), B = dims('lane'), first = Object.keys(DEFS)[0];
  if (first !== 'yard') F.push('the first world laid is ' + first + ', and the check stands its second world beside "yard", laid first');
  if (A.H === B.H) F.push('the second world is as tall as the first (' + A.H + '), so a rule that reads the first world\'s height would not be seen');
  if (A.W === B.W) F.push('the second world is as wide as the first (' + A.W + '), so a rule that reads the first world\'s width would not be seen');
  if (!(B.W < A.W && B.H < A.H)) F.push('the second world is not inside the first one\'s width and height, so one past its own edge is not a tile of the first');
  if (LINES.some(L => L.world === 'lane')) F.push('the second world has a tram line of its own, so the first world\'s rails read in it would not be seen');
  [DEFS.yard, DEFS.lane].forEach((rows, i) => rows.forEach((r, y) => { if (r.length !== rows[0].length) F.push('row ' + y + ' of the check\'s ' + (i ? 'second' : 'first') + ' world is not as wide as its first row'); }));
  const edge = []; for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) if (x === 0 || y === 0 || x === B.W - 1 || y === B.H - 1) edge.push([x, y]);
  if (edge.some(([x, y]) => DEFS.lane[y][x] !== '.')) F.push('the borderless world (the second) is not floor to its edges, so its last column and row hold no good declaration');
  const lo = Math.min(LINE.from, LINE.to), hi = Math.max(LINE.from, LINE.to);
  const railsA = []; for (let x = lo; x <= hi; x++) railsA.push([x, LINE.row]);
  if (railsA.some(([x, y]) => x >= B.W || y >= B.H || DEFS.lane[y][x] !== '.') || LINE.stops.some(s => s.x >= B.W || s.y >= B.H || DEFS.lane[s.y][s.x] !== '.'))
    F.push('the second world does not hold every square of the first world\'s rails and stop as plain floor, so a rule reading the rails in every world would not be seen');
  if (F.length) { F.forEach(m => console.log('FAIL: ' + m)); console.log('\n' + F.length + ' thing(s) wrong with the motorbike\'s parking rules.'); return 1; }

  /* ---- the plants ---- */
  const GA = { world: 'yard', x: 5, y: 7, turn: 0 }, GB = { world: 'lane', x: 4, y: 2, turn: 2, way: NAMES[1] };
  const w1 = (d, k, v) => { const o = Object.assign({}, d); if (v === undefined) delete o[k]; else o[k] = v; return o; };
  // shape
  red('shape', 'a list', [GA], H.shape('a list'));
  red('shape', 'null', null, H.shape('null'));
  red('shape', 'a word', 'yard', H.shape('"yard"'));
  red('shape', 'a number', 7, H.shape('7'));
  red('shape', 'a function', function () {}, H.shape('a function'));
  red('shape', 'true', true, H.shape('true'));
  // key
  red('key', 'a colour it does not have, in the first world', w1(GA, 'colour', 'red'), H.key('"colour"'));
  red('key', 'a number of wheels, in the second world', w1(GB, 'wheels', 2), H.key('"wheels"'));
  red('key', 'a key with a name far too long to show', w1(GA, 'k'.repeat(40), 1), H.key('"' + 'k'.repeat(20) + '…"'));
  { let reads = 0; const d = Object.assign({}, GB); Object.defineProperty(d, 'speed', { enumerable: true, get() { reads++; return 9; } });
    red('key', 'a getter on a key it does not have', d, H.key('"speed"'));
    if (reads) F.push('the getter on "speed", a key a parked motorbike does not have, was read ' + reads + ' time(s): only BIKEKEYS are read'); }
  // world
  red('world', 'a world the pack does not lay', w1(GA, 'world', 'nowhere'), H.world('"nowhere"'));
  red('world', 'a world every object answers to', w1(GB, 'world', 'constructor'), H.world('"constructor"'));
  red('world', 'no world', w1(GA, 'world'), H.world('undefined'));
  red('world', 'a world by number', w1(GB, 'world', 2), H.world('2'));
  red('world', 'a world it only inherits', Object.assign(Object.create({ world: 'yard' }), { x: 5, y: 7, turn: 0 }), H.world('undefined'));
  // grid
  red('grid', 'x on half a tile', w1(GA, 'x', 2.5), H.grid('x', '2.5'));
  red('grid', 'y in words, in the second world', w1(GB, 'y', '2'), H.grid('y', '"2"'));
  red('grid', 'x that is not a number', w1(GA, 'x', NaN), H.grid('x', 'NaN'));
  red('grid', 'y without end', w1(GB, 'y', Infinity), H.grid('y', 'Infinity'));
  red('grid', 'no x', w1(GA, 'x'), H.grid('x', 'undefined'));
  // bounds: one past each of the four edges of each world, and far out
  [['yard', A, 4, 7], ['lane', B, 3, 5]].forEach(([w, D, ay, ax]) => {
    [[-1, ay, 'west'], [D.W, ay, 'east'], [ax, -1, 'north'], [ax, D.H, 'south']].forEach(([x, y, side]) =>
      red('bounds', 'one past the ' + side + ' edge of ' + w + ', at (' + x + ',' + y + ')', { world: w, x, y, turn: 1 }, H.bounds(tileName(w, x, y), D.W, D.H))); });
  red('bounds', 'far outside the first world', { world: 'yard', x: 100, y: 200, turn: 3 }, H.bounds('yard (100,200)', A.W, A.H));
  /* the tiles: every tile of both worlds is asked; a plant names its words, every other tile not of plain floor is a floor
     refusal in its letter's words, and every other tile of plain floor names nothing */
  const named = new Map();   /* "world x,y" -> [rule, halves, what] */
  const plantTile = (rule, w, x, y, halves, what) => named.set(w + ' ' + x + ',' + y, [rule, halves, what]);
  const placeAt = (w, x, y) => PLACES.find(p => p.world === w && p.x === x && p.y === y);
  const floorWords = (w, x, y) => { const ch = DEFS[w][y][x], at = tileName(w, x, y);
    return ch === E.OUTLINEG ? H.building(at) : ch === E.STRUCTG ? H.structure(at) : PORTALSF[w] && PORTALSF[w][ch] ? H.door(at, ch) : H.letter(at, ch); };
  [['yard', 12, 5, 'inside a building'], ['yard', 6, 7, 'a tile a structure shuts'], ['yard', 13, 0, 'a door'], ['yard', 8, 6, 'a wall'],
   ['lane', 9, 1, 'inside a building'], ['lane', 1, 4, 'a tile a structure shuts'], ['lane', 2, 1, 'a door'], ['lane', 7, 5, 'a wall where the first world has floor']]
    .forEach(([w, x, y, what]) => plantTile('floor', w, x, y, floorWords(w, x, y), what + ', ' + tileName(w, x, y)));
  PLACES.forEach(p => plantTile('place', p.world, p.x, p.y, H.place(tileName(p.world, p.x, p.y), p.why.length > 60 ? p.why.slice(0, 60) + '…' : p.why), p.why + ', ' + tileName(p.world, p.x, p.y)));
  railsA.forEach(([x, y]) => plantTile('rails', 'yard', x, y, H.rails(tileName('yard', x, y), LINE.row),
    (x === LINE.from ? 'the first tile of the line' : x === LINE.to ? 'the last tile of the line' : 'a tile in the middle of the line') + ', ' + tileName('yard', x, y)));
  LINE.stops.forEach(s => plantTile('rails', 'yard', s.x, s.y, H.stop(tileName('yard', s.x, s.y)), 'the tram stop, ' + tileName('yard', s.x, s.y)));
  Object.keys(POCKET).forEach(w => { const [x, y] = POCKET[w]; plantTile('reach', w, x, y, H.reach(tileName(w, x, y)), 'a tile walled in on four sides, ' + tileName(w, x, y)); });
  /* every tile plant must tell (x,y) from (y,x) */
  named.forEach((v, k) => { const [x, y] = k.split(' ')[1].split(',').map(Number); if (x === y) F.push('the plant ' + v[2] + ' stands where x is y, so a tile named (y,x) would not be seen'); });
  const turns = [0, 1, 2, 3];
  let n = 0, swept = 0;
  const sentence4 = [], beside = { rails: 0, stop: 0, place: 0, building: 0 }, edges = [];
  Object.keys(DEFS).forEach(w => { const { W, H: Hh } = dims(w);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const k = w + ' ' + x + ',' + y, d = { world: w, x, y, turn: turns[n++ % 4] }, p = named.get(k);
      if (p) { red(p[0], p[2], d, p[1]); continue; }
      if (DEFS[w][y][x] !== '.') { swept++; red('floor', 'the letter ' + JSON.stringify(DEFS[w][y][x]) + ' at ' + tileName(w, x, y), d, floorWords(w, x, y)); continue; }
      good('on plain floor at ' + tileName(w, x, y), d);
      /* what that good tile stands beside, and where */
      const nb = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) nb.push([x + dx, y + dy]);
      nb.forEach(([u, v]) => { const q = named.get(w + ' ' + u + ',' + v), ch = DEFS[w][v] && DEFS[w][v][u];
        if (q && q[0] === 'rails') beside[/stop/.test(q[2]) ? 'stop' : 'rails']++;
        if (q && q[0] === 'place') beside.place++;
        if (ch === E.OUTLINEG) beside.building++; });
      if (w === 'lane' && (x === 0 || y === 0 || x === W - 1 || y === Hh - 1)) edges.push(x + ',' + y);
      if (w === 'lane' && x < A.W && y < A.H) { const q = named.get('yard ' + x + ',' + y); if (q || DEFS.yard[y][x] !== '.') sentence4.push(q ? q[0] : 'floor'); } } });
  { const FWD = [Object.assign({}, LINE, { from: lo, to: hi })];
    railsA.forEach(([x, y]) => red('rails', 'the line declared forwards, ' + tileName('yard', x, y), { world: 'yard', x, y, turn: 0 }, H.rails(tileName('yard', x, y), LINE.row), { lines: FWD }));
    LINE.stops.forEach(s => red('rails', 'the stop of the line declared forwards', { world: 'yard', x: s.x, y: s.y, turn: 0 }, H.stop(tileName('yard', s.x, s.y)), { lines: FWD }));
    [lo - 1, hi + 1].forEach(x => good('one past an end of the line declared forwards, ' + tileName('yard', x, LINE.row), { world: 'yard', x, y: LINE.row, turn: 0 }, { lines: FWD })); }
  { const NOOK = Object.assign({}, DEFS, { nook: ['.#', '#.'] });
    [[0, 0], [1, 1]].forEach(([x, y]) => red('reach', 'a corner whose only open sides are off its world, ' + tileName('nook', x, y), { world: 'nook', x, y, turn: 0 }, H.reach(tileName('nook', x, y)), { defs: NOOK })); }
  { const LONG = 'a_world_whose_id_runs_far_past_twenty', LD = Object.assign({}, DEFS, { [LONG]: DEFS.lane });
    red('bounds', 'one past the west edge of a world with a long id', { world: LONG, x: -1, y: 3, turn: 0 }, H.bounds(LONG.slice(0, 20) + '… (-1,3)', B.W, B.H), { defs: LD });
    red('world', 'a world whose id is far too long to show', w1(GA, 'world', 'w'.repeat(40)), H.world('"' + 'w'.repeat(20) + '…"'));
    red('grid', 'y in words far too long to show', w1(GB, 'y', 'y'.repeat(40)), H.grid('y', '"' + 'y'.repeat(20) + '…"')); }
  { const got = ask('four faults at once', { world: 'yard', x: -1, y: 4, turn: 4, way: 'pink', colour: 'red' });
    if (got && got.map(f => f.rule).join() !== 'key,bounds,turn,way') F.push('a declaration with four faults drew ' + (got.map(f => f.rule).join(', ') || 'nothing') + ', and bikeFaults names every fault: key, bounds, turn, way'); }
  { const TWO = [LINE, { world: 'yard', row: 5, from: 1, to: 9 }];
    good('on a second line of the same world, which never runs, yard (5,5)', { world: 'yard', x: 5, y: 5, turn: 0 }, { lines: TWO });
    red('rails', 'the first line beside a second, yard (6,3)', { world: 'yard', x: 6, y: 3, turn: 0 }, H.rails('yard (6,3)', LINE.row), { lines: TWO }); }
  red('way', 'a colourway said as null', w1(GA, 'way', null), H.way('null', NAMES));
  good('on a tile walled in by the rows first handed and open in the rows handed now, yard (3,6)', { world: 'yard', x: 3, y: 6, turn: 0 }, { defs: Object.assign({}, DEFS, { yard: DEFS.yard.map((r, y) => y === 5 ? r.slice(0, 3) + '.' + r.slice(4) : r) }) });
  good('with no prototype, at yard (4,2)', Object.assign(Object.create(null), { world: 'yard', x: 4, y: 2, turn: 0 }));
  Object.keys(beside).forEach(k => { if (!beside[k]) F.push('no good declaration stands beside ' + (k === 'stop' ? 'the stop' : k === 'rails' ? 'the rails' : k === 'place' ? 'a person\'s place' : 'a building') + ', so a rule that reaches past its own tiles there would not be seen'); });
  if (edges.length !== edge.length) F.push('the borderless world holds ' + edges.length + ' good declarations on its edges, of ' + edge.length + ' edge tiles');
  ['rails', 'floor', 'reach', 'place'].forEach(r => { if (sentence4.indexOf(r) < 0) F.push('no good declaration stands in the second world on a square where the first world refuses under ' + r); });
  /* the four sides a person may walk up from, each alone */
  Object.keys(ONESIDE).forEach(side => { const [w, x, y] = ONESIDE[side], rows = DEFS[w];
    const open = [[0, -1, 'up'], [0, 1, 'down'], [-1, 0, 'left'], [1, 0, 'right']].filter(([dx, dy]) => rows[y + dy] && rows[y + dy][x + dx] === '.').map(q => q[2]);
    if (open.join() !== side) F.push('the tile open on its ' + side + ' side only, ' + tileName(w, x, y) + ', is open ' + (open.join(', ') || 'nowhere') + ' in the check\'s own world');
    if (named.has(w + ' ' + x + ',' + y) || placeAt(w, x, y)) F.push('the tile open on its ' + side + ' side only is a plant, so it holds no good declaration'); });
  // the turn
  [[4, '4'], [1.5, '1.5'], ['1', '"1"'], [-1, '-1'], [undefined, 'undefined'], [null, 'null']].forEach(([v, s], i) =>
    red('turn', 'turn ' + s + (i % 2 ? ', in the second world' : ''), w1(i % 2 ? GB : GA, 'turn', v), H.turn(s, T)));
  turns.forEach(t => { good('turned ' + t + ' in the first world', w1(GA, 'turn', t)); good('turned ' + t + ' in the second world', w1(GB, 'turn', t)); });
  // the way, read from the library
  red('way', 'a colourway there is not', w1(GA, 'way', 'pink'), H.way('"pink"', NAMES));
  red('way', 'a colourway by number, in the second world', w1(GB, 'way', 3), H.way('3', NAMES));
  red('way', 'a colourway in the wrong case', w1(GA, 'way', NAMES[0].replace(/^./, c => c.toUpperCase())), H.way(JSON.stringify(NAMES[0].replace(/^./, c => c.toUpperCase())), NAMES));
  red('way', 'a colourway with a space after it', w1(GB, 'way', NAMES[0] + ' '), H.way(JSON.stringify(NAMES[0] + ' '), NAMES));
  red('way', 'a colourway whose name is far too long to show', w1(GA, 'way', 'w'.repeat(30)), H.way('"' + 'w'.repeat(20) + '…"', NAMES));
  NAMES.forEach(nm => good('in the colourway ' + JSON.stringify(nm), w1(GA, 'way', nm)));
  good('with no colourway said', w1(GB, 'way'));
  { const other = Object.assign({}, lib, { motorbike: Object.assign(() => [], { colourways: [{ name: 'plain' }, { name: 'bright' }], front: [0, 0, 1] }) });
    red('way', 'a colourway of the real library, handed a library with others', w1(GA, 'way', NAMES[1]), H.way(JSON.stringify(NAMES[1]), ['plain', 'bright']), { lib: other });
    good('in a colourway of the library it is handed', w1(GA, 'way', 'bright'), { lib: other }); }
  // the library
  const noBike = Object.assign({}, lib); delete noBike.motorbike;
  red('library', 'a library with no motorbike, a colourway said', w1(GB, 'way', NAMES[0]), H.library(), { lib: noBike });
  red('library', 'no library at all', GA, H.library(), { lib: undefined });
  red('library', 'a motorbike with no colourways', GA, H.library(), { lib: Object.assign({}, lib, { motorbike: () => [] }) });
  red('library', 'a motorbike that is not a shape', GB, H.library(), { lib: Object.assign({}, lib, { motorbike: { colourways: lib.motorbike.colourways } }) });
  red('library', 'a motorbike the library only inherits', GA, H.library(), { lib: Object.create({ motorbike: lib.motorbike }) });
  /* every rule has a plant, and every rule that is asked in a world without a tram line has one in the second world too (a
     plant for shape or world names no world it stands in) */
  const asked = new Set(plants.map(p => p.rule)), none = RULES.filter(r => !asked.has(r));
  if (none.length) F.push('no plant asks the rule(s) ' + none.join(', '));
  const inLane = new Set(plants.filter(p => p.decl && typeof p.decl === 'object' && p.decl.world === 'lane').map(p => p.rule)),
    notLane = RULES.filter(r => ['rails', 'shape', 'world'].indexOf(r) < 0 && !inLane.has(r));
  if (notLane.length) F.push('no plant stands in the second world for the rule(s) ' + notLane.join(', ') + ', so a rule that reads only the first world there would not be seen');
  /* off by default: nothing declared names nothing */
  { const got = ask('a pack that declares none', undefined); if (got && got.length) F.push('a pack that declares no BIKEAT is refused: ' + got.map(f => f.msg).join(' | ')); }
  /* the half "how to fix it" for the turn names the facings of BIKETURN, in its order: the words the plant holds were built
     from the table, so a refusal that names them in another order is red above; say so once more, plainly, if it was */
  /* ---- 8 · off, and called once (ride step 2): no world declares BIKEAT; bikeFaults is called exactly once, by bikeBoot, and
     bikeBoot exactly once, from the boot ---- */
  const files = d => { const out = []; const walk = p => fs.readdirSync(path.join(ROOT, p), { withFileTypes: true }).forEach(e => {
    const q = p + '/' + e.name; if (e.isDirectory()) walk(q); else if (/\.(js|html)$/.test(e.name)) out.push(q); }); if (fs.existsSync(path.join(ROOT, d))) walk(d); return out; };
  ['content/meridian', 'content/gauge', 'content/horno'].forEach(d => files(d).forEach(f => { const t = read(f).split('\n');
    t.forEach((l, i) => { const m = new RegExp('\\b(' + ['BIKEAT'].concat(NEW, BOOTNEW).join('|') + ')\\b').exec(l);
      if (m) F.push(f + ':' + (i + 1) + ' says ' + m[1] + ', and no world parks the motorbike yet'); }); }));
  const blockFrom = src.lastIndexOf('/*', region.from) >= 0 && src.slice(src.lastIndexOf('/*', region.from), region.from).indexOf(MARK) >= 0 ? src.lastIndexOf('/*', region.from) : -1;
  if (blockFrom < 0) F.push('the comment that opens the motorbike\'s block, ' + JSON.stringify(MARK) + ', is not right before its tables in engine/engine.js');
  /* inside the rules' block itself: with its comments and its words in quotes set aside, bikeFaults is named once (where it is
     declared) and BIKEAT never, so the rules read no pack's declaration and call themselves nowhere */
  { const bare = blank(region.code), nf = (bare.match(/\bbikeFaults\b/g) || []).length, nb = (bare.match(/\bBIKEAT\b/g) || []).length;
    if (nf !== 1) F.push('the motorbike\'s block names bikeFaults ' + nf + ' time(s) outside its comments and its words, and it is named once, where it is declared: only bikeBoot calls it');
    if (nb) F.push('the motorbike\'s block reads BIKEAT ' + nb + ' time(s) outside its comments and its words, and only bikeBoot reads a pack\'s BIKEAT'); }
  /* the boot's block: its opening comment (BOOTMARK) and its code from `const BIKEPARK=` to the end of `function bikeBoot(`.
     With its comments and its words in quotes set aside, bikeBoot is named once (where it is declared), and bikeFaults once,
     inside bikeBoot's own body: one call, by bikeBoot */
  let boot = null;
  { const a = lineAt(src, 'const BIKEPARK='), b = lineAt(src, 'function bikeBoot('), e = b < 0 ? -1 : stmtEnd(src, b);
    const c = a < 0 ? -1 : src.lastIndexOf('/*', a), opens = c >= 0 && src.slice(c, src.indexOf('*/', c)).indexOf(BOOTMARK) >= 0;
    if (a < 0) F.push('engine/engine.js has no line that starts "const BIKEPARK=", so where the motorbike is parked at boot was not read');
    else if (b < 0 || b < a || e < 0) F.push('engine/engine.js has no line that starts "function bikeBoot(" after BIKEPARK, ending where this check finds its end, so whether the boot calls the rules once was not read');
    else if (!opens) F.push('the comment that opens the motorbike\'s boot, ' + JSON.stringify(BOOTMARK) + ', is not right before BIKEPARK in engine/engine.js');
    else boot = { from: c, code0: a, body: b, to: e };
    if (boot && region.to > boot.from) F.push('the motorbike\'s boot opens before the end of its rules in engine/engine.js, and it stands after them');
    if (boot) { const bare = blank(src.slice(boot.code0, boot.to)), off = boot.body - boot.code0, fnB = bare.slice(off), hits = [], re = /\bbikeFaults\b/g; let m;
      while ((m = re.exec(bare))) hits.push(m.index);
      const nB = (bare.match(/\bbikeBoot\b/g) || []).length;
      if (hits.length !== 1) F.push('the motorbike\'s boot names bikeFaults ' + hits.length + ' time(s) outside its comments and its words, and the rules are called exactly once, by bikeBoot');
      else if (hits[0] < off) F.push('the motorbike\'s boot calls bikeFaults outside bikeBoot\'s own body, and only bikeBoot calls the rules');
      else if (!/\bbikeFaults\s*\(/.test(fnB)) F.push('bikeBoot names bikeFaults and never calls it, so the rules are not asked at boot');
      if (nB !== 1) F.push('the motorbike\'s boot names bikeBoot ' + nB + ' time(s) outside its comments and its words, and it is named once, where it is declared: only the boot calls it'); } }
  /* the blocks that READ the parked motorbike, each its opening comment (its mark) and its code to the end of its function:
     the motorbike parked in 3D (ride step 3, mq-v362) in engine/engine3d.js, t3Bike, reading BIKEPARK and BIKETURN; and the
     motorbike in your way (ride step 4, mq-v363) in engine/engine.js, bikeInWay, reading BIKEPARK. With its comments and its
     words in quotes set aside, each names its own reads and nothing else of the rules', the boot's or BIKEAT, and it only
     reads them: nothing written to any, after any chain of keys, and none handed to Object.assign, defineProperty or
     setPrototypeOf */
  const READERS = [
    { file: 'engine/engine3d.js', name: 't3Bike', mark: MARK3D, reads: READ3D, what: 'the motorbike parked in 3D' },
    { file: 'engine/engine.js', name: 'bikeInWay', mark: MARKWAY, reads: READWAY, what: 'the motorbike in your way' },
    /* where it stands now (ride step 9a): starts from the parking, read; its place is its own, written here alone */
    { file: 'engine/engine.js', name: 'bikeAt', mark: MARKPLACE, reads: ['BIKEPARK', 'BIKETURN'], owns: PLACENEW, what: 'the motorbike\'s place' },
    { file: 'engine/engine.js', name: 'bikeRidden', mark: MARKRIDE, reads: ['BIKEPARK'], owns: RIDENEW, what: 'the motorbike ridden' },
    /* the way it faces (mq-v395): reads the turns, and writes its own BIKEHEAD alone; it asks bikePress to get him off, and never names the ridden state */
    { file: 'engine/engine.js', name: 'bikeStraight', mark: MARKFACE, reads: ['BIKETURN'], owns: FACENEW, what: 'the way the motorbike faces' },
    /* getting on and off (ride step 8a): writes the ridden state, its own as the ridden block's is, and reads the parking and the turns */
    { file: 'engine/engine.js', name: 'bikeSwap', mark: 'THE MOTORBIKE, GETTING ON AND OFF', reads: ['BIKEPARK', 'BIKETURN'], owns: RIDENEW, what: 'getting on and off the motorbike' },
    /* the movement on and off (ride step 19): writes its own movement and never the ridden state (at the end of getting on it asks
       bikeSwap, one of the ridden state's two writers, to seat him), and reads the turns to say which way the motorbike faces */
    { file: 'engine/engine.js', name: 'bikeMount', mark: MARKMOUNT, reads: ['BIKETURN'], owns: MOUNTNEW, what: 'getting on and off as a movement' },
    /* it shuts nothing (mq-v379): the roll back before he gets off, its own; reads the turns, and asks the parking rules' square
       (bikeTile) of the one it would stop on; the ridden state it never names (bikeRidden answers it, bikePress gets him off) */
    { file: 'engine/engine.js', name: 'bikeBack', mark: MARKBACK, reads: ['BIKETURN', 'bikeTile'], owns: BACKNEW, what: 'the roll back that shuts nothing' },
    /* across a world's edge (mq-v377): reads whether a motorbike is parked, and asks the parking rules' square (bikeTile) of each
       marked way out's landing, saying its refusals in their words (bikeSay, bikeShow, bikeCut); writes its own BIKEWAYS alone */
    { file: 'engine/engine.js', name: 'bikeWaysBoot', mark: MARKWAYS, reads: ['BIKEPARK', 'bikeTile', 'bikeSay', 'bikeShow', 'bikeCut'], owns: WAYSNEW, what: 'the motorbike across a world\'s edge' },
    /* seated (ride step 7b): the 3D body sits on the ridden bike, turned as the bike is; since mq-v395 both ask bikeFace which way that is, and read not even the turns */
    { file: 'engine/engine3d.js', name: 't3BikeSeat', mark: 'SEATED', reads: [], what: 'seated on the motorbike' },
    /* it follows (ride step 9c): the 3D motorbike set where it stands now, turned as it faces (bikeFace) */
    { file: 'engine/engine3d.js', name: 't3BikeFollow', mark: 'THE MOTORBIKE FOLLOWS', reads: [], what: 'the motorbike following him' }];
  const readers = [];
  READERS.forEach(R => { const t = read(R.file), says = R.reads.length ? R.reads.join(' and ') + ' alone' : 'none of them';
    if (t === null) { F.push('this tree has no ' + R.file + ', so where ' + R.what + ' reads BIKEPARK was not read'); return; }
    const b = lineAt(t, 'function ' + R.name + '('), e = b < 0 ? -1 : stmtEnd(t, b), c = b < 0 ? -1 : t.lastIndexOf('/*', b);
    if (b < 0 || e < 0) { F.push(R.file + ' has no line that starts "function ' + R.name + '(", ending where this check finds its end, so what ' + R.what + ' reads was not read'); return; }
    if (c < 0 || t.slice(c, t.indexOf('*/', c)).indexOf(R.mark) < 0) { F.push('the comment that opens ' + R.what + ', ' + JSON.stringify(R.mark) + ', is not right before ' + R.name + ' in ' + R.file); return; }
    /* the whole block is read, from the end of its opening comment to the end of its function: code set between the two is
       read too, not passed over (ride step 7) */
    const b0 = t.indexOf('*/', c) + 2, own = R.owns || [];
    readers.push({ file: R.file, from: c, to: e }); const bare = blank(t.slice(b0, e)), re = new RegExp('\\b(' + ['BIKEAT'].concat(NEW, BOOTNEW, RIDENEW, PLACENEW, MOUNTNEW, WAYSNEW, BACKNEW, FACENEW).join('|') + ')\\b', 'g'); let m;
    while ((m = re.exec(bare))) { const nm = m[1], ln = t.slice(0, b0 + m.index).split('\n').length;
      if (own.indexOf(nm) >= 0) continue;   /* its own state: written here, and only here */
      if (R.reads.indexOf(nm) < 0) { F.push(R.file + ':' + ln + ' names ' + nm + ' in ' + R.what + ', and it reads ' + says + (own.length ? ' and its own ' + own.join(' and ') : '')); continue; }
      const after = bare.slice(m.index + nm.length).replace(/^(\s*(\.\s*\w+|\[[^\]]*\]))*/, ''), before = bare.slice(0, m.index);
      if (/^\s*(=(?!=)|\+\+|--|[-+*\/%&|^]=|\*\*=|<<=|>>>?=)/.test(after) || /(\+\+|--|\bdelete)\s*$/.test(before) || /\bObject\s*\.\s*(assign|defineProperty|defineProperties|setPrototypeOf)\s*\(\s*$/.test(before))
        F.push(R.file + ':' + ln + ' writes to ' + nm + ' in ' + R.what + ', and it only reads it'); }
    { const k = /\b(eval|Function|Reflect|globalThis)\b|\b(window|self)\s*\[/.exec(bare); if (k) F.push(R.file + ':' + t.slice(0, b0 + k.index).split('\n').length + ' reaches for ' + k[0] + ' in ' + R.what + ', a road to a name this check cannot read, and it names ' + says + (R.reads.length ? ' and only reads ' + (R.reads.length > 1 ? 'them' : 'it') : '')); } });
  /* everywhere else (every engine file and the shell): none of the rules' names, BIKEAT, or the boot's own, except bikeBoot
     called ONCE, on a line of its own that opens with the call, in the boot section after structureAudit */
  const callers = [], bootCalls = [], BOOTSEC = '/* ---------- boot ---------- */';
  files('engine').concat(fs.existsSync(path.join(ROOT, 'index.html')) ? ['index.html'] : []).forEach(f => { const t = read(f);
    NEW.concat(['BIKEAT'], BOOTNEW, RIDENEW, PLACENEW, MOUNTNEW, WAYSNEW, BACKNEW, FACENEW).forEach(nm => { const re = new RegExp('\\b' + nm + '\\b', 'g'); let m;
      while ((m = re.exec(t))) { if (f === 'engine/engine.js' && ((blockFrom >= 0 && m.index >= blockFrom && m.index < src.indexOf('*/', blockFrom) + 2) || (m.index >= region.from && m.index < region.to) ||
          (boot && m.index >= boot.from && m.index < boot.to))) continue;
        if (readers.some(k => k.file === f && m.index >= k.from && m.index < k.to)) continue;   /* a block that reads the parked motorbike, read above */
        const ln = t.slice(0, m.index).split('\n').length;
        if (f === 'engine/engine.js' && nm === 'bikeBoot') { bootCalls.push({ at: m.index, ln, own: t.lastIndexOf('\n', m.index) + 1 === m.index && /^bikeBoot\(\);/.test(t.slice(m.index)) }); continue; }
        callers.push(f + ':' + ln + ' (' + nm + ')'); } }); });
  if (callers.length) F.push('the motorbike\'s rules or its boot are named outside their own blocks, and only the boot calls bikeBoot, once: ' + callers.slice(0, 4).join(', ') + (callers.length > 4 ? ' and ' + (callers.length - 4) + ' more' : ''));
  { const sec = src.indexOf(BOOTSEC), audit = src.indexOf('\nstructureAudit()', sec);
    if (sec < 0) F.push('engine/engine.js has no ' + JSON.stringify(BOOTSEC) + ', so where bikeBoot is called was not read');
    else if (bootCalls.length !== 1) F.push('engine/engine.js names bikeBoot ' + bootCalls.length + ' time(s) outside its own block' + (bootCalls.length ? ' (line ' + bootCalls.map(c => c.ln).join(', line ') + ')' : '') + ', and the boot calls it exactly once');
    else if (!bootCalls[0].own || bootCalls[0].at < sec) F.push('engine/engine.js names bikeBoot at line ' + bootCalls[0].ln + ', and it is called once, as a line of its own in the boot section');
    else if (audit < 0 || bootCalls[0].at < audit) F.push('engine/engine.js calls bikeBoot at line ' + bootCalls[0].ln + ', before structureAudit, and it is called after it, where every arrival exists'); }
  if (!files('engine').length) F.push('this tree has no engine/ folder this check could read, so whether anything calls the rules was not asked');

  if (F.length) { F.slice(0, 40).forEach(m => console.log('FAIL: ' + m)); if (F.length > 40) console.log('… and ' + (F.length - 40) + ' more');
    console.log('\n' + F.length + ' thing(s) wrong with the motorbike\'s parking rules.'); return 1; }
  console.log('COUNT-ONLY: ' + plants.length + ' plants asked (' + RULES.map(r => r + ' ' + plants.filter(p => p.rule === r).length).join(', ') + '), ' + swept + ' of them tiles of a letter no plant was written for');
  console.log('COUNT-ONLY: ' + goods.length + ' good declarations asked, each naming nothing: ' + edges.length + ' on the borderless world\'s edges, ' + sentence4.length + ' in the second world on squares the first world refuses; good tiles beside a refused one, counted once for each refused tile beside them: the rails ' + beside.rails + ', the stop ' + beside.stop + ', a person\'s place ' + beside.place + ', a building ' + beside.building);
  console.log('COUNT-ONLY: ' + calls + ' calls, ' + refusals + ' refusals; the longest, said as a warning, is ' + longest.length + ' characters of ' + LIMIT + ': ' + longest);
  console.log('OK — the motorbike\'s parking rules: twelve rules each red on its own plant in one sentence of two halves, every edge and end, every world its own, no more than the rule on every tile, the turn from DIRS, pure, and called once, by bikeBoot, called once from the boot; what it parked is read, never written, by the motorbike parked in 3D alone.');
  return 0;
}
module.exports.nodeCheck = nodeCheck;
if (require.main === module) { let code; try { code = nodeCheck(); } catch (e) { console.log('FAIL: the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')); code = 1; } process.exitCode = code; }
