/* ---------- SHAPES — the engine's own shape library for the 3D camera ----------
   Owner, 2026-09-22: the things Meridian's furniture learned belong to the engine, for the
   template and for every world built on it.

   Meridian spent four crew iterations turning its furniture from pictures into SHAPES — parts with
   a size and a colour, merged into one mesh per tile (`TILEART_MESH`, the `mesh` view). Every one
   of them lived in `content/meridian/art.js`, so a second world — the same engine, the same
   letters, the same furniture — kept standing its desks up as boxes with a photograph of a desk
   printed on the side, and so would any world built tomorrow. A shape that is true of the LETTER
   and not of the world is engine work; it was in a pack only because that is where it was written.

   WHAT THIS FILE IS. Two plain globals and nothing else. It assigns into no engine table, patches
   nothing, and runs no code at load: `SHAPES` is the shapes, **named by what they ARE** — a pack
   can read `SHAPES.desk` without knowing which letter this engine spells a desk with — and
   `SHAPEBIND` is the engine binding its own letters to them, sitting right here in the open so a
   pack can read it and refuse it. `engine/engine.js` does the binding, once, after `TILES` exists,
   and only for a letter the pack has said nothing about. The whole of the gate is five refusals
   and every one was bought with a measurement; it is commented where it stands.

   THE FENCE THIS LIBRARY IS KEPT BEHIND (Toño's, and it is mechanical, not a judgement):
     (a) the engine already draws that glyph in its own `TILEDRAW`/`TILESIDE` source, and
     (b) the function body names NOTHING defined in `content/`.
   (b) is why `facing` and `turned` are down there as private helpers instead of imported. Meridian
   declares its own `meshFacing`/`meshTurned` at `content/meridian/art.js:959,961` — an engine
   MECHANISM living in a pack, which Toño calls the reverse leak. The obvious repair, lifting those
   two names into the engine, does not work and it is worth writing down why: both files are
   classic scripts, top-level `const` goes into ONE shared global lexical scope, and a second
   `const meshFacing` is a duplicate declaration. Measured, not reasoned — planted in a copy of the
   tree outside the repository, and the sentence it printed was
       page errors: Identifier 'meshFacing' has already been declared
   with `node test/smoke.js` red and Meridian not booting at all. **The file passed `node --check`
   on its own**, which is the part worth carrying away: a duplicate lexical declaration across two
   classic scripts is invisible to every per-file syntax check in this repository and only appears
   when a browser loads both. So the engine keeps its own copy, private, under its own names;
   Meridian keeps its; and nobody's file has to change to ship this.

   WHAT A PLAIN SHAPE IS FOR. These are not Meridian's. Meridian's crate carries tomatoes, its
   jacaranda carries papel picado and a sugar-skull lantern, its table is laid for Día de Muertos —
   that is a FESTIVAL, and a festival is a choice a world makes. What is left when you take the
   festival off is a crate, a tree and a table, and those are true of the letter. So: the plain one
   lives here, the dressed one stays in the pack, and because a pack's own `mesh` view beats this
   table at the gate, **Meridian changes by zero bytes and renders byte-identically.**

   UNITS, exactly as `TILEART_MESH` already takes them: one tile is 1.0, y is up from the floor,
   the tile's centre is (0,0), and a part is {s,x,y,z,w,h,d,r,rt,rb,t,arc,rx,ry,rz,sx,sy,sz,c,a}.
   Five primitives: box (the default), cyl, sph, cone and torus. `a:` under 1 is glass. The engine
   merges a tile's parts into ONE mesh with vertex colours, so a picket fence costs one draw call
   and not eleven. Low segment counts on purpose — this is a pixel world, and a ten-sided pot reads
   as MADE. Nothing here names a colour a pack owns: theme colours come through `C`, which the
   engine tints, so a shape follows the world's palette instead of insisting on its own.

   Precached in `sw.js`. Downloaded only by a world that asked for a 3D camera (`engine/boot.js`).
   The gate tests `typeof SHAPES==="object"` rather than a bare name for that reason, and for one
   more: `test/public.js` checks that everything LISTED in `sw.js` ships, and nothing checks the
   other direction — forget the row and the online game is perfect while the owner's second,
   OFFLINE visit gets a street full of boxes, with CI green the whole time. */
const SHAPES=(function(){
  /* ---- the two private helpers, and the tiny bit of arithmetic every shape wants ---- */
  /* WHICH WAY A THING FACES: the first open side — south, then east, west, north. A shelf against
     any wall shows its front to the room; a desk in the middle of a floor faces the way you came
     in. Off-map counts as wall, so a thing in a corner turns inward rather than into the void. */
  const facing=(x,y)=>{const w=(typeof CW==="function")&&CW();
    const solid=(gx,gy)=>{const r=w&&w.grid&&w.grid[gy];return !r||r[gx]===undefined||(typeof SOLID!=="undefined"&&SOLID.has(r[gx]));};
    return !solid(x,y+1)?0:!solid(x+1,y)?Math.PI/2:!solid(x-1,y)?-Math.PI/2:Math.PI;};
  /* THE TURN THAT PUTS IT THERE. Yaw-first (the bake's rotation order is YXZ), so a part that
     already leans keeps its lean and the whole thing still swings to face the door. */
  const turned=(parts,ry)=>{const cr=Math.cos(ry),sr=Math.sin(ry);
    return parts.map(p=>({...p,x:p.x*cr+p.z*sr,z:-p.x*sr+p.z*cr,ry:(p.ry||0)+ry}));};
  /* A TILE'S OWN NUMBER, stable across reloads and different for its neighbour. Nobody ever put
     two boxes down at the same angle; this is how a run of the same letter stops looking stamped. */
  const seed=(x,y,n)=>((((x|0)*7+(y|0)*13)%n)+n)%n;
  /* IS THE SAME LETTER NEXT DOOR — a fence and a counter are laid in RUNS, and a run needs to know
     where it ends. Reads the world grid, which is the only place the answer lives. */
  const same=(x,y,g)=>{const w=(typeof CW==="function")&&CW();const r=w&&w.grid&&w.grid[y];
    return !!r&&r[x]===g;};
  const glyphAt=(x,y)=>{const w=(typeof CW==="function")&&CW();const r=w&&w.grid&&w.grid[y];
    return r?r[x]:undefined;};
  /* A NUMBER FOR A TILE AND A PART, ON BOTH AXES. `seed` above is a step along a line: (x*7+y*13)%n gives the
     tile to the east the next value, so anything built from it is its neighbour shifted by one, and a run of
     bookcases was one bookcase stamped (measured 2026-10-04). This one is a hash of the tile and of WHICH part
     is asking, so a shelf index and a book index are multipliers of their own. */
  const rnd=(x,y,i,j)=>{const v=Math.sin((x|0)*12.9898+(y|0)*78.233+(i||0)*39.425+(j||0)*17.719)*43758.5453;return v-Math.floor(v);};
  const solidAt=(gx,gy)=>{const w=(typeof CW==="function")&&CW();const r=w&&w.grid&&w.grid[gy];
    return !r||r[gx]===undefined||(typeof SOLID!=="undefined"&&SOLID.has(r[gx]));};
  /* WHICH WAY A THING THAT STANDS AGAINST A WALL FACES — away from the wall, and across its own run. `facing`
     answers "the first open side", and the last bookcase of a run down a west wall has an open side to the
     SOUTH, so it turned to face along the run while its neighbours faced the room. A wall is solid and is not
     one of this run. `back` says a wall is behind it, so the thing is pushed back until it touches it.
     `apart` (sprint 8a): a string of letters that are not this thing's wall though they are solid. The closet names the kitchen
     column, "◧": sprint 7 laid kitchen columns beside the test kitchen's closet, which read the nearest one as its wall and
     turned its doors to the south; a closet stands against the room's wall, and a cupboard beside it is not that wall. Left
     out, as every other piece calls it, nothing changes. */
  const backToWall=(x,y,apart)=>{const g=glyphAt(x,y),wall=(gx,gy)=>solidAt(gx,gy)&&!same(gx,gy,g)&&!(apart&&apart.indexOf(glyphAt(gx,gy))>=0);
    const ew=same(x-1,y,g)||same(x+1,y,g),ns=same(x,y-1,g)||same(x,y+1,g);
    const hit=[[0,-1,0],[-1,0,Math.PI/2],[1,0,-Math.PI/2],[0,1,Math.PI]]            /* a wall to the north: face south … */
      .filter(([dx,dy])=>ew&&!ns?dx===0:ns&&!ew?dy===0:true).find(([dx,dy])=>wall(x+dx,y+dy));
    return hit?{ry:hit[2],back:true}:{ry:facing(x,y),back:false};};
  /* WHICH WAY A KITCHEN PIECE ON A SIDE WALL FACES (sprint 7 of the 3D kitchen, `face`): the way its wall says, one of four
     names, its back on that wall. Left out, or a name not on the list, it is read off the map where it stands
     (`backToWall`, `facing`), exactly as every piece always was: a back wall hands no `face`. */
  const FACES={south:0,east:Math.PI/2,west:-Math.PI/2,north:Math.PI};
  const faceOf=f=>typeof f==="string"&&Object.prototype.hasOwnProperty.call(FACES,f)?FACES[f]:null;
  const atWall=(x,y,face)=>{const r=faceOf(face);return r===null?backToWall(x,y):{ry:r,back:true};};
  const facingOr=(x,y,face)=>{const r=faceOf(face);return r===null?facing(x,y):r;};
  const dim=(h,f)=>{const n=parseInt(h.slice(1),16),c=v=>Math.max(0,Math.min(255,Math.round(v*f)));
    return "#"+((1<<24)|(c(n>>16&255)<<16)|(c(n>>8&255)<<8)|c(n&255)).toString(16).slice(1);};
  /* HOW FAR A THING IS OPEN, read off its argument (`open`, 2026-10-29): a number from 0, shut, to 1, open as far as it
     goes. Left out, or anything that is not a number, it is shut; a number past either end is that end. */
  const openOf=o=>typeof o==="number"&&o===o?Math.max(0,Math.min(1,o)):0;
  /* WHAT A PIECE IS FINISHED IN (`finish`, 2026-10-30): a name on the engine's list of finishes (`KITCHEN.finishes`,
     engine/kitchen.js), read for its colours: `body` the carcass, `front` what you touch, `goods` the white goods' enamel.
     Left out, a name not on the list, or a page with no KITCHEN, it is wood: the theme's furniture wood and the white
     goods' own colours, exactly as every piece was built before there were finishes. A colour is never taken from the
     argument, only a name. */
  const finishOf=f=>{const K=typeof KITCHEN==="object"&&KITCHEN,F=f!=="wood"&&typeof f==="string"&&K&&K.finishes&&Object.prototype.hasOwnProperty.call(K.finishes,f)?K.finishes[f]:null;
    return F?{body:F.body,front:F.front,goods:F.goods||null}:{body:C.desk,front:C.deskTop,goods:null};};
  /* A DOOR ON ITS HINGE: parts turned about the upright line through (hx,hz), yaw-first as `turned` turns a whole shape,
     so a part that leans keeps its lean. A DRAWER ON ITS RUNNERS: parts moved straight out toward the room. At 0 both hand
     the parts back as they were written, to the last digit, so a shut piece is its parts as written. */
  const swing=(parts,hx,hz,a)=>{if(!a)return parts;const c=Math.cos(a),s=Math.sin(a);
    return parts.map(p=>{const dx=p.x-hx,dz=p.z-hz;return {...p,x:hx+dx*c+dz*s,z:hz-dx*s+dz*c,ry:(p.ry||0)+a};});};
  const pulled=(parts,dz)=>dz?parts.map(p=>({...p,z:p.z+dz})):parts;
  /* fully open: a door turned 100° on its hinge, a drawer out by 0.7 of its own depth (it stays on its runners) */
  const SWING=Math.PI*5/9,PULL=0.7;

  /* ---------- PLANT (P) — a thrown pot, soil, a stem and five leaf masses ----------
     A pot is thrown on a wheel, so it is round and it tapers; the rim is a separate ring of clay
     folded over, which is why it stands proud. The leaves are spheres at five different radii
     round one stem and the whole head is rotated by the tile's own number, so a row of plants
     along a wall is a row of plants and not one plant printed five times. */
  const plant=({x,y})=>{const a=seed(x,y,5)*1.26,c=Math.cos(a),s=Math.sin(a);
    const POT=C.pot,RIM="#C97A52",SOIL="#4A3524",G1=C.plant,G2="#4E9A5E";
    const parts=[{s:"cyl",x:0,y:0.13,z:0,rt:0.2,rb:0.15,h:0.26,c:POT},
                 {s:"cyl",x:0,y:0.27,z:0,r:0.22,h:0.04,c:RIM},
                 {s:"cyl",x:0,y:0.295,z:0,r:0.17,h:0.02,c:SOIL},
                 {s:"cyl",x:0,y:0.41,z:0,r:0.02,h:0.24,c:G1}];
    [[0,0.62,0,0.19],[0.13,0.52,0.06,0.15],[-0.12,0.54,-0.05,0.14],[0.02,0.5,-0.14,0.13],[-0.03,0.48,0.14,0.12]]
      .forEach(([px,py,pz,r],i)=>parts.push({s:"sph",x:px*c-pz*s,y:py,z:px*s+pz*c,r,c:i%2?G2:G1}));
    return parts;};

  /* ---------- TREE (J) — grown, not stamped ----------
     Until today a tree in any world but Meridian was a box of trunk with a PICTURE of a canopy
     hung over it on a billboard — and a billboard turns to face the camera, so a row of trees
     swung round together every time you moved. Grown instead: a trunk that tapers because a trunk
     carries more weight at the bottom, two limbs leaving it at different heights on opposite sides
     (a tree does not fork symmetrically), and a crown of six masses in two greens, the lower ones
     wider and the top one smallest, all rotated by the tile's number. No blossom: blossom is a
     SEASON, and a season is a thing a world says. */
  const tree=({x,y})=>{const a0=seed(x,y,6)*1.05,BARK="#6E4A2C",BARK2="#7C573A",L1="#4E8A58",L2="#639C6C",L3="#3E7448";
    const parts=[{s:"cyl",x:0,y:0.46,z:0,rt:0.085,rb:0.15,h:0.92,c:BARK},
                 {s:"cyl",x:0,y:0.07,z:0,rt:0.15,rb:0.22,h:0.14,c:BARK2}];   /* the root flare */
    [[0.34,0.74,0.30],[-0.42,0.92,0.26]].forEach(([lean,ly,len],i)=>{
      const a=a0+i*2.3;
      parts.push({s:"cyl",x:Math.cos(a)*len*0.5,y:ly,z:Math.sin(a)*len*0.5,r:0.04,h:len,c:BARK,rz:lean,ry:a});});
    /* THE CROWN IS THE OBJECT. It replaced a billboard 1.05 tiles across, and the first version of
       this tree was measurably smaller than the picture it replaced — which a picture of it showed
       in one look and no count could have. Six masses: the widest low and to the sides, the
       smallest on top, two greens and a shadow green underneath so it is not one flat blob. */
    [[0,1.16,0,0.40,L1],[0.27,1.02,0.08,0.31,L2],[-0.25,1.05,-0.09,0.30,L1],
     [0.07,1.00,-0.27,0.27,L2],[-0.08,0.99,0.28,0.26,L3],[0,1.44,0,0.23,L2],
     [0,0.90,0,0.33,L3]]
      .forEach(([px,py,pz,r,c])=>{const c0=Math.cos(a0),s0=Math.sin(a0);
        parts.push({s:"sph",x:px*c0-pz*s0,y:py,z:px*s0+pz*c0,r,c});});
    return parts;};

  /* ---------- DESK (D) — a slab with AIR under it ----------
     The one thing that separates a desk from a filing cabinet is that you can see the floor
     between its legs, so the slab floats over a leg panel on one side and a drawer pedestal on the
     other, its underside painted dark (there is shade under any top) and its front edge lit. On it:
     a monitor on a stalk on a foot disc, a keyboard UNDER the monitor — a screen with nothing
     under it is a television — and a sheet of paper, never quite square to the edge.
     Nothing reaches past ±0.46, because desks get laid side by side. */
  const desk=({x,y})=>{
    const WOOD=C.desk,TOP=C.deskTop,UNDER="#3A2E26",EDGE="#C4A878",INK="#23272C",KEYS="#2F343A",SCREEN="#7FB3D5",PAPER="#F4F1EA",PULL="#D9C9A3";
    const parts=[{s:"box",x:-0.41,y:0.215,z:0,w:0.05,h:0.43,d:0.54,c:WOOD},
      {s:"box",x:0.27,y:0.215,z:-0.03,w:0.34,h:0.43,d:0.48,c:WOOD},
      {s:"box",x:0,y:0.455,z:0,w:0.9,h:0.04,d:0.6,c:TOP},
      {s:"box",x:0,y:0.425,z:0,w:0.86,h:0.02,d:0.56,c:UNDER},
      {s:"box",x:0,y:0.47,z:0.297,w:0.9,h:0.012,d:0.012,c:EDGE}];
    [0.08,0.215,0.35].forEach(dy=>{
      parts.push({s:"box",x:0.27,y:dy,z:0.215,w:0.3,h:0.11,d:0.012,c:WOOD},
                 {s:"box",x:0.27,y:dy+0.062,z:0.214,w:0.34,h:0.012,d:0.006,c:UNDER},
                 {s:"box",x:0.27,y:dy,z:0.228,w:0.09,h:0.02,d:0.016,c:PULL});});
    parts.push({s:"cyl",x:0,y:0.481,z:-0.12,r:0.07,h:0.012,c:INK},
      {s:"box",x:0,y:0.53,z:-0.12,w:0.03,h:0.1,d:0.03,c:INK},
      {s:"box",x:0,y:0.69,z:-0.12,w:0.34,h:0.22,d:0.03,c:INK},
      {s:"box",x:0,y:0.695,z:-0.101,w:0.31,h:0.19,d:0.008,c:SCREEN},
      {s:"box",x:0,y:0.483,z:0.09,w:0.26,h:0.015,d:0.1,c:KEYS},
      {s:"box",x:-0.27,y:0.478,z:0.06,w:0.16,h:0.005,d:0.2,c:PAPER,ry:0.18});
    return turned(parts,facing(x,y));};

  /* ---------- TABLE (T) — the engine's own table: round, under a woven cloth, laid for two ----------
     What `TILEDRAW["T"]` and `TILESIDE["T"]` in engine/engine.js say it is, and until 2026-10-04 the library said
     something else: a bare square table, so a world that took it lost the cloth, the plates and the chairs its own
     letter draws, and the gate refused it for that (a reason nobody had written down). Built in the order one is
     made and laid: a foot and a pedestal; the top; a gingham cloth laid by hand and falling over the edge all round;
     two plates set opposite; two chairs pushed in by the last people to sit there.
     THE CLOTH IS WOVEN, so it has three values and not two: red where a red warp thread crosses a red weft, a
     half-tone where only one of them passes, cream where neither does. A two-value checker is a PRINTED check, and a
     printed check with a ring round it is a pizza. The check runs to the edge — quartered at the rim so no ring is
     left — and over it as a drop of twelve panels with a level hem: the hem, with floor under it, is the tell.
     WHAT VARIES, AND AT WHICH STEP: the tables were bought as a set, identical and never turned; the cloth came off
     one bolt, one check size; it was laid by hand, so the check turns per table (both axes); the chairs were moved by
     whoever sat in them, so each pulls out up to 0.02 and turns up to 5°. Nothing reaches past 0.48 from the centre.
     CLEARED, for a world that sets something on a table (an altar, a cake): no plates, no chairs, and the cloth is the
     top of it, so what is set down stands on the cloth — `SHAPES.table({x,y,cleared:true})`. The tallest ink decides
     where a thing set on a shape stands, and two chair backs at 0.68 would hold it up in the air. */
  const table=({x,y,cleared})=>{
    const WOOD="#5E3B20",TOPW="#7A4E2C",CREAM="#F2E8D8",HALF="#D99082",RED="#C0392B",PLATE="#FFFFFF",WELL="#C9CDD2";
    const parts=[{s:"cyl",x:0,y:0.015,z:0,r:0.16,h:0.03,c:WOOD},                       /* the foot */
      {s:"cyl",x:0,y:0.26,z:0,r:0.04,h:0.46,c:WOOD},                                       /* the pedestal, 0.03 to 0.49 */
      {s:"cyl",x:0,y:0.505,z:0,r:0.34,h:0.03,c:TOPW},                                      /* the top, 0.49 to 0.52 */
      {s:"cyl",x:0,y:0.525,z:0,r:0.37,h:0.01,c:CREAM,cloth:1}];                            /* the cloth: cream, where no red thread runs */
    const CELL=0.12,R=0.35,a=rnd(x,y,1,1)*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a);       /* laid by hand: the grid turns per table */
    const cell=(cx,cz,w,c)=>parts.push({s:"box",x:cx*ca+cz*sa,y:0.532,z:-cx*sa+cz*ca,w,h:0.004,d:w,c,ry:a,cloth:1});
    for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){const warp=(i&1)===0,weft=(j&1)===0;if(!warp&&!weft)continue;
      const c=warp&&weft?RED:HALF,cx=(i+0.5)*CELL,cz=(j+0.5)*CELL;
      if(Math.hypot(Math.abs(cx)+CELL/2,Math.abs(cz)+CELL/2)<=R+0.01){cell(cx,cz,CELL,c);continue;}
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([u,v])=>{const qx=cx+u*CELL/4,qz=cz+v*CELL/4;   /* at the rim, in quarters: the check runs to the edge */
        if(Math.hypot(Math.abs(qx)+CELL/4,Math.abs(qz)+CELL/4)<=R+0.02)cell(qx,qz,CELL/2,c);});}
    for(let k=0;k<12;k++){const t=(k+0.5)/12*Math.PI*2+a;                                 /* the drop, all round, the warp running down it */
      parts.push({s:"box",x:Math.sin(t)*0.374,y:0.458,z:Math.cos(t)*0.374,w:0.196,h:0.144,d:0.008,c:k%2?RED:HALF,ry:t,drop:1});} /* hem level at 0.386 */
    if(cleared)return parts;
    [-0.15,0.15].forEach(px=>parts.push({s:"cyl",x:px,y:0.54,z:0,r:0.085,h:0.012,c:PLATE,plate:1},   /* two plates, on the chairs' line */
                                        {s:"cyl",x:px,y:0.547,z:0,r:0.05,h:0.004,c:WELL}));
    /* A CHAIR IS AIR: the back legs carry on up as the back's posts, which is how a chair is made, with a crest rail
       and one rail under it, and the floor showing between all four legs. Built facing the table from the east,
       then turned round for the west one. The seat slides in under the hem; the back stands about 0.15 over the cloth. */
    [1,-1].forEach((sd,k)=>{const pull=rnd(x,y,k,7)*0.02,turn=(rnd(x,y,k,8)-0.5)*0.17;
      const chair=[{s:"box",x:0,y:0.27,z:0,w:0.2,h:0.03,d:0.2,c:WOOD}];                        /* the seat, under the hem */
      [-0.085,0.085].forEach(lz=>chair.push({s:"box",x:-0.085,y:0.1275,z:lz,w:0.025,h:0.255,d:0.025,c:WOOD},   /* front legs */
                                            {s:"box",x:0.085,y:0.34,z:lz,w:0.025,h:0.68,d:0.025,c:WOOD}));     /* back legs, up to the crest */
      chair.push({s:"box",x:0.085,y:0.65,z:0,w:0.025,h:0.06,d:0.2,c:WOOD},{s:"box",x:0.085,y:0.48,z:0,w:0.02,h:0.03,d:0.2,c:WOOD});
      turned(chair,(sd>0?0:Math.PI)+turn).forEach(p=>parts.push({...p,x:p.x+sd*(0.345+pull),chair:k}));});
    return parts;};

  /* ---------- CRATE (H) — slats, and you can see between them ----------
     A crate is nailed from sawn slats onto four corner posts, so it has GAPS, and the gaps are the
     only thing that says crate rather than box. Four posts, three slats a side with daylight
     between, a floor, and a battened lid leaning against nothing — it is stacked open. Dropped
     where it was carried to, a few degrees off. */
  const crate=({x,y})=>{const SLAT="#B98C55",POST="#8A6335",DARK="#5C411F",W=0.62,H=0.42;
    const parts=[];
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>
      parts.push({s:"box",x:sx*W/2,y:H/2,z:sz*W/2,w:0.06,h:H,d:0.06,c:POST}));
    [0.08,0.21,0.34].forEach(sy=>{
      parts.push({s:"box",x:0,y:sy,z:W/2,w:W,h:0.085,d:0.03,c:SLAT},
                 {s:"box",x:0,y:sy,z:-W/2,w:W,h:0.085,d:0.03,c:SLAT},
                 {s:"box",x:W/2,y:sy,z:0,w:0.03,h:0.085,d:W,c:SLAT},
                 {s:"box",x:-W/2,y:sy,z:0,w:0.03,h:0.085,d:W,c:SLAT});});
    parts.push({s:"box",x:0,y:0.02,z:0,w:W,h:0.04,d:W,c:DARK});             /* the floor of it */
    return turned(parts,seed(x,y,5)*0.13-0.26);};

  /* ---------- SHELVING (S) — the engine's bookcase: against the wall, in runs, books bought one at a time ----------
     What `TILESIDE["S"]` says it is — two uprights, the boards, books and boxes on each, the dark inside — and what the
     library's last one was not: its books reached the board above them (no gap, so no dark line over the spines, which
     is the one thing that says bookcase at street size); every case was its neighbour shifted by one, because its seed
     stepped along a line; it floated a third of a tile off its wall; and its brown sat within a few values of a dark
     wall, so a run against one melted into it. Built in the order it is made:
       1 the carcass, flat-packed, one model — uprights, a top, a plinth set back so there is a shadow at the floor, and
         a plain back (nothing is painted on a back);
       2 the boards, cut on one jig and set at one pitch, so a run's board lines run straight through it;
       3 each case stood against the wall and pushed against its neighbour: the case is the full tile wide, so the
         uprights of two neighbours meet, and its back is on the wall wherever there is one;
       4 the books, bought one at a time and shelved in SERIES — siblings within a series (one height, one cloth, a
         volume or two shorter), strangers between them — with a gap of at least 0.05 over every row, one leaner at the
         end of a series, and a flat stack or a carton on one shelf: "books and boxes", as the drawing has it.
     The carcass and its boards are the theme's desk-top colour, as the desks are; the back is dark, so the gap over
     the spines reads. Nothing varies before step 4. */
  const shelving=({x,y})=>{
    const BOARD=C.deskTop,BACK="#3F2E1E",PLINTH="#2E241A",CARTON="#B0895B",
          SP=["#C0392B","#2F6FB0","#3E9B6A","#E0A32E","#8E5BB5","#C86A3A"];                  /* spines that survive a lambert in shade */
    const at=backToWall(x,y),D=0.34,T=0.04,IN=0.5-T,BT=0.035,BOT=[0.06,0.36,0.66],UNDER=[0.36,0.66,0.95];
    const parts=[{s:"box",x:-(0.5-T/2),y:0.5,z:0,w:T,h:1.0,d:D,c:BOARD},                    /* 1 · the uprights, at the tile's edges */
      {s:"box",x:0.5-T/2,y:0.5,z:0,w:T,h:1.0,d:D,c:BOARD},
      {s:"box",x:0,y:0.97,z:0,w:1.0,h:0.04,d:D,c:BOARD},                                     /*     the top */
      {s:"box",x:0,y:0.5,z:-D/2+0.01,w:2*IN,h:0.98,d:0.02,c:BACK},                           /*     the back, plain */
      {s:"box",x:0,y:0.03,z:-0.01,w:2*IN,h:0.06,d:D-0.04,c:PLINTH}];                         /*     the plinth, set back 0.02 */
    const ZB=D/2-0.02-0.12;                                                                   /* a spine 0.02 behind the board's edge, 0.24 deep */
    const lean=Math.floor(rnd(x,y,7,1)*3),box=(lean+1+Math.floor(rnd(x,y,7,2)*2))%3,carton=rnd(x,y,7,3)<0.4;
    BOT.forEach((b,i)=>{const floor=b+BT,cap=UNDER[i]-floor-0.05;                          /* 4 · the gap over every row is never under 0.05 */
      parts.push({s:"box",x:0,y:b+BT/2,z:0.01,w:2*IN,h:BT,d:D-0.02,c:BOARD});                /* 2 · one jig, one pitch */
      let cx=-IN+0.01+rnd(x,y,i,9)*0.03;
      const n=2+(rnd(x,y,i,1)<0.5?1:0);
      for(let k=0;k<n&&cx<IN-0.1;k++){const q=i*5+k,fam=SP[Math.floor(rnd(x,y,q,2)*SP.length)];
        const bh=Math.min(cap,0.15+rnd(x,y,q,3)*0.09),bw=0.035+rnd(x,y,q,4)*0.02,nb=Math.max(2,Math.round((0.12+rnd(x,y,q,5)*0.1)/(bw+0.004)));
        for(let j=0;j<nb&&cx+bw<IN-0.005;j++){const hj=bh-(j%3===1?0.012:0);                 /* siblings: one set, a volume or two shorter */
          parts.push({s:"box",x:cx+bw/2,y:floor+hj/2,z:ZB,w:bw,h:hj,d:0.24,c:j%2?dim(fam,0.84):fam});cx+=bw+0.004;}
        if(i===lean&&k===n-1&&cx+0.09<IN){const th=0.3,lh=Math.min(bh,cap)*0.97;            /* the leaner, at the end of its series */
          parts.push({s:"box",x:cx+0.005+(lh/2)*Math.sin(th)+(bw/2)*Math.cos(th),y:floor+(lh/2)*Math.cos(th)+(bw/2)*Math.sin(th),z:ZB,w:bw,h:lh,d:0.24,c:dim(fam,0.92),rz:th});
          cx+=bw+lh*Math.sin(th)+0.01;}
        cx+=0.02+rnd(x,y,q,6)*0.03;}
      if(i===box&&cx+0.17<IN){
        if(carton)parts.push({s:"box",x:cx+0.085,y:floor+0.07,z:ZB-0.01,w:0.16,h:0.14,d:0.22,c:CARTON});
        else [0,1,2].forEach(l=>parts.push({s:"box",x:cx+0.09+(rnd(x,y,i,20+l)-0.5)*0.02,y:floor+0.017+l*0.034,z:ZB,w:0.17-l*0.015,h:0.032,d:0.22,c:SP[Math.floor(rnd(x,y,i,30+l)*SP.length)]}));}});
    if(at.back)parts.forEach(p=>{p.z-=0.5-D/2;});                                            /* 3 · its back on the wall */
    return turned(parts,at.ry);};

  /* ---------- FRIDGE (W) — a white good, and white goods have a plinth ----------
     A body over a recessed plinth so it does not look glued to the floor, two doors with the seam
     between them set BACK (a seam that stands proud is a join, a seam that sits back is a door),
     two handles on the same side because a fridge opens one way, and one magnet — the single warm
     note on the coldest object in the room.
     OPEN (2026-10-29, `open` from 0 to 1, see the kitchen wall below): shut — `open` left out or 0 — it is the parts
     above and nothing else, exactly as it was before it could open. Open, it is the same fridge made the way one is:
     the body is a shell (two sides, a top, a floor, a back) lined white inside, a shelf between the freezer and the
     fridge where the seam was, and glass-pale shelves; both doors hang on the hinges on the side away from the handles,
     each lined inside and carrying its bins, and swing together, the handles and the magnet with them. */
  const fridge=({x,y,open,finish,face})=>{
    const G=finishOf(finish).goods;   /* its enamel, from its finish; its own steel when the finish leaves the white goods as they are */
    const CARC=G?G.body:"#AEB6BE",DOOR=G?G.front:"#BCC4CC",SEAM="#5A6068",HANDLE="#5A6068",PLINTH="#2F343A",MAG="#E0B45C";
    const parts=[{s:"box",x:0,y:0.025,z:0,w:0.6,h:0.05,d:0.53,c:PLINTH},
      {s:"box",x:0,y:0.5,z:0,w:0.62,h:0.9,d:0.55,c:CARC},
      {s:"box",x:0,y:0.785,z:0.28,w:0.6,h:0.31,d:0.01,c:DOOR},
      {s:"box",x:0,y:0.345,z:0.28,w:0.6,h:0.55,d:0.01,c:DOOR},
      {s:"box",x:0,y:0.625,z:0.276,w:0.6,h:0.01,d:0.006,c:SEAM},
      {s:"box",x:0.24,y:0.78,z:0.295,w:0.03,h:0.22,d:0.02,c:HANDLE},
      {s:"box",x:0.24,y:0.4,z:0.295,w:0.03,h:0.22,d:0.02,c:HANDLE},
      {s:"box",x:-0.12,y:0.86,z:0.288,w:0.05,h:0.035,d:0.006,c:MAG}];
    const t=openOf(open);
    if(!t)return turned(parts,facingOr(x,y,face));                                           /* shut: as it always was */
    const [plinth,,topDoor,lowDoor,,topHandle,lowHandle,magnet]=parts;
    const LINER="#E6ECF0",SHELF="#CCD7E0",BIN="#D2DBE3",T=0.02;
    const body=[plinth,                                                                      /* 1 · the body, a shell on its plinth */
      {s:"box",x:-0.3,y:0.5,z:0,w:T,h:0.9,d:0.55,c:CARC,carcass:1},{s:"box",x:0.3,y:0.5,z:0,w:T,h:0.9,d:0.55,c:CARC,carcass:1},
      {s:"box",x:0,y:0.94,z:0,w:0.58,h:T,d:0.55,c:CARC,carcass:1},{s:"box",x:0,y:0.06,z:0,w:0.58,h:T,d:0.55,c:CARC,carcass:1},
      {s:"box",x:0,y:0.5,z:-0.265,w:0.58,h:0.86,d:0.02,c:CARC,carcass:1},
      {s:"box",x:0,y:0.5,z:-0.25,w:0.56,h:0.86,d:0.01,c:LINER,inside:1},                     /*   lined white inside */
      {s:"box",x:-0.285,y:0.5,z:0,w:0.01,h:0.86,d:0.5,c:LINER,inside:1},{s:"box",x:0.285,y:0.5,z:0,w:0.01,h:0.86,d:0.5,c:LINER,inside:1},
      {s:"box",x:0,y:0.625,z:0,w:0.56,h:0.03,d:0.53,c:LINER,inside:1}];                      /*   the shelf where the seam was */
    [0.26,0.44,0.785].forEach(sy=>body.push({s:"box",x:0,y:sy,z:-0.01,w:0.56,h:0.012,d:0.48,c:SHELF,shelf:1}));
    /* 2 · the doors, lined, their bins on the inside, hung on the left; 3 · the handles and the magnet ride with them */
    const top=[{...topDoor,door:1},{s:"box",x:0,y:0.785,z:0.27,w:0.54,h:0.27,d:0.01,c:LINER,door:1},
      {s:"box",x:0,y:0.72,z:0.235,w:0.5,h:0.05,d:0.06,c:BIN,door:1},{...topHandle,door:1,handle:1},{...magnet,door:1}];
    const low=[{...lowDoor,door:2},{s:"box",x:0,y:0.345,z:0.27,w:0.54,h:0.49,d:0.01,c:LINER,door:2},
      {s:"box",x:0,y:0.2,z:0.235,w:0.5,h:0.06,d:0.06,c:BIN,door:2},{s:"box",x:0,y:0.42,z:0.235,w:0.5,h:0.06,d:0.06,c:BIN,door:2},{...lowHandle,door:2,handle:2}];
    const a=-SWING*t;
    return turned(body.concat(swing(top,-0.3,0.28,a),swing(low,-0.3,0.28,a)),facingOr(x,y,face));};

  /* ---------- STOVE (V) — the engine's range: charcoal, on feet, a pale lip over it ----------
     `TILEDRAW["V"]` and `TILESIDE["V"]` draw a charcoal range (#3A3F46): burners over the edge, knobs, the oven
     window, one ring lit. The library's last one was WHITE — the floor's own value, four apart in luma — with its hob
     at 0.83, nearly a person's chin. Made as one is welded: four feet with the floor showing under it; the body; the
     oven door proud of it with its window and what is on in there; the fascia and its knobs under the lip; a bar
     handle on two brackets; the cast deck OVERHANGING the body all round (that lip is what says range and not
     cupboard) with a PALE edge, which is what draws its top line against a dark wall; four burners, each a drip bowl,
     a dark well, a cast grate as a cross, a cap; one of them lit; the riser at the back with its pilot. No pot: what is
     on the fire is the world's business. Ranges come off a line, so nothing varies but which burner is on (both axes). It
     stands with its back to the wall wherever there is one. */
  const stove=({x,y})=>{
    const BODY="#3A3F46",DOOR="#4A5058",DECK="#2F343B",LIP="#B9BEC4",DARK="#23272C",GLASS="#1B1E22",EMBER="#C8601E",
          KNOB="#AEB6BE",BOWL="#6A727C",CAP="#4A5058",PILOT="#E0662B",FOOT="#2A2D33",FLAME="#2E86C8";
    const at=backToWall(x,y),parts=[];
    [[-0.25,-0.21],[0.25,-0.21],[-0.25,0.21],[0.25,0.21]].forEach(([fx,fz])=>
      parts.push({s:"cyl",x:fx,y:0.045,z:fz,r:0.024,h:0.09,c:FOOT}));                       /* four feet */
    parts.push({s:"box",x:0,y:0.30,z:0,w:0.62,h:0.42,d:0.54,c:BODY},                         /* the body, 0.09 to 0.51 */
      {s:"box",x:0,y:0.27,z:0.275,w:0.56,h:0.28,d:0.016,c:DOOR},                             /* the oven door, proud */
      {s:"box",x:0,y:0.29,z:0.286,w:0.38,h:0.15,d:0.006,c:GLASS,a:0.55},                     /* its window: glass, the one pane in the library */
      {s:"box",x:0,y:0.235,z:0.290,w:0.30,h:0.016,d:0.004,c:EMBER},                          /* and what is on in there */
      {s:"box",x:0,y:0.485,z:0.278,w:0.62,h:0.060,d:0.014,c:DARK});                          /* the fascia, under the lip */
    [-0.22,0.22].forEach(bx=>parts.push({s:"box",x:bx,y:0.435,z:0.292,w:0.028,h:0.032,d:0.036,c:LIP}));
    parts.push({s:"cyl",x:0,y:0.435,z:0.318,r:0.016,h:0.56,c:LIP,rz:Math.PI/2});           /* the bar handle on its brackets */
    [-0.21,-0.07,0.07,0.21].forEach(kx=>parts.push({s:"cyl",x:kx,y:0.485,z:0.298,r:0.022,h:0.020,c:KNOB,rx:Math.PI/2}));
    parts.push({s:"box",x:0,y:0.528,z:0,w:0.68,h:0.036,d:0.60,c:DECK},                      /* the cast deck, 0.51 to 0.546, over the body all round */
      {s:"box",x:0,y:0.537,z:0.302,w:0.69,h:0.022,d:0.016,c:LIP},                            /* its pale lip, front */
      {s:"box",x:-0.342,y:0.537,z:0,w:0.012,h:0.022,d:0.60,c:LIP},                           /*   and sides */
      {s:"box",x:0.342,y:0.537,z:0,w:0.012,h:0.022,d:0.60,c:LIP});
    const lit=Math.floor(rnd(x,y,5,1)*4);
    [[-0.155,-0.13],[0.155,-0.13],[-0.155,0.13],[0.155,0.13]].forEach(([bx,bz],bi)=>{
      parts.push({s:"cyl",x:bx,y:0.548,z:bz,r:0.115,h:0.010,c:BOWL},                       /* the drip bowl, catching the light */
        {s:"cyl",x:bx,y:0.554,z:bz,r:0.098,h:0.010,c:DARK});                                 /* the well in it */
      [0,Math.PI/2].forEach(g=>parts.push({s:"box",x:bx,y:0.566,z:bz,w:0.20,h:0.016,d:0.022,c:DECK,ry:g})); /* the grate: a cross, not a ring */
      parts.push({s:"cyl",x:bx,y:0.560,z:bz,r:0.046,h:0.016,c:CAP});                       /* the cap */
      if(bi===lit)parts.push({s:"torus",x:bx,y:0.562,z:bz,r:0.050,t:0.010,rx:Math.PI/2,c:FLAME,flame:1});}); /* one on */
    parts.push({s:"box",x:0,y:0.612,z:-0.275,w:0.68,h:0.130,d:0.045,c:BODY},                 /* the riser */
      {s:"box",x:0,y:0.680,z:-0.275,w:0.68,h:0.010,d:0.045,c:LIP},                           /* its lit top */
      {s:"box",x:0,y:0.612,z:-0.250,w:0.13,h:0.030,d:0.008,c:PILOT});                        /* the pilot */
    if(at.back)parts.forEach(p=>{p.z-=0.2;});                                                /* the riser to the wall */
    return turned(parts,at.ry);};

  /* ---------- COUNTER (K) — the engine's café counter: waist high, in runs, the machine where the drawing puts it ----------
     `TILESIDE["K"]` draws a counter body under a steel top (#9AA4B0) with two panels on its front, and on it "a coffee
     machine on every third tile … the rest carry a cup and a napkin stand". The library's last one had neither, and
     its top stood at 0.82 — chin-high on a person of 0.92. This one is laid as counters are: the carcass the full tile
     wide, so a run is ONE counter with one top line at a person's waist (0.57); a toe-kick set back so it does not
     look poured into the floor; a top proud of the body with a nosing along the serving edge; an end panel only where
     the run stops; and the whole run agrees which way it serves — across itself, toward whichever side has more open
     floor along its length. On it, where the drawing says ((x+y)%3===2): the espresso machine — a bright drip tray, the
     body, a narrower hopper (the step is the read), the group head with AIR between it and the cup under it (no air is
     a microwave), the portafilter, its handle, one warm light. Everywhere else a cup and a napkin stand, and the cup's
     place is the only thing that varies: machines are identical and a run is one object. */
  const counter=({x,y})=>{const g=glyphAt(x,y);
    const BODY=C.counter,TOP="#9AA4B0",NOSE="#C9CFD6",PANEL="#6E7884",END="#5E6874",TOE="#2F343A",
          MACH="#3A3F46",HOP="#23272C",TRAY="#C9CDD2",LIGHT="#E0662B",CUP="#F4F1EA",NAP="#C9B7A0";
    const E=same(x+1,y,g),Wt=same(x-1,y,g),N=same(x,y-1,g),S=same(x,y+1,g),alongX=E||Wt||!(N||S);
    const run=[];if(alongX){let a=x;while(same(a-1,y,g))a--;for(;same(a,y,g);a++)run.push([a,y]);}
             else{let a=y;while(same(x,a-1,g))a--;for(;same(x,a,g);a++)run.push([x,a]);}
    const open=(dx,dy)=>run.filter(([gx,gy])=>!solidAt(gx+dx,gy+dy)).length;
    const ry=alongX?(open(0,1)>=open(0,-1)?0:Math.PI):(open(1,0)>=open(-1,0)?Math.PI/2:-Math.PI/2);
    const endA=ry===0?!Wt:ry===Math.PI?!E:ry===Math.PI/2?!S:!N,endB=ry===0?!E:ry===Math.PI?!Wt:ry===Math.PI/2?!N:!S;
    const T0=0.57,parts=[{s:"box",x:0,y:0.03,z:-0.02,w:1.0,h:0.06,d:0.72,c:TOE},             /* the toe-kick, set back */
      {s:"box",x:0,y:0.30,z:0,w:1.0,h:0.48,d:0.8,c:BODY},                                    /* the carcass, 0.06 to 0.54, the full tile */
      {s:"box",x:0,y:0.555,z:0.01,w:1.0,h:0.03,d:0.84,c:TOP},                                /* the top, 0.54 to 0.57, proud of it */
      {s:"cyl",x:0,y:0.555,z:0.43,r:0.018,h:1.0,c:NOSE,rz:Math.PI/2},                        /* the nosing along the serving edge */
      {s:"box",x:-0.24,y:0.3,z:0.405,w:0.3,h:0.26,d:0.012,c:PANEL},{s:"box",x:0.24,y:0.3,z:0.405,w:0.3,h:0.26,d:0.012,c:PANEL}];
    if(endA)parts.push({s:"box",x:-0.49,y:0.29,z:0,w:0.02,h:0.5,d:0.8,c:END});              /* an end panel where the run stops */
    if(endB)parts.push({s:"box",x:0.49,y:0.29,z:0,w:0.02,h:0.5,d:0.8,c:END});
    const cup=(cx,cy,cz)=>parts.push({s:"cyl",x:cx,y:cy+0.028,z:cz,r:0.034,h:0.056,c:CUP},
                                     {s:"torus",x:cx+0.042,y:cy+0.03,z:cz,r:0.018,t:0.007,c:CUP,ry:Math.PI/2});
    if((((x|0)+(y|0))%3+3)%3===2){
      parts.push({s:"box",x:0,y:T0+0.01,z:0.1,w:0.34,h:0.02,d:0.16,c:TRAY},                  /* the drip tray, bright steel */
        {s:"box",x:0,y:T0+0.15,z:-0.08,w:0.44,h:0.3,d:0.3,c:MACH},                           /* the body */
        {s:"box",x:0,y:T0+0.35,z:-0.1,w:0.3,h:0.1,d:0.24,c:HOP},                             /* the hopper, narrower: the step */
        {s:"cyl",x:0,y:T0+0.18,z:0.11,r:0.04,h:0.05,c:HOP},                                  /* the group head, off the front */
        {s:"cyl",x:0,y:T0+0.148,z:0.11,r:0.046,h:0.014,c:TRAY},                              /* the portafilter locked in */
        {s:"box",x:0,y:T0+0.148,z:0.2,w:0.02,h:0.018,d:0.12,c:HOP},                          /* its handle */
        {s:"box",x:-0.15,y:T0+0.24,z:0.077,w:0.05,h:0.04,d:0.014,c:LIGHT});                  /* the one warm light */
      cup(0,T0+0.02,0.11);}                                                                   /* under the group, air between */
    else{cup(-0.24+rnd(x,y,3,1)*0.2,T0,0.08+rnd(x,y,3,2)*0.08);                              /* a cup, where it was put down */
      parts.push({s:"box",x:0.2,y:T0+0.06,z:0.04,w:0.18,h:0.12,d:0.07,c:NAP},{s:"box",x:0.2,y:T0+0.14,z:0.04,w:0.13,h:0.08,d:0.03,c:CUP});}
    return turned(parts,ry);};

  /* ---------- DRAFTING TABLE (A) — the board is raked, and that is the object ----------
     Two feet, two columns, one stretcher between them, and a board raked back at about 23° with a
     pencil rail along its bottom edge so nothing rolls off, a sheet pinned to it and a parallel
     rule lying across. Everything about a drafting table is the rake: flat, it is a table. */
  const draftingTable=({x,y})=>{
    const LEG="#4A4F55",BOARD="#A98B62",SHEET="#F4F1EA",RAIL="#2F343A",RULE="#C9CDD2",rake=-0.40;
    const parts=[{s:"box",x:-0.3,y:0.02,z:0,w:0.07,h:0.04,d:0.5,c:LEG},
      {s:"box",x:0.3,y:0.02,z:0,w:0.07,h:0.04,d:0.5,c:LEG},
      {s:"box",x:-0.3,y:0.26,z:0,w:0.05,h:0.48,d:0.05,c:LEG},
      {s:"box",x:0.3,y:0.26,z:0,w:0.05,h:0.48,d:0.05,c:LEG},
      {s:"box",x:0,y:0.16,z:0,w:0.56,h:0.035,d:0.035,c:LEG},                 /* the stretcher */
      {s:"box",x:0,y:0.6,z:0,w:0.84,h:0.035,d:0.6,c:BOARD,rx:rake},
      {s:"box",x:0,y:0.612,z:0.012,w:0.66,h:0.006,d:0.44,c:SHEET,rx:rake},
      {s:"box",x:0,y:0.618,z:0.02,w:0.7,h:0.012,d:0.018,c:RULE,rx:rake},
      {s:"box",x:0,y:0.485,z:0.28,w:0.84,h:0.03,d:0.03,c:RAIL}];             /* the pencil rail */
    return turned(parts,facing(x,y));};

  /* ---------- PICKET FENCE (F) — the biggest single thing this library does ----------
     Ninety-three tiles of a second world were a double-sided PLANE with a picture of a fence
     printed on it, and a plane edge-on is nothing at all. Built the way a fence is built: two
     rails running the length of the tile, pickets nailed across them at a regular pitch with
     daylight between, each picket pointed at the top, and a POST only where the run ends — a
     fence has ends, not edges, and a post at every tile is a stockade. The pickets sit a hair off
     centre by the tile's own number, because they were nailed on by hand.
     A fence on the LIP of a well is a different object and the engine already knows it: knee-high,
     turned to face the hole. That one is `wellRail`. */
  const picketFence=({x,y})=>{const g=glyphAt(x,y);
    /* WEIGHT, not just correctness. The first version was five thin pickets in a pale cream and
       against a pale sand pavement it read as LESS fence than the billboard it replaced — sixty-
       three tiles of park that got more accurate and less legible in the same commit. Six pickets
       at a tighter pitch, thicker, deeper, and warmer than the floor they stand on. */
    const PICK="#C2A578",POST="#7A6340",RAIL="#9C8257",H=0.72,n=6;
    const ew=same(x-1,y,g)||same(x+1,y,g),ns=same(x,y-1,g)||same(x,y+1,g);
    const ry=(ns&&!ew)?Math.PI/2:0;
    const parts=[{s:"box",x:0,y:0.24,z:0,w:1.0,h:0.06,d:0.06,c:RAIL},
                 {s:"box",x:0,y:0.53,z:0,w:1.0,h:0.06,d:0.06,c:RAIL}];
    for(let i=0;i<n;i++){const px=-0.417+i*0.167,jig=(seed(x+i,y,3)-1)*0.005;
      parts.push({s:"box",x:px+jig,y:H/2,z:0,w:0.115,h:H,d:0.05,c:PICK},
                 {s:"cone",x:px+jig,y:H+0.04,z:0,r:0.082,h:0.1,c:PICK});}   /* the point on top */
    [-1,1].forEach(sd=>{const nx=x+(ew||!ns?sd:0),ny=y+((ns&&!ew)?sd:0);
      if(same(nx,ny,g))return;
      parts.push({s:"box",x:sd*0.47,y:0.43,z:0,w:0.1,h:0.86,d:0.1,c:POST},
                 {s:"cone",x:sd*0.47,y:0.9,z:0,r:0.073,h:0.09,c:POST});});
    return turned(parts,ry);};

  /* ---------- WELL RAIL (◺) — it stands on the LIP, not in the middle of the tile ----------
     The rail round the well over a staircase. Knee-high, two horizontals between stout newels, and
     it stands at the EDGE of the tile that touches the hole — a rail in the middle of its tile is
     a fence, and you would walk round it instead of up to it. Falls back to the tile's open side
     when there is no hole to find, so a pack that lays this letter anywhere still gets a rail. */
  const wellRail=({x,y})=>{
    const RAILC="#7A5233",NEWEL="#5C3B20",TOPC="#8F6440",H=0.56;
    const g=glyphAt(x,y);
    const w=(typeof CW==="function")&&CW();
    const hole=(ax,ay)=>!!w&&(typeof wellDepth==="function")&&ay>=0&&ay<w.H&&ax>=0&&ax<w.W&&wellDepth(w,ax,ay)>0;
    const lip=hole(x,y+1)?[0,0.42,0]:hole(x,y-1)?[0,-0.42,Math.PI]:hole(x+1,y)?[0.42,0,Math.PI/2]:hole(x-1,y)?[-0.42,0,-Math.PI/2]:null;
    const parts=[{s:"box",x:0,y:H,z:0,w:0.96,h:0.055,d:0.07,c:TOPC},         /* the handrail */
                 {s:"box",x:0,y:H*0.55,z:0,w:0.96,h:0.04,d:0.05,c:RAILC}];   /* the mid rail */
    /* A NEWEL ONLY WHERE THE RUN ENDS — the same rule `picketFence` above works to, and it was
       missing here. A newel is the STOP at the end of a handrail; one at every tile boundary is
       not a rail, it is a row of bollards. The nine rails upstairs in a second world sit at 1.0 apart
       with the posts inset to 0.44, so two abutting tiles put two 0.085-wide newels 0.12 apart
       with a 0.035 slot between them — read as a doubled post at every joint in the frame, where
       the guard (which measures height, lip offset and run direction) reported the rail correct.
       WHICH WAY THE RUN GOES is decided by the hole, not by the neighbours: a rail on the lip of a
       well runs ALONG the lip, so a lip to the north or south makes an east-west run. With no hole
       to find it falls back to the fence's own rule.
       AND A CORNER IS ALSO A JOINT. Writing only the straight-run rule left the loft with two
       posts 0.20 apart where the north rail turns into the west one — the two tiles are DIAGONAL
       neighbours, so neither could see the other by looking along its own run. A rail that turns a
       corner has ONE newel on the corner, so exactly one of the two tiles may claim it: the one
       nearer the top-left of the map keeps its post and the other drops it. An arbitrary rule,
       but it has to be arbitrary and it has to be the SAME arbitrary on both tiles, or they both
       keep it (two posts) or both drop it (a gap where the handrails should meet).
       WHICH TILE AN END POINTS AT is worked out through the TURN, not from `sd`. Doing it from
       `sd` alone is wrong for three of the four lips and it silently suppressed the post at the
       far end of the tile from the one that was doubled — the guard stayed red at the same 0.20
       and the code looked fixed. `turned` maps a part at (x,0) to (x·cos, −x·sin), so that is what
       decides which neighbour an end is leaning on. */
    const ry=lip?lip[2]:facing(x,y);
    const lipD=lip?(lip[0]!==0?[lip[0]>0?1:-1,0]:[0,lip[1]>0?1:-1]):null;
    const cr=Math.cos(ry),sr=Math.sin(ry),sgn=v=>Math.abs(v)<0.2?0:(v>0?1:-1);
    [-1,1].forEach(sd=>{
      const ex=x+sgn(sd*0.44*cr), ey=y+sgn(-sd*0.44*sr);                     /* the tile this end points at */
      if(same(ex,ey,g))return;                                               /* the run carries on: no stop here */
      if(lipD){const dx=ex+lipD[0],dy=ey+lipD[1];                            /* the tile round the corner */
        if(same(dx,dy,g)&&(dy<y||(dy===y&&dx<x)))return;}                    /* it owns the corner post, not me */
      parts.push({s:"box",x:sd*0.44,y:H/2,z:0,w:0.085,h:H,d:0.085,c:NEWEL},
                 {s:"sph",x:sd*0.44,y:H+0.055,z:0,r:0.055,c:TOPC});});       /* a newel has a cap on it */
    const out=turned(parts,ry);
    if(lip)out.forEach(p=>{p.x+=lip[0];p.z+=lip[1];});
    return out;};

  /* ---------- DOGHOUSE (9) — a little building, so it is built like one ----------
     Walls, two roof planes meeting at a real ridge with a cap over the join, and an arched
     opening: a rectangle with a half-round over it, because that is how you cut a door in a board
     with a jigsaw. Faces the first open side, so the dog can get in. */
  const doghouse=({x,y})=>{
    const WALL="#8A6F4D",ROOF="#C0392B",RIDGE="#8E2A20",DOOR="#3E2F1E",pitch=0.62;
    const parts=[{s:"box",x:0,y:0.26,z:0,w:0.7,h:0.52,d:0.62,c:WALL},
      {s:"box",x:-0.19,y:0.62,z:0,w:0.46,h:0.035,d:0.74,c:ROOF,rz:pitch},
      {s:"box",x:0.19,y:0.62,z:0,w:0.46,h:0.035,d:0.74,c:ROOF,rz:-pitch},
      {s:"box",x:0,y:0.74,z:0,w:0.06,h:0.05,d:0.76,c:RIDGE},
      {s:"box",x:0,y:0.15,z:0.3,w:0.26,h:0.3,d:0.04,c:DOOR},
      {s:"cyl",x:0,y:0.3,z:0.3,r:0.13,h:0.04,c:DOOR,rx:Math.PI/2}];
    return turned(parts,facing(x,y));};

  /* ---------- THE AGILITY COURSE (3 4 5) — three pieces of gear, each turned to the line the dog runs ----------
     The owner asked for the dog agility course to be fixed too, shaped and beautified. They were pictures
     that turned with the camera ("billboard on purpose" was a crew call; the owner reversed it that day). The plan,
     a winged hurdle with a striped bar in cups, a ribbed tunnel with dark mouths and sandbags, weave poles on a base
     rail — and each piece TURNED TO THE LINE THE DOG RUNS, which is the engine's own answer (`gearLine` in
     engine/engine.js, read here through `runTurn`), so a piece and the dog who takes it cannot disagree. Every piece
     is built with the dog running along +x and then turned; the camera rests only on quarter turns and so does this.
     Rendered in Meridian's park at both quarter turns before any of it was written (the mock, 2026-10-03), and what
     the mock found is said at each piece. Manufactured gear comes off a jig, so nothing varies between two hurdles;
     the only hand in the course is the one that filled and dropped the sandbags, and that is where it varies. */
  const runTurn=(x,y)=>{const L=typeof gearLine==="function"?gearLine(null,x,y):[1,0];   /* null: the world being built */
    return L[0]?0:Math.PI/2;};

  /* HURDLE (3) — a jump stand is built in this order: feet, the wing's frame, the boards set in it, the upright the
     cups clip onto, the cups, and last the bar laid in the cups. THE WINGS ARE SPLAYED 45°, back toward the run-up:
     the mock stood them flat in the bar's plane first, and from the camera that looks along the bar (yaw 0, which is
     where the jump reads best, side-on) the whole hurdle was two thin red sticks. Splayed, each wing shows most of its
     face at both quarter turns. Seen end-on it is still the weakest view of the three pieces — a stand with mass,
     read as a jump the moment the dog goes over it. The bar is at 0.30, under the top of his hop (DOGHOP). */
  const hurdle=({x,y})=>{
    const POST="#C0392B",CAP="#962C21",FRAME="#F2E8D8",BOARD=["#C0392B","#E8DCC8"],TAPE="#E0A430",CUP="#3A3440",FOOT="#8E8A84";
    const BARH=0.30,ZP=0.25,SPLAY=Math.PI/4,ca=Math.cos(SPLAY),sa=Math.sin(SPLAY);
    const parts=[];
    [-1,1].forEach(sd=>{
      /* one wing, built flat — z outward from its upright — then stood at its splay on its own side of the bar */
      const w0=0.03,w1=0.25,top0=0.60,top1=0.42,len=w1-w0,zc=(w0+w1)/2,fall=Math.atan2(top0-top1,len);
      const wing=[{s:"box",x:0,y:0.015,z:w1-0.02,w:0.30,h:0.03,d:0.045,c:FOOT},                          /* its foot */
        {s:"box",x:0,y:0.04,z:zc,w:0.04,h:0.04,d:len+0.02,c:FRAME},                                       /* bottom rail */
        {s:"box",x:0,y:(top0+top1)/2,z:zc,w:0.04,h:0.045,d:Math.hypot(len,top0-top1)+0.03,c:FRAME,rx:sd*fall},  /* top rail, falling away outward */
        {s:"box",x:0,y:top1/2,z:w1,w:0.045,h:top1,d:0.045,c:FRAME}];                                       /* outer stile */
      for(let i=0;i<3;i++){const z=w0+(i+0.5)*len/3,ht=top0+(top1-top0)*(z-w0)/len-0.04;                 /* three boards, each cut to the rail's fall */
        wing.push({s:"box",x:0,y:(ht+0.06)/2,z,w:0.028,h:ht-0.06,d:len/3*0.98,c:BOARD[i%2]});}
      wing.forEach(p=>parts.push({...p,x:(p.x||0)-p.z*sa,z:sd*(ZP+p.z*ca),ry:(p.ry||0)-sd*SPLAY}));
      parts.push({s:"box",x:0,y:0.015,z:sd*ZP,w:0.30,h:0.03,d:0.05,c:FOOT},                               /* the upright's foot */
                 {s:"cyl",x:0,y:0.32,z:sd*ZP,r:0.032,h:0.64,c:POST},                                       /* the upright */
                 {s:"sph",x:0,y:0.65,z:sd*ZP,r:0.038,c:CAP},
                 {s:"box",x:0,y:BARH-0.035,z:sd*(ZP-0.045),w:0.06,h:0.04,d:0.05,c:CUP});});                /* the cup, inside, at the bar */
    const L=2*(ZP-0.02);                                                                                    /* the bar: one pole, taped in five */
    /* THE BAR FALLEN (mq-v292; the engine's own answer, gearBarDown, for a world that takes the bar): the same pole, the
       same tape, lying on the ground just past the uprights on the side a dog lands, and askew, because a bar knocked
       out of its cups does not come to rest square. The cups stand empty. Which way it lies askew is this hurdle's own
       (seed), so two fallen bars in one park do not lie alike. */
    const down=typeof gearBarDown==="function"&&gearBarDown(null,x,y),skew=down?(seed(x,y,2)?0.3:-0.3):0,sk=Math.sin(skew),ck=Math.cos(skew);
    for(let i=0;i<5;i++){const t=-L/2+(i+0.5)*L/5;
      parts.push(down?{s:"cyl",x:0.2+t*sk,y:0.032,z:t*ck,r:0.03,h:L/5+0.001,c:i%2?TAPE:FRAME,rx:Math.PI/2,ry:skew}
                     :{s:"cyl",x:0,y:BARH,z:t,r:0.03,h:L/5+0.001,c:i%2?TAPE:FRAME,rx:Math.PI/2});}
    return turned(parts,runTurn(x,y));};

  /* TUNNEL (4) — a FULL tube, shut overhead, that a dog runs through and a person cannot fit in (the owner asked
     for the full tunnel offered before: a pet goes through it, the player cannot fit).
     Made the way one is: a vinyl sleeve over a spiral of wire, laid on the ground, held down with bags of sand. The
     sleeve is ten staves round an OPEN bore — a cylinder here would be capped, and a capped tube is a drum — with a
     near-black lining, so a mouth seen end-on is dark and the bore really is empty (the guard casts a ray down it).
     Value is painted in: the staves that face the sky paler, the belly darker, because one sun and one ambient are
     all the light there is. The wire shows as raised ribs, and each mouth has a hoop. 0.46 tall: a dog's head clears
     in, a person (0.92) does not. Two things the mock threw out: bags at the foot as round lumps read as WHEELS
     side-on (a blue cart), and saddle bags hung on straps read as a hand cart. Flat pillows lying along the foot,
     each tied at one end, read as sandbags at both quarter turns. */
  const tunnel=({x,y})=>{
    const R=0.23,L=0.94,N=10,LINER="#141220",RIB="#5C86C6",HOOP="#6C93D0",BAG=["#B09766","#9C8456"],TIE="#7A6440";
    const shade=th=>{const up=Math.cos(th);return up>0.6?"#4473BC":up>-0.2?"#2E5FA8":"#234A86";};
    const ap=Math.cos(Math.PI/N),side=2*R*Math.sin(Math.PI/N)+0.012,r2=R-0.028;
    const parts=[];
    for(let k=0;k<N;k++){const th=2*Math.PI*k/N;                                                            /* the sleeve, stave by stave */
      parts.push({s:"box",x:0,y:R+R*ap*Math.cos(th),z:R*ap*Math.sin(th),w:L,h:0.024,d:side,c:shade(th),rx:th},
                 {s:"box",x:0,y:R+r2*ap*Math.cos(th),z:r2*ap*Math.sin(th),w:L-0.01,h:0.012,d:2*r2*Math.sin(Math.PI/N)+0.01,c:LINER,rx:th});}
    for(let i=0;i<8;i++)parts.push({s:"torus",x:-L/2+0.07+i*(L-0.14)/7,y:R,z:0,r:R+0.012,t:0.02,c:RIB,ry:Math.PI/2});   /* the wire */
    [-1,1].forEach(sd=>parts.push({s:"torus",x:sd*(L/2-0.01),y:R,z:0,r:R+0.004,t:0.032,c:HOOP,ry:Math.PI/2}));            /* the mouths */
    /* the bags: filled and dropped by hand, so each lies at its own small angle — the one honest variation here */
    [[-0.25,1],[0.25,-1],[0.25,1],[-0.25,-1]].forEach(([bx,sd],i)=>{const t=(seed(x+i,y+2*i,5)-2)*0.04;
      parts.push({s:"box",x:bx,y:0.035,z:sd*(R+0.075),w:0.26,h:0.07,d:0.12,c:BAG[i%2],ry:t},
                 {s:"box",x:bx+0.1,y:0.035,z:sd*(R+0.075),w:0.03,h:0.074,d:0.124,c:TIE,ry:t});});
    return turned(parts,runTurn(x,y));};

  /* WEAVE POLES (5) — a steel base rail with feet across it, a socket for every pole, the poles, the tape. SIX, at
     GEARWEAVE's spacing (engine/engine.js), which is also where the dog weaves round them, so his line and these
     poles are one set of numbers; FOUR, wider apart, in a world that takes the poles (mq-v292, gearWeave). White poles with the tape at the top, red and blue by turns: at 35 px a tile the
     tops are what reads, and alternating them is what tells six poles from a fence. Seen down their own line (the
     quarter turn that looks along the run) they stand one behind another and read as one striped post — the mock
     says so plainly; the dog weaving left and right is what reads there. */
  const weavePoles=({x,y})=>{
    const G=(typeof gearWeave==="function"&&gearWeave())||(typeof GEARWEAVE==="object"&&GEARWEAVE)||{n:6,gap:0.16},RAIL="#7A7F88",RAILD="#5E636B",POLE="#F2E8D8",TAPE=["#C0392B","#2E5FA8"],PH=0.66;
    const parts=[{s:"box",x:0,y:0.018,z:0,w:0.96,h:0.035,d:0.07,c:RAIL}];
    [-0.46,0.46].forEach(fx=>parts.push({s:"box",x:fx,y:0.014,z:0,w:0.05,h:0.028,d:0.36,c:RAILD}));
    /* FOUR WHERE A WORLD TAKES THE POLES, AND EACH LEANS AS A DOG PASSES IT (mq-v292): the count and spacing are the
       engine's (gearWeave), and so is how far each pole's top has moved this instant (gearLean, 0 with nobody passing).
       A pole is sprung at its socket, so it leans from there as one piece, tape and cap with it: each part is set on
       the leaning line and turned by the same angle. With no lean these are the parts they always were. */
    for(let k=0;k<G.n;k++){const px=(k-(G.n-1)/2)*G.gap,lean=typeof gearLean==="function"?gearLean(null,x,y,k):0;
      if(!lean){parts.push({s:"cyl",x:px,y:0.055,z:0,r:0.042,h:0.05,c:RAILD},
                 {s:"cyl",x:px,y:0.035+PH/2,z:0,r:0.03,h:PH,c:POLE},
                 {s:"cyl",x:px,y:0.035+PH-0.07,z:0,r:0.034,h:0.12,c:TAPE[k%2]},
                 {s:"sph",x:px,y:0.04+PH,z:0,r:0.032,c:TAPE[k%2]});continue;}
      const a=Math.atan2(lean,PH),ca=Math.cos(a),sa=Math.sin(a),on=h=>({x:px,y:0.035+h*ca,z:h*sa});
      parts.push({s:"cyl",x:px,y:0.055,z:0,r:0.042,h:0.05,c:RAILD},
                 {s:"cyl",...on(PH/2),r:0.03,h:PH,c:POLE,rx:a},
                 {s:"cyl",...on(PH-0.07),r:0.034,h:0.12,c:TAPE[k%2],rx:a},
                 {s:"sph",...on(PH+0.005),r:0.032,c:TAPE[k%2]});}
    return turned(parts,runTurn(x,y));};

  /* ---------- PLANTER (b) — the marigold bed, raised, as Meridian built it ----------
     The engine draws `b` as a bed of cempasúchil (`drawBed`, engine/engine.js): soil with a lip, open heads wider than
     they are tall with a green cup under each, and buds — and until 2026-10-04 a world that laid it got exactly that,
     painted on the floor, because the only standing bed was in Meridian's own file. This is that construction, lifted
     and made plain: a painted-concrete curb with a rounded lip a mason's trowel ran round, soil a hand below the lip,
     a mound of near-black foliage, and the heads standing out of it, the middle of the bed higher and the edge heads
     lower. A run of beds shares one curb: walls stand only where the run ends. Every head is the same flower, made of
     the three marks that survive at tile size — a dark collar under it wider than the head (the value step the eye
     reads it by: an orange mass with dark under it is a flower, an orange mass alone is a traffic cone), the head
     itself flattened, and a paler crown. The colours are `petalPal()`, the engine's marigold, so the bed and its own
     petals are one flower; what differs between heads is what differed in the field — size, place and which of the
     packet's hues — seeded on both axes. A world's festival dress for it (papel picado, an ofrenda's arch) stays the
     world's. It stands on a tile a person may walk across (`.walk`), so the gate stands it there rather than refuse
     it; a world that wants its beds walked round says so in its own SOLIDX. */
  const planter=({x,y})=>{const g=glyphAt(x,y);
    const P=(typeof petalPal==="function"&&petalPal())||["#7A2E12","#B8410E","#E2620F","#F2870F","#FBB024","#FFD972"];
    const CURB="#B9B0A2",LIP="#CFC7B9",SOIL="#2F2216",LEAF="#27492F",LEAF2="#3E7C4F",COLLAR="#1B3521",BUD="#4E8A58";
    const N=!same(x,y-1,g),S=!same(x,y+1,g),E=!same(x+1,y,g),Wt=!same(x-1,y,g);
    const x0=Wt?-0.46:-0.5,x1=E?0.46:0.5,z0=N?-0.46:-0.5,z1=S?0.46:0.5,parts=[];
    const wall=(px,pz,ww,dd)=>parts.push({s:"box",x:px,y:0.11,z:pz,w:ww,h:0.22,d:dd,c:CURB},
      {s:"cyl",x:px,y:0.22,z:pz,r:0.045,h:Math.max(ww,dd),c:LIP,rz:ww>dd?Math.PI/2:0,rx:ww>dd?0:Math.PI/2});   /* the lip */
    if(N)wall((x0+x1)/2,-0.42,x1-x0,0.08);if(S)wall((x0+x1)/2,0.42,x1-x0,0.08);
    if(Wt)wall(-0.42,(z0+z1)/2,0.08,z1-z0);if(E)wall(0.42,(z0+z1)/2,0.08,z1-z0);
    const sx0=Wt?-0.38:-0.5,sx1=E?0.38:0.5,sz0=N?-0.38:-0.5,sz1=S?0.38:0.5;
    parts.push({s:"box",x:(sx0+sx1)/2,y:0.16,z:(sz0+sz1)/2,w:sx1-sx0,h:0.08,d:sz1-sz0,c:SOIL});     /* the soil, a hand below the lip */
    const cl=v=>Math.max(-0.3,Math.min(0.3,v));
    for(let i=0;i<9;i++)parts.push({s:"sph",x:cl(-0.28+(i%3)*0.28+(rnd(x,y,i,1)-0.5)*0.1),y:0.25+rnd(x,y,i,3)*0.05,
      z:cl(-0.28+((i/3)|0)*0.28+(rnd(x,y,i,2)-0.5)*0.1),r:0.1+rnd(x,y,i,4)*0.03,sx:1.35,sy:0.45,sz:0.9,ry:rnd(x,y,i,5)*3.14,c:i%3?LEAF:LEAF2}); /* the mound */
    [[-0.26,-0.25],[0.01,-0.27],[0.27,-0.24],[-0.13,0],[0.14,0.02],[-0.27,0.25],[0.02,0.27],[0.27,0.25]].forEach(([hx,hz],i)=>{
      const px=hx+(rnd(x,y,i,6)-0.5)*0.06,pz=hz+(rnd(x,y,i,7)-0.5)*0.06,r=0.075+rnd(x,y,i,8)*0.025,
            k=1+Math.floor(rnd(x,y,i,10)*3),hy=0.38+(1-Math.min(1,Math.hypot(px,pz)/0.42))*0.08+rnd(x,y,i,9)*0.03;
      parts.push({s:"sph",x:px,y:hy-r*0.2,z:pz,r:r*1.25,sy:0.18,c:COLLAR},                   /* the dark under it, wider than the head */
        {s:"sph",x:px,y:hy,z:pz,r,sy:0.7,c:P[k+1]},                                           /* the head, wider than tall */
        {s:"sph",x:px,y:hy+r*0.42,z:pz,r:r*0.55,sy:0.8,c:P[Math.min(5,k+2)]});});             /* its crown, paler */
    [[-0.14,-0.13],[0.15,0.15]].forEach(([bx,bz],i)=>parts.push({s:"cyl",x:bx,y:0.38,z:bz,rt:0.03,rb:0.02,h:0.07,c:BUD},   /* buds: the same plant, younger */
      {s:"sph",x:bx,y:0.425,z:bz,r:0.026,sy:1.2,c:P[2+i]}));
    return parts;};

  /* ---------- GRASS (g) — a tuft, standing ----------
     The engine draws `g` as four blades on the floor. Meridian stood it up and nobody else could: blades from one
     root, cones leaning outward, the ones toward the light longer and paler, one gone to straw, on a fist of soil.
     Lifted as it was. Walked through, so `.walk`; below a person's knee. */
  const grass=({x,y})=>{const h=Math.floor(rnd(x,y,0,1)*8),n=8+(h%3);
    const parts=[{s:"cyl",x:0,y:0.006,z:0,r:0.13,h:0.012,c:"#5A4632"}];                      /* the soil it holds */
    for(let i=0;i<n;i++){const a=i*(Math.PI*2/n)+h*0.35,lit=Math.cos(a+Math.PI*0.75)>0.2;
      const len=0.18+((i*3+h)%4)*0.04+(lit?0.04:0),lean=0.35+((i*5+h)%3)*0.15,bx=Math.cos(a)*0.045,bz=Math.sin(a)*0.045;
      parts.push({s:"cone",x:bx+Math.cos(a)*Math.sin(lean)*len*0.5,y:Math.cos(lean)*len*0.5,z:bz+Math.sin(a)*Math.sin(lean)*len*0.5,
        r:0.022,h:len,c:lit?"#9CD486":"#5FA86A",rx:Math.sin(a)*lean,rz:-Math.cos(a)*lean});}   /* the drawing's green, and a lit one */
    const a=h*0.9+2,len=0.16,lean=0.9;                                                        /* one blade gone to straw */
    parts.push({s:"cone",x:Math.cos(a)*Math.sin(lean)*len*0.5,y:Math.cos(lean)*len*0.5,z:Math.sin(a)*Math.sin(lean)*len*0.5,r:0.018,h:len,c:"#C9B66E",rx:Math.sin(a)*lean,rz:-Math.cos(a)*lean});
    return parts;};

  /* ---------- SITE SIGN (X) — a diamond on a stick ----------
     `TILEDRAW["X"]` draws a yellow board on a post, and in 3D it was that drawing on a billboard turning to face the
     camera — in every world, Meridian's five included, the last flat picture in it. Made as one is: a weighted foot,
     a steel post, a diamond plate bolted near the top and printed on BOTH faces (a site sign is read from both sides
     of the street) in the drawing's yellow, with a dark border round the print and one mark on it, a bar and a dot.
     Not the drawing's emoji — a picture of a picture — and no diagonal stripes, which read as "crossed out" here.
     WHICH WAY IT STANDS was measured, not chosen: turned to its first open side, as the first draft of it was, a
     sign with a fence to its south stood edge-on to the camera at its resting turn, a post and nothing else, in
     Meridian's street (2026-10-04, rendered). Printed on both faces, it reads the same from the north as from the
     south, so it always stands across the north-south line, and only its turn from that varies, a few degrees from
     where it was dropped; nothing else varies. */
  const siteSign=({x,y})=>{
    const FOOT="#2F343A",POST="#8E969E",FACE="#E7C25A",EDGE="#2B2410",BOLT="#C9CDD2",SIDE=0.36/Math.SQRT2,B=0.025,Z=0.03,MID=0.62;
    const parts=[{s:"box",x:0,y:0.03,z:0,w:0.30,h:0.06,d:0.20,c:FOOT},                       /* the weighted foot */
      {s:"cyl",x:0,y:0.42,z:0,r:0.02,h:0.72,c:POST},                                          /* the post, 0.06 to 0.78 */
      {s:"box",x:0,y:MID,z:Z,w:SIDE,h:SIDE,d:0.01,c:EDGE,rz:Math.PI/4},                       /* the plate, 0.36 across: its dark is the border */
      {s:"box",x:0,y:MID,z:Z+0.0065,w:SIDE-2*B,h:SIDE-2*B,d:0.003,c:FACE,rz:Math.PI/4},       /* printed on the front */
      {s:"box",x:0,y:MID,z:Z-0.0065,w:SIDE-2*B,h:SIDE-2*B,d:0.003,c:FACE,rz:Math.PI/4}];      /* and on the back */
    [1,-1].forEach(f=>parts.push({s:"box",x:0,y:MID+0.025,z:Z+f*0.0085,w:0.026,h:0.085,d:0.002,c:EDGE},   /* the mark, both faces */
                                 {s:"box",x:0,y:MID-0.05,z:Z+f*0.0085,w:0.026,h:0.026,d:0.002,c:EDGE}));
    [0.09,-0.09].forEach(dy=>parts.push({s:"cyl",x:0,y:MID+dy,z:Z-0.012,r:0.01,h:0.03,c:BOLT,rx:Math.PI/2}));   /* bolted to the post */
    return turned(parts,(rnd(x,y,2,2)-0.5)*0.34);};                                         /* ±10° from where it was dropped */

  /* ---------- WHAT A DOG LEAVES (no letter) — a soft little mound, and nothing on it ----------
     (mq-v291; the owner's confirmed goal of 2026-11-21 on the mess a dog leaves.) Until now the mess was one picture
     character with a face, written on a card. This is the first of the figure's looks (engine/engine.js, grep `THE
     MESS IS A FIGURE`, its list MESSLOOKS), every world's unless it names another or the old picture character, and it
     stands in the 3D camera instead: three soft lobes, each wider than tall, each smaller than the one
     under it, set a hair off one another's middle the way a thing dropped is. It is not a tile and no letter is bound
     to it: engine/engine3d.js (t3Mess) builds it once per mark and moves it to where the mark lies.
     WHAT IT MAY NEVER GROW, and test/engine.smoke.js holds it to (grep `messFig`): a face. Every part is one of these
     browns, shading from its own colour at the top to a darker one at the foot; no part is white, black or red, no
     two small parts sit side by side over a third, and nothing here is a picture. The lobes stack on ONE line, so
     from no side are there two of anything.
     0.34 across and 0.23 tall: as wide as the character it replaces was written, and lower. The flat cameras draw the
     same three lobes from the side (engine/engine.js, drawMessLayers), and the check measures one against the other.
     The next look, planned and not built (small round balls linked together), is a shape of its own beside this one. */
  const dogMess=()=>[
    {s:"sph",x:0,y:0.05,z:0,r:0.17,sy:0.42,sz:0.9,c:"#7B6142",cb:"#5A4630"},                  /* the foot, wide and low */
    {s:"sph",x:0.015,y:0.125,z:-0.01,r:0.115,sy:0.5,c:"#86694A",cb:"#6B5338"},                /* the middle */
    {s:"sph",x:-0.01,y:0.19,z:0.005,r:0.065,sy:0.62,c:"#8E7150",cb:"#7B6142"}];               /* the top, round, no point */

  /* ---------- THE KITCHEN WALL (2026-10-29) — the places a kitchen keeps things in, each drawn shut and open ----------
     A kitchen wall stands in rows over one floor line: a TALL piece stands the whole height on its own (the fridge
     above, the freezer below); a LOWER piece stands on the floor; the WORKTOP lies on it at a person's waist, its top
     on the counter's own line (0.57, as `K` has it); an UPPER piece hangs on the wall at head height over that. Each
     kind's height band is written once, in engine/kitchen.js (`KITCHEN.bands`), and test/engine.smoke.js holds every
     piece here inside its band, shut and open, so pieces of different rows built in one square stack without touching.
     `K` is a café counter with its machine and `S` a bookcase on the floor, so the kitchen's worktop and its wall shelf
     are pieces of their own here, and neither letter changes.
     EACH IS BUILT IN THE ORDER A JOINER BUILDS IT: the carcass first (two sides, a bottom and a top between them, a
     plain back; a kick set back under a lower piece so there is shade at the floor; one shelf inside on pins), then the
     doors hung on their hinges or the drawers fitted on their runners, then the handles, where the hand reaches: low on
     a door above the head, high on one below the waist. The cabinets are the theme's furniture wood (`C.desk` for the
     carcass, `C.deskTop` for what you touch), as the desk and the bookcase are; the inside is dark, so an open one reads
     as open and its shelf as a pale line.
     FINISHED (2026-10-30, `finish` in the shape's argument, a name on `KITCHEN.finishes`, `finishOf` at the top of this
     file): a painted kitchen is painted where it shows and nowhere else, so the finish's `body` takes the carcass's sides
     and top, its `front` the doors' frames and sunk panels, the drawers' fronts and the whole of an open shelf; the shelf
     on its pins, the back, the floor in shade and the drawers' pale boxes are the board and stay it, and the handles stay
     the one pale metal. The fridge and the freezer take the finish's `goods` as an enamel on their shell and their doors
     or fronts, or keep their own steel and frost when it has none (wood). The worktop is stone and takes none. Left out,
     every piece is wood: its parts exactly as they were before there were finishes. They come off one line, so nothing varies between two of them and no seed is
     read; each stands with its back on the wall wherever there is one, and a lower piece and the worktop are the full
     tile wide, so a run of them is one run with one top line.
     OPEN, `open` in the shape's argument, 0 (shut, and left out) to 1 (`openOf`): every door turns on its hinge, every
     drawer slides out on its runners (`SWING`, `PULL`, at the top of this file). The shelf and the worktop have nothing
     to open, and do not read it. THE PARTS SAY WHAT THEY ARE — `door`, `drawer`, `front`, `handle`, `kick`, `plank`,
     `slab`, `splash`, `inside` — as the table's cloth and plates do, so the suite can find a door and watch it turn;
     the bake reads none of them. */
  const KICK="#2A2520",INSIDE="#3B342C",PULLS="#D9D4E0";
  const carcass=(lo,hi,D,c,shelves)=>{const T=0.02,H=hi-lo,m=(lo+hi)/2;
    const ps=[{s:"box",x:-(0.5-T/2),y:m,z:0,w:T,h:H,d:D,c,carcass:1},{s:"box",x:0.5-T/2,y:m,z:0,w:T,h:H,d:D,c,carcass:1},
      {s:"box",x:0,y:lo+T/2,z:0,w:1-2*T,h:T,d:D,c:INSIDE,carcass:1,inside:1},                /* its floor, in shade inside */
      {s:"box",x:0,y:hi-T/2,z:0,w:1-2*T,h:T,d:D,c,carcass:1},
      {s:"box",x:0,y:m,z:-D/2+0.005,w:1-2*T,h:H-2*T,d:0.01,c:INSIDE,carcass:1,inside:1}];   /* the back, plain and in shade */
    shelves.forEach(sy=>ps.push({s:"box",x:0,y:sy,z:-0.01,w:1-2*T,h:0.018,d:D-0.04,c:C.deskTop,shelf:1}));
    return ps;};
  /* TWO DOORS, each hung on its OUTER edge, so the pair opens from the middle: the left one turns one way, the right
     the other, and both come toward the room. Each is made as a cupboard door is, a frame and a panel: two stiles and
     two rails 0.055 wide, 0.02 thick, round a panel sunk 0.006 and a shade darker, with a reveal of 0.006 round the
     door (a flat slab here was a box with two handles, rendered 2026-10-29). A bar handle on the inner stile at `hy`: a
     bar and not a knob, because a knob is under a pixel at street size. */
  const doors=(lo,hi,D,hy,t,front)=>{const FR=front||C.deskTop,G=0.006,DT=0.02,F=0.055,W=(1-3*G)/2,H=hi-lo,zf=D/2+DT/2,a=SWING*t,PANEL=dim(FR,0.85),leaves=[],pulls=[];
    [[-1,"l"],[1,"r"]].forEach(([sd,k])=>{const hx=sd*(0.5-G),cx=hx-sd*W/2,cy=(lo+hi)/2;
      leaves.push(...swing([{s:"box",x:cx,y:cy,z:zf-0.003,w:W-2*F+0.01,h:H-2*F+0.01,d:DT-0.006,c:PANEL,door:k},   /* the panel */
        {s:"box",x:cx-W/2+F/2,y:cy,z:zf,w:F,h:H,d:DT,c:FR,door:k},{s:"box",x:cx+W/2-F/2,y:cy,z:zf,w:F,h:H,d:DT,c:FR,door:k},   /* the stiles */
        {s:"box",x:cx,y:hi-F/2,z:zf,w:W-2*F,h:F,d:DT,c:FR,door:k},{s:"box",x:cx,y:lo+F/2,z:zf,w:W-2*F,h:F,d:DT,c:FR,door:k}],   /* the rails */
        hx,zf,sd*a));
      pulls.push(...swing([{s:"box",x:hx-sd*(W-F/2),y:hy,z:zf+DT/2+0.01,w:0.026,h:0.12,d:0.02,c:PULLS,door:k,handle:k}],hx,zf,sd*a));});
    return leaves.concat(pulls);};
  /* DRAWERS, fitted in a carcass from the top down: each a front 0.02 thick over a box (a floor in shade, two sides and
     a back, the depth of the carcass less its back), every one of them pulled out by the same amount; then a bar
     handle across the top of each front. `fronts` are the fronts' heights, top first, with a reveal of 0.006 between. */
  const drawerSet=(hi,D,W,fronts,box,t)=>{const G=0.006,DT=0.02,zf=D/2+DT/2,DB=D-0.06,out=PULL*DB*t,made=[],pulls=[];
    let top=hi;
    fronts.forEach((h,i)=>{const k=i+1,by=top-h+0.02,bh=h-0.05,bw=W-0.08,zc=D/2-DB/2;
      made.push(...pulled([{s:"box",x:0,y:top-h/2,z:zf,w:W,h,d:DT,c:box.front,drawer:k,front:k},
        {s:"box",x:0,y:by,z:zc,w:bw,h:0.012,d:DB,c:box.floor,drawer:k,inside:1},
        {s:"box",x:-(bw/2-0.006),y:by+bh/2,z:zc,w:0.012,h:bh,d:DB,c:box.side,drawer:k},
        {s:"box",x:bw/2-0.006,y:by+bh/2,z:zc,w:0.012,h:bh,d:DB,c:box.side,drawer:k},
        {s:"box",x:0,y:by+bh/2,z:D/2-DB+0.006,w:bw,h:bh,d:0.012,c:box.side,drawer:k}],out));
      pulls.push(...pulled([{s:"box",x:0,y:top-0.045,z:zf+DT/2+0.01,w:box.pullW,h:box.pullH,d:0.02,c:box.pull,drawer:k,handle:k}],out));
      top-=h+G;});
    return made.concat(pulls);};

  /* ---------- FREEZER (▉) — the fridge's sibling: a white good with three drawers ----------
     Off the same line as the fridge, so the same plinth set back, the same width and depth and the same place in its
     tile (it turns to its first open side, as the fridge does, and stands where the fridge stands): two white goods at
     the two ends of a kitchen wall line up. Frost-pale where the fridge is steel-pale. The body is a shell lined white
     inside, with a shelf between each two bays and the seal's line set back at each gap; three drawers the height of a
     third each, every one a front over a white basket with a floor in shade; a bar handle across the top of each front.
     Open, the three come out together. */
  const freezer=({x,y,open,finish,face})=>{
    const G=finishOf(finish).goods;   /* its enamel, from its finish; its own frost-pale when the finish leaves the white goods as they are */
    const CARC=G?G.body:"#A9B6C3",FRONT=G?G.front:"#C6D0DB",SEAM="#5A6068",HANDLE="#5A6068",PLINTH="#2F343A",LINER="#E4EAF0",BASKET="#CBD5DF",FLOOR="#8796A6",T=0.02;
    const parts=[{s:"box",x:0,y:0.025,z:0,w:0.6,h:0.05,d:0.53,c:PLINTH},                    /* 1 · the plinth, set back */
      {s:"box",x:-0.3,y:0.5,z:0,w:T,h:0.9,d:0.55,c:CARC,carcass:1},{s:"box",x:0.3,y:0.5,z:0,w:T,h:0.9,d:0.55,c:CARC,carcass:1},
      {s:"box",x:0,y:0.94,z:0,w:0.58,h:T,d:0.55,c:CARC,carcass:1},{s:"box",x:0,y:0.06,z:0,w:0.58,h:T,d:0.55,c:CARC,carcass:1},
      {s:"box",x:0,y:0.5,z:-0.265,w:0.58,h:0.86,d:0.02,c:CARC,carcass:1},
      {s:"box",x:0,y:0.5,z:-0.25,w:0.56,h:0.86,d:0.01,c:LINER,inside:1}];                     /*   lined white */
    [0.358,0.648].forEach(sy=>parts.push({s:"box",x:0,y:sy,z:-0.01,w:0.56,h:T,d:0.51,c:LINER,inside:1},   /*   a shelf between two bays */
                                     {s:"box",x:0,y:sy,z:0.276,w:0.6,h:0.01,d:0.006,c:SEAM,carcass:1})); /*   the seal's line, set back, in each gap */
    /* 2 · the drawers, 0.935 down to 0.07, each 0.284 or 0.285 high with the 0.006 gaps at 0.648 and 0.358; 0.55 deep,
       as the fridge is, so the fronts stand where the fridge's doors stand. 3 · the handles, in drawerSet. */
    drawerSet(0.935,0.55,0.6,[0.284,0.284,0.285],{front:FRONT,floor:FLOOR,side:BASKET,pull:HANDLE,pullW:0.34,pullH:0.03},openOf(open))
      .forEach(p=>parts.push(p));
    return turned(parts,facingOr(x,y,face));};

  /* ---------- UPPER CUPBOARDS (⬒) — hung on the wall at head height, two doors ----------
     0.34 deep, from 0.70 to 1.00: over the worktop's splash, under the top of the wall. Handles low on the doors. */
  const upperCupboard=({x,y,open,finish,face})=>{const D=0.34,lo=0.7,hi=1.0,at=atWall(x,y,face),F=finishOf(finish);
    const parts=carcass(lo,hi,D,F.body,[0.85]).concat(doors(lo+0.005,hi-0.005,D,lo+0.085,openOf(open),F.front));
    if(at.back)parts.forEach(p=>{p.z-=0.5-D/2;});                                            /* hung on the wall */
    return turned(parts,at.ry);};

  /* ---------- LOWER CUPBOARDS (⬓) — on the floor, two doors, a kick ----------
     0.60 deep, its carcass from 0.06 to 0.54 on a kick set back 0.05 behind the doors (any further and the camera, 40° up,
     never sees it), so a worktop laid on it has its top on
     the counter's line. Handles high on the doors. */
  const lowerCupboard=({x,y,open,finish,face})=>{const D=0.6,lo=0.06,hi=0.54,at=atWall(x,y,face),F=finishOf(finish);
    const parts=[{s:"box",x:0,y:0.03,z:-0.015,w:0.98,h:0.06,d:D-0.03,c:KICK,kick:1}]
      .concat(carcass(lo,hi,D,F.body,[0.3]),doors(lo+0.005,hi-0.005,D,hi-0.085,openOf(open),F.front));
    if(at.back)parts.forEach(p=>{p.z-=0.5-D/2;});                                            /* its back on the wall */
    return turned(parts,at.ry);};

  /* ---------- DRAWERS (☷) — on the floor, three drawers, a kick ----------
     The lower cupboard's carcass and kick, with no shelf, and three drawers fitted from the top down, the top one the
     shallowest (what is kept in a top drawer is small), the boxes pale wood with a floor in shade. */
  const drawers=({x,y,open,finish,face})=>{const D=0.6,at=atWall(x,y,face),F=finishOf(finish);
    const parts=[{s:"box",x:0,y:0.03,z:-0.015,w:0.98,h:0.06,d:D-0.03,c:KICK,kick:1}]
      .concat(carcass(0.06,0.54,D,F.body,[]),
        drawerSet(0.535,D,0.988,[0.13,0.16,0.168],{front:F.front,floor:"#6A5E4C",side:"#C8B994",pull:PULLS,pullW:0.24,pullH:0.026},openOf(open)));
    if(at.back)parts.forEach(p=>{p.z-=0.5-D/2;});
    return turned(parts,at.ry);};

  /* ---------- WALL SHELF (⊤) — an open shelf hung on the wall, three planks ----------
     Hung where the upper cupboards hang, 0.26 deep: two cheeks and a top, a plain dark back so the gap over each plank
     reads, and three planks cut on one jig and set at one pitch, the lowest its floor. Nothing on it: what is kept on a
     shelf is the game's. It has nothing to open. */
  const wallShelf=({x,y,finish,face})=>{const D=0.26,lo=0.7,hi=1.0,T=0.03,m=(lo+hi)/2,at=atWall(x,y,face),FR=finishOf(finish).front;   /* an open shelf is painted whole: its finish's front */
    const parts=[{s:"box",x:-(0.5-T/2),y:m,z:0,w:T,h:hi-lo,d:D,c:FR,carcass:1},       /* 1 · the cheeks and the top */
      {s:"box",x:0.5-T/2,y:m,z:0,w:T,h:hi-lo,d:D,c:FR,carcass:1},
      {s:"box",x:0,y:hi-0.0125,z:0,w:1.0,h:0.025,d:D,c:FR,carcass:1},
      {s:"box",x:0,y:m,z:-D/2+0.005,w:1-2*T,h:hi-lo-0.025,d:0.01,c:"#2E2A33",carcass:1,inside:1}];   /*   the back */
    [lo+0.011,lo+0.1,lo+0.19].forEach((py,i)=>parts.push({s:"box",x:0,y:py,z:0.005,w:1-2*T,h:0.022,d:D-0.01,c:FR,plank:i+1}));  /* 2 · the planks */
    if(at.back)parts.forEach(p=>{p.z-=0.5-D/2;});
    return turned(parts,at.ry);};

  /* ---------- WORKTOP (━) — a slab on the lower pieces, a splash behind it ----------
     The slab is the full tile wide so a run of them is one top, 0.64 deep so it stands proud of the doors under it, its
     top on the counter's line (0.54 to 0.57) and a pale edge along the front; behind it, against the wall, a splash of
     tiles laid in a bond, 0.12 high, its joints on the world's grid so they run on through a run. It lies on whatever
     stands under it and has nothing to open. */
  const worktop=({x,y,face})=>{const D=0.64,at=atWall(x,y,face),ZS=-D/2+0.0075,ZG=-D/2+0.0165;
    const SLAB="#A39FAE",EDGE="#CFCBD8",TILE="#D8D3C6",GROUT="#8F8A80";
    const parts=[{s:"box",x:0,y:0.555,z:0,w:1.0,h:0.03,d:D,c:SLAB,slab:1},                   /* the slab */
      {s:"box",x:0,y:0.555,z:D/2+0.006,w:1.0,h:0.03,d:0.012,c:EDGE,slab:1},                   /* its edge */
      {s:"box",x:0,y:0.63,z:ZS,w:1.0,h:0.12,d:0.015,c:TILE,splash:1},                         /* the splash */
      {s:"box",x:0,y:0.61,z:ZG,w:1.0,h:0.006,d:0.003,c:GROUT,splash:1},{s:"box",x:0,y:0.65,z:ZG,w:1.0,h:0.006,d:0.003,c:GROUT,splash:1}];
    [[0.59,[-0.25,0,0.25]],[0.63,[-0.375,-0.125,0.125,0.375]],[0.67,[-0.25,0,0.25]]].forEach(([gy,xs])=>xs.forEach(gx=>
      parts.push({s:"box",x:gx,y:gy,z:ZG,w:0.006,h:0.04,d:0.003,c:GROUT,splash:1})));         /*   its joints, in a bond */
    if(at.back)parts.forEach(p=>{p.z-=0.5-D/2;});
    return turned(parts,at.ry);};

  /* ---------- WARDROBE (⎕) — the closet: a tall carcass, two doors, a rail, and what hangs on it (2026-10-30) ----------
     Built in the order a joiner builds one and a person fills one. 1 · THE CARCASS, the kitchen's own (`carcass`): two
     tall sides, a bottom in shade, a top, a plain back, on a kick set back so there is shade at the floor, the whole of
     it from the floor to 0.98, under the top of the wall (1.10) and over a person's head (0.92); one shelf near the top
     on pins, for hats and folded things, and a cornice laid on its top, standing proud of the front and a step paler, which
     is the line that tells a wardrobe from a cupboard at the size it is seen. 2 · THE RAIL, a round bar across the carcass under that shelf, on a bracket at
     each end. 3 · THE DOORS, the cupboards' two frame-and-panel doors (`doors`) the carcass's height, each hung on its
     outer edge, so the pair opens from the middle; 4 · their bar handles on the inner stiles at a standing hand's height.
     5 · WHAT A HAND HUNG IN IT: hangers off one set, all one shape at one pitch along the rail, each with its hook over the
     bar, and on each a garment hanging edge-on to the doors (a rail runs side to side, so a hanger hangs front to back, and
     from the doors you see the row of their edges, as you see a closet's), its length and its colour what was hung there:
     those two are the only things that vary, by the tile's own number on both axes. The colours are cloth, a step darker
     than the wood round them, so the row reads as a row of things and not as the back. Back on the wall wherever there is
     one, facing the room. Shut it is 38 parts, 484 triangles. `open` turns the doors as the cupboards' turn; the world opens nothing on it today, and the
     character creator is what a person opens it for. The parts say what they are: `carcass`, `inside`, `shelf`, `rail`,
     `hanger`, `garment`, `door`, `handle`, `kick`. */
  const CLOTH=["#3D5A80","#8C2F39","#4F6D3A","#C9A227","#5B4B8A","#2F3E46","#B5654A"];
  const wardrobe=({x,y,open})=>{const D=0.58,lo=0.06,hi=0.98,at=backToWall(x,y,"◧"),RY=0.8;   /* a kitchen column beside it is not its wall (sprint 8a) */
    const parts=[{s:"box",x:0,y:0.03,z:-0.015,w:0.98,h:0.06,d:D-0.03,c:KICK,kick:1}]                /* 1 · the kick, set back */
      .concat(carcass(lo,hi,D,C.desk,[0.86]));                                                    /*   the carcass, its hat shelf */
    parts.push({s:"box",x:0,y:hi+0.011,z:0.02,w:1.0,h:0.022,d:D+0.04,c:C.deskTop,carcass:1,cornice:1});   /*   the cornice, proud of the doors */
    parts.push({s:"cyl",x:0,y:RY,z:-0.02,r:0.012,h:0.94,c:PULLS,rz:Math.PI/2,rail:1});             /* 2 · the rail, side to side */
    [-1,1].forEach(sd=>parts.push({s:"box",x:sd*0.465,y:RY,z:-0.02,w:0.03,h:0.05,d:0.05,c:PULLS,rail:1}));   /*   its two brackets */
    const n=5,pitch=0.17;                                                                         /* 5 · hangers off one set */
    for(let i=0;i<n;i++){const hx=-pitch*(n-1)/2+i*pitch,len=0.36+rnd(x,y,i,1)*0.22,c=CLOTH[Math.floor(rnd(x,y,i,2)*CLOTH.length)];
      parts.push({s:"box",x:hx,y:RY+0.03,z:-0.02,w:0.008,h:0.035,d:0.008,c:PULLS,hanger:i+1,inside:1},           /* the hook over the bar */
        {s:"box",x:hx,y:RY-0.03,z:-0.02,w:0.012,h:0.014,d:0.36,c:"#C8B994",hanger:i+1,inside:1},                  /* its shoulders, front to back */
        {s:"box",x:hx,y:RY-0.037-len/2,z:-0.02,w:0.07,h:len,d:0.34,c,garment:i+1,inside:1});}                        /* what hangs on it, edge-on */
    doors(lo+0.005,hi-0.005,D,0.5,openOf(open)).forEach(p=>parts.push(p));                       /* 3 · the doors, 4 · their handles */
    if(at.back)parts.forEach(p=>{p.z-=0.5-D/2;});                                                /* its back on the wall */
    return turned(parts,at.ry);};

  /* ---------- A KITCHEN COLUMN (◧, 2026-10-30) — the places in one square of a kitchen wall, one over another ----------
     Not a piece of its own: one square of a wall a world lays out (engine/engine.js, grep "THE KITCHEN LAYOUT"), built as
     the places in it are built, each kind with the piece `KITCHEN.pieces` names, each piece standing in its own band
     (`KITCHEN.bands`), so a lower piece on the floor, the worktop on it and an upper piece hung over that come out one
     over another without touching, and a tall piece stands alone. `places` is what the engine hands it, checked before it
     is: [{kind, open, finish}], open from 0 to 1 and the finish's name as every piece reads them (a place with no finish
     is handed none, so its piece is built exactly as before there were finishes). Each part says which place it belongs to (`place`, its
     index in `places`), as a door says it is a door, so the suite can tell the pieces apart in one square. `face` (sprint 7):
     a column on a side wall (an L, a U, or, from 2026-11-11, a kitchen along all four walls: up to three side walls) is
     handed its wall's way, `north`, `south`, `east` or `west`, and every piece in
     it is turned to face the room that way, its back on that wall; a back wall's column is handed none, and its pieces read
     the map as they always did. A kind the
     library has no piece for, or a page with no `KITCHEN`, builds nothing for that place. */
  const kitchenColumn=({x,y,places,face})=>{const K=typeof KITCHEN==="object"&&KITCHEN,out=[];
    if(!K||!Array.isArray(places))return out;
    const f=faceOf(face);   /* a column on a side wall (sprint 7) hands each piece its wall's way; any other, nothing, as before */
    places.forEach((pl,i)=>{const fn=pl&&K.pieces&&SH[K.pieces[pl.kind]];if(typeof fn!=="function")return;
      const a=pl.finish===undefined?{x,y,open:pl.open}:{x,y,open:pl.open,finish:pl.finish};if(f!==null)a.face=face;
      fn(a).forEach(p=>out.push({...p,place:i}));});
    return out;};

  /* WHAT EACH SHAPE CLAIMS, where the gate and the suite can read it. `drawing` is the letter whose engine drawing
     the shape was built from, part for part — the gate lets a world take a letter that already stands as a drawing
     only when its shape says this, and test/engine.smoke.js measures every such claim against that drawing (a claim
     with no measurement is a red there). `walk` says the shape may stand on a tile a person walks across, so the gate
     stands it instead of refusing it (engine/engine.js, the gate, clause 4). */
  desk.drawing="D";table.drawing="T";shelving.drawing="S";stove.drawing="V";counter.drawing="K";
  planter.drawing="b";grass.drawing="g";siteSign.drawing="X";
  freezer.drawing="▉";upperCupboard.drawing="⬒";lowerCupboard.drawing="⬓";drawers.drawing="☷";wallShelf.drawing="⊤";worktop.drawing="━";
  wardrobe.drawing="⎕";
  planter.walk=true;grass.walk=true;

  /* ---------- THE STREET (2026-12-08) — a lamp post, a bowl planter, an urn, a bench and a short post ----------
     The pieces a path or a plaza is dressed with, each built the way it is made: an iron post cast in its sections
     and a lantern set on its top; a bowl of cast stone on its foot, filled and planted; a thrown pot on a stone plinth;
     a bench of two cast ends with slats bolted across them; a post cast round with its cap. Plain, so any world's street
     may take them, in the order of the joints; what a world plants in them, beyond a mound of green and a few flowers,
     is its own. Units as everywhere here: a tile is 1.0, a person about 1.0 tall, y up from the floor. */
  const IRON="#26282C",IRON2="#3A3D43",LAMP="#F4DC9A",STONE="#C9B89B",STONE2="#A8977B",RIMSTONE="#D8CAB0",
        POT="#B5643C",POT2="#8E4A2A",PLINTH="#CDBFA6",PLINTH2="#DDD1BA",SLAT="#8A5A34",SLAT2="#6F4527",
        GREEN="#3E7C4F",GREEN2="#27492F",AGAVE="#4E7A3A",BLOOM=["#C8323C","#E8D7DA","#D85A8C"];
  const lampPost=()=>{const p=[];
    p.push({s:"cyl",x:0,y:0.06,z:0,rt:0.13,rb:0.15,h:0.12,c:IRON,part:"foot"},         /* the foot, cast first */
      {s:"cyl",x:0,y:0.15,z:0,rt:0.08,rb:0.1,h:0.06,c:IRON2,part:"foot"},
      {s:"cyl",x:0,y:0.9,z:0,rt:0.035,rb:0.05,h:1.5,c:IRON,part:"shaft"},              /* the shaft, from 0.15 to 1.65 */
      {s:"torus",x:0,y:0.45,z:0,r:0.055,t:0.015,rx:Math.PI/2,c:IRON2,part:"ring"},
      {s:"torus",x:0,y:1.2,z:0,r:0.045,t:0.012,rx:Math.PI/2,c:IRON2,part:"ring"},
      {s:"cyl",x:0,y:1.68,z:0,rt:0.07,rb:0.04,h:0.06,c:IRON2,part:"capital"},          /* the capital the lantern sits on */
      {s:"cyl",x:0,y:1.715,z:0,r:0.1,h:0.02,c:IRON,part:"lantern"},
      {s:"box",x:0,y:1.84,z:0,w:0.15,h:0.23,d:0.15,c:LAMP,a:0.55,part:"lantern"},     /* the glass, warm */
      {s:"sph",x:0,y:1.83,z:0,r:0.045,c:"#FFF1C4",part:"light"});   /* the bulb, pale; it does not glow at night (a light that glows is a later step) */
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>p.push({s:"box",x:a*0.078,y:1.84,z:b*0.078,w:0.016,h:0.24,d:0.016,c:IRON,part:"lantern"}));
    p.push({s:"cone",x:0,y:2.0,z:0,r:0.13,h:0.1,c:IRON,part:"roof"},{s:"sph",x:0,y:2.07,z:0,r:0.022,c:IRON2,part:"finial"});
    return p;};
  const bowlPlanter=({x,y})=>{const p=[];
    p.push({s:"cyl",x:0,y:0.04,z:0,r:0.16,h:0.08,c:STONE2,part:"foot"},
      {s:"cyl",x:0,y:0.14,z:0,rt:0.08,rb:0.1,h:0.12,c:STONE2,part:"stem"},
      {s:"cyl",x:0,y:0.32,z:0,rt:0.4,rb:0.17,h:0.24,c:STONE,part:"bowl"},              /* the bowl, 0.20 to 0.44 */
      {s:"torus",x:0,y:0.44,z:0,r:0.39,t:0.03,rx:Math.PI/2,c:RIMSTONE,part:"rim"},
      {s:"cyl",x:0,y:0.43,z:0,r:0.36,h:0.02,c:"#2F2216",part:"soil"});
    for(let i=0;i<7;i++){const a=i/7*6.283+rnd(x,y,i,1)*0.6,d=i?0.2+rnd(x,y,i,2)*0.06:0;   /* the mound, planted as one bed */
      p.push({s:"sph",x:Math.cos(a)*d,y:0.5+(i?0:0.05)+rnd(x,y,i,3)*0.03,z:Math.sin(a)*d,r:0.13+rnd(x,y,i,4)*0.03,sy:0.6,c:i%2?GREEN:GREEN2,part:"leaves"});}
    const k=seed(x*5+3,y*3+1,BLOOM.length);                                             /* one kind of flower to a bowl, chosen when it was planted */
    for(let i=0;i<10;i++){const a=i/10*6.283+rnd(x,y,i,5),d=0.08+rnd(x,y,i,6)*0.22;
      p.push({s:"sph",x:Math.cos(a)*d,y:0.585+rnd(x,y,i,7)*0.03-d*0.12,z:Math.sin(a)*d,r:0.03,sy:0.6,c:BLOOM[k],part:"flower"});}
    return p;};
  const urn=({x,y})=>{const p=[];
    p.push({s:"box",x:0,y:0.1,z:0,w:0.4,h:0.2,d:0.4,c:PLINTH,part:"plinth"},
      {s:"box",x:0,y:0.215,z:0,w:0.44,h:0.03,d:0.44,c:PLINTH2,part:"plinth"},
      {s:"cyl",x:0,y:0.265,z:0,rt:0.08,rb:0.13,h:0.07,c:POT2,part:"foot"},              /* the pot, thrown: foot, body, shoulder, neck, lip */
      {s:"sph",x:0,y:0.48,z:0,r:0.2,sy:1.05,c:POT,part:"body"},
      {s:"torus",x:0,y:0.62,z:0,r:0.13,t:0.022,rx:Math.PI/2,c:POT2,part:"shoulder"},
      {s:"cyl",x:0,y:0.69,z:0,rt:0.11,rb:0.085,h:0.08,c:POT,part:"neck"},
      {s:"torus",x:0,y:0.735,z:0,r:0.12,t:0.026,rx:Math.PI/2,c:POT2,part:"lip"});
    [-1,1].forEach(sd=>p.push({s:"torus",x:sd*0.2,y:0.56,z:0,r:0.05,t:0.013,arc:Math.PI,rz:sd>0?-Math.PI/2:Math.PI/2,c:POT2,part:"handle"}));
    const n=5+seed(x,y,2);                                                              /* an agave in it, its leaves off one rosette */
    for(let i=0;i<n;i++){const a=i/n*6.283+rnd(x,y,i,1)*0.4;
      p.push({s:"cone",x:Math.cos(a)*0.05,y:0.86,z:Math.sin(a)*0.05,r:0.03,h:0.26,rx:Math.sin(a)*0.55,rz:-Math.cos(a)*0.55,c:AGAVE,part:"plant"});}
    return p;};
  const bench=({x,y})=>{const p=[];
    [-0.41,0.41].forEach(ex=>p.push(                                                     /* the two cast ends */
      {s:"box",x:ex,y:0.13,z:0.12,w:0.04,h:0.26,d:0.04,c:IRON,part:"end"},
      {s:"box",x:ex,y:0.27,z:-0.11,w:0.04,h:0.54,d:0.04,rx:-0.14,c:IRON,part:"end"},
      {s:"box",x:ex,y:0.255,z:0,w:0.04,h:0.03,d:0.3,c:IRON,part:"end"},
      {s:"box",x:ex,y:0.39,z:0.03,w:0.045,h:0.03,d:0.3,c:IRON,part:"arm"},
      {s:"box",x:ex,y:0.33,z:0.155,w:0.03,h:0.12,d:0.03,c:IRON,part:"arm"}));
    [0.11,0.04,-0.03,-0.1].forEach(z=>p.push({s:"box",x:0,y:0.285,z,w:0.9,h:0.025,d:0.06,c:SLAT,part:"seat"}));   /* the seat, slats bolted across */
    [0.36,0.44,0.52].forEach((yy,i)=>p.push({s:"box",x:0,y:yy,z:-0.135-i*0.011,w:0.9,h:0.055,d:0.02,rx:-0.14,c:SLAT2,part:"back"}));
    return turned(p,facing(x,y));};
  const shortPost=()=>[
    {s:"cyl",x:0,y:0.03,z:0,r:0.09,h:0.06,c:IRON,part:"foot"},
    {s:"cyl",x:0,y:0.24,z:0,rt:0.065,rb:0.075,h:0.36,c:"#34363A",part:"body"},
    {s:"torus",x:0,y:0.37,z:0,r:0.068,t:0.012,rx:Math.PI/2,c:IRON2,part:"band"},
    {s:"sph",x:0,y:0.42,z:0,r:0.068,sy:0.7,c:"#34363A",part:"cap"},
    {s:"sph",x:0,y:0.475,z:0,r:0.018,c:IRON2,part:"cap"}];

  /* ---------- THE MOTORBIKE (2026-12-10) — a small electric sporty motorbike for one rider: its SHAPE only ----------
     A plain shape that no world lays and no letter is bound to: no world sees it until one asks for it by name. Riding it,
     getting on and off, and calling it are later steps; this one is how it is built, so those steps find what they need.
     ITS SIZE, read off the person and then sized up: the jointed body (engine/engine3d.js, grep "THE JOINTED BODY") stands
     about 0.93 of a tile under his hair, his hips at 0.30 and his knees at 0.16. A real rider's seat is at his crotch (about
     0.8 m) and his handlebars at his waist (about 1.0 m), so the bike is first drawn to his legs, about 0.31 of a tile to a
     metre: 0.58 long, wheels 0.196 across, the seat at 0.25 and the grips at 0.31. Beside his big head that read small, and
     by the owner's choice of 2026-12-11 the whole of it is then made SIZE (1.2) times bigger, every part and every named
     point together, so it is the same bike, bigger, and reads as a motorbike beside the people's heads at phone size. So:
     about 0.71 long, wheels about 0.235 across, the seat's top at about 0.30 (level with his hips) and the grips at about
     0.37, with two mirrors on stalks over the grips at about 0.45.
     ITS AXES: it points +z, the way a person stands facing, his left at +x, so a rider later sits on it as he stands. The
     wheels touch the floor at y 0, the whole of it inside its own square (a parked bike can be a tile one day).
     BUILT AS A MOTORBIKE IS ASSEMBLED: the frame first (the steering head, two spars down to the swingarm's pivot, the
     subframe back under the seat), then the wheels (the fork with the front wheel in it, the swingarm with the rear), then
     the drive (the battery box low between the wheels, the motor at the pivot, a belt back to the rear wheel), then the
     bodywork (the fairing with its round headlight in a thin ring and its screen, the cover along the spine where a tank
     would be, the seat, the tail with its light, the mudguards), and last the handlebars with their two mirrors, the foot pegs and the stand it
     rests on. Being electric it has no fuel tank and no exhaust. It is pressed and moulded, so every bike is the same bike: nothing here varies
     with where it stands, and only the world's colours change it.
     WHAT A LATER STEP READS, kept on the function as the street's pieces keep `.walk` (all frozen):
       · every part says what it is (`part`); the two wheels are their own parts, "wheel_front" and "wheel_rear", each to
         be turned about its own axle (points.axle_front, points.axle_rear, an axle along x);
       · `.points`: where a rider sits (seat), holds on (grip_l, grip_r) and puts his feet (peg_l, peg_r), the cover behind the
         seat (cover, cover_front, cover_side), and the axles; `.gripR`, how thick a grip is. A rider is posed from these alone, and a
         motorbike of another shape may add `.pose`, settings of its own (docs/NEW-WORLD.md, "A motorbike of another shape");
       · `.front`: the way it points, [0,0,1];
       · `.tops`: the parts whose tops face the sky (the seat, the fairing's top, the spine's cover, the tail, the two
         mudguards), so a later layer of snow or rain can find them. The mirrors are not among them: they face the rider.
     ITS COLOURS ARE THE WORLD'S: `body` (the fairing, the spine's cover, the tail and the front mudguard) and `trim` (the
     rims, a stripe down the fairing and the tail), each #rrggbb; anything else, or nothing, is its own red and cream. Two
     more a world may say: `metal` (#rrggbb), the bright metal a rider sees, the fork's legs, the headlight's ring, the
     handlebar and the mirrors' shells and stalks, each painted with a shine (THE SHINE ON BRIGHT METAL, below); and
     `stripes:false`, which leaves the two stripes off. With no `metal` the fork and the ring are its own silver and the bar
     and the mirrors the frame's dark grey with a pale glass face, as on the first three colourways. `.colourways` (frozen)
     names the four it is shown in, each a set a world can hand it as it is: the three it was first drawn in, and from the
     owner's choice of 2026-12-11 a plain black one with silver-grey metal and no stripes. Its black is a flat near-black a
     step lighter than the seat and the battery under it, so its shape still reads under the game's light (the tyres, the
     seat and the battery are the darkest things on it, then the body and the frame, then the metal). */
  const BIKE=(function(){
    const WR=0.098,TR=0.076,TT=0.022,AY=WR,ZF=0.1925,ZR=-0.1925,RAKE=0.42;   /* the wheel: its tyre's ring and tube; the axles; the fork's lean */
    const up=L=>[0,AY+L*Math.cos(RAKE),ZF-L*Math.sin(RAKE)];                 /* a point up the fork's line from the front axle */
    const HEAD=up(0.185),CLAMP=up(0.205),PIVOT=[0,0.118,-0.048];
    /* PEG raised 0.026 on 2026-12-21 (the rider's pose confirmed on 2026-12-20): the middle rider's knee comes to about 60°, measured
       in the bike check's sentence 18; the pegs' tops stay under a standing person's knee (test/engine.smoke.js) */
    /* THE BAR BROUGHT BACK TO HIM (ride step 18, mq-v375): the rider's arms are short for his body, so the grips come back toward
       him, 0.03 back and 0.04 up (from 0.31 high and 0.092 forward), 0.05 in all here and 0.06 of a square once sized up: along the
       way from the grips to his shoulders, so a rider of the middle height holds them leaning about 13 degrees forward with his
       elbows at about 120 (the riding pose, mq-v390: SITPOSE and t3BikeHands, engine/engine3d.js). The bike keeps its size; only
       the bar's place moves, and with it everything drawn from GRIP: the handlebar, the grips, the mirrors and their stalks */
    const SEAT=[0,0.25,-0.07],GRIP=[0.093,0.35,0.062],PEG=[0.074,0.126,-0.088],   /* PEG raised (mq-v374), GRIP brought back (mq-v375) */
      COVER=[0,0.266,-0.205],COVERFRONT=[0,0.225,-0.132],COVERSIDE=[0.036,0.232,-0.205];   /* the cover behind the seat (the `tail` part below): the top of it, over its middle, its front edge, and its left side where it is broadest (mq-v394) */
    /* THE BAR'S WIDTH AND GRIPS, IN ONE PLACE (mq-v375): how far out from the bike's middle the bar runs (`half`), where each
       grip's rubber starts and ends (`gripIn`, `gripOut`), how thick it is (`gripR`), its colour (`gripC`; null is the rubber's
       black), and where each mirror (`mirror`) and its stalk (`stalk`) stand. A wider bar with brighter grips, wanted later,
       is a change of these numbers alone: GRIP[0], the point the hands hold, sits at about the middle of each grip and moves
       with them, and the hands follow it (t3BikeHands, engine/engine3d.js). Drawn today exactly as before: test/prims.js
       holds every part byte for byte against the engine it replaces */
    const BAR=Object.freeze({half:0.074,gripIn:0.072,gripOut:0.112,gripR:0.0105,gripC:null,mirror:0.09,stalk:0.063});
    /* the owner's choice of 2026-12-11: every number in this bike is drawn at the size his legs ask, and the built bike and its
       points are SIZE times that, together, so nothing in it moves against anything else */
    const SIZE=1.2,at=v=>Object.freeze(v.map(n=>Math.round(n*SIZE*1e4)/1e4));
    const points=Object.freeze({seat:at(SEAT),
      grip_l:at(GRIP),grip_r:at([-GRIP[0],GRIP[1],GRIP[2]]),
      peg_l:at(PEG),peg_r:at([-PEG[0],PEG[1],PEG[2]]),
      cover:at(COVER),cover_front:at(COVERFRONT),cover_side:at(COVERSIDE),
      axle_front:at([0,AY,ZF]),axle_rear:at([0,AY,ZR])});
    /* a part made SIZE times bigger about the bike's own middle on the floor: where it stands and every size it has; its turn
       and its stretch are kept, so its shape is kept. The keys it scales are PARTKEYS' place and size keys (engine/engine3d.js,
       grep "THE ONE LIST OF WHAT A PART MAY SAY"), copied here because this file can load without the builder; a place or size
       key added there is added here too, and test/prims.js fails when the two lists differ */
    const grow=p=>{const q={...p};["x","y","z","w","h","d","r","rt","rb","t"].forEach(k=>{if(typeof q[k]==="number")q[k]*=SIZE;});return q;};
    return {WR,TR,TT,AY,ZF,ZR,RAKE,up,HEAD,CLAMP,PIVOT,SEAT,GRIP,PEG,BAR,SIZE,grow,points};})();
  const motorbike=(o)=>{const B=BIKE,p=[];
    const hex=v=>typeof v==="string"&&/^#[0-9a-fA-F]{6}$/.test(v)?v:null;
    const BODY=hex(o&&o.body)||"#C63A2C",TRIM=hex(o&&o.trim)||"#EDE6D6",METAL=hex(o&&o.metal),STRIPES=!(o&&o.stripes===false);
    const TYRE="#1F1F23",RIMHUB="#8E9299",FRAME="#3A3D43",FRAME2="#2C2F34",FORK="#C9CDD3",FORKLOW="#2E3136",
          CELL="#2B2E33",CELL2="#4A4F57",MOTOR="#6B7079",MOTOR2="#3E4249",SEATC="#2A2A2E",SEATC2="#1C1C20",
          LAMPC="#FFF4D6",RINGC=METAL||"#C9CDD3",TAILC="#D2283A",GLASS="#A9C2D2",DISC="#B8BCC2",BELT="#26272B",RUBBER="#1A1A1D",MIRRORC="#D3DEE5",BARC=METAL||FRAME2;
    /* a round bar from a to b, and a flat one; each turned from upright by the bake's own order, yaw first (YXZ) */
    const turn=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);
      return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,h:L,rx:Math.atan2(dz,dy),rz:Math.asin(Math.max(-1,Math.min(1,-dx/L)))};};
    const rod=(a,b,r,c,part)=>({s:"cyl",...turn(a,b),r,c,part});
    const bar=(a,b,w,d,c,part)=>({s:"box",...turn(a,b),w,d,c,part});
    const X=(v,sx)=>[sx*v[0],v[1],v[2]];
    /* 1 · THE FRAME: the steering head on the fork's line, two spars down and back to the swingarm's pivot, and the
       subframe that carries the seat and the tail */
    p.push(rod(B.up(0.16),B.up(0.215),0.017,FRAME,"frame"));
    [-1,1].forEach(s=>{p.push(bar([s*0.044,B.HEAD[1]-0.004,B.HEAD[2]-0.012],[s*0.044,B.PIVOT[1]+0.012,B.PIVOT[2]+0.006],0.008,0.018,FRAME,"frame"),
      bar([s*0.03,0.205,-0.02],[s*0.026,0.232,-0.2],0.01,0.012,FRAME2,"frame"),
      bar([s*0.04,B.PIVOT[1],B.PIVOT[2]],[s*0.03,0.205,-0.03],0.01,0.012,FRAME2,"frame"));});
    /* 2 · THE WHEELS, each its own part to turn about its axle: a chunky tyre, the rim in the trim's colour, five cast spokes,
       the hub, and a brake disc on its left. The tyre's ring is turned half a step so a corner of it stands on the floor */
    [["wheel_front",B.ZF],["wheel_rear",B.ZR]].forEach(([name,z])=>{const A=[0,B.AY,z];
      p.push({s:"torus",x:0,y:B.AY,z,r:B.TR,t:B.TT,ry:Math.PI/2,rz:Math.PI/14,sz:1.3,c:TYRE,part:name},
        {s:"torus",x:0,y:B.AY,z,r:0.052,t:0.007,ry:Math.PI/2,sz:2.6,c:TRIM,part:name},
        {s:"cyl",x:0,y:B.AY,z,r:0.017,h:0.058,rz:Math.PI/2,c:RIMHUB,part:name},
        {s:"cyl",x:0.024,y:B.AY,z,r:0.036,h:0.004,rz:Math.PI/2,c:DISC,part:name});
      for(let i=0;i<5;i++){const a=i/5*6.2832+0.3;p.push(bar([0,A[1]+Math.sin(a)*0.014,z+Math.cos(a)*0.014],[0,A[1]+Math.sin(a)*0.046,z+Math.cos(a)*0.046],0.008,0.006,TRIM,name));}});
    /* the fork, holding the front wheel: two legs either side of the tyre, dark sliders at the bottom, bright tubes above
       (both legs the world's metal when it hands one), and the clamp across their tops */
    [-1,1].forEach(s=>{const lo=B.up(0),mid=B.up(0.085),hi=B.up(0.205);
      p.push(rod(X([0.044,lo[1],lo[2]],s),X([0.044,mid[1],mid[2]],s),0.012,METAL||FORKLOW,"fork"),
        rod(X([0.044,mid[1],mid[2]],s),X([0.044,hi[1],hi[2]],s),0.0085,METAL||FORK,"fork"));});
    p.push({s:"box",x:0,y:B.CLAMP[1],z:B.CLAMP[2],w:0.106,h:0.012,d:0.03,rx:-B.RAKE,c:FRAME2,part:"fork"},
      {s:"cyl",x:0,y:B.AY,z:B.ZF,r:0.006,h:0.1,rz:Math.PI/2,c:RIMHUB,part:"fork"});
    /* the swingarm, holding the rear wheel: two arms from the pivot back to the axle */
    [-1,1].forEach(s=>p.push(bar([s*0.037,B.PIVOT[1],B.PIVOT[2]],[s*0.037,B.AY+0.004,B.ZR],0.01,0.022,FRAME2,"swingarm")));
    p.push({s:"cyl",x:0,y:B.AY,z:B.ZR,r:0.006,h:0.086,rz:Math.PI/2,c:RIMHUB,part:"swingarm"});
    /* 3 · THE DRIVE: the battery, a slim box low between the wheels with a band round its top; the motor at the pivot; a
       belt on the left from the motor's pulley back to the rear wheel's */
    p.push({s:"box",x:0,y:0.142,z:0.024,w:0.074,h:0.15,d:0.112,rx:-0.12,c:CELL,cb:"#202226",part:"battery"},
      {s:"box",x:0,y:0.128,z:0.024,w:0.078,h:0.006,d:0.114,rx:-0.12,c:CELL2,part:"battery"},
      {s:"box",x:0,y:0.064,z:0.03,w:0.068,h:0.014,d:0.1,rx:-0.12,c:BODY,part:"belly"},
      {s:"cyl",x:0,y:B.PIVOT[1]-0.012,z:B.PIVOT[2]-0.006,r:0.036,h:0.07,rz:Math.PI/2,c:MOTOR,part:"motor"},
      {s:"cyl",x:0,y:B.PIVOT[1]-0.012,z:B.PIVOT[2]-0.006,r:0.022,h:0.076,rz:Math.PI/2,c:MOTOR2,part:"motor"},
      {s:"cyl",x:0.047,y:B.PIVOT[1]-0.012,z:B.PIVOT[2]-0.006,r:0.016,h:0.008,rz:Math.PI/2,c:MOTOR2,part:"belt"},
      {s:"cyl",x:0.047,y:B.AY,z:B.ZR,r:0.03,h:0.006,rz:Math.PI/2,c:MOTOR2,part:"belt"},
      bar([0.047,B.PIVOT[1]+0.004,B.PIVOT[2]-0.006],[0.047,B.AY+0.03,B.ZR],0.004,0.005,BELT,"belt"),
      bar([0.047,B.PIVOT[1]-0.028,B.PIVOT[2]-0.006],[0.047,B.AY-0.03,B.ZR],0.004,0.005,BELT,"belt"));
    /* 4 · THE BODYWORK. The fairing round the steering head, nose down, its top a part of its own, a stripe of the trim
       along each side, the headlight in its nose and the screen over it. The headlight is a round lamp as one is made: a
       round lens, domed a little, set in the fairing's nose and facing where the nose faces (forward, tipped down as the
       nose is, LAMPTIP), and a thin ring of bright metal round its rim that clamps it there (the owner's choice of
       2026-12-11: round, not pointed, on every colourway, about the size it was: the pointed one was about 0.073 across and
       0.037 tall once sized up, and the round face is about 0.046 across, about 0.054 with its ring). The lamp sits a hair
       proud of the fairing's skin (at z 0.229; at 0.226 a speck of the fairing showed through at the bottom of its ring) */
    const LAMPTIP=0.32,LR=0.019,LAMP=[0,0.262,0.229],LN=[0,-Math.sin(LAMPTIP),Math.cos(LAMPTIP)],fwd=k=>[LAMP[0]+LN[0]*k,LAMP[1]+LN[1]*k,LAMP[2]+LN[2]*k],RING=fwd(0.001);
    p.push({s:"sph",x:0,y:0.272,z:0.152,r:1,sx:0.05,sy:0.052,sz:0.08,rx:0.32,c:BODY,part:"fairing"},
      {s:"sph",x:0,y:0.226,z:0.118,r:1,sx:0.042,sy:0.03,sz:0.06,rx:0.5,c:BODY,part:"fairing"},
      {s:"sph",x:0,y:0.309,z:0.13,r:1,sx:0.044,sy:0.016,sz:0.062,rx:0.3,c:BODY,part:"fairing_top"});
    if(STRIPES)p.push({s:"box",x:0,y:0.262,z:0.14,w:0.103,h:0.011,d:0.085,rx:0.32,c:TRIM,part:"stripe"});
    p.push({s:"sph",x:LAMP[0],y:LAMP[1],z:LAMP[2],r:LR,sz:0.4,rx:LAMPTIP,c:LAMPC,part:"headlight"},
      {s:"torus",x:RING[0],y:RING[1],z:RING[2],r:LR+0.001,t:0.0025,rx:LAMPTIP,c:RINGC,part:"headlight_ring"},
      {s:"box",x:0,y:0.335,z:0.118,w:0.074,h:0.058,d:0.005,rx:-0.62,c:GLASS,a:0.6,part:"screen"});
    /* the cover along the spine where a tank would be, the single seat on the subframe (its back a little higher), and
       the tail behind it with its light; a stripe of the trim along the tail (both stripes left off when a world says so) */
    p.push({s:"box",x:0,y:0.244,z:0.034,w:0.07,h:0.056,d:0.136,rx:-0.22,c:BODY,part:"spine"},
      {s:"box",x:0,y:0.237,z:-0.09,w:0.07,h:0.026,d:0.135,rx:0.1,c:SEATC,cb:SEATC2,part:"seat"},
      {s:"sph",x:0,y:0.232,z:-0.205,r:1,sx:0.036,sy:0.03,sz:0.075,rx:0.24,c:BODY,part:"tail"});
    if(STRIPES)p.push({s:"box",x:0,y:0.236,z:-0.2,w:0.074,h:0.008,d:0.07,rx:0.24,c:TRIM,part:"stripe"});
    p.push({s:"sph",x:0,y:0.252,z:-0.276,r:0.013,sx:1.6,sy:0.8,sz:0.6,rx:0.24,c:TAILC,part:"tail_light"});
    /* the mudguards, short: one on the fork over the front wheel's top, one under the tail over the rear's */
    p.push({s:"torus",x:0,y:B.AY,z:B.ZF,r:0.109,t:0.01,arc:1.45,ry:Math.PI/2,rz:1.15,sz:3.2,c:BODY,part:"mudguard_front"},
      {s:"torus",x:0,y:B.AY,z:B.ZR,r:0.109,t:0.01,arc:1.25,ry:Math.PI/2,rz:0.55,sz:3.2,c:FRAME2,part:"mudguard_rear"});
    /* 5 · WHAT A RIDER TOUCHES, and what it rests on: the handlebar across the clamp with its grips, the foot pegs on their
       hangers, and the side stand on its left, down to the floor */
    p.push(rod([0,B.CLAMP[1],B.CLAMP[2]],[0,B.GRIP[1],B.GRIP[2]+0.004],0.007,BARC,"handlebar"),
      rod([-B.BAR.half,B.GRIP[1],B.GRIP[2]+0.004],[B.BAR.half,B.GRIP[1],B.GRIP[2]+0.004],0.006,BARC,"handlebar"));
    [-1,1].forEach(s=>{p.push(rod(X([B.BAR.gripIn,B.GRIP[1],B.GRIP[2]+0.003],s),X([B.BAR.gripOut,B.GRIP[1],B.GRIP[2]-0.002],s),B.BAR.gripR,B.BAR.gripC||RUBBER,"grip"),
      bar(X([0.05,0.118,-0.07],s),X([0.06,B.PEG[1],B.PEG[2]],s),0.006,0.012,FRAME2,"peg"),
      rod(X([0.054,B.PEG[1],B.PEG[2]],s),X([0.094,B.PEG[1],B.PEG[2]],s),0.0075,RUBBER,"peg"));});
    /* the side stand: down to the floor as it is parked; folded up while it is ridden (o.stand==="up", 2026-12-21), swung back
       about its pivot along the frame, its foot tucked under the left footpeg's hanger and clear of the floor */
    if(o&&o.stand==="up")p.push(rod([0.044,0.078,-0.02],[0.062,0.1,-0.124],0.0055,FRAME2,"stand"),
      {s:"box",x:0.063,y:0.1,z:-0.128,w:0.012,h:0.006,d:0.018,c:FRAME2,part:"stand"});
    else p.push(rod([0.044,0.078,-0.02],[0.096,0.006,-0.052],0.0055,FRAME2,"stand"),
      {s:"box",x:0.097,y:0.003,z:-0.053,w:0.018,h:0.006,d:0.012,c:FRAME2,part:"stand"});
    /* the two mirrors, bolted on last with the handlebar as a motorbike's are: from each side of the bar, just inside its grip,
       a thin stalk rises and leans out, and on its top sits a small round mirror (about 0.04 across once the bike is sized
       up): a shallow cup in the frame's grey (or the world's metal), domed at the front, with a pale glass face on its back,
       turned back toward the rider, tipped up toward his eyes (TIP) and toed in toward him (TOE) */
    const TIP=0.3,TOE=0.15,MR=0.0175;
    [-1,1].forEach(s=>{const side=s>0?"l":"r",M=X([B.BAR.mirror,B.GRIP[1]+0.062,B.GRIP[2]-0.005],s),ry=s*TOE;   /* over its grip, wherever the bar is */
      const n=[Math.cos(TIP)*Math.sin(ry),-Math.sin(TIP),Math.cos(TIP)*Math.cos(ry)],along=k=>[M[0]+n[0]*k,M[1]+n[1]*k,M[2]+n[2]*k];
      const F=along(0.0035),G=along(-0.0042);
      p.push(rod(X([B.BAR.stalk,B.GRIP[1]+0.004,B.GRIP[2]+0.004],s),[M[0]-s*0.003,M[1]-MR+0.003,M[2]+0.002],0.0036,BARC,"mirror_stalk_"+side),
        {s:"cyl",x:M[0],y:M[1],z:M[2],r:MR,h:0.007,rx:TIP+Math.PI/2,ry,c:BARC,part:"mirror_"+side},
        {s:"sph",x:F[0],y:F[1],z:F[2],r:MR,sz:0.45,rx:TIP,ry,c:BARC,part:"mirror_"+side},
        {s:"cyl",x:G[0],y:G[1],z:G[2],r:MR-0.0025,h:0.0016,rx:TIP+Math.PI/2,ry,c:MIRRORC,part:"mirror_"+side});});
    /* THE SHINE ON BRIGHT METAL (the owner's choice of 2026-12-11, kept after he saw it): where a world hands a metal, every
       part drawn in that colour (the fork's legs, the headlight's ring, the handlebar, the mirrors' shells and stalks, and on
       the black colourway the rims, spokes and discs too, which wear the same silver) is painted from near-white at its top to
       a dark grey at its foot with the engine's second colour (`cb`), as polished metal shows the sky above it and the ground
       below it. It is paint on the part, not a change to the engine's light; the body and everything else keep their flat
       colours, and a bike with no metal handed to it (the first three colourways) has none */
    if(METAL)p.forEach((q,i)=>{if(q.c===METAL&&!["fairing","fairing_top","spine","tail","mudguard_front","belly","stripe"].includes(q.part))p[i]={...q,c:"#F4F6F8",cb:"#4A4E55"};});
    return p.map(B.grow);};
  motorbike.points=BIKE.points;motorbike.gripR=Math.round(BIKE.BAR.gripR*BIKE.SIZE*1e4)/1e4;   /* and how thick a grip is from its middle, which a hand closes to */
  motorbike.front=Object.freeze([0,0,1]);
  motorbike.tops=Object.freeze(["seat","fairing_top","spine","tail","mudguard_front","mudguard_rear"]);
  motorbike.wheels=Object.freeze({wheel_front:"axle_front",wheel_rear:"axle_rear"});
  motorbike.colourways=Object.freeze([{name:"red and cream",body:"#C63A2C",trim:"#EDE6D6"},
    {name:"teal and graphite",body:"#2E8C87",trim:"#2A2D33"},{name:"white and blue",body:"#E6E4DE",trim:"#2F5FA8"},
    {name:"black and silver",body:"#3A3B40",trim:"#B8BCC2",metal:"#B8BCC2",stripes:false}].map(w=>Object.freeze(w)));
  /* ---------- THE WALKWAY'S STRUCTURES (2026-12-10) — pieces bigger than a tile, bound to no letter ----------
     A canopy, a porch, an arcade, a pergola and a planter bed are built over and beside a walkway, and each covers more than
     one tile, so none of them is a letter: SHAPEBIND names none of them and no world's SHAPETAKE can take one. A world stands
     one by name in its STRUCTURES (mq-v354; engine/engine.js, grep "STRUCTURES STOOD IN A WORLD"), and the 3D camera draws it
     (mq-v356); the test page (test/structures.html) stands every one and test/structures.js measures them. Each is built in a frame of its own: the middle of its footprint at (0,0), x across, its front toward +z, y up from
     the floor, in tiles (1.0 a tile and a person about 1.0 tall; 1.8 m where a world's tile is 1.8 m). Each says, on itself:
       span   [w, d]   the footprint in tiles, which every part stays inside
       at     where it stands: "walkway" (across or over one, between the blocks either side), "front" (against a building's
              front, which is behind it, at -z) or "ground" (on open ground)
     and, where it takes any, the settings a world may hand it when it stands one (`settings`, a list of their names; one that
     lists none takes none: engine/engine.js, grep "STRUCTURES STOOD IN A WORLD", refuses a setting a structure does not list)
     and each part says what it is (`part`), in the order a builder puts the thing up, so a check can name what is missing.
     A surface open to the sky on top (a roof, a ledge, a slat, a cap, a bed's soil) is a part of its own and says `top:1`, so a
     later layer laid on what is uppermost (snow) can find it without taking the thing apart. */
  /* a straight member from point a to point b (each [x,y,z]), w wide and h deep across it: its length runs along its own z,
     turned yaw-first (YXZ) so a rafter pitched up a slope keeps its top face on the slope */
  const stick=(a,b,w,h,c,part,more)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1e-6;
    return Object.assign({s:"box",x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,w,h,d:L,ry:Math.atan2(dx,dz),rx:-Math.asin(dy/L),c,part},more||{});};
  /* what one side of a four-sided thing has, on all four: the parts built for the front (+z), turned a quarter at a time */
  const fourSides=f=>[0,1,2,3].flatMap(k=>turned(f(k),k*Math.PI/2));

  /* A ROUND ARCH IN A WALL, as a mason turns one: the ring of the arch first (one band round the opening, as deep as the wall,
     springing from the imposts at `ys`), its voussoirs set on it, an odd number, each a little proud of the wall's face, then
     the wall laid over them: in the haunches in narrow courses, each cut to sit behind the voussoirs, and over the crown in one
     course up to `top`. The voussoirs hide where each narrow course is cut, and the one course over the crown leaves no seam
     there. Built across x with its middle at x 0 and its depth through z, for an opening `wd` wide; `c` the wall, `cr` the
     ring and its voussoirs. */
  const archWall=(wd,ys,top,deep,c,cr,part)=>{const r=wd/2,t=0.07,p=[{s:"torus",x:0,y:ys,z:0,r:r+t,t,arc:Math.PI,sz:deep/2/t,c:cr,part:"arch"}];
    const N=Math.max(7,2*Math.round(r/0.16)+1),a=Math.PI/N,ri=r+0.012,vw=2*(ri+2*t)*Math.sin(a/2)+0.004;
    for(let k=0;k<N;k++){const f=(k+0.5)*a,m=ri+t;
      p.push({s:"box",x:m*Math.cos(f),y:ys+m*Math.sin(f),z:0,w:vw,h:2*t,d:deep+0.03,rz:f-Math.PI/2,c:cr,part:"voussoir"});}
    const Rb=r+0.11,yU=Math.min(top,ys+Rb),n=Math.max(6,Math.round(wd/0.08)),s=wd/n;
    for(let i=0;i<n;i++){const xa=-r+i*s,xb=xa+s,xo=Math.max(Math.abs(xa),Math.abs(xb)),yb=ys+Math.sqrt(Math.max(0,Rb*Rb-xo*xo));
      if(yU-yb>0.005)p.push({s:"box",x:(xa+xb)/2,y:(yb+yU)/2,z:0,w:s+0.002,h:yU-yb,d:deep,c,part});}
    if(top-yU>0.005)p.push({s:"box",x:0,y:(yU+top)/2,z:0,w:wd,h:top-yU,d:deep,c,part});
    return p;};
  const moved=(parts,dx,dz)=>parts.map(q=>({...q,x:q.x+dx,z:q.z+dz}));

  /* THE PORCH (2026-12-10): an open corner porch in front of a shop's doors, built as a mason builds one. A tiled floor, raised
     bases, square cream piers on them (two free at the front, two half piers against the shop front behind), imposts, then
     the arches turned between them, a wide one across the front and a narrower one on the open side (`side`: 1 the east,
     -1 the west; the other side is walled), the wall over each laid to the ledge; a flat roof, a heavy ledge round it, and
     over the ledge a parapet whose top edge sweeps down in a curve from a pedestal at each front corner to the shop front
     behind; an urn-shaped finial on each pedestal; a lantern on each front pier and, at their feet, the street's urns
     (`urn`, above) with their agaves. Its back edge is the shop front (it stands `at` "front"); about 4.7 m across (5.2 m at its
     ledge) and to the tops of its finials about 6.4 m, under a one-storey row of shops.
     WHAT IT MAY BE TOLD, so a later corner can ask without the porch being rebuilt (2026-12-10). `wall` and `finials` are each
     read off what it is handed itself, never off a prototype; `side` is read as it was before they came, a prototype's too, so
     a caller that hands one gets what it got. A word it does not know leaves the porch as it is, and `porch.refused(o)` says
     in a sentence what it would not take. Told nothing new, it is the porch above, part for part.
       side     1 the narrow arch on the east (+x), -1 on the west; the other side is walled
       wall     what the walled side is: "plain" (a plain wall, as it was built), "door" (a doorway centred in it, 0.9 m wide and
                as tall as the clear way under the side arch, 2.1 m, open, in a cream frame with a keystone) or "window" (a
                window centred in it, its sill 1 m up, 0.8 m wide with a round head turned like the arches', its top at 2.1 m,
                glazed, an iron frame in the glass)
       finials  which corners carry an urn finial: a list of "front-west", "front-east", "back-west", "back-east" (each over a
                pier; the back two stand on the low end of the parapet's sweep, which keeps its curve), in any order; by default
                the two front corners, and an empty list none */
  const CREAM="#EFE5CE",CREAM2="#D9CBAE",SPAND="#E8DCC1",BASE="#CDBB98",BASE2="#B09C79",LEDGE="#F4ECD8",LEDGE2="#DCCFB4",
        ROOFTOP="#B7AC97",FLOOR="#B66D4A",FLOOR2="#9E5A3B",RINGC="#F6EFDD";
  const PORCHWALL=Object.freeze(["plain","door","window"]),PORCHCORNER=Object.freeze(["front-west","front-east","back-west","back-east"]);
  const ownOf=(o,k)=>o!==null&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined;
  const sayOf=v=>typeof v==="string"?JSON.stringify(v.slice(0,40)):Array.isArray(v)?"a list":v===null?"null":typeof v==="object"?"an object":typeof v;
  /* the porch's settings, each checked where it comes in: what it takes, and a sentence for each thing it will not */
  const porchSet=o=>{const R=[],wv=ownOf(o,"wall"),fv=ownOf(o,"finials");let wall="plain",fin=["front-west","front-east"];
    if(wv!==undefined){if(typeof wv==="string"&&PORCHWALL.includes(wv))wall=wv;
      else R.push("the porch's walled side is \"plain\", \"door\" or \"window\", and it was told "+sayOf(wv)+"; it stays a plain wall");}
    if(fv!==undefined){const got=[];let why=null;
      if(!Array.isArray(fv))why="its finials are a list of its corners (front-west, front-east, back-west and back-east), and it was told "+sayOf(fv);
      else if(fv.length>PORCHCORNER.length)why="its finials are a list of at most its four corners (front-west, front-east, back-west and back-east), and it was told a list of "+fv.length;
      else for(let i=0;i<fv.length&&!why;i++){const c=Object.prototype.hasOwnProperty.call(fv,i)?fv[i]:undefined;
        if(typeof c==="string"&&PORCHCORNER.includes(c))got.push(c);
        else why="the porch has no corner "+sayOf(c)+": its corners are front-west, front-east, back-west and back-east";}
      if(why)R.push(why+"; its finials stay on its two front corners");else fin=PORCHCORNER.filter(c=>got.includes(c));}
    return {wall,fin,R};};
  /* the colour of the walled side's plaster at a height y, as the plain wall shades from its top to its foot, so a wall laid in
     pieces round an opening shades as the one wall it is */
  const mixHex=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),f=k=>Math.round((A>>k&255)+((B>>k&255)-(A>>k&255))*t);
    return "#"+((1<<24)+(f(16)<<16)+(f(8)<<8)+f(0)).toString(16).slice(1).toUpperCase();};
  const GLASS="#7C95A1";
  const porch=(o)=>{const side=o&&o.side===-1?-1:1,set=porchSet(o),p=[];
    const W=2.6,D=1.7,DS=2.3,zb=-DS/2,zf=zb+D,PS=0.34,BS=0.44,BH=0.3,YS=1.3,YL=2.5,YLT=2.74,YT=2.98,Y0=2.75;
    const xp=W/2-PS/2,zpf=zf-PS/2,zpb=zb+0.12;
    /* the floor, the bases, the piers on them, the imposts */
    p.push({s:"box",x:0,y:0.025,z:(zb+zf)/2,w:W-0.04,h:0.05,d:D,c:FLOOR,cb:FLOOR2,part:"floor",top:1});
    [[-xp,zpf,BS,BS],[xp,zpf,BS,BS],[-xp,zb+0.16,BS,0.28],[xp,zb+0.16,BS,0.28]].forEach(([x,z,w,d])=>
      p.push({s:"box",x,y:BH/2,z,w,h:BH,d,c:BASE,cb:BASE2,part:"base"},{s:"box",x,y:BH+0.02,z,w:w+0.04,h:0.04,d:d+0.04,c:BASE,part:"base"}));
    [[-xp,zpf,PS],[xp,zpf,PS],[-xp,zpb,0.24],[xp,zpb,0.24]].forEach(([x,z,d])=>
      p.push({s:"box",x,y:(BH+0.04+YL)/2,z,w:PS,h:YL-BH-0.04,d,c:CREAM,cb:CREAM2,part:"pier"}));
    [[-xp,zpf,PS],[xp,zpf,PS],[-xp,zpb+0.03,0.24],[xp,zpb+0.03,0.24]].forEach(([x,z,d])=>
      p.push({s:"box",x,y:YS-0.035,z,w:PS+0.06,h:0.07,d:d+0.06,c:LEDGE,part:"impost"}));
    /* the arches: the wide one across the front, the narrow one on the open side, and the walled side */
    archWall(W-2*PS,YS,YL,0.3,SPAND,RINGC,"spandrel").forEach(q=>p.push(moved([q],0,zpf)[0]));
    const sd=(zf-PS)-(zb+0.24),sz=((zf-PS)+(zb+0.24))/2;
    turned(archWall(sd,YS,YL,0.3,SPAND,RINGC,"spandrel"),Math.PI/2).forEach(q=>p.push(moved([q],side*xp,sz)[0]));
    p.push({s:"box",x:0,y:YS+(W-2*PS)/2+0.2,z:zpf+0.01,w:0.15,h:0.22,d:0.34,c:LEDGE,part:"keystone"});
    if(set.wall==="plain")p.push({s:"box",x:-side*xp,y:(BH+YL)/2,z:sz,w:0.26,h:YL-BH,d:sd+0.01,c:SPAND,cb:CREAM2,part:"wall"});
    else {   /* the walled side with an opening: laid across x in its own frame (the opening's middle at 0, its depth through z),
                then turned a quarter and set where the plain wall stands; the plaster shades by height as the one wall does */
      const L=sd+0.01,T=0.26,at=y=>mixHex(CREAM2,SPAND,(y-BH)/(YL-BH)),HD=2.1/1.8,q=[];
      const course=(xa,xb,ya,yb)=>({s:"box",x:(xa+xb)/2,y:(ya+yb)/2,z:0,w:xb-xa,h:yb-ya,d:T,c:at(yb),cb:at(ya),part:"wall"});
      const OV=0.01;   /* a course over or under the opening reaches a little into the wall either side, so no join shows on its face */
      if(set.wall==="door"){const DW=0.5;   /* 0.9 m: a doorway a person walks through, as tall as the side arch's clear way */
        q.push(course(-L/2,-DW/2,BH,YL),course(DW/2,L/2,BH,YL),course(-DW/2-OV,DW/2+OV,HD,YL));
        [-1,1].forEach(k=>q.push({s:"box",x:k*(DW/2+0.035),y:(0.05+HD+0.07)/2,z:0,w:0.07,h:HD+0.07-0.05,d:T+0.04,c:LEDGE,cb:LEDGE2,part:"door frame"}));
        q.push({s:"box",x:0,y:HD+0.035,z:0,w:DW+0.14,h:0.07,d:T+0.04,c:LEDGE,part:"door frame"},
               {s:"box",x:0,y:HD+0.08,z:0,w:0.1,h:0.13,d:T+0.06,c:LEDGE,part:"door frame"});}
      else {const WW=0.44,SY=1.0/1.8,ys=HD-WW/2;   /* 0.8 m wide, its sill 1 m up, a round head to 2.1 m */
        q.push(course(-L/2,-WW/2,BH,YL),course(WW/2,L/2,BH,YL),course(-WW/2-OV,WW/2+OV,BH,SY-0.05),
               {s:"box",x:0,y:SY-0.025,z:0,w:WW+0.12,h:0.05,d:T+0.08,c:LEDGE,cb:LEDGE2,part:"window sill"});
        archWall(WW,ys,YL,T,SPAND,RINGC,"wall").forEach(r=>q.push(r.part==="wall"?Object.assign(r,{c:at(r.y+r.h/2),cb:at(r.y-r.h/2)},
            Math.abs(Math.abs(r.x)+r.w/2-WW/2)<0.01?{x:r.x+Math.sign(r.x)*OV/2,w:r.w+(r.x?OV:2*OV)}:{}):
          Object.assign(r,{part:r.part==="arch"?"window ring":"window voussoir"})));
        q.push({s:"box",x:0,y:(SY+ys)/2,z:0,w:WW,h:ys-SY,d:0.02,c:GLASS,a:0.5,part:"window glass"},
               {s:"torus",x:0,y:ys,z:0,r:WW/4,t:WW/4,arc:Math.PI,sz:0.01/(WW/4),c:GLASS,a:0.5,part:"window glass"},
               {s:"box",x:0,y:(SY+HD)/2,z:0,w:0.025,h:HD-SY,d:0.04,c:IRON,part:"window frame"},
               {s:"box",x:0,y:ys,z:0,w:WW,h:0.025,d:0.04,c:IRON,part:"window frame"});
        [-1,1].forEach(k=>q.push({s:"box",x:k*(WW/2-0.0125),y:(SY+ys)/2,z:0,w:0.025,h:ys-SY,d:0.04,c:IRON,part:"window frame"}));}
      turned(q,Math.PI/2).forEach(r=>p.push(moved([r],-side*xp,sz)[0]));}
    /* the roof, the heavy ledge round its three open edges */
    p.push({s:"box",x:0,y:(YL+YLT-0.06)/2,z:(zb+zf)/2,w:W-0.1,h:YLT-0.06-YL,d:D-0.02,c:ROOFTOP,part:"roof",top:1});
    p.push({s:"box",x:0,y:YL+0.06,z:zf-0.15,w:W+0.08,h:0.12,d:0.38,c:LEDGE,cb:LEDGE2,part:"ledge"},
           {s:"box",x:0,y:YL+0.18,z:zf-0.12,w:W+0.2,h:0.12,d:0.5,c:LEDGE,part:"ledge",top:1});
    [-1,1].forEach(s=>p.push({s:"box",x:s*(W/2-0.15),y:YL+0.06,z:(zb+zf)/2,w:0.38,h:0.12,d:D,c:LEDGE,cb:LEDGE2,part:"ledge",top:1},
                             {s:"box",x:s*(W/2-0.12),y:YL+0.18,z:(zb+zf-0.12)/2+0.06,w:0.5,h:0.12,d:D-0.06,c:LEDGE,part:"ledge",top:1}));
    /* the parapet: a pedestal at each front corner, a low wall between them, and each side sweeping down to the shop front */
    [-1,1].forEach(s=>p.push({s:"box",x:s*xp,y:(YLT+YT)/2,z:zpf,w:0.38,h:YT-YLT,d:0.38,c:CREAM,cb:CREAM2,part:"pedestal"},
                             {s:"box",x:s*xp,y:YT+0.025,z:zpf,w:0.44,h:0.05,d:0.44,c:LEDGE,part:"pedestal",top:1}));
    p.push({s:"box",x:0,y:YLT+0.08,z:zpf,w:W-0.76,h:0.16,d:0.22,c:CREAM,part:"parapet"},
           {s:"box",x:0,y:YLT+0.18,z:zpf,w:W-0.76,h:0.04,d:0.28,c:LEDGE,part:"coping",top:1});
    const zs=zf-0.36,yAt=u=>Y0+(YT-0.04-Y0)*(1-Math.sqrt(Math.max(0,1-u*u))),N=9,U=i=>Math.sin(i/N*Math.PI/2),zAt=u=>zb+0.015+u*(zs-zb-0.015);
    [-1,1].forEach(s=>{const x=s*xp;
      for(let i=0;i<N;i++){const ua=U(i),ub=U(i+1),ya=yAt(ua),yb=yAt(ub),top=(ya+yb)/2;
        p.push({s:"box",x,y:(YLT+top)/2,z:(zAt(ua)+zAt(ub))/2,w:0.22,h:top-YLT,d:zAt(ub)-zAt(ua)+0.004,c:CREAM,cb:CREAM2,part:"parapet"});}
      for(let i=0;i<N;i++){const ua=U(i),ub=U(i+1);
        p.push(stick([x,yAt(ua)+0.01,zAt(ua)],[x,yAt(ub)+0.01,zAt(ub)],0.28,0.05,LEDGE,"coping",{top:1}));}});
    /* a finial on each corner it is told (the two front ones by default, on their pedestals): a plinth, an urn's body, a neck
       and a point; on a back corner, over the half pier, on the low end of the parapet's sweep where its coping is */
    PORCHCORNER.forEach((c,i)=>{if(!set.fin.includes(c))return;
      const s=i%2?1:-1,x=s*xp,z=i<2?zpf:zpb,y=i<2?YT+0.05:yAt((zpb-zb-0.015)/(zs-zb-0.015))+0.035;
      p.push({s:"box",x,y:y+0.04,z,w:0.2,h:0.08,d:0.2,c:CREAM,part:"finial",top:1},
             {s:"cyl",x,y:y+0.11,z,rt:0.08,rb:0.05,h:0.065,c:CREAM,part:"finial"},
             {s:"sph",x,y:y+0.22,z,r:0.11,sy:0.95,c:CREAM,cb:CREAM2,part:"finial",top:1},
             {s:"cyl",x,y:y+0.34,z,rt:0.03,rb:0.055,h:0.05,c:CREAM,part:"finial",top:1},
             {s:"sph",x,y:y+0.4,z,r:0.05,sy:1.1,c:CREAM,part:"finial",top:1},
             {s:"cone",x,y:y+0.48,z,r:0.028,h:0.1,c:CREAM,part:"finial",top:1});});
    /* a lantern on each front pier, and the urns at their feet; what of an urn the sky sees on top says so */
    const URNTOP=["body","shoulder","neck","lip","handle","plant"],urnTop=q=>URNTOP.includes(q.part)||(q.part==="plinth"&&q.h<0.1);   /* its slab, not the block under it */
    [-1,1].forEach(s=>{const x=s*xp,z=zf+0.05,y=0.98;
      p.push({s:"box",x,y:y+0.13,z:z+0.01,w:0.03,h:0.03,d:0.12,c:IRON,part:"lantern"},
             {s:"box",x,y,z:z+0.07,w:0.11,h:0.17,d:0.11,c:LAMP,a:0.55,part:"lantern"},
             {s:"cone",x,y:y+0.12,z:z+0.07,r:0.09,h:0.07,c:IRON,part:"lantern",top:1},
             {s:"cyl",x,y:y-0.1,z:z+0.07,r:0.06,h:0.03,c:IRON,part:"lantern"},
             {s:"sph",x,y,z:z+0.07,r:0.035,c:"#FFF1C4",lit:1,part:"light"});
      urn({x:s>0?7:2,y:5}).forEach(q=>p.push(Object.assign(moved([q],s*1.06,zf+0.31)[0],{part:"urn "+q.part},urnTop(q)?{top:1}:{})));});
    return p;};
  porch.span=[2.9,2.3];porch.at="front";porch.refused=o=>porchSet(o).R.slice();porch.settings=Object.freeze(["side","wall","finials"]);
  /* THE ARCADE (2026-12-10): three round arches across a walkway, joining the blocks on either side, built as a mason builds
     an arcade: a plinth course, the piers on it (a half pier against each block's wall and two free between), cream imposts,
     the three arches turned from them, the wall laid over the arches, and a cream cap along the top, a cornice under its
     coping. Warm orange stucco; four tiles across, a walkway's width, its ends on the blocks' walls (it stands `at`
     "walkway"); the arches spring at about 3.2 m and their crowns stand about 4 m clear, the cap about 5.1 m up.
     ITS DEPTH IS A SETTING (mq-v352): `depth`, in tiles front to back, half a tile (0.9 m) when nothing says otherwise, and then
     the very parts it gave before. It takes a number from a quarter of a tile to a tile and a half (ARCADE_DEPTH). The half-tile
     default, with the arches, the trim and the top following the depth, is the owner's, and so is the deepest, a tile and a
     half (2.7 m), a covered passage or a short hall (each arch then 1.65 times as long as it is wide). The shallowest, a
     quarter of a tile (0.45 m), is the builder's choice: half the default, where each free pier is still 0.25 deep against
     0.34 wide (0.74 of its width), so it reads as a pier and not a slab. Anything else (text, not finite, out of that range, a
     Number or String wrapped as an object, or a depth the settings only inherit) builds it as by default. Everything that runs front to back follows it: the plinth, the piers, the soffit under each arch (its
     ring, as deep as the wall), the voussoirs and imposts on both faces, the keystones, the wall over the arches and the cap;
     the trim stands as far proud of each face at every depth. `spanOf(settings)` is its footprint at that depth.
     ITS WIDTH IS A SETTING (mq-v413): `wide`, 4 tiles as it always was, or 6, each of its three arches then two tiles, so two go
     through each side by side. Its piers stand 0.34 wide on the lines between tiles, the end ones half of that against the blocks' walls:
     stood with its middle on a whole tile, across and deep, and no deeper than half a tile, every one of the six tiles is open, by the
     walking rule as it is; and a six stood where one of them is not is refused at boot (`whole`; engine/engine.js, rule "shut"). (At 4 the arches are
     0.9 of a tile and only the middle one is open.) Its arches are wider, so they spring a little higher and it is taller, 6 m to the
     top of the cap, and still under the one-storey shops. Any other width is said by `refused` and built as 4. */
  /* THE JOINS (mq-v382): an arcade or a canopy that stands between two buildings may be carried on until it meets them, with
     nothing to walk through there. `join:[a,b]`, a at its -x end and b at its +x end (seen with its front toward you, left and
     right), each null for no join or {out, back?} for an arcade, {out, rest?} for a canopy: `out` how far past the span it runs, in
     tiles, up to JOINMAX (a canopy's piers stand 0.2 short of that, and its slats run on past them); `back` how far the wall's end turns back toward a building that stands behind its line, up to
     JOINBACK; `rest` how far under its beams' plate the canopy's piers stand on the roof, up to JOINREST. The
     joins are outside `span`, which stays the ground the structure itself covers; whoever stands it says each end meets a
     building (engine/engine.js, rule "join"). `joinEnds(o)` gives that end's `boxes`, all the ground any part of it is over,
     trim and all, [x0,z0,x1,z1], and what has to meet a building there: an arcade's `end`, the wall's end from its back corner
     to its front one, [[x,z],[x,z]], some of which is inside one; a canopy's `at`, every corner of its piers, [x,z], each
     inside one, with its `foot` and `beam`, how high those piers stand and how low its beams come: the roof is between the two. A setting
     that is not so is said by `refused`, and is built as if it were not there. With no `join` the parts are the ones it gave. */
  const JOINMAX=3,JOINBACK=1.5,JOINREST=2,JOINW=0.5;
  const ownSet=(o,k)=>o!==null&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined;
  const joinSet=(o,own)=>{const v=ownSet(o,"join"),R=[],top={out:JOINMAX,back:JOINBACK,rest:JOINREST};
    if(v===undefined)return {J:[null,null],R};
    if(!Array.isArray(v)||v.length!==2)return {J:[null,null],R:["join is a list of two, its left end and its right"]};
    const J=[0,1].map(i=>{const at="join's "+(i?"right":"left")+" end",q=v[i];if(q===null)return null;
      if(!q||typeof q!=="object"||Array.isArray(q)){R.push(at+" is null or an object");return null;}
      const odd=Object.keys(q).find(k=>k!=="out"&&k!==own);if(odd!==undefined){R.push(at+" says "+JSON.stringify(odd)+", which it does not have");return null;}
      const e={};for(const k of ["out",own]){const n=ownSet(q,k);if(n===undefined&&k!=="out")continue;   /* each read once */
        if(!(typeof n==="number"&&isFinite(n)&&n>0&&n<=top[k])){R.push(at+"'s "+k+" is over 0 and up to "+top[k]+" tiles");return null;}e[k]=n;}
      return e;});
    return {J,R};};
  const STUCCO="#DB7A41",STUCCO2="#B95F2E",RINGO="#E89159",SOCLE="#A9552B",CAPC="#F2E7CE",CAPC2="#DCCDAF";
  const ARCADE_DEPTH=[0.25,1.5];
  const arcadeDepth=o=>{const v=o!==null&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,"depth")?o.depth:undefined;
    return typeof v==="number"&&isFinite(v)&&v>=ARCADE_DEPTH[0]&&v<=ARCADE_DEPTH[1]?v:0.5;};
  const ARCADE_WIDE=[4,6],arcadeWide=o=>ownSet(o,"wide")===ARCADE_WIDE[1]?6:4;
  const arcade=o=>{const p=[],W=arcadeWide(o),two=W===6,DP=arcadeDepth(o),IP=0.34,EP=two?IP/2:0.3,YS=two?1.9:1.76,YT=two?3.13:2.68,n=3,op=(W-2*EP-2*IP)/n;
    const xs=[-W/2+EP/2,-W/2+EP+op+IP/2,W/2-EP-op-IP/2,W/2-EP/2],ws=[EP,IP,IP,EP];
    /* the plinth course and the piers on it */
    xs.forEach((x,i)=>p.push({s:"box",x:x+(i===0?0.01:i===3?-0.01:0),y:0.14,z:0,w:ws[i]+(i%3?0.06:0.04)-0.02,h:0.28,d:DP+0.06,c:SOCLE,cb:"#8E4522",part:"plinth"}));
    xs.forEach((x,i)=>p.push({s:"box",x,y:(0.28+YT)/2,z:0,w:ws[i],h:YT-0.28,d:DP,c:STUCCO,cb:STUCCO2,part:"pier"}));
    xs.forEach((x,i)=>p.push({s:"box",x:x+(i===0?0.02:i===3?-0.02:0),y:YS-0.04,z:0,w:ws[i]+(i%3?0.08:0.04),h:0.08,d:DP+0.08,c:CAPC,part:"impost"}));
    /* the three arches, and the wall laid over each */
    for(let k=0;k<n;k++){const cx=-W/2+EP+op/2+k*(op+IP);
      archWall(op,YS,YT,DP,STUCCO,RINGO,"wall").forEach(q=>p.push(moved([q],cx,0)[0]));
      p.push({s:"box",x:cx,y:YS+op/2+0.12,z:0,w:0.12,h:0.2,d:DP+0.04,c:CAPC,part:"keystone"});}
    /* the cream cap: a cornice and its coping, open to the sky */
    p.push({s:"box",x:0,y:YT+0.05,z:0,w:W,h:0.1,d:DP+0.12,c:CAPC,cb:CAPC2,part:"cap"},
           {s:"box",x:0,y:YT+0.14,z:0,w:W,h:0.08,d:DP+0.2,c:CAPC,part:"cap",top:1});
    /* the joins: the same wall, plinth, impost and cap carried on to the building, and turned back to it where it stands behind */
    joinSet(o,"back").J.forEach((q,i)=>{if(!q)return;const sd=i?1:-1;
      const run=(x,z,w,d,ww,dd)=>p.push({s:"box",x,y:0.14,z,w:w+ww*0.06,h:0.28,d:d+dd*0.06,c:SOCLE,cb:"#8E4522",part:"join"},
        {s:"box",x,y:(0.28+YT)/2,z,w,h:YT-0.28,d,c:STUCCO,cb:STUCCO2,part:"join"},
        {s:"box",x,y:YS-0.04,z,w:w+ww*0.08,h:0.08,d:d+dd*0.08,c:CAPC,part:"join"},
        {s:"box",x,y:YT+0.05,z,w:w+ww*0.12,h:0.1,d:d+dd*0.12,c:CAPC,cb:CAPC2,part:"join"},
        {s:"box",x,y:YT+0.14,z,w:w+ww*0.2,h:0.08,d:d+dd*0.2,c:CAPC,part:"join",top:1});
      run(sd*(W/2+q.out/2),0,q.out,DP,0,1);
      if(q.back){const w=Math.min(q.out,JOINW);run(sd*(W/2+q.out-w/2),-(DP/2+q.back/2),w,q.back,1,0);}});
    return p;};
  arcade.refused=o=>{const v=ownSet(o,"wide"),R=joinSet(o,"back").R.slice();
    return v===undefined||ARCADE_WIDE.includes(v)?R:R.concat("wide is "+(typeof v==="number"||typeof v==="string"?JSON.stringify(v).slice(0,20):"a "+typeof v)+": it is 4 tiles, or 6, each arch then two tiles");};
  arcade.joinEnds=o=>joinSet(o,"back").J.map((q,i)=>{if(!q)return null;const sd=i?1:-1,D=arcadeDepth(o)/2,S=arcadeWide(o)/2,b=q.back||0,w=Math.min(q.out,JOINW),
    X=(a,c,z0,z1)=>[Math.min(sd*a,sd*c),z0,Math.max(sd*a,sd*c),z1];
    return {end:[[sd*(S+q.out-0.05),-(D+b-0.05)],[sd*(S+q.out-0.05),D-0.05]],boxes:[X(S,S+q.out,-D-0.1,D+0.1)].concat(b?[X(S+q.out-w-0.1,S+q.out+0.1,-D-b,-D)]:[])};});
  arcade.span=[4,0.7];arcade.at="walkway";arcade.spanOf=o=>[arcadeWide(o),arcadeDepth(o)+0.2];arcade.settings=Object.freeze(["depth","join","wide"]);arcade.whole=o=>arcadeWide(o)===6;
  /* THE CANOPY (2026-12-10; mq-v384, one wide gable): the timber roof over a walkway's mouth, as a carpenter raises one. Its two
     slopes run down to either side from a ridge that runs along the walk, so whoever walks up meets the open gable. Pairs of pale
     timber beams, four at its least depth, from the ridge down, purlins across them, a ribbed metal roof on those; under the ridge, near the
     front, a large pale metal ring hangs level on four rods; and across the front, level, a long dark board carries the name.
     Standing alone it is four tiles across, on four tall posts at the corners of its footprint, each on a footing. `join`
     (above) carries it to the building at that end instead: the roof widens to its wall, no post on that side comes down to the
     ground, and piers stand on the building's own roof, three at its least depth, `rest` tiles (half a tile when it does not say) under the plate
     that holds the beams, a pair of short timber posts on each. Past the piers the beams run on over that roof under open slats,
     CANOPYEAVE beyond them. Joined at both ends it stands on the two buildings, and nothing of it is on the ground.
     `depth`, in tiles along the walk, from CANOPYDEEP's least, four, to its most (mq-v385): a deeper one has more pairs of beams and
     more piers, as far apart as before or nearly, and `spanOf(settings)` is its footprint. Its board and its ring keep their places from the front.
     `rise`, in tiles, up to CANOPYRISE, lifts everything the posts carry, so the roof clears the buildings beside it.
     `name` is carried by the board's face (`slot:"name"`, as `text`): the parts draw no letters, the 3D camera does (mq-v381).
     `palm:true` stands a small palm on the board between the name's first word and the rest, each a face of its own. */
  const TIMBER="#D6C6A6",TIMBER2="#B9A785",ROOFM="#C9B48E",ROOFRIB="#A8936C",RINGM="#C9CDCB",RINGM2="#9FA6A5",PIERC="#E2D2B0",PIERC2="#CDBB97",
        FOOTING="#C4B8A2",FOOTING2="#A3967F",BOARD="#3B3338",BOARD2="#2E282C",RODC="#6A6E70",TRUNK="#B79A6A",FROND="#3E8E41";
  const CANOPYRISE=2,CANOPYREST=0.5,CANOPYBEAM=3.18,CANOPYEAVE=0.98,CANOPYDEEP=[4,8],CANOPYPIER=0.42;
  /* `n` places spread evenly from a to b; and where the piers stand along the walk, for a canopy so deep */
  const spread=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)),canopyPiers=D=>spread(0.45-D/2,D/2-0.45,Math.ceil((D-0.9)/1.8)+1);
  const canopySet=o=>{const v=ownSet(o,"rise"),ok=typeof v==="number"&&isFinite(v)&&v>=0&&v<=CANOPYRISE,j=joinSet(o,"rest"),q=ownSet(o,"palm"),dp=ownSet(o,"depth"),dk=typeof dp==="number"&&isFinite(dp)&&dp>=CANOPYDEEP[0]&&dp<=CANOPYDEEP[1],
      name=typeof ownSet(o,"name")==="string"?ownSet(o,"name"):"",words=name.trim().split(/\s+/),R=[];
    if(v!==undefined&&!ok)R.push("rise is a number of tiles from 0 to "+CANOPYRISE);
    if(dp!==undefined&&!dk)R.push("depth is a number of tiles from "+CANOPYDEEP[0]+" to "+CANOPYDEEP[1]);
    if(q!==undefined&&typeof q!=="boolean")R.push("palm is true or false");
    if(q===true&&words.length<2)R.push("palm stands between two words of the name, and the name has not two");
    return {rise:ok?v:0,D:dk?dp:CANOPYDEEP[0],J:j.J,palm:q===true&&words.length>1,name,words,R:R.concat(j.R)};};
  const canopy=(o)=>{const p=[],{rise:UP,D,J,palm,name,words}=canopySet(o),box=(x,y,z,w,h,d,c,part,more)=>p.push(Object.assign({s:"box",x,y,z,w,h,d,c,part},more||{}));
    const PC=1.72,PZ=D/2-0.34,YB=CANOPYBEAM+UP,K=0.32,tilt=Math.atan(K),ZF=D/2-0.14,ZB=0.02-D/2,PIERS=canopyPiers(D),ZM=(ZF+ZB)/2,ZD=ZF-ZB;   /* posts' centres; the plate's foot; the slope; the roof's front and back edges */
    const post=J.map(q=>q?1.8+q.out:PC),X0=(post[1]-post[0])/2,H=(post[0]+post[1])/2,YK=YB+0.53+K*H,roofY=x=>YK-K*Math.abs(x-X0);   /* where each side is held, the ridge between them, and the roof's line */
    /* what holds each side up: a footing and a tall post at each corner, or the piers on the building's roof and their short posts */
    J.forEach((q,i)=>{const sd=i?1:-1,x=sd*post[i];if(q)return;
      [-PZ,PZ].forEach(z=>box(x,0.11,z,0.38,0.22,0.38,FOOTING,"footing",{cb:FOOTING2}));
      [-PZ,PZ].forEach(z=>box(x,(0.22+YB)/2,z,0.2,YB-0.22,0.2,TIMBER,"post",{cb:TIMBER2}));});
    J.forEach((q,i)=>{if(!q)return;const x=(i?1:-1)*post[i],r=q.rest||CANOPYREST,h=Math.min(0.7,0.6*r);
      PIERS.forEach(z=>box(x,YB-r+h/2,z,CANOPYPIER,h,CANOPYPIER,PIERC,"pier",{cb:PIERC2,top:1}));
      PIERS.forEach(z=>[-0.12,0.12].forEach(u=>box(x,(YB-r+h+YB)/2,z+u,0.13,r-h,0.1,TIMBER,"short post",{cb:TIMBER2})));});
    /* the plate along each side, the beams from the ridge down over it, and the ridge */
    [-1,1].forEach((sd,i)=>box(sd*post[i],YB+0.11,ZM,0.18,0.22,ZD-0.04,TIMBER,"plate",{cb:TIMBER2,top:J[i]?1:undefined}));
    const deck=J.map((q,i)=>q?post[i]-0.32:1.95),tip=J.map((q,i)=>q?post[i]+CANOPYEAVE:1.88);
    [-1,1].forEach((sd,i)=>spread(ZF-0.12,ZB+0.12,Math.ceil((D-0.4)/1.42)+1).forEach((z,k)=>p.push(stick([X0,YK-0.2,z],[sd*tip[i],roofY(sd*tip[i])-0.2,z],k?0.16:0.2,k?0.26:0.34,TIMBER,"beam",{cb:TIMBER2,top:J[i]?1:undefined}))));
    /* the purlins across the beams, the metal roof on them, its ribs up the slope, and the ridge over both */
    const run=[-1,1].map((sd,i)=>[1,2,3,4,5,6].map(n=>X0+sd*Math.abs(sd*deck[i]-X0)*n/6.4));
    [-1,1].forEach((sd,i)=>run[i].forEach(x=>box(x,roofY(x)-0.035,ZM,0.09,0.1,ZD,TIMBER,"purlin",{cb:TIMBER2,rz:-sd*tilt})));
    [-1,1].forEach((sd,i)=>{const x=(X0+sd*deck[i])/2,L=Math.abs(sd*deck[i]-X0)*Math.hypot(1,K);
      box(x,roofY(x)+0.04,ZM,L,0.03,ZD,ROOFM,"roof",{rz:-sd*tilt,top:1});
      for(let z=ZB+0.1;z<ZF;z+=0.2){box(x,roofY(x)+0.015,z,L,0.035,0.05,ROOFRIB,"rib",{rz:-sd*tilt});box(x,roofY(x)+0.065,z,L,0.03,0.05,ROOFRIB,"rib",{rz:-sd*tilt,top:1});}});
    box(X0,YK-0.1,ZM,0.16,0.3,ZD,TIMBER,"ridge",{cb:TIMBER2,top:1});
    /* past the piers, over the building: bearers on the beams, and open slats down the slope */
    J.forEach((q,i)=>{if(!q)return;const sd=i?1:-1,a=deck[i],b=tip[i]+0.03,m=sd*(a+b)/2;
      [0.03,0.48,0.9].forEach(u=>{const x=sd*(post[i]+u);box(x,roofY(x)-0.03,ZM,0.09,0.09,ZD,TIMBER,"bearer",{cb:TIMBER2,rz:-sd*tilt,top:1});});
      for(let z=ZB+0.05;z<=ZF-0.03;z+=0.24)box(m,roofY(m)+0.04,z,(b-a)*Math.hypot(1,K),0.05,0.075,TIMBER,"slat",{cb:TIMBER2,rz:-sd*tilt,top:1});});
    /* the ring, a flat band of metal with a standing seam at each joint, level on four rods from the purlins */
    const RR=1.12,YR=YB+0.23,N=36,ZR=ZF-1.86;
    for(let i=0;i<N;i++){const a=i/N*Math.PI*2,u=Math.sin(a),v=Math.cos(a);
      box(X0+u*RR,YR,ZR+v*RR,2*RR*Math.tan(Math.PI/N)+0.012,0.2,0.05,RINGM,"ring",{cb:RINGM2,ry:a});
      box(X0+u*(RR+0.03),YR,ZR+v*(RR+0.03),0.03,0.2,0.03,RINGM2,"ring",{ry:a});}
    run.forEach(L=>{const x=L.reduce((m,q)=>Math.abs(q-X0)<0.95*RR&&Math.abs(q-X0)>Math.abs(m-X0)?q:m),z=Math.sqrt(RR*RR-(x-X0)*(x-X0));
      [z,-z].forEach(v=>p.push(stick([x,YR+0.08,ZR+v],[x,roofY(x)-0.04,ZR+v],0.02,0.02,RODC,"rod")));});
    /* the board across the front, and the face, or the two with the palm between them, that the name is written on */
    const BW=Math.min(5.3,1.5*H),BH=0.5,BY=roofY(X0+BW/2)-0.27,BZ=ZF+0.045,face=(x,w,t)=>box(x,BY,BZ+0.05,w,BH-0.06,0.01,BOARD,"sign",{slot:"name",text:t,top:1});
    box(X0,BY,BZ,BW,BH,0.09,BOARD,"sign",{cb:BOARD2,top:1});
    if(!palm)face(X0,BW-0.3,name);
    else{const rest=words.slice(1).join(" "),n=words[0].length+1,U=BW-0.7,w=U*Math.max(0.2,Math.min(0.8,n/(n+rest.length+1))),x0=X0-BW/2+0.15,px=x0+w+0.2,py=BY+0.3,pz=BZ+0.07;
      face(x0+w/2,w,words[0]);face(x0+w+0.4+(U-w)/2,U-w,rest);
      p.push(stick([px+0.03,BY-0.22,pz],[px,py,pz],0.03,0.07,TRUNK,"palm",{top:1}));
      [[-0.3,-0.06],[-0.24,0.12],[-0.08,0.22],[0.1,0.22],[0.25,0.12],[0.31,-0.06],[0.16,-0.14],[-0.16,-0.14]].forEach(([u,v])=>p.push(stick([px,py,pz],[px+u,py+v,pz],0.03,0.07,FROND,"palm",{top:1})));}
    p.forEach(q=>{if(q.top===undefined)delete q.top;});
    return p;};
  canopy.refused=o=>canopySet(o).R.slice();
  canopy.joinEnds=o=>{const {rise,D,J}=canopySet(o),YB=CANOPYBEAM+rise,h=CANOPYPIER/2;return J.map((q,i)=>{if(!q)return null;const sd=i?1:-1,x=1.8+q.out,to=x+CANOPYEAVE+0.07;
    return {at:canopyPiers(D).flatMap(z=>[[-h,-h],[h,-h],[-h,h],[h,h]].map(([u,v])=>[sd*x+u,z+v])),boxes:[[Math.min(2*sd,sd*to),-D/2,Math.max(2*sd,sd*to),D/2]],foot:YB-(q.rest||CANOPYREST),beam:YB-0.15};});};
  canopy.span=[4,4];canopy.at="walkway";canopy.spanOf=o=>[4,canopySet(o).D];canopy.settings=Object.freeze(["name","palm","depth","rise","join"]);
  /* THE PERGOLA (2026-12-10): a timber pergola over a shop's door, as a carpenter puts one up against a front. Two round
     cream columns stood at its front corners (a base, a shaft, a capital), a ledger fixed to the shop's wall behind on two
     brackets, a dark beam laid across the columns' heads, rafters laid from the ledger over the beam with their tails left
     long and cut, and battens across the rafters on top. Its back on the shop front (it stands `at` "front"); about 4 m
     across, the beam about 2.8 m up, the battens about 3.5 m. */
  const DARK="#3F2B1D",DARK2="#2C1E14",DARKT="#4C3524",COLC="#EEE5CF",COLC2="#D3C5A6";
  const pergola=()=>{const p=[],W=2.3,D=1.5,zb=-D/2,zc=D/2-0.32,xc=W/2-0.22,YC=1.55,YB=1.75,YR=1.88;
    /* the columns: a base, a shaft, a capital, each round, and a square abacus on top */
    [-1,1].forEach(s=>{const x=s*xc;
      p.push({s:"box",x,y:0.04,z:zc,w:0.26,h:0.08,d:0.26,c:COLC2,part:"column"},
             {s:"cyl",x,y:0.11,z:zc,rt:0.1,rb:0.12,h:0.06,c:COLC,part:"column"},
             {s:"cyl",x,y:(0.14+YC-0.12)/2,z:zc,rt:0.08,rb:0.095,h:YC-0.12-0.14,c:COLC,cb:COLC2,part:"column"},
             {s:"cyl",x,y:YC-0.08,z:zc,rt:0.12,rb:0.085,h:0.08,c:COLC,part:"column"},
             {s:"box",x,y:YC-0.02,z:zc,w:0.26,h:0.04,d:0.26,c:COLC,part:"column",top:1});});
    /* the ledger on the wall, on two brackets, and the beam across the columns. Each bracket is a strut: its foot on the wall,
       0.3 (54 cm) under the ledger, and its head pressed up under the ledger's front edge, so the ledger sits on it */
    p.push({s:"box",x:0,y:YB-0.1,z:zb+0.06,w:W-0.1,h:0.2,d:0.12,c:DARK,cb:DARK2,part:"ledger",top:1});
    [-1,1].forEach(s=>p.push(stick([s*(W/2-0.35),YB-0.2-0.3,zb+0.035],[s*(W/2-0.35),YB-0.2+0.005,zb+0.085],0.07,0.07,DARK,"bracket")));
    p.push({s:"box",x:0,y:(YC+YB)/2,z:zc,w:W,h:YB-YC,d:0.13,c:DARK,cb:DARK2,part:"beam",top:1});
    /* the rafters, from the ledger over the beam, their tails cut back on the underside */
    const n=7;for(let i=0;i<n;i++){const x=-W/2+0.18+i*(W-0.36)/(n-1);
      p.push({s:"box",x,y:(YB+YR)/2,z:(zb+0.12+D/2-0.06)/2,w:0.07,h:YR-YB,d:D/2-0.06-zb-0.12,c:DARKT,cb:DARK,part:"rafter",top:1},
             {s:"box",x,y:YR-0.035,z:D/2-0.035,w:0.07,h:0.07,d:0.07,c:DARKT,part:"rafter",top:1});}
    /* the battens across them, open to the sky */
    for(let j=0;j<5;j++){const z=zb+0.3+j*(D-0.45)/4;
      p.push({s:"box",x:0,y:YR+0.02,z,w:W-0.06,h:0.04,d:0.06,c:DARKT,part:"batten",top:1});}
    return p;};
  pergola.span=[2.3,1.5];pergola.at="front";

  /* THE PLANTER BED (2026-12-10): a raised bed of clay block with a scalloped edge, built as it is laid: three courses of
     block from one batch, each course a half block along from the one under it, a coping course on top, and the scallops
     set along the coping; then filled with soil and planted, two spiky rosettes and a round shrub, each grown its own way.
     On open ground (it stands `at` "ground"); about 3.6 m by 1.6 m and knee to thigh high, its plants to about the waist. */
  const CLAY="#B9643F",CLAY2="#9B4F30",CLAYC="#C9744C",SOIL="#3A2818",SPIKE="#5E8A45",SPIKE2="#3F6630",SHRUB="#3F7A42",SHRUB2="#2B5A31";
  /* PLANTED WITH A PLANT ALREADY BUILT (the owner's confirmed goal of 2026-12-10): when it is placed, a bed may be planted with a
     plant the game has already grown, chosen by name (`plant`), instead of its own. The names are a fixed list, each the plant as
     one of the library's shapes grows it (`from`), lifted out of its pot, bowl, urn or bed at the soil it grew in (`foot`) and
     set into this bed's soil, its pot left behind. A plant is planted as it was made: each grown from a seed of its own (`seed`,
     the first, then one along for each next plant, so a row is siblings and not one plant stamped), as many as fit the bed's
     length at its own spread (`spacing`: the room it takes, measured, so neighbours' leaves meet and do not pass through each other),
     in one row down the middle; or, a small plant, in TWO STAGGERED ROWS (below), so the bed reads full. Only a plant that fits a
     bed is taken: one no taller over its soil than BEDLINE, so that planted here (its soil 0.35 up) none stands taller than a
     person (1.0); a tree is turned down with a sentence saying why. A name that
     is not in the list, or is not a word, leaves the bed exactly as drawn, with its own planting, and nothing is thrown.
     `height` is how tall each stands over its soil as grown here, measured by test/structures/planterBed.js. */
  const BEDLINE=0.65;
  /* TWO STAGGERED ROWS (the owner's confirmed choice of 2026-12-10), planted as a gardener plants a bed: a first row along the
     bed's length at the front, as many as fit at the plant's spread, as one row is planted; then a second row behind it, each
     plant set half a spacing along so it sits in the gap between two of the first row's (one fewer than the first), and each
     grown from a seed of its own after the first row's. Which plants: a plant whose spread front to back (`depth`, the deepest
     any one of it the bed plants reaches, measured by test/structures/planterBed.js) is no more than BEDROWS, half the soil's
     depth front to back (0.7), so two of it fit across the soil; a deeper one (the leafy plant, 0.53, and the grass tuft, 0.43,
     whose blades lean) stays in its one row down the middle. Where the rows go front to back (`rows`, the first row and the
     second, from the bed's middle): as close as their leaves allow, so the two rows' leaves meet and do not pass through each
     other; no leaf passing into the walls, the coping included, which overhangs the soil's edge by 0.04 (a leaf may rest on it,
     as the leaves of two plants may touch, by 0.001 and no more); and the planting in the middle of the soil, the bare soil left
     at the front and at the back the same within 0.005. Both are the builder's choices, measured: BEDROWS 0.35, and the rows 0.32
     apart for the marigold (0.157 to the front, 0.163 to the back: of the six settings to a millimetre that keep all three, the
     one whose leaves rest least on the coping, 0.0006; a bed of it is planted as tight as it gets), 0.315 for the bedding flowers and 0.235 for the agave (near a gardener's triangle,
     the spacing times 0.87, and never closer than the leaves allow). */
  const BEDROWS=0.35;
  const BEDPLANTS=Object.freeze({
    leafyPlant:Object.freeze({from:"plant",say:"leafy plant",height:0.51,spacing:0.55,depth:0.53,seed:Object.freeze([1,0])}),
    marigold:Object.freeze({from:"planter",say:"marigold",height:0.30,spacing:0.35,depth:0.34,rows:Object.freeze([0.157,-0.163]),seed:Object.freeze([1,0])}),
    beddingFlowers:Object.freeze({from:"bowlPlanter",say:"bedding flower",height:0.18,spacing:0.35,depth:0.32,rows:Object.freeze([0.154,-0.161]),seed:Object.freeze([1,0])}),
    agave:Object.freeze({from:"urn",say:"agave",height:0.23,spacing:0.25,depth:0.23,rows:Object.freeze([0.115,-0.12]),seed:Object.freeze([1,0])}),
    grassTuft:Object.freeze({from:"grass",say:"grass tuft",height:0.29,spacing:0.4,depth:0.43,seed:Object.freeze([1,0])}),
    tree:Object.freeze({from:"tree",say:"tree",height:1.67,spacing:1.15,seed:Object.freeze([1,0])})});
  /* each plant as its shape grows it: where it meets its soil there (`foot`), where its root is (`at`, x and z), and its parts */
  const named=(q,part,top)=>q.map(p=>top?{...p,part,top:1}:{...p,part});
  const BEDGROW={
    leafyPlant:(x,y)=>{const q=plant({x,y});                                     /* the pot, its rim and its soil, then the stem and the leaves */
      return {foot:q[2].y+q[2].h/2,at:[0,0],parts:named(q.slice(3,4),"stem").concat(named(q.slice(4),"leaves",1))};},
    marigold:(x,y)=>{const q=planter({x,y}),n=q.length,sl=q[n-38];               /* from the end: the soil, nine mounds, eight heads of three, two buds */
      const head=q.slice(n-28,n-25),mounds=q.slice(n-37,n-28),hx=head[1].x,hz=head[1].z;
      const m=mounds.reduce((b,o)=>Math.hypot(o.x-hx,o.z-hz)<Math.hypot(b.x-hx,b.z-hz)?o:b);   /* the leaves it grew out of */
      return {foot:sl.y+sl.h/2,at:[hx,hz],parts:named([m],"foliage",1).concat(named([head[0]],"collar",1),named([head[1]],"flower head",1),named([head[2]],"flower crown",1))};},
    beddingFlowers:(x,y)=>{const q=bowlPlanter({x,y}),sl=q.find(p=>p.part==="soil"),L=q.filter(p=>p.part==="leaves"),m=L[1];   /* one plant of the ring */
      const near=f=>L.reduce((b,o)=>Math.hypot(o.x-f.x,o.z-f.z)<Math.hypot(b.x-f.x,b.z-f.z)?o:b)===m;               /* and the flowers it bore */
      const shows=f=>{const d2=(f.x-m.x)**2+(f.z-m.z)**2;return f.y+f.r*f.sy>m.y+m.sy*Math.sqrt(Math.max(0,m.r*m.r-d2));};   /* over its leaves, or under them */
      return {foot:sl.y+sl.h/2,at:[m.x,m.z],parts:named([m],"foliage",1).concat(q.filter(p=>p.part==="flower"&&near(p)).map(f=>shows(f)?{...f,part:"flower",top:1}:{...f,part:"flower"}))};},
    agave:(x,y)=>{const q=urn({x,y}),lip=q.find(p=>p.part==="lip");               /* planted in the urn's mouth, at its lip */
      return {foot:lip.y+lip.t,at:[0,0],parts:named(q.filter(p=>p.part==="plant"),"agave leaf",1)};},
    grassTuft:(x,y)=>{const q=grass({x,y});                                       /* the fist of soil it holds stays behind */
      return {foot:q[0].y+q[0].h/2,at:[0,0],parts:named(q.slice(1),"blade",1)};}};
  const own=(t,k)=>typeof k==="string"&&Object.prototype.hasOwnProperty.call(t,k);
  const bedPlant=name=>{
    if(name===undefined||name===null)return {plant:null,why:null};                  /* none chosen: its own planting, nothing to say */
    if(!own(BEDPLANTS,name))                                                         /* not a word, or not one of the list's own names */
      return {plant:null,why:"No plant of that name is built for the game (a bed takes "+Object.keys(BEDGROW).join(", ")+"), so the bed keeps its own planting."};
    const k=BEDPLANTS[name];
    if(k.height>BEDLINE)                                                             /* built, and too tall for a bed: a tree */
      return {plant:null,why:"A "+k.say+" is too tall for a planter bed: it stands "+k.height+" tiles ("+(k.height*1.8).toFixed(1)+" m) over its soil, and a bed takes plants up to "+
        BEDLINE+" ("+(BEDLINE*1.8).toFixed(2)+" m), so that none stands higher than a person once it is planted; the bed keeps its own planting."};
    if(!own(BEDGROW,name))                                                           /* low enough, and nothing yet lifts it out: not called too tall */
      return {plant:null,why:"A "+k.say+" is low enough for a planter bed, but the bed has no way yet to lift it out of what it grew in, so the bed keeps its own planting."};
    return {plant:name,why:null};};
  const planterBed=o=>{const p=[],W=2.0,D=0.9,BL=0.3,BH=0.12,J=0.012,TH=0.1,YC=3*BH;
    let want;try{want=o!==null&&typeof o==="object"?o.plant:undefined;}catch(e){want=undefined;}   /* a setting that cannot be read is no setting */
    const chosen=bedPlant(want).plant;
    /* a side's whole blocks along `len`, the joints `off` along: the pieces [a, b] it is laid in */
    const runs=(len,off)=>{const r=[];for(let u=-len/2-off;u<len/2-1e-6;u+=BL){const a=Math.max(-len/2,u),b=Math.min(len/2,u+BL);if(b-a>0.04)r.push([a,b]);}return r;};
    /* the courses: the long sides the bed's whole length, the ends between them, every other course a half block along */
    for(let c=0;c<3;c++){const y=c*BH+(BH-J)/2,off=c%2?BL/2:0;
      [-1,1].forEach(s=>{
        runs(W,off).forEach(([a,b])=>p.push({s:"box",x:(a+b)/2,y,z:s*(D/2-TH/2),w:b-a-J,h:BH-J,d:TH,c:CLAY,cb:CLAY2,part:"block"}));
        runs(D-2*TH,off?0:BL/2).forEach(([a,b])=>p.push({s:"box",x:s*(W/2-TH/2),y,z:(a+b)/2,w:TH,h:BH-J,d:b-a-J,c:CLAY,cb:CLAY2,part:"block"}));});}
    /* the coping, open to the sky, and the scallops set along it, each half sunk in it */
    const SR=0.09,SP=0.2,along=(len,f)=>{const n=Math.max(1,Math.floor(len/SP));for(let i=0;i<n;i++)f(-len/2+(i+0.5)*len/n);};
    [-1,1].forEach(s=>{
      p.push({s:"box",x:0,y:YC+0.02,z:s*(D/2-0.07),w:W,h:0.04,d:0.14,c:CLAYC,part:"coping",top:1},
             {s:"box",x:s*(W/2-0.07),y:YC+0.02,z:0,w:0.14,h:0.04,d:D-0.28,c:CLAYC,part:"coping",top:1});
      along(W,u=>p.push({s:"cyl",x:u,y:YC+0.04,z:s*(D/2-0.07),r:SR,h:0.06,rx:Math.PI/2,c:CLAYC,cb:CLAY,part:"scallop",top:1}));
      along(D-0.28,u=>p.push({s:"cyl",x:s*(W/2-0.07),y:YC+0.04,z:u,r:SR,h:0.06,rz:Math.PI/2,c:CLAYC,cb:CLAY,part:"scallop",top:1}));});
    /* the soil, then the planting: two spiky rosettes, each grown its own way, and a round shrub */
    p.push({s:"box",x:0,y:YC-0.03,z:0,w:W-2*TH,h:0.04,d:D-2*TH,c:SOIL,part:"soil",top:1});
    if(chosen){const k=BEDPLANTS[chosen],sl=p[p.length-1],ground=sl.y+sl.h/2,n=Math.floor((W-2*TH)/k.spacing+1e-9);   /* or the plant chosen, in a row */
      const two=k.depth<=BEDROWS&&Array.isArray(k.rows)&&n>1,set=(j,u,z)=>{const g=BEDGROW[chosen](k.seed[0],k.seed[1]+j),dx=u-g.at[0],dy=ground-g.foot,dz=z-g.at[1];
        g.parts.forEach(q=>p.push({...q,x:q.x+dx,y:q.y+dy,z:q.z+dz,plant:j}));};
      for(let j=0;j<n;j++)set(j,(j-(n-1)/2)*k.spacing,two?k.rows[0]:0);                   /* the first row (the only one, for a deeper plant) */
      if(two)for(let j=0;j<n-1;j++)set(n+j,(j-(n-2)/2)*k.spacing,k.rows[1]);            /* the second, behind it, half a spacing along: in the gaps */
      return p;}
    [[-0.58,0.02,1],[0.6,-0.04,2]].forEach(([px,pz,k])=>{const n=9+k;
      for(let i=0;i<n;i++){const a=i/n*6.283+rnd(k,3,i,1)*0.5,lean=0.3+rnd(k,3,i,2)*0.35,h=0.36+rnd(k,3,i,3)*0.14,sl=Math.sin(lean)*h/2;
        p.push({s:"cone",x:px+Math.cos(a)*(0.04+sl),y:YC-0.01+Math.cos(lean)*h/2,z:pz+Math.sin(a)*(0.04+sl),r:0.035,h,rx:Math.sin(a)*lean,rz:-Math.cos(a)*lean,c:i%2?SPIKE:SPIKE2,part:"spiky plant",top:1});}});
    p.push({s:"sph",x:0.02,y:YC+0.2,z:0,r:0.24,sy:0.85,c:SHRUB,cb:SHRUB2,part:"shrub",top:1});
    [[0.16,0.24,0.08],[-0.15,0.22,-0.06],[0.03,0.3,-0.12],[0,0.17,0.15]].forEach(([dx,dy,dz])=>
      p.push({s:"sph",x:0.02+dx,y:YC+dy,z:dz,r:0.13,c:SHRUB,cb:SHRUB2,part:"shrub",top:1}));
    return p;};
  planterBed.span=[2.0,0.9];planterBed.at="ground";planterBed.plants=BEDPLANTS;planterBed.line=BEDLINE;planterBed.rowLine=BEDROWS;planterBed.choose=bedPlant;planterBed.settings=Object.freeze(["plant"]);
  const SH={plant,tree,desk,table,crate,shelving,fridge,stove,counter,draftingTable,picketFence,wellRail,doghouse,hurdle,tunnel,weavePoles,planter,grass,siteSign,dogMess,
          freezer,upperCupboard,lowerCupboard,drawers,wallShelf,worktop,wardrobe,kitchenColumn,
          lampPost,bowlPlanter,urn,bench,shortPost,
          porch,arcade,canopy,pergola,planterBed,
          motorbike};
  return SH;
})();

/* ---------- SHAPEBIND — the engine binding its own letters, in the open ----------
   The engine spells a desk "D" and a fence "F". That is the ENGINE's spelling, not a law: a pack
   that means something else by a letter says so — a `mesh` of its own, a `TILEART` drawing, a
   `TILEMETA` row — and the gate in `engine/engine.js` leaves that letter alone. This table is
   readable BY a pack for the same reason it is a table and not a switch: a world can look at what
   the engine would do to its letters before it lays one.

   THIS TABLE IS AN OFFER, NOT AN INSTRUCTION. Nothing here reaches a world until that world names
   the letter in its own `SHAPETAKE` string. Silence is not consent — see the gate in
   `engine/engine.js` (grep "THE GATE") for why that had to become the rule.

   THREE LETTERS TAUGHT THIS TABLE ITS RULES, by three different mechanisms, which is the whole
   lesson: ONE LETTER CAN MEAN TWO OBJECTS, and each time it has, it slipped past the lock built for
   the time before.

   `I` — the engine's `I` is El Mercado's grocery counter, waist high; a second world re-declares it
   as a STOREFRONT FACE at wall height. **It is simply not in the
   table below, and that — not any clause in the gate — is what keeps a counter out of twelve of
   that world's shops.** This comment used to credit the gate's `TILEMETA` clause for that, which was
   false: the clause would indeed refuse `I`, but it never gets the chance, because the letter is
   not offered. The repair is this paragraph. (The clause stays; it is right in general and it is
   labelled untested in the gate, because nothing in either game currently reaches it.)

   `H` — the one that got through, and the reason `SHAPETAKE` exists. The engine's `H` is an open
   PRODUCE CRATE (`TILEDRAW["H"]` in engine/engine.js). A second world lays six of them inside
   houses and its own map calls them RACKS. That world
   has never drawn `H` itself — it takes the engine's drawing — so every clause in the gate that
   asks "did the pack say something?" answers NO, correctly, and the wrong object stands up anyway.
   **No table in this engine records what a world MEANS by a letter it has never drawn.** That is
   not a hole to be plugged with a sixth clause; it is the reason a world has to ask.

   `b` — the marigold bed, and the instructive one. The engine's `b` is walked across: it is neither solid nor
   `stand`, so a shape bound to it could never be STOOD by the 3D camera; but the ground bake's contact pad
   (`engine/engine3d.js`, grep "THE PAD") asks only whether a glyph HAS a mesh, with no solidity test at all. Bind
   `b` naively and every tile of a world that lays it gets a soft radial shadow on the pavement with nothing standing
   on it — baked into a texture, so a scene-graph dump reports "identical" and the street quietly has smudges on
   it. It IS offered now (2026-10-04, with `g`): its shape says it may stand on a walked tile (`.walk`), and when a
   world takes it by name the gate marks the letter as standing in that world, so the shape stands on the pad and
   the pad is the shadow of something. A world that never names `b` keeps its bed painted on the floor, unchanged. */
const SHAPEBIND={P:"plant",J:"tree",D:"desk",T:"table",H:"crate",S:"shelving",
                 W:"fridge",V:"stove",K:"counter",A:"draftingTable",
                 F:"picketFence","◺":"wellRail","9":"doghouse",
                 "3":"hurdle","4":"tunnel","5":"weavePoles",   /* the agility gear, mq-v232: walkable, `stand`, so the gate's solidity clause lets them through */
                 b:"planter",g:"grass",X:"siteSign",            /* 2026-10-04: the planters, the grass and the site sign, so a world need not draw its own */
                 "▉":"freezer","⬒":"upperCupboard","⬓":"lowerCupboard","☷":"drawers","⊤":"wallShelf","━":"worktop",
                 "⎕":"wardrobe",
                 "⫯":"lampPost","◡":"bowlPlanter","⚱":"urn","⨅":"bench","⊺":"shortPost"};   /* 2026-12-08: the street's five, letters no world laid before them */                                  /* 2026-10-30: the closet, a letter no world laid before it */
/* THE KITCHEN WALL'S SIX (2026-10-29) are letters no world lays today, chosen for that: no pack, shell or test in this
   repository writes any of them, so binding them changes nothing anywhere until a world names one in its SHAPETAKE. Each
   draws what it is in its square, seen from the front, so a map row can be read: ▉ a block the square's whole height
   (the freezer, tall); ⬒ the square's upper half (the upper cupboards, hung high); ⬓ its lower half (the lower
   cupboards, on the floor); ☷ three bars, each broken by its pull (three drawers); ⊤ a plank on its bracket (a wall
   shelf); ━ one slab across (the worktop). docs/TAGS.md registers them. */
/* `D T S K V` ARE TAKEN LIKE ANY OTHER LETTER NOW, and why they were not is worth keeping. All five have a `TILESIDE`
   drawing in this engine, so `wearsArt` is true for them in every world: they stand as boxes wearing that drawing
   on four faces and the lid, which is the 2D the owner kept seeing. Until 2026-10-04 the gate's clause 5 refused
   them however loudly a world asked, and it was right to, for a reason nobody had written down: four of the five
   library shapes were not their letter's drawing (a bare square table, a chin-high counter with no machine, a white
   stove, a bookcase whose books touched the board above). Taking one deleted a drawing and put a different object
   where it stood. The library now carries each letter's own drawing, each shape says so (`.drawing`), the gate takes
   that sentence as the condition for clause 5, and test/engine.smoke.js measures every such sentence against the
   drawing on every build. So a world takes them by name in `SHAPETAKE`, and no longer has to keep a copy of its own.
   A pack that wants a VARIANT still writes its own mesh, `const TILEART_MESH={T:o=>SHAPES.table({...o,cleared:onIt(o)})};`,
   and clause 1 lets it through. THE ARROW IS MANDATORY AND IS NOT STYLE: `engine/boot.js` is the last script tag in
   every shell and it is what writes THIS file, so a pack is evaluated before `SHAPES` and `TILEMESH` exist.
   `TILEMESH["K"]=SHAPES.counter` throws "TILEMESH is not defined" and `TILEART["K"]={mesh:SHAPES.counter}` throws
   "SHAPES is not defined" — both were documented here and in four other places on 2026-09-22 and neither ran. TWO
   THINGS ARE REQUIRED, not one: the table must be DECLARED by the pack (a world that has never written a mesh has no
   `TILEART_MESH`, so `TILEART_MESH["K"]=…` throws too) and the reference must be LATE-BOUND. All three forms were
   planted against a second world on 2026-09-22; only the one above printed OK. */
