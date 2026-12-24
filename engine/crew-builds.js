/* ═══════════ THE CREW BUILDS WHAT YOU CHOOSE (mq-v389) ═══════════
   A pack may keep an empty LOT in one of its worlds, name the person who builds on it, and offer a few ready-made BUILDS. The
   player talks to that person, sees the looks, picks one, and it stands in the 3D camera; he may change it or clear the lot
   whenever he likes. The builder is ordinary code: nothing is fetched, nothing is run from the data, and a build ships with
   the pack as one of its files.

   This file is written by engine/boot.js after engine/engine3d.js, and ONLY when a pack declares CREWLOTS; engine.js asks
   `typeof crewX==="function"` first wherever it calls in here. A pack that declares none loads exactly what it loaded before.

     const CREWLOTS=[{id:"corner-lot",world:"yard",x:6,y:3,w:3,h:2,step:[5,4],crew:"mason",builds:["tent","hut"]}];
     const CREWBUILDS={v:1,builds:[{id:"tent",name:{en:"The tent",es:"La carpa"},tell:{en:"…",es:"…"},
       stages:[{parts:[…],temp:[…],say:{en:"…",es:"…"}}, …]}]};

   A LOT is a rectangle of plain floor: x,y its upper left square, w,h its size, `step` the square beside it a player is set
   down on when a save has him where a build now stands, `crew` the person who builds, `builds` the builds offered there.
   A BUILD goes up in stages; a stage draws the `parts` of every stage up to it and the `temp` parts of itself alone. In this
   slice a build stands whole, at its last stage; `say` and `word` are read for their form and used later. `retired:true` keeps
   a build standing where it was chosen and stops offering it. A part is written as every part is (PARTKEYS, engine3d.js), its
   x and z from the middle of the lot in squares, its y up from the floor, its front +z.

   THE WHOLE LOT IS SHUT while something stands on it, with the letter a structure shuts a square with (STRUCTG, engine.js),
   which every flat camera and the map draw as plain floor. So nobody is ever under a roof, and somebody can be in the way only
   once, before the work starts: then the choice is kept and tried again each time a step ends.

   CLOSED BY DEFAULT. Everything is read once, copied into plain frozen data and held to the rules below; a bad build is
   refused alone, a bad lot removes that lot, and each refusal is one warning (CRIT crew: …). The rules, by name:
     kind    not a plain object, list, word, or finite number (a function, a getter, a class's object)
     key     a key the lists below do not have                    id      not a plain short name, or used twice
     shape   `s` is no shape a part may be                        colour  `c` or `cb` is not #rrggbb
     count   too many or too few lots, builds, stages or parts    size    a size, a stretch, an angle or a glass out of range
     place   a part reaches out of its lot, under the floor or too high
     text    words missing in a language, too long, or holding < or >
     floor   (a lot) not plain floor inside its world, on the tram's way, or touching another lot
     who     (a lot) where somebody stands or is set down, or a step or a builder that is not there
     way     (a lot) with it shut, a square that could be reached no longer can
   Held by test/lib/crew-builds.js. */
/* ---- crew-rules:begin ---- (from here to crew-rules:end nothing is read but what the functions are handed, and PARTKEYS) */
const CREWKEYS=Object.freeze({lot:["id","world","x","y","w","h","step","crew","builds"],all:["v","builds"],build:["id","name","tell","stages","retired"],stage:["parts","temp","say","word"],words:["en","es"]});
const CREWMAX=Object.freeze({lots:8,builds:12,stagesMin:2,stages:6,parts:260,side:4,size:4,turn:7,over:0.5,low:1,under:-0.01,high:3,build:32,lot:40,name:40,tell:120,say:140});
const CREWSHAPES=Object.freeze(["box","sph","cyl","cone","torus"]);
const crewNo=(rule,msg)=>{throw {crew:rule,msg};};
const crewShow=v=>typeof v==="string"?JSON.stringify(v.length>24?v.slice(0,24)+"…":v):Array.isArray(v)?"a list":v===null?"null":typeof v==="object"?"an object":typeof v==="function"?"a function":String(v);
const crewIdOK=(v,n)=>typeof v==="string"&&v.length<=n&&/^[a-z0-9][a-z0-9-]*$/.test(v)&&!(v in Object.prototype)&&v!=="prototype";
/* A PLAIN COPY, frozen all the way down, of what a pack wrote: each thing read once, so what the rules pass is the very thing used
   afterwards. Anything that is not plain data is refused under `kind`; a name every object already answers to is refused as one */
function crewCopy(v,at,left,deep){left=left||{n:40000};deep=deep||0;
  if(--left.n<0||deep>8)crewNo("kind",at+" is too deep or too long to be a build");
  if(typeof v==="string"||v===true)return v;
  if(typeof v==="number"){if(!isFinite(v))crewNo("kind",at+" is "+String(v)+", not a finite number");return v;}
  if(!v||typeof v!=="object")crewNo("kind",at+" is "+crewShow(v)+", not plain data");
  const list=Array.isArray(v),proto=Object.getPrototypeOf(v);
  if(!list&&proto!==Object.prototype&&proto!==null)crewNo("kind",at+" is not a plain object");
  const o=list?[]:Object.create(null);
  Reflect.ownKeys(v).forEach(k=>{if(list&&k==="length")return;
    if(typeof k!=="string"||k==="__proto__"||k==="constructor"||k==="prototype")crewNo("kind",at+" says "+String(k)+", which no plain data does");
    if(list&&String(k>>>0)!==k)crewNo("kind",at+" is a list that says "+crewShow(k));
    const d=Object.getOwnPropertyDescriptor(v,k);
    if(!d||!("value" in d))crewNo("kind",at+"."+k+" is worked out when read, not written down");
    o[k]=crewCopy(d.value,at+"."+k,left,deep+1);});
  if(list&&(v.length!==o.length||Object.keys(o).length!==o.length))crewNo("kind",at+" is a list with a gap");
  return Object.freeze(o);}
const crewIs=(v,at)=>{if(!v||typeof v!=="object"||Array.isArray(v))crewNo("kind",at+" is "+crewShow(v)+", not an object");return v;};
const crewIsList=(v,at)=>{if(!Array.isArray(v))crewNo("kind",at+" is "+crewShow(v)+", not a list");return v;};
const crewOnly=(o,keys,at)=>{Object.keys(o).forEach(k=>{if(keys.indexOf(k)<0)crewNo("key",at+" says "+crewShow(k)+", which is not one of its keys");});};
function crewWords(o,most,at){crewIs(o,at);crewOnly(o,CREWKEYS.words,at);
  CREWKEYS.words.forEach(l=>{const t=o[l];if(typeof t!=="string"||!t.trim())crewNo("text",at+" has no words in "+l);
    if(t.length>most)crewNo("text",at+" is "+t.length+" letters in "+l+", and "+most+" is the most");
    if(/[<>\u0000-\u001f\u007f]/.test(t))crewNo("text",at+" holds a letter in "+l+" that words here may not (< or >)");});}
/* HOW FAR A PART REACHES each way, [x0,x1,y0,y1,z0,z1], worked out and not drawn: stretched, then turned (YXZ), as the shape
   builder does (engine3d.js, t3Prim and t3BakeParts), a size left out being that builder's own */
function crewReach(p){const n=(k,d)=>p[k]===undefined?d:p[k],cx=Math.cos(n("rx",0)),sx=Math.sin(n("rx",0)),cy=Math.cos(n("ry",0)),sy=Math.sin(n("ry",0)),cz=Math.cos(n("rz",0)),sz=Math.sin(n("rz",0));
  const R=[[cy*cz+sy*sx*sz,sy*sx*cz-cy*sz,sy*cx],[cx*sz,cx*cz,-sx],[cy*sx*sz-sy*cz,sy*sz+cy*sx*cz,cy*cx]],S=[n("sx",1),n("sy",1),n("sz",1)];
  const far=(a,b,c)=>{const r=n("r",0.1);
    if(p.s==="sph")return r*Math.hypot(a,b,c);
    if(p.s==="torus")return n("r",0.2)*Math.hypot(a,b)+n("t",0.03)*Math.hypot(a,b,c);
    if(p.s==="cyl"){const f=Math.hypot(a,c),h=n("h",0.1)/2;return Math.max(b*h+n("rt",r)*f,-b*h+n("rb",r)*f);}
    if(p.s==="cone"){const f=Math.hypot(a,c),h=n("h",0.2)/2;return Math.max(b*h,-b*h+r*f);}
    return Math.abs(a)*n("w",0.1)/2+Math.abs(b)*n("h",0.1)/2+Math.abs(c)*n("d",0.1)/2;};
  const o=[];["x","y","z"].forEach((k,i)=>{const d=R[i].map((v,j)=>v*S[j]),at=n(k,0);o.push(at-far(-d[0],-d[1],-d[2]),at+far(d[0],d[1],d[2]));});
  return o;}
function crewPart(p,at){crewIs(p,at);
  Object.keys(p).forEach(k=>{if(!Object.prototype.hasOwnProperty.call(PARTKEYS,k))crewNo("key",at+" says "+crewShow(k)+", which a part does not have");});
  if(CREWSHAPES.indexOf(p.s)<0)crewNo("shape",at+" is "+crewShow(p.s)+", not one of "+CREWSHAPES.join(", "));
  ["c","cb"].forEach(k=>{if((k==="c"||p[k]!==undefined)&&!(typeof p[k]==="string"&&/^#[0-9A-Fa-f]{6}$/.test(p[k])))crewNo("colour",at+" has "+k+" "+crewShow(p[k])+", not #rrggbb");});
  Object.keys(p).forEach(k=>{const kind=PARTKEYS[k],v=p[k];if(kind==="shape"||kind==="colour")return;
    if(typeof v!=="number")crewNo("kind",at+" has "+k+" "+crewShow(v)+", not a number");
    if((kind==="size"||kind==="stretch")&&!(v>0&&v<=CREWMAX.size))crewNo("size",at+" has "+k+" "+v+", and a size is above 0 and at most "+CREWMAX.size);
    if(kind==="angle"&&!(Math.abs(v)<=CREWMAX.turn))crewNo("size",at+" has "+k+" "+v+", and an angle is within "+CREWMAX.turn+" either way");
    if(kind==="glass"&&!(v>=0.1&&v<=1))crewNo("size",at+" has a "+v+", and glass is from 0.1 to 1");});}
/* a part inside a lot of w by h squares: what is low stays inside it; what is high may hang over a little */
function crewInside(p,w,h,at){const e=1e-6,[x0,x1,y0,y1,z0,z1]=crewReach(p),o=y0<CREWMAX.low?0:CREWMAX.over,n=v=>Math.round(v*100)/100;
  if(y0<CREWMAX.under-e)crewNo("place",at+" goes under the floor, to "+n(y0));
  if(y1>CREWMAX.high+e)crewNo("place",at+" is "+n(y1)+" high, and "+CREWMAX.high+" is the most");
  if(x0<-w/2-o-e||x1>w/2+o+e||z0<-h/2-o-e||z1>h/2+o+e)crewNo("place",at+" reaches out of its lot of "+w+" by "+h+": "+[x0,x1,z0,z1].map(n).join(", "));}
function crewBuildOK(b,at){crewIs(b,at);crewOnly(b,CREWKEYS.build,at);
  if(!crewIdOK(b.id,CREWMAX.build))crewNo("id",at+" has the id "+crewShow(b.id)+", not a short plain name");
  if(b.retired!==undefined&&b.retired!==true)crewNo("kind",at+" has retired "+crewShow(b.retired)+", which is true or not said");
  crewWords(b.name,CREWMAX.name,at+"'s name");crewWords(b.tell,CREWMAX.tell,at+"'s tell");
  const S=crewIsList(b.stages,at+"'s stages");
  if(S.length<CREWMAX.stagesMin||S.length>CREWMAX.stages)crewNo("count",at+" has "+S.length+" stages, and a build has "+CREWMAX.stagesMin+" to "+CREWMAX.stages);
  let n=0;S.forEach((s,i)=>{const a=at+" stage "+(i+1);crewIs(s,a);crewOnly(s,CREWKEYS.stage,a);
    if(s.say!==undefined)crewWords(s.say,CREWMAX.say,a+"'s say");
    if(s.word!==undefined&&!crewIdOK(s.word,CREWMAX.build))crewNo("id",a+" has the word "+crewShow(s.word)+", not a short plain name");
    n+=crewIsList(s.parts,a+"'s parts").length+(s.temp===undefined?0:crewIsList(s.temp,a+"'s temp").length);});
  if(n>CREWMAX.parts)crewNo("count",at+" has "+n+" parts, and "+CREWMAX.parts+" is the most");
  if(!S.some(s=>s.parts.length))crewNo("count",at+" has no parts that stay, so nothing would stand");
  crewEach(b,(p,a)=>crewPart(p,at+" "+a));}
const crewEach=(b,f)=>b.stages.forEach((s,i)=>["parts","temp"].forEach(k=>(s[k]||[]).forEach((p,j)=>f(p,"stage "+(i+1)+" "+k+"["+j+"]"))));
/* THE WORLD A LOT STANDS IN, as crewLand() hands it: {worlds:{id:{rows,W,H}}, shut(letter), people:[{world,x,y,who,still}],
   places:[{world,x,y,why}] (every square somebody is set down on, an animal's own, the motorbike's), lines:[tram lines],
   stops(line), known(person)} */
function crewLotOK(L,at,land,good){crewIs(L,at);crewOnly(L,CREWKEYS.lot,at);
  if(!crewIdOK(L.id,CREWMAX.lot))crewNo("id",at+" has the id "+crewShow(L.id)+", not a short plain name");
  const here="lot "+L.id,wid=L.world,W=typeof wid==="string"&&Object.prototype.hasOwnProperty.call(land.worlds,wid)?land.worlds[wid]:null;
  if(!W)crewNo("floor",here+" is in "+crewShow(L.world)+", no world of this pack");
  ["x","y","w","h"].forEach(k=>{if(!Number.isInteger(L[k]))crewNo("floor",here+" has "+k+" "+crewShow(L[k])+", not a whole number");});
  if(L.w<1||L.h<1||L.w>CREWMAX.side||L.h>CREWMAX.side)crewNo("floor",here+" is "+L.w+" by "+L.h+", and a lot is at most "+CREWMAX.side+" by "+CREWMAX.side);
  if(L.x<0||L.y<0||L.x+L.w>W.W||L.y+L.h>W.H)crewNo("floor",here+" reaches outside its world");
  const inL=(x,y)=>x>=L.x&&y>=L.y&&x<L.x+L.w&&y<L.y+L.h,ch=(x,y)=>String(W.rows[y])[x];
  const tram=land.lines.find(l=>l&&l.world===L.world),stops=tram?land.stops(tram):[];
  for(let y=L.y;y<L.y+L.h;y++)for(let x=L.x;x<L.x+L.w;x++){
    if(ch(x,y)!==".")crewNo("floor",here+" covers "+crewShow(ch(x,y))+" at ("+x+","+y+"), and a lot is plain floor");
    if(tram&&((y===tram.row&&x>=Math.min(tram.from,tram.to)&&x<=Math.max(tram.from,tram.to))||stops.some(s=>s.x===x&&s.y===y)))crewNo("floor",here+" is on the tram's way at ("+x+","+y+")");}
  const near=good.find(o=>o.world===L.world&&L.x<=o.x+o.w&&o.x<=L.x+L.w&&L.y<=o.y+o.h&&o.y<=L.y+L.h);
  if(near)crewNo("floor",here+" touches lot "+near.id);
  const home=land.people.find(p=>p.world===L.world&&inL(p.x,p.y));if(home)crewNo("who",here+" is where "+home.who+" stands, at ("+home.x+","+home.y+")");
  const pl=land.places.find(p=>p.world===L.world&&inL(p.x,p.y));if(pl)crewNo("who",here+" covers "+pl.why+", at ("+pl.x+","+pl.y+")");
  if(typeof L.crew!=="string"||!land.known(L.crew))crewNo("who",here+" is built by "+crewShow(L.crew)+", nobody this pack knows");
  const by=land.people.filter(p=>p.world===L.world&&p.who===L.crew);
  if(!by.length)crewNo("who",here+" is built by "+L.crew+", who does not stand in "+L.world);
  const st=crewIsList(L.step,here+"'s step");
  if(st.length!==2||!st.every(Number.isInteger)||st[0]<0||st[1]<0||st[0]>=W.W||st[1]>=W.H||inL(st[0],st[1])||ch(st[0],st[1])!=="."||land.people.some(p=>p.still&&p.world===L.world&&p.x===st[0]&&p.y===st[1]))
    crewNo("who",here+" has the step "+JSON.stringify(st)+", not an open square of floor beside it");
  /* every square a person can reach from the step with the lot open can still be reached with it shut */
  const stood=new Set(land.people.filter(p=>p.world===L.world&&(p.still||p.who===L.crew)).map(p=>p.x+","+p.y));
  const walk=shut=>{const seen=new Set([st[0]+","+st[1]]),q=[st];
    while(q.length){const [x,y]=q.pop();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const X=x+a,Y=y+b,k=X+","+Y;
      if(X<0||Y<0||X>=W.W||Y>=W.H||seen.has(k)||land.shut(ch(X,Y))||stood.has(k)||(shut&&inL(X,Y))||good.some(o=>o.world===L.world&&X>=o.x&&Y>=o.y&&X<o.x+o.w&&Y<o.y+o.h))return;
      seen.add(k);q.push([X,Y]);});}
    return seen;};
  const open=walk(false),after=walk(true),lost=[...open].find(k=>!after.has(k)&&!inL(...k.split(",").map(Number)));
  if(lost)crewNo("way",here+" would shut the way to ("+lost+")");}
/* EVERY DECLARATION HELD TO THE RULES: {lots, builds, said}, only what is sound, and one {rule,msg} for each thing refused. Pure */
function crewFaults(lots,builds,land){const out={lots:[],builds:[],said:[]};
  const held=(at,f)=>{try{f();return true;}catch(e){let r="kind",m;try{if(e&&typeof e.crew==="string"){r=e.crew;m=e.msg;}else m=at+" could not be read: "+String(e&&e.message||e).slice(0,60);}catch(x){m=at+" could not be read";}
    out.said.push({rule:r,msg:String(m)});return false;}};
  let B=null,L=null;const names=new Set();
  held("CREWBUILDS",()=>{crewIs(builds,"CREWBUILDS");if(Object.getPrototypeOf(builds)!==Object.prototype&&Object.getPrototypeOf(builds)!==null)crewNo("kind","CREWBUILDS is not a plain object");
    crewOnly(builds,CREWKEYS.all,"CREWBUILDS");if(builds.v!==1)crewNo("kind","CREWBUILDS is written in format "+crewShow(builds.v)+", and this game reads format 1");
    const l=crewIsList(builds.builds,"CREWBUILDS.builds");if(l.length<1||l.length>CREWMAX.builds)crewNo("count","CREWBUILDS has "+l.length+" builds, and a pack has 1 to "+CREWMAX.builds);B=l;});
  held("CREWLOTS",()=>{const l=crewIsList(lots,"CREWLOTS");if(l.length<1||l.length>CREWMAX.lots)crewNo("count","CREWLOTS has "+l.length+" lots, and a pack has 1 to "+CREWMAX.lots);L=l;});
  if(!B||!L)return out;
  for(let i=0;i<B.length;i++){let at="build "+i;held(at,()=>{const d=Object.getOwnPropertyDescriptor(B,i),raw=d&&d.value;
    /* its name first, read without running anything, so a build refused for what is in it is still known by its name below */
    const q=raw&&typeof raw==="object"?Object.getOwnPropertyDescriptor(raw,"id"):null,id=q&&crewIdOK(q.value,CREWMAX.build)?q.value:null;
    if(id){at="build "+id;if(names.has(id))crewNo("id",at+" is named twice");names.add(id);}
    const c=crewCopy(raw,at);crewBuildOK(c,at);out.builds.push(c);});}
  const seen=new Set();
  for(let i=0;i<L.length;i++){const at="lot "+i;held(at,()=>{const d=Object.getOwnPropertyDescriptor(L,i),c=crewCopy(d&&d.value,at);
    crewLotOK(c,at,land,out.lots);if(seen.has(c.id))crewNo("id","lot "+c.id+" is named twice");seen.add(c.id);
    const want=crewIsList(c.builds,"lot "+c.id+"'s builds");if(want.length<1||want.length>CREWMAX.builds)crewNo("count","lot "+c.id+" offers "+want.length+" builds, and a lot offers 1 to "+CREWMAX.builds);
    const own=want.map(id=>{const b=out.builds.find(q=>q.id===id);
      if(!b&&!names.has(id))out.said.push({rule:"id",msg:"lot "+c.id+" offers "+crewShow(id)+", no build of this pack"});return b;}).filter(Boolean);
    if(new Set(want).size!==want.length)crewNo("id","lot "+c.id+" offers the same build twice");
    /* whether a build fits is asked of the lot it is offered on: the build that does not is refused alone, and said */
    const fit=own.filter(b=>held("build "+b.id,()=>crewEach(b,(p,a)=>crewInside(p,c.w,c.h,"build "+b.id+" "+a))));
    if(!fit.length)crewNo("id","lot "+c.id+" has no sound build to offer");
    out.lots.push(Object.freeze(Object.assign(Object.create(null),c,{builds:Object.freeze(fit.map(b=>b.id))})));});}
  return out;}
/* ---- crew-rules:end ---- */

/* what stands sound in this pack, what was refused, and what each lot shows now: up[lot id]={key,parts} */
const CREW={lots:Object.freeze([]),builds:Object.freeze([]),said:Object.freeze([]),up:Object.create(null)};
/* THE CHOICE, by lot: {b: the build, s: how many stages are up (0: waiting for the lot to be clear), t: 1 once told}. Kept in the
   save as `cb` (engine.js, crewKeep reads it back by its form alone); whether the build still ships is asked here */
let crewSt=Object.create(null);
let crewView=null;   /* which look the page shows on its own, for the one time it is drawn next */
const crewLot=id=>CREW.lots.find(l=>l.id===id)||null,crewBuild=id=>CREW.builds.find(b=>b.id===id)||null;
/* a build a lot may show: one its list names, and that is sound on it */
const crewOf=(L,id)=>L.builds.indexOf(id)>=0?crewBuild(id):null;
function crewLand(){const W=Object.create(null),people=[],places=outlinePlaces().concat(arrivals());
  Object.keys(WORLDS).forEach(id=>{const w=WORLDS[id];W[id]={rows:w.rows.slice(),W:w.W,H:w.H};
    (w.npcs||[]).forEach(n=>people.push({world:id,x:n.hx===undefined?n.x:n.hx,y:n.hy===undefined?n.y:n.hy,who:String(n.npc),still:!wanders(n)}));});
  CRIT.forEach(c=>{if(Array.isArray(c.home))places.push({why:"an animal's own square",world:c.world,x:c.home[0],y:c.home[1]});});
  ["dog","cat","pig","loro"].forEach(k=>{const a=ANI(k),w=AW(k);if(w)places.push({why:"an animal's own square",world:w,x:a.x|0,y:a.y|0});});
  const b=bikeAt();if(b)places.push({why:"the parked motorbike",world:b.world,x:b.x,y:b.y});
  return {worlds:W,people,places,shut:g=>shutToPeople(g),lines:typeof TROLLEYAT!=="undefined"&&Array.isArray(TROLLEYAT)?TROLLEYAT:[],stops:l=>troStops(l)||[],
    known:k=>typeof NPCN==="object"&&!!NPCN&&!!NPCN.en&&Object.prototype.hasOwnProperty.call(NPCN.en,k)};}
const crewOn=(L,x,y)=>x>=L.x&&y>=L.y&&x<L.x+L.w&&y<L.y+L.h;
/* where a thing on the move is: the square it is on or going to, and the one it is still drawn over */
const crewUnder=(L,o)=>!!o&&(crewOn(L,o.x,o.y)||(o.fx!==undefined&&o.fy!==undefined&&crewOn(L,Math.round(o.fx),Math.round(o.fy)))||(!!o.mv&&crewOn(L,o.mv[0],o.mv[1])));
/* NOBODY ON IT, and its floor still the plain floor it was: the player, everybody in that world standing or stepping, every animal,
   the ball, the motorbike. `but` leaves the player out, for a save that has him where his own build stands */
function crewFree(L,but){const w=WORLDS[L.world];
  for(let y=L.y;y<L.y+L.h;y++)for(let x=L.x;x<L.x+L.w;x++)if(w.rows[y][x]!=="."&&w.rows[y][x]!==STRUCTG)return false;
  if(!but&&world===L.world&&crewUnder(L,{x:px,y:py,fx,fy}))return false;
  if((w.npcs||[]).some(n=>crewUnder(L,n)))return false;
  if(CRIT.some(c=>c.world===L.world&&crewUnder(L,c)))return false;
  if([["dog",DOG],["cat",CAT],["pig",PIG],["loro",LORO]].some(([k,o])=>AW(k)===L.world&&crewUnder(L,o)))return false;
  if(BALL&&BALL.world===L.world&&(crewUnder(L,BALL)||crewOn(L,BALL.tx,BALL.ty)))return false;
  const b=bikeAt();return !(b&&b.world===L.world&&crewOn(L,b.x,b.y));}
/* what a lot shows: the parts of every stage up to the one it is at, and that stage's own passing ones, placed in the world */
function crewParts(L,b,n){const X=L.x+L.w/2,Z=L.y+L.h/2,o=[];
  b.stages.slice(0,n).forEach((s,i)=>{o.push(...s.parts);if(i===n-1&&s.temp)o.push(...s.temp);});
  return o.map(p=>Object.assign({},p,{x:X+(p.x||0),z:Z+(p.z||0)}));}
const crewStands=L=>{const s=crewSt[L.id],b=s&&s.s>0?crewOf(L,s.b):null;return b?{b,n:Math.min(s.s,b.stages.length)}:null;};
/* THE SQUARES, shut or opened to match the choice, in the rows and in the grid, and what the 3D camera is to show. Asked at every
   choice, at a save read back, and whenever a world is rewound (engine.js, rebuildWorld). It moves nobody and redraws nothing */
function crewStamp(id){CREW.lots.forEach(L=>{if(id!==undefined&&L.world!==id)return;
  const w=WORLDS[L.world],on=crewStands(L),key=on?on.b.id+"|"+on.n:"";let did=false;
  for(let y=L.y;y<L.y+L.h;y++)for(let x=L.x;x<L.x+L.w;x++){const from=on?".":STRUCTG,to=on?STRUCTG:".";
    if(w.rows[y][x]===from&&w.grid[y][x]!=="N"){w.rows[y]=w.rows[y].slice(0,x)+to+w.rows[y].slice(x+1);w.grid[y][x]=to;did=true;}}
  if(did)w._cuts=null;
  if((CREW.up[L.id]||{key:""}).key!==key)CREW.up[L.id]={key,parts:on?crewParts(L,on.b,on.n):[]};});}
/* CHOOSING: true, or why not. "waiting" keeps the choice and tries it again as steps end (crewBeat). In this slice it stands whole */
function crewPick(lotId,buildId){const L=crewLot(lotId);if(!L)return "no-lot";
  const b=typeof buildId==="string"?crewOf(L,buildId):null;if(!b)return "no-build";if(b.retired)return "retired";
  crewSt[L.id]={b:b.id,s:0,t:0};const ok=crewStart(L);save();checkTalk();return ok?true:"waiting";}
function crewStart(L,but){const s=crewSt[L.id],b=s&&crewOf(L,s.b);if(!b)return false;
  /* its own build standing there already keeps everybody off it; otherwise it starts only where nobody is */
  if(!crewShut(L)&&!crewFree(L,but)){s.s=0;s.t=0;crewStamp(L.world);return false;}
  s.s=b.stages.length;crewStamp(L.world);return true;}
const crewShut=L=>{const w=WORLDS[L.world];for(let y=L.y;y<L.y+L.h;y++)for(let x=L.x;x<L.x+L.w;x++)if(w.grid[y][x]!==STRUCTG)return false;return true;};
function crewClear(lotId){const L=crewLot(lotId);if(!L)return "no-lot";delete crewSt[L.id];crewStamp(L.world);save();checkTalk();return true;}
/* a step just ended, in any world (engine.js, loop): a choice that was waiting is tried again */
function crewBeat(){CREW.lots.forEach(L=>{const s=crewSt[L.id];if(!s||s.s>0||!crewOf(L,s.b))return;
  if(crewStart(L)){if(world===L.world)crewTell(L,"here");save();}});}
/* what the save keeps: the lots of this pack first, then a choice whose lot is gone, eight at most; null when there is nothing */
function crewKept(){const ids=CREW.lots.map(l=>l.id).filter(id=>crewSt[id]);Object.keys(crewSt).forEach(id=>{if(ids.indexOf(id)<0)ids.push(id);});
  if(!ids.length)return null;const o={};ids.slice(0,CREWMAX.lots).forEach(id=>{const s=crewSt[id];o[id]={b:s.b,s:s.s,t:s.t};});return o;}
/* A SAVE READ BACK (Continue), or a new game (nothing handed). A look that no longer ships keeps its place in the save, the lot
   stands empty, and that is said once; nothing is chosen for him. If he was saved where a build now stands he is set on the lot's
   own step, before engine.js asks whether his square is shut */
function crewRestore(cb){crewSt=Object.create(null);crewView=null;const kept=crewKeep(cb)||{},gone=[];
  Object.keys(kept).forEach(id=>{crewSt[id]=kept[id];});
  CREW.lots.forEach(L=>{const s=crewSt[L.id];if(!s)return;
    if(!crewOf(L,s.b)){if(!(s.s===0&&s.t===1))gone.push(L);s.s=0;s.t=1;return;}
    const stood=s.s>0;crewStart(L,stood);
    if(s.s>0&&world===L.world&&crewOn(L,px,py)){
      const at=[L.step];for(let y=L.y-1;y<=L.y+L.h;y++)for(let x=L.x-1;x<=L.x+L.w;x++)if(!crewOn(L,x,y))at.push([x,y]);
      const to=at.find(([x,y])=>!isSolid(x,y));if(to){px=fx=to[0];py=fy=to[1];moving=false;held=null;}}});
  crewStamp();
  gone.forEach(L=>setTimeout(()=>{toast(sayAs(L.crew,crewWord("gone")),4600);save();},1500));}
/* ---------- what is said, in the two languages the game is read in ---------- */
const CREWSAY=Object.freeze({
  en:{empty:"This lot is empty. Tap the one you like; nothing starts until you say so, and you can change it whenever you like.",now:n=>"Standing here now: "+n+". You can change it whenever you like.",
    waiting:n=>"You chose "+n+". As soon as the lot is clear, we start.",wait:"As soon as the lot is clear, we start.",gone:"The one you had on the lot is no longer made. Pick another when you like.",
    none:"There is nothing to build here for now.",choose:"You choose",mine:"I would go with this one.",build:"Build this one",back:"Back",clear:"Clear the lot",
    here:n=>"There it is: "+n+".",that:"This is the one standing now.",flat:"What we build shows in the 3D camera."},
  es:{empty:"Este lote está vacío. Toca el que te guste; no empezamos hasta que tú digas, y lo puedes cambiar cuando quieras.",now:n=>"Ahorita está puesto: "+n+". Lo puedes cambiar cuando quieras.",
    waiting:n=>"Escogiste: "+n+". En cuanto se desocupe el lote, empezamos.",wait:"En cuanto se desocupe el lote, empezamos.",gone:"El que tenías en el lote ya no se hace. Escoge otro cuando quieras.",
    none:"Por ahora no hay nada que construir aquí.",choose:"Escoge tú",mine:"Yo me iría por este.",build:"Construir este",back:"Regresar",clear:"Despejar el lote",
    here:n=>"Ahí está: "+n+".",that:"Este es el que está puesto ahorita.",flat:"Lo que construimos se ve en la cámara 3D."}});
const crewWord=(k,...a)=>{const w=(CREWSAY[lang]||CREWSAY.en)[k];return typeof w==="function"?w(...a):w;};
const crewName=o=>o[lang]||o.en;
function crewTell(L,k){const s=crewSt[L.id],b=s&&crewOf(L,s.b);if(!b)return;s.t=1;toast(sayAs(L.crew,crewWord(k,crewName(b.name))),3200);}
/* ---------- THE PAGE he shows you: a pack names it as a document whose build() is crewDoc("<lot id>") ----------
   The looks, each with one line on how it differs; a tap opens one on its own; nothing starts before "Build this one". */
function crewDoc(lotId){const L=crewLot(lotId),v=crewView;crewView=null;if(!L)return [{p:crewWord("none")}];
  const s=crewSt[L.id],now=s?crewOf(L,s.b):null,up=!!crewStands(L),offered=L.builds.map(crewBuild).filter(b=>b&&!b.retired);
  const go=(id,mine)=>{crewView=id?{lot:L.id,id,mine:!!mine}:null;const fs=wasFs;docOpen(docCur,docBack);wasFs=wasFs||fs;crewFocus();};   /* the full screen he came from is still owed to him */
  const flat=camMode!=="3d"?[{note:crewWord("flat")}]:[];
  if(v&&v.lot===L.id){const b=offered.find(q=>q.id===v.id);
    if(b)return [{h:crewName(b.name)},{p:crewName(b.tell)}].concat(v.mine?[{note:crewWord("mine")}]:[],
      up&&now&&now.id===b.id?[{note:crewWord("that")}]:[{btn:crewWord("build"),run:()=>{const r=crewPick(L.id,b.id);$("docClose").click();
        if(r===true)crewTell(L,"here");else if(r==="waiting")toast(sayAs(L.crew,crewWord("wait")),3600);}}],[{btn:crewWord("back"),run:()=>go(null)}],flat);}
  const say=!s?crewWord("empty"):!now?crewWord("gone"):crewWord(up?"now":"waiting",crewName(now.name));
  return [{p:say}].concat(offered.length?[{grid:offered.map(b=>({label:crewName(b.name),sub:crewName(b.tell),aria:crewName(b.name)+". "+crewName(b.tell),on:!!now&&now.id===b.id,run:()=>go(b.id)}))},
    {btn:crewWord("choose"),run:()=>{const o=offered.filter(b=>!now||b.id!==now.id),b=DICE.pick("world",o.length?o:offered);go(b.id,true);}}]:[],
    s?[{btn:crewWord("clear"),run:()=>{crewClear(L.id);go(null);}}]:[],flat);}
/* the page drawn again in place: the keyboard's place goes to its first button, not back to the top of the game */
function crewFocus(){const b=$("docBody").querySelector("button");if(b)try{b.focus({preventScroll:true});}catch(e){}}
/* ---------- IN 3D: one mesh a lot, and only that mesh swapped when what the lot shows changes ----------
   Called every frame the 3D camera draws, after the scene is built or taken back out of the cache (engine3d.js, draw3d): each
   scene remembers which lots it shows and how, so one left standing elsewhere catches up on the first frame he is back. The old
   mesh goes as t3Reshape's does: taken out, disposed, its materials off the time of day's list. */
function t3CrewSync(){const g=T3.group;if(!g)return;const had=g.userData.crewAt||(g.userData.crewAt=Object.create(null));
  CREW.lots.forEach(L=>{if(L.world!==world)return;const up=CREW.up[L.id],want=up?up.key:"",old=had[L.id];if((old?old.key:"")===want)return;
    if(old&&old.mesh)t3CrewOut(g,old.mesh);
    if(!want){delete had[L.id];T3.nearKey="";return;}
    let m=null;try{const at={world:L.world,x:L.x,y:L.y};m=t3MeshOf(up.parts,{crew:L.id},at);m.t3Hide=t3HideOf(up.parts);
      m.traverse(o=>{if(o.material)o.material.color.copy(T3.tint);});g.add(m);}catch(e){t3Note("crew "+L.id,e);}
    had[L.id]={key:want,mesh:m};T3.nearKey="";});}   /* what hides him from the camera is worked out again */
function t3CrewOut(g,m){const mats=[],u=m.userData;m.traverse(o=>{if(o.material)mats.push(o.material);});
  [u.solid3,u.glass3].forEach(q=>{if(q&&mats.indexOf(q)<0){q.dispose();mats.push(q);}});   /* the one of its two it was not wearing */
  T3.near=(T3.near||[]).filter(q=>q.o!==m);g.remove(m);t3Dispose(m);
  mats.forEach(q=>{const i=T3.tintables.indexOf(q);if(i>=0)T3.tintables.splice(i,1);});}
/* ---------- AT LOAD ---------- */
function crewBoot(){let r;try{r=crewFaults(CREWLOTS,typeof CREWBUILDS==="undefined"?undefined:CREWBUILDS,crewLand());}
  catch(e){r={lots:[],builds:[],said:[{rule:"kind",msg:"CREWLOTS could not be read"}]};}
  CREW.lots=Object.freeze(r.lots);CREW.builds=Object.freeze(r.builds);CREW.said=Object.freeze(r.said);
  if(r.lots.length)SOLID.add(STRUCTG);
  r.said.forEach(f=>mqwarn("crew",f.rule+": "+f.msg,true));}
crewBoot();
