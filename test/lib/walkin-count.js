'use strict';
/* A SHOP WALKED INTO: A COUNT AFTER ITS NAME, AND A LAMP BESIDE ITS SIGN — the check (engine/engine.js and engine/engine3d.js, grep "A COUNT AFTER ITS NAME").
   A shop walked into may ask, in its `walk`, for `count` (a whole number from 0 to 99, or a function that answers one) and for `lamp` (true or false, or a
   function that answers one). Both are asked of the shop as it is built, its triangles in its own frame, and C6 of the picture the 3D camera paints.
   Run alone: `node test/lib/walkin-count.js [--node] [--index <shell>] [--base <ref>]`; C6 also from test/engine.smoke.js (the part `rest`). C1 to C5 are plain
   node (--node asks them alone), on the engine's own lines cut out of its two files (test/lib/walkin.js, loadEngine); C6 stands on a page of that check's.
         `node test/lib/walkin-count.js --selftest`   every planted fault, each alone in a copy of the engine's text held in memory, never on disk

   C1. TOLD TO THE RULES. Every good count and lamp, as a value and as a function, is let through on each of the four sides; each wrong one is refused in
       words of its own; a name that leaves no room for the count, or for the lamp, is refused, and the longest that does is let through; a shop nobody walks
       into has neither; and what the engine keeps is its own copy.
   C2. THE COUNT AS IT IS DRAWN. Every digit is read back against a picture of it drawn by hand; the count stands after the name, on the name's board, on its
       foot line, smaller than its capitals and no smaller than is told from the street; the name is whole, and no smaller than the longest name the rules
       let through on that front; nought, nothing and an answer that is no count draw none; and the world changes it with nothing built again.
   C3. THE NAME STAYS WHERE IT IS. Whatever the count, the letters of the name are the same triangles.
   C4. THE LAMP. None unless it is asked for. Asked for, it stands beside the sign and clear of it, over a person's head, on the building's own half square,
       and the way in and the squares before the doors are as they were without it; it is lit when the world says so and dark otherwise, at once and when a
       function's answer changes, and dark when that answer is no answer; lit, it is a light the night does not dim, and its glow on the wall is small.
   C5. OFF WHERE NOTHING ASKS. A shop that asks for neither is, mesh for mesh and number for number, the shop the base's engine builds.
   C6. IN THE PICTURE (a page). By day, at dusk and at night the lit lamp is told from the dark one and from the wall beside it, at night more than by day,
       and nothing of the picture outside its small glow changes with it; the world changes the count and the lamp while he stands there, and the scene is
       not built again.
   PLANTED: the list is PLANTS, at the foot, with the sentence each must turn red; those of the page are written there in words. */
const fs = require('fs'), path = require('path');
const walkin = require('./walkin.js'), { building, WALK, turned, loadEngine, openPage, fromTree, fromGit, ROWS } = walkin, { looker, readSign } = require('./walkin-front.js'), ROOT = require('./parts.js').ROOT;
const f2 = v => Math.round(v * 100) / 100, sh = v => JSON.stringify(v), SAYS = 'refused by the rules';
/* the ten digits as a person draws them, by hand, on five by seven */
const DIGITS = { 0: '.###./#...#/#...#/#...#/#...#/#...#/.###.', 1: '..#../.##../..#../..#../..#../..#../.###.', 2: '.###./#...#/....#/...#./..#../.#.../#####', 3: '.###./#...#/....#/..##./....#/#...#/.###.',
  4: '...#./..##./.#.#./#..#./#####/...#./...#.', 5: '#####/#..../####./....#/....#/#...#/.###.', 6: '.###./#..../#..../####./#...#/#...#/.###.', 7: '#####/....#/...#./..#../..#../.#.../.#...',
  8: '.###./#...#/#...#/.###./#...#/#...#/.###.', 9: '.###./#...#/#...#/.####/....#/....#/.###.' };
/* the shop of the check: `w` wide from `u0` along its front, its door on the square `x`, a painted doorway `port`, `more` of its walk; `count` and `lamp` are
   laid on the walk itself after it is made, for a function does not come through a copy made of text */
const walkOf = o => o.fronts[0].pieces.find(q => q.walk).walk;
const shop = ({ w = 8, u0 = 3, x = 12, name = 'SOLPAN', port = null, count, lamp, ...more } = {}) => { const hi = 19 - u0, lo = hi - w, L = Math.ceil(lo + 0.35);   /* along the south side a front runs from the right */
  const b = building(Object.assign({}, WALK, { door: [x, 14], keeper: [L, 9], things: [{ kind: 'counter', at: [L, 10], w: 2 }] }, port ? { doorway: port } : {}, more)), p = b.fronts[0].pieces; Object.assign(p[1], { w, name }); p[0].w = u0; p[2].w = 14 - w - u0; b.fronts[0].pieces = p.filter(q => q.w > 0);
  if (count !== undefined) walkOf(b).count = count; if (lamp !== undefined) walkOf(b).lamp = lamp; return b; };
const turn = (o, k) => { const w = walkOf(o), t = turned(o, k), v = walkOf(t); ['count', 'lamp'].forEach(q => { if (typeof w[q] === 'function') v[q] = w[q]; }); return t; };
const RED = { c: '#B0302A', mark: 'key' }, PALE = { c: '#F1D9A0', mark: 'gate' };
const LOOKS = [['the example, 8 wide', {}], ['beside a painted doorway', { port: RED }], ['low, under steps, with an awning', { h: 3.3, top: 'steps', windows: 'square', awn: '#B5553A' }],
  ['its narrowest, the longest name it has room for', { w: 6, u0: 4, x: 13, h: 4.2, name: 'longest' }], ['its narrowest beside a painted doorway, the longest name', { w: 6, u0: 4, x: 13, port: RED, name: 'longest' }],
  ['its widest, the door near an end, under a ledge', { w: 12, u0: 1, x: 7, h: 4.6, top: 'ledge', name: 'FERRETERÍA' }], ['a doorway two squares wide, painted', { wide: 2, port: PALE }], ['a name with marks over its letters', { name: 'ÑANDÚ', h: 5 }]];
const COUNTS = [3, 10, 27, 45, 68, 99, 1];   /* between them every digit, one wide and two */
const asks = (E, o) => { try { return E.outlineFaults({ t: [o] }, { t: ROWS }, []).map(f => f.msg); } catch (e) { return ['it threw: ' + String(e.message).split('\n')[0]]; } };
/* the longest name of the widest letter the rules let through on a shop: found by asking them, never worked out here */
const longest = (E, m) => { for (let n = 24; n > 0; n--) if (!asks(E, shop(Object.assign({}, m, { name: 'W'.repeat(n) }))).length) return n; return 0; };
const named = (E, m) => (m.name === 'longest' ? Object.assign({}, m, { name: 'W'.repeat(longest(E, m)) }) : m);
/* a building stood in the cut engine as it is, and never a copy of it: its shop as it was read, the shop's group, and the front's own mesh */
function stand(E, o) { const w = E.olWalks(o), s = Object.assign({}, o, w.length ? { shops: w } : {}); E.OUTL.t = [s]; const g = new E.THREE.Group(); E.t3Outlines(g); E.t3WalkIns(g); g.updateMatrixWorld(true); E.T3.group = g;
  const grp = g.children.find(m => m.userData.walkin), front = grp && grp.children.find(m => m.userData.part === 'front'); return { s: w[0], g, grp, front, mesh: g.children.find(m => m.userData.building) }; }
const tris = m => { const P = m.geometry.attributes.position.array, C = m.geometry.attributes.color.array, o = []; for (let i = 0; i < P.length; i += 9) o.push({ v: [0, 3, 6].map(k => [P[i + k], P[i + k + 1], P[i + k + 2]]), c: [C[i], C[i + 1], C[i + 2]] }); return o; };
const bake = (E, L) => { const B = E.t3BakeParts(L, h => h, null), o = []; for (let i = 0; i < B.pos.length; i += 9) o.push({ v: [0, 3, 6].map(k => [B.pos[i + k], B.pos[i + k + 1], B.pos[i + k + 2]]), c: [B.col[i], B.col[i + 1], B.col[i + 2]] }); return o; };
const kid = (front, k) => (front ? front.children.filter(m => m.userData[k] !== undefined && m.visible && m.geometry.attributes.position.count > 0) : []);
const ext = (T, k) => { let lo = Infinity, hi = -Infinity; T.forEach(t => t.v.forEach(p => { if (p[k] < lo) lo = p[k]; if (p[k] > hi) hi = p[k]; })); return [lo, hi]; };
const lum = c => { const v = c.map(q => (q > 1 ? q / 255 : q)).map(q => (q <= 0.03928 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
/* triangles that face the street, read as a person facing them reads: the ink on a grid, cut at the gaps, each run held to the ten pictures */
function readCount(T, cell) { const z = ext(T, 2)[1], S = readSign(T.filter(t => t.v.every(p => p[2] > z - 0.004)), cell), far = [];
  const word = S.read.map(r => { const got = [...r.split(':')[1].replace(/\//g, '')].map(q => (q === '#' ? 1 : q === '+' ? 0.5 : 0)), all = Object.keys(DIGITS).map(d => [d, [...DIGITS[d].replace(/\//g, '')].reduce((n, q, i) => n + Math.abs(got[i] - (q === '#' ? 1 : 0)), 0)]).sort((a, b) => a[1] - b[1]);
    far.push(all[0][0] + ' ' + f2(all[0][1]) + ', then ' + all[1][0] + ' ' + f2(all[1][1])); return all[0][1] <= 9 && all[1][1] - all[0][1] >= 1.5 ? all[0][0] : '?'; }).join('');
  return Object.assign(S, { word, far, z }); }
/* the name as it is written on the front's own list of parts: its letters read back, where they are, how tall */
function readName(E, s) { const P = E.t3WalkFront(s).front, T = bake(E, P.filter(p => p.sign)); if (!T.length) return null; const z = ext(T, 2)[1]; return Object.assign(readSign(T.filter(t => t.v.every(p => p[2] > z - 0.006)), 0.006), { z, P, T }); }
/* how far out the first solid thing of the front stands at a place on it, seen from the street: the name's own letters left out */
const depthOf = (E, P) => { const look = looker(bake(E, P.filter(p => !(p.a < 1) && !p.sign))); return (x, y) => { const h = look([x, y, 5], [x, y, -0.3]); return h.length ? 5 - h[0][0] * 5.3 : null; }; };

const sentences = [
  { id: 'C1', says: 'C1 · told to the rules: every good count and lamp, a value or a function, is let through on every side; each wrong one, a name that leaves the count or the lamp no room, and either of them on a shop nobody walks into, is refused in words; and what the engine keeps is its own copy',
    node({ E, F, say }) { const at = 'C1 · the rules: '; let n = 0;
      const good = [['a count of 0', { count: 0 }], ['a count of 1', { count: 1 }], ['a count of 99', { count: 99 }], ['a count from a function', { count: () => 7 }], ['a count of 0 from a function', { count: () => 0 }], ['a lamp that is lit', { lamp: true }], ['a lamp that is dark', { lamp: false }], ['a lamp from a function', { lamp: () => true }],
        ['a count and a lamp', { count: 12, lamp: true }], ['a count and a lamp from functions, beside a painted doorway', { count: () => 99, lamp: () => false, port: RED }], ['a count and a lamp beside a doorway two squares wide', { count: 5, lamp: true, wide: 2, port: PALE }]];
      for (const [why, m] of good) for (let k = 0; k < 4; k++) { n++; asks(E, turn(shop(m), k)).forEach(msg => F.push(at + why + ' on side ' + k + ' is refused: ' + msg)); }
      const red = (why, m, want) => { n++; const got = asks(E, shop(m)); if (!got.some(msg => msg.includes(want))) F.push(at + why + ' did not go red saying "' + want + '": it named ' + (got.join('; ') || 'nothing')); else if (got.length > 1) F.push(at + why + ' is told in ' + got.length + ' sentences, and one says it: ' + got.join('; ')); };
      const C = ': a whole number from 0 to 99, or a function that answers one', L = ': true or false, or a function that answers one';
      [[-1, '-1'], [100, '100'], [1.5, '1.5'], [NaN, 'NaN'], [Infinity, 'Infinity'], ['3', '"3"'], [null, 'null'], [true, 'true'], [[3], '3'], [{}, '[object Object]']].forEach(([v, s]) => red('a count of ' + s, { count: v }, 'count is ' + s + C));
      [[() => 100, '100'], [() => -1, '-1'], [() => 2.5, '2.5'], [() => '7', '"7"'], [() => undefined, 'undefined'], [() => null, 'null'], [() => (() => 3), 'a function']].forEach(([v, s]) => red('a count from a function that answers ' + s, { count: v }, 'count is a function that answers ' + s + ': it answers a whole number from 0 to 99'));
      red('a count from a function that throws', { count: () => { throw new Error('no'); } }, 'count is a function that throws when it is asked: it answers a whole number from 0 to 99');
      [[1, '1'], [0, '0'], ['on', '"on"'], [null, 'null'], [[true], 'true'], [{}, '[object Object]']].forEach(([v, s]) => red('a lamp that is ' + s, { lamp: v }, 'lamp is ' + s + L));
      [[() => 1, '1'], [() => 'yes', '"yes"'], [() => undefined, 'undefined'], [() => (() => true), 'a function']].forEach(([v, s]) => red('a lamp from a function that answers ' + s, { lamp: v }, 'lamp is a function that answers ' + s + ': it answers true or false'));
      red('a lamp from a function that throws', { lamp: () => { throw new Error('no'); } }, 'lamp is a function that throws when it is asked: it answers true or false');
      /* the wrong one is told on each side, and beside another */
      for (let k = 1; k < 4; k++) { n++; if (!asks(E, turn(shop({ count: 100 }), k)).some(msg => msg.includes('count is 100'))) F.push(at + 'a count of 100 on side ' + k + ' is let through'); }
      { n++; const got = asks(E, shop({ count: -3, lamp: 'on' })); if (!got.some(m => m.includes('count is -3')) || !got.some(m => m.includes('lamp is "on"'))) F.push(at + 'a wrong count and a wrong lamp together are not both told: ' + (got.join('; ') || 'nothing named')); }
      /* one it only inherits is not in the copy the game keeps */
      for (const q of ['count', 'lamp']) { n++; const o = shop({}), p = o.fronts[0].pieces.find(v => v.walk); p.walk = Object.assign(Object.create({ [q]: q === 'count' ? 3 : true }), p.walk); if (!asks(E, o).some(m => m.includes('walk only inherits its ' + q))) F.push(at + 'a ' + q + ' it only inherits is let through'); }
      /* a shop nobody walks into, and one that opens soon, have neither */
      for (const q of ['count', 'lamp']) { n++; const o = building(null); o.fronts[0].pieces[1][q] = q === 'count' ? 3 : true; if (!asks(E, o).some(m => m.includes('says ' + sh(q) + ', which a shop does not have'))) F.push(at + 'a shop nobody walks into may say ' + q + ': ' + (asks(E, o).join('; ') || 'nothing named'));
        n++; const w = shop({}), p = w.fronts[0].pieces.find(v => v.walk); p[q] = q === 'count' ? 3 : true; if (!asks(E, w).some(m => m.includes('says ' + sh(q) + ', which a shop does not have'))) F.push(at + 'a shop walked into may say ' + q + ' beside its walk, and it is said in it'); }
      /* room: the longest name with each is let through, and one letter more is refused in words; with neither the longest is what it was */
      const fits = (why, m, word) => { n++; const with_ = longest(E, m), bare = longest(E, Object.assign({}, m, { count: undefined, lamp: undefined })); if (!with_) { F.push(at + why + ': no name at all is let through'); return; } if (!(with_ < bare)) F.push(at + why + ': the longest name is ' + with_ + ' letters, and ' + bare + ' with neither, so no room is kept');
        const got = asks(E, shop(Object.assign({}, m, { name: 'W'.repeat(with_ + 1) }))), want = 'its name is ' + (with_ + 1) + ' letters long, and with ' + word + ' a front ' + m.w + ' tiles wide has room for a name of ' + with_; if (!got.some(msg => msg.includes(want))) F.push(at + why + ': one letter more than fits did not go red saying "' + want + '": it named ' + (got.join('; ') || 'nothing')); return [with_, bare]; };
      const six = { w: 6, u0: 4, x: 13 }, a = fits('a count on 6 tiles', Object.assign({ count: 4 }, six), 'a count after it'), b = fits('a lamp on 6 tiles', Object.assign({ lamp: true }, six), 'a lamp beside its sign'), c = fits('a count and a lamp on 6 tiles', Object.assign({ count: () => 4, lamp: () => true }, six), 'a count after it and a lamp beside its sign');
      fits('a count beside a painted doorway on 6 tiles', Object.assign({ count: 4, port: RED }, six), 'a count after it'); fits('a count and a lamp beside a doorway two squares wide on 6 tiles', Object.assign({ count: 4, lamp: false, port: PALE, wide: 2 }, { w: 6, u0: 4, x: 12 }), 'a count after it and a lamp beside its sign');
      if (a && a[0] !== a[1] - 2) F.push(at + 'a count takes the room of ' + (a[1] - a[0]) + ' letters on 6 tiles, and it is 2'); if (a && b && c && !(c[0] < a[0] && c[0] < b[0])) F.push(at + 'a count and a lamp together leave room for ' + c[0] + ' letters, no fewer than one of them alone (' + a[0] + ', ' + b[0] + ')');
      { n++; const o = shop(Object.assign({ count: 0, name: 'W'.repeat(a ? a[0] + 1 : 20) }, six)); if (!asks(E, o).some(m => m.includes('with a count after it'))) F.push(at + 'a count of 0 keeps no room: a name one letter too long beside it is let through'); }
      /* what the engine holds of it is its own copy: a value changed after the boot changes nothing, and a function is the one that was judged */
      { const f = () => 8, o = shop({ count: 23, lamp: true }), s = E.olWalks(o)[0]; walkOf(o).count = 99; walkOf(o).lamp = false; if (!s || s.walk.count !== 23 || s.walk.lamp !== true) F.push(at + 'what is changed after the boot changes the count or the lamp'); const t = E.olWalks(shop({ count: f }))[0]; if (!t || t.walk.count !== f) F.push(at + 'the function it was given is not the one it keeps');
        let did = false; try { s.walk.count = 5; } catch (e) { did = true; } if (s && s.walk.count !== 23) F.push(at + 'what the engine keeps of it can be changed'); void did; }
      say.push(n + ' counts and lamps told to the rules'); } },
  { id: 'C2', says: 'C2 · the count as it is drawn: every digit read back against a picture drawn by hand; after the name, on its board and its foot line, smaller than its capitals and never under 0.2 tall; the name whole, and no smaller than the longest the rules let through there; nought, nothing and no answer draw none; and it changes with nothing built again',
    node({ E, F, say }) { let read = 0, least = 9, small = 9; const seen = new Set();
      LOOKS.forEach(([why, m0], i) => { const at = 'C2 · the count: ' + why + ': '; let N = 3; const lamp = i % 2 ? true : undefined, m = named(E, Object.assign({}, m0, { count: () => N, lamp })), o = shop(m), bad = asks(E, o); if (bad.length) { F.push(at + 'it is ' + SAYS + ' (' + bad[0] + '), so nothing was asked of it'); return; }
        const S = stand(E, o), s = S.s, nm = readName(E, s); if (!S.front || !nm) { F.push(at + 'its front or its name is not drawn, so nothing was asked of it'); return; } if (nm.word !== s.name) F.push(at + 'its name reads "' + nm.word + '", and it is ' + s.name);
        /* the name is no smaller than the longest name the rules let through on this very front, with neither a count nor a lamp */
        { const ref = readName(E, E.olWalks(shop(Object.assign({}, m0, { name: 'W'.repeat(longest(E, m0)) })))[0]); if (!ref) F.push(at + 'the longest name there could not be read, so how small a name may be was not asked'); else if (nm.cap < ref.cap - 0.006) F.push(at + 'its name is ' + f2(nm.cap) + ' tall, smaller than the ' + f2(ref.cap) + ' of the longest name the rules let through on that front'); small = Math.min(small, nm.cap); }
        const zAt = depthOf(E, nm.P), mid = [...nm.ink][Math.floor(nm.ink.size / 2)].split(',').map(v => v * 0.006), board = zAt(mid[0], mid[1]), mesh = S.front.geometry, made = S.grp.children.length;
        for (const n of COUNTS) { N = n; E.t3WalkSignTick(S.grp, s); const K = kid(S.front, 'count'), to = at + 'a count of ' + n + ': '; if (K.length !== 1) { F.push(to + K.length + ' counts are drawn'); continue; }
          const c = K[0], R = readCount(tris(c), 0.004); read++; [...String(n)].forEach(d => seen.add(d)); if (R.word !== String(n)) { F.push(to + 'it reads "' + R.word + '" (' + R.far.join('; ') + ')'); if (process.env.SHOW) console.log(n, R.read.join('\n')); }
          if (c.parent !== S.front) F.push(to + 'it is no part of the front, and would stay when the front goes'); if (c.material.type !== 'MeshBasicMaterial' || !c.userData.lit) F.push(to + 'the night dims it: it is not lit as the letters are');
          if (!(R.x[0] > nm.x[1] + 0.03)) F.push(to + 'it starts at ' + f2(R.x[0]) + ', and the name ends at ' + f2(nm.x[1]) + ': it stands after the name'); else if (R.x[0] - nm.x[1] > nm.cap * 1.2) F.push(to + 'it starts ' + f2(R.x[0] - nm.x[1]) + ' after the name, further than a letter of it is tall (' + f2(nm.cap) + ')');
          if (!(R.cap < nm.cap * 0.9)) F.push(to + 'its digits are ' + f2(R.cap) + ' tall and the name\'s capitals ' + f2(nm.cap) + ': it is smaller than the name'); if (R.cap < 0.2) F.push(to + 'its digits are ' + f2(R.cap) + ' tall, and one of 0.2 is the least that is told from the street'); least = Math.min(least, R.cap);
          const foot = nm.y[0]; if (Math.abs(R.y[0] - foot) > 0.02) F.push(to + 'it stands ' + f2(R.y[0] - foot) + ' off the foot line of the name');
          /* on the name's own board, in front of it, and met first by whoever looks at it */
          const pts = [...R.ink].filter((v, j) => j % 29 === 0).map(v => v.split(',').map(k => k * 0.004)), off = pts.filter(([x, y]) => { const z = zAt(x, y); return z === null || Math.abs(z - board) > 0.004; }), hid = pts.filter(([x, y]) => { const z = zAt(x, y); return z !== null && z > R.z - 0.002; });
          if (board === null || !pts.length) F.push(to + 'its board could not be found, so where it stands was not asked'); else { if (off.length) F.push(to + off.length + ' of ' + pts.length + ' places of it are off the name\'s board'); if (hid.length) F.push(to + hid.length + ' of ' + pts.length + ' places of it are behind something'); }
          if (S.front.geometry !== mesh || S.grp.children.length !== made) F.push(to + 'the front was built again for it'); }
        /* what draws none */
        const none = (what, v) => { N = v; try { E.t3WalkSignTick(S.grp, s); } catch (e) { F.push(at + what + ' stops the frame: ' + String(e.message).split('\n')[0]); return; } const K = kid(S.front, 'count'); if (K.length) F.push(at + what + ' draws a count'); };
        none('a count of 0', 0); N = 5; E.t3WalkSignTick(S.grp, s); if (kid(S.front, 'count').length !== 1) F.push(at + 'a count of 5 after one of 0 is not drawn');
        [['an answer of 100', 100], ['an answer of -1', -1], ['an answer of 2.5', 2.5], ['an answer in words', '7'], ['no answer', undefined]].forEach(([what, v]) => none(what, v)); });
      /* a function that throws while he stands there, a plain value, and a shop that says no count */
      { const at = 'C2 · the count: '; let boom = false; const o = shop({ count: () => { if (boom) throw new Error('no'); return 8; } }), S = stand(E, o); if (kid(S.front, 'count').length !== 1) F.push(at + 'a count of 8 from a function is not drawn when the shop is made'); boom = true; try { E.t3WalkSignTick(S.grp, S.s); if (kid(S.front, 'count').length) F.push(at + 'a function that throws leaves its last count standing'); } catch (e) { F.push(at + 'a function that throws stops the frame'); }
        const V = stand(E, shop({ count: 23 })), K = kid(V.front, 'count'); if (K.length !== 1 || readCount(tris(K[0]), 0.004).word !== '23') F.push(at + 'a plain count of 23 is not drawn as 23 when the shop is made'); const Z = stand(E, shop({ count: 0 })); if (kid(Z.front, 'count').length) F.push(at + 'a plain count of 0 draws a count');
        const B = stand(E, shop({})); if (B.front.children.some(m => m.userData.count !== undefined)) F.push(at + 'a shop that says no count has one'); }
      if (seen.size !== 10) F.push('C2 · the count: only the digits ' + [...seen].sort().join('') + ' were read, and there are ten'); say.push(read + ' counts read back digit by digit, the smallest ' + f2(least) + ' tall beside a name ' + f2(small) + ' tall'); } },
  { id: 'C3', says: 'C3 · the name stays where it is: whatever the count, and whether it is a value or a function, the letters of the name are the same triangles, and so is all the rest of the front',
    node({ E, F, say }) { let n = 0; for (const [why, m0] of LOOKS.slice(0, 5)) { const at = 'C3 · the name: ' + why + ': ', m = named(E, Object.assign({}, m0, { count: 1 })), list = c => { const s = E.olWalks(shop(Object.assign({}, m, { count: c })))[0]; return s ? sh(E.t3WalkFront(s).front) : null; }, one = list(1);
        { const bad = asks(E, shop(m)); if (bad.length) { F.push(at + 'it is ' + SAYS + ' (' + bad[0] + '), so nothing was asked of it'); continue; } }
        if (!one) { F.push(at + 'it is not read as a shop, so nothing was asked'); continue; } for (const [what, c] of [['a count of 0', 0], ['a count of 99', 99], ['a count from a function', () => 42]]) { n++; if (list(c) !== one) F.push(at + 'with ' + what + ' the front is made of other parts than with a count of 1'); } }
      say.push(n + ' fronts the same whatever their count'); } },
  { id: 'C4', says: 'C4 · the lamp: none unless it is asked for; asked for, beside the sign and clear of it, over a person\'s head and on the building\'s own half square, the way in and the squares before the doors as without it; lit when the world says so and dark otherwise, at once and when a function\'s answer changes; lit, a light the night does not dim, with a small glow on the wall',
    node({ E, F, say }) { let n = 0, low = 9, far = 0;
      LOOKS.forEach(([why, m0], i) => { const at = 'C4 · the lamp: ' + why + ': '; let ON = false; const count = i % 2 ? undefined : 4, m = named(E, Object.assign({}, m0, { lamp: () => ON, count })), o = shop(m), bad = asks(E, o); if (bad.length) { F.push(at + 'it is ' + SAYS + ' (' + bad[0] + '), so nothing was asked of it'); return; }
        const S = stand(E, o), s = S.s, P = E.t3WalkFront(s).front, body = bake(E, P.filter(p => p.lamp)), nm = readName(E, s), W = s.w / 2, dx = E.t3WalkDoorX(s); n++; if (!body.length) { F.push(at + 'no lamp is drawn'); return; } if (!nm) { F.push(at + 'its name is not drawn, so where the lamp stands was not asked'); return; }
        const X = ext(body, 0), Y = ext(body, 1), Z = ext(body, 2); low = Math.min(low, Y[0]); far = Math.max(far, Z[1]);
        if (Y[0] < 2.3) F.push(at + 'it comes down to ' + f2(Y[0]) + ', and a person is 2.05 tall under it: 2.3 or more'); if (Y[1] > s.h - 0.05) F.push(at + 'it goes up to ' + f2(Y[1]) + ' on a front ' + f2(s.h) + ' tall'); if (Z[1] > 0.6) F.push(at + 'it stands ' + f2(Z[1]) + ' out from the building\'s side: 0.6 at the most'); if (Z[0] < 0.2) F.push(at + 'it is sunk ' + f2(Z[0]) + ' into the wall');
        if (X[0] < -W + 0.05 || X[1] > W - 0.05) F.push(at + 'it runs from ' + f2(X[0]) + ' to ' + f2(X[1]) + ' on a front from ' + f2(-W) + ' to ' + f2(W) + ': it stands on its own front'); if (X[1] - X[0] > 0.4 || Y[1] - Y[0] > 0.5) F.push(at + 'it is ' + f2(X[1] - X[0]) + ' wide and ' + f2(Y[1] - Y[0]) + ' tall, and a small lamp is 0.4 by 0.5 at the most');
        /* beside the sign: level with it, clear of its board, and not over the doors */
        const all = looker(bake(E, P.filter(p => !(p.a < 1) && !p.lamp && !p.sign))), zAt = (x, y) => { const h = all([x, y, 5], [x, y, -0.3]); return h.length ? 5 - h[0][0] * 5.3 : null; }, mid = [...nm.ink][Math.floor(nm.ink.size / 2)].split(',').map(v => v * 0.006), board = zAt(mid[0], mid[1]), my = (Y[0] + Y[1]) / 2, mx = (X[0] + X[1]) / 2;
        if (my < nm.y[0] - 0.12 || my > nm.y[1] + 0.12) F.push(at + 'its middle is ' + f2(my) + ' up, and the name runs from ' + f2(nm.y[0]) + ' to ' + f2(nm.y[1]) + ': it stands beside the sign');
        { let on = 0; for (let x = X[0]; x <= X[1]; x += 0.02) for (let y = Y[0]; y <= Y[1]; y += 0.02) { const z = zAt(x, y); if (z !== null && board !== null && Math.abs(z - board) < 0.004) on++; } if (on) F.push(at + 'it stands before the name\'s board, in ' + on + ' places'); const gap = Math.max(nm.x[0] - X[1], X[0] - nm.x[1]); if (!(gap > 0.2)) F.push(at + 'it is ' + f2(gap) + ' from the letters of the name: 0.2 or more'); }
        if (Math.abs(mx - dx) < s.doors.length / 2 + 0.3) F.push(at + 'it hangs over the doors, ' + f2(mx - dx) + ' from their middle');
        /* the way in, and what stands under head height, are what they are with no lamp */
        { const off = E.olWalks(shop(Object.assign({}, m, { lamp: undefined })))[0], key = t => t.v.map(p => p.map(v => v.toFixed(4)).join()).join('|'), under = L => bake(E, L.filter(p => !p.sign)).filter(t => Math.min(...t.v.map(p => p[1])) < 2.05 || t.v.some(p => p[2] > 0.5)).map(key).sort().join('\n'), mine = under(P.filter(p => !p.lamp)), was = under(E.t3WalkFront(off).front);
          if (bake(E, P.filter(p => p.lamp)).some(t => Math.min(...t.v.map(p => p[1])) < 2.05)) F.push(at + 'a part of it is under head height'); if (mine !== was) F.push(at + 'what stands under head height, or over the squares before the doors, is not what stands there without a lamp');
          const look = looker(bake(E, P.filter(p => !(p.a < 1)))); let hit = 0; const H = s.doors.length / 2; for (let x = -H + 0.006; x <= H - 0.005; x += 0.076) for (let y = 0.035; y < 2.05; y += 0.1) if (look([dx + x, y, 3], [dx + x, y, -0.8]).length) hit++; if (hit) F.push(at + 'something stands in the way in, in ' + hit + ' places'); }
        /* lit and dark */
        const lit = () => kid(S.front, 'lamp'), glow = () => kid(S.front, 'halo'), tick = () => { try { E.t3WalkSignTick(S.grp, s); return true; } catch (e) { F.push(at + 'asking the lamp stops the frame: ' + String(e.message).split('\n')[0]); return false; } };
        if (lit().length || glow().length) F.push(at + 'it is lit when it is made, and the world says dark'); ON = true; if (!tick()) return; const L = lit(), G = glow(); if (L.length !== 1 || G.length !== 1) { F.push(at + 'the world says lit, and ' + L.length + ' lights and ' + G.length + ' glows are drawn'); return; }
        if (L[0].parent !== S.front || G[0].parent !== S.front) F.push(at + 'its light is no part of the front, and would stay when the front goes'); if (L[0].material.type !== 'MeshBasicMaterial' || L[0].material.transparent) F.push(at + 'its light is dimmed by the night');
        const lt = tris(L[0]), LX = ext(lt, 0), LY = ext(lt, 1), glass = body.filter(t => t.v.every(p => p[0] >= LX[0] - 1e-6 && p[0] <= LX[1] + 1e-6 && p[1] >= LY[0] - 1e-6 && p[1] <= LY[1] + 1e-6)), bright = Math.min(...lt.map(t => lum(t.c))), dull = glass.length ? Math.max(...glass.map(t => lum(t.c))) : null;
        if (LX[0] < X[0] - 0.03 || LX[1] > X[1] + 0.03 || LY[0] < Y[0] - 0.03 || LY[1] > Y[1] + 0.03) F.push(at + 'its light is not where its lamp is'); if (dull === null) F.push(at + 'no glass of the dark lamp lies within its light, so how they differ was not asked'); else if (!(bright > dull * 2.5 && bright > 0.35)) F.push(at + 'its light is ' + f2(bright) + ' bright and its dark glass ' + f2(dull) + ': lit, it is told from dark by day');
        { const gt = tris(G[0]), cx = (LX[0] + LX[1]) / 2, cy = (LY[0] + LY[1]) / 2, reach = Math.max(...gt.flatMap(t => t.v.map(p => Math.hypot(p[0] - cx, p[1] - cy)))), gz = ext(gt, 2); if (reach > 0.3) F.push(at + 'its glow reaches ' + f2(reach) + ' from its middle, and 0.3 is the most: it lights a spot and not the front'); if (reach < 0.12) F.push(at + 'its glow reaches ' + f2(reach) + ', no further than the lamp itself');
          if (!G[0].material.transparent || !(G[0].material.opacity <= 0.4)) F.push(at + 'its glow is solid, a disc on the wall'); if (gz[1] > 0.3 || gz[0] < 0.25) F.push(at + 'its glow lies from ' + f2(gz[0]) + ' to ' + f2(gz[1]) + ' out, and the wall\'s face is at 0.26'); if (ext(gt, 0)[0] < -W || ext(gt, 0)[1] > W) F.push(at + 'its glow reaches past the end of its front'); }
        ON = false; tick(); if (lit().length || glow().length) F.push(at + 'the world says dark again, and it stays lit'); ON = 1; tick(); if (lit().length) F.push(at + 'an answer of 1, which is not true, lights it'); ON = 'yes'; tick(); if (lit().length) F.push(at + 'an answer in words lights it'); ON = true; tick(); if (lit().length !== 1) F.push(at + 'lit a second time, it is not'); });
      { const at = 'C4 · the lamp: '; let boom = false; const S = stand(E, shop({ lamp: () => { if (boom) throw new Error('no'); return true; } })); if (kid(S.front, 'lamp').length !== 1) F.push(at + 'a function that answers true does not light it when the shop is made'); boom = true; try { E.t3WalkSignTick(S.grp, S.s); if (kid(S.front, 'lamp').length) F.push(at + 'a function that throws leaves it lit'); } catch (e) { F.push(at + 'a function that throws stops the frame'); }
        const T = stand(E, shop({ lamp: true })), D = stand(E, shop({ lamp: false })), N = stand(E, shop({})); if (kid(T.front, 'lamp').length !== 1 || kid(T.front, 'halo').length !== 1) F.push(at + 'a lamp that says true is not lit when the shop is made'); if (kid(D.front, 'lamp').length || kid(D.front, 'halo').length) F.push(at + 'a lamp that says false is lit');
        if (!bake(E, E.t3WalkFront(D.s).front.filter(p => p.lamp)).length) F.push(at + 'a lamp that says false is not drawn at all, and it stands there dark'); if (E.t3WalkFront(N.s).front.some(p => p.lamp) || N.front.children.some(k => k.userData.lamp !== undefined || k.userData.halo !== undefined)) F.push(at + 'a shop that asks for no lamp has one');
        const kids = u => u.grp.children.map(k => k.userData.part + (k.isMesh ? '' : '*')).join(); if (kids(T) !== kids(N)) F.push(at + 'the shop is of other pieces with a lamp than without: ' + kids(T)); }
      say.push(n + ' lamps stood, the lowest ' + f2(low) + ' up, the furthest ' + f2(far) + ' out'); } },
  { id: 'C5', says: 'C5 · off where nothing asks: a shop walked into that asks for neither is, mesh for mesh and number for number, the shop the base\'s engine builds, and so is the list of parts its front is made of',
    node({ E, B, F, say }) { const at = 'C5 · off where nothing asks: '; if (!B) { F.push(at + 'the base\'s engine could not be read, so nothing was held to it'); return; } let n = 0, all = 0;
      for (const [why, m0] of LOOKS) { const m = Object.assign({}, m0, { name: m0.name === 'longest' ? 'W'.repeat(12) : m0.name }), o = shop(m), bad = asks(E, o).concat(asks(B, o)); if (bad.length) { F.push(at + why + ' is ' + SAYS + ' (' + bad[0] + '), so nothing was asked of it'); continue; }
        const flat = S => { const out = []; [S.mesh, S.grp].forEach(r => r.traverse(k => { out.push({ is: sh([k.type, k.visible, Object.keys(k.userData).filter(q => typeof k.userData[q] !== 'object' && typeof k.userData[q] !== 'function').sort().map(q => q + '=' + k.userData[q]), k.material ? [k.material.type, k.material.transparent, k.material.opacity] : 0]), geo: k.geometry ? ['position', 'normal', 'color'].map(t => k.geometry.attributes[t].array) : [] }); })); return out; }, a = flat(stand(E, o)), b = flat(stand(B, o)); n++;
        if (a.length !== b.length) { F.push(at + why + ': it is of ' + a.length + ' meshes, and the base builds ' + b.length); continue; } let off = 0; a.forEach((p, i) => { const q = b[i]; if (p.is !== q.is || p.geo.length !== q.geo.length) { off++; return; } p.geo.forEach((g, k) => { all += g.length; if (g.length !== q.geo[k].length || !Buffer.from(g.buffer, g.byteOffset, g.byteLength).equals(Buffer.from(q.geo[k].buffer, q.geo[k].byteOffset, q.geo[k].byteLength))) off++; }); });
        if (off) F.push(at + why + ': ' + off + ' of its meshes are not the base\'s byte for byte'); const pa = sh(E.t3WalkFront(E.olWalks(o)[0])), pb = sh(B.t3WalkFront(B.olWalks(o)[0])); if (pa !== pb) F.push(at + why + ': its front is made of other parts than the base makes it of'); }
      if (!n) F.push(at + 'not one shop was held to the base, and that is not a pass'); else say.push(n + ' shops that ask for neither held to ' + B.label + ' byte for byte, ' + all + ' numbers'); } },
  { id: 'C6', says: 'C6 · in the picture: by day, at dusk and at night the lit lamp is told from the dark one and from the wall beside it, at night more than by day, and nothing outside its small glow changes with it; the world changes the count and the lamp while he stands there, and the scene is not built again',
    async page({ F, say, ctx }) { const at = 'C6 · in the picture: ', o = shop({ count: 3, lamp: true, h: 4.6 }), i = o.fronts[0].pieces.findIndex(q => q.walk), w = 'OUTLINES.wk[0].fronts[0].pieces[' + i + '].walk';
      const g = await openPage(Object.assign({}, ctx, { outl: [o], more: 'window.__count=3;window.__lamp=true;' + w + '.count=()=>window.__count;' + w + '.lamp=()=>window.__lamp;\n' })); let got;
      try { if (g.told.length) { F.push(at + SAYS + ' at boot: ' + g.told[0]); return; } got = await g.ev(inCount); if (g.err.length) F.push(at + 'the page threw: ' + g.err[0].slice(0, 160)); } finally { await g.pp.close(); }
      if (!got || got.fail) { F.push(at + 'the 3D camera gave up, so nothing was asked'); return; } if (got.missing) { F.push(at + 'on the page the shop has no ' + got.missing + ', so nothing was asked'); return; }
      const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), names = { 12: 'by day', 19: 'at dusk', 23: 'at night' }, off = {};
      if (got.globe < 40) F.push(at + 'the lamp is ' + got.globe + ' points of the picture, too few to be seen: 40 or more');
      for (const h of [12, 19, 23]) { const q = got.hours[h], to = at + names[h] + ': '; off[h] = dist(q.lit, q.wall);
        if (!(dist(q.lit, q.dark) >= 60)) F.push(to + 'lit, the lamp is ' + f2(dist(q.lit, q.dark)) + ' from itself dark, of 441: 60 or more'); if (!(off[h] >= 45)) F.push(to + 'lit, the lamp is ' + f2(off[h]) + ' from the wall beside it, of 441: 45 or more');
        if (q.changed < got.globe * 0.5) F.push(to + 'lighting it changes ' + q.changed + ' points of the lamp\'s ' + got.globe); if (q.outside) F.push(to + 'lighting it changes ' + q.outside + ' points of the picture outside its glow');
        if (!(q.spot <= q.front * 0.06)) F.push(to + 'its glow covers ' + q.spot + ' points, of the front\'s ' + q.front + ': a spot, 6 in a hundred of it at the most'); }
      if (!(off[23] > off[12] * 1.25)) F.push(at + 'at night the lit lamp stands ' + f2(off[23]) + ' from the wall and by day ' + f2(off[12]) + ': it stands out at night');
      const c = got.count; if (c.first !== 3 || c.then !== 47) F.push(at + 'the count drawn is ' + c.first + ' and then ' + c.then + ', and the world said 3 and then 47'); if (!c.inside) F.push(at + 'a count of 47 for 3 changes nothing in the picture where the count is'); if (c.outside) F.push(at + 'a count of 47 for 3 changes ' + c.outside + ' points of the picture away from the count');
      if (c.none) F.push(at + 'a count of 0 is drawn'); if (c.built) F.push(at + 'the scene was built again for a count or a lamp: ' + c.built); if (!(c.asked > 0)) F.push(at + 'the world was never asked while he stood there');
      say.push('a lamp of ' + got.globe + ' points, lit ' + [12, 19, 23].map(h => f2(off[h])).join(', ') + ' from its wall by day, at dusk and at night'); } },
];
/* ── in the page: he stands before the shop, the camera behind him; the hour is set by hand and no clock runs ── */
function inCount() { camSet('3d'); checkTalk = () => {}; const D = window.Date; let hour = 12; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else { super(); this.setHours(hour, 0, 0, 0); } } static now() { return 1.7e12; } };
  const out = { hours: {} }; __put(12, 18, 'up'); T3.yaw = 0; T3.turn = null; for (let i = 0; i < 14; i++) { __tick(60); draw3d(); } if (T3.fail || !T3.renderer) return { fail: true };
  const grp = T3.group.children.find(q => q.userData.walkin), front = grp && grp.children.find(m => m.userData.part === 'front'), kid = k => front && front.children.find(m => m.userData[k] !== undefined && m.visible), key = T3.builtKey, scene = T3.group, geo = front && front.geometry;
  if (!front) return { missing: 'front' }; for (const k of ['lamp', 'halo', 'count']) if (!kid(k)) return { missing: k === 'halo' ? 'glow' : k };
  const gl = T3.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, shot = () => { draw3d(); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
  /* where a mesh is in the picture, `pad` points more each way */
  const box = (m, pad) => { const P = m.geometry.attributes.position, v = new THREE.Vector3(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; m.updateWorldMatrix(true, false); T3.cam.updateMatrixWorld(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).project(T3.cam); const x = (v.x + 1) / 2 * W, y = (v.y + 1) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [Math.floor(x0 - pad), Math.floor(y0 - pad), Math.ceil(x1 + pad), Math.ceil(y1 + pad)]; };
  const inb = (b, x, y) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3], each = f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f(x, y, (y * W + x) * 4); }, differs = (A, B, i) => Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24;
  const mean = (A, yes) => { const s = [0, 0, 0]; let n = 0; each((x, y, i) => { if (!yes(x, y)) return; n++; s[0] += A[i]; s[1] += A[i + 1]; s[2] += A[i + 2]; }); return s.map(v => v / Math.max(1, n)); };
  const globe = box(kid('lamp'), -1), near = box(kid('halo'), 2), wide = box(kid('halo'), 10), whole = box(front, 0); out.globe = Math.max(0, globe[2] - globe[0] + 1) * Math.max(0, globe[3] - globe[1] + 1);
  for (const h of [12, 19, 23]) { hour = h; window.__lamp = true; const A = shot(); window.__lamp = false; const B = shot(), q = out.hours[h] = { changed: 0, outside: 0, spot: 0, front: 0 }; each((x, y, i) => { const d = differs(A, B, i); if (inb(whole, x, y)) q.front++; if (d && inb(globe, x, y)) q.changed++; if (d && !inb(near, x, y)) q.outside++; if (d) q.spot++; });
    q.lit = mean(A, (x, y) => inb(globe, x, y)); q.dark = mean(B, (x, y) => inb(globe, x, y)); q.wall = mean(B, (x, y) => inb(wide, x, y) && !inb(near, x, y)); }
  hour = 12; window.__lamp = true; let asked = 0; const f = grp.userData.walkin.walk.count; void f; window.__count = 3; const C0 = shot(), cnt = kid('count'), cb = box(cnt, 3), c = out.count = { first: cnt.userData.count, inside: 0, outside: 0 };
  { const was = window.__count; Object.defineProperty(window, '__count', { configurable: true, get() { asked++; return this.__n; }, set(v) { this.__n = v; } }); window.__count = was; }
  window.__count = 47; const C1 = shot(), k2 = kid('count'), cb2 = k2 ? box(k2, 3) : cb; c.then = k2 ? k2.userData.count : null; each((x, y, i) => { if (!differs(C0, C1, i)) return; if (inb(cb, x, y) || inb(cb2, x, y)) c.inside++; else c.outside++; });
  window.__count = 0; shot(); c.none = !!kid('count'); c.asked = asked; c.built = T3.builtKey !== key ? 'its key is another' : T3.group !== scene ? 'the scene is another' : front.geometry !== geo || front.parent !== grp ? 'the front is another' : '';
  return out; }

/* everything: `node` the node half alone, `pages` the page alone (test/engine.smoke.js asks so: the node half has a step of its own), `only` the sentences asked by their names (C1 …), `engine` the engine's text read by another reader (a fault planted in it) */
async function countCheck({ browser, file, boot, node, pages, only, base = 'origin/main', read, quiet }) { const F = [], say = []; let E, B;
  try { E = loadEngine(read || fromTree, 'this tree'); } catch (e) { return ['the engine could not be read: ' + String(e.message).split('\n')[0]]; }
  const game = node || !file || path.resolve(file) === path.join(ROOT, 'index.html'), want = sentences.filter(s => !only || only.includes(s.id));
  if (want.some(s => s.id === 'C5') && game && !pages) try { B = loadEngine(fromGit(base), base); } catch (e) { B = null; }
  if (!game) say.push('NOT ASKED again, being the same whatever page is open: the rules, the shapes and the picture');
  for (const s of want) { if (s.node) { if (game && !pages) try { s.node({ E, B, F, say }); } catch (e) { F.push(s.says.split(':')[0] + ': it could not be asked: ' + String(e && e.message || e).split('\n')[0].slice(0, 200)); } }
    else if (s.page && !node && browser && game) try { await s.page({ F, say, ctx: { browser, file, boot, base } }); } catch (e) { F.push(s.says.split(':')[0] + ': the page stopped the check: ' + String(e && e.message || e).split('\n')[0].slice(0, 200)); } }
  if (say.length && !quiet) console.log('  COUNT-ONLY: a count and a lamp on a front: ' + say.join('; '));
  return F; }
module.exports = Object.assign(countCheck, { shop, LOOKS, sentences });

/* PLANTED (2026-12-30): every fault below, alone, in a copy of the engine's text held in memory: [what it is, the file, the text it replaces, the text it puts
   there, the sentence it must turn red, words of the line that says so]. A text the engine does not have is a red of the self-test, never a pass.
   And of C6, each planted by hand in a copy of the repository outside it, red in C6: the lit globe in the dark glass's own colour; the glow three tiles wide;
   the lamp never asked again after the shop is made; the count never asked again after the shop is made; the scene marked as changed whenever the count is another. */
const PLANTS = [
  ['a count of 100 let through', null, null, null, 'C1', 'a count of 100 did not go red'],
  ['a count that is not whole let through', null, null, null, 'C1', 'a count of 1.5 did not go red'],
  ['a function\'s answer not held to the rule', null, null, null, 'C1', 'a count from a function that answers 100 did not go red'],
  ['a function that throws stops the rules', null, null, null, 'C1', 'a count from a function that throws did not go red'],
  ['a lamp that is 1 let through', null, null, null, 'C1', 'a lamp that is 1 did not go red'],
  ['no room kept for the count', null, null, null, 'C1', 'so no room is kept'],
  ['no room kept for the lamp', null, null, null, 'C1', 'a lamp on 6 tiles'],
  ['what the pack holds kept instead of a copy', null, null, null, 'C1', 'what is changed after the boot changes the count or the lamp'],
  ['the count drawn before the name', null, null, null, 'C2', 'it stands after the name'],
  ['the count as tall as the name', null, null, null, 'C2', 'it is smaller than the name'],
  ['the count off the foot line', null, null, null, 'C2', 'off the foot line of the name'],
  ['a seven drawn as a one', null, null, null, 'C2', 'it reads "'],
  ['the count sunk into its board', null, null, null, 'C2', 'are behind something'],
  ['a count of 100 drawn', null, null, null, 'C2', 'an answer of 100 draws a count'],
  ['the count dimmed by the night', null, null, null, 'C2', 'the night dims it'],
  ['the name made smaller for the count than the rules let it be', null, null, null, 'C2', 'smaller than the'],
  ['the name moved by the count', null, null, null, 'C3', 'the front is made of other parts'],
  ['the lamp at head height', null, null, null, 'C4', 'a person is 2.05 tall under it'],
  ['the lamp a tile out over the walk', null, null, null, 'C4', 'out from the building\'s side'],
  ['the lamp on the name\'s board', null, null, null, 'C4', 'from the letters of the name'],
  ['the lamp lit whatever the world says', null, null, null, 'C4', 'and the world says dark'],
  ['an answer that is not true lights the lamp', null, null, null, 'C4', 'an answer of 1, which is not true, lights it'],
  ['the lamp\'s light dimmed by the night', null, null, null, 'C4', 'its light is dimmed by the night'],
  ['the glow as wide as a window', null, null, null, 'C4', 'it lights a spot and not the front'],
  ['a lamp on every shop walked into', null, null, null, 'C5', 'are not the base\'s byte for byte'],
  ['the sign of every shop a hair narrower', null, null, null, 'C5', 'are not the base\'s byte for byte'],
];
function selftest(args) { const at = k => (args.includes(k) ? +args[args.indexOf(k) + 1] : null), from = at('--from') === null ? 0 : at('--from'), to = at('--to') === null ? PLANTS.length - 1 : at('--to'), base = args.includes('--base') ? args[args.indexOf('--base') + 1] : 'origin/main'; let red = 0, n = 0;
  if (!(Number.isInteger(from) && Number.isInteger(to) && from >= 0 && to >= from && to < PLANTS.length)) { console.log('FAIL — the slice asked for is not one of plants 0 to ' + (PLANTS.length - 1)); return Promise.resolve(1); }
  return (async () => { const clean = await countCheck({ node: true, base, quiet: true }); if (clean.length) { red++; console.log('FAIL — the engine as it is is red before any fault is planted: ' + clean[0]); }
    for (let i = from; i <= to; i++) { const [what, file, a, b, id, word] = PLANTS[i]; n++; if (!file || a === null) { red++; console.log('FAIL — ' + i + ' ' + what + ': not planted, for the piece is not built yet and there is no text to plant it in'); continue; }
      const src = fromTree(file); if (src.split(a).length !== 2) { red++; console.log('FAIL — ' + i + ' ' + what + ': the text it replaces stands ' + (src.split(a).length - 1) + ' times in ' + file + ', and once is expected'); continue; }
      let bad; try { bad = await countCheck({ node: true, base, quiet: true, only: [id], read: f => (f === file ? src.replace(a, () => b) : fromTree(f)) }); } catch (e) { bad = ['the check threw: ' + String(e && e.message || e)]; }
      const hit = bad.find(m => m.startsWith(id) && m.includes(word)); if (hit) console.log('  ' + i + ' ' + what + ': red — ' + hit.slice(0, 220)); else { red++; console.log('FAIL — ' + i + ' ' + what + ': planted, and no line of ' + id + ' with "' + word + '" went red' + (bad.length ? '; what did: ' + bad[0].slice(0, 200) : '')); } }
    console.log(red ? red + ' FAIL' : 'ok — ' + n + ' planted fault(s), each red for its own reason'); return red ? 1 : 0; })(); }

if (require.main === module && process.argv.includes('--selftest')) selftest(process.argv.slice(2)).then(c => { process.exitCode = c; });
else if (require.main === module) (async () => {
  const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined), node = args.includes('--node'), only = arg('--only') && arg('--only').split(',');
  if (only && only.some(l => !sentences.some(s => s.id === l))) { console.log('FAIL: --only takes ' + sentences.map(s => s.id).join(', ')); process.exitCode = 1; return; }
  let browser, F; if (!node) { const { chromium } = require('playwright-core'), C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
    let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {} if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
    if (!exe) { console.log('FAIL: no Chromium found (CHROMIUM_PATH)'); process.exitCode = 1; return; } browser = await chromium.launch({ executablePath: exe }); }
  const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 60000, polling: 50 }); await p.waitForTimeout(400); };
  try { F = await countCheck({ browser, file: path.resolve(ROOT, arg('--index') || 'index.html'), boot, node, only, base: arg('--base') || 'origin/main' }); } catch (e) { F = ['the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ')]; }
  if (browser) await browser.close(); F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with a count and a lamp on a front.' : 'OK — a count after its name and a lamp beside its sign: refused with any fault, drawn as the world says and changed with nothing built again, and nothing where no shop asks' + (node ? ' (the node half)' : only ? ' (asked: ' + only.join(', ') + ')' : '') + '.');
  process.exitCode = F.length ? 1 : 0;
})();
