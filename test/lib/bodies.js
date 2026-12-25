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
   3. NOBODY COMES TO ANOTHER BODY BY ACCIDENT. It is no choice of a look: a look that names one is cleaned of it and gets no new key; and no
      file the game loads calls the one place that changes it.
   RED FIRST, on the engine before there was a list: 2 and 3, 2 FAIL lines, the first
       FAIL: 2 · the engine has no list of starting bodies (BODYSTART), or nothing that says which one everybody is drawn from (bodyStart, bodyStartSet)
   1 holds what was so already, so it was green there and is red on its plants alone.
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
    let made = 0; for (const f of files) { const t = C.here(f), code = t.replace(/\/\*[\s\S]*?\*\//g, ''); (code.match(/\bbodyStartSet\b/g) || []).forEach(() => { made++; if (made > 1 || !/engine3d\.js$/.test(f)) bad(f + ' names bodyStartSet outside its own making: nothing the game loads changes the body people are drawn from'); }); }
    if (made < 1 || files.length < 5) bad('the engine\'s files do not hold bodyStartSet, or ' + files.length + ' files were read, so who calls it was not asked'); say(files.length + ' files the game loads were read'); }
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
