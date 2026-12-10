/* THE TEST GARDEN, its page (test/garden.html; what it is and how to open it is said there). The trees stand in rows, one
   tree to a row and its seasons across it (spring, summer, autumn, winter), each built by the engine's own plant builder from
   its file in test/garden/. A season a tree has no file for is an empty place, named. An evergreen (its place is "every",
   test/garden-lib.js) has one look all year, so its row holds its files instead, each named. The camera takes in the
   tallest tree shown. window.gardenState says when the page is ready and what it built, for a script that takes its pictures. */
(function () {
  'use strict';
  const G = window.GardenLib, THREE = window.THREE;
  const q = new URLSearchParams(location.search);
  const ROWGAP = 4.2, COLGAP = 3.6;
  const want = G.TREES.includes(q.get('tree')) ? q.get('tree') : 'all';
  let far = q.get('far') === '1', turn = Math.max(0, Math.min(3, parseInt(q.get('turn') || '0', 10) || 0)) * Math.PI / 2;
  const state = window.gardenState = { ready: false, built: 0, asked: 0, refused: [], notes: [] };
  const status = document.getElementById('status'), say = t => { status.textContent = t; };

  const canvas = document.getElementById('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(3, window.devicePixelRatio || 1));   /* the game's own cap (engine/engine3d.js) */
  const scene = G.scene(THREE), cam = new THREE.PerspectiveCamera(G.LOOK.fov, 1, 0.1, 400);
  const groundMat = new THREE.MeshLambertMaterial({ color: G.LOOK.ground });

  /* where each tree stands: its row by tree, its column by season, the rows shown centred on the middle of what is shown */
  const shown = want === 'all' ? G.TREES : [want];
  const square = shown.length === 1 && innerWidth < innerHeight * 0.8;   /* one tree on an upright phone: its seasons two by two, so each is larger */
  const spot = (tree, season) => { const i = G.SEASONS.indexOf(season);
    return square ? { x: (i % 2 - 0.5) * COLGAP, z: (Math.floor(i / 2) - 0.5) * ROWGAP } : { x: (i - 1.5) * COLGAP, z: (shown.indexOf(tree) - (shown.length - 1) / 2) * ROWGAP }; };
  const labels = [];
  const label = (text, x, y, z, cls) => { const el = document.createElement('div'); el.className = 'lab' + (cls ? ' ' + cls : ''); el.textContent = text;
    document.getElementById('labels').appendChild(el); labels.push({ el, at: new THREE.Vector3(x, y, z) }); };

  /* the camera: framed on what is shown, from the game's own angle (T3CAMH up for T3CAMD back), turned a quarter at a time */
  const many = shown.length > 1;   /* every tree: the seasons are named once along the front and each tree once at the left, so no names overlap */
  const span = square ? { w: 2 * COLGAP, d: 2 * ROWGAP, h: 2.8 } : { w: 4 * COLGAP + (many ? 7.2 : 0), d: shown.length * ROWGAP + (many ? 1.2 : 0), h: 2.8 };
  function frame() {
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight;
    renderer.setSize(W, H, false); cam.aspect = W / H;
    const tilt = Math.atan2(G.LOOK.up, G.LOOK.back), vf = G.LOOK.fov * Math.PI / 360, hf = Math.atan(Math.tan(vf) * cam.aspect);
    const across = Math.abs(Math.cos(turn)) * span.w + Math.abs(Math.sin(turn)) * span.d, deep = Math.abs(Math.sin(turn)) * span.w + Math.abs(Math.cos(turn)) * span.d;
    const dist = 1.12 * Math.max((across / 2) / Math.tan(hf), (deep * Math.sin(tilt) + span.h * Math.cos(tilt)) / 2 / Math.tan(vf) + deep / 2);
    const c = new THREE.Vector3(0, span.h * 0.4, 0);
    cam.position.set(c.x + Math.sin(turn) * Math.cos(tilt) * dist, c.y + Math.sin(tilt) * dist, c.z + Math.cos(turn) * Math.cos(tilt) * dist);
    cam.lookAt(c); cam.updateProjectionMatrix();
  }
  function draw() {
    frame(); renderer.render(scene, cam);
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight, v = new THREE.Vector3();
    labels.forEach(l => { v.copy(l.at).project(cam); const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      l.el.style.display = vis ? '' : 'none'; l.el.style.left = ((v.x + 1) / 2 * W) + 'px'; l.el.style.top = ((1 - v.y) / 2 * H) + 'px'; });
  }

  /* the controls */
  const sel = document.getElementById('tree');
  ['all'].concat(G.TREES).forEach(t => { const o = document.createElement('option'); o.value = t; o.textContent = t === 'all' ? 'every tree' : t; if (t === want) o.selected = true; sel.appendChild(o); });
  const go = (k, v) => { const u = new URLSearchParams(location.search); if (v === null) u.delete(k); else u.set(k, v); location.search = u.toString(); };
  sel.addEventListener('change', () => go('tree', sel.value === 'all' ? null : sel.value));
  const farBtn = document.getElementById('far'); farBtn.setAttribute('aria-pressed', String(far));
  farBtn.addEventListener('click', () => go('far', far ? null : '1'));
  const turnBy = d => { turn += d * Math.PI / 2; draw(); };
  document.getElementById('turnL').addEventListener('click', () => turnBy(-1));
  document.getElementById('turnR').addEventListener('click', () => turnBy(1));
  let dragX = null;
  canvas.addEventListener('pointerdown', e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (dragX === null) return; turn += (e.clientX - dragX) * 0.008; dragX = e.clientX; draw(); });
  canvas.addEventListener('pointerup', () => { dragX = null; });
  addEventListener('resize', draw);

  (async () => {
    let X;
    try { X = await G.loadEngine('../'); } catch (e) { say('The engine\'s plant builder did not load: ' + e.message); state.ready = true; state.error = e.message; return; }
    /* the ground reaches well past the rows, for the camera a tall tree pulls back */
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(span.w + 40, span.d + 40), groundMat); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const list = G.GARDEN.filter(g => shown.includes(g.tree));
    if (square) label(shown[0], 0, 0.05, -ROWGAP * 1.15, 'row');
    if (many) {
      shown.forEach(t => { const s = spot(t, 'spring'), ever = G.GARDEN.some(g => g.tree === t && g.season === 'every'); label(t + (ever ? ', all year' : ''), s.x - 2.6, 0.05, s.z - 0.9, 'row'); });
      G.SEASONS.forEach(season => { const s = spot(shown[shown.length - 1], season); label(season, s.x, 0.05, s.z + ROWGAP * 0.45); });
    }
    const cell = (text, s, gap, keep) => { if (!many || keep) label(text, s.x, 0.05, s.z + 0.9); else if (gap) label(gap, s.x, 0.05, s.z, 'gap'); };
    let tallest = 0;
    for (const t of shown) for (const [i, season] of G.SEASONS.entries()) {
      const ever = list.filter(x => x.tree === t && x.season === 'every');   /* an evergreen's files stand in its row in order */
      const g = ever.length ? ever[i] : list.find(x => x.tree === t && x.season === season), s = spot(t, season);
      if (!g) { if (!ever.length) cell(season + ': no file', s, 'no file'); continue; }
      state.asked++;
      let a; try { a = await G.loadPlant('../', g.kind); } catch (e) { state.refused.push(g.kind + ': ' + e.message); continue; }
      const before = X.notes.length, m = X.t3PlantMesh(a, { plant: g.kind }, null, far ? X.PLANTVIEW.far : X.PLANTVIEW.near);
      const name = ever.length ? g.kind.replace(/_/g, ' ') : season;   /* an evergreen's place is named by its file, never a season */
      if (!m) { state.refused.push(g.kind + ': ' + (X.notes.slice(before).join('; ') || 'built nothing')); cell(name + ': refused', s, ever.length ? name + ': refused' : 'refused'); continue; }
      m.position.set(s.x, 0, s.z); scene.add(m); state.built++; tallest = Math.max(tallest, m.t3Top || 0);
      /* named in the all-trees view too, so a file is not read as the season it stands under; there, short: the part after the
         row's shared start ("tall 1", "short"), since four full names do not fit four places on a phone */
      const pre = ever.length ? ever.map(x => x.kind).reduce((p, k) => { while (!k.startsWith(p)) p = p.slice(0, -1); return p; }) : '';
      cell(many && ever.length ? (g.kind.slice(pre.length).replace(/_/g, ' ') || name) : name, s, null, ever.length > 0);
    }
    span.h = Math.max(span.h, tallest);
    state.notes = X.notes.slice();
    say(state.built + ' of ' + state.asked + ' plant files built' + (far ? ', each as it is drawn far away' : '') +
      (state.refused.length ? '; refused: ' + state.refused.join(' | ') : '') + '. Drag or ⟲ ⟳ to turn.');
    draw(); state.ready = true;
  })();
})();
