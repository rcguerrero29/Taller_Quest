/* pose-sheet.js : one picture of the animals in a pose, each from four sides, optionally with their joints drawn over them.
   Run from the repository's root:  node .claude/skills/anatomy/pose-sheet.js <out.png>
   env KINDS  beagle,lab,chi,aussie,gato (default: every dog)      POSE  stand | walk | sit | lay | curl | curl2 | howl | sniff | dig | jump
       BONES  an opacity for the body, 0.1 to 0.5: the joints are drawn over a faint body      CELL  a cell's size in pixels (default 300)
       BAND   1 to dress each dog in a bandana      REAR   1 for the rear quarter in place of the view from above      FACE   -1 for the card facing left                           PHASE the moment of a stride, in radians, for POSE=walk
   It reads the game as a file and reaches no network. Needs playwright, as the checks do. See SKILL.md beside it. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => { const out = process.argv[2]; if (!out) { console.error('usage: node pose-sheet.js <out.png>'); process.exit(2); }
  const br = await chromium.launch(), p = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  p.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await p.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
  await p.goto('file://' + path.resolve('index.html')); await p.waitForFunction(() => typeof dogMake === 'function' && typeof THREE !== 'undefined', null, { timeout: 20000 });
  const res = await p.evaluate(([KINDS, POSE, BONES, CELL, FACE, PHASE, BAND, REAR]) => { const V = THREE.Vector3, cell = +CELL || 300, g = 6, T0 = 5e6, D0 = 7e6, ps = POSE || 'stand';
    const kinds = KINDS ? KINDS.split(',') : [...DOGK], cat = k => typeof CATK !== 'undefined' && CATK.has(k), fade = Math.max(0, Math.min(1, +BONES || 0));
    const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(cell, cell, false); R.setClearColor(0xe6dcc6, 1);
    const o = document.createElement('canvas'); o.width = 4 * (cell + g) + g; o.height = kinds.length * (cell + g) + g; const g2 = o.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, o.width, o.height);
    const GROUP = [[/^(hind|knee|hock|hpaw)_/, 0xc0392b], [/^(fore|elbow|wrist|fpaw)_/, 0x1e8449], [/^tail/, 0xd68910], [/^(neck|head|jaw|mouth)$/, 0x2e86c1]], hue = n => (GROUP.find(([re]) => re.test(n)) || [0, 0x1b2a49])[1];
    kinds.forEach((k, row) => { const B = dogMake(dogSkeleton(k), cat(k) ? catLookOf({ kind: k, coat: 'grey' }) : Object.assign({}, dogLookOf({ kind: k }), BAND === '1' ? { band: '#C0392B' } : {})), S = B.userData.skel, J = B.userData.joints, down = ps === 'lay' || /^curl/.test(ps);
      const rec = { kind: k, x: 0, y: 0, face: +FACE === -1 ? -1 : 1, dx: ps === 'walk' ? 1 : 0, dy: 0, sit: ps === 'sit', layT: down ? T0 + 6e4 : 0, curlT: /^curl/.test(ps) ? T0 + 6e4 : 0, curlV: ps === 'curl2' ? 1 : 0, catCurlT: cat(k) && /^curl/.test(ps) ? T0 + 6e4 : 0,
        howlT: ps === 'howl' ? T0 + 6e4 : 0, sniffT: ps === 'sniff' ? T0 + 6e4 : 0, happyT: 0, loveT: 0, digT: ps === 'dig' ? T0 + 6e4 : 0, backT: 0, greetT: 0, groomT: 0, metT: 1, moving: ps === 'walk' };
      const P = dogPose(rec, T0, D0); if (ps === 'jump') P.lift = typeof DOGHOP === 'number' ? DOGHOP : 14;   /* over the bar: lifted, his legs tucked */
      t3DogPose(B, P, ps === 'walk' ? +PHASE || 0 : 0, ps === 'walk', () => 0); B.rotation.y = 0; B.updateWorldMatrix(true, true);
      if (fade) { B.traverse(q => { if (q.isMesh && q.material) { q.material = q.material.clone(); q.material.transparent = true; q.material.opacity = fade; q.material.depthWrite = false; } });
        const inv = new THREE.Matrix4().copy(B.matrixWorld).invert(), at = n => J[n].getWorldPosition(new V()).applyMatrix4(inv), rr = S.limb.barrel * 0.07;
        Object.keys(S.joints).forEach(n => { const par = S.joints[n][0], a = at(n), m = new THREE.MeshBasicMaterial({ color: hue(n), depthTest: false, transparent: true });
          const dot = new THREE.Mesh(new THREE.SphereGeometry(rr * 1.6, 8, 6), m); dot.position.copy(a); dot.renderOrder = 9; B.add(dot); if (!par) return;
          const b = at(par), d = a.clone().sub(b), L = d.length(); if (L < 1e-6) return; const bone = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, L, 6), m);
          bone.position.copy(a).add(b).multiplyScalar(0.5); bone.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize()); bone.renderOrder = 9; B.add(bone); }); }
      const box = new THREE.Box3().setFromObject(B), c0 = box.getCenter(new V()), sz = box.getSize(new V()), far = Math.max(sz.x, sz.y, sz.z) * 3.2;
      [[-1, 0.7, 0.05], [-1, 0.1, 0.05], [-0.6, 0.45, 0.8], REAR === '1' ? [-0.7, 0.4, -0.75] : [0.0001, 1, 0]].forEach(([x, y, z], i) => { const c = new THREE.PerspectiveCamera(24, 1, 0.01, 20); c.position.copy(c0).add(new V(x, y, z).normalize().multiplyScalar(far)); if (i === 3 && REAR !== '1') c.up.set(0, 0, 1); c.lookAt(c0);
        const sc = new THREE.Scene(); sc.add(new THREE.AmbientLight(0xffffff, 0.66)); const L = new THREE.DirectionalLight(0xffffff, 0.42); L.position.set(-1, 3, 2); sc.add(L); sc.add(B);
        R.render(sc, c); sc.remove(B); g2.drawImage(R.domElement, 0, 0, cell, cell, g + i * (cell + g), g + row * (cell + g), cell, cell); }); });
    return o.toDataURL('image/png'); }, ['KINDS', 'POSE', 'BONES', 'CELL', 'FACE', 'PHASE', 'BAND', 'REAR'].map(n => process.env[n] || ''));
  fs.writeFileSync(out, Buffer.from(res.split(',')[1], 'base64')); await br.close(); })();
