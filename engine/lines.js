/* ═══════════ LINES TO LEARN (mq-v391) ═══════════
   A pack may declare LINES: things to say in a language the player is learning. Each has its writing in pieces, how each piece
   sounds in Latin letters, what it means in English and in Spanish, and how formal it is. Any page the reader opens can hold one
   line, or a page of them: the writing on top, its sound right under each piece, the meaning in the player's own language to the
   side, and Listen and Slower where the device itself has a voice for it. Where a long word in Latin letters leaves the meaning no
   room beside it, on a narrow phone, the meaning of that line stands below.

   This file is written by engine/boot.js after engine/engine3d.js, and ONLY when a pack declares LINES. A pack that declares none
   loads exactly what it loaded before. Nothing here is kept: not in the save, not on the device.

     const LINES={v:1,
       sets:[{id:"bakery",learn:"ja",name:{en:"At the bakery",es:"En la panadería"},lines:["bread"]}],
       lines:[{id:"bread",learn:"ja",parts:[["パンを","pan o"],["ください。","kudasai."]],mean:{en:"Bread, please.",es:"Pan, por favor."},tone:"polite"}]};
     DOCS.bakery={title:{en:"The bakery",es:"La panadería"},build:()=>linesDoc("bakery")};   (or, among other sections, lineBlock("bread"))

   A line may also say `area`, {en,es}, where people say it so, and `say`, what the voice is handed when it reads the writing wrong.

   TAKEN APART (mq-v411). A line may also say `pieces`, the same line cut as somebody learning it would want it explained, in order:
     pieces:[{writing:"パンを",sound:"pan o",mean:{en:"bread",es:"pan"},does:{en:"What you ask for. を (o) marks it.",es:"Lo que pides. を (o) lo marca."}},
             {writing:"ください",sound:"kudasai",mean:{en:"please",es:"por favor"},does:{en:"Makes it a polite request. It comes last.",es:"Lo vuelve una petición cortés. Va al final."}}]
   `parts` is how the line is laid out, and `pieces` how it is explained: a little word may be a piece of its own, or stand joined to its neighbour
   in one piece, as を does here, and whoever writes the line decides. A piece may say `say`, for the voice, as a line may (は alone is read ha, and
   wa in a line). Together they are the line's own writing and its own sound, letter by letter; full stops, commas and spaces may be left out. A line
   with a bad piece is refused whole. They are shown by engine/pieces.js, which only a pack with a line taken apart and a table of lessons (LEARN) loads.

   A QUESTION FOR IT (mq-v412). A line taken apart in two or more may also say `find`, one question that one of its pieces answers:
     find:{ask:{en:"Which piece says what you want?",es:"¿Qué parte dice lo que quieres?"},piece:"パンを"}
   `ask` is the question, as a step of a scene has one, and `piece` the answer: the writing of that piece, letter for letter, which no other piece of the
   line may have too, a full stop, a comma or a capital being no difference between two. What the player is told of a piece is the piece's own `mean` and `does`, so nothing more is written for the game. One question to a
   line; a line with a bad one is refused whole. It is played in engine/find.js, which only a pack with such a line and a table of lessons loads.

   CLOSED BY DEFAULT. Everything is read once, copied into plain frozen data and held to the rules below; a bad line is refused
   alone, a bad page alone, and each refusal is one warning (CRIT lines: …), the first LNSAID of them and then how many more. The
   rules, by name:
     kind    not a plain object, list or word (a function, a getter, a class's object), or more of it than a line or a page can
             be, or another format than v:1
     key     a key the lists below do not have                    id      not a plain short name, used twice, or a line or a piece not there
     learn   not a language named in LNLEARN, or a page in another language than its line
     tone    not one of LNTONES                                   count   too many or too few lines, pages or pieces
     text    words missing in a language, too long, with a word too long for a phone's row, or holding a letter that is not writing
             (< > and the unseen ones); a sound that is not in Latin letters; pieces that together are not the line
   Words go on the page as text, never as markup. THE VOICE is only ever one on the device itself (localService===true, so a line
   is never sent anywhere to be spoken), in the language learned, and only after a tap. Held by test/lib/lines.js. */
/* ---- lines-rules:begin ---- (from here to lines-rules:end nothing is read but what the functions are handed) */
const LNKEYS=Object.freeze({all:["v","sets","lines"],set:["id","learn","name","lines"],line:["id","learn","parts","say","mean","tone","area","pieces","find"],find:["ask","piece"],piece:["writing","sound","say","mean","does"],words:["en","es"]});
const LNMAX=Object.freeze({lines:200,sets:24,page:40,parts:16,id:40,writing:16,sound:40,say:160,mean:160,name:60,area:60,word:28,pieces:16,means:60,does:120,ask:120});
const LNLEARN=Object.freeze(["ja","es","en"]),LNTONES=Object.freeze(["formal","polite","casual"]);
const LNSAID=20;   /* the refusals said: the device's log holds 30 warnings of every kind, and these are not to push the rest out */
/* A refusal is known by being the very thing lnNo threw last, so whatever else was thrown is never read: reading it could throw too */
let lnWhy={};const lnNo=(rule,msg)=>{throw lnWhy={rule,msg};};
const lnShow=v=>typeof v==="string"?JSON.stringify(v.length>24?v.slice(0,24)+"…":v):Array.isArray(v)?"a list":v===null?"null":typeof v==="object"?"an object":typeof v==="function"?"a function":String(v);
const lnIdOK=v=>typeof v==="string"&&v.length<=LNMAX.id&&/^[a-z0-9][a-z0-9-]*$/.test(v)&&!(v in Object.prototype)&&v!=="prototype";
/* what a key was written as, without reading a getter: undefined where nothing is written */
function lnRead(o,k,at){const d=Object.getOwnPropertyDescriptor(o,k);if(!d)return undefined;
  if(!("value" in d))lnNo("kind",at+"."+String(k)+" is worked out when read, not written down");return d.value;}
/* a plain copy, frozen all the way down: words, lists and plain objects of them, and nothing else. A whole line or page is far under
   400 things, words counted, and what is over is let go there and not copied first */
function lnCopy(v,at,left,deep){left=left||{n:400};deep=deep||0;
  if(--left.n<0||deep>4||(Array.isArray(v)&&lnRead(v,"length",at)>left.n))lnNo("kind",at+" is too deep or too long");
  if(typeof v==="string")return v;
  if(!v||typeof v!=="object")lnNo("kind",at+" is "+lnShow(v)+", not plain words");
  const list=Array.isArray(v),proto=Object.getPrototypeOf(v);
  if(!list&&proto!==Object.prototype&&proto!==null)lnNo("kind",at+" is not a plain object");
  const o=list?[]:Object.create(null);
  Reflect.ownKeys(v).forEach(k=>{if(list&&k==="length")return;
    if(typeof k!=="string"||k==="__proto__"||k==="constructor"||k==="prototype"||(list&&String(k>>>0)!==k)||!Object.prototype.propertyIsEnumerable.call(v,k))lnNo("kind",at+" says "+String(k).slice(0,24)+", which no plain data does");
    o[k]=lnCopy(lnRead(v,k,at),at+"."+k.slice(0,24),left,deep+1);});
  if(list&&(v.length!==o.length||Object.keys(o).length!==o.length))lnNo("kind",at+" is a list with a gap");
  return Object.freeze(o);}
const lnIs=(v,at)=>{if(!v||typeof v!=="object"||Array.isArray(v))lnNo("kind",at+" is "+lnShow(v)+", not an object");return v;};
const lnIsList=(v,at)=>{if(!Array.isArray(v))lnNo("kind",at+" is "+lnShow(v)+", not a list");return v;};
const lnOnly=(o,keys,at)=>Object.keys(o).forEach(k=>{if(keys.indexOf(k)<0)lnNo("key",at+" says "+lnShow(k)+", which is not one of its keys");});
/* the letters that are not writing: the two that open markup; the control ones, half a letter, and those Unicode leaves to each font; and
   the unseen ones, that join, hide, look blank or turn text round, as Unicode lists them */
const LNUNSEEN=/[<>\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u2800\ufffc\ufffd]/u;
function lnText(t,most,at){if(typeof t!=="string")lnNo("text",at+" has no words");
  if(t.length>most)lnNo("text",at+" is "+t.length+" letters, and "+most+" is the most");
  if(!t.trim())lnNo("text",at+" has no words");
  if(LNUNSEEN.test(t))lnNo("text",at+" holds a letter that is not writing (< > or one nobody sees)");}
function lnWords(o,most,at){lnIs(o,at);lnOnly(o,LNKEYS.words,at);
  LNKEYS.words.forEach(l=>{lnText(o[l],most,at+" in "+l);
    /* a word ends at a plain space only: the others may be ones no browser breaks a row at */
    if(o[l].split(" ").some(w=>w.length>LNMAX.word))lnNo("text",at+" in "+l+" has a word of more than "+LNMAX.word+" letters, too long for a phone");});}
/* the letters of some words, and nothing between them: small and capital alike, no full stop, comma, mark or space */
const lnLetters=t=>t.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu,"");
const lnLatin=(t,at)=>{if(!/^[\p{Script=Latin}\p{M}0-9 '’.,;:!?¡¿…-]+$/u.test(t))lnNo("text",at+"'s sound is "+lnShow(t)+", not in Latin letters");};
/* a line taken apart: each piece sound, and all of them together the line, in its own order */
function lnPiecesOK(l,at){const P=lnIsList(l.pieces,at+"'s pieces");if(P.length<1||P.length>LNMAX.pieces)lnNo("count",at+" is taken apart in "+P.length+", and it is 1 to "+LNMAX.pieces);
  P.forEach((p,i)=>{const a=at+", taken apart, "+(i+1);lnIs(p,a);lnOnly(p,LNKEYS.piece,a);
    lnText(p.writing,LNMAX.writing,a+"'s writing");if(!lnLetters(p.writing))lnNo("text",a+"'s writing has no letter in it");
    lnText(p.sound,LNMAX.sound,a+"'s sound");lnLatin(p.sound,a);if(!lnLetters(p.sound))lnNo("text",a+"'s sound has no letter in it");if(p.say!==undefined)lnText(p.say,LNMAX.say,a+"'s say");
    lnWords(p.mean,LNMAX.means,a+"'s meaning");lnWords(p.does,LNMAX.does,a+"'s does");});
  [["writing",0],["sound",1]].forEach(([k,n])=>{const got=lnLetters(P.map(p=>p[k]).join("")),want=lnLetters(l.parts.map(p=>p[n]).join(""));
    if(got!==want)lnNo("text",at+", taken apart, has the "+k+" "+lnShow(got)+", and the line's own is "+lnShow(want));});}
/* the question of a line taken apart: words in both languages, and an answer that is one of its pieces and one alone: two that only a full stop, a comma or a capital tells apart are one
   and the same to whoever has to choose. Asked after the pieces, which are sound by then */
function lnFindOK(l,at){const f=lnIs(l.find,at+"'s find"),P=l.pieces||[];lnOnly(f,LNKEYS.find,at+"'s find");
  if(P.length<2)lnNo("count",at+" asks which piece, and is taken apart in "+P.length+": a question needs 2 or more");
  lnWords(f.ask,LNMAX.ask,at+"'s question");lnText(f.piece,LNMAX.writing,at+"'s answer");
  const no=t=>lnNo("id",at+" has the answer "+lnShow(f.piece)+", and "+t),n=P.filter(p=>lnLetters(p.writing)===lnLetters(f.piece)).length;
  if(!P.some(p=>p.writing===f.piece))no("none of its pieces is written so");if(n>1)no(n+" of its pieces have those same letters: it is to be one alone");}
function lnLineOK(l,at){lnIs(l,at);lnOnly(l,LNKEYS.line,at);
  if(!lnIdOK(l.id))lnNo("id",at+" has the id "+lnShow(l.id)+", not a short plain name");
  if(LNLEARN.indexOf(l.learn)<0)lnNo("learn",at+" is in "+lnShow(l.learn)+", not one of "+LNLEARN.join(", "));
  if(LNTONES.indexOf(l.tone)<0)lnNo("tone",at+" has the tone "+lnShow(l.tone)+", not one of "+LNTONES.join(", "));
  const P=lnIsList(l.parts,at+"'s parts");if(P.length<1||P.length>LNMAX.parts)lnNo("count",at+" has "+P.length+" pieces, and a line has 1 to "+LNMAX.parts);
  P.forEach((p,i)=>{const a=at+" piece "+(i+1);if(lnIsList(p,a).length!==2)lnNo("count",a+" says "+p.length+" things, and a piece is its writing and its sound");
    lnText(p[0],LNMAX.writing,a+"'s writing");lnText(p[1],LNMAX.sound,a+"'s sound");lnLatin(p[1],a);});
  if(l.say!==undefined)lnText(l.say,LNMAX.say,at+"'s say");
  lnWords(l.mean,LNMAX.mean,at+"'s meaning");if(l.area!==undefined)lnWords(l.area,LNMAX.area,at+"'s area");if(l.pieces!==undefined)lnPiecesOK(l,at);if(l.find!==undefined)lnFindOK(l,at);}
/* THE WHOLE DECLARATION: what is sound, frozen, and what was refused, each said once */
function lnFaults(D){const out={lines:[],sets:[],said:[]},by=new Map(),gone=new Set(),pages=new Set();
  const ask=(f,at)=>{try{return f();}catch(e){out.said.push(e===lnWhy?e:{rule:"kind",msg:at+" could not be read"});return null;}};
  const top=ask(()=>{lnIs(D,"LINES");const v=lnRead(D,"v","LINES");if(v!==1)lnNo("kind","LINES has v "+lnShow(v)+", and the format is 1");
    return {lines:lnIsList(lnRead(D,"lines","LINES"),"LINES.lines"),sets:lnIsList(lnRead(D,"sets","LINES"),"LINES.sets")};},"LINES");
  if(!top)return out;
  ask(()=>lnOnly(D,LNKEYS.all,"LINES"),"LINES");
  const each=(list,most,what,f)=>{const n=ask(()=>lnRead(list,"length",what),"LINES's "+what+"s");
    if(n>most)ask(()=>lnNo("count","there are "+n+" "+what+"s, and only the first "+most+" are read"));
    for(let i=0;i<Math.min(n,most);i++){let at=what+" "+(i+1),id;
      try{const w=lnRead(list,i,at),d=w&&typeof w==="object"?Object.getOwnPropertyDescriptor(w,"id"):null;if(d&&typeof d.value==="string"){id=d.value;at=what+" "+(id.length>24?id.slice(0,24)+"…":id);}}catch(e){}
      const ok=ask(()=>{const o=lnCopy(lnRead(list,i,what),at);f(o,at);return o;},at);if(ok)out[what==="line"?"lines":"sets"].push(ok);else if(id!==undefined&&what==="line"&&!by.has(id))gone.add(id);}};
  each(top.lines,LNMAX.lines,"line",(l,at)=>{lnLineOK(l,at);if(by.has(l.id))lnNo("id","two lines are named "+l.id+", and only the first is read");by.set(l.id,l);});
  each(top.sets,LNMAX.sets,"page",(s,at)=>{lnIs(s,at);lnOnly(s,LNKEYS.set,at);
    if(!lnIdOK(s.id))lnNo("id",at+" has the id "+lnShow(s.id)+", not a short plain name");
    if(pages.has(s.id))lnNo("id","two pages are named "+s.id+", and only the first is read");
    if(LNLEARN.indexOf(s.learn)<0)lnNo("learn",at+" is in "+lnShow(s.learn)+", not one of "+LNLEARN.join(", "));
    lnWords(s.name,LNMAX.name,at+"'s name");lnIsList(s.lines,at+"'s lines");
    if(s.lines.length<1||s.lines.length>LNMAX.page)lnNo("count",at+" has "+s.lines.length+" lines, and a page has 1 to "+LNMAX.page);
    s.lines.forEach(i=>{const l=typeof i==="string"&&by.get(i);if(l&&l.learn!==s.learn)lnNo("learn",at+" is in "+s.learn+", and its line "+l.id+" is in "+l.learn);});
    pages.add(s.id);});
  /* a page keeps the lines that are sound; one refused was said already, one nobody wrote is said here */
  out.sets=out.sets.map(s=>{const had=new Set(),keep=s.lines.filter(i=>{const ok=typeof i==="string"&&by.has(i)&&!had.has(i);
      if(had.has(i))ask(()=>lnNo("id","page "+s.id+" names the line "+lnShow(i)+" twice"));else if(!ok&&!gone.has(i))ask(()=>lnNo("id","page "+s.id+" names the line "+lnShow(i)+", which nobody wrote"));
      had.add(i);return ok;});
    if(!keep.length){ask(()=>lnNo("count","page "+s.id+" has no sound line left, so it is not there"));return null;}
    return keep.length===s.lines.length?s:Object.freeze(Object.assign(Object.create(null),s,{lines:Object.freeze(keep)}));}).filter(Boolean);
  if(out.said.length>LNSAID)out.said.push({rule:"count",msg:"and "+(out.said.splice(LNSAID).length)+" more, not said one by one"});
  return out;}
/* ---- lines-rules:end ---- */
const LN=(()=>{const r=lnFaults(LINES),by=Object.create(null),page=Object.create(null);r.lines.forEach(l=>{by[l.id]=l;});r.sets.forEach(s=>{page[s.id]=s;});
  r.said.forEach(s=>mqwarn("lines",s.rule+": "+s.msg,true));
  return {lines:r.lines,said:r.said,by,page,cards:new Set(),opens:new Map(),turn:0,now:null,told:null};})();

/* ---- what the player reads, in his own language ---- */
const LNSAY=Object.freeze({
  en:{listen:"Listen",slow:"Slower",tone:{formal:"Formal",polite:"Polite",casual:"Casual"},area:"said in ",tongue:{ja:"Japanese",es:"Spanish",en:"English"},
    none:t=>"This device has no "+t+" voice of its own, so there is no Listen button; read the sound written under each piece.",
    quiet:"No sound came. Check the volume, and on a phone that it is not on silent, then press Listen again. If it stays silent, quit the browser completely and open it again.",lost:"There are no lines here right now."},
  es:{listen:"Escuchar",slow:"Más despacio",tone:{formal:"Formal",polite:"Cortés",casual:"Informal"},area:"se dice en ",tongue:{ja:"japonés",es:"español",en:"inglés"},
    none:t=>"Este aparato no tiene una voz propia en "+t+", así que no hay botón de escuchar; lee el sonido escrito debajo de cada parte.",
    quiet:"No se oyó nada. Revisa el volumen y, en un teléfono, que no esté en silencio; luego presiona Escuchar otra vez. Si sigue sin oírse, cierra el navegador por completo y vuelve a abrirlo.",lost:"Por ahora no hay frases aquí."}});
const lnTongue=()=>lang==="es"?"es":"en",lnS=()=>LNSAY[lnTongue()];

/* ---- THE DEVICE'S OWN VOICE ----
   A voice that is not on the device sends the words to a server to be spoken; `localService` is how a browser says which are, and
   anything but exactly true is taken as not. Kyoko first; then the rest; last the novelty voices, which are made to be funny. */
const lnVox=()=>typeof SpeechSynthesisUtterance==="function"&&window.speechSynthesis||null;
const LNTOYS=/^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Junior|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/i;
const lnTag=v=>String(v.lang||"").replace(/_/g,"-");
const lnRank=v=>{const n=String(v.name||"");return (/^Kyoko\b/i.test(n)?0:LNTOYS.test(n)?20:10)-(/premium|enhanced|プレミアム|拡張/i.test(n+" "+v.voiceURI)?1:0);};
function lnVoice(learn){const S=lnVox();let all=[];try{all=S?Array.from(S.getVoices()||[]):[];}catch(e){}
  return all.filter(v=>v&&v.localService===true&&lnTag(v).toLowerCase().split("-")[0]===learn).sort((a,b)=>lnRank(a)-lnRank(b))[0]||null;}
/* NO SOUND (mq-v409). A browser whose speech is stuck cannot be freed by a page, so the page says what the player can do. In ms from
   the press: said at LNWAIT, given up at LNGONE; and LNLEAST is the least a letter of a line can take to be spoken, at either pace:
   the slower one only takes longer, so what is under it was not said */
const LNRATE=Object.freeze({listen:1,slow:0.7}),LNWAIT=3000,LNGONE=10000,LNLEAST=40;
const lnTell=(e,txt)=>{e.textContent=txt;e.style.marginTop=txt?"8px":"0";};
/* the voice is stopped, and the button it was started from is let go */
function lnStop(){const n=LN.now,S=lnVox();LN.turn++;LN.now=null;if(n)n.btn.removeAttribute("aria-busy");if(S)try{S.cancel();}catch(e){}}
/* One press. `moved`, where there is one, is told true when the voice begins and false when no sound came. One such sentence at a time:
   a press takes away the last one, under whatever line it stood */
function lnSpeak(l,rate,btn,tell,moved){lnStop();if(LN.told)lnTell(LN.told,"");LN.told=null;lnTell(tell,"");
  const v=lnVoice(l.learn),S=lnVox(),turn=LN.turn,mine=()=>turn===LN.turn,pressed=performance.now();let began=null,ended=false;
  const quiet=()=>{btn.removeAttribute("aria-busy");LN.told=tell;lnTell(tell,lnS().quiet);if(moved)moved(false);};
  const failed=()=>{if(mine()){lnStop();quiet();}},heard=()=>{lnTell(tell,"");if(moved)moved(true);};
  if(!v||!S){failed();return;}   /* the voice went from the device and nobody said so */
  const u=new SpeechSynthesisUtterance(l.say||l.parts.map(p=>p[0]).join(l.learn==="ja"?"":" "));u.voice=v;u.lang=lnTag(v);u.rate=rate;
  u.onstart=()=>{if(mine()){began=performance.now();btn.setAttribute("aria-busy","true");heard();}};
  /* a line cut short says so late, when another may be speaking: only the line spoken now is ended by its end. One that ended too soon is
     said and not stopped, for the end may have been that of the line before it; it stays the line spoken now, so that what puts
     the voice away still does. A browser that tells of no start is counted from the press */
  u.onend=()=>{if(!mine())return;ended=true;if(performance.now()-(began===null?pressed:began)<LNLEAST*[...u.text].length){quiet();return;}
    LN.now=null;btn.removeAttribute("aria-busy");heard();};
  u.onerror=failed;
  LN.now={btn,u};btn.setAttribute("aria-busy","true");   /* the words are held here while they are spoken: a browser may drop ones nobody holds */
  try{S.speak(u);}catch(e){failed();}
  /* nothing yet: said, and not stopped, for a voice may still be loading, and the sentence goes when it starts; then given up, so that
     it cannot start long after he has moved on */
  setTimeout(()=>{if(began===null&&!ended&&mine())quiet();},LNWAIT);setTimeout(()=>{if(began===null&&LN.now&&mine())lnStop();},LNGONE);}

/* ---- WHILE LEARNING IS ON ---- (engine/learn.js; a game with no table of lessons is never learning) */
const lnLearning=()=>typeof LR!=="undefined"&&LR.on===true;
/* THE BUTTON THAT TAKES A LINE APART (mq-v411). For the box of a line that has `pieces`, and null for one that has none or where engine/pieces.js is
   not there. The card puts it among its buttons, apart from those that go with the voice, for it is there on a device with none. It is seen only
   while learning is on, and comes and goes in place (lnLearn). LN.opens has every one on the page, each with who says the line to whom, in the player's
   words; one no longer on the page is forgotten, as a card is */
function lnOpener(l,who,css){if(!l.pieces||typeof piecesOpen!=="function")return null;lnOpens();const t=PCSAY[lnTongue()].open,b=lnEl("button",Object.assign({},css,{background:"transparent",color:"inherit",display:lnLearning()?"":"none"}),t);
  b.type="button";b.className="dbtn";b.dataset.pieces=l.id;b.setAttribute("aria-label",t+": "+l.mean[lnTongue()]);b.addEventListener("click",()=>piecesOpen(l,b));LN.opens.set(b,who||"");return b;}
const lnOpens=()=>LN.opens.forEach((who,b)=>{if(!b.isConnected)LN.opens.delete(b);});
/* Learning was turned on or off (learnSet, engine/learn.js, which has put a page of pieces away before this). Turned off, the voice stops, whatever page it speaks from.
   A scene's open step is written again where it stands, for the line he chose is on it only while learning is on (moChosen, engine/moments.js), and a voice it was speaking with goes too */
function lnLearn(on){const N=typeof MO!=="undefined"&&MO.now,scene=N&&N.box.isConnected&&!$("reader").hidden;if(!on||scene)lnStop();
  lnOpens();LN.opens.forEach((who,b)=>{b.style.display=on?"":"none";});if(scene)moDraw(false,"as they are");}

/* ---- ONE LINE, on any page the reader opens ---- */
const lnEl=(tag,css,txt)=>{const e=document.createElement(tag);Object.assign(e.style,css||{});if(txt!==undefined)e.textContent=txt;return e;};
const LNFACE={ja:'"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Noto Sans CJK JP",IPAGothic,sans-serif',es:"'IBM Plex Sans',sans-serif",en:"'IBM Plex Sans',sans-serif"};
/* A card is put on a page and asked again whenever the voices change, for the browser may hand over its list late. Only its
   buttons and the one sentence come and go; the words stay as they are, and where the voice is as it was nothing is touched.
   Whether the page has said the sentence is asked of that page alone: a line open in pieces (engine/pieces.js) stands over a page that
   is hidden and may be written again meanwhile, and what one of the two says is not read on the other. */
function lnPut(card){LN.cards.forEach(c=>{if(!c.box.isConnected)LN.cards.delete(c);});
  const page=c=>c.box.closest("[data-taken]"),told=[...LN.cards].some(c=>c.learn===card.learn&&page(c)===page(card));LN.cards.add(card);card.voice=!!lnVoice(card.learn);card.show(card.voice,!card.voice&&!told);}
function lnAgain(){const told=new Set();LN.cards.forEach(c=>{if(!c.box.isConnected){LN.cards.delete(c);return;}
    const v=!!lnVoice(c.learn);if(v!==c.voice){c.voice=v;c.show(v,!v&&!told.has(c.learn));}told.add(c.learn);});
  if(LN.now&&!LN.now.btn.isConnected)lnStop();}
/* the one sentence a page says where the device has no voice for a language: the first thing on it in that language carries it */
const lnNote=learn=>{const p=lnEl("p",{},lnS().none(lnS().tongue[learn]));p.className="dnote";return p;};
/* the pieces of a line in a row that wraps, each sound under its own writing */
function lnPieces(l,flex,gap,big,bigH,small,smallH){const said=lnEl("div",{flex,maxWidth:"100%",display:"flex",flexWrap:"wrap",alignItems:"flex-start",gap});
  l.parts.forEach(p=>{const c=lnEl("div",{maxWidth:"100%"}),w=lnEl("div",{fontSize:big,lineHeight:bigH,fontWeight:"600",overflowWrap:"break-word",fontFamily:LNFACE[l.learn]},p[0]);
    c.dataset.piece="";w.lang=l.learn;c.append(w,lnEl("div",{fontSize:small,lineHeight:smallH,overflowWrap:"anywhere"},p[1]));said.append(c);});
  return said;}
function lnCard(box,l,first){const S=lnS(),me=lnTongue();box.dataset.line=l.id;Object.assign(box.style,{borderTop:first?"none":"1px solid rgba(127,127,127,.35)",padding:"14px 0"});
  /* Side by side, and neither narrower than its longest word: where the two longest words cannot share the row, and only there, the
     meaning goes below. Japanese breaks between letters, so its meaning stands beside it. A word too wide even for a row of its
     own breaks rather than run over anything. */
  const row=lnEl("div",{display:"flex",flexWrap:"wrap",gap:"10px 14px",alignItems:"flex-start"});
  const said=lnPieces(l,"2.15 1 0px","8px 12px","22px","1.35","13px","1.4");
  const side=lnEl("div",{flex:"1 1 0px",maxWidth:"100%",boxSizing:"border-box",overflowWrap:"break-word",borderLeft:"3px solid #C2A15A",paddingLeft:"10px",fontFamily:"'IBM Plex Sans',sans-serif"}),mean=lnEl("div",{fontSize:"15px",lineHeight:"1.4"},l.mean[me]);
  const tone=lnEl("div",{fontSize:"12.5px",lineHeight:"1.4",opacity:".8",marginTop:"4px"},S.tone[l.tone]+(l.area?", "+S.area+l.area[me]:""));
  mean.dataset.mean="";tone.dataset.tone="";side.append(mean,tone);row.append(said,side);
  const keys=lnEl("div",{display:"none",alignItems:"center",gap:"8px",marginTop:"10px"}),tell=lnEl("div",{fontSize:"13px",lineHeight:"1.4",fontFamily:"'IBM Plex Sans',sans-serif"});tell.setAttribute("role","status");
  const key=(txt,rate,css)=>{const b=lnEl("button",Object.assign({width:"auto",margin:"0",minHeight:"44px"},css),txt);b.type="button";b.className="dbtn";
    b.setAttribute("aria-label",txt+": "+l.mean[me]);b.addEventListener("click",()=>lnSpeak(l,rate,b,tell));return b;};
  let note=null;box.append(row,keys,tell);
  lnPut({box,learn:l.learn,show:(voice,alone)=>{keys.style.display=voice?"flex":"none";
    keys.replaceChildren(...(voice?[key(S.listen,LNRATE.listen,{padding:"9px 18px",fontSize:"14.5px"}),key(S.slow,LNRATE.slow,{padding:"9px 12px",fontSize:"12.5px",background:"transparent",color:"inherit"})]:[]));
    lnTell(tell,"");if(note)note.remove();note=alone?lnNote(l.learn):null;if(note)box.append(note);}});
  /* it shares the row of Listen and Slower, and has it to itself where the device has no voice */
  const open=lnOpener(l,"",{width:"auto",margin:"10px 0 0",minHeight:"44px",padding:"9px 12px",fontSize:"12.5px"});if(open){const foot=lnEl("div",{display:"flex",flexWrap:"wrap",gap:"0 8px"});keys.replaceWith(foot);foot.append(keys,open);}}
/* one button for both paces: it says `l`, turns into Slower for the next tap, then back. It turns when the voice begins, and a tap that brought no sound
   leaves it at Listen, whichever it was, for that is what the sentence tells him to press */
function lnHear(l,mean,tell,css){const S=lnS(),b=lnEl("button",Object.assign({},css,{background:"transparent",color:"inherit"}));let slow=false;const read=()=>{const t=slow?S.slow:S.listen;b.textContent=t;b.setAttribute("aria-label",t+": "+mean);};
  b.type="button";b.className="dbtn";read();b.addEventListener("click",()=>{const was=slow;lnSpeak(l,was?LNRATE.slow:LNRATE.listen,b,tell,ok=>{slow=ok&&!was;read();});});return b;}
/* the look of a card's small buttons, at the end of its row */
const LNKEY=Object.freeze({width:"auto",margin:"0",minHeight:"44px",fontSize:"13.5px",lineHeight:"1.25"}),LNASIDE=Object.freeze(Object.assign({},LNKEY,{flex:"0 0 84px",width:"84px",padding:"4px 6px",fontSize:"13px"}));
/* ---- THE SMALL CARD (mq-v396) ---- a line somebody says in the middle of something, where three have to stand in view at once.
   `o.who` says who says it to whom, in the player's words; `o.whole`, that this is the line on its own page of pieces, with no button that leads there; `o.act` and `o.run`, one action the card carries, which stays whatever
   the voices do; `o.more`, words after the meaning; `o.word`, a word on its own, which has a tone only where it is not polite.
   Listen is one button (lnHear). The box is put on the page BEFORE this is called, as a page's boxes are: a card whose box is not on it is forgotten when the next one comes (lnPut) */
function lnSmall(box,l,o){o=o||{};const S=lnS(),me=lnTongue();box.dataset.line=l.id;
  const tone=lnEl("div",{fontSize:"12.5px",lineHeight:"1.3",opacity:".8",marginBottom:"2px",fontFamily:"'IBM Plex Sans',sans-serif"},(o.who?o.who+" \u00b7 ":"")+S.tone[l.tone]+(l.area?", "+S.area+l.area[me]:""));tone.dataset.tone="";
  const row=lnEl("div",{display:"flex",flexWrap:"wrap",gap:"4px 10px",alignItems:"flex-start"}),said=lnPieces(l,"2.5 1 0px","3px 9px","16px","1.3","12.5px","1.3");
  const side=lnEl("div",{flex:"1 1 0px",maxWidth:"100%",boxSizing:"border-box",overflowWrap:"break-word",borderLeft:"3px solid #C2A15A",paddingLeft:"8px",fontSize:"14px",lineHeight:"1.3",fontFamily:"'IBM Plex Sans',sans-serif"}),mean=lnEl("div",{},l.mean[me]+(o.more?": "+o.more:""));
  mean.dataset.mean="";side.append(mean);row.append(said,side);const tell=lnEl("div",{fontSize:"13px",lineHeight:"1.4",fontFamily:"'IBM Plex Sans',sans-serif"});tell.setAttribute("role","status");
  /* with an action the buttons have a row of their own; with none, Listen stands at the end of the line's, and the button to its pieces under it, in a pile that takes no
     room while it is empty */
  const keys=o.act?lnEl("div",{display:"flex",gap:"8px",alignItems:"stretch",marginTop:"6px"}):row,pile=!o.act&&!o.whole&&!!l.pieces,css=pile?Object.assign({},LNASIDE,{flex:"none",margin:"0 0 0 10px"}):LNASIDE;
  if(o.act){const b=lnEl("button",Object.assign({},LNKEY,{flex:"1 1 auto",padding:"5px 12px",textAlign:"left"}),o.act);b.type="button";b.className="dbtn";b.dataset.act="";b.addEventListener("click",()=>o.run());keys.append(b);}
  const open=o.whole?null:lnOpener(l,o.who,css),at=pile?lnEl("div",{display:"flex",flexDirection:"column",gap:"6px",marginLeft:"-10px"}):keys;if(pile)keys.append(at);if(open)at.append(open);let hear=null,note=null;
  if(!o.word||l.tone!=="polite")box.append(tone);box.append(row);if(o.act)box.append(keys);box.append(tell);
  lnPut({box,learn:l.learn,show:(voice,alone)=>{lnTell(tell,"");if(hear)hear.remove();hear=voice?lnHear(l,l.mean[me],tell,css):null;if(hear)at[pile?"prepend":"append"](hear);
    if(note)note.remove();note=alone?lnNote(l.learn):null;if(note)box.append(note);}});}
/* a line or a page asked for by a name nobody wrote: said once, and the player reads a sentence and not a hole */
const lnLost=(what,id)=>{mqwarn("lines","id: a page asks for the "+what+" "+lnShow(id)+", which is not there",true);return {note:lnS().lost};};
function lineBlock(id){const l=typeof id==="string"&&LN.by[id];return l?{node:box=>lnCard(box,l)}:lnLost("line",id);}
/* ---- A PAGE OF LINES: its name, the sentence where there is no voice, then each line ---- */
function linesDoc(id){const s=typeof id==="string"&&LN.page[id];if(!s)return [lnLost("page",id)];
  return [{h:s.name[lnTongue()]},{node:box=>lnPut({box,learn:s.learn,show:(voice,alone)=>box.replaceChildren(...(alone?[lnNote(s.learn)]:[]))})}].concat(s.lines.map((i,k)=>({node:box=>lnCard(box,LN.by[i],k===0)})));}

/* ---- NOTHING SPEAKS ON BEHIND THE PLAYER ---- the page put down, another over it, or the game hidden: the voice stops */
(()=>{const S=lnVox(),R=$("reader"),B=$("docBody");
  const see=new MutationObserver(()=>{if(LN.now&&(!LN.now.btn.isConnected||LN.now.btn.closest("[hidden]")))lnStop();});
  if(R)see.observe(R,{attributes:true,attributeFilter:["hidden"]});if(B)see.observe(B,{childList:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&LN.now)lnStop();});window.addEventListener("pagehide",()=>{if(LN.now)lnStop();});
  if(S){if(typeof S.addEventListener==="function")S.addEventListener("voiceschanged",lnAgain);else S.onvoiceschanged=lnAgain;}
  lnVoice("");})();   /* asked once now, because some browsers only fetch the device's list when it is first asked for */
