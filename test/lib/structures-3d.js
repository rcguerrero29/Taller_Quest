/* STRUCTURES IN 3D (mq-v356, engine/engine3d.js grep "STRUCTURES IN 3D"): the browser check, called from test/engine.smoke.js.
   SKELETON (the session's, 2026-12-11): the sentences this check must hold, each red on a plant of its own made in a copy
   outside the repository (.claude/skills/guard/SKILL.md). Every structure here is stood on a page of its own, by the same
   route the seam's check stands its arcade (test/lib/structures-seam.js), never in any pack's content.
   1. ONE MESH EACH. A page standing one of each of the library's five structures (porch, arcade, canopy, pergola, planter bed,
      at their turns and settings) has, in the 3D camera, exactly one mesh tagged {structure:i, shape} for each, and nothing
      else new in the world's group but their glass and light children.
   2. WHAT YOU SEE IS WHAT BLOCKS YOU. Each mesh's solid bytes are t3BakeParts of exactly that structure's STRUCT parts (glass
      and lights aside): the same positions, normals and colours, so the drawing and the walking can never part.
   3. LIGHTS STAY LIT. The canopy's lamps are a child in a material the night does not dim; every other part's material is a
      tintable, and at night it darkens with the rest.
   4. THE ROOF OVER YOU GOES TO GLASS. With the player under the canopy, under the porch's roof and under the pergola's beams,
      at each camera stop, that structure is in t3Near's list and goes to glass as one; one tile out from under it, in front,
      it is not. A planter bed between him and the camera, low, does not hide him; the canopy beside it does not make it.
   5. OFF BY DEFAULT. In every world of every pack with no STRUCTURES, the 3D group holds the same objects, draw calls and
      triangles as on the base engine, and t3Near answers the same.
   6. THE COST, COUNT-ONLY. Each structure's triangles and draw calls, printed.
   7. A PICTURE. The five standing, at phone width, from the game's own camera, saved where the session asks (never in git). */
module.exports = async function structures3d({ browser, file, page, boot }) {
  const F = [];
  /* FILL: sentences 1 to 7 */
  return F;
};
