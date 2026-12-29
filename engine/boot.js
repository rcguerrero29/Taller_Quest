/* ---------- BOOT — which of the engine's own files this world actually needs ----------
   The owner approved item 4, on condition that it stays customisable.

   `vendor/three.min.js` is 594KB raw and 149KB gzipped — TWENTY-FOUR PER CENT of the whole
   download — and it was fetched, parsed and executed on every boot of every world, including a
   world that had already said in its own config that it does not want a 3D camera. The gauge
   declares `CAMERAS=["top","front"]` and paid for all of it anyway.

   `CAMERAS` is the customisation and it already existed (the seam, mq-v133): list "3d" and you get
   the 3D camera and its library; leave it out and neither is downloaded. A pack that says nothing
   gets 3D, so Meridian and every world that says nothing load exactly what they loaded before —
   which is what this repo requires of every engine change.

   WHY THIS IS A FILE AND NOT AN INLINE SCRIPT, and it cost a run to find out: a shell whose
   policy is `script-src 'self'` with no `'unsafe-inline'` — the policy every page this site
   publishes carries today (test/public.js) — runs no script written inside the page. An inline
   loader parsed fine there, appeared in `document.scripts`, and never executed; CSP refusals are
   not page errors, so nothing threw and nothing was logged. That world's whole engine simply did
   not load. Caught because the suites run against more than one shell, and by nothing else.

   `document.write`, deliberately: this file is parser-inserted, so a script it writes blocks and
   keeps its order exactly as the three static tags it replaces did. An appended `<script
   async=false>` does not block the parser, so `engine.js` would run before THREE existed and the
   first seconds of a 3D world would fall back to the flat camera for no reason.

   The base is taken from this script's own URL so the two shells can sit at different depths —
   `engine/boot.js` for Meridian, `../../engine/boot.js` for El Horno — without either of them
   knowing anything about the other. */
(function(){
  var want=(typeof CAMERAS==="undefined")||(Array.isArray(CAMERAS)&&CAMERAS.indexOf("3d")>=0);
  var me=(document.currentScript&&document.currentScript.src)||"";
  var base=me.replace(/engine\/boot\.js(\?.*)?$/,"");
  function w(p){document.write('<script src="'+base+p+'"><\/script>');}
  if(want){w("vendor/three.min.js");
    /* the shape library (crew iteration 14). It is only ever read by the 3D camera, so a world
       that did not ask for one does not download it — same bargain as Three, four kilobytes
       instead of a hundred and forty-nine. It loads BEFORE engine.js because engine.js binds it
       to its own letters as it builds TILES, and `document.write` from a parser-inserted script
       keeps that order exactly. */
    w("engine/shapes.js");}
  /* AND WITHOUT A 3D CAMERA, the shape library still loads for a pack that stands STRUCTURES in a world (engine.js, grep
     "STRUCTURES STOOD IN A WORLD"): which tiles a porch's piers shut is read from the porch's own parts, so a world walks the
     same with or without 3D. In the same place, before engine.js; three.js still stays away. A pack that declares none loads
     exactly what it loaded before. */
  else if(typeof STRUCTURES!=="undefined")w("engine/shapes.js");
  /* the game's own dice: every line of rolls from one starting number (grep "THE GAME'S OWN DICE" in engine/dice.js).
     Before engine.js, so every system finds its line already there; it always loads, a world with no animals rolls too. */
  w("engine/dice.js");
  w("engine/engine.js");
  /* the kitchen's room, wall, things, hand, closet and builder (sprint 8a): a file of its own, after engine.js (it reads the
     engine's names when it runs, and lays the kitchens a world declares once the engine's rooms stand) and before engine3d.js.
     It always loads, as engine3d.js does: a world with no kitchen declares none, and it lays nothing. */
  w("engine/kitchen-room.js");
  /* engine3d.js ALWAYS loads, and only the library is conditional. It is 31KB gzipped against
     Three's 149, so the saving is nearly all in the library — and it declares `T3`, `t3Invalidate`
     and `draw3d`, which the rest of the engine and both suites reach for by bare name. A bare name
     that is not there THROWS, where a `draw3d()` with no THREE under it simply returns false and
     the flat camera takes over, which is a path this engine has had since mq-v133 and tests.
     Found by the gauge in one run: dropping the file too turned "this world has no 3D" into
     "this world cannot be checked at all". */
  w("engine/engine3d.js");
  /* lines to learn in another language (mq-v391), only for a pack that declares them: it reads engine.js's names */
  if(typeof LINES!=="undefined")w("engine/lines.js");
  if(typeof LINES!=="undefined"&&typeof MOMENTS!=="undefined")w("engine/moments.js");   /* a moment to decide, spoken in those lines: only a pack that declares both; one that forgets the lines is told so by engine.js (grep "MOMENTS AND NO LINES") */
  /* a line taken apart, piece by piece (mq-v411), only for a pack that says so of a line (`pieces`) and keeps a table of lessons, for it
     shows only while learning is on. What the lines say is looked at and not run: a line hidden behind a getter is refused later */
  function says(keys){try{var v=function(o,k){var d=Object.getOwnPropertyDescriptor(o,k);return d?d.value:undefined;},L=v(LINES,"lines"),i,l;
    for(i=0;i<Math.min(L.length,200);i++){l=v(L,i);if(l&&typeof l==="object"&&keys.every(function(k){return v(l,k)!==undefined;}))return true;}}catch(e){}return false;}
  function apart(){return says(["pieces"]);}
  if(typeof LINES!=="undefined"&&typeof LEARN!=="undefined"&&apart())w("engine/pieces.js");
  /* the game of such a line (mq-v412), only where one of them also says a question for it (`find`): it reads the names of the file above */
  function asks(){return says(["pieces","find"]);}
  if(typeof LINES!=="undefined"&&typeof LEARN!=="undefined"&&asks())w("engine/find.js");
  /* what a crew builds on a pack's empty lots (mq-v392), only for a pack that keeps lots: it reads both files above */
  if(typeof CREWLOTS!=="undefined")w("engine/crew-builds.js");
  /* learning, turned on by the player (mq-v405), only for a pack that declares LEARN: last, for it reads the others' names */
  if(typeof LEARN!=="undefined")w("engine/learn.js");
})();
