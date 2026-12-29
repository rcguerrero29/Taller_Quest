'use strict';
/* A BUILDING'S SHAPE, KEPT: the check (engine/engine3d.js, grep "A BUILDING'S SHAPE, KEPT").
   Run alone: `node test/lib/kept-fronts.js [--node] [--index <shell>]`; also from test/engine.smoke.js. Sentences 1 and 2 are plain node
   (--node asks them alone): the engine's own lines, cut out of its two files and run on the vendored 3D library. The rest stand on a page
   of test/lib/walkin.js's, where three small worlds with buildings are laid before the engine loads. The reference is always the engine
   itself building from nothing, its store of kept shapes emptied first; that this is what it always built is test/lib/outlines.js's to hold.

   1. NOTHING STALE. Every single thing a building says, changed alone, one after another, and the colour theme changed to others near it and
      far from it, by day's share and by dark's: whatever is stood is, byte for byte, what is worked out from nothing. And a shape is worked out
      with no clock and no dice.
   2. KEPT WHERE IT SERVES. Built again with nothing changed, or with the others in another order, every building is stood from the shape
      it had; with one changed, every one but that; under a palette of another name and the same colour, all.
   3. THE SAME PICTURE. In each theme, by day's share and by dark's, in each season and with none, at noon, at evening and at night, before a building,
      behind it where it is glass, and inside a shop where it is bare, after a change to a building, the camera turned: the first frame after a scene is built again,
      and the frame once all has come to rest, are pixel for pixel, mesh for mesh and tag for tag those of a scene built from nothing.
   4. IT SAVES THE WORK. A ride into a world with buildings works them out once; every ride back, a season and a new day work out none.
   5. IT LETS GO. However many worlds he rides between, what is held beside the standing scenes is at most the ceiling, or one world's; the
      world left longest ago goes first; what he left goes when its time is up, by itself, and what a scene wears does not; another
      theme sends it at once; what is counted is what is held; and the graphics card holds none of it once he has left.
   6. A GRAPHICS CARD THAT LOSES EVERYTHING, while he stands there and while he is away: the picture comes back the same.
   7. OFF WHERE NOTHING ASKS. A world with no building keeps nothing and sets no clock.
   The faults planted, each alone in a copy, are at the foot of the file. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const parts = require('./parts.js'), walkin = require('./walkin.js'), ROOT = parts.ROOT, { building, WALK, WIDE, ROWS } = walkin, clone = v => JSON.parse(JSON.stringify(v));

/* ── the buildings: between them every kind of piece, a display's glass and lights, a shop of the old kind, one walked into, and roofs ── */
const LONG = { pts: [[2, 7], [22, 7], [22, 12], [2, 12]], wall: '#D9925A', cap: '#CDC4B2', h: 4.2, roof: { kind: 'flat', wall: 0.2 }, fronts: [{ edge: 2, trim: '#FFF3DE', tiles: '#B5583A', pieces: [{ kind: 'bay', w: 2, display: 'cafe', awn: '#2E7D6B', lamp: true }, { kind: 'gate', w: 3, lift: 0.5, crest: true, c: '#E9C98F' }, { kind: 'arch', w: 2, display: 'jewellery' }, { kind: 'niche', w: 1.5 }, { kind: 'fan', w: 2 }, { kind: 'portal', w: 2.5 }, { kind: 'bay', w: 2, canopy: '#7A2E3A', shutter: '#3A5F52' }, { kind: 'wall', w: 5 }] }] };
const OLD = { pts: [[2, 15], [12, 15], [12, 18], [2, 18]], wall: '#A9BFA5', cap: '#8A5A3A', h: 4, fronts: [{ edge: 2, pieces: [{ kind: 'shop', w: 8, rise: 0.65, name: 'LUNA', c: '#E9C98F', roof: '#8A5A3A' }, { kind: 'wall', w: 2 }] }] };
const HIP = { pts: [[15, 15], [20, 15], [20, 18], [15, 18]], wall: '#B9573A', cap: '#5E6B4A', h: 2.5, roof: { kind: 'hip', rise: 1.2, c: '#7A2E3A' } };
const WORLD3 = { wk: [building(WALK)], wl: [LONG, OLD, HIP], wm: [HIP, OLD] };

/* ── in plain node ── */
function loadEngine() {
  const e = fs.readFileSync(path.join(ROOT, 'engine/engine.js'), 'utf8'), e3 = fs.readFileSync(path.join(ROOT, 'engine/engine3d.js'), 'utf8'), ctx = vm.createContext({ console });
  const cut = (src, from, to) => { const a = src.indexOf(from), b = a < 0 ? -1 : src.indexOf(to, a); if (a < 0 || b < 0) throw new Error('the engine has no ' + JSON.stringify(from) + ' … ' + JSON.stringify(to)); return src.slice(a, b); }, line = s => cut('\n' + e, '\n' + s, '\n' + (s.startsWith('const tc=') ? '/*' : ''));
  vm.runInContext(parts.threeText(), ctx, { filename: 'vendor/three.min.js' });
  const helpers = ['const hex2rgb=', 'const rgb2hex=', 'const mixHex=', 'const shadeHex='].map(s => { const l = e.split('\n').find(x => x.startsWith(s)); if (!l) throw new Error('engine/engine.js has no line starting ' + s); return l; }).join('\n');
  /* the theme is the engine's own `tc`, handed its two settings here; there is no clock */
  const code = '(function(T3){let world="t",tintCol=null,tintDark=false;const tintCache=new Map(),OUTL={},T3CACHE=new Map(),t3Note=()=>{};\n' + helpers + line('const tc=') + '\n' + parts.cutBuilder(e3, 'engine3d.js').code + '\n' + cut(e, 'const OUTLINEG=', '/* the tiles the game stands a person on') + '\n' + cut(e3, '/* THE BUILDINGS FROM OUTLINES (engine.js', '\nfunction t3Build(') +
    '\n;return {OUTL,T3KEPT,t3Outlines,olWalks,outlineFaults,theme(c,d){tintCol=c;tintDark=!!d;tintCache.clear();}};})';
  const T3 = { tintables: [] }, E = Object.assign(vm.runInContext(code, ctx, { filename: 'engine3d.js' })(T3), { THREE: ctx.THREE });
  E.stand = L => { E.OUTL.t = L; const g = new ctx.THREE.Group(); T3.tintables.length = 0; E.t3Outlines(g); return g.children; };
  vm.runInContext('Date=undefined;', ctx);   /* no clock to work a shape out by; the dice are the browser's own, and never fall the same twice */
  E.laid = o => { const s = clone(o); s.fronts = s.fronts || []; const w = E.olWalks(s); if (w.length) s.shops = w; return s; };
  return E; }
/* a building as it stands: its bytes, and what is said of it */
const bufs = m => [m].concat(m.children).map(k => ['position', 'normal', 'color'].map(a => k.geometry.attributes[a].array)), tags = m => JSON.stringify([m].concat(m.children).map(k => [k.userData, k.t3Top, k.material.type, k.material.transparent, k.material.opacity]));
const same = (a, b) => { const A = bufs(a), B = bufs(b); return A.length === B.length && tags(a) === tags(b) && A.every((L, i) => L.every((x, j) => { const y = B[i][j]; return x.length === y.length && Buffer.compare(Buffer.from(x.buffer, x.byteOffset, x.byteLength), Buffer.from(y.buffer, y.byteOffset, y.byteLength)) === 0; })); };
/* every number, word and yes or no an object holds, by its path */
const leaves = (o, at = []) => o && typeof o === 'object' ? Object.keys(o).flatMap(k => leaves(o[k], at.concat(k))) : /number|string|boolean/.test(typeof o) ? [at] : [], get = (o, p) => p.reduce((q, k) => q[k], o), put = (o, p, v) => { get(o, p.slice(0, -1))[p[p.length - 1]] = v; };
const other = (v, k) => typeof v === 'number' ? (k === 'edge' ? (v + 2) % 4 : v + 0.25) : typeof v === 'boolean' ? !v : /^#/.test(v) ? '#41627F' : k === 'name' ? 'NUBE' : k === 'display' ? 'bags' : k === 'kind' ? (v === 'flat' ? 'hip' : v === 'hip' ? 'tower' : 'fan') : v + 'x';
function askNode(F, say) {
  let E; try { E = loadEngine(); } catch (e) { F.push('1 · nothing stale: the engine\'s lines could not be read: ' + String(e.message).split('\n')[0]); return; }
  /* what the engine works out from nothing for these buildings, its store put back after */
  const fresh = L => { const K = [...E.T3KEPT]; E.T3KEPT.clear(); const r = E.stand(L).slice(); E.T3KEPT.clear(); K.forEach(([k, v]) => E.T3KEPT.set(k, v)); return r; };
  const START = { 'the one with a shop walked into': E.laid(building(WALK)), 'the long one': E.laid(LONG), 'the one with a shop of the old kind': E.laid(OLD), 'the one with a sloped roof': E.laid(HIP), 'the one with a wide doorway': E.laid(building(WIDE)) }; let n = 0, odd = 0;
  /* 1: each value alone. What is not stood from the shape it had was worked out just now, so only what was kept needs building again to compare */
  for (const [nm, o] of Object.entries(START)) { E.T3KEPT.clear(); const was = E.stand([o])[0]; if (!was || !was.geometry.attributes.position.count) { F.push('1 · nothing stale: ' + nm + ' was not stood, so nothing was asked'); continue; }
    if (nm.includes('long') && was.children.length !== 2) F.push('1 · nothing stale: ' + nm + ' has no glass and no lights, so theirs were not asked');
    const K0 = E.T3KEPT.get('t'), P = leaves(o).filter(p => p[0] !== 'tiles' && !(p[0] === 'shops' && p[2] !== 'block' && p.length > 3));
    for (const p of P) { const c = E.laid(o), what = nm + ', its ' + p.join('.') + ' changed'; if (c.shops) c.shops = c.shops.map(s => Object.assign({}, s, { block: clone(s.block) }));
      let m; try { put(c, p, other(get(c, p), p[p.length - 1])); if (o.shops && p[0] === 'fronts') c.shops = E.olWalks(c); m = E.stand([c])[0]; if (!m) throw new Error('nothing stood'); } catch (e) { odd++; continue; } finally { E.T3KEPT.set('t', K0); }   /* a change nothing could be built from is no question */
      n++; if (m.geometry === was.geometry || m.children.some(k => was.children.some(q => q.geometry === k.geometry))) { if (!same(m, fresh([c])[0])) F.push('1 · nothing stale: ' + what + ', stands in the shape it had'); } } }
  if (n < 120 || odd > n / 5) F.push('1 · nothing stale: only ' + n + ' things were asked, and ' + odd + ' could not be');
  /* the theme: each beside the one before it, one colour by day's share and by dark's among them,
     and two (#617D4F, #627D4F) so near that black, a middle grey, white and a brick red come out of both the same, and these walls do not */
  const T = [[null], ['#2E7D4F'], ['#2E7D4F', 1], ['#2E7D52'], ['#2E7D52', 1], ['#7FD8A0', 1], ['#7FD8A0'], ['#2E8250'], ['#617D4F'], ['#627D4F'], ['#F0A868', 1], [null, 1]], all = Object.values(START); let differ = 0, hold = null; E.T3KEPT.clear();
  T.forEach(([c, d], i) => { E.theme(c, d); let got; try { got = E.stand(all).slice(); } catch (e) { F.push('1 · nothing stale: a shape cannot be worked out: ' + String(e.message).split('\n')[0]); return; } const want = fresh(all); if (hold && !want.every((m, k) => same(m, hold[k]))) differ++; hold = want;
    got.forEach((m, k) => { if (!same(m, want[k])) F.push('1 · nothing stale: the theme gone to ' + (c || 'none') + (d ? ', dark' : '') + ', ' + Object.keys(START)[k] + ' stands in the colours it had'); }); });
  if (differ < T.length - 2) F.push('1 · nothing stale: only ' + differ + ' of ' + (T.length - 1) + ' changes of theme show in a shape, so little was asked'); E.theme(null, false);
  { const a = fresh(all), b = fresh(all); a.forEach((m, k) => { if (!same(m, b[k])) F.push('1 · nothing stale: ' + Object.keys(START)[k] + ' comes out another way each time it is worked out, so a kept shape is not the one it would have had'); }); }
  /* 2: kept where it serves */
  E.T3KEPT.clear(); const A = E.stand(all).slice(), at = '2 · kept where it serves: ', G = L => L.map(m => [m].concat(m.children).map(k => k.geometry)), g0 = G(A), eq = (a, b) => a.length === b.length && a.every((g, i) => g === b[i]);
  const again = E.stand(all.map(o => E.laid(o))).slice(); G(again).forEach((g, k) => { if (!eq(g, g0[k])) F.push(at + Object.keys(START)[k] + ' is worked out again with nothing changed'); if (again[k] === A[k] || again[k].material === A[k].material) F.push(at + Object.keys(START)[k] + ' stands again as the very mesh or material it was, so what was done to that one stays on it'); });
  const back = E.stand(all.slice().reverse()).slice().reverse(); G(back).forEach((g, k) => { if (!eq(g, g0[k])) F.push(at + 'in another order, ' + Object.keys(START)[k] + ' is worked out again'); if (back[k].userData.outline !== all.length - 1 - k) F.push(at + 'in another order, ' + Object.keys(START)[k] + ' says it is building ' + back[k].userData.outline); });
  const one = all.slice(); one[2] = Object.assign({}, one[2], { wall: '#41627F' }); G(E.stand(one)).forEach((g, k) => { if ((k === 2) === eq(g, g0[k])) F.push(at + 'one building changed, ' + Object.keys(START)[k] + (k === 2 ? ' is not worked out again' : ' is worked out again too')); });
  /* a shop's doorway changed alone, moved, made two squares wide or one, or painted: its building is told from the one it was */
  [['moved', 0, w => { w.door = [11, 14]; }], ['made two squares wide', 0, w => { w.wide = 2; }], ['painted', 0, w => { w.doorway = { c: '#B0302A', mark: 'key' }; }], ['made one square wide again', 4, w => { delete w.wide; }]].forEach(([why, i, f]) => { const o = clone(all[i]); delete o.shops; f(o.fronts[0].pieces[1].walk); E.T3KEPT.clear(); const was = G(E.stand(all))[i], L = all.slice(); L[i] = E.laid(o); const m = E.stand(L)[i]; if (eq(G([m])[0], was) || !same(m, fresh(L)[i])) F.push(at + 'its doorway ' + why + ', ' + Object.keys(START)[i] + ' stands in the shape it had'); }); E.stand(one);
  if (E.T3KEPT.get('t').by.size !== all.length) F.push(at + 'a building that is gone leaves its shape behind: ' + E.T3KEPT.get('t').by.size + ' are kept for ' + all.length);
  say.push(n + ' things a building says and ' + differ + ' themes changed one at a time'); }

/* ── in the page ── */
function inKept() { checkTalk = () => {}; camSet('3d'); const D = window.Date, clone3 = THREE.BufferGeometry.prototype.clone, T = window.__timers = []; let copies = 0, made = 0, hour = 12;
  window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else { super(); this.setHours(hour, 0, 0, 0); } } static now() { return 1.7e12; } };   /* the wall clock stands: a person's eyes blink by it */
  window.__hour = h => { hour = h; };
  THREE.BufferGeometry.prototype.clone = function () { copies++; return clone3.call(this); };   /* each part baked is one copy of a shape of the library's: how much work a building was */
  { const f = t3Outlines; t3Outlines = g => { const c = copies, st = window.setTimeout; f(g); made += copies - c; }; }
  { const st = window.setTimeout, ct = window.clearTimeout; let on = false, n = 0; window.setTimeout = (f, ms, ...a) => { if (!on) return st(f, ms, ...a); T.push({ id: --n, f, ms, at: performance.now() }); return n; }; window.clearTimeout = id => { const i = T.findIndex(t => t.id === id); if (i >= 0) T.splice(i, 1); else ct(id); };
    const g = t3Build; t3Build = k => { on = true; try { g(k); } finally { on = false; } }; window.__due = () => T.slice().sort((a, b) => a.at + a.ms - b.at - b.ms)[0];
    /* the clock moved on to `share` of what one was set for, and it rung */
    window.__ring = (d, share) => { T.splice(T.indexOf(d), 1); __tick(d.ms * share); on = true; try { d.f(); } finally { on = false; } }; }
  window.__made = () => { const n = made; made = 0; return n; };
  window.__none = Object.keys(WORLDS).find(w => !/^w[klm]$/.test(w) && WORLDS[w].grid && !OUTL[w]);
  window.__go = (w, x, y, yaw) => { __put(x, y); world = w; T3.yaw = yaw || 0; T3.turn = null; };
  window.__ride = w => { __go(w, w === __none ? 1 : 12, w === __none ? 1 : 20, 0); t3Invalidate(); made = 0; __tick(16); draw3d(); return __made(); };   /* as the engine does when he comes in on the motorbike: the place, then every scene built again */
  window.__walk = w => { __go(w, w === __none ? 1 : 12, w === __none ? 1 : 20, 0); made = 0; __tick(16); draw3d(); return __made(); };
  window.__blds = () => T3.group.children.filter(o => o.userData.building); window.__geos = () => __blds().flatMap(b => [b].concat(b.children)).map(m => m.geometry);
  window.__px = () => { const gl = T3.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
  window.__differ = (a, b) => { let n = a.length === b.length ? 0 : 1e9; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++; return n; };
  const hash = A => { let h = 7; const u = new Uint32Array(A.buffer, A.byteOffset, A.length); for (let i = 0; i < u.length; i++) h = (Math.imul(h, 31) + u[i]) | 0; return h; };
  window.__told = () => __blds().map(b => [b].concat(b.children).map(m => [['position', 'normal', 'color'].map(k => hash(m.geometry.attributes[k].array)).join(), JSON.stringify(Object.assign({}, m.userData, { solid3: 0, glass3: 0, film3: 0, coat3: 0, whole3: 0, pale3: 0, viewT: 0, box3: 0 })), m.material.type, m.material.transparent, +m.material.opacity.toFixed(4), m.material.color.getHexString(), m.visible, m.renderOrder, m.t3Top].join('|')).join(' + '));
  /* a scene built again and looked at: its first frame, and the frame once whatever moves has come to rest */
  window.__see = () => { t3Invalidate(); __tick(16); draw3d(); const first = __px(), told0 = __told(); __pass(24, 40, true); return { first, told0, rest: __px(), told: __told() }; };
  /* how much of the picture is a building */
  window.__shown = () => { const a = __px(), B = __blds(); B.forEach(b => { b.__was = b.visible; b.visible = false; }); T3.renderer.render(T3.scene, T3.cam); const b = __px(); B.forEach(q => { q.visible = q.__was; }); return __differ(a, b); };
  /* every list of points held for buildings: by the store, and by the scenes that stand */
  window.__held = () => { const S = new Set(), K = new Set(), size = X => [...X].reduce((n, a) => n + a.byteLength, 0); T3CACHE.forEach(e => e.grp.children.forEach(b => { if (b.userData.building) [b].concat(b.children).forEach(m => Object.values(m.geometry.attributes).forEach(a => S.add(a.array))); }));
    const by = [...T3KEPT].map(([w, e]) => { const mine = new Set(); e.by.forEach(s => ['geo', 'glass', 'lit'].forEach(k => { if (s[k]) Object.values(s[k].attributes).forEach(a => mine.add(a.array)); })); mine.forEach(a => { if (!S.has(a)) K.add(a); }); return { w, says: e.bytes, is: size(mine), worn: [...mine].every(a => S.has(a)) }; }); return { by, beside: size(K) }; }; }
const open = async ({ ctx }) => { const g = await walkin.openPage(Object.assign({}, ctx, { viewport: { width: 420, height: 320 }, outl: WORLD3.wk, more: ['wl', 'wm'].map(w => 'WORLD_DEFS.' + w + '=' + JSON.stringify(ROWS) + ';OUTLINES.' + w + '=' + JSON.stringify(WORLD3[w]) + ';').join('') + '\n' })); await g.ev(inKept); return g; };
const PLACES = [['before a building', 'wl', 12, 17, 0], ['behind a building, which is glass', 'wl', 10, 6, 0], ['inside a shop, its building bare', 'wk', 12, 11, 0], ['inside a shop, the camera behind', 'wk', 11, 12, Math.PI], ['behind the shop', 'wk', 12, 4, 0], ['beside it, the camera turned', 'wk', 20, 16, 1.1]];
async function askSame(g, F, say) { const at = '3 · the same picture: ', K = await g.ev(() => { if (typeof T3KEPT === 'undefined') return null; return { themes: Object.keys(THEMES), seasons: Object.keys(SEAS()) }; }); if (!K) { F.push(at + 'the engine keeps nothing: it has no T3KEPT'); return; }
  let n = 0, glass = 0, bare = 0; const looks = new Set();
  const ask = async (state, w) => { for (const [where, id, x, y, yaw] of PLACES.filter((p, i) => !w || (w === 'one' ? i === 0 : p[1] === w))) { const r = await g.ev(([w, x, y, yaw]) => { __go(w, x, y, yaw); const o = {}, turn = __see(); const was = __geos(); __made(); const kept = __see(); o.made = __made(); o.held = __geos().every((q, i) => q === was[i]); o.shown = __shown(); T3KEPT.clear(); const none = __see(); o.fresh = __geos().some(q => was.indexOf(q) >= 0);
        ['turn', 'kept'].forEach(k => { const a = k === 'turn' ? turn : kept; o[k] = [__differ(a.first, none.first), __differ(a.rest, none.rest), a.told0.filter((v, i) => v !== none.told0[i]).length, a.told.filter((v, i) => v !== none.told[i]).length]; }); o.look = none.told.join(); o.glass = __blds().some(b => b.material.transparent); o.film = __blds().some(b => b.userData.film3 && b.userData.film3.visible); return o; }, [id, x, y, yaw]);
      n++; looks.add(r.look); if (r.glass) glass++; if (r.film) bare++; const from = at + state + ', ' + where + ', '; if (r.shown < 400) F.push(from + 'only ' + r.shown + ' pixels are a building, so nothing was asked'); if (!r.held || r.made) F.push(from + 'a scene built again works out its buildings anew (' + r.made + ' parts)'); if (r.fresh) F.push(from + 'the reference was not built from nothing');
      [['turn', 'as it changes'], ['kept', 'built once more']].forEach(([k, why]) => { const [a, b, c, d] = r[k]; if (a || b) F.push(from + why + ': ' + a + ' pixels of the first frame and ' + b + ' at rest are not those of a scene built from nothing'); else if (c || d) F.push(from + why + ': ' + Math.max(c, d) + ' building(s) are not what is built from nothing'); }); } };
  await ask('as the page opens');
  for (const t of K.themes) { await g.ev(t => { themeName = t; applyTheme(); }, t); await ask('in the theme ' + t, 'one'); } await g.pp.emulateMedia({ colorScheme: 'dark' }); await g.ev(() => applyTheme()); await ask('the same by dark', 'one'); await g.pp.emulateMedia({ colorScheme: 'light' }); await g.ev(() => applyTheme());
  /* a palette of his own, changed under one name */
  for (const c of ['#2E7D4F', '#2E7D52', '#C02060']) { await g.ev(c => { customTheme = JSON.parse(JSON.stringify(Object.assign({ n: 'x' }, THEMES.forest))); customTheme.light.accent = c; themeName = 'custom'; applyTheme(); }, c); await ask('in a palette of his own of ' + c, 'one'); } await g.ev(() => { themeName = 'meridian'; applyTheme(); });
  for (const s of ['off'].concat(K.seasons, 'auto')) { await g.ev(s => seasonSet(s), s); await ask('the season ' + s, 'one'); }
  for (const h of [18, 23]) { await g.ev(h => __hour(h), h); await ask('at ' + h, h === 23 ? 'wl' : undefined); } await g.ev(() => __hour(12));
  await g.ev(() => { const o = OUTL.wl[1], p = o.fronts[0].pieces[0]; p.name = 'NUBE'; p.c = '#41627F'; OUTL.wl[2].h = 3.5; OUTL.wl[0].fronts[0].pieces.reverse(); }); await ask('another name, colour, height and order of windows', 'wl');
  await g.ev(() => { OUTL.wl.reverse(); }); await ask('the buildings in another order', 'wl'); await g.ev(() => { OUTL.wl.reverse(); });
  if (glass < 6) F.push(at + 'only ' + glass + ' of ' + n + ' places have a building gone to glass'); if (bare < 2) F.push(at + 'only ' + bare + ' of ' + n + ' have a building bare round him'); if (looks.size < 15) F.push(at + 'only ' + looks.size + ' looks were met'); say.push(n + ' scenes built again the same, ' + glass + ' with a building of glass and ' + bare + ' bare round him'); }
async function askWork(g, F, say) { const at = '4 · it saves the work: ', r = await g.ev(() => { T3KEPT.clear(); __ride(__none); const o = { first: __ride('wl'), none: __none }; o.rides = [0, 1, 2].map(() => { __ride(__none); return __ride('wl'); }); seasonSet('off'); __tick(16); draw3d(); o.season = __made(); seasonSet('auto'); t3Invalidate(); __tick(16); draw3d(); o.day = __made(); return o; });
  if (r.first < 200) F.push(at + 'the first ride in works out ' + r.first + ' parts, so nothing was asked'); if (r.rides.some(Boolean)) F.push(at + 'the rides back work out ' + r.rides + ' parts, and it is none'); if (r.season || r.day) F.push(at + 'a season works out ' + r.season + ' parts and a new day ' + r.day + ', and it is none'); say.push('a ride in worked out ' + r.first + ' parts once and ' + Math.max(...r.rides) + ' after'); }
async function askMemory(g, F, say) { const at = '5 · it lets go: ', r = await g.ev(() => { const o = { keep: Object.assign({}, T3KEEP), far: [] }, most = T3KEEP.most, home = __none, names = () => [...T3KEPT.keys()].sort().join(), heavy = (w, k) => { T3KEPT.get(w).bytes = most * k; };
      const rule = why => { const L = [...T3KEPT.values()].filter(e => ![...T3CACHE.values()].some(c => c.grp === e.grp)).map(e => e.bytes), n = L.reduce((a, b) => a + b, 0); if (n > Math.max(most, ...L)) o.far.push(why + ' ' + (n / 1e6).toFixed(0) + ' MB'); };
      T3KEPT.clear(); __ride(home); const cards = T3.renderer.info.memory.geometries; o.empty = __held().beside; __ride('wl'); o.honest = __held().by; o.card = [T3.renderer.info.memory.geometries - cards]; __ride(home); o.card.push(T3.renderer.info.memory.geometries - cards); o.one = __held();
      /* weighed as worlds of the largest kind: which go, and which stay */
      heavy('wl', 0.6); rule('one'); __ride('wk'); heavy('wk', 0.6); rule('two'); o.two = names(); __ride('wm'); heavy('wm', 0.6); rule('three'); o.three = names(); __ride(home); rule('home'); o.home = names();
      for (let i = 0; i < 12; i++) { const w = ['wl', 'wk', 'wm'][(i * 5 + (i >> 1)) % 3]; __ride(w); heavy(w, 0.35 + 0.1 * (i % 5)); rule('ride ' + i); }
      T3KEPT.clear(); __ride('wl'); heavy('wl', 3); __ride(home); rule('one alone'); o.alone = names(); o.back = __ride('wl'); heavy('wl', 3); __ride('wm'); o.beside = names(); __ride(home); rule('after one alone'); o.after = names();
      /* walked away from, its scene stands still: nothing of it counts, and it is there to walk back into */
      T3KEPT.clear(); __ride('wl'); heavy('wl', 3); __walk('wm'); __walk(home); heavy('wm', 0.9); o.stand = names() + ' ' + __held().beside + ' ' + __timers.length;
      /* walked there and back and then ridden off: every scene is let go in one moment, and the one he stood in last is the one he left last */
      T3KEPT.clear(); __ride('wl'); heavy('wl', 0.6); __walk('wm'); heavy('wm', 0.6); __walk('wl'); __ride(home); o.last = names();
      /* its time: the clock it set, run early and then when it says */
      T3KEPT.clear(); __ride('wl'); __ride(home); __ride('wm'); let d = __due(); o.due = d ? d.ms : null; if (d) { __ring(d, 0.6); o.early = names(); d = __due(); o.again = d ? d.ms : null; if (d) __ring(d, 1); o.gone = names(); o.left = __timers.length; }
      T3KEPT.clear(); __ride('wl'); __ride(home); themeName = 'forest'; applyTheme(); __tick(16); draw3d(); o.theme = names(); themeName = 'meridian'; applyTheme(); T3KEPT.clear(); __ride(home); return o; });
  const mb = v => (v / 1e6).toFixed(1) + ' MB'; if (!(r.keep.most > 0 && r.keep.most <= 256e6)) F.push(at + 'the ceiling is ' + mb(r.keep.most)); if (!(r.keep.away >= 6e4 && r.keep.away <= 36e5)) F.push(at + 'what he left is kept ' + r.keep.away + ' ms');
  if (r.empty) F.push(at + mb(r.empty) + ' is held before he has been anywhere'); r.honest.concat(r.one.by).forEach(e => { if (e.says !== e.is || !e.is) F.push(at + e.w + ' is counted as ' + e.says + ' bytes and is ' + e.is); }); if (!r.honest[0].worn) F.push(at + 'what stands is not what is kept, so it is held twice');
  if (r.one.beside !== r.one.by[0].is) F.push(at + 'once he has left, ' + r.one.beside + ' bytes are held beside the scenes'); if (r.card[0] < 3 || r.card[1]) F.push(at + 'the graphics card holds ' + r.card[0] + ' shapes more while he is there and ' + r.card[1] + ' once he has left');
  if (r.far.length) F.push(at + 'past the ceiling: ' + r.far.slice(0, 3).join('; ')); [['two', 'wk,wl', 'he stands in the second of two worlds'], ['three', 'wk,wm', 'he stands in the third, each more than half the ceiling'], ['home', 'wm', 'he has left all three'], ['alone', 'wl', 'he has left one larger than the ceiling'], ['beside', 'wl,wm', 'he stands in another after it'], ['after', 'wm', 'he has left that too'], ['stand', 'wl,wm 0 0', 'he walked away from two whose scenes still stand (kept, bytes beside them, clocks set)'], ['last', 'wl', 'he walked to a second, back to the first, and rode off'], ['early', 'wl,wm', 'its time is not up'], ['gone', 'wm', 'its time is up and he stands in another'], ['theme', '', 'the theme is another']].forEach(([k, want, why]) => { if (r[k] !== want) F.push(at + 'when ' + why + ', kept are ' + (r[k] || 'none') + ', and it is ' + (want || 'none')); });
  if (r.back) F.push(at + 'a world larger than the ceiling, left once and come back to, is worked out again'); if (r.due === null || Math.abs(r.due - r.keep.away) > 1000) F.push(at + 'the clock is set for ' + r.due + ' ms, and what he left is kept ' + r.keep.away); if (r.again === null || r.left) F.push(at + 'run early, it sets ' + r.again + '; and ' + r.left + ' are left when nothing waits'); say.push('of three worlds never more than ' + mb(r.keep.most) + ' beside the scenes, gone after ' + r.keep.away / 6e4 + ' minutes'); }
async function askLost(g, F, say) { const at = '6 · a graphics card that loses everything: ', lose = () => g.ev(async () => { const gl = T3.renderer.getContext(), x = gl.getExtension('WEBGL_lose_context'), c = T3.renderer.domElement, on = n => new Promise(r => c.addEventListener(n, r, { once: true })); if (!x) return false; window.__wait = window.__wait || window.setTimeout; const a = on('webglcontextlost'); x.loseContext(); await a; __tick(16); draw3d(); const b = on('webglcontextrestored'); await new Promise(r => __wait(r, 50)); x.restoreContext(); await b; return true; });
  const start = () => g.ev(() => { T3KEPT.clear(); __go('wl', 12, 17, 0); window.__sure = __see(); return __shown(); }), end = f => g.ev(f => { const o = {}; if (f) { __go('wl', 12, 17, 0); __made(); } else { __tick(16); draw3d(); o.now = __differ(__px(), __sure.rest); __made(); } const a = __see(); o.made = __made(); o.first = __differ(a.first, __sure.first); o.rest = __differ(a.rest, __sure.rest); o.fail = T3.fail; return o; }, f);
  for (const away of [false, true]) { const why = away ? 'while he is away, ' : 'while he stands there, ', s = await start(); if (s < 400) F.push(at + 'no building is in the picture'); if (away) await g.ev(() => __ride(__none)); if (!await lose()) { F.push(at + 'this browser cannot lose one, so nothing was asked'); return; } const r = await end(away); if (r.now) F.push(at + why + r.now + ' pixels of the next frame are not what they were'); if (r.first || r.rest) F.push(at + why + 'the scene built again after it is ' + Math.max(r.first, r.rest) + ' pixels off'); if (r.made) F.push(at + why + 'the buildings are worked out again'); if (r.fail) F.push(at + why + 'the 3D camera gave up'); } say.push('a graphics card lost twice'); }
async function askOff(ctx, F, say) { const g = await walkin.openPage(Object.assign({}, ctx, { viewport: { width: 420, height: 320 }, outl: [] })); try { await g.ev(inKept); const r = await g.ev(() => { const L = Object.keys(WORLDS).filter(w => WORLDS[w].grid && !(OUTL[w] || []).length).slice(0, 12); L.forEach(w => { __ride(w); __walk(w); }); seasonSet('off'); draw3d(); seasonSet('auto'); draw3d(); return { n: L.length, kept: T3KEPT.size, timers: __timers.length, fail: T3.fail }; });
  if (r.n < 2 || r.fail) F.push('7 · off: only ' + r.n + ' worlds were asked' + (r.fail ? ', and the 3D camera gave up' : '')); if (r.kept || r.timers) F.push('7 · off: with no building anywhere, ' + r.kept + ' worlds are kept and ' + r.timers + ' clocks set'); if (g.err.length) F.push('7 · off: the page threw: ' + g.err[0].slice(0, 200)); say.push(r.n + ' worlds with no building keep nothing'); } finally { await g.pp.close(); } }

async function keptCheck({ browser, file, boot, node, only }) { const F = [], say = [], runs = k => !only || only.includes(k);
  /* the engine is the same whatever page is open, so it is asked with the game's own page and never again with another shell's */
  if (!node && file && path.resolve(file) !== path.join(ROOT, 'index.html')) { console.log('  COUNT-ONLY: a building\'s shape kept: asked with the game\'s own page alone'); return F; }
  if (runs('1')) askNode(F, say);
  if (!node && browser) { const ctx = { browser, file, boot }; try { const g = await open({ ctx }); try { if (g.told.length) F.push('the worlds of this check are refused at boot: ' + g.told[0]); else if (!await g.ev(() => !!window.THREE && CAMS.indexOf('3d') >= 0)) F.push('3 · the same picture: the page has no 3D camera, so nothing was asked');
        else for (const [n, f] of [['3', askSame], ['4', askWork], ['5', askMemory], ['6', askLost]]) if (runs(n)) { const k = F.length; await f(g, F, say); if (F.length > k + 12) F.splice(k + 12, 1e4, n + ' · and ' + (F.length - k - 12) + ' more like these'); } if (g.err.length) F.push('the page threw: ' + g.err[0].slice(0, 200)); if (await g.ev(() => T3.fail)) F.push('the 3D camera gave up'); } finally { await g.pp.close(); } if (runs('7')) await askOff(ctx, F, say); } catch (e) { F.push('the page stopped the check: ' + String(e.message).split('\n')[0].slice(0, 240)); } }
  if (say.length) console.log('  COUNT-ONLY: a building\'s shape kept: ' + say.join('; ')); return F; }
module.exports = keptCheck;

if (require.main === module) (async () => {
  const args = process.argv.slice(2), arg = k => args.includes(k) ? args[args.indexOf(k) + 1] : undefined, node = args.includes('--node'), only = arg('--only'); let browser, F;
  if (!node) { const { chromium } = require('playwright-core'), C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser']; let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {} if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
    if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; } browser = await chromium.launch({ executablePath: exe }); }
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 60000, polling: 50 }); await p.waitForTimeout(200); }, t0 = Date.now();
  try { F = await keptCheck({ browser, file: path.resolve(ROOT, arg('--index') || 'index.html'), boot, node, only: only && only.split(',') }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ')]; }
  if (browser) await browser.close(); F.forEach(m => console.log('FAIL: ' + m)); console.log(F.length ? '\n' + F.length + ' thing(s) wrong with a building\'s shape kept.' : 'OK — a building\'s shape is kept: never a stale one' + (node ? '' : ', the same picture as one built from nothing, the work done once, and let go when it is done with') + ' (' + Math.round((Date.now() - t0) / 1000) + ' s' + (node ? ', no browser' : '') + (only ? ', only ' + only : '') + ').'); process.exitCode = F.length ? 1 : 0;
})();

/* PLANTED, each alone in a copy, each red in its own sentence (2026-12-26). 1: what is compared leaves out the name, the colours, the shops walked into, or the
   roof, or is only the building's place in the list; the theme told by four colours put through it, or by its colour without dark, or not asked; the dice in a
   wall's colour. 2: the store never read; a gone building's shape left in it; one building changed and all worked out again; a building tagged by its first place;
   the material kept with the shape. 3: a kept building without its window glass, without its lights, or without its height; the theme told by its name. 4: shapes gone the moment he
   leaves; the season compared too. 5: no ceiling; the newest world let go first; the world he walked back into let go first; the last world let go when it alone is over; no clock; nothing let go by time;
   what a scene wears let go; another theme's kept; the glass and lights not counted; a second copy standing; the card counted as holding them. 6: the points
   spoilt once the card has them. 7: a world with no building entered in the store; a clock set where nothing is kept.
   2, of a doorway changed alone (2026-12-27): what is compared leaves out how wide it is, or all a shop walked into says. */
