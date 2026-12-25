/* STRUCTURES IN 3D (mq-v356, engine/engine3d.js grep "STRUCTURES IN 3D"): the browser check, called from test/engine.smoke.js.
   SKELETON (the session's, 2026-12-11): the sentences this check must hold, each red on a plant of its own made in a copy
   outside the repository (.claude/skills/guard/SKILL.md). Every structure here is stood on a page of its own, by the same
   route the seam's check stands its arcade (test/lib/structures-seam.js), never in any pack's content.
   1. ONE MESH EACH. A page standing one of each of the library's five structures (porch, arcade, canopy, pergola, planter bed,
      at their turns and settings) has, in the 3D camera, exactly one mesh tagged {structure:i, shape} for each, and nothing
      else new in the world's group but their glass and light children and the name on a board (8).
   2. WHAT YOU SEE IS WHAT BLOCKS YOU. Each mesh's solid bytes are t3BakeParts of exactly that structure's STRUCT parts (glass
      and lights aside): the same positions, normals and colours, so the drawing and the walking can never part.
   3. LIGHTS STAY LIT. The porch's lamp (and until mq-v384 the canopy's) is a child in a material the night does not dim; every other part's material is a
      tintable, and at night it darkens with the rest.
   4. THE ROOF OVER YOU GOES TO GLASS. With the player under the canopy, under the porch's roof and under the pergola's beams,
      at each camera stop, that structure is in t3Near's list and goes to glass as one; one tile out from under it, in front,
      it is not. A planter bed between him and the camera, low, does not hide him; the canopy beside it does not make it.
   5. OFF BY DEFAULT. In every world of every pack with no STRUCTURES, the 3D group holds the same objects, draw calls and
      triangles as on the base engine, and t3Near answers the same.
   6. THE COST, COUNT-ONLY. Each structure's triangles and draw calls, printed.
   7. A PICTURE. The five standing, at phone width, from the game's own camera, saved where the session asks (never in git).
   8. THE NAME ON ITS BOARD (mq-v381). A canopy with a name has exactly one more child, the name: flat, just before its
      board's face, inside the board's edges, facing out; its picture carries the light letters on the board's dark; the night
      dims it as it does the board; under glass it is as see-through as the body, and it comes back with it; it changes pixels
      of the game's own camera. With no name, blanks, or a name that is not words, there is no such child. And whichever way the
      canopy is turned, its board hangs on its front (toward +y at turn 0, -x at 1, -y at 2, +x at 3, written down here and not
      asked of the engine), the name faces that way, and somebody standing in front of it reads the words asked: the scene is
      drawn square on to the board and what comes back is held to the words, and to the words mirrored and upside down.

   HOW EACH IS ASKED (the builder's, 2026-12-11).
   · THE PAGE. A patch of the pack's own plain floor, 12 tiles across and 7 deep, no place a person is stood on inside it, is
     found in one of its worlds (a person of the pack's own standing in it may stay, where nothing stands over him); a page of its own plants, by init script (OUTLINES and STRUCTURES, as the outlines' and the
     seam's checks plant theirs), a building 6 by 2 across the patch's top left, the porch and the pergola against its front
     (turn 0), the canopy on whole tiles beside it, the arcade on a half tile below the canopy (its middle arch open) and the
     planter bed below the pergola, the canopy beside it to the right. The plan is held to the engine's own rules before the
     page is opened (outlineFaults, structFaults) and to cutting nobody off (every tile reached before is reached after).
   · 1. The structures' meshes are the group's children tagged `structure`; their tags are exactly {structure, shape}; the
     group's other children are the same, one for one (kind, tag, triangles), as the same world built with its STRUCT list
     emptied (which leaves the letter on the shut tiles, so nothing standing on a tile a structure shuts is asked of those
     tiles themselves: no child of the group tagged with one of them); each structure mesh's children are glass or lights only; each stands where its parts say (no move, turn or scale
     of its own: the parts are already in the world).
   · 2. The solid bytes are compared, float for float, with t3BakeParts (the engine's own bake, the very function the mesh is
     built with) of the structure's STRUCT parts that are neither glass nor lit; each pane of glass with its parts of that
     alpha; the lamps with the lit parts. The parts are the ones the walking rule read (STRUCT), not built again here.
   · 3. Night is the clock at 22:00, given to t3Light (the clock the 3D camera reads): every tintable takes T3.tint, and the
     lamps' colour stays white, its material outside T3.tintables. The lamps exist where the parts say `lit` (the porch; the canopy too until mq-v384)
     and nowhere else.
   · 4. Under: a tile whose middle is inside the footprint, not shut, nearest the middle. At each of the four stops: in
     t3Near's list (the mesh itself, one entry), drawn see-through after draw3d (its material the glass t3Reveal made), and its
     lamps still the very material they were built in, opaque, in the ordinary drawing order (rule 3: they stay lit and solid,
     as a building's lights do). Out:
     from the tile under, a tile at a time toward the camera until the tile's middle is outside the footprint; where that tile
     is no tile a person may stand on (the building behind a porch, when the camera is behind the building), the nearest such
     tile out to either side instead, said COUNT-ONLY; there it is not in the list and is drawn solid again. The bed: the
     player on the tile behind it, the camera's side of it the bed's; neither the bed nor the canopy beside it is in the list.
     And NOT BY THE WHOLE BOX: every tile round each structure at every stop where the structure's whole outline at its
     tallest top would hide him and none of its parts does (worked out here, by this file's own clip of each part's baked
     outline against the strip, from the engine's own numbers T3WAY, T3CAMD and t3Hides) must leave it out of the list; how
     many such were asked is said, and none at all is a red, since the clause was then not asked.
   · 5. Fresh pages of the pack as it ships. If it declares STRUCTURES, not asked (said). Otherwise two pages, the same dice on
     each: one on this engine, one with its engine/engine3d.js the base's (`git show <base>:engine/engine3d.js`, the base
     origin/main or --base <ref>, as test/lib/structures-seam.js takes it; engine.js differs from it in comments only), so
     whatever the slice adds, in its two functions or anywhere else, is on one side only. In every world, the group one for
     one by kind, tag and triangles; how many distinct materials it is drawn in, and how many the time of day washes (rule 4,
     no material); and t3Near at every tile a person may stand on, at the four stops, the same pieces at the same heights. The
     door glows' opacity is not asked: it breathes with Date.now (t3Glow) and differs between two runs of the base itself.
     Where the base cannot be read, or draws structures already (once this slice is on it, a page of it would differ from any
     later branch that builds a world differently, for reasons not the structures'), the second page is this engine with
     t3Structures and t3StructHiders stood in for nothing, and that the base was NOT asked is said, COUNT-ONLY.
   · 7. A page 390 wide at a device scale of 2. The player in the middle of the patch, the game's own camera (draw3d, which
     places it) at each of the four stops: each structure, hidden for one render, must change pixels of at least one of the
     four frames (rendered to a target and read back, not screenshotted), and so must its own body hidden alone (its
     material; its lamps and glass left drawn), or a structure drawn as floating lamps would pass on its lamps. With
     STRUCT3D_SHOTS=<folder>, the four frames, a close view of each structure (the same scene, the camera moved in on its
     front, the player stood on the nearest tile out of its frame) and the player under the canopy with it
     gone to glass are saved there as PNG files.
   PLANTED for the name on the board (2026-12-22, each alone in a copy outside the repository, every one red): the name
   never drawn; drawn on the back of the board; mirrored; mirrored only where the board is turned; upside down; other words in
   its place; no words on it; its own turn ignored; its step out from the board not turned with it; not washed by the night;
   left solid while its board is glass; still glass once the board is solid; a blank name given a board of its own; the board
   hung at the back of the canopy ("the board of the canopy hangs -1.90 from its middle toward its front, and turned 0 its
   front faces down the rows"); and the engine turning the canopy the other way round, and back to front. The last three are red
   in test/lib/structures-seam.js as well.
   PLANTED (2026-12-11, each alone in a copy of the repository outside it, run against this file; written here on 2026-12-12
   from the builder's, the reviewer's and the fixer's reports, which are not in this repository; pull request 195 sums them
   up).
   · First round, 16, all red, each in its own sentence. 1: a box stood on every shut tile; the mesh tagged with its tile; the
     mesh lifted by 0.01. 2: the first part left out (13476 corners for 13512); built from the parts turned a quarter. 3: the
     lamps left in the solid mesh; the lamps put in the time of day's tint; the solid taken out of the tint. 4: it hides
     nobody; asked by its whole box; asked by the tallest structure in the world; the line started behind the player; each
     structure listed twice. 5: an empty group stood in every world; a world with none still handing t3Near something.
     7: the structures stood but never drawn — MISSED at first (the check hid each structure, then switched it on, drawing
     one the engine never drew); fixed so the check puts back what it found, and then red ("the porch changes no pixel of
     the game's own camera at any of the four stops").
   · An independent review planted 14 more and found five holes. Four were plants that came back green in this check (the
     fourth red only through test/lib/structures-seam.js); the fifth was seen in a picture, the lamps staying solid under
     glass. Each was fixed and then planted again, red: a 0.02 box added to every world with no structures, and the same box
     for an empty entry ("hq's 3D group holds 172 objects, and 171 on origin/main's engine": sentence 5 had held the branch
     to itself, and now opens a second page on the base's engine); a material added where none is stood ("hq's time of day
     washes 8 materials in 3D, and 7 on origin/main's engine"); a body never drawn but its lamps drawn ("the porch's own body
     (not its lamps or glass) changes no pixel"); a thing stood on a shut tile ("17 thing(s) stand in 3D on a tile a
     structure shuts"); the lamps faded with the body under glass ("its lamps are see-through (opacity 0.3, order 0), and
     they stay lit and solid").
   · The review's other plants, red the first time: one mesh per tile ("42 structure meshes stand in 3D for the 5
     structures, and it is one each"); the last part left out ("13440 corners, and the bake of its parts is 13512"); a lamp
     in a tintable ("the porch's lamps are drawn in a MeshLambertMaterial, which the night dims"); hiding asked by the whole
     box, and the shared line widened from 0.45 to 0.7 ("one tile out from under the porch, at (2,7), camera stop 1, it is
     still in t3Near's list"; no other check notices that widening, a follow-up); a roof over the player not going to glass
     ("under the canopy at (9,4), camera stop 0, it is not drawn see-through").
   · Planted after the fixes, also red: a lamp in a child of its own each, red the first time too, with only its words mended
     ("the porch has 2 light child(ren), and its 2 lit part(s) are one"); the check's base route broken ("the second page was
     to run origin/main's engine/engine3d.js and never asked for it").
   · Green, as written down then: --base HEAD and a --base that is no commit each say the base was NOT asked, in a count
     line; and the 0.02 box for a world with no structures (above), run with --base HEAD, is green. That is the limit since
     this check reached main: the base already draws structures, so sentence 5 falls back to switching the new code off in
     place, and says so. A shadow painted on the ground under a structure is green here too; it goes red only through
     test/lib/structures-seam.js ("the 3D ground paints 27 of the shut tiles and the tiles round them unlike the same ground
     with plain floor in their place"). */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

/* the patch and what stands on it, relative to its top left (a, b): [what, declaration] */
const PATCH = { w: 12, h: 7 };
const LAYOUT = (a, b) => ({
  building: { pts: [[a, b], [a + 6, b], [a + 6, b + 2], [a, b + 2]], wall: '#B5653A', cap: '#6B3A26', h: 2 },
  structures: [
    { shape: 'porch', x: a + 1.5, y: b + 3, turn: 0 },
    { shape: 'arcade', x: a + 9.5, y: b + 6.5, turn: 0 },
    { shape: 'canopy', x: a + 9, y: b + 2, turn: 0, set: { name: 'Los Jacarandas' } },
    { shape: 'pergola', x: a + 4.5, y: b + 2.5, turn: 0 },
    { shape: 'planterBed', x: a + 5, y: b + 6, turn: 0 },
  ],
  hero: [a + 5, b + 4],   /* behind the bed (the camera's side of it is the bed's at the first stop), the canopy to his right */
});

/* everything asked inside a page standing the five: what the evaluate returns is {R, said, cost} */
function inPage([id, L]) {
  const R = [], said = [], cost = [];
  const w = WORLDS[id], S = STRUCT[id] || [];
  if (OUTLBAD.length) { R.push('the planted building was refused: ' + OUTLBAD[0].rule + ': ' + OUTLBAD[0].msg); return { R, said, cost }; }
  if (STRUCTBAD.length) { R.push('the planted structures were refused: ' + STRUCTBAD[0].rule + ': ' + STRUCTBAD[0].msg); return { R, said, cost }; }
  if (S.length !== L.structures.length) { R.push(S.length + ' structure(s) stand for the ' + L.structures.length + ' planted'); return { R, said, cost }; }
  enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
  const rd = document.getElementById('reader'); if (rd) rd.hidden = true;
  const keep = { world, px, py, fx, fy, cam: camMode, dir, held, moving, yaw: T3.yaw }, D0 = Date;
  const stand = (x, y) => { world = id; px = fx = x; py = fy = y; moving = false; held = null; };
  const stop = k => { T3.yaw = k * Math.PI / 2; T3.turn = null; };
  const mine = () => T3.group.children.filter(o => o.userData && o.userData.structure !== undefined);
  const tris = o => { const g = o.geometry; if (!g || !g.attributes || !g.attributes.position) return 0; return (g.index ? g.index.count : g.attributes.position.count) / 3; };
  const skip = new Set(['solid3', 'glass3', 'stub3']);
  const sig = o => { const u = o.userData || {}; return o.type + ' ' + JSON.stringify(Object.keys(u).filter(k => !skip.has(k)).sort().map(k => [k, u[k] && typeof u[k] === 'object' ? 'obj' : u[k]])) + ' ' + tris(o) + ' ' + o.children.length; };
  try {
    stand(L.hero[0], L.hero[1]); camSet('3d'); stop(0);
    let ok = false; try { ok = draw3d(); } catch (e) { R.push(id + ' in 3d throws: ' + e.message); }
    if (!ok || T3.fail) { R.push(id + ' with the five planted did not render in 3D'); return { R, said, cost }; }
    /* ── 1 · ONE MESH EACH ── */
    const M = mine();
    if (M.length !== S.length) R.push(M.length + ' structure meshes stand in 3D for the ' + S.length + ' structures, and it is one each');
    S.forEach((s, i) => { const ms = M.filter(o => o.userData.structure === i);
      if (ms.length !== 1) { R.push('structure ' + i + ' (' + s.shape + ') has ' + ms.length + ' meshes'); return; }
      const u = ms[0].userData, keys = Object.keys(u).filter(k => !skip.has(k)).sort().join(',');
      if (keys !== 'shape,structure' || u.shape !== s.shape) R.push('structure ' + i + '\'s mesh is tagged ' + JSON.stringify({ structure: u.structure, shape: u.shape, keys }) + ', and it is {structure:' + i + ', shape:"' + s.shape + '"}');
      const o = ms[0];
      if (o.position.lengthSq() || o.rotation.x || o.rotation.y || o.rotation.z || o.scale.x !== 1 || o.scale.y !== 1 || o.scale.z !== 1)
        R.push('the ' + s.shape + '\'s mesh is moved, turned or scaled (' + o.position.toArray() + ' / ' + [o.rotation.x, o.rotation.y, o.rotation.z] + ' / ' + o.scale.toArray() + '): its parts are already where the walking rule read them');
      o.children.forEach(k => { const ku = k.userData || {};
        if (ku.name === true) return;   /* the name on its board: how many, and where, is asked below (8) */
        if (!(ku.glass || ku.lit)) R.push('the ' + s.shape + '\'s mesh has a child that is neither glass nor a light nor a name: ' + JSON.stringify(ku));
        if (k.position.lengthSq() || k.rotation.x || k.rotation.y || k.rotation.z || k.scale.x !== 1) R.push('a child of the ' + s.shape + '\'s mesh is moved, turned or scaled'); }); });
    /* ── 8 · THE NAME ON ITS BOARD ── (its pixels are asked with the picture, its glass with the roof over you) */
    const nameOf = o => o.children.filter(k => k.userData && k.userData.name), boards = s => s.parts.filter(p => p.slot === 'name' && typeof p.text === 'string' && p.text.trim());
    /* what a person in front of the board reads: the board as the 3D camera's own scene draws it, looked at square on from a hair in
       front of it, against the words as this file writes them. Each picture is cut to its letters and laid on one small grid, so
       their size and place are not in it; then the two must agree, and agree far better than the same words mirrored, upside
       down or both */
    const readsAs = (k, words, way, how) => { const gw = 160, gh = 40, W = 640, H = Math.max(16, Math.round(W * k.geometry.parameters.height / k.geometry.parameters.width));
      const grid = (lum, w, h) => { let hi = 0, x0 = w, x1 = -1, y0 = h, y1 = -1; for (let q = 0; q < w * h; q++) hi = Math.max(hi, lum[q]);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (lum[y * w + x] > 0.55 * hi) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        if (!(hi > 40 && x1 - x0 > 20 && y1 - y0 > 4 && (x1 - x0 < w - 2))) return null;
        const G = new Float64Array(gw * gh), N = new Float64Array(gw * gh); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = Math.floor((y - y0) * gh / (y1 - y0 + 1)) * gw + Math.floor((x - x0) * gw / (x1 - x0 + 1)); G[q] += lum[y * w + x]; N[q]++; }
        return G.map((v, q) => N[q] ? v / N[q] : 0); };
      const like = (A, B, mx, my) => { let a = 0, b = 0, ab = 0, aa = 0, bb = 0; const n = gw * gh; for (let q = 0; q < n; q++) { a += A[q] / n; b += B[q] / n; }
        for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const p = A[y * gw + x] - a, r = B[(my ? gh - 1 - y : y) * gw + (mx ? gw - 1 - x : x)] - b; ab += p * r; aa += p * p; bb += r * r; } return ab / Math.sqrt(aa * bb || 1); };
      const c = document.createElement('canvas'); c.width = 1600; c.height = 200; const g = c.getContext('2d'); g.fillStyle = 'black'; g.fillRect(0, 0, 1600, 200); g.fillStyle = 'white'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '600 120px Georgia,"Times New Roman",serif'; g.fillText(words, 800, 100, 1500); const d = g.getImageData(0, 0, 1600, 200).data, want = grid(Float64Array.from({ length: 1600 * 200 }, (v, q) => d[q * 4]), 1600, 200);
      const rd = T3.renderer, rt = new THREE.WebGLRenderTarget(W, H), hw = k.geometry.parameters.width / 2, hh = k.geometry.parameters.height / 2, cam = new THREE.OrthographicCamera(-hw, hw, hh, -hh, 0.001, 0.03), px4 = new Uint8Array(W * H * 4), was = rd.getRenderTarget();
      k.updateMatrixWorld(true); const at = new THREE.Vector3().setFromMatrixPosition(k.matrixWorld); cam.position.set(at.x + way[0] * 0.02, at.y, at.z + way[1] * 0.02); cam.lookAt(at.x, at.y, at.z); cam.updateMatrixWorld(true);
      try { rd.setRenderTarget(rt); rd.clear(); rd.render(T3.scene, cam); rd.readRenderTargetPixels(rt, 0, 0, W, H, px4); } finally { rd.setRenderTarget(was); rt.dispose(); }
      const seen = grid(Float64Array.from({ length: W * H }, (v, q) => { const o = ((H - 1 - Math.floor(q / W)) * W + q % W) * 4; return 0.3 * px4[o] + 0.59 * px4[o + 1] + 0.11 * px4[o + 2]; }), W, H);   /* the picture's first row is its lowest */
      if (!want) return 'could not be held to its words, for this page wrote none of its own'; if (!seen) return 'shows no letters to somebody in front of it';
      const right = like(seen, want, 0, 0), other = [['mirrored', like(seen, want, 1, 0)], ['upside down', like(seen, want, 0, 1)], ['turned half round', like(seen, want, 1, 1)]].sort((p, q) => q[1] - p[1])[0];
      if (other[1] > right && other[1] >= 0.6) return 'is read ' + other[0] + ' by somebody in front of it (alike by ' + other[1].toFixed(2) + ' so, and by ' + right.toFixed(2) + ' the right way)';
      if (right < 0.8) return 'does not read "' + words + '" to somebody in front of it (alike by ' + right.toFixed(2) + ', and it is 0.8 or more)';
      how.push(right.toFixed(2) + ' (' + other[0] + ' ' + other[1].toFixed(2) + ')'); return null; };
    const FRONTS = [[0, 1], [-1, 0], [0, -1], [1, 0]], WN = ['down the rows', 'west', 'up the rows', 'east'];   /* the way a front faces, by its turn */
    let named8 = 0; const read8 = [];
    const board8 = (o, s, where) => { const ks = nameOf(o), bs = boards(s), way = FRONTS[s.turn];
      if (ks.length !== bs.length) { R.push(where + ' has ' + ks.length + ' name(s) drawn, and ' + bs.length + ' of its parts carry words'); return; }
      ks.forEach((k, j) => { named8++; const E = t3BakeParts([bs[j]], tc, null).pos, P = k.geometry.attributes.position, out = v => v.x * way[0] + v.z * way[1], along = v => v.x * way[1] - v.z * way[0];
        const B = [], c = []; for (let q = 0; q < E.length; q += 3) B.push(new THREE.Vector3(E[q], E[q + 1], E[q + 2]));
        k.updateMatrixWorld(true); for (let q = 0; q < P.count; q++) c.push(new THREE.Vector3().fromBufferAttribute(P, q).applyMatrix4(k.matrixWorld));
        const mm = f => [Math.min(...B.map(f)), Math.max(...B.map(f))], [bo0, bo1] = mm(out), [ba0, ba1] = mm(along), [by0, by1] = mm(v => v.y), mid = s.x * way[0] + s.y * way[1];
        if (bo1 - bo0 > 0.1 || ba1 - ba0 < 1) R.push('the board of ' + where + ' is ' + (bo1 - bo0).toFixed(2) + ' deep and ' + (ba1 - ba0).toFixed(2) + ' wide seen from ' + WN[s.turn] + ', and it hangs flat across the front, which faces ' + WN[s.turn]);
        if (!(bo0 - mid > 1)) R.push('the board of ' + where + ' hangs ' + (bo0 - mid).toFixed(2) + ' from its middle toward its front, and turned ' + s.turn + ' its front faces ' + WN[s.turn] + ': more than a tile that way');
        const n = new THREE.Vector3(0, 0, 1).transformDirection(k.matrixWorld);
        if (out(n) < 0.999) R.push('the name on ' + where + ' faces (' + n.toArray().map(v => v.toFixed(2)) + '), and its front faces ' + WN[s.turn]);
        if (c.some(v => along(v) < ba0 - 1e-4 || along(v) > ba1 + 1e-4 || v.y < by0 - 1e-4 || v.y > by1 + 1e-4)) R.push('the name on ' + where + ' reaches past the edges of its board');
        if (c.some(v => !(out(v) > bo1 + 1e-4 && out(v) < bo1 + 0.02))) R.push('the name on ' + where + ' lies ' + (out(c[0]) - bo1).toFixed(3) + ' out from its board\'s face, and it lies on it (0 to 0.02)');
        const im = k.material.map && k.material.map.image; if (!im || !im.getContext) { R.push('the name on ' + where + ' has no picture of its words'); return; }
        const D = im.getContext('2d').getImageData(0, 0, im.width, im.height).data; let light = 0, dark = 0; for (let q = 0; q < D.length; q += 4) { const l = 0.3 * D[q] + 0.59 * D[q + 1] + 0.11 * D[q + 2]; if (l > 170) light++; else if (l < 80) dark++; }
        if (!(light > 0.02 * D.length / 4 && dark > 0.5 * D.length / 4)) R.push('the picture of the name on ' + where + ' is ' + (100 * light / (D.length / 4)).toFixed(1) + '% light and ' + (100 * dark / (D.length / 4)).toFixed(1) + '% dark, and it is light letters on a dark board');
        const why = readsAs(k, bs[j].text.trim(), way, read8); if (why) R.push('the name on ' + where + ' ' + why); }); };
    M.forEach(o => { const s = S[o.userData.structure]; if (boards(s).length || nameOf(o).length) board8(o, s, 'the ' + s.shape); });
    if (!named8) R.push('no planted structure has a name, so the name on its board was not asked');
    /* and turned each way: the canopy stood where it stands, its parts turned by the engine as a declaration's are (its footprint is square, so
       it takes the same ground), drawn again and asked the same; then put back */
    { const i = S.findIndex(s => boards(s).length), s = S[i];
      if (s) { const was = { turn: s.turn, parts: s.parts }; let n8 = 0; if (SHAPES[s.shape].span[0] !== SHAPES[s.shape].span[1]) R.push('the ' + s.shape + ' is not square, so it was not turned where it stands');
        [1, 2, 3].forEach(turn => { s.turn = turn; s.parts = structParts({ shape: s.shape, x: s.x, y: s.y, turn, set: s.set }, SHAPES); T3.dirty++; draw3d();
          const o = mine().find(q => q.userData.structure === i); n8++; if (!o || !boards(s).length) R.push('the ' + s.shape + ' turned ' + turn + ' is not drawn with its name'); else board8(o, s, 'the ' + s.shape + ' turned ' + turn); });
        s.turn = was.turn; s.parts = was.parts; T3.dirty++; draw3d();
        if (named8 !== 1 + n8) R.push('the name was asked at ' + named8 + ' turns of the ' + s.shape + ', and it is the four');
        said.push('the name on the ' + s.shape + '\'s board on its front and facing out at all four turns, read back from in front of it, alike to the words asked (and to them turned over, at most) by ' + read8.join(', ')); } }
    { const i = S.findIndex(s => boards(s).length), p = i >= 0 && boards(S[i])[0], was = p && p.text;
      if (p) { [['no name', ''], ['blanks for a name', '   '], ['a number for a name', 7], ['nothing at all', undefined]].forEach(([how, v]) => { p.text = v; T3.dirty++; draw3d(); const o = mine().find(q => q.userData.structure === i);
          if (!o || nameOf(o).length) R.push('with ' + how + ' the ' + S[i].shape + ' still has a name drawn on its board'); });
        p.text = was; T3.dirty++; draw3d(); } }
    /* nothing per tile: the 'none stood' build below empties STRUCT but leaves the letter on the shut tiles, so a piece stood on
       a shut tile would be on both sides of it; asked here, by the tiles the structures shut */
    const shutK = new Set([].concat(...S.map(s => s.shut.map(t => t.join(',')))));
    const on = T3.group.children.filter(o => o.userData && o.userData.x !== undefined && shutK.has(o.userData.x + ',' + o.userData.y));
    if (!shutK.size) R.push('no planted structure shuts a tile, so whether anything stands on a shut tile was not asked');
    if (on.length) R.push(on.length + ' thing(s) stand in 3D on a tile a structure shuts, the first tagged ' + JSON.stringify(on[0].userData) + ': nothing is added per tile');
    const others = () => T3.group.children.filter(o => !(o.userData && o.userData.structure !== undefined)).map(sig);
    const withS = others(), S0 = STRUCT[id].slice();
    STRUCT[id].length = 0; T3.dirty++; draw3d(); const without = others(); S0.forEach(s => STRUCT[id].push(s)); T3.dirty++; draw3d();
    if (withS.length !== without.length || withS.some((v, j) => v !== without[j])) {
      const extra = withS.filter(v => without.indexOf(v) < 0);
      R.push('the world\'s group holds ' + withS.length + ' things beside the structures, and ' + without.length + ' with none stood; the first that differs: ' + (extra[0] || withS.find((v, j) => v !== without[j]) || '(one gone)').slice(0, 160)); }
    /* ── 2 · WHAT YOU SEE IS WHAT BLOCKS YOU ── */
    const same = (geo, B, what) => { const a = geo.attributes, f = [['position', B.pos], ['normal', B.nor], ['color', B.col]];
      for (const [k, want] of f) { const got = a[k] && a[k].array, W = Float32Array.from(want);
        if (!got || got.length !== W.length) return what + ': its ' + k + 's are ' + (got ? got.length / 3 : 'not') + ' corners, and the bake of its parts is ' + W.length / 3;
        for (let j = 0; j < W.length; j++) if (got[j] !== W[j]) return what + ': its ' + k + ' ' + Math.floor(j / 3) + ' is ' + got[j] + ', and the bake of its parts says ' + W[j]; }
      return null; };
    mine().forEach(o => { const s = S[o.userData.structure], at = { world: id, x: Math.floor(s.x), y: Math.floor(s.y) }, P = s.parts;
      const bare = q => { const r = Object.assign({}, q); delete r.lit; return r; };
      const solid = P.filter(q => !q.lit && !(q.a < 1)), lit = P.filter(q => q.lit).map(bare), byA = {};
      P.filter(q => !q.lit && q.a < 1).forEach(q => { (byA[q.a] = byA[q.a] || []).push(q); });
      const e1 = same(o.geometry, t3BakeParts(solid, tc, at), 'the ' + s.shape + '\'s solid mesh'); if (e1) R.push(e1);
      const gl = o.children.filter(k => k.userData && k.userData.glass), li = o.children.filter(k => k.userData && k.userData.lit);
      const As = Object.keys(byA);
      if (gl.length !== As.length) R.push('the ' + s.shape + ' has ' + gl.length + ' pane(s) of glass, and its parts say ' + As.length + ' alpha(s) of glass');
      As.forEach(a => { const k = gl.find(q => q.userData.a === +a);
        if (!k) { R.push('the ' + s.shape + ' has no glass of alpha ' + a); return; }
        const e = same(k.geometry, t3BakeParts(byA[a], tc, at), 'the ' + s.shape + '\'s glass of alpha ' + a); if (e) R.push(e);
        if (!(k.material.transparent && Math.abs(k.material.opacity - (+a)) < 1e-9)) R.push('the ' + s.shape + '\'s glass of alpha ' + a + ' is drawn at opacity ' + k.material.opacity); });
      /* ── 3 · LIGHTS STAY LIT (where the parts say lit, and nowhere else) ── */
      if ((lit.length ? 1 : 0) !== li.length) R.push('the ' + s.shape + ' has ' + li.length + ' light child(ren), and its ' + lit.length + ' lit part(s) are ' + (lit.length ? 'one' : 'none'));
      if (li.length === 1 && lit.length) { const e = same(li[0].geometry, t3BakeParts(lit, tc, at), 'the ' + s.shape + '\'s lamps'); if (e) R.push(e);
        if (!li[0].material.isMeshBasicMaterial) R.push('the ' + s.shape + '\'s lamps are drawn in a ' + li[0].material.type + ', which the night dims');
        if (T3.tintables.indexOf(li[0].material) >= 0) R.push('the ' + s.shape + '\'s lamps are in the time of day\'s wash'); }
      [o.material].concat(gl.concat(nameOf(o)).map(k => k.userData.solid3 || k.material)).forEach((m, j) => { if (T3.tintables.indexOf(o.userData.solid3 && j === 0 ? o.userData.solid3 : m) < 0) R.push('the ' + s.shape + '\'s ' + (j ? 'glass or name' : 'solid') + ' material is not tinted by the time of day'); });
      cost.push({ shape: s.shape, tris: tris(o) + o.children.reduce((n, k) => n + tris(k), 0), calls: 1 + o.children.length, parts: P.length }); });
    if (!S.some(s => s.parts.some(q => q.lit))) R.push('no planted structure has a lit part, so whether lamps stay lit was not asked');
    { const N = class extends D0 { constructor(...a) { if (a.length) super(...a); else { super(); this.setHours(22, 0, 0, 0); } } static now() { return D0.now(); } };
      Date = N; try { t3Light(); } finally { Date = D0; }
      const night = T3.tint.clone();
      if (night.r === 1 && night.g === 1 && night.b === 1) R.push('the clock at 22:00 left the time of day\'s wash white, so whether the structures darken at night was not asked');
      mine().forEach(o => { const s = S[o.userData.structure];
        [o.userData.solid3 || o.material].concat(o.children.filter(k => k.userData.glass || k.userData.name).map(k => k.userData.solid3 || k.material)).forEach(m => { if (!m.color.equals(night)) R.push('at night the ' + s.shape + '\'s material is ' + m.color.getHexString() + ', and the rest of the world is ' + night.getHexString()); });
        o.children.filter(k => k.userData.lit).forEach(k => { if (!(k.material.color.r === 1 && k.material.color.g === 1 && k.material.color.b === 1)) R.push('at night the ' + s.shape + '\'s lamps are dimmed to ' + k.material.color.getHexString()); }); });
      t3Light(); }
    /* ── 4 · THE ROOF OVER YOU GOES TO GLASS ── */
    const inFoot = (s, x, y) => x + 0.5 > s.foot[0] && x + 0.5 < s.foot[2] && y + 0.5 > s.foot[1] && y + 0.5 < s.foot[3];
    const free = (x, y) => x >= 0 && y >= 0 && x < w.W && y < w.H && !SOLID.has(w.grid[y][x]) && w.grid[y][x] !== 'N';
    const nearOf = (x, y, k) => t3Near(x, y, k * Math.PI / 2);
    const glassy = o => !!(o.userData.glass3 && o.material === o.userData.glass3);
    const lamps0 = new Map(); mine().forEach(o => o.children.forEach(c => { if (c.userData && c.userData.lit) lamps0.set(c, c.material); }));
    let sides = 0, asked4 = 0;
    const nameGlass = (o, glass, at) => nameOf(o).forEach(k => { const m = k.material, ok = glass ? m.transparent && m.opacity === o.material.opacity && !m.depthWrite && m.map === (k.userData.solid3 || m).map : !m.transparent && m.opacity === 1 && k.renderOrder === 0;
      if (!ok || !k.visible) R.push(at + ', the name on its board is drawn ' + (k.visible ? (m.transparent ? 'see-through, ' + m.opacity : 'solid') : 'not at all') + ' while the board is ' + (glass ? 'glass, ' + o.material.opacity : 'solid')); });
    ['canopy', 'porch', 'pergola'].forEach(name => { const i = S.findIndex(s => s.shape === name), s = S[i], o = mine().find(q => q.userData.structure === i);
      if (!s || !o) { R.push('no ' + name + ' stands, so standing under one was not asked'); return; }
      const shut = new Set(s.shut.map(t => t.join(','))), mx = (s.foot[0] + s.foot[2]) / 2, my = (s.foot[1] + s.foot[3]) / 2;
      const under = []; for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (inFoot(s, x, y) && !shut.has(x + ',' + y) && free(x, y)) under.push([x, y]);
      under.sort((p, q) => Math.hypot(p[0] + 0.5 - mx, p[1] + 0.5 - my) - Math.hypot(q[0] + 0.5 - mx, q[1] + 0.5 - my));
      if (!under.length) { R.push('no tile under the ' + name + ' is one a person may stand on, so standing under it was not asked'); return; }
      const [ux0, uy0] = under[0];
      for (let k = 0; k < 4; k++) { asked4++;
        const n = nearOf(ux0, uy0, k).filter(p => p.o === o);
        if (n.length !== 1) R.push('under the ' + name + ' at (' + ux0 + ',' + uy0 + '), camera stop ' + k + ', it is ' + n.length + ' time(s) in t3Near\'s list, and it is once, the roof being between him and the camera');
        stand(ux0, uy0); stop(k); draw3d();
        if (!glassy(o)) R.push('under the ' + name + ' at (' + ux0 + ',' + uy0 + '), camera stop ' + k + ', it is not drawn see-through');
        /* its lamps stay lit and solid while the body is glass, as a building's lights do (rule 3: t3Reveal swaps the body's
           material only): the very material it was built with, opaque, drawn in the ordinary order */
        else o.children.forEach(c => { if (!(c.userData && c.userData.lit)) return;
          if (c.material !== lamps0.get(c) || c.material.transparent || c.material.opacity !== 1 || c.renderOrder !== 0) R.push('under the ' + name + ' at (' + ux0 + ',' + uy0 + '), camera stop ' + k + ', its body gone to glass, its lamps are ' + (c.material !== lamps0.get(c) ? 'drawn in another material' : 'see-through (opacity ' + c.material.opacity + ', order ' + c.renderOrder + ')') + ', and they stay lit and solid'); });
        if (glassy(o)) nameGlass(o, true, 'under the ' + name + ' at (' + ux0 + ',' + uy0 + '), camera stop ' + k);
        /* out: toward the camera, a tile at a time, until the tile's middle is outside its footprint */
        const dx = Math.round(Math.sin(k * Math.PI / 2)), dy = Math.round(Math.cos(k * Math.PI / 2));
        let x = ux0, y = uy0; while (inFoot(s, x, y)) { x += dx; y += dy; }
        let out = free(x, y) ? [x, y] : null;
        if (!out) { sides++;   /* the building behind a porch, when the camera is behind the building: out to either side instead */
          for (let r = 1; r < 8 && !out; r++) for (const sg of [-1, 1]) { const tx = ux0 + sg * r * dy, ty = uy0 + sg * r * dx;
            if (!out && !inFoot(s, tx, ty) && free(tx, ty)) out = [tx, ty]; } }
        if (!out) { R.push('no tile out from under the ' + name + ' at stop ' + k + ' is one a person may stand on, so stepping out was not asked'); continue; }
        if (nearOf(out[0], out[1], k).some(p => p.o === o)) R.push('one tile out from under the ' + name + ', at (' + out + '), camera stop ' + k + ', it is still in t3Near\'s list');
        stand(out[0], out[1]); draw3d();
        if (glassy(o)) R.push('one tile out from under the ' + name + ', at (' + out + '), camera stop ' + k + ', it is still drawn see-through'); else nameGlass(o, false, 'one tile out from under the ' + name + ', camera stop ' + k); } });
    said.push('standing under the canopy, the porch and the pergola at every camera stop (' + asked4 + '), each in the list once and see-through, and solid again one tile out' + (sides ? ' (' + sides + ' of them out to the side, the building standing toward the camera)' : ''));
    { const ib = S.findIndex(s => s.shape === 'planterBed'), ic = S.findIndex(s => s.shape === 'canopy'), ob = mine().find(q => q.userData.structure === ib), oc = mine().find(q => q.userData.structure === ic);
      const n = nearOf(L.hero[0], L.hero[1], 0).map(p => p.o);
      if (!S[ib] || !(L.hero[1] + 0.5 < S[ib].foot[1] && L.hero[0] + 0.5 > S[ib].foot[0] && L.hero[0] + 0.5 < S[ib].foot[2])) R.push('the player at (' + L.hero + ') is not behind the bed, so whether a low bed hides him was not asked');
      if (n.indexOf(ob) >= 0) R.push('the low planter bed between the player at (' + L.hero + ') and the camera hides him: it is in t3Near\'s list');
      if (n.indexOf(oc) >= 0) R.push('the canopy beside the player at (' + L.hero + ') is in t3Near\'s list, and it is not between him and the camera');
      if (oc && S[ic] && !(S[ic].foot[0] > L.hero[0] + 0.5 + 1)) R.push('the canopy is not beside the bed\'s player a tile or more to his right, so the sentence about it was not asked'); }
    /* NOT BY THE WHOLE BOX: this file's own clip of a baked outline against the strip, from the engine's own numbers */
    const WAY = T3WAY, CAMD = T3CAMD;
    const hull = P => { const Q = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
      if (Q.length < 3) return Q; Q.forEach(q => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-12) lo.pop(); lo.push(q); });
      Q.reverse().forEach(q => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-12) up.pop(); up.push(q); }); return lo.slice(0, -1).concat(up.slice(0, -1)); };
    /* the nearest distance toward the camera at which outline F reaches into the strip, or null: the least of that distance over
       F inside the strip is at a corner of the two overlapped, so it is the least over F's corners inside the strip, the strip's
       corners inside F, and where an edge of F crosses an edge of the strip (not the engine's clip: worked out another way) */
    const reach = (F, hx, hz, ux, uz) => { const Q = F.map(([X, Z]) => { const dx = X - hx, dz = Z - hz; return [dx * ux + dz * uz, dx * uz - dz * ux]; });
      const t0 = WAY.from, t1 = CAMD, s0 = -WAY.side, s1 = WAY.side, inR = ([t, s]) => t >= t0 - 1e-12 && t <= t1 + 1e-12 && s >= s0 - 1e-12 && s <= s1 + 1e-12;
      const inF = ([t, s]) => { if (Q.length < 3) return false; let sg = 0; for (let j = 0; j < Q.length; j++) { const a = Q[j], b = Q[(j + 1) % Q.length], c = (b[0] - a[0]) * (s - a[1]) - (b[1] - a[1]) * (t - a[0]);
        if (Math.abs(c) < 1e-12) continue; if (!sg) sg = Math.sign(c); else if (Math.sign(c) !== sg) return false; } return true; };
      const C = Q.filter(inR).concat([[t0, s0], [t0, s1], [t1, s0], [t1, s1]].filter(inF));
      const RE = [[[t0, s0], [t1, s0]], [[t1, s0], [t1, s1]], [[t1, s1], [t0, s1]], [[t0, s1], [t0, s0]]];
      const cross = (p, q, r, u) => { const d = (q[0] - p[0]) * (u[1] - r[1]) - (q[1] - p[1]) * (u[0] - r[0]); if (Math.abs(d) < 1e-15) return null;
        const a = ((r[0] - p[0]) * (u[1] - r[1]) - (r[1] - p[1]) * (u[0] - r[0])) / d, b = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
        return a >= -1e-12 && a <= 1 + 1e-12 && b >= -1e-12 && b <= 1 + 1e-12 ? [p[0] + a * (q[0] - p[0]), p[1] + a * (q[1] - p[1])] : null; };
      if (Q.length > 1) for (let j = 0; j < Q.length; j++) RE.forEach(([r, u]) => { const x = cross(Q[j], Q[(j + 1) % Q.length], r, u); if (x) C.push(x); });
      return C.length ? Math.min(...C.map(p => p[0])) : null; };
    let boxAsked = 0; const boxBy = {};
    S.forEach((s, i) => { const o = mine().find(q => q.userData.structure === i), pt = s.parts.map(q => { const B = t3BakeParts([q], h => h, null), P = [];
        for (let j = 0; j < B.pos.length; j += 3) P.push([B.pos[j], B.pos[j + 2]]); return { F: hull(P), top: B.top }; });
      const all = hull([].concat(...pt.map(q => q.F))), top = Math.max(...pt.map(q => q.top));
      for (let y = Math.max(0, Math.floor(s.foot[1]) - 3); y <= Math.min(w.H - 1, Math.ceil(s.foot[3]) + 2); y++)
        for (let x = Math.max(0, Math.floor(s.foot[0]) - 3); x <= Math.min(w.W - 1, Math.ceil(s.foot[2]) + 2); x++) { if (!free(x, y)) continue;
          for (let k = 0; k < 4; k++) { const ux = Math.sin(k * Math.PI / 2), uz = Math.cos(k * Math.PI / 2), hx = x + 0.5, hz = y + 0.5;
            const tb = reach(all, hx, hz, ux, uz); if (tb === null || !t3Hides(top, tb)) continue;
            /* a margin of 0.01, so this file's working and the engine's clip cannot disagree on a hair */
            if (pt.some(q => { const t = reach(q.F, hx, hz, ux, uz); return t !== null && t3Hides(q.top, Math.max(WAY.from, t - 0.01)); })) continue;
            boxAsked++; boxBy[s.shape] = (boxBy[s.shape] || 0) + 1;
            if (nearOf(x, y, k).some(p => p.o === o)) R.push('the ' + s.shape + ' hides the player at (' + x + ',' + y + '), camera stop ' + k + ', by its whole box: none of its parts stands tall enough where the line from him to the camera passes over it'); } } });
    if (!boxAsked) R.push('no tile round any structure is one its whole box would hide and its parts would not, so whether a part is asked by its own footprint was not asked');
    else said.push(boxAsked + ' stand(s) round the structures where the whole box would hide him and no part does, none in the list (' + Object.keys(boxBy).map(k => k + ' ' + boxBy[k]).join(', ') + ')');
    if (T3.errors && T3.errors.length) R.push('the 3D camera noted: ' + String(T3.errors[0]).slice(0, 160));
    return { R, said, cost };
  } finally { Date = D0; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; dir = keep.dir; held = keep.held; moving = keep.moving; T3.yaw = keep.yaw; camSet(keep.cam); }
}


/* ── 5's two pages ── */
/* the same dice on both pages (the first number the strong source gives, as test/engine.smoke.js hands its own), so nothing
   drawn from them can differ between the two */
const DICE = '(()=>{const g=crypto.getRandomValues.bind(crypto);let first=true;crypto.getRandomValues=a=>{if(first&&a instanceof Uint32Array&&a.length===1){first=false;a[0]=12345;return a;}return g(a);};})();';
/* the base's engine/engine3d.js, as test/lib/structures-seam.js reads its base: origin/main, or --base <ref> */
function baseEngine3d() {
  const ROOT = path.resolve(__dirname, '..', '..'), i = process.argv.indexOf('--base'), ref = i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : 'origin/main';
  const git = a => execFileSync('git', ['-C', ROOT].concat(a), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
  try { return { ref, src: require('./resized.js').resized('engine3d.js', git(['show', ref + ':engine/engine3d.js']), fs.readFileSync(path.join(ROOT, 'engine/engine3d.js'), 'utf8')), sha: git(['rev-parse', '--short', ref + '^{commit}']).trim() }; }
  catch (e) { return { ref, why: 'the base engine (' + ref + ') could not be read: ' + String(e.stderr || e.message).split('\n')[0] }; }
}
/* in a page: every world of the pack built in 3D, what it holds and what t3Near answers; with `stub`, the two calls the slice
   joins to t3Build and t3Near stood in for nothing first */
function offWorlds(stub) {
  const W = {}, ids = Object.keys(WORLDS);
  enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
  const keep = { world, px, py, fx, fy, cam: camMode, dir, held, moving, yaw: T3.yaw }, f0 = window.t3Structures, h0 = window.t3StructHiders;
  const drawsStructures = typeof f0 === 'function';
  const tris = o => { const g = o.geometry; if (!g || !g.attributes || !g.attributes.position) return 0; return (g.index ? g.index.count : g.attributes.position.count) / 3; };
  const sig = o => { const u = o.userData || {}; return o.type + ' ' + JSON.stringify(Object.keys(u).filter(k => !/^(solid3|glass3|stub3)$/.test(k)).sort().map(k => [k, typeof u[k] === 'object' ? 'obj' : u[k]])) + ' ' + tris(o); };
  /* the two pages are two clocks: a person who wanders (wanderUpdate, engine/engine.js) may have stepped on one page and not
     the other, moving the letter on the grid, the tiles a person may stand on and what t3Near answers. So each person is
     stood back where the pack stood them (wanderInit's hx, hy) before anything is built; nothing runs the game's loop
     while this evaluate does, so nobody steps again until it is over */
  Object.values(WORLDS).forEach(w => (w.npcs || []).forEach(n => { [[n.x, n.y], n.mv].forEach(p => {
    if (p && w.grid[p[1]] && w.grid[p[1]][p[0]] === 'N') w.grid[p[1]][p[0]] = w.rows[p[1]][p[0]]; }); }));
  Object.values(WORLDS).forEach(w => (w.npcs || []).forEach(n => { if (n.hx === undefined) return;
    n.x = n.fx = n.hx; n.y = n.fy = n.hy; n.mv = null; n.mt = 0; if (w.grid[n.y]) w.grid[n.y][n.x] = 'N'; }));
  try {
    if (stub) { window.t3Structures = () => {}; window.t3StructHiders = () => []; }
    camSet('3d');
    for (const id of ids) { const w = WORLDS[id], at = [];
      for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (!SOLID.has(w.grid[y][x]) && w.grid[y][x] !== 'N') at.push([x, y]);
      if (!at.length) continue;
      world = id; px = fx = at[0][0]; py = fy = at[0][1]; moving = false; held = null; T3.yaw = 0; T3.turn = null;
      T3.dirty++; if (!draw3d()) { W[id] = { err: true }; continue; }
      const G = [], M = new Set(); T3.group.traverse(o => { if (o === T3.group) return; G.push(sig(o)); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => M.add(x)); });
      const N = at.map(([x, y]) => [0, 1, 2, 3].map(k => t3Near(x, y, k * Math.PI / 2).map(p => T3.group.children.indexOf(p.o) + '@' + p.h).join(' ')).join(' | '));
      W[id] = { G, N, at, tiles: at.length, mats: M.size, tint: T3.tintables.length }; }
  } finally { window.t3Structures = f0; window.t3StructHiders = h0; T3.dirty++; world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; dir = keep.dir; held = keep.held; moving = keep.moving; T3.yaw = keep.yaw; camSet(keep.cam); }
  return { W, drawsStructures };
}

module.exports = async function structures3d({ browser, file, page, boot }) {
  const F = [], said = [];
  /* ── the plan, on the pack as it ships ── */
  const plan = await page.evaluate(({ PW, PH, L0 }) => {
    const out = { engine: typeof t3Structures === 'function' && typeof t3StructHiders === 'function' && typeof structFaults === 'function' && typeof outlineFaults === 'function',
      declared: typeof STRUCTURES !== 'undefined', has3d: typeof T3 !== 'undefined' && typeof draw3d === 'function' && !!window.THREE && (typeof CAMS === 'undefined' || CAMS.indexOf('3d') >= 0),
      shapes: typeof SHAPES === 'object' && !!SHAPES && ['porch', 'arcade', 'canopy', 'pergola', 'planterBed'].every(k => typeof SHAPES[k] === 'function'), outlined: typeof OUTLINES !== 'undefined' };
    if (!out.engine || !out.has3d || !out.shapes || out.declared || out.outlined) return out;
    const LAYOUT = (a, b) => ({ building: Object.assign({}, L0.building, { pts: L0.building.pts.map(([x, y]) => [x + a, y + b]) }),
      structures: L0.structures.map(e => Object.assign({}, e, { x: e.x + a, y: e.y + b })), hero: [L0.hero[0] + a, L0.hero[1] + b] });   /* the layout, moved to (a, b) */
    const places = outlinePlaces().concat(typeof arrivals === 'function' ? arrivals() : []), isPlace = (id, x, y) => places.some(p => p.world === id && p.x === x && p.y === y);
    const pass = (w, x, y, cut) => { if (x < 0 || y < 0 || x >= w.W || y >= w.H || cut.has(x + ',' + y)) return false; const g = w.grid[y][x];
      return !SOLID.has(g) && g !== 'N' && !(typeof shutToPeople === 'function' && shutToPeople(g)); };
    const flood = (w, s, cut) => { const seen = new Set([s.join(',')]), q = [s];
      while (q.length) { const [cx, cy] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const x = cx + dx, y = cy + dy, k = x + ',' + y;
        if (!seen.has(k) && pass(w, x, y, cut)) { seen.add(k); q.push([x, y]); } }); }
      return seen; };
    let tries = 0;
    for (const id of Object.keys(WORLDS)) { const w = WORLDS[id];
      for (let b = 0; b + PH <= w.H; b++) for (let a = 0; a + PW <= w.W; a++) {
        let ok = true; for (let y = b; y < b + PH && ok; y++) for (let x = a; x < a + PW && ok; x++) ok = w.rows0[y][x] === '.' && !isPlace(id, x, y);
        if (!ok) continue; if (tries++ > 60) return out;
        const L = LAYOUT(a, b), od = { [id]: [L.building] };
        if (outlineFaults(od, WORLD_DEFS, outlinePlaces()).length) continue;
        const rows = WORLD_DEFS[id].slice(), bt = [];
        for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (outlineIn(L.building.pts, x + 0.5, y + 0.5)) { bt.push([x, y]); rows[y] = rows[y].slice(0, x) + OUTLINEG + rows[y].slice(x + 1); }
        const defs = Object.assign({}, WORLD_DEFS, { [id]: rows }), sd = { [id]: L.structures };
        if (structFaults(sd, defs, outlinePlaces(), { [id]: [L.building] }, SHAPES).length) continue;
        const cut = new Set(bt.map(t => t.join(','))); L.structures.forEach(e => structShut(structParts(e, SHAPES), w.W, w.H, structStand(rows)).forEach(t => cut.add(t.join(','))));
        /* a person standing in the patch (a pack's own, by its letter) may stay, where nothing stands over him or shuts his tile */
        const over = (x, y) => cut.has(x + ',' + y) || L.structures.some(e => { const f = structFoot(e, typeof SHAPES[e.shape].spanOf === 'function' ? SHAPES[e.shape].spanOf(e.set) : SHAPES[e.shape].span);
          return x + 0.5 > f[0] && x + 0.5 < f[2] && y + 0.5 > f[1] && y + 0.5 < f[3]; });
        let clear = true; for (let y = b; y < b + PH && clear; y++) for (let x = a; x < a + PW && clear; x++) if (w.grid[y][x] !== '.' && over(x, y)) clear = false;
        if (!clear || [L.hero, [L.hero[0] + 1, L.hero[1]]].some(([x, y]) => cut.has(x + ',' + y) || w.grid[y][x] !== '.')) continue;
        const before = flood(w, L.hero, new Set()), after = flood(w, L.hero, cut);
        if ([...before].some(k => !after.has(k) && !cut.has(k))) continue;
        out.at = { id, a, b }; return out; } }
    return out; }, { PW: PATCH.w, PH: PATCH.h, L0: LAYOUT(0, 0) });
  if (!plan.engine) { F.push('the engine has no t3Structures, t3StructHiders, structFaults or outlineFaults, so no structure can be drawn in 3D or checked'); return F; }
  if (!plan.has3d) { console.log('  COUNT-ONLY: structures in 3D: this shell has no 3D camera, so NOTHING about structures in 3D was asked'); return F; }
  if (!plan.shapes) { F.push('this shell has a 3D camera and the shape library has not all five structures (porch, arcade, canopy, pergola, planterBed)'); return F; }

  /* ── 5 · OFF BY DEFAULT, on fresh pages of the pack as it ships, one on this engine and one on the base's ── */
  if (plan.declared) said.push('this pack declares STRUCTURES of its own, so whether a world with none builds as the base engine did was NOT asked here');
  else {
    const B0 = baseEngine3d();
    /* the base engine itself, every line of its engine3d.js, while it draws no structures (the slice's arrival: whatever the
       slice adds anywhere, at a call site or beside one, is on one side only). Once the base draws structures too, a page of
       it would differ from any later branch that changes what engine3d.js builds for a world, for reasons that are not the
       structures', so the two calls the slice joins to t3Build and t3Near are stood in for on a second page of this engine
       instead, and that is said */
    const onBase = !!B0.src && !/function\s+t3Structures\s*\(/.test(B0.src);
    const tag = onBase ? 'on ' + B0.ref + '\'s engine' : 'with nothing of the structures in it';
    const open = async (src) => { const pp = await browser.newPage({ viewport: { width: 480, height: 900 } }), err = [], hit = [];
      pp.on('pageerror', e => err.push(e.message));
      await pp.addInitScript({ content: DICE });
      await pp.route('**', r => { const u = r.request().url(); if (!u.startsWith('file://')) return r.abort();
        if (src && u.split('?')[0].endsWith('/engine/engine3d.js')) { hit.push(u); return r.fulfill({ status: 200, contentType: 'text/javascript', body: src }); }
        return r.continue(); });
      await pp.goto('file://' + file); await boot(pp); return { pp, err, hit }; };
    const pa = await open(null), pb = await open(onBase ? B0.src : null);
    const A = await pa.pp.evaluate(offWorlds, false), B = await pb.pp.evaluate(offWorlds, !onBase);
    const before = F.length;
    if (onBase && (!pb.hit.length || B.drawsStructures)) F.push('the second page was to run ' + B0.ref + '\'s engine/engine3d.js and ' + (pb.hit.length ? 'it has t3Structures' : 'never asked for it') + ', so this engine was not held to the base');
    const ka = Object.keys(A.W).join(','), kb = Object.keys(B.W).join(',');
    if (ka !== kb) F.push('this engine builds the worlds ' + ka + ', and ' + kb + ' ' + tag);
    let tiles = 0, objs = 0, mats = 0;
    Object.keys(A.W).filter(id => B.W[id]).forEach(id => { const a = A.W[id], b = B.W[id];
      if (a.err || b.err) { F.push(id + ' did not render in 3D' + (a.err ? '' : ' ' + tag)); return; }
      tiles += a.tiles; objs += a.G.length; mats += a.mats;
      if (a.G.length !== b.G.length) F.push(id + '\'s 3D group holds ' + a.G.length + ' objects, and ' + b.G.length + ' ' + tag);
      else { const j = a.G.findIndex((v, i) => v !== b.G[i]); if (j >= 0) F.push(id + '\'s 3D group differs at its object ' + j + ': ' + a.G[j].slice(0, 120) + ', and ' + tag + ' ' + b.G[j].slice(0, 120)); }
      if (a.at.join(' ') !== b.at.join(' ')) { F.push(id + ' has ' + a.tiles + ' tiles a person may stand on, and ' + b.tiles + ' ' + tag + ', the first that differs ' + JSON.stringify([a.at.find((t, i) => String(t) !== String(b.at[i])), b.at.find((t, i) => String(t) !== String(a.at[i]))])); return; }
      const d = a.N.findIndex((v, i) => v !== b.N[i]); if (d >= 0) F.push(id + ': t3Near at (' + a.at[d] + ') answers ' + a.N[d].slice(0, 120) + ', and ' + tag + ' ' + b.N[d].slice(0, 120));
      /* 4 · no material: every distinct material the group is drawn in, and the time of day's list, counted */
      if (a.mats !== b.mats) F.push(id + ' makes ' + a.mats + ' materials in 3D, and ' + b.mats + ' ' + tag);
      if (a.tint !== b.tint) F.push(id + '\'s time of day washes ' + a.tint + ' materials in 3D, and ' + b.tint + ' ' + tag); });
    [['this engine\'s', pa], [onBase ? B0.ref + '\'s engine\'s' : 'the second', pb]].forEach(([w, p]) => { if (p.err.length) F.push('the pack\'s own page (' + w + ') threw: ' + p.err[0].split('\n')[0]); });
    await pa.pp.close(); await pb.pp.close();
    if (F.length === before) said.push('in all ' + Object.keys(A.W).length + ' worlds of this pack, which stands none, the 3D group (' + objs + ' objects, draw calls and triangles counted one by one, in ' + mats + ' materials) and t3Near at ' + tiles + ' tiles at four stops are the same ' + (onBase ? 'as on ' + B0.ref + '\'s engine (' + B0.sha + '), which draws no structures' : 'as with nothing of the structures in the engine (t3Structures and t3StructHiders stood in for), and held to the base engine NOT asked: ' + (B0.src ? B0.ref + '\'s engine draws structures already, so a page of it would differ from this one wherever a later change builds a world differently' : B0.why)));
  }
  if (plan.declared || plan.outlined) { said.push('this pack declares ' + (plan.declared ? 'STRUCTURES' : 'OUTLINES') + ' of its own, so the five were NOT planted on a page of their own here');
    if (!F.length) console.log('  COUNT-ONLY: structures in 3D: ' + said.join('; ')); return F; }
  if (!plan.at) { said.push('no world of this pack has a patch of plain floor ' + PATCH.w + ' across and ' + PATCH.h + ' deep where the five stand and cut nobody off, so NOTHING about them in 3D was asked here');
    if (!F.length) console.log('  COUNT-ONLY: structures in 3D: ' + said.join('; ')); return F; }

  const { id, a, b } = plan.at, L = LAYOUT(a, b);
  const newPage = async (opts) => { const pp = await browser.newPage(opts), err = []; pp.on('pageerror', e => err.push(e.message));
    await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
    await pp.addInitScript(d => { window.OUTLINES = d.o; window.STRUCTURES = d.s; }, { o: { [id]: [L.building] }, s: { [id]: L.structures } });
    await pp.goto('file://' + file); await boot(pp); return { pp, err }; };
  /* ── 1 to 4 and 6 ── */
  {
    const { pp, err } = await newPage({ viewport: { width: 480, height: 900 } });
    const r = await pp.evaluate(inPage, [id, L]);
    r.R.forEach(m => F.push(m));
    if (err.length) F.push('the page with the five planted threw: ' + err[0].split('\n')[0]);
    await pp.close();
    if (!r.R.length && !err.length) said.push('the five planted at ' + id + ' (' + a + ',' + b + ') stand in 3D one mesh each, nothing else new, each the bake of the very parts the walking rule read, its lamps lit and the rest washed by the night', ...r.said);
    if (r.cost.length) said.push('COST ' + r.cost.map(c => c.shape + ' ' + c.tris + ' triangles in ' + c.calls + ' draw call(s) from ' + c.parts + ' parts').join(', '));
  }
  /* ── 7 · A PICTURE, at phone width, from the game's own camera ── */
  {
    const { pp, err } = await newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const shots = process.env.STRUCT3D_SHOTS || '';
    if (shots) fs.mkdirSync(shots, { recursive: true });
    const setup = await pp.evaluate(([id, L]) => { enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
      const rd = document.getElementById('reader'); if (rd) rd.hidden = true;
      world = id; px = fx = L.hero[0] + 1; py = fy = L.hero[1]; moving = false; held = null; camSet('3d'); T3.yaw = 0; T3.turn = null;
      return { ok: !!draw3d() && !T3.fail, n: (STRUCT[id] || []).length }; }, [id, L]);
    if (!setup.ok) F.push('the phone-width page with the five planted did not render in 3D');
    else {
      const seen = new Array(setup.n).fill(0), body = new Array(setup.n).fill(0); let word = 0;
      for (let k = 0; k < 4; k++) {
        const d = await pp.evaluate(([k]) => { T3.yaw = k * Math.PI / 2; T3.turn = null; draw3d();
          const c = T3.renderer.domElement, W = c.width, H = c.height, rt = new THREE.WebGLRenderTarget(W, H), grab = () => { const b = new Uint8Array(W * H * 4);
            T3.renderer.setRenderTarget(rt); T3.renderer.render(T3.scene, T3.cam); T3.renderer.readRenderTargetPixels(rt, 0, 0, W, H, b); T3.renderer.setRenderTarget(null); return b; };
          const base = grab(), M = T3.group.children.filter(o => o.userData && o.userData.structure !== undefined), out = [];
          /* put back what was there, not true: a structure the engine never drew must not be drawn by the check itself */
          const differ = b => { let n = 0; for (let j = 0; j < b.length; j += 4) if (b[j] !== base[j] || b[j + 1] !== base[j + 1] || b[j + 2] !== base[j + 2]) n++; return n; };
          /* the whole of it, and its own body alone (its lamps and glass, children with materials of their own, left drawn) */
          M.forEach(o => { const was = o.visible; o.visible = false; const n = differ(grab()); o.visible = was;
            const mv = o.material.visible; o.material.visible = false; const ns = differ(grab()); o.material.visible = mv;
            const nk = o.children.filter(q => q.userData && q.userData.name).reduce((t, q) => { const v = q.visible; q.visible = false; const c = differ(grab()); q.visible = v; return t + c; }, 0);
            out[o.userData.structure] = { n, ns, nk }; });
          rt.dispose(); T3.renderer.render(T3.scene, T3.cam); return { out, W, H }; }, [k]);
        d.out.forEach((c, i) => { seen[i] += c.n; body[i] += c.ns; word += c.nk; });
        if (shots) await pp.screenshot({ path: path.join(shots, 'game-camera-stop-' + k + '.png') });
      }
      seen.forEach((n, i) => { if (!n) F.push('the ' + L.structures[i].shape + ' changes no pixel of the game\'s own camera at any of the four stops, from the middle of the patch'); });
      body.forEach((n, i) => { if (!n) F.push('the ' + L.structures[i].shape + '\'s own body (not its lamps or glass) changes no pixel of the game\'s own camera at any of the four stops'); });
      if (!word) F.push('the name on the canopy\'s board changes no pixel of the game\'s own camera at any of the four stops, from the middle of the patch');
      if (shots) {
        for (let i = 0; i < setup.n; i++) {
          /* the game's own loop draws its camera again every frame: held still (draw3d stood in for) while the close view is taken */
          const off = await pp.evaluate(([i]) => { const s = STRUCT[world][i], o = T3.group.children.find(q => q.userData && q.userData.structure === i);
            const f = s.foot, mx = (f[0] + f[2]) / 2, mz = (f[1] + f[3]) / 2, span = Math.max(f[2] - f[0], f[3] - f[1], 1), top = o.t3Top || 1;
            const fx2 = [0, -1, 0, 1][s.turn], fz2 = [1, 0, -1, 0][s.turn], dist = span * 1.15 + top * 0.7;   /* in on its front, a little to one side */
            const place = () => { T3.cam.position.set(mx + fx2 * dist + fz2 * dist * 0.35, top * 0.75 + span * 0.35, mz + fz2 * dist - fx2 * dist * 0.35); T3.cam.lookAt(mx, top * 0.42, mz); T3.cam.updateMatrixWorld(); };
            /* the player stood off the patch, on the nearest tile a person may stand on that no part of him (a tile round it, to
               his head's height) shows in this close view, so the picture is of the structure; where none is, he stays */
            place(); const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(T3.cam.projectionMatrix, T3.cam.matrixWorldInverse));
            const w = WORLDS[world], v = new THREE.Vector3(); let best = null, bd = Infinity;
            for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) { if (SOLID.has(w.grid[y][x]) || w.grid[y][x] !== '.') continue;
              let seen = false; for (const dx of [-0.5, 0.5, 1.5]) for (const dz of [-0.5, 0.5, 1.5]) for (const h of [0, 0.7, 1.4]) if (!seen && fr.containsPoint(v.set(x + dx, h, y + dz))) seen = true;
              const d = Math.hypot(x + 0.5 - mx, y + 0.5 - mz); if (!seen && d < bd) { bd = d; best = [x, y]; } }
            if (best) { px = fx = best[0]; py = fy = best[1]; moving = false; }
            T3.yaw = 0; T3.turn = null; draw3d();
            if (!window.__draw3d) { window.__draw3d = draw3d; window.draw3d = () => true; }
            place(); T3.renderer.render(T3.scene, T3.cam); return best; }, [i]);
          if (!off) said.push('no tile a person may stand on is out of the close view of the ' + L.structures[i].shape + ', so the player is in its picture');
          await pp.screenshot({ path: path.join(shots, 'close-' + i + '-' + L.structures[i].shape + '.png') });
          await pp.evaluate(() => { if (window.__draw3d) { window.draw3d = window.__draw3d; delete window.__draw3d; } });
        }
        const g = await pp.evaluate(([id]) => { const i = STRUCT[id].findIndex(s => s.shape === 'canopy'), s = STRUCT[id][i], o = T3.group.children.find(q => q.userData && q.userData.structure === i);
          const sh = new Set(s.shut.map(t => t.join(','))), mx = Math.floor((s.foot[0] + s.foot[2]) / 2), my = Math.floor((s.foot[1] + s.foot[3]) / 2);
          let at = null; for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1]]) if (!at && !sh.has((mx + dx) + ',' + (my + dy))) at = [mx + dx, my + dy];
          px = fx = at[0]; py = fy = at[1]; T3.yaw = 0; T3.turn = null; draw3d(); draw3d();
          return { at, glass: !!(o.userData.glass3 && o.material === o.userData.glass3) }; }, [id]);
        if (!g.glass) F.push('in the picture with the player under the canopy at (' + g.at + '), the canopy is not see-through');
        await pp.screenshot({ path: path.join(shots, 'under-canopy-glass.png') });
        said.push('pictures saved in ' + shots + ': the game\'s own camera at four stops, a close view of each of the five, and the player under the canopy with it see-through');
      } else said.push('each of the five changes pixels of the game\'s own camera at phone width (STRUCT3D_SHOTS=<folder> keeps the pictures)');
    }
    if (err.length) F.push('the phone-width page with the five planted threw: ' + err[0].split('\n')[0]);
    await pp.close();
  }
  if (!F.length) console.log('  COUNT-ONLY: structures in 3D: ' + said.join('; '));
  return F;
};
module.exports.LAYOUT = LAYOUT;
module.exports.PATCH = PATCH;
