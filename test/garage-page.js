/* THE TEST GARAGE, its page (test/garage.html; what it is and how to open it is said there). The engine's motorbike stands on
   its stand on a floor marked in tiles, beside a person for scale, lit as the game lights a world, and seen from one of five
   views, in the colourway ?way= names (0 to 3, the first when it names none); its four colourways stand side by side in the last. window.garageState says when the page is ready and what it built
   and measured, for a script that takes its pictures. Nothing here is a game's: no world, save or setting is read or touched.

   THE BIKE is SHAPES.motorbike (engine/shapes.js, loaded as the game loads it) built by the engine's own shape builder,
   cut out of engine/engine3d.js between its sentinels (test/garden-lib.js, `cut`), with the colour theme left as the parts
   ask (the identity), as the test garden builds its plants.
   THE PERSON is a stand-in: the jointed body (engine/engine3d.js, grep "THE JOINTED BODY") is made by bodyMake, which needs
   the whole game, so this page makes a plain figure to the body's own measures instead, read from the engine's text each
   time it opens: every joint of its skeleton (SKELETONS.person), how thick each limb is, the head's radius and how much
   larger a round head is drawn (ROUNDSIZE) and how far up its neck it sits (ROUNDNECK), at the build a new character starts
   with. If any of those cannot be read the page says so and stands no one beside the bike, rather than guess a size. */
(function () {
  'use strict';
  const G = window.GardenLib, THREE = window.THREE;
  const q = new URLSearchParams(location.search);
  const VIEWS = { side: 'side on, from its left', front: 'three-quarter, from in front', back: 'three-quarter, from behind',
    game: 'from the game\'s own camera', colours: 'its colourways side by side' };
  const view = Object.prototype.hasOwnProperty.call(VIEWS, q.get('view')) ? q.get('view') : 'side';
  /* the colourways are the engine's own list (SHAPES.motorbike.colourways), each a set of colours handed over as a world
     would hand it; read when the page is ready, so a missing list is said, not guessed */
  let WAYS = [], wayAt = 0;
  const state = window.garageState = { ready: false, view, error: null, notes: [] };
  const status = document.getElementById('status'), say = t => { status.textContent = t; };

  const canvas = document.getElementById('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(3, window.devicePixelRatio || 1));   /* the game's own cap (engine/engine3d.js) */
  const scene = G.scene(THREE), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 400);
  const labels = [];
  const label = (text, x, y, z) => { const el = document.createElement('div'); el.className = 'lab'; el.textContent = text;
    document.getElementById('labels').appendChild(el); labels.push({ el, at: new THREE.Vector3(x, y, z) }); };

  /* ---- reading the engine's text ---- */
  /* the object literal written after `name=` in the engine's text, read whole by its braces (comments and strings skipped) */
  function literal(src, name) {
    const at = src.indexOf('const ' + name + '=');
    if (at < 0 || src.indexOf('const ' + name + '=', at + 1) >= 0) throw new Error('engine/engine3d.js does not declare ' + name + ' exactly once');
    let i = src.indexOf('{', at), depth = 0, start = i;
    for (; i < src.length; i++) {
      const c = src[i], n = src[i + 1];
      if (c === '/' && n === '*') { i = src.indexOf('*/', i + 2) + 1; if (i <= 0) break; continue; }
      if (c === '/' && n === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
      if (c === '"' || c === "'" || c === '`') { const e = src.indexOf(c, i + 1); if (e < 0) break; i = e; continue; }
      if (c === '{') depth++; else if (c === '}' && --depth === 0) return src.slice(start, i + 1);
    }
    throw new Error('engine/engine3d.js\'s ' + name + ' could not be read to its closing brace');
  }
  function number(src, name) {
    const m = src.match(new RegExp('[,\\s]' + name + '=([0-9.]+)[,;]'));
    if (!m || !isFinite(+m[1])) throw new Error('engine/engine3d.js has no number for ' + name);
    return +m[1];
  }
  /* the person's measures, at the build a new character starts with (every measure 1) */
  function personOf(src) {
    const SK = new Function('return (' + literal(src, 'SKELETONS') + ');')();
    const P = SK && SK.person;
    if (!P || !P.joints || !P.limb || !(P.head > 0)) throw new Error('the engine\'s skeleton has no person with joints, limbs and a head');
    const J = {};
    const at = n => { if (J[n]) return J[n]; const j = P.joints[n]; if (!j) throw new Error('the person\'s skeleton has no joint ' + n);
      const b = j[0] ? at(j[0]) : [0, 0, 0]; return (J[n] = [b[0] + j[1], b[1] + j[2], b[2] + j[3]]); };
    Object.keys(P.joints).forEach(at);
    return { J, limb: P.limb, head: P.head * number(src, 'ROUNDSIZE'), neck: number(src, 'ROUNDNECK') };
  }
  /* the stand-in, facing +z with his left at +x as the body does: trousers, shoes, a shirt, sleeves, hands, a neck and a
     round head with a cap of hair and two eyes, each part on the joints it spans */
  function standIn(M) {
    const g = new THREE.Group(), J = M.J, L = M.limb;
    const mat = c => new THREE.MeshLambertMaterial({ color: c });
    const SKIN = 0xd9a77e, SHIRT = 0x3f6fb0, TROUSERS = 0x2d3440, SHOE = 0x2a1e18, HAIR = 0x22191a;
    const span = (a, b, r, c) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 4, 12), mat(c));
      m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(m); return m; };
    ['l', 'r'].forEach(s => {
      span(J['upleg_' + s], J['knee_' + s], L.leg, TROUSERS); span(J['knee_' + s], J['ankle_' + s], L.shin, TROUSERS);
      const a = J['ankle_' + s], tz = J['toe_' + s][2] - a[2], sole = new THREE.Mesh(new THREE.BoxGeometry(2.3 * L.shin, a[1] + 0.012, 2.15 * tz), mat(SHOE));
      sole.position.set(a[0], (a[1] + 0.012) / 2, a[2] + 0.375 * tz); g.add(sole);
      span(J['shoulder_' + s], J['elbow_' + s], L.arm, SHIRT); span(J['elbow_' + s], J['wrist_' + s], L.forearm, SHIRT);
      const h = new THREE.Mesh(new THREE.SphereGeometry(L.hand, 10, 8), mat(SKIN)); h.position.set(J['wrist_' + s][0], J['wrist_' + s][1] - L.hand * 0.5, J['wrist_' + s][2]); g.add(h); });
    const hx = Math.abs(J.upleg_l[0]) + L.leg, tw = Math.abs(J.shoulder_l[0]), hips = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat(TROUSERS));
    hips.scale.set(hx, 0.07, tw * 0.77); hips.position.set(0, J.hips[1] + 0.01, 0); g.add(hips);
    const lo = J.hips[1] - 0.09, hi = J.neck[1] + 0.04, torso = new THREE.Mesh(new THREE.CapsuleGeometry(1, 3, 6, 20), mat(SHIRT));
    torso.scale.set(tw, (hi - lo) / 5, tw * 0.85); torso.position.set(0, (lo + hi) / 2, 0); g.add(torso);
    const r = M.head, hy = J.head[1] + M.neck * r;
    span([0, J.neck[1], 0], [0, hy, 0], 0.045, SKIN);
    const head = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(SKIN)); head.position.set(0, hy + 0.7 * r, 0); g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(HAIR));
    hair.position.copy(head.position); hair.rotation.x = -0.35; g.add(hair);
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(r * 0.11, 8, 6), mat(0x1e1a22)); e.position.set(s * r * 0.36, hy + 0.7 * r + r * 0.05, r * 0.94); g.add(e); });
    return g;
  }

  /* ---- the camera ---- */
  let turn = 0, target = new THREE.Vector3(), pts = [], az = 0, tilt = 0.2, fovV = 24, gameCam = false;
  function frame() {
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight;
    renderer.setSize(W, H, false); cam.aspect = W / H;
    const a = az + turn;
    if (gameCam) {   /* the game's own camera: as far back and as high, at its own angle of view, round the bike */
      cam.fov = G.LOOK.fov; cam.position.set(target.x + Math.sin(a) * G.LOOK.back, target.y + G.LOOK.up, target.z + Math.cos(a) * G.LOOK.back);
      cam.lookAt(target); cam.updateProjectionMatrix(); return; }
    cam.fov = fovV;
    /* far enough back that everything shown is in the frame, under the bar at the top: fitted by projecting it */
    let dist = 4;
    for (let k = 0; k < 6; k++) {
      cam.position.set(target.x + Math.sin(a) * Math.cos(tilt) * dist, target.y + Math.sin(tilt) * dist, target.z + Math.cos(a) * Math.cos(tilt) * dist);
      cam.lookAt(target); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      let m = 0; pts.forEach(p => { const v = p.clone().project(cam); m = Math.max(m, Math.abs(v.x) / 0.86, (v.y > 0 ? v.y / 0.7 : -v.y / 0.86)); });
      if (!(m > 0)) break; dist *= m;
    }
  }
  function draw() {
    frame(); renderer.render(scene, cam);
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight, v = new THREE.Vector3();
    labels.forEach(l => { v.copy(l.at).project(cam); const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      l.el.style.display = vis ? '' : 'none'; l.el.style.left = ((v.x + 1) / 2 * W) + 'px'; l.el.style.top = ((1 - v.y) / 2 * H) + 'px'; });
  }

  /* ---- the controls ---- */
  const sel = document.getElementById('pick');
  Object.keys(VIEWS).forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = VIEWS[k]; if (k === view) o.selected = true; sel.appendChild(o); });
  sel.addEventListener('change', () => { const u = new URLSearchParams(location.search); u.set('view', sel.value); location.search = u.toString(); });
  const turnBy = d => { turn += d * Math.PI / 4; draw(); };
  document.getElementById('turnL').addEventListener('click', () => turnBy(-1));
  document.getElementById('turnR').addEventListener('click', () => turnBy(1));
  let dragX = null;
  canvas.addEventListener('pointerdown', e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (dragX === null) return; turn -= (e.clientX - dragX) * 0.008; dragX = e.clientX; draw(); });
  canvas.addEventListener('pointerup', () => { dragX = null; });
  addEventListener('resize', draw);

  (async () => {
    let src, B;
    try {
      if (typeof SHAPES !== 'object' || !SHAPES || typeof SHAPES.motorbike !== 'function') throw new Error('engine/shapes.js has no motorbike');
      WAYS = SHAPES.motorbike.colourways;
      if (!Array.isArray(WAYS) || !WAYS.length) throw new Error('engine/shapes.js names no colourways for the motorbike (SHAPES.motorbike.colourways)');
      const wq = q.get('way'); wayAt = /^[0-9]$/.test(wq || '') && +wq < WAYS.length ? +wq : 0;
      const r = await fetch('../engine/engine3d.js', { cache: 'no-store' });
      if (!r.ok) throw new Error('engine/engine3d.js could not be read (' + r.status + ')');
      src = await r.text();
      const code = G.cut(src, 'shape-builder:begin', 'shape-builder:end', 'shape builder');
      B = new Function('T3', 'tc', 't3Note', code + '\n;return {t3MeshOf:t3MeshOf};')({ tintables: [] }, h => h, (w, m) => state.notes.push(w + ': ' + String((m && m.message) || m)));
    } catch (e) { say('The engine\'s motorbike did not load: ' + e.message); state.error = e.message; state.ready = true; return; }
    let man = null;
    try { const M = personOf(src); man = standIn(M); state.person = { tall: +new THREE.Box3().setFromObject(man, true).max.y.toFixed(3), hips: +M.J.hips[1].toFixed(3), knee: +M.J.knee_l[1].toFixed(3) }; }
    catch (e) { state.notes.push('no person beside it: ' + e.message); }
    /* the floor, marked in tiles: one square is one tile, the size a world lays */
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ color: G.LOOK.ground }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const grid = new THREE.GridHelper(12, 12, 0x6f6650, 0x6f6650); grid.position.set(0.5, 0.001, 0.5); scene.add(grid);
    const bike = way => { const parts = SHAPES.motorbike(way), m = B.t3MeshOf(parts, { bike: way.name }, null); scene.add(m); return { m, parts }; };
    const box = o => new THREE.Box3().setFromObject(o), corners = b => [b.min.x, b.max.x].flatMap(x => [b.min.y, b.max.y].flatMap(y => [b.min.z, b.max.z].map(z => new THREE.Vector3(x, y, z))));   /* all eight, so the camera is fitted to the whole box and no end of the bike is cut off */
    let first;
    if (view === 'colours') {   /* one behind another, each turned to show its left, far enough apart that none overlaps the next, each named over its own bike */
      WAYS.forEach((w, i) => { const k = bike(w), x = (1 - i) * 1.3; k.m.position.set(x, 0, 0); k.m.updateMatrixWorld(); if (!i) first = k;
        pts.push(...corners(box(k.m))); label(w.name, x, 0.62, 0); });
      if (man) { man.position.set(1.3, 0, 0.64); man.rotation.y = Math.PI / 2; }
      az = Math.PI / 2; tilt = 0.5; fovV = 22;
    } else {
      first = bike(WAYS[wayAt]); pts.push(...corners(box(first.m)));
      if (view === 'game') { first.m.rotation.y = Math.PI / 2; gameCam = true; if (man) man.position.set(0.62, 0, -0.05); }   /* parked across the street, its side to the camera */
      az = view === 'side' ? Math.PI / 2 : view === 'front' ? Math.PI * 0.27 : view === 'back' ? Math.PI * 0.8 : 0;
      tilt = view === 'side' ? 0.08 : 0.3; fovV = 22;
      /* beside it, as far from the camera as it is, toward its front: so neither stands nearer and looks larger */
      if (man && !gameCam) { man.position.set(-Math.cos(az) * 0.64, 0, Math.sin(az) * 0.64); man.rotation.y = az; }
    }
    if (man) { scene.add(man); man.updateMatrixWorld(true); pts.push(...corners(box(man))); }
    const all = new THREE.Box3(); pts.forEach(p => all.expandByPoint(p)); all.getCenter(target); target.y = gameCam ? 0.2 : (all.max.y * 0.45);
    const g0 = first.m.geometry; g0.computeBoundingBox(); const bb = g0.boundingBox;   /* its own size, as built, before it is turned */
    const P = SHAPES.motorbike.points;
    state.bike = { tris: g0.attributes.position.count / 3, glass: first.m.children.length, long: +(bb.max.z - bb.min.z).toFixed(3), wide: +(bb.max.x - bb.min.x).toFixed(3), high: +bb.max.y.toFixed(3),
      seat: P.seat[1], grips: P.grip_l[1], pegs: P.peg_l[1], wheel: +(2 * (P.axle_front[1])).toFixed(3) };
    state.way = view === 'colours' ? WAYS.map(w => w.name) : WAYS[wayAt].name;
    say('The engine\'s motorbike, ' + (view === 'colours' ? 'its ' + WAYS.length + ' colourways side by side' : VIEWS[view] + ', ' + WAYS[wayAt].name) + (man ? ', beside a person (a stand-in, ' + state.person.tall + ' of a tile tall)' : ', with no person: ' + state.notes.join('; ')) +
      '. The squares are tiles. Drag or ⟲ ⟳ to turn.');
    draw(); state.ready = true;
  })();
})();
