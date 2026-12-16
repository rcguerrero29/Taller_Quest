#!/usr/bin/env node
/* THE MOTORBIKE PARKED IN 3D — ride step 3 of 17 (mq-v362). The motorbike a world parks (BIKEPARK.at, engine/engine.js, grep
   "THE MOTORBIKE AT BOOT") stands in the 3D camera on its square, lit by the hour; nothing else of the ride (engine/engine3d.js,
   grep "THE MOTORBIKE PARKED IN 3D"). A browser check of its own, so a fault can be planted against it alone, run from
   test/engine.smoke.js's rest part as test/lib/bike-boot.js is, or alone:
     node test/lib/bike-3d.js --index <shell> [--base <ref>]        the check
     node test/lib/bike-3d.js --shots <folder>                       the pictures (by hand, never in CI; sentence 9)
   Its pages stand bike-boot's test street (STREET, PREFIX: required from test/lib/bike-boot.js, never copied) and a BIKEAT
   declared as a pack declares it, a const before the engine.

   SKELETON (the session's, 2026-12-16; a sentence the code shows to be wrong is challenged with a file and a line, not built
   round). Each sentence is asked by its own page or its own read, and each is planted alone (PLANTED, below):
   1. OFF WHERE NOTHING IS PARKED. Every shipped pack's 3D frames, and the test street's with no BIKEAT, are byte for byte what
      the base engine draws (origin/main, or --base <ref>; a base named and unreadable is a red that says how to fetch it). With
      the motorbike parked in bk, the second world bm builds no motorbike, and its 3D frames are the same as with no BIKEAT.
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

   PLANTED: (the builder's: each sentence's fault planted alone in a copy outside the repository, red, its first FAIL line word
   for word.)
   NOT COVERED: the flat cameras (1b, at the end of the ride); the motorbike in the way (step 4); its lights and a shadow under
   it (step 15, the 3D finish); its wheels turning (step 9). */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');

/* SKELETON: filled in by ride step 3's builder. Until then it asks nothing and says so; test/engine.smoke.js does not call it. */
async function bike3dCheck() { return ['SKELETON: the motorbike parked in 3D is not built yet, so nothing was asked']; }
module.exports = bike3dCheck;

if (require.main === module) (async () => {
  const F = await bike3dCheck();
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with the motorbike parked in 3D.' : 'OK');
  process.exitCode = F.length ? 1 : 0;
})();
