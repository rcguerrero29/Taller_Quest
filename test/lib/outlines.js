/* BUILDINGS FROM OUTLINES — the check (engine/engine.js, grep "BUILDINGS FROM OUTLINES"), called by test/engine.smoke.js
   (grep `outlines:`) against whichever shell it is pointed at. Kept in a file of its own so a planted fault can be run against
   this check alone, without the rest of the suite.

   1 · THE PACK AS IT STANDS. A pack that declares OUTLINES is held to every rule: a fault the engine found at boot, or a door
       that lands in a building, is a red. A pack that declares none says so, COUNT-ONLY, and is not passed quietly.
   2 · THE RULES, EACH ON ITS OWN PLANT. outlineFaults is handed one bad declaration per rule (and one for each of the three
       ways two outlines overlap, each found where the other two do not hold) and must name that rule; the good one must name
       nothing. A rule that stops firing is a red here, whatever the pack declares.
   3 · TWO BUILDINGS PLANTED ON A PAGE OF THEIR OWN (never in any pack's content): placed by this check on plain floor of the
       first world with room for both, where they take no tile anybody could reach except their own. The page must stamp them
       into the rows, the rows a world is rebuilt from and the grid; keep them through a rebuild; refuse the player a step into
       one; draw them in every camera (the roof in its cap colour from above, the wall in its wall colour from the front, the
       roof colour on the map); and in 3D stand ONE mesh each and no tile of either, answer a tile's height with the
       building's, ghost the building that hides the player and only that one, and hand a tap on its roof back with no tile.
       Where no world has room for two, one is planted and the question about a second is said not asked; where none has
       room for even one, that is said aloud, COUNT-ONLY, and only the rules above were asked.
   4 · CLOSED BY DEFAULT. A page declaring two outlines that overlap stamps nothing and says so at boot, in red. */
'use strict';
const OK = { pts: [[1, 0], [4, 0], [4, 2], [1.5, 2]], wall: '#AA8866', cap: '#664433', h: 2 };
const DEFS = { t: ['..........', '..........', '..........', '....E.....'] };
const PLACES = [{ world: 't', x: 7, y: 1, why: 'a planted spawn' }];
const o = (k, v) => Object.assign({}, OK, { [k]: v });
/* [the rule that must be named, what is wrong, the declaration, defs (DEFS when left out), words its message must carry (any, when left out)] */
const REDS = [
  ['shape', 'OUTLINES is a list', [OK]],
  ['shape', 'an outline is a word', { t: ['a building'] }],
  ['world', 'a world the pack does not lay', { nowhere: [OK] }],
  ['key', 'an outline says a key it does not have', { t: [o('roof', 1)] }],
  ['colour', 'a wall colour by name', { t: [o('wall', 'red')] }],
  ['colour', 'a roof colour one digit short', { t: [o('cap', '#12345')] }],
  ['height', 'a height of nought', { t: [o('h', 0)] }],
  ['height', 'a height below the floor', { t: [o('h', -1)] }],
  ['height', 'a height without end', { t: [o('h', Infinity)] }],
  ['height', 'a height in words', { t: [o('h', '2')] }],
  ['points', 'two corners', { t: [o('pts', [[1, 0], [2, 0]])] }],
  ['points', 'a corner with one number', { t: [o('pts', [[1, 0], [2], [2, 2]])] }],
  ['repeat', 'the first corner given again at the end', { t: [o('pts', [[1, 0], [4, 0], [4, 2], [1, 0]])] }],
  ['area', 'three corners in a line', { t: [o('pts', [[1, 0], [2, 0], [3, 0]])] }],
  ['cross', 'a bow tie', { t: [o('pts', [[1, 0], [4, 2], [4, 0], [1, 1]])] }],
  ['cross', 'a wall that doubles back', { t: [o('pts', [[1, 0], [4, 0], [4, 2], [4, 1]])] }, null, 'doubles back'],   /* it crosses too: the words say which */
  ['bounds', 'a corner east of the world', { t: [o('pts', [[1, 0], [11, 0], [4, 2]])] }],
  ['bounds', 'a corner north of the world', { t: [o('pts', [[1, -0.5], [4, 0], [4, 2]])] }],
  ['grid', 'a corner off the half tiles', { t: [o('pts', [[1, 0], [4.3, 0], [4, 2]])] }],
  ['empty', 'a sliver that holds no tile', { t: [o('pts', [[1, 0], [2, 0], [2, 0.5]])] }],
  ['floor', 'a building on a door', { t: [o('pts', [[3, 2], [6, 2], [6, 4], [3, 4]])] }],
  ['floor', 'a building on the spawn', { t: [o('pts', [[6, 0], [9, 0], [9, 2], [6, 2]])] }],
  ['letter', 'a world that lays the letter itself', { t: [OK] }, { t: ['..........', '..........', '..........', '.........▓'] }],
  ['overlap', 'two that cross and share no tile', { t: [o('pts', [[4, 1.5], [4, 3], [5, 0]]), o('pts', [[5, 2.5], [3, 2], [2.5, 0], [1.5, 2]])] }, { t: ['......', '......', '......', '......'] }],
  ['overlap', 'a corner of one inside the other, and no tile shared', { t: [o('pts', [[2, 2], [5.5, 1], [4, 2.5]]), o('pts', [[1.5, 2], [6, 4], [4.5, 2]])] }, { t: ['......', '......', '......', '......'] }],
  ['overlap', 'two that share a tile and nothing else', { t: [o('pts', [[4.5, 1.5], [5.5, 2.5], [4, 3], [6, 2.5]]), o('pts', [[1.5, 0], [5.5, 2.5], [1, 3.5], [0.5, 2.5]])] }, { t: ['......', '......', '......', '......'] }],
];

module.exports = async function outlineCheck({ browser, file, page, boot }) {
  const P = [], said = [];
  /* ---- 1 · the pack as it stands, and the place two buildings may be planted ---- */
  const plan = await page.evaluate(() => {
    if (typeof OUTLINEG === 'undefined' || typeof outlineFaults !== 'function') return { engine: false };
    const declared = typeof OUTLINES !== 'undefined';
    const out = { engine: true, declared, bad: OUTLBAD.map(f => f.rule + ': ' + f.msg), audit: outlineAudit(), stood: Object.keys(OUTL).reduce((n, k) => n + OUTL[k].length, 0), reach0: typeof auditReach === 'function' ? auditReach(true) : [] };
    if (declared) return out;
    const places = outlinePlaces().concat(arrivals()), isPlace = (id, x, y) => places.some(p => p.world === id && p.x === x && p.y === y);
    const pass = (w, id, x, y, cut) => { if (x < 0 || y < 0 || x >= w.W || y >= w.H || cut.has(x + ',' + y)) return false;
      const g = w.grid[y][x]; if (!SOLID.has(g) && g !== 'N' && !(typeof shutToPeople === 'function' && shutToPeople(g))) return true;
      const n = g === 'N' && typeof whoAt === 'function' ? whoAt(id, x, y) : null; return !!n && typeof wanders === 'function' && wanders(n); };
    const flood = (w, id, s, cut) => { const seen = new Set([s.join(',')]), q = [s];
      while (q.length) { const [cx, cy] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const x = cx + dx, y = cy + dy, k = x + ',' + y;
        if (!seen.has(k) && pass(w, id, x, y, cut)) { seen.add(k); q.push([x, y]); } }); }
      return seen; };
    const block = (w, id, x, y) => { for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const tx = x + dx, ty = y + dy;
      if (ty >= w.H || tx >= w.W || w.rows0[ty][tx] !== '.' || w.grid[ty][tx] !== '.' || isPlace(id, tx, ty)) return false; } return true; };
    let single = null;   /* where one building fits, if no world has room for two */
    for (const id of Object.keys(WORLDS)) { const w = WORLDS[id], cand = [];
      for (let y = 1; y < w.H - 1; y++) for (let x = 0; x < w.W - 1; x++) if (block(w, id, x, y)) cand.push([x, y]);
      let tries = 0;
      for (const A of cand) { if (tries++ > 60) break;
        const hero = [A[0] + 1, A[1] - 1]; if (!pass(w, id, hero[0], hero[1], new Set())) continue;
        const cutA = new Set([[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => (A[0] + dx) + ',' + (A[1] + dy)));
        const before = flood(w, id, hero, new Set());
        if (!single) { const after = flood(w, id, hero, cutA); if (![...before].some(k => !after.has(k) && !cutA.has(k))) single = { id, A, B: null, hero }; }
        let bt = 0;
        for (const B of cand) { if (bt++ > 300) break;
          if (Math.abs(B[0] - A[0]) < 3 && Math.abs(B[1] - A[1]) < 3) continue;          /* a tile of floor between them at least */
          if (!(B[0] + 1 < A[0] - 1 || B[0] > A[0] + 2 || B[1] + 1 < A[1] - 1)) continue; /* never between the player and the camera */
          const cut = new Set([...cutA, ...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => (B[0] + dx) + ',' + (B[1] + dy))]);
          const after = flood(w, id, hero, cut);
          if ([...before].some(k => !after.has(k) && !cut.has(k))) continue;             /* it cuts somebody off: not here */
          out.at = { id, A, B, hero }; return out; } } }
    out.at = single; return out; });
  if (!plan.engine) { P.push('the engine has no outlineFaults, so no building from an outline can be laid or checked'); return P; }
  if (plan.declared) {
    plan.bad.forEach(m => P.push('this pack\'s OUTLINES: ' + m));
    plan.audit.forEach(m => P.push('this pack\'s OUTLINES: ' + m));
    if (!plan.bad.length && !plan.audit.length) said.push(plan.stood + ' building(s) of this pack\'s own stand, every rule held');
  } else said.push('no world in this pack declares OUTLINES, so no building of its own was asked');

  /* ---- 2 · each rule red on its own plant ---- */
  const reds = await page.evaluate(([REDS, OK, DEFS, PLACES]) => {
    const fix = v => JSON.parse(JSON.stringify(v), (k, x) => x === '__inf__' ? Infinity : x);
    const good = outlineFaults({ t: [OK] }, DEFS, PLACES).map(f => f.rule + ': ' + f.msg);
    return { good, cases: REDS.map(([rule, why, decl, defs, words]) => { const F = outlineFaults(fix(decl), defs || DEFS, PLACES);
      return { rule, why, named: F.some(f => f.rule === rule && (!words || f.msg.indexOf(words) >= 0)), got: F.map(f => f.rule + ' (' + f.msg + ')').join(', ') || 'nothing' }; }) };
  }, [JSON.parse(JSON.stringify(REDS, (k, x) => x === Infinity ? '__inf__' : x)), OK, DEFS, PLACES]);
  if (reds.good.length) P.push('the good plant is refused: ' + reds.good[0]);
  reds.cases.forEach(c => { if (!c.named) P.push('the rule "' + c.rule + '" did not go red on its plant (' + c.why + '): it named ' + c.got); });
  const rulesSeen = [...new Set(reds.cases.filter(c => c.named).map(c => c.rule))];

  /* ---- 3 · two buildings on a page of their own (one, where a pack's worlds have room for only one; none, said aloud) ---- */
  let planted = 'none';
  if (!plan.declared && !plan.at) said.push('no world of this pack has room on plain floor for a building that cuts nobody off, so NOTHING about one standing was asked here');
  else if (!plan.declared) {
    const { id, A, B, hero } = plan.at;
    const decl = { [id]: [{ pts: [[A[0], A[1]], [A[0] + 2, A[1]], [A[0] + 2, A[1] + 2], [A[0] + 0.5, A[1] + 2]], wall: '#B5653A', cap: '#6B3A26', h: 2.4 }] };   /* a slanted west wall */
    if (B) decl[id].push({ pts: [[B[0], B[1]], [B[0] + 2, B[1]], [B[0] + 2, B[1] + 2], [B[0], B[1] + 2]], wall: '#5E7FA3', cap: '#2E4560', h: 1.6 });
    planted = id + ' (' + A + ')' + (B ? ' and (' + B + ')' : ', the only one with room');
    const pp = await browser.newPage({ viewport: { width: 480, height: 900 } });
    const err = []; pp.on('pageerror', e => err.push(e.message));
    await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
    await pp.addInitScript(d => { window.OUTLINES = d; }, decl);
    await pp.goto('file://' + file);
    await boot(pp);
    const r = await pp.evaluate(([id, A, B, hero, reach0]) => {
      const R = [], w = WORLDS[id], L = OUTL[id] || [], N = B ? 2 : 1;
      if (OUTLBAD.length) R.push('the planted outlines were refused: ' + OUTLBAD[0].rule + ': ' + OUTLBAD[0].msg);
      if (L.length !== N) { R.push(L.length + ' of the ' + N + ' planted buildings stand'); return { R }; }
      outlineAudit().forEach(m => R.push('at boot: ' + m));
      { const was = arrivals; let n = -1;   /* and the boot audit can see a door that lands in one: a landing planted on its corner */
        try { arrivals = () => was().concat([{ why: 'a planted landing', world: id, x: A[0], y: A[1] }]); n = outlineAudit().length; } finally { arrivals = was; }
        if (n !== 1) R.push('a landing planted inside a building was told ' + n + ' time(s) by the boot audit, and it is once'); }
      const tilesOf = b => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => [b[0] + dx, b[1] + dy]);
      const all = tilesOf(A).concat(B ? tilesOf(B) : []);
      const stamped = () => all.filter(([x, y]) => w.rows[y][x] === OUTLINEG && w.rows0[y][x] === OUTLINEG && w.grid[y][x] === OUTLINEG).length;
      if (stamped() !== all.length) R.push(stamped() + ' of the ' + all.length + ' tiles under the buildings carry the letter in the rows, the rows it is rebuilt from and the grid');
      L.forEach((b, i) => { if (b.tiles.length !== 4) R.push('building ' + i + ' stamps ' + b.tiles.length + ' tiles, and it covers four tile centres'); });
      if (!SOLID.has(OUTLINEG)) R.push('the letter a building is stamped with is not solid');
      rebuildWorld(id); if (stamped() !== all.length) R.push('after the world is rebuilt, ' + stamped() + ' of the ' + all.length + ' tiles still carry the letter');
      const reach1 = typeof auditReach === 'function' ? auditReach(true) : [];
      reach1.filter(l => reach0.indexOf(l) < 0).slice(0, 2).forEach(l => R.push('with the buildings planted, the engine\'s own reach audit now says: ' + l));
      enterWorld(false); document.querySelectorAll('.settings').forEach(e => { e.hidden = true; });
      const rd = document.getElementById('reader'); if (rd) rd.hidden = true;
      const keep = { world, px, py, fx, fy, cam: camMode, dir, held, moving, yaw: typeof T3 !== 'undefined' && T3 ? T3.yaw : 0 };
      const ax = A[0] + 1, ay = A[1];   /* the top row of A: no row below it draws over it in the front camera */
      try {
        /* the player may not step in */
        world = id; px = fx = hero[0]; py = fy = hero[1]; moving = false; held = 'down'; warpT = 0; camSet('top'); tryStep();
        if (px === hero[0] && py === hero[1] + 1) R.push('the player walked into the building at ' + id + ' (' + hero[0] + ',' + (hero[1] + 1) + ')');
        moving = false; held = null; px = fx = hero[0]; py = fy = hero[1];
        /* the flat cameras: the colour on the tile must follow the outline's own */
        const pix = (x, y) => { const T = ctx.getTransform(), p = T.transformPoint({ x: x * TS - camXg + 16, y: y * TS - camYg + 16 });
          const d = ctx.getImageData(Math.round(p.x), Math.round(p.y), 1, 1).data; return [d[0], d[1], d[2]]; };
        const follows = (cam, key, x, y) => { const was = L[0][key]; camSet(cam);
          try { L[0][key] = '#00FF00'; draw(); const g = pix(x, y); L[0][key] = '#FF00FF'; draw(); const m = pix(x, y);
            if (!(g[1] - m[1] > 100 && m[0] - g[0] > 100)) R.push('the ' + cam + ' camera does not draw the building in its ' + key + ' colour (green ' + g + ', magenta ' + m + ')'); }
          catch (e) { R.push(id + ' in ' + cam + ' throws: ' + e.message); } finally { L[0][key] = was; } };
        follows('top', 'cap', ax, ay + 1);
        follows('front', 'wall', ax, ay);
        camSet('iso'); try { draw(); } catch (e) { R.push(id + ' in iso throws: ' + e.message); }
        /* the map */
        const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g2 = cv.getContext('2d');
        const col = { ...BASECOL, ...(typeof MAPCOL !== 'undefined' ? MAPCOL : {}) };
        try { planTile(g2, w, ax, ay, 0, 0, 16, col); const d = g2.getImageData(8, 8, 1, 1).data, want = L[0].cap.match(/\w\w/g).map(h => parseInt(h, 16));
          if (want.some((v, i) => Math.abs(v - d[i]) > 2)) R.push('the map paints the building ' + [d[0], d[1], d[2]] + ', not its roof colour ' + want); }
        catch (e) { R.push('the map throws on a building: ' + e.message); }
        /* 3D */
        const has3d = typeof T3 !== 'undefined' && typeof draw3d === 'function' && !!window.THREE && (typeof CAMS === 'undefined' || CAMS.indexOf('3d') >= 0);
        if (has3d) { camSet('3d'); T3.yaw = 0; T3.turn = null; let ok = false; try { ok = draw3d(); } catch (e) { R.push(id + ' in 3d throws: ' + e.message); }
          if (!ok || T3.fail) R.push(id + ' with two buildings did not render in 3D');
          else {
            const bl = T3.group.children.filter(q => q.userData && q.userData.building);
            if (bl.length !== N) R.push(bl.length + ' building meshes stand in 3D for the ' + N + ' outline(s), and it is one each');
            const onTile = T3.group.children.filter(q => { const u = q.userData || {}; return u.x !== undefined && all.some(([x, y]) => u.x === x && u.y === y); });
            if (onTile.length) R.push(onTile.length + ' thing(s) stand in 3D on a building\'s own tiles, the first tagged ' + JSON.stringify(onTile[0].userData));
            bl.forEach(q => { if (T3.tintables.indexOf(q.userData.solid3 || q.material) < 0)   /* its own material, not the glass copy the cutaway may have put on it */
              R.push('building ' + q.userData.outline + '\'s material is not tinted by the time of day');
              const c = q.geometry.attributes.color.array, nr = q.geometry.attributes.normal.array, cap = new THREE.Color(tc(L[q.userData.outline].cap));
              let up = 0, right = 0; for (let i = 0; i < nr.length; i += 3) if (nr[i + 1] > 0.99) { up++; if (Math.abs(c[i] - cap.r) < 1e-3 && Math.abs(c[i + 1] - cap.g) < 1e-3 && Math.abs(c[i + 2] - cap.b) < 1e-3) right++; }
              if (!up || up !== right) R.push('building ' + q.userData.outline + ' has ' + up + ' roof corner(s), ' + right + ' in its roof colour'); });
            [[A, L[0].h]].concat(B ? [[B, L[1].h]] : []).forEach(([b, h]) => tilesOf(b).forEach(([x, y]) => { const t = t3TileTop(x, y); if (Math.abs(t - h) > 1e-9) R.push('t3TileTop at (' + x + ',' + y + ') says ' + t + ', and the building there is ' + h + ' tall'); }));
            const near = t3Near(hero[0], hero[1], 0).map(p => p.o), bA = bl.find(q => q.userData.outline === 0), bB = bl.find(q => q.userData.outline === 1);
            if (near.indexOf(bA) < 0) R.push('the building between the player and the camera does not get out of the way');
            if (bB && near.indexOf(bB) >= 0) R.push('a building that hides nobody goes to glass as well');
            draw3d();
            if (!(bA.userData.glass3 && bA.material === bA.userData.glass3)) R.push('the building that hides the player is not drawn see-through');
            if (bB && bB.userData.glass3 && bB.material === bB.userData.glass3) R.push('the building that hides nobody is drawn see-through');
            T3.cam.updateMatrixWorld(); const cx = A[0] + 1.25, cz = A[1] + 1, v = new THREE.Vector3(cx, L[0].h, cz).project(T3.cam), rc = T3.renderer.domElement.getBoundingClientRect();
            const hit = t3Pick(rc.left + (v.x + 1) / 2 * rc.width, rc.top + (1 - v.y) / 2 * rc.height);
            if (!hit || hit.object !== bA) R.push('a tap on the roof of the building found ' + (hit ? JSON.stringify(hit.object.userData) : 'nothing'));
            else if (hit.object.userData.x !== undefined || hit.object.userData.y !== undefined || hit.object.userData.g !== undefined) R.push('a tap on a building hands back a tile, ' + JSON.stringify(hit.object.userData));
            if (typeof kitTap === 'function') { try { kitTap(rc.left + (v.x + 1) / 2 * rc.width, rc.top + (1 - v.y) / 2 * rc.height); } catch (e) { R.push('a tap on a building throws: ' + e.message); } }
            if (T3.errors && T3.errors.length) R.push('the 3D camera noted: ' + String(T3.errors[0]).slice(0, 160));
          } }
        return { R, has3d };
      } finally { world = keep.world; px = keep.px; py = keep.py; fx = keep.fx; fy = keep.fy; dir = keep.dir; held = keep.held; moving = keep.moving; if (typeof T3 !== 'undefined' && T3) T3.yaw = keep.yaw; camSet(keep.cam); }
    }, [id, A, B, hero, plan.reach0]);
    r.R.forEach(m => P.push(m));
    if (err.length) P.push('the page with two buildings threw: ' + err[0].split('\n')[0]);
    await pp.close();
    if (!r.R.length && !err.length) said.push((B ? 'two buildings' : 'one building') + ' planted at ' + planted + ' stand in every camera' + (r.has3d ? ', 3D included,' : ' (this shell has no 3D)') + ' and cut nobody off' + (B ? '' : '; with no room for a second, a building that hides nobody was not asked'));
  }

  /* ---- 4 · closed by default: a declaration with a fault stands nothing ---- */
  if (!plan.declared && plan.at) {
    const { id, A } = plan.at, sq = [[A[0], A[1]], [A[0] + 2, A[1]], [A[0] + 2, A[1] + 2], [A[0], A[1] + 2]];
    const pp = await browser.newPage({ viewport: { width: 480, height: 900 } });
    const err = []; pp.on('pageerror', e => err.push(e.message));
    await pp.route('**', r => r.request().url().startsWith('file://') ? r.continue() : r.abort());
    await pp.addInitScript(d => { window.OUTLINES = d; }, { [id]: [{ pts: sq, wall: '#B5653A', cap: '#6B3A26', h: 2 }, { pts: sq.slice().reverse(), wall: '#B5653A', cap: '#6B3A26', h: 2 }] });
    await pp.goto('file://' + file);
    await boot(pp);
    const c = await pp.evaluate(() => ({ stood: Object.keys(OUTL).length, solid: SOLID.has(OUTLINEG), rows: Object.keys(WORLDS).filter(k => WORLDS[k].rows.some(r => r.indexOf(OUTLINEG) >= 0)),
      said: mqLog.filter(e => e.kind === 'outline' && e.crit).map(e => e.msg) }));
    if (c.stood || c.solid || c.rows.length) P.push('two outlines that overlap still stood (' + c.stood + ' world(s), the letter ' + (c.solid ? '' : 'not ') + 'solid, laid in ' + (c.rows.join(', ') || 'no world') + ')');
    if (!c.said.some(m => /^overlap: /.test(m))) P.push('two outlines that overlap were refused without a word at boot: the log says ' + JSON.stringify(c.said));
    if (err.length) P.push('the page with two overlapping outlines threw: ' + err[0].split('\n')[0]);
    await pp.close();
  }
  if (!P.length) console.log('  COUNT-ONLY: outlines: ' + said.join('; ') + '; ' + reds.cases.length + ' plants each named their rule (' + rulesSeen.join(', ') + ')' + (plan.at && !plan.declared ? '; a declaration that overlaps stood nothing and said so' : ''));
  return P;
};
