/* ═══════════ A MOMENT TO DECIDE (mq-v396) ═══════════
   A pack may declare MOMENTS: something happens in one of its rooms at a time on a clock, somebody says so in a language the player
   is learning, and he chooses what to do. The page stands beside the room (engine/kitchen-room.js, grep "A PAGE THAT ASKS"), and
   the room shows what came of it: who went where, and what is burned. One press goes back, and he chooses again.

   This file is written by engine/boot.js after engine/lines.js, and ONLY when a pack declares both LINES and MOMENTS. A pack that
   declares neither, or one of them, loads nothing of it. Nothing here is kept: not in the save, not on the device.

     const MOMENTS={v:1,list:[{id:"toaster",world:"bakery",learn:"ja",start:"arrive",cast:{lamp:{en:"The lamp",es:"La lámpara"}},steps:[
       {id:"arrive",clock:"8:06",say:[["ana","you","toaster-broke"]],board:[["bread",{en:"4 minutes left",es:"faltan 4 minutos"}]],choices:[{to:"choose",act:{en:"Decide",es:"Decidir"}}]},
       {id:"choose",clock:"8:06",ask:{en:"What do you do?",es:"¿Qué haces?"},choices:[{to:"burned",say:["you","luis","fix-it"],act:{en:"Send Luis",es:"Mandar a Luis"}}, …]},
       {id:"burned",clock:"8:11",say:[["luis","you","it-burned"]],tell:{en:"…",es:"…"},show:["burned"],at:[["luis",5,4]],choices:[]}]}]};
     DOCS.toaster={title:{en:"The toaster",es:"El tostador"},beside:true,build:()=>momentDoc("toaster")};

   THE CLOCK IS WRITTEN, NEVER RUN: each step says its own time, and it is another only when the player presses a choice, or Back.
   He may take an hour. Each step also says the whole picture of its moment, so Back only shows the step before it: nothing is
   worked out backwards and nothing can be left over. No step is called right or wrong, and nothing is counted.
     say    who says which line to whom, in order: [who, to, line], `you` the player, a person of that room, or a name in `cast`
     board  words to learn that say how the room stands: [line, {en,es}]      ask, tell   his own language only: the question, what came of it
     at     who stands on another square than his own while this step is open: [who, x, y]
     show   what the room's own art shows, by a name in MOSHOWS; the art asks momentShows("burned") as it is drawn
     choices  none ends the event. One alone may have no line: that turns a page, and the clock, the people and the things stay as they are

   People are moved in how they are DRAWN and in nothing else (their fx, fy): the squares they shut, who can be talked to and what is
   walked are as they were, and with the page put away, however it went, everybody is where he was. After a choice they WALK to where the
   step has them (mq-v410; below, grep "THEY WALK THERE"), and the page never waits for them; Back puts everybody in place at once.

   CLOSED BY DEFAULT. Everything is read once, copied into plain frozen data and held to the rules below; a bad moment is refused
   alone, with one warning (CRIT moments: …), the first LNSAID of them and then how many more. The rules, by name:
     kind    not a plain object, list or word (a function, a getter, a class's object); a number anywhere but the two of a square, or
             one that is not whole; more of it than a moment can be; another format than v:1
     key     a key the lists below do not have                    id      not a plain short name, or used twice
     learn   not a language named in LNLEARN                      world   not a world this game lays
     who     somebody who is not there, has no name, speaks to himself, or cannot be moved (he walks about, or is there twice)
     line    not a sound line in the language learned; or, of two choices or more, one with none
     clock   not a time; one that runs back along a choice; a page turned that moves the clock, a person or a thing
     square  not open floor in that room, a doorway, or somebody else's          show    not one of MOSHOWS, or twice
     count   too many or too few                                  text    as a line's words are held (engine/lines.js)
     way     a choice that leads nowhere, a step nothing leads to, or a way that goes round and never ends
   Held by test/lib/moments.js. */
/* ---- moments-rules:begin ---- (from here to moments-rules:end nothing is read but what the functions are handed, and the rules of
   the lines, engine/lines.js) */
const MORULES=Object.freeze(["kind","key","id","learn","world","who","line","clock","square","show","count","text","way"]);
const MOKEYS=Object.freeze({all:["v","list"],moment:["id","world","learn","start","cast","note","steps"],step:["id","clock","ask","say","board","tell","show","at","choices"],choice:["to","say","act"]});
const MOMAX=Object.freeze({list:24,things:4000,deep:6,steps:48,choices:4,say:6,board:6,at:12,cast:6,tell:240,ask:80,act:80,note:160,more:60,name:24});
/* 48 steps is a scene of some 40 with room to spare; `things` is every word, list and number of it, and a full step of three choices is some 80 */
const MOSHOWS=Object.freeze(["burned","on-bench","bread-out","answered"]);   /* what a room's art may be asked to show; a new one is written here first */
/* a plain copy, frozen all the way down. Its own, and not the lines' (lnCopy), whose limits would refuse a sound moment and are not
   to be loosened for one: it is deeper, it is longer, and a whole number may stand in a square's two places and nowhere else */
const MOSQUARE=/^\.steps\.\d+\.at\.\d+\.[12]$/;
function moCopy(v,at,way,left,deep){
  if(--left.n<0||deep>MOMAX.deep||(Array.isArray(v)&&lnRead(v,"length",at)>left.n))lnNo("kind",at+way.slice(0,60)+" is too deep or too long");
  if(typeof v==="string")return v;
  if(typeof v==="number"&&MOSQUARE.test(way)){if(!Number.isInteger(v))lnNo("kind",at+way+" is "+lnShow(v)+", not a whole square");return v;}
  if(!v||typeof v!=="object")lnNo("kind",at+way.slice(0,60)+" is "+lnShow(v)+", not plain words");
  const list=Array.isArray(v),proto=Object.getPrototypeOf(v);
  if(!list&&proto!==Object.prototype&&proto!==null)lnNo("kind",at+way+" is not a plain object");
  const o=list?[]:Object.create(null);
  Reflect.ownKeys(v).forEach(k=>{if(list&&k==="length")return;
    if(typeof k!=="string"||k==="__proto__"||k==="constructor"||k==="prototype"||(list&&String(k>>>0)!==k)||!Object.prototype.propertyIsEnumerable.call(v,k))lnNo("kind",at+way+" says "+String(k).slice(0,24)+", which no plain data does");
    o[k]=moCopy(lnRead(v,k,at+way),at,way+"."+k.slice(0,24),left,deep+1);});
  if(list&&(v.length!==o.length||Object.keys(o).length!==o.length))lnNo("kind",at+way+" is a list with a gap");
  return Object.freeze(o);}
const moMin=c=>{const p=c.split(":");return p[0]*60+ +p[1];};
const moSame=(a,b)=>JSON.stringify([a.clock,[...(a.show||[])].sort(),[...(a.at||[])].map(q=>q.join()).sort()])===JSON.stringify([b.clock,[...(b.show||[])].sort(),[...(b.at||[])].map(q=>q.join()).sort()]);
/* `land` is what the rules may ask about the game: worlds (id to W and H), people ({world,x,y,who,still,named}), open(world,x,y) of the
   floor with nobody on it, and line, the sound lines by name */
function moOK(m,at,land){lnIs(m,at);lnOnly(m,MOKEYS.moment,at);const J=lnShow,has=(o,k)=>!!o&&typeof k==="string"&&Object.prototype.hasOwnProperty.call(o,k);
  if(!lnIdOK(m.id))lnNo("id",at+" has the id "+J(m.id)+", not a short plain name");
  if(LNLEARN.indexOf(m.learn)<0)lnNo("learn",at+" is in "+J(m.learn)+", not one of "+LNLEARN.join(", "));
  if(!has(land.worlds,m.world))lnNo("world",at+" is in the world "+J(m.world)+", which this game does not lay");
  const here=land.people.filter(p=>p.world===m.world),cast=m.cast===undefined?{}:lnIs(m.cast,at+"'s cast"),names=Object.keys(cast);
  if(names.length>MOMAX.cast)lnNo("count",at+" has "+names.length+" in its cast, and "+MOMAX.cast+" is the most");
  names.forEach(k=>{if(!lnIdOK(k))lnNo("id",at+"'s cast has "+J(k)+", not a short plain name");
    if(k==="you"||here.some(p=>p.who===k))lnNo("who",at+"'s cast names "+J(k)+", who is there already");lnWords(cast[k],MOMAX.name,at+"'s cast "+k);});
  if(m.note!==undefined)lnWords(m.note,MOMAX.note,at+"'s note");
  const line=(id,a)=>{const l=typeof id==="string"?land.line.get(id):null;if(!l)lnNo("line",a+" asks for the line "+J(id)+", which is not a sound one");if(l.learn!==m.learn)lnNo("line",a+" is in "+m.learn+", and its line "+l.id+" is in "+l.learn);};
  const who=(k,a)=>{if(k==="you"||has(cast,k))return;const p=here.find(q=>q.who===k);if(!p)lnNo("who",a+" names "+J(k)+", who is not in the room");if(!p.named)lnNo("who",a+" names "+J(k)+", who has no name in both languages");};
  const said=(s,a)=>{if(lnIsList(s,a).length!==3)lnNo("count",a+" says "+s.length+" things, and it is who, to whom and which line");who(s[0],a);who(s[1],a);if(s[0]===s[1])lnNo("who",a+" has "+J(s[0])+" speaking to nobody else");line(s[2],a);};
  const few=(v,most,a)=>{if(v===undefined)return [];if(lnIsList(v,a).length>most)lnNo("count",a+" has "+v.length+", and "+most+" is the most");return v;};
  const by=new Map();if(few(lnIsList(m.steps,at+"'s steps"),MOMAX.steps,at+"'s steps").length<1)lnNo("count",at+" has no steps");
  m.steps.forEach((s,i)=>{let a=at+" step "+(i+1);lnIs(s,a);lnOnly(s,MOKEYS.step,a);if(!lnIdOK(s.id))lnNo("id",a+" has the id "+J(s.id)+", not a short plain name");a=at+" step "+s.id;
    if(by.has(s.id))lnNo("id",at+" has two steps named "+s.id);by.set(s.id,s);
    if(typeof s.clock!=="string"||!/^([01]?\d|2[0-3]):[0-5]\d$/.test(s.clock))lnNo("clock",a+" has the time "+J(s.clock)+", and a time is written as 8:06");
    if(s.ask!==undefined)lnWords(s.ask,MOMAX.ask,a+"'s question");if(s.tell!==undefined)lnWords(s.tell,MOMAX.tell,a+"'s words");
    few(s.say,MOMAX.say,a+"'s say").forEach((q,k)=>said(q,a+" line "+(k+1)));
    few(s.board,MOMAX.board,a+"'s board").forEach((q,k)=>{const b=a+" board "+(k+1);if(lnIsList(q,b).length!==2)lnNo("count",b+" says "+q.length+" things, and it is a line and how it stands");line(q[0],b);lnWords(q[1],MOMAX.more,b);});
    few(s.show,1e3,a+"'s show").forEach((k,n)=>{if(typeof k!=="string"||MOSHOWS.indexOf(k)<0)lnNo("show",a+" shows "+J(k)+", not one of "+MOSHOWS.join(", "));if(s.show.indexOf(k)!==n)lnNo("show",a+" shows "+k+" twice");});
    const to=new Map();few(s.at,MOMAX.at,a+"'s at").forEach((q,k)=>{const b=a+" place "+(k+1);if(lnIsList(q,b).length!==3)lnNo("count",b+" says "+q.length+" things, and it is who, and a square's two numbers");
      if(typeof q[1]!=="number"||typeof q[2]!=="number")lnNo("kind",b+" has the square "+lnShow(q[1])+", "+lnShow(q[2])+", and a square is two numbers");
      const p=here.filter(z=>z.who===q[0]);if(!p.length)lnNo("who",b+" moves "+J(q[0])+", who does not stand in the room");if(p.length>1)lnNo("who",b+" moves "+J(q[0])+", who is there "+p.length+" times");
      if(!p[0].still)lnNo("who",b+" moves "+J(q[0])+", who walks about by himself");if(to.has(q[0]))lnNo("who",b+" moves "+J(q[0])+" a second time");to.set(q[0],q[1]+","+q[2]);
      const w=land.worlds[m.world],sq="("+q[1]+","+q[2]+")";if(q[1]<0||q[2]<0||q[1]>=w.W||q[2]>=w.H||!land.open(m.world,q[1],q[2]))lnNo("square",b+" stands "+q[0]+" at "+sq+", which is not open floor");});
    const full=new Map();here.filter(p=>p.still&&!to.has(p.who)).forEach(p=>full.set(p.x+","+p.y,p.who));
    to.forEach((sq,k)=>{if(full.has(sq))lnNo("square",a+" stands "+k+" at ("+sq+"), where "+full.get(sq)+" is");full.set(sq,k);});
    const C=lnIsList(s.choices,a+"'s choices");if(C.length>MOMAX.choices)lnNo("count",a+" has "+C.length+" choices, and "+MOMAX.choices+" is the most");
    C.forEach((c,k)=>{const b=a+" choice "+(k+1);lnIs(c,b);lnOnly(c,MOKEYS.choice,b);if(c.act===undefined)lnNo("text",b+" does not say what is done");lnWords(c.act,MOMAX.act,b+"'s button");
      if(c.say!==undefined)said(c.say,b);else if(C.length>1)lnNo("line",b+" has no line, and it is one of "+C.length);});
    if(!C.length&&!few(s.say,MOMAX.say,a).length&&!few(s.board,MOMAX.board,a).length&&s.tell===undefined)lnNo("count",a+" has nothing on it");});
  /* the ways through: each leads on, none goes round, every step is on one, and time never runs back */
  if(!by.has(m.start))lnNo("way",at+" starts at "+J(m.start)+", which is not one of its steps");
  m.steps.forEach(s=>s.choices.forEach(c=>{if(!by.has(c.to))lnNo("way",at+" step "+s.id+" leads to "+J(c.to)+", which is not one of its steps");}));
  const done=new Set(),on=new Set(),walk=id=>{if(done.has(id))return;if(on.has(id))lnNo("way",at+" goes round by the step "+id+" and never ends");on.add(id);by.get(id).choices.forEach(c=>walk(c.to));on.delete(id);done.add(id);};walk(m.start);
  m.steps.forEach(s=>{if(!done.has(s.id))lnNo("way",at+" step "+s.id+" is not on any way");s.choices.forEach(c=>{const t=by.get(c.to);
    if(moMin(t.clock)<moMin(s.clock))lnNo("clock",at+" goes from "+s.clock+" back to "+t.clock+" by a choice of step "+s.id);
    if(c.say===undefined&&!moSame(s,t))lnNo("clock",at+" step "+s.id+" only turns the page to "+t.id+", and the clock, the people or what is shown is not the same there");});});}
/* THE WHOLE DECLARATION: what is sound, frozen, and what was refused, each said once */
function moFaults(D,land){const out={list:[],said:[]},had=new Set();
  const ask=(f,at)=>{try{return f();}catch(e){out.said.push(e===lnWhy?e:{rule:"kind",msg:at+" could not be read"});return null;}};
  const list=ask(()=>{lnIs(D,"MOMENTS");const v=lnRead(D,"v","MOMENTS");if(v!==1)lnNo("kind","MOMENTS has v "+lnShow(v)+", and the format is 1");return lnIsList(lnRead(D,"list","MOMENTS"),"MOMENTS.list");},"MOMENTS");
  if(!list)return out;
  ask(()=>lnOnly(D,MOKEYS.all,"MOMENTS"),"MOMENTS");
  const n=ask(()=>lnRead(list,"length","MOMENTS.list"),"MOMENTS.list");if(n>MOMAX.list)ask(()=>lnNo("count","there are "+n+" moments, and only the first "+MOMAX.list+" are read"));
  for(let i=0;i<Math.min(n,MOMAX.list);i++){let at="moment "+(i+1);
    try{const w=lnRead(list,i,at),d=w&&typeof w==="object"?Object.getOwnPropertyDescriptor(w,"id"):null;if(d&&typeof d.value==="string")at="moment "+(d.value.length>24?d.value.slice(0,24)+"…":d.value);}catch(e){}
    const ok=ask(()=>{const o=moCopy(lnRead(list,i,at),at,"",{n:MOMAX.things},0);moOK(o,at,land);if(had.has(o.id))lnNo("id","two moments are named "+o.id+", and only the first is read");had.add(o.id);return o;},at);if(ok)out.list.push(ok);}
  if(out.said.length>LNSAID)out.said.push({rule:"count",msg:"and "+(out.said.splice(LNSAID).length)+" more, not said one by one"});
  return out;}
/* ---- moments-rules:end ---- */

/* what the rules ask of the game. Open floor is a square a person could stand on with nobody on it: read off the map's own letter
   where somebody stands now, for his square is shut only by him; and never a doorway */
const MOLAND={worlds:WORLDS,line:new Map(LN.lines.map(l=>[l.id,l])),
  people:[].concat(...Object.keys(WORLDS).map(id=>WORLDS[id].npcs.map(n=>({world:id,x:n.x,y:n.y,who:n.npc,still:!wanders(n),named:!!(CHILLN[n.npc]||NPCN.en[n.npc]&&NPCN.es[n.npc])})))),
  open:(id,x,y)=>{const w=WORLDS[id],c=w&&w.rows[y]&&w.rows[y][x];return !!c&&!shutToPeople(c)&&(!isSolidAt(id,x,y)||w.npcs.some(n=>n.x===x&&n.y===y))&&!portalsOf(id).some(d=>d.x===x&&d.y===y);}};
/* `now`, while a moment's page is open: the moment, the steps walked to where he is, its box, where everybody he may see moved was, and
   `at`, where on the screen the press that turned to this step was (ONE PRESS, ONE STEP, at the foot) */
const MO=(()=>{const r=moFaults(MOMENTS,MOLAND),by=Object.create(null);r.list.forEach(m=>{by[m.id]=m;});r.said.forEach(s=>mqwarn("moments",s.rule+": "+s.msg,true));return {list:r.list,said:r.said,by,now:null};})();
/* asked by a room's own art as it is drawn: is this shown now? Only in the moment's own room */
const momentShows=k=>!!MO.now&&MO.now.m.world===world&&MO.now.show.indexOf(k)>=0;

/* ---- what the player reads, in his own language ---- */
const MOSAY=Object.freeze({
  en:{you:"You",toYou:"you",to:" to ",page:"Back one page",back:c=>"Go back to "+c+" and choose again",start:"Back to the start",lost:"There is nothing to decide here right now."},
  es:{you:"Tú",toYou:"ti",to:" a ",page:"Una página atrás",back:c=>"Volver "+(/^0?1:/.test(c)?"a la ":"a las ")+c+" y elegir otra vez",start:"Volver al principio",lost:"Por ahora no hay nada que decidir aquí."}});
const moName=(m,k)=>m.cast&&m.cast[k]?m.cast[k][lnTongue()]:npcName(k).split(" ·")[0];
const moWho=(m,q)=>{const S=MOSAY[lnTongue()];return (q[0]==="you"?S.you:moName(m,q[0]))+S.to+(q[1]==="you"?S.toYou:moName(m,q[1]));};
const moStep=id=>MO.now.m.steps.find(s=>s.id===id);

/* ---- THE ROOM SHOWS THE STEP ---- everybody back where he was, then whoever this step moves. A square the player stands on, or that
   has been shut or taken since, is left alone, and he stands on the nearest free one: nobody is ever drawn on anybody */
const moAt=n=>[Math.round(n.fx===undefined?n.x:n.fx),Math.round(n.fy===undefined?n.y:n.fy)];
function moBack(){MO.now.kept.forEach(k=>{k.go=null;delete k.n.go;if(k.fx===undefined)delete k.n.fx;else k.n.fx=k.fx;if(k.fy===undefined)delete k.n.fy;else k.n.fy=k.fy;});}
function moShow(show){const was=MO.now.show;MO.now.show=show;if(was.join()!==show.join()&&typeof t3Invalidate==="function")t3Invalidate();}   /* the room's shapes are built again only where what it shows is another */
function moPlace(s,walk){const N=MO.now,id=N.m.world,w=WORLDS[id],at=s.at||[],wait=new Set(at.map(a=>a[0])),from=walk&&moSeen()?N.kept.map(k=>({k,x:k.n.fx,y:k.n.fy,go:k.go})):[];moBack();
  const free=(x,y)=>MOLAND.open(id,x,y)&&!(world===id&&(px===x&&py===y||Math.round(fx)===x&&Math.round(fy)===y))&&!w.npcs.some(n=>!wait.has(n.npc)&&moAt(n).join()===x+","+y);
  at.forEach(a=>{const k=N.kept.find(q=>q.n.npc===a[0]);wait.delete(a[0]);if(!k)return;let to=null;
    for(let r=0;r<4&&!to;r++)for(let dy=-r;dy<=r&&!to;dy++)for(let dx=-r;dx<=r&&!to;dx++)if(Math.abs(dx)+Math.abs(dy)===r&&free(a[1]+dx,a[2]+dy))to=[a[1]+dx,a[2]+dy];
    if(to){k.n.fx=to[0];k.n.fy=to[1];}});
  moSend(from);moShow(s.show||[]);}

/* ---- THEY WALK THERE (mq-v410) ---- moPlace has put everybody where the step has him, as it always did, and that is where he ends: these
   take whoever stood elsewhere back to where he was seen, and he goes there on foot, square by square, by the engine's one way-finder
   (bfsStep) and at a neighbour's pace (WANDER_MS), over open floor, round the player and round whoever stands or steps there. He looks
   again at every square, so a choice pressed meanwhile only gives him another end, from the square he is stepping on to. Only where he is
   seen: in the room the player is in, beside the page, and not for somebody who asks for less movement. Where each stands on
   the square the other is going to (two neighbours who change places, or more in a ring), one steps aside, lets the next by and goes on
   (moAside). One with no way, or in whose way somebody stays (two in a lane, face to face, with nowhere to step aside), or who has walked
   further than twice the room's width and depth, is put there as he was before there was a walk.
     k.go    {end: where he ends (his fx and fy as moPlace left them, and the square), sq: the square he is on, to: the one he is stepping on to,
             or null, t: how much of that step, wait: how long he has stood, far: squares walked, by: the square he stepped aside from, till somebody takes it}
     n.go    the way he faces while he steps, [dx,dy], for the camera (engine/engine3d.js, t3StepOf). Nobody has one who is not walking */
const MOWAIT=6*WANDER_MS;
const moSeen=()=>MO.now.m.world===world&&kitBeside()&&!bodyStill();
function moSend(from){from.forEach(({k,x,y,go})=>{const n=k.n,sq=go?go.to||go.sq:[Math.round(x===undefined?n.x:x),Math.round(y===undefined?n.y:y)],end={fx:n.fx,fy:n.fy,sq:moAt(n)};
    if(sq.join()===end.sq.join()&&!(go&&go.to))return;
    k.go={end,sq:go?go.sq:sq,to:go?go.to:null,t:go?go.t:0,wait:0,far:0};});
  if(from.length)moWalk(0);}
function moEnd(k){const n=k.n,e=k.go.end;k.go=null;delete n.go;if(e.fx===undefined)delete n.fx;else n.fx=e.fx;if(e.fy===undefined)delete n.fy;else n.fy=e.fy;}
/* somebody else on this square, or stepping on to it or off it? `past` are not asked */
const moTaken=(k,x,y,past)=>WORLDS[MO.now.m.world].npcs.some(n=>{if(n===k.n)return false;const o=MO.now.kept.find(q=>q.n===n),g=o&&o.go;if(o&&past&&past.has(o))return false;
  return (g?[g.sq,...(g.to?[g.to]:[])]:[moAt(n)]).some(q=>q[0]===x&&q[1]===y);});
const moClosed=(k,x,y,past)=>!MOLAND.open(MO.now.m.world,x,y)||px===x&&py===y||Math.round(fx)===x&&Math.round(fy)===y||moTaken(k,x,y,past);
const moWay=(k,[x,y],shut)=>bfsStep({world:MO.now.m.world,x,y},k.go.end.sq[0],k.go.end.sq[1],shut);
function moNext(k,past){const g=k.go,shut=(x,y)=>moClosed(k,x,y,past),d=moWay(k,g.sq,shut);
  if(!d)return null;const to=[g.sq[0]+d[0],g.sq[1]+d[1]];return shut(...to)?null:to;}
/* he cannot step because somebody stands where he ends, who cannot because of the next, and so round to himself: the free square beside him
   with the shortest way to his end round all their squares. Null where they do not stand so, or there is no such square */
function moAside(k,walkers){const ring=[k];for(;;){const e=ring[ring.length-1].go.end.sq.join(),o=MO.now.kept.find(q=>q.go&&!q.go.to&&q.go.sq.join()===e);if(!o||o!==k&&(ring.includes(o)||moNext(o)))return null;if(o===k)break;ring.push(o);}
  const [x,y]=k.go.sq,theirs=new Set(ring.map(q=>q.go.sq.join())),shut=(a,b)=>theirs.has(a+","+b)||moClosed(k,a,b,walkers),end=k.go.end.sq.join();
  const long=q=>{let n=0;for(;q.join()!==end;n++){const d=moWay(k,q,shut);if(!d)return Infinity;q=[q[0]+d[0],q[1]+d[1]];}return n;};
  let to=null,least=Infinity;[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].forEach(q=>{const n=moClosed(k,...q)?Infinity:long(q);if(n<least){least=n;to=q;}});return to;}
/* the game's own frames hand it their time (engine/engine.js, loop), so whatever stops the world stops them too */
function momentWalk(dt){moWalk(dt);}
function moWalk(dt){const N=MO.now,on=N?N.kept.filter(k=>k.go):[];if(!on.length)return;if(!moSeen()){on.forEach(moEnd);return;}
  const w=WORLDS[N.m.world],most=2*(w.W+w.H),walkers=new Set(on);
  on.forEach(k=>{const g=k.go;if(g.to){g.t+=dt/WANDER_MS;if(g.t>=1){g.sq=g.to;g.to=null;g.t-=1;g.far++;}}
    if(!g.to){if(g.sq.join()===g.end.sq.join()){moEnd(k);return;}
      if(g.by&&moTaken(k,...g.by))g.by=null;
      g.to=g.far>most||g.by?null:moNext(k);if(!g.to&&!g.by&&g.far<=most&&(g.to=moAside(k,walkers)))g.by=g.sq;if(g.to)g.wait=0;else{g.t=0;g.wait=g.far>most||!moNext(k,walkers)?MOWAIT:g.wait+dt;}}
    const n=k.n,d=g.to&&[g.to[0]-g.sq[0],g.to[1]-g.sq[1]];n.go=d;n.fx=g.sq[0]+(d?d[0]*g.t:0);n.fy=g.sq[1]+(d?d[1]*g.t:0);});
  /* those who have waited long enough are put there together, but for one whose square somebody else is still on */
  const put=new Set(on.filter(k=>k.go&&k.go.wait>=MOWAIT));for(let n=-1;n!==put.size;){n=put.size;put.forEach(k=>{if(moTaken(k,...k.go.end.sq,put))put.delete(k);});}
  put.forEach(moEnd);}

/* ---- THE PAGE ---- one step at a time, built again at each: its time and question, who says what, how the room stands, what came of
   it, the choices, and the way back. Where the choices are, the way back stands beside the time, so all of them fit in view */
const moKey=(txt,css,run)=>{const b=lnEl("button",Object.assign({width:"auto",margin:"0",minHeight:"44px",fontSize:"13.5px",lineHeight:"1.25",padding:"5px 12px"},css),txt);b.type="button";b.className="dbtn";b.addEventListener("click",run);return b;};
/* TO BUILD (mq-v411). THE LINE HE CHOSE, on the page that says what came of it. Called by moDraw once the step's time stands, with `add`, which puts a
   box on the page in its order. It must do nothing while learning is off (lnLearning, engine/lines.js), on the first page, or after a choice with
   no line: that page is then exactly what it was. Otherwise it puts the chosen line there, before what anybody says next: a box marked `data-chosen`,
   and in it lnSmall with who says it to whom (moWho), which stands the button to its pieces beside it by itself. It says neither right nor wrong.
   Two choices of a step may lead to the same step, so the steps walked to (`MO.now.trail`) do not say which was pressed: keep the presses beside them, one
   for each step but the first (`MO.now.took`, a choice's place in its step's list), taken off with the step by Back and by the start; and where learning turned
   off keeps a scene's place (lrWhere, lrKeep and learnTrail, engine/learn.js), keep them with it. `trail` stays a plain list of steps' names. */
function moChosen(add){}
/* `how` the people come to stand as the step says: walking there (a choice), at once (it opens, or back), or as they are (the same step written again) */
function moDraw(focus,how){const N=MO.now,m=N.m,L=lnTongue(),S=MOSAY[L],s=moStep(N.trail[N.trail.length-1]),box=N.box,face="'IBM Plex Sans',sans-serif";if(how!=="as they are")moPlace(s,how==="walking");
  /* the sentence for a device with no voice is asked for first, so that it is the page's and no card's, and stands last */
  const quiet=lnEl("div",{fontSize:"12.5px",lineHeight:"1.35"});box.replaceChildren(quiet);lnPut({box:quiet,learn:m.learn,show:(voice,alone)=>{const n=alone?lnNote(m.learn):null;if(n)Object.assign(n.style,{margin:"4px 0 0",padding:"4px 8px",fontSize:"12px",lineHeight:"1.35"});quiet.replaceChildren(...(n?[n]:[]));}});
  const add=e=>{box.insertBefore(e,quiet);return e;},cards=s.choices.some(c=>c.say),row=lnEl("div",{display:"flex",flexWrap:"wrap",gap:"6px",alignItems:"center",marginBottom:"6px"});
  const head=lnEl("h3",{flex:"1 1 200px",margin:"0",padding:"0 4px",borderRadius:"6px",fontSize:"15px",lineHeight:"1.35",fontWeight:"600",fontFamily:face},s.clock+(s.ask?" \u00b7 "+s.ask[L]:""));head.tabIndex=-1;head.dataset.clock=s.clock;row.append(head);add(row);moChosen(add);
  (s.say||[]).forEach(q=>lnSmall(add(lnEl("div",{margin:"0 0 8px"})),LN.by[q[2]],{who:moWho(m,q)}));
  if(s.board&&s.board.length){const b=add(lnEl("div",{margin:"0 0 8px",borderTop:"1px solid rgba(127,127,127,.35)"}));s.board.forEach(q=>{const c=lnEl("div",{padding:"4px 0",borderBottom:"1px solid rgba(127,127,127,.35)"});b.append(c);lnSmall(c,LN.by[q[0]],{word:true,more:q[1][L]});});}
  if(s.tell){const p=add(lnEl("p",{margin:"0 0 10px",fontSize:"14.5px",lineHeight:"1.45",fontFamily:face},s.tell[L]));p.dataset.tell="";}
  s.choices.forEach(c=>{const go=()=>{N.trail.push(c.to);moTurn("walking");};let b;
    if(c.say){const card=add(lnEl("div",{margin:"0 0 5px",padding:"4px 9px 7px",border:"1px solid rgba(127,127,127,.45)",borderRadius:"12px"}));card.dataset.choice="";lnSmall(card,LN.by[c.say[2]],{who:moWho(m,c.say),act:c.act[L],run:go});b=card.querySelector("[data-act]");}
    else b=add(moKey(c.act[L],{width:"100%",fontSize:"14.5px",marginBottom:"6px"},go));b.dataset.go=c.to;if(!c.say)b.dataset.turn="";});
  if(N.trail.length>1){const was=moStep(N.trail[N.trail.length-2]),pale={background:"transparent",color:"inherit"},to=cards?row:add(lnEl("div",{display:"flex",flexWrap:"wrap",gap:"8px"})),wide=cards?{}:{flex:"1 1 180px"};
    const one=moKey(was.clock===s.clock?S.page:S.back(was.clock),Object.assign({},wide,cards?pale:{}),()=>{N.trail.pop();moTurn();});one.dataset.back="one";to.append(one);
    if(N.trail.length>2){const all=moKey(S.start,Object.assign({},wide,pale),()=>{N.trail.length=1;moTurn();});all.dataset.back="start";to.append(all);}}
  if(m.note&&N.trail.length===1){const p=add(lnEl("p",{margin:"4px 0 0",fontSize:"12.5px",lineHeight:"1.35",opacity:".8",fontFamily:face},m.note[L]));p.dataset.note="";}
  if(focus)head.focus({preventScroll:true});}
/* a choice, or back: the voice stops, the step is shown from its top, and the keyboard is on its time */
function moTurn(how){lnStop();moDraw(true,how);const sc=$("paperScroll");if(sc)sc.scrollTop=0;}
const moBar=off=>["docCopy","docDl"].forEach(i=>{if($(i))$(i).hidden=off;});   /* Copy and Download write a page's words, and these are not written there */
/* it opens at its start; one left in the middle because learning was turned off opens where it was left, once (engine/learn.js, learnTrail) */
function moOpen(box,m){if(MO.now)moShut();const w=WORLDS[m.world],ids=new Set([].concat(...m.steps.map(s=>(s.at||[]).map(a=>a[0]))));
  MO.now={m,trail:(typeof learnTrail==="function"&&learnTrail(m.id))||[m.start],box,show:[],at:null,kept:w.npcs.filter(n=>ids.has(n.npc)).map(n=>({n,fx:n.fx,fy:n.fy}))};moBar(true);moDraw(true);}
/* the page is away, whichever way it went: everybody and everything as it was */
function moShut(){if(!MO.now)return;moBack();moShow([]);MO.now=null;moBar(false);}
/* the page a pack hands the reader. Built here and not shown yet, so asking for it moves nobody */
function momentDoc(id){const m=typeof id==="string"&&MO.by[id];if(!m){mqwarn("moments","id: a page asks for the moment "+lnShow(id)+", which is not there",true);return [{note:MOSAY[lnTongue()].lost}];}
  return [{node:box=>moOpen(box,m)}];}
/* THE LANGUAGE CHANGED WHILE IT IS OPEN (applyLang): the same step in the other one, and the clock where it was. The keyboard goes to
   the step's time, but for somebody whose keys are on a button of a panel, which is where he changed it */
function momentTongue(){if(!MO.now)return;lnStop();const a=document.activeElement,away=a&&a!==document.body&&!MO.now.box.contains(a);$("docTitle").textContent=docTitle(docCur);moDraw(!away,"as they are");}
(()=>{const R=$("reader"),B=$("docBody"),see=new MutationObserver(()=>{if(MO.now&&(R.hidden||!MO.now.box.isConnected))moShut();});
  /* ONE PRESS, ONE STEP. A page is turned under the mouse, and the second click of a double click would land on whatever the new one has
     put there: a choice he never read. So the second is no press, on a choice, a way back or Close. The browser counts a quick one
     (detail); a slow one it does not, so a click in the very place of the press that turned to this step is let pass by once, and
     only where the mouse has not been moved since. The next is his, wherever it is, and so is any key. A button that only turns a page
     may be pressed slowly in one place again and again: the clock stands still there. Listen is not asked: its second tap is Slower */
  const far=(a,e)=>Math.abs(e.clientX-a[0])>12||Math.abs(e.clientY-a[1])>12;
  if(R)R.addEventListener("click",e=>{const N=MO.now,b=N&&e.target.closest("[data-go],[data-back],#docClose");if(!b)return;
    const second=e.detail>1||e.detail===1&&!!N.at&&!far(N.at,e)&&b.dataset.turn===undefined;
    N.at=second||!e.detail?null:[e.clientX,e.clientY];if(second){e.preventDefault();e.stopPropagation();}},true);
  document.addEventListener("pointermove",e=>{const N=MO.now;if(N&&N.at&&far(N.at,e))N.at=null;});
  if(R)see.observe(R,{attributes:true,attributeFilter:["hidden"]});if(B)see.observe(B,{childList:true});})();
