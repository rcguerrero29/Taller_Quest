/* =========================================================
   MERIDIAN QUEST ENGINE — renderer, movement, portals, saves,
   validators, animals, themes, admin tools, the NET seam.
   Game data lives in content/<game>/ (strings, quests, npcs,
   maps, config), loaded BEFORE this file. A new gifted game is
   a new content folder — this file stays untouched.
   ========================================================= */
/* storage prefix — every localStorage key the engine touches goes through SK(). A pack may
   declare STOREPFX so two packs on one origin keep separate saves (GitHub Pages serves every
   project site on an account from ONE origin, and localStorage is per-origin, not per-path).
   Default "mq": Meridian's keys are unchanged, byte for byte. Guarded by the smoke suite:
   no literal key may remain in engine/. */
const SK=k=>((typeof STOREPFX==="string"&&STOREPFX)||"mq")+k;
/* ---------- THE LOG (#8, IDEAS §15.5 — asked for: lean, and small on storage) ----------
   What went wrong, kept small: thirty entries under the pack's prefix, one per kind|message
   with a count and a last-seen instead of N copies, a 16 KB ceiling (halved once if crossed),
   private mode tolerated. `crit` marks what must be discussed sooner than later — a refused
   build, a portal to nowhere, an uncaught error — and El Portero and the teller print those in
   red. Never a player's free text: only the engine's own messages reach here. */
const LOGN=30,LOGKB=16*1024;let mqLog=[];
try{mqLog=JSON.parse(localStorage.getItem(SK("log"))||"[]");if(!Array.isArray(mqLog))mqLog=[];}catch(e){mqLog=[];}
function mqwarn(kind,msg,crit){const m=String(msg||"?").slice(0,160),key=kind+"|"+m,now=Date.now();
  let e=mqLog.find(x=>x.key===key);
  if(e){e.n++;e.at=now;if(crit)e.crit=true;}
  else{e={key,kind,msg:m,n:1,at:now,crit:!!crit,v:typeof GAMEV==="string"?GAMEV:""};mqLog.push(e);if(mqLog.length>LOGN)mqLog.shift();}
  try{let j=JSON.stringify(mqLog);if(j.length>LOGKB){mqLog=mqLog.slice(-Math.floor(LOGN/2));j=JSON.stringify(mqLog);}localStorage.setItem(SK("log"),j);}catch(err){}
  console.warn((crit?"CRIT ":"")+kind+": "+m);}
/* ---------- EVERY WRITE GOES THROUGH HERE, AND A FAILED ONE IS NOT SILENT (2026-09-16) ----------
   The owner asked how to stop the save failing silently. It was nineteen copies of
   `try{localStorage.setItem(...)}catch(e){}` — so when the device ran out of room the game went on
   playing perfectly and simply stopped remembering, with no error, no warning, and nothing in the
   log. A player would close the tab and find their afternoon gone. This is the shape `docs/GAUGE.md`
   calls a silent zero, in the one place where the thing lost belongs to a person.

   Three things a swallowed catch cannot do, and this does:

   1 · IT TELLS THE DIFFERENCE. Out of room is not the same failure as a browser refusing storage in
       a private window. The first is the player's disk and can be recovered from; the second is a
       setting and cannot. They need different sentences and only one of them is alarming.
   2 · IT RECOVERS FIRST. When the disk is full the engine's own diagnostics are the first thing to
       go — sixteen kilobytes of our notes about ourselves are never worth somebody's progress. The
       log is dropped and the write is retried ONCE before anybody is told anything.
   3 · IT SAYS SO, AND THEN STOPS SAYING SO. A critical write that fails puts a line on screen in
       the player's own language, at most once every three minutes, and says the one thing that
       matters: *what you do now is not being kept.* And when a later write succeeds, it says that
       too — because "it is working again" is information, and a game that only ever reports bad
       news teaches people to ignore it.

   mqwarn's own write stays raw and out of this, or a full disk would recurse.  */
let storeBad=false, storeToldAt=0;
/* `T` is a `const` three thousand lines below this one, and a `const` read before its line runs
   throws ReferenceError — `typeof` included, which is the half of the temporal dead zone people
   forget. A write during early boot would therefore throw INSIDE the handler for a failed write,
   the throw would escape the catch, and "the save failed quietly" would become "the game died
   while telling you the save failed". So the words are fetched defensively, and a pack that has
   not booted yet simply has none yet. */
function saveWords(){try{return (T().save)||{};}catch(e){return {};}}
function mqStore(k,v,critical){
  const ok=()=>{                                  /* one success path, however we got here */
    if(storeBad){storeBad=false;
      if(critical&&typeof toast==="function"){const t=saveWords();if(t.back)toast(t.back,4200);}}
    return true;
  };
  try{
    localStorage.setItem(k,v);
    return ok();
  }catch(e){
    const full=!!e&&(e.name==="QuotaExceededError"||e.name==="NS_ERROR_DOM_QUOTA_REACHED"
                     ||e.code===22||e.code===1014);
    if(full&&k!==SK("log")&&mqLog.length){        /* our notes go before their afternoon does */
      try{localStorage.removeItem(SK("log"));mqLog=[];localStorage.setItem(k,v);
        mqwarn("store","dropped the log to make room for "+k,true);return ok();}catch(e2){}
    }
    storeBad=true;
    mqwarn("store",(full?"full":"refused")+" "+k,!!critical);
    if(critical)storeTell(full);
    return false;
  }
}
/* THE ENGINE CARRIES WORDS HERE, WHICH IT ALMOST NEVER DOES, and the gauge is why.
   Every string a player reads belongs to the pack — that is this engine's whole bargain. But
   `node test/gauge.js` went red the moment this was written: a five-tile world that declares no
   `save` strings got a silent save back, because there was nothing to say. **A pack forgetting a
   word must not be able to reinstate the bug.** So the guarantee lives in the engine and the pack's
   own wording overrides it: a world that says nothing still tells the player, in English, that what
   they do now is not being kept. Better a sentence in the wrong language than an afternoon lost in
   silence. (docs/GAUGE.md: this is exactly the class of thing that world exists to find.) */
const SAVE_FALLBACK={
  full:"This device is out of room — what you do now is not being saved.",
  blocked:"This browser is not letting the game save. A private window does that."};
function storeTell(full){
  const now=Date.now();if(now-storeToldAt<180000)return;storeToldAt=now;
  const t=saveWords();
  const msg=full?(t.full||SAVE_FALLBACK.full):(t.blocked||SAVE_FALLBACK.blocked);
  if(msg&&typeof toast==="function")toast(msg,7000,true);
}
const logCrit=()=>mqLog.filter(e=>e.crit),logKind=k=>mqLog.filter(e=>e.kind===k);
function logClear(){mqLog=[];try{localStorage.removeItem(SK("log"));}catch(e){}}
window.addEventListener("error",e=>{try{mqwarn("error",(e&&e.message)||"error",true);}catch(x){}});
window.addEventListener("unhandledrejection",e=>{try{const r=e&&e.reason;mqwarn("promise",(r&&(r.message||String(r)))||"rejection",true);}catch(x){}});
/* ---------- the places seam (#25) ----------
   The engine used to spell Meridian's room ids in ~60 places: home base "hq" with (10,11)
   walkable, the street "st", the park "pk" with the leash landing at (2,6). A second world
   inherited them or crashed. Now the pack says which of its worlds play which ROLE, and the
   engine reads the role. A pack that says nothing gets Meridian's table, byte for byte. */
const PLDEF={home:"hq",spawn:[10,11],street:"st",park:"pk",parkIn:[2,6,"right"],parkDog:[3,6],parkDogHome:[8,6],eateries:[{world:"lc"}],
  parkAdopt:[[17,4],[19,4],[17,2],[19,2],[16,3],[20,3]],friends:["st","me","lc","lo"],upstairs:"f2"};
const PL=Object.assign({},PLDEF,(typeof PLACES==="object"&&PLACES)||{});
/* the pavement each world is painted with; a world not listed gets the pack's floor colours */
const FLOORDEF={st:["#C6C4BB","#BFBDB4"],lo:["#D9DCE0","#D1D5DA"]};
const FLOORC=(typeof FLOORS==="object"&&FLOORS)||FLOORDEF;
const FQ=()=>lang==="es"?FQES:FQEN;
const TS=32;
/* "C" (the traffic cone) left this set on 2026-09-04: the owner asked that a cone not force a
   walk around it, but be kicked aside. A cone is not a wall — it is a thing one
   person moves with a foot. It is a `stand` tile now: walkable, still drawn standing. */
const SOLID=new Set(["#","D","K","P","B","F","G","X","T","W","V","A","U","Q","J","⊓","◺",
  "▉","⬒","⬓","☷","⊤","━","◧","⎕","⫯","◡","⚱","⨅","⊺"]); /* the street's five (2026-12-08): a lamp post, a bowl planter, an urn, a bench and a short post, also letters no world laid before;  ⊓ the stair mass, ◺ the rail — the engine's own flight (#4); then the kitchen wall's six pieces (2026-10-29), a kitchen column and the closet (2026-10-30), none of which a world laid before */
/* THE KITCHEN COLUMN'S AND THE CLOSET'S LETTERS (2026-10-30), named once here because the cameras ask about them long
   before the seam that lays them (grep "THE KITCHEN LAYOUT", "THE CLOSET"); and the walls laid, by room, empty until a
   world declares one. A world that lays neither letter and declares no layout never reaches anything that reads them. */
const KITCOL="◧",CLOSET="⎕",KITWALL={};
/* WHAT engine.js READS BEFORE engine/kitchen-room.js HAS RUN (sprint 8a): the kitchen's code is a file of its own, written after this one, and
   a name this file reads while it loads (checkTalk, camSet) must already stand. These four are \`var\`s, read unset, and the room's file
   sets them again to the same values when it runs (grep "THE KITCHEN LAYOUT" in engine/kitchen-room.js); \`kitNow\` is declared here only. */
var kitNow=null,kitEmptyAt=null,kitBuildReady=false,KITHAND=null;
/* the content seam: a pack adds its own solid glyphs and declares which are doors */
(typeof SOLIDX!=="undefined"?SOLIDX:"").split("").forEach(c=>SOLID.add(c));
/* PETS THROUGH, PEOPLE NOT — the second content seam on walking (the owner's ask: a gap a
   pet fits through and the player cannot). A pack names, in one string, the letters an animal passes and a
   person does not: `const PETPASS="4";` in its maps.js makes the agility tunnel a tube the dog runs through and
   nobody can walk into. SOLID stays the one set every ANIMAL asks (dogFree, catFree, pigFree, critFree,
   bfsStep, dogReach), so to them the tile is open; every place that decides where a PERSON may stand asks
   `shutToPeople` instead — the player's step (isSolid), a neighbour's wander and the corridors it may not cut,
   the reach audits, the step a door or a water bowl or a chat sets somebody down on, a trolley stop. OFF BY
   DEFAULT: with no PETPASS this set is empty and every one of those answers is SOLID's, unchanged, so a world
   that says nothing walks exactly as it did. test/engine.smoke.js (grep `pets-only`) declares it on a page of its
   own and asks that the player cannot step in, the dog still goes through, and nobody loses a tile. */
const PETWAY=new Set((typeof PETPASS==="string"?PETPASS:"").split(""));
/* THE GEAR'S THREE LETTERS AND THE COURSE'S SWITCH, named here, before anything asks where a person may stand: a world
   that takes the course's tunnel (COURSETAKE, grep "THE COURSE HAS A LIFE OF ITS OWN") shuts it to people as PETPASS
   would, and that question is asked while this file is still loading. What the roles are for is said at "THE COURSE AS
   A LINE". courseOn is a function so a check can turn a part on and off; a world that says nothing takes no part. The
   tile table is not read here (it is written further down, after the first reach audit has already asked): a world
   that takes the tunnel is saying its letter 4 is the engine's tunnel. */
const GEARROLE={"3":"hurdle","4":"tunnel","5":"weave"};
const COURSEPARTS=Object.freeze(["pace","poles","tunnel","bar"]);
function courseOn(part){return typeof COURSETAKE!=="undefined"&&Array.isArray(COURSETAKE)&&COURSEPARTS.includes(part)&&COURSETAKE.includes(part);}
const shutToPeople=g=>SOLID.has(g)||PETWAY.has(g)||(GEARROLE[g]==="tunnel"&&courseOn("tunnel"));
const DOORSET=new Set((typeof DOORS!=="undefined"?DOORS:"+ELO").split(""));
let world=PL.home;
const WORLDS={};
/* #269 — THE LONGEST ID A SAVE KEEPS WHOLE: the place you stood in (`w`) and a lot's faces (`bl`). An id
   is kept whole or not at all, because cut short it names some other place, or none. The place you
   stood in was cut to twelve letters, so a world or a room with a longer id sent you home on every
   reload — and rooms were NAMED by cutting their lot's id to twelve to fit, which made two lots whose
   ids share twelve letters into one room. Forty is what `bl` already kept for a lot's id. */
const IDLEN=40;
/* ═══════════ BUILDINGS FROM OUTLINES (mq-v323; the owner's confirmed goal of 2026-12-05) ═══════════
   A pack may lay a building as a SHAPE instead of as tiles, in its maps.js:
     const OUTLINES={<world id>:[{pts:[[x,y],…],wall:"#rrggbb",cap:"#rrggbb",h:<tiles>}]};
   `pts` are the building's corners in tile units (x across, y down, 0..W and 0..H), each on a whole or a half tile, every
   corner given once (the ring closes itself); `wall` is the colour of its sides, `cap` of its roof, `h` how tall it stands in
   tiles. Every tile whose CENTRE is inside the shape, or on its edge, is stamped with the engine's reserved solid letter
   (OUTLINEG) before any world is built, so the rows, the rows a world is rebuilt from and the grid all carry it: walking,
   bumping, the paths and the reach audits ask SOLID as they always have and change nowhere. The 3D camera skips the letter
   tile by tile and stands one mesh per building from the shape itself (engine3d.js, grep "THE BUILDINGS FROM OUTLINES"); the
   top camera paints each roof as its shape, the front camera a wall block per stamped tile, the map and iso its roof colour.
   CLOSED BY DEFAULT: a declaration with any fault stamps NOTHING, and each fault is told at boot, `CRIT outline: …`. The rules
   (outlineFaults, below) are each held to a red by test/engine.smoke.js (grep `outlines:`).
   OFF BY DEFAULT: with no OUTLINES the letter joins no set, no row carries it, and every world is built exactly as before.
   ROOFS (mq-v329; the owner's confirmed goal of 2026-12-07): an outline may say `roof`, an object that names its kind:
     {kind:"flat",  wall:<0.05..0.6>, c?}          a flat top at h with a low wall round its whole edge, following any outline
     {kind:"hip",   rise:<0.1..3>,   c?}          sloped on all four sides to a ridge, or to a point on a square
     {kind:"gable", rise:<0.1..3>,   c?, along}   a ridge along "x" or "y", its two end walls filled in the wall colour
     {kind:"tower", rise:<0.2..6>,   c?}          a spire from the whole edge to one point over the ring's centre of area
   in tiles; hip and gable take only a rectangle with its sides along x and y (four corners), a tower only a convex ring. `c` is
   the roof's colour (#rrggbb): a sloped roof's slopes (left out, the cap), a flat roof's low wall (left out, the wall); a flat
   roof's top is still the cap. Any fault in a roof is a fault of its outline, rule "roof", and stands nothing, like every other.
   An outline that says no roof is built exactly as before, in every camera. The flat cameras and the map draw a roofed building
   as before, its top in its roof colour where a sloped roof gives one (olCap); only the 3D camera stands the roof itself.
   FRONTS (mq-v330; the kit of front pieces, the owner's confirmed goal of 2026-12-07): an outline may say `fronts`, a list of
   the sides that carry a front, each
     {edge:<j>, pieces:[{kind, w, …}, …], trim?, upper?, urns?, tiles?}
   standing on the ring's side from corner j to corner j+1 (the last side runs back to corner 0), out from the wall. Its pieces
   stand side by side along that side, the first at corner j, each `w` tiles wide, and their widths add up to the side's length
   (within FRONTFIT). Every front carries a moulded cornice along the top of the wall, a band at the floor of the upper storey,
   and a stucco pillar at each end and between each two pieces, in `trim` (#rrggbb; left out, the wall a shade lighter); `upper`
   (#rrggbb) colours the upper storey (left out, it is the wall); `urns` (true) sets an urn on the roofline at each end of it;
   `tiles` (#rrggbb; mq-v334) lays a sloped band of clay tiles along the wall at the eave, in that colour, with a cream band
   under it and the wall above it standing as the parapet; the band stops at an entrance block (a gate) or a portal and goes
   on past it.
   The kinds of piece (OLFRONT, below), every one a solid in front of the wall, so walking and the tiles are as before:
     bay    a round-arched window below the band and a framed window with two shutters above it; it may say `awn` (a cloth
            awning over the lower window, #rrggbb) or `canopy` (a metal canopy there instead, #rrggbb), `shutter` (#rrggbb;
            left out, the upper storey a shade darker), `lamp` (true: a wall lantern beside the lower window) and `display`
            (one of FRONTDISPLAY: a shop window, a glass case standing out from the wall in place of the lower window and
            wider than it, its goods lit behind clear glass and glowing at night)
     gate   the tall entrance block: a large round arch from the floor, as deep as a doorway, the block standing `lift` tiles
            above the wall; it may say `c` (#rrggbb; left out, the trim), the colour of the block, and `crest` (true; mq-v335:
            an upright arched parapet standing on the block's top, 0.6 above it and so higher than the wall's cap, in the front's trim)
     fan    a fan-spoke arched window standing on two slim columns
     arch   (mq-v334) one tall storey of shop front: a round arch to the floor in a stucco surround with a keystone, glass with
            thin bars below its spring and an iron fan in the arch, no upper window and no band across it; it may say `awn`
            (#rrggbb: a flat cloth awning across it at the spring) and `display` (one of FRONTDISPLAY, as a bay's)
     niche  (mq-v335) a shallow blind arch in the wall: no door and no glass, a moulded arch and a sill round a back a shade
            darker than the wall, as tall as an arch beside it; it may say `c` (#rrggbb), the colour of its back
     portal (mq-v335) the way into a covered walkway: a tall round-arched opening from the floor, its crown higher than a
            shop arch's, between two pilasters, with a keystone; the tile band stops at it. It is the look only: the outline
            stays solid, and nobody walks through it. It may say `c` (#rrggbb; left out, the trim), the colour of its surround
     wall   plain stucco
   A bay, a gate and a fan have two storeys and an arch and a niche one tall one, so each needs a building at least FRONTMINH
   tiles tall, and so does a front that says `tiles`; a portal rises through both storeys and needs PORTALMINH. Like a roof, a
   front is a
   part of its outline: any fault in one is a fault of the outline, rule "front", and nothing of the outline stands. An outline
   that says no fronts is built exactly as before, in every camera; only the 3D camera stands a front, in the building's own one
   mesh (engine3d.js, grep "THE FRONTS"). */
const OUTLINEG="▓",OUTLKEYS=["pts","wall","cap","h","roof","fronts"];
/* what each kind of roof says beyond its kind and its colour, and from what to what each number may run, in tiles */
const OLROOF=Object.freeze({flat:Object.freeze({wall:[0.05,0.6]}),hip:Object.freeze({rise:[0.1,3]}),gable:Object.freeze({rise:[0.1,3]}),tower:Object.freeze({rise:[0.2,6]})});
const olSay=v=>typeof v==="string"?JSON.stringify(v):String(v);
/* every fault of a roof on its own (`r`, the outline's roof), said as the outline's: its kind when it names one, else null */
function olRoofFaults(r,say,at){
  if(!r||typeof r!=="object"||Array.isArray(r)){say("roof",at,"roof is "+olSay(r)+", and a roof is an object that names its kind");return null;}
  if(!Object.prototype.hasOwnProperty.call(OLROOF,r.kind)){say("roof",at,"roof kind is "+olSay(r.kind)+", and a roof is \"flat\", \"hip\", \"gable\" or \"tower\"");return null;}
  const K=OLROOF[r.kind],may=["kind","c"].concat(Object.keys(K),r.kind==="gable"?["along"]:[]);
  Object.keys(r).forEach(k=>{if(may.indexOf(k)<0)say("roof",at,"roof says "+JSON.stringify(k)+", which a "+r.kind+" roof does not have");});
  Object.keys(K).forEach(k=>{const v=r[k],[lo,hi]=K[k];
    if(typeof v!=="number"||!isFinite(v)||v<lo||v>hi)say("roof",at,"roof "+k+" is "+olSay(v)+", and a "+r.kind+" roof's "+k+" is a number of tiles from "+lo+" to "+hi);});
  if(r.c!==undefined&&(typeof r.c!=="string"||!/^#[0-9a-fA-F]{6}$/.test(r.c)))say("roof",at,"roof c is "+olSay(r.c)+", not #rrggbb");
  if(r.kind==="gable"&&r.along!=="x"&&r.along!=="y")say("roof",at,"roof along is "+olSay(r.along)+", and a gable's ridge runs along \"x\" or \"y\"");
  return r.kind;}
/* and whether the ring can carry that kind of roof, once its corners are known good */
function olRoofShape(kind,P,say,at){const n=P.length;
  if(kind==="hip"||kind==="gable"){
    const rect=n===4&&P.every((p,j)=>{const q=P[(j+1)%n],s=P[(j+2)%n],hz=p[1]===q[1]&&p[0]!==q[0],vt=p[0]===q[0]&&p[1]!==q[1];
      return (hz||vt)&&(hz?q[0]===s[0]&&q[1]!==s[1]:q[1]===s[1]&&q[0]!==s[0]);});
    if(!rect)say("roof",at,"has a "+kind+" roof, and a "+kind+" roof takes only a four-cornered rectangle with its sides along x and y");}
  if(kind==="tower"){let A=0;P.forEach((p,j)=>{const q=P[(j+1)%n];A+=p[0]*q[1]-q[0]*p[1];});
    for(let j=0;j<n;j++){const a=P[(j+n-1)%n],b=P[j],c=P[(j+1)%n],cr=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
      if(cr*A<0){say("roof",at,"has a tower roof, and a tower roof takes only a convex outline: this one turns inward at corner "+j);break;}}}}
/* what each kind of front piece may say: how wide it may be, in tiles; the numbers it must say, each with its range; the
   colours (#rrggbb) and the true-or-false it may say; and the keys of a front itself */
/* the window displays a bay may say (`display`), each a set of goods the 3D camera stands behind its glass (engine3d.js,
   grep "THE WINDOW DISPLAYS"); the two lists are one list, and the outline check holds them so */
const FRONTDISPLAY=Object.freeze(["clothes","shoes","sport","bags","jewellery","cafe"]);
const OLFRONT=Object.freeze({
  bay:Object.freeze({w:Object.freeze([1,4]),num:Object.freeze({}),col:Object.freeze(["awn","canopy","shutter"]),flag:Object.freeze(["lamp"]),pick:Object.freeze({display:FRONTDISPLAY})}),
  gate:Object.freeze({w:Object.freeze([2,6]),num:Object.freeze({lift:Object.freeze([0.5,3])}),col:Object.freeze(["c"]),flag:Object.freeze(["crest"])}),
  fan:Object.freeze({w:Object.freeze([1,3]),num:Object.freeze({}),col:Object.freeze([]),flag:Object.freeze([])}),
  arch:Object.freeze({w:Object.freeze([1,4]),num:Object.freeze({}),col:Object.freeze(["awn"]),flag:Object.freeze([]),pick:Object.freeze({display:FRONTDISPLAY})}),
  niche:Object.freeze({w:Object.freeze([1,2]),num:Object.freeze({}),col:Object.freeze(["c"]),flag:Object.freeze([])}),
  portal:Object.freeze({w:Object.freeze([2,4]),num:Object.freeze({}),col:Object.freeze(["c"]),flag:Object.freeze([])}),
  wall:Object.freeze({w:Object.freeze([0.5,12]),num:Object.freeze({}),col:Object.freeze([]),flag:Object.freeze([])})});
const FRONTKEYS=Object.freeze(["edge","pieces","trim","upper","urns","tiles"]),FRONTMINH=1.5,PORTALMINH=2,FRONTFIT=1e-6;
/* every fault of an outline's fronts, once its corners are known good: `F` its fronts, `P` its corners, `h` its height */
function olFrontFaults(F,P,h,say,at){const n=P.length,hex=v=>typeof v==="string"&&/^#[0-9a-fA-F]{6}$/.test(v),seen={},r3=v=>Math.round(v*1000)/1000;
  if(!Array.isArray(F)){say("front",at,"fronts is "+olSay(F)+", and fronts are a list");return;}
  F.forEach((f,k)=>{const fa="front "+k;
    if(!f||typeof f!=="object"||Array.isArray(f)){say("front",at,fa+" is "+olSay(f)+", and a front is an object");return;}
    Object.keys(f).forEach(key=>{if(FRONTKEYS.indexOf(key)<0)say("front",at,fa+" says "+JSON.stringify(key)+", which a front does not have");});
    ["trim","upper","tiles"].forEach(key=>{if(f[key]!==undefined&&!hex(f[key]))say("front",at,fa+" "+key+" is "+olSay(f[key])+", not #rrggbb");});
    if(f.tiles!==undefined&&typeof h==="number"&&isFinite(h)&&h<FRONTMINH)say("front",at,fa+" says tiles, a band at the eave, and the building is "+h+" tiles tall: it needs "+FRONTMINH+" or more");
    if(f.urns!==undefined&&typeof f.urns!=="boolean")say("front",at,fa+" urns is "+olSay(f.urns)+", and it is true or false");
    const e=f.edge;
    if(!Number.isInteger(e)||e<0||e>=n){say("front",at,fa+" edge is "+olSay(e)+", and a side is a whole number from 0 to "+(n-1));return;}
    if(seen[e]!==undefined){say("front",at,fa+" stands on side "+e+", and front "+seen[e]+" already does");return;}
    seen[e]=k;
    if(!Array.isArray(f.pieces)||!f.pieces.length){say("front",at,fa+" has no pieces, and a front is a list of one or more");return;}
    const a=P[e],b=P[(e+1)%n],len=Math.hypot(b[0]-a[0],b[1]-a[1]);let sum=0,whole=true;
    f.pieces.forEach((p,i)=>{const pa=fa+" piece "+i;
      if(!p||typeof p!=="object"||Array.isArray(p)){say("front",at,pa+" is "+olSay(p)+", and a piece is an object");whole=false;return;}
      if(!Object.prototype.hasOwnProperty.call(OLFRONT,p.kind)){say("front",at,pa+" kind is "+olSay(p.kind)+", and a piece is \"bay\", \"arch\", \"niche\", \"portal\", \"gate\", \"fan\" or \"wall\"");whole=false;return;}
      const K=OLFRONT[p.kind],an=(/^[aeiou]/.test(p.kind)?"an ":"a ")+p.kind,pick=K.pick||{},may=["kind","w"].concat(Object.keys(K.num),K.col,K.flag,Object.keys(pick));
      Object.keys(p).forEach(key=>{if(may.indexOf(key)<0)say("front",at,pa+" says "+JSON.stringify(key)+", which "+an+" does not have");});
      if(typeof p.w!=="number"||!isFinite(p.w)||p.w<K.w[0]||p.w>K.w[1]){say("front",at,pa+" w is "+olSay(p.w)+", and "+an+" is from "+K.w[0]+" to "+K.w[1]+" tiles wide");whole=false;}
      else sum+=p.w;
      Object.keys(K.num).forEach(key=>{const v=p[key],[lo,hi]=K.num[key];
        if(typeof v!=="number"||!isFinite(v)||v<lo||v>hi)say("front",at,pa+" "+key+" is "+olSay(v)+", and "+an+"'s "+key+" is a number of tiles from "+lo+" to "+hi);});
      K.col.forEach(key=>{if(p[key]!==undefined&&!hex(p[key]))say("front",at,pa+" "+key+" is "+olSay(p[key])+", not #rrggbb");});
      K.flag.forEach(key=>{if(p[key]!==undefined&&typeof p[key]!=="boolean")say("front",at,pa+" "+key+" is "+olSay(p[key])+", and it is true or false");});
      Object.keys(pick).forEach(key=>{if(p[key]!==undefined&&pick[key].indexOf(p[key])<0)say("front",at,pa+" "+key+" is "+olSay(p[key])+", and "+an+"'s "+key+" is one of "+pick[key].map(v=>JSON.stringify(v)).join(", "));});
      if(p.awn!==undefined&&p.canopy!==undefined)say("front",at,pa+" says both an awning and a canopy, and a bay has one or the other");
      const mh=p.kind==="portal"?PORTALMINH:FRONTMINH;
      if(p.kind!=="wall"&&typeof h==="number"&&isFinite(h)&&h<mh)say("front",at,pa+" is "+(p.kind==="arch"||p.kind==="niche"?an+", which is one tall storey":p.kind==="portal"?"a portal, which rises through both storeys":"a "+p.kind+", which has two storeys")+", and the building is "+h+" tiles tall: it needs "+mh+" or more");});
    if(whole&&Math.abs(sum-len)>FRONTFIT)say("front",at,fa+" pieces are "+r3(sum)+" tiles wide in all, and side "+e+" is "+r3(len)+" long: they fill it exactly");});}
/* THE ROOF, ASKED BY EVERY CAMERA THAT ASKS A BUILDING'S HEIGHT, from these and nowhere else:
   olCap     the colour the flat cameras and the map show its top in: a sloped roof's own colour where it gives one, else the cap
   olRise    how far the roof stands above the walls at its tallest (a flat roof's low wall, a sloped roof's rise; none, nought)
   olRoofAt  the height of the roof's surface over the point (x,y): h with no roof or a flat one (its top), and on a slope h and
             what the slope has climbed by there: the four slopes of a hip rise alike from their sides, a gable's two from its
             long sides, a tower's from every side to its point
   olTopAt   the top of the building over (x,y), as the cutaway asks it: olRoofAt, but a flat roof's low wall counts wherever,
             since every line across the building crosses it */
const olCap=o=>(o.roof&&o.roof.kind!=="flat"&&o.roof.c)||o.cap;
const olRise=o=>!o.roof?0:o.roof.kind==="flat"?o.roof.wall:o.roof.rise;
const olBox=P=>[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];
function olMid(P){let A=0,x=0,y=0;const n=P.length;   /* the ring's centre of area, where a tower's point stands */
  for(let j=0;j<n;j++){const p=P[j],q=P[(j+1)%n],c=p[0]*q[1]-q[0]*p[1];A+=c;x+=(p[0]+q[0])*c;y+=(p[1]+q[1])*c;}
  return [x/(3*A),y/(3*A)];}
function olRoofAt(o,x,y){const r=o.roof,h=o.h;if(!r||r.kind==="flat")return h;
  const P=o.pts;let f;
  if(r.kind==="tower"){const c=olMid(P),n=P.length;let s=0;   /* how far out from the point toward the edge, 0 under it, 1 on the edge */
    for(let j=0;j<n;j++){const a=P[j],b=P[(j+1)%n],nx=b[1]-a[1],ny=a[0]-b[0],den=(a[0]-c[0])*nx+(a[1]-c[1])*ny;
      if(den)s=Math.max(s,((x-c[0])*nx+(y-c[1])*ny)/den);}
    f=1-s;}
  else{const [x0,y0,x1,y1]=olBox(P),dx=Math.min(x-x0,x1-x),dy=Math.min(y-y0,y1-y),a=(x1-x0)/2,b=(y1-y0)/2;
    f=r.kind==="hip"?Math.min(dx,dy)/Math.min(a,b):r.along==="x"?dy/b:dx/a;}
  return h+r.rise*Math.max(0,Math.min(1,f));}
const olTopAt=(o,x,y)=>o.roof&&o.roof.kind==="flat"?o.h+o.roof.wall:olRoofAt(o,x,y);
const olOn=(a,b,p)=>{const cr=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);   /* p on the segment a-b, ends included */
  return Math.abs(cr)<1e-9&&p[0]>=Math.min(a[0],b[0])-1e-9&&p[0]<=Math.max(a[0],b[0])+1e-9&&p[1]>=Math.min(a[1],b[1])-1e-9&&p[1]<=Math.max(a[1],b[1])+1e-9;};
/* is (x,y) inside the ring; a point on its edge counts as inside unless `strict` */
function outlineIn(pts,x,y,strict){const n=pts.length;
  for(let i=0;i<n;i++)if(olOn(pts[i],pts[(i+1)%n],[x,y]))return !strict;
  let c=false;for(let i=0,j=n-1;i<n;j=i++){const a=pts[i],b=pts[j];
    if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}
  return c;}
const olCross=(a,b,c,d)=>{const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));   /* a-b and c-d cross each other */
  return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0;};
const olTouch=(a,b,c,d)=>olCross(a,b,c,d)||olOn(a,b,c)||olOn(a,b,d)||olOn(c,d,a)||olOn(c,d,b);
/* the tiles a ring stamps: every tile in the world whose centre is inside it or on its edge, as [x,y] */
function outlineTiles(pts,W,H){let x0=W,x1=0,y0=H,y1=0;
  pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});
  const out=[];for(let y=Math.max(0,Math.floor(y0));y<Math.min(H,Math.ceil(y1));y++)for(let x=Math.max(0,Math.floor(x0));x<Math.min(W,Math.ceil(x1));x++)
    if(outlineIn(pts,x+0.5,y+0.5))out.push([x,y]);
  return out;}
/* EVERY FAULT IN A DECLARATION, as {rule, msg}: `decl` the OUTLINES a pack wrote, `defs` the worlds' rows as the pack wrote
   them, `places` the tiles the game stands a person on ({world,x,y,why}). Pure: it reads nothing else, so a check can hand it
   any declaration. The rules, each by its name:
     shape   OUTLINES is not an object of lists, or an outline is not an object      key     an outline says a key it does not have
     world   a world id the pack does not lay                                         colour  wall or cap is not #rrggbb
     height  h is not a number above nought                                           points  fewer than three corners, or one not [x,y] in numbers
     bounds  a corner outside [0,W]×[0,H]                                             grid    a corner not on a whole or a half tile
     repeat  a corner given twice                                                     area    the ring encloses nothing
     cross   the ring crosses or doubles back on itself                               empty   no tile's centre is inside it, so nothing would stand
     floor   a stamp lands on anything but plain floor (".") or on a tile a person is stood on (the spawn, a door's landing, a stop)
     letter  a world already lays the reserved letter itself                          overlap two outlines cross, one holds a corner of the other, or both stamp one tile
     roof    the roof is not an object, names no kind there is, says a key its kind does not have, a number out of its range or
             not finite, a colour not #rrggbb, a gable with no axis; or a hip or gable on anything but a rectangle along x and y,
             a tower on a ring that is not convex
     front   fronts is not a list; a front is not an object, says a key a front does not have, a colour not #rrggbb (its
             tiles too), urns not true or false, tiles on a building under FRONTMINH, a side the ring has not or one another
             front stands on, no pieces; a piece is not an object,
             names no kind there is, says a key its kind does not have, a width or a number out of its range or not finite,
             a colour not #rrggbb, a flag not true or false (a gate's crest too), an awning and a canopy both; a piece of
             two storeys, an arch or a niche on a building under FRONTMINH, a portal under PORTALMINH; or pieces whose widths
             do not fill their side exactly */
function outlineFaults(decl,defs,places){const F=[],say=(rule,at,msg)=>F.push({rule,msg:at+" "+msg});
  if(decl===undefined)return F;
  if(!decl||typeof decl!=="object"||Array.isArray(decl)){say("shape","OUTLINES","is not an object of worlds");return F;}
  Object.keys(defs||{}).forEach(id=>{if((defs[id]||[]).some(r=>String(r).indexOf(OUTLINEG)>=0))say("letter",id,"already lays "+OUTLINEG+", the letter an outline is stamped with");});
  Object.keys(decl).forEach(id=>{const rows=defs&&Object.prototype.hasOwnProperty.call(defs,id)?defs[id]:null,L=decl[id];
    if(!Array.isArray(rows)||!rows.length){say("world",JSON.stringify(id),"is no world this pack lays");return;}
    if(!Array.isArray(L)){say("shape",id,"is not a list of outlines");return;}
    const W=rows[0].length,H=rows.length,good=[];
    L.forEach((o,i)=>{const at=id+"["+i+"]";
      if(!o||typeof o!=="object"||Array.isArray(o)){say("shape",at,"is not an outline");return;}
      Object.keys(o).forEach(k=>{if(OUTLKEYS.indexOf(k)<0)say("key",at,"says "+JSON.stringify(k)+", which an outline does not have");});
      ["wall","cap"].forEach(k=>{if(typeof o[k]!=="string"||!/^#[0-9a-fA-F]{6}$/.test(o[k]))say("colour",at,k+" is "+String(o[k])+", not #rrggbb");});
      if(typeof o.h!=="number"||!isFinite(o.h)||o.h<=0)say("height",at,"h is "+String(o.h)+", not a height above nought");
      const kind=o.roof===undefined?null:olRoofFaults(o.roof,say,at);
      const P=o.pts;
      if(!Array.isArray(P)||P.length<3){say("points",at,"has "+(Array.isArray(P)?P.length:"no")+" corner(s), and a building needs three or more");return;}
      if(!P.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>typeof v==="number"&&isFinite(v)))){say("points",at,"has a corner that is not [x,y] in numbers");return;}
      let ok=true;const n=P.length;
      P.forEach((p,j)=>{
        if(p[0]<0||p[1]<0||p[0]>W||p[1]>H){say("bounds",at,"corner "+j+" ("+p+") is outside the world, 0.."+W+" by 0.."+H);ok=false;}
        if(p[0]*2!==Math.round(p[0]*2)||p[1]*2!==Math.round(p[1]*2)){say("grid",at,"corner "+j+" ("+p+") is not on a whole or a half tile");ok=false;}
        for(let k=0;k<j;k++)if(P[k][0]===p[0]&&P[k][1]===p[1]){say("repeat",at,"corner "+j+" repeats corner "+k+" (the ring closes itself)");ok=false;}});
      let A=0;P.forEach((p,j)=>{const q=P[(j+1)%n];A+=p[0]*q[1]-q[0]*p[1];});
      if(Math.abs(A)<1e-9){say("area",at,"encloses nothing");ok=false;}
      if(ok)for(let a=0;a<n&&ok;a++)for(let b=a+1;b<n&&ok;b++){const e0=P[a],e1=P[(a+1)%n],f0=P[b],f1=P[(b+1)%n];
        if(b===a+1||(a===0&&b===n-1)){const s=b===a+1?[e0,e1,f1]:[f0,e0,e1];   /* two edges that share a corner: only doubling back is a fault */
          const u=[s[1][0]-s[0][0],s[1][1]-s[0][1]],v=[s[2][0]-s[1][0],s[2][1]-s[1][1]];
          if(u[0]*v[1]-u[1]*v[0]===0&&u[0]*v[0]+u[1]*v[1]<0){say("cross",at,"doubles back on itself at corner "+(b===a+1?b:0));ok=false;}}
        else if(olTouch(e0,e1,f0,f1)){say("cross",at,"crosses itself (edges "+a+" and "+b+")");ok=false;}}
      if(!ok)return;
      if(kind)olRoofShape(kind,P,say,at);
      if(o.fronts!==undefined)olFrontFaults(o.fronts,P,o.h,say,at);
      const T=outlineTiles(P,W,H);
      if(!T.length){say("empty",at,"holds no tile's centre, so nothing would stand there");return;}
      T.forEach(([x,y])=>{const ch=rows[y][x];if(ch!==".")say("floor",at,"would stand on "+JSON.stringify(ch)+" at ("+x+","+y+"), and a building stands on plain floor only");});
      (places||[]).forEach(pl=>{if(pl&&pl.world===id&&T.some(t=>t[0]===pl.x&&t[1]===pl.y))say("floor",at,"would stand on "+pl.why+" at ("+pl.x+","+pl.y+")");});
      good.push({i,P,T});});
    for(let a=0;a<good.length;a++)for(let b=a+1;b<good.length;b++){const A=good[a],B=good[b],n=A.P.length,m=B.P.length;let hit=false;
      for(let i=0;i<n&&!hit;i++)for(let j=0;j<m&&!hit;j++)if(olCross(A.P[i],A.P[(i+1)%n],B.P[j],B.P[(j+1)%m]))hit=true;
      if(!hit)hit=A.P.some(p=>outlineIn(B.P,p[0],p[1],true))||B.P.some(p=>outlineIn(A.P,p[0],p[1],true));
      if(!hit)hit=A.T.some(t=>B.T.some(u=>u[0]===t[0]&&u[1]===t[1]));
      if(hit)say("overlap",id+"["+A.i+"] and "+id+"["+B.i+"]","overlap");}});
  return F;}
/* the tiles the game stands a person on that are known before any world is built; the full list (arrivals) is asked again at boot */
function outlinePlaces(){const o=[],add=(why,w,x,y)=>{if(w!=null&&x!=null&&y!=null)o.push({why,world:w,x:x|0,y:y|0});};
  if(PL.spawn)add("the hero's own spawn",PL.home,PL.spawn[0],PL.spawn[1]);
  if(PL.park&&PL.parkIn)add("the way into the park",PL.park,PL.parkIn[0],PL.parkIn[1]);
  const P=typeof PORTALS==="object"&&PORTALS?PORTALS:{};
  Object.keys(P).forEach(f=>Object.values(P[f]||{}).forEach(p=>{if(p&&p.to)add("the landing of a door from "+f,p.to,p.x,p.y);}));
  (typeof TRV!=="undefined"&&Array.isArray(TRV)?TRV:[]).forEach(t=>{if(t)add("a trolley pass stop",t.w,t.x,t.y);});
  return o;}
/* the outlines that stand, by world (each with the tiles it stamped), and which of them stamped each tile, by world and "x,y";
   and the faults that kept a declaration from standing at all, as outlineFaults found them, for a check to read */
const OUTL={},OUTLAT={},OUTLBAD=[];
if(typeof OUTLINES!=="undefined"){const bad=outlineFaults(OUTLINES,WORLD_DEFS,outlinePlaces());OUTLBAD.push(...bad);
  if(bad.length)bad.slice(0,12).forEach(f=>mqwarn("outline",f.rule+": "+f.msg,true));
  else Object.keys(OUTLINES).forEach(id=>{const rows=WORLD_DEFS[id],W=rows[0].length,H=rows.length,at=OUTLAT[id]={};
    OUTL[id]=OUTLINES[id].map((o,i)=>{const T=outlineTiles(o.pts,W,H);
      T.forEach(([x,y])=>{at[x+","+y]=i;rows[y]=rows[y].slice(0,x)+OUTLINEG+rows[y].slice(x+1);SOLID.add(OUTLINEG);});
      const s={pts:o.pts.map(p=>p.slice()),wall:o.wall,cap:o.cap,h:o.h,tiles:T};if(o.roof!==undefined)s.roof=Object.assign({},o.roof);
      if(o.fronts!==undefined)s.fronts=o.fronts.map(f=>Object.assign({},f,{pieces:f.pieces.map(p=>Object.assign({},p))}));
      return s;});});}
/* the outline standing on a tile of a world, or null */
const olAt=(id,x,y)=>{const A=OUTLAT[id];if(!A)return null;const i=A[x+","+y];return i===undefined?null:OUTL[id][i];};
/* AND AGAIN AT BOOT, with every place the game stands a person on (arrivals): a door that lands in a building is told */
function outlineAudit(){const out=[];if(!Object.keys(OUTL).length)return out;
  arrivals().forEach(a=>{if(olAt(a.world,a.x,a.y))out.push(a.why+" stands the player inside a building at "+a.world+" ("+a.x+","+a.y+")");});
  return out;}
/* ═══════════ STRUCTURES STOOD IN A WORLD (mq-v354; the owner's confirmed goal of 2026-12-11) ═══════════
   SKELETON — written by the session that holds the plan (AGENTS.md §5¼); a builder fills in the bodies marked FILL, and
   changes no name, no table, no rule and no contract here without saying why with a file and a line.
   The shape library's walkway structures (engine/shapes.js, grep "THE WALKWAY'S STRUCTURES": a porch, an arcade, a canopy, a
   pergola, a planter bed, each bigger than a tile and bound to no letter) can be stood in a world by name. A pack says, in its
   maps.js:
     const STRUCTURES={<world id>:[{shape:"<name>",x:<tiles>,y:<tiles>,turn:<0..3>,set?:{…}}]};
   `shape` a structure of the library (one that says `span` and `at`); `x`,`y` the middle of its footprint, on a whole or a half
   tile; `turn` quarter turns, clockwise seen from above, of its front: 0 faces +y (down the rows), 1 faces -x, 2 faces -y, 3
   faces +x; `set` the settings handed to the shape, only those the shape itself lists (its `settings`, a list of names; a shape
   that lists none takes none).
   WALKING (the owner's rule 2 of 2026-12-11): only a post or pier itself stops a person. A person standing on a tile is a disc
   of radius BODYR round the tile's centre; a part of the structure that stands on the floor (its lowest point under KNEE) and
   whose footprint, seen from above, overlaps that disc shuts the tile. Those tiles alone are stamped with the engine's reserved
   solid letter STRUCTG, in the rows, the rows a world is rebuilt from and the grid, so walking, bumping, the paths and the reach
   audits ask SOLID as they always have and change nowhere. Every other tile under a structure stays plain floor and is walked
   as on the paving. A tile carrying STRUCTG is drawn exactly as plain floor (".") in every camera: the structure itself is
   stood only by the 3D camera (slice 1b; until then nothing of it is drawn), and the map and the flat cameras do not show it,
   for now, as today (the owner's rule 5 of 2026-12-11).
   SNOW (the owner's rule 3 of 2026-12-11): every part that says `top:1` is kept, after the structure is placed, in its STRUCT
   entry's `tops`, in world tile units, so a later snow layer can find it.
   CLOSED BY DEFAULT: a declaration with any fault stamps NOTHING, and each fault is told at boot, `CRIT structure: …`.
   OFF BY DEFAULT: with no STRUCTURES the letter joins no set, no row carries it, and every world is built exactly as before.
   The shape library loads whenever a pack declares STRUCTURES (engine/boot.js), so the walking is the same in every camera.
   The rules (structFaults, below), each held to a red on its own plant by test/lib/structures-seam.js:
     shape   STRUCTURES is not an object of lists, or an entry is not an object     key     an entry says a key it does not have
     world   a world id the pack does not lay                                       name    `shape` names no structure of the library
     grid    x or y is not a number on a whole or a half tile                       turn    turn is not 0, 1, 2 or 3
     set     set is not an object, or says a setting its shape does not list, or the shape refuses it (throws)
     bounds  the footprint, turned, reaches outside the world
     floor   a tile whose centre is inside the footprint is not plain floor ("."), is a building from an outline, or is a tile a
             person is stood on (the spawn, a door's landing, a stop)
     front   a structure that stands at "front" has no building from an outline right behind the middle of its back edge
     overlap two structures' footprints overlap
     letter  a world already lays the reserved letter itself
     shut    a tile the structure would shut is a tile a person is stood on, or the structure shuts every way through it that
             its footprint had (a structure that blocks the walk it was built across); a structure at "ground" is exempt */
const STRUCTG="▒",STRUCTKEYS=Object.freeze(["shape","x","y","turn","set"]);
const BODYR=0.2,KNEE=0.35;   /* a person's half width, and the height under which a part stands on the floor, in tiles */
/* the footprint of an entry, turned, as [x0,y0,x1,y1] in world tiles: span [w,d] across and deep; an odd turn swaps them */
function structFoot(e,span){/* FILL */}
/* the parts of a structure placed in the world: each part of SHAPES[e.shape](e.set) moved to (e.x,e.y) and turned by e.turn,
   its x and z becoming the world's x and y, its y still up. Pure; the 3D camera (slice 1b) builds from the same list. */
function structParts(e){/* FILL */}
/* a part's footprint seen from above, in world tiles, as a list of [x,y] corners (a box's four, turned with it; a round part's
   square round its circle); null for a part that does not stand on the floor (lowest point at or over KNEE) */
function structPartFoot(p){/* FILL */}
/* the tiles of a world a placed structure shuts, each [x,y]: a tile whose disc of BODYR overlaps a floor part's footprint */
function structShut(parts,W,H){/* FILL */}
/* EVERY FAULT IN A DECLARATION, as {rule, msg}, by the rules above: `decl` the STRUCTURES a pack wrote, `defs` the worlds'
   rows as stamped by the outlines, `places` as outlinePlaces gives them, `outl` the outlines that stand (OUTL), `lib` the shape
   library (SHAPES). Pure: it reads nothing else, so a check can hand it any declaration. */
function structFaults(decl,defs,places,outl,lib){const F=[];/* FILL */return F;}
/* the structures that stand, by world: {shape,x,y,turn,set,foot,parts,shut,tops}; which stamped each shut tile, by world and
   "x,y"; and the faults that kept a declaration from standing at all */
const STRUCT={},STRUCTAT={},STRUCTBAD=[];
if(typeof STRUCTURES!=="undefined"){/* FILL: structFaults; on any fault mqwarn("structure",…,true) each (as the outlines do,
   at most twelve) and stamp nothing; else stamp each shut tile with STRUCTG into WORLD_DEFS, add STRUCTG to SOLID, and fill
   STRUCT and STRUCTAT */}
/* the structure that shuts a tile of a world, or null */
const stAt=(id,x,y)=>{const A=STRUCTAT[id];if(!A)return null;const i=A[x+","+y];return i===undefined?null:STRUCT[id][i];};
Object.keys(WORLD_DEFS).forEach(id=>{
  const rows=WORLD_DEFS[id].slice(),grid=[],wnpcs=[],defs=WNPC[id]||{};
  rows.forEach((row,y)=>{grid.push(row.split(""));row.split("").forEach((ch,x)=>{
    if(defs[ch]){wnpcs.push({key:ch,x,y,...defs[ch]});grid[y][x]="N";}});});
  WORLDS[id]={rows,rows0:WORLD_DEFS[id].slice(),grid,npcs:wnpcs,W:rows[0].length,H:rows.length};
});
const CW=()=>WORLDS[world];
/* ---------- PORTALS by coordinate (#10, La llave) ----------
   PORTALS is keyed by glyph per world: one letter, one destination. That is why every house you
   can enter cost its own glyph and the alphabet ran out. PORTALSAT is keyed by WHERE the door
   stands — "x,y" per world — and is what a build writes when a template links a lot to an
   interior. portalAt() answers both, coordinate first; portalsOf() lists every portal a world
   has, either way. Every read site asks these two, never the tables. */
const PORTALSAT={};
function portalAt(id,x,y){const A=PORTALSAT[id];if(A&&A[x+","+y])return A[x+","+y];
  const w=WORLDS[id],P=PORTALS[id];if(!w||!P)return null;const ch=w.rows[y]&&w.rows[y][x];return (ch&&P[ch])||null;}
function portalsOf(id){const w=WORLDS[id],out=[];if(!w)return out;const P=PORTALS[id]||{},A=PORTALSAT[id]||{};
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){const ch=w.rows[y][x];const p=A[x+","+y]||P[ch];if(p)out.push({x,y,ch,p});}
  return out;}
const isSolid=(x,y)=>{const w=CW();return x<0||y<0||x>=w.W||y>=w.H||shutToPeople(w.grid[y][x])||w.grid[y][x]==="N";}; /* where the PLAYER may step: a pets-only tile is shut to him (PETPASS) */
/* the same question about a world you are not standing in — used by the discoverability audit */
const isSolidAt=(id,x,y)=>{const w=WORLDS[id];return !w||x<0||y<0||x>=w.W||y>=w.H||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N";};
const glyphAt=(id,x,y)=>{const w=WORLDS[id];return (w&&w.rows[y]&&w.rows[y][x])||null;}; /* the glyph a tile is made of — what its art and its TILES row are looked up by. Decor that is painted ON a wall needs it (a mural has to know the wall has windows in it). */
/* ---------- townsfolk on the move ----------
   Anyone with NO quests drifts around their own corner. A quest-giver never moves: a person
   you are looking for has to be where you left them, which is the entire reason the doorstep
   nudge exists. Room hosts never move either. The owner asked for them to walk,
   partly so they would test the world for free — the walking is for life; the free test is the boot
   check below, which is deterministic where a random walk would only be lucky.
   A wanderer stays within WANDER_R of where the pack put them, never steps onto a door, never
   onto the tile you are standing on, and holds still while you are beside them so a
   conversation is never a chase. */
const WANDER_R=3, WANDER_MS=420;
/* `roams:true` on a station lets a person who carries a document walk anyway — a crier with
   the news, not a clerk you have to find at her window. No Meridian station says it.
   `still:true` keeps a person where the map put them even with nothing to hand out — a
   vendor at her pot (Doña Meche); a wanderer stepping onto a trolley's landing would block it. */
function wanders(n){return !!n&&!n.still&&(!n.doc||n.roams)&&(!n.q||!n.q.length)&&
  !(typeof roomHosts!=="undefined"&&roomHosts&&roomHosts[n.npc]);}
function wanderInit(){Object.values(WORLDS).forEach(w=>w.npcs.forEach(n=>{
  n.fx=n.x;n.fy=n.y;n.hx=n.x;n.hy=n.y;n.wnext=0;n.mv=null;n.mt=0;n.face=1;}));}
/* ═══════════ NOBODY STANDS IN THE DOORWAY (R11, owner 2026-09-16) ═══════════
   He asked the right question — why R11 did not walk around — and the answer is that there is
   nothing to walk around. A person is stamped into the grid as the literal character `"N"`, and
   three readers treat `"N"` exactly as they treat a wall: `isSolid`, `isSolidAt`, and
   `auditReach`'s own `walk`. None of them knows it is a person. So when a wanderer steps into a
   corridor ONE TILE WIDE, the map is genuinely cut in two — it is not a pathfinding failure, it is
   a gap with somebody in it, and there is no way round because there is no round.

   MEASURED, world by world, rather than argued about. Every tile whose occupant would cut the
   walkable graph, against the number of people who wander there:

       ex (Calle Dos)  176 walkable   32 chokepoints   4 wanderers   ← every red
       no               107            16              0
       hq               208            17              0
       st               356            14              0
       …every other world has chokepoints and NOBODY who moves.

   So the whole of R11 lives on one street, and the fix is manners: a person does not stand in the
   only way through. `wanderCuts` is the set of tiles that would cut the world; the wander filter
   refuses them, the same way it already refuses a tram's path. It is computed the first time a
   wanderer in that world wants to move — only four worlds ever have one — and thrown away when the
   city grows, because growth changes what a corridor is. */
function wanderCuts(id){
  const w=WORLDS[id];if(!w)return null;
  if(w._cuts)return w._cuts;
  const ok=(x,y)=>x>=0&&y>=0&&x<w.W&&y<w.H&&!shutToPeople(w.grid[y][x]);
  const all=[];for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++)if(ok(x,y))all.push([x,y]);
  const reach=(bx,by)=>{const st=all.find(([x,y])=>!(x===bx&&y===by));
    if(!st)return 0;const seen=new Set([st[0]+","+st[1]]),q=[st];
    while(q.length){const[x,y]=q.pop();
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy,k=nx+","+ny;
        if(seen.has(k)||!ok(nx,ny)||(nx===bx&&ny===by))return;seen.add(k);q.push([nx,ny]);});}
    return seen.size;};
  const base=reach(-1,-1),out=new Set();
  all.forEach(([x,y])=>{if(reach(x,y)<base-1)out.add(x+","+y);});
  w._cuts=out;return out;}
/* a person who wanders is a temporary obstacle; a person who never moves is furniture. The
   auditor needs to know the difference, and the grid only says "N", so ask the pack who is there. */
/* a walker taken away in the middle of a step gives back the square it had claimed (mq-v275), unless somebody stands there */
function wanderRelease(w,n){if(!w||!n||!n.mv)return;const[x,y]=n.mv;
  if(w.grid[y]&&w.grid[y][x]==="N"&&!w.npcs.some(m=>m!==n&&m.x===x&&m.y===y))w.grid[y][x]=w.rows[y][x];}
/* EVERY "N" ON THE GRID HAS SOMEBODY BEHIND IT. A walker marks the square it is stepping onto when the step
   starts (mq-v275), but stays at its old square until the step ends, so for those WANDER_MS there was an "N"
   that nobody stood on. The readers that let a walker through (the reach audit, a door's step-out side) asked
   whoAt, heard "nobody", and read the square as a wall: in a room whose one gap a walker was stepping into,
   the audit reported the tiles behind the gap as cut off, a few runs in a hundred. So the square a walker is
   stepping onto answers with that walker; somebody standing there still comes first. */
function whoAt(id,x,y){const w=WORLDS[id];if(!w)return null;const L=w.npcs||[];
  return L.find(n=>n.x===x&&n.y===y)||L.find(n=>n.mv&&n.mv[0]===x&&n.mv[1]===y)||null;}
function wanderUpdate(dt){
  const w=CW();if(!w||!$("card").hidden||!$("reader").hidden)return;
  const now=wNow();
  w.npcs.forEach(n=>{
    if(n.mv){
      n.mt=Math.min(1,(n.mt||0)+dt/WANDER_MS);
      n.fx=n.x+(n.mv[0]-n.x)*n.mt;n.fy=n.y+(n.mv[1]-n.y)*n.mt;
      if(n.mt>=1){
        if(w.grid[n.y])w.grid[n.y][n.x]=w.rows[n.y][n.x]; /* #192: the glyph the map had, not "." —
          the same answer removeChill() gives seventy lines below. Nothing in Meridian is decorated
          inside a wander pen today, so this was invisible; it bites the first pack whose neighbour
          walks past a tree. */
        n.x=n.mv[0];n.y=n.mv[1];n.fx=n.x;n.fy=n.y;petalDrop(world,n.x,n.y,n);
        if(w.grid[n.y])w.grid[n.y][n.x]="N";
        n.mv=null;n.wnext=now+1600+DICE.roll("people")*3200;}
      return;}
    if(!wanders(n)||now<n.wnext)return;
    if(Math.abs(n.x-px)+Math.abs(n.y-py)<=1){n.wnext=now+1500;return;}
    const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[n.x+d[0],n.y+d[1]]).filter(([x,y])=>
      x>=0&&y>=0&&x<w.W&&y<w.H&&!shutToPeople(w.grid[y][x])&&w.grid[y][x]!=="N"
      &&!DOORSET.has(w.rows[y][x])
      /* ...and not into the path of a tram. The owner asked for a wider road,
         with people interrupting the tram only RARELY. Rarely, not never — somebody already standing on
         the line when a car appears still stops it, and should. This is the other half: a person
         does not step in FRONT of one. Same question every animal in this engine now asks, and the
         last mover in the game that was not asking it. */
      &&!troDanger(world,x,y)
      /* ...and not into the only way through. R11: this filter asked four questions — solid?
         door? tram? in range? — and never asked whether the step CUTS THE MAP IN TWO, which is
         the one that strands a player behind somebody's back. */
      &&!(wanderCuts(world)||new Set()).has(x+","+y)
      &&Math.abs(x-n.hx)+Math.abs(y-n.hy)<=WANDER_R
      &&!(x===px&&y===py)
      &&!(x===Math.round(fx)&&y===Math.round(fy)));   /* nor the square you are still standing on as you step off it (mq-v275) */
    if(!opts.length){n.wnext=now+2500;return;}
    const t=opts[(DICE.roll("people")*opts.length)|0];
    n.face=t[0]>n.x?1:t[0]<n.x?-1:n.face;
    n.mv=t;n.mt=0;
    /* THE SQUARE IS CLAIMED WHEN THE STEP STARTS (mq-v275; Chava, run 2026-11-17-claude-5d3e: a walker walked into the person
       you steer and then stood inside them for over a minute). The grid used to mark the square only when the step was done,
       so for those WANDER_MS the person you steer could step onto it too; and once two share a square, the walker holds still
       beside you (the conversation rule above) and never leaves. The old square stays marked until the step is done */
    if(w.grid[t[1]])w.grid[t[1]][t[0]]="N";
  });
}
/* the free test, made deterministic: a person the pack placed with nowhere to step is a map
   bug, and it is caught at boot rather than whenever a random walk happens to notice. */
function auditWander(){const bad=[];
  Object.entries(WORLDS).forEach(([id,w])=>w.npcs.forEach(n=>{
    if(!wanders(n))return;
    const ok=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const x=n.x+dx,y=n.y+dy;
      return x>=0&&y>=0&&x<w.W&&y<w.H&&!shutToPeople(w.grid[y][x])&&w.grid[y][x]!=="N";});
    if(!ok)bad.push(id+":"+(n.npc||n.key)+"@"+n.x+","+n.y);}));
  return bad;}
/* ---------- chill townsfolk ----------
   Chat-only characters with no quests — they just vibe. The content pack ships some
   (CHILL) and the owner can create more in admin mode (➕ brush, stored per device).
   Name one after somebody legendary and the barrio reacts: EGGS maps lowercase name
   triggers to reaction lines (and dog:true eggs join as a critter instead). */
const CHILLN={},CHILLEGG={};let chillSeq=0;
const EGGSAFE=typeof EGGS!=="undefined"?EGGS:{};
/* the star dog's name as it stands NOW (#264). An egg that declares star:true answers to it, whatever
   the pool or the player made it, instead of to fixed triggers. Set where he is named (boot) and renamed
   (the paw menu); null in a game that marks no star, where no such egg ever wakes. */
let starNow=null;
const DEFACT=["💬","☕"]; /* fallback activity emotes for anyone NPCACT does not name */
function drawEmote(n,sx,sy){ /* shared by every camera — townsfolk stay busy from any angle */
  /* a dog romping round their feet: they laugh, and for that long it is the one thing over their head
     (the owner's ask: a dog chasing another character — play, never a flight). Its clock is the
     loop's, the one the romp set it by, not the trade's; and it comes BEFORE the trade's window, which
     is left exactly as its own guard reads it (test/smoke.js, grep `the job-icon window`). */
  if(n.laughUntil>wNow()){ctx.font="10px serif";ctx.textAlign="center";
    ctx.fillText("😄",sx+25,sy+1);ctx.textAlign="start";return;}
  const acts=(typeof NPCACT!=="undefined"&&NPCACT[n.npc])||DEFACT;
  const nw=Date.now(),ph=((nw/1000)+n.x*7.3+n.y*13.7)%13;
  /* Drawn BESIDE the ❗ now, never instead of it (the owner found people
     hard to tell apart). The `else` on all four camera paths meant the 28 people who give you
     work were the only ones in town whose trade you never saw. The window widened from
     2.4s of every 13 to 6s: this icon is now identity, not decoration. */
  if(ph>=6)return;
  const em=acts[Math.floor((nw/13000+n.x+n.y)%acts.length)];
  ctx.font="10px serif";ctx.textAlign="center";
  ctx.globalAlpha=ph<0.3?ph/0.3:ph>5.7?(6-ph)/0.3:1;
  ctx.fillText(em,sx+25,sy+1-Math.sin(ph*2.1)*1.6);
  ctx.globalAlpha=1;ctx.textAlign="start";
}
function eggFor(name){const n=String(name||"").toLowerCase();let hit=null;
  /* the star's own legend first, and by his WHOLE name: a short pool name must not wake inside a longer one */
  const s=starNow&&starNow.toLowerCase(),padded=" "+n.replace(/\s+/g," ")+" ";
  if(s)Object.entries(EGGSAFE).forEach(([k,e])=>{if(!hit&&e.star&&padded.includes(" "+s+" "))hit=k;});
  Object.entries(EGGSAFE).forEach(([k,e])=>{if(!hit&&!e.star&&(e.triggers||[]).some(t2=>n.includes(t2)))hit=k;});
  return hit;}
/* an egg's lines in this language; a line written as a function is said with the star's name as it is
   now (or, in a game with no star, the name of whoever woke it) */
function eggLines(k,who){const e=EGGSAFE[k];if(!e||!e.lines)return [];
  return (e.lines[lang]||[]).map(l=>typeof l==="function"?l(starNow||who||""):l);}
function addChill(c){ /* {name:{en,es},world,x,y,look} → chat NPC; returns key or null */
  const w=WORLDS[c.world];if(!w)return null;
  const x=c.x|0,y=c.y|0;
  if(x<0||y<0||x>=w.W||y>=w.H)return null; /* edge tiles are fine — worlds like ex have no wall border */
  if(shutToPeople(w.grid[y][x])||w.grid[y][x]==="N")return null;
  const key="~c"+(chillSeq++);
  CHILLN[key]={en:c.name.en,es:c.name.es};
  NPCLOOK[key]=c.look;
  const eg=eggFor(c.name.en);if(eg&&!EGGSAFE[eg].dog)CHILLEGG[key]=eg;
  w.npcs.push({key,x,y,npc:key,q:[],chat:1});
  w.grid[y][x]="N";
  return key;}
function removeChill(key){ /* the inverse addChill never had — a person the record placed goes home */
  for(const id of Object.keys(WORLDS)){const w=WORLDS[id],i=w.npcs.findIndex(n=>n.key===key);
    if(i<0)continue;const n=w.npcs[i];wanderRelease(w,n);w.npcs.splice(i,1);
    if(w.grid[n.y]&&w.grid[n.y][n.x]==="N")w.grid[n.y][n.x]=w.rows[n.y][n.x]; /* the glyph the map had, not "." */
    delete CHILLN[key];delete NPCLOOK[key];delete CHILLEGG[key];return true;}
  return false;}
const CHILLAT={}; /* a caller's own id → {key,world,x,y}: what it has standing, so it can be MOVED */
function syncChill(want){
  /* The whole desired set at once, keyed by the caller's own stable id. Adds the new, removes the
     gone, and MOVES the ones whose tile changed. The third of those is why this exists: addChill
     and removeChill cannot express a move between them, so every caller hand-rolls the diff — and
     the first one to try it got it wrong in a way nothing could see.
     What it got wrong: it evicted a body when its ROOM changed and never when its SLOT did. So a
     caller adding a body of the same rank as one already standing put it first in the order, onto
     a tile the previous one was still standing on; addChill refuses a tile already marked "N"; and the
     newcomer landed NOWHERE, while people, HUDFACT and the console all went on reporting it
     standing. A reload cured it, so it survived unseen for weeks.
     THE ORDERING IS THE WHOLE POINT. Every removal happens before any addition, because a body
     still on a tile blocks whoever is moving onto it. Two loops, never interleaved.
     Returns {id: key} for everyone still standing, so a caller can decorate the npc it just
     placed. A pack that never calls this is untouched — CHILLAT stays empty and nothing moves. */
  const list=Array.isArray(want)?want.filter(c=>c&&c.id!==undefined&&c.name&&c.world):[];
  const by={};list.forEach(c=>{by[String(c.id)]=c;});
  Object.keys(CHILLAT).forEach(id=>{const at=CHILLAT[id],c=by[id],w=WORLDS[at.world];
    /* w.npcs is the truth; CHILLAT is only a hint. addChill and removeChill are still public verbs,
       so a pack may take one of these people off the map by hand. Trusting the hint left this
       function certain somebody was standing on a tile nobody was standing on: it skipped the add,
       handed back a key with no person behind it, and the caller recorded a placement for a body
       that did not exist — the same sentence as the bug this whole verb was written to remove.
       Found by Beto reviewing the first version of it, and measured: place, removeChill by hand,
       place the same set again, and the person never came back. */
    const here=!!(w&&w.npcs.some(n=>n.key===at.key));
    if(here&&c&&c.world===at.world&&(c.x|0)===at.x&&(c.y|0)===at.y)return;
    if(here)removeChill(at.key);
    delete CHILLAT[id];});
  const keys={};Object.keys(CHILLAT).forEach(id=>{keys[id]=CHILLAT[id].key;});
  list.forEach(c=>{const id=String(c.id);if(CHILLAT[id])return;
    const key=addChill(c);
    if(key){CHILLAT[id]={key,world:c.world,x:c.x|0,y:c.y|0};keys[id]=key;}});
  return keys;}
(typeof CHILL!=="undefined"?CHILL:[]).forEach(c=>addChill(c));
/* ---------- the room interview seam ----------
   A pack may declare INTERVIEW (content/<pack>/room.js): people who stand in a room and
   ask questions with no right answer, whose answers become a plain sheet the player
   can copy. The engine reads only SHAPES — hosts, steps, opts, ui — never a name. A
   pack that declares nothing gets nothing: no people, no tab, no storage key (the off-switch law). The owner's ask: a playtester talks to the game through its characters, with no
   API to set up — the sheet IS the back-and-forth. */
const RM=()=>(typeof INTERVIEW!=="undefined"&&INTERVIEW&&Array.isArray(INTERVIEW.hosts)&&INTERVIEW.ui)?INTERVIEW:null;
const RMU=()=>{const r=RM();return r?(r.ui[lang]||r.ui.en||{}):{};};
const roomHosts={}; /* chill key → host declaration */
let roomAns={};      /* "host:step" → {pick|text|out, hist[]} — per device, never in the save */
try{if(RM()){const r0=JSON.parse(localStorage.getItem(SK("room"))||"{}");
  if(r0&&typeof r0==="object"&&r0.a&&typeof r0.a==="object")roomAns=r0.a;}}catch(e){}
function roomPersist(){if(!RM())return;
  mqStore(SK("room"),JSON.stringify({v:1,a:roomAns}),true);}   /* CRITICAL: the player's own answers */
(RM()?RM().hosts:[]).forEach(h=>{const k=addChill(h);if(k)roomHosts[k]=h;
  else console.warn("ROOM host "+h.id+" cannot stand at "+h.world+" ("+h.x+","+h.y+") — solid or taken");});
const roomPending=n=>{const h=roomHosts[n.npc];return !!h&&h.steps.some(s=>!roomAns[h.id+":"+s.id]);};
const chillLines=k=>{
  if(CHILLEGG[k])return eggLines(CHILLEGG[k],CHILLN[k]&&CHILLN[k].en);
  if(String(k).startsWith("~c"))
    return T().chill.concat(typeof CHATTER!=="undefined"?CHATTER[lang]||[]:[]);
  return null;};
/* boot-time world integrity check — malformed maps and bad portals get caught HERE, never in play */
(function validateWorlds(){
  Object.entries(WORLD_DEFS).forEach(([id,rows])=>{
    const L=rows[0].length;
    rows.forEach((r,i)=>{if(r.length!==L)mqwarn("world",id+" row "+i+" width "+r.length+" != "+L,true);});
    if(id.length>IDLEN)mqwarn("world","the place "+id+" has an id of "+id.length+" letters and a save keeps "+IDLEN+" — whoever saves there is sent home on every reload",true);
  });
  Object.keys(WORLDS).forEach(from=>portalsOf(from).forEach(({ch,p})=>{
    const w=WORLDS[p.to];
    if(!w){mqwarn("portal",from+":"+ch+" → missing world "+p.to,true);return;}
    const t=w.rows[p.y]&&w.rows[p.y][p.x];
    if(t===undefined||shutToPeople(t)||w.grid[p.y][p.x]==="N")mqwarn("portal",from+":"+ch+" spawn blocked at "+p.to+" ("+p.x+","+p.y+")",true);
    if(portalAt(p.to,p.x,p.y))mqwarn("portal",from+":"+ch+" spawns ON a portal tile — ping-pong risk",true);
  }));
})();
/* ---- ARRIVALS: every place the game itself STANDS a player ----
   An arrival is a PROMISE, not a tile. A pack declares it on the first byte, and the map does not
   carry it until the district that owns it opens (applyRibbon only stamps when ribbonUp is true),
   so nothing that reads w.rows can ever see one. That is why troBlocked returns [] both at boot and
   grown while four arrivals sit on the rails: it is a snapshot predicate and this is a declaration
   audit. Found by Beto, 2026-09-11, by walking out of the bakery's front door in the real game.
   And the guard that SHOULD have caught it already existed: validateWorlds at :239 asks "is this
   tile SOLID" when it means "is it safe to appear here" — the seventh time in this repo that a
   guard has read a proxy for the thing (docs/REGRESSION.md). */
function arrivals(){const out=[],add=(why,wid,x,y)=>{
    if(wid&&WORLDS[wid]&&x!=null&&y!=null)out.push({why:why,world:wid,x:x|0,y:y|0});};
  add("the hero's own spawn",PL.home,PL.spawn&&PL.spawn[0],PL.spawn&&PL.spawn[1]);
  if(PL.park&&PL.parkIn)add("the way into the park",PL.park,PL.parkIn[0],PL.parkIn[1]);
  ribbons().forEach(r=>{const d=r.doorstep;if(d)
    add((r.id||"a storefront")+"'s handover doorstep",d.world||r.world,d.x,d.y);});
  const gs=GRW().staged;if(gs&&gs.safe)add("the building site's step-out",gs.world,gs.safe.x,gs.safe.y);
  (typeof TRV!=="undefined"?TRV:[]).forEach(t=>add("the trolley pass stop in "+t.w,t.w,t.x,t.y));
  Object.keys(WORLDS).forEach(from=>portalsOf(from).forEach(function(e){
    add("the door "+from+":"+e.ch,e.p.to,e.p.x,e.p.y);}));
  return out;}
/* ...and none of them may stand you on a line a vehicle runs down. You appear in front of the tram,
   it brakes for you (troAhead), and troUpdate resets its hold timer every frame you are there — so
   it never starts again until you move, and nothing told you that you were the reason. */
function arrivalsOnRails(){return arrivals().filter(function(a){const L=troLine(a.world);
    return !!L&&a.y===L.row&&a.x>=Math.min(L.from,L.to)&&a.x<=Math.max(L.from,L.to);})
  .map(function(a){return a.why+" stands the player on the trolley's own line in "+a.world+
    " ("+a.x+","+a.y+") — you arrive on the rails, and the tram stops short of you and will not go on until you move";});}
/* ---- what the pack SAID about its trolley line, read back to it once, out loud ----
   The PLDEF lesson (docs/TAGS.md L16): a pack that declares NOTHING is in good shape, and a pack
   that declares HALF is the one that gets hurt — so an omitted `stops` is legal and silent, and
   every other way of getting it wrong is named here. A word this engine does not read is the
   loudest of all: it is the one where somebody wrote a line, saw nothing happen, and had no way to
   find out why. Every key added to the seam joins TROKEYS in the same commit as its reader. */
const TROKEYS=["world","row","from","to","stops","cars"];
function troAudit(){const out=[],lines=(typeof TROLLEYAT!=="undefined"&&TROLLEYAT)?TROLLEYAT:[],seen={};
  lines.forEach(function(L){if(!L||!L.world)return;
    const w=WORLDS[L.world],at=function(s){return L.world+" ("+s.x+","+s.y+")";};
    if(seen[L.world])out.push("the trolley line in "+L.world+" is the second one declared there, and only the first one ever runs");
    seen[L.world]=true;
    Object.keys(L).forEach(function(k){if(TROKEYS.indexOf(k)<0)
      out.push("the trolley line in "+L.world+" declares "+k+", which this engine does not read — whatever it was meant to do, nothing does it");});
    /* ...and a TRAIN says how many cars, in words a person wrote by hand and can get wrong. `cars`
       is read by troCars, which floors it and caps it at TRO_CARS_MAX so a typo cannot hang the line;
       this is the half of the seam that says so out loud instead of silently running a different
       train from the one that was declared. The length test is the one that matters: a train needs
       street enough to stand clear of both ends of its own run, and the run is what `from`/`to` say. */
    if("cars" in L){const c=L.cars;
      if(typeof c!=="number"||!isFinite(c)||c<1||Math.floor(c)!==c)
        out.push("the trolley line in "+L.world+" declares cars="+JSON.stringify(c)+", which is not a whole number of cars — it runs one car");
      else if(c>TRO_CARS_MAX)
        out.push("the trolley line in "+L.world+" declares a train of "+c+" cars and this engine couples at most "+TRO_CARS_MAX+" — the rest never appear");}
    if(!w)return;
    const a=Math.min(L.from,L.to),b=Math.max(L.from,L.to);
    if(troCars(L)>1&&troSpan(L)>b-a+1)
      out.push("the trolley line in "+L.world+" runs a train "+troSpan(L).toFixed(2)+" tiles long on a run of "+(b-a+1)+
               " — it is longer than its own line, so it can never stand clear of either end and the run never finishes");
    troStops(L).forEach(function(s){const g=w.grid[s.y]&&w.grid[s.y][s.x];
      if(g===undefined){out.push("the trolley stop in "+at(s)+" is off the edge of the map");return;}
      if(shutToPeople(g)||g==="N")out.push("the trolley stop in "+at(s)+" is inside something — nobody can stand at it");
      if(s.y===L.row)out.push("the trolley stop in "+at(s)+" stands on the trolley's own rails — the pass opens under the tram, and the tram brakes for whoever opened it");
      else if(Math.abs(s.y-L.row)>1||s.x<a-1||s.x>b+1)out.push("the trolley stop in "+at(s)+" is out of reach of the line it serves — nobody can tell what it is");
      if(s.x<a||s.x>b)out.push("the trolley stop in "+at(s)+" is past the end of the run its own line declares ("+a+" to "+b+")");});});
  return out;}
/* full-universe reachability audit: BFS from the hero's spawn across every world THROUGH portals.
   Guarantees: every walkable tile is reachable, and every character always has a reachable adjacent tile. */
/* `grown`: audit a city with every lot raised, where NOTHING may be unreachable. Left off, a world
   nothing reaches is skipped, because at a fresh boot seven of Meridian's fifteen worlds are behind
   doors the city has not built yet and that is correct. Left off FOREVER, which is what it was, the
   audit could not see a district fall off the map: delete one portal line and Taller Herrera leaves
   the city — 161 walkable tiles, three people, eight quests — and this function returned []. Worse,
   severing the door TILE instead reported "st: 5 walkable tiles unreachable", the leftover pocket of
   pavement, pointing away from the fault. (#155; the owner asked for the fix where a missing world
   went unreported.) */
function auditReach(grown){
  const probs=[],seen={};Object.keys(WORLDS).forEach(k=>seen[k]=new Set());
  /* A PERSON WHO MOVES IS NOT A WALL. Reachability is a property of the ground, and `"N"` was
     being read as masonry by an auditor that has never looked at a person in its life — so one
     neighbour standing in a gap reported thirty-five tiles and a named woman as permanently
     unreachable, about one run in twenty-five. A wanderer is passable here because they will not
     be there in four seconds; somebody `still` is not, because they never move and the map really
     does have to work around them. */
  const walk=(id,x,y)=>{const w=WORLDS[id];
    if(x<0||y<0||x>=w.W||y>=w.H||shutToPeople(w.grid[y][x]))return false;
    if(w.grid[y][x]!=="N")return true;
    const n=whoAt(id,x,y);return !!n&&wanders(n);};
  /* seed EVERY declared arrival, not just the spawn. The park has no portal — the leash carries you
     there — so it had zero reached tiles at every boot and was therefore never audited at all. An
     arrival a pack declares is a way in, whether or not it is a door. */
  const q=[];
  const seed=(id,x,y)=>{if(WORLDS[id]&&walk(id,x,y)&&!seen[id].has(x+","+y)){seen[id].add(x+","+y);q.push([id,x,y]);}};
  seed(PL.home,PL.spawn[0],PL.spawn[1]);
  if(PL.park&&PL.parkIn)seed(PL.park,PL.parkIn[0],PL.parkIn[1]);
  while(q.length){const[idw,x,y]=q.shift();
    const pp=portalAt(idw,x,y);
    if(pp){const p=pp,key=p.x+","+p.y;
      if(!seen[p.to].has(key)&&walk(p.to,p.x,p.y)){seen[p.to].add(key);q.push([p.to,p.x,p.y]);}}
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy,key=nx+","+ny;
      if(!seen[idw].has(key)&&walk(idw,nx,ny)){seen[idw].add(key);q.push([idw,nx,ny]);}});}
  Object.entries(WORLDS).forEach(([id,w])=>{
    if(seen[id].size===0){
      /* nothing reaches it. Before the city is grown that is ordinary — the lot is not built yet.
         With every lot raised it means the place has fallen off the map, and it is said in the
         words a person would use, naming who is stranded, because "0 tiles reachable" reads like
         a rounding error and three people waiting does not. */
      if(grown){const who=w.npcs.map(n=>n.npc);
        probs.push(id+" is on the map and no way leads into it"+(who.length?" — "+who.join(", ")+" "+(who.length===1?"is":"are")+" in a room nobody can walk into":""));}
      return;}
    w.npcs.forEach(n=>{const ok=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>seen[id].has((n.x+dx)+","+(n.y+dy)));
      if(!ok)probs.push("NPC unreachable: "+n.npc+" in "+id);});
    let un=0;
    for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++)if(walk(id,x,y)&&!seen[id].has(x+","+y))un++;
    if(un)probs.push(id+": "+un+" walkable tiles unreachable");
  });
  return probs;
}
auditReach().forEach(p=>mqwarn("reach",p,true));
/* ---------- chapters ----------
   A chapter is a district's quest pack plus how many of them close it. Both live in
   content (config.js): `need` is deliberately lower than the pack size, so the city
   stays a template — retune the bar there, never here. */
const CHS=()=>(typeof CHAPTERS!=="undefined"&&CHAPTERS.length)
  ?CHAPTERS:[{id:"all",quests:QEN.map((_,i)=>i),need:QEN.length}];
/* A DISTRICT CLOSES ON A COUNT — AND, IF IT NAMES ONE, ON A PARTICULAR QUEST (#208).
   It was the count alone, so a district's LAST VISIT was optional: with `need:5` of 8, any five
   answers fired the ending while the closing quest stayed open with a ❗ over the person who asks
   it. La Espiga told you how its story ended and then Doña Licha was still standing there asking
   the question the ending had already answered — and the page the ending says is above the oven is
   pinned there in that quest's own outcome, so on a skip the ending claimed a thing nobody wrote.
   So a district closes on its count AND on the visit that ENDS it. You may still skip anything
   else — ❗La puerta's rule holds, a full sweep is never required, and HQ is still a place you can
   come back to. The quest that ends a district is the LAST ONE IT LISTS, which is a rule and not a
   guess: the array is the order the district is written in, and its last entry is its last visit in
   all seven of Meridian's. A pack that orders its quests some other way says `close:<index>`; a
   pack that wants the old pure count says `close:null`. Nothing is written down twice. */
const chClose=c=>c.close!==undefined?c.close:((c.quests&&c.quests.length)?c.quests[c.quests.length-1]:null);
const chClosed=c=>{const k=chClose(c);
  return c.quests.filter(i=>done.has(i)).length>=c.need&&(k===null||done.has(k));};
/* `chSeen` is how far the city has GROWN — the newest district that has opened.
   It is not a cursor that closes things behind you. A district reaching its `need`
   plays its ending beat and breaks ground on the next lot; its quests stay open
   forever. Owner's law (docs/STORY.md, 2026-09-01): no practice is ever missed. */
/* ---------- stakes and the grade ----------
   The GRADE is always on: every attempt at a quest is counted, the counts make a
   district's grade, and the grade picks which ending it plays. It never blocks.
   STAKES are a separate optional layer on top — `none` by default. Neither may take
   progress, the city or the save, and neither may harm a character (docs/STORY.md). */
const STK=()=>(typeof STAKES!=="undefined"&&STAKES)?STAKES:{mode:"none",hearts:3};
let stakesAdmin=null;                       /* admin override, per device, never in the save */
try{const m=localStorage.getItem(SK("stakes"));if(m)stakesAdmin={mode:m};}catch(e){}
function stakesCfg(){
  if(stakesAdmin)return{...STK(),...stakesAdmin};
  const L=CHS(),c=L[Math.min(chSeen,L.length-1)];
  return (c&&c.stakes)?{...STK(),...c.stakes}:STK();
}
/* `budget` is declared in content but not implemented — it reads as `none` until built */
const stakesMode=()=>{const m=stakesCfg().mode;return m==="hearts"?"hearts":"none";};
const livesOn=()=>stakesMode()==="hearts";
const startHearts=()=>stakesCfg().hearts||3;
/* marks: quest index -> attempts taken. 1 = first try. This is the grade's raw data. */
let marks={};
/* a district's grade out of 3, from how many of its answered quests landed first try */
function gradeOf(c){
  const ans=(c&&c.quests||[]).filter(i=>done.has(i));
  if(!ans.length)return 3;
  const clean=ans.filter(i=>(marks[i]||1)===1).length/ans.length;
  return clean>=0.9?3:clean>=0.6?2:1;
}
function gradeAll(){
  const ans=Object.keys(marks).map(Number).filter(i=>done.has(i));
  if(!ans.length)return 3;
  const clean=ans.filter(i=>marks[i]===1).length/ans.length;
  return clean>=0.9?3:clean>=0.6?2:1;
}
/* ENDLESS: a place you inhabit has no last visit (Nacho; the owner agreed it does not end).
   A pack may declare `ENDLESS=true` and the ending panel never fires — no epilogue, no title, no
   "claim your reward". This mattered more than it sounds: a pack that declares no CHAPTERS gets
   the synthesised one above, so a second world with a single quest in it ran Meridian's LAST-DAY
   EPILOGUE the moment that quest was answered: Doña Chelo counting the drawer at El Mercado
   Robles, in a world that has no mercado and no Chelo.
   Meridian declares nothing and ends exactly as it always has. */
/* TWO questions, and they had been one. "Has this district finished, so the next should open?"
   is about the CITY. "Does a curtain play?" is about the CEREMONY. `ENDLESS` switched off the
   ceremony — and the ceremony was carrying the city, because the ending panel's button was the only
   writer of `chSeen` in the engine. So an endless pack with two districts sat in district one
   forever, silently: no quests from district two, no storefront, no growth, and no error to read.
   A world with no chapters never noticed, because it gets one synthesised district.
   Tavo and Nacho reached the same first move independently, from opposite ends:
   "that is a coupling bug, not a design flaw in pushing." (#156, docs/TAGS.md L12.) */
const chOpenDue=()=>{const L=CHS();return chSeen<L.length&&((livesOn()&&hearts<=0)||chClosed(L[chSeen]));};
const chDue=()=>!(typeof ENDLESS!=="undefined"&&ENDLESS)&&chOpenDue();
/* the city grows by one district. The ONLY writer of chSeen outside loading a save and starting
   over — which is what makes the pair above safe to reason about. */
function chAdvance(){
  if(chSeen>=CHS().length)return false;
  chSeen=Math.min(chSeen+1,CHS().length);applyGrowth();return true;}
/* which district a quest belongs to; -1 for quests that belong to none */
const qChapter=qi=>{const L=CHS();for(let i=0;i<L.length;i++)if(L[i].quests.indexOf(qi)>=0)return i;return -1;};
/* Districts open and stay open. A quest is on offer once its district has opened
   (`c<=chSeen`) and from then on forever — answering it late is always allowed.
   `c<0` is a quest belonging to no district (Frederick's), always on offer.
   This was `c>=chSeen`, which had it backwards: it closed everything you walked
   past and left unopened districts nominally answerable. */
const qOpen=qi=>{const c=qChapter(qi);return c<0||c<=chSeen;};
/* Answering a quest long after its district played its last visit. Content may give any
   quest a `late` line for this — one line, in the NPC's voice, acknowledging only that
   time passed and never what happened in it (a reframe that names events goes stale
   itself). Quests belonging to no district (Frederick's) never count as late. */
const qLate=qi=>{const c=qChapter(qi);return c>=0&&c<chSeen;};
/* GROWTH is content's declaration of what the city builds as it is earned. The engine
   knows the mechanism and never the names — see content/meridian/config.js. */
const GRW=()=>(typeof GROWTH!=="undefined"&&GROWTH)?GROWTH:{};
/* a district's storefront ribbon is up once that district has opened. Was
   `mercadoOpen`, which named one pack's business inside the shared engine. */
const ribbons=()=>{const g=GRW();return g.ribbons||(g.ribbon?[g.ribbon]:[]);}; /* the old singular `ribbon` still works */
/* ribbonUp(r): is THIS storefront up; ribbonUp(): is ANY. It used to hold exactly one —
   the city stopped at one storefront (owner, 2026-09-02). */
const ribbonUp=r=>r?(!!(r&&r.tiles)&&chSeen>=r.district):ribbons().some(x=>ribbonUp(x));
/* ---------- state ---------- */
const SHIRTS={architect:"#E0A430",diplomat:"#8B5CF6",operator:"#2AA47C"};
let lang="en";try{lang=localStorage.getItem(SK("lang"))||"en";}catch(e){}
let chSeen=0,replayTimer=null;
let handedDocs=new Set(); /* paper a person has actually held out to you, so the office file
   records what you were GIVEN as exactly as it records what you wrote (saved as `hd`) */
let seenOpen=new Set(); /* opening toasts this save has heard, so a lot that opened while the phone was away is announced once (saved as `so`) */
let xp=0,hearts=3,cls="",heroName="Rookie",look={shirt:"#8B5CF6",skin:"#E5AC82",hair:"#26202B",style:"cap",outfit:"casual"},done=new Set(),cur=null,curQ=null,node=null,treats=0,fredQ=0,qLvl0=0;
/* retry-until-correct: `done` = answered right; `qa` maps quest -> best XP already
   awarded across attempts (retries only pay the difference, so nothing farms) + doubles
   as the "attempted" marker; runXP accumulates within the current attempt */
let qa={},runXP=0;
function awardXP(amt){runXP+=amt;const k=cur,prev=qa[k]||0;
  if(runXP>prev){xp+=runXP-prev;qa[k]=runXP;}else qa[k]=prev;}
let px=10,py=11,fx=10,fy=11,dir="down",moving=false,mt=0,held=null,bob=0;
/* ---------- THE BUILDER'S DRONE (#271) ----------
   With the builder on you steer a small flying thing instead of the person you play: the keys move
   IT, the camera follows IT, a card names the tile under IT, and Escape flies it home. The reason
   it exists is covering: the hero hides 35–42% of the tile he stands on in every camera (measured
   2026-09-30), and a builder has to see the spot it is working on.

   IT IS ITS OWN PLACE, NEVER THE HERO'S. The trolley moves `fx,fy` to carry the camera because the
   hero IS on the tram. The drone must not, because the hero is not on the drone — so every camera
   asks `focusXY()` instead, and `focusXY()` IS `fx,fy` whenever the drone is not flying, which is
   what keeps both games identical with the builder off. `px,py` are never written here: sanitizeSave
   rounds them, and a reload would wake you where the drone was — possibly inside a wall. Nothing
   here is in save(), so a laptop closed mid-flight wakes you where you stood.

   `x,y` is the drone's PLACE (the tile the card names); `fx,fy` is where it is DRAWN (gliding). The
   same split as the hero's, for the same reason. `want` is a lift-off asked for mid-step: it waits
   for the next still moment, never leaves a step half-walked, and lapses if that never comes.

   A GAME HAS A BUILDER ONLY IF ITS PACK SAYS SO (`BUILDER` in config.js). Without it there is no key,
   no Settings row and no code path; Meridian's answer is no, and test/smoke.js holds it there. */
const DRONE={on:false,land:false,want:0,w:"",x:0,y:0,fx:0,fy:0,sx:0,sy:0,mt:1,ms:150,t0:0,stopT:0,flag:-1,
  sdx:1,sdy:0,lean:0,lv:0,note:0,tuck:0,cardKey:"",side:""};
/* a new paper flag every flight, round the colours papel picado is cut from */
const DRONEFLAGS=["#E0457B","#2AA7B8","#F08A24","#F2C230","#7A3FE0"];
const DRONE_UPMS=460,DRONE_STEPMS=150,DRONE_TUCKMS=280;
const BUILDKEYS=["name"];   /* every key the engine reads from BUILDER — and one it does not is said out loud (buildAudit) */
const buildOK=()=>typeof BUILDER!=="undefined"&&!!BUILDER&&typeof BUILDER==="object";
function focusXY(){return DRONE.on?[DRONE.fx,DRONE.fy]:[fx,fy];}     /* what the camera looks at */
function focusTile(){return DRONE.on?[DRONE.x,DRONE.y]:[px,py];}     /* ...and the tile the 3D cutaway keeps clear */
let warpT=0,portalT=0; /* post-warp grace: warpT blocks input, portalT blocks re-triggering — kills door ping-pong */
let portalHold=""; /* the tile a warp SET YOU DOWN on ("world:x,y"): tryPortal ignores it until you step off */
/* Frederick's wardrobe — Xochi's collar line. Cosmetics are data; drawDog reads `wear`. */
const WEAR={bandana:["#C0392B","#7A3FE0","#E0B45C","#2AA47C","#3E8ED0"],
            collar:["#E0B45C","#C0392B","#7A3FE0","#2AA47C"],
            cape:["#7A3FE0","#C0392B","#2C5FA8"]};
let wear={bandana:null,collar:null,cape:null};
let wearCat={bandana:null,collar:null}; /* Canela: no cape — physics and dignity both object */
const $=id=>document.getElementById(id);
/* NET seam — the server pivot point. Deliberately empty: the cartridge model keeps
   everything on-device today, but a future game (multiplayer, cloud saves) plugs a
   backend in HERE and nowhere else. boot() = connect/auth once at startup;
   sync(state) = called after every save with the full save blob. */
const NET={enabled:false,boot(){},sync(state){}};
/* Co-presence hook: peers render like NPCs. Empty until NET fills it. Peer shape:
   {id,name,w,x,y,dir,look} — treat every field as UNTRUSTED network data. A look reaches
   drawPerson only through peerLook() (#32), at every site that draws one. Names are clamped to
   12 characters and drawn as canvas text only (never DOM). PEERS are also not drawn in the iso
   camera. */
let PEERS=[];
/* RECORD seam — the city's record.
   A pack may declare RECORDSRC = {enabled, boot()}: the engine calls boot() once after NET and
   never again. What the record holds and where it comes from is the pack's business — a
   same-origin file, or an API the pack's OWN index allows (the public build's CSP allows
   neither, by test). People a record places come and go through addChill()/removeChill();
   a placed person may carry a `doc` (an inline document for docOpen) and then wears the mark,
   stands still, and opens it when talked to. The engine never learns what a permit is. */
const RECORD=(typeof RECORDSRC==="object"&&RECORDSRC)||{enabled:false,boot(){}};
/* the game's name is the pack's (config.js GAMENAME); the engine prints it and never owns it */
const GN=()=>typeof GAMENAME==="string"?GAMENAME:"";
/* THE ENGINE'S OWN WORDS, FOR A WORLD THAT NAMES NONE. Every word a player reads is the world's: T() hands the engine the
   world's words in the player's language. A word a world left out used to come out as nothing at all, and in a second
   world that was a Talk button reading "undefined" before the person's name, a Trolley Pass link that threw before its
   card showed, a door out of a home that is also the park that threw, a Report tab that threw once a call was in the log,
   a theme editor, a stakes switch and a new character that threw, and a map that spoke English to a Spanish player. So
   the engine keeps a short list of words of its own, in English and in Spanish, for the screens every world has, in
   plain words that belong to no world. A world's own word always comes first, word by word and inside a group of words
   as well, and Meridian, which names every word a screen of its asks for, reads exactly as it did.
   LAID BENEATH, NOT COPIED. Each language's words get the engine's as their prototype, and each of their groups the
   engine's group of the same name, once per language object; T() hands back the world's own object, so nothing is done
   per call. A copy would go stale the moment anything writes a word into a world after the game starts, and things do:
   the text lab, a room the engine builds, the suite. A language object or a group that is not a plain object, or is
   shared between two languages, is left as it is (the first language to reach it keeps it), and a group a world sets
   after the game has started is its own, whole.
   NOT HERE: a word a world names only for a thing it has (its dogs, its chair, its endings, its tram), a word read only to
   decide whether to say anything (a world that names none says nothing there: the line for a save that works again,
   save.back, is one, so a world without it stays quiet then, as it always has), a world's own story and names, and the
   kitchen's words, which the kitchen keeps in its own code. test/engine.smoke.js (grep "A WORLD'S OWN WORD COMES FIRST")
   lists every word the engine reads and holds each one to one of those. Before boot the save warnings still use
   SAVE_FALLBACK, above: T() cannot run that early. */
const UIDEF={
 en:{
  talkPre:"💬 ",
  quest:"Quest",followup:" · follow-up",codexLb:"📜 The idea",okH:"✅ Solid call",midH:"◐ Partly right",badH:"✕ Not this time",
  lvlUp:"⬆ Level up — you are now ",nextDoom:"Carry on",
  stkToast:m=>m==="hearts"?"Hearts on: a wrong call costs one.":"Hearts off.",
  admToast:"Admin on: pick a brush, then tap a tile.",isoEdit:"Edit from the top view.",
  undoToast:"Edit undone.",undoEmpty:"Nothing to undo.",
  nmTitle:"New character",nmLb:"Name them",nmOk:"✨ Create",nmCancel:"Cancel",nmEditTitle:"Edit character",nmSave:"💾 Save",
  nmLook:"🎲 New look",nmOut:"📦 Move out",npcMade:n=>n+" moved in.",npcGone:"They moved away.",
  npcFull:"Twelve is the most — nobody else fits.",npcSaved:"Updated.",npcLook:"New look!",
  npcLease:"They're from here — they stay.",
  chill:["Nice day for standing exactly here.","I'm not in the way. I AM the way.","Just watching the day go by."],
  tlOk:"Texts updated.",tlErr:"That JSON didn't parse — nothing changed.",tlNoHit:"No match.",
  teSaved:"✨ Palette saved.",teFixed:"🪄 Text contrast adjusted.",teNamePh:"Palette name",
  palFull:"Eight palettes max — remove one.",
  palNames:{meridian:"Classic",forest:"Forest",fairy:"Fairy",sunset:"Sunset"},
  themes:{meridian:"🏛️ Classic",forest:"🌿 Forest",fairy:"🧚 Fairy",sunset:"🌇 Sunset",custom:"✨ Custom"},
  replayArm:"⚠️ Tap again to erase everything",replayToast:n=>`Starting over, ${n}.`,updToast:"updated.",
  seasonAuto:"📅 By the calendar",seasonOff:"Year-round",
  drwCtl:"🎮 Controls",drwLook:"🎨 Picture",drwSelf:"🪞 Your look",drwSound:"🔊 Sound",drwGame:"⚙️ Game",
  hintSwipe:"Touch anywhere and drag to walk · let go to stop · ⚙️ to switch controls.",
  hintJoy:"Joystick or arrow keys to walk · ⚙️ to switch controls.",hintPad:"D-pad or arrow keys to walk · ⚙️ to switch controls.",
  mpTitle:"🌐 Multiplayer",mpNote:"🚧 Not built yet. For now this world is yours alone.",
  expCopied:"Copied to clipboard.",petPh:"Pet's name",
  repHint:"Every call you made, written up: the question, your answer and why. Copy it, or download it as a text file.",
  repEmpty:"No decisions yet. Answer a quest and this report writes itself.",
  repSum:(d,q,pct)=>`**${d} ${d===1?"decision":"decisions"} across ${q} ${q===1?"quest":"quests"} — ${pct}% on the first try.**`,
  repRole:(c,q,pct)=>`${c} ${c===1?"decision":"decisions"} across ${q} ${q===1?"quest":"quests"} · ${pct}% first try`,
  repL:{roles:"What you practiced",side:"Quests",question:"Question",call:"Your call",verdict:"Verdict",why:"Why",
    ok:"✅ Solid call",mid:"◐ Partly right",bad:"✕ Miss",advanced:"Right — on to the next step.",concepts:"Ideas practiced",
    attempts:"attempts",foot:"Written by the game from your own play."},
  tpTitle:"🎫 Pass",
  tpNote:"Your game as a link. Scan the code with your other device's camera, or share the link to it — opening it there always asks first.",
  tpBig:"This pass is too big for a code. Share the link or copy it instead.",
  tpShare:"📤 Share",tpCopy:"🔗 Copy link",tpCopied:"Link copied.",tpFoundLb:"🎫 A game came with this link",
  tpFoundTx:(n,x,d,q)=>`${n}'s game — ${x} XP, ${d} of ${q} ${q===1?"quest":"quests"}.`,
  tpReplace:n=>`Playing it replaces the game kept on this device (${n}).`,
  tpBoard:"🎫 Play this game",tpSkip:"Keep this device's game",
  parkTitle:"🌳 A visit to the park",
  parkSum:(f,t,h,d)=>`🎾 ${f} ${f===1?"fetch":"fetches"} · 🦴 ${t} ${t===1?"treat":"treats"} · 🐶 ${h} ${h===1?"howl":"howls"} · 🕳 ${d} ${d===1?"hole":"holes"}`,
  parkLove:"A good visit.",parkTeaser:"Come back any time.",parkClose:"↩ Back",
  plan:{work:"has work for you",host:"has a question about this room",read:"something to read",key:"what the marks mean",
    any:"Somewhere to go",ride:"take the tram",arrow:"Arrow to your destination",arrowOn:"On",arrowOff:"Off",
    arrowHint:"Only shows once you've got a destination."},
  save:{full:SAVE_FALLBACK.full,blocked:SAVE_FALLBACK.blocked},
  zoomIn:"Zoom in",zoomOut:"Zoom out",
  body:{title:"Your body",preview:"Your body, as it will look in the street",height:"Height",width:"Width of shoulders and hips",limbs:"Thickness of arms and legs",
    head:"Head size",hang:"Shirt length",sleeves:"Sleeves",sleeves_long:"Long sleeves",sleeves_short:"Short sleeves",
    beard:"Beard",beard_none:"None",beard_beard:"Beard",turnL:"Turn left",turnR:"Turn right",pause:"Pause turning",spin:"Keep turning",
    jaw:"Width of the jaw",chin:"Length of the jaw and chin",earsize:"Size of the ears",earup:"Ears: higher or lower",earback:"Ears: further back or forward",earangle:"Ears: how far they stand out",face:"Shape of the head",face_round:"Round",face_oval:"Oval",face_square:"Square",ears:"Ears",ears_round:"Round",ears_pointed:"Pointed",neckw:"Thickness of the neck",neckl:"Length of the neck",cheeks:"Width of the cheekbones",crown:"Height of the skull",skullw:"Width of the skull",skulld:"Depth of the skull",
    eyesize:"Size of the eyes",eyegap:"Space between the eyes",eyeh:"Eyes: higher or lower",noseh:"Nose: higher or lower",mouthh:"Mouth: higher or lower",chinshade:"Shadow under the chin",browthick:"Thickness of the brows",browtilt:"Slant of the brows",noselen:"Length of the nose",nosew:"Width of the nose",noseout:"How far the nose stands out",
    mouth:"Mouth",mouth_line:"Line",mouth_smile:"Smile",mouth_none:"None",mouthw:"Width of the mouth",beard_goatee:"Goatee",beard_moustache:"Mustache",beardlen:"Length of the beard",
    eyecol:"Color of the eyes",browcol:"Color of the brows",browcol_hair:"As the hair",tiecol:"Color of the braids' ties",tiecol_shade:"As the hair, darker",trousers:"Color of the trousers",trousers_outfit:"As the outfit",patcol:"Color of the pattern",patcol_shirt:"As the shirt",reset:"Back to how it started",
    hairline:"Hairline: higher or lower",hairvol:"Height and fullness",braidlen:"Length of the braids",
    group_outfit:"Outfit",group_fit:"Fit",group_skin:"Skin",group_head:"Shape of the head",group_eyes:"Eyes and brows",group_nose:"Nose and mouth",group_ears:"Ears",group_beard:"Beard",
    group_cut:"Color and style",group_tune:"Hairline, fullness, length",group_build:"Build",group_neck:"Neck",
    drawer_clothes:"Clothes",drawer_face:"Face",drawer_hair:"Hair",drawer_body:"Body",drawer_changed:"changed"}},
 es:{
  talkPre:"💬 ",
  quest:"Misión",followup:" · seguimiento",codexLb:"📜 La idea",okH:"✅ Buena decisión",midH:"◐ A medias",badH:"✕ Esta vez no",
  lvlUp:"⬆ Subiste de nivel — ahora eres ",nextDoom:"Seguir",
  stkToast:m=>m==="hearts"?"Corazones activados: una mala decisión cuesta uno.":"Corazones desactivados.",
  admToast:"Admin activado: elige un pincel y toca una casilla.",isoEdit:"Edita desde la vista de arriba.",
  undoToast:"Edición deshecha.",undoEmpty:"Nada que deshacer.",
  nmTitle:"Nuevo personaje",nmLb:"Ponle nombre",nmOk:"✨ Crear",nmCancel:"Cancelar",nmEditTitle:"Editar personaje",nmSave:"💾 Guardar",
  nmLook:"🎲 Otro look",nmOut:"📦 Mudanza",npcMade:n=>n+" se mudó aquí.",npcGone:"Se mudó a otra parte.",
  npcFull:"Doce es el máximo — ya no cabe nadie.",npcSaved:"Actualizado.",npcLook:"¡Look nuevo!",
  npcLease:"Es de aquí — se queda.",
  chill:["Buen día para estar parado justo aquí.","No estorbo. SOY el camino.","Nomás viendo pasar el día."],
  tlOk:"Textos actualizados.",tlErr:"Ese JSON no se pudo leer — no cambió nada.",tlNoHit:"Sin coincidencias.",
  teSaved:"✨ Paleta guardada.",teFixed:"🪄 Contraste del texto ajustado.",teNamePh:"Nombre de la paleta",
  palFull:"Máximo ocho paletas — quita una.",
  palNames:{meridian:"Clásico",forest:"Bosque",fairy:"Hada",sunset:"Puesta de sol"},
  themes:{meridian:"🏛️ Clásico",forest:"🌿 Bosque",fairy:"🧚 Hada",sunset:"🌇 Puesta de sol",custom:"✨ Personalizado"},
  replayArm:"⚠️ Toca otra vez para borrar todo",replayToast:n=>`Empezamos de cero, ${n}.`,updToast:"actualizado.",
  seasonAuto:"📅 Según el calendario",seasonOff:"Todo el año",
  drwCtl:"🎮 Controles",drwLook:"🎨 Imagen",drwSelf:"🪞 Tu look",drwSound:"🔊 Sonido",drwGame:"⚙️ Juego",
  hintSwipe:"Toca cualquier parte y arrastra para caminar · suelta para detenerte · ⚙️ para cambiar controles.",
  hintJoy:"Joystick o flechas para caminar · ⚙️ para cambiar controles.",hintPad:"Cruceta o flechas para caminar · ⚙️ para cambiar controles.",
  mpTitle:"🌐 Multijugador",mpNote:"🚧 Todavía no está hecho. Por ahora este mundo es solo tuyo.",
  expCopied:"Copiado al portapapeles.",petPh:"Nombre de la mascota",
  repHint:"Cada decisión que tomaste, por escrito: la pregunta, tu respuesta y por qué. Cópialo, o descárgalo como archivo de texto.",
  repEmpty:"Todavía no hay decisiones. Responde una misión y este reporte se escribe solo.",
  repSum:(d,q,pct)=>`**${d} ${d===1?"decisión":"decisiones"} en ${q} ${q===1?"misión":"misiones"} — ${pct}% al primer intento.**`,
  repRole:(c,q,pct)=>`${c} ${c===1?"decisión":"decisiones"} en ${q} ${q===1?"misión":"misiones"} · ${pct}% al primer intento`,
  repL:{roles:"Lo que practicaste",side:"Misiones",question:"Pregunta",call:"Tu decisión",verdict:"Veredicto",why:"Por qué",
    ok:"✅ Buena decisión",mid:"◐ A medias",bad:"✕ Fallo",advanced:"Correcto — al siguiente paso.",concepts:"Ideas practicadas",
    attempts:"intentos",foot:"Lo escribió el juego a partir de cómo jugaste."},
  tpTitle:"🎫 Pase",
  tpNote:"Tu partida como enlace. Escanea el código con la cámara de tu otro dispositivo, o compártele el enlace — al abrirlo allá, siempre te pregunta antes.",
  tpBig:"Este pase ya es muy grande para un código. Mejor comparte el enlace o cópialo.",
  tpShare:"📤 Compartir",tpCopy:"🔗 Copiar enlace",tpCopied:"Enlace copiado.",tpFoundLb:"🎫 Este enlace trae una partida",
  tpFoundTx:(n,x,d,q)=>`La partida de ${n} — ${x} XP, ${d} de ${q} ${q===1?"misión":"misiones"}.`,
  tpReplace:n=>`Jugarla reemplaza la partida guardada en este dispositivo (${n}).`,
  tpBoard:"🎫 Jugar esta partida",tpSkip:"Quedarme con la de este dispositivo",
  parkTitle:"🌳 Una visita al parque",
  parkSum:(f,t,h,d)=>`🎾 ${f} ${f===1?"entrega":"entregas"} · 🦴 ${t} ${t===1?"premio":"premios"} · 🐶 ${h} ${h===1?"aullido":"aullidos"} · 🕳 ${d} ${d===1?"hoyo":"hoyos"}`,
  parkLove:"Una buena visita.",parkTeaser:"Vuelve cuando quieras.",parkClose:"↩ Volver",
  plan:{work:"tiene trabajo para ti",host:"tiene una pregunta sobre este cuarto",read:"algo que leer",key:"qué quieren decir las marcas",
    any:"Un lugar adonde ir",ride:"toma el tranvía",arrow:"Flechita hacia tu destino",arrowOn:"Prendida",arrowOff:"Apagada",
    arrowHint:"Nomás sale cuando ya tienes destino."},
  save:{full:"Este dispositivo ya no tiene espacio — lo que hagas ahora no se está guardando.",
    blocked:"Este navegador no deja guardar el juego. Una ventana privada hace eso."},
  zoomIn:"Acercar",zoomOut:"Alejar",
  body:{title:"Tu cuerpo",preview:"Tu cuerpo, como se verá en la calle",height:"Estatura",width:"Ancho de hombros y cadera",limbs:"Grosor de brazos y piernas",
    head:"Tamaño de la cabeza",hang:"Largo de la camisa",sleeves:"Mangas",sleeves_long:"Manga larga",sleeves_short:"Manga corta",
    beard:"Barba",beard_none:"Sin barba",beard_beard:"Barba",turnL:"Girar a la izquierda",turnR:"Girar a la derecha",pause:"Pausar el giro",spin:"Seguir girando",
    jaw:"Ancho de la mandíbula",chin:"Largo de la mandíbula y el mentón",earsize:"Tamaño de las orejas",earup:"Orejas: más arriba o más abajo",earback:"Orejas: más atrás o más adelante",earangle:"Orejas: qué tanto sobresalen",face:"Forma de la cabeza",face_round:"Redonda",face_oval:"Ovalada",face_square:"Cuadrada",ears:"Orejas",ears_round:"Redondas",ears_pointed:"Puntiagudas",neckw:"Grosor del cuello",neckl:"Largo del cuello",cheeks:"Ancho de los pómulos",crown:"Altura del cráneo",skullw:"Ancho del cráneo",skulld:"Profundidad del cráneo",
    eyesize:"Tamaño de los ojos",eyegap:"Separación de los ojos",eyeh:"Ojos: más arriba o más abajo",noseh:"Nariz: más arriba o más abajo",mouthh:"Boca: más arriba o más abajo",chinshade:"Sombra bajo el mentón",browthick:"Grosor de las cejas",browtilt:"Inclinación de las cejas",noselen:"Largo de la nariz",nosew:"Ancho de la nariz",noseout:"Qué tanto sobresale la nariz",
    mouth:"Boca",mouth_line:"Línea",mouth_smile:"Sonrisa",mouth_none:"Sin boca",mouthw:"Ancho de la boca",beard_goatee:"Candado",beard_moustache:"Bigote",beardlen:"Largo de la barba",
    eyecol:"Color de los ojos",browcol:"Color de las cejas",browcol_hair:"Como el pelo",tiecol:"Color de las ligas de las trenzas",tiecol_shade:"Como el pelo, más oscuro",trousers:"Color del pantalón",trousers_outfit:"Como el atuendo",patcol:"Color del estampado",patcol_shirt:"Como la camisa",reset:"Volver a como empezó",
    hairline:"Nacimiento del pelo: más arriba o más abajo",hairvol:"Altura y volumen",braidlen:"Largo de las trenzas",
    group_outfit:"Atuendo",group_fit:"Ajuste",group_skin:"Piel",group_head:"Forma de la cabeza",group_eyes:"Ojos y cejas",group_nose:"Nariz y boca",group_ears:"Orejas",group_beard:"Barba",
    group_cut:"Color y estilo",group_tune:"Nacimiento, volumen, largo",group_build:"Complexión",group_neck:"Cuello",
    drawer_clothes:"Ropa",drawer_face:"Cara",drawer_hair:"Pelo",drawer_body:"Cuerpo",drawer_changed:"cambiado"}}};
const uiPlain=o=>!!o&&typeof o==="object"&&Object.getPrototypeOf(o)===Object.prototype;
let UIAT=null;   /* the language object the engine's words were last laid beneath */
function uiLay(){Object.keys(UIDEF).forEach(L=>{const o=UI[L],d=UIDEF[L];if(!uiPlain(o))return;
  try{Object.setPrototypeOf(o,d);}catch(e){   /* frozen, sealed or closed to new words: say so, or the words a world leaves out vanish silently */
    mqwarn("words","the "+L+" words cannot take the engine's own beneath them (frozen, sealed or closed to new words), so a word they leave out comes out as nothing");return;}
  Object.keys(d).forEach(k=>{const g=d[k],w=Object.prototype.hasOwnProperty.call(o,k)?o[k]:null;
    if(uiPlain(g)&&uiPlain(w))try{Object.setPrototypeOf(w,g);}catch(e){}});});}
const T=()=>{const o=UI[lang];if(o!==UIAT){uiLay();UIAT=o;}return o;};
/* One of the engine's own words, in the player's language, for a read that keeps a fallback of its own: a language object the
   list could not be laid beneath still gets a word, and the word is kept once, in UIDEF, never written again beside a read. */
const uiDef=(k,w)=>{const d=UIDEF[lang]||UIDEF.en,v=d[k];return w===undefined?v:v&&v[w];};
const AQ=()=>lang==="es"?QES:QEN;
const npcName=k=>CHILLN[k]?CHILLN[k][lang]:NPCN[lang][k];
const shortName=k=>String(npcName(k)||"").split(" ·")[0];   /* the name without its job title */
const sayAs=(k,line)=>{const n=shortName(k);return "💬 "+(n?n+": ":"")+line;}; /* every spoken line is signed */
const lvlIdx=()=>{let i=0;LEVELS.forEach((t2,j)=>{if(xp>=t2)i=j;});return i;};
const lvlName=()=>T().levels[lvlIdx()];
/* THE STRIP AT THE DOOR. A quest game earns a score; a place you inhabit does not. Rosa, on a
   second world's front door describing Meridian: whatever XP counts, it teaches — and in a place
   where neither adding more nor finishing more is reliably good, a permanent `0 XP` is a verdict
   delivered at the door every session. So a pack may declare `HUDFACT`, a function returning what is true
   right now instead of what you have earned. A fact must be able to go DOWN as well as up, and
   neither direction is praised. Return "" and the strip stays empty rather than lying.
   A pack with no HUDFACT keeps the score, the rank and the bar exactly as before — Meridian is a
   quest game and this changes nothing for it. */
function hud(){const hs=livesOn()?("❤".repeat(Math.max(0,hearts))+"♡".repeat(Math.max(0,startHearts()-Math.max(0,hearts)))):"";
  const fact=(typeof HUDFACT==="function")?(()=>{try{return String(HUDFACT()||"");}catch(e){return "";}})():null;
  if(fact!==null){
    $("ptag").textContent=heroName;$("hearts").textContent=hs;$("xp").textContent=fact;
    $("xpbarwrap").hidden=true;                      /* no bar: there is nothing to fill */
    /* and no empty chip in the corner of the world: before the pack has a fact to report there
       is nothing true to say, so nothing is said */
    $("status").textContent=fact;$("status").hidden=!fact;return;}
  $("ptag").textContent=`${heroName} · ${lvlName()}`;$("hearts").textContent=hs;$("xp").textContent=`${xp} XP`;
  $("xpfill").style.width=Math.min(100,xp/MAXXP*100)+"%";
  $("status").textContent=`${hs}  ${xp}XP`.trim();$("status").hidden=false;}
/* save */
function save(){const st={n:heroName,c:cls,lk:look,xp,he:hearts,d:[...done],px,py,tr:treats,fq:fredQ,w:world,wr:wear,wc:wearCat,qa,cs:chSeen,mk:marks,so:[...seenOpen],hd:[...handedDocs],bl:bldPicks,v:2,hairV:2};  /* hairV 2: "long" means long hair, not the beard it used to draw (#132) */
  const kept=mqStore(SK("1"),JSON.stringify(st),true);   /* CRITICAL: this is their afternoon */
  if(NET.enabled)NET.sync(st);
  return kept;}   /* callers can ask whether it actually went in; the guard does */
/* The ❗ on the world tag means what it means everywhere else: somebody in here has
   something to say. Never a count, never an age (docs/STORY.md — no practice is ever
   missed, and a badge with a number on it is a backlog). It was hardcoded to hq, so
   the office kept promising a quest long after its last one was answered. */
const worldPending=id=>(WORLDS[id]?WORLDS[id].npcs:[]).some(n=>hasSay(n));
function setWorldTag(){$("worldTag").textContent=T().locs[world]+(worldPending(world)?" · ❗":"")+(typeof destBearing==="function"?destBearing():"");}
/* The save's own checks for one colour and one short word, and its reading of a look: named, so a
   look that crosses any other boundary is read by the SAME code and not a copy of it (#32). */
const saveCol=v=>(typeof v==="string"&&/^#[0-9A-Fa-f]{3,8}$/.test(v))?v:null;
const saveStr=(v,m2,d2)=>(typeof v==="string"&&v)?v.slice(0,m2):d2;
/* ---- THE BODY'S CHOICES (mq-v262): one table, read by the save, the builder and the body alike ----
   A world that names `person` in its own `BODYTAKE` list sees the person it steers, up close in the 3D camera, as a jointed body
   (engine/engine3d.js, grep "THE JOINTED BODY"). How that body is built is the player's to choose, and every choice is a row of
   BODYCHOICE, here and only here:
     · a MEASURE has a range (`min` to `max`) and a default (`def`), and `step` for the builder's slider: 1 is the build that
       matches his card;
     · an OPTION has a list of the words it allows (`list`) and a default, the first-time look.
   Three things read the table and nothing else: bodyChoicesOf, below, which cleans a look's choices wherever a look is read
   (saveLook, so a save, a Trolley Pass and another player's look alike); the builder's controls in the creator (grep "THE
   BODY BUILDER"), a slider for a measure and a row of buttons for an option, labelled with the words T().body names for its
   key; and bodyMake (engine/engine3d.js), which sizes the skeleton by the measures and hands each option to the part
   function of the same key (BODYPART). So a choice added later — more clothes, a nose to pick, eyebrows — is a row here and
   a part function there, and nothing else. The defaults are the card-matching person: his card's build, long sleeves, and
   hair worn as a cap so his face shows from a world's camera.
   A world that says nothing has none of it: its looks keep exactly the keys they kept, its creator shows no new control and
   its preview is the 2D one. The choices are kept with the look, as `look.body`, and only where the world takes the body. */
/* WHICH BODIES A WORLD TAKES (mq-v263). BODYTAKE is the world's own list. `person` is the person you steer; `dog` is a dog who
   follows him (engine/engine3d.js, grep "THE DOG'S BODY"). A name this list does not hold is nothing, and a world that says
   nothing takes none: closed unless a world opens it */
const BODYKINDS=Object.freeze(["person","dog","cat","parrot","pigeon","hummingbird","butterfly"]);   /* the small birds and the butterflies of the critters, each drawn as its card draws it (mq-v297) */   /* parrot: every parrot of the critters with a coat, the macaw (mq-v297; the owner's confirmed goals of 2026-11-23 on the parrot) */   /* cat: every cat of the critters (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats) */
const bodyTakes=k=>BODYKINDS.includes(k)&&typeof BODYTAKE!=="undefined"&&Array.isArray(BODYTAKE)&&BODYTAKE.includes(k);
const BODYON=bodyTakes("person"),DOGBODYON=bodyTakes("dog"),CATBODYON=bodyTakes("cat"),LOROBODYON=bodyTakes("parrot");
/* the critter kind each of these body words names (the switch words are the personality table's, mq-v297) */
const BIRDBODY=Object.freeze({pigeon:"pigeon",colibri:"hummingbird",butterfly:"butterfly"});
/* ON WHICH SCREENS THE BODIES STAND (mq-v277). BODYSCREEN is a world's own number: the shorter side of the screen, in CSS
   pixels, below which every body (the person you steer, the people PEOPLETAKE names, a dog) stays its card, so a phone draws
   only cards while a laptop draws bodies. Read every frame, so turning a tablet or resizing a window moves between the two. A
   world that says nothing, or names no positive number, has its bodies on every screen, as before. Meridian sets it (the
   owner's word of 2026-11-19: laptop and desktop first, phones last and in a round of their own) */
function bodyScreenOK(){return typeof BODYSCREEN!=="number"||!(BODYSCREEN>0)||Math.min(innerWidth,innerHeight)>=BODYSCREEN;}
/* WHICH OF A WORLD'S PEOPLE STAND AS BODIES (mq-v274). PEOPLETAKE is the world's own list of the people, by their name in
   NPCLOOK (a station's `npc`), who stand in the 3D camera as bodies made from their look, as the person you steer does
   (engine/engine3d.js, grep "THE OTHER PEOPLE'S BODIES"). Only where the world takes the person's body (BODYON); a name it
   does not hold is nothing, and a world that says nothing has every one of its people as a card, as before: closed unless a
   world opens it */
const PEOPLEON=new Set(BODYON&&typeof PEOPLETAKE!=="undefined"&&Array.isArray(PEOPLETAKE)?PEOPLETAKE.filter(k=>typeof k==="string"&&k&&k!=="__proto__"):[]);
/* WHICH BODIES HAVE A LIGHT BODY STAND IN WHILE THEIR FULL BODY IS MADE (mq-v294; the owner's confirmed goal of 2026-11-22 on the
   light stand-in body). LIGHTTAKE is the world's own list; `person` is every person PEOPLETAKE names, and the person you steer in
   any frame his own body is not ready (engine/engine3d.js, grep "THE LIGHT STAND-IN"). Only where the world takes the person's
   body (BODYON); a name it does not know is nothing, and a world that says nothing has their cards stand in, as before */
const LIGHTKINDS=Object.freeze(["person"]);
const LIGHTON=new Set(BODYON&&typeof LIGHTTAKE!=="undefined"&&Array.isArray(LIGHTTAKE)?LIGHTTAKE.filter(k=>LIGHTKINDS.includes(k)):[]);
const BODYCHOICE=Object.freeze([
  /* each row says where the creator shows it: `group`, one of the groups of CRTABS (grep "THE CREATOR'S TABS") */
  {key:"height",kind:"measure",min:0.75,max:1.25,step:0.05,def:1,group:"build"},   /* how tall he is; his head stays the same share of him */
  {key:"width",kind:"measure",min:0.6,max:1.35,step:0.05,def:1,group:"build"},     /* how wide his shoulders, chest and hips are */
  {key:"limbs",kind:"measure",min:0.7,max:1.5,step:0.05,def:1,group:"build"},      /* how thick his arms and legs are */
  {key:"head",kind:"measure",min:0.85,max:1.2,step:0.05,def:1,group:"build"},      /* how big his head is */
  {key:"neckw",kind:"measure",min:0.75,max:1.3,step:0.05,def:1,group:"neck"},      /* how thick his neck is */
  {key:"neckl",kind:"measure",min:0.6,max:1.5,step:0.1,def:1,group:"neck",needs:"jaw"},        /* how long his neck is (a head with a jaw) */
  {key:"hang",kind:"measure",min:0.4,max:1.5,step:0.1,def:1,group:"fit"},          /* how far below his waist his shirt hangs */
  {key:"sleeves",kind:"option",list:["long","short"],def:"long",group:"fit"},      /* long sleeves to the wrist, or short ones and bare arms */
  {key:"face",kind:"option",list:["round","oval","square"],def:"round",group:"head"},   /* the shape of his head: the card's ball, or a head built as a skull is (mq-v265) */
  {key:"jaw",kind:"measure",min:0.75,max:1.25,step:0.05,def:1,group:"head",needs:"jaw"},       /* how wide his jaw is (a head with a jaw: not the round one) */
  {key:"chin",kind:"measure",min:0.7,max:1.2,step:0.05,def:1,group:"head",needs:"jaw"},        /* how long his jaw and chin are */
  {key:"cheeks",kind:"measure",min:0.85,max:1.15,step:0.05,def:1,group:"head",needs:"jaw"},    /* how wide his cheekbones are */
  {key:"crown",kind:"measure",min:0.9,max:1.12,step:0.02,def:1,group:"head",needs:"jaw"},      /* how high the top of his skull is */
  {key:"skullw",kind:"measure",min:0.9,max:1.08,step:0.02,def:1,group:"head",needs:"jaw"},     /* how wide his skull is */
  {key:"skulld",kind:"measure",min:0.92,max:1.12,step:0.02,def:1,group:"head",needs:"jaw"},    /* how deep his skull is, front to back */
  {key:"eyesize",kind:"measure",min:0.7,max:1.4,step:0.05,def:1,group:"eyes"},     /* how big his eyes are */
  {key:"eyegap",kind:"measure",min:0.8,max:1.25,step:0.05,def:1,group:"eyes"},     /* how far apart his eyes are */
  {key:"browthick",kind:"measure",min:0.5,max:2,step:0.1,def:1,group:"eyes"},      /* how thick his brows are */
  {key:"browtilt",kind:"measure",min:0,max:2,step:0.1,def:1,group:"eyes"},        /* which way his brows slant: down to the outside, level, or up */
  {key:"eyecol",kind:"option",swatch:true,list:["#1E1A22","#4A2E1A","#2F5D8A","#3F7A4A","#7A7F86"],def:"#1E1A22",group:"eyes"},   /* the colour of his eyes */
  {key:"browcol",kind:"option",swatch:true,list:["hair","#1E1A22","#4A2E1A","#8A5A2B","#C9A24A","#8E8E93"],def:"hair",group:"eyes"},   /* his brows: as his hair a shade deeper, or a colour of their own */
  {key:"noselen",kind:"measure",min:0.7,max:1.4,step:0.05,def:1,group:"nose"},     /* how long his nose is */
  {key:"nosew",kind:"measure",min:0.7,max:1.5,step:0.05,def:1,group:"nose"},       /* how wide his nose is */
  {key:"noseout",kind:"measure",min:0.6,max:1.6,step:0.1,def:1,group:"nose"},      /* how far his nose stands out */
  {key:"mouth",kind:"option",list:["line","smile","none"],def:"line",group:"nose"},/* his mouth: a line, a smile, or none as his card has */
  {key:"mouthw",kind:"measure",min:0.6,max:1.5,step:0.1,def:1,group:"nose"},       /* how wide his mouth is */
  /* the round head's own (mq-v272): how high his eyes, his nose and his mouth sit, each by itself, and how dark the shadow under his chin is */
  {key:"eyeh",kind:"measure",min:0.8,max:1.6,step:0.05,def:1,group:"eyes",needs:"round"},
  {key:"noseh",kind:"measure",min:0.8,max:1.6,step:0.05,def:1,group:"nose",needs:"round"},
  {key:"mouthh",kind:"measure",min:0.8,max:1.6,step:0.05,def:1,group:"nose",needs:"round"},
  {key:"chinshade",kind:"measure",min:0,max:1.1,step:0.1,def:1,group:"head",needs:"round"},   /* 1.1: past it the face is no darker (the owner's answer of 2026-11-17) */
  {key:"ears",kind:"option",list:["round","pointed"],def:"round",group:"ears"},    /* the kind of ear he has (mq-v265) */
  {key:"earsize",kind:"measure",min:0.7,max:1.4,step:0.05,def:1,group:"ears"},     /* how big his ears are */
  {key:"earup",kind:"measure",min:0.7,max:1.3,step:0.05,def:1,group:"ears"},       /* how high on his head his ears sit */
  {key:"earback",kind:"measure",min:0.7,max:1.3,step:0.05,def:1,group:"ears"},     /* how far back on his head his ears sit */
  {key:"earangle",kind:"measure",min:0,max:2.5,step:0.25,def:1,group:"ears"},      /* how far his ears stand off his head */
  {key:"beard",kind:"option",list:["none","beard","goatee","moustache"],def:"none",group:"beard"},   /* a beard, apart from the hair's style (mq-v265), and its kind */
  {key:"beardlen",kind:"measure",min:0.5,max:1.8,step:0.1,def:1,group:"beard"},    /* how long his beard is at the chin */
  {key:"hairline",kind:"measure",min:0.7,max:1.3,step:0.05,def:1,group:"tune"},    /* how high on his brow his hair starts */
  {key:"hairvol",kind:"measure",min:0.7,max:1.4,step:0.05,def:1,group:"tune"},     /* how tall or full the hair that stands off his head is (flat top, afro, curly, broccoli) */
  {key:"braidlen",kind:"measure",min:0.7,max:1.4,step:0.05,def:1,group:"tune"},    /* how long his braids are */
  {key:"tiecol",kind:"option",swatch:true,list:["shade","#C0392B","#2F5D8A","#3F7A4A","#E0B030","#F2F2F2"],def:"shade",group:"tune"},   /* the braids' ties: a deeper shade of his hair, or a colour */
  /* THE CLOTHES' COLOURS (mq-v273; the owner's confirmed goal of 2026-11-17, the first step in customizing clothes): his
     trousers a colour of their own, where before the outfit chose it (`outfit`: navy everyday, charcoal formal, as before);
     and the second colour his shirt's pattern is drawn in, where before it was a lighter or darker take on the shirt
     (`shirt`, as before). Rows of the body's table, so only a world that takes the body offers them, a look elsewhere is
     exactly what it was, and the next clothes choice is one more row. `ink` names the painted part the colour is drawn
     into, for the rows whose colour is not a part's own */
  {key:"trousers",kind:"option",swatch:true,list:["outfit","#23262E","#3B5B85","#B49A6A","#5A6B3A","#6A2A35","#E6DCC4","#1C1A20"],def:"outfit",group:"outfit"},
  {key:"patcol",kind:"option",swatch:true,ink:"shirt",list:["shirt","#F4F1EA","#1C1A20","#F2C14E","#E8735A","#27B3B0","#D6246E","#9CCB3B"],def:"shirt",group:"outfit"}
].map(r=>Object.freeze(r.list?{...r,list:Object.freeze(r.list.slice())}:r)));
/* a look's body choices, cleaned: every row of the table and nothing else. A measure must be a number, and is held to its
   range; an option must be one of its row's words; anything missing, of the wrong type or unknown is the row's default */
/* WHOSE ROW (mq-v263): a row belongs to one body, named by its `of` (one of BODYKINDS), and to the person where it does not
   say. Every reader takes its own body's rows through bodyRows, so a row added for a dog is not offered to a person */
/* THE HAIR'S STYLE ON THE BODY (mq-v265). The style is the one the look already keeps (look.style, chosen on his card in
   the creator), so the body reads it and has no hair choice of its own. HAIRSTYLES is every style the body can wear; a
   look's style is cleaned to one of them where it is read (hairStyleOf): the card's `beard`, which is a beard and not a
   haircut, is short hair on the body, and its beard is the body's own choice (beardOf); anything else is short hair too.
   A style added later is a word here, its function in HAIRPART (engine/engine3d.js) and its reach in HAIRREACH below */
const HAIRSTYLES=Object.freeze(["cap","long","curly","buzz","spiky","pony","afro","mohawk","braids","flat","buns","edgar","fade","mullet","broccoli","bald"]);
/* HOW FAR EACH STYLE'S HAIR REACHES, as a real cut does (the owner's rule, 2026-11-15: his head is checked the way a real
   head looks). `ears`: show where the cut leaves his ears showing, may where its length may fall over them, cover where
   it covers them. `bangs`: true where a fringe may lie over his eyes, most of both and at times one whole eye. Data for the
   checks of his face (test/engine.smoke.js, grep "HAIRREACH"), which ask each style what its reach allows; nothing is drawn
   from it, and a style with no reach here is a red there */
const HAIRREACH=Object.freeze(Object.fromEntries(Object.entries({
  cap:["show",false],long:["cover",false],curly:["may",false],buzz:["show",false],spiky:["show",false],pony:["show",false],
  afro:["cover",false],mohawk:["show",false],braids:["may",false],flat:["show",false],buns:["show",false],edgar:["may",true],
  fade:["show",false],mullet:["show",false],broccoli:["show",true],bald:["show",false]
}).map(([k,[ears,bangs]])=>[k,Object.freeze({ears,bangs})])));
const hairStyleOf=lk=>{const s=lk&&typeof lk.style==="string"?lk.style:"";return HAIRSTYLES.includes(s)?s:"cap";};
/* a beard on the body: where the body's own choice says so, or where the look's style is the card's `beard` */
const beardOf=lk=>!!lk&&((lk.style==="beard")||(bodyChoicesOf(lk.body).beard!=="none"));
const bodyRows=of=>BODYCHOICE.filter(r=>(r.of||"person")===(of||"person"));
function bodyChoicesOf(raw,of){const o={},src=raw&&typeof raw==="object"?raw:{};
  bodyRows(of).forEach(r=>{const v=Object.prototype.hasOwnProperty.call(src,r.key)?src[r.key]:undefined;
    if(r.kind==="measure")o[r.key]=typeof v==="number"&&isFinite(v)?Math.max(r.min,Math.min(r.max,v)):r.def;
    else o[r.key]=typeof v==="string"&&r.list.includes(v)?v:r.def;});
  return o;}
function saveLook(lkIn){lkIn=(lkIn&&typeof lkIn==="object")?lkIn:{};
  const lk={shirt:saveCol(lkIn.shirt)||"#8B5CF6",skin:saveCol(lkIn.skin)||"#E5AC82",hair:saveCol(lkIn.hair)||"#26202B",
         style:saveStr(lkIn.style,12,"cap"),outfit:saveStr(lkIn.outfit,8,"casual"),pattern:saveStr(lkIn.pattern,10,"plain")};
  if(BODYON)lk.body=bodyChoicesOf(lkIn.body);   /* only where the world takes the body: elsewhere a look is exactly what it was */
  return lk;}
/* ---- WHAT THE TABLE LEAVES ROOM FOR (mq-v263): choices that are planned and NOT built ----
   A list for people to read and for one check to hold, and nothing else: no save, no builder and no body reads it. Each row
   names a choice somebody will build one day, whose body it is for (`of`), and the kind of row it will be: a `measure`
   (a number in a range), an `option` (one word of a list), or a `colour` (a hex colour, cleaned as a look's colours are).
   UNTIL A ROW IS BUILT IT IS REFUSED: its key is not in BODYCHOICE, so bodyChoicesOf drops it from any look that carries
   it (a save, a Trolley Pass, another player's look), the builder shows no control for it, and the body draws nothing for
   it. Building one is: move its row into BODYCHOICE with its range or its words and a default that draws what is drawn
   today, write its part function (BODYPART for a person, DOGPART for a dog, engine/engine3d.js), and take it off this list.
   A kind of row the table does not have yet (`colour`) is added to bodyChoicesOf with the first row that needs it. */
const BODYPLAN=Object.freeze([
  {key:"top",of:"person",kind:"option",note:"more clothes above the waist, grouped by the type of garment (a shirt, a blouse); every type offered to every character, and no gender kept"},
  {key:"bottom",of:"person",kind:"option",note:"more clothes below the waist, grouped by the type of garment (trousers, a skirt, shorts); every type offered to every character, and no gender kept"},
  {key:"nose",of:"person",kind:"option",note:"a choice of noses"},
  {key:"brows",of:"person",kind:"option",note:"eyebrows"},
  {key:"muscle",of:"person",kind:"measure",note:"how muscled the arms, chest and legs are; a measure that draws parts of its own"},
  {key:"glasses",of:"person",kind:"option",note:"glasses"},
  {key:"hat",of:"person",kind:"option",note:"hats"},
  {key:"paint",of:"person",kind:"option",note:"face painting and make-up, the Day of the Dead's among them; piercings and tattoos with it"},
  {key:"breed",of:"dog",kind:"option",note:"the dog's breed; today it is the dog's own kind (DOGK), not a choice of the table"},
  {key:"marks",of:"dog",kind:"option",note:"a breed's markings as a choice; today each breed has one set (DOGCOAT)"},
  {key:"freckles",of:"dog",kind:"measure",note:"more or fewer freckles on the muzzle; today the beagle's are painted as one mark (DOGCOAT)"},
  {key:"chest",of:"dog",kind:"measure",note:"how deep the chest is; today a measure of the breed (DOGBUILDS). Lying down it is to fill out a little, by the size of the dog, when lying is a body"},
  {key:"head",of:"dog",kind:"measure",note:"the size of the head and face; today a measure of the breed (DOGBUILDS)"},
  {key:"legs",of:"dog",kind:"measure",note:"how long the legs are; today a measure of the breed (DOGBUILDS)"},
  {key:"tail",of:"dog",kind:"option",note:"the tail's kind (short, curled, fluffy and others) and its shape; today a word of the breed (DOGBUILDS)"},
  {key:"coat",of:"dog",kind:"colour",note:"the coat's colour; today it is the dog's own colour, cleaned by dogLookOf"},
  {key:"paint",of:"dog",kind:"option",note:"painted in the manner of an alebrije"}
].map(r=>Object.freeze(r)));
/* A DOG'S LOOK, CLEANED (mq-v263): what a dog's body is made from, read off the dog himself and nothing else. A dog's
   record comes from a world's file or from a save, so it is data: the kind must be one that runs the dog program or it is
   a beagle; a colour must be a hex colour (saveCol, the look's own check) or it is the breed's first coat, the blue
   collar he starts with, or no bandana at all. The body reads a dog only through this, and its answer, as text, is the
   key a body is kept under */
/* SHORT EARS THAT MAY BE CHOSEN (mq-v281; the owner's confirmed goal of 2026-11-19). The kinds whose upright ears may be worn
   both up (as they always were) or mixed, one up and one folded over; mixed is kept on the dog and drawn on his card and his
   body alike. A dog of any other kind wears his ears as his breed does */
const EARKINDS=Object.freeze(["chi"]);
/* A CAT'S LOOK, cleaned, for its body (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats): its card's coat (CATCOAT: the body, the two bars, the muzzle), and what it
   wears (catWear: the kitchen cat's bandana and collar; none on any other cat). The body is made again when this changes */
function catLookOf(cr){cr=cr&&typeof cr==="object"?cr:{};const P=CATCOAT[cr.coat]||CATCOAT.grey,W=catWear(cr);
  const o={kind:"gato",coat:P.body,bar:P.bar,muzzle:P.muzzle,collar:W.collar,band:W.band,cat:P},h=animalHeightOf(cr);if(h!==null)o.height=h;return o;}
function dogLookOf(cr){cr=cr&&typeof cr==="object"?cr:{};
  const kind=typeof cr.kind==="string"&&DOGK.has(cr.kind)?cr.kind:"beagle",coats=(typeof BREEDS==="object"&&BREEDS&&Array.isArray(BREEDS[kind])&&BREEDS[kind])||[];
  const o={kind,coat:saveCol(cr.c)||saveCol(coats[0])||"#E8C46A",collar:saveCol(cr.collar)||"#2E5FA8",band:saveCol(cr.band)};
  if(cr.ears==="mixed"&&EARKINDS.includes(kind))o.ears="mixed";
  {const h=animalHeightOf(cr);if(h!==null)o.height=h;}   /* only where one is given, so every other look is what it was */   /* only where it is chosen, so every other look is what it was */
  if(cr.role==="office"&&DOGK.has(cr.kind)){const W=dogWear(cr);o.collar=W.collar;o.band=W.band;if(W.cape)o.cape=W.cape;}   /* the office dog wears the wardrobe on his body as on his card, and no collar until it gives him one (mq-v295) */
  return o;}
/* ANOTHER PLAYER'S LOOK (#32; the owner approved fixing the colour check). In multiplayer a
   stranger's character arrives from THEIR device and is drawn for everyone who can see them, so it is
   data. It gets the save's own reading first — saveLook, the same function: a colour must be hex, a
   word is clamped, nothing a saved look does not keep is kept (no robot body, no hard hat), and
   whatever is missing or wrong is the game's default, never the look of the person watching. Any real
   colour stays allowed. And one rule a save never needed, because a player's own look comes out of the
   creator: a hair style, an outfit or a pattern must be one this game's creator offers, in any of its
   languages, or it is the default. Measured on 6d95088, before this existed: a stranger whose pattern
   was "__proto__" or "valueOf" — words a save keeps — threw inside the shirt's clip on every frame, the
   clip was never restored, and the top and front cameras stopped drawing the street until a reload.
   The guard: test/engine.smoke.js, grep "ANOTHER PLAYER'S LOOK". */
const lookOffered=(key,v)=>typeof UI==="object"&&!!UI&&Object.keys(UI).some(l=>{const L=UI[l]&&UI[l][key];
  return Array.isArray(L)&&L.some(o=>Array.isArray(o)&&o[0]===v);});
function peerLook(p){const lk=saveLook(p&&typeof p==="object"?p.look:null),d=saveLook(null);
  ["style","outfit","pattern"].forEach(k=>{if(lk[k]!==d[k]&&!lookOffered(k+"s",lk[k]))lk[k]=d[k];});
  return lk;}
/* Boundary sanitizer: every save that crosses a trust boundary — Trolley Pass links
   today, NET payloads tomorrow — is coerced to known-good shapes here. Numbers clamp,
   strings trim, colors must be hex, unknown keys drop, non-numeric qa keys (e.g.
   "__proto__") are filtered. Local saves pass through it too: corruption-proofing. */
function sanitizeSave(s){
  if(!s||typeof s!=="object")return null;
  const num=(v,lo,hi,d2)=>{v=Number(v);return Number.isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):d2;};
  const col=saveCol,str2=saveStr;
  const n=str2(s.n,14,"");if(!n)return null;
  const lk=saveLook(s.lk);
  /* #132: "long" used to draw what everyone could see was a beard, and now names real long hair.
     A save that chose it chose the beard, so it keeps the beard — the face in the mirror does not
     change under anyone. Only saves written before this line carry the old meaning; from here on
     "long" is long. */
  if(lk.style==="long"&&!(s.hairV>=2))lk.style="beard";
  const wearIn=k2=>{const o=(s[k2]&&typeof s[k2]==="object")?s[k2]:{};
    return{bandana:col(o.bandana),collar:col(o.collar),cape:col(o.cape)};};
  const d=Array.isArray(s.d)?[...new Set(s.d.map(v=>num(v,0,98,-1)).filter(v=>v>=0))]:[];
  /* THE SCORES A SAVE KEEPS (mq-v265). This read the first 64 and dropped the rest without a word, in a game that has 60
     quests and a side quest: with four quests more the side quest's score would be lost on every load, and with five
     the newest quest's. A save numbers its quests from -1 (the side quest) to 98, a hundred scores at most, so 128 cannot cut
     a real save of any world; the cap stays because a save can come in a link somebody else wrote.
     The guard: test/engine.smoke.js, grep "THE PASS'S PANEL". */
  const qa={};
  if(s.qa&&typeof s.qa==="object")Object.keys(s.qa).slice(0,128).forEach(k2=>{
    const ki=num(k2,-1,98,null);if(ki!==null)qa[ki]=num(s.qa[k2],0,99,0);});
  /* cs (districts claimed), mk (grades) and so (opening toasts seen) were NOT carried
     through here, so every Continue reset the district counter to zero: the last ending
     played again on the next open and the grades vanished (the owner saw the last
     ending play again). v stamps a save written after the fix. */
  const mk={};
  if(s.mk&&typeof s.mk==="object")Object.keys(s.mk).slice(0,128).forEach(k2=>{
    const ki=num(k2,0,98,null);if(ki!==null)mk[ki]=num(s.mk[k2],1,3,1);});
  const so=Array.isArray(s.so)?s.so.filter(v=>typeof v==="string").slice(0,32).map(v=>v.slice(0,32)):[];
  const hd=Array.isArray(s.hd)?s.hd.filter(v=>typeof v==="string").slice(0,64).map(v=>v.slice(0,40)):[];
  /* the faces of the houses already built: {buildId:{partId:optionId}}. Pinned so a template
     that gains options later does not reshape a street somebody already knows. */
  const bl={};
  if(s.bl&&typeof s.bl==="object")Object.keys(s.bl).slice(0,200).forEach(k=>{
    if(k==="__proto__"||k==="constructor"||k==="prototype")return; /* a #save= link may not reach the prototype */
    const v=s.bl[k];if(!v||typeof v!=="object")return;const o={};
    Object.keys(v).slice(0,32).forEach(pk=>{if(typeof v[pk]==="string")o[String(pk).slice(0,32)]=v[pk].slice(0,32);});
    if(String(k).length<=IDLEN)bl[String(k)]=o;});   /* #269: whole or not at all — a cut id is some other lot's */
  return{n,c:str2(s.c,24,""),lk,xp:num(s.xp,0,999,0),he:num(s.he,0,3,3),d,
    px:num(s.px,0,63,10),py:num(s.py,0,63,11),tr:num(s.tr,0,9999,0),fq:num(s.fq,0,3,0),
    /* #269: the place you stood in, whole or not at all (IDLEN) — and never a name every object already
       answers to: WORLDS["constructor"] is Object's own, and Continue stopped the game at the title on it.
       Cut to twelve letters, the longer such names were defused by accident; kept whole, they are refused. */
    w:(typeof s.w==="string"&&s.w&&s.w.length<=IDLEN&&!(s.w in Object.prototype))?s.w:PL.home,
    wr:wearIn("wr"),wc:wearIn("wc"),qa,cs:num(s.cs,0,32,0),mk,so,hd,bl,
    v:s.v===undefined?undefined:num(s.v,0,99,0),
    /* hairV must survive the wash. It is the field that records what "long" MEANS (#132), and
       :473 reads it to decide whether a long-haired hero keeps their hair or is turned back into
       the beard the style used to draw. Dropping it here meant a sanitized save no longer carried
       its own meaning, so a hero who crossed on a Trolley Pass grew a beard on arrival. Found by
       the security crew reading sanitizeSave for injection and noticing a field that goes in and
       does not come out. */
    hairV:s.hairV===undefined?undefined:num(s.hairV,0,9,0)};
}
function loadSave(){try{return sanitizeSave(JSON.parse(localStorage.getItem(SK("1"))||""));}catch(e){return null;}}
/* belt & suspenders: flush progress when the tab is backgrounded or closed (only once a run exists) */
window.addEventListener("pagehide",()=>{if(!$("hud").hidden)save();});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&!$("hud").hidden)save();});
function clearSave(){try{localStorage.removeItem(SK("1"));}catch(e){}}
/* toasts */
let toastT=null,toastQ=[];
const tickerLines=[];
/* IS THE WORLD COVERED? The paperwork and every panel open over the page now, so when one is up
   the world behind it is scenery at best. Two things follow: it is not drawn (the loop), and
   nothing that happens out there is announced over the top of what you are reading (below). */
function worldCovered(){
  if(!$("reader").hidden)return true;
  const ps=document.querySelectorAll(".settings");
  for(let i=0;i<ps.length;i++)if(!ps[i].hidden)return true;
  return false;
}
let toastHeld=[],wasCovered=false;   /* what the street said while you were not looking */
function toast(msg,ms,crit){
  /* The activity record mirrors recent messages so a short interaction can be re-read
     after the toast fades (owner ask). Owner, 2026-09-01: keep the last TWO. Owner,
     2026-09-03: a line goes only after two newer ones, the timer was too fast — so
     there is NO timer at all now. A line leaves when two newer lines have pushed it out,
     or when the player taps the record away. It sits on the LEFT rail, under the XP pill,
     where the owner judged it does not crowd the screen.
     Written ONCE, here, when the message is said (#278). A message that has to wait its turn
     (another is up, or a panel is over the world) used to be written again when its turn came,
     from the queue and from the held replay, and the doubled line pushed a real one out of a
     list that keeps two. The waiting and the showing are toastShow's; the record is only here. */
  const tk=$("ticker");
  tickerLines.push(msg);while(tickerLines.length>2)tickerLines.shift();
  tk.textContent="";
  tickerLines.forEach((m,i)=>{const d=document.createElement("div");d.textContent=m;
    if(i<tickerLines.length-1)d.className="prev";   /* the older one, dimmed */
    tk.appendChild(d);});
  tk.hidden=false;
  toastShow(msg,ms,crit);}
/* Putting a message on screen, now or when its turn comes. Never writes the record (#278). */
function toastShow(msg,ms,crit){const el=$("toast");el.classList.toggle("crit",!!crit); /* red for what must be discussed sooner (#8) */
  /* The owner asked that what happens in the background still be caught. The trolley still comes and the dog still
     does what it does while you are reading a sheet — but a toast played out behind an opaque panel
     is a message delivered to nobody, and it takes its turn in the queue with it. Held instead, and
     said when you put the paper down. The record in toast() has it either way. */
  if(worldCovered()){toastHeld.push([msg,ms,!!crit]);return;}
  if(el.classList.contains("on")){toastQ.push([msg,ms]);return;}
  el.textContent=msg;el.classList.add("on");
  clearTimeout(toastT);toastT=setTimeout(()=>{el.classList.remove("on");
    if(toastQ.length){const[m,d]=toastQ.shift();setTimeout(()=>toastShow(m,d),300);}},ms||2600);}
$("ticker").addEventListener("click",()=>{$("ticker").hidden=true;tickerLines.length=0;});
let lastBump=0;
const pendingAt=n=>n.q.find(qi=>!done.has(qi)&&qOpen(qi));
/* "this neighbour has something to say" — the ❗ means one thing forever (STORY.md), and
   a host with an unanswered question has something to say too */
const hasSay=n=>pendingAt(n)!==undefined||roomPending(n)||!!(n&&n.doc); /* a document to hand you counts as something to say */
/* ---------- canvas ---------- */
const cv=$("cv");let ctx=cv.getContext("2d"); /* let: the 3D baker borrows ctx to render tile art into textures */
const VW=10*TS,VH=8*TS;
/* THE FLOOR FOR IN-SCENE TEXT (Rosa's 3D note; the owner chose best practice).
   Text painted into the world is drawn in tile units — 32 to a tile — and then the camera decides
   how big that lands. Measured on a phone: one tile is about 90 device pixels in 3D and about 66
   in the flat cameras, so a unit is roughly 2.1–2.8 device pixels, or about one CSS pixel. A glyph
   authored at 5.5 units therefore arrives around FIVE CSS pixels tall, which is not small type, it
   is texture that used to be words.
   The rule this project follows, which is what the standards actually say once you separate the
   two cases:
     · Text that carries information may never exist ONLY in the scene. A sign is allowed to be
       unreadable at a distance the way a real sign is, but whatever it says must also be reachable
       by walking up to it, or on a board, or in the index. WCAG exempts incidental text and text
       that is part of a picture for exactly this reason — the obligation is on the information,
       not on the pixels.
     · Text that is MEANT to be read in the scene is authored at SCENE_MIN units or more. Below
       that the letters stop resolving in every camera and at every screen size we ship, so a
       smaller number is never a legitimate choice — it is a bug that looks like a style.
   Raising this floor at draw time would only overflow the tile, so it is enforced where the art is
   authored, and the smoke reads the source and fails the build on anything under it. */
const SCENE_MIN=7;
function sizeCanvas(){
  const w=$("vp").clientWidth,scale=window.devicePixelRatio||1;
  cv.style.height=(w*VH/VW)+"px";
  cv.width=VW*scale; cv.height=VH*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  /* The world's height used to be width x 0.8 in every camera — the 2D tile grid's 5:4. Nobody
     chose 266px on a phone; it fell out of ten-by-eight tiles, and then every panel and button was
     hand-placed against it. A 3D camera has no picture to protect (see t3Resize), so when it is
     the one running, the world takes a share of the SCREEN instead: about 45% of it rather than
     31%, and the camera takes the shape it is given. `svh` is the small viewport height, so the
     world does not jump when the browser's address bar slides away. The flat cameras are untouched
     — they draw a fixed bitmap and keep their 5:4, so nothing letterboxes and no pixel art is
     stretched. Never shorter than it is today. */
  const c3=$("cv3");
  if(c3){
    if(camMode==="3d"){
      const svh=(window.visualViewport&&window.visualViewport.height)||window.innerHeight||600;
      c3.style.height=Math.round(Math.max(w*VH/VW,Math.min(svh*0.46,560)))+"px";
    }else c3.style.height=cv.style.height;
  }
  if(typeof t3Resize==="function")try{t3Resize();}catch(e){}
}
window.addEventListener("resize",sizeCanvas);
const C={floor:"#E7DFC8",floorAlt:"#E1D8BE",rug:"#C9B7E8",wall:"#453D57",wallTop:"#5A5170",
        desk:"#8A6F4D",deskTop:"#A98B62",counter:"#7E8894",plant:"#3E7C4F",pot:"#B06A3C",
        doorWood:"#7A5233",doorWood2:"#8F6440",doorFrame:"#4A331F"};
let camXg=0,camYg=0;
/* ---------- isometric 2.5D camera (IDEAS §10, v1) ----------
   A second RENDERER over the same world — the entities-as-data payoff. Floors become
   diamonds, solids extrude into blocks colored from the mini-map tables, people and
   animals render as upright billboards at their projected feet, depth by painter's
   sort. Ships as a Settings camera toggle beside top-down; admin painting stays
   top-down-only (tap→tile math differs). */
/* the default camera is content's call (CAMDEF); a device's stored choice wins.
   ONE list, used for both — they were two hand-written whitelists and both omitted
   "3d", so camSet() happily SAVED a 3D choice that boot then refused to read back:
   picking 3D and reloading silently dropped you to another camera, and CAMDEF="3d"
   was ignored outright. */
/* WHICH cameras this game has — a pack's choice, not the engine's (docs/TAGS.md L15).
   The owner's point: a game may not need 3D. A pack declaring ["top","front"] shows two
   buttons, never offers a camera it has no art for, and never pays for a renderer it does not use.
   Say nothing and you get all four, so neither shipping game changes. Unknown names are dropped
   rather than trusted: a typo must not put a button on screen that leads nowhere. */
const CAMALL=["top","front","iso","3d"];
const CAMS=(typeof CAMERAS!=="undefined"&&Array.isArray(CAMERAS)&&CAMERAS.filter(c=>CAMALL.includes(c)).length)
  ?CAMALL.filter(c=>CAMERAS.includes(c)):CAMALL;
let camMode=(typeof CAMDEF!=="undefined"&&CAMS.includes(CAMDEF))?CAMDEF:"top";
try{const cm0=localStorage.getItem(SK("cam"));if(CAMS.includes(cm0))camMode=cm0;}catch(e){}
const ISW=44,ISH=22;
let isoOg=[0,0];   /* the iso camera's origin, written by drawIso the way camXg is written by the flat ones: a guard reads where the camera WAS instead of doing its arithmetic a second time */
let ISOCOL=null;
/* No "1" here on purpose: drawIso's block pass runs only for SOLID glyphs, and the stairs are
   walkable, so IZH["1"]=10 sat here being read by nothing at all. Deleted 2026-09-04 rather
   than corrected — a number that disagrees with the drawing will be trusted by somebody. */
const IZH={"#":20,B:20,Q:17,Z:17,U:20,W:12,V:10,D:9,K:9,T:8,S:13,H:8,I:9,A:9,P:11,F:7,G:9,X:8,"~":2,"9":11,   /* C dropped 2026-09-04: it stopped being solid, and this pass runs for solids only */
  /* THE KITCHEN WALL'S PIECES AND THE CLOSET (2026-10-30), measured against the engine's own: a tall white good is the
     fridge's 12; a piece hung high is drawn from the floor to its top, as the bookcase's 13; a piece under the worktop is a
     step under the counter's 9; the worktop is the counter's; the closet stands over a person, a wardrobe's 15. A kitchen
     column (◧) is as tall as the tallest place in it, asked of the layout (isoH, below), and 9 when nothing is laid. */
  "▉":12,"⬒":13,"⊤":13,"⬓":8,"☷":8,"━":9,"◧":9,"⎕":15,
  /* THE STREET'S FIVE (2026-12-08): a block a lamp post's height, and the rest as tall as they stand, the wall's 20 a tile */
  "⫯":16,"◡":8,"⚱":10,"⨅":6,"⊺":5};
/* a pack-declared tile takes its iso height from its declared lift (lift 13 ≈ 20px, the
   wall) — this table used to be the only source, so a content window stood 6px short */
const izh=g=>IZH[g]||((TILES[g]&&TILES[g].lift)?Math.round(TILES[g].lift*1.5):14);
/* how tall the iso block on a tile stands — ONE answer, read by the block pass below and by the drone's
   marks (#271), so the lamp's corners sit on the roof this camera actually drew and cannot drift from it */
const isoH=(w,x,y)=>{const gch=w.grid[y][x],wg=winAt(w,x,y);if(wg)return Math.round(izh(wg)*0.45);
  if(gch==="J")return 12;if(gch===KITCOL){const k=kitIso(w,x,y);if(k)return k.h;}
  if(gch===OUTLINEG){const o=olAt(world,x,y);if(o)return Math.round(Math.min(o.h,3)*20);}   /* a building from an outline: its own height, a wall a tile (grep "BUILDINGS FROM OUTLINES") */
  return IZH[gch]||izh(w.rows[y][x]);};
const shadeHex=(h,amt)=>amt>=0?mixHex(h,"#FFFFFF",amt):mixHex(h,"#000000",-amt);
function isoDiamond(cx,cy,col){ctx.fillStyle=col;ctx.beginPath();
  ctx.moveTo(cx,cy-ISH/2);ctx.lineTo(cx+ISW/2,cy);ctx.lineTo(cx,cy+ISH/2);ctx.lineTo(cx-ISW/2,cy);
  ctx.closePath();ctx.fill();}
function isoBlock(cx,cy,base,h){
  const ty=cy-h;
  ctx.fillStyle=shadeHex(base,-0.32);ctx.beginPath(); /* left face */
  ctx.moveTo(cx-ISW/2,cy);ctx.lineTo(cx,cy+ISH/2);ctx.lineTo(cx,cy+ISH/2-h);ctx.lineTo(cx-ISW/2,ty);
  ctx.closePath();ctx.fill();
  ctx.fillStyle=shadeHex(base,-0.5);ctx.beginPath(); /* right face */
  ctx.moveTo(cx+ISW/2,cy);ctx.lineTo(cx,cy+ISH/2);ctx.lineTo(cx,cy+ISH/2-h);ctx.lineTo(cx+ISW/2,ty);
  ctx.closePath();ctx.fill();
  isoDiamond(cx,ty,tc(base));
  ctx.strokeStyle="rgba(15,12,20,.25)";ctx.lineWidth=.7;ctx.stroke();}
function drawIso(){
  const w=CW();
  ISOCOL=ISOCOL||{"#":C.wall,D:C.desk,K:C.counter,T:"#C9A96A",W:"#AEB6BE",V:"#3A3F46",A:"#B08B5A",U:C.wall,
    "▉":"#A9B6C3","⬒":C.desk,"⬓":C.desk,"☷":C.desk,"⊤":C.deskTop,"━":"#A39FAE","◧":C.desk,"⎕":C.desk,   /* the kitchen's and the closet's, their shapes' own colours (2026-10-30) */
    "⫯":"#2B2D31","◡":"#C9B89B","⚱":"#B5643C","⨅":"#8A5A34","⊺":"#34363A",   /* the street's five, their shapes' own colours (2026-12-08) */
    ...BASECOL,...(typeof MAPCOL!=="undefined"?MAPCOL:{})};
  const[qx,qy]=focusXY(),hx=(qx-qy)*ISW/2,hy=(qx+qy)*ISH/2;   /* the camera looks at what you steer: the hero, or the drone (#271) */
  const ox=VW/2-hx,oy=VH/2-hy;isoOg=[ox,oy];
  ctx.fillStyle=tc("#241F2E");ctx.fillRect(0,0,VW,VH);
  const P=(x,y)=>[(x-y)*ISW/2+ox,(x+y)*ISH/2+oy];
  /* floor pass */
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){
    const[cx,cy]=P(x,y);
    if(cx<-ISW||cx>VW+ISW||cy<-ISH-24||cy>VH+ISH+24)continue;
    const ch=w.rows[y][x];
    const fp=FLOORC[world];let fc=fp?((x+y)%2?fp[0]:fp[1]):((x+y)%2?C.floor:C.floorAlt);
    const hsh=(x*374761393+y*668265263)>>>0;
    if((hsh&7)<2)fc=shadeHex(fc,-0.045);
    isoDiamond(cx,cy,tc(fc));
    if(ch==="≈"){isoDiamond(cx,cy,tc("#54555B"));}
    if(petalsOn()&&(!SOLID.has(w.grid[y][x])||(TILES[w.grid[y][x]]||{}).kind==="water")&&bridgeDist(w,x,y)<=3){ctx.save();ctx.translate(cx-ISW/4,cy-ISH/4);ctx.scale(0.5,0.5);petalSpill(w,x,y,0,0,1);ctx.restore();}
    else if(ch==="-"){isoDiamond(cx,cy,tc("#8F9096"));}
    else if(ch==="R"){ctx.save();ctx.translate(cx,cy);ctx.scale(0.75,0.75);ctx.translate(-cx,-cy);isoDiamond(cx,cy,tc(C.rug));ctx.restore();}
    /* the isometric camera had its OWN hardcoded flower bed — three pink dots, three literal
       hexes, not a call to the tile's painter — so a pack overriding `b` got the new bed in three
       cameras and the old one here. Found by Pili, 2026-09-16, while costing the marigolds; it is
       a shape this engine had been warned about, a renderer that never asks the question. It asks. */
    else if(ch==="b"){petalPal().slice(1,4).map((c,i)=>[[-7,0],[3,-3],[6,3]][i].concat(c)).forEach(f=>{
      ctx.fillStyle=f[2];ctx.beginPath();ctx.arc(cx+f[0],cy+f[1],2,0,7);ctx.fill();});}
    else if(ch==="g"){ctx.strokeStyle=tc("#5FA86A");ctx.lineWidth=1.4;ctx.lineCap="round";
      [[-6,0],[0,-2],[6,1]].forEach(q=>{ctx.beginPath();ctx.moveTo(cx+q[0],cy+q[1]+3);ctx.lineTo(cx+q[0]+1.5,cy+q[1]-5);ctx.stroke();});}
    else if(DOORSET.has(ch)||ch==="2"){ /* Y and 1 dropped 2026-09-04: they stand as real blocks now */
      if(DOORSET.has(ch)){ctx.save();ctx.translate(cx,cy);ctx.scale(0.55,0.55);ctx.translate(-cx,-cy);
        isoDiamond(cx,cy,"#E0B45C");ctx.restore();
        ctx.globalAlpha=0.25+0.2*Math.sin(Date.now()/380);isoDiamond(cx,cy,"#FFE9A8");ctx.globalAlpha=1;}
      else{ctx.save();ctx.translate(cx,cy);ctx.scale(0.45,0.45);ctx.translate(-cx,-cy);
        isoDiamond(cx,cy,ch==="Y"?"#C0392B":"#E0B45C");ctx.restore();}}
  }
  /* WHAT LIES ON THE GROUND is laid onto its tile's diamond by `lay`: the top camera's own painter, written for a
     32-px tile square with (sx,sy) its top-left, through the one transform that takes that square to this camera's
     44×22 diamond about P's centre — so it is the same mark on the same tile, and a block in front, or a person
     standing on it, covers it the way they cover the floor. One transform for every ground mark here.
     The petals a walker drops (#284) lie here, before the depth pass. They were handed P as if it named the tile's
     top-left, when P names the diamond's centre, and painted after the depth sort: their middle 17 px right of and
     16 px below the middle of the tile they fell on, not one pixel of them on it, standing upright, over the people
     and blocks round them (test/engine.smoke.js, grep `petalsOnTheirTile`).
     What the dog leaves (#267): a hole lies here too; the other thing stands, in the depth pass below, where the
     people are. */
  const lay=(x,y,paint)=>{const[cx,cy]=P(x,y);
    if(cx<-ISW||cx>VW+ISW||cy<-ISH-24||cy>VH+ISH+24)return;
    ctx.save();ctx.transform(ISW/2/TS,ISH/2/TS,-ISW/2/TS,ISH/2/TS,cx,cy);paint(-TS/2,-TS/2);ctx.restore();};
  petalTrail(world,null,lay);
  const decs=decalsNow();
  decs.forEach(({dc,a})=>{if(DECALFLAT[dc.kind])lay(dc.x,dc.y,(sx,sy)=>drawDecal(ctx,sx,sy,dc,a));});
  /* depth pass: blocks + actors, painter's order */
  const R=[];
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){
    const gch=w.grid[y][x],wg=winAt(w,x,y);
    if(!SOLID.has(gch)&&!wg)continue;
    const[cx,cy]=P(x,y);
    if(cx<-ISW||cx>VW+ISW||cy<-ISH-40||cy>VH+ISH+40)continue;
    if(wg)R.push({d:x+y,f:()=>isoBlock(cx,cy,ISOCOL[wg]||C.wall,isoH(w,x,y))}); /* the counter she stands behind */
    else if(gch==="J")R.push({d:x+y,f:()=>{isoBlock(cx,cy,"#6E4A2C",isoH(w,x,y));
      const t2=Math.sin(Date.now()/900+x)*1.2;
      ctx.fillStyle=tc("#4E8A58");
      [[-9,-1,9],[9,-1,9],[0,-7,10]].forEach(q=>{ctx.beginPath();ctx.arc(cx+q[0]+t2,cy-16+q[1],q[2],0,7);ctx.fill();});
      ctx.fillStyle=art("bloom","#B08FE0");[[-8,-4],[4,-9],[8,0],[-2,-2]].forEach(q=>{
        ctx.beginPath();ctx.arc(cx+q[0]+t2,cy-16+q[1],1.6,0,7);ctx.fill();});canopyDress(ctx,cx+t2,cy-16);}});
    else if(gch===KITCOL&&kitIso(w,x,y))R.push({d:x+y,f:()=>isoBlock(cx,cy,kitIso(w,x,y).c,isoH(w,x,y))});   /* a kitchen column, in its tallest place's colour */
    else if(gch===KITCOL&&w===CW()&&kitFreeAt(x,y)){}   /* a free square of a kitchen wall: the floor shows (grep "THE KITCHEN BUILDER") */
    else R.push({d:x+y,f:()=>isoBlock(cx,cy,(gch===OUTLINEG&&olAt(world,x,y)?olCap(olAt(world,x,y)):0)||ISOCOL[gch]||ISOCOL[w.rows[y][x]]||C.wall,isoH(w,x,y))});
  }
  /* THE WELL, LOOKED INTO (the owner chose option B). This camera drew the hole as ordinary
     floor with a chevron on it and stood the hero on top — the same fault the front camera had.
     It is drawn in the DEPTH pass rather than the floor pass on purpose: a sunken lid reaches
     half a diamond past its own tile, and in the floor pass the next row would paint over it.
     You see the two FAR walls of the shaft (the diamond's north edges, extruded down) and the
     tread at the bottom of them. */
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){
    const dp=isoWellPx(w,x,y);if(dp<=0)continue;
    const[cx,cy]=P(x,y);
    if(cx<-ISW||cx>VW+ISW||cy<-ISH-40||cy>VH+ISH+40)continue;
    const g=w.rows[y][x];
    R.push({d:x+y-0.02,f:()=>{
      ctx.fillStyle=tc("#221C29");ctx.beginPath();
      ctx.moveTo(cx-ISW/2,cy);ctx.lineTo(cx,cy-ISH/2);ctx.lineTo(cx+ISW/2,cy);
      ctx.lineTo(cx+ISW/2,cy+dp);ctx.lineTo(cx,cy-ISH/2+dp);ctx.lineTo(cx-ISW/2,cy+dp);
      ctx.closePath();ctx.fill();
      isoDiamond(cx,cy+dp,tc(g==="▼"?"#8C8578":"#C2BAA6"));   /* the tread's lid — the one surface down there facing the light from the floor above */
      ctx.fillStyle="rgba(255,255,255,.16)";ctx.beginPath();  /* its nosing */
      ctx.moveTo(cx-ISW/2,cy+dp);ctx.lineTo(cx,cy-ISH/2+dp);ctx.lineTo(cx,cy-ISH/2+dp+2);ctx.lineTo(cx-ISW/2,cy+dp+2);ctx.closePath();ctx.fill();}});
  }
  /* STANDING TILES. A `stand` tile is walkable, so the block pass above skips it — and
     isoBlock paints flat faces and a diamond top, never the art, so routing them THERE turns a
     trolley stop into a coloured slab (tried it, 2026-09-04). They billboard their profile
     instead, exactly like an actor, between the blocks at this depth and the people. */
  /* AND THE AGILITY GEAR, which this pass never drew at all (mq-v232): it is `stand` with no side drawing, so
     `standsUp` turned it away, the block pass above skips anything walkable, and the floor pass has no case for it —
     in this camera Meridian's park had no course. Its own drawing is already a picture of the thing standing (two
     posts and a bar, an arch, the poles), so it stands here as that picture, the way the trolley stop does. Only a
     `gear` tile takes this door; every other tile meets the same test it always met. */
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){
    const g=w.rows[y][x];if(!standsUp(g)&&!(stands(g)&&(TILES[g]||{}).kind==="gear"))continue;
    const[cx,cy]=P(x,y);
    if(cx<-ISW||cx>VW+ISW||cy<-ISH-40||cy>VH+ISH+40)continue;
    const tf=sideArt(g);if(!tf)continue;
    R.push({d:x+y+0.35,f:()=>tf({sx:cx-16,sy:cy-25,x,y,canopy:()=>{}})});
  }
  const bill=(gx,gy,fn)=>{const[cx,cy0]=P(gx,gy),cy=cy0+isoLiftPx(w,Math.round(gx),Math.round(gy));
    /* iso lifts the PERSON for all three heights; the raised TILE art is still flat here, because
       isoBlock paints faces and a diamond lid and never the art — routing the bridge's planks
       through it would turn the deck into a coloured slab, which this file already learned once
       with the trolley stop. Named rather than hidden. */
    if(cx>-ISW&&cx<VW+ISW&&cy>-40&&cy<VH+40)R.push({d:gx+gy+0.51,f:()=>fn(cx-16,cy-25)});};
  /* before the people, so somebody standing on the same tile is drawn over it, as in the flat cameras */
  decs.forEach(({dc,a})=>{if(!DECALFLAT[dc.kind])bill(dc.x,dc.y,(bx,by)=>drawDecal(ctx,bx,by,dc,a));});
  w.npcs.forEach(n=>bill(n.fx===undefined?n.x:n.fx,n.fy===undefined?n.y:n.fy,(bx,by)=>{
    drawPerson(ctx,bx,by,npcWhimsy(n),{dir:"down",idle:Math.sin(Date.now()/500+n.x)*0.8,who:n.npc||n.key});
    if(hasSay(n))drawSayMark(ctx,bx,by);
    drawEmote(n,bx,by);}));
  if(world===AW("dog"))bill(DOG.fx,DOG.fy,(bx,by)=>drawDog(ctx,bx,by));
  if(world===AW("cat"))bill(CAT.fx,CAT.fy,(bx,by)=>drawCat(ctx,bx,by));
  if(world===AW("pig"))bill(PIG.fx,PIG.fy,(bx,by)=>drawPigeon(ctx,PIG,bx,by));
  if(world===AW("loro"))bill(LORO.x,LORO.y,(bx,by)=>drawLoro(ctx,LORO,bx,by));
  CRIT.forEach(cr=>{if(cr.world!==world)return;
    bill(cr.fx,cr.fy,(bx,by)=>{
      if(cr.kind==="butterfly")drawButterfly(ctx,cr,bx,by);
      else if(cr.kind==="colibri")drawColibri(ctx,cr,bx,by);
      else if(cr.kind==="pigeon")drawPigeon(ctx,cr,bx,by);
      else if(cr.kind==="loro")drawLoro(ctx,cr,bx,by);
      else if(cr.kind==="gato")drawGato(ctx,cr,bx,by);
      else if(cr.kind==="beagle")drawBeagle(ctx,cr,bx,by);
      else if(cr.kind==="lab")drawLab(ctx,cr,bx,by);
      else if(cr.kind==="chi")drawChi(ctx,cr,bx,by);
      else if(cr.kind==="aussie")drawAussie(ctx,cr,bx,by);});});
  if(BALL&&BALL.world===world)bill(BALL.fx,BALL.fy,(bx,by)=>drawBall(ctx,bx,by,BALL.phase,BALL.t));
  DOGTHINGS.forEach(o=>{if(o.world===world)bill(o.fx,o.fy,(bx,by)=>drawDogThing(ctx,bx,by,o));});
  bill(fx,fy,(bx,by)=>drawPerson(ctx,bx,by,look,{dir,bob:moving?Math.sin(bob)*2:0,moving,hero:true}));
  /* decor stands up here too. It used to be drawn ONLY top-down and front, so every landmark
     the pack declares — the mural among them — was invisible in the two cameras people play in
     (found at la junta, 2026-09-03). */
  DECOS.forEach(d=>{if(d.world!==world)return;const f=DECODRAW[d.deco];if(!f)return;
    bill(d.x,d.y,(bx,by)=>f(bx,by,d));});
  doorMarks().forEach(d=>bill(d.x,d.y,(bx,by)=>drawDoorMark(ctx,bx,by,0,d.mark)));
  readMarks().forEach(d=>bill(d.x,d.y,(bx,by)=>drawReadMark(ctx,bx,by,0)));
  /* The trolley, the petals and the papel picado are drawn in the top-down and front cameras and
     were drawn in NEITHER here — troDraw2D had exactly two call sites and this was not one of them.
     Measured with the tram running: 1466 pixels changed in top, 1704 in front, and ZERO in iso. Not
     "looks wrong" — a player on this camera watched an empty street while a tram drove down it, and
     test/smoke.js exercises top, front and 3D by name and skips iso, which is why nobody saw it.
     Found by Chava, riding it. `P` is this camera's own tile-to-screen, so the tram lands on the
     rails rather than on a guess.
     IN ITS ROW'S TURN, not last (the owner saw a person who
     seemed to be lying on the trolley): painted after everybody, the car covered a person standing in FRONT of it — 86 pixels
     of him under a car that was behind him, measured. It is a thing on its row: it takes the depth
     queue at its own centre, so whoever is nearer the camera paints over it and whoever is farther
     paints under it, the way the people already do. (The line inspector, crew iteration 12.)
     The petals are no longer drawn here: they lie on the ground, laid by `lay` before the depth pass (#284). */
  {const L=troLine(world);if(L&&TRO.state!=="away"){const n=troCars(L);
    for(let i=0;i<n;i++){const cx=TRO.x+i*(TRO_LEN+TRO_GAP);
      R.push({d:cx+TRO_LEN/2+L.row+0.5,f:(function(k){return function(){troDraw2D(world,P,false,k);};})(i)});}}}
  fiestaTaped2D("iso",world,P,(d,f)=>R.push({d,f})); /* a taped string is ON a block, so it takes the block's turn, a tile at a time */
  R.sort((a,b)=>a.d-b.d).forEach(r=>r.f());
  fiestaDraw2D(world,P,false);
  /* shared time-of-day wash (door spills are top-down-only for now) */
  const dnow=new Date(),hr=dnow.getHours()+dnow.getMinutes()/60;
  let wash=null;
  if(themeName==="sunset")wash="rgba(255,150,60,.10)";
  else if(hr>=20.5||hr<6)wash="rgba(28,38,92,.20)";
  else if(hr>=18||hr<8)wash="rgba(255,150,60,.07)";
  if(wash){ctx.fillStyle=wash;ctx.fillRect(0,0,VW,VH);}
  droneFlat("iso",0,0,P);   /* last: it is in the air (#271) */
}
function camSet(m){
  /* a game only has the cameras it declares (CAMS). Refusing here rather than trusting the caller
     is what makes the seam safe: a saved choice from before a pack dropped a camera, a stale button,
     a test, all land on something the game can actually draw instead of a blank canvas. */
  if(!CAMS.includes(m))m=CAMS.includes(camMode)?camMode:CAMS[0];
  camMode=m;
  mqStore(SK("cam"),m);
  document.querySelectorAll("#camRow button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.cam===camMode?"true":"false"));
  const is3=camMode==="3d",c3=$("cv3");
  if(c3)c3.hidden=!is3;
  cv.hidden=is3;
  sizeCanvas();  /* the world's height depends on which camera is running now */
  if($("rot3d"))$("rot3d").hidden=!is3;
  if(typeof camZoomShow==="function"&&typeof CAMZ!=="undefined")camZoomShow();   /* the zoom's two buttons go where the turn goes (grep "THE CAMERA'S ZOOM") */
  if(kitBuildReady)kitBuildShow();}
document.querySelectorAll("#camRow button").forEach(b=>b.addEventListener("click",()=>camSet(b.dataset.cam)));
/* ═══════════ THE CAMERA'S ZOOM (2026-10-30) — the 3D camera in and out, for a world that asks ═══════════
   `CAMZOOM = true` in a world's content, or `{min, max}`: how near and how far the camera may come, as a share of where
   it stands today (1), held inside 0.4 to 2. The camera keeps its angle and moves along its own line toward the person,
   so the walls that cut away for you are the same walls. Moved by the wheel over the 3D picture, by two fingers pinched
   or spread on it, and by two buttons beside the turn (↻), named in the world's words (`zoomIn`, `zoomOut`). Kept for
   the visit, never stored. A world that says nothing has no buttons, no wheel, no pinch, and the camera exactly where it
   always stood: camZoomF() is 1 for it, and nothing else here runs. */
const CAMZ=(()=>{const Z=typeof CAMZOOM!=="undefined"?CAMZOOM:undefined;
  if(Z!==true&&!(Z&&typeof Z==="object"))return {on:false};
  const n=(v,d)=>typeof v==="number"&&isFinite(v)?Math.max(0.4,Math.min(2,v)):d;
  let lo=n(Z.min,0.5),hi=n(Z.max,1.6);if(lo>hi)[lo,hi]=[hi,lo];
  return {on:true,lo,hi};})();
let camZoom=CAMZ.on?Math.max(CAMZ.lo,Math.min(CAMZ.hi,1)):1;
const camZoomF=()=>CAMZ.on?camZoom:1;
function camZoomBy(k){if(!CAMZ.on||!(k>0))return;camZoom=Math.max(CAMZ.lo,Math.min(CAMZ.hi,camZoom*k));camZoomShow();}
/* TWO FINGERS ARE A PINCH, never a walk and never a tap: every finger that was part of one is remembered until it lifts,
   and a moment after, so the tap and the swipe below, which hear the same lift, both know (camPinched). */
const CAMPINCH=new Map(),CAMPINCHED=new Set();let camPinch0=null;
const camPinching=()=>CAMZ.on&&CAMPINCHED.size>0;
const camPinched=id=>CAMZ.on&&CAMPINCHED.has(id);
function camZoomShow(){if(!CAMZ.on)return;const vp=$("vp");if(!vp)return;const t=T()||{};
  [["zoomIn3d","+",t.zoomIn||uiDef("zoomIn"),106,1/1.2,camZoom<=CAMZ.lo+1e-9],["zoomOut3d","−",t.zoomOut||uiDef("zoomOut"),154,1.2,camZoom>=CAMZ.hi-1e-9]].forEach(([id,txt,name,top,k,end])=>{
    let b=$(id);
    if(!b){b=document.createElement("button");b.id=id;b.type="button";b.textContent=txt;
      Object.assign(b.style,{position:"absolute",right:"12px",top:top+"px",width:"40px",height:"40px",border:"none",borderRadius:"50%",
        background:"rgba(20,16,30,.55)",color:"#EDE9F5",fontSize:"1.3rem",lineHeight:"1",cursor:"pointer",zIndex:"3"});
      b.addEventListener("click",e=>{e.preventDefault();camZoomBy(k);});vp.appendChild(b);}
    b.setAttribute("aria-label",name);b.title=name;b.hidden=camMode!=="3d";b.disabled=end;b.style.opacity=end?"0.45":"1";});}
if(CAMZ.on){const c3=$("cv3");
  if(c3){c3.addEventListener("wheel",e=>{if(camMode!=="3d"||$("world").hidden)return;e.preventDefault();
      camZoomBy(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*0.004));},{passive:false});
    c3.addEventListener("pointerdown",e=>{CAMPINCH.set(e.pointerId,[e.clientX,e.clientY]);
      if(CAMPINCH.size===2){const[a,b]=[...CAMPINCH.values()];camPinch0={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,z:camZoom};
        CAMPINCH.forEach((v,k)=>CAMPINCHED.add(k));held=null;}});
    c3.addEventListener("pointermove",e=>{if(!CAMPINCH.has(e.pointerId))return;CAMPINCH.set(e.pointerId,[e.clientX,e.clientY]);
      if(camPinch0&&CAMPINCH.size===2){const[a,b]=[...CAMPINCH.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1;
        camZoom=Math.max(CAMZ.lo,Math.min(CAMZ.hi,camPinch0.z*camPinch0.d/d));camZoomShow();}});
    const up=e=>{CAMPINCH.delete(e.pointerId);if(CAMPINCH.size<2)camPinch0=null;
      if(CAMPINCHED.has(e.pointerId))setTimeout(()=>CAMPINCHED.delete(e.pointerId),0);};
    c3.addEventListener("pointerup",up);c3.addEventListener("pointercancel",up);}}

/* and the row shows what the game HAS. A button for a camera this pack never declared is a promise
   the game cannot keep, so it is not on screen at all. */
document.querySelectorAll("#camRow button").forEach(b=>{if(!CAMS.includes(b.dataset.cam))b.hidden=true;});
document.querySelectorAll("#easeRow button").forEach(b=>b.addEventListener("click",()=>{if(typeof camEaseSet==="function")camEaseSet(b.dataset.ease);}));
/* ---------- tile renderer registry (graphics-prep, IDEAS §7 step 1) ----------
   Every glyph draws via TILEDRAW[ch](rc), rc={sx,sy,x,y,canopy}. Content packs
   may override or add art via TILEART (typeof-guarded, like CRITTERS/EGGS) —
   per-glyph art is data now, completing the entities-as-data law for the world. */
const TILEDRAW={};
TILEDRAW["#"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle=tc(C.wall);ctx.fillRect(sx,sy,TS,TS);ctx.fillStyle=tc(C.wallTop);ctx.fillRect(sx,sy,TS,6);};
TILEDRAW["B"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle=tc("#5C4A50");ctx.fillRect(sx,sy,TS,TS);ctx.fillStyle=tc("#6E5A60");ctx.fillRect(sx,sy,TS,5);
      drawPanes(ctx,"B",sx,sy);}; /* the two windows are TILES.B.win, drawn — see drawPane. They were two flat rectangles a shade off the wall until 2026-09-17, which is why every sill in this game stood on nothing. */
TILEDRAW["R"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle=tc(C.rug);ctx.fillRect(sx+2,sy+2,TS-4,TS-4);};
TILEDRAW["≈"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle=tc("#54555B");ctx.fillRect(sx,sy,TS,TS);
      if(y%2===0){ctx.fillStyle=tc("#6A6B72");ctx.fillRect(sx+4,sy+15,10,2);}};
TILEDRAW["-"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle=tc("#54555B");ctx.fillRect(sx,sy,TS,TS);
      ctx.fillStyle=tc("#D8D6CE");ctx.fillRect(sx+3,sy+4,TS-6,5);ctx.fillRect(sx+3,sy+14,TS-6,5);ctx.fillRect(sx+3,sy+24,TS-6,5);};
TILEDRAW["F"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle=tc("#A87F4F");for(let i=0;i<4;i++)ctx.fillRect(sx+2+i*8,sy+4,6,TS-8);
      ctx.fillStyle=tc("#8B6A42");ctx.fillRect(sx,sy+8,TS,3);ctx.fillRect(sx,sy+21,TS,3);};
TILEDRAW["J"]=rc=>{const{sx,sy,x,y}=rc; /* jacaranda: trunk here, canopy in a later pass so it overhangs */
      ctx.fillStyle="#6E4A2C";ctx.fillRect(sx+13,sy+12,6,17);
      ctx.fillStyle="#59391F";ctx.fillRect(sx+13,sy+12,2,17);
      rc.canopy(sx,sy);};
/* ═══════════ THE FLOWER BED IS CEMPASÚCHIL (the owner asked for marigolds) ═══════
   Measured before drawing, and the measurements are the argument:
     · There is not one marigold FLOWER anywhere in this game. Everything named marigold is a
       PETAL — the bridge deck's heap, the trail, the ofrenda's arch, the garland — or a colour
       swap. A deck under tens of thousands of petals and no plant they came off. That is the
       `how-its-made` fault exactly: variation entering at a step that never happened. A petal is
       what is left after somebody pulled a head apart; drawing only the aftermath is why the
       season reads as confetti.
     · The one tile whose entire job is flowers could not see the season at all. Five hardcoded
       circles, pink, so six beds stayed pink ON THE DAY OF THE DEAD.
     · And two of its four hues were the same colour in greyscale: #D77FA8 is luma 158.0 and
       #E08A5A is 158.2. Δ0.2 of 255. The bed was one texture wearing four names.
   THE FLOWER, at 32px, is three marks and no more survive: WIDER THAN TALL (a circle reads as a
   ball or a fruit; the flattening is what says flower), a RAGGED RIM of six lobes (at 8px across
   the rim is ~25px of arc, so a lobe gets 4px — eight lobes becomes a stipple), and A GREEN CUP
   UNDER IT, which is the cheapest separator from every other orange thing in this city: an orange
   mass with green under it is a flower, an orange mass alone is a traffic cone.
   Three open heads and two buds, not five heads — same plant, different age, one sheet of soil, and
   that is what makes a bed read as GROWN rather than stamped. It costs nothing.
   The colours come from `petalPal()`, which returns the marigold gradient WITH NO SEASON ON and the
   identical array in season — so the flower and its own fallen petals are the same six colours, the
   bed looks the same in March as in October, and a season still changes only colour. */
function drawBed(g,sx,sy,seed){
  const P=petalPal();                                   /* [deep, undercut, body, lit, crown, pale] */
  const DEEP=P[0],UNDER=P[1],BODY=P[3]||P[2],CROWN=P[5]||P[4];
  g.fillStyle=tc("#7A5A3C");g.beginPath();g.roundRect(sx+3,sy+6,TS-6,TS-10,6);g.fill();
  g.fillStyle="rgba(24,16,8,.16)";g.beginPath();g.roundRect(sx+3,sy+6,TS-6,4,3);g.fill();  /* the soil has a lip */
  const head=(hx,hy,r)=>{
    g.fillStyle="rgba(30,18,8,.30)";                    /* it sits IN the soil */
    g.beginPath();g.ellipse(hx+0.5,hy+r*0.72,r*0.95,r*0.38,0,0,7);g.fill();
    g.strokeStyle=tc("#3E7C4F");g.lineWidth=1;          /* stem */
    g.beginPath();g.moveTo(hx,hy+r*0.5);g.lineTo(hx,hy+r*1.25);g.stroke();
    g.fillStyle=tc("#3E7C4F");                          /* the calyx cup — the separator */
    g.beginPath();g.ellipse(hx,hy+r*0.52,r*0.72,r*0.34,0,0,7);g.fill();
    g.fillStyle=UNDER;                                  /* the rim, six lobes, ragged by construction */
    for(let i=0;i<6;i++){const a=i*Math.PI/3+seed*0.7;
      g.beginPath();g.ellipse(hx+Math.cos(a)*r*0.62,hy+Math.sin(a)*r*0.46,r*0.42,r*0.34,a,0,7);g.fill();}
    g.fillStyle=BODY;                                   /* the head: WIDER THAN TALL */
    g.beginPath();g.ellipse(hx,hy,r,r*0.86,0,0,7);g.fill();
    g.fillStyle=CROWN;                                  /* the key is upper-left, so only those lobes lift */
    [[-0.42,-0.40],[0.06,-0.52],[-0.60,-0.02]].forEach(([dx,dy])=>{
      g.beginPath();g.ellipse(hx+dx*r,hy+dy*r,r*0.30,r*0.24,0,0,7);g.fill();});
    g.strokeStyle=DEEP;g.lineWidth=0.9;                 /* two notches, never a starburst */
    [-0.5,0.55].forEach(a=>{g.beginPath();g.moveTo(hx+Math.cos(a)*r*0.15,hy+Math.sin(a)*r*0.15);
      g.lineTo(hx+Math.cos(a)*r*0.8,hy+Math.sin(a)*r*0.7);g.stroke();});};
  const bud=(hx,hy,r)=>{                                /* same plant, younger: body only, no crown */
    g.strokeStyle=tc("#3E7C4F");g.lineWidth=1;
    g.beginPath();g.moveTo(hx,hy+r*0.4);g.lineTo(hx,hy+r*1.5);g.stroke();
    g.fillStyle=tc("#3E7C4F");g.beginPath();g.ellipse(hx,hy+r*0.5,r*0.7,r*0.42,0,0,7);g.fill();
    g.fillStyle=UNDER;g.beginPath();g.ellipse(hx,hy,r,r*0.92,0,0,7);g.fill();};
  head(sx+10,sy+14,4.2); head(sx+21,sy+12,3.8); head(sx+15,sy+21,4.0);
  bud(sx+25,sy+19,2.1);  bud(sx+6,sy+21,1.9);
}
TILEDRAW["b"]=rc=>{const{sx,sy,x,y}=rc;drawBed(ctx,sx,sy,((x*7+y*13)%5)/5);};
TILEDRAW["g"]=rc=>{const{sx,sy,x,y}=rc; /* grass tuft on the floor tile */
      ctx.strokeStyle=tc("#5FA86A");ctx.lineWidth=1.6;ctx.lineCap="round";
      [[8,0],[13,-2],[18,1],[23,-1]].forEach(p=>{ctx.beginPath();
        ctx.moveTo(sx+p[0],sy+24);ctx.quadraticCurveTo(sx+p[0]+p[1],sy+18,sx+p[0]+p[1]*1.6,sy+13);ctx.stroke();});};
TILEDRAW["G"]=rc=>{const{sx,sy,x,y}=rc; /* a construction barricade: an orange board with white stripes on
      two legs. It was an orange frame with two rails, which stood up in 3D as a ladder (owner). */
      ctx.fillStyle="#C25A1E";ctx.fillRect(sx+5,sy+14,4,15);ctx.fillRect(sx+23,sy+14,4,15);   /* legs */
      ctx.fillRect(sx+5,sy+21,22,2.5);                                                      /* the lower rail */
      ctx.fillStyle="#E0662B";ctx.fillRect(sx+2,sy+7,28,8);                                   /* the board */
      ctx.fillStyle="#F4F1EA";for(let i=0;i<3;i++){const x0=sx+5+i*8;ctx.beginPath();ctx.moveTo(x0,sy+15);ctx.lineTo(x0+4,sy+7);ctx.lineTo(x0+7,sy+7);ctx.lineTo(x0+3,sy+15);ctx.closePath();ctx.fill();}};
TILEDRAW["C"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle="#E0662B";ctx.beginPath();ctx.moveTo(sx+16,sy+8);ctx.lineTo(sx+23,sy+26);ctx.lineTo(sx+9,sy+26);ctx.closePath();ctx.fill();
      ctx.fillStyle="#F4F1EA";ctx.fillRect(sx+11.5,sy+17,9,3);};
TILEDRAW["X"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle="#E7C25A";ctx.fillRect(sx+4,sy+4,TS-8,TS-12);ctx.fillStyle="#6B5210";
      ctx.font="14px serif";ctx.textAlign="center";ctx.fillText("🚧",sx+16,sy+19);ctx.textAlign="start";
      ctx.fillStyle="#8B6A42";ctx.fillRect(sx+14,sy+24,4,6);};
TILEDRAW["1"]=rc=>{const{sx,sy}=rc; /* STAIRS, from above. Four flat grey bars between two brown
      posts read as a five-bar GATE — and as the trolley track "-" and the agility hurdle "3",
      which are the same shape: three glyphs, one shape language, three meanings. A flight reads
      in PLAN from three things and none of them is stripes: stringers that CONVERGE (two lines
      going away from you), a hard NOSING shadow under every tread, and a dark HEAD at the far
      end — the opening you climb into. This flight rises NORTH, up-screen. Since 2026-09-06 the
      engine also has a flight that runs EAST along a wall — ⊓ ≡ ▲ ▼ ◺ below (#4): a mass you
      walk beside, treads you walk on, a head that is the portal. Two conventions, each
      declared by its glyph; a pack picks one per flight. */
  ctx.fillStyle="rgba(15,12,20,.22)";ctx.fillRect(sx+4,sy+29.5,24,2);        /* the bottom step casts onto the floor */
  ctx.fillStyle="#241F2E";ctx.fillRect(sx+8,sy+3,16,7);                      /* HEAD — the dark opening at the top */
  const TR=["#C6BEAA","#B9B19D","#ACA490","#9F9783","#928A76"];              /* light at your feet, dark under the floor above */
  for(let i=0;i<5;i++){                                                      /* i=0 is the step nearest you */
    const t=i/4,ty=sy+26-i*4,ix=sx+5+t*3,iw=22-t*6;                          /* the run narrows as it goes away */
    ctx.fillStyle=TR[i];ctx.fillRect(ix,ty,iw,4);                            /* TREAD — the surface you stand on */
    ctx.fillStyle="rgba(15,12,20,.42)";ctx.fillRect(ix,ty+3,iw,1);           /* NOSING shadow — the one line that says "step" */
  }
  ctx.fillStyle="#7A5A32";ctx.beginPath();                                   /* STRINGER, left — lit; the city's key is upper-left */
  ctx.moveTo(sx+2,sy+30);ctx.lineTo(sx+5,sy+30);ctx.lineTo(sx+8.5,sy+8);ctx.lineTo(sx+6,sy+8);ctx.closePath();ctx.fill();
  ctx.fillStyle="#4A331F";ctx.beginPath();                                   /* STRINGER, right — shaded */
  ctx.moveTo(sx+30,sy+30);ctx.lineTo(sx+27,sy+30);ctx.lineTo(sx+23.5,sy+8);ctx.lineTo(sx+26,sy+8);ctx.closePath();ctx.fill();
  ctx.lineCap="round";
  ctx.strokeStyle="rgba(15,12,20,.28)";ctx.lineWidth=2;                      /* the handrail's shadow across the treads — the depth cue */
  ctx.beginPath();ctx.moveTo(sx+9,sy+26);ctx.lineTo(sx+11.5,sy+9);ctx.stroke();
  ctx.strokeStyle="#A88650";ctx.lineWidth=2;                                 /* HANDRAIL, one side only — two rails at 32px is noise */
  ctx.beginPath();ctx.moveTo(sx+7,sy+26);ctx.lineTo(sx+9.5,sy+9);ctx.stroke();
  ctx.lineCap="butt";ctx.lineWidth=1;                                        /* ctx is shared — hand it back clean */
};
TILEDRAW["2"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle="#E0B45C";ctx.font="700 15px sans-serif";ctx.textAlign="center";
      ctx.fillText("»",sx+16,sy+21);ctx.textAlign="start";};
TILEDRAW["Q"]=rc=>{const{sx,sy,x,y}=rc; /* restaurant storefront: terracotta facade + striped awning +
      a window with a steaming bowl in it. The cold read (IDEAS §15.8) saw "a red building,
      an awning, two blank windows" — the mullion split the window into two blanks and
      nothing said food. The mercado reads because it shows produce; this shows a meal. */
      ctx.fillStyle="#A8503A";ctx.fillRect(sx,sy,TS,TS);
      for(let i=0;i<4;i++){ctx.fillStyle=i%2?"#F2E8D8":"#C0392B";ctx.fillRect(sx+i*8,sy,8,7);}
      ctx.fillStyle="#7A3527";ctx.fillRect(sx,sy+7,TS,2);
      ctx.fillStyle="#F5DFA9";ctx.fillRect(sx+7,sy+11,18,14); /* one window */
      ctx.fillStyle="#C0392B";ctx.beginPath();ctx.arc(sx+16,sy+20,5,0,Math.PI);ctx.fill(); /* the bowl */
      ctx.fillStyle="#E8A05A";ctx.fillRect(sx+11.5,sy+19,9,1.6); /* what's in it */
      ctx.fillStyle="#F2E8D8";ctx.fillRect(sx+11,sy+19.6,10,1); /* rim */
      ctx.fillStyle="#B9B2A6";[13,16,19].forEach((wx,i)=>ctx.fillRect(sx+wx,sy+13+(i%2)*1.2,1.2,3.6)); /* steam */
      produce(sx+23,sy+14,"chile",0.75);
      drawPanes(ctx,"Q",sx,sy,{glass:false});};   /* the joinery: a reveal, a lintel and the sill two calaveritas stand on */
TILEDRAW["D"]=rc=>{const{sx,sy,x,y}=rc; /* a desk: top, two legs, a monitor on it, a sheet of paper.
      The cold read saw a cardboard box with a label. */
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx+5,sy+18,3,10);ctx.fillRect(sx+24,sy+18,3,10); /* legs */
      ctx.fillStyle=tc(C.deskTop);ctx.fillRect(sx+2,sy+13,TS-4,5); /* top */
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx+2,sy+18,TS-4,1.5); /* apron */
      ctx.fillStyle="#2B2F38";ctx.fillRect(sx+10,sy+3,12,9);ctx.fillRect(sx+15,sy+12,2,1.5);ctx.fillRect(sx+13,sy+13,6,1); /* monitor + stand */
      ctx.fillStyle="#7FB3D5";ctx.fillRect(sx+11,sy+4,10,7); /* screen */
      ctx.fillStyle="#DDE4EA";ctx.fillRect(sx+23,sy+14,5,3);}; /* paper */
TILEDRAW["K"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle=tc(C.counter);ctx.fillRect(sx+2,sy+6,TS-4,TS-10);ctx.font="12px serif";ctx.fillText("☕",sx+9,sy+22);};
TILEDRAW["P"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle=C.pot;ctx.fillRect(sx+10,sy+18,12,10);ctx.fillStyle=C.plant;
      ctx.beginPath();ctx.arc(sx+16,sy+13,8,0,7);ctx.fill();
      const bl=art("bloom",null);if(bl){ctx.fillStyle=bl; /* every planter blooms cempasúchil in season (Nacho: the cheapest way the season reaches every world) */
        [[-4,-3],[3,-4],[0,1],[-2,4],[4,3]].forEach(q=>{ctx.beginPath();ctx.arc(sx+16+q[0],sy+13+q[1],2.5,0,7);ctx.fill();});
        ctx.fillStyle="rgba(255,255,255,.35)";[[-4,-3],[3,-4],[0,1],[-2,4],[4,3]].forEach(q=>{ctx.beginPath();ctx.arc(sx+16+q[0]-0.5,sy+13+q[1]-0.5,0.6,0,7);ctx.fill();});}};
TILEDRAW["T"]=rc=>{const{sx,sy,x,y}=rc; /* a restaurant table: gingham cloth, two plates, a chair
      either side. The cold read saw a dartboard (cream disc, red dot); without the chairs
      the gingham disc could pass for a pizza. */
      ctx.fillStyle="#5E3B20";ctx.fillRect(sx+0.5,sy+11,3.5,10);ctx.fillRect(sx+28,sy+11,3.5,10); /* chairs */
      ctx.fillStyle="#7A4E2C";ctx.beginPath();ctx.arc(sx+16,sy+16,12,0,7);ctx.fill();
      ctx.save();ctx.beginPath();ctx.arc(sx+16,sy+16,10.5,0,7);ctx.clip();
      ctx.fillStyle="#F2E8D8";ctx.fillRect(sx+4,sy+4,24,24);
      ctx.fillStyle="#C0392B";for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2===0)ctx.fillRect(sx+4+i*4,sy+4+j*4,4,4);
      ctx.restore();
      [[11,16],[21,16]].forEach(([qx,qy])=>{ctx.fillStyle="#FFF";ctx.beginPath();ctx.arc(sx+qx,sy+qy,3.6,0,7);ctx.fill();
        ctx.fillStyle="#C9CDD2";ctx.beginPath();ctx.arc(sx+qx,sy+qy,2.2,0,7);ctx.fill();});};
TILEDRAW["W"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle="#AEB6BE";ctx.fillRect(sx+4,sy+2,TS-8,TS-4);
      ctx.fillStyle="#8E969E";ctx.fillRect(sx+4,sy+14,TS-8,2);
      ctx.fillStyle="#5F676F";ctx.fillRect(sx+21,sy+5,3,7);ctx.fillRect(sx+21,sy+18,3,7);};
/* THE KITCHEN WALL'S PIECES (2026-10-29), each drawn as the fridge is drawn: its front, where it stands in its square.
   Their shapes are in engine/shapes.js (grep "THE KITCHEN WALL"), built from these drawings and their side views below,
   and test/engine.smoke.js measures each shape against what is drawn here. No world lays any of them today. */
const kitDoors=(sx,sy,top,h,pullY)=>{                       /* two frame-and-panel doors side by side, their bars on the inner stiles */
      [1.5,16.5].forEach(dx=>{ctx.fillStyle=tc(C.deskTop);ctx.fillRect(sx+dx,sy+top,14,h);
        ctx.fillStyle=shadeHex(tc(C.deskTop),-0.15);ctx.fillRect(sx+dx+2,sy+top+2,10,h-4);});
      ctx.fillStyle="#D9D4E0";ctx.fillRect(sx+13.6,sy+pullY,1.2,4);ctx.fillRect(sx+17.2,sy+pullY,1.2,4);};
TILEDRAW["▉"]=rc=>{const{sx,sy}=rc; /* the freezer: a white good, three drawers, a bar across the top of each */
      ctx.fillStyle="#A9B6C3";ctx.fillRect(sx+4,sy+2,TS-8,TS-4);
      ctx.fillStyle="#C6D0DB";[3,12,21].forEach(yy=>ctx.fillRect(sx+5,sy+yy,TS-10,8));
      ctx.fillStyle="#5A6068";[4.4,13.4,22.4].forEach(yy=>ctx.fillRect(sx+10,sy+yy,12,1.8));};
TILEDRAW["⬒"]=rc=>{const{sx,sy}=rc; /* upper cupboards: hung high, two doors, the bars low */
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx+1,sy+2,TS-2,13);kitDoors(sx,sy,2.5,12,9.5);};
TILEDRAW["⬓"]=rc=>{const{sx,sy}=rc; /* lower cupboards: on the floor, two doors over a kick, the bars high */
      ctx.fillStyle="#2A2520";ctx.fillRect(sx+2,sy+28,TS-4,3);
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx+1,sy+14,TS-2,14);kitDoors(sx,sy,14.5,13,16);};
TILEDRAW["☷"]=rc=>{const{sx,sy}=rc; /* drawers: three over a kick, a bar across the top of each */
      ctx.fillStyle="#2A2520";ctx.fillRect(sx+2,sy+28,TS-4,3);
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx+1,sy+14,TS-2,14);
      ctx.fillStyle=tc(C.deskTop);[[14.5,3.5],[18.5,4.3],[23.3,4.5]].forEach(([yy,hh])=>ctx.fillRect(sx+1.5,sy+yy,TS-3,hh));
      ctx.fillStyle="#D9D4E0";[15.2,19.3,24.1].forEach(yy=>ctx.fillRect(sx+12,sy+yy,8,1.2));};
TILEDRAW["⊤"]=rc=>{const{sx,sy}=rc; /* a wall shelf: hung high, a dark back, three planks */
      ctx.fillStyle="#2E2A33";ctx.fillRect(sx+1,sy+2,TS-2,12);
      ctx.fillStyle=tc(C.deskTop);ctx.fillRect(sx+1,sy+2,TS-2,1.5);ctx.fillRect(sx+1,sy+2,1.5,12);ctx.fillRect(sx+TS-2.5,sy+2,1.5,12);
      [6,9.5,13].forEach(yy=>ctx.fillRect(sx+1,sy+yy,TS-2,1.4));};
TILEDRAW["━"]=rc=>{const{sx,sy}=rc; /* a worktop: a tiled splash behind it, the slab across, its pale edge */
      ctx.fillStyle="#D8D3C6";ctx.fillRect(sx,sy+8,TS,6);
      ctx.fillStyle="#8F8A80";ctx.fillRect(sx,sy+10,TS,0.6);ctx.fillRect(sx,sy+12,TS,0.6);[8,16,24].forEach(xx=>ctx.fillRect(sx+xx,sy+8,0.6,2));
      ctx.fillStyle="#A39FAE";ctx.fillRect(sx,sy+14,TS,4);ctx.fillStyle="#CFCBD8";ctx.fillRect(sx,sy+18,TS,1.2);};
/* THE CLOSET (2026-10-30): a wardrobe, the square's whole height over its kick, two doors, the bars at a hand's height */
TILEDRAW["⎕"]=rc=>{const{sx,sy}=rc;
      ctx.fillStyle="#2A2520";ctx.fillRect(sx+2,sy+29,TS-4,2);
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx+1,sy+1,TS-2,28);kitDoors(sx,sy,1.5,27,13.5);};
/* the fitter's tape round a free square of a kitchen wall, seen from above (or, h given, its strip on the floor seen from the front) */
function kitTapeFlat(sx,sy,h){ctx.fillStyle=tc(KITTAPE);
  if(h){ctx.fillRect(sx+2,sy+h-2,TS-4,2);return;}
  ctx.fillRect(sx+2,sy+2,TS-4,2);ctx.fillRect(sx+2,sy+TS-4,TS-4,2);ctx.fillRect(sx+2,sy+2,2,TS-4);ctx.fillRect(sx+TS-4,sy+2,2,TS-4);}
/* A KITCHEN COLUMN (2026-10-30): the places a layout stands in this square, each drawn as its own letter draws it, the
   lowest first and the one hung highest last, so they stand one over another as the 3D column does (grep "THE KITCHEN
   LAYOUT"). A square no layout has laid is a plain carcass, so a solid thing is never drawn as nothing. */
TILEDRAW["◧"]=rc=>{const gs=kitLetters(rc.x,rc.y);
      if(!gs.length&&kitFreeAt(rc.x,rc.y)){kitTapeFlat(rc.sx,rc.sy);return;}   /* a free square of a wall: the floor shows, and the fitter's tape on it */
      if(!gs.length){ctx.fillStyle=tc(C.desk);ctx.fillRect(rc.sx+1,rc.sy+2,TS-2,TS-4);return;}
      gs.forEach(g=>{const f=TILEDRAW[g];if(f)f(rc);});};
TILEDRAW["V"]=rc=>{const{sx,sy,x,y}=rc;ctx.fillStyle="#3A3F46";ctx.fillRect(sx+3,sy+4,TS-6,TS-8);
      ctx.fillStyle="#23272C";[[10,12],[22,12],[10,22],[22,22]].forEach(p=>{
        ctx.beginPath();ctx.arc(sx+p[0],sy+p[1],3.4,0,7);ctx.fill();});
      ctx.fillStyle="#E0662B";ctx.fillRect(sx+14,sy+6,4,2);};
TILEDRAW["A"]=rc=>{const{sx,sy,x,y}=rc; /* drafting table: tilted board, blueprint sheet, T-square */
      ctx.fillStyle="#8A6F4D";ctx.fillRect(sx+13,sy+20,6,8);
      ctx.fillStyle="#B08B5A";ctx.beginPath();ctx.moveTo(sx+4,sy+20);ctx.lineTo(sx+28,sy+16);ctx.lineTo(sx+28,sy+6);ctx.lineTo(sx+4,sy+10);ctx.closePath();ctx.fill();
      ctx.fillStyle="#2E5FA8";ctx.beginPath();ctx.moveTo(sx+7,sy+18.6);ctx.lineTo(sx+25,sy+15.4);ctx.lineTo(sx+25,sy+8);ctx.lineTo(sx+7,sy+11);ctx.closePath();ctx.fill();
      ctx.strokeStyle="#DDE8F5";ctx.lineWidth=0.8;
      ctx.beginPath();ctx.moveTo(sx+9,sy+12);ctx.lineTo(sx+22,sy+10);ctx.moveTo(sx+9,sy+14.5);ctx.lineTo(sx+22,sy+12.5);ctx.moveTo(sx+9,sy+17);ctx.lineTo(sx+18,sy+15.4);ctx.stroke();};
/* Produce silhouettes for the mercado. Five coloured dots of identical size read as
   "generic dots" at tile scale (the owner found the fruit
   shapes too generic), so each item gets its own OUTLINE instead — the shape carries the meaning,
   not the colour. Sized for a 32px tile: simple, high-contrast, no interior detail. */
function produce(px,py,kind,scale){
  const g=ctx,k=scale||1;
  if(kind==="banana"){g.strokeStyle="#E8C33A";g.lineWidth=1.9*k;g.lineCap="round";
    g.beginPath();g.arc(px,py+1.2*k,3*k,Math.PI*0.12,Math.PI*0.92);g.stroke();g.lineCap="butt";return;}
  if(kind==="chile"){g.fillStyle="#4E9A3E";g.beginPath();g.moveTo(px-1*k,py-1.6*k);
    g.quadraticCurveTo(px+2.6*k,py+0.2*k,px+0.4*k,py+3.2*k);
    g.quadraticCurveTo(px-1.2*k,py+1*k,px-1*k,py-1.6*k);g.fill();
    g.fillStyle="#2F6B27";g.fillRect(px-2.2*k,py-2.8*k,3.2*k,1.4*k);return;}
  if(kind==="tomato"){g.fillStyle="#C0392B";g.beginPath();g.arc(px,py+0.6*k,2.5*k,0,7);g.fill();
    g.fillStyle="#3E7A34";g.fillRect(px-1.5*k,py-2.4*k,3*k,1.3*k);return;}
  if(kind==="carrot"){g.fillStyle="#E0662B";g.beginPath();g.moveTo(px-2*k,py-1*k);
    g.lineTo(px+2*k,py-1*k);g.lineTo(px,py+3.4*k);g.closePath();g.fill();
    g.fillStyle="#3E7A34";g.fillRect(px-1.7*k,py-2.8*k,3.4*k,1.5*k);return;}
  /* grapes: a cluster, which is unmistakable even at four pixels across */
  g.fillStyle="#8E5BA6";[[0,-1.2],[-1.7,0.5],[1.7,0.5],[0,2.1]].forEach(d=>{
    g.beginPath();g.arc(px+d[0]*k,py+d[1]*k,1.35*k,0,7);g.fill();});
}
TILEDRAW["Z"]=rc=>{const{sx,sy,x,y}=rc; /* El Mercado facade: green stall front, striped awning, produce window */
      ctx.fillStyle="#4E7A4A";ctx.fillRect(sx,sy,TS,TS);
      for(let i=0;i<4;i++){ctx.fillStyle=i%2?"#F2E8D8":"#C98A2D";ctx.fillRect(sx+i*8,sy,8,7);}
      ctx.fillStyle="#385C36";ctx.fillRect(sx,sy+7,TS,2);
      ctx.fillStyle="#EFE3C4";ctx.fillRect(sx+4,sy+12,24,13);
      /* THREE items, not five: at ~5px each five crowded the window into mush, the
         grape cluster collapsed into a purple diamond, and a second row put the banana
         and the carrot on top of each other. One row, bigger, fully spaced — legibility
         beats density at 32px. Verified by rendering the tile at 4x and looking. */
      [[9.5,18.5,"tomato"],[17,18.5,"banana"],[24.5,18.5,"chile"]]
        .forEach(f=>produce(sx+f[0],sy+f[1],f[2],1.3));
      drawPanes(ctx,"Z",sx,sy,{glass:false});};
TILEDRAW["S"]=rc=>{const{sx,sy,x,y}=rc; /* shelving: three loaded shelves */
      ctx.fillStyle="#8A6F4D";ctx.fillRect(sx+2,sy+2,TS-4,TS-4);
      ctx.fillStyle="#6E5638";[6,14,22].forEach(yy=>ctx.fillRect(sx+2,sy+yy,TS-4,2));
      ctx.fillStyle="#D9C9A3";[[6,3],[13,3],[20,3],[6,11],[15,11],[9,19],[18,19]].forEach(b=>
        ctx.fillRect(sx+b[0],sy+b[1],5,4));};
TILEDRAW["H"]=rc=>{const{sx,sy,x,y}=rc; /* produce crate */
      ctx.fillStyle="#B0895B";ctx.fillRect(sx+3,sy+10,TS-6,TS-14);
      ctx.fillStyle="#8B6A42";ctx.fillRect(sx+3,sy+16,TS-6,2);ctx.fillRect(sx+15,sy+10,2,TS-14);
      [[9,9,"tomato"],[16,7,"chile"],[23,9,"banana"]]
        .forEach(f=>produce(sx+f[0],sy+f[1],f[2],1.3));};
TILEDRAW["I"]=rc=>{const{sx,sy,x,y}=rc; /* shop counter: worn wood, and a produce scale you can read —
      dial with a needle, post, tray, a tomato on the tray. The cold read saw a brown box with a grey smudge. */
      ctx.fillStyle="#A8825A";ctx.fillRect(sx+2,sy+6,TS-4,TS-10);
      ctx.fillStyle="#8B6A42";ctx.fillRect(sx+2,sy+6,TS-4,3);
      ctx.fillStyle="#5F676F";ctx.fillRect(sx+15,sy+13,2,7); /* post */
      ctx.fillStyle="#C9CDD2";ctx.fillRect(sx+9,sy+20,14,2.5); /* tray */
      ctx.fillStyle="#EEF0F2";ctx.beginPath();ctx.arc(sx+16,sy+10,4.4,0,7);ctx.fill(); /* dial */
      ctx.strokeStyle="#5F676F";ctx.lineWidth=1;ctx.beginPath();ctx.arc(sx+16,sy+10,4.4,0,7);ctx.stroke();
      ctx.strokeStyle="#C0392B";ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(sx+16,sy+10);ctx.lineTo(sx+18.6,sy+7.6);ctx.stroke(); /* needle */
      produce(sx+12.5,sy+18,"tomato",0.85);};
TILEDRAW["U"]=rc=>{const{sx,sy,x,y}=rc; /* blueprint wall panel */
      ctx.fillStyle=tc(C.wall);ctx.fillRect(sx,sy,TS,TS);ctx.fillStyle=tc(C.wallTop);ctx.fillRect(sx,sy,TS,6);
      ctx.fillStyle="#2E5FA8";ctx.fillRect(sx+4,sy+9,TS-8,18);
      ctx.strokeStyle="#DDE8F5";ctx.lineWidth=0.9;
      ctx.strokeRect(sx+8,sy+13,9,7);ctx.beginPath();ctx.moveTo(sx+8,sy+23);ctx.lineTo(sx+24,sy+23);ctx.moveTo(sx+20,sy+13);ctx.lineTo(sx+24,sy+17);ctx.stroke();
      ctx.fillStyle="#E0B45C";[[5,10],[26,10],[5,25],[26,25]].forEach(p=>ctx.fillRect(sx+p[0],sy+p[1],1.6,1.6));};
TILEDRAW["~"]=rc=>{const{sx,sy,x,y}=rc; /* river water: cool blue, drifting glints */
      ctx.fillStyle=tc("#4A7FA8");ctx.fillRect(sx,sy,TS,TS);
      ctx.fillStyle=tc("#5E93BC");
      const ph=Math.sin(Date.now()/900+x*3+y*5);
      ctx.fillRect(sx+4,sy+8+ph*2,11,2);ctx.fillRect(sx+17,sy+21-ph*2,10,2);
      ctx.fillStyle="rgba(255,255,255,.25)";ctx.fillRect(sx+7,sy+9+ph*2,4,1);};
const BRIDGE_BANDS=["#D95B5B","#E0A430","#E7C25A","#7A9A4E","#5E93BC","#8B6FC8"]; /* year-round */
/* ---------- petals off the bridge (the owner's ask: a bridge full of petals
   that spill into the water and onto the floor, leaving a trail behind characters) ----------
   petalSpill: every ground painter (top, front, iso, the 3D bake) calls it after a tile's own art;
   within three tiles of a bridge deck it strews petals, thickest beside the deck, thinning out —
   onto water and floor alike, deterministic per tile. petalDrop: whoever finishes a step in season
   leaves three petals on that tile; the trail fades over a minute and a half. Nothing without
   art("bridgeStyle")==="petals". */
/* ---------- LA FIESTA (the owner asked for papel picado everywhere, a piñata
   and tamales; Nacho's plan the same day: swags, not wallpaper — five flags a tile, a swag
   of five to nine tiles tied to something you can see it tied to; dress by what a place is FOR) ----------
   The season hands art("swags") — [{world,from:[x,y],to:[x,y],mount}] horizontal spans — and art("hangs")
   — [{world,x,y,kind:"pinata"}]. Never a map row: a string hangs above the ground and changes no
   tile. A swag's `mount` says how it hangs (grep "WHERE A STRING HANGS", below), and saying nothing is "poles": in 3D
   the builder strings those (poles where the end is open ground), and the three flat cameras draw them in
   fiestaDraw2D, two rows of flags; the five-to-nine-tiles rule is theirs. A string TAPED to a wall or a ceiling takes a
   path of its own — fiestaTaped cuts it, fiestaTaped2D draws it flat, the 3D builder lays it, one row of flags — and is
   written as ONE span along the whole wall, doors and all, which the engine breaks at each door and pulls in off the
   side walls. Season off → art() falls back to nothing and nothing is left behind. */
function fiestaSwags(wid){return (art("swags",[])||[]).filter(sw=>sw.world===wid&&sw.from&&sw.to&&sw.from[1]===sw.to[1]);}
function fiestaHangs(wid){return (art("hangs",[])||[]).filter(h=>h.world===wid);}
/* WHERE A STRING HANGS — a swag's `mount`. Papel picado is hung between poles, or taped to a wall or a ceiling, and a
   swag may say which in this one key:
     "poles"   — strung over the ground between what stands at its ends, a pole where an end is open ground, two rows
                 of flags. Every swag before this key existed, and EVERY SWAG THAT SAYS NOTHING, hangs exactly so.
     "wall"    — taped flat to the face of the wall on the row NORTH of its own row, at that wall's top edge: no poles,
                 one row of flags. North because that is the wall every camera shows face-on — the 3D camera's home stop
                 stands south of you looking north, the front camera draws each row's south face, and iso shows the south
                 face of every block (its left face). A wall to the south is seen from behind at the home stop, and an
                 east or west wall runs across a swag, which is a row. With no wall north of it, nothing is hung.
     "ceiling" — strung at the height of the room's walls along its own row: no poles, one row of flags.
   Anything else hangs on poles too, and test/engine.smoke.js reds a pack whose swag names a mount the engine does not
   know, so a misspelling is a red in CI and not a string quietly back on its poles. */
const SWAG_MOUNTS=["poles","wall","ceiling"]; /* the words a mount may say, the default first — the ONE list: swagMount reads
   it, and so does test/engine.smoke.js, so a word cannot be known to one and not the other */
function swagMount(sw){const m=sw&&sw.mount;return SWAG_MOUNTS.indexOf(m)>0?m:SWAG_MOUNTS[0];}
/* HOW FAR A WALL STRING HANGS DOWN ITS WALL — a wall swag's `reach`, a number: how far below the wall's top edge its
   flags' hems reach, in 32nds of the wall's face as each camera draws it (32 tile pixels in the front and top cameras,
   the wall's height in 3D, its block's south face in iso — the grid a pack paints a wall's art and its decor in).
     unset    — the string hangs exactly where a wall string always has, in every camera, byte for byte.
     0        — the hems on the wall's top edge: the flags stand wholly ABOVE the wall's face, and so over none of
                whatever is painted on it. The face is what the engine calls the painted face, top edge down, because it
                cannot know which of a face's 32 rows a pack's paint leaves bare: a wall's own art and a decor painted on
                it may cover any of them (the engine's own wall paints its top six as a lighter band; a decor starts at
                the face's first row in the flat cameras and stands within 0.03 of the wall's top in 3D), so the top edge
                is the one line nothing painted on a wall rises above. A pack whose paint starts lower, under a coping,
                writes that depth and its flags hang just clear of its paint.
     up to 32 — further down, the hems at that depth; 32 is the wall's foot.
   The string sits one flag's depth above the hems, as it always does, so at a small reach it runs above the wall's top
   edge: in 3D against whatever stands behind the wall, and in the front camera above the frame when the wall is the
   map's first row (that camera stops there). Read for "wall" strings only: a string on poles or on a ceiling hangs as
   it always has, whatever it says. Anything but a number inside SWAG_REACH hangs where a wall string always has, and
   test/engine.smoke.js reds the pack that wrote it. */
const SWAG_REACH=[0,32]; /* the least and the most a reach may say — the ONE range: swagReach reads it, and so does
   test/engine.smoke.js, so a value cannot be good to one and wrong to the other */
function swagReach(sw){const r=sw&&sw.reach;return typeof r==="number"&&isFinite(r)&&r>=SWAG_REACH[0]&&r<=SWAG_REACH[1]?r:undefined;}
/* The strings the taped swags of a world become, [{x0,x1,y,mount,wy,hold:[[x,y],…],reach}] — ONE reader, so the four
   cameras cannot disagree about where a string is. `hold` names the walls that hold it up, and its height is theirs;
   `reach` is there only on a wall string whose swag said a good one.
   Two taped swags of one mount that touch or overlap on one row are ONE string first, so a stretch of wall carries one
   continuous string however its spans were cut — when they say the same reach; a wall string that changes its reach
   part of the way along is two. A wall or a facade standing ON its own row (a side wall, a partition)
   ends a string there, because it would swallow it; and its ends are pulled in off any solid tile on its own row.
   A WALL string then runs across the whole of what is left and is broken only where nothing stands behind it to tape it
   to (a door, an opening, a window somebody works in): each stretch of wall is its own string. With no wall at all
   north of it there is nothing to tape it to, and it is not hung, in any camera.
   A CEILING string takes its height from the room's walls: the first solid tile along its own row each way, when that
   is a wall; failing both, the walls north of it. With none of those there is no ceiling to say how high, and it is not
   hung. */
function fiestaTaped(wid){const w=WORLDS[wid];if(!w)return [];
  const at=(x,y)=>y>=0&&y<w.H&&x>=0&&x<w.W?w.grid[y][x]:undefined;
  const upright=(x,y)=>{const g=at(x,y),m=g!==undefined&&TILES[g];return !!m&&SOLID.has(g)&&(m.kind==="wall"||m.kind==="facade");};
  const wallAt=(x,y)=>upright(x,y)&&!winAt(w,x,y);
  const spans=[],out=[];
  fiestaSwags(wid).forEach(sw=>{const mt=swagMount(sw);if(mt==="poles")return;const y=sw.from[1];if(!w.grid[y])return;
    const a=Math.max(0,Math.min(sw.from[0],sw.to[0])),b=Math.min(w.W-1,Math.max(sw.from[0],sw.to[0])),rc=mt==="wall"?swagReach(sw):undefined;
    if(b>=a)spans.push({a,b,y,mt,rc});});
  const rk=s=>s.rc===undefined?"":String(s.rc);   /* unset sorts first, and every unset span sorts as it always did */
  spans.sort((p,q)=>(p.mt<q.mt?-1:p.mt>q.mt?1:0)||p.y-q.y||(rk(p)<rk(q)?-1:rk(p)>rk(q)?1:0)||p.a-q.a);
  const merged=[];spans.forEach(s=>{const l=merged[merged.length-1];if(l&&l.mt===s.mt&&l.y===s.y&&l.rc===s.rc&&s.a<=l.b+1)l.b=Math.max(l.b,s.b);else merged.push({...s});});
  const piece=(a,b,y,mt,rc)=>{while(a<=b&&SOLID.has(at(a,y)))a++;while(b>=a&&SOLID.has(at(b,y)))b--;if(b<a)return;
    if(mt==="wall"){const wy=y-1;let s=-1;
      for(let x=a;x<=b+1;x++){const ok=x<=b&&wallAt(x,wy);if(ok&&s<0)s=x;
        if(!ok&&s>=0){const hold=[];for(let k=s;k<x;k++)hold.push([k,wy]);const r={x0:s,x1:x-1,y,wy,mount:mt,hold};if(rc!==undefined)r.reach=rc;out.push(r);s=-1;}}
      return;}
    const hold=[];let e=a-1;while(e>=0&&!SOLID.has(at(e,y)))e--;if(wallAt(e,y))hold.push([e,y]);
    e=b+1;while(e<w.W&&!SOLID.has(at(e,y)))e++;if(wallAt(e,y))hold.push([e,y]);
    if(!hold.length)for(let x=a;x<=b;x++)if(wallAt(x,y-1))hold.push([x,y-1]);
    if(hold.length)out.push({x0:a,x1:b,y,mount:mt,hold});};
  merged.forEach(({a,b,y,mt,rc})=>{let s=a;for(let x=a;x<=b+1;x++)if(x>b||upright(x,y)){piece(s,x-1,y,mt,rc);s=x+1;}});
  return out;}
/* Where a taped string's hems sit on its wall: a fraction of the wall's face, down from its top edge — or null, and the
   camera hangs it where a wall string always has. ONE reader of a string's reach, for all four cameras. */
function tapedHem(r){return r&&r.mount==="wall"&&typeof r.reach==="number"?r.reach/32:null;}
/* A taped string in the three flat cameras — one row of flags each, put where it is taped. `put(d,fn)` is the camera's
   depth queue (front, iso) or paints at once (top). Paper taped to a wall is the last thing on that wall: over its own
   face and over anything painted on it (a mural, a sign), in every camera.
   TOP: a wall string is taped where the front camera tapes it, along the wall's top edge — this camera draws a wall as
   its standing face too, and what is painted on it stands below that edge, so a string along the wall's foot read as
   paper lying on the floor under the paint — painted after the decor, so the paint cannot cover it; a ceiling string
   runs down the middle of its row, where it hangs over. FRONT: a wall string is painted ON the wall's face, at its top
   edge, in the queue after that row's facade and after the decor on it (painted in the ground pass, the facade would
   cover it — the sill candies' lesson, docs/3D-LOG.md 2026-09-14); a ceiling string hangs from the top of its row,
   where the pole-hung ones are drawn, after its row's facades and before its people. ISO: the string is drawn sheared
   onto the block — along the wall's south face at its top for a wall, along its row's middle at the walls' height for
   a ceiling — one slice a tile, each in that tile's own turn of the painter's queue (a wall's slice after the block and
   the decor standing on it, a ceiling's before the people on its row), so whoever stands in front of the paper still
   covers it, and one baked strip serves every slice.
   A WALL STRING WITH A REACH (swagReach, above) is moved down its wall's face, and nothing else about it changes: its
   hems at that fraction of the face (tapedHem) — of the face's 32 px in front and top, of its block's face height in
   iso — and its string one flag's depth (PAPEL_HEM) above them. Without one, exactly where it always was. */
const PAPELTAPE=new Map(),TAPE_LY=1.5; /* TAPE_LY: where the iso strip's string runs in its own bake, in tile pixels */
function papelTapeBake(pal,seed,n){const k=pal.join()+"|"+seed+"|"+n;let c=PAPELTAPE.get(k);if(c)return c;
  if(PAPELTAPE.size>64)PAPELTAPE.clear();
  c=document.createElement("canvas");c.width=n*TS*2;c.height=16;const g=c.getContext("2d");g.scale(2,2);
  drawPapelRow(g,0,n*TS,TAPE_LY,pal,seed,1);PAPELTAPE.set(k,c);return c;}
function fiestaTaped2D(cam,wid,toScreen,put){
  const pal=art("papel",null);if(!pal)return;const w=WORLDS[wid];
  fiestaTaped(wid).forEach(r=>{const seed=r.x0+r.y,wall=r.mount==="wall",n=r.x1-r.x0+1,hem=tapedHem(r);
    if(cam==="iso"){const h=Math.min(...r.hold.map(([hx,hy])=>isoH(w,hx,hy))),q=ISW/2/TS,[pcx,pcy]=toScreen(r.x0,wall?r.wy:r.y);
      const ox=wall?pcx-ISW/2:pcx-ISW/4,oy=(wall?pcy:pcy-ISH/4)-h+(hem===null?0:hem*h-q*(TAPE_LY+PAPEL_HEM)),img=papelTapeBake(pal,seed,n);
      for(let i=0;i<n;i++)put(r.x0+i+(wall?r.wy+0.52:r.y+0.5),()=>{ctx.save();ctx.transform(q,q/2,0,q,ox,oy);
        ctx.drawImage(img,i*TS*2,0,TS*2,img.height,i*TS,0,TS,img.height/2);ctx.restore();});
      return;}
    const[sx0,sy0]=toScreen(r.x0,r.y),[sx1]=toScreen(r.x1+1,r.y);
    const onWall=()=>{const syw=toScreen(r.x0,r.wy)[1];return hem===null?syw+2:syw+hem*TS-PAPEL_HEM;}; /* the string's line on the wall's face */
    if(cam==="front"){if(wall){const ly=onWall();put(r.wy+0.06,()=>drawPapelRow(ctx,sx0,sx1,ly,pal,seed,1));}
      else put(r.y+0.5,()=>drawPapelRow(ctx,sx0,sx1,sy0+3,pal,seed,1));return;}
    put(0,()=>drawPapelRow(ctx,sx0,sx1,wall?onWall():sy0+TS/2-2.4,pal,seed,1));});}
function drawPinata(g,sx,sy,sway){ /* a seven-point star on a rope: a gold body, seven cones in the paper palette, tissue tabs at the tips */
  const pal=art("papel",null)||["#E8478F","#2FA5A0","#F2B705","#7B4BA8","#F07C24","#F6F2E8"],cx=sx+16,cy=sy+18;
  g.save();g.translate(cx,sy+2);g.rotate(sway||0);g.translate(-cx,-(sy+2));
  g.strokeStyle="#5A4330";g.lineWidth=1;g.beginPath();g.moveTo(cx,sy+1);g.lineTo(cx,cy-6);g.stroke(); /* the rope is the whole read */
  for(let k=0;k<7;k++){const a=-Math.PI/2+k*Math.PI*2/7,ex=cx+Math.cos(a)*11,ey=cy+Math.sin(a)*11;
    g.fillStyle=pal[k%pal.length];g.beginPath();g.moveTo(cx+Math.cos(a-0.5)*5.5,cy+Math.sin(a-0.5)*5.5);g.lineTo(ex,ey);g.lineTo(cx+Math.cos(a+0.5)*5.5,cy+Math.sin(a+0.5)*5.5);g.closePath();g.fill();
    g.fillStyle="#F6F2E8";[-0.25,0,0.25].forEach(t=>{g.fillRect(ex+Math.cos(a+t)*1.2-0.5,ey+Math.sin(a+t)*1.2-0.5,1,1.6);});}
  g.fillStyle="#F2B705";g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;g.lineTo(cx+Math.cos(a)*6,cy+Math.sin(a)*6);}g.closePath();g.fill();
  g.fillStyle="rgba(255,255,255,.3)";g.fillRect(cx-3,cy-4,3,1.4);g.restore();}
function fiestaDraw2D(wid,toScreen,front,defer){ /* toScreen(x,y) → the tile's top-left; front: the flags hang from the top of the row.
   defer(y,fn), front only: a prop standing on a SOLID tile is handed to the caller's depth queue for that row instead of
   being painted here, because here is the ground pass and the facade's own face is painted AFTER it. Measured 2026-09-14
   (Chema, docs/3D-LOG.md): drawSillBox was called eight times a frame in the front camera and delivered ZERO pixels —
   the window, the sweet and the ledge were drawn and then covered by the wall they hang on, every frame since they
   shipped, which is why four fixes about size and one about light changed nothing anyone could see. The papel picado
   never had this because it hangs over open rows. A prop on the floor still paints here, exactly as before. */
  let cur=null;const put=(solid,fn)=>{if(front&&defer&&solid){fn.y=cur;defer(fn);}else fn();};
  const pal=art("papel",null);if(!pal)return;
  fiestaSwags(wid).forEach(sw=>{if(swagMount(sw)!=="poles")return; /* a taped string is fiestaTaped2D's */
    const y=sw.from[1],x0=Math.min(sw.from[0],sw.to[0]),x1=Math.max(sw.from[0],sw.to[0]);
    const[sx0,sy0]=toScreen(x0,y),[sx1]=toScreen(x1+1,y),ly=sy0+(front?3:5);
    drawPapelRow(ctx,sx0,sx1,ly,pal,x0+y);});
  fiestaHangs(wid).forEach(h=>{const[sx,sy]=toScreen(h.x,h.y);if(h.kind==="pinata")drawPinata(ctx,sx,sy,Math.sin(Date.now()/700+h.x)*0.06);});
  fiestaProps(wid).forEach(p=>{cur=p.y;const[sx,sy]=toScreen(p.x,p.y);const ox=(p.ox===undefined?0.5:p.ox)*TS,oy=(p.oy===undefined?0.5:p.oy)*TS;
    if(p.kind==="ofrenda"){const solid=isSolidAt(wid,p.x,p.y);put(solid,()=>drawOfrenda(ctx,sx,sy-(front&&solid?10:0)));return;}
    if(p.kind!=="calaverita")return;
    const win=propSill(wid,p); /* on a window sill (the owner asked for it as in real life): the facade's own window says where */
    if(win){const z=win.size; /* centred on its own window, standing on the sill, small enough to leave glass around it */
      if(front)put(true,()=>drawSillBox(ctx,sx+win.cx-sillBoxW(win.w)/2,sy+win.sill-win.h,win.w,win.h,p.foil,z)); /* a sill is always in a facade */
      else drawCalaverita(ctx,sx+win.cx-z/2,sy+TS-1-z,p.foil,z);
      return;}
    const solid=isSolidAt(wid,p.x,p.y);
    put(solid,()=>drawCalaverita(ctx,sx+ox-4,front?(solid||p.h?sy+2:sy+TS-9):sy+oy-4,p.foil));});}
/* Which window a sill prop stands in, and how big it may be there (#131, the owner saw the sugar
   skulls on the sills overlapping). Two faults lived in the one line this replaces.
   The candy is drawn 8px wide. Meridian's shopfront window is SEVEN, and the engine's is eight —
   so the sweet was as wide as the pane it stood in, or wider, and taller than the opening on a
   6px window. It read as a skull pasted over the glass, which is exactly what the owner saw. A
   candy on a sill has to be visibly smaller than the window behind it: two thirds of the opening,
   never wider than the art it is drawn from, never so small it stops reading as a skull.
   And a front with two windows only ever offered the first, so two candies set on one tile landed
   on the same pane. `w` in the content still names a window when it wants one; when it does not,
   the candies on a tile take its windows in turn, so nothing has to be hand-numbered to be spread.
   Returns {cx, sill, size, i, w, h, g} in tile pixels, or null. */
function sillWindow(wid,p,n){
  if(p.w!==undefined)return ((p.w|0)%n+n)%n;
  const mine=fiestaProps(wid).filter(q=>q.sill&&q.x===p.x&&q.y===p.y);
  const k=mine.indexOf(p);return (k<0?0:k)%n;}
function propSill(wid,p){
  /* winsKept, not TILES.win: a candy may only stand in a window the wall actually SHOWS. At
     st(22,0) the mural panel plasters the left one over, and reading the raw list put the sweet
     where a window used to be — which is the sill that was not there, as the owner
     reported on 2026-09-17. `w:` in the content indexes what is left, not what was declared. */
  if(!p.sill)return null;const g=glyphAt(wid,p.x,p.y),wins=winsKept(wid,p.x,p.y);
  if(!wins.length)return null;
  const i=sillWindow(wid,p,wins.length),win=wins[i]||wins[0];
  /* #131 cut the candy from a flat 8 to two thirds of the pane, because at 8 in an 8-pixel window it
     filled the glass edge to edge and its crown poked over the frame. Two thirds was my number and it
     was too small: 8x8 to 5x5 is SIXTY-ONE PERCENT of the sweet gone, and on a wall 1.1 units high seen
     from twelve tiles back that is three screen pixels. The owner reported the skulls
     still hidden on the sills. They were never hidden. They were shrunk, by me, fixing the opposite fault.
     0.85 leaves a pixel of glass each side — a sweet ON a sill, not a sweet AVOIDING one. */
  const size=Math.max(4,Math.min(8,Math.round(win[2]*0.85),Math.round(win[3]*0.9)));
  return {cx:win[0]+win[2]/2,sill:win[1]+win[3],size,i,w:win[2],h:win[3],g};}
/* ---------- THE SILL ITSELF — the fourth attempt, and the first one that is not about size ----------
   The owner has asked four times. 2026-09-08: the skulls share a sill. 2026-09-09 and 2026-09-10:
   the skulls still look hidden. 2026-09-12: one more try, at showing the WINDOW
   SILLS themselves. Read that last one literally, because it is the clue the three previous fixes all missed:
   he is not only asking to see the candy. **There was never a sill.** `propSill` computes a y called
   `sill` and nothing has ever DRAWN one — the candy stood on the bottom edge of a hole in a wall.
   The three answers so far were all the same answer: 8px of sweet, then 5px, then 0.85 of the pane,
   then the whole pane lit. Each was measured, each was defensible, and after each one he came back,
   because the thing missing was not a dimension.
   What a sill is, and why it reads when a 7-pixel sweet does not: it is a HORIZONTAL EDGE, the full
   width of the opening and wider, bright on top and dark underneath, with a shadow cast on the wall
   below it. A hard light/dark horizontal boundary survives being scaled down to three pixels — it is
   the one shape that does — which is exactly why the papel picado in the same frame never had this
   problem and the candy did. And it gives the sweet a thing to stand ON and to silhouette against,
   instead of floating in a dark recess the same colour as itself.
   One drawing, used by the front camera and by the 3D sprite, so the two cannot drift. Top-down and
   iso get nothing: you cannot see a ledge from directly above, and pretending otherwise is the
   "drawn in some cameras" bug this repo already has a register entry for. */
/* WHOLE TILE-PIXELS, and the stone gets most of them. The first build of this ledge used 2.5 and
   2.5 with fractional bands inside them, and in 3D the sprite's canvas is FIVE DEVICE PIXELS TALL —
   so the pale stone came out one and a half pixels of antialiased mush under two and a half pixels
   of shadow, and the whole ledge read as a dark smear. Rendered, looked at, and only then believed.
   The stone is the thing that has to read; the shadow only has to say the stone is in front. */
const SILL_OUT=1.5, SILL_LIP=4, SILL_CAST=2;
const sillBoxW=w=>w+SILL_OUT*2, sillLedgeH=()=>SILL_LIP+SILL_CAST;
/* the ledge on its own, drawn from its own top-left. Separate from the pane on purpose: in 3D the
   pane is a sprite that has worked for two versions and the ledge is a SECOND sprite hung under it,
   so adding the sill cannot move, resize or dim the thing that was already right. That is not
   tidiness — the third attempt at this bug was lost exactly there, by rebuilding the sprite that
   worked in order to add the piece that was missing. */
function drawSillLedge(g,x,y,w){
  const W=sillBoxW(w);
  g.fillStyle="#F7F2E2";g.fillRect(x,y,W,3);                      /* the stone, lit from above: THREE whole pixels */
  g.fillStyle="#8A7F66";g.fillRect(x,y+3,W,1);                    /* its hard underside — the edge that does the work */
  g.fillStyle="rgba(16,12,22,.42)";g.fillRect(x+1,y+4,W-2,2);}    /* and what it throws on the wall */
/* ---------- AND THE WINDOW UNDER IT (owner, 2026-09-17) ----------
   The owner saw a skull on a sill that is not there, overlapping a shopfront that began as a
   placeholder for a mural. If a sill is there, it should be drawn, the skull set on it, and the
   shopfront icon or mural drawn around it.

   Rendered at 8x before touching anything, which is the only reason this is the right fix: the
   plain facade `B` painted its two windows as ONE FLAT RECTANGLE each, a shade off the wall — no
   frame, no glass, no reveal, no ledge — and the mural panel then painted plaster over the whole
   32x32, erasing even those. What the owner was looking at is a lit pane, a sugar skull and a
   stone ledge floating in the middle of a blank wall, because every one of them is computed from a
   `win` rect in TILES that NOTHING HAS EVER DRAWN. Four fixes to this bug argued about the candy's
   size. The candy was never the fault: it was standing on data.

   So the window becomes a real thing, from the same `win` rect the sill props already read, in one
   drawing every camera goes through — and `drawSillLedge` here is the SAME function the prop uses,
   at the same coordinates (proved in drawSillBox: ox=win[0], by=win[1]+win[3]), so the tile's sill
   and the candy's sill are one ledge and cannot drift apart.

   `glass:false` is for a front that paints its own glass and only wants the joinery — El Mercado's
   produce window, La Cocina's bowl. They get a reveal, a lintel and a ledge; what is behind the
   pane stays theirs. */
const winsOf=ch=>((TILES[ch]||{}).win)||[];
/* A DECORATION PAINTED ON A WALL MAY PAINT OUT A WINDOW. A muralist does exactly this: the wall is
   the canvas and you plaster over the pane that is in the way. A DECOS row says which windows it
   LEAVES with `wins:[i,…]` (indices into the glyph's TILES.win); no `wins` means it leaves them all,
   `wins:[]` means the wall is now blank. Three readers go through here so a painted-out window
   cannot come back somewhere else: the decor's own art, the sill props that stand in windows, and
   the dusk lighting — which would otherwise light a window that is not there any more, at night,
   on a wall nobody would think to check. */
const DECOWIN=(()=>{const m={};(typeof DECOR!=="undefined"?DECOR:[]).forEach(d=>{if(d.wins)m[d.world+","+d.x+","+d.y]=d.wins;});return m;})();
function winsKept(world,x,y){const all=winsOf(glyphAt(world,x,y)),k=DECOWIN[world+","+x+","+y];
  return k?k.map(i=>all[i]).filter(Boolean):all;}
function drawPane(g,x,y,w,h,opts){ /* NOT drawWindows(w,camX,camY) two thousand lines down — that one lights rooms at dusk. This one builds the window. Naming them alike is how the first draft of this fix silently drew nothing: a second `function drawWindows` hoisted over mine and every call reached the wrong one, in total silence. */
  const o=opts||{},dark=tc("#241C24");
  if(o.glass===false){                                                /* the front paints its own glass — a reveal AROUND it, never over it */
    g.fillStyle=dark;g.fillRect(x-1,y-1,w+2,1);g.fillRect(x-1,y+h,w+2,1);g.fillRect(x-1,y,1,h);g.fillRect(x+w,y,1,h);
  }else{
    g.fillStyle=dark;g.fillRect(x-1,y-1,w+2,h+2);                     /* the reveal: a window is a hole before it is anything else */
    const gr=g.createLinearGradient(0,y,0,y+h);
    gr.addColorStop(0,"#7C9AB8");gr.addColorStop(0.42,"#3E4C60");gr.addColorStop(1,"#20293A"); /* sky at the head, the room at the foot */
    g.fillStyle=gr;g.fillRect(x,y,w,h);
    g.fillStyle="rgba(236,244,252,.26)";                              /* the one thing that says GLASS: a reflection that is not the sky */
    g.beginPath();g.moveTo(x,y);g.lineTo(x+w*0.62,y);g.lineTo(x,y+h*0.62);g.closePath();g.fill();
    g.fillStyle=tc("#2A2228");                                        /* the mullions — four panes, because two is a shape and four is a window */
    g.fillRect(x+w/2-0.5,y,1,h);g.fillRect(x,y+Math.round(h*0.42),w,1);}
  g.fillStyle=tc("#8A757C");g.fillRect(x-1.5,y-3,w+3,2);              /* the lintel it hangs from */
  g.fillStyle="rgba(255,255,255,.16)";g.fillRect(x-1.5,y-3,w+3,0.8);
  drawSillLedge(g,x-SILL_OUT,y+h,w);}                                 /* and the ledge, the one the candy stands on */                               /* and the ledge, the one the candy stands on */
/* every window a glyph declares, drawn where the glyph is. One call per facade, so a front that
   forgets is a front with no windows rather than a front with invisible ones. */
function drawPanes(g,ch,sx,sy,opts){winsOf(ch).forEach(r=>drawPane(g,sx+r[0],sy+r[1],r[2],r[3],opts));}
/* pane, candy and ledge together, for the one camera that can draw them in one go */
function drawSillBox(g,x,y,w,h,foil,z){
  const ox=x+SILL_OUT, by=y+h;
  drawSillLit(g,ox,y,w,h);
  if(z>0){const cx=ox+(w-z)/2;
    /* a soft dark halo, so cream sugar on a warm pane still has an edge at three screen pixels */
    g.save();g.fillStyle="rgba(26,20,32,.45)";g.fillRect(cx-0.8,by-z-0.8,z+1.6,z+0.8);g.restore();
    drawCalaverita(g,cx,by-z,foil,z);}
  drawSillLedge(g,x,by,w);}
function drawOfrenda(g,x,y){ /* la ofrenda (Nacho, 2026-09-07; the owner agreed): a tiered table under a marigold arch —
  the cloth, three candles, pan de muerto, a calaverita, and at the top an EMPTY frame, nobody named: "that one's for whoever needs it".
  The owner's own document with the basics refines this when it arrives. */
  const P=petalPal();
  g.fillStyle="#5A2E7A";g.fillRect(x+2,y+20,28,10);g.fillStyle="#7B4BA8";g.fillRect(x+2,y+20,28,2);      /* the lower cloth */
  g.fillStyle="#E2620F";g.fillRect(x+6,y+13,20,7);g.fillStyle="#F2870F";g.fillRect(x+6,y+13,20,1.5);        /* the upper tier */
  g.strokeStyle="#7A2E12";g.lineWidth=2.4;g.beginPath();g.arc(x+16,y+14,13,Math.PI*1.05,Math.PI*1.95);g.stroke(); /* the arch */
  for(let i=0;i<11;i++){const t=Math.PI*(1.08+0.84*i/10);petalShape(g,x+16+Math.cos(t)*13,y+14+Math.sin(t)*13,t+Math.PI/2,0.9,P[2+(i%4)]);}
  [[8,21],[16,14],[24,21]].forEach(([cx,cy],i)=>{g.fillStyle="#F6F2E8";g.fillRect(x+cx-1.2,y+cy-6,2.4,6);g.fillStyle="#FFC300";g.beginPath();g.ellipse(x+cx,y+cy-7,1,1.8,0,0,7);g.fill();}); /* candles */
  g.fillStyle="#3A2E26";g.fillRect(x+12,y+3,8,7);g.fillStyle="#F6F2E8";g.fillRect(x+13,y+4,6,5);         /* the empty frame */
  g.fillStyle="#B8722E";g.beginPath();g.arc(x+11,y+18,3,0,7);g.fill();g.fillStyle="#E8B86A";g.fillRect(x+10.5,y+15.5,1,5);g.fillRect(x+8.5,y+17.5,5,1); /* pan de muerto */
  drawCalaverita(g,x+18,y+12.5,"#E8478F");
  g.fillStyle="#F6F2E8";g.beginPath();g.arc(x+4,y+24,1.4,0,7);g.arc(x+28,y+24,1.4,0,7);g.fill();          /* two cups of water */
  drawPapelRow(g,x+2,x+30,y+25,art("papel",["#E8478F","#2FA5A0","#F2B705"]),3);}
function fiestaProps(wid){return (art("props",[])||[]).filter(p=>p.world===wid);} /* small things set down by place: {world,x,y,kind,ox,oy,h,foil} */
const PAPEL_HEM=4.8; /* how far a flag of drawPapelRow hangs below its string, to its scallops' tips, in tile pixels */
function drawPapelRow(g,x0,x1,ly,pal,seed,rows){ /* a string of cut paper (Pili, 2026-09-07): little squares with a scalloped hem and a punched
  hole — paper, not bunting — in TWO rows, the second half a flag over; two rows is what makes a street look dressed.
  `rows` 1 is a taped string (swagMount): the first string and its row alone; anything else is the two rows, as ever.
  A row's flags hang PAPEL_HEM from its string to the tips of their scallops: 3.6 of paper and 1.2 of scallop */
  const one=rows===1;
  g.strokeStyle="#3A2E26";g.lineWidth=1;g.beginPath();g.moveTo(x0+2,ly);g.lineTo(x1-2,ly);if(!one){g.moveTo(x0+4,ly+5.5);g.lineTo(x1-4,ly+5.5);}g.stroke();
  (one?[0]:[0,1]).forEach(row=>{let k=row*3;for(let px=x0+3+row*2.3;px<x1-3;px+=4.6,k++){const col=pal[(k+seed)%pal.length],fy=ly+row*5.5;
    g.fillStyle=col;g.fillRect(px-1.8,fy,3.6,3.6);
    g.beginPath();g.moveTo(px-1.8,fy+3.6);g.lineTo(px-0.9,fy+PAPEL_HEM);g.lineTo(px,fy+3.6);g.lineTo(px+0.9,fy+PAPEL_HEM);g.lineTo(px+1.8,fy+3.6);g.closePath();g.fill();
    g.fillStyle="rgba(40,30,20,.55)";g.fillRect(px-0.4,fy+1.2,0.8,0.8);}});}
/* A LIT WINDOW behind a sill candy (#131 again: the owner still found the skulls hidden).
   Twice now this was answered by changing the sweet's SIZE — 8px to 5px, then back up to 0.85 of
   the pane — and twice the owner came back saying he still could not see them. He was right both
   times, and the size was never the fault. A calaverita is eight pixels on a forty-pixel tile, on a
   wall about a unit high, seen from a dozen tiles back: at that distance it is three or four screen
   pixels of cream against a dark recess, and NO ratio makes three pixels read. Look at what does
   read in the same shot — the papel picado. Bright, saturated, repeated.
   So light the window instead of growing the candy. A warm pane among dark ones is a big saturated
   shape that carries all the way to the back of the street, and it is the true picture besides: a
   veladora is lit on the sill and the sugar skull sits in front of it. The candy stops being the
   thing you must see and becomes the thing you find when you walk up to it, which is the right job
   for an eight-pixel sweet. */
function drawSillLit(g,x,y,w,h){
  if(!(w>0&&h>0))return;
  g.save();
  const gr=g.createLinearGradient(0,y,0,y+h);
  gr.addColorStop(0,"#F2B705");gr.addColorStop(0.55,"#E8873A");gr.addColorStop(1,"#8A3F1E");
  g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.fillStyle="rgba(255,241,200,.85)";g.fillRect(x+w/2-0.6,y+h*0.28,1.2,h*0.42); /* the veladora's flame */
  g.restore();}
function drawCalaverita(g,x,y,foil,size){ /* a calaverita de azúcar, 8×8 (Pili): white sugar, FOIL sockets — black would read Halloween, foil reads
  candy — an icing brow, dots across the crown, a line under the jaw so it sits instead of floats.
  size: draw it smaller than 8 when it has to fit a window (#131). The whole sweet scales; nothing
  in it is re-drawn, so a small one is the same candy seen from further away. */
  const sc=(size||8)/8;
  if(sc!==1){g.save();g.translate(x,y);g.scale(sc,sc);x=0;y=0;}
  try{
  g.fillStyle="#D9CFC0";g.fillRect(x+1,y+7.4,6,0.8);
  g.fillStyle="#F6F2E8";g.beginPath();g.roundRect(x,y,8,6,2.5);g.fill();g.fillRect(x+2,y+5.5,4,2);
  g.fillStyle=foil||"#E8478F";g.fillRect(x+1.5,y+2,2,2);g.fillRect(x+4.5,y+2,2,2);
  g.fillStyle="#FFFFFF";g.fillRect(x+1.5,y+2,0.8,0.8);g.fillRect(x+4.5,y+2,0.8,0.8);
  g.strokeStyle="#F2B705";g.lineWidth=0.8;g.beginPath();g.arc(x+4,y+2.6,2.8,Math.PI*1.15,Math.PI*1.85);g.stroke();
  g.fillStyle="#7B4BA8";[1.5,4,6.5].forEach(dx=>g.fillRect(x+dx-0.45,y+0.2,0.9,0.9));
  g.fillStyle="#2FA5A0";g.fillRect(x+3.5,y+3.7,1,1);
  g.fillStyle="#3A2E26";g.fillRect(x+3,y+5.7,0.5,1);g.fillRect(x+4.5,y+5.7,0.5,1);
  }finally{if(sc!==1)g.restore();}}
function canopyDress(g,cxT,cyT){ /* the trees dressed for the night (the owner asked for decorated trees; Pili's recipe): a garland of
  petals slung across the canopy, three papel streamers hanging BELOW it into the trunk — hanging is what reads as decorated rather than
  repainted — and one sugar-skull lantern on a thread. One; three is a Christmas tree. Nothing without a season. */
  const pal=art("papel",null);if(!pal)return;const P=petalPal();
  g.strokeStyle=P[2];g.lineWidth=1.5;g.beginPath();g.moveTo(cxT-11,cyT+1);g.quadraticCurveTo(cxT,cyT+6,cxT+11,cyT+1);g.stroke();
  for(let i=0;i<9;i++){const t=(i+0.5)/9,x=cxT-11+22*t,y=cyT+1+2*t*(1-t)*5;petalShape(g,x,y,Math.PI+(i%3-1)*0.5,0.6,P[3+(i%3)]);}
  [-8,0,8].forEach((dx,i)=>{const col=pal[(i+2)%pal.length];g.fillStyle="#3A2E26";g.fillRect(cxT+dx-0.4,cyT+7,0.8,4);
    g.fillStyle=col;g.fillRect(cxT+dx-2,cyT+11,4,3.6);g.beginPath();g.moveTo(cxT+dx-2,cyT+14.6);g.lineTo(cxT+dx-1,cyT+15.8);g.lineTo(cxT+dx,cyT+14.6);g.lineTo(cxT+dx+1,cyT+15.8);g.lineTo(cxT+dx+2,cyT+14.6);g.closePath();g.fill();
    g.fillStyle="rgba(40,30,20,.55)";g.fillRect(cxT+dx-0.4,cyT+12.2,0.8,0.8);});
  g.fillStyle="#3A2E26";g.fillRect(cxT+4.6,cyT+9,0.8,4);drawCalaverita(g,cxT+1,cyT+13);}
const BRIDGE_PETALS=["#7A2E12","#B8410E","#E2620F","#F2870F","#FBB024","#FFD972"]; /* embers to pale gold, dark first: a heap needs a value range (Pili, 2026-09-07) */
function petalPal(){const b=art("bridge",null);return b&&b.length>=6?b:BRIDGE_PETALS;}
const PETAL_PATH=(()=>{try{const p=new Path2D();p.moveTo(0,0);p.quadraticCurveTo(-1.9,-1.6,-1.5,-3.4);p.lineTo(-0.5,-4.2);p.lineTo(0,-3.6);p.lineTo(0.5,-4.2);p.lineTo(1.5,-3.4);p.quadraticCurveTo(1.9,-1.6,0,0);p.closePath();
  const r=new Path2D();r.moveTo(0,-0.5);r.lineTo(0,-2.8);return {p,r};}catch(e){return null;}})();
function petalShape(g,px,py,a,s,col,rib){ /* one cempasúchil petal (Pili, 2026-09-07): "not a lentil" — a fan, narrow at the
  root, widening to a squared, notched tip, and a rib down the middle; the rib is what says petal.
  Tens of thousands of these bake a deck, so the path is built once (Path2D) and placed with one
  transform — no save/restore, no path rebuilt per petal. */
  const m=g.getTransform(),c=Math.cos(a)*s,sn=Math.sin(a)*s;
  g.transform(c,sn,-sn,c,px,py);
  if(PETAL_PATH){g.fillStyle=col;g.fill(PETAL_PATH.p);if(rib!==false){g.strokeStyle=rib||"rgba(60,20,5,.35)";g.lineWidth=0.6;g.stroke(PETAL_PATH.r);}}
  else{g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-1.9,-1.6,-1.5,-3.4);g.lineTo(-0.5,-4.2);g.lineTo(0,-3.6);g.lineTo(0.5,-4.2);g.lineTo(1.5,-3.4);g.quadraticCurveTo(1.9,-1.6,0,0);g.fill();
    if(rib!==false){g.strokeStyle=rib||"rgba(60,20,5,.35)";g.lineWidth=0.6;g.beginPath();g.moveTo(0,-0.5);g.lineTo(0,-2.8);g.stroke();}}
  g.setTransform(m);}
const DECK_PETALS=[2000,1700,1100],DECK_DEEP=43200; /* a deck tile: fifty times the first cut at once (the owner asked
   for ten times the petals, then fifty, and liked it), then TEN times that (asked for once more, on the
   bridge) filled in behind the frame — 48,000 a tile would stall a phone for seconds if baked in one go, so the rest is drawn in
   idle slices of twelve hundred (PETALDEEP) and the 3D lid re-bakes once when the last slice lands. Only the surface ever shows. */
const PETALDEEP=[];let petalDeepTimer=0;
function petalDeepQueue(c,seed,n,rn,rs){PETALDEEP.push({c,seed,left:n,done:0,y0:rn?2.5:0,y1:c.height-(rs?2.5:0)});petalDeepArm();}
function petalDeepArm(){if(petalDeepTimer||!PETALDEEP.length)return;
  const run=()=>{petalDeepTimer=0;petalDeepStep();if(PETALDEEP.length)petalDeepArm();else if(typeof t3Invalidate==="function")t3Invalidate();};
  petalDeepTimer=(typeof requestIdleCallback==="function")?requestIdleCallback(run,{timeout:300}):setTimeout(run,16);}
function petalDeepPending(){return PETALDEEP.reduce((a,j)=>a+j.left,0);}
function petalDeepStep(chunk){chunk=chunk||1200;const j=PETALDEEP[0];if(!j)return 0;
  const g=j.c.getContext("2d"),P=petalPal(),W=j.c.width;let sd=j.seed;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;};
  const n=Math.min(chunk,j.left);g.save();g.beginPath();g.rect(0,j.y0,W,j.y1-j.y0);g.clip();
  for(let i=0;i<n;i++)petalShape(g,-3+rnd()*(W+6),-3+rnd()*(W+6),rnd()*Math.PI*2,1.0+rnd()*0.3,P[(j.done+i)%P.length]);
  g.restore();j.left-=n;j.done+=n;j.seed=sd;if(!j.left)PETALDEEP.shift();return n;}
const PETALCACHE=new Map();
function petalBake(key,W,H,paint,seed){ /* petals are many and never move: bake a tile once (per season), blit after */
  const k=seasonNow()+"|"+key;let c=PETALCACHE.get(k);if(c)return c;
  if(PETALCACHE.size>400)PETALCACHE.clear();
  c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  let sd=seed|0;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;};
  paint(g,rnd);c.fresh=true;PETALCACHE.set(k,c);return c;}
function bridgeEdges(x,y){ /* "10"/"01"/"11"/"00": does a rail stand on the north edge, on the south edge — none where the next tile is deck too */
  const w=CW();const isB=(ax,ay)=>!!(w&&w.rows[ay]&&(TILES[w.rows[ay][ax]]||{}).kind==="bridge");
  if(!w)return "11";const ew=(TILES[(w.rows[y-1]||"")[x]]||{}).kind==="water"||(TILES[(w.rows[y+1]||"")[x]]||{}).kind==="water"||!((TILES[(w.rows[y]||"")[x-1]]||{}).kind==="water"||(TILES[(w.rows[y]||"")[x+1]]||{}).kind==="water");
  return ew?((isB(x,y-1)?"0":"1")+(isB(x,y+1)?"0":"1")):((isB(x-1,y)?"0":"1")+(isB(x+1,y)?"0":"1"));}
const PETALS=[],PETAL_N=90,PETAL_MS=90000;
function petalsOn(){return art("bridgeStyle","bands")==="petals";}
function bridgeDist(w,x,y){ /* Chebyshev distance to the nearest deck tile, up to 3; cached per world */
  if(!w._pd||w._pdW!==w.rows.join("\n")){w._pdW=w.rows.join("\n");const d={};
    const decks=[];for(let yy=0;yy<w.H;yy++)for(let xx=0;xx<w.W;xx++)if((TILES[w.rows[yy][xx]]||{}).kind==="bridge")decks.push([xx,yy]);
    decks.forEach(([bx,by])=>{for(let yy=by-3;yy<=by+3;yy++)for(let xx=bx-3;xx<=bx+3;xx++){const k=xx+","+yy,dd=Math.max(Math.abs(xx-bx),Math.abs(yy-by));if(d[k]===undefined||dd<d[k])d[k]=dd;}});
    w._pd=d;}
  const v=w._pd[x+","+y];return v===undefined?9:v;}
function petalSpill(w,x,y,sx,sy,scale){
  if(!petalsOn())return;const d=bridgeDist(w,x,y);if(d<1||d>3)return;
  const n0=d===1?78:d===2?33:6,sc=scale||1; /* three times the first cut, thickest beside the deck, a few three tiles out */
  /* A DRIFT BANKS AGAINST WHAT STANDS BESIDE IT (crew iteration 11, la calle from Pili): by distance alone the
     spill was a circular stain round the deck. Twice the count where a SOLID neighbour stops the petals —
     a fence, a curb, a wall — and four tenths of it in the open, where all four neighbours could be walked. */
  const gr=w.grid||w.rows,nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>{const r=gr[y+dy];return r?r[x+dx]:undefined;}).filter(g=>g!==undefined);
  const solidN=nb.filter(g=>SOLID.has(g)).length,openN=nb.filter(g=>!SOLID.has(g)&&(TILES[g]||{}).kind!=="water"&&(TILES[g]||{}).kind!=="bridge").length;
  const n=Math.max(1,Math.round(n0*(solidN?2:openN===4?0.4:1)));
  const c=petalBake("spill|"+x+"|"+y+"|"+sc+"|"+n,Math.ceil(TS*sc),Math.ceil(TS*sc),(g,rnd)=>{const P=petalPal();
    for(let i=0;i<n;i++){const px=rnd()*TS*sc,py=rnd()*TS*sc,a=rnd()*Math.PI*2;petalShape(g,px,py,a,1.0*sc,P[1+((i+d)%(P.length-1))]);}},((x|0)*911+(y|0)*271+3)|0);
  ctx.drawImage(c,sx,sy);}
/* ---------- el trolley (owner, 2026-09-08) — it comes on its own, it stops for anyone on the line, and it comes
   when you stand at a stop. Content declares the line in TROLLEYAT; the engine knows nothing about where. ---------- */
/* TRO_SPEED 3.4 -> 6.0: the owner asked for a faster tram, then for both the wheel and the
   speed. At 3.4 the tram was 18% SLOWER than the hero's legs (240 ms/tile = 4.17 tiles/s),
   which is why it could never be transport and why "convenience, not transport" was the only
   coherent reading of it. At 6.0 it is 44% faster.
   The window, measured rather than argued. FLOOR 5.4: a person notices a speed difference at about
   30%, and "barely beats walking" is not convenience. CEILING ~7.9: the 3D window on that row is
   9.9 tiles and nose-in to tail-out is 11.9, and a vehicle must be on screen 1.5 s or it reads as a
   smear rather than a thing that arrived. (The 10.4 that circulated for a day was CSS width / TS and
   conflated CSS pixels with world tiles.) 6.0 sits inside rather than near an edge.
   The wagon-wheel worry that gated this is answered and it was never the risk: a 12-gon 5.5 CSS px
   across has a circular silhouette. The real wheel fault was a second rotation undoing the axle, it
   shipped in mq-v144, and this change is deliberately AFTER it so the faster tram is one with wheels
   on it. docs/3D-LOG.md 2026-09-11. */
const TRO_EVERY=19000,TRO_SPEED=6.0,TRO_LEN=2,TRO_HOLD=1400,TRO_LOOK=2.6;
/* TRO_GAP — the coupling gap between two car BODIES, in tiles, and it is an engine constant for the
   same reason TRO_DWELL is: a coupler is not anybody's taste. Rigo's file settles it in one line —
   a depot may repaint "the panel, the band, the roof, the lining, the crest, the blind", and never
   "the pole, the fender, the doors, the bogie, the length, the number of cabs", because each of
   those "is decided by the wire, the platform, the rails or the terminus, and not by anybody's
   preference" (.claude/agents/rigo.md). The gap is the coupler and the coupler is the rails'.
   DERIVED, not felt, the way that file demands: a tram coupler with its gangway is about 0.7 m; a
   tile here is a DOORWAY (the engine's 1.0, ~2.05 m), so 0.7 m is 0.34 tiles at full size — and the
   car itself is compressed, 2 tiles standing for a 9 m body, a factor of about 2.5. The same factor
   on the coupler gives 0.14. At 35 px a tile that is five pixels: a seam you can see and not a place
   a person could stand, which is what a coupler looks like from the kerb.
   TRO_CARS_MAX — a train longer than the street it runs on cannot stand clear of either end; the
   audit says so in words, and this stops a typo from hanging the line while it does. */
const TRO_GAP=0.14,TRO_CARS_MAX=8;
/* TRO_SHY — how far up the line a small living thing reads the car, in tiles. TRO_DWELL/TRO_REACH —
   how long the car stands at a platform for somebody walking up to it, and how close "walking up"
   is. All three are engine constants and not pack keys, like TRO_HOLD beside them: a tram waiting
   for a passenger is a RULE (every game with a tram wants it), and troAudit deliberately refuses a
   line that declares a word no reader exists for, so a `dwell:` key with no seam behind it would be
   a promise the engine does not keep. If a pack ever needs its own numbers they become one seam,
   once, with an audit entry each. docs/TAGS.md L16.
   ONE INVARIANT BINDS TWO OF THEM, AND IT IS CHECKED IN test/smoke.js rather than left to this
   comment: TRO_SHY > TRO_LOOK. If the critter reads the car later than the car reads the critter,
   the brake fires first, the car stops, it never gets close enough to frighten anything, and the two
   of them stand in the street looking at each other for ever. That is not a theory: it is the same
   deadlock the pigeon's lift threshold produced on 2026-09-11, found by a rendered mock and not by
   reading, and planting TRO_SHY=2 here reproduces it exactly — every critter in the city then fails
   the guard above with "never leaves the trolley line". */
const TRO_SHY=4,TRO_DWELL=3200,TRO_REACH=2;
const TRO={x:0,dir:1,state:"away",t:0,called:false,said:0,dwelt:0,dwellAt:null};
function troLine(wid){const L=(typeof TROLLEYAT!=="undefined"&&TROLLEYAT)?TROLLEYAT:[];return L.find(r=>r.world===(wid||world))||null;}
/* ---- WHERE THE LINE SERVES — the pack says it, in tile coordinates ----
   `stops` is a list of PLATFORM tiles: the tile a person stands on to be served. It is beside the
   rails, never on them, and it is a LIST, so a reader can ask both questions — "is this a stop"
   (troIsStop) and "where is the next one ahead of the car". The second is what braking needs and no
   amount of asking the first will ever give it to you.
   Omit `stops` and the line has none: nothing calls the car, nothing opens the pass, and the run is
   frame-for-frame what it was. Until 2026-09-11 this was one world's letter "Y", read straight out of
   the engine in two places (docs/TAGS.md L20). */
function troStops(L){return (L&&Array.isArray(L.stops))?L.stops.filter(function(s){return s&&typeof s.x==="number"&&typeof s.y==="number";}):[];}
function troIsStop(wid,x,y){return troStops(troLine(wid)).some(function(s){return s.x===x&&s.y===y;});}
/* ---- HOW MANY CARS — the one word a pack may say about a TRAIN, and why it is the only one ----
   The owner wanted this as customisable as it can be — a train of trolleys in other games, a new
   level — unless the crew advised otherwise.
   `cars: n` (omit it and it is 1) rides on the LINE's own row, not on the car, because the number of
   cars is not a livery: it is set by how long the platform is and how long the terminus track is, and
   both of those belong to the route. Rigo again, and he is the reason this is one key and not five.
   THE FOUR OTHER THINGS A TRAIN HAS AND THIS SEAM DELIBERATELY DOES NOT SAY, each with its reason,
   because docs/TAGS.md L16 is that a pack which declares HALF is the one that gets hurt:
   · the coupling distance — TRO_GAP above: a rule, identical in both games, not a choice;
   · which cars are powered — nothing in this engine has ever read power, and a key with no reader is
     "the one where somebody wrote a line, saw nothing happen, and had no way to find out why";
   · which car the driver is in — a rule, and the answer is the LEADING one, which is troLead: a tram
     has a cab at each end and one driver, who walks the length of it rather than the car turning round;
   · which car the doors open on — THERE ARE NO DOORS. The car is glazed on four sides and has an open
     cab at each end; nothing in either game opens, closes, or draws a door on it. A `doors:` key would
     be a promise the engine cannot keep, and troAudit exists to refuse exactly that.
   The whole train is ONE RIGID BODY at one speed on one straight row — which is all this engine has
   ever been able to be, and is honest for a street tram: it cannot bend, and the line it runs is a
   single `row`, so there is no curve for it to swing out on. */
function troCars(L){const n=L&&L.cars;
  return (typeof n==="number"&&isFinite(n)&&n>=1)?Math.min(TRO_CARS_MAX,Math.floor(n)):1;}
/* how much street the whole train occupies. ONE car is TRO_LEN exactly — every reader below is the
   expression it was before, to the bit, for a line that says nothing about cars. */
function troSpan(L){const n=troCars(L);return n*TRO_LEN+(n-1)*TRO_GAP;}
/* where the LEADING car starts — the one with the driver in it, and the one that berths at the
   platform. A train stops with its first car at the stop; the rest of it trails past, and the people
   in those cars walk forward. For one car this is TRO.x whichever way it points. */
function troLead(L){return TRO.dir>0?TRO.x+troSpan(L)-TRO_LEN:TRO.x;}
function troTiles(L){const a=Math.min(L.from,L.to),b=Math.max(L.from,L.to),out=[];for(let x=a;x<=b;x++)out.push([x,L.row]);return out;}
/* what stands on the line — a wall, a lot, a person, a door. The owner's rule: nothing may. */
function troBlocked(wid){const L=troLine(wid);if(!L)return [];const w=WORLDS[L.world];if(!w)return [];
  return troTiles(L).filter(([x,y])=>{const g=w.rows[y]&&w.rows[y][x],lg=w.grid[y]&&w.grid[y][x];
    return g===undefined||SOLID.has(g)||SOLID.has(lg)||lg==="N"||(typeof portalAt==="function"&&portalAt(L.world,x,y));})
    .map(([x,y])=>x+","+y);}
/* is anyone standing on the rails just ahead of the nose? then it waits */
/* `near` spans the car's WHOLE BODY plus the look-ahead: from the tail at -TRO_LEN to 2.6 ahead of
   the nose. It used to start at -0.6, which left the 1.4 tiles between the tram's own door and its
   own tail invisible to it — 30% of the span where anything can interact with the tram at all, and
   exactly where you end up if you step onto the rails just after the front of it goes past you.
   Chava filmed both halves of it in one trace: Paloma sat out the whole approach on the kerb and
   then stepped on at d=-0.70, a tenth of a tile past the edge, and six consecutive samples show her
   drawn inside the car with the tram still running; then he did it to himself at d=-1.13 and stood
   chest-deep in a moving tram for 230 ms. Both the brake AND the bird's lift keyed off the same
   -0.6, so a thing that steps on beside the door missed both at once.
   A ratio of distances, so it was identical at 3.4 and 6.0 — the speed neither caused it nor
   changed it, it only made the band sweep past twice as fast. */
/* ...and on a TRAIN the body the band covers is the WHOLE train, not the first car: the tail of a
   three-car set is six tiles behind the driver and a person standing beside it is standing beside a
   moving vehicle. `troSpan` is that length; for one car it is TRO_LEN and this line is unchanged. */
function troAhead(L){const sp=troSpan(L),nose=TRO.x+(TRO.dir>0?sp:0),near=v=>{const d=(v-nose)*TRO.dir;return d>=-sp&&d<=TRO_LOOK;};
  if(world===L.world&&Math.round(py)===L.row&&near(px))return true;
  const w=WORLDS[L.world];if(w&&w.npcs.some(n=>n.y===L.row&&near(n.x)))return true;
  if((typeof CRIT!=="undefined"?CRIT:[]).some(c=>c.world===L.world&&!(c.kind==="pigeon"&&c.lift)&&Math.round(c.y)===L.row&&near(c.x)))return true;   /* a pigeon in the air is off the rails, as PIG is (mq-v297) */
  /* ...and the animals the engine moves through their own globals rather than through CRITTERS.
     Braking for the hummingbird and running over the pigeon is not a policy,
     it is a blind spot. Meridian did exactly that, by species, by name — the colibri is declared in
     CRITTERS so the tram braked for her, and Paloma was a separate global so it drove through her.
     Chava filmed her being drawn INSIDE the tram's third window, twice inside sixty seconds of
     standing at the stop, on the same rails where the same tram stopped dead for him and waited
     fifty seconds. There is no species list here: one question, is there something alive on the
     rails, and the answer does not depend on what kind of thing it is. */
  return [["dog",typeof DOG!=="undefined"?DOG:null],["cat",typeof CAT!=="undefined"?CAT:null],
          ["pig",typeof PIG!=="undefined"?PIG:null]]
    .some(function(e){const a=e[1];
      /* ...and a bird that is ALREADY IN THE AIR is not on the rails. It is one condition and it is
         simply true, which is why it is here rather than in the lift's threshold.
         Lupe measured the alternative and it is the reason this line exists: the lift's lead was
         written as a fraction of the speed (TRO_SPEED*0.9) precisely so it would survive a speed
         change, and the comment above it said so — but she stays logically on the rails for the whole
         560 ms flight, so the lead must clear the brake window PLUS the flight, and 0.9v > 2.6+0.56v
         only holds above v=7.65. At 3.4 the tram never braked for her; at 6.0 it braked 83 ms before
         she was clear, so every fourth tram made a 1.4 s unexplained stop for a bird already flying
         away. Widening the threshold to 2.6+0.56v would also have worked and is a magic number that
         couples the bird to the brake window and rots the next time either moves. This does not:
         she is off the rails when she is off the ground, at any speed, forever.
         The brake is still the backstop. A bird that is standing there — because the lift could not
         fire, or because she never lifted — stops the tram exactly as the owner ruled. */
      if(a&&a===(typeof PIG!=="undefined"?PIG:null)&&a.lift)return false;
      return a&&AW(e[0])===L.world&&Math.round(a.y)===L.row&&near(a.x);});}
/* is the PLAYER at a stop — the player and nobody else. docs/TAGS.md L19: the tamale lady stands
   beside the ex stop for ever and she is not a passenger. Same 3x3 reach as the glyph sniff it
   replaces, over the tiles the line declares instead of over the tiles the map paints. */
function troAtStop(L){if(!L||world!==L.world)return false;
  return troStops(L).some(function(s){return Math.abs(s.x-px)<=1&&Math.abs(s.y-py)<=1;});}
/* ---- the rails are a road, and the things that live beside it know that ----
   troDanger answers one question with no side effects: is that tile a rail with a car close enough
   to matter? It is deliberately WIDER than the brake window (TRO_SHY against TRO_LOOK), so
   a critter is already moving by the time the tram would have had to stop, and the tram never has to.
   The owner asked that she be small and smart enough to keep away from the
   tram. That is the colibri, declared in CRITTERS at st(16,4) with a four-tile Manhattan
   wander around home — which reaches row 2, the rails — and she hovers, so she could stand there
   indefinitely, and did: three of six trams in four minutes stopped for a hummingbird.
   The shipped answer to this in other games is ECO's: the player (here, the vehicle) carries a
   threat radius that grows FORWARD with speed, and an animal inside it leaves (looked up on
   2026-09-11). Ours is the same shape with a fixed lead, because our vehicle has
   one speed and runs on one axis.
   The brake in troAhead is untouched and stays the backstop. This is not a way of IGNORING a critter
   on the rails — that is the blind spot this same tram had two days ago, by species, and it cost a
   pigeon. It is a reason for there not to be one. */
function troDanger(wid,x,y){const L=troLine(wid);
  if(!L||L.row!==y||TRO.state==="away")return false;
  const sp=troSpan(L),nose=TRO.x+(TRO.dir>0?sp:0),d=(x-nose)*TRO.dir;
  return d>=-sp&&d<=TRO_SHY;}
/* ---- which platform the car's doors are at, and whether it should stand there ----
   The train always spans [TRO.x, TRO.x+troSpan(L)] whichever way it is pointed — one car is TRO_LEN
   of that and is the whole of it; only the nose, and which car leads, swap ends.
   The owner asked why the tram would not stop for him: walking close while it is already at the
   stop, it should wait the moment he needs to arrive; if he has missed it, that is fine.
   Both halves of that sentence are in troDwell. It waits — and the waiting ENDS, TRO_DWELL per
   platform per run, so one person standing on a kerb can never park the line. The budget is keyed by
   platform (`dwellAt`) rather than by run, because a line with two stops must be patient at the
   second one having already been patient at the first; and it is cleared when a run begins, so the
   next tram is as patient as this one was. */
/* A CAR SERVES A STOP FROM THE STREET, never from beyond its end. It is born its own length past the end of
   its run so it can drive in, and a stop at the run's first tile sat inside the serving window before
   the car had entered the street: on Calle Principal it stood at x=-2, its whole body past the west
   edge — off-screen in the top and front cameras, hanging in the dark in 3D — ran its dwell out there,
   and then ran past the person it had stopped for. The dwell guard read "dwell" and was satisfied; a
   state is a proxy for a picture. (The owner reported the trolley acting oddly; ridden by the line
   inspector, crew iteration 12.) troClampX is the one fact — where a car may stand on this street — read
   by the two things that stand a car at a platform: serving, below, and the ride's bell in rideStart. */
function troClampX(L,x){const w=L&&WORLDS[L.world];return w?Math.max(0,Math.min(w.W-troSpan(L),x)):x;}
/* WHICH CAR IS AT THE PLATFORM, and it is the LEADING one — the fault above, one size up. A stop is
   one tile; a three-car train is six. "Is the stop anywhere inside the train" is true when the stop
   is at the tail, six tiles behind the driver, and the person waiting watches a car go past, then
   another, and then a door that is not level with them. Every real service stops the FIRST car at
   the marker. troLead is that car; for one car it is TRO.x and this window is the one it always was. */
function troServing(L){if(!L||TRO.state==="away"||troClampX(L,TRO.x)!==TRO.x)return null;
  const a=troLead(L);
  return troStops(L).find(function(s){return s.x>=a-0.5&&s.x<=a+TRO_LEN+0.5;})||null;}
function troDwell(L,dt){const s=troServing(L);
  if(!s||world!==L.world)return false;
  const k=s.x+","+s.y;
  if(TRO.dwellAt!==k){TRO.dwellAt=k;TRO.dwelt=0;}
  if(TRO.dwelt>=TRO_DWELL)return false;                       /* missed it: that is fine */
  if(Math.abs(px-s.x)+Math.abs(py-s.y)>TRO_REACH)return false; /* nobody walking up: it does not dawdle */
  TRO.dwelt+=dt;return true;}
function troCall(){TRO.called=true;}
function troUpdate(dt){const L=troLine();
  if(!L){TRO.state="away";return;}
  if(TRO.state==="away"){
    if(troAtStop(L)&&!TRO.called){TRO.called=true;if(T().troCome)toast(T().troCome,2200);}
    TRO.t+=dt;
    if(TRO.called||TRO.t>=TRO_EVERY){TRO.called=false;TRO.t=0;TRO.dwelt=0;TRO.dwellAt=null;
      TRO.dir=L.to>=L.from?1:-1;TRO.x=L.from-TRO.dir*troSpan(L);TRO.state="run";}
    return;}
  if(troAhead(L)){TRO.state="hold";TRO.t=0;return;}          /* somebody is crossing: wait */
  /* ...and somebody walking up to the platform it is standing at: doors open, and they close. This
     is BELOW the brake on purpose — a person on the rails is a different rule with a different
     reason, and it must be the one that answers first. */
  if(troDwell(L,dt)){TRO.state="dwell";return;}
  if(TRO.state==="hold"){TRO.t+=dt;if(TRO.t<TRO_HOLD)return;TRO.t=0;}
  TRO.state="run";TRO.x+=TRO.dir*TRO_SPEED*dt/1000;
  const end=L.to+TRO.dir*troSpan(L);   /* the run is over when the LAST car is off the street, not the first */
  if((TRO.dir>0&&TRO.x>end)||(TRO.dir<0&&TRO.x<end)){TRO.state="away";TRO.t=0;}}
/* ---------- EL PASEO — you ride it, you do not blink and arrive ----------
   The owner has circled this for days. 2026-09-11: keep the teleport for now, but maybe
   the tram runs fast while he rides, honks, everyone clears the way and it zips through — a slow
   teleport, or a teleport with an animation before it — and he wondered if that was only decoration. And
   2026-09-12, closing it: build one, and he will give feedback.
   So: built, and built to be argued with. Picking a destination in the pass no longer swaps the
   world under you. The bell rings, the car you are standing at takes you, it runs the line at
   RIDE_ZIP instead of TRO_SPEED — the zip — and the world changes at the END of the line, where
   a ride ends. Everything that must happen on arrival still goes through worldArrived(), the one
   place it lives, because the last time the trolley had its own arrival path it quietly skipped the
   dog you were walking.
   WHAT IS DELIBERATELY CHEAP, so the feedback is about the right thing:
   · The hero is not hidden and re-drawn inside the car. `fx`/`fy` are the DRAW position and the
     camera reads them, so putting him on the tram's tile rides him and pans the camera in all four
     cameras for nothing. `px`/`py` never move, which is why the tram does not brake for its own
     passenger and why talk, doors and the brake all still think he is on the platform.
   · A pack with no line still travels instantly. The ride is what a tram adds, not a new rule about
     how travel works.
   · The brake stays ON during a ride. A tram that runs somebody over because the player was in a
     hurry is a worse bug than a ride that pauses. The honk is the answer to that and the critters
     already clear for it: troDanger asks TRO.state !== "away", and a ride is not away.
   The open question for the owner, stated here so the next session does not have to rediscover it:
   the ride always runs to the END of the line, because a line does not know which of its stops
   corresponds to which TRV destination. Making it stop AT the destination's platform needs one more
   fact in the pack — a stop that names a world — and that is a seam, not a tweak. */
/* RIDE_STUCK — a passenger is never trapped. The brake stays on during a ride, which is right, but
   the thing it brakes for might be a neighbour who wanders once every 1.6 to 4.8 seconds and happens
   to be standing on the line; the tram then waits, correctly, and the PLAYER cannot get off, cannot
   move and cannot see why. A held ride gives up after this long and puts you down where you asked to
   go. It is a soft-lock guard, not a feature: if you see it, the line has something living on it that
   is not moving, and that is the bug to fix. */
const RIDE_ZIP=11.0,RIDE_BELL=700,RIDE_STUCK=6000;
const RIDE={on:false,phase:"",t:0,held:0,to:null,fromW:"",fromX:0,fromY:0};
function rideCan(){const L=troLine();return !!(L&&troStops(L).length);}
function rideStart(d){
  const L=troLine();
  if(!L||RIDE.on)return false;
  RIDE.on=true;RIDE.phase="bell";RIDE.t=0;RIDE.held=0;RIDE.to=d;
  RIDE.fromW=world;RIDE.fromX=px;RIDE.fromY=py;
  /* stand the car at the platform you are on, doors open, whatever it was doing elsewhere */
  const s=troStops(L).reduce(function(a,b){return (Math.abs(b.x-px)<Math.abs(a.x-px))?b:a;});
  TRO.dir=L.to>=L.from?1:-1;
  TRO.x=troClampX(L,s.x-(TRO.dir>0?troSpan(L):0));TRO.state="dwell";TRO.dwelt=0;TRO.dwellAt=null; /* on the street, even at a stop on its first tile; on a train the LEADING car's nose comes to you */
  held=null;moving=false;
  if(T().troRide)toast(T().troRide,1800);
  return true;}
function rideUpdate(dt){
  if(!RIDE.on)return;
  const L=troLine(RIDE.fromW);
  if(!L){rideArrive();return;}
  RIDE.t+=dt;
  if(RIDE.phase==="bell"){                       /* the honk: everything alive reads TRO.state */
    if(RIDE.t<RIDE_BELL)return;
    RIDE.phase="zip";RIDE.t=0;TRO.state="run";}
  if(troAhead(L)){TRO.state="hold";RIDE.held+=dt;   /* still brakes. the honk is not a licence */
    if(RIDE.held>=RIDE_STUCK)rideArrive();return;}
  RIDE.held=0;
  TRO.state="run";TRO.x+=TRO.dir*RIDE_ZIP*dt/1000;
  const end=L.to+TRO.dir*troSpan(L);
  if((TRO.dir>0&&TRO.x>end)||(TRO.dir<0&&TRO.x<end))rideArrive();}
/* one entry point for the car, whether it is running the timetable or carrying you. Named and
   separate from loop() so the suite can drive the real path rather than a re-implementation of it —
   the ride's whole tell is that px/py do NOT move while fx/fy do, and a test that ticked rideUpdate
   by hand would be asserting its own copy of the interesting line. */
function troTick(dt){
  if(!RIDE.on){troUpdate(dt);return;}
  rideUpdate(dt);
  if(RIDE.on){const L=troLine(RIDE.fromW);fx=(L?troLead(L):TRO.x)+(TRO_LEN-1)/2;fy=(L||{row:fy}).row;} /* you ride in the leading car, where the driver is */}
function rideArrive(){
  const d=RIDE.to;
  RIDE.on=false;RIDE.phase="";RIDE.t=0;RIDE.held=0;RIDE.to=null;
  TRO.state="away";TRO.t=0;TRO.called=false;TRO.dwelt=0;TRO.dwellAt=null;
  if(!d){fx=px;fy=py;return;}
  world=d.w;px=fx=d.x;py=fy=d.y;held=null;moving=false;dir=d.dir||"down";
  worldArrived(RIDE.fromW,RIDE.fromX,RIDE.fromY);}
/* ONE CAR. `lead` says this is the car at the front of the train, which is the only one that carries
   the signal lamp — a train does not say three different things at once, and the lamp is "the only
   sentence the vehicle can say" (rigo.md). Default true so a one-car line is the car it always was. */
function drawTram(g,sx,sy,front,lead){const W=TS*TRO_LEN,H=TS;if(lead===undefined)lead=true;
  g.fillStyle="rgba(0,0,0,.18)";g.fillRect(sx+3,sy+H-5,W-6,4);
  g.fillStyle="#B0563A";g.beginPath();g.roundRect(sx+2,sy+(front?2:5),W-4,H-(front?8:12),5);g.fill();
  g.fillStyle="#8E4230";g.fillRect(sx+2,sy+(front?2:5),W-4,3);
  g.fillStyle="#D8E6F0";for(let i=0;i<3;i++)g.fillRect(sx+8+i*(W-20)/3,sy+(front?7:9),(W-24)/3,front?9:7);
  g.fillStyle="#E0A430";g.fillRect(sx+W/2-4,sy+(front?2:5)-2,8,2);
  g.fillStyle="#2B2536";[0.22,0.78].forEach(t2=>{g.beginPath();g.arc(sx+W*t2,sy+H-6,2.6,0,7);g.fill();});
  if(lead&&(TRO.state==="hold"||TRO.state==="dwell"||(RIDE.on&&RIDE.phase==="bell"))){
    /* red: it has stopped BECAUSE OF YOU, get off the rails. amber: the doors are open, come on.
       white, flashing: the bell before a ride — the honk the owner asked for, drawn rather than heard
       because this game has never made a sound and is not going to start on a tram. */
    g.fillStyle=(RIDE.on&&RIDE.phase==="bell")?((Math.floor(RIDE.t/120)%2)?"#FFF6E0":"#E0A430")
      :TRO.state==="hold"?"#D9342B":"#E0A430";
    g.beginPath();g.arc(sx+(TRO.dir>0?W-5:5),sy+(front?5:8),2,0,7);g.fill();}}
/* every car of it, west to east, at the coupling pitch. `car` draws only one of them, which is what
   the isometric camera needs: a six-tile train takes its place in ONE depth queue per car, or the
   far end of it sorts in front of the people standing beside the near end. */
function troDraw2D(wid,toScreen,front,car){const L=troLine(wid);
  if(!L||L.world!==wid||TRO.state==="away")return;
  const n=troCars(L),lead=TRO.dir>0?n-1:0;
  for(let i=0;i<n;i++){if(car!==undefined&&car!==i)continue;
    const[sx,sy]=toScreen(TRO.x+i*(TRO_LEN+TRO_GAP),L.row);drawTram(ctx,sx,sy,front,i===lead);}}
const HEROFEET={}; /* what the hero's shoes carry off the deck */
/* the moment on the deck (the owner's ask: linger on the petals and the
   character picks one up, looks at it, and says a line of farewell): stand still on the bridge in season for a breath and you
   bend for a petal, hold it up, and say one of the pack's lines — once per crossing. The bridge is the park's; this is
   what it is for. */
let deckIdle=0,petalMoment=false,petalSaid=false;
function petalMomentTick(dt){const w=CW();
  if(!moving&&w&&petalsOn()&&bridgeDist(w,px,py)===0){deckIdle+=dt;
    if(deckIdle>=2200&&!petalSaid){petalSaid=true;petalMoment=true;const L=(T().petalLines||[]);if(L.length)toast(L[Math.floor(DICE.roll("festival")*L.length)],4200);}}
  else{deckIdle=0;petalMoment=false;if(!w||bridgeDist(w,px,py)!==0)petalSaid=false;}}
const petalHeap=g=>!!(TILES[g]&&TILES[g].petals); /* a tile a world declares as LOOSE PETALS lying on the ground */
function petalDrop(wid,x,y,feet){ /* the owner wanted the trail on the bridge only — a step on the deck scatters
  petals; the two steps after it still shed what the shoes carried; nowhere else does a step drop anything.
  AND SO DOES A HEAP OF LOOSE PETALS, WHATEVER THE SEASON (the owner asked for petals
  you walk through and stir, like mounds piled up). That is the whole of walking through them: you
  put a foot in a mound of flowers, some of it comes away with you, and it lies where you drop it until it
  fades — which is the owner's own picture of it from 2026-09-07, a trail left behind people. It costs
  no new machinery: PETALS, petalTrail and t3Petals already carry it in all four cameras.
  IT IS A RULE AND NOT A LETTER. Any world may write `petals:true` in TILEMETA and its heaps behave this way;
  the engine never learns which glyph that is, nor the name of a season. The two clauses are deliberately
  separate and only one of them asks petalsOn(): a BRIDGE is strewn only in season, so its half stays gated,
  while a heap that is drawn on the map all year is walked through all year. For any tile no world declared,
  every branch below runs exactly as it did — `heap` is false, and the function is the one that shipped. */
  const w=WORLDS[wid];if(!w)return;const f=feet||HEROFEET;
  /* the heaps keep their OWN counter. The first draft of this shared `pc` with the deck and the
     suite caught it inside a minute: out of season, shoes charged on the bridge went on shedding
     the bridge's petals across a park that no longer had any ("out of season a step still drops
     petals", test/smoke.js). Two sources, two counters, and the deck's three lines below are the
     ones that shipped — for a world that declares no `petals:true` tile, `carry` is false for ever
     and every branch here runs exactly as it did. */
  const heap=petalHeap((w.grid[y]||[])[x]);
  const carry=heap||f.hc>0;                              /* the heap tile itself, and the two steps after it */
  if(heap)f.hc=2;else if(f.hc>0)f.hc--;
  let deck=false;
  if(petalsOn()){
    if(bridgeDist(w,x,y)===0){f.pc=2;deck=true;}
    else if(f.pc>0){f.pc--;deck=true;}
  }
  if(!carry&&!deck)return;
  PETALS.push({w:wid,x,y,t:wDate(),s:((x*37+y*101+PETALS.length*13)|0)});if(PETALS.length>PETAL_N)PETALS.shift();}
function petalTrail(wid,toScreen,lay){ /* toScreen(x,y) → [sx,sy] of the tile's top-left in this camera's 32-px terms (top, front);
  or, for a camera whose ground is not that square, lay(x,y,paint), which puts paint(sx,sy) onto the tile's own ground (iso, #284) */
  if(!PETALS.length)return;const now=wDate(),P=petalPal();
  lay=lay||((x,y,paint)=>{const[sx,sy]=toScreen(x,y);paint(sx,sy);});
  PETALS.forEach(pt=>{if(pt.w!==wid)return;const age=(now-pt.t)/PETAL_MS;if(age>=1)return;
    lay(pt.x,pt.y,(sx,sy)=>{let sd=pt.s;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;};
      ctx.globalAlpha=1-age*age;
      for(let i=0;i<3;i++)petalShape(ctx,sx+6+rnd()*20,sy+6+rnd()*20,rnd()*Math.PI*2,1.1,P[1+((i+pt.s)%(P.length-1))]);
      ctx.globalAlpha=1;});});}
TILEDRAW["^"]=rc=>{const{sx,sy,x,y}=rc; /* the rainbow bridge: walk the whole spectrum.
      The six bands are what a season recolours; planks and rails are design. One season may
      also STREW the deck (art("bridgeStyle")==="petals"): Día de Muertos lays cempasúchil petals
      over dark planks, the way petals are laid as a path for the souls to follow home — the
      owner's ask, 2026-09-07: marigolds on it, and petals as well. Deterministic per tile, so the
      3D bake and the four cameras agree on where each petal fell. */
      const bands=art("bridge",BRIDGE_BANDS);
      if(art("bridgeStyle","bands")==="petals"){ /* a bridge MADE of petals (the owner asked for a bridge
           made mostly of petals) — no plank shows. Pili's recipe: the heap's own shadow under
           everything, three passes of fan petals back to front (big and dark, then middle, then small and pale),
           a few dark blots between passes so the heap is deep, every angle on the wheel, drawn past the tile's
           edge and clipped so no seam bands the deck; the rails are the heap's colour with petals over the lip.
           Then the owner asked for ten times as many — DECK_PETALS, nine hundred and sixty a tile,
           baked ONCE a tile into petalBake() and blitted every frame after, so the frame stays cheap.
           A rail stands only on an edge with no deck beyond it: the bridge may be two tiles wide. */
        const c=petalBake("deck|"+x+"|"+y+"|"+bridgeEdges(x,y),TS,TS,(g,rnd)=>{const P=petalPal(),[rn,rs]=bridgeEdges(x,y).split("");
          g.save();g.beginPath();g.rect(0,0,TS,TS);g.clip();
          g.fillStyle=P[0];g.fillRect(0,0,TS,TS);
          const pass=(n,s,a,b)=>{for(let i=0;i<n;i++)petalShape(g,-3+rnd()*(TS+6),-3+rnd()*(TS+6),rnd()*Math.PI*2,s,P[a+((i*7+3)%(b-a+1))]);};
          const shade=()=>{g.globalAlpha=0.18;g.fillStyle="#5A1E0B";for(let i=0;i<6;i++){g.beginPath();g.arc(rnd()*TS,rnd()*TS,5,0,7);g.fill();}g.globalAlpha=1;};
          pass(DECK_PETALS[0],1.5,0,2);shade();pass(DECK_PETALS[1],1.25,2,4);shade();pass(DECK_PETALS[2],1.0,0,5); /* the top pass wears the whole range: with thousands of petals only the surface shows, and a surface of one colour is a rug */
          g.restore();
          g.fillStyle=P[0];if(rn==="1")g.fillRect(0,0,TS,2.5);if(rs==="1")g.fillRect(0,TS-2.5,TS,2.5); /* the rails, in the heap's colour */
          for(let i=0;i<8;i++){const north=i%2===1;if(north?rn!=="1":rs!=="1")continue;petalShape(g,rnd()*TS,(north?1.5:TS-1.5)+rnd()*1.5,rnd()*Math.PI*2,0.8,P[3+(i%3)]);}},
          ((x|0)*73+(y|0)*131+7)|0);
        if(c.fresh){c.fresh=false;const[rn,rs]=bridgeEdges(x,y).split("");petalDeepQueue(c,((x|0)*131+(y|0)*73+11)|0,DECK_DEEP,rn==="1",rs==="1");}
        ctx.drawImage(c,sx,sy);return;}
      ctx.fillStyle="#C9B99A";ctx.fillRect(sx,sy,TS,TS); /* plank base */
      bands.forEach((cc,i)=>{ctx.fillStyle=cc;ctx.fillRect(sx,sy+3+i*4.4,TS,4.4);});
      ctx.globalAlpha=0.22;ctx.fillStyle="#FFF";ctx.fillRect(sx,sy+3,TS,2);ctx.globalAlpha=1;
      const[rn,rs]=bridgeEdges(x,y).split("");ctx.fillStyle="#8A6F4D";if(rn==="1")ctx.fillRect(sx,sy,TS,2.5);if(rs==="1")ctx.fillRect(sx,sy+TS-2.5,TS,2.5); /* rails on the open edges */};
TILEDRAW["3"]=rc=>{const{sx,sy}=rc; /* agility hurdle: two posts, a bar to sail over */
      ctx.fillStyle="#C0392B";ctx.fillRect(sx+5,sy+8,3,20);ctx.fillRect(sx+24,sy+8,3,20);
      /* THE BAR FALLEN (mq-v292): the same bar lying on the ground between the posts' feet, a little askew, and nothing in the cups */
      if(!rc.bake&&courseOn("bar")&&gearBarDown(null,rc.x,rc.y)){ctx.save();ctx.translate(sx+16,sy+27);ctx.rotate(-0.14);
        ctx.fillStyle="#F2E8D8";ctx.fillRect(-11,-1.5,22,3);ctx.fillStyle="#E0A430";ctx.fillRect(-4,-1.5,4,3);ctx.fillRect(4,-1.5,4,3);ctx.restore();return;}
      ctx.fillStyle="#F2E8D8";ctx.fillRect(sx+5,sy+12,22,3);
      ctx.fillStyle="#E0A430";ctx.fillRect(sx+12,sy+12,4,3);ctx.fillRect(sx+20,sy+12,4,3);};
TILEDRAW["4"]=rc=>{const{sx,sy}=rc; /* agility tunnel: a friendly arch */
      ctx.fillStyle="#2E5FA8";ctx.beginPath();ctx.arc(sx+16,sy+26,12,Math.PI,0);ctx.fill();
      ctx.fillStyle="#1F4278";ctx.beginPath();ctx.arc(sx+16,sy+26,7.5,Math.PI,0);ctx.fill();
      ctx.fillStyle="#141220";ctx.beginPath();ctx.arc(sx+16,sy+26,6,Math.PI,0);ctx.fill();};
TILEDRAW["5"]=rc=>{const{sx,sy}=rc; /* weave poles: SIX on a steel base rail, each with its tape at the top — the
      3D set's count and colours (GEARWEAVE, and SHAPES.weavePoles in engine/shapes.js), so the flat cameras and the 3D
      camera count the same poles. It was five here until mq-v232; six is what the mock chose, and why is at GEARWEAVE. */
      ctx.fillStyle="#7A7F88";ctx.fillRect(sx+2,sy+26,28,2.2);
      /* FOUR, WIDER APART, AND EACH LEANS AS A DOG PASSES IT (mq-v292), where the world takes the poles: the 3D set's count
         and spacing (gearWeave) and its lean (gearLean), a pole's top moved up to a pixel and a half to one side */
      if(courseOn("poles")){const G=gearWeave(),live=!rc.bake&&Number.isInteger(rc.x)&&Number.isInteger(rc.y);
        for(let i=0;i<G.n;i++){const x=sx+16+(i-(G.n-1)/2)*G.gap*TS-1.3,t=live&&G.lean>0?gearLean(null,rc.x,rc.y,i)/G.lean*1.5:0;
          const quad=(y0,y1,c)=>{const a=t*(26.5-y0)/16.5,b=t*(26.5-y1)/16.5;ctx.fillStyle=c;ctx.beginPath();
            ctx.moveTo(x+a,sy+y0);ctx.lineTo(x+2.6+a,sy+y0);ctx.lineTo(x+2.6+b,sy+y1);ctx.lineTo(x+b,sy+y1);ctx.closePath();ctx.fill();};
          quad(10,26.5,"#F2E8D8");quad(10,14,i%2?"#2E5FA8":"#C0392B");}
        return;}
      for(let i=0;i<6;i++){const x=sx+3.5+i*5;
        ctx.fillStyle="#F2E8D8";ctx.fillRect(x,sy+10,2.6,16.5);
        ctx.fillStyle=i%2?"#2E5FA8":"#C0392B";ctx.fillRect(x,sy+10,2.6,4);}};
TILEDRAW["9"]=rc=>{const{sx,sy}=rc; /* the doghouse: red roof, dark door, a bone over the arch */
      ctx.fillStyle="#8A6F4D";ctx.fillRect(sx+4,sy+12,TS-8,TS-14);
      ctx.fillStyle="#C0392B";ctx.beginPath();ctx.moveTo(sx+2,sy+13);ctx.lineTo(sx+16,sy+3);ctx.lineTo(sx+30,sy+13);ctx.closePath();ctx.fill();
      ctx.fillStyle="#3E2F1E";ctx.beginPath();ctx.arc(sx+16,sy+23,6,Math.PI,0);ctx.fill();ctx.fillRect(sx+10,sy+23,12,7);
      ctx.fillStyle="#F6F2E8";ctx.fillRect(sx+13,sy+14.5,6,1.6);
      ctx.beginPath();ctx.arc(sx+12.6,sy+15.3,1.2,0,7);ctx.arc(sx+19.4,sy+15.3,1.2,0,7);ctx.fill();};
DOORSET.forEach(dch=>TILEDRAW[dch]=rc=>{const{sx,sy}=rc;
      /* one door body, shared; DOORLOOK (content) colours it for where it leads and may
         give it a window, so a shop entrance and an office door stop being the same brown
         (the cold read found all five pixel-identical). An unlisted glyph is the plain door. */
      const dl=(typeof DOORLOOK!=="undefined"&&DOORLOOK[dch])||{};
      /* ❗A HOUSE PUTS ITS ROOF OVER ITS DOOR, and until now it could not. A door body fills
         its WHOLE tile, so a facade that wears a roofline stopped dead at the doorway: two
         shaped casitas beside Doña Tencha's front door read as two roof stubs with a grey
         gap between them, which is louder than the flat lids they replaced (crew iteration
         14, shown two shaped houses and asked whether they read as ONE building).
         `cap` is the seam and it is a CHOICE, not a rule: a door may declare what the
         BUILDING wears above it, and the shared body is then drawn in the tile it has left.
         A door that declares nothing — every door in both games except the casa's ⌂ — takes
         no transform, no extra call and no new pixel. The transform maps sy→sy+cH and leaves
         sy+TS where it was, so the door still meets the floor.
         NOT in a 3D bake (`rc.bake`): there the roof is real geometry standing over the door
         slab, and a second one painted onto the slab would hang inside the house.

         ❗AND `capH` MAY BE A FUNCTION, BECAUSE A DOOR GLYPH IS NOT A PLACE. The first draft
         of this seam hung the cap on the GLYPH and nothing asked where the glyph STOOD, so
         `⌂` — which is the front door of every casa AND the way out of every room behind one
         — wore the terracotta course on both sides of itself: a strip of roof tiles across
         the top of the door INSIDE Doña Tencha's living room, and the same indoors at El
         Portero's hut and the barbería. The owner saw the outside and said the three houses
         did not look as if they shared a roof; the inside is what that look was hiding. Photographed,
         not reasoned.
         So the question the engine asks is not "does this glyph wear something" but "how many
         pixels of THIS TILE belong to the building above it" — a number, or a function of the
         tile when only the pack can know. Zero is the engine's own door, untouched, and that
         is the answer at every door in both games except a casa's own front. */
      let cH=0;
      if(!rc.bake&&dl.cap){const ch=typeof dl.capH==="function"?dl.capH(rc):dl.capH;
        cH=Math.max(0,Math.min(TS-8,(ch===undefined?10:ch)|0));}
      const cap=cH>0&&dl.cap;
      if(cap){ctx.save();ctx.translate(0,sy+cH);ctx.scale(1,(TS-cH)/TS);ctx.translate(0,-sy);}
      ctx.fillStyle=dl.frame||C.doorFrame;ctx.fillRect(sx+2,sy,TS-4,TS);
      ctx.fillStyle=dl.wood||C.doorWood;ctx.fillRect(sx+4,sy+2,11,TS-4);
      ctx.fillStyle=dl.wood2||C.doorWood2;ctx.fillRect(sx+17,sy+2,11,TS-4);
      ctx.fillStyle="rgba(0,0,0,.15)";ctx.fillRect(sx+15,sy+2,2,TS-4);
      if(dl.glass){ctx.fillStyle="#D7E6EE";ctx.fillRect(sx+6,sy+5,7,9);ctx.fillRect(sx+19,sy+5,7,9);
        ctx.fillStyle="rgba(255,255,255,.55)";ctx.fillRect(sx+7,sy+6,2,7);ctx.fillRect(sx+20,sy+6,2,7);}
      ctx.fillStyle="#E0B45C";
      ctx.beginPath();ctx.arc(sx+12.5,sy+17,1.7,0,7);ctx.fill();
      ctx.beginPath();ctx.arc(sx+19.5,sy+17,1.7,0,7);ctx.fill();
      /* light under the door, gently pulsing: this one opens (doors were reading as walls).
         rc.t is a pinned clock for bakes (3D), so a baked door is the same frame every build */
      ctx.globalAlpha=0.25+0.2*Math.sin((rc.t!==undefined?rc.t:Date.now())/380);
      ctx.fillStyle="#FFE9A8";ctx.fillRect(sx+4,sy+TS-3,TS-8,2);
      ctx.globalAlpha=1;
      if(cap){ctx.restore();cap(rc,cH);} /* the building's own course, over the top cH px */
    });
if(typeof TILEART!=="undefined")Object.assign(TILEDRAW,TILEART);
/* ---------- TILESIDE — a tile drawn for the cameras that see it STANDING ----------
   The front-profile camera and the 3D cutouts used to stand the top-down drawing up
   like a cardboard sign: a gingham table became a dartboard, a counter a grey square
   with a cup (owner, 2026-09-02). HD-2D games draw every object from the front, never
   from above. A glyph without a side view falls back to its top-down art; a content
   pack adds or overrides through TILEART_SIDE. The cold-read sheet draws both. */
const TILESIDE={};
TILESIDE["T"]=rc=>{const{sx,sy}=rc; /* a restaurant table from the front: chair backs behind, gingham over the edge, plates, legs */
      ctx.fillStyle="#5E3B20";ctx.fillRect(sx+2,sy+7,5,15);ctx.fillRect(sx+25,sy+7,5,15);
      ctx.fillStyle="#F2E8D8";ctx.fillRect(sx+3,sy+13,26,4);
      ctx.fillStyle="#C0392B";for(let i=0;i<7;i+=2)ctx.fillRect(sx+3+i*4,sy+13,4,4);
      ctx.fillStyle="#E8DCC8";ctx.fillRect(sx+3,sy+17,26,6);
      ctx.fillStyle="#C0392B";for(let i=1;i<7;i+=2)ctx.fillRect(sx+3+i*4,sy+17,4,3);
      ctx.fillStyle="#FFFFFF";[10,22].forEach(px=>{ctx.beginPath();ctx.ellipse(sx+px,sy+12.5,4,1.6,0,0,7);ctx.fill();});
      ctx.fillStyle="#7A4E2C";ctx.fillRect(sx+5,sy+23,3,7);ctx.fillRect(sx+24,sy+23,3,7);};
TILESIDE["D"]=rc=>{const{sx,sy}=rc; /* a desk from the front (#39, the 3D-realism audit: objects
      that looked like flat pictures): a slab on two legs with a drawer unit on the right, the monitor standing on it, a
      sheet of paper. With a side view the desk is a BOX in 3D, walked around, not a cutout. */
      ctx.fillStyle="#2B2F38";ctx.fillRect(sx+9,sy+4,13,9);ctx.fillRect(sx+15,sy+13,2,2);ctx.fillRect(sx+12,sy+14.5,8,1.2); /* monitor, stand */
      ctx.fillStyle="#7FB3D5";ctx.fillRect(sx+10,sy+5,11,7); /* screen */
      ctx.fillStyle=tc(C.deskTop);ctx.fillRect(sx+2,sy+15.5,TS-4,3); /* the top slab */
      ctx.fillStyle="rgba(255,255,255,.18)";ctx.fillRect(sx+2,sy+15.5,TS-4,1); /* light on the edge */
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx+3,sy+18.5,3,11.5); /* left leg */
      ctx.fillRect(sx+18,sy+18.5,11,11.5); /* the drawer unit */
      ctx.fillStyle="rgba(15,12,20,.28)";[21,25].forEach(yy=>ctx.fillRect(sx+19,sy+yy,9,0.9)); /* drawer seams */
      ctx.fillStyle="#D9C9A3";[20.5,24.5,28].forEach(yy=>ctx.fillRect(sx+22,sy+yy,3,0.9)); /* handles */
      ctx.fillStyle="#DDE4EA";ctx.fillRect(sx+4,sy+14,6,1.6); /* the paper, on the slab */
      ctx.fillStyle="rgba(15,12,20,.18)";ctx.fillRect(sx+2,sy+29.5,TS-4,1);}; /* shadow at the floor */
TILESIDE["S"]=rc=>{const{sx,sy,x,y}=rc; /* shelving from the front: a bookcase — two uprights, three shelves,
      books and boxes on each, varying by tile so a wall of them is not one picture repeated (#39) */
      ctx.fillStyle="#8A6F4D";ctx.fillRect(sx+2,sy+2,TS-4,28); /* the case */
      ctx.fillStyle="#6E5638";ctx.fillRect(sx+2,sy+2,2.2,28);ctx.fillRect(sx+TS-4.2,sy+2,2.2,28); /* uprights */
      ctx.fillStyle="#5A4530";ctx.fillRect(sx+4,sy+4,TS-8,14);ctx.fillRect(sx+4,sy+19,TS-8,10); /* the dark inside */
      ctx.fillStyle="#6E5638";[10,18,26].forEach(yy=>ctx.fillRect(sx+2,sy+yy,TS-4,2)); /* shelves */
      const sd=((x|0)*7+(y|0)*13)%5,cols=["#D9C9A3","#C0392B","#2E5FA8","#E0B45C","#639C6C","#F2E8D8"];
      [[5,4,6],[12,4,6],[19,4,6],[5,12,6],[13,12,6],[21,12,6],[5,20,6],[12,20,6],[20,20,6]].forEach((b,i)=>{ /* books and boxes */
        const w=b[2]-(i%3===sd%3?2:0);ctx.fillStyle=cols[(i+sd)%cols.length];ctx.fillRect(sx+b[0],sy+b[1],w,b[1]<20?5:5.5);});
      ctx.fillStyle="rgba(255,255,255,.14)";ctx.fillRect(sx+2,sy+2,TS-4,1);
      ctx.fillStyle="rgba(15,12,20,.18)";ctx.fillRect(sx+2,sy+29.5,TS-4,1);};
TILESIDE["K"]=rc=>{const{sx,sy,x,y}=rc; /* a counter from the front. A coffee machine on every third
      tile (a run of fourteen machines is not a counter); the rest carry a cup and a napkin stand. */
      ctx.fillStyle=tc(C.counter);ctx.fillRect(sx+1,sy+16,30,14);
      ctx.fillStyle="#9AA4B0";ctx.fillRect(sx+1,sy+14,30,3);
      ctx.fillStyle="#6E7884";ctx.fillRect(sx+4,sy+21,8,6);ctx.fillRect(sx+20,sy+21,8,6);
      if(((x|0)+(y|0))%3===2){
        ctx.fillStyle="#3A3F46";ctx.fillRect(sx+9,sy+3,14,11);ctx.fillStyle="#23272C";ctx.fillRect(sx+9,sy+3,14,3);
        ctx.fillStyle="#E0662B";ctx.fillRect(sx+11,sy+7,2,2);
        ctx.fillStyle="#F4F1EA";ctx.fillRect(sx+14,sy+10,5,4);ctx.fillRect(sx+19,sy+11,1.5,2);}
      else{ctx.fillStyle="#F4F1EA";ctx.fillRect(sx+7,sy+10,5,4);ctx.fillRect(sx+12,sy+11,1.5,2);   /* a cup */
        ctx.fillStyle="#C9B7A0";ctx.fillRect(sx+19,sy+9,6,5);ctx.fillStyle="#F4F1EA";ctx.fillRect(sx+20,sy+7,4,3);}};
/* ---------- THE STAIR MASS IS A WALL, NOT A SECOND STAIRCASE (#4, owner 2026-09-16) ----------
   The owner, twice: the stairs were plainly broken, and then — after I explained why they were fine —
   the railing in his screenshot was still wrong, and would be wrong even as a see-through wall.
   He was right both times and the first answer was me defending the engine.

   WHAT WAS ACTUALLY WRONG, read off the map rather than argued about. Both games have this row:
       13  ##########+⊓⊓⊓⊓#####     the stair MASS
       14  #..........≡≡≡▲#####     the TREADS you actually walk on
   The treads are the staircase. The mass is the wall beside it. And the mass was drawing **a
   second full flight of steps** — its own treads, risers and nosings — one tile north of the real
   one, so the screen showed the same staircase twice, a tile apart. Worse, the two climbed at
   different rates: the mass invented `22/n` while the flight rises by `STAIRH` per tread, so the
   duplicate was not even parallel to the original. That is the whole of why it looked abstract.

   And a third thing, which is why it looked wrong from every angle: with no `TILESIDE` entry, this
   one painter was used for the block's TOP face as well as its sides — a flight drawn in profile,
   lying flat on the roof of the mass.

   SO: the top is the top of a wall, and the side is the side of a wall — plaster, a skirting that
   RAKES WITH THE REAL FLIGHT, and the handrail mounted on it. Nothing here draws a tread, because
   the treads are one tile south and they are the actual stairs. The rake is read from the flight
   itself (`stairRun` on the tread row), so the line on the wall can no longer disagree with the
   steps it is beside. */
function stairMassRake(x,y){       /* where the flight beside this tile is, as a fraction 0..1 up */
  const w=CW();if(!w)return null;
  const r=(typeof stairRun==="function")?stairRun(w,x,y+1):null;   /* the treads are the row SOUTH */
  if(!r||!r.L)return null;
  return {a:r.i/r.L, b:(r.i+1)/r.L, up:r.up!==false};
}
TILEDRAW["⊓"]=rc=>{const{sx,sy}=rc;         /* the TOP of the mass: it is a wall, so it caps like one */
  ctx.fillStyle="#6B6470";ctx.fillRect(sx,sy,TS,TS);
  ctx.fillStyle="rgba(255,252,245,.05)";ctx.fillRect(sx,sy,TS,2);          /* the key catches the cap */
  ctx.fillStyle="rgba(15,12,20,.16)";ctx.fillRect(sx,sy+TS-2.5,TS,2.5);};  /* and the south edge falls away */
TILESIDE["⊓"]=rc=>{const{sx,sy,x,y}=rc;
  ctx.fillStyle="#6B6470";ctx.fillRect(sx,sy,TS,TS);                       /* the stairwell wall */
  const rk=stairMassRake(x,y);
  if(!rk){ctx.fillStyle="rgba(15,12,20,.12)";ctx.fillRect(sx,sy+TS-3,TS,3);return;}  /* no flight found: a plain wall, and no invented one */
  /* the flight climbs `rise` pixels over its whole run; this tile carries its own share of it */
  const RISE=21,FOOT=sy+TS-2;
  const yA=FOOT-RISE*(rk.up?rk.a:1-rk.a), yB=FOOT-RISE*(rk.up?rk.b:1-rk.b);
  ctx.fillStyle="#4E4854";ctx.beginPath();                                 /* SKIRTING: the raking board at the foot of the wall, parallel to the nosings */
  ctx.moveTo(sx,sy+TS);ctx.lineTo(sx,yA);ctx.lineTo(sx+TS,yB);ctx.lineTo(sx+TS,sy+TS);ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(255,252,245,.10)";ctx.lineWidth=1;                 /* its top edge takes the key */
  ctx.beginPath();ctx.moveTo(sx,yA);ctx.lineTo(sx+TS,yB);ctx.stroke();
  const RH=11;                                                             /* HANDRAIL: mounted ON the wall, parallel to the flight, on brackets */
  ctx.fillStyle="#3A3140";
  [[8,yA+(yB-yA)*0.25],[24,yA+(yB-yA)*0.75]].forEach(([bx,by])=>ctx.fillRect(sx+bx,by-RH,2,RH*0.55));
  ctx.strokeStyle="#A88650";ctx.lineWidth=2.2;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(sx,yA-RH);ctx.lineTo(sx+TS,yB-RH);ctx.stroke();
  ctx.strokeStyle="rgba(15,12,20,.22)";ctx.lineWidth=1.2;                  /* the rail's own shadow on the plaster, just under it */
  ctx.beginPath();ctx.moveTo(sx,yA-RH+2.6);ctx.lineTo(sx+TS,yB-RH+2.6);ctx.stroke();
  ctx.lineCap="butt";ctx.lineWidth=1;};
/* the run a tread belongs to: its index from the west, the run's length, and whether it CLIMBS
   (a ▲ head at the east end — the hall side) or is the WELL (a ▼ at the west end — the loft
   side, where you look down into it). Every camera and the 3D lift read this one function. */
const STAIRH=0.16; /* one step's rise, in tile units — three treads and a head climb 0.64 */
const BRIDGEH=0.22; /* the rainbow bridge's deck, in tile units: a plank deck over the river, not paint (IDEAS §15.4) */
function stairRun(w,x,y){const row=(w&&w.rows&&w.rows[y])||"";if(row[x]!=="≡"&&row[x]!=="▲")return null;
  let a=x;while(a-1>=0&&row[a-1]==="≡")a--;let b=x;while(b+1<row.length&&(row[b+1]==="≡"||row[b+1]==="▲"))b++;
  const up=row[b]==="▲",well=row[a-1]==="▼";const i=x-a,L=b-a+1;return {i,L,up:up&&!well,well};}
/* how far below the floor a tile of the WELL sits (#62, the way down): the ▼ is the deepest,
   each tread one step up toward the floor, the tile east of the last tread is the floor itself.
   A climbing flight's tiles are 0 here — they rise, they do not sink. */
function wellDepth(w,x,y){const row=(w&&w.rows&&w.rows[y])||"";
  if(row[x]==="▼"){let L=0;while(row[x+1+L]==="≡")L++;return L?STAIRH*(L+1):0;}
  const r=stairRun(w,x,y);if(!r||!r.well)return 0;return STAIRH*(r.L-r.i);}
/* THE SAME DROP, IN THE FLAT CAMERAS' OWN UNITS (the owner chose option B).
   wellDepth is in tile units and only engine3d.js ever read it, so in top, front and iso the well
   was a flat floor with a chevron painted on it and the hero standing on top of the hole. What a
   unit of height is worth in pixels is already settled by the facades: a wall is `lift:13` and
   stands 1.1 units, so a unit is about twelve. One constant, derived rather than picked, and one
   reader — nothing may convert a height to pixels anywhere else. */
const UNITPX=12, ISOUNITPX=18;   /* iso is 1.5x the flat cameras, which is not a choice either: `izh` already converts a lift with `Math.round(lift*1.5)` */
const wellPx=(w,x,y)=>Math.round(wellDepth(w,x,y)*UNITPX);
const isoWellPx=(w,x,y)=>Math.round(wellDepth(w,x,y)*ISOUNITPX);
/* AND THE OTHER TWO KINDS OF HEIGHT (the owner approved item 6). The first pass at this did
   wells only and said so; the owner took the follow-up. `stairLift` is the signed answer for all
   three — positive up a climbing tread or on the bridge's arched deck, negative down a well — and
   it was, like `wellDepth`, read by engine3d.js and by nothing else. So in the flat cameras the
   rainbow bridge was PAINT ON THE WATER: its deck stands 0.22 of a tile up in 3D and lies flat in
   the other three, and whoever crossed it walked at river level.
   Screen y grows downward, so the offset is the negation. One reader; a height may not be turned
   into pixels anywhere else. */
const liftPx=(w,x,y)=>Math.round(-stairLift(w,x,y)*UNITPX);
const isoLiftPx=(w,x,y)=>Math.round(-stairLift(w,x,y)*ISOUNITPX);
/* the height anyone standing on (x,y) stands at: up a climbing tread, DOWN a well tread */
/* the crossing ARCHES (the owner asked for a better bridge over water,
   with some arch or depth): the deck rises from each bank to a crown over the middle of the water. The height at a
   point along the run is a half sine; a tile takes the average of its two edges, and the difference between
   them is the slope it is laid at. Everything else — the rails, the hero, the petals — reads the same two. */
const BRIDGE_ARCH=0.30;
function bridgeRun(w,x,y){const isB=(ax,ay)=>{const g=w.rows[ay]&&w.rows[ay][ax];return !!(g&&(TILES[g]||{}).kind==="bridge");};
  if(!isB(x,y))return null;
  const wat=(ax,ay)=>{const g=w.rows[ay]&&w.rows[ay][ax];return !!(g&&(TILES[g]||{}).kind==="water");};
  const ew=wat(x,y-1)||wat(x,y+1)||!(wat(x-1,y)||wat(x+1,y));
  const at=k=>ew?isB(k,y):isB(x,k);
  let a=ew?x:y,b=a;while(at(a-1))a--;while(at(b+1))b++;
  return {i:(ew?x:y)-a,n:b-a+1,ew};}
const bridgeH=(u)=>BRIDGE_ARCH*Math.sin(Math.PI*Math.max(0,Math.min(1,u)));
function bridgeCamber(w,x,y){const r=bridgeRun(w,x,y);if(!r)return 0;
  return (bridgeH(r.i/r.n)+bridgeH((r.i+1)/r.n))/2;}
function bridgeSlope(w,x,y){const r=bridgeRun(w,x,y);if(!r)return 0;
  return bridgeH((r.i+1)/r.n)-bridgeH(r.i/r.n);}
function stairLift(w,x,y){const r=stairRun(w,x,y);if(r&&r.up)return STAIRH*(r.i+1);
  const g=w.rows[y]&&w.rows[y][x];if(g&&(TILES[g]||{}).kind==="bridge")return BRIDGEH+bridgeCamber(w,x,y); /* on the bridge you stand on its deck, and the deck arches */
  return -wellDepth(w,x,y);}
TILEDRAW["≡"]=rc=>{const{sx,sy,x,y}=rc; /* a tread from above on a flight that runs east: two risers a tile,
  the nosing shadow on the east edge; a climbing flight lightens step by step, a well darkens */
  const r=stairRun(CW(),x,y)||{i:0,L:1,up:true,well:false};const t=r.L>1?r.i/(r.L-1):0;
  /* a well's treads were #8A8476→#7A7468: two dark greys a tenth apart, in a hole, which is how
     the whole opening came back as one black shape (owner, 2026-09-16). The lid of a sunken tread
     is the ONE surface in a well that faces the light coming down from the floor above, so it is
     the brightest thing in there — and it ramps DOWN as it descends, which is what tells you which
     way the flight goes without a single arrow. */
  const base=r.well?["#C2BAA6","#8C8578"]:["#B9B19D","#CEC6B2"];
  const mix=(a,b,t)=>{const h=c=>parseInt(c,16);const A=[1,3,5].map(i=>h(a.slice(i,i+2))),B=[1,3,5].map(i=>h(b.slice(i,i+2)));return "rgb("+A.map((v,k)=>Math.round(v+(B[k]-v)*t)).join(",")+")";};
  ctx.fillStyle=mix(base[0],base[1],t);ctx.fillRect(sx+1,sy+3,14,26);ctx.fillRect(sx+17,sy+3,14,26);
  ctx.fillStyle="rgba(255,255,255,.25)";ctx.fillRect(sx+1,sy+3,1.5,26);ctx.fillRect(sx+17,sy+3,1.5,26);
  ctx.fillStyle=r.well?"rgba(15,12,20,.45)":"rgba(15,12,20,.28)";ctx.fillRect(sx+13,sy+3,2,26);ctx.fillRect(sx+29,sy+3,2,26);};
TILEDRAW["▲"]=rc=>{const{sx,sy}=rc; /* the head of the flight: the dark opening you climb into, and the way it goes */
  ctx.fillStyle="#241F2E";ctx.fillRect(sx+2,sy+2,28,28);
  ctx.fillStyle="#C6BEAA";ctx.beginPath();ctx.moveTo(sx+16,sy+9);ctx.lineTo(sx+24,sy+20);ctx.lineTo(sx+8,sy+20);ctx.closePath();ctx.fill();};
TILEDRAW["▼"]=rc=>{const{sx,sy}=rc; /* the way DOWN: a light landing and a dark chevron — the one glyph that says a flight descends */
  ctx.fillStyle="#C6BEAA";ctx.fillRect(sx+2,sy+2,28,28);ctx.fillStyle="rgba(15,12,20,.22)";ctx.fillRect(sx+2,sy+28,28,2);
  ctx.fillStyle="#241F2E";ctx.beginPath();ctx.moveTo(sx+8,sy+11);ctx.lineTo(sx+24,sy+11);ctx.lineTo(sx+16,sy+22);ctx.closePath();ctx.fill();};
TILEDRAW["◺"]=rc=>{const{sx,sy}=rc; /* the rail from above: a handrail along the well, four balusters */
  ctx.fillStyle="#6E5334";[3,11,19,27].forEach(px=>ctx.fillRect(sx+px,sy+11,3,8));
  ctx.fillStyle="#8A6A3E";ctx.fillRect(sx,sy+13,TS,3);ctx.fillStyle="rgba(255,255,255,.2)";ctx.fillRect(sx,sy+13,TS,1);};
TILESIDE["◺"]=rc=>{const{sx,sy}=rc; /* the rail in elevation: posts and a handrail, knee-high, see-through */
  ctx.fillStyle="#6E5334";[3,11,19,27].forEach(px=>ctx.fillRect(sx+px,sy+10,2.5,22));
  ctx.fillStyle="#8A6A3E";ctx.fillRect(sx,sy+9,TS,3);ctx.fillStyle="rgba(255,255,255,.2)";ctx.fillRect(sx,sy+9,TS,1);};
TILESIDE["1"]=rc=>{const{sx,sy}=rc; /* STAIRS in profile — the stepped diagonal, a silhouette
      nothing else in this city has. It rises to the RIGHT and always will, at every camera stop:
      facing is a screen-space fact (t3ScreenFace), and a flight turned to match the map would
      climb into the camera at two of the four stops. The plan view recedes north, this one climbs
      right, and nobody ever sees both at once. Five steps, about 34° — a real pitch. The VALUE
      STACK is the read: light on the treads (they face the sky), mid on the risers, dark under
      every nosing. */
  ctx.fillStyle="rgba(15,12,20,.18)";                                        /* CONTACT SHADOW — without it the flight hovers */
  ctx.beginPath();ctx.ellipse(sx+16,sy+30.4,14,2.2,0,0,7);ctx.fill();
  for(let i=0;i<5;i++){
    const x0=sx+3+i*5,ty=sy+27-i*3.4,wd=i===4?7:5;                           /* the last step widens into the LANDING */
    ctx.fillStyle="#8A8474";ctx.fillRect(x0,ty,wd,sy+30-ty);                 /* RISER + the closed mass under it */
    ctx.fillStyle="#C6BEAA";ctx.fillRect(x0-1.5,ty,wd+1.5,2.2);              /* TREAD, overhanging 1.5px — that lip is the NOSING */
    ctx.fillStyle="rgba(15,12,20,.42)";ctx.fillRect(x0-1.5,ty+2.2,wd+1.5,1.1); /* the nosing's shadow on the riser below */
  }
  ctx.fillStyle="rgba(15,12,20,.14)";ctx.fillRect(sx+2,sy+26,28,4);          /* the flight darkens where it meets the floor */
  ctx.fillStyle="#5E4326";ctx.fillRect(sx+1.5,sy+17,2.5,13);                 /* NEWEL post — the bottom of a flight has a stop */
  ctx.strokeStyle="#6E5334";ctx.lineWidth=1.8;                               /* three balusters, on the nosings they stand on */
  [[4,19.3,27],[15,11.8,20.2],[26,4.4,13.4]].forEach(p=>{
    ctx.beginPath();ctx.moveTo(sx+p[0],sy+p[1]);ctx.lineTo(sx+p[0],sy+p[2]);ctx.stroke();});
  ctx.strokeStyle="#8A6A3A";ctx.lineWidth=2.4;ctx.lineCap="round";           /* HANDRAIL — parallel to the nosings */
  ctx.beginPath();ctx.moveTo(sx+2,sy+20.7);ctx.lineTo(sx+29,sy+2.3);ctx.stroke();
  ctx.lineCap="butt";ctx.lineWidth=1;
};
TILESIDE["C"]=rc=>{const{sx,sy}=rc; /* a cone from the side is the same cone — what the flat
      version was missing is a BASE and a shadow, which is all that ever said "standing on the road"
      instead of "painted on it". */
  ctx.fillStyle="rgba(15,12,20,.20)";
  ctx.beginPath();ctx.ellipse(sx+16,sy+29.4,10,2.4,0,0,7);ctx.fill();     /* CONTACT SHADOW */
  ctx.fillStyle="#C2541F";ctx.fillRect(sx+5,sy+26,22,3.4);                /* the square base, darker than the cone */
  ctx.fillStyle="#E0662B";ctx.beginPath();
  ctx.moveTo(sx+16,sy+5);ctx.lineTo(sx+23.5,sy+26);ctx.lineTo(sx+8.5,sy+26);ctx.closePath();ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.16)";ctx.beginPath();                  /* the lit face — key light upper-left */
  ctx.moveTo(sx+16,sy+5);ctx.lineTo(sx+16,sy+26);ctx.lineTo(sx+8.5,sy+26);ctx.closePath();ctx.fill();
  ctx.fillStyle="#F4F1EA";ctx.fillRect(sx+10.5,sy+16,11,3.4);             /* the retroreflective band */
  ctx.fillStyle="rgba(15,12,20,.18)";ctx.fillRect(sx+10.5,sy+19.4,11,1);
};
TILESIDE["V"]=rc=>{const{sx,sy}=rc; /* a stove from the front: burners over the edge, knobs, the oven window */
      ctx.fillStyle="#3A3F46";ctx.fillRect(sx+3,sy+8,26,22);
      ctx.fillStyle="#23272C";ctx.fillRect(sx+3,sy+6,26,3);[[9,6],[16,6],[23,6]].forEach(p=>{ctx.beginPath();ctx.ellipse(sx+p[0],sy+p[1],3.2,1.4,0,0,7);ctx.fill();});
      ctx.fillStyle="#E0662B";ctx.fillRect(sx+14,sy+6,4,1.2);
      ctx.fillStyle="#AEB6BE";[8,13,19,24].forEach(px=>{ctx.beginPath();ctx.arc(sx+px,sy+12,1.6,0,7);ctx.fill();});
      ctx.fillStyle="#1B1E22";ctx.fillRect(sx+7,sy+16,18,10);ctx.fillStyle="#AEB6BE";ctx.fillRect(sx+7,sy+15,18,1.2);};
/* THE KITCHEN WALL'S PIECES FROM THE FRONT (2026-10-29), each at the height its shape stands at in its square: a pixel
   row is 1/30.5 of a tile, the floor is the bottom row. A tall piece from the floor to 0.95; a lower one to 0.54 over its
   kick; the worktop's slab at 0.54 to 0.57 with its splash to 0.69 behind it; an upper one hung from 0.70 to 1.00. */
TILESIDE["▉"]=rc=>{const{sx,sy}=rc; /* the freezer: plinth, body, three drawer fronts with a bar across each */
      ctx.fillStyle="#2F343A";ctx.fillRect(sx+6.4,sy+30.5,19.2,1.5);
      ctx.fillStyle="#A9B6C3";ctx.fillRect(sx+6.1,sy+3,19.8,27.5);
      ctx.fillStyle="#C6D0DB";[[3.5,8.66],[12.34,8.66],[21.18,8.69]].forEach(([yy,hh])=>ctx.fillRect(sx+6.4,sy+yy,19.2,hh));
      ctx.fillStyle="#5A6068";[4.9,13.7,22.6].forEach(yy=>ctx.fillRect(sx+10.8,sy+yy,10.4,1));};
TILESIDE["⬒"]=rc=>{const{sx,sy}=rc; /* upper cupboards: hung from 0.70 to 1.00, two doors, the bars low */
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx,sy+1.5,TS,9.2);kitDoors(sx,sy,1.7,8.8,6.3);};
TILESIDE["⬓"]=rc=>{const{sx,sy}=rc; /* lower cupboards: a kick set back, the carcass to 0.54, two doors, the bars high */
      ctx.fillStyle="#2A2520";ctx.fillRect(sx+0.6,sy+30.2,TS-1.2,1.8);
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx,sy+15.5,TS,14.7);kitDoors(sx,sy,15.7,14.3,16.3);};
TILESIDE["☷"]=rc=>{const{sx,sy}=rc; /* drawers: a kick, the carcass to 0.54, three fronts, the top one the shallowest */
      ctx.fillStyle="#2A2520";ctx.fillRect(sx+0.6,sy+30.2,TS-1.2,1.8);
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx,sy+15.5,TS,14.7);
      ctx.fillStyle=tc(C.deskTop);[[15.7,3.95],[19.84,4.88],[24.9,5.1]].forEach(([yy,hh])=>ctx.fillRect(sx+0.2,sy+yy,TS-0.4,hh));
      ctx.fillStyle="#D9D4E0";[17.1,21.2,26.3].forEach(yy=>ctx.fillRect(sx+12.35,sy+yy,7.3,0.9));};
TILESIDE["⊤"]=rc=>{const{sx,sy}=rc; /* a wall shelf: hung from 0.70 to 1.00, a dark back, two cheeks, a top, three planks */
      ctx.fillStyle="#2E2A33";ctx.fillRect(sx+0.9,sy+2.3,TS-1.8,8.4);
      ctx.fillStyle=tc(C.deskTop);ctx.fillRect(sx,sy+1.5,0.9,9.2);ctx.fillRect(sx+TS-0.9,sy+1.5,0.9,9.2);ctx.fillRect(sx,sy+1.5,TS,0.8);
      [10,7.3,4.55].forEach(yy=>ctx.fillRect(sx+0.9,sy+yy,TS-1.8,0.7));};
TILESIDE["━"]=rc=>{const{sx,sy}=rc; /* a worktop: its splash, tiles in a bond, and the slab with its pale edge */
      ctx.fillStyle="#D8D3C6";ctx.fillRect(sx,sy+11,TS,3.6);
      ctx.fillStyle="#8F8A80";ctx.fillRect(sx,sy+12.2,TS,0.4);ctx.fillRect(sx,sy+13.4,TS,0.4);
      [8,16,24].forEach(xx=>{ctx.fillRect(sx+xx,sy+11,0.4,1.2);ctx.fillRect(sx+xx,sy+13.4,0.4,1.2);});[4,12,20,28].forEach(xx=>ctx.fillRect(sx+xx,sy+12.2,0.4,1.2));
      ctx.fillStyle="#A39FAE";ctx.fillRect(sx,sy+14.6,TS,0.9);ctx.fillStyle="#CFCBD8";ctx.fillRect(sx,sy+15.2,TS,0.5);};
/* the closet from the front: a kick set back, the carcass from 0.06 to 0.98, two doors, the bars at 0.50 */
TILESIDE["⎕"]=rc=>{const{sx,sy}=rc;
      ctx.fillStyle="#2A2520";ctx.fillRect(sx+0.6,sy+30.2,TS-1.2,1.8);
      ctx.fillStyle=tc(C.desk);ctx.fillRect(sx,sy+2.1,TS,28.1);kitDoors(sx,sy,2.3,27.7,14.7);};
/* a kitchen column from the front: its places' own front drawings, the lowest first (see TILEDRAW["◧"]) */
TILESIDE["◧"]=rc=>{const gs=kitLetters(rc.x,rc.y);
      if(!gs.length&&kitFreeAt(rc.x,rc.y)){kitTapeFlat(rc.sx,rc.sy+TS-6,6);return;}
      if(!gs.length){ctx.fillStyle=tc(C.desk);ctx.fillRect(rc.sx,rc.sy+2,TS,TS-2);return;}
      gs.forEach(g=>{const f=TILESIDE[g]||TILEDRAW[g];if(f)f(rc);});};
/* THE STREET'S FIVE (2026-12-08): a lamp post, a bowl planter, an urn, a bench and a short post, the pieces a path or a
   plaza is dressed with. Letters no world lays today, each drawn as what it is: from above (TILEDRAW) the round of its
   foot and what tops it, and standing (TILESIDE) its outline on the floor line, as tall as its shape (engine/shapes.js,
   grep "THE STREET"). They are props, so a world that does not take the shapes sees these drawings standing in 3D. */
TILEDRAW["⫯"]=rc=>{const{sx,sy}=rc; /* a lamp post from above: its round foot, the lantern's roof over it, the light in it */
      ctx.fillStyle="rgba(15,12,20,.22)";ctx.beginPath();ctx.ellipse(sx+17,sy+18,8,6,0,0,7);ctx.fill();
      ctx.fillStyle=tc("#3A3D43");ctx.beginPath();ctx.arc(sx+16,sy+16,5,0,7);ctx.fill();
      ctx.fillStyle="#F4DC9A";ctx.beginPath();ctx.arc(sx+16,sy+16,3.4,0,7);ctx.fill();
      ctx.fillStyle=tc("#26282C");ctx.beginPath();ctx.moveTo(sx+16,sy+11);ctx.lineTo(sx+21,sy+16);ctx.lineTo(sx+16,sy+21);ctx.lineTo(sx+11,sy+16);ctx.closePath();ctx.fill();
      ctx.fillStyle="#E8C36A";ctx.fillRect(sx+15,sy+15,2,2);};
TILEDRAW["◡"]=rc=>{const{sx,sy}=rc; /* a bowl planter from above: the stone rim, the soil, a mound of leaves and flowers */
      ctx.fillStyle=tc("#D8CAB0");ctx.beginPath();ctx.arc(sx+16,sy+16,13,0,7);ctx.fill();
      ctx.fillStyle="#2F2216";ctx.beginPath();ctx.arc(sx+16,sy+16,11,0,7);ctx.fill();
      ctx.fillStyle=tc("#3E7C4F");ctx.beginPath();ctx.arc(sx+16,sy+16,9,0,7);ctx.fill();
      ctx.fillStyle=tc("#27492F");[[12,13],[20,14],[15,20],[19,19]].forEach(([a,b])=>{ctx.beginPath();ctx.arc(sx+a,sy+b,3.2,0,7);ctx.fill();});
      ctx.fillStyle=tc("#C8323C");[[13,17],[18,12],[21,19],[16,15]].forEach(([a,b])=>ctx.fillRect(sx+a,sy+b,2,2));};
TILEDRAW["⚱"]=rc=>{const{sx,sy}=rc; /* an urn from above: its square plinth, the round body, the dark mouth with a plant in it */
      ctx.fillStyle=tc("#CDBFA6");ctx.fillRect(sx+7,sy+7,18,18);ctx.fillStyle=tc("#B3A58C");ctx.fillRect(sx+7,sy+23,18,2);
      ctx.fillStyle=tc("#B5643C");ctx.beginPath();ctx.arc(sx+16,sy+16,7,0,7);ctx.fill();
      ctx.fillStyle=tc("#8E4A2A");ctx.beginPath();ctx.arc(sx+16,sy+16,4.6,0,7);ctx.fill();
      ctx.fillStyle=tc("#4E7A3A");[[0,-3],[3,1],[-3,1],[0,3]].forEach(([a,b])=>{ctx.beginPath();ctx.ellipse(sx+16+a,sy+16+b,1.4,3,Math.atan2(b,a)+1.57,0,7);ctx.fill();});};
TILEDRAW["⨅"]=rc=>{const{sx,sy}=rc; /* a bench from above: four slats of the seat, the back's along its far side, the iron ends */
      ctx.fillStyle=tc("#8A5A34");[12,16,20,24].forEach(yy=>ctx.fillRect(sx+2,sy+yy,28,3));
      ctx.fillStyle=tc("#6F4527");ctx.fillRect(sx+2,sy+8,28,2.4);
      ctx.fillStyle=tc("#2E3033");ctx.fillRect(sx+3,sy+8,2,19);ctx.fillRect(sx+27,sy+8,2,19);};
TILEDRAW["⊺"]=rc=>{const{sx,sy}=rc; /* a short post from above: its round cap and the light on it */
      ctx.fillStyle="rgba(15,12,20,.2)";ctx.beginPath();ctx.ellipse(sx+17,sy+18,5,3.6,0,0,7);ctx.fill();
      ctx.fillStyle=tc("#34363A");ctx.beginPath();ctx.arc(sx+16,sy+16,3.6,0,7);ctx.fill();
      ctx.fillStyle="rgba(255,255,255,.3)";ctx.fillRect(sx+14.6,sy+14.4,1.6,1.4);};
TILESIDE["⫯"]=rc=>{const{sx,sy}=rc; /* a lamp post standing: its foot, the tall iron shaft with its rings, the lantern and its roof,
      at its shape's own sizes (32 to a tile: the shaft 0.1 across is 3), and its contact shadow, as the cone's (TILESIDE["C"]) */
      ctx.fillStyle="rgba(15,12,20,.20)";ctx.beginPath();ctx.ellipse(sx+16,sy+29.4,7,2,0,0,7);ctx.fill();
      ctx.fillStyle=tc("#26282C");ctx.fillRect(sx+12,sy+26,8,3);ctx.fillRect(sx+13,sy+24,6,2);
      ctx.fillRect(sx+14.5,sy+0,3,24);ctx.fillRect(sx+14,sy+16,4,1.2);ctx.fillRect(sx+13.5,sy+-1,5,1.5);
      ctx.fillStyle="#F4DC9A";ctx.fillRect(sx+13,sy+-6,6,5);ctx.fillStyle=tc("#26282C");ctx.fillRect(sx+13,sy+-6,0.8,5);ctx.fillRect(sx+18.2,sy+-6,0.8,5);
      ctx.beginPath();ctx.moveTo(sx+12,sy+-6);ctx.lineTo(sx+16,sy+-9);ctx.lineTo(sx+20,sy+-6);ctx.closePath();ctx.fill();ctx.fillRect(sx+15.5,sy+-10.5,1,1.6);};
TILESIDE["◡"]=rc=>{const{sx,sy}=rc; /* a bowl planter standing: a foot, a short stem, the wide stone bowl and the green over its rim */
      ctx.fillStyle=tc("#A8977B");ctx.fillRect(sx+12,sy+26,8,3);ctx.fillRect(sx+14,sy+23,4,3);
      ctx.fillStyle=tc("#C9B89B");ctx.beginPath();ctx.moveTo(sx+4,sy+17);ctx.lineTo(sx+28,sy+17);ctx.lineTo(sx+22,sy+23);ctx.lineTo(sx+10,sy+23);ctx.closePath();ctx.fill();
      ctx.fillStyle=tc("#D8CAB0");ctx.fillRect(sx+3.5,sy+16,25,1.6);
      ctx.fillStyle=tc("#3E7C4F");ctx.beginPath();ctx.ellipse(sx+16,sy+15,11,4.5,0,Math.PI,0);ctx.fill();
      ctx.fillStyle=tc("#C8323C");[[10,13],[16,11],[21,13]].forEach(([a,b])=>ctx.fillRect(sx+a,sy+b,2,2));};
TILESIDE["⚱"]=rc=>{const{sx,sy}=rc; /* an urn standing: the stone plinth, the foot, the round body, its neck and lip, the plant in it */
      ctx.fillStyle=tc("#CDBFA6");ctx.fillRect(sx+9,sy+22,14,7);ctx.fillStyle=tc("#DDD1BA");ctx.fillRect(sx+8.5,sy+21,15,1.4);
      ctx.fillStyle=tc("#8E4A2A");ctx.fillRect(sx+13.5,sy+19,5,2);
      ctx.fillStyle=tc("#B5643C");ctx.beginPath();ctx.ellipse(sx+16,sy+14,6.5,6,0,0,7);ctx.fill();
      ctx.fillStyle=tc("#8E4A2A");ctx.fillRect(sx+13,sy+7,6,2.4);ctx.fillRect(sx+12,sy+6,8,1.4);
      ctx.fillStyle=tc("#4E7A3A");[[-3,-6],[0,-8],[3,-6]].forEach(([a,b])=>{ctx.beginPath();ctx.moveTo(sx+16,sy+6);ctx.lineTo(sx+16+a-1,sy+6+b);ctx.lineTo(sx+16+a+1,sy+6+b);ctx.closePath();ctx.fill();});};
TILESIDE["⨅"]=rc=>{const{sx,sy}=rc; /* a bench standing: the iron ends, the seat's edge, the back's slats over it */
      ctx.fillStyle=tc("#2E3033");ctx.fillRect(sx+3,sy+16,2,13);ctx.fillRect(sx+27,sy+16,2,13);
      ctx.fillStyle=tc("#8A5A34");ctx.fillRect(sx+2,sy+23,28,2.2);
      ctx.fillStyle=tc("#6F4527");[17,19.6].forEach(yy=>ctx.fillRect(sx+2,sy+yy,28,1.6));};
TILESIDE["⊺"]=rc=>{const{sx,sy}=rc; /* a short post standing: its foot, the body, a band and the round cap, at its shape's own
      sizes (32 to a tile: about half a tile tall, the body 0.14 across), and its contact shadow, as the cone's (TILESIDE["C"]) */
      ctx.fillStyle="rgba(15,12,20,.20)";ctx.beginPath();ctx.ellipse(sx+16,sy+29.4,6,1.8,0,0,7);ctx.fill();
      ctx.fillStyle=tc("#34363A");ctx.fillRect(sx+13,sy+27,6,2);ctx.fillRect(sx+13.7,sy+17,4.6,10);
      ctx.fillStyle=tc("#4A4D52");ctx.fillRect(sx+13.4,sy+16.6,5.2,1);
      ctx.fillStyle=tc("#34363A");ctx.beginPath();ctx.ellipse(sx+16,sy+16.6,2.3,1.7,0,Math.PI,0);ctx.fill();
      ctx.fillStyle=tc("#4A4D52");ctx.fillRect(sx+15.4,sy+14.2,1.2,1);};
if(typeof TILEART_SIDE!=="undefined")Object.assign(TILESIDE,TILEART_SIDE);
/* ---------- ONE ENTRY PER GLYPH, WITH SLOTS — the view registry ----------
   A pack describes what a glyph looks like. It used to do that in two tables with two holes:
   TILEART said the top, TILEART_SIDE said the profile, the leafy top of a tree was hardcoded in
   engine3d.js with a hardcoded green, and there was nowhere at all to describe the isometric view.
   Four views of one object, in four unrelated shapes, two of which a content pack could not reach.
   The owner asked why a pack could not draw its own tree, with layers for its art, and wondered
   whether he was mixing two things up while trying to reuse what we can. He was not mixing them up — they are one
   thing, and the fix is one list with slots rather than four more globals:

       TILEART["J"] = { top:fn, side:fn, crown:fn, iso:fn }   // fill in what you care about

   A bare function still means `top`, exactly as before, so nothing any pack has written changes.
   docs/TAGS.md L15. */
const TILECROWN={},TILEISO={},TILEMESH={}; /* mesh: a list of primitives for the 3D camera (2026-09-21) */
const TILEVIEWS=["top","side","crown","iso","mesh"];
if(typeof TILEART!=="undefined")Object.entries(TILEART).forEach(([g,v])=>{
  if(typeof v==="function"||!v||typeof v!=="object")return;   /* a bare function is `top`, merged above */
  if(v.top)TILEDRAW[g]=v.top;
  if(v.side)TILESIDE[g]=v.side;
  if(v.crown)TILECROWN[g]=v.crown;
  if(v.iso)TILEISO[g]=v.iso;
  if(v.mesh)TILEMESH[g]=v.mesh;});
if(typeof TILEART_MESH!=="undefined")Object.assign(TILEMESH,TILEART_MESH); /* the flat form, like TILEART_SIDE */
/* the one question every renderer asks: what does this glyph look like from HERE. A view a pack
   never filled in comes back null, and the caller decides what to do about that — which is how a
   game that has no isometric camera pays nothing for isometric art. */
function tileView(g,view){
  const T={top:TILEDRAW,side:TILESIDE,crown:TILECROWN,iso:TILEISO,mesh:TILEMESH}[view];
  return (T&&T[g])||null;}
const sideArt=g=>TILESIDE[g]||TILEDRAW[g];
/* ---------- TILES: glyph-class metadata (IDEAS §10 step ①) ----------
   What a tile IS — one row per glyph — so any camera derives drawing from meaning
   instead of meaning living in one renderer's pixels. `lift` is how tall the tile
   stands in front-profile view (facade px above its grid row); `kind` is meaning
   for future renderers. Content packs override or add rows via TILEMETA. */
const TILES={};
SOLID.forEach(g=>TILES[g]={lift:7,kind:"prop"});
Object.assign(TILES,{
  "#":{lift:13,kind:"wall"},U:{lift:13,kind:"wall"},
  B:{lift:13,kind:"facade",win:[[5,10,8,9],[19,10,8,9]]},
  Q:{lift:13,kind:"facade",win:[[7,11,18,14]],awn:9},   /* was [8,14,16,10] — the rect the art actually paints is (7,11,18,14), and TWO sill props stand in this front (st 2,5 and 9,5). The declared window and the drawn window have to be the same rectangle or the candy, the ledge and the dusk light all land somewhere the glass is not. */
  Z:{lift:13,kind:"facade",win:[[4,12,24,13]],awn:9},   /* likewise: the produce window is drawn at (4,12,24,13) */
  D:{lift:6,kind:"furniture"},K:{lift:6,kind:"furniture"},T:{lift:6,kind:"furniture"},
  A:{lift:6,kind:"furniture"},S:{lift:9,kind:"furniture"},H:{lift:5,kind:"furniture"},
  I:{lift:6,kind:"furniture"},W:{lift:8,kind:"appliance"},V:{lift:8,kind:"appliance"},
  "▉":{lift:8,kind:"appliance"},"⬒":{lift:9,kind:"furniture"},"⬓":{lift:6,kind:"furniture"},   /* the kitchen wall's pieces (2026-10-29): */
  "☷":{lift:6,kind:"furniture"},"⊤":{lift:9,kind:"furniture"},"━":{lift:6,kind:"furniture"},   /* engine/shapes.js, grep "THE KITCHEN WALL" */
  "◧":{lift:9,kind:"furniture"},"⎕":{lift:10,kind:"furniture"},
  "⫯":{lift:13,kind:"prop"},"◡":{lift:6,kind:"prop"},"⚱":{lift:8,kind:"prop"},"⨅":{lift:5,kind:"prop"},"⊺":{lift:4,kind:"prop"},   /* the street's five (2026-12-08): props, seen standing, grep "THE STREET'S FIVE" */   /* a kitchen column (grep "THE KITCHEN LAYOUT") and the closet (grep "THE CLOSET"), 2026-10-30 */
  F:{lift:5,kind:"fence"},G:{lift:5,kind:"fence"},
  C:{lift:6,kind:"marker",stand:true,light:true},X:{lift:6,kind:"site"},   /* light: you kick it, you do not walk around it */
  P:{lift:6,kind:"nature"},J:{lift:0,kind:"tree"},
  "~":{lift:0,kind:"water"},"9":{lift:7,kind:"prop"},
  "^":{lift:0,kind:"bridge"}, /* walkable, flat art in 2D; in 3D a raised plank deck with rails (asked for on 2026-09-07: an upgraded rainbow bridge) */
  /* `stand`: walkable, but an OBJECT — not paint on the floor. The engine had exactly two
     categories, flat ground art or solid geometry, and a staircase is neither: you walk onto
     it and it has to stand up. Without this the front camera and the 3D ground bake paint a
     stair's top-down art flat onto the floor, which is why it read as a gate lying down
     (the owner rejected those stairs outright). Replaces a hardcoded "345" glyph list
     that lived in engine3d.js — engine code naming a pack's glyphs is the portability law
     wearing a different hat. */
  "1":{lift:9,kind:"stair",stand:true},
  /* the flight that runs EAST (#4, 2026-09-06): ⊓ the stair mass — a wall-height body that wears
     the flight in profile, one drawing per tile of its run (`vary`); ≡ a tread you walk on; ▲ the
     head, a portal up; ▼ the way down, a portal; ◺ the rail round the well upstairs, knee-high */
  "⊓":{lift:13,kind:"wall",vary:true},"≡":{lift:0,kind:"stair"},"▲":{lift:0,kind:"stair"},"▼":{lift:0,kind:"stair"},
  "◺":{lift:5,kind:"fence"},
  "3":{lift:8,kind:"gear",stand:true},"4":{lift:8,kind:"gear",stand:true},"5":{lift:8,kind:"gear",stand:true}});
if(typeof TILEMETA!=="undefined")Object.entries(TILEMETA).forEach(([g,m])=>TILES[g]={...(TILES[g]||{}),...m});
/* walkable, but drawn standing. `standsUp` also asks whether there IS a side drawing: a tile
   flagged `stand` with no profile has nothing to stand up, and the front camera leaves it
   exactly as it was rather than standing its floor plan on edge. */
const stands=g=>{const m=TILES[g];return !!(m&&m.stand);};
const standsUp=g=>stands(g)&&!!TILESIDE[g];
/* ---------- IS THIS LETTER ALREADY WEARING A DRAWING? ----------
   A tile of these kinds WITH a side drawing is not built as a plain block: `t3BoxMats`
   (`engine/engine3d.js`, grep "t3BoxMats") bakes the glyph's TOP-DOWN art onto the box's lid and
   wraps its SIDE art round the four faces. A game's counter can wear a machine drawn on its front
   and a cup on its top, a table a cloth with plates on it. Those are drawings, standing up, with
   volume already.

   And the `mesh` view has NO texture channel at all — `t3MeshOf` (`engine/engine3d.js`) bakes every
   part into ONE vertex-coloured geometry, and a part carries a primitive, a place, a size, a colour
   and an alpha. There is nothing in it that can name a drawing. So handing such a letter a default
   mesh does not improve the object: it DELETES the art and puts untextured geometry where it was.
   That is not an upgrade of the same thing, it is a different thing, and only the person who drew
   the art may make that trade — which they do by writing their own `TILEMESH` entry (clause 1).

   `t3Boxy` in engine3d.js calls THIS function, so the renderer and the gate cannot drift apart.
   That drift is the whole bug: a gate that counted triangles called deleting a coffee cup a win. */
const wearsArt=g=>{const m=TILES[g]||{lift:7,kind:"prop"};
  return !!((m.box||m.kind==="furniture"||m.kind==="appliance")&&typeof TILESIDE!=="undefined"&&TILESIDE[g]);};
/* ---------- THE GATE: the engine's own shapes, for a letter the pack said nothing about ----------
   `engine/shapes.js` holds SHAPES (shapes named by what they ARE) and SHAPEBIND (this engine's
   letters). Meridian built thirteen of these as `TILEART_MESH` and every other world on this
   engine kept standing its desks up as boxes with a photograph of a desk on the side. This is the
   one place that changes, and it is a GATE rather than a default because a default would be wrong
   five different ways. Each refusal below was bought with a measurement:

   THE RULE, in one sentence: **an engine default may only fill a hole — it may never replace a
   drawing with anything but that same drawing, and it is never assumed, it is TAKEN.**

   That rule was written on 2026-09-22 after this gate was refuted, and both halves of it were
   bought by a letter that got past the first version:

   · **It is taken, not given** (clause 0). The first version bound a letter whenever the pack had
     said nothing about it, reading silence as consent. But a world that never mentioned a letter
     has not agreed with the engine about it — it has said nothing. Another game on this engine
     lays `H` as a different object altogether, and the engine's `H` is an open PRODUCE CRATE
     (`TILEDRAW["H"]` above). Nothing in any table in
     this engine records what a world MEANS by a letter it has never drawn, so no clause can ever
     catch that — which makes it the third time one letter has meant two objects here, after `I`
     and `b`. The only thing that can catch it is the world saying which letters it agrees with.
   · **It fills a hole, never a drawing** (clause 5). See `wearsArt` above. Seventy-one tiles of
     another game stood as boxes wearing their own art, and the first version of this gate
     replaced all seventy-one with untextured geometry and counted it as seventy-one tiles fixed.
     WHY that was a loss went unwritten until 2026-10-04, and it is the half that mattered: four of
     those five library shapes were not their letter's drawing — no cloth on the table, no machine on
     a chin-high counter, a white stove, books touching the board above. Refusing them kept the box,
     which the owner saw as 2D. The library now carries each letter's own drawing and says so on the
     shape (`.drawing`), and clause 5 lets a world take a letter whose shape says that; the suite
     measures every such sentence against the drawing (test/engine.smoke.js).

   1 · `TILEMESH[g]` — the pack already answered with a shape. Its answer wins, always. This is the
       line that makes Meridian byte-identical: it has its own mesh for every letter here. It is
       also the escape hatch: a pack that WANTS a mesh on a letter clause 5 refuses writes it here,
       as `const TILEART_MESH={K:o=>SHAPES.counter(o)};` — DECLARED by the pack and LATE-BOUND, and
       both halves are load-bearing. `engine/boot.js` is the
       last script tag in both shells and it is what loads `engine/shapes.js`, so a pack file runs
       before `SHAPES` and `TILEMESH` exist: the eager forms `TILEMESH["K"]=SHAPES.counter` and
       `TILEART["K"]={mesh:SHAPES.counter}` throw "TILEMESH is not defined" and "SHAPES is not
       defined" respectively. Both were documented in five places on 2026-09-22 and neither ran —
       a false mechanism in the record, in the round convened to cure a false mechanism in the
       record. And a pack that has never written a mesh has no `TILEART_MESH` to add to, so
       `TILEART_MESH["K"]=…` throws as well: it has to be declared. All three wrong forms and the
       right one were planted against a second world on 2026-09-22 and only the right one printed OK.
   2 · `TILEART[g]` / `TILEART_SIDE[g]` — the pack DREW this letter itself. Standing a shape where
       somebody drew a picture throws their drawing away without telling them.
   3 · `TILEMETA[g]` — the pack said what this letter MEANS, so it means something else here. A
       second world re-declares `I` as a storefront face at wall height;
       the engine's `I` is a waist-high grocery counter. **`I` IS NOT IN `SHAPEBIND`, and that — not
       this clause — is what keeps a counter out of twelve of that world's storefronts.** The earlier
       version of this comment claimed the credit for clause 3 and it was false; a false sentence in
       the record is a bug here, and this is the repair. The clause stays because it is right for
       the general case, and it is honest about its own status: **no letter in either of this
       repository's two games is currently refused by clause 2 or clause 3, so both are untested in
       this tree.** They are reasoning, not measurement, and they are labelled as such.
   4 · solidity — `t3MeshTile` is only ever reached for a SOLID tile or a `stand` tile, so a glyph
       that is neither can never show a shape. It can still be harmed by one: the ground bake's
       contact pad (`engine/engine3d.js`, grep "THE PAD") asks only whether a glyph HAS a mesh, so
       binding one to a walkable letter paints a soft shadow on the pavement with nothing standing
       on it — baked into a texture, where a scene-graph dump reports "identical". The marigold
       bed `b` is exactly this case wherever a world lays it. Since 2026-10-04 a shape that says it
       stands on a walked tile (`.walk`: the planter, the grass) is let through, and the letter is
       marked as standing in that world before the shape is handed over, so the pad has something on it.
   5 · `wearsArt(g)` and the library's shape is not that drawing (`.drawing`). Above.
   Clauses 2 to 5 are one function, `shapeRefusal`, so the suite can ask the gate's own question.

   `SHAPEGIVEN` is the list of letters this gate actually handed a shape to. It exists because the
   only way to ask that question afterwards was `Object.keys(SHAPEBIND).filter(g=>TILEMESH[g])`,
   which runs AFTER this block has mutated `TILEMESH` and so cannot tell a pack's own mesh from an
   engine-supplied one — it answered "does this letter have any mesh at all", and the suite printed
   that as the score. A number nobody can check is not a measurement.

   The `typeof SHAPES==="object"` test, rather than a bare name, is deliberate: a world with no 3D
   camera never downloads the file, and an offline visit where `sw.js` forgot to cache it must fall
   back to the boxes rather than throw. (docs/REGRESSION.md — nothing checks that everything
   SHIPPED is listed in `sw.js`, only the other direction.) */
/* WHY THE LIBRARY WOULD NOT STAND THIS LETTER HERE, EVEN ASKED — null when it would. Clauses 2 to 5 below, as one
   function with a sentence for each, so the gate and the suite ask the same question in the same words: a world
   that names a letter in SHAPETAKE and still stands a box or a picture is told which clause said no
   (test/engine.smoke.js reads it). It answers about THIS world, after its tables have loaded. */
const shapeRefusal=g=>{
  const fn=typeof SHAPES==="object"&&SHAPES&&typeof SHAPEBIND==="object"&&SHAPEBIND&&SHAPEBIND[g]&&SHAPES[SHAPEBIND[g]];
  if(typeof fn!=="function")return "the library has no shape for it";
  /* 2 · …or drew this letter itself */
  if(typeof TILEART!=="undefined"&&TILEART[g])return "this world draws it itself (TILEART), and a shape would throw that drawing away";
  if(typeof TILEART_SIDE!=="undefined"&&TILEART_SIDE[g])return "this world draws it itself (TILEART_SIDE), and a shape would throw that drawing away";
  /* 3 · …or said what it means */
  if(typeof TILEMETA!=="undefined"&&TILEMETA[g])return "this world says what it means by it (TILEMETA), so it may not mean what the library means";
  /* 4 · IT COULD ONLY CAST A SHADOW. And the predicate is `stands`, not `standsUp` — measured, and
     the brief this was built from said `standsUp`. `standsUp` additionally demands a SIDE
     drawing, because it answers a question for the flat front camera (engine.js:924, :2281,
     :2312). The 3D camera's walkable-object branch (`engine/engine3d.js:447`) asks plain
     `stands`, so a letter declared `stand:true` with no side art — Meridian's grass `g` is
     exactly that (`content/meridian/art.js:1829`) — renders its mesh perfectly well and
     `standsUp` would have refused it one. A guard written with the same wrong noun reported six
     of Meridian's grass tiles as faults before the code was read.
     A WALKED-ON LETTER MAY STILL TAKE A SHAPE THAT SAYS IT STANDS ON ONE (`.walk`, 2026-10-04: the planter and
     the grass). The gate then marks the letter as standing in this world before it hands the shape over, so the
     3D camera stands the shape on the tile and the contact pad under it is the shadow of something. Walking is
     untouched — `stand` is read by the cameras and by nothing that decides where anyone may step. */
  if(!SOLID.has(g)&&!stands(g)&&!fn.walk)return "it is walked across in this world and the library's shape is not one you walk through, so it could only paint a shadow with nothing on it (a world that means it to be walked round lists it in SOLIDX)";
  /* 5 · IT IS ALREADY A DRAWING WITH VOLUME. The mesh has no texture channel, so a shape that is not the drawing
     trades art for geometry and every meter in this repository reports it as a gain. It passes only when the
     library's shape says it was built from this letter's own drawing (`.drawing`, engine/shapes.js), a sentence
     test/engine.smoke.js measures against that drawing on every build. */
  if(wearsArt(g)&&fn.drawing!==g)return "it already stands as a drawing and the library's shape is not that drawing";
  return null;};
const SHAPEGIVEN=[];
if(typeof SHAPES==="object"&&SHAPES&&typeof SHAPEBIND==="object"&&SHAPEBIND)
  Object.keys(SHAPEBIND).forEach(g=>{
    /* 0 · THE WORLD HAS TO ASK. `SHAPETAKE` is a plain string of the letters this pack agrees the
       engine may shape for it. No `SHAPETAKE` means no letters: silence is not consent. */
    if(typeof SHAPETAKE!=="string"||SHAPETAKE.indexOf(g)<0)return;
    if(TILEMESH[g])return;                                      /* 1 · the pack answered */
    if(shapeRefusal(g))return;                                  /* 2 to 5, each in its own sentence above */
    if(!SOLID.has(g)&&!stands(g))TILES[g]={...(TILES[g]||{}),stand:true};   /* 4 · a shape on a walked tile stands */
    TILEMESH[g]=SHAPES[SHAPEBIND[g]];SHAPEGIVEN.push(g);});
/* A person who works INSIDE a wall: a clerk at a window, a teller behind a counter. The pack
   marks the station with `win:"B"` — the glyph of the wall she stands in — and every camera
   draws that wall's counter in front of her and its roof over her, so the building keeps its
   line instead of opening a hole where the map letter became a person. Meridian marks no
   station this way, so this answers null for every one of its tiles. */
const winAt=(w,x,y)=>{if(!w||!w.grid[y]||w.grid[y][x]!=="N")return null;
  const n=w.npcs.find(m=>m.x===x&&m.y===y&&m.win),m=n&&TILES[n.win];
  return m&&(m.kind==="wall"||m.kind==="facade")?n.win:null;};
const roofCol=g=>({"#":C.wallTop,U:C.wallTop,B:"#6E5A60",Q:"#7A3527",Z:"#385C36",D:C.deskTop,K:C.counter,
  W:"#8E969E",V:"#23272C"})[g]||shadeHex(BASECOL[g]||(typeof MAPCOL!=="undefined"&&MAPCOL[g])||C.wall,-0.18);
/* ---------- DECOR: instance metadata (IDEAS §10 step ①b) ----------
   One-off place identity as content data: DECOR=[{world,x,y,deco,...}]. What used
   to live only in hand-drawn pixels becomes something every camera can honor.
   The engine ships a small vocabulary; packs add or override art via DECOART. */
const DECODRAW={
  sign:(sx,sy,d)=>{ctx.fillStyle="#3B3F45";ctx.fillRect(sx+14,sy+8,3,20);
    ctx.fillStyle=d.c||"#C0392B";ctx.fillRect(sx+6,sy+4,20,10);
    ctx.strokeStyle="rgba(15,12,20,.4)";ctx.lineWidth=1;ctx.strokeRect(sx+6,sy+4,20,10);
    ctx.fillStyle="#F2E8D8";ctx.font="700 7px monospace";ctx.textAlign="center";
    ctx.fillText(String(d.text||"").slice(0,4),sx+16,sy+11);ctx.textAlign="start";},
  mural:(sx,sy)=>{["#C0392B","#E0A430","#2E5FA8","#7A9A4E"].forEach((cc,i)=>{
    ctx.fillStyle=cc;ctx.fillRect(sx+3+i*7,sy+10,6,14);});},
};
if(typeof DECOART!=="undefined")Object.assign(DECODRAW,DECOART);
const DECOS=(typeof DECOR!=="undefined"?DECOR:[]);
function drawDecor(camX,camY){DECOS.forEach(d=>{if(d.world!==world)return;
  const f=DECODRAW[d.deco];if(!f)return;
  const sx=d.x*TS-camX,sy=d.y*TS-camY;
  if(sx<-TS||sy<-TS||sx>VW||sy>VH)return;f(sx,sy,d);});}
/* temporary ground marks — dug holes and the other thing; they fade on their own.
   IN EVERY CAMERA (#267, the owner's issue: a dog digs and no hole shows). Only
   the top and front cameras painted these, so in 3D — the camera Meridian opens in — and in iso there
   was nothing on the ground at all, and while you played in 3D nothing ever let go of a faded one.
   Now there is one clock and one painter, the way the stick and the bowl share drawDogThing:
   decalsNow says which marks on this world are live and how strong, and drops the faded ones whichever
   camera is running; drawDecal paints one mark on its tile. A hole LIES on the ground in every camera
   (iso lays the painter onto the tile's diamond, 3D lays it on the floor as a plane — engine3d.js,
   t3Decals); the other thing is a little pile drawn in profile, so it STANDS, and iso and 3D draw it
   where they draw feet, the way they draw the ball. DECALFLAT says which is which. What the other thing LOOKS like
   changed in mq-v291: a figure with no face, in every world that does not name the old picture character (THE MESS IS A
   FIGURE, below). */
const DECALS=[],DECALFLAT={hole:true};
function decalsNow(){const nw=wDate();   /* the world's clock (THE GAME'S OWN CLOCK STANDS STILL WITH IT): a mark keeps its time behind the map */
  for(let i=DECALS.length-1;i>=0;i--)if(DECALS[i].until<nw)DECALS.splice(i,1);
  return DECALS.filter(dc=>dc.world===world).map(dc=>({dc,a:Math.min(1,(dc.until-nw)/1500)}));}
function drawDecal(g,sx,sy,dc,a){ /* (sx,sy) is the tile's top-left, in the top camera's 32-px terms */
  g.globalAlpha=a;
  if(dc.kind==="hole"){g.fillStyle="#5A4630";g.beginPath();g.ellipse(sx+16,sy+18,8,5,0,0,7);g.fill();
    g.fillStyle="#3E2F1E";g.beginPath();g.ellipse(sx+16,sy+18,5,3,0,0,7);g.fill();
    g.fillStyle="#6E5638";[[6,10],[25,12],[10,25],[23,24]].forEach(p=>g.fillRect(sx+p[0],sy+p[1],2.5,2));}
  /* an ink of its own: a colour glyph ignores the fill's colour and NOT its alpha, and this used to write with
     whatever fill the painter before it left, so a translucent one drew the mess faint by the clock of something
     else (measured 2026-09-30, one glyph on a bare card: alpha 22809 under "#000", 4553 under the 0.2 evening
     wash). The brown is what shows where a device has no colour glyph. */
  else if(dc.kind==="poop"){const lk=messLook();
    if(lk)lk.draw(g,sx,sy,dc);   /* every world but one that names the old picture: one of the figure's looks, drawn, and no picture character (THE MESS IS A FIGURE, below) */
    else{g.fillStyle="#5A4630";g.font="11px serif";g.textAlign="center";g.fillText("💩",sx+16,sy+22);g.textAlign="start";}}
  g.globalAlpha=1;}
/* ---------- THE MESS IS A FIGURE WITH NO FACE (mq-v291) ----------
   (mq-v291; the owner's confirmed goal of 2026-11-21 on the mess a dog leaves.) Until now the mess was one picture character,
   one with a face, written on the ground in every camera. Now it is a harmless little figure with no face, and it is the
   engine's own for every world (mq-v291; the owner's confirmed goal of 2026-11-21 on where the figure is shown). No world
   shows a face. Nothing else about it changes: the same
   whim leaves it on the same roll, on the tile he stands on, and it goes by itself after the same time on the same clock
   (the mark's own `until`, read by decalsNow). No puddle: that is a later update.
   WHO HAS IT: every world. The engine's default is the first of the figure's looks (MESSLOOKS, below). The old picture
   character stays for one case only: a world drawn only as cards, from before bodies, that says so in its own list,
   `const MESSLOOK=["character"];`. It then keeps it exactly as it was, in every camera, the same pixels and the same
   rolls. No world in this repository says it. A world may also name one of the looks there (`const MESSLOOK=["layers"];`);
   a world that names none gets the first. A way to switch back if the old look is ever replaced by mistake is a later
   feature, not this one.
   WHERE IT IS DRAWN: the flat cameras (top, front and iso) call drawDecal as they always did, and it hands the mess to the
   look's own flat painter: the figure from the side, drawn with shapes and never written. The 3D camera stands that look's
   shape there, named in the library (engine/shapes.js), built through the shape builder and moved to the mark
   (engine/engine3d.js, t3Mess); where the shape cannot be built its card stands in, painted by the same flat painter, so
   there is still no face.
   THE TWO ARE ONE THING SEEN TWICE: for the first look, 0.34 of a tile across and 0.23 tall there, 10.8 by 7.4 of a tile's
   32 pixels here, the same three lobes in the same browns; test/engine.smoke.js (grep `messFig`) measures one against the other.
   HOW LONG IT LIES is not this block's: the whim gives every mess the 45 seconds it always had (dogWhim, untouched), and
   no world may change that or the figure's size. */
/* which way one mess is turned, from the tile it lies on and nothing else (never a random number: a painter asks this
   every frame): the flat cameras mirror it, the 3D camera turns it, so two left near each other are not one stamp */
function messTurn(dc){return ((((dc.x|0)*73856093)^((dc.y|0)*19349663))>>>0)%8;}
/* THE FIRST LOOK, three soft layers: (sx,sy) is the tile's top-left, as drawDecal has it; the figure stands on the line the ball's shadow lies on */
function drawMessLayers(g,sx,sy,dc){
  const f=messTurn(dc)&1?-1:1,cx=sx+16,gy=sy+24;
  /* one lobe, from the side: its own brown at the foot, and a lighter one over its upper part, toward the light */
  const lobe=(x,y,rx,ry,foot,top)=>{g.fillStyle=foot;g.beginPath();g.ellipse(cx+f*x,gy-y,rx,ry,0,0,7);g.fill();
    g.fillStyle=top;g.beginPath();g.ellipse(cx+f*x-rx*0.14,gy-(y+ry*0.3),rx*0.74,ry*0.58,0,0,7);g.fill();};
  g.fillStyle="rgba(0,0,0,.15)";g.beginPath();g.ellipse(cx,gy,6.4,1.5,0,0,7);g.fill();   /* the shade it stands on, as the bowl's */
  lobe(0,2.3,5.4,2.3,"#5A4630","#7B6142");       /* the foot, wide and low */
  lobe(0.5,4.0,3.7,1.85,"#6B5338","#86694A");    /* the middle */
  lobe(-0.3,6.1,2.1,1.3,"#7B6142","#8E7150");}   /* the top, round, no point */
/* THE FIGURE'S LOOKS, in order (mq-v291; the owner's confirmed goal of 2026-11-21 on the figure's looks). The figure
   has a list of looks, and the first is every world's unless it names another. Each look is one thing seen twice: `draw` is its flat painter (drawDecal hands it
   the mess, in the 32-px terms of a tile), and `shape` names its 3D shape in the library (SHAPES, engine/shapes.js). A
   look's name is a word of ours, never a word a player sees. */
const MESSLOOKS=[
  {name:"layers",shape:"dogMess",draw:drawMessLayers},   /* three soft layers, each smaller than the one under it */
  /* THE NEXT LOOK, PLANNED AND NOT BUILT: small round balls linked together. It comes in here, as the second entry: a name of
     its own, its shape in engine/shapes.js beside dogMess, and its flat painter beside drawMessLayers, drawn from the same
     numbers so the check can hold one against the other. Nothing else in the engine changes for it: the switch below, the
     3D camera's pool (it is kept per look) and the check (grep `messFig`, which already asks a second look) read this list. */
];
/* the look a world takes, or null for the old picture character. Read from the world's own list each time it is asked and
   cleaned where it is read: anything but a list says nothing, and a name that is not a look's is passed over */
function messLook(){
  const named=typeof MESSLOOK!=="undefined"&&Array.isArray(MESSLOOK)?MESSLOOK:[];
  const ok=l=>!!l&&typeof l.name==="string"&&typeof l.shape==="string"&&typeof l.draw==="function";
  if(named.includes("character"))return null;
  for(const n of named){const l=MESSLOOKS.find(l=>ok(l)&&l.name===n);if(l)return l;}
  return MESSLOOKS.find(ok)||null;}
function drawDecals(camX,camY){ /* the top and front cameras: on the ground, under everybody */
  decalsNow().forEach(({dc,a})=>{
    const sx=dc.x*TS-camX,sy=dc.y*TS-camY;
    if(sx<-TS||sy<-TS||sx>VW||sy>VH)return;
    drawDecal(ctx,sx,sy,dc,a);});}
/* ---------- front-profile 2.5D (IDEAS §10 step ②) ----------
   The owner's steer: a profile seen from the front. Square grid,
   straight-on camera. Solids keep every painted pixel of their facades and grow a
   roof strip upward; rows render back-to-front so the street gets true depth without
   losing a door, an awning, or a fence. */
/* THE BUILDINGS FROM OUTLINES IN THE FLAT CAMERAS (grep "BUILDINGS FROM OUTLINES" for the seam). From above a building is
   its roof: the shape filled in its cap colour and edged in its wall colour, darker. In the front camera each stamped tile is a
   block of wall, and the top of each column wears the cap as a strip rising above its row, as tall as the building is (to three
   tiles); a slanted wall reads as steps there. The map paints the tile in the roof colour. A world with no outline draws none.
   A ROOF (mq-v329) changes one thing here: the top of a building with a sloped roof is shown in its roof's colour where it gives
   one (olCap); a flat roof's top is its cap, as before. No roof is drawn here: its shape is the 3D camera's. */
function olTop(camX,camY){const L=OUTL[world];if(!L)return;
  ctx.save();ctx.lineJoin="round";
  L.forEach(o=>{ctx.beginPath();o.pts.forEach((p,j)=>{const sx=p[0]*TS-camX,sy=p[1]*TS-camY;if(j)ctx.lineTo(sx,sy);else ctx.moveTo(sx,sy);});ctx.closePath();
    ctx.fillStyle=tc(olCap(o));ctx.fill();ctx.strokeStyle=tc(shadeHex(o.wall,-0.3));ctx.lineWidth=3;ctx.stroke();});
  ctx.restore();}
function olFront(w,o,x,y,sx,sy){const L=Math.round(13*Math.min(o.h,3));
  ctx.fillStyle=tc(o.wall);ctx.fillRect(sx,sy,TS,TS);
  if(y===0||olAt(world,x,y-1)!==o){ctx.fillStyle=tc(olCap(o));ctx.fillRect(sx,sy-L,TS,L);
    ctx.fillStyle="rgba(255,255,255,.16)";ctx.fillRect(sx,sy-L,TS,1.5);
    ctx.fillStyle="rgba(15,12,20,.22)";ctx.fillRect(sx,sy-1.2,TS,1.2);}
  ctx.fillStyle="rgba(15,12,20,.18)";
  if(x===0||olAt(world,x-1,y)!==o)ctx.fillRect(sx,sy,1.5,TS);
  if(x===w.W-1||olAt(world,x+1,y)!==o)ctx.fillRect(sx+TS-1.5,sy,1.5,TS);}
function olPlan(ww,x,y){const id=Object.keys(OUTL).find(k=>WORLDS[k]===ww),o=id&&olAt(id,x,y);return o?olCap(o):null;}
function drawFront(){
  const w=CW();
  const[qx,qy]=focusXY(),camX=Math.max(0,Math.min(w.W*TS-VW,qx*TS+TS/2-VW/2));   /* what you steer: the hero, or the drone (#271) */
  const camY=Math.max(0,Math.min(Math.max(0,w.H*TS-VH),qy*TS+TS/2-VH/2));
  camXg=camX;camYg=camY;
  ctx.fillStyle=tc("#241F2E");ctx.fillRect(0,0,VW,VH);
  const x0=Math.floor(camX/TS),y0=Math.floor(camY/TS),trees=[];
  const queueCanopy=(cx2,cy2)=>trees.push([cx2,cy2]);
  const yEnd=Math.min(w.H-1,y0+9),xEnd=Math.min(w.W-1,x0+11);
  /* ground pass: floors, walkable art, and the shadow every facade casts */
  for(let y=y0;y<=yEnd;y++)for(let x=x0;x<=xEnd;x++){
    const ch=w.rows[y][x],sx=x*TS-camX,sy=y*TS-camY;
    {const fp=FLOORC[world];ctx.fillStyle=tc(fp?((x+y)%2?fp[0]:fp[1]):((x+y)%2?C.floor:C.floorAlt));}
    ctx.fillRect(sx,sy,TS,TS);
    const hsh=(x*374761393+y*668265263+world.charCodeAt(0)*69069)>>>0;
    if((hsh&7)<2){ctx.globalAlpha=0.05;ctx.fillStyle="#000";ctx.fillRect(sx,sy,TS,TS);ctx.globalAlpha=1;}
    if(hsh%11===3){ctx.globalAlpha=0.08;ctx.fillStyle="#FFF";ctx.fillRect(sx+(hsh>>3)%26+2,sy+(hsh>>5)%26+2,2,2);ctx.globalAlpha=1;}
    if(!SOLID.has(w.grid[y][x])&&!standsUp(ch)){const tf=TILEDRAW[ch],dp=liftPx(w,x,y);
      /* A WELL IN PROFILE. This camera looks along the row, and Nolasco's flight runs ACROSS one —
         so every tread is at the same screen row and differs only in height, which is exactly a
         staircase seen from the side. Sink each tread by its own drop and paint the shaft above it
         and the whole flight steps down the screen. Before this the front camera drew the hole as
         floor: five pale tiles, a chevron, and the hero standing on top of it at full height. */
      if(dp>0){ctx.fillStyle=tc("#241E2A");ctx.fillRect(sx,sy-2,TS,dp+4);                     /* the shaft you look into */
        ctx.fillStyle="rgba(15,12,20,.35)";ctx.fillRect(sx,sy-2,TS,2);                        /* its lip, where the floor ends */
        ctx.save();ctx.translate(0,dp);if(tf)tf({sx,sy,x,y,canopy:queueCanopy});ctx.restore();
        ctx.fillStyle="rgba(255,255,255,.14)";ctx.fillRect(sx,sy+dp,TS,1);}                   /* the nosing catching the light from above */
      else if(dp<0){const h=-dp;                                                              /* a tread that CLIMBS, or the bridge's arched deck: it stands proud and you see what is under it */
        ctx.save();ctx.translate(0,dp);if(tf)tf({sx,sy,x,y,canopy:queueCanopy});ctx.restore();
        ctx.fillStyle=tc("#3A3142");ctx.fillRect(sx,sy+TS-h,TS,h);                            /* the riser, or the deck's own shadowed under-edge */
        ctx.fillStyle="rgba(255,255,255,.16)";ctx.fillRect(sx,sy+TS-h,TS,1);
        ctx.fillStyle="rgba(15,12,20,.30)";ctx.fillRect(sx,sy+TS-1,TS,1);}
      else if(tf)tf({sx,sy,x,y,canopy:queueCanopy});}
    if(!SOLID.has(w.grid[y][x])||(TILES[w.grid[y][x]]||{}).kind==="water")petalSpill(w,x,y,sx,sy);
    if(y>0&&SOLID.has(w.grid[y-1][x])&&!SOLID.has(w.grid[y][x])){
      ctx.fillStyle="rgba(15,12,20,.16)";ctx.fillRect(sx,sy,TS,8);}
  }
  /* depth pass: facades, decor and actors interleaved by row, back to front. Declared before the
     fiesta is drawn because a prop on a solid tile is queued into it (fiestaDraw2D's `defer`) */
  const R=[];
  petalTrail(world,(x,y)=>[x*TS-camX,y*TS-camY]);
  /* THE TROLLEY IN ITS ROW'S TURN (#276), the rule drawIso has kept since the owner saw a person who
     seemed to lie on the trolley (2026-09-21): a car is a thing on its row, so it takes the depth queue just ahead of a person standing on
     that row (people are y+0.55) — whoever is nearer the camera than the rails paints over it, whoever is farther paints
     under it. Until mq-v217 this camera painted it right here, before the queue and so under every row, while a note in
     test/engine.smoke.js said it had been moved. At rest nobody in this camera reaches the car's row, so nothing showed;
     half a step off the platform into a stopped car put the hero's legs on its roof. Every car of a train is on the same
     row, so one slot holds the whole train. */
  {const L=troLine(world);if(L)R.push({d:L.row+0.5,f:()=>troDraw2D(world,(x,y)=>[x*TS-camX,y*TS-camY],true)});}
  fiestaDraw2D(world,(x,y)=>[x*TS-camX,y*TS-camY],true,fn=>R.push({d:fn.y+0.05,f:fn})); /* after its row's facade, before actors — the same slot decor uses */
  fiestaTaped2D("front",world,(x,y)=>[x*TS-camX,y*TS-camY],(d,f)=>R.push({d,f})); /* taped to a wall: on its face, after it */
  drawDecals(camX,camY);
  DECOS.forEach(d=>{if(d.world!==world)return;const f=DECODRAW[d.deco];if(!f)return;
    const sx=d.x*TS-camX,sy=d.y*TS-camY;
    if(sx<-TS||sy<-TS||sx>VW||sy>VH)return;
    R.push({d:d.y+0.05,f:()=>f(sx,sy,d)});}); /* after its row's facade, before actors */
  for(let y=Math.max(0,y0-1);y<=yEnd;y++)for(let x=x0;x<=xEnd;x++){
    const gch0=w.grid[y][x],wg=winAt(w,x,y);if(!SOLID.has(gch0)&&!standsUp(gch0)&&!wg)continue;
    const gch=wg||gch0,ch=wg||w.rows[y][x],sx=x*TS-camX,sy=y*TS-camY;
    if(gch0===OUTLINEG){const o=olAt(world,x,y);if(o){R.push({d:y,f:()=>olFront(w,o,x,y,sx,sy)});continue;}}   /* a building from an outline (grep "BUILDINGS FROM OUTLINES") */
    if(wg)R.push({d:y+0.7,f:()=>{ /* the counter: after the person at y+0.55, so her legs are behind it */
      ctx.fillStyle=tc(shadeHex(roofCol(wg),-0.25));ctx.fillRect(sx,sy+TS-9,TS,9);
      ctx.fillStyle="rgba(255,255,255,.18)";ctx.fillRect(sx,sy+TS-9,TS,1.5);
      ctx.fillStyle="rgba(15,12,20,.25)";ctx.fillRect(sx,sy+TS-1.5,TS,1.5);}});
    R.push({d:y,f:()=>{
      const m=TILES[gch]||TILES[ch]||{lift:7,kind:"prop"},L=m.lift|0,kd=m.kind;
      if(kd==="wall"||kd==="facade"||kd==="fence"){
        /* structure: a roof strip only where the run starts, so interior rows of a
           building connect cleanly instead of banding (a playtester found the walls heavy) */
        if(L>0&&(y===0||!SOLID.has(w.grid[y-1][x]))){
          ctx.fillStyle=tc(roofCol(gch));ctx.fillRect(sx,sy-L,TS,L);
          ctx.fillStyle="rgba(255,255,255,.14)";ctx.fillRect(sx,sy-L,TS,1.5);
          ctx.fillStyle="rgba(15,12,20,.22)";ctx.fillRect(sx,sy-1.2,TS,1.2);}
      }else if(kd!=="water"){ /* an object stands ON the floor: contact shadow, never
                a slab (a playtester: tables and potted plants seemed to float). Water is flat. */
        ctx.fillStyle="rgba(15,12,20,.16)";
        ctx.beginPath();ctx.ellipse(sx+16,sy+27.5,11,3.2,0,0,7);ctx.fill();
      }
      const face=kd==="wall"||kd==="facade";
      const tf=face?(TILEDRAW[ch]||TILEDRAW[gch]):(sideArt(ch)||sideArt(gch)); /* a wall wears its face; a prop is seen standing */
      if(tf)tf({sx,sy,x,y,canopy:queueCanopy});
      if(m.awn)ctx.fillStyle="rgba(15,12,20,.18)",ctx.fillRect(sx,sy+m.awn,TS,3); /* the awning shades its facade */
      if(kd==="fence"){ /* posts where a run ends — a fence has ends, not edges */
        const post=pxx=>{ctx.fillStyle=tc("#6E5334");ctx.fillRect(pxx,sy-2,4.5,TS+2);
          ctx.fillStyle="rgba(255,255,255,.15)";ctx.fillRect(pxx,sy-2,4.5,1.5);};
        if(x===0||w.grid[y][x-1]!==gch)post(sx+0.5);
        if(x===w.W-1||w.grid[y][x+1]!==gch)post(sx+TS-5);
      }
    }});
  }
  const act=(gx,gy,fn)=>{const sx=gx*TS-camX,sy=gy*TS-camY+liftPx(w,Math.round(gx),Math.round(gy));
    /* +liftPx: you stand ON the tread, not over it — down a well, up a flight, or on the bridge's
       deck. Everyone goes through `act`, so the hero, the townsfolk and the animals all take the
       same height by the same number of pixels and cannot drift apart. */
    if(sx<-TS||sy<-TS-16||sx>VW||sy>VH)return;R.push({d:gy+0.55,f:()=>fn(sx,sy)});};
  w.npcs.forEach(n=>act(n.fx===undefined?n.x:n.fx,n.fy===undefined?n.y:n.fy,(sx,sy)=>{
    drawPerson(ctx,sx,sy,npcWhimsy(n),{dir:"down",idle:Math.sin(Date.now()/500+n.x)*0.8,who:n.npc||n.key});
    if(hasSay(n))drawSayMark(ctx,sx,sy);
    drawEmote(n,sx,sy);}));
  PEERS.forEach(p=>{if(p.w!==world)return;
    act(p.x,p.y,(sx,sy)=>{drawPerson(ctx,sx,sy,peerLook(p),{dir:p.dir||"down",who:p.id||p.name||"peer"});
      ctx.font="600 8px monospace";ctx.textAlign="center";
      ctx.fillStyle="rgba(15,12,20,.75)";ctx.fillText(String(p.name||"").slice(0,12),sx+16.7,sy-1.3);
      ctx.fillStyle="#EDE9F5";ctx.fillText(String(p.name||"").slice(0,12),sx+16,sy-2);
      ctx.textAlign="start";});});
  if(world===AW("dog"))act(DOG.fx,DOG.fy,(sx,sy)=>drawDog(ctx,sx,sy));
  if(world===AW("cat"))act(CAT.fx,CAT.fy,(sx,sy)=>drawCat(ctx,sx,sy));
  if(world===AW("pig"))act(PIG.fx,PIG.fy,(sx,sy)=>drawPigeon(ctx,PIG,sx,sy));
  if(world===AW("loro"))act(LORO.x,LORO.y,(sx,sy)=>drawLoro(ctx,LORO,sx,sy));
  CRIT.forEach(cr=>{if(cr.world!==world)return;
    act(cr.fx,cr.fy,(sx,sy)=>{
      if(cr.kind==="butterfly")drawButterfly(ctx,cr,sx,sy);
      else if(cr.kind==="colibri")drawColibri(ctx,cr,sx,sy);
      else if(cr.kind==="pigeon")drawPigeon(ctx,cr,sx,sy);
      else if(cr.kind==="loro")drawLoro(ctx,cr,sx,sy);
      else if(cr.kind==="gato")drawGato(ctx,cr,sx,sy);
      else if(cr.kind==="beagle")drawBeagle(ctx,cr,sx,sy);
    else if(cr.kind==="lab")drawLab(ctx,cr,sx,sy);
    else if(cr.kind==="chi")drawChi(ctx,cr,sx,sy);
    else if(cr.kind==="aussie")drawAussie(ctx,cr,sx,sy);});});
  if(BALL&&BALL.world===world)act(BALL.fx,BALL.fy,(sx,sy)=>drawBall(ctx,sx,sy,BALL.phase,BALL.t));
  DOGTHINGS.forEach(o=>{if(o.world===world)act(o.fx,o.fy,(sx,sy)=>drawDogThing(ctx,sx,sy,o));});
  act(fx,fy,(sx,sy)=>drawPerson(ctx,sx,sy,look,{dir,bob:moving?Math.sin(bob)*2:0,moving,hero:true}));
  doorMarks().forEach(d=>act(d.x,d.y,(sx,sy)=>drawDoorMark(ctx,sx,sy,14,d.mark)));
  readMarks().forEach(d=>act(d.x,d.y,(sx,sy)=>drawReadMark(ctx,sx,sy,14)));
  R.sort((a,b)=>a.d-b.d).forEach(r=>r.f());
  CRIT.forEach(cr=>{if(cr.leashT>wNow()&&cr.world===world)drawLeash(cr,camX,camY);});
  trees.forEach(([sx,sy])=>{ /* canopy pass, shared shape with top-down */
    const sw=Math.sin(Date.now()/900+sx)*1.2,cxT=sx+16+sw,cyT=sy+6;
    ctx.fillStyle=tc("#4E8A58");
    ctx.beginPath();ctx.arc(cxT-9,cyT+3,8.5,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(cxT+9,cyT+3,8.5,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(cxT,cyT-3,10,0,7);ctx.fill();
    ctx.fillStyle=tc("#639C6C");
    ctx.beginPath();ctx.arc(cxT-4,cyT-1,6.5,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(cxT+6,cyT+1,5.5,0,7);ctx.fill();
    ctx.fillStyle=art("bloom","#B08FE0");
    [[-8,-4],[3,-8],[9,-1],[-2,2],[-12,4],[12,5]].forEach(p=>{
      ctx.beginPath();ctx.arc(cxT+p[0],cyT+p[1],1.7,0,7);ctx.fill();});
    canopyDress(ctx,cxT,cyT);
  });
  drawAmbient(w,camX,camY);
  drawDaylight(w,camX,camY);
  drawWindows(w,camX,camY);
  droneFlat("front",camX,camY);   /* last: it is in the air (#271) */
}
function draw(){
  if(camMode==="3d"){ /* camera #4 — falls back to front-profile if 3D can't run here */
    if(typeof draw3d==="function"&&window.THREE&&draw3d())return;
    drawFront();return;}
  if(camMode==="iso"){drawIso();return;}
  if(camMode==="front"){drawFront();return;}
  const w=CW();
  const[qx,qy]=focusXY(),camX=Math.max(0,Math.min(w.W*TS-VW,qx*TS+TS/2-VW/2));   /* what you steer: the hero, or the drone (#271) */
  const camY=Math.max(0,Math.min(Math.max(0,w.H*TS-VH),qy*TS+TS/2-VH/2));
  camXg=camX;camYg=camY;
  ctx.fillStyle=tc("#241F2E");ctx.fillRect(0,0,VW,VH);
  const x0=Math.floor(camX/TS),y0=Math.floor(camY/TS),trees=[];
  const queueCanopy=(cx2,cy2)=>trees.push([cx2,cy2]);
  for(let y=y0;y<=Math.min(w.H-1,y0+9);y++)for(let x=x0;x<=Math.min(w.W-1,x0+11);x++){
    const ch=w.rows[y][x],sx=x*TS-camX,sy=y*TS-camY;
    {const fp=FLOORC[world];ctx.fillStyle=tc(fp?((x+y)%2?fp[0]:fp[1]):((x+y)%2?C.floor:C.floorAlt));}
    ctx.fillRect(sx,sy,TS,TS);
    /* wave-1 ground detail: per-tile hash variation (stable speckle) */
    const hsh=(x*374761393+y*668265263+world.charCodeAt(0)*69069)>>>0;
    if((hsh&7)<2){ctx.globalAlpha=0.05;ctx.fillStyle="#000";ctx.fillRect(sx,sy,TS,TS);ctx.globalAlpha=1;}
    if(hsh%11===3){ctx.globalAlpha=0.08;ctx.fillStyle="#FFF";ctx.fillRect(sx+(hsh>>3)%26+2,sy+(hsh>>5)%26+2,2,2);ctx.globalAlpha=1;}
    const tf=TILEDRAW[ch];if(tf)tf({sx,sy,x,y,canopy:queueCanopy});
    if(!SOLID.has(w.grid[y][x])||(TILES[w.grid[y][x]]||{}).kind==="water")petalSpill(w,x,y,sx,sy);
    /* walls cast down: a soft shadow on the walkable tile below any solid one */
    if(y>0&&SOLID.has(w.grid[y-1][x])&&!SOLID.has(w.grid[y][x])){
      ctx.fillStyle="rgba(15,12,20,.13)";ctx.fillRect(sx,sy,TS,6);}
  }
  olTop(camX,camY);   /* the roofs of the buildings from outlines, each its own shape, over the floor they stand on */
  petalTrail(world,(x,y)=>[x*TS-camX,y*TS-camY]);troDraw2D(world,(x,y)=>[x*TS-camX,y*TS-camY],false);fiestaDraw2D(world,(x,y)=>[x*TS-camX,y*TS-camY],false);
  drawDecals(camX,camY);drawDecor(camX,camY);
  fiestaTaped2D("top",world,(x,y)=>[x*TS-camX,y*TS-camY],(d,f)=>f()); /* after the decor: paper taped to a wall is over its paint */
  trees.forEach(([sx,sy])=>{ /* canopy pass: overhangs neighboring tiles, sways gently */
    const sw=Math.sin(Date.now()/900+sx)*1.2,cxT=sx+16+sw,cyT=sy+6;
    ctx.fillStyle=tc("#4E8A58");
    ctx.beginPath();ctx.arc(cxT-9,cyT+3,8.5,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(cxT+9,cyT+3,8.5,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(cxT,cyT-3,10,0,7);ctx.fill();
    ctx.fillStyle=tc("#639C6C");
    ctx.beginPath();ctx.arc(cxT-4,cyT-1,6.5,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(cxT+6,cyT+1,5.5,0,7);ctx.fill();
    ctx.fillStyle=art("bloom","#B08FE0"); /* jacaranda blooms */
    [[-8,-4],[3,-8],[9,-1],[-2,2],[-12,4],[12,5]].forEach(p=>{
      ctx.beginPath();ctx.arc(cxT+p[0],cyT+p[1],1.7,0,7);ctx.fill();});
    canopyDress(ctx,cxT,cyT);
  });
  w.npcs.forEach(n=>{
    const sx=(n.fx===undefined?n.x:n.fx)*TS-camX,sy=(n.fy===undefined?n.y:n.fy)*TS-camY;
    if(sx<-TS||sy<-TS||sx>VW||sy>VH)return;
    drawPerson(ctx,sx,sy,npcWhimsy(n),{dir:"down",idle:Math.sin(Date.now()/500+n.x)*0.8,who:n.npc||n.key});
    if(hasSay(n))drawSayMark(ctx,sx,sy);
    drawEmote(n,sx,sy);
  });
  PEERS.forEach(p=>{
    if(p.w!==world)return;
    const sx=p.x*TS-camX,sy=p.y*TS-camY;
    if(sx<-TS||sy<-TS||sx>VW||sy>VH)return;
    drawPerson(ctx,sx,sy,peerLook(p),{dir:p.dir||"down",who:p.id||p.name||"peer"});
    ctx.font="600 8px monospace";ctx.textAlign="center";
    ctx.fillStyle="rgba(15,12,20,.75)";ctx.fillText(String(p.name||"").slice(0,12),sx+16.7,sy-1.3);
    ctx.fillStyle="#EDE9F5";ctx.fillText(String(p.name||"").slice(0,12),sx+16,sy-2);
    ctx.textAlign="start";
  });
  if(world===AW("dog"))drawDog(ctx,DOG.fx*TS-camX,DOG.fy*TS-camY);
  if(world===AW("cat"))drawCat(ctx,CAT.fx*TS-camX,CAT.fy*TS-camY);
  if(world===AW("pig"))drawPigeon(ctx,PIG,PIG.fx*TS-camX,PIG.fy*TS-camY);
  if(world===AW("loro"))drawLoro(ctx,LORO,LORO.x*TS-camX,LORO.y*TS-camY);
  CRIT.forEach(cr=>{
    if(cr.world!==world)return;
    const sx=cr.fx*TS-camX,sy=cr.fy*TS-camY;
    if(sx<-TS||sy<-TS||sx>VW||sy>VH)return;
    if(cr.kind==="butterfly")drawButterfly(ctx,cr,sx,sy);
    else if(cr.kind==="colibri")drawColibri(ctx,cr,sx,sy);
    else if(cr.kind==="pigeon")drawPigeon(ctx,cr,sx,sy);
    else if(cr.kind==="loro")drawLoro(ctx,cr,sx,sy);
    else if(cr.kind==="gato")drawGato(ctx,cr,sx,sy);
    else if(cr.kind==="beagle")drawBeagle(ctx,cr,sx,sy);
    else if(cr.kind==="lab")drawLab(ctx,cr,sx,sy);
    else if(cr.kind==="chi")drawChi(ctx,cr,sx,sy);
    else if(cr.kind==="aussie")drawAussie(ctx,cr,sx,sy);
  });
  if(BALL&&BALL.world===world)drawBall(ctx,BALL.fx*TS-camX,BALL.fy*TS-camY,BALL.phase,BALL.t);
  DOGTHINGS.forEach(o=>{if(o.world===world)drawDogThing(ctx,o.fx*TS-camX,o.fy*TS-camY,o);});
  drawPerson(ctx,fx*TS-camX,fy*TS-camY,look,{dir,bob:moving?Math.sin(bob)*2:0,moving,hero:true});
  doorMarks().forEach(d=>drawDoorMark(ctx,d.x*TS-camX,d.y*TS-camY,0,d.mark)); /* the top camera draws its own people — the marker too */
  readMarks().forEach(d=>drawReadMark(ctx,d.x*TS-camX,d.y*TS-camY,0));
  CRIT.forEach(cr=>{if(cr.leashT>wNow()&&cr.world===world)drawLeash(cr,camX,camY);});
  drawAmbient(w,camX,camY);
  drawDaylight(w,camX,camY);
  drawWindows(w,camX,camY);
  droneFlat("top",camX,camY);   /* last: it is in the air (#271) */
}
/* wave-2 lighting: the world knows what time it is. Sunset theme keeps golden hour
   always; otherwise the device clock sets the mood — cool night wash with warm light
   spilling from doors and storefronts, a soft amber edge at dusk/dawn. Alpha stays
   ≤0.22 so themes remain comfortable and the ❗ markers stay readable. */
function drawDaylight(w,camX,camY){
  const dnow=new Date(),hr=dnow.getHours()+dnow.getMinutes()/60;
  const night=hr>=20.5||hr<6,edge=!night&&(hr>=18||hr<8);
  let wash=null;
  if(themeName==="sunset")wash="rgba(255,150,60,.10)";
  else if(night)wash="rgba(28,38,92,.20)";
  else if(edge)wash="rgba(255,150,60,.07)";
  if(!wash)return;
  ctx.fillStyle=wash;ctx.fillRect(0,0,VW,VH);
  if(night){ /* doors and storefronts spill warm light onto the pavement */
    const x0=Math.floor(camX/TS),y0=Math.floor(camY/TS);
    for(let y=y0;y<=Math.min(w.H-1,y0+9);y++)for(let x=x0;x<=Math.min(w.W-1,x0+11);x++){
      const ch=w.rows[y][x];
      if(!(DOORSET.has(ch)||ch==="Q"||ch==="Z"))continue;
      const sx=x*TS-camX,sy=y*TS-camY;
      const g2=ctx.createRadialGradient(sx+16,sy+30,2,sx+16,sy+30,22);
      g2.addColorStop(0,"rgba(255,214,130,.22)");g2.addColorStop(1,"rgba(255,214,130,0)");
      ctx.fillStyle=g2;ctx.fillRect(sx-8,sy+12,TS+16,TS+8);
    }
  }
}
/* lit windows: at dusk and after dark, tiles whose TILES row declares `win` rects
   glow warm — most of them; a hashed few stay dark because somebody is out. Runs
   after the night wash so the light punches through it. Shared by every camera. */
function drawWindows(w,camX,camY){
  const dnow=new Date(),hr=dnow.getHours()+dnow.getMinutes()/60;
  const night=hr>=20.5||hr<6,edge=!night&&(hr>=18||hr<8);
  if(!(night||edge||themeName==="sunset"))return;
  const a=night?0.5:0.28;
  const x0=Math.floor(camX/TS),y0=Math.floor(camY/TS);
  for(let y=y0;y<=Math.min(w.H-1,y0+9);y++)for(let x=x0;x<=Math.min(w.W-1,x0+11);x++){
    const wins=winsKept(world,x,y); /* `world` is the current world id and both call sites pass WORLDS[world] as `w` */
    if(!wins.length)continue;
    const hsh=(x*2654435761+y*40503)>>>0;
    if((hsh&7)<2)continue;
    const sx=x*TS-camX,sy=y*TS-camY;
    if(sx<-TS||sy<-TS||sx>VW||sy>VH)continue;
    ctx.globalAlpha=a*(0.85+0.15*Math.sin(Date.now()/700+hsh%13));
    wins.forEach(wn=>{ctx.fillStyle="#FFD98A";ctx.fillRect(sx+wn[0],sy+wn[1],wn[2],wn[3]);
      ctx.fillStyle="rgba(255,255,255,.35)";ctx.fillRect(sx+wn[0]+1,sy+wn[1]+1,wn[2]*0.35,2);});
    ctx.globalAlpha=1;
  }
}
/* ambient layer: a handful of drifting theme particles — fairy motes, forest petals,
   sunset fireflies. World-anchored so they parallax with the camera; ~14 points/frame. */
function drawAmbient(w,camX,camY){
  const kind=themeName==="fairy"?"mote":themeName==="forest"?"leaf":themeName==="sunset"?"fly":null;
  if(!kind)return;
  const t2=Date.now()/1000,WP=w.W*TS,HP=w.H*TS;
  for(let i=0;i<14;i++){
    const sd=i*127.31+i*i*7.7;
    const x=((sd*53+t2*(kind==="leaf"?26:14)*(1+(i%3)*0.3))%WP+WP)%WP;
    const y=kind==="leaf"?((sd*31+t2*(20+(i%4)*8))%HP+HP)%HP
                         :(((sd*31)%HP+HP)%HP+Math.sin(t2*0.7+i)*14);
    const sx=x-camX,sy=y-camY;
    if(sx<-8||sy<-8||sx>VW+8||sy>VH+8)continue;
    const tw=0.5+0.5*Math.sin(t2*(kind==="fly"?2.1:1.4)+i*2.4);
    ctx.globalAlpha=kind==="fly"?0.25+0.55*tw:0.2+0.4*tw;
    if(kind==="mote"){ctx.fillStyle=i%3?"#D9BFFF":"#FFF3B8";
      ctx.beginPath();ctx.arc(sx,sy,1.2+tw*0.9,0,7);ctx.fill();}
    else if(kind==="leaf"){ctx.fillStyle=i%4===0?"#D77FA8":"#5FA86A";
      ctx.save();ctx.translate(sx,sy);ctx.rotate(t2*1.5+i);ctx.fillRect(-2,-1.1,4,2.2);ctx.restore();}
    else{ctx.fillStyle="#FFD37A";ctx.beginPath();ctx.arc(sx,sy,1.4,0,7);ctx.fill();
      ctx.globalAlpha*=0.35;ctx.beginPath();ctx.arc(sx,sy,3.2,0,7);ctx.fill();}
  }
  ctx.globalAlpha=1;
}
/* ---------- the office Aussie ---------- */
/* ANIMALS seam — the engine's own four animals (the office dog, the bodega cat, the pigeon, the
   parrot) stand where a pack puts them. Meridian's places are the defaults, byte for byte; a pack
   declares ANIMALS={dog:{world,x,y}|null, cat, pig, loro} to move one or leave it out. A null
   animal is nowhere: never drawn, never greeted. (#38: Lorenzo floated in a second world because
   he was pinned to a fence only Meridian has at (17,5).) Held by the smoke suites: something
   stands under every animal, and an animal appears only in the world its pack put it in. */
const ANIDEF={dog:{world:"hq",x:12,y:5},cat:{world:"lc",x:16,y:9},pig:{world:"st",x:4,y:1},loro:{world:"st",x:17,y:5}};
const ANI=k=>(typeof ANIMALS!=="undefined"&&ANIMALS&&Object.prototype.hasOwnProperty.call(ANIMALS,k))?ANIMALS[k]:ANIDEF[k];
const AW=k=>{const a=ANI(k);return a&&a.world&&WORLDS[a.world]?a.world:null;};
const aniXY=(k,o)=>{const a=ANI(k);if(a){o.x=a.x|0;o.y=a.y|0;if("fx" in o){o.fx=o.x;o.fy=o.y;}}return o;};
const DOG=aniXY("dog",{x:12,y:5,fx:12,fy:5,moving:false,mt:0,dx:0,dy:0,face:1,next:0,sit:false});
/* ---- one question, asked by every animal in the engine, however it happens to move ----
   troDanger is the noun. The four `…Free` predicates below and the follow path all had their own
   copy of "can I stand there", and the rails were absent from every one of them — which is how a
   dog walking at your heel strolled onto the line and parked the tram, found by test/smoke.js going
   intermittently red on a check about a traffic cone. A wander that avoids the rails and a FOLLOW
   that does not is not a rule, it is a coincidence: bfsStep goes where bfsStep wants. */
function dogFree(x,y){const w=WORLDS[AW("dog")];if(!w)return false;return !(x<0||y<0||x>=w.W||y>=w.H||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N")&&!(world===AW("dog")&&x===px&&y===py)&&!troDanger(AW("dog"),x,y)&&gearStep(AW("dog"),DOG.x,DOG.y,x,y,"dog");}
function dogUpdate(dt,now){
  if(world!==AW("dog")&&!DOG.moving){DOG.next=now+800;return;}
  if(DOG.moving){
    DOG.mt+=dt/430;
    if(DOG.mt>=1){DOG.moving=false;DOG.fx=DOG.x;DOG.fy=DOG.y;}
    else{DOG.fx=DOG.x-DOG.dx*(1-DOG.mt);DOG.fy=DOG.y-DOG.dy*(1-DOG.mt);}
    return;
  }
  if(now<DOG.next)return;
  const r=DICE.roll("dog");
  if(r<0.35){DOG.sit=r<0.15;DOG.next=now+900+DICE.roll("dog")*2200;return;}
  DOG.sit=false;
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>dogFree(DOG.x+d[0],DOG.y+d[1]));
  if(!dirs.length){DOG.next=now+1200;return;}
  const d=dirs[Math.floor(DICE.roll("dog")*dirs.length)];
  DOG.dx=d[0];DOG.dy=d[1];if(d[0])DOG.face=d[0];
  DOG.x+=d[0];DOG.y+=d[1];DOG.moving=true;DOG.mt=0;
  DOG.next=now+600+DICE.roll("dog")*1800;
  if(Math.abs(DOG.x-px)+Math.abs(DOG.y-py)===1&&DICE.roll("dog")<0.35&&wDate()-lastBump>2500){
    lastBump=wDate();const L=T().dog;toast(L[Math.floor(DICE.roll("dog")*L.length)],1800);}
}
function drawDog(g,sx,sy){
  const cx=sx+16,wob=DOG.moving?Math.sin(Date.now()/90)*0.8:0;
  g.save();g.translate(cx,0);g.scale(DOG.face,1);g.translate(-cx,0);
  g.fillStyle="rgba(0,0,0,.18)";g.beginPath();g.ellipse(cx,sy+27,8,3,0,0,7);g.fill();
  g.fillStyle="#4C4F58";
  g.fillRect(cx-7,sy+22+wob,2.4,4.5);g.fillRect(cx-2.5,sy+22-wob,2.4,4.5);
  g.fillRect(cx+1.5,sy+22+wob,2.4,4.5);g.fillRect(cx+5,sy+22-wob,2.4,4.5);
  g.fillStyle="#7B7E8A";g.beginPath();g.roundRect(cx-8.5,sy+15,16,9,4.5);g.fill();
  g.fillStyle="#4C4F58";g.beginPath();g.arc(cx-3,sy+18,2.4,0,7);g.fill();
  g.beginPath();g.arc(cx+3.4,sy+20.6,1.9,0,7);g.fill();
  g.fillStyle="#EDEDE8";g.beginPath();g.roundRect(cx+3.6,sy+16.4,4.4,7.2,2.2);g.fill();
  /* bobbed tail — small, always wagging, as requested by management */
  g.fillStyle="#7B7E8A";
  g.beginPath();g.ellipse(cx-9.6,sy+16.5+Math.sin(Date.now()/110)*1.4,2.3,1.7,-0.5,0,7);g.fill();
  if(DOG.sit){g.fillStyle="#7B7E8A";g.beginPath();g.roundRect(cx-9.5,sy+18,7,7,3);g.fill();}
  /* Xochi's wardrobe: cape over the back, bandana at the neck (collar comes after the head) */
  if(wear.cape){g.fillStyle=wear.cape;g.beginPath();g.roundRect(cx-7.8,sy+13.9,10,6.6,2.6);g.fill();
    g.fillStyle="rgba(255,255,255,.28)";g.fillRect(cx-7.8,sy+14.8,10,1);}
  if(wear.bandana){g.fillStyle=wear.bandana;g.beginPath();g.moveTo(cx+3.4,sy+15.6);g.lineTo(cx+10.4,sy+15.6);g.lineTo(cx+7,sy+20.2);g.closePath();g.fill();}
  g.fillStyle="#6E7280";g.beginPath();g.arc(cx+7.5,sy+13.5,4.6,0,7);g.fill();
  if(wear.collar){g.fillStyle=wear.collar;g.fillRect(cx+3.2,sy+16.5,6.2,1.8);
    g.fillStyle="#E0B45C";g.beginPath();g.arc(cx+6.3,sy+19.2,1.05,0,7);g.fill();}
  g.fillStyle="#4C4F58";
  g.beginPath();g.moveTo(cx+4.4,sy+10.6);g.lineTo(cx+6.4,sy+7.4);g.lineTo(cx+8,sy+10.2);g.closePath();g.fill();
  g.beginPath();g.moveTo(cx+8.6,sy+10);g.lineTo(cx+10.8,sy+7.6);g.lineTo(cx+11.6,sy+10.8);g.closePath();g.fill();
  g.fillStyle="#B5773A";g.beginPath();g.arc(cx+10.2,sy+15.2,1.7,0,7);g.fill();
  g.fillStyle="#EDEDE8";g.beginPath();g.arc(cx+11,sy+14.2,1.9,0,7);g.fill();
  g.fillStyle="#26202B";g.beginPath();g.arc(cx+12.1,sy+13.8,0.9,0,7);g.fill();
  g.fillRect(cx+8.2,sy+12.2,1.2,1.2);
  g.restore();
}
/* ---------- Canela, La Cocina's cat ---------- */
const CAT=aniXY("cat",{x:16,y:9,fx:16,fy:9,moving:false,mt:0,dx:0,dy:0,face:1,next:0,sit:true});
function catFree(x,y){const w=WORLDS[AW("cat")];if(!w)return false;return !(x<0||y<0||x>=w.W||y>=w.H||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N")&&!(world===AW("cat")&&x===px&&y===py)&&!troDanger(AW("cat"),x,y)&&gearStep(AW("cat"),CAT.x,CAT.y,x,y,"any");}
function catUpdate(dt,now){
  if(CAT.moving){CAT.mt+=dt/520;
    if(CAT.mt>=1){CAT.moving=false;CAT.fx=CAT.x;CAT.fy=CAT.y;}
    else{CAT.fx=CAT.x-CAT.dx*(1-CAT.mt);CAT.fy=CAT.y-CAT.dy*(1-CAT.mt);}return;}
  if(world!==AW("cat")){CAT.next=now+1000;return;}
  if(now<CAT.next)return;
  const r=DICE.roll("cat");
  if(r<0.55){CAT.sit=r<0.4;CAT.next=now+1500+DICE.roll("cat")*3500;return;}
  CAT.sit=false;
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>catFree(CAT.x+d[0],CAT.y+d[1]));
  if(!dirs.length){CAT.next=now+1500;return;}
  const d=dirs[Math.floor(DICE.roll("cat")*dirs.length)];
  CAT.dx=d[0];CAT.dy=d[1];if(d[0])CAT.face=d[0];
  CAT.x+=d[0];CAT.y+=d[1];CAT.moving=true;CAT.mt=0;
  CAT.next=now+900+DICE.roll("cat")*2600;
  if(Math.abs(CAT.x-px)+Math.abs(CAT.y-py)===1&&DICE.roll("cat")<0.3&&wDate()-lastBump>2500){
    lastBump=wDate();const L=T().cat;toast(L[Math.floor(DICE.roll("cat")*L.length)],1800);}
}
function drawCat(g,sx,sy){
  const cx=sx+16,sw=Math.sin(Date.now()/300);
  g.save();g.translate(cx,0);g.scale(CAT.face,1);g.translate(-cx,0);
  g.fillStyle="rgba(0,0,0,.15)";g.beginPath();g.ellipse(cx,sy+27,6.5,2.6,0,0,7);g.fill();
  g.strokeStyle="#C97F3F";g.lineWidth=2.6;g.lineCap="round";
  g.beginPath();g.moveTo(cx-6.5,sy+21);g.quadraticCurveTo(cx-11,sy+18+sw*2,cx-9.5,sy+13+sw*3);g.stroke();
  g.fillStyle="#D98E4A";g.beginPath();g.roundRect(cx-7,sy+18,12.5,7.5,3.8);g.fill();
  g.fillStyle="#B96F31";g.fillRect(cx-4.5,sy+18.5,1.8,6);g.fillRect(cx-1,sy+18.5,1.8,6);
  if(!CAT.sit){g.fillStyle="#C97F3F";g.fillRect(cx-5.5,sy+24.5,2,3);g.fillRect(cx+2.5,sy+24.5,2,3);}
  if(wearCat.bandana){g.fillStyle=wearCat.bandana; /* neckerchief tucks behind the head */
    g.beginPath();g.moveTo(cx+2.2,sy+18.8);g.lineTo(cx+9.2,sy+18.8);g.lineTo(cx+5.7,sy+22.8);g.closePath();g.fill();}
  g.fillStyle="#D98E4A";g.beginPath();g.arc(cx+6,sy+17.5,4.2,0,7);g.fill();
  g.beginPath();g.moveTo(cx+3.2,sy+15);g.lineTo(cx+4.2,sy+11.6);g.lineTo(cx+6,sy+14);g.closePath();g.fill();
  g.beginPath();g.moveTo(cx+6.6,sy+13.8);g.lineTo(cx+8.6,sy+11.8);g.lineTo(cx+9,sy+15);g.closePath();g.fill();
  g.fillStyle="#F1E3CE";g.beginPath();g.arc(cx+7.3,sy+19.4,2,0,7);g.fill();
  g.fillStyle="#26202B";
  if(CAT.sit){g.fillRect(cx+5.2,sy+17,1.8,0.7);g.fillRect(cx+8,sy+17,1.8,0.7);}
  else{g.fillRect(cx+5.4,sy+16.6,1.1,1.1);g.fillRect(cx+8,sy+16.6,1.1,1.1);}
  g.fillStyle="#C4586B";g.fillRect(cx+9.2,sy+18,1.1,0.9);
  if(wearCat.collar){g.fillStyle=wearCat.collar;g.fillRect(cx+2.8,sy+20.6,5.2,1.4);
    g.fillStyle="#E0B45C";g.beginPath();g.arc(cx+5.4,sy+22.5,0.9,0,7);g.fill();}
  g.restore();
}
/* ---------- Paloma the pigeon (street) & Lorenzo the parrot (perched on the fence) ---------- */
const PIG=aniXY("pig",{x:4,y:1,fx:4,fy:1,moving:false,mt:0,dx:0,dy:0,face:1,next:0,peck:false});
/* THE PIGEON'S WORLD: the engine's own (AW "pig") for PIG, her record's for a pigeon of the program (mq-v297) */
const pigWorld=P=>P===PIG?AW("pig"):P.world;
function pigFree(P,x,y){const wo=pigWorld(P),w=WORLDS[wo];if(!w)return false;return !(x<0||y<0||x>=w.W||y>=w.H||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N")&&!(world===wo&&x===px&&y===py)&&!troDanger(wo,x,y)&&gearStep(wo,P.x,P.y,x,y,"any")&&(P===PIG||Math.abs(x-P.home[0])+Math.abs(y-P.home[1])<=critReach(P));}
/* PALOMA GETS OUT OF THE WAY (the owner asked that Paloma not be run over,
   and be smart enough to hop away). A bird, not a rule: she hears it coming three tiles out and lifts off the
   rail — 560 ms, a sine arc about two thirds of a tile high, drifting a little downstream, landing
   on the kerb. Three things decide whether a player reads it as a bird or as a glitch, all three
   measured by Chava in a ten-minute hack before any of this was built: she must LEAVE THE GROUND
   (a tile change at the same height is a teleport, and this game already has a shape for that);
   she must go BEFORE the tram touches her, or one overlapping frame undoes it; and she must land
   somewhere a bird would land and then act normal.
   It fires roughly every fourth tram, forever — she stands on the rail row 22% of her life — so it
   is deliberately SMALL. A hop, not a flight across the street. And the tram still brakes if she is
   somehow still there: the lift is what means it rarely has to, never what excuses it. */
const PIGLIFT=560;
function pigFlee(P,now){
  if(P.lift)return;
  const wo=pigWorld(P);if(!wo||!WORLDS[wo])return;   /* a pigeon who stands nowhere hears no tram: asked of no world, the line was the one you stand in (the old pigeon on the second street, 2026-11-25) */
  const L=(typeof troLine==="function")?troLine(wo):null;
  if(!L||TRO.state==="away"||Math.round(P.y)!==L.row)return;  /* a car on the line is a car on the line, whatever it is doing */
  const sp=troSpan(L),nose=TRO.x+(TRO.dir>0?sp:0),d=(P.x-nose)*TRO.dir;
  /* She must be GOING before the brake window, or the tram stops for her and she never learns why.
     Measured before this line existed: the brake fires at d<=2.6 and the lift triggered at d<=3.2,
     which is 0.6 tiles of lead — about 176 ms at the shipped speed — so in practice the tram entered
     the window first, held, and pigFlee's "state must be run" test then refused to fire at all. The
     result was a tram stopped in the street forever waiting for a bird with no reason to move.
     So: she goes at 5 tiles, comfortably outside the brake, and the lift is also allowed to fire
     while the tram is already holding, which is what unsticks that case rather than hiding it. */
  if(d<-sp||d>TRO_SPEED*0.9)return;   /* the same edge as the brake, moved with it */   /* she hears it ~0.9 s out, not ~5 tiles out: a lead measured
     in TIME survives the next speed change, and a lead measured in tiles does not. At 3.4 that was
     3.1 tiles and at 6.0 it is 5.4, and in both cases she is going before the brake window (2.6) is
     reached. She is still airborne when the tram first eases — deliberately. A car that checks, sees
     her go, and picks its power back up is what a driver actually does; a bird that leaves six tiles
     early reads as psychic. */
  /* she lands only where a bird can stand: walled in on both sides of the rails she does not lift into a wall, she stays, and
     the tram brakes for her, as the owner ruled for anything alive on the line (mq-v297: a cornered pigeon used to land in the
     wall and the tram drove on; found when the street's first critter became the pigeon) */
  const W0=WORLDS[pigWorld(P)],land=y=>y>=0&&y<W0.H&&!SOLID.has((W0.grid[y]||"")[P.x])&&(W0.grid[y]||"")[P.x]!=="N";
  const up=land(P.y-1);if(!up&&!land(P.y+1))return;
  P.lift={t:0,fromY:P.y,toY:up?P.y-1:P.y+1,fromX:P.x,drift:TRO.dir*0.35};
  P.moving=false;P.peck=false;P.next=now+PIGLIFT+400;}
function pigUpdate(dt,now){pigStep(PIG,dt,now);}
/* every pigeon, the engine's own and each of the program, by the one rule: her lift off the rails, her steps, her pecks, the
   rolls drawn in the order they always were (mq-v297; the owner's confirmed goal of 2026-11-23 on the birds) */
function pigStep(P,dt,now){
  if(P.lift){const k=(P.lift.t+=dt)/PIGLIFT;
    if(k>=1){P.y=P.lift.toY;P.x=Math.max(0,Math.round(P.lift.fromX+P.lift.drift));
      P.fx=P.x;P.fy=P.y;P.hop=0;P.lift=null;return;}
    P.hop=hopArc(k,20);                                 /* the height is the tell (the dog's hop over a bar is this arc too) */
    P.fy=P.lift.fromY+(P.lift.toY-P.lift.fromY)*k;
    P.fx=P.lift.fromX+P.lift.drift*k;return;}
  pigFlee(P,now);
  if(P.moving){P.mt+=dt/180;
    if(P.mt>=1){P.moving=false;P.fx=P.x;P.fy=P.y;}
    else{P.fx=P.x-P.dx*(1-P.mt);P.fy=P.y-P.dy*(1-P.mt);}return;}
  if(world!==pigWorld(P)){P.next=now+1000;return;}
  if(now<P.next)return;
  const r=DICE.roll("pigeon");
  if(r<0.5){P.peck=r<0.3;P.next=now+500+DICE.roll("pigeon")*1400;return;}
  P.peck=false;
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>pigFree(P,P.x+d[0],P.y+d[1]));
  if(!dirs.length){P.next=now+900;return;}
  const d=dirs[Math.floor(DICE.roll("pigeon")*dirs.length)];
  P.dx=d[0];P.dy=d[1];if(d[0])P.face=d[0];
  P.x+=d[0];P.y+=d[1];P.moving=true;P.mt=0;
  P.next=now+300+DICE.roll("pigeon")*1200;
  if(Math.abs(P.x-px)+Math.abs(P.y-py)===1&&DICE.roll("pigeon")<0.25&&wDate()-lastBump>3000){
    lastBump=wDate();const L=T().pigeon;toast(L[Math.floor(DICE.roll("pigeon")*L.length)],1700);}
}
function drawPigeon(g,P,sx,sy){
  const R=bodyRide("pigeon",P);
  sy-=R.lift;                                             /* mid-lift she is off the ground */
  const cx=sx+16,pk=R.nod;
  g.save();g.translate(cx,0);g.scale(P.face||1,1);g.translate(-cx,0);
  g.fillStyle="rgba(0,0,0,.12)";g.beginPath();g.ellipse(cx,sy+27,4.5,1.8,0,0,7);g.fill();
  g.fillStyle="#E0662B";g.fillRect(cx-1.5,sy+24.5,1,2.5);g.fillRect(cx+1,sy+24.5,1,2.5);
  g.fillStyle="#8B8F98";g.beginPath();g.ellipse(cx,sy+21.5,4.6,3.4,0,0,7);g.fill();
  g.fillStyle="#767A84";g.beginPath();g.ellipse(cx-1.5,sy+21,3,2.2,-.4,0,7);g.fill();
  g.fillStyle="#5E8F6E";g.beginPath();g.arc(cx+3.6,sy+18.6+pk,2.2,0,7);g.fill();
  g.fillStyle="#E0B45C";g.fillRect(cx+5.4,sy+18.2+pk,1.8,0.9);
  g.fillStyle="#26202B";g.fillRect(cx+3.9,sy+17.8+pk,0.9,0.9);
  g.restore();birdBubble(g,P,sx,sy+10);
}
const LORO=aniXY("loro",{x:17,y:5,next:0});
function loroTick(now){loroStep(LORO,now);}
/* every parrot, the engine's own and each of the program: on his perch, a line now and then when you stand near (mq-v297) */
function loroStep(L,now){
  if(world!==(L===LORO?AW("loro"):L.world))return;
  if(now<L.next)return;L.next=now+2000;
  if(Math.abs(L.x-px)+Math.abs(L.y-py)<=2&&DICE.roll("bird")<0.45&&wDate()-lastBump>2600){
    lastBump=wDate();const L=T().loro;toast("🦜 "+L[Math.floor(DICE.roll("bird")*L.length)],2000);}
}
/* ---- THE PARROT AS A REAL PARROT (mq-v297; the owner's confirmed goals of 2026-11-23 on the parrot) ----
   A parrot whose record names a coat (coat) is drawn as a macaw, the shape the owner shaped in the session from his own
   pictures: one smooth form leaning on his perch, the wing in feathers, a tail as long as the rest of him, a large hooked
   bill under a full forehead, the bare face round his eye. His card and his body (engine/engine3d.js) are drawn from these
   same measures, so the one is the other seen flat. A parrot with no coat is drawn as the engine's parrot always was.
   THE MEASURES are in squares, a person 0.92 tall, his feet on his perch at 0 and his body leaning on its spine: each row
   of LOROFORM.body is [height up the spine, forward, half-width, half-depth]; each of .wing [height, forward, half-depth].
   ROOM TO GROW (his word): LOROBUILD_DEF is how big he is (size), how full his feathers (fluff), and how far his folded
   wings wrap round his body (wrap), each a setting a record may give its own (build); nothing is rebuilt to change them */
const LOROFORM=Object.freeze({
  body:Object.freeze([[0.198,0.010,0,0],[0.190,0.010,0.0125,0.0135],[0.172,0.007,0.0158,0.0176],[0.156,0.006,0.0168,0.0196],[0.136,0.007,0.0185,0.0225],[0.112,0.009,0.0210,0.0270],
    [0.086,0.008,0.0205,0.0270],[0.060,0.005,0.0185,0.0240],[0.038,0.002,0.0155,0.0180],[0.018,-0.002,0.0115,0.0115],[0.004,-0.005,0.0075,0.0065],[-0.004,-0.006,0,0]].map(Object.freeze)),
  wing:Object.freeze([[0.154,-0.001,0.0001],[0.147,-0.002,0.0120],[0.124,-0.004,0.0195],[0.100,-0.006,0.0218],[0.080,-0.008,0.0212],[0.062,-0.010,0.0192],[0.054,-0.011,0.0188],[0.020,-0.015,0.0140],[-0.024,-0.019,0.0082],[-0.060,-0.022,0.0032],[-0.070,-0.023,0.0001]].map(Object.freeze)),
  lean:0.5,   /* how far he leans forward on his perch, radians from upright */
  scale:1.3});   /* the measures above make a parrot of a person's 0.38; at 1.3 he is about half a person long with his tail, a macaw's size */
const LOROBUILD_DEF=Object.freeze({size:1,fluff:0.2,wrap:0});
function loroBuildOf(L){const b=L&&L.build&&typeof L.build==="object"?L.build:{},o={};
  Object.keys(LOROBUILD_DEF).forEach(k=>{const v=+b[k];o[k]=isFinite(v)?Math.max(k==="size"?0.5:0,Math.min(k==="size"?2:1,v)):LOROBUILD_DEF[k];});return o;}
/* his feathers, fluffed: fuller from neck to vent, the breast most (fluff 0 is the bare measures) */
function loroBodyRows(fl){return LOROFORM.body.map(([y,z,a,b])=>{const f=a?1+fl*Math.sin(Math.PI*Math.min(1,Math.max(0,(0.196-y)/0.20))):1;return[y,z+(f-1)*0.012,a*f,b*f];});}
/* THE COATS: a coat is the colours of one kind of parrot, read off the owner's pictures; every coat is worn on the one shape */
const LOROCOAT=Object.freeze({
  scarlet:Object.freeze({body:"#C4241C",shoulder:"#C4241C",band:"#E8C21E",edge:"#3F8A3C",prim:"#2552A8",tail:"#B8201A",under:"#2552A8",head:"#CC2A1C",face:"#EDE7E1",iris:"#E6DFB4",beak:"#E2D0AA",beakDark:"#2A2626",low:"#2A2626",feet:"#4A4644"}),
  amazon:Object.freeze({body:"#5E9E34",front:"#6FAE3C",shoulder:"#4C8A2B",band:"#4C8A2B",prim:"#2F6E9A",tail:"#5E9E34",under:"#C9C63A",head:"#5E9E34",crown:"#E6CF3A",face:"#5E9E34",ring:"#F2EFE6",iris:"#D2701E",beak:"#3A3436",beakDark:"#2E2A2C",low:"#2E2A2C",feet:"#8E8A80"}),
  bluegold:Object.freeze({body:"#2B7FC0",front:"#F2B51E",shoulder:"#2B7FC0",band:"#2472B0",prim:"#1F4F86",tail:"#2B7FC0",under:"#F2B51E",head:"#2B7FC0",crown:"#5E9E34",face:"#F2EEE8",iris:"#E8D25A",beak:"#2A2626",beakDark:"#2A2626",low:"#2A2626",feet:"#4A4646",throat:"#1E1C1E"}),
  grey:Object.freeze({body:"#8C9096",front:"#9DA1A6",shoulder:"#7C8086",band:"#7C8086",prim:"#55595F",tail:"#C0392B",under:"#C0392B",head:"#8C9096",face:"#D9DADC",iris:"#EDE7D2",beak:"#262326",beakDark:"#262326",low:"#262326",feet:"#55595F"})});
const loroCoatOf=L=>L&&typeof L.coat==="string"&&Object.prototype.hasOwnProperty.call(LOROCOAT,L.coat)?LOROCOAT[L.coat]:null;
/* a parrot not yet met, turned away (where the world gives parrots a personality): he faces from you and preens */
function loroAway(L,nw){return !!L&&L.kind==="loro"&&birdAway(L,nw);}
/* HIS CARD: the side of him, leaning on his perch, his bill toward his facing (face, -1 or 1); on a rod (perch "rod") the
   rod is drawn end on, its plate on the wall behind */
function loroCard(g,L,sx,sy,pre,bob){const base=g.getTransform(),C=loroCoatOf(L),B=loroBuildOf(L),K=34.8*LOROFORM.scale*B.size,cx=sx+16,ry=sy+22,face=L.face<0?-1:1;
  const X=z=>(z-0.010)*K,Y=y=>-(y-0.034)*K,poly=(c,pts)=>{g.fillStyle=c;g.beginPath();pts.forEach(([z,y],i)=>i?g.lineTo(X(z),Y(y)):g.moveTo(X(z),Y(y)));g.closePath();g.fill();};
  if(L.perch==="branch"){g.fillStyle="#6B4A2B";g.beginPath();g.arc(cx,ry+0.8,1.1,0,7);g.fill();g.fillStyle="#4F8A3A";g.beginPath();g.ellipse(cx-2.2,ry+1.4,1.6,0.7,0.4,0,7);g.fill();}   /* a branch, end on, a leaf by it (mq-v298) */
  if(L.perch==="rod"){g.fillStyle="#3E434B";g.fillRect(cx-2,ry-1.2,4,4);g.fillStyle="#6A7079";g.beginPath();g.arc(cx,ry+0.8,1.25,0,7);g.fill();}
  g.save();g.translate(cx,ry-0.3);g.scale(face,1);g.rotate(LOROFORM.lean);
  poly(C.under,[[-0.0135,0.008],[-0.0070,0.008],[-0.0205,-0.104],[-0.0235,-0.104]]);
  poly(C.tail,[[-0.0110,0.012],[-0.0030,0.012],[-0.0212,-0.164],[-0.0238,-0.164]]);
  const BODY=loroBodyRows(B.fluff);
  poly(C.body,BODY.map(([y,z,,b])=>[z+b,y]).concat(BODY.slice().reverse().map(([y,z,,b])=>[z-b,y])));
  if(C.front)poly(C.front,BODY.slice(1,10).map(([y,z,,b])=>[z+b,y]).concat(BODY.slice(1,10).reverse().map(([y,z,,b])=>[z+b*0.35,y])));
  g.fillStyle=C.feet;g.fillRect(X(0.004),Y(0.036),1.0,1.3);g.fillRect(X(0.016),Y(0.036),1.0,1.3);
  const W=LOROFORM.wing,band=(c,i0,i1)=>{const R=W.slice(i0,i1+1);poly(c,R.map(([y,z,b])=>[z+b,y]).concat(R.slice().reverse().map(([y,z,b])=>[z-b,y])));};
  g.save();if(pre>0){g.translate(X(-0.004),Y(0.15));g.rotate(-0.16*Math.min(1,pre*1.6));g.translate(-X(-0.004),-Y(0.15));}   /* preening, the wing lifted off his back */
  band(C.shoulder,0,3);band(C.band,3,5);band(C.edge||C.band,5,6);band(C.prim,6,10);g.restore();
  const k=Math.min(1,pre*1.6),dip=pre>0.6?(pre-0.6)*2.5:0;   /* preening, the head right round over his back, the bill down in the wing */
  const b0=bob||0;g.translate(X(0.011-0.012*k)+b0*Math.sin(LOROFORM.lean),Y(0.186-0.008*k)+b0*Math.cos(LOROFORM.lean));   /* his head bobs its whole bob straight up and down on the card, as the engine's parrot's always did, whatever his lean */g.scale(k>0.5?-1:1,1);g.rotate(k>0.5?-(0.75+0.25*dip):-0.22);g.scale(1.07,1.07);
  const hx=z=>z*K,hy=y=>-y*K,ell=(c,x,y,rx,ry2,rot)=>{g.fillStyle=c;g.beginPath();g.ellipse(hx(x),hy(y),rx*K,ry2*K,rot||0,0,7);g.fill();};
  ell(C.head,0.001,0.001,0.0216,0.0178);ell(C.low,0.0170,-0.0165,0.0080,0.0062);
  g.fillStyle=C.beak;g.beginPath();g.moveTo(hx(0.0080),hy(0.0178));g.quadraticCurveTo(hx(0.0545),hy(0.0140),hx(0.0262),hy(-0.0270));g.quadraticCurveTo(hx(0.0290),hy(-0.0070),hx(0.0165),hy(-0.0030));g.closePath();g.fill();
  ell(C.head,0.0135,0.0100,0.0140,0.0108,0.35);   /* the forehead, over the bill's root */
  if(C.crown)ell(C.crown,0.012,0.015,0.011,0.0055,0.3);
  ell(C.face,0.0112,-0.0036,0.0105,0.0118);ell(C.face,0.0122,0.0062,0.0086,0.0106);
  /* his eye: the painters' one ink, a square pixel upright on the card wherever his head is turned, as every card's eye is */
  {const p=base.inverse().multiply(g.getTransform()).transformPoint(new DOMPoint(hx(0.0128),hy(0.0118)));
   g.setTransform(base);g.fillStyle="#26202B";g.fillRect(Math.round(p.x*2)/2-0.5,Math.round(p.y*2)/2-0.5,1,1);}
  g.restore();}
function drawLoro(g,L,sx,sy){
  if(loroCoatOf(L)){const R=bodyRide("loro",L);loroCard(g,L,sx,sy,R.preen||0,R.nod);birdBubble(g,L,sx,sy+4);return;}   /* a parrot with a coat: the macaw (mq-v297) */
  const bob=bodyRide("loro",L).nod;
  g.fillStyle="#2F7D3E";g.beginPath();g.ellipse(sx+16,sy+10+bob*0.4,4,5.2,0,0,7);g.fill();
  g.fillStyle="#2C5FA8";g.fillRect(sx+14.6,sy+14,2.8,9);
  g.fillStyle="#C0392B";g.beginPath();g.arc(sx+16,sy+5.2+bob,2.8,0,7);g.fill();
  g.fillStyle="#F5D34C";g.beginPath();g.moveTo(sx+18.4,sy+5+bob);g.lineTo(sx+21,sy+6+bob);g.lineTo(sx+18.4,sy+7+bob);g.closePath();g.fill();
  g.fillStyle="#26202B";g.fillRect(sx+16.6,sy+4.4+bob,1,1);
  g.fillStyle="#F1E3CE";g.beginPath();g.ellipse(sx+15.2,sy+9.4+bob*0.4,1.6,2.4,0,0,7);g.fill();
}
/* ---------- ambient critters (IDEAS §5: critters as data) ----------
   The content pack declares spawns in CRITTERS [{kind,world,x,y,c}]; the engine owns
   the kinds. Critters wander a small radius around home, never block the hero, and
   the street cat is pettable via the same button as the named animals. */
const CRIT=(typeof CRITTERS!=="undefined"?CRITTERS:[]).map(c=>({...c,fx:c.x,fy:c.y,moving:false,mt:0,dx:0,dy:0,face:c.face===-1?-1:1,   /* a record may face left (the parrot toward the office's door, mq-v297); every other starts facing right, as before */
  next:0,sit:c.sit===true,holdT:0,stayT:0,home:[c.x,c.y],   /* sit: a record may start sitting, as the kitchen cat always did (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats) */
  ...(c.leashOnly===true?{den:[c.world,c.x,c.y]}:{})}));   /* a dog who leaves his room only on the leash keeps where his room is (den: dogDen) (mq-v295) */
const CRIT_REACH=4; /* how many steps from its own spot a critter wanders on its own; critFree refuses a step any further */
/* ...unless its record says otherwise: reach "room" is the whole of its world, with no limit from its spot (the office dog
   wanders the whole office, as he always did), and a number is that many steps. A critter whose record says nothing keeps
   CRIT_REACH exactly, as before (mq-v295; the owner's confirmed goal of 2026-11-23 on the office dog's range) */
const critReach=cr=>cr.reach==="room"?Infinity:(Number.isInteger(cr.reach)&&cr.reach>=0?cr.reach:CRIT_REACH);
function critFree(cr,x,y){const w=WORLDS[cr.world];
  return !(x<0||y<0||x>=w.W||y>=w.H||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N")
    &&!(world===cr.world&&x===px&&y===py)
    &&!(typeof troDanger==="function"&&troDanger(cr.world,x,y))  /* nothing alive WALKS INTO a road with a car on it */
    &&Math.abs(x-cr.home[0])+Math.abs(y-cr.home[1])<=critReach(cr)
    &&gearStep(cr.world,cr.x,cr.y,x,y,gearWho(cr));}   /* the tunnel by its ends only, the poles not at all off a run; true where no world takes them */
/* ---- ...and a thing that finds itself in the road leaves it ----
   Avoidance alone is not enough: the line is empty ground when no car is running, so a critter is
   free to cross it and will be standing on it when the next tram is summoned. Flight alone is not
   enough either: it would step straight back on. So the pair — critFree refuses the step in,
   critShy takes the step out — and between them a critter is on the rails only while it is crossing.
   Three things about the step out, each of which cost something to learn elsewhere in this file:
   · It is SIDEWAYS, never along the line. Running down the rails ahead of a tram is what a bird does
     in a cartoon; the short way out of a road is across it.
   · It ignores the four-tile leash to home. Getting out of the road beats being homesick, and a
     critter clamped to a radius that straddles the rails is exactly the colibri's case.
   · It does not clear `stayT`. A dog told to STAY steps off the rails and then goes on staying,
     beside them. The promise is about wandering off, not about being run over.
   · If both sides are blocked it returns false and does nothing, and troAhead brakes for it. That
     is the owner's original ruling and it is still the backstop: getting out of the way must never
     quietly become being ignored. */
function critShy(cr,now){
  if(typeof troDanger!=="function"||!troDanger(cr.world,cr.x,cr.y))return false;
  const w=WORLDS[cr.world];if(!w)return false;
  const ok=(x,y)=>!(x<0||y<0||x>=w.W||y>=w.H||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N")
    &&!(world===cr.world&&x===px&&y===py)&&!troDanger(cr.world,x,y)&&gearStep(cr.world,cr.x,cr.y,x,y,gearWho(cr));
  const d=[[0,-1],[0,1]].filter(o=>ok(cr.x+o[0],cr.y+o[1]))[0];
  if(!d)return false;
  cr.sit=false;cr.dx=d[0];cr.dy=d[1];
  cr.x+=d[0];cr.y+=d[1];cr.moving=true;cr.mt=0;cr.next=now+260;
  return true;}
function critUpdate(dt,now){CRIT.forEach(cr=>{
  /* the stuck clock (#268): when he was last anything but free and standing — a step, a job, told to hold,
     following you, you not in the room. dogUnstick reads it; a clock that ran backwards starts again. */
  if(cr.moving||cr.task||cr.follow||cr.holdT>now||cr.stayT>now||world!==cr.world||cr.stepT===undefined||cr.stepT>now)cr.stepT=now;
  /* THE BIRDS OF THE PROGRAM (mq-v297; the owner's confirmed goal of 2026-11-23 on the birds): a pigeon lives by the pigeon's
     rule (her lift off the rails is her road sense), a parrot by the parrot's, exactly as the engine's own two always did */
  if(cr.kind==="pigeon"){pigStep(cr,dt,now);return;}
  if(cr.kind==="loro"){loroStep(cr,now);return;}
  if(!cr.moving&&critShy(cr,now))return;   /* the road first: a critter does not wait its turn to live */
  if(cr.moving){cr.mt+=dt/(isCat(cr)?520:cr.kind==="butterfly"?300:160*(cr.task&&cr.task.type==="run"&&cr.task.pace>1?cr.task.pace:1));   /* on a run, at his own pace (paceOf): 1 wherever no pace is taken */
    if(cr.mt>=1){cr.moving=false;cr.fx=cr.x;cr.fy=cr.y;}
    else{cr.fx=cr.x-cr.dx*(1-cr.mt);cr.fy=cr.y-cr.dy*(1-cr.mt);}
    gearSway(cr);                        /* through the weave poles on a run, the side he passes each one; nothing anywhere else */
    return;}
  if(cr.task){const tk=cr.task;
    if(world===cr.world)dogStep(cr,now);
    else{cr.task=null;if(BALL&&BALL.dog===cr)BALL=null;}
    if(!cr.task)dogDone(cr,tk,now);   /* every way a job ends passes here: the one rule (#268) */
    return;}
  if(world!==cr.world){if(!dogDen(cr,now))cr.next=now+1200;return;}
  if(now<cr.next)return;
  if(cr.stayT>now){cr.sit=true;return;} /* STAY means stay */
  if(cr.follow){ /* off-leash but loyal: keeps up MOST of the time (canon) */
    const d=Math.abs(cr.x-px)+Math.abs(cr.y-py);
    if(d>2){
      if(critRoll(cr)<0.10){cr.next=now+700;return;} /* something smelled important */
      const st=bfsStep(cr,px,py);
      if(st&&(st[0]||st[1])&&!(cr.x+st[0]===px&&cr.y+st[1]===py)&&!troDanger(cr.world,cr.x+st[0],cr.y+st[1])){
        cr.dx=st[0];cr.dy=st[1];if(st[0])cr.face=st[0];cr.sit=false;
        cr.x+=st[0];cr.y+=st[1];cr.moving=true;cr.mt=0;cr.next=now+60;return;}}
  }
  if(isDog(cr)&&critRoll(cr)<0.018){dogIdle(cr,now);return;}
  const r=critRoll(cr),idle=isCat(cr)?0.55:0.3;
  if(r<idle){cr.sit=r<idle*0.7;cr.next=now+(isCat(cr)?1500+critRoll(cr)*3500:400+critRoll(cr)*900);
    let groomed=false;
    if(GROOMON&&isCat(cr)&&cr.sit&&critRoll(cr)<CATGROOM.share){groomed=true;cr.groomT=now+CATGROOM.min+critRoll(cr)*(CATGROOM.max-CATGROOM.min);cr.next=Math.max(cr.next,cr.groomT);}   /* a groom, after every roll it took before */
    if(cr.catCurlT&&(groomed||!cr.sit))cr.catCurlT=0;   /* a sit that became a groom, or no sit, ends any curl (no roll drawn): a groom is never drawn curled up */
    /* asleep on its back (CATPOSES.back, mq-v299) or curled up in the closed ring (CATPOSES.curl, the curl's second version), where
       the world takes them: ONE roll among the three, rolled after the groom's roll, only for a sit that did not become a groom.
       Its first quarter is the back, its second the curl, the rest a plain sit; a world that takes the back and not the curl
       rolls and draws exactly what it did. Every sit's roll starts both afresh, so no sleep is left over from an earlier one */
    if((CATPOSEON.has("back")||CATPOSEON.has("curl"))&&isCat(cr)&&cr.sit&&!groomed){const B=CATPOSES.back,C=CATPOSES.curl,x=critRoll(cr);cr.backT=0;if(CATPOSEON.has("curl"))cr.catCurlT=0;
      if(CATPOSEON.has("back")&&x<B.share){cr.backT=now+B.min+critRoll(cr)*(B.max-B.min);cr.next=Math.max(cr.next,cr.backT);}
      else if(CATPOSEON.has("curl")&&x>=B.share&&x<B.share+C.share){cr.catCurlT=now+C.min+critRoll(cr)*(C.max-C.min);cr.next=Math.max(cr.next,cr.catCurlT);}}
    return;}
  cr.sit=false;if(cr.catCurlT)cr.catCurlT=0;   /* a cat that walks off is no longer curled up */
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>critFree(cr,cr.x+d[0],cr.y+d[1]));
  if(!dirs.length){if(isDog(cr)&&now-cr.stepT>=DOG_STUCK&&dogUnstick(cr,now))return; /* a dog must never stay stuck (#268) */
    cr.next=now+900;return;}
  const d=dirs[Math.floor(critRoll(cr)*dirs.length)];
  cr.dx=d[0];cr.dy=d[1];if(d[0])cr.face=d[0];
  cr.x+=d[0];cr.y+=d[1];cr.moving=true;cr.mt=0;
  cr.next=now+(isCat(cr)?900+critRoll(cr)*2600:250+critRoll(cr)*900);
  if(cr.role==="office"&&isDog(cr))officeBump(cr);
  else if(isCat(cr))catBump(cr);   /* every cat says its own lines when it steps next to you (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats) */   /* the office dog's lines, as DOG said them (mq-v295) */
});gearLive();}   /* the poles a dog is passing, stood again in the 3D camera as they lean; nothing where no world takes them */
/* A DOG WHO LEAVES HIS ROOM ONLY ON THE LEASH IS NEVER LEFT OUT OF IT (mq-v295; the owner's confirmed goal of 2026-11-22 on the
   office dog). The leash takes him to the park and the door out brings him home (dogsFollow, then parkExit). Every other way
   out of the park sets you down somewhere without that door (Replay in Settings, the week's handover): he would be left in the
   park with no way home, since nothing brings him back off the leash and the whistle is not his. So the moment you are in
   another world than his and he is in the park, he is home: on the square the leash took him from, else his own, and the
   leash, stale, is let go. A dog with no den (every dog not leashOnly) is never touched here */
function dogDen(cr,now){
  if(!dogLeashOnly(cr)||!Array.isArray(cr.den)||!WORLDS[cr.den[0]]||cr.world===cr.den[0]||cr.world!==PL.park||world===cr.world)return false;   /* the leash only ever takes him to the park, so only the park is asked */
  const led=LEASH&&LEASH.cr===cr,at=led&&LEASH.w===cr.den[0]?[LEASH.x,LEASH.y]:[cr.den[1],cr.den[2]];
  if(led)LEASH=null;
  if(BALL&&BALL.dog===cr)BALL=null;
  cr.world=cr.den[0];cr.home=at.slice();cr.follow=false;cr.task=null;cr.leashT=0;
  if(!dogPut(cr,dogHomeSpot(cr)||at))return false;
  cr.stepT=now;cr.next=now+600;return true;}
/* THE OFFICE DOG'S BUMP LINES (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog): a step that ends beside
   you, about a third of the time and never within 2.5 s of the last, he says one of the world's dog lines (T().dog), as DOG
   always did; the roll is drawn only when he ends beside you, as it was */
/* A CAT'S OWN LINES (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats), rule 8): its record's words (say: a key of the world's words, for the kitchen cat her own key, cat), else its
   story's where it has one (egg), else the street cat's. Said when it steps next to you, 30 in 100, never within 2.5 s of the
   last, as the kitchen cat always said hers; a heart line when it is petted, for 2.2 s, every cat alike */
function catLines(cr){const t=T();
  if(cr&&typeof cr.say==="string"&&Array.isArray(t[cr.say]))return t[cr.say];
  return (cr&&cr.egg&&EGGSAFE[cr.egg])?eggLines(cr.egg,cr.name):t.gato;}
function catBump(cr){
  if(Math.abs(cr.x-px)+Math.abs(cr.y-py)===1&&DICE.roll("cat")<0.3&&wDate()-lastBump>2500){
    const L=catLines(cr);if(Array.isArray(L)&&L.length){lastBump=wDate();toast(L[Math.floor(DICE.roll("cat")*L.length)],1800);}}}
function officeBump(cr){
  if(Math.abs(cr.x-px)+Math.abs(cr.y-py)===1&&critRoll(cr)<0.35&&wDate()-lastBump>2500){
    const L=T().dog;if(Array.isArray(L)&&L.length){lastBump=wDate();toast(L[Math.floor(critRoll(cr)*L.length)],1800);}}}
/* ---------- the dog program (IDEAS §11) ----------
   Any beagle gets a real life: a ball he fetches exactly 4 times in 7 (a shuffled
   cycle, so it feels like a dog and not a coin), a howl, a proper lie-down, holes,
   and — infrequently — the other thing, which fades on its own until the day the
   city hires janitors. All engine-generic: name a dog and the program is his. */
const DOGK=new Set(["beagle","lab","chi","aussie"]); /* every kind that runs the dog program */
const isDog=cr=>!!cr&&DOGK.has(cr.kind);
/* ONE CAT SYSTEM (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats): every kind that is a cat. The kitchen cat was the engine's own animal (CAT, catUpdate, drawCat),
   outside the critters, as the office dog was outside the dog program; a world now declares her in its own CRITTERS as one more
   cat, and sets its ANIMALS.cat to null. A world that does neither keeps CAT exactly as it was. Every cat reads its rules here,
   so a rule written for cats reaches every cat (his rule of 2026-11-22 for every animal) */
const CATK=new Set(["gato"]);
/* EACH ANIMAL'S HEIGHT (mq-v318; the owner's confirmed goal of 2026-12-04 on sizes): its shoulder height in centimetres, measured beside a
   person standing 170 cm, as the defaults he chose; each kind's build (DOGBUILDS, CATBUILDS `size`) is the size that stands at it, and
   every body keeps its own proportions. One animal may be given its own height (`height` on its record, the hook for choosing one at
   adoption): it is read here, a number within ANIMALHEIGHTOK or nothing, so a record never makes a body of any other size */
const ANIMALHEIGHT=Object.freeze({beagle:56,lab:69,chi:30,aussie:63,gato:34});
const ANIMALHEIGHTOK=Object.freeze([10,120]);   /* a sanity range, not a breed's limits: those are a later decision of his */
/* HIS CARD AT HIS HEIGHT (mq-v318): the shoulder height each kind's body stood at, beside the same person, when his card and his body were
   last matched (mq-v317); in the 3D camera his card is drawn at his height over it, so body and card stay the size of each other */
const ANIMALCARDCM=Object.freeze({beagle:49.0,lab:53.5,chi:34.3,aussie:53.3,gato:43.3});   /* as measured (the size check prints them) */
/* EACH BIRD'S LENGTH (mq-v321; the owner's confirmed goal of 2026-12-05 on the hummingbird): its body's length in centimetres, beak tip
   to tail tip, measured beside a person standing 170 cm, as he chose it; a first try, his to change once he has seen it. Its body is
   scaled whole to it, from the length it measured at its card's size (BIRDLONGAT), so the one number here is the only one to change.
   Only its body: its card (drawColibri) is drawn as before, and it hovers where it hovered */
const BIRDLONG=Object.freeze({colibri:35});
const BIRDLONGAT=Object.freeze({colibri:73.8});   /* as measured at its card's size (the length check prints it) */
function animalCardScale(cr){const k=cr&&typeof cr==="object"?cr.kind:null;if(typeof k!=="string"||!ANIMALCARDCM[k]||!ANIMALHEIGHT[k])return 1;
  const h=animalHeightOf(cr);return (h!==null?h:ANIMALHEIGHT[k])/ANIMALCARDCM[k];}
function animalHeightOf(cr){const h=cr&&typeof cr==="object"?cr.height:undefined;
  return typeof h==="number"&&isFinite(h)&&h>=ANIMALHEIGHTOK[0]&&h<=ANIMALHEIGHTOK[1]?Math.round(h*10)/10:null;}
const isCat=cr=>!!cr&&CATK.has(cr.kind);
/* THE DICE, BY ANIMAL (grep "THE GAME'S OWN DICE" in engine/dice.js). Dogs and cats share the street's machinery (the step,
   the whim, the curl), so a roll made for an animal goes on that animal's own line: a cat's on the cat's, a dog's on the dog's,
   a pigeon's on the pigeon's, the parrot's on the bird line, anything else in the street on the critter line. A cat doing something new changes nothing a dog does. */
function dogRoll(cr){return isCat(cr)?DICE.roll("cat"):DICE.roll("dog");}
function kindRoll(k){return CATK.has(k)?DICE.roll("cat"):DOGK.has(k)?DICE.roll("dog"):k==="pigeon"?DICE.roll("pigeon"):k==="loro"?DICE.roll("bird"):DICE.roll("critter");}
function critRoll(cr){return kindRoll(cr?cr.kind:null);}
/* GROOMING (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats), rule 6: a world turns it on by naming cat in its own GROOMTAKE list, as it turns on the dogs' routines. Where it
   is on, 1 in 3 of a cat's sits becomes a groom of 3 to 6 s (CATGROOM): sitting, its head down to a raised fore paw, licking it,
   and the paw wiped over an ear; on its card (the card he approved on 2026-11-23) and on its body. The roll is taken after every
   roll a cat already takes, so those land where they did; petting ends a groom at once. A world that says nothing rolls not one
   number more than before, and its cats never groom */
const GROOMON=typeof GROOMTAKE!=="undefined"&&Array.isArray(GROOMTAKE)&&GROOMTAKE.includes("cat");
const CATGROOM=Object.freeze({share:1/3,min:3000,max:6000,lick:450});   /* lick: ms each of the card's two lick frames shows */
/* THE CAT'S POSES (round two, mq-v299; the owner's confirmed goal of 2026-11-24 on the cats' second round, his answers to the
   session's two questions; the curl from the curl's second version, the owner's confirmed goal of 2026-11-24 on it). A world turns each on by naming it in its own CATPOSETAKE list; a word it does not know is dropped,
   and a world that says nothing has neither and rolls not one number more than before.
     greet · its tail straight up, standing, for 2.2 s (the time its heart shows) when it is petted or first met; an aloof cat
             greets when it turns to you, not when you meet it. Petted, it greets standing, then sits for the rest of its
             3.2 s sit. No dice.
     back  · asleep on its back, belly up, four paws in the air, eyes shut: 1 in 4 of its sits, 6 to 10 s; a pet wakes it at
             once. Rolled after every roll a cat already takes (the groom's among them), so those land where they did; a sit
             that became a groom is not asked.
     curl  · curled up asleep in the closed ring (below).
   One reader answers which of them a cat is in (catPoseNow), and its card and its body both ask it: no list of timers to
   keep in step. The record's three times (greetT, backT, catCurlT) live only while the game runs and are never saved */
const CATPOSEON=new Set(typeof CATPOSETAKE!=="undefined"&&Array.isArray(CATPOSETAKE)?CATPOSETAKE.filter(k=>k==="greet"||k==="back"||k==="curl"):[]);
const CATPOSES=Object.freeze({greet:Object.freeze({ms:2200}),back:Object.freeze({share:1/4,min:6000,max:10000}),
  /* CURLED UP (the owner's confirmed goal of 2026-11-24, the session's recommendations taken under his word): a cat curls in the
     closed ring, its nose under its tail, its tail round to its nose, its paws tucked under, its ears UP, its eyes shut. Of a cat's
     sits that did not become a groom, 1 in 4 is the sleep on its back (as today) and 1 in 4 a curl: one roll decides among the
     three (back, curl, a plain sit), so a world that takes the back and not the curl rolls exactly as before. 6 to 10 s; a pet
     wakes it and it greets you, as from its back. Its time is on the record (catCurlT, beside backT: a cat's own name, never a dog's
     curlT, which marks his curled nap), catPoseNow answers "curl",
     catWake ends it, the sit's one roll draws it, and the card (catCardHeld, drawGato's curled kitten) and the body (dogPose
     holds "curl" for a cat; its body takes CATCURL, the closed ring of its own build) read it through the reader */
  curl:Object.freeze({share:1/4,min:6000,max:10000})});
/* catPoseNow(cr, nw): "back" while a cat sleeps on its back, else "curl" while it sleeps curled up, else "greet" while its
   greeting lasts and it stands, else null.
   Asked of anything that is not a cat, or in a world that takes neither pose, it answers null */
function catPoseNow(cr,nw){if(!isCat(cr)||!CATPOSEON.size)return null;if(nw===undefined)nw=wNow();
  /* on its back only while its record still sits it still: a cat stood up or stepped off (the road) is awake */
  if(CATPOSEON.has("back")&&cr.backT>nw&&cr.sit&&!cr.moving)return "back";
  if(CATPOSEON.has("curl")&&cr.catCurlT>nw&&cr.sit&&!cr.moving)return "curl";   /* curled up, as long and as still */
  /* the greeting's window is its 2.2 s ending at greetT (an aloof cat's starts when it turns to you); it stands for it, over a
     sit or a groom of its own, but never while it still faces away, not yet met or ignoring you */
  if(CATPOSEON.has("greet")&&cr.greetT>nw&&nw>=cr.greetT-CATPOSES.greet.ms&&!catAway(cr,nw))return "greet";
  return null;}
/* catGreet(cr, nw): starts its greeting (greetT), where the world takes it; standing; the caller decides when (petted, first met,
   an aloof cat's turn). catWake(cr): ends a sleep on its back, or curled up, at once (a pet) */
function catGreet(cr,nw){if(!isCat(cr)||!CATPOSEON.has("greet"))return;
  cr.greetT=(typeof nw==="number"&&isFinite(nw)?nw:wNow())+CATPOSES.greet.ms;}   /* nw: when the greeting starts */
function catWake(cr){if(!isCat(cr))return;
  cr.backT=0;if(cr.catCurlT)cr.catCurlT=0;}
/* catCardHeld(cr, nw): which of its drawings a cat's card is, from the pose reader and its record: "back", "curl", "groom", "sit"
   or "stand" (greeting, it stands; on its back or curled up over grooming). The card (drawGato) and what the night of alebrijes
   lays over it (ALEBGATO) ask it alike */
function catCardHeld(cr,nw){const cp=catPoseNow(cr,nw);return cp==="back"?"back":cp==="curl"?"curl":cp===null&&(cr.groomT>nw||catAway(cr,nw))?"groom":cr.sit&&cp!=="greet"?"sit":"stand";}
/* A CAT NOT YET MET (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats), rule 11: where a world gives cats a personality (cat named in its PERSONATAKE), a cat you have not met sits
   facing away, grooming, with a picture of a fish in its thought bubble, and an aloof one goes on ignoring you for a while after
   (PERSONAWAIT); petting meets it, and it turns to you with its ears pricked and a short stretch. A world with no cat personality
   has none of this */
function catAway(cr,nw){return isCat(cr)&&typeof personaOf==="function"&&!!personaOf(cr)&&!cr.moving&&(!cr.metT||nw<(cr.turnT||0));}
const CATSTRETCH=900;   /* ms the stretch takes as a cat turns to greet you */
/* THE OFFICE DOG IN THE PROGRAM (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog). The office dog was
   once a dog of his own (DOG, dogUpdate, drawDog), built before this program and never moved into it, so every behaviour
   added since skipped him. A world now declares him in its own CRITTERS as one more dog of the program, and sets its
   ANIMALS.dog to null; a world that does neither keeps DOG exactly as it was. What makes him himself is data on his record:
     · kind "aussie": his look, the office dog's card (drawAussie) and a body built to it (DOGBUILDS, DOGPART). The kind is a
       world's own dog's (DOGSOLE): the adoption house never offers it and a saved adopted dog never takes it;
     · role "office" (officeDog): what hung on DOG hangs on him: the treat button's words and its count of treats, which opens
       his side quest; his bump lines (T().dog); the wardrobe (wear: cape, bandana, collar), on his card and on his body; the
       wardrobe's preview. He is never an adopted dog: he cannot be renamed or rehomed (dogRecord answers none for him);
     · tidy (dogTidy): a well-trained dog. He never digs and never leaves a mess: the free whim's roll is laid over the other
       whims only, so the hole's and the mess's bands are never drawn, and the curious routine's hole is never rolled, so he
       sniffs a little longer in its place, as any dog whose hole did not come up does;
     · leashOnly (dogLeashOnly): he leaves his room with you only on the leash. Off it he stays and wanders his room: he does
       not come through a door after you, on a whim or when told (the follow command keeps him at your heel inside the room),
       and the whistle that carries across the city is not his. The leash still takes him, and a way out of the park that is
       not its door brings him home (dogDen). The paw menu reaches him from beside him only (the treat's reach); anywhere
       else in his room it reaches whom it reached before, so Come still whistles the star in from the office;
     · reach (critReach): "room" and he wanders the whole of his room with no limit from his square; a number, that many
       steps. Without it, CRIT_REACH, as every dog before.
   Every field is off unless a record says it, so every other dog in every world is exactly as before. */
const DOGSOLE=new Set(["aussie"]);   /* the kinds a world gives one dog of its own: never offered for adoption, never kept by a save as an adopted dog */
const officeDog=()=>CRIT.find(c=>c.role==="office"&&isDog(c))||null;
const dogTidy=cr=>!!(cr&&cr.tidy===true);
const dogLeashOnly=cr=>!!(cr&&cr.leashOnly===true);
let BALL=null; /* one ball at a time; the city is not a ball pit */
let LEASH=null; /* {cr,w,x,y} — the dog on the leash and where home is */
let PARK={f:0,t:0,h:0,d:0}; /* the park session's little memories: fetches, treats, howls, holes */
const FETCH_ODDS=[1,1,1,1,0,0,0];
const FED_ODDS=[1,1,1,1,1,1,0]; /* food-driven: a recent treat buys a 6-of-7 cycle */
const dogFed=cr=>!!cr.fedT&&wNow()-cr.fedT<240000; /* ~4 min of motivation */
function fetchRoll(cr){ /* a fresh shuffled 7-cycle per dog — streaks stay dog-like */
  if(!cr.fseq||cr.fi>=7){cr.fseq=(dogFed(cr)?FED_ODDS:FETCH_ODDS).slice();
    for(let i=6;i>0;i--){const j=Math.floor(DICE.roll("dog")*(i+1));[cr.fseq[i],cr.fseq[j]]=[cr.fseq[j],cr.fseq[i]];}
    cr.fi=0;}
  return !!cr.fseq[cr.fi++];}
function taskFree(cr,x,y){const w=WORLDS[cr.world]; /* the home leash comes off on a job; the rails do not */
  return !(x<0||y<0||x>=w.W||y>=w.H||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N")&&!troDanger(cr.world,x,y)&&gearStep(cr.world,cr.x,cr.y,x,y,gearWho(cr));}
/* real pathfinding for a dog with a job — greedy stepping wedged on walls
   (a playtest: sometimes the dog could not get to the ball). BFS floods from the target;
   the first tile to touch the dog is his next step. null = no path exists. */
function bfsStep(cr,tx,ty){
  const w=WORLDS[cr.world];
  if(cr.x===tx&&cr.y===ty)return[0,0];
  const seen=new Uint8Array(w.W*w.H),q=[[tx,ty]];
  seen[ty*w.W+tx]=1;
  /* THE GEAR'S RULES ON THE WAY (gearStep): every step of the way found is one he may take, so the way to anywhere goes
     round the poles and never through a tunnel's side. Asked only where a world takes them. The last step, onto the
     target, is not asked when you or another person stand there: no job ever takes it (each stops beside you), and
     without it a dog could not find his way to you where you stand among the poles. */
  const gear=courseOn("tunnel")||courseOn("poles"),who=gear?gearWho(cr):"",open=gear&&((world===cr.world&&tx===px&&ty===py)||(w.grid[ty]&&w.grid[ty][tx]==="N"));
  while(q.length){
    const[cx,cy]=q.shift();
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=cx+dx,ny=cy+dy;
      if(nx<0||ny<0||nx>=w.W||ny>=w.H||seen[ny*w.W+nx])continue;
      if(gear&&!(open&&cx===tx&&cy===ty)&&!gearStep(cr.world,nx,ny,cx,cy,who))continue;
      if(nx===cr.x&&ny===cr.y)return[cx-nx,cy-ny];
      if(SOLID.has(w.grid[ny][nx])||w.grid[ny][nx]==="N")continue;
      seen[ny*w.W+nx]=1;q.push([nx,ny]);
    }
  }
  return null;
}
/* ---------- through the door with you ----------
   Asked for on 2026-09-04: the dog can follow the player anywhere; told to stay or sit, he stops
   following; and sometimes he follows just for fun.

   A critter in a world you are not standing in only idles (see the critter update), so a dog could
   never cross a threshold — the leash was the only thing that had ever moved one between worlds.
   This is that same move, decided by the dog instead of by a button. Three rules make it read as a
   dog rather than a mechanic: he has to have BEEN near the door (no teleporting from across town),
   a command to hold overrules it (a command the world ignores is not a command), and when he is
   not on follow he only tags along from right at your heel, and only sometimes. */
const FOLLOW_REACH=4;    /* how close to the door he had to be to notice you leaving */
const FOLLOW_WHIM=0.22;  /* off-duty: he just comes, because he felt like it */
/* somewhere beside you he could actually stand — reachable, not a wall, not your tile, not
   already taken by another dog coming through with him */
function dogSpotNear(tx,ty,taken){
  const w=CW(),rs=dogReach({world:world,x:tx,y:ty},"dog");
  const ok=(x,y)=>x>=0&&y>=0&&x<w.W&&y<w.H&&rs[y*w.W+x]&&!(x===tx&&y===ty)&&
    !(taken&&taken.some(t=>t[0]===x&&t[1]===y))&&!CRIT.some(c=>c.world===world&&c.x===x&&c.y===y);
  for(const[dx,dy]of[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])
    if(ok(tx+dx,ty+dy))return[tx+dx,ty+dy];
  for(let r=2;r<=5;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)
    if(Math.abs(dx)+Math.abs(dy)===r&&ok(tx+dx,ty+dy))return[tx+dx,ty+dy];
  return null;
}
function dogsFollow(fromW,fromX,fromY){
  const now=wNow(),taken=[];
  CRIT.forEach(c=>{
    if(!isDog(c)||c.world!==fromW)return;
    if(dogLeashOnly(c)&&!(LEASH&&LEASH.cr===c))return;   /* a dog who leaves his room only on the leash stays in it, on a whim or told to follow (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog) */
    if(c.holdT>now||c.stayT>now)return;      /* told to sit, lie down or stay: he holds, and you leave without him */
    const d=Math.abs(c.x-fromX)+Math.abs(c.y-fromY);
    if(c.follow?d>FOLLOW_REACH:!(d<=1&&DICE.roll("dog")<FOLLOW_WHIM))return;
    const spot=dogSpotNear(px,py,taken);
    if(!spot)return;                          /* nowhere to put him — he waits where he is, never stranded in a wall */
    taken.push(spot);
    c.world=world;c.x=spot[0];c.y=spot[1];c.fx=c.x;c.fy=c.y;
    c.home=[c.x,c.y];c.task=null;c.sit=false;c.layT=0;c.moving=false;c.mt=0;c.next=now+340;
    if(BALL&&BALL.dog===c)BALL=null;          /* the ball stays in the room it was thrown in */
  });
}
/* ---------- light props: things you kick ----------
   Asked for on 2026-09-04: a cone should not make the player walk around it — the player can kick
   it, the dog can even rip it, and it simply reappears once the player leaves the screen.

   A light prop is walkable, so it can never block you and can never seal a room — the whole class
   of "a prop got kicked in front of a door" is impossible by construction rather than by a check.
   Edits are recorded so leaving the room puts every one of them back, which is the owner's own
   scope: FOR NOW, the street tidies itself the moment you are not looking. No save key. */
const isLight=g=>!!(TILES[g]&&TILES[g].light);
let propEdits=[];   /* [world,x,y,glyphBefore] — oldest first, replayed backwards to undo */
function propSet(wid,x,y,g){const w=WORLDS[wid];if(!w||!w.grid[y])return;
  propEdits.push([wid,x,y,w.grid[y][x]]);
  w.grid[y][x]=g;w.rows[y]=w.rows[y].slice(0,x)+g+w.rows[y].slice(x+1);
  if(typeof t3Invalidate==="function")t3Invalidate();}   /* the 3D floor is baked once per build */
function propsReset(){for(let i=propEdits.length-1;i>=0;i--){
    const [wid,x,y,g]=propEdits[i],w=WORLDS[wid];
    if(!w||!w.grid[y])continue;
    w.grid[y][x]=g;w.rows[y]=w.rows[y].slice(0,x)+g+w.rows[y].slice(x+1);}
  if(propEdits.length&&typeof t3Invalidate==="function")t3Invalidate();
  propEdits=[];}
/* somewhere a kicked prop can come to rest: open floor, nobody standing there, no door under it,
   and never on top of another prop */
function propFree(x,y){const w=CW();
  if(x<0||y<0||x>=w.W||y>=w.H)return false;
  const g=w.grid[y][x];
  if(SOLID.has(g)||g==="N"||isLight(g))return false;
  if(portalAt(world,x,y))return false;
  if(x===px&&y===py)return false;
  return !CRIT.some(c=>c.world===world&&c.x===x&&c.y===y);}
function kickProp(x,y,dx,dy){
  const w=CW(),g=w.grid[y]&&w.grid[y][x];
  if(!isLight(g))return;
  /* it skitters ahead of your foot; if that is blocked it squirts sideways; if everything is
     blocked it just stays put and you walk over it, which is what happens to a real cone. */
  const tries=[[dx,dy],[dy,dx],[-dy,-dx]];
  for(const t of tries){const tx=x+t[0],ty=y+t[1];
    if(propFree(tx,ty)){propSet(world,x,y,".");propSet(world,tx,ty,g);return;}}
}
function dogReach(cr,who){ /* every tile a dog can actually stand on — throws stay honest. `who` is for the gear's rules (gearStep): "dog" where
     the answer is for a dog off a run (a ball to throw, a spot to set him down on), so the poles' square is left out; left unsaid it is whoever
     is handed in, and a bare place (a check's flood from a doorway: is the course in a dog's reach?) is asked as a dog on a run, who enters the poles along their line only */
  const w=WORLDS[cr.world],seen=new Uint8Array(w.W*w.H),q=[[cr.x,cr.y]];
  seen[cr.y*w.W+cr.x]=1;
  const gear=courseOn("tunnel")||courseOn("poles");   /* a ball is never thrown among the poles, nor a dog set down past a tunnel's side (gearStep) */
  if(gear&&!who)who=isDog(cr)?gearWho(cr):"run";   /* a bare place is asked as a dog on a run: a piece of the course is in reach only where a dog running it can get in */
  while(q.length){
    const[cx,cy]=q.shift();
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=cx+dx,ny=cy+dy;
      if(nx<0||ny<0||nx>=w.W||ny>=w.H||seen[ny*w.W+nx])continue;
      if(SOLID.has(w.grid[ny][nx])||w.grid[ny][nx]==="N")continue;
      if(gear&&!gearStep(cr.world,cx,cy,nx,ny,who))continue;
      seen[ny*w.W+nx]=1;q.push([nx,ny]);
    }
  }
  return seen;
}
function dogWalk(cr,tx,ty){ /* one BFS step toward (tx,ty); false if no path or arrived */
  const st=bfsStep(cr,tx,ty);
  if(!st||(st[0]===0&&st[1]===0))return false;
  cr.dx=st[0];cr.dy=st[1];if(st[0])cr.face=st[0];
  cr.x+=st[0];cr.y+=st[1];cr.moving=true;cr.mt=0;return true;
}
function dogStep(cr,now){ /* the task router: every job a dog can hold */
  const tk=cr.task;
  if(tk.wait&&now<tk.wait)return; /* a job may pause (a song, a bowl being set down), and a pause is not a step */
  tk.steps=(tk.steps||0)+1;
  if(tk.type==="routine"){routineStep(cr,tk,now);return;}   /* a step of his idle routine has run its time: the next, or the end */
  if(tk.steps>80){cr.task=null;if(BALL&&BALL.dog===cr&&BALL.phase!=="carried")BALL.until=wDate()+4000;return;}
  if(tk.type==="fetch"){
    if(tk.phase==="go"&&!BALL){cr.task=null;return;}
    const tgt=tk.phase==="go"?[BALL.tx,BALL.ty]:[px,py];
    const d=Math.abs(cr.x-tgt[0])+Math.abs(cr.y-tgt[1]);
    if(tk.phase==="go"&&d===0){BALL.phase="carried";BALL.dog=cr;tk.phase="return";return;}
    if(tk.phase==="return"&&d<=1){
      BALL=null;cr.task=null;cr.sit=true;
      if(cr.world===PL.park)PARK.f++;
      const L=T().fetchYes||[];if(L.length)toast("🎾 "+L[Math.floor(dogRoll(cr)*L.length)],2600);
      cr.next=dogHappy(cr,now)+600;dogGlad(cr,now);   /* the ball brought back: his happy wag for its own time, and a beagle often sings about it; drawn after the line's own roll, which is the one it always was */
      return;}
    if(!dogWalk(cr,tgt[0],tgt[1])){cr.task=null;
      if(BALL&&BALL.phase!=="carried")BALL.until=wDate()+4000;else BALL=null;}
    return;}
  if(tk.type==="come"){
    const d=Math.abs(cr.x-px)+Math.abs(cr.y-py);
    if(d<=1){cr.task=null;cr.sit=true;cr.next=dogHappy(cr,now)+400;
      cr.home=[cr.x,cr.y]; /* where you called him is where he stays, as when the whistle carries across the city (#268; the owner asked that he not wander off) */
      toast("🐶 "+(T().cmdOkCome||"!"),2400);return;}
    if(!dogWalk(cr,px,py))cr.task=null;
    return;}
  if(tk.type==="treat"){ /* the course run at your word: back to you, and the treat is his (mq-v287). His spot stays his: he goes home after (dogDone) */
    const d=Math.abs(cr.x-px)+Math.abs(cr.y-py);
    if(d<=1){cr.task=null;cr.sit=true;cr.face=Math.sign(px-cr.x)||cr.face;cr.next=dogHappy(cr,now)+400;
      cr.fedT=now;cr.fseq=null;if(world===PL.park)PARK.t++;   /* fed, as by the treat button */
      const ln=dogLine(T().courseTreat,cr);if(ln)toast("🦴 "+ln,3200);
      dogGlad(cr,now);return;}   /* the course run, and a treat: a beagle often sings about it */
    if(!dogWalk(cr,px,py))cr.task=null;
    return;}
  if(tk.type==="home"){ /* back to his own spot, from where he may wander again — every job that ends far from it ends here (dogDone) */
    if(Math.abs(cr.x-cr.home[0])+Math.abs(cr.y-cr.home[1])<=1||!dogWalk(cr,cr.home[0],cr.home[1])){
      cr.task=null;cr.sit=true;cr.next=now+1500;}
    else cr.sit=false;                                /* on his feet for the walk, whatever the job ended in */
    return;}
  if(tk.type==="run"){ /* the agility course, taken at full commitment */
    const wp=tk.wp[tk.i];
    if(tk.pace===undefined)tk.pace=paceOf(cr);   /* his own pace for the whole run, drawn the first time he ever runs and kept (mq-v292); 1 where no world takes it */
    /* through the last piece and out of it, one step along its line: a dog does not stop on a bar, inside a
       tube or halfway down the poles. Where that step is shut, he finishes on the piece, as he always did. */
    if(!wp){const out=!tk.out&&gearSide(cr.world,tk.wp,tk.wp.length-1,1);
      if(out&&!(cr.x===out[0]&&cr.y===out[1])&&dogWalk(cr,out[0],out[1])){tk.out=true;return;}
      cr.task=tk.cmd?{type:"treat"}:null;dogHappy(cr,now);return;}   /* sent on it (dogCmd), he comes back for his treat */
    if(cr.x===wp[0]&&cr.y===wp[1]){
      /* OVER THE BAR, and about 1 jump in 6 it comes off (mq-v292): he is at the top of his hop, level with it. Only a
         bar he took off over while it was in its cups, and the roll is the last thing this step takes */
      if(tk.over===wp[0]+","+wp[1]&&courseOn("bar")&&!gearBarDown(cr.world,wp[0],wp[1])&&dogRoll(cr)<COURSENUM.fall)gearBarSet(cr.world,wp[0],wp[1],true);
      tk.i++;return;}
    /* EACH PIECE TAKEN ALONG ITS LINE: first the tile before it, its run-up, then through it. Without this the
       shortest way in decides how he meets it, and from two tiles north or south of Meridian's hurdle that is
       down its bar from one end. The list he is sent round (tk.wp) is the course and nothing else; the run-up is
       not on it. */
    if(tk.up!==tk.i){const up=gearSide(cr.world,tk.wp,tk.i,-1);
      if(!up||(cr.x===up[0]&&cr.y===up[1]))tk.up=tk.i;
      else{
        /* ...going ROUND the piece to get there: the shortest way to a hurdle's run-up from beside it is over the
           hurdle, and standing on it is reaching it — so from two tiles north of Meridian's hurdle he still took it
           down its bar (found by the guard, setting off from there). For this one step the piece is a wall. */
        const w=WORLDS[cr.world],g0=w.grid[wp[1]][wp[0]];let went=false;
        w.grid[wp[1]][wp[0]]="#";try{went=dogWalk(cr,up[0],up[1]);}finally{w.grid[wp[1]][wp[0]]=g0;}
        if(went)return;
        tk.up=tk.i;}}                                     /* no way round to the run-up: straight at it, as before */
    if(!dogWalk(cr,wp[0],wp[1]))cr.task=null;
    else if(cr.x===wp[0]&&cr.y===wp[1]&&courseOn("bar")&&gearRoleOf(WORLDS[cr.world].rows[wp[1]][wp[0]])==="hurdle"&&!gearBarDown(cr.world,wp[0],wp[1]))tk.over=wp[0]+","+wp[1];   /* he takes off over a bar that is up: his hop is his to finish, whatever becomes of the bar */
    return;}
  if(tk.type==="stick"){ /* his own stick: run it down, then carry it home, very pleased with himself */
    const o=tk.o;
    if(!o||DOGTHINGS.indexOf(o)<0){cr.task=null;return;}
    const tgt=tk.phase==="go"?[o.tx,o.ty]:[tk.hx,tk.hy];
    if(cr.x===tgt[0]&&cr.y===tgt[1]){
      if(tk.phase==="go"){if(o.phase==="fly")return;
        o.phase="carried";tk.phase="back";tk.steps=0;return;}
      o.phase="ground";o.dog=null;o.fx=cr.x+0.34*cr.face;o.fy=cr.y+0.08;o.until=now+8000; /* put down beside him */
      cr.task=null;cr.sit=true;cr.next=dogHappy(cr,now)+200;
      if(cr.world===world&&dogRoll(cr)<0.5&&T().stickToast)toast("🐶 "+T().stickToast,2400);
      return;}
    if(tk.phase==="back")cr.happyT=now+400;        /* the proud trot: tail up the whole way back */
    if(!dogWalk(cr,tgt[0],tgt[1])){cr.task=null;
      if(o.phase!=="ground"){o.phase="ground";o.fx=cr.x;o.fy=cr.y;}o.dog=null;o.until=now+4000;}
    return;}
  if(tk.type==="door"){ /* at a restaurant door: he sings, somebody who works there brings water */
    if(tk.phase==="go"){
      if(cr.x===tk.at[0]&&cr.y===tk.at[1]){
        tk.phase="sing";tk.steps=0;cr.sit=true;cr.face=Math.sign(tk.step[0]-cr.x)||cr.face;
        cr.howlT=now+2100;if(cr.world===world){try{musHowl(cr);}catch(e){}}
        tk.wait=now+1800;return;}
      if(!dogWalk(cr,tk.at[0],tk.at[1]))cr.task=null;
      return;}
    if(tk.phase==="sing"){tk.bowl=bowlVisit(cr,tk,now);tk.steps=0;
      if(!tk.bowl){cr.task={type:"home"};return;}    /* the step is taken, or nobody works there: he goes home dry */
      tk.phase="drink";tk.wait=now+1000;return;}      /* the time it takes to set a bowl down */
    if(!tk.drank){tk.drank=true;tk.bowl.drinkUntil=now+3200;cr.sit=false;cr.happyT=now+3400;
      cr.face=Math.sign(tk.bowl.fx-cr.x)||cr.face;tk.wait=now+3200;return;}
    /* home: the door was the first job to walk him home, because a dog far from home cannot wander
       (critFree keeps him within CRIT_REACH of it). That walk is now a job of its own, and every job ends with it */
    cr.task={type:"home"};return;}
  if(tk.type==="romp"){ /* round and round somebody's feet: they laugh, and nobody runs from him */
    const n=tk.n,w=WORLDS[cr.world];
    if(!n||w.npcs.indexOf(n)<0){cr.task=null;return;}
    n.wnext=Math.max(n.wnext||0,now+2400);           /* they see him coming and wait for him: nobody walks off */
    if(Math.max(Math.abs(cr.x-n.x),Math.abs(cr.y-n.y))>1){if(!dogWalk(cr,n.x,n.y))cr.task=null;return;}
    n.laughUntil=now+1800;cr.happyT=now+900;          /* at their feet: they laugh */
    if(tk.hops<=0){cr.task=null;cr.sit=true;cr.face=Math.sign(n.x-cr.x)||cr.face;cr.next=now+2200;return;}
    tk.hops--;
    /* one hop round them: to a tile still at their feet, next to where he is, never onto them */
    const ring=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]].map(([dx,dy])=>[n.x+dx,n.y+dy])
      .filter(([x,y])=>Math.abs(x-cr.x)+Math.abs(y-cr.y)===1&&taskFree(cr,x,y)&&!(cr.world===world&&x===px&&y===py));
    if(!ring.length){cr.task=null;cr.sit=true;cr.next=now+2200;return;}
    const[x,y]=ring[tk.hops%ring.length];cr.dx=x-cr.x;cr.dy=y-cr.y;if(cr.dx)cr.face=cr.dx;
    cr.x=x;cr.y=y;cr.moving=true;cr.mt=0;tk.wait=now+220;return;}
  if(tk.type==="sniff"){
    const o=tk.other;
    if(!o||o.world!==cr.world){cr.task=null;return;}
    const d=Math.abs(cr.x-o.x)+Math.abs(cr.y-o.y);
    if(d<=1){cr.task=null;cr.sit=true;cr.next=now+2000;o.sit=true;o.next=now+1600;
      cr.face=Math.sign(o.x-cr.x)||cr.face;
      if(dogRoll(cr)<0.4)toast("🐶 "+(T().sniff||"👃"),2200);
      return;}
    if(!dogWalk(cr,o.x,o.y))cr.task=null;
    return;}
  if(tk.type==="chase"||tk.type==="flee"){
    if(now>tk.until){cr.task=null;dogHappy(cr,now);return;}
    if(tk.type==="chase"){const o=tk.other;
      if(!o||o.world!==cr.world){cr.task=null;return;}
      if(!dogWalk(cr,o.x,o.y)){cr.task=null;}return;}
    const dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(dd=>taskFree(cr,cr.x+dd[0],cr.y+dd[1]));
    if(dirs.length){const dd=dirs[Math.floor(dogRoll(cr)*dirs.length)];
      cr.dx=dd[0];cr.dy=dd[1];if(dd[0])cr.face=dd[0];
      cr.x+=dd[0];cr.y+=dd[1];cr.moving=true;cr.mt=0;}
    return;}
  cr.task=null;
}
/* ---------- THE ONE RULE: a job that ends far from home ends with him going home (#268) ----------
   The owner asked why he gets stuck. Because a dog wanders only within
   CRIT_REACH steps of his own spot (critFree refuses any step further), and a job could end further away
   than that: the agility course ends seven steps from the park dog's spot, a romp at somebody's feet, a
   sniff beside another dog. Every step he tried after that was refused, and he stood there until
   something else moved him. Measured before this: a dog living in Meridian's park spent 90% of his time
   standing like that, once for 22 minutes on end (eight simulated hours). The restaurant door
   already walked him home for exactly this reason; that walk is now a job of its own ("home", above), and
   this is the rule that ends every job with it — written once, where critUpdate steps every job and sees
   every way one ends, including the one the router never sees: you leaving the room in the middle of it.
   · He has his beat first — the sit, the wag, whatever the job ended in — then sets off (`wait`).
   · A dog who follows you is with YOU: the follow brings him back to you, never to his spot (the owner
     asked that he not wander off). And Come makes where you called him his spot.
   · Nobody in the room: he is simply home.
   · A walk home that could not finish is not tried again from here; the stuck clock has it. */
function dogDone(cr,tk,now){
  if(tk.type==="home"||cr.task||cr.follow)return;
  if(Math.abs(cr.x-cr.home[0])+Math.abs(cr.y-cr.home[1])<=critReach(cr))return;
  if(cr.world!==world){dogPut(cr,dogHomeSpot(cr));return;}
  cr.task={type:"home",wait:cr.next};}
/* ---------- a dog must never stay stuck: the stuck clock ----------
   Whatever else leaves him somewhere he cannot wander from — told to Sit in the middle of the course, a
   wall where there was none, a walk home cut off — a dog who tried to step and could not, and has not
   managed a single step for DOG_STUCK while free (no job, not told to hold, not following you, you in
   the room), walks home; with no way home on foot, he is simply there.
   DOG_STUCK IS MEASURED, not chosen: a free dog with room steps every 0.9 s (median), 99 in 100 of his
   pauses are under 5.7 s, and the longest in eight simulated hours (26,000 pauses, two places, eight
   seeds) was 11.6 s — a nap and then some sitting. Twelve seconds is past all of it, so by the time this
   acts he has stood still longer than a healthy dog ever does. It never asks about a resting dog at all:
   it runs only when every step he tried was refused. test/engine.smoke.js measures the rhythm again on
   every run (grep `DOG RHYTHM`).
   Where he reappears is his own spot, or the nearest free tile to it: never your tile, never a wall or a
   person, never the tram's way while a car is on it, never a door, never on another animal. */
const DOG_STUCK=12000;
/* MAY THIS DOG BE PUT DOWN HERE — on the map, not a wall or a hole, not your tile while you are in his room, not the
   tram's way while a car is on it, not a door, not another animal's tile. Lifted out of dogHomeSpot word for word
   (mq-v235), so the one answer there is to "where may a dog be set down" — home after he is stuck, or wherever a dog
   that left the ground comes down — is asked in one place. */
function dogCanStand(cr,x,y){const w=WORLDS[cr.world];if(!w)return false;
  return x>=0&&y>=0&&x<w.W&&y<w.H&&!SOLID.has(w.grid[y][x])&&w.grid[y][x]!=="N"
    &&!(world===cr.world&&x===px&&y===py)&&!troDanger(cr.world,x,y)&&!portalAt(cr.world,x,y)
    &&!CRIT.some(c=>c!==cr&&c.world===cr.world&&c.x===x&&c.y===y)&&!gearShut(cr.world,x,y);}
function dogHomeSpot(cr){
  const w=WORLDS[cr.world];if(!w)return null;const hx=cr.home[0],hy=cr.home[1];
  for(let r=0,R=Math.min(critReach(cr),w.W+w.H);r<=R;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)
    if(Math.abs(dx)+Math.abs(dy)===r&&dogCanStand(cr,hx+dx,hy+dy))return[hx+dx,hy+dy];
  return null;}
function dogPut(cr,s){if(!s)return false;
  cr.x=s[0];cr.y=s[1];cr.fx=s[0];cr.fy=s[1];cr.moving=false;cr.mt=0;cr.sit=false;cr.layT=0;return true;}
function dogUnstick(cr,now){
  if(cr.x===cr.home[0]&&cr.y===cr.home[1])return false;      /* he is home: whatever hems him in is standing round him, and moves */
  if(bfsStep(cr,cr.home[0],cr.home[1])){cr.task={type:"home"};return true;}   /* a way home on foot: he walks it */
  const s=dogHomeSpot(cr);
  if(!s||(s[0]===cr.x&&s[1]===cr.y)||!dogPut(cr,s))return false;
  cr.stepT=now;cr.next=now+600;return true;}
/* The agility course is whatever gear the park's own map lays down: every tile whose kind is
   "gear", in the order you read the map. Meridian's row 8 reads 3.4.5, so its dog runs hurdle,
   tunnel, weave, the course it always ran. Until 2026-09-29 the course was those three coordinates,
   written here, and every park's dog ran Meridian's course, across bare grass in a park that has no
   gear and off the map in a room smaller than Meridian's park. Read from `rows`, the map as drawn,
   not `grid`, where a person standing on the hurdle is stamped "N": somebody standing on a piece
   does not take it off the course. Asked at every whim and never cached, so a map changed while the
   game runs is the map the dog runs. */
function agilityCourse(wid){const w=WORLDS[wid],wp=[];if(!w)return wp;
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++)if((TILES[w.rows[y][x]]||{}).kind==="gear")wp.push([x,y]);
  return wp;}
/* ---------- THE COURSE AS A LINE, and what a dog does on each piece of it (mq-v232) ----------
   The owner asked for the dog agility course to be fixed too, shaped and beautified. Until now the
   pieces were pictures that turned with the camera and the dog ran the course along the ground — along the
   hurdle's bar, over a picture of an arch, past the poles. The plan it was built to: each piece TURNED TO THE
   LINE the dog runs (the hurdle's bar across it, the tunnel's bore and the row of poles along it), keeping the
   one straight run the map already lays; the dog hops the bar, goes through the tunnel, weaves the poles.
   GEARROLE is the engine reading its own three gear letters, in the open like SHAPEBIND: which is the jump,
   which the tube, which the poles. A gear letter a pack invents gets the course and the line and none of these
   motions — a piece the engine does not know is run straight across, as every piece was before. */
/* (GEARROLE itself is written beside PETWAY, near the top of this file, because where a person may stand asks it first.) */
/* THE LINE THROUGH PIECE i: from the piece before it to the piece after it, on the stronger axis — quarter turns
   only, because that is all the camera rests on. A course of one piece runs east-west. The shapes turn by this
   (engine/shapes.js, grep `runTurn`) and the dog takes each piece by it, so the two cannot disagree. */
const gearLineOf=(wp,i)=>{const a=wp[i-1]||wp[i],b=wp[i+1]||wp[i];if(!a||!b)return [1,0];
  const dx=b[0]-a[0],dy=b[1]-a[1];if(!dx&&!dy)return [1,0];
  return Math.abs(dx)>=Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];};
function gearLine(wid,x,y){if(wid==null)wid=world;   /* null: the world you are in, which is the one the 3D camera builds */
  const wp=agilityCourse(wid);return gearLineOf(wp,wp.findIndex(p=>p[0]===x&&p[1]===y));}
/* the tile beside piece i along its line: s=-1 its run-up, s=+1 the far side he comes out on. Null where a dog
   cannot stand — off the map, a solid, somebody standing there, a door — and he then takes the piece as he can. */
function gearSide(wid,wp,i,s){const w=WORLDS[wid],p=wp[i];if(!w||!p)return null;
  const L=gearLineOf(wp,i),x=p[0]+s*L[0],y=p[1]+s*L[1];
  if(x<0||y<0||x>=w.W||y>=w.H||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N"||portalAt(wid,x,y))return null;
  return [x,y];}
/* ---------- THE COURSE HAS A LIFE OF ITS OWN (mq-v292; the owner's confirmed goal of 2026-11-21 on the agility course) ----------
   Four things, each taken by a world on its own in one list in its config, `const COURSETAKE=["pace","poles","tunnel","bar"];`
   (courseOn, beside PETWAY). A world that says nothing has none of them: the same course, the same pictures, and not one
   more number rolled.
     pace   — a dog may take the course slower. His pace is drawn ONCE, the first time he runs, and kept: a step on a run
              takes from 1.0 to 1.5 times what it took (paceOf). A named dog's is kept with the park's picks
              (parkPrefs.pace), cleaned where it is read (paceClean), so he is the same dog on every visit.
     poles  — four poles in the square where there were six, in the 3D set and the flat drawing alike (gearWeave); each
              pole leans a little away from a dog as he passes it (gearLean); and the square is CLOSED TO DOGS off a run:
              they go round it, and on a run they come into it along its line only and weave (gearStep). The person
              you steer walks there as before.
     tunnel — a tube has two open ends and a wall all the way round: an animal steps into it, and out of it, along its
              line only, so nothing crosses it through its side (gearStep); and no person steps into it (shutToPeople).
     bar    — a jump fails sometimes: as he clears it, about 1 jump in 6, the bar falls off (rolled in his run, dogStep,
              after every roll the run already took; never in a painter). A fallen bar is that hurdle's own state in
              that world (GEARBARS, in memory, not saved), drawn lying on the ground by every camera the moment it falls;
              the dog who knocked it finishes his hop, and while it is down the dogs after him run between the posts
              without a hop (gearPose); and it is set back when you walk into the hurdle's square or press toward it
              from beside it, whether or not the step is then taken (gearBarTouch, asked by tryStep), and every fallen
              bar of a world is set back when you come back into that world from another (gearBarsHome).
   Confirmed as built (mq-v292; the owner's confirmed answers of 2026-11-21 on the agility course). Cats, birds and every
   animal but a dog still walk through the poles' square; nothing crosses the tunnel through its side, the butterfly and
   the hummingbird included; the flat cameras' lean is as small as it is.
   THE NUMBERS are one table, the engine's, below, and no world replaces them (mq-v292; the owner's confirmed answer of
   2026-11-21 on the agility course). A world may not widen his numbers: pace, poles.n and fall are what was asked for, exactly, and the poles'
   spacing (gap) and their lean were confirmed as built that evening; the weave's side step (sway) and how near a dog must
   be to move a pole (reach) are the engine's design, to be looked at in play. A world takes the parts or leaves them; it
   does not take them with other numbers. */
const COURSELIFE_DEF=Object.freeze({pace:Object.freeze([1,1.5]),poles:Object.freeze({n:4,gap:0.26,sway:0.1,lean:0.07,reach:0.16}),fall:1/6});
const COURSENUM=COURSELIFE_DEF;   /* the one table the course reads */
/* which piece a letter is on this map: the engine's role for it, where the pack lays that letter as gear */
const gearRoleOf=g=>(TILES[g]||{}).kind==="gear"?GEARROLE[g]:undefined;
/* WHO IS ASKING, for the gear's two rules about steps: a dog on a run, a dog, or anything else that walks */
const gearWho=cr=>isDog(cr)?(cr.task&&cr.task.type==="run"?"run":"dog"):"any";
/* MAY THIS STEP BE TAKEN, from one square to the one beside it — the gear's own answer, asked by every animal's step
   (critFree, taskFree, the street animals) and by the way-finders (bfsStep, dogReach). True everywhere in a world that
   takes neither the tunnel nor the poles, and everywhere off the gear.
     · a TUNNEL, at either end of the step: only along its line, in at a mouth or out of one. Nothing crosses its side.
     · the POLES, stepped INTO by a dog: only on a run, and only along their line. Stepping OUT is always free, so a
       dog who finds himself among them (told to sit halfway down, say) walks off. */
function gearStep(wid,x0,y0,x1,y1,who){
  const tun=courseOn("tunnel"),pol=courseOn("poles");if(!tun&&!pol)return true;
  const w=WORLDS[wid];if(!w)return true;
  const r0=gearRoleOf(w.rows[y0]&&w.rows[y0][x0]),r1=gearRoleOf(w.rows[y1]&&w.rows[y1][x1]);
  if(!r0&&!r1)return true;
  const along=(x,y)=>{const L=gearLine(wid,x,y);return (x1!==x0)===(L[0]!==0)&&(y1!==y0)===(L[1]!==0);};
  if(tun&&((r0==="tunnel"&&!along(x0,y0))||(r1==="tunnel"&&!along(x1,y1))))return false;
  if(pol&&r1==="weave"&&who!=="any")return who==="run"&&along(x1,y1);
  return true;}
/* a square a dog may not be set down on: the poles, where a world takes them (dogCanStand) */
const gearShut=(wid,x,y)=>{const w=WORLDS[wid];return !!w&&courseOn("poles")&&gearRoleOf(w.rows[y]&&w.rows[y][x])==="weave";};
/* THE FALLEN BARS: which hurdles' bars lie on the ground, by world and square. In memory only: a page opened again has
   every bar in its cups, and so does a world you come back into (gearBarsHome). The shape and the flat drawing read gearBarDown; a change builds that one square again in the
   3D camera where it is the place being shown (t3Reshape, as a kitchen door's swing does). */
const GEARBARS=new Set();
function gearBarDown(wid,x,y){if(wid==null)wid=world;return GEARBARS.has(wid+"|"+x+","+y);}
/* ...AND NOT ONE ROLL OF THE GAME FOR IT: the 3D library names every piece it makes with numbers it takes from Math.random,
   and a pole that leans is stood again many times a second. Since the game's own dice (engine/dice.js) no roll of the game
   comes from Math.random, so the library takes what it likes and moves nothing the game decides. (Until then a small
   generator here lent the library its numbers while gear was built again, some 370 of them a pass.) */
function gearReshape(wid,x,y){if(wid!==world||typeof t3Reshape!=="function"||typeof T3!=="object"||!T3||String(T3.builtKey||"").indexOf(world+"|")!==0)return false;
  try{return !!t3Reshape(x,y);}catch(e){return false;}}
/* a bar falls or is set back seldom, so where the 3D camera is not standing this place just now (a flat camera is up, say)
   everything it has built is simply marked stale, as a kicked cone does, and it builds the place afresh when next shown */
function gearBarSet(wid,x,y,down){const k=wid+"|"+x+","+y;if(GEARBARS.has(k)===!!down)return false;
  if(down)GEARBARS.add(k);else GEARBARS.delete(k);
  if(!gearReshape(wid,x,y)&&typeof t3Invalidate==="function")t3Invalidate();return true;}
/* you touch it, or bump into it, and it is back in its cups: asked of the square a step is pressed toward (tryStep),
   whether or not the step is then taken. True when a bar was set back. */
function gearBarTouch(wid,x,y){return courseOn("bar")&&gearBarDown(wid,x,y)&&gearBarSet(wid,x,y,false);}
/* ...AND EVERY FALLEN BAR IN A PLACE IS BACK IN ITS CUPS WHEN YOU COME BACK INTO IT (mq-v292; the owner's confirmed answer of
   2026-11-21 on the fallen bar). Asked as you arrive in a world (worldArrived, and the leash's way into the park),
   with the world you came from: from another world, every bar of this one goes up; a change that leaves you in the same
   world (a door within it) changes nothing. Still in memory only, as GEARBARS is: nothing about a bar is saved. True when a
   bar was set back. */
function gearBarsHome(fromW){if(fromW===world)return false;const pre=world+"|";let any=false;
  [...GEARBARS].forEach(k=>{if(k.indexOf(pre)!==0)return;const c=k.slice(pre.length).split(",");if(gearBarSet(world,+c[0],+c[1],false))any=true;});
  return any;}
/* HIS PACE ON THE COURSE: how many times today's time a step of his run takes. One draw from the table's range (r, a
   number from 0 to 1, may be handed in so a check can hold it still), kept to two places; asked only from his run
   (dogStep), never by a painter. 1, and nothing drawn or kept, where the world does not take it. */
const paceOk=v=>typeof v==="number"&&isFinite(v)&&v>=COURSENUM.pace[0]&&v<=COURSENUM.pace[1];
function paceDraw(r){const a=COURSENUM.pace[0],b=COURSENUM.pace[1];
  return Math.round((a+(b-a)*(typeof r==="number"&&r>=0&&r<1?r:DICE.roll("dog")))*100)/100;}
/* the kept paces, cleaned where they are read: a name of at most 40 letters and a number inside the table's range, in a map with no prototype */
function paceClean(o){const m=Object.create(null);if(o&&typeof o==="object"&&!Array.isArray(o))
  Object.keys(o).slice(0,64).forEach(k=>{const v=o[k];if(typeof k==="string"&&k.length<=40&&paceOk(v))m[k]=v;});return m;}
function paceOf(cr){if(!isDog(cr)||!courseOn("pace"))return 1;
  if(paceOk(cr.pace))return cr.pace;
  const kept=cr.name&&parkPrefs.pace?parkPrefs.pace[cr.name]:undefined;
  cr.pace=paceOk(kept)?kept:paceDraw();
  if(cr.name&&cr.name.length<=40&&kept!==cr.pace){if(!parkPrefs.pace)parkPrefs.pace=Object.create(null);parkPrefs.pace[cr.name]=cr.pace;parkPersist();}
  return cr.pace;}
/* THE WEAVE, one set of numbers in two hands: the shape stands its poles by it and the dog weaves round them by it.
   SIX POLES, decided in the mock (2026-10-03, Meridian's park rendered at both quarter turns): real sets are six or
   twelve, and with an even count the middle of the tile — where a run pauses a frame at every piece — is a gap the
   dog crosses the line in. With five, the middle is a pole, and he would stand inside it for that frame. */
const GEARWEAVE={n:6,gap:0.16,sway:0.1};
/* the set this world stands: four, wider apart, where it takes the poles (COURSENUM.poles); the six above where it does not */
const gearWeave=()=>courseOn("poles")?COURSENUM.poles:GEARWEAVE;
/* HOW FAR POLE k LEANS, THIS INSTANT (the poles sway a little to the side as a dog goes through them): tiles its top
   has moved across the line, 0 with nobody passing. k counts the poles along the set's own length as its shape builds
   them, and the answer is toward the shape's own far side, so the 3D set and the flat drawing ask one question. Read
   off where the dogs on a run are drawn this frame and nothing else: no clock, no roll. Each dog within `reach` of the
   pole along the line pushes it away from the side he passes it on, most as he is level with it. */
function gearLean(wid,x,y,k){if(!courseOn("poles"))return 0;if(wid==null)wid=world;
  const G=gearWeave();if(!(G.lean>0)||!(G.sway>0))return 0;
  const L=gearLine(wid,x,y),f=L[0]-L[1],pu=(k-(G.n-1)/2)*G.gap*f;let lean=0;
  for(const c of CRIT){if(c.world!==wid||!c.task||c.task.type!=="run"||!isDog(c)||Math.round(c.fx)!==x||Math.round(c.fy)!==y)continue;
    const ox=c.fx-x,oy=c.fy-y,u=ox*L[0]+oy*L[1],v=-ox*L[1]+oy*L[0],d=Math.abs(u-pu);if(d>=G.reach)continue;
    const near=Math.cos(Math.PI/2*d/G.reach);lean-=v/G.sway*G.lean*near*near;}
  return Math.max(-G.lean,Math.min(G.lean,lean))*f;}
/* ...and the 3D camera stands the set again when a pole has moved (the flat cameras draw it afresh every frame). Asked
   once a frame by the step loop, and it reads the map only while a dog is on a run here or the 3D camera last stood a
   set here leaning. GEARLEANT remembers, by place, how the 3D camera last stood a set that was not upright; it is
   written only when the set really was stood again, so a place you walk out of while a dog is among its poles is put
   straight the next time the 3D camera shows it. */
const GEARLEANT=new Map();
function gearLive(){if(!courseOn("poles"))return;
  let due=CRIT.some(c=>c.world===world&&c.task&&c.task.type==="run"&&isDog(c));
  if(!due)for(const k of GEARLEANT.keys())if(k.indexOf(world+"|")===0){due=true;break;}
  const w=WORLDS[world],G=gearWeave();if(!due||!w)return;
  agilityCourse(world).forEach(p=>{if(gearRoleOf(w.rows[p[1]][p[0]])!=="weave")return;
    let sig="";for(let k=0;k<G.n;k++)sig+=Math.round(gearLean(world,p[0],p[1],k)/G.lean*8)+",";
    const key=world+"|"+p[0]+","+p[1],now=/[1-9]/.test(sig)?sig:"";
    if((GEARLEANT.get(key)||"")===now||!gearReshape(world,p[0],p[1]))return;
    if(now)GEARLEANT.set(key,now);else GEARLEANT.delete(key);});}
/* THE HOP IS THE PIGEON'S (pigUpdate: a sine arc, the height is the tell), at a dog's height and over one tile: up
   from the run-up edge, the top over the bar, down to the landing edge. DOGHOP is px on his card — 0.40 of a tile at
   T3PERSON 0.92, over a bar the hurdle carries at 0.30 (10.4 px at his size). The guard reads both from what ships:
   his painter's feet and the built bar. */
const hopArc=(k,top)=>top*Math.sin(Math.PI*k);
const DOGHOP=14;
/* WHERE A DOG IS ON A PIECE, AND WHAT IT DOES TO HIM — read by his painters (hop, hid) and by his step (side):
     hid  — inside the tunnel's tube, along its line: it is shut overhead, so nothing of him is drawn until he
            comes out of a mouth. True for any animal in there, on a run or not: a tube hides what is in it.
     hop  — on a run, across a hurdle along its line: px he is lifted (the shadow stays on the ground).
     side — on a run, through the weave poles: tiles off their line, the first pole at his left shoulder, then
            the line crossed between every pair, the way a dog is taught to weave.
   Off the course it answers nothing, so every animal anywhere else is drawn and stepped exactly as before. */
function gearPose(cr){const P={hop:0,hid:false,side:0};
  const w=WORLDS[cr.world];if(!w)return P;
  const tx=Math.round(cr.fx),ty=Math.round(cr.fy),g=w.rows[ty]&&w.rows[ty][tx],role=GEARROLE[g];
  if(!role||(TILES[g]||{}).kind!=="gear")return P;
  const L=gearLine(cr.world,tx,ty),ox=cr.fx-tx,oy=cr.fy-ty,u=ox*L[0]+oy*L[1],v=-ox*L[1]+oy*L[0];
  if(role==="tunnel"){P.hid=Math.abs(u)<0.47&&Math.abs(v)<0.25;return P;}
  if(!cr.task||cr.task.type!=="run")return P;
  /* a bar on the ground is run across, between the posts, with no hop; the one who knocked it off is still in the air over it */
  if(role==="hurdle"){if(courseOn("bar")&&gearBarDown(cr.world,tx,ty)&&cr.task.over!==tx+","+ty)return P;
    if(Math.abs(v)<0.02)P.hop=hopArc(u+0.5,DOGHOP);return P;}
  const G=gearWeave(),p0=-(G.n-1)/2*G.gap,edge=-p0;
  const env=Math.abs(u)<=edge?1:Math.max(0,Math.sin(Math.PI/2*(0.5-Math.abs(u))/(0.5-edge)));   /* eased in and out at the tile's edges */
  P.side=G.sway*Math.cos(Math.PI*(u-p0)/G.gap)*env;
  return P;}
/* the weave's side step, laid onto where he is drawn: across the line, never along it, so where he IS (x,y) and
   how far along he has come never move — only which side of a pole he passes */
function gearSway(cr){const s=gearPose(cr).side;if(!s)return;
  const L=gearLine(cr.world,Math.round(cr.fx),Math.round(cr.fy));cr.fx+=-L[1]*s;cr.fy+=L[0]*s;}
/* WHERE AN ANIMAL'S BODY AND HEAD ARE IN THIS POSE (mq-v234) — px on its card, down positive. ONE answer, read by the
   animal's own painter AND by the alebrije layer drawn over it (wildDraw), so nothing an animal wears is left where it
   stood. Until mq-v234 the painters moved the body themselves — the hurdle's hop, the lie-down, the howl, the pigeon's
   lift and peck, the hover of the hummingbird and the butterfly — and the layer stayed at the standing pose: over the
   hurdle the wings hung under his feet, lying down the colour round his eye sat on his brow, inside the tunnel his
   wings showed where the tube hid him.
     hid  — nothing of him is drawn (inside the agility tunnel)
     lift — the whole animal up off where it stands; its shadow stays down
     drop — the body lowered (lying down; curled up, `curl`, where the breed names it: his card is then a shape of its own,
            dogCurlCard, and this is how far down what he wears rides, and where the ground under him is)
     nod  — the head alone, on top of the body (the howl lifts it, the peck lowers it, the parrot's bob)
     body, head — what the layer reads: drop − lift, and drop + nod − lift
   An animal or a pose not named here answers zeros, which is where it has always been drawn. */
const POSEPX={beagle:{lay:3,curl:3,howl:-3,sniff:3},lab:{lay:3,curl:3,howl:-3,sniff:3},chi:{lay:2,curl:3,howl:-2.5,sniff:2},aussie:{lay:3,curl:3,howl:-3,sniff:3},pigeon:{peck:2.2}};
/* A DOG'S POSE, ALL OF IT, IN ONE PLACE (mq-v235). Everything the dog program's painters decide about how a dog is held
   this instant, read off his state and two clocks — nw, the world's own clock (wNow), for how long a whim lasts (layT, howlT…), and
   t, Date.now(), for the idle wag and the digging paws — both passable, so a test can hold them still. The 2D painters
   read nothing else about his pose, bodyRide reads it for what he wears, and a body in another camera will read the
   same answer instead of deciding it a third time. Lifted out of the three painters with nothing changed.
     hid, lift, side — the agility course (gearPose): inside the tunnel, over the bar, through the poles
     sit, lay, howl, dig, happy, love — the whims and the commands, as his painters always read them
     sniff — his nose to the ground (mq-v287, a step of his routines): standing only, so a sit, a nap or a song wins over it;
             on his card it is his head lowered by the breed's `sniff` px and bobbing a little, through `nod`
     curl — curled up asleep (mq-v290, dogCurl below): a way of lying down, so `lay` is true with it and anything that reads
            only `lay` still has him lying; his eyes are shut and his tail does not move at all; a song, a happy wag or
            his love shown is never curled, and once one of them has come during a nap he does not curl up again in it;
            a cat curled up (catPoseNow's "curl", the curl's second version) is curled and lying too, and not sitting
     ver — which version of the curl, curled up (a place in the list curlVersions answers, CURLVERSIONS): the one picked
            when his nap began and kept on his record (cr.curlV), cleaned here; 0 when he is not curled
     held — the one word for how his whole body is held: "stand", "sit", "lay" or "curl", lying beating sitting as on his
            card. A body in another camera draws only the words it knows and hands any other back to his card
            (dogBodyWants, engine/engine3d.js), so a way of holding himself added here is never drawn as standing
     drop, nod — the body lowered and the head moved, px on his card (POSEPX)
     wag — the tail's swing in px, calm or happy, at its own breed's pace (DOGWAG)
     face, heading, step — which way he faces on the card, the way his last step went, how far through a step he is */
const DOGWAG={beagle:[130,2.4,70,3.4],lab:[150,2,70,3.2],chi:[120,1.8,60,2.6],aussie:[110,1.4,55,2.2]}; /* ms a swing and px: calm, then happy. The aussie's calm wag is the office dog's bobbed tail as DOG always wagged it (mq-v295) */
/* LYING DOWN, HIS TAIL RESTS (mq-v287; the owner's confirmed goal of 2026-11-21 on the tail). It wags the whole time only
   while he is happy or shown he is loved; otherwise it lies still and gives a short wag now and then: WAGLIE.ms long, the
   next one WAGLIE.gap after the last, a time of its own each time. No dice are thrown here: his painters ask every frame,
   and a roll taken in a painter would move every roll the game makes. The gap comes off his own count of wags, so it is
   the same dog on the same clock every time, and a check can hold it still. tailWags answers whether this instant is
   inside one of those short wags */
const WAGLIE=Object.freeze({ms:1500,gap:Object.freeze([4000,8000])});
function tailWags(cr,t){let w=cr.tailW;
  if(!w||t>=w[0]+WAGLIE.ms||t<w[0]-WAGLIE.gap[1]){const n=w?w[1]+1:0,h=(Math.imul(n+1,2654435761)^Math.imul(((cr.x|0)*73+(cr.y|0)*151+17)|0,40503))>>>0;
    w=cr.tailW=[t+WAGLIE.gap[0]+h%(WAGLIE.gap[1]-WAGLIE.gap[0]),n];}
  return t>=w[0];}
function dogPose(cr,nw,t){if(nw===undefined)nw=wNow();if(t===undefined)t=Date.now();
  const cpose=catPoseNow(cr,nw),back=cpose==="back",greet=cpose==="greet",ccurl=cpose==="curl";   /* a cat's poses (mq-v299): on its back or curled up over every other way of holding itself; greeting, it stands over a sit or a groom of its own */
  const K=POSEPX[cr.kind]||{},W=DOGWAG[cr.kind]||DOGWAG.beagle,gp=gearPose(cr),lay=cr.layT>nw||ccurl,howl=cr.howlT>nw,happy=cr.happyT>nw,   /* a cat curled up is lying down, as a curled dog is */
    sniff=cr.sniffT>nw&&!cr.sit&&!lay&&!howl&&!(cr.digT>nw);
  const love=cr.loveT>nw,curl=ccurl||(lay&&!howl&&!happy&&!love&&(typeof cr.curlT==="number"?cr.curlT===cr.layT:cr.curlT===dogCurlMark(cr))),   /* the mark on this one nap, and nothing has woken him since (dogCurl); no dice here */
    rests=curl||(lay&&!happy&&!love&&!tailWags(cr,t));   /* lying down and neither happy nor loved, his tail lies still between its short wags; curled up, it does not wag at all */
  const groom=CATK.has(cr.kind)&&!back&&!ccurl&&!greet&&(cr.groomT>nw||catAway(cr,nw)),stretch=CATK.has(cr.kind)&&!back&&!ccurl&&cr.stretchT>nw,stretchLeft=stretch?cr.stretchT-nw:0;   /* a cat's groom and its greeting stretch (mq-v296); no dog has either */
  return {t,hid:gp.hid,lift:gp.hop,side:gp.side,sit:back||(!greet&&!ccurl&&(!!cr.sit||groom)),lay,curl,groom,stretch,stretchLeft,greet,held:back?"back":curl?"curl":lay?"lay":groom?"groom":cr.sit&&!greet?"sit":"stand",ver:curl?curlVersionOf(cr):0,howl,dig:cr.digT>nw,happy,love,sniff,
    drop:lay?(curl&&K.curl!==undefined?K.curl:K.lay||0):0,nod:howl?(K.howl||0):sniff?(K.sniff||0)+Math.sin(t/110)*0.5:0,wag:rests||back?0:Math.sin(t/(happy?W[2]:W[0]))*(happy?W[3]:W[1]),   /* asleep on its back, its tail lies still */
    face:cr.face,heading:[cr.dx||0,cr.dy||0],step:cr.moving?(cr.mt||0):null};}
function bodyRide(kind,a){const R={hid:false,lay:false,howl:false,lift:0,drop:0,nod:0,body:0,head:0},K=POSEPX[kind]||{};
  if(a&&DOGK.has(kind)){const D=dogPose(a);R.hid=D.hid;R.lift=D.lift;R.lay=D.lay;R.howl=D.howl;R.drop=D.drop;R.nod=D.nod;if(D.curl){R.curl=true;R.curlV=D.ver;}}
  else if(a&&kind==="pigeon"){R.lift=a.hop||0;R.nod=a.peck||(birdAway(a)&&Math.sin(Date.now()/230)>0.2)?K.peck:0;}   /* not yet met, she pecks on her own (mq-v297) */
  else if(kind==="colibri")R.lift=-Math.sin(Date.now()/160)*1.6;                        /* the hover */
  else if(a&&kind==="butterfly")R.lift=-Math.sin(Date.now()/300+a.home[0])*2.5;         /* the bob */
  else if(kind==="loro"){R.nod=Math.sin(Date.now()/280)*1.1;                            /* the head bobs on the perch; the tail does not */
    /* PREENING (mq-v297; the owner's confirmed goal of 2026-11-23 on the birds): while a parrot you have not met is turned away, he
       preens, his head right round over his back and his bill working in his wing (0 to 1, no dice: the clock alone) */
    if(a&&loroAway(a,wNow()))R.preen=0.62+0.38*Math.abs(Math.sin(Date.now()/520));}
  R.body=R.drop-R.lift;R.head=R.drop+R.nod-R.lift;return R;}
/* CURLED UP ASLEEP (mq-v290; the owner's confirmed goal of 2026-11-21 on the curled-up pose). One more way a dog lies
   down: curled round, his nose to his tail, asleep. It shows in some of his naps (the free whim's nap) and some of the lazy
   routine's lie-downs, as often as CURLCHANCE_DEF says for his kind; a world may give its own CURLCHANCE.
   WHO HAS IT: a world turns it on kind by kind in its own CURLTAKE list ("dog"). A world that says nothing has none: no
   dog curls up, and not one more number is drawn than before.
   HOW IT IS KEPT: the curl is a mark on ONE nap (curlT, dogCurlMark): the time that nap ends, written beside it. So
   whatever ends the nap or starts another lie-down (a treat, his love, a command, a routine's next step, a job) ends the
   curl with it, at every place that does so today and at any place added later, with nothing to remember.
   WHAT WAKES HIM WAKES HIM FOR GOOD: a song, a happy wag or his love shown may come while the nap goes on (a dog may sing
   lying down). So the mark also holds how those three clocks stood when he curled up; once any of them has been set
   since, the mark no longer fits: he is awake for the rest of this nap, lying stretched out, and does not curl up again
   when the song or the wag is over. dogPose reads the mark; nothing is rolled there, and nothing is written there.
   A mark set by hand (a check, a picture) may be the nap's end alone, a number equal to layT: curled for that nap
   whenever he is not singing, happy or loved.
   THE ROLL is taken here, by the handler that starts the lie-down, AFTER the rolls it already takes, so those land
   where they always did. r, a number from 0 to 1, may be handed in so a check can hold it still.
   AFTER THE CURL'S ROLL, in this order and only for a lie-down that is curled (mq-v290; the owner's confirmed goal of
   2026-11-21 on the curled-up pose): the free whim's nap rolls how much longer it lasts (dogCurlLonger, CURLLONGER), and
   then the version of the curl is picked (dogCurlPick, CURLVERSIONS), which rolls nothing while there is one version.
   HOW OFTEN (CURLCHANCE_DEF): about half of his naps, his number; and 1 time in 3 the lazy routine's lie-down, the session's
   reading of his word that it happens only sometimes, which he confirmed as built in his goal of 2026-11-24 on the curl's second
   version (it was never his own number). Both versions of the curl share these chances and add none */
const CURLCHANCE_DEF=Object.freeze({dog:Object.freeze({nap:1/2,lazy:1/3})});
function curlOn(cr){const k=personaKind(cr);
  return !!k&&typeof CURLTAKE!=="undefined"&&Array.isArray(CURLTAKE)&&CURLTAKE.includes(k)&&Object.prototype.hasOwnProperty.call(CURLCHANCE_DEF,k);}
/* how often this dog curls up for this kind of lie-down ("nap", "lazy"), from 0 to 1: the world's own number where it gives
   a real one, the engine's otherwise; 0 where the world has not turned it on or the lie-down is not named */
function curlChance(cr,when){if(!curlOn(cr))return 0;
  const k=personaKind(cr),W=typeof CURLCHANCE!=="undefined"?CURLCHANCE:null,
    num=o=>o&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,when)&&typeof o[when]==="number"&&isFinite(o[when])?o[when]:null,
    own=num(W&&typeof W==="object"&&Object.prototype.hasOwnProperty.call(W,k)?W[k]:null),v=own===null?num(CURLCHANCE_DEF[k]):own;
  return v===null?0:Math.max(0,Math.min(1,v));}
/* he has just lain down (layT is set): does he curl up for it? Answers whether he did */
function dogCurlMark(cr){return cr.layT+"|"+(cr.howlT||0)+"|"+(cr.happyT||0)+"|"+(cr.loveT||0);}   /* this nap's end, and his song's, his happy wag's and his love's clocks as they stand */
function dogCurl(cr,when,r){const c=curlChance(cr,when);
  if(c>0&&(typeof r==="number"&&r>=0&&r<1?r:dogRoll(cr))<c){cr.curlT=dogCurlMark(cr);cr.curlV=0;return true;}
  if(cr.curlT)cr.curlT=0;return false;}
/* A CURLED NAP LASTS A LITTLE LONGER (mq-v290; the owner's confirmed goal of 2026-11-21 on the curled-up pose). To the nap's
   own 6 to 10 seconds (DOGTIME.lay) 0 to 5 seconds more are added, from one roll r from 0 to 1, shaped by his personality:
   an aloof dog leans toward the whole 5, an eager one toward none, a patient one sits in the middle, and a dog with no
   personality (a world that has not turned personalities on) gets the plain, even 0 to 5.
     most — the most added, in ms: 5000, his number
     lean — the shape of each personality's share of it, r to a share from 0 to 1: these shapes are the session's (eager
            r squared leans low, patient and none r itself, aloof 1 − (1 − r) squared leans high)
   Only a CURLED nap of his free whims gets it (dogWhim): a plain nap, and the lazy routine's lie-down, last as they did */
const CURLLONGER=Object.freeze({most:5000,lean:Object.freeze({eager:r=>r*r,patient:r=>r,aloof:r=>1-(1-r)*(1-r),none:r=>r})});
/* how much longer this dog's curled nap lasts, in ms: his personality's shape of one roll (r may be handed in for a check) */
function curlExtra(cr,r){const pe=personaOf(cr),L=CURLLONGER.lean,f=pe&&Object.prototype.hasOwnProperty.call(L,pe)?L[pe]:L.none,
    x=typeof r==="number"&&r>=0&&r<1?r:dogRoll(cr),s=+f(x);
  return (isFinite(s)?Math.max(0,Math.min(1,s)):0)*CURLLONGER.most;}
/* he has just curled up for a nap of his free whims: the nap is made longer, his next move waits for its end, and the mark
   is written again for the nap's new end. Answers the ms added */
function dogCurlLonger(cr,r){const x=curlExtra(cr,r);cr.layT+=x;cr.next=cr.layT;cr.curlT=dogCurlMark(cr);return x;}
/* A SONG AND A HOLE, EACH IN ONE PLACE (mq-v287): what a howl and a dig do to him and to the world around him, lifted out of
   the whim with nothing changed, so a step of a routine howls and digs exactly as a whim does. ms is how long the song lasts */
/* HOW LONG A POSE LASTS (mq-v287; the owner's confirmed goals of 2026-11-21 on the times of the poses and on the howl). Each
   pose's time is drawn from its own range, in ms, so no two are alike, and the same ranges hold in his free whims and in his
   routines. A howl's length is his breed's: a beagle is known for long songs, and the others keep a shorter one. And a beagle
   often sings when he is made happy (DOGGLADHOWL, the share of those times; a breed not named there does not). All tables:
   a study of what dogs really do changes numbers here and nothing else. */
const DOGTIME=Object.freeze({sniff:[3000,5000],dig:[2500,3500],happy:[3000,4000],sit:[4000,6000],lay:[6000,10000],normal:[1000,1500]});
const DOGHOWLTIME=Object.freeze({beagle:[2500,5000],other:[1200,2500]});
const DOGGLADHOWL=Object.freeze({beagle:1/3});
/* HOW EACH DOG SOUNDS (mq-v320; the owner's confirmed goal of 2026-12-05 on the dogs' voices): one row per kind, naming its voice
   (`howl` or `yip`, the singers in DOGSING) and that voice's numbers, so a later dog gets a voice of his own in one line here. A kind
   with no row howls. Times are in seconds from the moment he starts (`lead` after the sound is asked for), pitches in Hz.
   The howl's numbers are the ones the howl always had, moved here unchanged: a sawtooth through a 900 Hz low-pass, from 310 Hz up
   to 620 by 0.28 s, held to 0.55, down to 430 by 0.95, with a 5.5-a-second vibrato 12 Hz deep; its loudness rises to 0.15 by
   0.12 s, holds to 0.6 and fades out by 1.05; it stops at 1.15. The beagle, the lab and the Australian shepherd keep it.
   The chihuahua YAPS (mq-v322; the owner's confirmed goal of 2026-12-05 on the chihuahua's yaps): small barks in little groups
   with short pauses, for as long as he holds his singing pose, the last one over by the pose's end (dogSingYaps). Each yap is a
   breath of noise through a band-pass at a mouth-like resonance, mixed with a tone whose pitch jumps up and falls away, struck
   fast and gone quickly: a small dog's bark, not the clean square-wave beep (it sounded like a car alarm) it replaces. His row:
     lead   s before the first yap, after the sound is asked for
     len    s, one yap from its first sound to its last
     gap    s of quiet between two yaps of one group
     pause  s of quiet between two groups (longer than gap, so the groups are heard)
     groups yaps in each group, in turn, round and round (3, then 2, then 3…); with no pose to fill he sings the first group
     wave, bright   the tone's shape, and the Hz above which a low-pass takes its buzz off
     low, high, end   the tone's pitch in Hz at the yap's start, at its top and at its end
     top    the share of the yap by which the pitch has jumped to its top, before it falls away to `end`
     vary   how far each yap's pitches stray, up or down, as a share, so no two yaps in a group are the same
     mouth, q   the band-pass the noise goes through: its centre in Hz, and how narrow it is
     breath, tone   how loud the noise and the tone are, before the yap's own loudness
     peak, attack   the yap's loudness at its top, and the s it takes to get there; it then falls away to nothing by `len`
     most   s, the longest pose he fills (a pose read longer than this is sung as this long) */
const DOGHOWL=Object.freeze({voice:"howl",lead:0.05,wave:"sawtooth",bright:900,low:310,high:620,up:0.28,hold:0.55,end:430,down:0.95,
  wobble:5.5,wobbleHz:12,peak:0.15,attack:0.12,sustain:0.6,fade:1.05,stop:1.15});
const DOGVOICE=Object.freeze({beagle:DOGHOWL,lab:DOGHOWL,aussie:DOGHOWL,
  chi:Object.freeze({voice:"yap",lead:0.03,len:0.11,gap:0.06,pause:0.22,groups:Object.freeze([3,2]),wave:"sawtooth",bright:2400,low:620,high:980,end:470,
    top:0.22,vary:0.05,mouth:1800,q:2.2,breath:2.2,tone:0.4,peak:0.16,attack:0.005,most:6})});
/* one draw of a pose's time for this dog; r, a number from 0 to 1, may be handed in so a check can hold it still */
function dogTime(pose,cr,r){const k=pose==="howl"?(cr&&DOGHOWLTIME[cr.kind])||DOGHOWLTIME.other:DOGTIME[pose];
  return k?k[0]+(k[1]-k[0])*(typeof r==="number"&&r>=0&&r<1?r:DICE.roll("dog")):0;}
/* his happy wag, for its own time: answers when it ends, so what follows it can be timed by it */
function dogHappy(cr,now){cr.happyT=now+dogTime("happy",cr);return cr.happyT;}
/* made happy (a treat taken, a ball brought back, the course run), a dog whose breed is known for it sings about it, as
   often as DOGGLADHOWL says; a breed not named there draws nothing. r may be handed in for a check */
function dogGlad(cr,now,r){const c=DOGGLADHOWL[cr.kind]||0;
  if(c>0&&(typeof r==="number"&&r>=0&&r<1?r:DICE.roll("dog"))<c){dogHowl(cr,now);return true;}return false;}
const DOGDIGBAND=Object.freeze([0.90,0.97]);   /* the band of the whim's roll that is a hole: its width is the share of his free choices that dig */
function dogHowl(cr,now,ms){if(!(ms>0))ms=dogTime("howl",cr);cr.howlT=now+ms;cr.next=now+ms+700;
  if(cr.world===PL.park)PARK.h++;
  try{musHowl(cr);}catch(e){} /* his own song, in his own voice (DOGVOICE), when the sound is on */
  if(DICE.roll("dog")<0.5)toast("🐶 "+(T().howl||"AWOOOOO…"),1800);}
function dogDig(cr,now,ms){if(!(ms>0))ms=dogTime("dig",cr);cr.digT=now+ms;cr.next=now+ms+700; /* the rare nod to the puppy phase */
  if(cr.world===PL.park)PARK.d++;
  const hx=cr.x,hy=cr.y,hw=cr.world;
  setTimeout(()=>DECALS.push({world:hw,x:hx,y:hy,kind:"hole",until:wDate()+34000}),1400);}
function dogWhim(cr,now){ /* his own clock: mostly naps and songs. Digging was a
  puppy phase (canon) — it stays in the repertoire, barely. In the park:
  zoomies through its agility course, if it has one, and the ancient greeting between dogs. */
  const r=DICE.roll("dog")*(dogTidy(cr)?DOGDIGBAND[0]:1),park=cr.world===PL.park;   /* a tidy dog's one roll is laid over the whims below the hole's band, so the hole and the mess are never drawn (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog) */
  /* the cone (2026-09-04: the dog can even rip it). Checked before the rest of
     the repertoire so a cone right under his nose beats a nap — but it is one roll in twenty-five,
     so it stays a thing that happened once and not a thing he does. It comes back when you leave
     the room, like every other light prop. */
  if(typeof isLight==="function"&&DICE.roll("dog")<0.04){
    const near=[[1,0],[-1,0],[0,1],[0,-1],[0,0]]
      .map(d=>[cr.x+d[0],cr.y+d[1]])
      .find(q=>{const w=WORLDS[cr.world];
        return w&&w.grid[q[1]]&&isLight(w.grid[q[1]][q[0]]);});
    if(near){propSet(cr.world,near[0],near[1],".");
      cr.face=Math.sign(near[0]-cr.x)||cr.face;cr.sit=false;cr.layT=0;cr.next=dogHappy(cr,now)+400;
      if(cr.world===world)toast("🐶 "+(T().ripToast||"…"),2400);
      return;}}
  if(cr.friend&&cr.world===cr.friend.w){ /* beside the favorite person: mostly adoration */
    const f=(WORLDS[cr.world].npcs||[]).find(n=>n.key===cr.friend.key);
    if(f&&Math.abs(f.x-cr.x)+Math.abs(f.y-cr.y)<=2&&DICE.roll("dog")<0.4){
      cr.face=Math.sign(f.x-cr.x)||cr.face;cr.sit=true;cr.next=dogHappy(cr,now)+600;return;}}
  const other=park?CRIT.find(o=>o!==cr&&isDog(o)&&o.world===PL.park&&!o.task
    &&Math.abs(o.x-cr.x)+Math.abs(o.y-cr.y)<=7):null;
  /* THE ODDS: one band of the roll each, in this order: a nap, a song, the course, the greeting, a
     hole, and the other thing. Digging is canon: a puppy phase, kept to about 8% of what
     he does (canon round 2, 2026-09-01: "~8% of whims, was ~25%"; and on
     2026-09-29, the owner settled on about 8 percent).
     The course and the greeting only happen where they can, in a park with gear and with another dog
     near, and a band that cannot happen here PASSES QUIETLY: its roll never goes down the list. On
     2026-09-01 those two were slotted in above digging with their conditions in the else-if, so every
     roll they declined fell into the hole: away from the park he dug 22.5% of the time, and beside
     another dog 3.5%. One set of odds cannot land on exactly 8% in places where different whims
     apply, so digging is sized to sit between 7 and 9 in all of them; test/engine.smoke.js (grep
     `DIGS ABOUT 8%`) sweeps the roll in each place and prints the shares.
     Away from the park the course's roll goes to his own stick or a restaurant door, and the greeting's
     to a romp with somebody near (2026-09-29; see `more to do away from the park` below), and each
     passes in its turn when it cannot happen. */
  if(r<0.40){cr.layT=now+dogTime("lay",cr);cr.sit=false;cr.next=cr.layT;
    if(dogCurl(cr,"nap")){dogCurlLonger(cr);dogCurlPick(cr);}}   /* curled up for this nap, or not (mq-v290): its roll after the nap's own, and none where the world has not turned it on; curled, how much longer, then which version */
  else if(r<0.71)dogHowl(cr,now);
  else if(r<0.83){if(park){const wp=agilityCourse(cr.world);
    /* no gear, no course: the whim passes */
    if(wp.length){cr.task={type:"run",wp,i:0};cr.sit=false;cr.layT=0;}}
    else if(r<0.77)dogStick(cr,now);  /* away from the park the course's roll is his own stick... */
    else dogDoor(cr,now);}           /* ...or a restaurant door; either passes if it cannot happen here */
  else if(r<DOGDIGBAND[0]){if(other){ /* dogs being dogs: sniff, or a burst of chase; no other dog, it passes */
    if(DICE.roll("dog")<0.55)cr.task={type:"sniff",other};
    else{cr.task={type:"chase",other,until:now+4200};
      other.task={type:"flee",until:now+4200};other.sit=false;other.layT=0;
      if(DICE.roll("dog")<0.4)toast("🐶 "+(T().chaseToast||"!"),2200);}
    cr.sit=false;cr.layT=0;}
    else if(!park)dogRomp(cr,now);} /* away from the park the greeting's roll is a romp with somebody near */
  else if(r<DOGDIGBAND[1])dogDig(cr,now);
  else{DECALS.push({world:cr.world,x:cr.x,y:cr.y,kind:"poop",until:wDate()+45000});cr.next=now+3000;}
}
/* ---------- THE DOG'S IDLE ROUTINES (mq-v287) ----------
   The owner's confirmed goals of 2026-11-20, the rows on the idle routines in the private record. Each time a dog is idle and
   takes a whim, he first picks one of three MODES by chance:
     free    — the whim above (dogWhim), exactly as it has always been;
     curious — routine A, in order, a sniff, a hole, a happy wag, back to normal;
     lazy    — routine B, in order, a sit, a lie-down, a short howl, back to normal. Where the world has turned the
               curled-up pose on (CURLTAKE, mq-v290), its lie-down is curled up 1 time in 3 (the session's reading of
               his word that it happens only sometimes, confirmed as built on 2026-11-24);
               he uncurls to sing.
   A routine is a job like any other (cr.task, type "routine"), a list of steps in ROUTINES below, each a pose held for its
   own time. It starts from his normal stance and its last step is his normal stance, so any routine can follow any other.
   WHO HAS THEM: a world turns them on kind by kind in its own ROUTINETAKE list ("dog"); a world that says nothing has none,
   every idle whim goes straight to dogWhim, and not one more number is drawn than before.
   THE CHANCES ARE TABLES, NOT CODE, so a study of what dogs really do changes numbers here and nothing else:
     ROUTINECHANCE_DEF — how often each mode is picked, by kind, out of any total; a world may give its own ROUTINECHANCE;
     ROUTINETILT_DEF   — what a personality adds to or takes from those chances (an eager dog leans to the curious
                         routine, an aloof one to the lazy); a world may give its own ROUTINETILT; a dog with no
                         personality (a world that has not turned them on) is not tilted;
     DIGSHARE          — digging is canon, about 8% of what he does, here as a probability: of all his idle choices, the
                         share that include a hole. The free mode digs by its own band (DOGDIGBAND), so the curious
                         routine's hole is not certain: routineDigChance works out how often it must happen for the
                         total to come to DIGSHARE, for this dog's own chances, and when it does not happen he sniffs a
                         little longer (the step's `or`). How long each step lasts is its pose's own time (DOGTIME). With the engine's numbers: free 50% of choices digging 7 in
                         100, curious 25% digging 18 in 100, total 3.5% + 4.5% = 8%.
   A CHECK PINS A MODE in ROUTINEPIN: every idle then takes that mode, and a pinned routine takes every step's own pose
   (the hole included), so a check walks every pose in order. */
const ROUTINEMODES=Object.freeze(["free","curious","lazy"]);
const ROUTINES=Object.freeze({
  curious:Object.freeze([{pose:"sniff"},{pose:"dig",roll:"dig",or:{pose:"sniff",part:0.5}},{pose:"happy"},{pose:"normal"}]),
  lazy:Object.freeze([{pose:"sit"},{pose:"lay",curl:"lazy"},{pose:"howl",held:"lay",short:true},{pose:"normal"}])});
/* how long this step lasts for this dog: its pose's own time (dogTime); `part` is a share of it (the sniff that stands in for
   the hole is half a sniff), `short` draws from the lower half of the range (the lazy routine's howl is a short one) */
function routineTime(cr,st){return dogTime(st.pose,cr,st.short?dogRoll(cr)*0.5:undefined)*(typeof st.part==="number"?st.part:1);}
const ROUTINECHANCE_DEF=Object.freeze({dog:Object.freeze({free:50,curious:25,lazy:25})});
const ROUTINETILT_DEF=Object.freeze({dog:Object.freeze({eager:Object.freeze({curious:10,lazy:-10}),patient:Object.freeze({}),aloof:Object.freeze({curious:-10,lazy:10})})});
const DIGSHARE=0.08;
let ROUTINEPIN=null;
function routineOn(cr){const k=personaKind(cr);
  return !!k&&typeof ROUTINETAKE!=="undefined"&&Array.isArray(ROUTINETAKE)&&ROUTINETAKE.includes(k)&&Object.prototype.hasOwnProperty.call(ROUTINECHANCE_DEF,k);}
/* this dog's own chances, each a share from 0 to 1, the three adding to 1: the kind's, tilted by his personality, none below 0 */
function routineOdds(cr){const k=personaKind(cr),own=(o,def)=>o&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,k)&&o[k]&&typeof o[k]==="object"?o[k]:def[k],
    base=own(typeof ROUTINECHANCE!=="undefined"?ROUTINECHANCE:null,ROUTINECHANCE_DEF)||{},tilts=own(typeof ROUTINETILT!=="undefined"?ROUTINETILT:null,ROUTINETILT_DEF)||{},
    pe=personaOf(cr),tl=pe&&tilts[pe]&&typeof tilts[pe]==="object"?tilts[pe]:{},n={};let tot=0;
  ROUTINEMODES.forEach(m=>{n[m]=Math.max(0,(isFinite(+base[m])?+base[m]:0)+(isFinite(+tl[m])?+tl[m]:0));tot+=n[m];});
  if(!(tot>0))return {free:1,curious:0,lazy:0};
  ROUTINEMODES.forEach(m=>{n[m]/=tot;});return n;}
/* one draw of his mode; r, a number from 0 to 1, may be handed in so a check can hold it still */
function routineDraw(cr,r){if(ROUTINEMODES.includes(ROUTINEPIN))return ROUTINEPIN;
  const o=routineOdds(cr);let x=typeof r==="number"&&r>=0&&r<1?r:dogRoll(cr);
  for(const m of ROUTINEMODES){x-=o[m];if(x<0)return m;}return "free";}
/* how often the curious routine's hole happens, for this dog, so that DIGSHARE of all his idle choices include one */
function routineDigChance(cr){const o=routineOdds(cr);
  return o.curious>0?Math.max(0,Math.min(1,(DIGSHARE-o.free*(DOGDIGBAND[1]-DOGDIGBAND[0]))/o.curious)):0;}
/* his normal stance: on his feet, every pose's clock stopped. His wag and his hearts run out on their own */
function dogNormal(cr){cr.sit=false;cr.layT=0;cr.howlT=0;cr.digT=0;cr.sniffT=0;if(cr.curlT)cr.curlT=0;}
/* one step's pose, set on his record: the same clocks and the same words his whims and his commands set */
function routinePose(cr,st,now,ms){const p=st.pose;
  if(st.held==="lay")cr.layT=now+ms;else if(st.held==="sit")cr.sit=true;
  if(p==="sniff")cr.sniffT=now+ms;
  else if(p==="dig")dogDig(cr,now,ms);
  else if(p==="happy")cr.happyT=now+ms;
  else if(p==="sit")cr.sit=true;
  else if(p==="lay")cr.layT=now+ms;
  else if(p==="howl")dogHowl(cr,now,ms);}
/* the next step of his routine, or its end; dogStep calls it when the step before has run its time (tk.wait) */
function routineStep(cr,tk,now){const steps=ROUTINES[tk.id]||[];tk.i++;
  dogNormal(cr);
  if(tk.i>=steps.length){cr.task=null;cr.next=now+400+dogRoll(cr)*900;return;}
  let st=steps[tk.i];if(st.roll==="dig"&&!tk.dig)st=st.or||{pose:"normal",part:0};
  const ms=routineTime(cr,st);routinePose(cr,st,now,ms);
  if(st.curl&&dogCurl(cr,st.curl))dogCurlPick(cr);   /* a lie-down that may be curled up (mq-v290): its roll after the step's own; curled, which version */
  tk.pose=st.pose;tk.wait=now+ms;}
/* r, a number from 0 to 1, may be handed in for the hole's own roll */
function routineStart(cr,id,now,r){const steps=ROUTINES[id];if(!steps||!steps.length)return false;
  cr.task={type:"routine",id,i:-1,pose:"normal",dig:!dogTidy(cr)&&(ROUTINEPIN===id||(typeof r==="number"&&r>=0&&r<1?r:dogRoll(cr))<routineDigChance(cr))};   /* a tidy dog's hole is never rolled: he sniffs in its place (mq-v295) */
  routineStep(cr,cr.task,now);return true;}
/* a hand on him ends his routine at once (a treat, his love, a ball, a leash, a command): he is yours, standing, that instant */
function routineStop(cr){if(cr&&cr.task&&cr.task.type==="routine"){cr.task=null;dogNormal(cr);}}
/* a dog in a routine is not at a job: the ball and the leash are still offered */
function dogBusy(cr){return !!(cr&&cr.task&&cr.task.type!=="routine");}
/* WHAT AN IDLE DOG DOES NEXT: his mode, then the whim or the routine. Where routines are off this is dogWhim and nothing else */
function dogIdle(cr,now){const m=routineOn(cr)?routineDraw(cr):"free";
  if(m==="free"||!routineStart(cr,m,now))dogWhim(cr,now);}
/* ---------- more to do away from the park ----------
   Asked for on 2026-09-29: more to keep the dog busy — his own stick, other dog things, a romp after
   another character, a trip to the bed in the player's office, and a song at a restaurant door until
   a worker brings out a water bowl.
   Each fills a roll that used to pass away from the park (the course and the greeting cannot happen
   there), and each PASSES quietly when it cannot happen here: no room to throw a stick, no restaurant
   door he can reach, somebody already out on the step. So a nap, a song, a hole and the other thing
   keep exactly the share of his whims they had (test/engine.smoke.js, grep `DIGS ABOUT 8%`).
   DOGTHINGS is what he has thrown, carried or been given that is not the ball: it is drawn wherever
   the ball is drawn, in every camera, through drawDogThing. (DECALS, which only the flat cameras used to
   paint, are in every camera too now, through drawDecal — #267.) DOGVISIT is a person who stepped out
   to him: a copy of somebody who works there,
   standing on the step outside their own door, gone again on their own clock wherever you are. The
   clocks are the `now` the loop hands every update, never Date.now(), so a test can own them. */
const DOGTHINGS=[],DOGVISIT=[];
function dogSteps(cr,max){ /* how many steps every tile is from him on foot, out to `max`; -1 is further, or no way there */
  const w=WORLDS[cr.world],far=new Int16Array(w.W*w.H).fill(-1),q=[[cr.x,cr.y]];
  far[cr.y*w.W+cr.x]=0;
  while(q.length){const[cx,cy]=q.shift(),d0=far[cy*w.W+cx];if(d0>=max)continue;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=cx+dx,y=cy+dy;
      if(x<0||y<0||x>=w.W||y>=w.H||far[y*w.W+x]>=0||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N")continue;
      far[y*w.W+x]=d0+1;q.push([x,y]);}}
  return far;}
function dogStick(cr,now){ /* he finds a stick, flings it, and runs it down */
  if(DOGTHINGS.some(o=>o.dog===cr))return;
  /* three to five steps away BY WALKING, not as the crow flies: chosen by straight distance, the first
     one landed over La Obra's fence, four tiles off and seventeen steps round (looked at, 2026-09-29) */
  const w=WORLDS[cr.world],far=dogSteps(cr,5),opts=[];
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){const d=far[y*w.W+x];
    if(d>=3&&!portalAt(cr.world,x,y)&&!troDanger(cr.world,x,y))opts.push([x,y]);}
  if(!opts.length)return;                                    /* no room to throw: the whim passes */
  const[tx,ty]=opts[Math.floor(DICE.roll("dog")*opts.length)];
  const o={kind:"stick",world:cr.world,sx:cr.x,sy:cr.y,fx:cr.x,fy:cr.y,tx,ty,t:0,phase:"fly",dog:cr};
  DOGTHINGS.push(o);
  cr.task={type:"stick",phase:"go",o,hx:cr.x,hy:cr.y};cr.sit=false;cr.layT=0;cr.face=Math.sign(tx-cr.x)||cr.face;}
function dogRomp(cr,now){ /* the nearest person in reach, for a romp round their feet (the owner's ask: a dog chases another character) */
  /* near ON FOOT: within ten steps of their feet. By straight distance the first one picked a man behind
     a fence, three tiles off, and ran the long way round (looked at, 2026-09-29) */
  const w=WORLDS[cr.world],steps=dogSteps(cr,10);let best=null;
  (w.npcs||[]).forEach(n=>{if(String(n.key).indexOf("~bowl")===0)return; /* not somebody who only came out with water */
    let far=-1;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const x=n.x+dx,y=n.y+dy;
      if(x>=0&&y>=0&&x<w.W&&y<w.H){const d=steps[y*w.W+x];if(d>=0&&(far<0||d<far))far=d;}});
    if(far<0)return;
    if(!best||far<best.far)best={far,n};});
  if(!best)return;                                           /* nobody near: the whim passes */
  best.n.wnext=Math.max(best.n.wnext||0,now+2400);           /* from the moment he sets off, they stay put */
  cr.task={type:"romp",n:best.n,hops:4};cr.sit=false;cr.layT=0;}
function eateryWorker(e){ /* who comes out: the pack's `who`, or else the first person who works there */
  const inside=(e&&WORLDS[e.world]&&WORLDS[e.world].npcs)||[];
  return (e.who&&inside.find(n=>n.npc===e.who))||inside.find(n=>String(n.key).indexOf("~")!==0)||null;}
function eateryDoors(wid){ /* the steps outside every door in this world into a place the pack says serves food:
  every open tile beside the door, on either side of it. Not only where the way OUT lands you: La Cocina's
  lands you north of the building, the default 3D camera looks from the south, and a worker who came out on
  the far side of the building brought the water where nobody could see it (looked at, 2026-09-29). */
  const out=[],w=WORLDS[wid];if(!w)return out;
  (PL.eateries||[]).forEach(e=>{if(!e||!WORLDS[e.world])return;
    portalsOf(wid).forEach(({x,y,p})=>{if(p.to!==e.world)return;
      [[0,1],[0,-1],[1,0],[-1,0]].forEach(([dx,dy])=>{const sx=x+dx,sy=y+dy;
        if(sx<0||sy<0||sx>=w.W||sy>=w.H||SOLID.has(w.rows[sy][sx])||portalAt(wid,sx,sy))return;
        out.push({step:[sx,sy],door:[x,y],eat:e});});});});
  return out;}
function dogDoor(cr,now){ /* a restaurant he can reach: he goes and sings at its door */
  if(DOGVISIT.length)return;                                 /* somebody is already out on a step */
  const w=WORLDS[cr.world],rs=dogReach(cr,"dog");let best=null;
  eateryDoors(cr.world).forEach(d=>{[[-1,0],[1,0],[0,-1],[0,1]].forEach(([dx,dy])=>{
    const x=d.step[0]+dx,y=d.step[1]+dy;
    if(x<0||y<0||x>=w.W||y>=w.H||!rs[y*w.W+x]||portalAt(cr.world,x,y)||troDanger(cr.world,x,y))return;
    if(cr.world===world&&x===px&&y===py)return;
    const far=Math.abs(x-cr.x)+Math.abs(y-cr.y);
    if(!best||far<best.far)best={far,at:[x,y],step:d.step,eat:d.eat};});});
  if(!best)return;                                           /* no restaurant door he can reach: the whim passes */
  cr.task={type:"door",phase:"go",at:best.at,step:best.step,eat:best.eat};cr.sit=false;cr.layT=0;}
function bowlVisit(cr,tk,now){ /* whoever the pack says works there steps out onto the step, with water */
  const e=tk.eat,w=WORLDS[cr.world],[x,y]=tk.step,who=eateryWorker(e);
  if(!who||shutToPeople(w.grid[y][x])||w.grid[y][x]==="N"||(cr.world===world&&x===px&&y===py)
    ||CRIT.some(c=>c!==cr&&c.world===cr.world&&c.x===x&&c.y===y))return null;
  const key="~bowl"+(chillSeq++);
  w.npcs.push({key,npc:who.npc,x,y,fx:x,fy:y,hx:x,hy:y,q:[],still:true,mv:null,mt:0,wnext:0,face:Math.sign(cr.x-x)||1});
  NPCLOOK[key]=lookOf(who); /* her own clothes: a look keyed by map letter would not follow a new key (removeChill clears it) */
  w.grid[y][x]="N";
  DOGVISIT.push({key,until:now+3600});
  const b={kind:"bowl",world:cr.world,fx:x+(cr.x-x)*0.55,fy:y+(cr.y-y)*0.55,phase:"ground",show:now+900,until:now+30000};
  DOGTHINGS.push(b);
  if(cr.world===world){const L=T().bowlToast;
    toast("🥣 "+(typeof L==="function"?L(npcName(who.npc).split(" ·")[0],cr.name||""):(L||"💧")),2800);}
  return b;}
function dogThingsUpdate(dt,now){ /* the stick flies and rides in his mouth; bowls and sticks fade; visitors go back in */
  for(let i=DOGTHINGS.length-1;i>=0;i--){const o=DOGTHINGS[i];
    if(o.world!==world||(o.until&&now>o.until)){DOGTHINGS.splice(i,1);continue;} /* you left: it was never going to wait */
    if(o.phase==="fly"){o.t=Math.min(1,o.t+dt/480);o.fx=o.sx+(o.tx-o.sx)*o.t;o.fy=o.sy+(o.ty-o.sy)*o.t;if(o.t>=1)o.phase="ground";}
    else if(o.phase==="carried"){const d=o.dog;
      if(!d||!d.task||d.task.o!==o||d.world!==o.world){o.phase="ground";o.dog=null;o.until=now+4000;}
      else{o.fx=d.fx+0.28*d.face;o.fy=d.fy-0.12;}}
    if(o.phase==="ground"&&!o.until&&!(o.dog&&o.dog.task&&o.dog.task.o===o))o.until=now+4000; /* dropped, then forgotten */
    o.hidden=!!(o.show&&now<o.show);
    o.fade=o.until?Math.max(0,Math.min(1,(o.until-now)/1500)):1;
    o.drinking=!!(o.drinkUntil&&now<o.drinkUntil);o.ph=now;}
  for(let i=DOGVISIT.length-1;i>=0;i--)if(now>DOGVISIT[i].until){removeChill(DOGVISIT[i].key);DOGVISIT.splice(i,1);}
}
function ballUpdate(dt,now){
  if(!BALL)return;
  if(BALL.world!==world&&BALL.phase!=="carried"){BALL=null;return;} /* you left; the ball stays a memory */
  if(BALL.phase==="fly"){BALL.t+=dt/480;
    if(BALL.t>=1){BALL.t=1;BALL.fx=BALL.tx;BALL.fy=BALL.ty;BALL.phase="ground";
      const dog=BALL.dog;
      if(dog&&dog.world===world&&!dogBusy(dog)){routineStop(dog);
        if(fetchRoll(dog)){dog.task={type:"fetch",phase:"go"};dog.sit=false;dog.layT=0;dog.next=0;}
        else{dog.sit=true;dog.face=Math.sign(BALL.tx-dog.x)||dog.face;dog.next=now+2600;
          BALL.until=wDate()+6000;
          const L=T().fetchNo||[];if(L.length)toast("🐶 "+L[Math.floor(DICE.roll("dog")*L.length)],2600);}}
      else BALL.until=wDate()+6000;}
    else{BALL.fx=BALL.sx+(BALL.tx-BALL.sx)*BALL.t;BALL.fy=BALL.sy+(BALL.ty-BALL.sy)*BALL.t;}}
  else if(BALL.phase==="ground"&&BALL.until&&wDate()>BALL.until)BALL=null;
  else if(BALL.phase==="carried"&&BALL.dog){BALL.fx=BALL.dog.fx+0.28*BALL.dog.face;BALL.fy=BALL.dog.fy-0.12;}
}
function drawLeash(cr,camX,camY){ /* blue, like his collar — canon */
  const hx=fx*TS-camX+16,hy=fy*TS-camY+21;
  const dx=cr.fx*TS-camX+16,dy2=cr.fy*TS-camY+19;
  ctx.strokeStyle="#2E5FA8";ctx.lineWidth=1.6;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(hx,hy);
  ctx.quadraticCurveTo((hx+dx)/2,Math.max(hy,dy2)+7,dx,dy2);ctx.stroke();
}
function drawBall(g,sx,sy,phase,t){
  const arc=phase==="fly"?Math.sin(Math.PI*Math.min(1,t))*16:0;
  const cx=sx+16,cy=sy+20-arc;
  if(phase!=="carried"){g.fillStyle="rgba(0,0,0,.15)";g.beginPath();g.ellipse(cx,sy+24,3.4,1.4,0,0,7);g.fill();}
  g.fillStyle="#CBE04A";g.beginPath();g.arc(cx,cy,3.4,0,7);g.fill();
  g.strokeStyle="#F4F1EA";g.lineWidth=0.9;
  g.beginPath();g.arc(cx-1.4,cy,3.1,-1.1,1.1);g.stroke();
  g.beginPath();g.arc(cx+1.4,cy,3.1,Math.PI-1.1,Math.PI+1.1);g.stroke();
}
function drawDogThing(g,sx,sy,o){ /* the simplest honest drawing of each, for Pili to shape: a stick, a bowl of water */
  if(!o||o.hidden)return;
  const a=o.fade===undefined?1:o.fade;if(a<=0)return;
  g.globalAlpha=a;
  if(o.kind==="stick"){
    const arc=o.phase==="fly"?Math.sin(Math.PI*Math.min(1,o.t))*14:0,cx=sx+16,cy=sy+21-arc;
    if(o.phase!=="carried"){g.fillStyle="rgba(0,0,0,.15)";g.beginPath();g.ellipse(cx,sy+25,6,1.4,0,0,7);g.fill();}
    g.save();g.translate(cx,cy);g.rotate(o.phase==="carried"?0:o.phase==="fly"?o.t*6:0.35);
    g.fillStyle="#7A5230";g.fillRect(-7,-1.2,14,2.4);           /* the stick */
    g.fillStyle="#5E3E22";g.fillRect(-7,-1.2,2.4,2.4);g.fillRect(2,-4,1.3,3); /* the chewed end, a twig */
    g.restore();}
  else if(o.kind==="bowl"){const cx=sx+16,cy=sy+23;
    g.fillStyle="rgba(0,0,0,.15)";g.beginPath();g.ellipse(cx,cy+2.4,7.5,2,0,0,7);g.fill();
    g.fillStyle="#8C98A4";g.beginPath();g.ellipse(cx,cy,7,3.2,0,0,7);g.fill();      /* the steel bowl */
    g.fillStyle="#5FA8D8";g.beginPath();g.ellipse(cx,cy-0.4,5,2,0,0,7);g.fill();    /* the water */
    g.fillStyle="#DCEFFA";g.fillRect(cx-2.6,cy-1.3,2.2,0.8);                          /* a glint */
    if(o.drinking){const r=1+((o.ph||0)/180)%3.2;g.strokeStyle="#DCEFFA";g.lineWidth=0.6; /* he is lapping it up */
      g.beginPath();g.ellipse(cx+1,cy-0.4,r,r*0.4,0,0,7);g.stroke();}}
  g.globalAlpha=1;}
$("ball").addEventListener("click",()=>{
  if(BALL||!DOGK.has(petTarget)||!petCrit||dogBusy(petCrit))return;
  routineStop(petCrit);
  const w=CW(),rs=dogReach(petCrit,"dog"),opts=[];
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){
    const d=Math.abs(x-px)+Math.abs(y-py);
    if(d>=2&&d<=4&&rs[y*w.W+x])opts.push([x,y]);} /* only tiles the dog can reach */
  if(!opts.length){toast(T().ballNoRoom||"…",1800);return;}
  const [tx,ty]=opts[Math.floor(DICE.roll("ball")*opts.length)];
  BALL={world,sx:px,sy:py,fx:px,fy:py,tx,ty,t:0,phase:"fly",dog:petCrit};
  $("ball").hidden=true;
});
/* A BIRD NOT YET MET (mq-v297; the owner's confirmed goal of 2026-11-23 on the birds): where the world gives a bird a personality, a
   bird you have not met is busy with something of its own, and a picture bubble over it says what it is thinking of: crumbs for
   the pigeon, a cracker for the parrot, a flower for the hummingbird and the butterflies. No words: a line comes only when you
   press its button and it does not do what you asked. Once met it turns, and the bubble goes. The engine's own PIG and LORO are
   never asked: they have no personality */
const BIRDK=new Set(["pigeon","loro","colibri","butterfly"]);
function birdAway(cr,nw){return !!cr&&cr!==PIG&&cr!==LORO&&BIRDK.has(cr.kind)&&typeof personaOf==="function"&&!!personaOf(cr)&&(!cr.metT||(nw===undefined?wNow():nw)<(cr.turnT||0));}
function birdBubble(g,cr,sx,sy,top){if(!birdAway(cr))return;const bx=sx+22,by=(top===undefined?sy+2:top)-2;
  g.save();g.fillStyle="rgba(255,255,255,.92)";g.strokeStyle="rgba(38,32,43,.55)";g.lineWidth=0.6;
  g.beginPath();g.ellipse(bx,by,5.2,4.2,0,0,7);g.fill();g.stroke();
  g.beginPath();g.arc(bx-4.4,by+4.6,1.1,0,7);g.fill();g.stroke();g.beginPath();g.arc(bx-6.2,by+6.4,0.7,0,7);g.fill();
  if(cr.kind==="pigeon"){g.fillStyle="#C8A26A";[[-2,0.6],[0.2,-1],[1.9,1],[-0.4,1.6]].forEach(([x,y])=>{g.fillRect(bx+x-0.6,by+y-0.6,1.2,1.2);});}   /* crumbs */
  else if(cr.kind==="loro"){g.fillStyle="#E0B45C";g.fillRect(bx-2.6,by-2.2,5.2,4.4);g.fillStyle="#A87C34";[[-1.3,-1],[1.3,-1],[0,0.3],[-1.3,1.4],[1.3,1.4]].forEach(([x,y])=>{g.fillRect(bx+x-0.35,by+y-0.35,0.7,0.7);});}   /* a cracker */
  else{g.fillStyle="#E87FB2";for(let i=0;i<5;i++){const a=i/5*Math.PI*2;g.beginPath();g.arc(bx+Math.cos(a)*1.7,by+Math.sin(a)*1.7,1.2,0,7);g.fill();}g.fillStyle="#F2C94C";g.beginPath();g.arc(bx,by,0.9,0,7);g.fill();}   /* a flower */
  g.restore();}
function drawButterfly(g,cr,sx,sy){
  const t2=Date.now(),fl=Math.abs(Math.sin(t2/90)),bobY=bodyRide("butterfly",cr).body;
  const cx=sx+16,cy=sy+13+bobY;
  g.save();g.translate(cx,0);g.scale(cr.face,1);g.translate(-cx,0);
  g.fillStyle=cr.c;
  g.beginPath();g.ellipse(cx-2.6,cy-1.5,3.1*fl+0.6,2.6,-.5,0,7);g.fill();
  g.beginPath();g.ellipse(cx+2.6,cy-1.5,3.1*fl+0.6,2.6,.5,0,7);g.fill();
  g.globalAlpha=.75;
  g.beginPath();g.ellipse(cx-2.2,cy+1.6,2.4*fl+0.5,2,-.4,0,7);g.fill();
  g.beginPath();g.ellipse(cx+2.2,cy+1.6,2.4*fl+0.5,2,.4,0,7);g.fill();
  g.globalAlpha=1;
  g.fillStyle="#26202B";g.fillRect(cx-0.7,cy-3,1.4,6.5);
  g.restore();birdBubble(g,cr,sx,cy-12);
}
function drawColibri(g,cr,sx,sy){
  const t2=Date.now(),hov=bodyRide("colibri",cr).body,wg=Math.abs(Math.sin(t2/55));
  const cx=sx+16,cy=sy+12+hov;
  g.save();g.translate(cx,0);g.scale(cr.face,1);g.translate(-cx,0);
  g.globalAlpha=.45;g.fillStyle="#9CB8AE"; /* wing blur */
  g.beginPath();g.ellipse(cx-1,cy-3,4.5*wg+1,2,-.9,0,7);g.fill();
  g.globalAlpha=1;
  g.fillStyle=cr.c;g.beginPath();g.ellipse(cx,cy,3.4,2.4,-.3,0,7);g.fill();
  g.fillStyle="#2C5FA8";g.beginPath();g.moveTo(cx-3,cy+1);g.lineTo(cx-6.5,cy+3.5);g.lineTo(cx-3.5,cy+2.6);g.closePath();g.fill();
  g.fillStyle="#C4586B";g.beginPath();g.arc(cx+3,cy-1.4,1.7,0,7);g.fill();
  g.fillStyle="#26202B";g.fillRect(cx+4.4,cy-1.8,4.4,0.8); /* the beak */
  g.fillRect(cx+3.2,cy-2.1,0.8,0.8);
  g.restore();birdBubble(g,cr,sx,cy-10);
}
/* CURLED UP ON HIS CARD (mq-v290; the owner's confirmed goal of 2026-11-21 on the curled-up pose). One shape for the three
   breeds, drawn here; each breed's sizes are a row of CURLCARD, card px from the middle of his cell as he faces right, and
   each painter hands in its own colours and paints its own head. What is drawn, back to front:
     · his shadow, as wide as he now lies;
     · his body, a low round mound: its top is below where his head is when he lies stretched out, so curled up he is
       the lowest he ever is; his legs are tucked under him and none shows; the fold of his haunch is a soft line;
     · his collar where his neck comes round behind his head; over it his bandana's rolled edge and the two ends of its
       knot, which stand out past his outline (its point lies under his chin, out of sight);
     · his tail, brought round along the ground from his rump to end under his nose;
     · his head, laid down against his own flank and turned back, so his nose points to his tail: painted by his own
       painter in the head's frame (its middle at 0,0, his nose toward +x), which this turns round.
   Nothing here moves: curled up he is asleep, so there is no wag and no clock to read.
     body — the mound: its middle x and y, half its length, half its height
     head — the middle of his head; turn — how far it is tipped, nose down, in radians; r — its half width, for its shadow
     eye — the middle of his shut eye, in the head's frame; tail — how thick, and the size of its tip; sh — his shadow's half length and half height */
const CURLCARD=Object.freeze({
  beagle:Object.freeze({body:[-0.4,22.3,8.6,5.2],head:[2.8,23.2],turn:0.35,r:4.6,eye:[0.65,-0.45],tail:[2.4,1.5],sh:[9.4,2.8]}),
  lab:Object.freeze({body:[-0.4,21.7,9.4,5.8],head:[3,23.2],turn:0.4,r:4.9,eye:[0.75,-0.75],tail:[3,0],sh:[10.2,3]}),
  chi:Object.freeze({body:[0.2,23.7,6.6,3.8],head:[1.9,23.2],turn:0.45,r:4.2,eye:[0.3,-0.4],tail:[1.8,0],sh:[7.2,2.3]}),
  aussie:Object.freeze({body:[-0.4,21.7,9.4,5.8],head:[3,23.2],turn:0.4,r:4.6,eye:[1.3,-1.3],tail:[2.4,0],sh:[10.2,3]})});   /* the office dog (mq-v295): his bobbed tail is tucked out of sight, curled up */
/* THE CLOSED RING ON HIS CARD (the curl's second version, the owner's confirmed goal of 2026-11-24): the same shape drawn by the same
   painters, each row a rounder, higher mound (his hip and his back its top), his head set lower and further into it with his nose
   turned down into his flank, and three fields the first version's rows do not carry:
     ring — his painter lays his coat as the ring: the colour of his back round the outside of the mound, the lighter colour in
            its middle (the beagle's lemon and white; a one-coloured breed paints nothing more);
     over — his tail is drawn AFTER his head, round the front of him along the ground and up along his nose (a bob, none);
     nose — where his nose is in the head's frame, where the tail ends.
   `eye` is where each painter draws his shut eye in the head's frame (the same head as the first version's), so the seasonal ring
   (curlEyeAt) is put round the eye he shows */
const CURLCARD2=Object.freeze({
  beagle:Object.freeze({body:[-0.9,21.6,7.6,5.9],head:[3.3,23.7],turn:0.75,r:4.6,eye:[0.65,-0.45],tail:[2.4,1.5],sh:[9,2.8],ring:true,over:true,nose:[4.1,1.2]}),
  lab:Object.freeze({body:[-0.9,21.6,8.2,5.8],head:[3.4,23.9],turn:0.8,r:4.9,eye:[0.75,-0.75],tail:[3,0],sh:[9.6,3],ring:true,over:true,nose:[4.15,0.5]}),
  chi:Object.freeze({body:[-0.2,22.9,5.9,4.6],head:[2.2,23.9],turn:0.85,r:4.2,eye:[0.3,-0.4],tail:[1.8,0],sh:[7,2.3],ring:true,over:true,nose:[3.6,1.1]}),
  aussie:Object.freeze({body:[-0.9,21,8.2,6.4],head:[3.3,23.7],turn:0.8,r:4.6,eye:[1.3,-1.3],tail:[2.4,0],sh:[9.6,3],ring:true,over:true,nose:[4.6,0.3]})});
/* where his shut eye is on his card, curled up: px from the middle of his cell and from its top, as he faces right. What he
   wears round his eye (wildDraw) is put there, so it is not left where his eye was when he stood */
function curlEyeAt(kind,ver){const CC=curlVersion(ver).card||CURLCARD,C=CC[kind];if(!C)return null;const[ex,ey]=C.eye,c=Math.cos(C.turn),s=Math.sin(C.turn);
  return [C.head[0]-(ex*c-ey*s),C.head[1]+(ex*s+ey*c)];}
/* HIS CURLED BODY'S ANGLES, first version (the numbers engine/engine3d.js's dogCurlHold lays over the lying hold; what each
   is, is written there). Kept here, beside his curled card, because the two together are one version of the curl */
const DOGCURL=Object.freeze({back:1.2,chest:0.9,head:0.75,nod:0.2,cheek:0.2,rest:1.15,tail:Object.freeze([-1.75,0.85,0.75,1.0]),fore:Object.freeze([-0.7,2.3]),ear:-2.0,shadow:0.95});
/* HIS CURLED BODY'S NUMBERS, second version: THE CLOSED RING (the owner's confirmed goals of 2026-11-24: the ring, and its second
   iteration, a body with more segments along its spine so it curves as a real back does; read by dogSpineLay, dogCurlHold and
   dogEars, engine/engine3d.js). The first version is one stiff barrel bent as a whole (DOGCURL, above), and is posed exactly as
   before. The ring lies on his SPINE:
     spine — trunk: how far his back bends at each segment from his hips to his chest, in radians (more near his loins, less
               along his ribs, as a dog's does); neck: the same for each segment of his neck, from his chest to his head; rump: how
               much of the first bend his rump carries on behind his hips; slump: how he settles lying, [his height, his width]
               against standing; neckR: how thick his neck is where it leaves his chest (in barrel radii) and where it meets his
               head (in neck radii); arch: how long his neck stays as high as his shoulders before it comes down to his head (1 even,
               more for longer); neckTwist: how far his neck is still turned where it meets his head (his trunk's is `twist`);
               tail: his tail laid on a curve of its own round the outside of him (dogTailLay): lead, the share of its length it
               takes to come out from under his rump to his outline; gap, how far off his outline it lies, in tail thicknesses;
               past, how far past his nose it may reach, in head sizes (none named: its whole length); hide, a bobbed tail tucked
               out of sight, as on his card.
     gather — the inner side of him gathered, a share of the curve's radius there, so a tight bend creases and never passes
              through itself; twist — his trunk turned about its own length, his back to the outside, so his coat's two colours
              follow the ring; rest — how high his head's middle rests, in head sizes; head, nod, cheek — his head turned on past
              the end of his neck, his nose down, lying on its cheek;
     fore — his fore legs folded under his chest; hind — his hind legs folded in under him [thigh, hock, paw, in toward the middle];
     ear, flat, earBase — an upright ear laid back, laid out flat against his skull, and turned from where it leaves his skull,
              so it lies back along his neck, its tip inside his head's outline; dropEar — a drop ear flat over his cheek on his
              high side, ending at his jaw line, and folded in under his head, out of sight, on his low side [high: x, z; low: x, z];
     kinds — a breed's own numbers over the table's (a `spine` there is whole): the lab is short in the back, the chihuahua's
              head is bigger than her barrel is round, the office dog's neck is long and his tail a bob.
   Settled against the checks' own measures (round from above, his nose by his hind leg, his tail round the outside with its tip
   by his nose, his paws inside, his back his highest point, one low dome from the game's camera, nothing deeper into the ground
   than his paw is across) AND by eye: a search that only counted the measures laid his tail across his face, so the tail may not
   lie on his head or his muzzle, and his face shows. His tail was two straight lengths until the ring's reviews of 2026-11-25:
   two straight lengths cannot go round a ring (bent down they read as a paw over his face, laid flat as a bar past his chin),
   so it is one skin on a curve too, on the ground round the outside of his chin and his muzzle */
const DOGCURL2=Object.freeze({spine:Object.freeze({trunk:Object.freeze([0.6,0.6,0.55,0.5,0.45]),neck:Object.freeze([0.51,0.55,0.51]),rump:1,slump:Object.freeze([0.95,1.05]),neckR:Object.freeze([0.85,1.15]),neckTwist:0.7,tail:Object.freeze({lead:0.15,gap:0.1,past:1}),arch:2}),gather:0.6,twist:1.4,rest:0.72,head:0.8,nod:0.05,cheek:0.25,fore:Object.freeze([-1.11,2.65]),hind:Object.freeze([-2.06,0.62,-0.88,1.99]),ear:-1.7,dropEar:Object.freeze([-0.95,-0.25,0.2,-1.25]),shadow:0.95,kinds:Object.freeze({chi:Object.freeze({ear:-3.36,flat:0.86,earBase:0.94,head:0.5,spine:Object.freeze({trunk:Object.freeze([0.6,0.6,0.55,0.5,0.45]),neck:Object.freeze([0.765,0.825,0.765]),rump:1,slump:Object.freeze([1.15,1.0]),neckR:Object.freeze([0.95,1.35]),neckTwist:0.7,tail:Object.freeze({lead:0.15,gap:0.1,past:1}),arch:3})}),aussie:Object.freeze({ear:-3,flat:0.9,earBase:0.9,head:0.5,spine:Object.freeze({trunk:Object.freeze([0.6,0.6,0.55,0.5,0.45]),neck:Object.freeze([0.663,0.715,0.663]),rump:1,slump:Object.freeze([1.0,1.05]),neckR:Object.freeze([0.95,1.35]),neckTwist:0.7,tail:Object.freeze({hide:true}),arch:3})}),lab:Object.freeze({head:0.5,spine:Object.freeze({trunk:Object.freeze([0.6,0.6,0.55,0.5,0.45]),neck:Object.freeze([0.586,0.632,0.586]),rump:1,slump:Object.freeze([0.95,1.05]),neckR:Object.freeze([0.85,1.15]),neckTwist:0.7,tail:Object.freeze({lead:0.15,gap:0.1,past:1}),arch:2})})})});
/* A CAT CURLED UP (the owner's confirmed goal of 2026-11-24, the cats' curl): the same closed ring on its own spine, its nose behind its
   tail, its tail on the ground round the outside of its chin to its nose and on, its paws tucked under, its eyes shut, and its ears UP (`ear` 0: not laid back). Its trunk is
   turned less than a dog's (`twist`), so a grey-and-white cat's white stays under it and in the ring's middle, a sliver of its
   chest at most, its grey on top. Read for every cat's body, whichever version a dog would be in (dogCurlAngles) */
const CATCURL=Object.freeze({spine:Object.freeze({trunk:Object.freeze([0.6,0.6,0.55,0.5,0.45]),neck:Object.freeze([0.58,0.65,0.58]),rump:1,slump:Object.freeze([0.9,1.05]),neckR:Object.freeze([0.9,1.1]),neckTwist:0.5,tail:Object.freeze({lead:0.15,gap:0.1,past:1})}),gather:0.5,twist:0.8,rest:0.72,head:0.6,nod:0.05,cheek:0.25,fore:Object.freeze([-1.97,2.37]),hind:Object.freeze([-2.2,1.85,-0.63,0.76]),ear:0,shadow:0.95});
/* THE VERSIONS OF THE CURL (mq-v290; the owner's confirmed goal of 2026-11-21 on the curled-up pose). The curled pose is a
   LIST of versions, one picked at random for each curled lie-down. A version is one entry holding everything that differs
   between versions:
     id   — its name, for people reading it
     w    — its weight: how often it is picked against the others (this list is the table of weights)
     card — his curled card, a CURLCARD-shaped table, a row per breed (the painters paint each head into it)
     body — his curled body's angles, a DOGCURL-shaped table (dogCurlHold, engine/engine3d.js)
   THE PICK is made once, when the curled lie-down starts (dogCurlPick), after every other roll that lie-down takes; it is
   kept on his record for that lie-down (cr.curlV, a place in this list) and read, cleaned, by dogPose (`ver`); nothing is
   ever rolled where a painter asks. With one version no roll is taken at all, so a world rolls exactly as before.
   The first, nose round to tail lying on his side, is the curl as built at mq-v290; the second, the closed ring, from mq-v300. */
/* THE CURL ON HIS BONES, HELD READY (mq-v314; the owner's confirmed goals of 2026-12-01). The closed ring's numbers with the
   bends a skeleton gives them, worked out as bones first from his lying down: he curls toward the side his hind legs lie on,
   and they stay as they lie (`toLegs`); his back turns 95 degrees in all, most of it at his loin (the two bones nearest his
   hips) and little along his ribs, as a real back bends; the way on to his head turns 105 more; his trunk is not turned
   about its own length (`twist`), so his hips lie as they lie; his fore legs tuck in under him (`foreIn`: [the leg inside
   the curl, the outer one], radians). Since mq-v316 both versions in the list below are this curl, one for each way his ears lie (`out`, `flat`), and his body is shaped on it.
   A body is handed it to lie in by its userData.curlBody (dogCurlAngles) */
const DOGCURLBONEWAYS=(()=>{const sp=t=>Object.freeze({trunk:Object.freeze([0.66,0.61,0.32,0.26,0.24]),neck:Object.freeze([0.64,0.64,0.64]),rump:1,slump:Object.freeze([1,1]),neckR:Object.freeze([0.7,0.69]),neckTwist:1.5,tail:Object.freeze(t),arch:2}),
    /* HIS EARS, TWO WAYS (the owner's confirmed goal of 2026-12-02). `out`: an upright ear laid back along his neck, as it lies when he lies down and a little further, so it
       reaches out past the round of him; a hanging ear as the second curl lays it. `flat`: an upright ear turned right back from its root and laid flat against his skull and
       neck; a hanging ear moved a little back, its tip pointing back toward his tail and lying flat that way, clear of his eye (the owner's confirmed goal of 2026-12-03),
       turned flat about its own length so it lies soft against his neck and coat and does not stand up off him like a crest (his word on the picture, the same day).
       A hanging ear's numbers: [the high side's swing back, its swing out, the low side's swing back, its swing out, and, if given, the high side's and the low side's turn about the ear's own length] */
    EARS={out:{up:{ear:-0.95},drop:Object.freeze([-0.95,-0.25,0.2,-1.25])},flat:{up:{ear:-1.75,flat:0.5,earBase:0.9},drop:Object.freeze([1.0,-0.6,0.35,-1.4,1.1,0])}},
    make=w=>Object.freeze(Object.assign({},DOGCURL2,{toLegs:true,side:true,twist:1.5,gather:0.6,rest:1.45,head:0.3,nod:0.05,cheek:-0.62,dropEar:EARS[w].drop,
      sideLegs:Object.freeze({hind:Object.freeze([-1.0,1.5,-1.3]),fore:Object.freeze([0.7,-0.5,1.2]),droop:0.45}),shadow:0.95,spine:sp({lead:0.3,gap:0.1,past:3}),
      kinds:Object.freeze({chi:Object.freeze(Object.assign({},EARS[w].up)),aussie:Object.freeze(Object.assign({},EARS[w].up,{spine:sp({hide:true})}))})}));
  return Object.freeze({out:make("out"),flat:make("flat")});})();
const DOGCURLBONES=DOGCURLBONEWAYS.out,DOGCURLBONESFLAT=DOGCURLBONEWAYS.flat;
const CURLVERSIONS=Object.freeze([
  /* BOTH BODIES ARE THE CURL ON HIS BONES (mq-v316; the owner's confirmed goal of 2026-12-02): rounded forward, on his side, his legs folded into the
     middle of him, in its two ear poses, one a version (DOGCURLBONEWAYS). The two cards are as they were; the old bodies' tables (DOGCURL, DOGCURL2)
     are kept for what still reads them (a body with no barrel to lay on a spine, the second curl's own numbers the new one starts from) */
  Object.freeze({id:"nose to tail",w:1,card:CURLCARD,body:DOGCURLBONEWAYS.out}),
  /* THE SECOND VERSION, THE CLOSED RING (the owner's confirmed goal of 2026-11-24, from his reference photographs, the
     seven points of the goal as written back to him): nearly round from above, his back bent
     all the way round so his hips come up beside his shoulders; his nose tucked into his hind leg or flank, his head down on
     or inside the ring; his tail round the OUTSIDE, its tip along his nose; his legs folded away inside, at most one paw
     showing; his ears flat, a drop ear over his CHEEK (the shut eye and its seasonal ring still show); low and rounded, his
     hip or shoulder the highest point; a two-coloured coat following the ring (the one-coloured breeds stay one colour).
     Weight 1 against the first version's 1: half and half (his answer). Everything else is the first version's: the same
     chances, eyes shut, tail still, woken as today, curled toward the side his card faces, his season's things still shown.
     Its card is CURLCARD2 and its body DOGCURL2; the pick's one roll (dogCurlPick) is taken after every other roll of the lie-down. */
  Object.freeze({id:"closed ring",w:1,card:CURLCARD2,body:DOGCURLBONEWAYS.flat})
]);
/* the list in use: the engine's own; a check may stand a list of its own in for a moment */
function curlVersions(){return CURLVERSIONS;}
/* which version a dog is curled in, cleaned where it is read: a whole number naming an entry of the list, else the first */
function curlVersionOf(cr){const L=curlVersions(),i=cr?cr.curlV:undefined;return Array.isArray(L)&&Number.isInteger(i)&&i>=0&&i<L.length?i:0;}
/* a version by its place, the first where the place names none */
function curlVersion(i){const L=curlVersions();return (Array.isArray(L)&&Number.isInteger(i)&&L[i])||CURLVERSIONS[0];}
/* he has just curled up: which version, by the weights, kept on his record for this lie-down. One version, or weights that
   give nothing to pick between: the first, and no roll. r may be handed in for a check. Answers the place picked */
function dogCurlPick(cr,r){const L=curlVersions();cr.curlV=0;if(!Array.isArray(L)||L.length<2)return 0;
  const w=L.map(v=>v&&typeof v.w==="number"&&isFinite(v.w)?Math.max(0,v.w):0),tot=w.reduce((a,b)=>a+b,0);if(!(tot>0))return 0;
  let x=(typeof r==="number"&&r>=0&&r<1?r:dogRoll(cr))*tot,last=0;
  for(let i=0;i<L.length;i++){if(!(w[i]>0))continue;last=i;x-=w[i];if(x<0){cr.curlV=i;return i;}}
  cr.curlV=last;return last;}
function dogCurlCard(g,cr,cx,sy,o,ver){const CC=curlVersion(ver).card||CURLCARD,C=CC[cr.kind]||CC.beagle||CURLCARD.beagle,[bx,by,rx,ry]=C.body,[hx,hy]=C.head,gy=sy+by+ry;   /* gy: the ground under him */
  const mound=()=>{g.beginPath();g.ellipse(cx+bx,sy+by,rx,ry,0,0,7);};
  g.fillStyle="rgba(0,0,0,.15)";g.beginPath();g.ellipse(cx+bx,sy+27,C.sh[0],C.sh[1],0,0,7);g.fill();
  g.fillStyle=o.body;mound();g.fill();
  g.save();mound();g.clip();   /* what lies on him is kept inside his outline */
  if(o.back)o.back(g,cx+bx,sy+by,rx,ry,C);   /* C: the row, so a painter lays his coat as the ring where it says `ring` */
  g.strokeStyle="rgba(0,0,0,.13)";g.lineWidth=0.7;g.lineCap="round";   /* the fold of his haunch */
  g.beginPath();g.arc(cx+bx-rx*0.52,gy-ry*0.4,ry*0.8,-2.3,-0.3);g.stroke();
  /* what he wears round his neck: his record's, unless his painter hands in his own (o.collar, o.band; the office dog's wardrobe,
     mq-v295), where a collar of null is none */
  const col=o.collar!==undefined?o.collar:(cr.collar||"#2E5FA8"),bd=o.band!==undefined?o.band:cr.band;
  if(col){g.strokeStyle=col;g.lineWidth=1.7;g.lineCap="butt";   /* his collar, where his neck comes round behind his head */
    g.beginPath();g.arc(cx+hx,sy+hy,C.r+1.1,-0.75,0.35);g.stroke();}
  g.restore();
  if(bd){   /* his bandana: its point lies on his chest, under his chin and out of sight, so what shows is its rolled edge round the back of his neck, over his collar, and the two ends of its knot */
    const R=C.r+1.5,kx=cx+hx+(R+0.6)*Math.cos(-0.25),ky=sy+hy+(R+0.6)*Math.sin(-0.25);
    g.strokeStyle=bd;g.lineWidth=2.2;g.lineCap="butt";g.beginPath();g.arc(cx+hx,sy+hy,R,-0.85,0.3);g.stroke();
    g.fillStyle=bd;g.beginPath();g.moveTo(kx-0.6,ky-0.9);g.lineTo(kx+2.2,ky-2);g.lineTo(kx+0.9,ky+0.1);g.lineTo(kx+2,ky+2.2);g.lineTo(kx-0.6,ky+0.9);g.closePath();g.fill();
    g.fillStyle=shadeHex(bd,-0.14);g.beginPath();g.arc(kx,ky,0.8,0,7);g.fill();}
  if(o.tail&&!C.over){g.strokeStyle=o.tail;g.lineWidth=C.tail[0];g.lineCap="round";   /* his tail, round along the ground to under his nose (a bobbed tail, handed in as none, is tucked out of sight) */
    const tx=cx+hx-C.r*1.2,ty=gy-C.tail[0]*0.45;
    g.beginPath();g.moveTo(cx+bx-rx+1.4,gy-ry*0.75);g.quadraticCurveTo(cx+bx-rx-0.5,gy-0.2,cx+bx-rx*0.5,gy-C.tail[0]*0.4);g.lineTo(tx,ty);g.stroke();
    if(C.tail[1]>0&&o.tip){g.fillStyle=o.tip;g.beginPath();g.arc(tx,ty,C.tail[1],0,7);g.fill();}}
  g.fillStyle="rgba(0,0,0,.12)";g.beginPath();g.arc(cx+hx-0.4,sy+hy+0.4,C.r+0.5,0,7);g.fill();   /* his head's own shadow on his flank */
  g.save();g.translate(cx+hx,sy+hy);g.scale(-1,1);g.rotate(C.turn);o.head(g);g.restore();
  if(o.tail&&C.over&&Array.isArray(C.nose)){   /* the ring: his tail round the outside of him, along the ground at his front and up along his nose, over his chin */
    const c=Math.cos(C.turn),s=Math.sin(C.turn),nx=cx+hx-(C.nose[0]*c-C.nose[1]*s),ny=Math.min(gy-C.tail[0]*0.5,sy+hy+(C.nose[0]*s+C.nose[1]*c)+C.tail[0]*0.6);   /* under his nose, never under the ground */
    g.strokeStyle=o.tail;g.lineWidth=C.tail[0];g.lineCap="round";
    g.beginPath();g.moveTo(cx+bx-rx+1.2,gy-ry*0.7);g.quadraticCurveTo(cx+bx-rx-0.6,gy-0.3,cx+bx-rx*0.3,gy-C.tail[0]*0.45);g.quadraticCurveTo(nx-2,gy-C.tail[0]*0.45,nx,ny);g.stroke();
    if(C.tail[1]>0&&o.tip){g.fillStyle=o.tip;g.beginPath();g.arc(nx,ny,C.tail[1],0,7);g.fill();}}}
function drawBeagle(g,cr,sx,sy){ /* a lemon beagle: white coat, lemon saddle, floppy ears, working tail */
  const P=dogPose(cr);if(P.hid)return;   /* inside the agility tunnel: nothing of him shows until he comes out */
  const lay=P.lay,howl=P.howl,dig=P.dig,t=P.t;
  const cx=sx+16,wag=P.wag,lemon="#E8C46A",white="#F6F2E8";
  const dy=P.drop,hy=P.nod;
  g.save();g.translate(cx,0);g.scale(P.face,1);g.translate(-cx,0);
  if(P.curl){   /* curled up asleep (mq-v290): his lemon saddle over his back, the heart on his face, his ear fallen across his cheek */
    dogCurlCard(g,cr,cx,sy,{body:white,tail:lemon,tip:white,
      back:(g,mx,my,rx,ry,C)=>{if(C&&C.ring){g.fillStyle=lemon;g.beginPath();g.ellipse(mx,my,rx,ry,0,0,7);g.fill();g.fillStyle=white;g.beginPath();g.ellipse(mx+rx*0.25,my+ry*0.5,rx*0.55,ry*0.5,0,0,7);g.fill();}   /* the ring: his lemon round the outside, his white in its middle */
        else{g.fillStyle=lemon;g.beginPath();g.ellipse(mx-1,my-ry*0.55,rx*0.7,ry*0.7,0,0,7);g.fill();}
        g.fillStyle=white;[[-5,-0.5],[-2.2,-0.72],[-3.4,-0.2],[0.6,-0.8]].forEach(q=>{g.beginPath();g.arc(mx+q[0],my+ry*q[1],0.55,0,7);g.fill();});},
      head:g=>{g.fillStyle=white;g.beginPath();g.arc(0,0,4.6,0,7);g.fill();
        g.fillStyle=lemon;g.beginPath();g.arc(0.5,-1.6,3.7,Math.PI,Math.PI*2);g.fill();g.fillRect(-3.2,-1.6,7.4,1.6);
        g.fillStyle=white;g.save();g.translate(0.2,-3);g.rotate(-0.75);
        g.beginPath();g.arc(-0.62,-0.46,0.72,0,7);g.arc(0.62,-0.46,0.72,0,7);g.fill();
        g.beginPath();g.moveTo(-1.31,-0.17);g.lineTo(0,1.46);g.lineTo(1.31,-0.17);g.closePath();g.fill();g.restore();
        g.fillStyle=lemon;g.beginPath();g.roundRect(-4.3,-2.8,3.4,7.5,2);g.fill();
        g.fillStyle=white;[[-3.1,-0.8],[-2.1,2.3]].forEach(q=>{g.beginPath();g.arc(q[0],q[1],0.5,0,7);g.fill();});
        g.fillStyle="#26202B";g.fillRect(-0.3,-0.8,1.9,0.7);g.beginPath();g.arc(4.1,1.2,1.3,0,7);g.fill();}},P.ver);
    g.restore();dogOverlays(g,cr,cx,sy,P);return;}
  g.fillStyle="rgba(0,0,0,.15)";g.beginPath();g.ellipse(cx,sy+27,7,2.8,0,0,7);g.fill();
  sy-=P.lift;                                /* over the hurdle's bar he is in the air; his shadow is not */
  g.strokeStyle=lemon;g.lineWidth=2.4;g.lineCap="round"; /* the tail: lemon, always going (slower when resting) */
  const wg=lay?wag*0.4:wag,tex2=cx-10+wg,tey=sy+11+dy;
  g.beginPath();g.moveTo(cx-7,sy+19.5+dy);g.quadraticCurveTo(cx-11,sy+15+dy+wg*0.5,tex2,tey);g.stroke();
  g.fillStyle=white;g.beginPath();g.arc(tex2,tey,1.5,0,7);g.fill(); /* the white tip — canon */
  g.fillStyle=white;g.beginPath();g.roundRect(cx-7.5,sy+17+dy,14,8,4);g.fill();
  g.fillStyle=lemon;g.beginPath();g.roundRect(cx-5,sy+16.5+dy,8,4.5,3);g.fill(); /* saddle */
  g.fillStyle=white; /* white freckles across the lemon coat */
  [[-4.4,17.2],[2.3,17.4],[-1.2,18.6],[1.6,20]].forEach(p=>{g.beginPath();g.arc(cx+p[0],sy+p[1]+dy,0.55,0,7);g.fill();});
  if(!P.sit&&!lay){g.fillRect(cx-6,sy+24.5,2.2,3.2);g.fillRect(cx+3,sy+24.5,2.2,3.2);}
  if(lay)g.fillRect(cx+2,sy+24.8,7.5,2.2); /* front legs stretched out, professionally */
  if(dig){ /* paws at the ground, dirt flying */
    g.fillRect(cx+7,sy+22+Math.sin(t/70)*2,3,4);
    g.fillStyle="#6E5638";[[13,17],[16,13],[14,21]].forEach((p,i)=>{
      g.fillRect(cx+p[0]+Math.sin(t/90+i*2)*2.5,sy+p[1],2,2);});
    g.fillStyle=white;}
  g.beginPath();g.arc(cx+6.5,sy+16+dy+hy,4.6,0,7);g.fill(); /* head */
  g.fillStyle=cr.collar||"#2E5FA8"; /* the collar: blue to start, like his leash (canon) */
  g.beginPath();g.roundRect(cx+2.5,sy+18.6+dy,6,1.7,1);g.fill();
  if(cr.band){g.fillStyle=cr.band; /* a bandana from the park, worn with dignity over the collar */
    g.beginPath();g.moveTo(cx+2.4,sy+18.4+dy);g.lineTo(cx+8.2,sy+18.6+dy);g.lineTo(cx+5.2,sy+22+dy);
    g.closePath();g.fill();
    g.fillStyle="rgba(255,255,255,.3)";g.fillRect(cx+2.6,sy+18.4+dy,5.4,0.9);}
  g.fillStyle=lemon; /* lemon crown over the brow — a lemon beagle wears his color up top */
  g.beginPath();g.arc(cx+7,sy+14.4+dy+hy,3.7,Math.PI,Math.PI*2);g.fill();
  g.fillRect(cx+3.3,sy+14.4+dy+hy,7.4,1.6);
  g.fillStyle=white; /* beagle canon: the heart on his face — tip pointing to his nose,
     the two bumps back on either side. A perfect heart, just angled forward. */
  g.save();g.translate(cx+6.7,sy+13+dy+hy);g.rotate(-0.75);
  g.beginPath();g.arc(-0.62,-0.46,0.72,0,7);g.arc(0.62,-0.46,0.72,0,7);g.fill();
  g.beginPath();g.moveTo(-1.31,-0.17);g.lineTo(0,1.46);g.lineTo(1.31,-0.17);g.closePath();g.fill();
  g.restore();
  g.fillStyle=lemon; /* floppy ear */
  g.beginPath();g.roundRect(cx+2.2,sy+13.2+dy+hy,3.4,7.5,2);g.fill();
  g.fillStyle=white; /* ear freckles */
  [[3.4,15.2],[4.4,18.3]].forEach(p=>{g.beginPath();g.arc(cx+p[0],sy+p[1]+dy+hy,0.5,0,7);g.fill();});
  g.fillStyle="#26202B";
  if(lay&&!howl)g.fillRect(cx+6.2,sy+15.2+dy,1.9,0.7); /* eyes closed — do not disturb */
  else g.fillRect(cx+6.8,sy+14.6+dy+hy,1.2,1.2); /* eye */
  if(howl)g.beginPath(),g.arc(cx+9.6,sy+13.4+dy+hy,1.3,0,7),g.fill(); /* nose to the sky */
  else g.beginPath(),g.arc(cx+10.6,sy+17.2+dy,1.3,0,7),g.fill(); /* nose */
  g.restore(); /* text outside the mirror so it never flips */
  dogOverlays(g,cr,cx,sy,P);
}
function dogOverlays(g,cr,cx,sy,P){ /* the shared feelings layer: note, hearts, love — the beagle's own copy of it folded in (mq-v235) */
  P=P||dogPose(cr);const t=P.t;
  g.textAlign="center";
  if(P.howl){g.fillStyle="#8B6FC8";g.font="9px serif";
    g.fillText("♪",cx+3,sy+5+Math.sin(t/200)*2);}
  if(P.happy){g.fillStyle="#C4586B";g.font="8px serif";g.fillText("❤",cx-5,sy+9);}
  if(P.love){g.fillStyle="#C4586B";g.font="8px serif";
    [[-8,0],[0,-3],[8,1]].forEach((p,i)=>{
      g.globalAlpha=0.45+0.55*Math.abs(Math.sin(t/260+i*1.9));
      g.fillText("❤",cx+p[0],sy+8+p[1]-((t/150+i*30)%14)*0.5);});
    g.globalAlpha=1;}
  g.textAlign="start";
}
function drawLab(g,cr,sx,sy){ /* a lab: solid, square, permanently pleased */
  const P=dogPose(cr);if(P.hid)return;   /* inside the agility tunnel */
  const lay=P.lay,howl=P.howl,dig=P.dig,t=P.t;
  const cx=sx+16,wag=P.wag,co=cr.c||"#E0C070";
  const dk=shadeHex(co,-0.25),dy=P.drop,hy=P.nod;
  g.save();g.translate(cx,0);g.scale(P.face,1);g.translate(-cx,0);
  if(P.curl){   /* curled up asleep (mq-v290): his blocky head down on his flank, his dark ear across it, his thick tail round him */
    dogCurlCard(g,cr,cx,sy,{body:co,tail:co,
      head:g=>{g.fillStyle=co;g.beginPath();g.roundRect(-4.75,-4,9.5,8,3.5);g.fill();
        g.fillStyle=dk;g.beginPath();g.roundRect(-5.65,-3.5,3,6.5,2);g.fill();
        g.fillStyle="#26202B";g.fillRect(-0.25,-1.1,2,0.7);g.beginPath();g.arc(4.15,0.5,1.5,0,7);g.fill();}},P.ver);
    g.restore();dogOverlays(g,cr,cx,sy,P);return;}
  g.fillStyle="rgba(0,0,0,.15)";g.beginPath();g.ellipse(cx,sy+27,8,3,0,0,7);g.fill();
  sy-=P.lift;                                /* over the bar, the shadow stays down */
  g.strokeStyle=co;g.lineWidth=3;g.lineCap="round"; /* thick otter tail */
  g.beginPath();g.moveTo(cx-8,sy+20+dy);g.quadraticCurveTo(cx-12,sy+17+dy+wag*0.4,cx-11+wag,sy+13+dy);g.stroke();
  g.fillStyle=co;g.beginPath();g.roundRect(cx-8.5,sy+15.5+dy,16,9.5,4);g.fill(); /* barrel body */
  if(!P.sit&&!lay){g.fillRect(cx-7,sy+24.5,2.8,3.4);g.fillRect(cx+3.5,sy+24.5,2.8,3.4);}
  if(lay)g.fillRect(cx+2,sy+24.8,8.5,2.4);
  if(dig){g.fillRect(cx+8,sy+22+Math.sin(t/70)*2,3,4);
    g.fillStyle="#6E5638";[[14,17],[17,13]].forEach((p,i)=>{
      g.fillRect(cx+p[0]+Math.sin(t/90+i*2)*2.5,sy+p[1],2,2);});g.fillStyle=co;}
  g.fillStyle=cr.collar||"#2E5FA8";
  g.beginPath();g.roundRect(cx+2.8,sy+17.6+dy,6.4,1.8,1);g.fill();
  if(cr.band){g.fillStyle=cr.band;
    g.beginPath();g.moveTo(cx+2.6,sy+17.5+dy);g.lineTo(cx+8.8,sy+17.7+dy);g.lineTo(cx+5.6,sy+21.4+dy);
    g.closePath();g.fill();}
  g.fillStyle=co;g.beginPath();g.roundRect(cx+3.5,sy+10.5+dy+hy,9.5,8,3.5);g.fill(); /* blocky head */
  g.fillStyle=dk;g.beginPath();g.roundRect(cx+2.6,sy+11+dy+hy,3,6.5,2);g.fill(); /* ear */
  g.fillStyle="#26202B";
  if(lay&&!howl)g.fillRect(cx+8,sy+13.4+dy,2,0.7);
  else g.fillRect(cx+8.4,sy+12.8+dy+hy,1.3,1.3);
  g.beginPath();g.arc(cx+12.4,sy+(howl?12:15)+dy+hy,1.5,0,7);g.fill(); /* big nose */
  g.restore();
  dogOverlays(g,cr,cx,sy,P);
}
function drawChi(g,cr,sx,sy){ /* a chihuahua: 4 pounds of dog, 40 pounds of opinion */
  const P=dogPose(cr);if(P.hid)return;   /* inside the agility tunnel */
  const lay=P.lay,howl=P.howl,dig=P.dig,t=P.t;
  const cx=sx+16,wag=P.wag,co=cr.c||"#C9975C";
  const dk=shadeHex(co,-0.22),dy=P.drop,hy=P.nod;
  g.save();g.translate(cx,0);g.scale(P.face,1);g.translate(-cx,0);
  if(P.curl){   /* curled up asleep (mq-v290): her apple head down on her flank, her ears laid back along it, her thin tail round her */
    dogCurlCard(g,cr,cx,sy,{body:co,tail:co,
      head:g=>{g.fillStyle=co;g.beginPath();g.arc(0,0,4.2,0,7);g.fill();
        g.beginPath();g.moveTo(-3.4,-0.2);g.lineTo(-6.3,-2.4);g.lineTo(-3,-2.6);g.closePath();g.fill();     /* the far ear, laid back */
        g.beginPath();g.moveTo(-3.6,-1.8);g.lineTo(-5.8,-4.8);g.lineTo(-1.2,-3.9);g.closePath();g.fill();   /* the near ear, laid back */
        g.fillStyle=dk;g.beginPath();g.moveTo(-3.4,-2.5);g.lineTo(-4.9,-4.3);g.lineTo(-2.2,-3.7);g.closePath();g.fill();
        g.fillStyle="#26202B";g.fillRect(-0.6,-0.7,1.8,0.6);g.beginPath();g.arc(3.6,1.1,1,0,7);g.fill();}},P.ver);
    g.restore();dogOverlays(g,cr,cx,sy,P);return;}
  g.fillStyle="rgba(0,0,0,.13)";g.beginPath();g.ellipse(cx,sy+27,5.5,2.2,0,0,7);g.fill();
  sy-=P.lift;                                /* over the bar, the shadow stays down */
  g.strokeStyle=co;g.lineWidth=1.8;g.lineCap="round"; /* thin curled tail */
  g.beginPath();g.moveTo(cx-4.5,sy+21.5+dy);g.quadraticCurveTo(cx-7.5,sy+18.5+dy+wag*0.4,cx-6+wag*0.6,sy+16.5+dy);g.stroke();
  g.fillStyle=co;g.beginPath();g.roundRect(cx-4.5,sy+20+dy,9.5,5.5,2.6);g.fill(); /* small body */
  if(!P.sit&&!lay){g.fillRect(cx-3.5,sy+25,1.7,2.6);g.fillRect(cx+2,sy+25,1.7,2.6);}
  if(lay)g.fillRect(cx+1.5,sy+25,5.5,1.8);
  if(dig){g.fillRect(cx+4.5,sy+23.5+Math.sin(t/70)*1.6,2,3);
    g.fillStyle="#6E5638";g.fillRect(cx+9+Math.sin(t/90)*2,sy+20,1.6,1.6);g.fillStyle=co;}
  g.fillStyle=cr.collar||"#2E5FA8";
  g.beginPath();g.roundRect(cx+1.6,sy+19.4+dy,4.4,1.4,1);g.fill();
  if(cr.band){g.fillStyle=cr.band;
    g.beginPath();g.moveTo(cx+1.4,sy+19.3+dy);g.lineTo(cx+6.2,sy+19.5+dy);g.lineTo(cx+3.8,sy+22.2+dy);
    g.closePath();g.fill();}
  g.fillStyle=co;g.beginPath();g.arc(cx+5,sy+15.5+dy+hy,4.2,0,7);g.fill(); /* apple head */
  const mixed=cr.ears==="mixed"&&EARKINDS.includes("chi");   /* one up and one folded over (mq-v281): the far ear hangs down behind his head */
  if(mixed){g.beginPath();g.moveTo(cx+1.4,sy+12.4+dy+hy);g.lineTo(cx-1.4,sy+15.8+dy+hy);g.lineTo(cx+2.8,sy+14.2+dy+hy);g.closePath();g.fill();}
  else{g.beginPath();g.moveTo(cx+1.2,sy+13+dy+hy);g.lineTo(cx+2.2,sy+8+dy+hy);g.lineTo(cx+4.6,sy+11.6+dy+hy);g.closePath();g.fill();}
  g.beginPath();g.moveTo(cx+5.6,sy+11.4+dy+hy);g.lineTo(cx+8.2,sy+7.6+dy+hy);g.lineTo(cx+9,sy+12.6+dy+hy);g.closePath();g.fill();
  g.fillStyle=dk;
  if(!mixed){g.beginPath();g.moveTo(cx+2.2,sy+12.2+dy+hy);g.lineTo(cx+2.7,sy+9.6+dy+hy);g.lineTo(cx+4,sy+11.4+dy+hy);g.closePath();g.fill();}
  g.fillStyle="#26202B";
  if(lay&&!howl)g.fillRect(cx+4.4,sy+14.8+dy,1.8,0.6);
  else{g.fillRect(cx+3.6,sy+14.2+dy+hy,1.5,1.5);g.fillRect(cx+6.6,sy+14.2+dy+hy,1.5,1.5);} /* enormous eyes */
  g.beginPath();g.arc(cx+8.6,sy+(howl?14:16.6)+dy+hy,1,0,7);g.fill();
  g.restore();
  dogOverlays(g,cr,cx,sy,P);
}
/* THE OFFICE DOG'S CARD (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog): an Aussie, grey with darker grey
   patches, a white chest and muzzle, two upright pointed ears and a short bobbed tail that always wags. Standing, walking and
   sitting this is DOG's painter (drawDog) line for line, reading the dog's own record and pose (dogPose) where it read DOG, so
   he is pixel for pixel the card he always was; the program's other poses are drawn in his look: lying down (his fore legs
   stretched out, his eyes shut, his tail at rest between its short wags), the howl (his head up, his nose to the sky), the
   sniff, a hole for a dog that is not tidy, over the bar and in the tunnel, curled up (dogCurlCard), and the feelings layer
   (dogOverlays). What he wears is dogWear's: for the office dog, the wardrobe (wear), as on DOG */
/* his ink is the cards' own near-black, written as rgb (the same colour) */
const AUSSIE=Object.freeze({coat:"#7B7E8A",dark:"#4C4F58",white:"#EDEDE8",head:"#6E7280",tan:"#B5773A",ink:"rgb(38,32,43)",gold:"#E0B45C"});
/* what a dog wears (mq-v295): the office dog wears the wardrobe (wear: cape, bandana, collar) as DOG did, and what the park's
   buttons put on him only where the wardrobe has none; any other dog his record's bandana and collar, and no cape */
function dogWear(cr){cr=cr||{};
  if(cr.role==="office")return {cape:saveCol(wear.cape),band:saveCol(wear.bandana)||saveCol(cr.band),collar:saveCol(wear.collar)||saveCol(cr.collar)};
  return {cape:null,band:saveCol(cr.band),collar:saveCol(cr.collar)};}
function drawAussie(g,cr,sx,sy){
  const P=dogPose(cr);if(P.hid)return;   /* inside the agility tunnel */
  const A=AUSSIE,W=dogWear(cr),lay=P.lay,howl=P.howl,t=P.t,dy=P.drop,hy=P.nod;
  const cx=sx+16,wob=P.step!==null&&!lay?Math.sin(t/90)*0.8:0;
  g.save();g.translate(cx,0);g.scale(P.face,1);g.translate(-cx,0);
  if(P.curl){   /* curled up asleep: his patches over his back, his cape on it, his upright ears laid back, his bob tucked away */
    dogCurlCard(g,cr,cx,sy,{body:A.coat,collar:W.collar,band:W.band,
      back:(g,mx,my,rx,ry,C)=>{
        if(C&&C.ring){   /* the ring (his answer, 2026-11-24: his patched coat follows it, as the beagle's does): his patches round the outside of him, along his back, and his white chest in its middle */
          g.fillStyle=A.dark;[[-0.62,-0.62,2.3],[0.05,-0.92,2],[0.66,-0.55,1.8],[-0.92,0.05,1.6]].forEach(([u,v,r])=>{g.beginPath();g.arc(mx+rx*u,my+ry*v,r,0,7);g.fill();});
          g.fillStyle=A.white;g.beginPath();g.ellipse(mx+rx*0.25,my+ry*0.5,rx*0.5,ry*0.42,0,0,7);g.fill();}
        else{g.fillStyle=A.dark;g.beginPath();g.arc(mx-2.6,my-ry*0.35,2.4,0,7);g.fill();g.beginPath();g.arc(mx+2.2,my+ry*0.05,1.9,0,7);g.fill();}
        if(W.cape){g.fillStyle=W.cape;g.beginPath();g.roundRect(mx-rx*0.75,my-ry*1.05,rx*1.1,ry*0.95,2.4);g.fill();}},
      head:g=>{g.fillStyle=A.head;g.beginPath();g.arc(0,0,4.6,0,7);g.fill();
        g.fillStyle=A.dark;g.beginPath();g.moveTo(-2.4,-3.6);g.lineTo(-6.4,-4.8);g.lineTo(-3.6,-1.6);g.closePath();g.fill();
        g.beginPath();g.moveTo(-0.6,-4.3);g.lineTo(-4.4,-6.4);g.lineTo(-2.4,-2.9);g.closePath();g.fill();
        g.fillStyle=A.tan;g.beginPath();g.arc(2.7,1.7,1.7,0,7);g.fill();
        g.fillStyle=A.white;g.beginPath();g.arc(3.5,0.7,1.9,0,7);g.fill();
        g.fillStyle=A.ink;g.fillRect(0.4,-1.6,1.9,0.6);g.beginPath();g.arc(4.6,0.3,0.9,0,7);g.fill();}},P.ver);
    g.restore();dogOverlays(g,cr,cx,sy,P);return;}
  g.fillStyle="rgba(0,0,0,.18)";g.beginPath();g.ellipse(cx,sy+27,8,3,0,0,7);g.fill();
  sy-=P.lift;                                /* over the hurdle's bar he is in the air; his shadow is not */
  g.fillStyle=A.dark;
  if(!lay){g.fillRect(cx-7,sy+22+wob,2.4,4.5);g.fillRect(cx-2.5,sy+22-wob,2.4,4.5);
    g.fillRect(cx+1.5,sy+22+wob,2.4,4.5);g.fillRect(cx+5,sy+22-wob,2.4,4.5);}
  else g.fillRect(cx+2,sy+24.8,8,2.2);       /* lying down, his fore legs stretched out ahead */
  if(P.dig){g.fillRect(cx+6.6,sy+21.6+Math.sin(t/70)*2,2.6,4.2);   /* a dog of his look who is not tidy: paws at the ground, dirt flying */
    g.fillStyle="#6E5638";[[13,17],[16,13],[14,21]].forEach((p,i)=>{g.fillRect(cx+p[0]+Math.sin(t/90+i*2)*2.5,sy+p[1],2,2);});}
  g.fillStyle=A.coat;g.beginPath();g.roundRect(cx-8.5,sy+15+dy,16,9,4.5);g.fill();
  g.fillStyle=A.dark;g.beginPath();g.arc(cx-3,sy+18+dy,2.4,0,7);g.fill();
  g.beginPath();g.arc(cx+3.4,sy+20.6+dy,1.9,0,7);g.fill();
  g.fillStyle=A.white;g.beginPath();g.roundRect(cx+3.6,sy+16.4+dy,4.4,7.2,2.2);g.fill();
  /* bobbed tail — small, always wagging, as requested by management (at rest lying down between its short wags, as every dog's) */
  g.fillStyle=A.coat;
  g.beginPath();g.ellipse(cx-9.6,sy+16.5+dy+P.wag,2.3,1.7,-0.5,0,7);g.fill();
  if(P.sit&&!lay){g.fillStyle=A.coat;g.beginPath();g.roundRect(cx-9.5,sy+18,7,7,3);g.fill();}
  /* the wardrobe: cape over the back, bandana at the neck (collar comes after the head) */
  if(W.cape){g.fillStyle=W.cape;g.beginPath();g.roundRect(cx-7.8,sy+13.9+dy,10,6.6,2.6);g.fill();
    g.fillStyle="rgba(255,255,255,.28)";g.fillRect(cx-7.8,sy+14.8+dy,10,1);}
  if(W.band){g.fillStyle=W.band;g.beginPath();g.moveTo(cx+3.4,sy+15.6+dy);g.lineTo(cx+10.4,sy+15.6+dy);g.lineTo(cx+7,sy+20.2+dy);g.closePath();g.fill();}
  g.fillStyle=A.head;g.beginPath();g.arc(cx+7.5,sy+13.5+dy+hy,4.6,0,7);g.fill();
  if(W.collar){g.fillStyle=W.collar;g.fillRect(cx+3.2,sy+16.5+dy,6.2,1.8);
    g.fillStyle=A.gold;g.beginPath();g.arc(cx+6.3,sy+19.2+dy,1.05,0,7);g.fill();}
  g.fillStyle=A.dark;
  g.beginPath();g.moveTo(cx+4.4,sy+10.6+dy+hy);g.lineTo(cx+6.4,sy+7.4+dy+hy);g.lineTo(cx+8,sy+10.2+dy+hy);g.closePath();g.fill();
  g.beginPath();g.moveTo(cx+8.6,sy+10+dy+hy);g.lineTo(cx+10.8,sy+7.6+dy+hy);g.lineTo(cx+11.6,sy+10.8+dy+hy);g.closePath();g.fill();
  if(howl){   /* nose to the sky */
    g.fillStyle=A.tan;g.beginPath();g.arc(cx+10.4,sy+13+dy+hy,1.7,0,7);g.fill();
    g.fillStyle=A.white;g.beginPath();g.arc(cx+11,sy+11.6+dy+hy,1.9,0,7);g.fill();
    g.fillStyle=A.ink;g.beginPath();g.arc(cx+11.8,sy+10.4+dy+hy,0.9,0,7);g.fill();
    g.fillRect(cx+8.2,sy+12.2+dy+hy,1.2,1.2);}
  else{g.fillStyle=A.tan;g.beginPath();g.arc(cx+10.2,sy+15.2+dy+hy,1.7,0,7);g.fill();
    g.fillStyle=A.white;g.beginPath();g.arc(cx+11,sy+14.2+dy+hy,1.9,0,7);g.fill();
    g.fillStyle=A.ink;g.beginPath();g.arc(cx+12.1,sy+13.8+dy+hy,0.9,0,7);g.fill();
    if(lay)g.fillRect(cx+7.8,sy+12.9+dy,2,0.7);   /* eyes closed — do not disturb */
    else g.fillRect(cx+8.2,sy+12.2+dy+hy,1.2,1.2);}
  g.restore(); /* text outside the mirror so it never flips */
  dogOverlays(g,cr,cx,sy,P);
}
/* THE GROOMING CARD (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats), as he approved it on 2026-11-23 (draft 2): the sitting body and bars; the tail curled round the
   feet; the near fore paw raised up and out in front of the face; the head nodded down onto it, eyes shut, the tongue out on the
   paw; k the lick frame, 0 the paw at the mouth and 1 the lick drawn down it, the head following. In the card's coat (P) and
   what the cat wears (W); facing is the painter's own (drawGato) */
function catGroomCard(g,P,W,cx,sy,k){
  g.fillStyle="rgba(0,0,0,.15)";g.beginPath();g.ellipse(cx,sy+27,6.5,2.6,0,0,7);g.fill();
  g.strokeStyle=P.tail;g.lineWidth=2.6;g.lineCap="round";g.beginPath();g.moveTo(cx-6.5,sy+21);g.quadraticCurveTo(cx-10.5,sy+23.5,cx-6,sy+26.2);g.stroke();
  g.fillStyle=P.body;g.beginPath();g.roundRect(cx-7,sy+18,12.5,7.5,3.8);g.fill();
  g.fillStyle=P.bar;g.fillRect(cx-4.5,sy+18.5,1.8,6);g.fillRect(cx-1,sy+18.5,1.8,6);
  if(W.band){g.fillStyle=W.band;g.beginPath();g.moveTo(cx+1.4,sy+19.4);g.lineTo(cx+7.8,sy+19.8);g.lineTo(cx+4.4,sy+23.4);g.closePath();g.fill();}
  const pbx=cx+5,pby=sy+25,ptx=cx+10.6,pty=sy+(k?18.2:16.6);
  g.strokeStyle=P.leg;g.lineWidth=2.2;g.lineCap="round";g.beginPath();g.moveTo(pbx,pby);g.quadraticCurveTo(cx+10.2,sy+23.5,ptx,pty);g.stroke();
  g.fillStyle=P.muzzle;g.beginPath();g.ellipse(ptx+0.1,pty-0.4,1.3,1.5,0,0,7);g.fill();
  const hx=cx+5,hy=sy+(k?18:17.3),turn=k?0.62:0.45;
  g.save();g.translate(hx,hy);g.rotate(turn);g.translate(-hx,-hy);
  g.fillStyle=P.head;g.beginPath();g.arc(hx,hy,4.2,0,7);g.fill();
  g.beginPath();g.moveTo(hx-2.8,hy-2.5);g.lineTo(hx-1.8,hy-5.9);g.lineTo(hx,hy-3.5);g.closePath();g.fill();
  g.beginPath();g.moveTo(hx+0.6,hy-3.7);g.lineTo(hx+2.6,hy-5.7);g.lineTo(hx+3,hy-2.5);g.closePath();g.fill();
  g.fillStyle=P.muzzle;g.beginPath();g.arc(hx+1.3,hy+1.9,2,0,7);g.fill();
  g.fillStyle="#26202B";g.fillRect(hx-0.8,hy-0.4,1.8,0.7);g.fillRect(hx+2,hy-0.4,1.8,0.7);
  g.fillStyle="#C4586B";g.fillRect(hx+3.2,hy+0.6,1.1,0.9);
  g.fillStyle="#E8879A";g.beginPath();g.ellipse(hx+3.9,hy+2.4,1.1,k?1.5:1,-0.4,0,7);g.fill();
  g.restore();
  if(W.collar){g.fillStyle=W.collar;g.save();g.translate(cx+5.2,sy+21.8);g.rotate(0.3);g.fillRect(-2.6,-0.7,5.2,1.4);g.restore();
    g.fillStyle="#E0B45C";g.beginPath();g.arc(cx+4.6,sy+23.4,0.9,0,7);g.fill();}}
/* THE CATS' COATS """+CR+""": the card's paint, by name. grey is the street cat's, the default; ginger is the kitchen cat's, as
   drawCat paints her. A record names its coat (coat); each cat's own colour is a later item, for now, as today */
const CATCOAT={grey:{tail:"#6E7278",body:"#8B8F98",bar:"#6E7278",leg:"#7B7F88",head:"#8B8F98",muzzle:"#D8DBE0"},
  ginger:{tail:"#C97F3F",body:"#D98E4A",bar:"#B96F31",leg:"#C97F3F",head:"#D98E4A",muzzle:"#F1E3CE"},
  tabby:{tail:"#6E563F",body:"#8E7256",bar:"#4A3829",leg:"#7D6349",head:"#8E7256",muzzle:"#E9DCC8",mark:"#4A3829"},
  tabbywhite:{tail:"#6E563F",body:"#8E7256",bar:"#4A3829",leg:"#7D6349",head:"#8E7256",muzzle:"#F2EFE8",mark:"#4A3829",chest:"#F2EFE8",paws:"#F2EFE8",blaze:"#F2EFE8"},
  calico:{tail:"#D98E4A",body:"#F2EFE8",bar:null,leg:"#E8E4DC",head:"#F2EFE8",muzzle:"#F7F4EE",patches:[["#D98E4A",0.3,0.35,0.22],["#3A3537",0.68,0.45,0.2],["#D98E4A",0.82,0.75,0.14]],headPatches:[["#3A3537",0.52,0.2,0.17,0.22],["#D98E4A",0.5,0.8,0.17,0.22]],ears:["#3A3537","#D98E4A"],whisker:"#A8A29A"},
  tuxedo:{tail:"#2B2829",body:"#2B2829",bar:null,leg:"#2B2829",head:"#2B2829",muzzle:"#F2EFE8",chest:"#F2EFE8",paws:"#F2EFE8",ear:"#2B2829"},
  points:{tail:"#4A3A31",body:"#EDE3D2",bar:null,leg:"#5A4A40",head:"#EDE3D2",muzzle:"#4A3A31",mask:"#4A3A31",ear:"#4A3A31"},
  greywhite:{tail:"#7F848C",body:"#7F848C",bar:null,leg:"#F2EFE8",head:"#7F848C",muzzle:"#F2EFE8",chest:"#F2EFE8",paws:"#F2EFE8",belly:"#F2EFE8"}};
/* what a cat wears: the cat the wardrobe dresses (wardrobe: true, the kitchen cat), its bandana and collar (wearCat); any other
   cat, none, for now, as today */
const catWear=cr=>cr&&cr.wardrobe===true?{band:saveCol(wearCat.bandana),collar:saveCol(wearCat.collar)}:{band:null,collar:null};
function drawGato(g,cr,sx,sy){ /* every cat, in its record's coat (coat, CATCOAT) and what it wears (catWear). From mq-v299 (round two)
     the kitten of the owner's photographs: the card drawn below, the same for every cat; the kitchen cat is the ginger cat in her
     wardrobe. A coat it does not know is the grey one */
  const P=CATCOAT[cr.coat]||CATCOAT.grey,W=catWear(cr),cx=sx+16,sw=Math.sin(Date.now()/300+(typeof cr.sway==="number"&&isFinite(cr.sway)?cr.sway:7));
  g.save();g.translate(cx,0);g.scale(cr.face,1);g.translate(-cx,0);
  const cpose=catPoseNow(cr,wNow()),held=catCardHeld(cr,wNow());   /* the card asks the same reader as the body (mq-v299): on its back over grooming, and greeting, it stands */
  if(held==="groom"){catGroomCard(g,P,W,cx,sy,Math.floor(Date.now()/CATGROOM.lick)%2);g.restore();return;}   /* grooming (mq-v296) */
  /* A KITTEN'S CARD (round two, from the owner's photographs): a head as wide as its body, wide-set round eyes low on its face, a
     small pink nose over two pale pads, broad ears with pink inside, a short round body on short legs, a full tail carried up.
     Sitting, it sits upright with its tail laid round its feet. Its face looks out of the card, as a kitten looks at you */
  const sit=held==="sit",hx=sit?cx+2.6:cx+5.2,hy=sit?sy+14.4:sy+15.6,ell=(x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();};
  g.fillStyle="rgba(0,0,0,.15)";ell(cx,sy+27,6.5,2.6);
  if(held==="curl"){   /* CURLED UP (the curl's second version, the owner's confirmed goal of 2026-11-24): a round loaf, its paws tucked out of
     sight, its head down at the front with its ears up and its eyes shut, its tail round the front of it and up along its nose */
    const bx=cx-1.2,by=sy+22.4,rx=7.2,ry=5,kx=cx+4.4,ky=sy+23.2,lump=()=>{g.beginPath();g.ellipse(bx,by,rx,ry,0,0,7);};
    g.fillStyle=P.body;lump();g.fill();
    g.save();lump();g.clip();
    if(P.bar){g.fillStyle=P.bar;g.fillRect(bx-4.6,by-ry,1.7,ry*2);g.fillRect(bx-1.6,by-ry,1.7,ry*2);}
    (P.patches||[]).forEach(([c,u,v,sz])=>{g.fillStyle=c;ell(bx-rx+2*rx*u,by-ry+2*ry*v,rx*2*sz,ry*2*sz*1.3);});
    g.restore();
    [-1,1].forEach(sd=>{g.fillStyle=Array.isArray(P.ears)?P.ears[sd<0?0:1]:(P.ear||P.head);g.beginPath();g.moveTo(kx+sd*4,ky-1.8);g.lineTo(kx+sd*3.2,ky-6.4);g.lineTo(kx+sd*0.6,ky-3.6);g.closePath();g.fill();   /* its ears up */
      g.fillStyle="#F2B8C0";g.beginPath();g.moveTo(kx+sd*3.4,ky-2.6);g.lineTo(kx+sd*3.1,ky-5.2);g.lineTo(kx+sd*1.6,ky-3.6);g.closePath();g.fill();});
    g.fillStyle=P.head;ell(kx,ky,4.6,3.9);
    g.save();g.beginPath();g.ellipse(kx,ky,4.6,3.9,0,0,7);g.clip();
    (P.headPatches||[]).forEach(([c],k)=>{g.fillStyle=c;ell(kx+(k?3.4:-3.4),ky-3.2,2.4,2);});
    if(P.headPatch){g.fillStyle=P.headPatch;ell(kx-2.8,ky-2.6,2.8,2.3);}
    if(P.mask){g.fillStyle=P.mask;ell(kx,ky+1.3,2.8,2.2);}
    if(P.blaze){g.fillStyle=P.blaze;g.beginPath();g.moveTo(kx-0.5,ky-2.9);g.lineTo(kx+0.5,ky-2.9);g.lineTo(kx+1.5,ky+1.2);g.lineTo(kx-1.5,ky+1.2);g.closePath();g.fill();}
    g.restore();
    g.strokeStyle="#26202B";g.lineWidth=0.7;g.lineCap="round";[-1,1].forEach(sd=>{g.beginPath();g.moveTo(kx+sd*1.2,ky);g.quadraticCurveTo(kx+sd*2.1,ky+0.7,kx+sd*3,ky);g.stroke();});   /* its eyes shut */
    g.fillStyle="#E8919B";g.beginPath();g.moveTo(kx-0.7,ky+1.3);g.lineTo(kx+0.7,ky+1.3);g.lineTo(kx,ky+2.1);g.closePath();g.fill();
    if(W.collar){g.fillStyle=W.collar;g.fillRect(kx-2.4,ky+3.2,4.8,1);}
    g.strokeStyle=P.tail;g.lineWidth=2.8;g.lineCap="round";g.beginPath();g.moveTo(bx-rx+1,by+ry*0.5);g.quadraticCurveTo(bx-rx+1.5,sy+26.8,bx,sy+26.6);g.quadraticCurveTo(kx+1,sy+26.8,kx+4.4,ky+2.2);g.stroke();   /* its tail round the front of it to its nose */
    g.restore();return;}
  if(held==="back"){   /* asleep on its back: its head laid back toward you with its eyes shut, its pale belly up, four paws in the air */
    const bx=cx+5.4,by=sy+21.4;
    g.strokeStyle=P.tail;g.lineWidth=3;g.lineCap="round";g.beginPath();g.moveTo(cx-6.4,sy+24.6);g.quadraticCurveTo(cx-10.4,sy+25.6,cx-11.4,sy+23.2);g.stroke();
    g.fillStyle=P.body;g.beginPath();g.roundRect(cx-8,sy+19.6,11,7.2,3.6);g.fill();
    if(P.belly||P.chest||!P.mask){g.fillStyle=P.belly||P.chest||P.muzzle;ell(cx-3,sy+21.6,4.4,2.2);}
    [[-7,0.4],[-4.6,-0.4]].forEach(([dx,dy])=>{g.fillStyle=P.leg;g.fillRect(cx+dx,sy+16.4+dy,2.3,3.8);g.fillStyle=P.paws||P.leg;g.fillRect(cx+dx,sy+16+dy,2.3,1.5);});
    [-1,1].forEach(sd=>{g.fillStyle=Array.isArray(P.ears)?P.ears[sd<0?0:1]:(P.ear||P.head);g.beginPath();g.moveTo(bx+sd*5.3,by+2.2);g.lineTo(bx+sd*4.4,by+7.4);g.lineTo(bx+sd*1,by+4.6);g.closePath();g.fill();
      g.fillStyle="#F2B8C0";g.beginPath();g.moveTo(bx+sd*4.5,by+3.2);g.lineTo(bx+sd*4.1,by+6);g.lineTo(bx+sd*2.4,by+4.6);g.closePath();g.fill();});
    g.fillStyle=P.head;ell(bx,by,5.8,5);
    if(P.mask){g.fillStyle=P.mask;ell(bx,by-1.6,3.4,2.8);}
    if(P.blaze){g.fillStyle=P.blaze;g.beginPath();g.moveTo(bx-0.6,by+3.6);g.lineTo(bx+0.6,by+3.6);g.lineTo(bx+1.9,by-1.4);g.lineTo(bx-1.9,by-1.4);g.closePath();g.fill();}
    g.fillStyle=P.muzzle;ell(bx,by-2.6,2.6,1.7);
    g.fillStyle="#E8919B";g.beginPath();g.moveTo(bx-0.9,by-1.5);g.lineTo(bx+0.9,by-1.5);g.lineTo(bx,by-2.5);g.closePath();g.fill();
    g.strokeStyle="#26202B";g.lineWidth=0.8;g.lineCap="round";[-1,1].forEach(sd=>{g.beginPath();g.moveTo(bx+sd*1.6,by+0.1);g.quadraticCurveTo(bx+sd*2.7,by-0.9,bx+sd*3.8,by+0.1);g.stroke();});
    [[-2.2,-0.6],[2.2,-0.6]].forEach(([dx,dy])=>{g.fillStyle=P.leg;g.fillRect(bx+dx-1.1,sy+14.2+dy,2.3,3.4);g.fillStyle=P.paws||P.leg;g.fillRect(bx+dx-1.1,sy+13.8+dy,2.3,1.5);});
    g.restore();return;}
  g.strokeStyle=P.tail;g.lineWidth=3;g.lineCap="round";g.beginPath();
  if(cpose==="greet"){g.moveTo(cx-5.6,sy+21.6);g.quadraticCurveTo(cx-7.6,sy+17,cx-6.6,sy+11.4);g.quadraticCurveTo(cx-6.2,sy+8.6,cx-3.8,sy+9.6);}
  else if(sit){g.moveTo(cx-5,sy+25.6);g.quadraticCurveTo(cx-6.5,sy+27.4+sw*0.3,cx-0.5,sy+27);}
  else{g.moveTo(cx-5.6,sy+21.6);g.quadraticCurveTo(cx-10.5,sy+18+sw*2,cx-8.6,sy+12.6+sw*3);}
  g.stroke();
  const body=()=>{g.beginPath();if(sit)g.ellipse(cx-1,sy+22.2,4.9,5,0,0,7);else g.roundRect(cx-6.6,sy+18.4,11.2,7.4,3.7);};
  g.fillStyle=P.body;body();g.fill();
  g.save();body();g.clip();
  if(P.bar){g.fillStyle=P.bar;if(sit){g.fillRect(cx-5.4,sy+19.6,1.6,5.4);g.fillRect(cx-3,sy+18.2,1.6,7);}else{g.fillRect(cx-4.4,sy+18.6,1.7,6);g.fillRect(cx-1.2,sy+18.6,1.7,6);}}
  (P.patches||[]).forEach(([c,u,v,s])=>{g.fillStyle=c;ell(sit?cx-5.9+9.8*u:cx-6.6+11.2*u,sy+18.4+7.4*v,11.2*s,7.4*s*1.3);});
  if(P.belly){g.fillStyle=P.belly;g.fillRect(cx-7,sy+23,12,3.4);}
  if(P.chest){g.fillStyle=P.chest;if(sit)ell(cx+1.6,sy+22.8,2.9,4.2);else ell(cx+3.4,sy+22.6,2.5,3.3);}
  g.restore();
  if(sit){g.fillStyle=P.paws||P.leg;g.fillRect(cx-0.2,sy+25.6,2.2,1.9);g.fillRect(cx+2.4,sy+25.6,2.2,1.9);}
  else{g.fillStyle=P.leg;g.fillRect(cx-5.4,sy+24.6,2.4,3);g.fillRect(cx+1.6,sy+24.6,2.4,3);
    if(P.paws){g.fillStyle=P.paws;g.fillRect(cx-5.4,sy+26.3,2.4,1.3);g.fillRect(cx+1.6,sy+26.3,2.4,1.3);}}
  if(W.band){g.fillStyle=W.band;g.beginPath();g.moveTo(hx-3.8,hy+4);g.lineTo(hx+3.8,hy+4);g.lineTo(hx,hy+8.2);g.closePath();g.fill();}   /* her neckerchief, under her chin */
  const ears=(col,k)=>{[-1,1].forEach(sd=>{g.fillStyle=Array.isArray(col)?col[sd<0?0:1]:col;g.beginPath();g.moveTo(hx+sd*5.5*k,hy-2.2);g.lineTo(hx+sd*4.3,hy-2.2-5.9*k);g.lineTo(hx+sd*(4.3-3.7*k),hy-4.4);g.closePath();g.fill();});};
  ears(P.ears||P.ear||P.head,1);
  g.fillStyle=P.head;ell(hx,hy,6,5.1);
  g.save();g.beginPath();g.ellipse(hx,hy,6,5.1,0,0,7);g.clip();
  (P.headPatches||[]).forEach(([c],k)=>{g.fillStyle=c;ell(hx+(k?4.4:-4.4),hy-4.2,3.1,2.6);});
  if(P.headPatch){g.fillStyle=P.headPatch;ell(hx-3.6,hy-3.4,3.6,3);}
  if(P.mask){g.fillStyle=P.mask;ell(hx,hy+1.7,3.6,2.9);}
  if(P.blaze){g.fillStyle=P.blaze;g.beginPath();g.moveTo(hx-0.6,hy-3.8);g.lineTo(hx+0.6,hy-3.8);g.lineTo(hx+2,hy+1.6);g.lineTo(hx-2,hy+1.6);g.closePath();g.fill();}
  g.restore();
  g.fillStyle="#F2B8C0";[-1,1].forEach(sd=>{g.beginPath();g.moveTo(hx+sd*4.7,hy-3.1);g.lineTo(hx+sd*4.2,hy-6.3);g.lineTo(hx+sd*2.4,hy-4.5);g.closePath();g.fill();});
  if(P.mark){g.strokeStyle=P.mark;g.lineWidth=0.7;g.lineCap="butt";g.beginPath();g.moveTo(hx-1.6,hy-2.6);g.lineTo(hx-0.9,hy-4);g.lineTo(hx,hy-2.9);g.lineTo(hx+0.9,hy-4);g.lineTo(hx+1.6,hy-2.6);g.stroke();}
  g.fillStyle=P.muzzle;ell(hx,hy+2.7,2.7,1.7);
  g.fillStyle="#26202B";ell(hx-2.7,hy+0.5,1.35,1.45);ell(hx+2.7,hy+0.5,1.35,1.45);
  g.fillStyle="#FFFFFF";g.fillRect(hx-3.3,hy-0.5,0.9,0.9);g.fillRect(hx+2.1,hy-0.5,0.9,0.9);
  g.fillStyle="#E8919B";g.beginPath();g.moveTo(hx-0.9,hy+1.5);g.lineTo(hx+0.9,hy+1.5);g.lineTo(hx,hy+2.5);g.closePath();g.fill();
  g.strokeStyle=P.mouth||"#4A3B3F";g.lineWidth=0.45;g.lineCap="round";g.beginPath();g.moveTo(hx,hy+2.5);g.lineTo(hx,hy+3.2);g.moveTo(hx,hy+3.2);g.quadraticCurveTo(hx-0.6,hy+4.1,hx-1.4,hy+3.5);g.moveTo(hx,hy+3.2);g.quadraticCurveTo(hx+0.6,hy+4.1,hx+1.4,hy+3.5);g.stroke();   /* its mouth */
  g.strokeStyle=P.whisker||"#FFFFFF";g.globalAlpha=0.85;g.lineWidth=0.35;g.beginPath();[-1,1].forEach(sd=>{[[-0.5,-1.1],[0.3,0.2],[1.1,1.5]].forEach(([y0,y1])=>{g.moveTo(hx+sd*2.4,hy+2.6+y0);g.lineTo(hx+sd*7,hy+2.6+y1);});});g.stroke();g.globalAlpha=1;   /* its whiskers */
  if(W.collar){g.fillStyle=W.collar;g.fillRect(hx-3,hy+4.4,6,1.3);
    g.fillStyle="#E0B45C";g.beginPath();g.arc(hx,hy+6.4,0.9,0,7);g.fill();}
  g.restore();
}
/* El Portero (#8, Pili's first robot): a tin man with a clipboard, a shade too still. Square head,
   two amber lamps for eyes, an antenna with a red tip, a riveted barrel body, tread feet. He does
   not bob; he does not blink. Drawn wherever drawPerson would draw him, so every camera sees him. */
function drawRobot(g,sx,sy,lk,o){
  o=o||{};const d=o.dir||"down",tin=lk.shirt||"#9AA3AD",dark="#5B6470",lamp="#F2B705";
  g.fillStyle="rgba(0,0,0,.2)";g.beginPath();g.ellipse(sx+16,sy+28,8,3.5,0,0,7);g.fill();
  g.fillStyle=dark;g.fillRect(sx+9,sy+24,6,4);g.fillRect(sx+17,sy+24,6,4); /* tread feet */
  g.fillStyle=tin;g.beginPath();g.roundRect(sx+8,sy+11,16,13,3);g.fill(); /* the barrel */
  g.strokeStyle="rgba(15,12,20,.4)";g.lineWidth=.8;g.stroke();
  g.fillStyle=dark;[[11,14],[20,14],[11,21],[20,21]].forEach(r=>g.fillRect(sx+r[0],sy+r[1],1.4,1.4)); /* rivets */
  g.fillStyle="#DDE4EA";g.fillRect(sx+13,sy+15,6,7);g.fillStyle="#26202B";[16.5,18,19.5].forEach(yy=>g.fillRect(sx+14,sy+yy,4,0.7)); /* the clipboard, three lines on it */
  g.fillStyle=tin;g.fillRect(sx+5,sy+12,3,8);g.fillRect(sx+24,sy+12,3,8); /* arms, straight down */
  g.fillStyle=lk.skin||"#B8C0C8";g.beginPath();g.roundRect(sx+9.5,sy-1,13,12,2);g.fill(); /* the square head */
  g.strokeStyle="rgba(15,12,20,.4)";g.stroke();
  g.fillStyle=dark;g.fillRect(sx+15.4,sy-5,1.2,4.5);g.fillStyle="#D9342B";g.beginPath();g.arc(sx+16,sy-5.4,1.4,0,7);g.fill(); /* antenna, red tip */
  const ex=d==="left"?-1.5:d==="right"?1.5:0;
  if(d!=="up"){g.fillStyle="#2B2536";g.fillRect(sx+11.5+ex,sy+2.5,4,3.6);g.fillRect(sx+16.5+ex,sy+2.5,4,3.6);
    g.fillStyle=lamp;g.fillRect(sx+12.3+ex,sy+3.3,2.4,2);g.fillRect(sx+17.3+ex,sy+3.3,2.4,2); /* amber lamps */
    g.fillStyle="#2B2536";g.fillRect(sx+13,sy+8,6,1);} /* a slot for a mouth; it does not move */
}
const FACE_DEF={looks:[ /* the engine's own five, the same recipe as the packs': light base, black sockets, nose, stitches — always */
  {id:"clasica",name:{en:"Calaca clásica",es:"Calaca clásica"},base:"#F4F1EA",ring:"#2B2536",dark:"#2B2536",brow:"dots",mark:"#2B2536"},
  {id:"cempasuchil",name:{en:"Cempasúchil",es:"Cempasúchil"},base:"#FFF3D6",ring:"#FF6A00",dark:"#3A1F12",petals:true,brow:"dots",mark:"#FFC300"},
  {id:"catrina",name:{en:"Catrina",es:"Catrina"},base:"#F6F2E8",ring:"#1B1230",dark:"#1B1230",tall:true,brow:"tear",mark:"#8A3FE8",lip:"#C8102E"},
  {id:"turquesa",name:{en:"Turquesa",es:"Turquesa"},base:"#EAF7F5",ring:"#00B8C4",dark:"#12324A",brow:"dots",mark:"#00B8C4",chin:"#00B8C4"},
  {id:"corazon",name:{en:"Corazón",es:"Corazón"},base:"#FBEFEA",ring:"#D9342B",dark:"#2B2536",nose:"heart",mark:"#D9342B",brow:"web"}]};
function faceLooks(){const a=art("facepaint",null);if(!a)return null;
  if(a===true)return FACE_DEF.looks; /* a season may just say "yes" and take the engine's five (Día de Muertos does) */
  if(a.looks&&a.looks.length)return a.looks;if(a.base)return [{id:"pack",name:{en:"Calavera",es:"Calavera"},base:a.base,ring:a.accent||"#F28C28",dark:a.dark||"#2B2536"}];return FACE_DEF.looks;}
function faceLookFor(who,hero){const L=faceLooks();if(!L)return null;
  const i=hero?alePick.hero:(aleHash(who||"?")+alePick.off),lk=L[((i%L.length)+L.length)%L.length];
  const cu=hero&&alePick.custom&&alePick.custom.you;return cu?{...lk,...cu,id:lk.id}:lk;}
/* the shirt's pattern (the owner asked for a few more options
   while fashion review waits; #82: flourishes, patterns and stripes to tell looks apart): drawn INSIDE the shirt's rounded rectangle, in a
   darker or paler take on the shirt's own colour so any shirt wears any pattern. `plain` is the default and draws nothing.
   A pack may add patterns: SHIRT_PATTERNS[id]=(g,x,y,w,h,lk)=>{...} and a row in T().patterns. */
/* his trousers' colour and his pattern's ink (mq-v273): his own choice where the world takes the body and he made one, else
   what they were before, from the outfit and the shirt */
const trousersOf=lk=>{const t=lk&&lk.body&&lk.body.trousers;return typeof t==="string"&&/^#[0-9a-fA-F]{6}$/.test(t)?t:(lk&&lk.outfit==="formal"?"#23262E":"#2E3547");};
const patInk=(lk,before)=>{const c=lk&&lk.body&&lk.body.patcol;return typeof c==="string"&&/^#[0-9a-fA-F]{6}$/.test(c)?c:before;};
const SHIRT_PATTERNS={
  stripes:(g,x,y,w,h,lk)=>{g.fillStyle=patInk(lk,hexDark(lk.shirt,0.72));for(let i=1;i<=3;i++)g.fillRect(x,y+2+i*2.8,w,1.1);},
  dots:(g,x,y,w,h,lk)=>{g.fillStyle=patInk(lk,"rgba(255,255,255,.55)");for(let r=0;r<3;r++)for(let c=0;c<3;c++){g.beginPath();g.arc(x+3+c*4+(r%2)*2,y+3.5+r*3.6,0.9,0,7);g.fill();}},
  flourish:(g,x,y,w,h,lk)=>{g.fillStyle=patInk(lk,"rgba(255,255,255,.5)");[[7,4],[5,7],[9,7],[7,10],[7,7]].forEach(([dx,dy],i)=>{g.beginPath();g.ellipse(x+dx,y+dy,i<4?1.4:1,i<4?2:1,i<4?(i*Math.PI/2):0,0,7);g.fill();});
    g.fillStyle=hexDark(lk.shirt,0.7);g.beginPath();g.arc(x+7,y+7,0.8,0,7);g.fill();},
  /* THE CREW'S FIVE (mq-v273; the owner's pick of 2026-11-17 among the patterns the town's named people proposed): each
     drawn in the pattern's colour where he chose one, else a take on the shirt's own. `stamp`, `steps` and `spatter` are one mark each
     (SHIRT_ONCE, engine/engine3d.js: on a body, once, on the chest), `grid` and `fringe` repeat round him */
  grid:(g,x,y,w,h,lk)=>{g.fillStyle=patInk(lk,hexDark(lk.shirt,0.72));[w/3,2*w/3].forEach(v=>g.fillRect(x+v-0.55,y,1.1,h));[h/3,2*h/3].forEach(v=>g.fillRect(x,y+v-0.55,w,1.1));},
  stamp:(g,x,y,w,h,lk)=>{const c=patInk(lk,"rgba(255,255,255,.55)");g.save();g.translate(x+10.6,y+6);g.rotate(-0.21);g.strokeStyle=c;g.lineWidth=0.9;g.beginPath();g.arc(0,0,2.3,0,7);g.stroke();g.fillStyle=c;g.fillRect(-1.4,-0.45,2.8,0.9);g.restore();},
  steps:(g,x,y,w,h,lk)=>{g.fillStyle=patInk(lk,hexDark(lk.shirt,0.72));for(let k=0;k<4;k++)g.fillRect(x+k*w/4,y+h-2*(k+1),w/4+0.2,2*(k+1));},
  spatter:(g,x,y,w,h,lk)=>{g.fillStyle=patInk(lk,hexDark(lk.shirt,0.72));const d=(a,b,r)=>{g.beginPath();g.arc(x+a,y+b,r,0,7);g.fill();};d(4.5,4.5,1.6);g.fillRect(x+4.1,y+4.5,0.8,4);d(4.5,8.5,0.55);d(7.5,3,0.6);d(9.5,7,1.0);d(11.5,4.5,0.5);d(7.5,10,0.7);},   /* one throw of paint, the drip under its blot: added as a fifth on his word of 2026-11-17 */
  fringe:(g,x,y,w,h,lk)=>{g.fillStyle=patInk(lk,"rgba(255,255,255,.55)");[3,6.5,10].forEach(by=>{g.fillRect(x,y+by,w,1);for(let k=0;k<7;k++){g.beginPath();g.moveTo(x+k*2,y+by+1);g.lineTo(x+k*2+2,y+by+1);g.lineTo(x+k*2+1,y+by+2.5);g.closePath();g.fill();}});}};
/* #301: a pattern is looked up among the patterns this game HAS, never through the table's prototype — a saved look
   keeps any word, and `__proto__` or `valueOf` were "found" and called; the throw left a clip on the canvas and froze the
   picture for whoever boarded a Trolley Pass carrying it (test/engine.smoke.js, grep `#301`) */
function shirtPattern(g,lk,x,y,w,h){const f=Object.prototype.hasOwnProperty.call(SHIRT_PATTERNS,lk.pattern)?SHIRT_PATTERNS[lk.pattern]:null;if(typeof f!=="function")return;g.save();g.beginPath();g.roundRect(x,y,w,h,4);g.clip();f(g,x,y,w,h,lk);g.restore();}
/* THE OUTFITS A WORLD TURNS ON (mq-v257). The engine draws one outfit for every world, `formal` (darker trousers, a collar
   and a tie), and every other outfit word as the everyday clothes. It keeps drawings a world has to ask for, today one:
   `apron`. A pack turns them on by naming them in its own files, as a list of outfit words: `const OUTFITTAKE=["apron"];`,
   the same word its creator's row offers, so `outfits:[["casual","None"],["apron","Apron"]]` with that list gives None, which
   is the everyday clothes as ever, and an apron drawn. Silence is not consent: a world that names none draws every person
   exactly as before, whatever outfit word reaches it. And one does reach it: a save keeps any outfit word of up to eight
   letters and a Trolley Pass carries it, and only another player's look is held to the words this world's creator offers
   (peerLook). So the drawing is gated here, by the world's own list, never by the outfit word alone. A name the engine has
   no drawing for is dropped, as CAMERAS drops a camera it does not know. Read once, as engine.js loads, as CAMERAS is: the
   list goes in a pack file the page loads before engine/boot.js, and one declared in a file loaded after it is never seen.
   It is the world's own `const`, a name of the page's that `window` does not carry, so it is read by its bare name. A list
   written wrong (a word where a list goes, a word in capitals) turns nothing on and says so once at boot (outfitAudit). A
   word from a save is only ever compared with it, never looked up (test/engine.smoke.js, grep "THE APRON IS DRAWN ONLY"). */
const OUTFITOWN=["apron"];   /* the drawings a world turns on; `formal` is every world's, and not one of them */
/* THE GARMENTS (mq-v304; the owner's confirmed goals of 2026-11-26 on the hooded jacket): clothing worn over a person's
   outfit, made in the body's own shapes from the body's own measures (engine/engine3d.js, its block THE HOODED JACKET). A look
   names what it wears in `wear`, a list of the names below; a name not here is worn by nobody, and a look that names none is
   drawn exactly as before. Each row says what the garment is: `hood`, whether it has one; `colours`, the plain colours one is
   chosen from once per person (the owner's answer of 2026-11-26: three plain dark colours); `arm`, which arm takes the hood
   down: "right" or "left", or "either" for one chosen at random per person, room left for later (the owner's answer of
   2026-11-26: the right arm for now); and `pull`, how many seconds the arm takes. Today one garment, worn by no world: it is
   seen on one test body until the owner approves its pictures. */
/* `linings`: the lining that goes with each of the colours, a contrasting one (the owner's answer of 2026-11-26), so the inside
   of the hood and the front read against the cloth, the hood down above all. `wait`: seconds after a person's full body first
   stands before the pull starts, the least and the most, a different moment for each person (the owner's answer of 2026-11-26) */
const GARMENTS=Object.freeze({jacket:Object.freeze({hood:true,colours:Object.freeze(["#2C3E50","#3A3D42","#3E4A36"]),linings:Object.freeze(["#C9B48C","#B7774A","#C8BBA2"]),arm:"right",pull:1.0,wait:Object.freeze([2,4])}),
  /* THE HOODIE (mq-v305; the owner's confirmed goal of 2026-11-27): the jacket's hood hung on a person's own shirt, in the shirt's
     own colour (no `colours`: the look's shirt), its lining a lighter shade of it (`lining`, the share of white mixed in), so each
     wearer keeps their own look; the same arm, pull and wait as the jacket */
  hoodie:Object.freeze({hood:true,lining:0.4,arm:"right",pull:1.0,wait:Object.freeze([2,4])})});
const garmentsOf=lk=>Array.isArray(lk&&lk.wear)?lk.wear.filter((g,i,a)=>typeof g==="string"&&Object.prototype.hasOwnProperty.call(GARMENTS,g)&&a.indexOf(g)===i):[];
const OUTFITON=new Set(typeof OUTFITTAKE!=="undefined"&&Array.isArray(OUTFITTAKE)?OUTFITOWN.filter(o=>OUTFITTAKE.includes(o)):[]);
/* what a world may say in OUTFITTAKE, checked at boot as BUILDER is (buildAudit): a list written wrong turns nothing on, and
   whoever wrote it would see no apron and have no way to find out why. Only a world that declares the list is asked, and it
   is told once, in one line. The words the engine draws: its everyday clothes' own word, every world's `formal`, and the
   drawings a world turns on; any other word is drawn as the everyday clothes, so naming it turns nothing on. */
function outfitAudit(){if(typeof OUTFITTAKE==="undefined")return [];
  const draws=[saveLook(null).outfit,"formal"].concat(OUTFITOWN),
    say=v=>typeof v==="string"?JSON.stringify(v.slice(0,24)):v===null?"null":Array.isArray(v)?"a list":typeof v==="object"?"an object":typeof v==="function"?"a function":String(v);
  if(!Array.isArray(OUTFITTAKE))return ["OUTFITTAKE is "+say(OUTFITTAKE)+", not a list of outfit words such as [\"apron\"], so this world turns no outfit on"];
  const bad=OUTFITTAKE.filter(o=>!draws.includes(o));
  return bad.length?["OUTFITTAKE names "+bad.slice(0,3).map(say).join(", ")+(bad.length>3?" and more":"")+": "+(bad.length>1?"not outfits":"not an outfit")+" this engine draws ("+draws.join(", ")+"), so nothing is turned on for "+(bad.length>1?"them":"it")]:[];}
/* THE APRON A PERSON WEARS, drawn the way it is made and put on (.claude/skills/how-its-made): a bib over the chest and a skirt that hangs
   from the waist over the top of the legs, each cut and hemmed (the darker edge is the sprite's own line), sewn to a
   waistband whose tapes go round the body and are tied in a bow at the back; and a strap from the bib's top corners up round
   the back of the neck. Drawn the strap first, so the bib covers where it is sewn on, then the skirt and the bib, and the
   band last, across the join; the head, drawn after, covers where the strap goes round. It is tied on over the clothes, so it comes
   after the shirt and before the arms, which swing beside it as he walks. From behind (facing up) the bib and the skirt
   are on the far side: what shows is the band across the back and the bow. Light cloth, so it reads against every shirt
   the creator offers and over the dark trousers at a phone's size, with the side away from the light a shade darker and
   the chin's shadow across the top of the bib; all of it inside the 3D camera's card, so nothing is cut off there. Named for
   the person painter it belongs to: a world's own `const` of the same name would stop engine.js from loading at all, and a
   world that paints an apron of its own as a prop would far sooner give its painter the shorter name. */
function drawPersonApron(g,x,y,d){
  const cloth="#EFE9DC",shade="#D3C8B3",hem="rgba(15,12,20,.4)",turn="rgba(96,78,52,.16)";
  /* the band across the skirt's top, and past it the tapes going round him: thinner and in shade, as a tape turning away from
     you is. Drawn the band's full length in its own cloth, the ends ran across the shirt's sides, which stand for his arms
     while he is still, and read as a bar held at the waist */
  const band=()=>{g.fillStyle=shade;g.fillRect(x+9.1,y+16.8,1.5,0.6);g.fillRect(x+21.4,y+16.8,1.5,0.6);
    g.fillStyle=cloth;g.fillRect(x+10.4,y+16.5,11.2,1.2);g.strokeStyle=hem;g.lineWidth=.5;g.strokeRect(x+10.4,y+16.5,11.2,1.2);};
  g.save();g.lineJoin="round";g.lineCap="round";
  if(d==="up"){band();g.strokeStyle=hem;g.lineWidth=.5;
    [[14.5,-0.35],[17.5,0.35]].forEach(([bx,r])=>{g.fillStyle=cloth;g.beginPath();g.ellipse(x+bx,y+16.9,1.8,1.15,r,0,7);g.fill();g.stroke();});
    g.strokeStyle=cloth;g.lineWidth=1;g.beginPath();g.moveTo(x+15.6,y+17.6);g.lineTo(x+14.8,y+20.4);g.moveTo(x+16.4,y+17.6);g.lineTo(x+17.4,y+20.2);g.stroke();
    g.fillStyle=shade;g.beginPath();g.arc(x+16,y+17.1,0.8,0,7);g.fill();
    g.restore();return;}
  g.strokeStyle=cloth;g.lineWidth=1.1;g.beginPath();g.moveTo(x+13.3,y+12.6);g.lineTo(x+14.2,y+9.6);g.moveTo(x+18.7,y+12.6);g.lineTo(x+17.8,y+9.6);g.stroke();
  const skirt=new Path2D();skirt.moveTo(x+10.6,y+17.2);skirt.lineTo(x+21.4,y+17.2);skirt.lineTo(x+22.7,y+24);skirt.quadraticCurveTo(x+16,y+25.4,x+9.3,y+24);skirt.closePath();
  const bib=new Path2D();bib.moveTo(x+13,y+12);bib.lineTo(x+19,y+12);bib.lineTo(x+19.6,y+16.8);bib.lineTo(x+12.4,y+16.8);bib.closePath();
  [skirt,bib].forEach(p=>{g.fillStyle=cloth;g.fill(p);g.save();g.clip(p);g.fillStyle=turn;g.fillRect(x+19.4,y+11,4,15);g.restore();g.strokeStyle=hem;g.lineWidth=.7;g.stroke(p);});
  g.save();g.clip(bib);g.fillStyle=shade;g.fillRect(x+12,y+12,8,0.9);g.restore();
  band();
  g.restore();}
function drawPerson(g,sx,sy,lk,o){
  if(lk&&lk.robot)return drawRobot(g,sx,sy,lk,o);
  o=o||{};const b=o.bob||o.idle||0,d=o.dir||"down",bh=b*0.5;
  g.fillStyle="rgba(0,0,0,.2)";g.beginPath();g.ellipse(sx+16,sy+28,8,3.5,0,0,7);g.fill();
  g.fillStyle=trousersOf(lk);
  g.fillRect(sx+11,sy+20+b,4,7);g.fillRect(sx+17,sy+20-(o.moving?b:0),4,7);
  g.fillStyle=lk.shirt;
  g.beginPath();g.roundRect(sx+9,sy+9+bh,14,13,4);g.fill();
  shirtPattern(g,lk,sx+9,sy+9+bh,14,13); /* stripes, dots, a flourish — the fashion options (#82), plain by default */
  g.strokeStyle="rgba(15,12,20,.35)";g.lineWidth=.8;g.stroke();
  if(lk.outfit==="apron"&&OUTFITON.has("apron"))drawPersonApron(g,sx,sy+bh,d); /* only where the world turned it on (THE OUTFITS A WORLD TURNS ON) */
  if(o.moving){ /* wave-1 walk cycle: arms swing opposite the legs */
    g.fillStyle=lk.shirt;
    g.beginPath();g.roundRect(sx+6.6,sy+11.5+bh+b*0.9,2.6,6.5,1.3);g.fill();
    g.beginPath();g.roundRect(sx+22.8,sy+11.5+bh-b*0.9,2.6,6.5,1.3);g.fill();
    g.strokeStyle="rgba(15,12,20,.3)";g.lineWidth=.7;
    g.beginPath();g.roundRect(sx+6.6,sy+11.5+bh+b*0.9,2.6,6.5,1.3);g.stroke();
    g.beginPath();g.roundRect(sx+22.8,sy+11.5+bh-b*0.9,2.6,6.5,1.3);g.stroke();
  }
  if(lk.outfit==="formal"){
    g.fillStyle="#F2F1EA";g.beginPath();g.moveTo(sx+13,sy+9+bh);g.lineTo(sx+19,sy+9+bh);g.lineTo(sx+16,sy+16+bh);g.closePath();g.fill();
    g.fillStyle="#8E2F3C";g.fillRect(sx+15.2,sy+10.5+bh,1.6,5.5);
  }
  if(o.hero&&petalMoment){ /* the arm comes up with a petal; you look at it */
    g.fillStyle=lk.shirt;g.beginPath();g.roundRect(sx+21.5,sy+3+bh,2.6,9,1.3);g.fill();g.strokeStyle="rgba(15,12,20,.3)";g.lineWidth=.7;g.stroke();
    g.fillStyle=lk.skin;g.beginPath();g.arc(sx+22.8,sy+3+bh,1.5,0,7);g.fill();
    petalShape(g,sx+23.6,sy+2.4+bh,Math.PI*0.85,1.6,petalPal()[3]);}
  g.fillStyle=lk.skin;g.beginPath();g.arc(sx+16,sy+5+bh,6.5,0,7);g.fill();
  g.strokeStyle="rgba(15,12,20,.3)";g.lineWidth=.8;g.stroke();
  const st=lk.style||"cap",hx=sx+16,hy=sy+5+bh;
  /* calavera paint for EVERYONE when the season hands art("facepaint") — the owner asked that
     everyone have it, not only the hero, in a handful of variants, perhaps five. Five looks, and
     every one keeps the four marks that make a skull at this size (a Día de Muertos makeup review,
     2026-09-07): a LIGHT base over the whole face, two big dark sockets (ringed in colour or petals,
     tall ovals for the Catrina), the nose (a heart in one look), the stitched grin (a red lip line in
     one). The extras go where there is room: dots or a web on a brow the hair leaves bare, a tear under
     the eye, a dot on the chin. Never a dark base — the owner ruled out
     an all-dark one, which stops reading as a skeleton. The hero picks; a person's look comes from who they
     are, never from where they stand. Hair and eyes go on over it. */
  const fp=faceLookFor(o.who,!!o.hero);
  const paint=()=>{const brow=["buzz","fade","bald","flat"].includes(st);
    g.save();g.beginPath();g.arc(hx,hy,6.5,0,7);g.clip();
    g.fillStyle=fp.base;g.fillRect(hx-7,hy-7,14,14);
    g.fillStyle=fp.ring;[-2.8,2.8].forEach(dx=>{if(fp.petals){for(let k=0;k<6;k++){g.beginPath();g.arc(hx+dx+Math.cos(k*Math.PI/3)*1.9,hy+0.6+Math.sin(k*Math.PI/3)*1.9,0.9,0,7);g.fill();}}
      else{g.beginPath();g.arc(hx+dx,hy+0.6,2.2,0,7);g.fill();}});
    g.fillStyle=fp.dark;[-2.8,2.8].forEach(dx=>{g.beginPath();if(fp.tall)g.ellipse(hx+dx,hy+0.7,1.5,2.1,0,0,7);else g.arc(hx+dx,hy+0.6,1.6,0,7);g.fill();}); /* the sockets */
    if(fp.nose==="heart"){g.fillStyle=fp.mark||fp.ring;g.beginPath();g.arc(hx-0.6,hy+3,0.65,0,7);g.arc(hx+0.6,hy+3,0.65,0,7);g.fill();g.beginPath();g.moveTo(hx-1.2,hy+3.2);g.lineTo(hx+1.2,hy+3.2);g.lineTo(hx,hy+4.4);g.closePath();g.fill();}
    else{g.fillStyle=fp.dark;g.beginPath();g.moveTo(hx-0.9,hy+3.9);g.lineTo(hx+0.9,hy+3.9);g.lineTo(hx,hy+2.6);g.closePath();g.fill();}
    if(fp.lip){g.fillStyle=fp.lip;g.fillRect(hx-2.6,hy+4.5,5.2,1.1);} /* the Catrina's red mouth under the stitches */
    g.fillStyle=fp.dark;g.fillRect(hx-3.2,hy+5.2,6.4,0.8);[-2.2,-0.8,0.6,2].forEach(dx=>g.fillRect(hx+dx,hy+4.6,0.6,1.9)); /* the stitched grin, always dark */
    if(fp.chin){g.fillStyle=fp.chin;g.beginPath();g.arc(hx,hy+7,0.7,0,7);g.fill();}
    if(fp.brow==="tear"){g.fillStyle=fp.mark||fp.ring;g.beginPath();g.moveTo(hx-2.8,hy+2.9);g.lineTo(hx-2.1,hy+4.2);g.lineTo(hx-3.5,hy+4.2);g.closePath();g.fill();}
    else if(brow&&fp.brow==="dots"){g.fillStyle=fp.mark||fp.ring;[-1.8,0,1.8].forEach((dx,i)=>{g.beginPath();g.arc(hx+dx,hy-3.3-(i===1?0.6:0),0.55,0,7);g.fill();});}
    else if(brow&&fp.brow==="web"){g.strokeStyle=fp.mark||fp.ring;g.lineWidth=0.5;g.beginPath();g.moveTo(hx-2.2,hy-4.6);g.lineTo(hx+2.2,hy-2.4);g.moveTo(hx+2.2,hy-4.6);g.lineTo(hx-2.2,hy-2.4);g.moveTo(hx-2.4,hy-3.5);g.lineTo(hx+2.4,hy-3.5);g.stroke();}
    g.restore();g.fillStyle=lk.hair;};
  if(fp)paint();
  /* hair v3: clipped to the actual skull, so every style fits clean */
  const inHead=fn=>{g.save();g.beginPath();g.arc(hx,hy,6.5,0,7);g.clip();g.fillStyle=lk.hair;fn();g.restore();g.fillStyle=lk.hair;};
  g.fillStyle=lk.hair;
  const capFill=(h)=>{inHead(()=>{g.fillRect(hx-7,hy-8,14,h);
    g.beginPath();g.ellipse(hx,hy-8+h,7,1.3,0,0,Math.PI);g.fill();});}; /* soft hairline, no hard bar */
  if(st==="cap"){capFill(6.2);inHead(()=>{g.fillRect(hx-7,hy-3.2,2,4.4);g.fillRect(hx+5,hy-3.2,2,4.4);});}
  else if(st==="buzz"){g.globalAlpha=.9;capFill(4.6);g.globalAlpha=1;}
  else if(st==="beard"){ /* #132. This drawing used to be called "long", and the owner was right:
    a rounded mass that CLOSES under the chin, with the face punched out of it, is the silhouette
    of a beard, not of long hair. It keeps the drawing and takes the honest name — the game had no
    beard and now does. The paint is re-stamped inside the face window so the calavera still lands
    on the jaw, with the beard framing it. */
    g.beginPath();g.roundRect(hx-8.6,hy-7.6,17.2,17.6,7);g.fill();
    g.strokeStyle="rgba(15,12,20,.3)";g.lineWidth=.8;g.stroke();
    g.fillStyle=lk.skin;g.beginPath();g.arc(hx,hy+0.4,5.7,0,7);g.fill();if(fp)paint();
    g.fillStyle=lk.hair;capFill(5.2);}
  else if(st==="long"){ /* #132, the real one: the mass stays BESIDE and BEHIND the head and falls
    past the shoulders, and the jaw is left open — that open jaw is the whole difference between
    long hair and a beard. Two lengths down the sides, wider at the bottom than at the temple so it
    hangs rather than clamps, a soft crown over the top, and a darker inner edge so the near side
    reads in front of the far one. */
    const fall=(sx)=>{g.beginPath();
      g.moveTo(hx+sx*5.4,hy-5.2);            /* temple */
      g.quadraticCurveTo(hx+sx*8.6,hy-1.2,hx+sx*8.0,hy+5.0);   /* out over the ear, then down */
      g.quadraticCurveTo(hx+sx*7.6,hy+9.4,hx+sx*5.2,hy+10.6);  /* the tip, past the jaw */
      g.quadraticCurveTo(hx+sx*4.2,hy+6.0,hx+sx*4.4,hy+0.6);   /* back up the inside, clear of the chin */
      g.quadraticCurveTo(hx+sx*4.6,hy-3.0,hx+sx*5.4,hy-5.2);g.closePath();g.fill();};
    fall(-1);fall(1);
    g.strokeStyle="rgba(15,12,20,.28)";g.lineWidth=.7;
    [-1,1].forEach(sx=>{g.beginPath();g.moveTo(hx+sx*4.5,hy+0.2);
      g.quadraticCurveTo(hx+sx*4.3,hy+6.2,hx+sx*5.2,hy+10.2);g.stroke();});
    g.fillStyle=lk.hair;capFill(6.0);}
  else if(st==="curly"){ /* v5: dense curly wreath, ear to ear, with inner volume */
    for(let a=0;a<7;a++){const ang=Math.PI*(1.0+a/6);
      g.beginPath();g.arc(hx+6.3*Math.cos(ang),hy+6.0*Math.sin(ang),3.1,0,7);g.fill();}
    for(let a=0;a<5;a++){const ang=Math.PI*(1.08+a*0.21);
      g.beginPath();g.arc(hx+3.8*Math.cos(ang),hy-1.6+3.4*Math.sin(ang),2.6,0,7);g.fill();}
    g.strokeStyle="rgba(15,12,20,.22)";g.lineWidth=.7;
    g.beginPath();g.arc(hx,hy-1.2,7.2,Math.PI*1.02,-Math.PI*0.02);g.stroke();}
  else if(st==="spiky"){capFill(4.8);
    [[-4.4,-5.2],[-1.5,-6.6],[1.5,-6.6],[4.4,-5.2]].forEach(p=>{
      g.beginPath();g.moveTo(hx+p[0]-1.4,hy+p[1]+1.6);g.lineTo(hx+p[0],hy+p[1]-2.8);g.lineTo(hx+p[0]+1.4,hy+p[1]+1.6);g.closePath();g.fill();});}
  else if(st==="pony"){capFill(6.2);
    g.beginPath();g.arc(hx+5.6,hy-4.4,1.9,0,7);g.fill();
    g.beginPath();g.roundRect(hx+6.2,hy-4.2,2.6,9,1.3);g.fill();}
  else if(st==="afro"){ /* #133 "fro is also offf". Three flat circles at one brightness read as a
    helmet, not as hair: nothing said which part was nearer the light. Rebuilt on the lessons the
    petals taught — silhouette first, then a value range. A wider crown that clears the skull on
    both sides so the outline is unmistakable; a bumpy edge so it is hair and not a dome; a lit
    cap up and left and a shadow tucked under and right, both in the hair's own colour, so it has
    a near side and a far side. */
    /* Every circle goes into ONE path so the whole crown is a single silhouette, then that one
       shape is filled with a single gradient. Shading it with overlaid blobs left a hard lens
       across the mass that read as another object sitting on the hair; a gradient has no seam
       anywhere, because there is only one fill. */
    const crown=new Path2D();
    crown.arc(hx,hy-7.0,7.1,0,7);                                  /* the mass, proud of the head — its
                                                                      lower edge clears the eyes */
    [[-6.0,-5.4,2.9],[6.0,-5.4,2.9],[-4.6,-9.8,2.8],[4.6,-9.8,2.8],[0,-11.6,2.9]]
      .forEach(p=>{crown.moveTo(hx+p[0]+p[2],hy+p[1]);crown.arc(hx+p[0],hy+p[1],p[2],0,7);});
    const gr=g.createLinearGradient(hx-6,hy-13,hx+7,hy+0);
    gr.addColorStop(0,hexLite(lk.hair,0.26));                      /* the lit side, up and to the left */
    gr.addColorStop(0.55,lk.hair);
    gr.addColorStop(1,hexDark(lk.hair,0.62));                      /* the heavy side, under and to the right */
    g.fillStyle=gr;g.fill(crown);g.fillStyle=lk.hair;
    capFill(4.2);}
  else if(st==="mohawk"){ /* shaved sides, one jagged proud crest */
    g.globalAlpha=.3;capFill(3.2);g.globalAlpha=1;
    g.beginPath();g.moveTo(hx-2.3,hy-4.4);
    g.lineTo(hx-2.7,hy-9.2);g.lineTo(hx-1.2,hy-8.2);g.lineTo(hx-0.5,hy-12.8);
    g.lineTo(hx+0.9,hy-9.6);g.lineTo(hx+1.7,hy-12);g.lineTo(hx+2.7,hy-8.2);g.lineTo(hx+2.3,hy-4.4);
    g.closePath();g.fill();
    g.strokeStyle="rgba(15,12,20,.4)";g.lineWidth=.8;g.stroke();}
  else if(st==="edgar"){ /* the Edgar: dense straight fringe, crisp line — the bar is the point */
    inHead(()=>{g.fillRect(hx-7,hy-8,14,7.3);});
    g.globalAlpha=.35;inHead(()=>{g.fillRect(hx-7,hy-0.7,2.2,3.4);g.fillRect(hx+4.8,hy-0.7,2.2,3.4);});g.globalAlpha=1;}
  else if(st==="fade"){ /* taper fade: short top, sides melting away */
    capFill(4.4);
    g.globalAlpha=.5;inHead(()=>{g.fillRect(hx-7,hy-3.6,2.4,2.6);g.fillRect(hx+4.6,hy-3.6,2.4,2.6);});
    g.globalAlpha=.22;inHead(()=>{g.fillRect(hx-7,hy-1,2.4,2.6);g.fillRect(hx+4.6,hy-1,2.4,2.6);});g.globalAlpha=1;}
  else if(st==="mullet"){ /* v7: built like "long" — mane behind the head, collar-high in the center, party tails at the shoulders */
    g.beginPath();g.roundRect(hx-8.2,hy-6.8,16.4,12,6);g.fill();
    g.beginPath();
    g.moveTo(hx-8.2,hy+2);g.lineTo(hx-8.2,hy+9.5);g.lineTo(hx-6.4,hy+7);
    g.lineTo(hx-4.6,hy+10.5);g.lineTo(hx-3.2,hy+6.5);g.lineTo(hx+3.2,hy+6.5);
    g.lineTo(hx+4.6,hy+10.5);g.lineTo(hx+6.4,hy+7);g.lineTo(hx+8.2,hy+9.5);
    g.lineTo(hx+8.2,hy+2);g.closePath();g.fill();
    g.strokeStyle="rgba(15,12,20,.3)";g.lineWidth=.8;g.stroke();
    g.fillStyle=lk.skin;g.beginPath();g.arc(hx,hy+0.4,5.7,0,7);g.fill();if(fp)paint();
    g.fillStyle=lk.hair;capFill(4.8);}
  else if(st==="broccoli"){ /* fluffy high crown, clean sides */
    [[-3.4,-6.6],[0,-8],[3.4,-6.6],[-1.8,-5.2],[1.8,-5.2],[0,-5.8]].forEach(p=>{
      g.beginPath();g.arc(hx+p[0],hy+p[1],2.7,0,7);g.fill();});
    g.globalAlpha=.3;capFill(2.6);g.globalAlpha=1;}
  else if(st==="braids"){capFill(6.6);
    const seg=(x2,k)=>{g.fillStyle=lk.hair;g.beginPath();g.roundRect(x2,hy-0.6+k*3.1,3.2,3.5,1.6);g.fill();
      g.strokeStyle="rgba(15,12,20,.35)";g.lineWidth=.7;g.stroke();
      g.fillStyle="rgba(255,255,255,.14)";g.fillRect(x2+0.7,hy+0.1+k*3.1,1,1.4);};
    for(let k=0;k<3;k++){seg(hx-8.7+(k%2?0.9:0),k);seg(hx+5.5-(k%2?0.9:0),k);}
    g.fillStyle="#C0392B";
    g.beginPath();g.arc(hx-6.9,hy+9.7,1.25,0,7);g.fill();
    g.beginPath();g.arc(hx+6.9,hy+9.7,1.25,0,7);g.fill();
    g.fillStyle=lk.hair;}
  else if(st==="flat"){capFill(3.6);
    g.fillRect(hx-6.3,hy-11.6,12.6,6);
    g.fillRect(hx-6.9,hy-6.4,1.9,2.6);g.fillRect(hx+5,hy-6.4,1.9,2.6);}
  else if(st==="buns"){capFill(5.2);
    g.beginPath();g.arc(hx-5.4,hy-7.2,3,0,7);g.fill();
    g.beginPath();g.arc(hx+5.4,hy-7.2,3,0,7);g.fill();
    g.fillStyle="#C0392B";
    g.beginPath();g.arc(hx-5.4,hy-5,1,0,7);g.fill();
    g.beginPath();g.arc(hx+5.4,hy-5,1,0,7);g.fill();}
  /* bald: nothing at all */
  if(lk.hat==="hard"){ /* hard hat crew: safety first, hair second */
    g.fillStyle="#F2C230";g.beginPath();g.arc(hx,hy-0.4,6.9,Math.PI,0);g.closePath();g.fill();
    g.fillStyle="#D9A81C";g.fillRect(hx-8,hy-0.9,16,1.9);
    g.strokeStyle="rgba(15,12,20,.35)";g.lineWidth=.8;
    g.beginPath();g.arc(hx,hy-0.4,6.9,Math.PI,0);g.stroke();
  }
  const ex=d==="left"?-2:d==="right"?2:0, ey=d==="up"?-1:1;
  /* the occasional blink, offset per person so the crowd never blinks in unison */
  if(d!=="up"&&Math.floor(Date.now()/130+sx*0.7+sy)%37!==0){
    g.fillStyle="#26202B";g.fillRect(sx+13.5+ex,sy+4.5+ey+bh,1.6,1.6);g.fillRect(sx+17+ex,sy+4.5+ey+bh,1.6,1.6);}
}
/* ---------- ALEBRIJES (asked for on 2026-09-07: the dog still looks like himself, in different
   colours and perhaps tiny wings; Pili's direction the same day) ----------
   An alebrije is a real animal in impossible colours. The first cut striped the animal and the
   owner said it looked struck through. Now, inside the animal's own alpha mask (the silhouette is
   byte-identical, and the test says so): the coat is TINTED (source-atop, 62%, the contact shadow
   clipped out), the animal's own darks are pulled back (multiply with the untreated draw, so the
   eye stays an eye), at most five small marks go where the kind has room (a spine of dots on a
   saddle, scales on a flank, the inner ears, a chevron on a wing), the tips take the accent —
   and the wingless get tiny wings rooted in the withers: folded back along the back at rest,
   one beat a step only while the animal is going somewhere, each painted whole on its own sheet
   and laid behind the animal, so they never cross the face. All of it sits where bodyRide says
   the body and the head are in this pose. Five looks, the same five on every kind, so a park full of
   critters reads as one night. Colours are content's (art("alebrije") may hand {looks:[…]});
   the engine keeps a default. */
const ALEB_DEF={looks:[
  {id:"fuego",name:{en:"Ember",es:"Fuego"},tint:"#FF6A00",pat:"#FFC300",accent:"#FF2E88",wings:true},
  {id:"cielo",name:{en:"Sky",es:"Cielo"},tint:"#00D9E8",pat:"#FFE9F2",accent:"#8A3FE8",wings:true},
  {id:"selva",name:{en:"Jungle",es:"Selva"},tint:"#7CFF3D",pat:"#12B39B",accent:"#FFC300",wings:false},
  {id:"cempasuchil",name:{en:"Marigold",es:"Cempasúchil"},tint:"#FFC300",pat:"#FF6A00",accent:"#FF2E88",wings:false},
  {id:"medianoche",name:{en:"Midnight",es:"Medianoche"},tint:"#8A3FE8",pat:"#FF2E88",accent:"#00D9E8",wings:true}]};
function alebLooks(){const a=art("alebrije",null);if(!a)return null;
  if(Array.isArray(a))return ALEB_DEF.looks.map((l,i)=>({...l,tint:a[i%a.length]||l.tint}));
  return (a.looks&&a.looks.length)?a.looks:ALEB_DEF.looks;}
/* the player's picks: one per named animal, one for the hero, an offset that shifts the crowd */
let alePick={hero:0,off:0,animals:{},custom:{}};
/* `custom` is the seam for a later editor (the owner asked that the architecture leave room
   to customise an alebrije's look later): custom[key] = {tint,pat,accent,wings} for an animal by name, or
   custom.you = {base,ring,dark,...} for the face — laid over the picked look's fields. Nothing writes it yet. */
try{const a0=JSON.parse(localStorage.getItem(SK("ale"))||"{}");if(a0&&typeof a0==="object")alePick={hero:a0.hero|0,off:a0.off|0,animals:(a0.animals&&typeof a0.animals==="object")?a0.animals:{},custom:(a0.custom&&typeof a0.custom==="object")?a0.custom:{}};}catch(e){}
function alePersist(){mqStore(SK("ale"),JSON.stringify(alePick));}
const aleHash=str=>{let h=2166136261>>>0;for(let i=0;i<String(str).length;i++){h^=String(str).charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;};
/* A SAVED PICK IS CLEANED WHERE IT IS READ (mq-v289). An animal's pick is read from
   the save under the animal's NAME, and a dog's name is typed in play. Read as it was saved, a pick that was not a number
   named no look, and a dog named "constructor" or "toString" read the save's own machinery as his pick: either threw
   here, inside whoever asked. One card's painter survives that; the 3D camera's frame, which now asks for every dog
   (dogPaintCard, engine/engine3d.js), does not. So a pick counts only if it reads as a number, as it always did (its
   whole part); anything else is as if nothing was saved, and the animal wears the look its name gives it. Every pick
   that named a look before names the same look now */
function alePickOf(k){if(!Object.prototype.hasOwnProperty.call(alePick.animals,k))return null;const v=alePick.animals[k];if(v===undefined)return null;
  const n=Number(v);return isFinite(n)?Math.trunc(n):null;}
function alebLookFor(kind,name){const L=alebLooks();if(!L)return null;
  const k=name||kind,sv=alePickOf(k),i=sv!==null?sv:(aleHash(k)+alePick.off),lk=L[((i%L.length)+L.length)%L.length];
  const cu=alePick.custom&&Object.prototype.hasOwnProperty.call(alePick.custom,k)&&alePick.custom[k];return cu&&lk?{...lk,...cu,id:lk.id}:lk;}
/* WHOSE LOOK AN ANIMAL WEARS ON THE NIGHT: his name's, or, with none, his kind's — and the office dog in the program wears DOG's
   (key "dog"), so on the night of alebrijes he is painted in the look he always was, and a look picked for him is the one he
   had (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog). His name in the Settings list is the office dog's
   person's (the npc "fred", whose side quest his treats open), as the wardrobe calls him; any other animal's as before */
const aleKeyOf=c=>c.name||(typeof c.ale==="string"&&c.ale?c.ale:"")||(c.role==="office"&&isDog(c)?"dog":c.kind);   /* ale: the key of the engine's own animal a critter was (the kitchen cat's "cat"), so her look and any pick saved for her are kept (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats) */
const aleLookOf=c=>alebLookFor(c.name?c.kind:aleKeyOf(c),c.name);
const aleLabelOf=c=>c.name||(c.role==="office"&&isDog(c)?shortName("fred"):"")||npcName(c.kind)||c.kind;
const wildTmp={a:null,b:null};
function wildScratch(which,W,H){let c=wildTmp[which];if(!c||c.width!==W||c.height!==H){c=wildTmp[which]=document.createElement("canvas");c.width=W;c.height=H;}return c;}
/* the marks each kind has room for, where its wings root and where its eye is; cx is the sprite's centre column. A mark
   on the body is placed from sb and one on the head from sh — where bodyRide says the body and the head are now — and
   the eye ring from sh too, so neither is left at the standing pose. WINGS are [x,y,len]: the root at the WITHERS, the
   top of the shoulders just behind the neck, sunk 1–1.5 px into the back (a wing goes INTO the shoulder, the way a
   piñata's cone goes on with a tab: until mq-v234 they sat mid-back, 1–3 px above it, with daylight between); len is
   the forewing's, short enough that open or folded no tip rises above the head: the dog still looks like himself, with
   perhaps tiny wings, as this night was asked for at the top of this section. */
/* THE NIGHT OF ALEBRIJES ON THE KITTEN'S CARD (mq-v299, the cats' second round redrew every cat's card): its wings at its withers,
   the top of its back just behind its head; one ring round both its eyes, as the chi's goes round both of his, since it looks out
   of its card; its marks on its two bars and its ear tips; each where that drawing of the card puts it (catCardHeld). Grooming,
   the grooming card's, which is the card of round one, as they always were */
const ALEBGATO=Object.freeze({
  stand:{wings:[-1.6,19.6,6],eye:[5.2,16.1,5],marks:(g,l,cx,sb,sh)=>{g.fillStyle=l.pat;g.fillRect(cx-4.4,sb+18.6,1.7,6);g.fillRect(cx-1.2,sb+18.6,1.7,6);
    g.fillStyle=l.accent;g.beginPath();g.arc(cx+1.1,sh+8.6,0.8,0,7);g.arc(cx+9.3,sh+8.6,0.8,0,7);g.fill();}},
  sit:{wings:[-4.3,20.4,5],eye:[2.6,14.9,5],marks:(g,l,cx,sb,sh)=>{g.fillStyle=l.pat;g.fillRect(cx-5.4,sb+19.6,1.6,5.4);g.fillRect(cx-3,sb+18.2,1.6,7);
    g.fillStyle=l.accent;g.beginPath();g.arc(cx-1.5,sh+7.3,0.8,0,7);g.arc(cx+6.7,sh+7.3,0.8,0,7);g.fill();}},
  groom:{wings:[0.5,19.5,6],eye:[6.9,17.1,3.2],marks:(g,l,cx,sb,sh)=>{g.fillStyle=l.pat;g.fillRect(cx-4.5,sb+18.5,1.8,6);g.fillRect(cx-1,sb+18.5,1.8,6);
    g.fillStyle=l.accent;g.beginPath();g.arc(cx+4.2,sh+12.4,0.8,0,7);g.arc(cx+8.6,sh+12.6,0.8,0,7);g.fill();}},
  back:{wings:[-4,20.8,5],eye:[5.4,21,4.6],marks:(g,l,cx,sb,sh)=>{g.fillStyle=l.accent;g.beginPath();g.arc(cx+1.3,sh+27.6,0.8,0,7);g.arc(cx+9.5,sh+27.6,0.8,0,7);g.fill();}},
  /* curled up (the curl's second version): its wings on its back, the ring round its two shut eyes, its marks on its bars and its ear tips */
  curl:{wings:[-2.6,17.6,5],eye:[4.4,23.2,4.4],marks:(g,l,cx,sb,sh)=>{g.fillStyle=l.pat;g.fillRect(cx-5.8,sb+17.4,1.7,10);g.fillRect(cx-2.8,sb+17.4,1.7,10);
    g.fillStyle=l.accent;g.beginPath();g.arc(cx+1.2,sh+16.8,0.8,0,7);g.arc(cx+7.6,sh+16.8,0.8,0,7);g.fill();}}});
const ALEB_KIND={
  beagle:{wings:[1,18,7],eye:[7.6,15.2,3.0],marks:(g,l,cx,sb,sh)=>{g.fillStyle=l.pat;for(let i=0;i<4;i++){g.beginPath();g.arc(cx-4+i*2,sb+16.4,0.55,0,7);g.fill();}
    g.fillStyle=l.accent;g.fillRect(cx+3.4,sh+19.4,1.6,1.4);}}, /* spine on the saddle, the ear tip */
  lab:{wings:[1.5,17,6.2],eye:[9,13.5,2.8],marks:(g,l,cx,sb,sh)=>{g.strokeStyle=l.pat;g.lineWidth=0.8;[18,21].forEach((yy,r)=>{for(let i=0;i<3;i++){g.beginPath();g.arc(cx-5+i*3+(r?1.5:0),sb+yy,1.2,Math.PI,0);g.stroke();}});
    g.fillStyle=l.accent;g.fillRect(cx+3,sh+15.8,2,1.6);}}, /* scales on the flank, the ear tip */
  chi:{wings:[0.5,21.3,5],eye:[5.9,15,2.8],marks:(g,l,cx,sb,sh)=>{g.fillStyle=l.accent;g.fillRect(cx+2.4,sh+10.6,1.4,1.6);g.fillRect(cx+7,sh+10.2,1.4,1.6);
    g.fillStyle=l.pat;g.beginPath();g.arc(cx+3.1,sh+9.9,0.45,0,7);g.arc(cx+7.7,sh+9.5,0.45,0,7);g.fill();}}, /* the ears only */
  dog:{wings:[1.5,16.5,7.5],eye:[8.8,12.8,2.6],marks:(g,l,cx,sb,sh)=>{g.fillStyle=l.pat;g.beginPath();g.arc(cx-3,sb+18,2.4,0,7);g.fill();g.beginPath();g.arc(cx+3.4,sb+20.6,1.9,0,7);g.fill();
    g.fillStyle=l.accent;g.beginPath();g.arc(cx-9.6,sb+16.5,1.2,0,7);g.fill();}}, /* the merle patches, the tail tip; the ring on his eye, not his nose (mq-v234) */
  cat:{wings:[0.5,19.5,6],eye:[6.9,17.1,3.2],marks:(g,l,cx,sb,sh)=>{g.fillStyle=l.pat;g.fillRect(cx-4.5,sb+18.5,1.8,6);g.fillRect(cx-1,sb+18.5,1.8,6);
    g.fillStyle=l.accent;g.beginPath();g.arc(cx+4.2,sh+12.4,0.8,0,7);g.arc(cx+8.6,sh+12.6,0.8,0,7);g.fill();}}, /* the two bars, the ear tips */
  gato:{wings:an=>ALEBGATO[catCardHeld(an||{},wNow())].wings,eye:an=>ALEBGATO[catCardHeld(an||{},wNow())].eye,marks:(g,l,cx,sb,sh,an)=>ALEBGATO[catCardHeld(an||{},wNow())].marks(g,l,cx,sb,sh)},   /* by the drawing its card is (mq-v299) */
  pigeon:{eye:[4.35,18.25,2.2],marks:(g,l,cx,sb)=>{g.strokeStyle=l.pat;g.lineWidth=0.9;g.beginPath();g.moveTo(cx-3.5,sb+21.5);g.lineTo(cx-1.5,sb+20);g.lineTo(cx+0.5,sb+21.5);g.stroke();}}, /* one chevron */
  loro:{tint:0.75,eye:an=>loroCoatOf(an)?[4.0,15.3,2.0]:[0.6,4.9,2.2],   /* the macaw's eye is where his card draws it (mq-v297) */
    marks:(g,l,cx,sb)=>{g.strokeStyle=l.pat;g.lineWidth=0.9;[16,19].forEach(yy=>{g.beginPath();g.moveTo(cx-1.3,sb+yy+1);g.lineTo(cx,sb+yy);g.lineTo(cx+1.3,sb+yy+1);g.stroke();});}},
  butterfly:{tint:0.95,marks:(g,l,cx,sb)=>{g.fillStyle=l.pat;g.beginPath();g.arc(cx-2.6,sb+11.5,1,0,7);g.arc(cx+2.6,sb+11.5,1,0,7);g.fill();}}, /* an eye on each upper wing */
  colibri:{eye:[3.6,10.2,2.2],marks:(g,l,cx,sb)=>{g.fillStyle=l.accent;g.beginPath();g.arc(cx+3.3,sb+12.1,1.1,0,7);g.fill();}} /* the gorget, at the throat: on the head, riding with it, it painted his eye out (mq-v234) */
};
ALEB_KIND.aussie=ALEB_KIND.dog;   /* the office dog in the program wears the alebrije's marks where DOG wore them: his card is DOG's (mq-v295) */
/* hexDark multiplies toward black, which is right for a shadow and useless for a highlight:
   a near-black hair times 1.3 is still near-black. hexLite mixes toward white instead, so the
   lit side of dark hair actually lifts (#133). */
const hexLite=(h,f)=>{const n=parseInt(String(h).slice(1),16);if(isNaN(n))return h;
  const m=c=>Math.round(c+(255-c)*f);return "rgb("+m((n>>16)&255)+","+m((n>>8)&255)+","+m(n&255)+")";};
const hexDark=(h,f)=>{const n=parseInt(String(h).slice(1),16);if(isNaN(n))return h;return "rgb("+(((n>>16)&255)*f|0)+","+(((n>>8)&255)*f|0)+","+((n&255)*f|0)+")";};
/* THE WINGS BEAT WITH THE STEP: one beat a step, read off the step's own progress and offset per animal, and only while
   the animal is going somewhere — so a resting alebrije's wings lie folded and two dogs trotting side by side do not beat
   as one. Never the clock: until mq-v234 every wing in the world flipped on Date.now()/110, together, asleep or awake. */
const aleBeat=(a,key)=>!!(a&&a.moving)&&(((a.mt||0)+(aleHash(key)%1000)/1000)%1)<0.5;
function wildWing(g,l,K,cx,sb,fore,open){ /* ONE cut-paper wing, painted the ordinary way on its own sheet (Pili, 2026-09-07: "an edge
  all the way round, ribs in the pattern colour, bites out of the trailing edge"). Until mq-v234 both wings were painted
  stroke by stroke under one destination-over, so each stroke went UNDER the one before: the ribs hid under their own
  fill, the bites showed as bumps, the forewing ended up behind the hindwing. Drawn here at a length of 8 and scaled to
  the kind's; rooted at the withers (K), folded back along the back at rest and lifted, never past the head, on the beat.
  The forewing ends in three stepped feathers with a cut between each — the bites are cuts in the paper, not dots on it —
  and the hindwing, a shade darker because it is the layer behind, peeks out above it. */
  const L=(fore?1:0.72)*K[2],k=L/8,edge=hexDark(l.accent,0.5);
  g.save();g.translate(cx+K[0]-(fore?0:0.8),sb+K[1]+(fore?0:0.3));
  g.rotate(fore?(open?0.9:0.5):(open?1.12:0.72));                 /* positive lifts the tip: back and up, never into the legs */
  g.scale(k,k);
  const cut=()=>{g.beginPath();
    if(fore){g.moveTo(0,-0.8);g.quadraticCurveTo(-2.6,-4.2,-8,-2.4);g.lineTo(-6.6,-1.5);g.lineTo(-7.3,-0.4);g.lineTo(-6,-0.2);g.lineTo(-6.3,0.9);g.quadraticCurveTo(-3,1.4,0,0.8);}
    else{g.moveTo(0,-0.6);g.quadraticCurveTo(-2.4,-3.8,-6.8,-2.6);g.quadraticCurveTo(-8,-1.9,-7.2,-0.8);g.lineTo(-5.9,-0.7);g.lineTo(-6.3,0.4);g.quadraticCurveTo(-3,1.3,0,0.7);}
    g.closePath();};
  cut();g.fillStyle=fore?l.accent:hexDark(l.accent,0.86);g.fill();                                                                 /* the paper */
  g.save();g.globalCompositeOperation="source-atop";g.strokeStyle=l.pat;g.lineWidth=0.5/k;g.lineCap="round";g.beginPath();    /* the ribs, on the paper */
  (fore?[[-7.4,-2.1],[-6.8,-0.8],[-5.7,0.5]]:[[-6.9,-2.1],[-6,-0.5]]).forEach(p=>{g.moveTo(-0.6,-0.4);g.lineTo(p[0],p[1]);});g.stroke();g.restore();
  cut();g.lineWidth=0.6/k;g.lineJoin="round";g.strokeStyle=edge;g.stroke();                                                       /* the edge, all the way round */
  g.restore();}
function wildDraw(g,look,kind,fn,sx,sy,face,an){
  const T=g.getTransform(),x0=sx-6,y0=sy-12,BW=44,BH=44,W=Math.ceil(BW*T.a),H=Math.ceil(BH*T.d);
  const t=wildScratch("a",W,H),u=wildScratch("b",W,H),tg=t.getContext("2d"),ug=u.getContext("2d");
  const M=()=>[T.a,T.b,T.c,T.d,-(T.a*x0+T.c*y0),-(T.b*x0+T.d*y0)];
  tg.setTransform(1,0,0,1,0,0);tg.clearRect(0,0,W,H);tg.setTransform(...M());
  fn(tg); /* the animal, untreated */
  const KD=ALEB_KIND[kind]||{},cx=sx+16,R=bodyRide(kind,an),sb=sy+R.body,sh=sy+R.head;
  if(R.hid)return; /* inside the agility tunnel nothing of him is drawn, and that includes what he wears */
  ug.setTransform(1,0,0,1,0,0);ug.clearRect(0,0,W,H);ug.drawImage(t,0,0); /* a copy of its own darks */
  tg.save();tg.globalCompositeOperation="source-atop"; /* A: tint the coat, the shadow clipped out (lying down, his body is lower and so is the line) */
  tg.beginPath();tg.rect(x0,y0,BW,25+R.drop+sy-y0);tg.clip();tg.globalAlpha=KD.tint||0.62;tg.fillStyle=look.tint;tg.fillRect(x0,y0,BW,BH);tg.restore();
  { /* B: the eye stays an eye — the animal's own darks pulled back by a multiply on the colour
       channels only. Done per pixel rather than with the "multiply" composite, which also thickens
       every anti-aliased edge and so moves the silhouette; the alpha channel is not touched. */
    const im=tg.getImageData(0,0,W,H),d=im.data,o=ug.getImageData(0,0,W,H).data;
    for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;d[i]=d[i]*(0.55+0.45*o[i]/255);d[i+1]=d[i+1]*(0.55+0.45*o[i+1]/255);d[i+2]=d[i+2]*(0.55+0.45*o[i+2]/255);}
    tg.save();tg.setTransform(1,0,0,1,0,0);tg.putImageData(im,0,0);tg.restore();}
  if(KD.marks){tg.save();tg.globalCompositeOperation="source-atop";tg.translate(cx,0);tg.scale(face||1,1);tg.translate(-cx,0);KD.marks(tg,look,cx,sb,sh,an);tg.restore();} /* C: five marks at most */
  if(KD.eye){ /* C½: colour round the eyes (the owner suggested colour around the eyes) — two rings, the accent and
       a thinner one in the pattern colour outside it (Pili: two rings is the alebrije look, one is a bruise), centred ON the eye
       and wider than it, so the pupil stays a pupil; inside the silhouette like everything else */
    let[ex,ey,er]=typeof KD.eye==="function"?KD.eye(an):KD.eye;   /* a kind whose eye moves with its record (the macaw, mq-v297) */const ce=R.curl?curlEyeAt(kind,R.curlV):null;if(ce){ex=ce[0];ey=ce[1]-R.head;}   /* curled up, his eye is where his head is laid (mq-v290) */
    tg.save();tg.globalCompositeOperation="source-atop";tg.translate(cx,0);tg.scale(face||1,1);tg.translate(-cx,0);
    tg.lineWidth=1.6;tg.globalAlpha=0.9;tg.strokeStyle=look.accent;tg.beginPath();tg.arc(cx+ex,sh+ey,er,0,7);tg.stroke();
    tg.lineWidth=0.7;tg.globalAlpha=0.6;tg.strokeStyle=look.pat;tg.beginPath();tg.arc(cx+ex,sh+ey,er+1.1,0,7);tg.stroke();tg.restore();}
  const KW=typeof KD.wings==="function"?KD.wings(an):KD.wings;   /* a kind whose wings move with its card's drawing (the kitten's, mq-v299) */
  if(look.wings&&KW){ /* D: the wings, each painted whole on its own sheet and then laid behind the animal — the forewing
       first, so it is the one right behind him, then the hindwing behind that */
    const v=wildScratch("w",W,H),vg=v.getContext("2d"),open=aleBeat(an,(an&&an.name)||kind);
    [true,false].forEach(fore=>{vg.setTransform(1,0,0,1,0,0);vg.clearRect(0,0,W,H);vg.setTransform(...M());
      vg.translate(cx,0);vg.scale(face||1,1);vg.translate(-cx,0);wildWing(vg,look,KW,cx,sb,fore,open);
      tg.save();tg.setTransform(1,0,0,1,0,0);tg.globalCompositeOperation="destination-over";tg.drawImage(v,0,0);tg.restore();});}
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(t,T.e+T.a*x0+T.c*y0,T.f+T.b*x0+T.d*y0);g.restore();
}
/* `who` names the animal itself (the critter handed to the painter, or the engine's own DOG, CAT, PIG, LORO): the layer
   reads its facing, its pose (bodyRide) and its step (aleBeat) from it */
const wild=(fn,ai,kind,who)=>function(g,...a){const L=alebLooks();if(!L)return fn(g,...a);
  const cr=ai?a[0]:null,an=who?who(cr):cr,k=cr&&(typeof cr.ale==="string"&&ALEB_KIND[cr.ale]&&!isCat(cr)?cr.ale:cr.kind)||kind,look=   /* a cat of the critters wears the kitten's marks, its card's (mq-v299); the kitchen cat's ale keeps her look and her pick, not drawCat's marks */cr?aleLookOf(cr):alebLookFor(k,null);if(!look)return fn(g,...a);
  return wildDraw(g,look,k,tg=>fn(tg,...a),a[ai],a[ai+1],an&&an.face||1,an);};
drawDog=wild(drawDog,0,"dog",()=>DOG);drawCat=wild(drawCat,0,"cat",()=>CAT);drawPigeon=wild(drawPigeon,1,"pigeon",c=>c);drawLoro=wild(drawLoro,1,"loro",c=>c);
drawBeagle=wild(drawBeagle,1,"beagle",c=>c);drawLab=wild(drawLab,1,"lab",c=>c);drawChi=wild(drawChi,1,"chi",c=>c);drawAussie=wild(drawAussie,1,"aussie",c=>c);drawGato=wild(drawGato,1,"gato",c=>c);
/* A DOG OF THE PROGRAM'S CARD, by his kind, through the painters as they stand now (the alebrije layer's included) (mq-v295) */
function dogCard(g,cr,sx,sy){const k=cr&&cr.kind;
  if(k==="beagle")drawBeagle(g,cr,sx,sy);else if(k==="lab")drawLab(g,cr,sx,sy);else if(k==="chi")drawChi(g,cr,sx,sy);else if(k==="aussie")drawAussie(g,cr,sx,sy);}
drawButterfly=wild(drawButterfly,1,"butterfly",c=>c);drawColibri=wild(drawColibri,1,"colibri",c=>c);
/* ---------- movement ---------- */
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
/* One quarter-turn of the camera, as a rename of the four directions. */
const TURN={up:"left",left:"down",down:"right",right:"up"};
/* The 3D camera can be turned; the grid cannot. Input is screen-space intent ("I
   swiped up"), so it must be rotated into a WORLD direction by the camera's current
   quarter-turn — otherwise "up" keeps walking north no matter where you are standing.
   engine.js referenced T3 exactly zero times before this, which was the whole bug.
   Bare identifier on purpose: T3 is a top-level const in engine3d.js, so it is a
   lexical global and NOT a property of window — a `window.T3` guard reads undefined
   and fails silently. No-op in the 2D cameras and if 3D never initialised. */
function worldDir(d){
  if(camMode!=="3d"||typeof T3==="undefined"||!T3||T3.fail)return d;
  let q=((Math.round(T3.yaw/(Math.PI/2))%4)+4)%4;
  while(q-->0)d=TURN[d];
  return d;
}
function tryStep(){
  if(moving||!held||RIDE.on||DRONE.on||DRONE.want)return;   /* you cannot walk off a moving tram — nor while the keys are flying the drone (#271) */
  if(performance.now()<warpT)return;
  if(worldCovered())return;           /* nor behind a panel: a direction held when it opened waits for it to close (#274) */
  /* `dir` becomes the WORLD direction, so sprite facing and the move interpolation
     at the bottom of loop() (which reads DIRS[dir]) stay in step with the actual move. */
  const was=dir;
  dir=worldDir(held);const[dx,dy]=DIRS[dir],nx=px+dx,ny=py+dy;
  gearBarTouch(world,nx,ny);   /* a fallen bar you walk into, or press toward from beside it, is set back in its cups (mq-v292); nothing where no world takes the bar */
  if(isSolid(nx,ny)){
    /* a key toward somebody (or a wall) turns you without a step, and turning changes who Talk offers
       (#285) — asked again once per turn, never once a frame for as long as the key is held */
    if(dir!==was)checkTalk();
    const w=CW();
    const ch=(ny>=0&&ny<w.H&&nx>=0&&nx<w.W)?w.rows[ny][nx]:"#";
    const F=T().flavor;
    if(F[ch]&&wDate()-lastBump>1800){lastBump=wDate();
      toast(F[ch][Math.floor(DICE.roll("world")*F[ch].length)],2000);}
    return;
  }
  kickProp(nx,ny,dx,dy); /* a cone is a thing you nudge with a foot, not a wall to go around */
  moving=true;mt=0;px=nx;py=ny;
}
/* A door is checked whenever you are STANDING on it, not only on the frame a step ends.
   Before this, walking out of HQ and straight back in was swallowed: the step ended
   inside portalT's 900ms anti-ping-pong window, the tile was rejected once and never
   looked at again, and the door ignored you until you stepped off and back on.
   Ping-pong is still impossible: a warp records the tile it set you down on in
   portalHold, and that tile is ignored until you leave it — so this holds even for a
   pack whose doorstep IS a portal tile (validateWorlds only warns about that).
   Y, the trolley stop, deliberately stays step-only: a menu you dismissed must not
   reopen under your feet. Returns true if it warped. */
/* ---------- arriving somewhere ----------
   There are TWO ways the world changes under you: a door (tryPortal) and the trolley
   (openTravel). Everything that must happen on arrival lives here, in one place, because when it
   did not, the trolley quietly skipped it — you rode from Meridian Street to Calle Dos and the dog
   you had been walking with was still standing at the stop, still set to follow. */
/* ---------- THE DOORWAY (the owner chose option A) ----------
   `tryPortal` changed the world between one frame and the next — four assignments, no transition of
   any kind — and `worldArrived` then froze input for 450 milliseconds with NOTHING DRAWN in that
   window. The worst pairing available: an instant cut, and then standing still somewhere you did not
   walk to. The transition slot was there the whole time and it was empty.

   A cut with a reason reads as a cut; a cut with nothing in it reads as a bug. So the swap happens
   BEHIND a shut door, and the door opens in the direction you travelled — the movement is what says
   what happened, and it needs no words in either language.

   It is a DIV over the viewport, not paint on a canvas, for one reason worth writing down: the 3D
   camera renders to its own WebGL surface, so anything drawn into the 2D context is invisible there.
   One overlay covers all four cameras and cannot drift between them. `curtain()` above already
   proved the shape on the growth change (the owner saw a building pop in rather
   than change smoothly) — this is the same idea at a door, and faster, because you are walking.

   130ms to shut, 330 to open. Input is held for exactly as long as the door is moving and not one
   frame more, which is why worldArrived's 450 became the open: the old number outlasted the (absent)
   animation by a third of a second of standing still. */
const DOORMS={shut:110,hold:35,open:330};   /* hold: the swap waits 35ms past the shut, or it lands on a door that is still fifteen pixels open — measured, not guessed */
function doorSet(cls,ms){const d=$("door");if(!d)return null;
  d.style.setProperty("--doorT",(ms|0)+"ms");d.className=cls||"";void d.offsetWidth;return d;} /* the reflow is load-bearing: without it the browser coalesces the two writes and nothing moves */
/* BACK TO THE WINGS WITH THE TRANSITION OFF. Dropping the class re-applies each leaf's resting
   transform, and the bottom leaf's rest is BELOW the screen — so after a travelling-up door had
   finished opening, clearing it sent that leaf sliding back down across the whole viewport: a black
   band sweeping over the new place a third of a second after you arrived. Caught by the guard, on
   the frame trace, not by reading the rule. 0ms, and they snap back where nobody can see them. */
function doorRest(){doorSet("",0);}
function doorShut(){doorRest();doorSet("shut",DOORMS.shut);}
function doorOpen(kind){doorSet("shut",0);doorSet("open-"+(kind||"flat"),DOORMS.open);
  setTimeout(()=>{if($("door")&&/^open-/.test($("door").className))doorRest();},DOORMS.open+80);}
/* WHICH WAY YOU WENT, read off the map rather than off a label somebody typed. The tile you stepped
   ON says it: `▲` is the head of a climbing flight, `▼` is the foot of a well. Everything else is a
   door on the flat — including the avenue door into Nolasco's stair room, which is right: you have
   walked in off the street and not climbed anything yet. The climb is the five treads in front of
   you, and it is yours to walk. */
function doorKind(fromW,fromX,fromY){
  const a=WORLDS[fromW],g=a&&a.rows[fromY]&&a.rows[fromY][fromX];
  return g==="\u25B2"?"up":g==="\u25BC"?"down":"flat";}
function worldArrived(fromW,fromX,fromY){
  warpT=performance.now()+DOORMS.open;portalT=performance.now()+900;portalHold=world+":"+px+","+py;
  save();destCheck();{const ar=T().arrive[world];toast(typeof ar==="function"?ar():ar,2200);} /* a line may ask the season (Nacho, 2026-09-07) */
  propsReset();                    /* they come back once you leave the screen — the owner's scope */
  gearBarsHome(fromW);             /* and a fallen bar of the course is back in its cups when you come back into its world (mq-v292) */
  dogsFollow(fromW,fromX,fromY);   /* a dog at your heels comes with you */
  dogsRoam(world);                 /* unseen pups drift toward their favorite townsperson */
}
let warpPend=null;   /* a door that is shutting; the world swaps behind it */
function tryPortal(ts){
  const key=world+":"+px+","+py;
  if(portalHold&&portalHold!==key)portalHold="";
  if(warpPend){                                  /* the swap waits for the door, and for nothing else */
    if(ts<warpPend.at)return true;
    const q=warpPend;warpPend=null;
    world=q.p.to;px=fx=q.p.x;py=fy=q.p.y;held=null;dir=q.p.dir||"down";
    worldArrived(q.fromW,q.fromX,q.fromY);roomInvite();
    if(q.fromW===PL.park&&world!==PL.park)parkExit(); /* crossing back over the rainbow: the recap */
    /* BUILD THE NEW PLACE WHILE THE DOOR IS STILL SHUT. There is exactly one 3D scene (T3.builtKey)
       and changing world throws it away and makes another, and the first frame after that has to
       upload the geometry as well as draw it. Traced on 2026-09-17: in the flat cameras the leaves
       slide the whole way at frame rate, and in 3D there was a 237ms hole right after the swap
       during which the top leaf jumped from -5 to -154 — the door did not open, it vanished. The
       stall is real work and it is not going away; what it must not do is eat the animation. So it
       happens here, behind a closed door, which is the entire job a closed door has ever had, and
       the open starts on the next clean frame.
       ❗ This is also the measurement behind the memory question: cache the built scenes and the
       stall goes with them. */
    let started=false;
    const go=()=>{if(started)return;started=true;
      warpT=performance.now()+DOORMS.open;   /* input comes back when the DOOR is open, not when a guess says it should be — the stall above is unpredictable and worldArrived cannot know how long it took */
      doorOpen(q.kind);};
    if(camMode==="3d"&&typeof draw3d==="function"&&window.THREE){try{draw3d();}catch(e){}}
    if(typeof requestAnimationFrame==="function")requestAnimationFrame(go);else go();
    setTimeout(go,80);                               /* a tab that is not animating still opens its doors */
    return true;}
  const pp=portalAt(world,px,py);
  if(portalHold||ts<=portalT||!pp)return false;
  const p=pp,fromW=world,fromX=px,fromY=py;
  warpT=ts+DOORMS.shut+DOORMS.hold;              /* you cannot walk while the door is closing on you */
  warpPend={p,fromW,fromX,fromY,kind:doorKind(fromW,fromX,fromY),at:ts+DOORMS.shut+DOORMS.hold};
  doorShut();
  return true;
}
/* ---------- THE BUILDER'S DRONE: flying it (#271; the state and its reasons are beside `px,py`) ---------- */
function droneAsk(){DRONE.want=performance.now()+700;}
function droneCan(){return buildOK()&&!DRONE.on&&!moving&&!RIDE.on&&!warpPend&&performance.now()>=warpT&&
  !$("world").hidden&&!worldCovered();}
function droneUp(){
  if(!droneCan())return false;
  Object.assign(DRONE,{on:true,land:false,want:0,w:world,x:px,y:py,fx:fx,fy:fy,sx:px,sy:py,mt:1,t0:performance.now(),stopT:performance.now(),
    flag:(DRONE.flag+1)%DRONEFLAGS.length,sdx:1,sdy:0,lean:0,lv:0,tuck:0,cardKey:"",side:""});
  held=null;droneActs(true);checkTalk();droneCardFill();droneSound("up");return true;}   /* checkTalk: Talk, Serve and Read are the hero's, and he is not the one flying */
function droneLand(){if(!DRONE.on||DRONE.land)return;
  DRONE.land=true;DRONE.sx=DRONE.fx;DRONE.sy=DRONE.fy;DRONE.mt=0;held=null;
  DRONE.ms=Math.max(180,Math.min(460,Math.hypot(fx-DRONE.fx,fy-DRONE.fy)*70)); /* home in under half a second from anywhere: a camera that cuts reads as a bug */
  droneSound("down");}
function dronePut(tuck){ /* the one way down — from a landing, or at once when the world moved under it */
  DRONE.on=false;DRONE.land=false;DRONE.want=0;DRONE.tuck=tuck?performance.now():0;held=null;
  droneActs(false);const c=$("droneCard");if(c)c.style.display="none";checkTalk();}
/* `held` is the same key the hero walks with, so arrows, WASD, the dpad, the joystick and a swipe all
   fly it, and worldDir turns "up" into up-the-screen after a ↻ in 3D, exactly as it does for walking. */
function droneTick(dt){
  const now=performance.now();
  if(!DRONE.on){if(DRONE.want&&!droneUp()&&now>DRONE.want)DRONE.want=0;return;}
  if(DRONE.w!==world||$("world").hidden){dronePut(false);return;}   /* the world changed under it (a door, the city growing, a replay): it is simply put down */
  if(DRONE.land){
    DRONE.mt=Math.min(1,DRONE.mt+dt/DRONE.ms);const k=DRONE.mt<0.5?2*DRONE.mt*DRONE.mt:1-Math.pow(-2*DRONE.mt+2,2)/2;
    DRONE.fx=DRONE.sx+(fx-DRONE.sx)*k;DRONE.fy=DRONE.sy+(fy-DRONE.sy)*k;
    if(DRONE.mt>=1)dronePut(true);
    return;}
  if(DRONE.mt<1){
    DRONE.mt=Math.min(1,DRONE.mt+dt/DRONE_STEPMS);const k=1-Math.pow(1-DRONE.mt,2);
    DRONE.fx=DRONE.sx+(DRONE.x-DRONE.sx)*k;DRONE.fy=DRONE.sy+(DRONE.y-DRONE.sy)*k;if(DRONE.mt>=1)DRONE.stopT=now;}
  if(DRONE.mt>=1&&held&&!worldCovered()){
    const[dx,dy]=DIRS[worldDir(held)],w=CW(),
      nx=Math.max(0,Math.min(w.W-1,DRONE.x+dx)),ny=Math.max(0,Math.min(w.H-1,DRONE.y+dy));   /* no walls up here, but the world has edges */
    if(nx!==DRONE.x||ny!==DRONE.y){const s=DIRS[held];
      DRONE.sx=DRONE.x;DRONE.sy=DRONE.y;DRONE.x=nx;DRONE.y=ny;DRONE.mt=0;DRONE.sdx=s[0];DRONE.sdy=s[1];
      droneSound("step",s[0]-s[1]);}}
  /* the lean: into the move, and a damped spring back when it stops — two small wobbles, like
     something catching its balance. Screen-space, from the key you pressed, so it leans the way you
     see it go in every camera. */
  const target=DRONE.mt<1?DRONE.sdx*0.2:0,s=Math.min(0.05,dt/1000);
  DRONE.lv+=(-(DRONE.lean-target)*190-DRONE.lv*13)*s;DRONE.lean+=DRONE.lv*s;
  droneCardFill();droneCardPlace();}
function droneActs(on){const a=$("acts");if(a)a.style.visibility=on?"hidden":"";}
/* WHERE AND HOW IT IS DRAWN THIS FRAME — one answer for all four cameras, so no camera can disagree
   about where the drone is. `h` is 0 on the shoulder and 1 at hover; `ox` pulls it toward the hero's
   right shoulder at takeoff and landing; `from`/`to`/`k` are the two tiles it is between, so it
   climbs as it glides onto a wall instead of jumping. */
function droneLook(){
  const now=performance.now();
  if(DRONE.on){
    const up=Math.min(1,(now-DRONE.t0)/DRONE_UPMS);let h,ox,spin,k=1,from=[DRONE.x,DRONE.y],to=[DRONE.x,DRONE.y];
    if(DRONE.land){const m=DRONE.mt;h=1-m*m;ox=6*m;spin=1;from=[Math.round(DRONE.sx),Math.round(DRONE.sy)];to=[px,py];k=m;}
    else{const r=up<0.3?0:(up-0.3)/0.7,c=1.7;h=r<=0?0:1+(c+1)*Math.pow(r-1,3)+c*Math.pow(r-1,2);   /* up with a small overshoot */
      ox=6*Math.max(0,1-r*1.4);spin=up<0.3?up/0.3:1;
      if(DRONE.mt<1){from=[DRONE.sx,DRONE.sy];k=1-Math.pow(1-DRONE.mt,2);}}
    const idle=DRONE.mt>=1&&!DRONE.land&&now-DRONE.stopT>4000,ex=idle?Math.sin((now-DRONE.stopT)/900)*0.9:DRONE.sdx;   /* left alone, it looks about */
    return {x:DRONE.fx,y:DRONE.fy,h,ox,s:1,spin,from,to,k,tile:[DRONE.x,DRONE.y],marks:!DRONE.land&&up>0.3,lean:DRONE.lean,sdx:ex,sdy:idle?0:DRONE.sdy,now};}
  if(DRONE.tuck){const e=now-DRONE.tuck;if(e>DRONE_TUCKMS){DRONE.tuck=0;return null;}
    const q=e/DRONE_TUCKMS;
    return {x:fx,y:fy,h:0,ox:6,s:q<0.5?1:Math.max(0,1-(q-0.5)*2),spin:Math.max(0,1-q*1.8),from:[px,py],to:[px,py],k:1,tile:[px,py],marks:false,lean:0,sdx:0,sdy:0,now,tuck:true};}
  return null;}
/* the floor under a flat camera's drone: a wall lifts it by the wall's own lift (it flies OVER, and
   is seen to), a raised tread by the tread's */
function droneFloorPx(cam,w,x,y){x=Math.round(x);y=Math.round(y);
  if(y<0||y>=w.H||x<0||x>=w.W)return 0;
  if(cam==="iso")return SOLID.has(w.grid[y][x])?-isoH(w,x,y):isoLiftPx(w,x,y);
  const g=w.grid[y][x];return SOLID.has(g)?-((TILES[g]||TILES[w.rows[y][x]]||{}).lift|0):liftPx(w,x,y);}
/* the lamp: warm always, gold and breathing on the door glow's own clock over a door */
function droneLamp(dl){const w=CW(),t=dl.tile,door=!!portalAt(world,t[0],t[1]);
  const hr=new Date().getHours()+new Date().getMinutes()/60,night=hr>=20.5||hr<6;
  return {door,night,col:door?"#F0C24A":"#FFE9A8",a:door?0.62+0.38*Math.sin(Date.now()/380):0.9,blink:(dl.now%4200)<90||((dl.now%4200)>180&&(dl.now%4200)<270)};}
function droneFlat(cam,camX,camY,P){ /* the flat cameras: marks, then the drone — last, because it is in the air */
  const dl=droneLook();if(!dl)return;
  const w=CW(),L=droneLamp(dl);
  const box=(gx,gy)=>cam==="iso"?(()=>{const[cx,cy]=P(gx,gy);return [cx-16,cy-25];})():[gx*TS-camX,gy*TS-camY];
  const fl=droneFloorPx(cam,w,dl.from[0],dl.from[1])+(droneFloorPx(cam,w,dl.to[0],dl.to[1])-droneFloorPx(cam,w,dl.from[0],dl.from[1]))*dl.k;
  const[bx,by]=box(dl.x,dl.y);
  if(dl.marks){const t=dl.tile;
    if(cam==="iso"){const[cx,cy]=P(t[0],t[1]);drawDroneMarks(ctx,{iso:true,cx,cy:cy+droneFloorPx("iso",w,t[0],t[1]),shx:bx+16,shy:by+28+fl,h:dl.h,lamp:L});}
    else{const[sx,sy]=box(t[0],t[1]);drawDroneMarks(ctx,{sx,sy,shx:bx+16,shy:by+27+fl,h:dl.h,lamp:L});}}
  drawDrone(ctx,bx+16+dl.ox,by+9-11*dl.h+fl+Math.sin(dl.now/190)*1.3*dl.h,droneOpts(dl,L));}
function droneOpts(dl,L){return {s:dl.s,spin:dl.spin,lean:dl.lean,ex:dl.sdx,ey:dl.sdy,t:dl.now,lamp:L.col,lampA:L.a,blink:L.blink,shirt:look.shirt,flag:DRONEFLAGS[Math.max(0,DRONE.flag)]};}
function drawDroneMarks(g,m){ /* the lamp's light on the ground: four lit corners — never a fill, the tile stays visible — and the drone's small shadow */
  g.save();
  if(m.h>0.05){const q=m.iso?0.72:1;g.fillStyle="rgba(20,16,28,"+(0.26*m.h).toFixed(3)+")";g.beginPath();g.ellipse(m.shx,m.shy,(4.6-1.2*m.h)*q,1.7*q,0,0,7);g.fill();}   /* an iso tile is half as tall: its shadow is smaller */
  const L=m.lamp,glow=m.lamp.night?0.55:0.32;
  const pass=(lw,a)=>{g.strokeStyle=L.col;g.globalAlpha=a*L.a;g.lineWidth=lw;g.lineCap="round";g.lineJoin="round";
    if(m.iso){const hw=ISW/2,hh=ISH/2,c=[[m.cx,m.cy-hh],[m.cx+hw,m.cy],[m.cx,m.cy+hh],[m.cx-hw,m.cy]];
      for(let i=0;i<4;i++){const p=c[i],a2=c[(i+3)%4],b2=c[(i+1)%4],f=0.3;g.beginPath();
        g.moveTo(p[0]+(a2[0]-p[0])*f,p[1]+(a2[1]-p[1])*f);g.lineTo(p[0],p[1]);g.lineTo(p[0]+(b2[0]-p[0])*f,p[1]+(b2[1]-p[1])*f);g.stroke();}}
    else{const x0=m.sx+2,y0=m.sy+2,x1=m.sx+TS-2,y1=m.sy+TS-2,n=7;
      [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(([x,y,sx,sy])=>{g.beginPath();g.moveTo(x,y+n*sy);g.lineTo(x,y);g.lineTo(x+n*sx,y);g.stroke();});}};
  pass(3.4,glow);pass(1.5,1);
  g.restore();}
/* THE DRONE ITSELF — a toy somebody built at a kitchen table: a bottle cap painted the colour of
   your shirt, glued across a popsicle stick, a rotor at each end of the stick, one lamp for an eye,
   a bent-wire antenna with a bead, and a paper flag on a thread. `cx,cy` is the middle of the cap.
   ONE painter, four cameras: the flat ones call it on the world canvas, 3D bakes it into a
   billboard, exactly as every person here is drawn. */
function drawDrone(g,cx,cy,o){
  o=o||{};const s=o.s===undefined?1:o.s;if(s<=0.02)return;
  const t=o.t||0,spin=o.spin===undefined?1:o.spin,shirt=o.shirt||"#8B5CF6",lamp=o.lamp||"#FFE9A8";
  g.save();g.translate(cx,cy);g.rotate(o.lean||0);g.scale(s*0.9,s*0.9);
  const side=(o.ex||0)>0?-1:1;
  /* the paper flag trails behind, on the far end of the stick, and flutters */
  {const ax=side*10.5,ay=0.8,fl=Math.sin(t/70)*1.2,tx=ax+side*2.5,ty=ay+4.2;
    g.strokeStyle="rgba(43,37,54,.7)";g.lineWidth=0.6;g.beginPath();g.moveTo(ax,ay);g.lineTo(tx,ty);g.stroke();
    g.fillStyle=o.flag||"#E0457B";g.beginPath();g.moveTo(tx,ty);g.lineTo(tx+side*5,ty+fl*0.4);
    for(let i=0;i<3;i++){const u=tx+side*(5-i*1.67);g.lineTo(u,ty+4.2+fl);g.lineTo(u-side*0.83,ty+3.2+fl);}
    g.lineTo(tx,ty+4);g.closePath();g.fill();
    g.fillStyle="rgba(255,255,255,.55)";g.fillRect(tx+side*1.6-0.5,ty+1.4+fl*0.5,1,1);g.fillRect(tx+side*3.3-0.5,ty+1.6+fl*0.6,1,1);}
  /* a pale halo round the whole silhouette: a dark keyline on a dark facade is not a keyline */
  g.strokeStyle="rgba(247,242,228,.55)";g.lineWidth=2.6;g.lineCap="round";
  g.beginPath();g.moveTo(-10.5,-0.2);g.lineTo(10.5,-0.2);g.stroke();
  g.beginPath();g.ellipse(0,0.4,5.4,3.4,0,0,7);g.stroke();
  /* the stick */
  g.fillStyle="#D9B77E";g.beginPath();g.roundRect(-11.2,-1.3,22.4,2.4,1.2);g.fill();
  g.fillStyle="#A9844E";g.fillRect(-10.4,0.6,20.8,0.6);
  /* the two rotors: blades you can count when they are slow, a blur when they are not */
  [-10.5,10.5].forEach((rx,i)=>{g.fillStyle="#2B2536";g.beginPath();g.arc(rx,-1.8,1.1,0,7);g.fill();
    if(spin>0.55){g.fillStyle="rgba(237,233,245,"+(0.42*spin).toFixed(3)+")";g.beginPath();g.ellipse(rx,-2.6,4.8,1.25,0,0,7);g.fill();
      g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=0.5;g.stroke();}
    else{const a=t/1000*(4+spin*40)+i;g.strokeStyle="#4A4458";g.lineWidth=1.1;g.beginPath();
      g.moveTo(rx-Math.cos(a)*4.4,-2.6-Math.sin(a)*0.9);g.lineTo(rx+Math.cos(a)*4.4,-2.6+Math.sin(a)*0.9);g.stroke();}});
  /* the cap: a crimped skirt in the shirt's shadow, the painted top in the shirt's colour */
  const dk=shadeHex(shirt,-0.38),lt=shadeHex(shirt,0.3);
  g.fillStyle=dk;g.beginPath();g.moveTo(-4.9,-0.6);g.lineTo(-4.9,2.1);
  for(let i=0;i<=10;i++){const x=-4.9+i*0.98;g.lineTo(x,i%2?2.9:2.1);}
  g.lineTo(4.9,-0.6);g.closePath();g.fill();
  g.fillStyle=shirt;g.beginPath();g.ellipse(0,-0.6,4.9,2.4,0,0,7);g.fill();
  g.strokeStyle=dk;g.lineWidth=0.6;g.beginPath();g.ellipse(0,-0.6,3.2,1.45,0,0,7);g.stroke();
  g.strokeStyle=lt;g.lineWidth=0.8;g.beginPath();g.ellipse(0,-0.6,4.1,1.9,0,Math.PI*1.05,Math.PI*1.55);g.stroke();
  g.strokeStyle="#2B2536";g.lineWidth=0.8;g.beginPath();g.ellipse(0,-0.6,4.9,2.4,0,Math.PI,0);g.stroke();
  g.beginPath();g.moveTo(-4.9,-0.6);g.lineTo(-4.9,2.2);g.moveTo(4.9,-0.6);g.lineTo(4.9,2.2);g.stroke();
  /* the antenna: bent wire, a bead, swinging against the lean */
  {const bx=-(o.lean||0)*14;g.strokeStyle="#4A4458";g.lineWidth=0.7;g.beginPath();g.moveTo(1.2,-2.4);g.quadraticCurveTo(1.6+bx*0.4,-5,1.8+bx,-7.2);g.stroke();
    g.fillStyle="#C0392B";g.beginPath();g.arc(1.8+bx,-7.4,1.05,0,7);g.fill();}
  /* the lamp — its eye. It looks the way it is going, and blinks twice now and then. */
  {const ex=Math.max(-2.4,Math.min(2.4,(o.ex||0)*1.8)),ey=1.1+(o.ey||0)*0.3;
    if(!o.blink){const r=g.createRadialGradient(ex,ey,0.2,ex,ey,4.2);r.addColorStop(0,lamp);r.addColorStop(1,"rgba(255,233,168,0)");
      g.globalAlpha=0.55*(o.lampA===undefined?1:o.lampA);g.fillStyle=r;g.beginPath();g.arc(ex,ey,4.2,0,7);g.fill();g.globalAlpha=1;}
    g.fillStyle="#2B2536";g.beginPath();g.arc(ex,ey,1.45,0,7);g.fill();
    g.fillStyle=o.blink?"#6E6048":lamp;g.beginPath();g.arc(ex,ey,1.0,0,7);g.fill();}
  g.restore();}
/* a note per tile, walking the tune's own scale — up and right climb it, down and left come back —
   so flying plays a line in the key of whatever the street is playing. Silent when the music is
   off: a muted drone stays a mime, like the dog. */
function droneSound(kind,dir){
  if(!musOn||typeof MUSIC==="undefined"||!MUSIC.ctx||MUSIC.ctx.state!=="running")return;
  const c=MUSIC.ctx,d=musDef(),t0=c.currentTime+0.02,deg=n=>{const q=((n%5)+5)%5;return d.root+24+Math.floor(n/5)*12+d.scale[q];};
  if(kind==="step"){DRONE.note=Math.max(-3,Math.min(8,DRONE.note+(dir>0?1:dir<0?-1:0)));musVoice(deg(DRONE.note),t0,0.15,"triangle",0.045,d.bright);return;}
  const up=kind==="up",o=c.createOscillator(),f=c.createBiquadFilter(),gn=c.createGain();
  o.type="sawtooth";f.type="lowpass";f.frequency.value=1000;
  o.frequency.setValueAtTime(up?140:400,t0);o.frequency.exponentialRampToValueAtTime(up?420:130,t0+0.34);
  gn.gain.setValueAtTime(0,t0);gn.gain.linearRampToValueAtTime(0.03,t0+0.06);gn.gain.exponentialRampToValueAtTime(0.0008,t0+0.38);
  o.connect(f);f.connect(gn);gn.connect(MUSIC.master);o.start(t0);o.stop(t0+0.42);
  (up?[2,4]:[4,2]).forEach((n,i)=>musVoice(deg(n),t0+0.14+i*0.09,0.2,"triangle",0.045,d.bright));
  if(up)DRONE.note=4;}
/* ---- the card: what is under the drone, in words. Read-only in this slice. ----
   A child of #vp, because in full screen #vp fills the screen over the rest of the page (its .fs class; the
   fsbtn handler) and anything outside it is hidden under it. NOT a `.settings` panel, because worldCovered() would stop drawing the world under
   it. Every word goes in through textContent and every style through the CSSOM (el.style.cssText),
   which a strict style-src still allows (measured 2026-09-30; #256). */
function droneName(){return droneOwnName()||droneGameName();}
/* the game's own name for her: the pack's BUILDER.name, or the engine's word */
function droneGameName(){const n=buildOK()&&BUILDER.name;
  if(typeof n==="string")return n.slice(0,24);
  if(n&&typeof n==="object"&&typeof (n[lang]||n.en)==="string")return String(n[lang]||n.en).slice(0,24);
  return lang==="es"?"Dron":"Drone";}
/* THE PLAYER MAY RENAME HER (#295; the owner asked on 2026-10-01 that the drone's name be the player's to change).
   The game's own name stays the default for anybody who never renames her, and an emptied box goes back to it.
   The name is cleaned exactly as a dog's is (sanName, in the same box, #264) and kept on THIS device under the
   game's own prefix — beside the save, never in it: it is not quest data. It is kept by an id made once, the
   first time anything is kept (#282: every kept thing gets an id; a name is only a label), as a list of records:
   one drone per game today is the first, and a second drone later is a second record, so nothing kept ever has
   to move. Nothing is written until a player names her, so a game nobody renames stores what it stored before.
   The guard: test/engine.smoke.js, grep "THE PLAYER CAN NAME THE BUILDER'S DRONE". */
let droneKept=null;
function droneRecs(){if(droneKept)return droneKept;droneKept=[];
  try{const a=JSON.parse(localStorage.getItem(SK("drones"))||"[]");
    if(Array.isArray(a))a.slice(0,8).forEach(r=>{
      if(!r||typeof r!=="object"||typeof r.id!=="string"||!/^[A-Za-z0-9_-]{1,40}$/.test(r.id))return;   /* what the device held is data too */
      const o={id:r.id},n=sanName(r.n);if(n)o.n=n;droneKept.push(o);});}catch(e){}
  return droneKept;}
function droneRec(make){const L=droneRecs();
  if(!L.length&&make)L.push({id:"dr"+Date.now().toString(36)+DICE.below("world",2176782336).toString(36).padStart(6,"0")});
  return L[0]||null;}
function droneOwnName(){const r=buildOK()?droneRec(false):null;return r&&r.n?r.n:"";}
function droneRename(v){const r=droneRec(true),n=sanName(v);
  if(n)r.n=n;else delete r.n;
  mqStore(SK("drones"),JSON.stringify(droneRecs()));
  DRONE.cardKey="";droneRowLabel();if(DRONE.on)droneCardFill();
  const es=lang==="es",g=droneGameName();
  toast("✏️ "+(n?(es?"Tu dron ahora se llama "+n:"Your drone is now called "+n):(es?"Tu dron vuelve a llamarse "+g:"Your drone is called "+g+" again")),2400);}
/* the box is the dog's (#renP), with the drone's words when the pack has none for it */
function droneNameAsk(){const es=lang==="es",t=T();renTarget=DRONE;
  $("renTitle").textContent=es?"¿Cómo se llama tu dron?":"What is your drone called?";
  $("renGo").textContent=t.renGo||(es?"Listo":"Done");$("renX").textContent=t.adoptX||(es?"Cancelar":"Cancel");
  $("renName").value=droneOwnName();$("renName").placeholder=droneGameName();   /* an empty box says what it goes back to */
  $("renP").hidden=false;$("renName").focus();}
const DRONEKIND={wall:["Wall","Muro"],facade:["Storefront","Fachada"],furniture:["Furniture","Mueble"],appliance:["Appliance","Aparato"],
  fence:["Fence","Cerca"],marker:["Marker","Señal"],site:["Building site","Construcción"],nature:["Plant","Planta"],tree:["Tree","Árbol"],
  water:["Water","Agua"],prop:["Thing","Cosa"],bridge:["Bridge","Puente"],stair:["Stairs","Escalera"],gear:["Agility gear","Obstáculo de agilidad"]};
function droneCardEl(){let c=$("droneCard");if(c)return c;const vp=$("vp");if(!vp)return null;
  c=document.createElement("div");c.id="droneCard";c.setAttribute("role","status");c.setAttribute("aria-live","polite");
  c.style.cssText="position:absolute;z-index:4;bottom:10px;right:10px;max-width:46%;min-width:150px;box-sizing:border-box;"+
    "background:rgba(20,16,30,.88);color:#EDE9F5;border-radius:12px;padding:8px 10px;font-family:'IBM Plex Mono',monospace;"+
    "font-size:.7rem;line-height:1.4;box-shadow:0 2px 10px rgba(0,0,0,.3);display:none;";
  const hd=document.createElement("div");hd.style.cssText="display:flex;align-items:center;gap:8px;margin-bottom:4px;";
  const sw=document.createElement("canvas");sw.width=48;sw.height=48;sw.setAttribute("aria-hidden","true");
  sw.style.cssText="width:24px;height:24px;flex:0 0 24px;border-radius:4px;box-shadow:0 0 0 1px rgba(237,233,245,.25);image-rendering:pixelated;";
  const tt=document.createElement("div");tt.style.cssText="min-width:0;";
  const t1=document.createElement("div");t1.style.cssText="font-weight:600;color:#FFE9A8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
  const t2=document.createElement("div");t2.style.cssText="opacity:.72;white-space:nowrap;";
  tt.append(t1,t2);hd.append(sw,tt);
  const ls=document.createElement("div");
  const ft=document.createElement("div");ft.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;opacity:.85;";
  const hint=document.createElement("span");hint.style.cssText="opacity:.7;";
  const bt=document.createElement("button");bt.type="button";
  bt.style.cssText="border:none;border-radius:999px;background:rgba(237,233,245,.14);color:#EDE9F5;font:inherit;padding:3px 10px;cursor:pointer;";
  bt.addEventListener("click",()=>{droneLand();bt.blur();});
  ft.append(hint,bt);c.append(hd,ls,ft);
  tt.style.cssText="min-width:0;flex:1;";
  c._p={sw,t1,t2,ls,hint,bt,hd,ft};vp.appendChild(c);return c;}
function droneCardFill(){const c=droneCardEl();if(!c||!DRONE.on)return;
  const w=CW(),x=DRONE.x,y=DRONE.y,es=lang==="es",row=w.rows[y]||"",g=row[x]||"",gg=(w.grid[y]||[])[x];
  const who=(w.npcs||[]).find(m=>Math.round(m.fx===undefined?m.x:m.fx)===x&&Math.round(m.fy===undefined?m.y:m.fy)===y);
  const vp=$("vp"),small=!!vp&&vp.clientWidth<520;   /* a phone: one line, and the button beside the name */
  const key=world+"|"+x+"|"+y+"|"+lang+"|"+(who?who.npc:"")+"|"+(x===px&&y===py)+"|"+small;
  if(c.style.display==="none")c.style.display="block";
  if(key===DRONE.cardKey)return;DRONE.cardKey=key;
  const P=c._p,solid=SOLID.has(gg),m=TILES[gg]||TILES[g]||{},kw=DRONEKIND[m.kind];
  const p=portalAt(world,x,y);   /* a doorway is walkable ground with somewhere to go — it says so, not "open ground" */
  const L=[(m.kind?(kw?kw[es?1:0]:m.kind):p?(es?"Entrada":"Doorway"):(es?"Suelo libre":"Open ground"))+" · "+(solid?(es?"sólido":"solid"):(es?"se puede pisar":"you can walk here"))];
  if(p)L.push((es?"Puerta a ":"Door to ")+((T().locs||{})[p.to]||p.to));
  if(troIsStop(world,x,y))L.push(es?"Parada del tranvía":"Trolley stop");
  if(who){let nm="";try{nm=String(npcName(who.npc)||who.npc).split(" ·")[0];}catch(e){nm=String(who.npc);}L.push(nm+(es?" está aquí":" is here"));}
  const r=readAt(x,y);if(r)L.push((es?"Para leer: ":"To read: ")+docTitle(r.doc));
  const d=DECOS.find(o=>o.world===world&&o.x===x&&o.y===y);if(d)L.push((es?"Decoración: ":"Decoration: ")+d.deco);
  if(x===px&&y===py)L.push(es?"Aquí estás tú":"You are standing here");
  if(x===0||y===0||x===w.W-1||y===w.H-1)L.push(es?"Borde del mapa":"Edge of the map");
  P.t1.textContent=(small?"":droneName()+" · ")+((T().locs||{})[world]||world);   /* on a phone the place is the part worth the room */
  P.t2.textContent=x+","+y+(g?"  “"+g+"”":"");
  P.ls.replaceChildren(...(small?[L[1]||L[0]]:L).map(s=>{const e=document.createElement("div");e.textContent=s;return e;}));   /* one line: a door, a person, a paper — or what the ground is */
  P.hint.textContent=es?"flechas: volar · Esc: aterrizar":"arrows fly · Esc lands";
  if(small&&P.bt.parentNode!==P.hd)P.hd.append(P.bt);else if(!small&&P.bt.parentNode!==P.ft)P.ft.append(P.bt);
  P.ft.style.display=small?"none":"flex";c.style.fontSize=small?".64rem":".7rem";c.style.padding=small?"6px 8px":"8px 10px";
  P.bt.textContent=es?"Aterrizar":"Land";
  droneSwatch(P.sw,w,x,y);}
/* the tile itself, small, beside its name: the same painter the top camera uses, borrowed for one
   frame the way the 3D bake borrows the people's painters */
function droneSwatch(cv2,w,x,y){const g2=cv2.getContext("2d"),old=ctx;
  g2.setTransform(1,0,0,1,0,0);g2.clearRect(0,0,cv2.width,cv2.height);g2.setTransform(cv2.width/TS,0,0,cv2.height/TS,0,0);
  const fp=FLOORC[world];g2.fillStyle=tc(fp?((x+y)%2?fp[0]:fp[1]):((x+y)%2?C.floor:C.floorAlt));g2.fillRect(0,0,TS,TS);
  const ch=w.rows[y][x],tf=TILEDRAW[ch]||TILEDRAW[w.grid[y][x]];
  if(tf){ctx=g2;try{tf({sx:0,sy:0,x,y,canopy:()=>{}});}catch(e){}ctx=old;}}
/* OUT OF THE WAY — asked of the screen, not guessed from where the drone "usually" is. The flat cameras
   stop at a world's edge, so the drone can reach any corner of the view, and on a phone the dpad you
   fly with fills the bottom-left of a world 266 pixels tall. So each corner the card could take is
   measured against the drone and its tile, the dpad or stick, and the three icons, and the card takes
   the first that is clear: where it already is, then bottom-right (its buttons are put away while you
   fly), bottom-left, top-left under the score. The first version was two thresholds with a band of
   give between them; on a phone it left the card over the drone's rotor (found in a frame, not by its
   guard — test/engine.smoke.js "ON A PHONE" now walks the drone through the view to ask). */
function droneCardPlace(){const c=$("droneCard"),vp=$("vp");if(!c||!vp||c.style.display==="none")return;
  const V=vp.getBoundingClientRect(),cw=c.offsetWidth,ch=c.offsetHeight,rel=e=>{const r=e.getBoundingClientRect();return [r.left-V.left,r.top-V.top,r.right-V.left,r.bottom-V.top];};
  let d;
  if(camMode==="top"||camMode==="front"){const C=cv.getBoundingClientRect(),kx=C.width/VW,ky=C.height/VH,x0=C.left-V.left+(DRONE.fx*TS-camXg)*kx,y0=C.top-V.top+(DRONE.fy*TS-camYg)*ky;
    d=[x0-6,y0-18*ky,x0+TS*kx+6,y0+TS*ky+6];}
  else d=[V.width/2-40,V.height/2-56,V.width/2+40,V.height/2+30];   /* iso and 3D keep what you steer in the middle */
  const keep=[d,...[$("dpad"),$("joy"),$("gear"),$("fsbtn"),$("mapbtn")].filter(e=>e&&!e.hidden&&e.offsetParent).map(rel)];
  const at={br:[V.width-10-cw,V.height-10-ch],bl:[10,V.height-10-ch],tl:[10,52]};
  const clear=k=>{const[x,y]=at[k],r=[x,y,x+cw,y+ch];return y>=0&&keep.every(q=>!(r[0]<q[2]&&q[0]<r[2]&&r[1]<q[3]&&q[1]<r[3]));};
  const spot=[DRONE.side,"br","bl","tl"].find(k=>at[k]&&clear(k))||"br";if(spot===DRONE.side)return;DRONE.side=spot;
  c.style.left=spot==="br"?"auto":"10px";c.style.right=spot==="br"?"10px":"auto";
  c.style.top=spot==="tl"?"52px":"auto";c.style.bottom=spot==="tl"?"auto":"10px";}
/* THE SETTINGS ROW — the way in for a phone, which has no B key. The engine builds it, and only for a
   game that declares a builder, so neither shell carries it and a game without one has the Settings it
   always had. While the drone is up, the same row brings it home. It waited for #266: before it, Enter
   on the focused row beside a person pressed the row AND started talking to them. */
function droneRow(){if($("openDrone"))return;const lab=$("openLab"),at=lab&&lab.closest(".optrow");if(!at||!at.parentNode)return;
  const row=document.createElement("div");row.className="optrow";
  const b=document.createElement("button");b.id="openDrone";b.type="button";b.style.cssText="flex:1;";
  b.addEventListener("click",()=>{$("settings").hidden=true;b.blur();if(DRONE.on)droneLand();else droneAsk();});
  const r=document.createElement("button");r.id="nameDrone";r.type="button";r.style.cssText="flex:0 0 auto;";   /* her name: the box a dog's name is typed in (#295); the flight keeps the room */
  r.addEventListener("click",()=>{$("settings").hidden=true;r.blur();droneNameAsk();});
  row.append(b,r);at.parentNode.insertBefore(row,at);droneRowLabel();
  $("gear").addEventListener("click",droneRowLabel);   /* its words follow the language and whether the drone is up */
  ["optEn","optEs"].forEach(id=>{const e=$(id);if(e)e.addEventListener("click",()=>setTimeout(droneRowLabel,0));});}
function droneRowLabel(){const b=$("openDrone");if(!b)return;const es=lang==="es",n=(droneOwnName()||BUILDER.name)?droneName():(es?"el dron":"the drone");
  b.textContent=DRONE.on?(es?"Aterrizar ":"Land ")+n:(es?"Volar ":"Fly ")+n+" · B";
  const r=$("nameDrone");if(r){r.textContent="✏️ "+(es?"Nombre":"Name");r.setAttribute("aria-label",(es?"Cambiar el nombre de ":"Rename ")+n);}}
/* what the pack may say in BUILDER, checked at boot like TROKEYS: a key nobody reads is somebody
   writing a line, seeing nothing happen, and having no way to find out why */
function buildAudit(){const out=[];if(typeof BUILDER==="undefined"||!BUILDER)return out;
  if(typeof BUILDER!=="object"){out.push("BUILDER is declared as a "+typeof BUILDER+"; a builder is declared with an object, so this game has no drone");return out;}
  Object.keys(BUILDER).forEach(k=>{if(BUILDKEYS.indexOf(k)<0)out.push("BUILDER declares "+k+", which this engine does not read — whatever it was meant to do, nothing does it");});
  if("name" in BUILDER){const n=BUILDER.name,ok=typeof n==="string"||(n&&typeof n==="object"&&Object.values(n).every(v=>typeof v==="string"));
    if(!ok)out.push("BUILDER.name is neither a word nor {en,es} words, so the drone keeps the engine's own name");}
  return out;}
let last=0;
/* ---- THE GAME'S OWN CLOCK STANDS STILL WITH IT (2026-11-08) ----
   Stopping what moves behind the map was half of it. The world times its waits on a clock: how long a ball lies on the
   ground before it goes, how long a person stands before the next step, when an animal next moves, how long a dog stays
   happy or lies down. That clock was the wall clock, and it ran on behind the map, so a ball on the ground when the map
   opened was gone the moment it closed, and a person who was waiting set off at once. The world keeps its own clock now:
   the wall clock less every moment the world stood still behind the map. The loop hands it to the updates it pauses, and
   every timer those updates keep is set and read on it, wherever it is set: wNow() for the performance clock, wDate() for
   Date.now(). Left on the wall clock, as they were: what is only drawn (a wag, a bob, a lamp's glow, a sign's sway, which
   keep no state), and what the player's own input waits on (a door's opening, the drone). The petals, the marks animals
   leave on the ground and the leash went onto it on 2026-11-10, in every camera (engine3d.js reads it too), so none of
   them fades or comes off behind the map. One timer of theirs is still the wall clock's: a dug hole lands 1.4 s into the
   dig by a setTimeout (dogWhim); the time it then keeps is the world's. */
let wStill=0,wStillAt=0;   /* ms the world has stood still behind the map, in all; and the frame it stopped at, while it stands */
function wNow(){return (wStillAt||performance.now())-wStill;}
function wDate(){return Date.now()-(performance.now()-wNow());}
function loop(ts){
  /* ASK FOR THE NEXT FRAME FIRST. It used to be the last statement of this function, which meant
     the game only kept running when nothing went wrong: measured, one frame that threw ticked once
     more and then stopped forever, and it did not come back when the faulty code was taken away.
     Not a dropped frame — the screen, until a reload. Nothing in either pack is known to throw in
     here today, so this is not a bug players are hitting; it is what decides the PRICE of every
     future one. Re-armed first, a fault is a glitch. Re-armed last, every fault is fatal.
     It is safe to arm first because this function has no early return on any path, `last` is still
     written before anything reads it, and there are exactly two requestAnimationFrame call sites in
     the repo (here and the boot arm) with no cancelAnimationFrame anywhere — so nothing can
     double-schedule and nothing reorders. Measured identical frame rates before and after. */
  requestAnimationFrame(loop);
  const dt=Math.min(50,ts-last);last=ts;
  /* the street bearing follows the camera's own swing, so it is a frame job, not an event job.
     It writes to the DOM only when the pill actually moved — see bearingUI. */
  if(typeof bearingUI==="function")bearingUI();
  /* THE MAP STOPS THE GAME (2026-11-08). While the map is open the world stands still, at every size: nobody walks, no animal
     or critter moves, the tram waits where it is, nothing falls, and a step of the player's own already under way stops where
     it is, so it can no longer carry the player through a door or onto the tram's platform behind the map. Everything
     picks up where it stopped when the map closes, and the music plays on; the world's clock stands still with it (grep
     "THE GAME'S OWN CLOCK"). Every other panel keeps the world thinking behind it, as below. */
  const still=mapStill();
  if(still&&!wStillAt)wStillAt=ts;else if(!still&&wStillAt){wStill+=ts-wStillAt;wStillAt=0;}
  const wts=ts-wStill;   /* the world's own clock, above */
  if(still){}
  else if(moving){
    mt+=dt/240;bob+=dt/70;
    if(mt>=1){moving=false;fx=px;fy=py;petalDrop(world,px,py,HEROFEET);
      if(tryPortal(ts)){}
      else if(troIsStop(world,px,py)&&ts>portalT){portalT=performance.now()+900;held=null;openTravel();}
      else{save();checkTalk();destCheck();tryStep();}
    }
    else{const[dx,dy]=DIRS[dir];fx=px-dx*(1-mt);fy=py-dy*(1-mt);}
  }else if(DRONE.on||DRONE.want)droneTick(dt);   /* the keys fly the drone: no door and no step for the hero while they do (#271) */
  else if(!tryPortal(ts))tryStep(); /* standing on a door whose cooldown just ran out: go through */
  if(!still){
  petalMomentTick(dt);
  troTick(dt);
  dogUpdate(dt,wts);catUpdate(dt,wts);pigUpdate(dt,wts);loroTick(wts);critUpdate(dt,wts);ballUpdate(dt,wts);dogThingsUpdate(dt,wts);wanderUpdate(dt);fredCheck();}
  /* The world keeps thinking behind a panel — the dog walks, the trolley comes, petals fall — so
     nothing jumps when you put the paper down. It is not DRAWN, though: measured at 215 frames in
     six seconds with a document covering the screen, every one of them at full device resolution
     and none of them visible. On a phone that is battery and heat for pixels nobody sees.
     The moment the cover lifts, whatever the street said while you were reading is said now —
     SHOWN now: it was written in the record when it was said (#278). */
  const covered=worldCovered();
  if(covered!==wasCovered){
    wasCovered=covered;
    if(!covered&&toastHeld.length){const held=toastHeld;toastHeld=[];
      setTimeout(()=>held.forEach(([m,d,c],i)=>setTimeout(()=>toastShow(m,d,c),i*120)),260);}
    /* and the keyboard comes back to the game with the street (#266). The button that opened a panel
       keeps the focus under it, so without this Enter beside a person pressed the gear a second time
       and opened Settings again instead of talking. Only when the street itself is back: a card or a
       chair may be taking the keys now. */
    if(!covered&&!$("world").hidden){const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur();}
  }
  if(kitEmptyAt&&(world!==kitEmptyAt.id||px!==kitEmptyAt.x||py!==kitEmptyAt.y))kitEmptyOff();   /* the hero stepped away from an empty place: its doors shut (grep "AN EMPTY PLACE") */
  if(!$("world").hidden&&(!covered||kitBeside()))draw();   /* behind a page, not drawn; but beside a kitchen place's page the room is in view, and drawn (sprint 6) */
}
/* the door marker — the third door affordance (the owner asked for a
   marker). Within three steps of a door that LEADS somewhere, a bouncing arrow floats over
   it in every camera. Doors that are only decoration (no portal) get nothing. */
/* Everything a document may read, handed over as plain data so a pack never reaches into
   engine internals — and so another pack can build entirely different paper from the same play. */
function docCtx(){
  const L=CHS(),d=new Date(),p2=n=>String(n).padStart(2,"0");
  return {
    hero:heroName, lang,
    dateStr:d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate()),
    decisions:dlog.map(e=>({quest:e.quest,qi:e.qi,npc:e.npc,ask:e.ask,pick:e.pick,
                            concept:e.concept,why:e.why,result:e.result})),
    done:[...done], marks:{...marks}, handed:[...handedDocs],
    districts:L.map((c,i)=>({id:c.id,quests:(c.quests||[]).slice(),need:c.need,
      closed:chSeen>i, grade:gradeOf(c),
      role:c.role&&(c.role[lang]||c.role.en), industry:c.industry&&(c.industry[lang]||c.industry.en)})),
  };
}
/* sections → the page, and → markdown, from ONE description. Two renderers that can
   disagree are two documents. */
/* A document is named one of two ways: an id into the pack's DOCS (shared paper — a poster,
   the file on the desk), or the document itself, written where it is used (a one-off artifact a
   character hands over and nobody else ever sees). Everything downstream goes through here, so
   neither kind is a special case. */
function docDef(id){return id&&typeof id==="object"?id:(DC()[id]||null);}
function docSections(id){const d=docDef(id);if(!d||typeof d.build!=="function")return null;
  try{return d.build(docCtx())||[];}catch(e){console.warn("DOC: "+id+" failed to build",e);return [];}}
function docTitle(id){const d=docDef(id)||{};return (d.title&&(d.title[lang]||d.title.en))||(typeof id==="string"?id:"");}
function docMarkdown(id){
  const secs=docSections(id);if(!secs)return "";
  const d=docDef(id)||{},out=["# "+docTitle(id)];
  const sub=d.sub&&(d.sub[lang]||d.sub.en);if(sub)out.push("*"+sub+"*");
  if(d.tmpl)out.push("",(DCU().tmplLb?DCU().tmplLb(d.tmpl):"Template "+d.tmpl)+" · docs/templates/");
  out.push("");
  secs.forEach(s2=>{
    if(s2.h)out.push("## "+s2.h,"");
    else if(s2.p)out.push(s2.p,"");
    else if(s2.note)out.push("> "+s2.note,"");
    else if(s2.blank)out.push("**"+s2.blank+":** ___","");
    else if(s2.kv)out.push(...s2.kv.map(r=>"- **"+r[0]+":** "+(r[1]||"___")),"");
    else if(s2.t){out.push("| "+s2.t.head.join(" | ")+" |","|"+s2.t.head.map(()=>"---").join("|")+"|",
      ...s2.t.rows.map(r=>"| "+r.map(c=>String(c==null?"":c).replace(/\|/g,"\\|")).join(" | ")+" |"),"");}
    else if(s2.q){const q=s2.q;
      out.push("**"+q.ask+"**","",
        "> "+q.pick+(q.tries>1?"  _("+q.tries+" tries)_":""),"",
        (q.concept?"*"+q.concept+"* — ":"")+(q.why||""),"");}
    else if(s2.docs)out.push(...s2.docs.map(k=>"- "+docTitle(k)),"");
    else if(Array.isArray(s2.grid))out.push(...s2.grid.filter(c=>c&&typeof c==="object").map(c=>"- "+String(c.label==null?"":c.label)+(c.sub?" "+String(c.sub):"")),"");
  });
  return out.join("\n");
}
/* THE READER'S BLOCKS, in one place, so the reader and the suite walk the same path. Lifted out
   of docOpen 2026-09-11 to add `art`: until then a pack could put WORDS in front of a person and
   nothing else, so the biggest picture this game could show was a 32-pixel tile seen from twelve
   tiles back. The owner's idea: tiles and icons seen from afar, and close up you interact to see
   one full screen — which is how agents can put pixel art there.
   A block the reader does not know is skipped, exactly as before. */
function docRender(body,secs){
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;
    if(txt!==undefined)n.textContent=txt;body.appendChild(n);return n;};
  secs.forEach(s2=>{
    if(s2.art&&typeof s2.art==="function"){ /* A DRAWING. The pack draws; the engine never learns
       what is on it — the same bargain as TILEART and DECOART. It gets a real canvas at the width
       the reader actually has, because a picture worth walking up to must not be a thumbnail. */
      if(s2.h)el("h3","dh",s2.h);
      const cv=document.createElement("canvas");cv.className="dart";
      /* docOpen renders while the reader is still HIDDEN, and a hidden element's clientWidth is 0 —
         so the old `||520` fallback invented a width nobody has and every picture hung 100-190px off
         the right of its column, in both packs, for anyone who opened a document. Ask the column,
         then the reader, then the window, and take the first that is a real number. The CSS cap
         below is the belt: whatever this arithmetic decides, the drawing can never outgrow its box. */
      const room=(body.clientWidth||(body.parentElement&&body.parentElement.clientWidth)||
                  (document.documentElement&&document.documentElement.clientWidth)||520);
      /* ---- A PICTURE MAY BE WIDER THAN THE PAGE, AND YOU WALK ALONG IT ----
         The owner, on the crew's wall: a mural is not a set of
         pages. A mural is one surface you walk along; a mural that fits in a phone column is a
         postcard. So a section may declare `wide` — a natural width in CSS pixels, or a function that
         returns one — and it is drawn at that width inside its own horizontal scroller instead of
         being squeezed into the column. Everything else in the reader is unchanged: a section with no
         `wide` is fitted to the column exactly as it always was.
         This is a RULE and not one pack's mural: any pack with a long diagram, a timeline or a
         panorama wants it, and the alternative is every such pack inventing its own scroller. */
      const natural=(typeof s2.wide==="function")?s2.wide():(typeof s2.wide==="number"?s2.wide:0);
      const wide=natural>0&&natural>room-8;
      const W=wide?Math.round(natural):Math.max(240,Math.min(560,room-8));
      /* `aspect` may be a FUNCTION of the width. A picture whose shape depends on how wide it is
         drawn — a wall that reflows to two patches across on a phone and four on a laptop — cannot
         state its height as a constant, and the alternative is a pack reaching into the reader to
         measure the column itself. A number still means exactly what it meant. */
      const A=(typeof s2.aspect==="function")?s2.aspect(W):s2.aspect;
      const H=Math.round(W*((typeof A==="number"&&isFinite(A)&&A>0?A:0.55)));
      const K=Math.min(3,window.devicePixelRatio||1);
      cv.width=W*K;cv.height=H*K;cv.style.width=W+"px";cv.style.height=H+"px";
      cv.style.display="block";cv.style.margin="10px auto";cv.style.borderRadius="6px";
      /* ---- A PICTURE MAY TAKE THE POINTER: `grab` ----
         A drawing you push with your thumb is not a drawing you scroll past, and on a phone those
         two readings of the same downward swipe cannot both win. The browser resolves it from
         `touch-action`, and `.dart` declares none in either shell — so a gesture surface that does
         not say so loses every vertical drag to the paper's scroller and the player never reaches it.
         This is opt-in and must stay opt-in: a wall of thirty-odd pictures is something you scroll
         past, and an engine that took the pointer from all of them would wall the page off behind them.
         A section that says `grab:true` is saying "this one is worked, not read". */
      if(s2.grab){cv.style.touchAction="none";cv.style.cursor="grab";cv.setAttribute("tabindex","0");}
      if(wide){cv.style.maxWidth="none";cv.style.margin="10px 0";}
      else{cv.style.maxWidth="100%";cv.style.height="auto";}   /* it may be smaller than asked. It may never be wider than the column */
      const g=cv.getContext("2d");g.setTransform(K,0,0,K,0,0);g.imageSmoothingEnabled=false;
      /* ---- A PICTURE'S OWN WORDS: `kv` beside `art` (2026-10-30) ----
         A picture of things, each drawn with its name and how many, says them once: the drawing shows them, and the same
         words, given as `kv` on the same section, are not shown again under it. They are what a screen reader is told the
         picture is, and what Copy and Download write (docMarkdown reads `kv` as it always has). The first use: a kitchen
         place's page, which showed its things drawn and then again as a list (2026-10-30). A picture with no `kv` is
         exactly as before. */
      if(Array.isArray(s2.kv)&&s2.kv.length){cv.setAttribute("role","img");cv.setAttribute("aria-label",s2.kv.map(r=>String(r[0])+(r[1]!==undefined&&r[1]!==""?" "+String(r[1]):"")).join(", "));}
      try{s2.art(g,W,H);}catch(e){if(typeof mqwarn==="function")mqwarn("docart",String((e&&e.message)||e),false);}
      if(wide){const box=document.createElement("div");
        box.style.overflowX="auto";box.style.overflowY="hidden";box.style.maxWidth="100%";
        box.style.webkitOverflowScrolling="touch";box.style.borderRadius="6px";
        box.setAttribute("tabindex","0");                 /* a keyboard can walk the wall too */
        box.appendChild(cv);body.appendChild(box);}
      else body.appendChild(cv);
      if(s2.cap)el("p","dnote",s2.cap);
    }
    else
    if(s2.h)el("h3","dh",s2.h);
    else if(s2.p)el("p","dp",s2.p);
    else if(s2.note)el("p","dnote",s2.note);
    else if(s2.red)el("p","dred",s2.red); /* critical, in red — El Portero's sheet, the teller's category (#8) */
    else if(s2.blank){const r=el("p","dblank");
      r.innerHTML='<b></b> <span class="dline"></span>';r.querySelector("b").textContent=s2.blank+":";}
    else if(s2.kv){const t=el("div","dkv");
      s2.kv.forEach(row=>{const k=document.createElement("b"),v=document.createElement("span");
        k.textContent=row[0];v.textContent=row[1]||"—";t.appendChild(k);t.appendChild(v);});}
    else if(s2.t){const tb=document.createElement("table");tb.className="dtable";
      const hr=tb.insertRow();s2.t.head.forEach(h=>{const th=document.createElement("th");th.textContent=h;hr.appendChild(th);});
      s2.t.rows.forEach(r=>{const tr=tb.insertRow();r.forEach(c=>{const td=tr.insertCell();td.textContent=c==null?"":String(c);});});
      body.appendChild(tb);}
    else if(s2.q){const q=s2.q,w=el("div","dq"+(q.r==="ok"?" ok":q.r==="mid"?" mid":" bad"));
      const a=document.createElement("b");a.textContent=q.ask;w.appendChild(a);
      const pk=document.createElement("p");pk.className="dpick";
      pk.textContent=q.pick+(q.tries>1?"  ("+q.tries+")":"");w.appendChild(pk);
      if(q.why){const wy=document.createElement("p");wy.className="dwhy";
        wy.textContent=(q.concept?q.concept+" — ":"")+q.why;w.appendChild(wy);}}
    else if(Array.isArray(s2.grid)){ /* A GRID OF THINGS (sprint 5 of the 3D kitchen): each cell a button a finger's size, with
       what `pic(css)` hands back (a canvas, or nothing), its label and a line under it; `on` marks it pressed; `run` is what a
       press does, and a cell with none is shown and not pressed. The first use: a kitchen place's things, each taken in hand
       by a press (grep "THE HAND"). A page with no grid is exactly as before. */
      const box=el("div","dgrid");Object.assign(box.style,{display:"flex",flexWrap:"wrap",gap:"10px",justifyContent:"center",margin:"10px 0"});
      s2.grid.forEach(c=>{if(!c||typeof c!=="object")return;const b=document.createElement("button");b.type="button";b.className="dcell";
        Object.assign(b.style,{width:"120px",minHeight:"150px",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-start",gap:"3px",padding:"8px 6px",
          borderRadius:"10px",border:"2px solid "+(c.on?"#E0B45C":"transparent"),background:c.on?"rgba(224,180,92,.2)":"rgba(255,255,255,.07)",color:"inherit",font:"inherit",cursor:typeof c.run==="function"?"pointer":"default",boxSizing:"border-box"});
        if(typeof c.pic==="function"){try{const cv=c.pic(92);if(cv&&cv.nodeType===1)b.appendChild(cv);}catch(err){console.warn("DOC: a cell's picture failed",err);}}
        const l=document.createElement("b");l.textContent=String(c.label==null?"":c.label);Object.assign(l.style,{fontSize:"13px",textAlign:"center",lineHeight:"1.2"});
        const u=document.createElement("span");u.textContent=String(c.sub==null?"":c.sub);u.style.opacity="0.8";
        b.append(l,u);b.setAttribute("aria-label",String(c.aria||c.label||""));if(c.on!==undefined)b.setAttribute("aria-pressed",c.on?"true":"false");
        if(typeof c.run==="function")b.addEventListener("click",()=>{try{c.run();}catch(err){console.warn("DOC: a cell failed",err);}});
        else{b.setAttribute("aria-disabled","true");b.tabIndex=-1;}
        box.appendChild(b);});}
    else if(s2.btn){ /* a button a pack's document may carry (a Done, say) —
       the reader never knows what it does; content does, and content is never Markdown-exported */
      const b=document.createElement("button");b.className="dbtn";b.type="button";b.textContent=s2.btn;
      b.addEventListener("click",()=>{try{if(typeof s2.run==="function")s2.run();}catch(err){console.warn("DOC: button failed",err);}});
      body.appendChild(b);}
    else if(s2.sel){ /* a dropdown a pack's document may carry (a filter, a sort):
       a label, options (optionally grouped), the current value; content runs the change */
      const lab=el("label","dsel");lab.appendChild(document.createTextNode(s2.sel+" "));
      const se=document.createElement("select");const groups={};
      (s2.opts||[]).forEach(o=>{const op=document.createElement("option");op.value=String(o.v);op.textContent=String(o.t===undefined?o.v:o.t);
        if(String(o.v)===String(s2.value===undefined?"":s2.value))op.selected=true;
        if(o.g){if(!groups[o.g]){groups[o.g]=document.createElement("optgroup");groups[o.g].label=o.g;se.appendChild(groups[o.g]);}groups[o.g].appendChild(op);}
        else se.appendChild(op);});
      se.addEventListener("change",()=>{try{if(typeof s2.run==="function")s2.run(se.value);}catch(err){console.warn("DOC: select failed",err);}});
      lab.appendChild(se);body.appendChild(lab);}
    else if(s2.form){ /* a form a pack's document may carry (mq-v76): fields — text, password, area,
       select, checks — a submit and a cancel. The reader collects the values; content acts. Every
       field is on one screen beside the paperwork, so nothing is a chain of browser prompts. */
      const f=s2.form,box=el("div","dform"),inputs={};
      (f.fields||[]).forEach(fd=>{
        const lab=document.createElement("label");lab.className="dfl";lab.appendChild(document.createTextNode(fd.label||fd.k));
        let inp;
        if(fd.type==="area"){inp=document.createElement("textarea");inp.value=fd.value||"";}
        else if(fd.type==="select"){inp=document.createElement("select");(fd.opts||[]).forEach(o=>{const op=document.createElement("option");op.value=String(o.v);op.textContent=String(o.t===undefined?o.v:o.t);if(String(o.v)===String(fd.value===undefined?"":fd.value))op.selected=true;inp.appendChild(op);});}
        else if(fd.type==="checks"){inp=document.createElement("div");inp.className="dchecks";const on=new Set((fd.value||[]).map(String));
          (fd.opts||[]).forEach(o=>{const l2=document.createElement("label");const cb=document.createElement("input");cb.type="checkbox";cb.value=String(o.v);cb.checked=on.has(String(o.v));l2.appendChild(cb);l2.appendChild(document.createTextNode(" "+String(o.t===undefined?o.v:o.t)));inp.appendChild(l2);});}
        else{inp=document.createElement("input");inp.type=fd.type==="password"?"password":"text";inp.value=fd.value||"";if(fd.placeholder)inp.placeholder=fd.placeholder;}
        inputs[fd.k]={fd,inp};lab.appendChild(inp);box.appendChild(lab);});
      const read=()=>{const v={};Object.entries(inputs).forEach(([k,o])=>{v[k]=o.fd.type==="checks"?[...o.inp.querySelectorAll("input:checked")].map(c=>c.value):o.inp.value;});return v;};
      const row=document.createElement("div");row.className="dfrow";
      const ok=document.createElement("button");ok.type="button";ok.className="dbtn";ok.textContent=f.submit||"OK";
      ok.addEventListener("click",()=>{try{if(typeof f.run==="function")f.run(read());}catch(err){console.warn("DOC: form failed",err);}});
      row.appendChild(ok);
      if(f.cancel){const c=document.createElement("button");c.type="button";c.className="dbtn";c.textContent=typeof f.cancel==="string"?f.cancel:"✕";
        c.addEventListener("click",()=>{try{if(typeof f.onCancel==="function")f.onCancel();else $("docClose").click();}catch(err){console.warn("DOC: cancel failed",err);}});row.appendChild(c);}
      box.appendChild(row);
      if(!f.noFocus){const first=box.querySelector("input,textarea,select");if(first)setTimeout(()=>{try{first.focus();}catch(e){}},0);}}
    else if(typeof s2.node==="function"){ /* A BLOCK THE PAGE BUILDS ITSELF (sprint 8a): it is handed an empty box and fills it with the
       page's own controls, as text and elements it makes; the reader never learns what is in it, and the markdown copy skips it.
       The first use: a kitchen place's count and date controls (grep "THE KITCHEN'S TOOLS"). A page with none is exactly as before. */
      const box=el("div","dnode");try{s2.node(box);}catch(err){console.warn("DOC: a block failed",err);}}
    else if(s2.docs){const row=el("div","ddocs");
      s2.docs.forEach(k=>{if(!DC()[k])return;const b=document.createElement("button");
        b.className="opt";b.textContent=docTitle(k);
        b.addEventListener("click",()=>docOpen(k,docBack));row.appendChild(b);});}
  });
}
/* ═══════════ THE PAPER SEAM — a pack may design its own paper (ARCH-LOG A15) ═══════════
   The gap, found the hard way: a pack ships nine JavaScript files and NO CSS, so Meridian's
   civic-form typography — IBM Plex Mono, uppercase letter-spaced grey labels, dashed rules —
   was hardcoded into the engine for every world that will ever run on it. A recipe book, a
   ship's log and a court filing all got the same municipal paperwork, and the only lever a pack
   had was which blocks to stack. A whole day went into improving food drawings inside a surface
   that could not be designed, while the thing making the page look cheap was never the food.

   A pack now declares `PAPER` — a string of CSS. What it must NOT become, in A15's own words,
   is "a hole a pack can reach through to restyle the game's chrome, the HUD or the world", so
   the scoping here is ENFORCED, not requested. A pack that writes `body{display:none}` does not
   get a warning; it gets a rule that cannot match anything.

   FOUR THINGS MAKE THAT TRUE, and each is a thing a plant has been fired at:

   1 · THE BROWSER PARSES IT, NOT ME. The text goes into a constructed stylesheet
       (`new CSSStyleSheet()` + `replaceSync`) — parsed, never applied — and we walk the CSSOM the
       browser built. Hand-rolling a CSS parser is where this kind of code gets it wrong: every
       escape becomes a quoting trick I did not think of. The browser already has a correct parser
       and it is free. (Until #256 the text went into a `media="not all"` <style> written into the
       page; the public pages' policy is style-src 'self' now and refuses that element, so the probe
       came back with no sheet at all. A constructed sheet needs no permission from the policy, and
       it NEVER FETCHES an @import: the browser drops the rule while parsing, before anything here
       sees it, where the old probe tried the fetch and left the policy to refuse it.)
   2 · EVERY SELECTOR IS RE-ROOTED. A CSS selector always selects its RIGHTMOST element, so
       prefixing with `.paper ` forces the thing being styled to be a descendant of the reader.
       `html`, `body` and `:root` need no special case — `.paper html` is a selector that
       matches nothing, which is exactly the right answer. `&` means the sheet itself.
   3 · WHAT CANNOT BE RE-ROOTED IS DROPPED, BY ALLOW-LIST. `@import` is a fetch (and never reaches
       the walk: see 1); `@font-face`,
       `@keyframes` and `@property` each register a GLOBAL name — a pack's `@keyframes bob` would
       silently replace the engine's. A name is not a subtree, so only two shapes are let through
       (a style rule and a conditional group) and everything else is dropped, including at-rules
       CSS has not invented yet.
   4 · `position:fixed` IS STRIPPED, AND THE READER IS AN ISLAND. Fixed positioning escapes its
       containing block entirely: a descendant of `.paper` could still paint over the HUD. That
       declaration is removed, and `.paper` is given `isolation:isolate` in the shell so nothing
       inside it can raise itself above anything outside it either.

   Meridian declares no PAPER and is byte-identical. The gauge declares one, so the seam is
   exercised on every CI run by the smallest world that is a world. */
function paperReRoot(sel){
  /* Split on top-level commas only — `:is(a,b)` and `:has(x,y)` carry commas that are not
     selector separators, and splitting on those would produce two broken halves. */
  const parts=[]; let d=0, cur="";
  for(const ch of sel){
    if(ch==="(")d++; else if(ch===")")d--;
    if(ch===","&&d===0){parts.push(cur);cur="";} else cur+=ch;
  }
  parts.push(cur);
  return parts.map(x=>{
    const t=x.trim(); if(!t)return null;
    if(t==="&")return ".paper";                     /* the sheet itself */
    if(t.startsWith("&"))return ".paper"+t.slice(1); /* &.night → .paper.night */
    return ".paper "+t;
  }).filter(Boolean).join(", ");
}
/* AN ALLOW-LIST, NOT A DENY-LIST, and the difference is the whole security argument.
   The first draft keyed on `CSSRule.type`, a deprecated numeric field that returns 0 for every
   rule type added after it was frozen — `@property` came back as 0 and walked straight past a map
   that had 15 written in it. A deny-list also has to predict every at-rule CSS will ever gain; an
   allow-list drops tomorrow's escape today, without knowing its name. Two shapes can be scoped and
   nothing else may pass:
     · a style rule, whose selector we re-root, and
     · a conditional group (@media / @supports / @container), whose contents we recurse into.
   Everything else is named in the warning by its own text, so a pack author is told WHAT was
   dropped rather than being left to wonder why their font never loaded. */
function paperAtName(r){const t=(r.cssText||"").trim();const m=/^@[-\w]+/.exec(t);return m?m[0]:"a rule";}
function paperWalk(rules,out,warn){
  for(const r of rules){
    if(r.cssRules&&r.conditionText!==undefined){      /* @media, @supports, @container */
      const inner=[];paperWalk(r.cssRules,inner,warn);
      if(inner.length){
        const at=r.constructor&&/Media/.test(r.constructor.name)?"@media":
                 (r.constructor&&/Supports/.test(r.constructor.name)?"@supports":"@container");
        out.push(at+" "+r.conditionText+"{"+inner.join("\n")+"}");
      }
      continue;
    }
    if(r.style&&r.selectorText!==undefined){
      const sel=paperReRoot(r.selectorText); if(!sel)continue;
      /* read the declarations off the parsed rule, so a pack cannot smuggle a second rule
         through a declaration block that was never a declaration block */
      const decls=[];
      for(let i=0;i<r.style.length;i++){
        const prop=r.style[i], val=r.style.getPropertyValue(prop);
        if(prop==="position"&&/fixed/i.test(val)){warn("position:fixed would escape the reader");continue;}
        decls.push(prop+":"+val+(r.style.getPropertyPriority(prop)?" !important":""));
      }
      if(decls.length)out.push(sel+"{"+decls.join(";")+"}");
      continue;
    }
    /* Anything left registers a GLOBAL NAME or fetches: @import, @font-face, @keyframes,
       @property, @page, @layer — and whatever CSS adds next. A name is not a subtree and cannot
       be scoped to one, so none of it comes in. */
    warn(paperAtName(r)+" cannot be scoped to the reader, so it was dropped");
  }
}
/* NO <style> IS EVER WRITTEN INTO THE PAGE (#256). Both the probe and the result are constructed
   sheets, and the result is ADOPTED (document.adoptedStyleSheets), which the page's policy does not
   govern because nothing is written into the page and nothing is fetched.
   AFTER THE LAST STYLESHEET IN THE DOCUMENT still holds, and now by definition: adopted sheets come
   after every sheet the document loads, in cascade order. That mattered once — the shell's own
   stylesheet sat in <body>, an early version appended the paper to the head, and the engine won
   every tie at equal specificity: a seam that is perfectly safe and silently does nothing. The gauge
   caught it on its first run, and test/engine.smoke.js still asks.
   AN OLDER PHONE (Safari before 16.4, March 2023) can neither construct nor adopt a sheet. There the
   pack's paper is not applied and the reader keeps the engine's own paper — the one every Meridian
   document is read on, same text, same buttons — and the engine says so in its log. The window is
   Safari 16.0 to 16.3 and nothing older: drawPerson already calls canvas roundRect unguarded, which
   Safari has only from 16.0, so an older phone cannot draw a single person in either game. A second
   path just for that window (inserting the rules into the shell's own sheet) would be a second parser
   door to keep closed, and it cannot even be read over file://, where every suite runs. */
let PAPER_SHEET=null;
function paperSkin(){
  const css=(typeof PAPER!=="undefined"&&typeof PAPER==="string")?PAPER:"";
  if(!css.trim())return "";              /* Meridian's path: nothing declared, nothing changes */
  let probe=null;
  try{probe=new CSSStyleSheet();}catch(e){probe=null;}
  if(!probe||!Array.isArray(document.adoptedStyleSheets)){
    mqwarn("paper","this browser cannot adopt a stylesheet, so the pack's PAPER was not applied and the reader keeps the engine's own paper");
    return "";}
  try{probe.replaceSync(css);}         /* parsed by the browser, applied to nothing, fetching nothing */
  catch(e){mqwarn("paper","the pack's PAPER could not be parsed: "+(e&&e.message),true);return "";}
  const out=[],dropped={};
  const warn=why=>{dropped[why]=(dropped[why]||0)+1;};
  /* the browser drops an @import from a constructed sheet before the walk can see it; say so, so a
     pack author is still told why that sheet never arrived */
  if(/@import/i.test(css))warn("@import cannot be scoped to the reader, and a constructed sheet never fetches it");
  try{paperWalk(probe.cssRules,out,warn);}
  catch(e){mqwarn("paper","the pack's PAPER could not be parsed: "+(e&&e.message),true);}
  Object.entries(dropped).forEach(([why,n])=>mqwarn("paper","dropped "+n+" — "+why));
  if(!out.length)return "";
  const text=out.join("\n"),sheet=new CSSStyleSheet();
  try{sheet.replaceSync(text);}
  catch(e){mqwarn("paper","the pack's PAPER could not be applied: "+(e&&e.message),true);return "";}
  document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];
  PAPER_SHEET=sheet;
  return text;
}
const PAPER_APPLIED=paperSkin();
function docOpen(id,from){
  if(kitNow&&docDef(id)!==kitNow.doc)kitShut();   /* another page over a kitchen place's shuts it first */
  const secs=docSections(id);if(!secs)return;
  const d=docDef(id)||{},body=$("docBody");
  /* a kitchen place's page marks the reader, so a shell may leave the room in view beside it (sprint 5); never set otherwise */
  if(d.kit)$("reader").dataset.kit="1";else delete $("reader").dataset.kit;
  /* and opened in full screen it stays in full screen, the reader standing inside the view (sprint 6, readerSeat above) */
  const kitFs=!!d.kit&&$("vp").classList.contains("fs");
  readerSeat(kitFs);docBesideV=null;
  docCur=id;docBack=from==="card"?"card":null;body.innerHTML="";
  $("docTitle").textContent=docTitle(id);
  /* ---- THE READER IS SHOWN BEFORE THE DOCUMENT IS DRAWN, AND THAT ORDER IS THE POINT ----
     It used to render first and unhide last, and a hidden element has no width: `display:none`
     makes `#docBody.clientWidth` exactly 0, so docRender's measuring chain below fell all the way
     through to `documentElement.clientWidth` — THE WINDOW — and every drawing in the game was sized
     to the window while sitting in a narrower column. Measured on a narrow reader: 382 drawn
     into a 322 box, which the CSS cap then scales down, throwing away 16.8% of the detail on a flat
     picture and 33.3% on a lit one. A picture you are meant to walk up to cannot afford either.
     Nothing flashes: this whole function is one synchronous block, the browser paints nothing until
     it returns, and `body.innerHTML=""` above already emptied the sheet. And the reader is
     `position:fixed; inset:0` OUTSIDE #vp, so its width does not depend on the `.fs` class that
     exitFsForCard strips a few lines below — showing it early cannot change what that call sees. */
  $("reader").hidden=false;held=null;   /* overlays the world, like Settings — hiding it collapses the panel's parent */
  docRender(body,secs);
  body.scrollTop=0;{const sc=$("paperScroll");if(sc)sc.scrollTop=0;}  /* the paper scrolls in its own box now, so that is what returns to the top */
  /* a document handed over inside a quest must NOT re-run exitFsForCard: questStart already
     ran it, and a second call records wasFs=false, so the player never gets fullscreen back. */
  if(docBack!=="card"){if(kitFs)wasFs=false;else exitFsForCard();}   /* a kitchen page in full screen keeps it, and leaves nothing to give back */
}
let docCur=null,docBack=null;   /* "card" while a document is being read inside a quest */
/* ---------- READS / DOCS — a thing you can read without talking to anybody ----------
   The city could only ever be read by finding the right person. A pack declares READS
   (where a readable thing stands) and DOCS (what it says), and the engine renders the
   sections; it never knows what a bakery is. A pack that declares neither gets no marker,
   no button and no panel — tested. The owner asked for a way to interact with
   things, and a marker to show what is interactive. */
const RD=()=>((typeof READS!=="undefined"&&Array.isArray(READS))?READS:[]).concat(bldReads||[]);
const DC=()=>(typeof DOCS!=="undefined"&&DOCS)?DOCS:{};
const DCU=()=>((typeof DOCUI!=="undefined"&&DOCUI[lang])||(typeof DOCUI!=="undefined"&&DOCUI.en)||{});
const readAt=(x,y)=>RD().find(r=>r.world===world&&r.x===x&&r.y===y&&DC()[r.doc]);
/* the mark NEVER clears once read: a mark that disappears when you tick it is a checklist
   painted on the world, and this city does not have those. A thing you can read is a place. */
/* Every readable thing in the room you are standing in wears its mark — no distance limit.
   Paper on a wall is visible from the doorway; that is what a wall is for. It used to be
   three tiles, which meant the owner walked into his own office, stood at the stairs where
   the game puts you, and saw nothing at all (2026-09-03: he still could not find the posters
   and laptop his progress had earned). A marker that only appears once you are
   already touching the thing is not a marker. The door arrow keeps its three tiles: a door
   is a place you walk to, not a thing you read. */
function readMarks(){const out=[];
  RD().forEach(r=>{if(r.world===world&&DC()[r.doc])out.push(r);});
  return out;}
/* ---- THE QUEST MARKER. ONE PAINTER, THREE CAMERAS. ----
   It was `ctx.fillText("❗",x+16,y+2+bob)` written out three times (the iso bill pass, the front
   pass and the top pass), and docs/BEAUTIFY.md's audit called what it drew "a solid red bar through
   the top of the skull". Both halves of that sentence were a bug and the second one is the
   interesting one:

   · THROUGH THE SKULL, because the baseline was `y+2` — the head's own row. drawReadMark, written
     later for the same job, sits at `y-6`. The marker was eight pixels lower than the mark the
     engine already knew how to place.
   · RED, although the line above it says `fillStyle="#E0B45C"`. "❗" is a COLOUR EMOJI: the font
     paints its own palette and fillStyle is ignored entirely, so the amber this engine has asked
     for since the day the marker was written has never once reached a screen. It also means the
     marker is a different picture on every platform — Apple's, Google's, Microsoft's and this
     Linux build's are four different drawings — and the one object docs/STORY.md records as
     meaning one thing forever was being drawn by whatever font the device happened to have.

   So it is geometry now, in this engine's own hand: a balloon over the head with a tail pointing
   down at the person, and the "!" built out of two rectangles rather than a glyph. Same meaning,
   same amber the code always named, same bob — and the same picture on every device.
   BOTH GAMES GET IT and neither changes what it MEANS: hasSay() is untouched, the world tag's
   "· ❗" is untouched, and every guard that reads those still reads them. */
/* `lift` and `k` exist for ONE caller: the 3D bake draws its people into a 36x48 sprite with six
   pixels of headroom (engine3d.js:741, "#57"), so the balloon the flat cameras hang nine pixels
   above a head would be cut off at the top of the sprite and arrive on the wall of the scene as a
   clipped rectangle. Same drawing, smaller and closer, rather than a second drawing — the mural's
   own lesson from the same day: one painter, two surfaces. */
/* THE GEOMETRY IS NOT FREE-HAND. The tail must stop AT the crown and never reach into a face (that
   is the whole complaint), and in the 3D bake the top must stay inside six pixels of headroom. Both
   are true at the ends of the bob, not just at rest, which is what the first numbers got wrong:
     top of the keyline, highest bob:  by - lift - 1.6k - 1.5k  >=  by - 14   (3D headroom)
     tip of the tail,   lowest  bob:   by - lift + 1.6k + 17k   <=  by        (clear of the person)
   which is lift >= 18.6k and lift <= 14 - 3.1k, so k <= 0.645 in the bake. 0.60 with lift 11.7 sits
   inside both with room; the flat cameras have no ceiling, so they take k 1 and lift 19.
   Guarded in test/engine.smoke.js against BOTH settings, at eight phases of the bob.
   THE TWO NUMBERS LIVE HERE, not at the call site, and that is a guard decision. The first version
   took `lift` and `k` as arguments and engine3d.js passed literals — so the check in the suite was
   testing a pair of numbers it had typed out itself, and a plant that changed the ones the engine
   actually ships went straight past it, silently. The bake asks for "bake" and the painter looks up
   what that means, so there is exactly one place the geometry exists and the guard reads it. */
const SAYBAKE={lift:11.0,k:0.60};   /* what fits the 36×48 actor sprite, derived above */
function drawSayMark(g,bx,by,mode){
  const bake=mode==="bake",k=bake?SAYBAKE.k:1,lift=bake?SAYBAKE.lift:19;
  const bob=Math.sin(Date.now()/250)*1.6*k, cx=bx+16, w=13*k, h=11*k, x=cx-w/2, y=by-lift+bob;
  g.save();
  const B=1.5*k;
  g.fillStyle="rgba(20,16,28,.22)";                       /* it sits over the head, so it shades it */
  g.beginPath();g.ellipse(cx,by+3*k,5.5*k,1.8*k,0,0,7);g.fill();
  /* A HALO, BECAUSE A DARK KEYLINE ON A DARK BUILDING IS NOT A KEYLINE (the owner saw
     a building's outline overlapping the exclamation mark).
     Measured before changing anything, because the obvious diagnosis was wrong: the mark is not
     floating up by the awning and it is not behind the wall. It sits ON the head — four pixels of
     overlap — and the occlusion is correct. What fails is SEPARATION: at the market the balloon's
     #2B2536 outline lands on a storefront of almost the same value, so the building's own line
     appears to run straight through it. One pale ring outside the dark one fixes it against every
     background there is, which is what a map label does and for the same reason. */
  g.fillStyle="rgba(247,242,228,.70)";
  const H2=B+1.6*k;
  g.beginPath();g.moveTo(x-H2,y-H2);g.lineTo(x+w+H2,y-H2);g.lineTo(x+w+H2,y+h+H2);
  g.lineTo(cx+3.5*k,y+h+H2);g.lineTo(cx-0.5*k,y+h+6*k+1.6*k);g.lineTo(cx-2.5*k,y+h+H2);
  g.lineTo(x-H2,y+h+H2);g.closePath();g.fill();
  g.fillStyle="#2B2536";                                  /* the keyline, so it reads on any wall */
  g.beginPath();g.moveTo(x-B,y-B);g.lineTo(x+w+B,y-B);g.lineTo(x+w+B,y+h+B);
  g.lineTo(cx+3.5*k,y+h+B);g.lineTo(cx-0.5*k,y+h+6*k);g.lineTo(cx-2.5*k,y+h+B);
  g.lineTo(x-B,y+h+B);g.closePath();g.fill();
  g.fillStyle="#E0B45C";                                  /* the amber the code has always named */
  g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h);
  g.lineTo(cx+2.5*k,y+h);g.lineTo(cx-0.5*k,y+h+3.6*k);g.lineTo(cx-1.5*k,y+h);
  g.lineTo(x,y+h);g.closePath();g.fill();
  g.fillStyle="rgba(255,246,220,.42)";g.fillRect(x,y,w,1.6*k);      /* key light, upper-left */
  g.fillStyle="#2B2536";                                  /* the mark itself: a bar and a dot */
  g.fillRect(cx-1.2*k,y+2.2*k,2.4*k,5.2*k);g.fillRect(cx-1.2*k,y+8.4*k,2.4*k,2.2*k);
  g.restore();}
function drawReadMark(g,bx,by,up){ /* a cream card that BREATHES — never the bouncing ❗ */
  const b=0.85+Math.sin(Date.now()/620)*0.15,w=13,h=10,x=bx+16-w/2,y=by-6-(up|0);
  g.save();g.globalAlpha=b;
  g.fillStyle="#2B2536";g.fillRect(x-1.5,y-1.5,w+3,h+3);
  g.fillStyle="#F6EFDC";g.fillRect(x,y,w,h);
  g.fillStyle="#B9AE95";g.fillRect(x+2,y+2.5,w-6,1);g.fillRect(x+2,y+5,w-4,1);g.fillRect(x+2,y+7.5,w-7,1);
  g.fillStyle="#C9BFA6";g.beginPath();g.moveTo(x+w-4,y);g.lineTo(x+w,y);g.lineTo(x+w,y+4);g.closePath();g.fill();
  g.restore();}
function doorMarks(){const w=CW(),out=[];
  for(let y=Math.max(0,py-3);y<=Math.min(w.H-1,py+3);y++)for(let x=Math.max(0,px-3);x<=Math.min(w.W-1,px+3);x++){
    const ch=w.rows[y][x],p=Math.abs(x-px)+Math.abs(y-py)<=3&&portalAt(world,x,y);if(p)out.push({x,y,ch,mark:p.mark||""});}
  /* It used to ask DOORSET.has(ch) as well, which is how the STAIRS — the only way to the
     office — ended up as the one portal in the city wearing no marker (the owner found it
     hard to know where to go). P[ch] already means "this tile leads somewhere",
     which is the whole question. Adding the stair glyphs to DOORS instead would have
     repainted them as a brown door in five places, and stood a door slab in the stairwell. */
  return out;}
function drawDoorMark(g,bx,by,up,mark){ /* bx,by: the tile's top-left in that camera; up: extra lift above the wall */
  /* On a door the arrow points AT the tile — "this one". On a STAIRCASE the same arrow is
     read as direction, so a down arrow on a flight that climbs is the marker language
     contradicting itself in the first room anyone sees. A portal says which way it goes
     (`mark:"up"`); everything that does not say keeps pointing at itself. */
  const dy=Math.sin(Date.now()/300)*2.5,ar=mark==="up"?"⬆":"⬇";
  g.font="700 15px sans-serif";g.textAlign="center";g.lineWidth=3;g.lineJoin="round";
  g.strokeStyle="#2B2536";g.fillStyle="#FFE9A8";
  g.strokeText(ar,bx+16,by-4-(up|0)+dy);g.fillText(ar,bx+16,by-4-(up|0)+dy);g.textAlign="start";}
/* The doorstep nudge. The engine has always been able to answer "is somebody waiting in
   that room?" for ANY room — worldPending(id) — but it had only ever been asked about the
   room the player was already standing in. Asked about the room on the OTHER SIDE of a
   door you are standing beside, the stairwell tells you Nacho and Don Güero are up there,
   in the pack's own words, in every camera, with no new art. Said once per room per visit:
   a thing said once is a doorway; a thing said every time is a to-do list. */
let nudgeW="",nudged=new Set();
function portalNudge(){
  if($("world").hidden)return;
  if(nudgeW!==world){nudgeW=world;nudged=new Set();}
  const w=CW();
  for(let y=Math.max(0,py-1);y<=Math.min(w.H-1,py+1);y++)for(let x=Math.max(0,px-1);x<=Math.min(w.W-1,px+1);x++){
    if(Math.abs(x-px)+Math.abs(y-py)>1)continue;
    const pp=portalAt(world,x,y),d=pp&&pp.to;
    if(!d||!WORLDS[d]||nudged.has(d)||!worldPending(d))continue;
    nudged.add(d);
    /* if the waiting person is a room host, the pack's own invite names them */
    const I=RM(),hosts=(WORLDS[d].npcs||[]).some(n=>roomPending(n));
    const line=(hosts&&I&&I.invite)?(I.invite[lang]||I.invite.en)
              :(typeof T().waitingAt==="function"?T().waitingAt(T().locs[d]||d):"");
    if(line)toast(line,3400);
    return;
  }
}
/* ---------- A PERSON MAY BE TWO THINGS ----------
   For the whole life of this engine a person has been ONE thing. `checkTalk`'s chain below is
   else-if and a pending quest is its first branch, so a quest HID a service completely: it sets
   `dataset.qi` and deletes `dataset.chatn`, and `dataset.chatn` is the only thing the doc, the room,
   the fitting room and the chair are ever dispatched from. Nobody noticed because nobody had both.

   Found 2026-09-23 by a plant aimed at something else entirely: a quest was moved onto Naye to test
   an unrelated guard, and two other guards came back with "the chair did not open". The barber's
   chair is the owner's own ask (2026-09-07: change outfit and haircut after the start, perhaps at
   a small barber) and the district being planned for her would have
   switched it off for its whole length, silently, with every suite green.

   So: a person who has a quest AND runs something offers BOTH — the quest on Talk, the service on
   its own button beside it, the same way a readable thing beside you gets its own button. The two
   functions below are the ONE place the service is named and the ONE place it is opened; the click
   handler on Talk was a second copy of this chain and now calls svcRun instead, so they cannot drift.

   BEHAVIOUR-IDENTICAL FOR EVERYONE TODAY: no person in either game has a quest and a service at the
   same time, so `#serve` never appears until one does. A shell without the button (an older pack's
   own index.html) simply keeps today's behaviour — every use of it is guarded. */
function svcKind(who,n){
  const dn=n||(CW().npcs||[]).find(m=>m.npc===who);
  if(dn&&dn.doc)return "doc";                                  /* a person the record placed hands you a document */
  if(roomHosts[who])return "room";
  if(who===GRW().wardrobeNpc)return "wardrobe";                /* content nominates who runs the fitting room */
  if(who===GRW().barberNpc)return "chair";                     /* ...and who runs the chair */
  return null;
}
/* what the button SAYS. Separate from svcKind on purpose: the chair and the fitting room dispatch
   whether or not their hint string exists, and only the LABEL depends on it — which is exactly how
   the chain below has always behaved, and changing that would be a silent regression for a pack
   that ships no hint. */
function svcLabel(who,n){
  const k=svcKind(who,n),dn=n||(CW().npcs||[]).find(m=>m.npc===who);
  if(k==="doc")return docTitle(dn.doc);
  if(k==="room"){const rh=roomHosts[who];return (rh.talk&&(rh.talk[lang]||rh.talk.en))||"";}
  if(k==="wardrobe")return T().wdHint||"";
  if(k==="chair")return T().chairHint||"";
  return "";
}
function svcRun(who,n){
  const k=svcKind(who,n),dn=n||(CW().npcs||[]).find(m=>m.npc===who);
  if(k==="doc"){docOpen(dn.doc);return true;}
  if(k==="room"){roomStart(roomHosts[who],who);return true;}
  if(k==="wardrobe"){openWardrobe();return true;}
  if(k==="chair"){openChair(who);return true;}
  return false;
}
/* WHO TALK OFFERS, AND SO WHO ENTER TALKS TO, when more than one person is beside you (#285). The
   owner agreed that Enter talks to the person you face first — answering the order put
   to him: the one you face, then the one with a quest for you, then the nearest. It used to be whoever
   came first in the world's list: between Priya and Theo, facing Theo, Enter opened Priya's quest.
   Everybody offered is one step away, so "the nearest" is always a tie, and a tie keeps the list's
   order — so with one person beside you, nothing changes. One pass over the same list as before.
   Guarded by real key presses in test/engine.smoke.js (grep `ENTER TALKS TO THE ONE YOU FACE`). */
function talkPick(){
  const f=DIRS[dir]||[0,0],ax=px+f[0],ay=py+f[1];
  let quest=null,first=null;
  for(const n of CW().npcs){
    if(Math.abs(n.x-px)+Math.abs(n.y-py)!==1)continue;
    const q=pendingAt(n)!==undefined;
    if(!q&&!n.chat)continue;
    if(n.x===ax&&n.y===ay)return n;
    if(q&&!quest)quest=n;
    if(!first)first=n;}
  return quest||first;}
function checkTalk(){
  if(kitBuildReady)kitBuildShow();   /* the kitchen builder's bar follows the room (grep "THE KITCHEN BUILDER"); nothing, in a world without one */
  if(KITHAND||$("kitHand"))kitHandShow();   /* the thing in hand follows the room, and is put back on leaving it (grep "THE HAND"); nothing, in a world with no hand */
  if(typeof kitToolsShow==="function")kitToolsShow();   /* the Kitchen button follows the room (grep "THE KITCHEN'S TOOLS" in engine/kitchen-room.js); nothing, in a world with no tools */
  if(DRONE.on){["talk","serve","read"].forEach(id=>{const b=$(id);if(b)b.hidden=true;});return;}   /* while you fly, nobody beside the hero is offered (#271) */
  portalNudge();
  checkRead();
  const n=talkPick();
  if(n){const qi=pendingAt(n),tb=$("talk"),rh=roomHosts[n.npc];
    if(qi!==undefined){tb.textContent=`${T().talkPre}${npcName(n.npc).split(" ·")[0]} — “${AQ()[qi].title}”`;
      tb.dataset.qi=qi;delete tb.dataset.chatn;}
    else if(n.doc){ /* a person the record placed names the document they carry */
      tb.textContent=`${T().talkPre}${npcName(n.npc).split(" ·")[0]} — “${docTitle(n.doc)}”`;
      tb.dataset.chatn=n.npc;delete tb.dataset.qi;}
    else if(rh){ /* a host says what the talk is about, like a quest does */
      tb.textContent=`${T().talkPre}${npcName(n.npc).split(" ·")[0]} — “${rh.talk[lang]||rh.talk.en}”`;
      tb.dataset.chatn=n.npc;delete tb.dataset.qi;}
    else if(n.npc===GRW().barberNpc&&T().chairHint){ /* the bubble says what the chair changes (the owner asked for it to be easy to tell, with at least a hint in the bubble) */
      tb.textContent=`${T().talkPre}${npcName(n.npc).split(" ·")[0]} — “${T().chairHint}”`;tb.dataset.chatn=n.npc;delete tb.dataset.qi;}
    else if(n.npc===GRW().wardrobeNpc&&T().wdHint){ /* and what the fitting room changes: the animals' wear, never yours */
      tb.textContent=`${T().talkPre}${npcName(n.npc).split(" ·")[0]} — “${T().wdHint}”`;tb.dataset.chatn=n.npc;delete tb.dataset.qi;}
    else{tb.textContent=`${T().talkPre}${npcName(n.npc).split(" ·")[0]}`;
      tb.dataset.chatn=n.npc;delete tb.dataset.qi;}
    tb.hidden=false;
    /* the service, beside the quest and never instead of it */
    const sb=$("serve");
    if(sb){const k=(qi!==undefined)?svcKind(n.npc,n):null;
      if(k){const lb=svcLabel(n.npc,n);
        sb.textContent=lb?`“${lb}”`:`${T().talkPre}${npcName(n.npc).split(" ·")[0]}`;
        sb.dataset.svcn=n.npc;sb.hidden=false;}
      else{sb.hidden=true;delete sb.dataset.svcn;}}
  }
  else{$("talk").hidden=true;
    const sb=$("serve");if(sb){sb.hidden=true;delete sb.dataset.svcn;}}
}
/* the Read button: a readable thing one step away. It answers EVERY time it is pressed —
   silence reads as a broken control (the owner: even a plain line
   from somebody shows the button or key works). */
function checkRead(){
  const b=$("read");if(!b)return;
  if(DRONE.on){b.hidden=true;return;}
  let hit=null;
  delete b.dataset.kit;delete b.dataset.closet;
  /* THE SLOT (2026-10-30, grep "THE KITCHEN LAYOUT"): in front of a kitchen column it is Open, beside a closet it is the
     closet, and otherwise it is Read as it always was. Both answer nothing in a world that lays neither. */
  if(typeof kitFaceTrack==="function")kitFaceTrack();   /* the piece faced at a corner is framed in gold (grep "AT A CORNER" in engine/kitchen-room.js) */
  if(!$("world").hidden&&!moving&&typeof kitFront==="function"){const ks=kitFront(px,py);
    if(ks&&ks.length){b.hidden=false;b.dataset.kit="1";
      /* the place open in front of the hero reads Close with its name, and it alone: a column of several offers only that one to shut (sprint 6) */
      const op=kitNow&&kitNow.id===world?ks.find(p=>p.i===kitNow.i):null;
      b.textContent=op?(kitW("kitClose","Close")+" — "+kitName(op,lang)):(T().kitOpen||"Open")+" — "+ks.map(p=>kitName(p,lang)).join(" · ");return;}
    if(closetBy(px,py)){b.hidden=false;b.dataset.closet="1";b.textContent=T().closet||"👕";return;}}
  if(!$("world").hidden&&!moving)
    [[0,0],[0,-1],[0,1],[-1,0],[1,0]].some(([dx,dy])=>{const r=readAt(px+dx,py+dy);if(r)hit=r;return !!r;});
  b.hidden=!hit;
  if(hit){b.dataset.doc=hit.doc;
    const d=DC()[hit.doc],t=(d.title&&(d.title[lang]||d.title.en))||"";
    b.textContent=(DCU().read||"📄")+(t?" — "+t.split(" — ")[0]:"");}
}
/* controls */
document.querySelectorAll(".dpad button[data-d]").forEach(b=>{
  const on=e=>{e.preventDefault();held=b.dataset.d;};
  const off=e=>{e.preventDefault();if(held===b.dataset.d)held=null;};
  b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);
  b.addEventListener("pointercancel",off);b.addEventListener("pointerleave",off);
});
const KEYS={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right",
            W:"up",S:"down",A:"left",D:"right",KeyW:"up",KeyS:"down",KeyA:"left",KeyD:"right"};
const keyDir=e=>KEYS[e.key]||KEYS[e.code]; /* a laptop keyboard: arrows or WASD, whatever the layout or caps lock says */
/* WHO A KEY BELONGS TO — one rule for every key (#266, #274). Whatever has the keyboard's focus, and
   any panel lying over the world, get a key first; the world — walking, talking, reading — gets it
   only when nothing else takes it. Before this, Enter on a focused button beside a person pressed the
   button AND opened the conversation (the gear beside Priya: Settings and her quest in one keystroke),
   and the arrows walked the hero about behind an open Settings panel.
   A control takes the keys it USES. A box you type in, or a list, takes every key; anything else that
   has the focus — a button, a link — takes Enter and Space, because that is what pressing one is. So
   the arrows still walk with the gear focused, and a player who clicked a button has not lost his feet.
   Guarded by real key presses on real focus in test/engine.smoke.js (grep `A KEY GOES TO WHAT HAS`). */
function keyForWorld(e){
  if($("world").hidden||worldCovered())return false;
  const t=e.target;
  if(!t||t===window||t===document||t===document.body||t===document.documentElement)return true;
  if(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return false;
  return e.key!=="Enter"&&e.key!==" ";
}
window.addEventListener("keydown",e=>{
  if(crDlg&&crDlg.open)return;   /* the customizing panel a world takes is a modal dialog with keys of its own: none of the world's keys below (the hand, the kitchen's tools, the reader) may eat its Escape (grep "THE CUSTOMIZING PANEL A WORLD TAKES") */
  const t2=e.target; /* typing a dog's name is not walking — "shadow" has a w, an a, an s and a d */
  if(t2&&(t2.tagName==="INPUT"||t2.tagName==="TEXTAREA"))return;
  if(kitBuildReady&&kitBuildKey(e))return;   /* the kitchen builder's keys, only while its bar stands (grep "THE KITCHEN BUILDER") */
  if(kitHandKey(e))return;   /* Escape puts back the thing in hand, while one is (grep "THE HAND") */
  if(typeof kitToolsKey==="function"&&kitToolsKey(e))return;   /* K opens the kitchen panel, Escape shuts it (grep "THE KITCHEN'S TOOLS"); nothing, in a world with no tools */
  const mine=keyForWorld(e);
  if(mine&&keyDir(e)){held=keyDir(e);e.preventDefault();}
  /* Enter beside a person talks; Enter or Space beside a readable thing reads it, as its button does —
     before this a keyboard reached Read only by Tabbing to it */
  if(mine&&(e.key==="Enter"||e.key===" ")){const b=(e.key==="Enter"&&!$("talk").hidden)?$("talk"):$("read");
    if(b&&!b.hidden){e.preventDefault();b.click();}}
  /* Escape puts the paper down, wherever you have scrolled to */
  if(e.key==="Escape"&&!$("reader").hidden){e.preventDefault();$("docClose").click();return;}
  /* Rosa 4: and it leaves a panel, the way it does in every other program. Only a panel that
     ALREADY has a way out — a chooser you are meant to answer (the language at first boot) has
     none on purpose, and keeps you in it. */
  if(e.key==="Escape"){const w=panelWayOut(topPanel());if(w){e.preventDefault();w.click();}}});
/* B and Escape for the builder's drone (#271) — its own listener, AFTER the one above, so a panel keeps
   its Escape: a panel that listener closed arrives here with defaultPrevented set, and the drone stays
   up. Whose key it is otherwise is keyForWorld's one rule (#266): a box you type in keeps its B, a
   focused button keeps only Enter and Space. A B that repeats is ignored, or holding it would take off
   and land in turn. */
window.addEventListener("keydown",e=>{
  if(!buildOK()||e.defaultPrevented||!keyForWorld(e))return;
  if((e.key==="b"||e.key==="B")&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();if(DRONE.on)droneLand();else droneAsk();return;}
  if(e.key==="Escape"&&DRONE.on&&!DRONE.land){e.preventDefault();droneLand();}});
/* the topmost panel open over the world. The reader keeps its own Escape, above. */
function topPanel(){const ps=[...document.querySelectorAll(".settings")].filter(p=>!p.hidden&&p.id!=="reader");
  return ps.length?ps[ps.length-1]:null;}
function panelWayOut(p){if(!p)return null;
  return [...p.querySelectorAll("button")].find(b=>!b.hidden&&b.offsetParent!==null&&
    (b.classList.contains("close")||/^(close|done|back)/i.test(b.id||"")));}
/* a tap on the dark outside is the same as pressing the way out — and only ever on the backdrop
   itself, never on a click that happened inside the box and bubbled up */
document.addEventListener("click",e=>{const p=topPanel();
  if(!p||e.target!==p)return;const w=panelWayOut(p);if(w)w.click();});
window.addEventListener("keyup",e=>{if(keyDir(e)&&held===keyDir(e))held=null;});
$("read").addEventListener("click",()=>{const rb=$("read");
  if(rb.dataset.kit){kitPress();return;}            /* the slot is Open (grep "THE KITCHEN LAYOUT") */
  if(rb.dataset.closet){closetOpen();return;}       /* or the closet's */
  const id=rb.dataset.doc;if(id)docOpen(id);});
$("npcDoc").addEventListener("click",()=>{if(npcHeld)docOpen(npcHeld,"card");});
$("docClose").addEventListener("click",()=>{$("reader").hidden=true;readerSeat(false);
  kitShut();   /* a kitchen place's page put down shuts the place (grep "THE KITCHEN LAYOUT"); nothing, for any other page */
  /* handed over by a person mid-quest: close returns to them, not to the street. checkTalk()
     here would light the talk button and nudge lines behind a card the player is still in. */
  if(docBack==="card"){docBack=null;window.scrollTo({top:0});return;}
  restoreFs();checkTalk();});
$("docCopy").addEventListener("click",()=>{const v=docMarkdown(docCur);
  (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(v):Promise.reject())
    .then(()=>toast(DCU().copied||"✓",2000))
    .catch(()=>{try{const r=document.createRange();r.selectNodeContents($("docBody"));
      const sel=getSelection();sel.removeAllRanges();sel.addRange(r);}catch(e){}});});
$("docDl").addEventListener("click",()=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([docMarkdown(docCur)],{type:"text/markdown"}));
  a.download=(String(docCur||"document").replace(/[^a-z0-9]+/gi,"-"))+".md";
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},400);});
$("talk").addEventListener("click",()=>{
  const tb=$("talk");
  if(tb.dataset.chatn){
    /* the document, the room, the fitting room and the chair all live in svcRun now — this was a
       second copy of that chain and the two could drift. A person with nothing to run falls through
       to their chat lines exactly as before. */
    if(svcRun(tb.dataset.chatn))return;
    const L=chillLines(tb.dataset.chatn)||(T().chat||{})[tb.dataset.chatn]||[];
    /* A line with nobody's name on it is a line you cannot place: half the barrio sounds
       alike on a phone screen (the owner found people hard to tell
       apart and asked for a name on what they say). Tile flavour stays unsigned on purpose —
       the crosswalk is not a person. */
    if(L.length){let ln=L[Math.floor(DICE.roll("world")*L.length)];if(typeof ln==="function")ln=ln(); /* a line may be counted at the moment it is said (El Portero, #8) */
      const crit=!!(ln&&ln.crit);ln=(ln&&ln.t!==undefined)?ln.t:ln;toast(sayAs(tb.dataset.chatn,ln),2800,crit);}return;}
  questStart(+tb.dataset.qi);});
/* the service button. It only ever exists beside a quest, so it has exactly one job. */
{const sb=$("serve");
 if(sb)sb.addEventListener("click",()=>{const who=sb.dataset.svcn;if(who)svcRun(who);});}
let petTarget=null,petCrit=null;
/* MEETING AN ANIMAL, THE RULE BUILT ONCE (mq-v297; the owner's confirmed goals of 2026-11-19 on the personalities and of 2026-11-23 on the
   birds): where the world gives the animal a personality, the paw button meets it, by the dogs' own rule (the treat's handler,
   mq-v279), so every animal reacts alike. Eager turns at once and does what it always does, with no line; patient turns and
   waits, with its line; aloof goes on ignoring you for PERSONAWAIT, with its line, then turns. Answers true when the animal did
   not do what you asked (its line said why), so the caller stops there. With no personality it answers false at once and
   draws no number */
function animalMeet(cr){const pe=typeof personaOf==="function"?personaOf(cr):null;if(!pe)return false;
  const nw=wNow();cr.metT=nw;cr.turnT=nw+(pe==="aloof"?PERSONAWAIT:0);
  catGreet(cr,cr.turnT);   /* a cat first met greets when it turns to you: at once, or, aloof, at turnT (mq-v299); nothing else is greeted */
  if(pe==="eager")return false;
  if(pe==="patient"){cr.sit=true;cr.next=nw+3200;}
  const ln=personaLine(cr,pe);if(ln)toast(ln,2600);return true;}
function fredCheck(){ /* now the generic animal-interaction check: every creature is reachable and greetable */
  let tgt=null,label="";
  /* a person with a quest beside you wins the buttons — the pigeon wandered next to the
     player at Don Güero's side and her button took the tap meant for him (the owner
     got crosswalk lines while trying to talk). Step away to pet her. */
  const personFirst=!$("talk").hidden&&$("talk").dataset.qi!==undefined;
  if(!$("world").hidden&&!moving&&!personFirst){
    const od=officeDog();   /* the office dog in the program (mq-v295): first, as DOG was, and the treat button in his own words */
    if(world===AW("dog")&&!DOG.moving&&Math.abs(DOG.x-px)+Math.abs(DOG.y-py)===1){tgt="fred";label=T().treatLb;}
    else if(od&&od.world===world&&!od.moving&&Math.abs(od.x-px)+Math.abs(od.y-py)===1){tgt=od.kind;petCrit=od;label=T().treatLb||("🐾 "+(od.name||"🐶"));}
    else if(world===AW("cat")&&!CAT.moving&&Math.abs(CAT.x-px)+Math.abs(CAT.y-py)===1){tgt="cat";label=T().petCat;}
    else if(world===AW("pig")&&!PIG.moving&&Math.abs(PIG.x-px)+Math.abs(PIG.y-py)===1){tgt="pig";label=T().petPig;}
    else if(world===AW("loro")&&Math.abs(LORO.x-px)+Math.abs(LORO.y-py)<=2){tgt="loro";label=T().petLoro;}
    else{ /* every critter is interactive — cats and dogs get petted, fliers get admired */
      const g2=CRIT.find(cr=>cr.world===world&&
        (cr.kind==="loro"?Math.abs(cr.x-px)+Math.abs(cr.y-py)<=2:   /* a parrot within two squares, as LORO; a pigeon beside you and still, as PIG (mq-v297) */
         (isCat(cr)||isDog(cr)||cr.kind==="pigeon")?(!cr.moving&&Math.abs(cr.x-px)+Math.abs(cr.y-py)===1)
                                      :Math.abs(cr.x-px)+Math.abs(cr.y-py)<=1));
      if(g2){tgt=g2.kind;petCrit=g2;
        label=isDog(g2)?"🐾 "+(g2.name||"🐶")
             :isCat(g2)?((typeof g2.pet==="string"&&typeof T()[g2.pet]==="string")?T()[g2.pet]:T().petGato)   /* a cat's own button word (pet: the kitchen cat's "petCat") (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats) */
             :g2.kind==="pigeon"?T().petPig:g2.kind==="loro"?T().petLoro
             :g2.kind==="butterfly"?T().petFly:T().petColi;}}
  }
  petTarget=tgt;$("treat").hidden=!tgt;
  if(tgt)$("treat").textContent=label;
  const dogT=DOGK.has(tgt);
  const ballOK=dogT&&!BALL&&petCrit&&!dogBusy(petCrit);
  $("ball").hidden=!ballOK;
  if(ballOK)$("ball").textContent=T().ballLb;
  /* park row: the leash (outside), the bandana (inside), the doghouse (inside) */
  const leashOK=dogT&&world!==PL.park&&!BALL&&petCrit&&!dogBusy(petCrit);
  $("leash").hidden=!leashOK;
  if(leashOK)$("leash").textContent=T().leashLb||"🦮";
  const bandOK=dogT&&world===PL.park;
  $("band").hidden=!bandOK;
  if(bandOK)$("band").textContent=T().bandLb||"🎀";
  {const cb=$("collar");if(cb){cb.hidden=!bandOK;if(bandOK)cb.textContent=T().collarLb||"🔵";}}   /* the collar's colour, beside the bandana's (mq-v263) */
  const aleOn=!!alebLooks()||!!faceLooks();if($("aleRnd")){$("aleRnd").hidden=!aleOn;$("aleNext").hidden=!aleOn;} /* the looks: random, next — the animal you are beside, else your face; in Muertos the face alone */
  const loveOK=dogT; /* you can always tell him */
  $("love").hidden=!loveOK;
  if(loveOK)$("love").textContent=T().loveLb||"💗";
  /* 🐾 the paw menu: always on screen (owner ask) — commands reach the nearest
     dog here, or whistle the star dog across the whole city */
  $("cmd").hidden=false;
  $("cmd").textContent="🐾";
  let adoptOK=false;
  if(world===PL.park&&!moving&&!bandOK){const w9=CW();
    adoptOK=[[1,0],[-1,0],[0,1],[0,-1]].some(dd=>{const nx=px+dd[0],ny=py+dd[1];
      return nx>=0&&ny>=0&&nx<w9.W&&ny<w9.H&&w9.grid[ny][nx]==="9";});}
  $("adopt").hidden=!adoptOK;
  if(adoptOK)$("adopt").textContent=T().adoptLb||"🏠";
}
$("treat").addEventListener("click",()=>{
  if(petTarget==="fred"){
    treats++;save();
    toast(T().fredHeart,1200);DOG.sit=true;DOG.next=wNow()+2600;
    if(fredQ===0&&treats>=3){fredQ=1;save();setTimeout(()=>toast(T().fredUnlock,3800),1400);
      setTimeout(()=>toast(T().carePackToast,3600),1600);}
    else if(fredQ===1){fredQuestStart();}
    return;
  }
  if(petTarget==="cat"){CAT.sit=true;CAT.next=wNow()+3200;
    const L=T().cat;if(Array.isArray(L)&&L.length)toast("❤ "+L[Math.floor(DICE.roll("cat")*L.length)],2000);}
  else if(petTarget==="pig"){PIG.peck=true;PIG.next=wNow()+2200;
    const L=T().pigeon;if(Array.isArray(L)&&L.length)toast("❤ "+L[Math.floor(DICE.roll("pigeon")*L.length)],2000);}
  else if(petTarget==="loro"){
    const L=T().loro;if(Array.isArray(L)&&L.length)toast("🦜 "+L[Math.floor(DICE.roll("bird")*L.length)],2200);}
  else if(DOGK.has(petTarget)&&petCrit&&petCrit.role==="office"){ /* the office dog's treat (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog):
       DOG's own words and count, so three treats open his side quest as they always did, and a dog's treat from the program */
    const g2=petCrit;routineStop(g2);
    treats++;save();
    toast(T().fredHeart,1200);
    g2.sit=true;g2.layT=0;g2.fedT=wNow();g2.fseq=null;if(world===PL.park)PARK.t++;
    g2.next=Math.max(wNow()+2600,dogHappy(g2,wNow()));dogGlad(g2,wNow());
    if(fredQ===0&&treats>=3){fredQ=1;save();setTimeout(()=>toast(T().fredUnlock,3800),1400);
      setTimeout(()=>toast(T().carePackToast,3600),1600);}
    else if(fredQ===1){fredQuestStart();}
    return;}
  else if(DOGK.has(petTarget)){ /* a treat: the tail achieves liftoff, and he's FUELED */
    const g2=petCrit,pe=g2?personaOf(g2):null;
    routineStop(g2);
    /* HIS PERSONALITY, where the world asks for it (mq-v279): he is met now, and turns to you now, or, aloof, a while later;
       patient, he turns and waits without the treat's joy; aloof, he does not take it yet. A line says why, so a dog that does
       not do what you asked reads as himself and not as a fault */
    if(pe){g2.metT=wNow();g2.turnT=wNow()+(pe==="aloof"?PERSONAWAIT:0);
      if(pe!=="eager"){if(pe==="patient"){g2.sit=true;g2.next=wNow()+3200;}const ln=personaLine(g2,pe);if(ln)toast(ln,2600);return;}}
    if(g2){g2.sit=true;g2.layT=0;
      g2.fedT=wNow();g2.fseq=null; /* food-driven: the next cycle rolls at 6/7 */
      if(world===PL.park)PARK.t++;}
    const L=(g2&&g2.egg&&EGGSAFE[g2.egg]&&DICE.roll("dog")<0.35)?eggLines(g2.egg,g2.name)
           :(T().beagleTreat||T().gato);
    if(Array.isArray(L)&&L.length)toast("🦴 "+L[Math.floor(DICE.roll("dog")*L.length)],2400);   /* a world with dogs and no words for a treat says nothing, where it threw (mq-v279) */
    /* his happy wag for its own time (dogTime), then a beat before he moves on; and a beagle often sings about it. Drawn
       AFTER the treat's line: the rolls that pick the line are the ones they always were, and these come after them */
    if(g2){g2.next=dogHappy(g2,wNow())+1000;dogGlad(g2,wNow());}}
  else if(CATK.has(petTarget)){   /* every cat: a 3.2 s sit and its own lines for 2.2 s (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats) */
    const g2=petCrit;
    if(g2){catWake(g2);g2.sit=true;g2.next=wNow()+3200;g2.petT=wNow();g2.groomT=0;   /* a pet wakes a cat asleep on its back (mq-v299); petT: the moment it was petted, its ears prick for it; a groom ends */
      const pe=typeof personaOf==="function"?personaOf(g2):null;if(pe&&!g2.metT){g2.metT=wNow();g2.turnT=wNow()+(pe==="aloof"?PERSONAWAIT:0);}   /* met: it turns to you (catAway) */
      catGreet(g2,Math.max(wNow(),g2.turnT||0));}   /* it greets standing as it turns to you (at once, or an aloof cat at turnT), then sits to the end of its sit (mq-v299) */
    const L=catLines(g2);
    if(Array.isArray(L)&&L.length)toast("❤ "+L[Math.floor(DICE.roll("cat")*L.length)],2200);}
  else if(petTarget==="pigeon"||petTarget==="loro"){   /* the birds of the program (mq-v297; the owner's confirmed goal of 2026-11-23 on the birds) */
    const g2=petCrit;if(g2&&animalMeet(g2))return;
    if(petTarget==="pigeon"){if(g2){g2.peck=true;g2.next=wNow()+2200;}const L=T().pigeon;if(Array.isArray(L)&&L.length)toast("❤ "+L[Math.floor(DICE.roll("pigeon")*L.length)],2000);}
    else{const L=T().loro;if(Array.isArray(L)&&L.length)toast("🦜 "+L[Math.floor(DICE.roll("bird")*L.length)],2200);}}
  else if(petTarget==="butterfly"||petTarget==="colibri"){
    const g2=petCrit;if(g2&&animalMeet(g2))return;   /* its personality first, where the world gives one (mq-v297) */
    if(g2){g2.sit=true;g2.moving=false;g2.next=wNow()+2600;} /* it pauses for you */
    const L=petTarget==="butterfly"?T().mariposa:T().colibri;
    if(Array.isArray(L)&&L.length)toast((petTarget==="butterfly"?"🦋 ":"🌺 ")+L[Math.floor(DICE.roll("critter")*L.length)],2200);}
});
/* ---------- quest overlay ---------- */
let wasFs=false;
function exitFsForCard(){wasFs=$("vp").classList.contains("fs");readerSeat(false);   /* a card or a page takes the screen: the reader stands where it always did */
  if(wasFs){$("vp").classList.remove("fs");document.body.classList.remove("noscroll");
    if(document.fullscreenElement){fsLive=false;document.exitFullscreen().catch(()=>{});}setTimeout(sizeCanvas,60);}}
function restoreFs(){if(wasFs){$("vp").classList.add("fs");document.body.classList.add("noscroll");setTimeout(sizeCanvas,60);}}
let qFirst=false,npcHeld=null;   /* the document the person on screen is holding out, if any */
function questStart(qi){cur=qi;curQ=AQ()[qi];node=curQ.start;qLvl0=lvlIdx();runXP=0;qFirst=qa[qi]===undefined;exitFsForCard();$("world").hidden=true;$("card").hidden=false;held=null;nodeShow();}
function fredQuestStart(){cur=-1;curQ=FQ();node=curQ.start;qLvl0=lvlIdx();runXP=0;qFirst=qa[-1]===undefined;exitFsForCard();$("world").hidden=true;$("card").hidden=false;held=null;nodeShow();}
function nodeShow(){
  const q=curQ,t=q.nodes[node];
  roomHide();$("codex").parentElement.hidden=false; /* a quest card never shows the interview's parts */
  $("qtag").textContent=`${T().quest}: ${q.title}${node!==q.start?T().followup:""}`;
  $("npcAv").textContent=NPCE[q.npc];$("npcName").textContent=npcName(q.npc);$("npcSay").textContent=t.say;
  /* one line before the opening node, and only there — never on a follow-up step */
  const late=(node===q.start&&q.late&&qLate(cur))?q.late:"";
  $("npcLate").textContent=late;$("npcLate").hidden=!late;
  /* some people do not describe the paperwork, they hand it to you. A node may name a document
     (an id into the pack's DOCS, or the document written inline) and the card holds it out. */
  const hd=t.doc&&docSections(t.doc)?t.doc:null;
  $("npcDoc").hidden=!hd;
  if(hd){const D=docDef(hd)||{},L=D.hand&&(D.hand[lang]||D.hand.en);
    /* the button says what the PAPER is, not what the person does — the player is the one
       pressing it, and the speaker is already named two lines above it on the card. */
    $("npcDoc").textContent=L||DCU().read||docTitle(hd);npcHeld=hd;
    if(typeof hd==="string"&&!handedDocs.has(hd)){handedDocs.add(hd);save();}}else npcHeld=null;
  $("cdxLb").textContent=T().codexLb;$("codex").textContent=t.codex;$("q").textContent=t.q;
  const box=$("choices");box.innerHTML="";
  const list=[...t.ch].sort(()=>DICE.roll("world")-0.5); /* shuffled every time — no more middle-answer tell */
  list.forEach(c=>{const b=document.createElement("button");b.textContent=c.t;
    b.addEventListener("click",()=>pick(c,b,{ch:list}));box.appendChild(b);});
  $("verdict").hidden=true;$("next").hidden=true;$("levelup").hidden=true;hud();
  window.scrollTo({top:0});
}
function pick(c,btn,t){
  if(c.next){[...$("choices").children].forEach(b=>b.disabled=true);btn.classList.add("right");
    /* a correct first-node call is still a decision — the report would be a lie without it */
    logDecision({r:"ok",concept:nodeConcept(),why:""},c);
    awardXP(10);hud();save();setTimeout(()=>{node=c.next;nodeShow();},550);return;}
  const o=c.out,before=qLvl0; /* level at quest START — a level crossed on a follow-up step still gets announced here */
  [...$("choices").children].forEach(b=>b.disabled=true);
  /* retries exist, so a miss explains itself but never reveals the right answer — the codex teaches, the shuffle re-tests */
  if(o.r==="ok")btn.classList.add("right");
  else btn.classList.add(o.r==="mid"?"midpick":"wrong");
  const xp0=xp;
  if(cur>=0)marks[cur]=(marks[cur]||0)+1;   /* the grade counts every attempt, always */
  if(o.r==="ok")awardXP(10);else if(o.r==="mid")awardXP(5);else{if(livesOn())hearts--;awardXP(0);}
  const gained=xp-xp0; /* the header claims only what this pick actually paid — retries after partial credit pay the difference */
  logDecision(o,c);
  const solved=o.r==="ok";
  const retryText=!solved&&(!livesOn()||hearts>0)?(cur>=0?T().retryNote:T().retryNoteFred):"";
  const v=$("verdict");
  v.className="verdict "+(o.r==="ok"?"ok":o.r==="mid"?"mid":"no");
  /* pack text is DATA: built with textContent so a quest's words can never become markup
     (the one place the engine used to interpolate pack strings into innerHTML) */
  v.replaceChildren();
  const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;x.textContent=txt||"";v.appendChild(x);};
  el("h2",null,(o.r==="ok"?T().okH:o.r==="mid"?T().midH:T().badH)+(gained>0?` +${gained} XP`:""));
  el("span","concept",o.concept);el("p",null,o.why);el("p","beat",o.beat);
  if(retryText)el("p","beat",retryText);
  v.hidden=false;hud();
  if(o.r!=="bad"&&lvlIdx()!==before){$("levelup").textContent=T().lvlUp+lvlName();$("levelup").hidden=false;}
  if(cur>=0){
    if(solved){done.add(cur);
      {const g=GRW().staged;
       if(g&&g.quests.indexOf(cur)>=0)growthPend=true;}} /* applied behind the curtain when the card closes */
    if(cur===GRW().wardrobeQuest&&qFirst)setTimeout(()=>toast(T().wdUnlockToast,3400),700);}
  else if(solved&&node==="b"){fredQ=2;wear.bandana=wear.bandana||"#C0392B";setTimeout(()=>toast(T().fredDoneToast,3000),600);}
  save();
  $("next").textContent=(livesOn()&&hearts<=0)?T().nextDoom:(chDue()?T().nextEnd:T().nextBack);
  $("next").hidden=false;
}
$("next").addEventListener("click",()=>{
  if(chDue()){wasFs=false;finish(livesOn()&&hearts<=0);return;}
  /* A world that does not end still grows. No curtain, no goodbye, no grade, and nobody is moved
     to a doorstep — a place you inhabit does not stop to tell you a chapter closed. The street
     simply says what opened, which is the only announcement it owes you. */
  if(chOpenDue()){
    const L=CHS(),K=epiKeys(Math.min(chSeen,L.length-1),chSeen>=L.length-1);
    if(chAdvance()){seenOpen.add(K.open);setTimeout(()=>{toast(T()[K.open]||"",3600);ribbonSay();},600);}}
  $("card").hidden=true;showWorld();restoreFs();checkTalk();
  /* the site grows behind a short curtain, after the card — not mid-sentence */
  if(growthPend){growthPend=false;curtain(()=>{applyStaged();if(typeof t3Invalidate==="function")t3Invalidate();},()=>toast(T().growthUp,2800));}
});
/* ---------- the room interview: a card with no right answer ----------
   Same card the quests use, none of their machinery: no pick(), no XP, no marks, no play
   log, no verdict, no shuffle (there is no right answer to hide, and a phone user wants
   the escape button in the same place every time). A mis-tap costs nothing: Cancel is a
   no-op, an empty box over an earlier answer is ignored, and re-answering keeps the old
   answer as history — nothing the player made is taken away. */
let roomH=null,roomK=null,roomI=0;
const RMIDS=["rmWhy","rmLater","rmAsk","rmSheet","rmBar"];
function roomHide(){RMIDS.forEach(id=>{const el=$(id);if(el)el.hidden=true;});}
function roomStart(h,key){
  roomH=h;roomK=key;
  exitFsForCard();$("world").hidden=true;$("card").hidden=false;held=null;
  const i=h.steps.findIndex(s=>!roomAns[h.id+":"+s.id]);
  if(i<0)roomDone();else roomShow(i);
}
function roomCard(){ /* the quest card's parts a design talk never uses */
  $("verdict").hidden=true;$("next").hidden=true;$("levelup").hidden=true;$("npcLate").hidden=true;
  $("codex").parentElement.hidden=true;roomHide();
  const U=RMU(),h=roomH;
  $("qtag").textContent=U.tag||"";$("npcAv").textContent=h.emoji||"";$("npcName").textContent=h.name[lang]||h.name.en;
}
function roomShow(i){
  roomI=i;const h=roomH,s=h.steps[i],U=RMU(),L=k=>(k&&(k[lang]||k.en))||"",a=roomAns[h.id+":"+s.id];
  roomCard();
  $("npcSay").textContent=L(s.say);$("q").textContent=L(s.q);
  const box=$("choices");box.innerHTML="";
  s.opts.forEach((o,idx)=>{const b=document.createElement("button");b.textContent=L(o);
    if(a&&a.pick===idx)b.classList.add("was");
    b.addEventListener("click",()=>roomAnswer(idx));box.appendChild(b);});
  if(s.free!==false){const b=document.createElement("button");b.textContent=U.free||"…";b.className="free";
    if(a&&a.text)b.classList.add("was");
    b.addEventListener("click",()=>roomAsk());box.appendChild(b);}
  $("rmWhy").textContent=L(s.why);$("rmWhy").hidden=!L(s.why);
  $("rmLater").textContent=U.later||"";$("rmLater").hidden=false;
  hud();window.scrollTo({top:0});
}
function roomRecord(s,rec){
  const k=roomH.id+":"+s.id,old=roomAns[k];
  if(old&&(old.text||(old.pick!==undefined&&old.pick!==null))){
    rec.hist=(old.hist||[]).concat([old.text?{text:old.text}:{pick:old.pick}]).slice(-5);}
  roomAns[k]=rec;roomPersist();toast(RMU().noted||"✓",1200);
}
function roomNext(){const i=roomI+1;setTimeout(()=>{if(!roomH)return;if(i>=roomH.steps.length)roomDone();else roomShow(i);},350);}
function roomAnswer(idx){[...$("choices").children].forEach(b=>b.disabled=true);
  roomRecord(roomH.steps[roomI],{pick:idx});roomNext();}
function roomAsk(){const U=RMU(),a=roomAns[roomH.id+":"+roomH.steps[roomI].id];
  $("rmTitle").textContent=U.freeTitle||"";$("rmLb").textContent=U.freeLb||"";
  $("rmOk").textContent=U.ok||"OK";$("rmCancel").textContent=U.cancel||"×";
  $("rmText").value=(a&&a.text)||"";$("rmAsk").hidden=false;$("rmText").focus();
  try{$("rmAsk").scrollIntoView({block:"nearest"});}catch(e){}}
$("rmCancel").addEventListener("click",()=>{$("rmAsk").hidden=true;});
$("rmOk").addEventListener("click",()=>{
  if(!roomH)return;
  const s=roomH.steps[roomI],k=roomH.id+":"+s.id,text=sanLine($("rmText").value),old=roomAns[k];
  $("rmAsk").hidden=true;
  if(text){roomRecord(s,{pick:null,text});roomNext();return;}
  if(old)return;                                  /* an empty box over an earlier answer changes nothing */
  roomRecord(s,{pick:null,text:"",out:true});roomNext(); /* "I'll tell you this one out loud" */
});
$("rmText").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("rmOk").click();}});
$("rmLater").addEventListener("click",()=>roomEnd());
function roomDone(){
  const h=roomH,U=RMU();
  roomCard();
  $("npcSay").textContent=h.done[lang]||h.done.en;$("q").textContent="";$("choices").innerHTML="";
  $("rmSheet").textContent=roomSheet();$("rmSheet").hidden=false;
  $("rmCopy").textContent=U.copy||"Copy";$("rmAgain").textContent=U.again||"↻";$("rmBack").textContent=U.back||T().nextBack;
  $("rmBar").hidden=false;hud();window.scrollTo({top:0});
}
$("rmAgain").addEventListener("click",()=>{if(roomH)roomShow(0);});
$("rmBack").addEventListener("click",()=>roomEnd());
$("rmCopy").addEventListener("click",()=>{const v=roomSheet(),U=RMU();
  (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(v):Promise.reject())
    .then(()=>toast(U.copied||"✓",2200))
    .catch(()=>{try{const r=document.createRange();r.selectNodeContents($("rmSheet"));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);}catch(e){}
      toast(U.copyFail||"",2600);});});
function roomEnd(){roomH=null;roomHide();$("codex").parentElement.hidden=false;
  $("card").hidden=true;showWorld();restoreFs();checkTalk();}
/* the arrival nudge: while a host in this room still has a question, say who is waiting */
function roomInvite(){const I=RM();if(!I||!I.invite)return;
  const w=WORLDS[world];if(!w||!w.npcs.some(n=>roomPending(n)))return;
  setTimeout(()=>toast(I.invite[lang]||I.invite.en,3200),2300);}
/* the sheet: plain text, no Markdown marks — the player reads it on the card, the owner
   copies it. Labels follow the language; the player's own words are printed as typed. */
function roomSheet(){
  const I=RM();if(!I)return "";
  const U=RMU(),L=k=>(k&&(k[lang]||k.en))||"",out=[],miss=[];
  const first=n=>L(n).split(" ·")[0];
  out.push(L(I.title)+" — "+L(I.place));
  out.push(heroName+" · "+(U.by||"")+" "+I.hosts.map(h=>first(h.name)).join(" & ")+" · "+new Date().toLocaleDateString(lang==="es"?"es-MX":"en-US"));
  I.hosts.forEach(h=>{out.push("");out.push("== "+first(h.name)+" · "+L(h.talk)+" ==");
    h.steps.forEach(s=>{const a=roomAns[h.id+":"+s.id],q=L(s.q);
      if(!a){miss.push(q);return;}
      const ans=a.text?"“"+a.text+"”":a.out?(U.saidOut||""):(a.pick!==null&&a.pick!==undefined&&s.opts[a.pick])?L(s.opts[a.pick]):"";
      out.push(q);out.push("   "+ans);
      if(a.hist&&a.hist.length){const prev=a.hist.map(p=>p.text?"“"+p.text+"”":s.opts[p.pick]?L(s.opts[p.pick]):"").filter(Boolean);
        if(prev.length)out.push("   ("+(U.earlier||"earlier")+": "+prev.join(" / ")+")");}});});
  out.push("");out.push("== "+(U.unanswered||"")+" ==");
  out.push(miss.length?miss.map(q=>"· "+q).join("\n"):(U.none||""));
  out.push("");out.push(U.foot||"");
  return out.join("\n");
}
/* ---------- character creator ---------- */
const SWATCH={shirt:["#8B5CF6","#E0A430","#2AA47C","#C2543F","#3E8ED0","#B04A78"],
  skin:["#F1CDA9","#E5AC82","#C08356","#8C5A33"],
  hair:["#26202B","#7A4A22","#8E8E96","#C2543F"]};
function buildSwatches(){
  Object.entries(SWATCH).forEach(([part,colors])=>{
    const row=$("row"+part[0].toUpperCase()+part.slice(1));row.innerHTML="";
    colors.forEach(col=>{const b=document.createElement("button");
      b.className="sw";b.style.background=col;b.setAttribute("aria-label",part+" "+col);
      b.setAttribute("aria-pressed",look[part]===col?"true":"false");
      b.addEventListener("click",()=>{look[part]=col;
        [...row.children].forEach(x=>x.setAttribute("aria-pressed","false"));
        b.setAttribute("aria-pressed","true");pvDraw();});
      row.appendChild(b);});
  });
}
function buildOpts(rowId,list,key){
  const row=$(rowId);row.innerHTML="";
  list.forEach(([val,label])=>{const b=document.createElement("button");
    b.className="opt";b.textContent=label;
    b.setAttribute("aria-pressed",look[key]===val?"true":"false");
    b.addEventListener("click",()=>{look[key]=val;
      [...row.children].forEach(x=>x.setAttribute("aria-pressed","false"));
      b.setAttribute("aria-pressed","true");pvDraw();});
    row.appendChild(b);});
}
function pvDraw(){const g=$("pv").getContext("2d");g.setTransform(1.6,0,0,1.6,5,22);
  g.clearRect(-6,-16,70,80);drawPerson(g,0,0,look,{dir:"down",hero:true});
  if(BODYON){bodyPvDraw();crDrawerSay();}}   /* a world that takes the body shows his body beside his card (THE BODY BUILDER), and each drawer says what it holds */
/* ---- THE BODY BUILDER (mq-v262): the creator's own controls for the body's choices, where the world takes the body ----
   The creator (and the chair, which is the same screen) gains, under the hair's style, one control for each row of the table
   of the body's choices (grep "THE BODY'S CHOICES"): a slider for a measure, held to its range and moved by its step, and a
   row of buttons for an option, one per word it allows. Nothing else lists the choices, so a row added to the table is a
   control here with no other edit. Every control is labelled in words, in the player's language, from T().body: the
   engine's own words (UIDEF) where the world names none, and the key itself, its words spaced, where nobody names it yet.
   Each is at least 44 pixels to touch and is reached and changed by keyboard (a slider by its arrows, a button by Enter
   or Space), with a ring round the one in focus. A change cleans the look's choices again (bodyChoicesOf) and draws the
   preview at once.
   THE PREVIEW is his body, turning: drawn by the 3D camera's renderer into a canvas of its own in the preview's box
   (t3BodyPreview, engine/engine3d.js), beside his card, which stays: up close he is his body, and farther off, and to
   everyone else, he is still his card, so a player sees both as he builds. It turns by itself, slowly, unless the player has
   asked for reduced motion, and two buttons turn him by hand either way; where he turns by himself a third, between them, stops
   him and starts him again (BODYPV.hold, cleared each time the menu opens). Where the 3D cannot draw, the 2D preview stays.
   A world that does not take the body builds none of this: its creator, its preview and its looks are as they were. A world
   that takes it but has no 3D camera (no 3D library on its page) never shows the body, so it is offered no builder either;
   its saves still keep the choices, cleaned, so a look carried to a world with the camera keeps them. */
const BODYPV={ang:0,spin:0,t:0,hold:false};   /* hold: the person stopped him turning (the pause button); cleared each time the creator opens */
const bodyWords=()=>{const t=T(),w=t&&t.body;return (w&&typeof w==="object"&&w)||uiDef("body")||{};};
const bodyWord=k=>{const w=bodyWords()[k];return typeof w==="string"&&w?w:String(k).replace(/_/g," ");};   /* a word nobody names reads as its key */
let BODYCSS=null;
function bodyCss(){if(BODYCSS!==null)return;BODYCSS=false;
  /* the ring round the control in focus. An adopted sheet, never a <style> written into the page (the page's policy refuses
     one); a browser that cannot adopt one keeps its own focus ring */
  try{const s=new CSSStyleSheet();s.replaceSync(".bodyb .opt:focus-visible,.bodyb input[type=range]:focus-visible,.pvturn .opt:focus-visible,.crdrawer>summary:focus-visible,.crtab:focus-visible{outline:3px solid var(--accent,#7C3AED);outline-offset:2px;}");
    document.adoptedStyleSheets=[...document.adoptedStyleSheets,s];BODYCSS=true;}catch(e){}}
function bodyPvCanvas(){let c=$("pvBody");if(c)return c;const box=$("pvbox");if(!box)return null;
  const r=Math.min(3,Math.max(1,window.devicePixelRatio||1));
  c=document.createElement("canvas");c.id="pvBody";c.width=Math.round(120*r);c.height=Math.round(180*r);
  c.style.width="120px";c.style.height="180px";c.style.display="block";c.style.marginRight="8px";c.setAttribute("role","img");
  box.insertBefore(c,box.firstChild);box.style.display="flex";box.style.alignItems="flex-end";   /* his body and his card side by side */
  return c;}
function bodyPvDraw(){const c=bodyPvCanvas();if(!c||typeof t3BodyPreview!=="function")return false;
  const ok=t3BodyPreview(c,look,BODYPV.ang);c.hidden=!ok;const q=$("pvPause");if(q)q.hidden=!ok;   /* where the 3D cannot draw, there is nothing to pause */
  const tr=$("pvTurn");if(tr){tr.hidden=!ok;tr.style.display=ok?"flex":"none";}   /* its inline display would outrank hidden */   /* nor anything to turn (mq-v277; Lupe, run 2026-11-19-claude-b0d1: a phone under BODYSCREEN showed Turn left and Turn right, which turned nobody) */
  c.setAttribute("aria-label",bodyWord("preview"));return ok;}
const bodyStill=()=>{try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}};
/* THE PREVIEW FOLLOWS THE WINDOW (mq-v277; Lupe, the same run): the street reads BODYSCREEN every frame, but the creator draws only on
   a press, and its turning loop stops for good once the preview is hidden. So a window grown back over the line left the mirror
   dark, and a press brought him back standing still under "Pause turning". While the creator is open, a change of the window's
   size (a resize, full screen, turning a device) draws him again and, unless he is held or still motion is asked for, turns him */
addEventListener("resize",()=>{const cr=$("creator");if(!BODYON||!cr||cr.hidden)return;if(bodyPvDraw()&&!BODYPV.hold)bodySpin();});
function bodySpin(){if(BODYPV.spin||bodyStill()||BODYPV.hold)return;BODYPV.t=0;
  const step=now=>{if($("creator").hidden||!$("pvBody")||$("pvBody").hidden){BODYPV.spin=0;return;}
    if(BODYPV.hold||bodyStill()){BODYPV.spin=0;return;}   /* held, or reduced motion asked for while the menu is open: nothing is drawn and no frame is asked for until he is started again */
    if(BODYPV.t)BODYPV.ang+=Math.min(0.1,(now-BODYPV.t)/1000)*0.8;BODYPV.t=now;bodyPvDraw();BODYPV.spin=requestAnimationFrame(step);};
  BODYPV.spin=requestAnimationFrame(step);}
/* ---- THE CREATOR'S TABS AND DRAWERS (mq-v265): where the world takes the body, the creator's choices are sorted ----
   The menu had grown far past a screen. It is now a short row of tabs (the few broad parts of him: clothes, face, hair,
   body), which stays in view under his preview, and under the chosen tab one level of drawers, one for each group of
   choices. A drawer, closed, is one line that says what is chosen inside; opened (by touch, or by Enter or Space on its
   name: it is the browser's own <details>), it shows its choices, and opening one closes the others of its tab. Tabs
   for the few parallel parts and one level of drawers under them, never a drawer inside a drawer: that is the usual
   guidance for a long menu on a phone.
   CRTABS is the table: each tab's key and its groups; a group's key, the rows the page already has that it holds (label
   and row, by id), and what it says when closed where that is more than "changed". A row of BODYCHOICE goes in the group
   its `group` names. So a new choice is a row in a table, a new group or tab a line here, with no other work.
   For now, as today, only a world that takes the body gets them: every other world's creator is as it was */
const crLabelOf=(list,val)=>{const e=(list||[]).find(x=>x[0]===val);return e?String(e[1]):"";};
const CRTABS=Object.freeze([
  {key:"clothes",groups:[{key:"outfit",rows:[["lbOutfit","rowOutfit"],["lbShirt","rowShirt"],["lbPattern","rowPattern"]],say:l=>({text:crLabelOf(T().outfits,l.outfit),dot:l.shirt})},{key:"fit"}]},
  {key:"face",groups:[{key:"skin",rows:[["lbSkin","rowSkin"],["lbPaint","rowPaint"]],say:l=>({dot:l.skin})},{key:"head"},{key:"eyes"},{key:"nose"},{key:"ears"},{key:"beard"}]},
  {key:"hair",groups:[{key:"cut",rows:[["lbHairC","rowHair"],["lbHairS","rowStyle"]],say:l=>({text:crLabelOf(T().styles,l.style),dot:l.hair})},{key:"tune"}]},
  {key:"body",groups:[{key:"build"},{key:"neck"}]}
].map(t=>Object.freeze({key:t.key,groups:Object.freeze(t.groups.map(g=>Object.freeze({key:g.key,say:g.say||null,rows:Object.freeze((g.rows||[]).map(r=>Object.freeze(r.slice())))})))})));
const crGroups=()=>CRTABS.flatMap(t=>t.groups);
const crSlotId=k=>k==="build"?"bodyRows":"groupRows_"+k;
let crTab=null;
function crShowTab(k){crTab=CRTABS.some(t=>t.key===k)?k:CRTABS[0].key;
  CRTABS.forEach(t=>{const p=$("drawer_"+t.key),b=$("crtab_"+t.key),on=t.key===crTab;if(p)p.hidden=!on;if(b){b.setAttribute("aria-selected",on?"true":"false");b.tabIndex=on?0:-1;}});}
/* ---- ONE DRAWER OPEN AT A TIME, AND IT IS THE ONE OPENED LAST (2026-11-17) ----
   A tab's drawers shut their neighbours as one opens. That was done when the browser told the drawer it had been opened
   (its toggle event), and the browser says so later, in a task of its own: a second drawer opened before that task ran
   was already open when the first was told, and the first shut it, so the drawer pressed last was the one shut (seen on
   a busy page, the first drawer told 36 ms after its press and the next press 20 ms after it). So the neighbours are
   shut as the opening itself is seen, before anything else can happen: a watcher of the drawers' `open` in the tab's
   panel, answered at the end of the very task that opened one. Of the drawers opened in one go, the last to GAIN `open`
   is kept (setting it again on a drawer already open opens nothing, and is not counted). Nothing waits on the toggle
   event. The engine already needs the watcher's kind to boot (the map's box, the panel), so there is no older way kept. */
function crOneOpen(p){
  const drawer=d=>d&&d.parentNode===p&&d.classList&&d.classList.contains("crdrawer");
  new MutationObserver(recs=>{let last=null;recs.forEach(r=>{if(r.oldValue===null&&drawer(r.target)&&r.target.open)last=r.target;});
    if(last)[...p.children].forEach(x=>{if(x!==last&&drawer(x)&&x.open)x.open=false;});})
    .observe(p,{attributes:true,attributeFilter:["open"],attributeOldValue:true,subtree:true});}
/* make the tabs and drawers once and move the page's rows into them; answers each group's own slot for the table's rows, by key */
function crDrawers(){const cr=$("creator"),host=cr&&cr.querySelector(".crbody"),pv=cr&&cr.querySelector(".preview");if(!host)return null;const slots={};
  cr.classList.add("drawers");
  let bar=$("crTabs");if(!bar){bar=document.createElement("div");bar.id="crTabs";bar.className="crtabs";bar.setAttribute("role","tablist");(pv||host).appendChild(bar);
    bar.addEventListener("keydown",e=>{if(e.key!=="ArrowRight"&&e.key!=="ArrowLeft")return;const i=CRTABS.findIndex(t=>t.key===crTab),n=CRTABS[(i+(e.key==="ArrowRight"?1:CRTABS.length-1))%CRTABS.length];
      crShowTab(n.key);const b=$("crtab_"+n.key);if(b)b.focus();e.preventDefault();});}
  CRTABS.forEach(Tb=>{let b=$("crtab_"+Tb.key),p=$("drawer_"+Tb.key);
    if(!b){b=document.createElement("button");b.type="button";b.id="crtab_"+Tb.key;b.className="crtab";b.setAttribute("role","tab");b.setAttribute("aria-controls","drawer_"+Tb.key);b.addEventListener("click",()=>crShowTab(Tb.key));bar.appendChild(b);}
    b.textContent=bodyWord("drawer_"+Tb.key);
    if(!p){p=document.createElement("div");p.id="drawer_"+Tb.key;p.className="crpanel";p.setAttribute("role","tabpanel");p.setAttribute("aria-labelledby",b.id);host.appendChild(p);crOneOpen(p);}
    Tb.groups.forEach(G=>{let d=$("group_"+G.key);
      if(!d){d=document.createElement("details");d.id="group_"+G.key;d.className="crdrawer";
        const s=document.createElement("summary"),nm=document.createElement("span"),said=document.createElement("span");nm.className="crdn";said.className="crds";s.appendChild(nm);s.appendChild(said);d.appendChild(s);
        G.rows.forEach(([l,r])=>{const a=$(l),c=$(r);if(a)d.appendChild(a);if(c)d.appendChild(c);});
        const slot=document.createElement("div");slot.id=crSlotId(G.key);slot.className="bodyb";d.appendChild(slot);p.appendChild(d);}
      d.querySelector(".crdn").textContent=bodyWord("group_"+G.key);slots[G.key]=$(crSlotId(G.key));});});
  const lb=$("crLooksLb");if(lb)lb.hidden=true;   /* the tabs' and drawers' names stand where the one heading stood */
  crShowTab(crTab);return slots;}
/* what each closed drawer says: a word or two and, where a colour is the choice, a dot of it; where the table says nothing
   for a group, "changed" once any choice it offers is off its standard value */
/* a choice may need something of the body before it is offered (today: a jaw, which the round head has none of). One table, so a new need
   is one line here and the rows, the word "changed" and the way back all follow it. A choice not offered is kept as he left it. */
/* WHICH SHAPES OF HEAD ANSWER A CHOICE: a row's `needs` names a list here, and the row is offered while his head is one of that
   list's. To offer a choice on another shape of head, add the shape to its list (and make the body's maker answer it there) */
const HEADNEEDS=Object.freeze({jaw:Object.freeze(["oval","square"]),round:Object.freeze(["round"])});
const BODYNEED=Object.freeze(Object.fromEntries(Object.keys(HEADNEEDS).map(k=>[k,b=>HEADNEEDS[k].includes(b.face)])));
function bodyRowShown(r,b){const f=r.needs&&BODYNEED[r.needs];return !f||!!f(b);}
function crDrawerSay(){const b=bodyChoicesOf(look.body);crGroups().forEach(G=>{const d=$("group_"+G.key);if(!d)return;const said=d.querySelector(".crds");if(!said)return;
    let v={};try{v=G.say?G.say(look)||{}:{};}catch(e){}
    const ch=bodyRows("person").some(r=>(r.group||"build")===G.key&&bodyRowShown(r,b)&&b[r.key]!==r.def);
    said.textContent=[v.text||"",ch?bodyWord("drawer_changed"):""].filter(Boolean).join(" · ");
    const rb=$("reset_"+G.key);if(rb)rb.hidden=!ch;
    if(v.dot&&/^#[0-9a-fA-F]{6}$/.test(v.dot)){const o=document.createElement("span");o.className="crdot";o.style.background=v.dot;o.setAttribute("aria-hidden","true");said.appendChild(o);}});}
function buildBodyRows(){if(!BODYON||typeof THREE==="undefined")return;   /* a world with no 3D camera never shows the body, so offers no builder */
  bodyCss();look.body=bodyChoicesOf(look.body);
  const slots=crDrawers();if(!slots)return;
  Object.keys(slots).forEach(k=>{slots[k].textContent="";});
  const big=el=>{el.style.minHeight="44px";el.style.minWidth="44px";return el;};
  const set=(k,v)=>{look.body=bodyChoicesOf({...look.body,[k]:v});
    if(k==="face"){buildBodyRows();pvDraw();const b=document.querySelector('#creator [data-choice="face"][data-word="'+look.body.face+'"]');if(b)b.focus();}else pvDraw();};
  bodyRows("person").forEach(row=>{if(!bodyRowShown(row,look.body))return;   /* a choice the round head has no use for is not offered on it */
    const box=slots[row.group]||slots.build,id="body_"+row.key,lb=document.createElement("label");lb.id=id+"_lb";lb.textContent=bodyWord(row.key);box.appendChild(lb);
    if(row.kind==="measure"){lb.htmlFor=id;
      const wrap=document.createElement("div");wrap.className="row";
      const inp=document.createElement("input");inp.type="range";inp.id=id;inp.min=String(row.min);inp.max=String(row.max);inp.step=String(row.step||0.05);
      inp.value=String(look.body[row.key]);big(inp);inp.style.width="100%";inp.style.margin="0";inp.style.accentColor="var(--accent)";inp.dataset.choice=row.key;
      const say=()=>inp.setAttribute("aria-valuetext",Math.round(Number(inp.value)*100)+"%");say();
      inp.addEventListener("input",()=>{say();set(row.key,Number(inp.value));});
      wrap.appendChild(inp);box.appendChild(wrap);}
    else{const wrap=document.createElement("div");wrap.className="row";wrap.setAttribute("role","group");wrap.setAttribute("aria-labelledby",lb.id);
      row.list.forEach(w=>{const b=big(document.createElement("button"));b.type="button";b.className="opt";b.dataset.choice=row.key;b.dataset.word=w;
        if(row.swatch&&/^#[0-9a-fA-F]{6}$/.test(w)){b.className="sw";b.style.background=w;b.setAttribute("aria-label",bodyWord(row.key)+" "+w);}   /* a colour is offered as a dot of it */
        else b.textContent=bodyWord(row.key+"_"+w);
        b.setAttribute("aria-pressed",look.body[row.key]===w?"true":"false");
        b.addEventListener("click",()=>{set(row.key,w);[...wrap.children].forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));});
        wrap.appendChild(b);});
      box.appendChild(wrap);}});
  /* the buttons under the preview: turn left, the pause (only where he turns by himself), turn right */
  const pv=$("pvbox"),pvp=pv&&pv.parentNode;
  if(pvp){let tr=$("pvTurn");if(!tr){tr=document.createElement("div");tr.id="pvTurn";tr.className="pvturn";
      tr.style.display="flex";tr.style.gap="8px";tr.style.justifyContent="center";tr.style.flexBasis="100%";tr.style.marginTop="6px";
      pvp.style.flexWrap="wrap";pvp.appendChild(tr);}
    tr.textContent="";
    [["turnL",-1],["turnR",1]].forEach(([k,s])=>{const b=big(document.createElement("button"));b.type="button";b.className="opt";b.dataset.turn=String(s);
      b.textContent=(s<0?"↺ ":"")+bodyWord(k)+(s>0?" ↻":"");b.addEventListener("click",()=>{BODYPV.ang+=s*Math.PI/4;bodyPvDraw();});tr.appendChild(b);
      /* between the two: the pause, only where he turns by himself. Held, the frame loop stops; started again, he turns on from where he is */
      if(s<0&&!bodyStill()){const q=big(document.createElement("button"));q.type="button";q.className="opt";q.id="pvPause";
        const say=()=>{q.textContent=bodyWord(BODYPV.hold?"spin":"pause");};say();   /* its words say what a press will do, so it is not also marked pressed */
        q.addEventListener("click",()=>{BODYPV.hold=!BODYPV.hold;say();
          if(BODYPV.hold){if(BODYPV.spin)cancelAnimationFrame(BODYPV.spin);BODYPV.spin=0;}else bodySpin();});
        tr.appendChild(q);}});}
  /* a drawer with nothing to show in it (its rows hidden by this world, and none from the table) is not shown */
  /* each drawer that holds rows of the table ends with a way back to how its choices started, shown once one has changed */
  crGroups().forEach(G=>{const mine=bodyRows("person").filter(r=>(r.group||"build")===G.key);if(!mine.length||!slots[G.key].children.length)return;
    const b=big(document.createElement("button"));b.type="button";b.className="opt crreset";b.id="reset_"+G.key;b.textContent="↺ "+bodyWord("reset");
    b.addEventListener("click",()=>{const o={...look.body};mine.forEach(r=>{if(bodyRowShown(r,look.body))o[r.key]=r.def;});look.body=bodyChoicesOf(o);buildBodyRows();pvDraw();const s=$("group_"+G.key);if(s){const f=s.querySelector("summary");if(f)f.focus();}});
    slots[G.key].appendChild(b);});
  crGroups().forEach(G=>{const d=$("group_"+G.key);if(!d)return;
    d.hidden=!(slots[G.key].children.length||G.rows.some(([,r])=>{const e=$(r);return e&&!e.hidden;}));});
  crDrawerSay();bodySpin();}
$("pvtog").addEventListener("click",()=>{const bx=$("pvbox");bx.classList.toggle("dark");
  $("pvtog").textContent=bx.classList.contains("dark")?"☀️":"🌙";});
/* Every return to the street goes through here. A save that booted straight into an
   ending (Continue → the last visit → "Out to the street") never passed enterWorld, so the
   canvas kept its hidden-time height of 0px and the player stood in front of a blank
   viewport with only the control hint showing (owner, 2026-09-03). */
function showWorld(){$("world").hidden=false;sizeCanvas();}
function enterWorld(fresh){
  $("intro").hidden=true;$("creator").hidden=true;
  $("hud").hidden=false;$("xpbarwrap").hidden=(typeof HUDFACT==="function");showWorld();
  applyCtl();hud();setWorldTag();checkTalk();
  if(fresh){if(T().tut1)toast(T().tut1,3000);   /* a world with no welcome line shows no toast for it (no empty pill) */
    if(T().tut2)setTimeout(()=>toast(T().tut2,3800),3300);}
}
document.querySelectorAll(".classes button").forEach(b=>b.addEventListener("click",()=>{
  cls=b.querySelector("b").textContent;look.shirt=SHIRTS[b.dataset.c]||look.shirt;
  $("intro").hidden=true;$("creator").hidden=false;BODYPV.hold=false;
  buildSwatches();buildOpts("rowStyle",T().styles,"style");buildOpts("rowOutfit",T().outfits,"outfit");if(T().patterns)buildOpts("rowPattern",T().patterns,"pattern");buildPaintRow();buildBodyRows();pvDraw();
}));
/* ---- THE CUSTOMIZING PANEL A WORLD TAKES FROM THE ENGINE (mq-v269; item 17 of the plan, goals confirmed 2026-11-16) ----
   A world that names `creator` in its own `PANELTAKE` list (`const PANELTAKE=["creator"];`, in a pack file loaded before
   engine/boot.js, read by its bare name as BODYTAKE is) opens the creator, at a new game, in the barber's chair and in a
   closet, as the browser's own MODAL DIALOG, built here once for every world that takes it:
     · THE DIALOG. #creator is moved, as it stands, into a <dialog class="crdialog"> at boot. It opens with showModal() the
       moment #creator is shown and closes the moment it is hidden (a MutationObserver on its `hidden`), so every way in and
       out the engine already has (a class picked, openChair, Done, closeChair) opens and closes it with no change of its own.
       A modal dialog stands in the browser's top layer, over a page in full screen too, and makes the page behind it inert:
       no press, key or Tab reaches it, and its backdrop dims it.
     · THREE PARTS. The title and the note are moved into a bar pinned at the top of the panel, the preview and the tabs are
       pinned under that bar where the world takes the body (as before), and the main button rides the foot (as before); the
       panel itself is still what scrolls, so whatever scrolled it before scrolls it now.
     · SIZES. On a laptop it stands 8 px from the top with 8 px to spare at the bottom (the screen's small height, the one with
       a phone browser's bars showing), 560 px wide at most and 16 px from each side; on a phone it takes the screen's whole
       small height, its foot padded by the phone's safe area. Every control in it is at least 44 by 44.
     · KEYS. Escape does what Done does in the chair and the closet, and nothing at a new game (the dialog's cancel, stopped);
       if the browser closes it anyway (Chrome does on a second Escape with no press between), the same is done, and at a new
       game it opens again; a tap on the dimmed outside does the same as Escape there. In full screen the browser's first
       Escape leaves full screen, as everywhere. Opened, the keyboard's
       place goes to the title; closed, back to what opened it, where that still shows.
     · THE STYLES. An adopted sheet (a <style> written into the page is refused by its policy), using the world's own colours
       and lettering through the variables its page already sets.
   A world that says nothing, or a list that does not name `creator`, opens the creator exactly as before. test/engine.smoke.js,
   grep "THE CUSTOMIZING PANEL A WORLD TAKES FROM THE ENGINE". */
const PANELON=typeof PANELTAKE!=="undefined"&&Array.isArray(PANELTAKE)&&PANELTAKE.includes("creator");
/* what a world may say in PANELTAKE, checked at boot as OUTFITTAKE is: a list written wrong takes nothing, and says so once */
function panelAudit(){if(typeof PANELTAKE==="undefined")return [];
  const say=v=>typeof v==="string"?JSON.stringify(v.slice(0,24)):v===null?"null":Array.isArray(v)?"a list":typeof v==="object"?"an object":typeof v==="function"?"a function":String(v);
  if(!Array.isArray(PANELTAKE))return ["PANELTAKE is "+say(PANELTAKE)+", not a list of panels such as [\"creator\"], so this world takes no panel from the engine"];
  const bad=PANELTAKE.filter(p=>p!=="creator");
  return bad.length?["PANELTAKE names "+bad.slice(0,3).map(say).join(", ")+(bad.length>3?" and more":"")+": not a panel this engine builds (creator), so nothing is taken for "+(bad.length>1?"them":"it")]:[];}
/* the dialog is `crdialog`, not `crpanel`, which already names each tab's panel inside the creator (beto, run 2026-11-16-claude-e4e4) */
const PANELCSS="dialog.crdialog{margin:8px auto auto;padding:0;border:0;background:transparent;width:calc(100vw - 32px);max-width:560px;max-height:calc(100svh - 16px);overflow:visible;color:inherit;}"+
  "dialog.crdialog::backdrop{background:rgba(16,12,20,.55);}"+
  "html:has(dialog.crdialog[open]){overflow:hidden;}"+
  /* the panel's own top padding moves into the title bar, so nothing slides through a bare strip above the pinned bar */
  /* three parts that do not move: the panel always as tall as it may be, a column whose foot (Done, in a strip of the panel's
     own colour) is pushed to its bottom, so opening a drawer never moves Done and nothing can be pressed under it (rosa, run
     2026-11-16-claude-e4e4); the browser scrolls the keyboard's place clear of the pinned top and foot (scroll padding, kept in
     step with their heights) */
  "dialog.crdialog{height:calc(100svh - 16px);}"+
  "dialog.crdialog>.creator{position:static;inset:auto;margin:0;width:auto;max-width:none;height:100%;max-height:calc(100svh - 16px);overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding-top:0;padding-bottom:0;display:flex;flex-direction:column;scroll-padding-top:var(--crtop-h,0px);scroll-padding-bottom:var(--crfoot-h,0px);}"+
  "dialog.crdialog>.creator>*{flex-shrink:0;}"+
  "dialog.crdialog .crfoot{position:sticky;bottom:0;z-index:4;margin-top:auto;background:var(--surface);padding:10px 0 20px;transition:box-shadow .15s;}"+
  "dialog.crdialog .crfoot.more{box-shadow:0 -10px 12px -8px rgba(20,16,30,.32);}"+
  "dialog.crdialog .crfoot #begin{position:static;box-shadow:none;width:100%;margin:0;}"+
  "dialog.crdialog>.creator .crhead{display:contents;}"+
  "dialog.crdialog .crbar{position:sticky;top:0;z-index:4;background:var(--surface);padding:20px 0 6px;}"+
  "dialog.crdialog .crbar #crTitle:focus{outline:none;}dialog.crdialog .crbar #crTitle:focus-visible{outline:3px solid var(--accent,#7C3AED);outline-offset:2px;}"+
  "dialog.crdialog>.creator.drawers .preview{top:var(--crbar-h,0px);}"+
  "dialog.crdialog>.creator button,dialog.crdialog>.creator summary,dialog.crdialog>.creator input[type=text]{min-height:44px;}"+
  "dialog.crdialog>.creator .opt{min-height:44px;min-width:44px;}"+
  "dialog.crdialog>.creator .sw{width:44px;height:44px;}"+
  "dialog.crdialog>.creator .pvbox{padding-right:56px;}dialog.crdialog>.creator .pvtog{width:44px;height:44px;top:4px;right:4px;font-size:1rem;}"+
  "@media (max-width:599px){dialog.crdialog{margin:0;width:100vw;max-width:100vw;height:100svh;max-height:100svh;}"+
  "dialog.crdialog>.creator{height:100svh;max-height:100svh;border-radius:0;}"+
  "dialog.crdialog .crfoot{padding-bottom:calc(16px + env(safe-area-inset-bottom,0px));}}";
let crDlg=null,crOpener=null,crSheet=null;
function panelInit(){if(!PANELON||crDlg)return;const cr=$("creator");if(!cr||!cr.parentNode)return;
  /* a browser with no modal dialog, or one that cannot adopt the panel's styles (Safari 15.4 to 16.3 has the dialog and not
     the sheet), keeps the creator exactly as before: a dialog without its styles would scroll twice and could hide Done */
  if(typeof HTMLDialogElement==="undefined"||typeof HTMLDialogElement.prototype.showModal!=="function"||!("adoptedStyleSheets" in document))return;
  /* the sheet is made now and adopted the first time the panel opens: a page whose panel is never opened carries nothing more
     than it did, and a check that reads the page as it boots (a pack's paper) sees no sheet of the panel's */
  let sheet=null;try{sheet=new CSSStyleSheet();sheet.replaceSync(PANELCSS);}catch(e){return;}crSheet=sheet;   /* named, so a check of a pack's paper can tell it from a paper */
  const adopt=()=>{if(sheet&&!document.adoptedStyleSheets.includes(sheet))try{document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];}catch(e){}};
  const d=document.createElement("dialog");d.className="crdialog";d.id="crDialog";d.setAttribute("aria-labelledby","crTitle");
  cr.parentNode.insertBefore(d,cr);d.appendChild(cr);crDlg=d;
  const bar=document.createElement("div"),t=$("crTitle"),n=$("crNote");bar.className="crbar";
  if(t){t.tabIndex=-1;bar.appendChild(t);}if(n)bar.appendChild(n);cr.insertBefore(bar,cr.firstChild);
  /* the foot: Done in a strip of its own at the panel's bottom */
  const go=$("begin"),foot=document.createElement("div");foot.className="crfoot";if(go){go.parentNode.insertBefore(foot,go);foot.appendChild(go);}else cr.appendChild(foot);
  /* the heights of what is pinned, for the preview's place under the bar and the browser's scroll padding; and the foot's
     shadow, shown only while the middle can scroll on down, so a list that goes on under Done says so */
  const pinned=()=>{const pv=cr.classList.contains("drawers")?cr.querySelector(".preview"):null;
    cr.style.setProperty("--crbar-h",bar.offsetHeight+"px");cr.style.setProperty("--crtop-h",(bar.offsetHeight+(pv?pv.offsetHeight:0))+"px");
    cr.style.setProperty("--crfoot-h",foot.offsetHeight+"px");foot.classList.toggle("more",cr.scrollTop+cr.clientHeight<cr.scrollHeight-1);};
  if(typeof ResizeObserver!=="undefined"){const ro=new ResizeObserver(pinned);ro.observe(bar);ro.observe(foot);ro.observe(cr);const pv=cr.querySelector(".preview");if(pv)ro.observe(pv);
    const body=cr.querySelector(".crbody");if(body)ro.observe(body);}
  cr.addEventListener("scroll",pinned,{passive:true});cr.addEventListener("toggle",pinned,true);
  /* where he was, kept while it is open: the browser shutting it itself at a new game (a second Escape) gives it back as it was */
  let lastTop=0,lastFocus=null;cr.addEventListener("scroll",()=>{if(d.open)lastTop=cr.scrollTop;},{passive:true});
  d.addEventListener("focusin",e=>{lastFocus=e.target;});
  /* opened: the panel starts at its own top (#126), set here because a reset in the same task as `hidden=false` (openChair's)
     acts on a dialog not yet open, a box with no layout; and the keyboard's place goes to the title */
  const opened=()=>{cr.scrollTop=0;lastTop=0;if(t)t.focus({preventScroll:true});requestAnimationFrame(pinned);};
  d.addEventListener("cancel",e=>{e.preventDefault();if(chairOpen&&!cr.hidden)$("begin").click();});
  /* a tap on the dimmed outside does what Done does in the chair and the closet, and nothing at a new game (the owner's
     confirmed answer of 2026-11-16, as every other panel's dark outside does): only a press that starts and ends on the
     backdrop itself, which the browser hands to the dialog, never one that began inside the panel and was let go outside */
  let downOut=false;
  const outOf=e=>{if(e.target!==d)return false;const r=cr.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
  d.addEventListener("pointerdown",e=>{downOut=outOf(e);});
  d.addEventListener("click",e=>{const was=downOut;downOut=false;if(was&&outOf(e)&&chairOpen&&!cr.hidden)$("begin").click();});
  /* closed by the browser itself: a `close` queued by our own close() and dispatched after the panel was opened again finds it
     open, and does nothing; otherwise Done in the chair, or the panel again at a new game */
  d.addEventListener("close",()=>{if(cr.hidden||d.open)return;
    if(chairOpen){$("begin").click();return;}
    const top=lastTop,f=lastFocus;   /* at a new game: again, where he was */
    requestAnimationFrame(()=>{try{if(!cr.hidden&&!d.open){d.showModal();cr.scrollTop=top;lastTop=top;(f&&f.isConnected&&d.contains(f)?f:t).focus({preventScroll:true});requestAnimationFrame(pinned);}}catch(e){}});});
  const sync=()=>{if(!cr.hidden&&!d.open){crOpener=document.activeElement;adopt();try{d.showModal();}catch(e){}opened();}
    else if(cr.hidden&&d.open){d.close();const o=crOpener;crOpener=null;if(o&&o.isConnected&&o.offsetParent!==null)try{o.focus({preventScroll:true});}catch(e){}}};
  new MutationObserver(sync).observe(cr,{attributes:true,attributeFilter:["hidden"]});sync();}
/* ---------- the chair (the owner asked to change outfit
   and haircut after the start, at a small barber) — the creator reopens over the world with the name locked;
   what you pick is saved on the way out. In season the calavera looks sit in the same panel. ---------- */
let chairOpen=false;
function buildPaintRow(){const row=$("rowPaint"),lb=$("lbPaint");if(!row)return;const F=faceLooks(),on=!!F;row.innerHTML="";row.hidden=!on;if(lb){lb.hidden=!on;lb.textContent=T().lbPaint||"Calavera";}
  if(!on)return;const cur=((alePick.hero%F.length)+F.length)%F.length;
  F.forEach((lk,i)=>{const b=document.createElement("button");b.className="opt";b.textContent=lk.name?(lk.name[lang]||lk.name.en):lk.id;b.setAttribute("aria-pressed",cur===i?"true":"false");
    b.addEventListener("click",()=>{alePick.hero=i;alePersist();[...row.children].forEach(x=>x.setAttribute("aria-pressed","false"));b.setAttribute("aria-pressed","true");pvDraw();if(typeof aleRowBuild==="function")aleRowBuild();});row.appendChild(b);});}
/* `how`, from the closet (grep "THE CLOSET"): its own title, its own way out and what is said after, and no person's line.
   Left out, the chair is exactly the barber's. */
let chairHow=null,chairFs=false;
/* in full screen the chair stays in full screen (the owner's goal of 2026-11-15): the world is hidden behind it, so the page
   is let scroll while it is open, as in a window, and held still again on the way out if the view still fills the screen */
function openChair(who,how){const t=T();chairOpen=true;chairHow=how||null;BODYPV.hold=false;
  chairFs=$("vp").classList.contains("fs");if(chairFs)document.body.classList.remove("noscroll");
  $("crTitle").textContent=(how&&how.title)||t.chairTitle||t.crTitle;$("lbName").hidden=true;$("heroname").hidden=true;
  const note=$("crNote");if(note){const L=how?[]:(t.chat||{})[who]||[];let ln=L.length?L[Math.floor(DICE.roll("people")*L.length)]:"";if(typeof ln==="function")ln=ln();ln=(ln&&ln.t!==undefined)?ln.t:ln;note.textContent=ln?sayAs(who,ln):"";note.hidden=!ln;}
  buildSwatches();buildOpts("rowStyle",t.styles,"style");buildOpts("rowOutfit",t.outfits,"outfit");if(t.patterns)buildOpts("rowPattern",t.patterns,"pattern");buildPaintRow();buildBodyRows();pvDraw();
  $("begin").textContent=(how&&how.done)||t.chairDone||t.begin;$("world").hidden=true;$("creator").hidden=false;held=null;
  /* #126: the chair opens over the world, and the page was left scrolled wherever the world had it — so the panel
     could open entirely below the fold with its way out unreachable. Put it in view and start it at its own top. */
  const cp=$("creator");cp.scrollTop=0;
  try{window.scrollTo({top:0,behavior:"auto"});}catch(e){window.scrollTo(0,0);}
  try{cp.scrollIntoView({block:"start"});}catch(e){}}
function closeChair(){const t=T();chairOpen=false;$("creator").hidden=true;$("lbName").hidden=false;$("heroname").hidden=false;$("begin").textContent=t.begin;
  const note=$("crNote");if(note)note.hidden=true;
  const how=chairHow;chairHow=null;
  if(chairFs&&$("vp").classList.contains("fs")){document.body.classList.add("noscroll");setTimeout(sizeCanvas,60);}chairFs=false;
  save();showWorld();applyCtl();hud();checkTalk();
  if(how){if(how.after)toast(how.after,2800);}
  else if(t.chairAfter)toast(sayAs(GRW().barberNpc,t.chairAfter),2800);}
$("begin").addEventListener("click",()=>{
  if(chairOpen){closeChair();return;}
  heroName=($("heroname").value.trim()||"Rookie").slice(0,14);
  xp=0;hearts=startHearts();done=new Set();qa={};marks={};world=PL.home;px=fx=PL.spawn[0];py=fy=PL.spawn[1];dir="down";
  save();enterWorld(true);
  const eg=eggFor(heroName); /* a legendary name gets a nod once the tutorial clears */
  if(eg)setTimeout(()=>toast(eggLines(eg,heroName)[0],3600),7400);
});
/* ---------- start/end ---------- */
/* One curtain for every ending. `burnout` = the optional hearts layer ran out, which
   ends the district's ARC where it stands — it never closes the district's quests;
   they stay answerable forever and nothing is erased. The grade picks which ending
   plays. The last district does not roll credits: the city has none, it grows. */
function finish(burnout){
  $("card").hidden=true;$("world").hidden=true;
  const L=CHS(),i=Math.min(chSeen,L.length-1),last=i>=L.length-1;
  const t=T(),g=gradeOf(L[i]);   /* the grade picks the ending — hearts never did the work */
  /* THE LAST VISIT IS NOT A TROPHY (T3, la junta 2026-09-17). This printed `🏆 AI LEGEND` — the
     global rank — over the closing scene of a bakery, and it contradicted the game's own purpose in
     the one place a player looks hardest. The rank is the wrong thing twice over: it is not about
     the district you just finished, and it is reached at TWELVE clean answers of eighty-eight
     scoring decisions (LEVELS tops out at 120 XP against MAXXP 880), so it is already maximal for
     most of the game and says nothing at all by the third ending.
     What belongs there is what you just practised — "Bakery · Operations Analyst" — which is also
     the line a person would put on a CV, and is already what the decision report prints.
     A pack that declares no trade for the district falls back to the grade it just earned, which
     is at least ABOUT this district; nothing new is demanded of a future game. */
  $("endTitle").textContent=burnout?t.goTitle:(chTrade(i)||(t.grades&&t.grades[g-1])||"");
  $("endScore").textContent=burnout?t.goScore(xp,done.size,AQ().length)
                           :livesOn()?t.endScore(xp,MAXXP,Math.max(0,hearts))
                           :t.endGrade(xp,MAXXP,t.grades[g-1]);
  /* a district names its own ending strings (CHAPTERS[i].epi = the prefix of three keys,
     .go = the burnout key); with nothing declared the old two-set rule stands. The engine
     held exactly two sets, so a third district printed the wrong last visit. */
  const K=epiKeys(i,last),E=[t[K.pre+"1"],t[K.pre+"2"],t[K.pre+"3"]];
  $("epi").textContent = burnout?t[K.go] : g>=3?E[0] : g===2?E[1] : E[2];
  $("endGo").textContent=last?t.endStay:t.endGo;$("endGo").hidden=false;
  $("end").hidden=false;
}
/* Acknowledging an ending opens the next district and refills the optional stakes
   layer. It closes nothing: every quest you walked past is still on offer, and the
   district you just finished stays open behind you. After the last one you keep the
   city and wander it. */
function epiKeys(i,last){const c=CHS()[i]||{};
  return {pre:c.epi||(last?"mepi":"epi"),go:c.go||(c.epi?c.epi+"Go":(last?"mgoEpi":"goEpi")),
          open:c.open||(last?"endStayToast":"weekTwoToast")};}
$("endGo").addEventListener("click",()=>{
  const last=chSeen>=CHS().length-1;const K=epiKeys(Math.min(chSeen,CHS().length-1),last);
  chAdvance();hearts=startHearts();
  /* the handover doorstep: the storefront that just opened says where you stand. It was
     the mercado's front step, hardcoded here in the shared engine; with nothing declared
     you simply stay where you were. */
  const rd=ribbons().find(r=>r.district===chSeen&&r.doorstep),fromW=world;
  if(!last&&rd){const d=rd.doorstep;if(d.world&&WORLDS[d.world])world=d.world;px=fx=d.x|0;py=fy=d.y|0;dir=d.dir||"down";}
  if(isSolid(px,py)){world=PL.home;px=fx=PL.spawn[0];py=fy=PL.spawn[1];}
  gearBarsHome(fromW);   /* set down in another world by the handover: its fallen bars are up, as at any arrival (mq-v292) */
  wasFs=false;
  growthPend=false;seenOpen.add(K.open);
  save();$("end").hidden=true;showWorld();applyCtl();setWorldTag();hud();checkTalk();
  toast(T()[K.open]||(last?T().endStayToast:T().weekTwoToast),4000);
  ribbonSay();   /* and what landed while that the last visit played */
});
/* Wiping a city is never one tap. The story never sends you here — this is a tool. */
$("replay").addEventListener("click",()=>{
  if(!replayTimer){
    $("replay").textContent=T().replayArm;
    replayTimer=setTimeout(()=>{replayTimer=null;$("replay").textContent=T().replay;},4000);
    return;}
  clearTimeout(replayTimer);replayTimer=null;$("replay").textContent=T().replay;
  xp=0;hearts=startHearts();done=new Set();qa={};marks={};chSeen=0;world=PL.home;px=fx=PL.spawn[0];py=fy=PL.spawn[1];dir="down";
  applyGrowth();save();
  seenOpen=new Set();handedDocs=new Set();
  $("settings").hidden=true;$("end").hidden=true;$("card").hidden=true;showWorld();
  setWorldTag();hud();checkTalk();
  toast(T().replayToast(heroName),2500);});
/* ---------- the curtain ----------
   A map change the player is standing next to happens behind a short dark curtain: the
   build was applied the instant the pick landed, so the site had already changed when
   the card closed — the owner saw a building pop in rather than change smoothly. */
let growthPend=false;
function curtain(apply,after){const v=$("veil");
  if(!v){apply();if(after)after();return;}
  held=null;v.classList.add("on");
  setTimeout(()=>{try{apply();}finally{v.classList.remove("on");}if(after)setTimeout(after,450);},460);}
/* ---------- the settings drawers ----------
   A settings panel you have to scroll is a settings panel you stop reading. Four groups,
   each opening and closing like a drawer, and the phone remembers which ones YOU keep open
   (the owner asked for each setting to open and close like a drawer,
   as good games do). Controls opens by default because it is the one a new player needs;
   the action buttons underneath are not settings and never hide. */
const DRAWERS=["drwCtl","drwLook","drwSelf","drwSound","drwGame"];  /* drwSelf: appearance, its own subject (#127) */
function drawersInit(){
  let open={};try{open=JSON.parse(localStorage.getItem(SK("drawers"))||"null")||{drwCtl:true};}catch(e){open={drwCtl:true};}
  DRAWERS.forEach(id=>{const d=$(id);if(!d)return;
    d.open=!!open[id];
    d.addEventListener("toggle",()=>{
      const st={};DRAWERS.forEach(k=>{const e2=$(k);if(e2)st[k]=e2.open;});
      mqStore(SK("drawers"),JSON.stringify(st));});});
}
drawersInit();
/* ---------- controls scheme ---------- */
let ctl="swipe";try{ctl=localStorage.getItem(SK("ctl"))||"swipe";}catch(e){}
if(!["swipe","joy","pad"].includes(ctl))ctl="swipe";
function applyCtl(){
  $("joy").hidden=(ctl!=="joy");$("dpad").hidden=(ctl!=="pad");
  $("optSwipe").setAttribute("aria-pressed",ctl==="swipe"?"true":"false");
  $("optJoy").setAttribute("aria-pressed",ctl==="joy"?"true":"false");
  $("optPad").setAttribute("aria-pressed",ctl==="pad"?"true":"false");
  $("ctlHint").textContent=ctl==="swipe"?T().hintSwipe:(ctl==="joy"?T().hintJoy:T().hintPad);
  mqStore(SK("ctl"),ctl);
}
$("gear").addEventListener("click",()=>{
  /* the wardrobe is extra — any ATTEMPT at the quest content nominates opens it */
  {const wq=GRW().wardrobeQuest;
   $("openWd").hidden=!(wq!==undefined&&(done.has(wq)||qa[wq]!==undefined));}
  /* #283: Alebrijes lists whoever is in the game NOW: a pup adopted since the list was last built, and the face paint of
     a season that turned over at midnight while the game was open (both measured stale before this line) */
  aleRowBuild();
  $("settings").hidden=false;held=null;});
$("openWd").addEventListener("click",()=>{$("settings").hidden=true;openWardrobe();});
$("closeSet").addEventListener("click",()=>{$("settings").hidden=true;});
$("optSwipe").addEventListener("click",()=>{ctl="swipe";applyCtl();});
$("optJoy").addEventListener("click",()=>{ctl="joy";applyCtl();});
$("optPad").addEventListener("click",()=>{ctl="pad";applyCtl();});
(function(){
  const joy=$("joy"),knob=$("knob");let active=null;
  function setFrom(e){
    const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    let dx=e.clientX-cx,dy=e.clientY-cy;
    const max=r.width/2-14,len=Math.hypot(dx,dy);
    if(len>max){dx=dx/len*max;dy=dy/len*max;}
    knob.style.transform=`translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    if(Math.hypot(dx,dy)<16){held=null;return;}
    held=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
  }
  function end(){active=null;held=null;knob.style.transform="translate(-50%,-50%)";}
  joy.addEventListener("pointerdown",e=>{e.preventDefault();active=e.pointerId;joy.setPointerCapture(e.pointerId);setFrom(e);});
  joy.addEventListener("pointermove",e=>{if(e.pointerId===active)setFrom(e);});
  joy.addEventListener("pointerup",end);joy.addEventListener("pointercancel",end);
})();
/* ---------- comfort themes (a playtester's feedback): curated palettes, each with light+dark
   variants, applied over the CSS variables. Adding a theme = data only — and CI runs
   a WCAG contrast audit over every variant, so a palette that hurts eyes can't ship. */
const THEMES={
 meridian:null, /* the built-in palette from the stylesheet */
 forest:{
  light:{bg:"#EDF2E6",surface:"#FFFFFF",ink:"#1E2A1E",muted:"#54644E",line:"#CBD6C0",
         accent:"#2E7D4F","accent-ink":"#FFFFFF",chip:"#E2EAD8",bubble:"#E7F0DD","bubble-line":"#C4D6B0"},
  dark:{bg:"#121A12",surface:"#1B241B",ink:"#E6EEE2",muted:"#A3B49C",line:"#2E3C2E",
        accent:"#7FD8A0","accent-ink":"#0F2114",chip:"#243024",bubble:"#223022","bubble-line":"#3C503C"}},
 fairy:{
  light:{bg:"#F4EFFA",surface:"#FFFFFF",ink:"#2A2140",muted:"#665A82",line:"#DDD2EE",
         accent:"#8140CE","accent-ink":"#FFFFFF",chip:"#ECE3F7",bubble:"#F0E6FB","bubble-line":"#D8C4F0"},
  dark:{bg:"#171226",surface:"#221A35",ink:"#EFE8FA",muted:"#AC9FCA",line:"#3A2E58",
        accent:"#C9A2FF","accent-ink":"#241040",chip:"#2C2344",bubble:"#2A2145","bubble-line":"#4C3B70"}},
 sunset:{
  light:{bg:"#F7EFE3",surface:"#FFFDF8",ink:"#33261C",muted:"#776450",line:"#E2D4C0",
         accent:"#B34A14","accent-ink":"#FFFFFF",chip:"#EFE3D0",bubble:"#F3E7D3","bubble-line":"#DFC9A8"},
  dark:{bg:"#1D140E",surface:"#291D14",ink:"#F2E7DA",muted:"#BEA88F",line:"#443221",
        accent:"#F0A868","accent-ink":"#2A1505",chip:"#362718",bubble:"#342517","bubble-line":"#55402B"}}};
const THEME_KEYS=["bg","surface","ink","muted","line","accent","accent-ink","chip","bubble","bubble-line"];
/* custom theme: clone a preset in the admin theme editor, tweak freely, and the
   🪄 auto-fix button repairs contrast after lazy changes. Stored per device. */
function sanitizeTheme(t2){
  if(!t2||typeof t2!=="object")return null;
  const out={};
  ["light","dark"].forEach(m2=>{const src=t2[m2];if(!src||typeof src!=="object")return;
    const o={};THEME_KEYS.forEach(k2=>{const v=src[k2];
      if(typeof v==="string"&&/^#[0-9A-Fa-f]{6}$/.test(v))o[k2]=v;});
    if(Object.keys(o).length===THEME_KEYS.length)out[m2]=o;});
  return out.light&&out.dark?out:null;
}
/* palette wardrobe: several named custom palettes, reorderable, one active.
   mqpals=[{n,light,dark}...] + mqpal=active index; legacy mqcustom migrates in. */
let PALS=[],palIdx=0;
try{
  const raw=JSON.parse(localStorage.getItem(SK("pals"))||"null");
  if(Array.isArray(raw))raw.slice(0,8).forEach(e2=>{const t2=sanitizeTheme(e2);
    if(t2)PALS.push({n:String(e2.n||"Custom").slice(0,18),light:t2.light,dark:t2.dark});});
}catch(e){}
if(!PALS.length){try{const old=sanitizeTheme(JSON.parse(localStorage.getItem(SK("custom"))||"null"));
  if(old)PALS.push({n:"Custom 1",light:old.light,dark:old.dark});}catch(e){}}
try{palIdx=Math.min(PALS.length-1,Math.max(0,parseInt(localStorage.getItem(SK("pal"))||"0")||0));}catch(e){}
let customTheme=PALS[palIdx]||null;
let themeName="meridian";try{themeName=localStorage.getItem(SK("theme"))||"meridian";}catch(e){}
if(!THEMES.hasOwnProperty(themeName)&&themeName!=="custom")themeName="meridian";
const darkMq=window.matchMedia("(prefers-color-scheme: dark)");
/* canvas theming: the world follows the theme. Big-surface colors (floors, walls,
   water, fences, furniture bulk) mix toward the theme accent via tc(); landmark props
   (doors, the taco cones, storefronts) keep their identity. NPC shirts take a stronger
   whimsy mix; skin, hair, animals and the player's own chosen look never change. */
let tintCol=null,tintDark=false;const tintCache=new Map(),npcLookCache={};
function setCanvasTint(){
  tintCache.clear();Object.keys(npcLookCache).forEach(k2=>delete npcLookCache[k2]);
  const t2=themeName==="custom"?customTheme:THEMES[themeName];
  tintDark=darkMq.matches;
  tintCol=t2?(tintDark?t2.dark:t2.light).accent:null;
}
const tc=h=>{if(!tintCol)return h;let v=tintCache.get(h);
  if(!v){v=mixHex(h,tintCol,tintDark?0.22:0.16);tintCache.set(h,v);}return v;};
/* a person's look: by who they are (npc id) first, by their map letter second. NPCLOOK was
   one flat table keyed by letter, shared by every world — a fourth cast would have worn the
   first cast's colours. */
const lookOf=n=>(n&&n.npc&&NPCLOOK[n.npc])||NPCLOOK[n&&n.key!==undefined?n.key:n];
const npcWhimsy=n=>{const base=lookOf(n),k2=(n&&n.npc&&NPCLOOK[n.npc])?n.npc:(n&&n.key!==undefined?n.key:n);
  if(!tintCol)return base;let v=npcLookCache[k2];
  if(!v){v={...base,shirt:mixHex(base.shirt,tintCol,0.15)};npcLookCache[k2]=v;}return v;};
/* 0.4 mixed nearly half the theme colour into every shirt in town, which erased the one
   difference twenty neighbours had. 0.15 keeps the theme's mood and gives the shirts back. */
function applyTheme(){
  if(themeName==="custom"&&!customTheme)themeName="meridian";
  const t2=themeName==="custom"?customTheme:THEMES[themeName],root=document.documentElement;
  THEME_KEYS.forEach(k2=>root.style.removeProperty("--"+k2));
  if(t2){const set2=darkMq.matches?t2.dark:t2.light;
    Object.entries(set2).forEach(([k2,v])=>root.style.setProperty("--"+k2,v));}
  document.querySelectorAll("#themeRow button,#themeRow2 button[data-th]")
    .forEach(b=>b.setAttribute("aria-pressed",b.dataset.th===themeName?"true":"false"));
  $("thCustom").hidden=!customTheme;
  if(customTheme)$("thCustom").textContent="\u2728 "+customTheme.n;
  setCanvasTint();
  if(MUSIC.timer)musRetime(); /* tempo follows the theme */
  mqStore(SK("theme"),themeName);
}
try{darkMq.addEventListener("change",applyTheme);}catch(e){}
/* ---------- SEASONS: a second palette layer, for WORLD ART, kept apart from THEMES ----------
   THEMES tints a tile and SEASONS recolours one, and they are different layers doing different
   jobs. This comment used to say "THEMES is UI chrome and never reaches a tile", which was false
   the day it was written: tc() has always mixed the theme accent into every hex the world draws,
   and the mesh baker in engine3d.js runs every part colour through the same tc(). The owner
   settled it on 2026-09-22 by changing the RULE rather than the code, and the rule is this:
   a theme may TINT; it may never REDESIGN. art(key, fallback) is how world art asks
   whether a season has recoloured it. The pack declares SEASONS (names, dates, colours);
   the engine never learns a name (the portability guard enforces it). seasonPick is the
   player's Settings choice: "auto" (by the calendar), "off" (year-round), or a season id.
   A pack with no SEASONS behaves exactly as before — art() always returns the fallback. */
let seasonPick="auto";try{seasonPick=localStorage.getItem(SK("season"))||"auto";}catch(e){}
const seasonMemo={day:"",id:null}; /* the calendar is read once a day, not once a tile */
const SEAS=()=>typeof SEASONS!=="undefined"&&SEASONS?SEASONS:{};
function seasonNow(now){ /* the current season id, or null. `now` is for tests. */
  const S=SEAS();
  if(seasonPick==="off")return null;
  if(seasonPick!=="auto")return S[seasonPick]?seasonPick:null;
  const d=now||new Date(),key=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate();
  if(!now&&seasonMemo.day===key)return seasonMemo.id;
  const m=d.getMonth()+1,dd=d.getDate(),md=m*100+dd;
  let id=null;
  Object.entries(S).some(([k,v])=>{if(!v.from||!v.to)return false;
    const a=v.from[0]*100+v.from[1],b=v.to[0]*100+v.to[1];
    const inW=a<=b?(md>=a&&md<=b):(md>=a||md<=b); /* a window may wrap the new year */
    if(inW)id=k;return inW;});
  if(!now){const was=seasonMemo.id;seasonMemo.day=key;seasonMemo.id=id;
    if(was!==id&&seasonMemo.day&&typeof t3Invalidate==="function")t3Invalidate();} /* it turned over at midnight */
  return id;
}
function art(key,fb){const id=seasonNow(),v=id&&SEAS()[id].art;return v&&v[key]!==undefined?v[key]:fb;}
function seasonSet(pick){
  seasonPick=pick;seasonMemo.day="";
  mqStore(SK("season"),pick);
  if(typeof t3Invalidate==="function")t3Invalidate();
  if(typeof T3!=="undefined"&&T3&&T3.canopyTex){T3.canopyTex.dispose();T3.canopyTex=null;} /* the canopy is baked once; the season dresses it */
  seasonRowBuild();if(typeof aleRowBuild==="function")aleRowBuild();
}
function seasonRowBuild(){ /* the row is built from content: auto, year-round, then each declared season by its own name */
  const row=$("seasonRow"),lb=$("lbSeason");if(!row)return;
  const S=SEAS(),ids=Object.keys(S),t=T();
  if(lb)lb.hidden=!ids.length;row.hidden=!ids.length;
  row.innerHTML="";
  [["auto",t.seasonAuto],["off",t.seasonOff]].concat(ids.map(k=>[k,(S[k].label&&(S[k].label[lang]||S[k].label.en))||k]))
    .forEach(([k,label])=>{const b=document.createElement("button");b.dataset.sn=k;b.textContent=label;
      b.setAttribute("aria-pressed",seasonPick===k?"true":"false");
      b.addEventListener("click",()=>seasonSet(k));row.appendChild(b);});
}
document.querySelectorAll("#themeRow button,#thCustom").forEach(b=>b.addEventListener("click",()=>{themeName=b.dataset.th;applyTheme();}));
/* --- contrast math (same WCAG formula the CI audit uses) --- */
const hex2rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const rgb2hex=r=>"#"+r.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
const relLum=h=>{const c=hex2rgb(h).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return .2126*c[0]+.7152*c[1]+.0722*c[2];};
const cRatio=(a,b)=>{const l1=relLum(a),l2=relLum(b);return(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);};
const mixHex=(h,t2,amt)=>{const tr=hex2rgb(t2);return rgb2hex(hex2rgb(h).map((v,i)=>v+(tr[i]-v)*amt));};
function fixFg(fg,bgs,min){ /* smallest nudge toward black or white that clears `min` vs every bg */
  const ok=h=>bgs.every(b=>cRatio(h,b)>=min);
  if(ok(fg))return fg;
  for(let a=0.05;a<=1.001;a+=0.05){
    const dk=mixHex(fg,"#000000",a);if(ok(dk))return dk;
    const lt=mixHex(fg,"#FFFFFF",a);if(ok(lt))return lt;
  }
  return bgs.every(b=>cRatio("#000000",b)>=cRatio("#FFFFFF",b))?"#000000":"#FFFFFF";
}
function autoFixTheme(){ /* backgrounds are the designer's; text adjusts to stay readable */
  ["light","dark"].forEach(m2=>{const p=customTheme[m2];
    p.ink=fixFg(p.ink,[p.bg,p.surface,p.chip,p.bubble],4.5);
    p.muted=fixFg(p.muted,[p.surface,p.bg],4.5);
    p["accent-ink"]=fixFg(p["accent-ink"],[p.accent],4.5);
  });
  saveCustom();applyTheme();teRender();toast(T().teFixed,2200);
}
/* --- theme editor (admin) --- */
/* open the editor on the variant the player is actually SEEING — editing the light
   palette while the phone displays dark reads as "my colors don't change" */
let teMode=darkMq.matches?"dark":"light";
function saveCustom(){mqStore(SK("pals"),JSON.stringify(PALS));
  mqStore(SK("pal"),String(palIdx));}
function meridianVars(mode){ /* read the built-in palette out of the stylesheet */
  const root=document.documentElement,prev=root.dataset.theme;
  THEME_KEYS.forEach(k2=>root.style.removeProperty("--"+k2));
  root.dataset.theme=mode;
  const cs=getComputedStyle(root),o={};
  THEME_KEYS.forEach(k2=>o[k2]=cs.getPropertyValue("--"+k2).trim());
  if(prev)root.dataset.theme=prev;else delete root.dataset.theme;
  return o;
}
/* A COPY OF A THEME IS NAMED AFTER THE THEME AS THIS WORLD CALLS IT: its own name for the palette where it names one, else its
   own words on the theme's button with the mark left off, and only else the engine's name for it. A copy of a world's "Dusk"
   was called "Classic 2", the engine's name, because the world names its theme's button and no palette. */
function palName(name){const t=T(),own=(o,k)=>!!o&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,k),mine=g=>own(t,g)&&own(t[g],name);
  if(mine("palNames")&&t.palNames[name])return t.palNames[name];
  if(mine("themes")){const s=String(t.themes[name]).replace(/^[^\p{L}\p{N}\p{P}]+/u,"").trim();if(s)return s;}   /* its mark left off, its punctuation kept */
  return (t.palNames||{})[name]||name;}
function cloneTheme(name){ /* clone = save-as-new palette in the wardrobe */
  if(PALS.length>=8){toast(T().palFull,2400);return;}
  const src=name==="meridian"?{light:meridianVars("light"),dark:meridianVars("dark")}
    :JSON.parse(JSON.stringify(THEMES[name]));
  PALS.push({n:palName(name)+" "+(PALS.length+1),light:src.light,dark:src.dark});
  palIdx=PALS.length-1;customTheme=PALS[palIdx];
  themeName="custom";saveCustom();applyTheme();teRender();
}
function palSelect(i){palIdx=i;customTheme=PALS[i];themeName="custom";saveCustom();applyTheme();teRender();}
function palRender(){ /* the wardrobe list: pick, reorder, evict */
  const box=$("tePals");box.innerHTML="";
  PALS.forEach((pal,i)=>{
    const row=document.createElement("div");row.className="palrow";
    const use=document.createElement("button");use.textContent=pal.n;use.className="palname";
    use.setAttribute("aria-pressed",themeName==="custom"&&i===palIdx?"true":"false");
    use.addEventListener("click",()=>palSelect(i));
    const up=document.createElement("button");up.textContent="\u25b2";up.disabled=i===0;
    up.addEventListener("click",()=>{[PALS[i-1],PALS[i]]=[PALS[i],PALS[i-1]];
      if(palIdx===i)palIdx=i-1;else if(palIdx===i-1)palIdx=i;
      customTheme=PALS[palIdx];saveCustom();teRender();});
    const dn=document.createElement("button");dn.textContent="\u25bc";dn.disabled=i===PALS.length-1;
    dn.addEventListener("click",()=>{[PALS[i+1],PALS[i]]=[PALS[i],PALS[i+1]];
      if(palIdx===i)palIdx=i+1;else if(palIdx===i+1)palIdx=i;
      customTheme=PALS[palIdx];saveCustom();teRender();});
    const del=document.createElement("button");del.textContent="\ud83d\uddd1";
    del.addEventListener("click",()=>{PALS.splice(i,1);
      if(palIdx>=PALS.length)palIdx=Math.max(0,PALS.length-1);
      customTheme=PALS[palIdx]||null;
      if(!customTheme&&themeName==="custom")themeName="meridian";
      saveCustom();applyTheme();teRender();});
    row.appendChild(use);row.appendChild(up);row.appendChild(dn);row.appendChild(del);
    box.appendChild(row);});
  $("teName").value=customTheme?customTheme.n:"";
  $("teName").placeholder=T().teNamePh;
}
$("teName").addEventListener("input",()=>{
  if(!customTheme)return;
  customTheme.n=$("teName").value.slice(0,18).trim()||"Custom";
  saveCustom();
  if(themeName==="custom")$("thCustom").textContent="\u2728 "+customTheme.n;
});
function teRender(){
  palRender();
  const box=$("teRows");box.innerHTML="";
  if(!customTheme)return;
  $("teLight").setAttribute("aria-pressed",teMode==="light"?"true":"false");
  $("teDark").setAttribute("aria-pressed",teMode==="dark"?"true":"false");
  THEME_KEYS.forEach(k2=>{
    const row=document.createElement("div");row.className="terow";
    const lb=document.createElement("span");lb.textContent=k2;
    const inp=document.createElement("input");inp.type="color";inp.value=customTheme[teMode][k2];
    inp.addEventListener("input",()=>{customTheme[teMode][k2]=inp.value;saveCustom();applyTheme();});
    row.appendChild(lb);row.appendChild(inp);box.appendChild(row);
  });
}
$("teOpen").addEventListener("click",()=>{
  if(!customTheme)cloneTheme(themeName==="custom"?"meridian":themeName);
  else{themeName="custom";applyTheme();}
  teRender();$("settings").hidden=true;$("themeEd").hidden=false;held=null;});
document.querySelectorAll("#teClone button").forEach(b=>b.addEventListener("click",()=>cloneTheme(b.dataset.cl)));
$("teLight").addEventListener("click",()=>{teMode="light";teRender();});
$("teDark").addEventListener("click",()=>{teMode="dark";teRender();});
$("teFix").addEventListener("click",autoFixTheme);
$("teClose").addEventListener("click",()=>{$("themeEd").hidden=true;
  if(customTheme)toast(T().teSaved,2000);});
/* ---------- music: procedural WebAudio — generative, theme-aware, $0, offline.
   No assets, no network, nothing to license: a sparse pentatonic melody wanders over
   a soft pad and bass, voiced per theme. Starts on the first user gesture (autoplay
   rules), sleeps when the tab hides, and lives behind 🎵 volume/mute in Settings. */
const MUSIC={ctx:null,master:null,timer:null,step:0,mel:2};
let musOn=true,musVol=0.6;
try{musOn=localStorage.getItem(SK("mus"))!=="0";}catch(e){}
try{const v=parseFloat(localStorage.getItem(SK("vol")));if(!isNaN(v))musVol=Math.min(1,Math.max(0,v));}catch(e){}
const MUSDEF={
 meridian:{bpm:76,root:57,scale:[0,3,5,7,10],lead:"triangle",pad:"sine",bright:900},  /* A min pent — lo-fi office */
 forest:{bpm:84,root:64,scale:[0,2,4,7,9],lead:"triangle",pad:"triangle",bright:1500},/* E maj pent — marimba woods */
 fairy:{bpm:64,root:73,scale:[0,2,4,7,9],lead:"sine",pad:"sine",bright:2800},         /* C#5 maj pent — little bells */
 sunset:{bpm:58,root:55,scale:[0,2,4,7,9],lead:"sine",pad:"sine",bright:800}};        /* G maj pent — warm dusk */
/* tune picker: Auto follows the theme; or pin one of the four tunes (owner ask) */
let musTune="default";try{musTune=localStorage.getItem(SK("tune"))||"default";}catch(e){}
if(!MUSDEF[musTune]&&musTune!=="default")musTune="default";
const musDef=()=>MUSDEF[musTune]||MUSDEF[themeName]||MUSDEF.meridian;
function musTuneSet(tn){musTune=tn;
  mqStore(SK("tune"),tn);
  document.querySelectorAll("#tuneRow button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tn===musTune?"true":"false"));
  if(MUSIC.timer)musRetime();
  if(musOn)setTimeout(musChirp,120);}
document.querySelectorAll("#tuneRow button").forEach(b=>b.addEventListener("click",()=>musTuneSet(b.dataset.tn)));
const mtof=m=>440*Math.pow(2,(m-69)/12);
function musVoice(m,t0,dur,type,peak,bright){
  const c=MUSIC.ctx,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();
  o.type=type;o.frequency.value=mtof(m);
  f.type="lowpass";f.frequency.value=bright;
  g.gain.setValueAtTime(0,t0);
  g.gain.linearRampToValueAtTime(peak,t0+Math.min(0.05,dur*0.2));
  g.gain.exponentialRampToValueAtTime(0.0008,t0+dur);
  o.connect(f);f.connect(g);g.connect(MUSIC.master);
  o.start(t0);o.stop(t0+dur+0.05);
}
function musTick(){
  const c=MUSIC.ctx,d=musDef(),t0=c.currentTime+0.08,st=MUSIC.step++;
  if(DICE.roll("music")<0.58){ /* melody: random walk on the pentatonic — dense enough to read as a tune */
    MUSIC.mel+=[1,-1,2,-2,1,-1,0][Math.floor(DICE.roll("music")*7)];
    MUSIC.mel=Math.max(-3,Math.min(9,MUSIC.mel));
    const deg=((MUSIC.mel%5)+5)%5,oct=Math.floor(MUSIC.mel/5);
    musVoice(d.root+12+oct*12+d.scale[deg],t0,0.55,d.lead,0.19,d.bright);
  }
  if(st%8===0)musVoice(d.root-12,t0,1.8,"sine",0.12,500);      /* bass root */
  if(st%16===4)musVoice(d.root-5,t0,1.6,"sine",0.08,500);      /* bass fifth */
  if(st%16===0)[0,7].forEach(iv=>musVoice(d.root+iv,t0,3.4,d.pad,0.05,d.bright*0.8)); /* pad swell */
}
function musRetime(){if(MUSIC.timer){clearInterval(MUSIC.timer);MUSIC.timer=null;}
  if(musOn&&MUSIC.ctx)MUSIC.timer=setInterval(()=>{
    if(!document.hidden&&MUSIC.ctx.state==="running")musTick();},30000/musDef().bpm);}
function musStart(){
  if(!musOn)return;
  if(!MUSIC.ctx){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    try{MUSIC.ctx=new AC();}catch(e){return;}
    MUSIC.master=MUSIC.ctx.createGain();
    MUSIC.master.gain.value=0.55*musVol*musVol;
    MUSIC.master.connect(MUSIC.ctx.destination);
    /* iOS can suspend us behind our back (calls, Siri, control center) — heal it */
    MUSIC.ctx.onstatechange=()=>{
      if(musOn&&!document.hidden&&MUSIC.ctx.state==="suspended")MUSIC.ctx.resume().catch(()=>{});};
  }
  if(MUSIC.ctx.state==="suspended")MUSIC.ctx.resume().catch(()=>{});
  if(!MUSIC.timer)musRetime();
}
function musStop(){if(MUSIC.timer){clearInterval(MUSIC.timer);MUSIC.timer=null;}
  if(MUSIC.ctx&&MUSIC.ctx.state==="running")MUSIC.ctx.suspend().catch(()=>{});}
function musApply(){
  /* squared taper: linear sliders feel top-heavy for loudness */
  if(MUSIC.master)MUSIC.master.gain.value=musOn?0.55*musVol*musVol:0;
  $("musMute").textContent=musOn?T().musOn:T().musOff;
  $("musMute").setAttribute("aria-pressed",musOn?"true":"false");
  $("musVol").value=Math.round(musVol*100);
  mqStore(SK("mus"),musOn?"1":"0");mqStore(SK("vol"),String(musVol));
  if(musOn)musStart();else musStop();
}
function musChirp(){ /* instant audible proof the audio path works (the owner heard no music) */
  if(!MUSIC.ctx||MUSIC.ctx.state!=="running")return;
  const d=musDef(),t0=MUSIC.ctx.currentTime+0.03;
  [0,2,4].forEach((deg,i)=>musVoice(d.root+12+d.scale[deg],t0+i*0.09,0.4,d.lead,0.22,d.bright));}
/* EACH DOG SINGS IN HIS OWN VOICE (mq-v320; the owner's confirmed goal of 2026-12-05 on the dogs' voices). The song is read from
   DOGVOICE, by the dog's kind: a row names its voice and that voice's numbers. A dog whose kind has no row, or a song sung with
   no dog, is the howl exactly as it was before the table. Both voices play only while the sound runs: a muted dog stays a mime.
   The singer is also handed how long his singing pose lasts, in s (mq-v322): his howlT less the world's clock now (wNow, the
   clock that set howlT), read here, at the moment he starts; null where it cannot be read (no dog, no howlT, a pose over) */
function musHowl(cr){
  if(!MUSIC.ctx||MUSIC.ctx.state!=="running")return; /* muted dog stays a mime */
  const v=(cr&&typeof cr.kind==="string"&&Object.prototype.hasOwnProperty.call(DOGVOICE,cr.kind)&&DOGVOICE[cr.kind])||DOGHOWL;
  const ms=cr&&typeof cr.howlT==="number"&&isFinite(cr.howlT)?cr.howlT-wNow():NaN;
  if(Object.prototype.hasOwnProperty.call(DOGSING,v.voice))DOGSING[v.voice](v,ms>0?ms/1000:null);
  else dogSingHowl(DOGHOWL);   /* a row naming a voice nobody sings: the howl, as for a kind with no row */
}
/* the howl: one voice — up, hold, trail off. Awoo. Its numbers are the row's (DOGHOWL), the same numbers it always sang */
function dogSingHowl(v){
  const c=MUSIC.ctx,t0=c.currentTime+v.lead;
  const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();
  o.type=v.wave;f.type="lowpass";f.frequency.value=v.bright;
  o.frequency.setValueAtTime(v.low,t0);
  o.frequency.exponentialRampToValueAtTime(v.high,t0+v.up);
  o.frequency.setValueAtTime(v.high,t0+v.hold);
  o.frequency.exponentialRampToValueAtTime(v.end,t0+v.down);
  const w=c.createOscillator(),wg=c.createGain(); /* slow vibrato — the mournful part */
  w.frequency.value=v.wobble;wg.gain.value=v.wobbleHz;w.connect(wg);wg.connect(o.frequency);
  g.gain.setValueAtTime(0,t0);
  g.gain.linearRampToValueAtTime(v.peak,t0+v.attack);
  g.gain.setValueAtTime(v.peak,t0+v.sustain);
  g.gain.exponentialRampToValueAtTime(0.0008,t0+v.fade);
  o.connect(f);f.connect(g);g.connect(MUSIC.master);
  o.start(t0);w.start(t0);o.stop(t0+v.stop);w.stop(t0+v.stop);
}
/* the yaps (mq-v322): the pose's `secs` filled with groups of yaps, a short `pause` between groups and a shorter `gap` within one,
   from `lead` after he starts until no further yap would end by the pose's end, so the last one is over by then and never long
   before it (at most a pause and a yap); a pose too short for one yap is sung silent. secs null (the pose cannot be read): one
   group. Each yap is its own short voice: the tone, and the noise through the mouth's band-pass, both into one loudness that strikes and falls away. The noise is one
   buffer, made once for the sound it plays on and kept (dogNoise), not one per yap */
function dogNoise(c){
  if(MUSIC.noise&&MUSIC.noise.ctx===c)return MUSIC.noise.buf;
  const n=Math.max(1,Math.round((c.sampleRate||44100)*0.5)),buf=c.createBuffer(1,n,c.sampleRate||44100),d=buf.getChannelData(0);
  let x=0x2f6b1d;for(let i=0;i<n;i++){x^=x<<13;x^=x>>>17;x^=x<<5;x>>>=0;d[i]=(x/4294967296)*2-1;}   /* white noise (xorshift), the same every time */
  MUSIC.noise={ctx:c,buf};return buf;}
function dogYapTimes(v,secs){
  const G=v.groups&&v.groups.length?v.groups:[1],out=[];
  if(!(secs>0)){for(let i=0;i<G[0];i++)out.push(v.lead+i*(v.len+v.gap));return out;}
  const end=Math.min(secs,v.most);let t=v.lead;
  for(let g=0;;g++){const k=G[g%G.length];
    for(let i=0;i<k;i++){if(t+v.len>end+1e-9)return out;out.push(t);t+=v.len+(i<k-1?v.gap:0);}
    t+=v.pause;}}
function dogSingYaps(v,secs){
  const c=MUSIC.ctx,t0=c.currentTime,buf=dogNoise(c),at=dogYapTimes(v,secs);
  at.forEach((dt,i)=>{
    const s=t0+dt,e=s+v.len,w=1+v.vary*(((i*7)%3)-1);   /* -1, 0 or +1 in turn: each yap of a group a little apart */
    const o=c.createOscillator(),tf=c.createBiquadFilter(),og=c.createGain(),n=c.createBufferSource(),f=c.createBiquadFilter(),ng=c.createGain(),g=c.createGain();
    o.type=v.wave;tf.type="lowpass";tf.frequency.value=v.bright;
    o.frequency.setValueAtTime(v.low*w,s);
    o.frequency.exponentialRampToValueAtTime(v.high*w,s+v.len*v.top);
    o.frequency.exponentialRampToValueAtTime(v.end*w,e);
    og.gain.value=v.tone;
    n.buffer=buf;f.type="bandpass";f.frequency.value=v.mouth*w;f.Q.value=v.q;ng.gain.value=v.breath;
    g.gain.setValueAtTime(0,s);
    g.gain.linearRampToValueAtTime(v.peak,s+v.attack);
    g.gain.exponentialRampToValueAtTime(0.0008,e);
    o.connect(tf);tf.connect(og);og.connect(g);n.connect(f);f.connect(ng);ng.connect(g);g.connect(MUSIC.master);
    o.start(s);n.start(s,(i*0.0731)%0.4);o.stop(e);n.stop(e);});
}
const DOGSING=Object.freeze({howl:dogSingHowl,yap:dogSingYaps});
$("musMute").addEventListener("click",()=>{musOn=!musOn;musApply();if(musOn)setTimeout(musChirp,150);});
$("musVol").addEventListener("input",()=>{musVol=$("musVol").value/100;if(!musOn)musOn=true;musApply();});
$("musVol").addEventListener("change",()=>setTimeout(musChirp,100));
/* persistent, not once: the same cheap poke does the first-gesture unlock AND recovers
   from iOS interruption-suspends later; musStart early-returns when already running */
const musPoke=()=>{if(musOn)musStart();};
window.addEventListener("pointerdown",musPoke,{passive:true});
window.addEventListener("touchend",musPoke,{passive:true});
window.addEventListener("keydown",musPoke);
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden")musStop();
  else if(musOn&&MUSIC.ctx)musStart();
});
/* ---------- language ---------- */
function applyLang(){
  const t=T();
  $("in1").textContent=t.in1;$("in2").textContent=t.in2;$("in3").textContent=t.in3;$("in4").textContent=t.in4;
  document.querySelectorAll(".classes button").forEach(b=>{
    const pair=t.classes[b.dataset.c];b.querySelector("b").textContent=pair[0];b.querySelector("small").textContent=pair[1];});
  $("crTitle").textContent=t.crTitle;$("lbName").textContent=t.lbName;$("lbOutfit").textContent=t.lbOutfit;
  $("lbShirt").textContent=t.lbShirt;$("lbSkin").textContent=t.lbSkin;$("lbHairC").textContent=t.lbHairC;$("lbHairS").textContent=t.lbHairS;
  $("begin").textContent=t.begin;
  setWorldTag();
  $("openExp").textContent=t.expBtn;$("exTitle").textContent=t.expTitle;$("exHint").textContent=t.expHint;
  /* the reader's look is the pack's choice (mq-v77): READERLOOK="night" for the purple dark paper;
     nothing declared keeps the cream. One class on the sheet; both shells carry both looks. */
  try{const pr=$("paperSheet");if(pr&&typeof READERLOOK==="string"&&/^[a-z]{1,16}$/.test(READERLOOK))pr.classList.add(READERLOOK);}catch(e){}
  {const u=DCU();$("docClose").textContent=u.close||"✕";$("docCopy").textContent=u.copy||"📋";
   $("docDl").textContent=u.dl||"⬇️";if(!$("read").hidden&&!$("world").hidden)checkRead();}
  camZoomShow();   /* the zoom buttons' names, in this language; nothing for a world without a zoom */
  $("exCopy").textContent=t.expCopy;$("exClose").textContent=t.tlClose;
  $("exTabJson").textContent=t.exTabJson;$("exTabCare").textContent=t.exTabCare;$("exIcs").textContent=t.exIcs;
  $("exTabRep").textContent=t.exTabRep;$("exDl").textContent=t.exDl;
  if(!replayTimer)$("replay").textContent=t.replay;
  $("mapTitle").textContent=t.mapTitle;$("mapClose").textContent=t.tlClose;
  ["Ctl","Look","Self","Sound","Game"].forEach(k=>{const el=$("drw"+k+"Lb");if(el)el.textContent=t["drw"+k]||k;});
  $("setTitle").textContent=t.setTitle;$("lbCtl").textContent=t.lbCtl;
  $("optSwipe").textContent=t.swipeB;$("optJoy").textContent=t.joyB;$("optPad").textContent=t.padB;
  $("lbLang").textContent=t.lbLang;$("lbAdm").textContent=t.lbAdm;$("admOff").textContent=t.admOff;$("admOn").textContent=t.admOn;
  $("lbStakes").textContent=t.lbStakes;$("stkNone").textContent=t.stkNone;$("stkHearts").textContent=t.stkHearts;
  if($("crLooksLb"))$("crLooksLb").textContent=t.crLooksLb||"How you look"; /* #130: the styling half says so */
  $("lbTheme").textContent=t.lbTheme;
  $("lbCam").textContent=t.lbCam;
  if($("lbSeason")){$("lbSeason").textContent=t.lbSeason;seasonRowBuild();}
  /* the camera-turn row only exists where there is a camera to turn */
  if($("lbEase")){const on=typeof T3EASE!=="undefined";
    $("lbEase").hidden=$("easeRow").hidden=!on;
    if(on){$("lbEase").textContent=t.lbEase||"Camera turn";
      const names=t.easeNames||["Instant","Quick","Easy","Slow"];
      document.querySelectorAll("#easeRow button").forEach((b,i)=>{b.textContent=names[i]||b.dataset.ease;
        b.setAttribute("aria-pressed",b.dataset.ease===camEase?"true":"false");});}}
  if($("lbAle")){$("lbAle").textContent=t.lbAle||"Alebrijes";aleRowBuild();}
  document.querySelectorAll("#camRow button").forEach(b=>{
    b.textContent=b.dataset.cam==="top"?t.camTop:b.dataset.cam==="front"?(t.camFront||"⬆ 2.5D")
                 :b.dataset.cam==="3d"?(t.cam3d||"⛰ 3D"):t.camIso;
    b.setAttribute("aria-pressed",b.dataset.cam===camMode?"true":"false");});
  $("lbMusic").textContent=t.lbMusic;
  document.querySelectorAll("#tuneRow button").forEach((b,i)=>{
    b.textContent=t.tunes[i];
    b.setAttribute("aria-pressed",b.dataset.tn===musTune?"true":"false");});
  $("musMute").textContent=musOn?t.musOn:t.musOff;
  $("musVol").value=Math.round(musVol*100);
  document.querySelectorAll("#themeRow button,#thCustom").forEach(b=>b.textContent=t.themes[b.dataset.th]);
  $("teOpen").textContent=t.teOpen;$("teTitle").textContent=t.teTitle;$("teFrom").textContent=t.teFrom;
  $("teModeLb").textContent=t.teModeLb;$("teFix").textContent=t.teFix;$("teClose").textContent=t.tlClose;
  $("openLab").textContent=t.openLab;$("closeSet").textContent=t.closeSet;$("openWd").textContent=t.wdBtn;$("openTp").textContent=t.tpBtn;$("openMp").textContent=t.mpBtn;
  $("tlTitle").textContent=t.tlTitle;$("tlHint").textContent=t.tlHint;$("tlApply").textContent=t.tlApply;$("tlClose").textContent=t.tlClose;
  document.querySelectorAll("#brushes button[data-b] .bl").forEach((el,i)=>el.textContent=t.brushes[i]);
  $("undoBtn").querySelector(".bl").textContent=t.undoLb;
  $("tlSearch").placeholder=t.tlFindPh;
  $("next").textContent=t.nextBack;$("replay").textContent=t.replay;
  $("optEn").setAttribute("aria-pressed",lang==="en"?"true":"false");
  $("optEs").setAttribute("aria-pressed",lang==="es"?"true":"false");
  $("langQuick").textContent=t.langQuick;
  applyText();
  if(!$("world").hidden){applyCtl();checkTalk();}
  if(!$("creator").hidden){buildOpts("rowStyle",t.styles,"style");buildOpts("rowOutfit",t.outfits,"outfit");if(t.patterns)buildOpts("rowPattern",t.patterns,"pattern");if(BODYON){buildBodyRows();pvDraw();}}
  if($("lbPattern")){$("lbPattern").textContent=t.lbPattern||"Pattern";$("lbPattern").hidden=!t.patterns;$("rowPattern").hidden=!t.patterns;}
  if(!$("hud").hidden)hud();
  mqStore(SK("lang"),lang);
}
$("optEn").addEventListener("click",()=>{lang="en";applyLang();});
$("optEs").addEventListener("click",()=>{lang="es";applyLang();});
$("langQuick").addEventListener("click",()=>{lang=(lang==="en"?"es":"en");applyLang();});
/* ---------- text lab (edit names, titles, bump lines) ---------- */
function labData(){return {npcNames:{...NPCN[lang]},titles:AQ().map(q=>q.title),flavor:JSON.parse(JSON.stringify(T().flavor))};}
/* JSON.parse keeps a "__proto__" key as an ordinary own property, and Object.assign then SETS it
   — which reaches the prototype setter and hands the target an object it never asked for. The lab
   is the owner pasting into his own machine (#193, low tier), and the cure is one copier both
   sites use rather than a rule everyone has to remember. */
function putAll(dst,src){if(!src||typeof src!=="object")return dst;
  Object.keys(src).forEach(k=>{if(k==="__proto__")return;dst[k]=src[k];});return dst;}
function applyText(){
  try{const o=JSON.parse(localStorage.getItem(SK("text_")+lang)||"null");if(!o)return;
    if(o.npcNames)putAll(NPCN[lang],o.npcNames);
    if(o.titles)AQ().forEach((q,i)=>{if(o.titles[i])q.title=o.titles[i];});
    if(o.flavor)putAll(UI[lang].flavor,o.flavor);
  }catch(e){}
}
$("openLab").addEventListener("click",()=>{
  $("settings").hidden=true;$("tlArea").value=JSON.stringify(labData(),null,1);$("textlab").hidden=false;});
$("tlClose").addEventListener("click",()=>{$("textlab").hidden=true;});
$("tlApply").addEventListener("click",()=>{
  try{const o=JSON.parse($("tlArea").value);
    localStorage.setItem(SK("text_")+lang,JSON.stringify(o));
    applyText();applyLang();$("textlab").hidden=true;toast(T().tlOk,2000);
  }catch(e){toast(T().tlErr,2600);}
});
function tlFindNext(){
  const q=$("tlSearch").value.toLowerCase();if(!q)return;
  const ta=$("tlArea"),v=ta.value,lo=v.toLowerCase();
  let idx=lo.indexOf(q,ta.selectionEnd||0);
  if(idx<0)idx=lo.indexOf(q,0);
  if(idx<0){toast(T().tlNoHit,1400);return;}
  ta.setSelectionRange(idx,idx+q.length);
  ta.blur();ta.focus(); /* blur+focus makes mobile Safari scroll the caret into view */
  const lh=parseFloat(getComputedStyle(ta).lineHeight)||15;
  const cols=Math.max(20,Math.floor(ta.clientWidth/7.2));
  let rows=0;v.slice(0,idx).split("\n").forEach(l=>{rows+=1+Math.floor(l.length/cols);});
  ta.scrollTop=Math.max(0,(rows-4)*lh);
}
$("tlFind").addEventListener("click",tlFindNext);
$("tlSearch").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();tlFindNext();}});
/* ---------- export skeleton (v1): play data → JSON; future: typed docs, email, convo export ---------- */
let dlog=[];try{dlog=JSON.parse(localStorage.getItem(SK("dlog"))||"[]");}catch(e){}
/* choices that advance carry no concept of their own — the node's siblings do */
function nodeConcept(){const n=(curQ&&curQ.nodes[node])||{},c=(n.ch||[]).find(x=>x.out&&x.out.concept);return c?c.out.concept:"";}
function logDecision(o,c){const n=(curQ&&curQ.nodes[node])||{};
  dlog.push({t:Date.now(),quest:curQ.title,qi:cur,npc:curQ.npc,ask:n.q||"",pick:c?c.t:"",
             concept:o.concept||"",why:o.why||"",result:o.r});
  /* the record keeps EVERY decision — it used to be cut to the last 200, which would have
     dropped a player's first districts from the portfolio without a word (the owner
     had thought the 200-entry limit was fixed). If the phone refuses the
     write, the in-memory record stands and the failure is said once, not hidden. */
  /* the play log is the one write that was ALREADY honest about failing — it just told the
     console, which nobody reads. It goes through the same door as everything else now, and it is
     not critical: losing the log costs a record, not an afternoon. */
  if(!mqStore(SK("dlog"),JSON.stringify(dlog))&&!dlogWarned){dlogWarned=true;
    console.warn("RECORD: the phone refused to store the play log ("+dlog.length+" entries) — it stays in memory this session");}}
let dlogWarned=false;
/* WHAT A DISTRICT WAS PRACTICE FOR — "industry · role", in the player's language (❗El giro:
   industry leads, role follows, so five engagements read as five trades and not one title).
   One reader, because it is printed in two places now: the decision report, and the last visit's
   own title (T3, la junta 2026-09-17). A pack that declares neither gets null, and each caller
   decides what to do with nothing rather than this function inventing a word. */
function chTrade(i){const c=CHS()[i];if(!c||!c.role)return null;
  const ind=c.industry&&(c.industry[lang]||c.industry.en);
  return (ind?ind+" · ":"")+(c.role[lang]||c.role.en);}
/* Which job a quest was practice for. Chapters declare their role in content;
   entries logged before roles existed are matched back by title. */
function roleOf(e){
  const L=CHS();
  let qi=typeof e.qi==="number"?e.qi:-2;
  if(qi===-2){const i=AQ().findIndex(q=>q.title===e.quest);qi=i<0?-2:i;}
  if(qi<0)return null;
  for(let i=0;i<L.length;i++)if(L[i].quests.indexOf(qi)>=0&&L[i].role)return chTrade(i);
  return null;
}
/* The decision report: play data → a portfolio document. One section per quest, one
   block per decision point; the latest attempt is the answer of record, and the retry
   count stays visible because the second try is where the learning shows. */
function decisionReport(){
  const t=T(),L=t.repL,d=new Date(),p2=n2=>String(n2).padStart(2,"0");
  const stamp=d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
  const out=[t.repHead(heroName,lvlName(),xp,MAXXP,t.grades[gradeAll()-1],stamp),""];
  if(!dlog.length){out.push(t.repEmpty,"","---","*"+L.foot+"*");return out.join("\n");}
  const order=[],by={};
  dlog.forEach(e=>{const k=e.quest||"?";
    if(!by[k]){by[k]={quest:k,npc:e.npc,rows0:e,order:[],nodes:{}};order.push(k);}
    const g=by[k],nk=e.ask||"-";
    if(!g.nodes[nk]){g.nodes[nk]=[];g.order.push(nk);}
    g.nodes[nk].push(e);});
  let points=0,clean=0;
  order.forEach(k=>by[k].order.forEach(nk=>{const r=by[k].nodes[nk];points++;
    if(r.length===1&&r[0].result==="ok")clean++;}));
  out.push(t.repSum(dlog.length,order.length,Math.round(clean/points*100)),"");
  /* roles first: a hiring manager reads the job they are hiring for, then the detail */
  const rOrd=[],rBy={};
  order.forEach(k=>{const g=by[k],r=roleOf(g.rows0)||L.side;
    if(!rBy[r]){rBy[r]={quests:0,calls:0,clean:0,points:0};rOrd.push(r);}
    const a=rBy[r];a.quests++;
    g.order.forEach(nk=>{const rows=g.nodes[nk];a.points++;a.calls+=rows.length;
      if(rows.length===1&&rows[0].result==="ok")a.clean++;});});
  if(rOrd.length){
    out.push("## "+L.roles,"");
    rOrd.forEach(r=>{const a=rBy[r];
      out.push("- **"+r+"** — "+t.repRole(a.calls,a.quests,Math.round(a.clean/a.points*100)));});
    out.push("");}
  const seen=[];
  order.forEach(k=>{
    const g=by[k];
    out.push("## "+g.quest);
    if(g.npc&&NPCN[lang]&&NPCN[lang][g.npc])out.push("","*"+NPCN[lang][g.npc]+"*");
    out.push("");
    g.order.forEach(nk=>{
      const rows=g.nodes[nk],last=rows[rows.length-1],n=rows.length;
      if(nk!=="-")out.push("**"+L.question+":** "+nk);
      if(last.pick)out.push("**"+L.call+":** "+last.pick);
      /* a call is said in the Report's own words for a solid call, a partly right one or a miss, as the card sorts it into those
         same three, whatever its world logged it as (a world's wrong answer may be logged as "no", and the Report printed "no") */
      out.push("**"+L.verdict+":** "+(L[last.result==="ok"||last.result==="mid"?last.result:"bad"]||last.result)
        +(last.concept?" — *"+last.concept+"*":"")
        +(n>1?"  ("+n+" "+L.attempts+")":""));
      /* why: the call's own reason, or, for a solid call that gave none (a choice that leads on to the next question), the word
         that it was right and the quest goes on. A call that was not a solid one and gave no reason has no Why line: the word
         that it was right used to stand under a miss (a world whose answers keep no reason) */
      const why=last.why||(last.result==="ok"?L.advanced:"");
      if(why)out.push("**"+L.why+":** "+why);
      out.push("");
      rows.forEach(r=>{if(r.concept&&seen.indexOf(r.concept)<0)seen.push(r.concept);});
    });
  });
  if(seen.length){out.push("## "+L.concepts,"");seen.forEach(c=>out.push("- "+c));out.push("");}
  out.push("---","*"+L.foot+"*");
  return out.join("\n");
}
function exportData(){return JSON.stringify({schema:"meridian-export-v1",exported:new Date().toISOString(),
  player:{name:heroName,class:cls,look},
  progress:{xp,level:lvlName(),stakes:stakesMode(),hearts:livesOn()?hearts:null,
            grade:gradeAll(),marks,questsDone:[...done],location:world},
  frederick:{name:"Frederick",treats,bandana:fredQ>=2,carePackUnlocked:fredQ>=1},
  decisions:dlog,
  futureExportTypes:["decision-report.docx","conversation-export.md","training-transcript.csv"]},null,1);}
/* Frederick's care pack: the secret quest's lesson as a real deliverable —
   a care sheet you can copy, plus recurring reminders as a downloadable .ics */
let exMode="json";
let petCfg={n:"Frederick",am:"07:30",pm:"18:00"};
try{const p=JSON.parse(localStorage.getItem(SK("pet"))||"null");if(p&&p.n)petCfg=p;}catch(e){}
function petSave(){mqStore(SK("pet"),JSON.stringify(petCfg));}
let petEggSeen=null;
["petName","petAm","petPm"].forEach((id,i)=>$(id).addEventListener("input",()=>{
  const v=$(id).value.trim();
  if(i===0)petCfg.n=v||"Frederick";else if(i===1)petCfg.am=v||"07:30";else petCfg.pm=v||"18:00";
  petSave();$("exArea").value=T().carePack(heroName,treats,petCfg);
  if(i===0){const eg=eggFor(petCfg.n); /* name the pet after a legend and the barrio knows */
    if(eg&&eg!==petEggSeen){petEggSeen=eg;toast(eggLines(eg,petCfg.n)[0],3200);}}
}));
function icsData(){
  const now=new Date(),p2=n2=>String(n2).padStart(2,"0");
  const stamp=now.getUTCFullYear()+p2(now.getUTCMonth()+1)+p2(now.getUTCDate())+"T000000Z";
  const day=d=>d.getFullYear()+""+p2(d.getMonth()+1)+p2(d.getDate());
  const month1=new Date(now.getFullYear(),now.getMonth()+1,1);
  const soon=new Date(now.getFullYear(),now.getMonth(),now.getDate()+14);
  const sat=new Date(now.getFullYear(),now.getMonth(),now.getDate()+((6-now.getDay()+7)%7||7));
  const ev=T().careEvents(petCfg.n);
  const rows=[[ev[0],month1,"FREQ=MONTHLY"],[ev[1],soon,"FREQ=WEEKLY;INTERVAL=8"],[ev[2],month1,"FREQ=MONTHLY;INTERVAL=3"],
              [ev[3],soon,"FREQ=YEARLY"],[ev[4],sat,"FREQ=MONTHLY"]];
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//"+GN()+"//Care Pack//ES-EN",
    ...rows.flatMap((r,i)=>["BEGIN:VEVENT","UID:mq-care-"+i+"@meridian-quest","DTSTAMP:"+stamp,
      "DTSTART;VALUE=DATE:"+day(r[1]),"RRULE:"+r[2],"SUMMARY:"+r[0],"END:VEVENT"]),
    "END:VCALENDAR"].join("\r\n");
}
function renderExport(){
  $("exArea").value=exMode==="care"?T().carePack(heroName,treats,petCfg)
                   :exMode==="rep"?decisionReport():exMode==="room"?roomSheet():exportData();
  $("exHint").textContent=exMode==="care"?T().careHint:exMode==="rep"?T().repHint:exMode==="room"?(RMU().hint||""):T().expHint;
  $("exTabRoom").setAttribute("aria-pressed",exMode==="room"?"true":"false");
  $("exTabJson").setAttribute("aria-pressed",exMode==="json"?"true":"false");
  $("exTabCare").setAttribute("aria-pressed",exMode==="care"?"true":"false");
  $("exTabRep").setAttribute("aria-pressed",exMode==="rep"?"true":"false");
  $("exIcs").hidden=exMode!=="care";
  $("exDl").hidden=exMode!=="rep";
  $("careForm").hidden=exMode!=="care";
  $("petName").value=petCfg.n;$("petName").placeholder=T().petPh;
  $("petAm").value=petCfg.am;$("petPm").value=petCfg.pm;
}
$("openExp").addEventListener("click",()=>{$("settings").hidden=true;
  $("exTabCare").hidden=fredQ<1;if(fredQ<1)exMode="json";
  /* the room tab exists only when the pack declares an interview; its label is content */
  const rm=!!RM();$("exTabRoom").hidden=!rm;if(rm)$("exTabRoom").textContent=RMU().tab||"";else if(exMode==="room")exMode="json";
  renderExport();$("exporter").hidden=false;});
$("exTabJson").addEventListener("click",()=>{exMode="json";renderExport();});
$("exTabCare").addEventListener("click",()=>{exMode="care";renderExport();});
$("exTabRep").addEventListener("click",()=>{exMode="rep";renderExport();});
$("exTabRoom").addEventListener("click",()=>{exMode="room";renderExport();});
$("exDl").addEventListener("click",()=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([decisionReport()],{type:"text/markdown"}));
  a.download=(heroName.toLowerCase().replace(/[^a-z0-9]+/gi,"-")||"player")+"-decision-report.md";
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},400);
});
$("exIcs").addEventListener("click",()=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([icsData()],{type:"text/calendar"}));
  a.download=(petCfg.n.toLowerCase().replace(/[^a-z0-9]+/gi,"-")||"pet")+"-care-reminders.ics";
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},400);
});
$("exClose").addEventListener("click",()=>{$("exporter").hidden=true;});
$("exCopy").addEventListener("click",()=>{const v=$("exArea").value;
  (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(v):Promise.reject())
    .then(()=>toast(T().expCopied,1600))
    .catch(()=>{$("exArea").focus();$("exArea").select();});});
/* ---------- village map: a real town plan drawn from the actual streets ----------
   Tile colours, district labels and the you-are-here dot all come from the content
   pack (MAPCOL / TOWNLBL / MAPDOT). A new business shows up on the plan without a
   line of engine change. */
const BASECOL={"≈":"#4A4B52","-":"#9A9B9E",".":"#D5D2C6","B":"#5C4A50","Q":"#B0563A","F":"#B0895B","G":"#C98A2D","C":"#E0662B","X":"#E7C25A","P":"#3E7C4F","E":"#E0B45C","L":"#E0B45C","O":"#E0B45C","1":"#8A8474","⊓":"#6B6470","◺":"#8A6A3E","≡":"#B9B19D","▲":"#241F2E","▼":"#C6BEAA","2":"#E0B45C","Y":"#C0392B","J":"#639C6C","b":"#D77FA8","g":"#9DBB77"};
/* ---------- worldFlags — everything the world is allowed to know about your play ----------
   One place, handed to content: the town plan's labels read it, and so does any decor that
   changes with what you have done. `grade[id]` is 1-3 once you have answered ANYTHING in a
   district and **0 before that** — gradeOf() alone returns 3 for a district with nothing
   answered (a clean rate over zero calls), so a world reading it raw would paint an untouched
   city as flawless work. Not begun is not the same as done well. */
function worldFlags(){
  const gs=GRW().staged,L=CHS();
  const f={stage:gs?gs.quests.filter(i=>done.has(i)).length:0,ribbon:ribbonUp(),up:{},grade:{},closed:{},answered:{}};
  ribbons().forEach(r=>{if(r.id)f.up[r.id]=ribbonUp(r);}); /* one flag PER storefront, by the pack's own id */
  L.forEach((c,i)=>{const n=(c.quests||[]).filter(q=>done.has(q)).length;
    f.answered[c.id]=n;
    f.grade[c.id]=n?gradeOf(c):0;
    f.closed[c.id]=chSeen>i;});
  return f;
}
/* ---------- who is waiting, on the plan — and a destination you choose ----------
   #160, and the owner on 2026-09-15: a hybrid, where he chooses his destination, and people with
   quests marked in different colours — which are hard to read without a legend. The plan for the map, agreed 2026-09-14, says what a colour is allowed to mean
   here: WHICH KIND of person is waiting — never how many, how old, or how far through. A colour
   that counts is a list with the names removed, and the mark that means one thing forever
   (docs/STORY.md) is the one the street already draws.
   Colour never travels alone: about one man in twelve cannot separate these hues, so every kind
   also carries its own SHAPE and the legend names both (WCAG 1.4.1 — and his own sentence).
   A pack OPTS IN with MAPMARK, whose ORDER is which kind wins when a person is more than one at
   once. No declaration, no marks: `hasSay`'s third clause — a document to hand you — never fires
   in Meridian and fires on every neighbour a second world places, so a rule that lit every district
   would not be the same game for both packs. */
const MARKS={
  work:{c:"#E0662B",sh:"disc"},    /* somebody here has work for you — the street's own ❗, on the plan */
  host:{c:"#E8B94A",sh:"diamond"}, /* the host of this room still has a question for you.
    #E0A430 shipped first and was wrong by this project's own floor: luma 168.7 against work's 131.8
    is Δ37, under 40, so in greyscale the two marks leaned on their shapes alone. #E8B94A is 186.4 —
    Δ54.6 from work and Δ46.7 from the plan's own paper, clear both ways (Pili's rule, measured). */
  read:{c:"#F2E6C6",sh:"card"}     /* something to read — the cream card the rooms already draw */
};
/* WHERE YOU ARE GOING HAS A COLOUR OF ITS OWN (2026-11-07). The chosen destination's flag, the ring of the disc it
   stands in and the soft field round it were #7A3FE0, the ◉'s own violet, and its pole a darker violet: on the paper
   "going there" said "here", and in black and white the two were one mark. They are a sky blue now, which no tile on
   the plan is drawn in, and the ◉'s violet is the ◉'s alone. Measured as the marks above are, in Rec.601 luma: the
   flag, the ring and the field (#55AEF2) are 155.1, Δ56.1 from the ◉'s violet (99.0) and Δ78.0 from the paper
   (233.1); the flag's lit edge, white at .34 over it, is 189.1, still Δ44.0 from the paper; the pole (#12355A) is
   46.8, Δ52.2 from the violet and dark on the paper, the way a pole is. Its SHAPE is what tells it from the marks it
   may stand beside, work (131.8) and host (186.4): a pennant on a pole, never a person or a speech bubble. */
const DESTMARK={c:"#55AEF2",field:"rgba(85,174,242,.16)",pole:"#12355A"};
/* THE PAPER'S TOP MARGIN, in canvas pixels (2026-11-07). 0: the plan's top row is the canvas's top edge, so the ring
   round a door on that row (the office every game starts in has its door there) is cut by the edge, and a flag on that
   row hangs below its door instead of flying off the paper. It is one setting so that a strip of paper above the top
   row can be added by changing this number and nothing else: about 6 makes room for the ring, about 14 for a flag above
   a top-row door too. The canvas grows by it, the paper and its folds run up into it, everything on the plan moves down
   by it, a flag flies above its door wherever it fits under it, and a click is read with it. Every map would then move
   down by that much, which is a change to every map. */
const PLANTOP=0;
const markKinds=()=>((typeof MAPMARK!=="undefined"&&Array.isArray(MAPMARK))?MAPMARK:[]).filter(k=>MARKS[k]);
function markOf(n){ /* one person, one kind, in the order the pack declared */
  const K=markKinds();if(!K.length||!n)return null;
  const has={work:pendingAt(n)!==undefined,host:roomPending(n),read:!!n.doc};
  return K.find(k=>has[k])||null;}
/* Every mark the plan can carry: the people standing on the world it draws, and the anchor of
   every other world somebody is waiting in. Several worlds share an anchor — pa, li and ex all
   stand at 29,1 — so an anchor carries ONE mark and remembers every world folded into it. */
/* A MARK CARRIES TWO PLACES AND THEY ARE NOT THE SAME NUMBER.
     · `x,y,w` — where the thing actually IS, in its own world. `destAim()` reads these and the
       street arrow points at them, so they must never be paper coordinates.
     · `gx,gy` — where it is DRAWN on the plan. The plan is paper and the paper has panels on it.
   They were identical while the plan drew one world at 0,0, which is why one field did both jobs
   and why the day a second panel appeared was the day the arrow would have started lying. */
/* ---------- WHERE A WORLD IS, ON THE PLAN (the owner on item 5: a map implies it) ----------
   Asked whether an interior belongs on a street map at all, that was his whole answer, and he is
   right: a map that cannot say where a place is is a picture of a street.

   A world is somewhere on the plan for one of three reasons, in this order:
     · the plan DRAWS it (TOWNPLAN gives it a panel and an offset);
     · a door leads into it from somewhere already placed — so an interior sits at its own address,
       which is exactly how a real map shows a shop. FOLLOWED RECURSIVELY, which is the part that was
       missing: `f2` is reachable only from `hq`, and `hq` is not drawn, so one hop found nothing and
       the pack had to write the answer down by hand;
     · the pack names a spot itself (MAPDOT) — for a place with no door at all. The park is the only
       one in this city: you reach it on a leash, not through a door, and no derivation can ever
       find it.
   MEASURED when this was written: every single hand-typed MAPDOT — hq, f2, lo, me, lc, ta, no —
   agreed exactly with what the doors already said, so all seven were copies of a fact the map
   already had. Five more worlds (pa, li, casa-w, caseta, barberia) were derivable and had no dot at
   all. A guard now holds a declared dot to the derived one, because the failure mode of a written-
   down copy is that the door moves and the copy does not.

   THE NEAREST DOOR, NOT THE FIRST ONE FOUND (2026-11-06). The walk was depth-first: it took the first
   door it met, world by world in the order they are declared, and the first door met is not the
   nearest one. A room with its own door on the street could be reached sooner round the back,
   through a neighbour's stairs, and was then shown on the neighbour's door. So the walk now goes
   OUTWARD from the streets the plan draws, one door at a time, and a world takes its place from the
   first ring of doors that reaches it: the fewest doors between it and a drawn street wins. Two doors
   equally near: the one in the world the pack declares first, and in one world its first door — so a
   tie is settled by the order the pack already writes, never by the way a search happened to turn.
   A spot the pack wrote down (MAPDOT) answers only for a world no door can place, and a world behind
   it shares it, as a room behind a building shares the building's door. The middle argument was the
   old walk's memory of where it had been; it is ignored, so `planPlace(id,null,true)` still means
   "the doors only". */
function planPlace(id,_,pure){ /* pure: the doors ONLY, with the pack's own declarations ignored — how a guard asks whether a written-down spot is a copy or the only thing holding a world on the map */
  const ids=Object.keys(WORLDS),at={},doors={};
  planPanels().forEach(p2=>{at[p2.world]={gx:p2.ox,gy:p2.oy,x:0,y:0,via:"drawn",panel:true};});
  if(at[id])return at[id];
  ids.forEach(k=>{doors[k]=typeof portalsOf==="function"?portalsOf(k):[];});
  /* one ring of doors at a time: each world not yet placed takes its place from the first world of
     the last ring, in the pack's own order, that has a door into it */
  const spread=ring=>{
    while(ring.length){
      const from=ids.filter(k=>ring.includes(k)),next=[];
      ids.forEach(to=>{if(at[to])return;
        for(const f of from){
          const d=doors[f].find(q=>q.p&&q.p.to===to);if(!d)continue;
          const home=at[f];
          /* A DOT HAS NO INSIDE. Adding the door's tile to a host that is DRAWN is right — the host's
             ox,oy is a panel origin and the door sits at a place on that paper. Adding it to a host
             that is itself only a dot is nonsense, and the first draft did exactly that: `f2` is
             reached from hq(14,14), hq is a dot at (14,0), and f2 landed at (28,14) — a spot on the
             street with no building under it. A world behind a world shares its address, which is also
             true of the thing being modelled: the second floor of the office IS the office. */
          at[to]=home.panel?{gx:d.x+home.gx,gy:d.y+home.gy,x:d.x,y:d.y,via:f,panel:false}
                           :{gx:home.gx,gy:home.gy,x:home.x,y:home.y,via:f+" (behind it)",panel:false};
          next.push(to);return;}});
      ring=next;}};
  spread(ids.filter(k=>at[k]));
  if(at[id]||pure)return at[id]||null;
  const M=(typeof MAPDOT!=="undefined"?MAPDOT:{}),seeds=[];
  ids.forEach(k=>{if(at[k]||!M[k])return;
    at[k]={gx:M[k][0],gy:M[k][1],x:M[k][0],y:M[k][1],via:"declared",panel:false};seeds.push(k);});
  spread(seeds);
  return at[id]||null;}
function planMarks(){
  const K=markKinds();if(!K.length)return[];
  const M=(typeof MAPDOT!=="undefined"?MAPDOT:{}),out=[],at={},panels=planPanels();
  const drawn={};panels.forEach(p2=>{drawn[p2.world]=p2;});
  /* 1 · anybody standing on a world the plan actually draws is drawn where they stand */
  panels.forEach(p2=>{((WORLDS[p2.world]||{}).npcs||[]).forEach(n=>{const k=markOf(n);
    if(k)out.push({x:n.x,y:n.y,gx:n.x+p2.ox,gy:n.y+p2.oy,k:k,w:p2.world,ws:[p2.world],who:n.npc});});});
  /* 2 · every other world is an ANCHOR on somebody else's paper: the pack's MAPDOT if it names
         one, else the door that leads there from a world the plan draws — which is how La Espiga
         and Velázquez find their place on Calle Dos without a pack having to write the offset
         down twice and keep the two copies agreeing. */
  Object.keys(WORLDS).forEach(id=>{
    if(drawn[id]||!WORLDS[id])return;
    let best=null;
    (WORLDS[id].npcs||[]).forEach(n=>{const k=markOf(n);
      if(k&&(!best||K.indexOf(k)<K.indexOf(best)))best=k;});
    if(!best)return;
    const at2=planPlace(id);if(!at2)return;             /* one reader now: doors first, the pack's own spot only where no door can say */
    const gx=at2.gx,gy=at2.gy,wx=at2.x,wy=at2.y;
    const key=gx+","+gy,e=at[key];
    if(e){e.ws.push(id);if(K.indexOf(best)<K.indexOf(e.k))e.k=best;return;}
    at[key]={x:wx,y:wy,gx,gy,k:best,w:id,ws:[id]};out.push(at[key]);});
  return out;}
function drawMark(g,cx,cy,k,r){ /* ONE painter, two surfaces: the plan and its own legend, so a
                                   swatch can never drift from the mark it explains */
  const m=MARKS[k];if(!m)return;
  /* IT SITS ON THE PAPER. A shape with no shadow at this size is a stain on the map; one soft
     ellipse under it and it is a pin somebody put there — the cheapest thing in the whole light
     model and the one that does the most (docs/BEAUTIFY.md, 2026-09-15). */
  g.save();g.fillStyle="rgba(58,44,20,.26)";
  g.beginPath();g.ellipse(cx+r*0.16,cy+r*0.62,r*0.92,r*0.38,0,0,7);g.fill();g.restore();
  /* ---- A MARK SAYS WHAT IT IS, AND AT NINE PIXELS THAT MEANS SILHOUETTE ----
     The owner called the squares and dots for people useless and asked for marks that say
     what things are. He is right, and the arithmetic says why: `r` is `s*0.45` on a ten
     pixel tile, so `work` was a nine-pixel disc carrying an exclamation mark ONE AND A HALF PIXELS
     wide. Nothing was ever going to be legible inside it. Two of the three were the same idea —
     a coloured blob with a tiny tick — separated by a shape nobody could name.
     So the interior detail is gone and the OUTLINE carries the meaning, which is the only thing
     that survives at this size: somebody to see is a PERSON, somebody with a question is a SPEECH
     BUBBLE, something to read is a CARD. Three silhouettes you could tell apart in a thumbnail, in
     greyscale, or with the colour knocked out — which is the repo's own rule (`el-mapa` §7: colour
     never alone, every colour also differs in shape) finally being worth something.
     The colours are untouched: they were measured to Δ40 luma and that work still holds. */
  g.save();g.lineWidth=Math.max(1.2,r*0.30);g.strokeStyle="#FFF9EC";  /* a pale keyline, so it reads on paper OR on a dark building */
  g.fillStyle=m.c;
  const path=()=>{
    g.beginPath();
    if(m.sh==="disc"){                                  /* A PERSON: head and shoulders */
      g.arc(cx,cy-r*0.42,r*0.46,0,7);g.closePath();
      g.moveTo(cx-r*0.82,cy+r*1.02);
      g.quadraticCurveTo(cx-r*0.78,cy+r*0.1,cx,cy+r*0.1);
      g.quadraticCurveTo(cx+r*0.78,cy+r*0.1,cx+r*0.82,cy+r*1.02);
      g.closePath();
    }else if(m.sh==="diamond"){                         /* A SPEECH BUBBLE: somebody is asking you something */
      const w=r*1.9,h=r*1.45,x0=cx-w/2,y0=cy-h/2-r*0.16,rr=r*0.42;
      if(g.roundRect)g.roundRect(x0,y0,w,h,rr);else g.rect(x0,y0,w,h);
      g.moveTo(cx-r*0.46,y0+h);g.lineTo(cx-r*0.1,y0+h+r*0.78);g.lineTo(cx+r*0.28,y0+h);g.closePath();
    }else{                                              /* A CARD: a page with a folded corner */
      const w=r*1.7,h=r*2.0,x0=cx-w/2,y0=cy-h/2,f=r*0.55;
      g.moveTo(x0,y0);g.lineTo(x0+w-f,y0);g.lineTo(x0+w,y0+f);g.lineTo(x0+w,y0+h);
      g.lineTo(x0,y0+h);g.closePath();
    }
  };
  path();g.stroke();                                    /* the pale outline goes UNDER the fill, so it is a halo */
  path();g.fill();
  g.lineWidth=Math.max(0.8,r*0.16);g.strokeStyle="rgba(43,37,54,.75)";
  path();g.stroke();                                    /* and a dark keyline inside it: legible on cream paper too */
  if(m.sh==="card"){                                    /* two ruled lines, which is what makes a card a PAGE */
    g.strokeStyle="rgba(43,37,54,.45)";g.lineWidth=Math.max(0.7,r*0.14);
    [-0.18,0.28].forEach(f=>{g.beginPath();g.moveTo(cx-r*0.5,cy+r*f);g.lineTo(cx+r*0.5,cy+r*f);g.stroke();});}
  g.restore();}
let mapDest=null; /* {w,x,y} — ONE at a time, and never saved. A destination is what you are doing
                     right now; a saved one is the list A3 bans, wearing a compass. */
/* WHERE YOU ARE GOING IS DRAWN, on the paper, in canvas pixels at s a tile: the centre of the disc it stands in, the
   disc's radius, and which way its flag flies (U=1 above its door; U=-1 below a door on the paper's top row, which has
   no room above it, so where you are going is never off the map). drawPlanMarks draws it from here and a tap is held
   against it here (destTapped), so the spot a finger clears is the spot the eye sees. */
function destSpot(s){
  const cx=(mapDest.gx===undefined?mapDest.x:mapDest.gx)*s+s/2,cy=(mapDest.gy===undefined?mapDest.y:mapDest.gy)*s+s/2,R=s*0.86;
  return {cx,cy,R,U:(cy+PLANTOP-R*2.1<0)?-1:1};}
/* the destination where the zoom draws it: its place moved by Z, its size as at zoom 1, its flag below it where above would
   leave the frame; with no Z, destSpot itself */
function destSpotZ(s,Z){
  const d=destSpot(s);if(!Z)return d;
  const [cx,cy]=Z(d.cx,d.cy);return {cx,cy,R:d.R,U:(cy-d.R*2.1<0)?-1:1};}
function drawPlanMarks(g2,s,Z){   /* Z: where the zoom puts a place on the plan (grep "A WORLD'S OWN DRAWING OF ITS MAP"); none, where it is */
  /* while one mark is chosen the others step back, because "this one" is only visible against
     "not those" — the half of legibility that is always left out (owner, 2026-09-16) */
  const chosen=mapDest?(mapDest.gx+","+mapDest.gy):null;
  planMarks().forEach(m=>{const here=chosen===(m.gx+","+m.gy);
    if(here)return;                                     /* the chosen one is drawn last, on its flag */
    g2.save();if(chosen)g2.globalAlpha=0.38;
    const [mx,my]=Z?Z(m.gx*s+s/2,m.gy*s+s/2):[m.gx*s+s/2,m.gy*s+s/2];
    drawMark(g2,mx,my,m.k,s*0.56);                      /* gx,gy: this is paper */
    g2.restore();});
  if(!mapDest)return;
  /* the ring is the destination HE chose. Nothing here nominates a "next" — that was the one call
     the plan left open and his hybrid answered it (el-mapa §7.3). */
  /* ---- AND YOU CAN SEE THAT YOU TAPPED IT (owner, 2026-09-16) ----
     The map said to tap a mark and did not show that one was tapped. He was right twice over. The
     confirmation was a TWO-PIXEL RING in #7A3FE0 — which is the same purple as the you-are-here
     dot, so on the one occasion it did catch the eye it said "here" rather than "going there", and
     the only other feedback was a caption under the canvas he was not looking at.
     A tap now answers on the map itself, in three ways that survive a small screen: the chosen mark
     stands on a FLAG whose pole reaches the ground, it sits in a filled disc so it separates from
     the paper whatever is behind it, and every other mark on the plan is dimmed. The last one is
     the cheap half of legibility and the half that is always forgotten — "this one" is only ever
     visible against "not those". */
  const {cx,cy,R,U}=destSpotZ(s,Z);    /* on the top row its flag hangs below the door; everywhere else it flies above, as it did */
  g2.save();
  g2.fillStyle=DESTMARK.field;                               /* a soft field, so the eye lands here first */
  g2.beginPath();g2.arc(cx,cy,R*1.5,0,7);g2.fill();
  g2.strokeStyle="rgba(58,44,20,.30)";g2.lineWidth=Math.max(2,s*0.22);  /* the pole, and its shadow */
  g2.beginPath();g2.moveTo(cx+1,cy+1);g2.lineTo(cx+1,cy-U*R*2.1+1);g2.stroke();
  g2.strokeStyle=DESTMARK.pole;g2.lineWidth=Math.max(1.4,s*0.16);
  g2.beginPath();g2.moveTo(cx,cy);g2.lineTo(cx,cy-U*R*2.1);g2.stroke();
  g2.fillStyle=DESTMARK.c;                                    /* the flag itself */
  g2.beginPath();g2.moveTo(cx,cy-U*R*2.1);g2.lineTo(cx+R*1.5,cy-U*R*1.72);
  g2.lineTo(cx,cy-U*R*1.34);g2.closePath();g2.fill();
  g2.fillStyle="rgba(255,255,255,.34)";
  g2.beginPath();g2.moveTo(cx,cy-U*R*2.1);g2.lineTo(cx+R*1.5,cy-U*R*1.72);g2.lineTo(cx,cy-U*R*1.9);g2.closePath();g2.fill();
  g2.fillStyle="#F4F1EA";                                     /* the disc the mark stands in */
  g2.beginPath();g2.arc(cx,cy,R,0,7);g2.fill();
  g2.lineWidth=Math.max(2,s*0.22);g2.strokeStyle=DESTMARK.c;
  g2.beginPath();g2.arc(cx,cy,R,0,7);g2.stroke();
  g2.restore();
  drawMark(g2,cx,cy,mapDest.k||((planMarks().find(m=>m.gx===mapDest.gx&&m.gy===mapDest.gy)||{}).k),s*0.56);}
/* The legend is REAL TEXT under the plan, built here rather than in the shell so a pack gets it
   without touching its own index.html. The line it stands beside is drawn at 8 canvas pixels —
   about 7.5 CSS px on a phone — the size at which a key is too hard to read. */
/* ---- THE LEGEND OPENS ITSELF ONCE, THEN GETS OUT OF THE WAY ----
   Owner, 2026-09-15, choosing between three: the key is open the FIRST time you see the plan and
   collapses to an `i` after that, and what you leave it as is what you get next time.
   The reason that shape and not "always open" is the phone: the plan is already the tightest thing
   in the game at 390px, and a key that is permanently three rows tall is three rows the map does
   not have. The reason it is not "behind an `i` from the start" is his own point — colours are hard
   to read without a legend — which is about the FIRST time, and a key you have to discover
   is no key at all on the one occasion it was needed. */
let legOpen=null;
function legSeen(){
  if(legOpen===null){let v=null;try{v=localStorage.getItem(SK("leg"));}catch(e){}
    legOpen=(v===null)?true:(v==="1");}                 /* never seen it → it opens itself */
  return legOpen;}
function legSet(v){legOpen=!!v;mqStore(SK("leg"),v?"1":"0");}
function mapLegend(){
  const host=$("mapNote");if(!host||!markKinds().length)return; /* a pack that declares no kinds
    gets no legend and no element: that pack's plan is the same object it was yesterday */
  let box=$("mapLeg");
  if(!box){box=document.createElement("div");box.id="mapLeg";
    box.style.cssText="display:flex;flex-wrap:wrap;gap:8px 14px;margin:8px 0 0;align-items:center;font-size:.8rem;";
    host.parentNode.insertBefore(box,host);}
  /* IN THE ORDER THE PACK DECLARED THEM, not the order they happen to stand on the street. The
     first render read "has a question about this room" above "has work for you" because a host
     happened to be nearer the top of the map that minute — so the key re-ordered itself between
     openings, which is the one thing a key may never do. */
  const seen={},K=markKinds();
  planMarks().forEach(m=>{seen[m.k]=1;});
  const drawn=K.filter(k=>seen[k]);
  const t=(T().plan||{});
  box.innerHTML="";box.hidden=!drawn.length;
  if(!drawn.length)return;
  const open=legSeen();
  const tog=document.createElement("button");tog.id="mapLegTog";tog.type="button";
  tog.textContent=open?"i\u00A0\u2715":"i";
  tog.setAttribute("aria-expanded",open?"true":"false");
  tog.setAttribute("aria-label",t.key||uiDef("plan","key"));
  tog.style.cssText="flex:0 0 auto;min-width:26px;height:26px;border-radius:999px;cursor:pointer;"+
    "border:1.5px solid var(--line,#C9C3B4);background:var(--bg,#F2F1EA);color:inherit;"+
    "font:600 12px/1 ui-monospace,monospace;padding:0 7px;";
  tog.addEventListener("click",()=>{legSet(!legSeen());mapLegend();});
  box.appendChild(tog);
  if(!open){                                            /* collapsed: the key is one button */
    const hint=document.createElement("span");
    hint.style.cssText="opacity:.62;font-size:.75rem;";
    hint.textContent=t.key||uiDef("plan","key");box.appendChild(hint);return;}
  drawn.forEach(k=>{
    const row=document.createElement("span");row.setAttribute("data-kind",k);
    row.style.cssText="display:inline-flex;align-items:center;gap:6px;";
    const cv=document.createElement("canvas");cv.width=20;cv.height=20;cv.style.cssText="width:20px;height:20px;";
    drawMark(cv.getContext("2d"),10,10,k,6);
    row.appendChild(cv);row.appendChild(document.createTextNode(t[k]||k));
    box.appendChild(row);});}
/* ---- A TAP ON WHERE YOU ARE GOING CLEARS IT, BEFORE ANYTHING UNDER IT (2026-11-07) ----
   The line under the map says to tap the destination again to clear it, and that was true only of a mark chosen by a
   tap: the picker cleared a destination only when the nearest mark was that very place, and a person "Somewhere to go"
   picks keeps where they stand while their flag stands on their building's door. So a tap on that flag did nothing on a
   bare door, and on a door with a mark of its own chose the building instead, a place nobody picked. A tap on the disc
   the destination stands in, or on its pole and flag, as they are drawn (destSpot, a pixel and a half of slack round
   them), now clears it first; a second tap there then chooses whatever mark is under it. A tap anywhere else is read
   as it always was. X,Y: the point on the paper, in canvas pixels at 10 a tile. */
function destTapped(X,Y){
  const Z=planView.on?(x,y)=>[planView.tx+planView.z*x,planView.ty+planView.z*y]:null;if(Z)[X,Y]=Z(X,Y);   /* zoomed: where it is drawn */
  const s=10,{cx,cy,R,U}=destSpotZ(s,Z),k=1.5,yA=cy-U*R*2.1,yB=cy-U*R*1.34;
  if(Math.hypot(X-cx,Y-cy)<=R+Math.max(2,s*0.22)/2+k)return true;                                /* the disc, and its edge */
  if(Math.abs(X-cx)<=Math.max(1.4,s*0.16)/2+1+k&&Y>=Math.min(cy,yA)-k&&Y<=Math.max(cy,yA)+k)return true;   /* the pole */
  return X>=cx-k&&X<=cx+R*1.5+k&&Y>=Math.min(yA,yB)-k&&Y<=Math.max(yA,yB)+k;}                   /* the flag */
function mapPick(tx,ty){ /* tile coords, fractional — it is a finger, not a cursor */
  if(mapDest&&destTapped(tx*10,ty*10)){mapDest=null;drawTown();setWorldTag();mapNoteSet();return true;}
  let best=null,bd=1e9;
  /* the finger is on PAPER, so the hit test is against gx,gy — and what gets STORED is the
     world position, because that is what the street arrow will be pointed at */
  planMarks().forEach(m=>{const dx=m.gx+0.5-tx,dy=m.gy+0.5-ty,d=dx*dx+dy*dy;if(d<bd){bd=d;best=m;}});
  if(!best||bd>9)return false;  /* three tiles ≈ 30 canvas px ≈ a fingertip; a miss changes nothing */
  mapDest=(mapDest&&mapDest.w===best.w&&mapDest.x===best.x&&mapDest.y===best.y)
    ?null:{w:best.w,x:best.x,y:best.y,gx:best.gx,gy:best.gy,who:best.who||null};
  drawTown();setWorldTag();
  const t=(T().plan||{});
  mapNoteSet();
  return true;}
/* The bearing: a DIRECTION, never a lit path — Elden Ring's Guidance of Grace is the shape of it
   (el-mapa §7.3, and the sweep's sources). If the place is on this world, point at it; if it is
   behind a door on this world, point at the door; otherwise it is a tram ride and the tag says so. */
const BEARS=["↑","↗","→","↘","↓","↙","←","↖"];
/* What to call the place you are heading for. A mark standing on the world you can SEE is a
   person, and "Meridian Street" is not what you would call him when you are already standing on
   Meridian Street — the first render of this said exactly that, and looked ridiculous. */
function destName(){
  if(!mapDest)return "";
  return (mapDest.who&&npcName(mapDest.who))||(T().locs||{})[mapDest.w]||"";}
/* WHERE TO POINT, computed ONCE and read by both surfaces — the tag under the plan and the arrow
   in the street. Two copies of this arithmetic is how one of them ends up pointing somewhere the
   other does not, and the whole value of a bearing is that it does not lie. */
function destAim(){
  if(!mapDest)return null;
  if(mapDest.w===world){
    if(Math.abs(mapDest.x-px)<=1&&Math.abs(mapDest.y-py)<=1)return {mode:"here"};
    return {mode:"go",tx:mapDest.x,ty:mapDest.y};}
  let bd=1e9,tx=null,ty=null;
  portalsOf(world).forEach(p=>{if(!p.p||p.p.to!==mapDest.w)return;
    const dx=p.x-px,dy=p.y-py,d=dx*dx+dy*dy;if(d<bd){bd=d;tx=p.x;ty=p.y;}});
  if(tx!==null)return {mode:"door",tx,ty};
  /* no door on this world leads there, so it is a tram ride — and the tram STOP is a place you can
     be pointed at. Pointing at nothing and saying "take the tram" is the answer that leaves you
     standing where you were. */
  const w=CW();let sd=1e9,sx2=null,sy2=null;
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){
    if(((TILES[w.rows[y][x]]||{}).kind)!=="transit")continue;
    const dx=x-px,dy=y-py,d=dx*dx+dy*dy;if(d<sd){sd=d;sx2=x;sy2=y;}}
  return sx2===null?{mode:"ride"}:{mode:"tram",tx:sx2,ty:sy2};}
const aimAngle=a=>Math.atan2(a.tx-px,-(a.ty-py));   /* radians clockwise from world north */
function destBearing(){
  if(!mapDest)return "";
  const name=destName(),a=destAim();
  if(!a)return "";
  if(a.mode==="ride")return "  ·  🚋 "+name;
  if(a.mode==="here")return "  ·  ◉ "+name;
  const i=((Math.round(aimAngle(a)/(Math.PI/4))%8)+8)%8;
  return "  ·  "+BEARS[i]+" "+name;}
/* ---- AND THE SAME BEARING IN THE STREET (the owner chose bearing option 2) ----
   He chose the option the crew advised against, and the crew's objection was about CORNER MINIMAPS
   — a second screen you read instead of the place. This is one arrow on a destination YOU picked,
   it exists only while you have picked one, and it is gone the moment you arrive.
   IT IS DOM, NOT CANVAS, and that is the whole reason it works in all four cameras: the 3D view
   renders to its own WebGL canvas, so anything painted into the 2D context is simply not there in
   3D. A pill inside .viewport (which is already position:relative) sits over whichever canvas is
   showing. The engine builds it, like mapLegend, so no pack edits its own index.html.
   The arrowhead is a CSS triangle and not a glyph — today's lesson from the quest marker, which
   spent its whole life being painted by the device's emoji font in a colour nobody chose. */
/* ---- AND IT IS THE PLAYER'S TO TURN ON (2026-11-06) ----
   The arrow over the street is off until the player turns it on, with a switch in the map. A new
   player and an old save start the same way, off, because no device has kept a setting for it yet;
   nothing is migrated. The place line above the game keeps its "→ name" either way: the switch turns
   off the arrow at the screen's edge, nothing else.
   Kept the way the legend is kept, on this device and under this game's own prefix: "1" is on, and
   anything else — no key, another value, storage that cannot be read — is off. It is read once, and
   written only when the switch is pressed, never on opening the map, choosing somewhere or closing
   it, so the map keeps nothing a player did not choose. A browser that refuses to keep it (a private
   window, a full device) still honours the press for the rest of the visit. */
let bearPref=null;
function bearOn(){
  if(bearPref===null){let v=null;try{v=localStorage.getItem(SK("bearing"));}catch(e){}
    bearPref=(v==="1");}
  return bearPref;}
function bearSet(v){bearPref=!!v;mqStore(SK("bearing"),v?"1":"0");}
/* THE SWITCH SITS IN THE MAP'S TITLE ROW, because that is in view the moment the map opens, on a phone
   and on a laptop: the foot of the box scrolls, with Close stuck to it. The title and the switch share
   one line where both fit; where they do not (Spanish on a phone), the switch goes whole onto a line of
   its own under the title, so the title is never broken by it and no word of it is cut. The engine
   builds it, as it builds the legend and "Somewhere to go", so no shell's own page changes: the title
   is moved into a row of the engine's making, once. A real button, role="switch" with aria-checked,
   44 px tall, reading "<name> · <state>". A pack names it in its plan words (arrow, arrowOn,
   arrowOff); a pack that names nothing gets the same words in its player's language, chosen the way
   the caption under the plan chooses its own, never English alone. */
/* ---- ON LOOKS ON, AND ITS NAME IS SAID ONCE (2026-11-07) ----
   On and off wore the same fill, so the only difference was one word at its end; on, it wears the fill a chosen
   settings row wears now (the accent), and its word for the state stays. Its words were its name too, so a screen
   reader heard "<name> · On, switch, on": the state twice, and a name that changed with it. The state word is now
   hidden from a screen reader, which hears the state from aria-checked, and the name is the same either way. Its
   words are one item of the flex box the button is, so the space before the state is kept. */
function mapArrowBtn(){
  const title=$("mapTitle");if(!title||!title.parentNode)return;
  let head=$("mapHead"),b=$("mapArrow"),hint=$("mapArrowHint");
  if(!head){head=document.createElement("div");head.id="mapHead";
    head.style.cssText="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin:0 0 12px;";
    title.parentNode.insertBefore(head,title);head.appendChild(title);title.style.margin="0";}
  if(!b){b=document.createElement("button");b.id="mapArrow";b.type="button";b.setAttribute("role","switch");
    b.style.cssText="flex:0 0 auto;max-width:100%;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;"+
      "min-height:44px;padding:4px 14px;border-radius:999px;border:1.5px solid var(--line,#C9C3B4);background:var(--bg,#F2F1EA);"+
      "color:inherit;font-family:inherit;font-weight:600;font-size:.8rem;line-height:1.2;text-align:center;cursor:pointer;";
    const words=document.createElement("span"),nm=document.createElement("span"),st=document.createElement("span");
    nm.id="mapArrowName";st.id="mapArrowState";st.setAttribute("aria-hidden","true");
    words.appendChild(nm);words.appendChild(st);b.appendChild(words);
    b.addEventListener("click",()=>{bearSet(!bearOn());mapArrowBtn();});
    head.appendChild(b);}
  if(!hint){hint=document.createElement("p");hint.id="mapArrowHint";
    hint.style.cssText="flex:1 0 100%;margin:0;font-size:.75rem;line-height:1.3;color:var(--muted,currentColor);";
    head.appendChild(hint);}
  const t=(T().plan||{}),on=bearOn();
  $("mapArrowName").textContent=t.arrow||uiDef("plan","arrow");
  $("mapArrowState").textContent=" · "+(on?(t.arrowOn||uiDef("plan","arrowOn")):(t.arrowOff||uiDef("plan","arrowOff")));
  b.setAttribute("aria-checked",on?"true":"false");
  b.style.background=on?"var(--accent,#7A3FE0)":"var(--bg,#F2F1EA)";
  b.style.borderColor=on?"var(--accent,#7A3FE0)":"var(--line,#C9C3B4)";
  b.style.color=on?"var(--accent-ink,#FFFFFF)":"inherit";
  hint.textContent=t.arrowHint||uiDef("plan","arrowHint");
  mapArrowHint();
  mapAtTop(()=>{mapHeadFit();mapLineFit();});}
/* ---- AND UNDER IT, WHEN THE ARROW SHOWS (2026-11-07) ----
   Switched on with nowhere chosen, the arrow has nothing to point at, so pressing the switch seemed to do nothing. A
   line under the switch says why: the arrow shows only once you have a destination. It is shown while the switch is on
   and nothing is chosen, and never inside the switch. While the switch is on its room is kept even when the line is
   hidden, so choosing or clearing a destination never moves the plan under a finger; only turning the switch on or off
   makes or gives back that room. A pack names the words in its plan words (arrowHint); a pack that names none gets the
   engine's in its player's language, as the switch's own words. */
function mapArrowHint(){
  const h=$("mapArrowHint");if(!h)return;
  h.style.display=bearOn()?"":"none";
  h.style.visibility=mapDest?"hidden":"";}
/* ---- THE SWITCH DOES NOT MAKE THE BOX TALLER, AND THE MAP OPENS AT ITS TOP (2026-11-06) ----
   Beside the title, the switch's 44 px made the title row 22 px taller than the title, and the plan, the line under it
   and "Somewhere to go" went down by as much: on a laptop the line that says how to choose a destination went under
   Close. So where the two share a line the row keeps the title's own height, and the switch keeps its whole 44 px
   target, reaching into the box's padding above the row and the gap below it: vertical margins take the difference,
   never more than that room. Where it takes a line of its own it adds its own height, as it always has, and touches
   neither the title nor the plan. Measured once the box is shown, and again whenever the switch's words or the window
   change, because a hidden box has no size to measure. */
/* AND THE LINE UNDER IT (2026-11-07) starts two pixels under the switch's foot, under its right end where it sits beside
   the title and under its left end where it has a line of its own. Its room comes out of the plan's height wherever the
   shell caps that height, so the box is no taller with the switch on, and on a laptop the line under the plan that says
   how to choose a destination stays in view as the map opens; where the plan is not capped (a phone held upright) the
   box grows by the line instead, and has room to. */
function mapHeadFit(){
  const b=$("mapArrow"),title=$("mapTitle"),head=$("mapHead");if(!b||!title||!head)return;
  const hint=$("mapArrowHint"),cv=$("mapcv");
  b.style.marginTop=b.style.marginBottom="";
  if(hint)hint.style.marginTop="0px";   /* zero, never "": an empty margin is a paragraph's own 1em, which the fit below would replace */
  if(cv)cv.style.maxHeight="";
  const t=title.getBoundingClientRect(),r=b.getBoundingClientRect();
  if(!t.height||!r.height)return;                                  /* hidden: a hidden box has no size to measure */
  const beside=r.top<t.bottom-0.5,extra=r.height-t.height;         /* or the switch has a line of its own */
  if(beside&&extra>0){
    const box=head.parentNode,room=(e,k)=>parseFloat(getComputedStyle(e)[k])||0;
    const below=Math.min(extra/2,room(head,"marginBottom"));
    const above=Math.min(extra-below,box&&box.firstElementChild===head?room(box,"paddingTop"):0);
    b.style.marginTop=(-above)+"px";b.style.marginBottom=(-below)+"px";}
  if(!hint||hint.style.display==="none")return;
  hint.style.textAlign=beside?"right":"left";
  hint.style.marginTop=(b.getBoundingClientRect().bottom+2-hint.getBoundingClientRect().top)+"px";
  if(!cv)return;
  const y1=cv.getBoundingClientRect().top;hint.style.display="none";
  const y0=cv.getBoundingClientRect().top;hint.style.display="";
  const cap=parseFloat(getComputedStyle(cv).maxHeight),room2=y1-y0;
  if(room2>0&&isFinite(cap))cv.style.maxHeight=Math.max(0,cap-room2)+"px";}
/* ---- AND THE LINE UNDER THE PLAN OPENS CLEAR OF CLOSE (2026-11-08) ----
   The line that says how to choose a destination sits just above Close, which rides the foot of the box and casts a soft
   shadow upward over whatever scrolls under it. On a laptop that shadow faded the line's words to 3.3:1, on a tablet held
   sideways Close covered half of it, and on a short phone held upright, with the edge arrow on (in Spanish with it off too),
   it lay under Close. So as the map opens, and again whenever the window changes size or the edge arrow is switched while it
   is open, wherever the line would open under Close the plan is drawn smaller by just the room the line needs: clear of
   Close's shadow on a tablet or a laptop, and clear of Close itself on a phone held upright, where the shadow may still lie
   on the line. How far the shadow reaches is read from Close's own shadow, so a shell that casts another decides by its own.
   A phone held sideways is left as it was: there the line opens below the foot of the box, a scroll away, and bringing it up
   would take a third of the plan. Where the line already has its room nothing changes. The line is measured as the map
   says it with nothing chosen, as it opens; choosing a destination moves nothing. */
const MAPPHONE=600;   /* a phone: the screen's shorter side is under this many CSS px. Every tablet and laptop is wider */
function mapLineFit(){
  const cv=$("mapcv");if(!cv)return;
  const r=cv.getBoundingClientRect();if(!r.height)return;   /* a plan the box does not show: a window of a pack's own asks mapLineNeed itself */
  const need=mapLineNeed();if(need>0)cv.style.maxHeight=Math.max(0,r.height-need)+"px";}
/* how many px the plan must give up for the line to open clear (0 where it has its room, and on a phone held sideways),
   read where the line is now: the map open, its box at its top */
function mapLineNeed(){
  const ov=$("mapov"),n=$("mapNote"),c=$("mapClose");if(!ov||ov.hidden||!n||!c)return 0;
  const W=innerWidth,H=innerHeight,phone=Math.min(screen.width||W,screen.height||H)<MAPPHONE;   /* the screen's, not the window's: a laptop's window can be short */
  if(phone&&W>H)return 0;
  const cr=c.getBoundingClientRect();if(!cr.height)return 0;
  const keep=mapDest,was=n.textContent;mapDest=null;mapNoteSet();
  const rg=document.createRange();rg.selectNodeContents(n);
  const rs=[...rg.getClientRects()].filter(q=>q.height>0),foot=rs.length&&n.textContent.trim()?Math.max(...rs.map(q=>q.bottom)):null;
  mapDest=keep;n.textContent=was;mapArrowHint();
  return foot===null?0:Math.max(0,Math.ceil(foot-(cr.top-(phone?0:mapShadowReach(c)))));}
function mapShadowReach(c){   /* how far above Close its shadow reaches: from the shadow's own edge (its offset less its spread), by its blur */
  let reach=0;String(getComputedStyle(c).boxShadow||"").split(/,(?![^(]*\))/).forEach(s=>{if(/\binset\b/.test(s))return;
    const v=(s.replace(/rgba?\([^)]*\)|hsla?\([^)]*\)|#[0-9a-f]+/gi,"").match(/-?[\d.]+px/g)||[]).map(parseFloat);
    if(v.length>=2)reach=Math.max(reach,(v[3]||0)-v[1]+(v[2]||0));});
  return Math.max(0,reach);}
/* The box opened where it was last left: once a laptop or a phone held sideways had scrolled down to "Somewhere to go",
   every later opening put the switch, and the ◉ of every place at the top of the plan, above the box's top edge, under
   a caption saying "◉ you are here". It opens at its top now, every time, whatever in it scrolls. Set once it is shown:
   a hidden box keeps the scroll it had, and has none to set. */
function mapShown(){
  const ov=$("mapov");if(!ov||ov.hidden)return;
  mapAtTop(()=>{mapPlace();mapNoteHold();mapHeadFit();mapLineFit();});
  [ov,...ov.querySelectorAll("*")].forEach(e=>{if(e.scrollTop)e.scrollTop=0;});
  if(document.body.classList.contains("maphalf"))mapStreet();}
/* The window changing size keeps the player's own scroll of the box. By the time it says so the browser has laid the box out
   again in the layout it had, and where that layout now holds everything (the left half, going to a size that will take the
   box) the scroll is already gone; so the box's last scroll is kept as the player left it, and handed back after the fits,
   as far as the new layout lets it go. */
let mapBoxTop=0;
{const b=$("mapov")&&$("mapov").querySelector(".box");if(b)b.addEventListener("scroll",()=>{mapBoxTop=b.scrollTop;},{passive:true});}
window.addEventListener("resize",()=>{const ov=$("mapov");if(ov&&!ov.hidden){const keep=mapBoxTop,box=ov.querySelector(".box");
  mapAtTop(()=>{mapPlace();mapNoteHold();mapHeadFit();mapLineFit();});mapStreet();
  if(box&&keep>box.scrollTop)box.scrollTop=keep;}});
/* ---- THE MAP ON THE LEFT HALF OF A WIDE SCREEN, THE GAME STANDING STILL BESIDE IT (2026-11-08) ----
   On a laptop the map was a box in the middle of a darkened screen while the world went on behind it. Now, on a screen
   shaped like a laptop's or wider, the map takes the left half of the screen from top to bottom wherever that draws the plan
   at least as big as the box in the middle does, and the game shows in the right half, lightly dimmed and standing still
   (the loop: grep "THE MAP STOPS THE GAME"); everywhere else (a tablet held sideways, squarer screens, phones) the box stays
   in the middle. The choice is measured, not guessed: the plan is drawn as wide as the box's content and no taller than the
   shell lets it be, so its size in each layout is the smaller of those two fits, read from the box and from the plan's own
   height cap as the shell lays each layout out. A shell that gives the half other proportions decides by its own, and a pack
   that shows the plan through a window of its own, laid out after this runs, says how big it would draw it in a box that
   wide with a plan that tall (PLANSCALE(width, height): screen px per px of the plan's canvas). The overlay is marked `half`
   and the page `maphalf`; what moves where is the shell's to say. Measured as the map opens and whenever the window changes
   size while it is open, so a window resized or a tablet turned follows at once. */
/* AND ONE WINDOW, ONE LAYOUT (2026-11-09). The box's width is read without a scrollbar: whether one shows (classic scrollbars,
   as on Windows) depends on what the box holds at that instant, and as the map opens its head is not yet fitted, so the same
   window chose the box as the map opened and the left half once it said it had changed size. A pack's PLANSCALE that throws,
   or answers anything but a positive number, gives way to the engine's own scale, and the engine says so once. And only a
   screen shaped like a laptop's or wider takes the left half (MAPHALFSHAPE): phones, tablets held sideways and screens
   squarer than about 3 by 2 keep the box whatever a pack's scale says, as the plan's own measure already gives this game. */
const MAPHALFSHAPE=1.45;   /* width to height: 1280x800 is 1.6 and 3 by 2 is 1.5; 1024x768 and 1600x1200 are 1.33 */
let mapPageY=null;         /* the page's scroll as the left half took it, handed back when the half goes (the column narrows) */
function mapPlace(){
  const ov=$("mapov"),cv=$("mapcv"),box=ov&&ov.querySelector(".box");if(!ov)return;
  let half=false;
  if(!ov.hidden&&cv&&box&&cv.width&&cv.height&&innerWidth>=MAPHALFSHAPE*innerHeight){
    const keep=cv.style.maxHeight;cv.style.maxHeight="";
    const own=(w,h)=>Math.min(w/cv.width,h/cv.height);
    const fit=()=>{const bs=getComputedStyle(box),n=v=>parseFloat(v)||0;
      const w=box.offsetWidth-n(bs.borderLeftWidth)-n(bs.borderRightWidth)-n(bs.paddingLeft)-n(bs.paddingRight);
      const cap=parseFloat(getComputedStyle(cv).maxHeight),h=cap>0?cap:Infinity;
      return mapScale(w,h,own);};
    ov.classList.remove("half");const k0=fit();
    ov.classList.add("half");const k1=fit();
    cv.style.maxHeight=keep;half=k1>0&&k1>=k0;}
  const was=document.body.classList.contains("maphalf");
  if(half&&!was)mapPageY=scrollY;
  ov.classList.toggle("half",half);document.body.classList.toggle("maphalf",half);
  if(!half&&was)mapPageBack();}
function mapScale(w,h,own){
  if(typeof PLANSCALE!=="function")return own(w,h);
  let k;try{k=PLANSCALE(w,h);}catch(e){k=e;}
  if(typeof k==="number"&&isFinite(k)&&k>0)return k;
  if(!mapScale.told){mapScale.told=true;mqwarn("pack","PLANSCALE answered "+(k instanceof Error?"with an error ("+k.message+")":typeof k==="string"?JSON.stringify(k):String(k))+"; the engine's own scale is used instead",false);}
  return own(w,h);}
function mapPageBack(){if(mapPageY===null)return;const y=mapPageY;mapPageY=null;scrollTo(scrollX,y);}
/* The street beside the map is laid out again at its column's width and drawn once: a world under a panel is not drawn by
   the loop, and laying a canvas out clears it. */
function mapStreet(){sizeCanvas();if(!$("world").hidden)try{draw();}catch(e){}}
function mapStill(){const ov=$("mapov");return !!ov&&!ov.hidden;}
/* and when the map closes, by Close, Escape, a tap beside it or anything else that hides it, the game goes back where it was */
if($("mapov"))new MutationObserver(()=>{const ov=$("mapov");
  if(!ov.hidden||!(ov.classList.contains("half")||document.body.classList.contains("maphalf")))return;
  ov.classList.remove("half");document.body.classList.remove("maphalf");sizeCanvas();mapPageBack();}).observe($("mapov"),{attributes:true,attributeFilter:["hidden"]});
/* ---- AND IT IS MEASURED WITH THE BOX AT ITS TOP (2026-11-08) ----
   The room the plan gives the edge arrow's line was read with the box still holding the scroll it was left with. Scrolled to
   its foot (on a tablet held sideways that is how "Somewhere to go" is reached), the browser's scroll anchoring held the plan
   still while the line was hidden for the reading, so the reading found no room, and the next opening, or the window
   changing size with the box scrolled down, gave the plan its 28 px back. So the box is measured at its top, with the
   browser's anchoring off for the measuring alone, and is handed back the scroll it had: the player's own scrolling is left
   as it is. */
function mapAtTop(f){
  const ov=$("mapov"),box=ov&&ov.querySelector(".box");if(!box){f();return;}
  const st=box.scrollTop,oa=box.style.overflowAnchor;
  box.style.overflowAnchor="none";if(st)box.scrollTop=0;
  try{f();}finally{if(st)box.scrollTop=st;box.style.overflowAnchor=oa;}}
let bearLast="",bearPos="";
function bearingUI(){
  const vp=$("vp");if(!vp)return;
  let el=document.getElementById("bearNav");
  const a=mapDest?destAim():null;
  const show=!!a&&a.mode!=="here"&&bearOn();   /* and only once the player has switched it on */
  if(!show){if(el)el.hidden=true;bearLast="";return;}
  if(!el){
    el=document.createElement("div");el.id="bearNav";
    el.style.cssText="position:absolute;z-index:4;display:flex;align-items:center;gap:6px;"+
      "padding:4px 10px 4px 7px;border-radius:999px;background:rgba(20,16,28,.74);color:#F2F1EA;"+
      "font:600 11px/1 ui-monospace,ui-monospace,monospace;pointer-events:none;white-space:nowrap;"+
      "transform:translate(-50%,-50%);box-shadow:0 0 0 1.5px rgba(242,241,234,.22);";
    const tip=document.createElement("i");tip.id="bearTip";
    tip.style.cssText="display:block;width:0;height:0;border-left:5px solid transparent;"+
      "border-right:5px solid transparent;border-bottom:9px solid #E0B45C;";
    const lbl=document.createElement("span");lbl.id="bearLbl";
    lbl.style.cssText="max-width:38vw;overflow:hidden;text-overflow:ellipsis;";
    el.appendChild(tip);el.appendChild(lbl);vp.appendChild(el);}
  el.hidden=false;
  const name=destName();
  if(a.mode==="ride"){                                  /* nowhere to point: say so and stop */
    const key="ride|"+name;
    if(key!==bearLast){bearLast=key;
      document.getElementById("bearTip").style.display="none";
      document.getElementById("bearLbl").textContent=((T().plan||{}).ride||uiDef("plan","ride"))+" · "+name;
      el.style.left="50%";el.style.top="8%";}
    return;}
  document.getElementById("bearTip").style.display="block";
  /* the world angle, turned into a SCREEN angle. In 3D the camera swings around the hero, so world
     north is only screen-up at yaw 0 — an arrow that ignored that would point confidently at the
     wrong wall three turns out of four. */
  let th=aimAngle(a);
  if(camMode==="3d"&&typeof T3!=="undefined"&&T3&&typeof T3.yaw==="number")th-=T3.yaw;
  const sn=Math.sin(th),cs=-Math.cos(th);
  const deg=Math.round(th*180/Math.PI);
  const key=name+"|"+deg;
  const VWp=vp.clientWidth||1,VHp=vp.clientHeight||1;
  if(key!==bearLast){                                    /* the words only change when the place does */
    document.getElementById("bearTip").style.transform="rotate("+deg+"deg)";
    document.getElementById("bearLbl").textContent=name;}
  /* PUT IT ON THE EDGE THE ARROW POINTS AT — then keep the whole pill inside the frame.
     The first version placed the CENTRE on the edge with a flat percentage inset, and the first
     look at it had "Floor 2 · Your office" hanging 66 px off the right of a 372 px viewport: a
     pill's inset is its own half-width, which is not a constant, because the name is not. Measured
     from the element, clamped in pixels, and the label is capped so a long name can never take the
     screen: a bearing that covers the street is not a bearing. */
  const halfW=(el.offsetWidth||90)/2+6,halfH=(el.offsetHeight||20)/2+6;
  const tX=Math.abs(sn)<1e-6?1e9:(VWp/2-halfW)/Math.abs(sn),
        tY=Math.abs(cs)<1e-6?1e9:(VHp/2-halfH)/Math.abs(cs);
  const t=Math.max(0,Math.min(tX,tY));
  const Lp=Math.max(halfW,Math.min(VWp-halfW,VWp/2+sn*t)),
        Tq=Math.max(halfH,Math.min(VHp-halfH,VHp/2+cs*t));
  const pos=Math.round(Lp)+"|"+Math.round(Tq);
  if(key===bearLast&&pos===bearPos)return;               /* only touch the DOM when it moved */
  bearLast=key;bearPos=pos;
  el.style.left=Lp.toFixed(1)+"px";el.style.top=Tq.toFixed(1)+"px";}
function destCheck(){ /* you arrived: the destination is spent, and nothing remembers it */
  if(mapDest&&mapDest.w===world&&Math.abs(px-mapDest.x)<=1&&Math.abs(py-mapDest.y)<=1)mapDest=null;
  setWorldTag();bearingUI();}
/* ═══════════ TOWNPLAN — the plan draws every street, not one (el-mapa §3, run-8 §2.5) ═══════════
   Reported from play, 2026-09-16: on Calle Dos he was shown the other street's map. He was standing on
   Calle Dos and the plan drew Calle Principal, with a pin in the corner saying CALLE DOS — the
   caption knew where he was while the picture showed somewhere else.

   The cause was one word: `WORLDS[PL.street]`. A pack could declare exactly ONE world as "the map",
   and every other outdoor world in the city had to be represented by a dot on it. That is right for
   an interior — you are inside the market, so the pin sits on the market's door — and wrong for a
   second STREET, which is not a room off the first one.

   `TOWNPLAN=[{world,ox,oy},…]` is the pack saying which worlds the plan draws and where they sit on
   the paper, in tiles. The LOOP is the engine's and the LAYOUT is the pack's, which is the split
   docs/TAGS.md asks of every seam. **A pack that declares no TOWNPLAN draws PL.street at 0,0 and is
   byte-identical** — a second world and the gauge never notice this happened.

   THE ONE TRAP, and it is the reason marks carry two coordinate pairs. `mapDest` is read by
   `destAim()` as a position IN A WORLD: it compares against `px,py` and hands `tx,ty` to the
   bearing. The plan draws in PAPER coordinates. Today those are the same numbers because there is
   one panel at 0,0, and the day a second panel exists they stop being the same — silently, with
   the arrow in the street pointing at a place seventeen tiles north of the real one. So a mark now
   carries `x,y,w` (where the thing IS, unchanged) and `gx,gy` (where it is DRAWN), and nothing is
   allowed to use one for the other. */
/* ═══════════ THE PLAN IS A MAP, NOT A HEAT MAP (owner, 2026-09-16) ═══════════
   The squares and dots for people said nothing, and he asked for marks that tell what things
   are — and the inventory says exactly why. Of the 29 glyphs on Meridian's plan:
     · 133 tiles of `F` were one solid #B0895B square each, so the crew pen and every hoarding came
       out as a brown MASS with no shape to it;
     ·   9 trees were green squares, indistinguishable from any other green square;
     ·   8 glyphs — a desk, a chair, a stove, a counter — had no colour at all and fell through to
       the OPEN-GROUND fill, so they were drawn as floor. Invisible, silently, for as long as the
       plan has existed.
   A tile was one flat fill and nothing else, which is a data visualisation of a city and not a map
   of one — the same fault `docs/BEAUTIFY.md` records about the paper, one layer in.

   So a tile is now drawn by WHAT IT IS. The engine already knows: `TILES[g].kind`. Symbols are read
   off the kind, never off the glyph, so a second world gets them for free and Meridian's letters
   stay Meridian's. A pack's MAPCOL still chooses every colour; this chooses the SHAPE.
   Two rules that do most of the work:
     · a FENCE is a line, not a block — it is a thing you cannot cross, not a thing that fills a
       square, and drawing it as a block is what turned a yard into a slab;
     · nothing falls through to the ground colour. A tile the pack never coloured is still a THING,
       and it gets the unknown-object mark rather than being painted as floor. */
const PLANINK="#3A2F17";
function planTile(g2,ww,x,y,sx,sy,s,col){
  const g=ww.rows[y][x], t=TILES[g]||{}, kind=t.kind||null;
  const named=g===OUTLINEG?(olPlan(ww,x,y)||col[g]):col[g], ground=col["."]||"#D5D2C6";   /* a building from an outline is its roof colour */
  const at=(ax,ay)=>((ww.rows[ay]||"")[ax])||"";
  const sameKind=(ax,ay)=>{const k=(TILES[at(ax,ay)]||{}).kind;return !!k&&k===kind;};
  const ink=(a)=>{g2.fillStyle="rgba(58,47,23,"+a+")";};
  /* WHICH TILES GET A SYMBOL, and it is not "all of them" — the first draft drew an object on every
     tile that had no handled kind, and Meridian's canal is 75 tiles of `≈` with no kind at all, so
     a river came out as seventy-five little grey boxes. Worse than the squares it replaced.
     The rule that works: a glyph the pack gave a COLOUR is an AREA the pack has already decided how
     to show — water, road, pavement, a building — and it keeps its fill. A glyph with NO colour is
     a thing nobody ever thought about on this map, and those are the eight that were being painted
     as open floor. Symbols go to the kinds named below, which are things, not areas. */
  const SYMBOLIC={tree:1,nature:1,fence:1,transit:1,site:1,marker:1,furniture:1,appliance:1};
  if(!SYMBOLIC[kind]){                                  /* an area: exactly what the plan drew before */
    g2.fillStyle=named||(kind==="water"?"#4A4B52":ground);g2.fillRect(sx,sy,s,s);
    if(kind==="water"||g==="≈"){                        /* two ripples, so a canal is not a slab */
      g2.strokeStyle="rgba(255,255,255,.16)";g2.lineWidth=Math.max(0.7,s*0.07);
      [0.38,0.7].forEach(f=>{g2.beginPath();g2.moveTo(sx,sy+s*f);
        g2.quadraticCurveTo(sx+s*0.5,sy+s*(f-0.14),sx+s,sy+s*f);g2.stroke();});}
    if(!named&&g!=="."){                                /* no colour and no kind: a thing, drawn as one */
      g2.fillStyle="#A79B86";g2.fillRect(sx+s*0.26,sy+s*0.3,s*0.48,s*0.42);
      g2.fillStyle="rgba(255,255,255,.26)";g2.fillRect(sx+s*0.26,sy+s*0.3,s*0.48,Math.max(0.8,s*0.1));
      ink(.40);g2.fillRect(sx+s*0.26,sy+s*0.7,s*0.48,Math.max(0.8,s*0.09));}
    return;}
  g2.fillStyle=ground;g2.fillRect(sx,sy,s,s);           /* a thing stands ON the street, not in a tile of its own */

  if(kind==="fence"){                                   /* A LINE, NOT A BLOCK — the one that fixes 133 tiles */
    const ew=sameKind(x-1,y)||sameKind(x+1,y), ns=sameKind(x,y-1)||sameKind(x,y+1);
    g2.strokeStyle=named||"#8A6A3E";g2.lineWidth=Math.max(1.3,s*0.17);g2.lineCap="round";
    g2.beginPath();
    if(ew&&!ns){g2.moveTo(sx,sy+s/2);g2.lineTo(sx+s,sy+s/2);}
    else if(ns&&!ew){g2.moveTo(sx+s/2,sy);g2.lineTo(sx+s/2,sy+s);}
    else if(ew&&ns){g2.moveTo(sx,sy+s/2);g2.lineTo(sx+s/2,sy+s/2);g2.lineTo(sx+s/2,sy+s);}
    else{g2.moveTo(sx+s*0.2,sy+s/2);g2.lineTo(sx+s*0.8,sy+s/2);}
    g2.stroke();g2.lineCap="butt";g2.lineWidth=1;return;}

  if(kind==="tree"||kind==="nature"){                   /* a canopy and a trunk: it reads at ten pixels */
    ink(.30);g2.fillRect(sx+s*0.45,sy+s*0.52,Math.max(1,s*0.12),s*0.34);
    g2.fillStyle=named||"#639C6C";
    g2.beginPath();g2.arc(sx+s*0.5,sy+s*0.42,s*0.30,0,7);g2.fill();
    g2.fillStyle="rgba(255,255,255,.22)";
    g2.beginPath();g2.arc(sx+s*0.42,sy+s*0.34,s*0.12,0,7);g2.fill();return;}

  if(kind==="transit"){                                 /* a rail: two sleepers across the lane */
    g2.strokeStyle=named||"#C0392B";g2.lineWidth=Math.max(1,s*0.13);
    g2.beginPath();g2.moveTo(sx+s*0.5,sy);g2.lineTo(sx+s*0.5,sy+s);g2.stroke();
    ink(.45);[0.3,0.7].forEach(f=>g2.fillRect(sx+s*0.2,sy+s*f,s*0.6,Math.max(0.8,s*0.09)));return;}

  if(kind==="site"){                                    /* hazard: two bars on the diagonal */
    g2.fillStyle=named||"#E7C25A";g2.fillRect(sx+s*0.1,sy+s*0.1,s*0.8,s*0.8);
    ink(.55);g2.save();g2.beginPath();g2.rect(sx+s*0.1,sy+s*0.1,s*0.8,s*0.8);g2.clip();
    [-0.3,0.3].forEach(o=>{g2.beginPath();g2.moveTo(sx+s*(0.1+o),sy+s*0.9);
      g2.lineTo(sx+s*(0.6+o),sy+s*0.1);g2.lineTo(sx+s*(0.78+o),sy+s*0.1);
      g2.lineTo(sx+s*(0.28+o),sy+s*0.9);g2.closePath();g2.fill();});g2.restore();return;}

  if(kind==="marker"){                                  /* a pin */
    g2.fillStyle=named||"#E0662B";
    g2.beginPath();g2.arc(sx+s*0.5,sy+s*0.38,s*0.24,0,7);g2.fill();
    g2.beginPath();g2.moveTo(sx+s*0.5,sy+s*0.88);g2.lineTo(sx+s*0.32,sy+s*0.46);
    g2.lineTo(sx+s*0.68,sy+s*0.46);g2.closePath();g2.fill();return;}

  /* furniture and appliances: a small object, drawn as an object */
  const c=named||"#A79B86";
  g2.fillStyle=c;g2.fillRect(sx+s*0.24,sy+s*0.28,s*0.52,s*0.46);
  g2.fillStyle="rgba(255,255,255,.26)";g2.fillRect(sx+s*0.24,sy+s*0.28,s*0.52,Math.max(0.8,s*0.1));
  ink(.40);g2.fillRect(sx+s*0.24,sy+s*0.72,s*0.52,Math.max(0.8,s*0.09));
}
function planPanels(){
  const one=[{world:PL.street,ox:0,oy:0}];
  const T2=(typeof TOWNPLAN!=="undefined"&&Array.isArray(TOWNPLAN))?TOWNPLAN:null;
  if(!T2||!T2.length)return one;
  const ok=T2.filter(p2=>p2&&WORLDS[p2.world]).map(p2=>({world:p2.world,ox:p2.ox|0,oy:p2.oy|0}));
  return ok.length?ok:one;
}
const planPanelOf=id=>planPanels().find(p2=>p2.world===id)||null;
/* ---- WHERE YOU ARE ON THE PLAN, the one answer the ◉ and the caption both read (2026-11-06) ----
   The ◉ used to be read from two places only, a street the plan draws or a spot the pack wrote down,
   while the doors that place every room were read by the marks alone. So most rooms, the office every
   game starts in among them, opened a map whose caption said "◉ you are here" over paper with no ◉ on
   it, and the guard asked whether a world COULD be placed, never whether the map drew you there.
   Now: on a street the plan draws, the tile you stand on; anywhere else, where the doors put your
   world (planPlace) — in a room, its own building's door. null only where nothing can place you, and
   there the caption does not promise a ◉ the paper will not show. */
function planHere(){
  const mine=planPanelOf(world);if(mine)return [fx+mine.ox,fy+mine.oy];
  const at=planPlace(world);return at?[at.gx,at.gy]:null;}
/* ---- YOU, AS A RING ROUND A MARKER AT YOUR OWN DOOR (2026-11-07) ----
   The ◉ is drawn last, over everything, so you can always see yourself; and in a room whose door carries a marker (the
   office every game starts in, its upper floor, a district's shop) that put the ◉ on the marker, the one thing there
   you came to the map to find. Where the ◉ would cover a marker, or the destination chosen at your own door, you are a
   violet ring round that door instead, with the marker, or the disc the destination stands in, whole inside it in its
   own colour. Your glow and your shadow go under the marker; the ring goes over everything, so nothing covers you. The
   ring has no flag, so it never reads as somewhere to go. Its inner radius is 8.4 canvas px round a marker (the widest
   mark reaches about 8.2 with its pale halo) and 10.8 round a destination's disc (8.6, and 1.1 of its edge), in 2.2 px
   of the ◉'s violet with a pale keyline a pixel each side. Everywhere else the ◉ is the disc it was, pixel for pixel.
   Returns the ring's inner radius, or 0 for the disc. */
function youRing(dot){
  if(!dot)return 0;
  if(mapDest){const gx=mapDest.gx===undefined?mapDest.x:mapDest.gx,gy=mapDest.gy===undefined?mapDest.y:mapDest.gy;
    if(gx===dot[0]&&gy===dot[1])return 10.8;}
  return planMarks().some(m=>m.gx===dot[0]&&m.gy===dot[1])?8.4:0;}
/* ---- AND THE RING IS SEE-THROUGH WHERE IT CROSSES A WORD ON THE MAP (2026-11-07) ----
   A building's name is written over its door, and the ring stands round your own: the office's name runs through it,
   and La Cocina's is centred on its door. The ring was drawn over those letters and hid them. Now, wherever the ring
   crosses a word the plan writes (a building's name, any other label, the line under the plan), it is see-through over
   the letters: the map as it was the moment before the ring is put back over each letter and RINGCLEAR canvas px round
   it, so every letter keeps its own ground, the way a printed map breaks a road where a name crosses it. Everywhere else
   the ring is the solid ring it was, pixel for pixel, and so is every ring that crosses no word. Only the ring: its
   glow, its shadow and the marker inside it are drawn under it and stay as they are. */
const RINGCLEAR=2;
function planWord(g2,t,x,y){     /* a word just written on the plan: what, where, how, and the box its letters fill */
  const m=g2.measureText(t);
  return {t,x,y,font:g2.font,align:g2.textAlign,base:g2.textBaseline,ls:g2.letterSpacing,fvc:g2.fontVariantCaps,
    b:[x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent,x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent]};}
function ringClear(g2,words,cx,cy,rc,bw){   /* called just before the ring (radius rc, bw wide) is drawn; returns what puts its words back through it, or null */
  const R=rc+bw/2+1.5,e=RINGCLEAR+1,near=words.filter(q=>q.b[0]-e<cx+R&&q.b[2]+e>cx-R&&q.b[1]-e<cy+R&&q.b[3]+e>cy-R);
  if(!near.length)return null;
  /* RS: the ring's reach in the canvas's own pixels, R where the plan is drawn at one canvas pixel a pixel (every map but a
     zoomed one, grep "A WORLD'S OWN DRAWING OF ITS MAP"), where it is R exactly */
  const T=g2.getTransform(),RS=R*Math.hypot(T.a,T.b),X=Math.floor(T.a*cx+T.c*cy+T.e-RS)-1,Y=Math.floor(T.b*cx+T.d*cy+T.f-RS)-1,N=Math.ceil(2*RS)+3;
  const under=document.createElement("canvas");under.width=under.height=N;
  const u=under.getContext("2d");u.drawImage(g2.canvas,-X,-Y);                /* the map round the ring, the moment before it */
  return ()=>{const cut=document.createElement("canvas");cut.width=cut.height=N;
    const k=cut.getContext("2d");k.setTransform(T.a,T.b,T.c,T.d,T.e-X,T.f-Y);
    k.fillStyle=k.strokeStyle="#000";k.lineWidth=2*RINGCLEAR;k.lineJoin="round";
    near.forEach(q=>{k.font=q.font;k.textAlign=q.align;k.textBaseline=q.base;if(k.letterSpacing!==undefined&&q.ls!==undefined)k.letterSpacing=q.ls;if(k.fontVariantCaps!==undefined&&q.fvc)k.fontVariantCaps=q.fvc;
      k.fillText(q.t,q.x,q.y);k.strokeText(q.t,q.x,q.y);});                   /* each letter, and RINGCLEAR px round it */
    /* only where the ring itself is drawn: nothing else moves. The band is the ring's width and 2 px more each side, so
       every pixel the ring's soft edge touches lies wholly inside it and is put back whole. At 1 px more in all (until
       2026-11-07, the day it was built) the band's own soft edge fell inside the ring's, a faint trace of the ring stayed
       on a few pixels beside a letter, and a letter on the pale blue of where you are going lost 5% of its contrast in
       one browser and 12% in another. */
    k.globalCompositeOperation="destination-in";k.lineWidth=bw+4;
    k.beginPath();k.arc(cx,cy,rc,0,7);k.stroke();
    u.globalCompositeOperation="destination-in";u.drawImage(cut,0,0);
    g2.save();g2.setTransform(1,0,0,1,0,0);g2.drawImage(under,X,Y);g2.restore();};}
/* ═══════════ A WORLD'S OWN DRAWING OF ITS MAP, AND ZOOM ON THE MAP (mq-v334) ═══════════
   Two optional keys a pack may declare, each off until it does:
     const PLANDRAW={<world id>:(g,m)=>{…}};   a world's own drawing of its panel of the map, in place of the engine's tiles
     const PLANZOOM=true;   or {max:<1.5..6>}  zoom in and out on the map, centred on where you are; unset 3
   PLANDRAW. For each panel of the plan whose world it names, the engine calls the function instead of drawing that world's
   tiles (planTile). `g` is the map's 2D context, moved to the panel's top left corner and clipped to the panel, so the
   world draws at 0,0 at `m.s` canvas px a tile, as at zoom 1, whatever the zoom: the zoom is already in the context, and
   `m.zoom` is there to choose how much detail to draw. `m` holds what a drawing needs and nothing it can change the game
   with: `world` its id, `rows` the world's rows as they stand now (a copy), `W` `H` its size in tiles, `outlines` its
   buildings from outlines (a copy, [] where it has none, grep "BUILDINGS FROM OUTLINES"), `s` the scale (10), `zoom`,
   `you` where the player stands in it in tiles ({x,y}, fractional while walking; null when the player is elsewhere) and
   `lang`. The context is saved before the call and restored after it, so the drawing may set any style; it must balance
   its own save and restore. Everything the engine draws over the tiles still comes after it: the folds, the labels
   (TOWNLBL), the marks, where you are going and the ◉. The line under the plan leaves out "doors & stairs in gold" once a
   world's own drawing drew a panel, since the engine no longer knows what that drawing paints gold. A function that throws
   leaves its panel to the engine's own tiles and is told once (`plan: …`); a key that names no world, or whose value is not
   a function, draws nothing and is told at boot, in red. A pack that declares no PLANDRAW gets the engine's map, pixel for
   pixel (test/lib/mapseam.js holds it there against the engine before this change, in every world).
   PLANZOOM. Two buttons under the plan, − and +, named in the world's own words for the camera's zoom (`zoomOut`,
   `zoomIn`), step the map through its levels: 1 (the whole plan, as today), then ×1.5 a step up to `max`, the last step
   landing on `max` itself. A button at its end says so (aria-disabled) and stays where the keyboard can reach it. The
   plan's GROUND (the engine's tiles or the world's own drawing, the folds and the shade) is drawn larger round where you
   are (planHere: the tile you stand on, or your building's door), held so the paper's edge never comes inside the frame;
   the engine's words (TOWNLBL), the marks, where you are going and the ◉ stand where the zoom puts their places, at the
   size they have at zoom 1, so a closer look uncovers what they stood over. A tap is read back through the same zoom, so a
   mark, or where you are going, is chosen where it is drawn.
   The map takes no pinch and no wheel: it has never read a touch other than a tap. With PLANZOOM the plan's canvas is also
   drawn finer than 10 px a tile (PLANRES times, enough for the window's pixels and never more than PLANMAXPX on a side) and
   shown smoothed, so a plan zoomed in stays sharp; the canvas keeps its proportions, so the shell lays it out as before.
   Kept for the visit, never stored. A pack that declares no PLANZOOM has no buttons, and a plan the size it always was. */
const PLANDRAWS=(()=>{const D=typeof PLANDRAW!=="undefined"?PLANDRAW:undefined,out={};
  if(D===undefined)return out;
  if(!D||typeof D!=="object"||Array.isArray(D)){mqwarn("plan","PLANDRAW is not an object of worlds, so every map is the engine's own",true);return out;}
  Object.keys(D).forEach(id=>{
    if(!Object.prototype.hasOwnProperty.call(WORLDS,id))mqwarn("plan","PLANDRAW names "+JSON.stringify(id)+", which is not a world, so it draws nothing",true);
    else if(typeof D[id]!=="function")mqwarn("plan","PLANDRAW."+id+" is not a function, so "+id+"'s map is the engine's own",true);
    else out[id]=D[id];});
  return out;})();
const PLANDRAWTOLD=new Set();
/* ═══════════ THE DIRECTORY LOOK OF THE MAP (mq-v336) ═══════════
   One optional key, off until a pack declares it:
     const PLANDIRECTORY=true;            every place the map draws a panel of, drawn in the directory look
     const PLANDIRECTORY=["yard","hall"]; only the places it names
   The engine's own drawing of a panel, in place of its tiles, the way a shopping centre's printed directory is drawn: a warm
   cream ground, walkable floor a lighter cream, grass and planting soft green, water soft blue, roads a light grey with a
   thin dashed line down the middle of a road at least two tiles across and stripes on a crossing; every building RAISED a
   little in a light oblique projection: its roof lifted straight up the screen, the walls that face south shown below it,
   a thin darker edge and a soft shadow to the south-east. It is drawn from what the world already has and nothing new:
   · its rows, read by WHAT each tile is (TILES kind), never by its letter: a wall or a facade is a wall, raised
     PLANDIR.lift of a tile, its top its map colour (MAPCOL) softened toward the cream and its face a shade darker, the
     engine's own tones where the world gave it none, so a room's walls are raised strips with their tops lighter and its
     floor is cream, a floor plan; furniture, appliances and props are small flat shapes in their map colour, softened;
     a fence is a line; a tree a soft green crown; a walkable `nature` tile grass and a solid one a planted bed; water is
     `water`; a road is the engine's road letter "≈" or a world's `road` kind, its crossing the engine's "-";
   · its OUTLINES buildings, each raised by its own height (`h` × PLANDIR.K tiles on the screen), drawn south edge last so
     a nearer building stands in front of a farther one: the roof in its roof colour (olCap: a sloped roof's own colour,
     else the cap), a flat roof with its low wall as a line just inside its edge, the walls that face south in the wall
     colour (a side turned east or west a shade darker), a darker edge round each, and a soft shadow;
   · its doors: every tile a door leads from (portalsOf) and every door letter (DOORSET) is a GAP in its wall, and a door
     that leads somewhere is drawn ON TOP of everything in the engine's gold, the mark the line under the map promises;
     a stair that leads nowhere is three treads.
   Everything the engine draws over a panel still comes after it, as for PLANDRAW: the folds, the labels, the marks, where
   you are going and the ◉, at their size whatever the zoom. A label (TOWNLBL) on a panel drawn this way is written in the
   look's own hand: small capitals, a letter of tracking, a light halo round each letter, in its own colour where that is
   dark and in the look's ink where it is light (a pale label was written for a dark building); a label that stands on a
   building from an outline moves up with its roof, never past the top of its own panel.
   With PLANDIRECTORY the map zooms (PLANZOOM true) unless the pack says otherwise (`const PLANZOOM=false`, or {max}).
   A world's own drawing (PLANDRAW) of a place wins over this look for that place. A value that is neither true nor a
   list of places, and a name that is no place, are told at boot in red and draw nothing; if the drawing ever throws, its
   panel is the engine's own tiles and it is told once. A pack that declares no PLANDIRECTORY gets the map it always did,
   pixel for pixel (test/lib/mapseam.js). */
const PLANDIRS=(()=>{const D=typeof PLANDIRECTORY!=="undefined"?PLANDIRECTORY:undefined,out=new Set();
  if(D===undefined||D===false)return out;
  if(D===true){Object.keys(WORLDS).forEach(id=>out.add(id));return out;}
  if(!Array.isArray(D)||!D.length){let say;try{say=JSON.stringify(D);}catch(e){say=String(D);}
    mqwarn("plan","PLANDIRECTORY is "+String(say).slice(0,40)+", and it is true or a list of places, so every map is the engine's own",true);return out;}
  D.forEach(id=>{if(typeof id!=="string"||!Object.prototype.hasOwnProperty.call(WORLDS,id))mqwarn("plan","PLANDIRECTORY names "+JSON.stringify(id)+", which is not a place, so it draws nothing",true);
    else out.add(id);});
  return out;})();
/* `true` is every place, those a game builds later included: each is taken the first time it is asked about, so a place that
   is let go of (by a check, to see the engine's own tiles beside the look) stays let go of */
const PLANDIRALL=typeof PLANDIRECTORY!=="undefined"&&PLANDIRECTORY===true,PLANDIRSEEN=new Set(PLANDIRS);
function planDirWants(id){
  if(PLANDIRALL&&!PLANDIRSEEN.has(id)&&Object.prototype.hasOwnProperty.call(WORLDS,id)){PLANDIRSEEN.add(id);PLANDIRS.add(id);}
  return PLANDIRS.has(id);}
/* a panel to be drawn in the directory look: the place is wanted, and no drawing of the world's own takes it */
const planDirOn=id=>planDirWants(id)&&!Object.prototype.hasOwnProperty.call(PLANDRAWS,id);
/* the panels the look drew in the drawing of the map now under way (its labels are written in its hand only there) */
let PLANDIRDREW=new Set();
/* the look's colours, and how far a building stands up: `lift` a wall of tiles, in tiles; `K` tiles on the screen a tile of an outline's height */
const PLANDIR=Object.freeze({ground:"#F1EBDD",floor:"#FAF6EC",grass:"#C9DDB3",plant:"#A6C78B",plantEdge:"#7FA866",
  water:"#B3D2E6",waterLine:"#DCEBF5",road:"#DFDDD8",roadLine:"#FCFCFA",wallTop:"#EAE1CD",wallFace:"#C4B69B",cream:"#F7F1E3",
  edge:"rgba(74,60,36,.58)",shadow:"rgba(74,58,30,.15)",gold:"#E0B45C",goldEdge:"#94701F",thing:"#B9AC95",fence:"#B49A76",
  tread:"#B9AE92",ink:"#3B3328",halo:"rgba(255,251,241,.94)",lift:0.42,K:0.42});
const pdOk=h=>typeof h==="string"&&/^#[0-9a-fA-F]{6}$/.test(h);
const pdRGB=h=>{const v=parseInt(h.slice(1),16);return [v>>16&255,v>>8&255,v&255];};
const pdHex=a=>"#"+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
const pdMix=(a,b,t)=>{const A=pdRGB(a),B=pdRGB(b);return pdHex(A.map((v,i)=>v+(B[i]-v)*t));};
const pdShade=(a,f)=>pdHex(pdRGB(a).map(v=>v*f));
const pdLuma=h=>{const [r,g,b]=pdRGB(h);return 0.299*r+0.587*g+0.114*b;};
/* what a tile is, to this look: read off its kind (TILES), the engine's road and crossing letters, and whether it is solid */
function pdKind(g){
  if(g===OUTLINEG)return "outline";
  const k=(TILES[g]||{}).kind;
  if(k==="wall"||k==="facade")return "wall";
  if(k==="water")return "water";
  if(g==="≈"||k==="road")return "road";
  if(g==="-")return "cross";
  if(k==="tree")return "tree";
  if(k==="nature")return SOLID.has(g)?"plant":"grass";
  if(k==="fence")return "fence";
  if(k==="stair")return "stair";
  if(SOLID.has(g)||k==="furniture"||k==="appliance"||k==="prop"||k==="marker"||k==="site"||k==="transit"||k==="gear")return "thing";
  return "floor";}
/* a wall tile's two tones: its map colour softened toward the cream for its top, and a shade darker for its face */
function pdWallTones(g,col){
  const c=col[g];if(!pdOk(c))return {top:PLANDIR.wallTop,face:PLANDIR.wallFace};
  return {top:pdMix(c,PLANDIR.cream,0.5),face:pdShade(pdMix(c,PLANDIR.cream,0.22),0.9)};}
/* how far a label at x,y (tiles) of a place moves up with the building it stands on, in tiles: an outline's lift, else 0 */
function planDirLift(id,x,y){const o=olAt(id,Math.floor(x),Math.floor(y));return o?o.h*PLANDIR.K:0;}
/* the directory look of one panel, called as a PLANDRAW is (grep "A WORLD'S OWN DRAWING OF ITS MAP"), with the same `m` */
function planDirectory(g,m){
  const s=m.s,W=m.W,H=m.H,rows=m.rows,P=PLANDIR,col={...BASECOL,...(typeof MAPCOL!=="undefined"?MAPCOL:{})};
  const lw=Math.max(0.35,0.9/Math.sqrt(m.zoom||1)),L=P.lift*s;
  const go=new Set();portalsOf(m.world).forEach(p=>go.add(p.x+","+p.y));
  const at=(x,y)=>(y>=0&&y<H&&x>=0&&x<W)?rows[y][x]:"";
  const K=[];for(let y=0;y<H;y++){K.push([]);for(let x=0;x<W;x++){const c=at(x,y);
    K[y].push(go.has(x+","+y)?"door":(DOORSET.has(c)||(TILES[c]||{}).kind==="door")?"gap":pdKind(c));}}
  const kd=(x,y)=>(y>=0&&y<H&&x>=0&&x<W)?K[y][x]:"";
  const up=(x,y)=>{const k=kd(x,y);return k==="wall"||k==="outline";};
  /* 1 · the ground and every flat area, one path a colour so neighbouring tiles meet without a seam */
  g.fillStyle=P.ground;g.fillRect(0,0,W*s,H*s);
  const fills={},add=(c,x,y)=>{(fills[c]=fills[c]||new Path2D()).rect(x*s,y*s,s,s);};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=K[y][x];
    if(k==="water")add(P.water,x,y);else if(k==="road"||k==="cross")add(P.road,x,y);
    else if(k==="grass"||k==="plant")add(P.grass,x,y);else if(k!=="wall"&&k!=="outline")add(P.floor,x,y);}
  Object.keys(fills).forEach(c=>{g.fillStyle=c;g.fill(fills[c]);});
  /* 2 · what is painted on the ground: a road's dashed middle, a crossing's stripes, water's ripple */
  g.lineCap="butt";
  const run=(x,y,dx,dy)=>{let a=0,b=0;const r=k=>k==="road"||k==="cross";
    while(r(kd(x-dx*(a+1),y-dy*(a+1))))a++;while(r(kd(x+dx*(b+1),y+dy*(b+1))))b++;return [a,b];};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=K[y][x];
    if(k==="road"){const [u,d]=run(x,y,0,1),[l,r]=run(x,y,1,0),across=u+d+1,along=l+r+1;
      g.strokeStyle=P.roadLine;g.lineWidth=lw*1.2;
      if(across>=2&&along>=across&&along>=3){const c=(y-u)+across/2;
        if(y<c&&c<=y+1){g.beginPath();g.moveTo(x*s+s*0.2,c*s);g.lineTo(x*s+s*0.7,c*s);g.stroke();}}
      else if(along>=2&&across>along&&across>=3){const c=(x-l)+along/2;
        if(x<c&&c<=x+1){g.beginPath();g.moveTo(c*s,y*s+s*0.2);g.lineTo(c*s,y*s+s*0.7);g.stroke();}}}
    else if(k==="cross"){const [l,r]=run(x,y,1,0),[u,d]=run(x,y,0,1);g.fillStyle=P.roadLine;
      if(l+r>=u+d)[0.18,0.58].forEach(f=>g.fillRect(x*s+s*0.12,y*s+s*f,s*0.76,s*0.22));
      else [0.18,0.58].forEach(f=>g.fillRect(x*s+s*f,y*s+s*0.12,s*0.22,s*0.76));}
    else if(k==="water"&&(x+y)%3===0){g.strokeStyle=P.waterLine;g.lineWidth=lw;g.beginPath();
      g.moveTo(x*s+s*0.15,y*s+s*0.55);g.quadraticCurveTo(x*s+s*0.5,y*s+s*0.35,x*s+s*0.85,y*s+s*0.55);g.stroke();}}
  /* 3 · the things that stand on the floor, drawn flat: furniture and props, fences, trees and beds, a stair's treads */
  const rr=(x0,y0,w,h,r)=>{g.beginPath();if(g.roundRect)g.roundRect(x0,y0,w,h,r);else g.rect(x0,y0,w,h);};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=K[y][x],c=at(x,y),sx=x*s,sy=y*s;
    if(k==="thing"){const t=pdOk(col[c])?pdMix(col[c],P.cream,0.35):P.thing;
      g.fillStyle=t;rr(sx+s*0.18,sy+s*0.22,s*0.64,s*0.56,s*0.1);g.fill();
      g.strokeStyle=pdShade(t,0.7);g.lineWidth=lw*0.8;g.stroke();}
    else if(k==="fence"){const same=(ax,ay)=>kd(ax,ay)==="fence",ew=same(x-1,y)||same(x+1,y),ns=same(x,y-1)||same(x,y+1);
      g.strokeStyle=pdOk(col[c])?pdMix(col[c],P.cream,0.3):P.fence;g.lineWidth=Math.max(0.8,s*0.12);g.lineCap="round";g.beginPath();
      if(ew&&!ns){g.moveTo(sx,sy+s/2);g.lineTo(sx+s,sy+s/2);}
      else if(ns&&!ew){g.moveTo(sx+s/2,sy);g.lineTo(sx+s/2,sy+s);}
      else if(ew&&ns){g.moveTo(sx,sy+s/2);g.lineTo(sx+s/2,sy+s/2);g.lineTo(sx+s/2,sy+s);}
      else{g.moveTo(sx+s*0.2,sy+s/2);g.lineTo(sx+s*0.8,sy+s/2);}
      g.stroke();g.lineCap="butt";}
    else if(k==="tree"||k==="plant"){g.fillStyle=P.plant;g.strokeStyle=P.plantEdge;g.lineWidth=lw*0.8;
      g.beginPath();g.arc(sx+s/2,sy+s/2,s*(k==="tree"?0.4:0.3),0,7);g.fill();g.stroke();}
    else if(k==="grass"&&(x*7+y*3)%4===0){g.strokeStyle=P.plantEdge;g.lineWidth=lw*0.7;g.beginPath();
      [[0.35,0.62,0.3,0.42],[0.5,0.62,0.52,0.38],[0.65,0.62,0.72,0.44]].forEach(([a,b,c2,d])=>{g.moveTo(sx+s*a,sy+s*b);g.lineTo(sx+s*c2,sy+s*d);});g.stroke();}
    else if(k==="stair"){g.strokeStyle=P.tread;g.lineWidth=lw;g.beginPath();
      [0.25,0.5,0.75].forEach(f=>{g.moveTo(sx+s*0.12,sy+s*f);g.lineTo(sx+s*0.88,sy+s*f);});g.stroke();}}
  /* 4 · every raised thing's soft shadow, to the south-east, under them all */
  const sh=new Path2D();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(K[y][x]==="wall")sh.rect(x*s+L*0.55,y*s+L*0.3,s,s);
  const OL=(m.outlines||[]).map(o=>{const pts=o.pts.map(p=>[p[0]*s,p[1]*s]),hh=o.h*P.K*s;
    let A=0;pts.forEach((p,j)=>{const q=pts[(j+1)%pts.length];A+=p[0]*q[1]-q[0]*p[1];});
    return {o,pts,hh,A,south:Math.max(...o.pts.map(p=>p[1]))};}).sort((a,b)=>a.south-b.south);
  OL.forEach(b=>{b.pts.forEach((p,j)=>{const q=[p[0]+b.hh*0.35,p[1]+b.hh*0.18];j?sh.lineTo(q[0],q[1]):sh.moveTo(q[0],q[1]);});sh.closePath();});
  g.fillStyle=P.shadow;g.fill(sh);
  /* 5 · the raised things, the farther first: each row of wall tiles, and each outline once the rows north of its south edge are up */
  const olDraw=b=>{const {o,pts,hh,A}=b,n=pts.length,wall=pdOk(o.wall)?o.wall:P.wallFace,cap=olCap(o),roof=pdOk(cap)?cap:P.wallTop;
    g.lineWidth=lw;g.lineJoin="round";
    for(let j=0;j<n;j++){const a=pts[j],c=pts[(j+1)%n],ex=c[0]-a[0],ey=c[1]-a[1],len=Math.hypot(ex,ey)||1;
      const nx=(A>0?ey:-ey)/len,ny=(A>0?-ex:ex)/len;
      if(ny<=0.01)continue;                                   /* a wall turned away from the viewer is hidden behind its roof */
      g.fillStyle=Math.abs(nx)<0.2?wall:pdShade(wall,nx>0?0.95:0.86);g.strokeStyle=pdShade(wall,0.6);
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.lineTo(c[0],c[1]-hh);g.lineTo(a[0],a[1]-hh);g.closePath();g.fill();g.stroke();}
    g.fillStyle=roof;g.strokeStyle=pdShade(wall,0.55);g.beginPath();pts.forEach((p,j)=>j?g.lineTo(p[0],p[1]-hh):g.moveTo(p[0],p[1]-hh));g.closePath();g.fill();g.stroke();
    if(o.roof&&o.roof.kind==="flat"){const cx=pts.reduce((v,p)=>v+p[0],0)/n,cy=pts.reduce((v,p)=>v+p[1],0)/n-hh;
      g.strokeStyle=pdShade(pdOk(o.roof.c)?o.roof.c:wall,0.88);g.beginPath();
      pts.forEach((p,j)=>{const X=cx+(p[0]-cx)*0.92,Y=cy+(p[1]-hh-cy)*0.92;j?g.lineTo(X,Y):g.moveTo(X,Y);});g.closePath();g.stroke();}};
  let oi=0;
  for(let y=0;y<H;y++){
    while(oi<OL.length&&OL[oi].south<y+1)olDraw(OL[oi++]);
    const tops={},faces={},edge=new Path2D();let any=false;
    for(let x=0;x<W;x++){if(K[y][x]!=="wall")continue;any=true;
      const T=pdWallTones(at(x,y),col),sx=x*s,sy=y*s,face=!up(x,y+1);
      (tops[T.top]=tops[T.top]||new Path2D()).rect(sx,sy-L,s,s);
      if(face)(faces[T.face]=faces[T.face]||new Path2D()).rect(sx,sy+s-L,s,L);
      if(!up(x,y-1)){edge.moveTo(sx,sy-L);edge.lineTo(sx+s,sy-L);}
      if(!up(x-1,y)){edge.moveTo(sx,sy-L);edge.lineTo(sx,face?sy+s:sy+s-L);}
      if(!up(x+1,y)){edge.moveTo(sx+s,sy-L);edge.lineTo(sx+s,face?sy+s:sy+s-L);}
      if(face){edge.moveTo(sx,sy+s);edge.lineTo(sx+s,sy+s);}}
    if(!any)continue;
    Object.keys(faces).forEach(c=>{g.fillStyle=c;g.fill(faces[c]);});
    Object.keys(tops).forEach(c=>{g.fillStyle=c;g.fill(tops[c]);});
    g.strokeStyle=P.edge;g.lineWidth=lw;g.stroke(edge);}
  while(oi<OL.length)olDraw(OL[oi++]);
  /* 6 · on top of everything: every door that leads somewhere, in gold */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(K[y][x]==="door"){
    g.fillStyle=P.gold;rr(x*s+s*0.1,y*s+s*0.1,s*0.8,s*0.8,s*0.16);g.fill();g.strokeStyle=P.goldEdge;g.lineWidth=lw;g.stroke();}}
/* a label (TOWNLBL) on a panel drawn in the directory look: small capitals with a letter of tracking and a light halo, in its
   own colour where that is dark and the look's ink where it is light; standing on a building from an outline, it moves up
   with the roof, never past the top of its own panel (a panel below another keeps its labels to itself). Kept at its size whatever the zoom, as every label is. */
function planDirLabel(g2,l,pn,s,es,Z,words){
  const t=es?l.es:l.en,sz=l.s||10,c=pdOk(l.c)&&pdLuma(l.c)<150?l.c:PLANDIR.ink;
  g2.font="700 "+sz+"px sans-serif";
  if(g2.fontVariantCaps!==undefined)g2.fontVariantCaps="small-caps";
  if(g2.letterSpacing!==undefined)g2.letterSpacing="0.5px";
  const lift=planDirLift(pn.world,l.x,l.y)*s,base=(l.y+pn.oy)*s;
  let lx=(l.x+pn.ox)*s,ly=Math.min(base,Math.max(base-lift,pn.oy*s+sz*0.8));if(Z)[lx,ly]=Z(lx,ly);lx+=(l.dx||0);
  g2.lineJoin="round";g2.lineWidth=3;g2.strokeStyle=PLANDIR.halo;g2.strokeText(t,lx,ly);
  g2.fillStyle=c;g2.fillText(t,lx,ly);words.push(planWord(g2,t,lx,ly));
  if(g2.fontVariantCaps!==undefined)g2.fontVariantCaps="normal";
  if(g2.letterSpacing!==undefined)g2.letterSpacing="0px";
  g2.lineJoin="miter";g2.lineWidth=1;}
/* one panel drawn by its world's own drawing, or in the directory look: "own" or "dir" where it was, false where the
   engine draws its tiles (neither, or it threw) */
function planOwn(g2,p2,ww,s,z){
  const own=Object.prototype.hasOwnProperty.call(PLANDRAWS,p2.world)?PLANDRAWS[p2.world]:null;
  const f=own||(planDirWants(p2.world)?planDirectory:null);if(!f)return false;
  const m={world:p2.world,rows:Object.freeze(ww.rows.slice()),W:ww.W,H:ww.H,
    outlines:JSON.parse(JSON.stringify(OUTL[p2.world]||[])),s,zoom:z,you:world===p2.world?{x:fx,y:fy}:null,lang};
  let ok=true;
  g2.save();g2.beginPath();g2.rect(p2.ox*s,p2.oy*s,ww.W*s,ww.H*s);g2.clip();g2.translate(p2.ox*s,p2.oy*s);
  try{f(g2,m);}catch(e){ok=false;
    if(!PLANDRAWTOLD.has(p2.world)){PLANDRAWTOLD.add(p2.world);mqwarn("plan",(own?"PLANDRAW."+p2.world:"the directory look of "+p2.world)+" threw ("+String(e&&e.message||e).slice(0,80)+"), so its map is the engine's own",true);}}
  g2.restore();
  if(ok&&!own)PLANDIRDREW.add(p2.world);
  return ok?(own?"own":"dir"):false;}
const PLANZSTEP=1.5,PLANMAXPX=4096;
/* PLANZOOM unset, and the directory look asked for: zoom, to 3 (grep "THE DIRECTORY LOOK OF THE MAP") */
const PLANZ=(()=>{const Z=typeof PLANZOOM!=="undefined"?PLANZOOM:(PLANDIRS.size?true:undefined);
  if(Z!==true&&!(Z&&typeof Z==="object"&&!Array.isArray(Z)))return {on:false,levels:[1]};
  const m=Z===true?undefined:Z.max,hi=typeof m==="number"&&isFinite(m)?Math.max(1.5,Math.min(6,m)):3,levels=[1];
  while(levels[levels.length-1]*PLANZSTEP<hi-1e-9)levels.push(levels[levels.length-1]*PLANZSTEP);
  levels.push(hi);return {on:true,levels};})();
let planZoomAt=0;   /* which of PLANZ.levels the map is at: 0 is the whole plan */
let planView={on:false,k:1,z:1,tx:0,ty:0};   /* how the plan was last drawn: k canvas px a px of the plan, zoom z, moved by tx,ty */
/* how many canvas px a px of the plan (PLANRES), at the zoom chosen, centred on where you are and held inside the paper.
   W,H: the plan at 10 a tile, without the line under it */
function planViewSet(W,H,s){
  if(!PLANZ.on)return planView={on:false,k:1,z:1,tx:0,ty:0};
  const z=PLANZ.levels[planZoomAt]||1,dot=planHere(),cx=dot?dot[0]*s+s/2:W/2,cy=dot?dot[1]*s+s/2:H/2;
  const dpr=Math.max(1,Math.min(4,+window.devicePixelRatio||1)),fit=Math.max(1,Math.floor(PLANMAXPX/Math.max(W,H+18+PLANTOP)));
  const k=Math.max(1,Math.min(fit,Math.ceil((innerWidth||W)*dpr/W)));   /* PLANRES */
  const tx=Math.min(0,Math.max(W-W*z,W/2-cx*z)),ty=Math.min(0,Math.max(H-H*z,H/2-cy*z));
  return planView={on:true,k,z,tx,ty};}
function planZoomBy(d){
  if(!PLANZ.on)return;const i=Math.max(0,Math.min(PLANZ.levels.length-1,planZoomAt+d));
  if(i===planZoomAt)return;planZoomAt=i;drawTown();planZoomBtns();}
/* the two buttons, under the plan, only where the world asks for zoom */
function planZoomBtns(){
  if(!PLANZ.on)return;const cv=$("mapcv");if(!cv)return;
  let row=$("mapZoom");
  if(!row){row=document.createElement("div");row.id="mapZoom";row.setAttribute("role","group");
    row.style.cssText="display:flex;justify-content:flex-end;gap:8px;margin:6px 0 0;";
    [["mapZoomOut","−",-1],["mapZoomIn","+",1]].forEach(([id,txt,d])=>{const b=document.createElement("button");b.id=id;b.type="button";b.textContent=txt;
      b.style.cssText="width:44px;height:44px;border-radius:10px;border:1.5px solid var(--line,#C9C3B4);background:var(--bg,#F2F1EA);"+
        "color:inherit;font:700 1.3rem/1 sans-serif;cursor:pointer;";
      b.addEventListener("click",e=>{e.preventDefault();planZoomBy(d);});row.appendChild(b);});
    cv.parentNode.insertBefore(row,cv.nextSibling);}
  const t=T()||{},last=PLANZ.levels.length-1;
  [["mapZoomIn",t.zoomIn||uiDef("zoomIn"),planZoomAt>=last],["mapZoomOut",t.zoomOut||uiDef("zoomOut"),planZoomAt<=0]].forEach(([id,name,end])=>{
    const b=$(id);if(!b)return;b.setAttribute("aria-label",name);b.title=name;
    b.setAttribute("aria-disabled",end?"true":"false");b.style.opacity=end?"0.45":"1";});
  row.setAttribute("aria-label",(t.zoomIn||uiDef("zoomIn"))+" / "+(t.zoomOut||uiDef("zoomOut")));}
function drawTown(){
  const mc=$("mapcv"),g2=mc.getContext("2d"),s=10,panels=planPanels();
  const PW=Math.max(...panels.map(p2=>p2.ox+WORLDS[p2.world].W));
  const PH=Math.max(...panels.map(p2=>p2.oy+WORLDS[p2.world].H));
  const w={W:PW,H:PH};
  const V=planViewSet(PW*s,PH*s,s),CW=PW*s,CH=PH*s+18+PLANTOP;   /* CW,CH: the canvas in px of the plan; the canvas itself is V.k times that */
  mc.width=CW*V.k;mc.height=CH*V.k;
  if(V.on){mc.style.imageRendering="auto";if(V.k!==1)g2.scale(V.k,V.k);}
  /* ---- THE PLAN IS A PIECE OF PAPER (2026-09-15) ----
     It was one flat #EFE9DA fill with flat squares on it, which is a data visualisation of a
     street and not a map of one — the same fault as every mock that day: the drawing was fine and
     the SURFACE was never designed (docs/BEAUTIFY.md, "the surface carries the screen").
     So: warm stock with a grain, two folds where a pocket map is folded, and a vignette, drawn
     UNDER the tiles so the paper shows through the streets rather than sitting on top of them.
     Every pixel of it is seeded, so the plan is the same plan every time it is opened. */
  const PG=g2.createLinearGradient(0,0,CW*0.4,CH);
  PG.addColorStop(0,"#F4EEDF");PG.addColorStop(0.55,"#EFE9DA");PG.addColorStop(1,"#E4DCC8");
  g2.fillStyle=PG;g2.fillRect(0,0,CW,CH);
  let ps=0x1F0A15;const prnd=()=>((ps=(ps*1103515245+12345)&0x7fffffff)/0x7fffffff);
  for(let i=0;i<Math.round(CW*CH*0.02);i++){
    g2.globalAlpha=0.03+prnd()*0.05;g2.fillStyle=prnd()<0.5?"#B6A883":"#FFFBF0";
    g2.fillRect(Math.floor(prnd()*CW),Math.floor(prnd()*CH),1,1);}
  g2.globalAlpha=1;
  g2.translate(0,PLANTOP);                              /* the paper's top margin (PLANTOP): everything below is on the plan */
  const zoomIn=()=>{g2.save();g2.beginPath();g2.rect(0,0,CW,w.H*s);g2.clip();g2.translate(V.tx,V.ty);g2.scale(V.z,V.z);};
  if(V.on)zoomIn();                                     /* zoomed: the ground of the plan, and only it, drawn larger round where you are */
  const col={...BASECOL,...(typeof MAPCOL!=="undefined"?MAPCOL:{})};
  let own=false;                                        /* a world's own drawing drew a panel (grep "A WORLD'S OWN DRAWING OF ITS MAP") */
  PLANDIRDREW=new Set();                                /* and the panels the directory look drew (grep "THE DIRECTORY LOOK OF THE MAP") */
  panels.forEach(p2=>{const ww=WORLDS[p2.world];
    const drew=planOwn(g2,p2,ww,s,V.z);if(drew){if(drew==="own")own=true;return;}   /* the directory look draws the doors in gold, so the line under the plan still says so */
    for(let y=0;y<ww.H;y++)for(let x=0;x<ww.W;x++)
      planTile(g2,ww,x,y,(x+p2.ox)*s,(y+p2.oy)*s,s,col);});
  /* the folds: a shade on one side of the crease and a highlight on the other, because a fold is
     a ridge and a ridge has two sides. Over the tiles, since the paper is folded with the map on
     it — this is the one mark on the plan that is not a thing in the city. */
  [Math.round(CW/3),Math.round(CW*2/3)].forEach(fx2=>{
    g2.fillStyle="rgba(96,80,46,.13)";g2.fillRect(fx2,-PLANTOP,1,w.H*s+PLANTOP);
    g2.fillStyle="rgba(255,250,235,.30)";g2.fillRect(fx2+1,-PLANTOP,1,w.H*s+PLANTOP);});
  const vg=g2.createRadialGradient(CW/2,w.H*s/2,Math.min(CW,w.H*s)*0.32,
                                   CW/2,w.H*s/2,Math.max(CW,w.H*s)*0.62);
  vg.addColorStop(0,"rgba(58,44,20,0)");vg.addColorStop(1,"rgba(58,44,20,.16)");
  g2.fillStyle=vg;g2.fillRect(0,-PLANTOP,CW,w.H*s+PLANTOP);
  /* zoomed, only the GROUND is drawn larger (the tiles or the world's own drawing, the folds, the shade): every word, mark and
     the ◉ from here on stands where the zoom puts its place (Z), at the size it has at zoom 1, inside the plan */
  const pinned=()=>{g2.save();g2.beginPath();g2.rect(0,0,CW,w.H*s);g2.clip();};
  if(V.on){g2.restore();pinned();}
  const Z=V.on?(x,y)=>[V.tx+V.z*x,V.ty+V.z*y]:null;
  const es=lang==="es";
  const flags=worldFlags();   /* the same facts the mural reads */
  g2.textAlign="center";
  const words=[];                                       /* every word written on the plan, for the ring to keep clear of */
  (typeof TOWNLBL!=="undefined"?TOWNLBL:[]).forEach(l=>{
    if(l.when&&!l.when(flags))return;
    /* a label with no `world` belongs to the first panel, which is what every row meant before
       there was more than one — so an existing pack's labels do not move */
    const pn=l.world?planPanelOf(l.world):panels[0];if(!pn)return;
    if(PLANDIRDREW.has(pn.world)){planDirLabel(g2,l,pn,s,es,Z,words);return;}   /* in the directory look's own hand (grep "THE DIRECTORY LOOK OF THE MAP") */
    g2.font="700 "+(l.s||10)+"px sans-serif";g2.fillStyle=l.c||"#3A2F17";
    const t=es?l.es:l.en;let lx=(l.x+pn.ox)*s,ly=(l.y+pn.oy)*s;if(Z)[lx,ly]=Z(lx,ly);lx+=(l.dx||0);
    g2.fillText(t,lx,ly);words.push(planWord(g2,t,lx,ly));});
  /* the caption had 8px and no room. 9px, a letter of tracking and four more pixels of paper: it
     is the line that explains the two colours, and it was the smallest type in the game.
     It promises the ◉ only where the ◉ is drawn: the same planHere() answers both, so the words and
     the paper cannot disagree. Where a ◉ is drawn the line is the same, letter for letter, as before. */
  const dot=planHere();
  if(V.on)g2.restore();                                 /* the line under the plan is not zoomed: it is the paper's own */
  g2.fillStyle="rgba(58,44,20,.10)";g2.fillRect(0,w.H*s,CW,18);
  g2.fillStyle="#7B7361";g2.font="600 9px ui-monospace,monospace";
  if(g2.letterSpacing!==undefined)g2.letterSpacing="0.4px";
  const cap=own?(dot?(es?"◉ estás aquí":"◉ you are here"):""):(es?"puertas y escaleras en dorado":"doors & stairs in gold")+(dot?(es?" · ◉ estás aquí":" · ◉ you are here"):"");
  g2.fillText(cap,CW/2,w.H*s+12);if(!V.on)words.push(planWord(g2,cap,CW/2,w.H*s+12));   /* zoomed, the ring is held inside the plan, clear of it */
  if(g2.letterSpacing!==undefined)g2.letterSpacing="0px";
  if(V.on)pinned();
  const ring=youRing(dot),[dx2,dy2]=!dot?[0,0]:Z?Z(dot[0]*s+s/2,dot[1]*s+s/2):[dot[0]*s+s/2,dot[1]*s+s/2];   /* where the ◉ is drawn */
  if(ring){                                                     /* a ring: your glow and shadow go UNDER the marker */
    const hal=g2.createRadialGradient(dx2,dy2,1,dx2,dy2,15);
    hal.addColorStop(0,"rgba(122,63,224,.34)");hal.addColorStop(1,"rgba(122,63,224,0)");
    g2.fillStyle=hal;g2.beginPath();g2.arc(dx2,dy2,15,0,7);g2.fill();
    g2.fillStyle="rgba(58,44,20,.30)";
    g2.beginPath();g2.ellipse(dx2+1,dy2+4,5.4,2.2,0,0,7);g2.fill();}
  drawPlanMarks(g2,s,Z); /* the marks go UNDER the dot: you can always see yourself */
  if(ring){const lw=2.2,rc=ring+lw/2;                                         /* and the ring over them: nothing covers you */
    const clear=ringClear(g2,words,dx2,dy2,rc,lw+2);                          /* and you cover no word: see-through over its letters */
    g2.save();g2.strokeStyle="#F2F1EA";g2.lineWidth=lw+2;g2.beginPath();g2.arc(dx2,dy2,rc,0,7);g2.stroke();
    g2.strokeStyle="#7A3FE0";g2.lineWidth=lw;g2.beginPath();g2.arc(dx2,dy2,rc,0,7);g2.stroke();g2.restore();
    if(clear)clear();}
  else if(dot){
    const hal=g2.createRadialGradient(dx2,dy2,1,dx2,dy2,13);     /* you are a light on the paper */
    hal.addColorStop(0,"rgba(122,63,224,.34)");hal.addColorStop(1,"rgba(122,63,224,0)");
    g2.fillStyle=hal;g2.beginPath();g2.arc(dx2,dy2,13,0,7);g2.fill();
    g2.fillStyle="rgba(58,44,20,.30)";
    g2.beginPath();g2.ellipse(dx2+1,dy2+4,5.4,2.2,0,0,7);g2.fill();
    g2.fillStyle="#7A3FE0";g2.beginPath();g2.arc(dx2,dy2,5,0,7);g2.fill();
    g2.strokeStyle="#F2F1EA";g2.lineWidth=2;g2.stroke();
    g2.fillStyle="rgba(255,255,255,.40)";
    g2.beginPath();g2.arc(dx2-1.6,dy2-1.8,1.7,0,7);g2.fill();}
  if(V.on)g2.restore();
  mapLegend();
}
/* ---- WHAT THE PLAN SAYS UNDER ITSELF, AND IT MAY NOT SAY A FALSE THING ----
   The owner asked that once no quests are left, their legend go too, since nothing is
   marked. The legend already hid itself; the
   CAPTION did not. With every quest done and not one mark on the paper, the line under the map
   still read "tap a mark to make it your destination" — an instruction to do something that is not
   possible, which is the same fault as a save that fails quietly and a map that draws another
   street: a surface saying a thing that is not true. It says what is actually there now. */
function mapNoteSet(){
  mapArrowHint();                                                  /* the line under the switch reads the same choice */
  const t=T(),pl=t.plan||{},n=$("mapNote");if(!n)return;
  if(mapDest){n.textContent="🎯 "+destName()+(pl.chosen?"  ·  "+pl.chosen:"");return;}
  const here="📍 "+t.locs[world]+(world===PL.upstairs?"  ·  ⇧":"");
  const any=planMarks().length;
  n.textContent=here+(any&&pl.tap?"  ·  "+pl.tap:(pl.none?"  ·  "+pl.none:""));
}
/* ---- THE LINE UNDER THE MAP KEEPS ITS HEIGHT WHILE THE MAP IS OPEN (2026-11-07) ----
   It names where you are going, and a long name takes it onto a second line. The box sits in the middle of the screen,
   so the box grew by that line and the plan above it moved by half of it, about 10 px on a phone held upright, under
   the finger that had just chosen; clearing it moved the plan back. Choosing or clearing must never move the map. So as
   the map opens, and whenever the window changes size while it is open, the line is given the height of the tallest
   thing it can say from here: where you stand, or where you are going, for every person and place it could name. Where
   every one of them fits on one line, as on a laptop, nothing changes. */
function mapNoteHold(){
  const n=$("mapNote");if(!n||!n.getClientRects().length)return;
  const t=T(),pl=t.plan||{},was=n.textContent,tail=pl.chosen?"  ·  "+pl.chosen:"",names=new Set(Object.values(t.locs||{}));
  Object.keys(WORLDS).forEach(id=>(WORLDS[id].npcs||[]).forEach(q=>{const nm=npcName(q.npc);if(nm)names.add(nm);}));
  n.style.minHeight="";
  const keep=mapDest;mapDest=null;mapNoteSet();mapDest=keep;   /* where you stand, as the line says it with nothing chosen */
  let h=n.getBoundingClientRect().height;
  names.forEach(nm=>{n.textContent="🎯 "+nm+tail;h=Math.max(h,n.getBoundingClientRect().height);});
  n.textContent=was;mapArrowHint();
  if(h>0)n.style.minHeight=h+"px";}
/* ---- AND SOMEWHERE TO GO WHEN NOBODY WANTS ANYTHING ----
   He also asked to be able to pick a random destination. Everything the plan could do was tied
   to a quest, so the moment the city had nothing left to ask of you the map became a picture. This
   is the first thing on it that is not about quests at all: pick a person, anywhere in the city,
   and the arrow in the street will take you to them. Chosen from the people the pack declared —
   never the one you are already standing next to, because being sent where you are is not an
   answer. */
/* ONLY WHERE YOU CAN GO NOW, AND ITS FLAG ON THE DOOR (2026-11-07). It chose from every person the pack declares,
   so at the start of a game it sent you to the people of businesses not built yet, behind doors the street does not
   have, and it drew the flag of anyone in a room at that room's own tile numbers as if they were the street's: a
   flag in the middle of Calle Principal for somebody in an office upstairs. Now the people it chooses from are those
   in a place you can walk into now: where you stand, home, the park the leash leads to, the tram stops, and every
   place a door leads into from one of those, through the doors the city has today, so a business's people join the
   day its door is built. Its flag stands where the map shows that place: on a street the plan draws, where the person
   stands; in a room, on its building's door (planPlace, the answer the ◉ reads). Somebody the map cannot show is not
   chosen. Only the flag's place on the paper moves: the destination keeps where the person really stands, in their own
   world, which is what the street arrow, the line above the game and arriving read. */
function worldsNow(){ /* the places a player can walk into now, through the doors the city has */
  const seen=new Set(),todo=[],add=id=>{if(id&&WORLDS[id]&&!seen.has(id)){seen.add(id);todo.push(id);}};
  add(world);add(PL.home);if(PL.park&&PL.parkIn)add(PL.park);
  (typeof TRV!=="undefined"&&Array.isArray(TRV)?TRV:[]).forEach(d=>{if(d)add(d.w);});
  while(todo.length)portalsOf(todo.shift()).forEach(d=>{if(d.p)add(d.p.to);});
  return seen;}
/* AND NOT INTO THE BUILDING YOU ARE IN (2026-11-07). From the office every game starts in, nearly half its picks were
   somebody in the office or upstairs: a flag on your own door, which sends you nowhere. Now, in a room, anybody in a
   room of the building you are in is skipped, on any of its floors, while anybody elsewhere can be reached. Every room of
   a building stands at that building's door on the paper (planPlace), the door you are drawn at (planHere), so the
   building is read there. When nobody elsewhere can be reached it still picks inside, as before; on a street the plan
   draws there is no building to skip; and anybody within two steps of you is still skipped, everywhere. */
function mapRandomDest(){
  const pool=[],now=worldsNow(),door=planPanelOf(world)?null:planHere();   /* in a room: your building's door on the paper */
  Object.keys(WORLDS).forEach(id=>{
    if(!now.has(id))return;                                       /* not built yet, or no way in today */
    const pn=planPanelOf(id),at=pn?null:planPlace(id);if(!pn&&!at)return;   /* the map has to be able to show it */
    (WORLDS[id].npcs||[]).forEach(n=>{
    if(id===world&&Math.abs(n.x-px)+Math.abs(n.y-py)<=2)return;   /* not where you already are */
    if(!npcName(n.npc))return;                                    /* it has to be nameable */
    pool.push({w:id,x:n.x,y:n.y,who:n.npc,gx:pn?n.x+pn.ox:at.gx,gy:pn?n.y+pn.oy:at.gy,inside:!!(door&&!pn&&at.gx===door[0]&&at.gy===door[1])});});});
  const away=pool.filter(q=>!q.inside),from=away.length?away:pool;   /* the building you are in, only when nobody else can be reached */
  if(!from.length)return false;
  const p2=from[(DICE.roll("world")*from.length)|0];
  mapDest={w:p2.w,x:p2.x,y:p2.y,gx:p2.gx,gy:p2.gy,who:p2.who};
  drawTown();setWorldTag();mapNoteSet();
  return true;
}
function openMap(){
  drawTown();
  planZoomBtns();   /* only where the world asks for zoom (grep "A WORLD'S OWN DRAWING OF ITS MAP") */
  mapNoteSet();
  mapAnyBtn();
  mapArrowBtn();
  $("mapov").hidden=false;held=null;
  mapShown();
}
/* the button lives here rather than in the shell, so a pack gets it without touching its index */
function mapAnyBtn(){
  const host=$("mapNote");if(!host)return;
  let b=$("mapAny");
  if(!b){b=document.createElement("button");b.id="mapAny";b.type="button";
    b.style.cssText="display:block;width:100%;margin:2px 0 10px;padding:9px 12px;border-radius:10px;"+
      "border:1.5px solid var(--line,#C9C3B4);background:var(--bg,#F2F1EA);color:inherit;"+
      "font:600 .8rem/1.2 inherit;cursor:pointer;";
    b.addEventListener("click",()=>{mapRandomDest();mapAnyBtn();});
    host.parentNode.insertBefore(b,host.nextSibling);}
  const t=(T().plan||{});
  b.textContent=t.any||uiDef("plan","any");
}
$("mapbtn").addEventListener("click",openMap);
/* tapping a mark is how a destination is chosen — the plan is the only place it can be, because
   the plan is the only place you can see them all at once (the owner asked to choose
   his destination). A tap in open ground changes nothing: a miss must never clear what you picked. */
/* WHERE THE FINGER IS ON THE PAPER (2026-11-07). A click was read as if the paper filled its box, and it does not: the
   shell lets the plan be no taller than most of the screen and fits it inside its box (object-fit), so wherever the
   box is wider than the paper (a laptop, a tablet or a phone held sideways) the paper sits in the middle with a margin
   each side, and a finger on a marker landed tiles away from it: on a laptop eight markers in nine chose nobody. The
   paper is found inside its box the way the browser fits it there, and a click in the margin beside it is a miss,
   which changes nothing, like a click on empty paper. */
function mapPaperAt(c,x,y){ /* the screen point x,y in the plan's own pixels, or null where it is beside the paper */
  const r=c.getBoundingClientRect();if(!r.width||!r.height||!c.width||!c.height)return null;
  const cs=getComputedStyle(c),n=v=>parseFloat(v)||0,fit=cs.objectFit;
  const L=r.left+n(cs.borderLeftWidth)+n(cs.paddingLeft),T=r.top+n(cs.borderTopWidth)+n(cs.paddingTop);
  const W=r.right-n(cs.borderRightWidth)-n(cs.paddingRight)-L,H=r.bottom-n(cs.borderBottomWidth)-n(cs.paddingBottom)-T;
  let kx=W/c.width,ky=H/c.height;
  if(fit==="contain"||fit==="scale-down")kx=ky=Math.min(kx,ky,fit==="scale-down"?1:Infinity);
  else if(fit==="cover")kx=ky=Math.max(kx,ky);else if(fit==="none")kx=ky=1;
  const pos=String(cs.objectPosition||"50% 50%").split(/\s+/),at=(v,free)=>/%$/.test(v)?free*parseFloat(v)/100:n(v);
  const X=(x-L-at(pos[0]||"50%",W-c.width*kx))/kx,Y=(y-T-at(pos[1]||"50%",H-c.height*ky))/ky;
  return (X<0||Y<0||X>c.width||Y>c.height)?null:[X,Y];}
$("mapcv").addEventListener("click",e=>{
  const at=mapPaperAt($("mapcv"),e.clientX,e.clientY),s=10;if(!at)return;
  if(planView.on){const V=planView;mapPick((at[0]/V.k-V.tx)/V.z/s,(at[1]/V.k-PLANTOP-V.ty)/V.z/s);return;}   /* read back through the zoom */
  mapPick(at[0]/s,(at[1]-PLANTOP)/s);});
$("mapClose").addEventListener("click",()=>{$("mapov").hidden=true;});
function openTravel(){
  const t=T().pass,list=$("tvList");
  $("tvTitle").textContent=t.title;$("tvNote").textContent=t.note;$("tvClose").textContent=t.close;
  list.innerHTML="";
  TRV.forEach(d=>{const b=document.createElement("button");b.className="opt";
    b.textContent=(d.w===world?"◉ ":"🚋 ")+T().locs[d.w]+(d.w===world?" · "+t.here:"");
    if(d.w===world){b.disabled=true;b.style.opacity=".55";}
    else b.addEventListener("click",()=>{$("travel").hidden=true;
      /* a line with platforms gives you the ride; anything else still travels the way it always
         did. The ride is what a tram ADDS, not a new rule about how travel works, so a pack with no
         TROLLEYAT is byte-for-byte unchanged here. */
      if(rideCan()&&rideStart(d))return;
      const fromW=world,fromX=px,fromY=py;
      world=d.w;px=fx=d.x;py=fy=d.y;held=null;dir=d.dir;
      worldArrived(fromW,fromX,fromY);});
    list.appendChild(b);});
  const s=document.createElement("button");s.className="opt";s.disabled=true;s.style.opacity=".45";
  s.textContent="🏗️ "+t.soon;list.appendChild(s);
  $("travel").hidden=false;
}
$("tvClose").addEventListener("click",()=>{$("travel").hidden=true;
  /* step back off the stop so it can re-trigger later. TRV already declares where each stop
     stands you — reading it here means the engine stops naming this pack's two worlds. */
  const d=(typeof TRV!=="undefined"?TRV:[]).find(t=>t.w===world);
  if(d){px=fx=d.x;py=fy=d.y;dir=d.dir||"down";}
  checkTalk();});
/* ---------- Xochi's wardrobe: equippable pet cosmetics, unlocked by the Designer quest ---------- */
let wdPet="fred";
const wdState=()=>wdPet==="fred"?wear:wearCat;
function wdDraw(){
  const g=$("wdpv").getContext("2d");
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,66,44);
  if(wdPet==="fred"){g.setTransform(1.9,0,0,1.9,1,-13);const od=officeDog();
    /* the office dog in the program (mq-v295): his card as DOG's preview drew it, standing, sitting or mid-step as he is, in what he wears now */
    if(od)dogCard(g,{...od,layT:0,howlT:0,digT:0,sniffT:0,happyT:0,loveT:0,curlT:0,task:null},1,0);else drawDog(g,1,0);}
  else{g.setTransform(1.9,0,0,1.9,1,-16);const kc=CRIT.find(c=>isCat(c)&&c.wardrobe===true);
    /* the cat the wardrobe dresses, in the critters (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats): her card, as the preview drew it, in what she wears now */
    if(kc)drawGato(g,kc,1,0);else drawCat(g,1,0);}
}
function buildWearRow(rowId,key){
  const row=$(rowId);row.innerHTML="";
  const st2=wdState();
  const mk=col=>{const b=document.createElement("button");b.className="sw";
    if(col){b.style.background=col;b.setAttribute("aria-label",key+" "+col);}
    else{b.textContent="✕";b.setAttribute("aria-label",key+": none");}
    b.setAttribute("aria-pressed",st2[key]===col?"true":"false");
    b.addEventListener("click",()=>{wdState()[key]=col;save();
      [...row.children].forEach(x2=>x2.setAttribute("aria-pressed","false"));
      b.setAttribute("aria-pressed","true");wdDraw();});
    row.appendChild(b);};
  mk(null);WEAR[key].forEach(mk);
}
function openWardrobe(){
  const t=T();
  $("wdTitle").textContent=t.wdTitle;$("wdNote").textContent=t.wdNote;
  $("wdLbBandana").textContent=t.wdBandana;$("wdLbCollar").textContent=t.wdCollar;$("wdLbCape").textContent=t.wdCape;
  $("wdClose").textContent=t.closeSet;
  $("wdTabF").setAttribute("aria-pressed",wdPet==="fred"?"true":"false");
  $("wdTabC").setAttribute("aria-pressed",wdPet==="cat"?"true":"false");
  const cape=wdPet==="fred"; /* Canela wears bandanas and collars only */
  $("wdLbCape").hidden=!cape;$("wdRowCape").hidden=!cape;
  buildWearRow("wdRowBandana","bandana");buildWearRow("wdRowCollar","collar");
  if(cape)buildWearRow("wdRowCape","cape");
  wdDraw();$("wardrobe").hidden=false;held=null;
}
$("wdTabF").addEventListener("click",()=>{wdPet="fred";openWardrobe();});
$("wdTabC").addEventListener("click",()=>{wdPet="cat";openWardrobe();});
$("wdClose").addEventListener("click",()=>{$("wardrobe").hidden=true;});
/* ---------- Trolley Pass: your save as a transit pass (cartridge model — the save
   lives on-device like a Game Boy battery save; the pass is the link cable).
   Share it to your other device, or scan the QR with its camera. ---------- */
const b64u=s2=>btoa(unescape(encodeURIComponent(s2))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64u=s2=>decodeURIComponent(escape(atob(s2.replace(/-/g,"+").replace(/_/g,"/"))));
/* THE LONGEST PASS THE GAME READS (mq-v265). A pass is text somebody else may have written, and a link of any length was
   decoded, read and washed before anything was asked of it. So the address is counted first, from its # on (where a world
   is served from does not count), and a link longer than PASSMAX is refused whole, before a letter of it is matched or
   decoded: the player sees what a link that cannot be read has always shown, the opening page and no card, and nothing
   kept on the device changes.
   WHY 16,384 CHARACTERS. Far above any real pass: measured 2026-11-14 in the game this repository serves, a pass is about
   600 characters for a new game, 2,450 for a finished one and 2,740 with every paper, announcement and colour a game can
   collect; with every quest number a save can hold and its lists of papers and announcements full it is 6,905.
   Far below abuse: a browser carries an address over a hundred times longer (about two million characters in Chromium),
   and that is the room this takes away.
   The guard: test/engine.smoke.js, grep "THE PASS'S PANEL". */
const PASSMAX=16384;
function passURL(){
  save();
  const blob={v:1,l:lang,s:loadSave()};
  return location.href.replace(/#.*$/,"")+"#save="+b64u(JSON.stringify(blob)); /* href, not origin — file:// has origin "null" */
}
function readPass(){
  if(location.hash.length>PASSMAX)return null;   /* too long to be a pass: refused whole, before a letter of it is matched or decoded */
  const m=location.hash.match(/#save=([A-Za-z0-9\-_]+)/);
  if(!m)return null;
  try{const j=JSON.parse(unb64u(m[1]));
    if(j&&j.v===1){j.s=sanitizeSave(j.s);j.l=j.l==="es"?"es":"en";
      if(j.s)return j;}}catch(e){}
  return null;
}
function stripPassHash(){try{history.replaceState(null,"",location.pathname+location.search);}catch(e){}}
/* THE PASS'S PANEL OPENS WHATEVER THE CODE DOES, AND THE CODE IS DRAWN IN WHOLE SCREEN PIXELS (mq-v265).
   The library that draws the code throws when a link fits no code (2,953 characters is the most one holds). Nothing stood
   round it, and the panel was shown only after the drawing: with a big game the Pass button did nothing at all, and Share
   and Copy link, which need no code, were never offered. Now the code is made first and kept (passQR, nothing when it
   cannot be made), the panel opens either way, and where no code could be made the panel hides the one an earlier
   opening left and says so in one line, where the code would be (tpBig: the world's own word, or the engine's). A shell
   written before that line has no place for it, so the engine makes one.
   The code was also drawn one dot a square and stretched to 190 px by the stylesheet, which is never a whole number of
   pixels a square. passDraw sizes it once the panel is on the screen, by the room the panel has: the inside width of its
   box, and the tallest the box may grow less its padding and Close, so all of the code shows at once on a phone turned on
   its side. Each square is the largest whole number of SCREEN pixels that fits. A phone has two or three screen pixels to
   a pixel of the page, and counted in the page's pixels a finished game's code was 3 screen pixels a square on a phone
   where 4 fit. The picture is drawn at exactly that size, one dot of it to a screen pixel, so nothing is stretched, and
   its box is given that size in the page's pixels, which need not be a whole number of them (written on the element, so a
   world whose own stylesheet still says 190 px gets the same code). The light border of four squares stays. A window
   that changes size with the panel open is drawn again.
   MEASURED 2026-11-14, at 1.25, 1.5, 2, 2.625 and 3 screen pixels to a pixel of the page: a browser really at the ratio
   paints a box that is not a whole number of page pixels exactly, 19 of 19. A browser only told to pretend the ratio, as
   a test's or a developer's tools do, paints such a box on the nearest whole page pixel, and the code comes out a pixel
   or two wider or shorter (10 of 11): that is the pretending, not a screen.
   The guard: test/engine.smoke.js, grep "THE PASS'S PANEL". */
let passQR=null;
function passDraw(){
  const cv2=$("tpqr"),qr=passQR;
  cv2.hidden=!qr;if(!qr)return;
  const n=qr.getModuleCount(),q=4,sq=n+q*2,box=cv2.closest(".box")||cv2.parentElement,cs=getComputedStyle(box),f=v=>parseFloat(v)||0;
  const wide=box.getBoundingClientRect().width-f(cs.borderLeftWidth)-f(cs.borderRightWidth)-f(cs.paddingLeft)-f(cs.paddingRight);
  /* the tallest the box may grow counts only where the page says it in pixels. A share of the screen comes back as its own
     number ("90%"), and read as pixels it left room for a code one dot a square; that, and no limit at all, is no limit here */
  const tall=/px$/.test(cs.maxHeight)?f(cs.maxHeight):0;
  const high=tall?tall-f(cs.borderTopWidth)-f(cs.borderBottomWidth)-f(cs.paddingTop)-f(cs.paddingBottom)-$("tpClose").getBoundingClientRect().height:wide;
  const dp=window.devicePixelRatio||1,m=Math.max(1,Math.floor(Math.min(wide,high)*dp/sq)),px2=sq*m;   /* m and px2 are screen pixels */
  cv2.width=px2;cv2.height=px2;cv2.style.width=cv2.style.height=(px2/dp)+"px";
  const g=cv2.getContext("2d");
  g.fillStyle="#FFF";g.fillRect(0,0,px2,px2);
  g.fillStyle="#14121B";
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))g.fillRect((x+q)*m,(y+q)*m,m,m);
}
function openPass(){
  const t=T(),url=passURL();
  $("tpTitle").textContent=t.tpTitle;$("tpNote").textContent=t.tpNote;
  $("tpShare").textContent=t.tpShare;$("tpCopy").textContent=t.tpCopy;$("tpClose").textContent=t.closeSet;
  $("tpShare").hidden=!navigator.share;
  passQR=null;
  if(typeof qrcode!=="undefined"){try{const qr=qrcode(0,"L");qr.addData(url);qr.make();passQR=qr;}catch(e){}}
  let big=$("tpBig");
  if(!big){big=document.createElement("p");big.id="tpBig";$("tpqr").after(big);}
  big.textContent=t.tpBig;big.hidden=!!passQR||typeof qrcode==="undefined";
  $("settings").hidden=true;$("tpass").hidden=false;held=null;
  passDraw();   /* after the panel is shown: the code is sized by the room the panel has */
}
window.addEventListener("resize",()=>{if(!$("tpass").hidden)passDraw();});
$("openTp").addEventListener("click",openPass);
$("openMp").addEventListener("click",()=>{const t=T();
  $("mpTitle").textContent=t.mpTitle;$("mpNote").textContent=t.mpNote;$("mpClose").textContent=t.closeSet;
  $("settings").hidden=true;$("mpanel").hidden=false;held=null;});
$("mpClose").addEventListener("click",()=>{$("mpanel").hidden=true;});
$("tpClose").addEventListener("click",()=>{$("tpass").hidden=true;});
$("tpShare").addEventListener("click",()=>{navigator.share({title:GN(),url:passURL()}).catch(()=>{});});
$("tpCopy").addEventListener("click",()=>{const u=passURL();
  (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(u):Promise.reject())
    .then(()=>toast(T().tpCopied,1600)).catch(()=>{});});
/* ---------- fullscreen + admin ---------- */
let admin=false,brush="#";
$("fsbtn").addEventListener("click",()=>{
  const vp=$("vp"),fs=vp.classList.toggle("fs");
  document.body.classList.toggle("noscroll",fs);
  /* the WHOLE PAGE goes full screen, not the view: in full screen a browser takes no input on anything outside the element it
     shows, and the barber's chair and the closet open outside the view, so in full screen they showed and answered nothing,
     Done included (the owner's goal of 2026-11-15). With the page itself in full screen nothing is outside it; the view
     still fills the screen by its own class, as on a phone, which has no browser full screen at all */
  const root=document.documentElement;
  if(fs&&root.requestFullscreen)root.requestFullscreen().catch(()=>{});
  else if(!fs&&document.fullscreenElement){fsLive=false;document.exitFullscreen().catch(()=>{});}
  /* a kitchen page open when full screen is entered goes inside the view, and one open when it is left goes back out (sprint 6) */
  if(fs){if(kitNow&&$("reader")&&!$("reader").hidden&&$("reader").dataset.kit)readerSeat(true);}else readerSeat(false);
  docBesideV=null;
  setTimeout(sizeCanvas,80);
});
/* the browser's own way out (Escape, or a swipe on a tablet) tells the page only by this event: the view's full-screen class
   and the page held still go with it, and a kitchen page inside the view goes home, so ONE press of the button goes back in
   (it took two, the first only taking the class off). Leaving by the button or by a card took the class off already */
let fsLive=false;   /* the browser's full screen is on and the game did not ask to leave it: set when it is entered, cleared when the game itself leaves */
document.addEventListener("fullscreenchange",()=>{
  if(document.fullscreenElement)fsLive=true;
  else{if(fsLive&&$("vp").classList.contains("fs")){$("vp").classList.remove("fs");document.body.classList.remove("noscroll");readerSeat(false);docBesideV=null;}fsLive=false;}
  setTimeout(sizeCanvas,80);});
try{admin=localStorage.getItem(SK("admin"))==="1";}catch(e){}
function applyAdmin(){
  $("brushes").hidden=!admin;
  $("teOpen").hidden=!admin; /* the theme editor is admin-mode tooling; the ✨ Custom result is for everyone */
  $("stkRow").hidden=!admin;$("lbStakes").hidden=!admin;
  $("admOn").setAttribute("aria-pressed",admin?"true":"false");
  $("admOff").setAttribute("aria-pressed",admin?"false":"true");
  mqStore(SK("admin"),admin?"1":"0");
  if(kitBuildReady)kitBuildShow();   /* builder mode on a kitchen wall (grep "THE KITCHEN BUILDER") */
}
$("admOn").addEventListener("click",()=>{admin=true;applyAdmin();toast(T().admToast,3400);});
/* Stakes toggle — admin tooling. Hearts are off by default in an open world, but they
   stay one tap away for a mini-game or a challenge. Per device, never in the save. */
function applyStakes(){
  const on=stakesMode()==="hearts";
  $("stkRow").hidden=!admin;
  $("stkNone").setAttribute("aria-pressed",on?"false":"true");
  $("stkHearts").setAttribute("aria-pressed",on?"true":"false");
  hud();
}
function setStakes(m){
  stakesAdmin={mode:m};
  mqStore(SK("stakes"),m);
  if(m==="hearts"&&hearts<=0)hearts=startHearts();
  applyStakes();save();toast(T().stkToast(m),3000);
}
$("stkNone").addEventListener("click",()=>setStakes("none"));
$("stkHearts").addEventListener("click",()=>setStakes("hearts"));
$("admOff").addEventListener("click",()=>{admin=false;applyAdmin();});
document.querySelectorAll("#brushes button[data-b]").forEach(b=>{
  if(b.dataset.b===brush)b.setAttribute("aria-pressed","true");
  b.addEventListener("click",()=>{brush=b.dataset.b;
    document.querySelectorAll("#brushes button[data-b]").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));});
});
function setTile(x,y,ch){
  const w=CW();
  if(x<=0||y<=0||x>=w.W-1||y>=w.H-1)return;
  if(w.grid[y][x]==="N")return;
  if(portalAt(world,x,y))return; /* never paint over stairs/exits */
  if(w.rows[y][x]==="Y")return; /* nor the trolley stop — transit infrastructure is sacred */
  const prev=w.rows[y][x];
  w.rows[y]=w.rows[y].slice(0,x)+ch+w.rows[y].slice(x+1);
  w.grid[y][x]=ch;
  try{const ed=JSON.parse(localStorage.getItem(SK("edits"))||"[]");ed.push({m:world,x,y,ch,prev});
    localStorage.setItem(SK("edits"),JSON.stringify(ed.slice(-400)));}catch(e){}
}
$("undoBtn").addEventListener("click",()=>{
  let ed=[];try{ed=JSON.parse(localStorage.getItem(SK("edits"))||"[]");}catch(e){}
  if(!ed.length){toast(T().undoEmpty,1500);return;}
  const e2=ed.pop(),w=WORLDS[e2.m||PL.home];
  const back=(e2.prev!==undefined&&e2.prev!==null)?e2.prev:w.rows0[e2.y][e2.x];
  w.rows[e2.y]=w.rows[e2.y].slice(0,e2.x)+back+w.rows[e2.y].slice(e2.x+1);
  if(w.grid[e2.y][e2.x]!=="N")w.grid[e2.y][e2.x]=back;
  mqStore(SK("edits"),JSON.stringify(ed));
  toast(T().undoToast,1200);
});
function paintAt(clientX,clientY){
  if(camMode==="iso"||camMode==="3d"){toast(T().isoEdit,2200);return;} /* tap→tile math is top-down */
  const r=cv.getBoundingClientRect();
  let dw=r.width,dh=r.height,ox=0,oy=0;const ar=VW/VH;
  if(dw/dh>ar){const w2=dh*ar;ox=(dw-w2)/2;dw=w2;}else{const h2=dw/ar;oy=(dh-h2)/2;dh=h2;}
  const gx=Math.floor(((clientX-r.left-ox)/dw*VW+camXg)/TS);
  const gy=Math.floor(((clientY-r.top-oy)/dh*VH+camYg)/TS);
  if(gx===px&&gy===py)return;
  if(brush==="npc"){npcAt(gx,gy);return;}
  setTile(gx,gy,brush);
}
/* swipe-to-move: touch anywhere on the game, drag = walk (floating direction), release = stop.
   In admin mode a TAP (no drag) paints; a drag still moves — best of both. */
let swActive=null,swSX=0,swSY=0,swMoved=false;
function swEnd(e){
  if(e.pointerId!==swActive)return;
  /* a tap, not a drag, on a kitchen place in the 3D picture opens it (grep "THE KITCHEN LAYOUT"); false in a world with none */
  const pinched=camPinched(e.pointerId);   /* a finger lifted from a pinch is neither (grep "THE CAMERA'S ZOOM"); false without one */
  const kit=!swMoved&&!pinched&&!DRONE.on&&e.type==="pointerup"&&kitTap(e.clientX,e.clientY);
  if(admin&&!swMoved&&!pinched&&!DRONE.on&&!kit)paintAt(e.clientX,e.clientY);   /* the drone's first slice is read-only: a tap while flying paints nothing (#271) */
  if(ctl==="swipe")held=null;
  swActive=null;
}
[cv,$("cv3")].filter(Boolean).forEach(el=>{ /* both canvases: the 3D camera swapped
  the surface and took the swipe control with it (the owner found movement broken) */
  el.addEventListener("pointerdown",e=>{
    if($("world").hidden)return;
    swActive=e.pointerId;swSX=e.clientX;swSY=e.clientY;swMoved=false;
    try{el.setPointerCapture(e.pointerId);}catch(err){}
    e.preventDefault();
  });
  el.addEventListener("pointermove",e=>{
    if(e.pointerId!==swActive)return;
    if(camPinching()){held=null;return;}   /* two fingers are zooming, not walking (grep "THE CAMERA'S ZOOM"); never, without one */
    const dx=e.clientX-swSX,dy=e.clientY-swSY;
    if(Math.hypot(dx,dy)>10)swMoved=true;
    if(ctl==="swipe"){
      if(Math.hypot(dx,dy)<14){held=null;return;}
      held=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
    }
  });
  el.addEventListener("pointerup",swEnd);el.addEventListener("pointercancel",swEnd);
});
try{(JSON.parse(localStorage.getItem(SK("edits"))||"[]")).forEach(e2=>{
  const w=WORLDS[e2&&(e2.m||PL.home)];if(!w)return;
  if(e2&&w.grid[e2.y]&&w.grid[e2.y][e2.x]!=="N"&&!(e2.x<=0||e2.y<=0||e2.x>=w.W-1||e2.y>=w.H-1)){
    w.rows[e2.y]=w.rows[e2.y].slice(0,e2.x)+e2.ch+w.rows[e2.y].slice(e2.x+1);w.grid[e2.y][e2.x]=e2.ch;}});}catch(e){}
/* ---------- owner-created characters (admin ➕ brush) — per-device, like map edits.
   Records: {n:name, w:world, x, y, lk:{shirt,skin,hair,style}}. Names are data:
   length-clamped, rendered only via textContent/canvas. A name matching a dog egg
   (the star dog's name, as it is now) joins as a beagle critter instead of a person. */
const NPCSTYLES=["cap","long","curly","spiky","pony","afro","buzz","braids","buns","broccoli","fade","mullet"];
const sanName=s2=>String(s2||"").replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,24);
/* a typed line for the room sheet: control characters out, everything else as typed —
   it is only ever shown through textContent, so a "<3" stays a "<3" */
const sanLine=s2=>String(s2||"").replace(/[\u0000-\u001f]/g,"").trim().slice(0,140);
const hexOK=v=>typeof v==="string"&&/^#[0-9A-Fa-f]{6}$/.test(v);
function randLook(){const pick=a=>a[Math.floor(DICE.roll("people")*a.length)];
  return {shirt:pick(SWATCH.shirt),skin:pick(SWATCH.skin),hair:pick(SWATCH.hair),style:pick(NPCSTYLES)};}
let myNpcs=[];
try{myNpcs=(JSON.parse(localStorage.getItem(SK("npcs"))||"[]")||[]).slice(0,12);}catch(e){}
function npcPersist(){mqStore(SK("npcs"),JSON.stringify(myNpcs.slice(0,12)));}
function spawnCustom(rec){
  const name=sanName(rec.n);if(!name)return false;
  const w=WORLDS[rec.w];if(!w)return false;
  const x=rec.x|0,y=rec.y|0;
  const eg=eggFor(name);
  if(eg&&EGGSAFE[eg].dog){ /* a legendary dog joins the critter pass */
    if(CRIT.some(c=>DOGK.has(c.kind)&&(c.name||"").toLowerCase()===name.toLowerCase()))
      return true; /* the star is already in town — there is one of him (a playtest finding) */
    if(x<0||y<0||x>=w.W||y>=w.H||SOLID.has(w.grid[y][x])||w.grid[y][x]==="N")return false;
    CRIT.push({kind:"beagle",world:rec.w,x,y,fx:x,fy:y,c:"#E8C46A",name,egg:eg,
      moving:false,mt:0,dx:0,dy:0,face:1,next:0,sit:false,home:[x,y]});
    return true;}
  const lk=rec.lk||{};
  const look=hexOK(lk.shirt)&&hexOK(lk.skin)&&hexOK(lk.hair)
    ?{shirt:lk.shirt,skin:lk.skin,hair:lk.hair,style:NPCSTYLES.includes(lk.style)?lk.style:"cap"}
    :randLook();
  return !!addChill({name:{en:name,es:name},world:rec.w,x,y,look});}
/* ---------- El Parque 🌈 (IDEAS §13 preview, owner-signed) ----------
   Leash a dog and HE takes YOU — over the rainbow bridge to the park. Chill
   session, no clock: fetch, treats, howls. Crossing back plays a little recap.
   The park holds the preview customization: bandanas, and adopting your own
   dog (who gets the full beagle program). All per-device, in `mqpark`. */
/* ANIMAL PERSONALITIES (mq-v279; the owner's confirmed goals of 2026-11-19). Each animal draws
   one of three reactions once, by chance, the first time it is asked, and keeps it: EAGER turns and comes to you at once,
   PATIENT turns and waits, still, ALOOF ignores you a while. The chances are one table by kind, the engine's below, which a
   world may replace with its own PERSONACHANCE (same shape, numbers out of any total). THE NUMBERS ARE A DESIGN, NOT A
   MEASUREMENT: studies find pet personality varies one animal to the next and holds steady (cats along five factors, the
   "Feline Five", 2017; dogs along sociability, boldness and play), but none gives the share of each type. When a study
   does, change this table and nothing else. A world turns personalities on kind by kind in its own PERSONATAKE list
   ("dog", "cat", "pigeon", "parrot", "hummingbird", "butterfly"); a world that says nothing has none, and every animal
   reacts as it always has. A named dog's draw is kept with the park's picks (parkPrefs.persona), so it is the same dog on
   every visit; a trait added later (playful, shy) comes with its own chances in a table of this shape. */
const PERSONAS=Object.freeze(["eager","patient","aloof"]);
const PERSONAWAIT=4000;   /* ms an aloof animal goes on ignoring you before it turns */
const PERSONACHANCE_DEF=Object.freeze({dog:{eager:60,patient:30,aloof:10},cat:{eager:15,patient:30,aloof:55},
  pigeon:{eager:35,patient:50,aloof:15},parrot:{eager:50,patient:30,aloof:20},hummingbird:{eager:10,patient:40,aloof:50},
  butterfly:{eager:0,patient:40,aloof:60}});
function personaChance(k){const w=typeof PERSONACHANCE==="object"&&PERSONACHANCE&&Object.prototype.hasOwnProperty.call(PERSONACHANCE,k)?PERSONACHANCE[k]:PERSONACHANCE_DEF[k];
  return w&&typeof w==="object"?w:null;}
function personaKind(cr){return !cr?null:DOGK.has(cr.kind)?"dog":cr.kind==="gato"?"cat":cr.kind==="colibri"?"hummingbird":cr.kind==="butterfly"?"butterfly":cr.kind==="pigeon"?"pigeon":cr.kind==="loro"?"parrot":null;}   /* the pigeon and the parrot of the program by the table's own words (mq-v297) */
function personaOn(k){return typeof PERSONATAKE!=="undefined"&&Array.isArray(PERSONATAKE)&&PERSONATAKE.includes(k);}
/* one draw from the kind's chances; r, a number from 0 to 1, may be handed in so a check can hold it still */
function personaDraw(k,r){const w=personaChance(k),n=p=>w&&isFinite(+w[p])?Math.max(0,+w[p]):0;let tot=0;PERSONAS.forEach(p=>{tot+=n(p);});
  if(!(tot>0))return "patient";let x=(typeof r==="number"&&r>=0&&r<1?r:kindRoll(k))*tot;
  for(const p of PERSONAS){x-=n(p);if(x<0)return p;}return PERSONAS[PERSONAS.length-1];}
/* the kept draws, cleaned where they are read: a name of at most 40 letters and one of the three words, in a map with no prototype */
function personaClean(o){const m=Object.create(null);if(o&&typeof o==="object"&&!Array.isArray(o))
  Object.keys(o).slice(0,64).forEach(k=>{const v=o[k];if(typeof k==="string"&&k.length<=40&&PERSONAS.includes(v))m[k]=v;});return m;}
function personaOf(cr){const k=personaKind(cr);if(!k||!personaOn(k))return null;
  if(PERSONAS.includes(cr.persona))return cr.persona;
  /* KEPT EVERY VISIT (mq-v297; the owner's confirmed goal of 2026-11-23 on the birds): a named animal by its name, as always; an animal
     with no name by its kind and the square it lives on, so the parrot on his rod is the same parrot every visit */
  const key=cr.name||(Array.isArray(cr.home)&&cr.world?k+"@"+cr.world+":"+cr.home[0]+","+cr.home[1]:null);
  const kept=key&&parkPrefs.persona?parkPrefs.persona[key]:undefined;
  cr.persona=PERSONAS.includes(kept)?kept:personaDraw(k);
  if(key&&key.length<=40&&kept!==cr.persona){if(!parkPrefs.persona)parkPrefs.persona=Object.create(null);parkPrefs.persona[key]=cr.persona;parkPersist();}
  return cr.persona;}
/* a line in its personality's voice, from the world's own words (persona.<kind>.<reaction>, a list), {n} its name; none
   when the world has no words for it, so the reaction still shows and nothing is said in a language the world did not give */
function personaLine(cr,pe){const W=T().persona,k=personaKind(cr),L=W&&W[k]&&Array.isArray(W[k][pe])?W[k][pe]:null;
  /* an animal with no name is called by the world's word for its kind (personaWho), so no line has a gap in it (mq-v297) */
  const who=cr.name||((T().personaWho||{})[k])||"";
  return L&&L.length?String(L[Math.floor(critRoll(cr)*L.length)]).replace(/\{n\}/g,who):null;}
const parkPrefs={band:Object.create(null),collar:Object.create(null),dogs:[],train:{}};
/* THE PARK'S RECORD, READ AND CLEANED: one function, so a check can hand it a record and see what the game keeps of it
   (the course's kept paces, mq-v292); it is called once, here, as the page loads, exactly as the lines it holds ran before */
function parkLoad(raw){try{const p0=JSON.parse(raw||"{}");
  if(p0&&typeof p0==="object"){
    /* the bandanas' colours, cleaned where they are read as the collars' are (mq-v263): a saved colour that is not a colour is left out */
    {const bd=Object.create(null);if(p0.band&&typeof p0.band==="object"&&!Array.isArray(p0.band))
      Object.keys(p0.band).slice(0,64).forEach(k=>{const v=saveCol(p0.band[k]);if(v&&k.length<=40)bd[k]=v;});
      parkPrefs.band=bd;}
    /* the collars' colours (mq-v263), cleaned where they are read: a saved colour that is not a colour is left out, and
       that dog wears the collar he starts with. A null-prototype map, so no saved name can reach the object's own parts */
    {const cl=Object.create(null);if(p0.collar&&typeof p0.collar==="object"&&!Array.isArray(p0.collar))
      Object.keys(p0.collar).slice(0,64).forEach(k=>{const v=saveCol(p0.collar[k]);if(v&&typeof k==="string"&&k.length<=40)cl[k]=v;});
      parkPrefs.collar=cl;}
    parkPrefs.dogs=Array.isArray(p0.dogs)?p0.dogs.slice(0,24):[]; /* no adoption limit (owner) — just a sanity ceiling */
    parkPrefs.train=(p0.train&&typeof p0.train==="object")?p0.train:{};
    if(p0.persona)parkPrefs.persona=personaClean(p0.persona);   /* the kept personalities (mq-v279): written only once one is drawn */
    if(p0.pace)parkPrefs.pace=paceClean(p0.pace);   /* the kept paces on the course (mq-v292): written only once one is drawn */
    /* #264: the star dog's kept name, and how many dogs have been stubborn about a new one. Neither is
       written until something happens to write it, so a game that never names a star stores exactly
       what it stored before. */
    if(p0.star&&typeof p0.star==="object"&&sanName(p0.star.n))parkPrefs.star={n:sanName(p0.star.n),r:p0.star.r?1:0,stub:p0.star.stub};
    if(p0.stubs)parkPrefs.stubs=Math.max(0,Math.min(2,p0.stubs|0));}}catch(e){}}
try{parkLoad(localStorage.getItem(SK("park")));}catch(e){}
function parkPersist(){mqStore(SK("park"),JSON.stringify(parkPrefs));}
/* ---------- the star dog (#264): found by his ROLE, named from the pack's POOL ----------
   A pack marks one dog in CRITTERS with role:"star": the one the paw menu reaches from any room and
   the whistle carries across the city. The engine never knows what he is called. A pack may also
   declare DOGNAMES, a pool: a brand-new device picks one name from it (seeded, below) and keeps it in
   the park record, and the player may rename him like any adopted dog — never rehome him, he lives on
   the street. A device that has played here before keeps the name it has always seen, the map's.
   A pack that declares neither changes nothing here at all: no pick, no record, no rename. */
const starDog=()=>CRIT.find(c=>c.role==="star"&&isDog(c))||null;
const DOGPOOL=(()=>{const seen=new Set();
  return (typeof DOGNAMES!=="undefined"&&Array.isArray(DOGNAMES)?DOGNAMES:[]).map(sanName)
    .filter(n=>{const l=n.toLowerCase();if(!n||seen.has(l))return false;seen.add(l);return true;});})();
/* the pick, a pure function a test can sweep: the seed modulo the pool's size, stepping past a name
   another dog here already has */
function dogNamePick(pool,seed,taken){const n=pool.length;if(!n)return null;const s0=(seed>>>0)%n;
  for(let i=0;i<n;i++){const nm=pool[(s0+i)%n];if(!taken.includes(nm.toLowerCase()))return nm;}
  return null;}
/* one 32-bit seed from the platform's strong source, so the name a dog is given and kept is not tied to one run's starting
   number; on the dog's line of the dice only where the platform has no such source */
function dogSeed(){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0];}
  catch(e){return DICE.below("dog",4294967296);}}
(function nameStar(){const s=starDog();if(!s)return;
  if(parkPrefs.star)s.name=parkPrefs.star.n;
  else if(DOGPOOL.length){
    /* only a device that has never played here is named from the pool: a park record or a save from an
       earlier visit keeps the name that player knows, and storage that cannot be read keeps it too — a
       name that could not be kept is not picked */
    let before=true;try{before=localStorage.getItem(SK("park"))!==null||localStorage.getItem(SK("1"))!==null;}catch(e){}
    const nm=before?null:dogNamePick(DOGPOOL,dogSeed(),CRIT.filter(c=>isDog(c)&&c!==s).map(c=>String(c.name||"").toLowerCase()));
    if(nm)s.name=nm;
    parkPrefs.star={n:s.name,r:0};parkPersist();}
  starNow=s.name||null;})();
/* people made in admin mode spawn once the star has his name, so one named after him finds him here */
myNpcs=myNpcs.filter(r=>{try{return spawnCustom(r);}catch(e){return false;}});
/* every adopted dog befriends one particular townsperson (owner ask) — and some
   dogs roam the city to hang out at their friend's side */
const FRIENDW=PL.friends.filter(w=>WORLDS[w]); /* a role the pack has no world for is simply skipped */
function pickFriend(){ /* only townsfolk with room beside them for a dog */
  for(let i=0;i<12;i++){
    if(!FRIENDW.length)return null;
    const w=FRIENDW[Math.floor(DICE.roll("dog")*FRIENDW.length)];
    const ns=WORLDS[w].npcs;if(!ns.length)continue;
    const fr={w,key:ns[Math.floor(DICE.roll("dog")*ns.length)].key};
    if(friendSpot(fr))return fr;
  }
  return null;}
function friendSpot(fr){
  const w=fr&&WORLDS[fr.w];if(!w)return null;
  const f=w.npcs.find(n=>n.key===fr.key);if(!f)return null;
  return [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]
    .map(d=>[f.x+d[0],f.y+d[1]])
    .find(([x,y])=>x>0&&y>0&&x<w.W-1&&y<w.H-1&&!SOLID.has(w.grid[y][x])&&w.grid[y][x]!=="N")||null;}
function dogRecord(cr){return cr&&cr.name&&cr.role!=="office"?parkPrefs.dogs.find(d=>sanName(d.n)===cr.name):null;}   /* the office dog is never an adopted dog, whatever an adopted dog is called (mq-v295) */
function dogPlace(cr,rec){ /* the park, or the friend's side */
  if((rec.rehomed||rec.out)&&rec.friend){
    const s=friendSpot(rec.friend);
    if(s){cr.world=rec.friend.w;cr.x=s[0];cr.y=s[1];cr.fx=s[0];cr.fy=s[1];cr.home=[s[0],s[1]];return;}}
  cr.world=PL.park;cr.x=rec.x|0;cr.y=rec.y|0;cr.fx=cr.x;cr.fy=cr.y;cr.home=[cr.x,cr.y];}
function dogsRoam(newW){ /* rolled at every door: unseen dogs drift between the park
  and their friend's side; rehomed dogs live with their friend for good */
  let dirty=false;
  CRIT.forEach(cr=>{const rec=isDog(cr)?dogRecord(cr):null;
    if(!rec||!rec.friend||cr.world===newW||cr.task||(LEASH&&LEASH.cr===cr))return;
    if(rec.rehomed){if(cr.world!==rec.friend.w)dogPlace(cr,rec);return;}
    if(DICE.roll("dog")<0.3){rec.out=!rec.out;dogPlace(cr,rec);dirty=true;}});
  if(dirty)parkPersist();}
parkPrefs.dogs.forEach(d0=>{const n=sanName(d0.n);if(!n)return;
  const k=DOGK.has(d0.k)&&!DOGSOLE.has(d0.k)?d0.k:"beagle";   /* a world's own dog's kind is never an adopted dog's (mq-v295) */
  if(!d0.friend)d0.friend=pickFriend(); /* older pups get a friend assigned */
  const cr={kind:k,world:PL.park,x:d0.x|0,y:d0.y|0,fx:d0.x|0,fy:d0.y|0,
    c:hexOK(d0.c)?d0.c:"#E8C46A",friend:d0.friend,
    name:n,egg:eggFor(n),moving:false,mt:0,dx:0,dy:0,face:1,next:0,sit:false,home:[d0.x|0,d0.y|0]};
  if(d0.e==="mixed"&&EARKINDS.includes(k))cr.ears="mixed";   /* his ears as chosen at adoption (mq-v281), read only as one known word */
  dogPlace(cr,d0);
  CRIT.push(cr);});
parkPersist();
/* #281: every dog gets his bandana back, not only a beagle — the button gives one to any breed and the record keeps it by name */
CRIT.forEach(cr=>{if(isDog(cr)&&cr.name&&parkPrefs.band[cr.name])cr.band=parkPrefs.band[cr.name];});
CRIT.forEach(cr=>{if(isDog(cr)&&cr.name&&parkPrefs.collar[cr.name])cr.collar=parkPrefs.collar[cr.name];});   /* and his collar's colour (mq-v263) */
$("leash").addEventListener("click",()=>{
  if(!DOGK.has(petTarget)||!petCrit||world===PL.park)return;
  const c=petCrit;
  routineStop(c);
  LEASH={cr:c,w:c.world,x:c.home[0],y:c.home[1]};
  PARK={f:0,t:0,h:0,d:0};
  toast(T().leashToast(c.name||"🐶"),2400);
  setTimeout(()=>{
    const fromW=world;world=PL.park;px=fx=PL.parkIn[0];py=fy=PL.parkIn[1];dir=PL.parkIn[2];held=null;
    gearBarsHome(fromW);   /* this way into the park does not pass worldArrived: its fallen bars go up here (mq-v292) */
    c.world=PL.park;c.x=PL.parkDog[0];c.y=PL.parkDog[1];c.fx=c.x;c.fy=c.y;c.home=PL.parkDogHome.slice();c.follow=true;c.task=null;c.sit=false;
    c.leashT=wNow()+6500; /* the leash shows for the bridge crossing, then he's loose (on the world's clock) */
    if(BALL)BALL=null;
    warpT=performance.now()+450;portalT=performance.now()+900;portalHold=world+":"+px+","+py;
    save();setWorldTag();hud();checkTalk();
    setTimeout(()=>toast(T().parkArrive,3400),700);
  },900);
});
function parkExit(){
  const led=LEASH&&LEASH.cr;
  if(LEASH){const c=LEASH.cr; /* the leashed dog trots home; adopted dogs LIVE here */
    c.follow=false;c.task=null;c.world=LEASH.w;c.x=LEASH.x;c.y=LEASH.y;c.fx=c.x;c.fy=c.y;
    c.home=[c.x,c.y];LEASH=null;}
  if(BALL&&BALL.world===PL.park)BALL=null;
  const t=T();
  $("pkTitle").textContent=t.parkTitle;
  $("pkSum").textContent=t.parkSum(PARK.f,PARK.t,PARK.h,PARK.d);
  $("pkLove").textContent=t.parkLove;
  const tz=t.parkTeaser,sd=starDog(); /* a line written as a function says the name he has now (#264) */
  $("pkTeaser").textContent=typeof tz==="function"?tz((sd&&sd.name)||(led&&led.name)||""):tz;
  $("pkClose").textContent=t.parkClose;
  $("parkCard").hidden=false;
}
$("pkClose").addEventListener("click",()=>{$("parkCard").hidden=true;});
const BANDCOLS=[null,"#C0392B","#2E5FA8","#E0A430","#D77FA8","#7A9A4E"];
$("band").addEventListener("click",()=>{
  if(!DOGK.has(petTarget)||!petCrit)return;
  const c=petCrit,i=(BANDCOLS.indexOf(c.band||null)+1)%BANDCOLS.length;
  c.band=BANDCOLS[i];
  if(c.name){if(c.band)parkPrefs.band[c.name]=c.band;else delete parkPrefs.band[c.name];parkPersist();}
  toast(c.band?T().bandToast:T().bandOff,1600);
});
/* THE COLLAR'S COLOUR (mq-v263): a button beside the bandana's, shown when it is, for the dog you are beside. Each press
   takes the next of the same colours the bandana comes in; the first is the blue every collar starts as. His card and
   his body both wear it (drawBeagle and the others read cr.collar; the body reads dogLookOf), and it is kept by his
   name with his bandana. The button is made here, after the bandana's, so no shell has to carry it */
const COLLARCOLS=BANDCOLS.filter(Boolean).sort((a,b)=>(b==="#2E5FA8")-(a==="#2E5FA8"));
const collarBtn=$("collar")||(()=>{const b=document.createElement("button");b.className="talk treat";b.id="collar";b.hidden=true;$("band").after(b);return b;})();
collarBtn.addEventListener("click",()=>{
  if(!DOGK.has(petTarget)||!petCrit)return;
  const c=petCrit,i=(Math.max(0,COLLARCOLS.indexOf(saveCol(c.collar)||COLLARCOLS[0]))+1)%COLLARCOLS.length;
  c.collar=COLLARCOLS[i];
  if(c.name){if(i)parkPrefs.collar[c.name]=c.collar;else delete parkPrefs.collar[c.name];parkPersist();}
  toast(T().collarToast||"🔵",1600);
});
/* the two alebrije buttons (the owner asked for one button for a random look and another to step through
   that animal's looks): they act on the animal you are beside (the same target as the treat and the bandana),
   else on your own face paint. Random never repeats the current look; the toast says the look's name,
   which is how five names get learned without a menu (Pili). */
function alePress(random){
  const L=alebLooks();
  const c=(L&&DOGK.has(petTarget)&&petCrit)?petCrit:null;
  if(c){const key=aleKeyOf(c),cur=L.indexOf(aleLookOf(c));let i=(cur+1)%L.length;
    if(random){do{i=Math.floor(DICE.roll("dog")*L.length);}while(i===cur&&L.length>1);}
    aleSetPick(key,i);}
  else{const F=faceLooks();if(!F)return;const cur=alePick.hero%F.length;let i=(cur+1)%F.length;
    if(random){do{i=Math.floor(DICE.roll("people")*F.length);}while(i===cur&&F.length>1);}
    aleSetPick("you",i);}
}
/* one door for every pick — the buttons beside the bandana, the Settings menu, a barber's chair later */
function aleSetPick(key,i){
  if(key==="you"){const F=faceLooks();if(!F)return;alePick.hero=i;const lk=F[i];toast((T().youLb||"You")+" — "+(lk.name?(lk.name[lang]||lk.name.en):lk.id),1800);}
  else{const L=alebLooks();if(!L)return;alePick.animals[key]=i;const lk=L[i],c=CRIT.find(k=>aleKeyOf(k)===key);toast((c?aleLabelOf(c):npcName(key)||key)+" — "+(lk.name?(lk.name[lang]||lk.name.en):lk.id),1800);}
  alePersist();aleRowBuild();}
/* Settings → Alebrijes (the owner asked for a menu of alebrije styles): pick who — your
   face, or any animal with a name — then the look by its name. Built from content like the season row; hidden when
   the season hands out no looks. */
function aleSubjects(){const out=[];if(faceLooks())out.push(["you",T().aleYou||"You"]);
  if(alebLooks()){const seen=new Set();CRIT.forEach(c=>{if(typeof c.ale==="string"&&c.ale)return;   /* a critter keyed as the engine's own animal (the kitchen cat) is not listed, as that animal was not (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats) */
    const k=aleKeyOf(c);if(seen.has(k))return;seen.add(k);out.push([k,aleLabelOf(c)]);});}
  return out;}
let aleWho="you";
function aleRowBuild(){const row=$("aleRow"),lb=$("lbAle");if(!row)return;
  const subs=aleSubjects();const on=subs.length>0;row.hidden=!on;if(lb)lb.hidden=!on;
  /* #127: the drawer goes with its contents. An empty drawer with a name and an arrow is a
     promise the menu cannot keep. */
  {const d=$("drwSelf");if(d)d.hidden=!on;}
  row.innerHTML="";if(!on)return;
  if(!subs.some(s=>s[0]===aleWho))aleWho=subs[0][0];
  const sel=document.createElement("select");sel.id="aleWho";subs.forEach(([k,label])=>{const o=document.createElement("option");o.value=k;o.textContent=label;if(k===aleWho)o.selected=true;sel.appendChild(o);});
  sel.addEventListener("change",()=>{aleWho=sel.value;aleRowBuild();});row.appendChild(sel);
  const L=aleWho==="you"?faceLooks():alebLooks();if(!L)return;
  const cur=aleWho==="you"?((alePick.hero%L.length)+L.length)%L.length:L.indexOf(alebLookFor(null,aleWho));
  L.forEach((lk,i)=>{const b=document.createElement("button");b.dataset.look=lk.id;b.textContent=lk.name?(lk.name[lang]||lk.name.en):lk.id;
    b.setAttribute("aria-pressed",i===cur?"true":"false");b.addEventListener("click",()=>aleSetPick(aleWho,i));row.appendChild(b);});}
if($("aleRnd")){$("aleRnd").addEventListener("click",()=>alePress(true));$("aleNext").addEventListener("click",()=>alePress(false));}
$("love").addEventListener("click",()=>{ /* a button to tell him you love him (asked for) */
  if(!DOGK.has(petTarget)||!petCrit)return;
  const c=petCrit;
  routineStop(c);
  c.loveT=dogHappy(c,wNow());
  c.sit=true;c.layT=0;c.next=c.loveT+200;
  try{musChirp();}catch(e){}
  const L=T().loveLines||[];if(L.length)toast("💗 "+L[Math.floor(DICE.roll("people")*L.length)],3200);
});
/* breeds and coats: a beagle is lemon by canon; labs and chihuahuas choose */
const BREEDS={beagle:["#E8C46A"],
  lab:["#E0C070","#6E4B2F","#33302C"],
  chi:["#C9975C","#EAD9BC","#33302C","#F2EDE4"]};
let adoptB="beagle",adoptC="#E8C46A",adoptPe="surprise",adoptE="up";
/* THE EARS HE CHOOSES (mq-v281): for a short-eared kind (EARKINDS), where the world gives the words (earPick: label, up, mixed),
   the card offers both up, or one up and one folded; made beside the coat row as the personality row is, hidden otherwise */
function adoptEarRow(){const nm=$("adoptName"),box=nm&&nm.parentNode;if(!box)return null;let row=$("adoptEars");
  const W=T().earPick,on=EARKINDS.includes(adoptB)&&!!W&&typeof W==="object";
  if(!row){if(!on)return null;const lb=document.createElement("label");lb.id="lbEars";row=document.createElement("div");row.id="adoptEars";row.className="optrow";
    ["up","mixed"].forEach(k=>{const b=document.createElement("button");b.type="button";b.dataset.ear=k;b.addEventListener("click",()=>{adoptE=k;adoptPaint();});row.appendChild(b);});
    const at=$("lbPersona")||nm;box.insertBefore(lb,at);box.insertBefore(row,at);}
  const lb=$("lbEars");row.hidden=!on;if(lb)lb.hidden=!on;if(!on)return row;
  if(lb)lb.textContent=String(W.label||"");
  row.querySelectorAll("button").forEach(b=>{b.textContent=String(W[b.dataset.ear]||b.dataset.ear);b.setAttribute("aria-pressed",b.dataset.ear===adoptE?"true":"false");});
  return row;}
/* THE PERSONALITY HE CHOOSES AT ADOPTION (mq-v280; the owner's confirmed goal of 2026-11-19). Where the world asks for the
   personality of a dog (PERSONATAKE) and gives the words for the choice (personaPick: label, eager, patient, aloof,
   surprise), the card offers the three and a choice to be surprised, drawn by chance as for any dog. The row is made here,
   beside the coat row, so no shell needs a line of its own, and is hidden where the world does not ask or gives no words.
   Its words are set as text, never as markup */
function adoptPersonaRow(){const nm=$("adoptName"),box=nm&&nm.parentNode;if(!box)return null;let row=$("adoptPersona");
  const W=T().personaPick,on=personaOn("dog")&&!!W&&typeof W==="object";
  if(!row){if(!on)return null;const lb=document.createElement("label");lb.id="lbPersona";row=document.createElement("div");row.id="adoptPersona";row.className="optrow";
    [...PERSONAS,"surprise"].forEach(k=>{const b=document.createElement("button");b.type="button";b.dataset.pe=k;b.addEventListener("click",()=>{adoptPe=k;adoptPaint();});row.appendChild(b);});
    box.insertBefore(lb,nm);box.insertBefore(row,nm);}
  const lb=$("lbPersona");row.hidden=!on;if(lb)lb.hidden=!on;if(!on)return row;
  if(lb)lb.textContent=String(W.label||"");
  row.querySelectorAll("button").forEach(b=>{b.textContent=String(W[b.dataset.pe]||b.dataset.pe);b.setAttribute("aria-pressed",b.dataset.pe===adoptPe?"true":"false");});
  return row;}
function adoptPaint(){
  document.querySelectorAll("#adoptBreeds button").forEach(b=>{
    b.textContent=(T().breeds||{})[b.dataset.b]||b.dataset.b;
    b.setAttribute("aria-pressed",b.dataset.b===adoptB?"true":"false");});
  const row=$("adoptCoats");row.innerHTML="";
  $("lbCoat").hidden=$("adoptCoats").hidden=BREEDS[adoptB].length<2;
  BREEDS[adoptB].forEach(c=>{
    const b=document.createElement("button");
    b.style.cssText="width:34px;height:34px;border-radius:50%;border:2px solid "+(c===adoptC?"var(--accent)":"var(--line)")+";background:"+c+";cursor:pointer;";
    b.addEventListener("click",()=>{adoptC=c;adoptPaint();});
    row.appendChild(b);});
  adoptEarRow();adoptPersonaRow();
}
document.querySelectorAll("#adoptBreeds button").forEach(b=>b.addEventListener("click",()=>{
  adoptB=b.dataset.b;adoptC=BREEDS[adoptB][0];adoptPaint();}));
$("adopt").addEventListener("click",()=>{ /* no limit — the city rehomes, it never deletes */
  $("adoptTitle").textContent=T().adoptAsk;$("adoptGo").textContent=T().adoptGo;$("adoptX").textContent=T().adoptX;
  $("lbBreed").textContent=T().adoptBreed;$("lbCoat").textContent=T().adoptColor;
  adoptB="beagle";adoptC="#E8C46A";adoptPe="surprise";adoptE="up";adoptPaint();
  $("adoptName").value="";$("adoptP").hidden=false;$("adoptName").focus();
});
$("adoptGo").addEventListener("click",()=>{
  const n=sanName($("adoptName").value);
  $("adoptP").hidden=true;
  if(!n)return;
  if(CRIT.some(c=>isDog(c)&&(c.name||"").toLowerCase()===n.toLowerCase())){
    toast(T().dupDog(n),2600);return;}
  const w9=WORLDS[PL.park];
  const spot=PL.parkAdopt.find(([x,y])=>
    !SOLID.has(w9.grid[y][x])&&!(x===px&&y===py)&&!CRIT.some(c=>c.world===PL.park&&c.x===x&&c.y===y))||PL.parkAdopt[0];
  const[ax,ay]=spot;
  const fr=pickFriend(); /* every pup gets one particular person in this city */
  const ears=adoptE==="mixed"&&EARKINDS.includes(adoptB)&&T().earPick?"mixed":undefined;   /* his ears as chosen, only where they could be (mq-v281) */
  CRIT.push({kind:adoptB,world:PL.park,x:ax,y:ay,fx:ax,fy:ay,c:adoptC,friend:fr,ears,
    name:n,egg:eggFor(n),moving:false,mt:0,dx:0,dy:0,face:1,next:0,sit:false,home:[ax,ay]});
  if(personaOn("dog")){const pe=PERSONAS.includes(adoptPe)?adoptPe:personaDraw("dog");CRIT[CRIT.length-1].persona=pe;   /* chosen, or drawn by chance for the surprise (mq-v280) */
    if(!parkPrefs.persona)parkPrefs.persona=Object.create(null);parkPrefs.persona[n]=pe;}
  parkPrefs.dogs.push(ears?{n,x:ax,y:ay,k:adoptB,c:adoptC,friend:fr,e:ears}:{n,x:ax,y:ay,k:adoptB,c:adoptC,friend:fr});parkPersist();
  toast(T().adoptDone(n),3200);
});
$("adoptX").addEventListener("click",()=>{$("adoptP").hidden=true;});
/* ---------- 🎓 training: sit, down, stay, come, follow ----------
   Every rep makes the next one likelier to land; a recent treat helps a lot
   ("he should do a recall most of the time — especially after a treat"). */
function nearestDog(){let best=null,bd=1e9;
  CRIT.forEach(c=>{if(!isDog(c)||c.world!==world)return;
    const d=Math.abs(c.x-px)+Math.abs(c.y-py);
    if(dogLeashOnly(c)&&d>1)return;   /* a dog who leaves his room only on the leash is reached from beside him, the treat's reach: anywhere else
       in his room the paw menu reaches whom it reached before he was in it, the star's whistle included (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog) */
    if(d<bd){bd=d;best=c;}});
  /* nobody here? the paw menu still reaches the star dog, wherever he is — found by his role */
  return best||starDog()||CRIT.find(c=>isDog(c)&&!dogLeashOnly(c))||null;}   /* a dog who leaves his room only on the leash is reached only in it (mq-v295) */
/* THE COURSE AT YOUR WORD (mq-v287; the owner's confirmed goals of 2026-11-20 on the course command). The command is offered
   only where the course is: in the park, with gear on its map, and to a dog who is there with you (courseOK). HIS
   PERSONALITY ANSWERS, where the world has turned personalities on (COURSEANSWER, a table: how likely he is to go, and
   how long he takes to set off): eager, at once; patient, after a moment; aloof, as often as not he would rather watch,
   and his line says so. Where there are no personalities he answers as he answers every command, by how well he knows
   it and whether he is fed. A run he was sent on ends with him coming back to you for a treat, and a line says you gave
   it (the job "treat", in dogStep). The words are the world's own (cmdCourse, courseTreat, courseAloof, {n} his name);
   a world with no word for the command is not offered it */
const COURSEANSWER=Object.freeze({eager:Object.freeze({run:1,wait:0}),patient:Object.freeze({run:1,wait:1500}),aloof:Object.freeze({run:0.5,wait:4000})});
function courseOK(c){return !!c&&c.world===world&&world===PL.park&&agilityCourse(world).length>0&&typeof T().cmdCourse==="string";}
function dogLine(s,c){return typeof s==="string"&&s?s.replace(/\{n\}/g,(c&&c.name)||"🐶"):null;}
function dogCmd(kind){
  const c=nearestDog();if(!c)return;
  $("dogP").hidden=true;
  if(kind==="course"&&!courseOK(c))return;
  /* still getting used to a new name (#264): the next two calls go to a name he does not answer to
     yet, and the line says the one he does; the call after that, he comes round, as if it were his idea */
  const rr=dogRecord(c)||(c===starDog()?parkPrefs.star:null),st=rr&&rr.stub;
  if(st&&typeof st==="object"){const was=sanName(st.was),L=T().dogStubborn||[],left=Math.max(0,Math.min(2,st.left|0));
    if(left>0&&was&&L.length){st.left=left-1;parkPersist();
      const f=L[(2-left)%L.length];toast("🐶 "+(typeof f==="function"?f(c.name,was):f),2800);return;}
    delete rr.stub;parkPersist();
    if(typeof T().dogCameRound==="function")setTimeout(()=>toast("🐶 "+T().dogCameRound(c.name),2600),2000);}
  const key=c.name||"dog";
  parkPrefs.train[key]=parkPrefs.train[key]||{};
  const tr=parkPrefs.train[key],reps=tr[kind]||0;
  if(kind==="follow"){c.follow=!c.follow;c.stayT=0;c.holdT=0;
    toast("🐶 "+(c.follow?T().followOn:T().followOff),2400);return;}
  const pe=kind==="course"?personaOf(c):null,A=pe?COURSEANSWER[pe]:null;   /* his personality answers the course; every other command, and a dog with none, the roll below */
  const p=A?A.run:(kind==="come"?0.7:0.5)+0.1*Math.min(4,reps)+(dogFed(c)?0.25:0);
  const now=wNow();
  if(DICE.roll("dog")>=p){const no=A?dogLine(T().courseAloof,c):null,L=T().cmdNo||[];
    if(no)toast("🐶 "+no,2800);
    else if(L.length)toast("🐶 "+L[Math.floor(DICE.roll("dog")*L.length)],2600);return;}
  tr[kind]=reps+1;parkPersist();
  routineStop(c);c.task=null;c.layT=0;
  /* holdT is what makes a hold (stay, then sit) mean he does NOT come through the door after you.
     Follow stays ON — you are not made to re-train him — he is simply holding right now. */
  if(kind==="sit"){c.sit=true;c.next=now+4500;c.holdT=now+4500;toast("🐶 "+T().cmdOkSit,2200);}
  else if(kind==="down"){c.layT=now+5200;c.next=c.layT;c.holdT=c.layT;toast("🐶 "+T().cmdOkDown,2200);}
  else if(kind==="stay"){c.stayT=now+9000;c.sit=true;c.holdT=c.stayT;toast("🐶 "+T().cmdOkStay,2200);}
  else if(kind==="come"){c.stayT=0;c.holdT=0;c.sit=false;
    if(c.world!==world&&!dogLeashOnly(c)){ /* the whistle carries across the whole city — to every dog but one who leaves his room only on the leash (mq-v295) */
      const w=CW(),rs=dogReach({world,x:px,y:py},"dog"),opts=[];
      for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){
        const d=Math.abs(x-px)+Math.abs(y-py);
        if(d>=3&&d<=6&&rs[y*w.W+x])opts.push([x,y]);}
      if(opts.length){const[wx,wy]=opts[Math.floor(DICE.roll("dog")*opts.length)];
        c.world=world;c.x=wx;c.y=wy;c.fx=wx;c.fy=wy;c.home=[wx,wy];c.follow=false;}}
    c.task={type:"come"};}
  else if(kind==="course"){c.stayT=0;c.holdT=0;c.sit=false;
    c.task={type:"run",wp:agilityCourse(c.world),i:0,cmd:true,wait:now+(A?A.wait:0)};}
  if(tr[kind]===3)setTimeout(()=>toast("🎓 "+T().cmdTrained(c.name||"🐶"),2600),2300);
}
$("cmd").addEventListener("click",()=>{
  const c=nearestDog();if(!c)return;
  $("dogPTitle").textContent="🎓 "+(c.name||"🐶");
  [["cmdSit","sit"],["cmdDown","down"],["cmdStay","stay"],["cmdCome","come"],["cmdFollow","follow"]]
    .forEach(([id])=>$(id).textContent=T()[id]);
  /* adopted dogs: rename and rehome. The star (#264): rename only — he lives on the street. Other
     dogs the map places: neither. */
  const rec=dogRecord(c),star=c===starDog();
  $("cmdRen").hidden=!(rec||star);$("cmdReh").hidden=!rec;
  if(rec||star)$("cmdRen").textContent=T().renameLb;
  if(rec)$("cmdReh").textContent=T().rehomeLb;
  /* the course, only where it is (courseOK); a shell with no such button offers none */
  {const b=$("cmdCourse");if(b){const ok=courseOK(c);b.hidden=!ok;if(ok)b.textContent=T().cmdCourse;}}
  $("dogPX").textContent=T().adoptX;
  $("dogP").hidden=false;
});
{const b=$("cmdCourse");if(b)b.addEventListener("click",()=>dogCmd("course"));}
[["cmdSit","sit"],["cmdDown","down"],["cmdStay","stay"],["cmdCome","come"],["cmdFollow","follow"]]
  .forEach(([id,k])=>$(id).addEventListener("click",()=>dogCmd(k)));
$("dogPX").addEventListener("click",()=>{$("dogP").hidden=true;});
/* rename (adopted dogs and the star) and rehome (adopted dogs; nobody is ever deleted) */
let renTarget=null;
/* whose record a rename writes: an adopted dog's own, or the star's in the park record */
function renRec(c){const r=dogRecord(c);if(r)return r;
  if(c&&c===starDog()){if(!parkPrefs.star)parkPrefs.star={n:c.name,r:0};return parkPrefs.star;}
  return null;}
/* THE STUBBORN ONES (#264, a joke on purpose): after a rename, one or two dogs keep answering to
   the old name for the next two calls. Which ones is not a roll of the dice: the star, the first time
   he is renamed (the name he has had longest), and any other dog whose old name hashes to it — about
   one in three — and never more than two in a game. A pack with no pool, or no words for it, has no
   joke, and its renames are exactly what they were. */
function dogStubborn(rec,old,star){const t=T();
  if(!DOGPOOL.length||typeof t.renameStub!=="function"||!Array.isArray(t.dogStubborn)||!t.dogStubborn.length)return false;
  if((parkPrefs.stubs|0)>=2)return false;
  return star?!rec.r:aleHash(String(old||"").toLowerCase())%3===0;}
$("cmdRen").addEventListener("click",()=>{
  const c=nearestDog();if(!c||!(dogRecord(c)||c===starDog()))return;
  $("dogP").hidden=true;renTarget=c;
  $("renTitle").textContent=T().renameAsk;$("renGo").textContent=T().renGo;$("renX").textContent=T().adoptX;
  $("renName").value=c.name||"";$("renName").placeholder="";$("renP").hidden=false;$("renName").focus();
});
$("renGo").addEventListener("click",()=>{
  const c=renTarget;renTarget=null;$("renP").hidden=true;
  if(!c)return;
  if(c===DRONE){droneRename($("renName").value);$("renName").placeholder="";return;}   /* the drone's name (#295): an empty box is a choice too */
  const n=sanName($("renName").value);
  if(!n||n===c.name)return;
  if(CRIT.some(o=>isDog(o)&&o!==c&&(o.name||"").toLowerCase()===n.toLowerCase())){
    toast(T().dupDog(n),2600);return;}
  const rec=renRec(c);if(!rec)return;
  const old=c.name,star=c===starDog();
  if(parkPrefs.band[old]!==undefined){parkPrefs.band[n]=parkPrefs.band[old];delete parkPrefs.band[old];}
  if(parkPrefs.collar[old]!==undefined){parkPrefs.collar[n]=parkPrefs.collar[old];delete parkPrefs.collar[old];}
  if(parkPrefs.persona&&parkPrefs.persona[old]!==undefined){parkPrefs.persona[n]=parkPrefs.persona[old];delete parkPrefs.persona[old];}   /* his personality goes with him (mq-v279) */
  if(parkPrefs.pace&&parkPrefs.pace[old]!==undefined){parkPrefs.pace[n]=parkPrefs.pace[old];delete parkPrefs.pace[old];}   /* and his pace on the course (mq-v292) */
  /* #277: the alebrije look goes with the dog, like the bandana: the one chosen for it or, if nobody chose, the one
     its old name gave it, and any custom look over that. Nothing stays under the old name. A stopgap: the picks are
     kept by name until dogs are given ids that never change. */
  {const A=alePick.animals,C=alePick.custom;A[n]=A[old]!==undefined?A[old]:aleHash(old)+alePick.off;delete A[old];
   if(C&&C[old]!==undefined){C[n]=C[old];delete C[old];}alePersist();if(aleWho===old)aleWho=n;}
  if(parkPrefs.train[old]!==undefined){parkPrefs.train[n]=parkPrefs.train[old];delete parkPrefs.train[old];}
  const stub=dogStubborn(rec,old,star);
  delete rec.stub;
  rec.n=n;c.name=n;if(star){rec.r=1;starNow=n;}c.egg=eggFor(n);
  if(stub){rec.stub={was:old,left:2};parkPrefs.stubs=(parkPrefs.stubs|0)+1;}
  parkPersist();
  aleRowBuild(); /* #277: and Settings → Alebrijes lists the dog by its new name, in the look that went with it */
  toast("✏️ "+(stub?T().renameStub(n,old):T().renameDone(n)),2800);
});
$("renX").addEventListener("click",()=>{renTarget=null;$("renP").hidden=true;$("renName").placeholder="";});
$("cmdReh").addEventListener("click",()=>{
  const c=nearestDog(),rec=c&&dogRecord(c);if(!rec)return;
  $("dogP").hidden=true;
  if(!rec.friend)rec.friend=pickFriend();
  rec.rehomed=true;rec.out=false;parkPersist();
  if(LEASH&&LEASH.cr===c)LEASH=null;
  c.follow=false;c.task=null;
  dogPlace(c,rec);
  const fname=rec.friend?npcName(rec.friend.key).split(" ·")[0]:"…";
  toast("🏡 "+T().rehomeDone(c.name,fname),3600);
});
/* a save that closed the app mid-park: make sure a dog is there when it reopens */
function parkRescue(){
  if(world===PL.park&&!CRIT.some(c=>isDog(c)&&c.world===PL.park)){
    const s0=starDog()||CRIT.find(c=>isDog(c)&&!dogLeashOnly(c));
    if(s0){s0.world=PL.park;s0.x=PL.parkDog[0];s0.y=PL.parkDog[1];s0.fx=s0.x;s0.fy=s0.y;s0.home=PL.parkDogHome.slice();}
  }
}
npcPersist();
let nmPending=null,nmEdit=null;
function despawnAt(gx,gy){ /* lift a custom creation off the map (record untouched) */
  const w=CW();
  const i=w.npcs.findIndex(n=>n.x===gx&&n.y===gy&&String(n.key).startsWith("~c"));
  if(i>=0){wanderRelease(w,w.npcs[i]);w.grid[gy][gx]=w.rows[gy][gx];w.npcs.splice(i,1);return true;}
  return false;}
function npcAt(gx,gy){
  const w=CW();
  if(gx<0||gy<0||gx>=w.W||gy>=w.H)return;
  /* tap an existing creation to EDIT it: rename, re-roll the look, or move out */
  const i=w.npcs.findIndex(n=>n.x===gx&&n.y===gy&&String(n.key).startsWith("~c"));
  if(i>=0){
    const rec=myNpcs.find(r=>r.w===world&&(r.x|0)===gx&&(r.y|0)===gy);
    if(!rec){toast(T().npcLease,2200);return;} /* content townsfolk have a lease — they stay */
    nmEdit={rec,gx,gy};nmPending=null;
    $("nmTitle").textContent=T().nmEditTitle;$("nmLb").textContent=T().nmLb;
    $("nmOk").textContent=T().nmSave;$("nmCancel").textContent=T().nmCancel;
    $("nmLook").textContent=T().nmLook;$("nmOut").textContent=T().nmOut;
    $("nmLook").hidden=false;$("nmOut").hidden=false;
    $("nmName").value=rec.n;$("npcMaker").hidden=false;
    setTimeout(()=>$("nmName").focus(),60);return;}
  const ci=CRIT.findIndex(cr=>cr.kind==="beagle"&&cr.world===world&&cr.home[0]===gx&&cr.home[1]===gy);
  if(ci>=0){CRIT.splice(ci,1);
    myNpcs=myNpcs.filter(r=>!(r.w===world&&(r.x|0)===gx&&(r.y|0)===gy));npcPersist();
    toast(T().npcGone,1800);return;}
  if(SOLID.has(w.grid[gy][gx])||w.grid[gy][gx]==="N")return;
  if(myNpcs.length>=12){toast(T().npcFull,2400);return;}
  nmPending={w:world,x:gx,y:gy};nmEdit=null;
  $("nmTitle").textContent=T().nmTitle;$("nmLb").textContent=T().nmLb;
  $("nmOk").textContent=T().nmOk;$("nmCancel").textContent=T().nmCancel;
  $("nmLook").hidden=true;$("nmOut").hidden=true;
  $("nmName").value="";$("npcMaker").hidden=false;
  setTimeout(()=>$("nmName").focus(),60);
}
$("nmCancel").addEventListener("click",()=>{$("npcMaker").hidden=true;nmPending=null;nmEdit=null;});
$("nmLook").addEventListener("click",()=>{ /* re-roll the look, panel stays open — roll till it's them */
  if(!nmEdit)return;
  nmEdit.rec.lk=randLook();despawnAt(nmEdit.gx,nmEdit.gy);spawnCustom(nmEdit.rec);npcPersist();
  toast(T().npcLook,1400);});
$("nmOut").addEventListener("click",()=>{
  if(!nmEdit)return;
  despawnAt(nmEdit.gx,nmEdit.gy);
  myNpcs=myNpcs.filter(r=>r!==nmEdit.rec);npcPersist();
  $("npcMaker").hidden=true;nmEdit=null;toast(T().npcGone,1800);});
$("nmOk").addEventListener("click",()=>{
  if(nmEdit){ /* save edits: rename can even re-trigger an egg (name a neighbour after the star dog and a dog he is) */
    const name=sanName($("nmName").value);
    if(name){nmEdit.rec.n=name;despawnAt(nmEdit.gx,nmEdit.gy);spawnCustom(nmEdit.rec);npcPersist();
      const eg2=eggFor(name);toast(eg2?eggLines(eg2,name)[0]:T().npcSaved,eg2?3400:1800);}
    $("npcMaker").hidden=true;nmEdit=null;return;}
  const name=sanName($("nmName").value);
  if(!name||!nmPending){$("npcMaker").hidden=true;nmPending=null;return;}
  const rec={n:name,w:nmPending.w,x:nmPending.x,y:nmPending.y,lk:randLook()};
  if(spawnCustom(rec)){myNpcs.push(rec);npcPersist();
    const eg=eggFor(name);
    toast(eg?eggLines(eg,name)[0]:T().npcMade(name),eg?3400:2200);}
  $("npcMaker").hidden=true;nmPending=null;
});
$("nmName").addEventListener("keydown",e=>{if(e.key==="Enter")$("nmOk").click();});
/* city growth application: stages follow completed La Obra quests (12, 13) */
/* Rewind a world to the map it shipped with. Station NPCs go back to where the map
   put them (Lupe included); chill townsfolk — the content pack's and the owner's —
   keep the spots they were placed on. */
function rebuildWorld(id){
  const w=WORLDS[id],defs=WNPC[id]||{};
  w.rows=w.rows0.slice();
  w.grid=w.rows.map(r=>r.split(""));
  w.rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
    if(defs[ch]){const n=w.npcs.find(m=>m.key===ch);if(n){n.x=x;n.y=y;}}}));
  w.npcs.forEach(n=>{if(w.grid[n.y]&&w.grid[n.y][n.x]!==undefined)w.grid[n.y][n.x]="N";});
}
/* The city is a pure function of progress: rewind the street, then build back
   exactly what has been earned. So "New game +" really does hand you an empty lot —
   no Studio you did not raise, no mercado you did not open. */
function applyGrowth(){
  const g=GRW();
  new Set([g.staged&&g.staged.world,...ribbons().map(r=>r.world)].filter(Boolean))
    .forEach(id=>{if(WORLDS[id])rebuildWorld(id);});
  applyStaged();applyRibbon();applyBuilds();
  Object.values(WORLDS).forEach(w=>{w._cuts=null;});   /* growth changes what a corridor is (R11) */
  if(typeof t3Invalidate==="function")t3Invalidate();} /* the 3D camera rebuilds its meshes */
function applyStaged(){
  const g=GRW().staged;if(!g||!g.tiles)return;
  const w=WORLDS[g.world];if(!w)return;
  const s=g.quests.filter(i=>done.has(i)).length;
  for(let k=1;k<=s;k++)(g.tiles[k]||[]).forEach(([y,x,ch])=>{
    if(w.grid[y][x]!=="N"&&w.rows[y][x]!=="L"){w.rows[y]=w.rows[y].slice(0,x)+ch+w.rows[y].slice(x+1);w.grid[y][x]=ch;}});
  if(s>=g.quests.length&&g.done){
    const mv=g.done.moveNpc;                  /* whoever content says steps out front */
    if(mv){const n=w.npcs.find(m=>m.key===mv.key);
      if(n&&!(n.x===mv.x&&n.y===mv.y)){
        if(w.grid[n.y]&&w.grid[n.y][n.x]==="N"){w.grid[n.y][n.x]="B";
          w.rows[n.y]=w.rows[n.y].slice(0,n.x)+"B"+w.rows[n.y].slice(n.x+1);}
        n.x=mv.x;n.y=mv.y;w.grid[mv.y][mv.x]="N";}}
    const sl=g.done.seal;                     /* the finished building becomes solid */
    if(sl)for(let y=sl.y0;y<=sl.y1;y++)for(let x=sl.x0;x<=sl.x1;x++){
      if(w.grid[y]&&w.grid[y][x]!==undefined&&w.grid[y][x]!=="N"){
        w.rows[y]=w.rows[y].slice(0,x)+sl.tile+w.rows[y].slice(x+1);w.grid[y][x]=sl.tile;}}
  }
  /* a stage can grow over the tile the hero stands on — step them out to the doorstep
     content nominated. Belt-and-braces: the same rescue fires if growth ever CUTS OFF
     that tile (walkable but enclosed), so no future stage can wall anyone in. */
  const sf=g.safe;
  if(sf&&world===g.world&&(isSolid(px,py)||!growthReach(px,py))){
    px=fx=sf.x;py=fy=sf.y;dir="down";held=null;moving=false;}
  CRIT.forEach(c=>{if(c.kind==="pigeon"&&c.world===g.world&&SOLID.has(w.grid[c.y][c.x])){c.x=c.fx=c.home[0];c.y=c.fy=c.home[1];c.moving=false;c.lift=null;}});   /* (mq-v297) */
  if(SOLID.has(w.grid[PIG.y][PIG.x])){const pa=ANI("pig")||ANIDEF.pig;PIG.x=PIG.fx=pa.x|0;PIG.y=PIG.fy=pa.y|0;PIG.moving=false;} /* Paloma will not be bricked in — she goes back where her pack put her */
}
/* A storefront, a gift or a page on your wall may say ONE line the first time it lands.
   Nothing in the city announced its own deliveries: the owner finished districts, pages were
   pinned to his office wall exactly as designed, and he asked three times where they were
   (2026-09-03). A thing that arrives while you are looking at a different screen has to say
   so. Said once ever — the seen list is saved — and never as a list of what is left. */
function ribbonSay(){
  const lines=[];
  ribbons().forEach(r=>{
    if(!r.id||!r.say||!ribbonUp(r))return;
    const k="r:"+r.id;if(seenOpen.has(k))return;
    seenOpen.add(k);lines.push(r.say[lang]||r.say.en);});
  if(!lines.length)return;
  save();
  lines.slice(0,3).forEach((m,i)=>setTimeout(()=>toast(m,3800),1500+i*1100));
}
/* ---------- BUILDS — construction from a template, with variation ----------
   Don Güero is handed a template and builds from it, changing a few things each time
   (the owner asked to give him a house template he builds from, adding a
   few random changes). No network, no model: a template is content, and the engine
   only resolves choices and stamps tiles.

   Four architectural commitments, because this has to carry more than a casita later:

   1. DETERMINISTIC. Variation comes from a seeded generator, never Math.random. The same
      lot builds the same house on every device, every reload, every session — which is the
      only way saves, screenshots and a future multiplayer can agree on what the city looks
      like.
   2. RESOLVED PICKS ARE REMEMBERED (save key `bl`). Once a house is built, its choices are
      pinned, so a later content edit that adds options does NOT silently reshape houses
      somebody already lives beside. New lots get the new options; old lots keep their faces.
   3. PARTS RESOLVE IN ORDER AND SEE EACH OTHER. A part may declare `when(ctx)` and read
      `ctx.pick` (what earlier parts chose) and `ctx.flags` (worldFlags — district grades and
      all). That is the hook for "the roof depends on the door", "this block is richer once
      the taller opens", and anything else a pack invents later, with no engine change.
   4. NOTHING IS STAMPED THAT BREAKS THE CITY. Every build is validated before a single tile
      lands: inside the map, never over a person, never over a portal, never a door that opens
      onto nothing (#9), and no portal in that world may lose its last standable neighbour. A room's
      door opens onto a side you can step out on, and a lot never builds over the spot where another
      door sets you down (#265, doorStep).
      A refused build is logged to the console and fails the smoke (§27); saying it in play is
      El Portero's job (#8, designed, not built).

   A template: {id, size:{w,h}, parts:[Part]}
   A Part:     {id, when?(ctx), tiles?:[[dy,dx,glyph]], reads?:[{x,y,doc}], pick?:[Option]}
   An Option:  {id, w?:weight, tiles?:[...], reads?:[...]}
   Tiles are relative to the build's own corner, so a template can be dropped anywhere. */
const BLD=()=>(typeof BUILDTPL!=="undefined"&&BUILDTPL)?BUILDTPL:{};
const BLDS=()=>(typeof BUILDS!=="undefined"&&Array.isArray(BUILDS))?BUILDS:[];
let bldPicks={};            /* buildId -> {partId: optionId}, saved so a house keeps its face */
let bldReads=[];            /* readable things a build put into the world */
let bldWarned=false;
/* the lots stand from the first frame, new game or old: builds are applied here at load (a save
   re-applies them with the faces it kept, through applyGrowth), so a room a template carries is a
   world before anyone can walk toward it (#10) */
applyBuilds();
function bldHash(s){let h=2166136261>>>0;
  for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}
  return h>>>0;}
function bldRng(seed){let a=bldHash(String(seed))||1;
  return ()=>{a^=a<<13;a>>>=0;a^=a>>>17;a^=a<<5;a>>>=0;return a/4294967296;};}
/* a template plus a lot becomes a concrete list of tiles — and the list of choices that made it */
function resolveBuild(b){
  const T=BLD()[b.tpl];if(!T)return null;
  const rnd=bldRng(b.seed!==undefined?b.seed:(b.id+"|"+b.world+"|"+b.x+","+b.y));
  const saved=bldPicks[b.id]||null,pick={},tiles=[],reads=[],links=[];
  (T.parts||[]).forEach(part=>{
    const ctx={pick,build:b,tpl:T,flags:worldFlags()};
    if(typeof part.when==="function"){let ok=false;try{ok=!!part.when(ctx);}catch(e){ok=false;}if(!ok)return;}
    let src=part;
    if(part.pick&&part.pick.length){
      let opt=saved&&saved[part.id]&&part.pick.find(o=>o.id===saved[part.id]);
      if(!opt){const tot=part.pick.reduce((s,o)=>s+(o.w||1),0);let r=rnd()*tot;
        opt=part.pick.find(o=>(r-=(o.w||1))<0)||part.pick[part.pick.length-1];}
      pick[part.id]=opt.id;src=opt;
    }
    (src.tiles||[]).forEach(t=>tiles.push([b.y+t[0],b.x+t[1],t[2]]));
    (src.reads||[]).forEach(r=>reads.push({world:b.world,x:b.x+(r.x|0),y:b.y+(r.y|0),doc:r.doc}));
    /* `link` (#10): this part's door at [dy,dx] opens into an interior the template carries — rows,
       people, a name in both languages — and its exit tile leads back to the doorstep. One lot, one
       room of its own, keyed by where the door stands (PORTALSAT), so a template stamps as many
       homes as there are lots and every door still goes somewhere. */
    if(src.link&&src.link.interior)links.push({x:b.x+src.link.door[1],y:b.y+src.link.door[0],interior:src.link.interior,
      landing:src.link.landing,exit:src.link.exit,id:b.id});
  });
  return {id:b.id,world:b.world,tpl:b.tpl,pick,tiles,reads,links};
}
/* #265 — WHICH WAY A BUILT DOOR OPENS. The way out of a room a lot carries set you down one tile
   SOUTH of its door, always, whatever stood there: a door in a hut's north wall let you out inside
   the hut's own wall, a hatch in the bottom edge of the map let you out off the map, and the engine
   said nothing at boot (planted at the builder junta, 2026-09-29). The owner asked for the build to
   pick a door on its own for now, so every room has a way out.
   So the door opens onto the first side, in DOORSIDES order, that you can step out onto and walk on
   from. The step is on the map, not solid, not a door (you would be thrown straight through it), and
   not somebody who never moves; and beside it there is at least one more tile you can stand on,
   because a step whose only way on is back through the door is the same trap one tile further out.
   South comes first: it is the side every door that shipped before this already uses. A neighbour who
   WANDERS is not a wall — he will be gone in four seconds, and a door that faced a different way
   depending on who was walking past at boot would be a different city on every load.
   It reads the grid it is handed: buildSafe passes the street with the lot already laid on it, so the
   side is chosen against the lot's own walls, and a door with no side at all is refused there.
   The sides are a local, not a top-level const: the first applyBuilds() runs at load, hundreds of
   lines above this, and a top-level const is not there yet when it does (measured: the engine stopped). */
function doorStep(id,g,rows,x,y){
  const DOORSIDES=[["down",0,1],["up",0,-1],["right",1,0],["left",-1,0]];
  const w=WORLDS[id];if(!w)return null;
  const A=PORTALSAT[id]||{},P=PORTALS[id]||{};
  const stand=(a,b)=>{if(a<0||b<0||a>=w.W||b>=w.H||(a===x&&b===y)||shutToPeople(g[b][a]))return false;
    return g[b][a]!=="N"||wanders(whoAt(id,a,b));};
  for(const [dir,dx,dy] of DOORSIDES){const sx=x+dx,sy=y+dy;
    if(!stand(sx,sy)||A[sx+","+sy]||P[rows[sy][sx]])continue;
    if(DOORSIDES.some(([,ox,oy])=>stand(sx+ox,sy+oy)))return {x:sx,y:sy,dir:dir};}
  return null;}
/* refuse anything that would wall the city in. Cheap, and it runs before a tile is written. */
function buildSafe(spec){
  const w=WORLDS[spec.world];if(!w)return "no such world: "+spec.world;
  /* #269 — a room is named by its lot's id, WHOLE (buildInterior), so the id must be one a save can
     keep, one room's only, and not the name of a place that is already there */
  if((spec.links||[]).length){const rid=String(spec.id);
    if(spec.links.length>1)return "it has "+spec.links.length+" doors into rooms and a lot's room is named by the lot's id — they would be one room";
    if(rid.length>IDLEN)return "its id is "+rid.length+" letters and a save keeps "+IDLEN+" — a reload inside its room would send you home";
    if(Object.prototype.hasOwnProperty.call(WORLDS,rid)&&!WORLDS[rid].built)return "its room would be called "+rid+", and a place is already called that";}
  for(const [y,x,ch] of spec.tiles){
    if(y<0||x<0||y>=w.H||x>=w.W)return "off the map at "+x+","+y;
    if(w.grid[y][x]==="N")return "somebody is standing at "+x+","+y;
    const over=DOORSET.has(w.rows[y][x])&&portalAt(spec.world,x,y);
    if(over&&over.by!==spec.id) /* a lot may be stamped again over its own door (applyGrowth re-applies every build) */
      return "it would build over the door at "+x+","+y;
    /* #9 (Don Güero, 2026-09-07): a build may not lay a tile the pack declares to be a DOOR
       (TILEMETA kind:"door") unless that door opens — walkable, or a portal on that glyph in this
       world. A painted door on a wall is the shortcut "nothing goes into the world the player
       cannot use" forbids; the engine refuses it instead of a session remembering to. */
    if((TILES[ch]||{}).kind==="door"&&SOLID.has(ch)&&!(PORTALS[spec.world]||{})[ch]&&!(spec.links||[]).some(l=>l.x===x&&l.y===y))
      return "the door at "+x+","+y+" would open onto nothing";
  }
  /* simulate, then check every portal in this world still has somewhere to stand */
  const g=w.grid.map(r=>r.slice()),rows=w.rows.slice();
  spec.tiles.forEach(([y,x,ch])=>{g[y][x]=ch;rows[y]=rows[y].slice(0,x)+ch+rows[y].slice(x+1);});
  const P=PORTALS[spec.world]||{},A=PORTALSAT[spec.world]||{};
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){
    if(!P[rows[y][x]]&&!A[x+","+y])continue;
    const ok=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const nx=x+dx,ny=y+dy;
      return nx>=0&&ny>=0&&nx<w.W&&ny<w.H&&!shutToPeople(g[ny][nx])&&g[ny][nx]!=="N";});
    if(!ok)return "it would seal the door at "+x+","+y;
  }
  /* #265 — never over the spot where another door sets you down: whoever came through it would stand
     inside this lot. A lot raised earlier chose its side before this one landed, so this is the half of
     doorStep that keeps that choice true. */
  for(const from of Object.keys(WORLDS))for(const {x,y,p} of portalsOf(from)){
    if(p.to===spec.world&&p.x>=0&&p.y>=0&&p.x<w.W&&p.y<w.H&&SOLID.has(g[p.y][p.x])&&!SOLID.has(w.grid[p.y][p.x]))
      return "it would build over "+p.x+","+p.y+", where the door in "+from+" at "+x+","+y+" sets you down";}
  /* ...and every door it links to a room opens onto a side you can step out on. The side found here,
     on the street with this lot laid on it, is the one the room's way out uses (buildInterior). */
  for(const l of (spec.links||[])){
    l.step=doorStep(spec.world,g,rows,l.x,l.y);
    if(!l.step)return "its door at "+l.x+","+l.y+" has nowhere to step out onto — whoever went in could never come out";}
  return null;
}
function applyBuilds(){
  bldReads=[];
  const ids=new Set();   /* #269: a lot's id names its room and keeps its faces — a second lot with the same id is refused, never merged */
  BLDS().forEach(b=>{
    const spec=resolveBuild(b);
    if(!spec){if(!bldWarned){bldWarned=true;mqwarn("build","no template named "+b.tpl,true);}return;}
    const dup=ids.has(String(b.id));ids.add(String(b.id));
    const bad=dup?"another lot already has the id "+b.id+" — the two would be one room":buildSafe(spec);
    if(bad){mqwarn("build","refused to build "+b.id+" — "+bad,true);return;}
    const w=WORLDS[spec.world];
    spec.tiles.forEach(([y,x,ch])=>{
      w.rows[y]=w.rows[y].slice(0,x)+ch+w.rows[y].slice(x+1);w.grid[y][x]=ch;});
    bldPicks[b.id]=spec.pick;
    spec.reads.forEach(r=>bldReads.push(r));
    (spec.links||[]).forEach(l=>buildInterior(spec.world,l));
  });
  roomNamesShared();
}
/* #269 — the owner asked for a warning when rooms share a name. Two rooms MAY
   share a name: a name is a label, and each keeps its own id and its own room. But a sign, a map or a
   trolley card that says "the gatehouse" twice cannot tell a person which is which, so it is said
   out loud, once per name and language, and nothing is refused. Only names a built room is part of:
   a pack's own places were named by hand and are not this check's business. */
function roomNamesShared(){
  Object.keys(UI).forEach(lg=>{const L=(UI[lg]&&UI[lg].locs)||{},by={};
    Object.keys(L).forEach(id=>{if(!WORLDS[id]||typeof L[id]!=="string")return;
      const k=L[id].trim().toLowerCase();if(k)(by[k]=by[k]||[]).push(id);});
    Object.keys(by).forEach(k=>{const ids=by[k];
      if(ids.length>1&&ids.some(id=>WORLDS[id].built))
        mqwarn("name",ids.length+" places are called \""+L[ids[0]]+"\" ("+ids.join(", ")+") — each has its own room, but a sign cannot tell them apart",false);});});
}
/* an interior a build carries becomes a WORLD of its own, named by the lot's id, whole (#269: it was
   cut to twelve letters, so two lots whose ids share twelve were one room), with its people, its name and its arrival line
   in both languages; the lot's door and the room's exit become coordinate portals to each other,
   and the exit sets you down on the side of the door that buildSafe chose (doorStep, #265) */
function buildInterior(from,l){
  const st=l.step;if(!st)return;   /* no side to step out on, no room: buildSafe has already said so out loud */
  const I=l.interior,id=String(l.id);
  const rows=I.rows.slice(),grid=[],wnpcs=[],defs=I.people||{};
  rows.forEach((row,y)=>{grid.push(row.split(""));row.split("").forEach((ch,x)=>{
    if(defs[ch]){wnpcs.push({key:ch,x,y,...defs[ch]});grid[y][x]="N";}});});
  WORLDS[id]={rows,rows0:I.rows.slice(),grid,npcs:wnpcs,W:rows[0].length,H:rows.length,built:true};
  (I.reads||[]).forEach(r=>bldReads.push({world:id,x:r.x|0,y:r.y|0,doc:r.doc})); /* a sheet on a desk inside */
  Object.keys(UI).forEach(lg=>{const t=UI[lg];if(!t)return;t.locs=t.locs||{};t.arrive=t.arrive||{};
    if(I.locs)t.locs[id]=I.locs[lg]||I.locs.en||id;if(I.arrive)t.arrive[id]=I.arrive[lg]||I.arrive.en||"";});
  const ld=l.landing||[Math.floor(rows[0].length/2),rows.length-2],ex=l.exit||[Math.floor(rows[0].length/2),rows.length-1];
  (PORTALSAT[from]=PORTALSAT[from]||{})[l.x+","+l.y]={to:id,x:ld[0],y:ld[1],dir:"up",by:l.id};
  (PORTALSAT[id]=PORTALSAT[id]||{})[ex[0]+","+ex[1]]={to:from,x:st.x,y:st.y,dir:st.dir,by:l.id};
}
/* a district's storefront ribbon: dropped once that district has opened */
function applyRibbon(){
  ribbons().forEach(r=>{if(!r.tiles||!ribbonUp(r))return;
    const w=WORLDS[r.world];if(!w)return;
    r.tiles.forEach(([y,x,ch])=>{
      if(!w.grid[y]||w.grid[y][x]==="N")return;
      w.rows[y]=w.rows[y].slice(0,x)+ch+w.rows[y].slice(x+1);w.grid[y][x]=ch;});});
}
function growthReach(tx,ty){ /* BFS from the doorstep content nominated — open ground at every stage */
  const g=GRW().staged,sf=g&&g.safe;if(!sf)return true;
  const w=WORLDS[g.world];if(!w)return true;
  const seen=new Set([sf.x+","+sf.y]),q=[[sf.x,sf.y]];
  while(q.length){const[x,y]=q.shift();
    if(x===tx&&y===ty)return true;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy,k=nx+","+ny;
      if(seen.has(k)||nx<0||ny<0||nx>=w.W||ny>=w.H||shutToPeople(w.grid[ny][nx])||w.grid[ny][nx]==="N")return;
      seen.add(k);q.push([nx,ny]);});}
  return false;
}
/* A lot that opened while this phone was away — an update landed, a pass was boarded —
   is announced once, with the toast its district would have played, and only while
   nobody there has been talked to yet. Never a list, never a count. */
function lateOpenToast(){
  if(chSeen<1)return;
  const L=CHS(),i=Math.min(chSeen,L.length)-1,K=epiKeys(i,i>=L.length-1),nx=L[chSeen];
  if(!nx||seenOpen.has(K.open)||nx.quests.some(q=>done.has(q)))return;
  seenOpen.add(K.open);save();
  setTimeout(()=>toast(T()[K.open]||"",4200),1400);
}
/* ---------- boot ---------- */
wanderInit();
{const bad=auditWander();if(bad.length)mqwarn("world","nowhere to walk for "+bad.join(" | "),false);}
arrivalsOnRails().forEach(function(m){mqwarn("arrival",m,true);});
troAudit().forEach(function(m){mqwarn("trolley",m,true);});
buildAudit().forEach(function(m){mqwarn("builder",m,true);});
outfitAudit().forEach(function(m){mqwarn("outfit",m,true);});
outlineAudit().forEach(function(m){mqwarn("outline",m,true);});   /* a building no door may land in (grep "BUILDINGS FROM OUTLINES") */
panelAudit().forEach(function(m){mqwarn("panel",m,true);});panelInit();   /* the customizing panel a world takes (grep "THE CUSTOMIZING PANEL A WORLD TAKES") */
if(buildOK())droneRow();
const SV=loadSave();
if(SV&&SV.n){$("continueBtn").hidden=false;
  $("continueBtn").textContent=T().contBtn(SV.n,SV.xp,SV.d.length);
  $("continueBtn").addEventListener("click",()=>{
    heroName=SV.n;cls=SV.c||"";look=SV.lk||look;xp=SV.xp||0;hearts=SV.he??3;done=new Set(SV.d||[]);
    treats=SV.tr||0;fredQ=SV.fq||0;chSeen=SV.cs||0;seenOpen=new Set(SV.so||[]);handedDocs=new Set(SV.hd||[]);
    bldPicks=(SV.bl&&typeof SV.bl==="object")?SV.bl:{};   /* the houses keep the faces they were built with */
    /* a save written before v2 lost cs on every Continue. Rebuild it from what was played:
       a district counts as claimed when its need is met AND the next district has been
       started — so a last visit never seen is still played, and one seen is not replayed. */
    if(SV.v===undefined){const L=CHS();let n=0;
      for(let i=0;i<L.length;i++){const c=L[i],nx=L[i+1];
        if(c.quests.filter(q=>done.has(q)).length<c.need)break;
        if(!nx||!nx.quests.some(q=>done.has(q)))break;n=i+1;}
      chSeen=Math.max(chSeen,n);}
    marks=(SV.mk&&typeof SV.mk==="object")?SV.mk:{}; /* pre-grade saves start unmarked */
    wear=(SV.wr&&typeof SV.wr==="object")?{bandana:null,collar:null,cape:null,...SV.wr}
        :{bandana:fredQ>=2?"#C0392B":null,collar:null,cape:null}; /* pre-wardrobe saves: keep the earned red bandana */
    qa=(SV.qa&&typeof SV.qa==="object")?SV.qa:{}; /* pre-retry saves: done quests stay done, credited as-is */
    wearCat=(SV.wc&&typeof SV.wc==="object")?{bandana:null,collar:null,...SV.wc}:{bandana:null,collar:null};
    world=WORLDS[SV.w]?SV.w:PL.home;
    px=fx=SV.px??10;py=fy=SV.py??11;
    applyGrowth();parkRescue();
    if(px>=CW().W||py>=CW().H||isSolid(px,py)){world=PL.home;px=fx=PL.spawn[0];py=fy=PL.spawn[1];}
    if(chDue()){finish(livesOn()&&hearts<=0);$("intro").hidden=true;$("hud").hidden=false;$("xpbarwrap").hidden=(typeof HUDFACT==="function");applyCtl();hud();}
    else{enterWorld(false);lateOpenToast();ribbonSay();}   /* anything that arrived while the phone was away */
  });
}
/* Trolley Pass arrival: a #save= hash offers to board; never overwrites without the tap */
(function(){
  const pass=readPass();
  if(!pass)return;
  const t=T();
  $("tpFoundLb").textContent=t.tpFoundLb;
  $("tpFoundTx").textContent=t.tpFoundTx(pass.s.n,pass.s.xp||0,(pass.s.d||[]).length,QEN.length)+(SV&&SV.n?" "+t.tpReplace(SV.n):"");
  $("tpBoard").textContent=t.tpBoard;$("tpSkip").textContent=t.tpSkip;
  $("tpFound").hidden=false;
  $("tpBoard").addEventListener("click",()=>{
    /* CRITICAL: taking a pass onto this device IS the save. If this one fails silently the
       reload lands you back where you were with no idea why the pass did nothing. */
    if(!mqStore(SK("1"),JSON.stringify(pass.s),true))return;
    if(pass.l)mqStore(SK("lang"),pass.l);
    stripPassHash();location.reload();
  });
  $("tpSkip").addEventListener("click",()=>{stripPassHash();$("tpFound").hidden=true;});
})();
applyAdmin();applyStakes();applyLang();applyCtl();applyTheme();camSet(camMode);
/* the version shows on the opening page AND in Settings (the owner wants to know
   which version he is using) — the number a phone actually loaded, not the one a branch claims */
[$("verTag"),$("verIntro")].forEach(el=>{if(el)el.textContent=GN()+" · "+(typeof GAMEV!=="undefined"?GAMEV:"dev");});
try{if(sessionStorage.getItem(SK("upd"))==="1"){sessionStorage.removeItem(SK("upd"));
  setTimeout(()=>toast("⬆️ "+(typeof GAMEV!=="undefined"?GAMEV:"")+" — "+T().updToast,3200),900);}}catch(e){}
if(NET.enabled)NET.boot();
if(RECORD.enabled){try{RECORD.boot();}catch(err){console.warn("RECORD: boot failed",err);}}
requestAnimationFrame(ts=>{last=ts;loop(ts);});
sizeCanvas();
