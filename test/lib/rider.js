#!/usr/bin/env node
/* THE RIDER AND THE HANDS, in plain node, no browser (mq-v394). Everybody the 3D camera draws has two hands of four fingers and a
   thumb; they hold what they are given; and whoever rides a motorbike is posed from what that motorbike says about itself.
     node test/lib/rider.js [--base <ref>]     the check (origin/main when no ref is named)
     node test/lib/rider.js --tree <folder>    the same, of a copy of the repository (how a planted fault is asked)
     node test/lib/rider.js --only 1,3         some of its sentences
     node test/lib/rider.js --say              every number it measured, for a person
   The browser's own check of the riding pose is test/lib/bike-3d.js (sentences 13, 17, 20 and 25); this one is quick, so it can ask
   many more builds, and it can ask about a motorbike nobody has drawn.

   THE SENTENCES. Every one is asked of the bodies' own triangles where they stand, never of a number the engine keeps about itself.
   1. A HAND IS A HAND. For every build of BUILDS, on both arms, a person standing has one piece of skin at the wrist, in the colour of
      the look's skin; cut across, it is four fingers and a thumb apart from each other, and it is one single skin from the forearm to the
      tips: no part of it is a piece of its own pushed into another, which is what made a hard edge where the fingers leave the palm, and
      where two of its triangles meet they are lit as one surface. The thumb is in front, the fingers bend toward the leg.
   2. IT SITS ON THE ARM. The open end of the hand is inside the sleeve, the bare forearm or the jacket's cuff; it is as broad as the
      arm it belongs to and never longer than a hand of that arm; the arm's own end, its skin, its sleeve or its cuff, ends at the wrist: past ARMEND of a
      hand along it, nothing of the arm comes out through the hand by more than ARMOUT (seen where the hand hangs straight); hanging, standing or in the middle of a step, it goes no
      deeper into the leg, the hips or the shirt than the hand and the forearm at the base went, but for LEGIN.
   3. A CROWD IS CHEAP. Twelve people of twelve builds share their hands' shapes (HANDSHAPES at the most), a hand is HANDTRIS triangles at the
      most, one that lies slantwise on a bar is no more than SLANTWORK times the work of a straight one to make, a body is drawn in as many pieces as it was at the base, and the light stand-in's hands are as they are at the base.
   4. WHAT THE HANDS HOLD. The petal's root is between the thumb and a finger, skin on both sides of it. At the middle of the pull and on the way down the
      hood's cloth is in the closed hand. Seated, each hand is closed round its grip: its skin is on the grip all the way round but for
      GRIPOPEN degrees at the most, no deeper into the rubber than GRIPIN and no further off it.
   5. ROOM FOR ANOTHER MOTORBIKE. A made-up model, here alone (OTHERS), says where its seat, its grips, its pegs and the cover behind its seat are: the
      hands close round its grips, the rider's hips are over its seat and the soles are on its pegs, seated and as the movement on and off it ends and
      begins; no arm is straighter than STRAIGHT, and where one would be the rider sits only so much further forward; the leg clears its cover on the way on; and a cover nearer
      the middle of the seat moves the rider that much forward. One that brings pose settings of its own (`.pose`) is ridden by them, whichever form a setting is said in (ASKED), and a setting
      that says nothing a pose can be made from is said so and left the common one (NONSENSE); one that brings none is ridden by the common ones; and the motorbike the library has, asked before and after, is ridden the same, to the last joint.
   6. THE ELBOWS OUT. On the library's motorbike the four builds of RIDERS sit as far back, lean as far and bend their elbows as they were
      confirmed, their elbows swung out from hanging by OUTWARD degrees at least; so do the elbows of the creator's far corners, none straighter than STRAIGHT; nobody
      goes into the cover behind the seat, which the tallest and the widest sit against; and from build to build in between nothing leaps.
   7. ON AND OFF. For three heights and the widest build from the left, and the middle one from the right too, once the walk up to it is done, no frame of getting on or off moves a hand or an elbow further
      than STEP in a sixtieth of a second (or a quarter more than at the base, where that is more), nor any of them, where they stand in the world, MORE further than in the same frame at the base; and the arm on the side the rider gets on from goes no deeper through the shirt than at the base (ARMMORE).
   RED FIRST, on the engine before (a ball for a hand): 1, 20 FAIL lines; 3, 1; 4, 44; 5, 51; 6, 77. The first of each:
       FAIL: 1 · standing, the middle person's left hand is 1 outline where it is cut across the fingers, and four fingers and a thumb are 5
       FAIL: 3 · twelve people of twelve builds have 24 shapes of hand between them, each sent to the graphics card on its own, and 8 is the most: a build is the shape's scale
       FAIL: 4 · holding the petal up, its root has skin on one side of it alone (360 degrees round it have none within 0.007), and it is held between the thumb and a finger
       FAIL: 5 · the library's motorbike does not say where the cover behind its seat is (points.cover its top, points.cover_front its front edge), and a rider sits against it and swings a leg over it
       FAIL: 6 · riding, the shortest person has the hips 0.0000 behind the seat's middle, and 0.0350 was confirmed
   2 and 7 hold what was so already (no deeper, no jump), so they were green there and are red on their plants alone.
   NOT COVERED: how any of it looks. That is a picture's work, and a person's. And the leg over the cover on the way off, which 5 prints and does not hold:
   standing on the street with one foot, the shortest rider's other foot does not clear the cover of the library's own motorbike (0.07 of a square into
   it; test/lib/bike-3d.js holds that to no worse than at the base), and a model with a much higher cover needs getting-off keys of its own (`.pose.off`). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const { unlearned } = require('./unread.js');   /* what a person is made of that the base's engine never learned */
const argv = process.argv.slice(2), arg = k => { const i = argv.indexOf(k); return i < 0 ? null : argv[i + 1]; };

/* the builds: [name, measures, the rest of the look] */
const BUILDS = [['middle', {}], ['shortest', { height: 0.75 }], ['tallest', { height: 1.25 }], ['widest', { width: 1.35, limbs: 1.5 }], ['thinnest', { width: 0.6, limbs: 0.7 }],
  ['short and wide', { height: 0.75, width: 1.35, limbs: 1.5 }], ['tall and thin', { height: 1.25, width: 0.6, limbs: 0.7 }], ['tall and wide', { height: 1.25, width: 1.35, limbs: 1.5 }],
  ['wide on thin limbs', { width: 1.35, limbs: 0.7 }], ['narrow on thick limbs', { width: 0.6, limbs: 1.5 }]];
/* in squares; and how many triangles and how many shapes */
const SLANTWORK = 1.5, LEGIN = 0.006, HANDTRIS = 600, HANDSHAPES = 8, GRIPIN = 0.004, GRIPOPEN = 110;
const ARMEND = 0.35, ARMOUT = 0.1;   /* both in hands: a hand is some three of them long */
const FIST = 0.4;   /* in hands, a hand being the limbs' own measure (skel.limb.hand) */
/* what was confirmed for the four riders: how far further back they sit than the seat's own middle and their own depth put them before (squares),
   their lean and the bend of their elbows (degrees), and how near */
const RIDERS = [['shortest', { height: 0.75 }, { back: 0.035, lean: 21.7, elbow: 135 }], ['middle', {}, { back: 0.055, lean: 13, elbow: 120 }],
  ['tallest', { height: 1.25 }, { back: 0.068, lean: 11, elbow: 110 }], ['widest', { width: 1.35, limbs: 1.5 }, { back: 0.060, lean: 24, elbow: 107 }]];
const NEAR = { back: 0.003, lean: 0.15, elbow: 2 }, OUTWARD = 30, LEAP = 7, STRAIGHT = 140;
const STEP = 0.03, MORE = 0.012, ARMMORE = 0.002;   /* MORE is test/lib/bike-3d.js's own (sentence 25) */
/* the made-up models: how far each of its points stands from the library's, in squares */
const OTHERS = [['a taller bar, wider', { grip: [0.03, 0.05, -0.02] }], ['a higher seat, further back', { seat: [0, 0.03, -0.05], cover: [0, 0.03, -0.05] }],
  ['pegs further back and out', { peg: [0.02, 0.02, -0.05] }], ['all of them, and a higher cover', { seat: [0, 0.02, -0.03], grip: [0.02, 0.03, -0.02], peg: [0.01, 0.01, 0.03], cover: [0, 0.06, -0.04] }], ['a cover nearer the middle of the seat', { cover: [0, 0, 0.03] }]];

/* settings in every form one may be said in: [the settings, what they ask in words, what is measured of the middle rider, and what it is then] */
const ASKED = [[{ fore: 0.01, back: 0 }, 'everybody 0.01 ahead of the seat\'s middle', g => g.ahead, 0.01, 0.001], [{ fore: 0, tuck: 0 }, 'nobody ahead of the seat\'s middle, and no clothes drawn in', g => g.ahead, -0.055, 0.001], [{ tuck: 0.05 }, 'everybody\'s clothes drawn in by a twentieth', g => g.lean, 13, 0.15],
  [{ lean: 10 }, 'everybody leaning 10 degrees', g => g.lean, 10, 0.05], [{ lean: { most: { mid: 11, held: [9, 12] } } }, 'a middle rider leaning 11 at the most', g => g.lean, 11, 0.05], [{ straight: { mid: 110, held: [105, 115] } }, 'no elbow of a middle rider past 110', g => g.elbow, 110, 0.6],
  [{ look: { mid: 0, held: [0, 2] } }, 'a middle rider looking level', g => g.look, 0, 0.05], [{ look: 8, neck: { mid: 0.3, held: [0.2, 0.4] } }, 'everybody looking 8 degrees down', g => g.look, 8, 0.05], [{ hold: { stand: { swing: { mid: 20 } } } }, 'one setting of the way on, by build', g => g.lean, 13, 0.15]];
const NONSENSE = [[{ lean: 'low' }, 'a word'], [{ elbow: NaN }, 'no number'], [{ fore: { per: 'some' } }, 'a word deep in a row'], [{ tilt: { mid: 5, held: 7 } }, 'one end where there are two'], [{ hold: 20 }, 'a number for a whole table'], [{ elbows: 120 }, 'a name nobody reads'], [{ on: { hips: 3 } }, 'a number for a movement'], [{ on: { lean: [[0, 0], [1, 20]] } }, 'a movement that never says it comes to the seat'], ['low', 'a word for the whole table']];

/* ── THE ENGINE, LOADED ── its two drawing files whole, and the names they ask of engine/engine.js cut out of it. A name asked for that
   is not in the list is found and cut the same way, and said, so the list never has to be right for the check to run */
const NAMES = 'BIKETURN DIRS GARMENTS garmentsOf SHIRT_PATTERNS HAIRSTYLES hairStyleOf beardOf rgb2hex hex2rgb mixHex shadeHex trousersOf bodyChoicesOf BODYCHOICE bodyRows'.split(' ');
function engine(read, label) {
  const eng = read('engine/engine.js'), more = [];
  const cut = n => { const i = eng.search(new RegExp('^(function ' + n + '\\(|const (?:[^\\n;]*,)?' + n + ' *=)', 'm')); if (i < 0) return null; let k = eng.indexOf('\n', i);
    for (;;) { const t = eng.slice(i, k); try { new vm.Script(t); return t; } catch (e) { k = eng.indexOf('\n', k + 1); if (k < 0 || k > i + 40000) return null; } } };
  const src = [read('vendor/three.min.js'), read('engine/shapes.js'), read('engine/engine3d.js')];
  const load = () => { const notes = [], g = { console: { log() {}, warn(...a) { notes.push(a.join(' ')); }, error(...a) { notes.push(a.join(' ')); } }, Math, setTimeout: () => 0, performance: { now: () => 0 } };
    /* a canvas that takes every stroke and keeps none: the head's sheet is painted, and nothing here reads it */
    const sheet = { addColorStop() {}, data: new Uint8ClampedArray(2048 * 2048 * 4), width: 64 }, stroke = () => sheet, pen = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : stroke, set: (t, k, v) => { t[k] = v; return true; } });
    g.window = g; g.self = g; g.document = { createElement: () => ({ getContext: pen, style: {} }), getElementById: () => null, addEventListener() {}, querySelector: () => null };
    g.addEventListener = () => {}; g.localStorage = { getItem: () => null }; g.navigator = { userAgent: '' }; g.location = { search: '' };
    const c = vm.createContext(g); vm.runInContext(src[0], c);
    const lost = []; const own = [...new Set(more.concat(NAMES).map(n => { const t = cut(n); if (t === null) lost.push(n); return t || 'var ' + n + ';'; }))];   /* two names of one line are one line */
    if (lost.length) throw new Error(label + ': engine/engine.js no longer has ' + lost.join(', ') + ' at the start of a line, and the bodies are made from it');
    vm.runInContext('const tc=h=>h;let world="yard",px=10,py=6,fx=10,fy=6,moving=false,__R={world:"yard",x:10,y:6,turn:0},__M=null;const bikeRidden=()=>__R,bikeMount=()=>__M;\n' + own.join('\n') + '\n' + src[1] + '\n' + src[2] +
      '\n;globalThis.__get=n=>eval(n);globalThis.__ride=(r,m)=>{__R=r;__M=m;};', c, { filename: label });
    return { get: g.__get, ride: g.__ride, notes }; };
  for (let i = 0; i < 40; i++) { try { const X = load(), K = kit(X); K.body({}, { wear: ['jacket'] }); const B = K.ride({}); K.light({}); if (B) X.get('bodyPetal')(K.body({}), 900, () => {}); return K; }
    catch (e) { const m = /(\w+) is not defined/.exec(e && e.message || ''); if (!m || more.includes(m[1]) || cut(m[1]) === null) throw e; more.unshift(m[1]); } }
  throw new Error(label + ': the engine asks for more of engine/engine.js than forty names');
}

/* ── WHAT IS ASKED OF A BODY ── */
function kit(X) {
  const T = X.get('THREE'), V = (x, y, z) => new T.Vector3(x || 0, y || 0, z || 0), fn = n => { try { return X.get(n); } catch (e) { return undefined; } }, SHAPES = X.get('SHAPES');
  const LOOK = { style: 'bald', skin: '#C98B5E', hair: '#33261f', shirt: '#4F6F8F', outfit: 'casual', pattern: 'solid' };
  const choices = (b, m) => X.get('bodyChoicesOf')(Object.assign({}, b, m && m.sleeves ? { sleeves: m.sleeves } : {}));
  const pose = (B, phase, on) => { X.get('t3BodyPose')(B, phase || 0, !!on, () => 0); B.updateMatrixWorld(true); };
  /* a person on foot where the motorbike is parked, turned as at the start: [10.5, 0, 6.5], facing +z */
  const body = (b, more) => { const Ch = choices(b, more), lk = Object.assign({}, LOOK, more, { body: Ch }), B = X.get('bodyMake')(X.get('bodySkeleton')('person', Ch), lk, Ch); B.position.set(10.5, 0, 6.5); B.scale.setScalar(X.get('T3PERSON') / 0.92); pose(B); return B; };
  const light = (b, more) => { const Ch = choices(b, more), lk = Object.assign({}, LOOK, more, { body: Ch }); return X.get('lightMake')(X.get('bodySkeleton')('person', Ch), lk); };
  /* seated, in the order the frame loop does it (t3Body, engine/engine3d.js) */
  const straight = B => { const J = B.userData.joints; J.spine.rotation.x = J.chest.rotation.x = 0; J.head.rotation.set(0, 0, 0); J.neck.rotation.x = 0; };
  const seat = B => { X.ride({ world: 'yard', x: 10, y: 6, turn: 0 }, null); const s = X.get('t3BikeSeat')(B); if (!s) throw new Error('the engine seats nobody on the parked motorbike');
    B.userData.crouch = s.crouch; pose(B); X.get('t3BikeFeet')(B, s); straight(B); X.get('t3BikeHands')(B, s); B.updateMatrixWorld(true); return B; };
  const ride = (b, more) => seat(body(b, more));
  /* the movement at share u, from the square on its left (side 1) or right (-1) */
  const mount = (B, kind, u, side) => { const sq = [10 + side, 6]; X.ride(null, { kind, side, u, bike: [10, 6], face: [0, 1], from: sq, to: sq }); const m = X.get('t3BikeMount')(B); if (!m) throw new Error('the engine has no movement ' + kind + ' the motorbike');
    if (!(m.sit > 0) && fn('t3SitOff')) X.get('t3SitOff')(B); const walk = m.walk !== null; B.userData.crouch = m.crouch; pose(B, walk ? m.walk : 0, walk); X.get('t3BikeMountLegs')(B, m); straight(B); X.get('t3BikeMountArms')(B, m); B.updateMatrixWorld(true); return m; };
  const at = (B, n) => B.userData.joints[n].getWorldPosition(V());
  /* what is drawn on the joint `j` that wears `w`; its triangles where they stand (or in the frame `inv` is of) */
  const worn = (B, j, w) => B.userData.joints[j].children.filter(o => o.isMesh && o.visible && (!w || (w.test ? w.test(o.userData.wears) : o.userData.wears === w)));
  const tris = (m, inv) => { const g = m.geometry, p = g.attributes.position, I = g.index, M = inv ? inv.clone().multiply(m.matrixWorld) : m.matrixWorld, v = []; for (let i = 0; i < p.count; i++) v.push(V().fromBufferAttribute(p, i).applyMatrix4(M));
    const o = [], n = I ? I.count : p.count; for (let i = 0; i < n; i += 3) o.push([0, 1, 2].map(k => v[I ? I.getX(i + k) : i + k])); return o; };
  /* the points a triangle is asked at: `e` along each edge */
  const spread = (L, e, f) => L.forEach(([a, b, c]) => { for (let i = 0; i <= e; i++) for (let j = 0; j <= e - i; j++) { const u = i / e, w = j / e, r = 1 - u - w; f(V(a.x * r + b.x * u + c.x * w, a.y * r + b.y * u + c.y * w, a.z * r + b.z * u + c.z * w)); } });
  /* a round part as the flat faces it is drawn with, each [normal, how far out]: how deep a point is in it, 0 on it, below 0 outside */
  const faces = L => { const c = V(); L.forEach(t => t.forEach(q => c.add(q))); c.multiplyScalar(1 / (3 * L.length)); const F = [];
    L.forEach(([a, b, d]) => { const n = b.clone().sub(a).cross(d.clone().sub(a)); if (n.length() < 1e-12) return; n.normalize(); if (n.dot(c.clone().sub(a)) > 0) n.negate(); F.push([n.x, n.y, n.z, n.dot(a)]); }); return F; };
  const depth = (F, q) => { let g = -9; for (const f of F) { const s = f[0] * q.x + f[1] * q.y + f[2] * q.z - f[3]; if (s > g) g = s; } return -g; };
  /* pieces of a skin that share no corner, and the edges only one triangle has */
  const skin = L => { const id = new Map(), N = []; const k = q => { const s = [q.x, q.y, q.z].map(v => Math.round(v * 1e6)).join(); if (!id.has(s)) { id.set(s, N.length); N.push(N.length); } return id.get(s); };
    const up = i => { while (N[i] !== i) i = N[i] = N[N[i]]; return i; }, E = new Map(), P = {};
    L.forEach(t => { const q = t.map(k); if (q[0] === q[1] || q[1] === q[2] || q[2] === q[0]) return; q.forEach((v, i) => P[v] = t[i]); N[up(q[0])] = up(q[1]); N[up(q[1])] = up(q[2]); [0, 1, 2].forEach(i => { const a = q[i], b = q[(i + 1) % 3], e = Math.min(a, b) + '|' + Math.max(a, b); E.set(e, (E.get(e) || 0) + 1); }); });
    const roots = new Set(Object.keys(P).map(i => up(+i))), open = []; let over = 0; E.forEach((n, e) => { if (n === 1) e.split('|').forEach(i => open.push(P[i])); if (n > 2) over++; });
    return { pieces: roots.size, open, over }; };
  /* how many separate outlines a skin has, cut level at height y (its triangles in a frame whose y is up): each with its middle */
  const outlines = (L, y) => { const N = [], id = new Map(), P = []; const k = q => { const s = Math.round(q.x * 1e6) + ',' + Math.round(q.z * 1e6); if (!id.has(s)) { id.set(s, N.length); N.push(N.length); P.push(q); } return id.get(s); }, up = i => { while (N[i] !== i) i = N[i]; return i; };
    L.forEach(t => { const c = []; for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; if ((a.y > y) !== (b.y > y)) c.push(a.clone().lerp(b, (y - a.y) / (b.y - a.y))); } if (c.length === 2) { const [a, b] = c.map(k); N[up(a)] = up(b); } });
    const G = {}; N.forEach((_, i) => { (G[up(i)] = G[up(i)] || []).push(P[i]); }); return Object.values(G).filter(g => g.length > 2).map(g => g.reduce((s, q) => s.add(q), V()).multiplyScalar(1 / g.length)); };
  /* a hand round a rod: from the rod's middle G along `ax`, `r` thick, asked within `w` either way along it: how deep in it and how near to it the skin
     comes, and the widest gap, in degrees round the rod, with no skin within `by` of it */
  const round = (L, G, ax, r, w, by) => { const u = Math.abs(ax.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0); u.addScaledVector(ax, -u.dot(ax)).normalize(); const v = ax.clone().cross(u), A = []; let near = 9;
    spread(L, 6, q => { q.sub(G); const l = q.dot(ax); if (Math.abs(l) > w) return; const a = q.dot(u), b = q.dot(v), d = Math.hypot(a, b) - r; if (d < near) near = d; if (d < by) A.push(Math.atan2(a, b) * 180 / Math.PI); });
    A.sort((a, b) => a - b); let gap = A.length ? A[0] + 360 - A[A.length - 1] : 360; for (let i = 1; i < A.length; i++) gap = Math.max(gap, A[i] - A[i - 1]); return { near, gap }; };
  const hand = (B, s) => { const m = worn(B, 'wrist_' + s, 'skin'); return m.length ? [].concat(...m.map(q => tris(q))) : []; };
  /* how far, in hands, the arm's end (its skin, its sleeve, its cuff) stands out through the hand further along it than ARMEND, and where: out from the hand's middle line, each against the
     nearest skin that way. Asked where the hand goes on straight from the arm; `asked`: how many of the arm's points were past the wrist at all */
  const armEnd = (B, s) => { const W = B.userData.joints['wrist_' + s], inv = W.matrixWorld.clone().invert(), m = worn(B, 'wrist_' + s, 'skin')[0], L = tris(m, inv), H = B.userData.skel.limb.hand, long = m.scale.y, ray = new T.Ray(), hit = V(), r = { out: -9, along: 0, asked: 0 };
    worn(B, 'elbow_' + s).forEach(o => spread(tris(o, inv), 3, q => { if (q.y > 0) return; r.asked++; const l = -q.y / long, d = Math.hypot(q.x, q.z); if (l < ARMEND || d < 1e-6) return; let near = 9;
      for (const by of [0, 1e-4, -1e-4]) { if (near < 9) break; const y = q.y + by * H; ray.set(V(0, y, 0), V(q.x / d, 0, q.z / d));   /* a way out that slips between two triangles is asked again a hair higher and a hair lower */
        L.forEach(t => { if (Math.max(t[0].y, t[1].y, t[2].y) < y || Math.min(t[0].y, t[1].y, t[2].y) > y) return; if (ray.intersectTriangle(t[0], t[1], t[2], false, hit)) near = Math.min(near, hit.distanceTo(ray.origin)); }); }
      const out = (d - (near > 8 ? 0 : near)) / H; if (out > r.out) { r.out = out; r.along = l; } })); if (r.asked && r.out < -8) r.out = 0; return r; };
  /* the angle at an elbow, how far it is swung out from hanging about the line from shoulder to wrist (90 level outward), and the lean */
  const arm = (B, s) => { const S = at(B, 'shoulder_' + s), E = at(B, 'elbow_' + s), W = at(B, 'wrist_' + s), sd = s === 'l' ? 1 : -1, D = 180 / Math.PI, d = W.clone().sub(S).normalize(), pr = v => v.addScaledVector(d, -v.dot(d)).normalize(), x = pr(E.clone().sub(S)), dn = pr(V(0, -1, 0)), out = pr(V(sd, 0, 0));
    return { elbow: S.clone().sub(E).angleTo(W.clone().sub(E)) * D, swing: x.angleTo(dn) * D * (x.dot(out) < 0 ? -1 : 1) }; };
  const lean = B => { const u = at(B, 'neck').sub(at(B, 'spine')); return Math.atan2(u.z, u.y) * 180 / Math.PI; };
  /* the motorbike's point `n` where it stands parked, facing +z on its square */
  const point = n => { const p = SHAPES.motorbike.points[n]; return p ? V(10.5 + p[0], p[1], 6.5 + p[2]) : null; };
  const joints = B => { const J = B.userData.joints; B.updateMatrixWorld(true); return Object.keys(J).filter(n => !/^toe/.test(n)).map(n => [n, J[n].matrixWorld.elements.slice()]); };
  const sole = (B, s) => { let y = 9; B.userData.joints['ankle_' + s].traverse(q => { if (q.isMesh && q.userData.wears === 'shoe') tris(q).forEach(t => t.forEach(p => { y = Math.min(y, p.y); })); }); return y; };
  /* another motorbike in the library's place while f runs: the library's drawing with points of its own, and settings of its own when it brings any */
  const model = (off, own, f) => { const real = SHAPES.motorbike, P = {}; Object.keys(real.points).forEach(k => { const d = off[k.replace(/_([lr]|front|side)$/, '')], sd = /_r$/.test(k) ? -1 : 1; P[k] = Object.freeze(real.points[k].map((v, i) => v + (d ? d[i] * (i ? 1 : sd) : 0))); });
    const m = Object.assign(o => real(o), real, { points: Object.freeze(P) }, own); try { SHAPES.motorbike = m; } catch (e) {} if (SHAPES.motorbike !== m) throw new Error('the shape library\'s motorbike cannot be stood in for'); try { return f(m); } finally { SHAPES.motorbike = real; } };
  return { X, T, V, fn, SHAPES, LOOK, body, light, ride, seat, mount, pose, at, worn, tris, spread, faces, depth, skin, outlines, round, hand, arm, armEnd, lean, point, joints, sole, model };
}
const SIDES = [['l', 'left'], ['r', 'right']], f4 = v => (Math.abs(v) < 5e-5 ? 0 : v).toFixed(4);

/* ── THE SENTENCES ── each hands what is wrong to `bad` and what it measured to `say` */
const SENTENCES = {
  1(K, B0, bad, say) {
    for (const [name, b] of BUILDS) { const B = K.body(b); for (const [s, side] of SIDES) { const at = 'standing, the ' + name + ' person\'s ' + side + ' hand ', m = K.worn(B, 'wrist_' + s, 'skin');
      if (m.length !== 1) { bad(at + 'is ' + m.length + ' pieces of skin at the wrist, and it is one'); continue; }
      const col = m[0].userData.base && '#' + m[0].userData.base.getHexString().toUpperCase(); if (col !== K.LOOK.skin) bad(at + 'is ' + col + ', and the skin of the look is ' + K.LOOK.skin);
      const W = B.userData.joints['wrist_' + s], L = K.tris(m[0], W.matrixWorld.clone().invert()), S = K.skin(L); let lo = 0; L.forEach(t => t.forEach(q => { lo = Math.min(lo, q.y); }));
      let most = [], y0 = 0; for (let k = 1; k < 60; k++) { const y = lo * (k + 0.37) / 60.5, o = K.outlines(L, y); if (o.length > most.length) { most = o; y0 = y; } }
      if (most.length !== 5) bad(at + 'is ' + most.length + ' outline' + (most.length === 1 ? '' : 's') + ' where it is cut across the fingers, and four fingers and a thumb are 5');
      if (S.pieces !== 1) bad(at + 'is ' + S.pieces + ' skins pushed into each other, and a hard edge shows where they meet: it is one skin');
      const loose = S.open.filter(q => q.y < 0); if (loose.length || S.over) bad(at + 'is torn below the wrist: ' + loose.length / 2 + ' edges with one triangle and ' + S.over + ' with more than two');
      /* lit as one surface: corners that stand at one place face one way */
      const p = m[0].geometry.attributes.position, n = m[0].geometry.attributes.normal, by = {}; let split = 0; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(), q = K.V().fromBufferAttribute(n, i); if (by[k]) split = Math.max(split, by[k].angleTo(q) * 57.3); else by[k] = q; }
      if (split > 3) bad(at + 'has corners lit two ways, ' + split.toFixed(0) + ' degrees apart, so a line shows there');
      if (most.length === 5) { const z = most.map(q => q.z).sort((a, b) => b - a), tip = L.flat().filter(q => q.y < lo * 0.95).reduce((a, q) => a + q.x, 0) / Math.max(1, L.flat().filter(q => q.y < lo * 0.95).length), sd = s === 'l' ? 1 : -1;
        const thumb = K.outlines(L, lo * 0.45).sort((a, b) => b.z - a.z)[0]; if (!(thumb.z > 0)) bad(at + 'has its thumb behind it');
        if (!(-sd * tip > -0.2 * Math.abs(lo))) bad(at + 'has its fingers bent away from the leg'); say(name + ' ' + side + ': cut at ' + f4(y0) + ' of ' + f4(lo) + ', ' + most.length + ' outlines, tips ' + f4(-sd * tip) + ' toward the leg, ' + L.length + ' triangles'); z.length = 0; } } }
  },
  2(K, B0, bad, say) {
    for (const [name, b] of BUILDS) for (const more of [{}, { sleeves: 'short' }, { wear: ['jacket'] }]) { const how = more.wear ? 'in the jacket' : more.sleeves ? 'in short sleeves' : 'in long sleeves', B = K.body(b, more);
      for (const [s, side] of SIDES) { const at = 'the ' + name + ' person ' + how + ', ' + side + ' hand: ', L = K.hand(B, s); if (!L.length) { bad(at + 'there is none'); continue; }
        const S = K.skin(L), F = K.worn(B, 'elbow_' + s).map(q => K.faces(K.tris(q))), w = K.at(B, 'wrist_' + s); let out = -9; S.open.forEach(q => { const d = Math.max(...F.map(f => K.depth(f, q))); out = Math.max(out, -d); });
        if (S.open.length && out > 0) bad(at + 'its open end shows ' + f4(out) + ' outside the arm'); if (!S.open.length && !more.wear) say(at + 'closed, with no end to hide');
        const W = B.userData.joints['wrist_' + s], Q = K.tris(K.worn(B, 'wrist_' + s, 'skin')[0], W.matrixWorld.clone().invert()).flat(), lim = B.userData.skel.limb.hand, arm = B.userData.skel.joints['wrist_' + s], z = Math.max(...Q.map(q => Math.abs(q.z))), y = -Math.min(...Q.map(q => q.y)), fore = Math.hypot(arm[1], arm[2], arm[3]);
        if (!(z > 0.8 * lim && z < 1.75 * lim)) bad(at + 'it reaches ' + f4(z) + ' from its middle, thumb and all, on an arm whose hand is ' + f4(lim)); if (y > 1.45 * fore) bad(at + 'it is ' + f4(y) + ' long, and the forearm is ' + f4(fore));
        const e = K.armEnd(B, s); if (!e.asked) bad(at + 'nothing of the arm was found at the wrist, so where it ends was not asked'); say(at + 'the arm\'s end stands out of the hand by ' + e.out.toFixed(2) + ' hands, ' + e.along.toFixed(2) + ' along it'); if (e.out > ARMOUT) bad(at + 'the end of the arm comes out through the hand by ' + e.out.toFixed(2) + ' hands, ' + e.along.toFixed(2) + ' past the wrist, and the arm ends at the wrist (' + ARMOUT + ')'); void w; } }
    const deep = (Q, B, ph, too) => { Q.pose(B, ph || 0, ph !== null); const o = {}; for (const [s, side] of SIDES) { const L = Q.hand(B, s).concat(...(too ? Q.worn(B, 'elbow_' + s).map(q => Q.tris(q)) : [])); for (const [n, j] of [['thigh', 'upleg_' + s], ['lower leg', 'knee_' + s], ['shirt', 'spine'], ['hips', 'hips']]) { const F = Q.worn(B, j, /^(trousers|shirt)$/).map(q => Q.faces(Q.tris(q))); let d = -9; Q.spread(L, 2, q => F.forEach(f => { d = Math.max(d, Q.depth(f, q)); })); o[side + ' hand in the ' + n] = d; } } return o; };
    for (const [name, b] of BUILDS) { const B = K.body(b), A = B0.body(b); let worst = [-9, '', 0]; for (const ph of [null, 0, 1, 2, 3, 4, 5]) { const d = deep(K, B, ph), a = deep(B0, A, ph, true);
        Object.keys(d).forEach(k => { const w = k + (ph === null ? ' standing' : ' walking'); if (d[k] - Math.max(a[k], 0) > worst[0] - Math.max(worst[2], 0)) worst = [d[k], w, a[k]]; }); }
      say(name + ' on foot: ' + worst[1] + ' ' + f4(worst[0]) + ', ' + f4(worst[2]) + ' at the base'); if (worst[0] > Math.max(worst[2], 0) + LEGIN) bad('on foot, the ' + name + ' person\'s ' + worst[1] + ' goes ' + f4(worst[0]) + ' into it, and ' + f4(Math.max(worst[2], 0)) + ' at the base: ' + LEGIN + ' further is the most'); }
  },
  3(K, B0, bad, say, C) {
    const shapes = new Set(); let t = 0; const twelve = []; for (let i = 0; i < 12; i++) twelve.push({ height: 0.75 + 0.5 * i / 11, width: 0.6 + 0.75 * ((i * 5) % 12) / 11, limbs: 0.7 + 0.8 * ((i * 7) % 12) / 11 });
    twelve.forEach(b => { const B = K.body(b); SIDES.forEach(([s]) => K.worn(B, 'wrist_' + s, 'skin').forEach(m => { shapes.add(m.geometry); t = Math.max(t, (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3); })); });
    say(twelve.length + ' people of twelve builds: ' + shapes.size + ' shapes of hand, ' + t + ' triangles in one'); if (shapes.size > HANDSHAPES) bad('twelve people of twelve builds have ' + shapes.size + ' shapes of hand between them, each sent to the graphics card on its own, and ' + HANDSHAPES + ' is the most: a build is the shape\'s scale');
    if (t > HANDTRIS) bad('one hand is ' + t + ' triangles, and ' + HANDTRIS + ' is the most');
    /* a closed hand is made while the rider is getting on, eight or ten of them, so one that lies slantwise on the bar is no more work than one that does not: counted in sines, since a clock on a busy machine says nothing */
    { const make = K.X.get('handSkin'), work = slant => { const was = Math.sin; let n = 0; Math.sin = x => { n++; return was(x); }; try { make('grip', 0.36, slant); } finally { Math.sin = was; } return n; }, a = work(0), b = work(0.4); say('to make a closed hand asks ' + a + ' sines, and ' + b + ' when it lies slantwise on the bar'); if (!(a > 0)) bad('making a closed hand asked no sines, so what it costs was not measured'); if (b > SLANTWORK * a) bad('a closed hand that lies slantwise on the bar asks ' + b + ' sines to make and a straight one ' + a + ', and it is made while somebody gets on: ' + SLANTWORK + ' times is the most'); }
    const skip = C.news.filter(r => r.joints), J = [].concat(...skip.map(r => r.joints)), count = B => { let n = 0; B.traverse(o => { if (o.isMesh && !J.includes(o.parent && o.parent.name)) n++; }); return n; }, a = count(K.body({})), b = count(B0.body({})); if (a !== b) bad('a body is drawn in ' + a + ' pieces, and ' + b + ' at the base: a hand is no more than one'); if (!(a > 15)) bad('only ' + a + ' pieces of a body were counted, too few to be one');
    skip.forEach(r => say('NOT ASKED, the engine at ' + C.ref + ' not knowing ' + r.what + ': in how many pieces the ' + r.joints.join(' and the ') + ' are drawn; the other ' + a + ' pieces of a body are'));
    const lt = Q => { const o = []; SIDES.forEach(([s]) => Q.light({}).userData.joints['wrist_' + s].children.forEach(m => o.push((m.geometry.index.count / 3) + ' ' + m.scale.toArray().map(f4) + ' ' + m.position.toArray().map(f4)))); return o.join('; '); };
    say('the light stand-in\'s hands: ' + lt(K)); if (lt(K) !== lt(B0)) bad('the light stand-in\'s hands are ' + lt(K) + ', and ' + lt(B0) + ' at the base');
  },
  4(K, B0, bad, say) {
    /* the petal: skin on both sides of its root */
    { const X = K.X, B = K.body({}), end = X.get('PETALBEND') + X.get('PETALRISE') + 1500; X.get('bodyPetal')(B, end, () => K.pose(B)); B.updateMatrixWorld(true); const p = B.userData.petal, L = K.hand(B, 'r');
      if (!p) bad('holding the petal up, there is no petal'); else { const G = p.getWorldPosition(K.V()), ax = K.V(0, 0, 1).transformDirection(B.userData.joints.wrist_r.matrixWorld), q = K.round(L, G, ax, 0, 0.008, 0.007), over = K.V(0, 1, 0).transformDirection(p.matrixWorld).dot(K.V(0, 1, 0));
        say('the petal: its root ' + f4(q.near) + ' from the skin, open ' + q.gap.toFixed(0) + ' degrees round it, its tip ' + (over > 0 ? 'up' : 'down')); if (q.gap > 175) bad('holding the petal up, its root has skin on one side of it alone (' + q.gap.toFixed(0) + ' degrees round it have none within 0.007), and it is held between the thumb and a finger'); if (!(over > 0.5)) bad('holding the petal up, it does not stand up out of the hand'); } }
    /* the hood: at the middle of the pull and on its way down */
    for (const [name, b] of BUILDS.slice(0, 5)) { const X = K.X, B = K.body(b, { wear: ['jacket'] }), s = X.get('hoodArmOf')(B) === 'left' ? 'l' : 'r', P = X.get('GARMENTS').jacket.pull; const len = () => { const W = K.at(B, 'wrist_' + s); let d = 0; K.hand(B, s).forEach(t => t.forEach(q => { d = Math.max(d, q.distanceTo(W)); })); return d; }, open = len();
      for (const u of [0.5, 0.6, 0.7, 0.8]) { X.get('hoodPull')(B, P * u); B.updateMatrixWorld(true); const cloth = [].concat(...K.worn(B, B.userData.hoodPiece.joint, 'hood').map(q => K.tris(q))), L = K.hand(B, s), C = []; K.spread(cloth, 2, q => C.push(q)); let near = 9; K.spread(L, 2, q => { for (const c of C) { const d = c.distanceToSquared(q); if (d < near) near = d; } }); near = Math.sqrt(near);
        /* and how far the cloth is from the middle of what is past the hand's heel, the fist */
        const W = K.at(B, 'wrist_' + s), far = [...new Set(L.flat())].filter(q => q.distanceTo(W) > 0.55 * len()), mid = far.reduce((a, q) => a.add(q), K.V()).multiplyScalar(1 / Math.max(1, far.length)), fist = Math.min(...C.map(c => c.distanceTo(mid))) / B.userData.skel.limb.hand;
        const shut = len() / open; say(name + ' pulling the hood, ' + u + ' of the way: the cloth ' + f4(near) + ' from the hand, ' + fist.toFixed(2) + ' hands from the middle of the fist, the hand ' + shut.toFixed(2) + ' as long as open'); if (!(fist < FIST)) bad('the ' + name + ' person pulling the hood down, ' + u + ' of the way: the cloth is ' + fist.toFixed(2) + ' hands from the middle of the fist, and the hand holds it (within ' + FIST + ')');
        if (shut > 0.9) bad('the ' + name + ' person pulling the hood down, ' + u + ' of the way: the hand is open (' + shut.toFixed(2) + ' as long as at rest), and it is closed on the cloth'); } }
    for (const [name, b] of BUILDS) SENTENCES.grips(K, K.ride(b), 'the ' + name + ' rider\'s ', bad, say);
  },
  grips(K, B, at, bad, say) { const G = { l: K.point('grip_l'), r: K.point('grip_r') }, r = gripR(K);
    for (const [s, side] of SIDES) { const ax = G[s === 'l' ? 'r' : 'l'].clone().sub(G[s]).normalize(), q = K.round(K.hand(B, s), G[s], ax, r, 0.03, 0.012); say(at + side + ' hand round its grip: ' + f4(q.near) + ' from the rubber at the nearest, open ' + q.gap.toFixed(0) + ' degrees');
      if (q.gap > GRIPOPEN) bad(at + side + ' hand is not closed round its grip: ' + q.gap.toFixed(0) + ' degrees of it have no skin near, and ' + GRIPOPEN + ' is the most'); if (q.near < -GRIPIN) bad(at + side + ' hand is ' + f4(-q.near) + ' into its grip, and ' + GRIPIN + ' is the most'); if (q.near > GRIPIN) bad(at + side + ' hand is ' + f4(q.near) + ' off its grip, and it holds it (' + GRIPIN + ')'); } },
  5(K, B0, bad, say) {
    const P = K.SHAPES.motorbike.points, was = BUILDS.slice(0, 4).map(([, b]) => JSON.stringify(K.joints(K.ride(b))));
    /* what it says about itself is what is drawn: the cover's top and its front edge, off the tail's own triangles; and the grip's thickness */
    const tail = K.X.get('t3BakeParts')(K.SHAPES.motorbike({}).filter(q => q.part === 'tail'), h => h).pos; let top = -9, front = -9, broad = -9; for (let i = 0; i < tail.length; i += 3) { top = Math.max(top, tail[i + 1]); front = Math.max(front, tail[i + 2]); broad = Math.max(broad, tail[i]); }
    if (!P.cover_side) bad('the library\'s motorbike does not say how broad the cover behind its seat is (points.cover_side, its left side), and a rider sits against it'); else if (Math.abs(P.cover_side[0] - broad) > 0.004) bad('the motorbike says the left side of its rear cover is ' + f4(P.cover_side[0]) + ' out, and it is drawn ' + f4(broad));
    if (!P.cover || !P.cover_front) bad('the library\'s motorbike does not say where the cover behind its seat is (points.cover its top, points.cover_front its front edge), and a rider sits against it and swings a leg over it');
    else { if (Math.abs(P.cover[1] - top) > 0.004) bad('the motorbike says its rear cover is ' + f4(P.cover[1]) + ' high, and it is drawn ' + f4(top)); if (Math.abs(P.cover_front[2] - front) > 0.004) bad('the motorbike says its rear cover starts at ' + f4(P.cover_front[2]) + ', and it is drawn from ' + f4(front)); }
    if (!(K.SHAPES.motorbike.gripR > 0)) bad('the library\'s motorbike does not say how thick its grips are (gripR), and a hand closes to that');
    const hipsOver = b => { const B = K.ride(b), h = K.at(B, 'hips'), q = K.point('seat'); return [h.x - q.x, h.y - q.y, h.z - q.z]; };
    for (const [mn, off] of OTHERS) for (const [name, b] of BUILDS.slice(0, 4)) { const home = hipsOver(b); K.model(off, {}, () => { const at = 'on ' + mn + ', the ' + name + ' rider\'s ', B = K.ride(b); SENTENCES.grips(K, B, at, bad, say);
        /* over its seat; or, where its cover comes nearer the middle of the seat, that much forward of it; or, where that would leave the arms straighter
           than STRAIGHT, only as far forward again as leaves them bent so */
        const h = K.at(B, 'hips'), q = K.point('seat'), cf = K.point('cover_front'), on = cf && P.cover_front ? Math.max(0, P.seat[2] - P.cover_front[2] - (q.z - cf.z)) : 0, bent = K.arm(B, 'l').elbow, reach = h.z - q.z - on - home[2]; if (reach > 0.001 && Math.abs(bent - STRAIGHT) < 0.5) { say(at + 'arms would not reach bent, so the hips are ' + f4(reach) + ' further forward'); h.z -= reach; if (h.z + reach > q.z + on + 0.03) bad(at + 'hips are ' + f4(h.z + reach - q.z) + ' ahead of its seat\'s middle, to reach'); }
        if (bent > STRAIGHT + 0.5) bad(at + 'elbow is at ' + bent.toFixed(1) + ' degrees, and no arm on a bar is straighter than ' + STRAIGHT); const d = [h.x - q.x, h.y - q.y, h.z - q.z - on].map((v, i) => Math.abs(v - home[i])); if (Math.max(...d) > 0.001) bad(at + 'hips are not over its seat as they are over the library\'s' + (on ? ', ' + f4(on) + ' forward for its cover' : '') + ': ' + d.map(f4).join(', ') + ' off');
        for (const [s, side] of SIDES) { const p = K.point('peg_' + s), an = K.at(B, 'ankle_' + s), y = K.sole(B, s), off2 = Math.hypot(an.x - p.x, an.z - p.z); if (off2 > 0.02 || Math.abs(y - p.y - 0.009) > 0.01) bad(at + side + ' foot is ' + f4(off2) + ' from over its peg and the sole ' + f4(y - p.y) + ' over its middle, and it stands on it'); }
        /* the movement ends where the ride begins, and begins its way off where it ends; and the leg over the back clears the cover */
        const seated = K.joints(B), near = (Q, w) => { const J = K.joints(Q); let m = 0, who = ''; J.forEach(([n, e], i) => { const g = seated[i][1], v = Math.hypot(e[12] - g[12], e[13] - g[13], e[14] - g[14]); if (v > m) { m = v; who = n; } }); if (m > 0.002) bad('on ' + mn + ', the ' + name + ' rider ' + w + ' is ' + f4(m) + ' from the seated pose at the ' + who + ', and nothing jumps there'); };
        const M = K.body(b); K.mount(M, 'on', 1, 1); near(M, 'at the end of getting on'); K.mount(M, 'off', 0, 1); near(M, 'at the start of getting off');
        for (const kind of ['on', 'off']) { let low = 9; const c = K.point('cover') || K.point('seat'); for (let i = 0; i <= 60; i++) { const m = K.mount(M, kind, i / 60, 1); if (m.walk !== null) continue; const an = K.at(M, 'ankle_r'); if (Math.abs(an.x - c.x) < 0.05 && an.z < c.z + 0.1) low = Math.min(low, K.sole(M, 'r') - c.y); }
          say(at + 'foot over the cover getting ' + kind + ': ' + (low > 8 ? 'never over it' : f4(low) + ' clear')); if (kind === 'on' && low < 0.01) bad(at + 'foot getting ' + kind + ' passes ' + f4(low) + ' over the cover behind the seat, and it clears it by 0.01'); } }); }
    /* settings of its own */
    const mid = K.lean(K.ride({})), own = K.model({}, { pose: { elbow: { mid: 150, held: [140, 165] }, tilt: { mid: 2, less: 0, more: 0, held: [0, 5] } } }, () => { const B = K.ride({}); return [K.lean(B), K.at(B, 'hips') && B.userData.joints.hips.rotation.x * 180 / Math.PI]; });
    say('the middle rider leans ' + mid.toFixed(2) + ', and on a model that asks for straighter arms and level hips ' + own[0].toFixed(2) + ' with the hips at ' + own[1].toFixed(2)); if (!(own[0] < mid - 2 && Math.abs(own[1] - 2) < 0.01)) bad('a motorbike that brings pose settings of its own (.pose: arms straighter, hips tipped 2 degrees) is ridden leaning ' + own[0].toFixed(1) + ' with the hips at ' + own[1].toFixed(1) + ', and by the common ones it is ' + mid.toFixed(1));
    /* one number for everybody, and one setting deep in a row: what is said is done, and what is not said stays the common one */
    { const ask = () => { const B = K.ride({}), h = K.at(B, 'hips'); return { B, back: K.point('seat').z - h.z, a: K.arm(B, 'l') }; }, was2 = ask(); K.model({}, { pose: { back: 0.03, hold: { seated: { swing: 35 } } } }, () => { const g = ask(); say('and on one that asks for everybody 0.03 back and the elbows 35 out: ' + f4(g.back) + ' and ' + g.a.swing.toFixed(1));
        if (Math.abs(g.back - 0.03) > 0.001 || Math.abs(g.a.swing - 35) > 2 || Math.abs(was2.a.swing - 35) < 5) bad('a motorbike that asks for its riders 0.03 back with the elbows 35 degrees out is ridden ' + f4(g.back) + ' back and ' + g.a.swing.toFixed(1) + ' out'); SENTENCES.grips(K, g.B, 'on a motorbike that says one setting of the hold alone, the middle rider\'s ', bad, () => {}); }); }
    { const ask = pose => { const n = K.X.notes.length; return K.model({}, { pose }, () => { const B = K.ride({}), J = B.userData.joints, off = K.body({}); K.mount(off, 'on', 0.5, 1); return { B, off, broken: K.joints(B).concat(K.joints(off)).some(([, e]) => !e.every(isFinite)), ahead: K.at(B, 'hips').z - K.point('seat').z, lean: K.lean(B), elbow: K.arm(B, 'l').elbow, look: (J.hips.rotation.x + J.spine.rotation.x + J.neck.rotation.x + J.head.rotation.x) * 180 / Math.PI, said: K.X.notes.slice(n) }; }); };
      const plain = ask({}), key = g => JSON.stringify(K.joints(g.B).concat(K.joints(g.off)));
      for (const [pose, words, of, want, near] of ASKED) { const at = 'a motorbike whose own pose says ' + JSON.stringify(pose).replace(/"/g, '') + ' (' + words + ') '; let g; try { g = ask(pose); } catch (e) { bad(at + 'stops the drawing: ' + (e && e.message)); continue; } const v = of(g); say(at + 'gives ' + f4(v)); if (g.broken) { bad(at + 'breaks the body: some of its joints stand nowhere'); continue; } if (!(Math.abs(v - want) <= near)) bad(at + 'gives ' + f4(v) + ', and it asks for ' + want); if (g.said.length) bad(at + 'is told it says nothing: ' + g.said[0]); SENTENCES.grips(K, g.B, 'on ' + at + 'the middle rider\'s ', bad, () => {}); }
      for (const [pose, words] of NONSENSE) { const at = 'a motorbike whose own pose says ' + (typeof pose === 'string' ? pose : JSON.stringify(pose).replace(/"/g, '')) + ' (' + words + ') '; let g; try { g = ask(pose); } catch (e) { bad(at + 'stops the drawing: ' + (e && e.message)); continue; } if (key(g) !== key(plain)) bad(at + 'is not ridden by the common settings'); if (!g.said.length) bad(at + 'is not told so'); } }
    const same = K.model({}, { pose: {} }, () => K.lean(K.ride({}))); if (Math.abs(same - mid) > 1e-9) bad('a motorbike that brings no settings of its own is ridden leaning ' + same.toFixed(2) + ', and the common settings lean ' + mid.toFixed(2));
    BUILDS.slice(0, 4).forEach(([name, b], i) => { if (JSON.stringify(K.joints(K.ride(b))) !== was[i]) bad('after the other motorbikes, the ' + name + ' rider sits on the library\'s otherwise than before them'); });
    /* and one body, moved from one motorbike to another and back, is posed by the one it is on */
    { const B = K.ride({}), a = JSON.stringify(K.joints(B)); K.model(OTHERS[3][1], { pose: { elbow: { mid: 150, held: [140, 165] } } }, () => { if (JSON.stringify(K.joints(K.seat(B))) !== JSON.stringify(K.joints(K.ride({})))) bad('one rider who comes to another motorbike from the library\'s does not sit on it as one who came to it first: something of the first is kept'); }); K.seat(B); if (JSON.stringify(K.joints(B)) !== a) bad('one rider, on another motorbike and back on the library\'s, does not sit as before: something of the other is kept'); }
  },
  6(K, B0, bad, say) {
    /* against the cover behind the seat: how deep the shirt and the seat of the trousers go into it as it is drawn, part by part */
    const bake = K.X.get('t3BakeParts'), hard = K.SHAPES.motorbike({}).filter(q => q.part === 'tail' || (q.part === 'stripe' && q.z < 0)).map(q => { const p = bake([q], h => h).pos, L = []; for (let i = 0; i < p.length; i += 9) L.push([0, 3, 6].map(k => K.V(10.5 + p[i + k], p[i + k + 1], 6.5 + p[i + k + 2]))); return K.faces(L); });
    if (hard.length < 2) bad('the library\'s motorbike has no cover behind its seat, or no stripe on it, so what touches it was not measured');
    const against = (B, at) => { let deep = -9; ['hips', 'spine'].forEach(j => K.worn(B, j).forEach(m => K.spread(K.tris(m), 4, q => { if (q.z < 6.42) hard.forEach(F => { deep = Math.max(deep, K.depth(F, q)); }); }))); say(at + (deep > 0 ? 'goes ' + f4(deep) + ' into the cover' : 'clears the cover by ' + f4(-deep)));
      if (deep > 0) bad(at + 'goes ' + f4(deep) + ' into the cover behind the seat, and sits against it'); else if (deep < -0.06) bad(at + 'is nowhere near the cover behind the seat (' + f4(-deep) + '), so nothing was asked'); };
    const rows = {}; const ask = (name, b) => { const B = K.ride(b), l = K.arm(B, 'l'), r = K.arm(B, 'r'), h = K.at(B, 'hips'), q = K.point('seat'); return rows[name] = { back: q.z - h.z, lean: K.lean(B), elbow: l.elbow, right: r.elbow, swing: Math.min(l.swing, r.swing) }; };
    for (const [name, b, want] of RIDERS) { const g = ask(name, b), at = 'riding, the ' + name + ' person '; say(name + ': back ' + f4(g.back) + ', lean ' + g.lean.toFixed(2) + ', elbows ' + g.elbow.toFixed(1) + ' and ' + g.right.toFixed(1) + ', swung out ' + g.swing.toFixed(0));
      if (Math.abs(g.back - want.back) > NEAR.back) bad(at + 'has the hips ' + f4(g.back) + ' behind the seat\'s middle, and ' + f4(want.back) + ' was confirmed'); if (Math.abs(g.lean - want.lean) > NEAR.lean) bad(at + 'leans ' + g.lean.toFixed(1) + ' degrees, and ' + want.lean + ' was confirmed');
      [g.elbow, g.right].forEach((e, i) => { if (Math.abs(e - want.elbow) > NEAR.elbow) bad(at + 'has the ' + SIDES[i][1] + ' elbow at ' + e.toFixed(1) + ' degrees, and ' + want.elbow + ' was confirmed'); }); if (g.swing < OUTWARD) bad(at + 'has the elbows ' + g.swing.toFixed(0) + ' degrees out from hanging, and they point outward (' + OUTWARD + ')'); }
    for (const [name, b] of RIDERS) against(K.ride(b), 'riding, the ' + name + ' person ');
    /* and the far corners of the creator, thin limbs and thick: arms that hold a bar, and point outward */
    for (const height of [0.75, 1, 1.25]) for (const width of [0.6, 1, 1.35]) for (const limbs of [0.7, 1.5]) { const g = ask('x', { height, width, limbs }), at = 'riding, ' + height + ' high, ' + width + ' wide, limbs ' + limbs + ', '; say(at + 'back ' + f4(g.back) + ', lean ' + g.lean.toFixed(1) + ', elbow ' + g.elbow.toFixed(1) + ', out ' + g.swing.toFixed(0));
      if (g.elbow < 95 || g.elbow > STRAIGHT + 0.5) bad(at + 'the elbow is at ' + g.elbow.toFixed(1) + ' degrees, and between 95 and ' + STRAIGHT + ' it is an arm holding a bar'); if (g.swing < OUTWARD) bad(at + 'the elbows are ' + g.swing.toFixed(0) + ' degrees out from hanging, and they point outward (' + OUTWARD + ')'); against(K.ride({ height, width, limbs }), at); }
    /* in between: the heights, and the widths and limbs, a step of the creator at a time */
    for (const [what, list] of [['height', Array.from({ length: 11 }, (_, i) => ({ height: 0.75 + 0.05 * i }))], ['width', Array.from({ length: 16 }, (_, i) => ({ width: 0.6 + 0.05 * i }))], ['limbs', Array.from({ length: 17 }, (_, i) => ({ limbs: 0.7 + 0.05 * i }))], ['width and limbs', Array.from({ length: 11 }, (_, i) => ({ width: 1 + 0.035 * i, limbs: 1 + 0.05 * i }))], ['height, wide', Array.from({ length: 11 }, (_, i) => ({ height: 0.75 + 0.05 * i, width: 1.35, limbs: 1.5 }))]]) {
      let last = null; list.forEach(b => { const g = ask('x', b), at = 'riding, by ' + what + ' ' + JSON.stringify(b).replace(/["{}]/g, '').replace(/(\.\d\d)\d+/g, '$1') + ', '; say(at + 'back ' + f4(g.back) + ', lean ' + g.lean.toFixed(1) + ', elbow ' + g.elbow.toFixed(1) + ', out ' + g.swing.toFixed(0));
        if (g.elbow < 95 || g.elbow > STRAIGHT + 0.5) bad(at + 'the elbow is at ' + g.elbow.toFixed(1) + ' degrees, and between 95 and ' + STRAIGHT + ' it is an arm holding a bar'); if (g.swing < OUTWARD) bad(at + 'the elbows are ' + g.swing.toFixed(0) + ' degrees out from hanging, and they point outward (' + OUTWARD + ')');
        if (last) { const j = Math.abs(g.elbow - last.elbow); if (j > LEAP) bad(at + 'the elbow is ' + j.toFixed(1) + ' degrees from the build one step before, and nothing leaps (' + LEAP + ')'); if (Math.abs(g.back - last.back) > 0.012) bad(at + 'the seat is ' + f4(Math.abs(g.back - last.back)) + ' from the build one step before, and nothing leaps (0.012)'); } last = g; }); }
  },
  7(K, B0, bad, say) {
    const D = [[0.31, 0.17, 0.93], [-0.72, 0.41, 0.55], [0.12, -0.9, 0.42]].map(d => K.V(...d).normalize());
    const through = (Q, B, s) => { const sh = [].concat(...Q.worn(B, 'spine', 'shirt').map(q => Q.tris(q))).filter(t => Q.V().subVectors(t[1], t[0]).cross(Q.V().subVectors(t[2], t[0])).length() > 1e-12), box = new Q.T.Box3(), ray = new Q.T.Ray(), hit = Q.V(), c = Q.V(); if (!sh.length) throw new Error('there is no shirt to ask about'); sh.forEach(t => t.forEach(q => box.expandByPoint(q)));
      /* the hand, the forearm, and the upper arm from its middle down: above it the sleeve is sewn in */
      const S = Q.at(B, 'shoulder_' + s), E = Q.at(B, 'elbow_' + s).sub(S), pts = [], seen = new Set(); ['wrist_', 'elbow_', 'shoulder_'].forEach(j => Q.worn(B, j + s, /^(shirt|skin|joint)$/).forEach(m => Q.tris(m).forEach(t => t.forEach(q => { if (seen.has(q)) return; seen.add(q); if (box.containsPoint(q) && (j !== 'shoulder_' || q.clone().sub(S).dot(E) > 0.5 * E.lengthSq())) pts.push(q); }))));
      let deep = 0; pts.forEach(q => { const n = D.filter(d => { ray.set(q, Q.V(d.x, d.y, d.z)); return sh.filter(t => ray.intersectTriangle(t[0], t[1], t[2], false, hit)).length % 2; }).length; if (n < 2) return; let d = 9; const T3 = new Q.T.Triangle(); sh.forEach(t => { T3.set(t[0], t[1], t[2]); T3.closestPointToPoint(q, c); d = Math.min(d, c.distanceTo(q)); }); deep = Math.max(deep, d); }); if (!(deep >= 0)) throw new Error('how deep the arm is in the shirt came out as no number'); return deep; };
    const MS = { on: 1300, off: 1200 };
    for (const [name, b] of BUILDS.slice(0, 4)) for (const side of name === 'middle' ? [1, -1] : [1]) for (const kind of ['on', 'off']) { const near = side > 0 ? 'l' : 'r', at = 'getting ' + kind + ' from the ' + (side > 0 ? 'left' : 'right') + ', the ' + name + ' person\'s ', n = Math.round(MS[kind] / (1000 / 60));
      const run = (Q, B) => { let last = null, was = null, jump = [0, ''], d = [0, 0]; const far = []; for (let i = 0; i <= n; i++) { const m = Q.mount(B, kind, i / n, side); if (m.walk !== null) { last = was = null; continue; }
          const root = Q.at(B, 'hips'), now = []; SIDES.forEach(([s, w]) => [['elbow', 'elbow_'], ['wrist', 'wrist_']].forEach(([k, j]) => now.push([w + ' ' + k, Q.at(B, j + s).sub(root)]))); if (last) now.forEach(([k, p], j) => { const v = p.distanceTo(last[j][1]); if (v > jump[0]) jump = [v, k + ', ' + (i / n).toFixed(2) + ' of the way']; }); last = now;
          const J = ['elbow_l', 'elbow_r', 'wrist_l', 'wrist_r'].map(j => Q.at(B, j)); if (was) far[i] = Math.max(...J.map((p, j) => p.distanceTo(was[j]))); was = J;
          if (i % 4 === 0) { const x = through(Q, B, near); if (x > d[0]) d = [x, i / n]; } } return { jump, d, far }; };
      const g = run(K, K.body(b)), a = run(B0, B0.body(b)); say(at + 'arm: ' + f4(g.d[0]) + ' into the shirt at ' + g.d[1].toFixed(2) + ', ' + f4(a.d[0]) + ' at the base; the largest step ' + f4(g.jump[0]) + ', ' + g.jump[1] + ', ' + f4(a.jump[0]) + ' at the base');
      { let more = -9, when = 0, asked = 0; g.far.forEach((v, i) => { if (a.far[i] === undefined) return; asked++; if (v - a.far[i] > more) { more = v - a.far[i]; when = i / n; } }); say(at + 'arms, frame by frame, move ' + f4(more) + ' further than at the base at the most, ' + when.toFixed(2) + ' of the way');
        if (asked < 40) bad(at + 'arms were held to the base in ' + asked + ' frames, too few to say'); if (more > MORE) bad(at + 'elbow or wrist moves ' + f4(more) + ' further in one frame than at the base, ' + when.toFixed(2) + ' of the way, and nothing leaps (' + MORE + ')'); }
      if (!(a.jump[0] > 0 && a.d[0] > 0)) bad(at + 'arms do not move at the base, or never touch the shirt, so there is nothing to hold them to'); if (g.jump[0] > Math.max(STEP, a.jump[0] * 1.25)) bad(at + g.jump[1] + ', moves ' + f4(g.jump[0]) + ' in one frame against the hips, and nothing jumps (' + f4(Math.max(STEP, a.jump[0] * 1.25)) + ')'); if (g.d[0] > a.d[0] + ARMMORE) bad(at + 'arm on that side goes ' + f4(g.d[0]) + ' into the shirt, and ' + f4(a.d[0]) + ' at the base: no further than there'); }
  }
};
/* how thick the grip is: what the motorbike says, and until it says, what is drawn */
function gripR(K) { const M = K.SHAPES.motorbike; if (M.gripR > 0) return M.gripR; const p = K.X.get('t3BakeParts')(M({}).filter(q => q.part === 'grip'), h => h).pos; let lo = 9, hi = -9; for (let i = 0; i < p.length; i += 3) { lo = Math.min(lo, p[i + 1]); hi = Math.max(hi, p[i + 1]); } return (hi - lo) / 2; }

function nodeCheck(opt) {
  opt = opt || {}; const root = opt.tree ? path.resolve(opt.tree) : path.resolve(__dirname, '..', '..'), ref = opt.base || 'origin/main', out = [], said = [];
  const here = n => fs.readFileSync(path.join(root, n), 'utf8'), there = n => cp.execFileSync('git', ['-C', path.resolve(__dirname, '..', '..'), 'show', ref + ':' + n], { encoding: 'utf8', maxBuffer: 1 << 27, stdio: ['ignore', 'pipe', 'pipe'] });
  let K, B0; try { K = engine(here, 'this engine'); } catch (e) { return { bad: ['the engine\'s bodies cannot be made in plain node: ' + (e && e.stack || e)], said }; }
  try { B0 = engine(there, ref + '\'s engine'); } catch (e) { return { bad: ['the engine at ' + ref + ' cannot be read or run, and three sentences are held to it (git fetch origin main, or name one with --base): ' + String(e && e.message || e).split('\n')[0]], said }; }
  const C = { ref, news: unlearned(...[there, here].map(f => f('engine/engine.js') + '\n' + f('engine/engine3d.js'))) };
  for (const n of ['1', '2', '3', '4', '5', '6', '7']) { if (opt.only && !opt.only.includes(n)) continue; const b = [];
    try { SENTENCES[n](K, B0, s => b.push(s), s => said.push(n + ' · ' + s), C); } catch (e) { b.push('it could not be asked: ' + (e && e.stack || e)); } out.push(...b.map(s => n + ' · ' + s)); }
  return { bad: out, said };
}
module.exports = { nodeCheck, engine, kit };
if (require.main === module) { const only = arg('--only'), t = Date.now(), r = nodeCheck({ base: arg('--base'), tree: arg('--tree'), only: only && only.split(',') });
  r.said.forEach(s => { if (argv.includes('--say') || /NOT ASKED/.test(s)) console.log('  ' + s); }); r.bad.forEach(s => console.log('FAIL: ' + s));
  console.log((r.bad.length ? r.bad.length + ' FAIL lines' : 'OK — everybody has hands of four fingers and a thumb that hold what they are given, and a rider is posed from what the motorbike says about itself') + ' (' + r.said.length + ' things measured, ' + Math.round((Date.now() - t) / 1000) + ' s)');
  process.exit(r.bad.length ? 1 : 0); }
