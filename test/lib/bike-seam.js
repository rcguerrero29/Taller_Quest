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
   8 · OFF AND CLOSED: Meridian, the gauge and the oven world declare no BIKEAT; nothing in the engine calls the new code yet
       (grep proves it). A tree missing engine/shapes.js, any of the new tables, DIRS, or content/meridian is a red with its
       own sentence (fail closed), never a pass.
   COUNT-ONLY lines print how many plants, good declarations and refusals were asked, and the longest refusal. */
