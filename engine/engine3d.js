/* Meridian Quest — camera #4: true 3D (the HD-2D school, IDEAS §14).
   The world model never changed. This file is one more READER of the same glyph
   grids, TILES metadata and actor data: TILEDRAW bakes the textures, drawPerson
   and friends paint the billboards, so every pixel of the 2D art survives in 3D.
   Requires vendor/three.min.js — the only dependency this project has ever taken
   (owner-confirmed 2026-08-31). No WebGL → draw() falls back to the front camera. */
"use strict";
const DAY_AMB=0.66,DAY_SUN=0.42;   /* see the note at the lights: these two numbers are what gives a building faces */
const T3={renderer:null,scene:null,cam:null,group:null,amb:null,sun:null,lastW:0,
  builtKey:"",dirty:0,fail:false,lastH:0,turn:null,yaw:0,pool:[],tintables:[],tint:null,glows:[],K:1}; /* yaw 0 = camera south of the hero, north up — the 2D map's mental model */
function t3Invalidate(){T3.dirty++;} /* growth, theme edits — anything that reshapes tiles */
/* ---------- the error log (#24) ----------
   Four places swallowed a 3D failure and left no trace: a decor artist, an actor artist, init,
   render. Every one now lands here — once per distinct message in the console, the last one
   under the pack's prefix (err3d) so a session can read what the owner's browser saw — and a
   fall-back to the flat camera says so on screen instead of quietly switching. */
T3.errors=[];
function t3Note(where,e){const msg=String((e&&e.message)||e||"?").slice(0,160),key=where+"|"+msg;
  if(!T3.errors.some(x=>x.key===key)){T3.errors.push({key,where,msg,at:Date.now()});if(T3.errors.length>20)T3.errors.shift();if(typeof mqwarn==="function")mqwarn("3d",where+": "+msg,false);else console.warn("3D "+where+": "+msg);}
  try{localStorage.setItem(SK("err3d"),JSON.stringify({where,msg,at:Date.now(),v:typeof GAMEV==="string"?GAMEV:""}));}catch(err){}}
function t3Fell(){if(T3.said)return;T3.said=true;const last=T3.errors[T3.errors.length-1];
  if(typeof mqwarn==="function")mqwarn("3d","fell to the flat camera"+(last?" — "+last.where+": "+last.msg:""),true); /* critical: the camera the game boots into could not draw (#8) */
  /* and ACTUALLY fall. draw() already paints the front profile when 3D cannot draw — but camSet is
     the only thing that ever shows the flat canvas, and nothing on this path called it. Measured on
     both shells: the fallback painted a full picture into a canvas still marked hidden while the
     dead 3D canvas stayed on screen, under a message telling the player they were looking at the
     flat camera. The drawing was never the broken part; being seen was. Both packs boot into 3D,
     so this is the camera nearly every player starts in.
     The camera is taken from what the PACK declared (CAMS), never assumed: a game that ships only
     3D has nothing to fall back to and is told that, instead of being promised a view it does not
     have. */
  const CS=((typeof CAMS!=="undefined"&&Array.isArray(CAMS))?CAMS:[]).filter(c=>c!=="3d");
  /* prefer "front": draw() already paints the front profile on the frame 3D fails (engine.js:1605),
     so settling there means the picture the player is shown and the camera the buttons claim are
     the same one. Any other flat camera the pack has will do if it has no front. */
  const flat=CS.indexOf("front")>=0?"front":CS[0];
  if(flat&&typeof camSet==="function"){try{camSet(flat);}catch(err){}}
  const es=typeof lang!=="undefined"&&lang==="es";
  const head=flat?(es?"El 3D no pudo dibujar — cámara plana. ":"3D could not draw — flat camera instead. ")
                 :(es?"El 3D no pudo dibujar y este juego no tiene otra cámara. ":"3D could not draw, and this game has no other camera. ");
  try{toast(head+(last?last.where+": "+last.msg:""),5200);}catch(err){}}
/* ---------- which way is screen-right? ----------
   Billboards always show their painted face to the camera, but the painters mirror an
   animal by its WORLD facing (`face` = ±x). Turn the camera to the north stop and a dog
   trotting to world +x is painted facing screen-right while +x is now screen-LEFT — so
   the ball he carries, placed at world +x, sat behind him (a playtest of 2026-09-03: the dog
   was picking up the ball with his butt). Facing is a screen-space fact; derive it from the
   camera stop and the actor's velocity, not from the map. */
const t3Q=()=>((Math.round(T3.yaw/(Math.PI/2))%4)+4)%4;
/* one hex→hex mix, so a value ramp can be written where it is read instead of as six constants */
function t3Mix(a,b,t){const h=c=>parseInt(c,16),A=[1,3,5].map(i=>h(a.slice(i,i+2))),B=[1,3,5].map(i=>h(b.slice(i,i+2)));
  return "rgb("+A.map((v,k)=>Math.round(v+(B[k]-v)*Math.max(0,Math.min(1,t)))).join(",")+")";}
const T3RIGHT=[[1,0],[0,-1],[-1,0],[0,1]]; /* screen-right in world units at stops 0..3: +x, north, -x, south */
function t3ScreenFace(a){
  const q=t3Q(),[rx,rz]=T3RIGHT[q],v=(a.dx||0)*rx+(a.dy||0)*rz;
  if(v)return v>0?1:-1;
  return q===2?-(a.face||1):(a.face||1); /* standing still: mirror only at the opposite stop */
}
function t3ScreenDir(d){let n=(4-t3Q())%4;while(n-->0)d=TURN[d];return d;} /* a world direction as the camera sees it */
/* THE BLUR (IDEAS §15.1, measured): every texture was baked at 32px a tile while the
   renderer output at up to 3x device pixels — a 2.9x–4.0x magnification of the art.
   Raising the output resolution and adding mipmaps (the two earlier fixes) cannot
   sharpen a texture that is being magnified. K is the one factor: bake everything at
   K× and draw through a K× transform, so the 2D artists never know. It follows the
   renderer's real pixel ratio, clamped to what the GPU can hold: the largest world's
   ground is one texture, and it must fit maxTextureSize and a sane texel budget.
   A world baked in blocks (THE GROUND IN BLOCKS, below) is left out of that measure: its floor is
   never one texture, so it does not lower the factor every other world is baked at. */
const T3TEXELS=6e6; /* 6M texels ≈ 24MB RGBA before mipmaps: the most one floor texture may hold */
function t3Factor(){
  if(!T3.renderer)return 1;
  let K=Math.min(3,Math.max(1,Math.round(T3.renderer.getPixelRatio()||1)));
  const cap=T3.renderer.capabilities,maxTex=(cap&&cap.maxTextureSize)||2048;
  let maxW=0,maxA=0;Object.values(WORLDS).forEach(w=>{if(t3GroundBig(w))return;maxW=Math.max(maxW,w.W*32,w.H*32);maxA=Math.max(maxA,w.W*w.H*1024);});
  while(K>1&&(maxW*K>maxTex||maxA*K*K>T3TEXELS))K--;
  return K;
}
/* ---------- THE GROUND IN BLOCKS (2026-12-05) ----------
   Every world's floor was ONE baked picture, and the factor above is lowered until the largest of
   them fits; a world some hundreds of tiles long cannot fit at all, and on the way down it would
   have taken the sharpness of every other world with it. So a world with a side longer than
   GROUNDBIG tiles bakes its floor in square blocks of GROUNDBLOCK tiles instead: the blocks within
   GROUNDNEAR tiles of what the camera looks at are built (all of them when the world is built, then
   at most one a frame, the nearest first), and a block farther than GROUNDFAR is freed, its picture
   and its plane disposed. The gap between the two is so a player walking along a block's edge does
   not build and free the same block frame after frame.
   A block is painted by the very same tile pass as the single picture (t3GroundTile), with
   GROUNDSPILL tiles of its neighbours painted round it under the same transform, so whatever a
   tile's art or its darkening (the contact shadow, `dark`) reaches over the block's edge is drawn on
   both sides of it: the two blocks meet pixel for pixel. Its picture keeps a border that wide which
   its plane does not wear, so the texture read at its edge (the mip pyramid, the anisotropy) finds the
   neighbour's floor there as the single picture would; without it a line along every block's edge
   read differently from the floor either side of it (measured: 7.9% of the pixels along the edge, 1.3%
   along a tile's edge inside a block). Each block's factor is the largest, no more than the world's,
   at which one block and its border fit the same two limits as above (t3GroundK).
   Every world no side of which is longer than GROUNDBIG takes the single picture exactly as before.
   The largest world in each pack today, measured 2026-12-05: 30 by 16 tiles in Meridian, 9 by 7 in
   the oven world, 9 by 6 in the gauge; every one of them is well under GROUNDBIG.
   Held by test/engine.smoke.js, grep "THE GROUND IN BLOCKS". */
const GROUNDBIG=64,GROUNDBLOCK=64,GROUNDNEAR=32,GROUNDFAR=48,GROUNDSPILL=1;
const t3GroundBig=w=>!!w&&(w.W>GROUNDBIG||w.H>GROUNDBIG);
function t3GroundK(){
  const cap=T3.renderer&&T3.renderer.capabilities,maxTex=(cap&&cap.maxTextureSize)||2048,side=GROUNDBLOCK*32; /* and its border, below */
  let k=T3.K||1;while(k>1&&((side+64*GROUNDSPILL)*k>maxTex||(side+64*GROUNDSPILL)**2*k*k>T3TEXELS))k--;
  return k;
}
function t3CheckK(){ /* a DPR change (fullscreen, a window dragged between monitors) re-bakes */
  const K=t3Factor();
  if(K===T3.K)return;
  T3.K=K;T3.dirty++;
  if(T3.canopyTex){T3.canopyTex.dispose();T3.canopyTex=null;}
  /* 48, not 40: t3Sprite bakes these 36×48 (8px of headroom for the bubble, #57) and every
     artist paints through a transform that assumes it. A DPR change — fullscreen, a window
     dragged to a second monitor — re-cut them 40 tall, which threw away the bottom rows and
     then stretched what was left over the sprite's full height. Every person in the world went
     soft and short until the next reload. Part of #134. */
  T3.pool.forEach(p=>{p.c.width=36*K;p.c.height=48*K;p.tex.needsUpdate=true;});
}
/* bake a glyph's art through TILEDRAW by borrowing the global ctx.
   raw: fill the base UNtinted — door art paints its own C.doorFrame untinted, and a
   tinted base behind it showed as a 2px theme-coloured border round every 3D door.
   t: a pinned clock for the artist (rc.t). An animated glyph — the door's pulsing
   light — bakes the same frame every build, at its brightest; the pulse itself is
   animated in 3D by t3Glow, not frozen at whatever the bake happened to catch. */
function t3BakeGlyph(g,opaque,base,raw,side,frame,x,y){
  const K=T3.K,c=document.createElement("canvas");c.width=32*K;c.height=32*K;
  const old=ctx;ctx=c.getContext("2d");ctx.setTransform(K,0,0,K,0,0);
  try{
    if(opaque){ctx.fillStyle=raw?(base||C.wall):tc(base||C.wall);ctx.fillRect(0,0,32,32);}
    /* a standing cutout wears its SIDE view (TILESIDE), never its top-down drawing. x,y
       reach the artist so a drawing that varies by tile (a box stacked on odd tiles, a
       coffee machine every third counter tile) varies here too. */
    /* `bake:true` says out loud what the pinned clock only implied: this drawing is being
       TEXTURED onto something standing in 3D, not painted into a 2D camera. A pack that
       draws a thing the 3D scene already builds in geometry — a casa's roof over its door —
       asks here and leaves it out, instead of painting it twice at two different heights. */
    const tf=side?sideArt(g):TILEDRAW[g];if(tf)tf({sx:0,sy:0,x:x|0,y:y|0,t:380*Math.PI/2,bake:true,canopy:()=>{}});
    /* a light frame baked around a door face, so it reads against a dark wall from across
       the room (the owner found some doors hard to see) */
    if(frame){ctx.fillStyle=frame;ctx.fillRect(0,0,32,3);ctx.fillRect(0,29,32,3);ctx.fillRect(0,0,3,32);ctx.fillRect(29,0,3,32);}
  }finally{ctx=old;}
  return c;
}
const DOORLIGHT="#E8D6B0"; /* the door frame colour in 3D: warm sand against the dark wall */
/* #134 "things are looking a bit blurry". Measured, not guessed: a 3D shot of the street
   scored by the mean absolute Laplacian of its pixels — edge energy, which is what sharpness
   IS. Baseline 2.26. The mip pyramid was never the blur; the LINEAR blend was. Every texture
   in the scene sampled with a linear filter somewhere: the ground blended between mip levels
   (LinearMipmapLinear), and all 559 standing tiles blended between texels (LinearFilter, no
   pyramid at all). Both smear a pixel grid whose whole point is that it does not smear.
     mips everywhere, linear   1.94–2.13   softer still
     baseline                  2.26
     nearest, no mips anywhere 2.77   sharpest — and it shimmers, nothing damps the distance
     NEAREST MIPMAP NEAREST    2.74   the same crispness WITH the pyramid
   So: nearest between texels AND between mip levels. The pyramid stays and keeps the far half
   from crawling; the blend that softened it is gone. Anisotropy still earns its keep at the
   glancing angles this camera looks down. Raising the bake factor K on top of this bought
   nothing measurable (2.75 at K=3 against 2.77 at K=2), so K is left where it is and the
   memory with it.
   live: a sprite repainted every frame cannot afford a pyramid rebuilt every frame — it gets
   nearest with no mips, which is the crisp end of the trade anyway.
   The pyramid is asked for only under WebGL2. On a WebGL1 fallback a non-power-of-two texture
   with mipmaps renders BLACK, and every texture here is sized to the world, never to a power
   of two — the old ground had that hole open. */
function t3Tex(c,ground,live){const t=new THREE.CanvasTexture(c);
  t.magFilter=THREE.NearestFilter; /* crisp pixels up close */
  t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
  const cap=T3.renderer&&T3.renderer.capabilities;
  if(!live&&cap&&cap.isWebGL2){
    t.generateMipmaps=true;t.minFilter=THREE.NearestMipmapNearestFilter;
    t.anisotropy=cap.getMaxAnisotropy();
  }
  return t;}
const T3FOV=50;  /* the camera's vertical angle at the game's own 10:8; it only ever widens from here */
function t3Resize(){ /* The 2D canvases render tiny on purpose (pixel art, CSS-stretched with
   image-rendering:pixelated). 3D must NOT — it renders at the element's real on-screen size,
   full device resolution.
   FULLSCREEN (the owner still saw it blurry in full screen). This used to take the
   element's WIDTH and derive its height as the game's 10:8, which is right in a window — the
   shell sizes the 3D canvas to match the 2D one — and wrong the moment `.viewport.fs` says
   `height:100% !important`. The buffer then had the game's aspect while the element had the
   screen's, and `object-fit:contain` quietly rescaled the whole render to fit: at 1440x900 a
   2880x2304 buffer was resampled down to 1125x900 before anyone saw it. That is a 0.39x
   resample of every pixel, and it cost more GPU than rendering it right would have.
   A 3D camera has no fixed frame to protect. Measure the box it is actually given and render
   THAT: the aspect follows the screen, contain becomes a no-op, and nothing is resampled. */
  if(!T3.renderer)return;
  const c3=T3.renderer.domElement;
  c3.style.imageRendering="auto";
  const box=c3.getBoundingClientRect();
  const wCss=Math.round(box.width)||c3.clientWidth||document.getElementById("vp").clientWidth||360;
  const hCss=Math.round(box.height)||c3.clientHeight||Math.round(wCss*VH/VW);
  T3.renderer.setPixelRatio(Math.min(3,window.devicePixelRatio||1));
  T3.renderer.setSize(wCss,hCss,false);
  if(T3.cam){T3.cam.aspect=wCss/hCss;
    /* HOLD THE HORIZONTAL FIELD. `fov` is the VERTICAL angle, so a taller, narrower box shows the
       same up-and-down and LESS left-and-right: measured on a phone, giving the world 380px
       instead of 266 cut the visible street from 10.9 tiles across to 7.7. The camera would look
       like it had zoomed in, which is not what anyone asked for. So below the game's own 10:8 the
       vertical angle widens to keep the same width on screen, and the extra height buys extra
       world instead of taking some away. Above 10:8 nothing changes — a wide screen already gains
       width, which is what fullscreen does. Capped: past 78° the edges of the frame start to
       stretch. */
    const ref=VW/VH,asp=wCss/hCss;
    T3.cam.fov=asp<ref?Math.min(78,2*Math.atan(Math.tan(T3FOV*Math.PI/360)*ref/asp)*180/Math.PI):T3FOV;
    T3.cam.updateProjectionMatrix();}
}
function t3Init(){
  const c3=document.getElementById("cv3");
  T3.renderer=new THREE.WebGLRenderer({canvas:c3,antialias:true});
  t3Resize();
  T3.scene=new THREE.Scene();
  T3.scene.background=new THREE.Color(0x241F2E);
  T3.cam=new THREE.PerspectiveCamera(T3FOV,VW/VH,0.1,120);
  /* DAY_AMB/DAY_SUN: with the old 0.95/0.5 the Lambert sum came out top 1.35, east 1.21,
     south 1.10 — all clipped to white — and west and north both exactly 0.95. Every face of
     every building in the city rendered the same value, which is why they read as painted
     flats. 0.66/0.42 lands them at 1.00 / 0.88 / 0.78 / 0.66: a real ladder, nothing clipped,
     and no art touched. Night already had a ladder and is left alone. */
  T3.amb=new THREE.AmbientLight(0xffffff,DAY_AMB);
  T3.sun=new THREE.DirectionalLight(0xfff2dd,DAY_SUN);
  T3.sun.position.set(14,22,8);
  T3.scene.add(T3.amb,T3.sun);T3.amb.layers.enable(1);T3.sun.layers.enable(1);   /* and they light the body drawn through walls (t3BodyThrough) */
  T3.tint=new THREE.Color(0xffffff);
}
function t3Dispose(obj){
  obj.traverse(o=>{
    if(o.geometry&&!(o.geometry.userData.shared&&o.userData.hand==="rest"))o.geometry.dispose();   /* hands at rest are everybody's (handShared) and stay; one closed on something leaves the graphics card with him, as in handPose */
    if(o.skeleton)o.skeleton.dispose();
    const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];
    ms.forEach(m=>{if(m.map)m.map.dispose();m.dispose();});
  });
}
/* ---------- THE SCENES ARE KEPT (the owner approved item 3) ----------
   There was exactly ONE built scene. Walking through a door threw it away and made another, and
   the first frame after that had to upload the new geometry as well as draw it — traced on
   2026-09-17 while building the doorway, a 237ms hole right after the swap, in which the door did
   not open, it vanished. Measured per world: 1.4ms for the smallest room to 18.4 for Calle
   Principal, 111ms for all fifteen. So build each one once and keep it.

   What a built scene OWNS is four things — the group, and the three lists the frame loop walks
   (tintables for the time-of-day wash, glows for the door lights, pinatas for the sway). Parking
   the group without its lists would leave the wash writing into a scene nobody is looking at.

   EVICTION, because a cache with no ceiling is a leak with a nice name. The key carries `T3.dirty`,
   which growth and a theme edit bump — so every entry from a previous `dirty` is stale the moment
   one lands, and those are disposed first. Then LRU down to eight, which is more than the five
   rooms anyone crosses in a minute and less than every world at once. The active group is never
   evicted, whatever the order says. */
const T3CACHE=new Map(), T3CACHE_MAX=8;
/* t3Dispose reaches what hangs in the group; the motorbike's spare mesh (t3Bike's parked one while he rides, or the folded one
   once he is off) is held in grp.userData.bikeMeshes and not in the group, so it is disposed here with it */
function t3Park(e){if(e.grp===T3.group)return;T3.scene.remove(e.grp);
  const M=e.grp.userData&&e.grp.userData.bikeMeshes;if(M)[M.down,M.up].forEach(m=>{if(m&&m.parent!==e.grp)t3Dispose(m);});
  t3Dispose(e.grp);}
function t3Trim(){
  const now=String(T3.dirty),stale=[];
  T3CACHE.forEach((e,k)=>{if(k.slice(k.lastIndexOf("|")+1)!==now)stale.push(k);});
  stale.forEach(k=>{const e=T3CACHE.get(k);T3CACHE.delete(k);t3Park(e);});
  while(T3CACHE.size>T3CACHE_MAX){const k=T3CACHE.keys().next().value,e=T3CACHE.get(k);T3CACHE.delete(k);t3Park(e);}}
function t3Reuse(key){
  const e=T3CACHE.get(key);if(!e||!e.grp)return false;
  if(T3.group&&T3.group!==e.grp){T3.scene.remove(T3.group);t3WalkLeave(T3.group);}
  T3.group=e.grp;T3.tintables=e.tintables;T3.glows=e.glows;T3.pinatas=e.pinatas;
  if(!e.grp.parent)T3.scene.add(e.grp);
  T3.builtKey=key;T3CACHE.delete(key);T3CACHE.set(key,e);   /* re-inserting is the LRU touch: a Map keeps insertion order */
  return true;}
/* ---- A MESH FROM PARTS: the `mesh` view (2026-09-21: the owner still saw squares rather than
   polygon shapes, and asked to try it properly at last). A pack answers "what shape is this tile"
   with a LIST OF PRIMITIVES — box, sphere, cylinder, cone and TORUS (`s:"torus"`, with `t` for the
   tube and `arc` for a part-ring: an arch, a ring of a stove, the bones on a pan de muerto; the
   fifth has been implemented four lines below since the day this shipped and this sentence said
   four until 2026-09-22) — each with a place, a size and a
   colour, in tile units with y up from the floor and the tile's centre at (0,0). The engine
   merges them into ONE mesh per tile with vertex colours, so a bed of six marigolds costs one
   draw call and not fifteen. Nothing here names a glyph or a colour: a pack that says nothing
   gets the box or the billboard it always got, so its world is untouched. Segment counts are low
   on purpose — this is a pixel world, and a ten-sided pot reads as made, not as smooth. The
   rotation order is yaw-first-in-the-world (YXZ), so a part can lean (rz) and the whole thing
   can still be turned to face a door (ry). The 3D-realism audit (#39) counts nothing here as
   flat, which is the point. */
/* ---- shape-builder:begin ----
   THE SHAPE BUILDER, from here down to the closing sentinel (#316). Tests and mockups load exactly
   these lines through test/lib/parts.js — in node, against vendor/three.min.js, with no page — and
   test/prims.js builds every literal part in the games through them and through the engine on
   origin/main, and fails if one byte differs, or one setting of the material a mesh is drawn with
   (any that three.js writes out for it, and whether the time of day reaches it), or the tag it carries. It
   reads only these lines: the shape library's own code and the rest of this file are not in it. So
   the lines between the sentinels may read THREE,
   T3.tintables, tc and t3Note from outside and nothing else; reach for anything more and the gate
   says it cannot load the builder. Cut by these comments, never by line number. */
/* THE ONE LIST OF WHAT A PART MAY SAY: every key the builder below reads off a part, and what kind of thing it is. Until this
   list each reader of parts kept its own copy, and a key added to one was refused by the next. In this repository the readers
   are the kitchen (engine/kitchen-room.js: the keys a thing's part may say, how far each may go by its kind, and the sizes it
   makes smaller to fit a shelf) and the shape gate (test/prims.js and test/lib/parts.js: the keys a part is written with, which
   of them as text, and the twins); each reads this list and keeps none of its own, and any other code that reads parts should
   do the same:
     shape    s                 the primitive t3Prim builds: box, sph, cyl, cone or torus
     place    x y z             where its middle stands, in tile units, y up from the floor and the tile's centre at (0,0)
     size     w h d r rt rb t   a box's width, height and depth; a radius, and a cylinder's at its top and its bottom; a
                                torus's tube
     angle    arc rx ry rz      how much of a ring, and how it is turned, in radians, yaw first (YXZ)
     stretch  sx sy sz          how far it is stretched along each axis
     colour   c                 its colour, #rrggbb, drawn through the player's colour theme
              cb                a second colour, #rrggbb: the part shades from c at its highest point to cb at its lowest
                                (engine/engine3d.js, grep "A SECOND COLOUR")
     glass    a                 under 1 it is glass: a second, see-through mesh
   A length is a place or a size. A key that is not here changes nothing the builder draws (a marker a world keeps on a part
   for itself), but a kitchen refuses a thing whose part carries one. test/prims.js fails when the builder reads a key this list
   does not name, when this list names one it never reads, and when a key is not drawn as its kind says. */
const PARTKEYS=Object.freeze({s:"shape",x:"place",y:"place",z:"place",w:"size",h:"size",d:"size",r:"size",rt:"size",rb:"size",t:"size",
  arc:"angle",rx:"angle",ry:"angle",rz:"angle",sx:"stretch",sy:"stretch",sz:"stretch",c:"colour",cb:"colour",a:"glass"});
const meshGeo={};
/* HOW FINE A ROUND SHAPE IS DRAWN. Low on purpose (a ball is 8 round, a cylinder 10): a tile is about 35 px on a phone at the
   game's camera, and finer would cost triangles nobody sees. The one exception is a window display's goods (grep "THE WINDOW
   DISPLAYS"; the owner's confirmed goal of 2026-12-08), seen up close behind glass: those are baked with this set to 1, which
   draws a ball 20 round, a cylinder 24, a cone 20 and a ring 10 by 28, and set back to 0 the moment they are baked. Nothing
   else ever sets it, so everything else is built exactly as before.
   HOW ROUND ONE BALL OF A PLANT IS (the owner's confirmed goal of 2026-12-08): a plant file may say, on a ball, how many
   pieces round (ws) and how many from top to bottom (hs) it is drawn with, never finer than the fine ball above (20 by 14).
   The plant builder hands t3MeshOf a list of those balls, each the part itself and its two numbers (T3ROUND, below, while
   that one mesh is built, and empty again the moment it is); a ball is known by being that very part, so no key is read off
   it. Nothing else hands the list, so everything else is built exactly as before. */
let T3FINE=0,T3ROUND=null;
const t3Prim=p=>{const s=p.s||"box",n=v=>v===undefined?"":+v,F=T3FINE?1:0,R=s==="sph"&&T3ROUND?T3ROUND.get(p):undefined;
  const key=s+"|"+[p.w,p.h,p.d,p.r,p.rt,p.rb,p.t,p.arc].map(n).join("|")+(F?"|fine":"")+(R?"|round"+R[0]+"x"+R[1]:"");
  if(meshGeo[key])return meshGeo[key];
  let g;
  if(R)g=new THREE.SphereGeometry(p.r||0.1,R[0],R[1]);
  else if(s==="sph")g=new THREE.SphereGeometry(p.r||0.1,F?20:8,F?14:6);
  else if(s==="cyl")g=new THREE.CylinderGeometry(p.rt!==undefined?p.rt:(p.r||0.1),p.rb!==undefined?p.rb:(p.r||0.1),p.h||0.1,F?24:10);
  else if(s==="cone")g=new THREE.ConeGeometry(p.r||0.1,p.h||0.2,F?20:8);
  else if(s==="torus")g=new THREE.TorusGeometry(p.r||0.2,p.t||0.03,F?10:6,F?28:14,p.arc||Math.PI*2); /* an arch is a torus with an arc, standing in the XY plane */
  else g=new THREE.BoxGeometry(p.w||0.1,p.h||0.1,p.d||0.1);
  return meshGeo[key]=g.toNonIndexed();};
/* THE ONE PLACE A CORNER'S TWO COLOURS ARE MIXED: every corner of a part that names a second colour takes its colour from
   here and from nowhere else (the bake below calls it once a corner). It is handed the part's own colour at its top and its
   second colour at its foot, both as the theme gave them (THREE.Color), how far up the part the corner stands (k: 0 at the
   part's lowest point, 1 at its highest), and WHERE THE THING STANDS (`at`: {world, x, y}, the room and the tile, or null
   for a thing that stands nowhere, like the trolley, built once and moved); it writes the corner's colour into `out` and
   hands it back. Today it reads the two colours and k alone, so `at` changes nothing and every thing looks as it did: it is
   the one place a later light of the room where a thing stands would come in, without a pack's parts written again.
   test/prims.js plants a stand-in for that light here, in memory, holds this to being the only place the mix is worked out,
   and holds today's body to reading nothing of where the thing stands. */
function t3CornerMix(top,foot,k,at,out){out[0]=foot.r+(top.r-foot.r)*k;out[1]=foot.g+(top.g-foot.g)*k;out[2]=foot.b+(top.b-foot.b)*k;return out;}
/* THE BAKE, with a name a test can call (#316): a list of parts in, the merged vertices out — positions,
   normals and one colour per vertex — plus how tall the thing stands and how far it reaches. `tint` turns
   the colour a part asks for into the colour drawn: the engine passes `tc`, the player's colour theme
   (engine.js, grep `const tc=`), and left out it is `tc` as well, so a caller that forgets it still draws
   the theme; a test that wants the colour as the part asked for it passes h=>h. The time-of-day wash is
   not here: it is applied later, to the materials in T3.tintables. Until #316 this was a closure inside
   t3MeshOf, so the only way to read its bytes was to stand a mesh up in a scene; lifting it out changed
   no byte for any part whose colour three.js can read, and the gate proves that against the engine as it
   was. (A colour three.js cannot read leaves a THREE.Color as it was: it used to inherit the last solid
   part's colour when one Color was shared by the solid and the glass bakes, and now it draws white, as a
   lone bad colour always did. Every colour written in the games is #rrggbb.) `at`, where the thing stands, is handed on
   to the one place a corner's two colours are mixed (t3CornerMix, above), and to nothing else. */
const t3BakeParts=(list,tint,at)=>{tint=tint||tc;
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new THREE.Vector3(),tr=new THREE.Vector3(),c=new THREE.Color(),cb=new THREE.Color(),mix=[0,0,0];
  /* HOW TALL THIS THING IS, and it is the parts that say so (crew iteration 14, la ofrendera).
     `wallH` answers that question for a BOX — a formula over the glyph's declared `lift` — and a
     mesh has never had a lift, so anything set down at `wallH` on a mesh tile is set down at the
     height the tile would have had if it were still a box. Doña Tencha's table is 0.55 tall and
     `wallH("T")` is 0.802: the altar stood 0.29 of a tile up in the air. Measured here because
     every vertex is already being transformed one line below — the top costs one comparison. */
  let top=-Infinity;
  /* AND HOW FAR IT REACHES SIDEWAYS, measured in the same loop for the same reason. `t3Top`
     answers "how tall is the thing standing on this tile"; nothing answered "what does it
     stand OVER". A roof oversails — that is what makes a roof a roof — and the first shaped
     casita carried its roof half a tile across Doña Tencha's front door and swallowed the ❗
     the player presses, because the door marker is lifted to a constant 1.0 chosen against a
     flat lid. Four numbers, three comparisons a vertex, at build time. */
  let sx0=Infinity,sx1=-Infinity,sz0=Infinity,sz1=-Infinity;
  const pos=[],nor=[],col=[];
  list.forEach(p=>{
    e.set(p.rx||0,p.ry||0,p.rz||0,"YXZ");q.setFromEuler(e);sc.set(p.sx||1,p.sy||1,p.sz||1);tr.set(p.x||0,p.y||0,p.z||0);
    m4.compose(tr,q,sc);
    const gg=t3Prim(p).clone().applyMatrix4(m4);
    const pa=gg.attributes.position.array,na=gg.attributes.normal.array;
    c.set(tint(p.c||"#888888"));
    /* A SECOND COLOUR (`cb`): the part shades evenly from its own colour at its highest point to cb at its lowest, by height as
       it stands, after its turns, so a leaning part shades by how it leans and not along its own axis. Each corner takes the mix
       for its own height from the one place that mixes them (t3CornerMix, told where the thing stands), each time the shape is
       built, and the face between corners is blended as it is drawn: no triangle is added, and nothing more is done while it
       stands (a shape built again, as a kitchen's column is on every frame of a door's swing, mixes its corners again). Both
       colours go through the same theme (`tint`), and the time of day tints the one material both are drawn with, so both
       alike. A part without cb takes its one colour on every corner, exactly as it always did; one whose cb three.js cannot
       read shades from its colour to the same colour. */
    let lo=0,span=0;
    if(p.cb){cb.copy(c).set(tint(p.cb));lo=Infinity;let hi=-Infinity;for(let i=1;i<pa.length;i+=3){if(pa[i]<lo)lo=pa[i];if(pa[i]>hi)hi=pa[i];}span=hi-lo;}
    for(let i=0;i<pa.length;i+=3){pos.push(pa[i],pa[i+1],pa[i+2]);nor.push(na[i],na[i+1],na[i+2]);
      if(!p.cb)col.push(c.r,c.g,c.b);
      else{t3CornerMix(c,cb,span>0?(pa[i+1]-lo)/span:1,at,mix);col.push(mix[0],mix[1],mix[2]);}
      if(pa[i+1]>top)top=pa[i+1];
      if(pa[i]<sx0)sx0=pa[i]; if(pa[i]>sx1)sx1=pa[i];
      if(pa[i+2]<sz0)sz0=pa[i+2]; if(pa[i+2]>sz1)sz1=pa[i+2];}
    gg.dispose();});
  return {pos,nor,col,top,span:[sx0,sx1,sz0,sz1]};};
const t3MeshOf=(parts,tag,at,round)=>{const was=T3ROUND;T3ROUND=round&&typeof round.get==="function"&&round.size?round:null;try{return t3MeshBuild(parts,tag,at);}finally{T3ROUND=was;}};
const t3MeshBuild=(parts,tag,at)=>{
  /* the top and the reach of the WHOLE thing, solid and glass together: each bake's, folded in the order
     they are baked with the same strict comparisons the vertex loop uses, so the answer is the one a
     single loop over every vertex would give. `at`, where the thing stands ({world, x, y}, or null for a thing
     that stands nowhere), goes to the bake for the one place a corner's two colours are mixed; every call of this in
     the file says which, and test/prims.js holds each of them to it. */
  let top=-Infinity,sx0=Infinity,sx1=-Infinity,sz0=Infinity,sz1=-Infinity;
  const bake=list=>{const b=t3BakeParts(list,tc,at);
    if(b.top>top)top=b.top;
    if(b.span[0]<sx0)sx0=b.span[0]; if(b.span[1]>sx1)sx1=b.span[1];
    if(b.span[2]<sz0)sz0=b.span[2]; if(b.span[3]>sz1)sz1=b.span[3];
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(b.pos,3));
    geo.setAttribute("normal",new THREE.Float32BufferAttribute(b.nor,3));
    geo.setAttribute("color",new THREE.Float32BufferAttribute(b.col,3));
    return geo;};
  /* GLASS (crew iteration 11, la calle): a part with `a:` — an alpha under 1 — is a pane you see through.
     A vertex-coloured Lambert has no per-vertex alpha, so the panes of one tile become a second mesh,
     transparent, drawn without writing depth, hung as a CHILD of the tile's mesh: still one object per tile
     to everything that walks the group, one draw call more only where there is glass. */
  const solid=parts.filter(p=>!(p.a<1)),glass=parts.filter(p=>p.a<1);
  const mat=new THREE.MeshLambertMaterial({vertexColors:true}); /* white × the vertex colour; the tint multiplies it like a texture */
  T3.tintables.push(mat);
  const m=new THREE.Mesh(bake(solid),mat);m.userData=tag;
  if(glass.length){const byA={};glass.forEach(p=>{(byA[p.a]=byA[p.a]||[]).push(p);});
    Object.keys(byA).forEach(a=>{const gm=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:+a,depthWrite:false});
      T3.tintables.push(gm);const gmesh=new THREE.Mesh(bake(byA[a]),gm);gmesh.userData={glass:true,a:+a};m.add(gmesh);});}
  m.t3Top=top===-Infinity?0:top; /* the tallest ink in the thing itself, glass included — what anything set on it stands on */
  m.t3Span=top===-Infinity?null:[sx0,sx1,sz0,sz1]; /* and how far out it reaches, in the mesh's own frame */
  return m;};
/* ---- shape-builder:end ---- */
/* ═══════════ PLANTS MADE OF LEAVES (mq-v325; the owner's confirmed goal of 2026-12-06, the first step of the plant work) ═══════════
   A plant file is data: {kind, category:"flora", height, leafTypes:[…], parts:[…]}. Its parts are the engine's own five
   primitives, written as every pack writes them, and two more that only a plant may say:
     {s:"leaf", leaf:<name>, x,y,z, rx,ry,rz, sx,sy,sz, c, cb}
         one leaf: the leaf shape of that name (LEAFSHAPES, below), a unit long, placed, turned (YXZ) and stretched like a part
     {s:"leaf_fill", leaf:<name>, mode, shape, r, h, sx,sy,sz, lsc, count, seed, x,y,z, rx,ry,rz, c, cb}
         a cloud of `count` leaves of that shape, each about `lsc` long, scattered over a ball of radius r whose three axes
         are r·sx, r·sy and r·sz (here sx, sy and sz are the cloud's own axes, NOT a stretch: a leaf in a long cloud keeps its
         own shape), in one of the ways named in LEAFMODES; a branch cloud instead says pts, a path of 2 to 32 points in its own
         frame, and droop (0 to 1), and lays its leaves along that path, so each branch of a plant carries its own leaves. The cloud is the same on every visit: its scatter is worked out
         from its own `seed` and nothing else, so two copies of a plant differ only by where they stand.
   On a leaf, c and cb are the colour at the leaf's tip side and at its foot: each corner mixes them by how far up the LEAF it
   is (the shape's own `k`, 0 to 1), not by its height in the world, because a leaf hanging upside down is still darker at its
   foot. The mix goes through the one place a corner's two colours are mixed (t3CornerMix) and the player's theme (tc), and the
   leaves are drawn with a material that shows both faces, since a leaf is one thin sheet.
   CLOSED BY DEFAULT: plantFaults lists every fault in a file, each with its rule, and a file with even one fault builds
   NOTHING (t3PlantMesh hands back null and says why through t3Note). The rules are written in the positive: a key is only
   one a plant may say; a number is a real number inside its range; a count and a seed are whole numbers; a colour is
   #rrggbb; a leaf names a shape the engine holds and the file lists; a mode is one the engine knows. The ceilings below are
   there so a bad file cannot ask a phone for millions of triangles; they are not the cost limit, which comes from measuring
   on the owner's laptop and phone before any plant is put in a world.
   The scatter of each mode is the engine's own code, written from the description of how the plant files were made; none of
   their code is run.
   THE LEAF SHAPES are the engine's, so every world uses the same ones. Each is numbers copied from the plant files, rounded to
   four places, and only the shapes the first plants need are here; a shape joins when a plant that uses it is brought in.
   One was drawn for the engine instead, the pleated fan (fan_leaf_1, 2026-12-10, for the fan palm of the test garden): its
   own facts say so, and the plant files name it as every other, through scripts/plant-names.js.
   A SHAPE'S NAME is its look and a number (feathered_leaf_1, feathered_leaf_2), never a plant's or a world's: one world's
   plants are that world's content. A name once given is never changed or reused, and a new shape of a look already here
   takes that look's next number (test/plants.js reds a name that leaves this table between the base and the change).
   Beside its numbers each shape keeps its own facts: look (what it looks like, in plain words), added (the day), and from
   (where it came from, said without naming any world's plant).
   WHERE EACH SHAPE IS USED is each world's own record, kept in its own pack (content/<world>/leaf-uses.json), since one world
   may not name its plants in the engine or in another world's repository. scripts/leaf-uses.js writes it from the world's
   plant files (content/<world>/plants/*.json), and the build check reds it when the two disagree. BEFORE EDITING A SHAPE'S
   NUMBERS, run `node scripts/leaf-uses.js --shape <name>`: it lists every plant that uses it, to be looked at together.
   NO WORLD USES THIS YET: nothing in either game says a plant, so every world draws exactly as before.
   ---- plant-builder:begin ---- (test/plants.js loads exactly these lines, with the shape builder above) */
/* every shape and every list of its numbers frozen, so no code that runs later can change a leaf */
function leafFreeze(t){Object.keys(t).forEach(k=>{const L=t[k];["v","n","k","i"].forEach(a=>Object.freeze(L[a]));Object.freeze(L);});return Object.freeze(t);}
const LEAFSHAPES=leafFreeze({
  trumpet_blossom_1:{look:"a trumpet-shaped flower, two thirds as wide as it is long",added:"2026-12-06",from:"the first plant set (December 2026), its leaf type 52 of 64",v:[-.2817,-.0209,.1778,-.2871,.0088,.1974,-.2817,-.0209,.2169,-.0697,-.0616,.1387,-.0811,.0009,.1974,-.0697,-.0616,.2561,.1388,-.0828,.0799,.1283,-.0251,.1974,.1388,-.0828,.3148,.226,-.0002,.066,.2186,.0407,.1974,.226,-.0002,.3287,.2684,.0792,.1778,.263,.1089,.1974,.2684,.0792,.2169,.0084,-.2216,.1778,.0381,-.2162,.1974,.0084,-.2216,.2169,-.1045,-.0375,.1387,-.0419,-.0262,.1974,-.1045,-.0375,.2561,-.1978,.15,.0799,-.1401,.1605,.1974,-.1978,.15,.3148,-.1512,.2608,.066,-.1103,.2683,.1974,-.1512,.2608,.3287,-.0918,.3285,.1778,-.0621,.3339,.1974,-.0918,.3285,.2169,-.4549,-.03,-.2598,-.4759,-.0046,-.2511,-.4746,-.03,-.2284,-.263,-.0075,-.1832,-.3161,.046,-.1509,-.322,-.0075,-.089,-.0686,.0317,-.127,-.1494,.081,-.0464,-.1867,.0317,.0615,-.0142,.1309,-.1085,-.0957,.1658,-.0128,-.1464,.1309,.1024,-.0568,.2146,-.0102,-.0778,.24,-.0015,-.0765,.2146,.0212,-.1849,-.1304,-.0905,-.1732,-.1172,-.0613,-.2046,-.1304,-.0591,-.2953,.0046,-.2035,-.2796,.0324,-.128,-.3544,.0046,-.1093,-.3818,.1482,-.3234,-.3992,.1739,-.203,-.5,.1482,-.1349,-.3654,.2615,-.3287,-.4019,.2797,-.2047,-.4976,.2615,-.1178,-.3922,.3394,-.2205,-.3805,.3526,-.1913,-.4119,.3394,-.1891,.0191,.0838,.0572,.0285,.1124,.0732,.0388,.0838,.0886,.1622,.0137,-.0763,.1907,.074,-.0285,.2213,.0137,.0179,.2951,-.0375,-.2253,.3532,.018,-.1304,.4133,-.0375,-.0368,.3678,.0265,-.2865,.4332,.0659,-.1806,.5,.0265,-.0755,.4678,.0944,-.2241,.4771,.123,-.2081,.4875,.0944,-.1927,.2233,-.1477,-.0708,.2573,-.1471,-.0703,.2429,-.1477,-.0394,.1377,.0415,-.061,.2183,.0427,-.0458,.1968,.0415,.0333,.0582,.231,-.0768,.1643,.2321,-.012,.1764,.231,.1117,.1022,.3276,-.12,.2017,.3284,-.0354,.2344,.3276,.091,.2142,.3819,-.0651,.2483,.3825,-.0646,.2339,.3819,-.0337,-.4051,-.0805,-.0207,-.4089,-.0536,-.0035,-.4168,-.0805,.0123,-.2295,-.1645,.0043,-.2427,-.1078,.0553,-.2645,-.1645,.1033,-.0466,-.2307,.0132,-.0777,-.1785,.1137,-.1167,-.2307,.2113,.0466,-.1794,.0329,.0102,-.1423,.1448,-.0318,-.1794,.2546,.065,-.1205,.1456,.0612,-.0936,.1628,.0533,-.1205,.1786,-.2122,-.3207,.0475,-.1927,-.3229,.073,-.2239,-.3207,.0805,-.2526,-.1357,-.0039,-.2167,-.1402,.0645,-.2876,-.1357,.0951,-.2705,.048,-.0659,-.2562,.0438,.0505,-.3405,.048,.1321,-.2044,.1331,-.0558,-.2086,.1301,.0674,-.2828,.1331,.1658,-.1746,.1779,.0608,-.1551,.1758,.0863,-.1863,.1779,.0938,-.0578,-.1586,.2035,-.0591,-.1328,.2227,-.0455,-.1586,.2363,.1102,-.172,.1028,.1129,-.1177,.1579,.1472,-.172,.2012,.2671,-.1685,-.0123,.2896,-.1184,.0914,.3411,-.1685,.1843,.3269,-.0858,-.0482,.3581,-.0503,.0657,.4098,-.0858,.1718,.3895,-.0107,.0351,.3881,.0151,.0543,.4018,-.0107,.0679,.2034,-.3058,.1052,.2337,-.2978,.1125,.2158,-.3058,.1379,.0788,-.1544,.1146,.1482,-.1376,.1446,.1158,-.1544,.2129,-.036,.0023,.1017,.0479,.0178,.1824,.038,.0023,.2984,-.0129,.1056,.0797,.0618,.1166,.1772,.07,.1056,.2997,.065,.1721,.1573,.0953,.1801,.1646,.0773,.1721,.19],
    n:[.004,.647,-.762,.011,.843,.538,-.05,.543,.838,.009,.79,-.613,.035,.997,.074,-.055,.656,.753,-.367,.839,-.401,-.24,.967,-.089,-.175,.822,.542,-.675,.675,-.297,-.682,.728,-.065,-.628,.713,.312,.624,.506,-.596,-.71,.677,-.194,-.655,.661,.365,-.605,-.232,.762,-.785,-.307,-.538,-.526,-.144,-.838,-.736,-.287,.613,-.92,-.384,-.074,-.633,-.179,-.753,-.915,.048,.401,-.989,-.116,.089,-.831,-.126,-.542,-.87,.394,.297,-.922,.382,.065,-.888,.337,-.312,-.254,-.762,.596,-.884,.426,.194,-.85,.38,-.365,.246,.62,-.745,-.488,.808,.329,-.622,.504,.599,.136,.757,-.639,-.26,.963,-.075,-.609,.61,.507,-.294,.693,-.658,-.389,.853,-.349,-.636,.733,.241,-.557,.446,-.7,-.7,.494,-.516,-.853,.495,-.167,.695,.668,-.268,-.641,.437,-.63,-.89,.439,-.127,-.836,-.4,.375,-.273,-.525,-.806,.056,-.293,-.954,-.849,-.492,.191,-.609,-.639,-.47,-.068,-.358,-.931,-.965,-.225,-.132,-.819,-.403,-.408,-.353,-.365,-.861,-.961,.119,-.251,-.877,.092,-.472,-.638,.059,-.768,-.331,-.803,.496,-.925,.145,-.351,-.589,.112,-.8,-.314,.638,-.703,.408,.831,.379,.476,.544,.691,-.211,.778,-.592,.204,.978,-.04,.442,.656,.611,-.407,.887,-.218,-.118,.993,-.031,.252,.839,.482,-.631,.774,.045,-.507,.828,.241,-.264,.804,.533,.274,.4,-.875,-.605,.782,.151,-.265,.757,.597,-.132,-.133,.982,-.984,-.178,-.018,-.905,-.059,-.422,-.328,-.166,.93,-.861,-.233,.452,-.954,-.076,-.29,-.546,.193,.815,-.796,.043,.604,-1,.008,-.013,-.517,.527,.675,-.685,.524,.507,-.863,.474,.173,.001,-.712,.702,-.579,.561,.592,-.854,.51,.104,.415,.625,-.662,.035,.812,.583,-.194,.538,.821,.405,.761,-.507,.249,.954,.167,-.142,.648,.748,.003,.905,-.424,.045,.996,-.079,-.141,.839,.525,-.352,.826,-.44,-.423,.879,-.219,-.504,.85,.153,.889,.329,-.317,-.418,.837,-.353,-.558,.808,.19,-.861,-.069,.504,-.611,-.095,-.786,-.235,-.004,-.972,-.945,-.088,.317,-.907,-.135,-.4,-.369,-.011,-.929,-.956,.281,.087,-.959,.142,-.245,-.607,.092,-.789,-.796,.604,.034,-.769,.606,-.203,-.624,.554,-.551,-.615,-.671,.415,-.767,.639,-.066,-.56,.586,-.586,-.337,.643,-.687,.105,.838,.535,.188,.533,.825,-.296,.785,-.544,-.052,.994,.099,.14,.645,.751,-.576,.789,-.211,-.363,.931,.041,-.064,.795,.603,-.807,.59,-.014,-.738,.641,.208,-.554,.632,.542,.313,.577,-.754,-.804,.587,.096,-.554,.578,.599,-.267,-.302,.915,-.885,-.399,-.242,-.768,-.206,-.607,-.435,-.373,.819,-.838,-.492,.236,-.834,-.254,-.49,-.714,-.062,.697,-.875,-.234,.425,-.949,-.224,-.222,-.748,.287,.599,-.876,.269,.4,-.973,.228,.033,.059,-.787,.614,-.801,.317,.508,-.961,.275,-.029],
    k:[.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98,.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98,.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98,.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98,.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98,.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98,.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98,.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98,.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98,.336,.06,.336,.568,.292,.568,.8,.524,.8,.916,.64,.916,.98,.704,.98],
    i:[0,1,4,0,4,3,1,2,5,1,5,4,3,4,7,3,7,6,4,5,8,4,8,7,6,7,10,6,10,9,7,8,11,7,11,10,9,10,13,9,13,12,10,11,14,10,14,13,15,16,19,15,19,18,16,17,20,16,20,19,18,19,22,18,22,21,19,20,23,19,23,22,21,22,25,21,25,24,22,23,26,22,26,25,24,25,28,24,28,27,25,26,29,25,29,28,30,31,34,30,34,33,31,32,35,31,35,34,33,34,37,33,37,36,34,35,38,34,38,37,36,37,40,36,40,39,37,38,41,37,41,40,39,40,43,39,43,42,40,41,44,40,44,43,45,46,49,45,49,48,46,47,50,46,50,49,48,49,52,48,52,51,49,50,53,49,53,52,51,52,55,51,55,54,52,53,56,52,56,55,54,55,58,54,58,57,55,56,59,55,59,58,60,61,64,60,64,63,61,62,65,61,65,64,63,64,67,63,67,66,64,65,68,64,68,67,66,67,70,66,70,69,67,68,71,67,71,70,69,70,73,69,73,72,70,71,74,70,74,73,75,76,79,75,79,78,76,77,80,76,80,79,78,79,82,78,82,81,79,80,83,79,83,82,81,82,85,81,85,84,82,83,86,82,86,85,84,85,88,84,88,87,85,86,89,85,89,88,90,91,94,90,94,93,91,92,95,91,95,94,93,94,97,93,97,96,94,95,98,94,98,97,96,97,100,96,100,99,97,98,101,97,101,100,99,100,103,99,103,102,100,101,104,100,104,103,105,106,109,105,109,108,106,107,110,106,110,109,108,109,112,108,112,111,109,110,113,109,113,112,111,112,115,111,115,114,112,113,116,112,116,115,114,115,118,114,118,117,115,116,119,115,119,118,120,121,124,120,124,123,121,122,125,121,125,124,123,124,127,123,127,126,124,125,128,124,128,127,126,127,130,126,130,129,127,128,131,127,131,130,129,130,133,129,133,132,130,131,134,130,134,133,135,136,139,135,139,138,136,137,140,136,140,139,138,139,142,138,142,141,139,140,143,139,143,142,141,142,145,141,145,144,142,143,146,142,146,145,144,145,148,144,148,147,145,146,149,145,149,148]},
  feathered_leaf_1:{look:"a broad leaf divided into many small leaflets along its stem, almost as wide as it is long",added:"2026-12-06",from:"the first plant set (December 2026), its leaf type 51 of 64",v:[-.5,.0099,-.4722,-.5,0,-.4402,-.5,.0099,-.4082,-.16,.1309,-.4662,-.16,.1104,-.4402,-.16,.1309,-.4142,.18,.1465,-.4582,.18,.1263,-.4402,.18,.1465,-.4222,.4,.0628,-.4502,.4,.0491,-.4402,.4,.0628,-.4302,.5,.0099,-.4422,.5,0,-.4402,.5,.0099,-.4382,-.0708,.0222,-.4,-.0778,.0164,-.3958,-.0849,.0222,-.3919,-.0071,.0397,-.3648,-.0468,.0297,-.3418,-.0867,.0397,-.3191,.0008,.0539,-.2903,-.0127,.0412,-.2823,-.0264,.0539,-.2747,.0583,.0549,-.244,.0216,.0427,-.2226,-.0154,.0549,-.2017,.071,.0432,-.1788,.0528,.034,-.1682,.0344,.0432,-.1579,.0777,.0284,-.1247,.0778,.0226,-.1246,.0777,.0284,-.1247,-.083,-.0151,-.1319,-.0752,-.0207,-.1291,-.0689,-.0151,-.1237,-.0878,.0167,-.1994,-.0467,.0071,-.1788,-.0081,.0167,-.1538,-.0301,.0468,-.2392,-.0149,.0346,-.2343,-.0029,.0468,-.2236,-.0202,.0642,-.3103,.0182,.0523,-.2919,.0535,.0642,-.2681,.0301,.0677,-.355,.0496,.0588,-.3466,.0667,.0677,-.334,.0745,.0653,-.39,.0752,.0597,-.3913,.0745,.0653,-.39,-.1005,.0495,-.2363,-.1093,.042,-.2305,-.1183,.0495,-.2249,-.0159,.0722,-.1949,-.0658,.0593,-.1626,-.1159,.0722,-.1308,-.001,.0906,-.0991,-.0178,.0742,-.0879,-.035,.0906,-.0773,.0764,.0919,-.043,.0303,.0761,-.013,-.0162,.0919,.0164,.097,.0768,.0404,.0742,.0648,.0553,.0511,.0768,.0699,.1093,.0576,.11,.1093,.0501,.1101,.1093,.0576,.11,-.1156,.0013,.1003,-.1057,-.006,.1044,-.0978,.0013,.1117,-.1174,.0425,.0127,-.0656,.03,.042,-.0174,.0425,.0768,-.0402,.0814,-.035,-.0209,.0655,-.0276,-.0062,.0814,-.0131,-.0229,.1038,-.1263,.0256,.0885,-.1,.0697,.1038,-.0669,.045,.1085,-.1808,.0696,.0969,-.1686,.0909,.1085,-.1513,.1046,.1053,-.2232,.1057,.098,-.2248,.1046,.1053,-.2232,-.0958,.0778,-.0068,-.1031,.0713,-.0013,-.1105,.0778,.0039,-.0207,.0975,.0245,-.062,.0863,.0549,-.1036,.0975,.085,-.0028,.1133,.1063,-.0168,.0992,.1168,-.0311,.1133,.1269,.0668,.1145,.1507,.0286,.1008,.1789,-.01,.1145,.2067,.0888,.1014,.2215,.0699,.0911,.2355,.0508,.1014,.2493,.103,.0848,.2808,.1031,.0783,.2809,.103,.0848,.2808,-.108,.0362,.2722,-.0996,.0299,.2762,-.0933,.0362,.2829,-.105,.0718,.1965,-.0618,.061,.2245,-.0221,.0718,.257,-.036,.1054,.1594,-.0197,.0917,.1668,-.0077,.1054,.18,-.0163,.1248,.0816,.0241,.1115,.1068,.0604,.1248,.1376,.0451,.1288,.0382,.0656,.1188,.0499,.0831,.1288,.066,.0986,.126,.0047,.0996,.1198,.0034,.0986,.126,.0047,-.079,.1043,.2178,-.084,.0995,.2222,-.0892,.1043,.2265,-.022,.1188,.2363,-.0505,.1106,.2611,-.0793,.1188,.2856,-.0041,.1305,.2953,-.0137,.12,.3039,-.0236,.1305,.3122,.0497,.1313,.3239,.0233,.1212,.3468,-.0034,.1313,.3695,.0701,.1217,.3746,.057,.1141,.386,.0437,.1217,.3972,.084,.1095,.4173,.084,.1047,.4174,.084,.1095,.4173,-.0871,.0736,.4107,-.0812,.069,.4141,-.0769,.0736,.4194,-.0804,.0998,.3553,-.0504,.0919,.3783,-.0231,.0998,.4046,-.0276,.1246,.3321,-.0161,.1145,.3385,-.0081,.1246,.3489,-.0086,.1389,.2761,.0197,.1292,.297,.0445,.1389,.3218,.0391,.1418,.2478,.0535,.1345,.2576,.0654,.1418,.2705,.0804,.1398,.2264,.0812,.1352,.2255,.0804,.1398,.2264,-.1096,.1454,.434,-.1098,.1416,.4398,-.1096,.1454,.4456,-.0649,.1559,.4074,-.0653,.1495,.4398,-.0649,.1559,.4722,-.016,.1626,.4288,-.0165,.1543,.4398,-.016,.1626,.4508,.0323,.1588,.4098,.0318,.1508,.4398,.0323,.1588,.4698,.0756,.1461,.4249,.0752,.1401,.4398,.0756,.1461,.4547,.11,.1322,.4398,.1098,.1284,.4398,.11,.1322,.4398],
    n:[-.292,.847,.444,-.313,.926,-.211,-.326,.903,-.279,-.129,.747,.652,-.204,.977,-.065,-.215,.835,-.506,.089,.65,.755,.075,.989,.126,.019,.72,-.694,.193,.526,.828,.331,.897,.292,.218,.616,-.757,.026,.198,.98,.301,.683,.665,.192,.446,-.874,-.317,.949,.007,.055,.974,-.219,.558,.809,-.182,-.353,.935,-.035,-.069,.979,-.194,.103,.945,-.309,-.424,.889,.174,-.038,.995,-.097,.29,.9,-.325,-.212,.949,.233,.017,.997,.074,.337,.935,-.113,-.393,.871,.295,.009,.99,.142,.34,.937,-.081,-.993,-.008,.122,-.295,.911,.286,.546,.811,-.209,.056,.885,.462,-.33,.908,.26,-.536,.815,-.221,.04,.859,.51,-.245,.902,.354,-.428,.867,.256,.26,.849,.46,-.18,.942,.284,-.532,.842,.096,.195,.945,.264,-.064,.986,.155,-.379,.925,-.039,.349,.86,.371,0,.992,.128,-.354,.934,-.058,.613,-.1,.784,.287,.91,.301,-.553,.809,-.196,-.316,.949,.023,.044,.974,-.222,.549,.809,-.209,-.355,.935,-.018,-.079,.979,-.19,.088,.945,-.314,-.414,.889,.195,-.043,.995,-.095,.274,.9,-.339,-.2,.949,.243,.021,.997,.073,.331,.935,-.129,-.377,.871,.315,.016,.99,.142,.336,.937,-.098,-.985,-.008,.171,-.28,.911,.301,.535,.811,-.236,.033,.885,.464,-.342,.908,.243,-.524,.815,-.247,.015,.859,.512,-.263,.902,.342,-.44,.867,.235,.236,.849,.472,-.194,.942,.275,-.536,.842,.069,.181,.945,.273,-.072,.986,.152,-.376,.925,-.058,.33,.86,.388,-.007,.992,.128,-.35,.934,-.075,.573,-.1,.814,.272,.91,.315,-.543,.809,-.224,-.314,.949,.042,.031,.974,-.224,.535,.809,-.242,-.355,.935,.004,-.09,.979,-.185,.069,.945,-.319,-.402,.889,.219,-.049,.995,-.092,.253,.9,-.355,-.185,.949,.255,.025,.997,.071,.322,.935,-.149,-.358,.871,.337,.024,.99,.141,.33,.937,-.117,-.973,-.008,.23,-.262,.911,.317,.52,.811,-.268,.005,.885,.465,-.356,.908,.222,-.509,.815,-.278,-.016,.859,.512,-.283,.902,.325,-.453,.867,.208,.208,.849,.485,-.21,.942,.263,-.539,.842,.037,.165,.945,.283,-.081,.986,.147,-.372,.925,-.081,.307,.86,.407,-.014,.992,.127,-.345,.934,-.096,.523,-.1,.847,.252,.91,.33,-.528,.809,-.256,-.309,.949,.067,.013,.974,-.226,.514,.809,-.284,-.354,.935,.032,-.104,.979,-.177,.043,.945,-.323,-.383,.889,.251,-.056,.995,-.088,.224,.9,-.374,-.164,.949,.269,.031,.997,.069,.309,.935,-.174,-.33,.871,.364,.035,.99,.138,.319,.937,-.143,-.952,-.008,.307,-.236,.911,.337,.497,.811,-.308,-.032,.885,.464,-.373,.908,.193,-.485,.815,-.318,-.057,.859,.509,-.308,.902,.301,-.468,.867,.171,.168,.849,.501,-.231,.942,.245,-.54,.842,-.007,.141,.945,.296,-.092,.986,.14,-.364,.925,-.11,.273,.86,.43,-.025,.992,.126,-.337,.934,-.123,.454,-.1,.886,.225,.91,.349,-.506,.809,-.297,-.122,.959,.256,-.131,.981,-.144,.13,.827,-.547,-.154,.952,.267,-.149,.988,-.034,-.166,.96,-.224,.019,.905,.425,-.023,1,-.014,-.072,.92,-.386,.19,.942,.278,.169,.985,.02,.16,.933,-.323,.162,.875,.456,.233,.971,.058,.202,.929,-.31,-.389,.023,.921,.207,.906,.37,.187,.818,-.544],
    k:[.316,.04,.316,.535,.259,.535,.754,.478,.754,.896,.62,.896,.96,.684,.96,.456,.24,.456,.557,.341,.557,.668,.452,.668,.779,.563,.779,.879,.663,.879,.96,.744,.96,.456,.24,.456,.557,.341,.557,.668,.452,.668,.779,.563,.779,.879,.663,.879,.96,.744,.96,.456,.24,.456,.557,.341,.557,.668,.452,.668,.779,.563,.779,.879,.663,.879,.96,.744,.96,.456,.24,.456,.557,.341,.557,.668,.452,.668,.779,.563,.779,.879,.663,.879,.96,.744,.96,.456,.24,.456,.557,.341,.557,.668,.452,.668,.779,.563,.779,.879,.663,.879,.96,.744,.96,.456,.24,.456,.557,.341,.557,.668,.452,.668,.779,.563,.779,.879,.663,.879,.96,.744,.96,.456,.24,.456,.557,.341,.557,.668,.452,.668,.779,.563,.779,.879,.663,.879,.96,.744,.96,.456,.24,.456,.557,.341,.557,.668,.452,.668,.779,.563,.779,.879,.663,.879,.96,.744,.96,.58,.4,.58,.664,.484,.664,.756,.576,.756,.849,.669,.849,.933,.753,.933,1,.82,1],
    i:[0,1,4,0,4,3,1,2,5,1,5,4,3,4,7,3,7,6,4,5,8,4,8,7,6,7,10,6,10,9,7,8,11,7,11,10,9,10,13,9,13,12,10,11,14,10,14,13,15,16,19,15,19,18,16,17,20,16,20,19,18,19,22,18,22,21,19,20,23,19,23,22,21,22,25,21,25,24,22,23,26,22,26,25,24,25,28,24,28,27,25,26,29,25,29,28,27,28,31,27,31,30,28,29,32,28,32,31,33,34,37,33,37,36,34,35,38,34,38,37,36,37,40,36,40,39,37,38,41,37,41,40,39,40,43,39,43,42,40,41,44,40,44,43,42,43,46,42,46,45,43,44,47,43,47,46,45,46,49,45,49,48,46,47,50,46,50,49,51,52,55,51,55,54,52,53,56,52,56,55,54,55,58,54,58,57,55,56,59,55,59,58,57,58,61,57,61,60,58,59,62,58,62,61,60,61,64,60,64,63,61,62,65,61,65,64,63,64,67,63,67,66,64,65,68,64,68,67,69,70,73,69,73,72,70,71,74,70,74,73,72,73,76,72,76,75,73,74,77,73,77,76,75,76,79,75,79,78,76,77,80,76,80,79,78,79,82,78,82,81,79,80,83,79,83,82,81,82,85,81,85,84,82,83,86,82,86,85,87,88,91,87,91,90,88,89,92,88,92,91,90,91,94,90,94,93,91,92,95,91,95,94,93,94,97,93,97,96,94,95,98,94,98,97,96,97,100,96,100,99,97,98,101,97,101,100,99,100,103,99,103,102,100,101,104,100,104,103,105,106,109,105,109,108,106,107,110,106,110,109,108,109,112,108,112,111,109,110,113,109,113,112,111,112,115,111,115,114,112,113,116,112,116,115,114,115,118,114,118,117,115,116,119,115,119,118,117,118,121,117,121,120,118,119,122,118,122,121,123,124,127,123,127,126,124,125,128,124,128,127,126,127,130,126,130,129,127,128,131,127,131,130,129,130,133,129,133,132,130,131,134,130,134,133,132,133,136,132,136,135,133,134,137,133,137,136,135,136,139,135,139,138,136,137,140,136,140,139,141,142,145,141,145,144,142,143,146,142,146,145,144,145,148,144,148,147,145,146,149,145,149,148,147,148,151,147,151,150,148,149,152,148,152,151,150,151,154,150,154,153,151,152,155,151,155,154,153,154,157,153,157,156,154,155,158,154,158,157,159,160,163,159,163,162,160,161,164,160,164,163,162,163,166,162,166,165,163,164,167,163,167,166,165,166,169,165,169,168,166,167,170,166,170,169,168,169,172,168,172,171,169,170,173,169,173,172,171,172,175,171,175,174,172,173,176,172,176,175]},
  round_petal_1:{look:"a single round petal, as wide as it is long, gently cupped",added:"2026-12-06",from:"the first plant set (December 2026), its leaf type 53 of 64",v:[.0395,-.1582,-.0239,.0232,-.1332,0,.0395,-.1582,.0239,.2719,-.1443,-.0718,.237,-.091,0,.2719,-.1443,.0718,.4815,-.1149,-.1356,.4506,-.0677,0,.4815,-.1149,.1356,.5,.0316,-.117,.4787,.0641,0,.5,.0316,.117,.4842,.1332,0,.4679,.1582,0,.4842,.1332,0,-.0239,-.1582,-.0395,0,-.1332,-.0232,.0239,-.1582,-.0395,-.0718,-.1443,-.2719,0,-.091,-.237,.0718,-.1443,-.2719,-.1356,-.1149,-.4815,0,-.0677,-.4506,.1356,-.1149,-.4815,-.117,.0316,-.5,0,.0641,-.4787,.117,.0316,-.5,0,.1332,-.4842,0,.1582,-.4679,0,.1332,-.4842,-.0395,-.1582,.0239,-.0232,-.1332,0,-.0395,-.1582,-.0239,-.2719,-.1443,.0718,-.237,-.091,0,-.2719,-.1443,-.0718,-.4815,-.1149,.1356,-.4506,-.0677,0,-.4815,-.1149,-.1356,-.5,.0316,.117,-.4787,.0641,0,-.5,.0316,-.117,-.4842,.1332,0,-.4679,.1582,0,-.4842,.1332,0,.0239,-.1582,.0395,0,-.1332,.0232,-.0239,-.1582,.0395,.0718,-.1443,.2719,0,-.091,.237,-.0718,-.1443,.2719,.1356,-.1149,.4815,0,-.0677,.4506,-.1356,-.1149,.4815,.117,.0316,.5,0,.0641,.4787,-.117,.0316,.5,0,.1332,.4842,0,.1582,.4679,0,.1332,.4842],
    n:[-.163,.72,-.675,-.193,.874,.446,-.195,.61,.768,-.179,.832,-.525,-.19,.981,.051,-.217,.71,.67,-.733,.581,-.353,-.619,.781,-.082,-.462,.75,.474,-.958,.125,-.259,-.99,.13,-.059,-.957,.158,.243,.786,.515,-.342,-.977,.078,-.2,-.938,.075,.339,-.675,.72,.163,.446,.874,.193,.768,.61,.195,-.525,.832,.179,.051,.981,.19,.67,.71,.217,-.353,.581,.733,-.082,.781,.619,.474,.75,.462,-.259,.125,.958,-.059,.13,.99,.243,.158,.957,-.342,.515,-.786,-.2,.078,.977,.339,.075,.938,.163,.72,.675,.193,.874,-.446,.195,.61,-.768,.179,.832,.525,.19,.981,-.051,.217,.71,-.67,.733,.581,.353,.619,.781,.082,.462,.75,-.474,.958,.125,.259,.99,.13,.059,.957,.158,-.243,-.786,.515,.342,.977,.078,.2,.938,.075,-.339,.675,.72,-.163,-.446,.874,-.193,-.768,.61,-.195,.525,.832,-.179,-.051,.981,-.19,-.67,.71,-.217,.353,.581,-.733,.082,.781,-.619,-.474,.75,-.462,.259,.125,-.958,.059,.13,-.99,-.243,.158,-.957,.342,.515,.786,.2,.078,-.977,-.339,.075,-.938],
    k:[.356,.08,.356,.601,.325,.601,.833,.557,.833,.949,.672,.949,1,.724,1,.356,.08,.356,.601,.325,.601,.833,.557,.833,.949,.672,.949,1,.724,1,.356,.08,.356,.601,.325,.601,.833,.557,.833,.949,.672,.949,1,.724,1,.356,.08,.356,.601,.325,.601,.833,.557,.833,.949,.672,.949,1,.724,1],
    i:[0,1,4,0,4,3,1,2,5,1,5,4,3,4,7,3,7,6,4,5,8,4,8,7,6,7,10,6,10,9,7,8,11,7,11,10,9,10,13,9,13,12,10,11,14,10,14,13,15,16,19,15,19,18,16,17,20,16,20,19,18,19,22,18,22,21,19,20,23,19,23,22,21,22,25,21,25,24,22,23,26,22,26,25,24,25,28,24,28,27,25,26,29,25,29,28,30,31,34,30,34,33,31,32,35,31,35,34,33,34,37,33,37,36,34,35,38,34,38,37,36,37,40,36,40,39,37,38,41,37,41,40,39,40,43,39,43,42,40,41,44,40,44,43,45,46,49,45,49,48,46,47,50,46,50,49,48,49,52,48,52,51,49,50,53,49,53,52,51,52,55,51,55,54,52,53,56,52,56,55,54,55,58,54,58,57,55,56,59,55,59,58]},
  ruffled_floret_1:{look:"a ruffled flower head of many folded petals, as wide as it is long",added:"2026-12-06",from:"the first plant set (December 2026), its leaf type 64 of 64",v:[-.0314,-.0795,-.0237,-.0178,-.1121,-.039,.0026,-.0795,-.0392,-.1709,-.0854,-.1761,-.1036,-.155,-.2264,-.0216,-.0854,-.2445,-.2698,-.0196,-.3384,-.1809,-.0775,-.3953,-.0797,-.0196,-.4254,-.2558,.0436,-.4513,-.2185,.0111,-.4775,-.1743,.0436,-.4886,-.0389,-.0795,.0054,-.0402,-.1121,-.0149,-.0259,-.0795,-.0295,-.2454,-.0854,-.0037,-.2334,-.155,-.0868,-.1881,-.0854,-.1576,-.43,-.0196,-.0485,-.4074,-.0775,-.1516,-.3571,-.0196,-.2444,-.5,.0436,-.1382,-.4922,.0111,-.1831,-.4688,.0436,-.2222,-.0237,-.0795,.0314,-.039,-.1121,.0178,-.0392,-.0795,-.0026,-.1761,-.0854,.1709,-.2264,-.155,.1036,-.2445,-.0854,.0216,-.3384,-.0196,.2698,-.3953,-.0775,.1809,-.4254,-.0196,.0797,-.4513,.0436,.2558,-.4775,.0111,.2185,-.4886,.0436,.1743,.0054,-.0795,.0389,-.0149,-.1121,.0402,-.0295,-.0795,.0259,-.0037,-.0854,.2454,-.0868,-.155,.2334,-.1576,-.0854,.1881,-.0485,-.0196,.43,-.1516,-.0775,.4074,-.2444,-.0196,.3571,-.1382,.0436,.5,-.1831,.0111,.4922,-.2222,.0436,.4688,.0314,-.0795,.0237,.0178,-.1121,.039,-.0026,-.0795,.0392,.1709,-.0854,.1761,.1036,-.155,.2264,.0216,-.0854,.2445,.2698,-.0196,.3384,.1809,-.0775,.3953,.0797,-.0196,.4254,.2558,.0436,.4513,.2185,.0111,.4775,.1743,.0436,.4886,.0389,-.0795,-.0054,.0402,-.1121,.0149,.0259,-.0795,.0295,.2454,-.0854,.0037,.2334,-.155,.0868,.1881,-.0854,.1576,.43,-.0196,.0485,.4074,-.0775,.1516,.3571,-.0196,.2444,.5,.0436,.1382,.4922,.0111,.1831,.4688,.0436,.2222,.0237,-.0795,-.0314,.039,-.1121,-.0178,.0392,-.0795,.0026,.1761,-.0854,-.1709,.2264,-.155,-.1036,.2445,-.0854,-.0216,.3384,-.0196,-.2698,.3953,-.0775,-.1809,.4254,-.0196,-.0797,.4513,.0436,-.2558,.4775,.0111,-.2185,.4886,.0436,-.1743,-.0054,-.0795,-.0389,.0149,-.1121,-.0402,.0295,-.0795,-.0259,.0037,-.0854,-.2454,.0868,-.155,-.2334,.1576,-.0854,-.1881,.0485,-.0196,-.43,.1516,-.0775,-.4074,.2444,-.0196,-.3571,.1382,.0436,-.5,.1831,.0111,-.4922,.2222,.0436,-.4688,-.0144,-.0764,-.0085,.0019,-.1037,-.0269,.0154,-.0764,-.0064,-.0541,-.0327,-.1665,.0144,-.0912,-.2034,.077,-.0327,-.1572,-.0635,.0737,-.2871,.0224,.0251,-.3159,.1034,.0737,-.2753,-.0123,.155,-.3333,.0248,.1276,-.3502,.0592,.155,-.3282,-.0146,-.0764,.0082,-.0224,-.1037,-.0151,.0022,-.0764,-.0166,-.1712,-.0327,-.0364,-.169,-.0912,-.1142,-.0976,-.0327,-.1453,-.2804,.0737,-.0886,-.2623,.0251,-.1773,-.1867,.0737,-.2272,-.2948,.155,-.156,-.2909,.1276,-.1966,-.2546,.155,-.2154,-.0002,-.0764,.0167,-.0243,-.1037,.0118,-.0133,-.0764,-.0102,-.1171,-.0327,.1301,-.1834,-.0912,.0892,-.1746,-.0327,.0119,-.2169,.0737,.1985,-.2847,.0251,.1385,-.2901,.0737,.0481,-.2825,.155,.1773,-.3157,.1276,.1536,-.3138,.155,.1128,.0144,-.0764,.0085,-.0019,-.1037,.0269,-.0154,-.0764,.0064,.0541,-.0327,.1665,-.0144,-.0912,.2034,-.077,-.0327,.1572,.0635,.0737,.2871,-.0224,.0251,.3159,-.1034,.0737,.2753,.0123,.155,.3333,-.0248,.1276,.3502,-.0592,.155,.3282,.0146,-.0764,-.0082,.0224,-.1037,.0151,-.0022,-.0764,.0166,.1712,-.0327,.0364,.169,-.0912,.1142,.0976,-.0327,.1453,.2804,.0737,.0886,.2623,.0251,.1773,.1867,.0737,.2272,.2948,.155,.156,.2909,.1276,.1966,.2546,.155,.2154,.0002,-.0764,-.0167,.0243,-.1037,-.0118,.0133,-.0764,.0102,.1171,-.0327,-.1301,.1834,-.0912,-.0892,.1746,-.0327,-.0119,.2169,.0737,-.1985,.2847,.0251,-.1385,.2901,.0737,-.0481,.2825,.155,-.1773,.3157,.1276,-.1536,.3138,.155,-.1128,-.0195,-.0913,.0112,.0047,-.1089,-.0073,-.0021,-.0913,.0224,.0056,-.0302,-.0931,.077,-.0678,-.1199,.0824,-.0302,-.0438,.0185,.073,-.1363,.0949,.0417,-.1478,.1162,.073,-.0736,.0465,.1443,-.1184,.0829,.1267,-.1291,.0884,.1443,-.0915,.0112,-.0913,.0195,-.0073,-.1089,-.0047,.0224,-.0913,.0021,-.0931,-.0302,-.0056,-.1199,-.0678,-.077,-.0438,-.0302,-.0824,-.1363,.073,-.0185,-.1478,.0417,-.0949,-.0736,.073,-.1162,-.1184,.1443,-.0465,-.1291,.1267,-.0829,-.0915,.1443,-.0884,.0195,-.0913,-.0112,-.0047,-.1089,.0073,.0021,-.0913,-.0224,-.0056,-.0302,.0931,-.077,-.0678,.1199,-.0824,-.0302,.0438,-.0185,.073,.1363,-.0949,.0417,.1478,-.1162,.073,.0736,-.0465,.1443,.1184,-.0829,.1267,.1291,-.0884,.1443,.0915,-.0112,-.0913,-.0195,.0073,-.1089,.0047,-.0224,-.0913,-.0021,.0931,-.0302,.0056,.1199,-.0678,.077,.0438,-.0302,.0824,.1363,.073,.0185,.1478,.0417,.0949,.0736,.073,.1162,.1184,.1443,.0465,.1291,.1267,.0829,.0915,.1443,.0884],
    n:[.532,.714,-.455,-.516,.857,-.009,-.844,.53,.084,.59,.793,-.153,-.014,.993,.118,-.632,.734,.249,.635,.748,.194,.31,.867,.391,-.346,.749,.565,.746,.537,.393,.52,.671,.528,-.158,.608,.778,.054,.714,-.698,-.371,.857,.359,-.537,.53,.656,.309,.793,-.525,.074,.993,.094,-.271,.734,.623,.586,.748,-.312,.496,.867,.058,.155,.749,.645,.805,.537,-.249,.741,.671,.005,.439,.608,.662,-.455,.714,-.532,-.009,.857,.516,.084,.53,.844,-.153,.793,-.59,.118,.993,.014,.249,.734,.632,.194,.748,-.635,.391,.867,-.31,.565,.749,.346,.393,.537,-.746,.528,.671,-.52,.778,.608,.158,-.698,.714,-.054,.359,.857,.371,.656,.53,.537,-.525,.793,-.309,.094,.993,-.074,.623,.734,.271,-.312,.748,-.586,.058,.867,-.496,.645,.749,-.155,-.249,.537,-.805,.005,.671,-.741,.662,.608,-.439,-.532,.714,.455,.516,.857,.009,.844,.53,-.084,-.59,.793,.153,.014,.993,-.118,.632,.734,-.249,-.635,.748,-.194,-.31,.867,-.391,.346,.749,-.565,-.746,.537,-.393,-.52,.671,-.528,.158,.608,-.778,-.054,.714,.698,.371,.857,-.359,.537,.53,-.656,-.309,.793,.525,-.074,.993,-.094,.271,.734,-.623,-.586,.748,.312,-.496,.867,-.058,-.155,.749,-.645,-.805,.537,.249,-.741,.671,-.005,-.439,.608,-.662,.455,.714,.532,.009,.857,-.516,-.084,.53,-.844,.153,.793,.59,-.118,.993,-.014,-.249,.734,-.632,-.194,.748,.635,-.391,.867,.31,-.565,.749,-.346,-.393,.537,.746,-.528,.671,.52,-.778,.608,-.158,.698,.714,.054,-.359,.857,-.371,-.656,.53,-.537,.525,.793,.309,-.094,.993,.074,-.623,.734,-.271,.312,.748,.586,-.058,.867,.496,-.645,.749,.155,.249,.537,.805,-.005,.671,.741,-.662,.608,.439,.728,.683,.056,-.525,.851,-.024,-.822,.541,-.179,.657,.65,.381,-.107,.904,.414,-.758,.643,.112,.524,.465,.713,.088,.583,.808,-.672,.495,.551,.506,.162,.847,.226,.276,.934,-.58,.238,.779,.412,.683,-.603,-.283,.851,.443,-.566,.541,.622,.659,.65,-.378,.306,.904,.3,-.282,.643,.712,.88,.465,-.097,.744,.583,.328,.141,.495,.857,.987,.162,-.015,.922,.276,.272,.385,.238,.892,-.316,.683,-.658,.242,.851,.467,.256,.541,.801,.002,.65,-.76,.412,.904,-.115,.475,.643,.6,.356,.465,-.811,.655,.583,-.48,.813,.495,.306,.481,.162,-.862,.696,.276,-.663,.965,.238,.113,-.728,.683,-.056,.525,.851,.024,.822,.541,.179,-.657,.65,-.381,.107,.904,-.414,.758,.643,-.112,-.524,.465,-.713,-.088,.583,-.808,.672,.495,-.551,-.506,.162,-.847,-.226,.276,-.934,.58,.238,-.779,-.412,.683,.603,.283,.851,-.443,.566,.541,-.622,-.659,.65,.378,-.306,.904,-.3,.282,.643,-.712,-.88,.465,.097,-.744,.583,-.328,-.141,.495,-.857,-.987,.162,.015,-.922,.276,-.272,-.385,.238,-.892,.316,.683,.658,-.242,.851,-.467,-.256,.541,-.801,-.002,.65,.76,-.412,.904,.115,-.475,.643,-.6,-.356,.465,.811,-.655,.583,.48,-.813,.495,-.306,-.481,.162,.862,-.696,.276,.663,-.965,.238,-.113,.597,.588,.545,-.613,.771,-.172,-.729,.504,-.464,.437,.414,.799,-.461,.722,.516,-.849,.479,-.225,.189,.051,.981,-.361,.102,.927,-.982,.123,.142,.137,-.291,.947,-.194,-.267,.944,-.917,-.235,.323,.545,.588,-.597,-.172,.771,.613,-.464,.504,.729,.799,.414,-.437,.516,.722,.461,-.225,.479,.849,.981,.051,-.189,.927,.102,.361,.142,.123,.982,.947,-.291,-.137,.944,-.267,.194,.323,-.235,.917,-.597,.588,-.545,.613,.771,.172,.729,.504,.464,-.437,.414,-.799,.461,.722,-.516,.849,.479,.225,-.189,.051,-.981,.361,.102,-.927,.982,.123,-.142,-.137,-.291,-.947,.194,-.267,-.944,.917,-.235,-.323,-.545,.588,.597,.172,.771,-.613,.464,.504,-.729,-.799,.414,.437,-.516,.722,-.461,.225,.479,-.849,-.981,.051,.189,-.927,.102,-.361,-.142,.123,-.982,-.947,-.291,.137,-.944,-.267,-.194,-.323,-.235,-.917],
    k:[.545,.35,.545,.718,.523,.718,.9,.705,.9,1,.805,1,.545,.35,.545,.718,.523,.718,.9,.705,.9,1,.805,1,.545,.35,.545,.718,.523,.718,.9,.705,.9,1,.805,1,.545,.35,.545,.718,.523,.718,.9,.705,.9,1,.805,1,.545,.35,.545,.718,.523,.718,.9,.705,.9,1,.805,1,.545,.35,.545,.718,.523,.718,.9,.705,.9,1,.805,1,.545,.35,.545,.718,.523,.718,.9,.705,.9,1,.805,1,.545,.35,.545,.718,.523,.718,.9,.705,.9,1,.805,1,.72,.6,.72,.826,.706,.826,.938,.818,.938,1,.88,1,.72,.6,.72,.826,.706,.826,.938,.818,.938,1,.88,1,.72,.6,.72,.826,.706,.826,.938,.818,.938,1,.88,1,.72,.6,.72,.826,.706,.826,.938,.818,.938,1,.88,1,.72,.6,.72,.826,.706,.826,.938,.818,.938,1,.88,1,.72,.6,.72,.826,.706,.826,.938,.818,.938,1,.88,1,.86,.8,.86,.913,.853,.913,.969,.909,.969,1,.94,1,.86,.8,.86,.913,.853,.913,.969,.909,.969,1,.94,1,.86,.8,.86,.913,.853,.913,.969,.909,.969,1,.94,1,.86,.8,.86,.913,.853,.913,.969,.909,.969,1,.94,1],
    i:[0,1,4,0,4,3,1,2,5,1,5,4,3,4,7,3,7,6,4,5,8,4,8,7,6,7,10,6,10,9,7,8,11,7,11,10,12,13,16,12,16,15,13,14,17,13,17,16,15,16,19,15,19,18,16,17,20,16,20,19,18,19,22,18,22,21,19,20,23,19,23,22,24,25,28,24,28,27,25,26,29,25,29,28,27,28,31,27,31,30,28,29,32,28,32,31,30,31,34,30,34,33,31,32,35,31,35,34,36,37,40,36,40,39,37,38,41,37,41,40,39,40,43,39,43,42,40,41,44,40,44,43,42,43,46,42,46,45,43,44,47,43,47,46,48,49,52,48,52,51,49,50,53,49,53,52,51,52,55,51,55,54,52,53,56,52,56,55,54,55,58,54,58,57,55,56,59,55,59,58,60,61,64,60,64,63,61,62,65,61,65,64,63,64,67,63,67,66,64,65,68,64,68,67,66,67,70,66,70,69,67,68,71,67,71,70,72,73,76,72,76,75,73,74,77,73,77,76,75,76,79,75,79,78,76,77,80,76,80,79,78,79,82,78,82,81,79,80,83,79,83,82,84,85,88,84,88,87,85,86,89,85,89,88,87,88,91,87,91,90,88,89,92,88,92,91,90,91,94,90,94,93,91,92,95,91,95,94,96,97,100,96,100,99,97,98,101,97,101,100,99,100,103,99,103,102,100,101,104,100,104,103,102,103,106,102,106,105,103,104,107,103,107,106,108,109,112,108,112,111,109,110,113,109,113,112,111,112,115,111,115,114,112,113,116,112,116,115,114,115,118,114,118,117,115,116,119,115,119,118,120,121,124,120,124,123,121,122,125,121,125,124,123,124,127,123,127,126,124,125,128,124,128,127,126,127,130,126,130,129,127,128,131,127,131,130,132,133,136,132,136,135,133,134,137,133,137,136,135,136,139,135,139,138,136,137,140,136,140,139,138,139,142,138,142,141,139,140,143,139,143,142,144,145,148,144,148,147,145,146,149,145,149,148,147,148,151,147,151,150,148,149,152,148,152,151,150,151,154,150,154,153,151,152,155,151,155,154,156,157,160,156,160,159,157,158,161,157,161,160,159,160,163,159,163,162,160,161,164,160,164,163,162,163,166,162,166,165,163,164,167,163,167,166,168,169,172,168,172,171,169,170,173,169,173,172,171,172,175,171,175,174,172,173,176,172,176,175,174,175,178,174,178,177,175,176,179,175,179,178,180,181,184,180,184,183,181,182,185,181,185,184,183,184,187,183,187,186,184,185,188,184,188,187,186,187,190,186,190,189,187,188,191,187,191,190,192,193,196,192,196,195,193,194,197,193,197,196,195,196,199,195,199,198,196,197,200,196,200,199,198,199,202,198,202,201,199,200,203,199,203,202,204,205,208,204,208,207,205,206,209,205,209,208,207,208,211,207,211,210,208,209,212,208,212,211,210,211,214,210,214,213,211,212,215,211,215,214]},
  feathered_leaf_2:{look:"a leaf cut into narrow toothed leaflets along its stem, almost as wide as it is long",added:"2026-12-06",from:"the first plant set (December 2026), its leaf type 63 of 64",v:[-.5,.009,-.4852,-.5,0,-.4602,-.5,.009,-.4351,0,.12,-.4802,0,.1,-.4602,0,.12,-.4401,.5,.009,-.4642,.5,0,-.4602,.5,.009,-.4561,-.1068,.0549,-.3521,-.1114,.0481,-.3469,-.117,.0549,-.3431,-.0178,.093,-.2996,-.0461,.0794,-.2726,-.0765,.093,-.248,.0617,.1096,-.1989,.0385,.0957,-.1763,.0131,.1096,-.1563,.1108,.0956,-.094,.1114,.0888,-.0934,.1108,.0956,-.094,-.117,.0549,-.0972,-.1114,.0481,-.0934,-.1068,.0549,-.0882,-.0765,.093,-.1923,-.0461,.0794,-.1677,-.0178,.093,-.1407,.0131,.1096,-.284,.0385,.0957,-.264,.0617,.1096,-.2414,.1108,.0956,-.3463,.1114,.0888,-.3469,.1108,.0956,-.3463,-.1266,.0847,-.0814,-.1314,.0771,-.0755,-.1375,.0847,-.0708,-.0243,.1273,-.0279,-.0544,.1121,.0039,-.087,.1273,.033,.07,.1458,.0801,.0454,.1303,.1066,.0182,.1458,.1304,.1308,.1302,.1945,.1314,.1225,.1952,.1308,.1302,.1945,-.1375,.0847,.1905,-.1314,.0771,.1952,-.1266,.0847,.2011,-.087,.1273,.0867,-.0544,.1121,.1158,-.0243,.1273,.1476,.0182,.1458,-.0107,.0454,.1303,.0131,.07,.1458,.0396,.1308,.1302,-.0748,.1314,.1225,-.0755,.1308,.1302,-.0748,-.0941,.0581,.2104,-.097,.0529,.2147,-.1009,.0581,.2182,-.0214,.0872,.2413,-.0401,.0768,.2646,-.0608,.0872,.2863,.0489,.0999,.3099,.0335,.0893,.3293,.0163,.0999,.347,.0966,.0892,.3845,.097,.084,.385,.0966,.0892,.3845,-.1009,.0581,.3815,-.097,.0529,.385,-.0941,.0581,.3893,-.0608,.0872,.3134,-.0401,.0768,.3351,-.0214,.0872,.3584,.0163,.0999,.2527,.0335,.0893,.2704,.0489,.0999,.2898,.0966,.0892,.2152,.097,.084,.2147,.0966,.0892,.2152,-.11,.084,.4555,-.11,.08,.4599,-.11,.084,.4642,-.044,.0986,.4346,-.044,.0907,.4599,-.044,.0986,.4852,.0396,.0992,.439,.0396,.0911,.4599,.0396,.0992,.4808,.11,.084,.4599,.11,.08,.4599,.11,.084,.4599],
    n:[-.177,.827,.533,-.197,.943,-.269,-.208,.92,-.331,-.001,.668,.744,-.046,.999,0,-.072,.796,-.6,.061,.405,.912,.155,.804,.574,.121,.633,-.765,-.465,.881,.084,.013,.932,-.361,.508,.702,-.498,-.372,.922,.109,-.09,.981,-.175,.151,.91,-.386,-.4,.881,.255,-.088,.996,-.025,.218,.924,-.314,-.907,-.034,.42,-.296,.919,.261,.406,.842,-.356,.143,.881,.451,-.36,.932,.033,-.559,.702,-.44,.156,.922,.355,-.162,.981,.112,-.402,.91,-.1,.304,.881,.363,-.013,.996,.09,-.34,.924,-.176,.534,-.034,.845,.297,.919,.26,-.405,.842,-.357,-.461,.881,.107,-.005,.932,-.362,.483,.702,-.523,-.367,.922,.128,-.099,.981,-.17,.131,.91,-.393,-.386,.881,.275,-.089,.996,-.02,.202,.924,-.325,-.884,-.034,.465,-.283,.919,.276,.388,.842,-.376,.121,.881,.457,-.361,.932,.015,-.537,.702,-.467,.138,.922,.363,-.167,.981,.103,-.397,.91,-.12,.286,.881,.378,-.018,.996,.09,-.331,.924,-.193,.491,-.034,.871,.284,.919,.275,-.387,.842,-.377,-.451,.881,.144,-.034,.932,-.36,.44,.702,-.56,-.355,.922,.156,-.112,.981,-.162,.099,.91,-.403,-.363,.881,.305,-.09,.996,-.013,.176,.924,-.34,-.845,-.034,.534,-.26,.919,.297,.357,.842,-.406,.084,.881,.466,-.361,.932,-.014,-.498,.702,-.509,.109,.922,.373,-.175,.981,.09,-.386,.91,-.151,.255,.881,.4,-.025,.996,.088,-.314,.924,-.218,.42,-.034,.907,.261,.919,.296,-.355,.842,-.406,-.118,.922,.368,-.128,.966,-.223,.047,.743,-.668,-.045,.947,.317,-.062,.997,-.043,-.07,.941,-.332,.029,.904,.426,.036,.998,.044,.016,.942,-.335,-.285,0,.959,.095,.929,.358,.088,.864,-.496],
    k:[.324,.06,.324,.632,.368,.632,.94,.676,.94,.456,.24,.456,.607,.391,.607,.799,.583,.799,.96,.744,.96,.456,.24,.456,.607,.391,.607,.799,.583,.799,.96,.744,.96,.456,.24,.456,.607,.391,.607,.799,.583,.799,.96,.744,.96,.456,.24,.456,.607,.391,.607,.799,.583,.799,.96,.744,.96,.456,.24,.456,.607,.391,.607,.799,.583,.799,.96,.744,.96,.456,.24,.456,.607,.391,.607,.799,.583,.799,.96,.744,.96,.545,.35,.545,.681,.486,.681,.854,.659,.854,1,.805,1],
    i:[0,1,4,0,4,3,1,2,5,1,5,4,3,4,7,3,7,6,4,5,8,4,8,7,9,10,13,9,13,12,10,11,14,10,14,13,12,13,16,12,16,15,13,14,17,13,17,16,15,16,19,15,19,18,16,17,20,16,20,19,21,22,25,21,25,24,22,23,26,22,26,25,24,25,28,24,28,27,25,26,29,25,29,28,27,28,31,27,31,30,28,29,32,28,32,31,33,34,37,33,37,36,34,35,38,34,38,37,36,37,40,36,40,39,37,38,41,37,41,40,39,40,43,39,43,42,40,41,44,40,44,43,45,46,49,45,49,48,46,47,50,46,50,49,48,49,52,48,52,51,49,50,53,49,53,52,51,52,55,51,55,54,52,53,56,52,56,55,57,58,61,57,61,60,58,59,62,58,62,61,60,61,64,60,64,63,61,62,65,61,65,64,63,64,67,63,67,66,64,65,68,64,68,67,69,70,73,69,73,72,70,71,74,70,74,73,72,73,76,72,76,75,73,74,77,73,77,76,75,76,79,75,79,78,76,77,80,76,80,79,81,82,85,81,85,84,82,83,86,82,86,85,84,85,88,84,88,87,85,86,89,85,89,88,87,88,91,87,91,90,88,89,92,88,92,91]},
  frilled_petal_1:{look:"a single small petal with a frilled edge, a little over half as wide as it is long",added:"2026-12-06",from:"the first plant set (December 2026), its leaf type 62 of 64",v:[-.5,.0383,-.035,-.5,.018,-.0182,-.5,0,0,-.5,.018,.0182,-.5,.0383,.035,-.22,-.0379,-.17,-.22,-.0566,-.0884,-.22,-.0693,0,-.22,-.0566,.0884,-.22,-.0379,.17,.16,-.0361,-.27,.16,-.0605,-.1404,.16,-.0789,0,.16,-.0605,.1404,.16,-.0361,.27,.38,.0651,-.29,.38,.0153,-.1508,.38,-.0331,0,.38,.0153,.1508,.38,.0651,.29,.4505,.0383,-.18,.5,.018,-.0936,.41,0,0,.5,.018,.0936,.4505,.0383,.18],
    n:[.359,.868,.343,.292,.884,.365,.274,.957,-.098,.36,.838,-.409,.478,.561,-.675,.115,.972,.204,.129,.973,.191,.103,.995,-.011,.12,.971,-.205,.21,.935,-.287,-.18,.957,.226,-.095,.978,.188,-.085,.996,-.025,-.125,.976,-.179,-.082,.977,-.195,-.304,.898,.319,-.304,.917,.257,-.278,.96,.017,-.241,.932,-.269,-.322,.91,-.262,.148,.978,.144,-.127,.965,.229,-.359,.907,.222,-.256,.946,-.197,-.168,.93,-.326],
    k:[.392,.271,.14,.271,.392,.557,.436,.305,.436,.557,.78,.659,.528,.659,.78,.909,.788,.657,.788,.909,.98,.859,.728,.859,.98],
    i:[0,1,6,0,6,5,1,2,7,1,7,6,2,3,8,2,8,7,3,4,9,3,9,8,5,6,11,5,11,10,6,7,12,6,12,11,7,8,13,7,13,12,8,9,14,8,14,13,10,11,16,10,16,15,11,12,17,11,17,16,12,13,18,12,18,17,13,14,19,13,19,18,15,16,21,15,21,20,16,17,22,16,22,21,17,18,23,17,23,22,18,19,24,18,24,23]},
  lobed_leaf_1:{look:"a leaf with rounded lobes along both edges, four fifths as wide as it is long",added:"2026-12-06",from:"the first plant set (December 2026), its leaf type 1 of 64",v:[-.5,.0293,-.022,-.5,.0138,-.0114,-.5,0,0,-.5,.0138,.0114,-.5,.0293,.022,-.41,.0588,-.028,-.41,.038,-.0146,-.41,.0195,0,-.41,.038,.0146,-.41,.0588,.028,-.34,.0802,-.16,-.34,.0556,-.0832,-.34,.0337,0,-.34,.0556,.0832,-.34,.0802,.16,-.26,.1016,-.22,-.26,.0732,-.1144,-.26,.0479,0,-.26,.0732,.1144,-.26,.1016,.22,-.2,.1148,-.11,-.2,.0841,-.0572,-.2,.0566,0,-.2,.0841,.0572,-.2,.1148,.11,-.12,.1276,-.32,-.12,.0945,-.1664,-.12,.0651,0,-.12,.0945,.1664,-.12,.1276,.32,-.04,.1342,-.35,-.04,.1,-.182,-.04,.0694,0,-.04,.1,.182,-.04,.1342,.35,.03,.1345,-.17,.03,.1003,-.0884,.03,.0697,0,.03,.1003,.0884,.03,.1345,.17,.12,.1276,-.39,.12,.0945,-.2028,.12,.0651,0,.12,.0945,.2028,.12,.1276,.39,.21,.1128,-.4,.21,.0824,-.208,.21,.0553,0,.21,.0824,.208,.21,.1128,.4,.28,.0967,-.21,.28,.0692,-.1092,.28,.0446,0,.28,.0692,.1092,.28,.0967,.21,.36,.0743,-.28,.36,.0508,-.1456,.36,.0298,0,.36,.0508,.1456,.36,.0743,.28,.43,.0523,-.19,.43,.0327,-.0988,.43,.0153,0,.43,.0327,.0988,.43,.0523,.19,.5,.0293,0,.5,.0138,0,.5,0,0,.5,.0138,0,.5,.0293,0],
    n:[-.122,.548,.827,-.133,.603,.787,-.194,.88,-.434,-.128,.574,-.809,-.129,.559,-.819,.267,.801,.536,.017,.774,.633,-.102,.995,-.025,.207,.746,-.633,.33,.519,-.788,.021,.958,.286,-.005,.956,.293,-.139,.99,-.021,-.05,.953,-.3,.19,.908,-.374,-.365,.885,.287,-.195,.946,.261,-.191,.982,.003,-.293,.922,-.252,-.252,.931,-.264,.175,.928,.328,-.14,.935,.326,-.087,.996,-.023,.126,.934,-.333,-.071,.914,-.4,.117,.972,.205,.107,.973,.207,-.033,1,-.003,.03,.977,-.211,.252,.935,-.251,-.287,.931,.227,-.097,.975,.199,-.067,.998,.003,-.188,.963,-.195,-.17,.965,-.2,.212,.94,.266,-.051,.964,.26,.04,.999,-.009,.18,.949,-.259,-.051,.952,-.302,.264,.951,.162,.244,.955,.167,.124,.992,.003,.182,.968,-.17,.357,.912,-.201,-.024,.984,.177,.1,.983,.154,.109,.994,.01,.035,.988,-.152,.06,.985,-.162,.146,.964,.224,.05,.978,.201,.152,.988,.004,.174,.965,-.197,.004,.977,-.214,.225,.958,.177,.256,.952,.169,.205,.979,.012,.196,.966,-.169,.278,.941,-.191,-.213,.936,.28,.067,.975,.211,.161,.987,.013,.022,.978,-.206,-.002,.981,-.194,-.938,0,.346,-.528,.749,.401,.021,.985,.174,-.178,.89,-.421,-.418,.848,-.326],
    k:[.456,.352,.24,.352,.456,.501,.398,.285,.398,.501,.537,.433,.321,.433,.537,.577,.473,.361,.473,.577,.607,.503,.391,.503,.607,.647,.544,.431,.544,.647,.688,.584,.472,.584,.688,.723,.619,.507,.619,.723,.768,.665,.552,.665,.768,.814,.71,.598,.71,.814,.849,.745,.633,.745,.849,.889,.786,.673,.786,.889,.925,.821,.709,.821,.925,.96,.856,.744,.856,.96],
    i:[0,1,6,0,6,5,1,2,7,1,7,6,2,3,8,2,8,7,3,4,9,3,9,8,5,6,11,5,11,10,6,7,12,6,12,11,7,8,13,7,13,12,8,9,14,8,14,13,10,11,16,10,16,15,11,12,17,11,17,16,12,13,18,12,18,17,13,14,19,13,19,18,15,16,21,15,21,20,16,17,22,16,22,21,17,18,23,17,23,22,18,19,24,18,24,23,20,21,26,20,26,25,21,22,27,21,27,26,22,23,28,22,28,27,23,24,29,23,29,28,25,26,31,25,31,30,26,27,32,26,32,31,27,28,33,27,33,32,28,29,34,28,34,33,30,31,36,30,36,35,31,32,37,31,37,36,32,33,38,32,38,37,33,34,39,33,39,38,35,36,41,35,41,40,36,37,42,36,42,41,37,38,43,37,43,42,38,39,44,38,44,43,40,41,46,40,46,45,41,42,47,41,47,46,42,43,48,42,48,47,43,44,49,43,49,48,45,46,51,45,51,50,46,47,52,46,52,51,47,48,53,47,53,52,48,49,54,48,54,53,50,51,56,50,56,55,51,52,57,51,57,56,52,53,58,52,58,57,53,54,59,53,59,58,55,56,61,55,61,60,56,57,62,56,62,61,57,58,63,57,63,62,58,59,64,58,64,63,60,61,66,60,66,65,61,62,67,61,67,66,62,63,68,62,68,67,63,64,69,63,69,68]},
  rounded_leaf_1:{look:"a small rounded leaf, broad at its foot and short-pointed, nine tenths as wide as it is long",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 61 of 64",v:[-.5,.0108,-.015,-.5,.0051,-.0078,-.5,0,0,-.5,.0051,.0078,-.5,.0108,.015,-.32,.0463,-.25,-.32,.0348,-.13,-.32,.0241,0,-.32,.0348,.13,-.32,.0463,.25,-.06,.0762,-.46,-.06,.0597,-.2392,-.06,.0442,0,-.06,.0597,.2392,-.06,.0762,.46,.24,.0419,-.34,.24,.0365,-.1768,.24,.0328,0,.24,.0365,.1768,.24,.0419,.34,.5,.0108,0,.5,.0051,0,.5,0,0,.5,.0051,0,.5,.0108,0],
    n:[-.046,.99,.134,-.085,.986,.146,-.111,.991,-.073,-.028,.986,-.163,.549,.655,-.519,-.058,.995,.085,-.07,.994,.085,-.086,.996,-.017,-.07,.994,-.088,-.041,.993,-.112,.034,.997,.063,.004,.998,.064,-.007,1,.005,.009,.998,-.065,.005,.997,-.079,.078,.996,.049,.085,.995,.044,.071,.997,.012,.065,.997,-.043,.078,.996,-.05,-.794,0,.608,.032,.995,.099,.106,.994,.021,.084,.993,-.082,.053,.996,-.068],
    k:[.456,.352,.24,.352,.456,.547,.443,.331,.443,.547,.678,.574,.462,.574,.678,.829,.725,.613,.725,.829,.96,.856,.744,.856,.96],
    i:[0,1,6,0,6,5,1,2,7,1,7,6,2,3,8,2,8,7,3,4,9,3,9,8,5,6,11,5,11,10,6,7,12,6,12,11,7,8,13,7,13,12,8,9,14,8,14,13,10,11,16,10,16,15,11,12,17,11,17,16,12,13,18,12,18,17,13,14,19,13,19,18,15,16,21,15,21,20,16,17,22,16,22,21,17,18,23,17,23,22,18,19,24,18,24,23]},
  tassel_1:{look:"a hanging tassel of tiny flowers, as deep as it is long and a fifth as wide",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 56 of 64",v:[-.5,-.027,-.03,-.5,0,0,-.5,-.027,.03,-.3,.0241,-.11,-.3,.0705,0,-.3,.0241,.11,0,.085,-.1,0,.12,0,0,.085,.1,.3,.0241,-.075,.3,.0705,0,.3,.0241,.075,.5,-.027,0,.5,0,0,.5,-.027,0,-.0269,-.5,-.03,.0001,-.5,0,-.0269,-.5,.03,.0242,-.3,-.11,.0706,-.3,0,.0242,-.3,.11,.06,0,-.1,.12,0,0,.06,0,.1,.0241,.3,-.075,.0705,.3,0,.0241,.3,.075,-.0271,.5,0,-.0001,.5,0,-.0271,.5,0],
    n:[-.341,.833,-.437,-.359,.9,.246,-.416,.676,.608,-.219,.907,-.36,-.238,.971,.034,-.254,.876,.411,.055,.919,-.389,-.003,1,0,-.042,.935,.351,.267,.766,-.585,.249,.968,-.047,.232,.87,.434,.351,0,-.936,.383,.785,-.486,.329,.675,.66,-.833,.34,.437,-.9,.359,-.246,-.676,.416,-.608,-.884,.185,.429,-.972,.22,-.084,-.884,.216,-.414,-.854,-.06,.517,-1,-.002,0,-.881,.032,-.473,-.774,-.231,.59,-.966,-.231,.116,-.836,-.2,-.51,0,-.351,.936,-.785,-.383,.486,-.675,-.329,-.66],
    k:[.393,.15,.393,.506,.263,.506,.676,.433,.676,.847,.604,.847,.96,.717,.96,.393,.15,.393,.506,.263,.506,.676,.433,.676,.847,.604,.847,.96,.717,.96],
    i:[0,1,4,0,4,3,1,2,5,1,5,4,3,4,7,3,7,6,4,5,8,4,8,7,6,7,10,6,10,9,7,8,11,7,11,10,9,10,13,9,13,12,10,11,14,10,14,13,15,16,19,15,19,18,16,17,20,16,20,19,18,19,22,18,22,21,19,20,23,19,23,22,21,22,25,21,25,24,22,23,26,22,26,25,24,25,28,24,28,27,25,26,29,25,29,28]},
  snow_ridge_1:{look:"a low ridge of snow, nine tenths as wide as it is long and a quarter as high, bright on its crest",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 54 of 64",v:[-.5,-.099,-.06,-.5,-.0467,-.0312,-.5,0,0,-.5,-.0467,.0312,-.5,-.099,.06,-.34,-.0564,-.34,-.34,.0205,-.1768,-.34,.088,0,-.34,.0205,.1768,-.34,-.0564,.34,-.06,-.0456,-.44,-.06,.0633,-.2288,-.06,.1593,0,-.06,.0633,.2288,-.06,-.0456,.44,.24,-.0948,-.36,.24,.0127,-.1872,.24,.1102,0,.24,.0127,.1872,.24,-.0948,.36,.42,-.0714,-.2,.42,-.0132,-.104,.42,.0368,0,.42,-.0132,.104,.42,-.0714,.2,.5,-.099,-.04,.5,-.0467,-.0208,.5,0,0,.5,-.0467,.0208,.5,-.099,.04],
    n:[-.717,.579,-.39,-.592,.659,-.464,-.564,.794,.224,-.718,.546,.431,-.857,.249,.452,-.339,.844,-.415,-.379,.843,-.382,-.334,.939,.081,-.327,.854,.405,-.478,.769,.425,.096,.873,-.478,.003,.903,-.429,-.021,.999,.028,.015,.903,.43,-.027,.893,.45,.304,.81,-.502,.265,.845,-.465,.247,.966,-.072,.237,.858,.456,.26,.837,.482,.591,.652,-.475,.405,.783,-.473,.408,.902,-.139,.463,.769,.44,.442,.764,.47,.894,.154,-.42,.791,.4,-.462,.597,.759,-.26,.629,.54,.559,.799,.434,.416],
    k:[.879,.918,.96,.918,.879,.501,.721,.96,.721,.501,.366,.651,.96,.651,.366,.474,.707,.96,.707,.474,.69,.82,.96,.82,.69,.906,.932,.96,.932,.906],
    i:[0,1,6,0,6,5,1,2,7,1,7,6,2,3,8,2,8,7,3,4,9,3,9,8,5,6,11,5,11,10,6,7,12,6,12,11,7,8,13,7,13,12,8,9,14,8,14,13,10,11,16,10,16,15,11,12,17,11,17,16,12,13,18,12,18,17,13,14,19,13,19,18,15,16,21,15,21,20,16,17,22,16,22,21,17,18,23,17,23,22,18,19,24,18,24,23,20,21,26,20,26,25,21,22,27,21,27,26,22,23,28,22,28,27,23,24,29,23,29,28]},
  toothed_leaf_1:{look:"a pointed leaf with a toothed edge, broad at its foot, four fifths as wide as it is long",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 3 of 64",v:[-.5,.0338,-.02,-.5,.0159,-.0104,-.5,0,0,-.5,.0159,.0104,-.5,.0338,.02,-.4,.065,-.022,-.4,.0405,-.0114,-.4,.0185,0,-.4,.0405,.0114,-.4,.065,.022,-.32,.088,-.3,-.32,.0585,-.156,-.32,.0321,0,-.32,.0585,.156,-.32,.088,.3,-.22,.1118,-.39,-.22,.0771,-.2028,-.22,.0462,0,-.22,.0771,.2028,-.22,.1118,.39,-.16,.1225,-.3,-.16,.0855,-.156,-.16,.0526,0,-.16,.0855,.156,-.16,.1225,.3,-.08,.1318,-.4,-.08,.0929,-.208,-.08,.0581,0,-.08,.0929,.208,-.08,.1318,.4,-.01,.135,-.29,-.01,.0953,-.1508,-.01,.06,0,-.01,.0953,.1508,-.01,.135,.29,.07,.1326,-.36,.07,.0934,-.1872,.07,.0586,0,.07,.0934,.1872,.07,.1326,.36,.13,.1267,-.24,.13,.0888,-.1248,.13,.0551,0,.13,.0888,.1248,.13,.1267,.24,.21,.1138,-.28,.21,.0787,-.1456,.21,.0474,0,.21,.0787,.1456,.21,.1138,.28,.27,.1007,-.17,.27,.0684,-.0884,.27,.0397,0,.27,.0684,.0884,.27,.1007,.17,.35,.0797,-.18,.35,.052,-.0936,.35,.0272,0,.35,.052,.0936,.35,.0797,.18,.42,.0589,-.09,.42,.0357,-.0468,.42,.0149,0,.42,.0357,.0468,.42,.0589,.09,.5,.0338,0,.5,.0159,0,.5,0,0,.5,.0159,0,.5,.0338,0],
    n:[-.105,.427,.898,-.104,.489,.866,-.163,.816,-.555,-.111,.461,-.88,-.13,.47,-.873,.469,.788,.399,.16,.807,.569,.001,1,-.029,.455,.714,-.532,.665,.313,-.678,.05,.98,.193,.045,.979,.197,-.103,.995,-.017,-.024,.979,-.203,.261,.931,-.253,-.232,.954,.192,-.139,.975,.174,-.141,.99,.007,-.196,.966,-.171,-.169,.968,-.185,-.052,.973,.227,-.147,.968,.203,-.09,.996,-.013,-.05,.977,-.207,-.175,.959,-.222,-.135,.967,.216,-.027,.98,.197,-.057,.998,.002,-.118,.974,-.195,-.046,.976,-.213,.002,.968,.253,-.086,.97,.226,-.013,1,-.005,.014,.974,-.228,-.123,.962,-.243,-.073,.968,.241,.056,.974,.22,.026,1,.011,-.045,.975,-.217,.032,.971,-.238,.044,.957,.288,-.035,.966,.258,.062,.998,-.007,.075,.963,-.259,-.09,.957,-.276,.001,.961,.277,.125,.96,.251,.101,.995,.017,.032,.968,-.249,.102,.957,-.271,.057,.937,.344,.01,.952,.305,.12,.993,-.003,.11,.947,-.303,-.052,.946,-.321,.059,.939,.34,.162,.939,.304,.155,.988,.022,.093,.949,-.302,.139,.936,-.324,-.35,.746,.566,-.072,.891,.448,.105,.994,.022,-.059,.898,-.437,-.151,.907,-.393,-.747,0,.664,-.412,.55,.726,-.011,.914,.405,-.152,.644,-.75,-.36,.676,-.643],
    k:[.456,.352,.24,.352,.456,.506,.403,.29,.403,.506,.547,.443,.331,.443,.547,.597,.493,.381,.493,.597,.627,.524,.411,.524,.627,.668,.564,.452,.564,.668,.703,.599,.487,.599,.703,.743,.64,.527,.64,.743,.773,.67,.557,.67,.773,.814,.71,.598,.71,.814,.844,.74,.628,.74,.844,.884,.781,.668,.781,.884,.92,.816,.704,.816,.92,.96,.856,.744,.856,.96],
    i:[0,1,6,0,6,5,1,2,7,1,7,6,2,3,8,2,8,7,3,4,9,3,9,8,5,6,11,5,11,10,6,7,12,6,12,11,7,8,13,7,13,12,8,9,14,8,14,13,10,11,16,10,16,15,11,12,17,11,17,16,12,13,18,12,18,17,13,14,19,13,19,18,15,16,21,15,21,20,16,17,22,16,22,21,17,18,23,17,23,22,18,19,24,18,24,23,20,21,26,20,26,25,21,22,27,21,27,26,22,23,28,22,28,27,23,24,29,23,29,28,25,26,31,25,31,30,26,27,32,26,32,31,27,28,33,27,33,32,28,29,34,28,34,33,30,31,36,30,36,35,31,32,37,31,37,36,32,33,38,32,38,37,33,34,39,33,39,38,35,36,41,35,41,40,36,37,42,36,42,41,37,38,43,37,43,42,38,39,44,38,44,43,40,41,46,40,46,45,41,42,47,41,47,46,42,43,48,42,48,47,43,44,49,43,49,48,45,46,51,45,51,50,46,47,52,46,52,51,47,48,53,47,53,52,48,49,54,48,54,53,50,51,56,50,56,55,51,52,57,51,57,56,52,53,58,52,58,57,53,54,59,53,59,58,55,56,61,55,61,60,56,57,62,56,62,61,57,58,63,57,63,62,58,59,64,58,64,63,60,61,66,60,66,65,61,62,67,61,67,66,62,63,68,62,68,67,63,64,69,63,69,68]},
  oval_leaf_1:{look:"a pointed oval leaf, a little over half as wide as it is long",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 38 of 64",v:[-.5,.0315,-.02,-.5,.0148,-.0104,-.5,0,0,-.5,.0148,.0104,-.5,.0315,.02,-.4,.065,-.024,-.4,.0421,-.0125,-.4,.0216,0,-.4,.0421,.0125,-.4,.065,.024,-.26,.1058,-.21,-.26,.0752,-.1092,-.26,.0479,0,-.26,.0752,.1092,-.26,.1058,.21,-.08,.1366,-.28,-.08,.1002,-.1456,-.08,.0678,0,-.08,.1002,.1456,-.08,.1366,.28,.06,.1381,-.22,.06,.1014,-.1144,.06,.0688,0,.06,.1014,.1144,.06,.1381,.22,.22,.1151,-.24,.22,.0828,-.1248,.22,.0539,0,.22,.0828,.1248,.22,.1151,.24,.36,.0777,-.12,.36,.0524,-.0624,.36,.0298,0,.36,.0524,.0624,.36,.0777,.12,.5,.0315,0,.5,.0148,0,.5,0,0,.5,.0148,0,.5,.0315,0],
    n:[-.115,.468,.876,-.121,.526,.842,-.188,.837,-.514,-.122,.497,-.859,-.132,.495,-.859,.158,.854,.495,-.011,.811,.586,-.107,.989,-.103,.157,.781,-.604,.376,.427,-.822,-.024,.96,.278,-.036,.96,.278,-.112,.993,-.03,-.066,.956,-.286,.068,.931,-.357,-.087,.957,.278,-.063,.966,.251,-.069,.998,.003,-.089,.964,-.249,-.085,.959,-.269,.062,.95,.306,.017,.96,.279,.042,.999,-.001,.051,.959,-.279,-.009,.953,-.303,.087,.951,.296,.13,.955,.268,.123,.992,.02,.092,.96,-.265,.112,.951,-.288,-.122,.857,.5,.049,.927,.373,.147,.988,.037,.058,.931,-.36,.006,.941,-.339,-.651,0,.759,-.203,.697,.688,.1,.936,.339,-.009,.756,-.655,-.141,.8,-.583],
    k:[.456,.352,.24,.352,.456,.506,.403,.29,.403,.506,.577,.473,.361,.473,.577,.668,.564,.452,.564,.668,.738,.635,.522,.635,.738,.819,.715,.603,.715,.819,.889,.786,.673,.786,.889,.96,.856,.744,.856,.96],
    i:[0,1,6,0,6,5,1,2,7,1,7,6,2,3,8,2,8,7,3,4,9,3,9,8,5,6,11,5,11,10,6,7,12,6,12,11,7,8,13,7,13,12,8,9,14,8,14,13,10,11,16,10,16,15,11,12,17,11,17,16,12,13,18,12,18,17,13,14,19,13,19,18,15,16,21,15,21,20,16,17,22,16,22,21,17,18,23,17,23,22,18,19,24,18,24,23,20,21,26,20,26,25,21,22,27,21,27,26,22,23,28,22,28,27,23,24,29,23,29,28,25,26,31,25,31,30,26,27,32,26,32,31,27,28,33,27,33,32,28,29,34,28,34,33,30,31,36,30,36,35,31,32,37,31,37,36,32,33,38,32,38,37,33,34,39,33,39,38]},
  seed_pod_1:{look:"a woody oval seed pod of two halves, four fifths as wide as it is long",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 57 of 64",v:[-.4977,-.0584,-.0499,-.4989,-.0275,-.026,-.5,0,0,-.4989,-.0275,.026,-.4977,-.0584,.0499,-.2792,-.0251,-.2995,-.2814,.0298,-.1558,-.2833,.0787,0,-.2814,.0298,.1558,-.2792,-.0251,.2995,.0196,.0007,-.4194,.0168,.0692,-.2181,.0144,.1303,0,.0168,.0692,.2181,.0196,.0007,.4194,.3196,-.005,-.2995,.3176,.046,-.1558,.3157,.0915,0,.3176,.046,.1558,.3196,-.005,.2995,.5,-.0184,-.0399,.4988,.0124,-.0208,.4977,.0399,0,.4988,.0124,.0208,.5,-.0184,.0399,-.4977,.0584,-.0499,-.4989,.0275,-.026,-.5,0,0,-.4989,.0275,.026,-.4977,.0584,.0499,-.2792,.0251,-.2995,-.2814,-.0298,-.1558,-.2833,-.0787,0,-.2814,-.0298,.1558,-.2792,.0251,.2995,.0196,-.0007,-.4194,.0168,-.0692,-.2181,.0144,-.1303,0,.0168,-.0692,.2181,.0196,-.0007,.4194,.3196,.005,-.2995,.3176,-.046,-.1558,.3157,-.0915,0,.3176,-.046,.1558,.3196,.005,.2995,.5,.0184,-.0399,.4988,-.0124,-.0208,.4977,-.0399,0,.4988,-.0124,.0208,.5,.0184,.0399],
    n:[-.507,.763,-.401,-.412,.804,-.428,-.387,.897,.215,-.513,.736,.442,-.712,.413,.568,-.277,.902,-.332,-.278,.906,-.32,-.244,.969,.051,-.266,.905,.333,-.368,.848,.381,.014,.946,-.325,-.031,.953,-.301,-.024,1,-.003,-.022,.953,.301,-.076,.941,.331,.321,.877,-.358,.205,.926,-.317,.185,.981,-.059,.228,.925,.303,.22,.922,.318,.776,.355,-.521,.527,.735,-.425,.344,.916,-.208,.392,.816,.425,.512,.771,.378,.507,.763,.401,.412,.804,.428,.387,.897,-.215,.513,.736,-.442,.712,.413,-.568,.277,.902,.332,.278,.906,.32,.244,.969,-.051,.266,.905,-.333,.368,.848,-.381,-.014,.946,.325,.031,.953,.301,.024,1,.003,.022,.953,-.301,.076,.941,-.331,-.321,.877,.358,-.205,.926,.317,-.185,.981,.059,-.228,.925,-.303,-.22,.922,-.318,-.776,.355,.521,-.527,.735,.425,-.344,.916,.208,-.392,.816,-.425,-.512,.771,-.378],
    k:[.428,.319,.2,.319,.428,.545,.436,.317,.436,.545,.705,.595,.477,.595,.705,.864,.755,.636,.755,.864,.96,.851,.732,.851,.96,.36,.259,.15,.259,.36,.468,.367,.258,.367,.468,.615,.514,.405,.514,.615,.762,.661,.552,.661,.762,.85,.749,.64,.749,.85],
    i:[0,1,6,0,6,5,1,2,7,1,7,6,2,3,8,2,8,7,3,4,9,3,9,8,5,6,11,5,11,10,6,7,12,6,12,11,7,8,13,7,13,12,8,9,14,8,14,13,10,11,16,10,16,15,11,12,17,11,17,16,12,13,18,12,18,17,13,14,19,13,19,18,15,16,21,15,21,20,16,17,22,16,22,21,17,18,23,17,23,22,18,19,24,18,24,23,25,26,31,25,31,30,26,27,32,26,32,31,27,28,33,27,33,32,28,29,34,28,34,33,30,31,36,30,36,35,31,32,37,31,37,36,32,33,38,32,38,37,33,34,39,33,39,38,35,36,41,35,41,40,36,37,42,36,42,41,37,38,43,37,43,42,38,39,44,38,44,43,40,41,46,40,46,45,41,42,47,41,47,46,42,43,48,42,48,47,43,44,49,43,49,48]},
  hand_leaf_1:{look:"a leaf of pointed lobes spread like an open hand, nine tenths as wide as it is long",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 5 of 64",v:[-.5,-.0031,-.0231,-.5,-.0096,0,-.5,-.0031,.0231,-.2306,-.0031,-.0308,-.2306,-.0096,0,-.2306,-.0031,.0308,-.2316,.0238,-.0333,-.2306,0,0,-.2316,.0238,.0333,-.0873,.075,-.0647,-.0856,.0341,0,-.0873,.075,.0647,.116,.1148,-.1155,.1182,.062,0,.116,.1148,.1155,.2185,.1137,-.0813,.2206,.0628,0,.2185,.1137,.0813,.3216,.0988,-.097,.3233,.0551,0,.3216,.0988,.097,.425,.0739,-.0416,.4263,.0412,0,.425,.0739,.0416,.499,.053,0,.5,.0292,0,.499,.053,0,-.2539,.0238,-.0197,-.2306,0,0,-.2093,.0238,.0218,-.1916,.0766,-.1287,-.1466,.0357,-.09,-.1049,.0766,-.0478,-.1077,.1187,-.2869,-.0282,.0659,-.217,.0471,.1187,-.1425,-.025,.1187,-.3296,.0316,.0679,-.281,.084,.1187,-.228,.0249,.105,-.4042,.0917,.0614,-.3454,.1549,.105,-.2829,.1229,.0813,-.4347,.1521,.0486,-.4101,.1786,.0813,-.3827,.1943,.0613,-.4554,.1953,.0375,-.4564,.1943,.0613,-.4554,-.2093,.0238,-.0218,-.2306,0,0,-.2539,.0238,.0197,-.1049,.0766,.0478,-.1466,.0357,.09,-.1916,.0766,.1287,.0471,.1187,.1425,-.0282,.0659,.217,-.1077,.1187,.2869,.084,.1187,.228,.0316,.0679,.281,-.025,.1187,.3296,.1549,.105,.2829,.0917,.0614,.3454,.0249,.105,.4042,.1786,.0813,.3827,.1521,.0486,.4101,.1229,.0813,.4347,.1943,.0613,.4554,.1953,.0375,.4564,.1943,.0613,.4554,-.2561,.0237,.0032,-.2306,0,0,-.2049,.0237,.0006,-.2844,.0759,-.0782,-.2347,.0351,-.084,-.1848,.0759,-.0831,-.3293,.1172,-.1945,-.2406,.0645,-.2031,-.1515,.1172,-.2032,-.306,.1167,-.2565,-.2436,.066,-.2637,-.1808,.1167,-.2627,-.3211,.1027,-.3178,-.2466,.0591,-.325,-.1718,.1027,-.3251,-.2815,.0787,-.3826,-.2497,.046,-.3867,-.2175,.0787,-.3857,-.2517,.0583,-.4291,-.2518,.0346,-.431,-.2517,.0583,-.4291,-.2049,.0237,-.0006,-.2306,0,0,-.2561,.0237,-.0032,-.1848,.0759,.0831,-.2347,.0351,.084,-.2844,.0759,.0782,-.1515,.1172,.2032,-.2406,.0645,.2031,-.3293,.1172,.1945,-.1808,.1167,.2627,-.2436,.066,.2637,-.306,.1167,.2565,-.1718,.1027,.3251,-.2466,.0591,.325,-.3211,.1027,.3178,-.2175,.0787,.3857,-.2497,.046,.3867,-.2815,.0787,.3826,-.2517,.0583,.4291,-.2518,.0346,.431,-.2517,.0583,.4291],
    n:[.003,.972,.234,.002,.997,-.084,.008,.963,-.271,.006,.979,.206,.002,.997,.076,.003,.972,-.234,-.182,.818,.545,-.21,.933,-.293,-.158,.801,-.578,-.109,.873,.476,-.146,.984,-.098,-.111,.833,-.542,-.075,.895,.44,-.095,.995,.034,-.099,.887,-.45,.036,.872,.488,.029,1,.017,.008,.874,-.486,.099,.887,.451,.102,.994,.035,.086,.891,-.446,-.121,.69,.714,.047,.993,.111,.004,.86,-.51,-.494,-.02,.869,-.127,.777,.617,-.096,.587,-.804,.274,.788,.552,-.405,.914,-.029,-.575,.77,-.277,.279,.851,.446,-.203,.977,.061,-.514,.807,-.292,.278,.877,.393,-.057,.992,.116,-.437,.868,-.237,.401,.854,.333,.027,1,-.002,-.38,.855,-.352,.421,.871,.254,.1,.994,-.052,-.289,.875,-.389,.445,.654,.612,.116,.992,.052,-.402,.839,-.366,.27,-.031,.962,.37,.746,.554,-.682,.551,-.482,-.569,.788,.235,.057,.914,-.402,.316,.77,-.554,-.464,.851,.248,-.047,.977,-.207,.327,.807,-.492,-.411,.877,.25,-.112,.992,-.065,.267,.868,-.42,-.36,.854,.377,0,1,.027,.377,.855,-.355,-.282,.871,.402,.045,.994,.104,.407,.875,-.261,-.641,.654,.401,-.06,.992,.112,.393,.839,-.376,-.979,-.031,.203,-.579,.746,.331,.528,.551,-.647,.647,.719,.253,-.343,.866,.364,-.655,.702,.28,.581,.8,.151,-.113,.959,.261,-.629,.748,.211,.541,.835,.102,.053,.984,.169,-.537,.822,.192,.582,.81,-.075,.02,.999,-.036,-.583,.812,.026,.532,.829,-.17,.037,.987,-.159,-.542,.835,-.098,.801,.582,.143,.138,.988,-.072,-.609,.793,.034,.832,-.048,.553,.717,.678,.163,-.858,.48,.182,-.62,.719,-.315,.377,.866,-.329,.68,.702,-.214,-.563,.8,-.208,.138,.959,-.248,.647,.748,-.148,-.528,.835,-.155,-.036,.984,-.173,.553,.822,-.139,-.586,.81,.018,-.024,.999,.034,.583,.812,.031,-.546,.829,.117,-.052,.987,.155,.529,.835,.151,-.783,.582,-.221,-.145,.988,.058,.609,.793,.026,-.774,-.048,-.632,-.698,.678,-.232,.872,.48,-.097],
    k:[.166,.1,.166,.32,.254,.32,.49,.28,.49,.588,.378,.588,.725,.515,.725,.794,.584,.794,.862,.652,.862,.931,.721,.931,.98,.77,.98,.49,.28,.49,.588,.378,.588,.725,.515,.725,.794,.584,.794,.862,.652,.862,.931,.721,.931,.98,.77,.98,.49,.28,.49,.588,.378,.588,.725,.515,.725,.794,.584,.794,.862,.652,.862,.931,.721,.931,.98,.77,.98,.49,.28,.49,.588,.378,.588,.725,.515,.725,.794,.584,.794,.862,.652,.862,.931,.721,.931,.98,.77,.98,.49,.28,.49,.588,.378,.588,.725,.515,.725,.794,.584,.794,.862,.652,.862,.931,.721,.931,.98,.77,.98],
    i:[0,1,4,0,4,3,1,2,5,1,5,4,6,7,10,6,10,9,7,8,11,7,11,10,9,10,13,9,13,12,10,11,14,10,14,13,12,13,16,12,16,15,13,14,17,13,17,16,15,16,19,15,19,18,16,17,20,16,20,19,18,19,22,18,22,21,19,20,23,19,23,22,21,22,25,21,25,24,22,23,26,22,26,25,27,28,31,27,31,30,28,29,32,28,32,31,30,31,34,30,34,33,31,32,35,31,35,34,33,34,37,33,37,36,34,35,38,34,38,37,36,37,40,36,40,39,37,38,41,37,41,40,39,40,43,39,43,42,40,41,44,40,44,43,42,43,46,42,46,45,43,44,47,43,47,46,48,49,52,48,52,51,49,50,53,49,53,52,51,52,55,51,55,54,52,53,56,52,56,55,54,55,58,54,58,57,55,56,59,55,59,58,57,58,61,57,61,60,58,59,62,58,62,61,60,61,64,60,64,63,61,62,65,61,65,64,63,64,67,63,67,66,64,65,68,64,68,67,69,70,73,69,73,72,70,71,74,70,74,73,72,73,76,72,76,75,73,74,77,73,77,76,75,76,79,75,79,78,76,77,80,76,80,79,78,79,82,78,82,81,79,80,83,79,83,82,81,82,85,81,85,84,82,83,86,82,86,85,84,85,88,84,88,87,85,86,89,85,89,88,90,91,94,90,94,93,91,92,95,91,95,94,93,94,97,93,97,96,94,95,98,94,98,97,96,97,100,96,100,99,97,98,101,97,101,100,99,100,103,99,103,102,100,101,104,100,104,103,102,103,106,102,106,105,103,104,107,103,107,106,105,106,109,105,109,108,106,107,110,106,110,109]},
  narrow_leaf_1:{look:"a long narrow leaf, under a third as wide as it is long",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 4 of 64",v:[-.5,.0203,-.014,-.5,.0095,-.0073,-.5,0,0,-.5,.0095,.0073,-.5,.0203,.014,-.38,.0625,-.085,-.38,.047,-.0442,-.38,.0331,0,-.38,.047,.0442,-.38,.0625,.085,-.22,.1087,-.145,-.22,.0879,-.0754,-.22,.0693,0,-.22,.0879,.0754,-.22,.1087,.145,-.02,.1348,-.152,-.02,.111,-.079,-.02,.0898,0,-.02,.111,.079,-.02,.1348,.152,.18,.1171,-.118,.18,.0954,-.0614,.18,.076,0,.18,.0954,.0614,.18,.1171,.118,.34,.0755,-.065,.34,.0585,-.0338,.34,.0434,0,.34,.0585,.0338,.34,.0755,.065,.44,.0418,-.028,.44,.0286,-.0146,.44,.0169,0,.44,.0286,.0146,.44,.0418,.028,.5,.0203,0,.5,.0095,0,.5,0,0,.5,.0095,0,.5,.0203,0],
    n:[-.073,.873,.482,-.151,.853,.5,-.219,.95,-.224,-.051,.836,-.546,.299,.507,-.808,-.156,.935,.318,-.176,.932,.317,-.221,.974,-.047,-.178,.927,-.329,-.106,.903,-.416,-.125,.948,.292,-.134,.954,.267,-.15,.988,-.026,-.145,.951,-.272,-.144,.944,-.298,-.018,.946,.324,-.029,.958,.286,-.023,1,-.002,-.034,.958,-.286,-.062,.952,-.301,.078,.921,.383,.089,.94,.331,.112,.993,.028,.087,.942,-.324,.059,.939,-.338,.087,.852,.517,.144,.894,.424,.201,.977,.065,.154,.899,-.41,.121,.902,-.415,-.077,.615,.785,.097,.768,.632,.222,.968,.114,.112,.783,-.612,.076,.808,-.584,-.423,0,.906,-.171,.368,.914,.095,.775,.625,-.023,.414,-.91,-.142,.486,-.863],
    k:[.456,.352,.24,.352,.456,.516,.413,.3,.413,.516,.597,.493,.381,.493,.597,.698,.594,.482,.594,.698,.799,.695,.583,.695,.799,.879,.776,.663,.776,.879,.93,.826,.714,.826,.93,.96,.856,.744,.856,.96],
    i:[0,1,6,0,6,5,1,2,7,1,7,6,2,3,8,2,8,7,3,4,9,3,9,8,5,6,11,5,11,10,6,7,12,6,12,11,7,8,13,7,13,12,8,9,14,8,14,13,10,11,16,10,16,15,11,12,17,11,17,16,12,13,18,12,18,17,13,14,19,13,19,18,15,16,21,15,21,20,16,17,22,16,22,21,17,18,23,17,23,22,18,19,24,18,24,23,20,21,26,20,26,25,21,22,27,21,27,26,22,23,28,22,28,27,23,24,29,23,29,28,25,26,31,25,31,30,26,27,32,26,32,31,27,28,33,27,33,32,28,29,34,28,34,33,30,31,36,30,36,35,31,32,37,31,37,36,32,33,38,32,38,37,33,34,39,33,39,38]},
  needle_spray_1:{look:"a spray of short needles along a twig, nine tenths as wide as it is long",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 2 of 64",v:[-.5,.0133,-.0545,-.5,0,-.0001,-.5,.0133,.0543,-.417,.0455,-.0416,-.417,.0176,-.0001,-.417,.0455,.0414,-.3695,.049,-.0001,-.3695,.0195,-.0001,-.3695,.049,-.0001,-.3442,.017,-.0239,-.3418,0,-.0001,-.3442,.017,.0237,-.0607,.1371,-.0443,-.0556,.1015,-.0001,-.0607,.1371,.0441,.2871,.1676,-.0307,.2915,.1363,-.0001,.2871,.1676,.0305,.4976,.1357,-.0001,.5,.1186,-.0001,.4976,.1357,-.0001,-.3373,-.0387,-.025,-.3252,-.054,-.0049,-.3248,-.0387,.0186,-.1165,.1367,-.1088,-.0926,.1049,-.0718,-.0932,.1367,-.0278,.19,.2437,-.1834,.2088,.2157,-.1584,.2061,.2437,-.1273,.3924,.2619,-.2112,.3983,.2467,-.2129,.3924,.2619,-.2112,-.3464,.0722,-.025,-.3511,.0559,-.0028,-.3589,.0722,.0186,-.0769,.1758,.0322,-.0853,.1417,.0737,-.1002,.1758,.1132,.239,.1916,.1365,.2338,.1616,.1654,.2228,.1916,.1926,.4225,.1531,.2197,.4241,.1368,.2201,.4225,.1531,.2197,-.3393,-.0806,-.0269,-.3233,-.0948,-.0123,-.3162,-.0806,.0083,-.164,.0777,-.1634,-.1332,.0479,-.1368,-.1211,.0777,-.098,.0886,.171,-.3144,.1116,.1448,-.2972,.1182,.171,-.2692,.2604,.1841,-.3947,.2649,.1698,-.3976,.2604,.1841,-.3947,-.3258,.1124,-.0148,-.3394,.0973,.0015,-.3489,.1124,.0204,-.0895,.1397,.1185,-.1151,.1083,.1484,-.1323,.1397,.1839,.1561,.0746,.2938,.1376,.047,.314,.1265,.0746,.3391,.283,-.0073,.4093,.281,-.0223,.408,.283,-.0073,.4093,-.3281,-.0435,-.0281,-.3123,-.0552,-.0133,-.3118,-.0435,.0083,-.1852,.1553,-.1106,-.1541,.1308,-.084,-.155,.1553,-.043,.0445,.3124,-.2007,.069,.2908,-.1836,.0654,.3124,-.1539,.209,.3701,-.2461,.2166,.3584,-.2495,.209,.3701,-.2461,-.3571,.074,-.0288,-.3619,.0601,-.0091,-.3734,.074,.0076,-.1459,.2023,.0468,-.154,.1732,.0838,-.1761,.2023,.1144,.1105,.2624,.1738,.1063,.2368,.2,.0896,.2624,.2206,.2628,.257,.2699,.2662,.2431,.2714,.2628,.257,.2699,-.3486,-.0876,-.0195,-.3327,-.0998,-.0108,-.3217,-.0876,.0037,-.2334,.0343,-.1765,-.2033,.0087,-.161,-.1836,.0343,-.1335,-.0614,.0979,-.3607,-.0396,.0754,-.3511,-.0269,.0979,-.331,.0592,.0994,-.466,.0617,.0872,-.4688,.0592,.0994,-.466,-.3138,.1112,.0052,-.3301,.0992,.0136,-.3407,.1112,.0284,-.1533,.0931,.1685,-.184,.0678,.1832,-.2032,.0931,.2114,-.0044,-.0063,.3569,-.0268,-.0285,.3659,-.0389,-.0063,.3867,.0619,-.0997,.4688,.0591,-.1118,.4656,.0619,-.0997,.4688],
    n:[-.292,.878,.378,-.274,.946,-.175,-.382,.898,-.22,-.375,.679,.631,-.296,.955,-.018,-.338,.849,-.406,-.658,0,.753,-.481,.728,.489,-.361,.547,-.755,-.269,.747,.608,-.315,.879,-.358,-.283,.766,-.577,-.143,.74,.657,-.211,.974,-.078,-.193,.76,-.62,-.05,.626,.778,-.068,.981,.18,-.065,.73,-.68,-.147,-.021,.989,.002,.699,.715,.002,.535,-.845,-.254,.662,.705,-.594,.779,-.202,-.599,.677,-.428,-.121,.685,.719,-.442,.896,.045,-.525,.693,-.494,.026,.597,.802,-.238,.937,.256,-.416,.694,-.588,.141,-.055,.989,.04,.68,.733,-.354,.52,-.777,-.397,.757,.518,-.17,.891,-.421,-.083,.777,-.624,-.291,.745,.6,-.144,.982,-.123,.015,.767,-.641,-.239,.628,.741,-.077,.983,.165,.153,.732,-.663,-.415,-.015,.91,-.169,.699,.695,.256,.534,-.806,-.023,.67,.742,-.614,.789,-.026,-.687,.686,-.24,.108,.691,.715,-.393,.905,.164,-.636,.7,-.325,.272,.6,.752,-.136,.943,.304,-.559,.699,-.447,.426,-.052,.903,.266,.683,.681,-.559,.522,-.643,-.363,.793,.489,.162,.933,-.322,.28,.816,-.507,-.292,.749,.595,.115,.993,-.018,.373,.783,-.497,-.311,.613,.726,.09,.958,.274,.501,.717,-.484,-.664,.024,.747,-.217,.667,.712,.597,.511,-.619,-.285,.539,.793,-.772,.634,-.048,-.787,.549,-.28,-.16,.59,.791,-.614,.767,.188,-.73,.585,-.353,.013,.532,.846,-.395,.839,.373,-.638,.618,-.46,.293,-.086,.952,-.002,.621,.784,-.569,.475,-.671,-.573,.71,.41,-.236,.835,-.497,-.105,.727,-.679,-.479,.717,.506,-.266,.942,-.205,-.005,.732,-.682,-.431,.616,.66,-.242,.966,.089,.138,.717,-.683,-.534,-.038,.845,-.366,.694,.62,.287,.531,-.797,.21,.695,.688,-.566,.818,.108,-.699,.711,-.072,.329,.708,.625,-.297,.928,.225,-.673,.72,-.168,.493,.61,.62,-.009,.958,.286,-.633,.711,-.307,.657,-.044,.753,.47,.691,.549,-.695,.528,-.488,-.391,.787,.477,.354,.925,-.138,.504,.81,-.299,-.358,.723,.591,.231,.962,.148,.587,.763,-.269,-.43,.578,.693,.12,.902,.415,.698,.678,-.232,-.841,.05,.539,-.33,.619,.713,.802,.474,-.363],
    k:[.161,.08,.161,.227,.146,.227,.265,.184,.265,.448,.22,.448,.634,.406,.634,.852,.624,.852,.98,.752,.98,.448,.22,.448,.634,.406,.634,.852,.624,.852,.98,.752,.98,.448,.22,.448,.634,.406,.634,.852,.624,.852,.98,.752,.98,.448,.22,.448,.634,.406,.634,.852,.624,.852,.98,.752,.98,.448,.22,.448,.634,.406,.634,.852,.624,.852,.98,.752,.98,.448,.22,.448,.634,.406,.634,.852,.624,.852,.98,.752,.98,.448,.22,.448,.634,.406,.634,.852,.624,.852,.98,.752,.98,.448,.22,.448,.634,.406,.634,.852,.624,.852,.98,.752,.98,.448,.22,.448,.634,.406,.634,.852,.624,.852,.98,.752,.98],
    i:[0,1,4,0,4,3,1,2,5,1,5,4,3,4,7,3,7,6,4,5,8,4,8,7,9,10,13,9,13,12,10,11,14,10,14,13,12,13,16,12,16,15,13,14,17,13,17,16,15,16,19,15,19,18,16,17,20,16,20,19,21,22,25,21,25,24,22,23,26,22,26,25,24,25,28,24,28,27,25,26,29,25,29,28,27,28,31,27,31,30,28,29,32,28,32,31,33,34,37,33,37,36,34,35,38,34,38,37,36,37,40,36,40,39,37,38,41,37,41,40,39,40,43,39,43,42,40,41,44,40,44,43,45,46,49,45,49,48,46,47,50,46,50,49,48,49,52,48,52,51,49,50,53,49,53,52,51,52,55,51,55,54,52,53,56,52,56,55,57,58,61,57,61,60,58,59,62,58,62,61,60,61,64,60,64,63,61,62,65,61,65,64,63,64,67,63,67,66,64,65,68,64,68,67,69,70,73,69,73,72,70,71,74,70,74,73,72,73,76,72,76,75,73,74,77,73,77,76,75,76,79,75,79,78,76,77,80,76,80,79,81,82,85,81,85,84,82,83,86,82,86,85,84,85,88,84,88,87,85,86,89,85,89,88,87,88,91,87,91,90,88,89,92,88,92,91,93,94,97,93,97,96,94,95,98,94,98,97,96,97,100,96,100,99,97,98,101,97,101,100,99,100,103,99,103,102,100,101,104,100,104,103,105,106,109,105,109,108,106,107,110,106,110,109,108,109,112,108,112,111,109,110,113,109,113,112,111,112,115,111,115,114,112,113,116,112,116,115]},
  snow_pad_1:{look:"a rounded pad of snow, a little wider than it is long, bright on top",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 55 of 64",v:[-.4742,.0111,-.0568,-.4813,.0812,.0019,-.4742,.0111,.0607,-.1853,.0735,-.1792,-.1993,.213,.0019,-.1853,.0735,.1831,.1848,.1121,-.1596,.1705,.2546,.0019,.1848,.1121,.1635,.4013,.1117,-.0813,.3916,.2083,.0019,.4013,.1117,.0852,.5,.1088,.0019,.493,.179,.0019,.5,.1088,.0019,-.4695,-.0347,-.0447,-.4638,.0271,.0116,-.4257,-.0347,.0533,-.2874,.0686,-.2484,-.2522,.1916,-.0829,-.1525,.0686,.0536,.0177,.1637,-.365,.0449,.2894,-.2156,.138,.1637,-.0957,.2245,.1988,-.3791,.2331,.284,-.2997,.2865,.1988,-.2403,.3369,.2123,-.346,.3206,.2742,-.3388,.3369,.2123,-.346,-.4552,.0685,-.0626,-.4794,.1328,-.0146,-.4989,.0685,.0354,-.166,.1095,-.0558,-.2382,.2375,.0931,-.3009,.1095,.2462,.1366,.1245,.0989,.0716,.2551,.2314,.0163,.1245,.3683,.2876,.1122,.2447,.2533,.2008,.3126,.2256,.1122,.3834,.3386,.1042,.3506,.3362,.1685,.3496,.3386,.1042,.3506,-.4773,-.0526,-.0279,-.4532,.0004,.0141,-.4088,-.0526,.0335,-.4059,.0359,-.251,-.3206,.1414,-.1338,-.1948,.0359,-.0618,-.2079,.1175,-.4489,-.1345,.2252,-.3415,-.0197,.1175,-.2801,-.051,.1475,-.5322,-.0165,.2206,-.4731,.046,.1475,-.4452,.0485,.1591,-.5456,.0383,.2122,-.5342,.0485,.1591,-.5456,-.4315,.1128,-.0549,-.4599,.1673,-.0177,-.5,.1128,.0064,-.206,.1019,.0532,-.2999,.2103,.1608,-.4171,.1019,.2424,-.0254,.0567,.2776,-.1076,.1673,.3753,-.2137,.0567,.4464,.0382,.0128,.4404,-.0022,.0878,.4929,-.0588,.0128,.5274,.0392,-.0092,.539,.045,.0452,.5456,.0392,-.0092,.539],
    n:[-.368,.684,-.63,-.425,.812,.399,-.423,.556,.715,-.168,.76,-.627,-.243,.965,.101,-.223,.743,.63,.075,.735,-.674,.017,.994,-.112,.001,.767,.641,.323,.565,-.759,.302,.921,-.244,.256,.696,.671,.644,.065,-.762,.534,.582,-.613,.404,.441,.801,-.699,.607,-.378,-.352,.723,.595,-.179,.472,.863,-.531,.718,-.45,-.335,.906,.26,-.065,.692,.72,-.328,.736,-.592,-.193,.981,-.037,.137,.755,.641,-.112,.614,-.781,.021,.961,-.277,.39,.73,.561,.258,.179,-.95,.135,.668,-.732,.618,.506,.602,-.041,.705,-.708,-.506,.836,.211,-.647,.581,.494,.144,.769,-.623,-.209,.978,.017,-.42,.755,.503,.383,.729,-.567,.116,.991,-.071,-.218,.766,.605,.635,.545,-.548,.426,.902,-.077,-.002,.679,.734,.902,.026,-.432,.769,.549,-.328,.066,.415,.907,-.792,.607,-.06,-.079,.723,.686,.188,.472,.862,-.669,.718,-.194,-.2,.906,.374,.234,.692,.683,-.541,.736,-.407,-.191,.981,.045,.387,.755,.529,-.421,.614,-.668,-.093,.961,-.262,.585,.73,.353,-.152,.179,-.972,-.175,.668,-.723,.81,.506,.297,.349,.755,-.554,-.432,.894,.116,-.71,.646,.279,.489,.778,-.395,-.066,.995,.077,-.486,.776,.403,.676,.691,-.256,.265,.956,.128,-.345,.741,.576,.871,.463,-.166,.535,.813,.231,-.215,.607,.765,.994,-.103,-.033,.901,.425,.086,-.26,.322,.91],
    k:[.669,.787,.669,.774,1,.774,.84,1,.84,.839,1,.839,.834,.953,.834,.591,.696,.591,.766,.974,.766,.927,1,.927,.986,1,.986,1,1,1,.766,.875,.766,.835,1,.835,.86,1,.86,.84,.99,.84,.826,.935,.826,.561,.651,.561,.711,.889,.711,.849,1,.849,.899,1,.899,.919,1,.919,.841,.933,.841,.822,1,.822,.746,.933,.746,.672,.799,.672,.634,.727,.634],
    i:[0,1,4,0,4,3,1,2,5,1,5,4,3,4,7,3,7,6,4,5,8,4,8,7,6,7,10,6,10,9,7,8,11,7,11,10,9,10,13,9,13,12,10,11,14,10,14,13,15,16,19,15,19,18,16,17,20,16,20,19,18,19,22,18,22,21,19,20,23,19,23,22,21,22,25,21,25,24,22,23,26,22,26,25,24,25,28,24,28,27,25,26,29,25,29,28,30,31,34,30,34,33,31,32,35,31,35,34,33,34,37,33,37,36,34,35,38,34,38,37,36,37,40,36,40,39,37,38,41,37,41,40,39,40,43,39,43,42,40,41,44,40,44,43,45,46,49,45,49,48,46,47,50,46,50,49,48,49,52,48,52,51,49,50,53,49,53,52,51,52,55,51,55,54,52,53,56,52,56,55,54,55,58,54,58,57,55,56,59,55,59,58,60,61,64,60,64,63,61,62,65,61,65,64,63,64,67,63,67,66,64,65,68,64,68,67,66,67,70,66,70,69,67,68,71,67,71,70,69,70,73,69,73,72,70,71,74,70,74,73]},
  blossom_cluster_1:{look:"a round cluster of five small open flowers and four buds, about as wide and as deep as it is long",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 60 of 64, drawn lighter: 371 of its 744 triangles, every corner kept where it was",v:[-.4999,.0292,-.0037,-.5,.0284,.005,-.4999,.0292,.0138,-.1732,-.0287,-.0029,-.1732,-.0287,.013,.1532,-.0884,-.0013,.1532,-.0884,.0114,.0054,-.0544,.3243,.0093,-.0052,.3345,-.1484,-.2161,.4148,-.1384,-.0428,.4467,-.1211,.1283,.4867,-.2286,-.1516,.5077,-.2405,-.1056,.5294,-.2105,-.0515,.5159,-.2323,-.0033,.5508,-.213,.0452,.5488,-.0058,-.0248,.3356,.0402,-.0096,.3218,-.1594,.0789,.4895,-.0005,.1351,.4368,.1627,.1853,.3924,-.0987,.1926,.5406,-.0566,.2234,.5381,-.0064,.2117,.5012,.0391,.255,.5092,.0854,.2534,.4851,.0188,-.0021,.3317,.0433,-.0419,.3128,.1087,.2042,.4175,.1943,.0672,.3464,.2804,-.0744,.2855,.2469,.1971,.4102,.2874,.1684,.3941,.2819,.1112,.3675,.3385,.0856,.3549,.345,.0379,.3348,.0452,-.0178,.3179,.0144,-.0576,.3201,.2852,-.0134,.2983,.1768,-.1527,.3005,.0692,-.292,.3138,.3305,-.1444,.2967,.3162,-.1946,.2963,.256,-.2141,.2995,.252,-.2773,.301,.2071,-.3035,.3056,.037,-.0501,.3133,-.0066,-.0349,.3335,.1263,-.2731,.2966,-.0288,-.2206,.3625,-.1789,-.1667,.4382,.0366,-.3599,.357,-.0101,-.3639,.38,-.0483,-.3147,.3913,-.1008,-.3323,.422,-.1378,-.2991,.4379,.0263,-.0103,.3241,.0116,-.0481,.3206,.0118,-.0082,.3962,-.0049,-.0514,.3922,-.0007,-.024,.4338,-.0059,-.0376,.4326,.0383,-.0289,.315,.0002,-.0291,.3295,.065,-.001,.3777,.0215,-.0012,.3942,.0632,.0123,.4182,.0496,.0123,.4233,.0239,-.048,.3159,.015,-.0103,.3283,.0838,-.0511,.3585,.0737,-.0079,.3727,.1113,-.037,.3881,.1081,-.0236,.3925,.0031,-.0412,.3255,.0356,-.0178,.3187,.0423,-.0892,.3652,.0795,-.0623,.3575,.0771,-.1039,.3851,.0887,-.0955,.3827,.0045,-.0179,.3305,.0335,-.0411,.3139,-.0022,-.0627,.3885,.0309,-.0892,.3695,.0079,-.0959,.4134,.0182,-.1042,.4074,-.0201,.001,.2207,-.021,-.0103,.2183,.0046,-.0129,.2876,.0223,-.0207,.3322,.0207,-.0415,.3278,.0019,-.0832,-.304,.0061,-.0342,-.3152,.1759,-.2454,-.2665,.1908,-.0728,-.3001,.2056,.0974,-.3446,.298,-.1821,-.2837,.3216,-.1364,-.2929,.2906,-.0822,-.3038,.3304,-.0345,-.3161,.315,.0138,-.3284,.018,-.0537,-.3056,-.0255,-.0386,-.3261,.2357,.0483,-.3203,.0824,.1043,-.3875,-.0687,.1542,-.4638,.2251,.1606,-.4008,.1922,.1911,-.4275,.1302,.1798,-.4331,.1018,.2226,-.4702,.0511,.2211,-.4828,-.0028,-.0311,-.3194,-.0339,-.0707,-.3209,-.0115,.173,-.4469,-.1237,.0367,-.4483,-.2294,-.1044,-.4575,-.1197,.1651,-.5332,-.1609,.1364,-.5476,-.1748,.0797,-.523,-.2257,.054,-.5508,-.2442,.0066,-.5392,-.0319,-.0467,-.3264,-.0076,-.0863,-.3068,-.2242,-.0436,-.4713,-.1426,-.1822,-.3984,-.0544,-.3209,-.3344,-.26,-.1749,-.4979,-.2498,-.2249,-.4872,-.2029,-.2442,-.4492,-.1994,-.3073,-.4465,-.1629,-.3333,-.4196,-.029,-.0789,-.3169,.0172,-.0638,-.3033,-.1083,-.3022,-.3598,.0517,-.2498,-.3069,.2145,-.1962,-.2646,-.0018,-.3894,-.3437,.0483,-.3935,-.3298,.0847,-.3442,-.3137,.1443,-.3621,-.3015,.1827,-.3289,-.2893,-.0135,-.0392,-.3185,-.0052,-.0769,-.3055,.0452,-.0383,-.3628,.0547,-.0814,-.348,.0795,-.0548,-.3823,.0824,-.0682,-.3777,-.0286,-.0577,-.3194,.0094,-.0579,-.3049,-.0068,-.0312,-.3845,.0367,-.0314,-.3679,.0216,-.0185,-.4138,.0351,-.0186,-.4086,-.0175,-.0768,-.3102,-.0023,-.0392,-.3142,-.0339,-.081,-.3818,-.0166,-.0381,-.3864,-.0347,-.0677,-.4224,-.0293,-.0543,-.4238,.0045,-.07,-.3036,-.0242,-.0467,-.3206,.0013,-.1189,-.3585,-.0314,-.0922,-.3779,-.0116,-.1343,-.3962,-.0218,-.1259,-.4023,.007,-.0468,-.3088,-.0259,-.0699,-.3152,.0502,-.0926,-.3468,.0126,-.119,-.3542,.059,-.1263,-.3715,.0473,-.1345,-.3738,-.0475,-.0257,-.2107,-.0485,-.037,-.2081,-.0215,-.0411,-.2768,-.0053,-.0497,-.3218,-.0071,-.0704,-.317,.2392,-.097,.0471,.2628,-.0504,.0492,.2111,-.2668,.2276,.2888,-.1015,.2367,.3763,.0588,.2426,.2758,-.2172,.3457,.3019,-.1752,.3676,.3169,-.1204,.3349,.3509,-.0784,.3721,.3702,-.0311,.3543,.2521,-.0689,.0634,.2638,-.0545,.0146,.3492,.0121,.2783,.3865,.0666,.1079,.4317,.1128,-.0631,.4512,.1084,.2475,.4755,.136,.2079,.4615,.1285,.1442,.5,.1659,.1064,.4983,.1659,.0524,.2652,-.0475,.0392,.2489,-.0851,.0069,.4351,.1306,-.001,.374,.0024,-.116,.321,-.1328,-.2271,.488,.1126,-.1333,.4841,.084,-.179,.443,.0335,-.1871,.4502,.0057,-.2461,.4227,-.0379,-.2624,.2605,-.0623,.008,.2386,-.0999,.0368,.3502,-.0751,-.2244,.2685,-.2055,-.1256,.1972,-.3386,-.0226,.3353,-.2103,-.2704,.3158,-.2593,-.2584,.287,-.2742,-.2013,.2703,-.3376,-.1984,.2478,-.3609,-.1551,.2444,-.0929,.0128,.2472,-.0785,.0629,.2118,-.3208,-.0831,.2159,-.2697,.0924,.2314,-.2201,.2676,.2042,-.4141,.0257,.2031,-.4194,.0795,.209,-.3692,.1213,.209,-.3895,.1837,.2154,-.3566,.2261,.2596,-.0545,.0286,.2403,-.0903,.0398,.3186,-.0685,.0747,.2966,-.1094,.0874,.3429,-.0923,.103,.336,-.105,.107,.252,-.0721,.0129,.2481,-.0723,.0549,.3274,-.0617,.0169,.3229,-.0619,.0649,.3665,-.0579,.0372,.3651,-.0579,.0522,.2415,-.0902,.0262,.2584,-.0546,.041,.3056,-.109,-.0104,.325,-.0682,.0065,.348,-.1046,-.0223,.354,-.0918,-.0171,.2426,-.0838,.0501,.257,-.0616,.0173,.2835,-.145,.0304,.2999,-.1197,-.0071,.313,-.1678,.0066,.3182,-.1599,-.0051,.2538,-.0617,.0516,.2457,-.0837,.0165,.2915,-.12,.083,.2823,-.1451,.0429,.3099,-.1602,.0841,.307,-.1681,.0716,.1488,-.0141,.0254,.1434,-.0248,.0249,.2165,-.0464,.0323,.2624,-.0665,.0357,.2525,-.0862,.0348,-.2062,.235,.1375,-.1596,.2394,.1393,-.3519,.3395,.0039,-.0259,.3697,.0164,-.286,.4208,-.071,-.2418,.4365,-.0834,-.1921,.4176,-.0582,-.1449,.4455,-.0797,-.0997,.4381,-.0639,-.1781,.2428,.1261,-.1637,.2271,.1678,-.0726,.3784,-.017,.0281,.2688,.2749,.0399,.4122,.0357,.0697,.4056,.0734,.0571,.3713,.1195,.0996,.373,.1601,.0975,.3495,.2025,-.1566,.2361,.1479,-.1943,.2221,.1719,.046,.2916,.2245,-.2177,.1936,.3924,.0441,.2816,.3529,.0176,.2686,.3913,-.0381,.2501,.3879,-.0607,.2395,.4412,-.1066,.2256,.4488,-.1714,.2243,.1728,-.2091,.2313,.1459,-.16,.1989,.3946,-.4237,.248,.2065,-.2791,.2096,.4422,-.326,.2148,.431,-.3461,.2215,.3761,-.4044,.2294,.3751,-.4298,.2376,.3347,-.2021,.2236,.1664,-.1877,.2419,.1258,-.4059,.2285,.2582,-.3051,.3568,-.0259,-.4831,.2956,.1802,-.4863,.3186,.1376,-.4412,.325,.1004,-.4564,.3567,.0532,-.4256,.369,.0178,-.1646,.2297,.155,-.2005,.2308,.143,-.1558,.2964,.1432,-.1968,.2977,.1295,-.167,.3331,.1332,-.1798,.3335,.1289,-.1823,.223,.1667,-.1824,.2374,.1318,-.149,.2771,.1918,-.1492,.2936,.1519,-.1326,.3132,.1906,-.1327,.3183,.1781,-.2004,.2261,.1543,-.1647,.234,.1447,-.1964,.2641,.2109,-.1556,.273,.2,-.1793,.2891,.2365,-.1666,.2919,.2331,-.194,.2349,.1348,-.1717,.2253,.1639,-.2325,.2753,.1742,-.2071,.2644,.2074,-.2427,.2942,.2075,-.2347,.2908,.2179,-.1719,.2371,.1353,-.1939,.2233,.1628,-.2074,.2953,.1323,-.2325,.2796,.1638,-.2351,.3214,.1437,-.2429,.3165,.1535,-.1668,.1345,.109,-.1775,.1335,.1086,-.1861,.1957,.1336,-.1736,.2384,.152,-.1933,.2365,.1512,-.206,-.2693,-.0409,-.1584,-.2597,-.0392,-.3363,-.3862,.1117,-.1707,-.3479,.12,-.0031,-.3186,.123,-.2566,-.4288,.2102,-.2098,-.4277,.2287,-.1629,-.3997,.2013,-.1108,-.4077,.232,-.0662,-.3902,.2166,-.1773,-.2658,-.026,-.1626,-.2552,-.0711,-.0508,-.3342,.1563,.0014,-.292,-.0001,.0522,-.2601,-.1594,.0766,-.3438,.117,.1086,-.3364,.0789,.0918,-.317,.0235,.1392,-.3144,-.0149,.1354,-.3015,-.0634,-.1554,-.2575,-.0485,-.1939,-.2606,-.078,.0704,-.2658,-.1022,-.0643,-.2714,-.2061,-.1992,-.2876,-.3086,.0809,-.2844,-.2342,.0554,-.2881,-.2774,-.0055,-.2865,-.2813,-.0247,-.2946,-.3387,-.0732,-.2968,-.3521,-.1705,-.2559,-.0772,-.209,-.2684,-.0503,-.1402,-.2756,-.3066,-.2771,-.3145,-.2132,-.4098,-.3631,-.1184,-.2496,-.3326,-.358,-.2959,-.3496,-.3479,-.3204,-.3503,-.2919,-.376,-.3756,-.292,-.4036,-.3826,-.2505,-.2018,-.2632,-.0725,-.1871,-.2678,-.0264,-.3915,-.35,-.1744,-.3428,-.3618,-.0117,-.2885,-.3823,.1483,-.4582,-.4218,-.0834,-.4598,-.4358,-.0351,-.4177,-.4203,.0063,-.4292,-.4455,.0608,-.3993,-.4403,.101,-.1643,-.2552,-.0576,-.2009,-.2646,-.0471,-.1379,-.3147,-.0293,-.1797,-.3254,-.0172,-.1396,-.3515,-.0109,-.1527,-.3548,-.0071,-.1823,-.2566,-.072,-.1825,-.2631,-.0332,-.1309,-.3043,-.0826,-.1311,-.3117,-.0383,-.1044,-.334,-.0718,-.1045,-.3363,-.058,-.2009,-.2625,-.0596,-.1643,-.2572,-.0462,-.1793,-.3103,-.1074,-.1376,-.3041,-.0922,-.1522,-.3348,-.1263,-.1392,-.3329,-.1216,-.1943,-.2648,-.0376,-.1716,-.255,-.068,-.2162,-.3243,-.0695,-.1903,-.3131,-.1043,-.217,-.3529,-.0991,-.2089,-.3494,-.11,-.1717,-.2603,-.0364,-.1942,-.2597,-.0686,-.1906,-.327,-.0212,-.2163,-.3262,-.0579,-.2092,-.3631,-.0277,-.2172,-.3629,-.0392,-.1991,-.1537,-.0343,-.2101,-.156,-.0347,-.1832,-.2212,-.0448,-.171,-.2657,-.0529,-.1912,-.2698,-.0536,-.2995,-.0502,.1595,-.2929,-.0661,.1404,-.3262,-.0851,.2313,-.3169,-.1169,.1917,-.2998,-.1488,.1548,-.3166,-.2022,.205,-.3359,-.2128,.2649,-.3107,-.057,.1465,-.2864,-.057,.1549,-.3619,-.1168,.1763,-.3121,-.1194,.19,-.2645,-.1168,.2099,-.2878,-.1753,.2511,-.3382,-.2116,.2657,-.3029,-.0647,-.1483,-.2969,-.0805,-.1289,-.3238,-.0999,-.2218,-.2998,-.1632,-.1442,-.3158,-.2169,-.1944,-.3357,-.2278,-.2541,-.2862,-.0714,-.1445,-.3108,-.0714,-.1368,-.2625,-.1315,-.1984,-.3609,-.1315,-.1679,-.3664,-.1902,-.2147,-.3343,-.2266,-.2561,.1578,.1538,-.1643,.1666,.1337,-.1742,.1844,.2226,-.1918,.2198,.1423,-.2317,.2552,.1877,-.2722,.264,.2456,-.284,.1719,.1453,-.1593,.1539,.1453,-.1753,.2382,.1826,-.1796,.1661,.1826,-.2436,.2106,.2216,-.2817,.2646,.2471,-.282,.2004,-.1933,.1815,.1865,-.2115,.1717,.2637,-.2151,.2279,.2081,-.2882,.189,.2564,-.3313,.2223,.3078,-.332,.2566,.1863,-.201,.1891,.2006,-.201,.1687,.2073,-.2515,.2494,.2645,-.2515,.1678,.3034,-.3004,.2052,.3077,-.3306,.2589],
    n:[.174,.974,.149,.176,.982,-.068,.173,.981,-.089,.173,.967,.188,.174,.97,-.17,.178,.977,.122,.175,.969,-.173,.626,-.164,.762,.565,-.317,.762,.657,-.169,.735,.656,-.201,.727,.641,-.245,.727,.692,-.154,.705,.682,-.176,.71,.686,-.186,.703,.681,-.224,.697,.68,-.238,.693,.437,-.485,.758,.288,-.481,.828,.433,-.521,.736,.403,-.532,.744,.362,-.533,.764,.446,-.554,.703,.427,-.551,.717,.418,-.559,.716,.382,-.569,.728,.368,-.573,.732,.099,-.422,.901,.074,-.27,.96,.059,-.435,.898,.042,-.41,.911,.033,-.368,.929,.023,-.464,.885,.024,-.443,.896,.013,-.437,.899,-.004,-.406,.914,-.011,-.394,.919,.079,-.062,.995,.218,.025,.976,.051,-.03,.998,.071,-.003,.998,.109,.023,.994,.008,-.009,1,.03,-.001,1,.032,.012,.999,.058,.041,.998,.066,.052,.996,.405,.098,.909,.521,-.004,.853,.421,.135,.897,.451,.126,.884,.485,.099,.869,.422,.182,.888,.437,.165,.884,.448,.167,.878,.481,.153,.863,.493,.149,.857,-.919,.345,-.192,-.903,.386,-.191,-.924,.337,-.182,-.901,.394,-.181,-.931,.322,-.174,-.901,.402,-.159,-.161,.926,-.341,-.121,.925,-.359,-.166,.93,-.329,-.109,.929,-.355,-.177,.932,-.315,-.093,.936,-.339,.546,.399,-.736,.554,.359,-.751,.553,.407,-.727,.563,.35,-.749,.557,.421,-.716,.582,.341,-.738,.226,-.508,-.831,.19,-.532,-.825,.238,-.509,-.827,.187,-.542,-.819,.256,-.506,-.824,.191,-.561,-.805,-.68,-.541,-.495,-.711,-.515,-.479,-.674,-.553,-.49,-.718,-.515,-.468,-.663,-.567,-.489,-.726,-.523,-.447,-.937,-.146,.318,-.923,.111,.369,-.935,-.136,.328,-.931,-.064,.36,-.916,.106,.386,.038,-.182,-.983,.082,-.334,-.939,-.004,-.186,-.983,-.008,-.219,-.976,.003,-.262,-.965,-.05,-.172,-.984,-.04,-.193,-.98,-.047,-.203,-.978,-.048,-.241,-.969,-.049,-.255,-.966,.174,-.501,-.848,.332,-.498,-.801,.161,-.537,-.828,.19,-.548,-.815,.234,-.55,-.802,.13,-.57,-.812,.154,-.567,-.809,.16,-.575,-.802,.195,-.585,-.787,.207,-.589,-.781,.522,-.439,-.731,.581,-.288,-.761,.55,-.452,-.702,.572,-.426,-.701,.591,-.385,-.709,.568,-.48,-.668,.575,-.459,-.677,.585,-.454,-.672,.608,-.422,-.673,.616,-.41,-.672,.602,-.08,-.795,.486,.006,-.874,.625,-.048,-.779,.61,-.021,-.792,.579,.004,-.815,.659,-.028,-.752,.642,-.019,-.767,.641,-.007,-.768,.62,.022,-.784,.613,.034,-.789,.302,.079,-.95,.177,-.023,-.984,.282,.116,-.952,.252,.107,-.962,.216,.08,-.973,.277,.163,-.947,.262,.146,-.954,.25,.148,-.957,.215,.134,-.967,.202,.13,-.971,.561,.355,.748,.551,.395,.735,.571,.346,.744,.555,.403,.727,.582,.331,.743,.571,.411,.711,-.1,.933,.345,-.142,.933,.332,-.089,.937,.339,-.148,.935,.321,-.071,.939,.336,-.149,.943,.298,-.895,.408,.18,-.911,.368,.186,-.894,.416,.169,-.916,.359,.179,-.889,.43,.158,-.923,.35,.159,-.725,-.494,.48,-.694,-.518,.5,-.731,-.496,.468,-.688,-.529,.497,-.742,-.493,.454,-.682,-.548,.484,.175,-.528,.831,.209,-.501,.839,.174,-.539,.824,.222,-.502,.836,.167,-.554,.816,.241,-.51,.826,.91,-.146,.388,.936,.11,.335,.916,-.135,.379,.934,-.064,.351,.942,.106,.319,.89,-.391,-.234,.826,-.534,-.183,.878,-.392,-.275,.863,-.422,-.278,.846,-.463,-.265,.871,-.374,-.319,.865,-.395,-.308,.859,-.404,-.315,.842,-.439,-.314,.835,-.451,-.315,.726,-.684,-.074,.724,-.684,.091,.696,-.714,-.081,.688,-.724,-.05,.687,-.726,-.004,.665,-.739,-.107,.669,-.738,-.084,.663,-.745,-.076,.656,-.754,-.039,.652,-.758,-.025,.722,-.627,.294,.799,-.491,.346,.699,-.635,.329,.709,-.612,.351,.731,-.575,.367,.665,-.657,.355,.68,-.639,.36,.679,-.634,.371,.693,-.605,.393,.697,-.594,.402,.884,-.298,.361,.948,-.222,.23,.882,-.265,.389,.897,-.241,.371,.916,-.218,.336,.87,-.242,.429,.882,-.235,.409,.885,-.224,.408,.902,-.197,.384,.907,-.187,.376,.988,-.152,.035,.964,-.248,-.097,.993,-.115,.015,.992,-.123,-.017,.987,-.149,-.055,.998,-.067,.012,.996,-.085,-.004,.997,-.082,-.016,.994,-.095,-.053,.993,-.098,-.067,-.474,.46,.751,-.456,.497,.738,-.47,.45,.759,-.445,.503,.74,-.47,.434,.768,-.424,.506,.751,-.136,.991,.017,-.135,.991,-.027,-.127,.992,.026,-.125,.992,-.035,-.119,.992,.043,-.103,.994,-.043,-.308,.509,-.804,-.327,.473,-.818,-.295,.514,-.805,-.324,.463,-.825,-.281,.525,-.804,-.309,.45,-.838,-.752,-.319,-.577,-.768,-.34,-.542,-.743,-.322,-.587,-.766,-.352,-.537,-.732,-.321,-.601,-.757,-.373,-.536,-.855,-.349,.384,-.848,-.325,.419,-.851,-.362,.38,-.842,-.327,.43,-.849,-.377,.371,-.829,-.339,.446,-.16,-.133,.978,-.046,.103,.994,-.148,-.125,.981,-.101,-.063,.993,-.03,.094,.995,-.051,.756,.652,-.205,.775,.598,-.057,.728,.683,-.135,.73,.67,-.045,.696,.717,-.066,.703,.708,-.077,.698,.712,-.115,.696,.709,-.13,.694,.708,-.378,.793,.478,-.373,.867,.331,-.416,.775,.475,-.429,.807,.405,-.453,.746,.489,-.449,.76,.47,-.458,.76,.461,-.467,.775,.426,-.472,.779,.413,-.314,.939,.141,-.158,.981,.11,-.329,.939,.102,-.26,.963,.073,-.361,.93,.067,-.339,.939,.067,-.333,.941,.056,-.301,.953,.038,-.289,.957,.03,.053,.993,.107,.143,.96,.241,.084,.993,.078,.138,.981,.133,.103,.994,.034,.112,.992,.056,.124,.991,.057,.154,.985,.081,.166,.982,.089,.216,.88,.423,.114,.832,.543,.252,.863,.437,.216,.838,.502,.298,.85,.435,.281,.847,.452,.283,.84,.462,.269,.826,.495,.265,.82,.508,.282,-.201,-.938,.323,-.204,-.924,.275,-.19,-.943,.333,-.196,-.922,.261,-.18,-.949,.344,-.175,-.923,.875,-.436,-.212,.874,-.455,-.172,.879,-.424,-.216,.878,-.452,-.161,.883,-.41,-.227,.888,-.437,-.145,.337,-.792,.509,.296,-.803,.518,.346,-.784,.515,.288,-.8,.527,.362,-.775,.518,.281,-.789,.547,-.588,-.776,.227,-.612,-.767,.193,-.588,-.772,.24,-.622,-.759,.19,-.583,-.77,.258,-.639,-.744,.196,-.622,-.411,-.667,-.595,-.397,-.699,-.632,-.405,-.66,-.594,-.387,-.705,-.646,-.403,-.649,-.6,-.365,-.712,-.15,.361,-.921,.112,.383,-.917,.157,.396,-.905,-.063,.393,-.917,.11,.4,-.91,.234,-.856,-.461,.086,-.907,-.412,.224,-.838,-.498,.191,-.845,-.5,.149,-.86,-.489,.23,-.811,-.537,.211,-.823,-.528,.2,-.822,-.534,.162,-.831,-.533,.148,-.833,-.533,-.088,-.95,-.299,-.08,-.987,-.139,-.13,-.944,-.303,-.141,-.952,-.273,-.141,-.964,-.228,-.171,-.93,-.324,-.166,-.939,-.302,-.175,-.94,-.294,-.184,-.949,-.257,-.189,-.951,-.244,-.025,-.998,.065,.132,-.985,.112,-.044,-.994,.102,-.018,-.992,.124,.025,-.99,.139,-.081,-.988,.133,-.057,-.989,.136,-.052,-.988,.147,-.02,-.985,.169,-.009,-.984,.178,.337,-.933,.128,.428,-.904,-.005,.363,-.918,.158,.39,-.91,.141,.418,-.903,.105,.376,-.904,.202,.387,-.904,.181,.398,-.899,.18,.428,-.89,.157,.439,-.886,.149,.497,-.845,-.197,.399,-.856,-.329,.528,-.822,-.213,.52,-.819,-.245,.494,-.822,-.283,.568,-.795,-.212,.553,-.801,-.229,.554,-.797,-.24,.541,-.794,-.277,.536,-.792,-.29,.107,.465,.879,.147,.477,.866,.102,.454,.885,.159,.472,.867,.091,.442,.893,.174,.456,.873,.691,.708,.148,.689,.717,.105,.698,.699,.155,.695,.713,.095,.704,.69,.169,.71,.699,.083,.161,.733,-.661,.12,.729,-.674,.173,.727,-.665,.114,.721,-.683,.191,.722,-.665,.113,.705,-.7,-.749,.504,-.43,-.774,.496,-.395,-.747,.498,-.441,-.781,.486,-.391,-.74,.493,-.457,-.792,.466,-.394,-.783,.339,.522,-.757,.341,.558,-.79,.329,.517,-.754,.332,.567,-.801,.32,.505,-.754,.311,.578,-.148,-.189,.971,.108,-.134,.985,-.134,-.195,.972,-.056,-.195,.979,.112,-.152,.982,-.951,.107,-.291,-.872,-.013,-.489,-.96,.06,-.273,-.94,.01,-.341,-.913,-.032,-.406,-.928,-.077,-.365,-.325,-.071,.943,.179,-.565,-.805,.412,-.53,-.741,.182,-.606,-.775,.266,-.604,-.751,.344,-.594,-.728,.325,-.643,-.694,-.835,-.529,.152,.939,.107,-.328,.993,-.012,-.122,.935,.06,-.348,.977,-.032,-.213,.964,-.077,-.254,-.295,-.076,-.952,.333,-.561,.758,.107,-.526,.844,.312,-.602,.735,.154,-.59,.793,.149,-.639,.755,.584,-.531,-.614,.674,.043,.737,.735,-.178,.654,.709,.06,.703,.761,-.088,.642,.794,-.049,.606,.1,.989,-.113,.4,-.863,-.31,.195,-.875,-.443,.418,-.838,-.351,.284,-.845,-.453,.324,-.811,-.487,.925,.372,.072,-.555,.111,.824,-.707,-.04,.707,-.535,.068,.842,-.637,-.045,.77,-.596,-.083,.799,.816,.085,.571,-.645,-.686,-.338,-.524,-.653,-.547,-.61,-.721,-.329,-.521,-.711,-.472,-.488,-.753,-.441,-.021,-.458,.889],
    k:[.015,0,.015,.033,.033,.05,.05,.678,.678,.865,.727,.865,1,.934,.862,.934,1,.564,.564,.759,.615,.759,.9,.831,.756,.831,.9,.661,.661,.852,.711,.852,.99,.922,.849,.922,.99,.584,.584,.779,.635,.779,.92,.851,.776,.851,.92,.644,.644,.839,.695,.839,.98,.911,.836,.911,.98,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.018,.018,.043,.06,.06,.532,.532,.711,.579,.711,.84,.777,.708,.777,.84,.466,.466,.636,.51,.636,.76,.7,.634,.7,.76,.552,.552,.731,.599,.731,.86,.797,.728,.797,.86,.486,.486,.656,.53,.656,.78,.72,.654,.72,.78,.532,.532,.711,.579,.711,.84,.777,.708,.777,.84,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.018,.018,.043,.06,.06,.598,.598,.785,.647,.785,.92,.854,.782,.854,.92,.512,.512,.691,.559,.691,.82,.757,.688,.757,.82,.618,.618,.805,.667,.805,.94,.874,.802,.874,.94,.535,.535,.718,.583,.718,.85,.785,.715,.785,.85,.598,.598,.785,.647,.785,.92,.854,.782,.854,.92,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.018,.018,.043,.06,.06,.685,.685,.868,.868,1,.935,.865,.935,1,.604,.604,.799,.799,.94,.871,.796,.871,.94,.678,.678,.865,.865,1,.934,.862,.934,1,.591,.591,.782,.782,.92,.852,.779,.852,.92,.661,.661,.852,.852,.99,.922,.849,.922,.99,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.018,.018,.043,.06,.06,.512,.512,.691,.559,.691,.82,.757,.688,.757,.82,.446,.446,.617,.49,.617,.74,.679,.614,.679,.74,.532,.532,.711,.579,.711,.84,.777,.708,.777,.84,.466,.466,.636,.51,.636,.76,.7,.634,.7,.76,.506,.506,.676,.55,.676,.8,.74,.674,.74,.8,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.049,.049,.108,.108,.14,.14,.018,.018,.043,.06,.06,.143,.143,.226,.133,.226,.308,.36,.143,.143,.226,.133,.226,.308,.36,.143,.143,.226,.226,.308,.36,.143,.143,.226,.226,.308,.36,.143,.143,.226,.226,.308,.36,.143,.143,.226,.226,.308,.36,.143,.143,.226,.226,.308,.36,.143,.143,.226,.226,.308,.36],
    i:[0,1,3,1,2,4,3,1,5,1,4,6,1,6,5,7,8,10,7,10,9,8,11,10,9,13,12,9,10,14,9,14,13,10,11,15,10,15,14,11,16,15,17,18,20,17,20,19,18,21,20,19,23,22,19,20,24,19,24,23,20,21,25,20,25,24,21,26,25,27,28,30,27,30,29,28,31,30,29,33,32,29,30,34,29,34,33,30,31,35,30,35,34,31,36,35,37,38,40,37,40,39,38,41,40,39,43,42,39,40,44,39,44,43,40,41,45,40,45,44,41,46,45,47,48,50,47,50,49,48,51,50,49,53,52,49,50,54,49,54,53,50,51,55,50,55,54,51,56,55,57,58,62,57,62,59,58,60,62,59,62,61,63,64,68,63,68,65,64,66,68,65,68,67,69,70,74,69,74,71,70,72,74,71,74,73,75,76,80,75,80,77,76,78,80,77,80,79,81,82,86,81,86,83,82,84,86,83,86,85,87,88,91,87,91,89,89,91,90,92,93,95,92,95,94,93,96,95,94,98,97,94,95,99,94,99,98,95,96,100,95,100,99,96,101,100,102,103,105,102,105,104,103,106,105,104,108,107,104,105,109,104,109,108,105,106,110,105,110,109,106,111,110,112,113,115,112,115,114,113,116,115,114,118,117,114,115,119,114,119,118,115,116,120,115,120,119,116,121,120,122,123,125,122,125,124,123,126,125,124,128,127,124,125,129,124,129,128,125,126,130,125,130,129,126,131,130,132,133,135,132,135,134,133,136,135,134,138,137,134,135,139,134,139,138,135,136,140,135,140,139,136,141,140,142,143,147,142,147,144,143,145,147,144,147,146,148,149,153,148,153,150,149,151,153,150,153,152,154,155,159,154,159,156,155,157,159,156,159,158,160,161,165,160,165,162,161,163,165,162,165,164,166,167,171,166,171,168,167,169,171,168,171,170,172,173,176,172,176,174,174,176,175,177,178,180,177,180,179,178,181,180,179,183,182,179,180,184,179,184,183,180,181,185,180,185,184,181,186,185,187,190,189,187,188,191,187,191,190,189,193,192,189,190,194,189,194,193,190,191,195,190,195,194,191,196,195,197,198,200,197,200,199,198,201,200,199,203,202,199,200,204,199,204,203,200,201,205,200,205,204,201,206,205,207,208,210,207,210,209,208,211,210,209,213,212,209,210,214,209,214,213,210,211,215,210,215,214,211,216,215,217,218,220,217,220,219,218,221,220,219,223,222,219,220,224,219,224,223,220,221,225,220,225,224,221,226,225,227,228,232,227,232,229,228,230,232,229,232,231,233,234,238,233,238,235,234,236,238,235,238,237,239,240,244,239,244,241,240,242,244,241,244,243,245,246,250,245,250,247,246,248,250,247,250,249,251,252,256,251,256,253,252,254,256,253,256,255,257,258,261,257,261,259,259,261,260,262,263,268,262,268,264,263,265,268,264,267,266,264,268,267,268,265,269,265,270,269,271,272,277,271,277,273,272,274,277,273,276,275,273,277,276,277,274,278,274,279,278,280,281,286,280,286,282,281,283,286,282,285,284,282,286,285,286,283,287,283,288,287,289,290,295,289,295,291,290,292,295,291,294,293,291,295,294,295,292,296,292,297,296,298,299,304,298,304,300,299,301,304,300,303,302,300,304,303,304,301,305,301,306,305,307,308,312,307,312,309,308,310,312,309,312,311,313,314,318,313,318,315,314,316,318,315,318,317,319,320,324,319,324,321,320,322,324,321,324,323,325,326,330,325,330,327,326,328,330,327,330,329,331,332,336,331,336,333,332,334,336,333,336,335,337,338,340,338,339,340,340,339,341,342,343,345,342,345,344,343,346,345,344,348,347,344,345,349,344,349,348,345,346,350,345,350,349,346,351,350,352,353,355,352,355,354,353,356,355,354,358,357,354,355,359,354,359,358,355,356,360,355,360,359,356,361,360,362,363,365,362,365,364,363,366,365,364,368,367,364,365,369,364,369,368,365,366,370,365,370,369,366,371,370,372,373,375,372,375,374,373,376,375,374,378,377,374,375,379,374,379,378,375,376,380,375,380,379,376,381,380,382,383,385,382,385,384,383,386,385,384,388,387,384,385,389,384,389,388,385,386,390,385,390,389,386,391,390,392,393,397,392,397,394,393,395,397,394,397,396,398,399,403,398,403,400,399,401,403,400,403,402,404,405,409,404,409,406,405,407,409,406,409,408,410,411,415,410,415,412,411,413,415,412,415,414,416,417,421,416,421,418,417,419,421,418,421,420,422,423,426,422,426,424,424,426,425,427,428,430,427,430,429,428,431,430,430,431,432,429,430,433,430,432,433,434,435,437,434,437,436,435,438,437,437,438,439,436,437,440,437,439,440,441,442,445,441,445,443,442,444,445,443,445,446,447,448,451,447,451,449,448,450,451,449,451,452,453,454,457,453,457,455,454,456,457,455,457,458,459,460,463,459,463,461,460,462,463,461,463,464,465,466,469,465,469,467,466,468,469,467,469,470,471,472,475,471,475,473,472,474,475,473,475,476]},
  notched_petal_1:{look:"a single petal with a notch at its tip, three quarters as wide as it is long",added:"2026-12-08",from:"the second plant set (December 2026), its leaf type 37 of 64",v:[-.5,.0248,-.04,-.5,.0117,-.0208,-.5,0,0,-.5,.0117,.0208,-.5,.0248,.04,-.26,-.0059,-.25,-.26,-.0299,-.13,-.26,-.0513,0,-.26,-.0299,.13,-.26,-.0059,.25,.1,-.0178,-.37,.1,-.0461,-.1924,.1,-.0713,0,.1,-.0461,.1924,.1,-.0178,.37,.36,.0057,-.34,.36,-.0142,-.1768,.36,-.0319,0,.36,-.0142,.1768,.36,.0057,.34,.4395,.0247,-.21,.5,.0117,-.1092,.39,0,0,.5,.0117,.1092,.4395,.0247,.21],
    n:[.302,.921,.246,.253,.934,.254,.232,.965,-.12,.31,.909,-.277,.513,.709,-.483,.127,.976,.177,.128,.977,.172,.11,.994,-.027,.128,.975,-.179,.191,.957,-.219,-.033,.989,.147,-.018,.989,.144,-.03,1,.009,-.016,.99,-.143,.025,.985,-.168,-.202,.968,.15,-.166,.981,.102,-.198,.979,.043,-.178,.976,-.125,-.156,.978,-.136,-.855,.035,.518,-.269,.96,.079,-.376,.924,.073,-.317,.946,-.068,-.364,.91,-.197],
    k:[.493,.391,.28,.391,.493,.612,.51,.399,.51,.612,.791,.689,.578,.689,.791,.92,.818,.707,.818,.92,.99,.888,.777,.888,.99],
    i:[0,1,6,0,6,5,1,2,7,1,7,6,2,3,8,2,8,7,3,4,9,3,9,8,5,6,11,5,11,10,6,7,12,6,12,11,7,8,13,7,13,12,8,9,14,8,14,13,10,11,16,10,16,15,11,12,17,11,17,16,12,13,18,12,18,17,13,14,19,13,19,18,15,16,21,15,21,20,16,17,22,16,22,21,17,18,23,17,23,22,18,19,24,18,24,23]},
  fan_leaf_1:{look:"a fan of stiff pleated segments spreading from its foot, split at their tips, its rim bent down, one and a half times as wide as it is long",added:"2026-12-10",from:"drawn for the engine on 2026-12-10 from how a fan-palm blade grows: seventeen folds from one point, each split toward the rim; 80 triangles",v:[-.5,0,0,-.4378,-.0442,-.3125,-.5,.0048,-.294,-.5,.0048,-.294,-.4112,-.0756,-.4464,-.5,-.0148,-.518,-.5,.0048,-.294,-.4378,-.0442,-.3125,-.4112,-.0756,-.4464,-.5,-.0148,-.518,-.3816,-.1192,-.5952,-.5,-.0455,-.7,-.5,-.0148,-.518,-.4112,-.0756,-.4464,-.3816,-.1192,-.5952,-.5,0,0,-.369,.0022,-.3162,-.4378,-.0442,-.3125,-.4378,-.0442,-.3125,-.2693,-.0275,-.5571,-.4112,-.0756,-.4464,-.4378,-.0442,-.3125,-.369,.0022,-.3162,-.2693,-.0275,-.5571,-.4112,-.0756,-.4464,-.1882,-.0717,-.7528,-.3816,-.1192,-.5952,-.4112,-.0756,-.4464,-.2693,-.0275,-.5571,-.1882,-.0717,-.7528,-.5,0,0,-.2978,-.0538,-.3027,-.369,.0022,-.3162,-.369,.0022,-.3162,-.2111,-.0931,-.4324,-.2693,-.0275,-.5571,-.369,.0022,-.3162,-.2978,-.0538,-.3027,-.2111,-.0931,-.4324,-.2693,-.0275,-.5571,-.1148,-.1481,-.5765,-.1882,-.0717,-.7528,-.2693,-.0275,-.5571,-.2111,-.0931,-.4324,-.1148,-.1481,-.5765,-.5,0,0,-.2291,-.0006,-.2709,-.2978,-.0538,-.3027,-.2978,-.0538,-.3027,-.0227,-.0405,-.4773,-.2111,-.0931,-.4324,-.2978,-.0538,-.3027,-.2291,-.0006,-.2709,-.0227,-.0405,-.4773,-.2111,-.0931,-.4324,.145,-.098,-.645,-.1148,-.1481,-.5765,-.2111,-.0931,-.4324,-.0227,-.0405,-.4773,.145,-.098,-.645,-.5,0,0,-.1684,-.0617,-.2215,-.2291,-.0006,-.2709,-.2291,-.0006,-.2709,-.0263,-.1076,-.3165,-.0227,-.0405,-.4773,-.2291,-.0006,-.2709,-.1684,-.0617,-.2215,-.0263,-.1076,-.3165,-.0227,-.0405,-.4773,.1315,-.1724,-.422,.145,-.098,-.645,-.0227,-.0405,-.4773,-.0263,-.1076,-.3165,.1315,-.1724,-.422,-.5,0,0,-.1208,-.0029,-.1571,-.1684,-.0617,-.2215,-.1684,-.0617,-.2215,.1681,-.0503,-.2767,-.0263,-.1076,-.3165,-.1684,-.0617,-.2215,-.1208,-.0029,-.1571,.1681,-.0503,-.2767,-.0263,-.1076,-.3165,.4028,-.1177,-.3739,.1315,-.1724,-.422,-.0263,-.1076,-.3165,.1681,-.0503,-.2767,.4028,-.1177,-.3739,-.5,0,0,-.0904,-.0662,-.0815,-.1208,-.0029,-.1571,-.1208,-.0029,-.1571,.0851,-.1159,-.1164,.1681,-.0503,-.2767,-.1208,-.0029,-.1571,-.0904,-.0662,-.0815,.0851,-.1159,-.1164,.1681,-.0503,-.2767,.2801,-.1862,-.1552,.4028,-.1177,-.3739,.1681,-.0503,-.2767,.0851,-.1159,-.1164,.2801,-.1862,-.1552,-.5,0,0,-.08,-.0038,0,-.0904,-.0662,-.0815,-.0904,-.0662,-.0815,.24,-.054,0,.0851,-.1159,-.1164,-.0904,-.0662,-.0815,-.08,-.0038,0,.24,-.054,0,.0851,-.1159,-.1164,.5,-.125,0,.2801,-.1862,-.1552,.0851,-.1159,-.1164,.24,-.054,0,.5,-.125,0,-.5,0,0,-.0904,-.0662,.0815,-.08,-.0038,0,-.08,-.0038,0,.0851,-.1159,.1164,.24,-.054,0,-.08,-.0038,0,-.0904,-.0662,.0815,.0851,-.1159,.1164,.24,-.054,0,.2801,-.1862,.1552,.5,-.125,0,.24,-.054,0,.0851,-.1159,.1164,.2801,-.1862,.1552,-.5,0,0,-.1208,-.0029,.1571,-.0904,-.0662,.0815,-.0904,-.0662,.0815,.1681,-.0503,.2767,.0851,-.1159,.1164,-.0904,-.0662,.0815,-.1208,-.0029,.1571,.1681,-.0503,.2767,.0851,-.1159,.1164,.4028,-.1177,.3739,.2801,-.1862,.1552,.0851,-.1159,.1164,.1681,-.0503,.2767,.4028,-.1177,.3739,-.5,0,0,-.1684,-.0617,.2215,-.1208,-.0029,.1571,-.1208,-.0029,.1571,-.0263,-.1076,.3165,.1681,-.0503,.2767,-.1208,-.0029,.1571,-.1684,-.0617,.2215,-.0263,-.1076,.3165,.1681,-.0503,.2767,.1315,-.1724,.422,.4028,-.1177,.3739,.1681,-.0503,.2767,-.0263,-.1076,.3165,.1315,-.1724,.422,-.5,0,0,-.2291,-.0006,.2709,-.1684,-.0617,.2215,-.1684,-.0617,.2215,-.0227,-.0405,.4773,-.0263,-.1076,.3165,-.1684,-.0617,.2215,-.2291,-.0006,.2709,-.0227,-.0405,.4773,-.0263,-.1076,.3165,.145,-.098,.645,.1315,-.1724,.422,-.0263,-.1076,.3165,-.0227,-.0405,.4773,.145,-.098,.645,-.5,0,0,-.2978,-.0538,.3027,-.2291,-.0006,.2709,-.2291,-.0006,.2709,-.2111,-.0931,.4324,-.0227,-.0405,.4773,-.2291,-.0006,.2709,-.2978,-.0538,.3027,-.2111,-.0931,.4324,-.0227,-.0405,.4773,-.1148,-.1481,.5765,.145,-.098,.645,-.0227,-.0405,.4773,-.2111,-.0931,.4324,-.1148,-.1481,.5765,-.5,0,0,-.369,.0022,.3162,-.2978,-.0538,.3027,-.2978,-.0538,.3027,-.2693,-.0275,.5571,-.2111,-.0931,.4324,-.2978,-.0538,.3027,-.369,.0022,.3162,-.2693,-.0275,.5571,-.2111,-.0931,.4324,-.1882,-.0717,.7528,-.1148,-.1481,.5765,-.2111,-.0931,.4324,-.2693,-.0275,.5571,-.1882,-.0717,.7528,-.5,0,0,-.4378,-.0442,.3125,-.369,.0022,.3162,-.369,.0022,.3162,-.4112,-.0756,.4464,-.2693,-.0275,.5571,-.369,.0022,.3162,-.4378,-.0442,.3125,-.4112,-.0756,.4464,-.2693,-.0275,.5571,-.3816,-.1192,.5952,-.1882,-.0717,.7528,-.2693,-.0275,.5571,-.4112,-.0756,.4464,-.3816,-.1192,.5952,-.5,0,0,-.5,.0048,.294,-.4378,-.0442,.3125,-.4378,-.0442,.3125,-.5,-.0148,.518,-.4112,-.0756,.4464,-.4378,-.0442,.3125,-.5,.0048,.294,-.5,-.0148,.518,-.4112,-.0756,.4464,-.5,-.0455,.7,-.3816,-.1192,.5952,-.4112,-.0756,.4464,-.5,-.0148,.518,-.5,-.0455,.7],
    n:[.621,.784,.013,.621,.784,.013,.621,.784,.013,.601,.796,-.07,.601,.796,-.07,.601,.796,-.07,.605,.793,-.065,.605,.793,-.065,.605,.793,-.065,.605,.785,-.132,.605,.785,-.132,.605,.785,-.132,.618,.779,-.105,.618,.779,-.105,.618,.779,-.105,-.553,.802,-.224,-.553,.802,-.224,-.553,.802,-.224,-.502,.814,-.291,-.502,.814,-.291,-.502,.814,-.291,-.542,.777,-.32,-.542,.777,-.32,-.542,.777,-.32,-.472,.816,-.333,-.472,.816,-.333,-.472,.816,-.333,-.556,.731,-.395,-.556,.731,-.395,-.556,.731,-.395,.571,.784,.242,.571,.784,.242,.571,.784,.242,.587,.796,.145,.587,.796,.145,.587,.796,.145,.592,.791,.156,.592,.791,.156,.592,.791,.156,.62,.781,.081,.62,.781,.081,.62,.781,.081,.62,.775,.118,.62,.775,.118,.62,.775,.118,-.423,.8,-.425,-.423,.8,-.425,-.423,.8,-.425,-.34,.813,-.473,-.34,.813,-.473,-.34,.813,-.473,-.364,.777,-.514,-.364,.777,-.514,-.364,.777,-.514,-.29,.813,-.504,-.29,.813,-.504,-.29,.813,-.504,-.345,.727,-.594,-.345,.727,-.594,-.345,.727,-.594,.438,.786,.436,.438,.786,.436,.438,.786,.436,.498,.796,.344,.498,.796,.344,.498,.796,.344,.497,.788,.364,.497,.788,.364,.497,.788,.364,.559,.776,.292,.559,.776,.292,.559,.776,.292,.54,.772,.335,.54,.772,.335,.54,.772,.335,-.226,.797,-.56,-.226,.797,-.56,-.226,.797,-.56,-.121,.81,-.574,-.121,.81,-.574,-.121,.81,-.574,-.127,.778,-.615,-.127,.778,-.615,-.127,.778,-.615,-.059,.809,-.585,-.059,.809,-.585,-.059,.809,-.585,-.074,.727,-.683,-.074,.727,-.683,-.074,.727,-.683,.24,.79,.565,.24,.79,.565,.24,.79,.565,.338,.797,.501,.338,.797,.501,.338,.797,.501,.327,.785,.526,.327,.785,.526,.327,.785,.526,.419,.773,.477,.419,.773,.477,.419,.773,.477,.38,.771,.512,.38,.771,.512,.38,.771,.512,.007,.793,-.609,.007,.793,-.609,.007,.793,-.609,.113,.807,-.58,.113,.807,-.58,.113,.807,-.58,.122,.78,-.613,.122,.78,-.613,.122,.78,-.613,.177,.804,-.568,.177,.804,-.568,.177,.804,-.568,.199,.73,-.654,.199,.73,-.654,.199,.73,-.654,.007,.793,.609,.007,.793,.609,.007,.793,.609,.125,.797,.591,.125,.797,.591,.125,.797,.591,.1,.784,.613,.1,.784,.613,.1,.784,.613,.21,.77,.602,.21,.77,.602,.21,.77,.602,.155,.772,.617,.155,.772,.617,.155,.772,.617,.24,.79,-.565,.24,.79,-.565,.24,.79,-.565,.327,.803,-.498,.327,.803,-.498,.327,.803,-.498,.343,.784,-.518,.343,.784,-.518,.343,.784,-.518,.381,.8,-.464,.381,.8,-.464,.381,.8,-.464,.428,.737,-.523,.428,.737,-.523,.428,.737,-.523,-.226,.797,.56,-.226,.797,.56,-.226,.797,.56,-.114,.798,.592,-.114,.798,.592,-.114,.798,.592,-.15,.783,.603,-.15,.783,.603,-.15,.783,.603,-.043,.77,.636,-.043,.77,.636,-.043,.77,.636,-.1,.774,.625,-.1,.774,.625,-.1,.774,.625,.438,.786,-.436,.438,.786,-.436,.438,.786,-.436,.489,.801,-.345,.489,.801,-.345,.489,.801,-.345,.505,.787,-.353,.505,.787,-.353,.505,.787,-.353,.526,.797,-.297,.526,.797,-.297,.526,.797,-.297,.581,.747,-.325,.581,.747,-.325,.581,.747,-.325,-.423,.8,.425,-.423,.8,.425,-.423,.8,.425,-.341,.799,.495,-.341,.799,.495,-.341,.799,.495,-.38,.784,.491,-.38,.784,.491,-.38,.784,.491,-.297,.772,.562,-.297,.772,.562,-.297,.772,.562,-.343,.778,.526,-.343,.778,.526,-.343,.778,.526,.571,.784,-.242,.571,.784,-.242,.571,.784,-.242,.583,.799,-.148,.583,.799,-.148,.583,.799,-.148,.594,.791,-.148,.594,.791,-.148,.594,.791,-.148,.598,.795,-.096,.598,.795,-.096,.598,.795,-.096,.646,.757,-.097,.646,.757,-.097,.646,.757,-.097,-.553,.802,.224,-.553,.802,.224,-.553,.802,.224,-.514,.8,.311,-.514,.8,.311,-.514,.8,.311,-.546,.785,.292,-.546,.785,.292,-.546,.785,.292,-.502,.775,.383,-.502,.775,.383,-.502,.775,.383,-.525,.783,.334,-.525,.783,.334,-.525,.783,.334,.621,.784,-.013,.621,.784,-.013,.621,.784,-.013,.6,.797,.067,.6,.797,.067,.6,.797,.067,.604,.794,.069,.604,.794,.069,.604,.794,.069,.596,.795,.114,.596,.795,.114,.596,.795,.114,.629,.767,.129,.629,.767,.129,.629,.767,.129],
    k:[.05,.304,.524,.524,.567,.787,.524,.304,.567,.787,.78,1,.787,.567,.78,.05,.524,.304,.304,.787,.567,.304,.524,.787,.567,1,.78,.567,.787,1,.05,.304,.524,.524,.567,.787,.524,.304,.567,.787,.78,1,.787,.567,.78,.05,.524,.304,.304,.787,.567,.304,.524,.787,.567,1,.78,.567,.787,1,.05,.304,.524,.524,.567,.787,.524,.304,.567,.787,.78,1,.787,.567,.78,.05,.524,.304,.304,.787,.567,.304,.524,.787,.567,1,.78,.567,.787,1,.05,.304,.524,.524,.567,.787,.524,.304,.567,.787,.78,1,.787,.567,.78,.05,.524,.304,.304,.787,.567,.304,.524,.787,.567,1,.78,.567,.787,1,.05,.304,.524,.524,.567,.787,.524,.304,.567,.787,.78,1,.787,.567,.78,.05,.524,.304,.304,.787,.567,.304,.524,.787,.567,1,.78,.567,.787,1,.05,.304,.524,.524,.567,.787,.524,.304,.567,.787,.78,1,.787,.567,.78,.05,.524,.304,.304,.787,.567,.304,.524,.787,.567,1,.78,.567,.787,1,.05,.304,.524,.524,.567,.787,.524,.304,.567,.787,.78,1,.787,.567,.78,.05,.524,.304,.304,.787,.567,.304,.524,.787,.567,1,.78,.567,.787,1,.05,.304,.524,.524,.567,.787,.524,.304,.567,.787,.78,1,.787,.567,.78,.05,.524,.304,.304,.787,.567,.304,.524,.787,.567,1,.78,.567,.787,1],
    i:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239]}});
/* how a cloud may scatter its leaves: the first plants use the first six, the conifers of the second plant set the cone's layers */
const LEAFMODES=Object.freeze(["canopy","mound","drape","pad","rosette","branch","tier"]);
/* THE CEILINGS, per file: none of today's plants comes near them */
const PLANTMAX=Object.freeze({parts:400,count:2000,tris:250000,len:8,turn:8*Math.PI,stretch:16,copies:4096,reach:4096,pts:32,holes:16});
/* HOW ROUND A BALL OF A PLANT MAY BE DRAWN (ws round, hs from top to bottom): from the fewest pieces a ball can have to the fine
   ball the window displays draw (grep "HOW FINE A ROUND SHAPE IS DRAWN"), and never finer (the owner's confirmed goal of 2026-12-08) */
const PLANTROUND=Object.freeze({ws:Object.freeze([3,20]),hs:Object.freeze([2,14])});
const PLANTTOP=Object.freeze(["kind","category","height","leafTypes","parts"]);
const PLANTPRIM=Object.freeze(["box","sph","cyl","cone","torus"]);
/* the keys each kind of plant part may say, and nothing else; a primitive may say what the one list says, except glass */
const PLANTKEYS=Object.freeze({
  prim:Object.freeze(Object.keys(PARTKEYS).filter(k=>PARTKEYS[k]!=="glass")),
  round:Object.freeze(Object.keys(PLANTROUND)),   /* a ball's alone, on top of what every primitive may say */
  leaf:Object.freeze(["s","leaf","x","y","z","rx","ry","rz","sx","sy","sz","c","cb"]),
  leaf_fill:Object.freeze(["s","leaf","mode","shape","r","h","sx","sy","sz","lsc","count","seed","x","y","z","rx","ry","rz","c","cb","pts","droop","wood","cutouts","preserveRelY"])});
const PLANTHEX=/^#[0-9a-fA-F]{6}$/;
/* EVERY FAULT IN A PLANT FILE, as {rule, msg}; an empty list is the only pass */
function plantFaults(a){
  const F=[],say=(rule,msg)=>{F.push({rule,msg});};
  if(!a||typeof a!=="object"||Array.isArray(a)){say("shape","the plant is not an object");return F;}
  Object.keys(a).forEach(k=>{if(!PLANTTOP.includes(k))say("key","the plant says "+JSON.stringify(k.slice(0,30))+", which a plant file may not say");});
  if(!(typeof a.kind==="string"&&/^[a-z0-9_]{1,40}$/.test(a.kind)))say("kind","the plant's kind is not a name of 1 to 40 small letters, digits and _");
  if(a.category!=="flora")say("category","the plant's category is not \"flora\"");
  if(!(typeof a.height==="number"&&Number.isFinite(a.height)&&a.height>0&&a.height<=PLANTMAX.len))say("height","the plant's height is not a number above 0 and at most "+PLANTMAX.len);
  const listed=Array.isArray(a.leafTypes)?a.leafTypes:null;
  if(!listed)say("leafTypes","the plant's leafTypes is not a list");
  else listed.forEach(t=>{if(!(typeof t==="string"&&Object.prototype.hasOwnProperty.call(LEAFSHAPES,t)))say("leafTypes","the plant lists the leaf "+JSON.stringify(String(t).slice(0,30))+", which is not a leaf shape the engine holds");});
  if(!Array.isArray(a.parts)||a.parts.length<1||a.parts.length>PLANTMAX.parts){say("parts","the plant's parts are not a list of 1 to "+PLANTMAX.parts+" parts");return F;}
  let tris=0;
  const num=(p,i,k,lo,hi,open)=>{if(p[k]===undefined)return true;const v=p[k];
    if(!(typeof v==="number"&&Number.isFinite(v)&&(open?v>lo:v>=lo)&&v<=hi)){say("number","part "+i+"'s "+k+" is not a number "+(open?"above ":"from ")+lo+" to "+hi);return false;}return true;};
  a.parts.forEach((p,i)=>{
    if(!p||typeof p!=="object"||Array.isArray(p)){say("shape","part "+i+" is not an object");return;}
    const s=p.s===undefined?"box":p.s;
    const kind=PLANTPRIM.includes(s)?"prim":(s==="leaf"||s==="leaf_fill"?s:null);
    if(!kind){say("s","part "+i+" is a "+JSON.stringify(String(s).slice(0,20))+", which is none of box, sph, cyl, cone, torus, leaf and leaf_fill");return;}
    Object.keys(p).forEach(k=>{if(!PLANTKEYS[kind].includes(k)&&!(s==="sph"&&PLANTKEYS.round.includes(k)))say("key","part "+i+" ("+s+") says "+JSON.stringify(k.slice(0,30))+", which a "+s+" in a plant may not say");});
    if(s==="sph")Object.keys(PLANTROUND).forEach(k=>{if(p[k]===undefined)return;const [lo,hi]=PLANTROUND[k];
      if(!(Number.isInteger(p[k])&&p[k]>=lo&&p[k]<=hi))say("round","part "+i+"'s "+k+" is not a whole number from "+lo+" to "+hi+" (a ball is drawn no finer than the finest the engine draws)");});
    ["x","y","z"].forEach(k=>num(p,i,k,-PLANTMAX.len,PLANTMAX.len));
    ["rx","ry","rz","arc"].forEach(k=>num(p,i,k,-PLANTMAX.turn,PLANTMAX.turn));
    ["sx","sy","sz"].forEach(k=>num(p,i,k,0,PLANTMAX.stretch,true));
    ["w","h","d","r","rt","rb","t","lsc"].forEach(k=>num(p,i,k,0,PLANTMAX.len));
    ["c","cb"].forEach(k=>{if(p[k]!==undefined&&!(typeof p[k]==="string"&&PLANTHEX.test(p[k])))say("colour","part "+i+"'s "+k+" is not #rrggbb");});
    if(kind==="prim")return;
    if(!(typeof p.leaf==="string"&&Object.prototype.hasOwnProperty.call(LEAFSHAPES,p.leaf))){say("leaf","part "+i+" names the leaf "+JSON.stringify(String(p.leaf).slice(0,30))+", which is not a leaf shape the engine holds");return;}
    if(listed&&!listed.includes(p.leaf))say("leafTypes","part "+i+" names the leaf "+p.leaf+", which the plant's leafTypes does not list");
    const lt=LEAFSHAPES[p.leaf].i.length/3;
    if(kind==="leaf"){tris+=lt;return;}
    if(!LEAFMODES.includes(p.mode))say("mode","part "+i+"'s mode "+JSON.stringify(String(p.mode).slice(0,20))+" is none the engine knows ("+LEAFMODES.join(", ")+")");
    if(p.shape!==undefined&&p.shape!=="sph"&&p.shape!=="cone")say("shape","part "+i+"'s shape is neither \"sph\" nor \"cone\"");
    if(p.mode==="branch"){ /* a branch lays its leaves along its own path, so the ball's axes and shape say nothing to it; the
             plant files write every cloud's shape, a branch's too, as "sph", the default, which changes nothing a branch draws,
             so a branch may say that and no other shape (2026-12-08, the second step of the plant work) */
      ["sx","sy","sz","h"].forEach(k=>{if(p[k]!==undefined)say("key","part "+i+" is a branch cloud and says "+k+", which only a cloud round a ball may say");});
      if(p.shape!==undefined&&p.shape!=="sph")say("key","part "+i+" is a branch cloud and says its shape is "+JSON.stringify(String(p.shape).slice(0,20))+", where a branch may say only \"sph\", the default, which changes nothing it draws");
      const P=p.pts,pt=q=>Array.isArray(q)&&q.length===3&&q.every(v=>typeof v==="number"&&Number.isFinite(v)&&Math.abs(v)<=PLANTMAX.len);
      if(!(Array.isArray(P)&&P.length>=2&&P.length<=PLANTMAX.pts&&P.every(pt)))say("pts","part "+i+" is a branch cloud whose pts are not a list of 2 to "+PLANTMAX.pts+" points, each three real numbers from -"+PLANTMAX.len+" to "+PLANTMAX.len);
      else if(!(P.slice(1).reduce((s,q,j)=>s+Math.hypot(q[0]-P[j][0],q[1]-P[j][1],q[2]-P[j][2]),0)>0.001))say("pts","part "+i+" is a branch cloud whose path has no length");
      if(p.droop!==undefined&&!(typeof p.droop==="number"&&Number.isFinite(p.droop)&&p.droop>=0&&p.droop<=1))say("droop","part "+i+"'s droop is not a number from 0 to 1");}
    else ["pts","droop","wood"].forEach(k=>{if(p[k]!==undefined)say("key","part "+i+" says "+k+", which only a branch cloud may say");});
    if(p.mode==="tier"){if(!(typeof p.h==="number"&&p.h>0))say("h","part "+i+" is one layer of a cone with no height above 0");
      if(p.shape!==undefined&&p.shape!=="cone")say("shape","part "+i+" is one layer of a cone and says its shape is "+JSON.stringify(String(p.shape).slice(0,20))+", where a layer may say only \"cone\"");}
    if(p.cutouts!==undefined){const H=p.cutouts,ok=q=>Array.isArray(q)&&q.length===4&&q.every(v=>typeof v==="number"&&Number.isFinite(v))&&q.slice(0,3).every(v=>Math.abs(v)<=PLANTMAX.len)&&q[3]>0&&q[3]<=PLANTMAX.len;
      if(!(Array.isArray(H)&&H.length>=1&&H.length<=PLANTMAX.holes&&H.every(ok)))say("cutouts","part "+i+"'s cutouts are not a list of 1 to "+PLANTMAX.holes+" balls, each x, y and z from -"+PLANTMAX.len+" to "+PLANTMAX.len+" and a radius above 0 and at most "+PLANTMAX.len);}
    if(p.preserveRelY!==undefined&&typeof p.preserveRelY!=="boolean")say("preserveRelY","part "+i+"'s preserveRelY is neither true nor false");
    if(p.mode==="branch"&&p.wood!==undefined){const w=a.parts[p.wood];
      if(!(Number.isInteger(p.wood)&&p.wood>=0&&p.wood<a.parts.length&&w&&typeof w==="object"&&(w.s==="cyl"||w.s==="cone")))say("wood","part "+i+"'s wood is not the number of a cylinder or cone part of this plant");}
    if(!(Number.isInteger(p.count)&&p.count>=1&&p.count<=PLANTMAX.count)){say("count","part "+i+"'s count is not a whole number from 1 to "+PLANTMAX.count);return;}
    if(p.seed!==undefined&&!(Number.isInteger(p.seed)&&p.seed>=0&&p.seed<=4294967295))say("seed","part "+i+"'s seed is not a whole number from 0 to 4294967295");
    if(!(typeof p.r==="number"&&p.r>0))say("r","part "+i+" is a cloud with no radius above 0");
    if(!(typeof p.lsc==="number"&&p.lsc>0))say("lsc","part "+i+" is a cloud whose leaves have no length above 0");
    tris+=leafCount(p)*lt;});
  if(tris>PLANTMAX.tris)say("tris","the plant's leaves are "+tris+" triangles, more than the ceiling of "+PLANTMAX.tris);
  return F;}
/* how many leaves a cloud lays: its count, except a drape, which hangs them on eight strands of an equal number each */
function leafCount(p){return p.mode==="drape"?8*Math.max(4,Math.round(p.count/8)):p.count;}
/* the cloud's dice: one number in, the same run of numbers out on every machine (mulberry32) */
function leafDice(seed){let a=seed>>>0;return ()=>{a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};}
const lfNorm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
const lfCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* a leaf's own three axes: along it (fwd), across it, and out of its face, turned about its length by roll */
function leafAxes(fwd,up,roll){const x=lfNorm(fwd);let u=up;
  if(Math.abs(x[0]*u[0]+x[1]*u[1]+x[2]*u[2])>0.94)u=Math.abs(x[0])<0.7?[1,0,0]:[0,0,1];
  let z=lfNorm(lfCross(x,u)),y=lfNorm(lfCross(z,x));
  if(roll){const c=Math.cos(roll),s=Math.sin(roll),y2=[y[0]*c+z[0]*s,y[1]*c+z[1]*s,y[2]*c+z[2]*s],z2=[-y[0]*s+z[0]*c,-y[1]*s+z[1]*c,-y[2]*s+z[2]*c];y=y2;z=z2;}
  return [x,y,z];}
/* TWO WAYS TO DRAW A PLANT, near and far (the second step of the plant work). Near is the file as it is. Far is for street
   distance, where a leaf is a few pixels: every leaf is its CARD, a flat six-cornered outline of the same length and width
   in four triangles, lit and shaded as the leaf is (leafCard, below), in place of a shape of 32 to 216 triangles; a cloud
   lays `keep` of its leaves, each `grow` times as long so the crown stays as full, except a cloud of `few` leaves or fewer,
   which keeps them all as they are (the flowers of a bed are a few, and they are what is seen); and it leaves out the leaves on its
   innermost shell (those a canopy or a mound tucks inside itself, where no camera sees them from that far). A copy is drawn far once the camera is `farFrom` tiles from it or more. These are STARTING
   numbers: they are settled by pictures of both, side by side at the game's camera from all four turns, and by measuring
   on the owner's laptop and phone, before any plant enters a world. */
const PLANTVIEW=Object.freeze({near:Object.freeze({keep:1,grow:1,inner:true,card:false}),far:Object.freeze({keep:0.6,grow:1.15,inner:false,card:true}),
  farFrom:14,innerBelow:0.46,few:24});
/* THE CLOUD, in its own frame: {pos, nor, k, idx}; k is how far up its leaf each corner is, already mixed with how high in the
   cloud the leaf sits, as the plant files do it. `o` is near or far (PLANTVIEW); a leaf left out still takes its numbers from
   the dice, so every leaf that stays is exactly where it is near */
/* A LEAF'S CARD: six corners in the leaf's own plane, foot and tip at its two ends and two on each side at a quarter in from
   each end, as wide as the leaf; three quarters of the rectangle round it, as a leaf's outline about is. Its normal is the
   leaf's own up, out of its face (a leaf's own normals curl both ways and average to almost nothing), its k at the foot the leaf's lowest, at the tip its highest, and the mean on the sides. Worked out
   once a shape and kept */
const LEAFCARDS=new Map();
function leafCard(name){if(LEAFCARDS.has(name))return LEAFCARDS.get(name);
  const L=LEAFSHAPES[name],nv=L.v.length/3;let zl=0,ym=0,kl=1,kh=0,ks=0;
  for(let i=0;i<nv;i++){zl=Math.max(zl,Math.abs(L.v[3*i+2]));ym+=L.v[3*i+1]/nv;kl=Math.min(kl,L.k[i]);kh=Math.max(kh,L.k[i]);ks+=L.k[i]/nv;}
  const N=[0,1,0],v=[[-0.5,ym,0],[-0.25,ym,-zl],[0.25,ym,-zl],[0.5,ym,0],[0.25,ym,zl],[-0.25,ym,zl]];
  const card=Object.freeze({v:[].concat(...v),n:[].concat(...v.map(()=>N)),k:[kl,ks,ks,kh,ks,ks],i:[0,5,1,1,5,2,2,5,4,2,4,3]});LEAFCARDS.set(name,card);return card;} /* wound so its front faces its normal: a back face is lit as the other side */
/* TWO THINGS A CLOUD MAY SAY (the owner's confirmed goal of 2026-12-08), each read as the plant files' own viewer reads it:
     cutouts       balls where no leaf grows, [x, y, z, r] in the plant's own frame, so a flower set into the leaves shows: a
                   leaf is left out when its middle is inside 0.92 of a ball's radius or its tip inside 0.96 of it. The
                   leaf's numbers are drawn from the dice first, so leaving it out moves no other leaf.
     preserveRelY  true: each corner keeps the shading of its own leaf (how far up the leaf it is), only a little darker for
                   a leaf low in the cloud, where otherwise a leaf takes most of its shading from how high it sits in the
                   cloud. Bunches of flowers along a branch say it, so each bunch is shaded as one bunch.
   A cloud that says neither is laid exactly as before. */
function leafCloud(p,o){o=o||PLANTVIEW.near;if(p.count<=PLANTVIEW.few)o=Object.assign({},o,{keep:1,grow:1,inner:true});
  const holes=Array.isArray(p.cutouts)&&p.cutouts.length?p.cutouts:null,keepY=p.preserveRelY===true;
  const toPlant=holes&&new THREE.Matrix4().compose(new THREE.Vector3(p.x||0,p.y||0,p.z||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx||0,p.ry||0,p.rz||0,"YXZ")),new THREE.Vector3(1,1,1)),
    hv=holes&&new THREE.Vector3(),inHole=(c,fwd,ls)=>{const f=lfNorm(fwd),mid=hv.set(c[0],c[1],c[2]).applyMatrix4(toPlant).toArray(),
      tip=hv.set(c[0]+f[0]*ls*0.48,c[1]+f[1]*ls*0.48,c[2]+f[2]*ls*0.48).applyMatrix4(toPlant).toArray();
    return holes.some(H=>Math.hypot(mid[0]-H[0],mid[1]-H[1],mid[2]-H[2])<H[3]*0.92||Math.hypot(tip[0]-H[0],tip[1]-H[1],tip[2]-H[2])<H[3]*0.96);};
  const L=o.card?leafCard(p.leaf):LEAFSHAPES[p.leaf],V=L.v,N=L.n,K=L.k,I=L.i,vc=V.length/3,rnd=leafDice(p.seed===undefined?1:p.seed);
  const pos=[],nor=[],k=[],idx=[],n=Math.max(1,Math.round(p.count*o.keep)),r=p.r,ax=r*(p.sx||1),ay=r*(p.sy||1),az=r*(p.sz||1),lsc=p.lsc*o.grow,GA=2.399963229728653;
  const put=(c,fwd,up,roll,ls,hr)=>{if(holes&&inHole(c,fwd,ls))return;const [bx,by,bz]=leafAxes(fwd,up,roll),base=pos.length/3;
    for(let i=0;i<vc;i++){const vx=V[3*i]*ls,vy=V[3*i+1]*ls,vz=V[3*i+2]*ls,nx=N[3*i],ny=N[3*i+1],nz=N[3*i+2];
      pos.push(c[0]+bx[0]*vx+by[0]*vy+bz[0]*vz,c[1]+bx[1]*vx+by[1]*vy+bz[1]*vz,c[2]+bx[2]*vx+by[2]*vy+bz[2]*vz);
      nor.push(bx[0]*nx+by[0]*ny+bz[0]*nz,bx[1]*nx+by[1]*ny+bz[1]*nz,bx[2]*nx+by[2]*ny+bz[2]*nz);
      k.push(Math.max(0,Math.min(1,keepY?K[i]*(0.72+0.28*hr):hr*(0.55+0.45*K[i]))));}
    for(let i=0;i<I.length;i++)idx.push(base+I[i]);};
  if(p.mode==="drape"){const S=8,per=Math.max(1,Math.round(Math.max(4,Math.round(p.count/S))*o.keep));
    for(let s=0;s<S;s++){const th=s*GA+(rnd()-0.5)*0.3,rF=0.22+0.62*Math.sqrt((s+0.3)/S),cx=Math.cos(th)*ax*rF,cz=Math.sin(th)*az*rF,
        drop=ay*0.88*Math.sqrt(Math.max(0.18,1-rF*rF*0.72));
      for(let m=0;m<per;m++){const v=(m+0.3+0.3*rnd())/per,py=drop*(1-2*v),side=th+(m%2?0.55:-0.55)+(rnd()-0.5)*0.4,
          fwd=[Math.cos(side)*0.32,-0.94,Math.sin(side)*0.32],up=[Math.cos(th),0.2,Math.sin(th)],ls=lsc*(0.88+0.24*rnd()),
          hr=Math.max(0.08,Math.min(1,0.22+0.78*(1-v)*(0.72+0.28*rF)));
        put([cx+Math.cos(side)*0.03,py,cz+Math.sin(side)*0.03],fwd,up,(rnd()-0.5)*0.5,ls,hr);}}}
  else if(p.mode==="branch"){ /* along the branch's own path, pts in the cloud's frame: each leaf at a point along it, the whole
           path covered from foot to tip, turned round it by the golden angle and set out from it by up to r, fullest in the
           middle and smaller toward the tip, hanging by droop (0 to 1). Every leaf draws its numbers whether it is kept or
           not, and far away the leaves kept are spread evenly along the path, so each is exactly where it is near */
    const P=p.pts,cum=[0],dr=p.droop===undefined?0.45:p.droop,all=p.count;
    for(let s=0;s<P.length-1;s++)cum.push(cum[s]+Math.hypot(P[s+1][0]-P[s][0],P[s+1][1]-P[s][1],P[s+1][2]-P[s][2]));
    const tot=Math.max(1e-4,cum[cum.length-1]);
    for(let q=0;q<all;q++){const u=Math.max(0.02,Math.min(0.99,(q+0.15+0.7*rnd())/all)),want=u*tot;let s=0;
      while(s<P.length-2&&cum[s+1]<want)s++;
      const lt=Math.max(0,Math.min(1,(want-cum[s])/Math.max(1e-5,cum[s+1]-cum[s]))),A=P[s],B=P[s+1],
        T=lfNorm([B[0]-A[0],B[1]-A[1],B[2]-A[2]]),U=lfNorm(lfCross(T,Math.abs(T[1])>0.9?[1,0,0]:[0,1,0])),W=lfNorm(lfCross(U,T)),
        phi=q*GA+(rnd()-0.5)*0.65,cp=Math.cos(phi),sp=Math.sin(phi),rd=[U[0]*cp+W[0]*sp,U[1]*cp+W[1]*sp,U[2]*cp+W[2]*sp],
        env=Math.sin(Math.PI*Math.min(0.96,0.14+0.86*u)),off=r*(0.2+0.78*Math.sqrt(rnd()))*(0.55+0.45*env),
        c=[A[0]+(B[0]-A[0])*lt+rd[0]*off,A[1]+(B[1]-A[1])*lt+rd[1]*off-dr*0.3*off,A[2]+(B[2]-A[2])*lt+rd[2]*off],
        fwd=[rd[0]*0.78+T[0]*0.22+(rnd()-0.5)*0.22,rd[1]*0.7-dr*0.48+(rnd()-0.5)*0.18,rd[2]*0.78+T[2]*0.22+(rnd()-0.5)*0.22],
        ls=lsc*(1.06-0.34*u)*(0.86+0.28*rnd()),hr=Math.max(0.28,Math.min(1,0.72+0.22*rd[1]+0.12*(1-u)+0.08*rnd())),
        roll=(rnd()-0.5)*0.85;
      if(o.keep>=1||Math.floor((q+1)*o.keep)>Math.floor(q*o.keep))put(c,fwd,[0,1,0],roll,ls,hr);}}
  else if(p.mode==="tier"){ /* ONE LAYER OF A CONE (the owner's confirmed goal of 2026-12-08, the pine's needles): leaves round a cone
           h high and r wide at its foot, from its tip at the top (y h/2) to its rim at the bottom (y -h/2), spread by the golden
           angle and thickest toward the rim, every fourth on an inner shell; near the tip they point up and out, below it they
           hang out and down like a bough, longer toward the rim, and darker inside and low. As the plant files' viewer lays them.
           Every leaf draws its numbers whether it is kept or not, so far away each one kept is exactly where it is near */
    const rX=r*(p.sx||1),rZ=r*(p.sz||1),h=p.h,all=p.count;
    for(let q=0;q<all;q++){const u=Math.max(0.06,Math.min(0.96,Math.sqrt((q+0.45)/all))),th=q*GA+(rnd()-0.5)*0.42,isInner=q%4===0,
        radF=isInner?(0.42+0.24*rnd()):(0.72+0.20*rnd()),px=Math.cos(th)*u*rX*radF,pz=Math.sin(th)*u*rZ*radF,py=h*(0.5-u),
        slope=u<0.20?0.16-1.6*u:-0.34-0.16*u+(rnd()-0.5)*0.22,a1=(rnd()-0.5)*0.35,a2=(rnd()-0.5)*0.35,
        fwd=[Math.cos(th+a1),slope,Math.sin(th+a2)],ls=lsc*(0.60+0.48*u)*(0.88+0.24*rnd()),
        hr=(isInner?0.48:0.94)*(1.0-0.52*u)+0.08*rnd(),roll=(rnd()-0.5)*0.45;
      if((o.keep>=1||Math.floor((q+1)*o.keep)>Math.floor(q*o.keep))&&(o.inner||!isInner))put([px,py,pz],fwd,[0,1,0],roll,ls,hr);}}
  else if(p.mode==="pad"){
    for(let q=0;q<n;q++){const rF=Math.sqrt((q+0.4)/n)*0.9,th=q*GA+(rnd()-0.5)*0.45,layer=((q%3)-1)*0.48+(rnd()-0.5)*0.22,
        env=Math.sqrt(Math.max(0.15,1-rF*rF*0.68)),px=Math.cos(th)*rF*ax,pz=Math.sin(th)*rF*az,py=layer*ay*env*0.82,
        yaw=th+(rF<0.42?rnd()*6.28:(rnd()-0.5)*0.85),fwd=[Math.cos(yaw),0.14*layer+(rnd()-0.5)*0.28,Math.sin(yaw)],
        ls=lsc*(rF<0.42?1.15:0.88+0.24*rnd()),hr=Math.max(0.12,Math.min(1,0.46+0.34*layer+0.2*rnd()));
      put([px,py,pz],fwd,[0,1,0],(rnd()-0.5)*0.36,ls,hr);}}
  else if(p.mode==="rosette"){
    for(let q=0;q<n;q++){const th=(q/n)*Math.PI*2+(rnd()-0.5)*0.25,tier=q%2,rad=(tier===0?0.42:0.26)*r,
        fwd=[Math.cos(th),tier===0?0.26:0.52,Math.sin(th)],ls=lsc*(tier===0?1:0.8);
      put([Math.cos(th)*rad,0.015+tier*0.02,Math.sin(th)*rad],fwd,[0,1,0],(rnd()-0.5)*0.3,ls,tier===0?0.72:0.96);}}
  else{ /* canopy and mound: leaves on three nested shells of the ball, spread by the golden angle so the crown is solid; a
           mound stops short of the ball's underside */
    for(let q=0;q<n;q++){const uy0=1-2*((q+0.5)/n),uy=p.mode==="mound"?Math.max(-0.42,uy0):uy0,rh=Math.sqrt(Math.max(0,1-uy*uy)),
        th=q*GA+(rnd()-0.5)*0.38,ux=Math.cos(th)*rh,uz=Math.sin(th)*rh,pick=rnd(),
        radF=pick<0.62?(0.78+0.14*rnd()):(pick<0.88?(0.5+0.22*rnd()):(0.18+0.26*rnd())),
        fwd=[ux+(rnd()-0.5)*0.55,uy+0.32+(rnd()-0.5)*0.35,uz+(rnd()-0.5)*0.55],
        ls=lsc*(radF<0.55?1.24:0.9+0.26*rnd()),hr=Math.max(0.05,Math.min(1,(0.42+0.58*uy)*(radF<0.58?0.52:0.9+0.18*rnd()))),
        roll=(rnd()-0.5)*0.85; /* drawn before the leaf is kept or left out, so leaving one out moves no other */
      if(o.inner||radF>=PLANTVIEW.innerBelow)put([ux*ax*radF,uy*ay*radF,uz*az*radF],fwd,[0,1,0],roll,ls,hr);}}
  return {pos,nor,k,idx};}
/* ONE LEAF, in its own frame, a unit long */
function leafOne(p,o){const L=o&&o.card?leafCard(p.leaf):LEAFSHAPES[p.leaf];return {pos:L.v.slice(),nor:L.n.slice(),k:L.k.slice(),idx:L.i.slice()};}
/* THE LEAVES OF A PLANT, baked like the shape builder bakes parts: every leaf placed and turned (YXZ) where its part says,
   a single leaf stretched too, and each corner coloured from its part's c and cb by its k. Hands back unindexed positions,
   normals and colours, ready for one geometry */
function t3BakeLeaves(list,tint,at,o){tint=tint||tc;
  const m4=new THREE.Matrix4(),nm=new THREE.Matrix3(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new THREE.Vector3(),tr=new THREE.Vector3(),
    v=new THREE.Vector3(),c=new THREE.Color(),cb=new THREE.Color(),mix=[0,0,0],pos=[],nor=[],col=[];
  list.forEach(p=>{const g=p.s==="leaf_fill"?leafCloud(p,o):leafOne(p,o);
    e.set(p.rx||0,p.ry||0,p.rz||0,"YXZ");q.setFromEuler(e);
    if(p.s==="leaf_fill")sc.set(1,1,1);else sc.set(p.sx||1,p.sy||1,p.sz||1);   /* a cloud's sx, sy and sz are its axes, already laid */
    tr.set(p.x||0,p.y||0,p.z||0);m4.compose(tr,q,sc);nm.getNormalMatrix(m4);
    c.set(tint(p.c||"#888888"));cb.copy(c);if(p.cb)cb.set(tint(p.cb));
    g.idx.forEach(i=>{v.set(g.pos[3*i],g.pos[3*i+1],g.pos[3*i+2]).applyMatrix4(m4);pos.push(v.x,v.y,v.z);
      v.set(g.nor[3*i],g.nor[3*i+1],g.nor[3*i+2]).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);
      t3CornerMix(c,cb,g.k[i],at,mix);col.push(mix[0],mix[1],mix[2]);});});
  return {pos,nor,col};}
/* A PLANT AS A MESH: the primitives through the shape builder (t3MeshOf, exactly as any part), the leaves as one child mesh
   drawn on both faces. A file with any fault builds nothing and says why. `tag` and `at` are t3MeshOf's; `o` is near (left
   out) or far (PLANTVIEW) */
/* THE PLANT DIALS (the owner's confirmed goals of 2026-12-06 and 2026-12-07): three dials that change how a plant is drawn and
   never its file, so its look can be tuned without a new file. LOCKED unless the world turns them on with exactly
   `const PLANTDIALS=true;` in its own files; in a world that says nothing, a dial asked for changes nothing and says so.
     leaves    every cloud's count times this, from a quarter to twice, at least one leaf a cloud
     trunk     every cylinder and cone, the trunk and the branches together, this many times as thick, from half to one and a half
     branches  0 to 4 extra branches: each a copy of one of the plant's own branches, a branch cloud that names its wood (the
               cylinder or cone it grows on) with that wood, turned round the plant's middle into the widest gap between its
               branches, its leaves from their own seed so no two copies match; a plant that marks no branch gets none
   A plant the dials take over a ceiling is refused whole, like any other file. The ranges are the session's choice, easy to change. */
const PLANTDIALRANGE=Object.freeze({leaves:Object.freeze([0.25,2]),trunk:Object.freeze([0.5,1.5]),branches:Object.freeze([0,4])});
function plantDialsOn(){return typeof PLANTDIALS!=="undefined"&&PLANTDIALS===true;}
function dialFaults(d){const F=[];
  if(!d||typeof d!=="object"||Array.isArray(d))return ["the dials are not an object"];
  Object.keys(d).forEach(k=>{if(!Object.prototype.hasOwnProperty.call(PLANTDIALRANGE,k))F.push("there is no dial called "+JSON.stringify(k.slice(0,20)));});
  Object.keys(PLANTDIALRANGE).forEach(k=>{if(d[k]===undefined)return;const v=d[k],[lo,hi]=PLANTDIALRANGE[k];
    if(!(typeof v==="number"&&Number.isFinite(v)&&v>=lo&&v<=hi&&(k!=="branches"||Number.isInteger(v))))F.push("the "+k+" dial is not "+(k==="branches"?"a whole number":"a number")+" from "+lo+" to "+hi);});
  return F;}
/* a new plant file, the old one with the dials turned: the old one is not touched */
function plantDialed(a,d){const b=JSON.parse(JSON.stringify(a)),lv=d.leaves===undefined?1:d.leaves,tk=d.trunk===undefined?1:d.trunk,nb=d.branches||0;
  b.parts.forEach(p=>{
    if(p.s==="leaf_fill")p.count=Math.max(1,Math.round(p.count*lv));
    else if(tk===1)return;
    else if(p.s==="cyl"){p.rt=(p.rt!==undefined?p.rt:(p.r||0.1))*tk;p.rb=(p.rb!==undefined?p.rb:(p.r||0.1))*tk;}
    else if(p.s==="cone")p.r=(p.r||0.1)*tk;});
  const marked=b.parts.filter(p=>p.s==="leaf_fill"&&p.mode==="branch"&&p.wood!==undefined);
  if(!nb||!marked.length)return b;
  const Y=new THREE.Vector3(0,1,0),TAU=2*Math.PI,wrap=x=>((x+Math.PI)%TAU+TAU)%TAU-Math.PI;
  const angleOf=p=>{const t=p.pts[p.pts.length-1],v=new THREE.Vector3(t[0],t[1],t[2]).applyEuler(new THREE.Euler(p.rx||0,p.ry||0,p.rz||0,"YXZ"));
    return Math.atan2((p.z||0)+v.z,(p.x||0)+v.x);};
  const taken=marked.map(angleOf);
  for(let e=0;e<nb;e++){const srt=taken.slice().sort((x,y)=>x-y);let gap=-1,from0=srt[0];
    srt.forEach((x,i)=>{const g=(i+1<srt.length?srt[i+1]:srt[0]+TAU)-x;if(g>gap){gap=g;from0=x;}});
    const want=wrap(from0+gap/2),src=marked[e%marked.length],turn=angleOf(src)-want; /* turning about y by t moves an angle by -t */
    const spin=q=>{const v=new THREE.Vector3(q.x||0,q.y||0,q.z||0).applyAxisAngle(Y,turn);q.x=v.x;q.y=v.y;q.z=v.z;q.ry=(q.ry||0)+turn;return q;};
    const wood=spin(JSON.parse(JSON.stringify(b.parts[src.wood]))),cloud=spin(JSON.parse(JSON.stringify(src)));
    cloud.seed=(((src.seed===undefined?1:src.seed)+7919*(e+1))%4294967296)>>>0;
    b.parts.push(wood);cloud.wood=b.parts.length-1;b.parts.push(cloud);taken.push(want);}
  return b;}
/* the plant to build: the file itself, or the file with the dials turned when the world allows it; null, said why, when not */
function plantWithDials(a,d,who){
  if(d===undefined||d===null)return a;
  if(!plantDialsOn()){t3Note(who,"the plant dials are locked in this world, so the plant is built as its file says");return a;}
  const DF=dialFaults(d);if(DF.length){t3Note(who,DF.slice(0,3).join("; ")+", so nothing is built");return null;}
  const F=plantFaults(a);if(F.length)return a; /* the file's own faults are said by the build */
  return plantDialed(a,d);}
function t3PlantMesh(a,tag,at,o,d){
  a=plantWithDials(a,d,"plant "+(a&&typeof a.kind==="string"?a.kind.slice(0,40):"?"));if(!a)return null;
  const F=plantFaults(a);
  if(F.length){t3Note("plant "+(a&&typeof a.kind==="string"?a.kind.slice(0,40):"?"),F.length+" fault(s), so nothing is built: "+F.slice(0,3).map(f=>f.msg).join("; "));return null;}
  const prims=a.parts.filter(p=>p.s!=="leaf"&&p.s!=="leaf_fill"),leaves=a.parts.filter(p=>p.s==="leaf"||p.s==="leaf_fill");
  const round=new Map();prims.forEach(p=>{if(p.s==="sph"&&(p.ws!==undefined||p.hs!==undefined))round.set(p,[p.ws===undefined?8:p.ws,p.hs===undefined?6:p.hs]);});
  const m=t3MeshOf(prims,tag,at,round);   /* a ball that says neither is drawn as every ball is */
  if(leaves.length){const b=t3BakeLeaves(leaves,tc,at,o),geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(b.pos,3));
    geo.setAttribute("normal",new THREE.Float32BufferAttribute(b.nor,3));
    geo.setAttribute("color",new THREE.Float32BufferAttribute(b.col,3));
    const lm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});T3.tintables.push(lm);
    const lmesh=new THREE.Mesh(geo,lm);lmesh.userData={leaves:true};m.add(lmesh);
    let top=m.t3Top||0;for(let i=1;i<b.pos.length;i+=3)if(b.pos[i]>top)top=b.pos[i];m.t3Top=top;}
  m.userData=Object.assign({},m.userData,{plant:a.kind});
  return m;}
/* MANY COPIES OF ONE PLANT, DRAWN TOGETHER: `spots` is a list of {x, z, ry} in tiles (where each copy stands and how it is
   turned), at most PLANTMAX.copies. The plant is built once near and once far, and each of three meshes (its primitives,
   which are the same near and far, its near leaves and its far leaves) draws every copy it holds in one draw call, so a
   hundred copies cost three draw calls, not two hundred. Hands back a group; its t3Place(x, y, z) puts each copy's leaves in
   the near or the far mesh by how far the camera at (x, y, z) is from it, and is called whenever the camera moves. A faulty plant, or a spot that is not real numbers
   inside the ceilings, builds nothing and says why. */
function t3PlantCopies(a,spots,tag,at,d){
  const why=!Array.isArray(spots)||spots.length<1||spots.length>PLANTMAX.copies?"its spots are not a list of 1 to "+PLANTMAX.copies:
    (spots.find(s=>!s||typeof s!=="object"||![s.x,s.z,s.ry===undefined?0:s.ry].every(v=>typeof v==="number"&&Number.isFinite(v)&&Math.abs(v)<=PLANTMAX.reach))
      ?"a spot is not x, z and ry as real numbers no further than "+PLANTMAX.reach+" from 0":null);
  if(why){t3Note("plant copies "+(a&&typeof a.kind==="string"?a.kind.slice(0,40):"?"),why+", so nothing is built");return null;}
  a=plantWithDials(a,d,"plant copies "+(a&&typeof a.kind==="string"?a.kind.slice(0,40):"?"));if(!a)return null;
  const near=t3PlantMesh(a,tag,at,PLANTVIEW.near);if(!near)return null;
  const far=t3PlantMesh(a,tag,at,PLANTVIEW.far),g=new THREE.Group(),n=spots.length;
  const make=(src,name)=>{if(!src||!src.geometry.attributes.position.count)return null;
    const im=new THREE.InstancedMesh(src.geometry,src.material,n);im.count=0;im.frustumCulled=false; /* the copies stand far from the shape's own middle (the library says so today too; this keeps it so if the library changes) */
    im.userData={copies:name};g.add(im);return im;};
  const lv=m=>m.children.find(c=>c.userData&&c.userData.leaves);
  const M={prim:make(near,"primitives"),nearLeaf:make(lv(near),"near leaves"),farLeaf:make(lv(far),"far leaves")};
  far.material.dispose();T3.tintables.splice(T3.tintables.indexOf(far.material),1);far.geometry.dispose(); /* far's primitives are near's */
  const mats=spots.map(s=>new THREE.Matrix4().compose(new THREE.Vector3(s.x,0,s.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,s.ry||0,0,"YXZ")),new THREE.Vector3(1,1,1)));
  if(M.prim){mats.forEach((m4,i)=>M.prim.setMatrixAt(i,m4));M.prim.count=n;M.prim.instanceMatrix.needsUpdate=true;}
  g.userData={plantCopies:a.kind,n};g.t3Top=near.t3Top;
  g.t3Place=(cx,cy,cz)=>{let nn=0,nf=0;
    spots.forEach((s,i)=>{const isNear=Math.hypot(s.x-cx,cy,s.z-cz)<PLANTVIEW.farFrom,im=isNear?M.nearLeaf:M.farLeaf;
      if(im)im.setMatrixAt(isNear?nn:nf,mats[i]);if(isNear)nn++;else nf++;});
    [[M.nearLeaf,nn],[M.farLeaf,nf]].forEach(([im,c])=>{if(im){im.count=c;im.instanceMatrix.needsUpdate=true;}});
    return {near:nn,far:nf};};
  return g;}
/* ---- plant-builder:end ---- */
/* one tile of the floor pass, painted into ctx where the 2D cameras paint it (x*32, y*32): checker, speckle,
   walkable art, water, the darkening beside a solid and the pad under a shape. The single picture and every
   block of THE GROUND IN BLOCKS are both painted by this, so the two cannot drift apart. */
function t3GroundTile(w,x,y){
  const ch=flatG(w.rows[y][x]),sx=x*32,sy=y*32;   /* a tile a structure shuts is the floor it was (engine.js, grep "STRUCTURES STOOD IN A WORLD") */
  {const fp=FLOORC[world];ctx.fillStyle=tc(fp?((x+y)%2?fp[0]:fp[1]):((x+y)%2?C.floor:C.floorAlt));}
  ctx.fillRect(sx,sy,32,32);
  const hsh=(x*374761393+y*668265263+world.charCodeAt(0)*69069)>>>0;
  if((hsh&7)<2){ctx.globalAlpha=0.05;ctx.fillStyle="#000";ctx.fillRect(sx,sy,32,32);ctx.globalAlpha=1;}
  const gch=flatG(w.grid[y][x]),m=TILES[gch];
  const water=m&&m.kind==="water";
  if(!SOLID.has(gch)||water){
    if(!DOORSET.has(ch)&&!stands(ch)){const tf=TILEDRAW[ch]||(water?TILEDRAW[gch]:null);
      if(tf)tf({sx,sy,x,y,canopy:()=>{}});} /* a `stand` tile is drawn standing, not baked into the floor */
    if(typeof petalSpill==="function")petalSpill(w,x,y,sx,sy); /* petals off the bridge, onto water and floor */
    /* CONTACT SHADOW. Both 2D cameras darken the floor in front of a solid; the 3D ground
       never looked at its neighbours, so every building in the city met the pavement on a
       hard bright line and read as pasted on. Ambient light does not reach into the corner
       where a wall meets the ground — that gradient is most of what says "this thing is
       standing here". Baked into a texture already being built, so it costs no draw call. */
    const dark=(dx,dy)=>{
      const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w.W||ny>=w.H)return;
      if(!SOLID.has(flatG(w.grid[ny][nx])))return;   /* no shadow from a pier not stood yet */
      const D=9;                                   /* how far the darkness reaches from the wall */
      /* run the gradient FROM the shared edge outward, so it is darkest in the corner */
      const ex=dx>0?sx+32:sx, ey=dy>0?sy+32:sy;
      const g2=ctx.createLinearGradient(ex,ey,ex+dx*-D,ey+dy*-D);
      g2.addColorStop(0,"rgba(15,12,20,.26)");g2.addColorStop(1,"rgba(15,12,20,0)");
      ctx.fillStyle=g2;
      ctx.fillRect(dx>0?sx+32-D:sx, dy>0?sy+32-D:sy, dx?D:32, dy?D:32);};
    dark(0,-1);dark(0,1);dark(-1,0);dark(1,0);   /* a wall on any side reaches onto this tile */
  }
  /* THE PAD (Pili, 2026-09-21, crew iteration 11): the gradient above darkened a tile from its solid
     neighbours and never a solid tile's OWN floor, so an object smaller than its tile — a pot, a cone,
     a plant, a shelf, a bed — stood on a bright square with darkness all round it. An object darkens
     the ground it stands on. A soft radial under any tile that carries a `mesh` view, solid or stand:
     hidden under a full-tile box, visible round anything smaller. A RULE: both games, no seam. */
  if(!water&&(typeof tileView==="function")&&(tileView(gch,"mesh")||tileView(ch,"mesh"))){
    const g3=ctx.createRadialGradient(sx+16,sy+16,3,sx+16,sy+16,17);
    g3.addColorStop(0,"rgba(15,12,20,.34)");g3.addColorStop(1,"rgba(15,12,20,0)");
    ctx.fillStyle=g3;ctx.fillRect(sx,sy,32,32);}
  if(wellDepth(w,x,y)>0)ctx.clearRect(sx,sy,32,32); /* the well is a HOLE in the floor: the sunken steps stand in it (#62) */
}
/* the floor of tiles x0..x1, y0..y1 (the end ones not included) as one canvas at factor K, with `spill` tiles of the
   neighbours round it painted first in the same order the whole floor is, so what reaches over the edge is there */
function t3GroundBake(w,x0,y0,x1,y1,K,spill){
  const gc=document.createElement("canvas");gc.width=(x1-x0)*32*K;gc.height=(y1-y0)*32*K;
  const old=ctx;ctx=gc.getContext("2d");ctx.setTransform(K,0,0,K,x0?-x0*32*K:0,y0?-y0*32*K:0);
  try{
    for(let y=Math.max(0,y0-spill);y<Math.min(w.H,y1+spill);y++)for(let x=Math.max(0,x0-spill);x<Math.min(w.W,x1+spill);x++)t3GroundTile(w,x,y);
  }finally{ctx=old;}
  return gc;}
/* uw: the part of the picture the plane wears, [left, right, top, bottom] as shares of it; none, all of it */
const t3GroundMesh=(gc,wd,ht,cx,cz,uw)=>{const geo=new THREE.PlaneGeometry(wd,ht);
  if(uw){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uw[0]+(uw[1]-uw[0])*uv.getX(i),1-(uw[2]+(uw[3]-uw[2])*(1-uv.getY(i))));}
  const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:t3Tex(gc,true),alphaTest:0.5})); /* alphaTest: the cleared tiles are see-through, the rest untouched */
  m.rotation.x=-Math.PI/2;m.position.set(cx,0,cz);return m;};
/* the blocks of a world baked in blocks: those within GROUNDNEAR of (hx,hz) built, those past GROUNDFAR freed.
   `all`: build every near one now (the world being built); otherwise one a frame, the nearest first. */
function t3GroundNear(grp,hx,hz,all){
  const G=grp&&grp.userData&&grp.userData.blocks;if(!G||G.world!==world)return;
  const w=CW(),B=GROUNDBLOCK,nx=Math.ceil(w.W/B),ny=Math.ceil(w.H/B),want=[];
  const far=(x0,y0,x1,y1)=>Math.hypot(Math.max(x0-hx,0,hx-x1),Math.max(y0-hz,0,hz-y1));
  for(let by=0;by<ny;by++)for(let bx=0;bx<nx;bx++){
    const x0=bx*B,y0=by*B,x1=Math.min(w.W,x0+B),y1=Math.min(w.H,y0+B),d=far(x0,y0,x1,y1),k=bx+","+by,m=G.at.get(k);
    if(m&&d>GROUNDFAR){grp.remove(m);t3Dispose(m);G.at.delete(k);}
    else if(!m&&d<GROUNDNEAR)want.push({k,bx,by,x0,y0,x1,y1,d});}
  want.sort((a,b)=>a.d-b.d);
  (all?want:want.slice(0,1)).forEach(b=>{
    /* the picture carries a border of GROUNDSPILL tiles of its neighbours that the plane does not wear: where the camera
       looks along the floor its texture is read a little either side of a point (the pyramid, the anisotropy), and at a
       block's edge that must read the neighbour's floor, as the single picture does, and not the edge pixel again */
    const g=GROUNDSPILL,t=[Math.max(0,b.x0-g),Math.max(0,b.y0-g),Math.min(w.W,b.x1+g),Math.min(w.H,b.y1+g)],tw=t[2]-t[0],th=t[3]-t[1];
    const m=t3GroundMesh(t3GroundBake(w,t[0],t[1],t[2],t[3],G.K,g),b.x1-b.x0,b.y1-b.y0,(b.x0+b.x1)/2,(b.y0+b.y1)/2,
      [(b.x0-t[0])/tw,(b.x1-t[0])/tw,(b.y0-t[1])/th,(b.y1-t[1])/th]);
    m.userData={ground:true,block:[b.bx,b.by],tiles:t};grp.add(m);G.at.set(b.k,m);});
}
/* THE BUILDINGS FROM OUTLINES (engine.js, grep "BUILDINGS FROM OUTLINES"): ONE MESH A BUILDING, from its shape, not from its
   tiles. A wall is a quad on each edge of the ring, from the floor to `h`, facing out; the roof is the ring itself
   (THREE.ShapeGeometry) at `h`, facing up. Vertex colours, one Lambert material each, in T3.tintables so the time of day
   reaches it as it reaches every mesh; the foot of each wall a shade darker, so it stands on the floor. Its tag carries no
   tile (it stands on many), only which outline it is: the cutaway asks the shape (t3Near), the height of a tile asks the
   outline (t3TileTop), and a tap on it (t3Pick) hands back an object with no x and y, which every reader of a tap already
   treats as no tile of its own. A world with no outline stands nothing here. Outside the shape builder's sentinels on purpose:
   test/prims.js holds those lines byte for byte, and this reads the world.
   A ROOF (mq-v329, engine.js grep "ROOFS (mq-v329") is part of the same one mesh, in the same material, so it costs no draw of
   its own; each face carries the normal of its own slope, so the light falls on each slope as it falls on a wall. A flat roof
   keeps the top at h and adds its low wall (t3Roof); a sloped one stands in place of the top. An outline with no roof is built
   exactly as before: test/lib/outlines.js builds it here and on the engine it replaced and holds the two byte for byte. */
const T3PARAPET=0.1;   /* how thick a flat roof's low wall is, in tiles */
/* the roof of outline `o`, its triangles handed to `tri` (t3Outlines's own), the top of its walls in `cw`. In triangles, for a
   ring of n corners: flat 6n (its low wall: outside, inside and top, on every side; or its ledge, mq-v357: top, underside and
   outer face, on every side); hip 6 (4 on a square, a point); gable 6
   (two slopes and two end walls; one that says its ends, mq-v358, the same six, from olGableTris); tower n (one from each side
   to the point). */
function t3Roof(o,tri,cw){const P=o.pts,n=P.length,h=o.h,r=o.roof,top=h+olRise(o);
  const cr=new THREE.Color(tc(r.c||(r.kind==="flat"?o.wall:o.cap)));
  /* a face lit by its own slope: its normal from its corners, turned away from `inn`, a point inside the building */
  const face=(a,b,c,col,inn)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    if(nx*((a[0]+b[0]+c[0])/3-inn[0])+ny*((a[1]+b[1]+c[1])/3-inn[1])+nz*((a[2]+b[2]+c[2])/3-inn[2])<0){nx=-nx;ny=-ny;nz=-nz;}
    tri(a,b,c,[nx,ny,nz],col,col,col);};
  if(r.kind==="flat"&&r.ledge)return t3Ledge(o,tri,cr);
  /* a roof in sections (mq-v359; engine.js, grep "A ROOF IN SECTIONS"): each section built as the roof of its kind on its own four
     corners (olSect), its end walls in the building's wall colour; where sections cross, their slopes pass through each other
     as a cross gable's do, and the flat top under them is the building's top at h, kept below */
  if(r.kind==="sections"){r.sections.forEach(s=>t3Roof(olSect(o,s),tri,cw));return;}
  if(r.kind==="flat"){const N=[],I=[];   /* each side's outward normal, and each corner moved in by the wall's thickness */
    for(let j=0;j<n;j++){const a=P[j],b=P[(j+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);let nx=dz/len,nz=-dx/len;
      if(outlineIn(P,(a[0]+b[0])/2+nx*0.01,(a[1]+b[1])/2+nz*0.01,true)){nx=-nx;nz=-nz;}N.push([nx,nz]);}
    for(let j=0;j<n;j++){const u=N[(j+n-1)%n],v=N[j],k=Math.min(4,1/(1+u[0]*v[0]+u[1]*v[1]));   /* the mitre, kept short at a sharp corner */
      I.push([P[j][0]-T3PARAPET*k*(u[0]+v[0]),P[j][1]-T3PARAPET*k*(u[1]+v[1])]);}
    for(let j=0;j<n;j++)t3WalkRuns(o,j,Math.hypot(P[(j+1)%n][0]-P[j][0],P[(j+1)%n][1]-P[j][1])).forEach(([u0,u1],k,runs)=>{const A=P[j],B=P[(j+1)%n],len=Math.hypot(B[0]-A[0],B[1]-A[1]),o3=[N[j][0],0,N[j][1]],i3=[-N[j][0],0,-N[j][1]];
      /* the whole side, or, beside a shop walked into, the stretches of it that are left, cut square where the shop stands */
      const at=u=>[A[0]+(B[0]-A[0])*u/len,A[1]+(B[1]-A[1])*u/len],inn=u=>{const p=at(u);return [p[0]-T3PARAPET*N[j][0],p[1]-T3PARAPET*N[j][1]];};
      const a=u0===0?A:at(u0),b=u1===len?B:at(u1),ia=u0===0?I[j]:inn(u0),ib=u1===len?I[(j+1)%n]:inn(u1);
      tri([a[0],h,a[1]],[b[0],h,b[1]],[b[0],top,b[1]],o3,cr,cr,cr);tri([a[0],h,a[1]],[b[0],top,b[1]],[a[0],top,a[1]],o3,cr,cr,cr);
      tri([ia[0],h,ia[1]],[ib[0],h,ib[1]],[ib[0],top,ib[1]],i3,cr,cr,cr);tri([ia[0],h,ia[1]],[ib[0],top,ib[1]],[ia[0],top,ia[1]],i3,cr,cr,cr);
      tri([a[0],top,a[1]],[b[0],top,b[1]],[ib[0],top,ib[1]],[0,1,0],cr,cr,cr);tri([a[0],top,a[1]],[ib[0],top,ib[1]],[ia[0],top,ia[1]],[0,1,0],cr,cr,cr);});
    return;}
  /* a gable that says its ends (mq-v358): its own triangles (engine.js, olGableTris), the slopes in the roof's colour and the
     end walls in the wall's, each turned away from the middle of its ridge at h: a point every slope and every end wall faces
     away from, on any four corners that turn the same way */
  if(r.kind==="gable"&&r.ends!==undefined){const G=olGableTris(o),inn=[(P[0][0]+P[1][0]+P[2][0]+P[3][0])/4,h,(P[0][1]+P[1][1]+P[2][1]+P[3][1])/4];
    G.slopes.forEach(t=>face(t[0],t[1],t[2],cr,inn));G.ends.forEach(t=>face(t[0],t[1],t[2],cw,inn));return;}
  if(r.kind==="tower"){const c=olMid(P),ap=[c[0],top,c[1]],inn=[c[0],h,c[1]];
    for(let j=0;j<n;j++){const a=P[j],b=P[(j+1)%n];face([a[0],h,a[1]],[b[0],h,b[1]],ap,cr,inn);}
    return;}
  /* hip and gable, on a rectangle: the ridge's two ends; a side rises to those of them as far from its line as its slope runs,
     and a gable's end wall to the one that stands on its line */
  const [x0,z0,x1,z1]=olBox(P),cx=(x0+x1)/2,cz=(z0+z1)/2,ha=(x1-x0)/2,hb=(z1-z0)/2,inn=[cx,h,cz];
  let R,m;
  if(r.kind==="gable"){R=r.along==="x"?[[x0,cz],[x1,cz]]:[[cx,z0],[cx,z1]];m=r.along==="x"?hb:ha;}
  else{m=Math.min(ha,hb);R=ha>=hb?[[x0+m,cz],[x1-m,cz]]:[[cx,z0+m],[cx,z1-m]];if(ha===hb)R=[R[0]];}
  const C=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],lift=p=>[p[0],top,p[1]];
  for(let j=0;j<4;j++){const A=C[j],B=C[(j+1)%4],along=A[1]===B[1],off=q=>along?Math.abs(q[1]-A[1]):Math.abs(q[0]-A[0]);
    const T=R.filter(q=>Math.abs(off(q)-m)<1e-9),E=R.filter(q=>off(q)<1e-9),a3=[A[0],h,A[1]],b3=[B[0],h,B[1]];
    if(E.length===1)face(a3,b3,lift(E[0]),cw,inn);   /* a gable's end wall (asked first: its far ridge end may lie at m too) */
    else if(T.length===2){const d=q=>along?Math.abs(q[0]-B[0]):Math.abs(q[1]-B[1]),[tb,ta]=d(T[0])<=d(T[1])?T:[T[1],T[0]];
      face(a3,b3,lift(tb),cr,inn);face(a3,lift(tb),lift(ta),cr,inn);}
    else if(T.length===1)face(a3,b3,lift(T[0]),cr,inn);}}
/* A FLAT ROOF'S LEDGE (mq-v357; engine.js grep "OLLEDGE"): in place of the low wall, a slab round the whole edge, its top at h,
   sticking out r.ledge.out beyond every side and r.ledge.thick deep. Each corner is moved out along its mitre, kept short at a
   sharp corner as the low wall's is moved in. Six triangles a side, as the low wall costs: its top (facing up), its underside
   (facing down, at h less its depth) and its outer face (facing out from that side), in the roof's colour. */
function t3Ledge(o,tri,cr){const P=o.pts,n=P.length,h=o.h,out=o.roof.ledge.out,lo=h-o.roof.ledge.thick,N=[],O=[];
  for(let j=0;j<n;j++){const a=P[j],b=P[(j+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);let nx=dz/len,nz=-dx/len;
    if(outlineIn(P,(a[0]+b[0])/2+nx*0.01,(a[1]+b[1])/2+nz*0.01,true)){nx=-nx;nz=-nz;}N.push([nx,nz]);}
  for(let j=0;j<n;j++){const u=N[(j+n-1)%n],v=N[j],k=Math.min(4,1/(1+u[0]*v[0]+u[1]*v[1]));   /* the mitre, as the low wall's */
    O.push([P[j][0]+out*k*(u[0]+v[0]),P[j][1]+out*k*(u[1]+v[1])]);}
  /* two triangles; tri winds each to face the way its normal points */
  const quad=(A,B,C,D,nm)=>{tri(A,B,C,nm,cr,cr,cr);tri(A,C,D,nm,cr,cr,cr);};
  for(let j=0;j<n;j++){const a=P[j],b=P[(j+1)%n],oa=O[j],ob=O[(j+1)%n],o3=[N[j][0],0,N[j][1]];
    quad([a[0],h,a[1]],[b[0],h,b[1]],[ob[0],h,ob[1]],[oa[0],h,oa[1]],[0,1,0]);          /* its top */
    quad([a[0],lo,a[1]],[b[0],lo,b[1]],[ob[0],lo,ob[1]],[oa[0],lo,oa[1]],[0,-1,0]);     /* its underside */
    quad([oa[0],lo,oa[1]],[ob[0],lo,ob[1]],[ob[0],h,ob[1]],[oa[0],h,oa[1]],o3);}}         /* its outer face */
/* THE FRONTS (mq-v330; engine.js, grep "FRONTS (mq-v330"): each piece of a front is built by its kind (T3FRONT) as parts, the
   engine's own primitives, in a frame of its own: x along the side, the piece from -w/2 to w/2; z out from the wall, its face at
   nought; y up from the floor. The trim every front carries (t3FrontTrim) is built in the same frame, at its place along the
   side. Each is then turned to face out from its side and set where it stands, and the whole front is baked by the shape
   builder's bake (t3BakeParts) into the building's one mesh, in the same material: a front costs no draw of its own, the
   cutaway's glass takes it with its building, and an outline that says no fronts is built exactly as before. A round arch is a
   ring of half a turn (a torus, `arc` π) for its moulding, and a half disc for its opening: a half ring as thick as its own
   radius, pressed flat (sz), so nothing of it hangs below the line the arch springs from. Every number below is in tiles. */
const T3F=Object.freeze({pane:"#26323A",dark:"#1E1A17",lamp:"#2B2B2B",glow:"#F3D37A",iron:"#1F1D1B",face:0.024,pillar:0.14,band:0.07,cornice:0.18});
/* THE TILE BAND (mq-v334; engine.js, grep "`tiles`"): a front that says `tiles` lays a slope of clay tiles along its wall, its
   low edge `drop` below the top of the wall (the eave), `deep` out from the wall and climbing `rise` back to it, ribbed every
   `rib` along it, with a cream band under it; the wall above the slope stands as the parapet. It stops at a gate, which stands
   on its own piers above the wall, and at a portal (mq-v335), which rises through it (TILESTOP), and goes on past each. An
   arch (below) springs low enough to clear it. */
const T3TILE=Object.freeze({drop:0.7,deep:0.42,rise:0.24,rib:0.3}),TILESTOP=Object.freeze(["gate","portal","shop"]);
/* (mq-v335) the pieces that stand on piers of their own, so no pillar of the trim stands against them, and the pieces no band
   crosses at the floor of the upper storey (t3FrontTrim); and a gate's crest, `rise` above the block's top (grep "crest") */
const T3OWNPIERS=Object.freeze(["gate","portal","shop"]),T3NOBAND=Object.freeze(["gate","fan","arch","niche","portal","shop"]),T3CREST=Object.freeze({rise:0.6,thick:0.1});
const t3Eave=(h,tiles)=>tiles?h-T3TILE.drop:h-0.2;   /* the height a front's tallest opening must stay under, tiles or none */
const t3HalfDisc=(r,x,y,z,c)=>({s:"torus",r:r/2,t:r/2,arc:Math.PI,x,y,z,sz:0.012/(r/2),c});   /* a flat half disc of radius r, its flat side at y */
const t3Arch=(r,x,y,z,c)=>({s:"torus",r,t:0.025,arc:Math.PI,x,y,z,c});                      /* the moulding round an arch of radius r */
/* the height of the band (the floor of the upper storey) on a building of height h */
const t3BandY=h=>Math.round(h*0.48*1000)/1000;
/* THE WINDOW DISPLAYS (the owner's confirmed goal of 2026-12-08; engine.js, grep "FRONTDISPLAY"): a bay that says `display`
   stands a shallow glass case out from its wall in place of its lower window, wider than that window, under a flatter arch.
   Inside: a lit back panel, a stage, a light bar, and the goods of its kind, set in cells across the case (one set a cell,
   about three quarters of a tile each). The panel and the bar are LIT: baked apart, in a material the night wash does not dim,
   so the window glows when the street goes dark. The glass is a second, see-through bake. Nothing of the building's inside is
   built: the case stands in front of the wall like every piece. Every goods set below is a SKELETON, simple shapes standing
   in for the drafts to come; each is written in a cell's own frame: x across it (-cw/2 to cw/2), y up from the stage, z out
   from the back panel (0) to the glass (dp), nothing taller than H. Every number is in tiles. The fourth argument is the cell's
   place in its case (0, 1, ...): a set takes its colours from it, and every other cell is drawn mirrored, so two cells of one
   window are siblings, not copies. Goods keep real proportions to each other (a dress form about five shoe-lengths tall), and,
   as a real window does, they are lifted to the eye on shelves, risers and stands rather than left on the floor. */
const T3DSP=Object.freeze({depth:0.22,sill:0.2,rise:0.2,cell:0.75,panel:"#F4E6CC",floor:"#6B3A2E",glass:"#D6E8EE",ga:0.18,bar:"#FFF4D6"});
const t3Lit=q=>Object.assign(q,{lit:1});
const T3DISPLAY=Object.freeze({
  /* clothes: a dress form in a fitted dress on a turned stand, and folded tops in stacks on a low table */
  clothes(cw,dp,H,k){const L=[],x=-cw*0.2,zc=dp*0.5,dress=["#C25B7A","#3E6B8A","#D9A441"][(k||0)%3],dk=shadeHex(dress,-0.22),iron="#3A3330";
    L.push({s:"cyl",rt:0.03,rb:0.05,h:0.012,x,y:0.006,z:zc,c:iron},{s:"cyl",r:0.006,h:H*0.42,x,y:H*0.21,z:zc,c:iron},
      {s:"cone",r:0.09,h:H*0.3,x,y:H*0.39,z:zc,c:dress,cb:dk},                       /* the skirt, flaring to its hem */
      {s:"torus",r:0.088,t:0.004,x,y:H*0.245,z:zc,rx:Math.PI/2,c:dk},                  /* the hem's turned edge */
      {s:"cyl",rt:0.036,rb:0.03,h:0.018,x,y:H*0.55,z:zc,c:shadeHex(dress,-0.35)},       /* a waist sash */
      {s:"cyl",rt:0.046,rb:0.032,h:H*0.16,x,y:H*0.64,z:zc,c:dress,cb:dk},               /* the bodice */
      {s:"sph",r:0.047,sy:0.45,x,y:H*0.72,z:zc,c:dress},                                /* the shoulders */
      {s:"cyl",r:0.012,h:0.03,x,y:H*0.75,z:zc,c:"#E8DCC8"},{s:"sph",r:0.014,x,y:H*0.79,z:zc,c:iron});
    [-1,1].forEach(k=>L.push({s:"cyl",rt:0.016,rb:0.02,h:0.05,x:x+k*0.05,y:H*0.69,z:zc,rz:k*0.5,c:dress}));  /* cap sleeves */
    const tx=cw*0.22,ty=H*0.26;
    L.push({s:"box",w:cw*0.34,h:0.016,d:dp*0.62,x:tx,y:ty,z:zc,c:"#8A5A3A",cb:"#6B4527"});
    [-1,1].forEach(k=>[-1,1].forEach(j=>L.push({s:"box",w:0.012,h:ty,d:0.012,x:tx+k*cw*0.14,y:ty/2,z:zc+j*dp*0.24,c:"#6B4527"})));
    [["#F2EDE4","#5E7FA0","#E8B23A","#F2EDE4"],["#2F4A6D","#C9C6BE","#7A2E3A"]].forEach((st,s)=>{const sx=tx+(s?0.06:-0.06),sz=zc+(s?0.01:-0.01);
      st.forEach((c2,i)=>{const y=ty+0.019+i*0.02,ox=((i*7+s*3)%3-1)*0.003;
        L.push({s:"box",w:0.1,h:0.018,d:0.08,x:sx+ox,y,z:sz,c:c2,cb:shadeHex(c2,-0.18)},
          {s:"box",w:0.1,h:0.003,d:0.002,x:sx+ox,y:y+0.002,z:sz+0.041,c:shadeHex(c2,-0.28)});});});  /* each fold's crease at the front */
    return L;},
  /* shoes: pairs on three glass shelves held by two uprights at the back, and on a cream riser on the floor, each shoe with its
     sole, heel, toe cap, collar and laces */
  shoes(cw,dp,H,k){const L=[],pal=[["#2F4A6D","#F2EDE4"],["#7A4A2A","#3A2A1E"],["#B5562F","#EDE3D3"],["#E8E4DA","#C9C6BE"],["#3A3A3A","#2A2420"]];
    const shoe=(x,y,z,up,sole,turn)=>{const s=Math.sin(turn),c=Math.cos(turn),at=(dx,dz)=>({x:x+dx*c+dz*s,z:z-dx*s+dz*c});
      const P=(o,dx,dz)=>Object.assign(o,at(dx,dz),{ry:turn});
      L.push(P({s:"box",w:0.036,h:0.008,d:0.084,y:y+0.004,c:sole},0,0),                                  /* the sole */
        P({s:"box",w:0.034,h:0.016,d:0.05,y:y+0.016,c:up,cb:shadeHex(up,-0.25)},0,-0.012),                 /* the quarter */
        P({s:"sph",r:0.019,sx:0.95,sy:0.6,sz:1.3,y:y+0.014,c:up,cb:shadeHex(up,-0.25)},0,0.024),           /* the toe */
        P({s:"box",w:0.032,h:0.024,d:0.014,y:y+0.024,c:shadeHex(up,-0.12)},0,-0.032),                      /* the heel counter */
        P({s:"box",w:0.026,h:0.004,d:0.016,y:y+0.03,c:shadeHex(up,-0.4)},0,-0.016));                       /* the collar's opening */
      [0,1,2].forEach(i=>L.push(P({s:"box",w:0.02,h:0.002,d:0.002,y:y+0.026-i*0.002,c:"#F4EFE6"},0,-0.002+i*0.008)));};  /* laces */
    const pair=(x,y,z,n,t0)=>{const[up,so]=pal[n%pal.length];shoe(x-0.022,y,z,up,so,t0-0.06);shoe(x+0.022,y,z,up,so,t0+0.1);};
    const zs=dp*0.34,sd=dp*0.55,chrome="#C9CCCC";
    [-1,1].forEach(j=>L.push({s:"cyl",r:0.006,h:H*0.86,x:j*cw*0.4,y:H*0.43,z:0.012,c:chrome}));
    [0.3,0.56,0.82].forEach((f,i)=>{const y=H*f;
      L.push({s:"box",w:cw*0.84,h:0.008,d:sd,x:0,y,z:zs,c:"#E4EEF0",a:0.55});
      [-1,1].forEach(j=>L.push({s:"box",w:0.01,h:0.012,d:sd*0.9,x:j*cw*0.4,y:y-0.01,z:zs,c:chrome}));
      [-0.2,0.2].forEach((u,m)=>pair(u*cw,y+0.004,zs+0.01,(k||0)+i*2+m,(m?0.25:-0.2)));});
    L.push({s:"box",w:cw*0.7,h:0.05,d:dp*0.3,x:0,y:0.025,z:dp*0.78,c:"#EDE3D3",cb:"#D2C6B2"});
    pair(-cw*0.12,0.05,dp*0.78,(k||0)+6,0.35);
    return L;},
  /* sportswear: a shirt on a hanger, a running shoe on a clear block, and a ball on a ring stand */
  sport(cw,dp,H,k){const L=[],zc=dp*0.5,shirt=["#2E7D6B","#2F4A6D","#B5562F"][(k||0)%3],dk=shadeHex(shirt,-0.22);
    const hx=-cw*0.22,hy=H*0.78;
    L.push({s:"cyl",r:0.004,h:0.03,x:hx,y:hy+0.015,z:zc,c:"#9A9A96"},{s:"torus",r:0.008,t:0.0025,arc:Math.PI*1.2,x:hx,y:hy+0.032,z:zc,c:"#9A9A96"},   /* the hook */
      {s:"box",w:0.15,h:0.006,d:0.008,x:hx,y:hy,z:zc,c:"#B8A58A"},
      {s:"box",w:0.12,h:H*0.36,d:0.02,x:hx,y:hy-H*0.18-0.01,z:zc,c:shirt,cb:dk},                                    /* the body */
      {s:"box",w:0.04,h:0.008,d:0.022,x:hx,y:hy-0.008,z:zc,c:shadeHex(shirt,-0.35)},                                  /* the collar */
      {s:"box",w:0.12,h:0.012,d:0.021,x:hx,y:hy-H*0.36,z:zc,c:"#F2EDE4"},                                             /* a contrasting hem band */
      {s:"box",w:0.012,h:H*0.3,d:0.021,x:hx-0.035,y:hy-H*0.16,z:zc+0.001,c:"#F2EDE4"});                                /* a side stripe */
    [-1,1].forEach(k=>L.push({s:"box",w:0.05,h:0.07,d:0.018,x:hx+k*0.078,y:hy-0.04,z:zc,rz:k*0.55,c:shirt,cb:dk}));     /* the sleeves */
    const bx=cw*0.02,by=H*0.16;
    L.push({s:"box",w:0.1,h:by,d:0.08,x:bx,y:by/2,z:zc,c:"#E4EEF0",a:0.55});                                           /* the clear block */
    const up="#E8E4DA",acc="#D84A5B";
    L.push({s:"box",w:0.038,h:0.014,d:0.09,x:bx,y:by+0.007,z:zc,c:"#F7F5F0",cb:"#C9C6BE"},                             /* the thick sole */
      {s:"box",w:0.036,h:0.002,d:0.09,x:bx,y:by+0.001,z:zc,c:acc},                                                    /* the tread */
      {s:"box",w:0.034,h:0.02,d:0.05,x:bx,y:by+0.024,z:zc-0.014,c:up,cb:shadeHex(up,-0.2)},
      {s:"sph",r:0.019,sx:0.95,sy:0.65,sz:1.35,x:bx,y:by+0.02,z:zc+0.024,c:up,cb:shadeHex(up,-0.2)},
      {s:"box",w:0.036,h:0.014,d:0.028,x:bx,y:by+0.024,z:zc-0.002,c:acc},                                             /* a colour panel, no mark */
      {s:"box",w:0.01,h:0.02,d:0.008,x:bx,y:by+0.042,z:zc-0.04,c:acc});                                               /* the heel tab */
    const rx=cw*0.28,ry=H*0.12,r=0.05;
    L.push({s:"cyl",rt:0.03,rb:0.036,h:ry,x:rx,y:ry/2,z:zc,c:"#3A3A3A"},{s:"torus",r:0.03,t:0.005,x:rx,y:ry,z:zc,rx:Math.PI/2,c:"#9A9A96"},
      {s:"sph",r,x:rx,y:ry+r-0.004,z:zc,c:"#E07A2E",cb:"#B4561C"});
    [[0,0],[Math.PI/2,0],[0,Math.PI/2]].forEach(([a,b])=>L.push({s:"torus",r:r*1.005,t:0.0022,x:rx,y:ry+r-0.004,z:zc,rx:a,ry:b,c:"#2A2420"}));  /* the ball's seams */
    return L;},
  /* bags and luggage: a structured handbag on a plinth, and a small hard-shell suitcase with its handle up */
  bags(cw,dp,H,k){const L=[],zc=dp*0.5,ph=H*0.4,bag=["#7A2E3A","#3A2A1E","#C9A27A"][(k||0)%3],dk=shadeHex(bag,-0.25),gold="#D8B25A",bx=-cw*0.2;
    L.push({s:"cyl",rt:0.06,rb:0.07,h:ph,x:bx,y:ph/2,z:zc,c:"#EDE3D3",cb:"#C9BFAE"},{s:"cyl",r:0.064,h:0.006,x:bx,y:ph+0.003,z:zc,c:"#D8CDB8"},
      {s:"box",w:0.13,h:0.08,d:0.05,x:bx,y:ph+0.046,z:zc,c:bag,cb:dk},                                                 /* the body */
      {s:"box",w:0.134,h:0.034,d:0.052,x:bx,y:ph+0.073,z:zc+0.001,c:shadeHex(bag,-0.1)},                               /* the flap */
      {s:"box",w:0.13,h:0.002,d:0.002,x:bx,y:ph+0.056,z:zc+0.027,c:shadeHex(bag,-0.4)},                                /* the flap's stitched edge */
      {s:"box",w:0.022,h:0.014,d:0.006,x:bx,y:ph+0.058,z:zc+0.027,c:gold},                                             /* the clasp */
      {s:"torus",r:0.038,t:0.005,arc:Math.PI,x:bx,y:ph+0.088,z:zc,c:dk});                                              /* the handle */
    [-1,1].forEach(k=>L.push({s:"sph",r:0.005,x:bx+k*0.038,y:ph+0.089,z:zc,c:gold}));                                   /* the handle's rings */
    const sx=cw*0.2,sw=0.17,sh=H*0.55,sd=0.08,sc=["#4A6E8A","#8A3A3A","#5E6B5A"][(k||0)%3],sdk=shadeHex(sc,-0.25),w0=0.014;
    L.push({s:"box",w:sw,h:sh,d:sd,x:sx,y:w0+sh/2,z:zc,c:sc,cb:sdk});
    [-0.045,0,0.045].forEach(dx=>L.push({s:"box",w:0.012,h:sh-0.02,d:0.003,x:sx+dx,y:w0+sh/2,z:zc+sd/2+0.001,c:shadeHex(sc,0.12)}));  /* the shell's ribs */
    L.push({s:"box",w:sw+0.002,h:0.004,d:sd+0.002,x:sx,y:w0+sh*0.52,z:zc,c:"#2A2A2A"});                               /* the zip line */
    [-1,1].forEach(k=>{L.push({s:"cyl",r:0.0045,h:0.12,x:sx+k*0.035,y:w0+sh+0.06,z:zc-sd*0.3,c:"#9A9A96"},             /* the pulled-up handle */
      {s:"cyl",r:0.012,h:0.01,x:sx+k*0.06,y:0.012,z:zc+sd*0.3,rz:Math.PI/2,c:"#2A2A2A"},{s:"cyl",r:0.012,h:0.01,x:sx+k*0.06,y:0.012,z:zc-sd*0.3,rz:Math.PI/2,c:"#2A2A2A"});});
    L.push({s:"box",w:0.085,h:0.014,d:0.014,x:sx,y:w0+sh+0.12,z:zc-sd*0.3,c:"#2A2A2A"},{s:"box",w:0.05,h:0.01,d:0.012,x:sx,y:w0+sh+0.006,z:zc,c:"#2A2A2A"});
    return L;},
  /* jewellery: two velvet busts wearing necklaces, and a tray of rings, each under its own small light */
  jewellery(cw,dp,H,k){const L=[],zc=dp*0.5,vel="#2B2440",vdk=shadeHex(vel,-0.3),gold="#D8B25A",silver="#D7D7D2",gems=["#3E8ED0","#C2304A","#3FA36B","#F2EDE4"];
    [[-0.3,H*0.58,gold],[0.02,H*0.72,silver]].forEach(([u,h,m],i)=>{const x=u*cw;
      L.push({s:"cyl",rt:0.02,rb:0.03,h:0.012,x,y:0.006,z:zc,c:vdk},{s:"cyl",r:0.008,h:h-0.07,x,y:(h-0.07)/2,z:zc,c:vdk},
        {s:"cone",r:0.055,h:0.055,x,y:h-0.04,z:zc,rx:Math.PI,c:vel,cb:vdk,sz:0.55},                                   /* the chest */
        {s:"cyl",rt:0.013,rb:0.016,h:0.04,x,y:h,z:zc,c:vel});                                                          /* the neck */
      L.push({s:"torus",r:0.022,t:0.0018,x,y:h-0.016,z:zc+0.006,rx:Math.PI/2+0.55,c:m},
        {s:"sph",r:0.007,x,y:h-0.036,z:zc+0.022,c:gems[i]},{s:"torus",r:0.0075,t:0.0012,x,y:h-0.036,z:zc+0.022,c:m});
      [-1,1].forEach(k=>L.push({s:"sph",r:0.002,x:x+k*0.012,y:h-0.025,z:zc+0.016,c:m}));});
    const tx=cw*0.28,ty=H*0.4;
    L.push({s:"cyl",r:0.012,h:ty,x:tx,y:ty/2,z:zc,c:vdk},{s:"box",w:0.13,h:0.014,d:0.09,x:tx,y:ty+0.007,z:zc,rx:-0.2,c:vel,cb:vdk},
      {s:"box",w:0.136,h:0.006,d:0.096,x:tx,y:ty+0.001,z:zc,rx:-0.2,c:gold});
    for(let r=0;r<2;r++)for(let k=0;k<4;k++){const x=tx-0.045+k*0.03,z=zc-0.02+r*0.04,y=ty+0.018+(0.02-r*0.04)*Math.tan(0.2);
      L.push({s:"torus",r:0.007,t:0.0016,x,y,z,c:(k+r)%2?gold:silver},{s:"sph",r:0.003,x,y:y+0.008,z,c:gems[(k+r*2)%4]});}
    L.push(t3Lit({s:"cyl",rt:0.01,rb:0.014,h:0.012,x:-cw*0.14,y:H*0.95,z:zc,c:"#FFF4D6"}),t3Lit({s:"cyl",rt:0.01,rb:0.014,h:0.012,x:tx,y:H*0.95,z:zc,c:"#FFF4D6"}));
    return L;},
  /* cafe and sweets: cups and saucers on a shelf, a plate of sugared churros, a tray of custard tarts and shell-topped
     sweet buns, and a blank chalkboard on an easel */
  cafe(cw,dp,H,k){const L=[],zc=dp*0.55,sy=H*0.42,wood="#8A5A3A",cup="#F2EDE4",cdk="#D8D2C6",sx=-cw*0.18;
    L.push({s:"box",w:cw*0.46,h:0.014,d:dp*0.42,x:sx,y:sy,z:dp*0.3,c:wood,cb:"#6B4527"});
    [-1,1].forEach(k=>L.push({s:"box",w:0.01,h:sy,d:dp*0.36,x:sx+k*cw*0.2,y:sy/2,z:dp*0.3,c:"#6B4527"}));
    [-0.12,0,0.12].forEach((u,i)=>{const x=sx+u*cw*0.9,z=dp*0.3;
      L.push({s:"cyl",r:0.026,h:0.004,x,y:sy+0.009,z,c:cup},{s:"cyl",rt:0.019,rb:0.014,h:0.028,x,y:sy+0.025,z,c:cup,cb:cdk},
        {s:"cyl",r:0.0165,h:0.002,x,y:sy+0.039,z,c:i===1?"#5A3A24":"#E2D6C0"},                                         /* coffee in one, the rest empty */
        {s:"torus",r:0.007,t:0.0022,x:x+0.02,y:sy+0.026,z,c:cup});});
    const py=H*0.14,px=-cw*0.1;
    L.push({s:"box",w:cw*0.62,h:py,d:dp*0.36,x:px,y:py/2,z:dp*0.74,c:"#EDE3D3",cb:"#D2C6B2"});                           /* the low riser */
    L.push({s:"cyl",r:0.05,h:0.005,x:px-0.1,y:py+0.003,z:dp*0.74,c:cup});
    [-0.02,0,0.02].forEach((dz,i)=>L.push({s:"cyl",r:0.008,h:0.1,x:px-0.1+(i-1)*0.004,y:py+0.012+i%2*0.008,z:dp*0.74+dz,rz:Math.PI/2,ry:0.2-i*0.2,c:"#C98E48",cb:"#9A6A30"}));
    [-1,0,1].forEach(i=>L.push({s:"sph",r:0.003,x:px-0.1+i*0.03,y:py+0.022,z:dp*0.74,c:"#FBF6EC"}));                    /* sugar */
    L.push({s:"box",w:0.12,h:0.006,d:0.07,x:px+0.05,y:py+0.003,z:dp*0.74,c:"#B8B8B2"});
    [[-0.04,-0.018],[0,-0.018],[0.04,-0.018]].forEach(([dx,dz])=>L.push({s:"cyl",rt:0.014,rb:0.012,h:0.01,x:px+0.05+dx,y:py+0.011,z:dp*0.74+dz,c:"#C98E48"},
      {s:"cyl",r:0.011,h:0.002,x:px+0.05+dx,y:py+0.016,z:dp*0.74+dz,c:"#F0C54A",cb:"#D99A2B"}));                          /* custard tarts */
    [[-0.03,0.018,"#F3E2C6"],[0.02,0.018,"#E9A9B5"]].forEach(([dx,dz,top])=>L.push({s:"sph",r:0.02,sy:0.55,x:px+0.05+dx,y:py+0.014,z:dp*0.74+dz,c:"#D9A45B",cb:"#B07A3A"},
      {s:"sph",r:0.018,sy:0.32,x:px+0.05+dx,y:py+0.022,z:dp*0.74+dz,c:top}));                                              /* sweet buns with a sugar shell */
    const bx=cw*0.3,bh=H*0.62;
    L.push({s:"box",w:cw*0.26,h:bh,d:0.012,x:bx,y:bh/2+0.03,z:dp*0.4,rx:-0.12,c:wood},{s:"box",w:cw*0.22,h:bh-0.03,d:0.014,x:bx,y:bh/2+0.03,z:dp*0.4+0.002,rx:-0.12,c:"#24302B"},
      {s:"box",w:cw*0.22,h:0.008,d:0.02,x:bx,y:0.045,z:dp*0.42,c:wood});                                                  /* the chalk ledge */
    [-1,1].forEach(k=>L.push({s:"cyl",r:0.005,h:bh+0.04,x:bx+k*cw*0.1,y:(bh+0.04)/2,z:dp*0.32,rx:0.12,c:"#6B4527"}));
    return L;}});
const T3FRONT=Object.freeze({
  /* a round-arched window below the band, a framed window with two shutters above; an awning or a canopy, and lanterns */
  bay(p,c){const w=p.w,h=c.h,yb=c.yb,L=[],sd=!!p.display,ww=sd?Math.min(w-0.3,1.6):Math.min(0.55,w*0.5),ar=sd?Math.min(ww/2,T3DSP.rise):ww/2,
    y0=sd?T3DSP.sill:0.14,ys=yb-0.1-ar,uw=Math.min(0.4,w*0.38),u0=yb+0.14,u1=h-0.26,uh=u1-u0;
    if(sd)t3DisplayCase(L,p.display,ww,ar,y0,ys,c);
    else L.push({s:"box",w:ww,h:ys-y0,d:T3F.face,x:0,y:(y0+ys)/2,z:T3F.face/2,c:T3F.pane},t3HalfDisc(ww/2,0,ys,T3F.face/2,T3F.pane),
      t3Arch(ww/2+0.03,0,ys,0.03,c.trim),{s:"box",w:ww+0.1,h:0.035,d:0.07,x:0,y:y0-0.017,z:0.035,c:c.trim});
    L.push({s:"box",w:uw+0.08,h:uh+0.08,d:0.016,x:0,y:(u0+u1)/2,z:0.008,c:c.trim},{s:"box",w:uw,h:uh,d:T3F.face,x:0,y:(u0+u1)/2,z:0.016+T3F.face/2-0.008,c:T3F.pane});
    const sc=p.shutter||shadeHex(c.upper,-0.3);
    [-1,1].forEach(k=>L.push({s:"box",w:uw/2,h:uh,d:0.02,x:k*(uw/2+uw/4+0.05),y:(u0+u1)/2,z:0.012,c:sc,cb:shadeHex(sc,-0.15)}));
    const top=ys+ar+0.1;
    if(p.awn){const dp=0.34,tilt=0.45,cz=Math.cos(tilt)*dp,dy=Math.sin(tilt)*dp;
      L.push({s:"box",w:ww+0.18,h:0.02,d:dp,x:0,y:top+0.04-dy/2,z:cz/2,rx:tilt,c:p.awn},
        {s:"box",w:ww+0.18,h:0.07,d:0.012,x:0,y:top+0.04-dy-0.035,z:cz,c:shadeHex(p.awn,-0.2)});}
    else if(p.canopy){const dp=0.38,yc=top+0.06,dy=0.26,len=Math.hypot(dy,dp-0.02);
      L.push({s:"box",w:ww+0.22,h:0.025,d:dp,x:0,y:yc,z:dp/2,c:p.canopy});
      [-1,1].forEach(k=>L.push({s:"cyl",r:0.008,h:len,x:k*(ww/2+0.06),y:yc+dy/2,z:(dp-0.02)/2,rx:-Math.atan2(dp-0.02,dy),c:shadeHex(p.canopy,-0.35)}));}
    if(p.lamp)[-1,1].forEach(k=>{const x=sd?k*(ww/2+0.05):k*(ww/2+0.15),y=sd?ys+ar*0.6:ys+0.04;
      L.push({s:"box",w:0.03,h:0.03,d:0.08,x,y:y+0.06,z:0.04,c:T3F.lamp},{s:"cyl",rt:0.03,rb:0.02,h:0.03,x,y:y-0.045,z:0.09,c:T3F.lamp},
        {s:"sph",r:0.032,x,y,z:0.09,c:T3F.glow},{s:"cone",r:0.045,h:0.04,x,y:y+0.05,z:0.09,c:T3F.lamp});});
    return L;},
  /* the tall entrance block: two piers and a head, `lift` above the wall, a round arch from the floor as deep as the block */
  gate(p,c){const w=p.w,H=c.h+p.lift,D=0.3,bc=p.c||c.trim,wa=Math.min(w-0.6,w*0.62),pw=(w-wa)/2,ya=Math.min(c.h*0.55,H-0.25-wa/2),L=[];
    [-1,1].forEach(k=>L.push({s:"box",w:pw,h:H,d:D,x:k*(w/2-pw/2),y:H/2,z:D/2,c:bc,cb:shadeHex(bc,-0.12)},
      {s:"box",w:pw+0.04,h:0.06,d:D+0.04,x:k*(w/2-pw/2),y:ya-0.03,z:D/2+0.01,c:shadeHex(bc,0.12)}));   /* the piers, and the imposts the arch springs from */
    L.push({s:"box",w:wa,h:H-ya,d:D,x:0,y:ya+(H-ya)/2,z:D/2,c:bc},t3HalfDisc(wa/2,0,ya,D+0.006,T3F.dark),
      {s:"box",w:wa,h:ya,d:T3F.face,x:0,y:ya/2,z:T3F.face/2,c:T3F.dark},t3Arch(wa/2+0.04,0,ya,D+0.02,shadeHex(bc,0.12)),
      {s:"box",w:w+0.12,h:0.1,d:D+0.1,x:0,y:H-0.05,z:D/2+0.03,c:shadeHex(bc,0.12)},{s:"box",w:w+0.04,h:0.05,d:D+0.06,x:0,y:H-0.125,z:D/2+0.01,c:shadeHex(bc,0.06)});
    /* (mq-v335) its crest: an upright arched slab on the middle of the block's top, T3CREST.rise tall to the top of the block
       at its crown, in the front's trim (whatever the block's own colour): a flat disc turned to face out, its lower half
       inside the block and its upper half pressed to the crest's height, so its faces light flat from any side; a round rim
       as thick as the slab over the disc's edge; and a plinth at each foot */
    if(p.crest){const t=T3CREST.thick/2,R=Math.min(w/2-0.15,0.8),cr=T3CREST.rise-0.12,sy=cr/(R+t),lt=shadeHex(c.trim,0.08);
      L.push({s:"cyl",r:R,h:2*t,x:0,y:H,z:D/2,rx:Math.PI/2,sz:sy,c:c.trim},                                           /* the slab */
        Object.assign(t3Arch(R,0,H,D/2,lt),{t,sy}),                                                                  /* its rim */
        {s:"box",w:0.16,h:0.12,d:0.16,x:0,y:H+T3CREST.rise-0.06,z:D/2,c:lt});                                      /* the block at its crown */
      [-1,1].forEach(k=>L.push({s:"box",w:0.2,h:0.1,d:0.2,x:k*R,y:H+0.05,z:D/2,c:c.trim}));}                     /* the plinths */
    return L;},
  /* a tall arched window, its spokes fanned from the arch's centre, on two slim columns */
  fan(p,c){const w=p.w,h=c.h,ys=c.yb+0.05,fw=Math.max(0.3,Math.min(w*0.6,1.2,2*(h-0.22-ys))),r=fw/2,y0=0.14,L=[];
    L.push({s:"box",w:fw,h:ys-y0,d:T3F.face,x:0,y:(y0+ys)/2,z:T3F.face/2,c:T3F.pane},t3HalfDisc(r,0,ys,T3F.face/2,T3F.pane),t3Arch(r+0.03,0,ys,0.03,c.trim));
    [-1,1].forEach(k=>L.push({s:"cyl",r:0.03,h:ys-y0+0.02,x:k*(r+0.02),y:(y0+ys)/2,z:0.05,c:c.trim},{s:"box",w:0.08,h:0.04,d:0.08,x:k*(r+0.02),y:ys,z:0.05,c:c.trim}));
    for(let j=1;j<6;j++){const a=Math.PI*j/6;L.push({s:"box",w:r,h:0.018,d:0.02,x:Math.cos(a)*r/2,y:ys+Math.sin(a)*r/2,z:T3F.face+0.008,rz:a,c:c.trim});}
    L.push({s:"box",w:fw,h:0.025,d:0.02,x:0,y:ys,z:T3F.face+0.008,c:c.trim},{s:"box",w:fw+0.1,h:0.035,d:0.07,x:0,y:y0-0.017,z:0.035,c:c.trim});
    return L;},
  /* (mq-v334) one tall storey of shop front: a round arch to the floor, glass with thin bars below its spring, an iron fan in
     the arch (one ring and five spokes, kept light), a stucco surround with a keystone, a darker base, and a flat awning at the
     spring if it says one. The arch springs as high as it can and still clear the eave (t3Eave); where the piece is too wide
     for a round arch under it, the arch is pressed flatter rather than poking through. A display stands its glass case in place
     of the glass, as a bay's does, the fan still in the arch over it. */
  arch(p,c){const w=p.w,h=c.h,L=[],ww=Math.max(0.6,w-0.36),r=ww/2,top=c.eave-0.12,ys=Math.max(0.3,Math.min(h*0.55,top-r)),ar=Math.max(0.05,Math.min(r,top-ys)),
      sy=ar/r,y0=0.12,dk=shadeHex(c.upper,-0.2);
    L.push({s:"box",w:w,h:0.3,d:0.02,x:0,y:0.15,z:0.01,c:dk});                                                  /* the base */
    if(p.display)t3DisplayCase(L,p.display,ww-0.12,ar,T3DSP.sill,ys,c);
    else{L.push({s:"box",w:ww,h:ys-y0,d:T3F.face,x:0,y:(y0+ys)/2,z:T3F.face/2,c:T3F.pane,cb:shadeHex(T3F.pane,0.2)},
        Object.assign(t3HalfDisc(r,0,ys,T3F.face/2,T3F.pane),{sy}),
        Object.assign(t3Arch(r+0.05,0,ys,0.04,c.trim),{t:0.05,sy:(ar+0.05)/(r+0.05)}));
      [-1,0,1].forEach(k=>L.push({s:"box",w:0.03,h:ys-y0,d:0.03,x:k*ww/4,y:(y0+ys)/2,z:0.03,c:T3F.iron}));}   /* the bars */
    L.push({s:"box",w:ww,h:0.04,d:0.04,x:0,y:ys,z:0.035,c:T3F.iron},                                            /* the transom */
      Object.assign({s:"torus",r:r*0.5,t:0.014,arc:Math.PI,x:0,y:ys,z:0.035,c:T3F.iron},{sy}));                  /* the fan's ring */
    for(let j=1;j<6;j++){const a=Math.PI*j/6,ex=Math.cos(a)*r,ey=Math.sin(a)*ar,l=Math.hypot(ex,ey);
      L.push({s:"box",w:l,h:0.014,d:0.014,x:ex/2,y:ys+ey/2,z:0.035,rz:Math.atan2(ey,ex),c:T3F.iron});}          /* its spokes */
    L.push({s:"box",w:0.16,h:0.22,d:0.1,x:0,y:ys+ar+0.03,z:0.06,c:shadeHex(c.trim,0.05)});                     /* the keystone */
    if(p.awn){const dp=0.4,tilt=0.28,cz=Math.cos(tilt)*dp,dy=Math.sin(tilt)*dp;
      L.push({s:"box",w:ww+0.1,h:0.025,d:dp,x:0,y:ys+0.02-dy/2,z:cz/2,rx:tilt,c:p.awn},
        {s:"box",w:ww+0.1,h:0.08,d:0.012,x:0,y:ys+0.02-dy-0.04,z:cz,c:shadeHex(p.awn,-0.2)});}
    return L;},
  /* (mq-v335) a shallow blind arch in the wall, no door and no glass: its back a shade darker than the wall (or `c`), the hood
     of the arch darker still, a moulded arch and reveals in the trim round it, a sill on a corbel. Its crown stands a little
     under an arch's beside it, at most 2.6 times as tall as it is wide, on a sill at least 0.3 off the floor. */
  niche(p,c){const w=p.w,L=[],nw=Math.min(0.72,0.42+(w-1)*0.3),r=nw/2,top=c.eave-0.2,y0=Math.max(0.3,top-nw*2.6),ys=Math.max(y0+0.05,top-r),
      ar=Math.max(0.05,Math.min(r,top-ys)),sy=ar/r,bk=p.c||shadeHex(c.upper,-0.2),tr=c.trim;
    L.push({s:"box",w:nw,h:ys-y0,d:0.01,x:0,y:(y0+ys)/2,z:0.005,c:bk},Object.assign(t3HalfDisc(r,0,ys,0.006,shadeHex(bk,-0.15)),{sy}),   /* the back and its hood */
      Object.assign(t3Arch(r+0.04,0,ys,0.04,tr),{t:0.04,sy:(ar+0.04)/(r+0.04)}),                                                    /* the arch */
      {s:"box",w:nw+0.16,h:0.05,d:0.11,x:0,y:y0-0.025,z:0.055,c:tr},{s:"box",w:nw*0.5,h:0.1,d:0.07,x:0,y:y0-0.1,z:0.035,c:shadeHex(tr,-0.08)});   /* the sill, its corbel */
    [-1,1].forEach(k=>L.push({s:"box",w:0.05,h:ys-y0,d:0.07,x:k*(r+0.025),y:(y0+ys)/2,z:0.035,c:tr}));                          /* the reveals */
    return L;},
  /* (mq-v335) the way into a covered walkway: a tall round arch from the floor, dark beyond it, between two pilasters on plinths
     with an impost at the spring, the block over the arch as deep as they are, a moulding round the arch and a keystone that
     breaks into the cornice. Its crown stands at the eave a front without tiles has, under the cornice, so above any shop
     arch's (which stays under its eave), and the tile band stops either side of it (TILESTOP). The look only: the outline
     behind it stays solid. */
  portal(p,c){const w=p.w,h=c.h,L=[],PW=0.26,D=0.16,sc=p.c||c.trim,lt=shadeHex(sc,0.1),wa=w-2*PW,r=wa/2,pt=h-0.145,top=h-0.2,
      ys=Math.max(0.7,Math.min(h*0.62,top-r)),ar=Math.min(r,top-ys),sy=ar/r,kt=Math.min(h-0.1,ys+ar+0.3);
    [-1,1].forEach(k=>{const x=k*(w/2-PW/2),xo=k*0.02;                     /* the plinth and the impost stand out inward only */
      L.push({s:"box",w:PW,h:pt,d:D,x,y:pt/2,z:D/2,c:sc,cb:shadeHex(sc,-0.12)},                                   /* a pilaster */
        {s:"box",w:PW+0.04,h:0.18,d:D+0.04,x:x-xo,y:0.09,z:D/2+0.01,c:shadeHex(sc,-0.06)},                         /* its plinth */
        {s:"box",w:PW+0.06,h:0.07,d:D+0.05,x:x-xo*1.5,y:ys-0.035,z:D/2+0.015,c:lt});});                             /* its impost */
    L.push({s:"box",w:wa,h:pt-ys,d:D,x:0,y:(ys+pt)/2,z:D/2,c:sc},                                                     /* the block over the arch */
      Object.assign(t3HalfDisc(r,0,ys,D+0.006,T3F.dark),{sy}),{s:"box",w:wa,h:ys,d:T3F.face,x:0,y:ys/2,z:T3F.face/2,c:T3F.dark},   /* the dark beyond */
      Object.assign(t3Arch(r+0.03,0,ys,D+0.02,lt),{t:0.04,sy:(ar+0.03)/(r+0.03)}),                                  /* the moulding */
      {s:"box",w:0.22,h:kt-(ys+ar-0.04),d:0.22,x:0,y:(kt+ys+ar-0.04)/2,z:0.11,c:lt});                                /* the keystone */
    return L;},
  /* one whole shop with a wall, a roofline and a room of its own (grep "A SHOP OF ITS OWN") */
  shop(p,c){return t3Shop(p,c);},
  /* plain stucco: the wall itself, and the trim the front carries */
  wall(){return [];}});
/* A SHOP OF ITS OWN: one wide piece that is a whole shop, in a wall and under a roofline of its own: rough stucco on a stone
   foot, three wide openings under low arches set back in the thickness of the wall, dark metal frames, one of them the door
   with its two leaves standing open, a room behind the glass, raised letters, a hanging sign and a lantern, and a clay tile
   eave on timber rafters. The frame is every piece's: x along the side, z out from the wall, y up. */
const T3SHOP=Object.freeze({deep:0.3,room:1.9,end:0.42,pier:0.5,spring:1.72,crown:2.02,get over(){return SHOPFRONT.out-0.46;},get back(){return SHOPFRONT.roof;}});   /* the last two read as a shop is built, not as this file loads */
/* the holes a side's shops make in the building's own wall, [from, to, up to], along the side */
function t3ShopHoles(o,j){const out=[];(o.fronts||[]).forEach(f=>{if(f.edge!==j)return;let u=0;f.pieces.forEach(p=>{if(p.kind==="shop")out.push(p.walk?[u,u+p.w,o.h]:[u+0.2,u+p.w-0.2,T3SHOP.crown+0.1]);u+=p.w;});});return out;}
/* letters as strokes through points, on a grid 2.4 wide and 4 tall, each stroke round at its corners */
const T3ABC=(()=>{const arc=(cx,cy,rx,ry,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)];});
  /* the other capitals (mq-v400): drawn on the same grid with the same stroke, none of more points than O, each held to a picture of it by
     hand (test/lib/outlines.js, LETTERS). A capital with an accent has no shape, and a name that holds one is refused */
  const rest={B:[[[0,0],[0,4],[1.05,4]].concat(arc(1.05,3.05,0.95,0.95,90,-90,4).slice(1),[[0,2.1]]),[[1.05,2.1]].concat(arc(1.1,1.05,1.15,1.05,90,-90,4).slice(1),[[0,0]])],
    C:[arc(1.25,2,1.25,2,48,312,10)],D:[[[0,0],[0,4],[0.85,4]].concat(arc(0.85,2,1.45,2,90,-90,6).slice(1),[[0,0]])],E:[[[2,4],[0,4],[0,0],[2,0]],[[0,2.05],[1.7,2.05]]],F:[[[2,4],[0,4],[0,0]],[[0,2.05],[1.7,2.05]]],
    G:[arc(1.25,2,1.25,2,48,330,9).concat([[2.35,1.75],[1.35,1.75]])],H:[[[0,0],[0,4]],[[2.2,0],[2.2,4]],[[0,2.05],[2.2,2.05]]],I:[[[0,4],[1.5,4]],[[0.75,4],[0.75,0]],[[0,0],[1.5,0]]],
    J:[[[0.7,4],[1.9,4],[1.9,1.1]].concat(arc(0.95,1.1,0.95,1.1,0,-165,6).slice(1))],K:[[[0,0],[0,4]],[[2.1,4],[0,1.55]],[[0.7,2.35],[2.2,0]]],M:[[[0,0],[0,4],[1.3,1.4],[2.6,4],[2.6,0]]],
    Q:[arc(1.25,2,1.25,2,0,360,12),[[1.5,1.15],[2.5,0]]],R:[[[0,0],[0,4],[1.2,4]].concat(arc(1.2,2.95,1.05,1.05,90,-90,6).slice(1),[[0,1.9]]),[[1.1,1.9],[2.3,0]]],T:[[[0,4],[2.4,4]],[[1.2,4],[1.2,0]]],
    V:[[[0,4],[1.2,0],[2.4,4]]],W:[[[0,4],[0.62,0],[1.35,2.9],[2.08,0],[2.7,4]]],X:[[[0,0],[2.3,4]],[[0,4],[2.3,0]]],Y:[[[0,4],[1.2,1.9],[2.4,4]],[[1.2,1.9],[1.2,0]]],Z:[[[0,4],[2.2,4],[0,0],[2.2,0]]]};
  return Object.freeze({...rest,P:[[[0,0],[0,4]].concat([[1.2,4]],arc(1.2,2.9,1.1,1.1,90,-90,6).slice(1),[[0,1.8]])],A:[[[0,0],[1.2,4],[2.4,0]],[[0.42,1.25],[1.98,1.25]]],
    S:[arc(1.15,2.95,1.05,1.05,35,270,6).concat(arc(1.15,1.0,1.1,1.0,90,-145,6).slice(1))],O:[arc(1.25,2,1.25,2,0,360,14)],L:[[[0,4],[0,0],[1.8,0]]],
    U:[[[0,4],[0,1.15]].concat(arc(1.15,1.15,1.15,1.15,180,360,7).slice(1),[[2.3,4]])],N:[[[0,0],[0,4],[2.2,0],[2.2,4]]]});})();
const t3AbcWide=ch=>T3ABC[ch]?Math.max(...T3ABC[ch].map(S=>Math.max(...S.map(p=>p[0])))):2;   /* how wide a letter is, on its grid */
function t3Shop(p,c){const T=T3SHOP,W=p.w,D=T.deep,eave=c.h+SHOPFRONT.eave,wall=p.c||"#D8C6BA",clay=p.roof||"#B5583A",cream="#FBF0E0",stone="#9B958C",metal="#24272A",L=[],F=[],
    box=(x,y,z,w,h,d,col,more)=>{const q=Object.assign({s:"box",x,y,z,w,h,d,c:col},more||{});L.push(q);return q;},
    rnd=(i,k)=>{const v=Math.sin(i*127.1+k*311.7+W*17.3)*43758.5453;return v-Math.floor(v);};
  const ow=(W-2*T.end-2*T.pier)/3,opens=[0,1,2].map(i=>-W/2+T.end+ow/2+i*(ow+T.pier)),rise=T.crown-T.spring,arcY=(x,w)=>T.spring+rise*(1-Math.pow(2*x/w,2));
  /* ---- the wall: piers, and over each opening a low arch cut in it, in upright strips that share one face and one colour ---- */
  const px=[[-W/2,opens[0]-ow/2],[opens[0]+ow/2,opens[1]-ow/2],[opens[1]+ow/2,opens[2]-ow/2],[opens[2]+ow/2,W/2]];
  px.forEach(([a,b])=>box((a+b)/2,T.crown/2,D/2,b-a,T.crown,D,wall));
  box(0,(T.crown+eave)/2,D/2,W,eave-T.crown,D,wall);
  opens.forEach(x0=>{const n=18,s=ow/n;for(let i=0;i<n;i++){const x=-ow/2+s*(i+0.5),y=arcY(Math.abs(x)-s/2,ow);if(T.crown-y>0.002)box(x0+x,(y+T.crown)/2,D/2,s+0.012,T.crown-y+0.01,D-0.002,wall);}});
  /* the block of the shop behind its wall, over the building's own roof, so it is a building and not a board */
  box(0,(c.h+eave)/2-0.05,-T.back/2,W,eave-c.h+0.1,T.back,wall,{cb:shadeHex(wall,-0.08)});
  /* ---- rough stucco: trowel marks, a shade darker or lighter than the wall, thick where the wall is plain ---- */
  const clear=(x,y)=>y>T.crown+0.2||px.some(([a,b])=>x>a+0.12&&x<b-0.12&&y>0.55&&y<T.spring);
  for(let i=0;i<1500;i++){const x=(rnd(i,1)-0.5)*(W-0.1),y=0.5+rnd(i,2)*(eave-0.75);if(!clear(x,y))continue;
    const l=0.03+rnd(i,3)*0.05;box(x,y,D+0.001,l,0.009+rnd(i,4)*0.007,0.004,shadeHex(wall,rnd(i,5)<0.8?-0.07-rnd(i,6)*0.09:0.1),{rz:(rnd(i,7)-0.5)*2.4,skin:"out"});}
  /* ---- the shade the eave throws on the wall, in soft steps ---- */
  [[0.62,-0.05],[0.46,-0.11],[0.32,-0.18],[0.18,-0.27]].forEach(([d,k],i)=>box(0,eave-d/2,D+0.004+i*0.002,W,d,0.004,shadeHex(wall,k),{skin:"out"}));
  /* ---- the stone foot: two courses of blocks with their joints ---- */
  px.forEach(([a,b],i)=>{const w=b-a+0.06,x=(a+b)/2,h=0.46;box(x,h/2,D/2+0.02,w,h,D+0.04,shadeHex(stone,-0.3));
    [0,1].forEach(r=>{const n=r?2:1;for(let k=0;k<n;k++){const bw=w/n;box(x-w/2+bw*(k+0.5),h*(r+0.5)/2,D/2+0.03,bw-0.014,h/2-0.014,D+0.045,shadeHex(stone,(rnd(i*7+r*3+k,9)-0.5)*0.16),{cb:shadeHex(stone,-0.14)});}});
    box(x,h+0.02,D/2+0.03,w+0.03,0.04,D+0.06,shadeHex(stone,0.18));});
  /* ---- the openings: a cream moulding up each side and round the arch, a dark head, and the shopfront set back ---- */
  opens.forEach((x0,oi)=>{const m=0.13,n=12;
    [-1,1].forEach(k=>box(x0+k*(ow/2+m/2-0.02),(0.48+T.spring)/2,D+0.02,m,T.spring-0.48,0.05,cream,{cb:shadeHex(cream,-0.08)}));
    for(let i=0;i<n;i++){const xa=-ow/2-0.06+(ow+0.12)*i/n,xb=-ow/2-0.06+(ow+0.12)*(i+1)/n,ya=arcY(Math.min(Math.abs(xa),ow/2),ow)+0.05,yb=arcY(Math.min(Math.abs(xb),ow/2),ow)+0.05,l=Math.hypot(xb-xa,yb-ya);
      box(x0+(xa+xb)/2,(ya+yb)/2,D+0.02,l+0.02,m,0.05,cream,{rz:Math.atan2(yb-ya,xb-xa)});
      box(x0+(xa+xb)/2,(ya+yb)/2-m/2-0.012,D/2,l+0.02,0.02,D-0.02,shadeHex(wall,-0.42),{rz:Math.atan2(yb-ya,xb-xa)});}         /* the arch's underside, in shade */
    [-1,1].forEach(k=>box(x0+k*(ow/2-0.006),T.spring/2,D/2,0.012,T.spring,D-0.01,shadeHex(wall,-0.26)));                        /* and its sides */
    box(x0,0.012,D/2+0.02,ow,0.024,D+0.04,"#B9B0A2");                                                                          /* the sill you step over */
    const zf=0.05,ty=1.4,fr=(x,y,w,h)=>box(x,y,zf,w,h,0.05,metal),gl=(x,y,w,h,z)=>box(x,y,z===undefined?zf:z,w,h,0.006,"#22323A",{a:0.2});
    fr(x0,ty,ow,0.05);fr(x0,T.spring-0.03,ow,0.06);box(x0,(T.spring+T.crown)/2,zf-0.01,ow,T.crown-T.spring+0.04,0.03,"#2A2826");[-1,1].forEach(k=>fr(x0+k*(ow/2-0.025),T.spring/2,0.05,T.spring));
    const bars=oi===2?[-0.5,0.5]:[-ow/6,ow/6];bars.forEach(u=>fr(x0+u,T.spring/2,0.045,T.spring));gl(x0,(ty+T.spring)/2,ow,T.spring-ty);
    if(oi!==2){fr(x0,0.05,ow,0.1);gl(x0,(0.1+ty)/2,ow,ty-0.1);
      [[-0.32,0.5],[-0.2,0.28],[0.38,0.4]].forEach(([u,h2])=>box(x0+u,0.8,zf+0.006,0.05,h2*1.5,0.002,"#FFFFFF",{rz:-0.42,a:0.2}));}   /* the sky in the glass */
    else{const sw=ow/2-0.5;[-1,1].forEach(k=>{gl(x0+k*(0.5+sw/2),(0.1+ty)/2,sw,ty-0.1);fr(x0+k*(0.5+sw/2),0.05,sw,0.1);
        /* a leaf of the door, standing open on its outer edge */
        const a=k*1.15,lw=0.46,at=u=>[x0+k*0.48-k*Math.cos(a*k)*u,zf+0.03+Math.sin(a*k)*u],lp=(u,y,w,h,col,d,more)=>{const[X,Z]=at(u);box(X,y,Z,w,h,d||0.035,col,Object.assign({ry:k*Math.abs(a)},more||{}));};
        lp(0.025,ty/2,0.05,ty-0.04,metal);lp(lw-0.025,ty/2,0.05,ty-0.04,metal);lp(lw/2,0.09,lw,0.16,metal);lp(lw/2,ty-0.045,lw,0.05,metal);lp(lw/2,0.68,lw,0.035,metal);
        lp(lw/2,ty/2,lw-0.08,ty-0.2,"#22323A",0.006,{a:0.2});
        lp(lw-0.075,0.68,0.022,0.34,"#D9DADA",0.09);});}
  });
  /* ---- the room behind the glass: darker than the street, its lights on, shoes the size of a person's foot ---- */
  const R=T.room,rh=T.crown+0.06,rw=W-0.44,zb=-R;
  box(0,0.01,-R/2,rw,0.02,R,"#7B5B40");for(let i=0;i<9;i++)box(0,0.022,-R*(i+0.5)/9,rw,0.003,0.012,"#5E432E");
  box(0,rh/2,zb,rw,rh,0.03,"#A08B73",{cb:"#7D6A57"});[-1,1].forEach(k=>box(k*rw/2,rh/2,-R/2,0.03,rh,R,"#8A7763",{cb:"#6B5B4B"}));
  box(0,rh,-R/2,rw,0.03,R,"#4A433C");
  [-0.36,-0.12,0.12,0.36].forEach(u=>[-0.55,-1.3].forEach(z=>L.push(t3Lit({s:"box",x:u*rw,y:rh-0.03,z,w:0.9,h:0.025,d:0.07,c:"#FFF1CF"}))));
  /* ---- THE GOODS, what stands in the room and in the two windows: everything above and below is the shop's shell. A lighter
     shop, for a place that holds too many to load, is the shell and little here ---- */
  const goods=()=>{
  const pal=[["#8A4B2A","#E9DEC8"],["#2E3A4E","#F2EDE4"],["#B8432F","#F2EDE4"],["#D8B27A","#6B4527"],["#3A2A22","#1E1814"],["#E9E3D6","#B9573A"],["#5E6B4A","#E9DEC8"]];
  const shoe=(x,y,z,n,turn,k)=>{const[up,so]=pal[n%pal.length],s=Math.sin(turn),co=Math.cos(turn),P=(o2,dx,dz,dy)=>F.push(Object.assign(o2,{x:x+(dx*co+dz*s)*k,z:z+(dz*co-dx*s)*k,y:y+dy*k,ry:turn,fine:1}));
    P({s:"box",w:0.078*k,h:0.018*k,d:0.2*k,c:so},0,0,0.009);P({s:"box",w:0.072*k,h:0.05*k,d:0.11*k,c:up,cb:shadeHex(up,-0.2)},0,-0.04,0.043);
    P({s:"sph",r:0.04*k,sx:0.95,sy:0.75,sz:1.5,c:up,cb:shadeHex(up,-0.2)},0,0.04,0.03);P({s:"box",w:0.07*k,h:0.05*k,d:0.03*k,c:shadeHex(up,-0.15)},0,-0.08,0.075);
    P({s:"box",w:0.05*k,h:0.008*k,d:0.05*k,c:shadeHex(up,-0.45)},0,-0.045,0.071);};
  const pair=(x,y,z,n,t,k)=>{shoe(x-0.05*k,y,z,n,t-0.05,k);shoe(x+0.05*k,y,z,n,t+0.08,k);};
  const small=(x,y,z,n,t)=>{const[up,so]=pal[n%pal.length],s=Math.sin(t),co=Math.cos(t);[-0.05,0.05].forEach(o=>{const P=(w,h,d,dz,dy,c,m)=>box(x+o*co+dz*s,y+dy,z-o*s+dz*co,w,h,d,c,Object.assign({ry:t},m||{}));   /* a pair on a shelf, seen across the room */
    P(0.078,0.02,0.21,0,0.01,so);P(0.07,0.075,0.1,-0.045,0.057,up,{cb:shadeHex(up,-0.25)});P(0.074,0.04,0.105,0.045,0.036,up,{rx:0.22,cb:shadeHex(up,-0.2)});});};
  const boot=(x,y,z,n,t)=>{shoe(x,y,z,n,t,1);const up=pal[n%pal.length][0],s=Math.sin(t),co=Math.cos(t);F.push({s:"cyl",rt:0.05,rb:0.04,h:0.2,x:x-0.05*s,z:z-0.05*co,y:y+0.17,c:up,cb:shadeHex(up,-0.2),fine:1},{s:"torus",r:0.046,t:0.008,x:x-0.05*s,z:z-0.05*co,y:y+0.27,rx:Math.PI/2,c:shadeHex(up,-0.3),fine:1});};
  /* shelves of pairs along the back wall, each with its strip of light */
  [0.42,0.82,1.22,1.62].forEach((y,r)=>{box(0,y,zb+0.17,rw-0.5,0.025,0.3,"#C9A77C",{cb:"#8E6B45"});L.push(t3Lit({s:"box",x:0,y:y-0.02,z:zb+0.31,w:rw-0.6,h:0.01,d:0.012,c:"#FFE9BE"}));
    const n=Math.floor((rw-0.7)/0.34);for(let i=0;i<n;i++)if(rnd(i+r*31,11)<0.88)small(-(rw-0.7)/2+0.17+i*0.34,y+0.013,zb+0.2,Math.floor(rnd(i+r*17,12)*7),(rnd(i+r,13)-0.5)*0.3);});
  const tx=Math.min(opens[2]+0.55,rw/2-0.4);box(tx,0.36,-1.05,0.7,0.72,0.34,"#8E6B45",{cb:"#6B4F33"});box(tx,0.735,-1.05,0.76,0.035,0.4,"#E5DCCB");box(tx+0.07,0.82,-1.05,0.16,0.13,0.05,"#2A2D30",{rx:-0.3});   /* the till */
  box(0.1,0.2,-1.0,1.1,0.07,0.32,"#A5483A",{cb:"#7D3328"});[-0.45,0.65].forEach(x=>box(x,0.09,-1.0,0.05,0.18,0.28,"#3A332E"));                                                                    /* a bench to try them on */
  /* the middle window: a hanging picture of a shoe over a low stage of pairs */
  const mx=opens[1];box(mx,0.14,-0.24,ow-0.16,0.24,0.42,"#E9DFCB",{cb:"#C9BCA3"});box(mx+0.05,0.33,-0.33,1.2,0.14,0.24,"#C98F54",{cb:"#A06B3A"});
  const fits=(u,r)=>Math.abs(u)+r<ow/2-0.08;   /* in a narrow shop, what would stand past the end of its stage is left out */
  [-0.82,-0.6].forEach((u,i)=>{if(fits(u,0.1))pair(mx+u,0.26,-0.14,i*2+1,0.35,1);});[0.74,0.92].forEach((u,i)=>{if(fits(u,0.05))boot(mx+u,0.26,-0.2,4-i*4,-0.3);});[-0.38,-0.04,0.3].forEach((u,i)=>pair(mx+0.08+u,0.4,-0.3,i*2,0.3-i*0.25,1.1));
  box(mx,1.0,-0.52,1.35,0.62,0.02,"#C2452F",{cb:"#A53522"});box(mx,1.0,-0.51,1.27,0.54,0.01,"#D9583C");
  const big=(q)=>L.push(Object.assign(q,{x:mx+q.x,z:-0.5}));
  big({s:"box",x:0,y:0.84,w:0.86,h:0.05,d:0.02,c:"#FBF4E6"});big({s:"box",x:-0.2,y:0.96,w:0.42,h:0.2,d:0.016,c:"#33405A"});big({s:"box",x:0.12,y:0.93,w:0.38,h:0.1,d:0.016,c:"#33405A",rz:-0.32});
  big({s:"cyl",x:0.3,y:0.9,r:0.075,h:0.016,rx:Math.PI/2,c:"#FBF4E6"});big({s:"box",x:-0.36,y:1.05,w:0.1,h:0.14,d:0.016,c:"#33405A",rz:0.2});[0,1,2].forEach(i=>big({s:"box",x:0.02+i*0.07,y:1.0-i*0.028,w:0.018,h:0.09,d:0.024,c:"#FBF4E6",rz:0.5}));
  /* the left window: boots and bags on stands of different heights */
  const lx=opens[0];box(lx,0.12,-0.24,ow-0.16,0.2,0.42,"#E9DFCB",{cb:"#C9BCA3"});
  [[-0.7,0.42,0],[-0.2,0.7,1],[0.32,0.5,0],[0.78,0.3,1]].forEach(([u,h2,b],i)=>{if(!fits(u,0.15))return;box(lx+u,0.22+h2/2,-0.26,0.3,h2,0.28,i%2?"#C98F54":"#F2EADA",{cb:i%2?"#A06B3A":"#D2C6B2"});const y=0.22+h2;
    if(b){const bc=i===1?"#7A2E3A":"#C48A3F";box(lx+u,y+0.09,-0.24,0.24,0.18,0.1,bc,{cb:shadeHex(bc,-0.22)});box(lx+u,y+0.14,-0.186,0.245,0.08,0.012,shadeHex(bc,-0.12));box(lx+u,y+0.11,-0.176,0.035,0.03,0.012,"#E2BF6A");F.push({s:"torus",r:0.075,t:0.009,arc:Math.PI,x:lx+u,y:y+0.17,z:-0.24,c:shadeHex(bc,-0.25),fine:1});}
    else{boot(lx+u-0.06,y,-0.24,i?0:4,0.25);boot(lx+u+0.07,y,-0.26,i?0:4,-0.1);}});
  };goods();
  /* ---- the name in raised letters ---- */
  const nm=String(p.name||""),lh=0.54,g=lh/4,st=0.13,wid=Object.assign(Object.fromEntries(Object.keys(T3ABC).map(k=>[k,t3AbcWide(k)])),{L:1.8,U:2.3,N:2.2,P:2.3,S:2.2,O:2.5,A:2.4}),gap=0.12,tw=[...nm].reduce((a,ch)=>a+(wid[ch]||2)*g+st+gap,-gap),sy=T.crown+(eave-T.crown)*0.385,ink="#2B2D31";let lx0=opens[1]-tw/2;
  [...nm].forEach(ch=>{(T3ABC[ch]||[]).forEach(S=>{const Q=S.map(([a,b])=>[lx0+st/2+a*g,sy+b*g]);
      [[0,0,D+0.055,0.08,ink],[0.035,-0.04,D+0.012,0.003,shadeHex(wall,-0.24)]].forEach(([ox,oy,z,d,col])=>{   /* the letter, and its shadow on the wall */
        Q.forEach(([X,Y],i)=>{if(z>D+0.05)L.push({s:"cyl",r:st/2,h:d-0.004,x:X,y:Y,z,rx:Math.PI/2,c:col});if(!i)return;const[A,B]=Q[i-1],l=Math.hypot(X-A,Y-B);
          box((X+A)/2+ox,(Y+B)/2+oy,z,l+(z>D+0.05?0:st*0.6),st,d,col,Object.assign({rz:Math.atan2(Y-B,X-A)},z>D+0.05?{}:{skin:"out"}));});});});
    lx0+=(wid[ch]||2)*g+st+gap;});
  /* ---- the hanging sign on its iron arm, by the middle window ---- */
  const hx=(px[1][0]+px[1][1])/2,hy=2.02;box(hx,hy+0.27,D+0.24,0.025,0.025,0.5,metal);box(hx,hy+0.27,D+0.01,0.09,0.16,0.03,metal);
  box(hx,hy,D+0.27,0.045,0.42,0.42,ink);[-1,1].forEach(k=>{L.push({s:"torus",r:0.1,t:0.02,arc:Math.PI*1.25,x:hx+k*0.026,y:hy+0.03,z:D+0.27,ry:Math.PI/2,rz:0.9,sx:1,c:"#F4E9CF"});box(hx+k*0.026,hy-0.13,D+0.27,0.006,0.035,0.24,"#F4E9CF");box(hx,hy+0.235,D+0.27+k*0.14,0.012,0.06,0.012,metal);});
  /* ---- the lantern by the door ---- */
  const ax=(px[2][0]+px[2][1])/2,ay=1.62;box(ax,ay+0.2,D+0.08,0.03,0.03,0.16,metal);box(ax,ay+0.14,D+0.01,0.08,0.2,0.02,metal);
  L.push({s:"cone",r:0.1,h:0.09,x:ax,y:ay+0.14,z:D+0.16,c:metal},{s:"cyl",rt:0.075,rb:0.05,h:0.17,x:ax,y:ay+0.01,z:D+0.16,c:metal},t3Lit({s:"cyl",rt:0.068,rb:0.046,h:0.13,x:ax,y:ay+0.01,z:D+0.162,sx:1.13,sz:1.13,c:"#FFDf9A"}),{s:"sph",r:0.025,x:ax,y:ay-0.095,z:D+0.16,c:metal});
  [0,1,2,3].forEach(i=>{const q=Math.PI/4+i*Math.PI/2;box(ax+Math.cos(q)*0.075,ay+0.01,D+0.16+Math.sin(q)*0.075,0.012,0.17,0.012,metal);});
  /* ---- the roof: clay barrel tiles in courses, over timber rafters whose ends show under the eave ---- */
  const zo=D+T.over,zr=-T.back,yr=eave+p.rise,dz=zo-zr,dy=yr-eave,sl=Math.hypot(dz,dy),tilt=Math.atan2(dy,dz),yz=z=>eave+(zo-z)/dz*dy,RW=W+0.16;
  box(0,yz((zo+zr)/2)-0.02,(zo+zr)/2,RW,0.05,sl,"#6B4A30",{rx:tilt});                                                         /* the boards */
  for(let i=0;i<10;i++){const y0=eave+i*dy/10,z1=zo-(y0+dy/10-eave)/dy*dz-0.04;if(z1<D&&z1-zr>0.02)box(0,y0+dy/20-0.03,(z1+zr)/2,W,dy/10+0.002,z1-zr,wall,{cb:shadeHex(wall,-0.06)});}   /* the wall under the slope, seen from the side */
  const nr=Math.round(W/0.62);for(let i=0;i<=nr;i++){const x=-W/2+0.1+(W-0.2)*i/nr;box(x,yz(D+T.over/2)-0.11,D+T.over/2-0.02,0.1,0.13,T.over+0.04,"#7A5535",{rx:tilt,cb:"#54381F"});}
  box(0,yz(zo)-0.045,zo+0.005,RW,0.07,0.03,"#6B4A30");
  const nt=Math.round(RW/0.17),tw2=RW/nt,nc=4;for(let i=0;i<nt;i++)for(let j=0;j<nc;j++){const cl=sl/nc,z=zo+0.05-dz*(j+0.5)/nc,k=(rnd(i+j*53,21)-0.5)*0.3+(rnd(i+j*7,22)<0.08?-0.2:0);
    L.push({s:"cyl",rt:tw2*0.4,rb:tw2*0.5,h:cl+0.05,x:-RW/2+tw2*(i+0.5),y:yz(z)+0.025,z,rx:Math.PI/2+tilt,c:shadeHex(clay,k),skin:"up"});}
  L.push({s:"cyl",r:0.1,h:RW,x:0,y:yr+SHOPFRONT.ridge-0.1,z:zr+0.02,rz:Math.PI/2,c:shadeHex(clay,-0.1)});box(0,(c.h+yr)/2,zr-0.01,W,yr-c.h,0.04,wall);
  return L.concat(F);}
/* the glass case of a bay's window display, into `L` in the bay's frame: `ww` wide, from the sill `y0` to the arch's spring `ys`,
   the arch `ar` high above it on the wall, standing T3DSP.depth out from the wall (grep "THE WINDOW DISPLAYS") */
function t3DisplayCase(L,kind,ww,ar,y0,ys,c){const dp=T3DSP.depth,gh=ys-y0,sy=ar/(ww/2),fr=shadeHex(c.trim,-0.08);
  L.push({s:"box",w:ww+0.08,h:y0,d:dp+0.04,x:0,y:y0/2,z:(dp+0.04)/2,c:shadeHex(c.trim,-0.12)},                    /* the plinth it stands on */
    t3Lit({s:"box",w:ww,h:gh,d:0.006,x:0,y:y0+gh/2,z:0.004,c:T3DSP.panel}),t3Lit(Object.assign(t3HalfDisc(ww/2,0,ys,0.004,T3DSP.panel),{sy})),
    Object.assign(t3Arch(ww/2+0.03,0,ys,0.03,c.trim),{sy}),
    {s:"box",w:ww,h:0.03,d:dp,x:0,y:y0+0.015,z:dp/2,c:T3DSP.floor},                                                     /* the stage */
    {s:"box",w:ww+0.08,h:0.04,d:dp+0.04,x:0,y:ys+0.02,z:(dp+0.04)/2,c:c.trim},                                           /* its lid */
    t3Lit({s:"box",w:ww-0.06,h:0.012,d:0.02,x:0,y:ys-0.012,z:dp*0.7,c:T3DSP.bar}),                                       /* the light bar */
    {s:"box",w:ww,h:gh,d:0.008,x:0,y:y0+gh/2,z:dp,c:T3DSP.glass,a:T3DSP.ga});                                           /* the glass, front */
  [-1,1].forEach(k=>L.push({s:"box",w:0.008,h:gh,d:dp,x:k*ww/2,y:y0+gh/2,z:dp/2,c:T3DSP.glass,a:T3DSP.ga},              /* and sides */
    {s:"box",w:0.025,h:gh,d:0.025,x:k*ww/2,y:y0+gh/2,z:dp,c:fr}));
  L.push({s:"box",w:ww,h:0.02,d:0.025,x:0,y:y0+0.04,z:dp,c:fr});
  const n=Math.max(1,Math.round(ww/T3DSP.cell)),cw=ww/n,H=gh-0.06;
  for(let k=0;k<n;k++){const cx=-ww/2+cw*(k+0.5);
    T3DISPLAY[kind](cw,dp,H,k).forEach(q=>{if(k%2){q.x=-(q.x||0);if(q.ry)q.ry=-q.ry;if(q.rz)q.rz=-q.rz;}               /* every other cell mirrored */
      L.push(Object.assign(q,{x:(q.x||0)+cx,y:(q.y||0)+y0+0.03,z:q.z||0,fine:1}));});}}   /* the goods: drawn fine */
/* what every front carries, at its place along its side (`len` long, its pieces ending at the widths in `cut`): a pillar at
   each end and between each two pieces (none against a gate, a portal or a shop, which stand on their own piers: T3OWNPIERS), the band
   across every piece but those of T3NOBAND, the cornice along the whole side, the upper storey's colour (not behind a shop), an urn at each end on the roofline,
   and, where it says `tiles`, the tile band along every run of pieces between gates, portals and shops (grep "THE TILE BAND") */
function t3FrontTrim(o,f,len,c){const L=[],ps=f.pieces,h=c.h,yb=c.yb;let u=0;
  const at=(q,x)=>Object.assign(q,{x}),own=k=>T3OWNPIERS.indexOf(k)>=0;
  if(f.upper){let a=0,b=0;const lay=()=>{if(b>a)L.push({s:"box",w:b-a,h:h-yb,d:0.008,x:(a+b)/2,y:(yb+h)/2,z:0.004,c:f.upper});};   /* the upper storey's colour, past a shop on either side: it has a wall of its own */
    if(!ps.some(p=>p.kind==="shop")){b=len;lay();}else{ps.forEach(p=>{if(p.kind==="shop"){lay();a=b=b+p.w;}else b+=p.w;});lay();}}
  ps.forEach((p,i)=>{const x0=u,x1=u+p.w;u=x1;
    if(T3NOBAND.indexOf(p.kind)<0)L.push(at({s:"box",w:p.w,h:T3F.band,d:T3F.band,y:yb,z:T3F.band/2,c:c.trim},(x0+x1)/2));
    const left=i===0||(!own(ps[i-1].kind)&&!own(p.kind));
    if(left&&!own(p.kind))L.push(at({s:"box",w:T3F.pillar,h:h-0.04,d:0.1,y:(h-0.04)/2,z:0.05,c:c.trim,cb:shadeHex(c.trim,-0.1)},x0+(i===0?T3F.pillar/2:0)));
    if(i===ps.length-1&&!own(p.kind))L.push(at({s:"box",w:T3F.pillar,h:h-0.04,d:0.1,y:(h-0.04)/2,z:0.05,c:c.trim,cb:shadeHex(c.trim,-0.1)},x1-T3F.pillar/2));});
  t3WalkRuns(o,f.edge,len).forEach(([a,b])=>L.push({s:"box",w:b-a,h:0.05,d:0.1,x:(a+b)/2,y:h-0.12,z:0.05,c:c.trim},{s:"box",w:b-a,h:0.08,d:T3F.cornice,x:(a+b)/2,y:h-0.04,z:T3F.cornice/2,c:shadeHex(c.trim,0.08)}));   /* the whole side, but for a shop walked into */
  if(f.tiles){const T=T3TILE,ye=c.eave,sl=Math.hypot(T.deep,T.rise),tilt=Math.atan2(T.rise,T.deep),dk=shadeHex(f.tiles,-0.22),rb=shadeHex(f.tiles,0.08),runs=[];
    let r0=null;u=0;ps.forEach(p=>{const x0=u,x1=u+p.w;u=x1;                          /* the runs of pieces between gates, portals and shops */
      if(TILESTOP.indexOf(p.kind)>=0){if(r0!==null)runs.push([r0,x0]);r0=null;}else if(r0===null)r0=x0;});
    if(r0!==null)runs.push([r0,len]);
    runs.forEach(([x0,x1])=>{const rl=x1-x0,xm=(x0+x1)/2;if(rl<=0)return;
      L.push({s:"box",w:rl,h:0.04,d:sl,x:xm,y:ye+T.rise/2,z:T.deep/2,rx:tilt,c:f.tiles,cb:dk},                  /* the slope */
        {s:"box",w:rl,h:0.06,d:0.06,x:xm,y:ye-0.02,z:T.deep-0.03,c:dk},                                        /* its drip edge */
        {s:"box",w:rl,h:0.1,d:0.08,x:xm,y:ye-0.09,z:0.04,c:c.trim});                                            /* the cream band under it */
      const k=Math.max(1,Math.round(rl/T.rib));for(let i=0;i<k;i++)
        L.push({s:"box",w:0.05,h:0.035,d:sl,x:x0+rl*(i+0.5)/k,y:ye+T.rise/2+0.035,z:T.deep/2,rx:tilt,c:rb});});}   /* the ribs */
  if(f.urns){const y0=h+(o.roof&&o.roof.kind==="flat"?olRise(o):0);
    [0.12,len-0.12].forEach(x=>L.push({s:"box",w:0.16,h:0.08,d:0.16,x,y:y0+0.04,z:-0.06,c:c.trim},{s:"cyl",rt:0.035,rb:0.05,h:0.06,x,y:y0+0.11,z:-0.06,c:c.trim},
      {s:"sph",r:0.08,sy:1.2,x,y:y0+0.22,z:-0.06,c:c.trim,cb:shadeHex(c.trim,-0.15)},{s:"sph",r:0.03,x,y:y0+0.33,z:-0.06,c:c.trim}));}
  return L;}
/* the fronts of outline `o` as parts where they stand: each side's pieces and trim, turned to face out from it */
function t3FrontParts(o){const P=o.pts,n=P.length,out=[];
  (o.fronts||[]).forEach(f=>{const a=P[f.edge],b=P[(f.edge+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
    let nx=uz,nz=-ux;if(outlineIn(P,(a[0]+b[0])/2+nx*0.01,(a[1]+b[1])/2+nz*0.01,true)){nx=-nx;nz=-nz;}   /* out, whichever way the ring was written */
    const yaw=Math.atan2(nx,nz),cs=Math.cos(yaw),sn=Math.sin(yaw),s=Math.sign(ux*cs-uz*sn)||1;   /* the piece's x runs along the side, one way or the other */
    const c={h:o.h,yb:t3BandY(o.h),trim:f.trim||shadeHex(o.wall,0.15),upper:f.upper||o.wall,eave:t3Eave(o.h,!!f.tiles)};
    const place=(L,u)=>L.forEach(q=>{const x=(q.x||0)*s,z=q.z||0,ou=u+x;   /* along the side, from corner a; out from the wall */
      out.push(Object.assign({},q,{x:a[0]+ux*ou+nx*z,z:a[1]+uz*ou+nz*z,ry:(q.ry||0)+yaw}));});
    t3FrontTrim(o,f,len,c).forEach(q=>place([Object.assign({},q,{x:0})],q.x));
    let u=0;f.pieces.forEach(p=>{if(!p.walk)place(T3FRONT[p.kind](p,c),u+p.w/2);u+=p.w;});   /* a shop walked into stands apart (t3WalkIns) */});
  return out;}
/* A PART THAT SAYS WHICH OF ITS FACES CAN BE SEEN: `skin:"out"` keeps the faces turned out from the wall (a mark on the stucco, a
   shadow painted on it), `skin:"up"` those that are not turned down (a roof tile lying on its boards). The others are never seen
   and are not drawn: a mark is two triangles and not twelve. */
function t3Skin(L,bare){const out={pos:[],nor:[],col:[]};L.forEach(q=>{const B=t3BakeParts([bare(q)],tc,null),ux=Math.sin(q.ry||0),uz=Math.cos(q.ry||0);
    for(let i=0;i<B.pos.length;i+=9){const k=q.skin==="up"?(B.nor[i+1]+B.nor[i+4]+B.nor[i+7]>-1.2||B.nor[i]*ux+B.nor[i+2]*uz>0.7):B.nor[i]*ux+B.nor[i+2]*uz>0.9;
      if(k)for(let j=i;j<i+9;j++){out.pos.push(B.pos[j]);out.nor.push(B.nor[j]);out.col.push(B.col[j]);}}});
  return out;}
function t3Outlines(grp){const L=typeof OUTL==="object"&&OUTL[world];if(!L||!L.length)return;
  L.forEach((o,i)=>{const P=o.pts,n=P.length,h=o.h,pos=[],nor=[],col=[];
    const cw=new THREE.Color(tc(o.wall)),cf=new THREE.Color(tc(shadeHex(o.wall,-0.25))),cc=new THREE.Color(tc(o.cap));
    const tri=(a,b,c,nv,ca,cb2,cc2)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      const k=(uy*vz-uz*vy)*nv[0]+(uz*vx-ux*vz)*nv[1]+(ux*vy-uy*vx)*nv[2];   /* wound to face the way its normal points */
      const V=k>=0?[[a,ca],[b,cb2],[c,cc2]]:[[a,ca],[c,cc2],[b,cb2]];
      V.forEach(([p,q])=>{pos.push(p[0],p[1],p[2]);nor.push(nv[0],nv[1],nv[2]);col.push(q.r,q.g,q.b);});};
    for(let j=0;j<n;j++){const a=P[j],b=P[(j+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      let nx=dz/len,nz=-dx/len;
      if(outlineIn(P,(a[0]+b[0])/2+nx*0.01,(a[1]+b[1])/2+nz*0.01,true)){nx=-nx;nz=-nz;}   /* out, whichever way the ring was written */
      const a0=[a[0],0,a[1]],b0=[b[0],0,b[1]],b1=[b[0],h,b[1]],a1=[a[0],h,a[1]],nv=[nx,0,nz];
      const holes=t3ShopHoles(o,j);   /* a shop's room is seen through its own opening in the wall (grep "A SHOP OF ITS OWN") */
      if(!holes.length){tri(a0,b0,b1,nv,cf,cf,cw);tri(a0,b1,a1,nv,cf,cw,cw);continue;}
      const at=(u,y)=>[a[0]+dx*u/len,y,a[1]+dz*u/len],mix=y=>cf.clone().lerp(cw,y/h),wq=(u0,u1,y0,y1)=>{if(u1-u0<1e-6||y1-y0<1e-6)return;const k0=mix(y0),k1=mix(y1);
        tri(at(u0,y0),at(u1,y0),at(u1,y1),nv,k0,k0,k1);tri(at(u0,y0),at(u1,y1),at(u0,y1),nv,k0,k1,k1);};
      let u=0;holes.forEach(([u0,u1,y1])=>{wq(u,u0,0,h);wq(u0,u1,y1,h);u=u1;});wq(u,len,0,h);}
    if(!o.roof||o.roof.kind==="flat"||o.roof.kind==="sections"){   /* the top at h: a building's roof, the floor a flat roof's low wall stands round, or the flat top a roof in sections stands on (mq-v359) */
    const sh=new THREE.Shape(t3WalkCut(o).map(p=>new THREE.Vector2(p[0],-p[1]))),sg=new THREE.ShapeGeometry(sh);
    const sp=sg.attributes.position.array,ix=sg.index?sg.index.array:null,cnt=ix?ix.length:sp.length/3;
    for(let t=0;t<cnt;t+=3){const v=q=>{const k=(ix?ix[t+q]:t+q)*3;return [sp[k],h,-sp[k+1]];};tri(v(0),v(1),v(2),[0,1,0],cc,cc,cc);}
    sg.dispose();}
    if(o.roof)t3Roof(o,tri,cw);
    let glassP=[],litP=[];
    if(o.fronts){const FP=t3FrontParts(o),bare=q=>{const r=Object.assign({},q);delete r.lit;delete r.fine;delete r.skin;return r;};
      glassP=FP.filter(q=>!q.lit&&q.a<1);litP=FP.filter(q=>q.lit).map(bare);
      const B=t3BakeParts(FP.filter(q=>!q.lit&&!q.fine&&!q.skin&&!(q.a<1)),tc,null);   /* the fronts, in the same one mesh (grep "THE FRONTS") */
      for(let i=0;i<B.pos.length;i++){pos.push(B.pos[i]);nor.push(B.nor[i]);col.push(B.col[i]);}
      const K=t3Skin(FP.filter(q=>q.skin&&!q.lit&&!(q.a<1)),bare);
      for(let i=0;i<K.pos.length;i++){pos.push(K.pos[i]);nor.push(K.nor[i]);col.push(K.col[i]);}
      const fine=FP.filter(q=>q.fine&&!q.lit&&!(q.a<1)).map(bare);   /* a display's goods, drawn fine, in the same mesh (grep "HOW FINE") */
      if(fine.length){T3FINE=1;let G;try{G=t3BakeParts(fine,tc,null);}finally{T3FINE=0;}
        for(let i=0;i<G.pos.length;i++){pos.push(G.pos[i]);nor.push(G.nor[i]);col.push(G.col[i]);}}}
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));
    geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
    const mat=new THREE.MeshLambertMaterial({vertexColors:true});T3.tintables.push(mat);
    const m=new THREE.Mesh(geo,mat);m.userData={outline:i,building:true};m.t3Top=h+olRise(o);grp.add(m);
    /* a window display's glass and its light (grep "THE WINDOW DISPLAYS"): children of the building, like a tile's glass */
    const kid=(parts,mt,tag)=>{const B=t3BakeParts(parts,tc,null),g=new THREE.BufferGeometry();
      g.setAttribute("position",new THREE.Float32BufferAttribute(B.pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(B.nor,3));
      g.setAttribute("color",new THREE.Float32BufferAttribute(B.col,3));const k=new THREE.Mesh(g,mt);k.userData=tag;m.add(k);};
    if(glassP.length){const gm=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:T3DSP.ga,depthWrite:false});T3.tintables.push(gm);
      kid(glassP,gm,{glass:true,a:T3DSP.ga});}
    if(litP.length)kid(litP,new THREE.MeshBasicMaterial({vertexColors:true}),{lit:true});});}   /* not a tintable: the night does not dim it */
/* ═══════════ A SHOP WALKED INTO, IN 3D (mq-v400; engine.js, grep "A SHOP WALKED INTO") ═══════════
   Such a shop is no part of its building's one mesh: its whole block is cut out of the building (its side, its flat top, its low
   wall and the trim along it: t3WalkCut, t3WalkRuns), and it stands there as a thing of its own, a group in the scene, so it alone
   opens when he is in it. THE FRAME of everything in the group, in tiles: x across the front, to the right of a person facing it
   from the street; z out toward the street, the building's side at 0, the room behind it below 0; y up from the floor; x is 0 at
   the middle of the front. t3WalkAt(s) says where that frame stands, and takes a point of the world to it.
   ITS PIECES (`userData.part`), each with its own solid material and its own glass one: "front" what faces the street, "roof" what
   is over the room, "back", "left", "right" the room's walls, "floor", "things" one for each piece of furniture with its goods
   (`userData.thing`, which of s.things), "doors" the two leaves.
   WHAT HIDES (t3WalkSee, once a frame): while he is in the shop (its doorway counts) the roof is lifted away, and so is every wall
   between him and the camera, whichever way it is turned; the building round it goes nearly clear if it stands in the way. Out of
   the shop it is whole, and goes to glass with its building when the building does. A world with no such shop builds, draws and
   asks nothing here. */
const T3WALKGLASS=0.12;   /* how much is left of the building round him, while he is inside a shop of it and it stands in the way */
/* the building's own side, top, low wall and trim without the shops walked into: the ring with each such block cut out of it, and the
   stretches of side `j` that are still the building's, [from, to] along it */
function t3WalkCut(o){if(!o.shops)return o.pts;const out=[],push=p=>{const q=out[out.length-1];if(!q||Math.hypot(q[0]-p[0],q[1]-p[1])>1e-6)out.push(p);};
  o.pts.forEach((p,j)=>{push(p);o.shops.filter(s=>s.edge===j).sort((a,b)=>a.u0-b.u0).forEach(s=>{[s.block[0],s.block[3],s.block[2],s.block[1]].forEach(push);});});
  if(out.length>1&&Math.hypot(out[0][0]-out[out.length-1][0],out[0][1]-out[out.length-1][1])<1e-6)out.pop();return out;}
function t3WalkRuns(o,j,len){const R=[];let u=0;(o.shops||[]).filter(s=>s.edge===j).sort((a,b)=>a.u0-b.u0).forEach(s=>{if(s.u0-u>1e-6)R.push([u,s.u0]);u=s.u0+s.w;});if(len-u>1e-6)R.push([u,len]);return R;}
/* where the shop's frame stands: `x`,`z` in the world, `yaw`, and `in(wx,wy)` a point of the world in the frame, [x,z] */
function t3WalkAt(s){const c=s.at(s.w/2,0),yaw=Math.atan2(s.out[0],s.out[1]),cs=Math.cos(yaw),sn=Math.sin(yaw);
  return {x:c[0],z:c[1],yaw,in:(wx,wy)=>{const a=wx-c[0],b=wy-c[1];return [a*cs-b*sn,a*sn+b*cs];}};}
/* one piece of the shop, a mesh of its own parts in its frame, its see-through parts (`a` under 1) and its lights (`lit`) children of it */
function t3WalkPiece(g,part,parts){const K=t3WalkBake(g,part,parts);let k;do k=K.next();while(!k.done);return k.value;}
/* the same, a step at a time (THE SHOPS OF A LONG STREET, below): it stops after every T3WALKWAKE.step parts baked, and hangs the piece in
   `g` once it is whole. Each part is baked by itself, so however it is cut the bytes are the ones of a single bake */
function* t3WalkBake(g,part,parts){const bare=q=>{const r=Object.assign({},q);delete r.lit;delete r.fine;delete r.skin;return r;},N=T3WALKWAKE.step;
  const geo=function*(L){const B=[];for(let i=0;i===0||i<L.length;i+=N){if(i)yield;B.push(t3BakeParts(L.slice(i,i+N).map(bare),tc,null));}
    const b=new THREE.BufferGeometry();[["position","pos"],["normal","nor"],["color","col"]].forEach(([k,f])=>{const A=new Float32Array(B.reduce((n,q)=>n+q[f].length,0));let u=0;B.forEach(q=>{A.set(q[f],u);u+=q[f].length;});b.setAttribute(k,new THREE.BufferAttribute(A,3));});return b;};
  const mat=new THREE.MeshLambertMaterial({vertexColors:true}),m=new THREE.Mesh(yield* geo(parts.filter(q=>!q.lit&&!(q.a<1))),mat);T3.tintables.push(mat);m.userData={part};
  const see=parts.filter(q=>q.a<1),lit=parts.filter(q=>q.lit);
  if(see.length){const k=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:T3DSP.ga,depthWrite:false}),c=new THREE.Mesh(yield* geo(see),k);T3.tintables.push(k);c.userData={glass:true};m.add(c);}
  if(lit.length){const c=new THREE.Mesh(yield* geo(lit),new THREE.MeshBasicMaterial({vertexColors:true}));c.userData={lit:true};m.add(c);}
  g.add(m);return m;}
/* the way in, in the shop's frame: the middle of the doorway, and half its width */
const t3WalkDoorX=s=>t3WalkAt(s).in(s.door[0]+0.5,s.door[1]+0.5)[0];
/* ---- THE FRONT, AND HOW IT OPENS (mq-v400; test/lib/walkin-front.js) ----
   t3WalkFront(s) {front, roof}: two lists of parts in the shop's frame. `front` everything in the plane of the building's side
     and out from it: the wall from the floor to s.h with its windows (see-through, `a` under 1) and the doorway left open, one
     square wide, T3WALKF.head high, its middle at t3WalkDoorX(s); the name s.name in raised letters; its awning, its lamps.
     `roof` everything over the room, and the outside of the block's walls: whatever must be lifted for him to be seen.
   The look comes from s: c, roof, rise, h and walk.top, .windows, .awn, .wood.
   BUILT AS A SHOP IS: a stucco wall `d` thick stands out from the building's side on a stone foot; the doorway and the windows are
   holes in it, their frames set back, a low skirt under each window; the light over the door closes at the windows' own head
   (`top`); a board with the name over them; then the roofline. The sun has bleached the wall toward its top and the rain has left
   its marks under the eave. Nothing under 2.05 stands out past 0.35 from the building's side, so the walk is as wide as it was, and
   nothing at all stands on the ground of the walk. The roof keeps `in` clear of the ends of its place, where a neighbour's tiles
   may stand out over it. */
const T3WALKF=Object.freeze({d:0.26,head:2.12,top:2.46,sill:0.42,end:0.36,pier:0.3,jamb:0.34,wide:3.6,arch:1.55,in:0.085,eave:0.42,slab:0.1,low:0.34,awn:Object.freeze([2.68,2.36,0.55])});
/* the roof's own shape, which its parts are laid to and whatever flies over it is kept above: the tiles' slope, up from the eave to a
   ridge over the middle of the room and down behind it; or, for a ledge, how high its front stands at `x` */
function t3WalkRoof(s){const W=s.w/2-T3WALKF.in,D=T3WALKF.d,back=-(s.deep+WALKIN.wall),zr=(D+back)/2,k=s.rise/(D-zr),y0=s.h+0.09;
  return {W,back,zr,k,y0,yr:y0+s.rise,slope:z=>y0+s.rise-Math.abs(z-zr)*k,
    crest:x=>{const u=Math.abs(x)/(s.w*0.36);return u>=1?0:s.rise*(u<0.5?1-u*u*0.24:0.94*(1-Math.sqrt(Math.max(0,1-Math.pow((1-u)/0.5,2)))));}};}
function t3WalkTop(s,x,z){const R=t3WalkRoof(s);if(s.walk.top!=="ledge")return R.slope(z)+0.08;return s.h+(z>-0.06?T3WALKF.low+R.crest(x)+0.06:T3WALKF.slab);}
/* the wood a shop's front is made of, and the doors with it */
const t3WalkWood=s=>s.walk.wood||"#3F2C23";
function t3WalkFront(s){const T=T3WALKF,W=s.w,H=s.h,D=T.d,X0=-W/2,X1=W/2,dx=t3WalkDoorX(s),arches=s.walk.windows!=="square",ledge=s.walk.top==="ledge",wall=s.c||"#D8C6BA",clay=s.roof||"#B5583A",awn=s.walk.awn,wood=t3WalkWood(s),
    pale=mixHex(wall,"#FFF6E4",0.55),stone="#A79C8C",iron="#2A2B2E",glass="#22323A",F=[],R=[],
    into=L=>(x,y,z,w,h,d,c,m)=>{if(w>1e-4&&h>1e-4&&d>1e-4)L.push(Object.assign({s:"box",x,y,z,w,h,d,c},m||{}));},b=into(F),r=into(R),
    rnd=(i,k)=>{const v=Math.sin(i*127.1+k*311.7+W*17.3+H*5.1)*43758.5453;return v-Math.floor(v);},
    sun=y=>mixHex(shadeHex(wall,-0.1),mixHex(wall,"#FFF3DC",0.16),Math.max(0,Math.min(1,y/H))),   /* the wall's colour at a height: bleached toward the top, deeper by the ground */
    slab=(x,y0,y1,w,z,d)=>b(x,(y0+y1)/2,z,w,y1-y0,d,sun(y1),{cb:sun(y0)});
  /* ---- the openings: the doorway, and on each side of it as many windows as there is room for ---- */
  const holes=[{x0:dx-0.5,x1:dx+0.5,door:true}];
  [[X0+T.end,dx-0.5-T.jamb],[dx+0.5+T.jamb,X1-T.end]].forEach(([a,c])=>{const w=c-a;if(w<0.5)return;const n=Math.max(1,arches?Math.round((w+T.pier)/(T.arch+T.pier)):Math.ceil(w/T.wide)),ow=(w-(n-1)*T.pier)/n;
    for(let i=0;i<n;i++)holes.push({x0:a+i*(ow+T.pier),x1:a+i*(ow+T.pier)+ow});});
  holes.sort((p,q)=>p.x0-q.x0);holes.forEach(o=>{o.x=(o.x0+o.x1)/2;o.w=o.x1-o.x0;o.ar=arches?Math.min(o.w/2,0.72,o.door?T.top-T.head:9):0;o.sp=T.top-o.ar;   /* an arch springs at `sp` and rises `ar`; a square head has none */
    o.at=x=>o.sp+o.ar*Math.sqrt(Math.max(0,1-Math.pow((x-o.x)/(o.w/2),2)));});
  /* ---- the wall round them ---- */
  const piers=[];let u=X0;holes.concat([{x0:X1}]).forEach(o=>{piers.push([u,o.x0]);u=o.x1;});
  piers.forEach(([a,c])=>slab((a+c)/2,0,T.top,c-a,D/2,D));slab(0,T.top,H,W,D/2,D);
  holes.forEach(o=>{if(!o.door)slab(o.x,0,T.sill,o.w,D/2-0.02,D-0.04);
    if(o.ar){const n=20;for(let i=0;i<n;i++){const xa=o.x-Math.cos(Math.PI*i/n)*o.w/2,xb=o.x-Math.cos(Math.PI*(i+1)/n)*o.w/2,y=Math.max(o.at(xa),o.at(xb));if(T.top-y>0.002)slab((xa+xb)/2,y,T.top+0.004,xb-xa+0.004,D/2-0.001,D-0.004);}}});
  /* its inside face, in the room's own colour */
  const inner=s.walk.inner||"#EFE3CF",face=(x,y0,y1,w)=>b(x,(y0+y1)/2,-0.008,w,y1-y0,0.016,inner,{cb:shadeHex(inner,-0.12)});
  const k0=X0+WALKIN.side,k1=X1-WALKIN.side;piers.forEach(([a,c])=>{a=Math.max(a,k0);c=Math.min(c,k1);if(c>a)face((a+c)/2,0,T.top,c-a);});face(0,T.top,H,k1-k0);holes.forEach(o=>{if(!o.door)face(o.x,0,T.sill,o.w);if(o.ar)for(let i=0;i<20;i++){const xa=o.x-Math.cos(Math.PI*i/20)*o.w/2,xb=o.x-Math.cos(Math.PI*(i+1)/20)*o.w/2,y=Math.max(o.at(xa),o.at(xb));if(T.top-y>0.002)face((xa+xb)/2,y,T.top,xb-xa);}});
  /* ---- what the years left on it: soft patches the sun took, the trowel's marks, and the rain's under the eave ---- */
  const aw=awn?T.awn[0]+0.05:T.top+0.1,clear=(x,y,m)=>y>aw+m*0.4||(y>0.5+m*0.5&&y<T.top-0.1&&piers.some(([a,c])=>x>a+m&&x<c-m));
  for(let i=0;i<54;i++){const rx=0.35+rnd(i,2)*0.8,ry=Math.min(0.12+rnd(i,3)*0.3,(H-0.1-aw)/2-0.01),x=X0+rx+rnd(i,1)*(W-2*rx),y=aw+ry+rnd(i,4)*Math.max(0,H-0.1-aw-2*ry);if(y+ry<H-0.04)F.push({s:"cyl",r:1,h:0.002,x,y,z:D+0.0005+i*0.00006,sx:rx,sz:ry,rx:Math.PI/2,c:mixHex(sun(y),rnd(i,5)<0.6?"#FFF6E4":shadeHex(wall,-0.35),0.02+rnd(i,6)*0.04)});}
  for(let i=0;i<420;i++){const x=X0+0.05+rnd(i,7)*(W-0.1),y=0.5+rnd(i,8)*(H-0.6);if(!clear(x,y,0.05))continue;b(x,y,D+0.004,0.03+rnd(i,9)*0.06,0.008+rnd(i,10)*0.007,0.003,shadeHex(sun(y),rnd(i,11)<0.7?-0.05-rnd(i,12)*0.09:0.12),{rz:(rnd(i,13)-0.5)*2.2});}
  for(let i=0;i<W*4;i++){const h=0.16+rnd(i,14)*Math.min(0.5,(H-aw)*0.5),x=X0+0.06+rnd(i,15)*(W-0.12);b(x,H-h/2,D+0.005,0.02+rnd(i,16)*0.03,h,0.002,shadeHex(sun(H),-0.12-rnd(i,17)*0.08),{cb:sun(H-h)});}
  /* ---- the stone foot of the piers, and the step into the shop ---- */
  piers.forEach(([a,c],i)=>{const w=c-a+(a>X0?0.02:0)+(c<X1?0.02:0),x=(a+c)/2+((c<X1?0.01:0)-(a>X0?0.01:0));if(c-a<0.02)return;const at=(y0,y1,o,col,m)=>{const e0=a>X0&&!(Math.abs(a-dx-0.5)<1e-6)?0.01:0,e1=c<X1&&!(Math.abs(c-dx+0.5)<1e-6)?0.01:0;b((a-e0+c+e1)/2,(y0+y1)/2,(D+o)/2,c-a+e0+e1,y1-y0,D+o,col,m);};
    at(0,0.2,0.05,shadeHex(stone,(rnd(i,18)-0.5)*0.14),{cb:shadeHex(stone,-0.22)});at(0.205,0.38,0.045,shadeHex(stone,(rnd(i,19)-0.5)*0.14),{cb:shadeHex(stone,-0.12)});at(0.38,0.42,0.06,shadeHex(stone,0.2));});
  b(dx,0.014,(0.18+0.345)/2,1,0.028,0.165,shadeHex(stone,0.12));
  /* ---- the frames ---- */
  const zf=0.07,fr=(x,y,w,h,z,m)=>b(x,y,zf+(z||0),w,h,0.05,wood,m),gl=(x,y,w,h)=>b(x,y,zf,w,h,0.006,glass,{a:0.2});
  const arc=(o,rr,z,w,d,c,n)=>{const p=i=>{const a=Math.PI*i/n;return [o.x-Math.cos(a)*(o.w/2+rr),o.sp+Math.sin(a)*(o.ar+rr)];};for(let i=0;i<n;i++){const [xa,ya]=p(i),[xb,yb]=p(i+1);b((xa+xb)/2,(ya+yb)/2,z,Math.hypot(xb-xa,yb-ya)+0.02,w,d,c,{rz:Math.atan2(yb-ya,xb-xa)});}};
  holes.forEach((o,oi)=>{const y0=o.door?T.head:T.sill,m=0.1;
    /* the band of plaster round it, paler than the wall */
    if(o.ar){[-1,1].forEach(k=>b(o.x+k*(o.w/2+m/2),(T.sill+o.sp)/2,D+0.012,m,o.sp-T.sill,0.05,pale,{cb:shadeHex(pale,-0.08)}));arc(o,m/2,D+0.012,m,0.05,pale,20);arc(o,0.008,(D+0.02)/2,0.02,D-0.02,shadeHex(sun(T.top),-0.22),20);b(o.x,T.top+0.07,D+0.022,0.16,0.2,0.075,shadeHex(pale,0.15),{cb:shadeHex(pale,-0.06)});}
    else{[-1,1].forEach(k=>b(o.x+k*(o.w/2+m/2),(T.sill+T.top)/2,D+0.012,m,T.top-T.sill,0.05,pale,{cb:shadeHex(pale,-0.08)}));b(o.x,T.top+0.06,D+0.017,o.w+0.34,0.12,0.06,pale);b(o.x,T.top+0.13,D+0.027,o.w+0.42,0.03,0.08,shadeHex(pale,0.15));}
    /* its frame, set back in the wall: over the door a light of its own, that the leaves shut up against */
    [-1,1].forEach(k=>{if(!o.door)fr(o.x+k*(o.w/2-0.028),(y0+o.sp)/2,0.056,o.sp-y0);});if(o.door)b(o.x,T.head+0.03,zf,1,0.06,0.09,wood);
    if(o.ar){arc(o,-0.025,zf,0.05,0.05,wood,14);const n=10;for(let i=0;i<n;i++){const xa=o.x-o.w/2+o.w*i/n,h=Math.max(o.at(xa+0.001),o.at(xa+o.w/n-0.001));gl(xa+o.w/n/2,(o.sp+h)/2+(o.door?0.03:0),o.w/n+0.0005,h-o.sp-(o.door?0.06:0));}
      const sp=o.door?[36,72,108,144]:o.w>1.15?[45,90,135]:[90];sp.forEach(g=>{const a=g*Math.PI/180,ex=Math.cos(a)*(o.w/2-0.03),ey=Math.sin(a)*(o.ar-0.03),l=Math.hypot(ex,ey);b(o.x+ex/2,o.sp+ey/2,zf,l,0.026,0.03,wood,{rz:Math.atan2(ey,ex)});});}
    else{fr(o.x,T.top-0.03,o.w,0.06);if(o.door)gl(o.x,(T.head+0.06+T.top-0.06)/2,o.w,T.top-T.head-0.12);}
    if(o.door)return;
    fr(o.x,T.sill+0.035,o.w,0.07);const bar=o.ar?o.sp:2.02;fr(o.x,bar,o.w,0.045);gl(o.x,(T.sill+0.07+bar)/2,o.w-0.1,bar-T.sill-0.07);if(!o.ar)gl(o.x,(bar+T.top-0.06)/2,o.w-0.1,T.top-0.06-bar);
    const nb=Math.max(1,Math.round(o.w/(o.ar?0.8:1.15)));for(let i=1;i<nb;i++){const x=o.x0+o.w*i/nb;fr(x,(T.sill+(o.ar?o.sp:T.top))/2,0.04,(o.ar?o.sp:T.top)-T.sill);}
    if(!o.ar){const n2=Math.round(o.w/0.38);for(let i=1;i<n2;i++)b(o.x0+o.w*i/n2,(bar+T.top)/2,zf,0.022,T.top-bar,0.03,wood);}   /* the small panes along the top of a square window */
    [[-0.3,0.55],[-0.18,0.3],[0.26,0.42]].forEach(([k,h])=>b(o.x+k*o.w,1.25,zf+0.006,0.05,h*1.4,0.002,"#FFFFFF",{rz:-0.45,a:0.2}));   /* the sky in the glass */
    /* the ledge it stands on, and the skirt under it: glazed tiles by twos under an arch, panelled wood under a square window */
    b(o.x,T.sill+0.005,D/2+0.035,o.w+0.06,0.05,D+0.05,shadeHex(pale,0.1),{cb:shadeHex(pale,-0.12)});
    if(o.ar){const q=0.13,nx=Math.max(1,Math.round(o.w/q)),qw=o.w/nx,A=awn||mixHex(clay,"#2F5F66",0.75),B2=mixHex(pale,"#FFFFFF",0.3);for(let i=0;i<nx;i++)for(let j=0;j<3;j++){const on=(i+j)%2,c=on?A:B2;b(o.x0+qw*(i+0.5),0.018+0.118*(j+0.5),D-0.035,qw-0.01,0.108,0.012,shadeHex(c,(rnd(i*3+j,20+oi)-0.5)*0.16));if(!on)b(o.x0+qw*(i+0.5),0.018+0.118*(j+0.5),D-0.028,0.036,0.036,0.006,A,{rz:Math.PI/4});}}
    else{b(o.x,T.sill/2-0.01,D-0.035,o.w,T.sill-0.02,0.02,shadeHex(wood,-0.12));const np=Math.max(1,Math.round(o.w/0.62)),pw=o.w/np;for(let i=0;i<np;i++)b(o.x0+pw*(i+0.5),T.sill/2-0.005,D-0.02,pw-0.13,T.sill-0.17,0.02,shadeHex(wood,0.1),{cb:shadeHex(wood,-0.02)});}});
  /* a menu in its frame, on the pier by the door */
  {const p=piers.find(([a])=>Math.abs(a-dx-0.5)<1e-6),x=(p[0]+0.1+Math.min(p[1],p[0]+0.7)-0.1)/2;if(p[1]-p[0]>0.3){b(x,1.42,D+0.012,0.13,0.4,0.024,iron);b(x,1.42,D+0.026,0.1,0.36,0.006,"#F3EAD6");for(let i=0;i<6;i++)b(x,1.54-i*0.045,D+0.03,0.07-(i%3)*0.014,0.01,0.004,"#6A5B4C");}}
  /* ---- the awning: sun-worn cloth in stripes on an iron frame, its edge cut in rounds ---- */
  if(awn){const [ya,yl,out]=T.awn,a=holes[0].x0-0.12,c=holes[holes.length-1].x1+0.12,n=Math.max(6,Math.round((c-a)/0.27)),w=(c-a)/n,sl=Math.hypot(ya-yl,out),tl=Math.atan2(ya-yl,out),z0=D+0.02,white=mixHex(awn,"#FFF7E8",0.86),worn=mixHex(awn,"#FFF1DA",0.14);
    for(let i=0;i<n;i++){const col=i%2?white:worn,x=a+w*(i+0.5),t=(rnd(i,30)-0.5)*0.05;b(x,(ya+yl)/2,z0+out/2,w,0.022,sl,shadeHex(col,t),{rx:tl,cb:shadeHex(col,t-0.07)});b(x,yl-0.055,z0+out,w,0.11,0.014,shadeHex(col,t-0.08));
      F.push({s:"cyl",r:w/2,h:0.013,x,y:yl-0.11,z:z0+out,rx:Math.PI/2,sz:0.62,c:shadeHex(col,t-0.12)});}
    b((a+c)/2,ya+0.02,D+0.03,c-a+0.04,0.06,0.07,shadeHex(wood,-0.1));[a+0.02,c-0.02].forEach(x=>{b(x,yl+0.005,z0+out/2,0.02,0.02,out,iron);b(x,(ya+yl)/2-0.02,z0+out/2,0.016,0.016,sl,iron,{rx:tl});});}
  /* ---- the name: letters raised on a painted board, lit from within, so they are read at night, and the shade they throw on it ---- */
  const nm=[...String(s.name||"")].filter(ch=>T3ABC[ch]),y0=awn?T.awn[0]+0.06:T.top+0.24,room=H-0.1-y0,ink="#FBF1DC",board=mixHex(awn||wood,"#1D1916",awn?0.5:0.28),gw=nm.reduce((t,ch)=>t+t3AbcWide(ch)+1.9,-0.9)/4;   /* the word's width, for letters one tall (a stroke and a gap to each) */
  if(nm.length){const bh=Math.min(0.92,room),lh=Math.min(0.54,(bh-0.14)/1.26,(W-0.9)/gw),g=lh/4,st=g,tw=gw*lh,bw=Math.min(W-0.24,tw+0.42),yc=y0+Math.min(room/2,0.46),zb=D+0.05;
    b(0,yc,D+0.02,bw,lh*1.26+0.13,0.06,board,{cb:shadeHex(board,-0.2)});[-1,1].forEach(k=>{b(0,yc+k*(lh*0.63+0.05),D+0.03,bw+0.04,0.035,0.07,pale);b(k*bw/2,yc,D+0.03,0.035,lh*1.26+0.13,0.07,pale);});
    let x=-tw/2+st/2;nm.forEach(ch=>{T3ABC[ch].forEach(S=>{const Q=S.map(([p,q])=>[x+p*g,yc-lh/2+q*g]);Q.forEach(([X,Y],i)=>{F.push(t3Lit({s:"cyl",r:st/2,h:0.05,x:X,y:Y,z:zb+0.025,rx:Math.PI/2,c:ink,sign:1}));if(!i)return;const [P,q]=Q[i-1],l=Math.hypot(X-P,Y-q),a=Math.atan2(Y-q,X-P);F.push(t3Lit({s:"box",w:l,h:st,d:0.05,x:(X+P)/2,y:(Y+q)/2,z:zb+0.025,rz:a,c:ink,sign:1}));
      b((X+P)/2+g*0.24,(Y+q)/2-g*0.3,zb+0.002,l+st*0.8,st,0.004,shadeHex(board,-0.55),{rz:a});});});x+=(t3AbcWide(ch)+1.9)*g;});
    /* its lamps, on bent arms over the board, where there is room for them */
    const yt=yc+lh*0.63+0.09;if(H-yt>0.3){const n=bw>3?3:2;for(let i=0;i<n;i++){const lx=-bw/2+bw*(i+0.5)/n;b(lx,yt+0.13,D+0.13,0.022,0.022,0.26,iron);b(lx,yt+0.13,D+0.01,0.06,0.1,0.03,iron);F.push({s:"cone",r:0.085,h:0.09,x:lx,y:yt+0.1,z:D+0.27,c:iron},t3Lit({s:"sph",r:0.036,x:lx,y:yt+0.055,z:D+0.27,c:"#FFE3A8"}));}}
    /* a tall wall has three small openings under its eave, with their slats */
    if(H-yt>1.1)[-1,0,1].forEach(k=>{const x=k*W*0.27,y=H-0.62;b(x,y,D+0.012,0.5,0.5,0.04,pale);b(x,y,D+0.03,0.36,0.36,0.012,shadeHex(wood,-0.35));for(let i=0;i<5;i++)b(x,y-0.14+i*0.07,D+0.042,0.36,0.03,0.014,wood,{rx:0.5});b(x,y-0.27,D+0.03,0.58,0.04,0.09,shadeHex(pale,0.1));});}
  /* a lamp by the door, where no awning is in its way: over a person's head */
  if(!awn){const x=dx-0.5-T.jamb/2,y=2.36;b(x,y+0.14,D+0.08,0.024,0.024,0.16,iron);b(x,y+0.1,D+0.01,0.07,0.16,0.02,iron);F.push({s:"cone",r:0.09,h:0.08,x,y:y+0.09,z:D+0.16,c:iron},{s:"cyl",rt:0.07,rb:0.048,h:0.15,x,y:y-0.02,z:D+0.16,c:iron},t3Lit({s:"cyl",rt:0.074,rb:0.052,h:0.11,x,y:y-0.02,z:D+0.16,c:"#FFDF9A"}));}
  /* ---- the outside of the block's walls, where they stand over the building's roof ---- */
  const G=t3WalkRoof(s),bk=G.back;[-1,1].forEach(k=>r(k*(W/2-0.002),(H+3)/2,bk/2,0.006,H-3,-bk,sun(H),{cb:sun(3)}));r(0,(H+3)/2,bk+0.002,W,H-3,0.006,sun(H),{cb:sun(3)});
  if(ledge)t3WalkLedge(r,s,G,{wall,clay,pale,sun,arches});else t3WalkTiles(R,r,s,G,{wall,clay,pale,sun,rnd});
  return {front:F,roof:R};}
/* clay tiles over the whole room, in courses, up to a ridge along the middle of it and down behind; the end walls stand a little over
   them, coped; the eave is out over the wall on its rafters */
function t3WalkTiles(R,r,s,G,C){const D=T3WALKF.d,zo=D+T3WALKF.eave,RW=G.W-0.13,timber="#7A5535";
  [[zo,1],[G.back+0.03,-1]].forEach(([ze,k])=>{const run=Math.abs(ze-G.zr),dy=run*G.k,sl=Math.hypot(run,dy),tilt=Math.atan2(dy,run)*k,mid=(ze+G.zr)/2,y=z=>G.slope(z);
    r(0,y(mid)-0.03,mid,2*RW,0.06,sl+0.02,"#6B4A30",{rx:tilt});                                   /* the boards */
    const n=Math.round(2*RW/0.25),w=2*RW/n,nc=k>0?Math.max(3,Math.round(sl/0.52)):2;for(let i=0;i<n;i++)for(let j=0;j<nc;j++){const z=ze-k*run*(j+0.5)/nc+(k>0?0.03:0.02),t=C.rnd(i+j*53,21),c=mixHex(shadeHex(C.clay,(t-0.5)*0.3-(C.rnd(i+j*7,22)<0.08?0.2:0)),"#F3DDBE",C.rnd(i*5+j,23)*0.16);
      R.push({s:"cyl",rt:k>0?w*0.4:w*0.5,rb:k>0?w*0.5:w*0.4,h:sl/nc+(k>0?0.05:0.02),x:-RW+w*(i+0.5),y:y(z)+0.02,z,rx:Math.PI/2+tilt,sz:0.8,c});}});
  R.push({s:"cyl",r:0.11,h:2*RW,x:0,y:G.yr+0.02,z:G.zr,rz:Math.PI/2,c:shadeHex(C.clay,-0.08)});
  /* the end walls, in steps that follow the slope, and their coping */
  [-1,1].forEach(k=>{const x=k*(G.W-0.065),up=0.13;[[D,G.zr,1],[G.back+0.03,G.zr,-1]].forEach(([za,zb,q])=>{const run=Math.abs(za-zb),n=8;for(let i=0;i<n;i++){const z0=za+(zb-za)*i/n,z1=za+(zb-za)*(i+1)/n,y1=G.slope(z1)+up-0.02;r(x,(s.h-0.05+y1)/2,(z0+z1)/2,0.13,y1-s.h+0.05,Math.abs(z1-z0)+0.002,C.sun(s.h),{cb:C.sun(s.h*0.9)});}
      const m=(za+zb)/2,sl=Math.hypot(run,run*G.k);r(k*(G.W-0.085),G.slope(m)+up+0.01,m,0.17,0.06,sl+0.04,shadeHex(C.pale,0.05),{rx:Math.atan2(run*G.k,run)*q});});});
  /* the eave: rafters' ends, the board along them, and the shade it throws on the wall */
  const nr=Math.round(2*RW/0.56),ty=Math.atan(G.k),zm=D+T3WALKF.eave/2;for(let i=0;i<=nr;i++)r(-RW+0.08+(2*RW-0.16)*i/nr,G.slope(zm)-0.115,zm-0.01,0.09,0.11,T3WALKF.eave-0.02,timber,{rx:ty,cb:"#54381F"});
  r(0,G.slope(zo)-0.055,zo+0.004,2*RW,0.075,0.028,"#6B4A30");[[0.34,-0.08],[0.24,-0.15],[0.14,-0.24]].forEach(([h,q],i)=>r(0,s.h-h/2,D+0.008+i*0.002,s.w,h,0.003,shadeHex(C.sun(s.h),q)));}
/* a ledge: a flat roof behind a low wall, a moulded course along its foot, and over the middle of the front the wall rises in a curve,
   coped in clay */
function t3WalkLedge(r,s,G,C){const D=T3WALKF.d,H=s.h,L=T3WALKF.low,W=G.W,w1=C.sun(H),cope=mixHex(C.clay,"#F3DDBE",0.18);
  r(0,H+T3WALKF.slab/2,(G.back+D-0.02)/2,2*W,T3WALKF.slab,D-0.02-G.back,mixHex(C.clay,"#CFC2AC",0.6));
  /* the front, in upright strips as high as the curve, and the coping laid along it */
  const n=44,top=x=>H+L+G.crest(x),X=i=>-W+2*W*i/n;for(let i=0;i<n;i++){const xa=X(i),xb=X(i+1),y=Math.min(top(xa),top(xb)),y1=(top(xa)+top(xb))/2;r((xa+xb)/2,(H-0.005+y1-0.01)/2,D/2,xb-xa+0.002,y1-0.005-H,D,w1);
    r((xa+xb)/2,y1+0.03,D/2+0.005,Math.hypot(xb-xa,top(xb)-top(xa))+0.012,0.06,D+0.11,cope,{rz:Math.atan2(top(xb)-top(xa),xb-xa),cb:shadeHex(cope,-0.14)});}
  /* the course along its foot: three steps out, and blocks under them */
  [[0.05,0.07],[0.11,0.13],[0.17,0.2]].forEach(([y,o],i)=>r(0,H-0.04+y,D/2+o/2,2*W+0.0,0.06,D+o,shadeHex(C.pale,i*0.06-0.04),{cb:shadeHex(C.pale,-0.12)}));
  const nb=Math.round(2*W/0.24);for(let i=0;i<nb;i++)r(-W+2*W*(i+0.5)/nb,H-0.06,D+0.035,0.11,0.08,0.07,shadeHex(C.pale,-0.04));
  /* what is set in the curve: a round of glazed clay */
  if(s.rise>=0.35){const y=H+L+s.rise*0.42;r(0,y,D+0.012,0.32,0.32,0.03,cope,{rz:Math.PI/4});r(0,y,D+0.026,0.2,0.2,0.02,C.pale,{rz:Math.PI/4});}
  /* the low wall round the other three sides */
  [-1,1].forEach(k=>{r(k*(W-0.06),H+0.12,G.back/2,0.12,0.24,-G.back,w1);r(k*(W-0.07),H+0.26,G.back/2,0.14,0.05,-G.back,cope);});r(0,H+0.12,G.back+0.06,2*W,0.24,0.12,w1);r(0,H+0.26,G.back+0.07,2*W,0.05,0.14,cope);}
/* ---- WHAT IS INSIDE (held by test/lib/walkin-inside.js) ----
   t3WalkThings(s) one list of parts for each of s.things, in its order and in the shop's frame: the thing (kind, at, w, d, goods)
     standing on its own squares and no others (t3WalkAt(s).in takes a point of the world to the frame), its goods on it, the till
     on the counter. Each list is a piece of its own, so each can go to glass alone.
   t3WalkThingSee(g,s,q) once a frame while he is in the shop, last of all, the camera turned `q` quarters from the front: which of
     the things goes to glass so he is seen.
   HOW A THING STANDS (t3WalkSpot). Every kind is written once, in a frame of its own: x along it, z from its back (0) to its face
   (`dp`), and turned to face where it should: a counter away from its keeper, a shelf away from the wall it stands along (of two at a
   corner the longer), a table along its length. It keeps to its squares and out of the walls; a shelf alone reaches back past them, to
   the wall itself, over the strip between that nobody fits on, so it stands against its wall and not a hand's breadth off it.
   A rail and a mirror whose long side is at a wall stand as a shelf does; out on the floor, as a table does (grep "WHAT IS WORN").
   THE GOODS are the size a person would buy, measured against his hand, each made of what makes it that thing: a loaf's cuts, the
   shell on a sweet roll, a cake's layers. A row is one kind; which kinds, and how each lies, comes from the thing's place in the shop's
   list, so no two rows are the same, and the same shop is always laid the same.
   WHAT A PART SAYS OF ITSELF, for the check and drawn by nobody: `of` ("loaf", "roll", "cake", "till", or "on" for what the goods stand
   on), `it` which one of the goods, `row` its row, `till` which part of the till. */
const T3WALKTHING=Object.freeze({counter:0.86,table:0.74,boards:Object.freeze([[0.16,0.96],[0.5,0.72],[0.84,0.54],[1.17,0.38]]),shelf:1.46,edge:0.04,glass:0.3,ms:200});   /* `boards`: how high each board of a shelf lies and how far it comes out; `glass`: how much is left of a thing that hides him, `ms` how soon */
function t3WalkSpot(s,q){const A=t3WalkAt(s),w=q.w||1,d=q.d||1,a=A.in(q.at[0],q.at[1]),b=A.in(q.at[0]+w,q.at[1]+d),lim=s.w/2-WALKIN.side,own=(x,y)=>x>=q.at[0]&&x<q.at[0]+w&&y>=q.at[1]&&y<q.at[1]+d,
    B={left:Math.max(-lim,Math.min(a[0],b[0])),right:Math.min(lim,Math.max(a[0],b[0])),back:Math.max(-s.deep,Math.min(a[1],b[1])),front:Math.max(a[1],b[1])},side=(dx,dz)=>Math.abs(dx)>0.5?(dx>0?"right":"left"):dz>0?"front":"back",by={back:0,left:0,right:0,front:0},shut={};
  for(let y=q.at[1];y<q.at[1]+d;y++)for(let x=q.at[0];x<q.at[0]+w;x++){const m=A.in(x,y);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,v])=>{if(own(x+u,y+v))return;const n=A.in(x+u,y+v),k=side(n[0]-m[0],n[1]-m[1]);by[k]++;if(s.has(x+u,y+v))shut[k]=true;});}
  let back=B.right-B.left>=B.front-B.back?"back":"left",wall=false;
  if(q.kind==="counter"){const [kx,kz]=A.in(s.keeper[0]+0.5,s.keeper[1]+0.5);back=kx<B.left?"left":kx>B.right?"right":kz<B.back?"back":"front";}
  else if(q.kind==="rail"||q.kind==="mirror"){const W=Object.keys(by).filter(k=>!shut[k]&&by[k]===Math.max(w,d)).sort((m,n)=>by[n]-by[m]);if(W.length){back=W[0];wall=true;}}   /* its long side to a wall, or out on the floor */
  else if(q.kind==="shelf"){const W=Object.keys(by).filter(k=>!shut[k]).sort((m,n)=>by[n]-by[m]);if(W.length){back=W[0];wall=true;}}
  if(wall)B[back]=back==="left"?-lim:back==="right"?lim:back==="back"?-s.deep:B.front;
  const turn={back:0,left:Math.PI/2,right:-Math.PI/2,front:Math.PI}[back],along=back==="back"||back==="front",c=Math.round(Math.cos(turn)),n=Math.round(Math.sin(turn)),E=T3WALKTHING.edge,
    ox=along?(B.left+B.right)/2:B[back],oz=along?B[back]:(B.back+B.front)/2;
  return {len:(along?B.right-B.left:B.front-B.back)-2*E,dp:(along?B.front-B.back:B.right-B.left)-E,wall,put:L=>L.map(p=>{const x=p.x||0,z=p.z||0,r=Object.assign({},p,{x:ox+x*c+z*n,z:oz-x*n+z*c});if(turn)r.ry=(p.ry||0)+turn;return r;})};}
/* one of the goods, `k` its kind, standing at (x,y,z) and turned `t`; `v` picks among its colours. A loaf is 0.2 long and a roll 0.09,
   his hand being 0.11 */
const T3WALKGOODS=Object.freeze({
  /* a long loaf: a spindle rolled thin at its ends, three slanting cuts opened in the oven */
  long:(v)=>{const c=["#C07E3C","#CB8D4A","#B06E30"][v%3];return [{s:"sph",r:0.04,sx:3.5,sy:0.9,y:0.036,c,cb:shadeHex(c,-0.34)}].concat([-0.07,0,0.07].map(x=>({s:"box",w:0.062,h:0.012,d:0.013,x,y:0.069-Math.abs(x)*0.09,ry:0.5,c:"#EED3A0"})));},
  /* a round country loaf, floured on top, a cross cut in it */
  round:(v)=>{const c=["#CFA06A","#C4894E","#D8B07E"][v%3];return [{s:"sph",r:0.1,sy:0.62,y:0.062,c,cb:"#80481F"},{s:"box",w:0.12,h:0.01,d:0.015,y:0.121,ry:0.3,c:"#F3E4C2"},{s:"box",w:0.015,h:0.01,d:0.12,y:0.121,ry:0.3,c:"#F3E4C2"}];},
  /* a loaf baked in a tin: straight sides, its crown risen over them and darker */
  tin:(v)=>{const c=["#D49A56","#C98C49","#DBA766"][v%3];return [{s:"box",w:0.1,h:0.075,d:0.2,y:0.0375,c,cb:shadeHex(c,-0.12)},{s:"sph",r:0.057,sx:0.98,sy:0.8,sz:1.82,y:0.078,c:shadeHex(c,-0.3),cb:shadeHex(c,-0.08)},{s:"box",w:0.01,h:0.006,d:0.15,y:0.122,c:"#EBCB97"}];},
  /* a sweet roll under its sugar shell, scored in curves */
  shell:(v)=>{const c=["#F1B3BB","#F5E3B4","#8A5636"][v%3],k=shadeHex(c,-0.2);return [{s:"sph",r:0.046,sy:0.7,y:0.032,c,cb:"#A8692F"}].concat([-0.02,0,0.02].map(x=>({s:"box",w:0.006,h:0.006,d:0.062-Math.abs(x)*0.9,x,y:0.0625-Math.abs(x)*0.28,c:k})));},
  /* a small white roll with one cut along it */
  small:(v)=>{const c=["#D9A45C","#CD9449","#E0B26E"][v%3];return [{s:"sph",r:0.033,sx:1.5,sy:0.85,y:0.028,c,cb:shadeHex(c,-0.3)},{s:"box",w:0.06,h:0.007,d:0.009,y:0.0545,c:"#F2DDB2"}];},
  /* a cake of layers with bare sides, cream between, fruit on top */
  layers:(v)=>{const f=["#B8283A","#3F4C8C","#D2603A"][v%3],L=[];[0,1,2].forEach(i=>{t3WalkDisc(L,0.096,0.026,0.014+i*0.034,"#D9A860");t3WalkDisc(L,0.099,0.009,0.0315+i*0.034,"#FBF3E2");});
    for(let i=0;i<6;i++){const a=i*Math.PI/3;L.push({s:"cone",r:0.02,h:0.032,x:Math.cos(a)*0.062,z:Math.sin(a)*0.062,y:0.116,c:f,cb:shadeHex(f,-0.2)});}L.push({s:"cone",r:0.022,h:0.036,y:0.118,c:f,cb:shadeHex(f,-0.2)});return L;},
  /* an iced cake, its icing run down the side */
  iced:(v)=>{const [c,k]=[["#FBF1E4","#6B3B26"],["#F3C6CC","#FFF8EE"],["#6E4029","#F6E6CC"]][v%3],L=[];t3WalkDisc(L,0.1,0.098,0.049,c,shadeHex(c,-0.12));t3WalkDisc(L,0.103,0.012,0.103,k);
    for(let i=0;i<8;i++){const a=i*Math.PI/4+0.2,h=0.028+((i*5+v)%3)*0.013;L.push({s:"cyl",r:0.0125,h,x:Math.cos(a)*0.0955,z:Math.sin(a)*0.0955,y:0.1-h/2,c:k});L.push({s:"cone",r:0.0165,h:0.022,x:Math.cos(a+0.2)*0.077,z:Math.sin(a+0.2)*0.077,y:0.119,c});}return L;},
  /* a ring baked in a fluted tin, sugared on top */
  ring:(v)=>{const c=["#B9793B","#7B4A2C","#D3A052"][v%3],L=[{s:"torus",r:0.068,t:0.042,y:0.042,rx:Math.PI/2,c,cb:shadeHex(c,-0.35)},{s:"torus",r:0.068,t:0.024,y:0.066,rx:Math.PI/2,c:"#FAF3E6"}];for(let i=0;i<5;i++){const a=i*Math.PI*0.4;L.push({s:"box",w:0.022,h:0.012,d:0.014,x:Math.cos(a)*0.068,z:Math.sin(a)*0.068,y:0.092,ry:-a,c:["#C0392B","#3E8E5A","#E8A33D"][i%3]});}return L;},
  /* a flat tart in a crimped crust, fruit laid in rings */
  tart:(v)=>{const f=["#D9573A","#C8364A","#E8B03E"][v%3],L=[];t3WalkDisc(L,0.1,0.03,0.015,"#C98F4C","#A86C30");L.push({s:"torus",r:0.1,t:0.0105,y:0.031,rx:Math.PI/2,c:"#D9A25C"});t3WalkDisc(L,0.09,0.006,0.032,"#F3DFA6");
    [[7,0.066],[3,0.028]].forEach(([n,r])=>{for(let i=0;i<n;i++){const a=i*2*Math.PI/n+r*9;L.push({s:"cone",r:0.021,h:0.024,x:Math.cos(a)*r,z:Math.sin(a)*r,y:0.047,c:f,cb:shadeHex(f,-0.2)});}});return L;}});
/* a flat round of 20 sides, two of ten turned half a side apart, as a cake seen up close asks */
function t3WalkDisc(L,r,h,y,c,cb){[0,Math.PI/10].forEach(ry=>L.push(Object.assign({s:"cyl",r,h,y,ry,c},cb?{cb}:{})));}
/* WHAT IS WORN, AND WHAT IS CARRIED (2026-12-25; test/lib/walkin-wear.js): the goods of a shop of clothes and of a shop of bags, and the
   things they are shown on (a rail, a dressmaker's form, a post with hooks, a mirror). Written as the loaves are: one of the goods at (0,0,0), `v` picking among its colours, each made
   the way the thing is: cloth cut in panels and sewn, folded round its own collar, a bag of sides, a flap and a strap. What STANDS
   has its foot at 0; what HANGS (T3WALKLAID's `hung`) has the top of its hook at 0 and all of it below. Flat and wide along x, its
   front to z. His hand is 0.11: a shirt is four hands long, a dress six, a handbag two across.
   Boxes and flattened cylinders alone (a ring is 168 triangles, a strap of five boxes 60). */
const T3CLOTH=Object.freeze(["#C8553D","#EFE3CC","#3F6C7A","#E0A73E","#7E8F5C","#D98C7A","#F6F1E6","#5B4A6E","#8FB3B0","#A63D40"]),T3DENIM=Object.freeze(["#3E5877","#56749A","#2C3B52","#B79B6E","#6E7F68","#8A6A4C"]),T3HIDE=Object.freeze(["#A65A2E","#2F2A28","#C79055","#7D2E33","#3F6A5D","#D9B98C","#5A3A28","#C96F4A"]),T3PACK=Object.freeze(["#2F5D73","#D9803A","#5F7048","#B23A3E","#E2B23C","#454A5C"]),
  T3WOVEN=Object.freeze([["#D8323C","#F4C63A","#2E7D5B"],["#1F6FA8","#F08A2C","#F5EBD6"],["#C2387E","#3FA796","#F6D04D"],["#2E8B57","#F5EBD6","#D8323C"],["#E8772E","#5A3E8C","#F4C63A"]]);
const t3Of=(L,v)=>L[((v%L.length)+L.length)%L.length],t3Bx=(x,y,z,w,h,d,c,m)=>Object.assign({s:"box",x,y,z,w,h,d,c},m||{}),t3Tb=(y,rt,rb,h,sz,c,m)=>Object.assign({s:"cyl",rt,rb,h,y,sz,c},m||{});   /* a box, and a tube of cloth that is pressed flat */
/* a strap or a handle: a band through the points [x,y], `t` thick and `d` wide */
const t3Strap=(P,z,t,d,c)=>P.slice(1).map((p,i)=>{const a=P[i],l=Math.hypot(p[0]-a[0],p[1]-a[1]);return t3Bx((a[0]+p[0])/2,(a[1]+p[1])/2,z,l+t*0.7,t,d,c,{rz:Math.atan2(p[1]-a[1],p[0]-a[0])});});
const t3Bow=(w,y0,y1)=>[[-w,y0],[-w*0.72,y0+(y1-y0)*0.72],[-w*0.25,y1],[w*0.25,y1],[w*0.72,y0+(y1-y0)*0.72],[w,y0]];
const t3Hook=()=>[t3Bx(0,-0.022,0,0.007,0.05,0.007,"#8C8F92"),t3Bx(0,-0.052,0,0.15,0.012,0.012,"#B98A52")];   /* a hanger: its hook and its wood */
/* a pile of one thing folded, `n` of them `h` thick each, a little less square as it grows; the seam of each shows as a darker line */
const t3Pile=(v,n,w,h,d,tone,top)=>{const L=[];for(let i=0;i<n;i++){const k=((v*7+i*5)%5-2)*0.0022,c=tone(i);L.push(t3Bx(k,h*(i+0.5),-k*0.7,w,h*0.8,d,c,{cb:shadeHex(c,-0.16)}));if(i<n-1)L.push(t3Bx(k,h*(i+1),0,w-0.01,h*0.24,d-0.012,shadeHex(c,-0.38)));}return L.concat(top(h*n-h*0.1,tone(n-1)));};
const T3WALKWEAR=Object.freeze({
  /* ---- folded ---- shirts folded round a card: the collar and the first buttons up */
  collars:v=>{const c=t3Of(T3CLOTH,v),p=mixHex(c,"#FFFFFF",0.42);return t3Pile(v,3+((v*3)%4+4)%4,0.165,0.025,0.205,i=>i%2?shadeHex(c,-0.07):c,(y,t)=>[t3Bx(-0.026,y+0.008,0.066,0.055,0.014,0.03,p,{ry:0.55}),t3Bx(0.026,y+0.008,0.066,0.055,0.014,0.03,p,{ry:-0.55}),t3Bx(0,y+0.003,-0.02,0.016,0.006,0.14,p),t3Bx(0.045,y+0.003,-0.0,0.04,0.005,0.045,shadeHex(t,-0.12))]);},
  /* thick knitted ones, in fewer folds, ribs down the front and a round neck */
  knits:v=>{const c=t3Of(T3CLOTH,v*3+1);return t3Pile(v,2+((v%3)+3)%3,0.18,0.04,0.2,i=>mixHex(c,"#FFF4E0",i%2*0.16),(y,t)=>[t3Tb(y+0.004,0.038,0.042,0.012,0.7,shadeHex(t,-0.35),{z:0.062}),t3Bx(-0.05,y+0.003,-0.02,0.014,0.007,0.15,shadeHex(t,-0.13)),t3Bx(0,y+0.003,-0.035,0.014,0.007,0.12,shadeHex(t,-0.13)),t3Bx(0.05,y+0.003,-0.02,0.014,0.007,0.15,shadeHex(t,-0.13))]);},
  /* trousers folded in three, a back pocket up, and the maker's patch */
  legs:v=>{const c=t3Of(T3DENIM,v),s=mixHex(c,"#F0C98A",0.55);return t3Pile(v,3+((v%3)+3)%3,0.145,0.031,0.215,i=>shadeHex(c,(i%3-1)*0.08),(y,t)=>[t3Bx(0.0,y+0.003,0.035,0.075,0.006,0.08,shadeHex(t,-0.13)),t3Bx(0,y+0.0055,0.069,0.075,0.004,0.006,s),t3Bx(0,y+0.0045,0.098,0.143,0.007,0.014,shadeHex(t,-0.2)),t3Bx(-0.045,y+0.007,0.094,0.036,0.006,0.02,"#A9713F")]);},
  /* dresses folded square, a printed cloth, tied with a ribbon */
  prints:v=>{const c=t3Of(T3CLOTH,v*3+2),k=t3Of(T3CLOTH,v+4);return t3Pile(v,2+((v%2)+2)%2,0.175,0.03,0.2,i=>i%2?mixHex(c,"#FFFFFF",0.25):c,y=>[t3Bx(0,y+0.003,0,0.02,0.006,0.203,k),[-0.055,-0.06],[0.05,-0.035],[-0.045,0.05],[0.06,0.065]].map(p=>Array.isArray(p)?t3Bx(p[0],y+0.002,p[1],0.022,0.005,0.022,"#FBF3E0",{ry:0.7}):p));},
  /* ---- on a hanger ---- a shirt: a yoke that slopes to the shoulders, the body, its sleeves hanging, a collar and buttons */
  shirt:v=>{const c=t3Of(T3CLOTH,v),d=shadeHex(c,-0.2),p=mixHex(c,"#FFFFFF",0.42),l=v%2?0.29:0.15;return t3Hook().concat([t3Tb(-0.077,0.034,0.116,0.05,0.32,c),t3Tb(-0.262,0.116,0.108,0.32,0.32,c,{cb:d}),t3Bx(0,-0.25,0.036,0.016,0.33,0.006,p),t3Bx(0.052,-0.17,0.034,0.045,0.05,0.006,d)],[-1,1].map(k=>t3Bx(k*(0.122+l*0.11),-0.1-l/2,0,0.055,l,0.05,c,{rz:k*0.2,cb:d})),[-1,1].map(k=>t3Bx(k*0.021,-0.06,0.026,0.044,0.022,0.016,p,{rz:k*0.55})));},
  /* a knitted one, its stripes knitted in, right round */
  jersey:v=>{const c=t3Of(T3CLOTH,v*3+1),k=t3Of(T3CLOTH,v*3+5),d=shadeHex(c,-0.2);return t3Hook().concat([t3Tb(-0.077,0.04,0.118,0.05,0.34,c),t3Tb(-0.25,0.118,0.114,0.3,0.34,c,{cb:d}),t3Tb(-0.165,0.1195,0.119,0.03,0.34,k),t3Tb(-0.235,0.1185,0.118,0.03,0.34,k),t3Tb(-0.408,0.112,0.108,0.022,0.34,d)],[-1,1].map(j=>t3Bx(j*0.153,-0.225,0,0.056,0.25,0.052,c,{rz:j*0.2,cb:k})));},
  /* a summer dress: straps, a bodice, a belt, and a full skirt with a band at its hem */
  dress:v=>{const c=t3Of(T3CLOTH,v*3+2),k=t3Of(T3CLOTH,v+4),d=shadeHex(c,-0.18);return t3Hook().concat([-1,1].map(j=>t3Bx(j*0.052,-0.075,0,0.018,0.06,0.03,c)),[t3Tb(-0.168,0.084,0.066,0.14,0.42,c),t3Tb(-0.247,0.069,0.069,0.024,0.46,k),t3Tb(-0.42,0.068,0.148,0.33,0.4,c,{cb:d}),t3Tb(-0.596,0.148,0.154,0.026,0.4,k),t3Bx(-0.035,-0.38,0.033,0.02,0.02,0.02,"#FBF3E0",{rz:0.7}),t3Bx(0.04,-0.45,0.04,0.02,0.02,0.02,"#FBF3E0",{rz:0.7}),t3Bx(-0.03,-0.52,0.046,0.02,0.02,0.02,"#FBF3E0",{rz:0.7})]);},
  /* a long one with sleeves, cut straight and buttoned to the knee */
  tunic:v=>{const c=t3Of(T3CLOTH,v*3+3),d=shadeHex(c,-0.2),k=mixHex(c,"#FFFFFF",0.5);return t3Hook().concat([t3Tb(-0.077,0.036,0.108,0.05,0.32,c),t3Tb(-0.2,0.108,0.084,0.2,0.34,c),t3Tb(-0.46,0.084,0.128,0.33,0.34,c,{cb:d}),t3Tb(-0.305,0.087,0.087,0.018,0.4,shadeHex(c,-0.35)),t3Bx(0,-0.2,0.036,0.018,0.2,0.006,k)],[-1,1].map(j=>t3Bx(j*0.122,-0.155,0,0.052,0.125,0.05,c,{rz:j*0.22,cb:k})));},
  /* trousers held by the waist: a band, the seat, two legs, a pocket's stitching */
  jeans:v=>{const c=t3Of(T3DENIM,v),d=shadeHex(c,-0.2),k=mixHex(c,"#F0C98A",0.55),q=v%2?0.044:0.058;return t3Hook().concat([t3Tb(-0.071,0.083,0.084,0.026,0.4,shadeHex(c,-0.14)),t3Tb(-0.139,0.084,0.096,0.11,0.42,c),t3Bx(0,-0.077,0.034,0.018,0.018,0.006,k),t3Bx(-0.05,-0.115,0.035,0.045,0.006,0.006,k,{rz:0.5}),t3Bx(0.05,-0.115,0.035,0.045,0.006,0.006,k,{rz:-0.5})],[-1,1].map(j=>t3Tb(-0.405,0.05,q,0.43,0.72,c,{x:j*0.049,cb:d})),[-1,1].map(j=>t3Tb(-0.612,q+0.002,q+0.002,0.018,0.72,mixHex(c,"#FFFFFF",0.2),{x:j*0.049})));},
  /* ---- bags ---- a satchel: two sides and a gusset, a flap buckled over, a short handle */
  satchel:v=>{const c=t3Of(T3HIDE,v),d=shadeHex(c,-0.3);return [t3Bx(0,0.066,0,0.19,0.132,0.07,c,{cb:d}),t3Bx(0,0.134,0,0.2,0.012,0.078,c),t3Bx(0,0.1,0.041,0.2,0.074,0.01,shadeHex(c,0.1),{cb:c}),t3Bx(-0.052,0.07,0.048,0.018,0.075,0.006,d),t3Bx(0.052,0.07,0.048,0.018,0.075,0.006,d),t3Bx(-0.052,0.056,0.052,0.024,0.018,0.006,"#D9B45A"),t3Bx(0.052,0.056,0.052,0.024,0.018,0.006,"#D9B45A")].concat(t3Strap([[-0.05,0.138],[-0.036,0.182],[0.036,0.182],[0.05,0.138]],0,0.012,0.02,d));},
  /* a shopper: soft sides, open at the top, two long handles */
  shopper:v=>{const c=t3Of(T3HIDE,v+3),d=shadeHex(c,-0.28);return [t3Tb(0.082,0.112,0.092,0.164,0.46,c,{cb:d}),t3Tb(0.165,0.105,0.105,0.003,0.42,"#3A2C26"),t3Bx(0,0.092,0.045,0.05,0.032,0.012,mixHex(c,"#FFFFFF",0.3))].concat(...[-1,1].map(k=>t3Strap([[-0.052,0.13],[-0.044,0.222],[0,0.248],[0.044,0.222],[0.052,0.13]],k*0.044,0.01,0.012,d)));},
  /* a bucket drawn shut with a cord, its strap over it */
  bucket:v=>{const c=t3Of(T3HIDE,v*3+2),d=shadeHex(c,-0.32);return [t3Tb(0.012,0.077,0.075,0.024,0.86,d),t3Tb(0.082,0.066,0.077,0.118,0.86,c,{cb:shadeHex(c,-0.14)}),t3Tb(0.151,0.079,0.06,0.024,0.86,shadeHex(c,0.12)),t3Bx(-0.012,0.105,0.066,0.008,0.07,0.008,"#E8D2A2",{rz:0.15}),t3Bx(0.014,0.11,0.066,0.008,0.06,0.008,"#E8D2A2",{rz:-0.15})].concat(t3Strap([[-0.068,0.14],[-0.05,0.226],[0,0.25],[0.05,0.226],[0.068,0.14]],0,0.012,0.018,d));},
  /* a round one, two discs with a band between, for an evening */
  moon:v=>{const c=t3Of(T3HIDE,v+4),d=shadeHex(c,-0.3);return [{s:"cyl",r:0.088,h:0.058,y:0.088,rx:Math.PI/2,c:d},{s:"cyl",r:0.08,h:0.068,y:0.088,rx:Math.PI/2,c,cb:shadeHex(c,-0.12)},t3Bx(0,0.165,0,0.045,0.02,0.072,d),t3Bx(0,0.138,0.036,0.022,0.028,0.008,"#D9B45A")].concat(t3Strap([[-0.072,0.14],[-0.056,0.218],[0,0.246],[0.056,0.218],[0.072,0.14]],0,0.009,0.012,d));},
  /* a day pack: a rounded back, a pocket on its face, a loop to lift it by, its straps behind */
  daypack:v=>{const c=t3Of(T3PACK,v),d=shadeHex(c,-0.26),k=t3Of(["#C99A5B","#F0E4CC","#2C2F38"],v),h=Math.PI/2;return [t3Bx(0,0.1,0,0.19,0.18,0.1,c,{cb:d}),{s:"cyl",r:0.095,h:0.1,y:0.19,rx:h,sz:0.7,c},t3Bx(0,0.02,0.004,0.196,0.04,0.104,k),t3Bx(0,0.085,0.064,0.145,0.09,0.034,shadeHex(c,0.08),{cb:c}),{s:"cyl",r:0.0725,h:0.034,y:0.13,z:0.064,rx:h,sz:0.42,c:shadeHex(c,0.08)},t3Bx(0,0.128,0.083,0.12,0.007,0.004,k),t3Bx(0.045,0.114,0.085,0.008,0.028,0.004,k)].concat([-1,1].map(j=>t3Bx(j*0.06,0.13,-0.058,0.032,0.2,0.018,d)),t3Strap([[-0.028,0.25],[-0.022,0.282],[0.022,0.282],[0.028,0.25]],-0.03,0.01,0.014,d));},
  /* one that rolls shut, two straps buckled down its face, its foot of leather */
  rolltop:v=>{const c=t3Of(T3PACK,v*5+2),d=shadeHex(c,-0.24),k="#8A5A34";return [t3Bx(0,0.115,0,0.18,0.23,0.098,c,{cb:d}),t3Bx(0,0.026,0,0.188,0.052,0.106,k,{cb:shadeHex(k,-0.25)}),{s:"cyl",r:0.028,h:0.188,y:0.244,z:0.012,rz:Math.PI/2,c:shadeHex(c,0.1)},t3Bx(0,0.098,0.06,0.12,0.082,0.024,shadeHex(c,-0.1)),t3Bx(0,0.142,0.062,0.128,0.022,0.03,c)].concat(...[-1,1].map(j=>[t3Bx(j*0.052,0.176,0.055,0.018,0.13,0.008,k),t3Bx(j*0.052,0.145,0.079,0.024,0.018,0.006,"#D9B45A"),t3Bx(j*0.058,0.12,-0.057,0.03,0.2,0.016,d)]),t3Strap([[-0.026,0.258],[-0.02,0.29],[0.02,0.29],[0.026,0.258]],-0.025,0.01,0.014,k));},
  /* the bag for the market: flat bands woven over and under each other in bright colours, a bound edge, two handles */
  plaid:v=>{const [c,k,j]=t3Of(T3WOVEN,v),L=[t3Bx(0,0.1,0,0.22,0.2,0.11,c,{cb:shadeHex(c,-0.2)}),t3Bx(0,0.2015,0,0.2,0.003,0.092,"#3B2B2A")];[-0.066,0,0.066].forEach(x=>L.push(t3Bx(x,0.099,0,0.022,0.196,0.114,k)));[0.045,0.1,0.155].forEach(y=>L.push(t3Bx(0,y,0,0.224,0.018,0.117,j)));
    [-0.066,0,0.066].forEach((x,i)=>L.push(t3Bx(x,0.1+(i%2?0:0.055),0,0.022,0.018,0.1195,k)));L.push(t3Bx(0,0.194,0,0.226,0.014,0.118,shadeHex(c,-0.12)));return L.concat(...[-1,1].map(q=>t3Strap([[-0.05,0.17],[-0.04,0.262],[0.04,0.262],[0.05,0.17]],q*0.062,0.012,0.012,j)));},
  /* one plaited of palm: round at the foot, wide at the mouth, two rows dyed, handles of leather */
  palm:v=>{const c=["#D9B777","#CFA862","#E3C78E"][((v%3)+3)%3],k=t3Of(T3WOVEN,v+1)[0];return [t3Tb(0.09,0.122,0.084,0.18,0.62,c,{cb:shadeHex(c,-0.24)}),t3Tb(0.181,0.113,0.113,0.003,0.6,"#5B4327"),t3Tb(0.118,0.1125,0.108,0.022,0.63,k),t3Tb(0.075,0.102,0.099,0.012,0.63,k),t3Tb(0.172,0.1245,0.1225,0.016,0.62,shadeHex(c,-0.14))].concat(...[-1,1].map(q=>t3Strap([[-0.052,0.14],[-0.04,0.246],[0.04,0.246],[0.052,0.14]],q*0.07,0.012,0.014,"#8A5230")));}});
/* what each is; how much of a row it takes and how deep it is; how far out of square it may lie, in radians; how tall, for one that hangs by its handle */
const T3WALKWEAROF=Object.freeze({collars:["pile",0.195,0.21,0.1],knits:["pile",0.205,0.205,0.1],legs:["pile",0.172,0.22,0.1],prints:["pile",0.2,0.205,0.12],
  shirt:["shirt",0.088,0.3,0.22],jersey:["shirt",0.092,0.3,0.22],dress:["dress",0.115,0.31,0.24],tunic:["dress",0.1,0.3,0.22],jeans:["trousers",0.095,0.2,0.2],
  satchel:["handbag",0.235,0.09,0.34,0.188],shopper:["handbag",0.255,0.105,0.34,0.253],bucket:["handbag",0.2,0.14,0.6,0.256],moon:["handbag",0.21,0.075,0.34,0.25],daypack:["backpack",0.235,0.17,0.34,0.287],rolltop:["backpack",0.225,0.165,0.34,0.295],plaid:["marketbag",0.27,0.14,0.3,0.268],palm:["marketbag",0.285,0.16,0.4,0.252]});
/* what each of the goods is laid out as: `laid` on a board, a table or in the counter's glass, `hung` from a rail or worn by a form */
const T3WALKLAID=Object.freeze({shirts:{laid:["collars","knits"],hung:["shirt","jersey"]},trousers:{laid:["legs"],hung:["jeans"]},dresses:{laid:["prints"],hung:["dress","tunic"]},
  handbags:{laid:["satchel","shopper","bucket","moon"],hung:["shopper","satchel","moon","bucket"],bag:true},backpacks:{laid:["daypack","rolltop"],hung:["rolltop","daypack"],bag:true},marketbags:{laid:["plaid","palm"],hung:["plaid","palm"],bag:true}});
/* the things they are shown on; what goods hang from says `of:"bar"`, and what hangs says `hung` */
const T3RAIL=Object.freeze({foot:0.13,low:0.79,bar:1.02,high:1.34,peg:Object.freeze([1.02,1.42]),bench:0.44,mirror:1.42});
function t3WalkWear({q,n,W,D,L,b,set,rnd,wood,pale,dark,metal,wall,row}){const R=T3RAIL,G=T3WALKLAID[q.goods],iron="#3A3532",brass="#B98C3A",hung={hung:true},zc=D/2;
  /* the low board under all of it, that keeps his toes off the goods, and is what stops him */
  const foot=(top,z1)=>{b(0,(top-0.03)/2,z1/2,W-0.07,top-0.03,z1-0.05,dark);b(0,top-0.015,z1/2,W,0.03,z1,pale,{cb:wood});};
  /* goods side by side on a bar at (y,z) from x0 to x1, each seen from its side, in runs of one style: three or four sizes of it, and then another colour */
  const run=(k,x0,x1,y,z,r)=>{const [,p]=T3WALKOF[k],m=Math.max(1,Math.floor((x1-x0)/p));let v=r*3+n,left=2+Math.floor(rnd(r,41)*3);for(let i=0;i<m;i++){if(left--<=0){v++;left=2+Math.floor(rnd(r*31+i,42)*2);if(m>6&&rnd(r*31+i,43)<0.5)continue;}   /* a gap where one was sold */
      set(k,x0+(x1-x0)*(i+0.5)/m,y,z,Math.PI/2+(rnd(r*31+i,44)-0.5)*T3WALKOF[k][3],v,r,hung);}};
  const bar=(x,y,z,w)=>b(x,y+0.005,z,w,0.02,0.02,brass,{of:"bar"});
  if(q.kind==="mirror"){const w=Math.min(0.74,W*0.8),h=R.mirror,z=wall?0.07:zc-0.12,y0=R.foot+0.06,ym=(y0+h)/2,cloth=t3Of(T3CLOTH,n+2);foot(R.foot,D);
    b(0,ym,z,w,h-y0,0.05,wood,{cb:dark});b(0,ym,z+0.03,w-0.11,h-y0-0.11,0.006,"#E6F0F0",{cb:"#A9C3CB",of:"glass"});[[-0.12,0.5,0.045],[-0.04,0.34,0.02],[0.13,0.42,0.03]].forEach(([x,l,t])=>b(x,ym+x*0.6,z+0.0345,t,l,0.002,"#FBFFFF",{rz:-0.5}));   /* the glass, and the light in it */
    b(0,h+0.015,z,w+0.06,0.05,0.08,wood);b(0,y0-0.03,z+0.02,w+0.06,0.06,0.12,wood,{cb:dark});if(!wall)[-1,1].forEach(k=>b(k*(w/2+0.035),0.55,z,0.04,0.9,0.06,dark));
    const zs=D-0.22;L.push({s:"cyl",r:0.15,h:0.17,x:W*0.12,y:R.foot+0.085,z:zs,c:cloth,cb:shadeHex(cloth,-0.25)},{s:"cyl",r:0.155,h:0.03,x:W*0.12,y:R.foot+0.17,z:zs,c:shadeHex(cloth,0.12)});return;}   /* and a stool, to try on what is for sale */
  if(q.kind==="form"||q.kind==="hooks"){const m=Math.max(1,Math.round(W/0.95)),cw=W/m;foot(R.foot,D);for(let i=0;i<m;i++){const x=-W/2+cw*(i+0.5),r=row();
      /* a square's two dressmaker's forms, one before the other and lower: each its foot, its pole, a neck and the knob on it, in what is for sale; and a pile of the same at their feet */
      if(q.kind==="form"){[[-0.2,-0.17,0.22],[0.19,0.13,0.04]].forEach(([u,z,up],j)=>{const k=G?G.hung[(i+j+n)%G.hung.length]:"",y=(k==="jeans"?0.79:0.84)+up,X=x+u,Z=zc+z;L.push({s:"cyl",r:0.13,h:0.02,x:X,y:R.foot+0.01,z:Z,c:iron});b(X,(R.foot+y-0.08)/2,Z,0.026,y-0.08-R.foot,0.026,iron);
          if(!k)L.push({s:"cyl",rt:0.1,rb:0.075,h:0.2,x:X,y:y-0.16,z:Z,sz:0.6,c:"#E4D3B4"},{s:"cyl",rt:0.075,rb:0.105,h:0.14,x:X,y:y-0.33,z:Z,sz:0.62,c:"#E4D3B4"});
          if(k!=="jeans")L.push({s:"cyl",rt:0.032,rb:0.042,h:0.07,x:X,y:y-0.03,z:Z,c:"#E4D3B4"});L.push({s:"sph",r:0.034,sy:0.7,x:X,y:k==="jeans"?y-0.045:y+0.018,z:Z,c:wood});b(X,y-0.002,Z,0.03,0.012,0.03,brass,{of:"bar"});if(k)set(k,X,y,Z,(rnd(r+j,45)-0.5)*0.5+(j?0.2:-0.15),r*2+j*4+n,r,hung);});
        if(G){const r2=row();set(G.laid[(i+n)%G.laid.length],x-0.24,R.foot,zc+0.27,0.25,r2+n,r2);}}
      else{const H=1.3;L.push({s:"cyl",r:0.15,h:0.03,x,y:R.foot+0.015,z:zc,c:iron},{s:"sph",r:0.045,x,y:H+0.02,z:zc,c:brass});b(x,(R.foot+H)/2,zc,0.05,H-R.foot,0.05,wood,{cb:dark});   /* a post with hooks, two rounds of them, and three bags stood at its foot */
        [[H-0.1,4,0.25,0.78],[0.78,4,0.25,0]].forEach(([y,c,o,t0],j)=>{for(let e=0;e<c;e++){const a=t0+e*2*Math.PI/c,sx=Math.sin(a),cz=Math.cos(a);b(x+sx*o/2,y,zc+cz*o/2,0.018,0.018,o,brass,{ry:a});b(x+sx*o,y+0.012,zc+cz*o,0.03,0.04,0.03,brass,{ry:a,of:"bar"});
            if(G){const k=G.hung[(j*2+e+n)%G.hung.length];set(k,x+sx*(o+0.01),y+0.006-T3WALKOF[k][4],zc+cz*(o+0.01),a,r*5+j*3+e,r,hung);}}});
        if(G){const r2=row(),v=Math.min(0.29,D/2-0.14);[[0.31,v,0.35],[-0.31,v,-0.35],[0.31,-v,1.9]].forEach(([u,z,t],e)=>set(G.laid[(e+n+1)%G.laid.length],x+u,R.foot,zc+z,t,r2*7+e+2,r2));}}}return;}
  /* a rail. Bags: pegs in a boarded wall, a bench of them below; or, on the floor, a bar with bags to either side */
  if(G&&G.bag){const slot=0.31,m=Math.max(1,Math.floor((W-0.06)/slot)),st=(W-0.06)/m,tall=wall?1.56:R.bar,one=(k,x,y,z,t,v,r)=>set(k,x,y-T3WALKOF[k][4],z,t+(rnd(v,46)-0.5)*0.16,v,r,hung);
    if(wall){b(0,(R.bench-0.03)/2,(D-0.05)/2,W-0.05,R.bench-0.03,D-0.1,mixHex(wood,pale,0.25),{cb:dark});b(0,R.bench-0.015,D/2,W,0.03,D,pale,{cb:wood});for(let i=0;i<m;i++)b(-W/2+0.03+st*(i+0.5),0.22,D-0.093,st-0.03,0.32,0.012,mixHex(wood,pale,0.45),{cb:wood});   /* the bench, with drawers in its face */
      b(0,(R.bench+tall)/2,0.02,W,tall-R.bench,0.04,pale,{cb:mixHex(wood,pale,0.5)});for(let i=1;i<Math.round((tall-R.bench)/0.17);i++)b(0,R.bench+0.17*i,0.041,W,0.008,0.004,wood);b(0,tall+0.015,0.05,W,0.04,0.1,wood);
      R.peg.forEach((y,j)=>{const r=row();b(0,y+0.012,0.046,W-0.04,0.045,0.014,wood);for(let i=0;i<m;i++){const x=-W/2+0.03+st*(i+0.5),k=G.hung[(j+n)%G.hung.length];b(x,y+0.01,0.1,0.016,0.016,0.11,brass);b(x,y+0.012,0.15,0.02,0.036,0.014,brass,{of:"bar"});one(k,x,y,0.145,0,r*7+i,r);}});
      [D-0.17,D-0.42].forEach((z,j)=>{const r=row(),k=G.laid[(n+j)%G.laid.length],w=T3WALKOF[k][1]+0.05,c=Math.max(1,Math.floor((W-0.1)/w)-j);for(let i=0;i<c;i++)set(k,-W/2+0.05+(W-0.1)*(i+0.5)/c,R.bench,z+(rnd(r*9+i,47)-0.5)*0.05,(rnd(r*9+i,48)-0.5)*0.3,r*7+i,r);});}
    else{foot(R.foot,D);[-1,1].forEach(e=>{b(e*(W/2-0.03),(R.foot+tall)/2,zc,0.04,tall-R.foot,0.06,wood,{cb:dark});b(e*(W/2-0.03),tall-0.02,zc,0.045,0.05,0.5,wood);});
      [-1,1].forEach((e,j)=>{const r=row();bar(0,tall-0.03,zc+e*0.2,W-0.08);for(let i=0;i<m;i++)one(G.hung[(i+j+n)%G.hung.length],-W/2+0.03+st*(i+0.5),tall-0.015,zc+e*0.2,e>0?0:Math.PI,r*7+i,r);});
      const k=G.laid[(n+1)%G.laid.length];[-1,1].forEach((e,j)=>{const r=row(),c=Math.max(1,Math.floor((W-0.14)/(T3WALKOF[k][1]+0.02)));for(let i=0;i<c;i++)set(k,-W/2+0.07+(W-0.14)*(i+0.5)/c,R.foot,zc+e*0.24,(e>0?0:Math.PI)+(rnd(r*9+i,48)-0.5)*0.3,r*7+i+3,r);});}return;}
  /* clothes. At a wall: boards behind, a shelf over, and bay by bay a run of them side on and three facing him, one before the other; shirts, being short, on two bars */
  foot(R.foot,D);const K=G?G.hung:[],short=q.goods==="shirts";
  if(wall){const H=1.58,bays=Math.max(1,Math.round(W/1.15)),bw=(W-0.04)/bays,zb=0.4;b(0,(R.foot+H)/2,0.018,W,H-R.foot,0.036,pale,{cb:mixHex(wood,pale,0.5)});for(let i=1;i<Math.round(W/0.2);i++)b(-W/2+i*W/Math.round(W/0.2),(R.foot+H)/2,0.037,0.008,H-R.foot-0.04,0.004,wood);
    b(0,H-0.1,0.21,W,0.03,0.42,pale,{cb:wood});b(0,H-0.1,0.424,W,0.045,0.014,wood);L.push(t3Lit({s:"box",x:0,y:H-0.125,z:0.36,w:W-0.08,h:0.008,d:0.014,c:"#FFE7B8"}));for(let i=0;i<=bays;i++){const x=-W/2+0.02+i*bw;b(x,(R.foot+H-0.1)/2,zb,0.03,H-0.1-R.foot,0.03,iron);b(x,H-0.13,0.2,0.03,0.03,0.4,iron);}
    for(let i=0;i<bays;i++){const x0=-W/2+0.04+i*bw,x1=x0+bw-0.04,face=0.34,flip=(i+n)%2,fx=flip?x0+face/2+0.01:x1-face/2-0.01,[a,c]=flip?[x0+face+0.03,x1-0.03]:[x0+0.03,x1-face-0.03];
      (short?[R.high,R.low]:[R.high]).forEach((y,j)=>{const k=K[(i+j)%Math.max(1,K.length)];bar((x0+x1)/2,y,zb,bw-0.03);if(!k)return;const r=row();run(k,a,c,y,zb,r);
        const r2=row();[0,1,2].forEach(e=>{const z=zb+0.09+e*(D-zb-0.175)/2,yy=y-0.012-e*0.03;if(e===0)b(fx,yy-0.012,(zb+D-0.06)/2,0.014,0.014,D-0.06-zb,brass,{rx:0.2,of:"bar"});b(fx,yy-0.002,z,0.02,0.012,0.02,brass,{of:"bar"});set(k,fx,yy,z,(rnd(r2*5+e,49)-0.5)*0.1,r2*2+n,r2,hung);});});}
    if(G){const r=row(),k=G.laid[n%G.laid.length],c=Math.max(1,Math.floor((W-0.1)/0.34));for(let i=0;i<c;i++)if(rnd(r*9+i,50)>0.2||c<3)set(k,-W/2+0.05+(W-0.1)*(i+0.5)/c,H-0.085,0.2,(rnd(r*9+i,48)-0.5)*0.12,r*7+i,r);}}
  /* out on the floor: two bars on one frame, one higher than the other */
  else{[[-0.2,R.bar+0.1],[0.2,R.bar-0.04]].forEach(([z,y],j)=>{[-1,1].forEach(e=>{b(e*(W/2-0.03),(R.foot+y+0.02)/2,zc+z,0.03,y+0.02-R.foot,0.03,iron);});bar(0,y,zc+z,W-0.06);const k=K[(j+n)%Math.max(1,K.length)];if(k){const r=row(),h=W>1.4?1:0;run(k,-W/2+0.06,W/2-(h?0.12:0.06),y,zc+z,r);}});
    [-1,1].forEach(e=>{b(e*(W/2-0.03),R.foot+0.05,zc,0.03,0.03,0.42,iron);b(e*(W/2-0.03),0.82,zc,0.024,0.024,0.4,iron);});}}
/* which trade a shop is, by the first of its goods, where the wall behind its counter is not the baker's; and that wall: two shelves of
   what the shop sells beside a picture of it */
const t3WalkTrade=s=>{const q=s.things.find(q=>q.goods);return q&&T3WALKLAID[q.goods]?(T3WALKLAID[q.goods].bag?"bags":"clothes"):null;};
function t3WalkWearWall(B,b,trade,bx,sx,{wood,pale,brass,rnd}){const lay=(k,x,y,z,t,v)=>{const c=Math.cos(t),i=Math.sin(t);T3WALKWEAR[k](v).forEach(p=>{const u=p.x||0,w=p.z||0;B.push(Object.assign(p,{x:x+u*c+w*i,y:y+p.y,z:z-u*i+w*c,ry:(p.ry||0)+t}));});};
  [1.3,1.72].forEach((y,r)=>{B.push(b(bx,y,0.12,2,0.032,0.24,pale,{cb:wood}));[-0.85,0,0.85].forEach(x=>B.push(b(bx+x,y-0.07,0.05,0.03,0.12,0.1,wood)));
    for(let i=0;i<6;i++){const x=bx-0.82+i*0.328,c=t3Of(T3CLOTH,i*3+r*4);
      if(trade==="bags")lay(["satchel","moon","shopper","bucket"][(i+r*2)%4],x,y+0.016,0.12,(rnd(i+r*9,5)-0.5)*0.4,i*3+r);
      else if((i+r)%3===1){B.push({s:"cyl",r:0.115,h:0.012,x,y:y+0.022,z:0.125,c,sz:0.92},{s:"cyl",rt:0.058,rb:0.068,h:0.08,x,y:y+0.066,z:0.125,c,cb:shadeHex(c,-0.12)},{s:"cyl",r:0.0695,h:0.018,x,y:y+0.037,z:0.125,c:t3Of(T3CLOTH,i+r+7)});}   /* a hat with its band */
      else lay(["collars","knits"][(i+r)%2],x,y+0.016,0.125,(rnd(i+r*9,5)-0.5)*0.1,i*3+r);}});
  /* the picture, in a frame: a dress on its hanger, or a bag, in one line */
  const ink="#5A3A2A",at=(P,t)=>t3Strap(P.map(([x,y])=>[sx+x,1.52+y]),0.045,t||0.012,0.006,ink).forEach(p=>B.push(p));B.push(b(sx,1.55,0.018,0.72,0.86,0.036,wood),b(sx,1.55,0.039,0.62,0.76,0.008,"#F4EAD6"));
  if(trade==="bags"){at([[-0.17,0.08],[0.17,0.08],[0.21,-0.2],[-0.21,-0.2],[-0.17,0.08]]);at([[-0.09,0.08],[-0.07,0.22],[0,0.27],[0.07,0.22],[0.09,0.08]]);at([[-0.17,0.02],[0,-0.05],[0.17,0.02]]);B.push(b(sx,1.46,0.046,0.04,0.05,0.008,brass));}
  else{at([[0,0.24],[0.03,0.28],[0,0.31],[-0.03,0.29]]);at([[-0.12,0.16],[0,0.24],[0.12,0.16]]);at([[-0.09,0.17],[-0.06,0],[-0.2,-0.25],[0.2,-0.25],[0.06,0],[0.09,0.17]]);at([[-0.06,0],[0.06,0]],0.02);}}
const T3WALKOF=Object.freeze(Object.assign({long:["loaf",0.13,0.3],round:["loaf",0.235,0.2],tin:["loaf",0.155,0.21],shell:["roll",0.115,0.1],small:["roll",0.125,0.09],layers:["cake",0.27,0.2],iced:["cake",0.28,0.2],ring:["cake",0.275,0.22],tart:["cake",0.265,0.22]},T3WALKWEAROF));   /* what each is, how much of a row it takes, how deep it is */
function t3WalkThings(s){const wood=s.walk.wood||"#8A5A38",pale=mixHex(wood,"#F0DCB8",0.5),dark=shadeHex(wood,-0.35),paper="#F4ECDC",metal="#2A2D30",stone="#E9E0D0",T=T3WALKTHING,rnd=(i,k)=>{const v=Math.sin(i*127.1+k*311.7+s.w*17.3)*43758.5453;return v-Math.floor(v);};let row=0,it=0;
  return s.things.map((q,n)=>{const P=t3WalkSpot(s,q),W=P.len,D=P.dp,L=[],b=(x,y,z,w,h,d,c,m)=>{L.push(Object.assign({s:"box",x,y,z,w,h,d,c},m||{}));};
    /* one of the goods set down, all its parts said to be it */
    const set=(k,x,y,z,t,v,r,m)=>{const id=it++,c=Math.cos(t),i=Math.sin(t);(T3WALKGOODS[k]||T3WALKWEAR[k])(v).forEach(p=>{const u=p.x||0,w=p.z||0;L.push(Object.assign(p,{x:x+u*c+w*i,y:y+p.y,z:z-u*i+w*c,ry:(p.ry||0)+t,of:T3WALKOF[k][0],it:id,row:r},m||{}));});};
    /* a row of one kind from x0 to x1, `deep` how far its board is clear from its front edge `z1` back: more than one line of small ones */
    const line=(k,x0,x1,y,z1,deep,most)=>{const [,pitch,dz]=T3WALKOF[k],m=Math.max(1,Math.floor((x1-x0)/pitch)),st=(x1-x0)/m,r=row++,lines=Math.max(1,Math.min(most||2,Math.floor(deep/(dz+0.02)))),apart=T3WALKOF[k][3]!==undefined&&most?deep/lines:dz+0.02;
      for(let j=0;j<lines;j++)for(let i=0;i<m;i++){const e=r*61+j*17+i,x=x0+st*(i+0.5)+(rnd(e,1)-0.5)*(st-pitch*0.94),z=z1-(apart-0.02)/2-0.012-j*apart,turn=T3WALKOF[k][3],flat=turn!==undefined?(rnd(e,2)-0.5)*turn:k==="long"?Math.PI/2+(rnd(e,2)-0.5)*0.16:k==="tin"?(rnd(e,2)-0.5)*0.08:(rnd(e,2)-0.5)*1.2;
        if(k!=="tin"&&k!=="long"&&rnd(e,3)<0.07&&m>4)continue;   /* one sold */
        if(turn!==undefined)set(k,x,y,z,flat,e,r);
        else if(T3WALKOF[k][0]==="cake"){L.push({s:"cyl",r:0.118,h:0.008,x,y:y+0.004,z,c:i%2?"#F7F1E6":"#D9B98A",of:"on"});set(k,x,y+0.008,z,flat,r+i,r);}else set(k,x,y,z,flat,r+(k==="shell"?i+j:Math.floor(rnd(e,4)*3)),r);}};
    const kinds=T3WALKLAID[q.goods]?T3WALKLAID[q.goods].laid:q.goods==="cakes"?["layers","tart","iced","ring"]:["round","long","tin","shell","small"],kind=i=>kinds[(i+n*2)%kinds.length];
    if(q.kind==="rail"||q.kind==="form"||q.kind==="hooks"||q.kind==="mirror")t3WalkWear({q,n,W,D,L,b,set,rnd,wood,pale,dark,metal,wall:P.wall,row:()=>row++});
    else if(q.kind==="shelf"){const H=T.shelf,S=T.boards,k=D/0.96,ups=Math.max(1,Math.round(W/1.2)),t=0.03;
      b(0,H/2,0.018,W,H,0.036,pale,{cb:mixHex(wood,pale,0.4)});for(let i=1;i<Math.round(W/0.16);i++)b(-W/2+i*W/Math.round(W/0.16),H/2,0.037,0.008,H-0.1,0.004,wood);   /* its back, of upright boards */
      b(0,0.05,(S[0][1]*k-0.05)/2,W-0.04,0.1,S[0][1]*k-0.05,dark);b(0,0.115,S[0][1]*k/2,W,0.03,S[0][1]*k,wood);                                                               /* the foot, set back for his toes */
      S.forEach(([y,z],i)=>{const d=z*k,up=S[i+1]?S[i+1][0]:H-0.03;b(0,y-0.015,d/2,W-0.002,0.03,d,i%2?pale:mixHex(pale,wood,0.18),{cb:wood});b(0,y+0.004,d-0.008,W,0.046,0.016,wood);                       /* the board and the lip that keeps a loaf from sliding */
        for(let j=0;j<=ups;j++){const zd=S[i+1]?S[i+1][1]*k:d-0.02;b(-W/2+t/2+j*(W-t)/ups,(y+up)/2,(0.03+zd)/2,t,up-y,zd-0.03,wood,{cb:dark});};                                                                      /* the uprights, stepped back with the boards */
        if(S[i+1])L.push(t3Lit({s:"box",x:0,y:up-0.034,z:S[i+1][1]*k-0.03,w:W-0.08,h:0.008,d:0.014,c:"#FFE7B8"}));                                                                                        /* a strip of light under the next */
        if(q.goods){const seg=(W-t)/ups;for(let j=0;j<ups;j++)b(-W/2+t/2+(j+0.5)*seg,y+0.012,d+0.002,0.1,0.05,0.004,paper);                                                                              /* a card for the price, nothing written on it */
          line(kind(i),-W/2+0.05,W/2-0.05,y,d-0.018,d-(S[i+1]?S[i+1][1]*k*0.62:0.06));}});
      b(0,H,0.06,W,0.05,0.12,wood);b(0,H+0.035,0.07,W,0.02,0.14,pale);}
    else if(q.kind==="counter"){const H=T.counter,z0=0.05,z1=D-0.05,m=Math.max(2,Math.round(W/0.17)),glass=q.goods?W-0.75:0,gx=W/2-0.06-glass/2,till=q.goods?-W/2+0.34:W*0.28;
      b(0,0.045,(z0+z1)/2,W-0.1,0.09,z1-z0-0.06,dark);
      if(!glass){b(0,(H-0.05+0.09)/2,(z0+z1)/2,W-0.02,H-0.14,z1-z0,wood,{cb:shadeHex(wood,-0.18)});for(let i=0;i<m;i++)b(-W/2+0.03+(i+0.5)*(W-0.06)/m,0.47,z1+0.004,(W-0.06)/m-0.014,0.6,0.012,i%2?mixHex(wood,pale,0.22):mixHex(wood,pale,0.32),{cb:wood});}   /* its face, of upright boards */
      else{b(gx,0.27,(z0+z1)/2,glass+0.02,0.36,z1-z0,wood,{cb:shadeHex(wood,-0.18)});for(let i=0,g=Math.round(glass/0.17);i<g;i++)b(gx-glass/2+(i+0.5)*glass/g,0.27,z1+0.004,glass/g-0.014,0.3,0.012,i%2?mixHex(wood,pale,0.22):mixHex(wood,pale,0.32),{cb:wood});
        const lx=-W/2+0.01,lw=W-0.06-glass-0.02;b(lx+lw/2,(H-0.05+0.09)/2,(z0+z1)/2,lw,H-0.14,z1-z0,wood,{cb:shadeHex(wood,-0.18)});b(lx+lw/2,0.47,z1+0.004,lw-0.06,0.6,0.012,mixHex(wood,pale,0.3),{cb:wood});
        b(gx,0.455,(z0+z1)/2,glass,0.012,z1-z0,"#F3EBDB",{of:"on"});b(gx,(0.46+H-0.05)/2,z0+0.01,glass,H-0.51,0.02,pale);                                                                          /* a case of glass, its goods in it */
        b(gx,(0.45+H-0.05)/2,z1-0.004,glass,H-0.5,0.006,"#D6E8EE",{a:0.18});b(gx+glass/2,(0.45+H-0.05)/2,(z0+z1)/2,0.006,H-0.5,z1-z0,"#D6E8EE",{a:0.18});[-1,1].forEach(e=>b(gx+e*(glass/2-0.008),(0.45+H-0.05)/2,z1-0.004,0.016,H-0.5,0.02,metal));
        line(kind(0),gx-glass/2+0.03,gx+glass/2-0.03,0.461,z1-0.04,0.5);}
      b(0,0.72,z1+0.008,W-0.02,0.03,0.02,q.goods?metal:pale);b(0,H-0.025,D/2,W,0.05,D,stone,{cb:shadeHex(stone,-0.14)});                                                                              /* the slab, over it on every side */
      /* the till: a drawer, a keyboard to the keeper, and on a stalk the price, to whoever buys */
      const tl=(k,x,y,z,w,h,d,c,m)=>b(till+x,H+y,D*0.46+z,w,h,d,c,Object.assign({of:"till",till:k},m||{}));tl("body",0,0.03,0,0.25,0.06,0.24,metal);tl("keys",0,0.085,-0.045,0.22,0.02,0.12,"#4B5056",{rx:-0.25});[0,1,2].forEach(i=>tl("keys",-0.06+i*0.06,0.104,-0.045,0.035,0.01,0.07,"#D9DADA",{rx:-0.25}));
      tl("stalk",0,0.11,0.06,0.04,0.12,0.03,metal);tl("screen",0,0.18,0.085,0.21,0.13,0.022,metal,{rx:-0.16});tl("screen",0,0.181,0.098,0.18,0.095,0.004,"#9CC7BE",{rx:-0.16});
      const o=q.goods?W/2-0.3:-W*0.3;b(o,H+0.03,D*0.4,0.17,0.06,0.13,"#C79A62",{of:"on"});b(o+0.01,H+0.064,D*0.4,0.165,0.008,0.125,"#D9B27C",{ry:0.08,of:"on"});                                       /* paper bags, in a stack */
      if(!q.goods)L.push({s:"cyl",r:0.045,h:0.012,x:0.02,y:H+0.006,z:D*0.62,c:"#B98C3A",of:"on"},{s:"sph",r:0.036,sy:0.8,x:0.02,y:H+0.03,z:D*0.62,c:"#D9AE55",of:"on"});}                              /* a bell to ring */
    else{const H=T.table,x=W/2,leg=0.035,lx=i=>i*(x-0.08);
      b(0,H-0.02,D/2+T.edge/2,W,0.04,D-T.edge,pale,{cb:wood});b(0,H-0.075,D/2+T.edge/2,W-0.1,0.07,D-T.edge-0.1,wood,{cb:dark});b(0,0.2,D/2+T.edge/2,W-0.14,0.03,D-T.edge-0.14,mixHex(wood,pale,0.4));                          /* its top, its frame, and a board low between its legs */
      [-1,1].forEach(i=>[0.12,D-0.08].forEach(z=>b(lx(i),(H-0.04)/2,z,leg*2,H-0.04,leg*2,wood,{cb:dark})));
      if(q.goods){const cells=Math.max(1,Math.round(W/0.95)),cw=W/cells;for(let i=0;i<cells;i++){const cx=-W/2+cw*(i+0.5),w=cw-0.1,zc=D/2+T.edge/2,z1=D-0.06,cloth=["#EFE4CF","#D9C7A6"][(i+n)%2];
          b(cx,H+0.004,zc,w,0.008,D-0.14,cloth,{of:"on"});b(cx,H+0.0045,zc,w,0.009,0.03,"#B5553A",{of:"on"});                                                                                            /* a cloth, with a stripe woven in it */
          if(T3WALKLAID[q.goods]){const y=H+0.009;line(kind(i),cx-w/2+0.01,cx+w/2-0.01,y,z1-0.01,D-0.14,4);}
          else if(q.goods==="cakes"){[[-w*0.26,0.2,0.09],[w*0.24,0.24,0.16],[w*0.02,D-0.22,0.05]].forEach(([u,z,h],j)=>{L.push({s:"cyl",rt:0.03,rb:0.055,h,x:cx+u,y:H+0.009+h/2,z,c:"#EDE6DA",of:"on"},{s:"cyl",r:0.125,h:0.012,x:cx+u,y:H+0.015+h,z,c:"#FBF7EE",of:"on"});set(kind(i+j),cx+u,H+0.021+h,z,j*0.7,i+j+n,row);});row++;}
          else if((i+n)%2){const y=H+0.009;b(cx,y+0.008,zc,w-0.04,0.016,D-0.2,"#A9793F",{of:"on"});[-1,1].forEach(e=>{b(cx+e*(w/2-0.025),y+0.02,zc,0.014,0.04,D-0.2,wood,{of:"on"});b(cx,y+0.02,zc+e*(D/2-0.105),w-0.04,0.04,0.014,wood,{of:"on"});});   /* a tray of rolls */
            line("shell",cx-w/2+0.045,cx+w/2-0.045,y+0.016,z1-0.055,D-0.23,5);}
          else{const y=H+0.009;[-1,1].forEach((e,j)=>{b(cx+e*w*0.25,y+0.008,z1-0.15,w*0.44,0.016,0.25,"#B98A52",{of:"on"});set("round",cx+e*w*0.25,y+0.016,z1-0.15,0.5*e,j+n,row);});row++;                /* round loaves, each on its board */
            line("small",cx-w/2+0.02,cx+w/2-0.02,y,z1-0.29,0.12);line("long",cx-w/2+0.03,cx+w/2-0.03,y,z1-0.42,0.3);}}}}
    return P.put(L);});}
/* HE IS SEEN PAST IT. A thing goes to glass when a line from the camera to him, from the knees to the top of his head and to either
   side of his middle, goes through one of its parts; so a table he stands behind may stay as it is while the shelf by it goes. Each part
   is asked by the box round it (a thing's own first, so nearly all are answered at once), worked out once for a shop. It goes in T3WALKTHING.ms and comes back
   as softly; and since a shelf of loaves is many skins deep, only its nearest is drawn while it is glass: a child that writes the
   depth and no colour goes before it. t3WalkSee puts its solid material back in the street, which is why that is kept where it looks. */
const T3WALKHULL=new WeakMap();
function t3WalkHull(s){if(!T3WALKHULL.has(s)){const K=t3WalkHulls(s);while(!K.next().done);}return T3WALKHULL.get(s);}
/* the same a step at a time, as the shop is made: worked out all at once it was some 20 ms in the frame of his first step inside */
function* t3WalkHulls(s){if(T3WALKHULL.has(s))return;const H=[];let n=0;for(const L of t3WalkThings(s)){const B=[];
    for(const p of L){if(p.lit||p.a<1)continue;if(++n%T3WALKWAKE.step===0)yield;const e=t3BakeParts([Object.assign({},p)],c=>c,null).pos,r=[9e9,9e9,9e9,-9e9,-9e9,-9e9];for(let i=0;i<e.length;i++){const a=i%3;if(e[i]<r[a])r[a]=e[i];if(e[i]>r[a+3])r[a+3]=e[i];}B.push(r);}
    H.push({all:B.reduce((m,r)=>m.map((v,i)=>i<3?Math.min(v,r[i]):Math.max(v,r[i])),[9e9,9e9,9e9,-9e9,-9e9,-9e9]),parts:B});}T3WALKHULL.set(s,H);}
/* does the stretch from a to b go through the box r */
function t3WalkThrough(a,b,r){let lo=0,hi=1;for(let i=0;i<3;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-9){if(a[i]<r[i]||a[i]>r[i+3])return false;continue;}let u=(r[i]-a[i])/d,v=(r[i+3]-a[i])/d;if(u>v){const t=u;u=v;v=t;}if(u>lo)lo=u;if(v<hi)hi=v;if(lo>hi)return false;}return true;}
function t3WalkThingSee(g,s,q){if(!T3.cam)return;const A=t3WalkAt(s),[fx,fy]=focusXY(),c=A.in(T3.cam.position.x,T3.cam.position.z),m=A.in(fx+0.5,fy+0.5),cam=[c[0],T3.cam.position.y,c[1]],l=Math.hypot(c[0]-m[0],c[1]-m[1])||1,ux=-(c[1]-m[1])/l,uz=(c[0]-m[0])/l,H=t3WalkHull(s),now=performance.now(),gone=now-(g.userData.seeT||0),dt=Math.min(100,gone);g.userData.seeT=now;
  const to=[[0.27,0],[0.42,0],[0.58,0],[0.74,0],[0.88,0],[0.5,-0.11],[0.5,0.11]].map(([y,w])=>[m[0]+ux*w,y,m[1]+uz*w]);
  g.children.forEach(t=>{const u=t.userData;if(u.part!=="things"||!H[u.thing])return;const h=H[u.thing],hid=to.some(p=>t3WalkThrough(cam,p,h.all)&&h.parts.some(r=>t3WalkThrough(cam,p,r)));
    const was=u.seen===undefined||gone>1000?1:u.seen,want=hid?T3WALKTHING.glass:1,step=dt/T3WALKTHING.ms*(1-T3WALKTHING.glass);u.seen=want<was?Math.max(want,was-step):Math.min(want,was+step);if(u.seen>=1){if(u.solid3){t.material=u.solid3;t.renderOrder=0;}return;}
    if(!u.see3){u.solid3=u.solid3||t.material;if(!u.glass3){const k=u.solid3.clone();k.transparent=true;k.opacity=T3GHOST;k.depthWrite=false;u.glass3=k;}u.see3=u.solid3.clone();u.see3.transparent=true;T3.tintables.push(u.see3);u.see3.color.copy(u.solid3.color);
      const first=new THREE.Mesh(t.geometry,new THREE.MeshBasicMaterial({transparent:true,opacity:0,colorWrite:false}));first.renderOrder=1498;first.userData={glass:true};t.add(first);
      const lit=t.children.filter(k=>k.userData.lit);t.onBeforeRender=(a,b,d,e,k)=>{lit.forEach(v=>{v.visible=k!==u.see3;});};}   /* its strips of light go out with it, and are back wherever it is solid again */
    u.see3.opacity=u.seen;t.material=u.see3;t.renderOrder=1499;});}
/* ---- THE TWO LEAVES (mq-v400, 2026-12-25; test/lib/walkin-doors.js) ----
   t3WalkDoors(g,s) hangs the two glass leaves in the shop's group `g`, each a THREE.Group of its own that turns about its hinge,
     with userData {part:"doors", leaf:-1 or 1}: t3WalkSee leaves every part "doors" to them. T3DOOR, in tiles: each hinge `side` from
     the doorway's middle and `z` out, near the wall's outer face, on the leaf's own OUTER face, as a door that opens to the street is
     hung; so at a quarter turn the leaf lies inside the doorway along its jamb, and past it, at `open`, a little out over the front.
     `w` wide, `h` tall, `d` thick, `y` off the floor. A person is WALKIN.body half wide at a square's middle: in the doorway the shut
     leaves just clear him, and on the square in front the sweep does.
   t3WalkDoorTick(g,s) once a frame: swings them, both alike, toward what walkDoorWant(s) says (engine.js), by the real time passed,
     `ms` from shut to open, so a slow machine and a fast one end alike; shut or open at once when they are first seen, or not looked
     at for a while, or less motion is asked for (bodyStill). Still, they cost the asking and nothing else.
   NEVER THROUGH ANYBODY (t3WalkDoorFree): before each small part of a swing, everybody near (walkFolk) is asked for his distance to both
     leaves as they would lie, `skin` the leaf's half thickness with its handles. One too near, and nearer than he is now, holds the two
     as they are; a leaf turning away from somebody is never held. A rider's motorbike is asked as he is, by its two ends. */
const T3DOOR=Object.freeze({side:0.496,z:0.27,w:0.482,h:2,d:0.04,y:0.02,open:1.71,ms:250,skin:0.045,step:0.05});
function t3WalkDoorParts(k){const D=T3DOOR,dark="#2B2624",brass="#B08A45",glass="#BFD6D8",st=0.045,m=-D.d/2,b=(x,y,w,h,d,c,o)=>Object.assign({s:"box",x:-k*x,y:D.y+y,z:m,w,h,d,c},o||{}),P=[];   /* x from the hinge toward the middle */
  P.push(b(st/2,D.h/2,st,D.h,D.d,dark),b(D.w-st/2,D.h/2,st,D.h,D.d,dark),b(D.w/2,D.h-0.04,D.w-2*st,0.08,D.d,dark),b(D.w/2,0.1,D.w-2*st,0.2,D.d,dark),b(D.w/2,0.8,D.w-2*st,0.035,D.d*0.8,dark));   /* its two uprights, its top, its foot, the bar across */
  P.push(b(D.w/2,D.h/2+0.06,D.w-2*st+0.01,D.h-0.28+0.01,0.012,glass,{a:0.4}));
  [m-D.d/2-0.016,m+D.d/2+0.016].forEach(z=>{P.push(b(D.w-0.075,1.04,0.018,0.42,0.018,brass,{z}));[0.87,1.21].forEach(y=>P.push(b(D.w-0.075,y,0.014,0.014,0.02,brass,{z:z+(z<m?0.012:-0.012)})));});   /* a long pull on each face */
  [0.25,1.0,1.75].forEach(y=>P.push(b(0.008,y,0.016,0.09,D.d+0.004,brass)));return P;}   /* three hinges */
function t3WalkDoors(g,s){const X=t3WalkDoorX(s);[-1,1].forEach(k=>{const l=new THREE.Group();l.position.set(X+k*T3DOOR.side,0,T3DOOR.z);l.userData={part:"doors",leaf:k};t3WalkPiece(l,"doors",t3WalkDoorParts(k));l.rotation.y=k*t3WalkDoorTurn(g.userData.doorP||0);g.add(l);});}
/* how near a leaf turned by `a` comes to the point [x,z] of the shop's frame, `X` the doorway's middle */
function t3WalkLeafFar(X,k,a,x,z){const D=T3DOOR,c=Math.cos(a),n=Math.sin(a),u=-k*(x-X-k*D.side),v=z-D.z,r=Math.max(0,Math.min(D.w,u*c+v*n)),e=-D.d/2;   /* u toward the middle, v to the street; the leaf's own middle line lies half its thickness to the room */
  return Math.hypot(u-(r*c-e*n),v-(r*n+e*c));}
function t3WalkDoorFree(s,from,to){const D=T3DOOR,A=t3WalkAt(s),X=t3WalkDoorX(s),need=WALKIN.body+D.skin-1e-6,B=[],P=bikeRidden(),f=P&&bikeFace(P);
  const add=(x,y)=>{const q=A.in(x,y);if(Math.hypot(q[0]-X,q[1]-D.z)<D.side+D.w+need)B.push(q);};
  walkFolk().forEach(p=>add(p.x+0.5,p.y+0.5));if(f)[-0.2,0.2].forEach(r=>add(fx+0.5+f[0]*r,fy+0.5+f[1]*r));
  return !B.some(q=>[-1,1].some(k=>{const d=t3WalkLeafFar(X,k,to,q[0],q[1]);return d<need&&d<t3WalkLeafFar(X,k,from,q[0],q[1])-1e-9;}));}
const t3WalkDoorTurn=p=>p*p*(3-2*p)*T3DOOR.open;   /* how far a leaf is turned, `p` of the way from shut to open */
function t3WalkDoorTick(g,s){const D=T3DOOR,u=g.userData,now=performance.now(),gone=u.doorT===undefined?Infinity:now-u.doorT,want=walkDoorWant(s)?1:0,turn=t3WalkDoorTurn;u.doorT=now;
  if(u.doorP===undefined)u.doorP=0;if(u.doorP===want)return;
  let p=u.doorP,left=bodyStill()?1:Math.min(1,gone/D.ms);while(left>1e-9&&p!==want){const d=Math.min(left,D.step),q=want?Math.min(1,p+d):Math.max(0,p-d);if(!t3WalkDoorFree(s,turn(p),turn(q)))break;p=q;left-=d;}
  if(p===u.doorP)return;u.doorP=p;const a=turn(p);g.children.forEach(m=>{if(m.userData.part==="doors")m.rotation.y=m.userData.leaf*a;});}
/* the room: its floor, its back and its two side walls, and the outside of its block over the building's roof (the shop's own wall, a
   skin round the outside of each). THE FLOOR lies between the paving (0) and a person's shadow (0.006): long boards, their ends staggered,
   each a shade of its own, and the dark between them; its top is at 0.004, so it neither flickers with the one nor covers the other.
   THE WALLS: below, boards in the shop's wood under a rail; above them plaster to a second rail a little over the doors, and over that a deeper shade
   of it, so a tall room still looks made for people. Nothing stands out from them lower than a head. On the back wall two shelves of tins and jars and
   a slate with a loaf chalked on it; on each wall lamps on brass arms, `lit`, so the night does not put them out */
function t3WalkRoom(s){const W=s.w,D=s.deep,S=WALKIN.side,T=WALKIN.wall,H=s.h,inner=s.walk.inner||"#EFE3CF",wall=s.c||"#D8C6BA",floor=s.walk.floor||"#B98A5E",wood=s.walk.wood||"#8A5A38",pale=mixHex(wood,"#F0DCB8",0.5),brass="#B98C3A",b=(x,y,z,w,h,d,c,m)=>Object.assign({s:"box",x,y,z,w,h,d,c},m||{}),rnd=(i,k)=>{const v=Math.sin(i*91.7+k*233.1+W*7.9)*43758.5453;return v-Math.floor(v);};
  const z0=-D,z1=0.2,F=[b(0,0.001,(z0+z1)/2,W-0.02,0.002,z1-z0,shadeHex(floor,-0.42))],n=Math.round((z1-z0)/0.24),ph=(z1-z0)/n;
  for(let i=0;i<n;i++){let x=-(W-0.02)/2;for(let j=0;x<(W-0.02)/2-1e-6;j++){const end=(W-0.02)/2,l=Math.min(end-x,j?1.5+rnd(i*13+j,1)*0.9:0.5+rnd(i,2)*1.4),w=end-x-l<0.35?end-x:l;F.push(b(x+w/2,0.0025,z0+ph*(i+0.5),w-0.012,0.003,ph-0.012,shadeHex(floor,(rnd(i*13+j,3)-0.5)*0.2)));x+=w;}}
  /* one wall `l` long, in a frame of its own: x along it, z out into the room, its face at 0 and its thickness `t` behind it */
  const face=(l,t)=>{const L=[b(0,H/2,-t*0.25,l,H,t*0.5,inner,{cb:shadeHex(inner,-0.12)}),b(0,H/2,-t*0.75,l,H,t*0.5,wall)],m=Math.round(l/0.2),lo=0.86,hi=2.42;
    L.push(b(0,(hi+H)/2,0.003,l,H-hi,0.006,shadeHex(inner,-0.13),{cb:shadeHex(inner,-0.07)}),b(0,lo/2,0.006,l,lo,0.012,pale,{cb:mixHex(pale,wood,0.35)}),b(0,lo+0.015,0.016,l,0.035,0.032,wood),b(0,0.06,0.012,l,0.12,0.024,wood),b(0,hi,0.012,l,0.06,0.024,wood));
    for(let i=1;i<m;i++)L.push(b(-l/2+l*i/m,(lo+0.12)/2,0.013,0.008,lo-0.12,0.003,wood));return L;};
  const lamp=(x,y)=>[b(x,y,0.012,0.09,0.13,0.024,brass),{s:"cyl",r:0.011,h:0.15,x,y:y-0.03,z:0.09,rx:Math.PI/2,c:brass},{s:"cyl",r:0.034,h:0.035,x,y:y-0.015,z:0.17,c:brass},t3Lit({s:"sph",r:0.078,x,y:y+0.068,z:0.17,c:"#FFE9B8"})];
  const put=(L,ox,oz,turn)=>L.map(p=>{const c=Math.round(Math.cos(turn)),i=Math.round(Math.sin(turn)),x=p.x||0,z=p.z||0;return Object.assign({},p,{x:ox+x*c+z*i,z:oz-x*i+z*c,ry:(p.ry||0)+turn});});
  const B=face(W-2*S,T),I=t3WalkAt(s),K=I.in(s.keeper[0]+0.5,s.keeper[1]+0.5),bx=Math.max(-(W/2-S-1.15),Math.min(W/2-S-1.15,K[0])),sx=bx>0?bx-1.95:bx+1.95,trade=t3WalkTrade(s);
  if(trade)t3WalkWearWall(B,b,trade,bx,sx,{wood,pale,brass,rnd});
  else{[1.3,1.68].forEach((y,r)=>{B.push(b(bx,y,0.11,2,0.032,0.22,pale,{cb:wood}));[-0.85,0,0.85].forEach(x=>B.push(b(bx+x,y-0.07,0.05,0.03,0.12,0.1,wood)));   /* its shelves, of flour tins, jars and bowls */
    for(let i=0;i<9;i++){const x=bx-0.86+i*0.215,k=Math.floor(rnd(i+r*20,5)*4),c=["#3A5F52","#C8553D","#E3C98E","#8FA9A0"][Math.floor(rnd(i+r*9,6)*4)];if(k===0)B.push({s:"cyl",r:0.062,h:0.17,x,y:y+0.101,z:0.11,c,cb:shadeHex(c,-0.15)},{s:"cyl",r:0.065,h:0.02,x,y:y+0.19,z:0.11,c:brass});
      else if(k===1)B.push({s:"cyl",r:0.055,h:0.14,x,y:y+0.086,z:0.11,c:"#E9DFC8",cb:"#C9A66A"},{s:"cyl",r:0.045,h:0.025,x,y:y+0.165,z:0.11,c:wood});else if(k===2)B.push({s:"cyl",rt:0.085,rb:0.045,h:0.07,x,y:y+0.051,z:0.11,c},{s:"cyl",r:0.075,h:0.006,x,y:y+0.0835,z:0.11,c:"#F7F0E2"});
      else B.push(b(x,y+0.076,0.11,0.13,0.12,0.12,"#E8DCC2",{cb:"#CDB98F"}),b(x,y+0.142,0.11,0.1,0.02,0.05,"#D9C9A4"));}});
  B.push(b(sx,1.55,0.018,0.86,0.66,0.036,wood),b(sx,1.55,0.039,0.76,0.56,0.008,"#2C3532"),{s:"torus",r:0.15,t:0.007,arc:Math.PI,x:sx,y:1.52,z:0.045,sx:1.4,sz:0.4,c:"#EFEBDD"},b(sx,1.52,0.045,0.42,0.014,0.006,"#EFEBDD"));[-0.09,0,0.09].forEach(x=>B.push(b(sx+x,1.6-Math.abs(x)*0.25,0.045,0.012,0.08,0.006,"#EFEBDD",{rz:-0.5})));}   /* a loaf in chalk */
  [-1,1].forEach(k=>B.push(b(k*(W/2-S/2),H/2,-T/2,S,H,T,wall),...lamp(k*(W/2-S-0.35),2.02)));   /* and the two corners behind the side walls, so its block is whole to the rain */
  const side=()=>{const L=face(D,S);[-0.28,0.28].forEach(k=>L.push(...lamp(k*D,2.02)));return L;};
  return {floor:F,back:put(B,0,-D,0),left:put(side(),-W/2+S,-D/2,Math.PI/2),right:put(side(),W/2-S,-D/2,-Math.PI/2)};}
/* the shops walked into of this world, each a group in `grp`, its pieces made when they are wanted (below) */
function t3WalkIns(grp){const L=typeof OUTL==="object"&&OUTL[world],G=[];(L||[]).forEach((o,i)=>(o.shops||[]).forEach((s,k)=>{const A=t3WalkAt(s),g=new THREE.Group();
  g.position.set(A.x,0,A.z);g.rotation.y=A.yaw;g.userData={walkin:s,outline:i,shop:k};g.userData.make=t3WalkMake(g,s);grp.add(g);G.push(g);}));
  if(!G.length)return;grp.userData.shops=G;if(!T3.cam)G.forEach(g=>t3WalkMade(g));}   /* with no camera there is no "in the frame": whole at once */
/* ---- THE SHOPS OF A LONG STREET (2026-12-25; test/lib/walkin-near.js) ----
   A street of six shops costs what a street of one does. Measured first, for one shop on a machine with no graphics card: about 60 ms to
   make (the front and the roof half of it, the goods a third), 71,000 triangles, and next to nothing a frame where the frame does not
   hold it. So the making is what grows with a street, and the frame's own shops are all that is ever drawn.
     t3WalkMake(g,s)   makes the shop's pieces in the group `g`, a step at a time: a step is T3WALKWAKE.step parts, some 2 ms of work;
                       last, once it is whole, what t3WalkThingSee asks of its things (t3WalkHulls)
     t3WalkMade(g)     makes whatever of it is not made yet, now, until it is whole
     t3WalkWake()      once a frame, the camera set and the light not yet: every shop IN THE FRAME (t3WalkBox) is made, now, whole, so none
                       is ever seen half made, however he came there; of those within `near` of what the camera looks at, the
                       nearest not whole is made one step further, so by the time he has walked to it, it stands. One out of the
                       frame and more than `hide` away is not drawn: the round bounds the library asks by are wider than the shop, and
                       let a shop just out of the frame be drawn for nothing
     t3WalkRest(g)     takes what the shop holds off the graphics card. The shape itself is kept, and goes up again by itself the first
                       time it is drawn: done past `far`, and to every shop of a place he leaves (t3Reuse, t3Build)
   `near` is past where the frame reaches at the game's camera (31 tiles at 16:9, 37 at 21:9), with some to spare for a motorbike, and all
   three are counted in what the zoom shows. WHAT DOES NOT WAIT: its squares, its walls, its keeper and its place on the map (engine.js,
   which asks no mesh); and its doors, which open and shut for whoever passes by the same count, so its leaves, once hung, are found where
   they should be. The pieces are made in the one order always, for where two faces lie at one depth the later made is the one seen. A
   world with no such shop does nothing here. */
const T3WALKWAKE=Object.freeze({step:120,near:42,far:54,hide:12});
function* t3WalkMake(g,s){const R=t3WalkRoom(s);for(const p of ["floor","back","left","right"]){yield* t3WalkBake(g,p,R[p]);yield;}
  const f=t3WalkFront(s);yield;for(const p of ["front","roof"]){yield* t3WalkBake(g,p,f[p]);yield;}
  const T=t3WalkThings(s);for(let n=0;n<s.things.length;n++){(yield* t3WalkBake(g,"things",T[n]||[])).userData.thing=n;yield;}
  t3WalkDoors(g,s);yield "whole";yield* t3WalkHulls(s);}
function t3WalkMade(g,one){const u=g.userData;while(u.make&&(one||!u.whole)){const k=u.make.next();if(k.value==="whole")u.whole=true;if(k.done)u.make=null;if(one)return;}}
/* the box round all a shop can be, in the world: its block, its eave and its open leaves out from it, its roofline over it */
function t3WalkBox(s){const X=s.block.map(q=>q[0]),Z=s.block.map(q=>q[1]),m=0.8;return new THREE.Box3(new THREE.Vector3(Math.min(...X)-m,0,Math.min(...Z)-m),new THREE.Vector3(Math.max(...X)+m,s.h+s.rise+WALKIN.over,Math.max(...Z)+m));}
function t3WalkRest(g){g.traverse(m=>{if(m.isMesh)m.geometry.dispose();});g.userData.rest=true;}
function t3WalkLeave(grp){const G=grp&&grp.userData.shops;if(G)G.forEach(t3WalkRest);}
function t3WalkWake(){const G=T3.group&&T3.group.userData.shops;if(!G)return;const W=T3WALKWAKE,zf=Math.max(1,camZoomF()),[x,y]=focusXY(),at=new THREE.Vector3(x+0.5,0,y+0.5);T3.cam.updateMatrixWorld();
  const F=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(T3.cam.projectionMatrix,T3.cam.matrixWorldInverse));let next=null,best=Infinity;
  G.forEach(g=>{const u=g.userData,B=u.box=u.box||t3WalkBox(u.walkin),d=B.distanceToPoint(at),seen=F.intersectsBox(B);g.visible=seen||d<=W.hide*zf;
    if(g.visible)u.rest=false;if(seen)t3WalkMade(g);if(d>W.far*zf&&!g.visible){if(!u.rest)t3WalkRest(g);}else if(u.make&&d<=W.near*zf){const k=d+(u.whole?1e4:0);if(k<best){best=k;next=g;}}});   /* one that is whole already waits for those that are not */
  if(next)t3WalkMade(next,true);}
/* what stands between him and the camera, and is lifted while he is inside. In the shop's frame the camera is out the front, to the
   right, out the back or to the left, in quarters `q`; the wall it looks through is lifted while it stands within a third of a turn of
   square to it, so on its way from one side to the next both are away, and neither comes and goes. IN THE DOORWAY he stands in the
   thickness of the front, so the front is away too unless the camera is behind the shop.
   GENTLY: what goes, goes to nothing in T3WALKMS thousandths of a second, the roof rising a little as it goes, and what comes back comes
   back the same way; each piece only ever moves toward where it should be, so nothing flickers. A step is one square. Whoever is set down
   further off than that (a door, a tram, a world just built), a camera thrown round at once, or a person who
   asked for less motion, finds it open or shut already.
   FROM BEHIND, he on the street: the shop goes to glass with its building, and clearer than it, T3WALKTHRU, for its roof, its back and
   its front all lie one behind another between him and the camera.
   THE BUILDING ACROSS THE STREET stands between the camera and whoever faces the shop, and at the glass every building has (T3GHOST) its
   own arches lay over the front, so the shop could not be seen from its own street. With him in the shop or before it (t3WalkBefore) and
   the camera toward its front, whatever other building is in the way goes as clear as the shop's own does round him, T3WALKGLASS, its
   panes and lights with it. Worked out once for each building, after all the shops, so two shops in one building do not undo each other.
   THE DRONE over the shop is over its roof: nobody is inside because of it, and the shop stays shut under it. */
/* is a square before the shop: in it, or on the street out to T3WALKNEAR[0] from its front and T3WALKNEAR[1] past its ends */
const T3WALKNEAR=Object.freeze([6,1.5]);
function t3WalkBefore(s,x,y){if(s.has(x,y))return true;const [X,Z]=t3WalkAt(s).in(x+0.5,y+0.5);return Z>0&&Z<=T3WALKNEAR[0]&&Math.abs(X)<=s.w/2+T3WALKNEAR[1];}
const T3WALKSIDE=Object.freeze(["front","right","back","left"]),T3WALKMS=220,T3WALKTHRU=0.2;
/* a piece drawn `o` of itself, 1 whole and 0 gone: its own material while it is whole, a see-through copy of it on its way; its panes and lights with it */
function t3WalkFade(m,o){m.visible=o>0;if(!m.visible)return;
  [m].concat(m.children).forEach(k=>{const u=k.userData;if(!k.isMesh)return;if(u.glass){if(u.a0===undefined)u.a0=k.material.opacity;k.material.opacity=u.a0*o;return;}
    if(o>=1){if(u.whole3){k.material=u.whole3;k.renderOrder=0;}return;}
    if(!u.fade3){u.whole3=u.solid3||k.material;u.fade3=u.whole3.clone();u.fade3.transparent=true;}u.fade3.color.copy(u.whole3.color);u.fade3.opacity=o;k.material=u.fade3;k.renderOrder=1450;});}
function t3WalkSee(){if(!T3.group)return;const G=T3.group.children.filter(o=>o.userData&&o.userData.walkin);if(!G.length)return;const [tx,ty]=focusTile(),now=performance.now(),own=new Map(),near=new Set();let ask;const still=()=>ask===undefined?(ask=bodyStill()):ask;
  G.forEach(g=>{const s=g.userData.walkin,inn=!DRONE.on&&s.has(tx,ty),sill=inn&&s.door[0]===tx&&s.door[1]===ty,b=T3.group.children.find(o=>o.userData&&o.userData.building&&o.userData.outline===g.userData.outline),
      q=((Math.round((T3.yaw-g.rotation.y)/(Math.PI/2))%4)+4)%4,cut=!!b&&!!b.userData.solid3&&b.material===b.userData.glass3;
    const was=g.userData.seen,jump=!was||Math.max(Math.abs(was.x-tx),Math.abs(was.y-ty))>1||Math.abs(was.yaw-T3.yaw)>0.6,by=jump?1:Math.max(0,now-was.t)/T3WALKMS,V=was&&was.v||{},
      to=(k,want)=>{const v=V[k]===undefined?want:V[k];return V[k]=v===want||jump||still()?want:v<want?Math.min(want,v+by):Math.max(want,v-by);};   /* `still` is asked of the page only when something has to move */
    g.userData.seen={x:tx,y:ty,yaw:T3.yaw,t:now,v:V};
    const inside=to("in",inn?1:0),faces=n=>Math.cos(T3.yaw-g.rotation.y-n*Math.PI/2),part={},was0={};   /* how squarely the camera looks through side `n`, 1 to -1 */
    g.children.forEach(m=>{const p=m.userData.part,n=T3WALKSIDE.indexOf(p);if(p==="doors")return;if(p!=="roof"&&n<0){m.visible=true;return;}was0[p]=V[p];
      part[p]=to(p,inn&&(p==="roof"||faces(n)>0.5||(sill&&n===0&&faces(0)>-0.5))?1:0);});t3WalkDoorTick(g,s);
    if(b)own.set(b,Math.max(own.get(b)||0,inside));if(!DRONE.on&&faces(0)>0.5&&t3WalkBefore(s,tx,ty))near.add(b);
    const gl=cut&&!inn;g.traverse(m=>{const u=m.userData;if(!m.isMesh||u.glass||u.lit)return;if(gl&&!u.glass3){u.solid3=u.whole3||m.material;const c=u.solid3.clone();c.transparent=true;c.opacity=u.part==="roof"||T3WALKSIDE.includes(u.part)?T3WALKTHRU:T3GHOST;c.depthWrite=false;u.glass3=c;}
      if(u.solid3){m.material=gl?u.glass3:u.solid3;m.renderOrder=gl?1500:0;}});
    /* the walls and the roof on their way, over the glass or the whole of them just worn. `gh`: how far a piece has gone to glass with its
       building. On the street that is at once, as for any building; with him in it, and on his way in or out, by degrees; and a piece on its
       way to nothing stays as clear as it was, so it never thickens first */
    g.children.forEach(m=>{const p=m.userData.part,v=part[p],k="glass "+p,w=gl?1:0;if(v===undefined)return;
      const gh=!inn&&inside===0||was0[p]===1||V[k]===undefined?(V[k]=w):inn&&v>0?V[k]:to(k,w),o=(1-v)*(1-(1-T3WALKTHRU)*gh);if(p==="roof")m.position.y=v*0.35;
      if(gl&&v===0&&inside===0){m.visible=true;m.children.forEach(c=>t3WalkFade(c,o));}else t3WalkFade(m,o);});
    if(inn)t3WalkThingSee(g,s,q);});
  T3.group.children.forEach(b=>{const u=b.userData;if(!u||!u.building||!u.glass3)return;const cut=b.material===u.glass3,want=cut&&[...near].some(o=>o!==b),dt=now-(u.thinT||0);
    u.thinT=now;u.thin=!want?0:dt>1000||still()?1:Math.min(1,(u.thin||0)+dt/T3WALKMS);const k=Math.max(u.thin,cut&&own.get(b)||0);
    u.glass3.opacity=T3GHOST+(T3WALKGLASS-T3GHOST)*k;b.children.forEach(c=>{c.visible=!(cut&&k>0.5);});});}
/* ═══════════ STRUCTURES IN 3D (mq-v356; slice 1b of the shaping step, confirmed on 2026-12-11) ═══════════
   engine.js (grep "STRUCTURES STOOD IN A WORLD") stands each structure of STRUCT[world] on the walk: its parts already placed
   in the world (structParts: each part's x and z are the world's x and y, y is up, a tile (x,y) spans x..x+1 and y..y+1, the
   same frame t3Outlines builds in), the tiles its posts and piers shut, and its tops. This slice draws them, and nothing else
   changes: what you see is exactly what the walking rule read, part for part.
   SKELETON (the session's, 2026-12-11; a line the code shows to be wrong is challenged with a file and a line, not built round):
   1. ONE MESH A STRUCTURE. t3Structures(grp) builds each structure of STRUCT[world] through the shape builder, t3MeshOf(parts,
      tag, at), exactly as a tile's parts are built: its solid parts one mesh in one tintable material, its glass (a part that
      says `a` under 1) a transparent child, as t3MeshBuild already does. `tag` is {structure:i, shape:s.shape}; `at` is
      {world, x, y} of the tile under the structure's middle (Math.floor of s.x and s.y), the one place a corner's two colours
      are mixed. Nothing is added per tile: a tile a structure shuts still stands nothing of its own (t3Build, grep STRUCTG).
   2. LIGHTS. A part that says `lit:1` (the porch's lamp) is drawn as t3Outlines draws a display's light: a child mesh in a
      MeshBasicMaterial, not a tintable, so the night does not dim it. t3MeshBuild draws `lit` as plain Lambert today, and
      the lit parts are LIFTED OUT HERE, as t3Outlines does (the builder's choice, 2026-12-11): t3MeshBuild builds every tile
      of every pack, and teaching it `lit` would make it read a key its one list (PARTKEYS) does not name, which test/prims.js
      refuses, and would change how any pack part that happened to say `lit` is drawn; lifted here, the tile builder is
      byte for byte what it was, and only a structure's lamps are drawn lit.
   3. HIDING YOU. A structure is one object over many tiles, so, like a building from an outline, it is asked by its SHAPE
      (t3StructHiders, below, joined to t3Near's list in the one place the buildings join it): walking from you toward the
      camera and a little to either side, does the line pass over a part of it that stands tall enough to hide you there? Then
      the whole structure goes to glass, as one, and comes back when it no longer hides you; its lamps stay lit and solid, as a
      building's lights do (t3Reveal swaps the body's material only). Standing under a canopy, a porch's
      roof or a pergola's beams, the roof over you is between you and the camera, so it goes to glass. A part is asked by its
      own footprint and top, not by the structure's whole box: a low planter bed beside a tall canopy hides nobody because
      the canopy is tall. BOTH ARE THE BAKE'S (the builder's, 2026-12-11, against the skeleton's "structPartFoot gives the
      footprint"): structPartFoot answers null for every part whose lowest point is at or over KNEE (engine/engine.js, grep
      `if(!(lo<KNEE)||hi<=STEPH)return null;`), and those are exactly the roofs, beams and slats that hide you, so it cannot
      give their footprint. Each part is baked alone once, as the structure is built (t3BakeParts, the bytes the mesh is made
      of), and kept on the mesh as its outline seen from above (round its baked corners) and its top (its highest baked
      corner): what hides you is what you see. The line is the buildings' (T3WAY, t3Near): from T3WAY.from toward the camera
      out to T3CAMD, and T3WAY.side to either side; where the buildings sample it, a part is asked over the whole strip, so a
      slat between two samples is not missed, and at the nearest point of it the strip covers, where it hides you most.
   4. OFF BY DEFAULT. A world with no STRUCT entry builds exactly what it built: no mesh, no draw call, no material, and
      t3Near's list unchanged.
   5. THE GROUND. The ground under a structure is painted as the plain floor it was (the seam's rule, held by its check). No
      shadow is cast under a roof, for now, as today: a later slice, if the pictures ask for it.
   6. COST. Each structure's triangles and draw calls are what its parts bake to, counted by the check and printed.
   7. THE NAME ON ITS BOARD (mq-v381). A part that says `slot:"name"` and carries words (`text`: the canopy's board, when the
      world's `set` gives it a name) has them written on its front, as the test page writes them (test/structures-page.js,
      nameOn): one flat child, two triangles and one draw call, laid on the board's own face and as large, its ground the
      board's colour, its letters light, in one line made smaller until it fits. It is a tintable, so the night dims it as it
      does the board; and it goes to glass with the body and comes back with it (t3Reveal), or the words would hang in the air
      over you. The words are drawn, never read as markup. A board with no words has no child: it is drawn as it was. */
const T3NAMEINK="#F2E4C4";
function t3StructName(q){const W=1024,H=Math.max(32,Math.round(W*(q.h||0.1)/(q.w||0.1))),c=document.createElement("canvas");c.width=W;c.height=H;
  const g=c.getContext("2d"),t=q.text.trim(),face=z=>"600 "+z+'px Georgia,"Times New Roman",serif';let z=Math.round(H*0.72);
  g.fillStyle=tc(q.c||"#2A2421");g.fillRect(0,0,W,H);g.fillStyle=tc(T3NAMEINK);g.textAlign="center";g.textBaseline="middle";
  g.font=face(z);while(z>10&&g.measureText(t).width>W*0.92){z-=2;g.font=face(z);}
  g.fillText(t,W/2,H*0.54,W*0.96);
  const tx=new THREE.CanvasTexture(c);tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;
  const mt=new THREE.MeshLambertMaterial({map:tx});T3.tintables.push(mt);
  const k=new THREE.Mesh(new THREE.PlaneGeometry(q.w||0.1,q.h||0.1),mt);k.rotation.set(q.rx||0,q.ry||0,q.rz||0,"YXZ");
  k.position.set(q.x||0,q.y||0,q.z||0).add(new THREE.Vector3(0,0,(q.d||0.1)/2+0.004).applyEuler(k.rotation));   /* on the board's front, a hair out from it */
  k.userData={name:true};return k;}
const t3HideOf=parts=>parts.map(q=>{const B=t3BakeParts([q],h=>h,null),P=[];
  for(let j=0;j<B.pos.length;j+=3)P.push([B.pos[j],B.pos[j+2]]);
  return {F:t3Hull(P),top:B.top};}).filter(q=>q.F.length&&q.top>-Infinity);   /* a list of parts as what may hide you: each one's outline from above and its top */
function t3Structures(grp){const L=typeof STRUCT==="object"&&STRUCT[world];if(!L||!L.length)return;
  L.forEach((s,i)=>{const at={world,x:Math.floor(s.x),y:Math.floor(s.y)};
    const bare=q=>{const r=Object.assign({},q);delete r.lit;return r;},lit=s.parts.filter(q=>q.lit).map(bare);
    const m=t3MeshOf(s.parts.filter(q=>!q.lit),{structure:i,shape:s.shape},at);   /* the solid parts, and the glass a child (1) */
    if(lit.length){const B=t3BakeParts(lit,tc,at),g=new THREE.BufferGeometry();   /* the lamps, a child the night does not dim (2) */
      g.setAttribute("position",new THREE.Float32BufferAttribute(B.pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(B.nor,3));
      g.setAttribute("color",new THREE.Float32BufferAttribute(B.col,3));
      const k=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true}));k.userData={lit:true};m.add(k);}   /* not a tintable */
    s.parts.filter(q=>q.slot==="name"&&typeof q.text==="string"&&q.text.trim()).forEach(q=>m.add(t3StructName(q)));   /* the name on its board (7) */
    m.t3Hide=t3HideOf(s.parts);   /* each part's outline from above and its top (3) */
    grp.add(m);});}
/* ---------- THE MOTORBIKE PARKED IN 3D (ride step 3 of 17, mq-v362) ----------
   The motorbike a world parks (engine/engine.js, grep "THE MOTORBIKE AT BOOT": BIKEPARK.at, a frozen copy of a good BIKEAT, or
   null) stands in the 3D camera on its square, lit by the hour as the street is. The motorbike ride's steps, his yes of
   2026-12-14, its step 3: parked in 3D and lit by the hour, with pictures of the red-and-cream motorbike four ways by day and
   by night. Nothing else of the ride is here: it is not in the way (step 4), nobody walks round it (step 5), nobody gets on it.
   The session's skeleton (2026-12-16), filled in by the builder the same day; what the builder found is said after each
   sentence it touches. Held by test/lib/bike-3d.js (a browser check, from test/engine.smoke.js's rest part), each sentence red
   on a plant of its own made outside the repository.
   1. OFF WHERE NOTHING IS PARKED. t3Bike(grp) is called once, from t3Build, right after t3Structures(grp). With BIKEPARK.at
      null (every world as it ships: no pack declares BIKEAT), or parked in another world than the one being built, it builds
      nothing: no mesh, no material, no draw call, nothing in T3.tintables, and every 3D frame is byte for byte what the engine
      before it drew. Built: t3Bike's first line returns when BIKEPARK.at is null, names another world, or the shape library
      has no motorbike (the boot refuses a BIKEAT then, so it cannot happen with one parked); its second returns, building
      nothing, when no colourway of the library's bears the name BIKEPARK.at.way says (the boot refuses a name not on the
      library's list and fills in its first when none is said, so this too cannot happen with one parked).
   2. ONE MESH, THE LIBRARY'S. Parked in this world, it builds SHAPES.motorbike(c), `c` the colourway BIKEPARK.at.way names,
      found by its name in SHAPES.motorbike.colourways and handed over as the library hands it, through the shape builder,
      t3MeshOf(parts, {bike:true, way:<its name>}, {world, x, y}), as a structure is built: its solid parts one mesh in one
      tintable material, its glass (a part that says `a` under 1) a transparent child, as t3MeshBuild already does. No part
      of the motorbike is drawn here by hand. While it is parked its wheels stay in the one mesh; riding (step 9) turns them.
      Built: the tag is {bike:true, way} and says no x or y, so nothing that asks a tile what stands on it (t3Near, t3TileTop,
      t3Reshape) takes it for a tile's piece. Its glass is one child per alpha of glass, as t3MeshBuild hangs it (grep
      "GLASS (crew iteration 11"): one today, the screen.
   3. WHERE IT STANDS. At the middle of its square, (x+0.5, 0, y+0.5), its wheels on the floor (the library builds it with the
      wheels touching y 0). The library's motorbike points along `.front`, [0,0,1], which is DIRS.down seen in 3D (a step
      down the map is +z); it is turned about y so `.front` points along DIRS[BIKETURN[turn]] (BIKETURN, engine/engine.js,
      names DIRS' own words), worked out from those two vectors, never from a second table of angles written here. Built: its
      turn about y is atan2 of the way it faces less atan2 of `.front`, each read (x, z); in three.js a turn of a about y takes
      +z to (sin a, 0, cos a), so turn 1 is -90 degrees and faces -x, as a structure's turn 1 does (structParts).
   4. LIT BY THE HOUR, AND NOTHING LIT OF ITS OWN. Its materials go in T3.tintables as every mesh's do, so t3Light washes it
      with the day, the evening and the night as it washes the street; its colours are baked through tc as every part's are.
      Its headlight and tail light are plain parts here, not lit at night: lighting them is the 3D finish's (step 15). ASSUMED.
      Weighed against the pictures (docs/mocks/2026-12-16-ride-step-3): at 22:00 the whole motorbike is darker and bluer with
      the street, and its headlight is too small to make out at phone size by day or by night, which is how a parked motorbike
      with its lights off looks; nothing in the eight pictures asks for a light while it stands parked.
   5. NOT IN THE WAY, AND NOT IN THE FLAT CAMERAS. This step changes no row, no grid, no solid letter, no person and nothing a
      flat camera draws: the hero still walks through its square until step 4. It hides nobody (about 0.45 of a tile tall): it
      does not join the list of what can hide you (t3StructHiders, t3Near) and never goes to glass.
   6. THE GROUND. The ground under it is the plain floor it was, with no shadow, as under a structure (THE STRUCTURES IN 3D,
      sentence 5). If the pictures show it floating, that is said, and a shadow goes to the 3D finish (step 15). ASSUMED.
      Weighed against the pictures: it does not float; both tyres and the stand's foot meet the floor (its lowest point is the
      floor, measured within a thousandth). Beside the hero, who stands on a soft round shadow, it reads a little lighter on
      the ground than he does; a small shadow under it is the 3D finish's (step 15), as planned.
   7. ONCE, AND WALKED BACK INTO. It is built with its world's group, so a world left and walked back into (t3Reuse, T3CACHE)
      shows it once, never twice, and a world rebuilt (t3Invalidate, a theme changed) builds it again, once.
   8. COST. One mesh, and one glass child if any part is glass: its triangles and draw calls counted by the check, printed, and
      written into docs/3D-LOG.md. Measured: 3320 triangles in three colourways and 3296 in black and silver (no stripes), and
      two draw calls, the body and the screen.
   Since ride step 9a (mq-v373) it asks where the motorbike stands now, bikeAt() (engine/engine.js, grep "THE MOTORBIKE'S
   PLACE"), which starts where the world parks it, so it names BIKEPARK no more.
   9. READ, NEVER WRITTEN. BIKEPARK is read outside the boot's block in this block alone (test/lib/bike-seam.js, sentence 8,
      changes to say so), and only read: nothing here changes it, its copy, or what the boot said. */
function t3Bike(grp){const P=typeof bikeAt==="function"?bikeAt():null;
  if(!P||P.world!==world||typeof SHAPES!=="object"||!SHAPES||typeof SHAPES.motorbike!=="function")return;   /* nothing parked here: nothing (1) */
  const lib=SHAPES.motorbike,way=(Array.isArray(lib.colourways)?lib.colourways:[]).find(c=>c&&c.name===P.way);if(!way)return;
  const f=lib.front,d=DIRS[BIKETURN[P.turn]];   /* its front turned onto the way its turn names, from those two vectors (3) */
  const build=o=>{const parts=lib(o),m=t3MeshOf(parts,{bike:true,way:way.name},{world,x:P.x,y:P.y});   /* one mesh, the library's, its glass a child (2) */
    m.rotation.y=Math.atan2(d[0],d[1])-Math.atan2(f[0],f[2]);m.position.set(P.x+0.5,0,P.y+0.5);t3BikeWheels(m,parts,lib);return m;};   /* its wheels found in it, to turn as he rides (mq-v378) */
  /* its stand down, as parked, built here with the world; folded up, as ridden (his yes of 2026-12-21), built once, the first frame
     he rides it (t3BikeFollow, through `fold`), so a world where it is only parked holds nothing more than before */
  const down=build(way),meshes={down,up:null,fold:()=>meshes.up||(meshes.up=t3BikeFolded(down,build({...way,stand:"up"})))};
  grp.userData.bikeMeshes=meshes;grp.userData.bikeMesh=down;grp.add(down);}
/* the folded motorbike takes the hour's colour the parked one carries now (t3Light washes every material on the list each hour,
   and this one joins the list between two washes), its body and each pane of its glass */
function t3BikeFolded(down,up){up.material.color.copy(down.material.color);
  up.children.forEach(k=>{const w=down.children.find(q=>q.userData.a===k.userData.a);if(w)k.material.color.copy(w.material.color);});return up;}
/* ═══ THE MOTORBIKE FOLLOWS (ride step 9c, mq-v373) ═══ Every frame the 3D camera draws, the motorbike t3Bike built for this
   world (grp.userData.bikeMesh) is set where it stands now and turned the way it faces (bikeAt, engine/engine.js): while he
   rides it, on his own square as it slides toward the next (fx, fy), so it carries him rather than jumping a square at a
   time (t3BikeSlide); parked, on the square where he left it. Turned as t3Bike turns it, from the library's `.front` onto the
   way it faces (bikeFace, engine/engine.js: its turn's, or between two of them while he rides it). Nothing in a world that parks none; the meshes are t3Bike's, the folded one built through it the first
   time he rides (ride step 18, 2026-12-21). Since mq-v378 its wheels turn as it rolls (THE WHEELS TURN, below): each frame the
   way it went along its front is added to how far it has rolled, and the mesh drawn is set to that. */
function t3BikeFollow(){const g=T3.group,P=typeof bikeAt==="function"?bikeAt():null;
  /* its side stand folded up while he rides it and down once he is off: the group swaps the two meshes t3Bike built, keeping one */
  const M=g&&g.userData.bikeMeshes;if(M&&g.userData.bikeMesh){const want=typeof bikeRidden==="function"&&bikeRidden()?M.fold():M.down;
    if(want!==g.userData.bikeMesh){g.remove(g.userData.bikeMesh);g.add(want);g.userData.bikeMesh=want;}}
  const m=g&&g.userData.bikeMesh;
  if(!m||!P||P.world!==world||typeof SHAPES!=="object"||!SHAPES||typeof SHAPES.motorbike!=="function")return;
  const f=SHAPES.motorbike.front,d=bikeFace(P);if(!f||!d)return;const [X,Y]=t3BikeSlide(P);
  m.rotation.y=Math.atan2(d[0],d[1])-Math.atan2(f[0],f[2]);m.position.set(X+0.5,0,Y+0.5);
  /* the way it rolled since the last frame drawn, along its front, while he rides it (not while he gets on or off), in the same
     world and no further than a frame can slide it: a jump across worlds, a place forgotten or a scene built again is no roll */
  const L=T3BIKEROLL.last,dx=L&&L.w===world?X-L.x:0,dy=L&&L.w===world?Y-L.y:0;
  const rides=typeof bikeRidden==="function"&&!!bikeRidden()&&!(typeof bikeMount==="function"&&bikeMount());
  /* or while he rode it a frame ago: rolled back to get off (mq-v379), the last of the step ends in the frame getting off begins */
  /* the end of a step is drawn in the frame the next one begins, so on or off a diagonal it is measured along the front it was
     ridden with (mq-v395); from one straight way to another, along the new one, as before */
  const h=L&&(d[0]*d[1]||L.d[0]*L.d[1])?L.d:d;
  if(L&&L.w===world&&Math.hypot(dx,dy)<=T3BIKEJUMP&&(rides||L.rides))
    T3BIKEROLL.d+=dx*h[0]+dy*h[1];
  T3BIKEROLL.last={w:world,x:X,y:Y,d,rides};t3BikeRoll(m,T3BIKEROLL.d);}
/* ═══ THE WHEELS TURN (mq-v378; his confirmed goal of 2026-12-21) ═══ While he rides the motorbike both its wheels turn about
   their own axles, forward as he rides forward, as fast as it goes: in one turn of a wheel it goes as far as the wheel's edge
   travels, so the tyre never seems to skid. Each WHOLE wheel turns, every part the shape library names it by (SHAPES.motorbike
   .wheels: "wheel_front" and "wheel_rear", the tyre, the rim, the hub, the spokes and the brake disc), about the axle point it
   names (points.axle_front, points.axle_rear, an axle along x); the fork, the swingarm, the mudguards, the belt and everything
   else stay still. Parked, and while he gets on or off, they stay still, and they start again from where they stopped.
   T3BIKEROLL.d is how far the motorbike has rolled since the game was opened, in squares, along its front: each frame's way is
   added to it (t3BikeFollow, above; rolled backward, mq-v379, that way is below 0 and the wheels turn backward), never set back, so a stop, a world crossed through a way out marked ride, or a scene built again
   starts from where it was. T3BIKEJUMP is the most a frame may slide it: the loop's longest frame, 50 ms, at a ridden step's 120,
   is 0.42 of a square, so anything further between two frames drawn is a jump, not a roll.
   BUILT IN THE ONE MESH (t3Bike's, sentence 2 of THE MOTORBIKE PARKED IN 3D): each wheel's corners, found by its parts' place in
   the bake, are turned in place in the mesh's own positions and normals, from a copy taken as it was built, so the parked mesh
   stays the library's corner for corner until it rolls, and the motorbike still costs one mesh and its glass. A wheel turns by
   its own radius, measured from the shape as it is built: the furthest of its corners from its axle, the tyre's edge.
   The front wheel turns about its own axle point, so a later steering turn about the fork's line can be put on the same corners
   after this roll without building it again. */
const T3BIKEROLL={d:0,last:null},T3BIKEJUMP=0.5;
function t3BikeWheels(m,parts,lib){const W=lib&&lib.wheels,pts=lib&&lib.points,g=m&&m.geometry;
  if(!W||!pts||!g||!g.attributes.position||!g.attributes.normal)return;
  const pos=g.attributes.position.array,nor=g.attributes.normal.array,idx={};let at=0;
  /* each solid part's corners follow the last one's in the bake, in the order the library hands them (t3BakeParts) */
  parts.filter(p=>!(p.a<1)).forEach(p=>{const n=t3Prim(p).attributes.position.count;
    if(W[p.part]&&pts[W[p.part]])for(let i=0;i<n;i++)(idx[p.part]=idx[p.part]||[]).push(at+i);at+=n;});
  if(at*3!==pos.length){t3Note("bike wheels","its parts count "+at+" corners and its mesh "+pos.length/3+", so its wheels stay still");return;}
  let lo=Infinity,hi=-Infinity;
  const list=Object.keys(idx).map(name=>{const A=pts[W[name]],I=idx[name],rest=new Float64Array(I.length*2),restN=new Float64Array(I.length*2);let R=0;
    I.forEach((v,k)=>{const y=pos[v*3+1]-A[1],z=pos[v*3+2]-A[2];rest[2*k]=y;rest[2*k+1]=z;restN[2*k]=nor[v*3+1];restN[2*k+1]=nor[v*3+2];
      R=Math.max(R,Math.hypot(y,z));lo=Math.min(lo,v);hi=Math.max(hi,v);});
    return {name,ay:A[1],az:A[2],I,rest,restN,R};}).filter(w=>w.R>0);
  if(list.length){m.t3Wheels={list,lo,hi};m.t3Roll=0;}}
/* the mesh's wheels set to a roll of d squares: each turned by d over its radius about its axle (x kept), rolling forward (the
   top of its tyre toward the front, +z in the motorbike's own frame) as d grows; nothing done when the mesh is there already */
function t3BikeRoll(m,d){const K=m&&m.t3Wheels;if(!K||m.t3Roll===d)return;m.t3Roll=d;
  const P=m.geometry.attributes.position,N=m.geometry.attributes.normal,p=P.array,n=N.array;
  K.list.forEach(w=>{const a=d/w.R,c=Math.cos(a),s=Math.sin(a);
    w.I.forEach((v,k)=>{const y=w.rest[2*k],z=w.rest[2*k+1],ny=w.restN[2*k],nz=w.restN[2*k+1],i=v*3;
      p[i+1]=w.ay+c*y-s*z;p[i+2]=w.az+s*y+c*z;n[i+1]=c*ny-s*nz;n[i+2]=s*ny+c*nz;});});
  [P,N].forEach(B=>{B.updateRange.offset=K.lo*3;B.updateRange.count=(K.hi-K.lo+1)*3;B.needsUpdate=true;});}
/* where the motorbike stands this frame: its square, or, while he rides a step on it, partway from the last square to it,
   as far as his own step has gone (mt along wayOf(dir), a diagonal's too: the same slide that sets his fx and fy in play), or along the way it rolls
   back before he gets off (bikeBack, mq-v379), which is not the way it faces */
function t3BikeSlide(P){const R=typeof bikeRidden==="function"&&!!bikeRidden(),v=R&&moving?(typeof bikeBack==="function"&&bikeBack())||wayOf(dir):null;
  return v?[P.x-v[0]*(1-mt),P.y-v[1]*(1-mt)]:[P.x,P.y];}
const SITLIFT=0.03;   /* his hip joint over the seat's top: about half his pelvis, in squares */
/* ═══ WHAT A MOTORBIKE SAYS ABOUT ITSELF (mq-v394) ═══ A rider is posed from what the motorbike under him says, and nothing about the one the library has
   today is written into the pose. Everything from here to the end of getting on and off reads the motorbike through t3BikeModel, and a second model
   would be answered there and nowhere else. A motorbike says, in its own frame (+x its left, +z its front, up from the floor, in squares), where in
   its `points` its seat is, its grips (grip_l, grip_r), its footpegs (peg_l, peg_r) and the cover behind its seat (cover, its top; cover_front, its
   front edge; cover_side, its left side), its `front`, and how thick a grip is from its middle (gripR).
   A MODEL'S OWN POSE. It may bring `pose`, a small table of the settings it wants otherwise than the common ones, by the same names: a row of SITPOSE
   (tilt, elbow, back, straight, fore, tuck, look, neck, lean), `hold` (HANDHOLD), or `walk`, `on` and `off` (MOUNTWALK, MOUNTON, MOUNTOFF). What a row does not say
   is the common row's, and a model that brings no table is ridden by the common ones (t3PoseLaid says which forms a setting may take): a motorbike of about the same shape needs none, since the
   hands, the seat, the feet and the way on and off follow its points. A table that is changed is another table, never the old one written over */
function t3BikeModel(){const M=typeof SHAPES==="object"&&SHAPES?SHAPES.motorbike:null;return typeof M==="function"&&M.points?M:null;}
const RIDEPOSES=new Map();   /* each model's table with the common one under it, put together once */
function t3RidePose(){const M=t3BikeModel(),own=M&&M.pose||null,was=RIDEPOSES.get(own);if(was)return was;
  const S=t3PoseLaid({...SITPOSE,hold:HANDHOLD,walk:MOUNTWALK,on:MOUNTON,off:MOUNTOFF},own||{},"pose");RIDEPOSES.set(own,S);return S;}
/* a model's own table `o` laid over the common one `C`, setting by setting. Wherever the common table has a number or a row by build, a model may say either:
   a number is that number for everybody, and of a row what it leaves out is the common row's. For a row worked out from the body (`fore`, `tuck`: `per` and
   `from`) a number is that number for every body; for `lean`, whose ends are two, it is both, so everybody leans exactly so. A track of the movement
   on or off is another list of keys, with a "seat" among them where the common one has it, since that is where the ride begins and ends. Anything else (a name
   no table has, a word, no number) says nothing: it is told once, as the model is first ridden, and the common setting stays, so a slip in a table does not
   leave a rider broken or stop the drawing. How far a number may go is not asked */
function t3PoseLaid(C,o,at){const num=v=>typeof v==="number"&&isFinite(v),row=v=>!!v&&typeof v==="object"&&!Array.isArray(v),ends=v=>Array.isArray(v)&&v.length===2&&v.every(num),seat=q=>q[1]==="seat",L={...C};
  const no=w=>{if(typeof console!=="undefined")console.warn("motorbike: "+w+" says nothing a rider can be posed from, and the common setting stays");};
  if(!row(o)){no(at);return L;}
  Object.keys(o).forEach(k=>{const c=Object.prototype.hasOwnProperty.call(C,k)?C[k]:undefined,v=o[k],name=at+"."+k;
    if(num(c)||row(c)&&"mid" in c){if(num(v))L[k]=v;
      else if(row(v)&&Object.keys(v).every(q=>q==="held"?ends(v[q]):["mid","less","more","wide","both"].includes(q)&&num(v[q])))L[k]={...(num(c)?{mid:c}:c),...v};else no(name);}
    else if(row(c)&&num(v)&&"per" in c)L[k]={...c,per:0,held:[v,v]};
    else if(row(c)&&num(v)&&"least" in c)L[k]={...c,least:v,most:v};
    else if(row(c))L[k]=t3PoseLaid(c,v,name);
    else if(Array.isArray(c)&&(ends(c)?ends(v):Array.isArray(v)&&v.length>1&&v.every(q=>Array.isArray(q)&&q.length===2&&num(q[0]))&&(!c.some(seat)||v.some(seat))))L[k]=v;
    else no(name);});
  return L;}
/* ═══ SEATED (ride step 7b) ═══ While the motorbike is ridden (bikeRidden() answers its parked place, engine/engine.js; null
   when it is not ridden), his body B is set on it: on its square, at the seat the shape library gives (SHAPES.motorbike.points.seat,
   in the bike's own frame, turned as t3BikeFollow turns the bike, from its `.front` onto bikeFace's way), turned the way the
   bike faces, and its hips raised to the seat's height plus SITLIFT by a crouch below 0 (t3BodyPose lets his hips down by
   `crouch`, his feet kept on the ground, so a crouch below 0 lifts them and his legs hang, bent only where his own legs are
   longer than the seat is high). The bike stands on the ground at height 0, as t3Bike sets it, and so does its seat. Returns
   {crouch, place} when he is seated and null otherwise (then B is left as it was): `place` sets a point of the bike's own frame
   in the world this frame, and both his feet (t3BikeFeet, mq-v374) and his hands (t3BikeHands, mq-v375) find the bike through
   it, after his stance, so the two read one motorbike the same way. His hands were left at his sides here until ride step 18. */
function t3BikeSeat(B){const P=typeof bikeRidden==="function"?bikeRidden():null;
  const lib=P&&t3BikeModel(),f=lib&&lib.front,d=P&&bikeFace(P);if(!lib||!lib.points.seat||!f||!d)return null;
  const st=t3SitAt(B,lib);
  const a=Math.atan2(d[0],d[1])-Math.atan2(f[0],f[2]),c=Math.cos(a),s=Math.sin(a),S=B.userData.skel,sc=B.scale.y||1;
  const [X,Y]=t3BikeSlide(P);B.position.set(X+0.5+st[0]*c+st[2]*s,0,Y+0.5-st[0]*s+st[2]*c);B.rotation.set(0,a,0);   /* where the motorbike stands this frame, sliding under him as he rides (ride step 9c) */
  const place=q=>[X+0.5+q[0]*c+q[2]*s,q[1],Y+0.5-q[0]*s+q[2]*c];   /* a point of the bike's own frame, where it stands in the world this frame (ride step 18) */
  return {crouch:S.joints.hips[2]-(st[1]+SITLIFT)/sc,place};}
/* where body B sits on motorbike `lib`, in its own frame: behind the middle of its seat by SITPOSE.back, which leaves his arms room to open, a deep
   body a little forward of that (THE RIDING POSE), and on a motorbike whose rear cover comes nearer the middle of its seat than SITPOSE.fore.room,
   that much further forward, so his back is as far from it. t3BikeSeat and t3BikeMount both ask here, so the movement ends where the ride begins */
function t3SitAt(B,lib){const[x,y,z]=lib.points.seat,c=lib.points.cover_front,Z=t3SitPose(B);return [x,y,z+Z.fore-t3SitBack(B,lib)+(c?Math.max(0,Z.room-(z-c[2])):0)];}
/* how far behind the seat's middle body B sits on motorbike `lib`: what SITPOSE.back says, or, where that would leave an arm straighter than
   SITPOSE.straight (thin arms, or a bar further from the seat), only so far that it is not, so every rider's hands reach whatever the motorbike. He is set
   over the seat's middle in the motorbike's own frame, leaned as he will ride and measured there; worked out once for a body and a motorbike */
function t3SitBack(B,lib){const U=B.userData,Z=t3SitPose(B),P=lib.points,was=U.sitBack;if(was&&was.of===Z.of&&was.at===P)return was.back;
  const keep={of:Z.of,at:P,back:0};U.sitBack=keep;if(!P.grip_l||!P.grip_r)return keep.back=Z.back;
  const J=U.joints,h=J.hips,sp=J.spine,V=THREE.Vector3,p0=B.position.clone(),r0=B.rotation.clone(),y0=h.position.y,t0=h.rotation.x,s0=sp.rotation.x,G={l:new V(...P.grip_l),r:new V(...P.grip_r)};
  const [x,y,z]=t3SitAt(B,lib),ax=G.r.clone().sub(G.l).normalize();B.position.set(x,0,z);B.rotation.set(0,0,0);h.position.y=(y+SITLIFT)/(B.scale.y||1);h.rotation.x=Z.tilt;B.updateWorldMatrix(true,true);
  sp.rotation.x=t3BikeLean(B,G);B.updateWorldMatrix(true,true);let back=Z.back;
  ["l","r"].forEach(s=>{const L1=J["elbow_"+s].position.length(),L2=J["wrist_"+s].position.length(),span=Math.sqrt(L1*L1+L2*L2-2*L1*L2*Math.cos(Z.straight))*(B.scale.y||1);
    const d=J["shoulder_"+s].getWorldPosition(new V()).sub(handAtBar(B,s,G[s],s==="l"?ax:ax.clone().negate(),lib.gripR||GRIPR,Z.hold.seated).at);back=Math.min(back,d.z+Math.sqrt(Math.max(0,span*span-d.x*d.x-d.y*d.y)));});
  B.position.copy(p0);B.rotation.copy(r0);h.position.y=y0;h.rotation.x=t0;sp.rotation.x=s0;B.updateWorldMatrix(true,true);
  return keep.back=Math.max(0,back);}
/* ═══ THE RIDING POSE (mq-v390) ═══ How a rider sits, by how tall and how deep the body is. The lower back tips forward with the
   hips (`tilt`), the back bends at the waist and leans on from there only as far as the hands need (t3BikeLean, by the elbow's
   bend, `elbow`), and the head is turned back up so the rider looks ahead (`look`). The motorbike itself is as it was.
   WHERE THE NUMBERS COME FROM: the riding pose study of 2026-12-24, confirmed that day. The elbow and the lean it gives lie
   inside the ranges motorcycleergonomics.com/methodology gives for a standard motorcycle (elbow 118 to 165 degrees, back 3
   behind upright to 22 ahead of it), a taller rider's elbow bent more because the grips are nearer. Those ranges were read as a
   search excerpt, not in full. No figure in degrees was found for the hips: `tilt`, `fore` and `look` were chosen by eye on this
   body and measured against this motorbike. Read through t3RidePose alone, which lays a model's own table over it.
   A row by build says its number for the middle build (`mid`), what a whole height less adds (`less`) and a whole height more adds
   (`more`), what a whole width more adds (`wide`), what the two together add on a body both taller and wider (`both`), and the least and most it may be (`held`); a height goes from 0.75 to 1.25 and a width to
   1.35, so a rider's share is a quarter of a height, and a third of a width, at most. A number alone is that number for everybody */
const SITPOSE={
  tilt:{mid:10,less:12,more:-12,held:[9,13]},       /* degrees the hips are tipped forward: 13 for the shortest rider, 10, 9 for the tallest */
  elbow:{mid:120,less:60,more:-8,held:[118,135]},   /* degrees at the elbow, 180 being straight, that his lean is worked out from, for the wrist on the grip and him over the seat's middle (t3BikeLean): 135, 120, 118. With `back` and the hands closed on the grips the elbows come to about 135, 120 and 110, and 107 for the widest rider */
  back:{mid:0.055,less:-0.08,more:0.06,wide:0.0286,held:[0,0.07]},   /* squares he sits behind the seat's middle (mq-v394): 0.035 for the shortest rider, 0.055, 0.07 for the tallest, and 0.065 for the widest. The tallest and the widest then sit against the cover behind the seat, so it goes no further */
  straight:140,                                     /* degrees no elbow opens past: a rider whose arms would sits less far back (t3SitBack) */
  fore:{from:0.151,per:0.25,held:[0,0.025],room:0.074},   /* squares the hips sit ahead of the seat's middle: `per` for each square the chest is deeper than `from`, so the back of a deep body clears the rear cover; `room`, how far behind the seat's middle that cover starts where these numbers were measured (t3SitAt) */
  tuck:{from:0.1275,per:4,held:[0,0.1]},            /* the share the front of his clothes is drawn in while he sits, `per` for each square his chest is deeper than `from`, the middle rider's: a taller chest would touch the bodywork and the grips in front of it (measured there: SITWAIST) */
  lean:{least:0,most:40},                           /* the least and most degrees he leans from upright, his hips' tilt and his back's together (t3BikeLean) */
  look:4,neck:0.45};                                /* degrees the head still looks down, however far the back leans; and the neck's share of turning it back, the head's the rest */
/* those numbers for body B, in radians and squares: worked out once for a table and kept on the body, which is made again when its build changes */
function t3SitPose(B){const U=B.userData,S=t3RidePose();if(U.sitPose&&U.sitPose.of===S)return U.sitPose;
  const {height:h,width:w}=U.skel.build,R=Math.PI/180,hold=(v,[a,b])=>Math.max(a,Math.min(b,v)),by=r=>typeof r==="number"?r:hold(r.mid+(h<1?(r.less||0)*(1-h):(r.more||0)*(h-1))+((r.wide||0)+(r.both||0)*Math.max(0,h-1))*Math.max(0,w-1),r.held||[-Infinity,Infinity]);
  const deep=Math.abs(U.skel.joints.shoulder_l[1])*0.85,deeper=F=>hold(F.per*(deep-F.from),F.held);   /* half his chest's depth, as bodyMake cuts his shirt */
  return U.sitPose={of:S,tilt:by(S.tilt)*R,elbow:by(S.elbow)*R,back:by(S.back),straight:by(S.straight)*R,fore:deeper(S.fore),room:by(S.fore.room),tuck:deeper(S.tuck),least:by(S.lean.least)*R,most:by(S.lean.most)*R,look:by(S.look)*R,neck:by(S.neck),
    hold:Object.keys(S.hold).reduce((H,k)=>{H[k]={};Object.keys(S.hold[k]).forEach(q=>{H[k][q]=by(S.hold[k][q]);});return H;},{})};}
/* the head turned back up by what the back and hips lean past `look`, `k` of the way (1 seated, less as he gets on or off) */
function t3SitHead(B,k){const J=B.userData.joints,Z=t3SitPose(B),up=Math.max(0,J.hips.rotation.x+J.spine.rotation.x-Z.look)*k,share=Z.neck;
  J.neck.rotation.x=-share*up;J.head.rotation.x=-(1-share)*up;}
/* THE WAIST BENDS. All he wears on his torso (shirt, collar and tie, apron, jacket) is one stiff piece each, hung on his back's
   joint, so a lean swung its hem back and down through the cover behind the seat. While he is seated each piece is cut along level
   lines at the waist and bent there: below it the cloth goes with his hips, above it with his back, eased between; and what hangs
   below the back's joint is drawn up, so the shirt's edge rests about on the seat. The numbers were found by the study SITPOSE
   comes from, by measuring the cloth against the rear cover at every height: `hem`, how far under his hips' joint the shirt's edge
   comes, in squares (the joint is SITLIFT over the seat); `from` and `to`, where the bend begins and ends, up from the back's
   joint, for each square his height is; `chest`, up to where the front of a deep body is drawn in whole (SITPOSE.tuck) and where that has
   ended; and `cut`, how far apart the lines lie, from `from` to `to`: under them the cloth turns as one piece and needs none */
const SITWAIST={hem:0.026,from:-0.03,to:0.09,cut:0.03,chest:[0.1,0.18]};
/* geometry `g` cut along level lines, `M` its mesh's matrix (the lines are level in the joint's frame), so it can bend with no gap
   between its pieces: a triangle that crosses a line becomes three or fewer that do not, all its corners carry (its colours, its
   pattern's place) worked out along the edge cut. An edge two triangles share is cut once, so they go on sharing its corner. A new
   geometry; `g` is only read */
function t3SitCut(g,M,levels){
  const A=Object.keys(g.attributes).map(n=>[n,g.attributes[n]]),e=M.elements,R=[],Y=[],P=g.attributes.position,E=1e-6;   /* R: each corner's numbers in one row; Y: how high it is */
  for(let i=0;i<P.count;i++){const r=[];A.forEach(([n,a])=>{for(let c=0;c<a.itemSize;c++)r.push(a.array[i*a.itemSize+c]);});R.push(r);Y.push(e[1]*P.getX(i)+e[5]*P.getY(i)+e[9]*P.getZ(i)+e[13]);}
  let T=[];if(g.index)for(let i=0;i<g.index.count;i++)T.push(g.index.getX(i));else for(let i=0;i<P.count;i++)T.push(i);
  levels.forEach(L=>{const out=[],cut=new Map(),
      at=(a,b)=>{const k=Math.min(a,b)*67108864+Math.max(a,b);if(!cut.has(k)){const w=(L-Y[a])/(Y[b]-Y[a]);cut.set(k,R.length);R.push(R[a].map((v,j)=>v+(R[b][j]-v)*w));Y.push(L);}return cut.get(k);};
    for(let i=0;i<T.length;i+=3){const t=[T[i],T[i+1],T[i+2]],lo=Math.min(Y[t[0]],Y[t[1]],Y[t[2]]),hi=Math.max(Y[t[0]],Y[t[1]],Y[t[2]]);
      if(lo>=L-E||hi<=L+E){out.push(t[0],t[1],t[2]);continue;}
      const up=[],down=[];t.forEach((a,j)=>{const b=t[(j+1)%3],p=Y[a]-L,q=Y[b]-L;if(p>=-E)up.push(a);if(p<=E)down.push(a);if((p>E&&q<-E)||(p<-E&&q>E)){const m=at(a,b);up.push(m);down.push(m);}});
      [up,down].forEach(p=>{for(let j=1;j+1<p.length;j++)out.push(p[0],p[j],p[j+1]);});}
    T=out;});
  const o=new THREE.BufferGeometry();let w=0;
  A.forEach(([n,a])=>{const k=a.itemSize,F=new Float32Array(R.length*k);R.forEach((r,i)=>{for(let c=0;c<k;c++)F[i*k+c]=r[w+c];});w+=k;o.setAttribute(n,new THREE.BufferAttribute(F,k));});
  o.setIndex(T);return o;}
/* what he wears on his torso bent for the pose he is in, `k` of the way (1 seated, less as he gets on or off, 0 as it was made): cut
   once as he comes to the seat, moved only when his pose changes, so a rider sitting still costs nothing, and at 0 every piece is
   the very geometry it was made with again. Each piece it was made with is let go by the graphics card while the bent one is worn,
   so a body made again while he rides (his clothes changed) leaves nothing behind (t3Dispose disposes what is worn) */
function t3SitCloth(B,k,foot){const U=B.userData,sp=U.joints.spine,H=U.skel.build.height;
  if(!(k>0)){sitUnfit(B);if(U.cloth){U.cloth.parts.concat(U.cloth.seat||[]).forEach(q=>{q.o.geometry.dispose();q.o.geometry=q.rest;});U.cloth=null;}return;}
  if(!U.cloth){if(U.over)clothOver(B,true);const levels=[];for(let y=SITWAIST.from;y<=SITWAIST.to+1e-9;y+=SITWAIST.cut)levels.push(y*H);
    let low=0;const parts=sp.children.filter(o=>o.isMesh).map(o=>{o.updateMatrix();const rest=o.geometry,M=o.matrix.clone(),back=M.clone().invert(),g=t3SitCut(rest,M,levels);
      if(o.userData.wears==="shirt"){rest.computeBoundingBox();low=Math.min(low,rest.boundingBox.clone().applyMatrix4(M).min.y);}
      const p=g.attributes.position.clone().applyMatrix4(M).array,n=g.attributes.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(M)).array;   /* its corners and the way they face, as made, in the joint's frame */
      rest.dispose();o.geometry=g;return {o,rest,p,n,back,nback:new THREE.Matrix3().getNormalMatrix(back)};});
    U.cloth={parts,low,k:-1,f:0};}   /* low: how far his shirt hangs below his back's joint, as made */
  const C=U.cloth,f=sp.rotation.x,Z=t3SitPose(B);if(C.k===k&&C.f===f&&C.of===Z.of)return;C.k=k;C.f=f;C.of=Z.of;
  const hem=-(U.skel.joints.spine[2]+SITWAIST.hem/(B.scale.y||1)),draw=C.low<hem?1+(hem/C.low-1)*k:1,a0=SITWAIST.from*H,a1=SITWAIST.to*H,[t0,t1]=SITWAIST.chest.map(q=>q*H),tuck=foot?0:Z.tuck*k,ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},v=new THREE.Vector3(),n=new THREE.Vector3(),turn=(q,c,s)=>q.set(q.x,q.y*c-q.z*s,q.y*s+q.z*c);
  const T=U.skel.trunk,G=new Map(),wide=y=>{if(!G.has(y)){const a=T.at(y),b=T.at(y*draw);G.set(y,a.map((w,i)=>Math.max(1,b[i]/w)));}return G.get(y);};   /* a body of another start is not as wide all the way down: a hem drawn up is let out to where it comes to lie */
  const under=T&&C.parts.some(q=>q.o.userData.wears==="jacket")?1-0.3*k:1,ds=C.parts.map(q=>q.o.userData.wears==="shirt"?under:1);   /* a shirt under a jacket rides up inside it as he bends, so its hem does not hang out beside his thigh */
  C.parts.forEach((q,j)=>{const P=q.o.geometry.attributes.position,N=q.o.geometry.attributes.normal;
    for(let i=0;i<P.count;i++){v.fromArray(q.p,3*i);n.fromArray(q.n,3*i);if(v.y<0){v.y*=ds[j];if(T&&draw<1){const g=wide(v.y);v.x*=g[0];v.z*=g[v.z>0?1:2];}v.y*=draw;n.y/=draw;}
      if(v.z>0&&tuck){const z=1-tuck*ease((v.y-t1)/(t0-t1));v.z*=z;n.z/=z;}
      const a=-f*k*(1-ease((v.y-a0)/(a1-a0))),c=Math.cos(a),s=Math.sin(a);   /* turned back by the lean his back has on his hips, all of it below the waist and none above */
      turn(v,c,s).applyMatrix4(q.back);turn(n,c,s).applyMatrix3(q.nback).normalize();P.setXYZ(i,v.x,v.y,v.z);N.setXYZ(i,n.x,n.y,n.z);}
    P.needsUpdate=N.needsUpdate=true;q.o.geometry.computeBoundingSphere();});}
/* THE SEAT OF HIS TROUSERS AGAINST THE COVER (mq-v394). He sits back until he is against the cover behind the seat (SITPOSE.back), and what is soft
   gives where it leans on something hard: the roundness at the back of his hips is dented to the shape of the cover where it would go into it, and
   nowhere else. The cover is taken as the egg its three points say, its sides fuller than an egg's for the stripe along them: its middle beside `cover_side`, as broad as that, as high as `cover` and as long as
   `cover_front`. Each corner of the cloth inside it goes out the way its hips would leave it soonest, up and forward, to SITROOM off it (its stripe, and what the flat pieces
   between the corners cut off). The hips are cut finer over the cover, once, as he comes to the seat (t3SitCut), and are the very piece they were made with
   again once he is off (t3SitCloth). `place` puts a point of the motorbike's frame in the world. Worked out again only when he moves against the
   motorbike; one that does not say all three points dents nothing */
const SITROOM=0.006,SITDENT={cut:0.0175,back:[-0.15,-0.01]};
function t3SitPress(B,place){const C=B.userData.cloth,lib=t3BikeModel(),P=lib&&lib.points,J=B.userData.joints;if(!C||!P||!P.cover||!P.cover_front||!P.cover_side)return;
  const V=THREE.Vector3,[w0,y0,z0]=P.cover_side,w=w0+SITROOM,a=P.cover_front[2]-z0+SITROOM,b=P.cover[1]-y0+SITROOM,k=(P.cover_front[1]-y0)*a;   /* half as broad, as long and as high as it is; k: how far it is tipped */
  if(!C.seat){const o=J.hips.children.find(q=>q.isMesh&&q.userData.wears==="trousers");if(!o)return;o.updateMatrix();const sc=B.scale.y||1,M=o.matrix,rest=o.geometry,across=[],along=[];
    for(let x=-w-SITDENT.cut/2;x<w+SITDENT.cut;x+=SITDENT.cut)across.push(x/sc);for(let z=SITDENT.back[0];z<=SITDENT.back[1];z+=SITDENT.cut)along.push(z/sc);
    const g1=t3SitCut(rest,new THREE.Matrix4().makeRotationZ(Math.PI/2).multiply(M),across),g=t3SitCut(g1,new THREE.Matrix4().makeRotationX(-Math.PI/2).multiply(M),along);   /* lines from front to back, then lines from side to side */
    rest.dispose();o.geometry=g;C.seat={o,rest,p:g.attributes.position.clone(),was:null};}
  const S=C.seat,o=S.o;o.updateWorldMatrix(true,false);const O=new V(...place([0,0,0])),up=new V(0,1,0),on=new V(...place([0,0,1])).sub(O),side=new V(...place([1,0,0])).sub(O);
  const M=new THREE.Matrix4().makeBasis(side,up,on).setPosition(O).invert().multiply(o.matrixWorld),m=M.elements,was=S.was;if(was&&was.every((v,i)=>Math.abs(v-m[i])<1e-6))return;S.was=m.slice();   /* the hips in the motorbike's own frame */
  /* the egg as a sum: 1 on it, less inside. And the way out: the one its hips, round as they were made, are least far into it */
  const D=a*a*b*b-k*k,yy=a*a/D,zz=b*b/D,yz=-k/D,mid=new V().setFromMatrixPosition(M).sub(new V(0,y0,z0));
  const into=t=>{const y=Math.sin(t),z=Math.cos(t),r=c=>y*m[c+1]+z*m[c+2];return Math.sqrt(z*z*a*a+2*y*z*k+y*y*b*b)+Math.hypot(r(0),r(4),r(8))-y*mid.y-z*mid.z;};
  let lo=0,hi=Math.PI/2;for(let i=0;i<24;i++){const p=lo+(hi-lo)/3,q=hi-(hi-lo)/3;if(into(p)<into(q))hi=q;else lo=p;}
  const ny=Math.sin((lo+hi)/2),nz=Math.cos((lo+hi)/2),A=ny*ny*yy+2*ny*nz*yz+nz*nz*zz,back=M.clone().invert(),v=new V(),pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(S.p,i).applyMatrix4(M);const y=v.y-y0,z=v.z-z0,c=Math.pow(v.x/w,4)+y*y*yy+2*y*z*yz+z*z*zz-1;
    if(c<0){const h=y*ny*yy+(y*nz+z*ny)*yz+z*nz*zz,d=(-h+Math.sqrt(h*h-A*c))/A;v.y+=ny*d;v.z+=nz*d;}
    v.applyMatrix4(back);pos.setXYZ(i,v.x,v.y,v.z);}
  pos.needsUpdate=true;}
/* off the motorbike: the hips level again (nothing else of a body on foot turns them) and his clothes as they were made; his back,
   neck and head are his stance's */
function t3SitOff(B){B.userData.joints.hips.rotation.x=0;t3SitCloth(B,0);}
/* ═══ FEET ON THE FOOTPEGS (ride step 18) ═══ While he is seated (t3BikeSeat answered), after his stance is set (t3BodyPose, which
   lets his legs hang), each leg is reached to its footpeg: the footpegs the shape library gives (SHAPES.motorbike.points.peg_l and
   peg_r, in the bike's own frame, set in the world by the seat's `place`), his left foot on the bike's left peg (the bike's +x is
   its left, as his is). His ankle goes over the peg, at its height when he stands plus PEGSOLE, so the sole of his shoe rests on
   the peg's rubber; the leg is solved as two bones (legReach), the knee forward and a little out, and the foot kept flat to his
   body. Nothing changes while he is not seated: this is called only when t3BikeSeat answered a seat. SETTLED (the answer confirmed
   on 2026-12-21): the ankle stands over the peg, the sole on its top, not the ball of the foot; the pegs stay where they are. */
const PEGSOLE=0.009;   /* how far the sole rests above the peg's middle: about the radius of its rubber, in squares */
function t3BikeFeet(B,seat){const S=B.userData.skel,J=B.userData.joints,lib=t3BikeModel(),pts=lib&&lib.points,sc=B.scale.y||1;
  if(!seat||!seat.place||!pts)return;
  J.hips.rotation.x=t3SitPose(B).tilt;B.updateMatrixWorld(true);   /* his hips tipped forward first (THE RIDING POSE): his legs hang from them */
  ["l","r"].forEach(s=>{const p=pts["peg_"+s],hp="upleg_"+s,kn="knee_"+s,an="ankle_"+s;if(!p||!J[hp]||!J[kn]||!J[an])return;
    const rest=S.joints.hips[2]+S.joints[hp][2]+S.joints[kn][2]+legDrop(S,kn,an);   /* his ankle's height when he stands, as t3BodyPose works it */
    const at=new THREE.Vector3(...seat.place(p));at.y+=rest*sc+PEGSOLE;legReach(B,s,at);});
  B.updateWorldMatrix(true,true);}
/* a leg reaching its ankle to a point (world): two bones, hip to knee and knee to ankle, the knee bent forward and a little out
   (as armReach bends an elbow out and down), and the foot turned back so it lies as it does when he stands, however his hips are tipped */
function legReach(B,s,at){const J=B.userData.joints,hp=J["upleg_"+s],kn=J["knee_"+s],an=J["ankle_"+s],sd=s==="l"?1:-1,X=new THREE.Vector3(1,0,0);
  const L1=kn.position.length(),L2=an.position.length(),T=hp.parent.worldToLocal(at.clone()).sub(hp.position);
  const d=Math.max(Math.abs(L1-L2)+1e-4,Math.min(L1+L2-1e-4,T.length())),be=Math.acos(Math.max(-1,Math.min(1,(L1*L1+L2*L2-d*d)/(2*L1*L2)))),bend=Math.PI-be;
  const w0=kn.position.clone().add(an.position.clone().applyAxisAngle(X,bend)),dir=T.clone().normalize();
  const q=new THREE.Quaternion().setFromUnitVectors(w0.clone().normalize(),dir);
  const e1=kn.position.clone().applyQuaternion(q),pole=new THREE.Vector3(sd*0.25,0,1),perp=v=>v.clone().addScaledVector(dir,-v.dot(dir));
  const a=perp(e1),b=perp(pole);if(a.lengthSq()>1e-12&&b.lengthSq()>1e-12){a.normalize();b.normalize();
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(dir,Math.atan2(new THREE.Vector3().crossVectors(a,b).dot(dir),a.dot(b))));}
  hp.quaternion.copy(q);kn.rotation.set(bend,0,0);
  an.quaternion.copy(hp.parent.quaternion.clone().multiply(q).multiply(kn.quaternion)).invert();}
/* ═══ HIS HANDS ON THE GRIPS (ride step 18, mq-v375) ═══ Seated (t3BikeSeat), after his stance, he leans his upper body forward
   and takes the grips: each hand closes round its grip (SHAPES.motorbike.points.grip_l and grip_r, set in the world by the seat's
   `place`, as his feet find their footpegs, so hands and feet read the bike one way; handOnBar, and until mq-v394, when a hand was a ball, the
   wrist was put there), his elbows as HANDHOLD says. The rider's arms are short for his body, so
   the bar was brought back toward him (THE BAR BROUGHT BACK TO HIM, engine/shapes.js) and he leans to meet it: by the angle,
   between SITPOSE.lean's two ends, at which each shoulder is as far from its grip as his arm spans with its elbow bent as his height
   asks (t3BikeLean; SITPOSE.elbow). A rider of the middle height comes out at about 13 degrees; a shorter one leans further, about
   22 at the least height, and a taller one less, about 11 at the most, so every rider's hands reach, and his head is turned back
   up to look ahead (t3SitHead). Off the motorbike nothing here runs, and his back and arms are his stance's. ASSUMED: the bar does
   not turn with a turn of the motorbike; that is the 3D finish's */
function t3BikeHands(B,seat){const J=B.userData.joints,lib=t3BikeModel(),P=lib&&lib.points;
  if(!seat||!seat.place||!J||!J.spine||!J.wrist_l||!J.wrist_r||!P||!P.grip_l||!P.grip_r)return;   /* not seated, or no grips: his arms as his stance left them */
  B.updateWorldMatrix(true,true);
  const G={l:new THREE.Vector3(...seat.place(P.grip_l)),r:new THREE.Vector3(...seat.place(P.grip_r))};
  J.spine.rotation.x=t3BikeLean(B,G);t3SitHead(B,1);t3SitCloth(B,1);B.updateWorldMatrix(true,true);(B.userData.skel.start?sitFit:t3SitPress)(B,seat.place);
  t3BikeHold(B,G,{l:1,r:1},1);}
/* both hands on grips G (world points, by side), each by its weight `w`, closed round the grip, which runs toward the other one. `k`: how far into the
   seated pose he is; standing over the bar as he gets on or off, his hands come down onto it from above (HANDHOLD.stand) and turn to the seated
   hold as he sits, smoothly, and the shape of the hand to its slant in a few steps, since each is a shape of its own (handShared). Seated, the bar lies slantwise across his palm and
   his elbows point outward (`swing`; handOnBar says what each number is); the rows go by his build as SITPOSE's do */
const GRIPR=0.0126;   /* how thick a grip is taken to be on a motorbike that does not say */
const HANDHOLD={seated:{phi:{mid:0,less:20,more:-20,wide:28.6,held:[-5,15]},psi:{mid:28,less:-12},swing:{mid:57,less:36,more:-48,wide:-48.6,held:[40,66]},slide:{mid:0,less:-0.024,more:-0.024,wide:0.002,both:-0.08}},
  stand:{phi:-80,psi:0,swing:27,slide:0.012}};
function t3BikeHold(B,G,w,k){const lib=t3BikeModel(),{stand:A,seated:Z}=t3SitPose(B).hold,at=q=>A[q]+(Z[q]-A[q])*k,H=k>=1?Z:{phi:at("phi"),psi:at("psi"),shape:Math.round(at("psi")/7)*7,swing:at("swing"),slide:at("slide")},ax=G.r.clone().sub(G.l).normalize();
  B.userData.holding=true;
  ["l","r"].forEach(s=>{if(w[s]>0)handOnBar(B,s,G[s],s==="l"?ax:ax.clone().negate(),Math.min(1,w[s]),lib.gripR||GRIPR,H);else{B.userData.joints["wrist_"+s].rotation.set(0,0,0);handPose(B,s,"rest");}});B.updateWorldMatrix(true,true);}
/* his hands off the grips, open and hanging straight on their arms again: nothing of the hold is left on him however he left the motorbike */
function t3HandsOff(B){const U=B.userData;if(!U.holding)return;U.holding=false;["l","r"].forEach(s=>{U.joints["wrist_"+s].rotation.set(0,0,0);handPose(B,s,"rest");});}
/* how far forward his back leans on his hips to hold grips G (world points, by side), in radians: for each arm, the lean at which
   his shoulder is as far from its grip as the arm spans with its elbow bent as SITPOSE says, found by halving (leaning brings his
   shoulders toward the bar), held so that hips and back together stay between SITPOSE.lean's ends (below 0 where his hips are tipped
   further than his hands need); the larger of the two, so both hands reach. He leans as if he sat over the seat's middle: sitting back from it
   (SITPOSE.back) opens his arms, not his lean, so the grips are taken that much nearer here. Worked out in his own frame once for a body and a place of
   the grips in it, and kept on the body (B.userData.lean): his proportions are the body's own (a body is made again when they
   change, t3Body), and the grips sit in the same place in his frame wherever the motorbike stands and whichever way it faces */
function t3BikeLean(B,G){const J=B.userData.joints,sp=J.spine,keep=sp.rotation.x,tilt=J.hips.rotation.x,Z=t3SitPose(B),least=Z.least-tilt,most=Z.most-tilt,bend=Z.elbow;
  const back=t3SitBack(B,t3BikeModel())/(B.scale.y||1),g={l:B.worldToLocal(G.l.clone()),r:B.worldToLocal(G.r.clone())};g.l.z-=back;g.r.z-=back;const key=[g.l,g.r].map(v=>v.toArray().map(n=>n.toFixed(4)).join(",")).join("|")+"|"+J.hips.position.y.toFixed(4)+"|"+[tilt,bend,least,most].map(n=>n.toFixed(5)).join("|");
  const C=B.userData.lean;if(C&&C.key===key)return C.a;
  const far=(s,a)=>{sp.rotation.x=a;sp.updateMatrixWorld(true);return B.worldToLocal(J["shoulder_"+s].getWorldPosition(new THREE.Vector3())).distanceTo(g[s]);};
  let a=least;
  ["l","r"].forEach(s=>{const L1=J["elbow_"+s].position.length(),L2=J["wrist_"+s].position.length(),span=Math.sqrt(L1*L1+L2*L2-2*L1*L2*Math.cos(bend));
    let lo=least,hi=most;
    if(far(s,lo)<=span)hi=lo;else if(far(s,hi)>span)lo=hi;
    else for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(far(s,mid)>span)lo=mid;else hi=mid;}
    a=Math.max(a,(lo+hi)/2);});
  sp.rotation.x=keep;sp.updateMatrixWorld(true);
  B.userData.lean={key,a};return a;}
/* ═══ GETTING ON AND OFF, AS A MOVEMENT (ride step 19, mq-v376; his confirmed goal of 2026-12-21) ═══ While the engine runs the
   movement on or off the parked motorbike (bikeMount, engine/engine.js, grep "THE MOTORBIKE, THE MOVEMENT ON AND OFF"), his body
   is posed from its clock, the motorbike upright and still under him: nothing here moves or turns it. Everything is said in the
   motorbike's own frame (its +x its left, +z its front, up from the floor, in squares) for getting on or off on its left, and
   mirrored across its middle for its right (`side` -1), where the other leg does what this one does. GETTING ON (BIKEONMS):
   from his square he walks to beside it (from in front of it or behind it, round to its left first: MOUNTWALK), turned to face
   the way it faces; then, through MOUNTON's keys, his left foot steps onto the left footpeg and he rises on it, holding the
   grips, while his right leg swings up behind and over the back, above the tail, and comes down onto the right footpeg as he
   sits; at its end he is exactly as seated (t3BikeSeat, t3BikeFeet, t3BikeHands), so nothing jumps when the engine says he
   rides. GETTING OFF (BIKEOFFMS), through MOUNTOFF's keys: he slides off the seat to its left, his left foot down on the
   street first, his right foot still on its peg; the right leg swings back over the back and down beside the left; he lets
   go and steps out to the square bikeSwap chose (MOUNTWALK's share of the time). Each key is [share of the movement, value];
   between keys a value eases along a curve that comes to rest wherever it is held (a foot planted stays planted). A foot is
   "peg" (on its own footpeg, as t3BikeFeet sets it), or somewhere against one of the motorbike's own points, so the way on and off follows the
   motorbike (mq-v394): ["peg", x, z] on the street that far out from the footpeg on its side and ahead of it, ["peg", x, y, z] its ankle there, up
   from the peg, and ["cover", x, y, z] its ankle against the top of the cover behind the seat, which it swings over. Where he stands is "seat" or
   ["peg", x, z] or ["seat", x, z], out from that point toward the side he gets on from and ahead of it;
   the hips "stand", "peg" (standing on a footpeg), "seat" (as seated) or a height; the lean is in degrees from upright, hips
   and back together, "seat" the seated one (t3BikeLean), and as he comes to it or leaves it his hips tip and his head turns up
   with it, by the same share (`sit`, 0 to 1: THE RIDING POSE); a hand's weight goes from 0 (at his side) to 1 (on its grip, t3BikeHold). The poses were drawn from
   the art helper's pictures of getting on and off at 0, 25, 50, 75 and 100% and set against this body's own proportions (its
   legs are short for the motorbike: standing, his hips are as high as the seat, so he rises on the footpeg to swing over, as the
   pictures show; his arms are short, so the far hand reaches its grip only once he is over the seat). */
const MOUNTWALK={on:[0.15,0.3],off:[0.83,0.7],round:0.55};   /* the share of the time he walks, from beside it and from in front or behind; where he steps round */
const MOUNTON={root:[[0,["peg",0.1262,0.0356]],[0.12,["peg",0.0612,0.0156]],[0.3,["seat",0.07,-0.016]],[0.6,["seat",0.04,-0.006]],[0.75,["seat",0.018,-0.004]],[0.985,"seat"],[1,"seat"]],
  hips:[[0,"stand"],[0.06,"stand"],[0.25,"peg"],[0.5,"peg"],[0.82,"seat"],[1,"seat"]],
  near:[[0,["peg",0.2112,0.0356]],[0.03,["peg",0.2112,0.0356]],[0.08,["peg",0.1112,0.0488,0.0056]],[0.14,"peg"],[1,"peg"]],
  far:[[0,["peg",0.0412,0.0356]],[0.08,["peg",0.0412,0.0356]],[0.2,["cover",0.1,-0.0192,-0.034]],[0.41,["cover",0,0.1408,-0.064]],[0.56,["cover",-0.13,0.0208,0.026]],[0.72,"peg"],[1,"peg"]],
  lean:[[0,0],[0.12,21],[0.41,26],[0.71,18],[1,"seat"]],hand:{near:[[0,0],[0.12,1],[1,1]],far:[[0,0],[0.12,0],[0.45,1],[1,1]]}};
const MOUNTOFF={root:[[0,"seat"],[0.3,["peg",0.0812,-0.0044]],[0.6,["peg",0.0612,-0.0244]],[0.9,["peg",0.0812,0.0056]],[1,["peg",0.0812,0.0356]]],
  hips:[[0,"seat"],[0.3,"stand"],[1,"stand"]],
  near:[[0,"peg"],[0.15,["peg",0.1112,-0.0112,0.0056]],[0.3,["peg",0.1662,-0.0044]],[1,["peg",0.1662,-0.0044]]],
  far:[[0,"peg"],[0.3,"peg"],[0.45,["cover",-0.1,0.0008,0.006]],[0.6,["cover",0,0.1108,-0.044]],[0.78,["cover",0.1,-0.0192,0.026]],[0.96,["peg",-0.0038,0.0356]],[1,["peg",-0.0038,0.0356]]],
  lean:[[0,"seat"],[0.3,14],[0.6,26],[0.9,15],[1,0]],hand:{near:[[0,1],[0.85,1],[1,0]],far:[[0,1],[0.2,1],[0.45,0],[1,0]]}};
/* a value along keys K at share v: eased between two keys, coming to rest at a key where the value is held either side of it */
function t3MountTrack(K,v){const n=K.length;if(v<=K[0][0])return K[0][1].slice();if(v>=K[n-1][0])return K[n-1][1].slice();
  let i=0;while(i<n-2&&v>K[i+1][0])i++;
  const t0=K[i][0],t1=K[i+1][0],p1=K[i][1],p2=K[i+1][1],p0=i>0?K[i-1][1]:p1,p3=i+2<n?K[i+2][1]:p2,t=(v-t0)/(t1-t0),same=(a,b)=>a.every((x,j)=>x===b[j]);
  const m1=i>0&&!same(p0,p1)&&!same(p1,p2)?(t1-t0)/(t1-K[i-1][0]):0,m2=i+2<n&&!same(p2,p3)&&!same(p1,p2)?(t1-t0)/(K[i+2][0]-t0):0;
  const h00=2*t*t*t-3*t*t+1,h10=t*t*t-2*t*t+t,h01=-2*t*t*t+3*t*t,h11=t*t*t-t*t;
  return p1.map((a,j)=>h00*a+h10*m1*(p2[j]-p0[j])+h01*p2[j]+h11*m2*(p3[j]-p1[j]));}
/* the movement's pose for body B this frame, or null when no movement runs: B set where he stands and turned, and what the legs
   and arms are to do once his stance is set (t3BikeMountLegs, t3BikeMountArms) */
function t3BikeMount(B){const m=typeof bikeMount==="function"?bikeMount():null;
  const lib=m&&t3BikeModel(),pts=lib&&lib.points,f=lib&&lib.front;if(!pts||!pts.seat||!f||!pts.peg_l||!pts.peg_r)return null;
  const st=t3SitAt(B,lib),walk=t3RidePose().walk;
  const a=Math.atan2(m.face[0],m.face[1])-Math.atan2(f[0],f[2]),c=Math.cos(a),s=Math.sin(a),X=m.bike[0],Y=m.bike[1],S=m.side,on=m.kind==="on";
  const place=q=>[X+0.5+q[0]*c+q[2]*s,q[1],Y+0.5-q[0]*s+q[2]*c],local=q=>{const dx=q[0]-X,dz=q[1]-Y;return [dx*c-dz*s,dx*s+dz*c];};
  const Sk=B.userData.skel,sc=B.scale.y||1,near=S>0?"l":"r",far=S>0?"r":"l",K=on?t3RidePose().on:t3RidePose().off;
  /* a place a key says against the motorbike's own points, out toward the side he is on and mirrored for the other: [x, z] or [x, y, z] in its frame */
  const own={peg:[Math.abs(pts.peg_l[0]),pts.peg_l[1],pts.peg_l[2]],seat:pts.seat,cover:pts.cover||pts.seat},key=q=>{const p=own[q[0]];return q.length===3?[S*(p[0]+q[1]),p[2]+q[2]]:[S*(p[0]+q[1]),p[1]+q[2],p[2]+q[3]];};
  const rest=k=>(Sk.joints.hips[2]+Sk.joints["upleg_"+k][2]+Sk.joints["knee_"+k][2]+legDrop(Sk,"knee_"+k,"ankle_"+k))*sc;   /* an ankle's height when he stands, as t3BikeFeet works it */
  const hy0=Sk.joints.hips[2]*sc,hySeat=st[1]+SITLIFT,hyPeg=hy0+pts["peg_"+near][1]+PEGSOLE-0.015;
  /* where he walks, in the motorbike's frame: to beside it before getting on, from beside it after getting off, round its left when
     the square is in front of it or behind it */
  const B0=key(on?K.root[0][1]:K.root[K.root.length-1][1]),sq=local(on?m.from:m.to),round=Math.abs(sq[0])<0.5;
  const path=round?[sq,[S*walk.round,Math.sign(sq[1])*walk.round],B0]:[sq,B0];if(!on)path.reverse();
  const W=on?walk.on[round?1:0]:walk.off[round?1:0],walking=on?m.u<W:m.u>W;
  const turnTo=(from,to,k)=>{let d=to-from;d=Math.atan2(Math.sin(d),Math.cos(d));return from+d*k;};
  if(walking){const k=on?m.u/W:(m.u-W)/(1-W);let len=0;const seg=path.slice(1).map((q,i)=>{const p=path[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);len+=l;return [p,q,l];});
    let d=k*len,at=seg[seg.length-1][1],hd=seg[seg.length-1];for(const g of seg){if(d<=g[2]){at=[g[0][0]+(g[1][0]-g[0][0])*d/(g[2]||1),g[0][1]+(g[1][1]-g[0][1])*d/(g[2]||1)];hd=g;break;}d-=g[2];}
    const lx=hd[1][0]-hd[0][0],lz=hd[1][1]-hd[0][1],head=Math.atan2(lx*c+lz*s,-lx*s+lz*c),e=x=>x*x*(3-2*x);
    const yaw=on?turnTo(head,a,e(Math.max(0,(k-0.65)/0.35))):turnTo(a,head,e(Math.min(1,k/0.35)));
    const w=place([at[0],0,at[1]]);B.position.set(w[0],0,w[2]);B.rotation.set(0,yaw,0);
    return {sit:0,crouch:0,walk:2*Math.PI*k*len/(4*Sk.stride*sc),feet:null,hands:null,lean:0};}
  const v=on?(m.u-W)/(1-W):m.u/W,num=x=>typeof x==="number"?x:x==="seat"?hySeat:x==="peg"?hyPeg:hy0;
  const root=t3MountTrack(K.root.map(([t,q])=>[t,q==="seat"?[st[0],st[2]]:key(q)]),v),hy=t3MountTrack(K.hips.map(([t,q])=>[t,[num(q)]]),v)[0];
  const w=place([root[0],0,root[1]]);B.position.set(w[0],0,w[2]);B.rotation.set(0,a,0);
  const foot=(k,keys)=>{const g=t3MountTrack(keys.map(([t,q])=>[t,q==="peg"?[pts["peg_"+k][0],pts["peg_"+k][1]+rest(k)+PEGSOLE,pts["peg_"+k][2]]:q.length===3?[key(q)[0],rest(k),key(q)[1]]:key(q)]),v);
    return new THREE.Vector3(...place(g));};
  /* how far into the seated pose he is: 1 at the key that says "seat", 0 at the lean's next key and beyond, eased at both */
  const seatAt=K.lean.find(q=>q[1]==="seat")[0],by=K.lean.filter(q=>q[0]!==seatAt).reduce((b,q)=>Math.abs(q[0]-seatAt)<Math.abs(b[0]-seatAt)?q:b),
    x=Math.max(0,1-Math.abs(v-seatAt)/Math.abs(by[0]-seatAt)),sit=x*x*(3-2*x);
  return {sit,place,crouch:Sk.joints.hips[2]-hy/sc,walk:null,feet:{[near]:foot(near,K.near),[far]:foot(far,K.far)},
    hands:{[near]:t3MountTrack(K.hand.near.map(([t,q])=>[t,[q]]),v)[0],[far]:t3MountTrack(K.hand.far.map(([t,q])=>[t,[q]]),v)[0]},
    grips:{l:new THREE.Vector3(...place(pts.grip_l)),r:new THREE.Vector3(...place(pts.grip_r))},lean:{deg:t3MountTrack(K.lean.map(([t,q])=>[t,[q==="seat"?by[1]:q]]),v)[0],by:by[1]}};}   /* the lean by the keys alone, and the one the seated lean is eased from */
/* his legs, once his stance is set: his hips tipped by the share of the seated pose he is in, then each ankle reached to where the
   movement puts it (legReach); walking, the walk's own legs */
function t3BikeMountLegs(B,mo){if(!mo||!mo.feet)return;B.userData.joints.hips.rotation.x=t3SitPose(B).tilt*mo.sit;B.updateMatrixWorld(true);["l","r"].forEach(s=>legReach(B,s,mo.feet[s]));B.updateWorldMatrix(true,true);}
/* his back and arms, after the stance: he leans by the keys (the seated lean worked out by t3BikeLean where the keys say "seat",
   eased to and from it by `sit`), his head turned up and his clothes bent by the same share, and each hand goes toward its grip by its weight (t3BikeHold) */
function t3BikeMountArms(B,mo){const J=B.userData.joints;if(!mo||!J||!J.spine)return;if(!mo.hands){t3HandsOff(B);return;}B.updateWorldMatrix(true,true);
  const tilt=J.hips.rotation.x;let lean=mo.lean.deg*Math.PI/180;
  if(mo.sit>0)lean+=(tilt+t3BikeLean(B,mo.grips)-mo.lean.by*Math.PI/180)*mo.sit;
  J.spine.rotation.x=lean-tilt;t3SitHead(B,mo.sit);t3SitCloth(B,mo.sit);B.updateWorldMatrix(true,true);if(B.userData.skel.start)sitFit(B,mo.place,mo.sit);else t3SitPress(B,mo.place);
  t3BikeHold(B,mo.grips,mo.hands,mo.sit);}
/* the outline round a set of points seen from above (a monotone chain), its corners in order; one or two points as they are */
function t3Hull(P){const Q=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
  if(Q.length<3)return Q;
  Q.forEach(q=>{while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=1e-12)lo.pop();lo.push(q);});
  Q.reverse().forEach(q=>{while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=1e-12)up.pop();up.push(q);});
  const H=lo.slice(0,-1).concat(up.slice(0,-1));return H.length?H:[Q[0]];}
/* how far toward the camera the nearest point of outline F lies inside the strip the line from (hx,hz) sweeps (along
   (ux,uz) from T3WAY.from out to T3CAMD, T3WAY.side to either side, the side being (uz,-ux) as t3Near walks it); null
   when F does not reach into the strip. F is clipped to the strip, one edge of it at a time (Sutherland and Hodgman) */
function t3StripNear(F,hx,hz,ux,uz){let Q=F.map(([x,z])=>{const dx=x-hx,dz=z-hz;return [dx*ux+dz*uz,dx*uz-dz*ux];});
  const S=T3WAY.side,cut=(f,v)=>{if(!Q.length)return;const o=[];   /* keep where f(p) >= 0 */
    for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],fa=f(a),fb=f(b);
      if(fa>=0)o.push(a);
      if(Q.length>1&&(fa>=0)!==(fb>=0)){const k=fa/(fa-fb);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);}}
    Q=o;};
  cut(p=>p[0]-T3WAY.from);cut(p=>T3CAMD-p[0]);cut(p=>p[1]+S);cut(p=>S-p[1]);
  return Q.length?Math.min(...Q.map(p=>p[0])):null;}
/* the structures that hide you from the camera at (hx,hz) looking along (ux,uz) (t3Near's frame), each as t3Near lists a
   building: {x:hx, z:hz, h:<its top>, o:<its mesh>}; [] when the world stands none. What the crew builds on a lot is asked the
   same way (mq-v392; engine/crew-builds.js, t3CrewSync), in a pack that keeps lots */
function t3StructHiders(hx,hz,ux,uz){const L=typeof STRUCT==="object"&&STRUCT[world];if((!L||!L.length)&&typeof t3CrewSync!=="function")return [];
  return T3.group.children.filter(o=>o.userData&&(o.userData.structure!==undefined||o.userData.crew!==undefined)&&Array.isArray(o.t3Hide)&&o.t3Hide.some(q=>{
    const t=t3StripNear(q.F,hx,hz,ux,uz);return t!==null&&t3Hides(q.top,t);})).map(o=>({x:hx,z:hz,h:o.t3Top,o}));}
function t3Build(key){
  if(t3Reuse(key))return;                       /* already standing; walk back into it */
  T3.pinatas=[];
  T3.builtKey=key;
  t3WalkLeave(T3.group);   /* the shops walked into of the place he leaves (grep "THE SHOPS OF A LONG STREET") */
  if(T3.group)T3.scene.remove(T3.group);        /* parked in T3CACHE, not destroyed — t3Trim disposes it when it goes stale or falls off the end */
  T3.tintables=[];T3.glows=[];
  const grp=T3.group=new THREE.Group();
  const w=CW();
  /* the ground: the whole floor pass baked to one texture — checker, speckle,
     walkable art, water. Exactly the pixels the 2D cameras stand on. A world too long for one
     picture bakes it in blocks near the camera instead (THE GROUND IN BLOCKS, at t3Factor). */
  const K=T3.K;
  if(t3GroundBig(w)){grp.userData.blocks={world,K:t3GroundK(),at:new Map()};const fq=focusXY();t3GroundNear(grp,fq[0]+0.5,fq[1]+0.5,true);}
  else{
    const ground=t3GroundMesh(t3GroundBake(w,0,0,w.W,w.H,K,0),w.W,w.H,w.W/2,w.H/2);
    ground.userData={ground:true};
    grp.add(ground);
  }
  /* THE APRON. Past the edge of the map the ground simply stopped and the background showed
     through, which reads as the world ending at a cliff. It was always true; giving the world a
     taller frame shows far more of it, so it is worth answering here rather than leaving a new
     hole for the player to find. A dim plane in this world's own floor colour, a hair below the
     ground and well outside it: the city carries on into the dark instead of stopping. Nothing
     stands on it, nothing walks on it — it is scenery for the corner of your eye. */
  /* ---- AND IT IS A FRAME, NOT A SHEET (owner, 2026-09-16, after asking twice) ----
     This plane was `w.W*3+60` by `w.H*3+60`, centred on the world, at y=-0.05 — so as well as
     carrying the city off into the dark it laid a dark lid across THE WHOLE MAP, five hundredths
     of a tile under the floor. Every sunken thing in either game was underneath it: the loft's
     stairwell treads sit at -0.16 to -0.64 and had been invisible since the apron was added, so a
     player looking into the well saw the apron and nothing else. That is the stairs the owner saw as
     plainly broken — a black rectangle where the stairs are, and no amount of lighting or geometry below
     it could ever have shown, which is what two rounds of re-colouring proved by changing the
     render by zero bytes.
     The comment above always said "well outside it" and the geometry never was. Four strips now,
     one on each side of the world's own footprint, so the apron is a frame with the city in the
     middle of it and nothing of the world is roofed over. */
  {
    const aw=w.W*3+60, ah=w.H*3+60, ox=w.W/2, oz=w.H/2;
    const am=new THREE.MeshBasicMaterial({color:new THREE.Color(tc(C.floor)).multiplyScalar(0.20)});
    const strip=(cw,ch,cx2,cz2)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),am);
      m.rotation.x=-Math.PI/2;m.position.set(cx2,-0.05,cz2);m.userData={apron:true};grp.add(m);};
    const pad=(ah-w.H)/2, padx=(aw-w.W)/2;
    strip(aw, pad, ox, -pad/2);                    /* north of the map */
    strip(aw, pad, ox, w.H+pad/2);                 /* south */
    strip(padx, w.H, -padx/2, oz);                 /* west */
    strip(padx, w.H, w.W+padx/2, oz);              /* east */
  }
  /* the standing world: boxes wear the facade art, everything else is a cutout */
  const faceTex={},flatTex={},wallMat={},boxMat={};
  /* WHAT STANDS ON THIS TILE, AND HOW TALL IT REALLY IS — keyed "x,y", filled as each tile is
     built, read by the season-prop pass below when it sets a thing down on top of one. A mesh
     tile answers with its own parts (`t3Top`); everything else is left out and falls back to
     `wallH`, which is the box formula and is exactly right for a box. */
  const topY={};
  /* WHAT HANGS OVER THIS TILE FROM SOMEWHERE ELSE — keyed "x,y" like topY, and a different
     question. topY asks how tall the thing STANDING here is; coverY asks what reaches ACROSS
     here from the tile next door. Only an oversailing mesh answers, and only for a tile whose
     CENTRE it covers — a 0.07 drip at the edge of a neighbour is not a roof over your head.
     Read by the door marker, which is the one thing in the scene that has to be above
     whatever is above the door. */
  const coverY={};
  grp.userData=grp.userData||{};grp.userData.cover=coverY; /* rides WITH the group, so a world walked back into (t3Reuse, from T3CACHE) still knows its own overhangs */
  const t3Cover=(cx,cz,sp,top)=>{
    for(let tx=Math.ceil(cx+sp[0]-0.5);tx<=Math.floor(cx+sp[1]-0.5);tx++)
      for(let tz=Math.ceil(cz+sp[2]-0.5);tz<=Math.floor(cz+sp[3]-0.5);tz++){
        const k=tx+","+tz;if(!(coverY[k]>=top))coverY[k]=top;}};
  /* Furniture, appliances and anything content marks `box:true` stand as a BOX when the
     pack drew a side view for them: the side art on all four faces (measured to the drawn
     height, so nothing floats), the top-down art on the lid. A cutout showed one face from
     every camera stop — a table looked the same walked around ("most art only have one
     display from any direction", owner 2026-09-03). Round or leggy things with no side view
     stay cutouts; that is the right shape for a plant, a cone, a pile of tires. */
  /* ONE DEFINITION, TWO READERS. This used to spell the test out here, and the gate in engine.js
     spelled its own idea of the same question out there — so the gate could hand a mesh to a
     letter this line was about to wear a drawing on, and nothing could notice. `wearsArt`
     (engine/engine.js, grep "ALREADY WEARING A DRAWING") is now the only copy; `m` stays in the
     signature because the caller has it, and it is the same object `wearsArt` looks up. */
  const t3Boxy=(g,m)=>wearsArt(g);
  const t3BoxMats=(g,x,y)=>{
    const vk=g+"|"+(((x+y)%6)+6)%6;if(boxMat[vk])return boxMat[vk];
    const sc=t3BakeGlyph(g,false,null,false,true,null,x,y);
    const d=sc.getContext("2d").getImageData(0,0,sc.width,sc.height).data;
    let top=sc.height;
    for(let r=0;r<sc.height&&top===sc.height;r++)for(let c2=0;c2<sc.width;c2++)if(d[(r*sc.width+c2)*4+3]>40){top=r;break;}
    const frac=Math.max(0.15,Math.min(1,(sc.height-top)/sc.height)),h=frac*1.05;
    const st=t3Tex(sc);st.repeat.set(1,frac); /* only the drawn rows wrap the box */
    const side=new THREE.MeshLambertMaterial({map:st,transparent:true,alphaTest:0.3});
    const lid=new THREE.MeshLambertMaterial({map:t3Tex(t3BakeGlyph(g,true,roofCol(g),false,false,null,x,y))});
    T3.tintables.push(side,lid);
    return boxMat[vk]={mats:[side,side,lid,side,side,side],h};
  };
  const t3MeshTile=(gch,x,y,cx,cz)=>{ /* true when the pack answered and the mesh stands; false = draw it the old way */
    const mv=(typeof tileView==="function")&&tileView(gch,"mesh");if(!mv)return false;
    let parts;try{parts=typeof mv==="function"?mv({x,y}):mv;}catch(e){t3Note("mesh "+gch,e);return false;}
    if(!Array.isArray(parts)||!parts.length)return false;
    try{const m=t3MeshOf(parts,{mesh:true,g:gch,x,y},{world,x,y});m.position.set(cx,0,cz);topY[x+","+y]=m.t3Top;
      if(m.t3Span)t3Cover(cx,cz,m.t3Span,m.t3Top);
      grp.add(m);return true;}
    catch(e){t3Note("mesh "+gch,e);return false;}};
  const baseOf=g=>BASECOL[g]||(typeof MAPCOL!=="undefined"&&MAPCOL[g])||C.wall;
  const wallH=g=>0.55+((TILES[g]||{}).lift|0)*0.042; /* lift 13 ≈ 1.1 units tall */
  /* THE TOP OF WHAT IS ACTUALLY STANDING THERE. Ask the thing; fall back to the box formula only
     when nothing standing on that tile measured itself. `wallH` is a fact about a glyph's `lift`,
     not about a shape, and a season prop set down on a shape needs its feet on the shape. */
  const tileTop=(x,y,g)=>{const t=topY[x+","+y];return t!==undefined?t:wallH(g);};
  const wallMats=g=>wallMat[g]||(wallMat[g]={ /* one material set per glyph, shared by every box of it */
    side:new THREE.MeshLambertMaterial({color:new THREE.Color(shadeHex(baseOf(g),-0.22))}),
    top:new THREE.MeshLambertMaterial({color:new THREE.Color(tc(roofCol(g)))}),
    face:new THREE.MeshLambertMaterial({map:faceTex[g]=faceTex[g]||t3Tex(t3BakeGlyph(g,true,baseOf(g)))})});
  const sol=(ax,ay)=>ax<0||ay<0||ax>=w.W||ay>=w.H||SOLID.has(w.grid[ay][ax]); /* off-map counts as wall */
  for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++){
    const gch=w.grid[y][x];
    const cx=x+0.5,cz=y+0.5;
    if(DOORSET.has(w.rows[y][x])&&!SOLID.has(gch)){ /* a door stands IN its wall — you walk through it */
      const g=w.rows[y][x];
      flatTex[g]=flatTex[g]||t3Tex(t3BakeGlyph(g,true,C.doorFrame,true,false,DOORLIGHT));
      /* which way the wall runs: walls north and south of the door → the door faces east-west.
         The old plane had no rotation at all, so 6 of HQ's doors stood 90° off their wall. */
      const ns=sol(x,y-1)&&sol(x,y+1)&&!(sol(x-1,y)&&sol(x+1,y));
      /* a thin box, not a plane: edge-on at the two side stops a plane vanished; a slab
         shows its jamb. Art on both broad faces, frame colour on the four edges. */
      const jamb=new THREE.MeshLambertMaterial({color:new THREE.Color(DOORLIGHT)}); /* the jamb is the frame's edge — light, like the frame */
      const art=new THREE.MeshLambertMaterial({map:flatTex[g]});
      const door=new THREE.Mesh(new THREE.BoxGeometry(1,1,0.14),[jamb,jamb,jamb,jamb,art,art]);
      door.position.set(cx,0.5,cz);door.rotation.y=ns?Math.PI/2:0;
      door.userData={door:true,x,y};grp.add(door);
      /* the lintel: the wall beside the door is taller than the door, so without this a
         see-through slot ran along the top of every doorway */
      const nbG=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].map(([ax,ay])=>w.grid[ay]&&w.grid[ay][ax])
        .find(c=>c&&TILES[c]&&(TILES[c].kind==="wall"||TILES[c].kind==="facade"));
      if(nbG&&wallH(nbG)>1){const h=wallH(nbG),wm=wallMats(nbG);
        const lin=new THREE.Mesh(new THREE.BoxGeometry(1,h-1,1),[wm.side,wm.side,wm.top,wm.side,wm.side,wm.side]);
        lin.position.set(cx,(1+h)/2,cz);lin.userData={lintel:true,x,y};grp.add(lin);}
      /* light under the door — the 2D "this one opens" pulse, alive in 3D instead of
         baked at a random brightness */
      const gm=new THREE.MeshBasicMaterial({color:0xFFE9A8,transparent:true,opacity:0.5,depthWrite:false});
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(ns?0.6:1.0,ns?1.0:0.6),gm); /* light spills out of a door — the pool is what you see from across a room */
      gl.rotation.x=-Math.PI/2;gl.position.set(cx,0.012,cz);gl.userData={glow:true,x,y};
      T3.glows.push(gm);grp.add(gl);
      continue;
    }
    if(stands(w.rows[y][x])&&!SOLID.has(gch)){ /* walkable cutouts: agility gear, and the stairs */
      const g=w.rows[y][x];
      if(t3MeshTile(g,x,y,cx,cz))continue;      /* a pack that gave it a shape gets the shape, not a picture */
      flatTex[g]=flatTex[g]||t3Tex(t3BakeGlyph(g,false,null,false,true));
      const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flatTex[g],alphaTest:T3ALPHA}));
      s.center.set(0.5,0.06);s.scale.set(1.05,1.05,1);s.position.set(cx,0,cz);
      s.userData={flat:true,g,x,y}; /* a picture standing in the scene — the 3D-realism audit counts these (#39) */
      T3.tintables.push(s.material);grp.add(s);
      continue;
    }
    const wg=winAt(w,x,y);
    if(wg){ /* a person at work inside this wall: back slab, counter toward the street, roof strip
               over the opening — so she is seen behind her counter, not standing in a hole */
      const h=wallH(wg),{side,top,face}=wallMats(wg);
      const open=[[0,1],[0,-1],[1,0],[-1,0]].find(([dx,dz])=>!sol(x+dx,y+dz))||[0,1]; /* the street side */
      const [dx,dz]=open,ew=dx!==0; /* ew: the opening faces east or west, so the pieces turn */
      /* the pieces are thin and hug the street edge: a deep counter or a roof slab over her
         hid her from the raised camera (checked in shots, 2026-09-06) — the camera looks down,
         so anything above or in front of her must be shallow */
      const piece=(ht,dep,off,yc,tag,front)=>{
        const m=[side,side,top,side,side,side];if(front)m[ew?(dx>0?0:1):(dz>0?4:5)]=front;
        const b=new THREE.Mesh(new THREE.BoxGeometry(ew?dep:1,ht,ew?1:dep),m);
        b.position.set(cx+dx*off,yc,cz+dz*off);b.userData={[tag]:true,g:wg,x,y};grp.add(b);};
      piece(h,0.3,-0.35,h/2,"winBack",face);        /* the back wall: full height, wearing the storefront */
      piece(0.46,0.16,0.42,0.23,"counter");          /* the counter: waist high, at the street edge */
      if(h>1.02)piece(h-1,0.16,0.42,(1+h)/2,"winTop"); /* the roof line, a thin strip over the opening */
      continue;
    }
    { /* #62: a climbing flight's treads are LOW BOXES that rise east, the head the top step, so the
         stair stands and you rise with it (t3Actors lifts anyone on a tread). The loft's well is
         the same flight seen from the top: a hole in the floor (the ground is cleared there) with
         the steps SUNK in it, each a step deeper toward the ▼, so you look down into it and sink
         as you go (the owner found the way down still blocky and square). */
      const sr=stairRun(w,x,y),dep=wellDepth(w,x,y),g=w.rows[y][x];
      if((sr&&sr.up)||dep>0){const hh=dep>0?1.2:STAIRH*(sr.i+1); /* a sunken step is a tall box whose lid is below the floor; its sides are the risers you see */
        const tk=g+"|"+x+"|"+y,lid=wallMat[tk]||(wallMat[tk]=new THREE.MeshLambertMaterial({map:t3Tex(t3BakeGlyph(g,true,baseOf(g),false,false,null,x,y))}));
        /* THE WELL HAS TO READ AS STEPS GOING DOWN, NOT AS A BLACK TRENCH (the owner, 2026-09-16:
           the railing in his screenshot was still wrong). The geometry was already
           right — the treads really are sunk, -0.16 to -0.48 — and the LIGHT was the whole fault.
           A riser at #5E5852, in a hole, under a lambert light that is above it, returns almost no
           luma; against a cream floor at ~#E8DFC6 the entire opening came back as one black
           rectangle, and a black rectangle with a fence round it is a wall, which is exactly what
           he said he was seeing. The risers are raised to a value that still reads as "in shadow"
           next to the floor and no longer collapses to nothing, and — because the only light in a
           stairwell comes from the floor you are standing on — EACH STEP IS DARKER THAN THE ONE
           ABOVE IT, so the descent is legible as a descent instead of a uniform slab. */
        const rk=dep>0?("≡well"+dep.toFixed(2)):"≡side";
        const sink=dep>0?Math.min(1,dep/0.8):0;                 /* 0 at the lip, 1 at the bottom */
        const lit=dep>0?t3Mix("#B4AC9C","#4E4A46",sink):"#9F9783";
        /* a sunken riser is a vertical face in a hole: Lambert leaves it at almost nothing for the
           same reason as the shaft, so a well's risers are painted too. A climbing flight's sides
           stay Lambert — they are out in the room, where the light model is doing real work. */
        const rs=wallMat[rk]||(wallMat[rk]=dep>0
          ?new THREE.MeshBasicMaterial({color:new THREE.Color(lit)})
          :new THREE.MeshLambertMaterial({color:new THREE.Color(lit)}));
        const bx=new THREE.Mesh(new THREE.BoxGeometry(1,hh,1),[rs,rs,lid,rs,rs,rs]);
        const top=dep>0?-dep:hh;
        bx.position.set(cx,top-hh/2,cz);bx.userData={tread:true,well:dep>0,g,x,y,h:top};grp.add(bx);
        /* ---- AND THE HOLE NEEDS SIDES (owner, 2026-09-16, twice) ----
           The floor is cleared where a well is (`ctx.clearRect` above), and NOTHING was ever built
           to close the cut. So the opening was a hole onto the void: from the game's own camera the
           steps sit below the lip and are not visible at all, and what a player sees is a black
           rectangle in the floor with a rail round it — which is a walled-off pit, which is exactly
           what he reported and what I twice explained away.
           MEASURED, not guessed: re-colouring the risers changed the render by ZERO bytes, which is
           what proved the steps were never on screen and the fault was the missing shaft.
           So every edge of the cut that does not meet another well tile gets a wall, from the floor
           down to that step. The shaft is lighter at the lip and darker as it goes, because the only
           light in a stairwell falls in from the floor you are standing on. */
        if(dep>0){
          const wellAt=(ax,ay)=>ay>=0&&ay<w.H&&ax>=0&&ax<w.W&&wellDepth(w,ax,ay)>0;
          /* THE SHAFT GOES TO THE BOTTOM, NOT TO THIS STEP.
             MEASURED, after two wrong fixes: a ray fired from the game's own camera through the
             opening hit the fence, then the cleared ground, then the world's black APRON — it
             never touched a shaft wall or a tread. Both were below the sight line. A wall only as
             deep as its own step (0.16 at the shallow end) is a kerb, and the eye goes straight
             over it and out the far side into the void, which is why two rounds of re-colouring
             changed the render by zero bytes.
             A stairwell shaft is ONE box: its walls run from the floor to the deepest point of the
             well, and the steps sit inside it. Then the far wall is what you see when you look in,
             which is what you see looking into a real stairwell from across a room. */
          const deepest=(()=>{let m=dep,seen={},q=[[x,y]];
            while(q.length&&Object.keys(seen).length<64){const[ax,ay]=q.pop(),k=ax+","+ay;
              if(seen[k]||!wellAt(ax,ay))continue;seen[k]=1;
              m=Math.max(m,wellDepth(w,ax,ay));
              q.push([ax+1,ay],[ax-1,ay],[ax,ay+1],[ax,ay-1]);}
            return m;})();
          const sk=("shaft"+deepest.toFixed(2));
          /* UNLIT, and that is the whole point. MEASURED: as a Lambert material the shaft came back
             at luma 45 against a floor at 208 — a vertical plane under a light that is overhead
             receives almost nothing, so every value chosen here was being multiplied away and the
             opening rendered as the same black rectangle it was before the shaft existed. This
             engine paints its light rather than simulating it (every tile's art is already drawn
             lit), so the shaft says what value it is and means it. The ramp IS the lighting: bright
             at the lip where the floor's light falls in, dark at the bottom. */
          const sm=wallMat[sk]||(wallMat[sk]=new THREE.MeshBasicMaterial({
            color:new THREE.Color(t3Mix("#B9AF9B","#4A443D",Math.min(1,deepest/0.9)))}));
          [[0,-1,0,-0.5,0],[0,1,0,0.5,0],[-1,0,-0.5,0,Math.PI/2],[1,0,0.5,0,Math.PI/2]]
            .forEach(([dx,dy,ox,oz,rot])=>{
              if(wellAt(x+dx,y+dy))return;                      /* it opens onto more well: no wall */
              const q=new THREE.Mesh(new THREE.PlaneGeometry(1,deepest),sm);
              q.position.set(cx+ox,-deepest/2,cz+oz);q.rotation.y=rot;
              q.material.side=THREE.DoubleSide;
              q.userData={shaft:true,x,y};grp.add(q);});
          /* and a bottom, or it is still a box with no floor and the apron shows through it */
          if(dep>=deepest-0.001){
            const fm2=wallMat["shaftfloor"]||(wallMat["shaftfloor"]=new THREE.MeshBasicMaterial({color:new THREE.Color("#413C36")}));
            const fl=new THREE.Mesh(new THREE.PlaneGeometry(1,1),fm2);
            fl.rotation.x=-Math.PI/2;fl.position.set(cx,-deepest-0.001,cz);
            fl.userData={shaft:true,x,y};grp.add(fl);}
        }
        continue;} /* the head ▲ is the top step; its portal mark still floats above it */
    }
    if((TILES[gch]||{}).kind==="bridge"){ /* the rainbow bridge (IDEAS §15.4, asked for on
         2026-09-07 as an upgrade): it was two tiles of flat art that read as a smear on the floor. Now a
         plank DECK stands BRIDGEH over the water wearing the six bands on top, with a post-and-bar rail
         on each side of the crossing; whoever crosses stands on the deck (stairLift). The run follows
         the river: water north or south means the bridge runs east-west and the rails stand north and south. */
      const g=gch,tk=g+"|"+x+"|"+y;
      const lid=wallMat[tk]||(wallMat[tk]=new THREE.MeshLambertMaterial({map:t3Tex(t3BakeGlyph(g,true,baseOf(g),false,false,null,x,y))}));
      const pet=typeof petalsOn==="function"&&petalsOn();
      /* in season the deck's SIDES are a petal mass too (Pili: "skip it and you have a marigold rug on a
         lumber-yard box"): one baked strip — the heap's field, petals crowded in the top, sparse and dark
         below, six cut by the top edge so they read as spilling over — one material for every side */
      const plank=pet?(wallMat["^petalside"]||(wallMat["^petalside"]=new THREE.MeshLambertMaterial({map:t3Tex(t3PetalSide())})))
        :(wallMat["^plank"]||(wallMat["^plank"]=new THREE.MeshLambertMaterial({color:new THREE.Color("#8A6F4D")})));
      const rail=pet?(wallMat["^railp"]||(wallMat["^railp"]=new THREE.MeshLambertMaterial({color:new THREE.Color(petalPal()[1])})))
        :(wallMat["^rail"]||(wallMat["^rail"]=new THREE.MeshLambertMaterial({color:new THREE.Color("#6E5538")})));
      /* the arch: this tile's deck sits at its own camber and is laid at its own slope, so the crossing rises
         from bank to crown and falls again instead of lying flat over the river (owner, 2026-09-08) */
      const cam=(typeof bridgeCamber==="function")?bridgeCamber(w,x,y):0,slp=(typeof bridgeSlope==="function")?bridgeSlope(w,x,y):0;
      const wat=(ax,ay)=>ay>=0&&ay<w.H&&ax>=0&&ax<w.W&&(TILES[w.rows[ay][ax]]||{}).kind==="water";
      const ew=wat(x,y-1)||wat(x,y+1)||!(wat(x-1,y)||wat(x+1,y)); /* east-west unless the water runs beside it */
      const deck=new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(1,slp),BRIDGEH,1),[plank,plank,lid,plank,plank,plank]);
      deck.position.set(cx,BRIDGEH/2+cam,cz);
      if(ew)deck.rotation.z=Math.atan2(slp,1);else{deck.rotation.y=Math.PI/2;deck.rotation.z=Math.atan2(slp,1);}
      deck.userData={bridge:true,g,x,y,h:BRIDGEH+cam,arch:cam};grp.add(deck);
      /* one rib under each row of the crossing, following the same curve down to the water */
      const rr=(typeof bridgeRun==="function")?bridgeRun(w,x,y):null;
      if(rr&&rr.i===0){const R=rr.n/2,crown=BRIDGEH+BRIDGE_ARCH;
        const am=wallMat["^arch"]||(wallMat["^arch"]=new THREE.MeshLambertMaterial({color:new THREE.Color(pet?petalPal()[0]:"#6E5538")}));
        const rib=new THREE.Mesh(new THREE.TorusGeometry(R,0.055,6,26,Math.PI),am);
        rib.scale.y=Math.max(0.05,(crown-0.04)/R);
        rib.position.set(ew?cx-0.5+R:cx,0,ew?cz:cz-0.5+R);
        if(!ew)rib.rotation.y=Math.PI/2;
        rib.userData={arch:true,x,y}; /* a rib, not a deck: it carries no lid and nobody stands on it */grp.add(rib);}
      const RH=0.5,PW=0.07;
      const isB=(ax,ay)=>ay>=0&&ay<w.H&&ax>=0&&ax<w.W&&(TILES[w.rows[ay][ax]]||{}).kind==="bridge";
      [-1,1].forEach(sd=>{ /* one rail per OPEN side of the crossing: two posts and a bar; none between two deck tiles (the bridge may be two wide) */
        if(isB(x+(ew?0:sd),y+(ew?sd:0)))return;
        const off=0.5-PW/2;
        [-0.46,0.46].forEach(al=>{const post=new THREE.Mesh(new THREE.BoxGeometry(PW,RH,PW),rail);
          post.position.set(cx+(ew?al:sd*off),BRIDGEH+cam+RH/2+(ew?al:0)*slp,cz+(ew?sd*off:al)); /* the posts ride the arch */
          post.userData={bridgeRail:true,x,y};grp.add(post);});
        const bar=new THREE.Mesh(new THREE.BoxGeometry(ew?1:PW,0.05,ew?PW:1),rail);
        bar.position.set(cx+(ew?0:sd*off),BRIDGEH+cam+RH,cz+(ew?sd*off:0));
        if(ew)bar.rotation.z=Math.atan2(slp,1);
        bar.userData={bridgeRail:true,bar:true,x,y};grp.add(bar);});
      /* THE PACK MAY ADD TO THE DECK (crew iteration 11, la calle): what stands ON a bridge — a string beam
         under each open side, a nosing along the top edge, a heap of petals in season — through the `mesh`
         view under the key "prop:bridge", asked for by kind the way the ofrenda is. ADD, never replace: the
         deck and the rails above are the engine's and test/smoke.js reads them (four decks, the rails on the
         open sides, the camber). The parts are deck-local — x along the crossing, y up from the deck's top,
         z ±0.5 the two sides — and the mesh is laid at the deck's own height and slope. */
      const bm=(typeof tileView==="function")&&tileView("prop:bridge","mesh");
      if(bm){let parts=null;const edges=[-1,1].filter(sd=>!isB(x+(ew?0:sd),y+(ew?sd:0)));
        try{parts=typeof bm==="function"?bm({x,y,ew,cam,slp,h:BRIDGEH,edges,pet}):bm;}catch(e){t3Note("mesh prop:bridge",e);}
        if(Array.isArray(parts)&&parts.length){try{const bmm=t3MeshOf(parts,{bridgeMesh:true,mesh:true,x,y},{world,x,y});
          bmm.position.set(cx,BRIDGEH+cam,cz);if(ew)bmm.rotation.z=Math.atan2(slp,1);else{bmm.rotation.y=Math.PI/2;bmm.rotation.z=Math.atan2(slp,1);}
          grp.add(bmm);}catch(e){t3Note("mesh prop:bridge",e);}}}
      /* papel picado (the owner asked for it too): when the season hands a palette
         through art("papel"), a string is hung ACROSS the crossing on each deck tile, high over
         the head, between two thin poles at the rails — five little cut-paper flags a string,
         both faces coloured, so it reads from every camera stop. Nothing without a season. */
      const pap=art("papelBridge",null)||art("papel",null); /* over the crossing the marigold cut, so it reads as one warm object (Pili) */
      if(pap&&pap.length){
        const PH=1.9,pole=wallMat["^pole"]||(wallMat["^pole"]=new THREE.MeshLambertMaterial({color:new THREE.Color("#5A4330")}));
        const strg=wallMat["^string"]||(wallMat["^string"]=new THREE.MeshBasicMaterial({color:new THREE.Color("#3A2E26")}));
        /* the string runs ALONG the crossing, so the flags face the way you walk and read from the
           default camera stop; a pole stands only where the run ends (the neighbour is not a deck) */
        [-1,1].forEach(sd=>{if(isB(x+(ew?sd:0),y+(ew?0:sd)))return;
          const pl=new THREE.Mesh(new THREE.BoxGeometry(0.05,PH,0.05),pole);
          pl.position.set(cx+(ew?sd*0.48:0),PH/2,cz+(ew?0:sd*0.48));pl.userData={papel:true,pole:true,x,y};grp.add(pl);});
        const st=new THREE.Mesh(new THREE.BoxGeometry(ew?1:0.02,0.02,ew?0.02:1),strg);
        st.position.set(cx,PH,cz);st.userData={papel:true,string:true,x,y,ew};grp.add(st); /* `ew`: which way it runs, for t3Fiesta's end-on rule */
        const fl=t3PapelStrip(pap,1,x+y,0);fl.position.set(cx,PH-0.11,cz);if(!ew)fl.rotation.y=Math.PI/2;
        fl.userData.papel=true;fl.userData.x=x;fl.userData.y=y;fl.userData.ew=ew;grp.add(fl);
      }
      continue;
    }
    if(!SOLID.has(gch))continue;
    if(gch===OUTLINEG)continue;   /* a building from an outline stands once, as its shape (t3Outlines, after this loop) */
    if(flatG(gch)!==gch)continue;    /* a tile a structure shuts stands nothing of its own: it is the floor it was (engine.js, grep "STRUCTURES STOOD IN A WORLD"; the structure is stood as one mesh of its own, grep "STRUCTURES IN 3D") */
    const m=TILES[gch]||{lift:7,kind:"prop"},kd=m.kind;
    if(kd==="water")continue; /* painted into the ground */
    if(t3MeshTile(gch,x,y,cx,cz))continue; /* the `mesh` view beats box, billboard and even wall: the pack said what shape it is */
    if(kd==="wall"||kd==="facade"){
      const h=wallH(gch),wm=wallMats(gch),side=wm.side,top=wm.top;
      /* `vary`: the glyph draws itself differently per tile (the stair mass finds its place in
         its run), so its face is baked per tile instead of once per glyph */
      const vk=gch+"|"+x+"|"+y;
      const face=m.vary?(wallMat[vk]||(wallMat[vk]=new THREE.MeshLambertMaterial({map:t3Tex(t3BakeGlyph(gch,true,baseOf(gch),false,false,null,x,y))}))):wm.face;
      /* a wall wears its art on all four sides: it runs either way and is seen from any
         of the four camera stops — with art on ±Z only, every north-south wall in HQ was
         a bare slab. A facade keeps plain ends: those are a building's corners, not its
         front, and the storefront art is drawn for the street side. */
      const box=new THREE.Mesh(new THREE.BoxGeometry(1,h,1),
        kd==="wall"?[face,face,top,side,face,face]:[side,side,top,side,face,face]);
      box.position.set(cx,h/2,cz);box.userData={wall:kd==="wall",g:gch,x,y};grp.add(box);
    }else if(kd==="fence"){
      flatTex[gch]=flatTex[gch]||t3Tex(t3BakeGlyph(gch,false,null,false,true));
      /* a fence panel stands ALONG its run: a north-south run turns across X, a corner gets
         two panels. Every panel used to face south, so a north-south run showed as a row
         of edge-on slats lying about, as the owner saw them. */
      const fk=(ax,ay)=>ay>=0&&ay<w.H&&ax>=0&&ax<w.W&&(TILES[w.rows[ay][ax]]||{}).kind==="fence";
      const nsRun=fk(x,y-1)||fk(x,y+1),ewRun=fk(x-1,y)||fk(x+1,y);
      const fm=new THREE.MeshLambertMaterial({map:flatTex[gch],side:THREE.DoubleSide,transparent:true,alphaTest:0.3});
      /* a RAIL beside a well (#62) is not a fence mid-tile: it stands on the LIP of the hole,
         knee-high, turned to face it — a north or south well turns it along X, an east or
         west well across X. Everything else keeps the fence's panel. */
      const wl=(ax,ay)=>ay>=0&&ay<w.H&&ax>=0&&ax<w.W&&wellDepth(w,ax,ay)>0;
      const lip=wl(x,y+1)?[0,0.44,0]:wl(x,y-1)?[0,-0.44,0]:wl(x+1,y)?[0.44,0,Math.PI/2]:wl(x-1,y)?[-0.44,0,Math.PI/2]:null;
      const panel=(rot,ph,ox,oz)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(1,ph),fm);
        p.position.set(cx+ox,ph/2,cz+oz);p.rotation.y=rot;p.userData={fence:true,x,y};grp.add(p);};
      if(lip){panel(lip[2],0.55,lip[0],lip[1]);}
      else{if(nsRun&&!ewRun)panel(Math.PI/2,0.8,0,0);else panel(0,0.8,0,0);
        if(nsRun&&ewRun)panel(Math.PI/2,0.8,0,0);}
    }else if(kd==="tree"){
      const trunk=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.7,0.16),
        new THREE.MeshLambertMaterial({color:0x6E4A2C}));
      trunk.position.set(cx,0.35,cz);grp.add(trunk);
      /* the crown: what stands above this tile. A pack that declares one draws its own tree
         — the engine had this hardcoded, green and all, so every game on this
         engine got Meridian's jacaranda or no tree at all. Baked per glyph, because two packs may
         want two different trees. */
      const ownCrown=(typeof tileView==="function")&&tileView(gch,"crown");
      T3.crownTex=T3.crownTex||{};
      if(ownCrown&&!T3.crownTex[gch]){
        const cc=document.createElement("canvas");cc.width=40*K;cc.height=40*K;
        const o2=ctx;ctx=cc.getContext("2d");ctx.setTransform(K,0,0,K,0,0);
        try{ownCrown({sx:0,sy:0,x,y});}catch(e){t3Note("crown "+gch,e);}finally{ctx=o2;}
        T3.crownTex[gch]=t3Tex(cc);
      }
      if(!ownCrown&&!T3.canopyTex){ /* one jacaranda canopy, baked by hand */
        const cc=document.createElement("canvas");cc.width=40*K;cc.height=40*K;
        const g2=cc.getContext("2d");g2.scale(K,K);
        g2.fillStyle="#4E8A58";
        [[11,24,10],[29,24,10],[20,16,12]].forEach(q=>{g2.beginPath();g2.arc(q[0],q[1],q[2],0,7);g2.fill();});
        g2.fillStyle="#639C6C";
        [[16,20,8],[26,22,7]].forEach(q=>{g2.beginPath();g2.arc(q[0],q[1],q[2],0,7);g2.fill();});
        g2.fillStyle=art("bloom","#B08FE0");
        [[10,16],[22,8],[30,15],[16,28],[28,29],[20,20]].forEach(q=>{g2.beginPath();g2.arc(q[0],q[1],2,0,7);g2.fill();});
        if(typeof canopyDress==="function")canopyDress(g2,20,16); /* dressed in season; seasonSet drops the bake */
        T3.canopyTex=t3Tex(cc);
      }
      const cs=new THREE.Sprite(new THREE.SpriteMaterial({map:ownCrown?T3.crownTex[gch]:T3.canopyTex,alphaTest:T3ALPHA}));
      cs.scale.set(1.7,1.7,1);cs.position.set(cx,1.05,cz);
      cs.userData={flat:true,g:gch,x,y,canopy:true}; /* the canopy is a picture on a real trunk (#39) */
      T3.tintables.push(cs.material);grp.add(cs);
    }else if(t3Boxy(gch,m)){
      const b=t3BoxMats(gch,x,y);
      const box=new THREE.Mesh(new THREE.BoxGeometry(0.92,b.h,0.92),b.mats);
      box.position.set(cx,b.h/2,cz);box.userData={box:true,g:gch,x,y};grp.add(box);
    }else{ /* furniture, props, appliances, the doghouse: standing cutouts, drawn for the front.
              One bake per glyph AND per (x+y) mod 6 — enough for any parity an artist uses,
              at most six pictures per glyph — so a drawing that varies by tile still varies. */
      const vk=gch+"|"+(((x+y)%6)+6)%6;
      flatTex[vk]=flatTex[vk]||t3Tex(t3BakeGlyph(gch,false,null,false,true,null,x,y));
      const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flatTex[vk],alphaTest:T3ALPHA}));
      s.center.set(0.5,0.06);s.scale.set(1.05,1.05,1);
      s.position.set(cx,0,cz);
      s.userData={flat:true,g:gch,x,y}; /* a cutout, not a solid — the 3D-realism audit counts these (#39) */
      T3.tintables.push(s.material);grp.add(s);
    }
  }
  t3Outlines(grp);   /* the buildings from outlines, one mesh each */
  t3WalkIns(grp);    /* the shops of theirs that are walked into, each a thing of its own (grep "A SHOP WALKED INTO, IN 3D") */
  t3Structures(grp); /* the structures stood in this world, one mesh each (grep "STRUCTURES IN 3D") */
  t3Bike(grp);       /* the motorbike parked in this world, one mesh, or nothing (grep "THE MOTORBIKE PARKED IN 3D") */
  /* Decor: the pack's landmarks. A flat thing declared on a SOLID tile is paint — it goes on
     that box's open face as a plane, so a mural stays on its wall from every camera stop.
     A decor on open ground is an object, so it gets a billboard. (Pili's rule: flat on walls,
     billboards for things that stand.) */
  if(typeof DECOS!=="undefined")DECOS.forEach(d=>{
    if(d.world!==world)return;
    const f=(typeof DECODRAW!=="undefined")&&DECODRAW[d.deco];if(!f)return;
    const c=document.createElement("canvas");c.width=32*K;c.height=32*K;
    const o2=ctx;ctx=c.getContext("2d");ctx.setTransform(K,0,0,K,0,0);
    try{f(0,0,d);}catch(e){t3Note("decor "+d.deco,e);}finally{ctx=o2;}
    const tex=t3Tex(c),cx=d.x+0.5,cz=d.y+0.5;
    const onWall=d.x>=0&&d.y>=0&&d.y<w.H&&d.x<w.W&&SOLID.has(w.grid[d.y][d.x]);
    if(onWall){
      const face=[[0,1,0],[0,-1,Math.PI],[1,0,Math.PI/2],[-1,0,-Math.PI/2]]
        .find(([ox,oz])=>{const nx=d.x+ox,ny=d.y+oz;
          return ny>=0&&ny<w.H&&nx>=0&&nx<w.W&&!SOLID.has(w.grid[ny][nx]);});
      if(!face)return;                       /* buried on all four sides: nobody can see it */
      const h=wallH(w.grid[d.y][d.x]);
      const m=new THREE.MeshLambertMaterial({map:tex,transparent:true,alphaTest:0.25,side:THREE.DoubleSide});
      const pl=new THREE.Mesh(new THREE.PlaneGeometry(0.94,0.94),m);
      pl.position.set(cx+face[0]*0.505,Math.min(h-0.5,0.62),cz+face[1]*0.505);
      pl.rotation.y=face[2];
      pl.userData={deco:d.deco,x:d.x,y:d.y};
      T3.tintables.push(m);grp.add(pl);
    }else{
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,alphaTest:T3ALPHA}));
      sp.center.set(0.5,0.06);sp.scale.set(1.05,1.05,1);sp.position.set(cx,0,cz);
      sp.userData={deco:d.deco,x:d.x,y:d.y};
      T3.tintables.push(sp.material);grp.add(sp);
    }
  });

  /* LA FIESTA in 3D: the season's swags strung over the ground at head height and above, five flags a
     tile, poles only where an end stands on open ground (a tree or a facade at the end is what the
     string is tied to); the piñata on its rope, swaying in t3Fiesta. Nothing solid, nothing in a row. */
  if(typeof fiestaSwags==="function"){const pal=art("papel",null);
    if(pal&&pal.length){const PH=1.9,pole=wallMat["^pole"]||(wallMat["^pole"]=new THREE.MeshLambertMaterial({color:new THREE.Color("#5A4330")}));
      const strg=wallMat["^string"]||(wallMat["^string"]=new THREE.MeshBasicMaterial({color:new THREE.Color("#3A2E26")}));
      fiestaSwags(world).forEach(sw=>{if(typeof swagMount==="function"&&swagMount(sw)!=="poles")return; /* taped: below */
        const y=sw.from[1],x0=Math.min(sw.from[0],sw.to[0]),x1=Math.max(sw.from[0],sw.to[0]),L=x1-x0+1;
        const st=new THREE.Mesh(new THREE.BoxGeometry(L-0.1,0.02,0.02),strg);st.position.set(x0+L/2,PH,y+0.5);st.userData={swag:true,string:true,y};grp.add(st);
        [x0,x1].forEach(ex=>{const g=w.grid[y]&&w.grid[y][ex],m=g!==undefined&&TILES[g];
          /* tied to what stands there — IF it stands that high. A wall, a facade or a tree can hold a string
             at head height; a knee-high fence or a crate cannot, and the first version skipped the pole for
             any SOLID end, so the park's strings hung in the air above its fence (the owner, 2026-09-21:
             the poles that carry the papel picado). Tall means kind wall/facade/tree or a declared lift of 9 or more. */
          const tall=!!m&&(m.kind==="wall"||m.kind==="facade"||m.kind==="tree"||(m.lift|0)>=9);
          if(g!==undefined&&SOLID.has(g)&&tall)return;
          const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.045,PH+0.12,8),pole);pl.position.set(ex+0.5,(PH+0.12)/2,y+0.5);pl.userData={swag:true,pole:true,y};grp.add(pl); /* `y`: its row, for t3Fiesta's end-on rule */
          const cap=new THREE.Mesh(new THREE.SphereGeometry(0.06,8,6),pole);cap.position.set(ex+0.5,PH+0.12,y+0.5);cap.userData={swag:true,pole:true,cap:true,y};grp.add(cap);});
        [0,1].forEach(row=>{const fl=t3PapelStrip(pal,L,x0+y,row);fl.position.set(x0+L/2+(row?0.07:0),PH-0.11-row*0.22,y+0.5);fl.userData.swag=true;fl.userData.y=y;grp.add(fl);});
        const st2=new THREE.Mesh(new THREE.BoxGeometry(L-0.1,0.02,0.02),strg);st2.position.set(x0+L/2,PH-0.22,y+0.5);st2.userData={swag:true,string:true,y};grp.add(st2);});
      /* TAPED (a swag's `mount`, engine/engine.js, grep "WHERE A STRING HANGS"): no poles, ONE row of flags, one string a stretch
         as fiestaTaped cut it. A wall string lies flat on the wall's south face — the wall box on row wy spans z wy..wy+1,
         so its face is z = y — at the top edge of the lowest wall in the stretch, so no length of it floats over a lower
         one. The flags stand 0.008 proud of the face and the string over them, both in front of the decor plane a mural
         is painted on (0.005 proud, the decor pass above): paper taped to a wall is over its paint. A ceiling string is
         strung along the middle of its row at the height of the walls that hold it. Both carry the swag's own word, `mount`
         ("wall" or "ceiling"; a string on poles carries none, as a swag that says nothing says none), and the tiles they
         run over, x0..x1. t3Fiesta leaves a wall string alone at the quarter turns (it lies on the wall's face, never across
         the row you stand on) and treats a ceiling string like any string along a row; t3Reveal takes a wall string down
         while the cutaway has its wall down. The strip is t3PapelStrip's: seven flags a tile, however long the stretch.
         A wall string with a `reach` (engine/engine.js, grep "HOW FAR A WALL STRING HANGS DOWN ITS WALL") has its strip's
         bottom edge, its hems, at that fraction of the wall's height down from its top (tapedHem), and its string along the
         strip's top, as ever; without one it stands exactly where it always has. The scene says the reach it was built at. */
      (typeof fiestaTaped==="function"?fiestaTaped(world):[]).forEach(r=>{
        const L=r.x1-r.x0+1,cx=r.x0+L/2,wallS=r.mount==="wall",H=Math.min(...r.hold.map(([hx,hy])=>tileTop(hx,hy,w.grid[hy][hx])));
        if(!(H>0))return;
        const hem=typeof tapedHem==="function"?tapedHem(r):null;
        const TOP=hem===null?H-0.02:H-hem*H+T3PAPELH,zs=wallS?r.y+0.014:r.y+0.5,zf=wallS?r.y+0.008:r.y+0.5,tag={swag:true,mount:r.mount,y:r.y,x0:r.x0,x1:r.x1};if(wallS)tag.wy=r.wy;if(hem!==null)tag.reach=r.reach;
        const st=new THREE.Mesh(new THREE.BoxGeometry(L-0.1,0.02,wallS?0.006:0.02),strg);st.position.set(cx,TOP,zs);st.userData={...tag,string:true};grp.add(st);
        const fl=t3PapelStrip(pal,L,r.x0+r.y,0);fl.position.set(cx,TOP-T3PAPELH/2,zf);Object.assign(fl.userData,tag);grp.add(fl);});
      (typeof fiestaProps==="function"?fiestaProps(world):[]).forEach(p=>{
        const g=w.grid[p.y]&&w.grid[p.y][p.x],up=g!==undefined&&(SOLID.has(g)||((TILES[g]||{}).lift|0)>=5);
        if(p.kind==="ofrenda"){ /* the ofrenda: a tile-wide picture standing where it was set, on a table's top if the tile is one */
          /* ...unless the pack gave it a SHAPE: the `mesh` view under the key "prop:ofrenda" — a season prop is not
             a glyph, so it is asked for by kind, through the same table and the same builder (2026-09-21). */
          const pm=(typeof tileView==="function")&&tileView("prop:ofrenda","mesh");
          if(pm){let parts=null;try{parts=typeof pm==="function"?pm({x:p.x,y:p.y}):pm;}catch(e){t3Note("mesh prop:ofrenda",e);}
            if(Array.isArray(parts)&&parts.length){try{const m=t3MeshOf(parts,{prop:true,ofrenda:true,mesh:true,x:p.x,y:p.y},{world,x:p.x,y:p.y});
              const sc=up?0.8:1;m.scale.set(sc,sc,sc);m.position.set(p.x+0.5,(p.h!==undefined?p.h:(up?tileTop(p.x,p.y,g):stairLift(w,p.x,p.y)))+0.01,p.y+0.5);grp.add(m);return;}
              catch(e){t3Note("mesh prop:ofrenda",e);}}}
          const c=document.createElement("canvas");c.width=32*K;c.height=32*K;const g2=c.getContext("2d");g2.scale(K,K);drawOfrenda(g2,0,0);
          const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t3Tex(c),transparent:true,alphaTest:T3ALPHA}));sp.center.set(0.5,0.02);const sc=up?0.8:1;sp.scale.set(sc,sc,1);
          sp.position.set(p.x+0.5,(p.h!==undefined?p.h:(up?tileTop(p.x,p.y,g):stairLift(w,p.x,p.y)))+0.01,p.y+0.5);sp.userData={prop:true,ofrenda:true,x:p.x,y:p.y};grp.add(sp);return;}
        if(p.kind!=="calaverita")return;
        const SILL_PROUD=0.09;
        const win=typeof propSill==="function"?propSill(world,p):null;
        /* on a sill the candy is cut to the window it stands in (#131) — 7 tile-pixels of sweet in a
           7-pixel pane was the overlap. Off a sill it keeps its full 8. */
        const z=win?win.size:8;
        if(win){ /* THE WHOLE WINDOW is the sprite now, not just the sweet (#131: the owner
            still found the skulls hidden). Twice this was answered by resizing the candy and twice he
            came back. The arithmetic says why he was right: the sprite was z/32 world units, so an
            eight-pixel sweet is 0.25 of a unit on a wall about 1.1 high, seen from T3CAMD = 7.4
            units back. Three or four screen pixels of cream in a dark recess. No ratio fixes that.
            A LIT PANE is a big saturated shape at the same distance — it reads the way the papel
            picado reads, which is the thing in the same frame that never had this problem. The
            candy sits in front of the veladora, where it belongs, and is now what you find when you
            walk up rather than what you are asked to spot from across the street. */
          /* THE PANE, byte-for-byte what it was: this sprite has been right since mq-v133 and the
             owner's complaint was never about it. */
          const c=document.createElement("canvas");c.width=win.w*K;c.height=win.h*K;
          const g2=c.getContext("2d");g2.scale(K,K);
          if(typeof drawSillLit==="function")drawSillLit(g2,0,0,win.w,win.h);
          drawCalaverita(g2,(win.w-z)/2,win.h-z,p.foil,z);
          const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t3Tex(c),transparent:true,alphaTest:T3ALPHA}));
          sp.center.set(0.5,0.02);sp.scale.set(win.w/32,win.h/32,1);
          const H=wallH(g),paneBottom=H*(1-win.sill/32)+0.005;
          /* SILL_PROUD: a three.js Sprite is one quad at its ANCHOR's depth, and this one is anchored at its
             bottom — so every pixel above the anchor is drawn at the bottom's depth, where the wall above is
             nearer, and the wall wins. Three-quarters of the pane never reached the screen. Measured 2026-09-14
             (Chema, docs/3D-LOG.md): pane and ledge pushed out together, sweet pixels per skull
             +0.00 → 396 · +0.03 → 832 · +0.06 → 1301 · +0.09 → 1743 · +0.12 → 2066 · +0.18 → 2112 (and by then it
             hangs proud of its recess). The honest shape is the sprite's own height times the camera's pitch; the
             pane here is one fixed height, so it is one number, and the ledge keeps its 0.05 in front of it. */
          sp.position.set(p.x+win.cx/32,paneBottom,p.y+1.03+SILL_PROUD);
          /* ---- AND THE SILL ITSELF, hung under it as a SECOND sprite (mq-v154) ----
             The owner, four times now, most recently 2026-09-12: one more try, at showing the
             window sills themselves. Read literally, which the three previous attempts did not: there was never
             a sill. `propSill` has always computed a y called `sill` and nothing ever DREW one — the
             candy stood on the bottom edge of a hole in a wall.
             The three answers before this were all the same answer wearing different numbers: 8px of
             sweet, then 5, then 0.85 of the pane, then the whole pane lit. Each was measured and each
             was defensible and after each one he came back, because the missing thing was not a
             dimension. A ledge is a HARD HORIZONTAL EDGE, bright on top, dark underneath, throwing a
             shadow, and wider than the opening — the one kind of shape that survives being three
             screen pixels tall. It is why the papel picado in the same frame never had this problem.
             A second sprite rather than a bigger one, because the pane already worked and the surest
             way to lose it was to rebuild it. Measured before and after, side by side, at the same
             spot with the hero moved out of his own shot. */
          if(typeof drawSillLedge==="function"){
            const LW=sillBoxW(win.w),LH=sillLedgeH();
            /* supersampled 3x. Everything else on this wall is a 32-pixel tile stretched over a
               whole box, so it can afford K; a ledge is FIVE tile-pixels tall and at K it is five
               device pixels, which is not enough to hold a bright band, a dark lip and a shadow.
               The world size is unchanged — only the texture is sharper. */
            const KS=K*3;
            const c2=document.createElement("canvas");c2.width=Math.ceil(LW*KS);c2.height=Math.ceil(LH*KS);
            const g3=c2.getContext("2d");g3.scale(KS,KS);g3.imageSmoothingEnabled=false;drawSillLedge(g3,0,0,win.w);
            /* t3Tex's third argument turns MIPMAPS OFF. With them on, this texture is a three-pixel
               bright band over a three-pixel dark one, and every mip level box-filters the two
               together until the whole ledge is one dark smear — which is exactly what it looked
               like, and which no amount of changing the colours would have fixed. A stripe this thin
               cannot survive being averaged with its own shadow. */
            const le=new THREE.Sprite(new THREE.SpriteMaterial({map:t3Tex(c2,false,true),transparent:true,alphaTest:T3ALPHA}));
            le.center.set(0.5,0.02);le.scale.set(LW/32,LH/32,1);
            /* hung from the pane's own bottom, in WORLD units and not in fractions of the wall — the
               two are different lengths and mixing them is how a ledge ends up a third of a tile out */
            le.position.set(p.x+win.cx/32,paneBottom-LH/32,p.y+1.08+SILL_PROUD);
            le.userData={prop:true,sill:true,ledge:true,x:p.x,y:p.y,win:win.i}; /* NOT calaverita: a ledge is not a sweet, and the guard that counts sweets in 3D said so the moment this landed */grp.add(le);}
          sp.userData={prop:true,calaverita:true,sill:true,x:p.x,y:p.y,win:win.i};grp.add(sp);return;}
        const c=document.createElement("canvas");c.width=z*K;c.height=z*K;const g2=c.getContext("2d");g2.scale(K,K);drawCalaverita(g2,0,0,p.foil,z);
        const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t3Tex(c),transparent:true,alphaTest:T3ALPHA}));sp.center.set(0.5,0.02);sp.scale.set(z/32,z/32,1);
        const h=p.h!==undefined?p.h:(up?tileTop(p.x,p.y,g):stairLift(w,p.x,p.y));
        sp.position.set(p.x+(p.ox===undefined?0.5:p.ox),h+0.01,p.y+(p.oy===undefined?0.5:p.oy));sp.userData={prop:true,calaverita:true,x:p.x,y:p.y};grp.add(sp);});
      fiestaHangs(world).forEach(h=>{if(h.kind!=="pinata")return;
        const c=document.createElement("canvas");c.width=32*K;c.height=32*K;const o2=ctx;ctx=c.getContext("2d");ctx.setTransform(K,0,0,K,0,0);
        try{drawPinata(ctx,0,0,0);}finally{ctx=o2;}
        const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t3Tex(c),transparent:true,alphaTest:T3ALPHA}));sp.center.set(0.5,0.94);sp.scale.set(1,1,1);
        sp.position.set(h.x+0.5,PH+0.02,h.y+0.5);sp.userData={pinata:true,x:h.x,y:h.y};grp.add(sp);T3.pinatas=(T3.pinatas||[]);T3.pinatas.push(sp);});}}
  T3.scene.add(grp);
  T3CACHE.set(key,{grp,tintables:T3.tintables,glows:T3.glows,pinatas:T3.pinatas});
  t3Trim();
}
function t3Trolley(){ /* the tram on the line; it is never a wall — you may stand where it will pass, and it waits.
  The owner had asked for a driver and the like as well as wheels — realistic, he told the crew.
  He was describing it exactly. This was a body box, a roof box and six
  window slabs on the two LONG SIDES ONLY, floating 0.09 above the road on nothing — and the numbers
  say how bad that was in the engine's own units: the roof stood at 0.555, where a DOOR is 1.0 and an
  ordinary prop with no declared lift stands 0.844. A traffic cone was taller than the whole tram,
  and from a quarter turn of the camera it was a bare brown slab.
  So it is a vehicle now: it stands a door tall, its wheels touch the road, it is glazed on all four
  sides, and somebody is driving it. Every part carries userData the suite reads, because a test that
  counts wheels survives the tram being redrawn and a test that counts pixels does not. */
  const L=(typeof troLine==="function")?troLine():null;
  const CARS=(typeof troCars==="function")?troCars(L):1,SPAN=(typeof troSpan==="function")?troSpan(L):TRO_LEN;
  /* A TRAIN IS A NUMBER ON THE LINE, so the car count changes when you walk into another world, and
     this group is built once per page load into T3.scene where t3Invalidate cannot reach it (the
     junta noted exactly that on 2026-09-13). Rebuild when the count changes and only then — a line
     that says nothing about cars never trips it, and Meridian never rebuilds. */
  if(T3.tram&&T3.tramCars!==CARS){T3.scene.remove(T3.tram);T3.tram=null;T3.tramBody=null;T3.tramBodies=null;T3.tramDriver=null;}
  if(!T3.tram){const g=new THREE.Group();T3.tramCars=CARS;
    const DK=new THREE.MeshLambertMaterial({color:new THREE.Color("#8E4230")});
    const BD=new THREE.MeshLambertMaterial({color:new THREE.Color("#B0563A")});
    const H=1.02,FL=0.20;                     /* a door is 1.0; the floor rides above the wheels */
    /* the body stops short of both ends, leaving an open cab under the roof at each. Without that
       gap the driver was sealed INSIDE a solid box: the suite counted him and nobody could see him,
       which is a test passing for a reason that is not the thing it is about. Verified by looking. */
    const CAB=0.15;   /* an open driver's platform, the way an old tram has one — not a hole */
    /* THE BODY MAY BE THE PACK'S (crew iteration 11, la calle): the `mesh` view under "prop:tram" answers
       with the body's parts — skirt, panels, band, glazing, roof and its lip, the pole — in the same tile
       units, +x the direction of travel, y up from the road. The WHEELS and the DRIVER stay the engine's
       whatever the pack says: a merged mesh has one userData and cannot spin a part, and the suite counts
       both nouns. Baked once for travel toward +x; the body flips with the direction each frame (below). It moves, so it
       is handed null for where it stands. */
    const pm=(typeof tileView==="function")&&tileView("prop:tram","mesh");let mbody=null;
    if(pm){let parts=null;try{parts=typeof pm==="function"?pm({len:TRO_LEN,h:H,fl:FL,cab:CAB}):pm;}catch(e){t3Note("mesh prop:tram",e);}
      if(Array.isArray(parts)&&parts.length){try{mbody=t3MeshOf(parts,{tram:true,mesh:true,body:true},null);}catch(e){t3Note("mesh prop:tram",e);}}}
    const wm=new THREE.MeshLambertMaterial({color:new THREE.Color("#2B2B31")});
    const win=new THREE.MeshLambertMaterial({color:new THREE.Color("#D8E6F0")});
    /* ---- ONE CAR, CARS TIMES — a train of trolleys is trolleys (the owner, 2026-09-22) ----
       Each car is a group of its own at the coupling pitch TRO_LEN+TRO_GAP, holding the same
       assembly the single car has always held: the body (the pack's, or the engine's three boxes),
       four wheels and the glazing. The DRIVER is not in here — there is one of him for the whole
       train and he is in the LEADING car, which swaps ends with the direction, so he hangs on the
       train's own group below. For CARS=1 this loop runs once, the group sits at local x=0, and the
       tram is the object it has always been, part for part. */
    T3.tramBodies=[];
    for(let ci=0;ci<CARS;ci++){
    const g0=new THREE.Group();g0.position.x=(ci-(CARS-1)/2)*(TRO_LEN+TRO_GAP);g0.userData={car:true,i:ci};g.add(g0);
    if(mbody){const mb=ci?mbody.clone():mbody;g0.add(mb);T3.tramBodies.push(mb);}
    else{
    const body=new THREE.Mesh(new THREE.BoxGeometry(TRO_LEN-0.1-CAB*2,H-FL-0.06,0.72),BD);
    body.position.y=FL+(H-FL-0.06)/2;g0.add(body);
    const floor=new THREE.Mesh(new THREE.BoxGeometry(TRO_LEN-0.06,FL+0.10,0.74),DK);
    floor.position.y=(FL+0.10)/2;g0.add(floor);   /* the skirt over the wheels, full length, so the platform has a deck */
    const roof=new THREE.Mesh(new THREE.BoxGeometry(TRO_LEN-0.02,0.06,0.80),DK);
    roof.position.y=H-0.03;g0.add(roof);}
    /* WHEELS — four, on the ground, turned to roll along the line rather than across it */
    [-TRO_LEN/2+0.42,TRO_LEN/2-0.42].forEach(dx=>{[-1,1].forEach(sd=>{
      const w=new THREE.Mesh(new THREE.CylinderGeometry(0.115,0.115,0.07,12),wm);
      w.rotation.x=Math.PI/2;                  /* lay the disc onto its edge, axle across the rails. THAT IS ALL IT NEEDS.
         There was a second line here — `w.rotation.z=Math.PI/2`, commented "… then turn it to face
         along the rails" — and under the default XYZ Euler order it undid the line above it: the
         axle swept (-1,0,0) at 0° to (0,-1,0) at 90° and was never once across the rails. So :639's
         `rotation.y` did not spin a wheel, it TUMBLED a cylinder end over end, and the wheel lifted
         0.080 tiles — half its own 5.5px diameter — off the road twice every turn, at the shipped
         speed, since the day it landed. Measured, not reasoned: 160 changed pixels per frame inside
         a wheel strip whose four wheels total 168 pixels. It repainted itself every frame.
         Two cures were proposed and BOTH were refused by measurement, so do not try them again:
         more segments (12→24) gave 209 px/frame against 203 — it is not an aliasing fault; and
         scaling the visual rotation gave 39.9 against 41.0, no effect, and decouples the wheel from
         the ground it rolls on. docs/3D-LOG.md 2026-09-11. */
      w.position.set(dx,0.115,sd*0.34);w.userData={wheel:true};g0.add(w);});});
    /* GLAZING on all four sides, so a quarter turn still shows a tram and not a brick (the pack's body carries its own) */
    if(!mbody){
    [-0.55,0,0.55].forEach(dx=>{[-1,1].forEach(sd=>{
      const m=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.26,0.02),win);
      m.position.set(dx,0.62,sd*0.37);m.userData={glazing:true};g0.add(m);});});
    [-1,1].forEach(ed=>{const m=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.30,0.50),win);
      m.position.set(ed*(TRO_LEN/2-0.05),0.66,0);m.userData={glazing:true};g0.add(m);});}
    }
    T3.tramBody=T3.tramBodies[0]||null;
    /* THE DRIVER — a head and shoulders at the front window. ONE of him, for the whole train: he
       is at the end the train is travelling toward, and on a set of coupled cars that end is a
       different CAR each way round. A tram has a cab at each end and the driver walks the length of
       it; he never rides in the middle, and there is never a second one. */
    const drv=new THREE.Group();
    const sh=new THREE.Mesh(new THREE.BoxGeometry(0.10,0.16,0.30),new THREE.MeshLambertMaterial({color:new THREE.Color("#3B4A6B")}));
    sh.position.y=0.60;drv.add(sh);
    const hd=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.13,0.14),new THREE.MeshLambertMaterial({color:new THREE.Color("#C08A5E")}));
    hd.position.y=0.755;drv.add(hd);
    const cap=new THREE.Mesh(new THREE.BoxGeometry(0.13,0.05,0.16),DK);
    cap.position.y=0.835;drv.add(cap);
    drv.userData={driver:true};g.add(drv);T3.tramDriver=drv;
    g.userData={tram:true};T3.tram=g;T3.scene.add(g);}
  const on=!!(L&&L.world===world&&typeof TRO!=="undefined"&&TRO.state!=="away");
  T3.tram.visible=on;
  if(on){
    T3.tram.position.set(TRO.x+SPAN/2,0.0,L.row+0.5);
    /* he drives from the leading end of the whole set, whichever way it is going */
    if(T3.tramDriver)T3.tramDriver.position.x=(TRO.dir>0?1:-1)*(SPAN/2-0.16); /* on the platform, not behind a wall */
    (T3.tramBodies||[]).forEach(b=>{b.scale.x=TRO.dir>0?1:-1;});     /* the pack's body was baked for +x: its pole leans back against the travel, so every car turns round with the driver */
    /* and the wheels turn with the distance covered, so it rolls instead of sliding */
    T3.tram.traverse(o=>{if(o.userData&&o.userData.wheel)o.rotation.y=-TRO.x/0.115;});
  }
  /* ---- AND IT GOES TO GLASS WHEN IT IS BETWEEN YOU AND THE CAMERA ----
     The owner, 2026-09-22, choosing between two cures for a person who disappears at his own stop:
     for the inspector, make it see-through. Yesterday the cure was DEPTH — the car hid your
     legs, honestly, the way a tram does — and honest is not the same as usable: at the stop, in the
     camera both games boot into, the car covered him to the shoulders and at the corner stop it
     covered all of him. So the car takes the treatment #140 already gives a tree: it stays exactly
     where it is, at T3GHOST, drawn AFTER the people and writing no depth, so the pixel holds both
     of them and "he is behind it" is still the honest reading. A tram is the one object in this
     game for which that is not even a convention — it is glazed on four sides, and a person behind
     a real one IS half visible through the windows.
     Materials are shared between the cars (one wheel material, one glazing material, and the pack's
     body is cloned), so the glass copy is made once per PIECE and kept beside the solid one, never
     edited in place — one ghosted wheel would otherwise fog the whole train. t3Reveal does the same
     thing for the same reason. The tram lives in T3.scene and not T3.group, so t3Near never sees it
     and there is no cache key here to move: this runs every frame because the car does. */
  const glass=on&&t3TramNear();
  T3.tram.traverse(o=>{if(!o.material)return;const u=o.userData;
    if(!glass&&!u.solid3)return;                    /* never been glass and is not now: leave it alone */
    if(!u.solid3){u.solid3=o.material;
      const mk=q=>{const c=q.clone();c.transparent=true;c.opacity=T3TRAMGLASS;c.depthWrite=false;return c;};
      u.glass3=Array.isArray(o.material)?o.material.map(mk):mk(o.material);}
    o.material=glass?u.glass3:u.solid3;
    o.renderOrder=glass?1500:0;});}
/* is the car standing between the person you steer and the camera? One ray, the hero's feet, the
   train's own box — so a six-tile set answers for its whole length. Asked here and in t3Actors. */
function t3TramNear(){
  if(!T3.tram||!T3.tram.visible||!T3.cam)return false;
  const[qx,qy]=focusXY(),from=T3.cam.position,to=new THREE.Vector3(qx+0.5,0.1,qy+0.5),dv=to.clone().sub(from),len=dv.length();
  const hit=new THREE.Ray(from,dv.normalize()).intersectBox(new THREE.Box3().setFromObject(T3.tram),new THREE.Vector3());
  return !!hit&&hit.distanceTo(from)<len;}
function t3Fiesta(){ /* the piñata sways; it is never hit and gives nothing (Nacho's guardrail) */
  (T3.pinatas||[]).forEach(sp=>{if(!sp.parent)return;sp.material.rotation=Math.sin(Date.now()/700+sp.userData.x)*0.08;});
  /* A STRING SEEN END-ON IS NOT A STRING (the owner, 2026-09-21, a frame from a quarter turn on Calle
     Principal: from one angle the skeleton seemed to float, and with the papel picado it looked buggy or
     broken). A swag hangs ALONG its row at 1.9. Turn the camera a quarter and you look down
     that row: the flags are edge-on and vanish, and the string is a bare dark line from the horizon to the
     foreground, through whoever stands on the row — over his head, between his legs, through his shadow —
     so a person on it reads as hanging from it. Measured at st (5,1): 42 pixels of string inside the
     hero's outline and not one flag. So a string the camera looks along, on the hero's own row, is not
     drawn that frame — it would be a line and nothing else — and the same for the bridge's string, which
     runs the way you cross. Seen across, at the other two stops, nothing changes. The poles are things
     standing on the ground and stay — except a pole on that same line that stands on your tile or
     between you and the camera, which on that line can only be a line through you or a stub under your
     feet (the bridge's near pole crossed the hero's chest after the string had gone; measured, not
     reasoned). A pole behind you on the line stays: your body covers its foot and its top shows over
     your head, which is what a pole behind a person looks like. (The line inspector, crew iteration 12.) */
  if(T3.group){const q=((Math.round(T3.yaw/(Math.PI/2))%4)+4)%4,alongX=(q===1||q===3),row=Math.round(fy),col=Math.round(fx);
    const sx=Math.sin(T3.yaw),cz=Math.cos(T3.yaw),hx=fx+0.5,hz=fy+0.5;
    T3.group.children.forEach(o=>{const u=o.userData;if(!u||!(u.swag||u.papel)||u.mount==="wall")return; /* on a wall's face: never across your row */
      const runsX=u.swag?true:!!u.ew; /* a swag runs along its row; the bridge's string runs the way you cross */
      const onLine=runsX?(alongX&&u.y===row):(!alongX&&u.x===col);
      if(!u.pole){o.visible=!onLine;return;}
      o.visible=!(onLine&&(runsX?(o.position.x-hx)*sx:(o.position.z-hz)*cz)>=-0.01);});}}
/* the petal trail in 3D: a pool of little flat planes, three per drop, lying on the ground where
   somebody walked in season, fading over a minute and a half (the owner asked for a trail behind people) */
/* A strip's texture is 8 px a flag, and a GPU shrinks a texture wider than it takes — three.js only says so in the console
   ("Texture has been resized"), and every flag loses rows and its punched holes. One stretch of taped wall is ONE strip, so
   its width grows with the wall (56 px a tile: past 73 tiles a 4096 GPU shrinks it). So a texture holds at
   most T3PAPELROW flags a row, 2048 px, the widest every WebGL 2 GPU must take, and a longer strip's flags wrap onto more
   rows of the same texture (16 px a row: 14 of flag, 2 of nothing between, so no row bleeds into the next). A string of
   36 tiles or fewer is one row and bakes exactly as it always has. */
const T3PAPELROW=256,T3PAPELH=0.22; /* T3PAPELH: how tall a strip of flags stands, its string's line to below its scallops */
function t3PapelTex(pal,n,seed){ /* a string of n cut-paper flags baked once (Pili): flat colour, a scalloped hem, five punched
  holes you see the sky through — the difference between bunting and papel picado */
  const per=Math.min(n,T3PAPELROW),rows=Math.ceil(n/per);
  const c=document.createElement("canvas");c.width=per*8;c.height=rows===1?14:rows*16;const g=c.getContext("2d");
  g.fillStyle="#3A2E26";for(let r=0;r<rows;r++)g.fillRect(0,r*16,r===rows-1?(n-r*per)*8:c.width,1);
  for(let i=0;i<n;i++){const col=pal[(i+seed)%pal.length],x=(i%per)*8+1,y=Math.floor(i/per)*16;g.fillStyle=col;g.fillRect(x,y+1,6,10);
    g.beginPath();g.moveTo(x,y+11);g.lineTo(x+1.5,y+13);g.lineTo(x+3,y+11);g.lineTo(x+4.5,y+13);g.lineTo(x+6,y+11);g.closePath();g.fill();
    [[2.5,3],[4,3],[1,6],[4,6],[2.5,9]].forEach(h=>g.clearRect(x+h[0],y+h[1],1,1));}
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;return t;}
function t3PapelStrip(pal,L,seed,row){ /* one plane a string, seven flags a tile, the texture carries the cut; two draw calls a swag, not two hundred */
  const n=Math.max(1,Math.round(L*7)),tex=t3PapelTex(pal,n,seed+(row?3:0)),per=Math.min(n,T3PAPELROW),k=Math.ceil(n/per);
  let geo;
  if(k===1)geo=new THREE.PlaneGeometry(L-0.1,T3PAPELH);
  else{ /* still ONE plane, one draw call: k lengths laid end to end, each reading its own row of the texture */
    const W=L-0.1,fw=W/n,Ht=tex.image.height,pos=[],uv=[],nrm=[],idx=[];
    for(let j=0;j<k;j++){const f0=j*per,f1=Math.min(n,f0+per),xa=-W/2+f0*fw,xb=-W/2+f1*fw,ub=(f1-f0)/per,vt=1-j*16/Ht,vb=1-(j*16+14)/Ht,b=j*4;
      pos.push(xa,T3PAPELH/2,0,xb,T3PAPELH/2,0,xa,-T3PAPELH/2,0,xb,-T3PAPELH/2,0);uv.push(0,vt,ub,vt,0,vb,ub,vb);nrm.push(0,0,1,0,0,1,0,0,1,0,0,1);idx.push(b,b+2,b+1,b+2,b+3,b+1);}
    geo=new THREE.BufferGeometry();geo.setIndex(idx);geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute("normal",new THREE.Float32BufferAttribute(nrm,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));}
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.3,side:THREE.DoubleSide}));
  m.userData={flag:true,flags:n,pal:pal.slice(),row:row|0};return m;}
function t3PetalSide(){ /* the deck's side, baked once a season: 64×14, the field and the heap's edge */
  const P=petalPal(),c=document.createElement("canvas");c.width=64;c.height=14;const g=c.getContext("2d");
  let sd=977;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;};
  g.fillStyle=P[0];g.fillRect(0,0,64,14);
  for(let i=0;i<5;i++)petalShape(g,rnd()*64,7+rnd()*7,rnd()*6.28,0.7,P[1]);           /* sparse and dark below */
  for(let i=0;i<20;i++)petalShape(g,rnd()*64,rnd()*5.6,rnd()*6.28,0.9,P[2+(i%4)]);      /* crowded in the top 40% */
  for(let i=0;i<6;i++)petalShape(g,4+i*10.5+rnd()*3,-1+rnd()*2,Math.PI+(rnd()-0.5)*0.8,1,P[3+(i%3)]); /* cut by the edge: spilling over */
  return c;}
function t3PetalTex(){ /* one white petal with alpha, tinted per drop by the material colour */
  if(T3.petalTex)return T3.petalTex;const c=document.createElement("canvas");c.width=16;c.height=20;const g=c.getContext("2d");
  petalShape(g,8,19,0,4,"#FFFFFF","rgba(0,0,0,.35)");const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return T3.petalTex=t;}
function t3Petals(){
  T3.petals=T3.petals||[];const L=(typeof PETALS!=="undefined")?PETALS:[],now=typeof wDate==="function"?wDate():Date.now(),bands=(typeof petalPal==="function")?petalPal():BRIDGE_BANDS;
  let i=0;
  L.forEach(pt=>{if(pt.w!==world)return;const age=(now-pt.t)/PETAL_MS;if(age>=1)return;
    let sd=pt.s;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;};
    const lift=stairLift(CW(),pt.x,pt.y);
    for(let k=0;k<3;k++){
      let p=T3.petals[i];
      if(!p){p=new THREE.Mesh(new THREE.PlaneGeometry(0.13,0.16),new THREE.MeshBasicMaterial({color:0xffffff,map:t3PetalTex(),transparent:true,alphaTest:0.3,side:THREE.DoubleSide,depthWrite:false}));
        p.rotation.x=-Math.PI/2;p.userData={petal:true};T3.petals[i]=p;T3.scene.add(p);}
      p.material.color.set(bands[1+((k+pt.s)%(bands.length-1))]);p.material.opacity=1-age*age;
      p.position.set(pt.x+0.18+rnd()*0.64,0.012+lift,pt.y+0.18+rnd()*0.64);p.rotation.z=rnd()*Math.PI;
      p.visible=true;i++;}});
  for(;i<T3.petals.length;i++)T3.petals[i].visible=false;
}
/* what the dog leaves on the ground (#267). A hole LIES on the floor: a plane a hair above it, carrying the
   top camera's own painting of the hole (drawDecal, baked once per kind at this density), faded by the same
   clock as every other camera (decalsNow → material opacity), and lit as a Lambert surface like the ground
   it lies on, so evening darkens both together. The other thing stands, and rides the actor pool
   (t3Actors) the way the ball does; unless its world names the old picture character, it stands as a shape instead
   (t3Mess, below).
   A pool like the petals: nothing is made or thrown away per frame. */
function t3DecalTex(kind){
  if(T3.decalK!==T3.K){Object.values(T3.decalTex||{}).forEach(t=>t.dispose());T3.decalTex={};T3.decalK=T3.K;}
  if(T3.decalTex[kind])return T3.decalTex[kind];
  const K=T3.K,c=document.createElement("canvas");c.width=c.height=32*K;
  const g=c.getContext("2d");g.setTransform(K,0,0,K,0,0);drawDecal(g,0,0,{kind},1);
  return T3.decalTex[kind]=t3Tex(c,true);}
function t3Decals(){
  T3.decals=T3.decals||[];const w=CW();let i=0;
  decalsNow().forEach(({dc,a})=>{if(!DECALFLAT[dc.kind])return;
    let p=T3.decals[i];
    if(!p){p=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial({transparent:true,depthWrite:false}));
      p.rotation.x=-Math.PI/2;T3.decals[i]=p;T3.scene.add(p);}
    const tex=t3DecalTex(dc.kind);
    if(p.material.map!==tex){p.material.map=tex;p.material.needsUpdate=true;}
    p.material.opacity=a;
    p.position.set(dc.x+0.5,0.011+stairLift(w,dc.x,dc.y),dc.y+0.5);
    p.userData={decal:dc.kind,x:dc.x,y:dc.y};p.visible=true;i++;});
  for(;i<T3.decals.length;i++)T3.decals[i].visible=false;}
/* THE MESS AS A SHAPE (mq-v291; the owner's confirmed goal of 2026-11-21 on the mess a dog leaves). In every world that
   does not name the old picture character (engine/engine.js, grep `THE MESS IS A FIGURE`) the mess is no card here: a
   small shape stands on its tile, the shape of the look that world takes (messLook; for the first look, SHAPES.dogMess,
   three soft lobes and no face), built through the shape builder like every other shape and lit as the street is. A
   pool, like the holes above: one mesh per mess in sight, made the first time it is wanted and only moved after that,
   never made or thrown away per frame. Each has a material of its own, because each fades on its own mark's clock
   (decalsNow → opacity, the clock every camera reads), and that material is taken off the room's list (T3.tintables)
   the moment it is built: the pool outlives the room, so the time of day is given to it here, each frame. Its colours
   are baked through the player's colour theme, and its shape is the look's, so a new theme or a new look builds the
   pool again. It is turned by the tile it lies on (messTurn). Where the shape cannot be built, T3.messFail says so once
   and the card stands in from the next frame (t3Actors), painted by the same faceless painter. */
function t3MessLook(){if(T3.messFail||typeof messLook!=="function"||typeof SHAPES!=="object"||!SHAPES)return null;
  const lk=messLook();return lk&&typeof SHAPES[lk.shape]==="function"?lk:null;}
function t3MessOn(){return !!t3MessLook();}
function t3Mess(){
  T3.mess=T3.mess||[];let i=0;const lk=t3MessLook(),key=themeName+"|"+(lk?lk.name:"");
  if(T3.messKey!==key){T3.mess.forEach(m=>{T3.scene.remove(m);m.geometry.dispose();m.material.dispose();});T3.mess=[];T3.messKey=key;}
  if(lk){const w=CW();
    decalsNow().forEach(({dc,a})=>{if(dc.kind!=="poop"||T3.messFail)return;
      let m=T3.mess[i];
      if(!m){try{m=t3MeshOf(SHAPES[lk.shape](),{mess:true,decal:"poop",look:lk.name},null);}catch(e){T3.messFail=true;t3Note("mesh mess",e);return;}
        const at=T3.tintables.indexOf(m.material);if(at>=0)T3.tintables.splice(at,1);
        m.material.transparent=true;T3.mess[i]=m;T3.scene.add(m);}
      m.material.color.copy(T3.tint);m.material.opacity=a;
      m.position.set(dc.x+0.5,stairLift(w,dc.x,dc.y),dc.y+0.5);m.rotation.y=messTurn(dc)*Math.PI/4;
      m.userData.x=dc.x;m.userData.y=dc.y;m.visible=true;i++;});}
  for(;i<T3.mess.length;i++)T3.mess[i].visible=false;}
/* actors: a pool of live-canvas sprites, repainted by the 2D artists every frame */
function t3Sprite(i){
  let p=T3.pool[i];
  if(!p){
    const c=document.createElement("canvas");c.width=36*T3.K;c.height=48*T3.K; /* 8px of headroom for the bubble (#57) */
    const tex=t3Tex(c,false,true); /* live: repainted every frame, so no pyramid */
    const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));
    spr.center.set(0.5,4/48); /* feet 4px above the card's bottom, as before */
    p=T3.pool[i]={c,g:c.getContext("2d"),tex,spr,live:false};
    T3.scene.add(spr);
  }
  return p;
}
/* where a wall poster hangs (#45): the wall's first open side — south, north, east, west, the
   street side first — at six tenths of the wall's height, the card drawn centred on its anchor.
   A billboard leans back with the camera (it looks down at ~40°), so a card flush with the face
   would sink its top half into the wall: it stands 0.16 out, and the lean tucks its top edge
   back to the face. Nothing for a tile that is not a wall or facade, or a wall with no open side. */
function t3ReadFace(w,x,y){
  const g=w.grid[y][x],m=TILES[g]||{};
  if(m.kind!=="wall"&&m.kind!=="facade")return null;
  const wh=0.55+(m.lift|0)*0.042;
  for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
    const nx=x+dx,ny=y+dy;
    if(ny<0||ny>=w.H||nx<0||nx>=w.W||SOLID.has(w.grid[ny][nx]))continue;
    return {ox:dx*0.66,oz:dy*0.66,h:Math.max(0.3,wh*0.6)};}
  return null;}
/* AN ANIMAL IN THE TUNNEL OR THE WEAVE POLES STANDS WHERE HE IS (mq-v232). Every billboard is pulled 0.34 toward the
   camera so a head does not sink into the wall behind it (t3Actors, below). In those two pieces there is no wall, and the
   pull stood the dog outside the tube he was in and in front of every pole he wove, whichever way the camera faced. So
   it eases out over the tile before and is gone on the piece: 0 there, 1 a tile and a half away and everywhere a world
   lays no such piece — where it is exactly the pull it was. THE HURDLE KEEPS IT, on purpose: rendered both ways at both
   quarter turns (2026-10-03), with no pull he stood truly between the uprights and the near one and its wing cut through
   his body — a dog behind a red panel; pulled, at the top of his hop he is drawn over it, which is what a person reads. */
function t3GearPull(cr){const w=WORLDS[cr.world];if(!w)return 1;let k=1;
  const cx=Math.round(cr.fx),cy=Math.round(cr.fy);
  for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++){const g=w.rows[y]&&w.rows[y][x];
    if(!g||(TILES[g]||{}).kind!=="gear"||!GEARROLE[g]||GEARROLE[g]==="hurdle")continue;
    k=Math.min(k,Math.max(0,Math.min(1,Math.max(Math.abs(cr.fx-x),Math.abs(cr.fy-y))-0.5)));}
  return k;}
/* ---- THE JOINTED BODY (mq-v259): the person you steer, up close, as a body of rounded parts on a skeleton ----
   A person in the 3D camera is a card that faces it, unless a world makes them a body: the person you steer here, and from
   mq-v274 the people a world names (grep "THE OTHER PEOPLE'S BODIES"), on the screens BODYSCREEN allows. A world that names `person` in its own list, `const BODYTAKE=["person"];`
   in a pack file the page loads before engine/boot.js (read once, as OUTFITTAKE is, by its bare name), sees the person it
   steers within BODYNEAR squares of the camera's focus as a body that stands and walks, his feet flat on the ground; farther
   off he is his card, as everyone else is. Silence is not consent: a world that says nothing, or writes the list some other
   way, draws exactly what it drew before, and nothing here runs for it.
   THREE THINGS, KEPT APART so each can be replaced alone:
     · SKELETONS, the joints, as data and only here: each joint's parent and its rest place from that parent, in squares, a
       person facing +z with his left at +x. `legs` and `arms` name the chains the walk moves, so a four-legged skeleton is
       another entry with four legs, and a costume (a Day of the Dead skull, say) is a different maker on the same joints.
       A world may move a joint's rest place by hand, `const BODYREST={knee_l:[0,-0.2,0]};`, joint by joint (bodySkeleton).
     · bodyMake(skel, lk), THE ONE MAKER: rounded parts in the person's own colours, each hung on a joint. A smoother,
       skinned body replaces this function and nothing else; the walk only ever turns joints.
     · t3BodyPose(B, phase, moving), THE WALK, by its phase (the same `bob` the card's walk uses), never by the clock: each
       leg reaches for a foot target in front of or behind its hip, lifted while it swings forward, and is bent at the knee by
       two-bone solving so the ankle lands on it, and the ankle turned back so the foot lies flat; the arms swing against the
       legs. Standing, everything rests. The ground is asked of the engine under each foot (stairLift), so a slope can come later.
   mq-v260: his head is as large a share of his height as a card's (the skeleton's `head`), the walk's pace follows his speed,
   held between BODYSTEPS steps a second (a foot may glide a little), and he is shown through walls as his card is (t3BodyThrough).
   mq-v261, THE SAME PERSON AS HIS CARD, in a world's own camera (it looks down at about 38 degrees):
     · HIS BUILD IS DATA (BODYBUILD, here and only here): a few named measures, each 1 for the build that matches his card —
       how tall he is, how wide, how thick his arms and legs are, how big his head is. bodySkeleton(kind, build) puts every
       joint where that build has it and bodyMake sizes every part from those joints and numbers, so whatever the build the
       parts meet at the joints and both soles stand on the ground. Every world and every person gets the card's build; no
       player, save, setting or screen can change it yet (the object is frozen, and nothing reads a build from anywhere else).
     · as wide as his card: the shirt across his chest and arms, and his legs, are the card's widths, in the card's colours
       (the card's arms are shirt, so are his sleeves);
     · his face shows from that camera: the hair is a cap over the crown and a shell behind, so facing you the face is the
       lower half of his head as on his card, and from the side the face shows in front of the hair;
     · at night as bright as his card (t3BodyLight): a card is painted, not lit, and at night it is only tinted; the body was
       tinted AND lit by the night's dimmed lamps, darker twice over. Its paint is now set so that a face turned to the
       camera comes out as the card's paint does, tint and all, by day and by night.
   mq-v262, CHOSEN BY THE PLAYER, and the details back on every body:
     · HIS BUILD AND HIS CLOTHES ARE CHOICES, rows of one table, BODYCHOICE (engine/engine.js, grep "THE BODY'S CHOICES"): five
       measures (height, width, limbs, head, and how far his shirt hangs), each held to a range in which he fits his skeleton
       and stands on the ground, and two options, long sleeves or short ones with bare arms, and the hair as a cap or fuller.
       They are kept with his look as look.body, cleaned where a look is read (saveLook), chosen in the creator (grep "THE BODY
       BUILDER", engine/engine.js) and shown there turning (t3BodyPreview). bodyMake reads the measures through the skeleton
       and hands each option to its part function in BODYPART, so a choice added later is a row and a function. A new
       character, and a look saved before this, is the card-matching person: the card's build, long sleeves, the cap.
     · ON EVERY BODY, whatever is chosen, since they do not change his outline: a nose, a ball at each knee and elbow a shade
       off what covers it, and shoes that stand out from his trousers (bodyMake).
     · THE HAIR AND look.style: the card's style (look.style) is drawn on his card, and the body's two hairs are both its
       "Short" (cap) drawn in 3D, closer or fuller, so the body keeps its own choice, look.body.cut, and does not read the style.
   NOT DONE HERE: other people, a costume, a four-legged skeleton, weights or skinning, the card's other hair styles in 3D,
   and more choices (noses, eyebrows, muscles, more clothes), which are each a row and a part function when they come. */
const BODYNEAR=3;      /* squares from the camera's focus within which the person you steer is a body, not a card */
const BODYHYST=0.5;
const BODYSTEPS=[2,5]; /* steps a second, fewest and most (mq-v260): his pace follows his speed but stays a person's, so a quick walk on
                          short legs is a brisk step and the feet glide a little, never a flutter of twenty steps a second */    /* and he becomes the card again only past BODYNEAR + this, so standing at the edge never flickers */
const SKELETONS={
  person:{
    joints:{   /* name: [parent, rest x, y, z] — a person of about 0.93 squares, as tall as his card draws him, and built as his card
                  is (mq-v260): short legs and a body under a big head, so beside the other people's cards he reads as one of them.
                  At the card's build (mq-v261): the shoulders as far apart as the card's shirt is wide, less a sleeve, and the
                  hips as the card's legs stand; the torso is as wide as the shoulders are apart (bodyMake) */
      hips:[null,0,0.30,0], spine:["hips",0,0.06,0], chest:["spine",0,0.08,0], neck:["chest",0,0.08,0], head:["neck",0,0.05,0],
      shoulder_l:["chest",0.15,0.035,0], elbow_l:["shoulder_l",0,-0.09,0], wrist_l:["elbow_l",0,-0.085,0],
      shoulder_r:["chest",-0.15,0.035,0], elbow_r:["shoulder_r",0,-0.09,0], wrist_r:["elbow_r",0,-0.085,0],
      upleg_l:["hips",0.085,-0.02,0], knee_l:["upleg_l",0,-0.12,0], ankle_l:["knee_l",0,-0.125,0], toe_l:["ankle_l",0,-0.02,0.075],
      upleg_r:["hips",-0.085,-0.02,0], knee_r:["upleg_r",0,-0.12,0], ankle_r:["knee_r",0,-0.125,0], toe_r:["ankle_r",0,-0.02,0.075]},
    /* how thick each limb is at the card's build, in squares: the card's legs are 4 of its 32 pixels wide, its arms 2.6 */
    limb:{leg:0.056,shin:0.052,arm:0.045,forearm:0.04,hand:0.035},
    head:0.2,   /* the head's radius, here and only here: the skull, its hair and its eyes are all measured from it (bodyMake) */
    legs:[["upleg_l","knee_l","ankle_l",0],["upleg_r","knee_r","ankle_r",Math.PI]],   /* hip, knee, ankle, and where in the cycle */
    arms:[["shoulder_l","elbow_l",Math.PI],["shoulder_r","elbow_r",0]],              /* each arm swings with the other side's leg */
    /* a walk's, not a run's (mq-v260): a foot reaches `stride` ahead of its hip and is set down there, and while it is down it
       goes back a stride's length each step (the steps a second held between BODYSTEPS); the arms swing `swing` radians at most */
    stride:0.09, lift:0.025, drop:0.022, swing:0.3}};
/* BODYON, whether this world takes the body, is decided once in engine/engine.js beside the table of the body's choices
   (grep "THE BODY'S CHOICES"), which this file loads after. */
/* HIS BUILD (mq-v261), each measure 1 for the build that matches his card. `height` makes the whole person smaller or larger
   (his head stays the same share of him), `width` widens or narrows his shoulders, chest and hips, `limbs` thickens or thins
   his arms and legs, `head` makes the head alone larger or smaller, and (mq-v262) `hang` lowers or raises the hem of his
   shirt. From mq-v262 the measures, their ranges and their defaults are rows of BODYCHOICE (engine/engine.js), the one
   table of the body's choices; this is its defaults, frozen, the build a new character starts with */
const BODYBUILD=Object.freeze(Object.fromEntries(bodyRows("person").filter(r=>r.kind==="measure").map(r=>[r.key,r.def])));
/* a build as the body reads it: every measure of the table, held to its range, or the default where it is not a number */
function bodyBuildOf(b){const c=bodyChoicesOf(b),o={};
  bodyRows("person").forEach(r=>{if(r.kind==="measure")o[r.key]=c[r.key];});
  return o;}
/* ---- THE STARTING BODIES (mq-v399, 2026-12-25): what a person's body is drawn from, a row each, before any of his choices ----
   The choices (BODYCHOICE) make a body taller, wider or thicker than the one it starts as; a row here is what it starts as. The FIRST ROW IS
   TODAY'S BODY and shapes nothing: bodyMake's own round parts, as they always were, to the last point (held by test/lib/bodies.js). A row
   under it is a more lifelike body laid beside today's, never in its place, as numbers alone.
   ONE PLACE SAYS WHICH ONE everybody is drawn from: bodyStart(). It is today's until bodyStartSet(name) says another, and only a check or
   somebody at the page's console calls that: nothing the game loads does, it is no choice of a look, it is not kept, not sent, and no pack can say it. A
   name the list does not have is today's. It may be changed while the game runs, as a setting of the device's own would: a body's key says what
   it was drawn from (bodyStartKey), so each is made again the next time it is shown, and one that could not be made is tried again */
/* ---- A BODY FROM A ROW (mq-v399) ----
   Everything a starting body under today's row is, in numbers, heights in squares from the ground for a person of today's height (his own height
   multiplies them), so his joints, his arms, his hands, his head, his garments and every choice are the ones he has today:
     trunk   level rings from his thighs up to his collar: [height, half as wide, how far forward, how far back (each a share of half his shoulders' span), how square
             (2 an ellipse), the share of a neck's width it keeps on a wide body, [what each of the three gains on the widest build]]
     lies    how much his shirt draws in under what stands out furthest at his sides, in front and behind, for a tenth of a square; 0 follows his body
     ease    how far his shirt stands off him: all over, more at its hem, and more again in front below his belly
     hem     how far under his hips' joint his shirt ends: what his own choice of length (`hang`) multiplies, and what it does not
     leg     level rings round the middle of his leg, from his shoe up: [height, away from the middle, toward it, forward, back, the share of his
             choice of limbs it takes, and of his width]
     tilt    how much lower his trousers' hem is behind than in front
     shoe    [behind, before] his ankle, half its width and the share of that at the heel, where its ball is, the sole's height, how far it stands
             out, how far its toe lifts, what his ankle goes into [half wide, behind, before, height behind, before], how high it stands at the toe, at the
             heel and over the instep, how blunt it is, how far its toe turns in, and its colours */
const BODYQUIET={
  trunk:[[0.15,0.955,0.697,0.731,2.35,0,[0,0.01,0]],[0.21,0.97,0.705,0.79,2.35,0,[0,0.04,0]],[0.26,0.985,0.718,0.837,2.35,0,[0.01,0.1,0]],[0.295,0.985,0.731,0.85,2.35,0,[0.03,0.13,0.01]],
    [0.33,0.97,0.748,0.799,2.35,0,[0.04,0.14,0.04]],[0.365,0.945,0.765,0.714,2.35,0,[0.05,0.14,0.08]],[0.395,0.94,0.786,0.689,2.35,0,[0.05,0.1,0.08]],[0.425,0.965,0.825,0.731,2.35,0,[0.03,0.04,0.07]],
    [0.455,1,0.842,0.79,2.35,0,[0.02,0,0.04]],[0.48,1.02,0.79,0.807,2.35,0,[0.01,0,0.01]],[0.5,1.03,0.68,0.773,2.35,0,[0,0,0.01]],[0.515,1,0.57,0.697,2.35,0,[0,0,0]],
    [0.527,0.86,0.476,0.603,2.35,0.1,[0,0,0]],[0.539,0.67,0.374,0.52,2.35,0.5,[0,0,0]],[0.549,0.47,0.272,0.42,2.35,0.8,[0,0,0]],[0.556,0.25,0.153,0.28,2.35,0.8,[0,0,0]]],
  lies:[0,0,0],ease:[0,0,0],hem:[0.09,-0.02],
  leg:[[0.045,0.0489,0.0478,0.0536,0.0551,0.7,0],[0.055,0.0458,0.0452,0.0494,0.0525,0.75,0],[0.07,0.0437,0.0426,0.0452,0.0499,0.9,0],[0.09,0.0458,0.0437,0.0442,0.0525,1,0],[0.11,0.0484,0.0452,0.0452,0.0556,1,0],
    [0.13,0.0473,0.0452,0.0468,0.0515,1,0],[0.147,0.0458,0.0442,0.0494,0.0447,1,0],[0.16,0.0465,0.0448,0.0543,0.044,1,0],[0.172,0.047,0.0454,0.0552,0.0448,1,0],[0.187,0.0482,0.0465,0.0543,0.0482,1,0],
    [0.21,0.0521,0.0498,0.0571,0.0549,1,0],[0.235,0.056,0.0538,0.0599,0.0633,1,0],[0.262,0.0577,0.056,0.061,0.0683,1,0],[0.288,0.0571,0.0549,0.0588,0.0661,1,0],[0.314,0.0476,0.0459,0.0476,0.0504,1,0],
    [0.331,0.0252,0.0252,0.0252,0.0252,1,0],[0.336,0,0,0,0,1,0]],
  tilt:0.08,
  shoe:{long:[0.055,0.114],wide:0.047,heel:0.86,at:0.05,sole:0.0195,lip:0.0025,spring:0.006,open:[0.034,0.039,0.036,0.062,0.066],toe:0.042,back:0.05,instep:[0.07,0.047],blunt:2.25,turn:0.005,
    upper:"#8A5A3C",under:"#F1EADB",tongue:"#A97650",tab:"#8A5A3C",inside:"#2A211C"}};
const BODYFULLER={
  trunk:[[0.205,0.95,0.62,0.72,2.2,0,[0,0,0]],[0.24,0.98,0.74,0.86,2.2,0,[0,0.04,0]],[0.275,0.97,0.8,0.85,2.2,0,[0,0.1,0]],[0.315,0.925,0.84,0.77,2.2,0,[0.08,0.14,0.06]],[0.35,0.9,0.83,0.72,2.2,0,[0.1,0.12,0.08]],
    [0.385,0.93,0.86,0.76,2.3,0,[0.06,0.08,0.05]],[0.43,1,0.89,0.83,2.4,0,[0,0,0]],[0.472,1.05,0.79,0.83,2.4,0,[0,0,0]],[0.506,0.97,0.62,0.75,2.2,0,[0,0,0]],[0.533,0.68,0.44,0.62,2,0.35,[0,0,0]],[0.549,0.44,0.3,0.48,2,0.7,[0,0,0]]],
  lies:[0.05,0.07,0.06],ease:[0.004,0.003,0.006],hem:[0.088,0],
  leg:[[0.046,0.054,0.052,0.068,0.066,0.35,0],[0.06,0.05,0.049,0.057,0.061,0.5,0],[0.082,0.048,0.047,0.048,0.056,0.85,0],[0.11,0.051,0.049,0.05,0.064,1,0],[0.137,0.05,0.049,0.053,0.06,1,0],
    [0.162,0.0515,0.052,0.065,0.056,1,0],[0.186,0.056,0.058,0.068,0.068,1,0.1],[0.212,0.06,0.062,0.073,0.08,1,0.2],[0.248,0.062,0.063,0.072,0.086,1,0.2],[0.282,0.06,0.06,0.064,0.078,1,0.2],
    [0.312,0.05,0.05,0.05,0.056,1,0],[0.33,0.028,0.028,0.028,0.028,1,0],[0.336,0,0,0,0,1,0]],
  tilt:0.085,
  shoe:{long:[0.052,0.116],wide:0.0485,heel:0.8,at:0.055,sole:0.021,lip:0.0035,spring:0.006,open:[0.036,0.04,0.04,0.066,0.068],toe:0.047,back:0.05,instep:[0.074,0.047],blunt:2.5,turn:0.008,
    upper:"#66727F",under:"#EFE8DA",tongue:"#8C97A2",tab:"#4E5964",inside:"#23272D"}};
const startFreeze=o=>{if(o&&typeof o==="object"){Object.values(o).forEach(startFreeze);Object.freeze(o);}return o;};
const BODYSTART=startFreeze(Object.assign(Object.create(null),{today:null,quiet:BODYQUIET,fuller:BODYFULLER}));
const bodyStartOf=n=>typeof n==="string"&&n in BODYSTART?n:"today";
/* the answer itself is kept where nothing else on the page can see it: every file the game loads can write to a plain name, so a pack could have changed it by one word */
const {bodyStart,bodyStartSet}=(()=>{let now="today";return {bodyStart:()=>now,
  bodyStartSet:n=>{n=bodyStartOf(n);if(n!==now){now=n;if(typeof T3!=="undefined")T3.peopleBad=null;}return n;}};})();
const bodyStartKey=()=>bodyStart()==="today"?"":"|from:"+bodyStart();   /* added to a body's key only when it is not today's, so every key there was is the string it was */
/* a value along heights Y (rising), one smooth curve through its points that never overshoots one (as hairCurve) */
function ringCurve(Y,V){const n=Y.length,d=[],m=new Array(n).fill(0);for(let i=0;i<n-1;i++)d.push((V[i+1]-V[i])/(Y[i+1]-Y[i]));
  for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){const h0=Y[i]-Y[i-1],h1=Y[i+1]-Y[i],w1=2*h1+h0,w2=h1+2*h0;m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i]);}
  m[0]=d[0];m[n-1]=d[n-2];
  return y=>{if(y<=Y[0])return V[0];if(y>=Y[n-1])return V[n-1];let i=0;while(i<n-2&&y>Y[i+1])i++;const h=Y[i+1]-Y[i],t=(y-Y[i])/h,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*V[i]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*V[i+1]+(t3-t2)*h*m[i+1];};}
/* a thick thing beside a narrow one: past `base` only a share `s` of it shows */
const softTo=(v,base,s)=>v<=base?v:base+s*(v-base);
/* a round of points at angle a (0 his front, to his left), `n` how square; at his back both ends of a round are the very same point, so a skin sewn there has no gap
   for the light to come through (the minus nought says which end it is: a pattern is laid round from it, shirtPaint) */
const ringPoint=(a,n,out,inn,f,b)=>{if(Math.abs(a)>3.14159)return [a<0?-0:0,-b];const s=Math.sin(a),c=Math.cos(a),q=2/n;return [Math.sign(s)*Math.pow(Math.abs(s),q)*(s>0?out:inn),Math.sign(c)*Math.pow(Math.abs(c),q)*(c>0?f:b)];};
/* a skin through rows of `n` points each: laid bottom to top, or (`down`) top to bottom, each row round from his back by his right */
function rowSkin(pos,n,down,more){const ix=[],R=pos.length/3/n;for(let i=0;i<R-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n;down?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1);}if(more)ix.push(...more);
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();garmentSeams(g);return g;}
/* one ring of his leg from its row, for a build: number i of it, in squares */
const legRing=(r,i,b)=>r[i]*b.height*(1+r[5]*(b.limbs-1))*(1+r[6]*(b.width-1));
/* HIS TRUNK FOR A BUILD, worked out from a row and his joints. Heights are from the ground, but for `at`, `z` and `hang`, which are asked from his back's joint, as what hangs on it is
   made. `ring(y)` his clothes and `own(y)` his body: [half as wide, forward, back]. `lim`: a thigh too thick for his hips shows only in part, so a narrow body keeps narrow hips. `out`:
   how much further out his arms hang where his hips are wider than his shoulders */
function startTrunk(R,J,b){const H=b.height,U=Math.abs(J.shoulder_l[1]),U1=U/b.width,sp=J.hips[2]+J.spine[2],cx=Math.abs(J.upleg_l[1]),fat=Math.max(0,b.width-1)/0.35,Y=R.trunk.map(r=>r[0]*H),
    along=i=>ringCurve(Y,R.trunk.map(r=>(r[i]+r[6][i-1]*fat)*(U+r[5]*(U1-U)))),n=ringCurve(Y,R.trunk.map(r=>r[4])),w0=along(1),f0=along(2),b0=along(3);
  const most=i=>Math.max(...R.leg.map(r=>r[0]>0.2?legRing(r,i,b):0)),o=most(1),mf=most(3),mb=most(4),leg=softTo(cx+o,U,0.3),lf=softTo(mf,0.68*U,0.35),lb=softTo(mb,0.72*U,0.35),low=y=>1-hsm(0.235*H,0.325*H,y);
  const own=[y=>Math.max(w0(y),1.02*leg*low(y)),y=>Math.max(f0(y),1.05*lf*low(y)),y=>Math.max(b0(y),1.05*lb*low(y))];   /* never narrower than the tops of his legs */
  /* as cloth lies over it: down to where he is widest his own shape, and from there it hangs, drawing in only a little */
  const cloth=own.map((c,i)=>{const s=R.lies[i],[a,z]=[[0.24,0.36],[0.27,0.37],[0.23,0.29]][i];if(!s)return c;let t=a*H;for(let y=t;y<=z*H;y+=0.005*H)if(c(y)>c(t))t=y;return y=>y>=t?c(y):Math.max(c(y),c(t)*(1-s*(t-y)/(0.1*H)));});
  const ring=y=>cloth.map(c=>c(y)),top=Y[Y.length-1],
    z=(x,y,s,e)=>{const h=cloth[s>0?1:2](y)+(e||0),q=n(y);return h*Math.pow(Math.max(0.0004,1-Math.pow(Math.min(1,Math.abs(x)/(cloth[0](y)+(e||0))),q)),1/q);};
  return {H,U,top,n,ring,own:y=>own.map(c=>c(y)),cx,lim:[(leg-cx)/o,lf/mf,lb/mb],collar:0.56*H-sp-0.021*H,sp,
    front:z,pt:(y,a,e)=>{const[w,f,k]=ring(y);return ringPoint(a,n(y),w+e,w+e,f+e,k+e);},
    at:y=>ring(y+sp),z:(x,y,s)=>z(x,y+sp,s),
    /* where hair that falls past his neck lies: on his back or his chest, and from his chest's height down clear of his belly and his seat */
    hang:(x,y,s)=>{const q=Math.min(y+sp,top-0.004*H),e=R.ease[0]*H;return Math.max(z(x,q,s,e),q<0.44*H?z(x,0.255*H,s,e+0.004*H):0);},
    out:Math.max(0,Math.min(0.06,(Math.max(own[0](0.275*H),own[0](0.315*H))-0.98*U)/(0.175*H)))};}
/* cloth round his trunk: rows of [height, how far off his clothes, the height it is put at if another, how much further in front, and how far it is closed in] */
function trunkShell(T,rows){const A=28,pos=[];rows.forEach(([y,e,put,fore,k])=>{for(let j=0;j<=A;j++){const a=-Math.PI+2*Math.PI*j/A,p=T.pt(y,a,e);if(fore&&Math.cos(a)>0)p[1]+=fore*Math.pow(Math.cos(a),0.7);
    pos.push(k?p[0]*k:p[0],(put===undefined?y:put)-T.sp,k?p[1]*k:p[1]);}});return rowSkin(pos,A+1);}
/* a flat piece lying on his front from height y0 down to y1, `half(v)` half as wide a share v of the way down, e off his clothes, its edge turned back by `edge` */
function trunkPatch(T,y0,y1,half,e,nu,nv,edge){const pos=[];for(let i=0;i<=nv;i++){const v=i/nv,y=y0+(y1-y0)*v;for(let j=0;j<=nu;j++){const x=half(v)*(2*j/nu-1);pos.push(x,y-T.sp,T.front(x,y,1,e)-(edge&&(j===0||j===nu||i===0||i===nv)?edge:0));}}return rowSkin(pos,nu+1,true);}
/* HIS LEG, ONE SKIN from inside his hips to the hem over his shoe, held by his hip, his knee, a joint half way between the two turns of his knee, and his ankle, so the knee
   bends with no seam and the hem goes with the shoe */
const LEGYS=[0.336,0.33,0.312,0.288,0.262,0.236,0.21,0.188,0.173,0.16,0.147,0.132,0.112,0.09,0.07,0.057,0.046];
function legSkin(M,s,R,T,col){const{J,skel,part,b,H}=M,sd=s==="l"?1:-1,A=18,pos=[],W=[],hy=skel.joints.hips[2]+skel.joints["upleg_"+s][2],cx=T.cx,Y=R.leg.map(r=>r[0]*H);
  const C=[1,2,3,4].map(i=>ringCurve(Y,R.leg.map(r=>{const y=r[0],k=T.lim[i<3?0:i-2];return legRing(r,i,b)*(k+(1-k)*(y>0.2?0:y>0.13?0.5*hsm(0.2,0.13,y):0.5+0.5*hsm(0.13,0.06,y)));}))),ring=y=>{const v=C.map(c=>c(y));v[1]=Math.min(v[1],cx-0.0015*H);return v;};   /* he has two legs: neither is over the middle */
  const put=(y,k,up)=>{const[o,i,f,q]=ring(y).map(v=>v*k),I=T.own(y),hold=hsm(0.15*H,0.205*H,y);
    for(let j=0;j<=A;j++){const a=-Math.PI+2*Math.PI*j/A,p=ringPoint(a,2.15,sd>0?o:i,sd>0?i:o,f,q),x=sd*cx+p[0];
      /* it stays inside his trunk, above his shirt's hem */
      const r=Math.pow(Math.pow(Math.abs(x)/I[0],2.2)+Math.pow(Math.abs(p[1])/(p[1]>0?I[1]:I[2]),2.2),1/2.2),u=r>0.955?1+(0.955/r-1)*hold:1,z=p[1]*u;
      pos.push(x*u-sd*cx,y+(up||0)+R.tilt*z*hsm(0.085*H,0.045*H,y)-hy,z);
      const kn=hsm(0.187,0.133,y/H),an=hsm(0.098,0.064,y/H);W.push(...(kn<=0.5?[1-2*kn,2*kn,0,0]:[0,2-2*kn,(2*kn-1)*(1-an),an]));}};
  LEGYS.forEach(y=>put(y*H,1));const lo=LEGYS[LEGYS.length-1]*H;put(lo,0.9,0.002*H);put(lo,0.82,0.012*H);   /* and its hem turned in */
  const g=rowSkin(pos,A+1,true),n=pos.length/3,at=new Uint16Array(n*4);for(let i=0;i<at.length;i++)at[i]=i%4;g.setAttribute("skinIndex",new THREE.BufferAttribute(at,4));g.setAttribute("skinWeight",new THREE.Float32BufferAttribute(W,4));
  T.leg=ring;T.lap=[0.24,0.19].map(y=>{const q=ring(y*H);return (q[0]+q[2])/2;});   /* how thick his thigh is near his hip and near his knee: his shirt lies over it as he sits */
  const half=halfJoint(J,"knee_"+s),m=part("upleg_"+s,g,"trousers",col,0,0,0,null,THREE.SkinnedMesh);M.root.updateMatrixWorld(true);m.bind(new THREE.Skeleton([J["upleg_"+s],half,J["knee_"+s],J["ankle_"+s]]));return m;}
/* a joint that turns half as far as another, beside it: cloth held by it keeps its thickness where a limb folds. It works its turn out
   whenever its place is worked out, so nothing has to be told that he moved */
function halfJoint(J,n){const j=J[n],o=new THREE.Object3D();o.name=n+"_half";j.parent.add(o);
  const set=()=>{o.quaternion.identity().slerp(j.quaternion,0.5);o.position.copy(j.position);},u=o.updateMatrixWorld,v=o.updateWorldMatrix;
  o.updateMatrixWorld=function(f){set();u.call(o,f);};o.updateWorldMatrix=function(p,c){set();v.call(o,p,c);};set();return o;}
/* HIS SHOE, one part of four skins, each in its colour: the sole, the upper from the sole over his toes and round his heel to the opening, the inside, and a tongue
   and a tab laid on it. In squares at the height of today's person, z from his ankle's joint, y from the ground */
function shoeMake(K,sd,wk,H){const A=28,R=8,ease=x=>hsm(0,1,x),lift=z=>K.spring*hsm(0.06,K.long[1],z);
  const edge=(a,out)=>{const zl=(K.long[0]+K.long[1])/2+out,p=ringPoint(a,K.blunt,1,1,zl,zl),z=(K.long[1]-K.long[0])/2+p[1],hw=K.wide*(z<K.at?K.heel+(1-K.heel)*ease((z+0.02)/(K.at+0.02)):1)+out;return [p[0]*hw-sd*K.turn*hsm(0.01,K.long[1],z),z];};
  /* the point of the upper an angle round (0 the toe), t of the way up from the sole to the opening */
  const skin=(a,t,out)=>{const u=1-t,c=Math.cos(a),s=Math.sin(a),F=Math.pow(Math.max(0,c),1.6),B=Math.max(0,-c),P=edge(a,out-0.001),o=[K.open[0]*s,(c>0?K.open[2]:K.open[1])*c],oy=K.open[4]*(1+c)/2+K.open[3]*(1-c)/2-0.007*s*s,m=0.45,
      hi=K.toe*F+K.back*B+(1-F-B)*0.046,y0=K.sole-0.003+lift(P[1]),x2=P[0]*(1-m)+o[0]*m*1.1,z2=(P[1]*(1-m)+o[1]*m)*(1-F)+K.instep[0]*F,y2=(hi*0.35+oy*0.65)*(1-F)+K.instep[1]*F,b=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];
    return [b[0]*P[0]+b[1]*P[0]*1.02+b[2]*x2+b[3]*o[0],b[0]*y0+b[1]*hi+b[2]*y2+b[3]*oy+out*t,b[0]*P[1]+b[1]*(P[1]+0.002*c)+b[2]*z2+b[3]*o[1]];};
  const round=j=>j===A?Math.PI:-Math.PI+2*Math.PI*j/A,wide=p=>[p[0]*wk,p[1],p[2]],same=L=>{L[L.length-1]=L[0].slice();return L;},all=[];   /* the two ends of a round, one point */
  const lay=(rows,col,down,more)=>all.push([rowSkin(rows.flat(2),rows[0].length,down,more),new THREE.Color(col)]),ringOf=f=>same(Array.from({length:A+1},(_,j)=>wide(f(round(j)))));
  const up=[];for(let i=0;i<=R;i++)up.push(ringOf(a=>skin(a,i/R,0)));up.push(ringOf(a=>{const p=skin(a,1,0);return [p[0]*0.9,p[1]-0.008,p[2]*0.9];}));lay(up,K.upper);   /* its rim turned in */
  const so=[[0,-0.005],[0.004,K.lip*0.4],[K.sole*0.55,K.lip],[K.sole,K.lip*0.7],[K.sole+0.001,-0.004]].map(([y,o])=>ringOf(a=>{const p=edge(a,o);return [p[0],y+lift(p[1]),p[1]];})),foot=[];
  /* under it, a flat fan to its own edge, from a point of its own a row lower */
  so.unshift(so[0].map(()=>[0,0,0.03]));lay(so,K.under);
  const rim=[ringOf(a=>{const p=skin(a,1,0);return [p[0]*0.93,p[1]-0.007,p[2]*0.93];})];rim.push(rim[0].map(()=>[0,K.open[3]-0.016,0]));lay(rim,K.inside);
  /* the tongue over his instep, before the opening, and the tab at his heel: patches on the upper, their edges in it */
  const patch=(a0,half,t0,nu,nv,col)=>{const rows=[];for(let i=0;i<=nv;i++)rows.push(Array.from({length:nu+1},(_,j)=>wide(skin(a0+half(i/nv)*(2*j/nu-1),t0+(1-t0)*i/nv,i===0||j===0||j===nu?-0.001:0.0022))));lay(rows,col);};
  patch(0,v=>0.5*Math.sqrt(Math.min(1,0.25+2.2*v)),0.4,4,7,K.tongue);patch(Math.PI,()=>0.42,0.3,4,3,K.tab);
  const pos=[],nor=[],col=[],ix=[];all.forEach(([g,c])=>{const o=pos.length/3,p=g.attributes.position;for(let i=0;i<p.count;i++)col.push(c.r,c.g,c.b);pos.push(...p.array);nor.push(...g.attributes.normal.array);g.index.array.forEach(i=>ix.push(o+i));});
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.scale(H,H,H);return g;}
/* his legs, his shoes, his seat and his shirt, and the collar and tie of the formal outfit, in place of today's; his hands, his arms, his neck and his head are bodyMake's own */
function startBody(M,trousers){const{J,skel,part,b,H,Lm,lk}=M,R=skel.start,T=skel.trunk,hip=skel.joints.hips[2];
  ["l","r"].forEach(s=>{legSkin(M,s,R,T,trousers);
    const ah=hip+skel.joints["upleg_"+s][2]+skel.joints["knee_"+s][2]+skel.joints["ankle_"+s][2],m=part("ankle_"+s,shoeMake(R.shoe,s==="l"?1:-1,1+0.5*(b.limbs-1),H),"shoe","#FFFFFF",0,-ah,0);m.material.vertexColors=true;});
  /* his seat, from inside his shirt down to between his legs, lit as the thighs beside it are, so no dark notch shows between them */
  {const A=24,pos=[];[[0.055,0,0],[0.054,0.74,0.74],[0.04,0.88,0.87],[0.018,0.955,0.935],[-0.01,0.97,0.935],[-0.03,0.965,0.87],[-0.05,0.925,0.75],[-0.066,0.795,0.6],[-0.076,0.5,0.4],[-0.079,0,0]].forEach(([y,k,d])=>{const[w,f,c]=T.ring(y*H+hip),W=Math.min(w,1.06*T.ring(0.25*H)[0])*k;
      for(let j=0;j<=A;j++){const p=ringPoint(-Math.PI+2*Math.PI*j/A,2.3,W,W,f*d,c*d);pos.push(p[0],y*H,p[1]);}});
    const g=rowSkin(pos,A+1,true),n=g.attributes.normal,p=g.attributes.position;
    for(let i=0;i<n.count;i++){let x=n.getX(i),y=n.getY(i),z=n.getZ(i);if(y>-0.05)continue;if(Math.hypot(x,z)<0.25)z=p.getZ(i)>=0?0.5:-0.5;y*=0.1;const l=Math.hypot(x,y,z);n.setXYZ(i,x/l,y/l,z/l);}
    part("hips",g,"trousers",trousers,0,0,0);}
  const hem=hip-(R.hem[0]*b.hang+R.hem[1])*H,[e0,e1,e2]=R.ease.map(e=>e*H),n=17;T.hem=hem;
  {const rows=[[hem,-0.012*H,hem+0.012*H,e2],[hem,-0.002*H,hem+0.001*H,e2]];   /* its hem turned under */
    for(let i=0;i<=n;i++){const t=i/n,y=hem+(T.top-hem)*t;rows.push([y,e0+e1*(1-hsm(0,0.3,t)),undefined,e2*(1-hsm(0.235*H,0.31*H,y))]);}
    rows.push([T.top,0,T.top+0.003*H,0,0.8],[T.top,0,T.top,0,0.15]);part("spine",trunkShell(T,rows),"shirt",lk.shirt,0,0,0).material.side=THREE.DoubleSide;}   /* its inside is cloth too, seen under a hem that stands off a bent thigh */
  if(lk.outfit==="formal"){const y=0.517*H,len=0.2*H;part("spine",trunkPatch(T,y,y-0.42*len,v=>Math.max(0.001,0.32*T.U*(1-v)),e0+0.002*H,6,6),"collar","#F2F1EA",0,0,0);
    part("spine",trunkPatch(T,y-0.05*len,y-0.72*len,v=>0.062*T.U*(0.8+0.5*v),e0+0.007*H,4,8,0.003*H),"necktie","#8E2F3C",0,0,0);}}
/* an apron on it: its bib, and its skirt round his front from his waist to the middle of his thighs */
function startApron(M){const{part,H,skel}=M,T=skel.trunk,e=skel.start.ease[0]*H+0.007*H,A=16,pos=[];
  part("spine",trunkPatch(T,0.505*H,0.33*H,v=>T.U*(0.5+0.12*v),e,8,6,0.003*H),"apron","#EFE9DC",0,0,0).material.side=THREE.DoubleSide;
  [0.335,0.32,0.3,0.27,0.235,0.2,0.165].forEach(y=>{for(let j=0;j<=A;j++){const p=T.pt(y*H,2*j/A-1,e+0.007*H*hsm(0.33,0.26,y));pos.push(p[0],y*H-T.sp,p[1]);}});
  part("spine",rowSkin(pos,A+1,true),"apron","#EFE9DC",0,0,0).material.side=THREE.DoubleSide;}
/* a plait's middle line over his chest: his trunk is squarer than today's, its front as far out beside his arm as in the middle, so on a wide person a plait hung where today's
   hangs went into his shirt. Each of its points is brought forward until the plait, as thick as it is, lies on what is under it, and a little on either side with it, so it comes over his shoulder in one curve */
function plaitOver(M,cv,sd){const{r,hc}=M,P=cv.getPoints(24),L=P.map(p=>{const x=Math.abs(p.x)/r,y=(p.y-hc)/r;return Math.max(0,Math.max(...[-0.17,-0.08,0,0.08,0.17].map(d=>M.torso(x+d,y,1)))+0.12-p.z/r)*hsm(-0.8,-1.05,y);});
  let S=L.slice();for(let k=0;k<4;k++)S=S.map((v,i)=>Math.max(L[i],(S[Math.max(0,i-1)]+v+S[Math.min(24,i+1)])/3));return P.map((p,i)=>{p.z+=S[i]*r;return p;});}
/* a jacket's body on it: round his trunk's own rings, off his shirt all the way, up to the collar ring its hood is sewn to; answers what its hood asks */
function startJacket(M,col,rib,inside){const{part,H,skel}=M,T=skel.trunk,sx=T.U*JACKETFIT[0],sz=T.U*0.85*JACKETFIT[1],hem=T.hem-0.014*H,top=T.collar,E=0.023*H,high=0.455*H,gap=y=>JACKETGAP[0]+(JACKETGAP[1]-JACKETGAP[0])*hsm(0.4*H,0.54*H,y);
  const shell=rows=>{const A=28,pos=[];rows.forEach(([y,e,k])=>{const g=gap(y),q=JACKETNECK,fore=0.005*H*(1-hsm(0.235*H,0.31*H,y));k=k||0;for(let j=0;j<=A;j++){const a=g+(2*Math.PI-2*g)*j/A,p=T.pt(Math.min(high,Math.max(y,0.2*H)),a>Math.PI?a-2*Math.PI:a,e);if(Math.cos(a)>0)p[1]+=fore*Math.pow(Math.cos(a),0.7);
      pos.push(p[0]*(1-k)+q*sx*Math.sin(a)*k,y-T.sp,p[1]*(1-k)+q*sz*Math.cos(a)*k);}});return rowSkin(pos,A+1);};
  const rows=[];for(let i=0;i<=8;i++)rows.push([hem+0.02*H+(high-hem-0.02*H)*i/8,E]);for(let i=1;i<=5;i++)rows.push([high+(top+T.sp-high)*i/5,E,Math.pow(i/5,1.6)]);const body=shell(rows);   /* from his chest to the collar in one curve: drawn in under his collar bones and out again it made a beak */
  part("spine",body,"jacket",col,0,0,0);{const m=part("spine",body,"jacket",inside,0,0,0).material;m.side=THREE.BackSide;m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=2;}   /* the lining a hair behind the cloth it is the back of: where a fold is seen edge on, the two took turns, a pale line of dashes */
  part("spine",shell([[hem,E-0.004*H],[hem+0.028*H,E-0.002*H]]),"jacket",rib,0,0,0).material.side=THREE.DoubleSide;
  return {top,sx,sz,gap:gap(top+T.sp)};}
/* WHERE ONE CLOTH LIES OVER ANOTHER. Under each point of the outer one, the triangle of the inner one it lies over and its share of each corner; both are asked flat, by two numbers a
   point: how high it is and `u` how far across (or how far round). Each answer is [point, its corners a, b, c, their shares], or nothing where nothing lies under it */
function clothUnder(U,Y,ask,u2,y2,I,ok){const out=[],K=0.02,rows=new Map();
  for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],l=Math.min(y2[a],y2[b],y2[c]),h=Math.max(y2[a],y2[b],y2[c]);for(let k=Math.floor(l/K);k<=Math.floor(h/K);k++){if(!rows.has(k))rows.set(k,[]);rows.get(k).push(a,b,c);}}
  ask.forEach(i=>{const L=rows.get(Math.floor(Y[i]/K));if(!L)return;for(let t=0;t<L.length;t+=3){const a=L[t],b=L[t+1],c=L[t+2];if(ok&&!ok(i,a,b,c))continue;let A=u2[a],B=u2[b],C=u2[c],x=U[i];
      if(!ok){const m=Math.max(A,B,C);if(m-Math.min(A,B,C)>Math.PI){if(m-A>Math.PI)A+=2*Math.PI;if(m-B>Math.PI)B+=2*Math.PI;if(m-C>Math.PI)C+=2*Math.PI;if(x<0)x+=2*Math.PI;}}   /* round his back, where the count starts again */
      const d=(B-A)*(y2[c]-y2[a])-(C-A)*(y2[b]-y2[a]);if(Math.abs(d)<1e-12)continue;const v=((x-A)*(y2[c]-y2[a])-(C-A)*(Y[i]-y2[a]))/d,w=((B-A)*(Y[i]-y2[a])-(x-A)*(y2[b]-y2[a]))/d;if(v<-1e-6||w<-1e-6||v+w>1+1e-6)continue;
      out.push([i,a,b,c,1-v-w,v,w]);return;}});return out;}
/* HIS CLOTHES LIE OVER HIS THIGHS AS HE WALKS: what hangs below his waist is set out to where a leg stands under it, in front and
   behind, and falls back to where it was made as he stands (or where `rest` says so); then each piece is set out to clear the one under it, his shirt, his apron, his jacket in turn,
   so no cloth comes through another. Not while he is seated (t3SitCloth bends it then). Where each point of his clothes lies on his trunk, and over which cloth, is worked out once a body */
function clothOver(B,rest){const U=B.userData,S=U.skel,T=S.trunk;if(U.cloth||U.light)return;const J=U.joints,H=T.H;
  const L=["l","r"].map(s=>{const a=-J["upleg_"+s].rotation.x,b=a-J["knee_"+s].rotation.x,l=-J["knee_"+s].position.y;return {a,b,y:l*Math.cos(a),z:l*Math.sin(a)};}),still=rest||L.every(q=>Math.abs(q.a)<0.06&&Math.abs(q.b)<0.06)||J.hips.rotation.x!==0;
  if(still&&!U.over)return;U.over=!still;if(!U.drape)U.drape=clothDrape(B);
  /* how far a leg stands out on a side at a depth under his hip's joint, `c` half as thick there: his thigh, below his knee his shin (behind him, where a knee folds, both), and cloth over his knee hangs straight down from it */
  const ends=(q,sg,d,c)=>{if(d<0)return c*Math.max(0,1+d/(0.045*H));const k=c/Math.cos(q.a),up=d<=q.y?d*sg*Math.tan(q.a)+k:sg*q.z+k;return d>q.y||sg<0?Math.max(up,sg*q.z+(d-q.y)*sg*Math.tan(q.b)+c/Math.cos(q.b)):up;};
  const out=L.map(q=>hsm(0.05,0.4,Math.abs(q.a)));   /* a thigh swung out of his shirt's own round stands wider in it than it did under him */
  U.drape.forEach(({g,p,all,V,n,same,under,over})=>{const P=g.attributes.position.array,N=g.attributes.normal;all.forEach(i=>{P[3*i]=p[3*i];P[3*i+2]=p[3*i+2];});   /* from as it was made, each step */
    for(const v of V){let add=0;if(!still)for(let k=0;k<2;k++){if(!v.near[k])continue;const q=L[k],c=v.c[k]+0.006*H;
        /* the cloth runs from his belly to where the leg lifts its hem, and never inside the leg on the way */
        add=Math.max(add,v.near[k]*Math.max((ends(q,v.sg,v.yl,c)-v.foot)*v.t,ends(q,v.sg,v.y,c)-v.cl));}
      P[3*v.i+2]=v.z+v.sg*add*v.side;P[3*v.i]=v.x*(1+(still?0:v.wide*out[v.x>0?0:1]));}
    if(!still)for(let pass=0;pass<2;pass++){   /* over the cloth under it: its own points, then what of that cloth stands between them, its points and the middles of its edges */
      under.forEach(({q,p:Q,e})=>q.forEach(([i,a,b,c,x,y,w,sg])=>{const z=x*Q[3*a+2]+y*Q[3*b+2]+w*Q[3*c+2]+sg*e;if((P[3*i+2]-z)*sg<0)P[3*i+2]=z;}));
      over.forEach(({q,p:Q,e,I})=>q.forEach(([i,a,b,c,x,y,w,sg])=>{const d=((Q[3*I[2*i]+2]+Q[3*I[2*i+1]+2])/2+sg*e-x*P[3*a+2]-y*P[3*b+2]-w*P[3*c+2])*sg;if(d>0){const k=sg*d/(x*x+y*y+w*w);P[3*a+2]+=k*x;P[3*b+2]+=k*y;P[3*c+2]+=k*w;}}));}
    g.attributes.position.needsUpdate=true;if(still)N.array.set(n);else{g.computeVertexNormals();const a=N.array;same.forEach(l=>{let x=0,y=0,z=0;l.forEach(i=>{x+=a[3*i];y+=a[3*i+1];z+=a[3*i+2];});const d=Math.hypot(x,y,z)||1;l.forEach(i=>{a[3*i]=x/d;a[3*i+1]=y/d;a[3*i+2]=z/d;});});}
    N.needsUpdate=true;g.computeBoundingSphere();});}
const CLOTHS=["shirt","collar","necktie","apron","jacket"];   /* the inner one first */
function clothDrape(B){const U=B.userData,S=U.skel,T=S.trunk,J=U.joints,H=T.H,X=[J.upleg_l.position.x,J.upleg_r.position.x],y0=S.joints.upleg_l[2]-S.joints.spine[2],top=0.1*H,made=[],lows={};
  const own=J.spine.children.filter(o=>o.isMesh&&CLOTHS.includes(o.userData.wears)).filter((o,i,l)=>l.findIndex(q=>q.geometry===o.geometry)===i).sort((a,b)=>CLOTHS.indexOf(a.userData.wears)-CLOTHS.indexOf(b.userData.wears));   /* a jacket's lining is its own cloth from behind: one skin, worked out once */
  own.forEach(o=>{const p=o.geometry.attributes.position.array;let l=0;for(let i=1;i<p.length;i+=3)l=Math.min(l,p[i]);lows[o.userData.wears]=Math.min(lows[o.userData.wears]||0,l);});
  return own.map(o=>{const g=o.geometry,wears=o.userData.wears,low=lows[wears],p=g.attributes.position.array.slice(),N=p.length/3,V=[],same=new Map(),x=new Float64Array(N),y=new Float64Array(N);
    for(let i=0;i<N;i++){x[i]=p[3*i];y[i]=p[3*i+1];const z=p[3*i+2],k=[x[i],y[i],z].map(v=>Math.round(v*1e5)).join();if(!same.has(k))same.set(k,[]);same.get(k).push(i);if(y[i]>=top)continue;
      const sg=z>=0?1:-1,R=T.leg(Math.max(y[i]+T.sp,0.1*H)),w=X.map((h,k)=>(k?-1:1)*(x[i]-h)>0?R[0]:R[1]),near=X.map((h,k)=>y[i]+T.sp>0.33*H?0:1-hsm(1.05*w[k],2.2*w[k],Math.abs(x[i]-h)));if(!near[0]&&!near[1])continue;
      V.push({i,z,sg,cl:T.z(x[i],y[i],sg),near,c:X.map((h,k)=>{const c=Math.max(R[sg>0?2:3],T.leg(Math.max(y[i]+T.sp,0.1*H)+0.04*H)[sg>0?2:3])*Math.pow(1-Math.pow(Math.min(0.9,Math.abs(x[i]-h)/w[k]),2.15),1/2.15);return c+(Math.min(c,0.955*T.z(x[i],y[i],sg))-c)*hsm(0.15*H,0.205*H,y[i]+T.sp);}),x:x[i],
        wide:Math.max(0,(T.cx+Math.max(...[0,0.02,0.04].map(d=>T.leg(y[i]+T.sp-d*H)[0]))+0.003*H)/(0.975*T.at(y[i])[0])-1),t:Math.pow(Math.max(0,top-y[i])/(top-low),1.7),side:Math.min(1,Math.abs(z)/(0.22*T.at(y[i])[sg>0?1:2])),foot:T.z(x[i],low,sg),y:y0-y[i],yl:Math.max(0,y0-low)});}
    /* what is asked of it: `all` its points as high as his legs move them, and `I` two by two the ends of its edges there (a point being both ends of its own) */
    const reach=top+0.03*H,all=[],I=[],seen=new Set(),ix=g.index.array;for(let i=0;i<N;i++)if(y[i]<reach){all.push(i);I.push(i,i);}
    for(let t=0;t<ix.length;t+=3)for(let k=0;k<3;k++){const a=Math.min(ix[t+k],ix[t+(k+1)%3]),b=Math.max(ix[t+k],ix[t+(k+1)%3]),id=a*65536+b;if(y[a]<reach&&y[b]<reach&&!seen.has(id)){seen.add(id);I.push(a,b);}}
    const side=i=>p[3*i+2]>=0?1:-1,mid=(A,B)=>(A+B)/2,edge=[...Array(I.length/2).keys()],me={wears,p,x,y,side,I,ix:ix.filter((_,k,l)=>Math.min(y[l[k-k%3]],y[l[k-k%3+1]],y[l[k-k%3+2]])<reach),g,all,ex:edge.map(k=>mid(x[I[2*k]],x[I[2*k+1]])),ey:edge.map(k=>mid(y[I[2*k]],y[I[2*k+1]])),edge},
      lies=(X,Y,ask,sd,C)=>clothUnder(X,Y,ask,C.x,C.y,C.ix,(i,a,b,c)=>sd(i)===C.side(a)&&sd(i)===C.side(b)&&sd(i)===C.side(c)).map(q=>[...q,sd(q[0])]);
    const inner=made.filter(q=>q.wears!==wears),e=0.005*H,under=inner.map(C=>({q:lies(x,y,all,side,C),p:C.g.attributes.position.array,e})),
      over=inner.map(C=>({q:lies(C.ex,C.ey,C.edge.filter(k=>C.side(C.I[2*k])===C.side(C.I[2*k+1])),k=>C.side(C.I[2*k]),me),p:C.g.attributes.position.array,e,I:C.I}));made.push(me);
    return {g,p,all,V,under,over,n:g.attributes.normal.array.slice(),same:[...same.values()].filter(l=>l.length>1)};});}
/* HIS BODY GIVES WHERE THE MOTORBIKE IS (in place of t3SitPress): seated, what he wears from his chest down is set out of the seat, the backbone, the tail, the battery and
   the frame, up or to its own side, whichever is nearer, and the front of his chest is pressed in behind the mirrors and his hands, `k` of the way as he sits down. The
   bike's flat-sided parts are read off its own shapes, once a motorbike. Off the seat every piece is as it was made (sitUnfit) */
const SITSOLID=/^(seat|spine|tail|battery|frame|stripe|fairing)$/,SITOVER=/^(seat|spine|tail)$/;let SITPARTS=null;
function sitParts(lib){if(SITPARTS&&SITPARTS.of===lib)return SITPARTS;const solid=[],mirror=[];lib({...(lib.colourways&&lib.colourways[0]),stand:"up"}).forEach(q=>{const m=/^mirror_[lr]$/.test(q.part);if(!m&&!SITSOLID.test(q.part))return;
    const P=t3BakeParts([q],h=>h).pos,v=i=>new THREE.Vector3(P[i],P[i+1],P[i+2]),c=new THREE.Vector3(),box=new THREE.Box3(),F=[];for(let i=0;i<P.length;i+=3){c.add(v(i));box.expandByPoint(v(i));}c.multiplyScalar(3/P.length);if(m){mirror.push(box);return;}
    for(let i=0;i<P.length;i+=9){const a=v(i),n=v(i+3).sub(a).cross(v(i+6).sub(a));if(n.length()<1e-10)continue;n.normalize();if(n.dot(c.clone().sub(a))>0)n.negate();F.push([n.x,n.y,n.z,n.dot(a)]);}
    solid.push({F,box,over:SITOVER.test(q.part)});});
  return SITPARTS={of:lib,solid,mirror};}
function sitFit(B,place,k){const U=B.userData,C=U.cloth,lib=t3BikeModel(),J=U.joints,V=THREE.Vector3;if(!C||(place&&(!lib||!lib.points)))return;const H=U.skel.build.height,sc=B.scale.y||1;k=k===undefined?1:hsm(0,1,k);
  B.updateWorldMatrix(true,true);const at0=place||(q=>new V(...q).applyQuaternion(B.quaternion).add(B.position).toArray()),O=new V(...at0([0,0,0])),toBike=new THREE.Matrix4().makeBasis(new V(...at0([1,0,0])).sub(O),new V(0,1,0),new V(...at0([0,0,1])).sub(O)).setPosition(O).invert(),m=new THREE.Matrix4(),back=new THREE.Matrix4(),v=new V();
  const now=[k,C.k,C.f].concat(m.multiplyMatrices(toBike,J.hips.matrixWorld).elements.slice(0,16),J.upleg_l.quaternion.x,J.upleg_r.quaternion.x);if(U.fit&&U.fit.now.every((q,i)=>Math.abs(q-now[i])<1e-6))return;
  if(!U.fit){U.fit={legs:[]};B.traverse(o=>{if(o.isMesh&&o.userData.wears==="trousers")U.fit.legs.push({o,rest:o.geometry.attributes.position.array.slice()});});}
  const F=U.fit,front=C.parts.filter(q=>CLOTHS.includes(q.o.userData.wears)).sort((a,b)=>CLOTHS.indexOf(a.o.userData.wears)-CLOTHS.indexOf(b.o.userData.wears));
  if(F.bent&&F.bent.k===C.k&&F.bent.f===C.f)front.forEach((q,i)=>q.o.geometry.attributes.position.array.set(F.bent.p[i]));else F.bent={k:C.k,f:C.f,p:front.map(q=>q.o.geometry.attributes.position.array.slice())};F.now=now;   /* from how the bend of his waist left them, never from the last fit */
  const {solid,mirror}=place?sitParts(lib):{solid:[],mirror:[]};if(!F.nets)F.nets=clothNets(front,H);
  /* what sits on the saddle lies flat over it: raised to its top a little past its sides as well, so no edge of cloth crosses under it */
  const over=p=>{const x=Math.sign(p.x)*Math.max(0,Math.abs(p.x)-0.03);for(const q of solid){if(!q.over)continue;let up=9,inn=true;for(const f of q.F){const e=f[0]*x+f[1]*p.y+f[2]*p.z-f[3]-0.005;if(f[1]<-0.5)continue;if(e>=-1e-6){inn=false;break;}if(f[1]>0.05)up=Math.min(up,-e/f[1]);}if(inn&&up<0.13)p.y+=up+1e-4;}};
  const out=(p,side,G)=>{for(let t=0;t<4;t++){let moved=false;for(const q of solid){const b=q.box;if(p.x<b.min.x-G||p.x>b.max.x+G||p.y<b.min.y-G||p.y>b.max.y+G||p.z<b.min.z-G||p.z>b.max.z+G)continue;let up=9,sw=9,inn=true;
        for(const f of q.F){const e=f[0]*p.x+f[1]*p.y+f[2]*p.z-f[3]-G;if(e>=-1e-6){inn=false;break;}if(f[1]>0.05)up=Math.min(up,-e/f[1]);const n=f[0]*side;if(n>0.05)sw=Math.min(sw,-e/n);}
        if(!inn||Math.min(up,sw)>8)continue;if(up<sw)p.y+=up+1e-4;else p.x+=side*(sw+1e-4);moved=true;}if(!moved)break;}};
  /* his chest behind the mirrors and his hands */
  const hand=(U.skel.limb.hand||0.04)*sc,stop=mirror.map(b=>({x:[b.min.x-0.012,b.max.x+0.012],y:(b.min.y+b.max.y)/2,r:0.03,z:b.min.z-0.006}));
  if(place)["l","r"].forEach(s=>{const g=lib.points["grip_"+s];if(g)stop.push({x:[g[0]-hand*0.8,g[0]+hand*0.8],y:g[1],r:hand*0.6,z:g[2]-hand*0.75});});
  const at=j=>new V().setFromMatrixPosition(j.matrixWorld).applyMatrix4(toBike),P=front.map(q=>{m.multiplyMatrices(toBike,q.o.matrixWorld);const p=q.o.geometry.attributes.position,l=[];for(let i=0;i<p.count;i++)l.push(new V().fromBufferAttribute(p,i).applyMatrix4(m));return l;}),nk=at(J.neck),z0=at(J.chest).z+0.01;
  stop.forEach(t=>{t.need=0;P.forEach(l=>l.forEach(p=>{if(p.z>t.z&&Math.abs(p.y-t.y)<t.r&&p.x>t.x[0]-0.02&&p.x<t.x[1]+0.02)t.need=Math.max(t.need,p.z-t.z);}));t.need=Math.min(t.need,0.075*sc);});
  const bump=(y,t)=>{const d=Math.max(0,Math.abs(y-t.y)-t.r)/(y>t.y?0.062*sc:0.085*sc);return d>=1?0:(1-d*d)*(1-d*d);};
  /* his lap: his thighs, from hip to knee, which his clothes lie over */
  const lap=["l","r"].map(s=>[at(J["upleg_"+s]),at(J["knee_"+s])]),LR=U.skel.trunk.lap.map(r=>r*sc),ab=new V(),pp=new V(),q0=new V();
  const onLap=(w,more)=>lap.forEach(([a,b],i)=>{const sd=i?-1:1;if(w.x*sd<0)return;ab.copy(b).sub(a);const t=Math.max(0,Math.min(1,pp.copy(w).sub(a).dot(ab)/ab.lengthSq()));if(t<=0)return;const r=LR[0]+(LR[1]-LR[0])*t+more;
    if((w.x-a.x-ab.x*t)*sd>0)w.y=Math.max(w.y,w.y+(a.y+ab.y*t-0.1*r-w.y)*Math.min(1,t/0.22));   /* beside his thigh a hem comes up as far as its middle, from where it hangs at his hip */
    pp.copy(w).sub(a).addScaledVector(ab,-t);if(pp.length()>=r)return;q0.copy(pp);
    pp.y=Math.max(0.25*r,pp.y);pp.x+=sd*0.15*r;pp.z*=0.5;pp.normalize();const e=q0.dot(pp),c=q0.lengthSq()-r*r;w.addScaledVector(pp,(-e+Math.sqrt(Math.max(0,e*e-c)))*Math.min(1,t/0.25));});
  /* each piece in turn, the inner one first: it goes with the cloth under it, then off his thighs and out of the bike, and between those a point is drawn half way to where its neighbours
     were moved, so no corner of a hem is thrown out alone; at the end it stands off the cloth under it as far as it was made to */
  const high=Math.max(...lap.map(([a,b])=>Math.max(a.y,b.y)+LR[0]+0.08*sc),...solid.map(q=>q.box.max.y+0.01)),done=[];front.forEach((q,n)=>{const N=F.nets[n],l=P[n],W=[],more=(q.o.userData.wears==="shirt"?0.0085:q.o.userData.wears==="jacket"?0.022:0.014)*sc,w=new V();
    if(N.twin!==undefined){done.push(done[N.twin]);return;}
    if(N.goes!==undefined){const D=done[N.goes];l.forEach(p=>W.push(p.clone()));N.on.forEach(([,i,a,b,c,x,y,z])=>W[i].addScaledVector(D.all[a],x).addScaledVector(D.all[b],y).addScaledVector(D.all[c],z));if(solid.length)W.forEach(p=>{over(p);out(p,p.x>=0?1:-1,0.005);});done.push({w:W,n:netNormals(N,W)});return;}
    const base=l.map(p=>{const w=p.clone(),f=Math.max(0,Math.min(1,(w.z-z0)/(0.05*sc)));if(f>0&&stop.length){let push=0;stop.forEach(t=>push=Math.max(push,t.need*bump(w.y,t)));w.z=Math.max(w.z-push*f,Math.abs(w.x)<0.09*sc&&w.y>nk.y-0.12*sc?Math.min(w.z,nk.z+0.0575*sc+more+(nk.y-w.y)*0.25):-9);}return w;});
    base.forEach(p=>W.push(p.clone()));N.on.forEach(([h,i,a,b,c,x,y,z])=>{const D=done[h];W[i].copy(base[i]).addScaledVector(D.d[a],x).addScaledVector(D.d[b],y).addScaledVector(D.d[c],z);});
    const low=N.first.map((i,k)=>k).filter(k=>base[N.first[k]].y<high),d=N.first.map(()=>new V());   /* what is over his thighs and the bike cannot be moved by them, and is not asked */
    const push=last=>low.forEach(k=>{const p=W[N.first[k]];onLap(p,more);if(solid.length){over(p);if(last)out(p,p.x>=0?1:-1,0.005);}});
    for(let t=solid.length?4:2;t--;){push(false);low.forEach(k=>{const i=N.first[k];d[k].copy(W[i]).sub(base[i]);});low.forEach(k=>{const i=N.first[k],L=N.near[k];w.set(0,0,0);for(const j of L)w.add(d[j]);w.multiplyScalar(1/L.length);W[i].copy(base[i]).add(w.lerp(d[k],0.5));});}
    push(false);N.on.forEach(([h,i,a,b,c,x,y,z,e])=>{if(N.of[i]!==i)return;const D=done[h],p=W[i];w.set(0,0,0).addScaledVector(D.n[a],x).addScaledVector(D.n[b],y).addScaledVector(D.n[c],z);const g=w.length();if(g<0.2)return;w.multiplyScalar(1/g);
      const s=e*sc-(p.x-x*D.w[a].x-y*D.w[b].x-z*D.w[c].x)*w.x-(p.y-x*D.w[a].y-y*D.w[b].y-z*D.w[c].y)*w.y-(p.z-x*D.w[a].z-y*D.w[b].z-z*D.w[c].z)*w.z;if(s>0)p.addScaledVector(w,s);});push(true);
    W.forEach((p,i)=>{if(N.of[i]!==i)p.copy(W[N.of[i]]);});done.push({w:W,d:W.map((p,i)=>p.clone().sub(base[i])),all:W.map((p,i)=>p.clone().sub(l[i])),n:netNormals(N,W)});});
  /* and what is under a cloth is drawn in where it stands before it: a hem on a thigh ends under the hem over it */
  for(let n=front.length;n--;){const N=F.nets[n],D=done[n],w=new V();if(N.in)N.in.forEach(([h,i,a,b,c,x,y,z])=>{const p=done[h].w[i];w.set(0,0,0).addScaledVector(D.n[a],x).addScaledVector(D.n[b],y).addScaledVector(D.n[c],z);const g=w.length();if(g<0.2)return;w.multiplyScalar(1/g);
    const s=(p.x-x*D.w[a].x-y*D.w[b].x-z*D.w[c].x)*w.x+(p.y-x*D.w[a].y-y*D.w[b].y-z*D.w[c].y)*w.y+(p.z-x*D.w[a].z-y*D.w[b].z-z*D.w[c].z)*w.z+0.003*sc;if(s>0)p.addScaledVector(w,-s);});}
  front.forEach((q,n)=>{m.multiplyMatrices(toBike,q.o.matrixWorld);back.copy(m).invert();const p=q.o.geometry.attributes.position,D=done[n];P[n].forEach((w,i)=>{v.copy(w).lerp(D.w[i],k).applyMatrix4(back);p.setXYZ(i,v.x,v.y,v.z);});p.needsUpdate=true;});
  /* his trousers: his seat's front drawn in with his shirt's, and every piece out of the bike */
  if(!place)return;const tuck=t3SitPose(B).tuck;
  F.legs.forEach(({o,rest})=>{const p=o.geometry.attributes.position,sk=o.isSkinnedMesh,side=/_l$/.test(o.parent.name)?1:/_r$/.test(o.parent.name)?-1:0,bm=new THREE.Matrix4(),t=new THREE.Matrix4(),w0=new V();if(!sk)m.multiplyMatrices(toBike,o.matrixWorld);
    for(let i=0;i<p.count;i++){v.fromArray(rest,3*i);w0.copy(v);if(sk){
        /* the thigh under his shirt, out of sight: thinner, so it never shows through the cloth over it */
        const hid=Math.max(0,Math.min(1,(v.y/H+0.066)/0.03));v.x*=1-0.32*hid;v.z*=1-0.32*hid;const e=bm.elements;e.fill(0);for(let q=0;q<4;q++){const w=o.geometry.attributes.skinWeight.array[4*i+q];if(!w)continue;t.multiplyMatrices(o.skeleton.bones[q].matrixWorld,o.skeleton.boneInverses[q]);for(let c=0;c<16;c++)e[c]+=w*t.elements[c];}
        m.multiplyMatrices(toBike,bm).multiply(o.bindMatrix);}
      else if(v.z>0)v.z*=1-tuck-0.13-0.17*hsm(-0.06,-0.02,v.y/H);
      back.copy(m).invert();v.applyMatrix4(m);if(!side)over(v);out(v,side||(v.x>=0?1:-1),side?0.009:0.005);w0.lerp(v.applyMatrix4(back),k);p.setXYZ(i,w0.x,w0.y,w0.z);}
    p.needsUpdate=true;});}
/* what is kept of the pieces that fit is made on, once as he sits down: which points are one (`of`), the first of each and its neighbours, and where each lies on the cloth under it, asked round him:
   [which piece, its point, three corners there, their shares, how far off it stands], and `in` the other way about, where each point under it lies in it. A jacket's lining goes where its cloth goes (`twin`), and so does the band at its hem (`goes`) */
function clothNets(front,H){const nets=[];front.forEach((q,n)=>{const p=q.p,N=p.length/3,wears=q.o.userData.wears,ix=q.o.geometry.index.array,t=front.findIndex((r,k)=>k<n&&r.o.userData.wears===wears&&r.p.length===p.length&&r.p.every((v,i)=>v===p[i]));if(t>=0){nets.push({twin:t});return;}
    const id=new Map(),of=[],first=[],near=[],slot={};for(let i=0;i<N;i++){const k=[0,1,2].map(c=>Math.round(p[3*i+c]*1e6)).join();if(!id.has(k)){id.set(k,i);slot[i]=first.length;first.push(i);near.push(new Set([slot[i]]));}of.push(id.get(k));}
    for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){const a=slot[of[ix[i+k]]],b=slot[of[ix[i+(k+1)%3]]];near[a].add(b);near[b].add(a);}
    const me={of,first,near:near.map(s=>[...s]),ix,p,wears,u:Array.from({length:N},(_,i)=>Math.atan2(p[3*i],p[3*i+2])),y:Array.from({length:N},(_,i)=>p[3*i+1]),all:[...Array(N).keys()],on:[]};
    const within=()=>{me.in=[];nets.forEach((C,h)=>{if(C.twin!==undefined||C.goes!==undefined||C.wears===wears)return;clothUnder(C.u,C.y,C.all,me.u,me.y,ix).forEach(q=>me.in.push([h,...q]));});};
    const cloth=nets.findIndex(C=>C.wears===wears&&wears==="jacket");
    if(cloth>=0){const C=nets[cloth],low=Math.min(...C.y)+1e-6;me.goes=cloth;clothUnder(me.u,me.y.map(y=>Math.max(y,low)),me.all,C.u,C.y,C.ix).forEach(q=>me.on.push([cloth,...q]));within();nets.push(me);return;}
    front.slice(0,n).forEach((r,h)=>{const C=nets[h];if(C.twin!==undefined||C.wears===wears||/^(collar|necktie)$/.test(C.wears))return;clothUnder(me.u,me.y,me.all,C.u,C.y,C.ix).forEach(([i,a,b,c,x,y,z])=>{
        const g=Math.hypot(...[0,1,2].map(k=>p[3*i+k]-x*C.p[3*a+k]-y*C.p[3*b+k]-z*C.p[3*c+k]));me.on.push([h,i,a,b,c,x,y,z,Math.max(0.004*H,Math.min(0.02*H,0.75*g))]);});});
    within();nets.push(me);});return nets;}
/* the way each point of a piece faces where it stands, one way for points that are one */
function netNormals(N,W){const n=W.map(()=>new THREE.Vector3()),a=new THREE.Vector3(),b=new THREE.Vector3();for(let i=0;i<N.ix.length;i+=3){const [p,q,r]=[0,1,2].map(k=>N.of[N.ix[i+k]]);a.copy(W[q]).sub(W[p]);b.copy(W[r]).sub(W[p]);a.cross(b);n[p].add(a);n[q].add(a);n[r].add(a);}
  return n.map((v,i)=>N.of[i]===i?v.normalize():n[N.of[i]]);}
function sitUnfit(B){const U=B.userData;if(!U.fit)return;U.fit.legs.forEach(({o,rest})=>{o.geometry.attributes.position.array.set(rest);o.geometry.attributes.position.needsUpdate=true;});U.fit=null;}
/* the skeleton a world gets: the engine's, with any joint the world moves by hand (a list of three numbers) put there, and
   every joint, the head, the limbs and the walk sized for the build (BODYBUILD unless one is handed in). `from`: the starting body it is for (BODYSTART), today's unless a person is
   drawn (t3Body, t3BodyPreview, t3PeopleMake hand in bodyStart()); the light stand-in, a tin man and a dog are always today's */
function bodySkeleton(kind,build,from){const s=SKELETONS[kind],J={},b=bodyBuildOf(build||BODYBUILD),H=b.height,W=b.width*b.height;
  const over=typeof BODYREST!=="undefined"&&BODYREST&&typeof BODYREST==="object"?BODYREST:{};
  Object.keys(s.joints).forEach(n=>{const j=s.joints[n],o=Object.prototype.hasOwnProperty.call(over,n)?over[n]:null;
    const[x,y,z]=Array.isArray(o)&&o.length===3&&o.every(v=>typeof v==="number"&&isFinite(v)&&Math.abs(v)<1)?o:j.slice(1);
    J[n]=[j[0],x*W,y*H,z*H];});
  const limb={};Object.keys(s.limb).forEach(k=>{limb[k]=s.limb[k]*b.limbs*H;});
  const start=kind==="person"&&BODYSTART[bodyStartOf(from)]||null,trunk=start&&startTrunk(start,J,b);   /* `out`: how much further out his arms hang (armRest) */
  return {...s,joints:J,limb,head:s.head*b.head*(build&&typeof build.face==="string"&&build.face!=="round"&&HEADSET[build.face]?1:ROUNDSIZE)*H,stride:s.stride*H,lift:s.lift*H,drop:s.drop*H,build:b,...(start?{start,trunk,out:trunk.out}:{})};}   /* the round head is ROUNDSIZE larger: a neck under it made him taller, and his head keeps the cards' share of him */
/* ═══ HANDS (mq-v394) ═══ A person's hand: a palm, four separate fingers and a thumb, one closed skin from the forearm to the tips.
   The palm is a ring of points carried down from the wrist; at the knuckles the ring opens into four, each finger growing out of the
   palm's own points, and at its edge into the thumb, so no line shows where they leave it. Everybody in the 3D view has two (bodyMake);
   the light stand-in, far off or for a moment, keeps its two balls (lightMake).
     · ITS UNITS ARE THE LIMB'S: every length here is in hand radii (skel.limb.hand), so a person's build is the mesh's scale
       (handSize) and nothing else, and everybody shares the same few shapes: one for a side, a pose, how thick the held thing is and how
       it lies (handShared), made the first time it is asked for and kept.
     · ITS AXES, `a` across the hand, the thumb's side +; `l` along it, the wrist 0; `d` its depth, the palm's side +. On the wrist's joint,
       hanging: the fingers down, the palm to the leg, the thumb forward.
     · ITS POSES: "rest", and "pinch", a small thing between the thumb and the first finger, say how far the fingers bend and where
       (HANDPOSE); "grip" says nothing but how thick the held thing is from its middle, and the fingers close to that. handPose(B,s,pose,thick,
       slant) puts one on; handHold answers where the middle of the held thing is then, in the wrist's own frame. */
const HAND={
  root:[1.50,1.56,1.50,1.38],tip:[3.03,3.20,3.06,2.72],   /* from the wrist to each knuckle and each fingertip: first finger, middle, ring, little */
  wide:[[-0.45,0.90],[0,0.975],[0.35,0.97],[0.75,1.0],[1.1,1.05],[1.56,1.07]],                /* half the palm's breadth, along it */
  back:[[-0.45,0.90],[0,0.975],[0.35,0.93],[0.75,0.74],[1.1,0.56],[1.35,0.46],[1.56,0.38]],   /* how far the back of the hand stands from its middle line, along it */
  palm:[[-0.45,0.90],[0,0.975],[0.35,0.90],[0.75,0.56],[1.1,0.34],[1.35,0.27],[1.56,0.27]],   /* and the palm */
  finger:[0.250,0.225],fat:[0.285,0.245],   /* a finger's half breadth and half thickness, at its root and by its tip */
  thumb:[0.36,0.30,0.265],                  /* the thumb's radius at its root, its middle and by its tip */
  web:0.13,                                 /* how far past the knuckles the skin between two fingers reaches */
  from:1.25,flesh:0.30,most:3.0,            /* a closed hand: where it starts to bend, how far its middle line runs outside what it holds, and the most it closes, in radians */
  grow:0.2,turn:0.8};                       /* on limbs broader than the forearm is long, the share of the difference the hand's length takes, and how far it turns out from the leg */
const HANDPOSE={   /* bends: [where along the hand, degrees]; soft: over how long; thumb: the places its middle line goes through, [a, l, d] */
  rest:{bends:[[1.5,16],[2.15,20],[2.75,14]],soft:0.5,splay:0.035,thumb:[[1.17,1.08,0.42],[1.25,1.55,0.52],[1.17,2.08,0.62]]},
  pinch:{bends:[[1.5,52],[2.15,34],[2.75,10]],soft:0.5,splay:0.01,thumb:[[1.17,1.05,0.5],[1.18,1.42,0.98],"tip"]}};   /* "tip": on the pad of the first finger, the held thing between */
/* a number along a table of [where, number], eased between two rows */
const handAt=(T,v)=>{if(v<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(v<=T[i][0]){const[a,p]=T[i-1],[b,q]=T[i];let t=(v-a)/(b-a);t=t*t*(3-2*t)*0.5+t*0.5;return p+(q-p)*t;}return T[T.length-1][1];};
/* the hand's middle line in a pose, worked out in small steps: answers the point `s` along it, `a` across and `off` out of it toward the palm.
   `r`: closed, the held thing's thickness from its middle, which the line goes round in a circle; open, how far the hand is turned out from the
   leg, in radians (handTurn). `slant`: how far slantwise a held rod lies across the palm, further along at the first finger, nearer the heel of
   the hand at the little one */
function handLine(pose,r,slant){const D=0.02,p=HANDPOSE[pose],R=r+HAND.flesh,tan=Math.tan(slant||0),P=[];
  if(p){let l=0,d=0;const ang=v=>p.bends.reduce((a,[at,deg])=>a+deg*Math.PI/180*hsm(at-p.soft/2,at+p.soft/2,v),0)-r*hsm(0.35,1.15,v);
    for(let i=0;i<=180;i++){const v=i*D;P.push([l,d,ang(v)]);const m=ang(v+D/2);l+=Math.cos(m)*D;d+=Math.sin(m)*D;}}
  /* closed, it is straight, then an arc of R, then straight again, so it is known at once wherever across a slantwise hand it is asked */
  const at=(s,a)=>{const from=HAND.from+a*tan,c=Math.min(HAND.most,Math.max(0,s-from)/R),on=Math.max(0,s-from-HAND.most*R);return [Math.min(s,from)+R*Math.sin(c)+on*Math.cos(c),R*(1-Math.cos(c))+on*Math.sin(c),c];};
  return (s,a,off)=>{let q;if(s<=0)q=[s,0,0];else if(!p)q=at(s,a);else{const i=Math.min(P.length-2,Math.floor(s/D)),t=s/D-i,A=P[i],B=P[i+1];q=A.map((v,j)=>v+(B[j]-v)*t);}
    return [a,q[0]-Math.sin(q[2])*off,q[1]+Math.cos(q[2])*off];};}
/* the thumb's way round a held thing `r` thick: [degrees round it from the palm, across the hand, how far out from lying on it] */
const handThumb=r=>{const e=158-42*hsm(0.36,0.6,r),g=t=>48+(e-48)*t;return [[g(0),1.10,0.10],[g(0.37),1.0,0.05],[g(0.70),0.87,0.05],[e,0.76,0.02]];};
/* the hand's skin, in its own axes: position and index */
function handSkin(pose,r,slant){const N=HAND,p=HANDPOSE[pose],V=THREE.Vector3,pos=[],idx=[],pt=handLine(pose,r,slant),tan=Math.tan(slant),add=q=>{pos.push(q[0],q[1],q[2]);return pos.length/3-1;},at=i=>new V(pos[3*i],pos[3*i+1],pos[3*i+2]);
  const quad=(a,b,c,d)=>idx.push(a,b,c,b,d,c),n=20,X=[1,0.91,0.75,0.5,0.25,0,-0.25,-0.5,-0.75,-0.91,-1],col=j=>j<=10?X[j]:X[20-j];
  /* the ring: 0 the thumb's edge, 1 to 9 the palm side, 10 the little finger's edge, 11 to 19 the back; odd ones a finger's sides, even its middle */
  const root=x=>{const f=(0.75-x)/0.5,i=Math.max(0,Math.min(2,Math.floor(f))),t=Math.max(0,Math.min(1,f-i));return N.root[i]+(N.root[i+1]-N.root[i])*t;};
  const ring=(sf,pw,dip)=>Array.from({length:n},(_,j)=>{const x=col(j),s=sf(x),edge=j===0||j===10,valley=!edge&&j%2===1&&j%10!==1&&j%10!==9?dip:0;   /* between two fingers the skin dips */
    const lift=edge?0:Math.pow(Math.max(0,1-Math.pow(Math.abs(x),pw)),1/pw)*(1-valley)*(j<10?handAt(N.palm,s+Math.max(0,-x*tan)*hsm(0,0.6,s)):-handAt(N.back,s));   /* the palm's hollow follows the rod */
    return add(pt(s,x*handAt(N.wide,s),lift));});
  const rows=[-0.45,0,0.4,0.76,1.12].map(s=>ring(()=>s,2+1.2*hsm(0,1.1,s),0.10*hsm(0.75,1.12,s)));rows.push(ring(root,3.4,0.34));
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){if((i===2||i===3)&&j<2)continue;quad(rows[i][j],rows[i][(j+1)%n],rows[i+1][j],rows[i+1][(j+1)%n]);}   /* two by two left open for the thumb */
  const K=rows[5],web=[0.5,0,-0.5].map(x=>{const s=root(x)+N.web;return add(pt(s,x*handAt(N.wide,s),-0.02));});
  /* a finger or the thumb: rings of eight on from an opening of eight, and a round end; a closed hand's bend more, so they have a ring more. As few as
     look the same at eight times the size they are played at: a ring is 80 triangles a hand */
  const rung=n=>Array.from({length:n},(_,i)=>(i+1)/n);
  const tube=(first,ringAt,ends,tip)=>{let a=first;ends.forEach(e=>{const b=ringAt(e);for(let k=0;k<8;k++)quad(a[k],a[(k+1)%8],b[k],b[(k+1)%8]);a=b;});const c=add(tip);for(let k=0;k<8;k++)idx.push(a[k],a[(k+1)%8],c);};
  [[K[0],K[1],K[2],K[3],web[0],K[17],K[18],K[19]],[web[0],K[3],K[4],K[5],web[1],K[15],K[16],K[17]],[web[1],K[5],K[6],K[7],web[2],K[13],K[14],K[15]],[web[2],K[7],K[8],K[9],K[10],K[11],K[12],K[13]]]
    .forEach((first,i)=>{const s0=N.root[i],s1=N.tip[i],small=i===3?0.92:1,c0=(0.75-0.5*i)*handAt(N.wide,s0),r1=0.27,splay=p?p.splay:-0.015,cx=s=>c0*(1+splay*(s-s0));
      tube(first,([s,e])=>{const t=(s-s0)/(s1-s0),w=(N.finger[0]+(N.finger[1]-N.finger[0])*t)*small*e,h=(N.fat[0]+(N.fat[1]-N.fat[0])*t)*small*e;
        return Array.from({length:8},(_,k)=>{const f=k*Math.PI/4;return add(pt(s,cx(s)+w*Math.cos(f),h*Math.sin(f)));});},rung(p?2:3).map(t=>[s0+(s1-r1-s0)*t,1]).concat([[s1-r1*0.25,0.74]]),pt(s1,cx(s1),0));});
  /* the thumb, from the opening at the palm's edge along its curve */
  const L=[rows[2][0],rows[2][1],rows[2][2],rows[3][2],rows[4][2],rows[4][1],rows[4][0],rows[3][0]],C=L.reduce((v,i)=>v.add(at(i)),new V()).multiplyScalar(1/8);
  let P;if(p)P=[C,...p.thumb.map(q=>{if(q==="tip"){const s=N.tip[0]-0.14;return new V(...pt(s,0.72*handAt(N.wide,N.root[0]),N.fat[1]+0.04));}const[a,l,d]=q;return new V(a,0.75+(l-0.75)*Math.cos(r)+d*Math.sin(r),d*Math.cos(r)-(l-0.75)*Math.sin(r));})];
  else{const c=handMiddle(pose,r),rr=r+N.thumb[2]-0.03;P=[C,...handThumb(r).map(([deg,a,out])=>{const f=deg*Math.PI/180,q=rr+out;return new V(a,c[1]+a*tan-Math.sin(f)*q,c[2]-Math.cos(f)*q);})];}
  const c=new THREE.CatmullRomCurve3(P,false,"centripetal"),len=c.getLength(),R=N.thumb,r1=R[2]/len;let u=null,v=null,sg=1;
  tube(L,([t,e])=>{const q=c.getPointAt(t),g=c.getTangentAt(t).normalize();
    if(!u){u=at(L[0]).sub(C);u.addScaledVector(g,-u.dot(g)).normalize();v=new V().crossVectors(g,u);if(v.dot(at(L[2]).sub(C))<0){sg=-1;v.negate();}}
    else{u.addScaledVector(g,-u.dot(g)).normalize();v=new V().crossVectors(g,u).multiplyScalar(sg);}
    const k=t/(1-r1),w=(k<0.5?R[0]+(R[1]-R[0])*2*k:R[1]+(R[2]-R[1])*Math.min(1,2*k-1))*e;
    return Array.from({length:8},(_,j)=>{const f=j*Math.PI/4;return add(q.clone().addScaledVector(u,w*Math.cos(f)).addScaledVector(v,w*Math.sin(f)).toArray());});},
    rung(p?3:4).map(t=>[t*(1-r1),1]).concat([[1-r1*0.25,0.74]]),c.getPoint(1).toArray());
  return {pos,idx};}
/* where the middle of a held thing goes, in the hand's own axes: between the thumb and the first finger, or `r` thick in the closed hand */
function handMiddle(pose,r){if(pose==="pinch")return handLine(pose,0,0)(HAND.tip[0]-0.14,0.72*handAt(HAND.wide,HAND.root[0]),HAND.fat[1]);return [0,HAND.from,r+HAND.flesh];}
/* the hand of a side as it hangs on its wrist, one geometry for everybody (kept: `shared`, so t3Dispose leaves it) */
const HANDSET=new Map();
function handShared(s,pose,r,slant){r=pose==="grip"?Math.round((r||0)/0.01)*0.01:r||0;slant=slant||0;const key=[s,pose,r.toFixed(2),slant.toFixed(3)].join(" "),was=HANDSET.get(key);if(was)return was;
  const {pos,idx}=handSkin(pose,r,slant),sd=s==="l"?1:-1,g=new THREE.BufferGeometry();
  for(let i=0;i<pos.length;i+=3){const a=pos[i],l=pos[i+1],d=pos[i+2];pos[i]=-sd*d;pos[i+1]=-l;pos[i+2]=a;}
  if(sd<0)for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t;}   /* mirrored, so its faces are turned back outward */
  g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  /* by the wrist it is lit as the round arm it goes on from, so no line shows there */
  const n=g.attributes.normal;for(let i=0;i<pos.length;i+=3)if(pos[i+1]>-0.02){const l=Math.hypot(pos[i],pos[i+2]);n.setXYZ(i/3,pos[i]/l,0,pos[i+2]/l);}
  g.userData.shared=true;HANDSET.set(key,g);return g;}
/* A PERSON'S OWN HAND. As broad and thick as the limbs; as long as halfway between them and the forearm's length, and on limbs broader than the
   forearm is long nearer the forearm (HAND.grow of the difference), where, hanging, it also turns out from the leg (handTurn), so a broad
   short arm does not end in a hand that reaches the knee or goes into the thigh */
const HANDFORE=0.035/0.085;   /* a hand's radius against its forearm, at the build every size starts from (SKELETONS) */
function handSize(skel){const w=skel.limb.hand,L=Math.abs(skel.joints.wrist_l[2])*HANDFORE;return [w,w>L?L+(w-L)*HAND.grow:(w+L)/2,w];}
function handTurn(skel){return Math.round(HAND.turn*Math.max(0,skel.limb.hand/(Math.abs(skel.joints.wrist_l[2])*HANDFORE)-1)/0.15)*0.15;}   /* in steps, so a few shapes do for everybody */
function handThick(sk,thick){return (thick||0)/Math.min(sk.limb.hand,handSize(sk)[1]);}   /* a held thing's thickness in the hand's own measure: by its length where it is shorter than broad, since a round rod is long that way on the shape */
/* the hand on body B's side s put in a pose; `thick`, in squares, the held thing from its middle; `slant` as handLine's. A held pose is let go
   by the graphics card once it is left: one person holds a thing at a time, and everybody hangs */
function handPose(B,s,pose,thick,slant){const J=B.userData.joints["wrist_"+s],m=J&&J.children.find(o=>o.userData&&o.userData.hand);if(!m)return;const sk=B.userData.skel,
  z=handSize(sk),g=handShared(s,pose,pose==="grip"?handThick(sk,thick):pose==="rest"?handTurn(sk):0,pose==="grip"&&slant?Math.atan(Math.tan(slant)*z[2]/z[1]):0);   /* a hand is not as long as it is broad on every build, and the bar lies as slantwise on the shape once that is stretched */
  if(m.geometry===g)return;if(m.userData.hand!=="rest")m.geometry.dispose();m.geometry=g;m.userData.hand=pose;}
/* where the middle of a thing held so sits, in the wrist's own frame, in the body's own squares */
function handHold(B,s,pose,thick){const sk=B.userData.skel,z=handSize(sk),[a,l,d]=handMiddle(pose,handThick(sk,thick)),sd=s==="l"?1:-1;return new THREE.Vector3(-sd*d*z[0],-l*z[1],a*z[2]);}
/* an arm reaching so that what the hand holds is at G (world), the hand going on from the forearm; `w` as armReach's. The hand moves with the forearm,
   which moves with the wrist, so it is found in a few steps */
function handReach(B,s,G,w,pose,thick){const J=B.userData.joints,el=J["elbow_"+s],h=handHold(B,s,pose,thick).multiplyScalar(B.scale.y||1),at=G.clone(),q=new THREE.Quaternion();J["wrist_"+s].rotation.set(0,0,0);
  for(let i=0;i<8;i++){armReach(B,s,at,w);B.updateWorldMatrix(true,true);at.lerp(G.clone().sub(h.clone().applyQuaternion(el.getWorldQuaternion(q))),0.8);}
  armReach(B,s,at,w);}
/* a hand on a bar: its middle at G (world), the bar running along `ax` (world, a unit, toward the thumb's side), `thick` from its middle, by `w` of
   the way from the arm at rest. The hand is set on the bar first, the wrist follows from the hand, and the arm reaches to the wrist. `H` says how:
   phi, how far the hand points up from level along the way it faces, in degrees (below 0 it comes down onto the bar); psi, how far slantwise the bar
   lies across the palm, in degrees; swing, how far the elbow is swung out from hanging, in degrees (90 level with the line from shoulder to wrist); slide, how far out along
   the bar from its middle the hand holds, in squares */
function handAtBar(B,s,G,ax,thick,H){const sd=s==="l"?1:-1,R=Math.PI/180,V=THREE.Vector3,up=new V(0,1,0);   /* where the wrist is and how the hand is turned, whatever the arm */
  const on=new V().crossVectors(ax,up).multiplyScalar(-sd).normalize().multiplyScalar(Math.cos(H.phi*R)).addScaledVector(up,Math.sin(H.phi*R)),c=Math.cos(H.psi*R),n=Math.sin(H.psi*R);
  const f=on.clone().multiplyScalar(c).addScaledVector(ax,n),a=ax.clone().multiplyScalar(c).addScaledVector(on,-n);   /* the way the hand goes on, and the way across it */
  const Q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V().crossVectors(a,f),f.clone().negate(),a));
  return {Q,at:G.clone().addScaledVector(ax,-H.slide).sub(handHold(B,s,"grip",thick).multiplyScalar(B.scale.y||1).applyQuaternion(Q))};}
function handOnBar(B,s,G,ax,w,thick,H){const J=B.userData.joints,wr=J["wrist_"+s],el=J["elbow_"+s],sh=J["shoulder_"+s],sd=s==="l"?1:-1,R=Math.PI/180,V=THREE.Vector3,{Q,at}=handAtBar(B,s,G,ax,thick,H);
  /* the elbow: hanging under the line from shoulder to wrist, then turned out about it by `swing`, as he stands upright and however he leans. Under a
     hand straight below his shoulder there is no hanging to turn from, so toward there it goes over to where any other reach has it */
  const base=B.getWorldQuaternion(new THREE.Quaternion()).invert(),lean=base.multiply(sh.parent.getWorldQuaternion(new THREE.Quaternion())),dir=sh.parent.worldToLocal(at.clone()).sub(sh.position).normalize().applyQuaternion(lean);
  const hang=new V(0,-1,0).addScaledVector(dir,dir.y).normalize().applyAxisAngle(dir,sd*H.swing*R).applyQuaternion(lean.clone().invert()),k=hsm(0.45,0.9,Math.sqrt(Math.max(0,1-dir.y*dir.y)));
  /* an arm that would open further than SITPOSE.straight comes to its full length little by little, a hair short of the grip: at full length an
     elbow leaps for the least step of the hand, and standing beside a motorbike he is as far from its grips as his arm is long */
  const T=sh.parent.worldToLocal(at.clone()).sub(sh.position),L=el.position.length()+wr.position.length(),l=T.length(),from=0.95*L;
  if(l>from)at.copy(sh.parent.localToWorld(T.multiplyScalar((from+(L-from)*(1-Math.exp((from-l)/(L-from))))/l).add(sh.position)));
  armReach(B,s,at,w,new V(sd*0.5,-1,-0.2).lerp(hang,k));B.updateWorldMatrix(true,true);
  const own=el.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(Q);wr.rotation.set(0,0,0);wr.quaternion.slerp(own,w);
  handPose(B,s,w>0.7?"grip":"rest",thick,(H.shape===undefined?H.psi:H.shape)*R);}
/* THE ONE MAKER: joints as Object3Ds named for themselves, and on each the part it carries, each part saying what it wears.
   Every size is read off the skeleton (its joints, its limbs, its head) and the build it was made for, never typed here
   apart from the share of a part that overlaps the next, so the parts meet at the joints whatever the build.
   mq-v262, THE DETAILS EVERY BODY HAS, which do not change his outline: a nose, a shade off his skin, under his eyes; a ball
   at each knee and elbow a shade off what covers it, so the joints show where the limb bends; and shoes that stand out from
   his trousers, longer than the foot, wider than the leg, on a sole a shade lighter than the shoe. And THE CHOICES: every
   option of the table of the body's choices (BODYCHOICE, engine/engine.js) is handed to the part function of its key in
   BODYPART, below, which hangs its parts on the joints; the measures came in with the build. What was chosen is kept on the
   body as userData.choices, every row of the table */
function bodyMake(skel,lk,build){
  const b=bodyBuildOf(build||skel.build||BODYBUILD),H=b.height,Lm=skel.limb||{};
  const C={...bodyChoicesOf(lk&&lk.body),...b};   /* every choice in the table: the look's options, the build's measures */
  const root=new THREE.Group();root.name="body";const J={};
  Object.keys(skel.joints).forEach(n=>{const o=new THREE.Object3D();o.name=n;J[n]=o;});
  Object.keys(skel.joints).forEach(n=>{const[p,x,y,z]=skel.joints[n];J[n].position.set(x,y,z);(p?J[p]:root).add(J[n]);});
  const trousers=trousersOf({...lk,body:C});
  const part=(j,geo,wears,col,x,y,z,s,Kind)=>{const c=new THREE.Color(col),m=new (Kind||THREE.Mesh)(geo,new THREE.MeshLambertMaterial({color:c.clone()}));
    m.position.set(x||0,y||0,z||0);if(s)m.scale.set(s[0],s[1],s[2]);m.userData={wears,base:c};m.layers.enable(1);   /* layer 1: drawn again through walls (t3BodyThrough) */
    m.material.stencilWrite=true;m.material.stencilRef=1;m.material.stencilZPass=THREE.ReplaceStencilOp;J[j].add(m);return m;};
  const cap=(r,len)=>new THREE.CapsuleGeometry(r,Math.max(0.001,len),4,12);
  /* a forearm, or its sleeve: a limb part whose far end is flatter than its near one, 0.4 as far out, so it closes the wrist inside the hand and does not come
     out through the back of it, which on thick arms is thinner than the arm is round */
  const fore=(r,len)=>{const g=cap(r,len),p=g.attributes.position,n=g.attributes.normal,e=-Math.max(0.001,len)/2,k=0.4,v=new THREE.Vector3();let low=e;
    for(let i=0;i<p.count;i++)if(p.getY(i)<e-1e-6){low=Math.min(low,p.getY(i));p.setY(i,e+(p.getY(i)-e)*k);v.fromBufferAttribute(n,i);v.y/=k;v.normalize();n.setXYZ(i,v.x,v.y,v.z);}g.userData.low=low;return g;};
  const bone=(a,c)=>{const[,x,y,z]=skel.joints[c];return [Math.hypot(x,y,z),x/2,y/2,z/2];};   /* a limb part spans its joint to the next */
  const at=n=>skel.joints[n].slice(1),sp=at("spine"),ch=at("chest"),nk=at("neck"),hd=at("head");
  /* A JOINT SHOWS where its ball is a shade off the cloth or skin round it: darker on a light colour, lighter on a dark one,
     so the knee of dark trousers reads as well as the elbow of a pale sleeve. Just wider than the limb, so it is seen at its
     edges as well as across it, and no wider than a sleeve is, so the outline stays his */
  const shade=col=>{const c=new THREE.Color(col),l=0.2126*c.r+0.7152*c.g+0.0722*c.b;
    return "#"+(l<0.2?c.lerp(new THREE.Color(1,1,1),0.16):c.multiplyScalar(0.8)).getHexString();};
  const nose=col=>"#"+new THREE.Color(col).multiply(new THREE.Color(0.86,0.7,0.64)).getHexString();   /* a warmer, deeper shade of the skin, as a nose catches colour */
  const knob=(j,r,col)=>part(j,new THREE.SphereGeometry(r*1.12,14,10),"joint",shade(col),0,0,0);
  const M={J,skel,lk,b,H,Lm,part,cap,fore,bone,knob,shade,head:skel.head,C,root};   /* what a part function is handed */
  /* legs: trousers to the ankle, as thick as the card's legs are wide, the knee showing; and a shoe flat under each, its sole
     at the ankle's rest height below the joint, from behind the heel to past the toe's joint. A body of another start (BODYSTART) has its own
     legs, shoes, seat and shirt (startBody), and everything else here is one and the same */
  const NEW=!!skel.start;if(NEW)startBody(M,trousers);
  ["l","r"].forEach(s=>{
    if(!NEW){let[L,x,y,z]=bone("upleg_"+s,"knee_"+s);part("upleg_"+s,cap(Lm.leg,L),"trousers",trousers,x,y,z);
    [L,x,y,z]=bone("knee_"+s,"ankle_"+s);part("knee_"+s,cap(Lm.shin,L-Lm.shin*0.5),"trousers",trousers,x,y,z);
    knob("knee_"+s,Math.max(Lm.leg,Lm.shin),trousers);
    const ah=skel.joints.hips[2]+skel.joints["upleg_"+s][2]+skel.joints["knee_"+s][2]+skel.joints["ankle_"+s][2];   /* the ankle's rest height */
    const tz=skel.joints["toe_"+s][3],sw=2.3*Lm.shin,sl=0.014*H,su=0.04*H,back=0.7*tz,front=1.45*tz;   /* the sole first: it is the foot that stands */
    part("ankle_"+s,new THREE.BoxGeometry(sw*1.04,sl,back+front),"shoe","#7A5A42",0,sl/2-ah,(front-back)/2);
    part("ankle_"+s,new THREE.BoxGeometry(sw,su,back+front-0.006*H),"shoe","#2A1E18",0,sl+su/2-ah,(front-back)/2-0.003*H);}
    /* a hand at the end of each arm; the arm itself is the sleeves' (BODYPART.sleeves) */
    part("wrist_"+s,handShared(s,"rest",handTurn(skel)),"skin",lk.skin,0,0,0,handSize(skel)).userData.hand="rest";});
  /* the body. The hips, in trousers, as wide as the legs stand. The torso in his shirt, as wide as the shoulders stand apart,
     not quite as deep, from below the hips (as far as `hang` says: 1 is as far as the card's shirt hangs over his legs) to a
     little above the neck; its sides are straight through the shoulders' height, so each arm hangs from its side */
  const hx=Math.abs(at("upleg_l")[0])+Lm.leg,tw=Math.abs(at("shoulder_l")[0]),td=tw*0.85;
  if(!NEW)part("hips",new THREE.SphereGeometry(1,16,10),"trousers",trousers,0,0.01*H,0,[hx,0.07*H,td*0.9]);
  if(!NEW){const lo=-sp[1]-0.09*H*b.hang,hi=ch[1]+nk[1]+0.04*H,h=hi-lo;M.torsoCap=h/5;
    part("spine",new THREE.CapsuleGeometry(1,3,6,20),"shirt",lk.shirt,0,(lo+hi)/2,0,[tw,h/5,td]);
    /* THE FORMAL OUTFIT'S COLLAR AND TIE, as his card draws them (mq-v273; the owner's answer of 2026-11-17): a white collar's
       V from the top of his chest, and the card's wine tie down the middle of it to about half his shirt, lying on the front
       of his torso where it is straight. Before, formal showed on a body only as darker trousers */
    if(lk.outfit==="formal"){const top=hi-h/5,len=0.6*h,fz=td*1.004;
      const v=new THREE.Shape();v.moveTo(-0.32*tw,0);v.lineTo(0.32*tw,0);v.lineTo(0,-0.42*len);v.closePath();
      part("spine",new THREE.ShapeGeometry(v),"collar","#F2F1EA",0,top,fz);
      part("spine",new THREE.BoxGeometry(0.13*tw,0.62*len,0.012*tw),"necktie","#8E2F3C",0,top-0.36*len,fz+0.006*tw);}}
  /* his neck, and where his head sits on it: ROUNDNECK up on the round head, and on a head with a jaw 0.25 and its own
     lift, and each as much more or less as his own choice of length says (neckUp); a little ahead of his neck's joint, so his ear stands over the middle of his shoulder. The neck itself is one part
     held by two joints (HIS NECK, A PART OF ITS OWN), made with his skull below, since the two run into each other */
  const REAL=C.face!=="round"&&!!HEADSET[C.face],HF=headForm(C.face,C);
  J.head.position.y+=neckUp(HF.S,C)*skel.head;J.head.position.z+=HEADALL.fwd*skel.head;
  /* the head sits on its joint, its centre 0.7 of a radius above it. The eyes sit where the card has them, a little above the
     middle of the face; the nose under them and between them, a shade off his skin and standing a little proud of the face,
     so it is seen from the front by its colour and from the side by its shape. The hair is the cut's (BODYPART.cut) */
  const r=skel.head,hc=0.7*r;
  /* the skull's sheet runs over his head from his chin (the sheet's left edge) by his face (a quarter along) and his crown
     (half) to his nape (three quarters), and from ear to ear down the sheet: its poles are at his ears, where a pinch
     shows least. M.scalp paints on it (hair that lies on the skin: a buzz, a fade, a hairline, stubble) */
  /* THE SHAPE OF HIS HEAD (mq-v265, BODYCHOICE `face`): how far out the skin is along each direction from the head's centre,
     in radii. Round is the ball his card has. Every other shape is one head built as a skull is (headForm), set by its
     row of HEADSET and by his own measures: how wide the jaw, how long the chin. Everything on the head (his eyes, brows,
     nose and ears, the paint, every shell of hair and the beard) is set on this surface, so it follows the shape */
  /* ON THE ROUND HEAD the eyes, the nose and the mouth each sit at a height of his own choosing (eyeh, noseh, mouthh: half a
     radius for a whole step of the choice, 1 being where ROUNDFACE puts them), and his hair starts lower or higher with his eyes */
  const eh=REAL?0:(C.eyeh-1)*0.5,nh=REAL?0:(C.noseh-1)*0.5,mh=REAL?0:(C.mouthh-1)*0.5;
  const face=HF.skin,eyeY=REAL?0.05:ROUNDFACE.eye+eh,noseY=REAL?-0.3:ROUNDFACE.nose+nh;M.face=face;M.real=REAL;
  /* AND THEY KEEP THEIR ORDER, whatever the choices say (the owner's answer of 2026-11-17): the nose's top never rises above
     where it meets the eyes, raised further it grows shorter from below to a least length, and the mouth stays far enough
     under the nose's foot that a chosen moustache still has its room. At the choices a character starts with nothing moves */
  const noseTop=REAL?eyeY+0.02:Math.min(ROUNDFACE.eye+0.02+nh,eyeY+0.02),noseBot0=noseY-0.07-(C.noselen-1)*0.25,
    noseBot=REAL?noseBot0:Math.min(noseBot0,noseTop-ROUNDGAP.nose);
  M.brow=(REAL?0.42:Math.max(0,ROUNDFACE.brow-eh))-(C.hairline-1)*0.4;   /* on a head with a jaw the eyes sit lower by this much, and its hair starts lower with them, so the brow is as tall as the round head's */
  /* where the skin is for a spot given from in front (x across, y up) or from the side (y up, z forward) */
  const frontZ=(x,y)=>{let z=1;for(let i=0;i<10;i++){const l=Math.hypot(x,y,z),R=face(x/l,y/l,z/l);z=Math.sqrt(Math.max(0.01,R*R-x*x-y*y));}return z;};
  const sideX=(y,z)=>{let x=1;for(let i=0;i<10;i++){const l=Math.hypot(x,y,z),R=face(x/l,y/l,z/l);x=Math.sqrt(Math.max(0.01,R*R-y*y-z*z));}return x;};
  {const N=neckForm(HF,C.neckw,C.neckf,J.head.position.y/r+0.7,J.head.position.z/r,tw/r,td/r),sc=new THREE.Color(lk.skin),sh=chinShadeCol(lk.skin),dark=NECK.shade*(REAL?1:C.chinshade),q=["r","g","b"].map(k=>sc[k]>0?sh[k]/sc[k]-1:0);
    /* a part from a form kept in head radii: its points made his size, and the shadow under his chin a tint over his skin */
    const made=F=>{const g=new THREE.BufferGeometry(),P=new Float32Array(F.pos.length),K=new Float32Array(F.pos.length);for(let i=0;i<P.length;i++){P[i]=F.pos[i]*r;K[i]=1+q[i%3]*dark*F.dark[(i-i%3)/3];}
      g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(F.nor),3));g.setAttribute("color",new THREE.BufferAttribute(K,3));g.setIndex(Array.from(F.index));return g;};
    const g=made(N.skull);g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(N.skull.uv),2));M.skull=part("head",g,"skin",lk.skin,0,hc,0);M.skull.material.vertexColors=true;M.swell=N.swell;
    const ng=made(N),n=N.top.length,ji=new Uint16Array(n*4),jw=new Float32Array(n*4);for(let i=0;i<n;i++){ji[4*i+1]=1;jw[4*i]=1-N.top[i];jw[4*i+1]=N.top[i];}
    ng.setAttribute("skinIndex",new THREE.BufferAttribute(ji,4));ng.setAttribute("skinWeight",new THREE.BufferAttribute(jw,4));
    const nm=part("neck",ng,"skin",lk.skin,0,0,0,null,THREE.SkinnedMesh);nm.material.vertexColors=true;root.updateMatrixWorld(true);M.held=new THREE.Skeleton([J.neck,J.head,J.spine]);nm.bind(M.held);}
  M.r=r;M.hc=hc;M.hair=lk.hair;M.sunk=Math.max(0,1-C.neckl)*0.25*r;M.risen=Math.max(0,C.neckl-1)*0.25;   /* how much nearer his collar his head sits than on a neck of length 1 (mq-v398), which a raised hood's foot reads; and how much further from it, in head radii, which the mullet does */
  /* WHERE HAIR DRAWN APART FROM A SHELL GOES. M.near: a spot drawn round a head as deep as it is tall, in head radii, where it lies on
     his (HF.near). M.torso: how far from the middle of his head, front to back, his clothes stand at a height and a side (s 1 his
     front, -1 his back), over his chest and his shoulders, so hair that falls past them lies on them, whatever his build; with a
     hood on his back it lies over the hood */
  M.near=HF.near;M.deep=HF.deep;
  /* HAIR THAT FALLS PAST HIS NECK LIES ON HIS BACK AND FRONT WHATEVER HIS HEAD DOES (mq-v393): a piece of it is held as his neck is, by two
     joints, where it grows by his head's and where it lies on his clothes by his back's, and between his nape and his shoulders
     (HAIRFALL, heights in head radii from his head's centre) by a share of each. Hung from his head alone it went through his back
     when he looked up or rode with his head up, and swung off it when he looked down. `g`: its points where it hangs as he stands */
  M.falls=(g,col)=>{const p=g.attributes.position,n=p.count,ji=new Uint16Array(n*4),jw=new Float32Array(n*4);
    for(let i=0;i<n;i++){const w=hsm(HAIRFALL[0],HAIRFALL[1],(p.getY(i)-hc)/r);ji[4*i]=1;ji[4*i+1]=2;jw[4*i]=1-w;jw[4*i+1]=w;}
    g.setAttribute("skinIndex",new THREE.BufferAttribute(ji,4));g.setAttribute("skinWeight",new THREE.BufferAttribute(jw,4));
    const m=part("head",g,"hair",col,0,0,0,null,THREE.SkinnedMesh);m.bind(M.held);return m;};
  {const zc=-J.head.position.z/r,yc=-J.head.position.y/r-0.7,G=garmentsOf(lk),over=G.length?JACKETFIT:[1,1],hood=G.some(g=>GARMENTS[g].hood)?1.2*(HOODFIT.thick+HOODFIT.lean):0,
      [ax,sy]=at("shoulder_l"),ay=yc+(sy-nk[1])/r,ar=Lm.arm*(G.length?1.3:1)/r,top=yc+0.04*H/r,cap=M.torsoCap/r,wide=tw*over[0]/r,deep=td*over[1]/r;
    M.torso=(x,y,s)=>{const c=y>=top?0:y>top-cap?1-((y-top+cap)/cap)**2:1,e=ar*ar-(Math.abs(x)-ax/r)**2-Math.max(0,y-ay)**2;
      if(NEW)return zc+s*Math.max(over[1]*skel.trunk.hang(x*r/over[0],(y-yc)*r+ch[1]+nk[1],s)/r+(s<0?hood*hsm(top+0.1,top-0.3,y):0),e>0?Math.sqrt(e):0);
      return zc+s*Math.max(deep*Math.sqrt(Math.max(0,1-(x/wide)**2)*c)+(s<0?hood*hsm(top+0.1,top-0.3,y):0),e>0?Math.sqrt(e):0);};
    /* where a lock lies once it has left his head: on his back (M.back) or on his front (M.front), as near as it lies on his clothes, and behind and before his arms, with room for them to swing: `arm`,
       how far behind him an arm is at a height when it is furthest back in his step (skel.swing), and no further below his elbow, which is bent; over the width it hangs in */
    const a0=ax/r-ar,el=-at("elbow_l")[1]/r,arm=(x,y)=>zc-(ar+Math.tan(skel.swing)*Math.max(0,Math.min(el,ay-y))+0.17)*hsm(a0-0.2,a0,Math.abs(x));
    M.back=(x,y)=>Math.min(M.torso(x,y,-1)-0.12,-0.46*hsm(0.3,0.55,Math.abs(x)),arm(x,y));M.front=(x,y)=>Math.max(M.torso(x,y,1)+0.1,0.38*hsm(0.35,0.6,Math.abs(x)));}
  /* PAINT IS LAID IN LAYERS: every call adds one, and the sheet is painted from them all, lowest `z` first, so the
     hair's paint and the beard's (z 1, over the hair's) do not undo each other whichever is called first. Paint that grows
     from his face (`face`: the beard, round his nose and mouth) is laid where his face is, after the lowering below.
     PAINTED ONCE (mq-v293; the owner's confirmed goal of 2026-11-22 on faster bodies): until mq-v292 the sheet was painted
     afresh from every layer each time a layer was added, so a head of three layers was painted three times and only the last
     painting was kept. Now a call only adds its layer, and the sheet is painted once, by M.paint, after every part and every
     style has laid its own (the end of bodyMake): the same layers in the same order on the same sheet, so the same pixels,
     painted once. Nothing reads the sheet before then */
  M.paints=[];
  M.scalp=(paint,w,h,z,face)=>{if(paint)M.paints.push({z:z||0,fn:paint,n:M.paints.length,face:!!face});return M.skull;};
  M.paint=()=>{const m=M.skull,w=256,h=128;if(!M.paints.length)return m;
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");
    g.fillStyle=new THREE.Color(lk.skin).getStyle();g.fillRect(0,0,w,h);
    const layers=f=>M.paints.filter(L=>L.face===f).sort((a,b)=>a.z-b.z||a.n-b.n).forEach(L=>{g.save();g.fillStyle=new THREE.Color(lk.hair).getStyle();L.fn(g,w,h);g.restore();});
    layers(false);
    /* the whole painting is drawn in with the back of his skull (HF.far), and on a head with a jaw it sits lower over the face
       (M.brow), whoever painted it: each spot takes the paint of the spot that much higher on the ball, so every style's hairline
       comes down the brow together. The face's own paint is laid after it, where the face is */
    if(M.paints.some(L=>!L.face)){const src=g.getImageData(0,0,w,h),out=g.createImageData(w,h),S=src.data,D=out.data,u=[0,0,0];
      for(let j=0;j<h;j++){const th=Math.PI*(j+0.5)/h,st=Math.sin(th);
        for(let i=0;i<w;i++){const ph=2*Math.PI*(i+0.5)/w;HF.far(-Math.cos(th),-Math.cos(ph)*st,Math.sin(ph)*st,u);const x=u[0],z=u[2],y=u[1]+M.brow*hsm(-0.1,0.5,z),l=Math.sqrt(x*x+y*y+z*z)||1;
          let a=Math.atan2(z,-y);if(a<0)a+=2*Math.PI;
          const sj=Math.min(h-1,Math.max(0,Math.floor(Math.acos(Math.max(-1,Math.min(1,-x/l)))/Math.PI*h))),si=Math.min(w-1,Math.floor(a/(2*Math.PI)*w)),k=4*(j*w+i),q=4*(sj*w+si);
          D[k]=S[q];D[k+1]=S[q+1];D[k+2]=S[q+2];D[k+3]=255;}}
      g.putImageData(out,0,0);}
    layers(true);
    const tx=new THREE.CanvasTexture(c);tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;if(m.material.map)m.material.map.dispose();
    m.material.map=tx;m.material.needsUpdate=true;m.userData.base=new THREE.Color("#FFFFFF");m.material.color.set("#FFFFFF");m.userData.painted=true;return m;};
  /* paint by where on his head a spot is: fn(x,y,z) is handed the spot's direction from the head's centre (x to his left
     ear's side, y up, z to his face; a unit) and answers how much of colour `col` lies there, 0 to 1 (`face`: see M.scalp) */
  M.lay=(fn,col,z,face)=>M.scalp((g,w,h)=>{const c=new THREE.Color(col||lk.hair),R=c.r*255,G=c.g*255,B=c.b*255,im=g.getImageData(0,0,w,h),d=im.data;
    for(let j=0;j<h;j++){const th=Math.PI*(j+0.5)/h,st=Math.sin(th),x=-Math.cos(th);
      for(let i=0;i<w;i++){const ph=2*Math.PI*(i+0.5)/w,a=fn(x,-Math.cos(ph)*st,Math.sin(ph)*st);if(!(a>0))continue;
        const k=4*(j*w+i),q=a>1?1:a;d[k]+=(R-d[k])*q;d[k+1]+=(G-d[k+1])*q;d[k+2]+=(B-d[k+2])*q;}}
    g.putImageData(im,0,0);},0,0,z,face);
  /* HAIR THAT STANDS OFF THE HEAD AS ONE MASS is a shell: one skin over the skull, pushed out as far as the hair is long.
     fn(x,y,z) answers, for a direction from the head's centre, how far out the hair's surface is in head radii; 1 or less is
     no hair there, and the shell is under the skin: the answer should fall smoothly through 1 at the hairline (hairRise), so
     the rim is the hairline itself and not the mesh's steps. One part whatever the style, so its outline is one outline and
     its light one light; `tex` paints its sheet (the skull's sheet: across runs chin, face, crown, nape; down runs ear to ear).
     Its `y` is moved by M.brow with the hairline; a fourth argument is the spot's own height, unmoved, for a shape cut to
     stand on the head as it is (a deck cut level) and not to follow the hairline. A shell that grows from his face (`face`:
     the beard) is asked where his face is, not lowered with the hair (M.brow). Every other shell is asked, and pushed out, along the
     directions of the head as deep as it is tall (HF.far), so its line, its thickness and its deck come in whole with his skull.
     `trim`: only the shell's triangles where hair is are kept */
  M.shell=(fn,o)=>{o=o||{};const sw=o.seg||48,sh=o.rows||32,g=new THREE.SphereGeometry(1,sw,sh);if(!o.up)g.rotateZ(Math.PI/2);   /* `up`: the sheet's pinches at his crown and chin instead of his ears, for a rim that runs level round the head */
    const p=g.attributes.position,v=new THREE.Vector3(),lo=o.face?0:M.brow,u=[0,0,0],none=[];
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const F=face(v.x,v.y,v.z)+M.swell(v.x,v.y,v.z);if(o.face){u[0]=v.x;u[1]=v.y;u[2]=v.z;}else HF.far(v.x,v.y,v.z,u);
      const R=fn(u[0],u[1]+lo*hsm(-0.1,0.5,u[2]),u[2],u[1]),d=Math.max(0.9,R)-1;none.push(R<=0.9);p.setXYZ(i,(v.x*F+u[0]*d)*r,(v.y*F+u[1]*d)*r,(v.z*F+u[2]*d)*r);}
    if(o.trim){const ix=g.index.array,keep=[];for(let t=0;t<ix.length;t+=3)if(!(none[ix[t]]&&none[ix[t+1]]&&none[ix[t+2]]))keep.push(ix[t],ix[t+1],ix[t+2]);g.setIndex(keep);}
    g.computeVertexNormals();if(!o.up)headSeam(g,sw,sh);
    const col=o.col||lk.hair,m=part("head",g,"hair",col,0,hc,0);m.material.side=THREE.DoubleSide;
    if(o.tex){const w=512,h=256,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle=new THREE.Color(col).getStyle();x.fillRect(0,0,w,h);
      o.tex(x,w,h);const tx=new THREE.CanvasTexture(c);tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;
      m.material.map=tx;m.userData.base=new THREE.Color("#FFFFFF");m.material.color.set("#FFFFFF");}
    return m;};
  /* HIS EARS (mq-v265): on each side of his head, from the height of his brow down to the height of his nose's tip, a little
     behind the middle of the head. Two parts an ear, which is what shows at this size: the flap, thin, lying close to the
     head with only its back edge lifted off it, wider at the top than at the lobe; and the hollow inside it a shade deeper.
     The kind is his choice (BODYCHOICE `ears`): round, or pointed (the top drawn up and back to a tip). Hair that covers
     the ears hides them (M.ears); hair cut round them is cut round them by its own hairline */
  M.ears=[];
  {const kind=C.ears==="pointed"?"pointed":"round",sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
    const flap=(seg,rows)=>{const g=new THREE.SphereGeometry(1,seg,rows),p=g.attributes.position;
      for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        z*=0.66+0.4*sm(-1,0.7,y);                                        /* wide at the top, narrow at the lobe */
        if(kind==="pointed"&&y>0){z=z*(1-0.6*y)-0.6*y*y;y*=1.8;}         /* the top drawn up and back to a tip */
        p.setXYZ(i,x,y,z);}
      g.computeVertexNormals();return g;};
    /* each ear lies on the head: its flat side to the skin where it sits, upright, its back edge lifted a little off the
       head and its top leaning a little back, as an ear does */
    /* where it sits is his own (BODYCHOICE earup, earback), and so are its size and how far it stands off (earsize,
       earangle); wherever that is, it is set on the skin there, so an ear is always on his head */
    [1,-1].forEach(s=>{const ey=(REAL?eyeY-0.15:eyeY-0.2)+(C.earup-1)*0.5,ez=HF.inn((REAL?-0.12:-0.1)-(C.earback-1)*0.5)+HEADALL.ear,n=new THREE.Vector3(s*sideX(ey,ez),ey,ez),f=n.length();n.normalize();M.earY=ey;
      const X=n.clone().multiplyScalar(s),Y=new THREE.Vector3(0,1,0).addScaledVector(X,-X.y).normalize(),Z=new THREE.Vector3().crossVectors(X,Y);
      const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.16,s*0.26*C.earangle,0,"YXZ")));
      const k=C.earsize*(REAL?1.25:1),at=(o,m)=>{m.position.set(n.x*(f+o)*r,hc+n.y*(f+o)*r,n.z*(f+o)*r);m.quaternion.copy(q);M.ears.push(m);return m;};
      at(0.012,part("head",flap(14,12),"ear",lk.skin,0,0,0,[0.05*r,0.2*r*k,0.125*r*k]));
      at(0.05,part("head",flap(10,8),"ear",nose(lk.skin),0,0,0,[0.02*r,0.13*r*k,0.07*r*k])).translateZ(0.02*r*k);});}
  /* his eyes, set on the skin from in front; a brow over each, in his hair's colour a shade deeper, lying on the bone above
     the eye and tilted a little down to the outside */
  [0.36*C.eyegap,-0.36*C.eyegap].forEach(ex=>{part("head",new THREE.SphereGeometry(0.12*C.eyesize*r,8,6),"eye",C.eyecol,ex*r,hc+eyeY*r,(frontZ(ex,eyeY)-0.03)*r);
    const by=eyeY+0.17+0.02*C.eyesize,b=part("head",new THREE.SphereGeometry(r,10,6),"brow",C.browcol==="hair"?shadeHex(lk.hair,-0.18):C.browcol,ex*r,hc+by*r,(frontZ(ex,by)-0.005)*r,[0.15,0.036*C.browthick,0.04]);
    b.rotation.order="YXZ";b.rotation.y=Math.sign(ex)*0.3;b.rotation.z=-Math.sign(ex)*(0.14+(C.browtilt-1)*0.3);});
  /* his nose: a bridge that starts narrow between his eyes and widens and stands further off the face down to its tip,
     in his skin a shade warmer, so it is seen from the front by its shape's shadow and from the side by its outline.
     How long, how wide and how far it stands out are his */
  {const top=noseTop,bot=noseBot,cy=(top+bot)/2,hh=(top-bot)/2,g=new THREE.SphereGeometry(1,12,10),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=(1-y)/2,w=0.42+0.58*Math.pow(t,1.6);p.setXYZ(i,x*w,y,z>0?z*(0.3+0.7*Math.pow(t,1.3)):z*0.3);}
    g.computeVertexNormals();
    const c=new THREE.Color(lk.skin).lerp(new THREE.Color(nose(lk.skin)),0.55);
    part("head",g,"nose","#"+c.getHexString(),0,hc+cy*r,(frontZ(0,cy)-(REAL?0.04:0.01))*r,[0.14*C.nosew*r,hh*r,0.31*C.noseout*r]);   /* on the round head it stands a little further off the face, whose cheeks are fuller, so it still shows from the side */
    M.lips={nose:bot/Math.hypot(bot,frontZ(0,bot))};}
  /* his mouth, under his nose: a line of a deeper, warmer shade of his skin lying on the face, straight or turned up at
     its ends in a smile, as wide as he chose; or none, as his card has none. A beard grows round it, so where it is, with
     the foot of his nose, is kept as directions from the head's centre (M.lips: its height, and how far round its corners are) */
  const mouthY=REAL?-0.6:Math.min(ROUNDFACE.mouth+mh,noseBot-ROUNDGAP.mouth),mouthW=0.17*C.mouthw;M.lips.mouth=mouthY/Math.hypot(mouthY,frontZ(0,mouthY));M.lips.half=Math.atan2(mouthW,frontZ(mouthW,mouthY));
  if(C.mouth!=="none"){const my=mouthY,w=mouthW,col="#"+new THREE.Color(nose(lk.skin)).multiplyScalar(0.62).getHexString();
    if(C.mouth==="smile"){const arc=1.1,R=w/Math.sin(arc/2),m=part("head",new THREE.TorusGeometry(R*r,0.02*r,6,14,arc),"mouth",col,0,hc+(my+R-0.02)*r,(frontZ(0,my)-0.012)*r);m.rotation.z=-(Math.PI/2+arc/2);}
    else part("head",new THREE.SphereGeometry(r,10,6),"mouth",col,0,hc+my*r,(frontZ(0,my)-0.012)*r,[w,0.022,0.03]);}
  /* each option of the table, by its part function */
  bodyRows("person").forEach(row=>{if(row.kind==="option"&&typeof BODYPART[row.key]==="function")BODYPART[row.key](M,row.key==="beard"?(C.beard!=="none"?C.beard:beardOf(lk)?"beard":"none"):C[row.key]);});
  /* his hair, by the style his look keeps (hairStyleOf, engine/engine.js): one function a style, and nothing else draws hair */
  {const st=hairStyleOf(lk);root.userData.hair=st;(typeof HAIRPART[st]==="function"?HAIRPART[st]:HAIRPART.cap)(M);}
  /* THE HARD HAT (mq-v277; Pili, run 2026-11-19-claude-b0d1: Meridian's Beto stood bare-headed as a body, his head the cook's,
     between two crewmates who keep theirs as cards). A look with hat:"hard" wears it on its card (drawPerson, grep 'hat==="hard"')
     and now on its body, at the card's proportions: a dome a little wider than the skull in the card's yellow, a brim round it
     in the card's darker yellow, and a lighter ridge from brow to nape. Over the hair whatever its style; a style that stands
     well off the head (an afro, curls) may show beneath it, which is a later ticket when such a person becomes a body */
  if(lk.hat==="hard"){const r=M.r,hc=M.hc,y0=hc+0.2*r;   /* set high and back on the head, so its brim leaves the face to the street's camera, as the card does (Lupe) */
    /* as deep as the head is: its front where it was, its back drawn in with the back of his skull */
    const b=HF.back*r-0.14*r,mid=z=>(z+b)/2,half=z=>(z-b)/2;
    part("head",new THREE.SphereGeometry(1,24,10,0,Math.PI*2,0,Math.PI*0.5),"hat","#F2C230",0,y0,mid(1.12*r),[1.12*r,1.12*r,half(1.12*r)]);
    part("head",new THREE.CylinderGeometry(1,1,0.06*r,28),"hat","#D9A81C",0,y0,mid(1.12*r)-0.06*r,[1.24*r,1,half(1.12*r)+0.12*r]);
    part("head",new THREE.TorusGeometry(1.13*r,0.07*r,6,18,Math.PI),"hat","#F7D768",0,y0,mid(1.12*r),[half(1.12*r)/(1.12*r),1,1]).rotation.y=Math.PI/2;}
  /* the apron, where the world turned it on, cut as his card's is: a bib from the waist up the chest and a skirt from the waist to the
     middle of his thighs, as wide as his hips, over the front of his shirt */
  if(NEW&&lk.outfit==="apron"&&typeof OUTFITON!=="undefined"&&OUTFITON.has("apron"))startApron(M);
  else if(lk.outfit==="apron"&&typeof OUTFITON!=="undefined"&&OUTFITON.has("apron")){const z=td+0.006*H;
    part("spine",new THREE.BoxGeometry(tw*1.1,0.19*H,0.012*H),"apron","#EFE9DC",0,0.055*H,z);
    part("spine",new THREE.BoxGeometry(hx*2.1,0.19*H,0.012*H),"apron","#EFE9DC",0,-0.135*H,z);}
  /* his shadow on the ground, as his card paints one under his feet: it does not move with the walk. Round, as wide as his
     card's, so the camera's slant makes it the card's flat oval whichever way he faces */
  const sh=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.2,depthWrite:false}));
  sh.rotation.x=-Math.PI/2;sh.position.y=0.006;sh.scale.set(tw*1.4,tw*1.4,1);sh.userData={shadow:true};
  /* NOT DRAWN AGAIN OVER THE STREET (mq-v276): the shadow lies on the ground in the street's own pass, where the street hides it as it
     hides the ground. On layer 1, drawn again with him after the depth was cleared and after anyone nearer was drawn over him, it
     darkened the head of anyone standing just in front of him (measured 2026-11-18: 3 to 10% of a named person's pixels; a card in
     front of him the same) */
  root.add(sh);
  M.paint();   /* his head's sheet, painted once now that every layer is laid (PAINTED ONCE, above) */
  shirtPaint(root,{...lk,body:C});
  garmentMake(root,J,skel,{...lk,body:C},b,M);   /* what he wears over his outfit (THE HOODED JACKET); nothing for a look that wears nothing */
  root.userData.joints=J;root.userData.skel=skel;root.userData.build=b;root.userData.choices=C;return root;}
/* ---- THE HOODED JACKET (mq-v304; the owner's confirmed goals of 2026-11-26) ----
   A jacket worn over a person's outfit, in two versions: the hood up, covering the head, and the hood down, lying on the back
   of the shoulders. A person in it with the hood up reaches back with one arm, takes the hood and pulls it down; the hood moves
   with the hand. Built by hand in the body's own shapes, every size read off the skeleton and the build, so it fits every
   build; its hood made so it can later be hung on other clothing.
   THE CONTRACTS (the skeleton; test/engine.smoke.js, grep "THE HOODED JACKET", asks each):
   garmentMake(root,J,skel,lk,build,M) hangs each garment the look wears (garmentsOf, engine/engine.js) on the joints, by its
     part function in GARMENTPART, handed the maker's own kit M (its `part`, so a garment's parts are lit, drawn through walls
     and put away as the body's are). Every part says what it is in userData.wears: "jacket" (its body and sleeves) or "hood".
     A look that wears nothing gets nothing, and its body is exactly what it was before. A body with a hood starts with
     root.userData.hood = "up", and keeps the hood itself as root.userData.hoodPiece (hoodMake).
   hoodArmOf(B) is "right" or "left": the garment's arm, or for "either" one chosen once per body.
   hoodPull(B,t) poses the pull t seconds in, 0 to the garment's `pull`: the hand reaches the hood by the middle, the hood goes
     back and down with the hand, and from the end the hood is "down" and the arm is back at rest.
   peopleKey (THE OTHER PEOPLE'S BODIES) gains what a look wears, for a look that wears something only, so every other key is
     the string it was. */
function garmentMake(root,J,skel,lk,build,M){root.userData.hood=undefined;
  const wear=garmentsOf(lk);if(!wear.length||!M)return;
  wear.forEach(g=>{if(typeof GARMENTPART[g]==="function")GARMENTPART[g](M,GARMENTS[g],root);});}
/* THE GARMENTS' PART FUNCTIONS, one for each row of GARMENTS (engine/engine.js) that draws something, by the row's name, as
   BODYPART is for the body's options: each is handed what the maker knows (M) and its row, and hangs its parts on the joints */
const GARMENTPART={
  /* THE JACKET: its body over his shirt, from just below the shirt's hem to round his shoulders, a little wider and deeper
     than the shirt everywhere and open down the front, wider at the chest, so his shirt shows between its two fronts (the
     outline that says "jacket" and not "a bigger shirt"); a ribbed band at the hem and at each cuff a shade off the cloth; a
     sleeve over each of his arms, on the same joints, so it moves with them; the inside of it a shade darker, seen down the
     front and into the collar. Every size is read off his shirt as it was made (its torso part) and his limbs, so it fits
     every build and every hang. Its collar is left wide, the hood's to fill (hoodMake) */
  jacket(M,row,root){const{J,part,cap,bone,Lm,H}=M,col=row.colours[0],rib=M.shade(col),inside=(row.linings&&row.linings[0])||"#"+new THREE.Color(col).multiplyScalar(0.55).getHexString();   /* a contrasting lining (GARMENTS) */
    const shirt=J.spine.children.find(o=>o.isMesh&&o.userData.wears==="shirt");if(!shirt)return;
    let top,sx,sz,gap;if(M.skel.start)({top,sx,sz,gap}=startJacket(M,col,rib,inside));   /* a body of another start: its own trunk's rings (BODYSTART) */
    else{shirt.geometry.computeBoundingBox();const bb=shirt.geometry.boundingBox,sy=shirt.scale.y,
      lo=shirt.position.y+bb.min.y*sy,hi=shirt.position.y+bb.max.y*sy,tw=bb.max.x*shirt.scale.x,td=bb.max.z*shirt.scale.z,
      capH=(shirt.geometry.parameters&&shirt.geometry.parameters.radius||1)*sy;
    sx=tw*JACKETFIT[0];sz=td*JACKETFIT[1];top=hi-0.3*capH;const hem=lo-0.012*H,open=y=>JACKETGAP[0]+(JACKETGAP[1]-JACKETGAP[0])*hsm((lo+hi)/2,top,y);gap=open(top);
    const prof=[[1,hem+0.02*H],[1.03,(lo+hi)/2],[1.02,hi-capH],[0.97,hi-0.65*capH],[JACKETNECK,top]];
    const body=garmentShell(prof,sx,sz,open);
    part("spine",body,"jacket",col,0,0,0);part("spine",body,"jacket",inside,0,0,0).material.side=THREE.BackSide;
    part("spine",garmentShell([[0.94,hem],[0.97,hem+0.03*H]],sx,sz,open),"jacket",rib,0,0,0).material.side=THREE.DoubleSide;}
    /* the sleeves: each over the shirt's (or the bare arm's) as far as the cuff, the cuff to the wrist, the elbow's ball a shade off */
    ["l","r"].forEach(s=>{let[L,x,y,z]=bone("shoulder_"+s,"elbow_"+s);const ra=Lm.arm*1.25,rf=Lm.forearm*1.3,cuff=0.03*H;
      part("shoulder_"+s,cap(ra,L),"jacket",col,x,y,z);
      [L,x,y,z]=bone("elbow_"+s,"wrist_"+s);const k=(L-cuff)/L;
      part("elbow_"+s,M.fore(rf,L-cuff),"jacket",col,x*k,y*k,z*k);   /* the forearm's sleeve, from the elbow to the cuff */
      part("elbow_"+s,new THREE.CylinderGeometry(rf*0.92,rf*0.92,cuff,16),"jacket",rib,2*x*(1-0.5*cuff/L),2*y*(1-0.5*cuff/L),2*z*(1-0.5*cuff/L));
      part("elbow_"+s,new THREE.SphereGeometry(Math.max(ra,rf)*1.06,14,10),"jacket",M.shade(col),0,0,0);});
    if(row.hood){const n=J.chest.position.clone().add(J.neck.position);   /* the neck joint, in the spine's frame */
      const hd=hoodMake(M,{arm:garmentArm(row.arm,M.lk),joint:"neck",y:top-n.y,rx:JACKETNECK*sx,rz:JACKETNECK*sz,bx:sx,bz:sz,gap,col,inside,pull:row.pull});
      hoodOn(root,J,hd,row);}},
  /* THE HOODIE (mq-v305; the owner's confirmed goal of 2026-11-27): the jacket's hood hung on his own shirt's collar, in his shirt's
     own colour, its lining a lighter shade of it, so he keeps his own look. No shell and no sleeves: his shirt is the hoodie. The
     collar ring is the jacket's, as wide as the head's bottom (a narrower one cuts into the jaw), and the hood folds down onto his
     shirt's own back */
  hoodie(M,row,root){const{J}=M,col=M.lk.shirt,inside="#"+new THREE.Color(col).lerp(new THREE.Color(1,1,1),row.lining).getHexString();
    const shirt=J.spine.children.find(o=>o.isMesh&&o.userData.wears==="shirt");if(!shirt)return;
    shirt.geometry.computeBoundingBox();const bb=shirt.geometry.boundingBox,sy=shirt.scale.y,hi=shirt.position.y+bb.max.y*sy,T=M.skel.trunk,
      tw=T?T.U:bb.max.x*shirt.scale.x,td=T?T.U*0.85:bb.max.z*shirt.scale.z,capH=(shirt.geometry.parameters&&shirt.geometry.parameters.radius||1)*sy,top=T?T.collar:hi-0.3*capH;
    const n=J.chest.position.clone().add(J.neck.position),sx=tw*JACKETFIT[0],sz=td*JACKETFIT[1];
    const hd=hoodMake(M,{arm:garmentArm(row.arm,M.lk),joint:"neck",y:top-n.y,rx:JACKETNECK*sx,rz:JACKETNECK*sz,bx:tw*1.03,bz:td*1.03,gap:JACKETGAP[0],col,inside,pull:row.pull});
    hoodOn(root,J,hd,row);}
};
/* the arm a garment's row names, "right" or "left"; for "either", one of the two chosen once a person by his look (its colours
   and style), so the same person always takes his hood down with the same hand, whenever his body is made */
/* a hood made and hung (hoodMake): the body knows it, its state is "up", the row it came from is kept (its wait and pull), and
   every part of his hair is put away while the hood is up (the owner's answer of 2026-11-26: long hair is hidden while the hood is
   up); hoodPull brings it back as the hood passes over his crown. Shared by every garment with a hood */
function hoodOn(root,J,hd,row){root.userData.hoodPiece=hd;root.userData.hood="up";root.userData.hoodRow=row;
  const hair=[];J.head.traverse(o=>{if(o.isMesh&&o.userData.wears==="hair")hair.push(o);});root.userData.hoodHair=hair;hair.forEach(o=>{o.visible=false;});}
function garmentArm(a,lk){if(a==="right"||a==="left")return a;let h=0;[lk.skin,lk.hair,lk.shirt,lk.style].join("|").split("").forEach(ch=>{h=(h*31+ch.charCodeAt(0))|0;});return h&1?"left":"right";}
const JACKETFIT=[1.14,1.2],JACKETGAP=[0.14,0.34],JACKETNECK=0.84;   /* wider and deeper than his shirt; open down the front (radians each side, hem to collar); the collar's share of the body */
/* a garment's shell round an upright axis: rows of [share of the half width, height] up a profile, each row round the body from
   one edge of its front opening to the other (gap(y) radians either side of the front; 0 or none is closed). One surface: its
   inside is a second part on the same shape, drawn from behind (BackSide) */
function garmentShell(prof,sx,sz,gap,seg){const n=seg||32,pos=[],idx=[];
  prof.forEach(([q,y])=>{const g=gap?gap(y):0;for(let j=0;j<=n;j++){const a=g+(2*Math.PI-2*g)*j/n;pos.push(q*sx*Math.sin(a),y,q*sz*Math.cos(a));}});
  for(let i=0;i<prof.length-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;idx.push(a,a+1,b,b,a+1,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();garmentSeams(g);return g;}
/* where a shell meets itself (a closed row's two ends, a pole), one normal, so no line shows there */
function garmentSeams(g){const p=g.attributes.position,n=g.attributes.normal,at=new Map(),k=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join(",");
  for(let i=0;i<p.count;i++){const s=k(i);if(!at.has(s))at.set(s,[]);at.get(s).push(i);}
  const v=new THREE.Vector3();at.forEach(l=>{if(l.length<2)return;v.set(0,0,0);l.forEach(i=>v.add(new THREE.Vector3().fromBufferAttribute(n,i)));v.normalize();l.forEach(i=>n.setXYZ(i,v.x,v.y,v.z));});
  n.needsUpdate=true;}
/* THE HOOD, ONE PIECE (made so it can be hung on other clothing): hoodMake(M,o) hangs it on the joint o.joint, sewn to a collar
   ring there (o.y its height in that joint's frame, o.rx and o.rz its half width and depth, o.gap the front opening's half
   angle at the collar), in the colours o.col (outside) and o.inside (its lining), and answers the piece, which hoodSet moves
   between up (0) and down (1). UP, it is a dome round his head, sized to what is on his head (the skull, his hair and ears,
   above the jaw) and a little more, peaked at the back as a hood is, open in front from his brow down to the collar so his
   face is framed by the lining, and its foot runs down to the collar ring. DOWN, the same cloth folded back off his head:
   turned back over it, flattened, lying on the back of his shoulders below his head, its foot still sewn to the collar.
   Between them each point of it goes back round his head (never through it), so the cloth slides back off his crown */
const HOODFIT={over:1.1,room:0.1,peak:0.1,brow:0.55,open:0.92,drop:0.95,thick:0.28,wide:0.9,lean:0.12,band:0.22};   /* up: how far it stands off his head, its room behind (head radii), the peak, the brow's height (head radii over its centre), the opening's half angle; down: how far the fold hangs below the collar and how thick it lies (head radii), how wide (its share of the garment's back), and how far its foot stands off his back for each unit it hangs (so it faces the sky a little more than his back does, and is seen as a flap on it); and how much lighter the band round its edge is (a share of the way to white) */
function hoodMake(M,o){const{J,part,r,hc}=M,jt=J[o.joint],hj=J.head,NR=24,NC=36,F=HOODFIT;
  /* the head's centre in the joint's frame, and how far out what covers the head reaches, above his jaw */
  const hp=new THREE.Vector3();for(let q=hj;q&&q!==jt;q=q.parent)hp.add(q.position);
  const c=hp.clone().add(new THREE.Vector3(0,hc,0));let R=r,rear=0;
  hj.children.forEach(m=>{if(!m.isMesh||!/^(skin|hair|ear|brow)$/.test(m.userData.wears))return;const p=m.geometry.attributes.position,v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).multiply(m.scale).applyQuaternion(m.quaternion).add(m.position);if(v.y>hc-0.45*r){R=Math.max(R,Math.hypot(v.x,v.y-hc,v.z));rear=Math.max(rear,-v.z);}}});
  R*=F.over;const deep=Math.min(1,(R+rear*F.over+F.room*r)/(2*R));   /* and drawn in behind to the back of his skull, or his hair's, as his head is (the front of it stays) */
  const top=Math.acos(Math.max(-1,Math.min(1,F.brow*r/R))),foot=Math.PI*0.62;   /* the opening's top (its brow), and where the dome turns down to the collar */
  const fw=th=>th<top?0:F.open*Math.sqrt(Math.min(1,(th-top)/0.45))*(1-hsm(foot,Math.PI,th))+o.gap*hsm(foot,Math.PI,th);
  const low=th=>hsm(Math.PI*0.62,Math.PI*0.86,th);   /* on a shorter neck its foot stays where the collar is and only its sides are drawn in, or the bottom of the dome goes down through the collar and shows its lining */
  const up=[],pin=[],tone=[],back=new THREE.Vector3(0,0.6,-0.8).normalize();
  for(let i=0;i<=NR;i++){const th=Math.PI*i/NR,w=fw(th),s=hsm(foot,Math.PI,th);
    for(let j=0;j<=NC;j++){const ph=w+(2*Math.PI-2*w)*j/NC,d=new THREE.Vector3(Math.sin(th)*Math.sin(ph),Math.cos(th),Math.sin(th)*Math.cos(ph));
      const p=c.clone().addScaledVector(d,R*(1+F.peak*hsm(0.5,1,d.dot(back))));p.z=c.z+R-(c.z+R-p.z)*deep;p.y+=M.sunk*low(th);const q=new THREE.Vector3(o.rx*Math.sin(ph),o.y-0.01*M.H,o.rz*Math.cos(ph));   /* its foot a little inside the collar, so the two edges do not lie on each other */
      p.lerp(q,s);
      /* behind and at his sides it comes down to the collar no narrower than the collar is, so no rim of it stands out under the hood */
      if(s>0){const w=Math.hypot(p.x/o.rx,p.z/o.rz),b=hsm(0.3,-0.2,Math.cos(ph))*hsm(0,0.6,s);if(w>1e-3&&w<1){const k=1+b*(1/w-1);p.x*=k;p.z*=k;}}
      up.push(p);pin.push(s);
      /* its edge round his face, a band a shade off the cloth (as the jacket's hem and cuffs are); and, down, its sides and
         the fold at its foot a shade deeper, as cloth folded over is: painted in, as the light gives no shadow */
      const edge=th<top-0.06?0:j<=1||j>=NC-1?1:j===2||j===NC-2?0.4:0;
      tone.push([edge,Math.max(hsm(0.35,0,th),hsm(0.55,0.95,Math.abs(d.x)))]);}}
  /* DOWN: folded back off his head, as a hood is. Seen from the side, round the head's centre, its cloth runs from the nape
     (sewn to the collar's back) over the crown to the brow. Down, that run is folded at the crown: the half from the nape to
     the crown lies against his back, going down from the collar, the crown is the fold at the foot, and the half from the
     crown to the brow lies over it going back up, its rim at the top: a flap on the back of his shoulders under his head.
     As wide as it was, a little narrowed toward the fold; its foot kept where it is sewn */
  const side=v=>Math.atan2(-(v.z-c.z),v.y-c.y),aB=side(new THREE.Vector3(0,o.y,-o.rz)),aF=top;
  const zb=x=>-o.bz*Math.sqrt(Math.max(0.25,1-(x/o.bx)**2));   /* his back (the garment's), across */
  const down=up.map((u,i)=>{const a=side(u),t=a>=0?Math.min(1,a/aB):Math.max(-1,a/aF),x=u.x/R*F.wide*o.bx*(0.75+0.25*Math.abs(t));
    const y=o.y-0.01*M.H-F.drop*R*Math.cos(t*Math.PI/2),v=new THREE.Vector3(x,y,zb(x)-F.thick*R*(0.5-0.5*Math.sin(t*Math.PI/2))-F.lean*(o.y-y));
    return v.lerp(u,pin[i]);});
  const geo=new THREE.BufferGeometry(),pos=new Float32Array(up.length*3),idx=[];
  for(let i=0;i<NR;i++)for(let j=0;j<NC;j++){const a=i*(NC+1)+j,b=a+NC+1;idx.push(a,b,a+1,b,b+1,a+1);}
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));geo.setIndex(idx);geo.setAttribute("color",new THREE.BufferAttribute(new Float32Array(up.length*3),3));
  /* each point's way down, never through his head. Over it: round the head's centre seen from the side (its angle 0 over the
     head and growing to the back), how far it turns, and its distance from the centre at each end. The cloth low on the
     hood (round his jaw and neck) goes round it instead, seen from above, round his neck to his back; between the two,
     a share of each, so the cloth stays whole */
  const way=up.map((u,i)=>{const d=down[i],au=side(u),ad=side(d),bu=Math.atan2(u.x,u.z-c.z);let t=ad-au,b=Math.atan2(d.x,d.z-c.z)-bu;
    while(t<=-Math.PI/4)t+=2*Math.PI;while(t>1.75*Math.PI)t-=2*Math.PI;while(b<=-Math.PI)b+=2*Math.PI;while(b>Math.PI)b-=2*Math.PI;
    return [au,t,Math.hypot(u.y-c.y,u.z-c.z),Math.hypot(d.y-c.y,d.z-c.z),bu,b,Math.hypot(u.x,u.z-c.z),Math.hypot(d.x,d.z-c.z),hsm(-0.25*R,-0.7*R,u.y-c.y)];});
  const out=part(o.joint,geo,"hood",o.col,0,0,0),lin=part(o.joint,geo,"hood",o.inside,0,0,0);lin.material.side=THREE.BackSide;out.material.vertexColors=true;
  const c0=new THREE.Color(o.col),c1=new THREE.Color(o.col).lerp(new THREE.Color(1,1,1),HOODFIT.band),band=[c1.r/Math.max(0.01,c0.r),c1.g/Math.max(0.01,c0.g),c1.b/Math.max(0.01,c0.b)];
  const H={arm:o.arm==="left"?"left":"right",joint:o.joint,geo,up,down,way,c,tone,band,k:-1,pull:o.pull||1,parts:[out,lin],grab:{}};
  hoodSet(H,0);return H;}
/* the hood k of the way down (0 up, 1 down) */
function hoodSet(H,k){k=Math.max(0,Math.min(1,k));if(H.k===k)return;H.k=k;const p=H.geo.attributes.position,v=new THREE.Vector3();
  const cl=H.geo.attributes.color;
  H.up.forEach((u,i)=>{hoodAt(H,i,k,v);p.setXYZ(i,v.x,v.y,v.z);const[e,f]=H.tone[i],dk=1-0.3*f*k;cl.setXYZ(i,(1+(H.band[0]-1)*e)*dk,(1+(H.band[1]-1)*e)*dk,(1+(H.band[2]-1)*e)*dk);});
  p.needsUpdate=true;cl.needsUpdate=true;H.geo.computeVertexNormals();garmentSeams(H.geo);H.geo.computeBoundingBox();H.geo.computeBoundingSphere();}
/* where the hood's point i is, k of the way down, into v (in the frame of the joint it hangs on) */
function hoodAt(H,i,k,v){const u=H.up[i],d=H.down[i],c=H.c,[au,t,ru,rd,bu,b,hu,hd,m]=H.way[i];
  const a=au+t*k,rr=ru+(rd-ru)*k,over=[u.x+(d.x-u.x)*k,c.y+rr*Math.cos(a),c.z-rr*Math.sin(a)];
  const e=bu+b*k,hh=hu+(hd-hu)*k,round=[hh*Math.sin(e),u.y+(d.y-u.y)*k,c.z+hh*Math.cos(e)];
  return v.set(over[0]+(round[0]-over[0])*m,over[1]+(round[1]-over[1])*m,over[2]+(round[2]-over[2])*m);}
/* the point of the hood a hand takes, for an arm ("l" or "r"): of the points of the hood on that side, the one whose way down
   stays nearest the hand's reach all the way, and of those the highest; chosen once a hood and arm, from the body at rest */
function hoodGrab(B,s){const H=B.userData.hoodPiece;if(H.grab[s]!==undefined)return H.grab[s];
  const J=B.userData.joints,sh=J["shoulder_"+s],reach=0.97*(J["elbow_"+s].position.length()+J["wrist_"+s].position.length()),sd=s==="l"?1:-1;
  const toChest=new THREE.Vector3();for(let q=J[H.joint];q&&q!==sh.parent;q=q.parent)toChest.add(q.position);
  let best=-1,bs=Infinity;
  H.up.forEach((u,i)=>{if(u.x*sd<=0.02)return;let worst=0;
    [0,0.25,0.5,0.75,1].forEach(k=>{const v=hoodAt(H,i,k,new THREE.Vector3()).add(toChest);worst=Math.max(worst,v.distanceTo(sh.position)-reach);});
    const sc=Math.max(0,worst)*10-(u.y+toChest.y)*0.1;if(sc<bs){bs=sc;best=i;}});
  return H.grab[s]=best;}
/* which arm takes the hood down (the contract's): the one the hood was made with (hoodMake, o.arm) */
function hoodArmOf(B){const H=B&&B.userData.hoodPiece;return H&&H.arm==="left"?"left":"right";}
/* an arm reaching for a point (world), by `w` of the way from its rest at his side (0) to there (1), its elbow out and down, or the `way` given (in his chest's frame) */
function armReach(B,s,at,w,way){const J=B.userData.joints,sh=J["shoulder_"+s],el=J["elbow_"+s],wr=J["wrist_"+s],sd=s==="l"?1:-1;
  if(!(w>0)){sh.rotation.set(0,0,sd*armRest(B));el.rotation.set(-ARMREST[1],0,0);return;}
  const L1=el.position.length(),L2=wr.position.length(),T=sh.parent.worldToLocal(at.clone()).sub(sh.position);
  const d=Math.max(Math.abs(L1-L2)+1e-4,Math.min(L1+L2-1e-4,T.length())),be=Math.acos(Math.max(-1,Math.min(1,(L1*L1+L2*L2-d*d)/(2*L1*L2)))),bend=-(Math.PI-be);
  const w0=el.position.clone().add(wr.position.clone().applyAxisAngle(new THREE.Vector3(1,0,0),bend)),dir=T.clone().normalize();
  const q=new THREE.Quaternion().setFromUnitVectors(w0.clone().normalize(),dir);
  const e1=el.position.clone().applyQuaternion(q),pole=way||new THREE.Vector3(sd*0.5,-1,-0.2),perp=v=>v.clone().addScaledVector(dir,-v.dot(dir));
  const a=perp(e1),b=perp(pole);if(a.lengthSq()>1e-12&&b.lengthSq()>1e-12){a.normalize();b.normalize();
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(dir,Math.atan2(new THREE.Vector3().crossVectors(a,b).dot(dir),a.dot(b))));}
  const r0=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,sd*armRest(B)));
  sh.quaternion.copy(r0.slerp(q,w));el.rotation.set(-ARMREST[1]+(bend+ARMREST[1])*w,0,0);}
/* THE PULL: t seconds in, 0 to the garment's `pull`. The first half, the hand rises to its point of the hood (hoodGrab), there
   by the middle; then the hood goes back and down and the hand goes with it, holding that point; then the hand lets go and
   goes back to his side, at rest by the end, the hood down. Called after his stance each frame while it runs (t3BodyPose
   puts the arm at rest, and this lifts it from there); from the end on it is done, and need not be called */
const HOODFOLD=0.36;   /* how thick the fold of cloth he holds is from its middle, in hand radii */
const HOODTIME=[0.5,0.85];   /* shares of the pull: the hand at the hood; the hood down and the hand letting go */
function hoodPull(B,t){const H=B&&B.userData.hoodPiece;if(!H)return;
  const u=Math.max(0,Math.min(1,t/H.pull)),e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},s=hoodArmOf(B)==="left"?"l":"r",sd=s==="l"?1:-1;
  const J=B.userData.joints,ch=J["shoulder_"+s].parent,T0=HOODTIME[0],T1=HOODTIME[1],hand=B.userData.skel.limb.hand,fold=Math.min(hand,handSize(B.userData.skel)[1])*HOODFOLD;
  /* where the hand holds the hood, k of the way down, in the chest's frame: on the cloth, not in it, a fold of it in the closed hand (HOODFOLD) */
  const grip=k=>{hoodSet(H,k);const v=hoodAt(H,hoodGrab(B,s),k,new THREE.Vector3()),o=v.clone().sub(H.c).normalize();v.addScaledVector(o,hand*0.1);
    for(let q=J[H.joint];q&&q!==ch;q=q.parent)v.add(q.position);return v;};
  /* the hand at rest, where it would hold a thing, in the chest's frame */
  armReach(B,s,null,0);B.updateMatrixWorld(true);const rest=ch.worldToLocal(J["wrist_"+s].localToWorld(handHold(B,s,"grip",fold)));
  /* from one place to the other on a curve that comes up in front of him and a little out, never out to the side and round */
  const curve=(a,b,x)=>{const m=a.clone().lerp(b,0.5).add(new THREE.Vector3(sd*0.04,0.02,0.07).multiplyScalar(B.userData.build&&B.userData.build.height||1));
    return a.clone().multiplyScalar((1-x)*(1-x)).addScaledVector(m,2*x*(1-x)).addScaledVector(b,x*x);};
  B.userData.hood=u>=1?"down":u>0?"pulling":"up";
  {const show=u>=T0+0.6*(T1-T0);(B.userData.hoodHair||[]).forEach(o=>{o.visible=show;});}   /* his hair back once the hood has passed over the crown */
  if(u<=T1){const at=u<=T0?curve(rest,grip(0),e(u/T0)):grip(e((u-T0)/(T1-T0)));B.updateMatrixWorld(true);
    handPose(B,s,u>0.8*T0?"grip":"rest",fold);handReach(B,s,ch.localToWorld(at),u<=T0?e(u/T0/0.25):1,"grip",fold);}   /* closing as it comes to the cloth */
  else{   /* letting go: the arm comes down from where it let the hood go, turning at the shoulder and the elbow, to rest */
    const x=e((u-T1)/(1-T1)),at=grip(1);B.updateMatrixWorld(true);handPose(B,s,"rest");handReach(B,s,ch.localToWorld(at),1,"grip",fold);
    const sh=J["shoulder_"+s],el=J["elbow_"+s],q=sh.quaternion.clone(),b=el.rotation.x;
    if(x>=1)armReach(B,s,null,0);
    else{sh.quaternion.copy(q.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,sd*armRest(B))),x));el.rotation.set(b+(-ARMREST[1]-b)*x,0,0);}}
  B.updateMatrixWorld(true);}
/* HIS SHIRT'S PATTERN ON HIS BODY, as on his card (mq-v273; the owner's confirmed goal of 2026-11-17). The card draws the
   pattern in its 14 by 13 shirt; here the same drawing is laid round his body: the card's shirt is the FRONT half of his
   torso, its left edge at his right side and its right edge at his left, its top at his collar and its foot at his hem.
   Each part he wears as shirt is given its own coordinates for it, round its own length (the capsule's own put nine tenths
   of the torso into a sliver of the picture): across, the way round from his back, through his front, to his back again;
   up, from its lowest point to its highest. A pattern that repeats (stripes, dots, the flourish) is drawn twice round the
   torso, front and back, and twice round each sleeve; a pattern a world names in SHIRT_ONCE is ONE mark (a badge, a stamp)
   and is drawn once, on the front of the torso, where the card has it, the sleeves left plain. Plain draws nothing and the
   shirt keeps its own colour, as before. Each body gets its own pictures, so nothing shared is undone when one is put away */
const SHIRT_ONCE=new Set(["stamp","steps","spatter"]);
function shirtPaint(root,lk){
  const f=lk&&Object.prototype.hasOwnProperty.call(SHIRT_PATTERNS,lk.pattern)?SHIRT_PATTERNS[lk.pattern]:null;if(typeof f!=="function"||typeof document==="undefined")return;
  const once=SHIRT_ONCE.has(lk.pattern),K=4,cw=28*K,chh=13*K;
  const sheet=front=>{const cv=document.createElement("canvas");cv.width=cw;cv.height=chh;const g=cv.getContext("2d");g.fillStyle=lk.shirt;g.fillRect(0,0,cw,chh);
    (front?[7]:[-7,7,21]).forEach(ox=>{g.save();g.scale(K,K);g.translate(ox,0);g.beginPath();g.rect(0,0,14,13);g.clip();f(g,0,0,14,13,lk);g.restore();});
    const tx=new THREE.CanvasTexture(cv);tx.wrapS=THREE.RepeatWrapping;tx.magFilter=THREE.NearestFilter;return tx;};
  const wrapUV=geo=>{const p=geo.attributes.position,low=geo.userData.low;let y0=typeof low==="number"?low:Infinity,y1=-Infinity;   /* a forearm's end is flatter than it was (`fore`): its pattern is laid from where that end was, so it lies on the sleeve as before */
    for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0)y0=y;if(y>y1)y1=y;}
    const uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[2*i]=0.5+Math.atan2(p.getX(i),p.getZ(i))/(2*Math.PI);uv[2*i+1]=(p.getY(i)-y0)/Math.max(1e-6,y1-y0);}
    geo.setAttribute("uv",new THREE.BufferAttribute(uv,2));};
  let tile=null,mark=null;
  root.traverse(o=>{if(!o.isMesh||!o.userData||o.userData.wears!=="shirt")return;const torso=o.parent&&o.parent.name==="spine";
    if(once&&!torso)return;   /* a mark goes on his chest, not his sleeves */
    wrapUV(o.geometry);o.material.map=once?(mark=mark||sheet(true)):(tile=tile||sheet(false));o.material.needsUpdate=true;
    o.userData.base=new THREE.Color("#FFFFFF");o.material.color.set("#FFFFFF");o.userData.patterned=true;});}
/* THE PART FUNCTIONS OF THE BODY'S OPTIONS (mq-v262), one for each option row of BODYCHOICE (engine/engine.js) that draws
   something, by the row's key. Each is handed what the maker knows (M: the joints, the skeleton, the look, the build, the
   maker's own `part`, `cap`, `bone` and `knob`) and the word chosen, and hangs its parts on the joints. A row with no
   function here draws nothing and is still kept */
/* A HEAD BUILT AS A SKULL IS (mq-v265; its shape from mq-v393). Two masses joined smoothly: the
   braincase, an egg; and the face, hung in front of it and below it, as a stack of level sections from the eyes down to the
   chin, each a rounded U: widest at the cheekbones, narrower at the corner of the jaw, narrowest at the chin, its front falling
   nearly straight from brow to chin. Then three things a real head has: the back of the skull stops at `back` in one round
   curve; its underside lifts toward the nape; and the edge of the jaw sinks into the skull before it reaches the ear.
   HEADSET is each head's settings, in head radii from the head's centre, HEADALL what the three share. A head is a point in
   that one space, and his own measures move the point:
     cheek jaw chinw   how wide the face is at the cheekbones, at the jaw's corner and at the chin
     gon chin tip      how low the jaw's corner and the chin are, and over what height the chin rounds off
     def               how marked the jaw is: at 0 the face is one egg from cheekbone to chin, at 1 it stays wide to the jaw's corner
     q n               how full that egg is, and how square a level section of the face is
     und               how far back under the chin the face's underside runs
     ball raise        how much of a plain ball is left in the head (the round one), and how much of its height under the eyes is taken out
     up                how far the underside lifts toward the nape
     back              where the back of the skull stops
     soft              how much softer the jaw joins the skull toward the ear
     neckw neckd join  how wide and how deep his neck is, and how softly it runs into his head at its side (HIS NECK, below)
     lift              how far up his neck the head sits, over ROUNDNECK for the round head and his own choice for the others */
const HEADSET=Object.freeze({
  round:Object.freeze({cheek:0.94,jaw:0.8,chinw:0.56,gon:-0.55,chin:-0.86,tip:0.24,def:0.15,q:0.56,n:2.4,und:0.8,ball:0.65,raise:0.16,up:0.16,back:-0.526,soft:0.15,neckw:0.27,neckd:0.29,join:0.16,lift:0}),
  oval:Object.freeze({cheek:0.82,jaw:0.71,chinw:0.44,gon:-0.54,chin:-0.93,tip:0.2,def:0.3,q:0.46,n:2.3,und:0.95,ball:0,raise:0,up:0.2,back:-0.557,soft:0.15,neckw:0.27,neckd:0.29,join:0.28,lift:0.12}),
  square:Object.freeze({cheek:0.84,jaw:0.78,chinw:0.56,gon:-0.62,chin:-0.93,tip:0.22,def:0.7,q:0.5,n:2.8,und:0.8,ball:0,raise:0,up:0.2,back:-0.557,soft:0.25,neckw:0.29,neckd:0.29,join:0.28,lift:0.12})});
const HEADALL=Object.freeze({fwd:0.03,        /* how far ahead of his neck's joint his head sits: his ear over the middle of his shoulder */
  capz:0.4,capy:0.17,up:1.2,down:0.85,wide:1.2,ease:0.9,pow:5,   /* the round back of the skull: where it starts and the height of its middle, how tall over and under that and how wide it is, how soon it is whole, and how tightly it holds */
  in0:0.2,ease0:0.4,ear:0.03,                 /* what lies on the skull is drawn in with its back from here, easing over so much; and the ear this much ahead of that */
  fade0:0.42,fade:0.3});                      /* where the jaw's edge starts to sink into the skull, and how fast */
/* a curve through knots [height, value], highest first, that never overshoots one, read into a table over [y0,y1]: the sections' widths and depths are asked thousands of times */
const headCurve=K=>{const n=K.length,h=[],s=[],m=[];for(let i=0;i<n-1;i++){h[i]=K[i+1][0]-K[i][0];s[i]=(K[i+1][1]-K[i][1])/h[i];}
  m[0]=s[0];m[n-1]=s[n-2];for(let i=1;i<n-1;i++)m[i]=s[i-1]*s[i]<=0?0:(h[i-1]+h[i])*3/((2*h[i]+h[i-1])/s[i-1]+(h[i]+2*h[i-1])/s[i]);
  return y=>{if(y>=K[0][0])return K[0][1];if(y<=K[n-1][0])return K[n-1][1];let i=0;while(y<K[i+1][0])i++;const t=(y-K[i][0])/h[i],u=1-t;
    return u*u*(1+2*t)*K[i][1]+t*t*(3-2*t)*K[i+1][1]+h[i]*t*u*(u*m[i]-t*m[i+1]);};};
const headTab=(f,y0,y1,n)=>{const T=new Float64Array(n+2),d=(y1-y0)/n;for(let i=0;i<=n;i++)T[i]=f(y0+i*d);T[n+1]=T[n];return y=>{const k=Math.max(0,Math.min(n,(y-y0)/d)),i=Math.floor(k);return T[i]+(T[i+1]-T[i])*(k-i);};};
/* the head as a field: under 1 inside it, 1 on its skin, over 1 outside. S: the row of HEADSET, C: his measures */
const headField=(S,C)=>{const A=HEADALL,jw=C.jaw||1,cl=C.chin||1,kw=C.skullw||1,kd=C.skulld||1,d=S.def;
  const cw=0.9*kw,ch=C.crown||1,cb=0.82,cz=-0.04,cf=1.04*kd,cbk=1.08*kd,soft=0.26-0.16*(d-0.5),cheek=S.cheek*(0.7+0.3*jw)*(C.cheeks||1),jaw=S.jaw*jw,chinw=Math.max(0.3,S.chinw*jw),
    gon=-0.4+(S.gon+0.4)*(0.5+0.5*cl),chin=-0.4+(S.chin+0.4)*cl,tip=S.tip,tipY=chin+tip,n=S.n+(d-0.5)*1.2,Y0=-0.12,ball=S.ball>0;
  /* how wide the face is at each height: the egg, and the marked jaw, `def` of the way from the one to the other */
  const pp=Math.log(1-Math.pow(Math.min(0.985,jaw/cheek),1/S.q))/Math.log((Y0-gon)/(Y0-chin)),over=headCurve([[0.3,0.7],[Y0,cheek]]),
    hard=headCurve([[Y0,cheek],[gon+0.02,jaw*(ball?1.16:1.1)],[gon-0.12,jaw*(ball?1:0.92)],[Math.min(chin+0.12,gon-0.2),chinw*1.02]]),
    wide=y=>{if(y>=Y0)return over(y)*1.05;const u=(Y0-y)/(Y0-chin);if(u>=1)return 0;const egg=cheek*Math.pow(1-Math.pow(u,pp),S.q),v=Math.max(0,(chin+0.24-y)/0.24);return (egg+(hard(y)*Math.sqrt(Math.max(0,1-v*v))-egg)*d)*1.05;},
    fr=headCurve([[0.3,0.93],[0.1,0.99],[-0.05,0.95],[-0.4,0.96],[-0.7,0.95],[Math.min(tipY,-0.71),0.93]]),bk=headCurve([[0.3,-0.3],[-0.3,-0.3],[gon,-0.12-0.12*(d-0.5)],[Math.min(tipY,gon-0.12),0.93-S.und]]);
  const off=y=>y<tipY?Math.sqrt(Math.max(0,1-(tipY-y)*(tipY-y)/tip/tip)):1;   /* the chin rounds off to its tip */
  const near=chin+0.06,tab=f=>{const T=headTab(f,near,0.3,400);return y=>y<near?f(y):T(y);};   /* read from a table, but for the last of the chin, which turns too fast for one */
  const W=tab(wide),F=tab(y=>fr(y)-0.25+0.25*off(y)),B=tab(y=>{const f=fr(y),e=off(y);return f-0.25+0.25*e-(f-bk(y))*e;});
  const two=(x,y,z)=>{const a=x/cw,b=y/(y>0?ch:cb),q=(z-cz)/(z>cz?cf:cbk),c=Math.sqrt(a*a+b*b+q*q);if(!(y<0.3&&y>chin))return c;
    const w=W(y),zf=F(y),m=B(y)+0.15,h=z>m?zf-m:0.15;if(!(w>1e-4&&h>1e-4))return c;
    const k=soft+S.soft*hsm(0.4,-0.1,z),g=Math.max(Math.abs(x)/w,Math.abs(z-m)/h);if(g-c>k)return c;   /* no nearer than its larger half */
    let f=Math.pow(Math.pow(Math.abs(x)/w,n)+Math.pow(Math.abs(z-m)/h,n),1/n);if(z<A.fade0){const e=(A.fade0-z)/0.4;f+=A.fade*e*e;}
    if(f-c>k)return c;const t=Math.max(0,Math.min(1,0.5+0.5*(f-c)/k));return f+(c-f)*t-k*t*(1-t);};
  const low=1-S.raise,y0=-0.2,rest=(x,y,z)=>{let Y=y;if(y<y0){const e=y0-y,g=1/(low-S.up*hsm(0.35,-0.75,z))-1;Y=y0-(e<0.25?e+g*e*e*2:e+g*(e-0.125));}
    const v=two(x,Y,z);return ball?Math.sqrt(x*x+Y*Y+z*z)*S.ball+(1-S.ball)*v:v;};
  /* the back of the skull: as deep as makes it stop at `back`, his own depth of skull moving that */
  const back=S.back-1.08*(kd-1),az=(A.capz-back)/Math.pow(1-Math.pow(rest(0,A.capy,back),A.pow),1/A.pow);
  const val=(x,y,z)=>{const v=rest(x,y,z);if(z>A.capz+0.12)return v;const s=hsm(A.capz+0.12,A.capz-A.ease,z),dy=s*(y-A.capy)/(y>A.capy?A.up:A.down),dx=s*x/A.wide,dz=Math.min(0,z-A.capz)/az,c=Math.sqrt(dz*dz+dy*dy+dx*dx)/v;
    return c<0.3?v:v*Math.pow(1+Math.pow(c,A.pow),1/A.pow);};
  /* WHERE A SPOT OF THE HEAD BEFORE ITS BACK WAS DRAWN IN LIES NOW (`inn`), and back again (`out`): the ears, and whatever is drawn for a head as deep as it is tall, move in with the skull */
  const deep=S.ball+(1-S.ball)/cbk,was=-(1-(1-S.ball)*cz/cbk)/deep,e1=A.in0-back,g1=Math.max(0,(A.in0-was-e1)/(e1-A.ease0/2)),w=A.ease0;
  const out=z=>{if(z>=A.in0)return z;const e=A.in0-z;return A.in0-(e<w?e+g1*e*e/(2*w):e+g1*(e-w/2));},
    inn=z=>{if(z>=A.in0||!(g1>0))return z;const E=A.in0-z,e=(Math.sqrt(1+2*g1*E/w)-1)*w/g1;return A.in0-(e<w?e:(E+g1*w/2)/(1+g1));};
  return {val,inn,out,back};};
/* A HEAD WORKED OUT ONCE IS KEPT (HEADKEPT heads, the one asked for longest ago let go): how far out its skin is along a grid of
   directions, half way round (a head is the same on both sides), read between them after; so his skull, his hair, his beard and his
   paint, which ask it thousands of times a body, each ask a table, and a second body with the same head works out nothing. The
   round head answers no measure of its own shape, so every round head is one table */
const HEADKEPT=24,HEADNU=96,HEADNV=128,HEADFORMS=new Map(),HEADKEYS=["jaw","chin","cheeks","crown","skullw","skulld"];
const headKeep=(M,k,f)=>{let v=M.get(k);if(v===undefined)v=f();else M.delete(k);M.set(k,v);if(M.size>HEADKEPT)M.delete(M.keys().next().value);return v;};
/* how far along a direction the head's field last says `1`, coming in from outside it: found between two spots 0.04 of a radius apart, from a guess (the direction before it), then drawn close */
const headOut=(val,x,y,z,g)=>{const D=0.04,f=t=>val(x*t,y*t,z*t)-1;let a=g||1.2,fa=f(a),b,fb;
  if(fa>0){do{b=a;fb=fa;a-=D;fa=f(a);}while(fa>0&&a>0.2);}else{do{b=a+D;fb=f(b);if(fb>0)break;a=b;fa=fb;}while(a<2.4);}
  for(let i=0;i<5&&b-a>2e-4;i++){let m=a+(b-a)*fa/(fa-fb);m=Math.max(a+(b-a)*0.08,Math.min(b-(b-a)*0.08,m));const v=f(m);if(v>0){b=m;fb=v;}else{a=m;fa=v;}}
  return a+(b-a)*fa/(fa-fb);};
const headForm=(face,C)=>{const S=HEADSET[face]||HEADSET.round,c=S===HEADSET.round?{}:C||{},key=[face].concat(HEADKEYS.map(k=>c[k]||1)).join();
  return headKeep(HEADFORMS,key,()=>{const F=headField(S,c),U=HEADNU,V=HEADNV,T=new Float32Array((U+1)*(V+1));
    for(let i=0;i<=U;i++){const a=Math.PI*i/U,s=Math.sin(a),q=Math.cos(a);let g=1;for(let j=0;j<=V;j++){const b=Math.PI*j/V,k=Math.sin(b);T[j*(U+1)+i]=g=headOut(F.val,s*k,Math.cos(b),q*k,g);}}
    const skin=(x,y,z)=>{const l=Math.sqrt(x*x+y*y+z*z)||1,fu=Math.atan2(Math.abs(x),z)/Math.PI*U,fv=Math.acos(Math.max(-1,Math.min(1,y/l)))/Math.PI*V,i=Math.min(U-1,Math.floor(fu)),j=Math.min(V-1,Math.floor(fv)),a=fu-i,b=fv-j,k=j*(U+1)+i;
      return (T[k]*(1-a)+T[k+1]*a)*(1-b)+(T[k+U+1]*(1-a)+T[k+U+2]*a)*b;};
    /* HAIR IS STILL DRAWN ROUND A HEAD AS DEEP AS IT IS TALL, and is drawn in with the skull. far: the direction, on that deep head, of
       the spot this skin has along a direction, into o, and how far out that deep head's skin is there; near: where a spot drawn round
       the deep head lies on this one: on the skin it is the same spot of the skin, and off it it stands as far off as it did */
    const far=(x,y,z,o)=>{const R=skin(x,y,z);x*=R;y*=R;z=F.out(z*R);const l=Math.sqrt(x*x+y*y+z*z)||1;o[0]=x/l;o[1]=y/l;o[2]=z/l;return l;},
      deep=(x,y,z)=>{let t=1;for(let i=0;i<4;i++){const q=F.inn(z*t);t*=skin(x*t,y*t,q)/(Math.sqrt(x*x*t*t+y*y*t*t+q*q)||1);}return t;},   /* how far out the deep head's skin is along a direction of its own */
      near=(x,y,z)=>{if(z>=HEADALL.in0)return[x,y,z];const l=Math.sqrt(x*x+y*y+z*z)||1,s=Math.min(l,deep(x/l,y/l,z/l))*z/l;return[x,y,z+F.inn(s)-s];};
    return {key,S,skin,val:F.val,inn:F.inn,out:F.out,back:F.back,far,deep,near,necks:new Map()};});};
/* HIS NECK, A PART OF ITS OWN (mq-v393). One round part from inside his collar up into his skull, held by two joints as a
   sleeve is by an arm's: its foot by his neck's, its top by his head's, and between them by a share of each, so however his
   head is turned the top goes with it and the foot stays where it is, and nothing has to be told that he moved (a
   THREE.SkinnedMesh; every pose, on foot, seated or on the motorbike, is only joints turned).
   ITS SHAPE is the skull's field and the neck's joined softly (the neck an oval post, `neckw` by `neckd`, whose middle runs from
   NECK.foot up to NECK.top): wide and soft at the nape, so the back of the head runs into it in one curve, close under the
   chin. Where the two join, the skull's own skin swells out to the same joined skin and the neck's sinks under it a little
   further on, so each hides the other's edge and both carry one light. A neck worked out is kept with its head, in head radii
     foot top          how far ahead of the head's middle its middle runs, at the collar (behind his neck's joint) and in the skull
     nape chin         how softly it joins the skull behind and under the chin (at the side: the head's own `join`)
     sink              from this height up it draws in, to end inside the skull
     rings around      the heights its points stand at (over the collar, in shares of the way up to the skull; then in the skull), and how many round it
     room              how much of his shirt's half width and half depth its foot may fill: on a narrow body it draws in on its way down, so it goes into his shirt
     waist head        his choice of thickening at its most (mq-v398): how much wider to each side his neck is at his collar, where it is narrowest, and
                       where it runs into his skull; most: and no wider than the back of his skull is there; far: how much wider the plain neck
                       of the light body, one width all the way, is then
     shade             how much of the shadow under his chin lies on it, at his choice of 1 */
const NECK=Object.freeze({foot:-0.11,top:0.02,nape:0.5,chin:0.12,sink:-0.75,shade:0.35,around:28,room:0.82,waist:0.2,head:0.46,most:0.61,far:0.18,
  rings:Object.freeze([-0.2,-0.3,-0.4,-0.48,-0.56,-0.64,-0.72,-0.8,-0.88,-0.96,-1.05]),HW:64,HH:44});
/* how far up his neck's joint his head sits, in head radii, by his choice of length: at its 1 ROUNDNECK on the round head, and 0.25 and its own `lift` on the others */
const neckUp=(S,C)=>{const n=C.neckl===undefined?NECKSTART.neckl:C.neckl;return S===HEADSET.round?ROUNDNECK+0.25*(n-1):0.25*n+S.lift;};
const neckForm=(H,nk,nf,hy,hz,tw,td)=>{const S=H.S,N=NECK,val=H.val,nw=S.neckw*nk,nd=S.neckd*(0.4+0.6*nk),   /* a thicker neck widens more than it deepens */
    fw=Math.min(nw,N.room*tw),fb=Math.max(N.foot-nd,-N.room*td),ff=Math.min(N.foot+nd,N.room*td),fd=(ff-fb)/2,foot=(fb+ff)/2-hz;   /* and no more of it goes down his collar than his shirt has room for: `tw` by `td`, half as wide and half as deep as his shirt */
  return headKeep(H.necks,[nk,nf,hy,hz,fw,fd,foot].map(v=>v.toFixed(4)).join(),()=>{
  const ease=t=>t>1.25?1:t>0.75?t-(t-0.75)*(t-0.75):Math.max(0,t),mid=y=>{const t=ease((y+hy)/(hy-0.55));return foot+(N.top-foot)*t;};   /* ease: 0 to 1, with no corner at its top, which the light would show */
  /* how far down his neck a height is, 0 in his skull to 1 in his collar; and how wide his neck is there to each side: the post, and what his
     choice of thickening lays on it: `ca` at his collar, no more than his shirt has room for, `sa` at his skull, and between the two one curve
     that opens the faster the nearer his skull, so on a narrow body it is drawn in all the way up and never bulges over a pinch */
  const ca=Math.min(nf*N.waist,Math.max(0,N.room*tw-fw)),sa=Math.max(ca,Math.min(nf*N.head,N.most-nw)),lo=0.1-hy;
  const down=y=>hsm(N.sink,lo,y),half=(y,t)=>{const u=ease((y-lo)/(-0.55-lo));return nw+(fw-nw)*t+ca+(sa-ca)*u*u;};
  /* the joined field at a point: how far out of the joined skin it is, and in hf how much of the neck there is there, 0 to 1 */
  let hf=0;const both=(x,y,z)=>{const Z=z-mid(y),q=Math.sqrt(x*x+Z*Z)||1e-6,cz=Z/q,bk=hsm(0.1,-0.9,cz),fr=hsm(0,0.9,cz),k=S.join+(N.nape-S.join)*bk+(N.chin-S.join)*fr,t=down(y),sx=x/q/half(y,t),sz=cz/(nd+(fd-nd)*t),
      e=q-1/Math.sqrt(sx*sx+sz*sz)+(y>N.sink?(y-N.sink)*(y-N.sink):0),l=Math.sqrt(x*x+y*y+z*z),b=l-l/val(x,y,z),h=hf=Math.max(0,Math.min(1,0.5+0.5*(b-e)/k));return b+(e-b)*h-k*h*(1-h);};
  const E=0.004,nrm=(x,y,z,o)=>{const u=both(x,y,z);o[0]=both(x+E,y,z)-u;o[1]=both(x,y+E,z)-u;o[2]=both(x,y,z+E)-u;const l=Math.hypot(o[0],o[1],o[2])||1;o[0]/=l;o[1]/=l;o[2]/=l;return o;};
  const dark=(x,y,z)=>{const Z=z-mid(y);return hsm(-0.5,0.9,Z/(Math.hypot(x,Z)||1))*hsm(-1.3,-0.7,y);},o=[0,0,0];
  /* his neck's points, in head radii in his neck's joint's frame: rings from inside his skull down to inside his collar */
  const R=N.rings.filter(y=>y>-hy+0.12).concat([-hy+0.05,-hy-0.35]),A=N.around,n=(A+1)*R.length,pos=new Float32Array(n*3),nor=new Float32Array(n*3),dk=new Float32Array(n),top=new Float32Array(n),ix=[];
  for(let j=0;j<R.length;j++)for(let i=0;i<=A/2;i++){const y=R[j],a=2*Math.PI*i/A,s=Math.sin(a),c=Math.cos(a),zc=mid(y),t=down(y),r0=1/Math.hypot(s/half(y,t),c/(nd+(fd-nd)*t)),most=r0+0.06+0.3*(1-hsm(0,0.9,c))+0.75*hsm(0.1,-0.9,c);
    let q=Math.max(0.03,r0-(y>N.sink?(y-N.sink)*(y-N.sink):0)-0.02),d=0;for(let k=0;k<14&&q<most;k++){d=both(s*q,y,zc+c*q);if(d>-1e-3)break;q-=Math.max(-0.08,d);}q=Math.min(q,most);
    both(s*q,y,zc+c*q);const h=hf;q-=0.04*(1-hsm(0.3,0.5,h))+0.05*hsm(-0.2,0.5,c)*(1-hsm(0,0.12,h));   /* under his jaw it sinks further, so a far nod does not lay the two skins on each other */
    
    const x=s*q,z=zc+c*q;nrm(x,y,z,o);const D=dark(x,y,z),w=hsm(-hy+0.12,-0.72,y);
    [i,A-i].forEach((i2,m)=>{const k=j*(A+1)+i2,sg=m?-1:1;pos[3*k]=sg*x;pos[3*k+1]=y+hy;pos[3*k+2]=z+hz;nor[3*k]=sg*o[0];nor[3*k+1]=o[1];nor[3*k+2]=o[2];dk[k]=D;top[k]=w;});}
  for(let j=0;j<R.length-1;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;ix.push(a,b,a+1,b,b+1,a+1);}
  /* and his skull's: the head's skin, swollen out to the joined skin where the neck joins it, with that skin's light */
  const g=new THREE.SphereGeometry(1,N.HW,N.HH);g.rotateZ(Math.PI/2);const p=g.attributes.position,v=new THREE.Vector3(),m=p.count,W=N.HW+1,sp=p.array,sd=new Float32Array(m),so=new Float32Array(m);
  for(let i=0;i<m;i++){v.fromBufferAttribute(p,i).normalize().multiplyScalar(H.skin(p.getX(i),p.getY(i),p.getZ(i)));p.setXYZ(i,v.x,v.y,v.z);}
  const at=[];for(let i=0;i<m;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>0.1||z>0.7)continue;let u=both(x,y,z);const h=hf;if(!(h>0))continue;
    const Z=z-mid(y),bw=hsm(0,-0.7,Z/(Math.hypot(x,Z)||1)),l=Math.hypot(x,y,z),x1=x/l,y1=y/l,z1=z/l;let q=l;for(let k=0;k<8&&u<-1e-3;k++){q-=Math.max(-0.1,u);u=both(x1*q,y1*q,z1*q);}
    const t=1+(Math.max(1,Math.min(1.1+0.25*bw,q/l))-1)*hsm(0.8+0.2*bw,0.55+0.2*bw,h);x*=t;y*=t;z*=t;so[i]=l*(t-1);p.setXYZ(i,x,y,z);nrm(x,y,z,o);both(x,y,z);at.push([i,o[0],o[1],o[2],hsm(0,0.06,hf)]);sd[i]=dark(x,y,z)*hsm(0,0.5,hf);}
  g.computeVertexNormals();headSeam(g,N.HW,N.HH);const sn=g.attributes.normal;
  at.forEach(([i,a,b,c,w])=>{v.set(sn.getX(i)*(1-w)+a*w,sn.getY(i)*(1-w)+b*w,sn.getZ(i)*(1-w)+c*w).normalize();sn.setXYZ(i,v.x,v.y,v.z);});
  return {pos,nor,dark:dk,top,index:ix,skull:{pos:sp,nor:sn.array,uv:g.attributes.uv.array,index:g.index.array,dark:sd},
    swell:(x,y,z)=>{let a=Math.atan2(z,-y);if(a<0)a+=2*Math.PI;const f=a/(2*Math.PI)*N.HW,e=Math.acos(Math.max(-1,Math.min(1,-x)))/Math.PI*N.HH,i=Math.min(N.HW-1,Math.floor(f)),j=Math.min(N.HH-1,Math.floor(e)),b=f-i,c=e-j,k=j*W+i;   /* how far his skull's skin is swollen out along a direction, for hair to lie on it */
      return (so[k]*(1-b)+so[k+1]*b)*(1-c)+(so[k+W]*(1-b)+so[k+W+1]*b)*c;}};});};
/* a sheet wrapped from chin to chin: its two edges meet under his chin, one normal there, so no line shows; and at each pinch */
const headSeam=(g,sw,sh)=>{const p=g.attributes.position,n=g.attributes.normal,a=new THREE.Vector3(),b=new THREE.Vector3();
  for(let i=0;i<=sw;i++)[i,sh*(sw+1)+i].forEach(k=>{a.fromBufferAttribute(p,k).normalize();n.setXYZ(k,a.x,a.y,a.z);});
  for(let j=0;j<=sh;j++){const i0=j*(sw+1),i1=i0+sw;a.fromBufferAttribute(n,i0);b.fromBufferAttribute(n,i1);a.add(b).normalize();n.setXYZ(i0,a.x,a.y,a.z);n.setXYZ(i1,a.x,a.y,a.z);}};
/* THE ROUND HEAD is the ball its card has with a skull in it (its row of HEADSET, `ball`), so it stays the roundest head and has a
   soft jaw and a chin; it is the one a new character starts with. It sits ROUNDNECK of a radius up on its neck, and its eyes, nose
   and mouth start at ROUNDFACE (heights in radii from the head's centre; `brow` is how much lower its hair starts than on the
   plain ball), and it is ROUNDSIZE as large as his own choice of size makes the other heads, as its neck makes him taller */
const ROUNDNECK=0.3,ROUNDSIZE=1.1,
  ROUNDFACE=Object.freeze({eye:0.12,nose:-0.13,mouth:-0.43,brow:0.12}),
  ROUNDGAP=Object.freeze({nose:0.12,mouth:0.16});   /* the round head's least length of nose, and least room between the nose's foot and the mouth (a moustache's) */
/* the round head's table is worked out while the page is idle where a world takes the body, so the first body made does not wait
   for it; a world that takes no body builds nothing */
if(typeof BODYON!=="undefined"&&BODYON&&typeof THREE!=="undefined"&&typeof requestIdleCallback==="function")requestIdleCallback(()=>headForm("round"),{timeout:5000});
/* HIS CHIN'S SHADOW, on his neck and under his jaw (NECK.shade): darkest at the front of his neck close under his chin, and gone
   toward his nape and his collar */
/* AND ITS COLOUR IS A SHADOW'S, NOT A DARKER SKIN'S (the owner's answer of 2026-11-17, from pili's review of run
   2026-11-17-claude-e510): half a brown skin is the brown hair's own colour and reads as a beard. So the skin is taken down
   further in green than in red and blue, toward a cool rose that no hair colour has, and by no more than ROUNDDROP of
   brightness (Rec.601, 0 to 255), so the lightest skin is not stained */
const ROUNDDROP=60,chinShadeCol=skin=>{const s=new THREE.Color(skin),c=new THREE.Color(s.r*0.62,s.g*0.52,s.b*0.6),L=q=>255*(0.299*q.r+0.587*q.g+0.114*q.b),d=L(s)-L(c);
  return d>ROUNDDROP?s.clone().lerp(c,ROUNDDROP/d):c;};
const BODYPART={
  /* the arms. LONG: his shirt's sleeve to the wrist, as his card's arms are all shirt. SHORT: a sleeve of his shirt over the
     top of the upper arm, and below it the arm bare, a little thinner than the sleeve was, to the hand */
  sleeves(M,v){const{part,cap,fore,bone,knob,Lm,lk}=M;
    ["l","r"].forEach(s=>{let[L,x,y,z]=bone("shoulder_"+s,"elbow_"+s);
      if(v==="short"){part("shoulder_"+s,cap(Lm.arm*0.8,L),"skin",lk.skin,x,y,z);
        part("shoulder_"+s,cap(Lm.arm*1.04,L*0.32),"shirt",lk.shirt,x*0.42,y*0.42,z*0.42);}
      else part("shoulder_"+s,cap(Lm.arm,L),"shirt",lk.shirt,x,y,z);
      const fr=v==="short"?Lm.forearm*0.85:Lm.forearm,ar=v==="short"?Lm.arm*0.8:Lm.arm,col=v==="short"?lk.skin:lk.shirt;
      [L,x,y,z]=bone("elbow_"+s,"wrist_"+s);part("elbow_"+s,fore(fr,L),v==="short"?"skin":"shirt",col,x,y,z);
      knob("elbow_"+s,Math.max(ar,fr),col);});},
  /* a beard, apart from his hair (hairBeard). `none` draws nothing */
  beard(M,v){if(!v||v==="none")return;hairBeard(M,v);}
};
const HAIRFALL=[-0.45,-1.2];   /* from here down hair that falls goes over from his head to his back, and from there down it lies there (M.falls) */
/* ---- HIS HAIR, ONE FUNCTION A STYLE (mq-v265) ----
   HAIRPART[style](M) hangs the hair of that style on his head and nothing else: the body's maker calls the one his look
   names (hairStyleOf) and no other code draws hair. What a style is handed, and must keep to:
     · THE HEAD, in the frame of the joint `head`: its centre is (0, M.hc, 0) and its radius M.r; +z is his face, +y up,
       his ears at +x and -x. His eyes sit 0.47 of a radius above the centre and his nose 0.22: hair may not cover them
       from the front, so a fringe ends above 0.62 of a radius over the centre unless the style is one that hides the brow.
     · HAIR THAT STANDS OFF THE HEAD is a part: M.part("head", geometry, "hair", M.hair, x, y, z, [sx,sy,sz]). Every part
       of his hair wears "hair" and is in his hair colour, M.hair, or a shade of it (shadeHex), so one colour changes it all.
     · HAIR THAT FALLS PAST HIS NECK is a part too, made by M.falls(geometry, colour), so it stays on his back when his head turns.
     · HAIR THAT LIES ON THE SKIN is paint: M.scalp((g,w,h)=>{...}) paints on the skull's own sheet, already filled with
       his skin and with the brush set to his hair colour. Across the sheet (w) runs from his chin at 0, by his face at a
       quarter, over his crown at a half, to his nape at three quarters and back to his chin; down the sheet (h) runs from
       one ear to the other, the middle being the middle of his head. A marking is paint: stubble, a fade's shadow, a
       shaved side and a hairline are painted here and never built as parts.
     · REAL HAIR IS THE TARGET, and his card's drawing of the style is the reference for which style it is, not the shape
       to copy: where it grows from, which way it falls, where it is short, what its outline is from the front, the
       side and behind. It must read from the game's camera (above and behind him, forty degrees up) on all four sides.
     · IT IS BUILT AS HAIR IS: growth from the scalp outward. Variation enters where it entered (curls differ one from
       another; the two sides of a parting do not match to the pixel), from a seed that is the same every frame: never
       Math.random at draw time, or he flickers and his body is made again each look.
     · COST: a head of hair is at most about forty parts. Past that, merge or paint */
/* WHAT THE STYLES SHARE. hsm: a smooth step from 0 at a to 1 at b. hairEdge: a hairline, from a list of [degrees round from
   his face, height in head radii]: it answers the height the hair starts at for a spot (x,z), the same either side.
   HAIRLINE is the ordinary one: high on the brow, down by the temple to a sideburn before the ear, up over the ear and
   down to the nape. hairRnd: numbers from a seed, the same every time. hairLumps: a head's worth of soft lumps (curls
   standing out of a mass), as a function of direction, 0 between lumps to 1 on one. hairGrain: the texture of a mass of
   hair on a shell's sheet: "strand" is strands lying front to back, "curl" small curls, "ends" the cut ends of clipped hair */
const hairRise=(e,t)=>e<=0?1+e:1+t;   /* a shell's answer: `e` is the height above the hairline, `t` the hair's length there (which must reach 0 at the line) */
const hsm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const hairEdge=K=>(x,z)=>{const a=Math.atan2(Math.abs(x),z)*180/Math.PI;let i=1;while(i<K.length-1&&K[i][0]<a)i++;
  const A=K[i-1],B=K[i],t=Math.max(0,Math.min(1,(a-A[0])/(B[0]-A[0])));return A[1]+(B[1]-A[1])*t*t*(3-2*t);};
/* hairCurve: a hairline as hairEdge's, from the same list, drawn as one smooth curve through its points (a monotone cubic:
   it never overshoots a point and turns no corner at one), where hairEdge eases flat into every point. A line that runs
   across his brow and down by his temple drawn with hairEdge goes straight across and turns a corner; with this it arches */
const hairCurve=K=>{const n=K.length,d=[],m=new Array(n).fill(0);
  for(let i=0;i<n-1;i++)d.push((K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]));
  for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){const w1=2*(K[i+1][0]-K[i][0])+(K[i][0]-K[i-1][0]),w2=(K[i+1][0]-K[i][0])+2*(K[i][0]-K[i-1][0]);m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i]);}
  return (x,z)=>{const a=Math.atan2(Math.abs(x),z)*180/Math.PI;let i=1;while(i<n-1&&K[i][0]<a)i++;
    const A=K[i-1],B=K[i],h=B[0]-A[0],t=Math.max(0,Math.min(1,(a-A[0])/h)),t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*A[1]+(t3-2*t2+t)*h*m[i-1]+(-2*t3+3*t2)*B[1]+(t3-t2)*h*m[i];};};
const AFROFRONT=[[0,0.76],[25,0.73],[45,0.63],[60,0.46],[72,0.22],[83,0.05],[95,0],[125,-0.28],[150,-0.44],[180,-0.46]];
const AFROBROW=0.72;
/* the broccoli cut's hairline: HAIRLINE with its brow lifted into an arch and its temples rounded, drawn with hairCurve; from
   70 degrees round (the sideburn, the line over the ear and behind it) it is HAIRLINE's, and it follows his ear as HAIRLINE does */
const BROCFRONT=[[0,0.71],[25,0.69],[45,0.6],[58,0.4],[70,0.02],[80,-0.16],[92,-0.16],[104,-0.02],[125,-0.3],[150,-0.46],[180,-0.48]];
const HAIRLINE=[[0,0.7],[30,0.69],[48,0.56],[60,0.3],[70,0.02],[80,-0.16],[92,-0.16],[104,-0.02],[125,-0.3],[150,-0.46],[180,-0.48]];
/* THE LINE ROUND HIS EAR IS CUT ROUND HIS EAR. HAIRLINE's side (the sideburn, the line over the ear and the line behind it)
   was drawn for an ear whose middle sits 0.1 below the middle of the head, as on a head with a jaw. The round head's ears
   sit higher (0.27 above), and there the sideburn hung past the lobe and the hair came down all round the ear. So the
   side of the line is drawn from where his ear is (M.earY, set where the ears are set): it comes up or down with the ear,
   and his brow and his nape stay where they are */
const hairLine=(M,K,mk)=>{const base=(mk||hairEdge)(K||HAIRLINE),d=(typeof M.earY==="number"?M.earY:-0.1)+0.1;
  return Math.abs(d)<1e-6?base:(x,z)=>{const a=Math.atan2(Math.abs(x),z)*180/Math.PI;return base(x,z)+d*hsm(62,80,a)*hsm(140,118,a);};};
const hairRnd=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
const hairLumps=(seed,n,size)=>{const rnd=hairRnd(seed),ga=Math.PI*(3-Math.sqrt(5)),P=[];
  for(let i=0;i<n;i++){const y=1-2*(i+0.5)/n,q=Math.sqrt(1-y*y),a=i*ga+rnd()*0.5;const yy=y+(rnd()-0.5)*0.1,l=Math.hypot(q,yy);P.push([Math.cos(a)*q/l,yy/l,Math.sin(a)*q/l,size*(0.8+0.4*rnd()),0.7+0.3*rnd()]);}
  return (x,y,z)=>{let m=0;for(let i=0;i<n;i++){const L=P[i],d=Math.max(0,1-(x*L[0]+y*L[1]+z*L[2]));if(d>0.5)continue;const v=L[4]*Math.exp(-d/(L[3]*L[3]*0.5));if(v>m)m=v;}return m;};};
const hairGrain=(kind,col,seed,k)=>(g,w,h)=>{const rnd=hairRnd(seed||7),dk=shadeHex(col,-0.13),lt=shadeHex(col,0.08);k=k||1;
  if(kind==="strand"){g.lineWidth=1.5;for(let i=0;i<260;i++){const y=rnd()*h,x=rnd()*w,l=w*(0.12+0.25*rnd());g.globalAlpha=0.25+0.3*rnd();g.strokeStyle=i%3?dk:lt;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y+(rnd()-0.5)*3);g.stroke();if(x+l>w){g.beginPath();g.moveTo(x-w,y);g.lineTo(x+l-w,y);g.stroke();}}}
  else if(kind==="curl"){g.lineWidth=2.2*k;for(let i=0;i<900/(k*k);i++){const x=rnd()*w,y=rnd()*h,q=(4+4*rnd())*k,a=rnd()*6.28;g.globalAlpha=0.3+0.4*rnd();g.strokeStyle=i%3?dk:lt;
      g.beginPath();g.arc(x,y,q,a,a+3.4+rnd()*1.6);g.stroke();}}
  else{for(let i=0;i<5200;i++){g.globalAlpha=0.18+0.3*rnd();g.fillStyle=i%3?dk:lt;g.fillRect(rnd()*w,rnd()*h,2.4,2.4);}}
  g.globalAlpha=1;};
const hairShort=M=>{const{part,r,hc}=M,hr=r*1.05;   /* the short hair he had before the styles: a cap over the crown and a shell behind. The stand-in each style starts from */
  part("head",new THREE.SphereGeometry(hr,24,10,0,Math.PI*2,0,Math.PI*0.36),"hair",M.hair,0,hc,0).rotation.x=-0.21;
  part("head",new THREE.SphereGeometry(hr,24,12,Math.PI+0.3,Math.PI-0.6,0,Math.PI*0.58),"hair",M.hair,0,hc,0).rotation.x=0.3;};
/* A FULL BEARD grows from his cheeks, his upper lip, his jaw, his chin and under his jaw, and never from his lips. On the
   cheek and the lip it lies close, so there it is paint: a line from each sideburn down the cheek to the corner of his
   mouth, a moustache from the foot of his nose down to his upper lip, his lips bare all round his mouth. Along the jaw it
   stands off and hangs down, longer the nearer his chin, so there it is tufts, each grown out from the jaw and no two the
   same size, with the chin's the longest: from the front it widens and lengthens the lower face, from the side it juts down
   and forward from the ear, and from behind it shows only under the jaw. Round his mouth it grows short, so it never stands
   in front of his lips.
   IT GROWS FROM HIS FACE WHERE HIS FACE IS: it is measured from the foot of his nose and from his mouth where they are set
   (M.lips), and its paint and its shell are laid there (`face`), not lowered with the hair's on a head with a jaw. Only its
   sideburn, which meets the hair's, is where the hair's is, and the cheek turns from the one to the other. A goatee is the
   beard round his mouth and on his chin; a moustache the hair on his upper lip, between his nose and his mouth, coming a
   little down past its corners. Its paint is a layer over the hair's (z 1) */
const hairBeard=(M,kind)=>{const len=M.C.beardlen||1,L=M.lips,dg=180/Math.PI,ang=(x,z)=>Math.atan2(Math.abs(x),z),ma=L.half*dg;
  const side=hairEdge([[0,0.03],[17,0],[26,-0.13],[41,-0.06],[57,0.1],[64,0.34],[76,0.34],[84,-1.2],[180,-1.2]]),dy=M.real?0.24:0,
    up=M.real?0.025:0,   /* his mouth sits close under his nose there: his moustache fills the room there is */
    front=hairEdge([[0,L.nose-0.02+up],[ma+5,L.nose-0.04+up],[ma+14,L.mouth-0.05],[41,L.mouth+0.02],[57,L.mouth+0.18],[180,L.mouth+0.18]]);
  /* its upper edge, and how far into the beard a spot is from it down; how near his chin, where it is longest; and how far
     a spot is from his mouth, 1 at the edge of his lips (inside it nothing grows) */
  const top=(x,z)=>{const f=front(x,z);return f+(side(x,z)-dy-M.brow*hsm(-0.1,0.5,z)-f)*hsm(48,64,ang(x,z)*dg);},deep=(x,y,z)=>top(x,z)-y,
    chin=(x,y,z)=>hsm(0.25,0.95,-0.72*y+0.69*z-0.35*x*x),
    lips=(x,y,z)=>{const a=ang(x,z)/(L.half+0.04),v=(y-L.mouth)/(y>L.mouth?0.06-0.6*up:0.085);return Math.sqrt(a*a+v*v);},
    only=(x,y,z)=>kind==="goatee"?hsm(0.62,0.42,ang(x,z)):kind==="moustache"?hsm(L.half+0.12,L.half+0.04,ang(x,z))*hsm(L.mouth-0.05,L.mouth-0.01,y):1;
  M.lay((x,y,z)=>hsm(-0.03,0.05,deep(x,y,z))*hsm(-0.25,0.1,z)*only(x,y,z)*hsm(1,1.2,lips(x,y,z)),shadeHex(M.hair,-0.1),1,true);
  M.shell((x,y,z)=>{const d=deep(x,y,z),b=hsm(-0.3,0.15,z),o=only(x,y,z),e=lips(x,y,z);
    return hairRise(Math.min(d,b-0.3,o-0.25,e-1),hsm(0,0.22,d)*b*o*hsm(1,2.4,e)*(0.05+0.2*len*chin(x,y,z)));},{tex:hairGrain("curl",M.hair,23,0.8),face:true,seg:72});};
const HAIRPART={
  /* HAIR:cap */
  /* SHORT. An ordinary short cut: it grows from a hairline high on the brow, down past the temples to a sideburn, and round
     to the nape; it lies close over the sides and the back, and on top it is a little longer and combed across from a
     parting on one side, lifted at the brow. The hairline, the sideburns and the nape are paint, a shade darker as short
     hair shows its roots; the hair is one shell, close at the sides, fuller on top, with the parting a shallow line in it */
  cap(M){const line=hairLine(M);
    M.lay((x,y,z)=>hsm(0,0.05,y-line(x,z)),shadeHex(M.hair,-0.14));
    M.shell((x,y,z)=>{const e=y-line(x,z),f=hsm(0.1,0.6,z),up=hsm(0.3,0.8,y);
      const part=1-0.5*Math.exp(-Math.pow((x-0.42)/0.05,2))*up;   /* the parting, on his left */
      return hairRise(e,Math.max(hsm(0,0.06,e)*f,hsm(0,0.14,e),hsm(0.5,0.7,y))*(0.045+0.05*up+0.035*f*up)*part);},{tex:hairGrain("strand",M.hair,11),seg:72,rows:48});},
  /* /HAIR:cap */
  /* HAIR:long */
  /* LONG: it grows from the whole scalp, parts down the middle of the crown and falls by its own weight: a curtain each
     side of the face that leaves the brow, the eyes and the jaw open and comes to rest on the front of the shoulder, and
     a sheet behind from the crown to the shoulder blades. Its length past the shoulders is what names it. The scalp under
     it is painted, so no skin shows between locks; over the paint the hair lies as one mass, fullest on top and at the
     crown, and the locks lie on that mass: each one tapered ribbon from the parting over the head and down, close to the
     head while it is on it, wide in its fall and thin at its tip, a little different from its neighbour in width, length
     and shade */
  long(M){M.ears.forEach(e=>{e.visible=false;});   /* long hair falls over his ears */
    const{part,r,hc}=M;
    let sd=7031;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
    const V=(x,y,z)=>new THREE.Vector3(x*r,hc+y*r,z*r);
    const back=M.back,fore=M.front;
    const lock=(P,wid,thk,col,tip)=>{const cv=new THREE.CatmullRomCurve3(P.map(p=>V(p[0],p[1],p[2]))),N=18,K=8,pos=[],idx=[],H=new THREE.Vector3(0,hc,0);
      for(let i=0;i<=N;i++){const t=i/N,c=cv.getPoint(t),T=cv.getTangent(t).normalize();
        const o=new THREE.Vector3(c.x,Math.max(0,c.y-hc),c.z);if(o.lengthSq()<1e-9)o.set(0,1,0);o.normalize();
        const n=o.clone().addScaledVector(T,-o.dot(T));if(n.lengthSq()<1e-6)n.set(0,0,-1);n.normalize();const b=new THREE.Vector3().crossVectors(T,n);
        const f=Math.min(1,0.35+t*4)*(t>0.72?1-(1-tip)*(t-0.72)/0.28:1),w=wid*r*f,k=thk*r*(0.45+0.55*hsm(0.2,0.55,t))*(t>0.8?1-0.6*(t-0.8)/0.2:1);
        const L=c.distanceTo(H),wr=hsm(0.55,0.3,t);   /* on the head (wr 1) the ribbon is bent round the head's centre across its width; hanging free (wr 0) it is flat */
        for(let j=0;j<K;j++){const a=j/K*Math.PI*2,p=c.clone().addScaledVector(b,w*Math.sin(a)),d=p.clone().sub(H),l=d.length();
          if(l>1e-6)p.copy(H).addScaledVector(d,1+(L/l-1)*wr);const m=n.clone().lerp(d.normalize(),wr).normalize();
          pos.push(p.x+m.x*k*Math.cos(a),p.y+m.y*k*Math.cos(a),p.z+m.z*k*Math.cos(a));}}
      for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b2=i*K+(j+1)%K,c2=a+K,d=b2+K;idx.push(a,c2,b2,b2,c2,d);}
      const e0=cv.getPoint(0),e1=cv.getPoint(1);pos.push(e0.x,e0.y,e0.z,e1.x,e1.y,e1.z);const A=(N+1)*K,B=A+1;
      for(let j=0;j<K;j++){idx.push(A,j,(j+1)%K);idx.push(B,N*K+(j+1)%K,N*K+j);}
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
      return M.falls(g,col);};
    /* the skin under it: hair above the brow and over the temples, framing his forehead, and down to the nape where the
       curtains cover it; his cheek in front of the curtains is skin. Until 2026-11-15 everything behind the front of his
       face was painted hair down to his jaw, so from the side his cheek read as hair whatever the locks did; the first mend
       that day took the ordinary hairline in front of the curtains, which sits higher at the temples, and the hair began
       too far back (balding, he said, most on a head with a jaw). So the temples' hair comes down to about the top of his
       cheekbone, beside his eye, and no lower; and on a head with a jaw, whose paint is moved down to its lower eyes less at
       the sides than in front, the temples are brought down by the difference */
    const hl=hairEdge(HAIRLINE),cheek=0.36,line=(x,z)=>{const top=0.8-0.22*Math.min(1,Math.abs(x)/0.6),az=Math.atan2(Math.abs(x),z)*180/Math.PI,under=hsm(70,84,az),
        temple=Math.min(hl(x,z),cheek)-M.brow*(1-hsm(-0.1,0.5,z)),
        front=z>0.7?top:z>0.6?temple+(top-temple)*(z-0.6)/0.1:temple;
      return front*(1-under)-0.6*under;};
    M.lay((x,y,z)=>hsm(-0.015,0.015,y-line(x,z)));
    /* THE HAIR OVER THE TOP IS ONE MASS, AND HAS VOLUME. Every hair from the brow back is combed over the crown before it
       parts into locks, so on the head it lies as one mass: fullest on top and at the crown, where the most hair lies one
       over another, thinner down the sides where the locks take it, and thinning to nothing at the hairline, where only its
       first row lies. Until 2026-11-15 there was only paint in front of the locks' roots, and the locks stood off the skull
       behind it, so from the side the outline stepped down in front of them. The mass is a shell, as the short cap's is.
       Its thickness grows with how far a spot lies behind the hairline, walked from the spot towards the middle of his face
       until the hair ends (so the steep line at his temples thins it as gently as the line over his brow, and no rim stands
       at its edge), and with how high on his head the spot is. The parting is a shallow groove in it and a darker line on its
       sheet, and the sheet's strands run out from the parting to each side and a little back, as the hair is combed */
    const edge=(x,y,z)=>{const l=Math.hypot(x,y,z);return y/l-line(x/l,z/l);},   /* how far into the hair a spot is, as the paint has it, for a spot as a shell is handed it (moved down with the brow, not yet a unit) */
      above=(x,y,z)=>{const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;return edge(x,y+M.brow*hsm(-0.1,0.5,z),z);},
      fromLine=(x,y,z)=>{const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;let e0=above(x,y,z);if(e0<=0)return 0;
        const th=Math.acos(Math.max(-1,Math.min(1,z))),q=Math.sin(th);if(q<1e-4)return 0;
        for(let s=0.04;s<0.42&&s<th;s+=0.04){const a=Math.sin(th-s)/q,b=Math.sin(s)/q,e1=above(a*x,a*y,a*z+b);
          if(e1<=0)return s-0.04*e1/(e1-e0);e0=e1;}
        return 0.42;};
    const mass=(x,y,z)=>{const yt=y-M.brow*hsm(-0.1,0.5,z),groove=1-0.5*Math.exp(-Math.pow(x/0.05,2))*hsm(-0.5,-0.2,z)*hsm(0.6,0.85,yt);
        const up=hsm(0.15,0.75,yt),crown=hsm(0.1,-0.4,z);
        return hsm(0,0.35,fromLine(x,yt,z))*(0.025+up*(0.09+0.03*crown))*groove;},
      rise=(x,y,z)=>hairRise(4*(edge(x,y,z)-0.015),mass(x,y,z));   /* it rises where the paint is wholly hair, and below that it is under the skin at once, so no edge of it shows through the skull */
    M.shell(rise,{tex:(g,w,h)=>{const rnd=hairRnd(29),dk=shadeHex(M.hair,-0.13),lt=shadeHex(M.hair,0.08);g.lineWidth=1.5;
        for(let i=0;i<420;i++){const s=rnd()<0.5?-1:1,u=rnd()*w,v=h/2+s*rnd()*h*0.45,l=h*(0.1+0.22*rnd());
          g.globalAlpha=0.25+0.3*rnd();g.strokeStyle=i%3?dk:lt;g.beginPath();g.moveTo(u,v);g.lineTo(u+0.3*l,v+s*l);g.stroke();}
        const pg=g.createLinearGradient(w*0.3,0,w*0.62,0);pg.addColorStop(0,"rgba(0,0,0,0)");pg.addColorStop(0.25,"rgba(0,0,0,0.35)");pg.addColorStop(0.8,"rgba(0,0,0,0.35)");pg.addColorStop(1,"rgba(0,0,0,0)");
        g.globalAlpha=1;g.strokeStyle=pg;g.lineWidth=2.5;g.beginPath();g.moveTo(w*0.3,h/2);g.lineTo(w*0.62,h/2);g.stroke();},seg:72,rows:48,trim:true});
    /* where no hair grows the shell lies a tenth of a radius under his skin, and even there it showed through his face in
       the preview as specks: so the shell keeps only the triangles with a corner where hair is (`trim`) */
    const over=(x,y,z)=>{const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;return M.deep(x,y,z)+Math.max(0.9,rise(x,y+M.brow*hsm(-0.1,0.5,z),z))-1;};   /* how far out the mass's surface is along a direction of the deep head, in head radii, as M.shell sets it */
    /* what is seen between the curtains, behind his neck: the underside of the sheet, in shadow */
    {const Y=[-0.3,-0.75,-1.2,-1.45,-1.8,-2.8],N=12,pos=[],ix=[];Y.forEach((y,j)=>{const k=hsm(-0.3,-1.05,y);for(let i=0;i<=N;i++){const x=0.9*Math.sin(Math.PI*(i/N-0.5)),b=back(x,Math.min(y,-1.45))+0.07;pos.push(x*r,hc+y*r,(b*k+(1-k)*Math.max(b,-0.42*Math.sqrt(1-x*x)))*r);
          if(j&&i<N){const a=j*(N+1)+i,c=a-N-1;ix.push(a,a+1,c,c,a+1,c+1);}}});
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
      M.falls(g,shadeHex(M.hair,-0.14)).material.side=THREE.DoubleSide;}
    /* a lock by where it leaves the head (the way round from his face, 0, to the back of his head, pi). Where it is on
       his head it lies on the mass: its root and the points over his head are lifted onto the mass's surface, it is thin
       there and bent round the head across its width (a flat ribbon's edges stood off a round head and bunched at the
       parting), and it takes its full thickness and lies flat once it hangs free of the head */
    const fall=(az,sx,kind,nw)=>{const dx=Math.sin(az)*sx,dz=Math.cos(az),R=1.07,zr=kind==="back"?-0.3:0.62-0.5*az/Math.PI*2;
      const P=[kind==="back"?[dx*0.12,1.02,zr+dz*0.12]:[0.02*sx,0.98,zr]];[0.38,0.75,1.12].forEach(a=>{const k=1-a/1.3;P.push([dx*Math.sin(a)*R,Math.cos(a)*R+0.02,zr*k+dz*Math.sin(a)*R]);});
      for(let i=0;i<4;i++){const p=P[i],l=Math.hypot(p[0],p[1],p[2]),s=over(p[0],p[1],p[2])+0.005,q=i?Math.max(s,Math.min(l,s+0.02))-(i===1?0.03:0):s-0.05;P[i]=M.near(...p.map(v=>v*q/l));}
      const len=rnd(),wj=0.9+rnd()*0.25;let wid,tip=0.35;
      const at=(x,y,f)=>P.push([x,y,f(x,y)]);
      if(kind==="front"){P.push(M.near(dx*1.1,-0.35,dz*1.1+0.02));P.push([sx*0.99,-0.95,Math.max(dz,0)+0.06]);at(sx*0.82,-1.45,fore);at(sx*0.7,-1.85,fore);at(sx*0.64,-2.25-0.3*len,fore);wid=0.27;}   /* it falls straight past his jaw by its own weight, and only the shoulder brings it forward */
      else if(kind==="side"){const xe=0.88+0.08*len;P.push(M.near(dx*1.12,-0.4,dz*1.1-0.08));at(sx*0.98,-1.15,back);at(sx*xe,-1.9,back);at(sx*xe*0.96,-2.85-0.3*len,back);wid=0.34;}
      else{const xe=dx*1.15;P.push(M.near(dx*1.1,-0.4,dz*1.12));at(xe*0.95,-1.25,back);at(xe,-2.0,back);at(xe*0.97,-3.0-0.3*len,back);wid=0.36;tip=0.3;}
      lock(P,wid*wj*(nw||1),0.085,shadeHex(M.hair,(rnd()-0.5)*0.1),tip);};
    /* the curtain leaves his head behind his cheek, about where the front of his ear is, as hair parted in the middle does, so from the side his brow, eye, cheek, nose, mouth and chin show */
    [-1,1].forEach(sx=>{fall(1.45,sx,"front",0.72);fall(1.58,sx,"front");fall(1.72,sx,"front");fall(1.8,sx,"side");fall(2.12,sx,"side");
      fall(2.45,sx,"back");fall(2.78,sx,"back");});
    fall(3.1,1,"back");fall(3.05,-1,"back");},
  /* /HAIR:long */
  /* HAIR:curly */
  /* CURLY: it grows all over the scalp and every strand coils, so it stands off the head as one mass of curls, much the same
     length everywhere: over the crown, over the tops of the ears, down to the nape. Its outline is scalloped on every side,
     which is what names it. One shell, standing out further where a curl is and less between two; its sheet is drawn with
     small curls, darker and lighter; the hairline under it is paint, a shade darker, so its edge has roots */
  curly(M){M.ears.forEach(e=>{e.visible=false;});   /* hair this full stands over his ears */
    const line=hairEdge([[0,0.6],[35,0.56],[55,0.3],[72,0.12],[95,0.08],[125,-0.25],[150,-0.42],[180,-0.45]]),lump=hairLumps(0x51ED,64,0.2);
    M.lay((x,y,z)=>hsm(0,0.05,y-line(x,z)),shadeHex(M.hair,-0.14));
    /* the mass is measured on the spot as a unit, as its paint is. The shell is handed it moved down with his brow and not
       yet a unit: on the round head it is one already, but on a head with a jaw it is longer, so its height over the line
       read high and every spot read as the top of a curl. There the mass came down past its own roots and stood at its
       fullest over his brow, and from the side, the camera being above him, it hid his eye and stood in front of its outer
       corner. As a unit, it starts where its roots are painted and its curls are the same curls on every head */
    M.shell((x,y,z)=>{const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;const e=y-line(x,z);return hairRise(e,hsm(0,0.1,e)*M.C.hairvol*(0.1+0.19*lump(x,y,z)));},{tex:hairGrain("curl",M.hair,5),seg:84,rows:56});},
  /* /HAIR:curly */
  /* HAIR:buzz */
  /* A BUZZ is clipped to a few millimetres all over his scalp, so none of it stands off his head: it is paint, and the outline
     is his skull's own. What names it is the hairline, kept whole: straight over his brow, squared at the temples, down in a
     sideburn before each ear, arched over the ear and low across his nape; and the skin showing through the stubble, so it is
     a shade of his hair on his skin and not a cap. The line is one height for each bearing round his head (0 his face, half a
     turn his nape), and a grain from each point's own place keeps the stubble from lying as flat as cloth */
  buzz(M){
    const line=[[0,0.69],[0.62,0.72],[0.9,0.66],[1.0,0.3],[1.06,-0.04],[1.26,-0.04],[1.38,0.2],[1.66,0.2],[1.9,-0.36],[2.4,-0.5],[3.15,-0.5]];
    const top=a=>{let k=1;while(line[k][0]<a)k++;const[a0,y0]=line[k-1],[a1,y1]=line[k],t=(a-a0)/(a1-a0);return y0+(y1-y0)*t*t*(3-2*t);};
    M.scalp((g,w,h)=>{const c=parseInt(g.fillStyle.slice(1),16),im=g.getImageData(0,0,w,h),d=im.data;
      for(let py=0;py<h;py++)for(let px=0;px<w;px++){const th=Math.PI*(py+0.5)/h,ph=2*Math.PI*(px+0.5)/w,st=Math.sin(th);
        const x=-Math.cos(th),y=-Math.cos(ph)*st,z=Math.sin(ph)*st,az=Math.atan2(Math.abs(x),z),steep=(top(Math.min(3.14,az+0.03))-top(Math.max(0,az-0.03)))/0.06;
        const edge=(y-top(az))/(0.05*Math.sqrt(1+steep*steep));if(edge<=0)continue;   /* as soft across a line that drops as across one that runs level */
        const grain=((Math.imul(px,73856093)^Math.imul(py,19349663))>>>0)%997/997,a=Math.min(1,edge)*(0.8+0.07*grain),i=4*(py*w+px);
        d[i]+=((c>>16&255)-d[i])*a;d[i+1]+=((c>>8&255)-d[i+1])*a;d[i+2]+=((c&255)-d[i+2])*a;}
      g.putImageData(im,0,0);},256,128);},
  /* /HAIR:buzz */
  /* HAIR:spiky */
  /* SPIKY: short hair all over, the sides and back lying close (paint) and the top worked up with gel into separate
     points. Each point is a tapered clump that grows out of the scalp along the skull's own slope and then leans up, the
     front ones a little forward; no two are the same length or lean. The outline is a ragged crown of points from every
     side, and the brow is clear under the front row.
     Where his hair starts lower (a head with a jaw, or his hairline brought down: M.brow), it grows from that much lower over
     his brow, as every style's hairline does: the hair under the points and the root of each point drop by M.brow over his
     face, less over his crown and not at all behind, so the front row stands just behind his hairline on every head; each
     point still grows out along the skull's slope where it is rooted and leans up */
  spiky(M){const{part,r,hc}=M,dark=shadeHex(M.hair,-0.12);
    let sd=20265;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
    /* a direction on his head, moved down as his hairline is: by M.brow over his face from the front of the hair under the
       points (Y0, on the round head) down, less and less up to his crown, which stays (so nothing folds), and none behind */
    const Y0=Math.cos(Math.PI*0.3-0.3),sink=(x,y,z)=>{const h=Math.hypot(x,z);if(!M.brow||h<1e-6)return[x,y,z];
      const Y=Math.max(-1,y-M.brow*hsm(-0.1,0.5,z/h)*Math.min(1,Math.max(0,(1-y)/(1-Y0)))),c=Math.sqrt(1-Y*Y);
      return[x/h*c,Y,z/h*c];};
    /* the short hair on the skin: over the crown, down behind the ears to the nape, the hairline high on the brow */
    M.scalp((g,w,h)=>{for(let py=0;py<h;py++)for(let px=0;px<w;px++){
      const ph=2*Math.PI*(px+0.5)/w,th=Math.PI*(py+0.5)/h,x=-Math.cos(th),y=-Math.cos(ph)*Math.sin(th),z=Math.sin(ph)*Math.sin(th);
      const az=Math.abs(Math.atan2(x,z)),t=Math.min(1,Math.max(0,(az-1.0)/0.4)),k=t*t*(3-2*t);
      const line=0.84+(-0.42-0.84)*k;   /* the brow's line in front, falling behind the ears to the nape's */
      if(y>line)g.fillRect(px,py,1,1);}},256,128);
    /* the hair's body under the points, a shade down, so what shows between two points is hair in shadow and not skin */
    {const g=new THREE.SphereGeometry(r*1.045,20,8,0,Math.PI*2,0,Math.PI*0.3),R=r*1.045;
      g.rotateX(-0.3);const p=g.attributes.position;
        for(let i=0;i<p.count;i++){const q=sink(p.getX(i)/R,p.getY(i)/R,p.getZ(i)/R);const n=M.near(q[0]*1.045,q[1]*1.045,q[2]*1.045);p.setXYZ(i,n[0]*r,n[1]*r,n[2]*r);}g.computeVertexNormals();
      part("head",g,"hair",dark,0,hc,0);}
    /* the points, in rings round an axis that leans back as a hairline does */
    const tilt=-0.3,up=new THREE.Vector3(0,1,0),Y=new THREE.Vector3(0,1,0);
    const spike=(pol,az,len,wid)=>{
      const n=new THREE.Vector3(Math.sin(pol)*Math.sin(az),Math.cos(pol),Math.sin(pol)*Math.cos(az)).applyAxisAngle(new THREE.Vector3(1,0,0),tilt);
      n.fromArray(sink(n.x,n.y,n.z));
      const lift=pol>0.7?0.5:0.38,d=n.clone().multiplyScalar(1-lift).addScaledVector(up,lift).add(new THREE.Vector3((rnd()-0.5)*0.3,0,(rnd()-0.5)*0.3+(n.z>0?0.12:0))).normalize();
      const o=M.near(n.x*0.88,n.y*0.88,n.z*0.88),m=part("head",new THREE.ConeGeometry(wid*r,len*r,6),"hair",M.hair,o[0]*r+d.x*len*r/2,hc+o[1]*r+d.y*len*r/2,o[2]*r+d.z*len*r/2);
      m.quaternion.setFromUnitVectors(Y,d);m.rotateY(rnd()*6);};
    spike(0.05,0,0.7,0.25);
    for(let i=0;i<7;i++)spike(0.5+(rnd()-0.5)*0.1,i/7*2*Math.PI+0.5+(rnd()-0.5)*0.3,0.55+rnd()*0.22,0.25);
    for(let i=0;i<13;i++)spike(0.86+(rnd()-0.5)*0.12,i/13*2*Math.PI+(rnd()-0.5)*0.2,0.42+rnd()*0.22,0.23);},
  /* /HAIR:spiky */
  /* HAIR:pony */
  /* A PONYTAIL. It grows from the whole scalp and is drawn back tight to one tie high on the back of the head, so on the
     head it lies flat and smooth and its outline is the skull's; from the tie it stands off, swells and falls behind the
     neck to a thin end. From the front it is a clean high hairline with the tail's arc over the crown, from the side a
     smooth head with a tail arcing out and down, from behind a tail down the middle. The tail off the tie names it.
     Built so: the hairline is paint, the drawn-back hair a thin shell cut along that same hairline, the tie a band a
     shade darker, and the tail one tapered lock on a curve with two thinner locks beside it, a shade darker, that leave
     it at its end as loose hair does */
  pony(M){const{part,r,hc}=M,dark=shadeHex(M.hair,-0.12),in1=M.near(0,0.6,-1.1)[2]+1.1,V=(x,y,z)=>new THREE.Vector3(x*r,hc+y*r,(z+in1)*r);   /* the tie comes in with the back of his skull, and the tail with it */
    /* the hairline, on the head as a ball of radius one: high over the brow, down past the temple, behind the ear, to the nape */
    const edge=(ax,az)=>0.77-1.25*Math.pow((1-az)/2,0.8);
    M.scalp((g,w,h)=>{for(let py=0;py<h;py++)for(let px=0;px<w;px++){const ph=(px+0.5)/w*2*Math.PI,th=(py+0.5)/h*Math.PI,s=Math.sin(th);
      const x=-Math.cos(th),y=-Math.cos(ph)*s,z=Math.sin(ph)*s,d=Math.hypot(x,z)||1e-6;if(y>edge(x/d,z/d)-0.02)g.fillRect(px,py,1,1);}},256,128);
    /* the shell stops at the hairline exactly: a point of it that would lie on his face is drawn up to the line */
    {const g=new THREE.SphereGeometry(1,48,24),p=g.attributes.position;g.rotateZ(Math.PI/2);
      for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const d=Math.hypot(x,z)||1e-6,e=edge(x/d,z/d);
        if(y<e){const k=Math.sqrt(1-e*e)/d;x*=k;z*=k;y=e;}const q=Math.min(1.035,M.deep(x,y,z)+0.06),n=M.near(x*q,y*q,z*q);p.setXYZ(i,n[0]*r,n[1]*r,n[2]*r);}
      g.computeVertexNormals();part("head",g,"hair",M.hair,0,hc,0);}
    /* a lock: a tube along a curve, as thick at each place along it as `rad` says, wider than it is deep by `flat` */
    const lock=(pts,rad,col,flat)=>{const cv=new THREE.CatmullRomCurve3(pts.map(q=>V(q[0],q[1],q[2]))),N=18,S=8,P=[],I=[],ref=new THREE.Vector3(1,0,0);
      for(let i=0;i<=N;i++){const t=i/N,c=cv.getPoint(t),T=cv.getTangent(t),a=new THREE.Vector3().crossVectors(T,ref).normalize(),b=new THREE.Vector3().crossVectors(T,a),R=rad(t)*r;
        for(let j=0;j<S;j++){const an=j/S*2*Math.PI,ca=Math.cos(an)*R,sa=Math.sin(an)*R*flat;P.push(c.x+a.x*ca+b.x*sa,c.y+a.y*ca+b.y*sa,c.z+a.z*ca+b.z*sa);}}
      for(let i=0;i<N;i++)for(let j=0;j<S;j++){const A=i*S+j,B=i*S+(j+1)%S,C=A+S,D=B+S;I.push(A,B,C,B,D,C);}
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return part("head",g,"hair",col);};
    const swell=(t,a,b,c)=>t<0.16?a:t<0.5?a+(b-a)*Math.sin((t-0.16)/0.34*Math.PI/2):c+(b-c)*Math.cos((t-0.5)/0.5*Math.PI/2);
    lock([[0,0.42,-0.8],[0,0.6,-1.1],[0,0.56,-1.44],[0,0.14,-1.66],[0,-0.48,-1.58],[0,-1.05,-1.38]],t=>swell(t,0.15,0.27,0.03),M.hair,1.15);
    lock([[0.06,0.55,-1.05],[0.13,0.52,-1.42],[0.17,0.1,-1.62],[0.15,-0.4,-1.58],[0.1,-0.8,-1.48]],t=>swell(t,0.08,0.15,0.02),dark,1);
    lock([[-0.06,0.55,-1.05],[-0.14,0.5,-1.41],[-0.18,0.06,-1.6],[-0.14,-0.45,-1.57],[-0.08,-0.88,-1.45]],t=>swell(t,0.08,0.14,0.02),dark,1);
    {const m=part("head",new THREE.CylinderGeometry(0.19*r,0.19*r,0.12*r,12),"hair",shadeHex(M.hair,-0.3),0,hc+0.6*r,(in1-1.1)*r);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0.15,-1).normalize());}},
  /* /HAIR:pony */
  /* HAIR:afro */
  /* AN AFRO. It grows from the whole scalp, hairline to nape, in tight curls that stand straight out to one length, so it is a
     ball wider than his head and centred a little above and behind it; his face looks out from under its front edge. One
     shell, as round as it is picked out, its surface only just uneven, drawn with small tight curls; the hairline, the
     temples and the nape are paint, so no skin shows at its roots */
  afro(M){M.ears.forEach(e=>{e.visible=false;});   /* hair this full stands over his ears */
    const line=hairCurve(AFROFRONT),lump=hairLumps(1337,110,0.15);   /* at the temple the hairline stays above his eye until it turns down in front of his ear, as a temple does: hair this thick growing beside the eye would stand between it and anyone to his side */
    const cy=0.2,cz=-0.08,rho=1+0.5*M.C.hairvol;
    M.lay((x,y,z)=>hsm(0,0.05,y-line(x,z)),shadeHex(M.hair,-0.14));
    M.shell((x,y,z)=>{const L=line(x,z),e=y-L,b=y*cy+z*cz,R=b+Math.sqrt(b*b-cy*cy-cz*cz+rho*rho),   /* the ball's surface along this direction */
        u=L>AFROBROW?e*(1-AFROBROW)/(1-L):e,s=hsm(0.15,0.7,z),k=hsm(30,60,Math.atan2(Math.abs(x),z)*180/Math.PI);   /* where the arch lifts the line above the brow's old height, the hair comes out of it a little faster, so over the top it is as long as before and no dent runs back from the arch */
      return hairRise(e,hsm(0,0.14+0.34*s+0.16*(1-s)*k,u)*(R*(0.97+0.04*lump(x,y,z))-1));},{tex:hairGrain("curl",M.hair,11,0.6),seg:72,rows:48});},   /* over his face it comes out of the hairline more slowly than at the sides and back, so its rim stands above his brow, not on his eyes; at the sides and back (k: 30 to 60 degrees round from his face and on) it comes out more gradually still, so its lower edge curves in under it */
  /* /HAIR:afro */
  /* HAIR:mohawk */
  /* MOHAWK: the sides shaved to stubble (paint) and one strip of long hair left down the middle from above the brow over
     the crown to the nape, stood straight up into a fan. The fan is one blade of hair, as wide as the strip where it
     leaves the scalp and thinning to an edge, and the edge is worked into points: tallest over the crown, shorter at the
     brow and the nape, no two the same. From the front it is a narrow tall crest between two bare sides; from the side a
     ragged half-wheel */
  mohawk(M){const{part,r,hc}=M;
    let sd=58813;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
    /* the shaved sides: stubble inside the hairline, and the strip the crest grows from in full colour */
    M.scalp((g,w,h)=>{for(let py=0;py<h;py++)for(let px=0;px<w;px++){
      const ph=2*Math.PI*(px+0.5)/w,th=Math.PI*(py+0.5)/h,x=-Math.cos(th),y=-Math.cos(ph)*Math.sin(th),z=Math.sin(ph)*Math.sin(th);
      const az=Math.abs(Math.atan2(x,z)),t=Math.min(1,Math.max(0,(az-1.0)/0.4)),k=t*t*(3-2*t);
      const line=0.84+(-0.42-0.84)*k;
      if(y>line){g.globalAlpha=Math.abs(x)<0.2?1:0.42;g.fillRect(px,py,1,1);}}g.globalAlpha=1;},256,128);
    /* the fan: th runs from above his brow (a0) over the crown (pi/2) to his nape (a1). Along it the edge goes point,
       notch, point; each point leans a little off its root and a little to one side, as a clump set with gel does */
    const a0=1.08,a1=3.42,wide=0.19*r,N=11,K=2*N+1,L=[],R=[],O=[];
    for(let i=0;i<K;i++){const u=i/(K-1),th=a0+(a1-a0)*u,tip=i%2===1;
      const tall=0.22+0.62*Math.sin(Math.PI*Math.min(1,u*1.22))**0.8+(rnd()-0.5)*0.14;
      const out=i===0||i===K-1?0.96:1+(tip?tall:tall*0.55),to=th+(tip?(rnd()-0.5)*0.1-(u-0.4)*0.22:0);
      const n=M.near(0,Math.sin(th)*0.9,Math.cos(th)*0.9),o=M.near(0,Math.sin(to)*out,Math.cos(to)*out);
      L.push([-wide,n[1]*r,n[2]*r]);R.push([wide,n[1]*r,n[2]*r]);O.push([tip?(rnd()-0.5)*0.1*r:0,o[1]*r,o[2]*r]);}
    const v=[],tri=(a,b,c)=>v.push(...a,...b,...c);
    for(let i=0;i<K-1;i++){tri(L[i],O[i],O[i+1]);tri(L[i],O[i+1],L[i+1]);tri(R[i],O[i+1],O[i]);tri(R[i],R[i+1],O[i+1]);}
    tri(L[0],R[0],O[0]);tri(L[K-1],O[K-1],R[K-1]);
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();
    part("head",g,"hair",M.hair,0,hc,0).material.side=THREE.DoubleSide;},
  /* /HAIR:mohawk */
  /* HAIR:braids */
  /* TWO BRAIDS. The hair is parted down the middle from brow to nape, drawn flat down each side of the head over the
     ear, gathered under it and plaited into a rope that hangs in front of the shoulder to a tie and a short loose end.
     From the front it is a centre parting and a plait either side of the face, from the side one plait under the ear,
     from behind the parting and both plaits. The plaits name it.
     Built as a plait is made: three strands, each laid over the middle one in turn, from the left and then from the
     right. Each strand is its own tube on its own path round the plait's centre line: it swings from one edge to the
     other and back, and is on top while it travels from an edge to the middle, underneath while it travels from the
     middle out. So the plait is wider than it is thick, its face is a column of strands slanting in from each edge to
     the middle (the V's), its outline zigzags gently on both sides, and it narrows and tightens to the tie, a band a
     shade darker, after which the strands come loose in a short tuft. The three strands of a plait are one geometry;
     the two plaits differ a little in length, hang and phase, as plaits do */
  braids(M){const{part,r,hc}=M,dark=shadeHex(M.hair,-0.12);
    const line=hairEdge([[0,0.62],[30,0.6],[50,0.48],[70,0.36],[93,0.26],[110,-0.12],[125,-0.44],[150,-0.5],[180,-0.5]]);
    M.lay((x,y,z)=>hsm(0,0.04,y-line(x,z)),dark);
    /* the flat hair: one shell, drawn down from the parting either side, the parting a groove in it */
    M.shell((x,y,z)=>{const e=y-line(x,z);return hairRise(e,hsm(0,0.06,e)*(0.055+0.07*hsm(0.82,0.97,Math.abs(x))*hsm(0.75,0.45,y))*(0.35+0.65*hsm(0.0,0.07,Math.abs(x))));}   /* fuller where it is drawn over the top of each ear */,{tex:(g,w,h)=>{const rnd=hairRnd(3),dk=shadeHex(M.hair,-0.1),lt=shadeHex(M.hair,0.07);
      for(let i=0;i<170;i++){const x=rnd()*w;g.globalAlpha=0.22+0.3*rnd();g.strokeStyle=i%3?dk:lt;g.lineWidth=1;g.beginPath();g.moveTo(x,0);g.lineTo(x+(rnd()-0.5)*6,h);g.stroke();}g.globalAlpha=1;}});
    /* a tube along a list of points, its section an ellipse `w` across the plait's face and `d` through it (both per point,
       in head radii); `F` the way the plait's face looks. Pushed into one geometry's arrays */
    const S=10,tube=(G,P,w,d,F,V)=>{const n=P.length,o=G.pos.length/3,T=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3();
      for(let i=0;i<n;i++){T.subVectors(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)]).normalize();e1.copy(F).addScaledVector(T,-F.dot(T)).normalize();e2.crossVectors(T,e1);
        for(let j=0;j<S;j++){const a=j/S*Math.PI*2,cw=Math.cos(a)*w[i]*r,sd=Math.sin(a)*d[i]*r;
          G.pos.push(P[i].x+e2.x*cw+e1.x*sd,P[i].y+e2.y*cw+e1.y*sd,P[i].z+e2.z*cw+e1.z*sd);G.uv.push(j/S,V?V[i]:i/(n-1));}}
      for(let i=0;i<n-1;i++)for(let j=0;j<S;j++){const A=o+i*S+j,B=o+i*S+(j+1)%S;G.idx.push(A,A+S,B,B,A+S,B+S);}
      const c0=G.pos.length/3;G.pos.push(P[0].x,P[0].y,P[0].z,P[n-1].x,P[n-1].y,P[n-1].z);G.uv.push(0,0,0,1);
      for(let j=0;j<S;j++){G.idx.push(c0,o+(j+1)%S,o+j);G.idx.push(c0+1,o+(n-1)*S+j,o+(n-1)*S+(j+1)%S);}};
    /* a strand's sheet: round it (across) and along it by where it is in its weave (down: one turn of the weave), so it
       is a shade deeper where it runs under its neighbours and along its two sides where it presses on them, with the
       grain of the hair running along it */
    const sheet=(seed,weave)=>{const w=64,h=128,c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d"),rnd=hairRnd(seed),base=new THREE.Color(M.hair);
      const im=g.createImageData(w,h),D=im.data,dk=new THREE.Color(shadeHex(M.hair,-0.28));
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=2*Math.PI*(y+0.5)/h,a=2*Math.PI*(x+0.5)/w;
        const under=weave?hsm(0.1,-0.8,-Math.sin(2*u)):0,side=Math.pow(Math.abs(Math.cos(a)),6),k=Math.min(1,0.55*under+0.35*side),i=4*(y*w+x);
        D[i]=255*(base.r+(dk.r-base.r)*k);D[i+1]=255*(base.g+(dk.g-base.g)*k);D[i+2]=255*(base.b+(dk.b-base.b)*k);D[i+3]=255;}
      g.putImageData(im,0,0);const dk2=shadeHex(M.hair,-0.14),lt=shadeHex(M.hair,0.1);g.lineWidth=1;
      for(let i=0;i<70;i++){const x=rnd()*w;g.globalAlpha=0.2+0.3*rnd();g.strokeStyle=i%3?dk2:lt;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}g.globalAlpha=1;
      const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;return tx;};
    const mesh=(G,tx)=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(G.pos,3));
      g.setAttribute("uv",new THREE.Float32BufferAttribute(G.uv,2));g.setIndex(G.idx);g.computeVertexNormals();const m=part("head",g,"hair",M.hair,0,0,0);
      m.material.map=tx;m.userData.base=new THREE.Color("#FFFFFF");m.material.color.set("#FFFFFF");return m;};
    [1,-1].forEach(sd=>{const rnd=hairRnd(sd>0?4711:9257),len=(1+(rnd()-0.5)*0.08)*M.C.braidlen,lean=(rnd()-0.5)*0.06,ph=rnd()*Math.PI*2;
      /* the plait's centre line: gathered behind the ear and below it, where the neck begins, then down and forward over the shoulder to the tie */
      const cv=new THREE.CatmullRomCurve3([[0.62,-0.38,-0.4],[0.8,-0.82,-0.12],[0.86+lean,-1.45*len,0.18],[0.8+lean,-2.1*len,0.3]].map(q=>M.near(...q)).map(q=>new THREE.Vector3(sd*q[0]*r,hc+q[1]*r,q[2]*r)));
      if(M.skel.start)cv.points=plaitOver(M,cv,sd);   /* a body of another start: over its own chest (BODYSTART) */
      const Fd=new THREE.Vector3(sd*0.6,0,1).normalize(),N=160,K=2.9,G={pos:[],uv:[],idx:[]};
      for(let s=0;s<3;s++){const P=[],w=[],d=[],V=[],c=new THREE.Vector3(),T=new THREE.Vector3(),F=new THREE.Vector3(),W=new THREE.Vector3();
        for(let i=0;i<=N;i++){const t=i/N;cv.getPoint(t,c);cv.getTangent(t,T);F.copy(Fd).addScaledVector(T,-Fd.dot(T)).normalize();W.crossVectors(T,F);
          const env=(1-0.35*t)*(0.75+0.25*hsm(0,0.08,t)),cl=1-0.7*hsm(0.86,1,t);   /* narrower down its length; drawn together into the tie */
          const u=2*Math.PI*K*(t+0.3*t*t)/1.3+ph+s*2*Math.PI/3;
          const lat=0.145*env*cl*Math.sin(u),dep=-0.045*env*cl*Math.sin(2*u);
          P.push(c.clone().addScaledVector(W,lat*r).addScaledVector(F,dep*r));w.push(0.098*env);d.push(0.062*env);V.push(u/(2*Math.PI));}
        tube(G,P,w,d,Fd,V);}
      mesh(G,sheet(sd>0?31:57,true));
      /* the tie, and the loose end below it: the strands' ends, a few thin locks spreading a little */
      const e=cv.getPoint(1),T=cv.getTangent(1),tie=part("head",new THREE.CylinderGeometry(0.096*r,0.096*r,0.08*r,14),M.C.tiecol==="shade"?"hair":"tie",M.C.tiecol==="shade"?shadeHex(M.hair,-0.3):M.C.tiecol,e.x,e.y,e.z);
      tie.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),T);
      const L={pos:[],uv:[],idx:[]},Wt=new THREE.Vector3().crossVectors(T,Fd).normalize();
      for(let k=0;k<5;k++){const sp=(k-2)/2,ln=(0.22+0.08*rnd())*r,P=[],w=[],d=[];
        for(let i=0;i<=8;i++){const q=i/8;P.push(e.clone().addScaledVector(T,ln*q).addScaledVector(Wt,(sp*0.035+sp*0.05*q*q+(rnd()-0.5)*0.01)*r).addScaledVector(Fd,(Math.abs(sp)-0.5)*0.02*r));
          const f=q<0.35?1:1-Math.pow((q-0.35)/0.65,1.6);w.push(0.046*f+0.01);d.push(0.032*f+0.008);}
        tube(L,P,w,d,Fd);}
      mesh(L,sheet(sd>0?33:59,false));});},
  /* /HAIR:braids */
  /* HAIR:flat */
  /* FLAT TOP. The sides and the back are clipped close and the top stands straight up and is cut off level, so the hair is
     longest at the front and the corners and shortest over the crown, and the outline is a box with a deck on a round
     head. The clipped sides are paint, thinner toward the nape. The top is one shell: walls that rise straight from the
     head's sides and a level deck, its corners rounded as clippers leave them; its sheet shows the cut ends.
     The front wall is the hair at his hairline standing up, so it stands where his hairline is, as far in front of his
     forehead there as on the round head: where his hair starts lower (a head with a jaw, M.brow), his forehead is further
     forward there and the wall comes down and forward with it. The deck is cut level on his head as it is, not moved with
     the hairline (moved, it sank toward his face and his scalp showed through it) */
  flat(M){const line=hairLine(M),top=1+0.2*M.C.hairvol,hw=0.8,zb=0.8,p=6;
    const fore=b=>{const y=line(0,1)-b,z=Math.sqrt(1-y*y);return z*M.face(0,y,z);},zf=M.brow?fore(M.brow)+0.76-Math.sqrt(1-line(0,1)*line(0,1)):0.76;
    M.lay((x,y,z)=>{const e=y-line(x,z);return hsm(0,0.04,e)*Math.min(1,0.4+e*1.3);},shadeHex(M.hair,-0.2));
    M.shell((x,y,z,Y)=>{if(y<0.2)return 0.9;const wall=Math.pow(Math.pow(Math.abs(x)/hw,p)+Math.pow(Math.abs(z)/(z>0?zf:zb),p),-1/p);
      return Math.min(top/Y,wall,1+2.5*Math.min(y-line(x,z),y-0.5));}   /* and it starts at his hairline in front, and no lower than his temples at the sides */,{tex:hairGrain("ends",M.hair,5),seg:64,rows:64,up:true});},
  /* /HAIR:flat */
  /* HAIR:buns */
  /* TWO BUNS. The hair is parted down the middle and pulled tight over the scalp to two points high on his head, one over
     each ear, and each length is wound there into a ball. The pulled hair lies on the skin, so it is paint, with the parting
     left bare; each bun is the wound length: a coil at its foot, a ball on it, a turn of the end on top */
  buns(M){const{part,r,hc}=M,dark=shadeHex(M.hair,-0.12);
    const bun=s=>new THREE.Vector3(0.6*s,0.79,-0.12).normalize();
    M.scalp((g,w,h)=>{const hair=g.fillStyle,b=bun(1),u=new THREE.Vector3(0,0,1).cross(b).normalize(),v=b.clone().cross(u);
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){const th=Math.PI*(j+0.5)/h,ph=2*Math.PI*(i+0.5)/w,
        x=Math.cos(th),y=-Math.sin(th)*Math.cos(ph),z=Math.sin(th)*Math.sin(ph),t=Math.min(1,Math.max(0,(0.2-z)/0.6)),e=t*t*(3-2*t);
        if(y<(0.68-0.5*x*x)*(1-e)-0.45*e||(Math.abs(x)<0.03&&z>-0.3))continue;
        const ax=Math.abs(x),az=Math.atan2(ax*v.x+y*v.y+z*v.z,ax*u.x+y*u.y+z*u.z);   /* the way round the bun on its own side: each strand is pulled along a line to it */
        g.fillStyle=Math.sin(az*11+1.3*Math.sin(az*3))>0.55?dark:hair;g.fillRect(i,j,1,1);}},256,128);
    [1,-1].forEach(s=>{const d=bun(s),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d);
      const in1=M.near(d.x,d.y,d.z)[2]-d.z,put=(geo,col,o,sc)=>{const m=part("head",geo,"hair",col,d.x*o*r,hc+d.y*o*r,(d.z*o+in1)*r,sc);m.quaternion.copy(q);return m;};
      const tor=(R,t)=>{const g=new THREE.TorusGeometry(R*r,t*r,6,14);g.rotateX(Math.PI/2);return g;};
      put(tor(0.3,0.13),dark,1.0);
      put(new THREE.SphereGeometry(0.36*r,12,8),M.hair,1.2,[1,0.85,1]);
      put(tor(0.13,0.08),dark,1.46);});},
  /* /HAIR:buns */
  /* HAIR:edgar */
  /* THE EDGAR. It grows from the crown and is combed straight forward and down, then cut in one level line across the
     forehead: a heavy blunt fringe with square corners, standing proud of the brow. The same line runs round the head as
     the edge of a bowl, and under it the sides and back are clipped to the skin, which is paint. The level line is the cut */
  edgar(M){const{part,r,hc}=M;
    const rnd=(s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;})(53);
    const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
    M.scalp((g,w,h)=>{g.fillStyle=shadeHex(M.hair,-0.1);   /* clipped hair shows its roots, a shade deeper than the top */
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const th=(j+0.5)/h*Math.PI,ph=(i+0.5)/w*2*Math.PI,s=Math.sin(th),dy=-s*Math.cos(ph),dz=s*Math.sin(ph);
      /* under the bowl: skin at the ear, a short shadow of hair just below the bowl's edge, and none on the face */
      const a=dz>0.45?(dy>0.6?1:0):sm(0.2,0.6,dy+0.25*Math.max(0,-dz))*(dy>0.5?1:0.8);
      if(a>0.004){g.globalAlpha=a;g.fillRect(i,j,1,1);}}
      g.globalAlpha=1;},256,128);
    /* the bowl's edge: blunt locks hung side by side round the head, round where they come out from under the top and
       every one cut off flat at the same height */
    const line=0.67,N=16,lock=new THREE.SphereGeometry(1,8,4,0,Math.PI*2,0,Math.PI/2),rad=Math.sqrt(1-line*line);
    for(let i=0;i<N;i++){const t=(i+0.5)/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t),front=Math.max(0,c);   /* t=0 is the middle of the brow */
      const wd=2*Math.PI*rad/N*(1.5+rnd()*0.15),dp=0.24+rnd()*0.04,at=rad+0.1+0.04*front+(i%2?0.025:0)-dp/2;
      const m=part("head",lock,"hair",i%2?shadeHex(M.hair,-0.06):M.hair,s*at*r,hc+line*r,M.near(s*at,line,c*at)[2]*r,[wd/2*r,(0.46+rnd()*0.03)*r,dp/2*r]);
      m.rotation.order="YXZ";m.rotation.y=t;m.rotation.x=-0.3;}
    /* the top: locks combed from the crown forward over the bowl */
    const geo=new THREE.SphereGeometry(1,8,6),fwd=new THREE.Vector3(0,0.1,1);
    const tuft=(a,b,k,sx,sy,sz,col)=>{const n=new THREE.Vector3(Math.sin(b),Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a));
      const z=fwd.clone().addScaledVector(n,-fwd.dot(n)).normalize(),x=n.clone().cross(z);
      const m=part("head",geo,"hair",col,n.x*k*r,hc+n.y*k*r,M.near(n.x*k,n.y*k,n.z*k)[2]*r,[sx*r,sy*r,sz*r]);
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,n,z));return m;};
    [[0.5,5],[0.16,6],[-0.2,5],[-0.56,4]].forEach(([a,n],ri)=>{
      for(let i=0;i<n;i++){const b=(i-(n-1)/2)*0.24+(rnd()-0.5)*0.04;
        tuft(a+(rnd()-0.5)*0.08,b,1.06,0.14+rnd()*0.02,0.14*(0.9+rnd()*0.25),0.34+rnd()*0.06,(i+ri)%2?M.hair:shadeHex(M.hair,-0.07));}});},
  /* /HAIR:edgar */
  /* HAIR:fade */
  /* THE TAPER FADE. It grows over the whole scalp and is cut by length: a short top brushed forward, a little taller over
     the brow, and sides and back clipped shorter and shorter on the way down until the skin shows at the ear and the nape.
     The melt from hair to skin is the cut, and it lies on the skin, so it is paint, darker than the top as clipped hair
     shows its roots; the top is one shell that thins to nothing where the clipped sides begin and ends crisp at the brow */
  fade(M){const line=hairLine(M);
    M.lay((x,y,z)=>{const e=y-line(x,z),f=hsm(0.15,0.55,z);return e<=0?0:Math.max(hsm(0,0.04,e)*f,hsm(0.02,0.5,e));},shadeHex(M.hair,-0.24));
    M.shell((x,y,z)=>{const e=y-line(x,z),f=hsm(0.15,0.55,z),m=Math.max(hsm(0,0.09,e)*f,hsm(0.42,0.8,y));
      return e<=0?0.97+e:0.97+0.03*hsm(0,0.3,m)+m*(0.07+0.055*hsm(0.1,0.8,z));},{tex:hairGrain("strand",M.hair,29),seg:72,rows:48});},
  /* /HAIR:fade */
  /* HAIR:mullet */
  /* MULLET: short where it is seen from the front, long where it is seen from behind. The sides are clipped to the skin
     over the ears (paint, thinner than the top's), the top is short locks brushed forward from the crown to a short fringe
     high on the brow, and from the back of the crown a mane falls over the nape to the collar and flicks out at its tips,
     so its tails show beside his neck from the front. The long back under a short top is what names it */
  mullet(M){const{part,r,hc}=M;
    let sd=9157;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
    const V=(x,y,z)=>new THREE.Vector3(x*r,hc+y*r,z*r);
    const up=M.risen,back=(x,y)=>M.back(x,y-up);   /* on a longer neck the mane hangs as much longer, so it lies on his back where it did and his neck does not show between its locks (mq-v398) */
    const lock=(P,wid,thk,col,tip)=>{const cv=new THREE.CatmullRomCurve3(P.map(p=>V(p[0],p[1],p[2]))),N=14,K=8,pos=[],idx=[];
      for(let i=0;i<=N;i++){const t=i/N,c=cv.getPoint(t),T=cv.getTangent(t).normalize();
        const o=new THREE.Vector3(c.x,Math.max(0,c.y-hc),c.z);if(o.lengthSq()<1e-9)o.set(0,1,0);o.normalize();
        const n=o.clone().addScaledVector(T,-o.dot(T));if(n.lengthSq()<1e-6)n.set(0,0,-1);n.normalize();const b=new THREE.Vector3().crossVectors(T,n);
        const f=Math.min(1,0.35+t*4)*(t>0.7?1-(1-tip)*(t-0.7)/0.3:1),w=wid*r*f,k=thk*r*Math.min(1,0.5+t*3)*(t>0.8?1-0.6*(t-0.8)/0.2:1);
        for(let j=0;j<K;j++){const a=j/K*Math.PI*2;pos.push(c.x+n.x*k*Math.cos(a)+b.x*w*Math.sin(a),c.y+n.y*k*Math.cos(a)+b.y*w*Math.sin(a),c.z+n.z*k*Math.cos(a)+b.z*w*Math.sin(a));}}
      for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b2=i*K+(j+1)%K,c2=a+K,d=b2+K;idx.push(a,c2,b2,b2,c2,d);}
      const e0=cv.getPoint(0),e1=cv.getPoint(1);pos.push(e0.x,e0.y,e0.z,e1.x,e1.y,e1.z);const A=(N+1)*K,B=A+1;
      for(let j=0;j<K;j++){idx.push(A,j,(j+1)%K);idx.push(B,N*K+(j+1)%K,N*K+j);}
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
      return M.falls(g,col);};
    /* the skin: full hair over the top and the back, and the sides clipped short from the temple down past the ear */
    M.scalp((g,w,h)=>{for(let py=0;py<h;py++)for(let px=0;px<w;px++){const ph=(px+0.5)/w*Math.PI*2,th=(py+0.5)/h*Math.PI;
      const x=-Math.cos(th),y=-Math.cos(ph)*Math.sin(th),z=Math.sin(ph)*Math.sin(th);
      const line=z>0.5?0.68:z>0.35?0.25+0.43*(z-0.35)/0.15:z>0.1?-0.1+0.35*(z-0.1)/0.25:z>-0.4?-0.1-0.4*(0.1-z)/0.5:-0.5;if(y<=line)continue;
      const side=Math.abs(x)>0.6&&z>-0.5;g.globalAlpha=side?0.5+0.4*Math.min(1,Math.max(0,(y+0.1)/0.6)):1;g.fillRect(px,py,1,1);}g.globalAlpha=1;},256,128);
    const tone=()=>shadeHex(M.hair,(rnd()-0.5)*0.1);
    /* the top: two rows of short locks combed forward from the crown, the back row lying on the front one, whose tips stand as the fringe */
    const D=Math.PI/180;
    [[84,44,6,0.66,1.13],[108,62,6,0.64,1.1]].forEach(([a0,a1,n,sp,up])=>{for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)/((n-1)/2),x=u*sp+(rnd()-0.5)*0.06,k=Math.sqrt(1-x*x),j=(rnd()-0.5)*8,lift=up+rnd()*0.04;
      const at=(a,q,w)=>M.near(x*w,q*k*Math.sin(a*D),q*k*Math.cos(a*D)),am=(a0+a1)/2+j;
      lock([at(a0+6,0.97,0.96),at((a0+am)/2,lift-0.04,1),at(am,lift,1.03),at(a1+j,lift+0.01,1.06)],0.2,0.07,tone(),0.45);}});
    /* the mane: an upper layer from the back of the crown to the nape, and under it the long layer to the collar, flicking out */
    for(let i=0;i<5;i++){const u=(i-2)/2,a=u*0.7,dx=Math.sin(a),dz=-Math.cos(a),len=rnd();
      lock([[dx*0.3,1.0,-0.02],[dx*0.62,0.92,dz*0.6],[dx*0.86,0.66,dz*0.86],[dx*1.1,0.1,dz*1.12],[dx*1.08,-0.55,dz*1.1]].map(q=>M.near(...q)).concat([[dx*1.02,-1.05-0.25*len-up,back(dx,-1.3)-0.08]]),0.3,0.1,tone(),0.35);}
    for(let i=0;i<6;i++){const u=(i-2.5)/2.5,a=u*0.85,dx=Math.sin(a),dz=-Math.cos(a),len=rnd(),xe=u*0.96;
      lock([M.near(dx*0.9,0.3,dz*0.9),M.near(dx*1.06,-0.3,dz*1.08),[xe*0.8,-0.95-up,back(xe*0.8,-1.2)+0.01],[xe*0.9,-1.35-up,back(xe*0.9,-1.5)-0.03],[xe,-1.65-0.22*len-up,back(xe,-1.65)-0.12]],0.3,0.1,shadeHex(M.hair,-0.06-rnd()*0.06),0.3);}},
  /* /HAIR:mullet */
  /* HAIR:broccoli */
  /* THE BROCCOLI CUT. The sides and the back are faded to the skin, as a taper fade's are, and the top is left long and
     curly, so it stands up and out over the faded sides as a head of big loose curls, in a round dome. The fade is
     paint; the top is one shell drawn with curls: it stands out to a ball 1.1 head radii across its radius, centred 0.2 above
     the head's middle and 0.08 behind it (bb and Rb: the ball's surface along each direction, as the afro's is found), a
     little further where a curl is, all of it scaled by the hair's height and fullness. Its line over the brow is an arch
     with rounded temples (BROCFRONT), as the afro's is */
  broccoli(M){const line=hairLine(M,BROCFRONT,hairCurve),lump=hairLumps(77,30,0.3);
    M.lay((x,y,z)=>{const e=y-line(x,z),f=hsm(0.15,0.55,z);return e<=0?0:Math.max(hsm(0,0.04,e)*f,hsm(0.02,0.5,e));},shadeHex(M.hair,-0.24));
    M.shell((x,y,z)=>{const e=y-line(x,z),f=hsm(0.15,0.55,z),m=Math.max(hsm(0,0.09,e)*f,hsm(0.36,0.66,y)),bb=y*0.2+z*-0.08,Rb=bb+Math.sqrt(bb*bb-0.0464+1.21);
      return e<=0?0.97+e:0.97+0.03*hsm(0,0.3,m)+m*M.C.hairvol*((Rb-1)*(0.93+0.3*lump(x,y,z))+0.06*hsm(0.1,0.8,z));},{tex:hairGrain("curl",M.hair,41),seg:84,rows:56});},
  /* /HAIR:broccoli */
  /* HAIR:bald */
  /* BALD is a head with no hair on it: nothing stands off it and its outline is his skull's. A shaved scalp still shows
     where the hair would grow, as the faintest shadow of his hair's colour inside the hairline (next to nothing on fair hair,
     a grey-blue cast on dark), and the bare crown is the palest skin he has, so a soft lighter patch sits on top of it. Both
     are paint */
  bald(M){
    M.scalp((g,w,h)=>{const c=parseInt(g.fillStyle.slice(1),16),im=g.getImageData(0,0,w,h),d=im.data;
      for(let py=0;py<h;py++)for(let px=0;px<w;px++){const th=Math.PI*(py+0.5)/h,ph=2*Math.PI*(px+0.5)/w,st=Math.sin(th);
        const x=-Math.cos(th),y=-Math.cos(ph)*st,z=Math.sin(ph)*st,i=4*(py*w+px);
        const e=Math.max(0,Math.min(1,(y-0.1-0.4*z)/0.45)),a=0.09*e*e*(3-2*e);   /* from his brow up, and lower down the back of his head */
        d[i]+=((c>>16&255)-d[i])*a;d[i+1]+=((c>>8&255)-d[i+1])*a;d[i+2]+=((c&255)-d[i+2])*a;
        const s=Math.max(0,Math.min(1,(0.95*y+0.31*z-0.62)/0.38)),l=0.16*s*s*(3-2*s);
        d[i]+=(255-d[i])*l;d[i+1]+=(255-d[i+1])*l;d[i+2]+=(255-d[i+2])*l;}
      g.putImageData(im,0,0);},256,128);},
  /* /HAIR:bald */
};
/* FROM A LEG'S MIDDLE JOINT DOWN TO ITS PAW, standing straight: the paw's own drop below the joint it hangs on, and that
   joint's below the one above it, up to the middle joint (a person's ankle hangs on his knee; a dog's hind paw on his hock, his
   hock on his knee). The walk bends a leg at its middle joint and reads this as the length below it */
function legDrop(S,kn,an){let y=0;for(let n=an,k=0;n&&n!==kn&&k<8;n=S.joints[n][0],k++)y+=S.joints[n][2];return y;}
/* THE WALK: every joint turned for this phase of the cycle (moving) or at rest; the ground asked under each foot */
const ARMREST=[0.1,0.15];   /* an arm at rest: how far out from his side it hangs, and how far its elbow is bent (radians); the pull (hoodPull) puts it back here */
const armRest=B=>ARMREST[0]+(B.userData.skel.out||0);   /* further out on a body whose hips are wider than his shoulders (startTrunk) */
function t3BodyPose(B,phase,moving,groundAt){
  const S=B.userData.skel,J=B.userData.joints,gnd=groundAt||(()=>0);
  B.updateWorldMatrix(true,false);
  J.hips.position.y=S.joints.hips[2]-(moving?S.drop*(0.6+0.4*Math.abs(Math.sin(phase))):0)-(B.userData.crouch||0);   /* crouch: how far his hips are let down, his feet kept on the ground (bodyPetal) */
  J.hips.updateWorldMatrix(true,true);
  const inv=new THREE.Matrix4().copy(B.matrixWorld).invert(),sc=B.scale.y||1;
  S.legs.forEach(([hp,kn,an,off,mid])=>{
    const ps=phase+off;let L1=-S.joints[kn][2],L2=-legDrop(S,kn,an),a1=0,a2=0,pz=0;
    /* A LEG THAT STANDS BENT (mq-v316; a dog's fore leg on its own bones, DOGFORE): its upper bone and the way from its middle joint to its paw are
       taken as they lie at rest, their true lengths and the angles they stand at, and it bends the way it is bent at rest, its elbow behind. Its
       paw is set down under where it stands at rest. A straight leg (every other leg) is worked as it always was */
    const hindB=!!(S.build&&S.build.hind&&/^hind/.test(hp)),bent=hindB||!!(S.build&&S.build.fore&&/^fore/.test(hp));   /* a hind leg on its own bones (DOGHIND, mq-v317) is bent too, its knee ahead */
    if(bent){const u=S.joints[kn];let ly=0,lz=0;for(let n=an,k=0;n&&n!==kn&&k<8;n=S.joints[n][0],k++){ly+=S.joints[n][2];lz+=S.joints[n][3];}
      L1=Math.hypot(u[2],u[3]);L2=Math.hypot(ly,lz);a1=Math.atan2(u[3],-u[2]);a2=Math.atan2(lz,-ly);pz=u[3]+lz;}
    const H=J[hp].getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);   /* the hip, in the body's own frame */
    /* the foot swings forward while cos > 0, then is down for the other half, going back in step with the phase, which
       follows his speed held between BODYSTEPS (t3Body): so a foot that is down stays put at a slow walk, glides a little at a quick one */
    const u=((ps%(2*Math.PI))+2*Math.PI)%(2*Math.PI),down=u>=Math.PI/2&&u<=Math.PI*1.5;
    const fz=moving?(down?S.stride*(1-2*(u-Math.PI/2)/Math.PI):S.stride*Math.sin(ps)):0,lift=moving&&!down?S.lift*Math.cos(ps):0;
    /* the foot is set down under its own hip (mq-v263): a person's hips stand at his middle, so this is where it always was;
       a dog's hind legs stand behind his middle and his fore legs ahead of it, and each reaches from its own hip */
    const w=new THREE.Vector3(H.x,0,H.z+pz+fz).applyMatrix4(B.matrixWorld),g=(gnd(w.x,w.z)-B.position.y)/sc;
    const ankleRest=S.joints.hips[2]+S.joints[hp][2]+S.joints[kn][2]+legDrop(S,kn,an);   /* the ankle's height when he stands straight */
    const ty=g+ankleRest+lift,dy=ty-H.y,dz=pz+fz;
    const d=Math.min(Math.hypot(dy,dz),L1+L2-1e-4),th=Math.atan2(dz,-dy);
    /* a paw set down closer to his shoulder than his forearm and pastern can fold to (a step up under a short upper arm): his wrist bends, the pastern
       back under his forearm, until the way from his elbow to his paw is short enough, as a dog's wrist gives on a stair */
    let wr=0;if(bent&&!hindB&&mid&&J[mid]&&L2>L1+d-2e-4){const Lf=-S.joints[mid][2],py=S.joints[an][2],pz0=S.joints[an][3],want=Math.max(1e-3,L1+d-2e-4),
        ch=b=>{const c=Math.cos(b),n=Math.sin(b),y=-Lf+py*c-pz0*n,z=py*n+pz0*c;return [Math.hypot(y,z),Math.atan2(z,-y)];};
      let lo=0,hi=2.7;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(ch(m)[0]>want)lo=m;else hi=m;}wr=(lo+hi)/2;const c2=ch(wr);L2=c2[0];a2=c2[1];}
    const al=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d)))),be=Math.acos(Math.max(-1,Math.min(1,(L1*L1+L2*L2-d*d)/(2*L1*L2))));
    if(bent){const r1=hindB?a1-(th+al):a1-(th-al),r2=hindB?a2-a1+(Math.PI-be):a2-a1-(Math.PI-be);J[hp].rotation.set(r1,0,0);J[kn].rotation.set(r2,0,0);if(mid&&J[mid])J[mid].rotation.set(wr,0,0);J[an].rotation.set(-(r1+r2+wr),0,0);}
    else{J[hp].rotation.set(-(th+al),0,0);J[kn].rotation.set(Math.PI-be,0,0);J[an].rotation.set((th+al)-(Math.PI-be),0,0);}});
  S.arms.forEach(([sh,el,off])=>{const sw=moving?S.swing*Math.sin(phase+off):0,sd=sh.endsWith("_l")?1:-1;
    J[sh].rotation.set(-sw,0,sd*armRest(B));J[el].rotation.set(-ARMREST[1]-(moving?0.25*Math.max(0,Math.sin(phase+off)):0),0,0);});
  if(S.trunk)clothOver(B);
  B.updateWorldMatrix(true,true);}
/* THE PETAL MOMENT, ON HIS BODY (mq-v286; the owner's wish of 2026-09-07, confirmed for his body on 2026-11-21). Standing still on
   the bridge in season for a breath (petalMoment, engine/engine.js, which also says the line), his card raises a petal; his body
   now does it as a person does: he bends his knees and his back and reaches down to the deck with his right hand (PETALBEND
   ms), comes up with a petal between his fingers (PETALRISE ms), and holds it up before his face, his head tipped to look at it,
   for as long as he stays. ms is the time since the moment began, below 0 when there is none: then he stands as before and the
   petal is put away. pose() is his stance for this frame (t3BodyPose), run here after his hips are let down so his feet stay
   on the ground. The petal is the card's own (petalShape): a fan from a narrow root to a notched tip, a rib down the middle,
   in the bridge's petal colour, made the first time and carried on his right wrist,
   its root between his thumb and his first finger (HANDPOSE.pinch) */
const PETALBEND=750,PETALRISE=650,PETALCROUCH=0.16;   /* his hips let down by about half their height: a squat, so a short arm reaches the deck */
function petalMesh(B){const J=B.userData.joints,r=B.userData.skel.head||0.06,k=r*0.15,sh=new THREE.Shape();
  sh.moveTo(0,0);sh.quadraticCurveTo(-1.9*k,1.6*k,-1.5*k,3.4*k);sh.lineTo(-0.5*k,4.2*k);sh.lineTo(0,3.6*k);sh.lineTo(0.5*k,4.2*k);sh.lineTo(1.5*k,3.4*k);sh.quadraticCurveTo(1.9*k,1.6*k,0,0);
  const pal=typeof petalPal==="function"?petalPal():null,c=new THREE.Color(pal&&pal[3]||"#F28C1E"),m=new THREE.Mesh(new THREE.ShapeGeometry(sh,6),new THREE.MeshLambertMaterial({color:c.clone(),side:THREE.DoubleSide}));
  const rib=new THREE.Mesh(new THREE.BoxGeometry(0.12*k,2.3*k,0.05*k),new THREE.MeshLambertMaterial({color:c.clone().multiplyScalar(0.62)}));rib.position.set(0,1.65*k,0.03*k);
  rib.userData={wears:"petal",base:c.clone().multiplyScalar(0.62)};m.add(rib);m.userData={wears:"petal",base:c};
  m.position.copy(handHold(B,"r","pinch"));m.rotation.set(Math.PI,0,0);J.wrist_r.add(m);return m;}
function bodyPetal(B,ms,pose){const J=B.userData.joints;if(!J||!J.spine||!J.wrist_r){if(pose)pose();return;}
  let p=B.userData.petal;
  const k=ms<0?0:ms<PETALBEND?ms/PETALBEND:ms<PETALBEND+PETALRISE?1-(ms-PETALBEND)/PETALRISE:0,h=ms<PETALBEND?0:Math.min(1,(ms-PETALBEND)/PETALRISE),
    e=x=>x*x*(3-2*x),K=e(k),H=e(h);
  B.userData.crouch=PETALCROUCH*K;if(pose)pose();
  J.spine.rotation.x=0.7*K;J.chest.rotation.x=0.3*K;J.neck.rotation.x=0;J.head.rotation.set(0.25*K+0.12*H,-0.5*H,-0.12*H);   /* down at the deck, then turned to the petal beside him */
  if(B.userData.skel.start&&(K>0||B.userData.squat)){B.userData.squat=K>0;t3SitCloth(B,K,true);sitFit(B,null,K);}   /* a longer shirt bends at his waist as it does when he sits, and is let down again as he rises */
  if(ms<0){if(p&&p.visible){p.visible=false;handPose(B,"r","rest");}B.updateWorldMatrix(true,true);return;}
  if(!p)p=B.userData.petal=petalMesh(B);
  /* reaching: his arm forward and down to the deck; holding: raised forward and out to his right, the petal at his ear, as the card holds it */
  J.shoulder_r.rotation.set(-0.7*K-2.5*H,0,-0.1-0.5*H);J.elbow_r.rotation.set(-0.15-0.05*K,0,0);
  p.visible=ms>=PETALBEND*0.95;handPose(B,"r",p.visible?"pinch":"rest");p.rotation.set(Math.PI,0,0);B.updateWorldMatrix(true,true);
  /* held up, the petal's face turns, as he raises it, to halfway between his eyes and the camera: he looks at it and so do you
     (edge-on to the camera, a petal is a line) */
  if(H>0){const q0=p.quaternion.clone(),at=J.head.getWorldPosition(new THREE.Vector3());
    if(typeof T3!=="undefined"&&T3.cam)at.lerp(T3.cam.position,0.5);
    p.lookAt(at);p.quaternion.copy(q0.slerp(p.quaternion.clone(),H));p.updateWorldMatrix(false,true);}}
/* what his body is made from, as one string: a body whose key is another is made again (his own, and the creator's preview; the people's is peopleKey) */
const bodyKey=(lk,Ch)=>[lk.skin,lk.hair,lk.shirt,lk.outfit,lk.pattern,hairStyleOf(lk),beardOf(lk),JSON.stringify(Ch||bodyChoicesOf(lk.body))].join("|")+bodyStartKey();
/* each frame: is the person you steer a body here, and if he is, where he stands, which way he faces and how he steps.
   True when the body stands, so the card is not drawn as well (t3Actors) */
function t3Body(dt){
  if(!BODYON||!bodyScreenOK()){T3.bodyOn=false;if(T3.body)T3.body.visible=false;if(T3.lightOn&&T3.lightOn.has("me"))T3.lightOn.get("me").visible=false;return false;}   /* a screen too small for bodies (BODYSCREEN): his card */
  const[qx,qy]=focusXY(),d=Math.hypot(fx-qx,fy-qy);
  T3.bodyOn=T3.bodyOn?d<=BODYNEAR+BODYHYST:d<=BODYNEAR;
  /* his body is made to his look's choices (mq-v262: the table of the body's choices, read through bodyChoicesOf), and
     made again when any of them, or a colour he wears, changes */
  /* the pattern is in the key since mq-v273, when the body began to wear it (beto, run 2026-11-17-claude-b92c) */
  const Ch=bodyChoicesOf(look.body),key=bodyKey(look,Ch);
  if(T3.body&&(T3.body.userData.key!==key||T3.body.parent!==T3.scene)){T3.body.parent&&T3.body.parent.remove(T3.body);t3Dispose(T3.body);T3.body=null;}
  const lit=LIGHTON.has("person");
  if(!T3.bodyOn){if(T3.body)T3.body.visible=false;if(lit)lightDrop("me");return false;}
  if(!T3.body){if(!lit){T3.body=bodyMake(bodySkeleton("person",Ch,bodyStart()),look,Ch);T3.body.userData.key=key;T3.scene.add(T3.body);}
    /* WHERE THE WORLD ASKS (THE LIGHT STAND-IN): a body whose making fails is not tried again until his look changes, and in every
       frame he has no body ready a light body stands in for him, turned away from the camera, walking where he walks */
    else if(T3.bodyBad!==key){try{T3.body=bodyMake(bodySkeleton("person",Ch,bodyStart()),look,Ch);T3.body.userData.key=key;T3.scene.add(T3.body);}catch(err){t3Note("his body",err);T3.bodyBad=key;T3.body=null;}}}
  const way=DIRS[dir]||(typeof DIAGS!=="undefined"&&DIAGS[dir])||[0,1];   /* a diagonal turns him 45 degrees (engine/engine.js, grep "DIAGONAL STEPS") */
  if(lit&&!T3.body){const w=CW(),mv=moving?[fx+way[0],fy+way[1]]:null;
    lightStand("me",{...look,body:Ch},fx,fy,stairLift(w,Math.round(fx),Math.round(fy)),lightYaw(fx,fy,mv,fx,fy),moving,dt,(x,z)=>stairLift(w,Math.floor(x),Math.floor(z)));lightLit();return true;}
  if(lit){const from=lightDrop("me");if(from!==null)T3.body.userData.turn={from,t:0};}   /* ready: the light body goes, and he turns round */
  const B=T3.body,w=CW(),lift=stairLift(w,Math.round(fx),Math.round(fy)),[dx,dy]=way,S=B.userData.skel,sc=T3PERSON/0.92;
  /* THE WALK'S PACE FOLLOWS HIS SPEED, HELD TO A PERSON'S (mq-v260): the distance he covered and the time it took are handed
     in (dt, seconds, from draw3d), never read here. A cycle is 2 steps; the steps a second that would keep a planted foot
     still (4 strides of ground a cycle) are held between BODYSTEPS, so at the game's speed a foot glides a little instead of
     fluttering. A jump (a door, a warp) is not walked, and no time handed in is no step */
  const at=B.userData.at,go=at?Math.hypot(fx-at[0],fy-at[1]):0;B.userData.at=[fx,fy];
  if(moving&&go>0&&go<1&&dt>0){const n=Math.min(BODYSTEPS[1],Math.max(BODYSTEPS[0],go/dt/(2*S.stride*sc)));
    B.userData.phase=(B.userData.phase||0)+Math.PI*n*dt;}
  B.visible=true;B.position.set(fx+0.5,lift,fy+0.5);B.rotation.set(0,B.userData.turn?lightTurn(B,Math.atan2(dx,dy),dt):Math.atan2(dx,dy),0);B.scale.setScalar(sc);
  /* ON THE MOTORBIKE (ride step 7b): while it is ridden (bikeRidden, engine/engine.js) he sits on it, wherever he stands
     (t3BikeSeat): on its seat, turned the way it faces, still, and not walking */
  const seat=t3BikeSeat(B),mount=seat?null:t3BikeMount(B);   /* getting on or off it, posed from the movement's clock (ride step 19) */
  if(!seat&&!(mount&&mount.sit>0))t3SitOff(B);   /* on foot, or not yet near the seat: nothing of the riding pose on him */
  if(!seat&&!mount)t3HandsOff(B);
  t3BodyLight(B);
  /* his stance, and over it the petal moment (mq-v286): from the moment the engine says it began, until he moves on */
  const pm=!seat&&!mount&&typeof petalMoment!=="undefined"&&petalMoment&&!moving;if(pm){if(!B.userData.petalT)B.userData.petalT=Date.now();}else B.userData.petalT=0;
  const mwalk=!!mount&&mount.walk!==null;   /* walking to it or away from it, inside the movement */
  bodyPetal(B,pm?Date.now()-B.userData.petalT:-1,()=>{if(seat)B.userData.crouch=seat.crouch;else if(mount)B.userData.crouch=mount.crouch;
    t3BodyPose(B,mwalk?mount.walk:(B.userData.phase||0),(moving&&!seat&&!mount)||mwalk,(x,z)=>stairLift(w,Math.floor(x),Math.floor(z)));
    if(seat)t3BikeFeet(B,seat);else if(mount)t3BikeMountLegs(B,mount);});   /* on the motorbike, his feet on its footpegs (ride step 18); getting on or off, where the movement puts them */
  if(seat)t3BikeHands(B,seat);   /* on it, he leans to the bar and holds its grips (ride step 18), after bodyPetal has set his back */
  else if(mount)t3BikeMountArms(B,mount);   /* getting on or off, his lean and his hands by the movement's keys */
  /* the card's rule, the body's too: a wall never hides the person you steer, unless he is down a hole or the drone is
     the one steered (t3Actors) — so draw3d draws him again over the street (t3BodyThrough) */
  B.userData.through=!DRONE.on&&lift>=0;
  B.userData.astride=!!seat||(!!mount&&mount.walk===null);   /* on the motorbike, or stepping on or off it: it is shown through with him (t3BodyThrough) */
  return true;}
/* AT NIGHT AS BRIGHT AS HIS CARD (mq-v261). A card is painted, not lit: its colour is its paint times the hour's tint
   (t3Light), so at night it is a little bluer and a little darker. The body's parts are lit, by the ambient lamp and the
   sun, and at night both are turned down (0.6 of a bluish ambient and 0.15 of sun, against 0.66 and 0.42 by day); its paint
   used to be tinted as well, so at night he came out darker twice over, nearly black beside the cards. Now each part's
   paint is its colour times the tint, divided by the light that falls this hour on a face turned to the camera: that
   face comes out exactly as the card's paint does, by day and by night, and the faces turned from the light stay darker,
   which is what gives him a shape */
function t3BodyLight(B){
  const n=new THREE.Vector3().subVectors(T3.cam.position,B.position).normalize(),k=Math.max(0,n.dot(T3.sun.position.clone().normalize()));
  const L=T3.amb.color.clone().multiplyScalar(T3.amb.intensity).add(T3.sun.color.clone().multiplyScalar(T3.sun.intensity*k));
  const f=new THREE.Color(T3.tint.r/Math.max(0.05,L.r),T3.tint.g/Math.max(0.05,L.g),T3.tint.b/Math.max(0.05,L.b));
  B.traverse(o=>{if(o.isMesh&&o.userData.base)o.material.color.copy(o.userData.base).multiply(f);});}
/* SHOWN THROUGH WALLS, AS HIS CARD IS (mq-v260): after the street is drawn, the depth is cleared and the body drawn again
   on its own layer, so a wall between him and the camera does not hide him; and anyone whose card stands nearer the
   camera than he does is drawn again over him, only where he is (the stencil his parts leave), so a person can still
   stand in front of him, as with his card.
   THE MOTORBIKE UNDER HIM IS PART OF HIM (mq-v387): while he rides it, and while he steps on or off it, the motorbike drawn this
   frame is drawn again with him, as his own parts are, so what goes see-through in front of them tints neither. Before, he alone
   was drawn again, and behind a building he sat on a motorbike a third as strong as he was, or less. It is drawn first and leaves the
   same mark on the screen as his parts, so whoever stands nearer still stands in front of it: a dog, a cat, a bird or a butterfly
   too, and the bubble or the hearts over it, which are flat pictures (sprites) and hide by depth as the rest do. Its
   panes are drawn again only over him and it, so in the open no pane is laid twice on the street. Drawn together, each hides what
   is behind it: in the open too, its bar and tank stand in front of him. Parked, or with him on foot, it is on the street's own
   layer alone, and what goes see-through in front of it tints it as it does anything */
function t3BodyThrough(){
  const B=T3.body;if(!T3.bodyOn||!B||!B.visible||!B.userData.through)return;
  const r=T3.renderer,cam=T3.cam,ac=r.autoClear,me=cam.position.distanceTo(B.position),near=[];
  T3.pool.forEach(p=>{if(p.live&&p.spr.visible&&!p.spr.userData.drone&&cam.position.distanceTo(p.spr.position)<me){
    const m=p.spr.material;near.push([p.spr,m.stencilWrite,m.stencilFunc]);m.stencilWrite=true;m.stencilFunc=THREE.EqualStencilFunc;m.stencilRef=1;
    m.stencilZPass=m.stencilZFail=m.stencilFail=THREE.KeepStencilOp;p.spr.layers.enable(1);}});
  const bike=B.userData.astride&&T3.group&&T3.group.userData.bikeMesh;   /* the one of its two meshes t3BikeFollow put under him this frame */
  /* everything `P` is made of, but its ground shadow, drawn again only where he is; the pictures over it too, while he is on the motorbike */
  const over=P=>P.traverse(o=>{if(!(o.isMesh||(bike&&o.isSprite))||(o.userData&&o.userData.shadow))return;const m=o.material;near.push([o,m.stencilWrite,m.stencilFunc]);
    m.stencilWrite=true;m.stencilFunc=THREE.EqualStencilFunc;m.stencilRef=1;m.stencilZPass=m.stencilZFail=m.stencilFail=THREE.KeepStencilOp;o.layers.enable(1);});
  /* AND ANYONE STANDING AS A BODY NEARER THE CAMERA (THE OTHER PEOPLE'S BODIES, mq-v274), as a nearer card is: drawn again only
     where he is, their ground shadow left out. Without it he stood on the head of anyone he walked behind (Chema, run
     2026-11-17-claude-5d3e: 1,068 to 1,665 pixels of a body painted over on a laptop) */
  (T3.peopleShown||new Set()).forEach(n=>{const P=T3.lightShown&&T3.lightShown.get(n)||T3.peopleOn&&T3.peopleOn.get(n);   /* or the light body standing in (THE LIGHT STAND-IN) */
    if(!P||!P.visible||cam.position.distanceTo(P.position)>=me)return;
    over(P);});
  /* the animals standing as bodies: the dogs and cats, the parrots, the small birds; a bird's bubble hangs in the scene beside it (t3BirdBubble), so it is asked by itself */
  if(bike){[[T3.dogShown,T3.dogOn],[T3.loroShown,T3.loroOn],[T3.birdShown,T3.birdOn]].forEach(([shown,on])=>(shown||new Set()).forEach(cr=>{const P=on.get(cr);
      if(P)[P,P.userData.bub].forEach(q=>{if(q&&q.visible&&cam.position.distanceTo(q.position)<me)over(q);});}));
    over(bike);bike.renderOrder=-1;bike.material.stencilFunc=THREE.AlwaysStencilFunc;bike.material.stencilZPass=THREE.ReplaceStencilOp;}
  const bg=T3.scene.background;T3.scene.background=null;   /* a colour behind the scene clears the screen on every render: not this one */
  r.autoClear=false;r.clearDepth();cam.layers.set(1);
  try{r.render(T3.scene,cam);}
  finally{cam.layers.set(0);r.autoClear=ac;T3.scene.background=bg;if(bike)bike.renderOrder=0;near.reverse().forEach(([s,w,f])=>{s.layers.disable(1);s.material.stencilWrite=w;s.material.stencilFunc=f;});}}   /* last first: light bodies share their colours, so a colour met twice is put back as it was before the first */
/* THE BUILDER'S PREVIEW (mq-v262): his body as the look's choices make it, standing, turned `ang` radians from facing you, drawn
   into the creator's own 2D canvas `cv`. Drawn by the 3D camera's own renderer (one WebGL context on the page, as a browser
   allows only so many), into a picture of its own off the screen (a render target the canvas's size), read back and put
   into the canvas, so the street's frame, its size and its camera are never touched. Its own small scene, lit as the street
   is by day, and its own camera looking down at him at the street camera's angle, so what the builder shows is what the
   street will. The body is made again only when the look changes. False where it cannot draw (no 3D library, a page whose
   3D failed, no WebGL): the creator then keeps its 2D preview */
function t3BodyPreview(cv,lk,ang){
  if(typeof THREE==="undefined"||T3.fail||!cv||!bodyScreenOK())return false;   /* where no body stands (BODYSCREEN) the creator keeps its 2D preview */
  try{
    if(!T3.renderer)t3Init();
    const W=cv.width,Hh=cv.height;if(!W||!Hh)return false;
    let P=T3.pv;
    if(!P){P=T3.pv={scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(30,W/Hh,0.05,20),
      amb:new THREE.AmbientLight(0xffffff,DAY_AMB),sun:new THREE.DirectionalLight(0xfff2dd,DAY_SUN)};
      P.sun.position.set(14,22,8);P.scene.add(P.amb,P.sun);}
    if(!P.rt||P.rt.width!==W||P.rt.height!==Hh){if(P.rt)P.rt.dispose();P.rt=new THREE.WebGLRenderTarget(W,Hh,{samples:4});P.px=new Uint8Array(W*Hh*4);}
    const Ch=bodyChoicesOf(lk.body),key=bodyKey(lk,Ch);
    if(P.body&&P.body.userData.key!==key){P.scene.remove(P.body);t3Dispose(P.body);P.body=null;}
    if(!P.body){P.body=bodyMake(bodySkeleton("person",Ch,bodyStart()),lk,Ch);P.body.userData.key=key;P.scene.add(P.body);}
    const B=P.body;B.rotation.set(0,ang||0,0);t3BodyPose(B,0,false);
    /* framed on the tallest body the table allows, so a taller choice is seen as taller, not as the same size */
    const top=bodyRows("person").find(r=>r.key==="height"),tall=0.95*(top?top.max:1),tilt=Math.atan2(T3CAMH,T3CAMD),d=tall*1.8;
    P.cam.aspect=W/Hh;P.cam.position.set(0,tall*0.5+Math.sin(tilt)*d,Math.cos(tilt)*d);P.cam.lookAt(0,tall*0.47,0);P.cam.updateProjectionMatrix();
    const r=T3.renderer,cc=r.getClearColor(new THREE.Color()),ca=r.getClearAlpha();
    r.setRenderTarget(P.rt);r.setClearColor(0x000000,0);r.clear();r.render(P.scene,P.cam);
    r.readRenderTargetPixels(P.rt,0,0,W,Hh,P.px);r.setRenderTarget(null);r.setClearColor(cc,ca);
    const g=cv.getContext("2d"),img=g.createImageData(W,Hh),row=W*4;
    for(let y=0;y<Hh;y++)img.data.set(P.px.subarray((Hh-1-y)*row,(Hh-y)*row),y*row);   /* the picture comes back upside down */
    g.putImageData(img,0,0);return true;
  }catch(e){t3Note("preview",e);return false;}}
/* ---- THE DOG'S BODY (mq-v263; any dog, and sitting, lying and howling, from mq-v264): a dog, up close, is a jointed body as you are ----
   A world that names `dog` in its own BODYTAKE list sees a dog near the person you steer, up close in the 3D camera,
   as a four-legged body made of the same kind of joints and parts as the person's, in the dog's own coat, markings, collar
   and bandana, in every pose his card draws (from mq-v278). From farther off he is his card, exactly as today.
   A world that says nothing has none of this: every dog is his card in every camera.
   WHAT DECIDES IT, each in one place:
     · WHICH DOGS (t3DogBodies): a dog of this world whose kind runs the dog program (DOGK), whether or not he follows you (from mq-v264), within
       DOGNEAR squares of the camera's focus, and held as plainly as dogBodyWants says. At most DOGBODYMAX at once, the
       nearest first: a body costs parts, and a street of twenty-four adopted dogs is not twenty-four bodies.
     · HOW HE IS HELD: dogPose (engine/engine.js), the one place a dog's pose is decided, read once a frame with the same two
       clocks his card is painted with. The body decides nothing about his pose a second time: his tail swings by the
       pose's `wag`, he walks when his record says he moves, and any pose the body does not draw sends him back to his card
       that same frame (dogBodyWants).
     · WHAT HE IS MADE FROM: dogLookOf (engine/engine.js), the dog's record cleaned. The body reads the dog through nothing else.
     · HIS SHAPE: SKELETONS.dog, sized for his breed by DOGBUILDS, made by dogMake, his breed's markings by DOGPART.
     · HIS WALK: the person's own (t3BodyPose reads any skeleton's `legs`), four legs in a trot, the two diagonals together.
     · HIS LIGHT: t3BodyLight, as the person's, so at night he is as bright as the cards beside him.
   NOT DONE HERE: a body for the engine's own office dog of a world that keeps him outside the program (DOG, drawDog: a world
   that declares its office dog in its CRITTERS, as one more dog of the program, has him here as an aussie, mq-v295), for the
   engine's own kitchen cat of a world that keeps her outside the critters (CAT, drawCat: a world that declares her in its
   CRITTERS has her here as one more cat, mq-v296), or for any animal but a dog or a cat (from mq-v278 every pose his card draws
   is his body's: dogBodyWants; a cat's, standing, walking, sitting and grooming, from mq-v296); a choice of breed, markings or
   coat (BODYPLAN, engine/engine.js); an alebrije's paint on his body (a world may keep him his card while he wears it:
   dogPaintCard); and being seen through a wall, which no animal's card is either. */
const DOGNEAR=BODYNEAR;   /* squares from the camera's focus within which a following dog is a body, not a card */
const DOGBODYMAX=3;       /* the most dogs that stand as bodies at once */
/* HOW FAR AND HOW MANY (mq-v283; the owner's confirmed goal of 2026-11-20). A dog's body is cheap to make (about 3 to 6
   thousandths of a second) and cheap to draw (24 of them took a frame from 0.9 to 3.9 thousandths of a second on the test
   machine), so a world may keep every dog in the place a body, however far from the camera: its own ANIMALREACH (squares;
   Infinity for no limit) and ANIMALMAX (at most DOGBODYCEIL, the adoption ceiling). A world that names neither keeps
   DOGNEAR and DOGBODYMAX, exactly as before. Where a world reaches past DOGNEAR, the bodies are made one a frame, the nearest
   first (DOGMAKEFRAME), so a park of 24 does not stall the frame you walk into it (24 at once took 120 thousandths); each
   dog's card stands in until his body is made. Read through dogBodyReach and dogBodyMax (named apart from dogReach, the tiles a dog can stand on), so a check can hold either */
const DOGBODYCEIL=24,DOGMAKEFRAME=1;
function dogBodyReach(n){if(n===undefined&&typeof ANIMALREACH!=="undefined")n=ANIMALREACH;return typeof n==="number"&&n>0?n:DOGNEAR;}
function dogBodyMax(n){if(n===undefined&&typeof ANIMALMAX!=="undefined")n=ANIMALMAX;return typeof n==="number"&&n>0?Math.min(DOGBODYCEIL,Math.floor(n)):DOGBODYMAX;}
const DOGCOLLARLIE=0.55;   /* how far his collar tips down toward his throat, in radians */
const DOGTUCK=[0.62,0.86];   /* at his hips: the share of his chest's depth below the spine, and of his ribs' width */
const DOGUNDER=0.8;    /* how much of his barrel's roundness is left under his spine, standing: his legs are mostly in view under a little chest */
/* A TAIL'S THICKNESS at its root, its middle joint, where its tip begins and its end. From mq-v312 a real dog's (the owner's
   confirmed goal of 2026-11-30; docs/ANATOMY.md): it was 1.45, 1.0, 0.72, 0.34, a root 0.43 of his trunk's depth; it is now about
   a fifth of it, thick at its root and tapering, the lab's otter tail a little thicker and the chihuahua's thinner by their own
   factors (dogMake). A build that names its own tailShape (a cat's) keeps it */
const DOGTAIL=[0.72,0.56,0.42,0.2];
const DOGREST=0.22;       /* seconds after his last step for which he is still walking: longer than the pause between two steps of one walk */
const DOGSTEPS=[3,8];     /* steps a second, fewest and most: a dog's legs are shorter than a person's, and quicker. His card's legs stand
                             still while he goes a square every 160 ms, so the body's pace is a trot's: at his speed his paws would have to
                             step sixty times a second to stay planted; held to eight they glide, as the person's do, and never flutter */
/* THE DOG'S SKELETON, in squares, as he stands facing +z: [parent, x, y, z] from the parent's joint. Every joint is named
   here and nowhere else. Read off the beagle's card (drawBeagle paints him in a 32 by 32 cell facing right, one card
   pixel being 0.92/32 = 0.02875 of these units, which the body's scale makes T3PERSON/32 of a square; his paws stand on
   the card's row 27.7 and the middle of the cell is the middle of his square):
     · his back: the card's body is 14 px long and 8 tall, its middle 6.7 px above the ground, so the hips stand at 0.19
       and the barrel hangs on the spine; his hind legs stand under card column -4.9 and his fore legs under 4.1, so the
       hips are 0.135 behind the middle and the chest 0.25 ahead of the hips;
     · his head: the card's head is a circle of 4.6 px round (6.5, 16) that takes in his throat; the skull is drawn 0.105
       round at the head joint, 0.345 up and 0.195 ahead, so its top is the card's 16.3 px above the ground, and the neck
       shows below it where his collar is painted. `mouth` is under the nose (card 10.6, 17.2), where a carried ball rides;
     · his tail: from card (-7, 19.5) up and back to (-10, 11), the white tip 1.5 px round: tail_1 at its root, tail_2 a
       little under halfway, tail_tip at the white tip;
     · his legs: 2.2 px wide, from the barrel's middle to the paw; the paw joint 0.025 above the ground, as the person's
       ankle stands above his sole, so the paw is drawn under it. The spine and the chest stand level with the hips
       (their y is 0): the walk reads a fore leg's rest height off the hips, its top joint and the two below it.
   The legs are named as the walk reads them, [top joint, middle joint, paw, where in the cycle], a trot: one hind leg and
   the fore leg across from it together.
   A HIND LEG HAS A DOG'S OWN BONES (mq-v310; the owner's confirmed goal of 2026-11-30, the skeleton first): a hip (hind), a
   knee, a hock and a paw, so a thigh, a lower leg and a foot. Its thigh runs from his hip down to his knee at the line of
   his belly, as a dog's does (the middle joint the walk bends, as it always bent it); his hock is the joint below it, named
   fifth in the leg's row, 0.6 of the way from his knee to his paw. Standing and walking his hock is straight, so he stands
   and walks exactly as before; a pose that folds his leg as a dog folds it turns his hock (legDrop measures from a leg's
   middle joint to its paw through whatever joint lies between) */
SKELETONS.dog={
  joints:{hips:[null,0,0.2,-0.135],spine:["hips",0,0,0.125],chest:["spine",0,0,0.125],neck:["chest",0,0.085,0.04],head:["neck",0,0.135,0.04],
    mouth:["head",0,-0.06,0.115],jaw:["head",0,-0.1,0.055],tail_1:["hips",0,0.045,-0.065],tail_2:["tail_1",0,0.12,-0.06],tail_tip:["tail_2",0,0.135,-0.01],
    hind_l:["hips",0.066,-0.02,0],knee_l:["hind_l",0,-0.075,0],hock_l:["knee_l",0,-0.042,0],hpaw_l:["hock_l",0,-0.028,0],
    hind_r:["hips",-0.066,-0.02,0],knee_r:["hind_r",0,-0.075,0],hock_r:["knee_r",0,-0.042,0],hpaw_r:["hock_r",0,-0.028,0],
    fore_l:["chest",0.066,-0.02,0],elbow_l:["fore_l",0,-0.075,0],wrist_l:["elbow_l",0,-0.042,0],fpaw_l:["wrist_l",0,-0.028,0],
    fore_r:["chest",-0.066,-0.02,0],elbow_r:["fore_r",0,-0.075,0],wrist_r:["elbow_r",0,-0.042,0],fpaw_r:["wrist_r",0,-0.028,0]},
  /* how thick, in these units: the barrel's half height (the card's 8 px body), the neck, the legs (2.2 px wide), the paw,
     the tail (a 2.4 px line) */
  limb:{barrel:0.122,neck:0.07,leg:0.04,shin:0.036,paw:0.044,tail:0.036},head:0.132,
  legs:[["hind_l","knee_l","hpaw_l",0,"hock_l"],["fore_r","elbow_r","fpaw_r",0,"wrist_r"],["hind_r","knee_r","hpaw_r",Math.PI,"hock_r"],["fore_l","elbow_l","fpaw_l",Math.PI,"wrist_l"]],
  arms:[],stride:0.075,lift:0.045,drop:0.015,swing:0};
/* HIS HEAD'S NUMBERS IN ONE TABLE (mq-v315; the owner's confirmed plan of 2026-12-02 for dogs close to real ones: a body is
   primitives driven by numbers, so a stage of that work changes numbers and builds nothing again). Every size and place in a
   head, in head radii (the skull's round is 1), as they were written inside dogMake until now: no animal is drawn differently.
   A breed's row answers for any of them under the same names in `face` (DOGBUILDS); what it does not name is the table's, and
   the fields a cat's row already names for itself (`skull`, `muzzleAt`, `muzzleSize`, `noseSize`, `eyeX` and the rest) are
   still read first. dogHeadOf gives a build's head with all of it settled, for dogMake and for whatever measures a head.
     · `skull`: across, tall, long. `short`: the muzzle's length for an upright-eared breed that names none;
     · `muzzle`: its round; how far below the skull's middle; how far ahead (a start, and how much of the breed's `muzzle`
       length is added); its size across, tall and long (across and tall by the breed's `jaw`, long by its `muzzle`);
     · `nose`: the same, and `flat`, the shape of a nose that a row places itself (a cat's);
     · `eye`: its round (a drop-eared breed's, an upright-eared one's), how far to the side, up and ahead;
     · `jaw`, his lower jaw on its own joint, and `mouth`, the dark lying on it: round, down, ahead (by `muzzle`), size;
     · `earUp`: an upright ear's shell and the pink shell inside it (across, tall, deep), how much of the inner shell's root is
       left off (`lip`), where it stands on his skull (to the side, up), how far ahead the pink sits (`set`), its turn outward
       and its splay; `earDrop`: a hanging ear's root on his skull, how far the flap hangs under it, its size and its lean.
   docs/ANATOMY.md has a real dog's figures beside these, and the check that measures every dog prints both */
const DOGHEAD=Object.freeze({skull:Object.freeze([1,1,1]),short:0.75,
  muzzle:Object.freeze({round:0.55,down:-0.4,out:Object.freeze([0.45,0.4]),size:Object.freeze([1.02,0.88,1.35]),shaft:0,taper:Object.freeze([1,1]),square:2}),
  cranium:Object.freeze({cheek:0,cheekAt:Object.freeze([0.25,-0.25]),occiput:0,crown:0,slope:0}),
  nose:Object.freeze({round:0.26,down:-0.26,out:Object.freeze([0.25,1.14]),flat:Object.freeze([1.25,0.8,0.7])}),
  eye:Object.freeze({round:Object.freeze([0.16,0.2]),side:0.5,up:0.14,out:0.82}),
  jaw:Object.freeze({round:0.42,down:-0.03,out:0.4,size:Object.freeze([0.9,0.34,1.15])}),
  mouth:Object.freeze({round:0.36,down:0.09,out:0.4,size:Object.freeze([0.82,0.34,1.05])}),
  earUp:Object.freeze({shell:Object.freeze([0.66,1.12,0.34]),pink:Object.freeze([0.5,0.94,0.22]),lip:0.08,at:Object.freeze([0.72,1.15]),set:0.05,turn:0.55,splay:0.55}),
  earDrop:Object.freeze({root:Object.freeze([0.93,0.3,-0.3]),hang:0.8,size:Object.freeze([0.16,0.86,0.4]),lean:Object.freeze([0.12,0.16])})});
function dogHeadOf(b,r){b=b&&typeof b==="object"?b:DOGBUILDS.beagle;r=typeof r==="number"&&isFinite(r)&&r>0?r:1;
  const D=DOGHEAD,F=b.face&&typeof b.face==="object"?b.face:null,ok=v=>typeof v==="number"&&isFinite(v),arr=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(ok),
    /* a row of the table, with whatever the breed's `face` names of it in the same shape: a number for a number, a list as long for a list */
    T=k=>{const d=D[k],o=F&&F[k]&&typeof F[k]==="object"&&!Array.isArray(F[k])?F[k]:null;if(!o)return d;const m={};
      Object.keys(d).forEach(n=>{const dv=d[n],ov=o[n];m[n]=Array.isArray(dv)?(arr(ov,dv.length)?ov:dv):ok(ov)?ov:dv;});return m;},
    M=T("muzzle"),C=T("cranium"),N=T("nose"),E=T("eye"),W=T("jaw"),O=T("mouth"),U=T("earUp"),P=T("earDrop"),jw=b.jaw||1,
    ml=ok(b.muzzle)?b.muzzle:b.ear==="up"?(F&&ok(F.short)?F.short:D.short):1,   /* the chi's muzzle is short; a breed may name its own (the aussie's, mq-v295) */
    ma=Array.isArray(b.muzzleAt)&&b.muzzleAt.length===2?b.muzzleAt:null,ms=Array.isArray(b.muzzleSize)&&b.muzzleSize.length===4?b.muzzleSize:null,   /* a build may place and size its own muzzle (a cat's two small pads under its nose) */
    js=ok(b.jawSize)&&b.jawSize>0?b.jawSize:1,   /* a small jaw stays inside a short face until it drops (a cat's) */
    pos=v=>ok(v)&&v>0,es=pos(b.earSize)?b.earSize:1,eh=pos(b.earTall)?b.earTall:1,ew=pos(b.earWide)?b.earWide:1;   /* how big an upright ear is against the chi's (the aussie's smaller, mq-v295); 1 where a breed names none */
  return {r,ml,skull:arr(b.skull,3)&&b.skull.every(v=>v>0)?b.skull:F&&arr(F.skull,3)&&F.skull.every(v=>v>0)?F.skull:null,
    muzzle:{round:r*(ms?ms[0]:M.round),y:r*(ma?ma[0]:M.down),z:r*(ma?ma[1]:M.out[0]+M.out[1]*ml),size:ms?[ms[1],ms[2],ms[3]]:[M.size[0]*jw,M.size[1]*jw,M.size[2]*ml],sheet:ms?[256,128]:[64,32],shaft:ms?0:r*Math.max(0,M.shaft),taper:ms?[1,1]:M.taper,square:ms?2:Math.max(2,M.square)},cranium:C,
    nose:{round:r*(ok(b.noseSize)?b.noseSize:N.round),y:r*(ok(b.noseY)?b.noseY:N.down),z:r*(ok(b.noseZ)?b.noseZ:N.out[0]+N.out[1]*ml),size:typeof b.noseZ==="number"?N.flat:null},
    eye:{round:r*(ok(b.eye)?b.eye:b.ear==="up"?E.round[1]:E.round[0]),x:ok(b.eyeX)?b.eyeX:E.side,y:ok(b.eyeY)?b.eyeY:E.up,z:ok(b.eyeZ)?b.eyeZ:E.out},
    jaw:{round:r*W.round*js,y:r*W.down,z:r*W.out*ml,size:[W.size[0]*jw,W.size[1],W.size[2]*ml]},
    mouth:{round:r*O.round*js,y:r*O.down,z:r*O.out*ml,size:[O.size[0]*jw,O.size[1],O.size[2]*ml]},
    earUp:{shell:[U.shell[0]*es*ew,U.shell[1]*es*eh,U.shell[2]*es],pink:[U.pink[0]*es*ew,U.pink[1]*es*eh,U.pink[2]*es],lip:U.lip,x:ok(b.earX)?b.earX:U.at[0],y:ok(b.earY)?b.earY:U.at[1],set:U.set,turn:U.turn,splay:ok(b.earSplay)?b.earSplay:U.splay,flare:pos(b.earFlare)?b.earFlare:0},
    earDrop:{root:P.root,hang:P.hang,size:P.size,lean:P.lean}};}
/* EACH BREED AGAINST THE BEAGLE: 1 is the beagle's. `size` scales the whole dog, `length` his back, `legs` his legs, `head`
   his head, `neck` how high his head is carried, `chest` how deep his chest hangs under his spine, `lie` how much wider his chest fills out against the ground when he lies down (a bigger dog more); `ear` and `tail` are words DOGPART reads. A breed is a row here and its
   markings in DOGPART, and nothing else. Read off the cards beside the beagle's:
     · the lab (drawLab): a body 16 px by 9.5 against 14 by 8 and his head 13.4 px up against 11.7, so 1.15 of him; his
       back, at that size, as long as the card's; a blocky head no bigger than the beagle's on a bigger dog; an otter tail
       carried out behind him;
     · the chi (drawChi): a body 9.5 px by 5.5, so 0.7 of him, on legs a little long for it; an apple head 4.2 px round
       (1.35 of the beagle's at her size), carried as high as the beagle carries his, so a long neck under it; ears that
       stand up 3.5 px over her head; a thin tail that curls over */
/* A TAIL'S LENGTH IS A REAL DOG'S (mq-v312; docs/ANATOMY.md): let down from its root it reaches his hock at most, as the breed
   standards have it (`tailLen`, the share of the skeleton's tail: the beagle's short for his size, the lab's to his hock, the
   chihuahua's moderately long). It was half as long again as that for every dog. Read docs/ANATOMY.md before a body is shaped */
const DOGBUILDS=Object.freeze({
  beagle:Object.freeze({tuck:[0.62,1.02],chestShape:[1.02,1.05,0.72],size:1.101,length:0.85,over:0.1,legs:1.035,wide:0.86,stance:0.8,fore:true,hind:true,neckBase:true,thick:{barrel:0.72,leg:0.61,shin:0.53,paw:0.5,tail:0.42},head:0.52,neck:0.642,neckOut:1.433,neckTaper:[0.9,0.56],collarFit:1.1,collarDrop:0.22,bandOut:0.6,chest:1.06,lie:1.12,ear:"drop",tail:"up",tailLen:0.62,tailShape:[0.72,0.6,0.52,0.42],
    face:{skull:[0.98,0.95,1.05],cranium:{cheek:0.12,occiput:0.2,crown:0.1,slope:0.18},muzzle:{round:0.56,down:-0.34,out:[0.92,0],size:[1.12,1.0,1],shaft:0.72,taper:[0.74,0.8],square:3.2},nose:{round:0.21,down:-0.04,out:[1.78,0]},eye:{round:[0.2,0.2],side:0.47,up:0.24,out:0.8},
      jaw:{round:0.42,down:0.18,out:0.45,size:[0.92,0.38,1.7]},mouth:{round:0.36,down:0.32,out:0.45,size:[0.82,0.34,1.55]},earDrop:{root:[0.94,0.45,-0.2],hang:1.0,size:[0.22,1.1,0.66],lean:[0.12,0.16]}}}),
  lab:Object.freeze({tuck:[0.62,1.02],chestShape:[1.02,1.05,0.72],size:1.389,length:0.87,over:0.11,legs:1.0125,wide:0.86,stance:0.82,fore:true,hind:true,neckBase:true,thick:{barrel:0.7,leg:0.606,shin:0.526,paw:0.51,tail:0.42},head:0.48,neck:0.622,neckOut:1.35,neckTaper:[0.92,0.56],collarFit:1.1,collarDrop:0.22,bandOut:0.6,chest:1.1,lie:1.18,jaw:1.1,ear:"drop",tail:"out",tailLen:0.68,
    face:{skull:[1.06,0.98,1.05],cranium:{cheek:0.16,occiput:0.18,crown:0.14,slope:0.16},muzzle:{round:0.58,down:-0.33,out:[0.92,0],size:[1.12,1.0,1],shaft:0.72,taper:[0.8,0.84],square:3.6},nose:{round:0.23,down:-0.04,out:[1.8,0]},eye:{round:[0.19,0.19],side:0.5,up:0.24,out:0.8},
      jaw:{round:0.42,down:0.18,out:0.45,size:[0.92,0.38,1.7]},mouth:{round:0.36,down:0.32,out:0.45,size:[0.82,0.34,1.55]},earDrop:{root:[1.02,0.45,-0.2],hang:0.75,size:[0.22,0.82,0.6],lean:[0.12,0.16]}}}),
  chi:Object.freeze({tuck:[0.62,1.02],chestShape:[1.0,1.05,0.7],size:0.59,length:1,over:0.1,legs:1.071,wide:0.86,stance:0.8,fore:true,hind:true,neckBase:true,thick:{barrel:0.66,leg:0.56,shin:0.49,paw:0.47,tail:0.42},head:0.69,neck:0.699,neckOut:1.444,neckTaper:[0.85,0.54],collarFit:1.1,collarDrop:0.22,bandOut:0.6,chest:0.98,lie:1.06,jaw:0.85,muzzle:1,ear:"up",earSize:1.05,tail:"curl",tailLen:0.7,
    face:{skull:[0.94,1.08,1.0],cranium:{cheek:0.08,occiput:0.1,crown:0,slope:0},muzzle:{round:0.46,down:-0.38,out:[0.82,0],size:[1.05,1.0,1],shaft:0.28,taper:[0.68,0.74],square:2.8},nose:{round:0.19,down:-0.14,out:[1.42,0]},eye:{round:[0.26,0.26],side:0.5,up:0.12,out:0.8},
      jaw:{round:0.42,down:0.14,out:0.3,size:[0.9,0.38,1.15]},mouth:{round:0.36,down:0.28,out:0.3,size:[0.8,0.34,1.05]}}}),
  /* the aussie, the office dog (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog), read off his card (drawAussie):
     a body 16 px by 9, so 1.1 of the beagle, on legs 4.5 px long; his head 4.6 px round, the beagle's, so a little smaller
     against him, and carried 2.5 px higher, so a longer neck; two upright pointed ears ("up") over a muzzle of a dog's
     length (`muzzle`, the share of the beagle's: the chi's short muzzle goes with her ears, not his) and eyes of the beagle's
     size (`eye`, of his head), his ears smaller than the chi's against his head (`earSize`, his card's ears stand 3.2 px over a
     head 4.6 px round); a short bobbed tail ("bob"), a third of a tail long (`tailLen`) and thick for it.
     BROUGHT INTO THE OTHER DOGS' PROPORTIONS (mq-v311; the owner's confirmed goal of 2026-11-30): his neck is the beagle's and the
     lab's length (`neck` 1, was 1.3: he showed 0.29 of his body's length in neck where they show 0.10 and 0.14, his head carried
     1.49 of his back's height where theirs is 1.30; now 0.13 and 1.31), his ears about a quarter smaller (`earSize` 0.46, was
     0.6), his legs a little shorter (`legs` 0.95, was 1.05). His colours, his patches, his chest and his tail are as they were */
  aussie:Object.freeze({tuck:[0.62,1.02],chestShape:[1.0,1.05,0.68],size:1.251,length:0.87,over:0.11,legs:0.972,wide:0.9,stance:0.82,fore:true,hind:true,neckBase:true,thick:{barrel:0.8,leg:0.67,shin:0.59,paw:0.54,tail:0.2},tailShape:[0.8,0.62,0.42,0.2],head:0.47,neck:0.655,neckOut:1.397,neckTaper:[0.94,0.6],collarFit:1.1,collarDrop:0.22,bandOut:0.6,chest:1.05,lie:1.15,jaw:1,ear:"up",earSize:0.6,earWide:1.0,earTall:0.88,earX:0.57,earY:0.86,earSplay:0.32,earFlare:0.7,tail:"bob",tailLen:0.07,muzzle:1,
    face:{skull:[0.9,0.95,1.05],cranium:{cheek:0.12,occiput:0.2,crown:0.12,slope:0.2},muzzle:{round:0.54,down:-0.33,out:[0.92,0],size:[1.05,1.0,1],shaft:0.8,taper:[0.62,0.68],square:2.8},nose:{round:0.2,down:-0.02,out:[1.84,0]},eye:{round:[0.19,0.19],side:0.43,up:0.24,out:0.8},
      jaw:{round:0.42,down:0.18,out:0.45,size:[0.84,0.38,1.75]},mouth:{round:0.36,down:0.32,out:0.45,size:[0.74,0.34,1.6]}}})});
/* THE CAT'S BUILD (round two, mq-v299; the owner's confirmed goals of 2026-11-23 and 2026-11-24 on the cats' second round, shaped
   from his photographs and approved in pictures): a kitten's proportions. A head as wide as its body (`head`, and `skull`, wider
   at the cheeks than tall), set low on a short thick neck; a short round trunk (`length`, `tuck`) on short thick legs (`thick`
   sizes each limb against the dog's); a full, even tail (`tailShape`, its thickness at root, middle, tip and end). Its chest is
   a chest, flat and narrow from the throat down between its fore legs (`chestShape`); a chubby cat is another row with its own
   numbers, made only when he asks. Its face: broad ears with pink inside, set at the corners of its head (`earSize`, `earTall`,
   `earWide`, `earX`, `earY`, `earSplay`); large round eyes set wide and low, lying flat on its face, a coloured ring, a dark
   pupil and a small light (`eye`, `eyeX`, `eyeY`, `eyeFlat`, `iris`, `shine`); a tiny pink nose (`nose`, `noseSize`, `noseY`,
   `noseZ`) over two pale pads (`muzzleAt`, `muzzleSize`), its mouth drawn on them (CATMOUTHS); a jaw kept inside its face
   (`jawSize`). Its eyes stay open sitting (`sitShut` false). Every field a dog does not name keeps the dog's own value, so
   every dog is drawn as before */
const CATBUILDS=Object.freeze({
  gato:Object.freeze({sitTail:"up",sitShut:false,size:0.642,length:0.8,legs:0.88,head:1.2,neck:0.92,chest:1,chestShape:Object.freeze([0.88,1.3,0.62]),lie:1.05,jaw:0.8,jawSize:0.02,ear:"up",earSize:0.64,earTall:0.86,earWide:1.5,earX:0.7,earY:0.74,earSplay:0.34,
    skull:Object.freeze([1.2,0.94,1]),thick:Object.freeze({barrel:1.08,neck:1.45,leg:1.45,shin:1.45,paw:1.3,tail:1.15}),tailShape:Object.freeze([1,1,0.96,0.86]),tuck:Object.freeze([0.95,1]),
    tail:"up",muzzle:0.4,muzzleAt:Object.freeze([-0.3,0.74]),muzzleSize:Object.freeze([0.3,1.15,0.8,0.9]),
    eye:0.23,eyeX:0.47,eyeY:-0.02,eyeFlat:0.4,iris:"#A9B86B",nose:"#E8919B",noseSize:0.085,noseY:-0.13,noseZ:1.0,shine:true})});
/* IS HE A BODY IN THIS POSE? From mq-v278, in every pose his card draws (the owner's confirmed goal of 2026-11-19): standing,
   walking and wagging, sitting, lying and howling (mq-v264), and now digging, his hearts, and the agility course: over the bar
   he is lifted with his legs tucked, through the poles his body takes the side step his record takes, and inside the tunnel
   nothing of him is drawn, body or card, as his card is not. A pose added to dogPose later is the body's to draw: name it in
   dogMore. A new way of holding his whole body (dogPose's `held` word) is his body's to learn in DOGHELDS and dogHold;
   until it has, he is his card for it and is never stood up (mq-v290) */
function dogBodyWants(cr,P){
  return !!cr&&!!P&&(DOGK.has(cr.kind)||CATK.has(cr.kind))&&(typeof P.held!=="string"||DOGHELDS.includes(P.held))&&!dogPaintCard(cr);}
/* A DOG PAINTED AS AN ALEBRIJE, WHERE THE WORLD KEEPS HIS CARD FOR IT (mq-v289; the owner's confirmed goal of 2026-11-21 on
   the night of alebrijes). On a night when every animal wears an alebrije's colours, marks
   and wings (alebLookFor, engine/engine.js), a dog's card is painted in them and his body is not: the body's paint is a
   choice planned and not built (the `paint` row of BODYPLAN). A world that says `const BODYPAINT="card";` in its own config
   keeps such a dog his card, wings and all, on every screen, for as long as he is painted; the frame the night ends he is a
   body again. A world that does not say it is exactly as it was: its dogs stand as bodies in their own coats that night.
   Read through this one function, so a check can hold it */
function dogPaintCard(cr){return typeof BODYPAINT!=="undefined"&&BODYPAINT==="card"&&typeof alebLookFor==="function"&&!!(typeof aleLookOf==="function"?aleLookOf(cr):alebLookFor(cr.kind,cr.name));}   /* the look its card wears (aleLookOf: the kitchen cat's keyed as she always was, (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats)) */
/* THE WAYS OF HOLDING HIMSELF HIS BODY KNOWS (mq-v290; the owner's confirmed goal of 2026-11-21 on the curled-up pose). dogPose
   names how he is held in one word (`held`). A word in this list is drawn by dogHold; any other word is a pose his body
   has not learned, and he is his card for it (dogBodyWants), which draws every pose: never a dog standing where his record
   says otherwise */
const DOGHELDS=Object.freeze(["stand","sit","lay","curl","groom","back"]);   /* groom: a cat's (mq-v296); no dog is ever held so */
/* HOW HE IS HELD, of the ways his body knows (mq-v264; curled up from mq-v290): the pose's own word where it has one his
   body knows; otherwise, as before, lying beats sitting, as on his card, and anything else is standing */
function dogHeld(P){if(P&&DOGHELDS.includes(P.held))return P.held;return P&&P.lay?(P.curl?"curl":"lay"):P&&P.sit?"sit":"stand";}
/* is he down on the ground, stretched out or curled up? What is true of a dog lying down (his tail's short swing, his ears laid) is true of both */
function dogDown(held){return held==="lay"||held==="curl";}
/* the skeleton a dog of this breed gets: the engine's, every joint, limb and step sized by DOGBUILDS */
function dogNeckBend(J,b,a){const k=b&&b.neckBase===true?0.5:1;J.neck.rotation.x+=k*a;if(k<1)J.head.rotation.x+=(1-k)*a;}   /* a bend of his neck: all at its joint, or shared with his skull where his neck turns from its base */
/* shares of the drop from his shoulder joint to his paw's joint: how far his shoulder joint stands ahead of his chest's joint; his upper arm's drop
   and how far back it carries his elbow; his pastern's drop (wrist to paw) and how far ahead it carries his paw. `blade`: his shoulder's muscle, in
   trunk rounds: across, along and deep, and how high over his chest's joint it starts */
const DOGFORE=Object.freeze({ahead:0.11,arm:0.3,back:0.2,pastern:0.18,slope:0.05,blade:Object.freeze([0.15,0.16,0.44,0.42])});
/* A HIND LEG'S BONES AS A DOG'S STAND (mq-v317; the owner's confirmed goal of 2026-12-04, the hind leg at a real dog's shares): each share is of how far his
   hind leg reaches down standing (the old straight leg's drop, so his hips stand where they stood). `thigh` how far down his thigh reaches and `knee` how
   far ahead his knee stands; `shank` how far down his lower leg reaches and `hock` how far back his hock stands; his foot is the rest, straight down.
   Measured: thigh, lower leg and hock over the ground about 36 / 34 / 30 of the leg, a real beagle's (the old straight leg was 41 / 23 / 35) */
const DOGHIND=Object.freeze({thigh:0.4345,knee:0.3034,shank:0.3724,hock:0.3338});
/* `height`: one animal's own shoulder height in cm (animalHeightOf), his build scaled whole to it, every proportion kept (mq-v318) */
function dogSkeleton(kind,height){const s=SKELETONS.dog,b0=DOGBUILDS[kind]||CATBUILDS[kind]||DOGBUILDS.beagle,
    hk=typeof height==="number"&&isFinite(height)&&height>0&&typeof ANIMALHEIGHT==="object"&&ANIMALHEIGHT[kind]?height/ANIMALHEIGHT[kind]:1,
    b=hk!==1?Object.freeze(Object.assign({},b0,{size:b0.size*hk})):b0,J={},back=new Set(["spine","chest"]),leg=/^(knee|hock|hpaw|elbow|wrist|fpaw)_/,up=new Set(["neck","head"]),stand=/^(hind|fore)_/;   /* `stance`: how far apart his legs stand, against the old build's (mq-v316) */
  Object.keys(s.joints).forEach(n=>{const[p,x,y,z]=s.joints[n];
    J[n]=[p,x*b.size*(stand.test(n)&&typeof b.stance==="number"&&isFinite(b.stance)&&b.stance>0?b.stance:1),y*b.size*(leg.test(n)?b.legs:1)*(up.has(n)?(b.neck||1):1),z*b.size*(back.has(n)?b.length:1)*(up.has(n)&&typeof b.neckOut==="number"&&isFinite(b.neckOut)&&b.neckOut>0?b.neckOut:1)];});   /* `neckOut`: how far ahead of his chest his head is carried, against the beagle's old carriage (mq-v316) */
  /* A FORE LEG'S BONES AS A DOG'S STAND (mq-v316; the owner's confirmed goal of 2026-12-02; DOGFORE): for a build that asks (`fore`), his shoulder joint
     ahead of his chest's, his upper arm sloping back and down to his elbow at his chest's underline, his forearm straight down to his wrist,
     and his paw a little ahead of it. A build that does not ask keeps the straight leg (a cat's) */
  {const F=b.fore===true?DOGFORE:b.fore&&typeof b.fore==="object"?Object.assign({},DOGFORE,b.fore):null;
    if(F)["l","r"].forEach(sd=>{const f=J["fore_"+sd],D=-(J["elbow_"+sd][2]+J["wrist_"+sd][2]+J["fpaw_"+sd][2]);
      J["fore_"+sd]=[f[0],f[1],f[2],f[3]+F.ahead*D];J["elbow_"+sd]=["fore_"+sd,0,-F.arm*D,-F.back*D];
      J["wrist_"+sd]=["elbow_"+sd,0,-(1-F.arm-F.pastern)*D,0];J["fpaw_"+sd]=["wrist_"+sd,0,-F.pastern*D,F.slope*D];});}
  /* and his hind leg (`hind`, DOGHIND): his thigh forward and down to his knee, his lower leg back and down to his hock, his foot straight down. A build
     that does not ask keeps the straight leg (a cat's) */
  {const F=b.hind===true?DOGHIND:b.hind&&typeof b.hind==="object"?Object.assign({},DOGHIND,b.hind):null;
    if(F)["l","r"].forEach(sd=>{const D=-(J["knee_"+sd][2]+J["hock_"+sd][2]+J["hpaw_"+sd][2]);
      J["knee_"+sd]=["hind_"+sd,0,-F.thigh*D,F.knee*D];J["hock_"+sd]=["knee_"+sd,0,-F.shank*D,-F.hock*D];J["hpaw_"+sd]=["hock_"+sd,0,-(1-F.thigh-F.shank)*D,0];});}
  /* A NECK BENDS ALONG ITS WHOLE LENGTH (mq-v316; the owner's confirmed goal of 2026-12-02; docs/ANATOMY.md): each joint of a dog's neck bends about as
     far as the next, so it curves evenly from his shoulders to his skull, and his skull nods on top of it. For a build that asks (`neckBase`), his
     neck's joint is at its base and his neck hangs on it: a pose's bend is shared, half as the turn of his neck from its base (the chord of an even
     curve) and half at his skull (dogNeckBend), and his neck's flesh goes with it. A build that does not ask keeps the old joint partway up (a cat's) */
  /* HIS TAIL'S ROOT IS ON HIS RUMP (mq-v316): a build that says how far his trunk reaches (`over`) has its tail rooted on the upper back of that trunk's round end,
     a little inside it. The skeleton's own root stood where the old, longer and thicker trunk ended, and on a slimmer one the tail hung in the air behind him */
  if(typeof b.over==="number"&&isFinite(b.over)&&b.over>0){const tb=b.thick&&typeof b.thick.barrel==="number"&&b.thick.barrel>0?b.thick.barrel:1,r=s.limb.barrel*b.size*tb,y=0.5*r,
      z=-b.over*b.size/2+r-Math.sqrt(r*r-y*y)+0.3*s.limb.tail*b.size;J.tail_1=[J.tail_1[0],0,y,z];}
  if(b.neckBase===true){const n=J.neck,h=J.head;J.neck=[n[0],0,0,0];J.head=[h[0],n[1]+h[1],n[2]+h[2],n[3]+h[3]];}
  J.jaw=[s.joints.jaw[0],0,s.joints.jaw[2]*b.size*b.head,s.joints.jaw[3]*b.size*b.head];   /* his jaw hangs on his head, so it follows his head's size */
  J.hips=[null,0,s.joints.hips[2]*b.size*b.legs,s.joints.hips[3]*b.size*b.length];   /* he stands as high as his legs are long */
  if(typeof b.tailLen==="number"&&isFinite(b.tailLen)&&b.tailLen>0)["tail_2","tail_tip"].forEach(n=>{const[p,x,y,z]=J[n];J[n]=[p,x*b.tailLen,y*b.tailLen,z*b.tailLen];});   /* a short tail (the aussie's bob, mq-v295); a breed that names none keeps the whole */
  const limb={},th=b.thick&&typeof b.thick==="object"?b.thick:null;Object.keys(s.limb).forEach(k=>{limb[k]=s.limb[k]*b.size*(th&&typeof th[k]==="number"&&isFinite(th[k])&&th[k]>0?th[k]:1);});   /* a build may say how thick each limb is against the dog's (a cat's, fluffier) */
  return {...s,joints:J,limb,head:s.head*b.size*b.head,stride:s.stride*b.size*b.legs,lift:s.lift*b.size,drop:s.drop*b.size,build:b,kind};}
/* THE CARD'S OWN PAINT, where a card does not paint with the dog's colour: the beagle's card is lemon and white whatever his
   record says (drawBeagle), so his body is too, and his record's coat is not read for him. Every other breed is painted in
   the coat his record names (dogLookOf), as his card is */
const DOGCARDPAINT=Object.freeze({beagle:Object.freeze({body:"#F6F2E8",coat:"#E8C46A"}),
  aussie:Object.freeze({body:"#7B7E8A",coat:"#7B7E8A",wears:"coat"})});   /* the office dog's own grey, whatever his record's coat (mq-v295); his parts wear "coat", as his card's grey is his coat */
/* THE DOG'S MAKER. Handed a skeleton (dogSkeleton) and a look (dogLookOf, already cleaned: kind, coat, collar, band), it
   answers a group named "dogbody" whose userData holds `joints` (an Object3D for every joint of the skeleton, named for
   itself, parented as the skeleton says), `skel` and `look`. Every part hangs on a joint, says what it wears in
   userData.wears (coat, white, ear, nose, eye, collar, band, tail, tip, mark) and keeps its paint in userData.base, so
   t3BodyLight can light it; every size is read off the skeleton, so the parts meet at the joints for every breed; a
   shadow lies under him as under the person. No bandana is drawn where the look has none.
   His body is painted as his card is: the beagle white with his lemon markings (DOGCARDPAINT, DOGPART), every other
   breed all over in his coat ("coat"). Simple rounded parts, the outline first: a barrel as long and as deep as the card's
   body, a skull and a muzzle as the card's head, the legs as thick as the card's, the tail the card's sickle */
/* A FOLDED EAR IS ONE EAR, BENT (mq-v282), and from mq-v284 its bend may move: earBend lays the ear's points, kept unbent in
   userData.earRest, over the fold by the angle A. Above the fold line (EARFOLD of his head over the ear's middle) each point is
   carried round a short curve (EARCURL) and on, forward and down; A of 0 is the ear standing straight, EARBEND the ear folded
   over. Where the tip ends up is kept (userData.tip) for the checks, and how many times the ear was laid (userData.bends), so a
   check can see that a still ear costs nothing */
const EARFOLD=0.3,EARCURL=0.16,EARBEND=2.35;
function earBend(m,A){const rest=m.userData.earRest,r=m.userData.earR;if(!rest||!r)return;
  const P=m.geometry.attributes.position,y0=r*EARFOLD,R=r*EARCURL,Lc=R*Math.max(1e-6,A),sA=Math.sin(A),cA=Math.cos(A);let tip=null,top=-Infinity;
  for(let k=0;k<P.count;k++){let x=rest[k*3],y=rest[k*3+1],z=rest[k*3+2];const oy=y;
    if(A>0&&y>y0){const u=y-y0,rho=R+z;   /* the geometry's +z is the back of the ear; it folds toward -z, the front */
      if(u<=Lc){const th=u/R;y=y0+rho*Math.sin(th);z=rho*Math.cos(th)-R;}else{const e=u-Lc;y=y0+rho*sA+e*cA;z=rho*cA-R-e*sA;}}
    P.setXYZ(k,x,y,z);if(oy>top){top=oy;tip=[x,y,z];}}
  P.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();m.userData.tip=tip;m.userData.bend=A;m.userData.bends=(m.userData.bends||0)+1;}
function dogMake(skel,lk){
  const root=new THREE.Group();root.name=CATK.has(lk.kind)?"catbody":"dogbody";const J={};   /* a cat's body is named a cat's (mq-v296), so whatever counts dogs' bodies counts dogs */
  Object.keys(skel.joints).forEach(n=>{const o=new THREE.Object3D();o.name=n;J[n]=o;});
  Object.keys(skel.joints).forEach(n=>{const[p,x,y,z]=skel.joints[n];J[n].position.set(x,y,z);(p?J[p]:root).add(J[n]);});
  const b=skel.build||DOGBUILDS.beagle,Lm=skel.limb,r=skel.head,at=n=>new THREE.Vector3(...skel.joints[n].slice(1));
  const paint=DOGCARDPAINT[lk.kind]||{body:lk.coat,coat:lk.coat,bar:lk.bar,muzzle:lk.muzzle,cat:lk.cat||null},   /* bar and muzzle: a cat's card colours (catLookOf); no dog's look has them */
       bw=DOGCARDPAINT[lk.kind]?(DOGCARDPAINT[lk.kind].wears||"white"):"coat";
  const part=(j,geo,wears,col,x,y,z,s)=>{const c=new THREE.Color(col),m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c.clone()}));
    m.position.set(x||0,y||0,z||0);if(s)m.scale.set(s[0],s[1],s[2]);m.userData={wears,base:c};J[j].add(m);return m;};
  const ball=(rr,w,h)=>new THREE.SphereGeometry(rr,w||14,h||10);
  /* a capsule of radius rr on joint j from its joint along v (a vector in j's frame), reaching `over` past each end */
  const span=(j,v,rr,wears,col,over)=>{const L=v.length(),m=part(j,new THREE.CapsuleGeometry(rr,Math.max(0.001,L+2*(over||0)-2*rr),4,12),wears,col,v.x/2,v.y/2,v.z/2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());return m;};
  /* A COAT IS PAINTED, NOT BUILT (mq-v263): a marking is colour lying in the fur, so it is paint on the part it lies on and
     never a part of its own. `coat` paints one of the breed's three sheets (DOGCOAT: his barrel, his skull, his ear) on a
     small canvas and wraps the part in it; the part's own colour is then white, so the light tints the paint and nothing else */
  const coat=(m,sheet,w,h)=>{const L=(DOGCOAT[lk.kind]||CATCOATSHEET[lk.kind]||{})[sheet];if(!Array.isArray(L)||!L.length)return m;
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.fillStyle=m.userData.base.getStyle();g.fillRect(0,0,w,h);
    L.forEach(([,f])=>{g.save();f(g,w,h,paint);g.restore();});const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
    m.material.map=t;m.material.needsUpdate=true;m.userData.base=new THREE.Color("#FFFFFF");m.material.color.set("#FFFFFF");m.userData.sheet=sheet;m.userData.marks=L.map(e=>e[0]);return m;};
  const M={J,skel,lk,root,b,Lm,r,at,part,ball,span,paint,coat};   /* what a breed's part function is handed */
  /* the barrel, on the spine: from 0.075 behind the hind legs to 0.07 ahead of the fore legs as the card's body is, as deep
     as the card's and as wide as deep; the chest a round under its front, so he stands deep-chested. Its sheet runs round
     him (the middle of the sheet is the top of his back, its two edges meet under his belly) and from his chest, at the
     sheet's top, back to his tail */
  const ch=typeof b.chest==="number"&&isFinite(b.chest)?Math.max(0.6,Math.min(1.4,b.chest)):1;   /* the breed's chest, held to what the trunk can carry */
  {const lo=at("spine").z,len=at("spine").z+at("chest").z+(typeof b.over==="number"&&isFinite(b.over)&&b.over>0?b.over:0.145)*b.size;   /* `over`: how far his trunk reaches past his hips and his chest's joint, both ends together (mq-v316) */
    const fine=!!b.fore&&!!DOGLEGSHAPE.blend,straight=Math.max(0.001,len-2*Lm.barrel),
      /* a trunk whose skin runs over the tops of his legs (DOGLEGSHAPE.blend) is cut finely, along it and round it, so the skin has points to lay there: the same capsule, more of them */
      fineGeo=()=>{const q=[],h=straight/2,cs=10,hs=18;for(let i=0;i<=cs;i++){const a=-Math.PI/2+Math.PI/2*i/cs;q.push(new THREE.Vector2(Lm.barrel*Math.cos(a),-h+Lm.barrel*Math.sin(a)));}
        for(let i=1;i<hs;i++)q.push(new THREE.Vector2(Lm.barrel,-h+straight*i/hs));for(let i=0;i<=cs;i++){const a=Math.PI/2*i/cs;q.push(new THREE.Vector2(Lm.barrel*Math.cos(a),h+Lm.barrel*Math.sin(a)));}return new THREE.LatheGeometry(q,40);};
    const m=part("spine",fine?fineGeo():new THREE.CapsuleGeometry(Lm.barrel,straight,8,24),bw,paint.body,0,0,(at("chest").z-lo)/2);m.userData.axis=straight/2;
    /* the sheet is laid by where each point of him is, evenly from end to end: the capsule's own lays most of it on its two round ends */
    {const g=m.geometry,ps=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<ps.count;i++)uv.setY(i,Math.max(0,Math.min(1,ps.getY(i)/len+0.5)));uv.needsUpdate=true;
      /* a dog's trunk is not a sausage: deep at the chest, his belly drawn up toward his loins and his waist a little
         narrower than his ribs (DOGTUCK: how much of his depth below the spine, and of his width, is left at his hips) */
      const tk=Array.isArray(b.tuck)&&b.tuck.length===2&&b.tuck.every(v=>typeof v==="number"&&isFinite(v)&&v>0)?b.tuck:DOGTUCK;   /* a build may name its own (a cat's round trunk) */
      for(let i=0;i<ps.count;i++){const s=Math.max(0,Math.min(1,ps.getY(i)/len+0.5)),z=ps.getZ(i);
        if(z>0)ps.setZ(i,z*(tk[0]+(1-tk[0])*s)*DOGUNDER*ch);ps.setX(i,ps.getX(i)*(tk[1]+(1-tk[1])*s));}
      ps.needsUpdate=true;g.computeVertexNormals();}
    m.rotation.x=Math.PI/2;m.scale.set(typeof b.wide==="number"&&isFinite(b.wide)&&b.wide>0?b.wide:1.02,1,1);M.barrelLen=len;   /* `wide`: his trunk across against its depth over his spine (mq-v316) */coat(m,"barrel",128,128);m.userData.trunk="barrel";m.userData.len=len;}
  {const cs=Array.isArray(b.chestShape)&&b.chestShape.length===3&&b.chestShape.every(v=>typeof v==="number"&&isFinite(v)&&v>0)?b.chestShape:DOGCHEST;   /* a build may shape its own chest (a cat's, flatter and narrower: a chest, not a ball) */
  part("chest",!!b.fore&&!!DOGLEGSHAPE.blend?ball(Lm.barrel*0.64*ch,44,32):ball(Lm.barrel*0.64*ch),bw,paint.body,0,-Lm.barrel*0.16,Lm.barrel*0.1,cs).userData.trunk="chest";}
  /* the neck, from the chest up to the head, and the collar round it under his jaw: a thin band lying on the neck, where
     the card paints it under his head */
  const nv=at("neck").add(at("head")),nu=nv.clone().normalize(),nL=nv.length();
  /* A NECK TAPERS (mq-v316): thick where it leaves his shoulders, slimmer under his skull (`neckTaper`, the share of its round at its base and at its top; a build that names none keeps a plain round neck) */
  const nt=Array.isArray(b.neckTaper)&&b.neckTaper.length===2&&b.neckTaper.every(v=>typeof v==="number"&&isFinite(v)&&v>0)?b.neckTaper:null,ntAt=f=>nt?nt[0]+(nt[1]-nt[0])*Math.max(0,Math.min(1,f)):1;
  const NJ=b.neckBase===true?"neck":"chest";   /* what his neck hangs on */
  {const m=span(NJ,nv,Lm.neck,bw,paint.body,0.02*b.size);m.userData.neck=true;   /* named, so a pose that lays him on his spine can put his neck away (dogSpineLay) */
    if(nt){const g=m.geometry,ps=g.attributes.position,len=nL+0.04*b.size;for(let i=0;i<ps.count;i++){const k=ntAt(ps.getY(i)/len+0.5);ps.setX(i,ps.getX(i)*k);ps.setZ(i,ps.getZ(i)*k);}ps.needsUpdate=true;g.computeVertexNormals();}}
  /* a band round his neck, f of the way up it, lying as a collar lies: lower at his throat than at his nape */
  const lie=new THREE.Vector3(0,nu.y,nu.z).applyAxisAngle(new THREE.Vector3(1,0,0),DOGCOLLARLIE).normalize();
  const ring=(f,rad,tall,wears,col)=>{const cv=nv.clone().multiplyScalar(f),m=part(NJ,new THREE.CylinderGeometry(rad,rad*1.06,tall,20),wears,col,cv.x,cv.y,cv.z);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),lie);return cv;};
  const cf=Math.max(0.3,Math.min(0.7,(nL-r*0.9)/nL)),cfit=typeof b.collarFit==="number"&&isFinite(b.collarFit)&&b.collarFit>=1?b.collarFit:1.36,cdrop=typeof b.collarDrop==="number"&&isFinite(b.collarDrop)&&b.collarDrop>=0?b.collarDrop:0.08;   /* just under his skull; `collarFit`: how loose his collar sits on his neck (a thick neck wears it closer) */
  if(lk.collar)ring(cf-cdrop,Lm.neck*cfit*ntAt(cf-cdrop),Lm.neck*(cdrop>0.08?0.6:0.85),"collar",lk.collar);   /* every dog's look has one, but the office dog's only when his wardrobe gives it (mq-v295) */
  /* the bandana, only where his record has one: a kerchief folded to a triangle, its rolled edge round his neck over the
     collar, its point down over the front of his chest, and tied at the back of his neck, the knot and its two ends up
     where they are seen from above */
  if(lk.band){const R=Lm.neck*(cfit+0.08)*ntAt(cf-cdrop-0.02),cv=ring(cf-cdrop-0.02,R,Lm.neck*0.95,"band",lk.band),B=Lm.barrel;
    const fw=new THREE.Vector3(0,0,1).addScaledVector(nu,-nu.z).normalize();   /* straight ahead, across the neck */
    /* the cloth: from the rolled edge round his neck it falls over his chest and a little round his shoulders to its point */
    const bo=typeof b.bandOut==="number"&&isFinite(b.bandOut)&&b.bandOut>0?b.bandOut:1,   /* `bandOut`: how far ahead of his chest's joint its cloth lies, against the old build's (a shorter chest wears it closer, mq-v316) */
      top=cv.clone().addScaledVector(fw,R*1.02),tip=new THREE.Vector3(0,-B*0.95,B*1.2*bo),mid=new THREE.Vector3(0,-B*0.2,B*1.28*bo);
    const sl=sd=>cv.clone().add(new THREE.Vector3(sd*R*1.1,-R*0.1,R*0.1)),sm=sd=>new THREE.Vector3(sd*B*0.74,-B*0.3,B*0.82*bo);
    const tris=[];[1,-1].forEach(sd=>{const a=sl(sd),m=sm(sd);(sd>0?[[a,top,mid],[a,mid,m],[m,mid,tip]]:[[top,a,mid],[mid,a,m],[mid,m,tip]]).forEach(f=>tris.push(...f));});
    const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(tris.flatMap(v=>[v.x,v.y,v.z]),3));geo.computeVertexNormals();
    const tri=part("chest",geo,"band",lk.band);tri.material.side=THREE.DoubleSide;tri.userData.band="point";
    /* the knot at the back of his neck, and its two short ends lying out to either side */
    const bk=cv.clone().addScaledVector(fw,-R*1.05).addScaledVector(nu,R*0.15),dk=shadeHex(lk.band,-0.14);
    part(NJ,ball(R*(cfit<1.36?0.6:0.4),10,8),"band",dk,bk.x,bk.y,bk.z).userData.band="knot";   /* a close-fitting bandana on a thick neck ties a knot big enough to see from behind */
    [1,-1].forEach(sd=>{const e=part(NJ,ball(R*0.4,8,6),"band",lk.band,bk.x+sd*R*0.5,bk.y+R*0.12,bk.z-R*0.22,[1,0.35,0.6]);
      e.rotation.set(0,sd*0.5,sd*0.45);e.userData.band="end";});}
  /* HIS CAPE (mq-v295; the owner's confirmed goal of 2026-11-22 on the office dog), only where his look has one (the office dog's
     wardrobe): a cloth laid over the top of his back as his card's cape is, a little behind the middle of him, its two edges
     hanging down his sides; on the spine, so it goes with his back as he sits and lies */
  if(lk.cape){const R=Lm.barrel*1.14,L=M.barrelLen*0.62,sp=Math.PI*0.95,g=new THREE.CylinderGeometry(R,R,L,20,DOGSPINE.cape,true,Math.PI-sp/2,sp);g.rotateX(Math.PI/2);   /* in rings along him (the same cloth standing), so it can be laid along his spine with his back (dogSpineLay) */
    const m=part("spine",g,"cape",lk.cape,0,Lm.barrel*0.03,-M.barrelLen*0.12);m.material.side=THREE.DoubleSide;m.userData.cape=true;}
  /* the head: the skull round its joint, the muzzle ahead of it and a little down, the nose at its end, the eyes over the
     muzzle, where the card puts its eye, and the ears by the breed's build. The skull's sheet runs over his head from his
     chin (the sheet's left edge) by his nose (a quarter along) and his crown (half) to his nape, and from ear to ear */
  const H=dogHeadOf(b,r);M.H=H;   /* every number of his head, the table's or his breed's own (DOGHEAD) */
  {const g=new THREE.SphereGeometry(r,24,16);g.rotateZ(Math.PI/2);
    /* A SKULL IS NOT A BALL (mq-v316; DOGHEAD.cranium): wider across the cheekbones, low and a little ahead of its middle; narrower
       toward the back of the head; flatter on top; and its forehead sloping back from the stop. Each is a number, and 0 leaves the ball */
    {const C=H.cranium,ps=g.attributes.position;if(C.cheek||C.occiput||C.crown||C.slope){for(let i=0;i<ps.count;i++){let u=ps.getX(i)/r,v=ps.getY(i)/r,w=ps.getZ(i)/r;
      if(w<0){u*=1-C.occiput*w*w;v*=1-0.5*C.occiput*w*w;}
      {const a=(w-C.cheekAt[0])/0.5,c=(v-C.cheekAt[1])/0.5;u*=1+C.cheek*Math.exp(-a*a-c*c);}
      if(v>0){v*=1-C.crown*v;if(w>0)w-=C.slope*w*v;}
      ps.setXYZ(i,u*r,v*r,w*r);}ps.needsUpdate=true;}}
    coat(part("head",g,bw,paint.body,0,0,0,H.skull),"skull",128,64).userData.face="skull";}   /* named, with his muzzle, for whatever measures his head */
  /* A MUZZLE IS A WEDGE (mq-v316; DOGHEAD.muzzle): wider and deeper where it leaves his skull than at his nose (`taper`: the share of its
     width and of its depth left at its end; its top line stays straight, so it loses its depth from below), and squarer than round
     across (`square`: 2 is round) */
  const mzGeo=()=>{const R=H.muzzle.round,g=H.muzzle.shaft>0?new THREE.CapsuleGeometry(R,H.muzzle.shaft,8,16).rotateX(Math.PI/2):ball(R,14,10),[tx,ty]=H.muzzle.taper,n=H.muzzle.square;
    if(tx===1&&ty===1&&n===2)return g;const ps=g.attributes.position,z0=-(H.muzzle.shaft/2+R),zl=H.muzzle.shaft+2*R;
    for(let i=0;i<ps.count;i++){let x=ps.getX(i),y=ps.getY(i);const t=Math.max(0,Math.min(1,(ps.getZ(i)-z0)/zl)),q=Math.hypot(x,y);
      if(q>1e-9&&n>2){const f=1/Math.pow(Math.pow(Math.abs(x)/q,n)+Math.pow(Math.abs(y)/q,n),1/n);x*=f;y*=f;}
      ps.setXY(i,x*(1+(tx-1)*t),R-(R-y)*(1+(ty-1)*t));}
    ps.needsUpdate=true;g.computeVertexNormals();return g;};
  coat(part("head",mzGeo(),bw,paint.body,0,H.muzzle.y,H.muzzle.z,H.muzzle.size),H.muzzle.shaft>0&&(DOGCOAT[lk.kind]||{}).muzzleLong?"muzzleLong":"muzzle",H.muzzle.sheet[0],H.muzzle.sheet[1]).userData.face="muzzle";
  part("head",ball(H.nose.round,10,8),"nose",typeof b.nose==="string"?b.nose:"#26202B",0,H.nose.y,H.nose.z,H.nose.size);
  {const er=H.eye.round,ex=H.eye.x,ey=H.eye.y;
  if(typeof b.eyeFlat==="number"&&isFinite(b.eyeFlat)&&b.eyeFlat>0){
    /* A CAT'S EYES LIE ON ITS FACE: a round coloured eye, a large dark pupil and a small light, each flat against the skull where
       it stands (its normal there), wide apart and low, as a kitten's are */
    const sk=Array.isArray(b.skull)&&b.skull.length===3?b.skull:[1,1,1],f=b.eyeFlat,z0=new THREE.Vector3(0,0,1),iris=(paint.cat&&typeof paint.cat.eye==="string"?paint.cat.eye:null)||(typeof b.iris==="string"?b.iris:"#26202B");
    [1,-1].forEach(sd=>{const x=sd*ex,zz=sk[2]*Math.sqrt(Math.max(0.05,1-(x/sk[0])*(x/sk[0])-(ey/sk[1])*(ey/sk[1])));
      const n=new THREE.Vector3(x/(sk[0]*sk[0]),ey/(sk[1]*sk[1]),zz/(sk[2]*sk[2])).normalize(),P=new THREE.Vector3(x*r,ey*r,zz*r);
      const lay=(rad,wears,col,out,sc,dx,dy)=>{const q=P.clone().addScaledVector(n,out),m=part("head",ball(rad,14,10),wears,col,q.x+(dx||0),q.y+(dy||0),q.z,sc);m.quaternion.setFromUnitVectors(z0,n);return m;};
      lay(er,"eye",iris,-er*f*0.5,[1,1.06,f]);lay(er*0.76,"eye","#1E1A22",er*f*0.02,[1,1.1,f]);
      if(b.shine)lay(er*0.24,"shine","#FFFFFF",er*f*0.72,[1,1,0.4],-er*0.2,er*0.3);});}
  else{const ez=H.eye.z;[1,-1].forEach(sd=>{part("head",ball(er,10,8),"eye","rgb(38,32,43)",sd*r*ex,r*ey,r*ez);});}}
  /* his lower jaw, hung on its own joint under his muzzle, and the dark of his mouth lying on it: shut, both are inside
     his muzzle; they show when the joint drops (a howl) */
  part("jaw",ball(H.jaw.round,12,8),bw,paint.body,0,H.jaw.y,H.jaw.z,H.jaw.size);
  part("jaw",ball(H.mouth.round,10,6),"mouth","#3A1F2B",0,H.mouth.y,H.mouth.z,H.mouth.size);
  const earCol=lk.kind==="beagle"?paint.coat:b.ear==="up"?paint.coat:shadeHex(paint.coat,-0.25);
  [1,-1].forEach(sd=>{
    /* AN UPRIGHT EAR (mq-v281; the owner's confirmed goal of 2026-11-19): broad at the base and shorter than before, splayed
       out from the skull and turned so its open face looks forward and out, as a chihuahua carries them; from the side the near
       one shows its face and the far one its edge beside it, two ears where the old narrow pair read as one spike. With the
       look's ears set to mixed (EARKINDS, engine/engine.js), his left ear is folded over and hangs down beside his skull */
    /* THE INSIDE OF AN UPRIGHT EAR (mq-v282; the owner's word of 2026-11-20). A soft pink close to tan, lighter than the coat, in a
       shell set into the ear's open face, so the ear has an inside and a form */
    const inPink="#"+new THREE.Color(paint.coat).lerp(new THREE.Color("#F6D3C8"),0.7).getHexString();
    /* THE EAR'S SHAPE (mq-v282, after the owner's reference photographs of 2026-11-20). A real upright ear is a cupped leaf with a
       soft point, not a pyramid: a shell (the back half of a stretched sphere, both faces drawn) in the coat, tapered toward its
       tip, and inside it a smaller shell in the pink, so the cup shows its inside from the front and its back from behind. Its
       root ends inside his skull, so no underside of the cup shows past his head.
       A FOLDED EAR IS THE SAME EAR, BENT: one piece, never two (two pieces read as a part floating over his head). Above the
       fold line (EARFOLD of his head over the ear's middle) every point is carried round a short curve (EARCURL) and on, forward
       and down, by EARBEND in all, the pink inside bent with the coat, so the standing half runs into the hanging half without
       a seam and its tip hangs lowest in front. Where the ear's tip ends up is kept on it (userData.tip) for the checks */
    const shell=(col,w,h,d,lo,bend,fl)=>{const g=new THREE.SphereGeometry(r,14,bend?24:10,0,Math.PI,Math.PI*lo,Math.PI*(0.8-lo)),P=g.attributes.position,rest=new Float32Array(P.count*3);
      for(let k=0;k<P.count;k++){const t=(P.getY(k)/r+1)/2;   /* tapered toward the tip, then sized: the bend is made at its true size */
        rest[k*3]=P.getX(k)*(1-0.62*Math.pow(t,1.6))*w;rest[k*3+1]=P.getY(k)*h;rest[k*3+2]=P.getZ(k)*d;
        if(fl){const out=Math.max(0,P.getX(k)*Math.sign(fl)/r),lowr=Math.max(0,1-t/0.75),e=out*lowr*lowr*Math.abs(fl);rest[k*3]*=1+0.25*e;rest[k*3+1]-=r*h*0.9*e;}}   /* an ear whose outer edge runs down onto his skull (`flare`): toward its root its outer side is broader and lower, so its outer curve ends on the side of his head, not on top of it */
      const m=part("head",g,"ear",col,0,0,0);m.material.side=THREE.DoubleSide;m.userData.earRest=rest;m.userData.earR=r;
      earBend(m,bend?EARBEND:0);if(bend)m.userData.foldable=true;return m;};
    const EU=H.earUp,upEar=(x,y,bend)=>{const o=shell(earCol,EU.shell[0],EU.shell[1],EU.shell[2],0,bend,-sd*(EU.flare||0)),n=shell(inPink,EU.pink[0],EU.pink[1],EU.pink[2],EU.lip,bend,-sd*(EU.flare||0));
      const spl=EU.splay;[o,n].forEach((m,k)=>{m.position.set(sd*r*x,r*y,r*(k?EU.set:0));m.rotation.set(0,Math.PI+sd*EU.turn,-sd*spl);m.userData.upEar=true;});
      n.userData.inside=true;n.material.side=THREE.BackSide;   /* the pink only where the cup opens: its other face, behind the coat, is not drawn */
      if(bend)o.userData.fold=true;return o;};
    if(b.ear==="up")upEar(EU.x,EU.y,lk.ears==="mixed"&&sd<0);
    else{/* a drop ear: a long thin flap set low on the side of his skull, behind his eye, hanging past his jaw */
      /* hung from its root (mq-v285): a pivot where the flap meets his skull, so his ear can lift and turn from there as a dog's
         does with the small muscles at its base, and the flap swings below it */
      const ED=H.earDrop,root=new THREE.Object3D();root.position.set(sd*r*ED.root[0],r*ED.root[1],r*ED.root[2]);root.userData={earRoot:sd,restY:r*ED.root[1],r};J.head.add(root);
      const m=part("head",ball(r,14,10),"ear",earCol,0,-r*ED.hang,0,ED.size);J.head.remove(m);root.add(m);m.rotation.set(ED.lean[0],0,sd*ED.lean[1]);m.userData.dropEar=sd;coat(m,"ear",64,32);}});
  /* the legs: each from its top joint to its middle joint and on to the paw, in the body's paint, and the paw an oval under
     the paw joint, its sole on the ground (the joint's rest height under it) and a little ahead */
  /* A LEG IS NOT TWO CYLINDERS (mq-v316; the owner's confirmed goal of 2026-12-03; DOGLEGSHAPE): for a build on a dog's own leg bones (`fore`), each part of a leg tapers into the next,
     thick where it leaves his body and fine at his pastern, with no step at a joint. Every other build keeps the plain round parts */
  const Yup=new THREE.Vector3(0,1,0),LS=DOGLEGSHAPE,limbGeo=(L,ra,rb,za,zb)=>{const h=Math.max(0.001,L)/2,g=new THREE.CapsuleGeometry(1,2*h,6,14),ps=g.attributes.position,z0=za||1,z1=zb||1;   /* za, zb: how much deeper front to back than across it is, at its start and its end (a thigh is broad and flat) */
      for(let i=0;i<ps.count;i++){const y=ps.getY(i),t=Math.max(0,Math.min(1,(y+h)/(2*h))),r=ra+(rb-ra)*t;ps.setXYZ(i,ps.getX(i)*r,y>h?h+(y-h)*rb:y<-h?-h+(y+h)*ra:y,ps.getZ(i)*r*(z0+(z1-z0)*t));}
      ps.needsUpdate=true;g.computeVertexNormals();return g;},
    limb=(j,d,L,ra,rb,za,zb)=>{const m=part(j,limbGeo(L,ra,rb,za,zb),bw,paint.body,d.x*L/2,d.y*L/2,d.z*L/2);m.quaternion.setFromUnitVectors(Yup,d);return m;};
  skel.legs.forEach(([hp,kn,an,,mid])=>{const shaped=!!b.fore&&!!mid&&!!J[mid];
    /* HIS THIGH IS ONE PIECE WITH HIS LEG (the owner's confirmed goal of 2026-12-03: no muscle bulges out of him): his upper hind leg is broad front to back where it leaves his body and narrows to his knee
       (`ham`), and is no rounder across than his trunk hides, so there is no separate muscle to stand proud and no edge against his rump */
    if(shaped){const v=at(kn),fl=/^fore/.test(hp),ra=Lm.leg*LS.top[fl?0:1],rb=Lm.shin*(fl?LS.elbow:LS.knee),za=fl?1:LS.ham[0],zb=fl?1:LS.ham[1];limb(hp,v.clone().normalize(),v.length(),ra,rb,za,zb).userData.legTop={L:v.length(),ra,rb,za,zb,fore:fl};}
    else span(hp,at(kn),Lm.leg,bw,paint.body,Lm.leg*0.5);
    if(mid&&J[mid]){/* a leg with a joint between its middle joint and its paw (a dog's hock): its lower leg is two parts, one hung
        on each joint, that lie together exactly where the one part lay: the same round, the same ends, the upper one ending in
        a round at his hock and the lower one starting in the same round, so standing straight he is as he was, and his foot
        turns at his hock where a pose turns it */
      const a=at(mid),c=at(an),h=a.length(),L=h+c.length(),rr=Lm.shin,ov=Lm.shin*0.3,cyl=Math.max(0.001,L+2*ov-2*rr),o0=(L-cyl)/2,o1=(L+cyl)/2,
        e=Math.max(o0,Math.min(o1,h)),u=a.clone().normalize(),w=c.clone().normalize(),
        pill=(j,d,s0,s1)=>{const m=part(j,new THREE.CapsuleGeometry(rr,Math.max(0.001,s1-s0),4,12),bw,paint.body,d.x*(s0+s1)/2,d.y*(s0+s1)/2,d.z*(s0+s1)/2);
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);return m;};
      if(shaped){limb(kn,u,h,Lm.shin*LS.knee,Lm.shin*LS.mid);limb(mid,w,c.length(),Lm.shin*LS.mid,Lm.shin*LS.paw);
        /* HIS THIGH'S MUSCLE (mq-v316): standing and walking, the muscle of his thigh shows on the side of his rump as his shoulder's does at the front: an egg along his thigh, a little behind and outside it.
           A pose that shows his haunch (sitting, lying) puts it away, so he never wears both */
        if(/^hind/.test(hp)&&LS.thigh){const f=at(kn).length(),rb=Lm.barrel,[ta,tl,td,ts,tx,tb,tt,tu]=LS.thigh,sdx=at(hp).x<0?-1:1,g=new THREE.SphereGeometry(1,18,14),ps=g.attributes.position;
          /* fine at its top, so it comes out of his rump with no edge; fullest a third of the way down; narrowing from there to his knee (`thigh`'s last two numbers: how much it narrows downward, and upward) */
          for(let i=0;i<ps.count;i++){const t=(1-ps.getY(i))/2,k=(1-tt*Math.pow(Math.max(0,t-0.35)/0.65,1.3))*(1-tu*Math.pow(Math.max(0,0.35-t)/0.35,1.5));ps.setX(i,ps.getX(i)*k);ps.setZ(i,ps.getZ(i)*k);}ps.needsUpdate=true;g.computeVertexNormals();
          const m=part(hp,g,bw,paint.body,sdx*rb*tx,-f*ts,-rb*tb,[rb*ta,f*tl,rb*td]);m.userData.thigh=true;coat(m,"barrel",64,64);}}
      else{pill(kn,u,o0,e);pill(mid,w,e-h,o1-h);}
      /* HIS HAUNCH (mq-v311; the skeleton's second step, sitting): the muscle of his thigh, an egg along it from his hip to his
         knee, wider at his hip. Standing it would lie inside his barrel, so it is not shown; a pose that folds his leg out
         beside him (dogHindSit) shows it. Its size is the table's (DOGSITLEG.haunch, in barrel radii) */
      if(/^hind/.test(hp)){const f=at(kn).length(),[ha,hd,hw]=DOGSITLEG.haunch,rb=Lm.barrel,m=part(hp,ball(1,16,12),bw,paint.body,0,-f*DOGSITLEG.seat,rb*hd*DOGSITLEG.lift,[rb*hw,rb*ha,rb*hd]);m.userData.haunch=true;
        {const k=at(kn),a=Math.atan2(k.z,-k.y);if(a){const y=m.position.y,z=m.position.z;m.position.set(m.position.x,y*Math.cos(a)+z*Math.sin(a),-y*Math.sin(a)+z*Math.cos(a));m.rotation.x-=a;}}   /* on a thigh that stands angled at rest (DOGHIND), the haunch lies along it */m.visible=false;coat(m,"barrel",64,64);}}   /* his haunch wears his trunk's own markings, so a marked coat runs on over his thigh */
    else span(kn,at(an),Lm.shin,bw,paint.body,Lm.shin*0.3);
    /* HIS SHOULDER (mq-v316): the muscle over his shoulder blade, an egg lying on the side of his ribs from under his withers down and forward to
       his shoulder joint, on his chest so it stays with his trunk */
    if(/^fore/.test(hp)&&b.fore&&!LS.blend){const F=b.fore===true?DOGFORE:Object.assign({},DOGFORE,b.fore),rb=Lm.barrel,[ba,bl,bd,bh]=F.blade,p1=at(hp),p0=new THREE.Vector3(p1.x*0.92,rb*bh,-rb*0.25),v=p1.clone().sub(p0),
        m=part("chest",ball(1,14,10),bw,paint.body,(p0.x+p1.x)/2,(p0.y+p1.y)/2,(p0.z+p1.z)/2,[rb*ba,v.length()/2+rb*bl,rb*bd]);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());m.userData.shoulder=true;coat(m,"barrel",64,64);}
    const rest=skel.joints.hips[2]+skel.joints[hp][2]+skel.joints[kn][2]+legDrop(skel,kn,an);
    /* his paw (DOGPAW, dogPawGeo): low, longer than wide, its toes at the front; it stands on the ground under its joint as
       the round one did, and a hind paw is a little smaller than a fore paw */
    {const PW=b.fore?DOGPAWREAL:DOGPAW,pr=Math.max(rest,0.01),pk=/^fore/.test(hp)?1:PW.hind,ph=b.fore?Math.min(pr*PW.tall,PAWLOW*Lm.paw*pk):pr*PW.tall;   /* a dog on his own leg bones stands on a real paw's shape (DOGPAWREAL) */
      part(an,dogPawGeo(PW),bw,paint.body,0,ph-pr,Lm.paw*PW.ahead,[Lm.paw*pk,ph,Lm.paw*PW.long*pk]);}});
  /* the tail in two parts and its tip: the beagle's sickle carried up ("up"), the lab's otter tail carried out behind
     ("out"), the chi's thin tail curled over ("curl"). In the coat; the tip is the breed's (DOGPART paints the beagle's white) */
  {const t1=J.tail_1,t2=J.tail_2;
    if(b.tail==="out"){t1.rotation.x=-0.62;t2.rotation.x=0.25;}
    if(b.tail==="bob"&&b.fore){t1.rotation.x=-0.8;}   /* a bobbed tail is a short blunt stub lying back off his rump, not a spike standing on it (mq-v316; the owner's confirmed goal of 2026-12-03 on the office dog's tail) */
    if(b.tail==="curl"){t1.rotation.x=0.1;t2.rotation.x=0.9;}
    t1.userData.rest=t1.rotation.x;t2.userData.rest=t2.rotation.x;
    /* A TAIL TAPERS (mq-v264): thick where it leaves his rump, thinner at each joint, and ending in a point, not a rod with
       a ball on it. Each stretch is a cone cut short (DOGTAIL: its thickness at the root, the middle joint, where the tip
       begins and the very end, against the breed's own tail), rounded at each joint so a bend stays whole; the last
       half of its second stretch is the tip, a part of its own on the tip's joint, which the beagle wears white */
    const tr=Lm.tail*(b.tail==="out"?1.15:b.tail==="curl"?0.75:b.tail==="bob"?3.22:1),[k0,k1,k2,k3]=Array.isArray(b.tailShape)&&b.tailShape.length===4?b.tailShape:DOGTAIL;   /* a bob is short and thick (mq-v295); its factor went from 1.6 to 3.22 when the tails got thinner (mq-v312), so the office dog's bob is as thick as it was */
    const taper=(j,v,r0,r1,wears)=>{const L=v.length(),m=part(j,new THREE.CylinderGeometry(r1,r0,L,12,1),wears,paint.coat,v.x/2,v.y/2,v.z/2);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());return m;};
    const v1=at("tail_2"),v2=at("tail_tip"),cut=v2.clone().multiplyScalar(0.45);t1.userData.round=[tr*k0,tr*k1,tr*k2,tr*k3,0.45];   /* how thick it is at its root, its joint, where its tip begins and its end, and where along its second stretch the tip begins: what his tail laid on a curve is made to (dogTailLay) */
    part("tail_1",ball(tr*k0,10,8),"tail",paint.coat,0,0,0);taper("tail_1",v1,tr*k0,tr*k1,"tail");
    part("tail_2",ball(tr*k1,10,8),"tail",paint.coat,0,0,0);taper("tail_2",cut,tr*k1,tr*k2,"tail");
    {const back=cut.clone().sub(v2),m=part("tail_tip",new THREE.CylinderGeometry(tr*k2,tr*k3,back.length(),12,1),"tip",paint.coat,back.x/2,back.y/2,back.z/2);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),back.clone().normalize());}
    part("tail_tip",ball(tr*k3,8,6),"tip",paint.coat,0,0,0);}
  /* his shadow on the ground, as his card paints one under him: an oval as long as he is, which does not move with the walk */
  {const sh=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.15,depthWrite:false}));
    sh.rotation.x=-Math.PI/2;sh.position.set(0,0.006,at("hips").z+at("spine").z);sh.scale.set(Lm.barrel*1.25*(typeof b.wide==="number"&&b.wide>0?b.wide/1.02:1),M.barrelLen*0.62,1);sh.userData={shadow:true};root.add(sh);}
  /* his note, as his card sings it: a small card of its own over his head, shown only while he howls (dogHold) */
  {const c=document.createElement("canvas");c.width=c.height=32;const g=c.getContext("2d");g.fillStyle="#8B6FC8";g.font="26px serif";g.textAlign="center";g.textBaseline="middle";g.fillText("♪",16,17);
    const tx=new THREE.CanvasTexture(c);tx.magFilter=THREE.NearestFilter;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
    sp.scale.setScalar(r*1.65*(b.fore&&typeof b.head==="number"&&isFinite(b.head)&&b.head>0?1/b.head:1));   /* a note is his card's, not his head's: a build with a real dog's smaller head (mq-v316) sings one as big as a whole head's would be, or it is a quarter the size */
    sp.visible=false;sp.userData={note:true};root.add(sp);root.userData.note=sp;}
  /* his hearts (mq-v278), as his card shows them: one while he is happy, three rising while he shows his love (dogMore) */
  {const c=document.createElement("canvas");c.width=c.height=32;const g=c.getContext("2d");g.fillStyle="#C4586B";g.font="24px serif";g.textAlign="center";g.textBaseline="middle";g.fillText("\u2764",16,17);
    const tx=new THREE.CanvasTexture(c);tx.magFilter=THREE.NearestFilter;root.userData.hearts=[0,1,2].map(()=>{
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));sp.scale.setScalar(r*1.2);sp.visible=false;sp.userData={heart:true};root.add(sp);return sp;});}
  /* his thought bubble (mq-v279): a small white cloud with a bone in it, a picture and no words, shown while he stands
     facing away, thinking of something of his own (dogAway) */
  {const c=document.createElement("canvas");c.width=64;c.height=48;const g=c.getContext("2d");
    g.fillStyle="#FFFFFF";g.strokeStyle="#5A5560";g.lineWidth=2;
    g.beginPath();g.ellipse(34,20,26,16,0,0,7);g.fill();g.stroke();
    g.beginPath();g.arc(12,40,4,0,7);g.fill();g.stroke();g.beginPath();g.arc(5,46,2,0,7);g.fill();
    if(CATK.has(lk.kind)){   /* a cat thinks of a fish (mq-v296): a small blue fish, its tail to the left, an eye */
      g.fillStyle="#6FA8DC";g.strokeStyle="#2F5D8A";g.beginPath();g.ellipse(36,20,11,6,0,0,7);g.fill();g.stroke();
      g.beginPath();g.moveTo(26,20);g.lineTo(18,14);g.lineTo(18,26);g.closePath();g.fill();g.stroke();
      g.fillStyle="#26202B";g.beginPath();g.arc(42,18.5,1.5,0,7);g.fill();}
    else{g.fillStyle="#E9DDC4";g.strokeStyle="#8A7A5C";g.fillRect(24,17,20,6);g.strokeRect(24,17,20,6);
    [[24,17],[24,23],[44,17],[44,23]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,4,0,7);g.fill();g.stroke();});}
    const tx=new THREE.CanvasTexture(c);tx.magFilter=THREE.NearestFilter;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
    sp.scale.set(r*3.2,r*2.4,1);sp.visible=false;sp.userData={bubble:true};root.add(sp);root.userData.bubble=sp;}
  /* the dirt he throws up digging (mq-v278): three crumbs in the card's earth colour, flying back from his fore paws (dogMore) */
  root.userData.dirt=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(r*0.42,r*0.42,r*0.42),new THREE.MeshLambertMaterial({color:new THREE.Color("#6E5638")}));
    m.visible=false;m.userData={dirt:true};root.add(m);return m;});
  if(typeof DOGPART[lk.kind]==="function")DOGPART[lk.kind](M);
  else if(typeof CATPART[lk.kind]==="function")CATPART[lk.kind](M);   /* a cat's own (CATPART) */
  /* HIS BODY'S SKIN RUNS OVER THE TOPS OF HIS LEGS (mq-v316; the owner's confirmed goals of 2026-12-03: no muscle standing out of him, no gap where his
     rump ends and his hind leg begins, his chest smooth where his fore leg meets it; DOGLEGSHAPE.blend). Two round parts that cross always leave an edge
     between them, however each is shaped. So his trunk's own skin (his barrel and his chest) is laid once, as he is made, over the top of each leg: every
     point of it is moved straight out from the middle of his trunk to where his trunk and the leg's top, taken as one body with the hollow between them
     filled, end. Far from a leg not a point moves; beside one the skin swells over it with no edge; his leg comes out of it lower down. The leg turns in
     its joint under that skin as it walks. `blend`: how far the hollow is filled (of his barrel's round), the share of his upper hind leg and of his
     upper arm the skin takes in, how far it lies off the leg itself (of the leg's round there), the furthest a point of it goes out (of his barrel's round), how many times each point is eased toward its neighbours, and how far the hollow is filled at the top of his upper arm and his breast, and toward his elbow (far less there, so his fore leg keeps a line where it meets his chest), and how far under his fore leg the skin goes below its top (of the leg's round) */
  if(b.fore&&DOGLEGSHAPE.blend){root.updateWorldMatrix(true,true);const V=THREE.Vector3,[bk,bh,bf,bl,bc,bs,bkf,bkl,blf0]=DOGLEGSHAPE.blend,blf=typeof blf0==="number"?blf0:bl,k=bk*Lm.barrel,kf=(typeof bkf==="number"?bkf:bk)*Lm.barrel,kl=(typeof bkl==="number"?bkl:typeof bkf==="number"?bkf:bk)*Lm.barrel,T=1.8*Lm.barrel,tops=[];
    root.traverse(o=>{if(o.isMesh&&o.userData.legTop){const inv=new THREE.Matrix4().copy(o.matrixWorld).invert(),wp=o.getWorldPosition(new V());tops.push([inv,o.userData.legTop,new V(wp.x>0?-1:1,0,0).transformDirection(inv),o.matrixWorld,wp.x>0?-1:1]);}});   /* each leg's top, and which way his middle lies from it */
    /* HIS BREAST (the owner's confirmed goal of 2026-12-03: a little definition between his two front legs): his breastbone and the muscle over it, a
       tapering round from between his shoulder joints down and back to between his elbows, standing a little ahead of his chest. It is one more
       shape the skin is laid over, so it rises out of his chest with no edge. `breast`: its round at its top and at its foot, how far ahead of his
       shoulder joints its top stands and how far above them, how far ahead of his elbows its foot would be (all of his barrel's round), and the share of that way down it goes */
    const more=[],x2=new V();
    if(Array.isArray(DOGLEGSHAPE.breast)&&J.fore_l&&J.fore_r&&J.elbow_l&&J.elbow_r){const[r0,r1,ah,up,ft,dn]=DOGLEGSHAPE.breast,rb=Lm.barrel,w=n=>J[n].getWorldPosition(new V()),
        a=w("fore_l").add(w("fore_r")).multiplyScalar(0.5),e=w("elbow_l").add(w("elbow_r")).multiplyScalar(0.5);a.x=0;e.x=0;a.z+=ah*rb;a.y+=up*rb;e.z+=ft*rb;if(typeof dn==="number")e.sub(a).multiplyScalar(dn).add(a);more.push([a,e,r0*rb,r1*rb]);}
    /* THE LINE WHERE HIS FRONT LEG MEETS HIS CHEST (the owner's confirmed goal of 2026-12-03, along the line he drew). A dog's upper arm does not
       stop at his chest's underside: it runs on up and forward under his skin to the point of his shoulder, beside his breast. So one more shape is
       laid under the skin at each front leg: a tapering round from part-way down his upper arm up, forward and a little toward his middle. On its
       outer side it runs into his chest with no edge; on the side facing his breast it is joined with very little fill, and that edge is the line.
       `arm`: its round at its foot (of the leg's round there) and at its top (of his barrel's round), the share of the way down his upper arm its foot
       is, how far forward of, above and toward his middle from his shoulder joint its top is, and the fill on the side facing his breast (all of his barrel's round) */
    const arms=[];if(Array.isArray(DOGLEGSHAPE.arm)){const[r0,r1,f0,ah,up,inw,ak]=DOGLEGSHAPE.arm,rb=Lm.barrel;
      for(const[,t,,mw,sx]of tops)if(t.fore){const a=new V(0,-t.L/2+f0*t.L,0).applyMatrix4(mw),e=new V(0,-t.L/2,0).applyMatrix4(mw);e.x+=sx*inw*rb;e.y+=up*rb;e.z+=ah*rb;arms.push([a,e,(t.ra+(t.rb-t.ra)*f0)*r0,r1*rb,sx,ak*rb]);}}
    /* how far out a point is from each shape the skin is laid over. Over a leg's very top (his shoulder's point, his hip) the skin lies a little
       outside the leg, so its round end never shows through; further down it goes under the leg, and at a fore leg well under it, so the leg comes
       out of his chest along one clean line (two surfaces that lie almost in one place cut each other raggedly). Each fore leg is joined to his
       chest with its own fill, full over the top of his upper arm and far less toward his elbow, and the two are taken the same way, so his
       left and his right come out alike */
    const q=new V(),topAt=(p,inv,t,md)=>{q.copy(p).applyMatrix4(inv);const h=t.L/2,g=(q.y+h)/t.L,f=Math.max(0,Math.min(t.fore?bf:bh,g));let lf=f<0.3?0.05+(bl-0.05)*f/0.3:bl;
          if(t.fore){const rr=Math.sqrt(q.x*q.x+q.z*q.z)||1,cm=(q.x*md.x+q.z*md.z)/rr,a=Math.max(0,Math.min(1,(cm+0.3)/0.9)),b2=Math.max(0,Math.min(1,(f-0.04)/0.22)),w=a*a*(3-2*a)*b2*b2*(3-2*b2);lf+=(blf-lf)*w;}   /* on the side of his fore leg that faces his breast, and its front, the skin goes well under the leg from a little below its top: that is the line where his leg meets his chest */
          const 
          r=(t.ra+(t.rb-t.ra)*f)*(1+lf),zs=t.za+(t.zb-t.za)*f,dy=q.y-(-h+f*t.L);return[Math.sqrt(q.x*q.x+q.z*q.z/(zs*zs)+dy*dy)-r,g];},
      skinAt=(t,p)=>{let v=t,dh=Infinity;for(const[inv,tp,md]of tops)if(!tp.fore)dh=Math.min(dh,topAt(p,inv,tp,md)[0]);v=both(v,dh,k);
        for(const[a,e,r0,r1]of more){const u=q.copy(e).sub(a),f=Math.max(0,Math.min(1,x2.copy(p).sub(a).dot(u)/Math.max(u.lengthSq(),1e-12)));v=both(v,x2.copy(a).addScaledVector(u,f).distanceTo(p)-(r0+(r1-r0)*f),kf);}
        let best=v;for(const[inv,tp,md]of tops)if(tp.fore){const[d,g]=topAt(p,inv,tp,md),c=Math.max(0,Math.min(1,g/0.55)),e=c*c*(3-2*c);best=Math.min(best,both(v,d,kf+(kl-kf)*e));}
        for(const[a,e,r0,r1,sx,ka]of arms){const u=q.copy(e).sub(a),f=Math.max(0,Math.min(1,x2.copy(p).sub(a).dot(u)/Math.max(u.lengthSq(),1e-12)));x2.copy(a).addScaledVector(u,f).sub(p);const l=x2.length()||1,cm=-x2.x*sx/l,c=Math.max(0,Math.min(1,(cm+0.1)/0.7)),w=c*c*(3-2*c);
          best=Math.min(best,both(v,l-(r0+(r1-r0)*f),kf+(ka-kf)*w));}return best;},
      both=(a,c,k)=>{const h=Math.max(k-Math.abs(a-c),0)/k;return Math.min(a,c)-h*h*k/4;},pw=new V(),ow=new V(),n=new V(),x=new V();
    root.traverse(m=>{if(!m.isMesh||(m.userData.trunk!=="barrel"&&m.userData.trunk!=="chest"))return;m.material.polygonOffset=true;m.material.polygonOffsetFactor=m.material.polygonOffsetUnits=SKINOFF;const under=m.userData.trunk==="barrel"?0.03*Lm.barrel:0;   /* his barrel's skin and his chest's are both laid over his front legs and his breast; laid in one place they would cut each other into specks, so his barrel's lies a hair under his chest's */const ps=m.geometry.attributes.position,inv=new THREE.Matrix4().copy(m.matrixWorld).invert(),ax=m.userData.axis||0;
      /* how far each point goes out; then no point further than `blend`'s reach, and each eased toward its neighbours', so where a line out from his
         middle just misses a leg the skin comes down to his trunk as a slope, not as a torn edge. Points that lie in one place (the seam of a round part) go as one */
      const id=new Int32Array(ps.count),seen=new Map(),out=[];for(let i=0;i<ps.count;i++){const key=Math.round(ps.getX(i)*1e5)+"|"+Math.round(ps.getY(i)*1e5)+"|"+Math.round(ps.getZ(i)*1e5);if(!seen.has(key)){seen.set(key,out.length);out.push(0);}id[i]=seen.get(key);}
      for(let i=0;i<ps.count;i++){pw.fromBufferAttribute(ps,i);ow.set(0,Math.max(-ax,Math.min(ax,pw.y)),0).applyMatrix4(m.matrixWorld);pw.applyMatrix4(m.matrixWorld);n.copy(pw).sub(ow);if(n.lengthSq()<1e-12)continue;n.normalize();
        const f=t=>skinAt(t,x.copy(pw).addScaledVector(n,t));
        let hi=T,lo=0;const N=36;if(f(T)>0){let found=false;for(let j=N-1;j>=0;j--){const t=T*j/N;if(f(t)<=0){lo=t;hi=T*(j+1)/N;found=true;break;}}if(!found)continue;for(let j=0;j<18;j++){const md=(lo+hi)/2;if(f(md)<=0)lo=md;else hi=md;}}else lo=T;
        out[id[i]]=Math.max(out[id[i]],Math.min(lo,bc*Lm.barrel));}
      {const ix=m.geometry.index,nb=out.map(()=>new Set());if(ix)for(let i=0;i<ix.count;i+=3){const a=id[ix.getX(i)],c=id[ix.getX(i+1)],e=id[ix.getX(i+2)];if(a!==c){nb[a].add(c);nb[c].add(a);}if(c!==e){nb[c].add(e);nb[e].add(c);}if(a!==e){nb[a].add(e);nb[e].add(a);}}
        for(let pass=0;pass<bs;pass++){const was=out.slice();for(let i=0;i<out.length;i++){if(!nb[i].size)continue;let sum=0;nb[i].forEach(j=>{sum+=was[j];});out[i]=(was[i]+sum/nb[i].size)/2;}}}
      for(let i=0;i<ps.count;i++){const t=out[id[i]]-under;if(!(t>1e-7))continue;pw.fromBufferAttribute(ps,i);ow.set(0,Math.max(-ax,Math.min(ax,pw.y)),0).applyMatrix4(m.matrixWorld);pw.applyMatrix4(m.matrixWorld);n.copy(pw).sub(ow);if(n.lengthSq()<1e-12)continue;n.normalize();
        pw.addScaledVector(n,t).applyMatrix4(inv);ps.setXYZ(i,pw.x,pw.y,pw.z);}
      ps.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox();});}
  root.userData.joints=J;root.userData.skel=skel;root.userData.look=lk;return root;}
/* EACH BREED'S COAT, PAINTED (mq-v263): the markings that lie in his fur, by his kind and by the part they lie on. Each is
   a list of [name, painter], painted in order on a small canvas already filled with that part's own colour; dogMake wraps the
   part in it and writes the names on the part (userData.marks). A marking is paint: nothing here stands proud of his body. The beagle's are his card's (drawBeagle): the lemon saddle over
   his back with the white freckles across it, the lemon crown with the white heart on it, its point to his nose, and the
   freckles on his ear. The lab's card and the chi's are all coat, so they paint nothing.
     · barrel: across the sheet is round him, the middle the top of his back; down the sheet is from his chest to his tail;
     · skull: across is from his chin (0) by his nose (1/4) over his crown (1/2) to his nape (3/4); down is from ear to ear;
     · muzzle: across is round it, his nose a quarter along; down is from its top to his chin;
     · ear: across is round the flap, the middle and the two edges its outer faces; down is from its root to its end */
const DOGCOAT={
  beagle:{
    barrel:[
      /* one blanket of lemon, laid over his back from his shoulders to the root of his tail and half way down his sides,
         its edge uneven as a coat's is and soft, the hairs of the two colours lying into each other */
      ["saddle",(g,w,h,paint)=>{const blob=(k,a)=>{g.globalAlpha=a;g.fillStyle=paint.coat;g.beginPath();
          for(let i=0;i<=48;i++){const t=i/48*Math.PI*2,rx=w*(0.2+0.012*Math.sin(2*t+0.6))*k,ry=h*(0.28+0.014*Math.cos(3*t+1))*k;
            const x=w/2+rx*Math.cos(t),y=h*0.55+ry*Math.sin(t);i?g.lineTo(x,y):g.moveTo(x,y);}
          g.closePath();g.fill();};
        blob(1.06,0.45);blob(1,1);}],
      /* the white freckles across it: the card's four down one side of him, and four of their own down the other */
      ["freckles",(g,w,h,paint)=>{g.fillStyle=paint.body;
        [[0.4,0.7,0.3],[0.38,0.36,1.1],[0.45,0.53,2],[0.36,0.5,0.7],[0.6,0.66,2.4],[0.62,0.4,0.2],[0.55,0.47,1.5],[0.64,0.56,0.9]]
          .forEach(([u,v,a])=>{g.beginPath();g.ellipse(u*w,v*h,w*0.0145,h*0.02,a,0,7);g.fill();});}]],
    skull:[
      /* the lemon of his head: over the top of his skull and down his nape, ear to ear, and forward on either side round
         his eyes and over his cheeks, its edge soft; between his eyes it stops higher, and his muzzle and throat are white */
      ["crown",(g,w,h,paint)=>{const cap=(d,a)=>{const xs=w*(0.2-d),xm=w*(0.345-d);g.globalAlpha=a;g.fillStyle=paint.coat;g.beginPath();g.moveTo(w*0.9,0);g.lineTo(xs,0);
          g.bezierCurveTo(xs,h*0.34,xm,h*0.36,xm,h/2);g.bezierCurveTo(xm,h*0.64,xs,h*0.66,xs,h);g.lineTo(w*0.9,h);g.closePath();g.fill();};
        cap(0.02,0.4);cap(0,1);}],
      /* the white heart on it, canon: its point to his nose, the two bumps back on either side */
      ["heart",(g,w,h,paint)=>{g.translate(w*0.46,h/2);g.rotate(Math.PI/2);const s=h*0.135;g.fillStyle=paint.body;
        g.beginPath();g.moveTo(0,s*1.15);g.bezierCurveTo(-s*0.35,s*0.7,-s*1.2,s*0.25,-s*1.2,-s*0.35);g.bezierCurveTo(-s*1.2,-s*1.05,-s*0.25,-s*1.1,0,-s*0.45);
        g.bezierCurveTo(s*0.25,-s*1.1,s*1.2,-s*1.05,s*1.2,-s*0.35);g.bezierCurveTo(s*1.2,s*0.25,s*0.35,s*0.7,0,s*1.15);g.closePath();g.fill();}]],
    muzzle:[
      /* the freckles on his muzzle: small flecks of his lemon on the white, on either side over his lip. Across the sheet
         is round his muzzle (his nose a quarter along, his two sides at the start and the middle), down it from top to chin */
      ["freckles",(g,w,h,paint)=>{g.fillStyle=paint.coat;
        [[0.09,0.36,0.4],[0.15,0.46,1.3],[0.06,0.52,2.2],[0.41,0.36,2.6],[0.35,0.47,0.9],[0.44,0.53,1.7]].forEach(([u,v,a])=>{g.beginPath();g.ellipse(u*w,v*h,w*0.022,h*0.05,a,0,7);g.fill();});}]],
    /* the same freckles on a muzzle with a straight part (mq-v316): that muzzle's sheet runs round it, its top at the middle and its two sides at a quarter
       and three quarters, and along it from his nose (the sheet's top edge) back to his skull */
    muzzleLong:[["freckles",(g,w,h,paint)=>{g.fillStyle=paint.coat;
        [[0.2,0.3,0.4],[0.27,0.44,1.3],[0.31,0.27,2.2],[0.8,0.3,2.6],[0.73,0.44,0.9],[0.69,0.27,1.7]].forEach(([u,v,a])=>{g.beginPath();g.ellipse(u*w,v*h,w*0.022,h*0.07,a,0,7);g.fill();});}]],
    ear:[
      /* the two white freckles on his ear, as the card's, on the face of the flap that shows */
      ["freckles",(g,w,h,paint)=>{g.fillStyle=paint.body;[[0.5,0.32],[0.54,0.66],[0.0,0.32],[0.04,0.66],[1,0.32]].forEach(([u,v])=>{g.beginPath();g.ellipse(u*w,v*h,w*0.035,h*0.05,0.4,0,7);g.fill();});}]]},
  lab:{},
  chi:{},
  /* the aussie's, his card's (drawAussie, mq-v295): his two darker grey patches over his back and side, and a white chest at
     the front of his barrel, under it; his head a darker grey than his body; his muzzle white, the tan of his cheek behind it */
  aussie:{
    barrel:[
      ["patches",(g,w,h)=>{g.fillStyle="#4C4F58";[[0.4,0.6,0.11,0.13],[0.7,0.38,0.09,0.1],[0.63,0.7,0.07,0.08],[0.3,0.33,0.06,0.07]].forEach(([u,v,a,b])=>{g.beginPath();g.ellipse(u*w,v*h,a*w,b*h,0,0,7);g.fill();});}],
      ["chest",(g,w,h)=>{g.fillStyle="#EDEDE8";g.fillRect(0,0,w*0.2,h*0.3);g.fillRect(w*0.8,0,w*0.2,h*0.3);}]],
    skull:[["head",(g,w,h)=>{g.fillStyle="#6E7280";g.fillRect(0,0,w,h);}]],
    muzzle:[["muzzle",(g,w,h)=>{g.fillStyle="#EDEDE8";g.fillRect(0,0,w,h);g.fillStyle="#B5773A";
      [[0.04,0.7],[0.46,0.7]].forEach(([u,v])=>{g.beginPath();g.ellipse(u*w,v*h,w*0.06,h*0.22,0,0,7);g.fill();});}]],
    muzzleLong:[["muzzle",(g,w,h)=>{g.fillStyle="#EDEDE8";g.fillRect(0,0,w,h);g.fillStyle="#B5773A";
      [[0.22,0.56],[0.78,0.56]].forEach(([u,v])=>{g.beginPath();g.ellipse(u*w,v*h,w*0.07,h*0.2,0,0,7);g.fill();});}]]}};   /* the same tan of his cheek on a muzzle with a straight part (its sheet: see the beagle's muzzleLong) */
/* EACH BREED'S OWN PARTS, by its kind: handed what the maker knows, it changes or hangs what makes this breed this breed
   and is not paint (his paint is DOGCOAT's). The beagle's is the white tip of his tail, canon */
const DOGPART={
  beagle(M){const{J,paint}=M,white=paint.body;
    J.tail_tip.children.forEach(o=>{if(o.isMesh&&o.userData.wears==="tip"){o.userData.base=new THREE.Color(white);o.material.color.set(white);}});},
  lab(M){},
  chi(M){},
  /* the aussie's (mq-v295): his legs and his upright ears his card's darker grey, his chest white, as on his card */
  aussie(M){const{J}=M,tint=(o,c)=>{o.userData.base=new THREE.Color(c);o.material.color.set(c);},leg=/^(hind|knee|hock|hpaw|fore|elbow|wrist|fpaw)_/;
    Object.keys(J).forEach(n=>{if(!leg.test(n))return;J[n].children.forEach(o=>{if(o.isMesh&&!o.userData.haunch&&!o.userData.thigh)tint(o,"#4C4F58");});});   /* his haunch is his body's grey: his thigh wears his coat, his legs below it their darker grey */
    J.head.children.forEach(o=>{if(o.isMesh&&o.userData.wears==="ear"&&!o.userData.inside)tint(o,"#4C4F58");});
    J.chest.children.forEach(o=>{if(o.isMesh&&o.userData.trunk==="chest")tint(o,"#EDEDE8");});}};
/* THE CAT'S COAT AND PARTS (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats), from its card (drawGato): the two darker bars across its back, behind its middle, in the
   card's bar colour; its muzzle pale; its nose the card's small pink; the rest of it, head, ears and tail, all its coat */
/* A CAT'S MOUTH, BY NAME (round two; the owner's word of 2026-11-24): each shape is drawn on the muzzle's sheet from under the
   nose, the sheet's front a quarter of the way along (x). One shape today, the upturned one; another (a downturned mouth, say)
   is one more row here and a coat or a record naming it (mouthShape), with no rebuild */
const CATMOUTH="smile";
const CATMOUTHS=Object.freeze({
  smile(g,x,w,h){g.beginPath();g.moveTo(x,h*0.3);g.lineTo(x,h*0.5);g.stroke();
    [-1,1].forEach(sd=>{g.beginPath();g.moveTo(x,h*0.5);g.bezierCurveTo(x+sd*w*0.012,h*0.55,x+sd*w*0.052,h*0.565,x+sd*w*0.072,h*0.52);g.stroke();});}});
const CATCOATSHEET={
  gato:{
    /* the card's bars stand at 0.52 and 0.8 of its body from its front, each 0.14 of it wide, and run nearly down its sides */
    barrel:[["bars",(g,w,h,paint)=>{const C=paint.cat;if(C&&!C.bar)return;g.fillStyle=paint.bar||"#6E7278";[0.52,0.8].forEach(v=>{g.fillRect(w*0.12,h*(v-0.07),w*0.76,h*0.14);});}],
      ["patches",(g,w,h,paint)=>{const C=paint.cat;if(!C)return;(C.patches||[]).forEach(([c,u,v,s])=>{g.fillStyle=c;g.beginPath();g.ellipse(w*u,h*v,w*s,h*s*1.2,0,0,7);g.fill();});
        if(C.belly){g.fillStyle=C.belly;g.fillRect(0,h*0,w*0.32,h);}}]],
    skull:[["face",(g,w,h,paint)=>{const C=paint.cat;if(!C)return;
      if(C.headPatch){g.fillStyle=C.headPatch;g.beginPath();g.ellipse(w*0.55,h*0.25,w*0.2,h*0.3,0,0,7);g.fill();}
      (C.headPatches||[]).forEach(([c,u,v,su,sv])=>{g.fillStyle=c;g.beginPath();g.ellipse(w*u,h*v,w*su,h*sv,0,0,7);g.fill();});
      if(C.mask){g.save();g.scale(1,2);const gr=g.createRadialGradient(w*0.2,h*0.25,0,w*0.2,h*0.25,w*0.13);gr.addColorStop(0,C.mask);gr.addColorStop(0.55,C.mask);gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,w,h/2);g.restore();}
      if(C.blaze){g.fillStyle=C.blaze;g.beginPath();g.moveTo(0,h*0.2);g.lineTo(w*0.17,h*0.3);g.lineTo(w*0.25,h*0.43);g.lineTo(w*0.37,h*0.485);g.lineTo(w*0.37,h*0.515);g.lineTo(w*0.25,h*0.57);g.lineTo(w*0.17,h*0.7);g.lineTo(0,h*0.8);g.closePath();g.fill();}
      if(C.mark){g.strokeStyle=C.mark;g.lineWidth=h*0.05;g.lineJoin="round";g.beginPath();g.moveTo(w*0.34,h*0.36);g.lineTo(w*0.4,h*0.42);g.lineTo(w*0.35,h*0.5);g.lineTo(w*0.4,h*0.58);g.lineTo(w*0.34,h*0.64);g.stroke();}}]],
    muzzle:[["muzzle",(g,w,h,paint)=>{g.fillStyle=paint.muzzle||"#D8DBE0";g.fillRect(0,0,w,h);}],
      /* ITS MOUTH (round two, as the owner drew it): a thin line down from its nose that parts into two short curves along the
         bottom of its muzzle. The sheet wraps the muzzle; its front is a quarter of the way along */
      ["mouth",(g,w,h,paint)=>{const C=paint.cat,draw=CATMOUTHS[C&&typeof C.mouthShape==="string"&&CATMOUTHS[C.mouthShape]?C.mouthShape:CATMOUTH];
        g.strokeStyle=(C&&C.mouth)||"#4A3B3F";g.lineWidth=Math.max(1,h*0.02);g.lineCap="round";g.lineJoin="round";draw(g,w*0.25,w,h);}]]}};
const CATPART={
  gato(M){const{J}=M,tint=(o,c)=>{o.userData.base=new THREE.Color(c);o.material.color.set(c);};
    J.head.children.forEach(o=>{if(o.isMesh&&o.userData.wears==="nose")tint(o,"#E8919B");});
    /* ITS WHISKERS (round two): three a side, very thin, from the sides of its muzzle out past its cheeks, drooping a little */
    {const r=M.r,col=(M.paint&&M.paint.cat&&M.paint.cat.whisker)||"#FFFFFF",mat=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:0.9});
      [1,-1].forEach(sd=>[[0.04,0.14,0.8],[-0.05,0.0,0.88],[-0.14,-0.16,0.74]].forEach(([y0,dy,len],k)=>{const pts=[];
        for(let i=0;i<=6;i++){const u=i/6;pts.push(new THREE.Vector3(sd*r*(0.32+len*u),r*(-0.3+y0+dy*u-0.12*u*u),r*(0.93-0.36*u*u)));}
        const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),mat);ln.userData={whisker:true};J.head.add(ln);}));}
    const C=M.paint&&M.paint.cat;if(!C)return;
    if(C.ear)J.head.children.forEach(o=>{if(o.isMesh&&o.userData.wears==="ear"&&!o.userData.inside)tint(o,C.ear);});
    if(Array.isArray(C.ears))J.head.children.forEach(o=>{if(o.isMesh&&o.userData.wears==="ear"&&!o.userData.inside)tint(o,C.ears[o.position.x>0?0:1]);});
    if(C.chest&&J.chest)J.chest.children.forEach(o=>{if(o.isMesh&&o.userData.trunk==="chest")tint(o,C.chest);});
    Object.keys(J).forEach(n=>{const paw=/paw/.test(n),shin=/^(elbow|wrist|knee|hock)_/.test(n),tail=/^tail/.test(n);
      J[n].children.forEach(o=>{if(!o.isMesh)return;
        if(paw&&C.paws)tint(o,C.paws);else if((paw||shin)&&C.leg&&C.leg!==C.body)tint(o,C.leg);
        else if(tail&&C.tail&&C.tail!==C.body&&(o.userData.wears==="tail"||o.userData.wears==="tip"))tint(o,C.tail);});});}};
/* HOW HE IS HELD THIS FRAME: his legs by the walk every body shares, then what is a dog's own, read off the pose his card
   reads: his tail swung side to side by the pose's `wag`, card pixels at the tip, so the tip of the body's tail is as far
   to his side as the card's is behind or ahead of its rest; calm or happy, as dogPose says. Nothing else is decided here */
/* A CAT'S GREETING STRETCH (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats, rule 11): as it turns to you, it rises
   from its sit into a stretch, its front low and its fore legs reaching out ahead, its rump up behind, its head lifted, its eyes
   open; over CATSTRETCH, eased in and out, and back to how it was */
function catStretch(B,P){const S=B.userData.skel,J=B.userData.joints;if(!S||!J)return;
  const k=Math.sin(Math.PI*Math.max(0,Math.min(1,1-(((P.stretchLeft)||0)/CATSTRETCH))));
  J.hips.position.y=S.joints.hips[2];J.hips.rotation.x=0.45*k;J.neck.rotation.x=-0.45*k;J.head.rotation.x=0.25*k;
  S.legs.forEach(([hp,kn,an])=>{if(/^fore/.test(hp)){J[hp].rotation.set(-1.35*k,0,0);J[kn].rotation.set(0.2*k,0,0);J[an].rotation.set(0.5*k,0,0);}
    else{J[hp].rotation.set(-0.15*k,0,0);J[kn].rotation.set(0,0,0);J[an].rotation.set(0,0,0);}});}
function t3DogPose(B,P,phase,moving,groundAt){
  const held=dogHeld(P),howl=!!(P&&P.howl);
  /* up from his spine, all of him is put back before he is stood, so his chest hangs where it does when his fore legs are stood
     under it (dogHold would put him back too, but after the walk has stood his legs) */
  if(B.userData.spined&&held!=="curl")dogUncurl(B);
  /* and his hips, rolled onto one side lying down, are put back before he is stood, so each hind foot is set down under its hip
     where that hip stands (the walk reads the hip's place) */
  B.userData.skel.legs.forEach(([hp,,an])=>dogHipBack(B.userData.skel,B.userData.joints,hp,an));
  t3BodyPose(B,phase,moving&&held==="stand",groundAt);
  if(P&&(P.face===1||P.face===-1))B.userData.curlSide=P.face;   /* curled up, he curls toward the side his card faces */
  B.userData.curlVer=held==="curl"&&P&&Number.isInteger(P.ver)?P.ver:0;   /* and in the version of the curl his record keeps (dogPose's `ver`) */
  dogHold(B,held,howl,P&&isFinite(P.t)?P.t:0);
  /* THE FIRST FRAME BACK ON HIS FEET (mq-v317): the walk solved his bent legs above from the trunk as the last hold left it, and the hold
     has only now set it straight, so the first frame up from sitting or lying stood his bent legs a few millimetres off; solved again */
  if(held==="stand"&&B.userData.heldWas&&B.userData.heldWas!=="stand")t3BodyPose(B,phase,moving,groundAt);
  B.userData.heldWas=held;
  dogMore(B,P,held,P&&isFinite(P.t)?P.t:0);
  if(P&&P.stretch)catStretch(B,P);   /* a cat's greeting stretch (mq-v296); no dog has one */
  /* A CAT'S GREETING (round two): its tail straight up, the tip hooked forward, as a cat carries it to say hello */
  if(P&&P.greet&&held==="stand"){const J2=B.userData.joints;if(J2.tail_1&&J2.tail_2){J2.tail_1.rotation.x=0.42;J2.tail_2.rotation.x=0.3;if(J2.tail_tip)J2.tail_tip.rotation.x=0.55;}}
  else if(B.userData.joints.tail_tip)B.userData.joints.tail_tip.rotation.x=0;
  dogEars(B,P,held,moving,phase);
  const J=B.userData.joints,t1=J.tail_1,tip=J.tail_tip;if(!t1||!tip)return;
  /* turned about its own fore-and-aft line, the tip goes to his side by its height over that line times the sine; lying
     down it swings two fifths as far, as his card's does */
  t1.rotation.z=0;t1.updateWorldMatrix(true,true);
  /* a short tail (a build's `tailLen`, the bobbed stub) turns as far as his whole tail would: by its own few hundredths of reach the same swing is
     past a quarter turn, so the stub stood hard over to one side and snapped to the other, and no instant between showed a wag (mq-v316) */
  const tl=B.userData.skel.build&&B.userData.skel.build.tailLen,whole=typeof tl==="number"&&isFinite(tl)&&tl>0&&tl<1?Math.min(4,1/tl):1;   /* a bobbed stub would hardly turn at all by the whole tail's angle, so its share is held at a quarter: it wags, and is not hard over */
  const reach=Math.max(0.01,t1.worldToLocal(tip.getWorldPosition(new THREE.Vector3())).length())*whole,w=(P&&typeof P.wag==="number"&&isFinite(P.wag)?P.wag:0)*(dogDown(held)?0.4:1)*0.92/32;
  t1.rotation.z=-Math.asin(Math.max(-0.9,Math.min(0.9,w/reach)));
  B.updateWorldMatrix(true,true);}
/* THE THREE WAYS HE IS HELD, AND THE HOWL (mq-v264). Standing is the walk's own answer, with what the other holds moved
   put back. Sitting and lying are set here, joint by joint, from the skeleton's own lengths, so every breed sits on its
   own haunches and reaches the ground with its own legs; there is no easing between them: he changes at once, as his
   card does. A howl is laid over whichever hold he is in: his head thrown back, his jaw dropped, his eyes open, and
   his note over his head, as his card sings it.
     · SITTING: his hips come down to DOGSIT of his barrel's roundness over the ground and his back tips up until his
       fore legs, straight under his chest, stand on the ground; his hind legs fold forward beside him, their paws flat;
       his head is brought level again; his tail lies out behind him.
     · LYING: his belly is on the ground; his fore legs are stretched out ahead and his hind legs folded beside him; his
       head is lowered and his eyes are shut; his chest fills out sideways by the breed's `lie`; his tail lies out behind. */
/* CURLED UP ASLEEP, ON HIS BODY (mq-v290; the owner's confirmed goal of 2026-11-21 on the curled-up pose). Laid over the
   lying hold (his belly on the ground, his chest filled out, his eyes shut, his ears laid), every angle a number of DOGCURL
   (radians: `back` the bend of his barrel, `chest` and `head` how much further each turns, `nod` and `cheek` how his head
   lies, `rest` how high its middle rests in head sizes, `tail` its two joints' tip-down and turn, `fore` his folded fore
   legs, `ear` an upright ear laid back, `shadow` his shadow against the round of him):
     (`cheek` and `rest` are held where his drop ear, on the low side of his head, goes no deeper into the ground than a
     paw's size: on its cheek and at rest 1, the beagle's and the lab's went in half as deep again as that)
     · HIS BACK IS CURVED: his barrel is bent round to one side along an arc from his hips to his chest (dogBarrelBend lays
       its points over the arc, as earBend does an ear), and his chest, neck and head follow where the arc ends;
     · HIS HEAD IS BROUGHT ROUND TO HIS TAIL: his chest turns further and tips forward until his head rests on the ground
       (the tip is worked out from the breed's own neck and head, so every breed's chin reaches the ground), and his head
       turns further still, set by where it should face whatever his neck did, a little on its cheek;
     · HIS LEGS ARE TUCKED: his fore legs folded under his chest, his hind legs folded beside him as when he lies;
     · HIS TAIL lies on the ground, brought round the same way to meet his nose;
     · an upright ear is laid back along his skull, further than when he lies stretched out;
     · he is moved over so the round of him lies on the middle of his square, and his shadow is as round as he is.
   He curls toward the side his card faces (userData.curlSide, 1 his left). Nothing here moves with time: he is asleep.
   dogUncurl puts back everything this moved, and runs only for a body that was curled.
   The angles are the version's own (its `body`, CURLVERSIONS in engine/engine.js; the first version's are DOGCURL, kept
   there beside his curled card): the version he was curled in rides on userData.curlVer */
function dogCurlAngles(B){const U=B&&B.userData,kd=U&&U.skel?U.skel.kind:null;
  if(kd&&CATK.has(kd)&&typeof CATCURL==="object"&&CATCURL)return curlFor(CATCURL,kd);   /* a cat curls in the closed ring of its own build (CATCURL, engine/engine.js), whichever version */
  /* a body may be handed the numbers it curls by (userData.curlBody): the curl on his bones is held ready that way (DOGCURLBONES,
     engine/engine.js) and is no version a dog picks yet, so the curl players see is the list's, as before */
  if(U&&U.curlBody&&typeof U.curlBody==="object"&&U.curlBody.spine)return curlFor(U.curlBody,kd);
  const v=curlVersion(U?U.curlVer:0).body;return v&&typeof v==="object"?curlFor(v,kd):DOGCURL;}
/* A BREED'S OWN NUMBERS IN A CURL'S TABLE (the ring): where a table names `kinds`, a breed listed there takes its own numbers over
   the table's (the chihuahua's head is bigger than her barrel is round, so she lies lower and rolls further to keep her head
   under her hip); every other breed, and a table with no `kinds` (the first version's), is the table itself. Made once a breed */
const CURLFOR=new WeakMap();
function curlFor(T,kd){if(!T||!T.kinds||!kd||!Object.prototype.hasOwnProperty.call(T.kinds,kd))return T;
  let m=CURLFOR.get(T);if(!m){m={};CURLFOR.set(T,m);}return m[kd]||(m[kd]=Object.freeze(Object.assign({},T,T.kinds[kd])));}
/* A NUMBER OF A CURL'S TABLE, where it names one: a field the first version does not carry is read as absent, so DOGCURL poses
   exactly as before */
function curlNum(C,f){return C&&typeof C[f]==="number"&&isFinite(C[f])?C[f]:null;}
/* THE BARREL BENT ROUND (mq-v290), the first version's: its points laid over one arc from his hips to his chest, his rump and his
   front running on straight from the arc's two ends. The closed ring bent this barrel too until its second iteration; it lies on
   his spine now (below), and this is again the first version's bend alone, exactly as it was before the ring. The key it is kept
   under names the bend, the side and his chest's width */
function dogBarrelBend(B,A,sd){let m=null;B.traverse(o=>{if(o.isMesh&&o.userData.trunk==="barrel")m=o;});if(!m)return null;
  const P=m.geometry.attributes.position,u=m.userData;if(!u.barrelRest)u.barrelRest=new Float32Array(P.array);
  const sx=m.scale.x||1,key=A?A*sd+"|"+sx:"";if((u.barrelBend||"")===key)return m;   /* laid again only when the bend or his chest's width moves */
  const rest=u.barrelRest,L=B.userData.skel.joints.chest[3],k=A/(2*L);
  for(let i=0;i<P.count;i++){const x=rest[i*3],y=rest[i*3+1];let nx=x,ny=y;
    if(A>0){const d=y+L,th=Math.max(0,Math.min(2*L,d))*k,over=d>2*L?d-2*L:0,cx=(1-Math.cos(th))/k+over*Math.sin(A),cy=(d<0?d:Math.sin(th)/k+over*Math.cos(A))-L;
      nx=sd*cx/sx+x*Math.cos(th);ny=cy-sd*x*sx*Math.sin(th);}   /* the part is stretched across him (sx): the arc is laid in his own measure */
    P.setXYZ(i,nx,ny,rest[i*3+2]);}
  P.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();u.barrelBend=key;return m;}
/* HIS SPINE (mq-v302, the ring's second iteration; the owner's confirmed goal of 2026-11-24: the body is built with more segments
   along its spine, so it curves as a real back does, starting with the curled ring of dogs and cats; other poses are brought
   onto the spine later, each as an update). Standing, sitting and lying he is one stiff barrel, a chest and a neck, and bent as a
   whole that barrel is a tube with a kink at each end. A pose whose table names a `spine` lays him on it instead (dogSpineLay):
     · ONE SKIN from his rump to the base of his skull, laid ring by ring along a curve that bends segment by segment (the
       table's `trunk` bends from his hips to his chest, its `neck` bends from his chest to his head, in radians a segment), so
       his back is one curve and his neck carries it on round to his head. Its rings are his barrel's own (its radius, its tucked
       belly, its narrower waist, its coat's sheet), narrowing into his neck; each ring of his trunk rests on the ground, so he is
       highest where he is deepest; where the curve is tighter than he is thick, his inner side is gathered and never crossed.
     · HIS JOINTS ARE SEATED ON THE CURVE: his hips at its start, his chest where his trunk ends (his fore legs hang from it), his
       head where his neck ends; his collar and his bandana go with his neck; his tail is a skin of its own on a curve round the outside of
       him (dogTailLay, below); his cape, where his look has one, is laid along the curve with his back.
     · his barrel, his chest and his neck are put away while he lies on it. When he gets up (dogSpineOff) they are brought back,
       everything seated is put back, and the skin is thrown away: a body up from his spine is exactly a body that never lay on it.
   ONLY THE CURL LIES ON IT TODAY, and two places say so by the hold's name: t3DogPose puts him back whenever he is on his spine
   and the hold is not "curl" (before his legs are stood), and dogCurlHold is dogSpineLay's one caller. The next pose brought
   onto the spine changes both: asked by name there, it would be put back and laid again every frame.
   The hold widens his barrel and his chest lying down (dogHold, by `trunk`); the skin carries that width in its own points and is
   not widened again (a part made while he is posed is met by the hold's rules from its SECOND frame, so what is posed once
   is posed twice in its check).
   DOGSPINE: how many rings the skin has (its rump's cap, his trunk, his neck), how many points a ring, how finely the curve is
   walked, and how many rings his cape has along him */
const DOGSPINE=Object.freeze({cap:6,trunk:20,neck:12,round:24,steps:240,cape:8});
function dogSpineSkin(B,bar){const U=B.userData;if(U.spineSkin)return U.spineSkin;
  const G=DOGSPINE,rings=G.cap+G.trunk+1+G.neck,W=G.round+1,pos=new Float32Array(rings*W*3),uv=new Float32Array(rings*W*2),idx=[];
  for(let a=0;a<rings-1;a++)for(let i=0;i<G.round;i++){const p=a*W+i,q=p+W;idx.push(p,p+1,q,p+1,q+1,q);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("uv",new THREE.BufferAttribute(uv,2));g.setIndex(idx);
  const m=new THREE.Mesh(g,bar.material);m.userData={wears:bar.userData.wears,base:bar.userData.base,trunk:"spine",sheet:bar.userData.sheet,marks:bar.userData.marks};
  m.visible=false;U.joints.hips.add(m);U.spineSkin=m;return m;}
function dogSpineLay(B,C,sd){const U=B.userData,S=U.skel,J=U.joints,sp=C.spine,b=S.build||DOGBUILDS.beagle,Lm=S.limb,G=DOGSPINE;
  let bar=null,nk=null,cb=null;B.traverse(o=>{if(!o.isMesh)return;const u=o.userData;if(u.trunk==="barrel")bar=o;else if(u.trunk==="chest")cb=o;else if(u.neck===true)nk=o;});
  if(!bar)return false;
  const num=(v,d)=>typeof v==="number"&&isFinite(v)?v:d,arr=(v,d)=>Array.isArray(v)&&v.length&&v.every(x=>typeof x==="number"&&isFinite(x))?v:d;
  const lo=S.joints.spine[3],L=S.joints.chest[3],T=lo+L,e=(bar.userData.len-T)/2,r=Lm.barrel,len=T+2*e,
    N0=Math.hypot(S.joints.neck[2]+S.joints.head[2],S.joints.neck[3]+S.joints.head[3]),
    /* HIS NECK IS LAID AS LONG AS ITS OWN BONES (mq-v316): where his neck turns from its base (`neckBase`), its bones start at his withers, over his chest's
       joint and inside his trunk, so that much of the way from his chest's joint to his head is trunk and is not laid out as neck. Until now the whole way was
       laid, and curled he showed more neck than standing */
    N=b.neckBase===true?Math.max(0.3*N0,Math.hypot(S.joints.neck[2]+S.joints.head[2]-0.82*r,S.joints.neck[3]+S.joints.head[3]-0.1*r)):N0,
    tb=arr(sp.trunk,[0.5,0.5,0.5,0.5]),nb=arr(sp.neck,[0.5,0.5]),rump=num(sp.rump,1),sl=arr(sp.slump,[1,1]),nR=arr(sp.neckR,[0.9,1.25]),arch=Math.max(0.5,Math.min(4,num(sp.arch,1))),
    g=Math.max(0,Math.min(0.95,num(C.gather,0.6))),tw=num(C.twist,0),ntw=num(sp.neckTwist,tw),headY=S.head*num(C.rest,0.75),sx=bar.scale.x||1,
    tk=Array.isArray(b.tuck)&&b.tuck.length===2&&b.tuck.every(v=>typeof v==="number"&&isFinite(v)&&v>0)?b.tuck:DOGTUCK,
    ch=typeof b.chest==="number"&&isFinite(b.chest)?Math.max(0.6,Math.min(1.4,b.chest)):1;
  const key=[sd,sx,g,tw,ntw,headY,rump,arch,tb,nb,sl,nR].join("|"),skin=dogSpineSkin(B,bar);
  if(U.spineKey!==key){
    /* the curve, walked from his rump's end to his head: how far round he has turned (th), and where he is (u toward the side
       he curls to, z ahead), with his hips at its start */
    const s0=-e,s1=T+N,M=G.steps,ds=(s1-s0)/M,th=new Float64Array(M+1),cu=new Float64Array(M+1),cz=new Float64Array(M+1),
      kap=s=>s<0?tb[0]/(T/tb.length)*rump:s<T?tb[Math.min(tb.length-1,Math.floor(s/(T/tb.length)))]/(T/tb.length):nb[Math.min(nb.length-1,Math.floor((s-T)/(N/nb.length)))]/(N/nb.length);
    for(let i=0;i<M;i++){const k=kap(s0+(i+0.5)*ds),tm=th[i]+k*ds/2;th[i+1]=th[i]+k*ds;cu[i+1]=cu[i]+Math.sin(tm)*ds;cz[i+1]=cz[i]+Math.cos(tm)*ds;}
    const at=s=>{const f=Math.max(0,Math.min(M,(s-s0)/ds)),i=Math.min(M-1,Math.floor(f)),q=f-i;return [th[i]+(th[i+1]-th[i])*q,cu[i]+(cu[i+1]-cu[i])*q,cz[i]+(cz[i+1]-cz[i])*q];};
    {const [t0,u0,z0]=at(0),c0=Math.cos(t0),n0=Math.sin(t0);for(let i=0;i<=M;i++){const du=cu[i]-u0,dz=cz[i]-z0;th[i]-=t0;cu[i]=du*c0-dz*n0;cz[i]=du*n0+dz*c0;}}
    /* the rings: where each stands along him, and how big round it is */
    const st=[];for(let k=0;k<G.cap;k++)st.push(-e+r*(1-Math.cos(k/G.cap*Math.PI/2)));
    for(let j=0;j<=G.trunk;j++)st.push(-e+r+(T+e-r)*j/G.trunk);for(let i=1;i<=G.neck;i++)st.push(T+N*i/G.neck);
    const fc=T+e-r,n0=r*nR[0],n1=Lm.neck*nR[1],rho=s=>s<-e+r?Math.sqrt(Math.max(0,r*r-(-e+r-s)*(-e+r-s))):Math.max(s>fc?Math.sqrt(Math.max(0,r*r-(s-fc)*(s-fc))):r,s<=T?n0:n0+(n1-n0)*(s-T)/N);
    const W=G.round+1,P=skin.geometry.attributes.position,V=skin.geometry.attributes.uv,xa=new Float64Array(st.length*W),zd=new Float64Array(st.length*W),cy=new Float64Array(st.length);
    st.forEach((s,a)=>{const R=rho(s),sg=Math.max(0,Math.min(1,(s+e)/len)),f=Math.max(0,Math.min(1,(s-T)/(N*0.5))),wS=(tk[1]+(1-tk[1])*sg)*(1-f)+f,dS=(tk[0]+(1-tk[0])*sg)*DOGUNDER*ch*(1-f)+f,
        t=s<=T?tw:tw+(ntw-tw)*(s-T)/N,ct=Math.cos(t),sn=Math.sin(t),k=kap(s);let low=-Infinity;
      for(let i=0;i<W;i++){const ph=i/G.round*Math.PI*2,xl=R*Math.sin(ph)*wS*sx,c=Math.cos(ph),zl=R*c*(c>0?dS:1);
        let x=(xl*ct+sd*zl*sn)*sl[1];const z=(-sd*xl*sn+zl*ct)*sl[0];
        if(k>1e-6&&g>0){const Rc=1/k,o0=Rc*g,o=sd*x;if(o>o0)x=sd*(Rc-(Rc-o0)*Math.exp(-(o-o0)/(Rc-o0)));}
        xa[a*W+i]=x;zd[a*W+i]=z;if(z>low)low=z;}
      cy[a]=low;});
    /* every ring of his trunk rests on the ground; his rump's cap is as high as his trunk where it joins it, and his neck goes
       from his chest's height to where his head rests */
    const j0=G.cap,j1=G.cap+G.trunk;for(let a=0;a<j0;a++)cy[a]=cy[j0];
    {const c=cy.slice(j0,j1+1);for(let a=j0+1;a<j1;a++)cy[a]=(c[a-j0-1]+2*c[a-j0]+c[a-j0+1])/4;}
    for(let a=j1+1;a<st.length;a++){const q=Math.pow((st[a]-T)/N,arch),w=q*q*(3-2*q);cy[a]=cy[j1]+(headY-cy[j1])*w;}
    const cAt=s=>{if(s<=st[j0])return cy[j0];for(let a=j0;a<st.length-1;a++)if(s<=st[a+1])return cy[a]+(cy[a+1]-cy[a])*(s-st[a])/(st[a+1]-st[a]);return cy[st.length-1];},hy=cAt(0);
    st.forEach((s,a)=>{const [t,u,z]=at(s),c=Math.cos(t),n=Math.sin(t);
      for(let i=0;i<W;i++){const x=xa[a*W+i];P.setXYZ(a*W+i,sd*u+x*c,cy[a]-zd[a*W+i]-hy,z-x*sd*n);V.setXY(a*W+i,i/G.round,Math.max(0,Math.min(1,(s+e)/len)));}});
    P.needsUpdate=true;V.needsUpdate=true;skin.geometry.computeVertexNormals();skin.geometry.computeBoundingSphere();
    const [tT,uT,zT]=at(T),[tE,uE,zE]=at(s1);
    /* his collar and his bandana go with his neck: where they sat on his neck standing (a share of the way up it, across it,
       the knot at his nape), there they sit on the curve, turned as his neck is turned there */
    const nL=N0,cf=Math.max(0.3,Math.min(0.7,(nL-S.head*0.9)/nL))-(typeof b.collarDrop==="number"?b.collarDrop:0.08)-0.01,sC=Math.max(T+0.1*N,T+N-(1-cf)*N0),[tC,uC,zC]=at(sC),tau=tw+(ntw-tw)*(sC-T)/N,yawT=sd*tT,
      Y=new THREE.Vector3(0,1,0),loc=v=>v.applyAxisAngle(Y,-yawT),
      t1=loc(new THREE.Vector3(sd*Math.sin(tC),0,Math.cos(tC))),out=loc(new THREE.Vector3(-sd*Math.cos(tC),0,Math.sin(tC))),
      b1=out.multiplyScalar(Math.sin(tau)).add(new THREE.Vector3(0,Math.cos(tau),0)),x1=new THREE.Vector3().crossVectors(b1,t1),
      nu=new THREE.Vector3(0,(S.joints.neck[2]+S.joints.head[2])/N0,(S.joints.neck[3]+S.joints.head[3])/N0),b0=new THREE.Vector3(0,nu.z,-nu.y),
      R=new THREE.Matrix4().makeBasis(x1,b1,t1).multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(1,0,0),b0,nu).transpose()),
      c1=loc(new THREE.Vector3(sd*uC-sd*uT,cAt(sC)-cAt(T),zC-zT));
    /* any other point of him that rides his back (his cape's): from where it is along him, across him and under his spine's
       line, to where it lies on the curve, turned, let down and gathered as his skin is there; in his hips' own frame */
    const lay=(s,xl,zl)=>{const t=s<=T?tw:tw+(ntw-tw)*Math.min(1,(s-T)/N),ct=Math.cos(t),sn=Math.sin(t),k=kap(s);let x=(xl*ct+sd*zl*sn)*sl[1];const z=(-sd*xl*sn+zl*ct)*sl[0];
      if(k>1e-6&&g>0){const Rc=1/k,o0=Rc*g,o=sd*x;if(o>o0)x=sd*(Rc-(Rc-o0)*Math.exp(-(o-o0)/(Rc-o0)));}
      const [th2,u2,z2]=at(s);return [sd*u2+x*Math.cos(th2),cAt(s)-z-hy,z2-x*sd*Math.sin(th2)];};
    B.traverse(o=>{if(!o.isMesh||!o.userData.cape)return;const Q=o.geometry.attributes.position,u=o.userData;
      if(!u.capeRest)u.capeRest=[new Float32Array(Q.array),new Float32Array(o.geometry.attributes.normal.array)];
      for(let i=0;i<Q.count;i++){const q=lay(u.capeRest[0][i*3+2]+o.position.z+lo,u.capeRest[0][i*3]+o.position.x,-(u.capeRest[0][i*3+1]+o.position.y));
        Q.setXYZ(i,q[0]-o.position.x,q[1]-o.position.y,q[2]-lo-o.position.z);}
      Q.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();});
    {const [tF,uF,zF]=at(T*0.3);U.spineFore=[sd*uF,zF];}
    /* HIS SPINE'S BONES, where the curve puts them (dogSpineChain): one joint at each bend of his trunk and of his neck, his hips
       first and his head last, in his hips' own frame */
    {const ch=[];for(let i=0;i<=tb.length;i++){const sv=T*i/tb.length,[,u2,z2]=at(sv);ch.push([sd*u2,cAt(sv)-hy,z2]);}
      for(let i=1;i<=nb.length;i++){const sv=T+N*i/nb.length,[,u2,z2]=at(sv);ch.push([sd*u2,i===nb.length?headY-hy:cAt(sv)-hy,z2]);}
      U.spineChain=ch;U.spineBones=[tb.length,nb.length];}
    U.spineKey=key;U.spineSeat={hy,chest:[sd*uT,cAt(T)-hy,zT,sd*tT],head:[sd*uE,headY-hy,zE,tE],collar:[nu.clone().multiplyScalar(cf*N0),c1,new THREE.Quaternion().setFromRotationMatrix(R)]};}
  /* his joints seated on the curve: his hips at its start, his chest where his trunk ends, his head where his neck does */
  const Q=U.spineSeat;J.hips.position.y=Q.hy;J.hips.rotation.set(0,0,0);
  J.chest.position.set(Q.chest[0],Q.chest[1],Q.chest[2]-lo);J.chest.rotation.set(0,Q.chest[3],0,"YXZ");J.neck.rotation.set(0,0,0);
  {const v=new THREE.Vector3(Q.head[0]-Q.chest[0],Q.head[1]-Q.chest[1],Q.head[2]-Q.chest[2]).applyAxisAngle(new THREE.Vector3(0,1,0),-Q.chest[3]);
    J.head.position.set(v.x-J.neck.position.x,v.y-J.neck.position.y,v.z-J.neck.position.z);}
  {const up=new THREE.Quaternion();[J.hips,J.spine,J.chest,J.neck].forEach(j=>up.multiply(j.quaternion));
    const want=new THREE.Quaternion().setFromEuler(new THREE.Euler(C.nod,sd*(Q.head[3]+C.head),-sd*C.cheek,"YXZ"));
    J.head.quaternion.copy(up.invert().multiply(want));}
  {const [c0,c1,q]=Q.collar;J.chest.children.concat(J.neck.children).forEach(o=>{const u=o.userData;if(!o.isMesh||(u.wears!=="collar"&&u.wears!=="band"))return;
      if(!u.seat0)u.seat0=[o.position.clone(),o.quaternion.clone()];
      o.position.copy(u.seat0[0]).sub(c0).applyQuaternion(q).add(c1);o.quaternion.copy(q).multiply(u.seat0[1]);
      if(u.band==="point")o.visible=false;});}   /* the cloth's point lies under his chin, in the middle of him, out of sight */
  /* his tail's root goes round with his back as his skin is turned (`twist`): standing it is on top of his rump, here on its outer
     side. The tail itself is laid when his legs and head are set (dogTailLay) */
  {const r0=S.joints.tail_1;J.tail_1.position.set(r0[1]*Math.cos(tw)-sd*r0[2]*Math.sin(tw),r0[2]*Math.cos(tw)+sd*r0[1]*Math.sin(tw),r0[3]);J.tail_1.rotation.set(0,0,0);}
  skin.visible=true;bar.visible=false;if(nk)nk.visible=false;if(cb)cb.visible=false;U.spined=true;return true;}
/* HIS TAIL ON THE CURVE (the ring's second iteration, after its reviews of 2026-11-25). Two straight lengths cannot go round a
   ring: bent down they read as a paw over his face, laid flat as a bar poking out past his chin. So, curled in the ring on his
   spine, his tail is one skin too, swept along a line that leaves his rump where his tail is rooted, comes down to the ground
   and follows the OUTSIDE of him round toward his nose: the outline of everything of him that lies as low as his tail does
   (his rump, his chin, his muzzle), measured from the ring's middle, a little way off it (`gap`, in tail thicknesses). It is as
   long as his own tail and as thick, tapering as it does standing, its tip the breed's tip (the beagle's white); it stops a
   little past his nose (`past`, in head sizes) if it would reach further. A dog's lies on the ground beside his nose; a cat's
   climbs over its nose at the end (`over`: 1 all the way onto it, 0 not at all), so its nose is under its tail. `lead` is the
   share of its length it takes to come down from its root to the ground and out to the outline. A bobbed tail is tucked out of
   sight, as on his card (`hide`). His tail's own parts are put away while he is curled and his tail's joints stand on the line
   (its middle joint where it is jointed, its tip at the end), so what reads them finds his tail where it is drawn. Made when
   something that shapes it changes and thrown away on getting up, as his skin is. */
const DOGTAILSKIN=Object.freeze({rings:24,round:10,bins:96,steps:160,ease:300});   /* its rings, the points of a ring, how finely his outline is read round him, how finely its line is walked, and how many times that line is eased */
function dogTailDrop(B){const U=B.userData;if(U.tailSkins)U.tailSkins.forEach(m=>{if(m.parent)m.parent.remove(m);m.geometry.dispose();});U.tailSkins=null;U.tailKey=null;U.tailSeat=null;}
function dogTailLay(B,C,sd){const U=B.userData,S=U.skel,J=U.joints,G=DOGTAILSKIN,
    tl=C.spine&&C.spine.tail&&typeof C.spine.tail==="object"&&!Array.isArray(C.spine.tail)?C.spine.tail:{},
    num=(v,d,a,b)=>Math.max(a,Math.min(b,typeof v==="number"&&isFinite(v)?v:d)),sm=x=>{const q=Math.max(0,Math.min(1,x));return q*q*(3-2*q);},
    hide=tl.hide===true,lead=num(tl.lead,0.3,0.05,0.9),past=num(tl.past,3,-1,3),gap=num(tl.gap,0.1,0,2);
  const key=[U.spineKey,hide,lead,past,gap,C.head,C.nod,C.cheek,C.fore,C.hind].join("|"),tj=[J.tail_1,J.tail_2,J.tail_tip];
  if(U.tailKey!==key){dogTailDrop(B);tj.forEach(j=>j.children.forEach(o=>{if(o.isMesh)o.visible=false;}));
    const V=THREE.Vector3,root=J.tail_1.position.clone(),R=J.tail_1.userData.round,L1=new V(...S.joints.tail_2.slice(1)).length(),L2=new V(...S.joints.tail_tip.slice(1)).length(),Lt=L1+L2;
    let seat=[new V(0,0,0),new V(0,0,0)];
    if(!hide&&Array.isArray(R)&&Lt>1e-6){
      /* everything of him but his tail and his ears, in his hips' own frame: the ring's middle, the ground, his nose, and his outline as low as his tail lies */
      tj.forEach(j=>{j.rotation.set(0,0,0);});B.updateWorldMatrix(true,true);
      const inv=new THREE.Matrix4().copy(J.hips.matrixWorld).invert(),m4=new THREE.Matrix4(),v=new V(),pts=[];let nose=null;
      B.traverse(o=>{if(!o.isMesh||!o.visible)return;const u=o.userData;if(u.shadow||u.dirt||u.tail||u.upEar||tj.indexOf(o.parent)>=0)return;
        for(let e=o.parent;e&&e!==B;e=e.parent)if(e.userData&&e.userData.earRoot!==undefined)return;   /* not his ears: they are laid after this in the frame and go on easing and twitching, and his tail is laid once (an upright ear hangs on his head itself, with no root of its own to tell it by: it is told by its own mark, mq-v316; until then a chihuahua's tail lay one way with his ears one way and was kept when they changed) */
        if(u.wears==="nose")nose=o.getWorldPosition(new V()).applyMatrix4(inv);
        const Q=o.geometry.attributes.position;m4.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<Q.count;i++){v.fromBufferAttribute(Q,i).applyMatrix4(m4);pts.push(v.x,v.y,v.z);}});
      if(!nose)nose=new V(0,0,S.head*1.4).applyMatrix4(J.head.matrixWorld).applyMatrix4(inv);
      const gy=new V(0,0,0).applyMatrix4(B.matrixWorld).applyMatrix4(inv).y;let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
      for(let i=0;i<pts.length;i+=3){x0=Math.min(x0,pts[i]);x1=Math.max(x1,pts[i]);z0=Math.min(z0,pts[i+2]);z1=Math.max(z1,pts[i+2]);}
      const ox=(x0+x1)/2,oz=(z0+z1)/2,N=G.bins,TAU=Math.PI*2,band=gy+2.5*R[0];let rim=new Float64Array(N).fill(-1);
      for(let i=0;i<pts.length;i+=3){if(pts[i+1]>band)continue;const dx=pts[i]-ox,dz=pts[i+2]-oz,k=Math.floor(((Math.atan2(dx,dz)/TAU%1)+1)%1*N)%N,d=Math.hypot(dx,dz);if(d>rim[k])rim[k]=d;}
      if(rim.every(x=>x<0))rim.fill(Math.max(x1-x0,z1-z0)/2);
      for(let k=0;k<N;k++)if(rim[k]<0){let a=1,b=1;while(rim[(k-a+N)%N]<0)a++;while(rim[(k+b)%N]<0)b++;rim[k]=(rim[(k-a+N)%N]*b+rim[(k+b)%N]*a)/(a+b);}
      {const d=rim.slice();for(let k=0;k<N;k++)rim[k]=Math.max(d[(k-1+N)%N],d[k],d[(k+1)%N]);}
      for(let t=0;t<3;t++){const d=rim.slice();for(let k=0;k<N;k++)rim[k]=(d[(k-1+N)%N]+2*d[k]+d[(k+1)%N])/4;}
      const rimAt=a=>{const f=((a/TAU%1)+1)%1*N-0.5,i=Math.floor(f),q=f-i;return rim[(i+N)%N]*(1-q)+rim[(i+1+N)%N]*q;},
        ang=(x,z)=>Math.atan2(x-ox,z-oz),wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI,
        rad=f=>{const f1=L1/Lt,f2=(L1+R[4]*L2)/Lt;return f<f1?R[0]+(R[1]-R[0])*f/f1:f<f2?R[1]+(R[2]-R[1])*(f-f1)/(f2-f1):R[2]+(R[3]-R[2])*(f-f2)/(1-f2);};
      /* which way round: away from where his back goes on from his hips */
      const a0=ang(root.x,root.z),r0=Math.max(Math.hypot(root.x-ox,root.z-oz),rimAt(ang(root.x,root.z))-2*R[0]),   /* it starts under his rump's edge, where his tail is rooted round him, so what shows of it already runs along him */
        fo=U.spineFore||[0,1],sg=wrap(ang(fo[0],fo[1])-ang(0,0))>=0?-1:1,
        an=ang(nose.x,nose.z);let dN=((sg*(an-a0))%TAU+TAU)%TAU;if(dN>1.5*Math.PI)dN=0;
      const M=G.steps,ds=Lt/M,line=[];let a=a0,went=0;
      for(let i=0;i<=M;i++){const f=i/M,rt=rad(f),w=sm(f/lead),tv=sg*(a-a0);
        const rr=r0+(rimAt(a)+rt*(1+gap)-r0)*w,yy=gy+rt;
        line.push(new V(ox+rr*Math.sin(a),yy,oz+rr*Math.cos(a)));if(i)went+=line[i].distanceTo(line[i-1]);
        if(went>=Lt||(i>M*0.3&&tv>=dN+past*S.head/Math.max(rr,1e-3)))break;   /* no longer than his own tail, its way out from under him counted */
        a+=sg*ds/Math.max(rr,0.2*S.head);}
      /* his outline has corners (where his chin meets his muzzle, where his rump ends); his tail rounds them: the line eased over
         about two of its rings' lengths, its two ends where they are */
      {const n=line.length,xs=new Float64Array(n),zs=new Float64Array(n),tx=new Float64Array(n),tz=new Float64Array(n);line.forEach((p,i)=>{xs[i]=p.x;zs[i]=p.z;});
        for(let t=0;t<G.ease;t++){tx.set(xs);tz.set(zs);for(let i=1;i<n-1;i++){xs[i]=(tx[i-1]+2*tx[i]+tx[i+1])/4;zs[i]=(tz[i-1]+2*tz[i]+tz[i+1])/4;}}
        line.forEach((p,i)=>{p.x=xs[i];p.z=zs[i];});}
      /* the rings: evenly along what of it is laid, tapering over that length to its tip, and a last small one that closes it */
      const K=G.rings,W=G.round+1,P=[],Rr=[],at=f=>{const g=f*(line.length-1),i=Math.min(line.length-2,Math.floor(g));return line[i].clone().lerp(line[i+1],g-i);};
      for(let j=0;j<=K;j++){const q=at(j/K),rj=rad(j/K);q.y=gy+rj;P.push(q);Rr.push(rj);}   /* on the ground, by its own thickness there */
      {const e=P[K].clone().sub(P[K-1]).normalize();P.push(P[K].clone().addScaledVector(e,Rr[K]*0.8));Rr.push(Rr[K]*0.15);}
      /* each ring's own cross: the first across the line and level, each next the one before it turned no more than the line turns
         (so a steep stretch does not flip it) */
      const tan=j=>P[Math.min(P.length-1,j+1)].clone().sub(P[Math.max(0,j-1)]).normalize(),fr=[];
      {let s2=new V().crossVectors(new V(0,1,0),tan(0));if(s2.lengthSq()<1e-8)s2.set(1,0,0);s2.normalize();
        for(let j=0;j<P.length;j++){const t=tan(j);s2=s2.clone().addScaledVector(t,-s2.dot(t));if(s2.lengthSq()<1e-10)s2.set(1,0,0);s2.normalize();fr.push([s2.clone(),new V().crossVectors(t,s2).normalize()]);}}
      const ring=j=>fr[j],
        tube=(j0,j1,src,name)=>{const n=j1-j0+1,pos=new Float32Array(n*W*3),uv=new Float32Array(n*W*2),idx=[];
          for(let j=j0;j<=j1;j++){const [s2,n2]=ring(j),c=P[j];for(let i=0;i<W;i++){const ph=i/G.round*TAU,q=(j-j0)*W+i,cs=Math.cos(ph)*Rr[j],sn=Math.sin(ph)*Rr[j];
              pos[q*3]=c.x+s2.x*cs+n2.x*sn-root.x;pos[q*3+1]=c.y+s2.y*cs+n2.y*sn-root.y;pos[q*3+2]=c.z+s2.z*cs+n2.z*sn-root.z;uv[q*2]=i/G.round;uv[q*2+1]=(j-j0)/(n-1);}}
          for(let j=0;j<n-1;j++)for(let i=0;i<G.round;i++){const p=j*W+i,q=p+W;idx.push(p,p+1,q,p+1,q+1,q);}
          const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("uv",new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
          const m=new THREE.Mesh(g,src.material);m.userData={wears:src.userData.wears,base:src.userData.base,sheet:src.userData.sheet,marks:src.userData.marks,tail:name};J.tail_1.add(m);return m;},
        find=(j,w)=>j.children.find(o=>o.isMesh&&o.userData.wears===w),sA=find(J.tail_1,"tail"),sB=find(J.tail_tip,"tip")||sA,
        cut=Math.max(1,Math.min(K-1,Math.round((L1+R[4]*L2)/Lt*K))),jm=Math.max(1,Math.min(K-1,Math.round(L1/Lt*K)));
      if(sA){U.tailSkins=[tube(0,cut,sA,"tail"),tube(cut,K+1,sB,"tip")];seat=[P[jm].clone().sub(root),P[K].clone().sub(P[jm])];}
      /* his tail's bones where it is laid (dogTailChain), in his hips' own frame: along its whole way, the part under his rump
         too; and how long that way is beside his tail's own length */
      U.tailChain=sA&&line.length>1?[0,0.2,0.4,0.6,0.8,1].map(f=>line[Math.round(f*(line.length-1))].toArray()):null;U.tailWay=[went,Lt];}
    U.tailKey=key;U.tailSeat=seat;}
  tj.forEach(j=>j.rotation.set(0,0,0));J.tail_2.position.copy(U.tailSeat[0]);J.tail_tip.position.copy(U.tailSeat[1]);}
/* HIS SPINE AS BONES (mq-v314; the owner's confirmed goals of 2026-12-01): a simulated skeleton, the same bones in every pose, so
   that his back curving is the same bones moving. From his hips to his head: the bones of his loin, of his ribs, and the three
   that run on from his chest's middle to his head's (most of that way lies inside his chest and his head: the neck that shows
   is short). Answered in his body's own frame, his hips first and his head last. Curled on his spine, they stand where the
   curve puts them; in any other pose they stand in a line from his hips to his chest and on by his neck to his head, as many
   of them. DOGSPINEBONES: [trunk bones, neck bones], the count the curl's own numbers give; DOGSPINELOIN: how many of his
   trunk's bones, counted from his hips, are his loin (no ribs: it is where a back bends) */
const DOGSPINEBONES=Object.freeze([5,3]),DOGSPINELOIN=2;
function dogSpineChain(B){const U=B.userData,J=U.joints,V=THREE.Vector3;B.updateWorldMatrix(true,true);
  const inv=new THREE.Matrix4().copy(B.matrixWorld).invert(),w=n=>J[n].getWorldPosition(new V()).applyMatrix4(inv),[nt,nn]=DOGSPINEBONES;
  if(U.spined&&Array.isArray(U.spineChain)&&U.spineChain.length===nt+nn+1){const m=new THREE.Matrix4().copy(inv).multiply(J.hips.matrixWorld);return U.spineChain.map(q=>new V(q[0],q[1],q[2]).applyMatrix4(m));}
  const h=w("hips"),c=w("chest"),k=w("neck"),e=w("head"),out=[];
  for(let i=0;i<=nt;i++)out.push(h.clone().lerp(c,i/nt));
  {const a=c.distanceTo(k),b=k.distanceTo(e),L=a+b;for(let i=1;i<=nn;i++){const d=L*i/nn;out.push(d<=a?c.clone().lerp(k,d/Math.max(1e-9,a)):k.clone().lerp(e,(d-a)/Math.max(1e-9,b)));}}
  return out;}
/* his tail as bones, the same way: five of them in every pose, its root first */
function dogTailChain(B){const U=B.userData,J=U.joints,V=THREE.Vector3;B.updateWorldMatrix(true,true);const inv=new THREE.Matrix4().copy(B.matrixWorld).invert();
  if(U.spined&&Array.isArray(U.tailChain)){const m=new THREE.Matrix4().copy(inv).multiply(J.hips.matrixWorld);return U.tailChain.map(q=>new V(q[0],q[1],q[2]).applyMatrix4(m));}
  const pts=["tail_1","tail_2","tail_tip"].filter(n=>J[n]).map(n=>J[n].getWorldPosition(new V()).applyMatrix4(inv));if(pts.length<2)return pts;
  const seg=[];let L=0;for(let i=1;i<pts.length;i++){seg.push(pts[i].distanceTo(pts[i-1]));L+=seg[i-1];}
  return [0,0.2,0.4,0.6,0.8,1].map(f=>{let d=f*L,i=0;while(i<seg.length-1&&d>seg[i]){d-=seg[i];i++;}return pts[i].clone().lerp(pts[i+1],Math.min(1,d/Math.max(1e-9,seg[i])));});}
function dogSpineOff(B){const U=B.userData;if(!U.spined)return;const S=U.skel,J=U.joints;
  B.traverse(o=>{if(!o.isMesh)return;const u=o.userData;if(u.trunk==="barrel"||u.trunk==="chest"||u.neck===true)o.visible=true;});
  J.chest.children.concat(J.neck.children).forEach(o=>{const u=o.userData;if(o.isMesh&&u.seat0){o.position.copy(u.seat0[0]);o.quaternion.copy(u.seat0[1]);if(u.band==="point")o.visible=true;}});   /* his collar and his bandana's roll may hang on his neck's joint (mq-v316) */
  B.traverse(o=>{const u=o.userData;if(!o.isMesh||!u.cape||!u.capeRest)return;o.geometry.attributes.position.array.set(u.capeRest[0]);o.geometry.attributes.normal.array.set(u.capeRest[1]);
    o.geometry.attributes.position.needsUpdate=true;o.geometry.attributes.normal.needsUpdate=true;o.geometry.computeBoundingSphere();});   /* his cape laid straight along his back again */
  /* the skin is thrown away, so a body up from the ring carries nothing a body that never curled does not (it is made again at his next ring) */
  if(U.spineSkin){U.spineSkin.parent.remove(U.spineSkin);U.spineSkin.geometry.dispose();U.spineSkin=null;U.spineKey=null;U.spineSeat=null;}
  J.head.position.set(S.joints.head[1],S.joints.head[2],S.joints.head[3]);
  dogTailDrop(B);["tail_1","tail_2","tail_tip"].forEach(n=>{J[n].position.set(S.joints[n][1],S.joints[n][2],S.joints[n][3]);J[n].children.forEach(o=>{if(o.isMesh)o.visible=true;});});
  U.spineFore=null;U.spined=false;}
function dogCurlHold(B){const S=B.userData.skel,J=B.userData.joints,U=B.userData,C=dogCurlAngles(B),sd=(U.curlSide===-1?-1:1)*(C.toLegs===true?-1:1);   /* toLegs: he curls toward the side his hind legs lie on (the side he is seen from), and they stay as they lie */
  /* laid on his spine (the closed ring, from its second iteration): his trunk, his chest, his neck, his head and his tail are set there */
  const spine=!!(C.spine&&typeof C.spine==="object")&&dogSpineLay(B,C,sd);
  if(!spine){dogSpineOff(B);const D=typeof C.back==="number"&&Array.isArray(C.tail)?C:DOGCURL,L=S.joints.chest[3],A=D.back,k=A/(2*L);   /* a ring whose body cannot be laid on a spine (no barrel to take its shape from) curls the first version's way, by the first version's numbers */
    dogBarrelBend(B,A,sd);
    /* his chest where the arc ends, turned on round and tipped forward until his head is on the ground */
    const nv=new THREE.Vector3(0,S.joints.neck[2]+S.joints.head[2],S.joints.neck[3]+S.joints.head[3]),len=nv.length(),
      tip=Math.acos(Math.max(-1,Math.min(1,(S.head*D.rest-J.hips.position.y)/Math.max(0.001,len))))-Math.atan2(nv.z,nv.y);
    J.chest.position.set(sd*(1-Math.cos(A))/k,0,Math.sin(A)/k-L);J.chest.rotation.set(tip,sd*(A+D.chest),0,"YXZ");
    J.neck.rotation.set(0,0,0);
    /* his head, by where it should face: round toward his tail, his nose a little down, lying a little on its cheek */
    {const up=new THREE.Quaternion();[J.hips,J.spine,J.chest,J.neck].forEach(j=>up.multiply(j.quaternion));
      const want=new THREE.Quaternion().setFromEuler(new THREE.Euler(D.nod,sd*(A+D.chest+D.head),-sd*D.cheek,"YXZ"));
      J.head.quaternion.copy(up.invert().multiply(want));}
    /* his tail down on the ground and round toward his nose */
    J.tail_1.rotation.set(D.tail[0],-sd*D.tail[2],0,"YXZ");J.tail_2.rotation.set(D.tail[1],0,-sd*D.tail[3]);}
  /* his fore legs folded under his chest; his hind legs are folded beside him already (the lying hold) */
  /* `foreIn` (none in the first two versions): how far each fore leg is turned in toward the curl's middle, [the leg inside the curl, the outer one], so both tuck under him */
  S.legs.forEach(([hp,kn,an])=>{if(/^fore/.test(hp)){const fi=Array.isArray(C.foreIn)&&C.foreIn.length===2?C.foreIn[(/_l$/.test(hp)?1:-1)===sd?0:1]:0;
      if(S.build&&S.build.fore){const f=S.joints[hp],u=S.joints[kn],d=Math.max(0,J.hips.position.y+J.chest.position.y+f[2]-S.limb.leg*0.9),dp=DOGFOREPOSE.dip;
        let lo=0,hi=1.5;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(-(u[2]*Math.cos(m)-u[3]*Math.sin(m))>d)lo=m;else hi=m;}const ps=(lo+hi)/2,tk=typeof C.foreTuck==="number"?C.foreTuck:0;
        J[hp].rotation.set(ps,sd*fi,0,"YXZ");J[kn].rotation.set(-Math.PI/2-ps+dp+tk,0,0);J[an].rotation.set(Math.PI/2-dp-tk,0,0);}
      else{J[hp].rotation.set(C.fore[0],sd*fi,0,"YXZ");J[kn].rotation.set(C.fore[1],0,0);J[an].rotation.set(0,0,0);}}});
  /* the ring (`hind`, none in the first version): his hind legs folded forward under his belly and in toward the ring's middle,
     [the thigh's swing forward, the hock's fold, the paw's, and how far in toward the middle] */
  /* ON HIS SIDE (mq-v316; the owner's confirmed goal of 2026-12-02; `side`): his back is rounded forward, his belly to the inside, and he lies on his side.
     His skin is turned over by the table's `twist`; here each leg's root goes over with it, the upper legs let down onto the under ones (`droop`), and each
     leg is folded into the middle of him: a hind leg's thigh forward, its knee and hock folded; a fore leg drawn back, its elbow and wrist folded
     (`sideLegs`), so his hind paws lie by his fore paws */
  if(C.side===true&&spine){const G=C.sideLegs||{},tw=typeof C.twist==="number"?C.twist:0,hf=Array.isArray(G.hind)?G.hind:[-1,1.5,-1.3],ff=Array.isArray(G.fore)?G.fore:[0.7,-0.5,1.2],dr=typeof G.droop==="number"?G.droop:0.45,
      Z=new THREE.Vector3(0,0,1),X=new THREE.Vector3(1,0,0),qz=new THREE.Quaternion(),qx=new THREE.Quaternion();
    S.legs.forEach(([hp,kn,an,,mid])=>{const r0=S.joints[hp],roll=sd*tw,c=Math.cos(roll),n=Math.sin(roll),top=r0[1]*sd>0,f=/^fore/.test(hp)?ff:hf;
      /* an under leg's root is never laid lower than its paw is thick, so no paw lies in the ground */
      const base=J.hips.position.y+(/^fore/.test(hp)?J.chest.position.y:0),y1=r0[1]*n+r0[2]*c,floor=S.limb.paw*(typeof G.floor==="number"?G.floor:1.35);
      J[hp].position.set(r0[1]*c-r0[2]*n,top?y1:Math.max(y1,floor-base),r0[3]);J[hp].userData.rolled=true;
      J[hp].quaternion.copy(qz.setFromAxisAngle(Z,roll-(top?sd*dr:0))).multiply(qx.setFromAxisAngle(X,f[0]));
      J[kn].rotation.set(f[1],0,0);if(mid&&J[mid])J[mid].rotation.set(f[2],0,0);J[an].rotation.set(0,0,0);
      J[hp].children.forEach(o=>{if(o.isMesh&&o.userData.haunch)o.visible=false;if(o.isMesh&&o.userData.thigh)o.visible=true;});});
    J.chest.children.forEach(o=>{if(o.isMesh&&o.userData.shoulder)o.visible=false;});}
  else if(C.toLegs===true)S.legs.forEach(([hp,kn,an,,mid])=>{if(/^hind/.test(hp)&&mid&&J[mid])dogHindLie(B,S,J,hp,kn,an,mid,sd);});   /* as they lie: the lying fold, to the side he curls to */
  else if(Array.isArray(C.hind)&&C.hind.length===4)S.legs.forEach(([hp,kn,an])=>{if(/^hind/.test(hp)){J[hp].rotation.set(C.hind[0],0,sd*C.hind[3],"XYZ");J[kn].rotation.set(C.hind[1],0,0);J[an].rotation.set(C.hind[2],0,0);}});
  if(spine)dogTailLay(B,C,sd);
  /* the round of him over the middle of his square: the middle of what his hips, chest, head, nose and tail cover, measured
     once for this side with his hips where they stand, then his hips moved by that much */
  {const key=sd+"|"+J.hips.position.y+"|"+(U.curlVer|0);if(!U.curlMid||U.curlMid[0]!==key){J.hips.position.x=0;J.hips.position.z=S.joints.hips[3];B.updateWorldMatrix(true,true);
      const inv=new THREE.Matrix4().copy(B.matrixWorld).invert(),lo=[Infinity,Infinity],hi=[-Infinity,-Infinity],
        take=(v,r)=>{v.applyMatrix4(inv);lo[0]=Math.min(lo[0],v.x-r);hi[0]=Math.max(hi[0],v.x+r);lo[1]=Math.min(lo[1],v.z-r);hi[1]=Math.max(hi[1],v.z+r);};
      [["hips",S.limb.barrel],["chest",S.limb.barrel],["head",S.head],["tail_2",S.limb.tail],["tail_tip",S.limb.tail]].forEach(([n,r])=>take(J[n].getWorldPosition(new THREE.Vector3()),r));
      take(new THREE.Vector3(0,0,S.head*1.4).applyMatrix4(J.head.matrixWorld),S.head*0.3);   /* his nose */
      U.curlMid=[key,(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,Math.max(hi[0]-lo[0],hi[1]-lo[1])/2];}
    J.hips.position.x=-U.curlMid[1];J.hips.position.z=S.joints.hips[3]-U.curlMid[2];}
  B.children.forEach(o=>{const u=o.userData;if(!u||!u.shadow)return;if(!u.restScale){u.restScale=o.scale.clone();u.restPos=o.position.clone();}
    const r=U.curlMid[3]*C.shadow;o.scale.set(r,r,1);o.position.set(0,u.restPos.y,0);});
  U.curled=true;}
function dogUncurl(B){const S=B.userData.skel,J=B.userData.joints,U=B.userData;
  dogBarrelBend(B,0,1);dogSpineOff(B);
  J.chest.position.set(S.joints.chest[1],S.joints.chest[2],S.joints.chest[3]);J.chest.rotation.set(0,0,0,"XYZ");
  J.neck.rotation.set(J.neck.rotation.x,0,0);J.head.rotation.set(J.head.rotation.x,0,0,"XYZ");
  J.tail_1.rotation.set(J.tail_1.rotation.x,0,0,"XYZ");J.tail_2.rotation.set(J.tail_2.rotation.x,0,0);J.hips.position.x=0;J.hips.position.z=S.joints.hips[3];
  S.legs.forEach(([hp])=>{if(/^hind/.test(hp))J[hp].rotation.set(J[hp].rotation.x,0,0,"XYZ");});   /* the ring's hind legs drawn in (the next hold sets their swing) */
  B.children.forEach(o=>{const u=o.userData;if(u&&u.shadow&&u.restScale){o.scale.copy(u.restScale);o.position.copy(u.restPos);}});
  U.curled=false;}
const DOGJAW=1.0;   /* how far his jaw drops for a howl, in radians: far enough that the dark of his mouth shows under his muzzle from the side */
/* A DOG'S CHEST IS A CHEST, NOT A BALL (mq-v311; mended after the owner looked at the sitting pictures of 2026-11-30):
   the round part under the front of his trunk is flattened from front to back and a little narrower, no deeper than it was [across, down,
   front to back], as a cat's already is (CATBUILDS chestShape), so sitting it is the front of his chest between his fore legs
   and not a ball held there. A build that names its own chestShape keeps it */
const DOGCHEST=Object.freeze([0.9,1.05,0.55]);
const DOGSIT=0.55,DOGLAY=0.72;
/* A SITTING DOG'S HIND LEG (mq-v311; the owner's confirmed goal of 2026-11-30, the skeleton's second step), folded on its own
   bones as a dog folds it: his thigh out beside his flank and forward to his knee, his lower leg back and down from his knee to
   his hock on the ground, his foot forward from his hock flat on the ground, his paw under his knee. Worked out, not set by
   hand: his hock is put on the ground a little ahead of his hip (`ahead`, in thigh lengths) and his thigh and lower leg are
   the two bones that reach it, his knee forward; his foot is then laid level and his paw stands as it stands. `splay` is how
   far his thigh is turned out from his body (radians), so his haunch shows beside him; `haunch` is his thigh's muscle
   [along his thigh, front to back, across], in barrel radii, `seat` where its middle lies along his thigh, and `lift` how far
   it lies to the upper side of his thigh's bone (a share of its depth): his thigh's muscle lies over the bone, so sitting it
   stands on the ground and does not sink into it */
/* LYING DOWN, HIS HIPS ROLLED ONTO ONE SIDE (mq-v313; the owner's confirmed goal of 2026-11-30, the skeleton's third step, and his
   answer that the hips roll to one side since the curl grows from it): his chest stays down as a lying dog's, his fore legs out
   in front, and his hind quarters are rolled onto the hip away from the camera, so both hind legs lie out to the side he is
   seen from, folded as they fold sitting but laid over: thigh forward, lower leg back, foot forward. Each number is a pair,
   [his upper leg, the one beneath him]. His two hips are turned about his spine (`roll`, radians) and set `out` from it (times
   where they stand) and up (`lift`, in barrel radii): the upper one comes to rest on his flank, the under one beneath his
   middle, raised so its leg lies on the ground and not in it. `lean` is how far each leg's own plane is laid over from
   upright toward that side (radians): the upper leg comes down over his flank to the ground, the under one lies flat along it,
   reaching out past his belly. Then each leg's own fold: `thigh` forward from straight down its plane, `knee`, `hock`; and
   his paw is laid flat on the ground, its toes ahead and turned out by `toes` (radians).
   His upper thigh's haunch shows; the under one is beneath him. Only his hip joints are turned: his trunk, his tail and his
   fore quarters are as they lie */
const DOGLIE=Object.freeze({roll:Object.freeze([0.6,1.5]),out:Object.freeze([1.3,1.0]),lift:Object.freeze([0,0.15]),lean:Object.freeze([0.45,Math.PI/2]),thigh:Object.freeze([-0.85,-1.3]),knee:Object.freeze([1.45,0.5]),hock:Object.freeze([-2.1,-0.2]),toes:Object.freeze([0.2,0.45])});
function dogHindLie(B,S,J,hp,kn,an,mid,to){const G=DOGLIE,sd=/_l$/.test(hp)?1:-1,side=to===1||to===-1?to:B.userData.curlSide===-1?1:-1,   /* his legs lie out to the side the camera sees: his right when his card faces right */
    up=sd===side?0:1,ph=side*G.roll[up],r0=S.joints[hp],c=Math.cos(ph),n=Math.sin(ph);
  /* his under leg's hip is never laid lower than his paw's own height over the ground, so a slim trunk lying low does not sink his under paw (mq-v316) */
  const y0=(r0[1]*n+r0[2]*c)*G.out[up]+G.lift[up]*S.limb.barrel,pr=S.joints.hips[2]+r0[2]+S.joints[kn][2]+legDrop(S,kn,an),yj=up?Math.max(y0,pr-J.hips.position.y):y0;
  /* his upper leg is laid over just far enough that its paw rests on the ground: longer legs under a lower hip lean further (mq-v316) */
  let lean=G.lean[up];if(!up){const t=G.thigh[0],k=t+G.knee[0],h=k+G.hock[0],drop=boneLen(S,kn)*Math.cos(t)+boneLen(S,mid)*Math.cos(k)+boneLen(S,an)*Math.cos(h),have=J.hips.position.y+yj-pr;
    if(drop>1e-6&&drop*Math.cos(lean)>have)lean=Math.min(Math.PI/2,Math.acos(Math.max(0,Math.min(1,have/drop))));}
  J[hp].position.set((r0[1]*c-r0[2]*n)*G.out[up],yj,r0[3]);J[hp].rotation.set(G.thigh[up],0,side*lean,"ZXY");J[hp].userData.rolled=true;
  J[kn].rotation.set(G.knee[up],0,0);J[mid].rotation.set(G.hock[up],0,0);
  /* his paw lies flat on the ground whatever way his leg is laid over, its toes ahead and turned a little out (`toes`): the
     turn that takes his foot's own lie back out, then the turn out */
  {const T=dogHindLie.t||(dogHindLie.t=[new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Euler()]),[qa,qb,e]=T;
    qa.setFromEuler(e.set(G.thigh[up]+G.knee[up]+G.hock[up],0,side*lean,"ZXY")).invert();qb.setFromEuler(e.set(0,side*G.toes[up],0,"XYZ"));J[an].quaternion.copy(qa.multiply(qb));}
  if(!up)J[hp].children.forEach(o=>{if(o.isMesh&&o.userData.haunch)o.visible=true;if(o.isMesh&&o.userData.thigh)o.visible=false;});}
const DOGSITLEG=Object.freeze({ahead:0.45,knee:1.8,splay:0.55,haunch:Object.freeze([0.78,0.62,0.42]),seat:0.42,lift:0.55});
/* A HELD POSE ON A BENT HIND LEG (mq-v317; DOGHIND): sitting, lying and curled, a hind leg is posed as a straight leg's turns, every bone pointing where
   it would; laid onto the bent leg by taking each bone's own lean at rest back out (the thigh's ahead, the lower leg's back), so every bone points where
   the straight leg's would and his paw lies as it did. Standing and walking the walk sets it on its own bones (t3BodyPose) */
function boneLen(S,n){const j=S.joints[n];return Math.hypot(j[1],j[2],j[3]);}
function dogHindAs(S,J,hp,kn,mid){const k=S.joints[kn],h=S.joints[mid],a1=Math.atan2(k[3],-k[2]),a2=Math.atan2(h[3],-h[2]),X=new THREE.Vector3(1,0,0),
    T=dogHindAs.q||(dogHindAs.q=[new THREE.Quaternion(),new THREE.Quaternion()]),[qa,qb]=T;
  J[hp].quaternion.multiply(qa.setFromAxisAngle(X,a1));
  J[kn].quaternion.premultiply(qa.setFromAxisAngle(X,-a1)).multiply(qb.setFromAxisAngle(X,a2));
  J[mid].quaternion.premultiply(qa.setFromAxisAngle(X,-a2));}
function dogHindSit(S,J,hp,kn,an,mid,pitch,hy){const sd=/_l$/.test(hp)?1:-1,G=DOGSITLEG,f=boneLen(S,kn),t=boneLen(S,mid),
    rest=S.joints.hips[2]+S.joints[hp][2]+S.joints[kn][2]+legDrop(S,kn,an),Hy=hy+S.joints[hp][2]*Math.cos(pitch),
    dy=(rest-Hy)/Math.cos(G.splay),dz=G.ahead*f,D=Math.max(Math.abs(f-t)+1e-4,Math.min(f+t-1e-4,Math.hypot(dy,dz))),th=Math.atan2(dz,-dy),   /* his leg leans out, so it reaches a little further down its own line */
    al=Math.acos(Math.max(-1,Math.min(1,(f*f+D*D-t*t)/(2*f*D)))),be=Math.acos(Math.max(-1,Math.min(1,(f*f+t*t-D*D)/(2*f*t)))),
    wf0=-(th+al),wt0=wf0+Math.PI-be;   /* how far round from straight down his thigh and his lower leg point, forward under 0 */
  /* A HIND LEG ON ITS OWN BONES, SITTING (mq-v317; a build with `hind`): his thigh is set `knee` round from straight down (radians; past
     a quarter turn his knee rides a little above his hip, as a sitting dog's does), and his lower leg runs back and down from his knee to
     his hock on the ground. A real lower leg is long, and a hock set ahead of his hip (`ahead`, the rule of a leg on the old short bones)
     stood his knee upright */
  const r=Math.max(0,Math.min(t-1e-4,-dy-f*Math.cos(G.knee))),own=!!(S.build&&S.build.hind),wf=own?-G.knee:wf0,wt=own?Math.atan2(Math.sqrt(t*t-r*r),r):wt0;
  J[hp].rotation.set(wf+pitch,0,sd*G.splay,"XYZ");J[kn].rotation.set(wt-wf,0,0);J[mid].rotation.set(-Math.PI/2-wt,0,0);J[an].rotation.set(Math.PI/2,0,0);
  J[hp].children.forEach(o=>{if(o.isMesh&&o.userData.haunch)o.visible=true;if(o.isMesh&&o.userData.thigh)o.visible=false;});}
const CATLICK=1800;   /* ms a turn of a cat's grooming takes: licking its paw, then the paw over its ear (mq-v296) */   /* how high his hips are held, in barrel radii, sitting and lying */
/* A PAW IS A PAW'S SHAPE (mq-v313; docs/ANATOMY.md, "Paws"): four toes side by side at the front, the two middle ones ahead of
   the two outer ones, over one large pad; the whole of it oval, longer than wide, low (a real paw is about a third as high as
   his hock stands), narrower at the heel than across the toes; a hind paw a little smaller than a fore paw. Until mq-v313 it
   was an egg as tall as his leg is thick, with his foot's lower bone inside it, so a foot laid on the ground read as a ball.
   `tall`: its height, of the height its joint stands at (the egg was twice that); `long`: its length against its width;
   `ahead`: how far its middle lies ahead of its joint (widths); `hind`: a hind paw against a fore paw; `toe`: how far each toe
   stands out past the grooves between them; `lead`: how far the middle toes lead; `heel`: its width at the heel against its
   toes; `arch`: how far the toes' knuckles stand over the pad behind them */
const DOGPAW=Object.freeze({tall:0.78,long:1.22,ahead:0.36,hind:0.92,toe:0.1,lead:0.1,heel:0.82,arch:0.2});
/* A REAL PAW'S SHAPE (mq-v316; the owner's confirmed goal of 2026-12-03): lower, longer for its width, its toes more marked and its heel narrower than the first paw's, so it reads as a paw and not a mitten */
const PAWLOW=0.84;   /* a real paw is lower than it is wide: its height is this much of its width at most, in its own measures (0.95 as tall as wide once shaped), so a small dog on thin legs does not stand on a ball: the chihuahua's hind paw was 1.01, and no other paw reaches the bar (mq-v316) */
const DOGPAWREAL=Object.freeze({tall:0.44,sole:0.4,long:1.36,ahead:0.4,hind:0.92,toe:0.16,lead:0.18,heel:0.66,arch:0.32});
/* A MUSCLE IS PART OF HIM, NOT A PART ON HIM (the owner's confirmed goal of 2026-12-03): each lies almost flush with his trunk's side and rises out of it only where his trunk curves away, so it reads as a
   swell and leaves no ball at a joint and no edge against his rump or his chest: a leg's round top is kept inside its muscle, his thigh's back follows the round of his rump down, and his shoulder joint stands
   only a little ahead of his chest */
/* (`top`: a fore leg's and a hind leg's. `thigh`, the owner's lines of 2026-12-03: across, along, deep, how far down his thigh its middle is, how far outside it, how far behind it, and how much it narrows toward his knee) */
/* a shaped leg's round at its top (of the upper leg's), at its middle joint, at its hock or wrist and at its paw (of the lower leg's); and his thigh's muscle: across and deep (trunk rounds), along and how far down his thigh (thigh lengths), and how far outside it (trunk rounds) */
/* WHERE HIS SKIN AND A LEG LIE ALMOST IN ONE PLACE, THE LEG IS WHAT IS DRAWN (mq-v316): his trunk's skin is drawn a hair further from the eye
   than it is (a polygon offset, this many steps), so the two never cut each other into a ragged edge; the line where his leg comes out of his
   body is then one clean line. Nothing else lies that close under his skin */
const SKINOFF=3;
const DOGLEGSHAPE=Object.freeze({top:Object.freeze([0.86,0.9]),elbow:1.08,knee:1.02,mid:0.8,paw:0.7,ham:Object.freeze([1.6,1.15]),thigh:null,breast:Object.freeze([0.24,0.15,0,0.1,0.25,0.5]),arm:Object.freeze([1,0.2,0.5,0.21,0.04,0.1,0.03]),blend:Object.freeze([0.45,0.4,0.75,-0.02,0.5,3,0.42,0.1,-0.02])});   /* `thigh`: a separate muscle's numbers, none now (it stood proud of him however it was laid) */   /* `elbow`: his upper arm's round where it ends, fuller than his forearm starts, so the front of his chest keeps its shape over thin legs */   /* `ham`: how much deeper front to back than across his upper hind leg is, at his hip and at his knee: his thigh is the leg's own shape, broad and flat where it leaves his rump, and his rump is as wide as his thighs' tops (`tuck` in his build), so no muscle stands out of him */
function dogPawGeo(T0){const W=24,H=10,g=new THREE.SphereGeometry(1,W,H),p=g.attributes.position,T=T0||DOGPAW,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(Math.hypot(v.x,v.z)<1e-6)continue;
    const a=Math.atan2(v.x,v.z),aa=Math.abs(a),w=aa<=Math.PI/3?1:Math.max(0,1-(aa-Math.PI/3)/(Math.PI/12)),   /* a: round from straight ahead; his toes fill the front third each side of it */
      k=(1+T.toe*-Math.cos(12*a)*w)*(1+T.lead*Math.max(0,Math.cos(1.5*a))*(aa<Math.PI/3?1:0));   /* four toes at 15 and 45 degrees each side, a groove between each pair; the middle two lead */
    v.x*=k*(1-(1-T.heel)*Math.max(0,-Math.cos(a)));v.z*=k;
    if(v.y<0&&typeof T.sole==="number"&&T.sole>0&&T.sole<1)v.y=-Math.pow(-v.y,T.sole);   /* `sole`: his pad let down flat on the ground, not a ball's underside (under 1; none is the ball) */
    if(v.y>0)v.y*=1+T.arch*w*Math.max(0,Math.cos(a))-T.arch*Math.max(0,-Math.cos(a));   /* his knuckles stand a little over the pad; his heel is lower */
    p.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();
  /* the ball's seam: its first and last column are the same places, so their normals are made the same and no line shows */
  {const n=g.attributes.normal,x=new THREE.Vector3(),y=new THREE.Vector3();
    for(let r=0;r<=H;r++){const i0=r*(W+1),i1=i0+W;x.fromBufferAttribute(n,i0).add(y.fromBufferAttribute(n,i1)).normalize();n.setXYZ(i0,x.x,x.y,x.z);n.setXYZ(i1,x.x,x.y,x.z);}}
  return g;}
/* a hip rolled onto his side (dogHindLie) is put back where his skeleton keeps it, turned as it stands, and his paw's turn with it */
function dogHipBack(S,J,hp,an){if(!J[hp]||!J[hp].userData.rolled)return;const r0=S.joints[hp];J[hp].position.set(r0[1],r0[2],r0[3]);J[hp].rotation.set(J[hp].rotation.x,0,0,"XYZ");if(J[an])J[an].rotation.set(0,0,0);J[hp].userData.rolled=false;}
/* HIS FORE LEGS, SITTING AND LYING, ON THEIR OWN BONES (mq-v316; a build with `fore`). Sitting: his upper arm swung toward upright from
   how it stands (`sit`, radians), his forearm straight down, and his trunk pitched just so far that his fore paws stand on the ground.
   Lying: his elbow on the ground behind his shoulder joint, his forearm out ahead along the ground (`dip`: how far its end is let down) */
const DOGFOREPOSE=Object.freeze({sit:-0.45,dip:0.04,jump:Object.freeze([-2.05,2.75,1.3])});   /* `jump`: over the bar, the turn of his upper arm forward, of his forearm back up under it, and of his wrist: a tighter or looser tuck is these three numbers (the first try was -1.8, 2.3, 0.8) */
const DOGJUMPHIND=Object.freeze([0.3,1.25]);   /* over the bar: the turn of his hock and of his hind paw, so his paw points back along his leg */
/* sitting, of his trunk's pitch: how much of it his neck's bend takes back, and how much more his skull nods, so his head is carried about level */
const DOGNECKSIT=Object.freeze([0.8,0.15]);
function dogHold(B,held,howl,t){
  const S=B.userData.skel,J=B.userData.joints,b=S.build||DOGBUILDS.beagle,A=S.joints.hips[2],zc=S.joints.spine[3]+S.joints.chest[3];
  const rest=j=>(j.userData.rest||0);
  /* a body that was curled is put back first, before this hold sets him, so nothing the hold sets (a cat's hind legs splayed
     on its back, the first frame after a curl) is taken back after it; a body that was never curled is not touched */
  if(held!=="curl"&&B.userData.curled)dogUncurl(B);
  J.chest.children.forEach(o=>{if(o.isMesh&&o.userData.shoulder)o.visible=true;});
  S.legs.forEach(([hp,,an,,mid])=>{if(!mid||!J[mid])return;if(!(held==="stand"&&/^fore/.test(hp)))J[mid].rotation.set(0,0,0);   /* standing and walking, a fore leg's wrist is the walk's to bend (a paw set down on a step, t3BodyPose) */
    J[hp].rotation.z=0;J[hp].children.forEach(o=>{if(o.isMesh&&o.userData.haunch)o.visible=false;if(o.isMesh&&o.userData.thigh)o.visible=true;});
    dogHipBack(S,J,hp,an);});   /* a hold that folds his hind leg on its own bones (sitting, lying) sets these again below */
  let fs=0,pitch=0,neck=0,head=0,roll=0,tail=rest(J.tail_1),tail2=rest(J.tail_2),shut=false,wide=1;
  const groom=held==="groom";   /* a cat grooming sits as it sits, then its head and a fore paw groom (below) (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats) */
  if(held==="sit"||groom){const hy=S.limb.barrel*DOGSIT;pitch=Math.asin(Math.max(0,Math.min(0.95,(A-hy)/Math.max(0.01,zc))));
    if(b.fore){const f=S.joints.fore_l,u=S.joints.elbow_l;fs=DOGFOREPOSE.sit;const dy=u[2]*Math.cos(fs)-u[3]*Math.sin(fs),g=p=>hy+(zc+f[3])*Math.sin(p)+f[2]*Math.cos(p)+dy-(A+f[2]+u[2]);
      let lo=0,hi=1.35;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(g(m)<0)lo=m;else hi=m;}pitch=(lo+hi)/2;}
    J.hips.position.y=hy;neck=pitch*0.75;tail=pitch-1.3;tail2=0.45;
    if(b.neckBase===true){neck=pitch*DOGNECKSIT[0];head=pitch*DOGNECKSIT[1];}
    /* a cat sits as its card sits (mq-v296): its tail still up, held as it stands against the lean of its hips, and its eyes
       shut. Fields of its build (CATBUILDS: sitTail, sitShut); no dog names them, so every dog sits as before */
    if(b.sitTail==="up"){tail=rest(J.tail_1)+pitch;tail2=rest(J.tail_2);}
    if(b.sitShut===true)shut=!howl;
    S.legs.forEach(([hp,kn,an,,mid])=>{if(/^fore/.test(hp)){J[hp].rotation.set(pitch+fs,0,0);J[kn].rotation.set(-fs,0,0);J[an].rotation.set(0,0,0);}
      else if(mid&&J[mid])dogHindSit(S,J,hp,kn,an,mid,pitch,hy);
      else{J[hp].rotation.set(pitch-Math.PI/2,0,0);J[kn].rotation.set(0.5,0,0);J[an].rotation.set(Math.PI/2-0.5,0,0);}});}
  else if(dogDown(held)){J.hips.position.y=S.limb.barrel*DOGLAY;neck=0.7;head=-0.4;tail=-1.3;tail2=0.45;shut=!howl;wide=typeof b.lie==="number"&&isFinite(b.lie)?Math.max(1,Math.min(1.4,b.lie)):1;
    S.legs.forEach(([hp,kn,an,,mid])=>{if(/^fore/.test(hp)&&b.fore){const f=S.joints[hp],u=S.joints[kn],d=Math.max(0,J.hips.position.y+f[2]-S.limb.leg*0.9),dp=DOGFOREPOSE.dip;
        let lo=0,hi=1.5;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(-(u[2]*Math.cos(m)-u[3]*Math.sin(m))>d)lo=m;else hi=m;}const ps=(lo+hi)/2;
        J[hp].rotation.set(ps,0,0);J[kn].rotation.set(-Math.PI/2-ps+dp,0,0);J[an].rotation.set(Math.PI/2-dp,0,0);}
      else if(/^fore/.test(hp)){J[hp].rotation.set(-Math.PI/2+0.22,0,0);J[kn].rotation.set(0,0,0);J[an].rotation.set(Math.PI/2-0.22,0,0);}
      else if(held==="lay"&&mid&&J[mid])dogHindLie(B,S,J,hp,kn,an,mid);
      else{J[hp].rotation.set(-Math.PI/2+0.3,0,0);J[kn].rotation.set(2.3,0,0);J[an].rotation.set(Math.PI/2-2.6,0,0);}});}
  /* ASLEEP ON ITS BACK (round two; a cat's): rolled right over, its belly up and its four paws in the air, the fore paws folded
     at its chest, its head laid back with its face to the sky and its eyes shut, its tail along the ground behind it */
  let over=0;
  if(held==="back"){over=Math.PI;J.hips.position.y=S.limb.barrel*1.12;neck=Math.PI/2-0.5;head=0.1;roll=0.35;tail=-1.15;tail2=-0.15;shut=true;
    S.legs.forEach(([hp,kn,an])=>{const sd=/_l$/.test(hp)?1:-1;
      if(/^fore/.test(hp)){J[hp].rotation.set(-0.75,0,sd*0.3);J[kn].rotation.set(1.7,0,0);J[an].rotation.set(0,0,0);}
      else{J[hp].rotation.set(0.55,0,sd*0.5);J[kn].rotation.set(-1.1,0,0);J[an].rotation.set(0,0,0);}});}
  if(howl){neck-=0.45;head-=0.5;}
  /* GROOMING (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats), rule 6: its head down to its near fore paw, raised up in front of its face; a lick, a small bob of the
     head, for two thirds of each turn (CATLICK), then the paw wiped up over its ear, the head tipped to meet it; eyes shut */
  if(groom){const u=((t%CATLICK)+CATLICK)%CATLICK/CATLICK,wipe=u>2/3,nl=B.userData.groomSide==="l",fr=nl?J.fore_l:J.fore_r,wr=nl?J.elbow_l:J.elbow_r;   /* the fore paw on the camera's side, as the card shows its near paw (groomSide, t3DogBodies) */
    neck+=0.3;head+=wipe?0.75:0.55+0.12*Math.sin(t/120);shut=true;
    tail=pitch-1.3;tail2=0.45;   /* its tail laid down round it, as the grooming card curls it round its feet */
    if(fr&&wr){fr.rotation.set(pitch-(wipe?3.05:2.7),0,(nl?-1:1)*(wipe?0.35:0.15));wr.rotation.set(wipe?0.9:1.4,0,0);}
    if(wipe)roll=(nl?1:-1)*0.55;}   /* the wipe: its head tipped to that side, bringing its ear down to the paw */
  J.hips.rotation.x=-pitch;J.hips.rotation.z=over;J.neck.rotation.x=0;J.head.rotation.x=head;dogNeckBend(J,b,neck);J.head.rotation.z=roll;   /* roll: 0 for every dog and every pose but a cat's wipe */J.tail_1.rotation.x=tail;J.tail_2.rotation.x=tail2;
  if(J.jaw)J.jaw.rotation.x=howl?DOGJAW:0;
  B.traverse(o=>{if(!o.isMesh)return;const u=o.userData;
    if(u.wears==="eye"){if(u.open===undefined)u.open=o.scale.y;o.scale.y=u.open*(shut?0.22:1);}
    if(u.wears==="shine")o.visible=!shut;
    if(u.trunk&&u.trunk!=="spine"){if(u.wide===undefined)u.wide=o.scale.x;o.scale.x=u.wide*(u.trunk==="chest"?wide:1+(wide-1)*0.5);}
    /* lying down, an upright ear relaxes back along his skull, as a resting dog lays his ears (mq-v281) */
    if(u.upEar){if(u.restX===undefined){u.restX=o.rotation.x;u.restZ=o.rotation.z;}const cu=held==="curl"?dogCurlAngles(B):null;o.rotation.x=u.restX+(cu?cu.ear:dogDown(held)&&!howl?-0.75:0);
      o.rotation.z=u.restZ+(cu&&typeof cu.flat==="number"&&isFinite(cu.flat)?Math.sign(u.restZ||-(u.restP?u.restP.x:o.position.x))*cu.flat:0);   /* the ring: an upright ear also laid out flat against his skull (`flat`, more of its splay), none in the first version */
      /* the ring (`earBase`, head sizes; none in the first version): the ear turned back from where it leaves his skull, that far
         under its middle, not from its middle, so laid back it lies along the back of his skull and his neck, its tip inside his
         head's outline, and nothing of it is left standing on top of his head as a brim. Set from where it was made on every frame */
      const eb=cu?curlNum(cu,"earBase"):null;
      if(eb!==null||u.restP){if(!u.restP)u.restP=o.position.clone();o.position.copy(u.restP);
        if(eb!==null){const b=new THREE.Vector3(0,-eb*(u.earR||0),0),r0=b.clone().applyEuler(new THREE.Euler(u.restX,o.rotation.y,u.restZ)),r1=b.clone().applyEuler(o.rotation);o.position.add(r0).sub(r1);}}}});
  if(held==="curl")dogCurlHold(B);   /* after his chest has filled out, which the bend reads (dogUncurl, the way back, runs first, above) */
  if(held!=="stand"&&b.hind)S.legs.forEach(([hp,kn,,,mid])=>{if(/^hind/.test(hp)&&mid&&J[mid])dogHindAs(S,J,hp,kn,mid);});
  /* his note: over his head while he howls, rising and falling as his card's does */
  const n=B.userData.note;if(n){n.visible=howl;if(howl){B.updateWorldMatrix(true,true);const hp=B.worldToLocal(J.head.getWorldPosition(new THREE.Vector3()));
    n.position.set(hp.x,hp.y+(S.build&&S.build.fore?S.head*1.1+n.scale.y*0.6:S.head*2.1)+Math.sin(t/200)*0.02,hp.z);   /* clear of the top of a smaller head by the note's own size */}}}
/* HIS EARS MOVE (mq-v284; the owner's confirmed goals of 2026-11-20). Each dog's ears carry one number, how pricked they are
   (userData.ear, 0 laid back, 1 pricked), sprung toward the aim t3DogBodies sets each frame: pricked when he howls, is happy,
   shows his love or has just been met; pricked a little when you stand near and he is not facing away; at ease otherwise; laid
   back lying down. The spring is a little loose (EARDAMP), so an ear overshoots and settles as a real one does, and its speed is
   his personality (EARSPRING): an eager dog pricks fast, an aloof one slowly and never all the way. Now and then an ear twitches.
   On the ears, by kind:
     · a folded ear unfolds as he pricks it (earBend, re-laid only when its bend moves, so a still ear costs nothing);
     · an upright ear tips back a little at ease and stands when pricked;
     · a drop ear lifts and spreads a little when pricked, and swings as he trots */
const EARSPRING=Object.freeze({eager:14,patient:8,aloof:3}),EARDAMP=0.45,EARTWITCH=[3000,7000],EARTWITCHKICK=0.25;
function dogEars(B,P,held,moving,phase){const U=B.userData,dt=U.earHold?0:Math.min(0.05,Math.max(0,U.dt||0)),now=P&&isFinite(P.t)?P.t:0;   /* earHold: a check holds his ears where they are while it compares two frames */
  const aim=dogDown(held)?0:(typeof U.earAim==="number"?U.earAim:0.35),k=U.earSpeed||EARSPRING.patient;
  let e=typeof U.ear==="number"?U.ear:aim,v=U.earV||0;
  if(dt>0){v+=(k*k*(aim-e)-2*EARDAMP*k*v)*dt;e+=v*dt;}
  if(U.twitchAt===undefined)U.twitchAt=now+EARTWITCH[0]+DICE.roll("body")*(EARTWITCH[1]-EARTWITCH[0]);
  if(dt>0&&now>=U.twitchAt){if(!dogDown(held))v+=k*EARTWITCHKICK;U.twitchAt=now+EARTWITCH[0]+DICE.roll("body")*(EARTWITCH[1]-EARTWITCH[0]);}
  if(Math.abs(e-aim)<0.002&&Math.abs(v)<0.002){e=aim;v=0;}
  U.ear=e;U.earV=v;const perk=Math.max(0,Math.min(1.15,e)),up=Math.max(0,Math.min(1,(perk-0.4)/0.6));
  const dl=held==="curl"?dogCurlAngles(B).dropEar:null,dropLie=Array.isArray(dl)&&(dl.length===4||dl.length===6)&&dl.every(Number.isFinite)?dl:null;   /* a drop ear's place curled up, where the curl's table names one (the ring's; none in the first version) */
  B.traverse(o=>{if(!o.isMesh)return;const u=o.userData;
    if(u.foldable){const A=EARBEND*(1-0.9*up);if(Math.abs((u.bend||0)-A)>0.01)earBend(o,A);}
    if(u.upEar&&!dogDown(held))o.rotation.x+=-0.3*(1-Math.min(1,perk));
    if(u.dropEar){const sd=u.dropEar,lift=Math.max(0,perk-0.5);o.rotation.set(0.12-0.35*lift,0,sd*(0.16+0.3*lift)+(moving?sd*0.12*Math.sin(phase*2):0));}});
  /* AN EAR LISTENS FROM ITS ROOT (mq-v285; the owner's word of 2026-11-21). A dog moves an ear with the small muscles at its base:
     the root of a drop ear lifts a little as he pricks it (EARROOTLIFT of his head), comes forward, and turns toward what he
     listens to (U.earLook, the side it lies on, set by t3DogBodies); while he is alert it shifts back and forth now and then,
     and the more excited he is, the harder it listens: further forward and turned further toward it */
  const alert=Math.max(0,Math.min(1,(perk-0.4)/0.6)),look=typeof U.earLook==="number"&&isFinite(U.earLook)?Math.max(-1,Math.min(1,U.earLook)):0;
  B.traverse(o=>{const u=o.userData;if(u.earRoot===undefined)return;const sd=u.earRoot,sway=alert*EARLISTEN*Math.sin(now/700+sd*1.7)*(0.5+0.5*Math.sin(now/2300));
    o.position.y=u.restY+u.r*EARROOTLIFT*alert;
    o.rotation.set(-EARFORWARD*alert+sway,look*EARTURN*alert*(look*sd>0?1:0.6),sd*0.22*alert);
    /* curled in the ring (`dropEar`), swung from its root: the ear on his high side forward and flat over his cheek, the one under his
       head back and flat along the ground; set again each frame, so nothing is left to put back */
    if(dropLie){const lo=sd===(U.curlSide===-1?-1:1)?2:0;o.rotation.set(dropLie[lo],dropLie.length===6?sd*dropLie[4+lo/2]:0,sd*dropLie[lo+1]);}});}
const EARROOTLIFT=0.16,EARFORWARD=0.45,EARTURN=0.7,EARLISTEN=0.12;
/* THE REST OF HIS POSES (mq-v278, the owner's confirmed goal of 2026-11-19: his body in every pose his card draws), laid over
   the hold dogHold set, each read off the same pose and clock his card reads:
     · DIGGING, standing: his head down to the ground and his fore paws scraping turn about, as fast as his card's paw
       (DOGDIG), and three crumbs of earth flying back from them.
     · OVER THE BAR: his fore legs tucked under his chest and his hind legs stretched out behind, as far as he is lifted
       (the lift itself is his position, set in t3DogBodies, from the same arc his card rises on).
     · HIS HEARTS: one over his head while he is happy, three rising and fading while he shows his love, as his card's do.
   Through the poles nothing is held differently: his record takes the side step (gearSway), and his body stands where his
   record is. Inside the tunnel he is not drawn at all (t3DogBodies). */
/* does he stand facing away (mq-v279)? Only where the world asks for a dog's personality, only standing idle (no step, no job,
   not following you, not sitting, lying, digging, howling, on the course), and only until he is met, or while an aloof dog
   is still ignoring you */
function dogAway(cr,P,nw){if(CATK.has(cr.kind))return catAway(cr,nw);   /* a cat faces away sitting and grooming, until it is met (mq-v296) */
  if(typeof personaOf!=="function"||!personaOf(cr))return false;
  if(cr.moving||cr.task||cr.follow||!P||P.sit||P.lay||P.dig||P.sniff||P.howl||P.hid||P.lift||P.side)return false;
  return !cr.metT||nw<(cr.turnT||0);}
const DOGJUMP=1;   /* how high his body rises over the bar, as a share of his card's arc: 1 is his card's height (the owner's word of
                     2026-11-19: high enough for now; raise this one number for a higher jump, and his legs tuck by the same arc) */
const DOGSNIFF=[0.7,0.3,0.06];   /* sniffing, in radians: his neck let down, his head tipped down, and how far his nose bobs */
const DOGDIG=70;   /* ms a scrape of his fore paws takes a turn, his card's (drawBeagle's dig) */
function dogMore(B,P,held,t){
  const S=B.userData.skel,J=B.userData.joints,U=B.userData,px=0.92/32;if(!S||!J)return;
  const dig=!!(P&&P.dig)&&held==="stand",hop=P&&isFinite(P.lift)&&P.lift>0?Math.min(1,P.lift/DOGHOP):0;
  /* his nose to the ground (mq-v287, dogPose's sniff, a step of his routines): his neck and head let down as far as for a
     hole and a little more, and his nose working, a small quick bob, as his card's head bobs */
  if(P&&P.sniff&&held==="stand"&&!dig){dogNeckBend(J,B.userData.skel.build,DOGSNIFF[0]);J.head.rotation.x+=DOGSNIFF[1]+DOGSNIFF[2]*Math.sin(t/110);}
  if(dig){const a=Math.sin(t/DOGDIG),nb=B.userData.skel.build;dogNeckBend(J,nb,nb&&nb.neckBase===true?1.1:0.55);J.head.rotation.x+=0.25;   /* a neck that turns from its base shares its bend with his skull, so it is given twice the bend to bring his head as low */
    [["fore_l","elbow_l",a],["fore_r","elbow_r",-a]].forEach(([hp,kn,k])=>{J[hp].rotation.x=-0.35+0.45*k;J[kn].rotation.x=0.55*(1-k)/2;});}
  /* over the bar on a fore leg's own bones (mq-v316; DOGFOREPOSE.jump): his upper arm swung forward, his forearm folded back up under it and his wrist bent, so his fore paws are tucked to his chest */
  if(hop){S.legs.forEach(([hp,kn,an,,mid])=>{if(/^fore/.test(hp)&&S.build&&S.build.fore&&mid&&J[mid]){const q=DOGFOREPOSE.jump;J[hp].rotation.x=q[0]*hop;J[kn].rotation.x=q[1]*hop;J[mid].rotation.x=q[2]*hop;}
      else if(/^fore/.test(hp)){J[hp].rotation.x=-1.4*hop;J[kn].rotation.x=1.9*hop;}
      else{J[hp].rotation.x=1.2*hop;J[kn].rotation.x=-0.3*hop;
        /* his hind paws pointed (mq-v316; the owner's confirmed goal of 2026-12-03; DOGJUMPHIND): over the bar his hock opens and his paw is let out in line with his leg, its toes back, where it was held flat as on the ground */
        if(mid&&J[mid]&&S.build&&S.build.fore){J[mid].rotation.x=DOGJUMPHIND[0]*hop;J[an].rotation.x=J[an].rotation.x*(1-hop)+DOGJUMPHIND[1]*hop;}}});}
  B.updateWorldMatrix(true,true);
  /* the hearts spread across the screen, as on his card: left and right along the camera's own right, whichever way he faces */
  const hw=J.head.getWorldPosition(new THREE.Vector3()),sc=B.scale.x||1,cr=T3.cam?new THREE.Vector3(1,0,0).applyQuaternion(T3.cam.quaternion).setY(0).normalize():new THREE.Vector3(1,0,0);
  (U.hearts||[]).forEach((h,i)=>{const love=!!(P&&P.love),show=love||(!!(P&&P.happy)&&i===0);h.visible=show;if(!show)return;
    const at=love?[[-8,0],[0,-3],[8,1]][i]:[-5,1],rise=love?((t/150+i*30)%14)*0.5:0;
    const w=hw.clone().addScaledVector(cr,at[0]*px*sc*1.6);w.y+=(S.head*2.1+(-at[1]+rise)*px)*sc;h.position.copy(B.worldToLocal(w));
    h.material.opacity=love?0.45+0.55*Math.abs(Math.sin(t/260+i*1.9)):1;});
  /* his thought bubble over his head and to one side, while he stands facing away (dogAway, set each frame by t3DogBodies) */
  if(U.bubble){const on=!!U.away&&!(P&&(P.howl||P.love||P.happy));U.bubble.visible=on;
    if(on){const w=hw.clone().addScaledVector(cr,S.head*2.2*sc);w.y+=S.head*3.2*sc;U.bubble.position.copy(B.worldToLocal(w));}}
  /* the earth flies up and out ahead of his scraping paws, where his card throws it, and falls back */
  (U.dirt||[]).forEach((d,i)=>{d.visible=dig;if(!dig)return;const paw=J[i===1?"fpaw_r":"fpaw_l"];if(!paw)return;
    const pp=B.worldToLocal(paw.getWorldPosition(new THREE.Vector3())),f=((t/300)+i/3)%1;
    d.position.set(pp.x+(i-1)*3*px,0.02+f*(1-f)*4*0.16,pp.z+0.06+f*0.16);d.rotation.set(f*6,f*4,0);});}
/* each frame, before the animals' cards are listed: which dogs stand as bodies, each where his record puts him, facing the
   way his last step went. Answers the set of dogs whose cards are not to be drawn (t3Actors). A dog's body is kept while he
   is in this world and hidden while he is his card, made again when his look changes, and thrown away when he leaves */
const CATEARPET=2200;   /* how long a cat's ears stay pricked after it is petted: as long as its heart line shows (2.2 s) (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats) */
function t3DogBodies(dt){
  const on=T3.dogOn||(T3.dogOn=new Map()),shown=new Set();
  const drop=cr=>{const B=on.get(cr);if(B){B.parent&&B.parent.remove(B);t3Dispose(B);}on.delete(cr);};
  if(!DOGBODYON&&!CATBODYON){[...on.keys()].forEach(drop);T3.dogShown=shown;return shown;}
  /* THE CATS TOO (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats): a world that names cat in its BODYTAKE has every cat of the critters stand as a body by the dogs' own
     rule (no distance limit where ANIMALREACH says so, up to ANIMALMAX, one made per quiet moment, the nearest first, its card
     standing in until then), each kind counted on its own, so a cat never takes a dog's place among the bodies, nor a dog a
     cat's. A world that names only dog has its dogs exactly as before and every cat its card */
  const bodyKind=cr=>DOGK.has(cr.kind)?(DOGBODYON?"dog":null):CATK.has(cr.kind)?(CATBODYON?"cat":null):null;
  if(!bodyScreenOK()){on.forEach(B=>{B.visible=false;});T3.dogShown=shown;return shown;}   /* a screen too small for bodies (BODYSCREEN): their cards, the bodies kept for a turn back */
  const[qx,qy]=focusXY(),nw=wNow(),t=Date.now(),w=CW(),sc=T3PERSON/0.92;
  const pick=k=>CRIT.filter(cr=>cr.world===world&&bodyKind(cr)===k).map(cr=>{const P=dogPose(cr,nw,t),d=Math.hypot(cr.fx-qx,cr.fy-qy);
      return{cr,P,d,ok:dogBodyWants(cr,P)&&d<=dogBodyReach()+(on.has(cr)&&on.get(cr).visible?BODYHYST:0)};})
    .filter(e=>e.ok).sort((a,b)=>a.d-b.d).slice(0,dogBodyMax());
  const want=pick("dog").concat(pick("cat")).sort((a,b)=>a.d-b.d);   /* each kind to its own ceiling, then all made nearest first */
  const far=dogBodyReach()>DOGNEAR;let made=0;   /* past DOGNEAR, the bodies are made a few a frame, the nearest first (mq-v283) */
  const keep=new Set(want.map(e=>e.cr));
  [...on.keys()].forEach(cr=>{if(keep.has(cr))return;if(cr.world!==world||!CRIT.includes(cr))drop(cr);else on.get(cr).visible=false;});
  want.forEach(({cr,P})=>{const lk=CATK.has(cr.kind)?catLookOf(cr):dogLookOf(cr),key=JSON.stringify(lk);let B=on.get(cr);
    if(B&&(B.userData.key!==key||B.parent!==T3.scene)){drop(cr);B=null;}
    if(!B){if(far&&made>=DOGMAKEFRAME)return;   /* his card stands in until his turn to be made */
      B=dogMake(dogSkeleton(lk.kind,lk.height),lk);B.userData.key=key;T3.scene.add(B);on.set(cr,B);made++;}
    const S=B.userData.skel,lift=stairLift(w,Math.round(cr.fx),Math.round(cr.fy)),[hx,hy]=P.heading;
    if(hx||hy)B.userData.yaw=Math.atan2(hx,hy);else if(B.userData.yaw===undefined)B.userData.yaw=Math.atan2(P.face<0?-1:1,0);
    /* HIS PERSONALITY'S FIRST POSE (mq-v279, where the world asks for personalities): until he is met, and while an aloof dog
       goes on ignoring you, standing idle he faces away from the camera, thinking of something of his own; once met he turns
       to you, eager with a wag */
    B.userData.away=dogAway(cr,P,nw);
    if(B.userData.away){B.userData.yaw=Math.atan2(cr.fx+0.5-T3.cam.position.x,cr.fy+0.5-T3.cam.position.z);B.userData.turned=false;}
    else if(cr.metT&&!B.userData.turned&&!cr.moving){B.userData.turned=true;B.userData.yaw=Math.atan2(px+0.5-(cr.fx+0.5),py+0.5-(cr.fy+0.5));
      if(cr.persona==="eager"&&!(cr.happyT>nw))cr.happyT=nw+1500;
      if(CATK.has(cr.kind))cr.stretchT=nw+CATSTRETCH;}   /* a cat turns to you with a short stretch, its ears pricked (mq-v296) */
    /* ASLEEP ON ITS BACK, SIDEWAYS TO THE CAMERA (round two; the owner's answer of 2026-11-24): seen from its feet, four paws up
       read as a rabbit's ears, so a cat on its back lies across the camera's line of sight, as in the side view he approved,
       turned the shorter way from where it was facing. Only "back" turns it; no dog is ever held so */
    if(P.held==="back"){const c=Math.atan2(cr.fx+0.5-T3.cam.position.x,cr.fy+0.5-T3.cam.position.z),y=B.userData.yaw||0,
      d=a=>Math.abs(Math.atan2(Math.sin(a-y),Math.cos(a-y)));B.userData.yaw=d(c+Math.PI/2)<=d(c-Math.PI/2)?c+Math.PI/2:c-Math.PI/2;}
    /* his pace follows his speed, held to a dog's (DOGSTEPS), as the person's is held to a person's: the ground he covered
       and the time it took are handed in, never read here; a jump (a door) is not walked */
    const at=B.userData.at,go=at?Math.hypot(cr.fx-at[0],cr.fy-at[1]):0;B.userData.at=[cr.fx,cr.fy];
    if(cr.moving&&go>0&&go<1&&dt>0){const n=Math.min(DOGSTEPS[1],Math.max(DOGSTEPS[0],go/dt/(2*S.stride*sc)));
      B.userData.phase=(B.userData.phase||0)+Math.PI*n*dt;}
    /* inside the tunnel nothing of him shows, body or card, as his card shows nothing there; over the bar he rises on the
       arc his card rises on (gearPose's hop, card pixels, one being T3PERSON/32 of a square) (mq-v278) */
    B.visible=!P.hid;B.position.set(cr.fx+0.5,lift+(isFinite(P.lift)&&P.lift>0?P.lift*T3PERSON/32*DOGJUMP:0),cr.fy+0.5);B.rotation.set(0,B.userData.yaw,0);B.scale.setScalar(sc);
    t3BodyLight(B);
    /* he is walking from his first step until a moment after his last (DOGREST): his record says he moves only while
       each step lasts, and between two steps of one walk his legs would otherwise snap to standing and back */
    B.userData.still=cr.moving?0:(B.userData.still===undefined?Infinity:B.userData.still+(dt>0?dt:0));
    /* how pricked his ears should be (mq-v284, dogEars), and how fast he pricks them, by his personality */
    {const pe=typeof personaOf==="function"?personaOf(cr):null,close=Math.hypot(cr.fx-px,cr.fy-py)<=2.5,
       excited=!!(P.howl||P.happy||P.love||(cr.metT&&nw-cr.metT<2500));
      let aim=excited?1:(P.sniff||(close&&!B.userData.away)?0.75:0.35);
      /* A CAT'S EARS (mq-v296; the owner's confirmed goal of 2026-11-22 on the cats), rule 7: pricked when petted (while its heart line shows, CATEARPET) or just met; a little when you
         stand near; at ease while it sits or grooms; the same spring and twitch as a dog's */
      if(CATK.has(cr.kind)){const pet=typeof cr.petT==="number"&&nw-cr.petT>=0&&nw-cr.petT<CATEARPET,met=!!(cr.metT&&nw-cr.metT<2500);
        aim=pet||met?1:(P.sit||P.held==="groom")?0.35:close&&!B.userData.away?0.75:0.35;}   /* nose down on a scent, his ears are as keen as when you stand near (mq-v287) */if(pe==="aloof")aim=Math.min(aim,0.55);
      B.userData.earAim=aim;B.userData.earSpeed=EARSPRING[pe]||EARSPRING.patient;B.userData.dt=dt;
      /* which way he listens (mq-v285): toward you, from -1 (his left) to 1 (his right), as his head faces */
      {const yw=B.userData.yaw||0,dx=px+0.5-(cr.fx+0.5),dz=py+0.5-(cr.fy+0.5),ang=Math.atan2(dx,dz)-yw;B.userData.earLook=Math.sin(ang);}}
    /* which of its fore paws a cat grooms with: the one on the camera's side (its left is (cos yaw, -sin yaw)) (mq-v296) */
    if(CATK.has(cr.kind)){const yw=B.userData.yaw||0,cx=T3.cam.position.x-(cr.fx+0.5),cz=T3.cam.position.z-(cr.fy+0.5);B.userData.groomSide=Math.cos(yw)*cx-Math.sin(yw)*cz>0?"l":"r";}
    t3DogPose(B,P,B.userData.phase||0,B.userData.still<DOGREST,(x,z)=>stairLift(w,Math.floor(x),Math.floor(z)));
    shown.add(cr);});
  T3.dogShown=shown;return shown;}
/* ---- THE PARROT'S BODY (mq-v297; the owner's confirmed goals of 2026-11-23 on the parrot) ----
   The macaw the owner shaped in the session, made from the same measures as his card (LOROFORM, engine/engine.js): ONE SMOOTH
   FORM where a bird is one form (body, tail, head, bill: rings along a spine, skinned, loroLoft), and SEPARATE PIECES where a
   bird is made of pieces (each feather of the wing its own blade, hung from the wing's one joint at the shoulder, so the wing
   can open later without a rebuild). The bare face is paint on the head, not a part. His three settings (loroBuildOf: size,
   fluff, wrap) are read here; nothing else is typed twice */
function loroLoft(rings,seg,paint,tex){seg=seg||14;const pos=[],col=[],uv=[],idx=[],V=THREE.Vector3,n=rings.length,S1=seg+1;
  const C=rings.map(r=>new V(...r.c)),D=rings.map((r,i)=>{const t=C[Math.min(n-1,i+1)].clone().sub(C[Math.max(0,i-1)]);if(t.lengthSq()<1e-12)t.set(0,-1,0);t.normalize();
    const d=new V(0,-t.z,t.y);if(d.lengthSq()<1e-9)d.set(0,0,1);return d.normalize();});
  const at=(f,u)=>{const i=Math.min(n-2,Math.max(0,Math.floor(f))),k=Math.min(1,Math.max(0,f-i)),r0=rings[i],r1=rings[i+1],th=Math.PI/2+u*Math.PI*2,
      a=r0.a+(r1.a-r0.a)*k,b=r0.b+(r1.b-r0.b)*k,c=C[i].clone().lerp(C[i+1],k),dd=D[i].clone().lerp(D[i+1],k).normalize();
    return c.add(new V(a*Math.cos(th),0,0)).addScaledVector(dd,b*Math.sin(th));};
  rings.forEach((r,i)=>{for(let k=0;k<=seg;k++){const th=Math.PI/2+k/seg*Math.PI*2,o=new V(r.a*Math.cos(th),0,0).addScaledVector(D[i],r.b*Math.sin(th)),p=C[i].clone().add(o);
      pos.push(p.x,p.y,p.z);uv.push(k/seg,i/(n-1));const c=new THREE.Color(r.front&&o.z>0.25*r.b?r.front:r.col);col.push(c.r,c.g,c.b);}});
  for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=i*S1+k,b=a+1,c=a+S1,e=b+S1;idx.push(a,c,b,b,c,e);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  {const N=g.attributes.normal;for(let i=0;i<n;i++){const a=i*S1,b=a+seg,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l);}N.needsUpdate=true;}   /* no seam in the light */
  let m;
  if(tex&&paint){ /* A COAT IS PAINTED, NOT BUILT: the colour lying on this form is paint on a small sheet wrapped round it */
    const[w,h]=tex,cv=document.createElement("canvas");cv.width=w;cv.height=h;const cg=cv.getContext("2d"),im=cg.createImageData(w,h),D=im.data,rgb=Object.create(null);
    const rgbOf=c=>rgb[c]||(rgb[c]=(k=>[Math.round(k.r*255),Math.round(k.g*255),Math.round(k.b*255)])(new THREE.Color(c)));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=at((1-(y+0.5)/h)*(n-1),(x+0.5)/w),c=rgbOf(paint(p.x,p.y,p.z,rings[0].col)),i=(y*w+x)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=255;}
    cg.putImageData(im,0,0);   /* the whole sheet in one paint, not a rectangle a pixel */
    const t=new THREE.CanvasTexture(cv);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
    m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));}
  else m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  m.userData.base=new THREE.Color("#FFFFFF");return m;}
/* the parts a pose moves are kept on the root: H (the head), T (the body on its lean), the two wings, P (his facing) */
function loroMake(L){const C=loroCoatOf(L),Bd=loroBuildOf(L),G=new THREE.Group();G.name="parrotbody";
  const add=(geo,c,x,y,z,s,r,par)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:new THREE.Color(c)}));m.userData.base=new THREE.Color(c);m.position.set(x,y,z);if(s)m.scale.set(...s);if(r)m.rotation.set(...r);(par||G).add(m);return m;};
  const sph=(r,w,h)=>new THREE.SphereGeometry(r,w||18,h||14),R=(y,z,a,b,col,x,front)=>({c:[x||0,y,z],a,b,col,front});
  /* A BRANCH (mq-v298; the owner's confirmed goal of 2026-11-23 on the town's parrot): a small twig grown out of a potted plant's
     bush toward the street, rising a little to its tip under his feet, two leaves along it; its root deep in the leaves */
  if(L.perch==="branch"){const tw=add(new THREE.CylinderGeometry(0.0055,0.0085,0.24,8),"#6B4A2B",0,-0.02,-0.11,null,[Math.PI/2-0.18,0,0]);
    [[-0.07,1],[-0.16,-1]].forEach(([z,sd])=>add(new THREE.SphereGeometry(0.018,10,8),"#4F8A3A",sd*0.016,-0.012+z*0.18,z,[0.45,0.18,1],[0.2,sd*0.5,sd*0.4]));
    add(new THREE.SphereGeometry(0.0075,8,6),"#6B4A2B",0,-0.006,0.004);}
  if(L.perch==="rod"){add(new THREE.BoxGeometry(0.05,0.05,0.012),"#3E434B",0,-0.008,-0.2);   /* the rod from the wall: a plate, the rod straight out, a ball at its end */
    add(new THREE.CylinderGeometry(0.008,0.008,0.21,10),"#5A5F68",0,-0.008,-0.095,null,[Math.PI/2,0,0]);add(new THREE.SphereGeometry(0.0095,10,8),"#5A5F68",0,-0.008,0.01);}
  const P=new THREE.Group();G.add(P);
  const LEAN=LOROFORM.lean,T=new THREE.Group();T.rotation.x=LEAN;P.add(T);
  /* THE BODY: neck, shoulders, a deep chest, the belly drawn in to the vent; his feathers as full as his build says */
  const BODY=loroBodyRows(Bd.fluff),F=C.front||null;
  T.add(loroLoft(BODY.map(([y,z,a,b])=>R(y,z,a,b,C.body,0,F)),18));
  const wide=y=>{for(let i=0;i<BODY.length-1;i++){const[y0,,a0]=BODY[i],[y1,,a1]=BODY[i+1];if(y<=y0&&y>=y1)return a1+(a0-a1)*(y-y1)/(y0-y1||1);}return 0.006;};
  /* THE TAIL: as long as the rest of him, tapering to a point; the outer feathers shorter, under the long middle ones */
  T.add(loroLoft([R(0.014,-0.010,0,0,C.under),R(0.006,-0.011,0.0125,0.0028,C.under),R(-0.045,-0.016,0.0085,0.0024,C.under),R(-0.092,-0.021,0.0035,0.0016,C.under),R(-0.104,-0.022,0,0,C.under)],10));
  T.add(loroLoft([R(0.016,-0.006,0,0,C.tail),R(0.008,-0.007,0.0098,0.0040,C.tail),R(-0.050,-0.012,0.0068,0.0030,C.tail),R(-0.115,-0.018,0.0034,0.0020,C.tail),R(-0.158,-0.022,0.0009,0.0008,C.tail),R(-0.164,-0.0225,0,0,C.tail)],10));
  /* THE WINGS, folded, made as a wing is: a rounded shoulder; a row of covert feathers tipped a second colour; the long flight
     feathers, each its own blade, the hindmost longest. Every feather hangs from the wing's joint at the shoulder (W). WRAP (his
     build) turns each wing about the spine, round the body toward his breast */
  const dark=(c,k)=>"#"+new THREE.Color(c).multiplyScalar(k).getHexString();
  const feather=(len,w,col,tip,th)=>loroLoft([{c:[0,0,0],a:0,b:0,col},{c:[0,-len*0.10,0],a:th||0.0013,b:w*0.72,col},{c:[0,-len*0.42,0],a:th||0.0013,b:w,col},
      {c:[0,-len*0.74,0],a:(th||0.0013)*0.9,b:w*0.80,col},{c:[0,-len*0.74,0],a:(th||0.0013)*0.9,b:w*0.80,col:tip||col},{c:[0,-len*0.93,0],a:(th||0.0013)*0.6,b:w*0.42,col:tip||col},{c:[0,-len,0],a:0,b:0,col:tip||col}],8);
  const wings=[-1,1].map(sd=>{const W=new THREE.Group(),Rw=wide(0.150)+0.0020,wr=Bd.wrap*0.9;
    W.position.set(sd*Rw*Math.cos(wr),0.150,-0.002+Rw*Math.sin(wr));W.rotation.set(0,sd*wr,-sd*0.067);W.userData.wing=sd;W.userData.rest=W.rotation.z;T.add(W);
    const put=(m,x,y,z,lean)=>{m.position.set(sd*x,y,z);m.rotation.x=lean;W.add(m);return m;};
    [[-0.0240,0.152,0.03],[-0.0192,0.136,0.05],[-0.0144,0.118,0.07],[-0.0096,0.100,0.09],[-0.0048,0.082,0.11],[0.0000,0.066,0.14]]
      .forEach(([z,len,lean],i)=>put(feather(len,0.0060,i%2?dark(C.prim,0.84):C.prim),0,-0.074,z,lean));
    [[-0.0235,0.06],[-0.0155,0.09],[-0.0075,0.12],[0.0005,0.16],[0.0085,0.21]]
      .forEach(([z,lean],i)=>put(feather(0.062,0.0078,i%2?dark(C.band,0.93):C.band,C.edge||dark(C.band,0.8)),0.0013,-0.036,z,lean));
    put(add(sph(0.0215),C.shoulder,0,0,0,[0.17,1.12,1.0],null,W),0.0008,-0.024,-0.0045,-0.08);
    [[-0.0205,0.05],[-0.0105,0.09],[-0.0005,0.13],[0.0095,0.18]].forEach(([z,lean],i)=>put(feather(0.022,0.0080,i%2?dark(C.shoulder,0.92):C.shoulder),0.0022,-0.030,z,lean));
    return W;});
  /* THE HEAD on its neck, the forehead full over the bill's root; the bare face painted on it, round the eye and down to the jaw */
  const H=new THREE.Group();H.position.set(0,0.186,0.011);H.rotation.x=-0.22;H.scale.setScalar(1.07);T.add(H);
  {const rings=[],N=26,ZB=-0.0205,ZF=0.0278;
    for(let i=0;i<=N;i++){const z=ZB+(ZF-ZB)*i/N,w=Math.min(1,Math.max(0,(z+0.010)/(ZF+0.010))),up=0.0108*w*w*(3-2*w);
      if(z<0.001){const t=(z-0.001)/0.0216,k=Math.pow(Math.max(0,1-t*t),0.46);rings.push({c:[0,0.001+up,z],a:0.0165*k,b:0.0178*k,col:C.head});}
      else{const t=(z-0.001)/(ZF-0.001);rings.push({c:[0,0.001+up,z],a:0.0165*Math.pow(Math.max(0,1-t*t),0.42),b:0.0178*Math.pow(Math.max(0,1-t*t),0.5),col:C.head});}}
    const face=(x,y,z)=>Math.abs(x)>0.0040&&(Math.pow((z-0.0112)/0.0112,2)+Math.pow((y+0.0036)/0.0124,2)<1||Math.pow((z-0.0122)/0.0086,2)+Math.pow((y-0.0062)/0.0106,2)<1);
    const crown=(x,y,z)=>C.crown&&y>0.010&&z>0.004;
    H.add(loroLoft(rings,30,(x,y,z,base)=>face(x,y,z)?C.face:crown(x,y,z)?C.crown:base,[256,176]));}
  if(C.throat)add(sph(0.010),C.throat,0,-0.0135,0.009,[1,0.6,0.9],null,H);
  [-1,1].forEach(sd=>{const E=new THREE.Group();E.position.set(sd*0.0131,0.0118,0.0128);E.rotation.set(0,sd*0.3,sd*0.42);H.add(E);   /* the eye: high on the head's side, forward */
    if(C.ring)add(sph(0.0046,10,8),C.ring,0,0,0,[0.35,1,1],null,E);
    add(sph(0.0026,10,8),C.iris,sd*0.0003,0,0.0002,[0.45,1,1],null,E);add(sph(0.0013,8,6),"#151215",sd*0.0011,0,0.0004,[0.5,1,1],null,E);});
  /* THE BILL: the upper a horn on an arc, deep and full along its top, hooked to a sharp point; the lower short and dark */
  {const cz=0.0120,cy=-0.0115,RR=0.0178,rings=[],N=18;
    rings.push({c:[0,cy+RR*Math.cos(-0.75),cz+RR*Math.sin(-0.75)],a:0,b:0,col:C.beak});
    for(let i=0;i<=N;i++){const t=i/N,a=(-15+152*t)*Math.PI/180,u=(t-0.06)/0.70,in0=Math.min(1,t/0.14),e=0.0042*Math.pow(1-t,1.6)*in0*in0*(3-2*in0)+(u>0&&u<1?0.0031*Math.pow(Math.sin(Math.PI*u),2):0),rr=RR+e/2;
      rings.push({c:[0,cy+rr*Math.cos(a),cz+rr*Math.sin(a)],a:i===N?0:0.0070*Math.pow(1-t,0.62)+e*0.25,b:i===N?0:0.0105*Math.pow(1-t,0.78)+e/2,col:C.beak});}
    H.add(loroLoft(rings,18));
    add(sph(0.0080,12,10),C.low,0,-0.0172,0.0165,[0.9,0.75,1.1],[0.25,0,0],H);add(sph(0.0050,10,8),C.beakDark,0,-0.0112,0.0190,[1.3,0.8,1.0],null,H);}
  /* THE FEET: short legs out of his feathers, two toes forward and two back round the perch */
  {const A=new THREE.Vector3(0,0.034,0.010).applyAxisAngle(new THREE.Vector3(1,0,0),LEAN);T.position.set(0,0.013-A.y,-A.z);
    [-0.0085,0.0085].forEach(x=>{add(new THREE.CylinderGeometry(0.0046,0.0040,0.012,8),C.feet,x,0.005,0,null,null,P);
      add(sph(0.0100,10,8),C.front||C.body,x,0.017,-0.001,[0.95,1.15,1.05],null,P);
      [[1,0.45],[1,-0.45],[-1,0.45],[-1,-0.45]].forEach(([f,dx])=>add(new THREE.TorusGeometry(0.0106,0.0027,6,10,Math.PI*0.72),C.feet,x+dx*0.0042,-0.008,0,null,[0,Math.PI/2,f>0?Math.PI*0.25:Math.PI*1.03],P));});}
  G.scale.setScalar(LOROFORM.scale*Bd.size);
  G.userData={H,T,P,wings,key:JSON.stringify([L.coat,Bd,L.perch])};return G;}
/* his pose this frame, from the clocks alone: the head's bob, his preening (head round over his back, that wing lifted), and
   his facing: across his perch, his bill toward his record's face; turned from you while he is away (not yet met) */
function loroPose(G,L,R,away){const{H,P,wings}=G.userData,face=L.face<0?-1:1,pre=R.preen||0;
  P.rotation.y=face*Math.PI/2+(away?-face*0.55:0);
  if(pre>0){const sd=away?-1:1,k=Math.min(1,pre*1.6);H.rotation.order="YXZ";H.rotation.set(-0.22+(0.95+0.22)*k,sd*2.55*k,0);H.position.set(sd*0.010*k,0.186-0.006*k,0.011-0.007*k);
    wings.forEach(W=>{W.rotation.z=W.userData.rest+(W.userData.wing===sd?sd*0.22*k:0);});}
  else{H.rotation.order="XYZ";H.rotation.set(-0.22+(R.nod||0)*0.035,0,0);H.position.set(0,0.186,0.011);wings.forEach(W=>{W.rotation.z=W.userData.rest;});}}
/* EACH FRAME: which parrots stand as bodies, each on his perch. A parrot with a coat in a world that takes the parrot's body,
   on a screen that takes bodies, on a day that is not the alebrijes' painted night; any other parrot is his card. Answers the
   set whose cards t3Actors leaves out, so he is never drawn twice or not at all */
/* A BIRD'S BUBBLE OVER ITS BODY (mq-v297): its card's own bubble (birdBubble) drawn once on a sheet and hung over it while it is busy,
   not yet met; dropped with the body.
   CLEAR OF ITS HEAD, IN EVERY CAMERA (mq-v319; the owner's confirmed goal of 2026-12-05 on the pigeon's thought bubbles): the bubble
   was hung a fixed height over the bird's feet (the pigeon 0.42, the parrot 0.32, the others 0.3) and a little toward one side of
   the street, and from the 3D camera's height its lowest drawn point came down over the head. Measured on a laptop's screen
   with the old heights, at every quarter turn and the eighths between, near and far, from one square off and three: the
   pigeon's bubble came lower than the top of her head in all 128 views (by half a pixel to 15), the parrot's in 92 of 128,
   the hummingbird's in 106 of 128, a butterfly's in 10 of 256, over an opened wing. Now one rule places every bird's bubble, for any bird at any size: from the
   middle of its head (U.H; a butterfly has none, so its whole small self, U.F), up the camera's own up by
     · the head's reach: the farthest any drawn point of the head lies from its middle, measured once from its meshes (t3Reach)
       and taken at the head's scale now, then widened to the top of the head's outline as the camera sees it from where it
       stands (a ball's outline seen from off its axis reaches a little past its radius);
     · one card pixel of air (T3PERSON/32);
     · the bubble's own drop: how far below the sheet's middle its lowest drawn pixel is, measured once on the sheet (t3BubLow),
       the little trail of thought dots included.
   Moved up the camera's up at the head's own depth, the bubble's lowest point is above the head's highest point on screen
   whichever way the camera is turned and however near it comes (the engine check asks it: "a bird's bubble"); a little to the
   camera's right, as the card's bubble sits right of the card. The 2D card's own bubble (birdBubble) already clears each
   bird's head and is unchanged */
function t3Reach(part){part.updateWorldMatrix(true,true);const inv=new THREE.Matrix4().copy(part.matrixWorld).invert(),M=new THREE.Matrix4(),v=new THREE.Vector3();let r=0;
  part.traverse(m=>{if(!m.isMesh)return;M.multiplyMatrices(inv,m.matrixWorld);const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++)r=Math.max(r,v.fromBufferAttribute(a,i).applyMatrix4(M).length());});
  return r;}
function t3BubLow(c,size){const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
  for(let y=c.height-1;y>=0;y--)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>T3ALPHA*255)return ((y+1)/c.height-0.5)*size;
  return 0;}
/* its five scratch vectors are made on first use, not as the file loads: a world without the 3D camera (the gauge's two flat
   cameras) loads this file without three.js, and a THREE read at the top level threw there and left every later top-level name
   unreadable (mq-v319, found in review before it shipped) */
function t3BirdBubble(B,cr,away){const U=B.userData;
  if(away&&!U.bub){const c=document.createElement("canvas");c.width=64;c.height=64;const g=c.getContext("2d");g.scale(2,2);birdBubble(g,cr,-8,0,18);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t3Tex(c),transparent:true,alphaTest:T3ALPHA}));sp.scale.set(0.42,0.42,1);T3.scene.add(sp);U.bub=sp;U.bubLow=t3BubLow(c,0.42);}
  if(!U.bub)return;U.bub.visible=away;if(!away)return;
  const part=U.H||U.F||B,cam=T3.cam,[c,s,up,fw,rt]=T3.bubV||(T3.bubV=[0,1,2,3,4].map(()=>new THREE.Vector3()));
  if(U.reach===undefined)U.reach=t3Reach(part);
  part.updateWorldMatrix(true,false);
  /* hung from where the head rests, not where it is this moment (U.Hrest, in the head's parent's frame): the pigeon pecks while
     she is busy, her head dropped 2.2 card pixels and back every second or so, and a bubble hung from the head itself jumped
     with it. Her peck only lowers her head, so a bubble that clears it at rest clears it pecking. A head whose pose does
     not move while the bubble is up (the parrot holds his preen, the hummingbird's head rides its body) hangs it from itself */
  if(U.Hrest&&part.parent)c.copy(U.Hrest).applyMatrix4(part.parent.matrixWorld);else c.setFromMatrixPosition(part.matrixWorld);
  const r=U.reach*s.setFromMatrixScale(part.matrixWorld).x;
  up.set(0,1,0).applyQuaternion(cam.quaternion);fw.set(0,0,-1).applyQuaternion(cam.quaternion);rt.set(1,0,0).applyQuaternion(cam.quaternion);
  s.subVectors(c,cam.position);const Z=s.dot(fw),y=s.dot(up),d=Math.hypot(y,Z);
  const top=Z>0&&d>r?Z*Math.tan(Math.min(1.5,Math.atan2(y,Z)+Math.asin(r/d)))-y:r;   /* the outline's top over the head's middle, at its depth */
  U.bub.position.copy(c).addScaledVector(up,top+T3PERSON/32+U.bubLow).addScaledVector(rt,0.04);}
const t3BirdDrop=B=>{const bb=B.userData&&B.userData.bub;if(bb){bb.parent&&bb.parent.remove(bb);t3Dispose(bb);}};
function t3LoroBodies(){const on=T3.loroOn||(T3.loroOn=new Map()),shown=new Set();
  const drop=cr=>{const B=on.get(cr);if(B){B.parent&&B.parent.remove(B);t3Dispose(B);t3BirdDrop(B);}on.delete(cr);};
  const want=LOROBODYON&&bodyScreenOK()?CRIT.filter(cr=>cr.kind==="loro"&&cr.world===world&&loroCoatOf(cr)&&!dogPaintCard(cr)).slice(0,ANIMALMAX_ONE()):[];
  const keep=new Set(want);[...on.keys()].forEach(cr=>{if(!keep.has(cr))drop(cr);});
  const nw=wNow();
  want.forEach(cr=>{let B=on.get(cr);const key=JSON.stringify([cr.coat,loroBuildOf(cr),cr.perch]);
    if(B&&(B.userData.key!==key||B.parent!==T3.scene)){drop(cr);B=null;}
    if(!B){B=loroMake(cr);T3.scene.add(B);on.set(cr,B);}
    const at=Array.isArray(cr.perchAt)?cr.perchAt:[0.5,0.6];   /* where on his square the perch is: along the wall, and its height */
    /* on a rod, its plate flat on the wall's face (the wall's face at the square's edge); on a branch, out of the bush toward the
       street by the record's third number (how far from the square's middle, in squares) */
    B.position.set(cr.x+at[0],at[1],cr.y+(cr.perch==="rod"?1+0.206*LOROFORM.scale*loroBuildOf(cr).size:0.5+(cr.perch==="branch"&&isFinite(at[2])?at[2]:0)));
    const away=loroAway(cr,nw);loroPose(B,cr,bodyRide("loro",cr),away);t3BodyLight(B);B.visible=true;shown.add(cr);t3BirdBubble(B,cr,away);});
  T3.loroShown=shown;return shown;}
const ANIMALMAX_ONE=()=>typeof DOGBODYCEIL==="number"?DOGBODYCEIL:24;   /* the ceiling every animal's bodies share (24) */
/* ---- THE SMALL BIRDS' AND THE BUTTERFLIES' BODIES (mq-v297; the owner's confirmed goal of 2026-11-23 on the birds) ----
   Each draws what its card draws, in its card's colours, at its card's size (one card pixel is T3PERSON/32 of a square): the
   pigeon walks, pecks and lifts off the tram's line with her wing folded; the hummingbird hovers, its wings a pale blur; a
   butterfly bobs and opens and closes its four wings. Smooth forms by the parrot's own skin (loroLoft).
   THE HUMMINGBIRD AT ITS LENGTH, ITS WINGS A FANNED BLUR (mq-v321; the owner's confirmed goal of 2026-12-05): its body, wings and all,
   is scaled whole to its length in BIRDLONG (engine/engine.js), beak tip to tail tip, and hovers where it hovered; each wing is
   the blur of its stroke, a pale fan swept from the shoulder, with the wing itself at both ends of the stroke and a faint one
   in the middle (colibriBeat lights the end the stroke is at). Its card is drawn as before */
function smallBirdMake(cr){const G=new THREE.Group(),px=T3PERSON/32,U={};G.name="birdbody";
  const add=(geo,c,x,y,z,s,r,par,op)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:new THREE.Color(c),transparent:op!==undefined,opacity:op===undefined?1:op,side:THREE.DoubleSide}));
    m.userData.base=new THREE.Color(c);m.position.set(x,y,z);if(s)m.scale.set(...s);if(r)m.rotation.set(...r);(par||G).add(m);return m;};
  const sph=r=>new THREE.SphereGeometry(r,16,12),R=(y,z,a,b,col)=>({c:[0,y,z],a,b,col});
  const F=new THREE.Group();G.add(F);U.F=F;   /* her facing: +z is where her beak points */
  if(cr.kind==="pigeon"){   /* the card: body #8B8F98, a folded wing #767A84, a green head #5E8F6E, a yellow beak, orange legs */
    const B=new THREE.Group();F.add(B);U.B=B;
    B.add(loroLoft([R(10.2*px,0.6*px,0,0,"#8B8F98"),R(9.6*px,1.4*px,2.6*px,2.8*px,"#8B8F98"),R(7.6*px,0.8*px,3.4*px,4.4*px,"#8B8F98"),R(5.6*px,-0.6*px,2.8*px,3.6*px,"#8B8F98"),R(4.4*px,-3.2*px,1.2*px,1.6*px,"#8B8F98"),R(4.0*px,-5.6*px,0,0,"#767A84")],14));
    [-1,1].forEach(sd=>add(sph(2.4*px),"#767A84",sd*2.6*px,7.4*px,-1.0*px,[0.35,0.9,1.4],[-0.35,0,0],B));   /* her wings, folded, as her card's */
    const H=new THREE.Group();H.position.set(0,10.0*px,2.8*px);B.add(H);U.H=H;U.Hrest=H.position.clone();   /* where her head rests: her bubble hangs from here (t3BirdBubble) */
    add(sph(2.2*px),"#5E8F6E",0,0,0,[0.95,1,1.1],null,H);add(new THREE.ConeGeometry(0.55*px,1.9*px,8),"#E0B45C",0,-0.3*px,2.6*px,null,[Math.PI/2,0,0],H);
    [-1,1].forEach(sd=>add(sph(0.45*px),"#26202B",sd*1.5*px,0.5*px,1.0*px,null,null,H));
    [-1,1].forEach(sd=>add(new THREE.CylinderGeometry(0.4*px,0.4*px,2.6*px,6),"#E0662B",sd*1.2*px,1.3*px,0,null,null,F));}
  else if(cr.kind==="colibri"){   /* the card: body in its colour, a blue tail, a pink-red head, a long dark beak, a pale blur of wings */
    const c=cr.c||"#3FA88F",B=new THREE.Group();F.add(B);U.B=B;B.scale.setScalar(BIRDLONG.colibri/BIRDLONGAT.colibri);   /* at its length */
    B.add(loroLoft([R(1.6*px,3.4*px,0,0,c),R(1.4*px,2.4*px,2.0*px,2.0*px,c),R(0,0,2.4*px,2.4*px,c),R(-0.8*px,-2.4*px,1.6*px,1.6*px,c),R(-1.2*px,-3.6*px,0,0,c)],12));
    add(new THREE.ConeGeometry(1.2*px,3.6*px,4),"#2C5FA8",0,-1.6*px,-4.6*px,[1,1,0.35],[-Math.PI/2-0.5,0,0],B);
    const H=new THREE.Group();H.position.set(0,1.4*px,3.0*px);B.add(H);U.H=H;add(sph(1.7*px),"#C4586B",0,0,0,null,null,H);
    add(new THREE.CylinderGeometry(0.25*px,0.18*px,4.4*px,6),"#26202B",0,-0.3*px,3.6*px,null,[Math.PI/2,0,0],H);[-1,1].forEach(sd=>add(sph(0.4*px),"#26202B",sd*1.2*px,0.4*px,0.8*px,null,null,H));
    /* each wing a fan in the plane of its stroke (Pl: up from the shoulder, from forward to back, leaning out), its two ends and its
       middle a blade; drawn without writing depth, so the fans and blades show through each other as a blur does */
    const Rw=7.4*px,a0=0.42,a1=Math.PI-0.42,see=m=>{m.material.depthWrite=false;return m;};U.fan=[];
    U.W=[-1,1].map(sd=>{const W=new THREE.Group();W.position.set(sd*1.5*px,1.9*px,0.6*px);W.rotation.z=-sd*0.55;B.add(W);
      const Pl=new THREE.Group();Pl.rotation.y=Math.PI/2;W.add(Pl);
      const blade=(a,col,op)=>see(add(new THREE.CircleGeometry(1,16),col,Math.cos(a)*Rw*0.5,Math.sin(a)*Rw*0.5,0.0005,[Rw*0.5,0.95*px,1],[0,0,a],Pl,op));
      U.fan.push({fan:see(add(new THREE.CircleGeometry(Rw,24,a0,a1-a0),"#EAF6F2",0,0,0,null,null,Pl,0.42)),
        e0:blade(a0+0.05,"#5F8379",0.85),e1:blade(a1-0.05,"#5F8379",0.85),mid:blade(Math.PI/2,"#9CB8AE",0.3)});return W;});}
  else {   /* a butterfly: four wings in its colour, the lower ones at three quarters, a dark body */
    const c=cr.c||"#E4A7D8";add(new THREE.CylinderGeometry(0.7*px,0.6*px,6.5*px,6),"#26202B",0,0,0,null,[Math.PI/2,0,0],F);
    U.W=[-1,1].map(sd=>{const W=new THREE.Group();F.add(W);
      add(new THREE.CircleGeometry(1,18),c,sd*2.8*px,0,-1.4*px,[3.1*px,2.6*px,1],[-Math.PI/2,0,0],W);
      add(new THREE.CircleGeometry(1,18),c,sd*2.3*px,0,1.8*px,[2.4*px,2.0*px,1],[-Math.PI/2,0,0],W,0.75);W.userData.sd=sd;return W;});}
  G.userData=U;return G;}
/* the hummingbird's wings at the moment t (ms): the blade at the end of the stroke the wing is at is the brighter, the fan breathes */
function colibriBeat(U,t){const st=Math.sin(t/23),wg=Math.abs(Math.sin(t/55));
  U.fan.forEach(f=>{f.e0.material.opacity=0.55+0.35*Math.max(0,st);f.e1.material.opacity=0.55+0.35*Math.max(0,-st);f.fan.material.opacity=0.36+0.12*wg;});}
function t3SmallBirdBodies(){const on=T3.birdOn||(T3.birdOn=new Map()),shown=new Set(),nw=wNow(),t=Date.now(),px=T3PERSON/32;
  const drop=cr=>{const B=on.get(cr);if(B){B.parent&&B.parent.remove(B);t3Dispose(B);t3BirdDrop(B);}on.delete(cr);};
  const ok=cr=>cr.world===world&&BIRDBODY[cr.kind]&&bodyTakes(BIRDBODY[cr.kind])&&!dogPaintCard(cr);
  const want=bodyScreenOK()?CRIT.filter(ok).slice(0,ANIMALMAX_ONE()):[],keep=new Set(want);
  [...on.keys()].forEach(cr=>{if(!keep.has(cr))drop(cr);});
  want.forEach(cr=>{let B=on.get(cr);if(B&&B.parent!==T3.scene){drop(cr);B=null;}
    if(!B){B=smallBirdMake(cr);T3.scene.add(B);on.set(cr,B);}
    const U=B.userData,k=cr.kind,Rd=bodyRide(k,cr),w=CW(),lift=stairLift(w,Math.round(cr.fx),Math.round(cr.fy));
    /* her facing: her card faces left or right (face); her body the way her last step went, or her card's way */
    const hx=cr.dx||0,hy=cr.dy||0;if(cr.moving&&(hx||hy))U.yaw=Math.atan2(hx,hy);else if(U.yaw===undefined||!cr.moving&&cr.face!==U.face)U.yaw=Math.atan2(cr.face<0?-1:1,0);U.face=cr.face;
    const away=birdAway(cr,nw);if(away)U.yaw=Math.atan2(cr.fx+0.5-T3.cam.position.x,cr.fy+0.5-T3.cam.position.z);   /* not yet met: from you */
    B.rotation.set(0,U.yaw,0);
    if(k==="pigeon"){B.position.set(cr.fx+0.5,lift+(Rd.lift||0)*px,cr.fy+0.5);U.H.position.y=(10.0-(Rd.nod||0))*px;U.H.rotation.x=(Rd.nod||0)*0.18;}
    else if(k==="colibri"){B.position.set(cr.fx+0.5,lift+(18-Rd.body)*px,cr.fy+0.5);colibriBeat(U,t);}
    else{B.position.set(cr.fx+0.5,lift+(17-Rd.body)*px,cr.fy+0.5);const fl=Math.abs(Math.sin(t/90));U.W.forEach(W=>{W.rotation.z=W.userData.sd*(1-fl)*1.2;});}
    t3BodyLight(B);B.visible=true;shown.add(cr);t3BirdBubble(B,cr,away);});
  T3.birdShown=shown;return shown;}
/* ---- THE OTHER PEOPLE'S BODIES (mq-v274): a person a world names stands as a body, as you do ----
   A world that names people in its own PEOPLETAKE list (engine/engine.js) sees each of them, near the camera's focus in the 3D
   camera, as a jointed body made from their look, by the same maker as the body of the person you steer: their shirt, skin,
   hair and style, their outfit, pattern and colours, and their own body choices (`body` in their look). Everyone else is a
   card, as before, and a world that names nobody draws exactly what it drew before.
   WHAT DECIDES IT, each in one place:
     · WHO (t3PeopleBodies): a person of this world whose `npc` the list names, within PEOPLENEAR squares of the camera's focus
       (and BODYHYST more once standing as a body, so the edge does not flicker). At most PEOPLEMAX at once, the nearest first.
     · WHEN THEIR BODY IS MADE: a few at a time while the page is idle (t3PeopleMake, one body each time the browser says it
       has a moment), the nearest first, so a street of them does not stall the frame they come into view in. Until it is
       made, their card stands in, exactly as before.
     · KEPT BETWEEN ROOMS (mq-v293; the owner's confirmed goal of 2026-11-22 on faster bodies): a body made in one room is kept,
       hidden, when he leaves it, so walking back in shows its people as bodies from the first frame, with no card standing in.
       Until mq-v292 leaving a room threw every body away, and coming back made them again one at a time, their cards first.
       Bounded as the 3D scenes are (T3CACHE): at most PEOPLEKEEP bodies at once, and past it the bodies of other rooms are
       thrown away, the one shown longest ago first; the people of the room he is in are never thrown away for it. A body
       whose look changed while he was away is made again, as before, and the body of someone no longer in their room is
       thrown away.
     · WHAT THEY ARE MADE FROM: npcWhimsy, the look their card is painted with (the theme's tint on the shirt included), so the
       body wears the card's colours, and its hard hat (mq-v277). A change to the look makes the body again.
     · HOW THEY STAND AND WALK: t3BodyPose, the walk of the person you steer, its pace held to a person's (BODYSTEPS). Walking,
       a body faces where it walks; standing, it faces the camera, as its card always does; at a window, it stands up against
       its counter and faces the street (PEOPLEWIN).
     · THEIR SIGNS: the card's marks (the mark of something to say, an emote) are painted by the card's own painter with the card
       itself left out, lifted so they stand just above that body's head (PEOPLEMARK).
     · THROUGH A WALL: as their card, which a wall hides: only the person you steer is drawn through one (t3BodyThrough), so
       their parts are taken off the layer it draws again and leave no mark on the screen (t3PeopleMake); and one who stands
       nearer the camera than he does is drawn again over him, only where he is, as a nearer card is (t3BodyThrough).
   NOT DONE HERE: any pose but standing and walking (people have no other today); a body for a person no list names; and the
   people of the other cameras, which draw cards as before. */
const PEOPLENEAR=8;   /* squares from the camera's focus within which a named person is a body, not a card */
const PEOPLEMAX=12;   /* the most people who stand as bodies at once */
/* the most bodies kept at once, shown or kept for a room he has left (KEPT BETWEEN ROOMS, above). The session's number, for the
   owner's yes: a body was measured at about 1 MB, so 24 is about 24 MB, the people of the room he is in and of the room or two
   before it (PEOPLEMAX of them stand at once) */
const PEOPLEKEEP=24;
/* THEIR MARKS ABOVE THEIR HEADS (the owner's word on the first pictures, 2026-11-17: the marks overlapped the bodies). A card's
   mark is painted from 28 of its 32 pixels up (drawSayMark's lowest row, measured), which is beside a card's head and over a
   body's: the twelve's bodies stand 1.00 to 1.15 tall, against 0.92 to 1.15 for their cards. So a body's marks are lifted until
   their lowest row is PEOPLEMARKGAP above the top of that body, measured once when it is made (userData.top) */
const PEOPLEMARK=28/32,PEOPLEMARKGAP=0.05;
/* AT A WINDOW (the owner's word on the same pictures: a person at a window did not look right). A person who works inside a wall (`win`,
   winAt in engine/engine.js) stands where the map puts them, in the middle of the square, and the 3D camera builds their counter
   at the street edge of it (grep "a person at work inside this wall"): a body there stood whole above the counter, feet and all.
   Their body stands PEOPLEWIN toward the street, up against the counter so it hides them to the waist, and faces the street */
const PEOPLEWIN=0.2;
const peopleKey=lk=>[lk.skin,lk.hair,lk.shirt,lk.outfit,lk.pattern,hairStyleOf(lk),beardOf(lk),lk.hat||"",JSON.stringify(bodyChoicesOf(lk.body))].concat(lk.robot?["robot"]:[]).concat(garmentsOf(lk).length?["wear:"+garmentsOf(lk).join(",")]:[]).join("|")+bodyStartKey();   /* the hat is in it from mq-v277; a tin man from mq-v303 (A TIN MAN'S BODY), added only to his own key so every other key is the string it was; what a look wears from mq-v304 (THE HOODED JACKET), added only for a look that wears something, for the same reason */
/* ---- THE LIGHT STAND-IN (mq-v294; the owner's confirmed goal of 2026-11-22 on the light stand-in body) ----
   A full body takes time to make (its head, scalp and hair are painted), so until it is made a person a world names stood as
   their card. A world that names `person` in its own LIGHTTAKE list (engine/engine.js) has, instead, a LIGHT BODY stand in,
   made at once, in the very frame they come into view: a handful of plain shapes on the same joints as the full body (a
   body over the hips, a head, arms and legs, hands, the hair as a plain cap), in the person's own colours of skin, shirt,
   trousers and hair; every shape and every colour shared by every light body (LIGHTGEO, LIGHTMAT), so making one is only
   putting parts together. No painted scalp, no face, no pattern.
     · IT STANDS TURNED AWAY FROM THE CAMERA, whichever way the camera is turned, so no face is ever needed. Walking, it walks
       where they walk; its facing is LIGHTWALK: "away" (from the camera, as standing) or "way" (where it walks, still faceless).
     · WHEN THE FULL BODY IS READY, THE PERSON TURNS ROUND: the light body is taken away, and the full body turns from facing
       away to the way it faces today (standing, the camera; walking, its way) over LIGHTTURN seconds, eased, not a snap.
     · WHO: every person PEOPLETAKE names, while their full body is made; and the person you steer, in any frame his own body
       is not ready (t3Body: today it is made in the frame it is needed, so that is only a body whose making failed).
     · A screen under BODYSCREEN keeps the cards, as before; and a world that says nothing has cards stand in, exactly as before.
   The light bodies are never disposed when taken away: their shapes and colours are shared, and kept for the next */
const LIGHTTURN=1/3;   /* seconds the turn round takes, from facing away to facing as today (the owner's: about a third of a second) */
const LIGHTWALK="way";   /* walking, a light body faces "away" from the camera or the "way" it walks (the owner's confirmed goal of 2026-11-22 on the light stand-in) */
const LIGHTGEO={};const LIGHTMAT=new Map();
function lightGeo(k){return LIGHTGEO[k]||(LIGHTGEO[k]=k==="ball"?new THREE.SphereGeometry(1,12,8):k==="ground"?new THREE.CircleGeometry(1,16):new THREE.CapsuleGeometry(1,2,3,8));}   /* a capsule 4 tall, radius 1 */
function lightMat(col){const c=new THREE.Color(col),h=c.getHexString();let m=LIGHTMAT.get(h);
  if(!m){m=new THREE.MeshLambertMaterial({color:c.clone()});m.userData.base=c;LIGHTMAT.set(h,m);}return m;}
function lightMake(skel,lk){const gw=garmentsOf(lk),jk=gw.includes("jacket")?GARMENTS.jacket:null,top=jk?jk.colours[0]:lk.shirt,hood=gw.some(g=>GARMENTS[g].hood);   /* a jacket over the shirt, or a hood on it (THE HOODED JACKET, THE HOODIE) */
  const root=new THREE.Group();root.name="lightbody";const J={},Lm=skel.limb,H=skel.build.height,b=skel.build,r=skel.head;
  Object.keys(skel.joints).forEach(n=>{const o=new THREE.Object3D();o.name=n;J[n]=o;});
  Object.keys(skel.joints).forEach(n=>{const[p,x,y,z]=skel.joints[n];J[n].position.set(x,y,z);(p?J[p]:root).add(J[n]);});
  const at=n=>skel.joints[n].slice(1);
  const part=(j,g,wears,col,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(lightGeo(g),lightMat(col));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.userData={wears};J[j].add(m);return m;};
  /* a limb from its joint to the next, as thick as the full body's, a little past the next joint so the two meet */
  const limb=(a,c,rad,wears,col)=>{const[x,y,z]=at(c),L=Math.hypot(x,y,z);part(a,"cap",wears,col,x/2,y/2,z/2,rad,(L+rad)/4,rad);};
  const trousers=trousersOf(lk);
  ["l","r"].forEach(s=>{limb("upleg_"+s,"knee_"+s,Lm.leg,"trousers",trousers);limb("knee_"+s,"ankle_"+s,Lm.shin,"trousers",trousers);
    limb("shoulder_"+s,"elbow_"+s,Lm.arm,"shirt",top);limb("elbow_"+s,"wrist_"+s,Lm.forearm,"shirt",top);
    part("wrist_"+s,"ball","skin",lk.skin,0,-Lm.hand*0.5,0,Lm.hand,Lm.hand,Lm.hand);});
  const hx=Math.abs(at("upleg_l")[0])+Lm.leg,tw=Math.abs(at("shoulder_l")[0]),td=tw*0.85,sp=at("spine"),ch=at("chest"),nk=at("neck"),hd=at("head");
  /* his head stands as high and as far back as the full body's (his row of HEADSET, read and never worked out), so nothing of it moves when the full body takes over */
  const C=lk.body||{},S=HEADSET[C.face]||HEADSET.round,up=neckUp(S,C)*r,rear=S.back*r;J.head.position.y+=up;J.head.position.z+=HEADALL.fwd*r;hd[1]+=up;
  const onHead=(wears,col,y,x,h,front,back)=>part("head","ball",wears,col,0,y,(front+back)/2,x,h,(front-back)/2);
  part("hips","ball","trousers",trousers,0,0.01*H,0,hx,0.07*H,td*0.9);
  {const lo=-sp[1]-0.09*H*b.hang,hi=ch[1]+nk[1]+0.04*H;part("spine","cap","shirt",top,0,(lo+hi)/2,0,tw,(hi-lo)/4,td);}
  {const room=NECK.room*td/r+NECK.foot*0.6,nf=hood?0:C.neckf===undefined?NECKSTART.neckf:C.neckf,low=0.1*nf*r,w=Math.min(hood?0.62:S.neckw+nf*NECK.far,(hood?1:NECK.room)*tw/r),d=hood?Math.min(0.6,td/r):Math.min(S.neckd,room);part("neck","cap",hood?"hood":"skin",hood?top:lk.skin,0,(hd[1]-low)/2,NECK.foot*0.6*r,w*r,(hd[1]+low+S.neckw*r)/4,d*r);}   /* no wider or deeper than goes into its shirt, as the full body's (NECK.room), and its foot as much further down as it is thicker (`low`), so no corner of it stands out over his shoulders; a raised hood comes down over it to his collar */
  /* the head as a ball flattened behind as the full body's skull is, its centre 0.7 of a radius over its joint as the full body's; the hair a cap over its crown and back */
  onHead("skin",lk.skin,0.7*r,r,r,r,rear);
  /* IN A HOODED JACKET (the owner's answers of 2026-11-26: the hood matters most here, where the light body stands in, turned
     away): the jacket's colour on its body and arms, and the hood up over its head and down the back of the neck, its hair hidden */
  if(hood)onHead("hood",top,0.72*r,1.2*r,1.14*r,1.08*r,rear-0.22*r);
  else if(hairStyleOf(lk)!=="bald")onHead("hair",lk.hair,0.82*r,1.06*r,r,0.94*r,rear-0.1*r);
  const sh=new THREE.Mesh(lightGeo("ground"),LIGHTMAT.get("ground")||(LIGHTMAT.set("ground",new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.2,depthWrite:false})),LIGHTMAT.get("ground")));
  sh.rotation.x=-Math.PI/2;sh.position.y=0.006;sh.scale.set(tw*1.4,tw*1.4,1);sh.userData={shadow:true};root.add(sh);
  root.userData.joints=J;root.userData.skel=skel;root.userData.light=true;return root;}
/* A TIN MAN'S BODY (mq-v303; the owner's confirmed goal of 2026-11-24 that each body looks like its own card). A look with
   `robot` is painted on its card by drawRobot (engine/engine.js), never by drawPerson's skin, hair and shirt, so the one maker made
   such a person a person of flesh in grey. Here the card's own drawing is stood up, part for part and at its own proportions: a card
   pixel is RBPX of a square, the ground is the card's row 28, and every part is the card's rectangle with a depth. Tread feet, the
   barrel in the look's `shirt` (the card's tin), its four rivets, the clipboard with three lines, arms straight down, the square head
   in the look's `skin`, its antenna with the red tip, the two amber lamps in their dark frames and the slot of a mouth, on the same
   joints as every person, so it stands, walks and swings its arms as they do. Its colours are its card's (drawRobot's own). */
const RBPX=0.92/32;   /* a card pixel in a body's own units: a card is 32 pixels to T3PERSON, and every body stands scaled by T3PERSON/0.92 (grep it) */
function robotMake(skel,lk){
  const root=new THREE.Group();root.name="body";const J={};
  Object.keys(skel.joints).forEach(n=>{const o=new THREE.Object3D();o.name=n;J[n]=o;});
  Object.keys(skel.joints).forEach(n=>{const[p,x,y,z]=skel.joints[n];J[n].position.set(x,y,z);(p?J[p]:root).add(J[n]);});
  root.updateMatrixWorld(true);
  const tin=lk.shirt||"#9AA3AD",dark="#5B6470",ink="#2B2536",mats=new Map(),u=RBPX,X=x=>(x-16)*u,Y=y=>(28-y)*u;
  const mat=col=>{let m=mats.get(col);if(!m){m=new THREE.MeshLambertMaterial({color:new THREE.Color(col)});mats.set(col,m);}return m;};
  /* a card rectangle (x0,y0)-(x1,y1) with depth d pixels, its front at z pixels, hung on joint j where it stands at rest */
  const box=(j,wears,col,x0,y0,x1,y1,d,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry((x1-x0)*u,(y1-y0)*u,d*u),mat(col));
    const w=new THREE.Vector3(X((x0+x1)/2),Y((y0+y1)/2),(z-d/2)*u);J[j].worldToLocal(w);m.position.copy(w);
    m.userData={wears,base:new THREE.Color(col)};J[j].add(m);return m;};
  const side=(a,x)=>(J[a+"_l"].getWorldPosition(new THREE.Vector3()).x>0)===(X(x)>0)?a+"_l":a+"_r";   /* the joint on the side the card draws it */
  box(side("ankle",12),"tin",dark,9,24,15,28,8,4);box(side("ankle",20),"tin",dark,17,24,23,28,8,4);   /* tread feet */
  box("spine","tin",tin,8,11,24,24,12,6);   /* the barrel */
  [[11,14],[20,14],[11,21],[20,21]].forEach(([x,y])=>box("spine","tin",dark,x,y,x+1.4,y+1.4,0.6,6.3));   /* rivets */
  box("spine","clipboard","#DDE4EA",13,15,19,22,0.6,6.4);[16.5,18,19.5].forEach(y=>box("spine","clipboard",ink,14,y,18,y+0.7,0.3,6.6));
  box(side("shoulder",6.5),"tin",tin,5,12,8,20,3,1.5);box(side("shoulder",25.5),"tin",tin,24,12,27,20,3,1.5);   /* arms, straight down */
  box("head","head",lk.skin||"#B8C0C8",9.5,-1,22.5,11,11,5.5);   /* the square head */
  box("head","antenna",dark,15.4,-5,16.6,-0.5,1.2,0.6);
  {const m=new THREE.Mesh(new THREE.SphereGeometry(1.4*u,10,8),mat("#D9342B"));const w=new THREE.Vector3(X(16),Y(-5.4),0);J.head.worldToLocal(w);
    m.position.copy(w);m.userData={wears:"antenna",base:new THREE.Color("#D9342B")};J.head.add(m);}
  box("head","lamp",ink,11.5,2.5,15.5,6.1,0.4,5.8);box("head","lamp",ink,16.5,2.5,20.5,6.1,0.4,5.8);
  box("head","lamp","#F2B705",12.3,3.3,14.7,5.3,0.4,6.0);box("head","lamp","#F2B705",17.3,3.3,19.7,5.3,0.4,6.0);
  box("head","lamp",ink,13,8,19,9,0.4,5.8);   /* the slot of a mouth */
  const sh=new THREE.Mesh(new THREE.CircleGeometry(8*u,16),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.2,depthWrite:false}));
  sh.rotation.x=-Math.PI/2;sh.position.y=0.006;sh.scale.set(1,3.5/8,1);sh.userData={shadow:true};root.add(sh);   /* the card's shadow, 8 by 3.5 */
  root.userData.joints=J;root.userData.skel=skel;root.userData.robot=true;return root;}
/* the yaw of a light body at (x,y): turned away from the camera, or the way it walks (LIGHTWALK) */
function lightYaw(x,y,mv,fromX,fromY){const cam=T3.cam.position;
  if(mv&&LIGHTWALK==="way"){const hx=mv[0]-fromX,hy=mv[1]-fromY;if(hx||hy)return Math.atan2(hx,hy);}
  return Math.atan2((x+0.5)-cam.x,(y+0.5)-cam.z);}
/* AS BRIGHT AS A FULL BODY (t3BodyLight): their colours are shared, so they are lit once a frame, as a face turned to the camera
   at the camera's focus would be */
function lightLit(){const[qx,qy]=focusXY(),n=new THREE.Vector3(T3.cam.position.x-(qx+0.5),T3.cam.position.y,T3.cam.position.z-(qy+0.5)).normalize(),k=Math.max(0,n.dot(T3.sun.position.clone().normalize()));
  const L=T3.amb.color.clone().multiplyScalar(T3.amb.intensity).add(T3.sun.color.clone().multiplyScalar(T3.sun.intensity*k));
  const f=new THREE.Color(T3.tint.r/Math.max(0.05,L.r),T3.tint.g/Math.max(0.05,L.g),T3.tint.b/Math.max(0.05,L.b));
  LIGHTMAT.forEach(m=>{if(m.userData.base)m.color.copy(m.userData.base).multiply(f);});}
/* stand a light body for `who` (a key into T3.lightOn) this frame: made at once if there is none, posed and placed */
function lightStand(who,lk,x,y,lift,yaw,walking,dt,groundAt){
  const on=T3.lightOn||(T3.lightOn=new Map());let B=on.get(who);
  const key=peopleKey(lk);
  if(B&&(B.userData.key!==key||B.parent!==T3.scene)){B.parent&&B.parent.remove(B);on.delete(who);B=null;}
  if(!B){const Ch=bodyChoicesOf(lk.body);B=lk.robot?robotMake(bodySkeleton("person",Ch),lk):lightMake(bodySkeleton("person",Ch),{...lk,body:Ch});B.userData.key=key;T3.scene.add(B);on.set(who,B);}   /* a tin man stands in as his blocks: he is quick to make (A TIN MAN'S BODY), and a round light body read as a grey person, not a tin man (the owner's confirmed goal of 2026-11-26) */
  const S=B.userData.skel,sc=T3PERSON/0.92,a=B.userData.at,go=a?Math.hypot(x-a[0],y-a[1]):0;B.userData.at=[x,y];
  if(walking&&go>0&&go<1&&dt>0){const k=Math.min(BODYSTEPS[1],Math.max(BODYSTEPS[0],go/dt/(2*S.stride*sc)));B.userData.phase=(B.userData.phase||0)+Math.PI*k*dt;}
  B.visible=true;B.position.set(x+0.5,lift,y+0.5);B.rotation.set(0,yaw,0);B.scale.setScalar(sc);B.userData.yaw=yaw;
  t3BodyPose(B,B.userData.phase||0,walking,groundAt);
  if(B.userData.robot)t3BodyLight(B);   /* his blocks are lit as a full body is (lightLit lights the shared colours only) */
  if(B.userData.top===undefined)B.userData.top=new THREE.Box3().setFromObject(B).max.y-B.position.y;
  return B;}
/* take a light body away (never disposed: its shapes and colours are shared, a tin man's blocks apart); the yaw it stood at, for the turn round */
function lightDrop(who){const on=T3.lightOn,B=on&&on.get(who);if(!B)return null;B.parent&&B.parent.remove(B);on.delete(who);if(B.userData.robot)t3Dispose(B);return B.visible?B.userData.yaw:null;}   /* a tin man's blocks are his own, not the shared light colours, so they go with him */
/* the turn round, each frame: from where the light body faced to `to`, over LIGHTTURN seconds of the time handed in */
function lightTurn(B,to,dt){const t=B.userData.turn;if(!t)return to;
  t.t+=Math.max(0,dt||0);const k=Math.min(1,t.t/LIGHTTURN),e=k*k*(3-2*k),d=Math.atan2(Math.sin(to-t.from),Math.cos(to-t.from));
  if(k>=1){B.userData.turn=null;return to;}return t.from+d*e;}
/* one body made each time the browser has a moment (requestIdleCallback; where it has none, the next tick), nearest first.
   A person who is no longer wanted when their turn comes is passed over */
function t3PeopleMake(){
  if(T3.peopleIdle)return;
  const idle=typeof requestIdleCallback==="function"?f=>requestIdleCallback(f,{timeout:400}):f=>setTimeout(f,16);
  T3.peopleIdle=true;
  idle(()=>{T3.peopleIdle=false;
    const wait=T3.peopleWait||[],on=T3.peopleOn;T3.peopleWait=[];
    const e=wait.find(e=>on&&!on.has(e.n)&&T3.scene&&CW().npcs.includes(e.n));
    if(!e)return;
    try{const lk=npcWhimsy(e.n),Ch=bodyChoicesOf(lk.body),B=lk.robot?robotMake(bodySkeleton("person",Ch),lk):bodyMake(bodySkeleton("person",Ch,bodyStart()),{...lk,body:Ch},Ch);   /* a tin man as his card draws him (A TIN MAN'S BODY) */
      /* NOT THROUGH A WALL: the maker puts every part on layer 1, the layer t3BodyThrough draws again over the street so a wall
         never hides the person you steer. Another person is hidden by a wall as their card is, so their parts leave it (found on
         the first pictures, 2026-11-17: a body at a window was drawn over the counter in front of it) */
      B.traverse(o=>{o.layers.disable(1);if(o.material)o.material.stencilWrite=false;});
      /* and their parts leave no mark on the screen: the nearer cards t3BodyThrough draws again over the person you steer are
         drawn only where his parts marked it, so a body that marked it too was painted over by a card behind it (Chema, run
         2026-11-17-claude-5d3e: a card one square behind a named body covered 2,006 to 2,570 of its pixels on a laptop) */
      B.userData.key=e.key;B.userData.world=world;B.userData.seen=T3.pplTick||0;B.visible=false;B.scale.setScalar(T3PERSON/0.92);B.updateMatrixWorld(true);
      B.userData.top=new THREE.Box3().setFromObject(B).max.y-B.position.y;   /* the top of this body, standing, at the street's scale */
      T3.scene.add(B);on.set(e.n,B);}
    catch(err){t3Note("person's body",err);(T3.peopleBad||(T3.peopleBad=new Set())).add(e.n);}
    if(wait.length>1)T3.peopleWait=wait.filter(x=>x!==e),t3PeopleMake();});}
/* THE HOOD COMES DOWN (the owner's answers of 2026-11-26): a person wearing a hooded jacket stands as a full body with the hood up;
   a few seconds later (between the garment's two `wait`s, a different moment for each person, read off their look), the arm takes
   it down (hoodPull). The person keeps it down for the rest of the visit: it is written on the person (n.hoodDown), so a body made
   again later, in this room or after another, stands with the hood already down */
function peopleHood(B,n,dt){const g=B.userData.hoodRow||GARMENTS.jacket,P=g.pull;
  if(n.hoodDown){if(B.userData.hood!=="down")hoodPull(B,P);return;}
  if(B.userData.hoodWait===undefined){const lk=npcWhimsy(n);let h=0;[lk.skin,lk.hair,lk.shirt,lk.style,n.npc||""].join("|").split("").forEach(c=>{h=(h*31+c.charCodeAt(0))|0;});
    B.userData.hoodWait=g.wait[0]+((h>>>0)%1000)/1000*(g.wait[1]-g.wait[0]);B.userData.hoodT=0;}
  B.userData.hoodT+=Math.max(0,dt||0);const t=B.userData.hoodT-B.userData.hoodWait;
  if(t>0){hoodPull(B,Math.min(P,t));if(t>=P)n.hoodDown=true;}}
/* which way whoever keeps a shop faces (engine.js, shopYaw), or null; null too beside an engine.js that knows no such shop, as the motorbike's check runs this file */
const t3PostYaw=n=>typeof shopYaw==="function"?shopYaw(n):null;
function t3PeopleBodies(dt){
  const on=T3.peopleOn||(T3.peopleOn=new Map()),shown=new Set();
  const drop=n=>{const B=on.get(n);if(B){B.parent&&B.parent.remove(B);t3Dispose(B);}on.delete(n);};
  const lit=LIGHTON.has("person"),light=lit?(T3.lightShown=new Map()):null;   /* who stands as a light body this frame (THE LIGHT STAND-IN) */
  if(lit&&T3.lightOn)[...T3.lightOn.keys()].forEach(k=>{if(k!=="me"&&T3.lightOn.get(k).parent!==T3.scene)lightDrop(k);});   /* a scene left behind */
  if(!PEOPLEON.size){[...on.keys()].forEach(drop);T3.peopleShown=shown;return shown;}
  if(!bodyScreenOK()){on.forEach(B=>{B.visible=false;});if(lit&&T3.lightOn)T3.lightOn.forEach((B,k)=>{if(k!=="me")B.visible=false;});T3.peopleShown=shown;return shown;}   /* a screen too small for bodies (BODYSCREEN): their cards */
  const w=CW(),[qx,qy]=focusXY(),sc=T3PERSON/0.92,cam=T3.cam.position,wait=[];
  const want=w.npcs.filter(n=>n.npc&&PEOPLEON.has(n.npc)&&!(T3.peopleBad&&T3.peopleBad.has(n))).map(n=>{
      const x=n.fx===undefined?n.x:n.fx,y=n.fy===undefined?n.y:n.fy,d=Math.hypot(x-qx,y-qy),B=on.get(n);
      return{n,x,y,d,ok:d<=PEOPLENEAR+(B&&B.visible?BODYHYST:0)};})
    .filter(e=>e.ok).sort((a,b)=>a.d-b.d).slice(0,PEOPLEMAX);
  const keep=new Set(want.map(e=>e.n)),tick=T3.pplTick=(T3.pplTick||0)+1;
  /* not wanted this frame: hidden and kept, in this room or in the room they stand in (KEPT BETWEEN ROOMS); thrown away when
     they stand in no room any more */
  [...on.keys()].forEach(n=>{if(keep.has(n))return;const B=on.get(n),home=WORLDS[B.userData.world];
    if(w.npcs.includes(n)){B.userData.world=world;B.visible=false;}
    else if(home&&home.npcs.includes(n))B.visible=false;
    else drop(n);});
  /* past PEOPLEKEEP, the bodies of other rooms go, the one shown longest ago first */
  if(on.size>PEOPLEKEEP){const away=[...on.keys()].filter(n=>!w.npcs.includes(n)).sort((a,b)=>on.get(a).userData.seen-on.get(b).userData.seen);
    while(on.size>PEOPLEKEEP&&away.length)drop(away.shift());}
  if(lit&&T3.lightOn)[...T3.lightOn.keys()].forEach(k=>{if(k!=="me"&&!keep.has(k))lightDrop(k);});   /* out of reach: no light body kept */
  want.forEach(({n,x,y})=>{const lk=npcWhimsy(n),key=peopleKey(lk);let B=on.get(n);
    if(B&&(B.userData.key!==key||B.parent!==T3.scene)){drop(n);B=null;}
    const lift=stairLift(w,Math.round(x),Math.round(y)),walking=!!n.mv,win=!walking&&winAt(w,n.x,n.y),
      open=win&&([[0,1],[0,-1],[1,0],[-1,0]].find(([dx,dy])=>!isSolidAt(world,n.x+dx,n.y+dy))||[0,1]);   /* the street side, as the counter is built */
    if(!B){wait.push({n,key});   /* their card stands in until the body is made; where the world asks, a light body (THE LIGHT STAND-IN) */
      if(lit){const ox=open?open[0]*PEOPLEWIN:0,oy=open?open[1]*PEOPLEWIN:0;
        light.set(n,lightStand(n,lk,x+ox,y+oy,lift,!walking&&t3PostYaw(n)!==null?t3PostYaw(n):lightYaw(x+ox,y+oy,n.mv,n.x,n.y),walking,dt,(a,b)=>stairLift(w,Math.floor(a),Math.floor(b))));shown.add(n);}
      return;}
    if(lit){const from=lightDrop(n);if(from!==null)B.userData.turn={from,t:0};}   /* ready: the light body goes, and the person turns round */
    if(walking){const hx=n.mv[0]-n.x,hy=n.mv[1]-n.y;if(hx||hy)B.userData.yaw=Math.atan2(hx,hy);}
    else if(open)B.userData.yaw=Math.atan2(open[0],open[1]);
    else if(t3PostYaw(n)!==null)B.userData.yaw=t3PostYaw(n);   /* who keeps a shop walked into faces the counter, whichever way the camera is turned (engine.js, grep "ACROSS THE COUNTER") */
    else B.userData.yaw=Math.atan2(cam.x-(x+0.5),cam.z-(y+0.5));
    const S=B.userData.skel,at=B.userData.at,go=at?Math.hypot(x-at[0],y-at[1]):0;B.userData.at=[x,y];
    if(walking&&go>0&&go<1&&dt>0){const k=Math.min(BODYSTEPS[1],Math.max(BODYSTEPS[0],go/dt/(2*S.stride*sc)));
      B.userData.phase=(B.userData.phase||0)+Math.PI*k*dt;}
    B.visible=true;B.userData.seen=tick;B.userData.world=world;B.position.set(x+0.5+(open?open[0]*PEOPLEWIN:0),lift,y+0.5+(open?open[1]*PEOPLEWIN:0));B.rotation.set(0,B.userData.turn?lightTurn(B,B.userData.yaw,dt):B.userData.yaw,0);B.scale.setScalar(sc);
    t3BodyLight(B);
    t3BodyPose(B,B.userData.phase||0,walking,(a,b)=>stairLift(w,Math.floor(a),Math.floor(b)));
    if(B.userData.hoodPiece)peopleHood(B,n,dt);
    shown.add(n);});
  if(wait.length){T3.peopleWait=wait;t3PeopleMake();}
  if(lit&&(light.size||T3.lightOn&&T3.lightOn.has("me")))lightLit();
  T3.peopleShown=shown;return shown;}
function t3Actors(){
  const list=[];
  const w=CW();
  /* the other thing the dog leaves stands, like the ball, painted by the flat cameras' own painter (#267) — first
     in the list, so somebody standing on the same tile is drawn over it, as in the flat cameras */
  {const shape=t3MessOn();   /* where the mess stands as a shape (THE MESS AS A SHAPE, t3Mess), its card is not drawn as well */
    decalsNow().forEach(({dc,a})=>{if(!DECALFLAT[dc.kind]&&!(shape&&dc.kind==="poop"))list.push({x:dc.x,y:dc.y,f:g=>drawDecal(g,2,6,dc,a)});});}
  w.npcs.forEach(n=>{const body=T3.peopleShown&&T3.peopleShown.has(n)&&(T3.lightShown&&T3.lightShown.get(n)||T3.peopleOn.get(n));   /* a light body's too (THE LIGHT STAND-IN) */   /* standing as a body this frame (THE OTHER PEOPLE'S BODIES): their marks only, above the body's head */
    list.push({x:n.fx===undefined?n.x:n.fx,y:n.fy===undefined?n.y:n.fy,...(body?{h:Math.max(0,(body.userData.top||0)+PEOPLEMARKGAP-PEOPLEMARK*T3PERSON)}:{}),f:(g)=>{
    if(!body)drawPerson(g,2,6,npcWhimsy(n),{dir:"down",idle:Math.sin(Date.now()/500+n.x)*0.8,who:n.npc||n.key});
    /* the SAME painter the flat cameras use, smaller and closer because this sprite has six pixels
       of headroom — see drawSayMark. It was its own copy of the fillText until 2026-09-15, which is
       how "three engine sites" turned out to be four. */
    if(hasSay(n))drawSayMark(g,2,6,"bake");
    drawEmote(n,2,6); /* the trade is drawn BESIDE the mark here too, never instead of it */
  }});});
  PEERS.forEach(p=>{if(p.w===world)list.push({x:p.x,y:p.y,f:g=>drawPerson(g,2,6,peerLook(p),{dir:t3ScreenDir(p.dir||"down"),who:p.id||p.name||"peer"})});});
  if(world===AW("dog"))list.push({x:DOG.fx,y:DOG.fy,fc:DOG,f:g=>drawDog(g,2,6)});
  if(world===AW("cat"))list.push({x:CAT.fx,y:CAT.fy,fc:CAT,f:g=>drawCat(g,2,6)});
  if(world===AW("pig"))list.push({x:PIG.fx,y:PIG.fy,fc:PIG,f:g=>drawPigeon(g,PIG,2,6)});
  if(world===AW("loro"))list.push({x:LORO.x,y:LORO.y,f:g=>drawLoro(g,LORO,2,6)});
  CRIT.forEach(cr=>{if(cr.world!==world)return;
    if(T3.dogShown&&T3.dogShown.has(cr))return;   /* he stands as a body this frame (THE DOG'S BODY), so his card is not drawn as well */
    if(T3.loroShown&&T3.loroShown.has(cr))return;   /* ...and a parrot standing as a body (THE PARROT'S BODY, mq-v297) */
    if(T3.birdShown&&T3.birdShown.has(cr))return;   /* ...and a small bird or a butterfly (mq-v297) */
    list.push({x:cr.fx,y:cr.fy,fc:cr,pull:t3GearPull(cr),f:g=>{
      if(cr.kind==="butterfly")drawButterfly(g,cr,2,6);
      else if(cr.kind==="colibri")drawColibri(g,cr,2,6);
      else if(cr.kind==="pigeon")drawPigeon(g,cr,2,6);
      else if(cr.kind==="loro")drawLoro(g,cr,2,6);
      else if(cr.kind==="gato")drawGato(g,cr,2,6);
      else if(cr.kind==="beagle")drawBeagle(g,cr,2,6);
      else if(cr.kind==="lab")drawLab(g,cr,2,6);
      else if(cr.kind==="chi")drawChi(g,cr,2,6);
      else if(cr.kind==="aussie")drawAussie(g,cr,2,6);}});});
  /* the ball. Carried by a dog who stands as a body this frame (THE DOG'S BODY), it rides at his body's `mouth`, whichever way
     he faces: pinned there, and painted with its middle on the billboard's anchor, so the anchor is the mouth */
  if(BALL&&BALL.world===world){const B=BALL.phase==="carried"&&T3.dogShown&&T3.dogShown.has(BALL.dog)&&T3.dogOn?T3.dogOn.get(BALL.dog):null,
      mo=B&&B.userData.joints&&B.userData.joints.mouth;
    if(mo){const q=mo.getWorldPosition(new THREE.Vector3()),x=q.x-0.5,y=q.z-0.5;
      list.push({x,y,h:q.y-stairLift(w,Math.round(x),Math.round(y)),fixed:true,ball:true,f:g=>drawBall(g,2,16,BALL.phase,BALL.t)});}
    else list.push({x:BALL.fx,y:BALL.fy,f:g=>drawBall(g,2,6,BALL.phase,BALL.t)});}
  DOGTHINGS.forEach(o=>{if(o.world===world)list.push({x:o.fx,y:o.fy,f:g=>drawDogThing(g,2,6,o)});});
  /* hero:true — drawn through whatever stands between them and the camera (#22: "a wall between
     you and the camera hides you in 3D"). The four camera stops put a wall in front of the hero
     often; the person you are steering must never vanish behind one. */
  if(!T3.bodyOn)list.push({x:fx,y:fy,hero:true,f:g=>drawPerson(g,2,6,look,{dir:t3ScreenDir(dir),bob:moving?Math.sin(bob)*2:0,moving,hero:true})});
  /* the builder's drone (#271): the same painter as the flat cameras, baked into a billboard; its
     height is the floor under it (a wall's roof, when it is over one) plus the hover */
  {const dr=typeof droneLook==="function"?droneLook():null;
    if(dr){const wd=CW(),ft=(a,b)=>{const X=Math.round(a),Y=Math.round(b);return (wd.grid[Y]&&(SOLID.has(wd.grid[Y][X])||olShopAt(world,X,Y)))?t3TileTop(X,Y):0;},
      fl=ft(dr.from[0],dr.from[1])+(ft(dr.to[0],dr.to[1])-ft(dr.from[0],dr.from[1]))*dr.k,L=droneLamp(dr);
      list.push({x:dr.x,y:dr.y,h:fl+0.43+0.45*dr.h+Math.sin(dr.now/190)*0.035*dr.h,drone:true,f:g=>drawDrone(g,18+dr.ox,30,droneOpts(dr,L))});}}
  /* the door marker rides the same pool, lifted above the wall line so the door slab
     does not hide it — and above whatever the BUILDING carries over the door, which until
     crew iteration 14 nothing in this engine could answer. 1.0 was chosen against a flat
     lid at wallH≈1.096; the first shaped casita ran a ridge across the doorway at 1.47 and
     ate the arrow. `cover` is the highest mesh that reaches over this tile from a
     neighbour, and 0.20 is the clearance the ARROW needs: the glyph's baked bottom sits
     0.175 below the sprite's centre (drawDoorMark's baseline, on a 48-px card scaled by
     T3SIGN), so cover+0.20 puts the whole mark clear of the ridge and nothing else moves.
     A tile nothing reaches over keeps 1.0 exactly — every door in both games but the
     casa's, measured door by door. */
  const t3cov=(T3.group&&T3.group.userData&&T3.group.userData.cover)||{};
  doorMarks().forEach(d=>list.push({x:d.x,y:d.y,h:Math.max(1.0,(t3cov[d.x+","+d.y]||0)+0.20),sign:true,mark:"door",
    f:g=>drawDoorMark(g,2,30,0,d.mark)})); /* mark:"door" so a guard can find the arrow and read where it ACTUALLY ended up, instead of doing this line's arithmetic a second time and agreeing with itself */
  /* a poster on a WALL hangs on the wall's open face, mid-height, and is not pulled toward the
     camera (that would push it inside the wall). It used to float 1.15 up wherever it stood, which
     put the board beside a window clerk above city hall's roof (#45: the poster beside the teller sat
     a little too high). A readable thing that is not a wall (the desk) keeps the float. */
  if(typeof readMarks==="function")readMarks().forEach(d=>{
    const face=t3ReadFace(w,d.x,d.y);
    if(face)list.push({x:d.x,y:d.y,h:face.h,ox:face.ox,oz:face.oz,fixed:true,mark:"read",sign:true,f:g=>drawReadMark(g,2,30,-7)}); /* up:-7 centres the card on its anchor */
    else list.push({x:d.x,y:d.y,h:1.15,mark:"read",sign:true,f:g=>drawReadMark(g,2,30,0)});});
  /* A TRAM BETWEEN YOU AND THE CAMERA used to take your depth back: the car hid your legs, the way a
     tram does, because the person waiting at the platform had been painted ON it, feet on the roof,
     for the whole dwell (the owner reported the trolley acting oddly; ridden by the line
     inspector, crew iteration 12). That reading was right and the picture was still wrong — at the
     stop the car covered him to the shoulders — and the owner chose the other cure on 2026-09-22:
     make it see-through. So the CAR goes to glass (t3Trolley) and the hero keeps drawing
     through walls (#22), which is the treatment #140 gives every tall object that is not a wall.
     Nothing here has to know about the tram any more, and the depth flag below is back to the two
     things it was always about: the hero, and being down a hole (#92). */
  const old=ctx;
  list.forEach((a,i)=>{
    const p=t3Sprite(i);
    p.g.setTransform(T3.K,0,0,T3.K,0,8*T3.K);p.g.clearRect(0,-8,36,48); /* every artist paints 8px lower; the bubble above the head is no longer cut off (#57) */
    ctx=p.g; /* the 2D artists paint straight onto the billboard */
    if(a.fc){const f0=a.fc.face;a.fc.face=t3ScreenFace(a.fc); /* painted for the camera, not the map */
      try{a.f(p.g);}catch(e){t3Note("actor",e);}a.fc.face=f0;}
    else{try{a.f(p.g);}catch(e){t3Note("actor",e);}}
    ctx=old;
    p.tex.needsUpdate=true;
    /* pull each billboard a step toward the camera so heads stop sinking into the
       wall behind them (the owner saw heads vanish near walls) */
    const ax=a.x+0.5,az=a.y+0.5;
    const ddx=T3.cam.position.x-ax,ddz=T3.cam.position.z-az,dl=Math.hypot(ddx,ddz)||1;
    const lift=stairLift(CW(),Math.round(a.x),Math.round(a.y)); /* on a climbing tread you stand that much higher (#62) */
    if(a.fixed)p.spr.position.set(ax+(a.ox||0),(a.h||0)+lift,az+(a.oz||0)); /* pinned to a wall: stays put (#45) */
    else{const k=a.pull===undefined?1:a.pull;       /* 1 for everyone but an animal on the agility gear (t3GearPull) */
      p.spr.position.set(ax+ddx/dl*0.34*k,(a.h||0)+lift,az+ddz/dl*0.34*k);}
    p.spr.userData.mark=a.mark||"";
    const cs=a.sign?T3SIGN:T3PERSON*(a.fc&&typeof animalCardScale==="function"?animalCardScale(a.fc):1);   /* a dog's or a cat's card at his height (mq-v318) */
    p.spr.scale.set(36/32*cs,48/32*cs,1);
    p.spr.material.color.copy(T3.tint);
    /* billboards draw in order of distance from the camera, farthest first, all of them after the
       scene's transparent pieces: whoever stands nearer the camera than you draws over you. The hero
       used to draw LAST, over everyone, so behind a person you stood on their head (the owner
       saw himself walking on people when he passed behind them). The hero still
       ignores depth, so a wall never hides them (#22) — a person can. */
    /* #92 (the owner saw himself on the wall again, going downstairs): drawn through everything,
       a hero sunk in a well read as standing ON the rail and the floor's lip in front of them. Below the
       floor the hero respects depth — the lip and the knee-high rail hide their legs, which is what going
       down into a hole looks like — and the tall wall on the camera side is the one the near-wall rule
       already minimizes. On the floor and on a climbing flight they still draw through walls (#22). */
    /* the DRONE is the thing in the air and the thing you steer, so while it flies it takes #22's rule —
       never hidden — and the hero, no longer the one you steer, stands behind walls like everyone (#271) */
    p.spr.material.depthTest=a.drone?false:(!(a.hero&&!DRONE.on)||lift<0);p.spr.renderOrder=a.drone?2000:1000-Math.round(dl*10);
    p.spr.userData.hero=!!a.hero;p.spr.userData.drone=!!a.drone;p.spr.userData.ball=!!a.ball; /* so a guard can find the person you steer without reading a rendering flag for it */
    p.spr.visible=true;p.live=true;
  });
  for(let i=list.length;i<T3.pool.length;i++){T3.pool[i].spr.visible=false;T3.pool[i].live=false;}
}
function t3Light(){
  const dnow=new Date(),hr=dnow.getHours()+dnow.getMinutes()/60;
  const night=hr>=20.5||hr<6,edge=!night&&(hr>=18||hr<8);
  let ambI=DAY_AMB,ambC=0xffffff,sunI=DAY_SUN,tint=0xffffff,bg=0x241F2E;
  if(themeName==="sunset"||edge){ambC=0xffe3c4;tint=0xfff0dd;ambI=DAY_AMB-0.06;sunI=DAY_SUN+0.08;bg=0x2E2130;} /* a low sun rakes harder, and still must not clip */
  if(night){ambI=0.6;ambC=0xaebbe8;tint=0xc7cfea;sunI=0.15;bg=0x14121F;}
  T3.amb.intensity=ambI;T3.amb.color.set(ambC);
  T3.sun.intensity=sunI;
  T3.tint.set(tint);
  T3.scene.background.set(bg);
  T3.tintables.forEach(m=>m.color.copy(T3.tint));
}
function draw3d(){ /* returns true when it rendered; false → caller falls back */
  if(T3.fail)return false;
  if(!T3.renderer){try{t3Init();}catch(e){T3.fail=true;t3Note("init",e);t3Fell();return false;}}
  try{
    const c3=T3.renderer.domElement;
    /* height too, not just width: going fullscreen can keep the width and change the shape */
    if(Math.abs((c3.clientWidth||0)-T3.lastW)>2||Math.abs((c3.clientHeight||0)-T3.lastH)>2){
      T3.lastW=c3.clientWidth||0;T3.lastH=c3.clientHeight||0;t3Resize();}
    t3CheckK();
    const key=world+"|"+themeName+"|"+T3.dirty;
    if(T3.builtKey!==key)t3Build(key);
    if(typeof t3CrewSync==="function")t3CrewSync();   /* what the crew built here, caught up with (mq-v392; engine/crew-builds.js) */
    t3BikeFollow();   /* the motorbike set where it stands now, every frame, whoever is drawn (ride step 9c) */
    t3TurnTick();
    const[qx,qy]=focusXY(),hx=qx+0.5,hz=qy+0.5;   /* what you steer: the hero, or the drone (#271) */
    t3GroundNear(T3.group,hx,hz,false);   /* a world baked in blocks: the floor near the camera (THE GROUND IN BLOCKS); nothing elsewhere */
    const zf=camZoomF();   /* how near the world's zoom has it (engine.js, grep "THE CAMERA'S ZOOM"): exactly 1 for a world without */
    T3.cam.position.set(hx+Math.sin(T3.yaw)*T3CAMD*zf,T3CAMH*zf,hz+Math.cos(T3.yaw)*T3CAMD*zf);
    T3.cam.lookAt(hx,0.4,hz);
    t3WalkWake();   /* the shops walked into that he can see, or is coming to (grep "THE SHOPS OF A LONG STREET"): before the light, which tints what is new */
    t3Light();
    t3Glow();
    t3Reveal();
    t3WalkSee();   /* a shop walked into opens round him (grep "A SHOP WALKED INTO, IN 3D") */
    t3Trolley();   /* the car first: the people ask where it stands (t3Actors, tramBetween) */
    {const tn=performance.now();t3Body(T3.bodyT?Math.min(0.25,(tn-T3.bodyT)/1000):0);T3.bodyT=tn;t3DogBodies(T3.dogT?Math.min(0.25,(tn-T3.dogT)/1000):0);T3.dogT=tn;t3LoroBodies();t3SmallBirdBodies();t3PeopleBodies(T3.pplT?Math.min(0.25,(tn-T3.pplT)/1000):0);T3.pplT=tn;}      /* before the people: where the person you steer is a body, his card is not drawn (THE JOINTED BODY) */
    t3Actors();
    t3DroneMarks();
    t3Petals();
    t3Decals();
    t3Mess();
    t3Fiesta();
    t3Leash();
    T3.renderer.render(T3.scene,T3.cam);
    t3BodyThrough();
    return true;
  }catch(e){T3.fail=true;t3Note("render",e);t3Fell();return false;}
}
/* ---------- A PLACE REBUILT WHERE IT STANDS, AND THE FIRST TAP INTO THE PICTURE (2026-10-30) ----------
   t3Reshape: one tile's shape built again in the scene already standing — a kitchen place swinging open, a step at a time
   (engine.js, grep "THE KITCHEN LAYOUT") — its old mesh taken out and disposed, the new one where it stood, its material
   in the time of day's wash as every other. Nothing else in the scene is touched, so a room is never rebuilt for a door.
   A PIECE BUILT AGAIN IN THE CAMERA'S WAY STAYS SEE-THROUGH (2026-11-11). The new mesh takes the old one's userData, and with it
   the solid and the glass material t3Reveal hung there for the OLD piece: those go with the old piece, and the new one's are
   made from its own material on the next frame, as any piece's are. It also takes the old one's place among the pieces in the
   camera's way (T3.near, worked out again only when he moves or the camera turns), so while it stands there it is glass at
   T3GHOST, as a tall object is, and once it does not it is solid in its own colour, in the time of day's wash. Measured before
   this: a kitchen column between the camera and him went to glass, came back solid the moment its doors swung or the gold
   frame at a corner was drawn round it, and stayed so until he stepped to another square; and a column built again after it
   had been glass wore a material the time of day no longer reached. Only a kitchen builds a piece again (engine/kitchen-room.js),
   so a world with none is untouched. Held by test/engine.smoke.js, grep "THE KITCHEN ALONG FOUR WALLS".
   t3Pick: what is under a point of the screen, by the 3D library's own ray test (THREE.Raycaster) from this frame's
   camera, against the room's solid pieces only — the people, the glass and the paper are pictures and are not asked. The
   nearest hit, or null. Read by the kitchen's tap, and by nothing in a world without one. */
function t3Reshape(x,y){if(!T3.group||!T3.scene)return false;
  const old=T3.group.children.find(o=>o.userData&&o.userData.mesh&&o.userData.x===x&&o.userData.y===y);if(!old)return false;
  const mv=typeof tileView==="function"&&tileView(old.userData.g,"mesh");if(!mv)return false;
  let parts;try{parts=typeof mv==="function"?mv({x,y}):mv;}catch(e){t3Note("mesh "+old.userData.g,e);return false;}
  if(!Array.isArray(parts)||!parts.length)return false;
  let m;try{m=t3MeshOf(parts,old.userData,{world,x,y});}catch(e){t3Note("mesh "+old.userData.g,e);return false;}
  m.position.copy(old.position);m.t3Top=old.t3Top;
  const gone=[];old.traverse(o=>{if(o.material)gone.push(o.material);});
  const u=old.userData;[].concat(u.solid3||[],u.glass3||[]).forEach(mt=>{if(gone.indexOf(mt)<0){mt.dispose();gone.push(mt);}});   /* the old piece's two, whichever it was not wearing */
  delete u.solid3;delete u.glass3;
  (T3.near||[]).forEach(q=>{if(q.o===old)q.o=m;});   /* in the camera's way where the old one was */
  T3.group.remove(old);t3Dispose(old);
  gone.forEach(mt=>{const i=T3.tintables.indexOf(mt);if(i>=0)T3.tintables.splice(i,1);});
  T3.group.add(m);return true;}
function t3Pick(clientX,clientY){if(!T3.renderer||!T3.cam||!T3.group||typeof THREE==="undefined")return null;
  const r=T3.renderer.domElement.getBoundingClientRect();if(!(r.width>0&&r.height>0))return null;
  const v=new THREE.Vector2((clientX-r.left)/r.width*2-1,-((clientY-r.top)/r.height)*2+1);
  T3.cam.updateMatrixWorld();
  const rc=new THREE.Raycaster();rc.setFromCamera(v,T3.cam);
  const hits=rc.intersectObjects(T3.group.children.filter(o=>o.isMesh&&o.visible&&!(o.userData&&(o.userData.glow||o.userData.glass))),false);
  return hits[0]||null;}
/* #61: a wall between the camera and the hero vanishes for that frame — the cutaway every third-
   person camera does. Standing in the lobby with the south wall behind you, the wall used to fill
   the screen and the hero (drawn through walls) read as standing ON it, while the dog, drawn in the
   scene, was hidden behind it. Now that wall is simply not there while it is in the way. Walls,
   facades, lintels, doors and the window pieces cut; treads, rails, props and decor do not. */
/* #65, the owner's word after a playtester walked it: keep the minimized wall, but only the one nearest the
   person; the automatic view change confused, so turning stays manual. The camera
   never turns by itself; ↻ is the only turn. A wall HIDES you only when it is close and tall:
   the camera looks down from T3CAMH high and T3CAMD back, so a wall d tiles in front of you
   covers your feet up to ~0.84·d — t3Hides counts it once it reaches above your shins
   (0.65·d+0.3). Of the walls that hide you, only the NEAREST is minimized — the piece in front
   of you and its two neighbours drop to a knee-high stub in the wall's top colour (t3Reveal);
   everything else, the far wall included, stays whole. */
const T3CAMD=7.4,T3CAMH=6.2,T3STUB=0.28,T3GHOST=0.68;
/* THE LINE FROM YOU TOWARD THE CAMERA that a building from an outline and a structure are both asked along (t3Near, grep
   "A BUILDING FROM AN OUTLINE"; t3StructHiders, grep "STRUCTURES IN 3D"): it starts `from` toward the camera and looks
   `side` to either side, in tiles. One place, so the two can never be asked along two different lines. */
const T3WAY=Object.freeze({from:0.5,side:0.45});
/* ---- and how see-through a thing you stand UNDER is, which is not T3GHOST ----
   T3GHOST IS SHARED AND STAYS WHERE IT IS. It is the ghost for every ghosted object in both games
   — the appliances, the stalls, the lintels, the door glows. Round three of this lane moved it to
   0.34 for the tree's sake, which would have made every see-through thing in a second world on
   this engine twice as faint, with no ask there and no measurement there. An engine change is
   behaviour-identical for both games or it is not an engine change. The pattern to avoid it is one
   constant below: T3TRAMGLASS exists because a tram needed a different number from a tree's and
   the tram lane did not move the tree's.

   SO THE CROWN GETS ITS OWN, AND T3OVERHEAD SAYS WHO IT IS FOR. The reach is not a taste: it is
   t3Hides read back at THREE tiles. A thing is given the crown's ghost when it is tall enough to
   be going see-through while you are still three tiles away from it — which is the definition of
   something you are UNDERNEATH rather than beside, and it is the engine's own rule rather than a
   number somebody liked.
   Measured, with the reach applied: TWELVE objects in Meridian take it and they are the twelve
   jacarandas. IN THE SECOND WORLD IT IS NONE. Everything else in either game keeps T3GHOST, and the
   running totals are not written here on purpose — they move whenever any lane adds a prop, and a
   count copied into prose is how the round-three draft of this comment came to be wrong three
   times. The guard in test/engine.smoke.js prints them per shell on every build; that is the
   number to read.
   THE MARGIN WAS CHECKED RATHER THAN ASSUMED, and it is why this is 2.25 and not the round 2.00
   the first draft used. The second world has jacarandas of its own (drawn flat, 1.90 tall) and a
   season prop that stands 1.98. At 2.00 it cleared this
   rule by two hundredths of a tile — near enough that raising one prop in the other game would
   have silently handed it a tree's ghost. At 2.25 it clears by 0.27, and Meridian's tree sits 0.48
   above. The frames agree with the arithmetic: the second world, rendered before and after this
   change, is identical pixel for pixel in both seasons.

   THE LADDER, because 0.68 was never measured either. The owner asked for a tree tall enough to
   walk under, eerily. The hero was stood on the tile Meridian's jacaranda overhangs and
   the ghost swept; each rung was rendered twice, once with his billboard visible and once hidden,
   so every differing pixel is one he put on the screen.

                   ONE TILE UNDER          TWO TILES BACK
     ghost 0.00 ..... 3653  100%             3946  100%   the tile is simply gone
     ghost 0.18 ..... 3640  100%             3714   94%
     ghost 0.26 ..... 3638  100%             3605   91%
     ghost 0.34 ..... 3629   99%             3211   81%   HE READS WHOLE at one tile — face, arms,
                                                          yellow shirt — AND IT IS STILL A TREE
     ghost 0.42 ..... 3561   97%             2738   69%   his head starts washing into the canopy
     ghost 0.52 ..... 3273   90%             2066   52%
     ghost 0.68 ..... 2547   70%             1711   43%   SHIPPED, AND HE IS NOT THERE. Look at the
                                                          frame: at either distance, no hero at all
     ghost 1.00 ..... 1342   37%             1336   34%   opaque — and still a third, because his
                                                          legs hang below the canopy

   THE COUNT IS NOT THE ANSWER AND SAYS SO: at full opacity it still reports a third of him,
   because it counts a pixel he merely TINTS as a pixel you can see him in, and because the part of
   him below the crown was never covered. It ranks the rungs; the picture picks between them, and
   the picture picks 0.34.

   WHY THE LINE IS AT TWO TILES AND NOT LOWER — this was rendered too, not chosen. The next tallest
   thing either game can ghost is the "Y" market stall at ex 20,2, 1.886 tall. At 0.68 the stall is
   a stall and the hero's shirt already reads through it; at 0.34 the painted sign it carries
   washes out and it stops being a stall. The crown's number is not the stall's number. Between
   1.886 and the jacaranda's 2.733 the only thing either game has is the second world's 1.98 prop, and the
   reach clears it by 0.27.

   AND THE HONEST LIMIT: each crown sphere is its own transparent surface, so at two tiles, with
   the deepest part of the canopy on the ray, 0.34 stacks toward opaque and he is a yellow SHAPE
   rather than a face (81% by the count, and the frame is what says "shape"). That is strictly
   better than what shipped, where at two tiles he is gone — but it is weaker than "ghostly", and
   fixing it properly means one depth-sorted glass pass per tile, which is engine surgery and was
   not this lane's to do. A `let`, for the same reason T3PERSON and T3TRAMGLASS are: the ladder
   sweeps this value, and a number nobody can sweep is a number nobody re-measures. */
let T3CROWNGLASS=0.34;
const T3OVERHEAD=0.65*3+0.3;   /* = 2.25: exactly the height t3Hides starts ghosting at three tiles */
/* ---- HOW BIG A PERSON IS, and why it is two numbers and not one ----
   The owner, 2026-09-22: his character may be smaller, as he had said before, because it looks good.
   Every actor rides a 36x48 card and this is what that card is worth in tiles: the sprite's anchor is
   a FRACTION of the card (`center.set(0.5,4/48)`, his feet), so changing this scales him about his own
   shoes and nothing floats. A person's drawn height is about 32 of the 48 rows, so his height in tiles
   is very nearly this number itself — which is how the size can be argued instead of felt:
     · a DOORWAY in this engine is 1.0 (engine3d.js, the door slab is BoxGeometry(1,1,0.14) at y=0.5);
     · a real person is about 1.70 m and a real doorway about 2.05 m, so a person is 0.83 of a door;
     · at 1.12 the cast was 1.12 of a door — every one of the thirty-six walked under a lintel shorter
       than they are, which is the sort of thing you stop seeing after a week and cannot unsee after.
   The FLOOR, the thing that does not compress: a tile is about 35 px on a phone, so at 1.12 a person
   is 39 px and his face is two of them. Take too much off and the barrio is thirty-six silhouettes —
   and Pili measured on 2026-09-22 that twenty-six of the thirty-six already share one of two outlines,
   so the face is not spare capacity. The ladder 1.12 / 1.00 / 0.92 / 0.84 was rendered at phone width,
   on the street and in HQ, and the frame chose 0.92 — an 18% cut:
     1.12  his head crosses the shop windows' band on Calle Principal, and four people fill an office;
     1.00  exactly a doorway, which is the size of the LINTEL and not of a person;
     0.92  under the lintel, clear of the window band, the face still two eyes and a mouth at 32 px;
     0.84  the arithmetic's own answer, and the floor bites: he is level with a DESK PLANT in HQ, and
           a person the same height as the thing on the desk is a ruler that has stopped ruling.
   So the honest ratio is 0.84 and the shipped number is 0.92, and the reason is legibility, not taste.
   EVERY BODY, not only the hero (the owner spoke only of his own character): thirty-six people walk under the
   same lintels, and shrinking one of them makes him a child standing next to the tamalera rather than
   making the street bigger. The size of a person is the size of the world.
   A `let`, not a `const`, for one reason: the ladder is rendered by sweeping THIS value, and the guard
   reads THIS value. A guard that names its own copy of a number is testing its own arithmetic
   (.claude/skills/guard/SKILL.md, the first of the four).
   T3SIGN is the quest mark and the read mark, which ride the same pool and are NOT people. A mark is
   signage: it is sized to be read at arm's length across a street, and it does not shrink because the
   cast did. Rigo's rule for the one painted thing on a tram that is still not livery — "the signal
   lamp... is the only sentence the vehicle can say, and it is not on anybody's menu" — is the same
   rule, and the marks are this game's signal lamp. */
let T3PERSON=0.92;
const T3SIGN=1.12;
/* ---- and how see-through the TRAM is, which is not T3GHOST and here is the measurement ----
   (Written 2026-09-22 when this said "T3GHOST is a TREE's number". It no longer is: the crown took
   its own constant the same day, T3CROWNGLASS above, and T3GHOST went back to being what it has
   always actually been — the ghost for everything ordinary, in both games. The argument below is
   unchanged, because it was never about trees.) A ghosted crown has to still read as a tree, and
   what stands behind a tree is a whole person-sized silhouette. A ghosted TRAM has a person behind it, 39 px tall, most of
   him dark clothes against a dark road — and at 0.68 the four-frame probe found 3% of the pixels
   where he and the car meet carrying any of him at all: his face, and nothing else. "See-through" was
   true of the material and false of the picture, which is docs/REGRESSION.md's whole subject.
   Swept 0.68 / 0.60 / 0.52 / 0.45 / 0.38 / 0.30 and looked at every frame (crew iteration 14). A
   `let` for the same reason as T3PERSON: the ladder sweeps this value and the guard reads it. */
let T3TRAMGLASS=0.30;
/* #149: every prop, tree crown and cutout in 3D is a PICTURE on a card, and most of that card is
   see-through. A see-through pixel that still writes depth punches a hole in whatever is drawn after
   it — which is people: a quest mark beside a desk simply went missing, and nobody could see why,
   because the thing eating it was invisible. alphaTest throws those pixels away before they reach
   the depth buffer. 0.25 is low enough to keep a soft edge and high enough to drop the margin. */
const T3ALPHA=0.25;
function t3Hides(h,d){return h>0.65*d+0.3;}
/* #140: how high the top of a piece stands, whatever KIND of piece it is. The near-wall rule used to
   read `geometry.parameters.height`, which a sprite does not have — so a tree crown, a lamp or a
   piñata could never be considered tall no matter how much of you it covered. A box stands on its
   own half-height; a billboard hangs from its centre point. */
/* A MERGED MESH KNOWS ITS OWN HEIGHT AND WAS NEVER ASKED (the owner, 2026-09-22: a tree tall
   enough to walk under). There are two `t3Top`s and they are not the same
   thing, which is how this lasted: `m.t3Top` is a PROPERTY the merged mesh carries — its tallest
   vertex, measured where the parts are baked — and `t3Top(o)` is this FUNCTION. A box answers from
   `geometry.parameters.height` and a sprite is caught on the line above, but a merged
   BufferGeometry has no `parameters` at all, so EVERY mesh tile in both games fell through to the
   literal `1`. Meridian's jacaranda is 2.733 tiles tall; the rule believed it was one, and
   `t3Hides` only fires for a 1-tile thing within 1.08 tiles — so the tree went see-through on the
   single tile touching its trunk and stayed solid everywhere else, with the player painted on top
   of its canopy two tiles away. Measured before this line, in the shipped build: EVERY mesh tile
   in both games answered 1.000 — 396 of them in Meridian in season, 395 out of it, and 128 in the
   second world — while 29 of Meridian's are genuinely taller than a tile (28 out of season), the tallest
   of each being "J" 2.733, "Y" 1.886, "▣" 1.865, "7" 1.200, "S" 1.159, the ofrenda prop 1.149,
   "ʘ" 1.108, "U" 1.096, "I" 1.043 — and the second world's tallest is 0.950, so that world
   has none. THE COUNT IS PER OBJECT AND SAYS SO, because the round-three draft of this comment
   said 49 and that number came from a probe that grouped by GLYPH and then credited all 21 "S"
   with the tallest "S"'s height. The guard in test/engine.smoke.js counts the same objects and
   prints "29 of 396" when the line below is removed; if the two ever disagree, the guard is right,
   because it is the one that runs.
   THE FLOOR IS DELIBERATE AND IS THE WHOLE COMPATIBILITY STORY. `1` was the old answer for every
   mesh tile, and honest heights ALONE would quietly stop 349 + 128 short things — a bed of
   marigolds, a traffic cone, the second world's stalls — from getting out of the way at one tile, which is
   the cure the owner asked for in #140 (other objects still overlapped him, so he seemed
   to walk on them) and nobody asked to have taken back. Those two figures are the guard's own,
   quoted off the run that planted the fault: drop the `Math.max` and it prints "349 short props in
   this shell" for Meridian and "128" for the second world. So a mesh tile is at least as tall as the box
   it replaced, and its real height when it is taller than that. Short things behave exactly as
   they did today; only things that are genuinely taller than a tile change, which is the ask. */
function t3Top(o){
  if(o.isSprite)return o.position.y+o.scale.y*(1-((o.center&&o.center.y)||0));
  if(o.t3Top!==undefined)return Math.max(1,o.position.y+o.t3Top);
  const g=o.geometry&&o.geometry.parameters;
  return g&&g.height!==undefined?o.position.y+g.height/2:1;
}
function t3Wallish(u){return u&&(u.wall!==undefined||u.door||u.winBack||u.counter);}
function t3Near(x,y,yaw,fake){ /* the pieces nearest (x,y) that hide you at this camera stop; `fake`=[[x,y,h]] for a test */
  const hx=x+0.5,hz=y+0.5,ux=Math.sin(yaw),uz=Math.cos(yaw);
  /* #140: it used to be a list of KINDS — walls, facades, lintels, doors, window pieces — so a tree,
     a lamp or a piñata was never considered no matter how much of you it covered (the owner still
     saw other objects overlap him, so he seemed to walk on them). A kind list cannot answer the
     question being asked. The question is only ever "is this thing tall enough, and is it standing
     between me and the camera", so that is what is asked now, of everything that has a footprint. */
  const pieces=fake?fake.map(([ax,ay,h])=>({x:ax+0.5,z:ay+0.5,h,o:null}))
    :T3.group.children.filter(o=>{const u=o.userData;
      return u&&!u.stub&&!u.apron&&!u.papel&&!u.swag&&!u.string&&(t3Wallish(u)||u.x!==undefined);})
      .map(o=>({x:o.position.x,z:o.position.z,h:t3Top(o),o}));
  const hits=[];pieces.forEach(p=>{const dx=p.x-hx,dz=p.z-hz,d=dx*ux+dz*uz,side=Math.abs(dz*ux-dx*uz);
    if(d>0.4&&d<T3CAMD&&side<0.9&&t3Hides(p.h,d))hits.push({p,d});});
  /* A BUILDING FROM AN OUTLINE (engine.js, grep "BUILDINGS FROM OUTLINES") is one object over many tiles, so it is asked by its
     SHAPE: walking from you toward the camera, and a little to either side, does the line pass over its footprint where it
     stands tall enough to hide you? Then the whole building goes to glass, as one; every other building stays as it is.
     A ROOF counts by its height WHERE the line crosses it (olTopAt), not by its walls alone and not by its peak everywhere: a low
     building under a steep roof hides you behind its slope though its walls could not, and a spire's point is over its middle,
     not over the edge you stand by. With no roof olTopAt is h, so a building without one is asked exactly as before. */
  const blds=fake?[]:T3.group.children.filter(o=>o.userData&&o.userData.building&&typeof OUTL==="object"&&OUTL[world]&&OUTL[world][o.userData.outline])
    .filter(o=>{const ol=OUTL[world][o.userData.outline],inn=(ol.shops||[]).find(q=>q.has(x,y));   /* the shop of it he stands in opens by itself (t3WalkSee): only the building beyond it can hide him */
      for(let t=T3WAY.from;t<T3CAMD;t+=0.25)for(const s of [-T3WAY.side,0,T3WAY.side]){const px=hx+ux*t+uz*s,pz=hz+uz*t-ux*s;
        if(outlineIn(ol.pts,px,pz)&&!(inn&&outlineIn(inn.block,px,pz))&&t3Hides(olTopAt(ol,px,pz),t))return true;}
      return false;}).map(o=>{const ol=OUTL[world][o.userData.outline];return {x:hx,z:hz,h:ol.h+olRise(ol),o};});
  /* the buildings join the list in ONE place, whether or not anything else hides you (a check that asks one case asks both) */
  const dmin=hits.length?Math.min(...hits.map(e=>e.d)):0; /* the nearest thing; its neighbours one tile either side, in the same row */
  const near=hits.length?pieces.filter(p=>{const dx=p.x-hx,dz=p.z-hz,d=dx*ux+dz*uz,side=Math.abs(dz*ux-dx*uz);
    return Math.abs(d-dmin)<0.55&&side<1.6&&t3Hides(p.h,Math.max(d,0.4));}):[];
  const sts=fake?[]:t3StructHiders(hx,hz,ux,uz);   /* the structures join it here too (grep "STRUCTURES IN 3D", rule 3) */
  return near.concat(blds,sts);}
/* #140: TWO ways out of the way, because a wall and a tree are not the same thing.
   A wall is a plane you are meant to see over: dropping it to a knee-high stub in its own top colour
   reads as a cutaway, which is what every third-person camera does, and it is what the owner already
   signed off on in #65. A tree, a lamp, a piñata is an OBJECT: half a tree is not a cutaway, it is a
   missing tree, and the room stops making sense. So a tall object turns to GLASS instead — still
   there, still in its place, drawn see-through so you can be seen through it — at T3CROWNGLASS if
   it is something you are underneath, at T3GHOST otherwise.
   The glass is drawn AFTER the people and writes no depth, which is why the hero can keep drawing
   through walls (#22, #92) and still read as being BEHIND the tree: the crown is painted over him at
   T3CROWNGLASS, so the pixel holds both of them and the position is honest either way. (This
   sentence said "at 55%" from the day it was written and the constant beside it has never been
   0.55. A number repeated in prose drifts from the number that runs; the name does not — so it is
   a name here now, and the value lives in one place.)
   Materials can be shared between pieces of one glyph, so the glass copy is made once per PIECE and
   kept beside the solid one — never edited in place, or one tree would fog the whole row. */
function t3Reveal(){
  const[tx,ty]=focusTile(),key=world+"|"+tx+"|"+ty+"|"+t3Q()+"|"+T3.builtKey;   /* the wall in front of what the camera looks at (#271) */
  if(T3.nearKey!==key){T3.nearKey=key;T3.near=t3Near(tx,ty,Math.round(T3.yaw/(Math.PI/2))*(Math.PI/2));}
  const cut3=new Set((T3.near||[]).map(p=>p.o).filter(Boolean));
  T3.group.children.slice().forEach(o=>{const u=o.userData;if(!u||u.stub)return;
    const cut=cut3.has(o);
    if(t3Wallish(u)){
      if(cut&&!u.stub3){const g=o.geometry.parameters||{},m=o.material,top=Array.isArray(m)?m[2]:m;
        const st=new THREE.Mesh(new THREE.BoxGeometry(g.width||1,T3STUB,g.depth||1),top);
        st.position.set(o.position.x,o.position.y-(g.height||1)/2+T3STUB/2,o.position.z);st.rotation.y=o.rotation.y;
        st.userData={stub:true,x:u.x,y:u.y};T3.group.add(st);u.stub3=st;}
      o.visible=!cut;if(u.stub3)u.stub3.visible=cut;return;}
    if(!cut&&!u.solid3)return;               /* never been glass and is not now: leave it alone */
    if(!u.solid3){u.solid3=o.material;
      /* a thing you stand UNDER gets the crown's ghost; everything else keeps the one it has had
         since #140. t3Top is the honest height now, so the question can finally be asked. */
      const gh=u.building?T3GHOST:t3Top(o)>T3OVERHEAD?T3CROWNGLASS:T3GHOST;   /* nobody stands under a building from an outline */
      const mk=q=>{const c=q.clone();c.transparent=true;c.opacity=gh;c.depthWrite=false;return c;};
      u.glass3=Array.isArray(o.material)?o.material.map(mk):mk(o.material);}
    o.material=cut?u.glass3:u.solid3;
    o.renderOrder=cut?1500:0;                /* after the people, so it tints them instead of hiding them */
    /* the name on a structure's board is the body's own face: it goes to the body's glass and comes back with it (grep "THE NAME ON ITS BOARD") */
    if(u.structure!==undefined)o.children.forEach(k=>{const n=k.userData;if(!n||!n.name)return;
      if(!n.solid3){n.solid3=k.material;const c=k.material.clone();c.transparent=true;c.opacity=u.glass3.opacity;c.depthWrite=false;n.glass3=c;}
      k.material=cut?n.glass3:n.solid3;k.renderOrder=cut?1501:0;});
  });
  /* Paper taped to a wall goes with its wall. While the cutaway has any tile of that wall down to its stub, the string
     taped to it comes down too, or it is left standing in the air in front of whoever is behind the wall (Beto's room: an
     inside wall, a string taped to its face, the hero on its far side). The tiles it runs over are its own x0..x1 on wy. */
  const down=new Set();cut3.forEach(o=>{const u=o.userData;if(u&&t3Wallish(u)&&u.x!==undefined)down.add(u.x+","+u.y);});
  T3.group.children.forEach(o=>{const u=o.userData;if(!u||u.mount!=="wall"||u.wy===undefined)return;
    let hit=false;for(let x=u.x0;x<=u.x1&&!hit;x++)hit=down.has(x+","+u.wy);o.visible=!hit;});}
/* ---- THE BUILDER'S DRONE IN 3D (#271) ----
   Its billboard rides the actor pool like every person (t3Actors); what is here is the ground under
   it — the lamp's four lit corners on its tile and its small shadow — two flat pieces kept in the
   SCENE, not the group, because the group is thrown away and rebuilt with every world. */
function t3TileTop(x,y){ /* how high the top of a tile is: its floor or tread, or the roof of whatever is built on it */
  const w=CW();if(y<0||y>=w.H||x<0||x>=w.W)return 0;
  {const s=olShopAt(world,x,y);if(s)return t3WalkTop(s,...t3WalkAt(s).in(x+0.5,y+0.5));}   /* a square inside a shop walked into: its roof, for what flies over it */
  if(!SOLID.has(flatG(w.grid[y][x])))return stairLift(w,x,y);   /* a tile a structure shuts is its floor (grep "STRUCTURES STOOD IN A WORLD") */
  if(w.grid[y][x]===OUTLINEG){const o=olAt(world,x,y);if(o)return olRoofAt(o,x+0.5,y+0.5);}   /* a building from an outline: its roof, over the tile's middle (h, with no roof or a flat one) */
  if(T3.topMemoKey!==T3.builtKey){T3.topMemo={};T3.topMemoKey=T3.builtKey;}
  const k=x+","+y;if(k in T3.topMemo)return T3.topMemo[k];
  let top=0;(T3.group?T3.group.children:[]).forEach(o=>{const u=o.userData;if(!u||u.stub||u.apron||u.x!==x||u.y!==y)return;top=Math.max(top,t3Top(o));});
  return T3.topMemo[k]=top||1.1;}
function t3DroneMarks(){
  const dr=typeof droneLook==="function"?droneLook():null;
  if(!T3.droneMarks){
    const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");
    const arm=(lw,a)=>{g.strokeStyle="rgba(255,255,255,"+a+")";g.lineWidth=lw;g.lineCap="round";g.lineJoin="round";
      [[10,10,1,1],[118,10,-1,1],[10,118,1,-1],[118,118,-1,-1]].forEach(([x,y,sx,sy])=>{g.beginPath();g.moveTo(x,y+30*sy);g.lineTo(x,y);g.lineTo(x+30*sx,y);g.stroke();});};
    arm(12,0.3);arm(5,1);
    const ring=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,color:0xFFE9A8}));
    ring.rotation.x=-Math.PI/2;ring.renderOrder=1400;ring.userData={droneMark:"lamp"};
    const s=document.createElement("canvas");s.width=s.height=64;const h=s.getContext("2d"),r=h.createRadialGradient(32,32,2,32,32,31);
    r.addColorStop(0,"rgba(20,16,28,1)");r.addColorStop(1,"rgba(20,16,28,0)");h.fillStyle=r;h.fillRect(0,0,64,64);
    const shade=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(s),transparent:true,depthWrite:false}));
    shade.rotation.x=-Math.PI/2;shade.renderOrder=1399;shade.userData={droneMark:"shadow"};
    T3.scene.add(ring,shade);T3.droneMarks=[ring,shade];}
  const[ring,shade]=T3.droneMarks;
  if(!dr){ring.visible=false;shade.visible=false;return;}
  const L=droneLamp(dr),t=dr.tile,w=CW();
  ring.visible=!!dr.marks;
  if(ring.visible){ring.position.set(t[0]+0.5,t3TileTop(t[0],t[1])+0.02,t[1]+0.5);ring.material.color.set(L.col);ring.material.opacity=Math.min(1,(L.night?1.1:0.9)*L.a);}
  shade.visible=dr.h>0.05;
  if(shade.visible){const X=Math.round(dr.x),Y=Math.round(dr.y),fl=(w.grid[Y]&&(SOLID.has(w.grid[Y][X])||olShopAt(world,X,Y)))?t3TileTop(X,Y):stairLift(w,X,Y);
    const sc=0.26-0.05*dr.h;shade.scale.set(sc,sc,1);shade.position.set(dr.x+0.5,fl+0.016,dr.y+0.5);shade.material.opacity=0.34*dr.h;}}
function t3Glow(){ /* the light under every door breathes — same clock as the 2D art */
  const a=0.25+0.2*Math.sin(Date.now()/380);
  T3.glows.forEach(m=>{m.opacity=a;});
}
/* THE LEASH STANDS ON THE GROUND UNDER EACH END (mq-v288; the owner's confirmed goal of 2026-11-21 on the leash and the
   bridge). Its two ends are held these heights over the ground beneath them, the heights they always had on the street: on
   the bridge's arching deck, on a stair and down a hole they ride the ground the bodies stand on (stairLift), where before
   they were fixed over the street and sank into the deck. A leash held in the hand is a later step */
const LEASHHAND=0.5,LEASHCOLLAR=0.35;
function t3Leash(){ /* the blue leash exists in 3D too, while it's on */
  const now=typeof wNow==="function"?wNow():performance.now(),dog=CRIT.find(c=>c.leashT>now&&c.world===world);   /* the world's clock, as the flat cameras read it */
  if(!dog){if(T3.leashLn)T3.leashLn.visible=false;return;}
  if(!T3.leashLn){
    const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
    T3.leashLn=new THREE.Line(g,new THREE.LineBasicMaterial({color:0x2E5FA8}));
    T3.scene.add(T3.leashLn);
  }
  const pos=T3.leashLn.geometry.attributes.position;
  const w=CW(),ground=(x,y)=>w?stairLift(w,Math.round(x),Math.round(y)):0;
  pos.setXYZ(0,fx+0.5,ground(fx,fy)+LEASHHAND,fy+0.5);
  pos.setXYZ(1,dog.fx+0.5,ground(dog.fx,dog.fy)+LEASHCOLLAR,dog.fy+0.5);
  pos.needsUpdate=true;T3.leashLn.visible=true;
}
/* ↻ — the camera-flip wish from the iso playtest. QUARTER turns, four stops: N/E/S/W
   as originally planned. It shipped as eight 45° stops, and a 4-way
   movement grid cannot be driven from a 45°-rotated camera — at those four odd stops
   NO swipe the player can make corresponds to a straight move on screen, which is
   exactly why the owner reported that some directions broke once he rotated. */
/* THE TURN, EASED (Rosa's 3D note; the owner left it to the crew, open to change, perhaps in
   settings). The camera used to jump a quarter turn in one frame. A playtester called the old AUTOMATIC
   turn confusing (#65) and the cure then was to make it manual — but the confusion was never
   that it turned, it was that the turn had no motion to follow, so the eye had to re-find the
   whole street from scratch. A move you can watch is a move you can follow.
   300ms with an ease-in-out is the middle of the range interface work lands on for a change of
   view: fast enough not to feel like waiting, slow enough to be followed. It is a setting, not a
   constant, because it is taste — Settings → Picture → Camera turn offers instant, quick, easy and
   slow, and instant is exactly the old behaviour for anyone who wants it back. */
const T3EASE={instant:0,quick:150,easy:300,slow:520};
let camEase="easy";
try{const v=localStorage.getItem(SK("camease"));if(v&&T3EASE[v]!==undefined)camEase=v;}
catch(e){t3Note("camease",e);}   /* storage can be refused; the default stands, but it is never silent (#24) */
function camEaseSet(k){if(T3EASE[k]===undefined)return;camEase=k;
  try{localStorage.setItem(SK("camease"),k);}catch(e){t3Note("camease",e);}
  document.querySelectorAll("#easeRow button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.ease===k?"true":"false"));}
function t3TurnTick(){                    /* called once a frame, before the camera is placed */
  const T=T3.turn;if(!T)return;
  const ms=T3EASE[camEase]||0;
  if(ms<=0){T3.yaw=T.to;T3.turn=null;return;}
  const u=Math.min(1,(performance.now()-T.t0)/ms);
  const e=u<0.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;   /* ease in, ease out — a move with a shape */
  T3.yaw=T.from+(T.to-T.from)*e;
  if(u>=1)T3.turn=null;
}
function t3Turn(by){                      /* one quarter, from wherever the last one got to */
  const from=T3.turn?T3.turn.to:T3.yaw;
  T3.turn={from:T3.yaw,to:from+by,t0:performance.now()};
  if(!(T3EASE[camEase]>0)){T3.yaw=T3.turn.to;T3.turn=null;}
}
(function(){
  const b=document.getElementById("rot3d");
  if(b)b.addEventListener("click",()=>{t3Turn(Math.PI/2);b.blur();}); /* the only turn there is (#65: turning stays manual); the focus given back, so the next Enter talks and does not turn again (ride step 6) */
})();
