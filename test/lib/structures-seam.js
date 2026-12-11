/* STRUCTURES STOOD IN A WORLD — the check (engine/engine.js, grep "STRUCTURES STOOD IN A WORLD").
   SKELETON (AGENTS.md §5¼): the session wrote the sentences below; a builder fills in the check, plants each fault in a copy
   outside the repository, and quotes what it printed. Every sentence must be seen RED on its plant before it is trusted.
   Runs in plain node, no browser: `node test/lib/structures-seam.js` (the seam's code is cut out of engine/engine.js and the
   shape library out of engine/shapes.js, as test/lib/outlines.js cuts the outlines' code).

   1 · THE RULES, EACH ON ITS OWN PLANT. structFaults is handed one bad declaration per rule (shape, key, world, name, grid,
       turn, set, bounds, floor — each of its three ways —, front, overlap, letter, shut) and must name that rule and no other;
       a good declaration of the porch, the arcade and the canopy on one plain floor must name nothing.
   2 · ONLY THE POST OR PIER SHUTS. On a plain floor, each of the five structures at each of the four turns: every tile it shuts
       is a tile a floor part's footprint overlaps within BODYR of its centre, and no other tile is shut; a part at or over KNEE
       (a roof, a ledge, a beam, a lantern) shuts nothing. The canopy shuts exactly the tiles its four posts stand near.
   3 · A WALKWAY STAYS A WALKWAY. The arcade at "walkway", placed on a whole tile and on a half tile, leaves at least one line of
       tiles open from its front to its back; the check prints how many, COUNT-ONLY. A planted arcade whose piers shut every line
       is red with rule "shut".
   4 · THE TOPS ARE KEPT. Every part of every structure that says `top:1` is in its STRUCT entry's `tops` after placing, in
       world tiles, at the place and turn it was stood with; a planted copy that drops one is red.
   5 · TURNED THE RIGHT WAY. At turn 0 the porch's front faces +y; at 1, -x; at 2, -y; at 3, +x (read from its parts: the open
       arch is on the front). The footprint of a structure with span [w,d] is w across and d deep at turns 0 and 2, and d across
       and w deep at 1 and 3.
   6 · CLOSED BY DEFAULT, OFF BY DEFAULT. A declaration with one fault stamps no tile of any world. A pack with no STRUCTURES
       stamps nothing, lays no STRUCTG, and its rows, grid and SOLID set are the same, byte for byte, as on the engine it
       replaced (origin/main, or --base <ref>).
   7 · DRAWN AS FLOOR. A tile carrying STRUCTG draws as plain floor in the top camera, the front camera, the iso camera and the
       map (the browser half, in test/engine.smoke.js, grep `structures:`): the same pixels as the same tile with ".".
   8 · THE LIBRARY LOADS. A shell whose pack declares STRUCTURES loads the shape library with the 3D camera off, and a shell
       whose pack declares none loads exactly the scripts it loaded before (engine/boot.js). */
"use strict";
/* FILL */
