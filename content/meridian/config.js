/* game version — MUST match sw.js CACHE (the smoke test enforces the lockstep) */
const GAMENAME="Meridian Quest"; /* the engine prints the name; the pack owns it */
const GAMEV="mq-v420";
/* mq-v420 (2027-01-01): a shop walked into may have something on its flat roof: plants, sun panels or roof windows; no shop here asks for one, so nothing here changes */
/* mq-v419 (2027-01-01): a world may name its own sky, by day, evening and night, and its own open ground past its last square, in place of the near black; no world here asks for either, so nothing here changes */
/* mq-v418 (2027-01-01): a shop walked into may have a timber roof, flat and low, its deep edge of boards standing out over the walk; no world here asks for one, so nothing here changes */
/* mq-v417 (2026-12-31): a shop walked into may write a small count after its name and stand a small lamp beside its sign, lit when its world says so, and a world may give bodies to its visitors inside its shops alone; no world here asks for any of it, so nothing here changes */
/* mq-v416 (2026-12-31): a shop as wide as its building has its outer walls a hair inside the building's own, so the two no longer flicker through each other; no world here has such a shop, so nothing here changes */
/* mq-v415 (2026-12-31): a shop as wide as its building shows its room whichever way the camera is turned, and its furniture is drawn on the map as things and not as floor; no world here has such a shop, so nothing here changes */
/* mq-v414 (2026-12-29): a shop's front may say that it opens soon: goods in its windows, its doors shut with a label across them, and a line that says so when he comes up to them; no world here has such a front, so nothing here changes */
/* mq-v413 (2026-12-29): in a world larger than 64 squares a reload puts you back on the square you stood on, a shop walked into may have a doorway two squares wide, with a tall entrance across the way cleared from the view as he walks in or out (docs/3D-LOG.md says what is still open), and a row of arches may be wide enough to go through all three; no world here is so large, has such a shop or stands such a row, so nothing here changes */
/* mq-v412 (2026-12-28): a line taken apart may carry a question that one of its pieces answers, held to the rules, and a world with one and a table of lessons loads engine/find.js, a small game opened from the page of pieces while learning is on; no world here has lines, so nothing here changes */
/* mq-v411 (2026-12-28): a line to learn may be taken apart in pieces, each held to the rules, and a world with one and a table of lessons loads engine/pieces.js, which shows them on a page of their own while learning is on; no world here has lines, so nothing here changes */
/* mq-v410 (2026-12-28): in a scene of choices, whoever has another place after a choice walks there, where the room stands beside the page, and a scene holds 48 steps; no world here keeps a scene, so nothing here changes */
/* mq-v409 (2026-12-28): where a world has lines to listen to, a press that brings no sound says so and what to do, on a laptop as on a phone, a voice that never begins is given up, and the one button of a scene's card stays at Listen; no world here has lines, so nothing here changes */
/* mq-v406 (2026-12-26): in the 3D view the marigold beds and the heaps of petals are made of thin ruffled petals, the bed is of brick with no dark stripe on its edge, a few petals lie flat round it, and the petals a walker leaves fade slowly to nothing at 90 seconds; the flat cameras draw the bed as they did */
/* mq-v405 (2026-12-26): a world may keep a table of its lessons, and then a small button at the top turns learning on and off, with a card, a page of lessons in order and a page of the places to practise at; off is how everybody starts; no world here keeps one, so nothing here changes */
/* mq-v404 (2026-12-26): a scene built again in the 3D view stands the buildings laid from outlines from the shapes it already has, where nothing about them changed, so riding back into a street of them no longer stops the picture; no world here lays such a building, so nothing here changes */
/* mq-v403 (2026-12-26): the name over a shop may carry the letters Spanish marks, and a longer name is written smaller to fit its front; and a shop walked into may stand a painted doorway round its doors, with a picture mark on it; no world here asks for either, so nothing here changes */
/* mq-v403 (2026-12-26): the name over a shop may carry the letters Spanish marks, and a longer name is written smaller to fit its front; and a shop walked into may stand a painted doorway round its doors, with a picture mark on it; and a world may stand its visitors up as bodies in the 3D camera, a light one far off and the full one near; no world here asks for any of them, so nothing here changes */
/* mq-v402 (2026-12-25): a world may stand a tree on one of its squares, grown from a plant file and changing its look through the year; no world here asks for one, so nothing here changes */
/* mq-v401 (2026-12-25): a shop walked into may sell clothes, bags, lamps and candles, or paper and pens, with furniture made for each and a roofline that rises in steps, and a street of such shops starts as light as one; no world here asks for one, so nothing here changes */
/* mq-v400 (2026-12-25): a building's front may hold a shop that is walked straight into (`walk` on a shop piece): its rules, its squares and the way it opens; no world here asks for one, so nothing here changes */
/* mq-v399 (2026-12-25): the engine keeps a list of the bodies a person may be drawn from, today's first and as it was; nothing in the game picks another, so nothing here changes */
/* mq-v398 (2026-12-25): in the 3D view everybody's neck is shorter from behind and thickens into the back of the head, and two sliders in the character maker say how long it is, on every head, and how much it thickens; the animals are sized to match, so each still stands at its height beside a person */
/* mq-v396 (2026-12-25): a pack may declare a moment to decide in, a page that stands beside the world while its people act out what you chose, and that one press takes back; no world here does, so nothing here changes */
/* mq-v395 (2026-12-24): a world may let the motorbike you ride go diagonally too (DIAGTAKE), facing the way it goes and left standing straight; no world here parks one, so nothing here changes */
/* mq-v394 (2026-12-24): everybody in the 3D view has hands of four separate fingers and a thumb, which close round what they hold; no world here parks a motorbike, so of whoever rides one nothing here changes */
/* mq-v393 (2026-12-24): a person's head sits on his shoulders as a head does: his ear over the middle of his shoulder, his neck following his back, his skull running into it in one curve, on the round, the oval and the square head; his face is the one he had */
/* mq-v392 (2026-12-24): a pack may keep an empty lot and let you choose which of its ready-made builds the crew puts up there; no world here keeps one, so nothing here changes */
/* mq-v391 (2026-12-24): a pack may declare lines to learn in another language, with a page that shows and speaks them, and a person may stand on plain floor (floor:true); no world here does either, so nothing here changes */
/* mq-v390 (2026-12-24): whoever rides the motorbike sits with the hips tipped forward and the back bent at the waist, clear of the cover behind the seat, and looks ahead; no world here parks one, so nothing here changes */
/* mq-v388 (2026-12-24): a world may let the person you steer step diagonally (DIAGTAKE), with two keys or the pad's corners; no world here does, so nothing here changes */
/* mq-v387 (2026-12-24): behind a building or under a roof gone see-through, the motorbike shows as strongly as whoever rides it, and in the open its bar and its tank are drawn in front of them; no world here parks one, so nothing here changes */
/* mq-v386 (2026-12-23): a building may say one more front piece, a whole shop with a name of its own; no world here says one, so nothing here changes */
/* mq-v385 (2026-12-23): a canopy may be told how deep it is along the walk, from four tiles to eight, and its slopes are a little lower; no world here stands one, so nothing here changes */
/* mq-v384 (2026-12-23): the canopy is one wide low gable, on four posts alone or on the two buildings it joins, and what may stand joined to a building is asked more strictly; no world here stands one, so nothing here changes */
/* mq-v383 (2026-12-22): a joined canopy stands on the roofs beside it, and is refused in the air over them or through them; no world here stands one, so nothing here changes */
/* mq-v382 (2026-12-22): an arcade or a canopy may be joined to the buildings it stands between, and a canopy raised over their roofs; no world here stands one, so nothing here changes */
/* mq-v381 (2026-12-22): a canopy with a name wears it on its board in 3D; no world here stands one, so nothing here changes */
/* mq-v380 (2026-12-22): a world may be a page of its own on the map (PLANPAGE), with a zoom of its own; no world here is one, so this map is the one it was */
/* mq-v379 (2026-12-22): getting off where the motorbike would shut a door or the only way through, he and it roll back first, seated */
/* mq-v378 (2026-12-21): the motorbike's wheels turn about their axles as he rides, as fast as it goes, still when parked */
/* mq-v377 (2026-12-21): a way out on a world's edge marked ride takes him and the motorbike through together, seated */
/* mq-v376 (2026-12-21): getting on and off the parked motorbike in 3D is a short movement, his leg over its back, the motorbike upright */
/* mq-v375 (2026-12-21): on the motorbike in 3D he leans to the bar, brought back toward him, and holds its grips (over mq-v374's feet on the pegs) */
/* mq-v374 (2026-12-21): riding the motorbike in 3D, his feet rest on its footpegs and its side stand is folded up */
/* mq-v373 (2026-12-21): the motorbike has a place of its own, starting where it is parked; riding will move it */
/* mq-v372 (2026-12-20): on the motorbike the step keys wait for riding, and a flat camera or another world gets you off */
/* mq-v371 (2026-12-20): a button gets you on and off the parked motorbike in 3D, and Escape gets you off */
/* mq-v370 (2026-12-20): the engine can get you on and off a parked motorbike (nothing asks it yet); nothing changes in play */
/* mq-v369 (2026-12-17): ridden, his 3D body sits on the motorbike's seat, turned its way (nothing turns riding on yet);
   nothing changes in play */
/* mq-v368 (2026-12-17): the engine learns whether you are on the motorbike (always off until getting on is built); nothing
   changes in play */
/* mq-v367 (2026-12-17): after the 3D camera's turn button (or a zoom button), Enter beside a person talks; the button no
   longer keeps the keyboard's focus and turns the camera again. */
/* mq-v366 (2026-12-17): a neighbour who steps up beside you is offered by Talk without you moving, and one who steps away is
   not; before, only your own step or turn asked again. */
/* mq-v365 (2026-12-17): people who wander do not step onto the parked motorbike's square while the 3D camera draws it; in a
   flat camera they may, as before. No world parks one, so nobody's walk changed. */
/* mq-v364 (2026-12-17): a step into the parked motorbike, while the 3D camera draws it, turns you without moving; in a flat
   camera you walk over its square as before. No world parks one, so no step in any world changed. */
/* mq-v363 (2026-12-17): the engine can say where the parked motorbike is in your way (engine/engine.js grep "THE MOTORBIKE
   IN YOUR WAY"): its square, in this world, while the 3D camera draws it. Nothing asks it yet, so no step changed. */
/* mq-v362 (2026-12-16): the parked motorbike stands in the 3D camera, lit by the hour (engine/engine3d.js grep "THE MOTORBIKE
   PARKED IN 3D"); it is not in the way and the flat cameras draw nothing of it yet. No world parks one, so no world changed. */
/* mq-v361 (2026-12-16): the motorbike read at boot, closed by default (engine/engine.js grep "THE MOTORBIKE AT BOOT"): a world
   that says where its motorbike is parked and breaks a parking rule parks nothing and says one warning, and a game without
   the 3D camera is refused; nothing is drawn and nothing is in the way yet. No world parks one, so no world changed. */
/* mq-v360 (2026-12-16): the rules a world must meet to park the motorbike (engine/engine.js grep "THE MOTORBIKE PARKED IN A
   WORLD"), each refusal one sentence that says what is wrong and how to fix it; nothing calls them yet and no world parks
   one, so no world changed. */
/* mq-v359 (2026-12-12): a roof may be built in sections, as a real roof is over a building of many corners (engine/engine.js
   grep "A ROOF IN SECTIONS"): each section a gable or a hip of its own on four corners of its own, within the building, its
   eaves on the building's flat top, which stays wherever no section covers it; sections may cross, as a cross gable's halves
   do. No world lays a roof in sections, so no world changed. */
/* mq-v358 (2026-12-12): a gable may stand on any four corners that turn the same way, not only on a rectangle: it says which
   two sides are its ends (`ends`, engine/engine.js grep "A GABLE THAT SAYS ITS ENDS"), each peaked at its middle, and the ridge
   runs from peak to peak, each slope creased upward where its eave does not run alongside the ridge. A gable that says `along`
   is built exactly as before. */
/* mq-v357 (2026-12-12): a flat roof may carry a heavy ledge in place of its low wall (OLLEDGE, engine/engine.js grep "OLLEDGE"): it sticks out beyond every side, its top at the roof's own, nothing standing above it; no world lays a roof with one, so no world changed. */
/* mq-v356 (2026-12-11): a structure stood in a world (STRUCTURES) is drawn in the 3D camera, one mesh each built from the very parts the walking rule read, its lamps lit at night, and it goes to glass as one when it stands between you and the camera (engine/engine3d.js grep "STRUCTURES IN 3D"); the map and the flat cameras still show none; no world declares any, so no world changed. mq-v355 before it is the motorbike, merged first. */
/* mq-v355 (2026-12-11): the motorbike (SHAPES.motorbike) is about 1.2 times bigger, every part and every named point together, by the owner's choice, so it reads as a motorbike beside the people's heads, and has two small round mirrors on stalks over its grips, a round headlight in a thin silver ring on every colourway and a fourth colourway, black and silver; it is still bound to no letter and no world takes it, so no world changed. mq-v354 is the structures seam, merged first; mq-v356 is the 3D structures, merged after it; mq-v352 and mq-v351 are older changes merged after mq-v353, which moved main down from mq-v353 to mq-v352. */
/* mq-v354 (2026-12-11): a pack may stand the shape library's walkway structures in a world (STRUCTURES, engine/engine.js grep "STRUCTURES STOOD IN A WORLD"): only a post or pier shuts the tile under it, every other tile under one is walked as floor, the flat cameras and the map draw a shut tile as floor, and nothing of a structure is drawn yet; no world declares any, so no world changed. mq-v351 to mq-v353 are other changes'. */
/* mq-v352 (2026-12-10): the arcade's depth is a setting (SHAPES.arcade, `depth` from a quarter of a tile to a tile and a half), half a tile and the very same parts when nothing says it; no world stands the arcade, so no world changed. It was mq-v346 when it was built; mq-v350 and mq-v351 are other changes'. */
/* mq-v351 (2026-12-10): the corner porch (SHAPES.porch) may be told what its walled side is (a plain wall, a doorway or a window) and which corners carry finials; told nothing new it is the porch it was, part for part, and no world lays one. It was mq-v345 when it was built; mq-v350, between main's mq-v349 and this one, is another change's. */
/* mq-v353 (2026-12-10): the raised planter bed (SHAPES.planterBed) may be planted, when it is placed, with a plant the shape library already grows, chosen by name (a leafy plant, a marigold, bedding flowers, an agave or a grass tuft), each set into its soil as many as fit, a small plant in two staggered rows and a wider one in one row down the middle; a tree is turned down with a sentence saying why; with no plant chosen, or one it cannot use, it is the bed as drawn. Only a test page stands it, so no world changed. It was mq-v347 when it was built; mq-v350 to mq-v352 are other changes'. */
/* mq-v350 (2026-12-10): the shape of a small electric motorbike for one rider (SHAPES.motorbike), a plain shape bound to no letter, with its wheels as parts of their own and named places for a rider's seat, grips and feet; no world takes it, so no world changed. It was mq-v344 when its pull request opened; mq-v344 to mq-v347 are other changes'. */
/* mq-v349 (2026-12-10): a pergola on round columns (SHAPES.pergola) and a raised planter bed with a scalloped edge (SHAPES.planterBed), among the walkway's structures, pieces of the shape library bigger than a tile that no letter binds; only a test page stands them, so no world changed. It was mq-v343 when its pull request opened, and moved above the canopy's mq-v348 on main; mq-v343 to mq-v347 are other changes'. */
/* mq-v348 (2026-12-10): a tall open timber canopy (SHAPES.canopy), among the walkway's structures, pieces of the shape library bigger than a tile that no letter binds; only a test page stands it, so no world changed. mq-v340, the number it first had, is not used; mq-v343 to mq-v347 are other changes'. */
/* mq-v342 (2026-12-10): an arcade of three round arches across a walkway (SHAPES.arcade), among the walkway's structures, pieces of the shape library bigger than a tile that no letter binds; only a test page stands them, so no world changed. mq-v340 is another change's. */
/* mq-v341 (2026-12-10): a corner porch of arches (SHAPES.porch), among the walkway's structures, pieces of the shape library bigger than a tile that no letter binds; only a test page stands them, so no world changed. mq-v340 is another change's. */
/* mq-v339 (2026-12-10): the engine can draw a world's map in the look of a printed directory (PLANDIRECTORY, true or a list of places): a cream ground, buildings and walls raised a little, doors in gold, labels in small capitals with a halo, and zoom on; no world switches it on, so every map is as before, pixel for pixel. (mq-v335 is taken by another change under review.) */
/* mq-v338 (2026-12-10): the plant builder holds one more leaf shape, a pleated fan (fan_leaf_1), for the fan palm of the test garden; mq-v335 and mq-v336 are the niche pieces and the map seam. No world says a plant, so no world changed. */
/* mq-v337: never shipped. The fan palm's branch moved the version from mq-v336 to mq-v338 when it merged, so no build
   carries mq-v337. */
/* mq-v336 (2026-12-10): a world may draw its own panel of the map (PLANDRAW, by world) and zoom in and out on the map (PLANZOOM), centred on where you are; a world that declares neither draws the map it always did, pixel for pixel, with no zoom buttons. */
/* mq-v335 (2026-12-09): two more front pieces a front may say, a shallow blind arch in the wall (`niche`) and a tall arched way into a covered walkway (`portal`, the look only, where the tile band stops), and an arched parapet on an entrance block (`crest`); a front that says none of them is built exactly as before, and no world changed. */
/* mq-v334 (2026-12-09): a one-storey arched shop bay (`arch`) and a sloped clay-tile band at the eave (`tiles`) a front may say, which stops at an entrance block; a front that says neither is built exactly as before, and no world changed. */
/* mq-v333 (2026-12-09): five street pieces as plain shapes (a lamp post, a bowl planter, an urn, a bench and a short post), letters no world lays, taken only by a world that names them; nothing else of the engine changed and no world changed. */
/* mq-v332 (2026-12-08): the plant builder learns three things the second plant set says (how round a ball is drawn, holes in a
   cloud of leaves, and a leaf keeping its own shading), lays leaves in a cone's layers for the conifers, and holds fourteen
   more leaf shapes (one of them a lighter drawing of a blossom cluster); no world grows a plant, so every world
   draws exactly as before.
   mq-v331 (2026-12-08): a shop bay on an outline's front may say a window display (clothes, shoes, sport, bags, jewellery or
   cafe): a shallow glass case with its goods, lit from behind and glowing at night; a bay with no display is built exactly as
   before. Meridian declares no outlines, so every world here is as it was (engine/engine3d.js, grep "THE WINDOW DISPLAYS") */
/* mq-v330 (2026-12-08): a building from an outline may say fronts, a kit of pieces along a side (a bay with its arched window and
   shuttered upper window, the tall entrance block with its round arch, a fan window on slim columns, plain stucco) under one
   cornice, band and pillars, in the building's one mesh in 3D; a building that says no fronts is built exactly as before.
   Meridian declares no outlines, so every world here is as it was (engine/engine.js, grep "FRONTS (mq-v330") */
/* mq-v329 (2026-12-07): a building from an outline may say a roof: flat with a low wall round its edge, hip, gable or a tower's
   spire, each part of the building's one mesh in 3D, its top asked by the cutaway where the line crosses it; a building that says
   no roof is built exactly as before. Meridian declares no outlines, so every world here is as it was (engine/engine.js, grep
   "ROOFS (mq-v329") */
/* mq-v328 (2026-12-07): the plant dials: leaves, trunk and branches turn how a plant is drawn and never its file, LOCKED in a
   world that does not say `const PLANTDIALS=true;`. This world does not say it, and says no plant, so it draws as before
   (engine/engine3d.js, grep "THE PLANT DIALS") */
/* mq-v327 (2026-12-07): a cloud of leaves can be laid along a branch's own path (a branch cloud says pts, 2 to 32 points,
   and droop), from foot to tip, so each branch of a plant carries its own leaves, far away too. No world in this game says a
   plant, so every world draws as before (engine/engine3d.js, grep "along the branch's own path") */
/* mq-v326 (2026-12-07): a plant far away is drawn lighter, each leaf a card of four triangles, its inner leaves left out and
   the rest a little bigger, every leaf that stays exactly where it is near; and many copies of one plant are drawn in three
   draws, each copy near or far by its distance from the camera. No world in this game says a plant, so every world draws as
   before (engine/engine3d.js, grep "PLANTVIEW") */
/* mq-v325 (2026-12-06): the engine can build a plant made of leaves from a plant file read as data, a single leaf and a cloud of
   leaves, and refuses a file with any fault whole; no world in this game says a plant, so every world draws as before
   (engine/engine3d.js, grep "PLANTS MADE OF LEAVES") */
/* mq-v324 (2026-12-05): a world with a side longer than 64 tiles bakes its 3D floor in blocks near the camera and is left out of the
   bake factor, so every other world keeps its sharpness; every world in this game is under that and draws as before (engine/engine3d.js, grep "THE GROUND IN BLOCKS") */
/* mq-v323 (2026-12-05): the engine can stand a building from its outline, a shape laid over the tiles (OUTLINES, engine/engine.js grep
   "BUILDINGS FROM OUTLINES"; the owner's confirmed goal of 2026-12-05). Meridian declares none, so every world here is as it was. */
/* mq-v321: the hummingbird's 3D body at its length (BIRDLONG, engine/engine.js), its wings a fanned blur; its card is as before */
/* mq-v271: Meridian takes the engine's customizing panel (the owner's goal confirmed 2026-11-16, step two). A new game
   and the barber's chair open the creator as one panel: the title pinned at its top, the main button in a foot at its
   bottom and wholly on the screen (it sat 23 px below it at a new game, and was 41 px tall where a finger wants 44),
   the page behind dimmed and still. Its single list of choices and its words are as they were. */
const PANELTAKE=["creator"];
/* mq-v277: Meridian's bodies (the owner's goal confirmed 2026-11-19, #159): the person you steer stands as a jointed body up close,
   and so do the three of Meridian's people who share a name with the town's (Chuy, Lupe and Beto), each in Meridian's own card
   look; everyone else stays a card, for now. Only on a screen whose shorter side is at least BODYSCREEN pixels (480, his yes of 2026-11-19, so a laptop in an ordinary window clears it while every phone held upright stays under), so a phone keeps
   the cards until a round of its own (laptop and desktop first). */
const BODYTAKE=["person","dog","cat","parrot","pigeon","hummingbird","butterfly"];
/* EVERY ANIMAL HAS A PERSONALITY (mq-v297; the owner's confirmed goal of 2026-11-23): each draws one by chance and keeps it every
   visit; one you have not met faces away, busy with something of its own, an aloof one ignoring you a while with its line; the
   dogs' routines and the course lean by it. This changes his word of 2026-11-21, which kept Meridian's animals without one */
const PERSONATAKE=["dog","cat","pigeon","parrot","hummingbird","butterfly"];
/* the cats groom (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats, rule 6): 1 in 3 of a cat's sits, for 3 to 6 s, on its
   card and its body; petting ends it */
const GROOMTAKE=["cat"];
const CATPOSETAKE=["greet","back","curl"];   /* the cat's poses (mq-v299 and the curl's second version; the owner's confirmed goals of 2026-11-24): its tail up as a greeting, asleep on its back, and curled up in the closed ring */
const PEOPLETAKE=["chuy","lupe","beto","bere","camila","ceo","chava","chelo","chente","cto","junior","karla","kike","legal","licha","marcus","mari","meche","moy","nando","naye","nolasco","perla","portero","priya","rigo","rosa","sol","tacho","tencha","tito","tovar","vero","xochi","yesenia"];   /* every named person of Meridian (each `npc` a station names), from mq-v303: its first three, then the other 32 (the owner's confirmed goal of 2026-11-24, which counted 33: the 33rd was the office dog, whose secret quest names him `fred` and who stands as a dog). test/smoke.js reads that the list and the stations agree */
const BODYSCREEN=480;
/* THE LIGHT STAND-IN (mq-v294; the owner's confirmed goal of 2026-11-22 on the light stand-in body): while a named person's full body
   is being made, a light body of plain shapes in their own colours stands in, turned away from the camera, instead of their card;
   when the full body is ready they turn round to face as before. The person you steer too, in any frame his body is not ready.
   On the same screens as the bodies: under BODYSCREEN everyone is a card, as before. */
const LIGHTTAKE=["person"];
/* MERIDIAN'S DOGS AS BODIES (mq-v289; the owner's confirmed goal of 2026-11-21 on Meridian's dogs). The dogs that live the dog
   program, the star dog and every adopted dog, stand in the 3D camera as jointed bodies (`dog` in BODYTAKE above), as a
   world that already asks for them has them. However far they are from you (ANIMALREACH, squares: no limit) and up to
   ANIMALMAX of them at once; past that many, the nearest are bodies and the rest their cards. On the same screens as the
   people's bodies: under BODYSCREEN they stay cards, for now. From mq-v295 the office dog is a dog of the dog program too
   (CRITTERS, content/meridian/maps.js) and stands as a body as they do. From mq-v297 every dog has a personality (PERSONATAKE
   above), his ears moving at its speed.
   MERIDIAN'S CATS AS BODIES (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats): every cat of its critters, the
   kitchen cat among them, stands as a body too (`cat` in BODYTAKE above), by the dogs' own rule: no distance limit, up to
   ANIMALMAX cats at once, counted apart from the dogs, under BODYSCREEN their cards. No light stand-in for cats (his word):
   the card stands in for the moment a cat's body is made. On the night of alebrijes they keep their painted cards (BODYPAINT).
   From mq-v297 every cat has a personality too (PERSONATAKE above): one not yet met faces away grooming.
   MERIDIAN'S BIRDS AND BUTTERFLIES AS BODIES (mq-v297; the owner's confirmed goals of 2026-11-23 on the birds and the parrot):
   the pigeon, the hummingbird and the butterflies stand as small bodies drawn as their cards are (`pigeon`, `hummingbird`,
   `butterfly` above), and the parrot as the scarlet macaw on his rod by the office's street door (`parrot`), by the same rule:
   no distance limit, up to ANIMALMAX of a kind, under BODYSCREEN their cards, on the night of alebrijes their painted cards.
   THE NIGHT OF ALEBRIJES (mq-v289; the owner's confirmed goal of 2026-11-21 on the night of alebrijes). On the night when
   every animal wears an alebrije's colours, a dog is still his card, colours, marks and wings, as he was before this step,
   because a body cannot wear that paint yet (BODYPAINT, read by the engine's dogPaintCard); the frame the night ends he is
   a body again. Without the line that night the dogs would stand as bodies in their own coats while every other animal
   is painted. */
const ANIMALREACH=Infinity;
const ANIMALMAX=24;
const BODYPAINT="card";
/* THE DOGS' IDLE ROUTINES (mq-v287; his confirmed goals of 2026-11-20 and his word of 2026-11-21 that both games take them).
   Meridian's dogs pick, each time they are idle, between their free whims and two set routines (the engine's ROUTINES and
   its chances, ROUTINECHANCE_DEF). Meridian has not turned personalities on, so no dog's chances are tilted here. */
const ROUTINETAKE=["dog"];
/* THE AGILITY COURSE HAS A LIFE OF ITS OWN (mq-v292; the owner's confirmed answer of 2026-11-21 on the agility
   course). Meridian's park takes all four parts. The parts are the engine's (grep "THE COURSE HAS A LIFE OF ITS OWN"):
   each dog runs the course at a pace of his own, the weave is four poles that lean as he passes and that dogs go round
   when they are not running it, the tunnel is entered by its two ends only and by no person, and now and then a jump
   knocks the bar off, which stays down until you walk into it or come back into the park. Taking this line out puts
   Meridian's park back exactly as it was. The numbers are the engine's (COURSELIFE_DEF); a world does not replace them. */
const COURSETAKE=["pace","poles","tunnel","bar"];
/* CURLED UP ASLEEP (mq-v290; the owner's confirmed goal of 2026-11-21 on the curled-up pose). Meridian's dogs sometimes lie
   down curled up, nose to tail, asleep: in about half of their naps and 1 time in 3 as the lazy routine's lie-down (the
   engine's CURLCHANCE_DEF), and a curled nap lasts 0 to 5 seconds longer (CURLLONGER; Meridian has no personalities, so
   its dogs get the plain, even share). Two versions, half and half (the curl's second version, the closed ring, from mq-v300, laid on his spine from mq-v302;
   the owner's confirmed goal of 2026-11-24): this one list turns both on. The switch is this list; without it no dog curls up
   and nothing is rolled for it. */
const CURLTAKE=["dog"];
/* Meridian Quest content pack — game tuning: level thresholds, total XP, chapters. */
const LEVELS=[0,45,90,120];
/* default camera for this pack. TRUE 3D as of 2026-09-01 (the owner asked for 3D
   as the default); front-profile 2.5D was the previous default (owner + a playtester, 2026-08-31)
   and is still one tap away. A device's own Settings choice always wins, and the
   renderer falls back to front-profile by itself if 3D cannot run on the device. */
const CAMDEF="3d";
const MAXXP=880;   /* +50 for la esquina: 10 a quest x4, and 10 for the one choice that carries `next` */
/* Which of this world's rooms play which ROLE for the engine (#25, the PLACES seam). The engine
   never assumes a room name; it asks this table. Meridian's answer is the engine's default table,
   key for key (the smoke fails the build if they drift), written out here so the metadata lives
   with the content — the owner asked for it to be updated both here and in the template, so that both
   carry plenty of metadata about the roles. A role you leave out falls back to the default.
   A second world keeps its own copy; the template is docs/NEW-WORLD.md §3. */
const PLACES={
  home:"hq",                 /* the room a new game and a broken save land in */
  spawn:[10,11],             /* the tile in `home` you land on — must be walkable */
  street:"st",               /* the map's world: the 📍 dot follows you here */
  park:"pk",                 /* the room the leash leads to; nothing else happens there */
  parkIn:[2,6,"right"],      /* where you arrive in the park, and which way you face */
  parkDog:[3,6],             /* where the dog you brought stands when you arrive */
  parkDogHome:[8,6],         /* where that dog drifts back to while you play */
  eateries:[{world:"lc"}],   /* the places that serve food: a dog who sings at the door is brought a bowl of water
                                by whoever works there (the owner's picture: a dog howling outside a restaurant, and a
                                worker bringing it a water bowl). `who` may name the person; left out, it is the
                                first one who works there — in La Cocina, Doña Rosa. A pack that names none: the
                                dog never sings at a door, and that roll passes quietly. */
  parkAdopt:[[17,4],[19,4],[17,2],[19,2],[16,3],[20,3]], /* free spots an adopted dog may take, tried in order */
  friends:["st","me","lc","lo"], /* the worlds whose people a dog may befriend — only worlds you have */
  upstairs:"f2"              /* the floor the map marks ⇧ */
};
/* Districts: a district's quest pack, and how many answers play its ending.
   `need` is deliberately LOWER than the pack size — the city is a template, so the
   bar is data, not a constant in the engine. Retune it here.
   `need` closes nothing: it is the bar for the ENDING BEAT, after which the district
   stays open and its remaining quests stay answerable (docs/OWNER.md — no practice
   is ever missed). Reaching it breaks ground on the next lot; it never locks a door. */
/* Stakes — an OPTIONAL layer on top of the grade, declared in content so a pack
   picks its own and a district can override the pack (a relaxed town can still hold
   one scored mini-game). Modes:
     none    — the open-world default: nothing is ever lost
     hearts  — lives, as Meridian shipped them; admin can toggle this on for a challenge
     budget  — ARCHITECTURE ONLY. Named so the seam exists if a realistic teaching
               scenario is ever wanted. Deliberately NOT implemented; the engine
               treats it as `none`. See docs/OWNER.md before building it.
   Underneath every mode the GRADE is always on and never blocks anything. */
const STAKES={mode:"none",hearts:3};
/* GROWTH — what the city builds as the player earns it, DECLARED BY CONTENT.
   The engine knows the mechanism — raise staged tiles, seal a finished facade, move an
   NPC out of the way, drop a district's storefront ribbon — and none of the names.
   It used to hardcode that quests 12 and 13 raise La Obra, that quest 15 opens Xochi's
   fitting room, that the estimator is NPC "e" who ends up at 7,7, and that district 1
   is El Mercado. A different pack with different quests at those indices would have
   built Meridian's construction site (docs/OWNER.md — entities as data; if a feature
   cannot be turned off for another pack, it is built wrong). A pack with no GROWTH never grows.
   Declared after maps.js so it can point straight at OBRA and MERCADO. */
const GROWTH={
  /* a staged build: the Nth of `quests` answered raises stage N of `tiles` */
  staged:{world:"st",quests:[12,13],tiles:OBRA,
    /* where the hero is stepped out to if a stage grows over or encloses them */
    safe:{x:21,y:4},
    /* applied once every stage is up */
    done:{moveNpc:{key:"e",x:7,y:7},                 /* Lupe moves streetside */
          seal:{y0:6,y1:8,x0:15,x1:28,tile:"B"}}},   /* the finished building is solid */
  /* a district's storefront ribbon, applied once that district has opened. `doorstep`
     is where the handover stands you — the mercado's front step. A pack may declare
     `ribbons:[…]` instead (one per storefront); this singular form still works. */
  ribbons:[
   {id:"me",world:"st",district:1,tiles:MERCADO,  doorstep:{world:"st",x:6, y:12,dir:"down"}},
   {id:"ta",world:"st",district:2,tiles:TALLER,   doorstep:{world:"st",x:23,y:12,dir:"down"}},
   {id:"pa",world:"ex",district:3,tiles:ESPIGA,   doorstep:{world:"ex",x:7, y:2, dir:"up"}},
   {id:"li",world:"ex",district:4,tiles:VELAZQUEZ,doorstep:{world:"ex",x:12,y:2, dir:"up"}},
   /* Both moved off ex row 1 on 2026-09-11: row 1 is the trolley's line, so the handover was
      standing the player on live rails and the tram then braked and would not start again.
      Row 2 is the south pavement, and `dir:"up"` faces the storefront that just opened instead of
      away from it — the old "down" was copied from the two shops on st whose doors are on the other
      side of the street. Deleting the doorsteps outright was the first fix and test/smoke.js refused
      it: a ribbon without one "lands somewhere you are not standing — that one has to say where",
      and neither of these says anything. The rule was right and the fix was lazy. */
   {id:"no",world:"st",district:5,tiles:NOLASCO,  doorstep:{world:"st",x:25,y:1, dir:"down"}},
   /* gifts upstairs — a delivery IS a storefront aimed at f2. Two land where a box stood
      (Tacho's, Nolasco's), Vero's crew hauls two boxes away, and Chelo's corner and Licha's
      chair land on open floor (BACKLOG §6; corrected 2026-09-05 — this comment used to say
      each one lands on a box). No doorstep on a gift, so the handover never stands you upstairs. */
 /* the wall: blank paper from day one, and a district's last visit pins its own page over it.
    The document behind it is DOCS[<id>] in content/meridian/docs.js. */
 {id:"poster-labs",world:"f2",district:1,tiles:[[0,2,"▤"]],
  say:{en:"Somebody pinned your Meridian Labs decision log to the office wall upstairs. Go up the stairs in HQ and read it.",es:"Alguien prendió tu bitácora de Meridian Labs en la pared de la oficina de arriba. Sube las escaleras en HQ y léela."}},
 {id:"poster-me",world:"f2",district:2,tiles:[[0,4,"▤"]],
  say:{en:"Your memo for El Mercado went up on the office wall — second sheet from the left, upstairs.",es:"Tu memo de El Mercado ya está en la pared de la oficina — la segunda hoja de la izquierda, arriba."}},
 {id:"poster-ta",world:"f2",district:3,tiles:[[0,6,"▤"]],
  say:{en:"Tacho's process map is on your office wall now. Third sheet, upstairs.",es:"El mapa de proceso de Tacho ya está en la pared de tu oficina. Tercera hoja, arriba."}},
 {id:"poster-pa",world:"f2",district:4,tiles:[[0,13,"▤"]],
  say:{en:"La Espiga's discovery notes are pinned upstairs, first sheet right of the window.",es:"Las notas de La Espiga están prendidas arriba, primera hoja a la derecha de la ventana."}},
 {id:"poster-li",world:"f2",district:5,tiles:[[0,15,"▤"]],
  say:{en:"Vero's pilot review is on your wall upstairs, right of the window.",es:"La revisión del piloto de Vero está en tu pared de arriba, a la derecha de la ventana."}},
 {id:"poster-no",world:"f2",district:6,tiles:[[0,17,"▤"]],
  say:{en:"Nolasco's three lists are pinned upstairs — the last sheet on the wall.",es:"Las tres listas de Nolasco están prendidas arriba — la última hoja de la pared."}},
   {id:"gift-me",world:"f2",district:2,tiles:[[11,2,"K"],[11,3,"K"]],
  say:{en:"Doña Chelo sent a coffee corner up to your office.",es:"Doña Chelo mandó un rincón de café a tu oficina."}},
   {id:"gift-ta",world:"f2",district:3,tiles:[[11,14,"○"]],
  say:{en:"Tacho sent something up to the office. It is on the floor where a box used to be.",es:"Tacho mandó algo a la oficina. Está en el piso donde había una caja."}},
   {id:"gift-pa",world:"f2",district:4,tiles:[[2,11,"⊔"]],
  say:{en:"Doña Licha sent a chair up to your office, so whoever comes to see you can sit.",es:"Doña Licha mandó una silla a tu oficina, para que quien te visite se pueda sentar."}},
   {id:"gift-li",world:"f2",district:5,tiles:[[5,15,"."],[10,18,"."]],
  say:{en:"Vero's crew went up to the office and took the empty boxes away. That was the gift.",es:"La cuadrilla de Vero subió a la oficina y se llevó las cajas vacías. Ese era el regalo."}},
   {id:"gift-no",world:"f2",district:6,tiles:[[10,17,"▯"]],
  say:{en:"A file cabinet is standing in your office where the last box was. Nolasco sent it up.",es:"Hay un archivero en tu oficina donde estaba la última caja. Lo mandó Nolasco."}}  /* the file cabinet lands ON the last box Nolasco's crew left at (17,10) — a box becomes a cabinet, nothing clears; it used to land on bare floor and clear the box instead (#4: the stairs are moving, so this no longer says "by the stairs") */
  ],
  /* any attempt at this quest opens the wardrobe — the extra, not the quest */
  wardrobeQuest:15,
  /* and who runs the fitting room once it is open */
  wardrobeNpc:"xochi",
  barberNpc:"naye" /* who runs the chair: outfit, hair and the calavera after the start (owner, 2026-09-07) */
};
/* SEASONS — a season changes COLOUR, never design (the owner: a new palette
   may change the colours but keeps the general design), with one signed
   exception: Día de Muertos may DRESS the bridge (the owner asked for marigold,
   petals and papel picado, all of it). The engine knows only that there is a current
   season and that it may override world-art keys through art(key, fallback); the names,
   dates and colours live here. Arrives on its own by the calendar (`from`/`to` are
   [month, day], inclusive, and may wrap the new year); Settings offers "by the calendar",
   "year-round", or any season by name — the by-name switch is the owner's way to test it
   before October (he asked for a manual switch too, to test it).
   Keys the engine reads: `bridge` (the six bands), `bridgeStyle` ("petals" strews the deck
   with cempasúchil instead of bands), `papel` (a palette hangs papel picado over the
   crossing in 3D), `sky` (the north window's dusk). `papelBridge` (the cut hung over the
   crossing, marigold so the bridge reads as one warm object). Palette SIGNED 2026-09-07 ("marigold"), re-cut the same day on Pili's read — a real value range, embers to pale gold, dark first, so the heap has depth:
   a cempasúchil gradient, gold to deep orange, after the marigold bridge of Día de Muertos —
   the petals laid as a path so the souls find their way home. */
const SEASONS={
  muertos:{label:{en:"Día de Muertos",es:"Día de Muertos"},from:[10,18],to:[11,3],
    art:{bridge:["#7A2E12","#B8410E","#E2620F","#F2870F","#FBB024","#FFD972"],
         bridgeStyle:"petals",
         papel:["#E8478F","#2FA5A0","#F2B705","#7B4BA8","#F07C24","#F6F2E8","#7BD3F7","#C5E86C","#FF4D4D","#3D5AFE"],papelBridge:["#FBB024","#F2870F","#E2620F","#F6F2E8"], /* cut paper: pink, teal, gold, purple, orange, white */
         /* LA FIESTA (Nacho, 2026-09-07): dress by what a place is for — Calle Principal is dressed, Calle Dos is
            the party, the park is the remembering, workplaces get nothing. Swags, not wallpaper: five to nine
            tiles, a gap of sky between, each tied to a tree or a facade you can see. Never a map row. */
         swags:[{world:"st",from:[1,1],to:[8,1]},{world:"st",from:[10,1],to:[18,1]},          /* HQ's facade row; nothing east of x18 — that wall is the mural's */
                {world:"st",from:[0,4],to:[6,4]},{world:"st",from:[7,4],to:[12,4]},{world:"st",from:[15,4],to:[21,4]}, /* the awning line, the Studio front */
                {world:"st",from:[2,14],to:[12,14]},{world:"st",from:[18,14],to:[26,14]},    /* jacaranda to jacaranda; the middle left open */
                {world:"ex",from:[3,0],to:[9,0]},{world:"ex",from:[9,0],to:[15,0]},{world:"ex",from:[15,0],to:[20,0]}, /* the four jacarandas */
                {world:"ex",from:[5,3],to:[17,3]},                                            /* Doña Tencha's roofline to El Portero's caseta — the neighbours tied it */
                {world:"ex",from:[4,6],to:[18,6]},                                            /* inside the crew pen: it's their yard */
                {world:"pk",from:[13,1],to:[19,1]},{world:"pk",from:[7,9],to:[13,9]},{world:"pk",from:[8,3],to:[15,3]}   /* was [6,4]-[13,4]: its west pole was planted at the bridge's east mouth, so you walked into it and through it (owner, 2026-09-10). Moved two tiles east and one north — the strings now run PARALLEL to the crossing instead of ending in it. */, /* the park: tree to tree, and one across the path NORTH of the bridge so you walk under it — never in a row the deck is in, or the two cuts tangle (the owner still saw overlaps in the park) */
                {world:"hq",from:[0,15],to:[9,15]},                                           /* one short swag over the lobby, tied to the west wall; the offices stay offices */
                {world:"me",from:[0,1],to:[8,1]},{world:"me",from:[11,1],to:[19,1]},           /* El Mercado: along the awning line */
                {world:"lc",from:[0,1],to:[7,1]},{world:"lc",from:[12,1],to:[19,1]},           /* La Cocina: the same */
                /* everywhere (the owner asked for papel picado everywhere, and more colourful) — the offices too, under the north wall */
                {world:"hq",from:[0,1],to:[7,1]},{world:"hq",from:[8,1],to:[16,1]},{world:"f2",from:[0,1],to:[9,1]},{world:"f2",from:[10,1],to:[19,1]},
                {world:"lo",from:[0,2],to:[9,2]},{world:"lo",from:[10,2],to:[19,2]},{world:"li",from:[0,2],to:[9,2]},{world:"li",from:[10,2],to:[19,2]},
                {world:"ta",from:[0,1],to:[9,1]},{world:"ta",from:[10,1],to:[19,1]},{world:"pa",from:[0,1],to:[9,1]},{world:"pa",from:[10,1],to:[19,1]},
                {world:"no",from:[0,1],to:[11,1]},{world:"no",from:[12,1],to:[23,1]},{world:"ex",from:[0,9],to:[11,9]},{world:"ex",from:[12,9],to:[23,9]},
                {world:"st",from:[0,12],to:[8,12]},{world:"st",from:[20,12],to:[29,12]}],
         props:[ /* calaveritas de azúcar on window sills (the owner thought a window sill better, as in real life) — sill:true, the facade's own window says where */
                {world:"st",x:2,y:0,kind:"calaverita",sill:true},{world:"st",x:6,y:0,kind:"calaverita",sill:true,foil:"#2FA5A0"},{world:"st",x:10,y:0,kind:"calaverita",sill:true,foil:"#7B4BA8"},{world:"st",x:12,y:0,kind:"calaverita",sill:true,foil:"#F2B705"},
                {world:"st",x:17,y:0,kind:"calaverita",sill:true},{world:"st",x:22,y:0,w:1,kind:"calaverita",sill:true,foil:"#2FA5A0"},{world:"st",x:2,y:5,kind:"calaverita",sill:true,foil:"#7B4BA8"},{world:"st",x:9,y:5,kind:"calaverita",sill:true}, /* HQ's second window, La Cocina's awning windows */
                /* ❗La ofrenda (Nacho; the owner agreed): one at the foot of the marigold bridge, one on Doña Tencha's table — an empty frame, nobody named */
                {world:"pk",x:20,y:10,kind:"ofrenda"} /* the far south-east corner (the owner found the park's altar in too busy a spot and asked for the far, quiet corner). It was at (6,2), two tiles off the bridge mouth, stacked with a papel picado pole — the busiest square in the park. Nothing else is out here: no swag, no adoption spot, no crossing. */,{world:"casa-w",x:3,y:2,kind:"ofrenda"}],
         hangs:[{world:"ex",x:18,y:0,kind:"pinata"}],                                         /* over the paletera's corner, where the kids are; Kike hung it */
         bloom:"#F59E1B",                                                                     /* every planter blooms cempasúchil */
         facepaint:true, /* the calavera in Día de Muertos too (owner, 2026-09-07) — the engine's five looks */
         sky:"#E8A24A"}}, /* the north window's sky at dusk — Don Güero, 2026-09-02 */
  /* NOCHE DE ALEBRIJES — the owner's second mode (2026-09-07: another mode, where everyone turns
     alebrije colours and the hero gets Día de los Muertos face paint). No dates: picked by
     name in Settings → Season, never by the calendar. Carries the Muertos dressing, and adds
     `alebrije` (five looks every animal is tinted and marked in, keeping its silhouette — an
     alebrije is a real animal in impossible colours; the wingless get tiny wings) and `facepaint`
     (five calavera looks for everyone; the hero picks, a person's comes from who they are). */
  alebrije:{label:{en:"Noche de alebrijes",es:"Noche de alebrijes"},
    art:{bridge:["#7A2E12","#B8410E","#E2620F","#F2870F","#FBB024","#FFD972"],bridgeStyle:"petals",
         papel:["#E8478F","#2FA5A0","#F2B705","#7B4BA8","#F07C24","#F6F2E8","#7BD3F7","#C5E86C","#FF4D4D","#3D5AFE"],papelBridge:["#FBB024","#F2870F","#E2620F","#F6F2E8"],sky:"#E8A24A",
         /* LA FIESTA (Nacho, 2026-09-07): dress by what a place is for — Calle Principal is dressed, Calle Dos is
            the party, the park is the remembering, workplaces get nothing. Swags, not wallpaper: five to nine
            tiles, a gap of sky between, each tied to a tree or a facade you can see. Never a map row. */
         swags:[{world:"st",from:[1,1],to:[8,1]},{world:"st",from:[10,1],to:[18,1]},          /* HQ's facade row; nothing east of x18 — that wall is the mural's */
                {world:"st",from:[0,4],to:[6,4]},{world:"st",from:[7,4],to:[12,4]},{world:"st",from:[15,4],to:[21,4]}, /* the awning line, the Studio front */
                {world:"st",from:[2,14],to:[12,14]},{world:"st",from:[18,14],to:[26,14]},    /* jacaranda to jacaranda; the middle left open */
                {world:"ex",from:[3,0],to:[9,0]},{world:"ex",from:[9,0],to:[15,0]},{world:"ex",from:[15,0],to:[20,0]}, /* the four jacarandas */
                {world:"ex",from:[5,3],to:[17,3]},                                            /* Doña Tencha's roofline to El Portero's caseta — the neighbours tied it */
                {world:"ex",from:[4,6],to:[18,6]},                                            /* inside the crew pen: it's their yard */
                {world:"pk",from:[13,1],to:[19,1]},{world:"pk",from:[7,9],to:[13,9]},{world:"pk",from:[8,3],to:[15,3]}   /* was [6,4]-[13,4]: its west pole was planted at the bridge's east mouth, so you walked into it and through it (owner, 2026-09-10). Moved two tiles east and one north — the strings now run PARALLEL to the crossing instead of ending in it. */, /* the park: tree to tree, and one across the path NORTH of the bridge so you walk under it — never in a row the deck is in, or the two cuts tangle (the owner still saw overlaps in the park) */
                {world:"hq",from:[0,15],to:[9,15]},                                           /* one short swag over the lobby, tied to the west wall; the offices stay offices */
                {world:"me",from:[0,1],to:[8,1]},{world:"me",from:[11,1],to:[19,1]},           /* El Mercado: along the awning line */
                {world:"lc",from:[0,1],to:[7,1]},{world:"lc",from:[12,1],to:[19,1]},           /* La Cocina: the same */
                /* everywhere (the owner asked for papel picado everywhere, and more colourful) — the offices too, under the north wall */
                {world:"hq",from:[0,1],to:[7,1]},{world:"hq",from:[8,1],to:[16,1]},{world:"f2",from:[0,1],to:[9,1]},{world:"f2",from:[10,1],to:[19,1]},
                {world:"lo",from:[0,2],to:[9,2]},{world:"lo",from:[10,2],to:[19,2]},{world:"li",from:[0,2],to:[9,2]},{world:"li",from:[10,2],to:[19,2]},
                {world:"ta",from:[0,1],to:[9,1]},{world:"ta",from:[10,1],to:[19,1]},{world:"pa",from:[0,1],to:[9,1]},{world:"pa",from:[10,1],to:[19,1]},
                {world:"no",from:[0,1],to:[11,1]},{world:"no",from:[12,1],to:[23,1]},{world:"ex",from:[0,9],to:[11,9]},{world:"ex",from:[12,9],to:[23,9]},
                {world:"st",from:[0,12],to:[8,12]},{world:"st",from:[20,12],to:[29,12]}],
         props:[ /* calaveritas de azúcar on window sills (the owner thought a window sill better, as in real life) — sill:true, the facade's own window says where */
                {world:"st",x:2,y:0,kind:"calaverita",sill:true},{world:"st",x:6,y:0,kind:"calaverita",sill:true,foil:"#2FA5A0"},{world:"st",x:10,y:0,kind:"calaverita",sill:true,foil:"#7B4BA8"},{world:"st",x:12,y:0,kind:"calaverita",sill:true,foil:"#F2B705"},
                {world:"st",x:17,y:0,kind:"calaverita",sill:true},{world:"st",x:22,y:0,w:1,kind:"calaverita",sill:true,foil:"#2FA5A0"},{world:"st",x:2,y:5,kind:"calaverita",sill:true,foil:"#7B4BA8"},{world:"st",x:9,y:5,kind:"calaverita",sill:true}, /* HQ's second window, La Cocina's awning windows */
                /* ❗La ofrenda (Nacho; the owner agreed): one at the foot of the marigold bridge, one on Doña Tencha's table — an empty frame, nobody named */
                {world:"pk",x:20,y:10,kind:"ofrenda"} /* the far south-east corner (the owner found the park's altar in too busy a spot and asked for the far, quiet corner). It was at (6,2), two tiles off the bridge mouth, stacked with a papel picado pole — the busiest square in the park. Nothing else is out here: no swag, no adoption spot, no crossing. */,{world:"casa-w",x:3,y:2,kind:"ofrenda"}],
         hangs:[{world:"ex",x:18,y:0,kind:"pinata"}],                                         /* over the paletera's corner, where the kids are; Kike hung it */
         bloom:"#F59E1B",                                                                     /* every planter blooms cempasúchil */
         alebrije:{looks:[ /* Pili's five, the same five on every animal so the night reads as one; wings on the wingless */
           {id:"fuego",name:{en:"Ember",es:"Fuego"},tint:"#FF6A00",pat:"#FFC300",accent:"#FF2E88",wings:true},
           {id:"cielo",name:{en:"Sky",es:"Cielo"},tint:"#00D9E8",pat:"#FFE9F2",accent:"#8A3FE8",wings:true},
           {id:"selva",name:{en:"Jungle",es:"Selva"},tint:"#7CFF3D",pat:"#12B39B",accent:"#FFC300",wings:false},
           {id:"cempasuchil",name:{en:"Marigold",es:"Cempasúchil"},tint:"#FFC300",pat:"#FF6A00",accent:"#FF2E88",wings:false},
           {id:"medianoche",name:{en:"Midnight",es:"Medianoche"},tint:"#8A3FE8",pat:"#FF2E88",accent:"#00D9E8",wings:true}]},
         facepaint:{looks:[ /* five calavera looks for everyone. Every one keeps what makes a face read as a
           skull at twelve pixels: a light base, black sockets, the nose, the stitched grin (a review of Día de
           Muertos makeup, 2026-09-07: white bone + black voids IS the symbol; a dark base reads as a mask —
           the owner ruled out an all-dark one). The looks differ in the first thing the eye
           catches: black outlines only · marigold petal rings · a purple tear and red lips · teal rings and
           dots · a red heart nose and a web on the brow. */
           {id:"clasica",name:{en:"Calaca clásica",es:"Calaca clásica"},base:"#F4F1EA",ring:"#2B2536",dark:"#2B2536",brow:"dots",mark:"#2B2536"},
           {id:"cempasuchil",name:{en:"Cempasúchil",es:"Cempasúchil"},base:"#FFF3D6",ring:"#FF6A00",dark:"#3A1F12",petals:true,brow:"dots",mark:"#FFC300"},
           {id:"catrina",name:{en:"Catrina",es:"Catrina"},base:"#F6F2E8",ring:"#1B1230",dark:"#1B1230",tall:true,brow:"tear",mark:"#8A3FE8",lip:"#C8102E"},
           {id:"turquesa",name:{en:"Turquesa",es:"Turquesa"},base:"#EAF7F5",ring:"#00B8C4",dark:"#12324A",brow:"dots",mark:"#00B8C4",chin:"#00B8C4"},
           {id:"corazon",name:{en:"Corazón",es:"Corazón"},base:"#FBEFEA",ring:"#D9342B",dark:"#2B2536",nose:"heart",mark:"#D9342B",brow:"web"}]}}}
};
const CHAPTERS=[
 /* need:12 of 16 — ANY twelve, from anywhere in the district. week1 is not "the
    office": it spans HQ (0-9, 14), La Cocina (10, 11), La Obra (12, 13) and the
    Studio (15), so the twelve never have to be office quests. Dropped from 16 on
    2026-09-01 (❗La puerta) because 16/16 meant Week One's ending only fired on a
    full sweep — making HQ the one place in Meridian you could not come back to, in
    the city whose law is that you always can. */
 /* epi: the prefix of this district's three ending strings in strings.js (epi1..3);
    go: its burnout ending; open: the toast when the next lot opens. Declared here so a
    third district never prints another one's last visit. */
 {id:"principal",quests:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],need:12,
  epi:"epi",go:"goEpi",open:"weekTwoToast",
  industry:{en:"Enterprise IT",es:"TI empresarial"},
  role:{en:"AI Implementation Lead",es:"Líder de Implementación de IA"}},
 {id:"mercado",quests:[16,17,18,19,20,21,22,23],           need:5,
  epi:"mepi",go:"mgoEpi",open:"tallerToast",
  industry:{en:"Grocery retail",es:"Abarrotes"},
  role:{en:"AI Product Manager",es:"Product Manager de IA"}},
 /* Las cuatro puertas (2026-09-02): each district's last visit phones the next lot from
    inside its own ending strings (the engine cannot grade a toast), and its `open`
    toast announces the lot. The last door opens nothing — la inauguración is later.
    `industry` is the room the role is practised in (❗El giro): the report prints
    "industry · role" so five engagements read as five trades, not one title. */
 {id:"taller",quests:[24,25,26,27,28,29,30,31],need:5,
  epi:"tepi",go:"tgoEpi",open:"espigaToast",
  industry:{en:"Auto repair",es:"Taller mecánico"},
  role:{en:"AI Solutions Architect",es:"Arquitecto de Soluciones de IA"}},
 {id:"espiga",quests:[32,33,34,35,36,37,38,39],need:5,
  epi:"eepi",go:"egoEpi",open:"velazquezToast",
  industry:{en:"Bakery",es:"Panadería"},
  role:{en:"Operations Analyst",es:"Analista de Operaciones"}},
 {id:"velazquez",quests:[40,41,42,43,44,45,46,47],need:5,
  epi:"vepi",go:"vgoEpi",open:"nolascoToast",
  industry:{en:"Commercial cleaning",es:"Limpieza comercial"},
  role:{en:"AI Adoption Lead",es:"Líder de Adopción de IA"}},
 {id:"nolasco",quests:[48,49,50,51,52,53,54,55],need:5,
  epi:"nepi",go:"ngoEpi",open:"esquinaToast",
  industry:{en:"Tax & notary",es:"Impuestos y notaría"},
  role:{en:"Prompt & Solutions Engineer",es:"Ingeniero de Prompts y Soluciones"}},
 /* ❗La esquina (2026-09-17: the owner chose to go ahead with Meche). APPENDED, and it has to be:
    `chSeen` is a SAVED INTEGER INDEX into this array, and GROWTH.ribbons compare hardcoded
    district numbers against it — insert a district anywhere but the end and every existing save
    points at a different district and every ribbon and poster moves. Same trap as quest indices
    (docs/OPEN.md §4), one level up.
    FOUR quests and need:3, never three and two: `gradeOf` grades the first-try fraction of
    ANSWERED quests and the last visit fires the instant `need` is met, so a two-answer bar can
    only ever produce grades 1 and 3 — the middle ending would be written and never played.
    Calle Dos had six people and not one of them ever carried a ❗, in any chapter state. */
 {id:"esquina",quests:[56,57,58,59],need:3,
  epi:"esqepi",go:"esqgoEpi",open:"endStayToast", /* was "esquinaToast" — finishing la esquina announced la esquina. It is the LAST district, so what opens after it is the city: "whatever's still open stays open." */
  industry:{en:"Street food",es:"Comida en la calle"},
  role:{en:"AI Product Manager",es:"Product Manager de IA"}}
];
