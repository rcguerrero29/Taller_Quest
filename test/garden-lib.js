/* THE TEST GARDEN'S PAGES, THEIR SHARED HALF — the second step of the plant work (the owner's confirmed goal of 2026-12-08):
   the trees of the second plant set grow on a test page in their seasons, and a street of each is timed on his laptop and
   phone, before any of them enters a world. No world reads this file: it is loaded only by test/garden.html,
   test/garden-timing.html and the test garage (test/garage.html, for its `cut`, its light and its camera's numbers), which the
   site build does not publish (scripts/build-site.sh copies the game, not test/).

   HOW THE ENGINE IS LOADED. As the plant check loads it (test/plants.js, test/lib/parts.js): the shape builder and the plant
   builder are cut out of engine/engine3d.js between their sentinel comments (grep `shape-builder:begin`, `plant-builder:begin`)
   and run against vendor/three.min.js, handed only what each may read. The plant files are read as data (JSON.parse) and each
   is built only if it passes the engine's own plant check (plantFaults, through t3PlantMesh); a file with a fault builds
   nothing and the page says why. Nothing else of the engine is loaded, so no world, save or setting is touched.

   THE GARDEN: every plant file of test/garden/, each with its tree and its season. A file named for the tree alone is the
   season its tree has no other file for (the oak's is its summer, the maple's and the aspen's their autumn, the cherry's and
   the jacaranda's their spring). A tree that has one look all year (an evergreen: the fan palm, 2026-12-10) is in place
   "every" instead of a season, and its files stand across its row in the four places, each named for itself: the palm's are
   three tall street palms, each its own tree (its height, lean, fronds and skirt dealt by its own seed), and a short one for a
   planter. The plant check asks that this list and the folder hold the same files, and that an evergreen is in no season and
   has at most four (test/plants.js, P). */
(function (root) {
  'use strict';
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const TREES = ['palm', 'oak', 'jacaranda', 'pine', 'willow', 'birch', 'maple', 'aspen', 'cherry'];   /* the palm at the back, so its tall crowns hide no row */
  const GARDEN = Object.freeze([
    ['palm', 'every', 'fan_palm_tall_1'], ['palm', 'every', 'fan_palm_tall_2'], ['palm', 'every', 'fan_palm_tall_3'], ['palm', 'every', 'fan_palm_short'],
    ['oak', 'spring', 'oak_spring'], ['oak', 'summer', 'oak_tree'], ['oak', 'autumn', 'oak_autumn'], ['oak', 'winter', 'oak_winter'],
    ['jacaranda', 'spring', 'jacaranda'], ['jacaranda', 'summer', 'jacaranda_summer'], ['jacaranda', 'autumn', 'jacaranda_autumn'], ['jacaranda', 'winter', 'jacaranda_winter'],
    ['pine', 'spring', 'pine_spring'], ['pine', 'autumn', 'pine_autumn'], ['pine', 'winter', 'pine_winter'],
    ['willow', 'spring', 'willow_spring'], ['willow', 'summer', 'willow_tree'], ['willow', 'autumn', 'willow_autumn'], ['willow', 'winter', 'willow_winter'],
    ['birch', 'spring', 'birch_spring'], ['birch', 'summer', 'birch_summer'], ['birch', 'winter', 'birch_winter'],
    ['maple', 'spring', 'maple_spring'], ['maple', 'summer', 'maple_summer'], ['maple', 'autumn', 'maple_tree'], ['maple', 'winter', 'maple_winter'],
    ['aspen', 'spring', 'aspen_spring'], ['aspen', 'summer', 'aspen_summer'], ['aspen', 'autumn', 'aspen_tree'], ['aspen', 'winter', 'aspen_winter'],
    ['cherry', 'spring', 'cherry_blossom'], ['cherry', 'summer', 'cherry_blossom_summer'], ['cherry', 'autumn', 'cherry_blossom_autumn'], ['cherry', 'winter', 'cherry_blossom_winter']
  ].map(([tree, season, kind]) => Object.freeze({ tree, season, kind })));
  /* the game's own light and camera, so a tree here reads as it will in a world (engine/engine3d.js: DAY_AMB, DAY_SUN, the
     sun's place, T3FOV, and the camera T3CAMD back and T3CAMH up) */
  const LOOK = Object.freeze({ amb: 0.66, sun: 0.42, sunAt: [14, 22, 8], fov: 50, back: 7.4, up: 6.2, sky: 0xbfd8ea, ground: 0x9a8f72 });

  function cut(src, begin, end, label) {
    const nb = src.split(begin).length - 1, ne = src.split(end).length - 1;
    if (nb !== 1 || ne !== 1) throw new Error('engine/engine3d.js marks the ' + label + ' ' + nb + ' time(s) at the start and ' + ne + ' at the end; it must be once each');
    const b = src.indexOf(begin), open = src.indexOf('*/', b), e = src.indexOf(end), close = src.lastIndexOf('/*', e);
    if (open < 0 || close < 0 || !(open < close)) throw new Error('engine/engine3d.js has the ' + label + '\'s end mark before its start mark');
    return src.slice(open + 2, close);
  }
  /* the engine's plant builder, loaded from the engine's own text: { plantFaults, t3PlantMesh, t3PlantCopies, PLANTVIEW, T3, notes } */
  async function loadEngine(base) {
    const r = await fetch(base + 'engine/engine3d.js', { cache: 'no-store' });
    if (!r.ok) throw new Error('engine/engine3d.js could not be read (' + r.status + ')');
    const src = await r.text();
    const shapes = cut(src, 'shape-builder:begin', 'shape-builder:end', 'shape builder');
    const plants = cut(src, 'plant-builder:begin', 'plant-builder:end', 'plant builder');
    const notes = [], T3 = { tintables: [] }, tc = h => h, t3Note = (w, m) => notes.push(w + ': ' + String((m && m.message) || m));
    /* each builder is handed exactly what it may read from outside, as the plant check hands it */
    const S = new Function('T3', 'tc', 't3Note', shapes + '\n;return {PARTKEYS:typeof PARTKEYS!=="undefined"?PARTKEYS:undefined,' +
      't3CornerMix:typeof t3CornerMix==="function"?t3CornerMix:undefined,t3MeshOf:t3MeshOf};')(T3, tc, t3Note);
    const X = new Function('T3', 'tc', 't3Note', 'PARTKEYS', 't3MeshOf', 't3CornerMix', 'PLANTDIALS', plants +
      '\n;return {plantFaults:plantFaults,t3PlantMesh:t3PlantMesh,t3PlantCopies:t3PlantCopies,PLANTVIEW:PLANTVIEW};')(
      T3, tc, t3Note, S.PARTKEYS, S.t3MeshOf, S.t3CornerMix, undefined);
    return Object.assign(X, { T3, notes });
  }
  /* one plant file, read as data */
  async function loadPlant(base, kind) {
    const r = await fetch(base + 'test/garden/' + kind + '.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('test/garden/' + kind + '.json could not be read (' + r.status + ')');
    return JSON.parse(await r.text());
  }
  /* a scene lit as the game lights its world */
  function scene(THREE) {
    const s = new THREE.Scene(); s.background = new THREE.Color(LOOK.sky);
    s.add(new THREE.AmbientLight(0xffffff, LOOK.amb));
    const sun = new THREE.DirectionalLight(0xfff2dd, LOOK.sun); sun.position.set(...LOOK.sunAt); s.add(sun);
    return s;
  }
  const api = { SEASONS, TREES, GARDEN, LOOK, cut, loadEngine, loadPlant, scene };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GardenLib = api;
})(typeof window !== 'undefined' ? window : globalThis);
