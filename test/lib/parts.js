/* THE SHAPE BUILDER, LOADED FROM A SOURCE TEXT — for tests and mockups, in plain node, no browser.
   (#316, lane L0.) Until this file, every mockup that wanted the engine's part builder cut it out of
   engine/engine3d.js by finding a line that started a certain way and counting on to the next one, and
   the day somebody wrote a comment between two of those lines the cut came back short and nobody was
   told. The builder now stands between two sentinel comments in engine3d.js (grep `shape-builder:begin`)
   and this is the one place that knows how to read them.

   What it gives you:
     cutBuilder(src, label)     → { code, how }   the builder's own lines, for a page that injects them
                                                  (how is "sentinels", or "markers" for an engine older
                                                  than the sentinels: `const meshGeo={}` up to
                                                  `function t3Build`, which is how the first gate cut it)
     pageScript(src, label)     → the same lines as a script a page can inject before it loads (a mockup's
                                  addInitScript): it defines T3, tc and t3Note only if the page has not,
                                  and leaves t3Prim, t3MeshOf, t3BakeParts, meshGeo and PARTKEYS on window
     loadBuilder(src, label, three)
                                → a factory; each call to .fresh() is a builder with its OWN shape cache:
                                  { t3Prim, t3MeshOf, t3BakeParts, t3CornerMix, meshGeo, PARTKEYS, notes, T3, tc, leafShapes }.
                                  leafShapes() is the names of the leaf shapes a part may name (none in an engine whose
                                  builder draws no leaf).
                                  PARTKEYS is the builder's one list of what a part may say, and t3CornerMix
                                  the one place a corner's two colours are mixed (each undefined in an engine
                                  from before it). `three` is the text of the three.js to build on, the
                                  working tree's when left out
     harvest(src, file, list, kinds, shape)
                                → every literal part written in a pack's art.js or engine/shapes.js, read with
                                  the builder's own list of what a part may say (its kinds say which keys are
                                  written as text), the primitives it knows and the keys its shape is built from
     kindsOf(code)              → the primitives a builder knows, read out of its code (box, and every
                                  s==="…" it tests for)
     shapeKeysOf(code)          → the keys a part's shape is built from: every p.<key> its t3Prim reads
     partsOf(mesh, T3)          → a built mesh as plain bytes and numbers, ready to compare: its vertices,
                                  and what it is drawn WITH (its whole material as toJSON writes it, whether
                                  T3.tintables holds it, its tag), the same for each pane of glass on it

   The builder is evaluated against a three.js in a node vm context. It may read THREE, T3.tintables, tc
   and t3Note from outside its boundary, and, only when it is asked for a leaf, t3BakeLeaves, which is the
   same engine's own (its plant builder, between its own two marks, run the first time a leaf is asked for
   and handed this builder's PARTKEYS, t3MeshOf and t3CornerMix); and nothing else: anything more and loading it says so in a
   sentence. tc is the player's colour theme (engine/engine.js, grep `const tc=`), and here it is THEME_TC:
   a fixed, ONE-TO-ONE stand-in, the same on both sides, so a change that drops the theme from a mesh
   changes its colours and is seen (the default theme's tc is the identity, and an identity here would
   hide exactly that), and a change of one step in one channel still comes out a different colour. The
   time-of-day wash is not tc: it is applied later to the materials in T3.tintables, and partsOf reads
   whether each material is there. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');

const BEGIN = 'shape-builder:begin', END = 'shape-builder:end';

/* ---- the cut ---- */
function count(src, s) { let n = 0, i = -1; while ((i = src.indexOf(s, i + 1)) >= 0) n++; return n; }
function cutBuilder(src, label) {
  label = label || 'the engine';
  if (typeof src !== 'string' || !src.length) throw new Error(label + ' is empty, so there is no shape builder in it to load.');
  const nb = count(src, BEGIN), ne = count(src, END);
  if (nb || ne) {
    if (nb !== 1 || ne !== 1) throw new Error(label + ' marks the shape builder\'s boundary ' + nb + ' time(s) at the start and ' + ne + ' at the end; it must be once each, or nobody can say which lines are the builder.');
    const b = src.indexOf(BEGIN), close = src.indexOf('*/', b), e = src.indexOf(END);
    const open = src.lastIndexOf('/*', e);
    if (close < 0 || open < 0 || !(close < open)) throw new Error(label + ' has the shape builder\'s end mark before its start mark, or a mark outside a comment.');
    return { code: src.slice(close + 2, open), how: 'sentinels' };
  }
  /* an engine from before the sentinels (origin/main until this lands): Beto's cut */
  const lines = src.split('\n');
  const a = lines.findIndex(l => l.startsWith('const meshGeo={}'));
  const z = lines.findIndex((l, i) => i > a && l.startsWith('function t3Build('));
  if (a < 0 || z < 0) throw new Error(label + ' has neither the shape builder\'s boundary comments nor the lines an older engine started and ended it with (`const meshGeo={}` … `function t3Build`), so the builder cannot be found in it.');
  return { code: lines.slice(a, z).join('\n'), how: 'markers' };
}

function pageScript(src, label) {
  const { code } = cutBuilder(src, label);
  return 'var T3=window.T3||{tintables:[]},tc=window.tc||(h=>h),t3Note=window.t3Note||(()=>{});\n' + code +
    '\n;window.t3Prim=t3Prim;window.t3MeshOf=t3MeshOf;window.meshGeo=meshGeo;' +
    'window.PARTKEYS=typeof PARTKEYS!=="undefined"?PARTKEYS:undefined;' +
    'window.t3BakeParts=typeof t3BakeParts==="function"?t3BakeParts:undefined;\n';
}

/* ---- three.js, once per text per process: 608 KB of minified code is evaluated one time for each
   different three.js asked for (the working tree's, and the base's when a change upgrades it) ---- */
const CTX = new Map();
const threeText = () => fs.readFileSync(path.join(ROOT, 'vendor', 'three.min.js'), 'utf8');
function threeContext(text, label) {
  text = text || threeText(); label = label || 'vendor/three.min.js';
  const id = require('crypto').createHash('sha256').update(text).digest('hex');
  if (CTX.has(id)) return CTX.get(id);
  const ctx = vm.createContext({ console });
  vm.runInContext(text, ctx, { filename: label });
  if (!ctx.THREE || typeof ctx.THREE.BoxGeometry !== 'function') throw new Error(label + ' loaded and did not define THREE, so no shape can be built in node.');
  CTX.set(id, ctx);
  return ctx;
}

/* ---- the colour theme a builder is handed ----
   It has to be ONE-TO-ONE, not just "not the identity". The first stand-in here was the engine's own mix
   toward an accent (engine/engine.js's mixHex at 0.16), and a mix folds neighbours together: it sent
   #888888 and #898888 to the same colour, and 122 of 765 one-step single-channel changes with them, so the
   gate printed "byte for byte" over a default grey made one step redder (Beto, #316 recheck). Each channel
   XORed with 0x5a: undone by itself, so no two colours land on one; #888888, the grey most parts draw in,
   moves to #d2d2d2, so a mesh that drops the theme changes colour. Anything that is not #rrggbb (no colour
   the games write) is handed on as it is, which keeps it one-to-one: a #rrggbb never comes out as text
   that is not one. --selftest checks that it undoes itself on every colour the harvest holds. */
const HEX6 = /^#[0-9a-fA-F]{6}$/;
const THEME_TC = h => HEX6.test(h) ? '#' + (parseInt(h.slice(1), 16) ^ 0x5a5a5a).toString(16).padStart(6, '0') : h;

/* the engine's plant builder, where its leaf shapes and the bake of a leaf are kept, between its own two marks; null in an
   engine from before it, or one whose marks are not once each (test/plants.js says that one in its own words) */
const LBEGIN = 'plant-builder:begin', LEND = 'plant-builder:end';
function cutLeaves(src) {
  if (count(src, LBEGIN) !== 1 || count(src, LEND) !== 1) return null;
  const open = src.indexOf('*/', src.indexOf(LBEGIN)), close = src.lastIndexOf('/*', src.indexOf(LEND));
  return open >= 0 && open < close ? src.slice(open + 2, close) : null;
}

/* ---- the load ---- */
function loadBuilder(src, label, three, threeLabel) {
  label = label || 'the engine';
  const { code, how } = cutBuilder(src, label);
  const ctx = threeContext(three, threeLabel);
  const wrap = '(function(T3,tc,t3Note,t3BakeLeaves){\n' + code + '\n;return {' +
    'PARTKEYS:typeof PARTKEYS!=="undefined"?PARTKEYS:undefined,' +
    't3CornerMix:typeof t3CornerMix==="function"?t3CornerMix:undefined,' +
    'meshGeo:typeof meshGeo!=="undefined"?meshGeo:undefined,' +
    't3Prim:typeof t3Prim==="function"?t3Prim:undefined,' +
    't3MeshOf:typeof t3MeshOf==="function"?t3MeshOf:undefined,' +
    't3BakeParts:typeof t3BakeParts==="function"?t3BakeParts:undefined};})';
  let factory;
  try { factory = vm.runInContext(wrap, ctx, { filename: label + ' (shape builder)' }); }
  catch (e) { throw new Error('the shape builder cut from ' + label + ' is not code that runs: ' + String(e.message || e).slice(0, 160)); }
  let leafRun = null;   /* the plant builder's own function, made once, the first time any builder of this source is asked for a leaf */
  const fresh = () => {
    const notes = [], T3 = { tintables: [] }, note = (where, e) => notes.push(where + ': ' + String((e && e.message) || e));
    let b, X = null;
    const leaves = () => { if (X) return X;
      if (!leafRun) { const lc = cutLeaves(src); if (!lc) throw new Error(label + ' has no plant builder between its two marks, so a part that is a leaf cannot be built');
        leafRun = vm.runInContext('(function(T3,tc,t3Note,PARTKEYS,t3MeshOf,t3CornerMix,PLANTDIALS){\n' + lc + '\n;return {t3BakeLeaves,LEAFSHAPES};})', ctx, { filename: label + ' (plant builder)' }); }
      return X = leafRun(T3, THEME_TC, note, b.PARTKEYS, b.t3MeshOf, b.t3CornerMix, undefined); };
    try { b = factory(T3, THEME_TC, note, (...a) => leaves().t3BakeLeaves(...a)); }
    catch (e) { throw new Error('the shape builder from ' + label + ' failed as it loaded: ' + String(e.message || e).slice(0, 160) + ' — it may only read THREE, T3, tc and t3Note from outside its boundary.'); }
    if (!b.t3MeshOf) throw new Error('the shape builder from ' + label + ' has no t3MeshOf, so nothing can ask it for a shape.');
    return Object.assign(b, { notes, T3, tc: THEME_TC, leafShapes: () => kindsOf(code).includes('leaf') ? Object.keys(leaves().LEAFSHAPES) : [] });
  };
  return { how, code, fresh };
}

/* ---- a built mesh as plain bytes, and what it is drawn with ----
   An attribute the mesh does not carry is null, not a throw: a mesh with no normals is the builder's
   doing, and the sentence says so instead of blaming the builder for an error this file raised. */
const bytes = a => Buffer.from(new Uint8Array(a.buffer, a.byteOffset, a.byteLength));
/* the fields read straight off the material as well as out of its toJSON(), which leaves out a setting at
   its default (vertexColors false is simply absent there): read here, a change to one of these is said as
   "vertexColors true → false" and not "true → undefined" */
const MATERIAL_FIELDS = ['type', 'vertexColors', 'transparent', 'opacity', 'depthWrite'];
function partsOf(m, T3) {
  const attr = (g, k) => g && g.attributes && g.attributes[k] && g.attributes[k].array ? bytes(g.attributes[k].array) : null;
  const geo = g => ({
    position: attr(g, 'position'), normal: attr(g, 'normal'), color: attr(g, 'color'),
    count: g && g.attributes && g.attributes.position ? g.attributes.position.count : null,
  });
  /* the WHOLE material, as three.js writes it out (toJSON, less the uuid and the metadata that differ on
     every build), with the five fields above read straight off it, and whether the time-of-day wash
     reaches it. A wireframe left on, an emissive glow, glass drawn double-sided or added instead of
     blended: each is a setting toJSON keeps, so each is a red (Melo and Beto, #316 recheck).
     ONE CAVEAT, so nobody reads a red on `color` for more than it is: the time-of-day wash copies its own
     colour onto every material in T3.tintables on every frame (engine/engine3d.js, grep
     `T3.tintables.forEach`), so on a tinted material a change to `color` ALONE may be one no player sees.
     It is still reported, because whether the wash runs after every build is not something this reads. */
  const drawn = mat => {
    if (!mat) return null;
    let j;
    try { j = mat.toJSON(); delete j.uuid; delete j.metadata; }
    catch (e) { j = { toJSON: 'a material three.js cannot write out: ' + String(e.message || e).slice(0, 80) }; }
    MATERIAL_FIELDS.forEach(k => { j[k] = mat[k]; });
    return { json: JSON.stringify(j), tinted: !!(T3 && T3.tintables && T3.tintables.includes(mat)) };
  };
  const tag = u => { try { return JSON.stringify(u); } catch (e) { return 'a tag that cannot be written out: ' + e.message; } };
  /* how the built object itself stands and shows: where, turned how, how big, whether it is drawn at all, in
     what order, with what shadows, on which layers. The callers set only its position (engine/engine3d.js,
     grep `m.position.set`), so anything else t3MeshOf sets on the object reaches the player as it is: a
     hidden mesh or one stretched half as tall again passed the gate byte for byte until this (Beto, #316
     second recheck). */
  const shown = o => JSON.stringify({ position: o.position.toArray(), quaternion: o.quaternion.toArray(), scale: o.scale.toArray(),
    visible: o.visible, renderOrder: o.renderOrder, frustumCulled: o.frustumCulled, castShadow: o.castShadow,
    receiveShadow: o.receiveShadow, layers: o.layers.mask });
  return {
    main: geo(m.geometry), top: m.t3Top, span: m.t3Span === null || m.t3Span === undefined ? null : Array.from(m.t3Span),
    material: drawn(m.material), tag: tag(m.userData), object: shown(m),
    glass: m.children.map(k => ({ ...geo(k.geometry), material: drawn(k.material), tag: tag(k.userData), object: shown(k),
      opacity: k.material && k.material.opacity, a: k.userData && k.userData.a })),
  };
}

/* ---- the harvest: every part written out as an object literal ----
   A part is an object literal whose keys are all part keys and which says what it is: an `s:` naming a
   primitive, or a box's size. A value the file computes (a variable, a call, `i*0.2`) is not literal.
   Which keys a part may say, and which of them are written as text, the harvest is told by the builder's own
   one list of what a part may say (PARTKEYS: a key of kind shape, colour or leaf is text, every other a number); it
   keeps no list of its own, so a key the list gains is read as written the day it is added. The keys the shape is
   built from (what t3Prim reads, shapeKeysOf) must be literal or the part escapes the harvest and is counted as
   escaped; any other computed key, where it stands, how it turns, a colour, is left at the builder's default,
   because the shape is still the shape. */
const kindsOf = code => [...new Set(['box', ...[...String(code).matchAll(/\bs\s*===\s*"(\w+)"/g)].map(m => m[1])])];
/* the kinds of key whose value is written as text: a primitive's name, a colour and a leaf's name */
const TEXT_KINDS = ['shape', 'colour', 'leaf'];
/* the keys a part's shape is built from, read out of the builder: every p.<key> in t3Prim's own body (null when there is none) */
function shapeKeysOf(code) {
  code = String(code);
  const at = code.indexOf('const t3Prim='), arrow = at < 0 ? -1 : code.indexOf('=>', at), open = arrow < 0 ? -1 : code.indexOf('{', arrow);
  const span = open < 0 ? null : objectSpans(code).find(([a]) => a === open);
  return span ? [...new Set([...code.slice(open, span[1]).matchAll(/\bp\.([A-Za-z_$][\w$]*)/g)].map(m => m[1]))] : null;
}

/* braces in code only: strings, template literals, comments and regular expressions are stepped over */
function objectSpans(src) {
  const spans = [], stack = [];
  let i = 0, prev = '';   /* prev: the last significant character, to tell a regex from a division */
  const KW = /(?:^|[^\w$])(return|typeof|case|in|of|void|delete|new|else|do|throw|yield|await)$/;
  const skipString = q => { i++; while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; } i++; };
  const skipTemplate = () => {
    i++;
    while (i < src.length && src[i] !== '`') {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') {
        i += 2; let depth = 1;
        while (i < src.length && depth) {
          const ch = src[i];
          if (ch === '"' || ch === "'") { skipString(ch); continue; }
          if (ch === '`') { skipTemplate(); continue; }
          if (ch === '{') depth++; else if (ch === '}') depth--;
          i++;
        }
        continue;
      }
      i++;
    }
    i++;
  };
  while (i < src.length) {
    const ch = src[i], nx = src[i + 1];
    if (ch === '/' && nx === '/') { const e = src.indexOf('\n', i); i = e < 0 ? src.length : e; continue; }
    if (ch === '/' && nx === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; continue; }
    if (ch === '"' || ch === "'") { skipString(ch); prev = 'a'; continue; }
    if (ch === '`') { skipTemplate(); prev = 'a'; continue; }
    if (ch === '/') {
      const before = src.slice(Math.max(0, i - 12), i).replace(/\s+$/, '');
      if (!prev || '(,=:[!&|?{};+-*%<>~^'.includes(prev) || KW.test(before)) {   /* a regular expression */
        i++; let cls = false;
        while (i < src.length && (cls || src[i] !== '/')) { if (src[i] === '\\') i++; else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; i++; }
        i++; while (/[a-z]/i.test(src[i] || '')) i++;
        prev = 'a'; continue;
      }
    }
    if (ch === '{') stack.push(i);
    else if (ch === '}') { const s = stack.pop(); if (s !== undefined) spans.push([s, i]); }
    if (!/\s/.test(ch)) prev = ch;
    i++;
  }
  return spans;
}

/* split an object literal's inside at its top-level commas, leaving out comments written between fields */
function segments(inner) {
  const out = []; let depth = 0, cur = '', q = null;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (q) { cur += ch; if (ch === '\\') { cur += inner[++i] || ''; continue; } if (ch === q) q = null; continue; }
    if (ch === '/' && inner[i + 1] === '*') { const e = inner.indexOf('*/', i + 2); i = e < 0 ? inner.length : e + 1; cur += ' '; continue; }
    if (ch === '/' && inner[i + 1] === '/') { const e = inner.indexOf('\n', i); i = e < 0 ? inner.length : e; cur += ' '; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { q = ch; cur += ch; continue; }
    if ('([{'.includes(ch)) depth++; else if (')]}'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

/* a constant: a quoted string, or arithmetic over number literals and Math.PI. Checked by pattern
   BEFORE anything is evaluated, so no text from a file is ever run as code. */
function constant(text) {
  const t = text.trim();
  let m;
  if ((m = /^"([^"\\]*)"$/.exec(t)) || (m = /^'([^'\\]*)'$/.exec(t))) return { ok: true, v: m[1] };
  const ar = t.replace(/Math\.PI/g, '(3.141592653589793)');
  /* every number literal stands for 0 in this test, and what is left must be operators and brackets */
  if (!/\d/.test(ar) || !/^[0+\-*/()\s]+$/.test(ar.replace(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi, '0'))) return { ok: false };
  let v; try { v = Function('"use strict";return (' + ar + ');')(); } catch (e) { return { ok: false }; }
  return typeof v === 'number' && Number.isFinite(v) ? { ok: true, v } : { ok: false };
}

function lineFinder(src) {
  const starts = [0]; for (let i = 0; i < src.length; i++) if (src.charCodeAt(i) === 10) starts.push(i + 1);
  return at => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= at) lo = mid; else hi = mid - 1; } return lo + 1; };
}

/* list: the part keys to accept and the kind of each, {key: kind}: the builder's one list, and any key the builder reads that
   the list leaves out, of no kind (a number). kinds: the primitives a part may name, read out of the builder (kindsOf), so
   a primitive the builder learns tomorrow is harvested too instead of dropping out without a word. shape: the keys the
   shape is built from, read out of the builder (shapeKeysOf). All three are the caller's to read; none has a default. */
function harvest(src, file, list, kinds, shape) {
  if (!list || typeof list !== 'object' || !Array.isArray(kinds) || !Array.isArray(shape)) throw new Error('the harvest was not handed the builder\'s one list of what a part may say, the primitives it knows and the keys its shape is built from, and it keeps no list of its own to read parts with.');
  const keys = Object.keys(list), text = k => TEXT_KINDS.includes(list[k]);
  const parts = [], escaped = [], lineOf = lineFinder(src);
  for (const [a, z] of objectSpans(src)) {
    const inner = src.slice(a + 1, z);
    if (!inner.trim() || inner.length > 600) continue;
    const segs = segments(inner).map(s => s.trim()).filter(Boolean);
    const fields = []; let shapeLike = true;
    for (const s of segs) {
      const kv = /^([A-Za-z_$][\w$]*)\s*:\s*([\s\S]+)$/.exec(s);
      if (kv) { fields.push([kv[1], kv[2]]); continue; }
      const short = /^([A-Za-z_$][\w$]*)$/.exec(s);
      if (short) { fields.push([short[1], short[1]]); continue; }
      shapeLike = false; break;   /* a spread, a method, a statement: not a part written out */
    }
    if (!shapeLike || !fields.length) continue;
    const names = fields.map(f => f[0]);
    if (new Set(names).size !== names.length) continue;
    const sField = fields.find(f => f[0] === 's'), sVal = sField && constant(sField[1]);
    const named = sVal && sVal.ok && kinds.includes(sVal.v);
    /* a key the builder never reads (a marker like petal:true) changes nothing it builds: a part that names
       its shape keeps the rest and drops it; anything else carrying a stranger key is not a part */
    if (!names.every(k => keys.includes(k)) && !named) continue;
    for (let i = fields.length - 1; i >= 0; i--) if (!keys.includes(fields[i][0])) fields.splice(i, 1);
    const boxy = !sField && ['w', 'h', 'd'].every(k => names.includes(k));   /* not `size:{w:3,h:2}`, which is a footprint */
    const where = { file, line: lineOf(a), text: src.slice(a, z + 1).replace(/\s+/g, ' ') };
    if (sField && !(sVal && sVal.ok)) { escaped.push({ ...where, why: 'its s is computed' }); continue; }
    if (!named && !boxy) continue;   /* it does not say what it is */
    const part = {}, computed = [];
    for (const [k, v] of fields) {
      const c = constant(v);
      if (c.ok && (text(k) ? typeof c.v === 'string' : typeof c.v === 'number')) part[k] = c.v;
      else computed.push(k);
    }
    const sizeComputed = computed.filter(k => shape.includes(k) || (part.s === 'leaf' && list[k] === 'leaf'));   /* which leaf it is, is a leaf's shape */
    if (sizeComputed.length) { escaped.push({ ...where, why: 'its ' + sizeComputed.join(', ') + ' ' + (sizeComputed.length > 1 ? 'are' : 'is') + ' computed' }); continue; }
    parts.push({ ...where, part, computed });
  }
  return { parts, escaped };
}

/* the files the games draw parts from: the engine's shape library and every pack's art */
function shapeSources(root) {
  root = root || ROOT;
  const out = ['engine/shapes.js'];
  const content = path.join(root, 'content');
  if (fs.existsSync(content)) fs.readdirSync(content, { withFileTypes: true })
    .filter(d => d.isDirectory() && fs.existsSync(path.join(content, d.name, 'art.js')))
    .map(d => 'content/' + d.name + '/art.js').sort().forEach(f => out.push(f));
  return out;
}

/* a paper to paint on, for an engine run with no browser: a stand-in `document` that makes canvases and nothing else, each of which keeps what was painted on it in the
   order it was: {rect:[x,y,w,h], fill} and {text, x, y, most, px, wide, fill, align, base}, `wide` how wide it comes out, a letter taken as 0.7 of its height, as wide as
   the bold capitals of a plain face, and never wider than the most it was given. It paints flat and level: asked for anything else, it throws */
function paperDoc() {
  const made = [], createElement = kind => { if (kind !== 'canvas') throw new Error('the stand-in document makes canvases only, and was asked for ' + kind);
    const c = { width: 300, height: 150, said: [] }, g = { canvas: c, fillStyle: '#000000', font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic' }, px = () => +(/(\d+(?:\.\d+)?)px/.exec(g.font) || [])[1];
    g.measureText = t => ({ width: [...String(t)].length * 0.7 * px() }); g.fillRect = (...r) => { c.said.push({ rect: r, fill: g.fillStyle }); };
    g.fillText = (t, x, y, most) => { c.said.push({ text: t, x, y, most, px: px(), wide: Math.min(g.measureText(t).width, most === undefined ? Infinity : most), fill: g.fillStyle, align: g.textAlign, base: g.textBaseline }); };
    c.getContext = k => k === '2d' ? g : null; made.push(c); return c; };
  return { made, document: { createElement } };
}

module.exports = { paperDoc, BEGIN, END, cutBuilder, pageScript, loadBuilder, partsOf, harvest, kindsOf, shapeKeysOf, objectSpans, constant, shapeSources, threeText, THEME_TC, MATERIAL_FIELDS, TEXT_KINDS, ROOT };
