'use strict';
/* A MOMENT TO DECIDE — the check (engine/moments.js, and the two things it stands on: a page beside a world and the small card of
   a line; mq-v396).

   Run alone: `node test/lib/moments.js --index <shell>`. Also called from test/engine.smoke.js, in the part `rest`.

   IN A BROWSER, with lines and a room of this check's own and voices of its own standing in for the device's:
   1. A PAGE MAY ASK TO STAND BESIDE THE WORLD (`beside:true`). At 1160 wide and over it is at the right, the world's view whole
      beside it and drawn live; a pixel under 1160 it covers the view, as any page does, and nothing is drawn under it. The keys
      walk nobody. In full screen it stays in full screen, inside the view, also when full screen is entered with it open.
      Closed, or with another page over it, the shell is as it was to the pixel. Handed over in a quest it is a page like any other.
   2. A PAGE THAT DOES NOT ASK is where it always was.
   3. THE SMALL CARD: who says it to whom and how formal it is, the writing with its sound under each piece, the meaning beside it
      where it fits, one action button at most; Listen, and on the second tap slower, which the button says before it is tapped.
      With no voice there is one sentence and the action stays; voices a second late bring Listen and leave the action
      button, and the keyboard on it, alone. Words are text, never markup.

   PLANTED: see the foot of this file. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { STAND, VOICES, NETONLY } = require('./lines.js');

/* ── THE EVENT THIS WAS BUILT FOR: a neighbour brings a toaster to a bakery at 8:06. Its lines, its room, its people ── */
const words = (en, es) => ({ en, es });
const say = (id, tone, en, es, ...parts) => ({ id, learn: 'ja', parts, mean: words(en, es), tone });
const LINESOF = () => ({ v: 1, sets: [], lines: [
  say('ohayo-gozaimasu', 'polite', 'Good morning.', 'Buenos días.', ['おはよう', 'Ohayō'], ['ございます。', 'gozaimasu.']),
  say('toaster-broke', 'polite', 'The toaster broke.', 'Se me descompuso el tostador.', ['トースターが', 'Tōsutā ga'], ['こわれました。', 'kowaremashita.']),
  say('take-a-look', 'polite', 'Could you take a look at it?', '¿Me lo puede revisar?', ['みて', 'Mite'], ['もらえますか。', 'moraemasu ka?']),
  say('pan', 'polite', 'Bread', 'Pan', ['パン', 'pan']), say('reji', 'polite', 'Counter', 'Caja', ['レジ', 'reji']),
  say('messeji', 'polite', 'Messages', 'Mensajes', ['メッセージ', 'messēji']), say('shuri', 'polite', 'Repairs', 'Reparaciones', ['しゅうり', 'shūri']),
  say('nico-fix-toaster', 'polite', 'Nico, please fix the toaster.', 'Nico, arregla el tostador, por favor.', ['ニコさん、', 'Niko-san,'], ['トースターを', 'tōsutā o'], ['なおしてください。', 'naoshite kudasai.']),
  say('one-moment', 'formal', 'One moment, please.', 'Un momento, por favor.', ['しょうしょう', 'Shōshō'], ['おまちください。', 'omachi kudasai.']),
  say('chispa-cake-first', 'polite', 'Chispa, please answer the cake message first.', 'Chispa, contesta primero el mensaje del pastel, por favor.',
    ['チスパさん、', 'Chisupa-san,'], ['さきに', 'saki ni'], ['ケーキの', 'kēki no'], ['メッセージに', 'messēji ni'], ['へんじを', 'henji o'], ['してください。', 'shite kudasai.']),
  say('bread-burned', 'polite', 'The bread burned.', 'Se quemó el pan.', ['パンが', 'Pan ga'], ['こげました。', 'kogemashita.']),
  say('do-it-again', 'polite', 'I\'ll do it again.', 'Lo hago otra vez.', ['もういちど', 'Mō ichido'], ['やります。', 'yarimasu.']),
  say('ready-tomorrow', 'polite', 'Yes, it can be ready tomorrow.', 'Sí, mañana queda listo.', ['はい、', 'Hai,'], ['あした', 'ashita'], ['できます。', 'dekimasu.']),
  say('your-name', 'polite', 'Your name, please.', '¿Me da su nombre, por favor?', ['おなまえを', 'Onamae o'], ['おねがいします。', 'onegaishimasu.']),
  say('thank-you', 'polite', 'Thank you.', 'Muchas gracias.', ['ありがとう', 'Arigatō'], ['ございます。', 'gozaimasu.']),
  say('its-done', 'polite', 'It\'s done.', 'Ya quedó.', ['できました。', 'Dekimashita.']),
  say('replied', 'polite', 'I replied.', 'Ya contesté.', ['へんじを', 'Henji o'], ['しました。', 'shimashita.']),
  say('sumimasen', 'polite', 'Excuse me.', 'Disculpe.', ['すみません。', 'Sumimasen.']),
  say('odd', 'casual', 'Bread &amp; &lt;b&gt;salt&lt;/b&gt;', 'Pan &amp; &lt;b&gt;sal&lt;/b&gt;', ['塩パン', 'shiopan']),
  { id: 'congrats', learn: 'es', parts: [['¡Felicitaciones!', 'feh-lee-see-tah-syoh-nehs']], mean: words('Congratulations!', '¡Felicitaciones!'), tone: 'polite' }] });

/* ── the browser half ── */
/* engine/boot.js is handed to the page with these lines before it: after the pack's content, before the engine. The pack's own
   lines are set aside on this page. Every person stands on plain floor, so a world with other letters draws nothing of theirs */
const PREFIX = `;(function(S){if(!S)return;
if(typeof LINES==="undefined")window.LINES={v:1,sets:[],lines:[]};
LINES.sets.splice(0,LINES.sets.length);LINES.lines.splice.apply(LINES.lines,[0,LINES.lines.length].concat(S.lines.lines));
if(typeof DOCS==="undefined")window.DOCS={};
DOCS.mobeside={title:{en:"Beside",es:"Al lado"},beside:true,build:function(){return [{p:"A page beside the world."}];}};
DOCS.moplain={title:{en:"Plain",es:"Simple"},build:function(){return [{p:"x"}];}};
DOCS.mocards={title:{en:"Cards",es:"Tarjetas"},beside:true,build:function(){return ["nico-fix-toaster","one-moment","chispa-cake-first","bread-burned","odd","congrats"].map(function(id,i){return {node:function(box){
  lnSmall(box,LN.by[id],i<3?{who:"You to Nico",act:"Do "+id,run:function(){(window.__ran=window.__ran||[]).push(id);}}:{});}};});}};
})(window.__MOST);
`;
async function open(H, o) { const { browser, file, boot } = H, pp = await browser.newPage({ viewport: { width: o.w || 1280, height: o.h || 680 } }), err = [], asked = [], refused = [];
  pp.on('pageerror', e => err.push(e.message.split('\n')[0]));
  pp.on('console', m => { if (/Content Security|Refused to/i.test(m.text())) refused.push(m.text().slice(0, 160)); });
  if (o.voices) await pp.addInitScript(STAND, { vs: o.voices, old: false });
  if (!o.plain) await pp.addInitScript(d => { window.__MOST = d; }, { lines: LINESOF() });
  await pp.route('**', r => { const u = r.request().url(); asked.push(u); if (!u.startsWith('file://')) return r.abort();
    if (!o.plain && /engine\/boot\.js/.test(u)) return r.fulfill({ status: 200, contentType: 'text/javascript', body: PREFIX + read('engine/boot.js') }); return r.continue(); });
  await pp.goto('file://' + file); await boot(pp);
  /* past the first screen, into the world, as a player is when a page opens */
  await pp.evaluate(() => { ['intro', 'creator', 'card'].forEach(i => { document.getElementById(i).hidden = true; }); document.getElementById('world').hidden = false; document.querySelectorAll('.settings').forEach(p => { p.hidden = true; }); sizeCanvas(); });
  return { pp, err, asked, refused }; }

/* how the shell stands: the world's view, the page's box, whether the world is drawn beside it */
const STANDS = async () => { const b = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, vp = document.getElementById('vp'), rd = document.getElementById('reader');
  let n = 0; const d0 = window.draw; window.draw = function () { n++; return d0.apply(this, arguments); }; await new Promise(r => setTimeout(r, 260)); window.draw = d0;
  const cv = ['cv', 'cv3'].map(id => document.getElementById(id)).filter(e => e && e.getClientRects().length).map(b)[0];
  return { vp: b(vp), rd: rd.hidden ? null : b(rd), paper: rd.hidden ? null : b(document.getElementById('paperSheet')), cv, drawn: n, W: innerWidth, H: innerHeight, fs: vp.classList.contains('fs'), inVp: vp.contains(rd), beside: kitBeside(), at: [world, px, py].join() }; };

async function besideHalf(H) { const F = [], { pp, err } = await open(H, { voices: VOICES }), st = () => pp.evaluate(STANDS), J = JSON.stringify, say = m => F.push(m);
  const near = (a, b) => Math.abs(a - b) <= 1, box = (a, b) => a && b && ['l', 't', 'r', 'b'].every(k => near(a[k], b[k]));
  const put = f => pp.evaluate(f), close = () => put(() => { document.getElementById('docClose').click(); });
  for (const [w, h] of [[1280, 680], [1440, 790], [1160, 680], [1159, 680], [1920, 1000]]) { const at = 'at ' + w + ' by ' + h + ' ';
    await pp.setViewportSize({ width: w, height: h }); await pp.waitForTimeout(80); const was = await st();
    await put(() => docOpen('moplain')); const plain = await st(); if (plain.beside || plain.drawn || plain.rd.w < w - 1) say(at + 'a page that never asked to stand beside the world does not cover it: ' + J([plain.beside, plain.drawn, plain.rd]));
    if (!box(plain.vp, was.vp)) say(at + 'a page that never asked moved the world\'s view'); await close();
    await put(() => docOpen('mobeside')); const on = await st();
    if (w < 1160) { if (on.beside || on.drawn || on.rd.w < w - 1) say(at + 'a page that asks is to cover the view, as any page does on a window this narrow, and stands so: ' + J([on.beside, on.drawn, on.rd])); if (!box(on.vp, was.vp)) say(at + 'a page that covers the view moved it'); }
    else { if (!on.beside || on.drawn < 3) say(at + 'the world is not drawn beside a page that asks to stand beside it (drawn ' + on.drawn + ' times in a quarter of a second)');
      if (on.vp.r > on.rd.l + 1 || on.vp.l < -1 || on.vp.t < -1 || on.vp.b > h + 1) say(at + 'the world\'s view is not whole beside the page: the view ' + J(on.vp) + ', the page from ' + on.rd.l);
      if (on.paper.r > w + 1 || on.paper.b > h + 1 || on.paper.w < 380) say(at + 'the page is not whole at the right: ' + J(on.paper)); if (on.vp.w < 540) say(at + 'the world\'s view is left ' + on.vp.w + ' wide');
      if (on.cv && !near(on.cv.w, on.vp.w)) say(at + 'the picture is ' + on.cv.w + ' wide in a view of ' + on.vp.w); }
    if (w === 1280) { await pp.keyboard.press('ArrowLeft'); await pp.keyboard.press('ArrowRight'); await pp.keyboard.press('ArrowUp'); await pp.waitForTimeout(400); const k = await st(); if (k.at !== was.at) say('with a page beside the world the arrow keys walked the player from ' + was.at + ' to ' + k.at);
      await put(() => docOpen('moplain')); const over = await st(); if (!box(over.vp, was.vp) || over.beside || over.rd.w < w - 1) say('a page that never asked, opened over one beside the world, does not stand where it always did: ' + J([over.vp, was.vp, over.rd]));
      await put(() => docOpen('mobeside', 'card')); const card = await st(); if (card.beside || card.rd.w < w - 1) say('a page handed over in a quest stands beside a world that is not on the screen'); await put(() => { docBack = null; }); }
    await close(); const off = await st(); if (!box(off.vp, was.vp) || !box(off.cv, was.cv)) say(at + 'closing the page did not put the shell back: the view ' + J([was.vp, off.vp]) + ', the picture ' + J([was.cv, off.cv])); }
  /* full screen */
  await pp.setViewportSize({ width: 1280, height: 680 }); await put(() => { document.documentElement.requestFullscreen = () => Promise.resolve(); document.getElementById('fsbtn').click(); }); await pp.waitForTimeout(150);
  const good = (s, how) => { if (!s.fs || !s.inVp || !s.beside || s.drawn < 3 || s.rd.r > s.W + 1 || s.rd.l < s.W / 2) say(how + ' the page does not stand beside the world inside full screen: ' + J([s.fs, s.inVp, s.beside, s.drawn, s.rd])); };
  await put(() => docOpen('mobeside')); good(await st(), 'opened in full screen,'); await close(); let s = await st(); if (!s.fs || s.inVp) say('closing the page in full screen left ' + (s.fs ? 'the page\'s box inside the view' : 'full screen'));
  await put(() => { document.getElementById('fsbtn').click(); }); await pp.waitForTimeout(120); await put(() => { docOpen('mobeside'); document.getElementById('fsbtn').click(); }); await pp.waitForTimeout(120); good(await st(), 'with full screen entered while it is open,');
  await put(() => { document.getElementById('fsbtn').click(); }); await pp.waitForTimeout(120); s = await st(); if (s.fs || s.inVp || !s.beside) say('full screen left with the page open: it does not stand beside the world any more: ' + J([s.fs, s.inVp, s.beside])); await close();
  /* 3 · the small card */
  F.push(...await pp.evaluate(cards, [VOICES, NETONLY, LINESOF()]).catch(e => ['the page of small cards threw: ' + e.message.split('\n')[0]]));
  if (err.length) F.push('the page beside the world threw: ' + err[0]); await pp.close(); return F; }

async function cards([VS, NET, L]) { const R = [], say = m => R.push(m), J = JSON.stringify, body = document.getElementById('docBody'), H = window.__heard, tick = () => new Promise(r => setTimeout(r, 30)), spoken = () => H.filter(h => h !== 'stop'), NEAR = 1.5;
  if (typeof lnSmall !== 'function') return ['engine/lines.js has no small card'];
  const ink = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, card = id => body.querySelector('[data-line="' + id + '"]'), bt = c => [...c.querySelectorAll('button')], act = id => bt(card(id)).find(b => b.textContent === 'Do ' + id), hear = id => bt(card(id)).find(b => b !== act(id));
  const TW = { en: { formal: 'Formal', polite: 'Polite', casual: 'Casual' }, es: { formal: 'Formal', polite: 'Cortés', casual: 'Informal' } }, UW = { en: ['Listen', 'Slower'], es: ['Escuchar', 'Más despacio'] };
  for (const l2 of ['en', 'es']) { lang = l2; window.__voices(VS); docOpen('mocards'); const paper = document.getElementById('paperSheet').getBoundingClientRect(), cs = [...body.querySelectorAll('[data-line]')]; if (cs.length !== 6) { say('the page has ' + cs.length + ' small cards, and it was given 6'); continue; }
    cs.forEach((c, i) => { const l = L.lines.find(q => q.id === c.dataset.line), at = 'the small card ' + l.id + ' in ' + l2, ps = [...c.querySelectorAll('[data-piece]')], mean = c.querySelector('[data-mean]'), tone = c.querySelector('[data-tone]'); if (ps.length !== l.parts.length || !mean || !tone) { say(at + ' lacks its pieces, its meaning or its tone'); return; }
      const w = ps.map(p => ink(p.firstElementChild)), s = ps.map(p => ink(p.lastElementChild)), m = ink(mean), all = [...w, ...s]; l.parts.forEach((p, k) => { if (ps[k].firstElementChild.textContent !== p[0] || ps[k].lastElementChild.textContent !== p[1]) say(at + ' writes ' + J(ps[k].textContent) + ' for ' + J(p)); if (ps[k].firstElementChild.lang !== l.learn) say(at + ' does not say what language it is in');
        if (s[k].top < w[k].bottom - 6 || s[k].top - w[k].bottom > 8 || s[k].left > w[k].right) say(at + ': the sound ' + p[1] + ' is not right under its piece'); if (!(s[k].height > 5 && w[k].height > 9)) say(at + ' has a piece nobody can see'); });
      if (mean.textContent !== l.mean[l2] || mean.children.length) say(at + ' says the meaning ' + J(mean.innerHTML)); if (tone.textContent.indexOf(TW[l2][l.tone]) < 0) say(at + ' does not say how formal it is: ' + J(tone.textContent)); if (i < 3 && tone.textContent.indexOf('You to Nico') < 0) say(at + ' does not say who says it to whom');
      const beside = m.left >= Math.max(...all.map(q => q.right)) + 4 && m.top <= w[0].bottom + 4; if (l.learn === 'ja' && !beside) say(at + ': the meaning is not beside the writing'); if (!beside && m.top < Math.max(...all.map(q => q.bottom)) - NEAR) say(at + ': the meaning is written over the writing');
      const b = bt(c); if (b.length !== (i < 3 ? 2 : 1)) say(at + ' has ' + b.length + ' buttons'); b.forEach(q => { const r = q.getBoundingClientRect(); if (r.width < 44 || r.height < 43.5) say(at + ' has a button smaller than a finger'); if (r.right > paper.right - 4 || q.scrollWidth > q.clientWidth + 1) say(at + ': the button ' + J(q.textContent) + ' is cut'); });
      if (b.length && b[b.length - 1].textContent !== UW[l2][0]) say(at + ' does not say Listen on its last button: ' + J(b[b.length - 1].textContent)); });
    if (body.scrollWidth > body.clientWidth + 1) say('the page of small cards in ' + l2 + ' scrolls sideways');
    /* Listen, then slower, then Listen */
    const n = spoken().length, q = hear('one-moment'), wide = q.getBoundingClientRect().width; if (q.getAttribute('aria-label').indexOf(L.lines.find(z => z.id === 'one-moment').mean[l2]) < 0) say('Listen on a small card does not tell a screen reader which line it plays');
    q.click(); window.__ends(); if (q.textContent !== UW[l2][1] || q.getAttribute('aria-label').indexOf(UW[l2][1]) !== 0) say('after one tap the button does not say the next is slower: ' + J([q.textContent, q.getAttribute('aria-label')])); if (Math.abs(q.getBoundingClientRect().width - wide) > 1) say('the button changes its width as it changes its word');
    q.click(); window.__ends(); if (q.textContent !== UW[l2][0]) say('after the slower one the button does not say Listen again: ' + J(q.textContent)); q.click(); window.__ends();
    const got = spoken().slice(n); if (got.length !== 3 || got[0].rate !== 1 || !(got[1].rate >= 0.5 && got[1].rate <= 0.8) || got[2].rate !== 1 || got.some(h => h.say !== 'しょうしょうおまちください。' || h.lang !== 'ja-JP')) say('three taps on a small card said ' + J(got)); }
  lang = 'en'; docOpen('mocards'); window.__ran = []; act('one-moment').click(); if (J(window.__ran) !== '["one-moment"]') say('the action of a small card ran ' + J(window.__ran)); if (spoken().length && window.speechSynthesis.speaking) say('the action of a small card spoke');
  /* no voice, then voices late */
  const notes = () => [...body.querySelectorAll('.dnote')].filter(e => e.getClientRects().length); window.__voices(NET); docOpen('mocards'); if (notes().length !== 1) say('with no voice for it the page of small cards says so ' + notes().length + ' times'); if (hear('one-moment')) say('with no voice a small card has a Listen button'); if (!act('one-moment')) say('with no voice a small card lost its action'); 
  const a = act('chispa-cake-first'); a.focus(); await tick(); window.__voices(VS); if (!hear('one-moment') || !hear('bread-burned')) say('voices that arrived late did not bring Listen to the small cards'); if (act('chispa-cake-first') !== a || document.activeElement !== a) say('voices that arrived late built the action again, or took the keyboard off it'); if (notes().length) say('voices arrived and the page of small cards still says there are none');
  hear('one-moment').click(); document.getElementById('docClose').click(); await tick(); if (window.speechSynthesis.speaking) say('closing the page of small cards left the voice speaking'); return R; }

async function browserHalf(H) { const F = await besideHalf(H); return F; }
module.exports = browserHalf;
Object.assign(module.exports, { LINESOF, open });

if (require.main === module) (async () => {
  const args = process.argv.slice(2), i = args.indexOf('--index'), F = [];
  if (i >= 0) { const { chromium } = require('playwright-core');
    const C = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
    let exe; try { const p = chromium.executablePath(); if (p && fs.existsSync(p)) exe = p; } catch (e) {}
    if (!exe) exe = C.find(p => { try { return p && fs.statSync(p).isFile(); } catch (e) { return false; } });
    if (!exe) F.push('no Chromium found (CHROMIUM_PATH)');
    else { const browser = await chromium.launch({ executablePath: exe }), file = path.resolve(ROOT, args[i + 1] || 'index.html');
      const boot = async p => { await p.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', null, { timeout: 30000 }); await p.waitForTimeout(400); };
      try { F.push(...await browserHalf({ browser, file, boot })); } catch (e) { F.push('the check itself threw: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')); }
      await browser.close(); } }
  F.forEach(m => console.log('FAIL: ' + m));
  console.log(F.length ? '\n' + F.length + ' thing(s) wrong with the moments.' : 'OK — a page beside a world, and the small card of a line.');
  process.exitCode = F.length ? 1 : 0;
})();
