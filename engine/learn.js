/* ═══════════ LEARNING, TURNED ON BY THE PLAYER (mq-v405) ═══════════
   A pack may declare LEARN: which of its pages are lessons, what each teaches, in which room and with whom, and in what order a
   school would take them. One small button stands at the top beside the map. Off, which is how everybody starts, it says Learn, and
   no lesson shows anywhere: nobody offers one, no page lists one and none opens. On, it says Learning, and pressing it opens a card
   with two ways: the school's page, step by step, and the places' page, in any order. Turning it off loses nothing.

   This file is written by engine/boot.js last, and ONLY when a pack declares LEARN. A pack that declares none loads exactly what it
   loaded before, has no button, and nothing in engine/engine.js answers it any differently (grep "ONE GATE FOR EVERY LESSON").

     const LEARN={v:1,
       areas:{living:{en:"Everyday living",es:"Vida diaria"}},
       places:{en:"Practise in the village",es:"Practicar en la aldea"},
       school:{order:["first-bread"]},
       list:[{id:"first-bread",area:"living",at:{world:"bakery",who:"ana"},minutes:4,
         name:{en:"The first loaf",es:"El primer pan"},place:{en:"The bakery",es:"La panadería"},teaches:{en:"ask for bread, please",es:"pedir pan, por favor"},
         marks:[{world:"street",x:10,y:1}],first:[]}]};
     DOCS["first-bread"]={title:{…},beside:true,build:()=>…};

     areas    1 to 8, by name; one with no lesson is named nowhere       places   what the second way is called; the engine's words without it
     school   order: the school's steps, each lesson once, and not every lesson has to be one       at: who keeps the school's page
     id       the lesson, and the page of DOCS it opens; `opens` only where that page has another name; `pages`, the lesson's other pages
     at       the room it happens in, and who stands there              minutes  about how long, 1 to 60
     teaches  what one does there                                        first    the lessons that help before it: it is told, and nothing is locked
     marks    where the lesson will be marked on the ground, before its door, in whatever room or street that is
   `marks` and `school.at` are read and held to the rules here, and nothing shows them yet: each comes with the step that draws it.
   A section of any page, and a line somebody says, may say `learn:"<lesson id>"`: it goes with the lesson, and is left out while learning is off.
   WHICH person and WHICH door is only ever in the world's table, and none is named here, so a world of its own lists its own.

   CLOSED BY DEFAULT. The table is read once, copied into plain frozen data and held to the rules below; a bad lesson is refused alone, with
   one warning (CRIT learn: …), and its pages stay shut, on or off. A table that cannot be read at all shuts every page it still names,
   and there is no button. The rules, by name:
     kind     not a plain object, list, word or whole number (a function, a getter, a class's object), or another format than v:1
     key      a key the lists below do not have: there is none that locks a lesson        id      not a short plain name, or used twice
     page     a page that is not there, named twice, or another lesson's                  area    not one of the table's areas
     at       a room this game does not lay, or somebody who is not in it                 minutes not a whole number, 1 to 60
     text     words missing in a language, too long, or holding a letter that is not writing (< > and the unseen ones)
     square   a mark that is not open floor, or is a doorway                              first   nobody's lesson, itself, or a way that goes round
     order    a step that is nobody's lesson, or taken twice                              count   too many or too few
   THE CHOICE is kept on the device by itself as one letter, "1", never in the save, a pass, a report or a copied page. Anything else kept
   there is off, and is neither shown nor logged. Words go on the page as text, never as markup. Nothing is asked of anywhere. Held by test/lib/learn.js. */
/* ---- learn-rules:begin ---- (from here to learn-rules:end nothing is read but what the functions are handed. They are this file's own
   and not the lines' (engine/lines.js), which a pack that teaches with no lines never loads) */
const LRRULES=Object.freeze(["kind","key","id","page","area","at","minutes","text","square","first","order","count"]);
const LRKEYS=Object.freeze({all:["v","areas","places","school","list"],school:["order","at"],at:["world","who"],mark:["world","x","y"],words:["en","es"],
  lesson:["id","opens","pages","area","at","minutes","name","place","teaches","marks","first"]});
const LRMAX=Object.freeze({list:60,areas:8,pages:12,marks:3,first:4,id:40,name:40,place:40,teaches:90,area:40,word:28,minutes:60,things:120,deep:4,named:600});
const LRSAID=20;   /* the refusals said: the device's log holds 30 warnings of every kind, and these are not to push the rest out */
/* a refusal is known by being the very thing lrNo threw last, so whatever else was thrown is never read */
let lrWhy={};const lrNo=(rule,msg)=>{throw lrWhy={rule,msg};};
const lrShow=v=>typeof v==="string"?JSON.stringify(v.length>24?v.slice(0,24)+"…":v):Array.isArray(v)?"a list":v===null?"null":typeof v==="object"?"an object":typeof v==="function"?"a function":String(v);
const lrHas=(o,k)=>!!o&&typeof k==="string"&&Object.prototype.hasOwnProperty.call(o,k);
const lrIdOK=v=>typeof v==="string"&&v.length<=LRMAX.id&&/^[a-z0-9][a-z0-9-]*$/.test(v)&&!(v in Object.prototype)&&v!=="prototype";
/* what a key was written as, without reading a getter: undefined where nothing is written */
function lrRead(o,k,at){const d=Object.getOwnPropertyDescriptor(o,k);if(!d)return undefined;
  if(!("value" in d))lrNo("kind",at+"."+String(k)+" is worked out when read, not written down");return d.value;}
/* a plain copy, frozen all the way down: words, whole numbers, lists and plain objects of them, and nothing else */
function lrCopy(v,at,left,deep){
  if(--left.n<0||deep>LRMAX.deep||(Array.isArray(v)&&lrRead(v,"length",at)>left.n))lrNo("kind",at+" is too deep or too long");
  if(typeof v==="string"||Number.isInteger(v))return v;
  if(!v||typeof v!=="object")lrNo("kind",at+" is "+lrShow(v)+", not plain words");
  const list=Array.isArray(v),proto=Object.getPrototypeOf(v);
  if(!list&&proto!==Object.prototype&&proto!==null)lrNo("kind",at+" is not a plain object");
  const o=list?[]:Object.create(null);
  Reflect.ownKeys(v).forEach(k=>{if(list&&k==="length")return;
    if(typeof k!=="string"||k==="__proto__"||k==="constructor"||k==="prototype"||(list&&String(k>>>0)!==k)||!Object.prototype.propertyIsEnumerable.call(v,k))lrNo("kind",at+" says "+String(k).slice(0,24)+", which no plain data does");
    o[k]=lrCopy(lrRead(v,k,at),at+"."+k.slice(0,24),left,deep+1);});
  if(list&&(v.length!==o.length||Object.keys(o).length!==o.length))lrNo("kind",at+" is a list with a gap");
  return Object.freeze(o);}
const lrIs=(v,at)=>{if(!v||typeof v!=="object"||Array.isArray(v))lrNo("kind",at+" is "+lrShow(v)+", not an object");return v;};
const lrIsList=(v,at)=>{if(!Array.isArray(v))lrNo("kind",at+" is "+lrShow(v)+", not a list");return v;};
const lrOnly=(o,keys,at)=>Object.keys(o).forEach(k=>{if(keys.indexOf(k)<0)lrNo("key",at+" says "+lrShow(k)+", which is not one of its keys");});
/* the letters that are not writing: the two that open markup, the control ones, and those nobody sees */
const LRUNSEEN=/[<>\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u2800\ufffc\ufffd]/u;
function lrWords(o,most,at){lrIs(o,at);lrOnly(o,LRKEYS.words,at);
  LRKEYS.words.forEach(l=>{const t=o[l],a=at+" in "+l;if(typeof t!=="string"||!t.trim())lrNo("text",a+" has no words");
    if(t.length>most)lrNo("text",a+" is "+t.length+" letters, and "+most+" is the most");
    if(LRUNSEEN.test(t))lrNo("text",a+" holds a letter that is not writing (< > or one nobody sees)");
    if(t.split(" ").some(w=>w.length>LRMAX.word))lrNo("text",a+" has a word of more than "+LRMAX.word+" letters, too long for a phone");});}
/* `land` is what the rules may ask about the game: page(id), whether DOCS has that page; worlds, id to W and H; stands(world,who);
   open(world,x,y), floor a person could stand on that is no doorway */
function lrAtOK(a,at,land){lrIs(a,at);lrOnly(a,LRKEYS.at,at);if(!lrHas(land.worlds,a.world))lrNo("at",at+" is in the room "+lrShow(a.world)+", which this game does not lay");
  if(typeof a.who!=="string"||!land.stands(a.world,a.who))lrNo("at",at+" is with "+lrShow(a.who)+", who is not in that room");}
const lrPages=l=>[l.opens===undefined?l.id:l.opens].concat(l.pages||[]);
function lrLessonOK(l,at,land,areas){lrIs(l,at);lrOnly(l,LRKEYS.lesson,at);
  if(!lrIdOK(l.id))lrNo("id",at+" has the id "+lrShow(l.id)+", not a short plain name");
  if(l.pages!==undefined&&lrIsList(l.pages,at+"'s pages").length>LRMAX.pages)lrNo("count",at+" has "+l.pages.length+" more pages, and "+LRMAX.pages+" is the most");
  lrPages(l).forEach((p,i,A)=>{if(typeof p!=="string"||!land.page(p))lrNo("page",at+" opens the page "+lrShow(p)+", which is not there");if(A.indexOf(p)!==i)lrNo("page",at+" names the page "+lrShow(p)+" twice");});
  if(!lrHas(areas,l.area))lrNo("area",at+" is in the area "+lrShow(l.area)+", which is not one of the table's");
  lrAtOK(l.at,at+"'s at",land);
  if(!Number.isInteger(l.minutes)||l.minutes<1||l.minutes>LRMAX.minutes)lrNo("minutes",at+" takes "+lrShow(l.minutes)+" minutes, and it is a whole number, 1 to "+LRMAX.minutes);
  ["name","place","teaches"].forEach(k=>lrWords(l[k],LRMAX[k],at+"'s "+k));
  if(l.marks!==undefined){if(lrIsList(l.marks,at+"'s marks").length>LRMAX.marks)lrNo("count",at+" has "+l.marks.length+" marks, and "+LRMAX.marks+" is the most");
    const had=new Set();l.marks.forEach((m,i)=>{const a=at+" mark "+(i+1);lrIs(m,a);lrOnly(m,LRKEYS.mark,a);const w=lrHas(land.worlds,m.world)?land.worlds[m.world]:null,sq="("+lrShow(m.x)+","+lrShow(m.y)+")";
      if(!w)lrNo("square",a+" is in "+lrShow(m.world)+", which this game does not lay");
      if(!Number.isInteger(m.x)||!Number.isInteger(m.y)||m.x<0||m.y<0||m.x>=w.W||m.y>=w.H||!land.open(m.world,m.x,m.y))lrNo("square",a+" is at "+sq+", which is not open floor");
      const k=m.world+" "+sq;if(had.has(k))lrNo("square",a+" is at "+sq+" a second time");had.add(k);});}
  if(l.first!==undefined&&lrIsList(l.first,at+"'s first").length>LRMAX.first)lrNo("count",at+" names "+l.first.length+" lessons first, and "+LRMAX.first+" is the most");}
/* the pages a lesson names, as far as they can be read without running anything: what is refused is still shut. Its id and `opens`, both,
   and `pages` even where it is one word and no list: which of them was the slip nobody can say, so every one stays shut */
function lrNamed(v){const out=[],word=(o,k)=>{try{const d=Object.getOwnPropertyDescriptor(o,k);return d&&typeof d.value==="string"?d.value:undefined;}catch(e){return undefined;}};
  if(!v||typeof v!=="object")return out;out.push(word(v,"id"),word(v,"opens"),word(v,"pages"));
  try{const d=Object.getOwnPropertyDescriptor(v,"pages"),P=d&&d.value;if(Array.isArray(P))for(let i=0;i<Math.min(P.length,LRMAX.named);i++)out.push(word(P,i));}catch(e){}
  return out.filter(p=>p!==undefined);}
/* THE WHOLE TABLE: what is sound, frozen; the pages of what is not; and what was refused, each said once */
function lrFaults(D,land){const said=[],by=new Map(),gone=new Set(),whose=new Map(),shut=new Set(),areas=Object.create(null);
  const ask=(f,at)=>{try{return f();}catch(e){said.push(e===lrWhy?e:{rule:"kind",msg:at+" could not be read"});return null;}};
  const copy=(o,k,at)=>lrCopy(lrRead(o,k,at),at,{n:LRMAX.things},0);
  const out=()=>{const list=[...by.values()];list.forEach(l=>lrPages(l).forEach(p=>shut.delete(p)));if(said.length>LRSAID)said.push({rule:"count",msg:"and "+(said.splice(LRSAID).length)+" more, not said one by one"});
    return {list,areas,places,order,at,shut:[...shut],said};};
  let places=null,order=[],at=null,raw=null;
  try{const d=Object.getOwnPropertyDescriptor(D,"list");raw=d&&Array.isArray(d.value)?d.value:null;}catch(e){}
  const each=(from,to)=>{for(let i=from;i<to;i++){try{const d=Object.getOwnPropertyDescriptor(raw,i);lrNamed(d&&d.value).forEach(p=>shut.add(p));}catch(e){}}};
  const top=ask(()=>{lrIs(D,"LEARN");const v=lrRead(D,"v","LEARN");if(v!==1)lrNo("kind","LEARN has v "+lrShow(v)+", and the format is 1");lrIsList(lrRead(D,"list","LEARN"),"LEARN.list");return lrIs(lrRead(D,"areas","LEARN"),"LEARN.areas");},"LEARN");
  const n=raw?ask(()=>lrRead(raw,"length","LEARN.list"),"LEARN.list")||0:0;
  if(!top){each(0,Math.min(n,LRMAX.named));return out();}
  ask(()=>lrOnly(D,LRKEYS.all,"LEARN"),"LEARN");
  /* its areas, each alone */
  const names=ask(()=>Object.keys(top),"LEARN.areas")||[];if(names.length>LRMAX.areas)ask(()=>lrNo("count","there are "+names.length+" areas, and only the first "+LRMAX.areas+" are read"));
  names.slice(0,LRMAX.areas).forEach(k=>ask(()=>{const a="area "+lrShow(k);if(!lrIdOK(k))lrNo("id",a+" is not a short plain name");const o=copy(top,k,a);lrWords(o,LRMAX.area,a);areas[k]=o;},"an area"));
  places=ask(()=>{if(lrRead(D,"places","LEARN")===undefined)return null;const o=copy(D,"places","LEARN.places");lrWords(o,LRMAX.name,"LEARN.places");return o;},"LEARN.places");
  /* its lessons, each alone */
  let blind=false;   /* a refused lesson nobody can read the name of: whoever names a lesson that is not there may mean it, and is not refused too */
  if(n>LRMAX.list){ask(()=>lrNo("count","there are "+n+" lessons, and only the first "+LRMAX.list+" are read"));each(LRMAX.list,Math.min(n,LRMAX.named));}
  for(let i=0;i<Math.min(n,LRMAX.list);i++){let a="lesson "+(i+1),id;
    try{const w=lrRead(raw,i,a),d=w&&typeof w==="object"?Object.getOwnPropertyDescriptor(w,"id"):null;if(d&&typeof d.value==="string"){id=d.value;a="lesson "+(id.length>24?id.slice(0,24)+"…":id);}}catch(e){}
    const l=ask(()=>{const o=copy(raw,i,a);lrLessonOK(o,a,land,areas);if(by.has(o.id))lrNo("id","two lessons are named "+o.id+", and only the first is read");
      lrPages(o).forEach(p=>{if(whose.has(p))lrNo("page",a+" names the page "+lrShow(p)+", which is the lesson "+whose.get(p)+"'s");});return o;},a);
    if(l){by.set(l.id,l);lrPages(l).forEach(p=>whose.set(p,l.id));}else{each(i,i+1);if(id===undefined)blind=true;else if(!by.has(id))gone.add(id);}}
  /* what helps first: somebody's lesson, and never round to itself. One refused already is let go of, for it was said */
  const wrote=new Set([...by.keys(),...gone]),drop=id=>{lrNamed(by.get(id)).forEach(p=>shut.add(p));by.delete(id);gone.add(id);},firsts=id=>(by.get(id)||{}).first||[];
  [...by.keys()].forEach(id=>{const a="lesson "+id;if(ask(()=>{const F=firsts(id);F.forEach((f,i)=>{if(typeof f!=="string"||(!wrote.has(f)&&!blind))lrNo("first",a+" names "+lrShow(f)+" first, which is nobody's lesson");
      if(f===id)lrNo("first",a+" names itself first");if(F.indexOf(f)!==i)lrNo("first",a+" names "+lrShow(f)+" first twice");});return true;},a)===null)drop(id);});
  const round=id=>{const seen=new Set(),Q=[...firsts(id)];while(Q.length){const f=Q.pop();if(f===id)return true;if(!seen.has(f)){seen.add(f);Q.push(...firsts(f));}}return false;};
  [...by.keys()].filter(round).forEach(id=>{ask(()=>lrNo("first","lesson "+id+" goes round: what helps before it asks for it first"));drop(id);});
  by.forEach((l,id)=>{const F=firsts(id),keep=F.filter(f=>by.has(f));if(keep.length!==F.length)by.set(id,Object.freeze(Object.assign(Object.create(null),l,{first:Object.freeze(keep)})));});
  /* the school */
  const S=ask(()=>{if(lrRead(D,"school","LEARN")===undefined)return null;const o=copy(D,"school","LEARN.school");lrIs(o,"LEARN.school");lrOnly(o,LRKEYS.school,"LEARN.school");lrIsList(o.order,"LEARN.school.order");return o;},"LEARN.school");
  if(S){const had=new Set();S.order.forEach(id=>ask(()=>{if(typeof id!=="string"||(!wrote.has(id)&&!blind))lrNo("order","the school takes "+lrShow(id)+", which is nobody's lesson");
      if(had.has(id))lrNo("order","the school takes "+lrShow(id)+" twice");had.add(id);if(by.has(id))order.push(id);}));
    if(S.at!==undefined&&ask(()=>{lrAtOK(S.at,"the school's at",land);return true;}))at=S.at;}
  return out();}
/* ---- learn-rules:end ---- */

/* what the rules ask of the game */
const LRLAND={worlds:WORLDS,page:id=>lrHas(DC(),id)&&!!DC()[id]&&typeof DC()[id].build==="function",stands:(id,who)=>WORLDS[id].npcs.some(n=>n.npc===who),
  open:(id,x,y)=>{const w=WORLDS[id],g=w&&w.grid[y]&&w.grid[y][x];return !!g&&!shutToPeople(g)&&g!=="N"&&!portalAt(id,x,y);}};
/* `own`, each sound lesson's pages, to the lesson; `shut`, the pages of what was refused; `on`, the player's choice; `trails` and `pages`,
   where somebody was when learning was turned off, until the page is reloaded; `left`, where he was on the page he closed last; `parted`, the pages with a part that goes with a lesson */
const LR=(()=>{const r=lrFaults(LEARN,LRLAND),by=Object.create(null),own=new Map();r.list.forEach(l=>{by[l.id]=l;lrPages(l).forEach(p=>own.set(p,l));});
  r.said.forEach(s=>mqwarn("learn",s.rule+": "+s.msg,true));let on=false;try{on=r.list.length>0&&localStorage.getItem(SK("learn"))==="1";}catch(e){}
  return {list:r.list,areas:r.areas,places:r.places,order:r.order,said:r.said,by,own,shut:new Set(r.shut),on,trails:new Map(),pages:new Map(),left:{},lent:false,parted:new WeakSet(),box:null};})();
/* ---- THE GATE, as engine.js asks it (grep "ONE GATE FOR EVERY LESSON") ---- a page is named by its id, or handed over whole. A number is
   read as the word DOCS keeps it under, and the same page kept under a second name is still the lesson's */
const lrPageOf=id=>{if(id==null)return null;if(typeof id!=="object"){id=String(id);if(LR.own.has(id)||LR.shut.has(id))return id;}
  const d=docDef(id);if(!d)return null;for(const S of [LR.own.keys(),LR.shut])for(const k of S)if(lrHas(DC(),k)&&DC()[k]===d)return k;return null;};
function learnShut(id){const p=lrPageOf(id);return p!==null&&!(LR.on&&LR.own.has(p));}
/* a section, or a line somebody says, that goes with a lesson: with learning off it is left out, and with a lesson that is not there, always */
const LRLOST=new Set();
function learnHides(id){if(typeof id==="string"&&LR.by[id])return !LR.on;const n=lrShow(id);
  if(!LRLOST.has(n)&&LRLOST.size<LRSAID){LRLOST.add(n);if(!LR.shut.has(id))mqwarn("learn","id: a page's part goes with the lesson "+n+", which is not there",true);}return true;}
/* and a page with such a section, or with a row that leads to a lesson, is known: it is written again when learning is turned on or off beside it */
function learnParts(d,S){const R=learnRows(S);if(Array.isArray(S)&&S.some(s=>!!s&&typeof s==="object"&&(s.learn!==undefined||Array.isArray(s.docs)&&s.docs.some(k=>lrPageOf(k)!==null))))LR.parted.add(d);return R;}

/* ---- WHERE HE WAS ---- a scene (engine/moments.js) opens again at the step it was left at, once, and a lesson of several pages at the
   page. Nothing of it is kept on the device. An ordinary Close and the next time starts from the beginning, as ever. But on a phone the
   page lies over the button, so Close is the only way to it, and the card says that nothing is lost: so where he was on the page he closed
   last is held (`left`) until he puts down another, and if learning is turned off before that, it is kept as if the page were still there. The
   last step of a scene is a step like the others: his way back and the scene's start are on it */
function learnTrail(id){const t=LR.trails.get(id);LR.trails.delete(id);return t||null;}
function learnPage(id){const p=lrPageOf(id),l=p&&LR.own.get(p),k=l&&LR.pages.get(l.id);if(!k)return id;LR.pages.delete(l.id);return p===lrPages(l)[0]?k:id;}
const lrLesson=()=>{const p=lrPageOf(docCur);return p===null?null:LR.own.get(p)||null;};
function lrWhere(){const l=lrLesson(),p=lrPageOf(docCur),N=typeof MO!=="undefined"?MO.now:null,w={};
  if(N&&(l||LR.parted.has(docDef(docCur))))w.scene=[N.m.id,{trail:N.trail.slice(),took:N.took.slice()}];if(l&&p!==lrPages(l)[0])w.page=[l.id,p];return w;}
function lrKeep(w){if(w.scene)LR.trails.set(w.scene[0],w.scene[1]);if(w.page)LR.pages.set(w.page[0],w.page[1]);}
function lrLeave(){const open=!$("reader").hidden;lrKeep(open?lrWhere():LR.left);
  if(open&&(lrLesson()||docCur===LRSCHOOL||docCur===LRPLACES))$("docClose").click();LR.left={};}
/* heard before Close itself, while the page and its scene are still there; a press the scene lets pass by (moments.js) closes nothing */
$("reader").addEventListener("click",e=>{if(e.defaultPrevented||!e.target.closest("#docClose"))return;LR.left=LR.on?lrWhere():{};},true);
/* a page that stays, with a part that comes or goes: written again where it stands */
function lrAgain(){if($("reader").hidden||!docCur)return;if(kitNow){kitRepage();return;}if(!LR.parted.has(docDef(docCur)))return;lrKeep(lrWhere());   /* a scene on it goes on at its step */
  const b=$("docBody"),sc=$("paperScroll"),y=sc?sc.scrollTop:0;b.replaceChildren();docRender(b,docSections(docCur)||[]);if(sc)sc.scrollTop=y;}

/* ---- ON AND OFF ---- the one place it changes */
function learnSet(on){on=on===true&&LR.list.length>0;if(on===LR.on)return;
  if(!on){if(typeof piecesBack==="function")piecesBack();lrLeave();}LR.on=on;   /* a line open in pieces is put away first, so what is kept, closed or written again is the page it was opened from (engine/pieces.js) */

  if(on){mqStore(SK("learn"),"1");lrUnsay();}else try{localStorage.removeItem(SK("learn"));}catch(e){}
  lrAgain();
  if(typeof lnLearn==="function")lnLearn(on);   /* the lines to learn: the voice, and the button to a line's pieces (engine/lines.js; only a pack that declares them) */
  lrButton();
  setWorldTag();if(!$("world").hidden){checkTalk();checkRead();}}
/* "Learning is off" is shown and not written in the list of what was said last, where it would stay after learning is on again; and turned
   on while it is still up, or waiting its turn, it is taken down */
function lrUnsay(){const is=t=>t===LRSAY.en.bye||t===LRSAY.es.bye,el=$("toast");toastQ=toastQ.filter(q=>!is(q[0]));toastHeld=toastHeld.filter(q=>!is(q[0]));
  if(!el.classList.contains("on")||!is(el.textContent))return;clearTimeout(toastT);el.classList.remove("on");if(toastQ.length){const [m,d]=toastQ.shift();toastShow(m,d);}}
/* a new game: whoever starts it starts with learning off, and with nobody's place. Turned off first, for that keeps the place of a page still open */
function learnNew(){learnSet(false);LR.trails.clear();LR.pages.clear();LR.left={};}

/* ---- WHAT THE PLAYER READS, in his own language ---- */
const LRSAY=Object.freeze({
  en:{off:"Learn",on:"Learning",head:"Learning is on",lead:"Two ways, both always open. Pick either, any time.",school:"Go to school",schoolSub:"Step by step, from zero.",next:"First: ",min:"\u00a0min",
    places:"Practise at the places",any:"Any order.",stop:"Turn learning off",keep:"Nothing you have done is lost.",shut:"Close",bye:"Learning is off. Wander all you like; your place is kept.",
    schoolLead:"Step by step, from zero. Take them in order, or skip about: nothing is locked.",walk:"Walk to any of these, in any order.",helps:"May be hard at first. What helps: ",start:"Start",map:"Show on the map"},
  es:{off:"Aprender",on:"Aprendiendo",head:"Ya estás en modo aprender",lead:"Hay dos caminos, siempre abiertos. Elige el que quieras.",school:"Ir a la escuela",schoolSub:"Paso a paso, desde cero.",next:"Primero: ",min:"\u00a0min",
    places:"Practicar en los lugares",any:"En cualquier orden.",stop:"Apagar el modo aprender",keep:"No se pierde nada de lo que hiciste.",shut:"Cerrar",bye:"Modo aprender apagado. Pasea a gusto; tu lugar se guarda.",
    schoolLead:"Paso a paso, desde cero. Sigue el orden o salta: nada está cerrado.",walk:"Ve a cualquiera de estos lugares, en el orden que quieras.",helps:"Al principio puede costar un poco. Lo que ayuda: ",start:"Empezar",map:"Ver en el mapa"}});
const lrTongue=()=>lang==="es"?"es":"en",lrS=()=>LRSAY[lrTongue()],lrT=o=>o[lrTongue()];
const LRINK="#26376B",LRCREAM="#F6EFDC",LREDGE="#5B70BA",LRFACE="'IBM Plex Sans',sans-serif";
const lrEl=(tag,css,txt)=>{const e=document.createElement(tag);Object.assign(e.style,css||{});if(txt!==undefined)e.textContent=txt;return e;};
const lrKey=(css,run,txt)=>{const b=lrEl("button",Object.assign({fontFamily:LRFACE,cursor:"pointer",boxSizing:"border-box"},css),txt);b.type="button";b.addEventListener("click",run);return b;};
/* the open book, drawn here with the pen the other buttons at the top are drawn with */
function lrBook(size,ink){const N="http://www.w3.org/2000/svg",s=document.createElementNS(N,"svg"),p=document.createElementNS(N,"path");
  Object.entries({viewBox:"0 0 24 24",width:size,height:size,fill:"none",stroke:ink||"currentColor","stroke-width":2,"stroke-linejoin":"round","stroke-linecap":"round","aria-hidden":"true"}).forEach(([k,v])=>s.setAttribute(k,v));
  Object.assign(s.style,{display:"block",flex:"0 0 auto",pointerEvents:"none"});p.setAttribute("d","M12 6.5C10 4.8 7 4.2 3 4.4v13.2c4-.2 7 .4 9 2.1 2-1.7 5-2.3 9-2.1V4.4c-4-.2-7 .4-9 2.1zM12 6.5v13");s.append(p);return s;}
const lrSchool=()=>LR.order.map(id=>LR.by[id]);
const lrAreas=()=>Object.keys(LR.areas).filter(k=>LR.list.some(l=>l.area===k));   /* only those that have a lesson */
const lrPlacesName=()=>LR.places?lrT(LR.places):lrS().places;

/* ---- THE BUTTON ---- left of the others at the top of the view, wherever a shell stands them. The word stands between them and
   what the view says at its left, a little smaller where that is tight; where even that does not fit the open book stands alone, and a
   screen reader still hears the word */
const lrSeen=e=>{const r=e&&!e.hidden?e.getBoundingClientRect():null;return r&&r.width?r:null;};
function lrButton(){if(!LR.list.length)return;const S=lrS(),vp=$("vp");let b=$("learnBtn");
  if(!b){b=lrKey({position:"absolute",zIndex:"4",display:"flex",alignItems:"center",gap:"8px",height:"38px",border:"none",borderRadius:"10px",color:"#EDE9F5",fontSize:"14px",fontWeight:"600",lineHeight:"1",whiteSpace:"nowrap"},()=>{if(!LR.on)learnSet(true);lrCard();});
    b.id="learnBtn";b.setAttribute("aria-haspopup","dialog");b.append(lrBook(20),lrEl("span"));b.addEventListener("blur",()=>{LR.lent=false;});
    b.addEventListener("keydown",e=>{if(keyDir(e)){b.blur();return;}const t=LR.lent?lrNear(e.key):null;if(t){e.preventDefault();e.stopPropagation();b.blur();t.click();}});
    ($("mapbtn")||$("gear")).after(b);}
  const w=b.lastChild;w.textContent=LR.on?S.on:S.off;b.setAttribute("aria-label",w.textContent);b.title=w.textContent;b.dataset.on=LR.on?"1":"";
  Object.assign(b.style,{background:LR.on?LRINK:"rgba(20,16,30,.55)",boxShadow:LR.on?"inset 0 0 0 2px "+LRCREAM:"none",padding:"0 13px 0 10px",gap:"8px",fontSize:"14px"});w.style.display="";
  const V=vp.getBoundingClientRect(),T0=["mapbtn","fsbtn","gear"].map(i=>lrSeen($(i))).filter(Boolean),left=T0.length?Math.min(...T0.map(r=>r.left)):V.right-4,top=T0.length?Math.min(...T0.map(r=>r.top))-V.top:10;
  if(!V.width)return;   /* the view is not on the screen: measured when it comes (the observer below) */
  b.style.right=Math.round(V.right-left+6)+"px";b.style.top=Math.round(top)+"px";
  const st=$("status"),s=st&&st.textContent.trim()?lrSeen(st):null;over=()=>b.getBoundingClientRect().left<(s?s.right:V.left)+6;
  if(over())Object.assign(b.style,{padding:"0 9px 0 8px",gap:"5px",fontSize:"13px"});if(over()){w.style.display="none";b.style.padding="0 9px";}}

/* ---- THE CARD ---- under the button on a wide window, in the middle of a phone. It is one of the game's own panels, so the world waits
   behind it, Escape and a tap beside it press its cross, and nothing is said over it */
/* WHOSE ENTER IT IS, once the card is away. Its cross gives the keyboard back to the button it was opened with, but only where Enter has
   nothing to do in the world: beside somebody, or something to read, it is theirs, as it is after any other panel. So it is lent
   (`lent`): he walks and it is gone, and somebody who walks up to him has it too. A button he went to himself, with Tab, is his to press.
   Turning learning off lends it to nobody, or the next Enter would turn it on again */
function lrNear(key){if($("world").hidden||worldCovered())return null;const t=$("talk"),r=$("read");
  return key==="Enter"&&t&&!t.hidden?t:(key==="Enter"||key===" ")&&r&&!r.hidden?r:null;}
const learnLent=e=>LR.lent&&e===$("learnBtn")&&!lrNear("Enter");
function lrCardShut(back){const p=$("learnP"),a=document.activeElement;if(p)p.hidden=true;if(!$("world").hidden){checkTalk();checkRead();}
  if(back&&!lrNear("Enter")){$("learnBtn").focus({preventScroll:true});LR.lent=true;}else if(a&&a!==document.body)a.blur();}
function lrWay(name,sub,run,first){const b=lrKey({display:"block",width:"100%",minHeight:"44px",textAlign:"left",margin:"0 0 10px",padding:"12px 14px",borderRadius:"12px",border:"2px solid "+(first?LRINK:LREDGE),background:first?LRINK:"transparent",color:first?LRCREAM:"inherit"},run);
  b.append(lrEl("b",{display:"block",fontSize:"16px",lineHeight:"1.25"},name),lrEl("span",{display:"block",fontSize:"13px",lineHeight:"1.35",marginTop:"2px"},sub));return b;}
/* ", then the next": a name in the middle of a sentence begins small, unless it is written in capitals */
const lrThen=t=>/^\p{Lu}\p{Ll}/u.test(t)?t[0].toLowerCase()+t.slice(1):t;
function lrCard(){if(!LR.on)return;const S=lrS();let p=$("learnP");if(!p){p=lrEl("div");p.className="settings";p.id="learnP";p.hidden=true;$("vp").append(p);
    p.addEventListener("keydown",e=>{if(e.key!=="Tab")return;const B=[...p.querySelectorAll("button")],i=B.indexOf(document.activeElement),to=e.shiftKey?(i<=0?B.length-1:-1):(i===B.length-1?0:-1);if(to>=0){e.preventDefault();B[to].focus();}});}
  const box=lrEl("div",{position:"relative",width:"92%",maxWidth:"360px",padding:"18px 18px 14px",fontFamily:LRFACE,overflowWrap:"anywhere"});box.className="box";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-labelledby","learnHead");
  const head=lrEl("div",{display:"flex",gap:"10px",alignItems:"center",margin:"0 40px 6px 0"}),chip=lrEl("span",{background:LRINK,borderRadius:"8px",padding:"6px",flex:"0 0 auto"}),h=lrEl("b",{fontSize:"17px",lineHeight:"1.25"},S.head);h.id="learnHead";chip.append(lrBook(20,LRCREAM));head.append(chip,h);
  const x=lrKey({position:"absolute",right:"6px",top:"8px",width:"44px",height:"44px",border:"none",background:"transparent",color:"inherit",fontSize:"20px",lineHeight:"1"},()=>lrCardShut(true),"\u2715");x.id="closeLearn";x.setAttribute("aria-label",S.shut);
  const ways=[];
  const sc=lrSchool();
  if(sc.length)ways.push(lrWay(S.school,S.schoolSub+" "+S.next+lrT(sc[0].name)+", "+sc[0].minutes+S.min+".",()=>{lrCardShut();docOpen(LRSCHOOL);},true));
  ways.push(lrWay(lrPlacesName(),lrAreas().map((k,i)=>i?lrThen(lrT(LR.areas[k])):lrT(LR.areas[k])).join(", ")+". "+S.any,()=>{lrCardShut();docOpen(LRPLACES);},!sc.length));
  const off=lrKey({display:"block",width:"100%",minHeight:"44px",border:"none",background:"transparent",color:"inherit",fontSize:"14px",textDecoration:"underline",textUnderlineOffset:"3px"},()=>{lrCardShut();learnSet(false);toastShow(lrS().bye,3600);},S.stop);off.id="learnOff";
  box.append(head,x,lrEl("p",{margin:"0 0 12px",fontSize:"14px",lineHeight:"1.4"},S.lead),...ways,off,lrEl("p",{margin:"0",textAlign:"center",fontSize:"12.5px",color:"var(--muted)"},S.keep));
  p.replaceChildren(box);p.hidden=false;held=null;lrCardPlace();(ways[0]||x).focus({preventScroll:true});}
function lrCardPlace(){const p=$("learnP"),box=p&&!p.hidden?p.firstChild:null;if(!box)return;const P=p.getBoundingClientRect(),B=lrSeen($("learnBtn"));
  const wide=innerWidth>=760&&!!B;p.style.background=wide?"rgba(15,12,22,.28)":"";Object.assign(box.style,{position:wide?"absolute":"relative",top:"",right:"",maxHeight:""});if(!wide)return;
  box.style.maxHeight=Math.round(P.height-16)+"px";const h=box.offsetHeight,top=Math.max(8,Math.min(B.bottom+8-P.top,P.height-8-h));
  box.style.top=Math.round(top)+"px";box.style.right=Math.round(Math.max(8,P.right-B.right))+"px";}

/* ---- THE TWO PAGES ---- the reader's own page beside the world, filled with rows. They are no pages of DOCS, so no pack's can have
   their name and none can be opened by one */
function lrRow(box,top,mid,low,label,run,lit){const r=lrEl("div",{display:"flex",flexWrap:"wrap",gap:"6px 12px",alignItems:"center",padding:"10px 0",borderBottom:"1px solid rgba(127,127,127,.35)",fontFamily:LRFACE,overflowWrap:"anywhere"}),t=lrEl("div",{flex:"1 1 170px",minWidth:"0"});
  t.append(lrEl("b",{display:"block",fontSize:"15.5px",lineHeight:"1.3"},top),lrEl("span",{display:"block",fontSize:"14px",lineHeight:"1.4"},mid));low.forEach(q=>t.append(lrEl("span",{display:"block",fontSize:"13px",lineHeight:"1.4",opacity:".85",marginTop:"2px"},q)));r.append(t);
  if(run){const b=lrKey({flex:"0 0 auto",width:"auto",margin:"0",minHeight:"44px",padding:"6px 14px",borderRadius:"10px",fontSize:"14px",fontWeight:"600",border:"2px solid "+(lit?LRCREAM:LREDGE),background:lit?LRINK:"transparent",color:lit?LRCREAM:"inherit"},run,label);b.setAttribute("aria-label",label+": "+top);r.append(b);}
  box.append(r);return r;}
const lrLead=(box,t)=>box.append(lrEl("p",{margin:"0 0 6px",fontFamily:LRFACE,fontSize:"14.5px",lineHeight:"1.45"},t));
const lrMin=l=>l.minutes+lrS().min,lrDot=t=>/[.!?…]$/.test(t)?t:t+".",lrBig=t=>t[0].toUpperCase()+t.slice(1);
/* Copy and Download write a page's words, and these are not written there */
const lrBar=off=>["docCopy","docDl"].forEach(i=>{if($(i))$(i).hidden=off;});
const lrPageDoc=(title,fill)=>Object.freeze({get title(){return title();},beside:true,build:()=>[{node:box=>{LR.box=box;lrBar(true);fill(box);const b=box.querySelector("button");if(b)setTimeout(()=>{if(b.isConnected&&!$("reader").hidden)b.focus({preventScroll:true});},0);}}]});
const LRSCHOOL=lrPageDoc(()=>({en:LRSAY.en.school,es:LRSAY.es.school}),box=>{const S=lrS();lrLead(box,S.schoolLead);
  lrSchool().forEach((l,i)=>{lrRow(box,(i+1)+". "+lrT(l.name),lrDot(lrBig(lrT(l.teaches))),[lrT(l.place)+" \u00b7 "+lrMin(l)],S.start,
    ()=>lrStart(l)
    ,!i).dataset.lesson=l.id;});
});
const LRPLACES=lrPageDoc(()=>LR.places||{en:LRSAY.en.places,es:LRSAY.es.places},box=>{const S=lrS();lrLead(box,S.walk);
  lrAreas().forEach(k=>{box.append(lrEl("h3",{margin:"16px 0 0",fontSize:"14px",overflowWrap:"anywhere"},lrT(LR.areas[k])));
    LR.list.filter(l=>l.area===k).forEach(l=>{const F=(l.first||[]).map(id=>lrT(LR.by[id].name));
      lrRow(box,lrT(l.place)+" \u00b7 "+shortName(l.at.who),lrDot(lrT(l.name)+(/[?!]$/.test(lrT(l.name))?" ":": ")+lrT(l.teaches))+" "+lrMin(l)+".",F.length?[S.helps+F.join(", ")+"."]:[],S.map,
        lrMapAt(l)?()=>lrToMap(l):null
        ).dataset.lesson=l.id;});});
});

/* ---- A LESSON STARTS IN ITS OWN ROOM, WITH ITS PERSON ---- from the school's page alone: practice is walked to.
   He stands on the open square nearest the person that somebody walking in can reach, beside them before in front of them, facing them.
   (A CARD BEFORE A HARD PLACE OPENS, from what `first` names, is a later step: it is asked where a page is opened by the person, and
   never here.) */
function lrSpot(l){const id=l.at.world,w=WORLDS[id],n=w&&w.npcs.find(q=>q.npc===l.at.who);if(!n)return null;
  const to=(x,y)=>{const dx=n.x-x,dy=n.y-y;return {x,y,dir:Math.abs(dx)>=Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up")};};
  if(world===id&&!bikeRidden()&&(Math.abs(n.x-px)+Math.abs(n.y-py)===1||shopAcross(n,px,py)))return to(px,py);   /* he is there already */
  const ok=(x,y)=>LRLAND.open(id,x,y)&&!(world===id&&bikeInWay(x,y)),from=[],seen=new Set(),good=[];
  Object.keys(WORLDS).forEach(k=>portalsOf(k).forEach(d=>{if(d.p&&d.p.to===id)from.push([d.p.x,d.p.y]);}));(typeof TRV!=="undefined"?TRV:[]).forEach(d=>{if(d.w===id)from.push([d.x,d.y]);});
  if(id===PL.home)from.push([PL.spawn[0],PL.spawn[1]]);if(id===world)from.push([px,py]);
  while(from.length){const [x,y]=from.pop(),k=x+","+y,in0=!seen.has(k);if(!in0||x<0||y<0||x>=w.W||y>=w.H)continue;seen.add(k);if(ok(x,y))good.push([x,y]);
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{if(ok(x+a,y+b))from.push([x+a,y+b]);});}
  const far=q=>{const dx=Math.abs(q[0]-n.x),dy=q[1]-n.y;return (dx+Math.abs(dy))*4+(dy===0?0:dy>0?1:2);};
  good.sort((a,b)=>far(a)-far(b));return good.length?to(good[0][0],good[0][1]):null;}
/* on his own feet where he is: a door shutting on him, the tram, the drone, a step under way and the motorbike, each ended as the engine ends it */
function lrFeet(){if(warpPend){warpPend=null;doorRest();}if(RIDE.on){RIDE.to=null;rideArrive();}if(DRONE.on)dronePut(false);if(moving){moving=false;mt=0;fx=px;fy=py;}return bikeSwap("leave")!=="noroom";}
function lrStart(l){const s=lrSpot(l);if(!LR.on)return;
  if(s){if(!lrFeet()){$("docClose").click();toast(bikeWord("bikeNoRoom"));return;}
    const at=lrSpot(l)||s,fromW=world,fromX=px,fromY=py;world=l.at.world;px=fx=at.x;py=fy=at.y;held=null;moving=false;dir=at.dir;
    if(fromW!==world){worldArrived(fromW,fromX,fromY);if(fromW===PL.park){parkExit();$("parkCard").hidden=true;}}else{save();destCheck();}}
  docOpen(lrPages(l)[0]);}

/* ---- SHOWN ON THE MAP ---- the map opens with its flag where the lesson is, as if he had chosen it there, and he walks. A place the map
   cannot show, or a game with no map button, has no such button on its row. The map names whom he walks to, so the row names them too */
function lrMapAt(l){const w=l.at.world,n=WORLDS[w].npcs.find(q=>q.npc===l.at.who),b=$("mapbtn");if(!n||!b||b.hidden||getComputedStyle(b).display==="none")return null;
  const pn=planPanelOf(w),at=pn?null:planPlace(w);return pn?{w,x:n.x,y:n.y,gx:n.x+pn.ox,gy:n.y+pn.oy,who:n.npc}:at?{w,x:n.x,y:n.y,gx:at.gx,gy:at.gy,who:n.npc}:null;}
function lrToMap(l){$("docClose").click();openMap();const d=lrMapAt(l);if(!d)return;mapDest=destPut(d);drawTown();setWorldTag();mapNoteSet();}

/* ---- THE LANGUAGE CHANGED (applyLang) ---- the button, and the card or the page if one is open, in the other one */
function learnTongue(){lrButton();const p=$("learnP");if(p&&!p.hidden)lrCard();
  if(!$("reader").hidden&&(docCur===LRSCHOOL||docCur===LRPLACES)){$("docTitle").textContent=docTitle(docCur);const b=$("docBody");b.replaceChildren();docRender(b,docSections(docCur));}
}
$("docTitle").style.overflowWrap="anywhere";   /* a long name of a lesson, or of the second way, is a page's title too */
(()=>{lrButton();const see=()=>{lrButton();lrCardPlace();};window.addEventListener("resize",see);
  if(typeof ResizeObserver==="function"){const o=new ResizeObserver(see);o.observe($("vp"));if($("status"))o.observe($("status"));}
  /* put away or written over: Copy and Download are back, but for a scene, which has them hidden too */
  const o=new MutationObserver(()=>{if(LR.box&&($("reader").hidden||!LR.box.isConnected)){LR.box=null;if(!(typeof MO!=="undefined"&&MO.now))lrBar(false);}});
  o.observe($("reader"),{attributes:true,attributeFilter:["hidden"]});o.observe($("docBody"),{childList:true});
})();
if(!$("hud").hidden){setWorldTag();if(!$("world").hidden)checkTalk();}   /* the world was up before this file came: said again, now that it can be answered */
