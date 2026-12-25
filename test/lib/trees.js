'use strict';
/* A TREE STOOD IN A WORLD: the check (engine/engine.js, grep "TREES STOOD IN A WORLD"; engine/engine3d.js, grep "TREES IN 3D").
   Run alone: `node test/lib/trees.js [--node] [--index <shell>] [--base <ref>]`; also from test/engine.smoke.js. Sentences 1 and 2 are
   plain node (--node asks them alone); the rest stand on pages of this check's own, at a made-up address answered from this tree and never
   from the network, where a small world ("wk") is laid before the engine loads and TREES is declared as a pack does. The plants are three
   small files written here, so nothing of any world's is needed. The clock is the check's own: frames are counted, never waited for.

   1. THE RULES, each red on its own plant and in its own words; a good declaration names nothing; nothing thrown at the edge is an error,
      and what is handed in is not changed.
   2. OFFLINE. Every plant file the game's own content names is in the list its service worker keeps (sw.js).
   3. THE SQUARE. The tree's square alone is shut, in the rows, the rows a world is rebuilt from and the grid; by real keys it stops him from
      each of the four sides, and every square round it can be walked; the motorbike may not be left on it.
   4. THE LOOK follows the calendar, each look on its first and its last day; with the seasons switched off it is the look named `always`; with
      a season picked by name, the look of the day that season begins, or of today when it has no days; and a new look is drawn by the next frame.
   5. IN 3D it is one thing on its own square, as tall as its file, its leaves in full near the camera within 60 frames and as cards afar, the
      same trunk both times; the hour of the day tints its trunk and its leaves.
   6. HE IS SEEN PAST IT. In each of the camera's four turns, one and two squares behind it, its trunk and its leaves are see-through, and one
      skin of them, drawn after a skin that writes depth alone; in front of it, beside it and away from it, it is solid.
   7. THE FLAT CAMERAS AND THE MAP show it, in the colour of its leaves, and bare where the look has none, as does the directory look of the map.
   8. A FILE THAT IS NOT THERE, is not a plant, has a fault, is too long, or never comes: no tree, its square open again, one line that says
      why, and the tree beside it stands; opened from a file on the disk, where nothing can be fetched, the same, and no red.
   9. OFF WHERE NOTHING ASKS. With no TREES the letter is not solid, nothing is fetched, and the rows, the steps, the flat cameras' pictures
      and the 3D scene are the base's; and a declaration with a fault stands no tree, says so once, and leaves the same.
   The faults planted, each alone in a copy, are at the foot of the file. */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), HOST = 'http://trees.test/', sh = v => JSON.stringify(v), clone = v => JSON.parse(sh(v));
const N = 24, ROWS = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => x && y && x < N - 1 && y < N - 1 ? '.' : '#').join('')), AT = [12, 12];
/* three small plants: in leaf, in another colour, and bare */
const plant = (kind, c) => ({ kind, category: 'flora', height: 2, leafTypes: c ? ['oval_leaf_1'] : [], parts: [{ s: 'cyl', rt: 0.08, rb: 0.16, h: 1, y: 0.5, c: '#6B4A34' }, { s: 'cyl', rt: 0.03, rb: 0.06, h: 0.9, x: 0.2, y: 1.3, rz: -0.5, c: '#6B4A34' }]
  .concat(c ? [{ s: 'leaf_fill', leaf: 'oval_leaf_1', mode: 'canopy', shape: 'sph', r: 0.9, sy: 0.6, lsc: 0.34, count: 220, seed: 7, y: 1.45, c, cb: c }] : []) });
const PINK = '#F06AA0', GREEN = '#3FA046', PLANTS = { pink: plant('pink', PINK), green: plant('green', GREEN), bare: plant('bare', null) };
const LOOKS = { pink: { file: 'content/plants/pink.json', from: [3, 1], to: [5, 31] }, green: { file: 'content/plants/green.json', from: [6, 1], to: [11, 30] }, bare: { file: 'content/plants/bare.json', from: [12, 1], to: [2, 29] } };
const tree = more => Object.assign({ x: AT[0], y: AT[1], always: 'pink', looks: clone(LOOKS) }, more || {});
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), fromGit = ref => f => execFileSync('git', ['show', ref + ':' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

/* ── the half without a page ── */
function loadRules() { const src = read('engine/engine.js'), i = src.indexOf('---- trees-seam:begin ----'), j = src.indexOf('/* ---- trees-seam:end ----'); if (i < 0 || j < i) throw new Error('engine/engine.js has no lines marked trees-seam');
  const c = vm.createContext({ console }); return vm.runInContext('(function(olSay,structStand,OUTLINEG){' + src.slice(src.indexOf('*/', i) + 2, j) + ';return {treeFaults,TREEG,TREEKEYS};})', c)(v => typeof v === 'string' ? JSON.stringify(v) : String(v), rows => (x, y) => '#▓~'.indexOf(rows[y][x]) < 0, '▓'); }
function askRules(F, say) { let E; try { E = loadRules(); } catch (e) { F.push('1 · the rules could not be read: ' + e.message); return; }
  const rows = f => { const R = ROWS.map(r => r.split('')); if (f) f(R); return { wk: R.map(r => r.join('')) }; }, look = (k, more) => { const L = clone(LOOKS); L[k] = Object.assign(L[k], more); return { looks: L }; };
  const A = (rule, word, decl, defs, places, foots) => { const F0 = sh([decl, defs]); let r; try { r = E.treeFaults(decl, defs || rows(), places || [], foots || {}); } catch (e) { F.push('1 · the rules: ' + (rule || 'a good declaration') + ' threw instead of answering: ' + e.message); return; }
    if (sh([decl, defs]) !== F0) F.push('1 · the rules: ' + rule + ' changed what it was handed');
    if (!rule) { if (r.length) F.push('1 · the rules: a good declaration is refused: ' + r[0].rule + ': ' + r[0].msg); return; }
    n++; const hit = r.find(f => f.rule === rule); if (!hit) F.push('1 · the rules: ' + rule + ' (' + word + ') was not refused' + (r.length ? ', only ' + r[0].rule : '')); else if (!hit.msg.includes(word)) F.push('1 · the rules: ' + rule + ' does not say ' + word + ': ' + hit.msg); };
  let n = 0; const one = m => ({ wk: [tree(m)] });
  A(null, '', undefined); A(null, '', one()); A(null, '', one({ turn: 3 })); A(null, '', { wk: [tree(), tree({ x: 14 })] }); A(null, '', one({ looks: { all: { file: 'plants/a.json', from: [1, 1], to: [12, 31] } }, always: 'all' }));
  A('shape', 'an object of worlds', []); A('shape', 'an object of worlds', 7); A('shape', 'list of trees', { wk: {} }); A('shape', 'a tree is an object', { wk: [null] }); A('shape', 'looks', one({ looks: [] })); A('shape', 'looks', one({ looks: {} })); A('shape', 'look', one({ looks: { pink: 3 } }));
  A('key', '"height"', one({ height: 3 })); A('key', '"colour"', one(look('pink', { colour: 1 }))); A('world', '"zz"', { zz: [tree()] }); A('grid', 'whole square', one({ x: 12.5 })); A('grid', 'whole square', one({ y: '12' })); A('bounds', 'outside', one({ x: 40 }));
  A('floor', '"~"', one(), rows(R => { R[12][12] = '~'; })); A('floor', 'a door', one(), rows(), [{ why: 'the landing of a door', world: 'wk', x: 12, y: 12 }]); A('floor', 'structure', one(), rows(), [], { wk: [[10, 11, 14, 14]] });
  A('round', '(13,13)', one(), rows(R => { R[13][13] = '#'; })); A('round', '(0,', one({ x: 1, y: 12 })); A('round', 'wk[0]', { wk: [tree(), tree({ x: 13 })] });
  A('turn', 'quarter turns', one({ turn: 4 })); A('always', '"blue"', one({ always: 'blue' })); A('file', 'plants/', one(look('pink', { file: '../plants/a.json' }))); A('file', 'plants/', one(look('pink', { file: 'https://a.b/plants/a.json' }))); A('file', 'plants/', one(look('pink', { file: 'content/plants/a.js' }))); A('file', 'plants/', one(look('pink', { file: 5 })));
  A('file', 'plants/', one(look('pink', { file: '//plants/a.json' }))); A('year', '31 June', one(look('green', { from: [6, 31] }))); A('year', '1 June', one(look('green', { from: [6, 2] }))); A('year', '31 May', one(look('green', { from: [5, 31] }))); A('year', 'month and a day', one(look('green', { from: 6 })));
  A('letter', E.TREEG, one(), rows(R => { R[2][2] = E.TREEG; })); A('most', '24', { wk: Array.from({ length: 25 }, (_, i) => tree({ x: 2 + (i % 5) * 2, y: 2 + Math.floor(i / 5) * 2 })) });
  let odd = 0; [null, true, NaN, 'x', [], [[]], { wk: null }, { wk: [[]] }, { wk: [{ looks: null }] }, { wk: [{ x: {}, y: [], looks: { a: null }, always: {} }] }, { wk: [{ x: 1e99, y: -1, turn: 'a', looks: { a: { file: {}, from: [0, 0], to: ['a'] } } }] }, { __proto__: null, wk: 'abc' }, { constructor: [tree()] }].forEach(d => { odd++; try { if (d !== undefined && !E.treeFaults(d, rows(), [], {}).length) F.push('1 · the rules: ' + sh(d) + ' was taken'); } catch (e) { F.push('1 · the rules: ' + sh(d) + ' threw: ' + e.message); } });
  say.push(n + ' faults and ' + odd + ' odd things refused in words'); }
function askOffline(F, say) { const sw = read('sw.js'), dir = path.join(ROOT, 'content', 'meridian'), L = new Set(); fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => { for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/["'`]([\w/-]*plants\/[a-z0-9_]+\.json)["'`]/g)) L.add(m[1]); });
  L.forEach(f => { if (!new RegExp('["\'](\\./)?' + f.replace(/[.]/g, '\\.') + '["\']').test(sw)) F.push('2 · offline: the game names ' + f + ', and sw.js does not keep it'); if (!fs.existsSync(path.join(ROOT, f))) F.push('2 · offline: the game names ' + f + ', which is not there'); }); say.push(L.size + ' plant file(s) of the game\'s own content kept for offline'); }

/* ── a page of the check's own ── */
const CLOCK = `(()=>{const D=Date;window.__day=new D(2026,3,15,12,0,0).getTime();window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(window.__day);}static now(){return window.__day;}};let now=1000,q=[];performance.now=()=>now;window.requestAnimationFrame=f=>q.push(f);window.__tick=ms=>{now+=ms;const c=q;q=[];c.forEach(f=>f(now));};})();`;
function inPage() {
  enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; }); window.__draw = draw;
  ['draw', 'troTick', 'dogUpdate', 'catUpdate', 'pigUpdate', 'loroTick', 'critUpdate', 'ballUpdate', 'dogThingsUpdate', 'wanderUpdate', 'fredCheck', 'petalMomentTick', 'save', 'checkTalk', 'toast'].forEach(f => { if (typeof window[f] === 'function') window[f] = () => {}; });
  window.__put = (x, y, d) => { world = 'wk'; moving = false; held = null; mt = 0; px = fx = x; py = fy = y; dir = d || 'up'; portalHold = ''; portalT = warpT = 0; };
  window.__run = ms => { for (let n = Math.round(ms / 8); n-- > 0;) __tick(8); };
  /* `n` frames of the 3D camera, the last one's draw calls counted and none of them painted */
  window.__see = (n, q) => { if (q !== undefined) { T3.yaw = q * Math.PI / 2; T3.turn = null; } for (let i = 0; i < (n || 1); i++) { __tick(16); if (T3.renderer && !T3.renderer.__still) { T3.renderer.__still = T3.renderer.render; T3.renderer.render = (s, c) => { s.updateMatrixWorld(); c.updateMatrixWorld(); }; } draw3d(); } };
  window.__trees = () => T3.group.children.filter(o => o.userData.tree !== undefined);
  window.__tris = m => m.geometry.attributes.position.count / 3;
  window.__leaves = m => m.children.filter(k => k.userData.leaves);
  /* a flat camera's whole picture with nobody in it and no hour over it */
  window.__flat = (k, x, y) => { const kept = [drawPerson, drawAmbient, drawDaylight, drawWindows]; drawPerson = drawAmbient = drawDaylight = drawWindows = () => {}; camMode = k; __put(x, y); __draw(); [drawPerson, drawAmbient, drawDaylight, drawWindows] = kept; return ctx.getImageData(0, 0, cv.width, cv.height).data; };
  /* how many pixels of a picture are near a colour */
  window.__near = (D, hex) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); let n = 0; for (let i = 0; i < D.length; i += 4) if (Math.abs(D[i] - c[0]) + Math.abs(D[i + 1] - c[1]) + Math.abs(D[i + 2] - c[2]) < 90) n++; return n; };
  window.__map = dir => { const s = 12, W = WORLDS.wk, c = document.createElement('canvas'); c.width = c.height = W.W * s; const g = c.getContext('2d', { willReadFrequently: true }); if (dir) planDirectory(g, { s, W: W.W, H: W.H, rows: W.rows, world: 'wk', zoom: 1, mark: 1, outlines: [] }); else for (let y = 0; y < W.H; y++) for (let x = 0; x < W.W; x++) planTile(g, W, x, y, x * s, y * s, s, { '.': '#D5D2C6' }); return g.getImageData(0, 0, c.width, c.height).data; };
}
async function openPage({ browser, file, boot, decl, more, engine, files, disk }) {
  const { packOwnOut } = require('./bike-boot.js'), pp = await browser.newPage({ viewport: { width: 900, height: 700 } }), err = [], told = [], asked = [], rel = path.relative(ROOT, file).split(path.sep).join('/'), base = disk ? 'file://' + ROOT + '/' : HOST;
  pp.on('pageerror', e => err.push(e.message.split('\n')[0])); pp.on('console', m => { if (/(^|\s)tree: /.test(m.text())) told.push(m.text()); }); await pp.addInitScript({ content: CLOCK });
  const prefix = ';WORLD_DEFS.wk=' + sh(ROWS) + ';' + (decl === undefined ? '' : 'const TREES=' + sh({ wk: decl }) + ';') + '\n' + (more || ''), kind = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/json' };
  await pp.route('**', async r => { const u = r.request().url().split('?')[0]; if (!u.startsWith(base)) return r.abort(); const f = decodeURIComponent(u.slice(base.length)), give = (body, t) => r.fulfill({ status: 200, contentType: t || kind[path.extname(f)] || 'application/octet-stream', body });
    if (/plants\/[a-z0-9_]+\.json$/.test(f)) { asked.push(f); const k = path.basename(f, '.json'), a = files && k in files ? files[k] : PLANTS[k]; return a === undefined ? r.fulfill({ status: 404, body: 'no' }) : a === 'cut' ? r.abort() : a === 'never' ? undefined : give(typeof a === 'string' ? a : sh(a), 'application/json'); }
    let s; try { s = fs.readFileSync(path.join(ROOT, f)); } catch (e) { return r.fulfill({ status: 404, body: '' }); }
    if (f === rel) return give(s.toString().replace(/connect-src [^;"]*/g, "connect-src 'self'"));
    if (f === 'engine/boot.js') return give(prefix + s); { const k = engine && /^engine\/(engine|engine3d)\.js$/.exec(f); if (k) return give(engine[k[1] + '.js']); }
    if (/^content\/[^?]*\.js$/.test(f)) return give((packOwnOut(u, []) || s.toString()).replace(/^([ \t]*)(?:const|let|var)[ \t]+(TREES|SEASONS|OUTLINES|STRUCTURES)[ \t]*=/gm, '$1const $2_OF_THE_PACK='));
    return give(s); });
  await pp.goto(base + rel); await boot(pp); await pp.evaluate(inPage); return { pp, err, told, asked, ev: (f, a) => pp.evaluate(f, a), close: () => pp.close() };
}
const settled = g => g.ev(async () => { if (typeof treesIn === 'undefined') return false; await treesIn; return true; });
async function askPage(ctx, F, say) {
  const g = await openPage(Object.assign({}, ctx, { decl: [tree()], more: 'const SEASONS={dead:{label:{en:"a",es:"a"},from:[10,18],to:[11,3],art:{}},gala:{label:{en:"b",es:"b"},art:{}}};' })), P = (n, m) => F.push(n + ' · ' + m);
  try {
    if (!await settled(g)) { P('3', 'the engine stands no tree a world declares: it has nothing called treesIn'); return; }
    if (g.told.length) P('3', 'the square: a good tree is refused: ' + g.told[0]);
    const laid = await g.ev(() => ['rows', 'rows0', 'grid'].map(f => WORLDS.wk[f].map(r => Array.isArray(r) ? r.join('') : r)).concat([TREEG, SOLID.has(TREEG)])), want = ROWS.map((r, y) => y === AT[1] ? r.slice(0, AT[0]) + laid[3] + r.slice(AT[0] + 1) : r);
    [0, 1, 2].forEach(i => { if (sh(laid[i]) !== sh(want)) P('3', 'the square: ' + ['the rows', 'the rows it is rebuilt from', 'the grid'][i] + ' do not shut its square alone'); }); if (!laid[4]) P('3', 'the square: its letter is not solid');
    for (const [k, x, y] of [['ArrowUp', 12, 14], ['ArrowDown', 12, 10], ['ArrowLeft', 14, 12], ['ArrowRight', 10, 12]]) { await g.ev(a => __put(...a), [x, y, 'up']); await g.pp.keyboard.down(k); await g.ev(() => __run(1400)); await g.pp.keyboard.up(k); await g.ev(() => __run(300)); const p = await g.ev(() => [px, py]), w = [Math.sign(x - 12) + 12, Math.sign(y - 12) + 12]; if (sh(p) !== sh(w)) P('3', 'the square: ' + k + ' held from ' + x + ',' + y + ' leaves him at ' + p + ', and the tree stops him at ' + w); }
    const ring = await g.ev(() => [[11, 11], [12, 11], [13, 11], [11, 12], [13, 12], [11, 13], [12, 13], [13, 13]].filter(([x, y]) => { world = 'wk'; return isSolid(x, y); })); if (ring.length) P('3', 'the square: ' + sh(ring) + ' beside it cannot be walked');
    const bike = await g.ev(() => { world = 'wk'; const r = bikeTile(WORLDS.wk.rows, 'wk', 12, 12, {}, [], []); return [r && r[0], isSolid(12, 12)]; }); if (bike[0] !== 'floor' || !bike[1]) P('3', 'the square: the motorbike may stand on it');
    /* 4 */
    const day = (m, d, pick) => g.ev(([m, d, pick]) => { __day = new Date(2027, m - 1, d, 12).getTime(); seasonPick = pick || 'auto'; const n = treeNow(TREE.wk[0]); return n ? n.name : null; }, [m, d, pick]);
    for (const [m, d, pick, w, why] of [[3, 1, 0, 'pink'], [5, 31, 0, 'pink'], [6, 1, 0, 'green'], [11, 30, 0, 'green'], [12, 1, 0, 'bare'], [12, 31, 0, 'bare'], [1, 1, 0, 'bare'], [2, 28, 0, 'bare'], [1, 5, 'off', 'pink', 'the seasons switched off'], [8, 5, 'off', 'pink', 'the seasons switched off'], [1, 5, 'dead', 'green', 'a season of autumn picked by name'], [1, 5, 'gala', 'bare', 'a season with no days picked by name'], [1, 5, 'zz', 'bare', 'a season nobody declares']]) { const r = await day(m, d, pick); if (r !== w) P('4', 'the look: on ' + d + '/' + m + (why ? ', ' + why : '') + ', it is ' + r + ', and it is ' + w); }
    const has3d = await g.ev(() => !!window.THREE && CAMS.indexOf('3d') >= 0); if (!has3d) { P('5', 'the page has no 3D camera, so nothing was asked'); return; }
    /* 5 */
    await day(4, 15); const near = await g.ev(() => { camSet('3d'); __put(12, 15); __see(1, 0); const L = __trees(), m = L[0]; if (!m) return { n: 0 }; let k = 0, l; while (k < 60) { l = __leaves(m).filter(q => q.visible); if (l.length === 1 && __tris(l[0]) > 2000) break; __see(1); k++; } return { n: L.length, at: [m.position.x, m.position.y, m.position.z], top: m.t3Top, trunk: __tris(m), leaves: __leaves(m).filter(q => q.visible).map(__tris), k }; });
    if (near.n !== 1) { P('5', 'in 3D: ' + near.n + ' trees stand, and it is one'); return; } if (sh(near.at) !== '[12.5,0,12.5]') P('5', 'in 3D: it stands at ' + near.at); if (!(near.top > 1.7 && near.top < 2.4)) P('5', 'in 3D: it is ' + near.top + ' tall, and its file 2'); if (near.leaves.length !== 1 || near.leaves[0] < 2000) P('5', 'in 3D: near the camera its leaves are ' + sh(near.leaves) + ' triangles after ' + near.k + ' frames, so not in full');
    const far = await g.ev(() => { __put(12, 22); __see(3, 0); const m = __trees()[0], l = __leaves(m).filter(q => q.visible); return { d: Math.hypot(T3.cam.position.x - 12.5, T3.cam.position.y, T3.cam.position.z - 12.5), trunk: __tris(m), leaves: l.map(__tris) }; });
    if (!(far.d > 16)) P('5', 'in 3D: the camera is only ' + far.d + ' away, so afar was not asked'); if (far.leaves.length !== 1 || !(far.leaves[0] < near.leaves[0] / 8)) P('5', 'in 3D: afar its leaves are ' + sh(far.leaves) + ' triangles, against ' + near.leaves + ' near'); if (far.trunk !== near.trunk) P('5', 'in 3D: its trunk is another afar');
    const tint = await g.ev(() => { const was = __day, at = h => { __day = new Date(2027, 3, 15, h).getTime(); __see(1); const m = __trees()[0]; return [m, __leaves(m)[0]].map(q => q.material.color.getHexString()); }, a = at(12), b = at(23); __day = was; return [a, b]; }); if (tint[0][0] === tint[1][0] || tint[0][1] === tint[1][1]) P('5', 'in 3D: noon and night are the same to it: ' + sh(tint));
    const turned = await g.ev(() => { __day = new Date(2027, 11, 5, 12).getTime(); __see(2); const m = __trees(); return [m.length, m[0] && __leaves(m[0]).length]; }); if (sh(turned) !== '[1,0]') P('4', 'the look: the day turned to winter and the next frames still draw ' + sh(turned) + ' (trees, crowns of leaves)'); await day(4, 15);
    /* 6 */
    const DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]]; let asked = 0;
    for (let q = 0; q < 4; q++) { const [ux, uz] = DIR[q], at = (b, s) => [12 - ux * b + uz * s, 12 - uz * b + ux * s];
      for (const [p, want, why] of [[at(1, 0), 1, 'right behind it'], [at(2, 0), 1, 'two squares behind it'], [at(-1, 0), 0, 'in front of it'], [at(0, 1), 0, 'beside it'], [at(6, 0), 0, 'six squares behind it'], [at(2, 4), 0, 'behind it and four to the side']]) { asked++; const r = await g.ev(([p, q]) => { __put(...p); __see(12, q); const m = __trees()[0], one = o => ({ o: o.material.transparent ? o.material.opacity : 1, r: o.renderOrder, w: o.material.depthWrite, first: o.children.some(k => k.userData.glass && k.visible && k.material.colorWrite === false && k.material.depthWrite && k.renderOrder < o.renderOrder && k.geometry === o.geometry) }); return [one(m), one(__leaves(m).find(l => l.visible))]; }, [p, q]);
        r.forEach((o, i) => { const what = '6 · he is seen past it: ' + why + ', the camera turned ' + q + ', its ' + (i ? 'leaves' : 'trunk'); if (want ? !(o.o <= 0.5) : o.o !== 1) F.push(what + (want ? ' hide him' : ' are see-through') + ' (' + o.o + ')'); else if (want && !(o.first && o.r >= 1500 && !o.w)) F.push(what + ' are glass many skins deep, or drawn before him: ' + sh(o)); }); } }
    if (await g.ev(() => T3.fail)) P('5', 'the 3D camera gave up');
    /* 7 */
    const flat = await g.ev(([pink, green]) => { const o = {}; seasonPick = 'auto'; for (const [k, m] of [['pink', 3], ['green', 6], ['bare', 11]]) { __day = new Date(2027, m, 15, 12).getTime(); o[k] = {}; for (const c of ['top', 'front', 'iso', 'map', 'dir']) { const D = c === 'map' || c === 'dir' ? __map(c === 'dir') : __flat(c, 12, 14); o[k][c] = [__near(D, pink), __near(D, green)]; o[k][c + '#'] = D.reduce((h, v) => (h * 31 + v) | 0, 7); } } return o; }, [PINK, GREEN]);
    for (const c of ['top', 'front', 'iso', 'map', 'dir']) { const name = { top: 'the top camera', front: 'the front camera', iso: 'the slanted camera', map: 'the map', dir: 'the map\'s directory look' }[c], few = c === 'map' || c === 'dir' ? 20 : 150; if (!(flat.pink[c][0] - flat.bare[c][0] > few)) P('7', name + ' shows no crown in the colour of its leaves (' + flat.pink[c][0] + ' pixels)'); if (!(flat.green[c][1] - flat.pink[c][1] > few)) P('7', name + ' does not turn with its look'); ctx[c] = flat.bare[c + '#']; }
    const without = await g.ev(() => { const L = TREE.wk; TREE.wk = []; const R = WORLDS.wk.rows; const o = {}; for (const c of ['top', 'front', 'iso', 'map', 'dir']) { const D = c === 'map' || c === 'dir' ? __map(c === 'dir') : __flat(c, 12, 14); o[c] = D.reduce((h, v) => (h * 31 + v) | 0, 7); } TREE.wk = L; return o; }); for (const c of Object.keys(without)) if (without[c] === flat.bare[c + '#']) P('7', 'bare, it is not drawn at all: ' + c);
    if (g.err.length) P('5', 'the page threw: ' + g.err[0].slice(0, 200)); say.push('one tree stood, looked past from ' + asked + ' places and turns, ' + near.leaves + ' triangles of leaves near and ' + far.leaves + ' afar, in full after ' + near.k + ' frames');
  } finally { await g.close(); }
}
/* 8 · files that do not come, or are not what they say */
async function askFiles(ctx, F, say) { const one = (x, y, f) => ({ x, y, always: 'a', looks: { a: { file: 'content/plants/' + f + '.json', from: [1, 1], to: [12, 31] } } }), bad = { gone: undefined, words: '{"kind":"x"', wrong: Object.assign(plant('wrong', PINK), { script: 'x' }), long: '{"kind":"' + 'x'.repeat(300000) + '"}', cut: 'cut', never: 'never' }, K = Object.keys(bad);
  const why = { gone: /404/, words: /not JSON|read/i, wrong: /script/, long: /long/, cut: /not fetched|could not/i, never: /in time/ };
  const g = await openPage(Object.assign({}, ctx, { decl: K.map((k, i) => one(3 + i * 3, 5, k)).concat([one(12, 12, 'pink')]), files: bad, more: 'const __st=window.setTimeout;window.setTimeout=(f,ms,...a)=>__st(f,ms>=10000?300:ms,...a);' })); try {
    if (!await settled(g)) { F.push('8 · a file that is not there: the engine loads no trees'); return; }
    const r = await g.ev(n => ({ row: WORLDS.wk.rows[5], row0: WORLDS.wk.rows0[5], grid: WORLDS.wk.grid[5].join(''), good: WORLDS.wk.grid[12][12] === TREEG, up: TREE.wk.filter(t => t.plants).length, walk: (() => { world = 'wk'; return isSolid(3, 5); })() }), 0);
    if ([r.row, r.row0, r.grid].some(s => s !== ROWS[5]) || r.walk) F.push('8 · a file that is not there: its square stays shut: ' + r.row); if (!r.good || r.up !== 1) F.push('8 · a file that is not there: ' + r.up + ' trees stand, and it is the one whose file is good');
    K.forEach((k, i) => { const t = g.told.filter(m => m.includes('wk[' + i + ']')); if (t.length !== 1 || !/^CRIT /.test(t[0]) || !why[k].test(t[0])) F.push('8 · a file that is not there: ' + k + ' is told as ' + sh(t)); });
    const see = await g.ev(() => { camSet('3d'); __put(12, 15); __see(3, 0); return [__trees().length, T3.fail]; }); if (see[0] !== 1 || see[1]) F.push('8 · a file that is not there: in 3D ' + see[0] + ' trees stand' + (see[1] ? ', and the camera gave up' : '')); if (g.err.length) F.push('8 · a file that is not there: the page threw: ' + g.err[0].slice(0, 160)); say.push(K.length + ' bad files refused');
  } finally { await g.close(); }
  const d = await openPage(Object.assign({}, ctx, { decl: [tree()], disk: true })); try { await settled(d); const r = await d.ev(() => WORLDS.wk.grid[12][12]); if (r !== '.' || d.told.length !== 1 || /^CRIT/.test(d.told[0]) || d.err.length) F.push('8 · opened from the disk: its square is ' + r + ' and it says ' + sh(d.told.concat(d.err))); } finally { await d.close(); } }
/* 9 · off */
async function askOff(ctx, F, say) { let engine; try { engine = Object.fromEntries(['engine.js', 'engine3d.js'].map(f => [f, fromGit(ctx.base)('engine/' + f)])); } catch (e) { F.push('9 · off: the engine at ' + ctx.base + ' could not be read'); return; }
  const ask = async o => { const g = await openPage(Object.assign({}, ctx, o)); try { await settled(g); const r = await g.ev(() => { const H = D => D.reduce((h, v) => (h * 31 + v) | 0, 7), w = WORLDS.wk, o = { rows: w.rows.join('\n') + w.rows0.join('\n') + w.grid.map(r => r.join('')).join('\n'), solid: [...SOLID].join('') }; const st = []; for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) { __put(x, y); if (isSolid(x, y)) continue; for (const d of ['up', 'down', 'left', 'right']) { __put(x, y); held = d; tryStep(); st.push(px - x, py - y); } } moving = false; held = null; o.steps = st.join('');
      o.flat = ['top', 'front', 'iso'].filter(k => CAMS.includes(k)).map(k => H(__flat(k, 12, 14))).join(); o.map = [H(__map(false)), H(__map(true))].join(); camSet('3d'); __put(12, 15); __see(2, 0); const see = []; T3.group.traverse(m => { if (m.isMesh) { const a = m.geometry.attributes.position.array, c = m.material.map && m.material.map.image, g = c && c.getContext ? H(c.getContext('2d').getImageData(0, 0, c.width, c.height).data) : 0; let h = 7; for (let i = 0; i < a.length; i++) h = (h * 31 + Math.round(a[i] * 1e4)) | 0; see.push([h, g, m.visible, m.position.toArray(), m.material.opacity]); } }); o.see = JSON.stringify(see); return o; }); r.err = g.err.concat(g.asked).join(); r.told = g.told; return r; } finally { await g.close(); } };
  const was = await ask({ engine }), now = await ask({}), bad = await ask({ decl: [tree({ x: 0 })] }), name = { rows: 'rows are', solid: 'solid letters are', steps: 'steps are', flat: 'flat cameras\' pictures are', map: 'map is', see: '3D scene is', err: 'errors and fetches are' };
  if (was.err || JSON.parse(was.see).length < 2) F.push('9 · off: the base\'s own page could not be asked: ' + was.err); for (const k of Object.keys(name)) { if (now[k] !== was[k]) F.push('9 · off: with no tree declared, its ' + name[k] + ' not ' + ctx.base + '\'s' + (k === 'err' ? ': ' + now.err : '')); if (bad[k] !== was[k]) F.push('9 · off: with a faulty tree declared, its ' + name[k] + ' not ' + ctx.base + '\'s' + (k === 'err' ? ': ' + bad.err : '')); }
  if (now.told.length) F.push('9 · off: with no tree declared it says ' + now.told[0]); if (bad.told.length !== 1 || !/^CRIT tree: bounds|^CRIT tree: floor|^CRIT tree: round/.test(bad.told[0])) F.push('9 · off: a faulty tree is told as ' + sh(bad.told)); say.push('off, ' + now.steps.length + ' steps and every picture the base\'s'); }

async function treesCheck({ browser, file, boot, node, base }) { const F = [], say = [];
  if (base === undefined) { const i = process.argv.indexOf('--base'); base = i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : 'origin/main'; }
  /* the engine is the same whatever page is open, so it is asked with the game's own page and never again with another shell's */
  if (!node && file && path.resolve(file) !== path.join(ROOT, 'index.html')) { console.log('  COUNT-ONLY: a tree stood in a world: asked with the game\'s own page alone'); return F; }
  askRules(F, say); askOffline(F, say); if (!node && browser) { const ctx = { browser, file, boot, base }; for (const [n, f] of [['3 to 7', askPage], ['8', askFiles], ['9', askOff]]) try { await f(ctx, F, say); } catch (e) { F.push(n + ' · the page stopped the check: ' + String(e.message).split('\n')[0].slice(0, 240)); } }
  if (say.length) console.log('  COUNT-ONLY: a tree stood in a world: ' + say.join('; ')); return F; }
module.exports = treesCheck;

if (require.main === module) (async () => {
  const args = process.argv.slice(2), arg = k => args.includes(k) ? args[args.indexOf(k) + 1] : undefined, node = args.includes('--node'); let browser, F;
  if (!node) { const { chromium } = require('playwright-core'), C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser']; let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {} if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
    if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; } browser = await chromium.launch({ executablePath: exe }); }
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 60000, polling: 50 }); await p.waitForTimeout(200); }, t0 = Date.now();
  try { F = await treesCheck({ browser, file: path.resolve(ROOT, arg('--index') || 'index.html'), boot, node }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ')]; }
  if (browser) await browser.close(); F.forEach(m => console.log('FAIL: ' + m)); console.log(F.length ? '\n' + F.length + ' thing(s) wrong with a tree stood in a world.' : 'OK — a tree stood in a world: it shuts its own square and no other, follows the calendar, is seen past, is shown by every camera and the map, refuses a bad file in words, and nothing where no world asks (' + Math.round((Date.now() - t0) / 1000) + ' s).'); process.exitCode = F.length ? 1 : 0;
})();
/* PLANTED, 2026-12-25, each alone in a copy, and each red in its own sentence: 0 its letter not solid (3) · 1 a day of the year with no look
   let through (1) · 2 the eight squares round it not asked (1) · 3 an address that climbs out of the page's folder (1) · 4 the seasons switched
   off and today's look worn (4) · 5 a look over the new year worn on no day of it (1) · 6 a plant with a fault stood (8) · 7 a refused tree's
   square left shut (8) · 8 no tree in the front camera (7) · 9 none on the map (7) · 10 every tree whole however far (5) · 11 a tree that never
   goes to glass (6) · 12 its leaves solid while its trunk is glass (6) · 13 no skin before the glass, so it is many leaves deep (6) · 14 a new day
   that changes nothing in 3D (4) · 15 the letter solid where no world stands a tree (9) · 16 leaves that keep noon's colours at night (5). */
