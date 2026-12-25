#!/usr/bin/env node
/* THE STARTING BODIES, in plain node, no browser (mq-v397). The engine keeps a list of the bodies a person may be drawn from (BODYSTART,
   engine/engine3d.js) and one place that says which one everybody is drawn from now. The first row is today's body, and it stays as it is.
     node test/lib/bodies.js [--base <ref>]     the check (origin/main when no ref is named)
     node test/lib/bodies.js --tree <folder>    the same, of a copy of the repository (how a planted fault is asked)
     node test/lib/bodies.js --only 1,2         some of its sentences
     node test/lib/bodies.js --say              every number it measured, for a person
   It loads the engine's drawing files as test/lib/rider.js does. test/engine.smoke.js calls it too (`--part body`), with no base, so without sentence 1.

   THE SENTENCES. Asked of the bodies' own points where they stand.
   1. TODAY'S BODY IS TODAY'S BODY. PEOPLE, differently built and dressed, every hair and every garment among them, standing, walking, crouching,
      riding, half way onto the motorbike and pulling a hood down, are to the last bit what they are at the base: every point, normal, colour, sheet place,
      triangle, joint and paint, in the same order; and the light stand-in with them. Asked after a person of every other body was made and ridden, so
      nothing those keep is found in his.
   2. ONE LIST, ONE PLACE. The list and its rows cannot be written to, today's row is first and shapes nothing. The one place starts at today; a name
      the list does not have, however it is written, is today; and a body is made again when the answer changes, since its key is another (today's key is the base's).
   3. NOBODY COMES TO ANOTHER BODY BY ACCIDENT. It is no choice of a look: a look that names one is cleaned of it and gets no new key. The answer cannot be written to from outside the
      one place that keeps it; no file the game loads but the engine's own names the list or that place, the engine itself calls it nowhere, and asks for no body but the one it answers.
   And of every other body the list has (none: nothing is asked), on every build to its ends:
   4. HE IS WHOLE, AND THE REST OF HIM IS TODAY'S. Bald, in an apron, dressed formally, in a jacket and in a hoodie he is made with no broken number; his arms, hands, neck and
      head are today's to the last point; a leg is one skin from his hip to its hem, he has one shoe a foot, and he stands on the ground.
   5. HIS SKINS ARE SEWN SHUT: no edge of his legs, his seat or his shirt has only one triangle but at a hem and at his collar, standing, walking and riding. Two points are one only
      where every number of theirs is the same: a gap of a ten-millionth was a line of light down the back of a thigh in the drawings.
   6. HIS TROUSERS NEVER SHOW THROUGH HIS SHIRT as he walks, from in front or behind, his shirt short, usual or long. (The slimmest body with the thickest legs may show 80 spots.)
   7. HE RIDES AS TODAY'S DOES, every joint where today's has it, so his hands are on the grips and his feet on the pegs; no cloth of his is in the motorbike; and after a ride,
      a walk and a crouch what he wears is as it was made.
   8. EVERY CHOICE MOVES HIM that moves today's; and he costs no more than a body may.
   9. SWITCHED WHILE THE FRAME RUNS, the steered person and somebody in the world are both made again from the body named, and back again, and are not made again without need.
   RED FIRST, on the engine before there was a list: 2 and 3, 2 FAIL lines, the first
       FAIL: 2 · the engine has no list of starting bodies (BODYSTART), or nothing that says which one everybody is drawn from (bodyStart, bodyStartSet)
   1 holds what was so already, so it was green there and is red on its plants alone; 4 to 9 ask what was made with them, and are red on theirs.
   PLANTED FAULTS, each in a copy of the repository (--tree), each seen red at the sentence named:
     1  a new body's wider arms given to today's as well            2  a key that does not say what a body is drawn from (9 too)
     2  a name the list does not have taken as it is                2  the rows left open to writing
     3  the engine itself picking another body as it starts         4  thicker arms on another body than on today's
     4  today's hips drawn on another body as well                  4  his shoes a hundredth of a square under the ground
     5  the two ends of a round a ten-millionth apart               6  his shirt not laid over his thighs
     7  his clothes not taken out of the motorbike                  7  his trousers not put back when he is off it
     7  his shirt left bent after a crouch                          8  a hem deaf to his choice of length
     8  a shirt of three times the points
   A CHANGE THAT MEANS TO ALTER TODAY'S BODY names the version it was made from in MEANT; then 1 is not asked against that version, and says so. */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), rider = require('./rider.js');
const HOME = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = k => { const i = argv.indexOf(k); return i < 0 ? null : argv[i + 1]; };
const MEANT = [];

/* ── WHO IS ASKED ── [name, measures and options of the body, the rest of the look, how the person stands] */
const HAIR = ['cap', 'long', 'curly', 'buzz', 'spiky', 'pony', 'afro', 'mohawk', 'braids', 'flat', 'buns', 'edgar', 'fade', 'mullet', 'broccoli', 'bald'];
const FEW = ['standing', 'walking'], ALL = ['standing', 'walking', 'walking on', 'crouching', 'riding', 'getting on'];
const SLIM = { width: 0.6, limbs: 0.7 }, HEAVY = { width: 1.35, limbs: 1.5 }, TALL = { height: 1.25 }, SHORT = { height: 0.75 };
const PEOPLE = [['plain', {}, {}, ALL], ['slim', SLIM, {}, ALL], ['heavy', HEAVY, {}, ALL], ['tall', TALL, {}, ALL], ['short', SHORT, {}, ALL],
  ['heavy in a jacket', HEAVY, { wear: ['jacket'], style: 'long' }, ALL.concat('pulling the hood')], ['slim in a hoodie', SLIM, { wear: ['hoodie'], style: 'pony' }, ALL.concat('pulling the hood')],
  ['tall in an apron', TALL, { outfit: 'apron' }, ALL], ['formal', {}, { outfit: 'formal' }, ALL], ['in short sleeves and stripes', { sleeves: 'short', hang: 1.5 }, { pattern: 'stripes' }, ALL], ['a short shirt', { hang: 0.4, face: 'square' }, { pattern: 'dots' }, ALL]]
  .concat(HAIR.map((style, i) => ['with the hair ' + style, [{ face: 'round' }, { face: 'oval' }, { face: 'square', beard: 'beard' }][i % 3], { style }, FEW]));
/* one part of a body as what the graphics card is handed: [what, numbers] */
const SETS = ['position', 'normal', 'color', 'uv', 'skinIndex', 'skinWeight'];
function parts(B) { const L = []; B.updateMatrixWorld(true); B.traverse(o => { if (!o.isMesh) return; const g = o.geometry, m = o.material, S = SETS.map(n => [n, g.attributes[n] ? g.attributes[n].array : null]);
    S.push(['triangles', g.index ? g.index.array : null], ['place', o.matrixWorld.elements], ['paint', [m.color.r, m.color.g, m.color.b, m.side, +!!m.vertexColors, +!!m.transparent, m.opacity === undefined ? 1 : m.opacity, +!!m.map, +o.visible, o.renderOrder]]);
    if (o.isSkinnedMesh) o.skeleton.bones.forEach((b, i) => S.push(['joint ' + i, b.matrixWorld.elements]));
    L.push({ name: (o.userData.wears || (o.userData.shadow ? 'shadow' : '?')) + ' on ' + (o.parent && o.parent.name || 'nothing'), S }); }); return L; }
/* the first thing two bodies differ in, in words, or null */
function differ(a, b) { if (a.length !== b.length) return 'is ' + a.length + ' parts, and ' + b.length + ' at the base';
  for (let i = 0; i < a.length; i++) { const p = a[i], q = b[i]; if (p.name !== q.name) return 'has ' + p.name + ' where the base has ' + q.name; if (p.S.length !== q.S.length) return 'has ' + p.name + ' held by other joints than at the base';
    for (let k = 0; k < p.S.length; k++) { const [n, u] = p.S[k], v = q.S[k][1]; if (!u !== !v || (u && u.length !== v.length)) return 'has ' + p.name + ' with another count of ' + n + ' numbers: ' + (u ? u.length : 'none') + ', and ' + (v ? v.length : 'none') + ' at the base';
      if (u) for (let j = 0; j < u.length; j++) if (!Object.is(u[j], v[j]) && !(u[j] === 0 && v[j] === 0)) return 'has ' + p.name + ' with another ' + n + ' at number ' + j + ': ' + u[j] + ', and ' + v[j] + ' at the base'; } } return null; }
/* a person of a starting body (none: the engine's own way of making one, two words handed in as the base takes them) */
function person(K, b, look, start) { const X = K.X, Ch = X.get('bodyChoicesOf')(b), lk = Object.assign({}, K.LOOK, { pattern: 'plain' }, look, { body: Ch }); X.get('globalThis.OUTFITON=new Set(["apron"]);globalThis.patInk=globalThis.hexDark=h=>h');   /* a world that offers the apron; and two colours of a pattern, which nothing here reads */
  const B = X.get('bodyMake')(start === undefined ? X.get('bodySkeleton')('person', Ch) : X.get('bodySkeleton')('person', Ch, start), lk, Ch); B.position.set(10.5, 0, 6.5); B.scale.setScalar(X.get('T3PERSON') / 0.92); K.pose(B); return B; }
/* and how he stands */
function stand(K, B, how) { const X = K.X;
  if (how === 'standing') K.pose(B); else if (how === 'walking') K.pose(B, 0.4, true); else if (how === 'walking on') K.pose(B, 1.9, true); else if (how === 'riding') K.seat(B); else if (how === 'getting on') K.mount(B, 'on', 0.72, 1);
  else if (how === 'crouching') X.get('bodyPetal')(B, 740, () => K.pose(B)); else if (how === 'pulling the hood') { K.pose(B); X.get('hoodPull')(B, 0.6 * B.userData.hoodPiece.pull); } else throw new Error('nobody stands ' + how); B.updateMatrixWorld(true); return B; }
const free = (K, B) => K.X.get('t3Dispose')(B), gamev = read => { const m = /const GAMEV="([^"]+)"/.exec(read('content/meridian/config.js')); return m ? m[1] : '?'; };
const others = K => { const L = K.fn('BODYSTART'); return L ? Object.keys(L).filter(n => n !== 'today') : []; };

/* what is asked of the bodies under today's: each build to its ends, and the two ends that fit each other least */
const BUILDS = [['usual', {}], ['slim', SLIM], ['heavy', HEAVY], ['slim, thick in the leg', { width: 0.6, limbs: 1.5 }], ['wide, thin in the leg', { width: 1.35, limbs: 0.7 }], ['short', SHORT], ['tall', TALL]];
const TRIS = 45000, MORE = 2600, SUNK = 0.004;   /* BODYTRIS, test/engine.smoke.js: the most triangles a person with no garment may be (today's in a jacket is past it already); how many more
   than today's, dressed alike; and how deep cloth may lie in the motorbike */
const pieces = (B, w) => { const o = []; B.traverse(m => { if (m.isMesh && m.userData.wears === w) o.push(m); }); return o; };
/* every point of a part where it stands, a part held by several joints too; and its triangles */
const spots = m => { const p = m.geometry.attributes.position, V = m.position.constructor, o = []; for (let i = 0; i < p.count; i++) { const v = new V().fromBufferAttribute(p, i); if (m.isSkinnedMesh) m.boneTransform(i, v); o.push(v.applyMatrix4(m.matrixWorld)); } return o; };
/* the edges of a skin that only one triangle has, each with its height: two points being one only where every number of theirs is the same */
function openEdges(m) { const g = m.geometry, p = g.attributes.position.array, w = g.attributes.skinWeight && g.attributes.skinWeight.array, I = g.index.array, id = i => [p[3 * i], p[3 * i + 1], p[3 * i + 2]].concat(w ? Array.from(w.slice(4 * i, 4 * i + 4)) : []).map(v => v + 0).join(), K = Array.from({ length: p.length / 3 }, (_, i) => id(i)), E = new Map();
  for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (K[t[0]] === K[t[1]] || K[t[1]] === K[t[2]] || K[t[2]] === K[t[0]]) continue; t.forEach((a, k) => { const b = t[(k + 1) % 3], e = [K[a], K[b]].sort().join('|'), q = E.get(e) || { n: 0, id: Math.min(a, b) + '|' + Math.max(a, b), y: Math.max(p[3 * a + 1], p[3 * b + 1]) }; q.n++; E.set(e, q); }); } return [...E.values()].filter(q => q.n === 1); }
/* what stands nearest to somebody straight in front of him (1) or behind him (-1), on a grid of 0.004 of a square */
function seen(M, sg) { const N = 200, G = new Float32Array(N * N).fill(-99); for (const m of M) { const v = spots(m), I = m.geometry.index; for (let i = 0; i < I.count; i += 3) { const [a, b, c] = [0, 1, 2].map(k => { const p = v[I.getX(i + k)]; return [(p.x - 10.5) / 0.004 + N / 2, p.y / 0.004, p.z * sg]; }), d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-9) continue;
    for (let y = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))); y <= Math.min(N - 1, Math.max(a[1], b[1], c[1])); y++) for (let x = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))); x <= Math.min(N - 1, Math.max(a[0], b[0], c[0])); x++) { const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; if (u < -1e-9 || w < -1e-9 || u + w > 1 + 1e-9) continue; const z = a[2] * (1 - u - w) + b[2] * u + c[2] * w; if (z > G[y * N + x]) G[y * N + x] = z; } } } return G; }
/* whether what two people wear is the same to a ten-thousandth of a square, in words, or null */
function same(a, b) { const [p, q] = [a, b].map(B => parts(B).filter(o => /^(shirt|jacket|apron|trousers|shoe|collar|necktie) /.test(o.name))); if (p.length !== q.length) return p.length + ' parts, and ' + q.length + ' when he was made'; for (let i = 0; i < p.length; i++) for (const k of [0]) { const [n, u] = p[i].S[k], v = q[i].S[k][1]; for (let j = 0; j < u.length; j++) if (Math.abs(u[j] - v[j]) > 1e-4) return p[i].name + ' has another ' + n; } return null; }
/* as much of a world as the two parts of a frame that make bodies ask for: one person in it, and the steered one */
const FRAME = 'globalThis.OUTFITON=new Set();globalThis.BODYON=true;globalThis.bodyScreenOK=()=>true;globalThis.dir="down";globalThis.focusXY=()=>[10,6];globalThis.__n={npc:"pat",x:11,y:6};globalThis.CW=()=>({npcs:[__n]});globalThis.stairLift=()=>0;globalThis.LIGHTON=new Set();globalThis.PEOPLEON=new Set(["pat"]);globalThis.WORLDS={yard:{npcs:[__n]}};globalThis.look={skin:"#C98B5E",hair:"#33261f",shirt:"#4F6F8F",outfit:"casual",pattern:"plain",style:"cap"};globalThis.npcWhimsy=()=>look;globalThis.setTimeout=f=>{f();return 0};globalThis.winAt=()=>false;T3.scene=new THREE.Scene();T3.cam=new THREE.PerspectiveCamera();T3.bodyOn=true;T3.tint=new THREE.Color(1,1,1);T3.amb=new THREE.AmbientLight();T3.sun=new THREE.DirectionalLight();';

/* ── THE SENTENCES ── each hands what is wrong to `bad` and what it measured to `say` */
const SENTENCES = {
  1(K, B0, bad, say, C) { if (!B0) { say('not asked: no base was named'); return; } if (MEANT.includes(C.was)) { say('not asked: today\'s body was changed on purpose from ' + C.was); return; }
    others(K).forEach(n => ['standing', 'walking', 'riding'].forEach(how => free(K, stand(K, person(K, HEAVY, { wear: ['jacket'], style: 'long' }, n), how)))); let n = 0, points = 0, off = 0;
    const same = (at, a, b) => { const p = parts(a), d = differ(p, parts(b)); n++; p.forEach(q => { points += q.S[0][1].length / 3; }); if (d) { off++; if (off <= 6) bad(at + ' ' + d + ': today\'s body stays exactly as it is'); } };
    for (const [name, b, look, how] of PEOPLE) for (const h of how) { let a, c; try { a = stand(K, person(K, b, look), h); } catch (e) { bad(name + ', ' + h + ', cannot be made: ' + String(e && e.message || e).split('\n')[0]); continue; }
      c = stand(B0, person(B0, b, look), h); same('the person ' + name + ', ' + h + ',', a, c); if (!a.getObjectByName('hips') || parts(a).length < 20) bad('the person ' + name + ' is ' + parts(a).length + ' parts, too few to be a body'); free(K, a); free(B0, c); }
    [{}, HEAVY, SHORT].forEach(b => { const u = K.light(b, { wear: ['jacket'] }), v = B0.light(b, { wear: ['jacket'] }); K.pose(u, 0.4, true); B0.pose(v, 0.4, true); same('a light stand-in', u, v); });
    if (off > 6) bad('and ' + (off - 6) + ' more people are not what they were'); say(n + ' people compared with the base, ' + points + ' points'); },
  2(K, B0, bad, say) { const L = K.fn('BODYSTART'), now = K.fn('bodyStart'), set = K.fn('bodyStartSet'), key = K.fn('peopleKey'), own = K.fn('bodyKey');
    if (!L || typeof now !== 'function' || typeof set !== 'function') { bad('the engine has no list of starting bodies (BODYSTART), or nothing that says which one everybody is drawn from (bodyStart, bodyStartSet)'); return; }
    const names = Object.keys(L); if (names[0] !== 'today' || L.today !== null) bad('the first row of the list is ' + names[0] + ', and it is today\'s body, which shapes nothing');
    const deep = (o, at) => { if (o && typeof o === 'object') { if (!Object.isFrozen(o)) bad('the list can be written to at ' + at); Object.keys(o).forEach(k => deep(o[k], at + '.' + k)); } }; deep(L, 'BODYSTART');
    if (now() !== 'today') bad('everybody is drawn from ' + now() + ' before anything was said, and it is today\'s body');
    const lk = Object.assign({}, K.LOOK, { pattern: 'plain' }), keys = {}, kinds = [['a person\'s', key], ['the steered person\'s', own]]; if (typeof own !== 'function') { bad('the steered person\'s body has no key of its own to ask (bodyKey)'); kinds.pop(); }
    if (B0 && kinds[0][1](lk) !== B0.fn('peopleKey')(lk)) bad('a person\'s key is ' + key(lk) + ' and it was ' + B0.fn('peopleKey')(lk) + ': a body drawn from today\'s keeps its key');
    try { for (const n of names) { if (set(n) !== n || now() !== n) bad('asked for ' + n + ', the engine draws everybody from ' + now()); kinds.forEach(([w, f]) => { const k = f(lk); (keys[w] = keys[w] || []).push(k); }); }
      kinds.forEach(([w]) => { if (new Set(keys[w]).size !== names.length) bad(w + ' key is the same for two bodies of the list, so a body stays when the answer changes'); });
      const last = names[names.length - 1]; for (const [n, w] of [['Today', 'another way to write today'], ['nobody', 'a name the list does not have'], ['', 'an empty name'], ['__proto__', 'a name every object has'], ['constructor', 'a name every object has'], ['toString', 'a name every object has'], [null, 'nothing'], [undefined, 'nothing'], [7, 'a number'], [[last], 'a list'], [{ name: last }, 'a thing with a name']]) {
        set(last); let r; try { r = set(n); } catch (e) { bad(w + ' (' + String(n) + ') stops the engine: ' + (e && e.message)); continue; } if (r !== 'today' || now() !== 'today') bad(w + ' (' + String(JSON.stringify(n)) + ') draws everybody from ' + now() + ', and what the list does not have is today\'s body');
        const S = K.X.get('bodySkeleton')('person', {}, n); if (S.start) bad(w + ' (' + String(JSON.stringify(n)) + ') handed to a skeleton gives it a body that is not today\'s'); } } finally { set('today'); }
    say(names.length + ' starting bodies: ' + names.join(', ')); },
  3(K, B0, bad, say, C) { const L = K.fn('BODYSTART'), names = L ? Object.keys(L) : []; if (!L) { bad('there is no list of starting bodies, so how one is come to was not asked'); return; }
    const plain = JSON.stringify(K.X.get('bodyChoicesOf')({})); for (const k of ['start', 'body', 'from', 'lifelike', 'bodystart']) for (const n of names) { const c = K.X.get('bodyChoicesOf')({ [k]: n }); if (JSON.stringify(c) !== plain) bad('a look whose body says ' + k + ': ' + n + ' is kept as ' + JSON.stringify(c[k]) + ', and a look says nothing of the starting body'); }
    names.slice(1).forEach(n => { const Ch = { start: n }, S = K.X.get('bodySkeleton')('person', Ch); if (S.start) bad('a build that says start: ' + n + ' is drawn from it, and only the one place says so'); });
    const files = []; const walk = d => { for (const e of fs.readdirSync(path.join(C.root, d), { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(js|html)$/.test(e.name)) files.push(p); } }; ['engine', 'content'].forEach(walk); ['index.html', 'sw.js'].forEach(f => { if (fs.existsSync(path.join(C.root, f))) files.push(f); });
    /* the answer itself: no plain name on the page holds it, so nothing can write over it */
    const word = /\b(BODYSTART\w*|BODYQUIET|BODYFULLER|bodyStart\w*)\b/g, ONCE = { bodyStartSet: 2, BODYSTART: 9 }; let own = null;
    for (const f of files) { const code = C.here(f).replace(/\/\*[\s\S]*?\*\//g, ''), mine = /engine[\\/]engine3d\.js$/.test(f), hit = code.match(word) || []; if (!mine) { if (hit.length) bad(f + ' names ' + [...new Set(hit)].join(' and ') + ': only the engine\'s own file says which body people are drawn from'); continue; } own = code; }
    if (!own || files.length < 5) { bad('the engine\'s own file was not read, or only ' + files.length + ' files were, so who can change the body was not asked'); return; }
    for (const [n, most] of Object.entries(ONCE)) { const k = (own.match(new RegExp('\\b' + n + '\\b', 'g')) || []).length; if (!k || k > most) bad('the engine names ' + n + ' ' + k + ' times, and ' + most + ' is what making it and reading it takes: something else in it changes the body people are drawn from'); }
    (own.match(/\bbodySkeleton\([^;\n]*?\)/g) || []).forEach(t => { if (/["'](?!person|dog|tin)\w+["']\s*\)$/.test(t)) bad('the engine asks for a body by name (' + t + '), and only the one place says which'); });
    /* and every name of the engine that can be written over is written over, one after another: none of them changes who is drawn */
    const X = K.X; let held = 0; if (K.fn('bodyStart')) { for (const nm of new Set(own.match(/\b[A-Za-z_$][\w$]*\b/g))) { let was; try { was = X.get('typeof ' + nm + '==="string"?' + nm + ':null'); } catch (e) { continue; } if (was !== 'today') continue; held++; try { X.get(nm + '="quiet"'); } catch (e) { continue; } if (X.get('bodyStart()') !== 'today') bad('any file can write over ' + nm + ', and people are then drawn from another body: the answer is kept inside its one place'); X.get(nm + '="today"'); }
      ['bodyStart', 'bodyStartSet', 'BODYSTART'].forEach(nm => { try { X.get(nm + '=null'); bad('any file can write over ' + nm); } catch (e) { if (!/constant/.test(String(e && e.message))) bad(nm + ' could not be asked whether it can be written over: ' + (e && e.message)); } }); }
    say(files.length + ' files the game loads were read'); },
  /* from here on: every body of the list but today's. An engine with no other body has nothing to ask */
  4(K, B0, bad, say) { const kinds = [{}, { style: 'cap' }, { outfit: 'apron' }, { outfit: 'formal' }, { wear: ['jacket'], style: 'long' }, { wear: ['hoodie'], style: 'braids' }], ARM = /^(shoulder|elbow|wrist)_|^(neck|head)$/; let made = 0;
    for (const n of others(K)) for (const [name, b] of BUILDS) { const at = 'the ' + name + ' person drawn from ' + n + ' ';
      for (const look of BUILDS.findIndex(q => q[0] === name) < 4 ? kinds : []) { const how = JSON.stringify(look), B = person(K, b, look, n); made++; parts(B).forEach(q => q.S.forEach(([w, a]) => { if (a && Array.prototype.some.call(a, v => !Number.isFinite(v))) bad(at + how + ' has ' + q.name + ' with a ' + w + ' that is no number'); })); free(K, B); }
      const B = person(K, b, {}, n), A = person(K, b, {}, 'today'), of = Q => { const o = {}; Q.traverse(m => { if (m.isMesh && m.parent && ARM.test(m.parent.name)) { m.updateMatrix(); (o[m.parent.name] = o[m.parent.name] || []).push([m.userData.wears, Array.from(m.geometry.attributes.position.array), m.matrix.elements.slice()]); } }); return o; }, x = of(B), y = of(A);
      for (const j of Object.keys(y)) if (JSON.stringify(x[j]) !== JSON.stringify(y[j])) bad(at + 'has another ' + j.replace(/_l$/, ', the left').replace(/_r$/, ', the right') + ' than today\'s body: his arms, hands, neck and head are the ones the game has'); if (Object.keys(y).length < 8) bad(at + 'was asked of ' + Object.keys(y).length + ' joints, too few to say his hands are today\'s');
      const w = pieces(B, 'trousers').map(m => m.parent.name).sort().join(), sh = pieces(B, 'shoe').map(m => m.parent.name).sort().join(); if (w !== 'hips,upleg_l,upleg_r') bad(at + 'has trousers on ' + w + ': a leg is one skin from his hip to its hem, and a seat'); if (sh !== 'ankle_l,ankle_r') bad(at + 'has shoes on ' + sh + ': one shoe on each foot');
      for (const s of ['l', 'r']) { const y0 = K.sole(B, s); if (Math.abs(y0) > 0.004) bad(at + 'stands with a sole at ' + y0.toFixed(4) + ' of a square, and the ground is 0'); }
      free(K, B); free(K, A); } say(made + ' people made from ' + (others(K).join(' and ') || 'no other body')); },
  5(K, B0, bad, say) { let asked = 0; for (const n of others(K)) for (const [name, b] of BUILDS) { const B = person(K, b, {}, n), H = B.userData.skel.build.height; const rims = new Map(); for (const how of ['standing', 'walking', 'riding']) { stand(K, B, how); const at = 'the ' + name + ' person drawn from ' + n + ', ' + how + ', ';
      for (const m of pieces(B, 'trousers').concat(pieces(B, 'shirt').filter(q => q.parent.name === 'spine'))) { const leg = /^upleg/.test(m.parent.name), o = openEdges(m), ys = Array.from(m.geometry.attributes.position.array).filter((_, i) => i % 3 === 1), lo = Math.min(...ys), hi = Math.max(...ys), rim = rims.get(m) || new Set(o.filter(q => leg ? q.y <= lo + 0.03 * H : m.userData.wears !== 'trousers' && (q.y <= lo + 0.03 * H || q.y >= hi - 0.012 * H)).map(q => q.id)), wrong = o.filter(q => !rim.has(q.id)).map(q => q.y); asked++; rims.set(m, rim);
        if (wrong.length) bad(at + 'has ' + (leg ? 'a leg' : m.userData.wears === 'trousers' ? 'a seat' : 'a shirt') + ' whose skin is open along ' + wrong.length + ' edges, from ' + (Math.min(...wrong) - lo).toFixed(3) + ' to ' + (Math.max(...wrong) - lo).toFixed(3) + ' over its hem: light comes through the crack, however thin'); } } free(K, B); } say(asked + ' skins asked whether they are sewn shut'); },
  6(K, B0, bad, say) { for (const n of others(K)) { let most = 0; for (const [name, b] of BUILDS) for (const hang of [0.4, 1, 1.5]) { const B = person(K, Object.assign({ hang }, b), {}, n); let c = 0, deep = 0, when = '';
      for (const ph of [null, 0.4, 1, 1.57, 2.2, 3.5, 4.7, 5.5]) { K.pose(B, ph || 0, ph !== null); for (const sg of [1, -1]) { const S = seen(pieces(B, 'shirt').filter(m => m.parent.name === 'spine'), sg), T = seen(pieces(B, 'trousers'), sg); for (let i = 0; i < S.length; i++) if (S[i] > -90 && T[i] - S[i] > 0.001) { c++; if (T[i] - S[i] > deep) { deep = T[i] - S[i]; when = ph === null ? 'standing' : 'at ' + ph + ' of his step'; } } } }
      const may = name === 'slim, thick in the leg' ? 80 : 0; most = Math.max(most, c); if (c > may) bad('the ' + name + ' person drawn from ' + n + ', his shirt ' + hang + ' as long, shows ' + c + ' spots of trousers through his shirt as he walks, ' + deep.toFixed(3) + ' of a square out ' + when + ', and ' + may + ' is the most'); free(K, B); } say(n + ': at most ' + most + ' spots of 0.004 of a square, walking'); } },
  7(K, B0, bad, say) { const bake = K.X.get('t3BakeParts'), hard = K.SHAPES.motorbike({}).filter(q => /^(seat|tail|spine|battery)$/.test(q.part)).map(q => { const p = bake([q], h => h).pos, L = []; for (let i = 0; i < p.length; i += 9) L.push([0, 3, 6].map(k => K.V(10.5 + p[i + k], p[i + k + 1], 6.5 + p[i + k + 2]))); return K.faces(L); }); if (hard.length < 3) bad('the motorbike has ' + hard.length + ' of the parts a rider sits over, so nothing was asked');
    for (const n of others(K)) { let most = 0; for (const [name, b] of BUILDS) for (const look of [{}, { wear: ['jacket'] }]) { const B = person(K, b, look, n), A = person(K, b, look, 'today'), at = 'the ' + name + ' person drawn from ' + n + (look.wear ? ' in a jacket' : '') + ' '; K.seat(B); K.seat(A); const p = K.joints(B), q = K.joints(A); let off = 0, who = ''; p.forEach(([j, e], i) => e.forEach((v, k) => { const d = Math.abs(v - q[i][1][k]); if (d > off) { off = d; who = j; } }));
        if (off > 1e-6) bad(at + 'rides with his ' + who + ' ' + off.toFixed(4) + ' from where today\'s has it: he sits, holds the grips and stands on the pegs as today\'s does'); let deep = -9, what = ''; B.traverse(m => { if (m.isMesh && /^(trousers|shirt|jacket)$/.test(m.userData.wears || '') && /^(hips|spine|upleg)/.test(m.parent.name)) spots(m).forEach(v => hard.forEach(F => { const d = K.depth(F, v); if (d > deep) { deep = d; what = m.userData.wears; } })); });
        most = Math.max(most, deep); if (deep > SUNK) bad(at + 'rides with his ' + what + ' ' + deep.toFixed(4) + ' of a square in the motorbike, and ' + SUNK + ' is the most');
        /* and off it he is as he was made */
        const off2 = K.fn('t3SitOff'); if (off2) off2(B); stand(K, B, 'walking'); stand(K, B, 'crouching'); K.X.get('bodyPetal')(B, -1, () => K.pose(B)); const C = person(K, b, look, n); K.pose(B); const d = same(B, C); if (d) bad(at + 'is not as he was made after a ride, a walk and a crouch: ' + d); [A, B, C].forEach(Q => free(K, Q)); } say(n + ': cloth at most ' + most.toFixed(4) + ' of a square in the motorbike'); } },
  8(K, B0, bad, say) { const rows = K.X.get('bodyRows')('person'), of = (n, b, style) => { const B = person(K, b, { style }, n), p = parts(B); free(K, B); return p; }, KIND = [[{}, 'flat'], [{ face: 'square', beard: 'beard' }, 'braids']], its = KIND.map(([b, h]) => of('today', b, h)), met = new Set(); let asked = 0, heavy = [0, 0], more = 0; if (!others(K).length) return;
    const mine = {}; others(K).forEach(n => { mine[n] = KIND.map(([b, h]) => of(n, b, h)); });
    for (const r of rows) { const k = r.needs === 'jaw' || /^(beardlen|braidlen|tiecol)$/.test(r.key) ? 1 : 0, L = r.kind === 'measure' ? (/^(height|width|limbs|hang)$/.test(r.key) ? [r.min, r.max] : [r.max]) : [r.list.find(x => x !== r.def)]; for (const v of L) { const b = Object.assign({}, KIND[k][0], { [r.key]: v }), h = KIND[k][1]; if (!differ(of('today', b, h), its[k])) continue; met.add(r.key);
      others(K).forEach(n => { asked++; if (!differ(of(n, b, h), mine[n][k])) bad('the choice ' + r.key + ' set to ' + v + ' changes today\'s body and leaves the one drawn from ' + n + ' as it is'); }); } }
    for (const n of others(K)) for (const style of ['braids', 'cap', 'long']) for (const look of [{}, { wear: ['jacket'], outfit: 'apron' }, { wear: ['hoodie'], outfit: 'formal' }]) { const count = m => { const B = person(K, { face: 'square', beard: 'beard' }, Object.assign({ style }, look), m); let t = 0; B.traverse(o => { if (o.isMesh) t += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); free(K, B); return t; }, t = count(n), u = count('today'), i = look.wear ? 1 : 0; heavy[i] = Math.max(heavy[i], t); more = Math.max(more, t - u);
      if (!i && t > TRIS) bad('the person drawn from ' + n + ' with the hair ' + style + ' and a beard is ' + t + ' triangles, and ' + TRIS + ' is the most a person may be'); if (t - u > MORE) bad('the person drawn from ' + n + ' with the hair ' + style + ' in ' + JSON.stringify(look) + ' is ' + (t - u) + ' triangles more than today\'s, and ' + MORE + ' is the most'); }
    if (met.size < 0.9 * rows.length) bad('only ' + met.size + ' of his ' + rows.length + ' choices change today\'s body here, so the others were not asked: ' + rows.map(r => r.key).filter(k => !met.has(k)).join(', ')); say(asked + ' settings of ' + met.size + ' of his ' + rows.length + ' choices asked; the heaviest person ' + heavy[0] + ' triangles, ' + heavy[1] + ' in a garment, at most ' + more + ' more than today\'s'); },
  9(K, B0, bad, say, C) { if (!others(K).length) return; const G = rider.engine(C.here, 'the running game'), X = G.X; X.get(FRAME); const T = X.get('T3'), set = X.get('bodyStartSet');
    const run = f => { for (let i = 0; i < 30; i++) try { return X.get(f)(0.016); } catch (e) { const m = /(\w+) is not defined/.exec(e && e.message || ''); if (!m) throw e; X.get('globalThis.' + m[1] + '=()=>null'); } throw new Error('the frame asks for more of the engine than thirty names'); };
    const now = () => { run('t3Body'); run('t3PeopleBodies'); run('t3PeopleBodies'); return { him: T.body, one: [...T.peopleOn.values()][0] }; }, from = B => { if (!B) return 'nobody'; const s = B.userData.skel.start, L = X.get('BODYSTART'); return Object.keys(L).find(k => (L[k] || undefined) === s) || '?'; };
    try { const first = now(); for (const n of others(K).concat('today')) { set(n); const r = now(); for (const [w, B] of [['the steered person', r.him], ['somebody in the world', r.one]]) if (from(B) !== n) bad('with the game running and everybody switched to ' + n + ', ' + w + ' is still drawn from ' + from(B));
        const again = now(); if (again.him !== r.him || again.one !== r.one) bad('drawn from ' + n + ', a body is made again though nothing changed'); }
      if (from(first.him) !== 'today' || from(first.one) !== 'today') bad('before anything is said the game draws ' + from(first.him) + ' and ' + from(first.one)); say('switched while the frame ran: ' + others(K).concat('today').join(', ')); } finally { set('today'); } }
};

function nodeCheck(opt) { opt = opt || {}; const root = opt.tree ? path.resolve(opt.tree) : HOME, out = [], said = [], here = n => fs.readFileSync(path.join(root, n), 'utf8'), there = n => cp.execFileSync('git', ['-C', HOME, 'show', opt.base + ':' + n], { encoding: 'utf8', maxBuffer: 1 << 27, stdio: ['ignore', 'pipe', 'pipe'] });
  let K, B0 = null; try { K = rider.engine(here, 'this engine'); } catch (e) { return { bad: ['the engine\'s bodies cannot be made in plain node: ' + (e && e.stack || e)], said }; }
  const C = { root, here, was: null }; if (opt.base) try { B0 = rider.engine(there, opt.base + '\'s engine'); C.was = gamev(there); } catch (e) { return { bad: ['the engine at ' + opt.base + ' cannot be read or run, and today\'s body is held to it (git fetch origin main, or name one with --base): ' + String(e && e.message || e).split('\n')[0]], said }; }
  for (const n of Object.keys(SENTENCES)) { if (opt.only && !opt.only.includes(n)) continue; const b = []; try { SENTENCES[n](K, B0, s => b.push(s), s => said.push(n + ' · ' + s), C); } catch (e) { b.push('it could not be asked: ' + (e && e.stack || e)); } out.push(...b.map(s => n + ' · ' + s)); }
  return { bad: out, said }; }
/* what test/engine.smoke.js asks: everything but the base */
const ask = (dir, say) => { const r = nodeCheck({ tree: dir || null }); if (say) r.said.forEach(say); return r.bad; };
module.exports = { nodeCheck, ask };
if (require.main === module) { const only = arg('--only'), t = Date.now(), r = nodeCheck({ base: arg('--base') || 'origin/main', tree: arg('--tree'), only: only && only.split(',') });
  if (argv.includes('--say')) r.said.forEach(s => console.log('  ' + s)); r.bad.forEach(s => console.log('FAIL: ' + s));
  console.log((r.bad.length ? r.bad.length + ' FAIL lines' : 'OK — today\'s body is to the last point what it was, and another one is drawn only where the one place says so') + ' (' + r.said.length + ' things measured, ' + Math.round((Date.now() - t) / 1000) + ' s)');
  process.exit(r.bad.length ? 1 : 0); }
