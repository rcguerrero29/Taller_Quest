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
/* the pages a lesson names, as far as they can be read without running anything: what is refused is still shut */
function lrNamed(v){const out=[],word=(o,k)=>{try{const d=Object.getOwnPropertyDescriptor(o,k);return d&&typeof d.value==="string"?d.value:undefined;}catch(e){return undefined;}};
  if(!v||typeof v!=="object")return out;const opens=word(v,"opens");out.push(opens===undefined?word(v,"id"):opens);
  try{const d=Object.getOwnPropertyDescriptor(v,"pages"),P=d&&d.value;if(Array.isArray(P))for(let i=0;i<Math.min(P.length,LRMAX.named);i++)out.push(word(P,i));}catch(e){}
  return out.filter(p=>p!==undefined);}
/* THE WHOLE TABLE: what is sound, frozen; the pages of what is not; and what was refused, each said once */
function lrFaults(D,land){const said=[],by=new Map(),gone=new Set(),owner=new Map(),shut=new Set(),areas=Object.create(null);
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
      lrPages(o).forEach(p=>{if(owner.has(p))lrNo("page",a+" names the page "+lrShow(p)+", which is the lesson "+owner.get(p)+"'s");});return o;},a);
    if(l){by.set(l.id,l);lrPages(l).forEach(p=>owner.set(p,l.id));}else{each(i,i+1);if(id===undefined)blind=true;else if(!by.has(id))gone.add(id);}}
  /* what helps first: somebody's lesson, and never round to itself. One refused already is let go of, for it was said */
  const wrote=new Set([...by.keys(),...gone]),drop=id=>{lrPages(by.get(id)).forEach(p=>shut.add(p));by.delete(id);gone.add(id);},firsts=id=>(by.get(id)||{}).first||[];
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
   where somebody was when learning was turned off, until the page is reloaded; `parted`, the pages with a part that goes with a lesson */
const LR=(()=>{const r=lrFaults(LEARN,LRLAND),by=Object.create(null),own=new Map();r.list.forEach(l=>{by[l.id]=l;lrPages(l).forEach(p=>own.set(p,l));});
  r.said.forEach(s=>mqwarn("learn",s.rule+": "+s.msg,true));let on=false;try{on=r.list.length>0&&localStorage.getItem(SK("learn"))==="1";}catch(e){}
  return {list:r.list,areas:r.areas,places:r.places,order:r.order,said:r.said,by,own,shut:new Set(r.shut),on,trails:new Map(),pages:new Map(),parted:new WeakSet(),box:null};})();
/* ---- THE GATE, as engine.js asks it (grep "ONE GATE FOR EVERY LESSON") ---- a page is named by its id, or handed over whole */
const lrPageOf=id=>{if(typeof id==="string")return LR.own.has(id)||LR.shut.has(id)?id:null;if(!id||typeof id!=="object")return null;
  return [...LR.own.keys(),...LR.shut].find(k=>lrHas(DC(),k)&&DC()[k]===id)||null;};
function learnShut(id){const p=lrPageOf(id);return p!==null&&!(LR.on&&LR.own.has(p));}
/* a section, or a line somebody says, that goes with a lesson: with learning off it is left out, and with a lesson that is not there, always */
const LRLOST=new Set();
function learnHides(id){if(typeof id==="string"&&LR.by[id])return !LR.on;const n=lrShow(id);
  if(!LRLOST.has(n)&&LRLOST.size<LRSAID){LRLOST.add(n);if(!LR.shut.has(id))mqwarn("learn","id: a page's part goes with the lesson "+n+", which is not there",true);}return true;}
function learnParts(d,S){const R=learnRows(S);if(Array.isArray(S)&&S.some(s=>!!s&&typeof s==="object"&&s.learn!==undefined))LR.parted.add(d);return R;}

/* ---- WHERE HE WAS ---- a scene (engine/moments.js) opens again at the step it was left at, once, and a lesson of several pages at the
   page. Nothing of it is kept on the device. An ordinary Close leaves nothing here, so the next time starts from the beginning, as ever */
function learnTrail(id){const t=LR.trails.get(id);LR.trails.delete(id);return t||null;}
function learnPage(id){const p=lrPageOf(id),l=p&&LR.own.get(p),k=l&&LR.pages.get(l.id);if(!k)return id;LR.pages.delete(l.id);return p===lrPages(l)[0]?k:id;}
function lrLeave(){if($("reader").hidden)return;const p=lrPageOf(docCur),l=p&&LR.own.get(p),mine=docCur===LRSCHOOL||docCur===LRPLACES;
  if(typeof MO!=="undefined"&&MO.now&&(l||LR.parted.has(docDef(docCur))))LR.trails.set(MO.now.m.id,MO.now.trail.slice());
  if(l&&p!==lrPages(l)[0])LR.pages.set(l.id,p);
  if(l||mine)$("docClose").click();}
/* a page that stays, with a part that comes or goes: written again where it stands */
function lrAgain(){if($("reader").hidden||!docCur)return;if(kitNow){kitRepage();return;}if(!LR.parted.has(docDef(docCur)))return;
  const b=$("docBody"),sc=$("paperScroll"),y=sc?sc.scrollTop:0;b.replaceChildren();docRender(b,docSections(docCur)||[]);if(sc)sc.scrollTop=y;}

/* ---- ON AND OFF ---- the one place it changes */
function learnSet(on){on=on===true&&LR.list.length>0;if(on===LR.on)return;if(!on)lrLeave();LR.on=on;
  if(on)mqStore(SK("learn"),"1");else try{localStorage.removeItem(SK("learn"));}catch(e){}
  lrAgain();
  setWorldTag();if(!$("world").hidden){checkTalk();checkRead();}}
/* a new game: whoever starts it starts with learning off */
function learnNew(){LR.trails.clear();LR.pages.clear();learnSet(false);}
const LRSCHOOL={},LRPLACES={};
if(!$("hud").hidden){setWorldTag();if(!$("world").hidden)checkTalk();}   /* the world was up before this file came: said again, now that it can be answered */
