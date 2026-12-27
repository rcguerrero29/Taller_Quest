/* THE MOTORBIKE AT BOOT, CLOSED BY DEFAULT — the check (engine/engine.js, grep "THE MOTORBIKE AT BOOT"; ride step 2 of 17).
   SKELETON (the session's, 2026-12-16): the sentences this check must hold, written before the code. A builder fills in the
   check, plants each fault in a copy OUTSIDE the repository, and quotes what it printed; every sentence is seen RED on its
   plant before it is trusted. A sentence the code shows to be wrong is challenged with a file and a line, not built round.
   It needs a browser (the boot runs only in a page). Every declaration here is planted on a page of its own by init script,
   on an invented test street, as test/lib/structures-seam.js stands its arcade: never in any pack's content.

   1 · OFF WHERE NOTHING IS DECLARED: Meridian, the gauge and the oven world declare no BIKEAT, and in each: BIKEPARK.at is
       null, BIKEPARK.bad is empty, no warning of kind "bike" is said, every world's rows are exactly as before, and in every
       camera Meridian's frames are byte for byte the base engine's. Nothing in play. A tile whose shape says a part the base's
       engine never learned (setAside, test/lib/unread.js) is hidden in the 3D frame on both and said aloud, with how many and of
       which letters; all else in its world is held as ever (its plants are written in test/lib/bike-3d.js, 2026-12-27).
   2 · CALLED ONCE, FROM THE BOOT: the rules (bikeFaults) are called exactly once, by bikeBoot, and bikeBoot exactly once, from
       the boot; test/lib/bike-seam.js sentence 8 ("nothing in the engine calls the new code yet") becomes this sentence, and
       its grep is red on a second call anywhere.
   3 · A GOOD DECLARATION PARKS, AND NOTHING MORE: BIKEPARK.at is a frozen copy {world, x, y, turn, way}; `way` left out is the
       first colourway of the library's motorbike; no warning; the rows, the solid letters, the world's people and every frame
       are exactly as with no BIKEAT, the 3D camera's with the parked motorbike's own mesh hidden (step 3 stands it there, and
       test/lib/bike-3d.js holds it; nothing in the way until step 4).
   4 · A FAULT PARKS NOTHING AND SAYS ONE THING: any rule broken gives BIKEPARK.at null, BIKEPARK.bad every fault in BIKERULES'
       order, and exactly ONE warning, kind "bike", critical, reading "<rule>: <sentence>" of the first fault, within the 160
       characters a warning keeps; three faults at once still say one warning. (ASSUMED by the session, see the engine's
       paragraph: the first fault only.)
   5 · NO 3D CAMERA, NO MOTORBIKE: a game whose CAMERAS leave out "3d" parks nothing and says one warning "camera: <what is
       wrong>; <how to fix it>" (the motorbike stands in the 3D camera only until the flat cameras' slice; add "3d" to the
       cameras or take BIKEAT out), one sentence in two halves like every refusal; the rules are not asked, so no `library`
       refusal is said, though the shape library is not loaded.
   6 · THE BOOT HANDS THE RULES THE REAL THINGS, each planted on the test street and each red when the boot hands something
       else (an empty list, the rows before stamping):
       · the rows as the outlines AND the structures stamped them: a BIKEAT on a tile a structure shuts is refused, under floor;
       · every tile the game stands a person on: the hero's spawn, the way into the park, a door's landing, a trolley pass stop,
         a storefront's handover doorstep and the building site's step-out, each refused under place AT BOOT (this pins what
         test/lib/bike-seam.js records as NOT COVERED, r15: the places at boot are arrivals', not only the outlines');
       · a person a world stands still (a shopkeeper, a seated customer): refused under place. ASSUMED by the session: a
         wanderer's starting tile is not a place (step 5 walks wanderers round it);
       · the tram lines (TROLLEYAT) and the doors (PORTALS) as the pack declares them.
   7 · CLOSED WHEN IT CANNOT BE READ: a BIKEAT whose reading throws (a getter that throws, a Proxy whose every trap throws), and
       rules that throw, park nothing and say one warning; the game boots with no page error, even when what was thrown has
       no words (no message and no way to be made text).
   8 · A COPY, NOT A REFERENCE: changing BIKEAT after the boot (its x, its world, its way) changes nothing BIKEPARK.at says.
   9 · THE RECORD: docs/TAGS.md gains BIKEAT's row and docs/NEW-WORLD.md its line, as STRUCTURES' have theirs; GAMEV and CACHE
       move to mq-v361 together; scripts/pick-checks.js knows this check and every file it reads.

   HOW EACH IS ASKED (the builder's, 2026-12-16).
   · THE PAGES. Every page is a fresh page of the shell under test, its own game loop never run (requestAnimationFrame stood
     in for nothing by init script, so nobody walks and nothing moves between two pages; a frame is drawn by hand), the dice
     the run's (test/engine.smoke.js hands its number to every page; run alone, a fixed one). A BIKEAT is planted by init
     script (window.BIKEAT, any expression, a getter or a Proxy included), and on two pages as a pack declares it: `const
     BIKEAT=` ahead of the routed engine/boot.js, a classic script before the engine, so it is a binding of the page and no
     property of window (one good, one refused on the hero's spawn; a page where window has a BIKEAT all the same is a red).
     And on one page in a classic script of its OWN (OWNCONST): the routed engine/boot.js begins by writing a `<script src>`
     for a file this check alone serves, so it runs as a global script of its own after boot.js, before three.min.js and the
     engine; a `const BIKEAT=` whose making throws, prefixed onto boot.js itself, would stop boot.js, and an init script is
     no global script (the verifier's try: the plant did not take). Its initializer throws, so the binding is declared and
     can never be read.
     THE TEST STREET is stood by the boot's first lines: the page is handed engine/boot.js with PREFIX before it, so it runs
     after the pack's content and before the engine, and adds to the pack's own tables (or declares them where the pack
     has none): two worlds, "bk" 20 by 10 and "bm" 12 by 7 (differing in width and height); a door each way ("E"); a person
     stood still by a letter ("q", WNPC, still);
     the hero's spawn and the way into the park (PLACES); a trolley pass stop (TRV); a storefront's handover doorstep and the
     building site's step-out (GROWTH); a room's host (INTERVIEW), who stands still on plain floor; a wanderer (CHILL); a tram
     line declared backwards with a stop (TROLLEYAT); a building from an outline (OUTLINES) and an arcade on a half tile
     (STRUCTURES), so the rows are stamped. A street page with no BIKEAT is opened first; a street page that does not stand
     both worlds, its building and its arcade, or never asked for engine/boot.js, is a red that says nothing was asked.
   · 1. Three pages of the pack as it ships: this engine twice and the base's engine/engine.js and engine/engine3d.js (`git show <base>`, origin/main
     or --base <ref>, handed to the page by route; a page that never asked for both is a red). CLOSED: a base this clone
     cannot read is a red that says how to fetch it, not a note (until the fixer's change of 2026-12-16 it was a note, and
     the frames went unasked with a green); every checkout on GitHub fetches every branch (fetch-depth 0), and the engine's
     own check is already red without origin/main (test/engine.smoke.js, grep "no git, or no origin/main").
     On the first: no BIKEAT, BIKEPARK.at null, its list empty, no log entry of kind "bike" and no console line of the motorbike, BIKEPARK and its list frozen. Then
     every world's rows, rows0, grid and people and the solid letters, and a frame of every world in every camera (the
     clock, performance.now and the dice held, the player on the world's first tile a person may stand on; the 3D frame
     rendered and read back), each frame drawn twice on its page and the same both times, of more than one colour, and
     the same on the second page of this engine, before it is held to the base's.
   · 3. A good declaration in each world (bk beside the tram line with no colourway, so the first; bm turned 3 in the
     second colourway): BIKEPARK.at exactly {world,x,y,turn,way} with those five keys in that order, frozen, its way the
     first of engine/shapes.js's colourways when none is said; no fault, no warning; the rows, solid letters, people and a
     frame of both street worlds in every camera the same as the street page with no BIKEAT.
   · 4 and 6. Each refusal (PLANTS) on a page of its own: BIKEPARK.at null; BIKEPARK.bad's rules exactly the plant's; the
     first refusal's two halves each matched whole; exactly ONE log entry of kind "bike", critical, said once, reading
     "<rule>: <what is wrong>; <how to fix it>" whole; exactly one console line, "CRIT bike: " and the same; within 160
     characters; BIKEPARK, its list and each fault in it frozen; and every page's rows, solid letters and people the street's with none,
     and its log's entries of every other kind the street's too (the boot says one warning, the motorbike's, and no other). The
     places at boot: the spawn, the way into the park, a door's landing in each world, a trolley pass stop, a storefront's
     doorstep, the building site's step-out and a room's host each refused under place; the still person by a letter under
     floor (see the engine's paragraph); a pier's tile and a building's tile under floor (the rows as stamped); the line's
     first and last tile and its stop under rails; a door in each world as a door; a wall in the second world. Six near
     misses beside them park (beside the spawn, a wanderer's start, the arcade's open arch, one past the line's end, beside
     the stop, beside the building). Three faults at once (a key, a turn, a way): all three kept in BIKERULES' order, one
     warning, the key's. A key the motorbike does not have, whose getter counts its reads: named under key, read not once
     (bikeSnap names the other keys and reads none of them). A refusal of exactly 160 characters: the page's motorbike is handed one more colourway (lines run
     after engine/shapes.js) whose name makes the way refusal 160, and the warning keeps it whole.
   · 5. The pack as it ships, its CAMERAS made ["top","front"] by the boot's first lines (the shape library then not loaded):
     a declaration the rules would pass and one with four faults each draw the camera refusal alone, said whole, once; and a
     declaration whose getters count their reads (the one in 8) draws it with none of its keys read, since the rules are not
     asked.
   · 7. A getter that throws, a Proxy whose every trap throws, and a motorbike whose colourways throw when read (the rules
     throw): each the "read" refusal alone, said once, whole, with the error's own words, and the page booted with no error.
     And two getters that throw a thing with no words, Object.create(null) and a Proxy whose every trap throws: the refusal
     says "it threw something with no words"; on all five the game boots on past the motorbike to the save (SV exists).
     And a pack's `const BIKEAT=` whose making throws, in a script of its own (the pages, above): the page first shows the
     plant took (typeof BIKEAT there throws a ReferenceError, or the page is a red that says it did not test what it says),
     and its only page error is the plant's own; then the game boots on to the save, BIKEPARK.bad holds exactly the "read"
     refusal with the words the page's own read of BIKEAT throws, said once, whole, frozen, and BIKEPARK.at is null. A
     pack's `let BIKEAT=` whose making throws, in a script of its own, is asked the same way (the third fresh read's page).
     And three accessors BIKEAT on window, planted after engine/shapes.js, whose reads answer differently (the third fresh
     read's pages): the FIRST read throws and every later read answers a good declaration (bk (15,3), parked on every other
     page), so a boot that dropped what its first read threw would park it and say nothing; the first read answers and the
     second throws a thing with no words; and every read throws. Each: the "read" refusal alone, with what was thrown in its
     own words, said once, whole, frozen, nothing parked, no page error, and the game booted on to the save.
   · 8 (and 3: READ ONCE). A declaration whose five getters, one for each key BIKEKEYS lists, count their reads and answer
     differently from the second read on (world bk then bm, x 15 then 1, y 3 then 1, turn 0 then 2, way the first colourway
     then the second; bm (1,1) is itself a good place, so a boot that read a key twice would park there, or in the second
     colourway, and say nothing): parked at its first answers, {bk,15,3,0} in the first colourway, each of the five keys read
     exactly once, so the copy parked is the very value the rules passed. (Until the second fresh read, below, the getters
     were four and `way` was not counted.)
     On each good page, after the boot: BIKEAT's x, world, way and turn changed, BIKEPARK.at written to and replaced:
     BIKEPARK.at is not BIKEAT and reads the same as before.
   · 2 is test/lib/bike-seam.js's sentence 8 (a grep, plain node). 9 is read in plain node first: docs/TAGS.md's row for
     BIKEAT naming `bikeFaults` and `THE MOTORBIKE AT BOOT`; docs/NEW-WORLD.md's list and paragraph; and scripts/pick-checks.js's
     row for this check reading every file this check reads (READS). GAMEV and CACHE moving together is test/bump.js's and
     test/smoke.js's lockstep, not read here: a check that reads the version is picked on every change of the version alone.
   Run alone:  node test/lib/bike-boot.js --index <a shell> [--base <ref>]   (about a minute on Meridian's shell)
   PLANTED (2026-12-16, 46 faults, and a 47th below, each alone in a cp -a copy of the tree outside the repository, run there as
   `node test/lib/bike-boot.js --index content/gauge/index-3d.html` (the gauge in 3D, the quickest shell with every camera) or,
   for sentence 2, `node test/lib/bike-seam.js`; all 46 red, exit 1, each with the first FAIL line it printed, word for word;
   the copy deleted after each. At least one for each sentence; for 6 one for each kind of place, the rows before stamping,
   an empty list, the tram lines and the doors; for 2 a second call of bikeFaults; for 4 three faults at once and the
   160-character refusal; for 7 a throwing getter and a throwing bikeFaults):
   · 1: a warning said with no BIKEAT (the gauge in 3D):
       FAIL: the pack as it ships declares no BIKEAT, and a warning of the motorbike was said: nothing parked
   · 1: a solid letter added with no BIKEAT (the gauge in 3D):
       FAIL: the pack as it ships: the solid letters are "#ABDFGJKPQTUVWXbds¤⊓⊤⊺⎕━▉◡◧◺☷⚱⨅⫯⬒⬓", and "#ABDFGJKPQTUVWXbds⊓⊤⊺⎕━▉◡◧◺☷⚱⨅⫯⬒⬓" on origin/main's engine
   · 1: the flat cameras draw differently once BIKEPARK exists (the gauge in 3D):
       FAIL: the pack as it ships: the top camera draws lamp differently from on origin/main's engine
   · 1: the 3D camera draws differently once BIKEPARK exists (the gauge in 3D):
       FAIL: the pack as it ships: the 3d camera draws lamp differently from on origin/main's engine
   · 2: a second call of bikeFaults, inside bikeBoot (node test/lib/bike-seam.js):
       FAIL: the motorbike's boot names bikeFaults 2 time(s) outside its comments and its words, and the rules are called exactly once, by bikeBoot
   · 2: a second call of bikeBoot in the boot (node test/lib/bike-seam.js):
       FAIL: engine/engine.js names bikeBoot 2 time(s) outside its own block (line 12282, line 12283), and the boot calls it exactly once
   · 2: bikeBoot called before structureAudit (node test/lib/bike-seam.js):
       FAIL: engine/engine.js calls bikeBoot at line 12281, before structureAudit, and it is called after it, where every arrival exists
   · 2: bikeFaults called from the 3D camera (node test/lib/bike-seam.js):
       FAIL: the motorbike's rules or its boot are named outside their own blocks, and only the boot calls bikeBoot, once: engine/engine3d.js:1 (bikeFaults)
   · 3: the colourway left out parks no way (the gauge in 3D):
       FAIL: a good declaration beside the tram line, no colourway said: BIKEPARK.at is {"world":"bk","x":15,"y":3,"turn":0}, and a good declaration parks {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream"}
   · 3: the copy parked is not frozen (the gauge in 3D):
       FAIL: a good declaration beside the tram line, no colourway said: BIKEPARK.at is not frozen, and it is a frozen copy
   · 3: the copy parked says a key of its own (the gauge in 3D):
       FAIL: a good declaration beside the tram line, no colourway said: BIKEPARK.at is {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream","parked":true}, and a good declaration parks {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream"}
   · 3: a good declaration stamps its tile solid (the gauge in 3D):
       FAIL: a good declaration beside the tram line, no colourway said: bk's rows, grid or people differ from the street with no BIKEAT
   · 3: a good declaration draws a dot in the flat cameras (the gauge in 3D):
       FAIL: a good declaration beside the tram line, no colourway said: the top camera draws bk differently from the street with no BIKEAT
   · 4: every fault said as a warning (the gauge in 3D):
       FAIL: three faults at once: the log holds 3 warning(s) of kind "bike" (key: BIKEAT says "colour", which a parked motorbike does not have; say only world, x, y, turn and way | turn: BIKEAT turn is 9, not 0, 1, 2 or 3; say 0 to face down, 1 to face left, 2 to face up or 3 to face right | way: BIKEAT way is "pink", no colourway of the motorbike; say "red and cream", "teal and graphite", "white and blue" or "black and silver"), and a refusal says exactly one
   · 4: the warning not critical (the gauge in 3D):
       FAIL: a door's landing: the warning is not critical, and a motorbike refused at boot is
   · 4: the warning without its rule (the gauge in 3D):
       FAIL: the way into the park: the warning reads "bk (4,1) is the way into the park; park it a tile away", and it reads "place: bk (4,1) is the way into the park; park it a tile away", the first fault, whole
   · 4: only the first fault kept (the gauge in 3D):
       FAIL: three faults at once: BIKEPARK.bad holds key (key: BIKEAT says "colour", which a parked motorbike does not have; say only world, x, y, turn and way), and it holds key, turn, way
   · 4: the faults kept in reverse (the gauge in 3D):
       FAIL: three faults at once: BIKEPARK.bad holds way, turn, key (way: BIKEAT way is "pink", no colourway of the motorbike; say "red and cream", "teal and graphite", "white and blue" or "black and silver" | turn: BIKEAT turn is 9, not 0, 1, 2 or 3; say 0 to face down, 1 to face left, 2 to face up or 3 to face right | key: BIKEAT says "colour", which a parked motorbike does not have; say only world, x, y, turn and way), and it holds key, turn, way
   · 4: a warning keeps 159 characters (the gauge in 3D):
       FAIL: a refusal of exactly 160 characters: the warning reads "way: BIKEAT way is \"pink\", no colourway of the motorbike; say \"red and cream\", \"teal and graphite\", \"white and blue\", \"black and silver\" or \"pppppppppppppppppp", and it reads "way: BIKEAT way is \"pink\", no colourway of the motorbike; say \"red and cream\", \"teal and graphite\", \"white and blue\", \"black and silver\" or \"pppppppppppppppppp\"", the first fault, whole
   · 4: the warning is the last fault (the gauge in 3D):
       FAIL: three faults at once: the warning reads "way: BIKEAT way is \"pink\", no colourway of the motorbike; say \"red and cream\", \"teal and graphite\", \"white and blue\" or \"black and silver\"", and it reads "key: BIKEAT says \"colour\", which a parked motorbike does not have; say only world, x, y, turn and way", the first fault, whole
   · 4: a refusal still parks (the gauge in 3D):
       FAIL: a door's landing in the second world: the motorbike was parked, {"world":"bm","x":3,"y":3,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 5: no camera check (the rules asked without the 3D camera) (the gauge in 3D):
       FAIL: no 3D camera, a declaration the rules would pass: BIKEPARK.bad holds place, library (place: lamp (1,1) is the hero's own spawn; park it a tile away | library: BIKEAT is declared, and the shape library has no motorbike; load the shape library, engine/shapes.js, with the pack), and it holds camera
   · 5: the camera refusal's fix half changed (the gauge in 3D):
       FAIL: no 3D camera, a declaration the rules would pass: the refusal says how to fix it as "add \"3d\" to the cameras, or take BIKEAT out", and it is "add \"3d\" to CAMERAS, or take BIKEAT out"
   · 5: the camera refusal and the rules both said (the gauge in 3D):
       FAIL: no 3D camera, a declaration the rules would pass: BIKEPARK.bad holds camera, library (camera: BIKEAT is declared, and this game has no 3D camera, the only one the motorbike stands in for now; add "3d" to CAMERAS, or take BIKEAT out | library: BIKEAT is declared, and the shape library has no motorbike; load the shape library, engine/shapes.js, with the pack), and it holds camera
   · 6: the hero's spawn not handed (the gauge in 3D):
       FAIL: the hero's spawn: the motorbike was parked, {"world":"bk","x":2,"y":1,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: the way into the park not handed (the gauge in 3D):
       FAIL: the way into the park: the motorbike was parked, {"world":"bk","x":4,"y":1,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: a door's landing not handed (the gauge in 3D):
       FAIL: a door's landing: the motorbike was parked, {"world":"bk","x":6,"y":1,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: a trolley pass stop not handed (the gauge in 3D):
       FAIL: a trolley pass stop: the motorbike was parked, {"world":"bk","x":8,"y":1,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: a storefront's doorstep not handed (the gauge in 3D):
       FAIL: a storefront's handover doorstep: the motorbike was parked, {"world":"bk","x":10,"y":1,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: the building site's step-out not handed (the gauge in 3D):
       FAIL: the building site's step-out: the motorbike was parked, {"world":"bk","x":12,"y":1,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: the outlines' places alone, not arrivals (the gauge in 3D):
       FAIL: the building site's step-out: the motorbike was parked, {"world":"bk","x":12,"y":1,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: no person stood still handed (the gauge in 3D):
       FAIL: a room's host, who stands still on plain floor: the motorbike was parked, {"world":"bk","x":14,"y":1,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: an empty list of places (the gauge in 3D):
       FAIL: a door's landing: the motorbike was parked, {"world":"bk","x":6,"y":1,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: the rows before stamping (the gauge in 3D):
       FAIL: a tile a structure shuts: the motorbike was parked, {"world":"bk","x":4,"y":7,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: no tram lines handed (the gauge in 3D):
       FAIL: the first tile of the tram line: the motorbike was parked, {"world":"bk","x":16,"y":4,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
   · 6: no doors handed (the gauge in 3D):
       FAIL: a door: the refusal says what is wrong as "bk (10,9) is \"E\", not plain floor", and it is "bk (10,9) is a door, \"E\""
   · 6: a wanderer's start taken as a place (against the ASSUMED sentence) (the gauge in 3D):
       FAIL: a wanderer's starting tile (ASSUMED: not a place): BIKEPARK.at is null, and a good declaration parks {"world":"bk","x":18,"y":1,"turn":2,"way":"red and cream"} (refused: place: bk (18,1) is where ~c0 stands still; park it a tile away)
   · 7: a throwing getter, with nothing to catch it (the gauge in 3D):
       FAIL: a getter that throws: BIKEPARK.bad holds nothing, and it holds read
   · 7: a throwing bikeFaults (the gauge in 3D):
       FAIL: a good declaration beside the tram line, no colourway said: BIKEPARK.at is null, and a good declaration parks {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream"} (refused: read: the motorbike's rules could not read BIKEAT: planted; declare it as one plain object: {world, x, y, turn, way})
   · 7: a throw says nothing (the gauge in 3D):
       FAIL: a Proxy whose every trap throws: BIKEPARK.bad holds nothing, and it holds read
   · 8: BIKEAT itself parked, not a copy (the gauge in 3D):
       FAIL: a good declaration beside the tram line, no colourway said: BIKEPARK.at is BIKEAT itself, and it is a copy
   · 8: the copy read from BIKEAT whenever it is asked (the gauge in 3D):
       FAIL: a good declaration beside the tram line, no colourway said: BIKEPARK.at was {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream"} and is {"world":"bm","x":1,"y":3,"turn":2,"way":"red and cream"} once BIKEAT or it was changed after the boot, and it is a frozen copy
   · 9: the tags list loses the motorbike's row (the gauge in 3D):
       FAIL: docs/TAGS.md has no row for BIKEAT that names its rules (`bikeFaults`) and its boot (`THE MOTORBIKE AT BOOT`), as STRUCTURES' row names its own
   · 9: the picker's row stops reading the tags list (the gauge in 3D):
       FAIL: scripts/pick-checks.js's row for this check does not read docs/TAGS.md, which this check reads
   · 9: GAMEV left at mq-v360 (the gauge in 3D), red on the first version of this check:
       FAIL: GAMEV is mq-v360 and CACHE mq-v361, and the boot came in mq-v361, the two together
     That reading was taken out the same day: scripts/pick-checks.js --selftest went red ("version numbers alone pick no check
     that only reads the files they are in"), since test/engine.smoke.js requires this file and a file that reads the version
     is picked on every change of the version alone. Planted again after, the same fault is GREEN here and in
     `node test/bump.js origin/main`; it is held by test/smoke.js's version lockstep (grep "version lockstep"), not run here.
   · 9: the picker's row for this check stops reading engine/ (the gauge in 3D), planted after that change:
       FAIL: scripts/pick-checks.js's row for this check does not read engine/engine.js, engine/boot.js, engine/shapes.js, which this check reads
   · 9: the new-world guide loses BIKEAT from its list (the gauge in 3D):
       FAIL: docs/NEW-WORLD.md does not list BIKEAT among what a pack may declare (the line with PETPASS and PLANTDIALS)
   PLANTED AFTER A FRESH READ (2026-12-16: a reader attacked the check and found faults it stayed green on; the fixer then
   planted each again in a cp -a copy outside the repository, run as `node test/lib/bike-boot.js --index
   content/gauge/index-3d.html`: red, exit 1, with the first FAIL line it printed, word for word; then the SAME copy with the
   fault taken out, every planted file byte for byte the tree's again, green, exit 0; the copy deleted after each. Pages run
   four at a time, so where a plant is red on two pages the first line names the one that ended first):
   · 7: the engine's guard taken out, bikeRead making what was thrown text with no try of its own (the boot stopped inside
     the catch, before the save was read):
       FAIL: a getter that throws a Proxy whose every trap throws: BIKEPARK.bad holds nothing, and it holds read
     and red the same way on the other page: "a getter that throws a thing with no words: BIKEPARK.bad holds nothing, and
     it holds read", "... the page threw: Cannot convert object to primitive value", and on both "the boot stopped before
     the save was read, so the game did not start"
   · 3 and 4: the boot reads window.BIKEAT, so a pack's const BIKEAT is never read (green on every page before, since each
     planted window.BIKEAT):
       FAIL: a good declaration said as a pack says it (const BIKEAT): BIKEPARK.at is null, and a good declaration parks {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream"}
     and "a refusal said as a pack says it (const BIKEAT): BIKEPARK.bad holds nothing, and it holds place"
   · 8 (read once): the copy parked read again from BIKEAT, not from what the rules were handed:
       FAIL: a declaration whose getters answer differently a second time: BIKEPARK.at is {"world":"bm","x":1,"y":1,"turn":2,"way":"red and cream"}, and a good declaration parks {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream"}
     and "... BIKEAT's keys were read {"world":2,"x":2,"y":2,"turn":2} time(s), and the boot reads each once"
   · 8 (read once): bikeSnap reads each listed key twice (the same two lines):
       FAIL: a declaration whose getters answer differently a second time: BIKEPARK.at is {"world":"bm","x":1,"y":1,"turn":2,"way":"red and cream"}, and a good declaration parks {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream"}
   · 5: without the 3D camera the rules asked first, and the camera refusal then put in their place:
       FAIL: no 3D camera, a declaration that counts its reads: BIKEAT's keys were read {"world":1,"x":1,"y":1,"turn":1}, and without the 3D camera the rules are not asked
   · 4: bikeSnap reads the keys BIKEKEYS does not list:
       FAIL: an unknown key whose getter counts its reads: the key colour was read 1 time(s), and a key the motorbike does not have is named, never read
   · 4: each fault in BIKEPARK.bad left unfrozen (the list itself still frozen):
       FAIL: the way into the park: a fault in BIKEPARK.bad can still be changed, and each is frozen
   · 1: the base named but missing, the copy as the tree is, run with `--base no-such-base-ride2` (the green control is the
     same copy run with `--base origin/main`):
       FAIL: the base's engine (no-such-base-ride2) could not be read (fatal: invalid object name 'no-such-base-ride2'.), so the pack's rows and frames were not held to it, and that is not a pass: fetch it first (git fetch origin), or name with --base a commit this clone holds, such as origin/main
     and a remote's branch that is not there, `--base origin/no-such-branch-ride2`, red with "fetch it first (git fetch
     origin no-such-branch-ride2), or name with --base a commit this clone holds". With the red put back to the note it was
     (the plant of the hole itself), `--base no-such-base-ride2` is GREEN, exit 0: the frames went unasked without a red.
   PLANTED AFTER A SECOND FRESH READ (2026-12-16: a second reader found two holes the check stayed green on; the round-2
   fixer planted each in a cp -a copy outside the repository, its git dir a mirror of its own, run as `node
   test/lib/bike-boot.js --index content/gauge/index-3d.html`: red, exit 1, with the first FAIL line it printed, word for
   word; then the SAME copy with the fault taken out, every planted file byte for byte the tree's again, green, exit 0; the
   copy deleted after each. The read counts quoted above for the first fresh read were printed while four getters were
   counted. Since this read, `way` is counted too, and the same plants would now print its count as well):
   · 7: the first line of bikeBoot put back as it was, typeof BIKEAT asked bare outside every try (a pack's const BIKEAT
     whose making throws then stops the rest of engine.js, and the game never starts; green before, since no page declared
     such a const):
       FAIL: a pack's const BIKEAT whose making throws, in a script of its own: the boot stopped before the save was read, so the game did not start
     and five more on the same page: the page threw ["BIKEAT made wrong","BIKEAT is not defined"], BIKEPARK.bad holds
     nothing, no warning in the log or on the console, and BIKEPARK can still be changed after the boot
   · 7, the page's own guard: the script of its own handed a const that does not throw, so nothing is left unreadable:
       FAIL: a pack's const BIKEAT whose making throws, in a script of its own: typeof BIKEAT on the page gave a value, and a const BIKEAT whose making threw throws a ReferenceError naming it, so the plant did not take and the page did not test what it says
   · 8 (read once): bikeSnap reads `way` twice (green before, when the getters were four and `way` was not counted):
       FAIL: a declaration whose getters answer differently a second time: BIKEPARK.at is {"world":"bk","x":15,"y":3,"turn":0,"way":"teal and graphite"}, and a good declaration parks {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream"}
     and "... BIKEAT's keys were read {"world":1,"x":1,"y":1,"turn":1,"way":2} time(s), and the boot reads each once"
   · 8 (read once): the parked way read again from BIKEAT.way, not from the snapshot (green before, the same way): the same
     two lines, word for word.
   PLANTED AFTER A THIRD READ (2026-12-16: a third reader found one hole in the engine and two in the check; the round-3
   fixer planted each in a cp -a copy outside the repository, its git dir a mirror of its own, run as `node
   test/lib/bike-boot.js --index content/gauge/index-3d.html`: red, exit 1, with the first FAIL line it printed, word for
   word; then the SAME copy with the fault taken out, every planted file byte for byte the tree's again, green, exit 0; the
   copy deleted after each):
   · 7: the engine's fix taken out, the catch round typeof BIKEAT dropping what it caught (so an accessor whose first read
     throws and whose later reads answer is read again by bikeSnap and parked with no warning; green before, since no page
     planted such an accessor):
       FAIL: a window accessor BIKEAT whose first read throws and every later read answers a good declaration: the motorbike was parked, {"world":"bk","x":15,"y":3,"turn":0,"way":"red and cream"}, and a declaration with a fault parks nothing
     and three more on the same page: BIKEPARK.bad holds nothing, the log holds 0 warnings of kind "bike", and the console
     said 0 lines of the motorbike
   · 1: with no BIKEAT, BIKEPARK frozen and its list left open (green before, when the pack as it ships asked BIKEPARK alone):
       FAIL: the pack as it ships: BIKEPARK.bad can still be changed after the boot
   · 7: the catch round typeof BIKEAT also says a warning of another kind, mqwarn("boot", ...) (green before, when only the
     log's entries of kind "bike" were read):
       FAIL: a pack's const BIKEAT whose making throws, in a script of its own: the log holds ["boot: the motorbike's declaration cannot be read"] of other kinds, which the street with no BIKEAT does not, and the boot says one warning, the motorbike's
     and the same on the let's page and on the accessors' whose first read throws
   PLANTED AFTER ITS VERIFIER (2026-12-16, the same way, by the round-3 verifier; its fix then laid on the tree):
   · 7: the kept throw moved after bikeSnap, so the boot reads BIKEAT a second time (green before, when no page counted the
     boot's reads):
       FAIL: a window accessor BIKEAT whose first read throws and every later read answers a good declaration: the boot read BIKEAT 2 time(s), and it reads it 1, since what the first read threw is kept and a later read is never asked
     and the same on the accessor that always throws
   · every page: the path with no BIKEAT also says mqwarn("boot", "no motorbike is declared") (red before too, but in a
     sentence that named the wrong side):
       FAIL: a door's landing: the log lacks ["boot: no motorbike is declared"] of other kinds, which the street with no BIKEAT holds, and the boot says one warning, the motorbike's, and no other
   NOT COVERED HERE, AND WHERE IT IS HELD:
   · the version: GAMEV left at mq-v360 is GREEN in this check since it stopped reading the version (9, above), and in
     `node test/bump.js origin/main`. It is held by test/smoke.js's version lockstep (grep "version lockstep"), not by this
     check: planted there by the reader, red, "version lockstep broken: sw=mq-v361 config=mq-v360".
   · a second call of bikeBoot by a computed name (`window["bike"+"Boot"]()` appended to engine/kitchen-room.js) gets past
     test/lib/bike-seam.js's sentence 8, a grep that reads names, and is GREEN there; THIS browser check catches it (the
     reader's plant, red: "FAIL: the pack on origin/main's engine threw: window["bikeBoot"] is not a function", and 25
     refusals "the warning was said 2 times, and it is said once"). Defence in depth: the seam holds the names, the browser
     holds the calls.
   · Limits, as written: a shell without the 3D camera (the gauge's plain one) has it turned on by the street's first lines,
     so sentences 3, 4, 6, 7 and 8 are asked there with the 3D camera.
   HANDED TO STEP 4 (the reader's case, 2026-12-16): the near miss "a wanderer's starting tile (ASSUMED: not a place)" parks
   the motorbike on a CHILL wanderer's starting tile, bk (18,1), by the ASSUMED sentence. Nothing is in the way until step 4;
   once step 4 makes the motorbike's tile stop people, that wanderer would start inside the motorbike. Step 4 must either
   refuse that tile (a wanderer's start becomes a place, and this near miss a refusal) or move the wanderer off it at boot,
   and plant whichever it chooses. */
'use strict';
const { unlearned, partsPage, setAside, asideFaults, asideSaid } = require('./unread.js');   /* what a person is made of that the base's engine never learned */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');

/* ── THE INVENTED TEST STREET: two worlds of the check's own, planted by init script and the boot's first lines, never in a pack ── */
/* "bk" first, 20 by 10, walled, a door "E" in its south wall; "bm" second, 12 by 7 (so it differs in width AND height), walled,
   a door "E" in its north wall and a wall at (4,4); "q" is a person the street stands still by a letter */
const BK = [
  '####################',
  '#...............q..#',
  '#..................#',
  '#..................#',
  '#..................#',
  '#..................#',
  '#..................#',
  '#..................#',
  '#..................#',
  '##########E#########',
];
const BM = [
  '######E#####',
  '#..........#',
  '#..........#',
  '#..........#',
  '#...#......#',
  '#..........#',
  '############',
];
const LOOK = { shirt: '#4B7FB3', skin: '#C08356', hair: '#26202B', style: 'cap' };
/* everything the street stands, said once: the boot's first lines (PREFIX) read it from window.__BIKEST */
const STREET = {
  bk: BK, bm: BM,
  doors: { bk: { E: { to: 'bm', x: 3, y: 3, dir: 'down' } }, bm: { E: { to: 'bk', x: 6, y: 1, dir: 'down' } } },
  still: { q: { npc: 'bkstill', q: [], still: true } },
  places: { home: 'bk', spawn: [2, 1], park: 'bk', parkIn: [4, 1, 'right'] },
  trv: { w: 'bk', x: 8, y: 1, dir: 'right' },
  ribbon: { id: 'bkshop', world: 'bk', district: 99, doorstep: { x: 10, y: 1 } },
  staged: { world: 'bk', safe: { x: 12, y: 1 }, quests: [] },
  host: { id: 'bkhost', emoji: '?', name: { en: 'Test host', es: 'Test host' }, world: 'bk', x: 14, y: 1, look: LOOK, talk: { en: 'A question', es: 'Una pregunta' },
    steps: [{ id: 'one', say: { en: 'One?', es: '¿Una?' }, why: { en: 'A test.', es: 'Una prueba.' }, opts: [{ id: 'a', en: 'Yes', es: 'Sí' }] }] },
  walker: { name: { en: 'Walker', es: 'Walker' }, world: 'bk', x: 18, y: 1, look: LOOK },
  line: { world: 'bk', row: 4, from: 16, to: 3, stops: [{ x: 9, y: 3 }] },
  outline: { pts: [[13, 6], [17, 6], [17, 8], [13, 8]], wall: '#B5653A', cap: '#6B3A26', h: 2 },
  arcade: { shape: 'arcade', x: 5.5, y: 7.5, turn: 0 },
};
/* the boot's first lines on a page of this check's own: engine/boot.js is handed to the page with these before it, so they
   run after the pack's content and before the engine. S.cams sets the cameras; S.street stands the street, with the pack's own
   structures and buildings set aside: a page on an older engine, which may not know a setting or a front piece they use, would
   refuse them, and one fault keeps every structure, or every building, down, the street's own arcade and building too
   (2026-12-22, a structure, and 2026-12-23, a building: "bk's 3D group holds 65 things … and 64 on" the older engine) */
const PREFIX = `;(function(S){if(!S)return;
if(S.cams){if(typeof CAMERAS==="undefined")window.CAMERAS=S.cams.slice();else CAMERAS.splice.apply(CAMERAS,[0,CAMERAS.length].concat(S.cams));}
else if(S.street&&typeof CAMERAS!=="undefined"&&CAMERAS.indexOf("3d")<0)CAMERAS.push("3d");
if(!S.street)return;var T=S.street;
WORLD_DEFS.bk=T.bk.slice();WORLD_DEFS.bm=T.bm.slice();PORTALS.bk=T.doors.bk;PORTALS.bm=T.doors.bm;
WNPC.bk=T.still;if(typeof NPCLOOK!=="undefined")NPCLOOK.bkstill=T.host.look;if(typeof NPCN!=="undefined"){NPCN.en.bkstill="Still";NPCN.es.bkstill="Still";}
if(typeof PLACES==="undefined")window.PLACES={};Object.keys(T.places).forEach(function(k){PLACES[k]=T.places[k];});
if(typeof TRV==="undefined")window.TRV=[];TRV.push(T.trv);
if(typeof TROLLEYAT==="undefined")window.TROLLEYAT=[];TROLLEYAT.push(T.line);
if(typeof GROWTH==="undefined")window.GROWTH={};if(Array.isArray(GROWTH.ribbons))GROWTH.ribbons.push(T.ribbon);else GROWTH.ribbons=(GROWTH.ribbon?[GROWTH.ribbon]:[]).concat([T.ribbon]);GROWTH.staged=T.staged;
if(typeof INTERVIEW==="undefined")window.INTERVIEW={title:{en:"Test",es:"Test"},place:{en:"Test",es:"Test"},invite:{en:"Test",es:"Test"},ui:{en:{},es:{}},hosts:[T.host]};else INTERVIEW.hosts.push(T.host);
if(typeof CHILL==="undefined")window.CHILL=[];CHILL.push(T.walker);
if(typeof OUTLINES==="undefined")window.OUTLINES={};else Object.keys(OUTLINES).forEach(function(k){delete OUTLINES[k];});OUTLINES.bk=[T.outline];
if(typeof STRUCTURES==="undefined")window.STRUCTURES={};else Object.keys(STRUCTURES).forEach(function(k){delete STRUCTURES[k];});STRUCTURES.bk=[T.arcade];
})(window.__BIKEST);
`;

/* a pack's `const BIKEAT=` in a classic script of its OWN: the routed engine/boot.js begins with this line, which writes a
   `<script src>` for OWNFILE beside it (served by this check alone), so that script runs as a global script after boot.js
   and before everything boot.js writes (three.min.js, the shape library, the engine). A const whose making throws must
   have a script of its own: prefixed onto boot.js it would stop boot.js, and an init script is no global script */
const OWNFILE = '__bike-own-const.js';
const OWNCONST = ';(function(){var me=(document.currentScript&&document.currentScript.src)||"";if(me)document.write(\'<script src="\'+me.replace(/boot\\.js(\\?.*)?$/,' + JSON.stringify(OWNFILE) + ')+\'"><\\/script>\');})();\n';

/* a pack that declares a BIKEAT of its own: on a page of this check's own (its street, its declaration), the pack's
   declaration is taken out, so the page asks this check's BIKEAT alone. Without it, two `const BIKEAT=` collide ("has
   already been declared") or the pack's own parks instead. Only a declaration at the start of a line in one of the pack's
   own scripts under content/ is renamed (a const, let or var); the page says it was, by `hit` ('pack-own'). */
const PACKOWN = /^([ \t]*)(?:const|let|var)[ \t]+BIKEAT[ \t]*=/gm;
const packOwnOut = (u, hit) => { if (!/\/content\/[^?]*\.js$/.test(u)) return null;
  let src; try { src = fs.readFileSync(decodeURIComponent(u.replace(/^file:\/\//, '')), 'utf8'); } catch (e) { return null; }
  PACKOWN.lastIndex = 0; if (!PACKOWN.test(src)) return null;
  hit.push('pack-own'); PACKOWN.lastIndex = 0; return src.replace(PACKOWN, '$1const BIKEAT_OF_THE_PACK=');
};

/* ── WHAT THE BOOT MUST SAY, written here by hand (the step-1 rules' words, engine/engine.js grep "THE MOTORBIKE PARKED") ── */
const at = (w, x, y) => w + ' (' + x + ',' + y + ')';
const D = (world, x, y, more) => Object.assign({ world, x, y, turn: 0 }, more || {});
const place = (w, x, y, why) => ['place', at(w, x, y) + ' is ' + why, 'park it a tile away'];
/* each refusal planted on the street: [name, declaration, rule, what is wrong, how to fix it, the sentence it holds] */
const PLANTS = [
  ['the hero\'s spawn', D('bk', 2, 1), ...place('bk', 2, 1, 'the hero\'s own spawn'), 6],
  ['the way into the park', D('bk', 4, 1), ...place('bk', 4, 1, 'the way into the park'), 6],
  ['a door\'s landing', D('bk', 6, 1), ...place('bk', 6, 1, 'the landing of a door from bm'), 6],
  ['a door\'s landing in the second world', D('bm', 3, 3), ...place('bm', 3, 3, 'the landing of a door from bk'), 6],
  ['a trolley pass stop', D('bk', 8, 1), ...place('bk', 8, 1, 'a trolley pass stop'), 6],
  ['a storefront\'s handover doorstep', D('bk', 10, 1), ...place('bk', 10, 1, 'bkshop\'s handover doorstep'), 6],
  ['the building site\'s step-out', D('bk', 12, 1), ...place('bk', 12, 1, 'the building site\'s step-out'), 6],
  ['a room\'s host, who stands still on plain floor', D('bk', 14, 1), ...place('bk', 14, 1, 'where bkhost stands still'), 6],
  ['a person stood still by a letter', D('bk', 16, 1), 'floor', at('bk', 16, 1) + ' is "q", not plain floor', 'park it on plain floor, "."', 6],
  ['a tile a structure shuts', D('bk', 4, 7), 'floor', at('bk', 4, 7) + ' is shut by a structure\'s post or pier', 'park it on plain floor clear of the structure', 6],
  ['inside a building from an outline', D('bk', 14, 7), 'floor', at('bk', 14, 7) + ' is inside a building', 'park it on plain floor outside the building', 6],
  ['the first tile of the tram line', D('bk', 16, 4), 'rails', at('bk', 16, 4) + ' is on the tram\'s rails', 'park it off row 4, where the tram never runs', 6],
  ['the last tile of the tram line', D('bk', 3, 4), 'rails', at('bk', 3, 4) + ' is on the tram\'s rails', 'park it off row 4, where the tram never runs', 6],
  ['the tram stop', D('bk', 9, 3), 'rails', at('bk', 9, 3) + ' is a tram stop', 'park it off the stop, where people wait for the tram', 6],
  ['a door', D('bk', 10, 9), 'floor', at('bk', 10, 9) + ' is a door, "E"', 'park it on plain floor, out of the doorway', 6],
  ['a door in the second world', D('bm', 6, 0), 'floor', at('bm', 6, 0) + ' is a door, "E"', 'park it on plain floor, out of the doorway', 6],
  ['a wall in the second world', D('bm', 4, 4), 'floor', at('bm', 4, 4) + ' is "#", not plain floor', 'park it on plain floor, "."', 6],
  ['turn 7, in the second world', D('bm', 8, 5, { turn: 7 }), 'turn', 'BIKEAT turn is 7, not 0, 1, 2 or 3', 'say 0 to face down, 1 to face left, 2 to face up or 3 to face right', 4],
];
/* good declarations, each a near miss beside something refused, each parked and nothing more */
const GOODS = [
  ['beside the spawn and the way into the park', D('bk', 3, 1)],
  ['a wanderer\'s starting tile (ASSUMED: not a place)', D('bk', 18, 1, { turn: 2 })],
  ['the open arch between two piers', D('bk', 5, 7, { turn: 1 })],
  ['one past the tram line\'s last tile', D('bk', 2, 4)],
  ['beside the tram stop', D('bk', 10, 3, { turn: 3 })],
  ['beside the building', D('bk', 12, 7)],
];
/* the camera refusal and the throw refusal, by hand (engine/engine.js, grep "BIKECAM" and "bikeRead") */
const CAMWRONG = 'BIKEAT is declared, and this game has no 3D camera, the only one the motorbike stands in for now', CAMFIX = 'add "3d" to CAMERAS, or take BIKEAT out';
const READFIX = 'declare it as one plain object: {world, x, y, turn, way}', readWrong = m => 'the motorbike\'s rules could not read BIKEAT: ' + m;
const LIMIT = 160;

/* ── in a page ── */
/* what the boot left: BIKEPARK, the log's "bike" entries, and whether the street stood */
function stateOf() {
  const o = { engine: typeof BIKEPARK === 'object' && !!BIKEPARK && typeof bikeBoot === 'function' };
  if (!o.engine) return o;
  const P = BIKEPARK;
  /* a const BIKEAT whose making threw is declared and cannot be read, and even its typeof throws: say what it threw */
  /* the reads an accessor BIKEAT counted before this function's own read (the accessor pages, section 7) */
  o.accReads = typeof window.__bikeAccReads === 'number' ? window.__bikeAccReads : null;
  try { o.declared = typeof BIKEAT !== 'undefined'; o.unread = null; } catch (e) { o.declared = true; o.unread = (e && e.name) + ': ' + (e && e.message); }
  o.onWindow = Object.prototype.hasOwnProperty.call(window, 'BIKEAT');
  o.at = P.at === null ? null : P.at && typeof P.at === 'object' ? Object.assign({}, P.at) : String(P.at);
  o.atKeys = P.at && typeof P.at === 'object' ? Object.keys(P.at) : null;
  o.atFrozen = !!P.at && Object.isFrozen(P.at); o.parkFrozen = Object.isFrozen(P); o.badFrozen = Object.isFrozen(P.bad);
  o.eachFrozen = Array.isArray(P.bad) && P.bad.every(f => Object.isFrozen(f));
  o.bad = Array.isArray(P.bad) ? P.bad.map(f => ({ rule: f.rule, msg: f.msg })) : String(P.bad);
  o.log = mqLog.filter(e => e.kind === 'bike').map(e => ({ msg: e.msg, crit: e.crit, n: e.n }));
  /* the log's entries of every other kind, so a warning the boot says under another kind is seen (held to the street's) */
  o.logAll = mqLog.filter(e => e.kind !== 'bike').map(e => e.kind + ': ' + e.msg);
  o.worlds = Object.keys(WORLDS); o.cams = CAMS.slice(); o.shapes = typeof SHAPES === 'object' && !!SHAPES;
  try { o.ways = SHAPES.motorbike.colourways.map(w => w && w.name).filter(n => typeof n === 'string'); } catch (e) { o.ways = null; }
  o.outlBad = typeof OUTLBAD !== 'undefined' ? OUTLBAD.map(f => f.rule + ': ' + f.msg) : [];
  o.structBad = typeof STRUCTBAD !== 'undefined' ? STRUCTBAD.map(f => f.rule + ': ' + f.msg) : [];
  o.shut = typeof STRUCT === 'object' && STRUCT.bk ? STRUCT.bk.reduce((n, s) => n + s.shut.length, 0) : 0;
  o.outl = typeof OUTL === 'object' && OUTL.bk ? OUTL.bk.length : 0;
  return o;
}
/* every world's rows as they stand, the rows they are rebuilt from, the grid, the people and the solid letters */
function rowsOf() {
  const W = {};
  Object.keys(WORLDS).forEach(id => { const w = WORLDS[id];
    W[id] = JSON.stringify([w.rows, w.rows0, w.grid.map(r => r.join('')), (w.npcs || []).map(n => [n.key, n.npc, n.x, n.y, !!n.still])]); });
  return { W, solid: [...SOLID].sort().join(''), defs: JSON.stringify(WORLD_DEFS) };
}
/* a frame of each world in every camera, the clock and the dice held, drawn twice; each a hash and how many colours it holds */
/* noBody: the people who stand as bodies in 3D (his own, theirs and the light stand-ins) and the marks over their heads taken out of the frame, where the base's engine never
   learned to make a person as this one does; where each of them stands and which way they face is kept, and held with the frame.
   aside: the tiles whose shape says a part the base's engine never learned (setAside, test/lib/unread.js), hidden in the 3D frame, and what the page says of them */
function framesOf([ids, noBody, aside]) {
  const out = {}, D0 = Date, T0 = 1767225600000, pn = performance.now;
  try { enterWorld(false); } catch (e) { return { err: 'enterWorld threw: ' + e.message }; }
  document.querySelectorAll('.settings').forEach(e => { e.hidden = true; }); const rd = document.getElementById('reader'); if (rd) rd.hidden = true;
  const keep = { world, px, py, fx, fy, cam: camMode, moving, held };
  const hash = a => { let h = 0x811c9dc5; for (let i = 0; i < a.length; i++) { h ^= a[i]; h = Math.imul(h, 16777619) >>> 0; } return h.toString(16) + ':' + a.length; };
  const colours = a => { const s = new Set(); for (let i = 0; i < a.length && s.size < 9; i += 4 * 97) s.add(a[i] + ',' + a[i + 1] + ',' + a[i + 2]); return s.size; };
  try {
    Date = class extends D0 { constructor(...a) { super(...(a.length ? a : [T0])); } static now() { return T0; } };
    performance.now = () => 5000;
    for (const cam of CAMS) { out[cam] = {};
      for (const id of ids) { const w = WORLDS[id]; if (!w) { out[cam][id] = { err: 'no world' }; continue; } let s = null;
        for (let y = 0; y < w.H && !s; y++) for (let x = 0; x < w.W && !s; x++) if (!SOLID.has(w.grid[y][x]) && w.grid[y][x] !== 'N' && !(typeof shutToPeople === 'function' && shutToPeople(w.grid[y][x]))) s = [x, y];
        if (!s) { out[cam][id] = { err: 'no tile to stand on' }; continue; }
        let at = '', told = null; const shot = () => { world = id; px = fx = s[0]; py = fy = s[1]; moving = false; held = null; DICE.reseed(12345); camSet(cam);
          if (cam === '3d') { T3.yaw = 0; T3.turn = null; t3Invalidate(); if (!draw3d() || T3.fail) return null;
            const P3 = typeof BIKEPARK === 'object' && BIKEPARK && BIKEPARK.at, hid = P3 && P3.world === id ? T3.group.children.filter(o => o.visible && o.userData && o.userData.bike === true) : [];   /* the parked motorbike's own mesh, which step 3 stands in its world (test/lib/bike-3d.js holds it) */
            at = ''; if (noBody) { const P = [T3.body, ...(T3.peopleOn ? T3.peopleOn.values() : []), ...(T3.lightOn ? T3.lightOn.values() : [])].filter(o => o && o.visible && o.parent); at = P.map(o => [...o.position.toArray(), o.rotation.y].map(v => v.toFixed(6)).join()).join(' ');
              hid.push(...P, ...T3.scene.children.filter(o => o.isSprite && o.visible && P.some(q => Math.hypot(o.position.x - q.position.x, o.position.z - q.position.z) < 0.5))); }
            if (aside && aside.out[id]) { const N = window.__NEWPARTS; told = told || N.told(id, aside); hid.push(...N.of(id, aside)); }
             hid.forEach(o => { o.visible = false; }); T3.renderer.render(T3.scene, T3.cam); hid.forEach(o => { o.visible = true; });
            const c3 = T3.renderer.domElement, c = document.createElement('canvas'); c.width = c3.width; c.height = c3.height; if (!c.width) return null;
            const g = c.getContext('2d'); g.drawImage(c3, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; }
          draw(); const cv = document.getElementById('cv'); return ctx.getImageData(0, 0, cv.width, cv.height).data; };
        const a = shot(), b = shot();
        out[cam][id] = a && b ? { h: hash(a) + at, again: hash(b) + at, colours: colours(a), told } : { err: 'drew nothing' }; } }
  } catch (e) { out.err = e.message; }
  finally { Date = D0; performance.now = pn; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; camSet(keep.cam); }
  return out;
}

/* ── 9 · THE RECORD, in plain node: the docs' rows, the version, and the picker's row for this check ── */
const READS = ['engine/engine.js', 'engine/boot.js', 'engine/shapes.js', 'index.html', 'docs/TAGS.md', 'docs/NEW-WORLD.md', 'scripts/pick-checks.js'];
function recordFaults() {
  const F = [], read = f => { const p = path.join(ROOT, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
  const tags = read('docs/TAGS.md'), nw = read('docs/NEW-WORLD.md'), pick = read('scripts/pick-checks.js');
  if (tags === null) F.push('this tree has no docs/TAGS.md, so BIKEAT\'s row was not read');
  else if (!tags.split('\n').some(l => /^\| /.test(l) && l.indexOf('pack `BIKEAT`') >= 0 && l.indexOf('`bikeFaults`') >= 0 && l.indexOf('`THE MOTORBIKE AT BOOT`') >= 0))
    F.push('docs/TAGS.md has no row for BIKEAT that names its rules (`bikeFaults`) and its boot (`THE MOTORBIKE AT BOOT`), as STRUCTURES\' row names its own');
  if (nw === null) F.push('this tree has no docs/NEW-WORLD.md, so BIKEAT\'s line was not read');
  else { const opt = nw.split('\n').find(l => /\bPETPASS PLANTDIALS\b/.test(l));
    if (!opt || !/\bBIKEAT\b/.test(opt)) F.push('docs/NEW-WORLD.md does not list BIKEAT among what a pack may declare (the line with PETPASS and PLANTDIALS)');
    if (nw.indexOf('**`BIKEAT`**') < 0) F.push('docs/NEW-WORLD.md has no paragraph for BIKEAT, as STRUCTURES and OUTLINES have theirs'); }
  /* the version (GAMEV and CACHE at mq-v361, together) is test/bump.js's and test/smoke.js's lockstep: a check that reads it is
     picked on every change of the version alone (scripts/pick-checks.js, VERSION NUMBERS ALONE), and this one need not be */
  if (pick === null) F.push('this tree has no scripts/pick-checks.js, so whether it knows this check was not read');
  else { const row = pick.split('\n').find(l => l.indexOf("self: 'test/lib/bike-boot.js'") >= 0), m = row && /reads: \[([^\]]*)\]/.exec(row);
    if (!m) F.push('scripts/pick-checks.js has no row for test/lib/bike-boot.js with what it reads');
    else { const R = m[1].split(',').map(t => t.trim().replace(/^'|'$/g, '')).filter(Boolean), miss = READS.filter(f => !R.some(r => r === f || (r.endsWith('/') && f.startsWith(r))));
      if (miss.length) F.push('scripts/pick-checks.js\'s row for this check does not read ' + miss.join(', ') + ', which this check reads'); } }
  return F;
}

/* ── the pages ── */
/* the base's engine/engine.js, as test/lib/structures-3d.js reads its base's engine3d.js: origin/main, or --base <ref> */
function baseEngine() {
  const i = process.argv.indexOf('--base'), ref = i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : 'origin/main';
  /* its two files that name each other, as a pair: one engine's walking beside another's 3D camera may be missing a name between them, and then nothing is drawn; each with the sizes a step changed on purpose */
  try { return { ref, src: Object.fromEntries(['engine.js', 'engine3d.js'].map(f => [f, require('./resized.js').resized(f, execFileSync('git', ['-C', ROOT, 'show', ref + ':engine/' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 }), fs.readFileSync(path.join(ROOT, 'engine', f), 'utf8'))])) }; }
  catch (e) { return { ref, why: String(e.stderr || e.message).split('\n')[0] }; }
}
/* how to fetch a base this clone does not hold, said with the red: a remote's branch by its own name, anything else named
   again as a commit this clone holds (on GitHub every checkout fetches every branch, fetch-depth 0, so origin/main is there) */
function fetchHow(ref) { const m = /^origin\/([\w.\/-]+)$/.exec(ref);
  return m ? 'fetch it first (git fetch origin ' + m[1] + '), or name with --base a commit this clone holds'
    : 'fetch it first (git fetch origin), or name with --base a commit this clone holds, such as origin/main'; }
/* the first numbers the strong source gives, held for a page run alone (test/engine.smoke.js hands its own to every page) */
const DICE0 = '(()=>{const g=crypto.getRandomValues.bind(crypto);let first=true;crypto.getRandomValues=a=>{if(first&&a instanceof Uint32Array&&a.length===1){first=false;a[0]=12345;return a;}return g(a);};})();';
/* the game's own loop never runs on these pages (nothing walks, nothing moves between two pages); a frame is drawn by hand */
const LOOPOFF = 'window.requestAnimationFrame=function(){return 0;};';

async function bikeBootCheck({ browser, file, boot, alone, records = true }) {   /* records: false only from --records-elsewhere (test/engine.smoke.js) */
  const F = records ? recordFaults() : [], said = [];
  const shapesSrc = fs.existsSync(path.join(ROOT, 'engine/shapes.js')) ? fs.readFileSync(path.join(ROOT, 'engine/shapes.js'), 'utf8') : null;
  if (shapesSrc === null) { F.push('this tree has no engine/shapes.js, so the motorbike\'s colourways cannot be read and nothing was asked'); return F; }
  let NAMES;
  try { const lib = new Function(shapesSrc + '\n;return typeof SHAPES!=="undefined"?SHAPES:undefined;')(); NAMES = lib.motorbike.colourways.map(w => w && w.name).filter(n => typeof n === 'string'); }
  catch (e) { F.push('engine/shapes.js gives no motorbike with its colourways (' + e.message + '), so nothing was asked'); return F; }
  if (NAMES.length < 2) { F.push('the library\'s motorbike has ' + NAMES.length + ' colourway(s), and a good declaration is asked in its second'); return F; }
  /* a page of this check's own: `bike` the source of a BIKEAT (none when undefined), `street` and `cams` what the boot's first
     lines stand, `engine` another engine/engine.js, `shapesTail` lines run after engine/shapes.js, `constBike` the source of a
     BIKEAT declared as a pack declares it, `const BIKEAT=<src>;` ahead of engine/boot.js (a binding, not window.BIKEAT);
     `ownConst` the same in a classic script of its own (OWNCONST), for a declaration whose making throws, `let BIKEAT=`
     there instead when `ownLet` */
  const open = async ({ bike, street, cams, engine, shapesTail, constBike, ownConst, ownLet }) => {
    const pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), err = [], warns = [], hit = [];
    pp.on('pageerror', e => err.push(e.message)); pp.on('console', m => { if (/bike:/.test(m.text())) warns.push(m.text()); });
    if (alone) await pp.addInitScript({ content: DICE0 });
    await pp.addInitScript({ content: LOOPOFF + (bike !== undefined ? 'window.BIKEAT=' + bike + ';' : '') + 'window.__BIKEST=' + JSON.stringify(street || cams ? { street: street ? STREET : null, cams: cams || null } : null) + ';' });
    await pp.route('**', async r => { const u = r.request().url(); if (!u.startsWith('file://')) return r.abort(); const p = u.split('?')[0];
      if ((street || cams || constBike || ownConst) && p.endsWith('/engine/boot.js')) { hit.push('boot');
        return r.fulfill({ status: 200, contentType: 'text/javascript', body: (ownConst ? OWNCONST : '') + (constBike ? 'const BIKEAT=' + constBike + ';\n' : '') + PREFIX + fs.readFileSync(path.join(ROOT, 'engine/boot.js'), 'utf8') }); }
      if (ownConst && p.endsWith('/engine/' + OWNFILE)) { hit.push('own'); return r.fulfill({ status: 200, contentType: 'text/javascript', body: (ownLet ? 'let' : 'const') + ' BIKEAT=' + ownConst + ';\n' }); }
      for (const f of ['engine.js', 'engine3d.js']) if (engine && p.endsWith('/engine/' + f)) { hit.push(f === 'engine.js' ? 'engine' : 'engine3d'); return r.fulfill({ status: 200, contentType: 'text/javascript', body: engine[f] }); }
      if (shapesTail && p.endsWith('/engine/shapes.js')) { hit.push('shapes'); return r.fulfill({ status: 200, contentType: 'text/javascript', body: shapesSrc + '\n;' + shapesTail }); }
      if (bike !== undefined || street || cams || constBike || ownConst) { const out = packOwnOut(p, hit); if (out !== null) return r.fulfill({ status: 200, contentType: 'text/javascript', body: out }); }
      return r.continue(); });
    await pp.goto('file://' + file); await boot(pp);
    return { pp, err, warns, hit };
  };
  const json = v => JSON.stringify(v);
  /* one declaration on a page of its own: what the boot parked or said, and every red about it */
  const asked = async (name, o) => { const p = await open(o); let s;
    try { s = await p.pp.evaluate(stateOf); } catch (e) { s = { engine: false, threw: e.message }; }
    return { name, p, s, close: () => p.pp.close() }; };
  /* the street stood, or a check of it reads nothing */
  const stood = (name, r, unreadOK) => { const s = r.s;
    if (!s.engine) { F.push('the page for ' + name + ' has no BIKEPARK or bikeBoot' + (s.threw ? ' (' + s.threw + ')' : '') + ', so nothing was read'); return false; }
    if (!r.p.hit.includes('boot')) { F.push('the page for ' + name + ' never asked for engine/boot.js, so the street was never planted'); return false; }
    if (!s.declared) { F.push('the page for ' + name + ' has no BIKEAT, so nothing was asked of it'); return false; }
    if (s.unread && !unreadOK) { F.push('the page for ' + name + ' has a BIKEAT that cannot be read (' + s.unread + '), so nothing was asked of it'); return false; }
    if (s.worlds.indexOf('bk') < 0 || s.worlds.indexOf('bm') < 0) { F.push('the page for ' + name + ' does not lay the test street (bk, bm), so nothing was asked of it'); return false; }
    if (s.outlBad.length || s.structBad.length || !s.outl || !s.shut) { F.push('the page for ' + name + ' stood ' + (s.outl ? '' : 'no building ') + (s.shut ? '' : 'no arcade ') + (s.outlBad.concat(s.structBad)[0] || '') + ', so the stamped rows were not asked'); return false; }
    return true; };
  /* a refusal: no motorbike, every fault in BIKERULES' order, ONE warning, the first fault's, whole */
  const refused = (name, r, rules, wrong, fix) => { const s = r.s, want = rules[0] + ': ' + wrong + '; ' + fix;
    if (s.at !== null) F.push(name + ': the motorbike was parked, ' + json(s.at) + ', and a declaration with a fault parks nothing');
    const got = Array.isArray(s.bad) ? s.bad.map(f => f.rule) : [];
    if (got.join(',') !== rules.join(',')) F.push(name + ': BIKEPARK.bad holds ' + (got.join(', ') || 'nothing') + (Array.isArray(s.bad) && s.bad.length ? ' (' + s.bad.map(f => f.rule + ': ' + f.msg).join(' | ') + ')' : '') + ', and it holds ' + rules.join(', '));
    else if (s.bad[0].msg !== wrong + '; ' + fix) { const [w, f] = [s.bad[0].msg.slice(0, s.bad[0].msg.indexOf('; ')), s.bad[0].msg.slice(s.bad[0].msg.indexOf('; ') + 2)];
      F.push(name + ': the refusal ' + (s.bad[0].msg.indexOf('; ') < 0 ? 'is ' + json(s.bad[0].msg) + ', not one sentence in two halves' : w !== wrong ? 'says what is wrong as ' + json(w) + ', and it is ' + json(wrong) : 'says how to fix it as ' + json(f) + ', and it is ' + json(fix))); }
    if (s.log.length !== 1) F.push(name + ': the log holds ' + s.log.length + ' warning(s) of kind "bike"' + (s.log.length ? ' (' + s.log.map(e => e.msg).join(' | ') + ')' : '') + ', and a refusal says exactly one');
    else { const e = s.log[0];
      if (e.msg !== want) F.push(name + ': the warning reads ' + json(e.msg) + ', and it reads ' + json(want) + ', the first fault, whole');
      if (!e.crit) F.push(name + ': the warning is not critical, and a motorbike refused at boot is');
      if (e.n !== 1) F.push(name + ': the warning was said ' + e.n + ' times, and it is said once'); }
    if (r.p.warns.length !== 1 || r.p.warns[0] !== 'CRIT bike: ' + want) F.push(name + ': the console said ' + r.p.warns.length + ' line(s) of the motorbike (' + r.p.warns.join(' | ').slice(0, 200) + '), and it says one, "CRIT bike: ' + want.slice(0, 60) + '…"');
    if (want.length > LIMIT) F.push(name + ': the refusal said as a warning is ' + want.length + ' characters, and a warning keeps ' + LIMIT);
    if (!s.eachFrozen) F.push(name + ': a fault in BIKEPARK.bad can still be changed, and each is frozen');
    if (!s.parkFrozen || !s.badFrozen) F.push(name + ': BIKEPARK' + (s.parkFrozen ? '.bad' : '') + ' can still be changed after the boot, and nothing changes it'); };
  /* a good declaration: the frozen copy, the first colourway when none is said, nothing said */
  const parked = (name, r, d) => { const s = r.s, want = { world: d.world, x: d.x, y: d.y, turn: d.turn, way: d.way !== undefined ? d.way : s.ways && s.ways[0] };
    if (!s.ways || s.ways[0] !== NAMES[0]) F.push(name + ': the page\'s motorbike has the colourways ' + json(s.ways) + ', and engine/shapes.js ships ' + json(NAMES));
    if (json(s.at) !== json(want)) F.push(name + ': BIKEPARK.at is ' + json(s.at) + ', and a good declaration parks ' + json(want) + (s.bad && s.bad.length ? ' (refused: ' + s.bad.map(f => f.rule + ': ' + f.msg).join(' | ') + ')' : ''));
    else { if (json(s.atKeys) !== json(['world', 'x', 'y', 'turn', 'way'])) F.push(name + ': BIKEPARK.at has the keys ' + json(s.atKeys) + ', and it has world, x, y, turn and way, nothing else');
      if (!s.atFrozen) F.push(name + ': BIKEPARK.at is not frozen, and it is a frozen copy'); }
    if (Array.isArray(s.bad) && s.bad.length) F.push(name + ': BIKEPARK.bad holds ' + s.bad.length + ' fault(s) for a good declaration');
    if (s.log.length || r.p.warns.length) F.push(name + ': a good declaration said a warning: ' + (s.log.map(e => e.msg).concat(r.p.warns)[0] || '').slice(0, 160));
    if (!s.parkFrozen || !s.badFrozen) F.push(name + ': BIKEPARK' + (s.parkFrozen ? '.bad' : '') + ' can still be changed after the boot, and nothing changes it'); };
  const pageErrs = (name, r) => { if (r.p.err.length) F.push(name + ': the page threw: ' + r.p.err[0].split('\n')[0].slice(0, 200)); };
  /* rows, solid letters and people of two pages, and frames of the worlds `ids` in every camera: the first page held to
     itself first (two frames of the same thing, clocks and dice held, or the comparison measures nothing) */
  const compare = async (what, A, B, ids, tag, noBody, aside) => {
    const [ra, rb] = [await A.pp.evaluate(rowsOf), await B.pp.evaluate(rowsOf)];
    if (json(Object.keys(ra.W)) !== json(Object.keys(rb.W))) F.push(what + ': the worlds are ' + Object.keys(ra.W).join(',') + ', and ' + Object.keys(rb.W).join(',') + ' ' + tag);
    Object.keys(ra.W).forEach(id => { if (rb.W[id] !== undefined && ra.W[id] !== rb.W[id]) F.push(what + ': ' + id + '\'s rows, grid or people differ from ' + tag); });
    if (ra.solid !== rb.solid) F.push(what + ': the solid letters are ' + json(ra.solid) + ', and ' + json(rb.solid) + ' ' + tag);
    const [fa, fb] = [await A.pp.evaluate(framesOf, [ids, noBody, aside]), await B.pp.evaluate(framesOf, [ids, noBody, aside])];
    if (fa.err || fb.err) { F.push(what + ': the frames could not be drawn: ' + (fa.err || fb.err)); return 0; }
    let n = 0;
    Object.keys(fa).forEach(cam => ids.forEach(id => { const a = fa[cam][id], b = (fb[cam] || {})[id];
      if (!a || a.err) { F.push(what + ': the ' + cam + ' camera drew no frame of ' + id + (a ? ' (' + a.err + ')' : '')); return; }
      if (a.h !== a.again) { F.push(what + ': the ' + cam + ' camera draws ' + id + ' two ways with nothing changed, so its frames measure nothing'); return; }
      if (a.colours < 2) { F.push(what + ': the ' + cam + ' camera\'s frame of ' + id + ' is one colour, so it measures nothing'); return; }
      if (!b || b.err) { F.push(what + ': the ' + cam + ' camera drew no frame of ' + id + ' ' + tag); return; }
      if (a.told || b.told) { if (a.told && b.told) asideFaults(id, aside, a.told, b.told, aside.ref).forEach(m => F.push(what + ': ' + m)); else F.push(what + ': tiles of ' + id + ' were set aside on one engine and not on the other'); }
      n++; if (a.h !== b.h) F.push(what + ': the ' + cam + ' camera draws ' + id + ' differently from ' + tag); }));
    if (json(Object.keys(fa)) !== json(Object.keys(fb))) F.push(what + ': the cameras are ' + Object.keys(fa).join(',') + ', and ' + Object.keys(fb).join(',') + ' ' + tag);
    return n; };

  /* ── 1 · OFF WHERE NOTHING IS DECLARED: the pack as it ships, on this engine twice and on the base's ── */
  { const B0 = baseEngine(), A1 = await asked('the pack as it ships', {}), s = A1.s;
    if (!s.engine) F.push('the pack as it ships has no BIKEPARK or bikeBoot, so the motorbike\'s boot was not asked' + (s.threw ? ' (' + s.threw + ')' : ''));
    else if (s.declared) said.push('this pack declares a BIKEAT of its own, so sentence 1 (off where nothing is declared) was NOT asked here');
    else {
      if (s.at !== null || (Array.isArray(s.bad) ? s.bad.length : 1)) F.push('the pack as it ships declares no BIKEAT, and BIKEPARK is ' + json({ at: s.at, bad: s.bad }));
      if (s.log.length || A1.p.warns.length) F.push('the pack as it ships declares no BIKEAT, and a warning of the motorbike was said: ' + (s.log.map(e => e.msg).concat(A1.p.warns)[0] || ''));
      if (!s.parkFrozen || !s.badFrozen) F.push('the pack as it ships: BIKEPARK' + (s.parkFrozen ? '.bad' : '') + ' can still be changed after the boot');
      pageErrs('the pack as it ships', A1);
      const A2 = await asked('the pack as it ships, again', {});
      const n0 = await compare('two pages of this engine', A1.p, A2.p, s.worlds, 'on a second page of this engine');
      await A2.close();
      if (B0.src) { const B = await open({ engine: B0.src });
        if (!B.hit.includes('engine') || !B.hit.includes('engine3d')) F.push('the base\'s page never asked for engine/engine.js and engine/engine3d.js, so this engine was not held to ' + B0.ref + '\'s');
        else { const own = Object.fromEntries(['engine.js', 'engine3d.js'].map(f => [f, fs.readFileSync(path.join(ROOT, 'engine', f), 'utf8')])), then = require('./resized.js').asBefore(own['engine.js'], B0.src['engine.js']);
          /* against an engine from before everybody's neck was changed on purpose, this one is drawn with the neck of then, on a page of its own; the page as it ships otherwise */
          const A = then === own['engine.js'] ? A1.p : await open({ engine: Object.assign(own, { 'engine.js': then }) }), news = unlearned(...[B0.src, own].map(q => q['engine.js'] + '\n' + q['engine3d.js'])).filter(r => r.parts);
          /* a tile whose shape says a part the base's engine never learned is set aside in 3D on both, and named; a list that cannot be read is a red (test/lib/unread.js) */
          let aside = null;
          if (s.cams.indexOf('3d') >= 0) { const T0 = 1767225600000, say = async p => { await p.pp.evaluate(partsPage); return p.pp.evaluate(([ids, t]) => window.__NEWPARTS.asked(ids, t), [s.worlds, T0]); }, S = setAside(await say(B), await say(A));
            if (S.red) F.push('the pack as it ships, beside ' + B0.ref + '\'s engine: ' + S.red); else if (S.n) { aside = Object.assign(S, { time: T0, ref: B0.ref }); console.log('  COUNT-ONLY: the motorbike at boot: ' + asideSaid(S, B0.ref)); } }
          const n = await compare('the pack as it ships', A, B, s.worlds, 'on ' + B0.ref + '\'s engine', news.length > 0, aside);
          if (news.length) said.push('NOT ASKED, the engine at ' + B0.ref + ' not knowing ' + news.map(r => r.what).join(', nor ') + ': how a person looks in the 3D camera\'s frames, so the people who stand there as bodies, and the marks over their heads, are taken out of them on both; the rest of each frame is held, and where the people stand and which way they face');
          if (A !== A1.p) { if (A.err.length) F.push('the pack on this engine with the neck of then threw: ' + A.err[0].split('\n')[0]); await A.pp.close(); }
          if (B.err.length) F.push('the pack on ' + B0.ref + '\'s engine threw: ' + B.err[0].split('\n')[0]);
          said.push('the pack declares no BIKEAT: nothing parked, nothing said, and every world\'s rows and its ' + n + ' frames (' + s.cams.length + ' cameras by ' + s.worlds.length + ' worlds, ' + n0 + ' held to a second page first) the same as on ' + B0.ref + '\'s engine' + (aside ? ', but for the ' + aside.n + ' tile(s) set aside' : '')); }
        await B.pp.close(); }
      else F.push('the base\'s engine (' + B0.ref + ') could not be read (' + B0.why + '), so the pack\'s rows and frames were not held to it, and that is not a pass: ' + fetchHow(B0.ref));
    }
    await A1.close(); }

  /* ── 3 · A GOOD DECLARATION PARKS, AND NOTHING MORE; 8 · A COPY ── */
  const S0 = await asked('the street with no BIKEAT', { street: true });
  if (S0.s.engine && S0.s.worlds && S0.s.worlds.indexOf('bk') >= 0) {
    if (S0.s.at !== null || S0.s.log.length || S0.p.warns.length) F.push('the street with no BIKEAT parked or said something: ' + json({ at: S0.s.at, log: S0.s.log }));
    pageErrs('the street with no BIKEAT', S0);
    const good1 = D('bk', 15, 3), good2 = D('bm', 8, 5, { turn: 3, way: NAMES[1] });
    for (const [nm, d] of [['a good declaration beside the tram line, no colourway said', good1], ['a good declaration in the second world, turned 3, in the second colourway', good2]]) {
      const r = await asked(nm, { street: true, bike: json(d) });
      if (stood(nm, r)) { parked(nm, r, d); pageErrs(nm, r);
        const n = await compare(nm, r.p, S0.p, ['bk', 'bm'], 'the street with no BIKEAT');
        said.push(nm + ' parks ' + json(r.s.at) + ', and the rows, the solid letters, the people and ' + n + ' frames are the street\'s with none');
        /* 8 · changing BIKEAT after the boot changes nothing it parked */
        const after = await r.p.pp.evaluate(() => { const a = JSON.stringify(BIKEPARK.at), same = BIKEPARK.at === BIKEAT;
          BIKEAT.x = 1; BIKEAT.world = 'bm'; BIKEAT.way = 'pink'; BIKEAT.turn = 2; try { BIKEPARK.at.x = 99; } catch (e) {} try { BIKEPARK.at = null; } catch (e) {}
          return { a, b: JSON.stringify(BIKEPARK.at), same }; });
        if (after.same) F.push(nm + ': BIKEPARK.at is BIKEAT itself, and it is a copy');
        if (after.a !== after.b) F.push(nm + ': BIKEPARK.at was ' + after.a + ' and is ' + after.b + ' once BIKEAT or it was changed after the boot, and it is a frozen copy'); }
      await r.close(); }
  } else F.push('the street with no BIKEAT did not stand (' + (S0.s.threw || 'no world bk') + '), so nothing on the street was asked');

  /* ── 4 and 6 · each refusal on a page of its own, and the near misses beside them ── */
  const run = async (jobs) => { for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(j => j())); };
  const asks = [];
  /* every street page's rows, solid letters and people are the street's with no BIKEAT: asked on every page, refused or not;
     and its log's entries of every other kind are the street's too, since the boot says one warning, the motorbike's */
  const rows0 = S0.s.engine ? await S0.p.pp.evaluate(rowsOf) : null;
  const sameRows = async (nm, r) => { if (!rows0) return;
    if (S0.s.logAll && json(r.s.logAll) !== json(S0.s.logAll)) { const more = r.s.logAll.filter(x => S0.s.logAll.indexOf(x) < 0), less = S0.s.logAll.filter(x => r.s.logAll.indexOf(x) < 0);
      F.push(nm + ': the log ' + (more.length ? 'holds ' + json(more).slice(0, 200) + ' of other kinds, which the street with no BIKEAT does not' : less.length ? 'lacks ' + json(less).slice(0, 200) + ' of other kinds, which the street with no BIKEAT holds' : 'holds the street\'s entries of other kinds, in another order') + ', and the boot says one warning, the motorbike\'s, and no other'); }
    const rw = await r.p.pp.evaluate(rowsOf);
    if (rw.defs !== rows0.defs || rw.solid !== rows0.solid || Object.keys(rows0.W).some(id => rw.W[id] !== rows0.W[id])) F.push(nm + ': the worlds\' rows, solid letters or people are not the street\'s with no BIKEAT, and the boot changes none of them'); };
  PLANTS.forEach(([nm, d, rule, wrong, fix]) => asks.push(async () => { const r = await asked(nm, { street: true, bike: json(d) });
    if (stood(nm, r)) { refused(nm, r, [rule], wrong, fix); pageErrs(nm, r); await sameRows(nm, r); } await r.close(); }));
  GOODS.forEach(([nm, d]) => asks.push(async () => { const r = await asked(nm, { street: true, bike: json(d) });
    if (stood(nm, r)) { parked(nm, r, d); pageErrs(nm, r); await sameRows(nm, r); } await r.close(); }));
  /* READ ONCE: a declaration whose five getters, one for each key BIKEKEYS lists, count their reads and answer differently
     from the second read on (its way the first colourway, then the second); bm (1,1) turned 2 is itself a good place, so a
     boot that read a key twice, or parked BIKEAT again instead of what the rules were handed, would park there or in the
     second colourway and say nothing */
  const COUNTED = '(()=>{const n={},o={};[["world","bk","bm"],["x",15,1],["y",3,1],["turn",0,2],["way",' + json(NAMES[0]) + ',' + json(NAMES[1]) + ']].forEach(([k,a,b])=>Object.defineProperty(o,k,{enumerable:true,get(){n[k]=(n[k]||0)+1;return n[k]===1?a:b;}}));window.__bikeReads=n;return o;})()';
  const readsOf = r => r.p.pp.evaluate(() => Object.assign({}, window.__bikeReads));
  asks.push(async () => { const nm = 'a declaration whose getters answer differently a second time', r = await asked(nm, { street: true, bike: COUNTED });
    if (stood(nm, r)) { parked(nm, r, D('bk', 15, 3)); pageErrs(nm, r); await sameRows(nm, r);
      const n = await readsOf(r);
      if (json(n) !== json({ world: 1, x: 1, y: 1, turn: 1, way: 1 })) F.push(nm + ': BIKEAT\'s keys were read ' + json(n) + ' time(s), and the boot reads each once'); }
    await r.close(); });
  /* a key the motorbike does not have is named, never read: its getter counts its reads */
  asks.push(async () => { const nm = 'an unknown key whose getter counts its reads', r = await asked(nm, { street: true, bike: '{world:"bk",x:15,y:3,turn:0,get colour(){window.__colourReads=(window.__colourReads||0)+1;return "red";}}' });
    if (stood(nm, r)) { refused(nm, r, ['key'], 'BIKEAT says "colour", which a parked motorbike does not have', 'say only world, x, y, turn and way'); pageErrs(nm, r); await sameRows(nm, r);
      const n = await r.p.pp.evaluate(() => window.__colourReads || 0);
      if (n) F.push(nm + ': the key colour was read ' + n + ' time(s), and a key the motorbike does not have is named, never read'); }
    await r.close(); });
  /* declared as a pack declares it (`const BIKEAT=` in a classic script before the engine, as a pack's maps.js says it): a
     binding of the page and no property of window, where every other page plants window.BIKEAT; a boot that read only
     window.BIKEAT would pass every page above and ignore every real pack's motorbike without a word */
  [['a good declaration said as a pack says it (const BIKEAT)', D('bk', 15, 3), null],
   ['a refusal said as a pack says it (const BIKEAT)', D('bk', 2, 1), place('bk', 2, 1, 'the hero\'s own spawn')]]
    .forEach(([nm, d, no]) => asks.push(async () => { const r = await asked(nm, { street: true, constBike: json(d) });
      if (r.s.engine && r.s.onWindow) F.push(nm + ': BIKEAT is a property of window on this page, so it was not declared as a pack declares it');
      else if (stood(nm, r)) { if (no) refused(nm, r, [no[0]], no[1], no[2]); else parked(nm, r, d); pageErrs(nm, r); await sameRows(nm, r); }
      await r.close(); }));
  /* three faults at once: every one kept, in BIKERULES' order, and still one warning, the first */
  asks.push(async () => { const nm = 'three faults at once', r = await asked(nm, { street: true, bike: json({ world: 'bk', x: 15, y: 3, turn: 9, way: 'pink', colour: 'red' }) });
    if (stood(nm, r)) { refused(nm, r, ['key', 'turn', 'way'], 'BIKEAT says "colour", which a parked motorbike does not have', 'say only world, x, y, turn and way'); pageErrs(nm, r); await sameRows(nm, r); } await r.close(); });
  /* a refusal of exactly the 160 characters a warning keeps: the library handed a last colourway whose name makes it so */
  { const head = 'way: BIKEAT way is "pink", no colourway of the motorbike; say ' + NAMES.map(n => json(n)).join(', ') + ' or "', pad = 'p'.repeat(LIMIT - head.length - 1);
    if (pad.length < 1) F.push('the colourways\' names leave no room for a refusal of exactly ' + LIMIT + ' characters');
    else asks.push(async () => { const nm = 'a refusal of exactly ' + LIMIT + ' characters', all = NAMES.concat([pad]);
      const r = await asked(nm, { street: true, bike: json(D('bk', 15, 3, { way: 'pink' })), shapesTail: 'SHAPES.motorbike.colourways=Object.freeze(SHAPES.motorbike.colourways.concat([{name:' + json(pad) + ',body:"#222222",trim:"#DDDDDD"}]));' });
      if (stood(nm, r)) { const fix = 'say ' + all.slice(0, -1).map(n => json(n)).join(', ') + ' or ' + json(pad);
        if (('way: BIKEAT way is "pink", no colourway of the motorbike; ' + fix).length !== LIMIT) F.push(nm + ': the plant itself is not ' + LIMIT + ' characters');
        refused(nm, r, ['way'], 'BIKEAT way is "pink", no colourway of the motorbike', fix); pageErrs(nm, r); await sameRows(nm, r); } await r.close(); }); }
  /* ── 7 · CLOSED WHEN IT CANNOT BE READ ── */
  [['a getter that throws', '{world:"bk",get x(){throw new Error("x cannot be read")},y:3,turn:0}', 'x cannot be read', null],
   ['a Proxy whose every trap throws', '(()=>{const t=()=>{throw new Error("a trap")};return new Proxy({},{get:t,has:t,ownKeys:t,getOwnPropertyDescriptor:t,getPrototypeOf:t,defineProperty:t,set:t,deleteProperty:t,isExtensible:t,preventExtensions:t,setPrototypeOf:t});})()', 'a trap', null],
   ['rules that throw (a motorbike whose colourways cannot be read)', json(D('bk', 15, 3)), 'colourways cannot be read', 'Object.defineProperty(SHAPES.motorbike,"colourways",{get(){throw new Error("colourways cannot be read")}});'],
   /* what is thrown may have no words: no message and no way to be made text, or a Proxy that throws again when asked */
   ['a getter that throws a thing with no words', '{world:"bk",get x(){throw Object.create(null)},y:3,turn:0}', 'it threw something with no words', null],
   ['a getter that throws a Proxy whose every trap throws', '{world:"bk",get x(){const t=()=>{throw new Error("a trap")};throw new Proxy({},{get:t,has:t,ownKeys:t,getOwnPropertyDescriptor:t,getPrototypeOf:t,defineProperty:t,set:t,deleteProperty:t,isExtensible:t,preventExtensions:t,setPrototypeOf:t});},y:3,turn:0}', 'it threw something with no words', null]]
    .forEach(([nm, src, m, tail]) => asks.push(async () => { const r = await asked(nm, { street: true, bike: src, shapesTail: tail || undefined });
      if (r.s.engine && r.p.hit.includes('boot') && r.s.worlds && r.s.worlds.indexOf('bk') >= 0) { refused(nm, r, ['read'], readWrong(m), READFIX); pageErrs(nm, r); await sameRows(nm, r);
        if (tail && !r.p.hit.includes('shapes')) F.push(nm + ': the page never asked for engine/shapes.js, so the rules were never made to throw');
        /* the game booted on past the motorbike: the save, read after bikeBoot, exists (a boot stopped before it leaves SV
           declared and never set, and asking for it then throws, so the question is asked inside a try) */
        const up = await r.p.pp.evaluate(() => { try { return typeof SV !== 'undefined'; } catch (e) { return false; } });
        if (!up) F.push(nm + ': the boot stopped before the save was read, so the game did not start'); }
      else F.push(nm + ': the page did not stand the street' + (r.s.threw ? ' (' + r.s.threw + ')' : '') + (r.p.err.length ? ', and threw: ' + r.p.err[0].split('\n')[0] : '') + ', so the game did not boot'); await r.close(); }));
  /* 7 · a pack's `const BIKEAT=` whose making throws, in a classic script of its own between the pack's tables and the
     engine: the binding is declared and can never be read (even its typeof throws), so the boot must not ask it bare; and
     a `let BIKEAT=` the same (the third fresh read's page: it already behaved, and this pins it) */
  [['a pack\'s const BIKEAT whose making throws, in a script of its own', false, 'BIKEAT made wrong'],
   ['a pack\'s let BIKEAT whose making throws, in a script of its own', true, 'let BIKEAT made wrong']]
    .forEach(([nm, ownLet, MADE]) => asks.push(async () => {
    const r = await asked(nm, { street: true, ownConst: '(()=>{throw new Error(' + json(MADE) + ')})()', ownLet });
    if (!r.p.hit.includes('own')) F.push(nm + ': the page never asked for the script of its own that declares BIKEAT, so the page did not test what it says');
    else if (!r.s.engine) F.push(nm + ': the page has no BIKEPARK or bikeBoot' + (r.s.threw ? ' (' + r.s.threw + ')' : '') + ', so nothing was read');
    else if (!r.s.unread || !/^ReferenceError: .*BIKEAT/.test(r.s.unread)) F.push(nm + ': typeof BIKEAT on the page ' + (r.s.unread ? 'threw ' + r.s.unread : 'gave ' + (r.s.declared ? 'a value' : '"undefined"')) + ', and a ' + (ownLet ? 'let' : 'const') + ' BIKEAT whose making threw throws a ReferenceError naming it, so the plant did not take and the page did not test what it says');
    else { /* the game booted on past the motorbike: the save, read after bikeBoot, exists */
      const up = await r.p.pp.evaluate(() => { try { return typeof SV !== 'undefined'; } catch (e) { return false; } });
      if (!up) F.push(nm + ': the boot stopped before the save was read, so the game did not start');
      const errs = r.p.err.map(e => e.split('\n')[0]);
      if (json(errs) !== json([MADE])) F.push(nm + ': the page threw ' + json(errs) + ', and it throws only the plant\'s own ' + json(MADE) + ', once');
      if (stood(nm, r, true)) { refused(nm, r, ['read'], readWrong(r.s.unread.replace(/^ReferenceError: /, '')), READFIX); await sameRows(nm, r); } }
    await r.close(); }));
  /* 7 · an accessor BIKEAT on window, planted after engine/shapes.js (so before the engine), whose reads answer differently
     from one to the next (the third fresh read's pages): what the FIRST read threw is kept and said, under read, though
     every later read answers a good declaration (bk (15,3) parks on every other page); a first read that answers and a
     second that throws a thing with no words; and one that always throws. Each refused once, whole, frozen, nothing parked,
     no page error, and the game booted on to the save */
  const ACC = body => '(function(){var n=0;Object.defineProperty(window,"BIKEAT",{configurable:true,get(){n++;window.__bikeAccReads=n;' + body + '}});})();';
  [['a window accessor BIKEAT whose first read throws and every later read answers a good declaration', 'if(n===1)throw new Error("first read throws");return ' + json(D('bk', 15, 3)) + ';', 'first read throws', 1],
   ['a window accessor BIKEAT whose first read answers and whose second throws a thing with no words', 'if(n===1)return ' + json(D('bk', 15, 3)) + ';throw Object.create(null);', 'it threw something with no words', 2],
   ['a window accessor BIKEAT that always throws', 'throw new Error("always throws");', 'always throws', 1]]
    .forEach(([nm, body, m, reads]) => asks.push(async () => { const r = await asked(nm, { street: true, shapesTail: ACC(body) });
      if (!r.p.hit.includes('shapes')) F.push(nm + ': the page never asked for engine/shapes.js, so the accessor was never planted');
      else if (r.s.engine && !r.s.onWindow) F.push(nm + ': BIKEAT is no accessor of window on this page, so the plant did not take');
      else if (stood(nm, r, true)) { refused(nm, r, ['read'], readWrong(m), READFIX); pageErrs(nm, r); await sameRows(nm, r);
        if (r.s.accReads !== reads) F.push(nm + ': the boot read BIKEAT ' + r.s.accReads + ' time(s), and it reads it ' + reads + (reads === 1 ? ', since what the first read threw is kept and a later read is never asked' : ''));
        const up = await r.p.pp.evaluate(() => { try { return typeof SV !== 'undefined'; } catch (e) { return false; } });
        if (!up) F.push(nm + ': the boot stopped before the save was read, so the game did not start'); }
      await r.close(); }));
  /* ── 5 · NO 3D CAMERA, NO MOTORBIKE: the pack as it ships, its cameras made flat, and the shape library not loaded ── */
  const first = S0.s.worlds ? S0.s.worlds.filter(w => w !== 'bk' && w !== 'bm')[0] : null;
  [['no 3D camera, a declaration the rules would pass', first ? json(D(first, 1, 1)) : null], ['no 3D camera, a declaration with four faults', json({ world: 'nowhere', x: 1.5, y: 1, turn: 9, way: 'pink' })]]
    .forEach(([nm, src]) => asks.push(async () => { if (!src) { F.push(nm + ': the pack has no world of its own to name'); return; }
      const r = await asked(nm, { cams: ['top', 'front'], bike: src });
      if (!r.s.engine || !r.p.hit.includes('boot')) F.push(nm + ': the page has no BIKEPARK or never asked for engine/boot.js, so nothing was asked');
      else if (r.s.cams.indexOf('3d') >= 0) F.push(nm + ': the page still has the 3D camera (' + r.s.cams.join(', ') + '), so nothing was asked');
      else { refused(nm, r, ['camera'], CAMWRONG, CAMFIX); pageErrs(nm, r);
        if (r.s.shapes) said.push(nm + ': the shape library loaded all the same, so a library refusal could not have shown'); }
      await r.close(); }));
  /* 5 · without the 3D camera the rules are not asked, so not one key of the declaration is read */
  asks.push(async () => { const nm = 'no 3D camera, a declaration that counts its reads', r = await asked(nm, { cams: ['top', 'front'], bike: COUNTED });
    if (!r.s.engine || !r.p.hit.includes('boot')) F.push(nm + ': the page has no BIKEPARK or never asked for engine/boot.js, so nothing was asked');
    else if (r.s.cams.indexOf('3d') >= 0) F.push(nm + ': the page still has the 3D camera (' + r.s.cams.join(', ') + '), so nothing was asked');
    else { refused(nm, r, ['camera'], CAMWRONG, CAMFIX); pageErrs(nm, r);
      const n = await readsOf(r);
      if (Object.keys(n).length) F.push(nm + ': BIKEAT\'s keys were read ' + json(n) + ', and without the 3D camera the rules are not asked'); }
    await r.close(); });
  await run(asks);
  await S0.close();
  said.push(PLANTS.length + ' refusals planted on the street, ' + GOODS.length + ' near misses beside them, one whose getters count their reads, an unknown key that counts them, two said as a pack says them (const BIKEAT), three faults at once, one of ' + LIMIT + ' characters, ten that cannot be read (a pack\'s const and a pack\'s let whose making throws, each in a script of its own, and three accessors on window whose reads answer differently, one whose first read throws) and three with no 3D camera');
  if (!F.length) console.log('  COUNT-ONLY: the motorbike at boot: ' + said.join('; '));
  return F;
}
module.exports = bikeBootCheck;
module.exports.STREET = STREET;
module.exports.PREFIX = PREFIX;
module.exports.packOwnOut = packOwnOut;   /* the pack's own BIKEAT taken out of a page of a check's own, for test/lib/bike-3d.js too */   /* the boot's first lines that stand the street, for the motorbike parked in 3D (test/lib/bike-3d.js) */

/* ── run alone: node test/lib/bike-boot.js --index index.html [--base <ref>] ── */
if (require.main === module) (async () => {
  const args = process.argv.slice(2), idx = args.includes('--index') ? args[args.indexOf('--index') + 1] : 'index.html';
  const { chromium } = require('playwright-core');
  const C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {}
  if (!exe) exe = C.find(p => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });
  if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; }
  const browser = await chromium.launch({ executablePath: exe }), file = path.resolve(ROOT, idx);
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 30000 }); await p.waitForTimeout(400); };
  let F;
  try { F = await bikeBootCheck({ browser, file, boot, alone: true }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')]; }
  await browser.close();
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with the motorbike at boot.' : 'OK — the motorbike at boot: off where none is declared, parked when good, one warning when not, closed without the 3D camera or when it cannot be read.');
  process.exitCode = F.length ? 1 : 0;
})();
