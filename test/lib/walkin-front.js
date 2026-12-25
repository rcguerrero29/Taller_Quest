'use strict';
/* A SHOP WALKED INTO: THE FRONT AND HOW IT OPENS — the front lane's sentences (test/lib/walkin.js asks them; that file's head says how).
   A sentence is {says, node?, page?}: `node({E, F, say, building, WALK, turned, stand})` asks the engine's code cut out (E), in plain node;
   `page({g, F, say, ctx, building, WALK, openPage})` asks the check's page. A fault is pushed to F as "<the sentence's name>: what was
   found". One with neither is NOT YET, and is red. `ready` is turned to true when every one is
   written and green: from then on the build check asks them (--ready). */
module.exports = { lane: 'front', ready: false, sentences: [
  { says: 'F1 · a wall of its own: on each of the four sides the front stands on the floor, as wide as the piece and no wider but for its eave, s.h tall and not its building\'s height, and no gap a person could see through is left between it, the roof, the room\'s walls and the building beside it' },
  { says: 'F2 · the doorway: one square wide and 2.05 high or more, its middle on the doorway\'s square, nothing solid in it from the floor up; and nothing of the front stands in the walk lower than 2.05, but what is within 0.35 of the wall' },
  { says: 'F3 · windows one can look into: clear glass wide enough that from the street, the camera as it is, a thing in the room is seen through it; square windows and arches are two different pictures' },
  { says: 'F4 · its name: every capital A to Z has a letter, each held to a picture of it written by hand, those that stood before unchanged; the name fits the front, is drawn once, and is shapes and never markup' },
  { says: 'F5 · its roofline: "tiles" and "ledge" are two different shapes, neither meets the low wall or the roof of the building or of a shop beside it, and rain could not fall in' },
  { says: 'F6 · it opens gently: stepping in, the roof and the side toward the camera go away within 250 ms and come back within 250 ms of his stepping out, never flickering while he stands still or turns the camera; the other three walls stay' },
  { says: 'F7 · the drone over the shop flies over its roof and not in the room (t3TileTop), and is seen to' },
  { says: 'F8 · its cost: the front and the roof together are under 40,000 triangles and six draws at 8 wide' },
] };
