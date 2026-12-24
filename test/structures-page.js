/* THE WALKWAY'S STRUCTURES, the test page's script (test/structures.html; what it is and how to open it is said there).
   Every SHAPES function that says its `span` is a structure; each is baked by the engine's own shape builder, cut out of
   engine/engine3d.js between its sentinel comments as the garden page cuts it (test/garden-lib.js), lit as the game lights
   its world, and stood with a person beside it. A structure that stands across a walkway gets a one-storey block of shops on
   each side of its span; one that stands against a front gets one behind it. window.structState says when the page is ready
   and what it built, for a script that takes its pictures. */
(function () {
  'use strict';
  const G = window.GardenLib, THREE = window.THREE;
  const q = new URLSearchParams(location.search);
  const NAME = 'Los Jacarandas';          /* an invented name, as a world writes its own on a sign */
  const BLOCK = { h: 6.75 / 1.8, wall: '#E3D3B8', cap: '#C9B79A' };   /* a one-storey row of shops, 6.75 m */
  const PERSON = 1.0;                      /* a person, about 1.0 tall: 1.8 m where a tile is 1.8 m */
  const GAP = 3.2;                         /* between two structures side by side */
  const lib = typeof SHAPES === 'object' && SHAPES ? SHAPES : {};
  const all = Object.keys(lib).filter(k => typeof lib[k] === 'function' && lib[k].span !== undefined);
  const want = all.includes(q.get('piece')) ? q.get('piece') : null;
  const view = ['game', 'eye'].includes(q.get('view')) ? q.get('view') : 'look';
  const shown = want ? [want] : view === 'look' ? all : all.slice(0, 1);
  const street = q.get('street') !== '0';
  /* ?depth= a structure's depth, for one that takes it as a setting (the arcade, the canopy): only a plain decimal is passed on, and the
     structure itself refuses what it does not take and builds as by default */
  const DEPTH = /^\d{1,2}(\.\d{1,4})?$/.test(q.get('depth') || '') ? Number(q.get('depth')) : undefined;
  const plant = q.get('plant');            /* a plant for a structure that takes one, by name; the structure itself checks the name */
  const opts = Object.assign({ name: NAME }, DEPTH === undefined ? {} : { depth: DEPTH }, plant === null ? {} : { plant });
  const spanOf = k => typeof lib[k].spanOf === 'function' ? lib[k].spanOf(opts) : lib[k].span;
  let turn = Math.max(0, Math.min(4, parseFloat(q.get('turn') || '0') || 0)) * Math.PI / 2;   /* in quarter turns: 0.5 is an eighth */
  const state = window.structState = { ready: false, built: [], names: all.slice(), view, notes: [] };
  const status = document.getElementById('status'), say = t => { status.textContent = t; };
  if (q.get('bare') === '1') document.body.classList.add('bare');

  const canvas = document.getElementById('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(3, window.devicePixelRatio || 1));   /* the game's own cap (engine/engine3d.js) */
  const scene = G.scene(THREE), cam = new THREE.PerspectiveCamera(G.LOOK.fov, 1, 0.1, 400);
  const labels = [];
  const label = (text, x, y, z, cls) => { const el = document.createElement('div'); el.className = 'lab' + (cls ? ' ' + cls : ''); el.textContent = text;
    document.getElementById('labels').appendChild(el); labels.push({ el, at: new THREE.Vector3(x, y, z) }); };

  /* where each stands: side by side along x, its own span apart, the row centred */
  const widths = shown.map(k => spanOf(k)[0] + (street && lib[k].at === 'walkway' ? 2 * 1.4 : 0));
  const total = widths.reduce((a, b) => a + b, 0) + GAP * Math.max(0, shown.length - 1);
  const xs = []; { let u = -total / 2; widths.forEach(w => { xs.push(u + w / 2); u += w + GAP; }); }
  const deep = Math.max(...shown.map(k => spanOf(k)[1]), 1);
  let tallest = BLOCK.h;

  /* the game's camera, as engine/engine3d.js sets it: T3CAMD back and T3CAMH up from what you steer, looking at a point 0.4 up
     over it, its vertical angle widened below the game's own 10:8 to hold the same width (T3FOV, capped at 78) */
  const gameFov = asp => asp < 1.25 ? Math.min(78, 2 * Math.atan(Math.tan(G.LOOK.fov * Math.PI / 360) * 1.25 / asp) * 180 / Math.PI) : G.LOOK.fov;
  const hero = () => { const k = shown[0], d = spanOf(k)[1]; return { x: xs[0] + 0.7, z: d / 2 + 2.2 }; };
  function frame() {
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight, asp = W / H;
    renderer.setSize(W, H, false); cam.aspect = asp;
    if (view === 'game') { const h = hero(); cam.fov = gameFov(asp);
      cam.position.set(h.x + Math.sin(turn) * 7.4, 6.2, h.z + Math.cos(turn) * 7.4); cam.lookAt(h.x, 0.4, h.z); }
    else if (view === 'eye') { const k = shown[0], d = spanOf(k)[1]; cam.fov = gameFov(asp);
      const back = d / 2 + 6.5, at = new THREE.Vector3(xs[0], Math.min(tallest, 6) * 0.42, 0);
      cam.position.set(xs[0] + Math.sin(turn) * back + 0.9, 1.6 / 1.8, Math.cos(turn) * back); cam.lookAt(at); }
    else { cam.fov = G.LOOK.fov;
      const tilt = Math.atan2(G.LOOK.up, G.LOOK.back), vf = cam.fov * Math.PI / 360, hf = Math.atan(Math.tan(vf) * asp);
      const sw = total + 1, sd = deep + 2, across = Math.abs(Math.cos(turn)) * sw + Math.abs(Math.sin(turn)) * sd, dp = Math.abs(Math.sin(turn)) * sw + Math.abs(Math.cos(turn)) * sd;
      const dist = 1.08 * Math.max((across / 2) / Math.tan(hf), (dp * Math.sin(tilt) + tallest * Math.cos(tilt)) / 2 / Math.tan(vf) + dp / 2);
      const c = new THREE.Vector3(0, tallest * 0.42, 0);
      cam.position.set(c.x + Math.sin(turn) * Math.cos(tilt) * dist, c.y + Math.sin(tilt) * dist, c.z + Math.cos(turn) * Math.cos(tilt) * dist); cam.lookAt(c); }
    cam.updateProjectionMatrix();
  }
  function draw() {
    frame(); renderer.render(scene, cam);
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight, v = new THREE.Vector3();
    labels.forEach(l => { v.copy(l.at).project(cam); const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      l.el.style.display = vis ? '' : 'none'; l.el.style.left = ((v.x + 1) / 2 * W) + 'px'; l.el.style.top = ((1 - v.y) / 2 * H) + 'px'; });
  }

  /* the controls */
  const sel = document.getElementById('piece');
  ['all'].concat(all).forEach(t => { const o = document.createElement('option'); o.value = t; o.textContent = t === 'all' ? 'every structure' : t; if (t === (want || 'all')) o.selected = true; sel.appendChild(o); });
  const vsel = document.getElementById('view-pick'); vsel.value = view;
  const go = (k, v) => { const u = new URLSearchParams(location.search); if (v === null) u.delete(k); else u.set(k, v); location.search = u.toString(); };
  sel.addEventListener('change', () => go('piece', sel.value === 'all' ? null : sel.value));
  vsel.addEventListener('change', () => go('view', vsel.value === 'look' ? null : vsel.value));
  const turnBy = d => { turn += d * Math.PI / 2; draw(); };
  document.getElementById('turnL').addEventListener('click', () => turnBy(-1));
  document.getElementById('turnR').addEventListener('click', () => turnBy(1));
  let dragX = null;
  canvas.addEventListener('pointerdown', e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (dragX === null) return; turn += (e.clientX - dragX) * 0.008; dragX = e.clientX; draw(); });
  canvas.addEventListener('pointerup', () => { dragX = null; });
  addEventListener('resize', draw);

  /* the shape builder, cut from the engine's own text and handed only what it may read */
  async function loadBuilder() {
    const r = await fetch('../engine/engine3d.js', { cache: 'no-store' });
    if (!r.ok) throw new Error('engine/engine3d.js could not be read (' + r.status + ')');
    const code = G.cut(await r.text(), 'shape-builder:begin', 'shape-builder:end', 'shape builder');
    const T3 = { tintables: [] }, notes = [];
    const S = new Function('T3', 'tc', 't3Note', code + '\n;return {t3MeshOf:t3MeshOf};')(T3, h => h, (w, m) => notes.push(w + ': ' + String((m && m.message) || m)));
    return Object.assign(S, { notes });
  }
  /* a name written on its slot: a plane of letters laid on the slot's face, cream on the board's own dark */
  function nameOn(p, root) {
    const W = 1024, H = Math.max(64, Math.round(W * p.h / p.w)), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.fillStyle = p.c; g.fillRect(0, 0, W, H);
    g.fillStyle = '#F2E4C4'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = Math.round(H * 0.62); g.font = '600 ' + fs + 'px Georgia, "Times New Roman", serif';
    while (g.measureText(p.text).width > W * 0.92 && fs > 10) { fs -= 2; g.font = '600 ' + fs + 'px Georgia, "Times New Roman", serif'; }
    g.fillText(p.text, W / 2, H * 0.54);
    const tx = new THREE.CanvasTexture(c); tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), new THREE.MeshLambertMaterial({ map: tx }));
    const e = new THREE.Euler(p.rx || 0, p.ry || 0, p.rz || 0, 'YXZ'), n = new THREE.Vector3(0, 0, 1).applyEuler(e);
    m.rotation.copy(e); m.position.set(p.x, p.y, p.z).addScaledVector(n, (p.d || 0) / 2 + 0.002); root.add(m);
  }
  /* a person for scale, 1.0 tall, standing at (x, z) facing +z: legs, a body, arms and a head */
  const personParts = () => [
    { s: 'cyl', x: -0.07, y: 0.24, z: 0, r: 0.055, h: 0.48, c: '#2E3B55' }, { s: 'cyl', x: 0.07, y: 0.24, z: 0, r: 0.055, h: 0.48, c: '#2E3B55' },
    { s: 'cyl', x: 0, y: 0.66, z: 0, rt: 0.15, rb: 0.13, h: 0.38, c: '#B5453A' },
    { s: 'cyl', x: -0.19, y: 0.62, z: 0, r: 0.04, h: 0.36, rz: 0.12, c: '#B5453A' }, { s: 'cyl', x: 0.19, y: 0.62, z: 0, r: 0.04, h: 0.36, rz: -0.12, c: '#B5453A' },
    { s: 'sph', x: 0, y: 0.9, z: 0, r: 0.1, sy: 1.1, c: '#C08D6B' }];

  (async () => {
    let S;
    try { S = await loadBuilder(); } catch (e) { say('The engine\'s shape builder did not load: ' + e.message); state.error = e.message; state.ready = true; return; }
    /* the engine's theme palette (engine/engine.js `const C`), which a plant the library grows in a pot is painted from in the game;
       this page loads no engine.js, so it is read from the engine's text, as the builder is */
    if (plant !== null && typeof window.C === 'undefined') try {
      const m = (await (await fetch('../engine/engine.js', { cache: 'no-store' })).text()).match(/\nconst C=(\{[\s\S]*?\});/);
      if (m) window.C = new Function('return (' + m[1] + ');')(); } catch (e) { state.notes.push('the engine\'s palette: ' + e.message); }
    if (!all.length) { say('The shape library has no structure (no SHAPES function says its span).'); state.ready = true; return; }
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(total + 60, deep + 60), new THREE.MeshLambertMaterial({ color: G.LOOK.ground }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const box = (w, h, d, x, y, z, c) => { const m = S.t3MeshOf([{ s: 'box', x, y, z, w, h, d, c }], {}, null); scene.add(m); return m; };
    shown.forEach((k, i) => {
      const fn = lib[k], [w, d] = spanOf(k), x0 = xs[i], root = new THREE.Group(); root.position.x = x0; scene.add(root);
      let ps; try { ps = fn(opts); } catch (e) { state.notes.push(k + ': ' + e.message); return; }
      if (plant !== null && typeof fn.choose === 'function') { const c = fn.choose(plant); if (c && c.why) state.turnedDown = c.why; }
      const m = S.t3MeshOf(ps, { structure: k }, null); root.add(m); tallest = Math.max(tallest, m.t3Top || 0);
      ps.filter(p => p.slot === 'name' && p.text).forEach(p => nameOn(p, root));
      if (street && fn.at === 'walkway') {   /* the paving of the walkway, and a block of shops on each side of it */
        const pv = new THREE.Mesh(new THREE.PlaneGeometry(w, deep + 30), new THREE.MeshLambertMaterial({ color: 0xB9AE99 }));
        pv.rotation.x = -Math.PI / 2; pv.position.set(x0, 0.003, 0); scene.add(pv);
        [-1, 1].forEach(s => { const bx = x0 + s * (w / 2 + 1.4 / 2);
          box(1.4, BLOCK.h, d + 8, bx, BLOCK.h / 2, -4, BLOCK.wall); box(1.5, 0.12, d + 8.1, bx, BLOCK.h + 0.06, -4, BLOCK.cap); }); }
      if (street && fn.at === 'front') {     /* the shop front behind it */
        box(w + 2.4, BLOCK.h, 1.2, x0, BLOCK.h / 2, -d / 2 - 0.6, BLOCK.wall); box(w + 2.5, 0.12, 1.3, x0, BLOCK.h + 0.06, -d / 2 - 0.6, BLOCK.cap); }
      const man = S.t3MeshOf(personParts(), { person: 1 }, null);
      if (view === 'game' && i === 0) { const h = hero(); man.position.set(h.x - x0, 0, h.z); }
      else if (view === 'eye') man.position.set(Math.min(w / 2 + 0.15, 1.5), 0, d / 2 + 0.6);   /* in the eye's frame, a little in front */
      else man.position.set(w / 2 - 0.15, 0, d / 2 + 0.5);
      root.add(man);
      label(k, x0, 0.05, d / 2 + 1.5, 'row'); label('a person, 1.8 m', x0 + man.position.x, PERSON + 0.15, man.position.z);
      state.built.push({ name: k, parts: ps.length, top: m.t3Top, span: [w, d], at: fn.at });
    });
    if (street && shown.some(k => lib[k].at === 'walkway')) label('shops, 6.75 m', xs[0] - spanOf(shown[0])[0] / 2 - 0.3, BLOCK.h + 0.3, 1.2);
    state.notes.push(...S.notes);
    say(state.built.map(b => b.name + ' (' + b.parts + ' parts, ' + (b.top * 1.8).toFixed(1) + ' m tall)').join(' · ') + '. ' + (state.turnedDown ? state.turnedDown + ' ' : '') + 'Drag or ⟲ ⟳ to turn.');
    draw(); state.ready = true;
  })();
})();
