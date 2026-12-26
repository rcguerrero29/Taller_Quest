/* HIS HEAD ON HIS SHOULDERS — the check (engine/engine3d.js, grep "A HEAD BUILT AS A SKULL IS" and "HIS NECK, A PART OF ITS OWN").
   In plain node, no browser: `node test/lib/heads.js`. The body's maker is cut out of the engine's two files and run on
   vendor/three.min.js, and what it makes is measured as it is drawn: the skin of his head and neck, and his shirt over it, laid
   on a grid as seen from his left side, every length in radii of his head, from his head's centre. Also called by
   test/engine.smoke.js (grep `heads:`), in the part `body`, for the game's own world.

   For each shape of head, bald, standing:
   1. HOW FAR HIS SKULL GOES BACK: to its own number, and no further.
   2. NO NECK BEHIND HIS SKULL: seen from the side, none of his neck stands behind the back of his head.
   3. HIS EAR STANDS OVER THE MIDDLE OF HIS SHOULDER.
   4. HIS JAW'S EDGE IS GONE BEFORE HIS EAR: just in front of his ear the skin turns under in a curve, not at an edge.
   5. NO HARD STEP AT HIS NAPE: from the back of his skull to his collar his outline runs in one curve, no ledge and no corner.
   6. HIS FACE IN PROFILE IS KEPT: brow, cheek and lip where they were, and his chin at its own height.
   18. EACH HEAD KEEPS ITS OWN JAW, as wide below his cheeks and at its corner as it was drawn: the square one's stays square.
   19. HIS CHIN STANDS CLEAR OF HIS NECK, which goes back under it at once, and its shadow lies on the front of his neck and not on his nape.
   In every pose (standing, two moments of a step, looking down and up, turned aside, seated on a motorbike and leaning to its bar, and
   seated with his hips tilted and his neck and head turned back up):
   7. HIS NECK HOLDS HIS HEAD TO HIS BODY: its top goes where his head goes, its foot stays in his collar, and no daylight shows
      between the two.
   At both ends of each choice he has over his head and neck:
   8. THE CHOICE STILL MOVES WHAT IT NAMES, the way it names it, and sentences 2 and 5 still hold.
   In his hair, on each head:
   10. HAIR LIES ON HIS HEAD: every piece drawn apart (a spike, a lock, a ponytail's band) starts on his skin, none stands off it.
   11. HIS HAIR ENDS AT HIS NAPE: behind, short hair comes down to the same spot of his skull it always did.
   12. HAIR THAT FALLS LIES ON HIS BACK: long hair and the mullet run down it, not flaring to his sides nor standing off it.
   In what he wears, on each head:
   13. A HAT AND A RAISED HOOD COVER THE BACK OF HIS HEAD AND FOLLOW IT: no hair or skin of it comes out behind, and no empty
       room of a deeper head is left there.
   14. NO RIM OF COLLAR UNDER A RAISED HOOD: seen from behind, the hood comes down to his collar without stepping out at its foot.
   15. THE LIGHT BODY'S HEAD IS WHERE HIS IS: the plain shapes that stand in for him while his body is made have their head as
       high, as far forward and as far back as his, so nothing jumps when he takes over.
   On every build (as narrow and as wide as he goes, his head and his neck at both their ends):
   16. HIS NECK GOES DOWN INTO HIS SHIRT: its foot ends inside it, and no skin of it lies on the outside of his shirt, behind or beside. The light body's neck too.
   And of his hair again, in every pose:
   17. HAIR THAT FALLS STAYS ON HIS BACK: turned, nodding, looking up or riding, his shirt never comes through it, and it does not swing off.
   20. HIS ARMS SWING UNDER HAIR THAT FALLS and never out through it, as he walks, on a narrow body and on one of the usual width.
   Of his neck as it is seen from straight behind, short haired (mq-v398: every head has a length of neck, and a choice of how much it thickens):
   21. A NECK NOBODY CHANGED IS AS TALL AND AS WIDE AS IT WAS, at a length of 1 and no thickening, and so is the foot of a raised hood.
       And point for point, on dressed people and on people saved before the thickening, against the engine it is compared with:
       `--base <ref>`, the proof to run by hand before such a change is merged, since these few numbers are not every point.
   22. THE LENGTH DOES WHAT IT SAYS, on every head: at its least his neck shows no more than a third of his head's height, as a real one does.
   23. THE THICKENING DOES WHAT IT SAYS: at its most his neck is wider at its narrowest, and from there up it only widens into his skull.
       On a narrow body too, in one curve: on its way down it narrows less and less, with no bulge over a pinch. And its light turns evenly under his ear on the round
       head, which everybody starts with: a corner in that curve showed there as a row of spots.
   24. NOTHING IS CUT OPEN AT THEIR ENDS: his chin stays out of his shirt, a raised hood shows no lining behind, the light body's head and
       neck follow, that neck no wider than his own; and sentences 7, 16 and 17 are asked at those ends too.
   25. WHOSE NECK IS WHOSE (bodyChoicesOf): a look saved before the thickening (it names no `neckf`) starts where a new one does, where its
       length was never moved or its round head never offered it; a length its head did offer, and every look since, is kept as it is.
   26. EACH STOP OF THE LENGTH'S SLIDER MOVES HIS HEAD AS FAR AS THE NEXT. 25 and 26 are asked with NECKSTART as it is and at another start.
   27. NO NECK THROUGH HAIR THAT FALLS: at his longest neck, from straight behind, none of it shows between the locks.
   And what it costs:
   9. A HEAD ALREADY WORKED OUT IS NOT WORKED OUT AGAIN: counted in powers taken, never timed; and his neck is few points.

   Run:  node test/lib/heads.js                  this tree
         node test/lib/heads.js --engine <dir>   the engine in <dir> (its engine/engine.js and engine/engine3d.js)
         node test/lib/heads.js --base <ref>     this tree, and every point of dressed people against the engine at a git ref
         node test/lib/heads.js --selftest       every planted fault, each in a copy of the engine's text held in memory: `--from N
                                                 --to M` for a slice of them, numbered from 0, both ends included */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { unlearned, letOff } = require('./unread.js');
const ROOT = path.resolve(__dirname, '..', '..');
const FACES = ['round', 'oval', 'square'];

/* what the confirmed look asks of each head. back: how far behind its centre the skull ends; edge: the most his skin may turn, in
   degrees over 0.16 of a radius, just in front of his ear; chin: the height of his chin's lowest skin; jaw: how wide to each side his
   head is at 0.4 and at 0.6 under its middle; clear: how far forward of its middle his neck may still be just under his chin; seen, waist:
   how much of his neck shows behind between his hair and his collar, and half its width at its narrowest, at a length of 1 and no thickening;
   hood: how high over the hood's foot its cloth is there, behind, four rings up */
const WANT = {
  round: { back: 0.53, edge: 24, chin: -0.76, jaw: [0.88, 0.71], clear: 0.34, seen: 0.70, waist: 0.27, hood: 0.046 },
  oval: { back: 0.56, edge: 18, chin: -0.93, jaw: [0.82, 0.71], clear: 0.24, seen: 0.76, waist: 0.27, hood: 0.082 },
  square: { back: 0.56, edge: 48, chin: -0.93, jaw: [0.87, 0.85], clear: 0.24, seen: 0.76, waist: 0.29, hood: 0.074 } };
/* his face from the side, as it was before his skull was drawn in: how far forward his skin stands at each height, his nose apart */
const PROFILE = {
  round: [[0.8, 0.58], [0.6, 0.78], [0.4, 0.9], [0.2, 1], [0, 1], [-0.2, 0.98], [-0.4, 0.94], [-0.6, 0.86]],
  oval: [[0.8, 0.58], [0.6, 0.78], [0.4, 0.9], [0.2, 1.04], [0, 1.04], [-0.2, 1.02], [-0.4, 0.98], [-0.6, 0.94]],
  square: [[0.8, 0.58], [0.6, 0.78], [0.4, 0.9], [0.2, 1.04], [0, 1.04], [-0.2, 1.02], [-0.4, 0.98], [-0.6, 0.94]] };

/* ---- the maker, cut out of the engine ---- */
/* a canvas that keeps its paint and no more: the head's sheet is laid by reading and writing its texels, and nothing here asks what a line draws */
const canvas = () => { let W = 0, H = 0, D = null; const need = () => D || (D = new Uint8ClampedArray(W * H * 4));
  const hex = s => { const m = /^#(..)(..)(..)/.exec(String(s)); if (m) return [1, 2, 3].map(i => parseInt(m[i], 16)); const q = String(s).match(/\d+/g) || [0, 0, 0]; return q.slice(0, 3).map(Number); };
  const g = { fillStyle: '#000', globalAlpha: 1,
    fillRect(x, y, w, h) { const d = need(), c = hex(g.fillStyle); for (let j = Math.max(0, Math.round(y)); j < Math.min(H, Math.round(y + h)); j++) for (let i = Math.max(0, Math.round(x)); i < Math.min(W, Math.round(x + w)); i++) { const k = 4 * (j * W + i); d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } },
    getImageData() { return { width: W, height: H, data: new Uint8ClampedArray(need()) }; }, putImageData(im) { D = new Uint8ClampedArray(im.data); },
    createImageData(w, h) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; } };
  g.createLinearGradient = g.createRadialGradient = () => ({ addColorStop() {} });
  ['save', 'restore', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'arc', 'ellipse', 'stroke', 'fill', 'clip', 'rect', 'scale', 'translate', 'rotate', 'quadraticCurveTo', 'bezierCurveTo'].forEach(n => { g[n] = () => {}; });
  return { get width() { return W; }, set width(v) { W = v; D = null; }, get height() { return H; }, set height(v) { H = v; D = null; }, getContext: () => g }; };
function engineOf(dir, plant, start) {
  const read = f => /^git:/.test(dir) ? require('child_process').execFileSync('git', ['show', dir.slice(4) + ':engine/' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }) : fs.readFileSync(path.join(dir, 'engine', f), 'utf8');
  let a = read('engine.js'), b = read('engine3d.js');
  if (plant && plant[2]) { const n = a.split(plant[0]).length - 1; if (n !== 1) throw new Error('the plant is not in the engine once but ' + n + ' time(s): ' + plant[0]); a = a.replace(plant[0], () => plant[1]); }
  else if (plant) { const n = b.split(plant[0]).length - 1; if (n !== 1) throw new Error('the plant is not in the engine once but ' + n + ' time(s): ' + plant[0]); b = b.replace(plant[0], () => plant[1]); }
  if (start) { const N = /\nconst NECKSTART=[^\n]*/; if (!N.test(a)) throw new Error('the engine no longer holds the one line that says where a neck starts (NECKSTART)'); a = a.replace(N, () => '\nconst NECKSTART=Object.freeze(' + JSON.stringify(start) + ');'); }
  const cut = (s, x, y) => { const i = s.indexOf(x), j = s.indexOf(y, i + 1); if (i < 0 || j < 0) throw new Error('the engine no longer holds "' + (i < 0 ? x : y) + '", so his body\'s maker could not be cut out of it'); return s.slice(i, j); };
  const line = x => { const i = a.indexOf('\n' + x); if (i < 0) throw new Error('the engine no longer holds "' + x + '", so his body\'s maker could not be cut out of it'); return a.slice(i, a.indexOf('\n', i + 1)); };
  const src = [line('const hex2rgb='), line('const rgb2hex='), line('const mixHex='), line('const shadeHex='), 'const OUTFITON=new Set(),BODYTAKE=["person"];',
    cut(a, 'const BODYKINDS=', '/* ---- WHAT THE TABLE LEAVES ROOM FOR'), cut(a, 'const trousersOf=', 'const SHIRT_PATTERNS='), 'const SHIRT_PATTERNS={};', cut(a, 'const GARMENTS=', 'const OUTFITON='),
    cut(b, 'const BODYNEAR=3;', '/* THE PETAL MOMENT, ON HIS BODY'), cut(b, 'const LIGHTGEO={};', '/* A TIN MAN'), 'MADE={lightMake,bodyMake,bodySkeleton,bodyChoicesOf,bodyRows,t3BodyPose};'].join('\n');
  /* its own Math, whose powers are counted: what working out a head costs, whatever the machine */
  const M = {}; Object.getOwnPropertyNames(Math).forEach(k => { M[k] = Math[k]; }); const count = { pow: 0 }; M.pow = (x, y) => { count.pow++; return Math.pow(x, y); };
  const box = { console, Math: M, document: { createElement: canvas }, innerWidth: 1200, innerHeight: 900, MADE: null }; box.window = box.self = box.globalThis = box;
  vm.createContext(box); vm.runInContext(fs.readFileSync(path.join(ROOT, 'vendor/three.min.js'), 'utf8'), box); vm.runInContext(src, box, { filename: 'his body, cut out of the engine' });
  return { T: box.THREE, E: box.MADE, count, text: a + '\n' + b, starting: n => engineOf(dir, plant, n) }; }   /* starting: the same engine, a neck nobody moved starting elsewhere */

/* ---- his body, made and posed ---- */
const LOOK = { skin: '#D9874A', hair: '#7A3FB8', shirt: '#2F9E6E', outfit: 'casual', pattern: 'plain', style: 'bald' };
const POSES = [
  ['standing', () => {}],
  ['walking, a foot ahead', () => {}, 0.4], ['walking, his feet passing', () => {}, 1.9],
  ['looking down', J => J.head.rotation.set(0.45, 0, 0)], ['looking up', J => J.head.rotation.set(-0.35, 0, 0)],
  ['looking down and to the side', J => J.head.rotation.set(0.25, -0.5, -0.12)],
  ['seated on a motorbike, leaning to its bar', J => { J.spine.rotation.x = 0.28; J.head.rotation.x = -0.22; ['l', 'r'].forEach(s => { J['upleg_' + s].rotation.x = -1.25; J['knee_' + s].rotation.x = 1.35; J['shoulder_' + s].rotation.x = -1.05; }); }],
  ['seated on a motorbike, his hips tilted and his head up', J => { J.hips.rotation.x = 0.2; J.spine.rotation.x = 0.12; J.neck.rotation.x = -0.12; J.head.rotation.x = -0.15; ['l', 'r'].forEach(s => { J['upleg_' + s].rotation.x = -1.4; J['knee_' + s].rotation.x = 1.35; J['shoulder_' + s].rotation.x = -1.05; }); }]];
function make(X, body, pose, look, maker) { const C = X.E.bodyChoicesOf(body), S = X.E.bodySkeleton('person', C), B = X.E[maker || 'bodyMake'](S, Object.assign({}, LOOK, look, { body: C }), C);
  X.E.t3BodyPose(B, pose && pose[2] || 0, !!(pose && pose[2])); if (pose) pose[1](B.userData.joints); B.updateMatrixWorld(true); return { B, r: S.head }; }
/* every point of a part where the graphics card draws it: moved by the joints that hold it, where more than one does */
function drawn(X, m) { const p = m.geometry.attributes.position, out = new Float32Array(p.count * 3), v = new X.T.Vector3(); if (m.isSkinnedMesh) m.skeleton.update();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m.isSkinnedMesh) m.boneTransform(i, v); v.applyMatrix4(m.matrixWorld); out[3 * i] = v.x; out[3 * i + 1] = v.y; out[3 * i + 2] = v.z; } return out; }
const partsOf = B => { const k = { skull: null, neck: [], shirt: [], ears: [] }; B.traverse(o => { if (!o.isMesh || !o.visible) return; const w = o.userData.wears, j = o.parent.name;
    if (j === 'head' && w === 'skin' && !k.skull) k.skull = o; else if (j === 'neck' && (w === 'skin' || w === 'shade')) k.neck.push(o); else if (j === 'spine' && w === 'shirt') k.shirt.push(o); else if (w === 'ear') k.ears.push(o); }); return k; };

/* how far a point of the world stands out of his shirt (below 0, inside it), in head radii: his shirt is a capsule, and is read as one, its size and its place its own */
function shirtOf(X, B, r) { const m = partsOf(B).shirt.find(o => o.geometry.type === 'CapsuleGeometry'); if (!m || !(m.geometry.parameters.height > 0)) return null; const p = m.geometry.parameters, h = p.height / 2, I = m.matrixWorld.clone().invert(), v = new X.T.Vector3();
  const k = m.getWorldScale(new X.T.Vector3()), at = (x, y, z) => v.set(x, y, z).applyMatrix4(I);
  return { out: (x, y, z) => { at(x, y, z); const e = v.y - Math.max(-h, Math.min(h, v.y)), d = Math.hypot(v.x, e, v.z) || 1e-6, u = (1 - p.radius / d); return Math.hypot(v.x * u * k.x, e * u * k.y, v.z * u * k.z) * Math.sign(u) / r; },
    down: (x, y, z) => { at(x, y, z); return (h + p.radius - v.y) * k.y / r; }, behind: (x, y, z) => at(x, y, z).z < 0 }; }   /* down: how far under the top of his shirt; behind: on his back's side of it */

/* ---- as seen from his left side ---- */
const D = 0.02, Z0 = -1.6, Y0 = -2.2, NZ = 160, NY = 185, row = y => Math.round((y - Y0) / D), yOf = j => Y0 + j * D, zOf = i => Z0 + i * D;
function side(X, B, r) { const T = X.T, K = partsOf(B); if (!K.skull || !K.neck.length || !K.shirt.length || !K.ears.length) return null;
  const c = K.skull.getWorldPosition(new T.Vector3()), far = new Float32Array(NZ * NY).fill(-9), who = new Uint8Array(NZ * NY);
  const lay = (m, k) => { const P = drawn(X, m), g = m.geometry.index, n = g ? g.count : P.length / 3, S = new Float32Array(P.length);
    for (let i = 0; i < P.length; i += 3) { S[i] = ((P[i + 2] - c.z) / r - Z0) / D; S[i + 1] = ((P[i + 1] - c.y) / r - Y0) / D; S[i + 2] = (P[i] - c.x) / r; }
    for (let q = 0; q < n; q += 3) { const [a, b, d] = [0, 1, 2].map(e => 3 * (g ? g.getX(q + e) : q + e)), x0 = S[a], y0 = S[a + 1], x1 = S[b], y1 = S[b + 1], x2 = S[d], y2 = S[d + 1], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (!ar) continue;
      for (let y = Math.max(0, Math.ceil(Math.min(y0, y1, y2))); y <= Math.min(NY - 1, Math.max(y0, y1, y2)); y++) for (let x = Math.max(0, Math.ceil(Math.min(x0, x1, x2))); x <= Math.min(NZ - 1, Math.max(x0, x1, x2)); x++) {
        const s = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / ar, t = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / ar; if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue;
        const v = (1 - s - t) * S[a + 2] + s * S[b + 2] + t * S[d + 2], i = y * NZ + x; if (v > far[i]) { far[i] = v; who[i] = k; } } } };
  lay(K.skull, 1); K.neck.forEach(m => lay(m, 2)); K.shirt.forEach(m => lay(m, 3));
  /* each height's skin, from its hindmost to its foremost; and the lowest height that shows any: his collar */
  const back = [], front = []; let collar = null; for (let j = 0; j < NY; j++) { let a = null, b = null; for (let i = 0; i < NZ; i++) { const w = who[j * NZ + i]; if (w === 1 || w === 2) { if (a === null) a = zOf(i); b = zOf(i); } } back.push(a); front.push(b); if (a !== null && collar === null) collar = j; }
  const skin = i => who[i] === 1 || who[i] === 2, big = K.ears.map(o => new T.Box3().setFromObject(o)).sort((p, q) => (q.max.y - q.min.y) - (p.max.y - p.min.y))[0];
  return { K, c, far, who, back, front, collar, skin, ear: [(big.min.y + big.max.y) / 2, (big.min.z + big.max.z) / 2].map((v, i) => (v - (i ? c.z : c.y)) / r),
    shoulder: (B.userData.joints.shoulder_l.getWorldPosition(new T.Vector3()).z - c.z) / r }; }
const skullBack = V => { let m = null; for (let j = row(-0.1); j <= row(1); j++) if (V.back[j] !== null && (m === null || V.back[j] < m)) m = V.back[j]; return m; };
/* 2: how far his neck stands out behind his skull; 5: the most his outline moves in or out over 0.06 of a radius of height, and where */
const neckBehind = V => { const b = skullBack(V); let m = 0; for (let j = V.collar; j < row(-0.5); j++) if (V.back[j] !== null) m = Math.max(m, b - V.back[j]); return m; };
const napeStep = V => { let m = [0, 0]; for (let j = row(0.1); j - 3 >= V.collar + 3; j--) if (V.back[j] !== null && V.back[j - 3] !== null) { const s = Math.abs(V.back[j] - V.back[j - 3]); if (s > m[0]) m = [s, yOf(j)]; } return m; };
/* 5 too: the sharpest corner his outline turns in at his nape, in degrees: the way it runs over 0.12 of a radius above a height, against the way it runs over as much below */
const napeTurn = V => { const b = V.back, way = (p, q) => Math.atan2(b[q] - b[p], (p - q) * D) * 180 / Math.PI; let m = [0, 0]; for (let j = row(-0.1); j - 6 >= V.collar + 2; j--) if (b[j + 6] !== null && b[j] !== null && b[j - 6] !== null) { const t = way(j + 6, j) - way(j, j - 6); if (t > m[0]) m = [t, yOf(j)]; } return m; };
/* 4: the most his skin turns under, over 0.16 of a radius of height, `z` in front of the middle of his ear */
const edgeAt = (V, z) => { const i = Math.round((V.ear[1] + z - Z0) / D), th = j => { const a = j * NZ + i, b = a - 4 * NZ; return b >= 0 && V.skin(a) && V.skin(b) ? Math.atan2(V.far[a] - V.far[b], 4 * D) * 180 / Math.PI : null; };
  let m = null; for (let j = row(V.ear[0] - 0.15); j >= row(-1.3) + 8; j--) { const a = th(j), b = th(j - 4); if (a !== null && b !== null && (m === null || b - a > m)) m = b - a; } return m; };

/* ---- as seen from straight behind ---- */
const NX = 161, XM = 80, HAIREND = -0.42;   /* cells across, the middle one, and where his short hair ends behind (sentence 12's) */
/* half how wide his skin stands at each height, on from the middle of him; the height of his collar in the middle; and his neck between his hair and his collar: how much of it shows, and its narrowest */
function behind(X, B, r) { const K = partsOf(B); if (!K.skull || !K.neck.length || !K.shirt.length) return null; const c = K.skull.getWorldPosition(new X.T.Vector3()), far = new Float32Array(NX * NY).fill(-9), who = new Uint8Array(NX * NY);
  [[K.skull, 1]].concat(K.neck.map(m => [m, 2]), K.shirt.map(m => [m, 3])).forEach(([m, k]) => { const P = drawn(X, m), g = m.geometry.index, S = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { S[i] = (P[i] - c.x) / r / D + XM; S[i + 1] = ((P[i + 1] - c.y) / r - Y0) / D; S[i + 2] = -(P[i + 2] - c.z) / r; }
    for (let q = 0; q < (g ? g.count : P.length / 3); q += 3) { const [a, b, d] = [0, 1, 2].map(e => 3 * (g ? g.getX(q + e) : q + e)), x0 = S[a], y0 = S[a + 1], x1 = S[b], y1 = S[b + 1], x2 = S[d], y2 = S[d + 1], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (!ar) continue;
      for (let y = Math.max(0, Math.ceil(Math.min(y0, y1, y2))); y <= Math.min(NY - 1, Math.max(y0, y1, y2)); y++) for (let x = Math.max(0, Math.ceil(Math.min(x0, x1, x2))); x <= Math.min(NX - 1, Math.max(x0, x1, x2)); x++) {
        const s = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / ar, t = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / ar; if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue; const v = (1 - s - t) * S[a + 2] + s * S[b + 2] + t * S[d + 2], i = y * NX + x; if (v > far[i]) { far[i] = v; who[i] = k; } } } });
  const skin = i => who[i] === 1 || who[i] === 2, half = j => { let n = 0; while (XM + n + 1 < NX && skin(j * NX + XM + n + 1)) n++; return n * D; }; let j = 0; while (j < NY && !skin(j * NX + XM)) j++; if (j === NY) return null;
  let waist = [9, 0]; for (let k = j + 4; k <= row(-0.7); k++) if (half(k) < waist[0]) waist = [half(k), k]; if (waist[0] === 9) return null;
  let back = 0; for (let k = waist[1]; k < row(-0.7); k++) back = Math.max(back, half(k) - half(k + 1)); return { seen: HAIREND - yOf(j), waist: waist[0], under: half(row(-0.7)), narrows: back }; }
/* the two choices of his neck at their ends, and the number of its length that draws a length of 1, wherever its slider starts */
const NECKENDS = X => { const e = k => { const R = X.E.bodyRows('person').find(q => q.key === k); return R ? [R.min, R.max] : [undefined, undefined]; }, l = e('neckl'), f = e('neckf'); return { l, f, corners: l.flatMap(neckl => f.map(neckf => ({ neckl, neckf }))) }; };
/* half how wide `parts` of him stand at a height, from straight behind, read off their own edges and not off a grid, so a hair's breadth shows */
const widthOf = (X, B, r, parts) => { const c = partsOf(B).skull.getWorldPosition(new X.T.Vector3()), E = []; parts.forEach(m => { const p = drawn(X, m), g = m.geometry.index; for (let q = 0; q < g.count; q += 3) for (let e = 0; e < 3; e++) { const a = 3 * g.getX(q + e), b = 3 * g.getX(q + (e + 1) % 3); E.push([(p[a] - c.x) / r, (p[a + 1] - c.y) / r, (p[b] - c.x) / r, (p[b + 1] - c.y) / r]); } });
  return y => { let w = 0; for (const [x0, y0, x1, y1] of E) if ((y0 - y) * (y1 - y) <= 0 && y0 !== y1) w = Math.max(w, Math.abs(x0 + (x1 - x0) * (y - y0) / (y1 - y0))); return w; }; };
const shirtTop = (X, B, r) => { const K = partsOf(B); return (new X.T.Box3().setFromObject(K.shirt[0]).max.y - K.skull.getWorldPosition(new X.T.Vector3()).y) / r; };
/* his neck's narrowest between his collar and his skull; and the most his outline, skull and neck, starts to narrow faster again on its way
   down past where it narrows fastest: a bulge over a pinch, in radii over a twentieth of a radius of height */
const slim = (X, B, r) => { const w = widthOf(X, B, r, partsOf(B).neck); let m = 9; for (let y = shirtTop(X, B, r) + 0.08; y <= -0.7; y += 0.02) m = Math.min(m, w(y)); return m; };
const pinch = (X, B, r) => { const K = partsOf(B), w = widthOf(X, B, r, [K.skull].concat(K.neck)), low = shirtTop(X, B, r) - 0.04, d = []; for (let y = -0.35; y - 0.05 >= low; y -= 0.05) d.push(w(y) - w(y - 0.05)); let k = d.indexOf(Math.max(...d)), least = d[k], m = 0; for (; k < d.length; k++) { least = Math.min(least, d[k]); m = Math.max(m, d[k] - least); } return m; };
/* how unevenly the light turns on his skull under his ear, where his neck runs into it: the most a point's way out is off the middle of its
   two neighbours', along a row of his skull's sheet (65 points to a row) or across it */
const spots = (X, B, r) => { const g = partsOf(B).skull.geometry.attributes, p = g.position, n = g.normal, W = 65; let m = 0; for (let i = W; i < p.count - W; i++) { const q = i % W, y = p.getY(i) / r, z = p.getZ(i) / r; if (q === 0 || q === W - 1 || y > -0.4 || y < -0.6 || z > 0.1 || z < -0.4) continue;
  for (const [a, b] of [[i - 1, i + 1], [i - W, i + W]]) m = Math.max(m, Math.hypot(...['getX', 'getY', 'getZ'].map(k => n[k](i) - (n[k](a) + n[k](b)) / 2))); } return m; };
/* how high the cloth of a raised hood is behind him over its own foot, four of its rings up (37 points to a ring) */
const hoodUp = (X, B, r) => { let h = null; B.traverse(m => { if (h !== null || !m.isMesh || m.userData.wears !== 'hood') return; const p = drawn(X, m), n = 37, at = k => p[p.length - 3 * n * k + 3 * 18 + 1]; h = (at(5) - at(1)) / r; }); return h; };

/* ---- his hair ---- */
/* every piece of his hair, or of what `wears` names, on his head (a hood hangs from his neck): its points in head radii from his head's centre, and with each how far out of his skin it stands along its own direction (his skull's sheet
   runs from his chin over his face, crown and nape, and from ear to ear, so the skin along a direction is read off it) */
function pieces(X, B, r, wears) { const K = partsOf(B), v = new X.T.Vector3(), M = B.userData.joints.head.matrixWorld.clone().invert(), q = K.skull.geometry.attributes.position, u = K.skull.geometry.attributes.uv; let W = 1; while (u.getY(W) === u.getY(0)) W++; const H = q.count / W - 1;
  const skin = (x, y, z, l) => { let a = Math.atan2(z, -y); if (a < 0) a += 2 * Math.PI; const f = a / (2 * Math.PI) * (W - 1), e = Math.acos(Math.max(-1, Math.min(1, -x / l))) / Math.PI * H, i = Math.min(W - 2, Math.floor(f)), j = Math.min(H - 1, Math.floor(e)), b = f - i, c = e - j,
      at = k => Math.hypot(q.getX(k), q.getY(k), q.getZ(k)) / r, k = j * W + i; return (at(k) * (1 - b) + at(k + 1) * b) * (1 - c) + (at(k + W) * (1 - b) + at(k + W + 1) * b) * c; };
  const out = []; (wears === 'hood' ? B : B.userData.joints.head).traverse(o => { if (!o.isMesh || !o.visible || o.userData.wears !== wears) return; const p = drawn(X, o), l = []; for (let i = 0; i < p.length; i += 3) { v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(M).divideScalar(r).sub(new X.T.Vector3(0, 0.7, 0)); const d = v.length() || 1e-6; l.push([v.x, v.y, v.z, d - skin(v.x, v.y, v.z, d)]); } out.push(l); }); return out; }
/* 10: the styles made of pieces, and how far the furthest of them may start from his skin (a ponytail's band sits on the hair, not on the skin); 12: the styles that fall down his back */
const NECKLOW = 0.25;   /* 16: how far under his shirt's top the last of his neck's skin may show, in radii */
const APART = [['spiky', 0.06], ['edgar', 0.06], ['mullet', 0.06], ['long', 0.06], ['pony', 0.2]], FALLS = ['long', 'mullet'];

/* 16: the builds his neck is asked on: how wide he is, how big his head and how thick his neck, each at its ends in the table of his choices */
/* his sleeves in his hair, seen from behind and from STEEP above, as the game's camera sees him going away: how many spots of a grid, a
   sixtieth of a radius each, show his sleeve with hair within a fifth of a radius to its left, its right, over it and under it */
const STRIDE = [1.57, 4.71], STEEP = 0.7;   /* the two moments of his step when an arm is furthest behind him */
const sleevesIn = (X, B, r) => seenIn(X, B, r, m => /^(shoulder|elbow|wrist)_/.test(m.parent.name), STEEP);
/* the same of any part of him, from any height: how many spots of what `is` names are seen with hair within `reach` spots all round them */
function seenIn(X, B, r, is, steep, reach = 12) { const N = 220, near = new Float64Array(N * N).fill(-1e9), who = new Uint8Array(N * N), c = Math.cos(steep), s = Math.sin(steep), mid = new X.T.Vector3(); let hair = 0, arm = 0; B.userData.joints.chest.getWorldPosition(mid);
  B.traverse(o => { if (!o.isMesh || !o.visible || o.userData.shadow) return; const k = o.userData.wears === 'hair' ? 1 : is(o) ? 2 : 3; if (k === 1) hair++; if (k === 2) arm++;
    const p = drawn(X, o), ix = o.geometry.index, n = ix ? ix.count : p.length / 3, V = i => { const e = 3 * (ix ? ix.getX(i) : i), x = p[e] - mid.x, y = p[e + 1] - mid.y, z = p[e + 2] - mid.z; return [N / 2 + x / r * 60, N / 2 + (y * c + z * s) / r * 60, y * s - z * c]; }; const both = o.material.side !== X.T.FrontSide;
    for (let q = 0; q < n; q += 3) { const a = V(q), b = V(q + 1), d = V(q + 2), D = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]); if (Math.abs(D) < 1e-9 || (D > 0 && !both)) continue;   /* a side turned away is not drawn, as the card leaves it out */
      for (let j = Math.max(0, Math.ceil(Math.min(a[1], b[1], d[1]))); j <= Math.min(N - 1, Math.max(a[1], b[1], d[1])); j++) for (let i = Math.max(0, Math.ceil(Math.min(a[0], b[0], d[0]))); i <= Math.min(N - 1, Math.max(a[0], b[0], d[0])); i++) {
        const u = ((b[1] - d[1]) * (i - d[0]) + (d[0] - b[0]) * (j - d[1])) / D, w = ((d[1] - a[1]) * (i - d[0]) + (a[0] - d[0]) * (j - d[1])) / D; if (u < 0 || w < 0 || u + w > 1) continue; const h = u * a[2] + w * b[2] + (1 - u - w) * d[2]; if (h > near[j * N + i]) { near[j * N + i] = h; who[j * N + i] = k; } } } });
  if (!hair || !arm) return null; let n = 0; const by = (i, j, di, dj) => { for (let t = 1; t <= reach; t++) if (who[(j + dj * t) * N + i + di * t] === 1) return true; return false; };
  for (let j = reach; j < N - reach; j++) for (let i = reach; i < N - reach; i++) if (who[j * N + i] === 2 && by(i, j, 1, 0) && by(i, j, -1, 0) && by(i, j, 0, 1) && by(i, j, 0, -1)) n++; return n; }
const BUILDS = X => { const e = k => { const R = X.E.bodyRows('person').find(q => q.key === k); return R ? [R.min, R.max] : [1]; }, L = []; e('width').concat(0.8).forEach(width => e('head').concat(1).forEach(head => e('neckw').concat(1).forEach(neckw => L.push({ width, head, neckw }))));
  const N = NECKENDS(X); if (N.f[1] !== undefined) e('width').forEach(width => e('head').forEach(head => N.corners.filter(c => c.neckf).forEach(c => L.push(Object.assign({ width, head, neckw: e('neckw')[1] }, c))))); return L; };

const f2 = v => v === null || v === undefined ? 'nowhere' : v.toFixed(2);
/* the choices over his head and neck, and what each moves: its measure, and which way up it goes */
const lowest = V => { let j = 0; for (let y = 0; y < NY; y++) { for (let i = 0; i < NZ; i++) if (V.who[y * NZ + i] === 1 && zOf(i) > 0.55) return yOf(y); j = y; } return yOf(j); };
const MOVES = [
  ['neckw', 'his neck is no thicker', 0.05, S => S.neckHalf], ['neckl', 'his head stands no higher over his shoulders', 0.3, S => S.over], ['neckf', 'his neck is no thicker', 0.1, S => S.neckHalf],
  ['jaw', 'his jaw is no wider', 0.05, S => S.wide(-0.5)], ['chin', 'his chin is no lower', 0.06, S => -lowest(S.V)], ['cheeks', 'his cheekbones are no wider', 0.03, S => S.wide(-0.15)],
  ['crown', 'the top of his head is no higher', 0.05, S => S.top], ['skullw', 'his skull is no wider', 0.03, S => S.wide(0.35)], ['skulld', 'his skull goes no further back', 0.05, S => -skullBack(S.V)]];

/* only: what a planted fault is asked, so it is asked quickly: `faces`, and in `parts` s (standing), p (poses), b (his build), c (choices), h (his hair), t (his hair in every pose), w (what he wears), k (what it costs), n (his neck from behind and at the ends of its choices), o (whose neck is whose, and its slider's stops) */
function ask(X, say, only) { const has = q => !only || only.parts.includes(q); const bad = [], notes = [], P = m => bad.push(m);
  for (const face of only ? only.faces : FACES) { const W = WANT[face], on = 'the ' + face + ' head: ', { B, r } = make(X, { face }), V = side(X, B, r);
    if (!V || V.collar === null) { P(on + 'his skull, his neck, his shirt or his ears are missing, so nothing was measured'); continue; }
    const sb = skullBack(V), nb = neckBehind(V), st = napeStep(V), nt = napeTurn(V), off = V.ear[1] - V.shoulder, edges = [0.1, 0.15, 0.2].map(z => edgeAt(V, z)), chin = lowest(V);
    if (has('s')) {
    if (sb === null || Math.abs(-sb - W.back) > 0.035) P(on + 'the back of his skull stands ' + f2(sb === null ? null : -sb) + ' of a radius behind the middle of his head, where it stands ' + W.back.toFixed(2));
    if (nb > 0.01) P(on + 'seen from the side his neck stands out ' + f2(nb) + ' of a radius behind the back of his skull');
    if (Math.abs(off) > 0.06) P(on + 'his ear stands ' + f2(Math.abs(off)) + ' of a radius ' + (off > 0 ? 'in front of' : 'behind') + ' the middle of his shoulder, where it stands over it');
    if (edges.some(e => e === null)) P(on + 'no skin shows just in front of his ear, so his jaw\'s edge was not asked');
    else if (Math.max(...edges) > W.edge) P(on + 'his jaw still has an edge just in front of his ear: his skin turns under ' + Math.max(...edges).toFixed(0) + ' degrees at once, where it has faded to ' + W.edge + ' or less');
    if (st[0] > 0.07) P(on + 'there is a hard step at his nape: at ' + f2(-st[1]) + ' of a radius under the middle of his head his outline jumps ' + f2(st[0]) + ' of a radius, where it runs into his neck in one curve');
    if (nt[0] > 25) P(on + 'his skull meets his neck at a corner: ' + f2(-nt[1]) + ' of a radius under the middle of his head his outline turns ' + nt[0].toFixed(0) + ' degrees at once, where it runs into his neck in one curve');
    const moved = PROFILE[face].map(([y, z]) => [y, V.front[row(y)], z]).filter(q => q[1] === null || Math.abs(q[1] - q[2]) > 0.035);
    if (moved.length) P(on + 'his face from the side has changed: ' + moved.map(([y, a, b]) => 'at height ' + y + ' his skin stands ' + f2(a) + ' forward, not ' + f2(b)).join('; '));
    if (Math.abs(chin - W.chin) > 0.05) P(on + 'the lowest of his chin is ' + f2(-chin) + ' of a radius under the middle of his head, where it is ' + f2(-W.chin));
    const wide = [-0.4, -0.6].map(y => { let m = 0; for (let i = 0; i < NZ; i++) if (V.who[row(y) * NZ + i] === 1) m = Math.max(m, V.far[row(y) * NZ + i]); return m; });
    if (wide.some((w, i) => !(Math.abs(w - W.jaw[i]) <= 0.02))) P(on + 'his jaw is not his own: ' + wide.map((w, i) => w.toFixed(3) + ' of a radius wide to each side at ' + [0.4, 0.6][i] + ' under the middle of his head, where it is ' + f2(W.jaw[i])).join(', and '));
    const under = V.front[row(chin - 0.05)]; if (!(under !== null && under <= W.clear)) P(on + 'his neck fills the room under his chin: just below it his skin stands ' + f2(under) + ' of a radius forward, where it goes back to ' + W.clear + ' or less');
    const tint = { front: null, nape: null }; V.K.neck.forEach(m => { const c = m.geometry.attributes.color, p = drawn(X, m); if (c) for (let i = 0; i < c.count; i++) { const y = (p[3 * i + 1] - V.c.y) / r, z = (p[3 * i + 2] - V.c.z) / r, k = z > 0.05 ? 'front' : z < -0.25 ? 'nape' : ''; if (k && y < -0.8 && y > -1.15) tint[k] = Math.min(tint[k] === null ? 9 : tint[k], c.getY(i)); } });
    if (!(tint.nape !== null && tint.front !== null && tint.nape > 0.97 && tint.front < 0.94)) P(on + 'no shadow of his chin lies on his neck: its front is ' + f2(tint.front) + ' as bright as his skin and his nape ' + f2(tint.nape) + ', where the front is under 0.94 and his nape is his skin'); }
    notes.push(face + ': skull back ' + f2(-sb) + ', ear ' + f2(off) + ' off his shoulder, edge ' + (edges.includes(null) ? '-' : Math.max(...edges).toFixed(0)) + ', nape ' + f2(st[0]) + ' and ' + nt[0].toFixed(0) + ' degrees' + ', chin ' + f2(-chin));

    /* 7: his neck in every pose. Where its points stood at rest says which are its top (hidden in his skull) and which its foot (hidden in his collar) */
    const T = X.T, inv = o => o.matrixWorld.clone().invert(), v = new T.Vector3();
    const stood = B => { const J0 = B.userData.joints, rest = partsOf(B).neck.map(m => { const p = drawn(X, m), top = [], foot = []; let hi = -9, lo = 9; for (let i = 1; i < p.length; i += 3) { hi = Math.max(hi, p[i]); lo = Math.min(lo, p[i]); }
      for (let i = 0; i < p.length; i += 3) { v.set(p[i], p[i + 1], p[i + 2]); if (p[i + 1] > hi - 0.12 * r) top.push([i, v.clone().applyMatrix4(inv(J0.head))]); if (p[i + 1] < lo + 0.12 * r) foot.push([i, v.clone().applyMatrix4(inv(J0.neck))]); } return { top, foot, hi, lo }; });
      return [rest, rest.reduce((a, q, i) => q.hi > rest[a].hi ? i : a, 0), rest.reduce((a, q, i) => q.lo < rest[a].lo ? i : a, 0)]; }, [rest, iTop, iFoot] = stood(B);
    if (has('p')) for (const nk of [{}].concat(only ? [] : NECKENDS(X).corners.filter(c => c.neckf !== undefined && (c.neckl < 1) === !!c.neckf))) for (const pose of POSES) { const Q = make(X, Object.assign({ face }, nk), pose), VQ = side(X, Q.B, Q.r), J = Q.B.userData.joints, at = on + (nk.neckl ? 'length ' + nk.neckl + ', thickening ' + nk.neckf + ', ' : '') + pose[0] + ', '; if (!VQ || VQ.collar === null) { P(at + 'his head or his neck is missing'); continue; }
      const off = (list, m, j) => { const p = drawn(X, m), M = inv(j); return Math.max(...list.map(([i, w]) => v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(M).distanceTo(w))) / r; };
      const [rs, it, jf] = nk.neckl ? stood(make(X, Object.assign({ face }, nk)).B) : [rest, iTop, iFoot], a = off(rs[it].top, VQ.K.neck[it], J.head), b = off(rs[jf].foot, VQ.K.neck[jf], J.neck);
      if (a > 0.02) P(at + 'the top of his neck stays ' + f2(a) + ' of a radius behind when his head moves, where it goes with his head');
      if (b > 0.02) P(at + 'the foot of his neck moves ' + f2(b) + ' of a radius in his collar, where it stays with his body');
      /* from behind, at each height over his collar, skin or shirt goes on for a whole neck's width before any daylight: a crack between neck and head cuts it short, and the open space under his chin does not */
      let hole = null; for (let j = VQ.collar + 2; j < row(-0.3); j++) { let i = 0; while (i < NZ && !VQ.who[j * NZ + i]) i++; let n = 0; while (i + n < NZ && VQ.who[j * NZ + i + n]) n++; if (n * D < 0.3) hole = [yOf(j), n * D]; }
      if (hole !== null) P(at + 'daylight shows through his neck: ' + f2(-hole[0]) + ' of a radius under the middle of his head only ' + f2(hole[1]) + ' of it holds together'); }

    /* 16: his neck and his shirt, on every build */
    if (has('b')) for (const b of BUILDS(X)) { const Q = make(X, Object.assign({ face }, b)), G = shirtOf(X, Q.B, Q.r), end = on + 'width ' + b.width + ', head ' + b.head + ', neck ' + b.neckw + (b.neckl ? ', length ' + b.neckl + ', thickening ' + b.neckf : '') + ': '; if (!G) { P(end + 'his shirt is not there, so where his neck goes was not asked'); continue; }
      const N = partsOf(Q.B).neck.map(m => drawn(X, m)); let lo = Infinity, foot = -9, skin = null; N.forEach(p => { for (let i = 1; i < p.length; i += 3) lo = Math.min(lo, p[i]); });
      N.forEach(p => { for (let i = 0; i < p.length; i += 3) { const d = G.out(p[i], p[i + 1], p[i + 2]), u = G.down(p[i], p[i + 1], p[i + 2]); if (p[i + 1] < lo + 0.02 * Q.r) foot = Math.max(foot, d); if (d > 0 && (skin === null || u > skin)) skin = u; } });
      /* and between its points: its rings are far apart in his collar, so each edge of its skin is asked along its length */
      partsOf(Q.B).neck.forEach((m, k) => { const p = N[k], g = m.geometry.index; for (let q = 0; q < g.count; q += 3) for (let e = 0; e < 3; e++) { const a = 3 * g.getX(q + e), b = 3 * g.getX(q + (e + 1) % 3);
        for (let t = 0.1; t < 0.95; t += 0.1) { const w = [0, 1, 2].map(n => p[a + n] + (p[b + n] - p[a + n]) * t), u = G.down(...w); if (u > skin && G.out(...w) > 0) skin = u; } } });
      if (!(foot <= -0.03)) P(end + 'the foot of his neck comes out of his shirt: it stands ' + f2(foot) + ' of a radius outside it, where it ends inside');
      else if (skin === null || skin > NECKLOW) P(end + 'his neck lies on the outside of his shirt down to ' + f2(skin) + ' of a radius under its top, where it goes into it within ' + NECKLOW);
      /* the light body's: what stands out of its shirt from 0.05 under the shirt's top (0.07 is the plain neck of before at its longest), and none of its underside */
      const Lt = make(X, Object.assign({ face }, b), null, null, 'lightMake'), LG = shirtOf(X, Lt.B, Lt.r); let most = null, under = null; if (LG) partsOf(Lt.B).neck.forEach(m => { const p = drawn(X, m), n = m.geometry.attributes.normal; for (let i = 0; i < p.length; i += 3) { const d = LG.out(p[i], p[i + 1], p[i + 2]);
        if (LG.down(p[i], p[i + 1], p[i + 2]) > 0.05) most = Math.max(most === null ? -9 : most, d); if (n.getY(i / 3) < -0.05) under = Math.max(under === null ? -9 : under, d); } });
      if (!(most !== null && most <= 0.07)) P(end + 'the light body\'s neck lies on the outside of its shirt: under its top it stands ' + f2(most) + ' of a radius out of it, where it goes into it');
      else if (!(under !== null && under <= 0.02)) P(end + 'the foot of the light body\'s neck shows over its shirt: its underside stands ' + f2(under) + ' of a radius out of it, where it ends inside'); }

    /* 8: each choice at its two ends */
    if (has('c')) for (const [key, words, least, get] of MOVES) { if (only && only.key && only.key !== key) continue; const R = X.E.bodyRows('person').find(q => q.key === key); if (!R) { P('the choice "' + key + '" is gone from the table of the body\'s choices'); continue; }
      if (R.needs === 'jaw' && face === 'round') continue;
      const [lo, hi] = [R.min, R.max].map(val => { const Q = make(X, Object.assign({ face, neckf: key === 'neckl' ? 0 : undefined }, { [key]: val })), VQ = side(X, Q.B, Q.r), end = on + 'with its choice "' + key + '" at ' + val + ', ';
        if (!VQ || VQ.collar === null) { P(end + 'his head or his neck is missing'); return null; }
        const n2 = neckBehind(VQ), s2 = napeStep(VQ); if (n2 > 0.01) P(end + 'his neck stands out ' + f2(n2) + ' of a radius behind the back of his skull'); if (s2[0] > 0.09) P(end + 'there is a hard step at his nape: his outline jumps ' + f2(s2[0]) + ' of a radius');
        const wide = y => { let m = 0; for (let j = row(y) - 1; j <= row(y) + 1; j++) for (let i = 0; i < NZ; i++) if (VQ.who[j * NZ + i] === 1) m = Math.max(m, VQ.far[j * NZ + i]); return m; };
        let top = null; for (let j = NY - 1; j >= 0 && top === null; j--) if (VQ.back[j] !== null) top = yOf(j);
        let half = 0; for (let j = VQ.collar + 2; j < VQ.collar + 5; j++) for (let i = 0; i < NZ; i++) if (VQ.who[j * NZ + i] === 2) half = Math.max(half, VQ.far[j * NZ + i]);
        return get({ V: VQ, wide, top, neckHalf: half, over: (VQ.c.y - Q.B.userData.joints.shoulder_l.getWorldPosition(new T.Vector3()).y) / Q.r }); });
      if (lo !== null && hi !== null && !(hi - lo >= least)) P(on + 'with its choice "' + key + '" at its most and not its least, ' + words + ': it moves ' + f2(hi - lo) + ' of a radius, where it moves ' + least + ' or more'); }
    /* 10 to 12: his hair */
    if (has('h')) { const worn = style => { const Q = make(X, { face }, null, { style }); return pieces(X, Q.B, Q.r, 'hair'); };
      for (const [style, most] of APART) { const L = worn(style); if (!L.length) { P(on + 'the hair "' + style + '" is not there'); continue; }
        const w = Math.max(...L.map(l => Math.min(...l.map(q => q[3])))); if (!(w <= most)) P(on + 'a piece of the hair "' + style + '" floats: the nearest of it stands ' + f2(w) + ' of a radius off his skin, where it starts on his head');
        if (FALLS.includes(style)) { let wide = 0, back = 0; L.forEach(l => l.forEach(([x, y, z]) => { if (y < -1.2) { wide = Math.max(wide, Math.abs(x)); back = Math.max(back, -z); } }));
          if (!wide) P(on + 'the hair "' + style + '" does not reach his back');
          if (wide > 1.2) P(on + 'the hair "' + style + '" flares out where it falls: ' + f2(wide) + ' of a radius to each side at his back, where it is 1.20 at most');
          if (back > 1.05) P(on + 'the hair "' + style + '" stands off his back: it reaches ' + f2(back) + ' of a radius behind the middle of his head, where it lies within 1.05'); } }
      let low = null; worn('cap').forEach(l => l.forEach(([x, y, z, o]) => { if (Math.abs(x) < 0.25 && z < -0.2 && o > -0.005) low = low === null ? y : Math.min(low, y); }));
      if (low === null || Math.abs(low + 0.42) > 0.07) P(on + 'behind, his short hair ends ' + f2(low === null ? null : -low) + ' of a radius under the middle of his head, where it comes down to 0.42'); }

    /* 17: the hair that falls, in every pose: each of its points that lies behind him under his shirt's top as he stands, and where it is then */
    if (has('t')) for (const nk of [{}].concat(only ? [] : NECKENDS(X).corners.filter(c => c.neckf !== undefined && (c.neckl < 1) === !!c.neckf))) for (const style of FALLS) { const hairOf = pose => { const Q = make(X, Object.assign({ face }, nk), pose, { style }), L = []; Q.B.traverse(o => { if (o.isMesh && o.visible && o.userData.wears === 'hair') L.push(drawn(X, o)); }); return { L, G: shirtOf(X, Q.B, Q.r) }; };
      const S = hairOf(null), at = [], a3 = (p, i) => [p[i], p[i + 1], p[i + 2]]; if (S.G) S.L.forEach((p, k) => { for (let i = 0; i < p.length; i += 3) { const d = S.G.out(...a3(p, i)); if (S.G.down(...a3(p, i)) > 0 && S.G.behind(...a3(p, i)) && d > 0) at.push([k, i, d]); } });
      if (at.length < 100) { P(on + 'the hair "' + style + '" has ' + at.length + ' points behind his shirt, so whether it stays there was not asked'); continue; }
      for (const pose of POSES) { const Q = hairOf(pose); let n = 0, deep = 0, off = 0; at.forEach(([k, i, d0]) => { const d = Q.G.out(...a3(Q.L[k], i)); if (d < -0.02) n++; deep = Math.max(deep, -d); off = Math.max(off, d - d0); });
        if (n) P(on + pose[0] + ', his shirt comes through the hair "' + style + '" on his back: ' + n + ' of its ' + at.length + ' points there are inside his shirt, the furthest ' + f2(deep) + ' of a radius');
        if (off > 0.35) P(on + pose[0] + ', the hair "' + style + '" swings ' + f2(off) + ' of a radius off his back, where it stays on it'); } }

    /* 21 to 24: his neck from straight behind, and at the ends of its two choices */
    if (has('n')) { const N = NECKENDS(X), seen = {}, of = b => { const k = b.neckl + ' ' + b.neckf; if (!(k in seen)) { const Q = make(X, Object.assign({ face }, b)); seen[k] = behind(X, Q.B, Q.r); } return seen[k]; }, tall = 0.99 - W.chin, was = of({ neckl: 1, neckf: 0 });
      if (!was) P(on + 'from behind his skull, his neck or his shirt is missing, so nothing was measured');
      else { if (Math.abs(was.seen - W.seen) > 0.03) P(on + 'at a length of 1 his neck is not the one it was: from behind ' + f2(was.seen) + ' of a radius of it shows between his hair and his collar, where ' + W.seen.toFixed(2) + ' did');
        const Q = make(X, { face, neckl: 1, neckf: 0 }), thin = slim(X, Q.B, Q.r), H = make(X, { face, neckl: 1, neckf: 0 }, null, { style: 'cap', wear: ['hoodie'] }), up = hoodUp(X, H.B, H.r);
        if (Math.abs(thin - W.waist) > 0.006) P(on + 'with no thickening his neck is not the one it was: from behind it stands ' + thin.toFixed(3) + ' of a radius to each side at its narrowest, where it stood ' + W.waist.toFixed(3));
        if (!(up !== null && Math.abs(up - W.hood) <= 0.01)) P(on + 'at a length of 1 a raised hood is not the one it was: behind, four rings up, it stands ' + (up === null ? 'nowhere' : up.toFixed(3) + ' of a radius over its foot') + ', where it stood ' + W.hood.toFixed(3));
        notes.push(face + ', from behind: his neck shows ' + (was.seen / tall * 100).toFixed(0) + ' % of his head\'s height at a length of 1, half ' + thin.toFixed(3) + ' wide, a hood\'s cloth ' + f2(up) + ' over its foot'); }
      for (const k of ['neckl', 'neckf']) { const R = X.E.bodyRows('person').find(q => q.key === k); if (!R) P('the choice "' + k + '" is gone from the table of the body\'s choices'); else if (R.needs) P(on + 'the choice "' + k + '" is not every head\'s: it asks for "' + R.needs + '"'); }
      if (N.f[0] !== undefined) { for (const neckf of N.f) { const [a, b] = N.l.map(neckl => of({ neckl, neckf })), at = on + 'thickening ' + neckf + ': '; if (!a || !b) { P(at + 'his neck does not show from behind at an end of its length'); continue; }
          if (!(a.seen <= tall / 3)) P(at + 'at its shortest his neck still shows ' + (a.seen / tall * 100).toFixed(0) + ' % of his head\'s height behind, where a real one shows a third at most');
          if (!(b.seen - a.seen >= 0.28)) P(at + 'seen from behind his neck is no longer at its longest than at its shortest: by ' + f2(b.seen - a.seen) + ' of a radius, where it is 0.28 or more'); }
        for (const neckl of N.l) { const [a, b] = N.f.map(neckf => of({ neckl, neckf })), at = on + 'length ' + neckl + ': '; if (!a || !b) { P(at + 'his neck does not show from behind at an end of its thickening'); continue; }
          if (!(b.waist - a.waist >= 0.12)) P(at + 'seen from behind the thickening does not thicken his neck: at its narrowest by ' + f2(b.waist - a.waist) + ' of a radius to each side, where it is 0.12 or more');
          if (!(b.under - b.waist >= 0.04)) P(at + 'the thickening does not run toward his head: under his skull his neck is ' + f2(b.under - b.waist) + ' of a radius wider to each side than at its narrowest, where it is 0.04 or more');
          if (b.narrows > 0.021) P(at + 'on its way up into his skull his thickened neck draws in again, by ' + f2(b.narrows) + ' of a radius'); }
        for (const width of [0.6, 0.7]) for (const more of [{}, { head: 1.2, neckw: 1.3 }]) for (const neckl of [0.3, 1]) for (const neckf of [0.7, 1]) { const Q = make(X, Object.assign({ face, width, neckl, neckf }, more)), m = pinch(X, Q.B, Q.r);
          if (!(m <= 0.015)) P(on + 'length ' + neckl + ', thickening ' + neckf + ', width ' + width + (more.head ? ', his head and his neck at their biggest' : '') + ': his thickened neck bulges under his skull and pinches at his collar: on its way down it starts to narrow faster again, by ' + f2(m) + ' of a radius over a twentieth of one, where it narrows less and less'); }
        if (face === 'round') { const Q = make(X, { face, neckl: 0.3, neckf: 0.7 }), m = spots(X, Q.B, Q.r); if (!(m <= 0.14)) P(on + 'length 0.3, thickening 0.7: the light on his thickened neck breaks into spots under his ear: from one point to the next it turns ' + m.toFixed(3) + ' unevenly, where it is 0.14 at most'); }
        for (const c of N.corners) for (const width of [0.6, 1.35]) { const b = Object.assign({ face, width }, c), at = on + 'length ' + c.neckl + ', thickening ' + c.neckf + ', width ' + width + ': ';
          let F = null; for (const pose of [null, POSES[6]]) { const Q = make(X, b, pose), G = shirtOf(X, Q.B, Q.r), sk = partsOf(Q.B).skull, p = drawn(X, sk), M = Q.B.userData.joints.head.matrixWorld.clone().invert(), v = new X.T.Vector3(); let deep = null; F = F || Q;
            for (let i = 0; i < p.length; i += 3) { v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(M); if (v.z / Q.r > 0.45 && v.y < 0.7 * Q.r) { const d = -G.out(p[i], p[i + 1], p[i + 2]); if (deep === null || d > deep) deep = d; } }
            if (!(deep !== null && deep <= 0)) P(at + (pose ? pose[0] + ', ' : '') + 'his chin goes ' + f2(deep) + ' of a radius into his shirt, where it stays out of it'); }
          const Q = make(X, b, null, { style: 'cap', wear: ['hoodie'] }); let foot = null, low = 9; Q.B.traverse(m => { if (foot !== null || !m.isMesh || m.userData.wears !== 'hood') return; const p = drawn(X, m), n = 37; foot = 9; for (let i = p.length - 3 * n; i < p.length; i += 3) foot = Math.min(foot, p[i + 1] / Q.r); for (let i = 0; i < p.length; i += 3) low = Math.min(low, p[i + 1] / Q.r); });
          if (foot === null || foot - low > 0.02) P(at + 'behind, the raised hood hangs ' + f2(foot === null ? null : foot - low) + ' of a radius down through its own collar, so its lining shows there');
          const Lt = make(X, b, null, null, 'lightMake'), hy = q => { let m = null; q.B.traverse(o => { if (m === null && o.isMesh && o.parent.name === 'head' && o.userData.wears === 'skin') m = new X.T.Box3().setFromObject(o).max.y / q.r; }); return m; };
          if (!(Math.abs(hy(Lt) - hy(F)) <= 0.14)) P(at + 'the light body\'s head stands ' + f2(Math.abs(hy(Lt) - hy(F))) + ' of a radius off his, where it follows the length of his neck'); }
        const lw = N.f.map(neckf => { const q = make(X, { face, neckf }, null, null, 'lightMake'), b = new X.T.Box3().setFromObject(partsOf(q.B).neck[0]); return (b.max.x - b.min.x) / 2 / q.r; });
        if (!(lw[1] - lw[0] >= 0.12)) P(on + 'the light body\'s neck does not follow the thickening: it is ' + f2(lw[1] - lw[0]) + ' of a radius wider to each side, where it is 0.12 or more');
        const own = make(X, { face, neckl: 1, neckf: N.f[1] }), his = slim(X, own.B, own.r); if (!(lw[1] <= his + 0.03)) P(on + 'the light body\'s neck is wider than his own at its thickest: ' + f2(lw[1]) + ' of a radius to each side, where his is ' + f2(his)); }
      /* 27 */
      for (const style of FALLS) for (const neckf of N.f) { const Q = make(X, { face, neckl: N.l[1], neckf }, null, { style }), n = seenIn(X, Q.B, Q.r, m => m.parent.name === 'neck' && m.userData.wears === 'skin', 0, 30);
        if (n === null) P(on + 'his neck or the hair "' + style + '" is not there to ask whether one shows through the other'); else if (n > 4) P(on + 'at his longest neck, thickening ' + neckf + ', it shows through the hair "' + style + '" behind: ' + n + ' spots of it are seen with hair all round them'); } }

    /* 25 and 26: whose neck is whose, and the stops of its length's slider, where it starts and at another start */
    if (has('o')) for (const [start, Z] of [[null, X], [{ neckl: 0.4, neckf: 0.6 }, null]]) { let E = Z; try { E = E || X.starting(start); } catch (e) { P(on + String(e && e.message || e)); continue; }
      const row = k => E.E.bodyRows('person').find(q => q.key === k), L = row('neckl'), F = row('neckf'), at = on + (start ? 'where a neck starts at ' + JSON.stringify(start) + ', ' : ''), of = b => { const c = E.E.bodyChoicesOf(Object.assign({ face }, b)); return [c.neckl, c.neckf]; };
      if (!L || !F) { P(at + 'his neck has no choice of length or of thickening, so whose neck is whose was not asked'); continue; }
      const asks = (what, b, l, f) => { const g = of(b); if (g[0] !== l || g[1] !== f) P(at + what + ' comes out with a length of ' + g[0] + ' and a thickening of ' + g[1] + ', where it has ' + l + ' and ' + f); };
      const S = start || { neckl: L.def, neckf: F.def }; asks('a new character', {}, S.neckl, S.neckf);
      for (const v of [0.6, 1, 1.5]) asks('a look saved before the thickening, with ' + v + ' for a length its head ' + (face === 'round' ? 'never offered' : v === 1 ? 'never moved' : 'was given'), { neckl: v }, face === 'round' || v === 1 ? S.neckl : v, S.neckf);
      for (const v of [L.min, 1, L.max]) asks('a look saved since, with a length of ' + v + ' and no thickening,', { neckl: v, neckf: 0 }, v, 0);
      const h = []; for (let i = 0; i <= Math.round((L.max - L.min) / L.step); i++) { const q = make(E, { face, neckl: +(L.min + i * L.step).toFixed(4), neckf: 0 }, null, null, 'lightMake'); h.push((q.B.userData.joints.head.getWorldPosition(new E.T.Vector3()).y - q.B.userData.joints.neck.getWorldPosition(new E.T.Vector3()).y) / q.r); }
      const d = h.slice(1).map((v, i) => v - h[i]), a = Math.min(...d), b = Math.max(...d); if (!(a > 0.01 && b - a < 0.002)) P(at + 'the stops of the slider of his neck\'s length do not move his head alike: one by ' + a.toFixed(3) + ' of a radius and another by ' + b.toFixed(3)); }

    /* 20: the hair that falls and his arms, seen from behind and above as he walks */
    if (has('a')) for (const style of FALLS) for (const width of [0.6, 1]) for (const at of STRIDE) { const Q = make(X, { face, width }, ['', () => {}, at], { style }), n = sleevesIn(X, Q.B, Q.r);
      if (n === null) P(on + 'his arms or the hair "' + style + '" are not there to ask whether they pass one another');
      else if (n) P(on + 'width ' + width + ', walking, his arm swings out through the hair "' + style + '" on his back: ' + n + ' spots of his sleeve are seen with hair all round them'); }

    /* 13 to 15: what he wears, and the light body */
    if (has('w')) { const far = (L, up) => { let m = null; L.forEach(l => l.forEach(q => { if (q[1] > up && (m === null || -q[2] > m)) m = -q[2]; })); return m; };
      for (const [what, look, wears, up, room] of [['the hard hat', { style: 'cap', hat: 'hard' }, 'hat', 0.25, 0.3], ['the hood, up,', { style: 'cap', wear: ['hoodie'] }, 'hood', -0.2, 0.35]]) { const Q = make(X, { face }, null, look), o = far(pieces(X, Q.B, Q.r, wears), up);
        Q.B.traverse(m => { if (m.isMesh && m.userData.wears === 'hair') m.visible = true; }); const h = far(pieces(X, Q.B, Q.r, 'hair').concat(pieces(X, Q.B, Q.r, 'skin')), up);
        if (o === null) { P(on + what + ' is not on his head'); continue; }
        if (o < h - 0.01) P(on + what + ' leaves the back of his head out: it reaches ' + f2(o) + ' of a radius behind the middle of his head, and his hair ' + f2(h)); else if (o > h + room) P(on + what + ' does not follow the back of his head: it stands ' + f2(o - h) + ' of a radius off it, where it stands within ' + room); }
      const Q = make(X, { face }, null, { style: 'cap', wear: ['hoodie'] }), cloth = []; Q.B.traverse(m => { if (m.isMesh && m.userData.wears === 'hood') { const p = drawn(X, m); for (let i = 0; i < p.length; i += 3) cloth.push([p[i] / Q.r, p[i + 1] / Q.r, p[i + 2] / Q.r]); } });
      if (cloth.length) { /* the cloth is made in rings round his head, from its peak (every point of the first ring) to its foot: how far each stands to his sides, behind */
        let n = 1; while (n < cloth.length && Math.hypot(cloth[n][0] - cloth[0][0], cloth[n][1] - cloth[0][1], cloth[n][2] - cloth[0][2]) < 1e-3) n++; const wide = []; for (let k = 0; n > 4 && k + n <= cloth.length / 2; k += n) wide.push(Math.max(0, ...cloth.slice(k, k + n).filter(q => q[2] < 0).map(q => Math.abs(q[0]))));
        const low = wide.slice(-10), out = low[low.length - 1] - Math.min(...low); if (low.length < 10 || !(out <= 0.02)) P(on + 'a rim of his collar shows under the raised hood behind: its foot stands ' + f2(out) + ' of a radius out of the hood to each side, where the hood comes down to it'); }
      const Lt = make(X, { face }, null, { style: 'cap' }, 'lightMake'), L = new X.T.Box3(); let ball = null; Lt.B.traverse(m => { if (m.isMesh && m.parent.name === 'head' && m.userData.wears === 'skin') ball = m; });
      if (!ball) P(on + 'the light body has no head'); else { L.setFromObject(ball); const full = new X.T.Box3().setFromObject(V.K.skull), d = [['its top', L.max.y - full.max.y], ['its back', L.min.z - full.min.z], ['its face', L.max.z - full.max.z]].filter(q => Math.abs(q[1]) / r > 0.14);
        if (d.length) P(on + 'the light body\'s head is not where his is: ' + d.map(q => q[0] + ' ' + f2(Math.abs(q[1]) / r) + ' of a radius away').join(', ')); } } }

  /* 9: what it costs */
  if (has('k')) { const body = { face: 'square', jaw: 1.1, chin: 0.95 }, n0 = X.count.pow; make(X, body); const one = X.count.pow - n0; make(X, body); const two = X.count.pow - n0 - one;
    if (one > 220000) P('working out a head not seen before takes ' + one + ' powers, where it takes 220000 at most: his body is slow to make');
    if (two > 30000) P('a head already worked out is worked out again: the same body made a second time takes ' + two + ' powers, where it takes 30000 at most');
    const N = partsOf(make(X, { face: 'square' }).B).neck.reduce((s, m) => s + m.geometry.attributes.position.count, 0); if (N > 800) P('his neck is ' + N + ' points, where 800 are enough to look smooth');
    notes.push('a new head ' + one + ' powers, the same again ' + two + '; his neck ' + N + ' points'); }
  if (say) notes.forEach(n => say(n)); return bad; }

/* every point of dressed people nobody changed, and its light's direction, in this tree and at a git ref: what differs, one line a person */
const DRESSED = [{}, { style: 'cap' }, { style: 'long' }, { style: 'braids' }, { style: 'mullet' }, { style: 'cap', hat: 'hard' }, { style: 'cap', wear: ['hoodie'] }, { style: 'cap', wear: ['jacket'] }, { style: 'cap', outfit: 'formal', body: { beard: 'beard' } }, { style: 'cap', body: { width: 0.6, neckw: 1.3, head: 1.2 } },
  /* and people saved before the thickening, a length of neck in their look: the round head never drew it, and the others keep theirs */
  { style: 'cap', body: { neckl: 1.5 } }, { style: 'cap', body: { neckl: 0.6 } }];
/* what the older engine never learned to make of a person (LEARNED, test/lib/unread.js) is let off and named; beside one from before everybody's shorter neck, this one's people start with the neck of then */
function same(X, O, say, ref) { const bad = [], news = unlearned(O.text, X.text); if (!O.text.includes('NECKSTART') && X.text.includes('NECKSTART')) { X = X.starting({ neckl: 1, neckf: 0 }); if (say) say('the engine at ' + ref + ' is from before everybody\'s shorter neck, so this one\'s people are made with the neck of then'); }
  news.filter(r => r.parts).forEach(r => { if (say) say('NOT ASKED, the engine at ' + ref + ' not knowing ' + r.what + ': those parts of a person; the rest of him is'); });
  let n = 0; for (const maker of ['bodyMake', 'lightMake']) for (const face of FACES) for (const look of DRESSED) for (const pose of [POSES[0], POSES[1], POSES[6]]) { const [a, b] = [X, O].map(E => { const l = [], lk = Object.assign({}, look); delete lk.body; make(E, Object.assign({ face }, look.body), pose, lk, maker).B.traverse(m => { if (m.isMesh && m.geometry.attributes.normal && !letOff(news, (m.userData.wears || '?') + ' on ' + (m.parent && m.parent.name), '')) { l.push(drawn(E, m), m.geometry.attributes.normal.array); if (m.geometry.attributes.color) l.push(m.geometry.attributes.color.array); } }); return l; });
    let far = a.length === b.length && a.length > (maker === 'bodyMake' ? 25 : 12) ? 0 : Infinity; a.forEach((p, i) => { if (!b[i] || b[i].length !== p.length) far = Infinity; else for (let k = 0; k < p.length; k++) { far = Math.max(far, Math.abs(p[k] - b[i][k])); if (p[k] !== p[k] || b[i][k] !== b[i][k]) far = Infinity; } if (far < Infinity) n += p.length / 3; });
    if (!(far <= 1e-6)) bad.push('the ' + face + ' head, ' + pose[0] + ', ' + JSON.stringify(look) + (maker === 'lightMake' ? ', the light body' : '') + ': he is not drawn as before: the furthest number of his moved by ' + far); }
  if (say) say(n + ' points and directions of dressed people compared'); return bad; }

module.exports = { ask: (dir, say) => ask(engineOf(dir || ROOT), say) };
/* every fault, planted alone in the engine's text and never on disk: [what it is, the text it replaces, the text it puts there, a word
   of the sentence it must turn red, what is asked of it] */
const PLANTS = [
  ['the round skull goes back as a ball does', 'up:0.16,back:-0.526', 'up:0.16,back:-0.9', 'the back of his skull stands', ['round'], 's'],
  ['his neck stands behind his skull', 'foot:-0.11,top:0.02', 'foot:-0.11,top:-0.4', 'behind the back of his skull', ['oval'], 's'],
  ['his head is set forward of his neck', 'const HEADALL=Object.freeze({fwd:0.03', 'const HEADALL=Object.freeze({fwd:0.25', 'the middle of his shoulder', ['round'], 's'],
  ['his ear is not drawn in with his skull', 'ez=HF.inn((REAL?-0.12:-0.1)-(C.earback-1)*0.5)+HEADALL.ear', 'ez=(REAL?-0.12:-0.1)-(C.earback-1)*0.5', 'the middle of his shoulder', ['round'], 's'],
  ['his jaw keeps its edge to his ear', 'fade0:0.42,fade:0.3', 'fade0:0.42,fade:0', 'his jaw still has an edge', ['round'], 's'],
  ['his skull meets his neck at a step', 'nape:0.5,chin:0.12', 'nape:0.02,chin:0.12', 'his skull meets his neck at a corner', ['oval'], 's'],
  ['his cheeks fall in', '[-0.05,0.95],[-0.4,0.96]', '[-0.05,0.85],[-0.4,0.86]', 'his face from the side has changed', ['oval'], 's'],
  ['the oval chin hangs low', 'gon:-0.54,chin:-0.93', 'gon:-0.54,chin:-1.08', 'the lowest of his chin', ['oval'], 's'],
  ['the square head has the oval one\'s jaw', 'def:0.7,', 'def:0.3,', 'his jaw is not his own', ['square'], 's'],
  ['no shadow under his chin', 'sink:-0.75,shade:0.35', 'sink:-0.75,shade:0', 'no shadow of his chin', ['oval'], 's'],
  ['his neck runs up to his chin', 'nape:0.5,chin:0.12', 'nape:0.5,chin:0.5', 'fills the room under his chin', ['round'], 's'],
  ['his neck is as thick in his collar on a narrow body as on a wide one', 'room:0.82', 'room:9', 'the foot of his neck comes out of his shirt', ['round'], 'b'],
  ['his neck lies on the back of a narrow shirt before it goes in', 'return foot+(N.top-foot)*t;', 'return foot-0.25*hsm(-hy-0.35,-hy-0.1,y)+(N.top-foot)*t;', 'his neck lies on the outside of his shirt', ['oval'], 'b'],
  ['the light body\'s neck answers no narrow body', 'room=NECK.room*td/r+NECK.foot*0.6', 'room=9', 'the light body\'s neck lies on the outside', ['round'], 'b'],
  ['long hair hangs from his head alone', 'HAIRFALL=[-0.45,-1.2]', 'HAIRFALL=[-9,-10]', 'his shirt comes through the hair "long"', ['round'], 't'],
  ['long hair leaves his arms no room to swing', 'Math.min(el,ay-y))+0.17)', 'Math.min(el,ay-y))-0.1)', 'his arm swings out through the hair "long"', ['oval'], 'a'],
  ['the mullet hangs from his head alone', 'HAIRFALL=[-0.45,-1.2]', 'HAIRFALL=[-9,-10]', 'the hair "mullet" swings', ['oval'], 't'],
  ['the top of his neck does not follow his head', 'jw[4*i]=1-N.top[i];jw[4*i+1]=N.top[i];', 'jw[4*i]=1;jw[4*i+1]=0;', 'the top of his neck stays', ['round'], 'p'],
  ['the foot of his neck follows his head', 'w=hsm(-hy+0.12,-0.72,y)', 'w=1', 'the foot of his neck moves', ['round'], 'p'],
  ['his neck stops short of his skull', 'rings:Object.freeze([-0.2,-0.3,-0.4,-0.48,-0.56,-0.64,-0.72,-0.8,-0.88,-0.96,-1.05])', 'rings:Object.freeze([-1.1])', 'daylight shows through his neck', ['round'], 'p'],
  ['his neck answers no thickness', 'const S=H.S,N=NECK,val=H.val,nw=S.neckw*nk', 'const S=H.S,N=NECK,val=H.val,nw=S.neckw', 'his neck is no thicker', ['round'], 'c', 'neckw'],
  ['his neck answers no length', 'return S===HEADSET.round?ROUNDNECK+0.25*(n-1):0.25*n+S.lift;', 'return S===HEADSET.round?ROUNDNECK+0.25*(n-1):0.25+S.lift;', 'stands no higher over his shoulders', ['oval'], 'c', 'neckl'],
  ['the round head answers no length', 'ROUNDNECK+0.25*(n-1)', 'ROUNDNECK', 'stands no higher over his shoulders', ['round'], 'c', 'neckl'],
  ['the round head answers no length, from behind', 'ROUNDNECK+0.25*(n-1)', 'ROUNDNECK', 'at its shortest his neck still shows', ['round'], 'n'],
  ['a length of 1 is not the neck that was', 'ROUNDNECK+0.25*(n-1)', 'ROUNDNECK+0.25*(n-1.3)', 'at a length of 1 his neck is not the one it was', ['round'], 'n'],
  ['his neck is thicker where nobody asked', 'nw=S.neckw*nk,', 'nw=S.neckw*nk*1.03,', 'with no thickening his neck is not the one it was', ['oval'], 'n'],
  ['the thickening is not read', 'return nw+(fw-nw)*t+ca+(sa-ca)*u*u;', 'return nw+(fw-nw)*t;', 'the thickening does not thicken his neck', ['round'], 'n'],
  ['the thickening is one width all the way up', 'waist:0.2,head:0.46', 'waist:0.3,head:0', 'does not run toward his head', ['round'], 'n'],
  ['the thickening draws in again under his skull', 'ca+(sa-ca)*u*u;', 'ca+0.3*hsm(-1.05,-0.95,y)*hsm(-0.75,-0.85,y);', 'draws in again', ['round'], 'n'],
  ['the round head has no length of neck again', 'def:NECKSTART.neckl,group:"neck"}', 'def:NECKSTART.neckl,group:"neck",needs:"jaw"}', 'is not every head\'s', ['round'], 'n', null, 'engine.js'],
  ['his neck may be so short his chin sinks', '{key:"neckl",kind:"measure",min:0.2', '{key:"neckl",kind:"measure",min:-0.6', 'his chin goes', ['oval'], 'n', null, 'engine.js'],
  ['the hood goes down through its collar on a short neck', 'p.y+=M.sunk*low(th);', '', 'the raised hood hangs', ['round'], 'n'],
  ['the light body answers no length', 'up=neckUp(S,C)*r', 'up=neckUp(S,{})*r', 'the light body\'s head stands', ['round'], 'n'],
  ['the light body answers no thickening', 'S.neckw+nf*NECK.far', 'S.neckw', 'the light body\'s neck does not follow', ['round'], 'n'],
  ['a thickened neck has no room in a narrow shirt', 'Math.max(0,N.room*tw-fw))', '9)', 'comes out of his shirt', ['round'], 'b'],
  ['a thickened neck bulges over its collar on a narrow body', 'ca+(sa-ca)*u*u;', 'ca+(sa-ca)*Math.min(1,2.5*u);', 'pinches at his collar', ['round'], 'n'],
  ['the thickening\'s curve ends at a corner', 'const u=ease((y-lo)/(-0.55-lo));', 'const u=Math.max(0,Math.min(1,(y-lo)/(-0.55-lo)));', 'breaks into spots', ['round'], 'n'],
  ['the raised hood\'s cloth stands higher for everybody', 'M.sunk=Math.max(0,1-C.neckl)*0.25*r', 'M.sunk=0.2*r', 'a raised hood is not the one it was', ['oval'], 'n'],
  ['the light body\'s thick neck shows its foot', 'low=0.1*nf*r', 'low=0', 'the light body\'s neck', ['round'], 'b'],
  ['the light body\'s neck is thicker than his own', 'far:0.18', 'far:0.6', 'is wider than his own', ['round'], 'n'],
  ['the mullet hangs no longer on a longer neck', 'up=M.risen,back=', 'up=0,back=', 'it shows through the hair "mullet"', ['oval'], 'n'],
  ['a round head takes the length another head of his was given', '||(b.face!=="oval"&&b.face!=="square"))', ')', 'its head never offered comes out', ['round'], 'o', null, 'engine.js'],
  ['a length nobody moved is taken for his own', '(b.neckl===1||', '(', 'its head never moved comes out', ['oval'], 'o', null, 'engine.js'],
  ['a length he chose is taken from him', 'const neckUnset=b=>!Object.prototype.hasOwnProperty.call(b,"neckf")&&', 'const neckUnset=b=>', 'a look saved since', ['round'], 'o', null, 'engine.js'],
  ['his length starts at 1 wherever a neck starts', 'def:NECKSTART.neckl,', 'def:1,', 'a new character comes out', ['round'], 'o', null, 'engine.js'],
  ['the length\'s slider moves him less on one side of 1', 'NECKSTART.neckl:C.neckl;', 'NECKSTART.neckl:Math.max(C.neckl,0.9+C.neckl*0.1);', 'do not move his head alike', ['round'], 'o'],
  ['his jaw answers no width', 'const A=HEADALL,jw=C.jaw||1', 'const A=HEADALL,jw=1', 'his jaw is no wider', ['oval'], 'c', 'jaw'],
  ['his chin answers no length', 'cl=C.chin||1,kw', 'cl=1,kw', 'his chin is no lower', ['oval'], 'c', 'chin'],
  ['his cheekbones answer no width', '(0.7+0.3*jw)*(C.cheeks||1)', '(0.7+0.3*jw)', 'his cheekbones are no wider', ['oval'], 'c', 'cheeks'],
  ['the top of his head answers no height', 'ch=C.crown||1', 'ch=1', 'the top of his head is no higher', ['oval'], 'c', 'crown'],
  ['his skull answers no width', 'kw=C.skullw||1', 'kw=1', 'his skull is no wider', ['oval'], 'c', 'skullw'],
  ['his skull answers no depth', 'const back=S.back-1.08*(kd-1)', 'const back=S.back', 'his skull goes no further back', ['oval'], 'c', 'skulld'],
  ['a spike stands where a deep head had its skin', 'const q=sink(p.getX(i)/R,p.getY(i)/R,p.getZ(i)/R);const n=M.near(q[0]*1.045,q[1]*1.045,q[2]*1.045)', 'const n=[p.getX(i)/R*1.25,p.getY(i)/R*1.25,p.getZ(i)/R*1.25]', 'a piece of the hair "spiky" floats', ['round'], 'h'],
  ['the locks of long hair leave his head', 'P[i]=M.near(...p.map(v=>v*q/l));', 'P[i]=p.map(v=>v*q/l*1.3);', 'a piece of the hair "long" floats', ['oval'], 'h'],
  ['the mullet flares to his sides', 'len=rnd(),xe=u*0.96;', 'len=rnd(),xe=u*1.6;', 'the hair "mullet" flares out', ['round'], 'h'],
  ['hair falls straight, clear of his back', 'M.back=(x,y)=>Math.min(M.torso(x,y,-1)-0.12,', 'M.back=(x,y)=>Math.min(M.torso(x,y,-1)-0.8,', 'stands off his back', ['round'], 'h'],
  ['hair is not drawn in with his skull', 'else HF.far(v.x,v.y,v.z,u);', 'else{u[0]=v.x;u[1]=v.y;u[2]=v.z;}', 'behind, his short hair ends', ['oval'], 'h'],
  ['the hard hat is as deep as a ball', 'const b=HF.back*r-0.14*r', 'const b=-1.12*r', 'the hard hat does not follow', ['round'], 'w'],
  ['the hard hat is cut short behind', 'const b=HF.back*r-0.14*r', 'const b=HF.back*r+0.2*r', 'the hard hat leaves the back of his head out', ['oval'], 'w'],
  ['the raised hood is as deep as a ball', '*deep;p.y+=', ';p.y+=', 'the hood, up, does not follow', ['round'], 'w'],
  ['the raised hood\'s foot flares', 'if(w>1e-3&&w<1){', 'if(w<0){', 'a rim of his collar shows', ['oval'], 'w'],
  ['the light body keeps a ball for a head', 'rear=S.back*r;J.head', 'rear=-r;J.head', 'the light body\'s head is not where his is', ['round'], 'w'],
  ['a head is worked out at every body', 'if(v===undefined)v=f();else M.delete(k);', 'v=f();', 'is worked out again', [], 'k'],
  ['a head is worked out on a needlessly fine grid', 'HEADNU=96,HEADNV=128', 'HEADNU=192,HEADNV=256', 'his body is slow to make', [], 'k'],
  ['his neck has points nobody sees', 'around:28', 'around:90', 'points, where 800', [], 'k']];
function selftest(args) { const at = k => args.includes(k) ? +args[args.indexOf(k) + 1] : null, from = at('--from') === null ? 0 : at('--from'), to = at('--to') === null ? PLANTS.length - 1 : at('--to'); let red = 0, n = 0;
  if (!(Number.isInteger(from) && Number.isInteger(to) && from >= 0 && to >= from && to < PLANTS.length)) { console.log('FAIL — the slice asked for is not one of plants 0 to ' + (PLANTS.length - 1)); return 1; }
  PLANTS.slice(from, to + 1).forEach(([what, a, b, word, faces, parts, key, file], i) => { n++; let bad; try { const o = { faces, parts, key }, clean = from + i ? null : ask(engineOf(ROOT));
      if (clean && clean.length) { red++; console.log('FAIL — the engine as it is is red before any fault is planted: ' + clean[0]); }
      bad = ask(engineOf(ROOT, [a, b, file]), null, o); } catch (e) { bad = [String(e && e.message || e)]; }
    if (bad.some(m => m.includes(word))) console.log('  ' + (from + i) + ' ' + what + ': red — ' + bad.find(m => m.includes(word))); else { red++; console.log('FAIL — ' + (from + i) + ' ' + what + ': planted, and no sentence with "' + word + '" went red' + (bad.length ? '; what did: ' + bad[0] : '')); } });
  console.log(red ? red + ' FAIL' : 'ok — ' + n + ' planted fault(s), each red for its own reason'); return red ? 1 : 0; }
if (require.main === module && process.argv.includes('--selftest')) process.exit(selftest(process.argv.slice(2)));
if (require.main === module) { const args = process.argv.slice(2), dir = args.includes('--engine') ? path.resolve(args[args.indexOf('--engine') + 1]) : ROOT;
  const X = engineOf(dir), said = n => console.log('  ' + n), base = args.includes('--base') ? args[args.indexOf('--base') + 1] : null; if (args.includes('--base') && !base) { console.log('FAIL — --base wants a git ref'); process.exit(1); }
  const bad = ask(X, said); if (base) bad.push(...same(X, engineOf('git:' + base), said, base)); bad.forEach(m => console.log('FAIL — ' + m));
  console.log(bad.length ? bad.length + ' FAIL' : 'ok — his head on his shoulders: every sentence holds, on ' + FACES.length + ' heads, in ' + POSES.length + ' poses and at both ends of ' + MOVES.length + ' choices'); process.exit(bad.length ? 1 : 0); }
