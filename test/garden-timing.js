/* TIMING A STREET OF TREES, its page (test/garden-timing.html; what it is and how to open it is said there). One garden file is
   planted down both sides of a street by the engine's own t3PlantCopies, the game's camera (7.4 back, 6.2 up, the game's field of
   view) walks slowly along it, each frame puts the near and far leaves where the camera stands (t3Place, as a world would), and
   the time between frames is kept. After one second to settle it reports the middle frame time, the slowest one in twenty, frames
   a second, and what the last frame drew. window.timingState says when a timing is done and what it measured, for a script. */
(function () {
  'use strict';
  const G = window.GardenLib, THREE = window.THREE;
  const q = new URLSearchParams(location.search);
  const kinds = G.GARDEN.map(g => g.kind);
  const clamp = (v, lo, hi, d) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
  const SETTLE = 1000, SPACING = 3, SIDE = 2;   /* each row 2 tiles off the walk, so an upright phone sees both */
  const secs = clamp(q.get('secs'), 2, 60, 8);
  const state = window.timingState = { ready: false, running: false, done: false, results: [], notes: [] };
  const status = document.getElementById('status'), say = t => { status.textContent = t; };

  const canvas = document.getElementById('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(3, window.devicePixelRatio || 1));   /* the game's own cap (engine/engine3d.js) */
  const scene = G.scene(THREE), cam = new THREE.PerspectiveCamera(G.LOOK.fov, 1, 0.1, 400);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 1300), new THREE.MeshLambertMaterial({ color: G.LOOK.ground }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  function size() { const W = innerWidth, H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();

  /* the controls */
  const sel = document.getElementById('kind'), nIn = document.getElementById('n'), oneBtn = document.getElementById('one'), allBtn = document.getElementById('all');
  kinds.forEach(k => { const o = document.createElement('option'); o.value = o.textContent = k; sel.appendChild(o); });
  sel.value = kinds.includes(q.get('kind')) ? q.get('kind') : 'oak_tree';
  nIn.value = clamp(q.get('n'), 1, 400, 40);
  const busy = b => { state.running = b; oneBtn.disabled = allBtn.disabled = sel.disabled = nIn.disabled = b; };

  const rows = document.getElementById('rows'), cell = (tr, t, slow) => { const td = document.createElement('td'); td.textContent = t; if (slow) td.className = 'slow'; tr.appendChild(td); };
  function show(r) {
    document.getElementById('results').hidden = false;
    const tr = document.createElement('tr'); cell(tr, r.kind);
    if (r.error) { cell(tr, r.error); rows.appendChild(tr); return; }
    cell(tr, r.median.toFixed(1), r.median > 1000 / 60 + 0.5); cell(tr, r.p95.toFixed(1), r.p95 > 1000 / 30); cell(tr, r.fps.toFixed(0));
    cell(tr, r.tris.toLocaleString()); cell(tr, String(r.calls)); cell(tr, r.near + ' / ' + r.far);
    rows.appendChild(tr);
    document.getElementById('device').textContent = 'Screen ' + innerWidth + ' × ' + innerHeight + ', device pixel ratio ' + (window.devicePixelRatio || 1) +
      ' (drawn at ' + renderer.getPixelRatio() + '), ' + r.n + ' copies each, ' + secs + ' s each. ms mid: the middle frame time; ms 5%: the slowest frame in twenty; ' +
      'calls: draw calls; near/far: copies with near and far leaves in the last frame. Orange: slower than 60 frames a second in the middle, or than 30 in the slowest one frame in twenty.';
  }

  const frameWait = () => new Promise(res => requestAnimationFrame(res));
  let X = null, street = null;
  function clear() {
    if (!street) return; scene.remove(street);
    street.traverse(o => { if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); [].concat(o.material).forEach(m => m.dispose()); } });
    street = null;
  }
  /* one street of one file: plant it, walk it, measure it, take it away */
  async function time(kind, n) {
    let a; try { a = await G.loadPlant('../', kind); } catch (e) { return { kind, error: e.message }; }
    const half = Math.ceil(n / 2), L = half * SPACING, spots = [];
    for (let i = 0; i < n; i++) spots.push({ x: i % 2 ? SIDE : -SIDE, z: -L / 2 + Math.floor(i / 2) * SPACING + (i % 2 ? SPACING / 2 : 0), ry: (i * 2.399) % (2 * Math.PI) });
    clear();   /* the last street stands until the next one is planted, so the page shows what was timed */
    const before = X.notes.length, g = X.t3PlantCopies(a, spots, { plant: kind }, null);
    if (!g) return { kind, error: 'not built: ' + (X.notes.slice(before).join('; ') || 'no reason given') };
    scene.add(g); street = g;
    const walk = SETTLE + secs * 1000, dts = []; let t0 = null, last = null, placed = { near: 0, far: 0 };
    for (;;) {
      const now = await frameWait(); if (t0 === null) t0 = now;
      const f = Math.min(1, (now - t0) / walk), wz = L / 2 - f * L;     /* the walker goes from one end of the street to the other */
      cam.position.set(0, G.LOOK.up, wz + G.LOOK.back); cam.lookAt(0, 0, wz);
      placed = g.t3Place(cam.position.x, cam.position.y, cam.position.z);
      renderer.render(scene, cam);
      if (last !== null && now - t0 > SETTLE) dts.push(now - last);
      last = now; if (f >= 1) break;
    }
    const info = renderer.info.render, tris = info.triangles, calls = info.calls;
    cam.position.set(0, G.LOOK.up, G.LOOK.back); cam.lookAt(0, 0, 0); g.t3Place(0, G.LOOK.up, G.LOOK.back); renderer.render(scene, cam);   /* then stand in the middle of the street, so the page shows what was timed */
    const s = dts.slice().sort((p, r) => p - r), at = p => s[Math.min(s.length - 1, Math.floor(p * s.length))] || 0;
    const ms = dts.reduce((p, r) => p + r, 0);
    return { kind, n, frames: dts.length, median: at(0.5), p95: at(0.95), fps: ms ? dts.length * 1000 / ms : 0, tris, calls, near: placed.near, far: placed.far };
  }
  async function run(list) {
    busy(true); state.done = false;
    const n = clamp(nIn.value, 1, 400, 40);
    for (let i = 0; i < list.length; i++) {
      say('Timing ' + list[i] + (list.length > 1 ? ' (' + (i + 1) + ' of ' + list.length + ')' : '') + ': ' + n + ' copies, ' + secs + ' s. Keep this page in front.');
      const r = await time(list[i], n); state.results.push(r); show(r);
    }
    state.notes = X.notes.slice();
    say('Done: ' + list.length + (list.length > 1 ? ' files' : ' file') + ' timed. The table is below; a screenshot of it is enough to send.');
    busy(false); state.done = true;
  }
  oneBtn.addEventListener('click', () => run([sel.value]));
  allBtn.addEventListener('click', () => run(kinds));

  (async () => {
    busy(true);
    try { X = await G.loadEngine('../'); } catch (e) { say('The engine\'s plant builder did not load: ' + e.message); state.error = e.message; state.ready = true; return; }
    busy(false); state.ready = true;
    say('Ready. Pick a tree and press "Time this tree", or "Time every tree" (about ' + Math.ceil(kinds.length * (secs + 1.5) / 60) + ' minutes).');
    if (q.get('go') === 'all') run(kinds); else if (q.get('go') === '1') run([sel.value]);
  })();
})();
