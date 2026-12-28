#!/usr/bin/env node
/* THE MOTORBIKE PARKED IN 3D — ride step 3 of 17 (mq-v362). The motorbike a world parks (BIKEPARK.at, engine/engine.js, grep
   "THE MOTORBIKE AT BOOT") stands in the 3D camera on its square, lit by the hour; nothing else of the ride (engine/engine3d.js,
   grep "THE MOTORBIKE PARKED IN 3D"). A browser check of its own, so a fault can be planted against it alone, run from
   test/engine.smoke.js's street part as test/lib/bike-boot.js is, or alone:
     node test/lib/bike-3d.js --index <shell> [--base <ref>]        the check
     node test/lib/bike-3d.js --shots <folder>                       the pictures (by hand, never in CI; sentence 9)
     node test/lib/bike-3d.js --cross-shots <folder>                 sentence 21's three pictures (by hand, never in CI)
     node test/lib/bike-3d.js --wheel-shots <folder>                 sentence 22's two pictures (by hand, never in CI)
   Its pages stand bike-boot's test street (STREET, PREFIX: required from test/lib/bike-boot.js, never copied) and a BIKEAT
   declared as a pack declares it, a const before the engine.

   SKELETON (the session's, 2026-12-16; a sentence the code shows to be wrong is challenged with a file and a line, not built
   round). Each sentence is asked by its own page or its own read, and each is planted alone (PLANTED, below):
   1. OFF WHERE NOTHING IS PARKED. Every shipped pack's 3D frames, and the test street's with no BIKEAT, are byte for byte what
      the base engine draws (origin/main, or --base <ref>; a base named and unreadable is a red that says how to fetch it). The street is
      asked in a narrow window and in a wide one; where he stands in it as a body, the frame is held with a plain figure of set sizes in
      his place on both engines, and with him as he is but for his hands and forearms wherever both engines make him the same. With
      the motorbike parked in bk, the second world bm builds no motorbike, and its 3D frames are the same as with no BIKEAT.
      A tile whose shape says a part the base's engine never learned (setAside, test/lib/unread.js) is set aside on both, hidden in the
      frames and left out of the group's list, and said aloud with how many and of which letters; the parts of it that both engines know are held
      in the mesh this engine drew (a bed's kerb and soil), and the rest of its world is held as ever.
   2. ONE MESH, THE LIBRARY'S. The bk scene holds exactly one object tagged {bike:true}, and it is the library's motorbike in the
      colourway named: the same vertices, normals and colours, in the same order, as SHAPES.motorbike(<that colourway>) built by
      t3MeshOf on the same page at the same hour. Asked in all four colourways, and with none named (the first).
   3. WHERE IT STANDS. Its position is (x+0.5, 0, y+0.5); its lowest point, in world space, is the floor (0, within a
      thousandth); and for each turn 0 to 3 the library's `.front`, carried through the mesh's turn, points along
      DIRS[BIKETURN[turn]] seen in 3D (map x to x, map y to z), within a thousandth.
   4. LIT BY THE HOUR. Its materials are in T3.tintables; after t3Light at noon and at 22:00 (the clock held, as bike-boot's
      frames hold it) each carries the same colour as the street's other tintables; and the frame at 22:00 differs from the
      frame at noon on the motorbike's own pixels. Nothing of it is a MeshBasicMaterial (nothing lit of its own: step 15).
   5. NOT IN THE WAY, AND NOT IN THE FLAT CAMERAS. With the motorbike parked, every world's rows, grid, solid letters and
      people, and every flat camera's frames, are the same as with no BIKEAT; the list of what can hide you (t3StructHiders,
      and t3Near's list) is unchanged; and the hero stood on each side of it, the camera turned each way, sends nothing to
      glass.
   6. ONCE, AND WALKED BACK INTO. Into bm and back into bk: one motorbike. The world rebuilt (t3Invalidate, then a frame): one.
   7. CALLED ONCE. t3Bike is defined once in engine/engine3d.js and called once, from t3Build, right after t3Structures(grp);
      read from the file, as bike-seam reads the boot's call.
   8. COST, COUNT-ONLY: its triangles, and the draw calls a frame of bk makes with it and without it.
   9. THE PICTURES (not a check, never in CI): --shots takes eight pictures at phone size (390 by 844, at a device scale of 2)
      in the default camera, the hero standing beside the motorbike for scale: red and cream, turns 0 to 3, by day (12:00) and
      by night (22:00), the clock held. They go into docs/mocks/2026-12-16-ride-step-3/ with a README that says, for each, the
      turn, the hour, the colourway and the command that took it.
   10. THE RECORD. bike-seam's sentence 8 says BIKEPARK is read outside the boot's block by THE MOTORBIKE PARKED IN 3D alone, and
      only read; docs/TAGS.md's BIKEAT row names this block; docs/3D-LOG.md has the step's entry (what was asked, what was made,
      its triangles and draw calls, what was not done) and docs/BEAUTIFY.md its register row; scripts/pick-checks.js has a row
      for this check with everything it reads; GAMEV and CACHE move together to mq-v362. No step on GitHub changes: the check
      runs inside test/engine.smoke.js.

   11. IN YOUR WAY (ride step 4, mq-v364). In 3D a step into the parked motorbike turns him where he stands, to face it; it is in
      the way on its own square alone, in its own world alone, and not once the 3D is given up (T3.fail); in the top camera he
      walks onto its square. The pack as it ships is in the way nowhere in 3D. PLANTED 2026-12-17, five faults, each alone in a
      copy outside the repository, all red with their own sentence: the step not asking bikeInWay; every camera; every world;
      the 3D given up; its whole row.

   12. WALKED ROUND (ride step 5, mq-v365). A person who wanders, beside it, never steps onto its square in 3D, in 120 asks of
      their first step; in the top camera, where nothing is drawn, they do step onto it.

   17. HANDS ON THE GRIPS (ride step 18, mq-v375). Ridden, at every height of his body (0.75, 1 and 1.25), the skin of each hand is within
      HANDOFF of its grip's rubber, the library's grip_l and grip_r carried through the drawn motorbike's own place and turn (until
      mq-v394 his wrist was held to the grip's middle, as his hand was a ball there; that it closes round the grip is test/lib/rider.js's,
      which asks many more builds); he leans his
      upper body forward (the way from his spine's joint up to his neck's, turned toward the way he faces) LEAN degrees and his
      elbows are bent to ELBOW degrees between his upper arm and his forearm, each at its height, a shorter rider leaning at least
      as far as a taller one. Off it, before riding and after, his back is straight and each arm hangs at his side.
      THE RIDING POSE (mq-v390, confirmed 2026-12-24): his hips are tipped forward TILT degrees at each height, so his lean is the
      hips' and the back's together, and his head is turned back up, LOOK degrees down; off it the hips and the head are level.
      Three numbers were changed to the confirmed ones, and every one is asked closer than before: the medium rider's lean from 15
      within 4 to 13 within 1, his elbows from 126 within 12 to 120 within 1, and both, asked of the medium rider alone, asked at
      every height. Red first on the engine before (30 FAIL lines), the first
          FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his left elbow is bent to 126.0 degrees, and he holds the grips with his elbows at 135 within 1
      Asked at turns 0 and 1, the numbers printed in the said line. Red first on the engine before the step (18 FAIL lines:
      the hands 0.19 to 0.21 from the grips, no lean, the elbows at 171.4). PLANTED 2026-12-21, five faults, each alone in a cp -a
      copy outside the repository, all red, exit 1, each with the first FAIL line it printed, word for word (the numbers of the pose of that day):
      · no hand reaches (t3BikeHands never called):
          FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his left hand is 0.174 from its grip (his arm reaches 0.131, the grip is 0.164 from his shoulder), and it holds the grip within 0.01
      · one arm only (the left reaches, the right does not):
          FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his right hand is 0.194 from its grip (his arm reaches 0.131, the grip is 0.117 from his shoulder), and it holds the grip within 0.01
      · the reach made when he is not riding as well (t3BikeHands called whether he is seated or not):
          FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 before riding, he leans 40.0 degrees, and off the motorbike his back is straight (within 0.5)
      · no lean (the lean worked out and never put on his spine):
          FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his left hand is 0.033 from its grip (his arm reaches 0.131, the grip is 0.164 from his shoulder), and it holds the grip within 0.01
      · the grips left where they were (GRIP back at 0.31 high and 0.092 forward, engine/shapes.js):
          FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his left hand is 0.024 from its grip (his arm reaches 0.131, the grip is 0.155 from his shoulder), and it holds the grip within 0.01
      A reader then found an elbow folded up and in toward his middle green (armReach's pole turned over: the angle at the elbow
      the same, the wrists still on the grips), so the sentence also asks, at every height, that each elbow is bent out and down:
      from the middle of the line from his shoulder to his wrist, in his own frame, out from his middle and below. PLANTED
      2026-12-21, three faults on armReach's pole, each alone in a cp -a copy outside the repository, all red, exit 1, 12 FAIL lines:
      · the elbow up and in (the pole's out and down both turned over):
          FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his left elbow is -0.013 out from his middle and -0.025 below the line from his shoulder to his wrist, and it is bent out and down (both above 0)
      · the elbow in only (its out turned over):
          FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his left elbow is -0.015 out from his middle and 0.026 below the line from his shoulder to his wrist, and it is bent out and down (both above 0)
      · the elbow up only (its down turned over):
          FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his left elbow is 0.013 out from his middle and -0.025 below the line from his shoulder to his wrist, and it is bent out and down (both above 0)

   PLANTED (2026-12-16, 30 faults, each alone in a cp -a copy of the tree outside the repository, run there as
   `node test/lib/bike-3d.js --index content/gauge/index-3d.html` (the gauge in 3D) or, for the three marked (bike-seam),
   `node test/lib/bike-seam.js`; the three marked (reader) were found green by a fresh reader the same day and made red by
   the check's fix; all 30 red, exit 1, each with the first FAIL line it printed, word for word; the copy deleted after each. Sentence 9 is the
   pictures, not a check, and has no plant):
   · 1: built in every world, not only the one it is parked in:
       FAIL: in bk, turn 0, no colourway said (the first): in bm, the 3D group holds 1 motorbike(s) and the whole scene 1, and it holds 0
   · 1, planted 2026-12-24, when the street was asked in a wide window too, each alone in engine/engine3d.js of a copy outside the repository, exit 1:
     the light turned pink wherever he stands as a body:
       FAIL: the street with no BIKEAT, in a wide window: the 3d camera draws bk at noon differently from on HEAD's engine, with the same plain figure in his place on both
     a box stood beside him wherever he stands as a body:
       FAIL: the street with no BIKEAT, in a wide window: a frame of bk at noon makes 202 draw calls, and 201 on HEAD's engine, with the same plain figure in his place on both
     no body for him in a wide window:
       FAIL: the street with no BIKEAT, in a wide window: bk at noon: he stands as a body on one engine and not on the other, so the frame was not compared with the one on HEAD's engine
     And for what the base never learned (anewSince, sentence 25): a head made wider is red against an engine that builds a head as a skull is and has the neck of now, and let off
     against an older one; a shirt made wider is red against both; nothing planted, the engine is green against one two versions back.
   · 1, planted 2026-12-27, when a tile drawn with a part the base never learned was set aside (the pack's flower beds, of petals), each alone in a copy outside the
     repository, here and in test/lib/bike-boot.js, both exit 1 on each:
     every other shape of the two worlds that hold a bed stood 0.05 to one side by the engine:
       FAIL: the pack as it ships: the 3d camera draws st at noon differently from on <base>'s engine
     the bed written with parts the base knows (green so, nothing set aside), and then stood 0.05 to one side by the engine: the same sentence;
     the bed's first part, a box, baked higher by the engine:
       FAIL: the pack as it ships: st: the tile set aside, b at 8,4, draws the parts both engines know differently from on <base>'s engine
     a table set aside though the base knows every part of it:
       FAIL: the pack as it ships: lo: 1 tile(s) set aside, the first T at 11,5, and <base>'s engine knows every part of it, so it is held as any other is
     a petal added to every shape:
       FAIL: the pack as it ships: st: every one of its 90 tiles with a shape was set aside, so nothing of its shapes was held to <base>'s engine
     the base's list kept under another name:
       FAIL: the pack as it ships, beside <base>'s engine: the list of what a part may say (PARTKEYS) could not be read on the engine before, so whether it knows every part of this pack was not asked, and that is not a pass
   · 1 (reader), planted 2026-12-28: what a tile set aside is drawn with was not looked at, only its short list baked again alone, so a bed that lost its kerb and soil passed here and in
     test/lib/bike-boot.js. Each alone in a copy outside the repository, both exit 1 on each:
     the parts without a petal thrown away by the engine wherever a petal is baked beside them:
       FAIL: the pack as it ships: st: the tile set aside, b at 8,4, is drawn on this engine without 3628 of the 3628 triangles of the parts both engines know: they are gone, moved or of another colour
     those parts stood 0.05 to one side there: the same sentence;
     the soil baked in another brown there: the same, without 12 of the 3628;
     a glass pane given to every bed (green so), and then no glass built where a petal is: the same, without 12 of the 3640;
     a glow given to the material of a shape with a petal, or its fronts left out:
       FAIL: the pack as it ships: st: the tile set aside, b at 8,4, is drawn in another material, or its see-through parts elsewhere, than on <base>'s engine
     and here alone, no frame of the worlds drawn again with their tiles set aside, which skipped the frames held to the base's and said nothing:
       FAIL: the pack as it ships, drawn again with its tiles set aside: st at noon: drew nothing
   · 1: a material made where nothing is parked:
       FAIL: the pack as it ships: the hour washes 5 materials in lamp, and 4 on origin/main's engine
   · 1: built with no BIKEAT, at a parking of its own:
       FAIL: the pack as it ships parks nothing, and lamp's 3D scene holds 1 motorbike(s)
   · 1 (reader): a material made and put in T3.tintables where it is parked in another world, and never worn:
       FAIL: parked in bk, turn 0, no colourway said (the first): the hour washes 1 materials in bm beside the motorbike's, and 0 on the street with no BIKEAT
   · 2: always built in the first colourway, whatever is named:
       FAIL: in bk, turn 2, in teal and graphite: the motorbike's mesh: its color 840 is 0.929411768913269, and the library's motorbike built by t3MeshOf says 0.16470588743686676
   · 2: a part drawn by hand added to the library's:
       FAIL: in bk, turn 0, no colourway said (the first): the motorbike's mesh: its positions are 9960 corners, and the library's motorbike built by t3MeshOf is 9924
   · 2: a second mesh, untagged, drawn by hand beside it:
       FAIL: parked in bk, turn 0, no colourway said (the first): bk's 3D group holds 66 things beside the motorbike, and 65 on the street with no BIKEAT; the first that differs: Mesh [] 12 0
   · 3: stood at the corner of its square, (x, 0, y):
       FAIL: in bk, turn 0, no colourway said (the first): the motorbike stands at (10, 0, 6), and it stands at the middle of its square, (10.5, 0, 6.5)
   · 3: lifted a twentieth of a tile off the floor:
       FAIL: in bk, turn 0, no colourway said (the first): the motorbike stands at (10.5, 0.05, 6.5), and it stands at the middle of its square, (10.5, 0, 6.5)
   · 3: turns 1 and 3 swapped:
       FAIL: in bk, turn 1, in red and cream: the motorbike's front points along (1.000, 0.000, 0.000), and turn 1 points it along (-1, 0, 0), left
   · 3: turned by a table of four angles written by hand, wrong for turn 3:
       FAIL: t3Bike writes an angle or a table of four numbers of its own, and its turn is worked out from DIRS, BIKETURN and .front alone
   · 3 (reader): mirrored through a matrix of its own, its position, turn and scale left as they should be:
       FAIL: in bk, turn 0, no colourway said (the first): the motorbike is drawn through a matrix of its own (determinant -1.000), and it is only turned about the upright, never mirrored
   · 4: its material taken out of T3.tintables:
       FAIL: in bk, turn 0, no colourway said (the first): a MeshLambertMaterial of the motorbike is in T3.tintables 0 time(s), and it is there once, so the hour washes it
   · 4: its body a MeshBasicMaterial, lit of its own:
       FAIL: in bk, turn 0, no colourway said (the first): a material of the motorbike is a MeshBasicMaterial, and it is lit as the street is, a MeshLambertMaterial: nothing of it is lit of its own (step 15)
   · 5: its square stamped a wall in the grid:
       FAIL: parked in bk, turn 0, no colourway said (the first): bk's 3D group holds 66 things beside the motorbike, and 65 on the street with no BIKEAT; the first that differs: Mesh [["g","#"],["wall",true],["x",10],["y",6]] 12 0
   · 5: a solid letter added:
       FAIL: parked in bk, turn 0, no colourway said (the first): the solid letters are "#ABDFGJKPQTUVWXbds∆⊓⊤⊺⎕━▉▒▓◡◧◺☷⚱⨅⫯⬒⬓", and "#ABDFGJKPQTUVWXbds⊓⊤⊺⎕━▉▒▓◡◧◺☷⚱⨅⫯⬒⬓" on the street with no BIKEAT
   · 5: the top camera draws a mark while it is parked (engine/engine.js):
       FAIL: parked in bk, turn 0, no colourway said (the first): the top camera draws bk differently from the street with no BIKEAT
   · 5: t3Near takes anything tagged bike (on the list of what can hide you):
       FAIL: in bk, turn 0, no colourway said (the first): him at (10,5), camera stop 0, the motorbike is drawn see-through or out of order, and it hides nobody, so it never goes to glass
   · 6: built again by t3Reuse, under a name the grep does not read:
       FAIL: in bk, turn 0, no colourway said (the first): back in bk, the 3D group holds 2 motorbike(s) and the whole scene 2, and it holds 1
   · 6 (reader): a copy hung on every other world's cached group, seen only in a world built before it and walked back into:
       FAIL: in bk, turn 0, no colourway said (the first): in bm, built before bk and walked back into, the 3D group holds 1 motorbike(s) and the whole scene 1, and it holds 0
   · 7: t3Bike called twice:
       FAIL: engine/engine3d.js names t3Bike 2 time(s) outside where it is declared (line 1891, line 1891), and it is called once, from t3Build
   · 7: t3Bike called before t3Structures:
       FAIL: engine/engine3d.js calls t3Bike at line 1890, and it is called right after t3Structures(grp)
   · 8: its screen never drawn (the glass child hidden):
       FAIL: in bk, turn 0, no colourway said (the first): a frame of bk makes 199 draw calls with the motorbike and 198 without it, and it costs 2, one and one for its glass
   · 10: docs/TAGS.md's BIKEAT row stops naming this block:
       FAIL: docs/TAGS.md's row for BIKEAT does not name where it is drawn in 3D (`THE MOTORBIKE PARKED IN 3D`, `t3Bike`)
   · 10: docs/3D-LOG.md's entry loses its **Cost**:
       FAIL: docs/3D-LOG.md's entry for the motorbike parked in 3D does not say cost
   · 10: docs/BEAUTIFY.md loses its row:
       FAIL: docs/BEAUTIFY.md's register has no row for the motorbike parked in 3D
   · 10: scripts/pick-checks.js's row stops reading docs/3D-LOG.md:
       FAIL: scripts/pick-checks.js's row for this check does not read docs/3D-LOG.md, which this check reads
   · 10: t3Bike writes to BIKEPARK (bike-seam):
       FAIL: engine/engine3d.js:1450 writes to BIKEPARK in the motorbike parked in 3D, and it only reads it
   · 10: t3Bike reads BIKEAT itself (bike-seam):
       FAIL: engine/engine3d.js:1443 names BIKEAT in the motorbike parked in 3D, and it reads BIKEPARK and BIKETURN alone
   · 10: another function of engine/engine3d.js reads BIKEPARK (bike-seam):
       FAIL: the motorbike's rules or its boot are named outside their own blocks, and only the boot calls bikeBoot, once: engine/engine3d.js:1451 (BIKEPARK)
   18. FEET ON THE FOOTPEGS (ride step 18, mq-v374), asked in seatOf beside sentence 13. Ridden, at every height, each ankle stands
      over its footpeg (peg_l, peg_r, carried through the drawn motorbike) within FOOTOFF across the ground, and the sole of that
      shoe rests on the peg's top (PEGR over its middle) within FOOTUP; each knee's bend is said, count-only (measured 2026-12-21: 125° at
      height 0.75, 74° at 1, 52° at 1.25, 180 being straight). Set off, each sole is back on the street within STANDSOLE and each
      knee straight (STANDKNEE or more). Red first: before the leg reach, every ankle was 0.022 to 0.033 off its peg. And the pose
      confirmed on 2026-12-20: at the middle height the knee is within KNEEMID of 60°, and the shortest rider's knee is folded no
      more than the middle one's. Red first against the footpegs where they stood (74° at the middle height); with the footpegs
      raised 0.026 in the bike's drawing (engine/shapes.js, PEG), 92° at 0.75, 57° at 1 and 40° at 1.25.
      PLANTED 2026-12-21, three faults, each alone in a cp -a copy outside the repository, all red, exit 1:
   · no leg reach (the call taken out):
       FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his left ankle is 0.033 from its footpeg across the ground (his leg reaches 0.184, the peg is 0.198 from his hip), and it stands over the peg within 0.02
   · the left leg only:
       FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, his right ankle is 0.033 from its footpeg across the ground (his leg reaches 0.184, the peg is 0.198 from his hip), and it stands over the peg within 0.02
   · the footpegs left where they stood before the confirmed pose raised them:
       FAIL: seated, in bk, turn 0, no colourway said (the first): at height 1 ridden, his knee is at 74°, and the pose for the middle height is 60° within 10°
   · the legs reached when he is not riding (green on its first run, which found that nothing asked his legs once he got off; the
     set-off half of this sentence was written for it, and then it went red):
       FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 set off, the sole of his left shoe is 0.129 above the street and that knee is at 83°, and standing it is on the street (within 0.003) with the knee straight (175° or more)
      PLANTED 2026-12-21 again, for the sole on the peg's top (his answer of that day: the ankle over the peg, the sole on its top),
      one fault in a cp -a copy outside the repository, red, exit 1:
   · his feet lowered 0.02 below where the leg reach puts them:
       FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, the sole of his left shoe is -0.020 from the top of its footpeg (his leg reaches 0.184, the peg is 0.167 from his hip), and it rests on the top within 0.01
   19. THE SIDE STAND FOLDED (his yes of 2026-12-21, mq-v374), asked in seatOf beside sentence 13. Ridden, at every height, the
      scene holds one motorbike and it is the library's with its stand folded up (motorbike({..., stand: "up"}), built by t3MeshOf
      as sentence 2 builds it); folded, the stand's lowest point clears the floor by STANDCLEAR (measured: 0.087). Set off, one
      motorbike, its stand down as parked, and sentence 13's frame the same as before riding. Red first, with no folded stand:
      its lowest point 0.000 above the floor, and the ridden motorbike not the folded one.
      PLANTED 2026-12-21, three faults, each alone in a cp -a copy outside the repository, all red, exit 1:
   · the stand never folds:
       FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, the scene holds 1 motorbike(s), its stand not folded up, and while he rides it holds one, its stand folded up
   · it folds and stays folded once he is off:
       FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 set off, the scene holds 1 motorbike(s), its stand not down, and parked it holds one, its stand down as it was
   · two motorbikes, the parked one left in the group when the folded one is added:
       FAIL: seated, in bk, turn 0, no colourway said (the first): at height 0.75 ridden, the scene holds 2 motorbike(s), its stand not folded up, and while he rides it holds one, its stand folded up
      (the last two also turn sentence 13's frame red: the frame after riding and getting off differs from the frame before.)
      A reader found that the mesh held aside (the parked one while he rides, the folded one once he is off) was never disposed
      when its scene was let go (t3Park disposed only what hangs in the group), so the sentence also asks it: the scene built again
      while he rides and again once he is off, the mesh held aside hears `dispose` once each time. Red first on the engine before
      t3Park disposed it (4 FAIL lines); PLANTED 2026-12-21, one more fault in a cp -a copy outside the repository, red, exit 1:
   · only the parked one disposed, the folded one left:
       FAIL: seated, in bk, turn 0, no colourway said (the first): the scene built again once he is off, the folded one, held aside, heard dispose 0 time(s), and it is disposed once with the scene it belongs to
   17 AND 18 AFTER A RIDDEN STEP (2026-12-21). Sentences 17 and 18 seat him where the motorbike is parked, so a mesh that stops
      moving once he rides it stood in the right place there; a reader found the hands taking their grips off the parked mesh
      (t3Bike's, which t3BikeFollow stops moving once it swaps in the folded one) green, 0.259 off in play after one step. So
      sentence 16, on a screen the body is drawn on (720 by 900), also asks after one ridden step and halfway through the next:
      each wrist within HANDOFF of its grip, each ankle within FOOTOFF of over its footpeg and the sole on its top within FOOTUP,
      the grips and footpegs carried through the motorbike drawn that frame. PLANTED 2026-12-21, two faults, each alone in a
      cp -a copy outside the repository, both red, exit 1, 4 FAIL lines each:
   · the hands' grips taken off the parked mesh:
       FAIL: riding, in bk, turn 0, no colourway said (the first): after one ridden step, his left hand is 0.259 from its grip on the motorbike drawn there, and it holds the grip within 0.01
   · the feet's footpegs taken off the parked mesh:
       FAIL: riding, in bk, turn 0, no colourway said (the first): after one ridden step, his left ankle is 0.222 from its footpeg on the motorbike drawn there, across the ground, and it stands over the peg within 0.02
   20. GETTING ON AND OFF AS A MOVEMENT (ride step 19, mq-v376; his confirmed goal of 2026-12-21). Asked in mountOf on a screen the
      body is drawn on (720 by 900), and again on a narrow one (360 by 640, under BODYSCREEN) where his card stands and only the
      timing is asked; the game's own loop is handed one 16 ms frame at a time, the clock held at noon. The button pressed beside the
      motorbike from its left, its right and in front of it: before BIKEONMS (about 1300 ms, within 100) he does not count as riding,
      and before half of it his hips are not on the seat; at the first frame from BIKEONMS on he rides, his hips on the seat (SEATUP,
      SEATOFF), each hand within HANDOFF of its grip, each ankle over its footpeg (FOOTOFF) and its sole on the peg's top (FOOTUP).
      From its left the right leg goes over the back (its ankle within OVERBACK of the motorbike's middle, above the seat and behind
      it) and the left stays on the left; from its right the mirror; from in front he is on its left side halfway. On it, pressed
      again: from the press he does not count as riding; the left foot reaches the street (its sole within STANDSOLE) before the
      right and the right leg goes over the back; at the first frame from BIKEOFFMS (about 1200 ms, within 100) he stands on its
      left square, both soles on the street and both knees straight (STANDKNEE); its left shut, the mirror, onto its right. In
      every movement the step keys, the button and Escape (and a direction pad where the shell has one) pressed at three frames
      leave him where he was, facing as he was, not stepping; bikeSwap answers nothing as it starts; six frames after its end he
      is where it put him, still; the motorbike stands where it is parked, upright, turned as it was, one in the scene; its stand
      is down until the end of getting on and down from the start of getting off. The timings are read from the engine's named
      numbers, BIKEONMS and BIKEOFFMS: a page without them is red and measured against 1300 and 1200.
      Red first on the engine before the step: 81 FAIL lines, the first
          FAIL: getting on and off, in bk, turn 0, no colourway said (the first): the engine names no BIKEONMS or BIKEOFFMS, so the movement's timings are not named numbers (measured here against 1300 and 1200 ms)
      and then, for each way on, ridden 16 ms after the press, the hips on the seat at 16 ms, the keys riding him away, the
      motorbike carried off under him and its stand folded at once, no leg over the back; and getting off onto its right, on his
      own square 240 ms after the press with his left foot never on the street.
      PLANTED 2026-12-21, six faults, each alone in a cp -a copy outside the repository, all red, exit 1:
   · seated at once, no movement (bikeSwap puts him on the motorbike's square riding, as before the step; 52 FAIL lines):
       FAIL: getting on and off, in bk, turn 0, no colourway said (the first), on from left: 16 ms after the press he counts as riding (bikeRidden answers), and he rides only from the moment he is seated, at its end, 1300 ms
   · the keys move him during it (the key held off taken out, and the loop stepping him as the movement runs; 46 FAIL lines):
       FAIL: getting on and off, in bk, turn 0, no colourway said (the first), on from left: the keys and the button pressed 144 ms in left him at 11,5 facing up, stepping, from 11,6 facing down, and keys and taps wait until it ends
   · the right foot down first getting off, the left reaching the street only at the end (2 FAIL lines):
       FAIL: getting on and off, in bk, turn 0, no colourway said (the first), off to the left: his right foot reaches the street 944 ms after the press and his left 976 ms, and the left foot goes down first
   · ridden from the start of getting on (BIKERIDE set as the movement starts; 19 FAIL lines):
       FAIL: getting on and off, in bk, turn 0, no colourway said (the first), on from left: 16 ms after the press he counts as riding (bikeRidden answers), and he rides only from the moment he is seated, at its end, 1300 ms
   · the motorbike rolls as he gets on and off (tipped about its length, up to 0.12, through the movement; 5 FAIL lines):
       FAIL: getting on and off, in bk, turn 0, no colourway said (the first), on from left: 208 ms after the press the motorbike stands at 10.5,0,6.5 turned 0, rolled 0.057810440892205835 and tipped 0, 1 in the scene, and it stands upright where it is parked, turned as it was (10.5,0,6.5, 0)
   · the stand folded as getting on starts (6 FAIL lines):
       FAIL: getting on and off, in bk, turn 0, no colourway said (the first), on from left: 16 ms after the press the side stand is folded up, and it folds as he is seated at the end, 1300 ms
      And two for test/lib/bike-seam.js, which keeps BIKEMOUNT inside its own block and BIKERIDE out of it (the movement's end asks
      bikeSwap("seated") to set it, so it keeps the two writers it had), each alone, red, exit 1:
   · the 3D pose reading BIKEMOUNT by name:
       FAIL: the motorbike's rules or its boot are named outside their own blocks, and only the boot calls bikeBoot, once: engine/engine3d.js:1601 (BIKEMOUNT)
   · BIKERIDE set in the movement's block as getting on starts (the fourth fault above, read by the seam):
       FAIL: engine/engine.js:1025 names BIKERIDE in getting on and off as a movement, and it reads BIKETURN alone and its own BIKEMOUNT
   21. ACROSS A WORLD'S EDGE (mq-v377). A way out on a world's edge marked ride (PORTALS[world][letter].ride, exactly true; engine/
      engine.js, grep "THE MOTORBIKE ACROSS A WORLD'S EDGE") takes him and the motorbike through together, seated. Asked in crossOf
      on a page of its own (720 by 900), the test street laid again by EDGEPFX after the street's first lines: bk's east wall holds
      "⇝" twice (unmarked) and "⇛" (marked, to bn (1,3)); bn, a third world of this check's own, holds "⇛" in its west wall (marked,
      to bk (18,5)), a door "E", "⇜" (ride:"yes") and "⇞" (marked, landing on bm's door); bk's door "E" is marked ride too. Driven
      through the game's own loop, 16 ms a frame, the page's clock moved on with each, so the door shuts, swaps and opens as in
      play. On it at bk (17,5) facing right, the right key: a square before the edge he is in bk on it; through "⇛" he is in bn at
      (1,3), riding, still, the motorbike's place bn (1,3) facing right, bn's 3D scene holding one motorbike there with his body on
      it. In bn one frame of a ridden step goes 16/120 of a square (as in bk), the right key rides it a square, a wall and a person
      turn him, and its door, "⇜" and "⇞" turn him and say to get off first, once. Back through bn's "⇛" both are in bk at (18,5),
      drawn there; through bk's "⇛" again, a step, and off: it stays at bn (2,3); on foot through the "⇛" to bk, bk's scene holds no
      motorbike and it is still in bn; back in bn it is drawn where he left it. Its place forgotten (as opening the game) it is back
      where bk parks it. In bk again on it, "⇝" and bk's door turn him and say to get off first; off, and on foot through "⇝", he is
      in bn (1,5) and it stays at bk (18,2). The boot says three warnings, each once, word for word (EDGEWARN), and nothing else of
      the motorbike; bikeWay answers bk's and bn's "⇛" and none of the other five.
      Red first on the engine before the step (engine/engine.js as at mq-v376, in a copy outside the repository): 16 FAIL lines, exit
      1, the first
          FAIL: across a world's edge: ridden through bk's "2", marked ride: he is in bk 18,5, riding, facing right, the motorbike in bk at 18,5 facing right, and he is in bn 1,3, riding, still, the motorbike in bn at 1,3 facing right
      and then everything in bn, the way back, getting off there, the three warnings and bikeWay; "u" and bk's door were green
      there, as they are today. PLANTED 2026-12-21, nine faults, each alone in a copy outside the repository, all red, exit 1:
   · the step never asks bikeWay, so a marked way out stops the rider as a door does (12 FAIL lines):
       FAIL: across a world's edge: ridden through bk's "2", marked ride: he is in bk 18,5, riding, facing right, the motorbike in bk at 18,5 facing right, and he is in bn 1,3, riding, still, the motorbike in bn at 1,3 facing right
   · the door never carries the motorbike through (13 FAIL lines):
       FAIL: across a world's edge: ridden through bk's "2", marked ride: he is in bn 1,3, on foot, facing right, the motorbike in bk at 19,5 facing right, and he is in bn 1,3, riding, still, the motorbike in bn at 1,3 facing right
   · carried through with the 3D scenes not built again (1 FAIL line):
       FAIL: across a world's edge: on foot in bk, its motorbike left in bn: bk's 3D scene holds 1 motorbike(s) (1 in the whole scene), and it holds none
   · any ride that is not empty taken as true (3 FAIL lines):
       FAIL: across a world's edge: in bn, ridden into "v", whose ride is said wrong: he is in bn 0,5, riding, stepping, facing left, the motorbike in bn at 0,5 facing left and it said [], and it turns him where he is, on it, facing left, and says "Get off the motorbike first." once
   · the edge rule never refusing a door (3 FAIL lines):
       FAIL: across a world's edge: in bk, ridden into its door "E", marked ride: he is in bk 10,9, riding, stepping, facing down, the motorbike in bk at 10,9 facing down and it said [], and it turns him where he is, on it, facing down, and says "Get off the motorbike first." once
   · the landing never held to the parking rules (1 FAIL line; bikeWay's own look at the landing in play still kept "w" shut):
       FAIL: across a world's edge: the boot said "land: bn's way out \"w\" lands where bm (6,0) is a door, \"E\"; land it where a motorbike may park, or take ride off" 0 time(s), and it says it once (it said ["edge: bk's way out \"E\" is a door, not a spot on the world's edge; only an edge spot is ridden through, so take ride off","ride: bn's way out \"v\" says ride: \"yes\", not true; say ride:true to ride through it, or take ride off"])
   · bikeAt keeping the motorbike in its own world whatever it is handed (13 FAIL lines):
       FAIL: across a world's edge: ridden through bk's "2", marked ride: he is in bn 1,3, on foot, facing right, the motorbike in bk at 1,3 facing right, and he is in bn 1,3, riding, still, the motorbike in bn at 1,3 facing right
   · bikeWay answering every way out on a world's edge, marked or not (8 FAIL lines):
       FAIL: across a world's edge: in bn, ridden into its door "E": he is in bn 11,4, riding, stepping, facing right, the motorbike in bn at 11,4 facing right and it said [], and it turns him where he is, on it, facing right, and says "Get off the motorbike first." once
   · and for test/lib/bike-seam.js, which keeps BIKEWAYS inside its own block: the door reading BIKEWAYS by name (1 FAIL line):
       FAIL: the motorbike's rules or its boot are named outside their own blocks, and only the boot calls bikeBoot, once: engine/engine.js:7343 (BIKEWAYS)
      The FAIL lines above were taken while this sentence's ways out were "2", "u", "v" and "w". In review the same day a second
      world showed "2" is a letter a game may lay as a door of its own, and there every line after it asked the wrong thing: the
      four are now "⇛", "⇝", "⇜" and "⇞", which no game lays, and the sentence first asks that the game uses none of them (a
      door, a solid, or in a world or a way out of its own) and stops with a sentence if it does. PLANTED the same day: "2" put back
      as the marked way out, in a copy outside the repository, against that second world (1 FAIL line, exit 1):
          FAIL: across a world's edge: this game already uses "2" (a door, a solid, or in a world or a way out of its own), the letters this sentence lays for its ways out; give the sentence letters no game lays, so nothing was asked
      Its pictures: node test/lib/bike-3d.js --cross-shots <folder> (by hand, never in CI), three at 720 by 900: seated a square
      before bk's edge, just through into bn, and parked in bn once he is off; the door's leaves are put at rest and hidden for each.
      NOT ASKED HERE: a stair, the map's travel, the tram and a warp, each of which got him off before this step and is not changed
      by it (sentence 16 asks the top camera and another world); a way out the city lays later by growth (bikeWay asks it again in
      play, unplanted); a ride mark on a stair or on a letter nobody walks on (the edge rule's other words, unplanted).
   22. THE WHEELS TURN (mq-v378; his confirmed goal of 2026-12-21). Asked in wheelsOf on a screen the body is drawn on (720 by 900),
      driven through the game's own loop one 16 ms frame at a time, the page's clock moved on with each, the hour held at noon; every
      frame is read off the motorbike drawn that frame, against the library's motorbike baked as it is drawn (its stand down, or
      folded while he rides), one part at a time, so each part's corners are known. On the street, parked at bk (10,6): beside it,
      parked; getting on; ridden up a square and left three, a stop, left two more and down one, a stop after each; set three squares
      off in the same world while he rides it (a jump, as a way out to the same world would make); getting off; parked; on again.
      Across a world's edge (EDGEPFX, the motorbike parked at bk (17,5)): on it, ridden to bk's "⇛", through it into bn and a step on
      there. Every frame: each wheel the library names (SHAPES.motorbike.wheels) has turned whole about its own axle (every corner by
      one angle within WHEELEPS, none along the axle, its normals with it), and no corner or normal of any other part has moved at
      all; between two frames each wheel turned the way the motorbike went along its front over the wheel's radius, within WHEELEPS
      radians, positive (the top of its tyre toward the front) when it goes forward. The radius is the axle's height above the floor
      (points.axle_front and axle_rear: the library builds the wheels touching the floor, and sentence 3 holds its lowest point to
      it). The way gone counts nothing for a world crossed or for the jump, so there, as parked, while getting on and off and stopped,
      each wheel must not turn: a stop, a start, a getting off onto the parked mesh, a world crossed or a jump shows as a turn with
      no way gone. Parked before he ever rode it, each wheel stands as the library builds it. Over the whole ride each wheel's edge
      went as far as the motorbike, within WHEELTOTAL; it is ridden 7 squares on the street and 3 across the edge, or the sentence
      says it was barely asked. Its pictures: node test/lib/bike-3d.js --wheel-shots <folder> (by hand, never in CI), two at 720 by
      900, ridden left a fifth and three fifths of the way through the same step, each also cut to the 64 by 64 round the motorbike.
      Red first on the engine before the step (engine/engine3d.js as at mq-v377, in a copy outside the repository): 16 FAIL lines,
      exit 1, the first
          FAIL: the wheels turn, in bk, turn 0, no colourway said (the first): ridden, frame 90 (in bk): wheel_front turned 0.0000 while the motorbike went 0.1333 along its front, and it turns 1.1338 (that over its radius, 0.1176, forward as it goes forward)
      and the same on the page across the edge, and over each whole ride each wheel's edge went 0.0000 against 7 and 3 squares.
      PLANTED 2026-12-21, nine faults, each alone in a cp -a copy outside the repository, all red, exit 1, each with the first FAIL
      line it printed, word for word (the first six and the seventh on the edge's page run before the jump on the street was added
      to the sentence; their first lines come before it):
   · the wheels never turned (the roll never put on the mesh; 16 FAIL lines):
       FAIL: the wheels turn, in bk, turn 0, no colourway said (the first): ridden, frame 90 (in bk): wheel_front turned 0.0000 while the motorbike went 0.1333 along its front, and it turns 1.1338 (that over its radius, 0.1176, forward as it goes forward)
   · the wheels at half speed (each wheel's radius doubled; 16 FAIL lines):
       FAIL: the wheels turn, in bk, turn 0, no colourway said (the first): ridden, frame 90 (in bk): wheel_front turned 0.5669 while the motorbike went 0.1333 along its front, and it turns 1.1338 (that over its radius, 0.1176, forward as it goes forward)
   · the wheels rolling backward as it goes forward (16 FAIL lines):
       FAIL: the wheels turn, in bk, turn 0, no colourway said (the first): ridden, frame 90 (in bk): wheel_front turned -1.1338 while the motorbike went 0.1333 along its front, and it turns 1.1338 (that over its radius, 0.1176, forward as it goes forward)
   · the roll set back to nothing whenever he stops (16 FAIL lines):
       FAIL: the wheels turn, in bk, turn 0, no colourway said (the first): ridden, frame 97 (in bk): wheel_front turned -1.6533 while the motorbike went 0.0667 along its front, and it turns 0.5669 (that over its radius, 0.1176, forward as it goes forward)
   · the fork turned with the front wheel (14 FAIL lines):
       FAIL: the wheels turn, in bk, turn 0, no colourway said (the first): ridden, frame 90 (in bk): a part that is not a wheel moved 0.5186 in the motorbike's own frame, and only the wheels turn
   · the wheels' corners turned and their normals left (12 FAIL lines):
       FAIL: the wheels turn, in bk, turn 0, no colourway said (the first): ridden, frame 90 (in bk): wheel_front's corners spread 0.0000 about its angle, moved 0.0000 along its axle and its normals 1.1338 off it, and it turns whole, about its axle
   · every jump counted as a roll, a world crossed included (both guards taken out; 4 FAIL lines):
       FAIL: the wheels turn, across a world's edge: ridden, frame 116 (in bn): wheel_front turned -2.2648 while the motorbike went 0.0000 (a world crossed, which is no roll) along its front, and it turns 0.0000 (that over its radius, 0.1176, forward as it goes forward)
   · a jump in the same world counted as a roll (T3BIKEJUMP taken out, the world's own guard kept; 4 FAIL lines):
       FAIL: the wheels turn, in bk, turn 0, no colourway said (the first): set off by a jump, frame 173 (in bk): wheel_front turned -2.2202 while the motorbike went 0.0000 (set off by a jump, which is no roll) along its front, and it turns 0.0000 (that over its radius, 0.1176, forward as it goes forward); set off by a jump it is still
   · only the ridden mesh rolled, the parked one left as built, so getting off jumps the wheels back (4 FAIL lines):
       FAIL: the wheels turn, in bk, turn 0, no colourway said (the first): getting off, frame 180 (in bk): wheel_front turned -2.9751 while the motorbike went 0.0000 along its front, and it turns 0.0000 (that over its radius, 0.1176, forward as it goes forward); getting on or off it is still
      NOT PLANTED: a roll counted while he gets on or off, which the engine also refuses by name (bikeMount): the motorbike does not
      move then, so such a fault turns nothing and cannot be seen; the frames getting on and off are asked all the same.
   23. IT SHUTS NOTHING (mq-v379; his confirmed goal of 2026-12-21). Asked in shutOf on a page of its own (720 by 900), in a world of
      this check's own, bs (SHUT, laid by SHUTPFX after the street's first lines; its ways out "⇣", a letter no game lays, asked
      first as sentence 21 asks its four), driven through the game's own loop one 16 ms frame at a time, the page's clock moved on
      with each and the hour held at noon; the ridden motorbike is set on a square, him on it, as a ride there would leave them, and
      the button pressed. Where it would shut something (SHUT.rolls, eight places, each with the squares it rolls over, the way it
      faces and the square he then stands on worked out by hand from the map): in front of a door with one approach; in the mouth of
      a one-wide passage, in one, and three squares into one; in one facing its door with a wall behind, where it turns its back to
      the way out; on a way out itself; in a gap two wide with a person who never moves in the other half; in front of a window, the
      one square to talk to the person at it from. Every frame of the roll,
      read off what is drawn: one motorbike, where 120 ms a square puts it, facing as it should, never sideways; him seated on it,
      its stand folded; each wheel turned by the way it went over its radius, backward, and over the whole roll its edge as far as it
      rolled, within a hundredth; nothing said. Getting off then begins by itself and takes BIKEOFFMS, the motorbike and its wheels
      still. In front of the door he then walks to the door by its one approach and through it. Where it would shut nothing
      (SHUT.open, nine places: the open, each way it faces; a corner; one half of a way out two squares wide; a person beside it in
      the open, one who wanders and one who never moves; a person who wanders in the other half of the gap) he gets off at the press, and every frame is the engine before's but for how much further back he sat
      (the base's). Nowhere within three squares: seated, nothing moved, bikeNoRoom said once. The button, Enter, Space, Escape, the
      arrows and a held direction tried every third frame of a roll of three squares and on into getting off: frame for frame as left
      alone. Stopped in its first square, by a panel, the camera, a person stepping in behind (keys held too) or another world: it
      ends on the whole square, seated (out of 3D, standing), and in the other world he walks as he would.
      Red first on the engine before the step (engine/engine.js and engine/engine3d.js as at mq-v378, in a copy outside the
      repository): 16 FAIL lines, exit 1, the first
          FAIL: it shuts nothing: in front of a door with one approach: pressed at 4,1 facing up, it ends with him at 3,1, on foot, the motorbike at 4,1 facing up; left there it shuts the door at 4,0, so they roll back to 4,2, facing up, and he gets off at 3,2
      PLANTED 2026-12-22, twenty-four faults, each alone in a cp -a copy outside the repository, all red, exit 1 (the copy's check
      asking this sentence alone, so each runs in under a minute; with none planted it is green there), each with the first FAIL
      line it printed, word for word. Two were green on their first run and the sentence was made to see them: a held key was tried
      only the way he could not go, and nobody walked on in the other world.
   · the press never asks what it would shut (16 FAIL lines):
       FAIL: it shuts nothing: in front of a door with one approach: pressed at 4,1 facing up, it ends with him at 3,1, on foot, the motorbike at 4,1 facing up; left there it shuts the door at 4,0, so they roll back to 4,2, facing up, and he gets off at 3,2
   · a way out beside it not counted (3 FAIL lines):
       FAIL: it shuts nothing: in front of a door with one approach: pressed at 4,1 facing up, it ends with him at 3,1, on foot, the motorbike at 4,1 facing up; left there it shuts the door at 4,0, so they roll back to 4,2, facing up, and he gets off at 3,2
   · only a way out counted, never the only path between two sides (10 FAIL lines):
       FAIL: it shuts nothing: in the mouth of a one-wide passage: pressed at 11,3 facing right, it ends with him at 11,2, on foot, the motorbike at 11,3 facing right; left there it shuts the way through at 12,3, so they roll back to 10,3, facing right, and he gets off at 10,2
   · anybody at all a wall, one who wanders too (1 FAIL line):
       FAIL: it shuts nothing: in a gap two wide, a person who wanders in the other half: pressed at 5,6 facing down he does not begin to get off at the press and ends at 6,4, on foot, getting off, the motorbike at 5,4 facing down after 16 ms, and there it shuts nothing, so he gets off at once, beside it, the motorbike left at 5,6, in 1200 ms
   · nobody a wall, one who never moves neither (1 FAIL line):
       FAIL: it shuts nothing: in a gap two wide, a person who never moves in the other half: pressed at 5,6 facing down, it ends with him at 5,5, on foot, the motorbike at 5,6 facing down; left there it shuts the gap at 5,6, so they roll back to 5,4, facing down, and he gets off at 6,4
   · a way out walked through on the way to somewhere else (1 FAIL line):
       FAIL: it shuts nothing: in a gap two wide, a person who never moves in the other half: pressed at 5,6 facing down, it ends with him at 5,5, on foot, the motorbike at 5,6 facing down; left there it shuts the gap at 5,6, so they roll back to 5,4, facing down, and he gets off at 6,4
   · each half of a way out two squares wide counted as one (3 FAIL lines):
       FAIL: it shuts nothing: in front of one half of a way out two squares wide: pressed at 9,1 facing up he does not begin to get off at the press and ends at 8,2, on foot, the motorbike at 9,2 facing up after 16 ms, and there it shuts nothing, so he gets off at once, beside it, the motorbike left at 9,1, in 1200 ms
   · the slide going the way it faces (t3BikeSlide not asking bikeBack) (7 FAIL lines):
       FAIL: it shuts nothing: in front of a door with one approach: frame 1 of the roll: the motorbike is drawn at 4,2.8667, and it rolls from 4,1 to 4,2, by then at 4,1.133
   · the last of the roll, in the frame getting off begins, not put on the wheels (7 FAIL lines):
       FAIL: it shuts nothing: in front of a door with one approach: frame 8 of the roll: wheel_front turned 0.0000 while the motorbike went -0.0667 along its front, and it turns -0.5672 (that over its radius, backward as it rolls back)
   · the wheels turned forward as it rolls back (7 FAIL lines):
       FAIL: it shuts nothing: in front of a door with one approach: frame 1 of the roll: wheel_front turned 1.1338 while the motorbike went -0.1333 along its front, and it turns -1.1335 (that over its radius, backward as it rolls back)
   · the motorbike turned round to ride there (8 FAIL lines):
       FAIL: it shuts nothing: in front of a door with one approach: pressed at 4,1 facing up, it ends with him at 5,2, on foot, the motorbike at 4,2 facing down; left there it shuts the door at 4,0, so they roll back to 4,2, facing up, and he gets off at 3,2
   · a press and the keys heard as it rolls (the keys' wait taken out, and bikeSwap answering while it steps) (3 FAIL lines):
       FAIL: it shuts nothing: the button, Escape and keys pressed while it rolls: 16 ms after the first press he is at 17,3, riding, stepping, the motorbike at 17,3 facing right, and left alone he is at 18,3, riding, stepping, the motorbike at 18,3 facing right; they wait until it ends
   · a key held as it rolls kept, and riding him on when it is stopped (1 FAIL line):
       FAIL: it shuts nothing: somebody stepping into the way behind, and keys pressed as it rolls to 18,3: he is at 20,3, riding, stepping, the motorbike at 20,3 facing right, drawn at 19.1333,3, and it ends there, on the whole square, him seated on it
   · no limit of three (nine squares) (2 FAIL lines):
       FAIL: it shuts nothing: nowhere within three squares to roll to: he is at 23,3, riding, stepping, the motorbike at 23,3 facing right, and he stays seated at 24,3, nothing moved
   · nowhere to roll to, and he gets off there anyway (2 FAIL lines):
       FAIL: it shuts nothing: nowhere within three squares to roll to: he is at 23,3, on foot, getting off, the motorbike at 24,3 facing right, and he stays seated at 24,3, nothing moved
   · no roll, he and the motorbike set there at once (13 FAIL lines):
       FAIL: it shuts nothing: in front of a door with one approach: getting off began 16 ms after the press, and 1 square(s) at a ridden step's 120 ms take 128 of its 16 ms frames
   · a panel opened not stopping it (2 FAIL lines):
       FAIL: it shuts nothing: a panel opened as it rolls to 18,3: he is at 16,3, riding, stepping, the motorbike at 16,3 facing right, drawn at 16.8667,3, and it ends there, on the whole square, him seated on it
   · stopped on the first square a motorbike may be parked on, shutting something or not (4 FAIL lines):
       FAIL: it shuts nothing: nowhere within three squares to roll to: he is at 23,3, riding, stepping, the motorbike at 23,3 facing right, and he stays seated at 24,3, nothing moved
   · straight behind only, no other way back tried (1 FAIL line):
       FAIL: it shuts nothing: in a one-wide passage, facing its door, a wall behind: pressed at 19,3 facing up, it ends with him at 19,3, riding, the motorbike at 19,3 facing up; left there it shuts the passage and the door at 19,2, so they roll back to 16,3, facing right, and he gets off at 16,2
   · every open square counted as shut (16 FAIL lines):
       FAIL: it shuts nothing: in front of a door with one approach: pressed at 4,1 facing up, it ends with him at 3,2, on foot, the motorbike at 3,1 facing right; left there it shuts the door at 4,0, so they roll back to 4,2, facing up, and he gets off at 3,2
   · somebody in the way behind not asked, step by step (2 FAIL lines):
       FAIL: it shuts nothing: somebody stepping into the way behind, and keys pressed as it rolls to 18,3: he is at 16,3, riding, stepping, the motorbike at 16,3 facing right, drawn at 16.8667,3, and it ends there, on the whole square, him seated on it
   · a roll back ended by another world never forgotten (1 FAIL line):
       FAIL: it shuts nothing: the world changed under him as it rolls, and then the right key: he is in bk 5 5, and he walks a square, to bk 6,5
   · a person at a window, met from that one square, not counted (1 FAIL line; this one and the next with the whole check asked):
       FAIL: it shuts nothing: in front of a window, the only place to talk to the person at it: pressed at 7,1 facing up, it ends with him at 6,1, on foot, the motorbike at 7,1 facing up; left there it shuts the window at 7,0, so they roll back to 7,2, facing up, and he gets off at 6,2
   · any person who never moves counted, one with other free squares beside them too (2 FAIL lines, the second the
     wheels left turned by the first's roll):
       FAIL: it shuts nothing: in the open, a person who never moves beside it: pressed at 6,3 facing down he does not begin to get off at the press and ends at 7,2, on foot, the motorbike at 6,2 facing down after 16 ms, and there it shuts nothing, so he gets off at once, beside it, the motorbike left at 6,3, in 1200 ms
      NOT ASKED HERE: how long the search takes (in a world of 230 by 77, 0.05 ms in the open and about 4 where it is cut in two halves,
      timed by hand); leaving the 3D camera, which gets him off where he stands with no roll back, as before; getting off on a tram
      stop, which is no way out here.
   24. SEEN THROUGH WHAT HIDES HIM (mq-v387). When a building or a roof between him and the camera goes see-through, the motorbike he
      rides shows as strongly as he does. Asked in throughOf on a page of its own (720 by 900, a device scale of 2): the test street with
      a canopy six deep in the middle of bk (THROUGH, laid by ROOFPFX), its building where it always is. The camera follows him, so
      the two of them fall on the same pixels wherever he is, in the same light: the motorbike's pixels and his are found in the open, and
      SHOWS or more of each keeps its colour behind the building, under the back of the canopy, and, for a control, on another square in the
      open; at turns 0 and 1, ridden at noon and at 23:00, halfway through getting on and halfway through getting off; and so does its
      screen, where it lies over the two of them. Something is see-through at the first two spots and nothing at the
      control. Parked, him on foot beside it, no more than half of it keeps its colour there, and every frame is the engine before's (the
      base's), with a dog, a cat, a pigeon or a butterfly nearer the camera than him too: asked with a plain figure of set sizes in his
      place on both engines, since a change of his body is not one of the motorbike's, and with him as he is wherever both engines make
      him the same to the last point (2026-12-24, when his head was drawn anew: until then as he is alone, 12 FAIL lines). In the open, somebody drawn as a card, somebody
      as a body who stood there before he got on, a dog, a cat, a pigeon, a butterfly and a parrot, each nearer the camera over some of
      it, stand in front of it, and so does the thought bubble over each of those animals; and drawing the two of them again changes no
      pixel of the street round them (a pane of it is laid on the street once). A world with no body for him is said, not asked.
      Red first on the engine before (as first written, 8 FAIL lines, exit 1), the first
          FAIL: seen through what hides him: turn 0, ridden, behind the building: 0% of the motorbike keeps the colour it has in the open, and 100% of him: it shows as strongly as he does (95% or more)
      The animals' bubbles, the birds, the night, getting off and the screen were added in review the same day: red on the first version
      of the fix (10 FAIL lines, exit 1), the first
          FAIL: seen through what hides him: the bubble over a dog by its side nearer the camera than the motorbike he rides: it is drawn over 98% of what they cover of it, and they stand in front of it
      PLANTED 2026-12-24, eighteen faults, each alone in engine/engine3d.js of a copy outside the repository, the copy's check asking this
      sentence alone, all red, exit 1, each with the first FAIL line it printed, word for word:
   · the motorbike not drawn again (the pass over the street without it) (34 FAIL lines):
       FAIL: seen through what hides him: turn 0, ridden: in the open 0 pixels of its screen are seen over him and it, and the screen in front of him is drawn with him
   · a parked one drawn again too (14 FAIL lines):
       FAIL: seen through what hides him: turn 0, parked, him on foot beside it, behind the building: 96% of the motorbike keeps the colour it has in the open, and with nobody on it what stands in front of it tints it
   · it leaves no mark (nearer people not drawn over it) (15 FAIL lines):
       FAIL: seen through what hides him: turn 0, ridden: in the open 14 pixels of its screen are seen over him and it, and the screen in front of him is drawn with him
   · only from the moment he rides, not as he steps on or off (14 FAIL lines):
       FAIL: seen through what hides him: turn 0, halfway through getting on, behind the building: 0% of the motorbike keeps the colour it has in the open, and 100% of him: it shows as strongly as he does (95% or more)
   · the parked mesh asked, not the one under him (20 FAIL lines):
       FAIL: seen through what hides him: turn 0, ridden: in the open 0 pixels of its screen are seen over him and it, and the screen in front of him is drawn with him
   · a dog nearer the camera not drawn over it (3 FAIL lines):
       FAIL: seen through what hides him: a dog nearer the camera than the motorbike he rides: it is drawn over 100% of what they cover of it, and they stand in front of it
   · it is drawn in no set order (6 FAIL lines):
       FAIL: seen through what hides him: somebody drawn as a body nearer the camera than the motorbike he rides: it is drawn over 83% of what they cover of it, and they stand in front of it
   · left on the layer after he is off (16 FAIL lines):
       FAIL: seen through what hides him: turn 0, parked, him on foot beside it, behind the building: 96% of the motorbike keeps the colour it has in the open, and with nobody on it what stands in front of it tints it
   · its panes drawn anywhere, not only over him and it (1 FAIL line):
       FAIL: seen through what hides him: turn 1, ridden: in the open, drawing the two of them again changes 10 pixels of the street round them, and it changes none: a pane is laid on the street once
   · shown through while he gets on, not while he gets off (6 FAIL lines):
       FAIL: seen through what hides him: turn 0, halfway through getting off, behind the building: 0% of the motorbike keeps the colour it has in the open, and 100% of him: it shows as strongly as he does (95% or more)
   · its panes not drawn again (2 FAIL lines):
       FAIL: seen through what hides him: turn 0, ridden: in the open 0 pixels of its screen are seen over him and it, and the screen in front of him is drawn with him
   · by day only (7 FAIL lines):
       FAIL: seen through what hides him: turn 0, ridden, at night: in the open 0 pixels of its screen are seen over him and it, and the screen in front of him is drawn with him
   · a cat nearer the camera not drawn over it (2 FAIL lines):
       FAIL: seen through what hides him: the bubble over a cat nearer the camera than the motorbike he rides: it is drawn over 100% of what they cover of it, and they stand in front of it
   · the bubble over a nearer dog or cat not drawn over it (4 FAIL lines):
       FAIL: seen through what hides him: the bubble over a dog by its side nearer the camera than the motorbike he rides: it is drawn over 98% of what they cover of it, and they stand in front of it
   · the bubble over a nearer bird not drawn over it (6 FAIL lines):
       FAIL: seen through what hides him: the bubble over a pigeon nearer the camera than the motorbike he rides: it is drawn over 100% of what they cover of it, and they stand in front of it
   · a nearer pigeon or butterfly not drawn over it (4 FAIL lines):
       FAIL: seen through what hides him: the bubble over a pigeon nearer the camera than the motorbike he rides: it is drawn over 100% of what they cover of it, and they stand in front of it
   · a nearer parrot not drawn over it (2 FAIL lines):
       FAIL: seen through what hides him: the bubble over a parrot nearer the camera than the motorbike he rides: it is drawn over 100% of what they cover of it, and they stand in front of it
   · the nearer animals drawn again over him on foot too (4 FAIL lines):
       FAIL: seen through what hides him: him on foot beside it, a beagle nearer the camera: the frame differs from origin/main's engine, and off the motorbike nothing changes
      With the plain figure in his place (2026-12-24), planted again on an engine whose head is not the base's: the nearer animals drawn
      again over him on foot too 4 FAIL lines and left on the layer after he is off 16, as many as before; a parked one drawn again
      too 14; and, on two engines that make him the same, his hair left out of what is shown through 12, with him as he is.
      An animal farther from the camera handed on as well leaves it green, and is harmless: each still hides by its own depth.
   25. THE RIDING POSE (mq-v390, confirmed 2026-12-24; its angles are sentence 17's). His lower back tips forward, his back bends at the
      waist, and his clothes bend with it. Asked in poseOf and poseMove on pages of their own (720 by 900), of the body itself: every
      corner of what he wears against the triangles of the motorbike's own mesh, part by part (poseKit).
      Seated, at seven heights from the shortest to the tallest, no part of him is in the cover behind the seat, its stripe, the
      bodywork in front of him or the grips (his hands and arms, which hold them, and his seat on the saddle, are not asked), and he
      goes no further into a mirror, nor past the back of the handlebar, than on the engine before, where a tall rider's chest already
      touched them; and his hands go no deeper into the grips and the bar they hold than there (HELD). The widest body at the tallest
      goes at most 0.005 into the cover.
      On foot, standing and in the middle of a step, five bodies (jacket, apron, collar and tie, patterns) are corner by corner what the
      engine before makes of them, his hands apart (test/lib/rider.js asks those) and but for what hangs from a joint this engine makes anew on purpose and that one never learned to (anewSince), before he rides; and once he is off again they are the same still, he wears the very pieces he was
      made with, and the graphics card holds as many geometries as before. His clothes changed while he rides, he sits as he would have
      sat down in them, clear of the same parts, and off again he is as he is in them on foot.
      Getting on and off at three heights, frame by frame: nothing jumps as he settles on the seat nor as he sets off from it (STILL);
      no frame between moves him more than MORE further than on the engine before; the end on foot is that engine's within SAME, his
      first and last step being his walk's, not the pose's; and he goes no deeper into the cover behind the seat on the way than there.
      A world with no body for him is said, not asked.
      Red first on the engine before (16 FAIL lines, exit 1), the first
          FAIL: the riding pose: at height 0.9 ridden, his shirt goes 0.0029 into the cover behind the seat, and he is clear of it
      PLANTED 2026-12-24, thirteen faults, each alone in engine/engine3d.js of a copy outside the repository, the copy's check asking this
      sentence alone, all red, exit 1, each with the first FAIL line it printed, word for word. Two (a deep body no further forward, the
      pieces he was made with not let go) were green on their first run, and the sentence was made to see them (the widest body, and
      the first clothes drawn on foot before he rides in them):
   · his hips tipped and his head up, and his clothes as stiff as before (20 FAIL lines):
       FAIL: the riding pose: at height 1 ridden, his shirt goes 0.0098 into the cover behind the seat, and he is clear of it
   · his clothes left bent once he is off (12 FAIL lines):
       FAIL: the riding pose: at height 0.75, ridden and off again, his spine shirt is not as it was before he rode, and on foot he is as he was made
   · his hips left tipped once he is off (6 FAIL lines):
       FAIL: the riding pose: at height 0.75, ridden and off again, his head skin is not as it was before he rode, and on foot he is as he was made
   · his clothes straightened, and the cut pieces kept in place of the ones he was made with (12 FAIL lines):
       FAIL: the riding pose: at height 0.75, ridden and off again, his spine shirt is not as it was before he rode, and on foot he is as he was made
   · his clothes bent whole from the first frame he nears the seat, not by the share he is seated (6 FAIL lines):
       FAIL: the riding pose: at height 0.75 getting on, frame 63 of 84 moves the outline of his trunk 0.0227, and 0.0030 on origin/main's engine: nothing jumps on the way (within 0.006 of it)
   · his hips tipped only once he is seated (9 FAIL lines):
       FAIL: the riding pose: at height 0.75, the frame he is seated in moves a joint of his 0.0102 and the outline of his trunk 0.0127, and nothing jumps there (each within 0.002)
   · a tall chest not drawn in at the front (SITPOSE.tuck held at 0) (14 FAIL lines):
       FAIL: the riding pose: at height 1.2 ridden, his shirt goes 0.0003 into a grip, and he is clear of it
   · a deep body no further forward on the seat (SITPOSE.fore held at 0) (1 FAIL line):
       FAIL: the riding pose: the widest body at height 1.25 ridden, its trousers goes 0.0109 into the cover behind the seat, and it sits far enough forward to go in 0.005 at most
   · only the first body bent, not one made again while he rides (20 FAIL lines):
       FAIL: the riding pose: at height 1 ridden, his shirt goes 0.0098 into the cover behind the seat, and he is clear of it
   · the bent pieces not let go once he is off (6 FAIL lines):
       FAIL: the riding pose: at height 0.75, the graphics card holds 80 geometries before he rides and 81 once he is off, and riding leaves nothing there
   · the pieces he was made with not let go while the bent ones are worn (1 FAIL line):
       FAIL: the riding pose: his clothes changed while he rides, the graphics card holds 85 geometries once he is off, and 82 before, and riding leaves nothing there
   · a tall chest drawn in half as far (SITPOSE.tuck held at 0.05) (8 FAIL lines, the last two the handlebar's):
       FAIL: the riding pose: at height 1.25 ridden, his shirt goes 0.0014 into a grip, and he is clear of it
       FAIL: the riding pose: at height 1.2 ridden, his shirt reaches 0.0085 past the back of the handlebar, and 0.0059 on origin/main's engine: no further than there
   · his hands held 0.006 under the grips once he is seated (12 FAIL lines, the last six the hands'):
       FAIL: the riding pose: at height 0.75, the frame he is seated in moves a joint of his 0.0060 and the outline of his trunk 0.0000, and nothing jumps there (each within 0.002)
       FAIL: the riding pose: at height 0.85 ridden, his hand goes 0.0075 into a grip, and 0.0064 on origin/main's engine: no further than there (within 0.001)
   NOT COVERED: the widest build, whose front goes into the bodywork ahead of him, as before, and at the middle height the side of its
   shirt a little further into the grips, under its hands (0.0090 of a square, 0.0057 before; its hands as before, 0.0061 and 0.0060); an apron or a jacket on the tallest
   rider, a corner of which touches the grips; the folded motorbike's colour at night, asked only through t3BikeFolded copying the parked one's;
   the flat cameras (1b, at the end of the ride); the motorbike in the way (step 4); its lights and a shadow under
   it (step 15, the 3D finish); its steering (the front wheel turned about the fork's line), not built. GAMEV and CACHE (sentence 10) are held by test/bump.js, not here:
   the skeleton moved them to mq-v362 and the builder left them there. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const { unlearned, partsPage, setAside, asideFaults, asideSaid } = require('./unread.js');   /* what a person is made of that the base's engine never learned */
const { STREET, PREFIX, packOwnOut } = require('./bike-boot.js');   /* the test street and the boot's first lines that stand it, never copied */

/* ── WHERE IT STANDS ON THE STREET, written here by hand ── */
/* the hero's spots, one in each street world, each beside where a motorbike is parked below (the camera's default stop, south
   of him, so the motorbike is in the frame): every page is asked at these same two spots, parked or not */
const SPOT = { bk: [9, 6], bm: [7, 4] };
/* the way the front faces at each turn, map x and map y, by hand (engine/engine.js, "THE MOTORBIKE PARKED IN A WORLD": 0 faces
   +y, down the rows; 1 -x; 2 -y; 3 +x); in 3D map x is x and map y is z */
const FACE = [[0, 1], [-1, 0], [0, -1], [1, 0]];
/* the joints whose pieces this engine makes otherwise than the base, on purpose (sentence 25): what a person is made of that the base never learned (LEARNED, test/lib/unread.js),
   and where his neck starts (NECKSTART), each asked of the base's own text; every other joint's are held corner by corner to the base. It ends by itself once the base has the
   name, and a world that takes several steps at once is still held on all the rest. His hands and the end of the forearm inside them sentence 25 sets apart itself. The head
   and the neck: test/lib/heads.js holds them */
const anewSince = (old, now) => { const J = unlearned(old, now).flatMap(r => r.joints || []); return now.includes('NECKSTART') && !old.includes('NECKSTART') ? J.concat('neck', 'head') : J; };
/* seated (sentence 13): the heights asked, the body's least, its middle and its most (the body's "height" choice), and how far his hips may sit
   above the seat (his pelvis, and a little more) and from where he sits across the ground, in squares: SEATBACK, a number for each of
   those heights, how far behind the middle of the seat that is, so his arms are not folded up (confirmed 2026-12-24) */
const SEATH = [0.75, 1, 1.25], SEATUP = 0.08, SEATOFF = 0.005, SEATBACK = [0.035, 0.055, 0.068];
/* his feet on the footpegs (sentence 18, ride step 18), in squares: how far his ankle may stand from over its peg across the ground,
   how far the sole of his shoe may be from the peg's top, and the peg's top over its middle (its rubber's radius, about 0.009) */
const FOOTOFF = 0.02, FOOTUP = 0.01, PEGR = 0.009;
/* standing again once he is off: how far a sole may be from the street, and how straight a knee stands (180 is straight) */
const STANDSOLE = 0.003, STANDKNEE = 175;
/* the knee at the middle height (1), in degrees, 180 being straight: the pose confirmed on 2026-12-20, and how far from it it may be */
const KNEEMID = [60, 10];
/* the side stand folded up while he rides (sentence 19): how far its lowest point clears the floor, in squares */
const STANDCLEAR = 0.05;
/* his hands on the grips (sentence 17, ride step 18): how far the skin of a hand may be from the rubber of its grip, or in it, in
   squares, where it is nearest (a hand's width is about 0.06) */
const HANDOFF = 0.003;
/* how he holds himself (sentence 17; the riding pose confirmed on 2026-12-24), in degrees, a number for each of SEATH's heights and,
   last, how far from it he may be: how far he leans his upper body forward from upright (LEAN), the bend at each elbow between his
   upper arm and his forearm (ELBOW, 180 straight), how far his hips are tipped forward (TILT), and how far down his head looks
   (LOOK). Off it his back, his hips and his head are straight (within UPRIGHT degrees) and each arm hangs, his wrist within HANG
   degrees of straight under his shoulder (at rest an arm hangs a little out and its elbow a little bent: about 7) */
const LEAN = [22, 13, 11, 1], ELBOW = [135, 120, 110, 1], TILT = [13, 10, 9, 0.5], LOOK = [4, 4, 4, 0.5], UPRIGHT = 0.5, HANG = 15;
/* getting on and off as a movement (sentence 20, ride step 19): about how long each takes, in ms, and how far the engine's named
   numbers (BIKEONMS, BIKEOFFMS) may be from it; and how near the middle of the motorbike, across it, an ankle passes when its leg
   goes over the back */
const MOUNTMS = { on: [1300, 100], off: [1200, 100] }, OVERBACK = 0.04;
/* the wheels turning (sentence 22): how far, in radians, a wheel's turn in one frame may be from the way the motorbike went that
   frame over the wheel's radius (and how far its corners may spread about one angle); and how far, as a share of the way ridden,
   its edge's travel over the whole ride may be from it */
const WHEELEPS = 0.005, WHEELTOTAL = 0.01;
/* across a world's edge (sentence 21): the test street with three edge spots in bk's east wall ("⇝" twice, unmarked, and "⇛",
   marked ride) and a third world of this check's own, bn, 12 by 7, joined to bk by its own "⇛" in its west wall, marked ride; in bn
   a door "E" on its east edge, "⇜" on its west edge marked ride:"yes" (no true), and "⇞" in its north wall marked ride whose landing
   is bm's door; bk's door "E" marked ride as well (a door, no edge spot). The motorbike parked at bk (17,5), facing right. Laid by
   the boot's first lines after the street's (EDGEPFX), on this sentence's pages alone, so every other sentence's street is as it was */
const EDGE = (() => {
  const bk = STREET.bk.map((r, y) => y === 2 || y === 3 ? r.slice(0, 19) + '⇝' : y === 5 ? r.slice(0, 19) + '⇛' : r);
  const bn = [
    '###⇞########',
    '#..........#',
    '#..........#',
    '⇛..........#',
    '#..........E',
    '⇜..........#',
    '############',
  ];
  return { bk, bn,
    doors: { bk: { '⇛': { to: 'bn', x: 1, y: 3, dir: 'right', ride: true }, '⇝': { to: 'bn', x: 1, y: 5, dir: 'right' }, E: Object.assign({}, STREET.doors.bk.E, { ride: true }) },
      bn: { '⇛': { to: 'bk', x: 18, y: 5, dir: 'left', ride: true }, E: { to: 'bm', x: 3, y: 3, dir: 'down' }, '⇜': { to: 'bk', x: 5, y: 5, dir: 'down', ride: 'yes' }, '⇞': { to: 'bm', x: 6, y: 0, dir: 'down', ride: true } } },
    park: { world: 'bk', x: 17, y: 5, turn: 3 } };
})();
const EDGEPFX = ';(function(E){WORLD_DEFS.bk=E.bk.slice();WORLD_DEFS.bn=E.bn.slice();Object.keys(E.doors.bk).forEach(function(k){PORTALS.bk[k]=E.doors.bk[k];});PORTALS.bn=E.doors.bn;})(' + JSON.stringify(EDGE) + ');\n';
/* the refusals the boot must say, one warning each, written here by hand */
const EDGEWARN = [
  'edge: bk\'s way out "E" is a door, not a spot on the world\'s edge; only an edge spot is ridden through, so take ride off',
  'ride: bn\'s way out "⇜" says ride: "yes", not true; say ride:true to ride through it, or take ride off',
  'land: bn\'s way out "⇞" lands where bm (6,0) is a door, "E"; land it where a motorbike may park, or take ride off',
];
/* it shuts nothing (sentence 23): a world of this check's own, bs, 32 by 10, laid by the boot's first lines after the street's
   (SHUTPFX) on this sentence's pages alone; "⇣" its ways out, every one to bk (5,5): one square in the north wall at (4,0), its only
   approach (4,1); one laid over two squares, (9,0) and (10,0), an approach each; one in a one-wide passage's north wall, (19,2); one
   in the wall between two halls, (10,6), met from both sides. The halls are joined by one square at (12,3); by the one-wide passage
   along row 3 from x 18 to 27; and by a gap two squares wide, (5,6) and (6,6). The motorbike parked in the open at (6,3), turn 0 */
const SHUT = {
  rows: [
    '####⇣####⇣⇣#####################',
    '#...........#.....##########...#',
    '#...........#.....#⇣########...#',
    '#..............................#',
    '#...........#.....##########...#',
    '#...........#.....##########...#',
    '#####..###⇣#####################',
    '#...........####################',
    '#...........####################',
    '################################',
  ],
  doors: { '⇣': { to: 'bk', x: 5, y: 5, dir: 'down' } },
  park: { world: 'bs', x: 6, y: 3, turn: 0 },
  /* where he presses to get off and the motorbike would shut something: his square, the way it faces, and, by hand from the map above,
     the squares it rolls over to the nearest where it shuts nothing, the way it faces as it goes, and the square he then stands on */
  rolls: {
    'in front of a door with one approach': { at: [4, 1], face: 'up', over: [[4, 2]], faces: 'up', off: [3, 2], thing: 'the door at 4,0' },
    'in the mouth of a one-wide passage': { at: [11, 3], face: 'right', over: [[10, 3]], faces: 'right', off: [10, 2], thing: 'the way through at 12,3' },
    'in a one-wide passage': { at: [12, 3], face: 'right', over: [[11, 3], [10, 3]], faces: 'right', off: [10, 2], thing: 'the way through at 12,3' },
    'three squares into a one-wide passage': { at: [19, 3], face: 'right', over: [[18, 3], [17, 3], [16, 3]], faces: 'right', off: [16, 2], thing: 'the passage and the door at 19,2' },
    'in a one-wide passage, facing its door, a wall behind': { at: [19, 3], face: 'up', over: [[18, 3], [17, 3], [16, 3]], faces: 'right', off: [16, 2], thing: 'the passage and the door at 19,2' },
    'on a way out itself': { at: [4, 0], face: 'up', over: [[4, 1], [4, 2]], faces: 'up', off: [3, 2], thing: 'the door at 4,0' },
    'in a gap two wide, a person who never moves in the other half': { at: [5, 6], face: 'down', over: [[5, 5], [5, 4]], faces: 'down', off: [6, 4], still: [6, 6], thing: 'the gap at 5,6' },
    'in front of a window, the only place to talk to the person at it': { at: [7, 1], face: 'up', over: [[7, 2]], faces: 'up', off: [6, 2], still: [7, 0], thing: 'the window at 7,0' },
  },
  /* where it would shut nothing: as on the engine before, frame for frame */
  open: {
    'in the open, facing down': { at: [6, 3], face: 'down' }, 'in the open, facing left': { at: [6, 3], face: 'left' }, 'in the open, facing up': { at: [6, 3], face: 'up' }, 'in the open, facing right': { at: [6, 3], face: 'right' },
    'in a corner': { at: [1, 1], face: 'left' }, 'in front of one half of a way out two squares wide': { at: [9, 1], face: 'up' },
    'in the open, a person beside it': { at: [6, 3], face: 'down', walker: [7, 3] }, 'in the open, a person who never moves beside it': { at: [6, 3], face: 'down', still: [7, 3] }, 'in a gap two wide, a person who wanders in the other half': { at: [5, 6], face: 'down', walker: [6, 6] },
  },
  nowhere: { at: [24, 3], face: 'right' },
};
const SHUTPFX = ';(function(E){WORLD_DEFS.bs=E.rows.slice();PORTALS.bs=E.doors;})(' + JSON.stringify(SHUT) + ');\n';
/* seen through what hides him (sentence 24): the test street with a canopy six deep in the middle of bk in place of its arcade, laid by
   ROOFPFX after the street's first lines, its building where it always is. Where he rides, the camera to the south: `building` the
   square behind that building, `roof` under the back of the canopy, whose roof comes between him and the camera, `street` a square
   in the open with nothing over it; `open` the square each is held to. SHOWS: the share of its own pixels that keep their colour */
const THROUGH = { park: { world: 'bk', x: 5, y: 5, turn: 0 }, open: ['bk', 5, 5], turns: [0, 1], spots: { building: ['bk', 15, 5], roof: ['bk', 10, 2], street: ['bk', 5, 3] } };
const ROOFPFX = 'STRUCTURES.bk=[{shape:"canopy",x:10,y:5,turn:0,set:{depth:6}}];\n', SHOWS = 0.95;
/* the riding pose clear of the motorbike, and nothing of it left behind (sentence 25): the heights asked; the parts his body stays
   out of (`tags`) and those it goes no further into than on the engine before (`than`: a tall rider's chest already touched the
   mirrors there, and the bar: how far past its back is asked by itself, `past`); those his hands hold (`hold`); the looks a body on foot is held to the engine before's in, each made anew at a height (a jacket, the apron, the
   formal collar and tie over a pattern, a pattern that covers his shirt); a wide body at
   the tallest, whose chest is the deepest, and how far into the cover behind the seat it may go (0.0033 measured, 0.0324 before); the
   clothes he changes from and to while he rides. And, in
   squares: STILL, how far a frame of 16 ms may move him as he settles on the seat and as he sets off from it; MORE, how much
   further than on the engine before any one frame of getting on or off may move a joint of his or the outline of his trunk; SAME,
   how near two measures are that are called the same; HELD, how much deeper than on the engine before a hand may be in what it holds
   (a thirtieth of a hand: his forearm comes to the grip at a turn of its own, and the hand turns with it) */
const RIDEPOSE = { heights: [0.75, 0.85, 0.9, 1, 1.1, 1.2, 1.25], tags: ['tail', 'stripe behind', 'fairing', 'fairing_top', 'stripe in front', 'grip'], than: ['mirror_l', 'mirror_r'], hold: ['grip', 'handlebar'],
  looks: [[0.75, {}], [1, { wear: ['jacket'] }], [1.25, { outfit: 'apron' }], [1, { outfit: 'formal', pattern: 'dots' }], [1.25, { pattern: 'stripes' }]],
  wide: [1.25, { body: { width: 1.35 } }, 0.005], swap: [1.25, { outfit: 'apron', shirt: '#4F8F6B' }, { outfit: 'formal', shirt: '#B0413E', pattern: 'dots' }] };
const STILL = 0.002, MORE = { joint: 0.012, trunk: 0.006 }, SAME = 0.0005, HELD = 0.001;
/* the declarations, each on a page of its own: every turn, every colourway and none named, in both street worlds. `way` the
   colourway the page should build (the first when the declaration names none) is worked out from engine/shapes.js below */
const PARKS = names => [
  { name: 'in bk, turn 0, no colourway said (the first)', d: { world: 'bk', x: 10, y: 6, turn: 0 }, way: names[0], full: true },
  { name: 'in bk, turn 1, in ' + names[0], d: { world: 'bk', x: 10, y: 6, turn: 1, way: names[0] }, way: names[0] },
  { name: 'in bk, turn 2, in ' + names[1], d: { world: 'bk', x: 10, y: 6, turn: 2, way: names[1] }, way: names[1] },
  { name: 'in bk, turn 3, in ' + names[2], d: { world: 'bk', x: 10, y: 6, turn: 3, way: names[2] }, way: names[2] },
  { name: 'in bm, turn 2, in ' + names[3], d: { world: 'bm', x: 8, y: 4, turn: 2, way: names[3] }, way: names[3], full: true },
];

/* ── in a page: the helpers every evaluate below calls, stood by init script as window.__B3 ── */
function B3() {
  const H = {};
  /* the clock held at an hour of a fixed day (t3Light reads new Date()), performance.now held, while fn runs */
  /* how far the skin of body B's hand s is from the rubber of its grip on the motorbike mesh m, where it is nearest, in squares, below 0 in it: every
     triangle of the hand asked at points spread over it, within 0.03 either way along the line from grip to grip, against the grip's thickness as it is drawn */
  let rubber = 0; H.grasp = (B, m, s) => { const lib = SHAPES.motorbike, pt = k => m.localToWorld(new THREE.Vector3(...lib.points['grip_' + k])), g = pt(s), ax = pt(s === 'l' ? 'r' : 'l').sub(g).normalize(), J = B.userData.joints['wrist_' + s], v = new THREE.Vector3(); let near = Infinity;
    if (!rubber) { const p = t3BakeParts(lib({}).filter(q => q.part === 'grip'), h => h).pos; let lo = Infinity, hi = -Infinity; for (let i = 1; i < p.length; i += 3) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); } rubber = (hi - lo) / 2; }
    J.children.forEach(o => { if (!o.isMesh || !o.visible || o.userData.wears !== 'skin') return; const P = o.geometry.attributes.position, I = o.geometry.index, V = []; for (let i = 0; i < P.count; i++) V.push(new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).sub(g)); const n = I ? I.count : P.count, at = i => V[I ? I.getX(i) : i];
      for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2); for (let j = 0; j <= 4; j++) for (let k = 0; k <= 4 - j; k++) { v.set(0, 0, 0).addScaledVector(a, j / 4).addScaledVector(b, k / 4).addScaledVector(c, 1 - (j + k) / 4); const l = v.dot(ax); if (Math.abs(l) <= 0.03) near = Math.min(near, Math.sqrt(Math.max(0, v.lengthSq() - l * l))); } } });
    return near - rubber; };
  H.hold = (hour, fn) => { const D0 = Date, pn = performance.now, T0 = new D0(2026, 0, 15, hour, 0, 0, 0).getTime();
    Date = class extends D0 { constructor(...a) { super(...(a.length ? a : [T0])); } static now() { return T0; } };
    performance.now = () => 5000;
    try { return fn(); } finally { Date = D0; performance.now = pn; } };
  H.prep = () => { enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
    const rd = document.getElementById('reader'); if (rd) rd.hidden = true; };
  H.stand = (id, x, y) => { world = id; px = fx = x; py = fy = y; moving = false; held = null; };
  /* getting on or off is a movement since ride step 19 (sentence 20): the one begun is run to its end, as the game's loop runs it
     frame by frame, for the sentences that ask only where it leaves him; nothing, on an engine with no movement */
  H.finish = () => { let n = 0; while (typeof bikeMount === 'function' && bikeMount() && n++ < 400) bikeMount(16); };
  /* everything that says it is the motorbike (a `bike` key in its tag), and everything under it */
  H.tagged = root => { const out = []; if (root) root.traverse(o => { if (o.userData && Object.prototype.hasOwnProperty.call(o.userData, 'bike')) out.push(o); }); return out; };
  H.under = root => { const s = new Set(); H.tagged(root).forEach(b => b.traverse(o => s.add(o))); return s; };
  H.tris = o => { const g = o.geometry; if (!g || !g.attributes || !g.attributes.position) return 0; return (g.index ? g.index.count : g.attributes.position.count) / 3; };
  H.sig = o => { const u = o.userData || {}; return o.type + ' ' + JSON.stringify(Object.keys(u).filter(k => !/^(solid3|glass3|stub3)$/.test(k)).sort().map(k => [k, u[k] && typeof u[k] === 'object' ? 'obj' : u[k]])) + ' ' + H.tris(o) + ' ' + o.children.length; };
  H.hash = a => { let h = 0x811c9dc5; for (let i = 0; i < a.length; i++) { h ^= a[i]; h = Math.imul(h, 16777619) >>> 0; } return h.toString(16) + ':' + a.length; };
  H.colours = a => { const s = new Set(); for (let i = 0; i < a.length && s.size < 9; i += 4 * 97) s.add(a[i] + ',' + a[i + 1] + ',' + a[i + 2]); return s.size; };
  H.read3 = () => { const c3 = T3.renderer.domElement, c = document.createElement('canvas'); c.width = c3.width; c.height = c3.height; if (!c.width) return null;
    const g = c.getContext('2d'); g.drawImage(c3, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
  /* the world built in the 3D camera with him at (x,y), the camera at stop `yaw`, the clock at `hour` */
  H.build3 = (id, x, y, yaw, hour) => H.hold(hour, () => { H.stand(id, x, y); DICE.reseed(12345); camSet('3d'); T3.yaw = yaw; T3.turn = null; return !!draw3d() && !T3.fail; });
  /* a 3D frame read back, the motorbike hidden for it when `hide`, and the draw calls it made */
  /* `out`: what else is hidden for it, asked once the world is built (the tiles set aside, sentence 1) */
  H.shot3 = (id, x, y, yaw, hour, hide, out) => H.hold(hour, () => { if (!H.build3(id, x, y, yaw, hour)) return null;
    const B = (hide ? H.tagged(T3.group) : []).concat(out ? out() : []); B.forEach(b => { b.visible = false; });
    try { T3.renderer.render(T3.scene, T3.cam); const calls = T3.renderer.info.render.calls, px = H.read3(); return px ? { px, calls } : null; }
    finally { B.forEach(b => { b.visible = true; }); } });
  H.without = (list, fn) => { const was = list.map(o => o.visible); list.forEach(o => { o.visible = false; }); try { return fn(); } finally { list.forEach((o, i) => { o.visible = was[i]; }); } };
  /* HIS OWN BODY, for the frames of two engines held to each other: a change of his body is not one of the motorbike's, nor of the street's (sentences 1 and 27) */
  H.him = () => { const L = []; if (T3.body) T3.body.traverse(o => { if (o.isMesh && !(o.userData && o.userData.shadow)) L.push(o); }); return L; };
  H.bared = draw => H.without(H.him().filter(o => /^(wrist|elbow)_[lr]$/.test(o.parent.name)), draw);   /* the frame as it is but for his hands and forearms */
  /* A PLAIN FIGURE IN HIS PLACE, the same on this engine and on the base's: two boxes and a ball of set sizes, about as big as he is with his feet a step apart, hung where his body's own parts hang, painted, lit, layered and
     marked on the screen as his maker paints, lights and marks his shirt, and drawn before the animals as he is (his paint is older than theirs, and the library draws the older first; with
     newer paint and no order of its own an animal drawn again over him passed unseen); every part of his own is hidden, his ground shadow too, for one of a set size */
  H.plain = draw => { draw(); const B = T3.body, own = []; if (!B) return null; B.traverse(o => { if (o.isMesh || o.isSprite) own.push([o, o.visible]); });
    const cut = own.map(q => q[0]).find(o => o.userData.wears === 'shirt'), floor = own.map(q => q[0]).find(o => o.userData.shadow); if (!cut || !floor) return null;
    const put1 = (of, geo, y, flat) => { const m = new THREE.Mesh(geo, of.material.clone()); if (!flat && m.material.map) { m.material.map = null; m.material.needsUpdate = true; } m.position.set(0, y, 0); if (flat) m.rotation.copy(of.rotation); m.userData = Object.assign({}, of.userData); m.layers.mask = of.layers.mask; m.renderOrder = flat ? of.renderOrder : -0.5; B.add(m); return m; };
    const fig = [put1(cut, new THREE.BoxGeometry(0.5, 0.58, 0.28), 0.29), put1(cut, new THREE.SphereGeometry(0.24, 16, 12), 0.8), put1(cut, new THREE.BoxGeometry(0.5, 0.2, 0.6), 0.1), put1(floor, new THREE.CircleGeometry(0.22, 20), floor.position.y, true)];
    own.forEach(([o]) => { o.visible = false; });
    try { return draw(); } finally { fig.forEach(m => { B.remove(m); m.geometry.dispose(); m.material.dispose(); }); own.forEach(([o, v]) => { o.visible = v; }); } };
  /* and his own body but for his hands and forearms, said as one number: where every point of it is, its colours and its paint, so two engines that make him the same are known to */
  H.made = () => { const B = T3.body; if (!B) return null; let h = ''; B.updateMatrixWorld(true); B.traverse(o => { if (/^wrist_[lr]$/.test(o.name) || (o.isMesh && /^(wrist|elbow)_[lr]$/.test(o.parent.name))) return; h += H.hash(new Uint8Array(new Float32Array(o.matrixWorld.elements).buffer)); if (!o.isMesh) return; const A = o.geometry.attributes;
      h += o.userData.wears + (o.material.color ? o.material.color.getHexString() : '') + ['position', 'normal', 'color'].map(k => (A[k] ? H.hash(new Uint8Array(new Float32Array(A[k].array).buffer)) : '-')).join(); }); return H.hash(new TextEncoder().encode(h)); };
  /* a flat camera's frame, the clock held at noon */
  H.flat = (id, x, y, cam) => H.hold(12, () => { H.stand(id, x, y); DICE.reseed(12345); camSet(cam); draw(); const cv = document.getElementById('cv'); return ctx.getImageData(0, 0, cv.width, cv.height).data; });
  /* every world's rows as they stand, the rows they are rebuilt from, the grid, the people, the solid letters and the rows declared */
  H.rows = () => { const W = {};
    Object.keys(WORLDS).forEach(id => { const w = WORLDS[id];
      W[id] = JSON.stringify([w.rows, w.rows0, w.grid.map(r => r.join('')), (w.npcs || []).map(n => [n.key, n.npc, n.x, n.y, !!n.still])]); });
    return { W, solid: [...SOLID].sort().join(''), defs: JSON.stringify(WORLD_DEFS) }; };
  /* a tile a person may stand on */
  H.free = (id, x, y) => { const w = WORLDS[id]; return !!w && x >= 0 && y >= 0 && x < w.W && y < w.H && !SOLID.has(w.grid[y][x]) && w.grid[y][x] !== 'N'; };
  return H;
}

/* in a page: one street world as the 3D camera builds it, him at the world's spot; everything of the motorbike set aside, so a
   page with one parked and a page with none can be held to each other on everything else */
function sceneOf([id, x, y, twin]) {
  const H = window.__B3; H.prep();
  const keep = { world, px, py, fx, fy, cam: camMode, moving, held, yaw: T3.yaw };
  try {
    const one = (hour, hide) => { const a = H.shot3(id, x, y, 0, hour, hide), b = H.shot3(id, x, y, 0, hour, hide);
      if (!a || !b) return { err: 'drew nothing' };
      const o = { h: H.hash(a.px), again: H.hash(b.px), colours: H.colours(a.px), calls: a.calls };
      if (twin && T3.body && T3.body.visible) { const say = q => (q ? { h: H.hash(q.px), calls: q.calls } : null), shot = () => H.shot3(id, x, y, 0, hour, hide); o.body = { plain: say(H.plain(shot)), bared: say(H.bared(shot)), made: H.made() }; }
      return o; };
    if (!H.build3(id, x, y, 0, 12)) return { err: 'the 3D camera did not draw ' + id };
    /* the hour's wash counted over the group's own materials, and over any material in the list that nothing in the scene
       wears (a material made and never hung, as a stray one made where the motorbike is parked in another world would be):
       the tram's body is made once, for the scene, and its material joins the list of whichever world was being drawn then
       (t3Trolley), but the tram wears it, so it stays out, and a count of the whole list would read the page's past */
    const mine = H.under(T3.group), own = new Set(); T3.group.traverse(o => { if (o !== T3.group && !mine.has(o) && o.material) [].concat(o.material).forEach(m => own.add(m)); });
    const G = []; T3.group.traverse(o => { if (o !== T3.group && !mine.has(o)) G.push(H.sig(o)); });
    const out = { G, tint: (() => { const worn = new Set(); T3.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => worn.add(m)); }); return T3.tintables.filter(m => own.has(m) || !worn.has(m)).length; })(), bikes: H.tagged(T3.group).length, sceneBikes: H.tagged(T3.scene).length,
      noon: one(12, false), noonHid: one(12, true), night: one(22, false), nightHid: one(22, true) };
    return out;
  } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* in a page: what can hide him on every tile a person may stand on within two of (x,y), at the four stops (t3Near, which the
   structures and the buildings join), each piece by its tag, its place and its height */
function nearOf([id, x, y]) {
  const H = window.__B3; H.prep(); const out = {}, keep = { world, px, py, fx, fy, cam: camMode, moving, held, yaw: T3.yaw };
  try {
    if (!H.build3(id, x, y, 0, 12)) return { err: 'the 3D camera did not draw ' + id };
    const mine = H.under(T3.group), r3 = v => Math.round(v * 1000) / 1000;
    for (let ty = y - 2; ty <= y + 2; ty++) for (let tx = x - 2; tx <= x + 2; tx++) { if (!H.free(id, tx, ty)) continue;
      out[tx + ',' + ty] = [0, 1, 2, 3].map(k => t3Near(tx, ty, k * Math.PI / 2).map(p => (p.o && mine.has(p.o) ? 'THE MOTORBIKE ' : '') + (p.o ? H.sig(p.o) : 'none') + '@' + [p.x, p.z, p.h].map(r3).join(',')).join(' ; ')); }
    return out;
  } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* in a page: the rows, and every flat camera's frame of both street worlds at their spots, after both were built in 3D */
function flatOf(spots) {
  const H = window.__B3; H.prep(); const keep = { world, px, py, fx, fy, cam: camMode, moving, held, yaw: T3.yaw };
  try {
    spots.forEach(([id, x, y]) => H.build3(id, x, y, 0, 12));
    const F = {}; CAMS.filter(c => c !== '3d').forEach(cam => spots.forEach(([id, x, y]) => { const a = H.flat(id, x, y, cam), b = H.flat(id, x, y, cam);
      F[cam + ' ' + id] = { h: H.hash(a), again: H.hash(b), colours: H.colours(a) }; }));
    return { rows: H.rows(), F };
  } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* in a page (sentence 11, ride step 4): the motorbike parked at d, the hero on the square west of it facing away, the key that
   steps east held, one step asked of tryStep: in 3D, then in the top camera; where bikeInWay is true in 3D, in every world;
   and once more in 3D with the 3D given up (T3.fail) */
function wayOf(d) {
  const H = window.__B3; H.prep(); const keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, yaw: T3.yaw, fail: T3.fail };
  try {
    const k = ['up', 'down', 'left', 'right'].find(c => { const v = DIRS[worldDir(c)]; return v && v[0] === 1 && v[1] === 0; });
    if (!k) return { err: 'no key steps east at the camera\'s first stop' };
    const step = () => { H.stand(d.world, d.x - 1, d.y); dir = 'up'; warpT = 0; held = k; tryStep(); const r = { x: px, y: py, moving, dir: dir }; held = null; moving = false; return r; };
    if (!H.build3(d.world, d.x - 1, d.y, 0, 12)) return { err: 'the 3D camera did not draw ' + d.world };
    const in3 = step(), want = worldDir(k), where = [];
    Object.keys(WORLDS).forEach(id => { const w = WORLDS[id]; world = id; for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (bikeInWay(x, y)) where.push(id + ' ' + x + ',' + y); });
    T3.fail = true; world = d.world; const failed = bikeInWay(d.x, d.y); T3.fail = keep.fail;
    camSet('top'); const flat = step(), flatWay = bikeInWay(d.x, d.y);
    return { in3, want, where, failed, flat, flatWay, free: H.free(d.world, d.x, d.y) };
  } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; dir = keep.dir; T3.yaw = keep.yaw; T3.fail = keep.fail; camSet(keep.cam); }
}

/* in a page (sentence 12, ride step 5): a person who wanders, set on the square west of the motorbike parked at d with that
   square as home, the hero far off; the wanderers' tick asked for a first step `tries` times (each try from the same square,
   the dice moving on): how many steps chose the motorbike's square, in 3D and in the top camera */
function walkOf([d, tries]) {
  const H = window.__B3; H.prep(); const w = WORLDS[d.world], keep = { world, px, py, fx, fy, cam: camMode, moving, held, yaw: T3.yaw },
    grid0 = w.grid.map(r => r.slice()), n = (w.npcs || [])[0];
  if (!n) return { err: 'the test street\'s ' + d.world + ' has nobody in it' };
  const n0 = JSON.stringify(n), far = [[1, 1], [1, d.y], [d.x + 4, d.y], [d.x - 1, d.y + 4], [d.x - 1, d.y - 4]].find(([x, y]) => H.free(d.world, x, y) && Math.abs(x - d.x - 1) + Math.abs(y - d.y) > 3);
  if (!far) return { err: 'no square far enough off for the hero' };
  const free = H.free(d.world, d.x - 1, d.y);
  const ask = cam => { H.stand(d.world, far[0], far[1]); camSet(cam); let on = 0, moved = 0;
    for (let i = 0; i < tries; i++) { w.grid.forEach((r, y) => r.forEach((_, x) => { r[x] = grid0[y][x]; }));
      w.grid[n.y][n.x] = w.rows[n.y][n.x]; Object.assign(n, { x: d.x - 1, y: d.y, fx: d.x - 1, fy: d.y, hx: d.x - 1, hy: d.y, mv: null, mt: 0, wnext: 0, still: false, doc: null, q: [] }); w.grid[n.y][n.x] = 'N';
      wanderUpdate(0); if (n.mv) { moved++; if (n.mv[0] === d.x && n.mv[1] === d.y) on++; } }
    return { on, moved }; };
  try { if (!H.build3(d.world, far[0], far[1], 0, 12)) return { err: 'the 3D camera did not draw ' + d.world };
    if (!free) return { free }; return { in3: ask('3d'), top: ask('top'), free }; }
  finally { w.grid.forEach((r, y) => r.forEach((_, x) => { r[x] = grid0[y][x]; })); Object.keys(n).forEach(k => delete n[k]); Object.assign(n, JSON.parse(n0));
    world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* in a page (sentence 14, ride step 8a): getting on and off, asked of bikeSwap with the motorbike parked at d. The side he gets
   off onto is worked out here from a table of each way's left (the plan's own: down's left is right, up's is left, left's is
   down, right's is up), then its right, behind and ahead, never from the engine's vectors */
function swapOf(d) {
  const H = window.__B3; H.prep(); const w = WORLDS[d.world], grid0 = w.grid.map(r => r.slice()),
    keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, ride: BIKERIDE };
  const LEFT = { down: 'right', up: 'left', left: 'down', right: 'up' }, BACK = { down: 'up', up: 'down', left: 'right', right: 'left' };
  const way = BIKETURN[d.turn], order = [LEFT[way], BACK[LEFT[way]], BACK[way], way], at = k => [d.x + DIRS[k][0], d.y + DIRS[k][1]];
  const still = () => { moving = false; fx = px; fy = py; held = null; };
  const out = { sides: [], far: null, diag: null, flat: null, other: null, walking: null, park0: JSON.stringify(BIKEPARK.at) };
  try {
    if (!H.build3(d.world, d.x - 1, d.y, 0, 12)) return { err: 'the 3D camera did not draw ' + d.world };
    for (const k of ['up', 'down', 'left', 'right']) { const [x, y] = at(k); if (!H.free(d.world, x, y)) continue;
      BIKERIDE = false; H.stand(d.world, x, y); camSet('3d'); const can = bikeSwap(false), did = bikeSwap(true); H.finish();
      out.sides.push({ k, can, did, at: [px, py], ridden: !!bikeRidden(), dir }); still(); BIKERIDE = false; }
    const free = order.filter(k => { const [x, y] = at(k); return H.free(d.world, x, y) && !portalAt(d.world, x, y); });
    BIKERIDE = true; H.stand(d.world, d.x, d.y); const offCan = bikeSwap(false), off = bikeSwap(true), offRidden = !!bikeRidden(); H.finish();
    out.off = { can: offCan, did: off, at: [px, py], ridden: offRidden || !!bikeRidden(), want: free.length ? at(free[0]) : null, park: JSON.stringify(BIKEPARK.at) };
    still(); BIKERIDE = true; H.stand(d.world, d.x, d.y); order.forEach(k => { const [x, y] = at(k); if (y >= 0 && x >= 0 && y < w.H && x < w.W) w.grid[y][x] = 'N'; });
    out.boxed = { did: bikeSwap(true), at: [px, py], ridden: !!bikeRidden() };
    w.grid.forEach((r, y) => r.forEach((_, x) => { r[x] = grid0[y][x]; })); BIKERIDE = false;
    H.stand(d.world, d.x - 2, d.y); out.far = bikeSwap(false); H.stand(d.world, d.x - 1, d.y - 1); out.diag = bikeSwap(false);
    H.stand(d.world, d.x - 1, d.y); moving = true; out.walking = bikeSwap(false); moving = false;
    camSet('top'); out.flat = bikeSwap(false); camSet('3d');
    const o = Object.keys(WORLDS).find(id => id !== d.world); if (o) { world = o; out.other = bikeSwap(false); world = d.world; }
    return out;
  } finally { w.grid.forEach((r, y) => r.forEach((_, x) => { r[x] = grid0[y][x]; })); BIKERIDE = keep.ride; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; dir = keep.dir; camSet(keep.cam); }
}

/* in a page (sentence 15, ride step 8b): the read button beside the motorbike parked at d and on it, in English and Spanish;
   a tap on it gets him on and off, Escape gets him off, boxed in it says there is no room and he stays on, and in the top
   camera it is never the motorbike's. toast is caught while it is asked, and put back. */
function buttonOf(d) {
  const H = window.__B3; H.prep(); const w = WORLDS[d.world], grid0 = w.grid.map(r => r.slice()), said = [], toast0 = window.toast,
    keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, ride: BIKERIDE, lang };
  const b = $('read'), still = () => { moving = false; fx = px; fy = py; held = null; },
    see = () => { checkRead(); return { hidden: !!b.hidden, text: b.textContent, bike: b.dataset.bike || null, ridden: !!bikeRidden() }; };
  const side = ['left', 'right', 'up', 'down'].map(k => [d.x + DIRS[k][0], d.y + DIRS[k][1]]).find(([x, y]) => H.free(d.world, x, y) && !portalAt(d.world, x, y));
  const out = {};
  try {
    window.toast = m => { said.push(String(m)); };
    if (!side) return { err: 'no side of it is free on the test street' };
    if (!H.build3(d.world, side[0], side[1], 0, 12)) return { err: 'the 3D camera did not draw ' + d.world };
    for (const lg of ['en', 'es']) { lang = lg; BIKERIDE = false; H.stand(d.world, side[0], side[1]); camSet('3d'); still();
      const r = { beside: see() }; b.click(); H.finish(); still(); r.tapped = see();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); H.finish(); still(); r.escaped = see();
      out[lg] = r; }
    lang = 'en'; BIKERIDE = true; H.stand(d.world, d.x, d.y); camSet('3d'); still();
    ['up', 'down', 'left', 'right'].forEach(k => { const x = d.x + DIRS[k][0], y = d.y + DIRS[k][1]; if (y >= 0 && x >= 0 && y < w.H && x < w.W) w.grid[y][x] = 'N'; });
    const n0 = said.length; out.boxed = see(); b.click(); still(); out.boxed.after = see(); out.boxed.toast = said.slice(n0);
    w.grid.forEach((r, y) => r.forEach((_, x) => { r[x] = grid0[y][x]; })); BIKERIDE = false;
    H.stand(d.world, side[0], side[1]); camSet('top'); still(); out.flat = see();
    return out;
  } finally { window.toast = toast0; w.grid.forEach((r, y) => r.forEach((_, x) => { r[x] = grid0[y][x]; })); BIKERIDE = keep.ride; lang = keep.lang; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; dir = keep.dir; camSet(keep.cam); }
}

/* in a page (sentence 16, ride steps 8c and 9b): on the motorbike at d, each step key rides him and it one square that way
   when that square is free and no door, the motorbike under him and facing that way; a shut square turns them without a
   step; a door planted beside it for the check turns them and says to get off first, once for a held key; a ridden step runs
   at twice a walked one, read off one frame of 16 ms each, driven through the game's own loop (the page holds
   the loop still, so the check hands it the frame); the top camera gets him off where he rode to, the motorbike left
   there, and so does another world, and coming back does not put him on; forgetting its place, as opening the game again
   does, puts it back where the world parks it */
function rideOf(d) {
  const H = window.__B3; H.prep(); const keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, mt, ride: BIKERIDE, toast: window.toast, pa: PORTALSAT[d.world] };
  const said = []; window.toast = m => { said.push(String(m)); };
  const side = ['left', 'right', 'up', 'down'].map(k => [d.x + DIRS[k][0], d.y + DIRS[k][1]]).find(([x, y]) => H.free(d.world, x, y) && !portalAt(d.world, x, y));
  const still = () => { moving = false; fx = px; fy = py; held = null; }, on = () => { BIKEHERE = undefined; BIKERIDE = false; world = d.world; H.stand(d.world, side[0], side[1]); camSet('3d'); still(); const r = bikeSwap(true); H.finish(); still(); return r; };
  const at = () => { const b = bikeAt(); return { at: [px, py], moving, ridden: !!bikeRidden(), bike: b && [b.x, b.y], face: b && BIKETURN[b.turn] }; };
  const rate = ride => { on(); if (!ride) { BIKERIDE = false; } dir = 'down'; moving = true; mt = 0; last = 1000; loop(1016); const r = mt / 16; still(); return r; };
  const out = { body: !!BODYON };
  try {
    if (!side) return { err: 'no side of it is free on the test street' };
    if (!H.build3(d.world, side[0], side[1], 0, 12)) return { err: 'the 3D camera did not draw ' + d.world };
    out.got = on(); out.keys = {};
    for (const k of ['up', 'down', 'left', 'right']) { on(); const n = [d.x + DIRS[k][0], d.y + DIRS[k][1]];
      held = k; tryStep(); out.keys[k] = Object.assign(at(), { free: H.free(d.world, n[0], n[1]) && !portalAt(d.world, n[0], n[1]), n }); still(); }
    const fk = Object.keys(out.keys).find(k => out.keys[k].free);
    if (fk) { on(); const n = out.keys[fk].n, key = n[0] + ',' + n[1]; PORTALSAT[d.world] = Object.assign({}, keep.pa || {}, { [key]: { to: d.world, x: d.x, y: d.y } });
      lastBump = 0; const s0 = said.length; held = fk; tryStep(); const first = at(); tryStep(); out.door = Object.assign(first, { said: said.slice(s0), key: fk });
      PORTALSAT[d.world] = keep.pa; if (keep.pa === undefined) delete PORTALSAT[d.world]; still();
      on(); held = fk; tryStep(); still(); out.rode = at();
      /* the motorbike drawn (ride step 9c): where it stands after the step, and halfway through the next, under him */
      const mesh = () => { H.hold(12, () => draw3d()); const m = T3.group && T3.group.userData.bikeMesh; return m ? [+(m.position.x - 0.5).toFixed(3), +(m.position.z - 0.5).toFixed(3)] : null; };
      /* his hands and feet against the motorbike drawn there (sentences 17 and 18 once it has moved): each hand to its grip, each
         ankle across the ground from its footpeg and the sole of that shoe over the peg's middle, the grips and the footpegs carried
         through the mesh drawn this frame (T3.group.userData.bikeMesh), at the same moments the mesh is asked; null with no body drawn */
      const limbs = () => H.hold(12, () => { draw3d(); const B = T3.body, m = T3.group && T3.group.userData.bikeMesh; if (!B || !B.visible || !m) return null;
        const J = B.userData.joints, w = j => j.getWorldPosition(new THREE.Vector3()), pt = n => m.localToWorld(new THREE.Vector3(...SHAPES.motorbike.points[n])), o = {};
        m.updateMatrixWorld(true); B.updateMatrixWorld(true);
        ['l', 'r'].forEach(s => { const p = pt('peg_' + s), an = w(J['ankle_' + s]); let sole = Infinity;
          J['ankle_' + s].traverse(q => { if (q.isMesh && q.userData && q.userData.wears === 'shoe') sole = Math.min(sole, new THREE.Box3().setFromObject(q).min.y); });
          o[s] = { hand: Math.abs(H.grasp(B, m, s)), across: Math.hypot(an.x - p.x, an.z - p.z), up: sole - p.y }; });
        return o; });
      out.drawn = mesh(); out.held = limbs(); { const [ddx, ddy] = DIRS[fk]; dir = fk; moving = true; mt = 0.5; fx = px - ddx * 0.5; fy = py - ddy * 0.5; out.half = { mesh: mesh(), held: limbs(), at: [fx, fy] }; still(); }
      camSet('top'); out.top = at(); camSet('3d'); out.back3d = !!bikeRidden();
      const o = Object.keys(WORLDS).find(id => id !== d.world); out.other = o || null;
      if (o) { on(); world = o; out.away = !!bikeRidden(); world = d.world; out.home = !!bikeRidden(); } }
    out.ride = rate(true); out.walk = rate(false);
    BIKEHERE = undefined; const b = bikeAt(); out.reset = b && [b.x, b.y, b.turn];
    return out;
  } finally { window.toast = keep.toast; if (keep.pa === undefined) delete PORTALSAT[d.world]; else PORTALSAT[d.world] = keep.pa; BIKEHERE = undefined;
    BIKERIDE = keep.ride; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; dir = keep.dir; mt = keep.mt; camSet(keep.cam); }
}

/* in a page (sentence 20, ride step 19): getting on and off the motorbike parked at d as a movement, driven through the game's
   own loop one 16 ms frame at a time (the page holds the loop still, so the check hands it each frame, the clock held at noon):
   the button pressed beside it from its left, its right and in front of it, and on it to get off onto its left, and, its left
   shut for the check, onto its right. During each movement the step keys, the read button pressed again and Escape are tried
   at three frames, and a direction pad pressed where the shell has one. Each frame says how long since the press, whether it
   is ridden, where he stands, his hips, ankles, soles and wrists and the grips and footpegs of the motorbike drawn that frame,
   in the motorbike's own frame (its +x its left, +z its front), and the motorbike's own place, turn and roll and which of its
   two stands is drawn. The timings are read from the engine's named numbers, BIKEONMS and BIKEOFFMS */
function mountOf(d) {
  const H = window.__B3; H.prep(); const w = WORLDS[d.world], grid0 = w.grid.map(r => r.slice()), said = [], toast0 = window.toast;
  const keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, mt, ride: BIKERIDE, last };
  const way = BIKETURN[d.turn], f = DIRS[way], sq = { left: [d.x + f[1], d.y - f[0]], right: [d.x - f[1], d.y + f[0]], front: [d.x + f[0], d.y + f[1]], behind: [d.x - f[0], d.y - f[1]] };
  const ON = typeof BIKEONMS === 'number' ? BIKEONMS : null, OFF = typeof BIKEOFFMS === 'number' ? BIKEOFFMS : null;
  const still = () => { moving = false; fx = px; fy = py; held = null; }, b = $('read');
  const v3 = o => o.getWorldPosition(new THREE.Vector3()), r4 = v => +v.toFixed(4);
  /* one sample of the frame just drawn */
  const look = el => { const B = T3.body, M = T3.group && T3.group.userData.bikeMeshes, m = T3.group && T3.group.userData.bikeMesh, o = { el, ridden: !!bikeRidden(), at: [px, py], dir, moving, held };
    if (!m) return o; m.updateMatrixWorld(true); const loc = v => m.worldToLocal(v.clone()).toArray().map(r4);
    o.bike = { x: r4(m.position.x), y: r4(m.position.y), z: r4(m.position.z), rx: m.rotation.x, ry: r4(m.rotation.y), rz: m.rotation.z, folded: !!(M && m === M.up), n: H.tagged(T3.scene).length };
    if (!B || !B.visible) return o; B.updateMatrixWorld(true); const J = B.userData.joints;
    o.body = { at: [r4(B.position.x - 0.5), r4(B.position.z - 0.5)], hips: loc(v3(J.hips)) };
    ['l', 'r'].forEach(s => { let sole = Infinity; J['ankle_' + s].traverse(q => { if (q.isMesh && q.userData && q.userData.wears === 'shoe') sole = Math.min(sole, new THREE.Box3().setFromObject(q).min.y); });
      const kn = v3(J['knee_' + s]), hp = v3(J['upleg_' + s]), an = v3(J['ankle_' + s]), a = kn.clone().sub(hp), c = an.clone().sub(kn);
      o.body[s] = { ankle: loc(an), sole: r4(sole), knee: r4(180 - a.angleTo(c) * 180 / Math.PI), wrist: loc(v3(J['wrist_' + s])), grasp: el >= (ON || 0) && !!bikeRidden() ? r4(Math.abs(H.grasp(B, m, s))) : null }; });
    return o; };
  const P = SHAPES.motorbike.points;
  let T = 1000;
  const frame = () => { T += 16; H.hold(12, () => loop(T)); };
  const press = () => { checkRead(); const was = b.dataset.bike || null; b.click(); return was; };
  /* the keys and taps tried while it moves: each must leave him as he was */
  const tries = () => { const o = { at: [px, py], dir, moving }, k0 = said.length;
    ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'Escape'].forEach(key => window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })));
    const pad = document.querySelector('.dpad button[data-d]'); if (pad) pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    b.click(); frame(); frame();
    return { before: o, after: { at: [px, py], dir, moving }, said: said.slice(k0) }; };
  /* one movement from the press: frames until `ms` and four past it, the keys tried at three of them */
  const run = (ms, tryAt) => { const out = { frames: [], tried: [] }; const t0 = T; let n = 0;
    out.first = look(0); out.can = bikeSwap(false);
    while (T - t0 < (ms || 1300) + 64 && n++ < 200) { if (tryAt.indexOf(n) >= 0) out.tried.push(Object.assign(tries(), { el: T - t0 })); frame(); out.frames.push(look(T - t0)); }
    for (let k = 0; k < 6; k++) frame(); out.after = look(T - t0); return out; };
  const out = { ON, OFF, sq, way, seat: P.seat, pegs: [P.peg_l, P.peg_r], grips: [P.grip_l, P.grip_r], body: !!BODYON, runs: {} };
  try {
    window.toast = m => { said.push(String(m)); };
    if (!H.build3(d.world, sq.left[0], sq.left[1], 0, 12)) return { err: 'the 3D camera did not draw ' + d.world };
    const tryAt = [8, 30, 60];
    for (const from of ['left', 'right', 'front']) { const [x, y] = sq[from];
      if (!H.free(d.world, x, y) || portalAt(d.world, x, y)) { out.runs['on from ' + from] = { err: 'its ' + from + ' side is not free on the test street' }; continue; }
      BIKEHERE = undefined; BIKERIDE = false; H.stand(d.world, x, y); dir = 'down'; camSet('3d'); still(); last = T; H.hold(12, () => draw3d());
      const pr = press(), r = run(ON, tryAt); r.pressed = pr; r.side = from; out.runs['on from ' + from] = r;
      if (from === 'left') { still(); const pr2 = press(), r2 = run(OFF, tryAt); r2.pressed = pr2; r2.side = 'left'; out.runs['off to the left'] = r2; } }
    /* its left shut (a person stood there, for the check): off onto its right */
    { BIKEHERE = undefined; BIKERIDE = true; H.stand(d.world, d.x, d.y); dir = way; camSet('3d'); still(); w.grid[sq.left[1]][sq.left[0]] = 'N'; H.hold(12, () => draw3d());
      const pr = press(), r = run(OFF, tryAt); r.pressed = pr; r.side = 'right'; out.runs['off to the right'] = r; w.grid.forEach((row, yy) => row.forEach((_, xx) => { row[xx] = grid0[yy][xx]; })); }
    return out;
  } finally { window.toast = toast0; w.grid.forEach((row, yy) => row.forEach((_, xx) => { row[xx] = grid0[yy][xx]; })); BIKEHERE = undefined;
    BIKERIDE = keep.ride; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; dir = keep.dir; mt = keep.mt; last = keep.last; camSet(keep.cam); }
}

/* in a page (sentence 21, mq-v377): across a world's edge on the motorbike parked at d (EDGE.park), driven through the game's own
   loop one 16 ms frame at a time, the page's clock (performance.now) held and moved on with each frame, so the door's shut, its
   swap and its open run as they do in play. On it, the right key rides it to bk's marked "⇛" and through into bn; there a ridden
   step's pace, a wall, a person, the door "E", "⇜" (ride said wrong) and "⇞" (its landing a door) are tried; it is ridden back
   through bn's "⇛" into bk and across again, and he gets off in bn; on foot he walks back to bk through the same "⇛" and into bn
   again; its place forgotten as opening the game forgets it; and back in bk, ridden into bk's unmarked "⇝" and its door "E" (marked
   ride, a door), then off and on foot through "⇝". `stop` ends it early with the page as it stands, for a picture: "edge" (seated a
   square before bk's edge), "arrived" (just through, in bn), "parked" (got off in bn) */
function crossOf([d, stop]) {
  const H = window.__B3; H.prep();
  const keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, mt, ride: BIKERIDE, last, toast: window.toast, now: performance.now };
  const said = []; window.toast = m => { said.push(String(m)); };
  let clock = keep.now.call(performance) + 100000, stopped = false;
  performance.now = () => clock;
  const uncover = () => document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
  const still = () => { moving = false; fx = px; fy = py; held = null; };
  const frame = () => { clock += 16; loop(clock); uncover(); };
  /* the key held, frame by frame, until `until` (or `max` frames); then let go, and the step under way run to its end */
  const run = (k, until, max) => { held = k; let n = 0; while (!until() && n++ < max) { if (held === null && k) held = k; frame(); } held = null;
    for (let i = 0; moving && i < 40; i++) frame(); return until(); };
  const settle = n => { held = null; for (let i = 0; i < n; i++) frame(); still(); };
  const at = () => { const b = bikeAt(); return { world, at: [px, py], moving, ridden: !!bikeRidden(), dir, bike: b ? { world: b.world, at: [b.x, b.y], face: BIKETURN[b.turn] } : null }; };
  /* the 3D scene of the world he is in, drawn: how many motorbikes it holds, where the one drawn stands, and his body on it */
  const scene = () => { H.hold(12, () => draw3d()); const B = H.tagged(T3.group), m = T3.group.userData.bikeMesh, inG = !!m && B.indexOf(m) >= 0, body = T3.body && T3.body.visible ? T3.body : null;
    return { world, n: B.length, all: H.tagged(T3.scene).length, mesh: inG ? [+(m.position.x - 0.5).toFixed(3), +(m.position.z - 0.5).toFixed(3)] : null,
      seat: inG && body ? +Math.hypot(body.position.x - m.position.x, body.position.z - m.position.z).toFixed(3) : null }; };
  const side = W => ['left', 'right', 'up', 'down'].map(k => [d.x + DIRS[k][0], d.y + DIRS[k][1]]).find(([x, y]) => H.free(W, x, y) && !portalAt(W, x, y));
  /* on the motorbike where the world parks it, as opening the game finds it */
  const on = () => { BIKEHERE = undefined; BIKERIDE = false; const s = side(d.world); H.stand(d.world, s[0], s[1]); camSet('3d'); still(); last = clock;
    H.hold(12, () => draw3d()); const r = bikeSwap(true); H.finish(); still(); return r; };
  /* the ridden motorbike set on (x,y) of the world it is in, facing k, him on it, as a ride there would leave them */
  const put = (x, y, k) => { bikeAt({ x, y, dir: k }); px = x; py = y; dir = k; still(); };
  const tryKey = k => { lastBump = 0; const s0 = said.length; held = k; tryStep(); const o = Object.assign(at(), { said: said.slice(s0) }); still(); return o; };
  const out = { ways: typeof bikeWay === 'function', body: !!BODYON };
  try {
    /* this sentence's four ways out are letters no game lays: one a game already uses (a door, a solid, or in a world or a way
       out of its own) would ask that game's thing and not this sentence's, so the sentence stops and says which. Until mq-v377's
       review its marked way out was "2", which a second world lays as a gate door: every line after it asked the wrong thing. */
    const mine = ['bk', 'bn', 'bm'], clash = ['⇛', '⇝', '⇜', '⇞'].filter(c => DOORSET.has(c) || SOLID.has(c)
      || Object.keys(WORLD_DEFS).some(w => mine.indexOf(w) < 0 && (WORLD_DEFS[w] || []).some(r => String(r).indexOf(c) >= 0))
      || Object.keys(PORTALS).some(w => mine.indexOf(w) < 0 && PORTALS[w] && Object.prototype.hasOwnProperty.call(PORTALS[w], c)));
    if (clash.length) return { err: 'this game already uses ' + clash.map(c => JSON.stringify(c)).join(', ') + ' (a door, a solid, or in a world or a way out of its own), the letters this sentence lays for its ways out; give the sentence letters no game lays' };
    if (!side(d.world)) return { err: 'no side of the motorbike parked at ' + d.world + ' (' + d.x + ',' + d.y + ') is free' };
    if (!H.build3(d.world, side(d.world)[0], side(d.world)[1], 0, 12)) return { err: 'the 3D camera did not draw ' + d.world };
    out.got = on(); out.on = at();
    /* to the square before bk's edge, and through it */
    run('right', () => px === 18 && py === 5, 60); out.edge = at();
    if (stop === 'edge') { stopped = true; H.hold(12, () => draw3d()); return out; }
    run('right', () => world !== d.world, 80); settle(40); clock += 1000; out.arrived = at(); out.arrivedScene = scene();
    if (stop === 'arrived') { stopped = true; return out; }
    /* in bn it rides as in bk: a ridden step's pace over one frame, a step on the keys, a wall, a person, the door, and the two ways refused */
    { dir = 'right'; moving = true; mt = 0; last = clock; frame(); out.pace = mt; still(); }
    run('right', () => px === 2, 40); out.step = at();
    run('up', () => py === 1, 40); held = 'up'; for (let i = 0; i < 10; i++) frame(); held = null; still(); out.wall = at();
    { const w = WORLDS[world], g0 = w.grid[1][3]; w.grid[1][3] = 'N'; held = 'right'; for (let i = 0; i < 10; i++) frame(); held = null; still(); out.person = at(); w.grid[1][3] = g0; }
    put(10, 4, 'right'); out.door = tryKey('right');
    put(1, 5, 'left'); out.v = tryKey('left');
    put(3, 1, 'up'); out.w = tryKey('up');
    /* back through bn's "⇛" into bk, and across once more */
    put(1, 3, 'left'); clock += 2000; run('left', () => world !== 'bn', 80); settle(40); clock += 1000; out.back = at(); out.backScene = scene();
    run('right', () => world === 'bn', 80); settle(40); clock += 1000; out.again = at();
    /* off in bn, a step in from its edge */
    run('right', () => px === 2, 40); out.offGot = bikeSwap(true); H.finish(); still(); out.off = at(); out.offScene = scene();
    if (stop === 'parked') { stopped = true; return out; }
    /* on foot back through the "⇛" into bk, and into bn again */
    H.stand('bn', 1, 3); still(); clock += 2000; run('left', () => world === 'bk', 80); settle(40); clock += 1000; out.away = at(); out.awayScene = scene();
    run('right', () => world === 'bn', 80); settle(40); clock += 1000; out.home = at(); out.homeScene = scene();
    /* its place forgotten, as opening the game again forgets it */
    BIKEHERE = undefined; out.reset = at().bike;
    /* back in bk on it: the unmarked "⇝", and the door marked ride */
    out.got2 = on(); put(18, 2, 'right'); out.u = tryKey('right');
    put(10, 8, 'down'); out.doorE = tryKey('down');
    /* off, and on foot through "⇝": the motorbike stays where he left it */
    put(18, 2, 'right'); out.offGot2 = bikeSwap(true); H.finish(); still(); H.stand('bk', 18, 3); still(); clock += 2000;
    run('right', () => world !== 'bk', 80); settle(40); out.through = at();
    out.warn = (typeof mqLog !== 'undefined' ? mqLog : []).filter(e => e && e.kind === 'bike').map(e => e.msg);
    if (out.ways) out.way = { bk2: !!bikeWay('bk', 19, 5), bku: !!bikeWay('bk', 19, 2), bkE: !!bikeWay('bk', 10, 9), bn2: !!bikeWay('bn', 0, 3), bnv: !!bikeWay('bn', 0, 5), bnw: !!bikeWay('bn', 3, 0), bnE: !!bikeWay('bn', 11, 4) };
    return out;
  } finally { if (!stopped) { window.toast = keep.toast; performance.now = keep.now; BIKEHERE = undefined; BIKERIDE = keep.ride; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy;
    moving = keep.moving; held = keep.held; dir = keep.dir; mt = keep.mt; last = keep.last; camSet(keep.cam); } }
}

/* in a page (sentence 22, mq-v378): the motorbike's wheels as he rides it, driven through the game's own loop one 16 ms frame at a
   time, the page's clock moved on with each (as crossOf moves it) and the hour held at noon. Each frame drawn is read off the mesh
   drawn that frame (T3.group.userData.bikeMesh), against the library's motorbike baked here as it is drawn (its stand down, or
   folded up while he rides: motorbike({..., stand: "up"})), part by part (t3BakeParts, one part at a time, in the order the
   library hands them, so each part's corners are known): for each wheel the library names (SHAPES.motorbike.wheels), how far it
   has turned about its axle (the angle from each corner as the library builds it to the corner drawn, in the motorbike's own
   y-z, positive when the top of the tyre goes toward its front, +z), how far its corners spread about that angle, how far any
   moved along the axle, and how far its normals' angle is from its corners'; and how far any corner or normal of every other
   part moved at all. With where the mesh stands, which way it faces, the world, and whether he rides or is getting on or off.
   On the street (edge false): beside it, parked; getting on; ridden up and then left, a stop, on again, a turn; getting off;
   parked; on again. Across a world's edge (edge true, the street laid by EDGEPFX): on it at bk (17,5), ridden through bk's "⇛"
   into bn, and a step on in bn. `stop` ("a" or "b") ends it with the page as it stands, for a picture: partway through two
   frames of a ridden step */
function wheelsOf([d, edge, stop]) {
  const H = window.__B3; H.prep();
  const keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, mt, ride: BIKERIDE, last, toast: window.toast, now: performance.now };
  window.toast = () => {};
  let clock = keep.now.call(performance) + 100000, stopped = false;
  performance.now = () => clock;
  const lib = SHAPES.motorbike, W = lib.wheels || {}, names = Object.keys(W), still = () => { moving = false; fx = px; fy = py; held = null; };
  const frames = [];
  /* the library's motorbike baked as it is drawn, part by part: each part's first corner and how many it has */
  const rests = {};
  const restOf = (way, up) => { const k = way + (up ? '|up' : ''); if (rests[k]) return rests[k];
    const cw = lib.colourways.find(c => c && c.name === way), parts = lib(up ? { ...cw, stand: 'up' } : cw).filter(p => !(p.a < 1));
    const pos = [], nor = [], at = []; parts.forEach(p => { const b = t3BakeParts([p], h => h, null); at.push([pos.length / 3, b.pos.length / 3, p.part]); pos.push(...b.pos); nor.push(...b.nor); });
    return rests[k] = { pos, nor, at }; };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* one sample of the frame just drawn */
  const look = phase => { const M = T3.group && T3.group.userData.bikeMeshes, m = T3.group && T3.group.userData.bikeMesh, o = { phase, world, ridden: !!bikeRidden(), mount: !!(typeof bikeMount === 'function' && bikeMount()), at: [px, py] };
    if (!m || !m.geometry) return o; const g = m.geometry.attributes, p = g.position.array, n = g.normal.array, R = restOf(m.userData.way, !!(M && m === M.up));
    o.bike = { x: m.position.x, z: m.position.z, ry: m.rotation.y, folded: !!(M && m === M.up), n: H.tagged(T3.scene).length };
    if (p.length !== R.pos.length) { o.corners = [p.length / 3, R.pos.length / 3]; return o; }
    o.wheels = {}; let other = 0, otherN = 0;
    R.at.forEach(([a, c, part]) => { const ax = W[part] && lib.points[W[part]];
      if (!ax) { for (let i = a * 3; i < (a + c) * 3; i++) { other = Math.max(other, Math.abs(p[i] - R.pos[i])); otherN = Math.max(otherN, Math.abs(n[i] - R.nor[i])); } return; }
      const w = o.wheels[part] = o.wheels[part] || { ref: null, angle: null, spread: 0, along: 0, normals: 0, corners: 0 };
      for (let v = a; v < a + c; v++) { const i = v * 3, y0 = R.pos[i + 1] - ax[1], z0 = R.pos[i + 2] - ax[2], y = p[i + 1] - ax[1], z = p[i + 2] - ax[2];
        w.along = Math.max(w.along, Math.abs(p[i] - R.pos[i])); w.corners++;
        if (Math.hypot(y0, z0) < 0.01) continue;
        const t = Math.atan2(y0 * z - z0 * y, y0 * y + z0 * z);
        if (w.angle === null) w.angle = t; else w.spread = Math.max(w.spread, Math.abs(wrap(t - w.angle)));
        const ny0 = R.nor[i + 1], nz0 = R.nor[i + 2], ny = n[i + 1], nz = n[i + 2];
        if (Math.hypot(ny0, nz0) > 0.2) w.normals = Math.max(w.normals, Math.abs(wrap(Math.atan2(ny0 * nz - nz0 * ny, ny0 * ny + nz0 * nz) - w.angle))); } });
    o.other = other; o.otherN = otherN; return o; };
  const frame = phase => { clock += 16; H.hold(12, () => { performance.now = () => clock; loop(clock); }); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; }); frames.push(look(phase)); };
  /* the key held, frame by frame, until `until` (or `max` frames); then let go, and the step under way run to its end */
  const run = (phase, k, until, max) => { held = k; let n = 0; while (!until() && n++ < max) { if (held === null && k) held = k; frame(phase); } held = null;
    for (let i = 0; moving && i < 40; i++) frame(phase); return until(); };
  const wait = (phase, n) => { held = null; for (let i = 0; i < n; i++) frame(phase); };
  /* the button's work: getting on or off begun, and its movement run frame by frame to its end */
  const swap = phase => { const r = bikeSwap(true); let n = 0; frame(phase); while (typeof bikeMount === 'function' && bikeMount() && n++ < 200) frame(phase); still(); return r; };
  const free = (x, y) => H.free(world, x, y) && !portalAt(world, x, y);
  const out = { names, radius: {}, frames };
  names.forEach(k => { out.radius[k] = lib.points[W[k]] ? lib.points[W[k]][1] : null; });
  try {
    if (!names.length) return Object.assign(out, { err: 'the library\'s motorbike names no wheels (SHAPES.motorbike.wheels)' });
    const way = BIKETURN[d.turn], f = DIRS[way], left = [d.x + f[1], d.y - f[0]];
    world = d.world; if (!free(left[0], left[1])) return Object.assign(out, { err: 'its left side is not free on the test street' });
    BIKEHERE = undefined; BIKERIDE = false; H.stand(d.world, left[0], left[1]); camSet('3d'); T3.yaw = 0; T3.turn = null; still(); last = clock;
    wait('parked', 6); out.on = swap('getting on');
    if (!bikeRidden()) return Object.assign(out, { err: 'getting on answered ' + out.on + ' and he does not ride it' });
    if (!edge) {
      /* up a square, then left three, a stop, left two more, then down a square: ridden as play rides it */
      const x0 = d.x, y0 = d.y;
      if (!free(x0, y0 - 1) || !free(x0 - 1, y0 - 1) || !free(x0 - 3, y0 - 1) || !free(x0 - 5, y0 - 1) || !free(x0 - 5, y0)) return Object.assign(out, { err: 'the squares it is ridden over are not free on the test street' });
      run('ridden', 'up', () => py === y0 - 1, 40);
      if (stop === 'a' || stop === 'b') { held = 'left'; let n = 0; while (!(moving && mt > (stop === 'a' ? 0.2 : 0.6)) && n++ < 20) frame('ridden'); stopped = true; return out; }
      run('ridden', 'left', () => px === x0 - 3, 60); wait('stopped', 12);
      run('ridden', 'left', () => px === x0 - 5, 60); wait('stopped', 6);
      run('ridden', 'down', () => py === y0, 40); wait('stopped', 6);
      /* set three squares off in this world while he rides it, as a way out to the same world would set it: a jump, not a roll */
      if (!free(x0 - 2, y0 - 1)) return Object.assign(out, { err: 'the square it is set on is not free on the test street' });
      bikeAt({ x: x0 - 2, y: y0 - 1, dir: 'down' }); px = x0 - 2; py = y0 - 1; dir = 'down'; still(); frame('set off by a jump'); wait('stopped', 6);
      out.off = swap('getting off'); wait('parked', 8);
      out.again = swap('getting on'); wait('stopped', 6);
    } else {
      /* to the square before bk's edge, through its marked "⇛" into bn, and a step on there */
      run('ridden', 'right', () => px === 18 && py === 5, 60);
      run('ridden', 'right', () => world !== d.world, 80); wait('stopped', 40); clock += 1000; out.crossed = world;
      run('ridden', 'right', () => px === 2, 40); wait('stopped', 6);
    }
    return out;
  } finally { if (!stopped) { window.toast = keep.toast; performance.now = keep.now; BIKEHERE = undefined; BIKERIDE = keep.ride; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy;
    moving = keep.moving; held = keep.held; dir = keep.dir; mt = keep.mt; last = keep.last; camSet(keep.cam); } }
}

/* in a page (sentence 23, mq-v379): getting off where the motorbike would shut something, on the page's own world bs (SHUT), driven
   through the game's own loop one 16 ms frame at a time, the page's clock moved on with each (as crossOf moves it) and the hour held at
   noon. Each place: the ridden motorbike set there, him on it, as a ride there would leave them, and the button pressed; every frame
   is sampled as drawn, his square, his slide (fx, fy), whether he rides or is getting off, the mesh drawn, his body, and each wheel's
   turn (one corner of each wheel, its angle from where the library builds it about its axle), until he stands or `most` ms have gone.
   In front of the door he then walks to it and through it, by its one approach. `only` "open" asks the open places alone (the engine
   before, handed the page) */
function shutOf([S, only]) {
  const H = window.__B3; H.prep();
  const keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, mt, ride: BIKERIDE, last, toast: window.toast, now: performance.now };
  const said = []; window.toast = m => { said.push(String(m)); };
  let clock = keep.now.call(performance) + 100000, cover = false;
  performance.now = () => clock;
  const W = WORLDS.bs, grid0 = W ? W.grid.map(r => r.slice()) : null, npcs0 = W ? W.npcs.slice() : null, r4 = v => +v.toFixed(4), b = $('read');
  const still = () => { moving = false; fx = px; fy = py; held = null; };
  const uncover = () => { if (!cover) document.querySelectorAll('.settings').forEach(e => { e.hidden = true; }); };
  const frame = () => { clock += 16; H.hold(12, () => { performance.now = () => clock; loop(clock); }); performance.now = () => clock; uncover(); };
  const mounting = () => typeof bikeMount === 'function' && !!bikeMount();
  /* a corner of each wheel, and the angle it stands turned about its axle on the mesh drawn (positive: rolled forward) */
  const lib = SHAPES.motorbike, wheels = Object.keys(lib.wheels || {}), picks = {};
  const pick = (way, up) => { const k = way + up; if (picks[k]) return picks[k]; const cw = lib.colourways.find(c => c && c.name === way), o = {}; let at = 0;
    lib(up ? { ...cw, stand: 'up' } : cw).filter(p => !(p.a < 1)).forEach(p => { const q = t3BakeParts([p], h => h, null), ax = lib.points[lib.wheels[p.part]];
      if (ax && !o[p.part]) for (let i = 0; i < q.pos.length; i += 3) { const y = q.pos[i + 1] - ax[1], z = q.pos[i + 2] - ax[2]; if (Math.hypot(y, z) > 0.05) { o[p.part] = { v: at + i / 3, y, z, ax }; break; } }
      at += q.pos.length / 3; });
    return picks[k] = o; };
  const look = () => { const m = T3.group && T3.group.userData.bikeMesh, M = T3.group && T3.group.userData.bikeMeshes, B = T3.body && T3.body.visible ? T3.body : null, P = bikeAt();
    const o = { world, at: [px, py], f: [r4(fx), r4(fy)], dir, moving, held, ridden: !!bikeRidden(), mount: mounting(), place: P && [P.x, P.y], face: P && BIKETURN[P.turn] };
    if (m) { const c = pick(m.userData.way, m === M.up), p = m.geometry.attributes.position.array; o.mesh = [r4(m.position.x - 0.5), r4(m.position.z - 0.5)]; o.front = [r4(Math.sin(m.rotation.y)), r4(Math.cos(m.rotation.y))]; o.n = H.tagged(T3.scene).length; o.folded = m === M.up; o.wheels = {};
      wheels.forEach(k => { const q = c[k], y = p[q.v * 3 + 1] - q.ax[1], z = p[q.v * 3 + 2] - q.ax[2]; o.wheels[k] = Math.atan2(q.y * z - q.z * y, q.y * y + q.z * z); });
      if (B) o.seat = r4(Math.hypot(B.position.x - m.position.x, B.position.z - m.position.z)); }
    return o; };
  /* him on the motorbike on (x,y) facing k, and whoever stands about, the street as it was laid */
  const put = p => { H.finish(); W.grid.forEach((row, y) => row.forEach((_, x) => { row[x] = grid0[y][x]; })); W.npcs.length = 0; npcs0.forEach(n => W.npcs.push(n)); cover = false; uncover(); warpPend = null; warpT = 0;
    const who = p.still || p.walker; if (who) { W.npcs.push({ key: 'shut', npc: 'bkstill', q: [], x: who[0], y: who[1], fx: who[0], fy: who[1], hx: who[0], hy: who[1], still: !!p.still, wnext: Infinity, mv: null, mt: 0, face: 1 }); W.grid[who[1]][who[0]] = 'N'; }
    world = 'bs'; px = p.at[0]; py = p.at[1]; dir = p.face; BIKEHERE = undefined; bikeAt({ world: 'bs', x: px, y: py, dir }); BIKERIDE = true; still(); camSet('3d'); T3.yaw = 0; T3.turn = null; portalHold = world + ':' + px + ',' + py; last = clock; said.length = 0; clock += 2000; last = clock; frame(); };
  const press = () => { checkRead(); const o = { label: b.hidden ? null : b.dataset.bike || null, can: bikeSwap(false) }; b.click(); return o; };
  /* the keys, the button, Escape and a direction held, tried while it rolls or he gets off */
  const tries = () => { ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'Enter', ' ', 'Escape'].forEach(key => window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))); b.click(); checkRead(); b.click(); held = 'right'; };
  const run = (p, most, during) => { put(p); const o = { first: look() }, n0 = said.length; Object.assign(o, press()); o.frames = []; o.pressed = { said: said.slice(n0), moving, mount: mounting() };
    for (let n = 1; n * 16 <= most; n++) { if (during) during(n, o); frame(); o.frames.push(look()); }
    o.said = said.slice(n0); o.end = look(); return o; };
  const step = (k, until) => { held = k; let n = 0; while (!until() && n++ < 80) { if (held === null) held = k; frame(); } held = null; for (let i = 0; moving && i < 40; i++) frame(); return until(); };
  const out = { off: typeof BIKEOFFMS === 'number' ? BIKEOFFMS : null, body: !!BODYON, radius: {}, noroom: bikeWord('bikeNoRoom'), rolls: {}, open: {} };
  wheels.forEach(k => { out.radius[k] = lib.points[lib.wheels[k]][1]; });
  try {
    const clash = ['⇣'].filter(c => DOORSET.has(c) || SOLID.has(c) || Object.keys(WORLD_DEFS).some(w => w !== 'bs' && (WORLD_DEFS[w] || []).some(r => String(r).indexOf(c) >= 0))
      || Object.keys(PORTALS).some(w => w !== 'bs' && PORTALS[w] && Object.prototype.hasOwnProperty.call(PORTALS[w], c)));
    if (clash.length) return { err: 'this game already uses ' + clash.map(c => JSON.stringify(c)).join(', ') + ' (a door, a solid, or in a world or a way out of its own), the letter this sentence lays for its ways out; give the sentence one no game lays' };
    if (!W) return { err: 'the page stands no world bs' };
    if (!H.build3('bs', 5, 3, 0, 12)) return { err: 'the 3D camera did not draw bs' };
    const OFF = out.off || 1200;
    Object.keys(S.open).forEach(k => { out.open[k] = run(S.open[k], OFF + 160); });
    if (only === 'open') return out;
    Object.keys(S.rolls).forEach(k => { const p = S.rolls[k], r = out.rolls[k] = run(p, OFF + 160 + 160 * p.over.length); r.at = p; });
    /* walked: off in front of the door, he goes to it by its one approach and through it */
    { const k = 'in front of a door with one approach'; run(S.rolls[k], OFF + 400); const w = out.walk = { from: [px, py] };
      if (px === 3 && py === 2 && !bikeRidden()) { step('up', () => py === 1); step('right', () => px === 4); w.before = [px, py]; clock += 2000; step('up', () => world !== 'bs'); w.world = world; } }
    /* nowhere within three squares */
    out.nowhere = run(S.nowhere, 640);
    /* pressed again, and keys held, on every third frame of a roll of three squares and on into getting off: the same as left alone */
    const L = S.rolls['three squares into a one-wide passage'];
    out.again = run(L, OFF + 640, n => { if (n % 3 === 1 && n * 16 < OFF + 300) tries(); });
    /* stopped partway: a panel opened, the camera changed, the world changed, and somebody stepping into the way, all in the first square */
    out.panel = run(L, 640, n => { if (n === 4) { cover = true; $('settings').hidden = false; } }); cover = false; uncover(); for (let i = 0; i < 20; i++) frame(); out.panel.later = look();
    out.camera = run(L, 640, n => { if (n === 4) camSet('top'); });
    out.person = run(L, 640, n => { if (n === 4) W.grid[3][17] = 'N'; if (n > 4 && n < 9) tries(); });   /* and the keys tried until it ends: none of them may ride him on */
    out.moved = run(L, 480, n => { if (n === 4) { world = 'bk'; px = fx = 5; py = fy = 5; moving = false; held = null; } }); step('right', () => px === 6); out.moved.walked = [world].concat(px, py);
    return out;
  } finally { window.toast = keep.toast; performance.now = keep.now; if (W) { W.grid.forEach((row, y) => row.forEach((_, x) => { row[x] = grid0[y][x]; })); W.npcs.length = 0; npcs0.forEach(n => W.npcs.push(n)); } cover = false; uncover();
    BIKEHERE = undefined; BIKERIDE = keep.ride; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; dir = keep.dir; mt = keep.mt; last = keep.last; camSet(keep.cam); }
}

/* in a page (sentence 24): seen through what hides him, as he is. One frame at a time drawn as the game draws it (draw3d, its pass
   over the street with it), at noon, the camera at its first stop. The camera follows him, so he and the motorbike fall on the same
   pixels at every spot, in the same light: what each looks like is read in the open (S.open), and at a spot behind or under
   something the share of those same pixels still in that colour (each channel within CLOSE) is how strongly it shows. The motorbike's
   pixels are the ones that change in the open when it is not drawn, his the ones that change when his body is not, each taken a
   pixel in from its edge, where the street behind is mixed in; its panes, which are seen through anywhere, are left out. Asked for each
   turn of S.turns and each of S.hows: `ridden`, the same at 23:00 (`night`), halfway through getting on (`half`) and off (`off`), and
   `parked` with him on foot beside it. Its panes, where they lie over it or him, are held to the open too. And, with S.front, in the
   open, somebody as a card, somebody as a body and an animal of each kind (S.front's `ask` lines), each standing nearer the camera over
   the motorbike: their pixels over the motorbike's, with it drawn and not, and the pixels of the bubble over them, which are the ones that change when the bubble's picture is not drawn. S.foot: him on foot
   beside it, a dog, a cat, a pigeon and a butterfly nearer the camera over him, for the engine before to be asked the same; each of
   those frames, and each with it parked, also with a plain figure in his place (`plain`), and with him but for his hands and forearms
   (`bared`; `made` is what that much of him is): a hand is another shape there, and so is the end of the arm inside it; test/lib/rider.js
   holds both, and sentence 25 holds the forearm down to the wrist, corner by corner */
function throughOf(S) {
  const H = window.__B3, CLOSE = 10; H.prep();
  const keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, yaw: T3.yaw, ride: BIKERIDE }, W0 = WORLDS[S.open[0]].npcs.slice(), C0 = CRIT.slice();
  const bike = () => T3.group && T3.group.userData.bikeMesh;
  let hour = 12;
  const draw = () => H.hold(hour, () => { DICE.reseed(12345); return draw3d() && !T3.fail ? H.read3() : null; });
  const without = H.without;
  const put = (id, x, y, turn, how) => { const rides = how === 'ridden' || how === 'night'; H.finish(); BIKERIDE = false; hour = how === 'night' ? 23 : 12; bikeAt({ world: id, x, y, dir: BIKETURN[turn] });
    H.stand(id, rides ? x : x + 1, y); dir = BIKETURN[turn]; camSet('3d'); T3.yaw = 0; T3.turn = null; BIKERIDE = rides;
    if (how === 'half') { bikeSwap(true); bikeMount(BIKEONMS / 2); }
    if (how === 'off') { bikeMount({ kind: 'off', from: [x, y], to: [x + 1, y] }); bikeMount(BIKEOFFMS / 2); } };   /* off onto the same side at every spot, so the camera stands the same at each: which side a press picks is sentence 20's */
  const passOff = fn => { const pass = window.t3BodyThrough; try { window.t3BodyThrough = () => {}; return fn(); } finally { window.t3BodyThrough = pass; } };
  const near = (a, b, i) => Math.abs(a[i] - b[i]) <= CLOSE && Math.abs(a[i + 1] - b[i + 1]) <= CLOSE && Math.abs(a[i + 2] - b[i + 2]) <= CLOSE;
  const mask = (a, b) => { const W = T3.renderer.domElement.width, n = a.length / 4, on = new Uint8Array(n), out = []; for (let i = 0; i < n; i++) on[i] = near(a, b, i * 4) ? 0 : 1;
    for (let i = W; i < n - W; i++) if (on[i] && on[i - 1] && on[i + 1] && on[i - W] && on[i + W]) out.push(i); return out; };
  const share = (M, a, b) => { let n = 0; M.forEach(i => { if (near(a, b, i * 4)) n++; }); return M.length ? n / M.length : 0; };
  const glass = () => T3.group.children.filter(o => o.userData && o.userData.glass3 && o.material === o.userData.glass3).length;
  const it = () => (bike() ? [bike()] : []), panes = () => (bike() ? bike().children.slice() : []);
  const him = H.him, bared = () => H.hash(H.bared(draw)), plain = () => H.plain(draw), made = H.made;   /* his own body, and the plain figure in his place: with the page's helpers, above */
  const out = { body: !!BODYON && bodyScreenOK(), bad: [].concat(OUTLBAD, STRUCTBAD).map(f => f.rule + ': ' + f.msg), asked: [], front: {} };
  try {
    if (!out.body) return out;
    for (const turn of S.turns) for (const how of S.hows) {
      put(...S.open, turn, how); const open = draw(); if (!open || !T3.body || !T3.body.visible || !bike()) return Object.assign(out, { err: 'he or the motorbike was not drawn in the open' });
      const bare = without(panes(), draw), MB = mask(bare, without(it(), draw)), MH = mask(open, without(him(), draw)), MP = [...new Set(MB.concat(MH))].filter(i => !near(open, bare, i * 4)), row = { turn, how, n: [MB.length, MH.length, MP.length], open: { glass: glass(), hash: H.hash(open), bared: how === 'parked' ? bared() : null }, spots: {} };
      /* the pass over the street (t3BodyThrough) left out for one frame: away from his parts and the motorbike's own, a pane over the street with them, it changes nothing */
      if (how === 'ridden') { const none = without(panes().concat(it(), him()), draw), flat = passOff(draw);
        const diff = (a, b, i) => a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]; row.open.off = 0; row.open.pane = 0;
        for (let i = 0; i < open.length; i += 4) if (!diff(bare, none, i)) { if (diff(open, bare, i)) row.open.pane++; if (diff(open, flat, i)) row.open.off++; } }
      if (how === 'parked') { row.open.plain = H.hash(plain() || []); row.open.made = made(); }
      if (H.hash(draw()) !== row.open.hash) return Object.assign(out, { err: 'the same frame in the open came out two ways, so its frames measure nothing' });
      Object.keys(S.spots).forEach(k => { put(...S.spots[k], turn, how); const f = draw();
        row.spots[k] = { on: !!bikeRidden(), panes: share(MP, f, open), him: share(MH, f, open), glass: glass(), bared: how === 'parked' ? bared() : null, bike: share(MB, without(panes(), draw), bare) };
        if (how === 'parked') { row.spots[k].plain = H.hash(plain() || []); row.spots[k].made = made(); } });
      out.asked.push(row); }
    /* nearer the camera than he is, over the motorbike: a person, then the animals, a body where the world makes one, a card where not */
    const [id, x, y] = S.open, L = WORLDS[id].npcs, crit = (kind, dx, dy, more) => CRIT.push(Object.assign({ kind, world: id, x: x + dx, y: y + dy, fx: x + dx, fy: y + dy, moving: false, mt: 0, dx: 0, dy: 0, face: 1, home: [x + dx, y + dy], c: kind === 'butterfly' ? '#ff8800' : '#E8C46A' }, more));
    if (S.front) { const MBS = S.turns.map(turn => { put(id, x, y, turn, 'ridden'); draw(); return new Set(mask(without(panes(), draw), without(it(), draw))); });
      /* an animal this world draws as a card stands `pull` nearer the camera than its square says (engine3d.js: every card is drawn a step toward the camera), where a small one is
         seen below the motorbike and covers none of it. So it is stood that much further back, and its card is drawn where its body would be */
      const pull = 0.34, animal = (what, kind, dx, dy, more) => crit(kind, dx, bodyTakes(what) ? dy : dy - pull, more);
      const pictures = B => { const o = []; if (B) { B.traverse(q => { if (q.isSprite && q.visible) o.push(q); }); if (B.userData.bub && B.userData.bub.visible) o.push(B.userData.bub); } return o; };
      const unseen = (list, fn) => { list.forEach(q => { q.material.visible = false; }); try { return fn(); } finally { list.forEach(q => { q.material.visible = true; }); } };   /* whether a bubble is drawn is set again every frame, its material's word is not */
      const bare3 = () => passOff(() => without(it(), draw));   /* the street drawn once, by depth alone, with no motorbike: what each of them covers must not hang on the second drawing being asked */
      const ask = (k, turn, takes, on, add) => { put(id, x, y, turn, 'ridden'); add(); draw(); { const M = T3.group.userData.bikeMeshes, m = bike(); if (m === M.up) { M.up = null; t3Dispose(m); } }   /* they stood there before he got on: his motorbike, its stand folded, is made after them */
        for (let i = 0; i < 3; i++) draw(); const a = draw(), flat = passOff(draw), b = bare3(), stands = on && T3[on[0]] && T3[on[0]].size, B = stands && on[1] && T3[on[1]] ? T3[on[1]].get(CRIT[0]) : null, pic = pictures(B), bb = pic.length ? unseen(pic, bare3) : null;
        put(id, x + 3, y, turn, 'ridden'); put(id, x, y, turn, 'ridden');
        const c = (() => { L.length = 0; CRIT.length = 0; return bare3(); })(), MB = MBS[S.turns.indexOf(turn)], M = mask(b, c).filter(i => MB.has(i)), P = bb ? mask(b, bb).filter(i => MB.has(i)) : [];
        /* in front: as with no motorbike there, or, where a bubble's rim lets a little of it through, as in the street drawn once, by depth alone (`flat`) */
        const over = Q => (Q.length ? Q.filter(i => near(a, b, i * 4) || near(a, flat, i * 4)).length / Q.length : 0), seen = Q => ({ n: Q.length, share: over(Q), truly: share(Q, flat, b) });
        out.front[k] = Object.assign({ body: !!stands, takes: !!takes, bubble: on && on[1] ? seen(P) : null }, seen(M)); };
      const stand = npc => () => { L.push({ key: 'thru', npc, q: [], x, y: y + 0.75, fx: x, fy: y + 0.75, hx: x, hy: y + 0.75, still: true, wnext: Infinity, mv: null, mt: 0, face: 1 }); };
      ask('card', 0, false, null, stand('bkstill')); const who = [...PEOPLEON].find(k => typeof NPCLOOK === 'object' && NPCLOOK[k]); if (who) ask('person', 0, true, ['peopleShown'], stand(who));
      ask('dog', 0, bodyTakes('dog'), ['dogShown'], () => animal('dog', 'beagle', 0, 0.75));
      ask('dog by its side', 1, bodyTakes('dog'), ['dogShown', 'dogOn'], () => animal('dog', 'beagle', 0.05, 0.85)); ask('cat', 1, bodyTakes('cat'), ['dogShown', 'dogOn'], () => animal('cat', [...CATK][0], 0, 0.45));
      ask('pigeon', 0, bodyTakes('pigeon'), ['birdShown', 'birdOn'], () => animal('pigeon', 'pigeon', 0, 0.5)); ask('butterfly', 0, bodyTakes('butterfly'), ['birdShown', 'birdOn'], () => animal('butterfly', 'butterfly', 0, 0.75));
      ask('parrot', 0, bodyTakes('parrot'), ['loroShown', 'loroOn'], () => animal('parrot', 'loro', 0, 0.4, { coat: Object.keys(LOROCOAT)[0], perchAt: [0.45, 0.2] })); }
    if (S.foot) { out.foot = {}; [['beagle', 0.75], [[...CATK][0], 0.45], ['pigeon', 0.5], ['butterfly', 0.75]].forEach(([k, d]) => { put(id, x, y, 0, 'parked'); crit(k, 1, d); draw(); const q = draw(), p = plain(), z = bared(); CRIT.length = 0; out.foot[k] = { on: H.hash(q), bared: z, off: H.hash(draw()), plain: H.hash(p || []), plainOff: H.hash(plain() || []), made: made() }; }); }
    return out;
  } finally { WORLDS[S.open[0]].npcs.length = 0; W0.forEach(n => WORLDS[S.open[0]].npcs.push(n)); CRIT.length = 0; C0.forEach(c => CRIT.push(c)); H.finish(); BIKEHERE = undefined; BIKERIDE = keep.ride;
    world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; dir = keep.dir; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* in a page (sentence 13, ride step 7): him on the square west of the motorbike parked at d, built in 3D at noon; for each height
   of his body, the motorbike ridden (BIKERIDE set on by hand: nothing turns it on until step 8) and the frame drawn: where his
   hips are, against the seat the library gives, turned as the bike is; then set off again and drawn: his body back where he
   stands, and the frame the same as before it was ridden */
function seatOf([d, heights]) {
  const H = window.__B3; H.prep(); const keep = { world, px, py, fx, fy, cam: camMode, moving, held, yaw: T3.yaw, body: look.body, ride: BIKERIDE };
  /* worked out here from the way it faces, not by the engine's turn: the seat `st[2]` along that way, `st[0]` to its left (the
     bike's +x is its left, as a person's is), and he faces that way (a body faces +z at no turn, as the bike's front does) */
  const st = SHAPES.motorbike.points.seat, v = DIRS[BIKETURN[d.turn]], a = Math.atan2(v[0], v[1]);
  const want = [d.x + 0.5 + st[2] * v[0] + st[0] * v[1], st[1], d.y + 0.5 + st[2] * v[1] - st[0] * v[0]];
  const frame = () => { T3.renderer.render(T3.scene, T3.cam); const px = H.read3(); return px ? H.hash(px) : null; };
  const hips = () => { const B = T3.body; if (!B || !B.visible) return null; const p = B.userData.joints.hips.getWorldPosition(new THREE.Vector3());
    return { x: p.x, y: p.y, z: p.z, turn: B.rotation.y, bx: B.position.x, bz: B.position.z }; };
  /* his feet against the footpegs (sentence 18, ride step 18): each peg the library gives, carried through the drawn motorbike's
     own place and turn (T3.group.userData.bikeMesh), in world space; his ankle over it, the lowest point of his shoe on that
     side (the parts he wears as `shoe`, hung on that ankle), how far his leg reaches at all, and how far his hip is from the peg;
     and his knee's bend, read off the three joints (180 is straight) */
  const feet = () => { const B = T3.body, m = T3.group && T3.group.userData.bikeMesh; if (!B || !B.visible || !m) return null; const J = B.userData.joints, o = {};
    m.updateMatrixWorld(true); B.updateMatrixWorld(true);
    ['l', 'r'].forEach(s => { const g = m.localToWorld(new THREE.Vector3(...SHAPES.motorbike.points['peg_' + s])), w = v => v.getWorldPosition(new THREE.Vector3());
      const an = w(J['ankle_' + s]), kn = w(J['knee_' + s]), hp = w(J['upleg_' + s]), sc = B.scale.y || 1; let sole = Infinity;
      J['ankle_' + s].traverse(q => { if (q.isMesh && q.userData && q.userData.wears === 'shoe') sole = Math.min(sole, new THREE.Box3().setFromObject(q).min.y); });
      const a = kn.clone().sub(hp), b = an.clone().sub(kn);
      o[s] = { sole, across: Math.hypot(an.x - g.x, an.z - g.z), up: sole - g.y, reach: (J['knee_' + s].position.length() + J['ankle_' + s].position.length()) * sc, need: hp.distanceTo(g),
        knee: 180 - a.angleTo(b) * 180 / Math.PI }; });
    return o; };
  /* the side stand (sentence 19, his yes of 2026-12-21): the motorbike in the scene, how many there are, and whether it is the
     library's motorbike with its stand folded up (motorbike({..., stand: "up"})) or down (as parked), each built here by t3MeshOf
     as sentence 2 builds it, its materials taken off the hour's list again; and how far the folded stand's lowest point is above
     the floor, its parts (tagged "stand") baked alone */
  const cw = SHAPES.motorbike.colourways.find(c => c && c.name === bikeAt().way), refOf = o => { const n0 = T3.tintables.length;
    const m = t3MeshOf(SHAPES.motorbike(o), { bike: true, way: cw.name }, { world: d.world, x: d.x, y: d.y }); T3.tintables.splice(n0); return m.geometry.attributes.position.array; };
  const refUp = refOf({ ...cw, stand: 'up' }), refDown = refOf(cw), eq = (a, b) => !!a && a.length === b.length && a.every((v, i) => v === b[i]);
  const sp = t3BakeParts(SHAPES.motorbike({ ...cw, stand: 'up' }).filter(q => q.part === 'stand'), h => h).pos; let standLow = Infinity; for (let i = 1; i < sp.length; i += 3) standLow = Math.min(standLow, sp[i]);
  const stand = () => { const M = H.tagged(T3.scene), g = M[0] && M[0].geometry && M[0].geometry.attributes.position.array; return { n: M.length, up: eq(g, refUp), down: eq(g, refDown) }; };
  /* his hands against the grips (sentence 17, ride step 18): each wrist, and each grip the library gives carried through the drawn
     motorbike's own place and turn (T3.group.userData.bikeMesh), in world space; and how far each arm can reach at all. And which
     way each elbow is bent: from the middle of the line from his shoulder to his wrist to his elbow, in his own frame (his +x is
     his left, +y up, +z the way he faces), how far it lies out from his middle (`out`, toward his left for the left arm and his
     right for the right) and how far below that middle (`down`); an elbow out and down has both above 0 */
  const hands = () => { const B = T3.body, m = T3.group && T3.group.userData.bikeMesh; if (!B || !B.visible || !m) return null; const J = B.userData.joints, o = arms();
    m.updateMatrixWorld(true); B.updateMatrixWorld(true);
    ['l', 'r'].forEach(s => { const w = J['wrist_' + s].getWorldPosition(new THREE.Vector3()), g = m.localToWorld(new THREE.Vector3(...SHAPES.motorbike.points['grip_' + s]));
      const sh = J['shoulder_' + s].getWorldPosition(new THREE.Vector3()), sc = B.scale.y || 1, sd = s === 'l' ? 1 : -1;
      const el = B.worldToLocal(J['elbow_' + s].getWorldPosition(new THREE.Vector3())).sub(B.worldToLocal(sh.clone().add(w).multiplyScalar(0.5))).multiplyScalar(sc);
      Object.assign(o[s], { off: Math.abs(H.grasp(B, m, s)), reach: (J['elbow_' + s].position.length() + J['wrist_' + s].position.length()) * sc, need: sh.distanceTo(g), out: el.x * sd, down: -el.y }); });
    return o; };
  /* how he holds himself, read off his joints in world space (sentence 17): his lean, the way from his spine's joint up to his neck's
     turned forward from upright, in degrees, toward the way he faces (backward below 0); his hips' and his head's own turn forward,
     read the same way off the way each joint's own up points (tilt, look); and for each arm, the angle at the elbow
     between his upper arm and his forearm (180 straight), and how far his wrist is from straight under his shoulder */
  const arms = () => { const B = T3.body; if (!B || !B.visible) return null; const J = B.userData.joints, deg = r => r * 180 / Math.PI, P = n => J[n].getWorldPosition(new THREE.Vector3());
    B.updateMatrixWorld(true); const up = P('neck').sub(P('spine')), fw = new THREE.Vector3(Math.sin(B.rotation.y), 0, Math.cos(B.rotation.y)), fwd = v => deg(Math.atan2(v.dot(fw), v.y)), upOf = n => new THREE.Vector3(0, 1, 0).applyQuaternion(J[n].getWorldQuaternion(new THREE.Quaternion()));
    const o = { lean: fwd(up), tilt: fwd(upOf('hips')), look: fwd(upOf('head')) };
    ['l', 'r'].forEach(s => { const sh = P('shoulder_' + s), el = P('elbow_' + s), w = P('wrist_' + s);
      o[s] = { elbow: deg(sh.clone().sub(el).angleTo(w.clone().sub(el))), hang: deg(w.clone().sub(sh).angleTo(new THREE.Vector3(0, -1, 0))) }; });
    return o; };
  if (!BODYON) return { nobody: true };   /* a world that takes no body for him (BODYTAKE) draws his card: there is nothing to seat */
  try { const out = [];
    for (const h of heights) { look.body = Object.assign({}, keep.body || {}, { height: h }); BIKERIDE = false;
      if (!H.build3(d.world, d.x - 1, d.y, 0, 12)) return { err: 'the 3D camera did not draw ' + d.world };
      const off0 = H.hold(12, () => { draw3d(); return { at: hips(), f: frame(), arms: arms() }; });
      BIKERIDE = true; const on = H.hold(12, () => { draw3d(); return { at: hips(), f: frame(), ridden: !!bikeRidden(), feet: feet(), stand: stand(), hands: hands() }; });
      BIKERIDE = false; const off1 = H.hold(12, () => { draw3d(); return { at: hips(), f: frame(), feet: feet(), stand: stand(), arms: arms() }; });
      out.push({ h, off0, on, off1 }); }
    /* the spare motorbike disposed with its scene (sentence 19): the scene built again (t3Invalidate, then a frame) while he rides,
       and the parked mesh held aside (grp.userData.bikeMeshes) is disposed as the old scene is let go; built again once he is off,
       and so is the folded one. How many times each one's geometry heard `dispose`, or null when there was no spare to watch */
    const spare = () => { const M = T3.group && T3.group.userData.bikeMeshes, s = M && (M.down.parent === T3.group ? M.up : M.down); if (!s) return null;
      let n = 0; s.geometry.addEventListener('dispose', () => { n++; }); t3Invalidate(); H.hold(12, () => draw3d()); return n; };
    BIKERIDE = true; H.hold(12, () => draw3d()); const spareOn = spare();
    H.hold(12, () => draw3d()); BIKERIDE = false; H.hold(12, () => draw3d()); const spareOff = spare();
    /* set on, and asked in every other world: ridden in none, since the motorbike is parked in this one alone */
    BIKERIDE = true; const elsewhere = Object.keys(WORLDS).filter(id => { world = id; return id !== d.world && !!bikeRidden(); }); BIKERIDE = false;
    return { want, turn: a, out, stand: [d.x - 1 + 0.5, d.y + 0.5], elsewhere, standLow, spare: { on: spareOn, off: spareOff } };
  } finally { BIKERIDE = keep.ride; look.body = keep.body; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* in a page (sentence 25): what of his body goes into the motorbike he sits on, and what the pose leaves behind. `clear` answers,
   for each part of the motorbike asked for by its tag (its stripe by the end it is on), how deep the deepest point of his body is in
   it, in squares, below 0 the gap that is left at the least, and what he wears there: each part drawn by the library, one convex
   piece, as the flat faces it is drawn with; every triangle of his body, where it is drawn in the motorbike's own frame, asked at
   points spread over it (6 along each edge). `whose` keeps to his trunk, or to his hands. `past`: how far the front of his trunk
   reaches past the back of the handlebar where the bar runs, the side toward him (below 0 the gap left): the bar is a rod thinner than a
   finger, so how deep a point is in it says little once the cloth is halfway through; every triangle is cut to the bar's width and height
   and its furthest corner read, so nothing hangs on the points asked. `wears`: his whole body as numbers, every piece's corners and how it lies on its joint,
   so a body can be held to another corner by corner */
function poseKit() {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const faces = q => { const p = t3BakeParts([q], h => h).pos, F = [], c = V3(0, 0, 0); for (let i = 0; i < p.length; i += 3) c.add(V3(p[i], p[i + 1], p[i + 2])); c.multiplyScalar(3 / p.length);
    const box = new THREE.Box3(); for (let i = 0; i < p.length; i += 3) box.expandByPoint(V3(p[i], p[i + 1], p[i + 2]));
    for (let i = 0; i < p.length; i += 9) { const a = V3(p[i], p[i + 1], p[i + 2]), n = V3(p[i + 3], p[i + 4], p[i + 5]).sub(a).cross(V3(p[i + 6], p[i + 7], p[i + 8]).sub(a)); if (n.length() < 1e-10) continue;
      n.normalize(); if (n.dot(c.clone().sub(a)) > 0) n.negate(); F.push([n.x, n.y, n.z, n.dot(a)]); } return { F, box }; };
  const name = q => q.part === 'stripe' ? (q.z < 0 ? 'stripe behind' : 'stripe in front') : q.part;
  const clear = (tags, whose) => { const B = T3.body, m = T3.group.userData.bikeMesh; B.updateMatrixWorld(true); m.updateMatrixWorld(true); const inv = m.matrixWorld.clone().invert(), T = [], out = {};
    B.traverseVisible(o => { if (!o.isMesh || !o.userData.wears) return; const trunk = /^(hips|spine)$/.test(o.parent.name); if (whose && whose !== (trunk ? 'trunk' : /^wrist_/.test(o.parent.name) ? 'hand' : 'limb')) return; const P = o.geometry.attributes.position, I = o.geometry.index, M = inv.clone().multiply(o.matrixWorld), v = [];
      for (let i = 0; i < P.count; i++) v.push(V3().fromBufferAttribute(P, i).applyMatrix4(M)); const n = I ? I.count : P.count, at = i => v[I ? I.getX(i) : i];
      for (let i = 0; i < n; i += 3) T.push([at(i), at(i + 1), at(i + 2), o.userData.wears, trunk]); });
    SHAPES.motorbike({ ...SHAPES.motorbike.colourways[0], stand: 'up' }).filter(q => tags.includes(name(q))).forEach(q => { const { F, box } = faces(q), near = box.clone().expandByScalar(0.06), t = new THREE.Box3(); const arm = /^(grip|mirror)/.test(q.part); let deep = -0.06, who = null;
      T.forEach(([a, b, c, w, trunk]) => { if (arm && !trunk && whose !== 'hand') return; if (!t.setFromPoints([a, b, c]).intersectsBox(near)) return;
        for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6 - i; j++) { const u = i / 6, k = j / 6, l = 1 - u - k, x = a.x * u + b.x * k + c.x * l, y = a.y * u + b.y * k + c.y * l, z = a.z * u + b.z * k + c.z * l; let g = -9;
          for (const f of F) { const s = f[0] * x + f[1] * y + f[2] * z - f[3]; if (s > g) { g = s; if (-g < deep) break; } } if (-g > deep) { deep = -g; who = w; } } });
      const k = name(q); if (!out[k] || deep > out[k].deep) out[k] = { deep: +deep.toFixed(4), who }; });
    return out; };
  const past = () => { const B = T3.body, m = T3.group.userData.bikeMesh; B.updateMatrixWorld(true); m.updateMatrixWorld(true); const inv = m.matrixWorld.clone().invert(); let far = -Infinity, who = null;
    const bar = SHAPES.motorbike({ ...SHAPES.motorbike.colourways[0], stand: 'up' }).filter(q => q.part === 'handlebar').map(q => faces(q).box).sort((a, b) => (b.max.x - b.min.x) - (a.max.x - a.min.x))[0]; if (!bar) return null;   /* the part of it that runs across, grip to grip */
    const sides = [['x', 1, bar.min.x], ['x', -1, -bar.max.x], ['y', 1, bar.min.y], ['y', -1, -bar.max.y]];
    B.traverseVisible(o => { if (!o.isMesh || !o.userData.wears || !/^(hips|spine)$/.test(o.parent.name)) return; const P = o.geometry.attributes.position, I = o.geometry.index, M = inv.clone().multiply(o.matrixWorld), v = [];
      for (let i = 0; i < P.count; i++) v.push(V3().fromBufferAttribute(P, i).applyMatrix4(M)); const n = I ? I.count : P.count, at = i => v[I ? I.getX(i) : i];
      for (let i = 0; i < n; i += 3) { let Q = [at(i), at(i + 1), at(i + 2)]; sides.forEach(([k, s, e]) => { const f = p => s * p[k] - e, c = []; Q.forEach((a, j) => { const b = Q[(j + 1) % Q.length], g = f(a), h = f(b); if (g >= 0) c.push(a); if ((g >= 0) !== (h >= 0)) c.push(a.clone().lerp(b, g / (g - h))); }); Q = c; });
        Q.forEach(p => { if (p.z > far) { far = p.z; who = o.userData.wears; } }); } });
    return who ? { far: +(far - bar.min.z).toFixed(4), who } : null; };
  const wears = B => { const o = []; B.updateMatrixWorld(true); const inv = B.matrixWorld.clone().invert(), r = v => +v.toFixed(6); let n = 0;
    B.traverse(q => { if (!q.isMesh || !q.userData.wears) return; const g = q.geometry, e = /^elbow_/.test(q.parent.name) && g.type === 'CapsuleGeometry' ? -g.parameters.height / 2 - 1e-7 : null; let h = 0x811c9dc5, w = h, kept = 0;   /* w: a forearm's the same but for the round end past the wrist */
      ['position', 'normal', 'uv', 'color'].forEach(k => { const a = g.attributes[k]; if (a) for (let i = 0; i < a.array.length; i++) { const c = Math.round(a.array[i] * 1e6); h = Math.imul(h ^ c, 16777619) >>> 0; if (e !== null && g.attributes.position.getY(Math.floor(i / a.itemSize)) >= e) { kept++; w = Math.imul(w ^ c, 16777619) >>> 0; } } });
      if (e !== null && !kept) throw new Error('no corner of the forearm down to the wrist was read, so nothing holds it');
      if (g.index) for (let i = 0; i < g.index.count; i++) { h = Math.imul(h ^ g.index.getX(i), 16777619) >>> 0; w = Math.imul(w ^ g.index.getX(i), 16777619) >>> 0; }
      o.push(q.parent.name + ' ' + q.userData.wears + ' ' + (n++) + ' ' + h.toString(16) + ' ' + inv.clone().multiply(q.matrixWorld).elements.map(r).join(',') + (e === null ? '' : ' ' + w.toString(16))); });
    return o; };
  return { clear, past, wears };
}
function poseOf([d, S]) {
  const H = window.__B3; H.prep(); const K = window.__POSE, keep = { world, px, py, fx, fy, cam: camMode, moving, held, yaw: T3.yaw, look: JSON.stringify(look), ride: BIKERIDE }, out = { sat: [], foot: null, swap: null, mem: null };
  if (!BODYON) return { nobody: true };
  const dress = (h, o) => { const l = JSON.parse(keep.look); Object.keys(look).forEach(k => { delete look[k]; }); Object.assign(look, l, o || {}); look.body = Object.assign({}, l.body || {}, { height: h }, o && o.body || {}); };
  const go = ride => { BIKERIDE = ride; H.hold(12, () => { draw3d(); }); }, apron = OUTFITON.has('apron');
  /* on foot, standing and then in the middle of a step */
  const onFoot = () => { go(false); const a = K.wears(T3.body); moving = true; T3.body.userData.phase = 1; go(false); const b = K.wears(T3.body); moving = false; T3.body.userData.phase = 0; go(false); return a.concat(b); };
  try { OUTFITON.add('apron');
    BIKERIDE = false; if (!H.build3(d.world, d.x - 1, d.y, 0, 12)) return { err: 'the 3D camera did not draw ' + d.world };
    for (const h of S.heights) { dress(h); go(true); if (!bikeRidden() || !T3.body || !T3.body.visible) return { err: 'at height ' + h + ' he was not drawn riding' }; out.sat.push({ h, clear: K.clear(S.tags), than: K.clear(S.than, 'trunk'), hold: K.clear(S.hold, 'hand'), past: K.past() }); }
    { const [h, o] = S.wide; dress(h, o); go(true); out.wide = K.clear(['tail']).tail || null; }
    /* on foot: each body made anew, stood and in the middle of a step, one that never rode; ridden, got off, and the same body asked
       again; and how many geometries the graphics card holds before and after, so nothing is left there */
    out.foot = S.looks.map(([h, o]) => { dress(h, o); go(false); if (T3.body) T3.body.userData.key = ''; const a = onFoot(), made = []; T3.body.traverse(q => { if (q.isMesh) made.push(q.geometry); });
      const n0 = T3.renderer.info.memory.geometries, b0 = T3.body; go(true); const on = K.wears(T3.body), bent = on.filter((v, i) => v.split(' ')[3] !== a[i].split(' ')[3]).map(v => v.split(' ').slice(0, 2).join(' ')); const b = onFoot(), same = []; T3.body.traverse(q => { if (q.isMesh) same.push(q.geometry); });
      return { a, b, bent, body: T3.body === b0, own: made.length === same.length && made.every((g, i) => g === same[i]), n: [n0, T3.renderer.info.memory.geometries] }; });
    /* his clothes changed while he rides (a body made again): the new one seated as one that got on in those clothes, and off again as
       one that never rode in them, nothing left on the graphics card */
    if (S.swap) { const [h, o, o2] = S.swap; dress(h, o2); go(false); const bare = K.wears(T3.body), n0 = T3.renderer.info.memory.geometries; go(true); const got = K.wears(T3.body); go(false);
      dress(h, o); go(false); go(true); dress(h, o2); go(true); const swapped = K.wears(T3.body), clear = K.clear(S.tags); go(false);
      out.swap = { same: JSON.stringify(got) === JSON.stringify(swapped), off: JSON.stringify(bare) === JSON.stringify(K.wears(T3.body)), clear, n: [n0, T3.renderer.info.memory.geometries], worn: [...new Set(swapped.map(v => v.split(' ')[1]))] }; }
    return out;
  } finally { if (!apron) OUTFITON.delete('apron'); if (T3.body) T3.body.userData.key = ''; BIKERIDE = keep.ride; Object.keys(look).forEach(k => { delete look[k]; }); Object.assign(look, JSON.parse(keep.look)); world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* in a page (sentence 25): getting on from its left and off again at each height, frame by frame (16 ms), as the game's loop runs
   the movement: from one frame to the next, how far any of his joints goes and how far the outline of his trunk does (the furthest
   his trunk reaches in each of 26 directions), kept frame by frame (the first is the frame after he presses, the last the one after its
   end); and how deep his body goes into the parts asked for meanwhile, every other frame */
function poseMove([d, S]) {
  const H = window.__B3; H.prep(); const K = window.__POSE, keep = { world, px, py, fx, fy, cam: camMode, moving, held, dir, yaw: T3.yaw, look: JSON.stringify(look), ride: BIKERIDE }, out = [];
  if (!BODYON) return { nobody: true };
  const D = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) D.push(new THREE.Vector3(x, y, z).normalize());
  const read = () => { const B = T3.body, J = B.userData.joints, P = Object.keys(J).map(n => J[n].getWorldPosition(new THREE.Vector3())), far = D.map(() => -Infinity), v = new THREE.Vector3(); B.updateMatrixWorld(true);
    [J.spine, J.hips].forEach(j => j.children.forEach(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); D.forEach((q, k) => { const s = v.dot(q); if (s > far[k]) far[k] = s; }); } }));
    return { P, far }; };
  const step = (a, b) => ({ joint: Math.max(...a.P.map((p, i) => p.distanceTo(b.P[i]))), trunk: Math.max(...a.far.map((f, i) => Math.abs(f - b.far[i]))) });
  const draw = () => H.hold(12, () => { draw3d(); });
  try {
    for (const h of S.heights) { Object.assign(look, JSON.parse(keep.look)); look.body = Object.assign({}, look.body || {}, { height: h }); const row = { h };
      BIKEHERE = undefined; BIKERIDE = false; const f = DIRS[BIKETURN[d.turn]]; if (!H.build3(d.world, d.x + f[1], d.y - f[0], 0, 12)) return { err: 'the 3D camera did not draw ' + d.world }; draw();
      for (const kind of ['on', 'off']) { const r = { steps: [], deep: {} }; let a = read(), n = 0; if (bikeSwap(true) !== kind) return { err: 'at height ' + h + ' he could not get ' + kind }; fx = px; fy = py;
        draw(); let b = read(); r.steps.push(step(a, b)); a = b;
        while (bikeMount() && n++ < 200) { bikeMount(16); draw(); b = read(); r.steps.push(step(a, b));
          if (n % 2 === 0) { const c = K.clear(S.tags); Object.keys(c).forEach(k => { if (!r.deep[k] || c[k].deep > r.deep[k].deep) r.deep[k] = { deep: c[k].deep, who: c[k].who, n }; }); } a = b; }
        draw(); r.steps.push(step(a, read())); row[kind] = r; }
      out.push(row); }
    return { out };
  } finally { H.finish(); BIKEHERE = undefined; BIKERIDE = keep.ride; Object.keys(look).forEach(k => { delete look[k]; }); Object.assign(look, JSON.parse(keep.look)); world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; dir = keep.dir; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* in a page: every world of the pack as it ships, built in 3D with him on its first tile a person may stand on, at noon and at
   22:00, each frame drawn twice; and what the group holds. With `aside`, the tiles whose shape says a part the base's engine never
   learned (setAside, test/lib/unread.js) are hidden in the frames and left out of what the group holds, and `ids` the worlds asked */
function packOf([aside, ids]) {
  const H = window.__B3; H.prep(); const W = {}, keep = { world, px, py, fx, fy, cam: camMode, moving, held, yaw: T3.yaw };
  try {
    for (const id of ids || Object.keys(WORLDS)) { let s = null; const w = WORLDS[id];
      for (let y = 0; y < w.H && !s; y++) for (let x = 0; x < w.W && !s; x++) if (H.free(id, x, y) && !(typeof shutToPeople === 'function' && shutToPeople(w.grid[y][x]))) s = [x, y];
      if (!s) { W[id] = { err: 'no tile to stand on' }; continue; }
      const out = aside && aside.out[id] ? () => window.__NEWPARTS.of(id, aside) : null;
      /* what is said of them is asked at each hour, of the very mesh drawn at it and before it is hidden */
      const one = hour => { let told = null; const a = H.shot3(id, s[0], s[1], 0, hour, false, out && (() => { told = window.__NEWPARTS.told(id, aside); return out(); })), b = H.shot3(id, s[0], s[1], 0, hour, false, out);
        return a && b ? { h: H.hash(a.px), again: H.hash(b.px), colours: H.colours(a.px), calls: a.calls, told } : { err: 'drew nothing' }; };
      const noon = one(12), night = one(22), G = [], gone = new Set(); if (out) out().forEach(m => m.traverse(o => gone.add(o))); T3.group.traverse(o => { if (o !== T3.group && !gone.has(o)) G.push(H.sig(o)); });
      W[id] = { noon, night, G, tint: T3.tintables.length, bikes: H.tagged(T3.scene).length }; }
    return { W, declared: typeof BIKEAT !== 'undefined', at: typeof BIKEPARK === 'object' ? BIKEPARK.at : 'none' };
  } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* in a page with a motorbike parked: sentences 2, 3, 4, 5 (glass), 6 and 8, asked of the motorbike itself */
function bikeOf(o) {
  const H = window.__B3, R = [], said = [], cost = {}; H.prep();
  const keep = { world, px, py, fx, fy, cam: camMode, moving, held, yaw: T3.yaw }, nm = o.name, id = o.d.world, X = o.d.x, Y = o.d.y, [hx, hy] = o.spot;
  const json = v => JSON.stringify(v);
  try {
    /* what the boot parked, and that it was parked at all: or nothing here was asked */
    const at = BIKEPARK.at, want = Object.assign({}, o.d, { way: o.way });
    if (json(at) !== json(want)) { R.push(nm + ': BIKEPARK.at is ' + json(at) + ', and the page parks ' + json(want) + ', so nothing was asked of it'); return { R, said, cost }; }
    if (!H.build3(id, hx, hy, 0, 12)) { R.push(nm + ': the 3D camera did not draw ' + id); return { R, said, cost }; }
    /* ── 2 · ONE MESH, THE LIBRARY'S ── */
    const M = H.tagged(T3.group), inScene = H.tagged(T3.scene);
    if (M.length !== 1 || inScene.length !== 1) { R.push(nm + ': ' + id + '\'s 3D group holds ' + M.length + ' thing(s) tagged as the motorbike (' + inScene.length + ' in the whole scene), and it holds exactly one'); if (!M.length) return { R, said, cost }; }
    const b = M[0], u = b.userData;
    if (json(Object.keys(u).filter(k => !/^(solid3|glass3)$/.test(k)).sort()) !== json(['bike', 'way']) || u.bike !== true || u.way !== o.way) R.push(nm + ': the motorbike is tagged ' + json(u) + ', and it is tagged {bike:true, way:' + json(o.way) + '}');
    if (b.parent !== T3.group) R.push(nm + ': the motorbike is not a child of the world\'s own group');
    if (!b.isMesh) R.push(nm + ': the motorbike is a ' + b.type + ', and it is one mesh');
    const lib = SHAPES.motorbike, cw = lib.colourways.find(c => c && c.name === o.way), parts = lib(cw);
    const n0 = T3.tintables.length, ref = t3MeshOf(parts, { bike: true, way: o.way }, { world: id, x: X, y: Y }); T3.tintables.splice(n0);
    const same = (got, wantG, what) => { const a = got && got.attributes;
      for (const k of ['position', 'normal', 'color']) { const g = a && a[k] && a[k].array, w = wantG.attributes[k].array;
        if (!g || g.length !== w.length) return what + ': its ' + k + 's are ' + (g ? g.length / 3 : 'not') + ' corners, and the library\'s motorbike built by t3MeshOf is ' + w.length / 3;
        for (let j = 0; j < w.length; j++) if (g[j] !== w[j]) return what + ': its ' + k + ' ' + Math.floor(j / 3) + ' is ' + g[j] + ', and the library\'s motorbike built by t3MeshOf says ' + w[j]; }
      return null; };
    { const e = b.isMesh ? same(b.geometry, ref.geometry, nm + ': the motorbike\'s mesh') : null; if (e) R.push(e); }
    const alphas = [...new Set(parts.filter(q => q.a < 1).map(q => q.a))];
    if (b.children.length !== ref.children.length || b.children.length !== alphas.length) R.push(nm + ': the motorbike has ' + b.children.length + ' child(ren), and the library\'s parts say ' + alphas.length + ' pane(s) of glass, one child each');
    b.children.forEach(k => { const ku = k.userData || {}, rk = ref.children.find(q => q.userData.a === ku.a);
      if (!ku.glass || !rk) { R.push(nm + ': a child of the motorbike is tagged ' + json(ku) + ', and its only children are its glass'); return; }
      const e = same(k.geometry, rk.geometry, nm + ': the motorbike\'s glass of alpha ' + ku.a); if (e) R.push(e);
      if (!(k.material.transparent && k.material.opacity === ku.a && k.material.depthWrite === false)) R.push(nm + ': the motorbike\'s glass is drawn at opacity ' + k.material.opacity + (k.material.transparent ? '' : ', not see-through') + ', and it is drawn as t3MeshBuild draws glass');
      if (k.position.lengthSq() || k.rotation.y || k.scale.x !== 1) R.push(nm + ': the motorbike\'s glass is moved, turned or scaled inside it'); });
    ref.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) q.material.dispose(); });
    /* ── 3 · WHERE IT STANDS ── */
    const near = (p, q) => Math.abs(p - q) < 1e-9;
    if (!near(b.position.x, X + 0.5) || !near(b.position.y, 0) || !near(b.position.z, Y + 0.5)) R.push(nm + ': the motorbike stands at (' + [b.position.x, b.position.y, b.position.z].join(', ') + '), and it stands at the middle of its square, (' + (X + 0.5) + ', 0, ' + (Y + 0.5) + ')');
    if (b.rotation.x || b.rotation.z || b.scale.x !== 1 || b.scale.y !== 1 || b.scale.z !== 1) R.push(nm + ': the motorbike is tipped or scaled (' + [b.rotation.x, b.rotation.z] + ' / ' + b.scale.toArray() + '), and it is only turned about the upright');
    if (!b.matrixAutoUpdate || !(b.matrixWorld.determinant() > 0)) R.push(nm + ': the motorbike is drawn through a matrix of its own (determinant ' + b.matrixWorld.determinant().toFixed(3) + '), and it is only turned about the upright, never mirrored');
    b.updateMatrixWorld(true); let lo = Infinity; const v = new THREE.Vector3();
    b.traverse(q => { const p = q.geometry && q.geometry.attributes.position; if (!p) return; for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(q.matrixWorld); if (v.y < lo) lo = v.y; } });
    if (!(Math.abs(lo) < 1e-3)) R.push(nm + ': the motorbike\'s lowest point is at ' + lo.toFixed(4) + ', and its wheels stand on the floor, 0');
    const f = new THREE.Vector3(...lib.front).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion())), F = o.face, d = DIRS[BIKETURN[o.d.turn]];
    if (json(d) !== json(F)) R.push(nm + ': DIRS[BIKETURN[' + o.d.turn + ']] is ' + json(d) + ', and turn ' + o.d.turn + ' faces ' + json(F));
    if (Math.abs(f.x - F[0]) > 1e-3 || Math.abs(f.y) > 1e-3 || Math.abs(f.z - F[1]) > 1e-3) R.push(nm + ': the motorbike\'s front points along (' + [f.x, f.y, f.z].map(n => n.toFixed(3)).join(', ') + '), and turn ' + o.d.turn + ' points it along (' + F[0] + ', 0, ' + F[1] + '), ' + BIKETURN[o.d.turn]);
    /* ── 4 · LIT BY THE HOUR, AND NOTHING LIT OF ITS OWN ── */
    const mats = []; b.traverse(q => { if (q.material) [].concat(q.material).forEach(m => mats.push(m)); });
    mats.forEach(m => { if (!m.isMeshLambertMaterial) R.push(nm + ': a material of the motorbike is a ' + m.type + ', and it is lit as the street is, a MeshLambertMaterial: nothing of it is lit of its own (step 15)');
      const n = T3.tintables.filter(t => t === m).length; if (n !== 1) R.push(nm + ': a ' + m.type + ' of the motorbike is in T3.tintables ' + n + ' time(s), and it is there once, so the hour washes it'); });
    const street = T3.tintables.find(m => mats.indexOf(m) < 0);
    [12, 22].forEach(hr => { H.hold(hr, () => t3Light());
      if (hr === 22 && T3.tint.r === 1 && T3.tint.g === 1 && T3.tint.b === 1) R.push(nm + ': the clock at 22:00 left the hour\'s wash white, so the night was not asked');
      if (street && !street.color.equals(T3.tint)) R.push(nm + ': at ' + hr + ':00 the street\'s own materials are not washed by the hour, so the motorbike was held to nothing');
      mats.forEach(m => { if (!m.color.equals(T3.tint)) R.push(nm + ': at ' + hr + ':00 a material of the motorbike is #' + m.color.getHexString() + ', and the street\'s are #' + T3.tint.getHexString()); }); });
    /* its own pixels: the frame with it and with it hidden, at noon and at 22:00, each drawn twice */
    const shots = {}; for (const [k, hr, hide] of [['noon', 12, false], ['noonHid', 12, true], ['night', 22, false], ['nightHid', 22, true]]) {
      const a = H.shot3(id, hx, hy, 0, hr, hide), a2 = H.shot3(id, hx, hy, 0, hr, hide);
      if (!a || !a2) { R.push(nm + ': the 3D camera drew no frame at ' + hr + ':00'); return { R, said, cost }; }
      if (H.hash(a.px) !== H.hash(a2.px)) R.push(nm + ': the frame at ' + hr + ':00' + (hide ? ' with the motorbike hidden' : '') + ' is drawn two ways with nothing changed, so it measures nothing');
      shots[k] = a; }
    const A = shots.noon.px, Bh = shots.noonHid.px, N = shots.night.px; let mask = 0, diff = 0, lumA = 0, lumN = 0, blA = 0, blN = 0;
    for (let j = 0; j < A.length; j += 4) { if (A[j] === Bh[j] && A[j + 1] === Bh[j + 1] && A[j + 2] === Bh[j + 2]) continue; mask++;
      if (N[j] !== A[j] || N[j + 1] !== A[j + 1] || N[j + 2] !== A[j + 2]) diff++;
      lumA += A[j] * 0.299 + A[j + 1] * 0.587 + A[j + 2] * 0.114; lumN += N[j] * 0.299 + N[j + 1] * 0.587 + N[j + 2] * 0.114; blA += A[j + 2] - A[j]; blN += N[j + 2] - N[j]; }
    if (mask < 20) R.push(nm + ': the motorbike changes ' + mask + ' pixel(s) of the frame at noon, him beside it, so it is not in the picture');
    else { if (diff / mask < 0.95) R.push(nm + ': at 22:00 only ' + diff + ' of the motorbike\'s ' + mask + ' pixels differ from noon, and the hour washes it as it washes the street');
      if (!(lumN < lumA)) R.push(nm + ': at 22:00 the motorbike\'s pixels are no darker than at noon (' + (lumN / mask).toFixed(1) + ' to ' + (lumA / mask).toFixed(1) + ')');
      if (!(blN > blA)) R.push(nm + ': at 22:00 the motorbike\'s pixels are no bluer than at noon'); }
    cost.pixels = mask; cost.night = mask ? { lum: [+(lumA / mask).toFixed(1), +(lumN / mask).toFixed(1)], blue: [+(blA / mask).toFixed(1), +(blN / mask).toFixed(1)] } : null;
    /* ── 8 · COST: its triangles, and the draw calls a frame of its world makes with it and without it ── */
    cost.tris = H.tris(b) + b.children.reduce((n, k) => n + H.tris(k), 0); cost.with = shots.noon.calls; cost.without = shots.noonHid.calls;
    if (cost.with - cost.without !== 1 + alphas.length) R.push(nm + ': a frame of ' + id + ' makes ' + cost.with + ' draw calls with the motorbike and ' + cost.without + ' without it, and it costs ' + (1 + alphas.length) + ', one and one for its glass');
    /* ── 5 · IT SENDS NOTHING TO GLASS: him on each side of it, the camera at each stop ── */
    const mat0 = b.material, kid0 = b.children.map(k => k.material); let glassAsked = 0;
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => { const tx = X + dx, ty = Y + dy; if (!H.free(id, tx, ty)) return;
      for (let k = 0; k < 4; k++) { glassAsked++; H.build3(id, tx, ty, k * Math.PI / 2, 12);
        if (b.material !== mat0 || b.userData.glass3 || b.renderOrder !== 0 || !b.visible || b.children.some((c, j) => c.material !== kid0[j] || !c.visible))
          R.push(nm + ': him at (' + tx + ',' + ty + '), camera stop ' + k + ', the motorbike is ' + (b.visible ? 'drawn see-through or out of order' : 'not drawn') + ', and it hides nobody, so it never goes to glass');
        if (T3.near && T3.near.some(p => p.o && (p.o === b || b.children.indexOf(p.o) >= 0))) R.push(nm + ': him at (' + tx + ',' + ty + '), camera stop ' + k + ', the motorbike is in the list of what hides him'); } });
    if (!glassAsked) R.push(nm + ': no tile beside the motorbike is one a person may stand on, so whether it sends anything to glass was not asked');
    /* ── 6 · ONCE, AND WALKED BACK INTO; once when the world is rebuilt ── */
    const other = id === 'bk' ? 'bm' : 'bk', os = o.spots[other], count = w => [H.tagged(T3.group).length, H.tagged(T3.scene).length, w];
    H.build3(id, hx, hy, 0, 12); const g0 = T3.group, c0 = count('first');
    H.build3(other, os[0], os[1], 0, 12); const c1 = count('in ' + other);
    H.build3(id, hx, hy, 0, 12); const c2 = count('back in ' + id), reused = T3.group === g0, m2 = H.tagged(T3.group)[0];
    const tint2 = m2 ? T3.tintables.filter(m => m === m2.material).length : -1;
    t3Invalidate(); H.build3(id, hx, hy, 0, 12); const c3 = count('rebuilt'), rebuilt = T3.group !== g0, m3 = H.tagged(T3.group)[0];
    const tint3 = m3 ? T3.tintables.filter(m => m === m3.material).length : -1;
    t3Invalidate(); H.build3(other, os[0], os[1], 0, 12); const og = T3.group; H.build3(id, hx, hy, 0, 12); H.build3(other, os[0], os[1], 0, 12);
    const c4 = count('in ' + other + ', built before ' + id + ' and walked back into'); if (T3.group !== og) R.push(nm + ': ' + other + ' was built again rather than taken from the cache, so a motorbike hung on its cached group was not asked');
    [[c0, 1], [c1, 0], [c2, 1], [c3, 1], [c4, 0]].forEach(([c, n]) => { if (c[0] !== n || c[1] !== n) R.push(nm + ': ' + c[2] + ', the 3D group holds ' + c[0] + ' motorbike(s) and the whole scene ' + c[1] + ', and it holds ' + n); });
    if (!reused) said.push(nm + ': walked back into, ' + id + ' was built again rather than taken from the cache');
    if (tint2 !== 1 || tint3 !== 1) R.push(nm + ': walked back into and rebuilt, the motorbike\'s material is in T3.tintables ' + tint2 + ' and ' + tint3 + ' time(s), and it is there once');
    if (!rebuilt) R.push(nm + ': t3Invalidate did not rebuild ' + id + ', so a world rebuilt was not asked');
    /* ── 9 · READ, NEVER WRITTEN: the boot's copy as it was, and nothing more said ── */
    if (json(BIKEPARK.at) !== json(want) || !Object.isFrozen(BIKEPARK.at) || !Object.isFrozen(BIKEPARK)) R.push(nm + ': after the motorbike was built, BIKEPARK.at is ' + json(BIKEPARK.at) + (Object.isFrozen(BIKEPARK.at) ? '' : ', not frozen') + ', and nothing changes it');
    if (mqLog.some(e => e.kind === 'bike')) R.push(nm + ': a warning of the motorbike was said: ' + mqLog.find(e => e.kind === 'bike').msg);
    if (T3.errors && T3.errors.length) R.push(nm + ': the 3D camera noted: ' + String(T3.errors[0]).slice(0, 160));
    said.push(nm + ': one mesh of the library\'s, ' + cost.tris + ' triangles, ' + mask + ' pixels of its own, ' + glassAsked + ' stands beside it at the four stops');
    return { R, said, cost };
  } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; moving = keep.moving; held = keep.held; T3.yaw = keep.yaw; camSet(keep.cam); }
}

/* ── 7 and 10, in plain node: the call read from the file, and the record ── */
/* code with its comments and its words in quotes blanked out, so a name is found only where it is code */
function blank(src) {
  let out = '';
  for (let j = 0; j < src.length; j++) { const c = src[j], d = src[j + 1];
    if (c === '/' && (d === '/' || d === '*')) { const e = d === '/' ? src.indexOf('\n', j) : src.indexOf('*/', j + 2) + 1; const k = e <= 0 ? src.length - 1 : e; out += src.slice(j, k + 1).replace(/[^\n]/g, ' '); j = k; continue; }
    if (c === '"' || c === "'") { let k = j + 1; for (; k < src.length && src[k] !== c; k++) if (src[k] === '\\') k++; out += ' '.repeat(Math.min(k, src.length - 1) - j + 1); j = k; continue; }
    out += c; }
  return out;
}
/* where the function that starts at i ends: its closing brace, outside any bracket (the source blanked first) */
function fnEnd(bare, i) { let depth = 0; for (let j = bare.indexOf('{', i); j > 0 && j < bare.length; j++) { if (bare[j] === '{') depth++; else if (bare[j] === '}' && --depth === 0) return j + 1; } return -1; }
function callFaults() {
  const F = [], read = f => { const p = path.join(ROOT, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
  const src = read('engine/engine3d.js'); if (src === null) return ['this tree has no engine/engine3d.js, so where the motorbike is built was not read'];
  const bare = blank(src), line = i => src.slice(0, i).split('\n').length;
  const all = [], re = /\bt3Bike\b/g; let m; while ((m = re.exec(bare))) all.push(m.index);
  const def = bare.indexOf('\nfunction t3Bike(') + 1, build = bare.indexOf('\nfunction t3Build(') + 1;
  if (!def) { F.push('engine/engine3d.js has no line that starts "function t3Bike(", so the motorbike is built nowhere this check can read'); return F; }
  if (!build) { F.push('engine/engine3d.js has no line that starts "function t3Build(", so where the motorbike is built from was not read'); return F; }
  const defEnd = fnEnd(bare, def), buildEnd = fnEnd(bare, build), calls = all.filter(i => i !== def + 'function '.length);
  if (calls.length !== 1) F.push('engine/engine3d.js names t3Bike ' + calls.length + ' time(s) outside where it is declared (' + calls.map(i => 'line ' + line(i)).join(', ') + '), and it is called once, from t3Build');
  else if (!(calls[0] > build && calls[0] < buildEnd)) F.push('engine/engine3d.js calls t3Bike at line ' + line(calls[0]) + ', outside t3Build, and it is called from t3Build alone');
  else { const before = bare.slice(build, calls[0]).replace(/\s+/g, ''), after = bare.slice(calls[0]).replace(/\s+/g, '');
    if (!/t3Structures\(grp\);$/.test(before)) F.push('engine/engine3d.js calls t3Bike at line ' + line(calls[0]) + ', and it is called right after t3Structures(grp)');
    if (!/^t3Bike\(grp\);/.test(after)) F.push('engine/engine3d.js calls t3Bike at line ' + line(calls[0]) + ' as something other than t3Bike(grp);'); }
  /* every other engine file and the shell name it nowhere */
  const others = []; const walk = p => fs.readdirSync(path.join(ROOT, p), { withFileTypes: true }).forEach(e => { const q = p + '/' + e.name; if (e.isDirectory()) walk(q); else if (/\.js$/.test(e.name) && q !== 'engine/engine3d.js') others.push(q); });
  if (fs.existsSync(path.join(ROOT, 'engine'))) walk('engine'); if (fs.existsSync(path.join(ROOT, 'index.html'))) others.push('index.html');
  others.forEach(f => { const n = (blank(read(f)).match(/\bt3Bike\b/g) || []).length; if (n) F.push(f + ' names t3Bike ' + n + ' time(s), and only t3Build calls it'); });
  /* sentence 3, said in the code: the turn from DIRS, BIKETURN and the library's front, no table of angles of its own */
  if (defEnd > 0) { const body = bare.slice(def, defEnd);
    if (!/\bDIRS\[BIKETURN\[/.test(body) || !/\.front\b/.test(body)) F.push('t3Bike does not turn the motorbike from DIRS[BIKETURN[turn]] and the library\'s .front, and its turn is worked out from those two vectors');
    if (/Math\.PI|\[\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*\]/.test(body)) F.push('t3Bike writes an angle or a table of four numbers of its own, and its turn is worked out from DIRS, BIKETURN and .front alone'); }
  return F;
}
/* the record: the tags list, the 3D log, the register, and the picker's row for this check */
const READS = ['engine/engine.js', 'engine/engine3d.js', 'engine/boot.js', 'engine/shapes.js', 'index.html', 'test/lib/bike-boot.js', 'docs/TAGS.md', 'docs/3D-LOG.md', 'docs/BEAUTIFY.md', 'scripts/pick-checks.js'];
function recordFaults() {
  const F = [], read = f => { const p = path.join(ROOT, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
  const tags = read('docs/TAGS.md'), log = read('docs/3D-LOG.md'), reg = read('docs/BEAUTIFY.md'), pick = read('scripts/pick-checks.js');
  if (tags === null) F.push('this tree has no docs/TAGS.md, so BIKEAT\'s row was not read');
  else if (!tags.split('\n').some(l => /^\| /.test(l) && l.indexOf('pack `BIKEAT`') >= 0 && l.indexOf('`THE MOTORBIKE PARKED IN 3D`') >= 0 && l.indexOf('`t3Bike`') >= 0))
    F.push('docs/TAGS.md\'s row for BIKEAT does not name where it is drawn in 3D (`THE MOTORBIKE PARKED IN 3D`, `t3Bike`)');
  if (log === null) F.push('this tree has no docs/3D-LOG.md, so the step\'s entry was not read');
  else { const i = log.indexOf('\n### 2026-12-16 · the motorbike parked in 3D'), e = i < 0 ? '' : log.slice(i, (log.indexOf('\n### ', i + 5) + 1 || log.length + 1) - 1);
    if (i < 0) F.push('docs/3D-LOG.md has no entry "### 2026-12-16 · the motorbike parked in 3D"');
    else ['**Asked**', '**Built**', '**Cost**', '**Not done.**'].forEach(k => { if (e.indexOf(k) < 0) F.push('docs/3D-LOG.md\'s entry for the motorbike parked in 3D does not say ' + k.replace(/\*/g, '').replace(/\.$/, '').toLowerCase()); }); }
  if (reg === null) F.push('this tree has no docs/BEAUTIFY.md, so the register was not read');
  else if (!reg.split('\n').some(l => /^\| \*\*the motorbike parked in 3D\*\* \|/.test(l))) F.push('docs/BEAUTIFY.md\'s register has no row for the motorbike parked in 3D');
  if (pick === null) F.push('this tree has no scripts/pick-checks.js, so whether it knows this check was not read');
  else { const row = pick.split('\n').find(l => l.indexOf("self: 'test/lib/bike-3d.js'") >= 0), m = row && /reads: \[([^\]]*)\]/.exec(row);
    if (!m) F.push('scripts/pick-checks.js has no row for test/lib/bike-3d.js with what it reads');
    else { const R = m[1].split(',').map(t => t.trim().replace(/^'|'$/g, '')).filter(Boolean), miss = READS.filter(f => !R.some(r => r === f || (r.endsWith('/') && f.startsWith(r))));
      if (miss.length) F.push('scripts/pick-checks.js\'s row for this check does not read ' + miss.join(', ') + ', which this check reads'); } }
  return F;
}

/* the base's engine (origin/main, or --base <ref>): both engine/engine.js and engine/engine3d.js, a page of it is the base engine */
function baseEngine() {
  const i = process.argv.indexOf('--base'), named = i >= 0 && !!process.argv[i + 1], ref = named ? process.argv[i + 1] : 'origin/main';
  const git = f => execFileSync('git', ['-C', ROOT, 'show', ref + ':' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
  try { return { ref, src: Object.fromEntries(['engine/engine.js', 'engine/engine3d.js'].map(f => [f, require('./resized.js').resized(f, git(f), fs.readFileSync(path.join(ROOT, f), 'utf8'))])) }; }   /* with the sizes a step changed on purpose */
  catch (e) { return { ref, why: String(e.stderr || e.message).split('\n')[0] }; }
}
const DICE0 = '(()=>{const g=crypto.getRandomValues.bind(crypto);let first=true;crypto.getRandomValues=a=>{if(first&&a instanceof Uint32Array&&a.length===1){first=false;a[0]=12345;return a;}return g(a);};})();';
const LOOPOFF = 'window.requestAnimationFrame=function(){return 0;};';

/* every page still open has finished drawing. A sentence that plays thousands of 3D frames hands them over faster than they are
   drawn, and a page opened then waits behind them: 23 s after sentence 23's own page on a quiet machine, past the 30 s a page
   is given on a slower one (2026-12-22, twice red at the same page). One pixel read back is there only when all before it is */
const drawn = browser => Promise.all(browser.contexts().flatMap(c => c.pages()).map(p => p.evaluate(() => { if (typeof T3 !== 'object' || !T3 || !T3.renderer) return;
  const g = T3.renderer.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); }).catch(() => {})));
/* a page of this check's own: the street stood by the boot's first lines (PREFIX) when `street`, a BIKEAT declared as a pack
   declares it (a const in a classic script ahead of the engine: the line before engine/boot.js's own) when `bike`, and the
   base's engine when `base` */
async function openPage(browser, file, boot, alone, { street, bike, base, viewport, dpr, edge, shut, roof }) {
  await drawn(browser);
  const pp = await browser.newPage({ viewport: viewport || { width: 360, height: 640 }, deviceScaleFactor: dpr || 1 }), err = [], hit = [];
  pp.on('pageerror', e => err.push(e.message));
  if (alone) await pp.addInitScript({ content: DICE0 });
  await pp.addInitScript({ content: LOOPOFF + 'window.__B3=(' + B3.toString() + ')();window.__BIKEST=' + JSON.stringify(street ? { street: STREET, cams: null } : null) + ';' });
  await pp.route('**', async r => { const u = r.request().url(); if (!u.startsWith('file://')) return r.abort(); const p = u.split('?')[0];
    if ((street || bike) && p.endsWith('/engine/boot.js')) { hit.push('boot');
      return r.fulfill({ status: 200, contentType: 'text/javascript', body: (street ? PREFIX : '') + (street && edge ? EDGEPFX : '') + (street && shut ? SHUTPFX : '') + (street && roof ? ROOFPFX : '') + (bike ? 'const BIKEAT=' + JSON.stringify(bike) + ';\n' : '') + fs.readFileSync(path.join(ROOT, 'engine/boot.js'), 'utf8') }); }
    for (const f of ['engine/engine.js', 'engine/engine3d.js']) if (base && p.endsWith('/' + f)) { hit.push(f); return r.fulfill({ status: 200, contentType: 'text/javascript', body: base[f] }); }
    if (street || bike) { const out = packOwnOut(p, hit); if (out !== null) return r.fulfill({ status: 200, contentType: 'text/javascript', body: out }); }
    return r.continue(); });
  await pp.goto('file://' + file); await boot(pp);
  const s = await pp.evaluate(() => ({ engine: typeof t3Build === 'function' && typeof BIKEPARK === 'object' && !!window.__B3, t3Bike: typeof t3Bike === 'function',
    has3d: typeof CAMS === 'object' && CAMS.indexOf('3d') >= 0 && !!window.THREE, declared: typeof BIKEAT !== 'undefined', onWindow: 'BIKEAT' in window,
    at: typeof BIKEPARK === 'object' && BIKEPARK ? BIKEPARK.at : null, bad: typeof BIKEPARK === 'object' && BIKEPARK && BIKEPARK.bad ? BIKEPARK.bad.map(f => f.rule + ': ' + f.msg) : [],
    worlds: typeof WORLDS === 'object' ? Object.keys(WORLDS) : [] })).catch(e => ({ engine: false, threw: e.message }));
  return { pp, err, hit, s };
}

async function bike3dCheck({ browser, file, boot, alone, records = true }) {   /* records: false only from --records-elsewhere (test/engine.smoke.js) */
  const F = callFaults().concat(records ? recordFaults() : []), said = [], json = v => JSON.stringify(v);
  const shapesSrc = fs.existsSync(path.join(ROOT, 'engine/shapes.js')) ? fs.readFileSync(path.join(ROOT, 'engine/shapes.js'), 'utf8') : null;
  if (shapesSrc === null) { F.push('this tree has no engine/shapes.js, so the motorbike\'s colourways cannot be read and nothing was asked'); return F; }
  let NAMES;
  try { const lib = new Function(shapesSrc + '\n;return typeof SHAPES!=="undefined"?SHAPES:undefined;')(); NAMES = lib.motorbike.colourways.map(w => w && w.name).filter(n => typeof n === 'string'); }
  catch (e) { F.push('engine/shapes.js gives no motorbike with its colourways (' + e.message + '), so nothing was asked'); return F; }
  if (NAMES.length !== 4) { F.push('the library\'s motorbike has ' + NAMES.length + ' colourway(s), and this check asks each of four'); return F; }
  const open = o => openPage(browser, file, boot, alone, o);
  const B0 = baseEngine(), ANEW0 = B0.src ? anewSince(...[f => B0.src[f], f => fs.readFileSync(path.join(ROOT, f), 'utf8')].map(q => q('engine/engine.js') + '\n' + q('engine/engine3d.js'))) : [];
  if (!B0.src) F.push('the base engine (' + B0.ref + ') could not be read (' + B0.why + '), so nothing was held to it: fetch it with `git fetch origin main`, or name one this checkout holds with --base <ref>');
  const errs = (nm, p) => { if (p.err.length) F.push(nm + ': the page threw: ' + p.err[0].split('\n')[0].slice(0, 200)); };
  const spots = Object.keys(SPOT).map(id => [id, SPOT[id][0], SPOT[id][1]]);

  /* ── 1 · OFF WHERE NOTHING IS PARKED: the pack as it ships, on this engine and on the base's ── */
  { const A = await open({});
    if (!A.s.engine || !A.s.t3Bike) F.push('the pack as it ships has no t3Build, t3Bike or BIKEPARK, so nothing was asked' + (A.s.threw ? ' (' + A.s.threw + ')' : ''));
    else if (!A.s.has3d) said.push('this shell has no 3D camera, so the pack as it ships was NOT asked in 3D (the street pages below turn it on)');
    else if (A.s.declared) said.push('this pack declares a BIKEAT of its own, so sentence 1 (off where nothing is parked) was NOT asked of it');
    else { errs('the pack as it ships', A);
      const a = await A.pp.evaluate(packOf, [null, null]), ids = Object.keys(a.W);
      /* a world drawn on this engine, held to itself; asked again of one drawn again with its tiles set aside */
      const own = (id, w, how) => { const at = 'the pack as it ships' + (how || '') + ': ';
        if (w.err) { F.push(at + id + ': ' + w.err); return; }
        [['noon', w.noon], ['22:00', w.night]].forEach(([k, s]) => { if (s.err) F.push(at + id + ' at ' + k + ': ' + s.err);
          else if (s.h !== s.again) F.push(at + 'the 3d camera draws ' + id + ' at ' + k + ' two ways with nothing changed, so its frames measure nothing');
          else if (s.colours < 2) F.push(at + 'the 3d camera\'s frame of ' + id + ' at ' + k + ' is one colour, so it measures nothing'); });
        if (w.bikes) F.push('the pack as it ships parks nothing' + (how || '') + ', and ' + id + '\'s 3D scene holds ' + w.bikes + ' motorbike(s)'); };
      ids.forEach(id => own(id, a.W[id]));
      if (B0.src) { const P = await open({ base: B0.src });
        if (!P.hit.includes('engine/engine.js') || !P.hit.includes('engine/engine3d.js')) F.push('the base\'s page never asked for engine/engine.js and engine/engine3d.js, so this engine was not held to ' + B0.ref + '\'s');
        else { errs('the pack on ' + B0.ref + '\'s engine', P); let n = 0;
          /* a tile whose shape says a part the base's engine never learned is set aside on both, and named; a list that cannot be read is a red (test/lib/unread.js) */
          const time = new Date(2026, 0, 15, 12, 0, 0, 0).getTime(), say = async p => { await p.pp.evaluate(partsPage); return p.pp.evaluate(([w, t]) => window.__NEWPARTS.asked(w, t), [ids, time]); }, S = setAside(await say(P), await say(A));
          let aside = null, mine = a.W; if (S.red) F.push('the pack as it ships, beside ' + B0.ref + '\'s engine: ' + S.red);
          else if (S.n) { aside = S; console.log('  COUNT-ONLY: the motorbike parked in 3D: ' + asideSaid(S, B0.ref)); mine = Object.assign({}, a.W, (await A.pp.evaluate(packOf, [aside, Object.keys(S.out)])).W); Object.keys(S.out).forEach(id => own(id, mine[id], ', drawn again with its tiles set aside')); }
          const b = await P.pp.evaluate(packOf, [aside, null]);
          ids.forEach(id => { const w = mine[id], v = b.W[id]; if (w.err) return; if (!v || v.err) { F.push('the pack on ' + B0.ref + '\'s engine drew no ' + id); return; }
            const T = [[w.noon, v.noon], [w.night, v.night]].filter(([p, q]) => p.told || q.told);
            new Set(T.flatMap(([p, q]) => p.told && q.told ? asideFaults(id, aside, p.told, q.told, B0.ref) : ['tiles of ' + id + ' were set aside on one engine and not on the other'])).forEach(m => F.push('the pack as it ships: ' + m));
            if (json(w.G) !== json(v.G)) { const j = w.G.findIndex((s, k) => s !== v.G[k]); F.push('the pack as it ships: ' + id + '\'s 3D group holds ' + w.G.length + ' things, and ' + v.G.length + ' on ' + B0.ref + '\'s engine; the first that differs: ' + String(w.G[j] || v.G[j]).slice(0, 120)); }
            if (w.tint !== v.tint) F.push('the pack as it ships: the hour washes ' + w.tint + ' materials in ' + id + ', and ' + v.tint + ' on ' + B0.ref + '\'s engine');
            [['noon', 'noon'], ['night', '22:00']].forEach(([k, t]) => { if (v[k].err) F.push('the pack on ' + B0.ref + '\'s engine: ' + id + ' at ' + t + ': ' + v[k].err); if (w[k].err || v[k].err) return; n++;
              if (w[k].h !== v[k].h) F.push('the pack as it ships: the 3d camera draws ' + id + ' at ' + t + ' differently from on ' + B0.ref + '\'s engine');
              if (w[k].calls !== v[k].calls) F.push('the pack as it ships: a frame of ' + id + ' at ' + t + ' makes ' + w[k].calls + ' draw calls, and ' + v[k].calls + ' on ' + B0.ref + '\'s engine'); }); });
          said.push('the pack as it ships parks nothing: ' + ids.length + ' worlds, their 3D groups and ' + n + ' frames (noon and 22:00) the same as on ' + B0.ref + '\'s engine' + (aside ? ', but for the ' + aside.n + ' tile(s) set aside' : '')); }
        await P.pp.close(); } }
    await A.pp.close(); }

  /* the street with no BIKEAT, on this engine and on the base's: every other page is held to the first */
  const S0 = await open({ street: true });
  const streetStood = (nm, p) => { const s = p.s;
    if (!s.engine || !s.t3Bike) { F.push('the page for ' + nm + ' has no t3Build, t3Bike or BIKEPARK' + (s.threw ? ' (' + s.threw + ')' : '') + ', so nothing was read'); return false; }
    if (!p.hit.includes('boot')) { F.push('the page for ' + nm + ' never asked for engine/boot.js, so the street was never planted'); return false; }
    if (s.worlds.indexOf('bk') < 0 || s.worlds.indexOf('bm') < 0) { F.push('the page for ' + nm + ' does not lay the test street (bk, bm), so nothing was asked of it'); return false; }
    if (!s.has3d) { F.push('the page for ' + nm + ' has no 3D camera, so nothing was asked of it'); return false; }
    return true; };
  if (!streetStood('the street with no BIKEAT', S0)) { await S0.pp.close(); return F; }
  errs('the street with no BIKEAT', S0);
  if (S0.s.declared || S0.s.at !== null) F.push('the street with no BIKEAT declares or parks one: ' + json(S0.s.at));
  const ref = {}; for (const sp of spots) ref[sp[0]] = await S0.pp.evaluate(sceneOf, sp);
  spots.forEach(([id]) => { const r = ref[id];
    if (r.err) { F.push('the street with no BIKEAT: ' + r.err); return; }
    ['noon', 'night'].forEach(k => { if (r[k].err) F.push('the street with no BIKEAT: ' + id + ' at ' + k + ': ' + r[k].err);
      else if (r[k].h !== r[k].again) F.push('the street with no BIKEAT: the 3d camera draws ' + id + ' at ' + k + ' two ways with nothing changed, so its frames measure nothing');
      else if (r[k].colours < 2) F.push('the street with no BIKEAT: the frame of ' + id + ' at ' + k + ' is one colour, so it measures nothing'); });
    if (r.bikes || r.sceneBikes) F.push('the street with no BIKEAT: ' + id + '\'s 3D scene holds ' + r.sceneBikes + ' motorbike(s), and nothing is parked'); });
  const nearRef = {}; for (const p of PARKS(NAMES).filter(p => p.full)) nearRef[p.d.world] = await S0.pp.evaluate(nearOf, [p.d.world, p.d.x, p.d.y]);
  const flatRef = await S0.pp.evaluate(flatOf, spots);
  /* one street world of two pages held to each other: everything but the motorbike, at noon and at 22:00 */
  let seen = 0, whole = 0;
  const held = (nm, id, got, want, tag, parked, other) => {
    if (got.err) { F.push(nm + ': ' + got.err); return 0; }
    if (!parked && (got.bikes || got.sceneBikes)) F.push(nm + ': ' + id + '\'s 3D scene holds ' + got.sceneBikes + ' motorbike(s), and none is parked in ' + id);
    if (json(got.G) !== json(want.G)) { const j = got.G.findIndex((s, k) => s !== want.G[k]); F.push(nm + ': ' + id + '\'s 3D group holds ' + got.G.length + ' things beside the motorbike, and ' + want.G.length + ' ' + tag + '; the first that differs: ' + String(got.G[j] || want.G[j]).slice(0, 120)); }
    if (got.tint !== want.tint) F.push(nm + ': the hour washes ' + got.tint + ' materials in ' + id + ' beside the motorbike\'s, and ' + want.tint + ' ' + tag);
    let n = 0; [['noon', 'noonHid', 'noon'], ['night', 'nightHid', '22:00']].forEach(([k, kh, t]) => { const g = parked ? got[kh] : got[k], w = want[k];
      if (g.err || w.err) { F.push(nm + ': ' + id + ' at ' + t + ': ' + (g.err || w.err)); return; } n++;
      if (g.h !== g.again) { F.push(nm + ': the 3d camera draws ' + id + ' at ' + t + ' two ways with nothing changed, so its frames measure nothing'); return; }
      /* another engine's, and he stands in it as a body: the frame with a plain figure in his place on both, and the frame as he is but for his hands and forearms wherever both make him the same */
      if (other && (g.body || w.body)) { const x = g.body, y = w.body; if (!x || !y || !x.plain || !y.plain || !x.bared || !y.bared || !x.made) { F.push(nm + ': ' + id + ' at ' + t + ': he stands as a body on ' + (x && y ? 'both engines and the plain figure could not stand in for him' : 'one engine and not on the other') + ', so the frame was not compared with the one ' + tag); return; }
        seen++; const as = (k, what) => { if (x[k].h !== y[k].h) F.push(nm + ': the 3d camera draws ' + id + ' at ' + t + ' differently from ' + tag + ', ' + what); if (x[k].calls !== y[k].calls) F.push(nm + ': a frame of ' + id + ' at ' + t + ' makes ' + x[k].calls + ' draw calls, and ' + y[k].calls + ' ' + tag + ', ' + what); };
        as('plain', 'with the same plain figure in his place on both'); if (x.made === y.made) { whole++; as('bared', 'which makes him the same but for his hands and forearms'); } return; }
      if (g.h !== w.h) F.push(nm + ': the 3d camera draws ' + id + ' at ' + t + (parked ? ', the motorbike hidden,' : '') + ' differently from ' + tag);
      if (g.calls !== w.calls) F.push(nm + ': a frame of ' + id + ' at ' + t + (parked ? ', the motorbike hidden,' : '') + ' makes ' + g.calls + ' draw calls, and ' + w.calls + ' ' + tag); });
    return n; };
  /* asked in two windows: the narrow one every page here has, where a world may keep him a card (BODYSCREEN), and a wide one, where a world that takes his body stands it */
  if (B0.src) for (const viewport of [undefined, { width: 720, height: 900 }]) { const P = await open({ street: true, base: B0.src, viewport }), W = viewport ? await open({ street: true, viewport }) : S0, was = seen;
    if (!P.hit.includes('engine/engine.js') || !P.hit.includes('engine/engine3d.js')) F.push('the street\'s base page never asked for engine/engine.js and engine/engine3d.js, so it was not held to ' + B0.ref + '\'s');
    else if (P.s.worlds.indexOf('bk') < 0) F.push('the street on ' + B0.ref + '\'s engine does not lay bk, so it was not held to it');
    else { errs('the street on ' + B0.ref + '\'s engine', P); let n = 0;
      const nm = 'the street with no BIKEAT' + (viewport ? ', in a wide window' : ''), before = F.length; errs(nm, W);
      for (const sp of spots) n += held(nm, sp[0], await W.pp.evaluate(sceneOf, [...sp, true]), await P.pp.evaluate(sceneOf, [...sp, true]), 'on ' + B0.ref + '\'s engine', false, true);
      const bodied = await W.pp.evaluate(() => !!BODYON && bodyScreenOK()); if (bodied && seen - was !== n) F.push(nm + ': this world stands him as a body here, and ' + (seen - was) + ' of ' + n + ' frames were asked with a plain figure in his place');
      if (F.length === before) said.push(nm + ': both worlds\' 3D groups and ' + n + ' frames the same as on ' + B0.ref + '\'s engine' + (bodied ? ', a plain figure in his place on both' + (whole ? ', and ' + whole + ' frames so far with him as he is but for his hands and forearms' : '') : '')); }
    await P.pp.close(); if (W !== S0) await W.pp.close(); }

  /* ── 2 to 9 · a motorbike parked: every turn, every colourway and none named, in both street worlds ── */
  const costs = [];
  for (const p of PARKS(NAMES)) { const nm = 'parked ' + p.name, P = await open({ street: true, bike: p.d });
    if (!streetStood(nm, P)) { await P.pp.close(); continue; }
    errs(nm, P);
    if (!P.s.declared || P.s.onWindow) F.push(nm + ': BIKEAT is ' + (P.s.declared ? 'a property of window' : 'not declared') + ', and the page declares it as a pack does, a const ahead of the engine');
    if (P.s.bad.length) F.push(nm + ': the boot refused the declaration: ' + P.s.bad[0]);
    const r = await P.pp.evaluate(bikeOf, Object.assign({}, p, { spot: SPOT[p.d.world], face: FACE[p.d.turn], spots: SPOT }));
    F.push(...r.R); said.push(...r.said); costs.push(Object.assign({ name: p.name }, r.cost));
    /* 1 and 5: both street worlds as the street with none, the motorbike hidden in its own, nothing of it in the other */
    let n = 0; for (const sp of spots) n += held(nm, sp[0], await P.pp.evaluate(sceneOf, sp), ref[sp[0]], 'on the street with no BIKEAT', sp[0] === p.d.world);
    if (p.full) {
      /* 5 · what can hide him, round it, the same as with none; the rows, the solid letters, the people and every flat frame */
      const nr = await P.pp.evaluate(nearOf, [p.d.world, p.d.x, p.d.y]), n0 = nearRef[p.d.world];
      if (nr.err || n0.err) F.push(nm + ': ' + (nr.err || n0.err));
      else { const tiles = Object.keys(n0);
        if (json(Object.keys(nr)) !== json(tiles)) F.push(nm + ': the tiles a person may stand on round it are ' + Object.keys(nr).join(' ') + ', and ' + tiles.join(' ') + ' with none parked');
        if (tiles.length < 8) F.push(nm + ': only ' + tiles.length + ' tile(s) round it are ones a person may stand on, so what hides him round it was barely asked');
        tiles.forEach(t => { if (nr[t] !== undefined && json(nr[t]) !== json(n0[t])) F.push(nm + ': him at (' + t + '), what can hide him is ' + json(nr[t]).slice(0, 160) + ', and with none parked ' + json(n0[t]).slice(0, 160)); });
        said.push(nm + ': what can hide him asked on ' + tiles.length + ' tiles round it at four stops, the same as with none'); }
      const fl = await P.pp.evaluate(flatOf, spots);
      Object.keys(flatRef.rows.W).forEach(id => { if (fl.rows.W[id] !== flatRef.rows.W[id]) F.push(nm + ': ' + id + '\'s rows, grid or people differ from the street with no BIKEAT'); });
      if (fl.rows.solid !== flatRef.rows.solid) F.push(nm + ': the solid letters are ' + json(fl.rows.solid) + ', and ' + json(flatRef.rows.solid) + ' on the street with no BIKEAT');
      if (fl.rows.defs !== flatRef.rows.defs) F.push(nm + ': the rows declared (WORLD_DEFS) differ from the street with no BIKEAT');
      const cams = Object.keys(flatRef.F); if (!cams.length) said.push(nm + ': this shell has no flat camera, so none was asked');
      cams.forEach(k => { const a = fl.F[k], b = flatRef.F[k];
        if (!a) { F.push(nm + ': the ' + k + ' frame was not drawn'); return; }
        if (a.h !== a.again || b.h !== b.again) F.push(nm + ': the ' + k + ' frame is drawn two ways with nothing changed, so it measures nothing');
        else if (b.colours < 2) F.push(nm + ': the ' + k + ' frame is one colour, so it measures nothing');
        else if (a.h !== b.h) F.push(nm + ': the ' + k.split(' ')[0] + ' camera draws ' + k.split(' ')[1] + ' differently from the street with no BIKEAT'); });
      n += cams.length; }
    said.push(nm + ': ' + n + ' frames of the two street worlds, the motorbike hidden in its own, the same as the street with none');
    await P.pp.close(); }
  /* ── 11 · IN YOUR WAY (ride step 4): a step into it in 3D turns him without moving; in a flat camera he walks onto it ── */
  for (const p of PARKS(NAMES).filter(p => p.full)) { const nm = 'in your way, ' + p.name, P = await open({ street: true, bike: p.d });
    errs(nm, P); const d = p.d, r = await P.pp.evaluate(wayOf, d).catch(e => ({ err: e.message }));
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else if (!r.free) F.push(nm + ': its square is not one a person may stand on, so the flat camera\'s step measures nothing');
    else {
      if (r.in3.x !== d.x - 1 || r.in3.y !== d.y || r.in3.moving) F.push(nm + ': in 3D a step into it moved him to ' + r.in3.x + ',' + r.in3.y + ', and it turns him where he stands, ' + (d.x - 1) + ',' + d.y);
      else if (r.in3.dir !== r.want) F.push(nm + ': in 3D a step into it left him facing ' + r.in3.dir + ', and it turns him to face it (' + r.want + ')');
      if (r.where.length !== 1 || r.where[0] !== d.world + ' ' + d.x + ',' + d.y) F.push(nm + ': in 3D it is in the way at ' + (r.where.length ? r.where.slice(0, 4).join('; ') : 'no square') + ', and it is in the way on its own square alone, ' + d.world + ' ' + d.x + ',' + d.y);
      if (r.failed) F.push(nm + ': with the 3D given up (T3.fail) it is still in the way, and nothing is drawn there');
      if (r.flatWay || r.flat.x !== d.x || r.flat.y !== d.y) F.push(nm + ': in the top camera a step toward it left him at ' + r.flat.x + ',' + r.flat.y + ', and nothing is drawn there, so he walks onto its square, ' + d.x + ',' + d.y);
      said.push(nm + ': in 3D a step into it turned him where he stood; in the top camera he walked onto its square'); }
    await P.pp.close(); }
  { const A = await open({}); errs('in your way, the pack as it ships', A);
    /* a pack that parks its own motorbike has it in the way on its own square and nowhere else; a pack that parks none, nowhere */
    const r = await A.pp.evaluate(() => { const keep = { world, cam: camMode }, way = [], P = BIKEPARK.at; let t = 0;
      try { window.__B3.prep(); camSet('3d'); Object.keys(WORLDS).forEach(id => { const w = WORLDS[id]; world = id; for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) { t++; if (bikeInWay(x, y)) way.push(id + ' ' + x + ',' + y); } });
        return { way, t, own: P ? P.world + ' ' + P.x + ',' + P.y : null }; }
      finally { world = keep.world; camSet(keep.cam); } }).catch(e => ({ err: e.message }));
    if (r.err) F.push('in your way, the pack as it ships: ' + r.err + ', so nothing was asked');
    else if (r.own ? r.way.join('|') !== r.own : r.way.length) F.push('in your way, the pack as it ships: the motorbike is in the way on ' + (r.way.join(', ') || 'no square') + ' with the camera in 3D, and the pack parks ' + (r.own ? 'it on ' + r.own + ' alone' : 'nothing'));
    else said.push('in your way, the pack as it ships: in the way on ' + (r.own ? 'its own square, ' + r.own + ', alone' : 'none') + ' of its ' + r.t + ' squares in 3D');
    await A.pp.close(); }
  /* ── 12 · WALKED ROUND (ride step 5): a person who wanders never steps onto it in 3D; in the top camera one may ── */
  { const p = PARKS(NAMES)[0], nm = 'walked round, ' + p.name, P = await open({ street: true, bike: p.d }); errs(nm, P);
    const r = await P.pp.evaluate(walkOf, [p.d, 120]).catch(e => ({ err: e.message }));
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else if (!r.free) F.push(nm + ': the square west of it is not one a person may stand on, so nothing was asked');
    else if (r.in3.moved < 60 || r.top.moved < 60) F.push(nm + ': the person took a step only ' + r.in3.moved + ' and ' + r.top.moved + ' times in 120, so it measures nothing');
    else { if (r.in3.on) F.push(nm + ': in 3D a person who wanders stepped onto its square ' + r.in3.on + ' time(s) in ' + r.in3.moved + ' steps, and they walk round it');
      if (!r.top.on) F.push(nm + ': in the top camera a person who wanders never stepped onto its square in ' + r.top.moved + ' steps, and nothing is drawn there, so they may');
      if (!F.length || r.in3.on === 0) said.push(nm + ': in 3D 0 of ' + r.in3.moved + ' steps onto it; in the top camera ' + r.top.on + ' of ' + r.top.moved); }
    await P.pp.close(); }
  /* ── 13 · SEATED (ride step 7): ridden, his hips sit on the seat at every height, turned as the bike is; set off, he stands as before ── */
  for (const p of PARKS(NAMES).slice(0, 2)) { const nm = 'seated, ' + p.name, P = await open({ street: true, bike: p.d, viewport: { width: 720, height: 900 } });   /* a screen the body is drawn on (BODYSCREEN); turns 0 and 1 */ errs(nm, P);
    const r = await P.pp.evaluate(seatOf, [p.d, SEATH]).catch(e => ({ err: e.message })), ang = x => Math.abs(Math.atan2(Math.sin(x), Math.cos(x)));
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else if (r.nobody) said.push(nm + ': this world takes no body for him (BODYTAKE), so his card stands and nothing was seated');
    else { const got = [], foot = [], grip = [], held = [], bent = [];
      r.out.forEach((o, hi) => { const at = 'at height ' + o.h;
        if (!o.off0.at || !o.on.at || !o.off1.at) { F.push(nm + ': ' + at + ' his body was not drawn, so nothing was measured'); return; }
        if (!o.off0.f || o.off0.f !== o.off1.f) F.push(nm + ': ' + at + ' the frame after riding and getting off differs from the frame before, and nothing of his is left on it');
        if (Math.abs(o.off1.at.bx - r.stand[0]) > 1e-6 || Math.abs(o.off1.at.bz - r.stand[1]) > 1e-6) F.push(nm + ': ' + at + ' set off, he stands at ' + o.off1.at.bx.toFixed(3) + ',' + o.off1.at.bz.toFixed(3) + ', and he stands where he is, ' + r.stand.join(','));
        if (!o.on.ridden) { F.push(nm + ': ' + at + ' set on, bikeRidden() says it is not ridden'); return; }
        const up = o.on.at.y - r.want[1], off = Math.hypot(o.on.at.x - r.want[0] + SEATBACK[hi] * Math.sin(r.turn), o.on.at.z - r.want[2] + SEATBACK[hi] * Math.cos(r.turn));
        if (!(up >= 0 && up <= SEATUP)) F.push(nm + ': ' + at + ' ridden, his hips are ' + up.toFixed(3) + ' above the seat, and they sit from 0 to ' + SEATUP + ' above it');
        if (off > SEATOFF) F.push(nm + ': ' + at + ' ridden, his hips are ' + off.toFixed(3) + ' across the ground from ' + SEATBACK[hi] + ' behind the seat\'s middle, and they sit within ' + SEATOFF + ' of there');
        if (ang(o.on.at.turn - r.turn) > 1e-6) F.push(nm + ': ' + at + ' ridden, he faces ' + o.on.at.turn.toFixed(3) + ', and the bike faces ' + r.turn.toFixed(3));
        got.push(o.h + ': ' + up.toFixed(3) + ' up, ' + off.toFixed(3) + ' off');
        const hd = o.on.hands; if (!hd) F.push(nm + ': ' + at + ' ridden, his hands or the motorbike were not drawn, so his grip was not measured');
        else { ['l', 'r'].forEach(s => { const q = hd[s], side = s === 'l' ? 'left' : 'right';
          if (q.off > HANDOFF) F.push(nm + ': ' + at + ' ridden, his ' + side + ' hand is ' + q.off.toFixed(4) + ' from its grip (his arm reaches ' + q.reach.toFixed(3) + ', the grip is ' + q.need.toFixed(3) + ' from his shoulder), and it holds the grip within ' + HANDOFF);
          else grip.push(o.h + ' ' + side + ' ' + q.off.toFixed(3));
          /* his elbow bent out and down, as he bends it to reach for anything (armReach): not folded up or in toward his middle */
          if (!(q.out > 0 && q.down > 0)) F.push(nm + ': ' + at + ' ridden, his ' + side + ' elbow is ' + q.out.toFixed(3) + ' out from his middle and ' + q.down.toFixed(3) + ' below the line from his shoulder to his wrist, and it is bent out and down (both above 0)');
          else bent.push(o.h + ' ' + side + ' ' + q.out.toFixed(3) + ' out, ' + q.down.toFixed(3) + ' down');
          if (!(Math.abs(q.elbow - ELBOW[hi]) <= ELBOW[3])) F.push(nm + ': ' + at + ' ridden, his ' + side + ' elbow is bent to ' + q.elbow.toFixed(1) + ' degrees, and he holds the grips with his elbows at ' + ELBOW[hi] + ' within ' + ELBOW[3]); });
          if (!(Math.abs(hd.lean - LEAN[hi]) <= LEAN[3])) F.push(nm + ': ' + at + ' ridden, he leans ' + hd.lean.toFixed(1) + ' degrees forward, and he leans ' + LEAN[hi] + ' within ' + LEAN[3]);
          if (!(Math.abs(hd.tilt - TILT[hi]) <= TILT[3])) F.push(nm + ': ' + at + ' ridden, his hips are tipped ' + hd.tilt.toFixed(1) + ' degrees forward, and they are tipped ' + TILT[hi] + ' within ' + TILT[3]);
          if (!(Math.abs(hd.look - LOOK[hi]) <= LOOK[3])) F.push(nm + ': ' + at + ' ridden, his head is turned ' + hd.look.toFixed(1) + ' degrees down, and he looks ahead, ' + LOOK[hi] + ' down within ' + LOOK[3]);
          held.push({ h: o.h, lean: hd.lean, tilt: hd.tilt, el: [hd.l.elbow, hd.r.elbow] }); }
        /* off it, before riding and after: his back straight and his arms hanging at his sides, as he stood */
        [['before riding', o.off0.arms], ['set off again', o.off1.arms]].forEach(([when, a]) => { if (!a) return;
          if (Math.abs(a.lean) > UPRIGHT) F.push(nm + ': ' + at + ' ' + when + ', he leans ' + a.lean.toFixed(1) + ' degrees, and off the motorbike his back is straight (within ' + UPRIGHT + ')');
          [['hips are tipped ', a.tilt], ['head is turned ', a.look]].forEach(([what, v]) => { if (Math.abs(v) > UPRIGHT) F.push(nm + ': ' + at + ' ' + when + ', his ' + what + v.toFixed(1) + ' degrees forward, and off the motorbike they are level (within ' + UPRIGHT + ')'); });
          ['l', 'r'].forEach(s => { if (a[s].hang > HANG) F.push(nm + ': ' + at + ' ' + when + ', his ' + (s === 'l' ? 'left' : 'right') + ' wrist is ' + a[s].hang.toFixed(1) + ' degrees from straight under his shoulder, and off the motorbike his arms hang at his sides (within ' + HANG + ')'); }); });
        const ft = o.on.feet; if (!ft) F.push(nm + ': ' + at + ' ridden, his feet or the motorbike were not drawn, so his feet were not measured');
        else ['l', 'r'].forEach(s => { const q = ft[s], side = s === 'l' ? 'left' : 'right', why = ' (his leg reaches ' + q.reach.toFixed(3) + ', the peg is ' + q.need.toFixed(3) + ' from his hip)';
          if (q.across > FOOTOFF) F.push(nm + ': ' + at + ' ridden, his ' + side + ' ankle is ' + q.across.toFixed(3) + ' from its footpeg across the ground' + why + ', and it stands over the peg within ' + FOOTOFF);
          else if (!(Math.abs(q.up - PEGR) <= FOOTUP)) F.push(nm + ': ' + at + ' ridden, the sole of his ' + side + ' shoe is ' + (q.up - PEGR).toFixed(3) + ' from the top of its footpeg' + why + ', and it rests on the top within ' + FOOTUP);
          else foot.push(o.h + ' ' + side + ' knee ' + q.knee.toFixed(0) + '°'); });
        /* set off, he stands on the street again: each sole on the ground and each knee straight, so nothing of the pegs is left in his legs */
        const sf = o.off1.feet; if (!sf) F.push(nm + ': ' + at + ' set off, his feet were not drawn, so where they stand was not measured');
        else ['l', 'r'].forEach(s => { const q = sf[s], side = s === 'l' ? 'left' : 'right';
          if (Math.abs(q.sole) > STANDSOLE || q.knee < STANDKNEE) F.push(nm + ': ' + at + ' set off, the sole of his ' + side + ' shoe is ' + q.sole.toFixed(3) + ' above the street and that knee is at ' + q.knee.toFixed(0) + '°, and standing it is on the street (within ' + STANDSOLE + ') with the knee straight (' + STANDKNEE + '° or more)'); }); });
      /* a shorter rider leans further to reach the same grips, and a taller one less */
      if (held.length === SEATH.length) for (let i = 1; i < held.length; i++) if (!(held[i - 1].lean >= held[i].lean)) F.push(nm + ': ridden, he leans ' + held[i - 1].lean.toFixed(1) + ' degrees at height ' + held[i - 1].h + ' and ' + held[i].lean.toFixed(1) + ' at height ' + held[i].h + ', and a shorter rider leans at least as far as a taller one');
      if (r.elsewhere.length) F.push(nm + ': set on, it is ridden in ' + r.elsewhere.join(', ') + ', and it is parked in ' + p.d.world + ' alone');
      if (got.length === SEATH.length && !r.elsewhere.length) said.push(nm + ': hips over the seat at heights ' + got.join('; ') + '; set off, he stood as before');
      /* 19 · the side stand: folded up while he rides, clear of the floor; down again once he is off, one motorbike throughout */
      if (!(r.standLow >= STANDCLEAR)) F.push(nm + ': folded, the side stand\'s lowest point is ' + r.standLow.toFixed(3) + ' above the floor, and folded it clears the floor by ' + STANDCLEAR);
      r.out.forEach(o => { const at = 'at height ' + o.h;
        if (o.on.stand.n !== 1 || !o.on.stand.up || o.on.stand.down) F.push(nm + ': ' + at + ' ridden, the scene holds ' + o.on.stand.n + ' motorbike(s), ' + (o.on.stand.up && !o.on.stand.down ? 'its stand folded up' : 'its stand not folded up') + ', and while he rides it holds one, its stand folded up');
        if (o.off1.stand.n !== 1 || !o.off1.stand.down || o.off1.stand.up) F.push(nm + ': ' + at + ' set off, the scene holds ' + o.off1.stand.n + ' motorbike(s), ' + (o.off1.stand.down && !o.off1.stand.up ? 'its stand down' : 'its stand not down') + ', and parked it holds one, its stand down as it was'); });
      [['while he rides', 'the parked one', r.spare.on], ['once he is off', 'the folded one', r.spare.off]].forEach(([when, which, n]) => {
        if (n !== 1) F.push(nm + ': the scene built again ' + when + ', ' + which + ', held aside, ' + (n === null ? 'was not there to watch' : 'heard dispose ' + n + ' time(s)') + ', and it is disposed once with the scene it belongs to'); });
      if (r.out.every(o => o.on.stand.n === 1 && o.on.stand.up && o.off1.stand.n === 1 && o.off1.stand.down) && r.standLow >= STANDCLEAR) said.push(nm + ': the side stand folded up while he rides, ' + r.standLow.toFixed(3) + ' above the floor at its lowest, and down again once he is off' + (r.spare.on === 1 && r.spare.off === 1 ? '; the mesh held aside disposed with its scene, riding and off' : ''));
      if (foot.length === 2 * SEATH.length) said.push(nm + ': feet on the footpegs, each knee bent to (180 is straight): ' + foot.join('; '));
      if (grip.length === 2 * SEATH.length) said.push(nm + ': hands on the grips, each this far from its grip: ' + grip.join('; ') + '; leaning ' + held.map(q => q.lean.toFixed(1) + ' degrees at ' + q.h + ', his hips ' + q.tilt.toFixed(1) + ' of them').join(', ') +
        '; elbows (left, right) ' + held.map(q => q.el.map(e => e.toFixed(1)).join(' and ') + ' at ' + q.h).join(', ') +
        (bent.length === 2 * SEATH.length ? '; each elbow out and below the line from shoulder to wrist: ' + bent.join('; ') : ''));
      /* the pose he confirmed for the middle height, and a shorter rider never more folded than the middle one (his shorter legs reach
         the same pegs straighter): read off the left knee, both knees being measured alike above */
      const kneeAt = h => { const o = r.out.find(x => x.h === h); return o && o.on.feet ? o.on.feet.l.knee : null; }, mid = kneeAt(1), low = kneeAt(SEATH[0]);
      if (mid !== null && Math.abs(mid - KNEEMID[0]) > KNEEMID[1]) F.push(nm + ': at height 1 ridden, his knee is at ' + mid.toFixed(0) + '°, and the pose for the middle height is ' + KNEEMID[0] + '° within ' + KNEEMID[1] + '°');
      if (mid !== null && low !== null && low < mid) F.push(nm + ': at height ' + SEATH[0] + ' ridden, his knee is at ' + low.toFixed(0) + '°, more folded than the middle height\'s ' + mid.toFixed(0) + '°, and a shorter rider is folded no more than the middle one'); }
    await P.pp.close(); }
  /* ── 14 · ON AND OFF (ride step 8a): beside it in 3D he gets on from every side; on it he gets off onto its left first; boxed in, he stays ── */
  for (const p of PARKS(NAMES).slice(0, 2)) { const nm = 'on and off, ' + p.name, P = await open({ street: true, bike: p.d }); errs(nm, P);
    const r = await P.pp.evaluate(swapOf, p.d).catch(e => ({ err: e.message })), d = p.d, way = ['down', 'left', 'up', 'right'][d.turn];
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else {
      if (r.sides.length < 2) F.push(nm + ': only ' + r.sides.length + ' side(s) of it are free on the test street, so getting on measures little');
      r.sides.forEach(o => { if (o.can !== 'on' || o.did !== 'on' || o.at[0] !== d.x || o.at[1] !== d.y || !o.ridden || o.dir !== way)
        F.push(nm + ': from its ' + o.k + ' side it answered ' + o.can + ' then ' + o.did + ', left him at ' + o.at + ' facing ' + o.dir + (o.ridden ? ', riding' : ', on foot') + '; he gets on onto ' + d.x + ',' + d.y + ' facing ' + way + ', riding'); });
      if (!r.off.want) F.push(nm + ': no side of it is free, so getting off measures nothing');
      else if (r.off.can !== 'off' || r.off.did !== 'off' || r.off.ridden || r.off.at[0] !== r.off.want[0] || r.off.at[1] !== r.off.want[1]) F.push(nm + ': getting off answered ' + r.off.can + ' then ' + r.off.did + ' and left him at ' + r.off.at + (r.off.ridden ? ' riding' : ' on foot') + '; he gets off onto ' + r.off.want + ' (its left first, then its right, behind, ahead), on foot');
      if (r.off.park !== r.park0) F.push(nm + ': getting on and off moved where it is parked, from ' + r.park0 + ' to ' + r.off.park + ', and it stays where it is parked');
      if (r.boxed.did !== 'noroom' || !r.boxed.ridden || r.boxed.at[0] !== d.x || r.boxed.at[1] !== d.y) F.push(nm + ': boxed in on every side it answered ' + r.boxed.did + ' and left him at ' + r.boxed.at + (r.boxed.ridden ? ' riding' : ' on foot') + '; it answers noroom and he stays on');
      [['two squares off', r.far], ['a corner off', r.diag], ['while stepping', r.walking], ['in the top camera, which draws nothing of it', r.flat], ['in another world', r.other]].forEach(([w, v]) => { if (v !== null) F.push(nm + ': ' + w + ' it answered ' + v + ', and there is nothing to do'); });
      if (r.sides.length >= 2 && r.off.want) said.push(nm + ': on from ' + r.sides.map(o => o.k).join(', ') + '; off onto ' + r.off.want + '; boxed in, he stayed on'); }
    await P.pp.close(); }
  /* ── 15 · THE BUTTON (ride step 8b): Get on beside it, Get off on it, in both languages; a tap on and off, Escape off;
     boxed in, the words of no room and he stays on; nothing of it in the top camera ── */
  { const WORD = { en: ['Get on the motorbike', 'Get off', 'No room to get off here.'], es: ['Subir a la moto', 'Bajar de la moto', 'Aquí no hay espacio para bajar.'] };
    for (const p of PARKS(NAMES).slice(0, 1)) { const nm = 'the button, ' + p.name, P = await open({ street: true, bike: p.d }); errs(nm, P);
      const r = await P.pp.evaluate(buttonOf, p.d).catch(e => ({ err: e.message }));
      if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
      else {
        for (const lg of ['en', 'es']) { const o = r[lg], W = WORD[lg];
          if (o.beside.hidden || o.beside.bike !== 'on' || o.beside.text !== W[0]) F.push(nm + ', in ' + lg + ': beside it the button is ' + JSON.stringify(o.beside) + ', and it shows "' + W[0] + '"');
          if (!o.tapped.ridden || o.tapped.hidden || o.tapped.bike !== 'off' || o.tapped.text !== W[1]) F.push(nm + ', in ' + lg + ': a tap on it left ' + JSON.stringify(o.tapped) + ', and he is on with the button showing "' + W[1] + '"');
          if (o.escaped.ridden || o.escaped.bike !== 'on') F.push(nm + ', in ' + lg + ': Escape on it left ' + JSON.stringify(o.escaped) + ', and he is off, beside it, the button showing "' + W[0] + '"'); }
        const x = r.boxed;
        if (x.bike !== 'noroom' || x.text !== WORD.en[1] || !x.after.ridden || x.toast.join('|') !== WORD.en[2]) F.push(nm + ': boxed in, the button was ' + JSON.stringify({ bike: x.bike, text: x.text }) + ', a tap left him ' + (x.after.ridden ? 'on' : 'off') + ' and said ' + JSON.stringify(x.toast) + '; it shows "' + WORD.en[1] + '", he stays on, and it says "' + WORD.en[2] + '" once');
        if (r.flat.bike) F.push(nm + ': in the top camera the button is the motorbike\'s (' + r.flat.text + '), and that camera draws nothing of it');
        said.push(nm + ': Get on and Get off in English and Spanish, a tap on, Escape off, boxed in it says so and he stays on, none in the top camera'); }
      await P.pp.close(); } }
  /* ── 16 · RIDING (ride steps 8c and 9b): the keys ride it, a shut square turns it, a door says get off first, twice walking
     speed, the top camera or another world gets him off where he rode to, and a reload parks it again ── */
  for (const p of PARKS(NAMES).slice(0, 1)) { const nm = 'riding, ' + p.name, P = await open({ street: true, bike: p.d, viewport: { width: 720, height: 900 } });   /* a screen the body is drawn on (BODYSCREEN) */ errs(nm, P);
    const r = await P.pp.evaluate(rideOf, p.d).catch(e => ({ err: e.message })), d = p.d, OFF = 'Get off the motorbike first.';
    const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else {
      if (r.got !== 'on') F.push(nm + ': getting on answered ' + r.got + ', so the keys were not asked');
      Object.keys(r.keys).forEach(k => { const o = r.keys[k], to = o.free ? o.n : [d.x, d.y];
        if (!o.ridden || o.moving !== o.free || !eq(o.at, to) || !eq(o.bike, to) || o.face !== k)
          F.push(nm + ': the ' + k + ' key left him at ' + o.at + (o.ridden ? ', on' : ', off') + (o.moving ? ', stepping' : '') + ', the motorbike at ' + o.bike + ' facing ' + o.face + '; toward a ' + (o.free ? 'free square it rides him and it there' : 'shut square it turns them where they are') + ', facing ' + k); });
      if (!r.door) F.push(nm + ': no side of it was free, so a door was not asked');
      else { const o = r.door;
        if (o.moving || !eq(o.at, [d.x, d.y]) || o.face !== o.key || !o.ridden || o.said.filter(m => m === OFF).length !== 1) F.push(nm + ': toward a door he was left at ' + o.at + (o.moving ? ', stepping' : '') + ', facing ' + o.face + ', and it said ' + JSON.stringify(o.said) + '; a door turns him where he is and says "' + OFF + '" once, whatever else the game says then');
        if (!eq(r.rode.at, r.rode.bike) || eq(r.rode.at, [d.x, d.y])) F.push(nm + ': after one ridden step he is at ' + r.rode.at + ' and the motorbike at ' + r.rode.bike + ', and it moves under him');
      if (!eq(r.drawn, r.rode.bike)) F.push(nm + ': after one ridden step the 3D motorbike is drawn at ' + r.drawn + ', and it is drawn where it stands, ' + r.rode.bike);
      if (!r.half.mesh || !eq(r.half.mesh, r.half.at.map(v => +v.toFixed(3)))) F.push(nm + ': halfway through a ridden step the 3D motorbike is drawn at ' + r.half.mesh + ', and it is drawn under him, at ' + r.half.at);
      /* his hands on the grips and his feet on the footpegs of the motorbike drawn where it has gone, not where it was parked */
      if (r.body) [['after one ridden step', r.held], ['halfway through a ridden step', r.half.held]].forEach(([when, q]) => {
        if (!q) { F.push(nm + ': ' + when + ' his body or the motorbike was not drawn, so his hands and feet were not measured'); return; }
        ['l', 'r'].forEach(s => { const o = q[s], side = s === 'l' ? 'left' : 'right';
          if (o.hand > HANDOFF) F.push(nm + ': ' + when + ', his ' + side + ' hand is ' + o.hand.toFixed(4) + ' from its grip on the motorbike drawn there, and it holds the grip within ' + HANDOFF);
          if (o.across > FOOTOFF) F.push(nm + ': ' + when + ', his ' + side + ' ankle is ' + o.across.toFixed(3) + ' from its footpeg on the motorbike drawn there, across the ground, and it stands over the peg within ' + FOOTOFF);
          else if (!(Math.abs(o.up - PEGR) <= FOOTUP)) F.push(nm + ': ' + when + ', the sole of his ' + side + ' shoe is ' + (o.up - PEGR).toFixed(3) + ' from the top of its footpeg on the motorbike drawn there, and it rests on the top within ' + FOOTUP); }); });
        if (r.top.ridden || !eq(r.top.bike, r.rode.bike)) F.push(nm + ': in the top camera he is ' + (r.top.ridden ? 'still on' : 'off') + ' and the motorbike at ' + r.top.bike + '; it gets him off and leaves it where he rode it, ' + r.rode.bike);
        else if (r.back3d) F.push(nm + ': back in 3D after the top camera he is on again, and he stays off');
        if (r.other && r.away) F.push(nm + ': in ' + r.other + ' he is still on, and another world gets him off');
        else if (r.other && r.home) F.push(nm + ': back in its world after ' + r.other + ' he is on again, and he stays off'); }
      const k = r.walk > 0 ? r.ride / r.walk : 0;
      if (!(k > 1.9 && k < 2.1)) F.push(nm + ': a ridden step ran ' + k.toFixed(2) + ' times as fast as a walked one, over one 16 ms frame each, and it runs twice as fast');
      if (!eq(r.reset, [d.x, d.y, d.turn])) F.push(nm + ': with its place forgotten, as opening the game again forgets it, the motorbike stands at ' + r.reset + ', and it goes back where the world parks it, ' + [d.x, d.y, d.turn]);
      said.push(nm + ': the four keys rode it or turned it, the 3D motorbike drawn under him after a step and halfway through one' + (r.body && r.held && r.half.held ? ' with his hands on its grips (' + [r.held, r.half.held].map(q => Math.max(q.l.hand, q.r.hand).toFixed(3)).join(', ') + ') and his ankles over its footpegs (' + [r.held, r.half.held].map(q => Math.max(q.l.across, q.r.across).toFixed(3)).join(', ') + ')' : '') + ', a door said to get off first once, a ridden step ran ' + k.toFixed(2) + ' times a walked one, the top camera and ' + (r.other || 'no other world') + ' got him off where he rode to, and a reload parked it again'); }
    await P.pp.close(); }
  /* ── 20 · GETTING ON AND OFF AS A MOVEMENT (ride step 19): a short movement, not a jump; ridden only once seated; the keys wait ── */
  for (const [vw, card] of [[{ width: 720, height: 900 }, false], [{ width: 360, height: 640 }, true]]) {
    const p = PARKS(NAMES)[0], nm = 'getting on and off, ' + (card ? 'his card (a narrow screen), ' : '') + p.name, P = await open({ street: true, bike: p.d, viewport: vw }); errs(nm, P);
    const r = await P.pp.evaluate(mountOf, p.d).catch(e => ({ err: e.message })), d = p.d;
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else if (!card && !r.body) said.push(nm + ': this world takes no body for him (BODYTAKE), so only the timing was asked');
    else {
      const ON = r.ON === null ? MOUNTMS.on[0] : r.ON, OFF = r.OFF === null ? MOUNTMS.off[0] : r.OFF, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      if (r.ON === null || r.OFF === null) F.push(nm + ': the engine names no ' + [r.ON === null ? 'BIKEONMS' : '', r.OFF === null ? 'BIKEOFFMS' : ''].filter(Boolean).join(' or ') + ', so the movement\'s timings are not named numbers (measured here against ' + MOUNTMS.on[0] + ' and ' + MOUNTMS.off[0] + ' ms)');
      else { if (!(Math.abs(r.ON - MOUNTMS.on[0]) <= MOUNTMS.on[1])) F.push(nm + ': BIKEONMS is ' + r.ON + ', and getting on takes about ' + MOUNTMS.on[0] + ' ms (within ' + MOUNTMS.on[1] + ')');
        if (!(Math.abs(r.OFF - MOUNTMS.off[0]) <= MOUNTMS.off[1])) F.push(nm + ': BIKEOFFMS is ' + r.OFF + ', and getting off takes about ' + MOUNTMS.off[0] + ' ms (within ' + MOUNTMS.off[1] + ')'); }
      const seatAt = o => o.body && o.body.hips[1] - r.seat[1] >= 0 && o.body.hips[1] - r.seat[1] <= SEATUP && Math.hypot(o.body.hips[0] - r.seat[0], o.body.hips[2] - r.seat[2] + SEATBACK[1]) <= SEATOFF;   /* the middle height is the one asked here */
      const over = (o, s) => o.body && Math.abs(o.body[s].ankle[0]) < OVERBACK && o.body[s].ankle[1] > r.seat[1] && o.body[s].ankle[2] < r.seat[2];
      const ms = t => t + ' ms', side = s => (s === 'l' ? 'left' : 'right');
      Object.keys(r.runs).forEach(k => { const q = r.runs[k], at = nm + ', ' + k;
        if (q.err) { F.push(at + ': ' + q.err + ', so nothing was asked'); return; }
        const on = /^on/.test(k), dur = on ? ON : OFF, S = q.side === 'right' ? -1 : 1, near = S > 0 ? 'l' : 'r', far = S > 0 ? 'r' : 'l', want = on ? [d.x, d.y] : r.sq[q.side];
        const during = q.frames.filter(o => o.el < dur), end = q.frames.find(o => o.el >= dur);
        if (q.pressed !== (on ? 'on' : 'off')) { F.push(at + ': the button was ' + JSON.stringify(q.pressed) + ' when pressed, and it is Get ' + (on ? 'on' : 'off') + ' there, so nothing was asked'); return; }
        if (!end) { F.push(at + ': no frame was drawn ' + ms(dur) + ' after the press, so its end was not asked'); return; }
        /* not ridden while it moves: getting on, until he is seated at its end; getting off, from its start */
        { const rid = (on ? during : [q.first].concat(q.frames)).find(o => o.ridden);
          if (rid) F.push(at + ': ' + ms(rid.el) + ' after the press he counts as riding (bikeRidden answers), and ' + (on ? 'he rides only from the moment he is seated, at its end, ' + ms(dur) : 'getting off he stops counting as riding at its start')); }
        if (on) { const sat = during.find(o => o.el < dur / 2 && seatAt(o));
          if (sat) F.push(at + ': ' + ms(sat.el) + ' after the press his hips are on the seat already, and getting on is a movement of ' + ms(dur) + ', not a jump'); }
        else if (!card) { const there = during.find(o => o.el < dur / 2 && o.body && Math.hypot(o.body.at[0] - want[0], o.body.at[1] - want[1]) < 0.05);
          if (there) F.push(at + ': ' + ms(there.el) + ' after the press he stands on ' + want + ' already, and getting off is a movement of ' + ms(dur) + ', not a jump'); }
        /* the keys and taps tried while it moves leave him as he was, and nothing is left over for after it */
        if (q.can !== null) F.push(at + ': pressed again as it starts, bikeSwap answers ' + JSON.stringify(q.can) + ', and nothing can be pressed until it ends');
        q.tried.forEach(t => { if (!eq(t.before.at, t.after.at) || t.before.dir !== t.after.dir || t.after.moving) F.push(at + ': the keys and the button pressed ' + ms(t.el) + ' in left him at ' + t.after.at + ' facing ' + t.after.dir + (t.after.moving ? ', stepping' : '') + ', from ' + t.before.at + ' facing ' + t.before.dir + ', and keys and taps wait until it ends'); });
        { const a = q.after; if (!eq(a.at, want) || a.moving || a.ridden !== on || (on && a.dir !== r.way)) F.push(at + ': ' + ms(a.el) + ' after the press he is at ' + a.at + (a.ridden ? ', riding' : ', on foot') + (a.moving ? ', stepping' : '') + ', facing ' + a.dir + ', and once it ends he ' + (on ? 'sits on it at ' + want + ' facing ' + r.way + ', riding' : 'stands on ' + want + ', on foot') + ', still: nothing pressed during it is done after'); }
        /* the motorbike stands as it was parked, upright, its turn the same, throughout */
        { const b0 = q.first.bike, moved = [q.first].concat(q.frames).find(o => !o.bike || o.bike.rx || o.bike.rz || o.bike.ry !== b0.ry || o.bike.x !== b0.x || o.bike.y !== b0.y || o.bike.z !== b0.z || o.bike.n !== 1);
          if (!b0) F.push(at + ': the motorbike was not drawn, so its turn and roll were not asked');
          else if (moved) F.push(at + ': ' + ms(moved.el) + ' after the press the motorbike ' + (moved.bike ? 'stands at ' + [moved.bike.x, moved.bike.y, moved.bike.z] + ' turned ' + moved.bike.ry + ', rolled ' + moved.bike.rz + ' and tipped ' + moved.bike.rx + ', ' + moved.bike.n + ' in the scene' : 'is not drawn') + ', and it stands upright where it is parked, turned as it was (' + [b0.x, b0.y, b0.z] + ', ' + b0.ry + ')'); }
        /* its stand: down until he is seated at the end of getting on, and down from the start of getting off */
        { const wrong = on ? (during.find(o => o.bike && o.bike.folded) || (end.bike && !end.bike.folded ? end : null)) : q.frames.find(o => o.bike && o.bike.folded);   /* each frame drawn since the press (the sample taken at the press itself shows the frame before it) */
          if (wrong) F.push(at + ': ' + ms(wrong.el) + ' after the press the side stand is ' + (wrong.bike.folded ? 'folded up' : 'down') + ', and it ' + (on ? 'folds as he is seated at the end, ' + ms(dur) : 'is down from the start of getting off')); }
        if (!card) {
          if (!end.body) { F.push(at + ': his body was not drawn ' + ms(end.el) + ' after the press, so where he ends was not measured'); return; }
          /* the leg that goes over: the right getting on from the left (the left from the right), over the back, behind the seat and above it; the other stays on its own side */
          if (!q.frames.some(o => over(o, far))) F.push(at + ': his ' + side(far, S) + ' ankle never passes over the back of the motorbike (within ' + OVERBACK + ' of its middle, above the seat and behind it), and it is the ' + side(far, S) + ' leg that swings over');
          { const cross = q.frames.find(o => o.body && o.body[near].ankle[0] * S < 0.02); if (cross) F.push(at + ': ' + ms(cross.el) + ' after the press his ' + side(near, S) + ' ankle is at ' + cross.body[near].ankle[0].toFixed(3) + ' across the motorbike, and that leg stays on its ' + (S > 0 ? 'left' : 'right') + ' side'); }
          if (q.side === 'front') { const mid = during.find(o => o.el >= dur / 2); if (mid && mid.body && !(mid.body.hips[0] > 0.05)) F.push(at + ': halfway, his hips are ' + mid.body.hips[0].toFixed(3) + ' to the motorbike\'s left of its middle, and from in front he gets on from its left side'); }
          if (on) { const e = end.body;
            if (!seatAt(end)) F.push(at + ': ' + ms(end.el) + ' after the press his hips are ' + (e.hips[1] - r.seat[1]).toFixed(3) + ' above the seat and ' + Math.hypot(e.hips[0] - r.seat[0], e.hips[2] - r.seat[2] + SEATBACK[1]).toFixed(3) + ' across the ground from ' + SEATBACK[1] + ' behind its middle, and at its end he is seated');
            ['l', 'r'].forEach((s, i) => { const pg = r.pegs[i], nmS = s === 'l' ? 'left' : 'right', hand = e[s].grasp, acr = Math.hypot(e[s].ankle[0] - pg[0], e[s].ankle[2] - pg[2]);
              if (!(hand !== null && hand <= HANDOFF)) F.push(at + ': ' + ms(end.el) + ' after the press his ' + nmS + ' hand is ' + (hand === null ? 'nowhere, as he does not ride,' : hand.toFixed(4)) + ' from its grip, and at its end he holds the grips within ' + HANDOFF);
              if (acr > FOOTOFF) F.push(at + ': ' + ms(end.el) + ' after the press his ' + nmS + ' ankle is ' + acr.toFixed(3) + ' from its footpeg across the ground, and at its end it stands over the peg within ' + FOOTOFF);
              else if (!(Math.abs(e[s].sole - pg[1] - PEGR) <= FOOTUP)) F.push(at + ': ' + ms(end.el) + ' after the press the sole of his ' + nmS + ' shoe is ' + (e[s].sole - pg[1] - PEGR).toFixed(3) + ' from the top of its footpeg, and at its end it rests on the top within ' + FOOTUP); }); }
          else { const down = s => q.frames.findIndex(o => o.body && o.body[s].sole <= STANDSOLE), dn = down(near), df = down(far);
            if (dn < 0 || df < 0) F.push(at + ': his ' + (dn < 0 ? side(near, S) : side(far, S)) + ' foot never reaches the street, and both are down at its end');
            else if (!(dn < df)) F.push(at + ': his ' + side(far, S) + ' foot reaches the street ' + ms(q.frames[df].el) + ' after the press and his ' + side(near, S) + ' ' + ms(q.frames[dn].el) + ', and the ' + side(near, S) + ' foot goes down first');
            const e = end.body;
            if (Math.hypot(e.at[0] - want[0], e.at[1] - want[1]) > 1e-3) F.push(at + ': ' + ms(end.el) + ' after the press he stands at ' + e.at + ', and at its end he stands on ' + want);
            ['l', 'r'].forEach(s => { if (Math.abs(e[s].sole) > STANDSOLE || e[s].knee < STANDKNEE) F.push(at + ': ' + ms(end.el) + ' after the press the sole of his ' + (s === 'l' ? 'left' : 'right') + ' shoe is ' + e[s].sole.toFixed(3) + ' above the street and that knee is at ' + e[s].knee.toFixed(0) + '°, and at its end he stands (within ' + STANDSOLE + ', the knee ' + STANDKNEE + '° or more)'); }); } }
      });
      said.push(nm + ': getting on took ' + ON + ' ms and getting off ' + OFF + ' ms, ' + Object.keys(r.runs).join(', ') + (card ? ', timed only' : ', each with the leg over the back, the keys waiting, the motorbike upright'));
    }
    await P.pp.close(); }
  /* ── 21 · ACROSS A WORLD'S EDGE (mq-v377): a way out on a world's edge marked ride takes him and it through together, seated;
     every other way out gets him off first, as before; a mark said wrong is refused at boot, one warning each ── */
  { const d = EDGE.park, nm = 'across a world\'s edge', P = await open({ street: true, bike: d, edge: true, viewport: { width: 720, height: 900 } }); errs(nm, P);
    const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), OFF = 'Get off the motorbike first.';
    const where = o => o ? o.world + ' ' + o.at + (o.ridden ? ', riding' : ', on foot') + (o.moving ? ', stepping' : '') + ', facing ' + o.dir + ', the motorbike ' + (o.bike ? 'in ' + o.bike.world + ' at ' + o.bike.at + ' facing ' + o.bike.face : 'nowhere') : 'nothing';
    const want = (what, o, w, xy, ridden, bw, bxy, face) => { if (!o) { F.push(nm + ': ' + what + ': nothing was read'); return false; }
      const ok = o.world === w && eq(o.at, xy) && o.ridden === ridden && !o.moving && o.bike && o.bike.world === bw && eq(o.bike.at, bxy) && (!face || o.bike.face === face);
      if (!ok) F.push(nm + ': ' + what + ': he is in ' + where(o) + ', and he is in ' + w + ' ' + xy + (ridden ? ', riding' : ', on foot') + ', still, the motorbike in ' + bw + ' at ' + bxy + (face ? ' facing ' + face : ''));
      return ok; };
    const drawn = (what, q, w, xy, seated) => { if (!q) return;
      if (q.n !== 1 || q.all !== 1 || !eq(q.mesh, xy)) F.push(nm + ': ' + what + ': ' + w + '\'s 3D scene holds ' + q.n + ' motorbike(s) (' + q.all + ' in the whole scene), drawn at ' + q.mesh + ', and it holds one, at ' + xy);
      else if (seated && r.body && !(q.seat !== null && q.seat < 0.3)) F.push(nm + ': ' + what + ': his body stands ' + q.seat + ' from the motorbike drawn in ' + w + ', and he sits on it'); };
    const turned = (what, o, xy, face, saidOff) => { if (!o) return;
      if (o.moving || !o.ridden || !eq(o.at, xy) || !o.bike || !eq(o.bike.at, xy) || o.bike.face !== face || (saidOff && o.said.filter(m => m === OFF).length !== 1))
        F.push(nm + ': ' + what + ': he is in ' + where(o) + (saidOff ? ' and it said ' + JSON.stringify(o.said) : '') + ', and it turns him where he is, on it, facing ' + face + (saidOff ? ', and says "' + OFF + '" once' : '')); };
    const r = P.s.engine ? await P.pp.evaluate(crossOf, [d, null]).catch(e => ({ err: e.message })) : { err: 'the page has no engine' };
    if (P.s.bad.length) F.push(nm + ': the boot refused the motorbike parked at ' + JSON.stringify(d) + ': ' + P.s.bad[0]);
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else {
      if (r.got !== 'on' || !want('on it where bk parks it', r.on, 'bk', [d.x, d.y], true, 'bk', [d.x, d.y], 'right')) F.push(nm + ': getting on answered ' + r.got + ', so riding across was not asked');
      else {
        want('ridden to the square before bk\'s marked "⇛"', r.edge, 'bk', [18, 5], true, 'bk', [18, 5], 'right');
        /* 1 · through the marked way out: both in bn, seated, at its landing, and the motorbike's place is there */
        if (want('ridden through bk\'s "⇛", marked ride', r.arrived, 'bn', [1, 3], true, 'bn', [1, 3], 'right')) drawn('just through into bn', r.arrivedScene, 'bn', [1, 3], true);
        /* 2 · in bn it rides as in bk */
        if (!(Math.abs(r.pace - 16 / 120) < 1e-9)) F.push(nm + ': in bn one 16 ms frame of a ridden step goes ' + r.pace + ' of a square, and a ridden step takes 120 ms there as in bk (16/120), twice walking pace');
        want('in bn, the right key', r.step, 'bn', [2, 3], true, 'bn', [2, 3], 'right');
        turned('in bn, ridden up into its north wall', r.wall, [2, 1], 'up', false);
        turned('in bn, ridden into a person', r.person, [2, 1], 'right', false);
        turned('in bn, ridden into its door "E"', r.door, [10, 4], 'right', true);
        turned('in bn, ridden into "⇜", whose ride is said wrong', r.v, [1, 5], 'left', true);
        turned('in bn, ridden into "⇞", whose landing is a door', r.w, [3, 1], 'up', true);
        /* 1 · back through bn's marked "⇛": both in bk at its landing */
        if (want('ridden back through bn\'s "⇛", marked ride', r.back, 'bk', [18, 5], true, 'bk', [18, 5], 'left')) drawn('back in bk', r.backScene, 'bk', [18, 5], true);
        want('ridden through bk\'s "⇛" once more', r.again, 'bn', [1, 3], true, 'bn', [1, 3], 'right');
        /* 3 · off in bn, it stays there; on foot away to bk and back, it is where he left it */
        if (r.offGot !== 'off') F.push(nm + ': getting off in bn answered ' + r.offGot + ', and on it there he gets off as in bk');
        else if (r.off && (r.off.ridden || r.off.world !== 'bn' || !r.off.bike || r.off.bike.world !== 'bn' || !eq(r.off.bike.at, [2, 3]))) F.push(nm + ': got off in bn: he is in ' + where(r.off) + ', and he stands beside it, on foot, the motorbike left in bn at 2,3');
        else drawn('got off in bn', r.offScene, 'bn', [2, 3], false);
        if (want('on foot through bn\'s "⇛" into bk', r.away, 'bk', [18, 5], false, 'bn', [2, 3], 'right') && r.awayScene && (r.awayScene.n || r.awayScene.all))
          F.push(nm + ': on foot in bk, its motorbike left in bn: bk\'s 3D scene holds ' + r.awayScene.n + ' motorbike(s) (' + r.awayScene.all + ' in the whole scene), and it holds none');
        if (want('on foot back through bk\'s "⇛" into bn', r.home, 'bn', [1, 3], false, 'bn', [2, 3], 'right')) drawn('on foot back in bn', r.homeScene, 'bn', [2, 3], false);
        if (!r.reset || r.reset.world !== d.world || !eq(r.reset.at, [d.x, d.y]) || r.reset.face !== 'right') F.push(nm + ': with its place forgotten, as opening the game again forgets it, the motorbike stands ' + (r.reset ? 'in ' + r.reset.world + ' at ' + r.reset.at + ' facing ' + r.reset.face : 'nowhere') + ', and it goes back where the world parks it, bk ' + [d.x, d.y] + ' facing right');
        /* 4 · an unmarked way out and a door (marked ride, and a door) still get him off first; off, on foot through "⇝", it stays behind */
        if (r.got2 !== 'on') F.push(nm + ': getting on again in bk answered ' + r.got2 + ', so the unmarked way out was not asked');
        else {
          turned('in bk, ridden into "⇝", which says nothing of riding', r.u, [18, 2], 'right', true);
          turned('in bk, ridden into its door "E", marked ride', r.doorE, [10, 8], 'down', true);
          if (r.offGot2 !== 'off') F.push(nm + ': getting off before "⇝" answered ' + r.offGot2 + ', so walking through it was not asked');
          else want('off before "⇝", and on foot through it', r.through, 'bn', [1, 5], false, 'bk', [18, 2], 'right'); }
      }
      /* 5 · each mark said wrong refused at boot, one warning each, in its own words, and none of the three ridden through */
      { const got = r.warn || [];
        EDGEWARN.forEach(m => { const n = got.filter(g => g === m).length; if (n !== 1) F.push(nm + ': the boot said ' + JSON.stringify(m) + ' ' + n + ' time(s), and it says it once' + (got.length ? ' (it said ' + JSON.stringify(got).slice(0, 300) + ')' : ' (it said nothing of the motorbike)')); });
        const other = got.filter(g => EDGEWARN.indexOf(g) < 0); if (other.length) F.push(nm + ': the boot said ' + JSON.stringify(other).slice(0, 300) + ' of the motorbike, and it says the three refusals alone'); }
      if (!r.ways) F.push(nm + ': the engine has no bikeWay, so which ways out are ridden through was not read');
      else { const W = r.way, yes = ['bk2', 'bn2'], no = ['bku', 'bkE', 'bnv', 'bnw', 'bnE'];
        yes.forEach(k => { if (!W[k]) F.push(nm + ': bikeWay says ' + k + ' is not ridden through, and it is marked ride on a world\'s edge'); });
        no.forEach(k => { if (W[k]) F.push(nm + ': bikeWay says ' + k + ' is ridden through, and it is not'); }); }
      said.push(nm + ': ridden through bk\'s "⇛" into bn and back, seated at each landing, the motorbike drawn there' + (r.body ? ' under him' : '') + '; in bn its pace, a wall, a person, a door and two ways refused stop it as in bk; got off in bn it stayed there while he walked to bk and back; "⇝" and bk\'s door got him off first and on foot it stayed behind; three marks refused at boot, one warning each');
    }
    await P.pp.close(); }
  /* ── 22 · THE WHEELS TURN (mq-v378): ridden, each wheel turns about its axle as far as the motorbike goes over its radius;
     parked and while he gets on or off they are still; a stop and a start, or a world crossed, jump nothing; nothing else turns ── */
  for (const [edge, d] of [[false, PARKS(NAMES)[0].d], [true, EDGE.park]]) {
    const nm = 'the wheels turn, ' + (edge ? 'across a world\'s edge' : PARKS(NAMES)[0].name), P = await open({ street: true, bike: d, edge, viewport: { width: 720, height: 900 } }); errs(nm, P);
    const r = P.s.engine ? await P.pp.evaluate(wheelsOf, [d, edge, null]).catch(e => ({ err: e.message })) : { err: 'the page has no engine' };
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else {
      const fr = r.frames, bad = [], push = m => { if (bad.length < 6) bad.push(m); }, f3 = v => (+v).toFixed(4), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
      const RAD = r.radius, rode = { d: 0, a: {} }; r.names.forEach(k => { rode.a[k] = 0; });
      if (r.names.length !== 2 || r.names.some(k => !(RAD[k] > 0))) F.push(nm + ': the library names the wheels ' + JSON.stringify(r.names) + ' with axles ' + JSON.stringify(RAD) + ', and it names two, each turning about an axle above the floor');
      const unread = fr.find(o => !o.bike || !o.wheels);
      if (unread) F.push(nm + ': ' + (unread.bike ? 'the motorbike drawn while ' + unread.phase + ' has ' + unread.corners[0] + ' corners, and the library\'s ' + unread.corners[1] : 'no motorbike was drawn while ' + unread.phase) + ', so its wheels were not read');
      else {
        fr.forEach((o, i) => { const at = o.phase + ', frame ' + (i + 1) + ' (in ' + o.world + ')';
          /* nothing but the wheels moves in the mesh, and each wheel turns whole: one angle for every corner, none along its axle, its normals with it */
          if (o.other > 1e-6 || o.otherN > 1e-6) push(at + ': a part that is not a wheel moved ' + f3(Math.max(o.other, o.otherN)) + ' in the motorbike\'s own frame, and only the wheels turn');
          r.names.forEach(k => { const w = o.wheels[k];
            if (!w || !w.corners) { push(at + ': the mesh has no corners of ' + k); return; }
            if (w.spread > WHEELEPS || w.along > 1e-6 || w.normals > WHEELEPS) push(at + ': ' + k + '\'s corners spread ' + f3(w.spread) + ' about its angle, moved ' + f3(w.along) + ' along its axle and its normals ' + f3(w.normals) + ' off it, and it turns whole, about its axle'); });
          if (o.phase === 'parked' && i === 0) r.names.forEach(k => { if (Math.abs(o.wheels[k].angle) > WHEELEPS) push(at + ': parked before he ever rode it, ' + k + ' is turned ' + f3(o.wheels[k].angle) + ', and it stands as the library builds it'); });
          if (!i) return;
          const q = fr[i - 1], same = q.world === o.world;
          /* how far it went along its front this frame: nothing when the world changed under it (a jump, not a roll) */
          const jump = !same || o.phase === 'set off by a jump', ds = jump ? 0 : (o.bike.x - q.bike.x) * Math.sin(o.bike.ry) + (o.bike.z - q.bike.z) * Math.cos(o.bike.ry);
          rode.d += Math.abs(ds);
          if (o.phase === 'set off by a jump' && Math.hypot(o.bike.x - q.bike.x, o.bike.z - q.bike.z) < 1) push(at + ': the motorbike was set ' + f3(Math.hypot(o.bike.x - q.bike.x, o.bike.z - q.bike.z)) + ' off, and the jump sets it a square or more off, so a jump was not asked');
          if ((o.phase !== 'ridden' || o.mount || q.mount) && !jump && Math.abs(ds) > 1e-6) push(at + ': the motorbike moved ' + f3(ds) + ' while ' + o.phase + (o.mount ? ' (getting on or off)' : '') + ', and it stands still then');
          r.names.forEach(k => { const da = wrap(o.wheels[k].angle - q.wheels[k].angle), want = ds / RAD[k]; rode.a[k] += da;
            if (Math.abs(da - want) > WHEELEPS) push(at + ': ' + k + ' turned ' + f3(da) + ' while the motorbike went ' + f3(ds) + (!jump ? '' : same ? ' (set off by a jump, which is no roll)' : ' (a world crossed, which is no roll)') + ' along its front, and it turns ' + f3(want) + ' (that over its radius, ' + RAD[k] + ', forward as it goes forward)' + (o.phase === 'ridden' ? '' : '; ' + (o.mount || q.mount ? 'getting on or off' : o.phase) + ' it is still')); }); });
        bad.forEach(m => F.push(nm + ': ' + m));
        /* it was ridden far enough to measure, and over the whole ride each wheel turned as far as it went over its radius */
        const want = edge ? 3 : 7;
        if (rode.d < want - 0.01) F.push(nm + ': the motorbike went ' + f3(rode.d) + ' squares, and it is ridden ' + want + ', so its wheels were barely asked');
        r.names.forEach(k => { const turned = rode.a[k] * RAD[k];
          if (Math.abs(turned - rode.d) > WHEELTOTAL * rode.d) F.push(nm + ': over the whole ride ' + k + '\'s edge went ' + f3(turned) + ' (its turn, ' + f3(rode.a[k]) + ', times its radius) while the motorbike went ' + f3(rode.d) + ', and they are the same within ' + (WHEELTOTAL * 100) + ' per cent'); });
        if (edge && r.crossed !== 'bn') F.push(nm + ': ridden through bk\'s "⇛" he is in ' + r.crossed + ', and he is in bn, so the crossing was not asked');
        if (!edge && (r.off !== 'off' || r.again !== 'on')) F.push(nm + ': getting off answered ' + r.off + ' and on again ' + r.again + ', so the wheels parked after riding were not asked');
        if (!bad.length) said.push(nm + ': ' + fr.length + ' frames; ridden ' + f3(rode.d) + ' squares, each wheel\'s edge went ' + r.names.map(k => f3(rode.a[k] * RAD[k])).join(' and ') + '; still while parked and getting on and off, nothing else of it turned' + (edge ? ', no jump through the world\'s edge' : ', no jump at the stop and the start'));
      }
    }
    await P.pp.close(); }
  /* ── 23 · IT SHUTS NOTHING (mq-v379): where the motorbike would shut a door, a way out or the only path between two sides, he and
     it roll back first, seated, and he gets off there; everywhere else as on the engine before; nowhere to go, he stays on ── */
  { const nm = 'it shuts nothing', opts = { street: true, bike: SHUT.park, shut: true, viewport: { width: 720, height: 900 } }, P = await open(opts); errs(nm, P);
    const r = P.s.engine ? await P.pp.evaluate(shutOf, [SHUT, null]).catch(e => ({ err: e.message })) : { err: 'the page has no engine' };
    if (P.s.bad.length) F.push(nm + ': the boot refused the motorbike parked at ' + json(SHUT.park) + ': ' + P.s.bad[0]);
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else {
      const eq = (a, b) => json(a) === json(b), f3 = v => (+v).toFixed(4), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), OFF = r.off || 1200, before = F.length;
      const where = o => o.at + (o.ridden ? ', riding' : ', on foot') + (o.moving ? ', stepping' : '') + (o.mount ? ', getting off' : '') + ', the motorbike at ' + o.place + ' facing ' + o.face;
      const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      const rolled = []; let most = 0;
      Object.keys(r.rolls).forEach(k => { const o = r.rolls[k], p = SHUT.rolls[k], fr = o.frames, bad = [], push = m => { if (!bad.length) bad.push(m); }, n = p.over.length, way = [p.at].concat(p.over), stop = p.over[n - 1];
        if (o.label !== 'off') push('the button there says ' + o.label + ', and it offers to get off');
        /* where it all ends: him beside it, on foot, the motorbike where it shuts nothing */
        const e = o.end;
        if (e.world !== 'bs' || e.ridden || e.mount || e.moving || !eq(e.at, p.off) || !eq(e.place, stop) || e.face !== p.faces) push('pressed at ' + p.at + ' facing ' + p.face + ', it ends with him at ' + where(e) + '; left there it shuts ' + p.thing + ', so they roll back to ' + stop + ', facing ' + p.faces + ', and he gets off at ' + p.off);
        /* the roll: every frame from the press to the first of getting off, him seated on it, along the squares, at a ridden step's pace */
        const g = fr.findIndex(q => q.mount), roll = fr.slice(0, g < 0 ? fr.length : g + 1), ms = (g + 1) * 16;
        if (g < 0) push('he never began to get off');
        else {
          if (ms < n * 120 - 16 || ms > n * 128 + 16) push('getting off began ' + ms + ' ms after the press, and ' + n + ' square(s) at a ridden step\'s 120 ms take ' + n * 128 + ' of its 16 ms frames');
          let gone = 0; const turn = {}; Object.keys(r.radius).forEach(w => { turn[w] = 0; });
          roll.forEach((q, i) => { const at = 'frame ' + (i + 1) + ' of the roll: ', was = i ? roll[i - 1] : o.first, i0 = Math.min(n - 1, Math.floor(i / 8)), a = way[i0], z = way[i0 + 1], t = Math.min(1, (i % 8 + 1) * 16 / 120), want = [a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t];
            if (!q.mesh) { push(at + 'no motorbike is drawn'); return; }
            if (q.n !== 1) push(at + q.n + ' motorbikes are in the scene, and there is one');
            if (i < roll.length - 1 && (!q.ridden || !q.folded || (r.body && !(q.seat < 0.3)))) push(at + 'he is ' + (q.ridden ? 'riding' : 'not riding') + ', his body ' + q.seat + ' from it, its stand ' + (q.folded ? 'up' : 'down') + ', and he stays seated on it until it has rolled');
            if (Math.hypot(q.mesh[0] - want[0], q.mesh[1] - want[1]) > 0.002) push(at + 'the motorbike is drawn at ' + q.mesh + ', and it rolls from ' + a + ' to ' + z + ', by then at ' + want.map(v => +v.toFixed(3)));
            if (i < roll.length - 1 && !eq(q.f, q.mesh)) push(at + 'he is drawn sliding at ' + q.f + ', and the motorbike at ' + q.mesh);
            if (Math.hypot(q.front[0] - D[p.faces][0], q.front[1] - D[p.faces][1]) > 0.002 || q.face !== p.faces) push(at + 'it faces ' + q.face + ' (drawn ' + q.front + '), and it rolls back facing ' + p.faces);
            const ds = (q.mesh[0] - was.mesh[0]) * q.front[0] + (q.mesh[1] - was.mesh[1]) * q.front[1]; gone += ds;
            if (Math.abs(Math.hypot(q.mesh[0] - was.mesh[0], q.mesh[1] - was.mesh[1]) - Math.abs(ds)) > 0.001) push(at + 'it slides sideways');
            Object.keys(r.radius).forEach(w => { const da = wrap(q.wheels[w] - was.wheels[w]); turn[w] += da;
              if (Math.abs(da - ds / r.radius[w]) > 0.02) push(at + w + ' turned ' + f3(da) + ' while the motorbike went ' + f3(ds) + ' along its front, and it turns ' + f3(ds / r.radius[w]) + ' (that over its radius, backward as it rolls back)'); }); });
          Object.keys(turn).forEach(w => { const edge = turn[w] * r.radius[w]; if (Math.abs(edge + n) > 0.01 * n) push('over the roll ' + w + '\'s edge went ' + f3(edge) + ', and the motorbike rolled back ' + n + ' (' + f3(-n) + ')'); });
          /* and then getting off is what it always was: the movement's own time, the wheels still */
          const rest = fr.slice(g), done = rest.findIndex(q => !q.mount), t = done * 16;
          if (done < 0 || Math.abs(t - OFF) > 32) push('getting off, once it has rolled, takes ' + (done < 0 ? 'for ever' : t + ' ms') + ', and it takes ' + OFF + ' as anywhere');
          rest.forEach((q, i) => { if (i && (!eq(q.mesh, rest[0].mesh) || Object.keys(q.wheels).some(w => Math.abs(wrap(q.wheels[w] - rest[0].wheels[w])) > 1e-6))) push('the motorbike moves while he gets off'); });
          rolled.push(k + ', ' + n + ' back in ' + ms + ' ms'); most = Math.max(most, n); }
        if (o.said.length) push('it said ' + json(o.said) + ', and it says nothing');
        bad.forEach(m => F.push(nm + ': ' + k + ': ' + m)); });
      /* (a) the door is reached on foot, by its one approach, and gone through */
      if (r.walk.world !== 'bk' || !eq(r.walk.before, [4, 1])) F.push(nm + ': got off in front of the door at 4,0, he walked from ' + r.walk.from + ' to ' + (r.walk.before || 'nowhere') + ' and is in ' + (r.walk.world || 'bs') + ', and he walks to 4,1, the door\'s one approach, and through it into bk');
      /* (c, f) where it would shut nothing: his square, the motorbike's and every frame the engine before's */
      { const Q = B0.src ? await open(Object.assign({ base: B0.src }, opts)) : null, b = Q ? await Q.pp.evaluate(shutOf, [SHUT, 'open']).catch(e => ({ err: e.message })) : null;
        if (b && b.err) F.push(nm + ': on ' + B0.ref + '\'s engine: ' + b.err + ', so the open places were not held to it');
        Object.keys(r.open).forEach(k => { const o = r.open[k], p = SHUT.open[k], e = o.end, m = o.frames.findIndex(q => !q.mount);
          if (!o.pressed.mount || o.pressed.moving || !eq(e.place, p.at) || e.face !== p.face || e.ridden || Math.abs(e.at[0] - p.at[0]) + Math.abs(e.at[1] - p.at[1]) !== 1 || Math.abs((m + 1) * 16 - OFF) > 32)
            F.push(nm + ': ' + k + ': pressed at ' + p.at + ' facing ' + p.face + ' he ' + (o.pressed.mount ? 'begins to get off' : 'does not begin to get off') + ' at the press and ends at ' + where(e) + ' after ' + (m + 1) * 16 + ' ms, and there it shuts nothing, so he gets off at once, beside it, the motorbike left at ' + p.at + ', in ' + OFF + ' ms');
          else if (b && !b.err) { const u = b.open[k], off = o.first.seat === undefined || u.first.seat === undefined ? 0 : Math.abs(o.first.seat - u.first.seat);
            /* how far his body is from it (`seat`) may differ on the way by what the two engines seat him apart, no more, and not at all once he is off */
            if (off > 0.06) F.push(nm + ': ' + k + ': he rides ' + o.first.seat + ' from the motorbike\'s middle, and ' + u.first.seat + ' on ' + B0.ref + '\'s engine');
            const alike = (q, w) => !!w && eq({ ...q, seat: 0 }, { ...w, seat: 0 }) && (q.seat === w.seat || (q.mount && Math.abs(q.seat - w.seat) <= off + 0.0002)), i = o.frames.findIndex((q, j) => !alike(q, u.frames[j])); if (i >= 0 || !eq(o.said, b.open[k].said)) F.push(nm + ': ' + k + ': getting off differs from ' + B0.ref + '\'s engine at frame ' + (i + 1) + ': ' + (i < 0 ? json(o.said) : where(o.frames[i]) + ', and there ' + where(b.open[k].frames[i])) + ', and where it shuts nothing it is the same'); } });
        if (Q) await Q.pp.close(); }
      /* (d) nowhere within three squares: he stays on it, still, and is told */
      { const o = r.nowhere, p = SHUT.nowhere, off = o.frames.find(q => !q.ridden || q.moving || q.mount || !eq(q.at, p.at) || !eq(q.place, p.at) || !eq(q.mesh, p.at) || q.face !== p.face);
        if (off) F.push(nm + ': nowhere within three squares to roll to: he is at ' + where(off) + ', and he stays seated at ' + p.at + ', nothing moved');
        if (!eq(o.said, [r.noroom])) F.push(nm + ': nowhere within three squares to roll to: it said ' + json(o.said) + ', and it says ' + json(r.noroom) + ' once'); }
      /* (e) pressed again and keys held while it rolls and he gets off: frame for frame as left alone */
      { const a = r.rolls['three squares into a one-wide passage'].frames, z = r.again.frames, bare = q => Object.assign({}, q, { held: null, wheels: null }), i = a.findIndex((q, j) => !eq(bare(q), bare(z[j])));
        if (i >= 0) F.push(nm + ': the button, Escape and keys pressed while it rolls: ' + (i + 1) * 16 + ' ms after the first press he is at ' + where(z[i]) + ', and left alone he is at ' + where(a[i]) + '; they wait until it ends');
        if (r.again.said.length) F.push(nm + ': the button and keys pressed while it rolls: it said ' + json(r.again.said) + ', and it says nothing'); }
      /* stopped partway, it ends on the whole square it was rolling to */
      const stays = (what, o, ridden, words) => { const e = o.end, late = o.frames.slice(16).find(q => !eq(q.at, [18, 3]) || q.moving || q.mount || q.ridden !== ridden || !eq(q.f, [18, 3]));
        if (late || !eq(e.place, [18, 3])) F.push(nm + ': ' + what + ' as it rolls to 18,3: he is at ' + where(late || e) + ', drawn at ' + (late || e).f + ', and it ends there, on the whole square, ' + (ridden ? 'him seated on it' : 'him standing (out of the 3D camera nobody rides)'));
        if (!eq(o.said, words)) F.push(nm + ': ' + what + ' as it rolls: it said ' + json(o.said) + ', and it says ' + json(words)); };
      stays('a panel opened', r.panel, true, []); if (!r.panel.later.ridden || r.panel.later.mount || !eq(r.panel.later.at, [18, 3])) F.push(nm + ': the panel shut again, he is at ' + where(r.panel.later) + ', and he is still seated at 18,3');
      stays('the camera changed', r.camera, false, []); stays('somebody stepping into the way behind, and keys pressed', r.person, true, [r.noroom]);
      { const late = r.moved.frames.slice(4).find(q => q.world !== 'bk' || !eq(q.at, [5, 5]) || !eq(q.f, [5, 5]) || q.moving || q.mount); if (late) F.push(nm + ': the world changed under him as it rolls: he is in ' + late.world + ' at ' + where(late) + ', and the roll back ends there and then, him where he arrived, bk 5,5');
        else if (!eq(r.moved.walked, ['bk', 6, 5])) F.push(nm + ': the world changed under him as it rolls, and then the right key: he is in ' + r.moved.walked.join(' ') + ', and he walks a square, to bk 6,5'); }
      if (F.length === before) said.push(nm + ': ' + rolled.join('; ') + '; its wheels turned backward by as far as it went, him seated until it stopped; he walked round it to the door and through; ' + Object.keys(r.open).length + ' places where it shuts nothing the same as ' + (B0.src ? B0.ref + '\'s engine' : 'asked') + ', frame for frame; nowhere within three squares he stayed on and was told; keys, a panel, the camera, a person and another world as it rolled');
    }
    await drawn(browser); await P.pp.close(); }   /* the last page that plays frames: they are drawn before the next check opens a page of its own (2026-12-22, a build red: that page was not open in 30 s; here it took 8.2 s, and 0.3 s with this) */
  /* ── 24 · SEEN THROUGH WHAT HIDES HIM (mq-v387): behind a building and under a roof gone see-through, the motorbike he rides shows as
     strongly as he does; parked, and with nobody on it, every frame is the engine before's ── */
  { const nm = 'seen through what hides him', before = F.length, opts = { street: true, bike: THROUGH.park, roof: true, viewport: { width: 720, height: 900 }, dpr: 2 }, P = await open(opts); errs(nm, P);
    const pc = v => Math.round(v * 100) + '%', HOW = { ridden: 'ridden', night: 'ridden, at night', half: 'halfway through getting on', off: 'halfway through getting off', parked: 'parked, him on foot beside it' }, SPOTS = { building: 'behind the building', roof: 'under the canopy', street: 'on another square in the open' };
    const r = P.s.engine ? await P.pp.evaluate(throughOf, Object.assign({ hows: Object.keys(HOW), front: true, foot: true }, THROUGH)).catch(e => ({ err: e.message })) : { err: 'the page has no engine' };
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else if (r.bad.length) F.push(nm + ': the street did not stand (' + r.bad[0] + '), so nothing was asked');
    else if (!r.body) said.push(nm + ': this world takes no body for him (BODYTAKE), so it was NOT asked');
    else {
      const got = []; let pane = 0;
      r.asked.forEach(q => { const at = nm + ': turn ' + q.turn + ', ' + HOW[q.how], rides = q.how === 'ridden' || q.how === 'night';
        if (q.n[0] < 200 || q.n[1] < 1000 || q.open.glass) { F.push(at + ': in the open ' + q.n[0] + ' pixels are the motorbike\'s and ' + q.n[1] + ' his, ' + q.open.glass + ' thing(s) see-through, so there was nothing to hold the rest to'); return; }
        if (q.open.off) F.push(at + ': in the open, drawing the two of them again changes ' + q.open.off + ' pixels of the street round them, and it changes none: a pane is laid on the street once');
        if (q.how === 'ridden') pane = Math.max(pane, q.open.pane);
        if (rides && !q.turn && q.n[2] < 25) F.push(at + ': in the open ' + q.n[2] + ' pixels of its screen are seen over him and it, and the screen in front of him is drawn with him');
        Object.keys(q.spots).forEach(k => { const o = q.spots[k], hides = k !== 'street';
          if (hides !== (o.glass > 0)) { F.push(at + ', ' + SPOTS[k] + ': ' + o.glass + ' thing(s) went see-through, and ' + (hides ? 'what hides him does' : 'nothing hides him there')); return; }
          if (o.on !== rides) F.push(at + ', ' + SPOTS[k] + ': bikeRidden() says it is ' + (o.on ? '' : 'not ') + 'ridden');
          if (o.him < SHOWS) F.push(at + ', ' + SPOTS[k] + ': ' + pc(o.him) + ' of him keeps the colour he has in the open, and he shows through (' + pc(SHOWS) + ' or more)');
          if (q.how === 'parked' && hides) { if (o.bike > 0.5) F.push(at + ', ' + SPOTS[k] + ': ' + pc(o.bike) + ' of the motorbike keeps the colour it has in the open, and with nobody on it what stands in front of it tints it'); }
          else if (o.bike < SHOWS) F.push(at + ', ' + SPOTS[k] + ': ' + pc(o.bike) + ' of the motorbike keeps the colour it has in the open, and ' + pc(o.him) + ' of him: it shows as strongly as he does (' + pc(SHOWS) + ' or more)');
          if (q.how !== 'parked' && q.n[2] >= 10 && o.panes < SHOWS) F.push(at + ', ' + SPOTS[k] + ': ' + pc(o.panes) + ' of its screen over him and it keeps the colour it has in the open, and it shows as strongly as they do (' + pc(SHOWS) + ' or more)');
          if (hides && q.how === 'ridden') got.push('turn ' + q.turn + ' ' + SPOTS[k] + ' ' + pc(o.bike) + ' of it and ' + pc(o.him) + ' of him'); }); });
      if (!pane) F.push(nm + ': no pane of it is seen over the street in the open, so whether one is laid twice was not asked');
      Object.keys(r.front).forEach(k => { const o = r.front[k], who = k === 'card' ? 'somebody drawn as a card' : k === 'person' ? 'somebody drawn as a body' : 'a ' + k;
        if (o.takes && !o.body) F.push(nm + ': ' + who + ' stands as a body in this world and here was none, so who is in front was not asked');
        const ask = (what, u, least) => { if (u.n < least || u.truly < 0.5) F.push(nm + ': ' + what + ' nearer the camera covers ' + u.n + ' pixels of the motorbike, ' + pc(u.truly) + ' of them by depth alone, so which is in front was not asked');
          else if (u.share < SHOWS) F.push(nm + ': ' + what + ' nearer the camera than the motorbike he rides: it is drawn over ' + pc(1 - u.share) + ' of what they cover of it, and they stand in front of it'); };
        if (o.body && o.bubble) ask('the bubble over ' + who, o.bubble, 60);
        ask(who, o, 100); });
      Object.keys(r.foot).forEach(k => { const o = r.foot[k]; if (o.on === o.off || o.plain === o.plainOff) F.push(nm + ': him on foot, a ' + k + ' nearer the camera changes nothing of the frame, so it measures nothing'); });
      if (B0.src) { const Q = await open(Object.assign({ base: B0.src }, opts)), b = await Q.pp.evaluate(throughOf, Object.assign({ hows: ['parked'], foot: true }, THROUGH)).catch(e => ({ err: e.message })); let n = 0, whole = 0;
        /* each frame with a plain figure of set sizes standing in for his body, the same on both engines; and the frame as he is too, wherever the two engines make him the same, to
           the last point of him. So a change of his body alone (his head, his hair, his clothes) is not read as the motorbike's, and everything else is held to the pixel, him included when he did not change */
        const none = '811c9dc5:0', same = (at, x, y, why) => { n++; if (!x || !y || !x.plain || x.plain === none || y.plain === none || !x.made) { F.push(at + ': the plain figure could not stand in for him, so the frame was not held to ' + B0.ref + '\'s engine'); return; }
          if (x.plain !== y.plain) F.push(at + ': the frame differs from ' + B0.ref + '\'s engine with the same plain figure in his place on both, and ' + why);
          else if (x.made === y.made) { whole++; if (!x.bared || x.bared !== y.bared) F.push(at + ': the frame differs from ' + B0.ref + '\'s engine, which makes him the same, and ' + why); } };
        if (b.err || !b.asked.length) F.push(nm + ': on ' + B0.ref + '\'s engine: ' + (b.err || 'nothing was drawn') + ', so the parked motorbike was not held to it');
        else r.asked.filter(q => q.how === 'parked').forEach(q => { const w = b.asked.find(v => v.turn === q.turn);
          [['in the open', q.open, w.open]].concat(Object.keys(q.spots).map(k => [SPOTS[k], q.spots[k], w.spots[k]])).forEach(([where, x, y]) => same(nm + ': turn ' + q.turn + ', ' + HOW.parked + ', ' + where, x, y, 'with nobody on it nothing changes')); });
        if (!b.err) Object.keys(r.foot).forEach(k => { const as = o => o && { plain: o.plain, made: o.made, bared: o.bared }; same(nm + ': him on foot beside it, a ' + k + ' nearer the camera', as(r.foot[k]), as(b.foot && b.foot[k]), 'off the motorbike nothing changes'); });
        await Q.pp.close(); if (F.length === before) said.push(nm + ': ' + got.join(', ') + '; ' + Object.keys(r.front).map(k => (k === 'person' ? 'a body' : 'a ' + k)).join(', ') + ' nearer the camera stand in front of it, and the bubbles over them; ' + n + ' frames with it parked the same as on ' + B0.ref + '\'s engine with a plain figure in his place' + (whole ? ', ' + whole + ' of them with him as he is but for his hands and forearms' : ' (him as he is not held to it: his own body is made otherwise there)')); } }
    await P.pp.close(); }
  /* ── 25 · THE RIDING POSE (mq-v390): seated he is clear of the cover behind him and the bodywork in front at every height; on foot he is the
     body the engine before draws, before he rides and after; his clothes may change as he rides; nothing jumps as he gets on or off ── */
  { const p = PARKS(NAMES)[1], nm = 'the riding pose', opts = { street: true, bike: p.d, viewport: { width: 720, height: 900 } }, before = F.length, WHERE = { tail: 'the cover behind the seat', 'stripe behind': 'the stripe on the cover behind the seat', grip: 'a grip', fairing: 'the front bodywork', fairing_top: 'the top of the front bodywork', 'stripe in front': 'the stripe on the front bodywork' };
    const ask = async o => { const P = await open(Object.assign({}, opts, o)); errs(nm + (o.base ? ' on ' + B0.ref + '\'s engine' : ''), P); await P.pp.evaluate('window.__POSE=(' + poseKit.toString() + ')()');
      const r = await P.pp.evaluate(poseOf, [p.d, RIDEPOSE]).catch(e => ({ err: e.message })), m = r.err || r.nobody ? null : await P.pp.evaluate(poseMove, [p.d, { heights: SEATH, tags: RIDEPOSE.tags }]).catch(e => ({ err: e.message })); await P.pp.close(); return { r, m }; };
    const { r, m } = await ask({}), sq = v => v.toFixed(4), all = (c, at) => { const miss = RIDEPOSE.tags.filter(k => !c[k]); if (miss.length) F.push(nm + ': ' + at + ', the motorbike has no ' + miss.join(', ') + ', so his clearance was not measured'); return !miss.length; };
    const into = (at, c) => { if (all(c, at)) Object.keys(c).forEach(k => { if (c[k].deep > 0) F.push(nm + ': ' + at + ', his ' + c[k].who + ' goes ' + sq(c[k].deep) + ' into ' + WHERE[k] + ', and he is clear of it'); }); };
    if (r.err) F.push(nm + ': ' + r.err + ', so nothing was asked');
    else if (r.nobody) said.push(nm + ': this world takes no body for him (BODYTAKE), so it was NOT asked');
    else {
      r.sat.forEach(o => into('at height ' + o.h + ' ridden', o.clear));
      { const [h, , most] = RIDEPOSE.wide; if (!r.wide) F.push(nm + ': the motorbike has no tail, so the wide body was not asked'); else if (r.wide.deep > most) F.push(nm + ': the widest body at height ' + h + ' ridden, its ' + r.wide.who + ' goes ' + sq(r.wide.deep) + ' into ' + WHERE.tail + ', and it sits far enough forward to go in ' + most + ' at most'); }
      const name = i => { const [h, o] = RIDEPOSE.looks[i]; return 'at height ' + h + (Object.keys(o).length ? ' in ' + Object.keys(o).map(k => k + ' ' + o[k]).join(', ') : ''); };
      const differs = (a, b) => { const j = a.findIndex((v, i) => v !== b[i]); return j < 0 && a.length === b.length ? null : String(a[j] || b[a.length]).split(' ').slice(0, 2).join(' '); };
      r.foot.forEach((o, i) => { const d = differs(o.a, o.b);
        if (!o.bent.some(v => /^spine shirt/.test(v))) F.push(nm + ': ' + name(i) + ', his shirt is the same shape ridden as on foot, and it bends at the waist');
        if (!o.body) F.push(nm + ': ' + name(i) + ', getting on and off made his body again, so whether it is put back was not asked');
        if (d) F.push(nm + ': ' + name(i) + ', ridden and off again, his ' + d + ' is not as it was before he rode, and on foot he is as he was made');
        if (!o.own) F.push(nm + ': ' + name(i) + ', off again he does not wear the very pieces he was made with');
        if (o.n[0] !== o.n[1]) F.push(nm + ': ' + name(i) + ', the graphics card holds ' + o.n[0] + ' geometries before he rides and ' + o.n[1] + ' once he is off, and riding leaves nothing there'); });
      if (!r.swap.same) F.push(nm + ': his clothes changed while he rides, he does not sit as he does having got on in them');
      into('his clothes changed while he rides', r.swap.clear);
      if (!r.swap.off) F.push(nm + ': his clothes changed while he rides, and off again, he is not the body he is in them on foot');
      if (r.swap.n[0] !== r.swap.n[1]) F.push(nm + ': his clothes changed while he rides, the graphics card holds ' + r.swap.n[1] + ' geometries once he is off, and ' + r.swap.n[0] + ' before, and riding leaves nothing there');
      if (m.err || m.nobody) F.push(nm + ': getting on and off: ' + (m.err || 'no body') + ', so nothing was asked');
      else m.out.forEach(o => { const on = o.on.steps, off = o.off.steps, at = nm + ': at height ' + o.h, far = (s, when) => { if (!s) F.push(at + ', ' + when + ' was not drawn'); else if (s.joint > STILL || s.trunk > STILL) F.push(at + ', ' + when + ' moves a joint of his ' + sq(s.joint) + ' and the outline of his trunk ' + sq(s.trunk) + ', and nothing jumps there (each within ' + STILL + ')'); };
        [[3, 'the frame before he is seated'], [2, 'the frame he is seated in'], [1, 'the frame after he is seated']].forEach(([k, when]) => far(on[on.length - k], when)); far(off[0], 'the frame he sets off in'); });
      if (B0.src) { const q = await ask({ base: B0.src }), b = q.r; let n = 0; if (b.err || !b.foot || !q.m || !q.m.out) F.push(nm + ': on ' + B0.ref + '\'s engine: ' + (b.err || q.m && q.m.err || 'no body was drawn') + ', so nothing was held to it');
        else { const but = a => a.filter(v => !/^wrist_[lr] skin /.test(v)).map(v => { const q = v.split(' '); if (q.length > 5) q[3] = q.pop(); return q.join(' '); });   /* his hands are test/lib/rider.js's, and a forearm is held down to the wrist */
          const by = l => l.reduce((m, v) => { const [j, w, , ...rest] = v.split(' '); (m[j] = m[j] || []).push(w + ' ' + rest.join(' ')); return m; }, {}), anew = new Set();
          r.foot.forEach((o, i) => { const x = by(but(o.a)), y = by(but(b.foot[i].a));
            [...new Set(Object.keys(x).concat(Object.keys(y)))].forEach(j => { const p = x[j] || [], q = y[j] || [], k = p.findIndex((v, i) => v !== q[i]); if (k < 0 && p.length === q.length) { n += p.length; return; }
              if (ANEW0.includes(j)) { anew.add(j); return; } F.push(nm + ': on foot ' + name(i) + ', his ' + j + ' ' + String(p[k] || q[p.length]).split(' ')[0] + ' is not as ' + B0.ref + '\'s engine makes it, and off the motorbike nothing of him changes'); }); });
          r.sat.forEach((o, i) => RIDEPOSE.than.forEach(k => { const w = b.sat[i].than[k], v = o.than[k]; if (!v || !w) F.push(nm + ': the motorbike has no ' + k + ', so his clearance was not measured'); else if (v.deep > Math.max(0, w.deep)) F.push(nm + ': at height ' + o.h + ' ridden, his ' + v.who + ' goes ' + sq(v.deep) + ' into a mirror, and ' + sq(Math.max(0, w.deep)) + ' on ' + B0.ref + '\'s engine: no further than there'); }));
          r.sat.forEach((o, i) => { const at = nm + ': at height ' + o.h + ' ridden, ', w = b.sat[i], v = o.past, there = ' on ' + B0.ref + '\'s engine: no further than there';
            if (!v || !w.past) F.push(at + 'nothing of him is as high as the handlebar, or it has none, so how far his chest reaches past it was not measured'); else if (v.far > Math.max(0, w.past.far)) F.push(at + 'his ' + v.who + ' reaches ' + sq(v.far) + ' past the back of the handlebar, and ' + sq(Math.max(0, w.past.far)) + there);
            RIDEPOSE.hold.forEach(k => { const x = o.hold[k], y = w.hold[k], what = k === 'grip' ? 'a grip' : 'the handlebar'; if (!x || !y || !x.who || !y.who) F.push(at + 'no hand of his was found by ' + what + ', so how he holds it was not measured'); else if (x.deep > Math.max(0, y.deep) + HELD) F.push(at + 'his hand goes ' + sq(x.deep) + ' into ' + what + ', and ' + sq(Math.max(0, y.deep)) + there + ' (within ' + HELD + ')'); }); });
          if (m.out) m.out.forEach((o, i) => ['on', 'off'].forEach(k => { const x = o[k], y = q.m.out[i][k], at = nm + ': at height ' + o.h + ' getting ' + k, N = x.steps.length;
            if (N !== y.steps.length) { F.push(at + ' takes ' + N + ' frames, and ' + y.steps.length + ' on ' + B0.ref + '\'s engine'); return; }
            ['joint', 'trunk'].forEach(t => { const what = t === 'joint' ? 'a joint of his ' : 'the outline of his trunk ', j = x.steps.findIndex((s, i) => s[t] - y.steps[i][t] > MORE[t]);
              if (j >= 0) F.push(at + ', frame ' + (j + 1) + ' of ' + N + ' moves ' + what + sq(x.steps[j][t]) + ', and ' + sq(y.steps[j][t]) + ' on ' + B0.ref + '\'s engine: nothing jumps on the way (within ' + MORE[t] + ' of it)');
              (k === 'on' ? [0, 1, 2] : [N - 3, N - 2, N - 1]).forEach(j => { if (Math.abs(x.steps[j][t] - y.steps[j][t]) > SAME) F.push(at + ', on foot, frame ' + (j + 1) + ' of ' + N + ' moves ' + what + sq(x.steps[j][t]) + ', and ' + sq(y.steps[j][t]) + ' on ' + B0.ref + '\'s engine: that end is as it was'); }); });
            ['tail', 'stripe behind'].forEach(t => { if (!x.deep[t] || !y.deep[t]) F.push(at + ', ' + WHERE[t] + ' was not measured'); else if (x.deep[t].deep > Math.max(0, y.deep[t].deep) + SAME) F.push(at + ', his ' + x.deep[t].who + ' goes ' + sq(x.deep[t].deep) + ' into ' + WHERE[t] + ' on the way, and ' + sq(y.deep[t].deep) + ' on ' + B0.ref + '\'s engine: no further than there'); }); }));
          if (F.length === before) said.push(nm + ': on foot, standing and stepping, before riding and after, ' + n + ' pieces of ' + r.foot.length + ' bodies the same as on ' + B0.ref + '\'s engine, corner by corner' + (anew.size ? ' (NOT ASKED, the engine at ' + B0.ref + ' not knowing how this one makes it: what hangs from his ' + [...anew].join(' and ') + ', held to itself before and after he rides)' : '') + '; on the way on and off, the deepest into the cover behind the seat, and there: ' + m.out.map((o, i) => ['on', 'off'].map(k => o.h + ' ' + k + ' ' + sq(o[k].deep.tail.deep) + ' and ' + sq(q.m.out[i][k].deep.tail.deep)).join(', ')).join(', ')); } }
      if (F.length === before) said.push(nm + ': the least gap left, in squares, behind him and in front of him: ' + r.sat.map(o => { const g = ks => -Math.max(...ks.map(k => o.clear[k].deep)); return sq(g(['tail', 'stripe behind'])) + ' and ' + sq(g(['fairing', 'fairing_top', 'stripe in front', 'grip'])) + ' at ' + o.h; }).join(', ')); } }
  await drawn(browser); await S0.pp.close();
  /* ── 8 · COST, COUNT-ONLY ── */
  if (costs.length) console.log('  COUNT-ONLY: the motorbike parked in 3D costs ' + costs.map(c => c.name + ': ' + c.tris + ' triangles, ' + c.with + ' draw calls with it and ' + c.without + ' without').join('; '));
  if (!F.length) console.log('  COUNT-ONLY: the motorbike parked in 3D: ' + said.join('; '));
  return F;
}
module.exports = bike3dCheck;

/* ── 9 · THE PICTURES (by hand, never in CI): eight at phone size, the hero beside it, red and cream, four turns, noon and 22:00 ── */
async function shots(browser, file, boot, dir, way) {
  fs.mkdirSync(dir, { recursive: true }); const out = [];
  for (let turn = 0; turn < 4; turn++) {
    const d = { world: 'bk', x: 10, y: 6, turn, way }, P = await openPage(browser, file, boot, true, { street: true, bike: d, viewport: { width: 390, height: 844 }, dpr: 2 });
    if (!P.s.engine || json3(P.s.at) !== json3(d)) { out.push('FAIL: the page for turn ' + turn + ' did not park ' + json3(d) + ' (' + json3(P.s.at) + (P.s.bad[0] ? ', ' + P.s.bad[0] : '') + ')'); await P.pp.close(); continue; }
    for (const hour of [12, 22]) {
      const ok = await P.pp.evaluate(([hour, spot]) => { const H = window.__B3; H.prep(); H.stand('bk', spot[0], spot[1]); camSet('3d'); T3.yaw = 0; T3.turn = null;
        try { const t = T(); if (t && t.locs && t.locs.bk === undefined) t.locs.bk = 'A test street'; setWorldTag(); } catch (e) {}   /* the street's name over the picture, not "undefined" */
        return H.hold(hour, () => { DICE.reseed(12345); draw(); return H.tagged(T3.group).length; }); }, [hour, SPOT.bk]);
      const f = path.join(dir, 'turn' + turn + '-' + String(hour).padStart(2, '0') + '00.png');
      await P.pp.screenshot({ path: f }); out.push(path.relative(ROOT, f) + ' (turn ' + turn + ', ' + hour + ':00, ' + way + ', ' + ok + ' motorbike in the scene, ' + fs.statSync(f).size + ' bytes)'); }
    if (P.err.length) out.push('FAIL: the page for turn ' + turn + ' threw: ' + P.err[0]);
    await P.pp.close(); }
  return out;
}
const json3 = v => JSON.stringify(v);
/* ── 21 · ITS PICTURES (by hand, never in CI): three at 720 by 900, across a world's edge: seated a square before bk's marked "⇛",
   just through into bn, and parked in bn once he is off; noon ── */
async function crossShots(browser, file, boot, dir) {
  fs.mkdirSync(dir, { recursive: true }); const out = [];
  for (const stop of ['edge', 'arrived', 'parked']) {
    const P = await openPage(browser, file, boot, true, { street: true, bike: EDGE.park, edge: true, viewport: { width: 720, height: 900 }, dpr: 1 });
    const r = await P.pp.evaluate(crossOf, [EDGE.park, stop]).catch(e => ({ err: e.message }));
    if (r.err) { out.push('FAIL: the picture "' + stop + '": ' + r.err); await P.pp.close(); continue; }
    /* the door's leaves (#door) are a CSS transition, and this page's frames are the check's own: their open can be caught half way
       across the picture, so they are put at rest and hidden for it, as their open leaves them in play */
    await P.pp.waitForTimeout(800); await P.pp.evaluate(() => { if (typeof doorRest === 'function') doorRest(); const d = document.getElementById('door'); if (d) d.style.visibility = 'hidden'; });
    const n = await P.pp.evaluate(() => { document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
      try { const t = T(); if (t && t.locs) { if (t.locs.bk === undefined) t.locs.bk = 'A test street'; if (t.locs.bn === undefined) t.locs.bn = 'The next test street'; } setWorldTag(); } catch (e) {}
      return window.__B3.hold(12, () => { draw(); return window.__B3.tagged(T3.group).length; }); });
    const f = path.join(dir, 'cross-' + stop + '.png'), o = r[stop === 'edge' ? 'edge' : stop === 'arrived' ? 'arrived' : 'off'];
    await P.pp.screenshot({ path: f }); out.push(f + ' (' + stop + ': ' + (o ? o.world + ' ' + o.at + (o.ridden ? ', riding' : ', on foot') : '?') + ', ' + n + ' motorbike in the scene, ' + fs.statSync(f).size + ' bytes)');
    if (P.err.length) out.push('FAIL: the picture "' + stop + '" threw: ' + P.err[0]);
    await P.pp.close(); }
  return out;
}

/* ── 22 · ITS PICTURES (by hand, never in CI): two at 720 by 900 (at a device scale of 4, the motorbike being small), ridden left on the street, a fifth and three fifths of the way
   through the same step, so a spoke stands at another angle in each; noon. Each is also cut to the 64 by 64 round the motorbike ── */
async function wheelShots(browser, file, boot, dir) {
  fs.mkdirSync(dir, { recursive: true }); const out = [], d = { world: 'bk', x: 10, y: 6, turn: 0 };
  for (const stop of ['a', 'b']) {
    const P = await openPage(browser, file, boot, true, { street: true, bike: d, viewport: { width: 720, height: 900 }, dpr: 4 });
    const r = await P.pp.evaluate(wheelsOf, [d, false, stop]).catch(e => ({ err: e.message }));
    if (r.err) { out.push('FAIL: the picture "' + stop + '": ' + r.err); await P.pp.close(); continue; }
    const q = await P.pp.evaluate(() => { document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
      try { const t = T(); if (t && t.locs && t.locs.bk === undefined) t.locs.bk = 'A test street'; setWorldTag(); } catch (e) {}
      return window.__B3.hold(12, () => { draw(); const m = T3.group.userData.bikeMesh, c = T3.renderer.domElement.getBoundingClientRect(), v = m.position.clone().setY(0.15).project(T3.cam);
        return { n: window.__B3.tagged(T3.group).length, mt: +mt.toFixed(3), x: c.left + (v.x + 1) / 2 * c.width, y: c.top + (1 - v.y) / 2 * c.height }; }); });
    const f = path.join(dir, 'wheels-' + stop + '.png'), c = path.join(dir, 'wheels-' + stop + '-near.png');
    await P.pp.screenshot({ path: f }); await P.pp.screenshot({ path: c, clip: { x: Math.max(0, q.x - 32), y: Math.max(0, q.y - 32), width: 64, height: 64 } });
    out.push(f + ' and ' + c + ' (ridden left, ' + q.mt + ' of the way through a step, ' + q.n + ' motorbike in the scene)');
    if (P.err.length) out.push('FAIL: the picture "' + stop + '" threw: ' + P.err[0]);
    await P.pp.close(); }
  return out;
}

/* ── run alone: node test/lib/bike-3d.js --index <shell> [--base <ref>], or --shots <folder> ── */
if (require.main === module) (async () => {
  const args = process.argv.slice(2), idx = args.includes('--index') ? args[args.indexOf('--index') + 1] : 'index.html';
  const { chromium } = require('playwright-core');
  const C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell', '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {}
  if (!exe) exe = C.find(p => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });
  if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; }
  const browser = await chromium.launch({ executablePath: exe }), file = path.resolve(ROOT, idx);
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 30000 }); await p.waitForTimeout(400); };
  if (args.includes('--cross-shots')) { const dir = path.resolve(args[args.indexOf('--cross-shots') + 1] || 'shots.tmp');
    const said = await crossShots(browser, file, boot, dir); await browser.close(); said.forEach(l => console.log(l));
    process.exitCode = said.some(l => /^FAIL/.test(l)) ? 1 : 0; return; }
  if (args.includes('--wheel-shots')) { const dir = path.resolve(args[args.indexOf('--wheel-shots') + 1] || 'shots.tmp');
    const said = await wheelShots(browser, file, boot, dir); await browser.close(); said.forEach(l => console.log(l));
    process.exitCode = said.some(l => /^FAIL/.test(l)) ? 1 : 0; return; }
  if (args.includes('--shots')) { const dir = path.resolve(ROOT, args[args.indexOf('--shots') + 1] || 'shots.tmp');
    const said = await shots(browser, file, boot, dir, 'red and cream'); await browser.close(); said.forEach(l => console.log(l));
    process.exitCode = said.some(l => /^FAIL/.test(l)) ? 1 : 0; return; }
  let F;
  try { F = await bike3dCheck({ browser, file, boot, alone: true }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')]; }
  await browser.close();
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with the motorbike parked in 3D.' : 'OK — the motorbike parked in 3D: nothing where none is parked, one mesh of the library\'s on the middle of its square, turned as its turn says, lit by the hour, in nobody\'s way and hiding nobody, built once.');
  process.exitCode = F.length ? 1 : 0;
})();
