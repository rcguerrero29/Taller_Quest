# The 3D log — Chema's contact sheet

*Opened 2026-09-09 at the owner's word: the crew documents everything it can, so a thing can be
rebuilt if needed, and keeps improving against the goal and the builds before.*

**This file is the record of every attempt, not the record of the rules.** The rules — what the
engine does today and why — live in `docs/NEW-WORLD.md` §3⅝, §3⅚ and §3⅔. This file says what was
*tried*, what it *measured*, and above all **what was rejected and for what reason**, because a
rejected approach nobody wrote down gets tried again in three months by someone honest.

Read it before proposing anything about the 3D view. Append to it before moving on.

---

## The standing goal

> **A pixel world that obeys real light and real depth — without ever stopping being a pixel world.**

**And the second half of the goal, as the owner set it (2026-09-09):** *the standing goal also keeps
in mind that it is customisable, and can serve as a template for other games built on this
technology.* Realism here is never Meridian's realism. Every rendering improvement must arrive as
one of two things and nothing else:

- **a RULE** — it belongs in `engine/`, it is behaviour-identical for Meridian, for a second world and
  any world built from the template, and it is proven the same day by every suite CI runs; or
- **a SEAM** — the engine asks, the content pack answers, and a pack that says nothing gets a sane
  default. `PLACES · GROWTH · SEASONS · CHAPTERS · ENDLESS · HUDFACT · TILEART · DECOART · CRITTERS ·
  BUILDTPL · BUILDS · READS · DOCS · INTERVIEW · TOWNLBL` is the existing list; a new one joins it.

A realism change that only makes sense for Meridian's art, Meridian's palette or Meridian's maps is
**not a realism change** — it is Meridian content wearing an engine's clothes, and it is refused.
Test for it: *could a game about something else entirely turn this on, turn it off, or set it to a
different value without touching the engine?* If not, find the seam before you find the fix. Every
rule in this log passes that test — nearest filtering, `alphaTest`, `t3Top`, the stub, the glass —
which is why they are engine rules and not Meridian's.

Three more sentences that follow from it, all of them already settled by shipped decisions:

1. **The grid is never softened.** Everything is sampled nearest. Realism here means correct
   *behaviour* — occlusion, depth, light, camera — never smoother pixels. Any proposal whose result
   is a blurrier frame is refused on sight.
2. **Nothing that stands is a flat picture pretending otherwise.** `test/engine.smoke.js` fails the
   build if a new object ships as a flat picture (#39). Billboards are for round, leggy, organic
   things; boxes are for things with corners (Pili's rule).
3. **A person can always tell where they are.** Every occlusion cure — the wall stub, the glass —
   exists so that your own position stays legible. A cure that loses the player is not a cure.

**❗Open, needs the owner's word:** the goal above is my reading of what has already been signed
rather than something the owner has stated in those words. If it is wrong, everything measured
against it is measured against the wrong thing. — *Chema, 2026-09-09*

---

## How things are measured here

| What | Method | Why not the obvious thing |
|---|---|---|
| Sharpness | mean absolute Laplacian over a rendered frame | "Looks blurry to me" cannot be compared to last week |
| Occlusion | render twice, difference the buffers, count changed pixels | **Raycasting was tried and passes clean straight over a knee-high desk** |
| Screen share | rendered box height ÷ `innerHeight`, at 390×844 | At 560px tall the old rule already filled half the window; the fault only appears on a tall screen |
| World extent | `2·d·tan(fov/2)`, then × aspect | `fov` is the VERTICAL angle — a taller frame *costs* horizontal world |
| Loop cost | count the loop's `draw()` decisions | Headless throttles rAF to ~2 frames/500ms; a WebGL frame count proves nothing |
| Anything at all | **and then look at a screenshot** | A prototype here passed every pixel test while putting teeth along every wall in HQ |

---

## Parts that imitate light

*Every 3D part in this repository whose colour or shape stands for light the engine does not make: a colour chosen as shade
or shine, a shadow or a shine drawn as a part, or a second colour (`cb`) that stands for shade. The engine lights every part
with one sun and one ambient; when it learns more (a room's own light, a bounce off a floor, shadows), these are the parts to
revisit, because each would then count its light twice. Read from the source and its own comments, not from pixels, on
2026-11-09; a part added later that imitates light is added here.*

*The rows of the shop that opens soon were read the same way on 2026-12-30, from what its own functions make (`engine/engine3d.js`, grep `t3SoonShop`,
from mq-v414). Its arched front is laid by `t3WalkFront`, the front of a shop walked into, whose own parts have no rows here yet.*

Counted: 181 parts (114 certain or likely, 67 possible): 130 colour chosen as shade or shine, 30 shine drawn as a part, 21
shadow drawn as a part.

### Certain or likely

| thing | the part | stands for | kind | how sure | where |
|---|---|---|---|---|---|
| bakery tray (p, v, c) | panL #5E5853 front lip (196); the back lip in pan #3E3A37 (197) | a lit front lip, a back lip in shadow | colour chosen as shade or shine | certain | `content/horno/art.js:196` |
| brick oven (h) | ember #E08A3C strip under the door | firelight under the door | shine drawn as a part | certain | `content/horno/art.js:254` |
| marigold head (meshMarigold): tree garland, altar arch, cart lid (the bed and the petal mound until 2026-12-26) | COLLAR #1B3521, a flattened sphere r*1.24 at sy 0.16 under the florets | the dark round and between heads that the light cannot make | shadow drawn as a part | certain | `content/meridian/art.js:681` |
| marigold bed (b) | the low masses under the leaves, #22412A over a `cb` #182E1E; and every feathery leaf's foot, `cb` LD #1F4027 under LF #3F7F42 and LF2 #5E9E50 (763) | the dark under and between the heads, and at the foot of a leaf | colour chosen as shade or shine | certain | `content/meridian/art.js:764` |
| loose petal mound (✿) | 'damp' discs #3A1C0A at y 0.005 under the banks | the shadow of the heap on the ground | shadow drawn as a part | likely | `content/meridian/art.js:796` |
| loose petal mound (✿) | petal colour P[1+...] stepped by distance from the crown (809), and the strays at the foot in P[1..3] (810) | dark at the foot, lit at the crown | colour chosen as shade or shine | likely | `content/meridian/art.js:801` |
| bookcase (S), Meridian's, and the cleaning company's shelf (1997) | BACK #3F2E1E | the dark inside the case | colour chosen as shade or shine | likely | `content/meridian/art.js:835` |
| bookcase (S), Meridian's, and the cleaning company's shelf (1999) | the three lower boards DARK #5A4530; the top board WOOD #8A6F4D | boards in the shade of the board above | colour chosen as shade or shine | likely | `content/meridian/art.js:837` |
| bolillo on the bakery rack | crustD box behind the split | shade behind the split | colour chosen as shade or shine | likely | `content/meridian/art.js:900` |
| bakery rack pans | panL #5A5552 front lip | a lit lip | colour chosen as shade or shine | likely | `content/meridian/art.js:940` |
| grass tuft (g), Meridian's | blades facing the light in #A6DB8C, the rest #5E9E66 | blades lit by the sun | colour chosen as shade or shine | certain | `content/meridian/art.js:1031` |
| doghouse (9), Meridian's | DOOR #3E2F1E arched door | the dark inside | colour chosen as shade or shine | likely | `content/meridian/art.js:1054` |
| jacaranda (J) | skirt ring in G3 #33663F | shade under the canopy | colour chosen as shade or shine | certain | `content/meridian/art.js:1157` |
| jacaranda (J) | crown rings alternating G1/G2 (1158-1159) | the middle steps of the canopy's painted depth | colour chosen as shade or shine | likely | `content/meridian/art.js:1158` |
| jacaranda (J) | crest in G2 #86C48E | sun on the top of the canopy | colour chosen as shade or shine | certain | `content/meridian/art.js:1160` |
| altar table (mesa de altar) | PLEAT #DCCBB0 on every other pleat (1328) | shade in the folds | colour chosen as shade or shine | certain | `content/meridian/art.js:1332` |
| desk (D), Meridian's | UNDER #3A2E26 underside slab | shade under the top | colour chosen as shade or shine | certain | `content/meridian/art.js:1464` |
| desk (D), Meridian's | EDGE #C4A878 front edge strip | a lit edge | shine drawn as a part | certain | `content/meridian/art.js:1465` |
| desk (D), Meridian's | UNDER strip over each drawer face | shadow in the seam | shadow drawn as a part | likely | `content/meridian/art.js:1467` |
| rolling tool chest (8) | SEAM #5E1810 under each drawer face | shadow under each drawer | shadow drawn as a part | likely | `content/meridian/art.js:1548` |
| tire stack (0) | top tire TOPT #3A3A41 over two TYRE #26262B | the top tire lit, the lower two in its shade | colour chosen as shade or shine | certain | `content/meridian/art.js:1566` |
| the Caprice (6) | SKIRT #4A1A1A below the waist (1595) and UNDER #1A1D22 under-body (1594) | shade toward the foot and under the car | colour chosen as shade or shine | certain | `content/meridian/art.js:1595` |
| the Caprice (6) | SHOULDER #A8524A strip along the top of the flank (1597) and the hood slab in SHOULDER (1601) | light along the shoulder and on the bonnet | shine drawn as a part | certain | `content/meridian/art.js:1597` |
| the Caprice (6) | SHUT #3A1414 line under the roof | a dark line under the roof's edge | shadow drawn as a part | likely | `content/meridian/art.js:1599` |
| the Caprice (6) | ROOF #C0705E | a lit roof | colour chosen as shade or shine | certain | `content/meridian/art.js:1600` |
| car on the lift (7) | SKIRT #24406A (1633) and UNDER #1A1D22 under-body (1632) | shade toward the foot and under the car | colour chosen as shade or shine | certain | `content/meridian/art.js:1633` |
| car on the lift (7) | SHOULDER #6E92C4 strip | a lit shoulder | shine drawn as a part | certain | `content/meridian/art.js:1635` |
| car on the lift (7) | SHUT #1B2F4E line under the roof | a dark line under the roof's edge | shadow drawn as a part | likely | `content/meridian/art.js:1637` |
| car on the lift (7) | ROOF #8FB0DC | a lit roof | colour chosen as shade or shine | certain | `content/meridian/art.js:1638` |
| the street's shapes: picket fence F, glass rail ◺, crate H, grocer's counter I, bridge, trolley | every colour in that section, a step paler than its picture | colour chosen for today's light | colour chosen as shade or shine | likely | `content/meridian/art.js:1647` |
| petal crest at the fence's foot and on the bridge (meshPetalCrest) | #5A2E12 flat box under the petals | the shadow under the drift | shadow drawn as a part | likely | `content/meridian/art.js:1658` |
| picket fence (F), Meridian's | POST #6B4F2E, the post body (constant at 1677), in the rails' own hex | depth: the post in the same behind-value as the rails, darker than the pickets in front of it | colour chosen as shade or shine | likely | `content/meridian/art.js:1687` |
| picket fence (F), Meridian's | CAPC #B08E5E slab on each post | a lit cut top | shine drawn as a part | certain | `content/meridian/art.js:1688` |
| picket fence (F), Meridian's | RAIL #6B4F2E behind the pickets (colour at 1677) | depth: the rails in the pickets' shade | colour chosen as shade or shine | likely | `content/meridian/art.js:1691` |
| glass rail round the well (◺), Meridian's | CAPL #8E98A3 strip on the dark cap rail | where the key light lands | shine drawn as a part | certain | `content/meridian/art.js:1722` |
| produce crate (H), Meridian's | SLATL #8A6A42 rim | a lit rim | colour chosen as shade or shine | certain | `content/meridian/art.js:1747` |
| produce crate (H), Meridian's | MOUTH #3A2A18, with the slats darkened (SLAT #7A5B36, 1743) | the dark inside the crate | colour chosen as shade or shine | likely | `content/meridian/art.js:1748` |
| chiles in the crate | a darker cone (GRND #2F6B27 or REDD #7A1E18) 0.016 under each chile | shade on the underside | colour chosen as shade or shine | certain | `content/meridian/art.js:1763` |
| bananas in the crate | YELD #B8962A cylinder 0.015 under each lit YEL length (1778), and the same pair on the loose fingers (1783-1784) | shade on the underside | colour chosen as shade or shine | certain | `content/meridian/art.js:1779` |
| grocer's counter (I) | TOPL #C9A46E thin slab on the top | a lit top face | shine drawn as a part | certain | `content/meridian/art.js:1802` |
| bridge (prop:bridge) | stringer #5A4330 under each open side | the dark under the deck's edge | colour chosen as shade or shine | likely | `content/meridian/art.js:1824` |
| palm chair (⊔) | value ladder: LEG #54321B legs and stretchers (1888-1889, 1895-1896), FRAME #6E5334 (1890), RAIL #7E5F38 (1893), YOKE #8A6B3F (1894) | dark at the foot, rising to a lit top | colour chosen as shade or shine | likely | `content/meridian/art.js:1886` |
| filing cabinet (▯) | PLINTH #23272C | shade at the floor | colour chosen as shade or shine | likely | `content/meridian/art.js:1910` |
| filing cabinet (▯) | REVEAL #2E3339 over each drawer | shadow in the reveal | shadow drawn as a part | likely | `content/meridian/art.js:1917` |
| deck oven (▣) | MOUTH #17181C behind the open door | the dark inside the oven | colour chosen as shade or shine | likely | `content/meridian/art.js:1944` |
| deck oven (▣) | EMBER #C8601E at the back of the open mouth; GLOW #E8A24A slit on each shut door (1949) | light from inside the oven | shine drawn as a part | likely | `content/meridian/art.js:1945` |
| tram stop shelter (Y) | ROOFT #4A4F57 slab on the roof | a lit top | shine drawn as a part | likely | `content/meridian/art.js:2037` |
| tram stop shelter (Y) | REDD #8E2A20 strip under each name-board | shade on the board's lower edge | colour chosen as shade or shine | likely | `content/meridian/art.js:2043` |
| tram stop shelter (Y) | SEATL #A5865A strip on the bench's front edge | a lit edge | shine drawn as a part | certain | `content/meridian/art.js:2045` |
| tram stop shelter (Y) | SEATD #4A3520 slab under the seat | shade under the seat | shadow drawn as a part | certain | `content/meridian/art.js:2046` |
| drafting table (A), Meridian's | UNDER #6B5230 under the board | shade under the board | colour chosen as shade or shine | certain | `content/meridian/art.js:2091` |
| drafting table (A), Meridian's | RAIL #C4A06A pencil rail | a lit edge | colour chosen as shade or shine | certain | `content/meridian/art.js:2092` |
| range (V), Meridian's | NOSE #6E7A86 strips on the deck's front edge (2141) and the riser's top (2159) | lit edges | shine drawn as a part | certain | `content/meridian/art.js:2141` |
| range (V), Meridian's | drip bowl #6A727C | the bowl catching the light | colour chosen as shade or shine | certain | `content/meridian/art.js:2151` |
| range (V), Meridian's | well DARK #23272C in each bowl | shade in the hollow | colour chosen as shade or shine | likely | `content/meridian/art.js:2152` |
| barricade (G) | LIT #F08A4B strip on the board's top edge | where the key light lands | shine drawn as a part | certain | `content/meridian/art.js:2192` |
| dog bed (○) | DARK #4E3A5C torus at the seam of cushion and bolster | shadow in the inside corner | shadow drawn as a part | certain | `content/meridian/art.js:2213` |
| dog bed (○) | BOLSTL #8E6E9E torus on the bolster's top | where the light lands | shine drawn as a part | certain | `content/meridian/art.js:2215` |
| moving carton (□) | FLAP #D8B589 outer flaps on CARD #C8A277 walls | a lit top | colour chosen as shade or shine | likely | `content/meridian/art.js:2240` |
| tamale cart (ʘ) | BODY #8A6F4D front board and deck (2284-2285) over BODYD #6E5638 body (2283) | a lit front and deck over a shaded body | colour chosen as shade or shine | certain | `content/meridian/art.js:2284` |
| tamale cart (ʘ) | POTL #B0B4BC band round the pot | where the light lands | shine drawn as a part | certain | `content/meridian/art.js:2288` |
| casita roof (casaShell, every casa face) | CASA_TEJAD #71382A sheathing under the barrel tiles | the dark of the gaps between barrels | colour chosen as shade or shine | likely | `content/meridian/art.js:2699` |
| casita window (▩) | #4A3220 opening relief | the recess in shadow | colour chosen as shade or shine | certain | `content/meridian/art.js:2729` |
| casita window (▩) | #C8DCEE patch on each pane | sky reflected in the glass | shine drawn as a part | certain | `content/meridian/art.js:2733` |
| casita window (▩) and barbería shopfront (◫, 2785) | #4A3220 slab under the sill | the sill's shadow on the wall | shadow drawn as a part | certain | `content/meridian/art.js:2746` |
| barbería shopfront (◫) | #4A3220 opening | the recess in shadow | colour chosen as shade or shine | likely | `content/meridian/art.js:2774` |
| kitchen finishes | `flat` colour of each finish (121-124) | colour chosen for today's light | colour chosen as shade or shine | likely | `engine/kitchen.js:42` |
| kitchen pieces painted white, violet or grey: the carcass sides and top, the door frames and sunk panels, the drawer fronts, the open shelf, and the fridge's and freezer's enamel | FINISHES: the body, front and goods colours of white, violet and grey (122-124) | colour chosen for today's light | colour chosen as shade or shine | likely | `engine/kitchen.js:122` |
| tree (J), the engine's | crown masses in L3 #3E7448: [0,0.90,0,0.33] and [-0.08,0.99,0.28,0.26] (160) | shade under the crown | colour chosen as shade or shine | certain | `engine/shapes.js:161` |
| desk (D), the engine's | UNDER #3A2E26 slab under the top | shade under the desk top | colour chosen as shade or shine | certain | `engine/shapes.js:178` |
| desk (D), the engine's | EDGE #C4A878 strip along the top's front edge | a lit front edge | shine drawn as a part | certain | `engine/shapes.js:179` |
| desk (D), the engine's | UNDER strip over each drawer face (y dy+0.062) | shadow in the seam between drawers | shadow drawn as a part | likely | `engine/shapes.js:182` |
| produce crate (H), the engine's | DARK #5C411F floor of the crate | shade inside an open crate | colour chosen as shade or shine | likely | `engine/shapes.js:251` |
| bookcase (S), the engine's | SP spine colours | colour chosen for today's light | colour chosen as shade or shine | likely | `engine/shapes.js:272` |
| bookcase (S), the engine's | BACK #3F2E1E back panel | the dark inside the case | colour chosen as shade or shine | likely | `engine/shapes.js:277` |
| bookcase (S), the engine's | PLINTH #2E241A, set back | shadow at the floor | colour chosen as shade or shine | likely | `engine/shapes.js:278` |
| fridge (W) and freezer (▉), the engine's | PLINTH #2F343A, set back (fridge 312, freezer 763) | shade at the floor | colour chosen as shade or shine | likely | `engine/shapes.js:312` |
| stove (V), the engine's | LIP #B9BEC4 strips along the deck's front and sides (365-367) | a lit edge | shine drawn as a part | likely | `engine/shapes.js:365` |
| stove (V), the engine's | drip bowl BOWL #6A727C | the bowl catching the light | colour chosen as shade or shine | certain | `engine/shapes.js:370` |
| stove (V), the engine's | well DARK #23272C in each bowl | shade in the hollow | colour chosen as shade or shine | likely | `engine/shapes.js:371` |
| stove (V), the engine's | LIP strip on the riser's top | a lit top | shine drawn as a part | certain | `engine/shapes.js:376` |
| café counter (K), the engine's | TOE #2F343A toe-kick, set back | shade at the floor | colour chosen as shade or shine | likely | `engine/shapes.js:401` |
| doghouse (9), the engine's | DOOR #3E2F1E arched opening (526-527) | the dark inside | colour chosen as shade or shine | likely | `engine/shapes.js:526` |
| agility tunnel (4) | staves coloured by shade(th) (583): #4473BC, #2E5FA8 or #234A86 by how far each faces up | lit top, shaded belly | colour chosen as shade or shine | certain | `engine/shapes.js:587` |
| agility tunnel (4) | LINER #141220 near-black lining | the dark inside the bore | colour chosen as shade or shine | likely | `engine/shapes.js:588` |
| marigold planter (b), the engine's | COLLAR #1B3521, a flattened sphere under each head and wider than it | the dark under and between heads | shadow drawn as a part | likely | `engine/shapes.js:645` |
| grass tuft (g), the engine's | blades facing the light in #9CD486, the rest #5FA86A | blades lit by the sun | colour chosen as shade or shine | certain | `engine/shapes.js:661` |
| kitchen carcass (upper and lower cupboards, drawers, wardrobe) | INSIDE #3B342C floor (720) and back (722) | shade inside a cabinet | colour chosen as shade or shine | certain | `engine/shapes.js:720` |
| cupboard doors (upper and lower cupboards, wardrobe) | sunk panel PANEL=dim(FR,0.85) (730) | the sunk panel in shade | colour chosen as shade or shine | likely | `engine/shapes.js:732` |
| drawer boxes (freezer, drawers) | box floor: #8796A6 in the freezer (762), #6A5E4C in the drawers (799) | shade on a drawer's floor | colour chosen as shade or shine | certain | `engine/shapes.js:745` |
| lower cupboard (⬓), drawers (☷, 797), wardrobe (⎕, 850) | KICK #2A2520 kick, set back (constant at 717) | shade at the floor | colour chosen as shade or shine | certain | `engine/shapes.js:788` |
| wall shelf (⊤) | back #2E2A33 | the dark behind the planks | colour chosen as shade or shine | likely | `engine/shapes.js:811` |
| worktop (━) | EDGE #CFCBD8 strip along the slab's front | a lit front edge | shine drawn as a part | likely | `engine/shapes.js:824` |
| shop that opens soon, both fronts | the space behind the glass: its back, `cb` shadeHex(back,-0.1), its two ends in shadeHex(back,-0.09) and its ceiling #8C8172 (3002) | the dark inside a shallow room | colour chosen as shade or shine | likely | `engine/engine3d.js:3001` |
| shop that opens soon, beauty goods | every bottle, jar (3007) and box (3008), `cb` its own colour 0.12 to 0.16 darker | shade toward the foot | colour chosen as shade or shine | likely | `engine/engine3d.js:3006` |
| shop that opens soon, beauty goods | the rack's back posts in shadeHex(white,-0.2), and its shelves, `cb` shadeHex(white,-0.25) (3014) | the back of the rack and the underside of a shelf in shade | colour chosen as shade or shine | likely | `engine/engine3d.js:3013` |
| shop that opens soon, beauty goods | the table's top, `cb` shadeHex(white,-0.2), and its low tier in shadeHex(white,-0.08) | shade under the top, and on what stands below it | colour chosen as shade or shine | likely | `engine/engine3d.js:3019` |
| shop that opens soon, clothes | what a dress form wears: the skirt and the coat (3028), `cb` 0.14 darker, the bodice (3029) and the sleeves (3030), `cb` 0.16 darker | shade toward the foot of each piece | colour chosen as shade or shine | likely | `engine/engine3d.js:3027` |
| shop that opens soon, clothes | every folded top in a pile, `cb` 0.2 darker, and its round fold 0.04 darker | shade between one top and the next | colour chosen as shade or shine | likely | `engine/engine3d.js:3033` |
| shop that opens soon, clothes | what hangs on the rail, `cb` 0.16 darker, and its sleeves 0.1 darker (3038) | shade toward the hem, and at the sides | colour chosen as shade or shine | likely | `engine/engine3d.js:3037` |
| shop that opens soon, clothes | the desk's top #9A6840 over a `cb` #6B4527, its legs in #6B4527, and the sides of the open shelves, the same pair (3043) | shade under the top and low down | colour chosen as shade or shine | likely | `engine/engine3d.js:3041` |
| shop that opens soon, the glass front | a stroke in shadeHex(board,-0.5) beside and below every stroke of the name | the shade the raised letters throw on their board | shadow drawn as a part | certain | `engine/engine3d.js:3070` |
| shop that opens soon, both fronts | the stand under each window, #CFC3AE over a `cb` #A89C87 | shade toward the floor | colour chosen as shade or shine | likely | `engine/engine3d.js:3073` |
| shop that opens soon, the glass front | every slab of the wall, from sun(y1) at its head to a `cb` sun(y0) at its foot, and the block over the roof in sun(H) (3108); on the arched front the wall's top beside the tiles in the same pale colour (3137) | a wall lit toward its head and deeper by the ground | colour chosen as shade or shine | likely | `engine/engine3d.js:3079` |
| shop that opens soon, the glass front | the reveals of the bay and the windows, shadeHex(wall,-0.3) at the sides and shadeHex(wall,-0.42) at the head | the recess in shadow, darkest under its head | colour chosen as shade or shine | likely | `engine/engine3d.js:3084` |
| shop that opens soon, the glass front | the joints in the stucco, shadeHex(wall,-0.28) | shadow in the seam | shadow drawn as a part | likely | `engine/engine3d.js:3086` |
| shop that opens soon, the glass front | the pilasters, `cb` shadeHex(pale,-0.12), and their feet in shadeHex(pale,-0.16) | shade toward the foot | colour chosen as shade or shine | likely | `engine/engine3d.js:3087` |
| shop that opens soon, the glass front | `glare`, a slanting #FFFFFF strip at a 0.18 on the panes (laid at 3091 and 3092) | the sky in the glass | shine drawn as a part | certain | `engine/engine3d.js:3089` |
| shop that opens soon, the glass front | the awnings: the cloth in shadeHex(awn,0.1), the valance in shadeHex(awn,0.06) over a `cb` shadeHex(awn,-0.12), the ends in shadeHex(awn,-0.14) (3101) and the board inside in shadeHex(awn,-0.5) (3101) | a lit top, a front shaded downward, ends in shade and the dark underneath | colour chosen as shade or shine | likely | `engine/engine3d.js:3098` |
| shop that opens soon, the glass front | the awnings' seams, shadeHex(awn,-0.2) | shadow in the seam | shadow drawn as a part | likely | `engine/engine3d.js:3099` |
| shop that opens soon, both fronts | a strip along the foot of every awning's valance, shadeHex(awn,0.24), and of every hood's, shadeHex(awn,0.3) (3124) | a lit edge | shine drawn as a part | likely | `engine/engine3d.js:3099` |
| shop that opens soon, the glass front | the flat top's pale band in three steps, the outer two lighter and the middle one darker, each over a `cb` shadeHex(pale,-0.12) | lit edges, and shade under each step | colour chosen as shade or shine | likely | `engine/engine3d.js:3107` |
| shop that opens soon, both fronts | T3SOONINK #FFF6E1, the letters of the name | colour chosen for today's light: an upright face keeps three quarters of a colour by day | colour chosen as shade or shine | certain | `engine/engine3d.js:3115` |
| shop that opens soon, the arched front | the hoods: the cloth's back in shadeHex(awn,-0.25), the valance in shadeHex(awn,0.08) over a `cb` shadeHex(awn,-0.12) (3124) and the ends in shadeHex(awn,-0.2) (3125) | the dark behind the cloth, a front shaded downward and ends in shade | colour chosen as shade or shine | likely | `engine/engine3d.js:3123` |

### Possibly light (to be decided at the upgrade)

| thing | the part | stands for | kind | how sure | where |
|---|---|---|---|---|---|
| wall (s), the gauge pack's | side #5A5C63 under a top #6E7078 | darker sides | colour chosen as shade or shine | possible | `content/gauge/art.js:11` |
| bench and desk boxes (b, d) | side colours #75593A and #66513C under tops #8A6A44 and #7A6248 (12-13) | darker sides | colour chosen as shade or shine | possible | `content/gauge/art.js:12` |
| plain rounds on the tray | doughD #DCCDA9 disc under each round | possibly shade at the foot | colour chosen as shade or shine | possible | `content/horno/art.js:137` |
| brick oven (h) | brickL #B45F42 capping course | possibly a lit top | colour chosen as shade or shine | possible | `content/horno/art.js:250` |
| brick oven (h) | the door frame (251) and the handle (255) in ironL #564C46, round a door in iron #3A3330 (252) | possibly a lit frame and handle | colour chosen as shade or shine | possible | `content/horno/art.js:251` |
| flour bin (f) and dough on the bench (m) | sackD #B9A57C roll of the folded top (279); doughD seam on the lump (316) | possibly shade in a fold | colour chosen as shade or shine | possible | `content/horno/art.js:279` |
| marigold bed (b) | each brick, clay over a `cb` #9B4F30, and the coping CLAYC #C9744C paler than the wall under it | possibly shade at a brick's foot and a lit top edge | colour chosen as shade or shine | possible | `content/meridian/art.js:754` |
| marigold bed (b) | SOIL #33231A | the dark between heads | colour chosen as shade or shine | possible | `content/meridian/art.js:749` |
| marigold bed (b) and mound (✿) | a petal's deep foot and pale edge (729), and MARI_CROWN, the crown brighter than its own edge so it is not dull in the shade | the flower's own colours, their range chosen for today's light | colour chosen as shade or shine | possible | `content/meridian/art.js:716` |
| potted plant (P), Meridian's, and the pot on a casita window's sill | RIM #C97A52 (constant at 820) over POT #B4633F; the sill pot's rim #C9754A (2758) over its clay (PC, 2755) | possibly a lit top edge | colour chosen as shade or shine | possible | `content/meridian/art.js:821` |
| bakery rack frame | frameL #7C5A3A top side rails and runners (934, 938) | possibly lit tops | colour chosen as shade or shine | possible | `content/meridian/art.js:934` |
| ofrenda (prop:ofrenda) | a thin paler slab on each tier's top: #7B4BA8 on #5A2E7A (1189), #F2870F on #E2620F (1190), #7BD3F7 on #2FA5A0 (1191) | possibly lit tops | colour chosen as shade or shine | possible | `content/meridian/art.js:1189` |
| ofrenda (prop:ofrenda) | veladoras: #FFF3C0 disc and #FFC300 flame cone on each (1197-1198); copal 'lit' #E2620F (1207) | candle and ember light | shine drawn as a part | possible | `content/meridian/art.js:1197` |
| round table (T), Meridian's | RIM #C9CDD2, a disc of radius 0.055 laid in the middle of each #FFFFFF plate (constant at 1217) | possibly the shade in the plate's dip | colour chosen as shade or shine | possible | `content/meridian/art.js:1222` |
| altar table (mesa de altar) | LEG #4A2E19 legs and rails (1316-1320, constant at 1309), under a PLANK #5E3B20 | possibly the shade under the plank | colour chosen as shade or shine | possible | `content/meridian/art.js:1316` |
| desk (D), Meridian's, and the engine's copy (shapes.js:187) | SCREEN #7FB3D5 | a lit screen | shine drawn as a part | possible | `content/meridian/art.js:1472` |
| café counter (K), Meridian's | NOSE #C9CFD6 nosing over a #AAB4C0 top | possibly a lit edge | colour chosen as shade or shine | possible | `content/meridian/art.js:1500` |
| café counter (K), Meridian's | LIGHT #E0662B on the espresso machine | a lamp, on | shine drawn as a part | possible | `content/meridian/art.js:1512` |
| fridge (W), Meridian's | PLINTH #2F343A (1526); DOOR #BCC4CC on a #AEB6BE carcass (1528-1529) | shade at the floor; a value step chosen for today's light | colour chosen as shade or shine | possible | `content/meridian/art.js:1526` |
| fridge (W), Meridian's | SEAM #5A6068 | shadow in a set-back seam | shadow drawn as a part | possible | `content/meridian/art.js:1530` |
| the Caprice (6) and the car on the lift (7, 1636) | GLASS #BFD3E0 band | the sky's shine on glass | colour chosen as shade or shine | possible | `content/meridian/art.js:1598` |
| picket fence (F), Meridian's | TIP #B99464 picket points over PICK | possibly lit points | colour chosen as shade or shine | possible | `content/meridian/art.js:1695` |
| grocer's counter (I) | KICK #7A5B38 plinth, set back | possibly shade at the floor | colour chosen as shade or shine | possible | `content/meridian/art.js:1799` |
| grocer's counter (I) | JOIN #5E4527 plank joins | possibly shadow in the joins | shadow drawn as a part | possible | `content/meridian/art.js:1803` |
| grocer's scale | #E8EBEE lip over a #D3D7DC pan | possibly a lit lip | colour chosen as shade or shine | possible | `content/meridian/art.js:1808` |
| bridge (prop:bridge) | nosing #B08E5E along the top edge | possibly a lit edge | shine drawn as a part | possible | `content/meridian/art.js:1825` |
| trolley (prop:tram) | drip lip in SKIRT under the roof's overhang | possibly shade under the roof edge | colour chosen as shade or shine | possible | `content/meridian/art.js:1845` |
| trolley (prop:tram) | GLASS #D8E6F0: six lights a side (1850) and a windscreen at each end (1851), constant at 1808 | the sky's shine on glass | colour chosen as shade or shine | possible | `content/meridian/art.js:1850` |
| trolley (prop:tram) | LAMP #FFE9A8 headlamps | a lamp's light | shine drawn as a part | possible | `content/meridian/art.js:1852` |
| filing cabinet (▯) | TRAY #5A626C, the open drawer's box (constant at 1908), on a #6E7883 body | possibly the inside of the open drawer in shade | colour chosen as shade or shine | possible | `content/meridian/art.js:1913` |
| filing cabinet (▯) | FRONT #98A3AE drawer fronts on a #6E7883 body | a value step chosen for today's light | colour chosen as shade or shine | possible | `content/meridian/art.js:1916` |
| deck oven (▣) | PILOT #D0402F (1942); PLINTH #1E2126 (1935) | a lamp, on; possibly shade at the floor | colour chosen as shade or shine | possible | `content/meridian/art.js:1942` |
| bucket on the cleaning shelf | BUCKETD #B8902E rim on a #E0B45C bucket | possibly shade | colour chosen as shade or shine | possible | `content/meridian/art.js:2009` |
| tram stop (Y), its bench | LEG #6E5334 leg frames and back uprights (2047-2048, constant at 2032), under a SEAT #8A6B3F | the darker step of a painted value ladder: legs below, seat above | colour chosen as shade or shine | possible | `content/meridian/art.js:2047` |
| drafting table (A), Meridian's | FOOT #5E4830, darker than LEG #7A6040 | possibly shade at the foot | colour chosen as shade or shine | possible | `content/meridian/art.js:2086` |
| range (V), Meridian's | DOOR #5E6874 on STEEL #4A5058 (2133); opaque GLASS #1B1E22 window (2134); fascia DARK under the lip (2136); #1B1E22 burner-cap centres (2156) | a value step for today's light; the dark inside the oven; shade under the overhang; shade in a hole | colour chosen as shade or shine | possible | `content/meridian/art.js:2133` |
| range (V), Meridian's | EMBER behind the window (2135), #2E86C8 flame rings (2157), ORANGE pilot (2160) | light given off | shine drawn as a part | possible | `content/meridian/art.js:2135` |
| stock pot on the range | POTL #CCD2D8 lid over a #B9BEC4 pot | possibly a lit top | colour chosen as shade or shine | possible | `content/meridian/art.js:2162` |
| barricade (G) | LEGC #C25A1E legs and BRACE #A8481A (2190), darker than the board | possibly shade low down | colour chosen as shade or shine | possible | `content/meridian/art.js:2188` |
| dog bed (○) | DARK base disc (2211); CRUSH #6B4E7C crushed front (2216) | possibly shade at the foot and in the dip | colour chosen as shade or shine | possible | `content/meridian/art.js:2211` |
| moving carton (□) | SEAM #8A6A45 inner flaps | possibly shade in the gap between the flaps | colour chosen as shade or shine | possible | `content/meridian/art.js:2238` |
| tamale cart (ʘ) | POTL domed lid | possibly a lit top | colour chosen as shade or shine | possible | `content/meridian/art.js:2290` |
| casita window (▩) | #A9C6E0 panes, 'the two lights' | the sky reflected in the glass, across the whole pane | colour chosen as shade or shine | possible | `content/meridian/art.js:2732` |
| barbería shopfront (◫) | #7FA3C4 pane | the dim room seen through the glass | colour chosen as shade or shine | possible | `content/meridian/art.js:2776` |
| barbería shopfront (◫) | #E6EEF4 mirror | possibly a reflection | colour chosen as shade or shine | possible | `content/meridian/art.js:2778` |
| casita blank wall (▨) | #F2E0AE lamp globe | a lamp's light | shine drawn as a part | possible | `content/meridian/art.js:2818` |
| potted plant (P), the engine's | RIM #C97A52 ring (constant at 132) over a C.pot #B06A3C pot | possibly a lit top edge | colour chosen as shade or shine | possible | `engine/shapes.js:134` |
| round table (T), the engine's | WELL #C9CDD2, a disc of radius 0.05 in each #FFFFFF plate (constant at 209) | possibly the shade in the plate's dip | colour chosen as shade or shine | possible | `engine/shapes.js:225` |
| bookcase (S), the engine's | the leaning book in dim(fam,0.92) | possibly the tilted book in shade | colour chosen as shade or shine | possible | `engine/shapes.js:290` |
| fridge (W) and freezer (▉), the engine's | DOOR #BCC4CC doors on a #AEB6BE carcass (311, 314-315); the freezer's FRONT #C6D0DB drawer fronts on a #A9B6C3 carcass (762, 772) | a value step chosen for today's light: the face a step lighter than the box it hangs on | colour chosen as shade or shine | possible | `engine/shapes.js:314` |
| fridge (W) and freezer (▉), the engine's | SEAM #5A6068 between doors (316) and in each drawer gap (769) | shadow in a set-back seam | shadow drawn as a part | possible | `engine/shapes.js:316` |
| stove (V), the engine's | DOOR #4A5058, the oven door on a #3A3F46 body (357); GLASS #1B1E22, its window at a 0.55 (358) | a value step for today's light; the dark inside the oven seen through the window | colour chosen as shade or shine | possible | `engine/shapes.js:357` |
| stove (V), the engine's | EMBER #C8601E behind the oven window (359), FLAME #2E86C8 ring on the lit burner (374), PILOT #E0662B (377) | light given off by the oven, a flame and a pilot lamp | shine drawn as a part | possible | `engine/shapes.js:359` |
| stove (V), the engine's | fascia DARK #23272C under the lip | shade under the deck's overhang | colour chosen as shade or shine | possible | `engine/shapes.js:360` |
| café counter (K), the engine's | NOSE #C9CFD6 nosing over a #9AA4B0 top | possibly a lit edge | colour chosen as shade or shine | possible | `engine/shapes.js:404` |
| café counter (K), the engine's | LIGHT #E0662B on the espresso machine | an indicator lamp, on | shine drawn as a part | possible | `engine/shapes.js:417` |
| well rail (◺), the engine's | TOPC #8F6440 handrail and newel caps (479, 511) | possibly lit tops | colour chosen as shade or shine | possible | `engine/shapes.js:479` |
| agility tunnel (4) | RIB #5C86C6 wire ribs (589) and HOOP #6C93D0 mouth hoops (590), constants at 582 | possibly raised ribs and hoops catching the light | colour chosen as shade or shine | possible | `engine/shapes.js:589` |
| weave poles (5) | RAILD #5E636B feet and pole sockets (606, 608) | possibly shade at the foot | colour chosen as shade or shine | possible | `engine/shapes.js:606` |
| marigold planter (b), the engine's | LIP #CFC7B9 on a #B9B0A2 curb | possibly a lit top edge | colour chosen as shade or shine | possible | `engine/shapes.js:634` |
| marigold planter (b), the engine's | foliage mound LEAF #27492F with LEAF2 #3E7C4F | the dark under the heads | colour chosen as shade or shine | possible | `engine/shapes.js:641` |
| marigold planter (b), the engine's | crown P[k+2], paler, on each head | possibly a lit top | colour chosen as shade or shine | possible | `engine/shapes.js:647` |
| wardrobe (⎕) | cornice in C.deskTop over a C.desk carcass | possibly a lit top | colour chosen as shade or shine | possible | `engine/shapes.js:852` |
| shop that opens soon, both fronts | the thin slats on the back of the space behind the glass, shadeHex(back,-0.14) | possibly the shadow line under each slat | shadow drawn as a part | possible | `engine/engine3d.js:3002` |
| shop that opens soon, clothes | a dress form's band at the waist, 0.38 darker (3029), and a dress's at the hem, 0.24 darker | possibly the shadow in the waist and under the hem, or a belt and a trimming | shadow drawn as a part | possible | `engine/engine3d.js:3027` |
| shop that opens soon, both fronts | the leaves' glass #BFD6D8 at a 0.3; the glass front's panes #22323A at a 0.16 (3089) | possibly the sky on the glass, and the dim room seen through it | colour chosen as shade or shine | possible | `engine/engine3d.js:3062` |
| shop that opens soon, the arched front | the strips of a hood's cloth, by twos in shadeHex(awn,0.11) and shadeHex(awn,0.02) | possibly the folds of the cloth catching light, or its stripes | colour chosen as shade or shine | possible | `engine/engine3d.js:3123` |

### Drawn by the engine itself, not by a pack's parts

| thing | the part | stands for | kind | how sure | where |
|---|---|---|---|---|---|
| every person, and every robot (drawRobot, 4297): the card the 3D billboard wears (engine-drawn) | rgba(0,0,0,.2) ellipse at the feet | a contact shadow | shadow drawn as a part | certain | `engine/engine.js:4340` |
| the ground beside every solid (engine-drawn, not a part) | CONTACT SHADOW gradient baked into the ground texture (411-421) | occlusion where a wall meets the floor | shadow drawn as a part | certain | `engine/engine3d.js:406` |
| the ground under every mesh tile (engine-drawn) | THE PAD radial gradient (428-431) | a contact shadow under each object | shadow drawn as a part | certain | `engine/engine3d.js:429` |
| every wall and lintel box (engine-drawn) | side colour shadeHex(baseOf(g),-0.22) | darker sides | colour chosen as shade or shine | likely | `engine/engine3d.js:527` |
| every door (engine-drawn) | pale #FFE9A8 plane on the floor, breathing (t3Glow, 1716) | light spilling out of a door | shine drawn as a part | certain | `engine/engine3d.js:556` |
| sunken stair treads in a well (engine-drawn) | unlit riser colour t3Mix(#B4AC9C,#4E4A46) by depth | each step darker going down | colour chosen as shade or shine | certain | `engine/engine3d.js:610` |
| stairwell shaft walls (engine-drawn) | unlit ramp t3Mix(#B9AF9B,#4A443D) | light falling in at the lip | colour chosen as shade or shine | certain | `engine/engine3d.js:658` |
| window pane behind a sweet on a sill (engine-drawn sprite) | drawSillLit pane | a lit window | shine drawn as a part | likely | `engine/engine3d.js:939` |
| window sill ledge (engine-drawn sprite) | drawSillLedge: #F7F2E2 lit top, #8A7F66 underside, a shadow strip on the wall (engine/engine.js:1704-1708) | a lit top, a dark underside, a cast shadow | shadow drawn as a part | certain | `engine/engine3d.js:974` |
| the builder's drone (engine-drawn) | #FFE9A8 ring of four lit corners on its tile | its lamp's light on the ground | shine drawn as a part | certain | `engine/engine3d.js:1701` |
| the builder's drone (engine-drawn) | radial shadow plane under it | its shadow | shadow drawn as a part | certain | `engine/engine3d.js:1705` |

Left out: tests and drawings that are not the game's parts.

---

## The log

### 2026-09-08 · #134 — the picture looked blurry
- **Goal served:** the grid is never softened.
- **Measured before:** edge energy of a rendered street **2.26**.
- **Diagnosis:** every texture was sampled through a linear filter somewhere. Linear *blending* is
  what "blurry" means for a pixel grid. The mip pyramid was **not** the cause.
- **Shipped:** nearest between texels *and* between mip levels; the pyramid kept.
- **Measured after:** **2.72**.
- **Rejected — dropping the mip pyramid.** It removes the blend between levels, but the far half of
  the street then crawls as you walk. Do not try this again.
- **Rejected — mipmaps unconditionally.** A non-power-of-two texture with mipmaps renders **black**
  on a WebGL1 fallback, and every texture here is sized to its world. Mipmaps are asked for only
  under WebGL2.
- **Also found:** the live sprites lost their 36×48 shape when the device pixel ratio changed, and
  the pool resize used `40*K` where the sprites are `48*K` tall.

### 2026-09-08 · fullscreen was a second, unrelated blur
- **Measured:** **0.885** fullscreen against **2.24** windowed — same build, same content.
- **Diagnosis:** the 3D buffer kept the game's 10:8 while fullscreen gave the element the screen's
  shape, so the browser rescaled and letterboxed a 2880×2304 render.
- **Shipped:** it renders the box it is given.
- **Lesson worth keeping:** two faults with the same symptom. Fixing #134 did not fix this, and the
  owner reported it again — correctly. *A symptom is not a cause; measure in the state the person
  was actually in.*

### 2026-09-08 · the world's share of the screen, and what `fov` costs
- **Measured before:** the world was **31%** of a 390×844 phone screen.
- **The repercussion, measured BEFORE building rather than after:** `fov` is the *vertical* angle,
  so a taller box would have shown the same up-and-down and **less** left-and-right — **10.9 tiles
  of street across would have become 7.7**. The angle widens below 10:8 to hold the width.
- **Shipped:** **46%** of the screen, and more world in both directions.
- **Second fault found by doing it:** at a map corner the ground stopped and the background showed
  through. An apron in the world's floor colour now carries the city into the dark.

### 2026-09-08 · the render loop behind a panel
- **Measured:** **215 frames in six seconds**, at full device resolution, with a document covering
  the world — none of them visible to anyone.
- **Shipped:** the loop stops *drawing* behind a panel and never stops *thinking*, so nothing jumps
  when the paper goes down; anything the street said while you were reading is held and delivered.
- **Note:** the test threshold was wrong at first (`< 5` frames) because headless throttles rAF to
  about two frames per 500ms. It asks *some vs none* now.

### 2026-09-08 · the camera turn
- **Shipped:** 300ms ease-in-out, offered as a setting (`instant / quick / easy / slow` =
  0 / 150 / 300 / 520ms). `instant` is exactly the old behaviour.
- **Reasoning worth keeping:** a playtester found the old *automatic* turn confusing (#65) and the cure
  then was to make it manual. But the confusion was never that it turned — it was that the turn had
  no motion to follow, so the eye had to re-find the whole street from scratch. **A move you can
  watch is a move you can follow.**

### 2026-09-09 · #149 — a prop's empty margin was hiding people
- **Goal served:** a person can always tell where they are.
- **Measured before:** **76 pictures** across Meridian counted their see-through corners as solid.
- **Diagnosis:** every prop is a picture on a card and most of the card is empty. An empty pixel
  that still writes depth punches a hole in whatever is drawn after it — which is people. A quest
  mark beside a desk simply went missing and nothing on screen explained it.
- **Shipped:** `alphaTest` (0.25) on every baked billboard.
- **Proof used:** two renders of the HQ doorway, before and after. Three quest marks return.

### 2026-09-09 · #140 — seeming to walk on them
- **Goal served:** a person can always tell where they are.
- **Diagnosis, and the real lesson:** the near-wall rule was written as a list of *kinds* — walls,
  facades, lintels, doors, window pieces — and it measured height with `geometry.parameters.height`,
  **which a sprite does not have**. So a tree crown, a lamp or a piñata was never once considered no
  matter how much of you it covered. *A kind list cannot answer a question about height.*
- **Shipped:** `t3Top(o)` answers for a box and for a sprite alike; the rule asks about height, of
  everything with a footprint. A wall still becomes a knee-high stub; a tall **object** turns to
  glass at `T3GHOST` = 0.55, `depthWrite` off, drawn after the people.
- **Rejected — cutting a tree to a stub the way a wall is cut.** Half a tree is not a cutaway, it is
  a missing tree, and the room stops making sense.
- **Rejected — removing the hero's depth exemption.** It is the obvious fix and it is worse than the
  bug: the tree simply eats you. Shown to the owner as the middle of three panels. Drawing the glass
  *after* the people gives a pixel-identical result — 0.55·crown + 0.45·hero either way — and #22
  and #92 survive untouched.
- **Rejected — raycasting as the test.** Proven to pass clean over a knee-high desk. Silhouette
  diffing instead.
- **Watch out:** materials are shared per glyph. The glass copy is made once per PIECE and kept
  beside the solid one; edit one in place and a single tree fogs its whole row.

---

## Still open, in the order I would take them

1. **The trolley's art** — the owner asked for a more realistic trolley, though even the old one
   looked charming and realistic for 2D. The structural half of #125 shipped; this is the half that is a
   judgment about how it reads, and it wants Pili beside me.
2. **Rosa's remaining 3D notes**, chiefly her call that the world's height should stop being derived
   from the 2D tile grid — partly addressed by the screen-share change, not finished.
3. **Light.** Day/dusk/night tints exist. **Correction, 2026-09-09 (Pili, and she is right): contact
   shadows DO exist** — `engine3d.js:203–214` darkens a walkable tile that touches a solid neighbour,
   and this log said otherwise, which is the log being behind the code. What that mechanism reveals
   is sharper than the gap it filled: **a tile with no solid neighbour gets no gradient at all**, so
   an open plaza is one flat value edge to edge, and the eye reads a single flat value as absence.
   Still untouched: whether the sun should rake, and any lighting a pack can ask for.
4. **A named baseline.** Every number above was taken ad hoc. A `test/` script that renders the same
   six frames and prints the same six numbers would make "continuously improve" mean something
   arithmetic rather than something remembered.

### 2026-09-11 · the tram's wheels were never wheels — and the strobe that wasn't

- **Asked:** would raising `TRO_SPEED` 3.4 → 6.0 make a 12-segment wheel wagon-wheel? Derived answer,
  not looked at: 28.2°/frame today, 49.8° at 6.0, past the 30°/segment limit.
- **Measured instead, in the real game at 390×844, 3D, side on** — and the control came first:
  a screenshot diff with **nothing changed** read **1864 px** while the first "wheels vs no wheels"
  measurement read **1506**. The opening answer was smaller than its own noise floor. Everything
  below was taken after the control read **0**.
- **The wheel's world axle as `rotation.y` sweeps:** `(-1,0,0)` at 0°, `(-0.866,-0.5,0)` at 30°,
  `(0,-1,0)` at 90°. **A rolling wheel's axle is `(0,0,±1)`. It is never once near it.**
  `engine3d.js` set the axle correctly along Z and the very next line (`rotation.z=Math.PI/2`,
  commented *"turn it to face along the rails"*) undid it. So the per-frame `rotation.y` did not spin
  a wheel — **it tumbled a cylinder end over end.**
- **Per-frame changed pixels in the 3663-px wheel strip**, tram pinned, only the angle moving:
  **today 3.4 = 160 · today 6.0 = 204 · fixed 3.4 = 12 · fixed 6.0 = 41.** All four wheels together
  occupy **168 px**. At the shipped speed the wheel repainted itself completely, every frame.
- **Ground contact, from real vertices:** as shipped the wheel bobbed to **+0.080 tiles (2.66 CSS px)**
  twice a revolution, on a wheel **5.5 CSS px across** — half its own diameter, off the road.
  Reproduced independently by the calling session: **−0.0051 shipped, −0.0000 fixed.**
- **Shipped:** one line deleted. Guarded by a check that reads the **axle**, not a bounding box.
- **REJECTED — more segments (12 → 24).** Measured with the bug in place: **209 px/frame against
  203.** It is not an aliasing fault and more segments cannot touch it. **Do not try this again.**
- **REJECTED — scaling the visual rotation below 15°/frame.** With the real fix applied, 0.28× gave
  **39.9 against 41.0** — no measurable effect, and it decouples the wheel from the ground it rolls
  on, which is its own kind of fake.
- **The wagon-wheel effect is not a risk here at any speed under discussion.** A 12-gon 5.5 px across
  has a circular silhouette; six consecutive frames at 6.0 with the fix are identical discs.
- **Watch out — the guard could not see the wheels.** The old check read
  `Box3.setFromObject(T3.tram).min.y`: **0.0000 with four wheels, 0.0000 with all four deleted**,
  because the skirt satisfies it. Ninth guard in this repo to read a proxy for the thing.
- **Not done, logged:** `TRO_SPEED` stays 3.4 for now. Chema signs 6.0 and widens the readability
  ceiling to ~7.9 tiles/s (the 3D window on that row is **9.9 tiles**, not the 10.4 in circulation —
  that number was CSS width ÷ TS and conflated CSS with world). **The wheel ships alone first**, so
  that whatever anyone thinks of 6.0 afterwards, they are judging a tram with wheels on it.
- **Also logged, not proposed:** the tram goes full speed → zero **in one frame at any speed**, and
  the only sign it stopped is a red lamp drawn in **2D only** — `t3Trolley` has no hold state. At 6.0
  the look-ahead gives 433 ms and a 2-tile brake ramp needs 333 ms, so a ramp fits.

### 2026-09-14 · the skulls, measured in all four cameras — and the front camera renders zero

- **Goal served:** a person can always tell what is there. The owner, five reports: the sugar skulls
  on the sills cannot be found without an arrow.
- **Conditions:** #vp 528×423 CSS @ dpr2 (1056×846 device; his frame is 1172), season `muertos`
  forced on, clock pinned 22:00 so every night branch fires, Date.now/performance.now frozen,
  hero at st (5,2). **Control — render twice, change nothing — 0 changed pixels in all four
  cameras, every run.** Method: a thing's pixels are the pixels that change when its ONE painter
  is a no-op. Luminance Rec.709 on sRGB bytes.
- **Measured before, per skull:** front **0 px**. top 192–241 px, ΔL vs wall +44…+53, Weber
  0.39–0.50. iso 176–239 px, ΔL +45…+71, Weber 0.36–0.68. 3d **66–193 px** (16×5 device px far,
  25×9 near), ΔL +106…+139, Weber 1.45–3.04. On screen the flat buffers upscale ×2.72, so
  top/iso give ≈520–660 screen px a skull and 3D gives 66–193.
- **Diagnosis 1 — FRONT DRAWS THEM AND PAINTS OVER THEM.** `drawSillBox` is called 8 times a
  frame and delivers 0 px of sweet, 0 of ledge, 0 of pane, at five positions tested. The fiesta
  is drawn in the ground pass (`engine.js:1946`), the facade's own tile art runs later in the
  row-sorted depth pass (`engine.js:1976`). Suppress `TILEDRAW` for those tiles and the whole
  assembly appears: 992 / 1624 / 1281 px. Only props on SOLID tiles are affected, which is why
  the papel picado never had this and the sills always did.
- **Diagnosis 2 — 3D: the pane is three-quarters swallowed by its own wall.** A three.js Sprite is
  a quad at ONE view-space depth — its anchor's. The anchor is the pane's bottom
  (`engine3d.js:570`, `center.set(0.5,0.02)`) at `p.y+1.03` (`:572`), so every pixel above it is
  drawn at the bottom's depth and the nearer wall wins. 21 projected px tall, 5 arrive. The ledge
  already carries the cure at `p.y+1.08` (`:605`) — which is exactly why the ledge reads.
- **Measured after (not shipped — advisory run, crew mode off):** front 0 → **1006 px**, ΔL +106,
  by replaying the sill box after the facade art. 3d 396 → **1743 px (4.4×)** with pane and ledge
  moved out together +0.09; sweep 0/0.03/0.06/0.09/0.12/0.18/0.25 = 396/832/1301/1743/2066/2112/2083.
- **Recommendation — OCCLUSION, front camera first.** Both are engine RULES: (a) a prop on a solid
  tile joins that tile's row in the depth queue — the slot and its comment already exist at
  `engine.js:1953`; (b) a wall-hung billboard's offset is a function of its own height and the
  camera's pitch, not a constant tuned for one sprite.
- **REJECTED — light.** Measured at 12:00 against 22:00: pixel counts 1057/1066 top, 825/856 iso,
  396/396 3d. **The night wash changes no pixel count anywhere.** It costs top 31% of contrast
  (Weber 0.78 vs 1.13), costs iso nothing, and in 3D it slightly HELPS (1.10 vs 1.05) because the
  sill sprites are never added to `T3.tintables` (zero `tintables.push` in engine3d.js:549–611),
  so the sweet keeps full value while the wall is dimmed by `engine3d.js:834`. Do not chase light.
- **REJECTED — value / the sweet's palette.** It already measures L 158–184 against walls at
  46–127, the largest value separation in the frame; headroom to pure white is ≤ +70 L on a shape
  that is 66 device pixels. This would be the fifth fix of the same kind (POSTMORTEM §1).
  **One exception, logged not proposed: ISO is a genuine value fault** — Weber 0.11, Michelson
  0.054, day and night. Second job.
- **REJECTED — "the ledge is eating the sweet".** Plausible, and false: 396 px with the ledge,
  396 with `drawSillLedge` blanked. Identical. Do not spend time on it again.
- **Watch out — `engine/engine.js:1115` is DEAD CODE.** Four functions are declared twice
  (`drawOfrenda` 1081/1185, `fiestaProps` 1095/1199, `drawPapelRow` 1096/1200, `drawSillLit`
  1115/1219), byte-identical, on a clean `main`. Planted both ways in a lab outside the repo:
  magenta in the first copy → 0 px anywhere; magenta in the second → 160 in the bake, 600 on the
  street. `drawSillLit` is the fifth attempt's own function. A sixth attempt that edits 1115 will
  watch the street not change.
- **Watch out — the guard bought for the word "hidden" reads one camera and the wrong object.**
  `test/smoke.js` (grep `camSet('3d')` near the sill block, and `stone < 3`) counts the LEDGE's
  stone pixels in 3D only. In the front camera the ledge is at zero too and nothing asks.

### 2026-09-14 · the skulls, shipped: the front camera draws them after the wall, and the 3D pane stands proud

- **Shipped (mq-v159), the same day as the measurement above.** (a) **Front:** `fiestaDraw2D` takes a
  `defer` and hands every prop standing on a SOLID tile to the caller's depth queue at `y+0.05` — the
  slot decor already used — instead of painting it in the ground pass; the sill box, the ofrenda on a
  table and a free calaverita on a solid tile all go through it, a prop on the floor paints exactly as
  before. (b) **3D:** `SILL_PROUD=0.09` on the pane and the ledge together, the ledge keeping its 0.05.
  (c) The dead first copies of `drawOfrenda`/`fiestaProps`/`drawPapelRow`/`drawSillLit` are deleted.
- **Measured, front camera, hero at st (5,2), clocks frozen, control 0 px:** blanking `drawSillBox`
  changes **0 px before → 3,864 px after** (640×512 buffer). The suite asks the same question now
  (`test/smoke.js`, grep `frontSill`): the first draft of that check did not freeze the clocks, read
  703 px of tram-and-petal noise, and would have passed on a frame with no sill in it.
- **Not measured today:** the 3D count after +0.09 in the suite (Chema's 1743 stands as his number);
  whether the proud pane collides with a person on the pavement (it sits 0.12 into the pavement tile
  at window height; nobody has stood there and looked). **Not done:** Pili's socket redraw (the flat
  cameras' legibility) — the next fix, if the owner still wants one after this.

### 2026-09-21 · the `mesh` view: shapes from parts, and the first three — the bed, the pot, the shelf

- **The ask:** he still saw squares rather than polygon shapes, thought a skill had been logged,
  and asked to try it properly at last. The skill existed (how-its-made, which says *model* as well
  as draw); the seam did not. `engine3d.js` built the whole world from `BoxGeometry`, `PlaneGeometry`
  and `Sprite` — 24 boxes, 9 planes, 1 cylinder, 1 torus, counted — so a pack had exactly two answers
  to "what shape is this": a box wearing a picture, or a picture standing up.
- **Shipped (mq-v178): a SEAM, by the standing goal's own test.** `TILEART[g].mesh` (or the flat
  `TILEART_MESH[g]`) answers with a LIST OF PRIMITIVES — `box · sph · cyl · cone` — each with a place,
  a size, a colour and an optional turn or lean, in tile units, y up from the floor. The engine
  (`t3MeshOf`) merges a tile's parts into ONE mesh with vertex colours and one Lambert material, so a
  bed of six marigolds is one draw call; the material joins `tintables`, so the time of day reaches
  it like a texture. `t3MeshTile` is asked before wall, box or billboard, for SOLID tiles and for
  `stand` tiles both. A pack that says nothing gets what it always got: **the town's suite is green
  and its known-flat list is byte-for-byte what it was.** Rotation order is YXZ so a part can lean
  and the whole thing can still be turned to face the room (the shelf faces its first open side).
- **The three, in the pack** (`content/meridian/art.js`, BEAUTIFY, SECOND SITTING): the raised bed
  (curb walls only where the run ends, a cylinder lip along each, soil, six pom-pom heads on stems with
  the crown sphere upper-left, four flattened leaf spheres); the potted plant (a tapered pot, a rim,
  soil, five leaf masses turned per tile — twenty of them were one picture); the shelf (two uprights,
  a back, four boards with depth, and on them the same runs of spines, the leaning one, the stack and
  the carton the side art paints, as boxes you can see between).
- **Measured, default camera, hero at the sheet's spots, the harness reading `renderer.info` and
  counting `userData` in the scene.** Draw calls went DOWN everywhere a mesh replaced boxes or
  sprites, triangles went up by amounts a phone does not notice:

  | world | calls before → after | triangles before → after | mesh / flat / box after |
  |---|---|---|---|
  | pk | 76 → 61 | 162 → 5,904 | 7 / 7 / 0 |
  | me | 183 → 153 | 366 → 2,022 | 9 / 0 / 12 |
  | no | 292 → 282 | 584 → 1,694 | 4 / 0 / 7 |
  | hq | 466 → 466 | 932 → 1,490 | 1 / 0 / 5 |
  | ta | 235 → 215 | 470 → 1,574 | 6 / 3 / 8 |
  | st | 393 → 383 | 786 → 4,242 | 4 / 9 / 0 |

  **And then the screenshot** (`docs/mocks/2026-09-21-contact-sheet/after-second-sitting/`): the beds
  are beds with a lip you can see round, the pot is a pot, the shelves have insides.
- **The audit did its job first.** `test/engine.smoke.js` #39 went red the moment the art landed —
  *"P" is no longer flat in 3D — take it off this game's row* — and `P` came off Meridian's row. The
  list shrank because the guard said so, which is what it is for.
- **A rule in this log just changed, and is reported rather than absorbed:** sentence 2 of the
  standing goal — *"Billboards are for round, leggy, organic things; boxes are for things with
  corners (Pili's rule)"* — had two shapes because the engine had two. It has three now: **a mesh
  from parts for anything with a form** — round things included. Billboards remain right for leggy
  things (agility poles, a trolley sign) and for the tree's crown, which is the best prop in the game
  and was not touched. `docs/IDEAS.md`'s 2026-09 note that realism here comes from *"value structure
  and standing geometry, not from polygon count"* still holds: these are ten-segment primitives with
  flat colour, standing geometry by construction, and nothing here imports an organic mesh.
- **Not measured today:** frame time on a phone (the harness is headless); the seam's cost at a
  hundred meshes in one world — the shelf is 24 parts and the market has seven. **Not done:** the
  iso camera still draws every one of these as a coloured block (`docs/BEAUTIFY.md` row 5); the
  tree's trunk is a box and its crown a picture, by choice; the crates and counters stay textured
  boxes, which is what they are.

### 2026-09-21 · five more shapes: grass, the cone, the doghouse, the tree with its dress, the altar — and the marigolds back

- **The ask:** the grass, the cones, the dog house and the altar; the marigolds now missing from
  the bushes; and the tree with its decor — after playing the `mesh` view for
  ten minutes. Same seam, same builder; two small additions to the engine: a `torus` primitive (an
  arch is a torus with an arc) and a hook in the season-prop pass so a prop asked for BY KIND —
  `"prop:ofrenda"` — goes through the same table as a glyph. `mq-v179`.
- **What each is made of** (`content/meridian/art.js`, BEAUTIFY, THIRD SITTING): grass is blades from
  one root, cones leaning outward, the ones toward the light longer and paler, one gone to straw — the
  tile is `stand` now, so the 3D camera asks for the shape and the front and iso cameras keep their
  paint; the cone is a moulded base, a cone and a band that is a slice of the same cone in white;
  the doghouse is a shed — body, two roof slabs meeting at a ridge, an arched door, the bone — facing
  its first open side; the tree is a tapering trunk with two branches, six leaf masses, blossoms on
  the outside of the crown in the season's bloom colour, and in season the dress from `canopyDress`'s
  recipe in parts: a garland across the front, three papel streamers hanging below, one lantern; the
  ofrenda is the 2D drawing's parts built — cloth, tier, an arch of marigolds, three candles with
  flames, the empty frame, pan de muerto, a calaverita, two cups, cut paper along the front. The bed's
  marigolds went from six heads at r 0.075–0.10 to eight at r 0.11–0.15 with buds: **a scatter of dots
  became a mound**, which is the difference the owner saw on a phone.
- **Two things the lit shading taught.** A sprite is never shaded; a mesh is. The tree's and the
  grass's greens copied from the sprites came out a step too dark in daylight and were lifted once,
  by eye, after the first frame — the rule is *a lit mesh takes paler paint than the picture it
  replaces*. And the hero standing behind a mesh crown is occluded by it, where the sprite crown was
  a picture at one depth; nothing hides the player yet — noted, not fixed (the wall stub and the glass
  are the precedents, `docs/3D-LOG.md` 2026-09-09).
- **Measured, default camera, `renderer.info` and `userData` counted, eight frames** (in
  `docs/mocks/2026-09-21-contact-sheet/after-third-sitting/`):

  | frame | calls | triangles | mesh / flat / box |
  |---|---|---|---|
  | pk, the sheet's spot | 65 | 11,662 | 17 / 3 / 0 |
  | pk, beside the doghouse | 75 | 16,508 | 17 / 3 / 0 |
  | st, beside a tree | 499 | 7,824 | 12 / 3 / 0 |
  | li, beside the cone | 245 | 2,010 | 6 / 0 / 4 |
  | pk, the altar, Día de Muertos on | 108 | 20,544 | 18 / 3 / 0 |
  | st, the dressed tree, season on | 565 | 9,192 | 12 / 3 / 0 |

  Against the previous sitting's park frame (61 calls, 5,904 triangles): four more calls for the
  grass tufts now standing, twice the triangles for eight meshes more. The three `flat` left in the
  park are the agility gear, which is leggy and stays a billboard on purpose.
- **The audit did its job first, three times:** `9`, `C` and `J` named red the moment the shapes
  landed, and came off Meridian's row. The crown guard (*"a pack declared what its tree looks like
  and the engine drew its own anyway"*) went red too, because it looks for a crown texture and a
  mesh tree has none; it accepts a mesh tree now, and the crown path is still walked by the town's
  run of the same file, where no mesh is declared.
- **Known-flat in Meridian after tonight:** `3 4 5 7 A W X Y` — the agility gear, the car lift, the
  drafting table, the fridge, the site sign, the trolley stop. The town's list is untouched.
- **Not done:** the ofrenda shows only in season (Día de Muertos, 10/18–11/3, or the Settings pick);
  the hero behind a crown; the iso camera still draws every one of these as a block.

### 2026-09-21 · the second try on the marigolds and the dress; tables; poles; the altar in detail; the cone's base

- **The ask:** another try at the marigolds and the decor, the tables too, the poles that carry the
  papel picado, and more detail on the altar; the cone looked better but still painted over the
  tiles. `mq-v180`.
- **A marigold is not a ball.** Eight spheres read as eight balls from a phone. A cempasúchil is a
  pom-pom of ruffled petals: `meshMarigold` builds a core wider than tall, nine lobes round its upper
  half — the lit side in the crown colour, the shaded side in the undercut — a crown sphere where the
  key lands, and the green calyx cup it sits in. One helper, so the bed, the tree's garland and the
  altar's arch grow the same flower. The bed's stems carry leaves in pairs, which is how the plant
  carries them. **The cost is triangles:** the park went from 11,662 to 33,502 and the frame beside the
  three beds to 52,908; the altar frame is 81,464. Trivial for WebGL on a phone, and the draw calls did
  not move (65, 75, 111) — one mesh per tile is still one mesh per tile.
- **The dress reads as decorated now, not repainted:** `meshPapel` strings a line between two points
  and hangs paper flags from it, so the tree wears a string of flags across the front of its crown and
  one down the side (the turn shows it), a chain of seven ruffled marigolds slung under the flags,
  three streamers hanging well below the crown with a scalloped hem in a second colour, and one
  calaverita lantern with eyes and a flower on its brow.
- **A string hangs from something at its own height — a RULE, in the engine.** The swag pass skipped
  the pole for any SOLID end, so the park's strings hung in the air above a knee-high fence. Tall now
  means kind wall/facade/tree or lift ≥ 9; anything else gets a pole — a cylinder with a ball cap.
  The town has swags and gets the same rule; its suites are green.
- **The tables** are round tables built as made: pedestal on a foot, the top, a check of red squares
  clipped to the circle for the gingham, two plates, two chairs facing each other with a seat, a back
  and four legs. La Cocina from the default camera: 203 calls, 6 meshes, 15 boxes (the counters).
- **The altar** has three tiers as an ofrenda is built, an arch of nine ruffled marigolds with cut
  paper across it and legs to the ground, seven veladoras in glass, three calaveritas, two pan de
  muerto, oranges, a glass of water, salt in a dish, copal lit in its burner with smoke, the empty
  frame at the top, cut paper across each tier's front, and a path of loose petals on the ground —
  the way is shown.
- **The cone's base** was dark orange and 0.34 wide: from above it read as paint on the tile. It is
  black rubber, 0.30, with the moulded step the cone stands on — a thing on the tile.
- **Not done:** the hero behind a mesh crown is still hidden by it; the iso camera; the marigold
  helper is nine lobes per head and the park has 64 heads, which is where triangles went — a cheaper
  head for distant beds is the next optimisation if a phone ever stutters, and none has been measured.


### 2026-09-21 · crew iteration 11: the marigold by a botanist, fourteen shapes by two builders, Pili's direction — and the lid

*The method these five sittings arrived at — the seam, the ten steps, what the marigold taught — is one
file now: `.claude/skills/shapes/SKILL.md` (the owner asked the same day whether the way to rebuild this
polygon update for all of these, and what the marigolds taught, had been logged). Merged as #224.*

- **The ask:** everything good except the marigolds; a crew pass to fix as much as it could, with a
  flora expert on the marigolds so they are realistic — computers, rails, fences, coffee machines,
  the fridge, the bridge, petals, the trolley, desks, fruit stands, car lifts, tires, the car and
  tool boxes — and the mural done as well. `mq-v182`. Run
  `docs/runs/2026-09-21-claude-d8e4.md`.
- **The lid (Pili).** An engine box wears its TOP-DOWN drawing on its lid (`t3BoxMats` → `t3BakeGlyph(g,true,…)`)
  and takes its height from the tallest ink in the side drawing. That is why the café counter's cups
  lay face-up on the counter top the size of chairs, and why four of the owner's fourteen looked wrong
  at once. A mesh deletes the lid. **The light** is one ambient 0.66 and one sun 0.42: a Lambert face
  comes out top 1.00 / east 0.88 / south 0.78 / west-north 0.66, so a value difference must be PAINTED
  into the parts (plan Δ50 to land Δ40 after `tc()`), and a sphere under r 0.12 reads as a hexagon.
- **A marigold is a stack of whorls, not a ball (la botánica).** Florets with their base on the
  receptacle and their tips lifted by whorl read as a marigold at the first crop; three tries of "a
  bigger ball" had not. Hue is decided per plant at sowing, value per whorl by growth, the turn per
  head by the seed — each at its own step. Twelve heads a bed, packed to touch; foliage near-black
  UNDER the heads. **And the bed's seed `(x*7+y*13)%7` was constant along a row**: three beds in a
  row were one bed pressed three times, in every frame the owner had seen. `(x*5+y*3)%7` now. Cost:
  the park frame 52,908 → ~153,000 triangles, draw calls unchanged.
- **The pad — a RULE, in the engine.** The ground bake darkens a tile from its solid neighbours and
  never a solid tile's own floor, so every mesh object stood on a bright square. A mesh tile now
  darkens the ground under it (a radial pad in the bake). Both games, same rule.
- **Seven shapes in the garage and the offices (el taller):** a desk with its monitor, keyboard and
  chair, facing the room the drawing faces (`meshFacing`); the café counter run-aware with the machine
  once, at the run's `(x+y)%3===2` tile; the fridge with its handle; the tool chest on casters; three
  tires as tori; the Caprice a tile and a half long; the two-post lift with a blue customer's car up
  on it (the drawing's hex, not the Caprice — the brief was wrong). `6` and `0` were never boxes but
  sprites the Taller's ribbon lays at district two, which the flat audit, walking at chapter zero,
  never counts: measured, the apron at `ch:2` reads `flat:3` without the meshes and `flat:1` with.
- **Four shapes in the street and the park (la calle):** the picket fence as one post a tile, two rails
  through the tile edges on the yard side, four pickets off one jig on the street side, a corner at the
  corner post, a run ending at its post, and the run by the same GLYPH — the barricade beside the crew
  pen is kind `fence` too, and the kind is what stood the engine's panels at 90° in mid-air there. The
  crate: four proud corner posts, three slats a side, a rim, and ONE kind of produce a crate (tomatoes
  mounded and spilling the front row; chiles lying; hands of bananas). The counter: one carcase the
  length of the run, plank joins on the world grid, end panels only at the ends, the scale once at the
  head. The rail round the well: a glazier's frame minus the glass — a pane drawn as a pale sheet was
  a bathtub wall that hid the flight. In season, a crest of petals along the fence's foot within three
  tiles of the bridge (`meshPetalCrest`: a dark under and flat petals standing a hair proud).
- **`tc()` tints every mesh part with no opt-out** — the persona rule that a tint must not touch
  identity colours is false in the mesh path. Recorded, not changed.
- **The engine half, built the same sitting from the smith's parts lists
  (`docs/mocks/2026-09-21-contact-sheet/crew-11/calle/`; frames under `…/crew-11/engine/`):**
  - **The bridge.** `^` is neither SOLID nor `stand` and the bridge branch `continue`s before the
    hook, so the seam lives inside the branch, after the deck and the rails: `tileView("prop:bridge","mesh")`
    gets `{x,y,ew,cam,slp,h,edges,pet}` and its parts are laid at the deck's own height and slope —
    ADD, never replace; `test/smoke.js` still reads four decks, the rails and the camber. The pack
    answers with a stringer beam along the bottom of each open side, a nosing worn pale along the top
    edge, and in season the crest inside the rail line.
  - **A drift banks against what stands beside it — a RULE, in `petalSpill`.** By distance alone the
    spill was a circular stain round the deck. Twice the count with a SOLID neighbour, four tenths in
    the open (all four neighbours walkable); the count is in the bake's key so the cache stays honest.
    Both games; `test/smoke.js`'s spill counts hold (the water beside the deck has the deck as a
    neighbour and is unchanged).
  - **Glass.** `t3MeshOf` is at file scope now (it was a closure inside the world builder) and a part
    with `a:` under 1 goes to a second mesh — transparent, no depth write — hung as a CHILD of the
    tile's mesh, so everything that walks the group still sees one object per tile. The rail round the
    well has its pane back at 0.45: the flight shows through it, and the frame says where the edge is.
  - **The trolley's body is the pack's.** `tileView("prop:tram","mesh")` gets `{len,h,fl,cab}`; the
    engine keeps the four WHEELS (it spins them) and the DRIVER (he changes ends) and adds the body
    mesh beside them, flipping its `scale.x` with `TRO.dir` each frame so the pole leans back
    against the travel whichever way it goes. Rigo's paint rule (a dark skirt and panel to the waist,
    a light band round the windows), a roof that overhangs with a drip lip, a clerestory, the pole,
    headlamps, a bell, fenders, grab rails on the open platforms. **The wheel guard fires at four now,
    not two** — planted first in a copy outside the repo with one axle's pair deleted: *"the trolley
    has 2 wheels — a tram that rolls down a street has wheels you can see"*, exit 1.

### 2026-09-24 · #241 — "The barbería on Calle Dos looks like somebody's house"

- **The ask** (the issue's own *Done when*): standing on the pavement at phone size, it reads as a
  barbershop and not as a house, in the top, front and 3D cameras; its door still opens into Naye's
  shop; the houses beside it unchanged.
- **What was made — `◫`, EL ESCAPARATE, in the order a barber fits out a front room.** The house
  first and untouched (`casaBase`, `casaShell`: it IS the same small house). Then the window knocked
  wider into one pane, with the chair's back and the mirror inside where the street can see them; a
  striped canvas awning over each window with a blue valance; and one pole on a wall bracket, standing
  0.15 off the wall, carried by whichever tile has the door as its east neighbour. The awning is the
  outline change that reads first; the pole is the one that says *which* trade.
- **What it cost:** about 60 parts on the pole's tile and 45 on the other, one mesh per tile as
  before; no draw calls added. No phone measured.
- **What it taught.** An outside agent's round (#244, closed) put two thin poles and bluer glass on an unchanged
  outline, then fixed the count of poles by turning one window back into a house. The outline was the
  whole job, and the fix for "two" is to ask the street which tile is beside the door, not to take a
  tile away.
- **A guard measured a stand-in, and the awning found it.** `test/smoke.js` (10), the sweet's pane,
  counted anything wide and proud between 12% and 92% of the wall as a buried sill. It now counts a
  part only where it stands between the pane and the camera: the pane's top edge and the camera's
  pitch are read off the scene, like the pane's depth already was. Four plants outside the repository
  stay red; `docs/REGRESSION.md` row 31. The awning's valance was raised 0.02 to clear that sightline.
- **Not done:** the iso camera still draws `◫` as a coloured slab (an engine limit #241 names). The
  flat cameras cannot centre the building — it is the last three tiles of the row — so there the
  corner buttons cover part of it; the awnings still read between them.
- Frames: `docs/mocks/2026-09-24-barberia/`.

### 2026-09-30 · #271 — the builder's drone: a thing in the air, and the ground under it

- **The drone is a billboard in the actor pool**, painted by the same `drawDrone` the flat cameras
  call, with depth testing off and drawn last (`renderOrder` 2000). It is in the air and it is what
  you steer, so it takes #22's rule — never hidden. While it flies, the hero is no longer the one you
  steer and stands behind walls like everyone else; with the drone down he is exactly as before.
- **Rejected: a drone with nothing on the ground.** Over a storefront row it read as a sticker on the
  facade behind it (frame, 2026-09-30). What fixed it: the lamp's four lit corners on its tile and a
  small contact shadow under it — two flat planes kept in the SCENE, not the group, because the group
  is rebuilt with every world. The corners sit on the tile's real top (`t3TileTop`: the floor, a
  tread, or `t3Top` of the tallest thing built on it).
- **The camera, the wall cutaway and the tram's see-through follow `focusXY()` / `focusTile()`,**
  which are the hero's own `fx,fy` / `px,py` whenever the drone is down — the reason both games draw
  exactly what they drew with the builder off.
- **Measured:** the drone covers 2–4% of the middle of its tile in 3D; the hero covers 43–63% of his,
  depending on the tile. Frames: the session scratchpad (`shots/after-*`), not committed.
- **Not measured:** the corners over a tall, thin mesh tile — `t3Top` is right for a box, and nobody
  has flown the drone over the jacaranda yet.

### 2026-10-03 · #317 — what the 3D scene costs, measured headless as a stand-in for a phone

- **The ask:** a number on record before the costlier lanes land, and the same measure after each.
- **Made:** `test/scenecost.js`. Headless Chromium at 390×844, device scale factor 3, touch; the whole
  city raised; the season pinned (`--season`, year-round by default, so two dates measure one city).
  For every world: draw calls and triangles in one frame (`renderer.info`, hero on the walkable tile
  nearest the middle, first camera stop), triangles in the whole scene from that spot (every
  triangle whose object and parents are visible — the cutaway's hidden walls are not counted),
  `t3Build` timed where `draw3d` calls it, and 120 frames of `draw3d` each followed by a one-pixel
  read so the frame is finished — at this machine's speed, then with the page's processor slowed ×4
  (`Emulation.setCPUThrottlingRate`; the slow-down is measured on a fixed piece of script unslowed and
  then slowed, back to back, just before the slowed pass). A frame counts only when two things hold:
  its read proves the 3D context lives (the pixel is seeded with alpha 0, and a live read of this
  canvas returns 255), and the renderer's draw-call count for that frame, read after the timed span,
  proves the renderer sent it — a skipped draw leaves the last frame in the buffer, so the read alone
  returns 255 off a frame that never happened. Its first printed line says it is a stand-in, not a phone.
- **What a stand-in is not.** There is no GPU here: WebGL is SwiftShader, software, in the browser's
  GPU process, and the ×4 does not reach it. So *frame* is mostly a CPU rasterising a 996×1164
  antialiased buffer; *script* (`draw3d` alone, before the wait for pixels) is the part the ×4 does
  slow. A phone has a GPU and a slower everything else. Compare runs with each other, never with a phone.
- **Figures, year-round, mq-v229** (the last of three runs that hour; times in ms):

  | world | calls | triangles in view | whole scene | build ×1 → ×4 | script ×1 → ×4 | frame ×1 median / p95 |
  |---|---|---|---|---|---|---|
  | hq | 451 | 2,866 | 3,826 | 26 → 104 | 3.2 → 14.8 | 53 / 74 |
  | f2 | 184 | 1,136 | 4,804 | 31 → 94 | 2.2 → 10.1 | 35 / 50 |
  | st | 366 | 65,606 | 86,190 | 171 → 609 | 2.2 → 9.8 | 83 / 108 |
  | ex | 151 | 28,978 | 43,364 | 72 → 272 | 2.2 → 9.9 | 72 / 94 |
  | lo | 215 | 2,282 | 3,800 | 13 → 45 | 1.3 → 6.6 | 38 / 50 |
  | me | 173 | 19,528 | 27,248 | 69 → 167 | 2.0 → 9.0 | 49 / 64 |
  | lc | 170 | 6,974 | 12,476 | 40 → 124 | 1.4 → 6.0 | 40 / 58 |
  | ta | 169 | 4,802 | 7,736 | 30 → 66 | 1.6 → 7.7 | 39 / 48 |
  | pa | 179 | 8,532 | 12,426 | 24 → 78 | 1.9 → 8.2 | 42 / 53 |
  | li | 179 | 5,980 | 8,302 | 28 → 69 | 1.5 → 7.2 | 44 / 65 |
  | no | 219 | 2,478 | 5,434 | 13 → 67 | 1.4 → 7.4 | 37 / 45 |
  | pk | 41 | 105,522 | 172,242 | 290 → 1,006 | 1.1 → 4.4 | 89 / 113 |
  | casa-w | 205 | 2,576 | 2,588 | 7 → 30 | 1.4 → 6.9 | 39 / 57 |
  | caseta | 160 | 586 | 586 | 3 → 14 | 1.1 → 5.8 | 29 / 35 |
  | barberia | 206 | 2,320 | 2,332 | 6 → 53 | 1.4 → 6.6 | 40 / 67 |

  **Día de Muertos** (`--season muertos`, same hour), whole scene: st 119,754, ex 85,226, pk 219,142,
  casa-w 18,632 (seven times its year-round); pk 121,842 in view; builds ×4 st 830, pk 912; script ×4
  hq 17.3 with 471 calls.
- **What they say** — each one relative, a world against a world or a season against the year, at the
  same slow-down; none of it is a phone's frame rate. (1) The page's per-frame work follows **draw
  calls far more than triangles**: hq, 451 calls and 2,866 triangles, costs about ×3.4 the park's
  script a frame (14.8 against 4.4 ms at ×4); the park has 41 calls and 105,522 triangles. In season hq
  gains 20 calls (451 → 471) and its script at ×4 read 17.3 against 14.8 — one run each, inside the
  run-to-run spread below, so a direction and not a size. (2) **The hitch is the build**: the first walk into the park
  or Calle Principal at ×4 holds 0.6–1.0 s of building, then 0.4–0.9 s of first frame here (kept
  afterwards, `T3CACHE`; the first frame is mostly the software upload). The figures in the comment
  above `T3CACHE` in `engine/engine3d.js` — 1.4 to 18.4 ms a world, 111 ms for all fifteen — are no
  longer what a build costs: all fifteen take 0.82–0.85 s at ×1 here (a different harness and a
  bigger city, so a trend, not a like-for-like). Recorded, not changed: this lane changes no engine.
  (3) Triangles are the GPU's cost, which this cannot see; the park carries the most by far.
- **How much to trust a time.** A shared four-core machine with other builders running: load 2.7 to
  9.9 across the runs that gave figures, printed at the start and end of each. Calls and triangles
  repeat exactly run to run (except a person walking into view: pa 178 or 179, li 179 or 180). Over
  three year-round runs the script medians at ×4 moved within a third (most under 15%); builds at ×4
  as much as ×2.4 (me 163 to 384); frames at ×4 most of all (pk median 113 to 240).
- **A crash, not explained.** The first `--season muertos` run died before printing a world (*Target
  page, context or browser has been closed*); the next two completed. The script now prints each world
  as it is measured; when the page crashes, the page closes or the whole browser goes away it says which
  of the three and the world it was drawing, and any other break names that world in its FAIL line.
- **Not a CI step:** about 5 min year-round, 6–7 min in season, where the whole CI job is 3 min 47 s;
  and it asserts no budget, so in CI it would print times that move with the neighbours into a log
  nobody reads. The script prints how long it took and decides nothing from it.
- **Red, not a number** — each planted in a copy outside the repository: the 3D library missing; a
  shell that declines 3D; a world whose scene draws nothing; a world that never reaches the renderer;
  a world that stops drawing part-way through its frames; every world served from the cache; the
  slow-down not sent; the page crashing mid-run; a world list that matches nothing; fewer than 120
  frames. After review, three more, all in the park as the last world measured. Two would otherwise
  have ended green: the 3D context lost at a frame part-way through (`forceContextLoss`); the
  browser's GPU process crashed (`Browser.crashGpuProcess`). The third, the whole browser killed
  (`Browser.crash`), was already red and named no world; it now names the park. The GPU-process crash
  was caught by the seeded pixel alone: at the frame that went red, `isContextLost()` was still false
  and no `webglcontextlost` event had arrived (a probe in a copy, Chromium 141). After the recheck, one
  more: from frame 52 of the park at ×4, `renderer.render` made a no-op while `draw3d` still said it
  drew — what a "don't redraw when nothing moved" saving would do. The pixel read went on returning 255
  off the frame before, the park's ×4 frame median read 1.3 ms and the run was green; with the
  draw-call count read after each timed frame it is red at frame 52 (*the renderer sent nothing*).
  Today's engine cannot reach it — `draw3d` calls the renderer on every path that says it drew — so no
  figure above is touched; what it corrected was the claim that the read proved a frame drew. With
  the count in place, all fifteen worlds at both speeds are green (6 min 17 s, measured ×3.7), so it
  adds no false red; and the slow-down not sent, planted again against the rewritten speed check
  (rate 1 where the slowed rate belongs), is still red with its sentence (×0.99, exit 1).
- **Rejected:** counting rAF frames (headless throttles rAF — this log's own table); timing `draw3d`
  without the pixel read (that times the asking, not the drawing).
- **Open:** a real phone's reading, and which slow-down stands for a mid phone (#317's question) —
  and with it whether hq's script at that slow-down sits under or over a 60-frames-a-second frame
  (16.7 ms): on this instrument, run to run, 14.8 to 16.0 year-round and 17.3 in season are one reading;
  camera stops other than the first; the town. *Still open* 4, the named baseline, is half done: the
  numbers are named, the frames are not looked at.

### 2026-10-03 · the agility course: a winged hurdle, a full tunnel, six weave poles — and the dog goes over, through and between

- **The ask.** Owner, 2026-09-29: fix the dog agility course too, shaped and beautified; and
  2026-10-03: place it, and above all keep the full tunnel offered before — a pet goes through it and the player
  cannot fit. The plan it was built to: real gear as shared library shapes, each
  piece turned to the line the dog runs (keeping the one straight run the map already lays), the dog hops the bar,
  goes through the tunnel and weaves the poles, and Meridian takes the three shapes.
- **What it was.** Three billboards that turned with the camera (`engine3d.js`, the walkable-cutout branch), a dog that
  ran the course on the ground — along the bar, over a picture of an arch, straight past the poles — and, in the iso
  camera, nothing at all: gear is walkable, so the block pass skipped it, and it has no side drawing, so the standing
  pass did too.
- **What it is.** `engine/shapes.js`: `hurdle`, `tunnel`, `weavePoles`, bound to `3 4 5` in `SHAPEBIND` and taken by
  name in Meridian's `SHAPETAKE="345"`. Each is turned by `gearLine` (engine.js), the same answer the dog runs by.
  The hurdle: feet, a framed wing of three boards each side **splayed 45° back toward the run-up**, a red upright with
  a cup, a bar taped in five at 0.30. The tunnel: ten staves round an **open bore** with a near-black lining (a
  capped cylinder is a drum), value painted in (sky-facing staves paler, belly darker), eight raised ribs, a hoop at
  each mouth, four sandbags lying along its foot, each at its own small angle (the only hand in the course). 0.46
  tall: a dog fits, a person (0.92) does not. The poles: **six** on a steel rail with feet, a socket each, tape at
  the top red and blue by turns — `GEARWEAVE` is the one set of numbers the shape and the dog's weave both read.
  The dog: a run-up before each piece, walked round the piece; the hop is the pigeon's arc (`hopArc`, 14 px over a
  0.30 bar, shadow left on the ground); hidden inside the tube; a sway across the line through the poles, first pole
  at his left shoulder; one step out of the last piece. In 3D an animal on the tunnel or the poles is not pulled
  toward the camera (`t3GearPull`), so the tube hides him and the poles stand in front of him by turns; on the hurdle
  the pull stays, so he draws in front of the near wing — see below. In iso the gear stands as its own picture.
- **The mock, before any of it was written** (Meridian's park, the real game, the shapes injected; yaw 0 and π/2,
  street size and a 3× crop). Wings flat in the bar's plane: from the camera that looks along the bar the hurdle was
  two red sticks. Bags as round lumps at the tube's foot: a blue cart on wheels; saddle bags on straps: a hand cart.
  Six poles, not five: real sets are six or twelve, and with an even count the middle of the tile — where a run
  pauses a frame at every piece — is a gap he crosses the line in, not a pole he would stand inside.
- **What does not read, plainly.** The hurdle seen along its bar (yaw 0) is a stand with mass, not obviously a jump,
  until the dog goes over it. The weave poles seen down their own line (yaw π/2) stand one behind another and read
  as one striped post; the dog stepping left and right is what reads there. At the very mouth of the tunnel, side-on,
  for the frame his centre crosses it, two or three pixels of his crown show over the tube's top. And the 2D drawings
  are unchanged but for the poles, now six; the front camera still lays the gear's drawing flat on the floor.
- **The choice that went the other way.** With the camera pull taken off on the hurdle too, he was physically right —
  between the uprights — and the near upright and its wing cut through his body: a dog behind a red panel. The pull
  stays on the hurdle; at the top of his hop he is drawn in front of and over it, which is what a person reads.
- **Cost.** The park in 3D: 172,234 → 176,142 triangles (+3,908 for the three pieces), draw calls 89 → 89.
- **Guards.** `test/engine.smoke.js`, grep `THE PARK'S GEAR IS GEAR` and `pets-only`: red first on mq-v231, then
  fifteen plants each red in its own sentence (Meridian taking no shapes; no hop; a hop under the bar; the dog drawn
  in the tube; a capped tube; an arch open overhead; no weave; the hurdle turned along the line; no run-up; the run-up
  walked over the hurdle; the player ignoring the pets-only seam; the seam shutting animals out too; a declaration
  that cuts the park; no step out of the last piece; iso not drawing the gear). Setting off from two tiles north of
  the hurdle found a real fault the dog's own spot never shows: the shortest way to the run-up went over the hurdle.
- **Not done.** No pack declares `PETPASS`; Meridian's tunnel stays walkable for the player until its owner decides.
  No phone measured.

### 2026-10-04 · the library carries the engine's own furniture — and the planters, the grass and the site sign — so every world gets them

- **The ask.** That a fix made in one world reach every world on the engine, which it had not; and the marigold
  planters, which had been left out.
- **Why it had not.** A look built in one world's own file reaches no other world. Meridian's furniture, beds and grass
  are Meridian's own meshes (`content/meridian/art.js`); the engine's library had plainer copies of some and none of
  the others. Four of its copies were not even their own letter's drawing: a bare square table where the drawing is
  round under a gingham cloth with plates and chairs; a counter whose top stood at 0.82, chin-high on a 0.92 person,
  with no machine; a WHITE stove — the floor's own value — where the drawing is charcoal; a bookcase whose books
  touched the board above, each case its neighbour shifted by one, a third of a tile off its wall. The gate refused
  those five letters (`wearsArt`, clause 5), rightly but for a reason nobody had written down, so a world that laid
  them got boxes wearing a photograph of the thing on four faces and the lid: 2D in a 3D camera. And the suite's own
  remedy for a flat letter was "give it a side view so it becomes a box" — the very construction that reads as 2D.
- **What it is.** `engine/shapes.js`: `table` (foot, pedestal, top; a WOVEN three-value gingham run to the edge, a drop of
  twelve panels with a level hem at 0.386, two plates, two chairs pushed in with the floor under them; `cleared` for a
  world that sets something on it), `counter` (top at 0.57, a run is one counter with end panels only where it stops,
  the machine where the drawing puts it, a cup and a napkin stand elsewhere), `stove` (charcoal on feet, a pale lip on
  an overhanging deck at 0.546, four burners, one lit, a riser; no pot), `shelving` (back on the wall, cases in a run
  touching, one board line through a run, books in series with at least 0.05 over every row, a leaner, a stack or a
  carton; seeded on both axes with the shelf index its own multiplier). New: `planter` for `b` (Meridian's raised bed,
  made plain: a curb shared by a run, soil, a dark mound, eight heads each with a dark collar wider than the head),
  `grass` for `g` (Meridian's tuft), `siteSign` for `X` (a weighted foot, a post, a diamond printed on both faces with a
  dark border and a bar-and-dot; no emoji, no diagonal stripes). Each shape says which drawing it was built from
  (`.drawing`); the planter and the grass say they stand on a walked tile (`.walk`).
- **The gate.** Clauses 2 to 5 are one function, `shapeRefusal`, so the suite asks the gate's own question. Clause 5
  lets a letter through when its shape says it is that letter's drawing. Clause 4 lets a `.walk` shape through and marks
  the letter standing in that world, so the 3D camera stands it and the contact pad under it is the shadow of something;
  walking is untouched.
- **Meridian.** Unchanged but for one deliberate, named change: it takes `X` by name (`SHAPETAKE="345X"`), so its five
  site signs stand as signs instead of turning pictures. Compared with origin/main under a frozen clock: 45 flat-camera
  views identical, 14 of 15 worlds' 3D scenes identical object for object, and in the street exactly the five `X`
  tiles changed (plus the contact shadow now baked under them). Its own meshes still answer every other letter.
- **What does not read, plainly.** The sign is a flat plate: it stands across the north-south line so the resting camera
  sees its face, and from the two side turns it is a post with a plate edge-on. A bookcase run seen end-on is one long
  side panel. The stove's front is dark against a dark wall; its pale lip is what draws its top.
- **Cost, per tile** (the engine's own bake): table 1,064 · stove 1,272 · bookcase 384–492 · counter 332–460 · desk 268
  · planter 3,048 (Meridian's own bed is 30,780) · grass 256–304 · sign 216. No phone measured.
- **Guards.** `test/engine.smoke.js`, grep `A LETTER THE LIBRARY CAN SHAPE STANDS` and `THE LIBRARY CARRIES EACH LETTER'S
  OWN DRAWING`: every letter a world lays that the library shapes stands as a shape or the world says why
  (`FLAT_OK.why`); nothing stands as a box wearing its own drawing unless the world says why; and every library shape is
  measured against its letter's drawing in a probe room — red first on mq-v232 in every shell, in its own sentences. The
  world that proves it is the gauge's third shell (`test/gauge.js`): a room laying nothing but the engine's letters,
  taking them by name. The brand-new-world gauge in 3D records one new standing demand: its own barrel and desk, drawn
  as pictures, stand as boxes wearing them, and a new world is now told to shape them or say why.
- **Not done.** The tree still has no blossom; the crate is still a crate wherever a world means something else by `H`.

### 2026-10-04 · dogs on screen: what a picture-dog costs the 3D camera today

- **Why now.** A dog in the 3D camera is a card repainted every frame by his 2D painter; a body made of parts
  is the next lane, and its cost has to be measured against something. `test/scenecost.js` never stood a dog in
  front of the camera, and Meridian's only content dog lives on the street, so it would have priced the body
  at about nothing. Now `--dogs N` stands N dogs (beagle, lab, chihuahua in turn) on the walkable tiles nearest
  the hero, frozen, and is red unless every one was **drawn**: a card the actor pass stood where that dog stands,
  inside the camera's frustum, read off what the engine drew. Planted outside the repository — the dogs in no
  world the camera shows, on the park's farthest tiles, never handed to the engine — each red ("asked for 6 dogs
  in pk, the camera saw none"). A new column, **actors**, is `t3Actors` alone, timed where `draw3d` calls it.
- **Figures** — the park only, the whole city raised, mq-v233, one run each, median ms a frame. A shared four-core
  machine at load average 3.4 to 12.7 across these runs (printed in each), so read directions, not sizes.

  | season | dogs | calls | triangles in view | actors ×1 | actors ×4 | script ×1 → ×4 |
  |---|---|---|---|---|---|---|
  | year-round | 0 | 41 | 109,424 | 0.20 | 1.00 | 1.6 → 8.6 |
  | year-round | 6 | 47 | 109,436 | 0.50 | 2.40 | 3.3 → 17.3 |
  | year-round | 12 | 53 | 109,448 | 0.70 | 3.30 | 4.9 → 22.7 |
  | alebrije | 0 | 66 | 125,744 | 0.20 | 1.00 | 2.3 → 10.4 |
  | alebrije | 6 | 72 | 125,756 | 4.80 | 25.75 | 8.4 → 38.1 |
  | alebrije | 12 | 78 | 125,768 | 10.80 | 56.95 | 15.4 → 73.7 |

- **What they say.** Each dog is one draw call and two triangles: one card. Year-round a dog costs the actor pass
  about 0.04 ms a frame at this machine's speed. **On alebrije night about 0.75–0.9 ms each**, near twenty times as
  much: the treatment reads the card back and multiplies every pixel of it in script (`wildDraw`'s pass B) for
  every animal on every frame. At ×4, twelve alebrije dogs are 57 ms of actor pass, past three frames at sixty a
  second. The 2026-10-04 crew read put it at ~0.55 ms a dog on the engine before mq-v233 (a quieter moment of the
  same machine). Run back to back, main against mq-v233 with six alebrije dogs, twice each: ×1 4.70 and 4.50
  against 5.85 and 4.50; ×4 26.0 and 26.2 against 30.9 and 28.1 — the wings' own sheets, two more `drawImage`s a
  winged animal, are inside this machine's noise at ×1 and may be a tenth at ×4. Not settled by four runs.
- **Open.** The per-pixel pass is the cost to take away, and a body of parts takes it away with the card. A phone.

### 2026-10-19 · papel picado taped to a wall or a ceiling, as well as hung between poles

- **What it does.** A string of papel picado can be taped to a wall or to a ceiling as well as hung between poles.
  Taped, it is one row of flags and one continuous string along each stretch of wall. A swag that says nothing hangs
  exactly as it does today.
- **A throwaway mock came first** (never committed). The evidence for what is built here is the probe rooms in
  `test/engine.smoke.js` (grep `PAPER TAPED TO A WALL OR A CEILING`).
- **The seam.** One key on a swag, `mount`: `"poles"` (the default — every swag that says nothing), `"wall"` or
  `"ceiling"`; the words are one list, `SWAG_MOUNTS` in `engine/engine.js`, which `swagMount` and the check both read;
  any other word hangs on poles and is a red in `test/engine.smoke.js`. One reader,
  `fiestaTaped` (`engine/engine.js`, grep "WHERE A STRING HANGS"), cuts a world's taped swags into strings, so the four
  cameras cannot disagree: touching spans of one mount on one row are one string first; a wall or facade standing on
  its own row (a side wall, a partition) ends a string; its ends are pulled in off any solid tile on its own row. A
  **wall** string is then broken wherever nothing stands behind it to tape it to — a door, an opening, a window
  somebody works in — and each stretch of wall is its own string; with no wall at all north of it, nothing is hung. A
  pack writes it as ONE span along the whole wall, doors and all; a string that stops where the wall behind it goes on
  is a red. **Which wall:** the one NORTH of its row, because that is the wall every camera shows face-on — the 3D
  camera's home stop stands south of you looking north, the front camera draws each row's south face, iso shows every
  block's south (left) face. A **ceiling** string takes its height from the walls at its two ends, failing those from
  the walls north of it, failing those it is not hung. In the 3D scene the taped parts carry the same word, `mount`.
- **What each camera does, measured against what it drew for a swag before** (Meridian's street in season, the frame
  with the swags minus the frame without them):
  - **3D.** Before: two rows at 1.9 over the swag's row, a pole where an end is open ground. Taped to a wall: no pole,
    one strip of flags laid flat on the wall's south face, 0.008 proud of it — in front of the plane a decor is
    painted on (0.005), because paper taped to a wall is over its paint — with its top at the top of the lowest wall in
    the stretch; it is left alone at the quarter turns (it is on the wall, never across your row), and it comes down
    with its wall while the cutaway has any tile of that wall down to its stub — the whole string, the length over the
    standing part of that wall with it, for as long as the cut lasts — so it is never left in the air in front of
    whoever stands behind the wall. Ceiling: one strip along the middle of its row at the walls' height, hidden at a
    quarter turn on your own row like any string along a row. Two draw calls and 14 triangles a stretch, where a pole
    swag is up to eight draw calls. A strip's texture is 8 px a flag, so one string a stretch makes a long wall a wide
    texture, and a GPU shrinks one wider than it takes (three.js says so only in the console, and every flag loses rows
    and its holes; past 73 tiles a 4096 GPU does it). So a texture holds at most 256 flags a row, 2048 px, and a longer
    strip wraps its flags onto more rows of the same texture, still one plane and one draw call; a string of 36 tiles or
    fewer bakes exactly as before.
  - **Top.** Before: two rows across the top of the swag's row (4 to 15 px into it). Taped to a wall: one row along the
    wall's top edge, where the front camera tapes it, painted after the decor. This camera draws a wall as its standing
    face, with what is painted on it below that edge, so the first version — along the wall's foot — read as paper lying
    on the floor under the paint. Ceiling: one row down the middle of its row.
  - **Front.** Before: two rows hanging from the top of the swag's row (2 to 13 px into it), painted in the ground pass,
    so anything in the depth pass on that row or nearer covers it. Taped to a wall: one row ON the wall's face at its
    top edge, queued after that row's facade and after anything painted on it — painted in the ground pass, the wall it
    is taped to would cover it (the sill candies' lesson, 2026-09-14). Ceiling: one row from the top of its row, after
    the row's facades, before its people. When the wall is the map's first row, the frame starts at that wall's top, so
    the paper runs along the frame's top edge and can read as the frame's own trim, with the round buttons over its
    right end on a laptop: the front camera stops at the map's first row, which is older than this change, and moving
    it would move Meridian's frames.
  - **Iso.** Before: a LEVEL two-row strip from the centre of the swag's first tile, painted after the whole depth pass,
    over blocks and people — on the street a row that drops 88 px across the screen got a strip that stays level. Taped
    to a wall: one row sheared onto the block's south face along its top edge, one slice a tile, each in that tile's
    turn of the painter's queue (after the block and the decor standing on it), so whoever stands in front still covers
    it. Ceiling: sheared along the row's middle, lifted by the walls' iso height, one slice a tile, before the people on
    that tile. One baked strip a string serves every slice. Iso draws a wall's decor taller than the wall's face, so the
    paper along the face's top crosses a tall painting on that wall through its middle; that is older than this change.
    At phone size a flag here is a pixel or two, the weakest read of the four.
- **Meridian.** Says nothing anywhere and is unchanged: its street, in season, in all four cameras at 1280×800 and at
  390×844 (3×), is pixel for pixel the frame origin/main draws, under a frozen clock with the animals set aside.
- **Guards.** `test/smoke.js`, grep `A SWAG THAT SAYS NOTHING HANGS EXACTLY AS IT ALWAYS HAS`: no Meridian swag names a
  mount, no Meridian string is cut as taped in any season, and in every camera the street as written is byte for byte the
  street with taping switched off and the street with every swag told `"poles"` — which proves taping never reaches
  Meridian, and cannot see a change to the strings on poles themselves, since all three frames go through their one
  painter; so, grep `WHERE MERIDIAN'S STRINGS ON POLES HANG`: each string of the street drawn alone hangs where a string
  on poles always has, inside its span from the top of its row, and two rows deep, in top, front and iso.
  `test/engine.smoke.js`, grep `PAPER TAPED TO A WALL OR A CEILING`: the pack's mounts are words of `SWAG_MOUNTS`, each
  taped swag hangs somewhere, and no wall string stops short of its stretch; then a probe room laid at run time (a door
  and a partition, paint on the wall, a wall string handed over as two touching spans, a wall string with only floor
  behind it, a ceiling string and a string that says nothing), a wall 158 tiles long, and a room with a wall inside it,
  read out of the built scene and the drawn frames. Planted outside the repository, each red in its own sentence: two
  rows, poles, no break at the door, none at the partition, no merge, a string short of its stretch, off the face, inside
  the wall, under the paint (3D, top, front and iso each), at 1.9, the ceiling at 1.9, the ceiling's flags at pole
  height, a post that stands with the taped paper, through the hero at a quarter turn, gone from the wall at a quarter
  turn, left in the air when the cutaway drops its wall, two rows in the flat cameras, the front string in the ground
  pass, the top string along the wall's foot, iso unsheared, iso not drawn at all, top drawn like a pole string, a taped
  swag also hung on poles (3D) or also drawn as a pole string (flat), a long strip shrunk by the GPU or capped below
  seven flags a tile, strings that stay out of season, the default moved, a misspelt mount, a taped swag that hangs
  nowhere, a wall string written in pieces with gaps, taped strings cut from pole swags; and the probe on origin/main's
  engine. The end-on check (grep `a string seen end-on is not a string`) looks at a string on poles, never a taped one.
- **Not done.** Only the wall north of a row can carry paper; a south, east or west wall cannot be named. `ceiling`
  borrows the walls' height and adds no ceiling of its own, so in every camera it is a level line at the walls' top, at
  about head height in 3D. The iso camera's pole swags still lie level from their first tile and over everything — found
  while measuring, and left, because this change keeps Meridian's frames as they are. In 3D a decor on a wall the
  cutaway drops stays up — older than this change, found while measuring the paper's own case, and left. No phone
  measured for cost.

### 2026-10-20 · how far a taped string hangs down its wall: `reach`

- **What it does.** A `"wall"` swag may say `reach`, a number from 0 to 32: how far below the wall's top edge its flags'
  hems hang, in 32nds of the wall's face (32 tile pixels in front and top, the wall's height in 3D, its block's face in
  iso). Its string stays one flag's depth above the hems. Left out, the string hangs exactly where it did before. `0`
  keeps the flags wholly above the wall's face, so over nothing painted on it — the face, top edge down, is what the
  engine treats as painted, because a wall's own art and a decor on it may use any of its 32 rows; a pack whose paint
  starts lower writes that depth. `32` puts the hems at the wall's foot. Ignored on poles and on a ceiling. The range is
  `SWAG_REACH`, read by `swagReach` and by the engine test; one reader, `tapedHem`, places it for all four cameras; the 3D
  paper says its reach in the scene. Touching wall spans that say different reaches are two strings.
- **Measured in the probe room** (`test/engine.smoke.js`, grep `HOW FAR A WALL STRING HANGS DOWN ITS WALL`), hems in
  32nds of the face: 3D 0.00 / 16.00 / 32.00 at reach 0 / 16 / 32, unset 7.01; top and front 0.00 / 16.00 / 32.00, no
  paper pixel on the face at 0; iso 0.40 / 16.40 / 32.40 (one pixel of antialiasing on a 20 px face), none on the face
  at 0. Unset builds today's numbers in 3D (string 0.02 under the top, flags 0.22 under it) and draws, in every flat
  camera, the frame of the same string told to put its hems at today's depth, pixel for pixel.
- **Meridian.** Names no reach and is unchanged: by hand, with a paused clock and one seeded `Math.random`, every season
  with swags in every world that has them, in all four cameras at 1280×800 and 390×844 (3×), 192 frames, byte for byte
  the frames of the engine before taping existed and of the engine before this change; a room with an unset wall
  string, a ceiling string and a string on poles, likewise against the engine before this change. The same comparison
  sees a planted default of 6.8 (3D and iso differ; front and top do not, since 6.8 is where they always drew the hems).
- **Guards.** The probe room's new section: the range (both ends and the middle taken, nothing outside, and narrowed when
  `SWAG_REACH` is), seven wrong values each named and each hung as if unset, unset at today's placement, each end and
  the middle where it says in 3D, top, front and iso, a reach on poles or on a ceiling moving no pixel in any camera,
  and two reaches making two strings; `test/smoke.js` reds a Meridian swag that says a reach. Red first on the engine
  before this change (it has no range to read). Planted outside the repository, each red in its own sentence: a default
  of 6.8 when unset, every camera ignoring the reach, 3D alone, front alone, top alone, iso alone, the reach read up from
  the foot, a flag 0.2 deeper, `swagReach` with a range of its own, `swagReach` taking any number, a ceiling string
  reading it, touching spans merged whatever their reach, the 3D string off its flags, the 3D scene not saying the
  reach, the string kept on the wall at a small reach, a pack swag saying 40 and "low" (in both suites), and the
  wrong-value check naming nothing.
- **Not done.** At a small reach the string runs above the wall's top edge: in 3D it stands against whatever is behind
  the wall, and in the front camera, when the wall is the map's first row, it is above the frame, which starts at that
  row. A wall standing on raised ground is measured floor to top. No reach for a string on poles or a ceiling.

### 2026-10-29 · the kitchen wall: a freezer, cupboards, drawers, a wall shelf and a worktop, each shut and open

- **The ask, in general words.** A later sprint walks into a kitchen in 3D and opens the fridge, a drawer or a cupboard
  to see what is kept there. This one gives the engine the pieces of a kitchen wall, each drawn shut and open, and moves
  the list of the kinds of place a kitchen has, the rows they stand in and where a kitchen starts out of one game's page
  into the engine as one copy (`engine/kitchen.js`, `KITCHEN`). Nothing changes on any screen of any game.
- **What was made** (`engine/shapes.js`, grep `THE KITCHEN WALL`). Six new shapes, each built in the order a joiner
  builds it: the carcass (sides, a bottom and a top, a plain back in shade, a kick set back under a lower piece, one shelf
  inside), then the doors hung or the drawers fitted, then the handles. A door is a frame and a panel (two stiles, two
  rails, a panel sunk 0.006 and a shade darker): the first render, a flat slab, read as a box with two handles. Bars, not
  knobs, because a knob is under a pixel at 35 px a tile. The cabinets are the theme's furniture wood (`C.desk`,
  `C.deskTop`); the insides are dark, so an open one reads as open and its shelf as a pale line.
  - `▉` **freezer** — the fridge's sibling, the same plinth, footprint and place in its tile: a shell lined white, the
    seal's line set back in each gap, three drawers of a white basket with a floor in shade, a bar across each front.
    **29 parts, 348 triangles**, shut and open.
  - `⬒` **upper cupboards** — hung on the wall from 0.70 to 1.00, 0.34 deep, two doors, the bars low.
    **18 parts, 216 triangles.**
  - `⬓` **lower cupboards** — on the floor to 0.54, 0.60 deep, a kick set back 0.05 (any further and a camera 40° up
    never sees it), two doors, the bars high. **19 parts, 228 triangles.**
  - `☷` **drawers** — the lower cupboard's carcass and kick, three drawers, the top one the shallowest, boxes of pale
    wood with a floor in shade. **24 parts, 288 triangles.**
  - `⊤` **wall shelf** — hung where the upper cupboards hang, 0.26 deep: two cheeks, a top, a dark back and three
    planks at one pitch. Nothing to open. **7 parts, 84 triangles.**
  - `━` **worktop** — a slab the full tile wide on the counter's line (0.54 to 0.57), a pale edge, a splash of tiles
    laid in a bond behind it to 0.69, its joints on the world's grid. Nothing to open. **15 parts, 180 triangles.**
  - `W` **the fridge** gains `open`: left out or 0 it is exactly its eight parts (96 triangles), as before; open it is
    a shell lined white with a shelf where its seam was and three shelves, both doors lined with their bins, swung on
    the hinges away from the handles, the handles and the magnet with them. **Open: 23 parts, 276 triangles.**
  - **The starter template's four columns**, each stacked in one square: 120 parts and 1,440 triangles shut, 135 and
    1,620 open. Draw calls do not move: one mesh a tile.
- **`open`** is a number from 0 (shut, and left out) to 1 (`openOf`): every door turns 100° on its outer edge at 1,
  every drawer slides out 0.7 of its depth. Anything not a number is shut; past 1 is 1. Each new letter has a top and a
  side drawing in `engine/engine.js`, a `TILES` row and a place in the engine's `SOLID`; each shape says it was built
  from its drawing (`.drawing`). No world's `SHAPETAKE` names any of them, so every world draws exactly as before.
- **Measured** (`test/engine.smoke.js`). Each letter against its drawing in a kitchen laid for the purpose
  (`test/engine.smoke.js`, grep `THE KITCHEN WALL (2026-10-29)`): a tall piece the wall's height, a hung piece over the counter's line and under the
  wall's top, a lower piece on the floor and under the slab, the kick set back, two doors of about half the front with
  their handles by the inner edge and at the hand's height, three drawer fronts with a bar across each, three planks over
  a dark back, a slab at the waist and no paler than 165; and the open state watched: a door turning on its outer edge
  toward the room with its handle, a drawer sliding straight out with a box behind its front, half open half way, nothing
  else moving, shut whatever `open` is handed. The shut fridge is pinned as the eight parts it was. `KITCHEN` is read
  alone in a context holding only `Object` (`test/engine.smoke.js`, grep `THE KITCHEN'S ONE COPY`): frozen all the way down, every row a row, the
  order offering each kind once, the template a kitchen a page can read and the one the game's page started from, every
  piece a shape the library has, the bands of one column apart in rank order and the tall band over all of them, and in a
  3D shell every piece inside its band shut and open and each column of the template stacked without two pieces touching.
  Each check was shown red on a fault planted in a copy of the tree outside the repository, in its own sentence; the
  worktop's first slab was caught by its own check in the tree (luma 168) and darkened to 162.
- **Meridian.** Names none of it, and is unchanged: every shape the engine had, built by the engine before this change
  and after it at 120 places each with walls round it on every side (every facing each can take), plain and cleared, with
  `open` left out and at 0: 9,120 builds, every one deep-equal (0 and −0 told apart); the same proof with one thousandth
  moved on the fridge's magnet is red in 480 of them. `test/prims.js` builds every literal part the same on both engines.
  GAMEV and CACHE move together to mq-v241. `engine/kitchen.js` ships in the site and is not precached: no page of
  Meridian's loads it.
- **Not done.** No world lays any of the six letters, and nothing opens in play: building a room from a layout and the
  tap that opens a piece are later sprints. No iso height (`IZH`) or iso colour for the six letters, so a world laying
  one in the iso camera gets the engine's defaults. The fridge's and the freezer's doors and drawers all open together;
  one door or one drawer of several is not chosen. The cabinets' finish is the theme's wood and not a choice a game makes.
  Nothing is on a shelf or in a drawer: what is kept is a game's. No phone measured for cost.

### 2026-10-30 · a kitchen wall built from a layout, opened by a press or a tap; the camera's zoom; and a closet

- **The ask, in general words.** A world says where its kitchen wall stands and what places it has, and the engine
  builds it; a person walks up to a place, or taps it in the 3D picture, and it opens by itself and shows what the world
  keeps there; the 3D camera comes nearer and goes back; and a closet lets the person change their character. Every new
  thing is off for a world that does not ask.
- **What was made.**
  - **A kitchen column** (`◧`, `engine/engine.js`, grep `THE KITCHEN LAYOUT`; `SHAPES.kitchenColumn`): one square of a
    wall, built as the places in it are built, each kind with the piece `KITCHEN.pieces` names in its own band. Nothing new
    is modelled: it is the six pieces of 2026-10-29 and the fridge, stacked. The template's four columns cost what they
    cost then (120 parts, 1,440 triangles shut); a 40-column wall is 40 meshes, one draw call a column.
  - **Opening**: `open` from 0 to 1 over 420 ms, eased to start and end at rest and set to exactly the end, at once for a
    person who asked for less motion; each step rebuilds that one column where it stands (`t3Reshape`, `engine/engine3d.js`)
    and nothing else in the room. The page opens when the place is open; putting it down shuts it.
  - **The tap**: the engine's first ray test, the 3D library's own (`THREE.Raycaster`, `t3Pick`), from the frame's camera
    against the room's solid pieces; which place of a column was touched is told by the height of the point, since every
    piece stands in a band of its own.
  - **The zoom** (`CAMZOOM`): the camera's distance and height scaled together, so its angle and the walls that cut away
    for you stay the same; 0.5 to 1.6 of today's unless the world says otherwise.
  - `⎕` **the closet** (`SHAPES.wardrobe`), built as a joiner builds one and a person fills one: the kitchen's carcass the
    whole height on a kick set back, a hat shelf, a cornice proud of the front and a step paler (without it, rendered, it
    read as a tall cupboard), a rail on two brackets, the cupboards' two doors hung on their outer edges with their bars at
    a standing hand's height (0.50), and five hangers off one set at one pitch, each with something hanging edge-on to the
    doors, a garment's length and colour the only things that vary, by the tile's own number on both axes. **38 parts,
    484 triangles**, shut and open. Back on the wall, facing the room.
  - **Iso heights and colours** for the six kitchen letters, the column (as tall as its tallest place) and the closet,
    which 2026-10-29 left out.
- **Measured** (`test/engine.smoke.js`). The closet against its drawing in the kitchen probe room: the whole height and
  under the wall's top, against the wall, a kick in shade, two doors swinging on their outer edges with their handles,
  handles at a hand's height, a rail across it with hangers of one shape and something hanging from each, inside the
  carcass and clear of its floor, the garments not all one. Then (grep `THE KITCHEN LAYOUT, OPEN, THE TAP`) every square of
  every room of the shell asked for the slot; a room with no kitchen tapped and wheeled in 3D; and on a page of its own a
  made-up kitchen harder than a real one, a 40-column wall of every kind, a fridge of two hundred things, empty places,
  the longest names in both languages and a name made of markup, with 38 layouts the engine must refuse, and a column with nowhere to stand in front of it, which stands and offers no Open: every column
  built of its own places each in its band shut and open, Open in front of every column naming its places as typed,
  never two buttons on a square, every opening sampled frame by frame to exactly 1 and every putting down to exactly 0,
  a card on a column at the end of its page, less motion with no frame between, taps by real pointer events on the upper
  cupboards, the drawers and the freezer, the doors swinging in the scene and the mesh back to the shut build after, the
  zoom by its buttons, the wheel and a pinch, held at its limit and back, and the closet keeping the name; and a card that
  names its place's row on that place's page alone. Each check was shown red on a fault planted in a copy of the tree
  outside the repository, 25 of them, each in its own sentence.
- **Meridian.** Lays neither letter, declares no layout and no zoom, and is unchanged: every shape the engine had, built
  by the engine before this change and after it at 120 places each, plain and cleared, with `open` left out, 0, 0.5 and
  1: 24,000 builds, every one deep-equal; one hundredth moved on a drawer's runners is red in 960 of them. Its camera is
  exactly where it stood (`camZoomF()` is 1 and nothing else in the zoom runs). GAMEV and CACHE move together to mq-v242.
- **Not done.** One wall a room; a place's doors all open together; nothing is drawn on a shelf or in a drawer in 3D
  (what is kept is shown on the page); the closet opens for nothing but the creator; no phone measured for cost.

### 2026-10-30 · builder mode on a kitchen wall: add, move, paint and remove a piece; the finishes

- **The ask, in general words.** In a world that has a builder, in builder mode, a person changes a kitchen wall in 3D:
  adds a piece, moves one along the wall or up and down, paints one in a finish from a short list, removes one, and
  undoes; by the same rules a game's own 2D kitchen wall already uses, moved into the engine so there is one copy. The
  engine never keeps a kitchen: it hands every change to the world to keep. A world that does not ask gets none of it.
- **What was made.**
  - **The rules** (`engine/kitchen.js`, `KITCHEN.rules`): `add`, `move`, `canMove`, `remove`, `paint`, `paintAll`, `compact`, pure, on
    a copy of what they are handed. Moved from Simmer's My kitchen page (its `move`, `canMove`, `compact`, `colsOf`,
    `cellOf`, `tallIn`, `sig` and its add's choice of column), which now calls them. The cap, 40, is `KITCHEN.most`.
  - **The finishes** (`KITCHEN.finishes`), in the order a choice offers them. Built the way a painted kitchen is made: the
    carcass and the doors come off one line and are painted where they show, so a finish is decided once per piece and
    goes on the carcass's sides and top (`body`) and on the doors' frames and sunk panels, the drawers' fronts and the
    whole of an open shelf (`front`); the shelf on its pins, the back, the floor and the drawers' boxes stay the board,
    and the handles stay one pale metal. **The fridge and the freezer** take the finish's `goods` as an enamel on their
    shell and their doors or fronts (`body`, `front`); under wood they keep their own steel and frost, as a wooden
    kitchen keeps its steel fridge; plinth, seals, handles, liners and baskets are never painted. **The counter** is stone
    and tile and takes none. The colours, chosen for the engine's light (ambient 0.66, sun 0.42; a south face shows about
    0.77 of its colour) and rendered at noon beside each other before they were kept:

    | finish | body | front | goods body | goods front | flat (2D) |
    |---|---|---|---|---|---|
    | wood | `#8A6F4D` (`C.desk`) | `#A98B62` (`C.deskTop`) | the fridge's own `#AEB6BE`/`#BCC4CC`, the freezer's `#A9B6C3`/`#C6D0DB` | | `#846C4B` |
    | white | `#D6D2CA` | `#EAE7E0` | `#D3D7DD` | `#E8EBEF` | `#B4AFA8` |
    | violet | `#5F5089` | `#7565A1` | `#6A5B94` | `#8070AB` | `#5C4E7B` |
    | grey | `#6E7179` | `#868A93` | `#5D6169` | `#71767F` | `#67696F` |

    `flat`, the one colour a 2D wall paints a piece in (Simmer's My kitchen, sprint 6), is each finish's lower door as the
    3D camera drew it at noon in a test kitchen laid for it, read off the frame (5×5 pixels at the door's middle), so the two
    views agree. My kitchen's 2D wall paints its cabinets `#433C55` today; violet's measured front is `#5C4E7B`, the
    nearest of the four, and which one a kitchen starts in is sprint 6's question.
  - **Builder mode on a kitchen wall** (`engine/engine.js`, grep `THE KITCHEN BUILDER`): a bar at the foot of the picture
    in every camera, its buttons signs with their names for a pointer and a screen reader (the row fits a 3D picture
    534 px wide, a page's at a laptop's size, on one line); pick by a tap in 3D (the ray test), by ‹ › or by `[` `]`;
    move by ◀ ▶ ▲ ▼ or Shift and an arrow; paint, one piece or the whole kitchen; add (a kind the kitchen has asks first); remove (asks); undo, or
    Ctrl+Z. The piece picked is framed in gold (`#F2C230`), four bars 0.04 wide just outside the face it turns to the
    room, measured off its own parts. Every change: the rules, then the wall's squares handed out again in order (its
    columns, then its free squares; a new column with none left is refused in a sentence), then `kitchenCheck`, then the
    world's `store(layout)`, and only then laid; undo is the same road back. The engine writes no storage for a kitchen
    and its undo lasts the visit.
  - **A free square** of a wall (`free` in a layout): `◧` with nothing on it; in 3D the fitter's marks, four strips of blue
    tape (`#3E7CB1`) laid by hand round the square on the floor (4 parts, 48 triangles), so it is never built as the plain
    box a mesh-less square becomes, and never taken for a piece; flat, the same tape; in iso, the floor.
  - **A place's `id`**, the world's own name for it, carried through every change so what the world keeps in a place
    follows it; and a picture on a page that carries its own words (`kv` beside `art`), so a list need not repeat it.
- **Measured** (`test/engine.smoke.js`, grep `THE KITCHEN'S RULES`, `THE KITCHEN LAYOUT, OPEN` and `THE KITCHEN BUILDER AND
  THE FINISHES`). The rules against a table of 28 rows written from My kitchen's wall, and side by side with My kitchen's
  own functions, copied into the check by hand, over 900 seeded changes and 45,420 moves offered or not; 16 more layouts
  the engine must refuse (free squares, a store, a finish off the list or typed in or on the counter, an id) and one with
  all of them that stands; every kitchen piece shut and open with no finish pinned to its parts before there were
  finishes (Taller_Quest b1e440d), the same in wood, in a name off the list and in a colour typed in, and in each other
  finish the same parts in other colours; and the builder driven by real keys and the bar's own buttons in a made-up
  kitchen whose store writes down what it is handed: six changes, each the rules' own and checked and handed whole to
  the store, six undone to exactly what stood, a column refused for want of a square, a store that throws keeping the
  change from being made, no kitchen in storage, a tap that picks and a frame round the pick; and in a world with no
  builder, or a layout with no store, none of it. Each check was shown red on a fault planted in a copy of the tree
  outside the repository, 30 of them, each in its own sentence.
- **Meridian.** Declares no builder and no kitchen, and is unchanged: every shape the engine had, built by the engine
  before this change (Taller_Quest b1e440d, with its own `engine/kitchen.js`) and after it at 120 places each, plain and
  cleared, with `open` left out, 0, 0.5 and 1, and each of those asked again with `finish` "wood", undefined, a name off
  the list and a number: 130,080 builds, every one deep-equal; wood's front moved one step in its blue (`#A98B63`) is red in
  19,680 of them.
  GAMEV and CACHE move together to mq-v243.
- **Not done.** Undo lasts the visit (the engine keeps nothing to bring it back after a reload). The flat cameras and iso
  draw a column in its letters' own colours, not its finish. A place's doors all open together. One wall a room. No
  phone measured for cost.

### 2026-10-30 · sprint 5: a kitchen wall with gaps; what a place keeps, standing in it in 3D; and the hand

- **The ask, in general words.** A piece of a kitchen wall moves onto any empty square, the tall ones too, and a column
  it leaves stays empty, in a kitchen whose world turns that on; a game's other kitchens keep their packed wall. An
  opened place shows what it keeps standing on its shelves, each thing built in 3D from its picture by the world. And a
  first way to move a thing: taken in hand from a place's page, shown in hand, put in another place, the way a game's
  own 2D kitchen wall already does it. The engine keeps no contents: the world hands them in and keeps every change.
- **What was made.**
  - **Gaps** (`gaps: true` on a layout; `engine/kitchen.js`'s rules, and `moveTo`): no rule numbers the columns again
    with gaps on; left and right step onto empty squares (a piece that is not tall still skipping a tall one's column);
    a tall piece moves onto an empty square or swaps as before; nothing past the wall's squares. The check takes an empty
    column only with gaps on, and it is drawn as a free square, the fitter's tape (no new part). With a piece picked, a
    tap on an empty square puts it there: the ray hits the tape or the floor, and the square under the point is read.
  - **The things in a place** (`things` on a layout; `engine/kitchen-room.js`, grep `THE THINGS IN A PLACE`). Each thing's parts
    are the world's, in tile units, checked at the edge: kinds from the engine's own five (box, sph, cyl, cone, torus),
    a part's own keys and no others (no glass), numbers finite (x and z within half a tile of the thing's middle, y up to
    a tile, sizes above 0 and at most a tile, turns within a full turn, stretches up to 4), colours `#rrggbb`; at most 24
    parts a thing, 24 things a place, 999 of one thing, three copies standing. A thing that fails is refused whole, one
    sentence in the log, said once a visit. Where it stands is measured off the pieces in `engine/shapes.js` (`KITINSIDE`):
    the fridge's floor and four glass shelves, the cupboards' floors and shelves on pins, the open shelf's three planks,
    the worktop's slab, and the top drawer of the freezer and of the drawers (all their drawers come out together, so a
    lower one's contents would stand under the one above, out of sight; and what stands in the freezer's top drawer stands
    in the part of it out past the carcass, where the camera sees over its front). Things are spread over the levels in
    order, as evenly as they go, each made smaller until it fits its share of the shelf, never larger; copies side by side
    off one shape, each with its own small turn, read off its thing's number and its own on both axes. A piece's turn and
    its wall are read off the piece's own parts as built (its first carcass part or its slab), never worked out again.
    Shown while a piece with doors or drawers is open, the swing included, and always on the shelf and the counter;
    nothing shown for the thing in hand. One tile built again where it stands (`t3Reshape`), as the swing already does.
  - **The hand** (`keep` on a layout; grep `THE HAND`). A place's page lists its things once, as a grid of buttons a
    finger's size (a reader block, `grid`, with the world's picture, the name and the count); a press takes one in hand
    and puts the page down; in hand it is shown over the room (`#kitHand`: picture, name, count, ✕). Opening another place
    offers putting it there first on its page; one press moves it whole, joining the same thing's count: ONE change
    `{<place id>: [...], <place id>: [...]}` handed to the world's `keep`, then the page drawn again from what the world
    answers and both places built again. Escape, ✕, a second press or the page of the place it came from put it back;
    leaving the room or reloading does. The reader carries `data-kit` while a kitchen place's page is open, so a shell may
    stand the page beside the room.
- **Cost.** The engine adds no part kind and no draw call: a place's things join its column's one mesh. In the suite's
  made-up kitchen, a thing of two parts (a 10-sided cylinder and an 8×6 sphere, 120 triangles) stands two copies at most
  once its count allows; a real world's things cost what its parts cost, and the engine caps them at 24 parts a thing and
  three copies. No phone measured.
- **What the part format could not do,** found building the first world's foods on it: a vessel cannot be hollow, so
  what is poured into a bowl lies at its rim, as a disc on the bowl's lid, and the inside wall is a band round it; a box
  has no rounded edge, so a lump cut from a block reads as a block; a torus is 168 triangles whatever its arc, so a thin
  curved piece (a crescent, a strand) costs as much as a whole ring; a sphere under about a tenth of a tile reads as a
  hexagon; and nothing below a colour per part, so a speck, a fleck or a highlight is a part of its own.
- **Measured** (`test/engine.smoke.js`, grep `THE KITCHEN'S GAPS`, `THE KITCHEN BUILDER ON A WALL WITH GAPS`, `THE THINGS
  IN A PLACE AND THE HAND`). The gaps against a table of 25 rows written from the ask, and over 720 seeded changes on a
  wall of seven squares: no piece moved but the one moved and what it swapped with, every move offered exactly when it
  is made, every empty square taking a piece put on it; My kitchen's packed wall still held row for row and side by side
  (`THE KITCHEN'S RULES`). The builder with gaps by real keys and a real tap: the shelves on the third empty square, the
  freezer on an empty square, each change kept without `gaps` and undone. The things: none drawn shut, all drawn open
  inside the fridge's band, the counter's always; twelve kinds of thing the edge must refuse, each refused whole and said
  once in five draws while the thing beside it is still drawn; the cap of 24. The hand, by a press and by the keys: a take
  that hands the world nothing, a put handed once with the two places' lists, a count joined, put back by Escape, ✕ and
  its own page, a put the world could not keep not made, the page and the 3D following the world when it changed its
  contents behind the engine's back, nothing in storage, the hand gone on leaving the room. Each shown red first on a
  fault planted in a copy of the tree outside the repository.
- **Meridian.** Declares no kitchen and is unchanged: `engine/shapes.js` is not touched, and every shape the engine had,
  built by the engine on main (Taller_Quest 38ffd76) and by this one at 120 places each with `open` and `finish` as
  sprint 4 asked them, is deep-equal over 130,080 builds. GAMEV and CACHE move together to mq-v244.
- **Not done.** The freezer's and the drawers' lower drawers show nothing (their contents stand in the top one). A place's
  things stand in the order the world lists them, not where a hand would put each. A thing in hand is not drawn in the
  hand of the person in 3D. Undo does not reach a put. One wall a room. No phone measured.

### 2026-10-31 · sprint 6: a kitchen place's page in full screen; Open, then Close; a piece added holds things; an empty place says so

His confirmed goals of 2026-10-31 (the four changes to a test kitchen, and the empty line); `GAMEV` and `CACHE` mq-v245. Four changes
to `engine/engine.js`, each a thing a world may ask for; Meridian declares no kitchen and none reaches it.

- **A kitchen place's page keeps full screen** (grep `WHERE THE READER STANDS`). In full screen the browser shows `#vp` and what is
  inside it, and the reader is a panel outside `#vp` (a quest hides `#world`, and a document handed over in a quest must not go
  with it), so a page opened there left full screen by `exitFsForCard`, the canvas was resized, which clears it, and nothing drew
  it again behind a page that counted as covering the world: the room was dark. Now a page with `kit` opened while `#vp` is full
  screen stays in full screen and the reader stands INSIDE `#vp` for as long as it is open (`readerSeat`); it goes back where it
  always stood when the page is put down, when a card or a quest takes the screen, and when full screen is left. Every other page
  leaves full screen exactly as before. The world is drawn, live, beside a kitchen page that does not cover the view (`kitBeside`:
  the reader's own box under three quarters of the view's, measured after a page opens and when the window or full screen
  changes); under a page that covers the view it is not drawn, as ever. Walking and the hero's keys behind the page are unchanged
  (the world is still covered for them). Full screen entered with a kitchen page already open takes the page inside the view with
  it. The "Which one?" page of a column of several places is not a place's page and still leaves full screen.
- **Open, then Close** (grep `kitClose`). While a place in front of the hero is open, the slot reads Close and that place's name
  (`kitClose` in UI, English "Close" when the world gives none) and shuts its page and doors by a press, Enter or Space; of a
  column of several places only the open one is named. The slot is asked again when a page opens and when one shuts.
- **A piece added holds things** (grep `A PIECE ADDED HOLDS THINGS`). `KITCHEN.rules.add` is My kitchen's rule and is unchanged; the
  engine's builder gives the piece it just added an id, `n1`, `n2`, … the first no place on the wall has that passes `KITID`, and
  only for a layout that hands `things` and `keep`. The world keeps the id with the layout it is handed and reads it back through
  `kitchenCheck`, like the template's `p1` to `p7`.
- **An empty place says so** (grep `AN EMPTY PLACE`). In a layout that hands `things`, a place that keeps nothing, with no card of
  its own on its page, swings its doors and says one line (`kitEmptyLine` in UI: a sentence with `{name}`, or an object of one
  sentence a kind with `"*"` for a piece with a name of its own; `"{name}: empty."` when the world gives none) in a status line
  inside `#vp`, and opens no page; the doors shut again after 2.6 s or when the hero steps away or leaves the room. With a thing in
  hand the page opens, offering to put it there; a layout without `things` opens its page as ever; a place whose things the world
  could not give is not said to be empty.
- **Measured** (`test/engine.smoke.js`, grep `THE KITCHEN'S FOUR FIXES`), red first on a copy of the tree at mq-v244 and then each
  fault planted in a copy outside the repository: the page in full screen (kept, inside the view, the canvas not resized, drawn
  beside a docked page and not under a covering one, the keys behind it not walking, a plain page still leaving full screen and
  giving it back, the reader going home); the slot (Close and the open place's name alone, the world's word, a press, Enter and
  Space, Escape); the empty line (once, three forms of words, the doors open then shut, stepping away, a thing in hand, a card, no
  things, things that could not be read, a place that keeps a lime); the id (n1, then n2, n2 where n1 is taken, none in a kitchen
  that keeps nothing, the egg put in the new cupboards, drawn in 3D, and the layout laid again). `engine/shapes.js` and
  `engine/engine3d.js` are not touched, so every shape builds as it did.
- **Not done.** The "Which one?" page leaves full screen. A tap on another place while a page is open is not heard (the world is
  covered for the tap). On a screen too narrow to dock the page it covers the whole view, as every page does, and the slot that
  reads Close is under it; the page's own Close and Escape still shut it. No phone measured.

### 2026-11-01 · sprint 7: a kitchen along more than one wall (an L or a U), and every place that keeps things given an id

*(From 2026-11-11 a kitchen may have up to three side walls, so it may stand along all four walls of a room: that day's entry,
below. What follows is sprint 7 as it was built, with two side walls at most.)*

His confirmed goals of 2026-10-31 (a thing in hand put in a piece just added; L- and U-shaped kitchens, along walls only) and
of 2026-11-01 (sprint 7: a tap on any empty square of the back wall or a side wall, the arrows, the line at a wall's end);
`GAMEV` and `CACHE` mq-v246. Meridian declares no kitchen and none of this reaches it.

- **Every place that keeps things has an id** (`engine/kitchen-room.js`, grep `EVERY PLACE THAT KEEPS THINGS HAS AN ID`). A kitchen kept
  before sprint 6 has pieces the builder added with no id, and nothing gave them one later, so a thing in hand could not be put in
  them. `kitchenLay` now gives every plain place with no id, in a layout that hands `things` and `keep`, the first of `n1`, `n2`,
  … that no place has, in the places' order (as `kitGiveId` does for a piece added). It lays a copy and never changes what it was
  handed; the same layout gets the same ids every time, so what is kept by them stays with them until the world keeps the layout
  again. A layout with no things (My kitchen's kind) is given none.
- **Side walls** (`engine/kitchen.js`, `SIDE WALLS`; `engine/kitchen-room.js`, grep `THE SIDE WALLS`). On a wall with gaps a layout may
  name up to two side walls (three from 2026-11-11), `sides: [{squares: [[x,y], …], face}]`, `face` one of north, south, east, west; a place on one says
  `side`, its index, and `col` along that wall's own squares. The check refuses, whole and in one sentence, side walls with gaps
  off, more than two (more than three from 2026-11-11), a key a side wall does not have, a facing off the list, no squares, a square off the map or not `◧` or named
  by any wall already, more than 40 squares in all, a place on a side wall there is none of, or past its squares. Inside the
  engine a side wall's columns are numbered on past the back wall's, so everything that finds a place's square (Open, the tap,
  the swing, the things, the frame, the empty line, Close, full screen) works on them unchanged; what the rules and the world are
  handed counts each wall from 0 (`kitData`). Open is offered from the square a side wall faces. **The corner** where two walls
  meet is on neither wall's list, so no piece stands in it: it is left empty.
- **Facing the room** (`engine/shapes.js`, `face`). `kitchenColumn` hands each piece of a side wall's column its wall's `face`, and
  the seven kitchen pieces turn to it with their back on that wall; the map alone would turn a fridge at a side wall's end to
  face the open floor beside it. Left out, or a name not on the list, every piece reads the map as it always did: every shape
  builds deep-equal on mq-v245 and mq-v246 (181,920 builds, a face left out, `'up'`, `7` and `''` among them).
- **The rules** keep a piece on its own wall: left and right step along it and stop at its ends, up and down stay in its column;
  `moveTo(layout, i, col, wall)` names the wall (left out, the back wall); an add takes the first room on the back wall, then on
  each side wall. With gaps off, or no side walls, every rule answers exactly as before, held by comparing every rule's answer
  with and without `sides` in node.
- **The builder**: with a piece picked, a tap on any empty square of any wall puts it there; ◀ ▶ stay offered at a wall's end on a
  wall with gaps and, pressed there, say one line instead of nothing (`kbWallEnd`, English when the world gives none: "That is
  the end of its wall: to move it further, tap a square along the wall."). The world is handed `sides` with the layout.
- **Measured** (`test/engine.smoke.js`, grep `THE KITCHEN ALONG MORE THAN ONE WALL`), red first with eleven faults planted in a
  copy outside the repository: the rules on a side wall, eleven bad side walls refused whole, a tap onto the side wall, ◀ along
  it and the line at its end, the lower cupboards and a freezer turned to face the room, the slot's Open from the square in
  front, the eggs put there and drawn in 3D, Close, full screen, the empty line, and a kept kitchen's id-less pieces given
  `n1` to `n3` with the eggs put in one.
- **Not done.** No corner piece and no island. The 2D wall views draw a side wall's column as they draw any (from above, and
  from the front). No phone measured.

### 2026-11-02 · sprint 8a: the kitchen's code in a file of its own, the closet as it stood, the piece faced at a corner, and the kitchen's tools

- **A file of its own** (`engine/kitchen-room.js`, written by `engine/boot.js` after `engine.js` and before `engine3d.js`). The
  kitchen layout, the things in a place, the hand, the empty line, where the reader stands, the closet and the builder moved out of
  `engine.js`, 829 lines, as they were (the only difference: the four names `engine.js` reads while it loads, `kitNow`,
  `kitEmptyAt`, `kitBuildReady` and `KITHAND`, are declared in `engine.js` as `var`s, and the slot asks `typeof kitFront` first). The
  kitchens a world declares are laid at the foot of the new file. The worker caches it and the public build lists it.
  **Measured**: a kitchen of twelve columns of every kind, shut and open, and the closet, hash to the same bytes on the engine
  before the move, after it, and at mq-v245.
- **The closet as it stood.** Sprint 7 laid kitchen columns beside the test kitchen's closet, and the closet read the nearest solid
  square that was not a closet as its wall, so its doors turned south. `backToWall` takes a string of letters that are not this
  piece's wall (`apart`), and the closet names the kitchen column. Every other piece calls it as before. **Measured**: the closet's
  parts, a column to its north, equal the parts mq-v245 built with floor there (Taller_Quest 7a49f2a), and equal them no longer
  when the line is taken out.
- **At a corner, the piece faced.** A square in front of two columns offers the column on the square the hero looks at (`dir`): the
  slot names its places, a press opens them, and a gold frame, the builder's, stands round it in 3D and follows a turn and a step.
  Facing neither, or in front of one column, nothing changes.
- **The kitchen's tools** (a layout key `tools: {own, keep}` beside `things` and `keep`; the game keeps its data). A Kitchen button
  inside the view (so full screen keeps it) or the K key opens a panel, beside the room where the view is 760 px wide or more and over
  it where it is not: a search across every place (text, at most 40 characters, never a pattern; each result names its place, the
  places glow gold while results show, a pick opens one), a closed drawer "Past their date (N)", Use soon (within 30 days, today
  in, day 31 out), and Add your own item (a name of at most 40 characters, never one already on the page in either language, in a
  place; renamed, moved and removed, asking first). Each place's page gains "How full?" (kept with the layout through `store`) and
  each thing's count (1 to 99) and an optional date, the things near or past their date first. A thing may carry `date`
  (`YYYY-MM-DD`, a day that exists, else it is refused whole) and `own`. Dates read "Nov 20 · in 18 days", "Nov 2 · 3 days ago",
  "today", the words and the month names the game's. The clock is read in one place, `kitToday()`. A thing taken in hand and put in
  another place takes its date with it; two dates for one thing, the earlier. A reader block a page builds itself (`node`) is the
  one change to `engine.js` besides the hooks (the slot, the keys, the button's follow).
- **Measured** (`test/engine.smoke.js`, grep `THE KITCHEN'S ROOM IN A FILE OF ITS OWN`; `MQ_ONLY_8A=1` runs it alone, in seven
  seconds), red first with twenty-three faults planted in a copy outside the repository: a shape off by one part, the file left out
  of boot or of the worker, the closet's line taken out, the corner offering both or the wrong one or a frame that stays, a
  search as a pattern or as markup or without its glow, the drawer reversed, Use soon's edge at day 29 and at day 31, a name taken
  in one language only or in one case, a date that is any day, the clock read twice, a request leaving the page, a name not
  trimmed, a count under 1, a date lost on the way, and fullness kept through `keep`.
- **Not done.** No picture for an item of the player's own; no second date for one thing; the panel does not narrow the room's
  drawing beside it (it stands over the right of it); no phone measured here (the town's own check takes it at 390 by 844).

- **Review round, 2026-11-02.** The gold frame at a corner was a hairline on the piece's front, which the camera sees edge-on on a side
  wall. The piece faced now also wears a thick gold rim along its top edges and a gold ring on the floor square in front of it
  (`kitFaceMark`); the glow and pick frames are as they were. **Measured**: gold pixels (#F2C230 within 40 a channel) in a crop round the
  piece, 544 at a laptop's size and 149 at a phone's, against 0 and 1 for the hairline; the check asks 200 and 60. Also held now: an own
  item's name is counted in characters (21 emoji), has no direction control (U+202A to 202E, 2066 to 2069, 200E, 200F), a count stops at 99
  and "−" at 1 leaves 1, nothing glows after the room is left, and two things with one date list in name order.

### 2026-11-08 · one list of what a part may say, and a part shaded into a second colour
- **Goal served:** a part can shade into a second colour by its height, worked out as its shape is built; and every reader
  of parts takes its keys from one list, so a key added once is taken everywhere instead of being refused by the next copy.
- **Shipped, the list:** `PARTKEYS`, frozen, inside the shape builder's sentinels in `engine/engine3d.js` (grep `THE ONE LIST
  OF WHAT A PART MAY SAY`): 21 keys, each with its kind (shape, place, size, angle, stretch, colour, glass). The kitchen reads
  from it, on the first part it checks, the keys a thing's part may say (every one but glass, in the order it always
  checked them) and the keys it makes smaller to fit a shelf (the sizes). In this repository the kitchen and the shape gate
  take their keys from it, and no other code here keeps a list of part keys. `test/prims.js` holds the list to the builder:
  frozen, every kind one a reader knows, and exactly the keys the builder reads, no more and no fewer.
- **Shipped, the colour:** `cb` on a part. In `t3BakeParts` each corner takes the mix of `c` and `cb` for its own height as
  the part stands, after its turns: `c` at the part's highest point, `cb` at its lowest, so a leaning part shades by how it
  leans and not along its own axis. Both through the colour theme (`tc`), both under the one material the time of day
  tints. A part without `cb` takes its one colour on every corner, as before; one whose `cb` cannot be read shades to its own.
- **Measured, nothing else moved:** the shape gate builds all 482 distinct literal parts, facing all four doors, byte for byte
  as before, with 21 twins each in one cache. Every object under the scene's group in every world, hashed (geometry bytes,
  material, the pixels of every canvas it is painted with, place, turn, tag), is the same on the engine before the list and
  after both changes: Meridian's 15 worlds (1,398 meshes as it boots, 1,476 with every district open) and El Horno's (38),
  the clock and the dice held still; the control (one engine twice) was the same, and one colour planted one step off in a
  copy was seen, in the one world and the one object that carry it.
- **Measured, the colour:** `test/engine.smoke.js`, grep `THE ONE LIST OF WHAT A PART MAY SAY`: a box, a sphere, a cylinder
  leaning far over and a ring stood on its edge, read corner by corner against the mix for each corner's height, as asked and
  through a colour theme (36, 240, 120 and 504 corners); the mesh the scene is handed carries the bake's colours, on one
  tinted material. Red first on the engine before: the list missing, and each of the four drawn in one colour, in both
  themes. Thirteen plants in a copy outside the repository, each red in its own sentence, and the copy unplanted green:
  shaded upside down, along a part's own axis, outside the theme, dropped by the mesh, a material the time of day never
  reaches, a plain part shaded anyway, the kitchen taking a word for a colour, glass, a key on no list, dropping a size from
  what it takes or from what it shrinks, shrinking an angle, and the list left open.
- **Cost:** no triangle and no draw call. The bake reads a part's corners once more only when the part names `cb`, each time
  the shape is built: once for most things, and on every frame of a door's swing for a kitchen column's things.
- **Not done:** nothing in Meridian draws with `cb` yet, so its look is as it was. No direction other than height; no blend
  across a part's width; no colour per face.

### 2026-11-08 · review: a second colour under the engine's one light, and how far the mesh hash reaches (Chema)
- **Decided the same day:** a part's second colour stays the thing's own colour, as built, for now. A shade that follows the
  light of where a thing stands is left to a later change, and the engine keeps the one place it would come in
  (`t3CornerMix`, grep `THE ONE PLACE A CORNER'S TWO COLOURS ARE MIXED`): told where the thing stands, it reads only the
  part's own two colours today, so nothing on screen changed.
- **Measured, the second colour under the engine's light:** the sun and the ambient give every flat face one value, so `cb`
  is the only thing in a scene that changes with height. On a sphere it equals a sky-and-ground light to four decimals over
  240 corners, through the engine's own bake; a squashed sphere is within 0.10, a box's sides 0.50 off, a flared wall 0.71 off.
- **Measured, what real light would do:** a one-bounce overcast sky, 12,000 rays a point. The whole height gradient comes from
  the light bounced off what a thing stands on, which the engine does not model:

  | What it stands on | A straight side 4.5 tall: mid-height / foot | A wall flaring from 5 to 8 over 6.5: mid-height / foot |
  |---|---|---|
  | pale (albedo 0.8) | 4% / 16% darker | 9% / 34% darker |
  | mid (albedo 0.4) | 3% / 10% | 8% / 26% |
  | black (albedo 0) | no change (±1.5%) | no change (±1.5%) |

  A straight ramp is right at the foot and a few points heavy mid-face. Judge it on the rows the game draws, where a side two
  to twelve rows tall is read by its mean, never on a close-up. One colour carried wherever a thing is put suits one floor:
  on a darker one it is too strong.
- **Even, in the hex a pack writes,** because the vendored three.js is r149 in its legacy colour mode; a move to colour-managed
  three.js changes this along with every other colour. No seam on any face: the colour is linear in height, and height is
  linear across any flat triangle.
- **How far the mesh hash reaches:** every object under the world's group. One colour planted one step off in a copy was seen
  in the stove's drip bowl (one world, one object), and not in the trolley's skirt, because the trolley hangs on the scene
  rather than the world's group (it is built once per page load, again only when a line has another number of cars, and
  only moved each frame), nor in the ofrenda's cloth while the clock was held out of season.
  The lane then ran the hash in season as well (the ofrenda standing, 1,724 meshes, the same as before); the trolley stays
  outside it, unchanged by construction (no part in this repository names `cb`, and a part without one takes the path it
  always took). Walk `T3.scene` too before the hash is used as a gate.
- **Rejected:** the shade on a short foot part instead of a ramp up the side, on the belief that a straight side sees the same
  half of the sky at every height. True of the sky, not of the floor; withdrawn before it ran.
- **Not measured:** a closed cabinet with a shelf above, a lamp, the light from an open door; neither the engine nor the
  simulation models them.

### 2026-11-09 · the review of the one list and the second colour: what the gate and the kitchen held, and what they did not
- **Why:** four reviewers read the pull request, and others tried to refute what they found. Two findings stood: the shape gate
  left every part written with a second colour out of every comparison, and the kitchen took any key the list gained as any
  number. Five more were real: three were shown red here before they were fixed, and two were sentences that were not true.
  The small ones were taken with them.
- **Fixed, the shape gate** (`test/prims.js`, `test/lib/parts.js`): the harvest takes its keys, and which of them are written as
  text, from the one list, and the keys a shape is built from out of `t3Prim`; its own lists are gone, and the gate asks it to
  read a part written with each key. Each key is held to its kind by what the builder draws when that key alone changes (grep
  `WHAT KIND EACH KEY IS`), never by the list being checked. The keys the builder reads come from a Proxy over the parts it
  builds as well as from every `p.<key>`. The one place is asked of a part of every primitive, a leaning one and a pane of
  glass, in six places, standing nowhere among them; today's body may read nothing of where a thing stands; the stand-in light
  must reach the solid and the glass; and every call of `t3MeshOf` in the engine must say where its thing stands. The trolley,
  which moves, says `null`.
- **Fixed, the kitchen** (`engine/kitchen-room.js`, grep `HOW FAR A THING'S PART MAY GO`): one bound for each kind of key; a key
  the list gains is held by its kind's bound, and a key of a kind with no bound is refused in a sentence. A glass part is told
  it would be glass. The engine suite asks each key past each end of its kind's bound, measures every part the kitchen takes
  against the reach it is fitted by (grep `THE REACH A PART IS FITTED BY`), and is red on a shaded part built with no corner.
- **Fixed, the words:** the list's readers in this repository are the kitchen and the shape gate, and no other code here keeps a
  list of part keys; the trolley is built once per page load and only moved each frame; the first entry's plants are
  thirteen, not fourteen (the fourteenth was the copy left unplanted); a shape built again pays the extra pass again; a key
  not on the list changes nothing drawn, but a kitchen refuses its thing.
- **Measured, red first** (each green on the pull request's head before this round, red now, in a copy outside the repository):
  a written part given a second colour under an engine change that draws every second colour upside down ("one of the 131
  cylinders the games draw would look different … The first is content/meridian/art.js:995"); a colour called a size, an arc
  called a size, a torus's tube called an angle; a key read by destructuring, and one read as `p?.sw`; a second mix for cones,
  and one for a thing that stands nowhere; today's mix reading the world or the row; the glass baked without being told where;
  the tile's mesh built without saying where it stands. In the kitchen, with a size the list gains (`wt`): a thing whose part's
  `wt` is 5 or -1 was taken and is refused now, and a box whose `wt` is 0.5, drawn 0.250 from its middle where the kitchen fits
  it as reaching 0.050, is red, as it should be until the fit counts it. Eighteen plants of the engine suite's block and
  sixteen new ones in the gate's self-test, each red in its own sentence; unplanted, both green.
- **Measured, nothing else moved:** the gate builds 482 distinct parts as before (206 escaped, 21 twins each). The kitchen's check
  of one part, over today's keys and thirty values each, answers 630 of 660 parts word for word as before; the other thirty
  carry glass. Every object under the scene's group in every public world, hashed again, is the same as on the engine before
  the list: Meridian's 15 worlds (1,398 meshes as it boots, 1,476 with every district open, 1,724 in season with the ofrenda
  standing) and El Horno's 38.
- **Not done:** the gate reads the engine's calls of `t3MeshOf` as text (a call in a comment is skipped by a simple rule); the
  fit (`kitReach`) still names each primitive's sizes, and that it counts every size is held by the suite, not by the code.

### 2026-11-11 · a kitchen along all four walls of a room, and the column in the camera's way that stays see-through when it is built again

A kitchen may stand along all four walls of a room: its back wall and three side walls, the third the wall nearest the
camera. A column on that wall stands between the 3D camera and the person you steer whenever he works at it, so it is drawn
see-through there, as a tree is. `GAMEV` and `CACHE` mq-v258. Meridian declares no kitchen and none of this reaches it.

- **Three side walls** (`engine/kitchen-room.js`, `KITSIDES`, grep `THE SIDE WALLS`; `engine/kitchen.js`, `SIDESMOST` in `SIDE WALLS`).
  Both limits go from two to three, and nothing else about a side wall changes: only with gaps on, each its squares in order
  and the way it faces from the closed list, every square named once, the walls and the free squares at most 40 together,
  along walls only, no island. The check counts the side walls before it reads a square of any, so a fourth is refused for
  its number. The builder, the rules, the facing, the store and the swing already worked for any number of side walls
  (sprint 7 numbers every side wall's columns on past the back wall's); the two numbers alone held them to two. A corner
  between two side walls is on neither wall's list, as the corner beside the back wall is.
- **Measured before the change**, in the engine test's own corner kitchen (`__s8_corner`, grep `AT A CORNER` in
  `test/engine.smoke.js`) with the camera turned so a column stood between it and him, and in a kitchen along the south wall
  with the camera as a room opens: a kitchen column in the camera's way was never cut down to a stub nor left solid when the
  room was built or he stepped behind it. It went to glass at `T3GHOST` (0.68), writing no depth and drawn after the people,
  by the rule a tree goes by (`t3Reveal`, `t3Near`: a mesh tile is not one of the wall-like pieces, and stands at least a tile
  tall). But the moment it was built again where it stands (its doors swinging open or shut, the gold frame drawn round it at
  a corner, the builder's pick, a thing put in it: `t3Reshape`), it came back solid, opacity 1, writing depth and drawn before
  him, and stayed so until he stepped to another square. The camera's list of what is in its way (`T3.near`, worked out again
  only when he moves or the camera turns) still held the old mesh; the new one took the old one's `userData`, so `t3Reveal`
  dressed it in the old piece's solid material; and a second rebuild disposed that material and took it out of the time of
  day's wash while the piece still wore it.
- **Fixed** (`engine/engine3d.js`, grep `A PIECE BUILT AGAIN IN THE CAMERA'S WAY`). `t3Reshape` puts the new mesh in the old one's
  place among the pieces in the camera's way and lets the old piece's solid and glass materials go with the old piece, so the
  new piece's glass is made from its own material on the next frame, as any piece's is. `t3Reveal`, `t3Near`, `T3GHOST` and the
  stub are untouched: a column in the camera's way is glass at 0.68 as a tree is, stays in its square, keeps its shape, and a
  tap's ray finds it. Only the kitchen builds a piece again, so a world with none is untouched. The rule is in
  `docs/NEW-WORLD.md` §3⅔.
- **Measured, red first** (`test/engine.smoke.js`, grep `THE KITCHEN ALONG FOUR WALLS`). On the tree as it stood, with only the test
  new, the block is red in eleven sentences, among them "a kitchen along the back wall and three side walls, the third the wall
  nearest the camera, was refused (it has 3 side walls, and a kitchen has at most 2), so no piece could be tapped onto its
  third side wall"; "moveTo onto the third side wall's fourth square put the lower cupboards at "there is no side wall "2" in a
  layout with 2""; "once it is opened (its door swung, so its column was built again where it stands), the fridge on the wall
  nearest the camera between the camera and him is drawn solid (its opacity 1, hiding what stands behind it), where it is
  see-through at 0.68, as a tree is"; the same once it is shut again; and the fridge wearing "a colour the time of day no longer
  reaches". As he arrives behind it, it was see-through then too, as measured. The sprint 7 block's refusal of three side walls
  is now its refusal of four. Then seven faults, each planted in a copy of the tree outside the repository and each red in its
  own sentence: the check's limit at two; the rules' limit at two ("a tap on the third side wall's empty square (5,6), with the
  lower cupboards picked, left them at (4,1), the builder saying "there is no side wall "2" in a layout with 2""); the new piece
  not put in the old one's place in the camera's way (solid once opened, and once shut); the old piece's two materials kept on
  the new one (the colour); a kitchen column cut down to a stub as a wall is; a tap's ray that passes through a see-through
  piece; and the glass drawn before the people. Unplanted, green.
- **Not done.** No corner piece and no island, as before. Which wall is nearest the camera is the camera's, not the kitchen's:
  the engine keeps no order among side walls, the camera turns, and a column on any wall is glass whenever it is in the way.
  Seen from the camera as a room opens, the room's own wall behind a kitchen on the south wall (a `#` wall stands 1.10, the
  kitchen 1.00) still covers the lower half of that kitchen: the wall is not in his way, so it is not cut down, and a tap there
  finds the wall (the test taps the fridge's top). No phone measured.

### 2026-11-11 · the person you steer, up close, as a jointed body — first slice, only where a world asks
- **Built** (`engine/engine3d.js`, grep `THE JOINTED BODY`). A world that names `person` in `BODYTAKE` sees the person it steers,
  within `BODYNEAR` (3) squares of the camera's focus, as rounded parts in his own colours on a skeleton of 19 named joints
  (`SKELETONS`, the one place they are kept; `BODYREST` moves one by hand). One maker, `bodyMake(skeleton, look)`, so a skinned
  body can replace the parts later; one walk, `t3BodyPose(body, phase, moving)`, driven by the same `bob` the card walks by:
  each leg reaches for a foot target, lifted while it swings, bent at the knee by two-bone solving onto the ground the engine
  gives under it (`stairLift`), the ankle turned back so the foot lies flat; the arms swing against the legs; standing, all
  rest. Past `BODYNEAR` plus half a square he is his card again. Everyone else keeps their card. `GAMEV` and `CACHE` mq-v259.
  No world in this repository turns it on, so Meridian and the two small worlds are untouched.
- **Measured, red first** (`test/engine.smoke.js`, grep `THE PERSON YOU STEER STANDS AS A JOINTED BODY`), against a page of the
  world with the list added the way a world adds it.
- **Not done.** Other people; a four-legged skeleton and a costume (the data is laid out for both); weights and skinning; hair
  styles past a cap of hair; and the card's rule that a wall never hides the person you steer (#22) — the body stands in the
  depth like any piece. The foot slides a little at full speed: the game steps a square in a quarter second, faster than a
  stride this short can carry.


### 2026-11-11 · the jointed body, second slice — a card's head, a walk that keeps pace with the ground, seen through walls
- **Built** (`engine/engine3d.js`, grep `THE JOINTED BODY`), three things seen in the first picture. **The head**: the skeleton
  carries the head's radius (`head`, kept once; skull, hair and eyes are measured from it) and is rebuilt short-legged under it,
  so his head is the same share of his height as a drawn card's (about 47%), at the same total height. **The walk**: its phase
  is the distance he covers, never the clock (`t3Body`); a foot swings forward for half a cycle and is down for the other half,
  going back exactly as far as he goes forward, so it stays where it was put; arms swing 0.3 radians, not 0.5. **Through walls**:
  after the street is drawn, the depth is cleared and the body drawn again on its own layer (`t3BodyThrough`), as his card is
  drawn through walls; anyone whose card stands nearer the camera is drawn again over him, only where he is. Down a hole, or
  while the drone is steered, he stands in the depth, as his card does. `GAMEV` and `CACHE` mq-v260. No world in this
  repository turns the body on, so Meridian and the two small worlds are untouched.
- **Measured, red first** on mq-v259 (`test/engine.smoke.js`, grep `THE PERSON YOU STEER STANDS AS A JOINTED BODY`): the head's
  share against a card painted in the page; a foot that is down, walked 2.5 squares a hundredth at a time; and a wall-sized block
  between him and the camera, with the street still drawn around him.
- **Not done.** The pace is honest and fast: the game steps a square in a quarter second, and a stride a walk's angles allow on
  legs this short covers about a third of a square a cycle, so up close at full speed he takes about 23 steps a second. A
  calm walk at that speed needs the person to move slower up close, or longer legs than a card's; neither was asked here.
- **Then, a natural pace** (the owner's decision: proportions kept, feet may glide): steps a second follow his speed, held between `BODYSTEPS` (2 and 5), from the distance and time handed to `t3Body`, never the clock inside the pose; standing, he rests as before.
- **Measured, red first** on the first mq-v260: at the game's speed about 23 steps a second where 5 is the most; slowly, under 2; a foot always down and none in the ground. A copy with the limits removed is red in the upper sentence.

### 2026-12-05 · the ground baked in blocks for a long world — written down afterwards (2026-12-12)
- **Why this entry is late.** Built, checked and merged with its note in the version list (mq-v324), never entered here;
  put together on 2026-12-12 from that note and the engine's own comment (`engine/engine3d.js`, grep `THE GROUND IN BLOCKS`).
- **The problem.** Every world's floor was one baked picture, and the sharpness every world is baked at is lowered until the
  largest floor fits. A world some hundreds of tiles long cannot fit at all, and on the way down it would have taken the
  sharpness of every other world with it.
- **Built.** A world with a side longer than 64 tiles (`GROUNDBIG`) bakes its floor in square blocks of 64 tiles. The blocks
  within 32 tiles of what the camera looks at are built, all of them when the world is built and then at most one a frame,
  nearest first; a block farther than 48 tiles is freed. The gap between the two keeps a player walking along a block's edge
  from building and freeing the same block frame after frame. Each block is painted by the same tile pass as the single
  picture, with one tile of its neighbours painted round it, so two blocks meet pixel for pixel; without that border a line
  along every block's edge read differently from the floor beside it (measured then: 7.9% of the pixels along the edge, 1.3%
  along a tile's edge inside a block). Such a world is left out of the measure that sets every other world's sharpness.
- **Who it changes.** Every world no side of which is longer than 64 tiles takes the single picture exactly as before. The
  largest world in each pack, measured 2026-12-05: 30 by 16 tiles in Meridian, 9 by 7 in the oven world, 9 by 6 in the gauge.
- **Measured.** `test/engine.smoke.js`, grep `THE GROUND IN BLOCKS`. The cost of a long world's blocks was not entered here.

### 2026-12-05 to 2026-12-12 · buildings from outlines: the shape, its roof, its fronts, its window displays and the ledge — written down afterwards (2026-12-12)
- **Why this entry is late.** Each step was built, checked and merged with its note in the game's version list
  (`content/meridian/config.js`) and its paragraph in `docs/NEW-WORLD.md`, but none was entered here. This entry is put
  together on 2026-12-12 from those notes and from the code as it stands; nothing was measured again for it, and what was not
  recorded at the time is said so.
- **The shape** (mq-v323, 2026-12-05, the owner's confirmed goal of that day; `engine/engine.js`, grep
  `BUILDINGS FROM OUTLINES`). A building laid as a ring of corners over the tiles, on whole or half tiles, rather than as
  tiles. Every tile whose centre is inside is stamped with the reserved solid letter `▓`, so walking, bumping and the reach
  audits need nothing new. The 3D camera stands one mesh per building from the shape, and the cutaway ghosts the one
  building that hides the player. The flat cameras and the map paint the footprint in its own colours.
- **Roofs** (mq-v329, 2026-12-07; grep `ROOFS (mq-v329`). Flat with a low wall round its edge, hip, gable along x or y, or a
  tower's spire, each part of the building's one mesh, its slopes lit by their own tilt. The cutaway and a tile's height ask
  the roof where they cross it.
- **Fronts** (mq-v330, 2026-12-08; grep `FRONTS (mq-v330`). A kit of pieces along a side, under one cornice, band and
  pillars: a bay with its arched window and shuttered upper window, a tall entrance block with its round arch, a fan window on
  slim columns, and plain stucco. Then mq-v334 (2026-12-09): a one-storey arched shop bay (`arch`) and a sloped clay-tile band
  at the eave (`tiles`), which stops at an entrance block. Then mq-v335 (2026-12-09): a shallow blind arch (`niche`), a tall
  arched way into a covered walkway (`portal`, the look only), and an arched parapet on an entrance block (`crest`).
- **Window displays** (mq-v331, 2026-12-08; `engine/engine3d.js`, grep `THE WINDOW DISPLAYS`). A bay may say one of six
  kinds (clothes, shoes, sport, bags, jewellery, cafe): a shallow glass case standing out from the wall, with a lit back
  panel, a stage, a light bar, clear glass, and its goods on shelves and stands. The panel and the bar keep their light at
  night. Among the parts the shape builder bakes, the goods alone are drawn finer (a ball 20 round instead of 8, a cylinder 24
  instead of 10), since they are seen up close behind glass; the only other finer ball is a plant ball whose file asks for
  one (mq-v332).
- **The ledge** (mq-v357, 2026-12-12; grep `OLLEDGE`). A flat roof may carry a heavy ledge in place of its low wall,
  sticking out 0.05 to 0.6 tiles beyond every side and 0.1 to 0.6 thick, its top at the roof's own, so nothing stands above it.
- **Cost.** Triangles were not counted for this log when these were built. The roof, the fronts and the ledge are part of
  the building's one mesh, so they add no draw, except that a window display adds two meshes of its own, its glass and
  its light (the light is not dimmed by the night).
- **Measured, red first.** `node test/lib/outlines.js` (no browser) plants every rule of the shape, the roofs and the fronts,
  measures every kind, and holds a building with no roof and no fronts byte for byte to the engine before each step.
  `test/engine.smoke.js` (grep `outlines:`) stands buildings on pages of their own in every camera. No world here declares an
  outline, so after every step every world drew exactly as before.
- **Not done.** The map and the flat cameras show a building's footprint, not its roof or its front, for now, as today.
  The shop's inside behind a display is not built.

### 2026-12-06 to 2026-12-10 · plants grown from files, the street's five pieces, and the motorbike's first shape — written down afterwards (2026-12-12)
- **Why this entry is late.** As the buildings-from-outlines entry above: built, checked and merged with their notes in the version list, never
  entered here. Put together on 2026-12-12 from those notes and the code; nothing measured again.
- **Plants made of leaves** (mq-v325, 2026-12-06; `engine/engine3d.js`, grep `PLANTS MADE OF LEAVES`). The engine builds a
  plant from a plant file read as data (`content/<world>/plants/<kind>.json`, never run): the five primitives, one leaf of a
  named shape (`leaf`), and a cloud of them (`leaf_fill`). A file with any fault is refused whole. Then, 2026-12-07: a plant
  far away is drawn lighter, each leaf a card of four triangles, its inner leaves left out and the rest a little bigger, and
  many copies of one plant are drawn in three draws (mq-v326, grep `PLANTVIEW`); a cloud can follow a branch's own path,
  2 to 32 points with a droop, so each branch carries its own leaves (mq-v327); and the dials, leaves, trunk and branches,
  locked unless a world says exactly `const PLANTDIALS=true;` (mq-v328, grep `THE PLANT DIALS`). Then, 2026-12-08: how round
  a ball is drawn, holes in a cloud, a leaf keeping its own shading, leaves in a cone's layers for the conifers, and twelve
  more leaf shapes (mq-v332; its version note says fourteen, and the engine holds twelve dated that day). Then, 2026-12-10: a pleated fan leaf for the test garden's fan palm (mq-v338).
- **The street's five** (mq-v333, merged 2026-12-08; its version note says 2026-12-09). A lamp post, a bowl planter, an urn, a bench and a short post, plain shapes
  in the library, bound to the letters `⫯ ◡ ⚱ ⨅ ⊺`, which no world laid before, and taken only by a world that names them in
  `SHAPETAKE`.
- **The motorbike's first shape** (mq-v350, 2026-12-10; it was mq-v344 when its pull request opened). A small electric
  motorbike for one rider (`SHAPES.motorbike`), bound to no letter, its wheels parts of their own, with named places for a
  rider's seat, grips and feet. Its second step, bigger with mirrors, a round headlight and a black colourway, is the entry
  of 2026-12-11 below.
- **Cost.** The plants' costs are held by their own check (`node test/plants.js`: a ceiling on the triangles of each leaf
  shape and of each plant) and timed on the test garden's timing page (`test/garden-timing.html`), not entered here. The street's five and the motorbike's first shape were not counted for
  this log.
- **Not done.** No world grows a plant from a file, takes the street's five, or takes the motorbike, so no world here draws
  any of them yet.

### 2026-12-10 to 2026-12-11 · the walkway's structures: five pieces bigger than a tile, stood in a world, drawn in 3D — written down afterwards (2026-12-12)
- **Why this entry is late.** As the buildings-from-outlines entry above: built, checked and merged with their notes in the
  version list, never entered here; put together on 2026-12-12 from those notes and the code.
- **The pieces** (2026-12-10; `engine/shapes.js`, grep `THE WALKWAY'S STRUCTURES`). Pieces of the shape library bigger than
  a tile, bound to no letter, each saying its footprint (`span`, width by depth in tiles) and where it stands (`at`): a corner
  porch of arches (mq-v341, 2.9 by 2.3, at a building's front), an arcade of three round arches across a walkway (mq-v342,
  4 by 0.7), a tall open timber canopy (mq-v348, 4 by 4), a pergola on round columns (mq-v349, 2.3 by 1.5, at a front) and a
  raised planter bed with a scalloped edge (mq-v349, 2 by 0.9, on the ground). Then their settings: the porch's walled side
  (a plain wall, a doorway or a window) and which corners carry finials (mq-v351); the arcade's depth, a quarter of a tile to
  a tile and a half, half a tile when nothing says it (mq-v352); the planter bed planted by name with a plant the library
  already grows, a small one in two staggered rows and a wider one in one row, a tree turned down with a sentence (mq-v353).
  Only a test page stands them (`test/structures.html`).
- **Stood in a world** (mq-v354, 2026-12-11; `engine/engine.js`, grep `STRUCTURES STOOD IN A WORLD`). A pack says
  `STRUCTURES` by world. Only a post or a pier stops a person: the tiles it shuts alone are stamped with the reserved solid
  letter `▒`, every other tile under it is walked as floor, and `▒` is drawn as floor in every camera. Every part that says
  it is a top is kept, so a later snow layer can find it. A declaration with any fault stands nothing.
- **Drawn in 3D** (mq-v356, 2026-12-11; `engine/engine3d.js`, grep `STRUCTURES IN 3D`). One mesh each, built from the very
  parts the walking rule read, its lamps lit at night, and it goes to glass as one when it stands between the player and the
  camera.
- **Pictures** (`docs/mocks/2026-12-12-walkway-structures/`, taken 2026-12-12 for this entry, not when they were built):
  each structure in the game's own camera at phone size (390 by 844), from the test page (`test/structures.html`,
  `?piece=<name>&view=game`), a person 1.8 m tall standing in front of it; the planter bed planted with marigolds. The
  canopy's sign carries the test page's own invented name.
- **Cost.** Not counted for this log at the time.
- **Measured, red first.** `node test/structures.js` (no browser) builds every piece through the engine's own shape
  builder and asks each the same questions, its footprint, where it stands and that nothing a build does stays behind; `node test/lib/structures-seam.js` (no browser) holds every rule of the seam to a red on its own plant.
- **Not done.** The map and the flat cameras show no structure, for now, as today. No world stands one yet.

### 2026-12-11 · the motorbike, about 1.2 times bigger, with two small round mirrors, a round headlight and a black colourway — built, and kept (merged 2026-12-11)
- **The ask** (the owner's confirmed answers of 2026-12-11, on `SHAPES.motorbike`, bound to no letter and laid by no world):
  make it about 1.2 times bigger so it reads as a motorbike at phone size beside the people's heads; keep all three
  colourways; give it two small round mirrors on stalks, shown to him in pictures before they are kept; and give it no map
  letter. Then, having seen the first pictures: keep the size and the mirrors; make the headlight round and less pointed,
  a round lamp about the size it was in a thin silver ring, on every colourway; and add a fourth colourway beside the three,
  which stay as they are: a flat near-black body that still reads under the game's light, plain silver-grey metal, no
  stripes or trim and nothing over the top, with a plain name like the others'. Then, having seen the black one with a
  shine tried on its metal: keep that shine on the black colourway's silver parts, near-white at the top of each to a dark
  grey at its foot, and leave the other three colourways as they are.
- **Built** (`engine/shapes.js`, grep `const BIKE=`). Every number in the bike is still drawn at the size the person's legs
  ask, and the built bike and its named points are `SIZE` (1.2) times that together, about the bike's middle on the floor
  (`grow`: every place and size key, the turns and stretches kept, so the shape is the same shape). Its seat's top is now
  level with his hips (0.30), its grips at about 0.37, its length about 0.71 and its wheels about 0.235 across. Two mirrors
  about 0.04 across stand on thin stalks from the handlebar just inside each grip, angled back toward the rider, their tops
  at about 0.468, 0.083 over the grips; they are not among the parts whose tops face the sky. The first three colourways are
  untouched and their mirrors are the same grey and glass in all three. `GAMEV` and `CACHE` mq-v355. No world takes it, so
  no world changed.
- **The round headlight** (grep `LAMPTIP`), made as a lamp is: a round lens, domed a little, set in the fairing's nose and
  facing where the nose faces, and a thin ring of bright metal round its rim (`headlight_ring`, a torus, its own part). The
  pointed one was a stretched ball about 0.073 across and 0.037 tall; the round face is about 0.046 across, 0.054 with its
  ring, the same silver as the fork on the first three colourways and the black one's metal on the fourth. The lamp now
  sits a hair proud of the fairing's skin (`LAMP` z 0.226 → 0.229, the ring following it, as it is placed from the lamp):
  at 0.226 a speck of the fairing's colour showed through at the bottom of the lens inside its ring, on the red bike and
  the black one alike, and at 0.229 the ring is whole all round on both (`after-lamp-zoom.png`, the lamp at eight times the
  pixels, before and after). Its size and shape are unchanged.
- **The fourth colourway, black and silver** (`SHAPES.motorbike.colourways`, the bike's own frozen list of the four, which the
  test garage reads). Two more things a world may hand the bike: `metal`, the bright metal a rider sees (the fork's legs,
  the headlight's ring, the handlebar, the mirrors' shells and stalks), and `stripes:false`, which leaves the two stripes
  off. The black one is body `#3A3B40`, trim and metal `#B8BCC2`, no stripes; every other part is the first colourway's,
  part for part. The value is planned into the parts, as the light gives only top 1.00 to the far side 0.66: the tyres, the
  seat (`#2A2A2E` to `#1C1C20`) and the battery are the darkest things on it, then the body (about 0.23 of white) and the
  frame, then the metal (about 0.73), so the body stays a step lighter than the seat it meets. It has no exhaust to make
  silver: it is electric and never had one.
- **The shine on the black one's metal** (grep `THE SHINE ON BRIGHT METAL`). It is the painted kind: each part handed the
  colourway's metal colour (the fork's legs, the headlight's ring, the handlebar, the mirrors' shells and stalks, and the
  rims, spokes and discs, which wear the same silver) is given the engine's second colour, `cb`, so it shades from `#F4F6F8`
  (about 0.96 of white) at its top to `#4A4E55` (about 0.30) at its foot, as polished metal shows the sky above it and the
  ground below it. No engine change: `cb` is what the builder already does for the seat and the battery, and the light is
  untouched. The colours are the ones tried, kept as they were: in the retaken frames the fork's legs read as polished tubes,
  white at the clamp and grey at the sliders, the rims bright on top and darker underneath, and the body stays one flat
  near-black, so the pictures gave no reason to tune them. The other three colourways have no metal handed to them and
  carry no shine, as before.
- **Cost.** 2752 → 3320 triangles (`test/engine.smoke.js`'s count; the mirrors 400 of it, the headlight's ring 168), 3296 in
  black (no stripes); draw calls unchanged, one solid mesh and one glass. The shine and the lamp's move add none: a second
  colour is a colour per corner, not a triangle.
- **Measured, red first** (`test/engine.smoke.js`, grep `THE MOTORBIKE`). One bound moved on purpose, said in the check's
  own comment: the seat's top, once between his knee and his hips, is read from 0.95 to 1.1 of his hips' height, so the old size
  and a bike grown to 1.4 are both red. Every ratio (wheels and length to the seat) and every other bound is as tight as it
  was. New: both mirrors and stalks exist, each on its own side, over its own grip, higher than its grip and at most 0.12
  over it (a short stalk), under his head, small, inside its square, stalks rising from the handlebar, no mirror among the
  tops; and a colour in the bike's own drawing that is not `#rrggbb` is named with its part, alone (the sentence about colours
  handed to it is not said beside it, so a bad colour of its own points at its own cause). Then: its headlight's face is
  as wide as it is tall within 0.15 either way, and 0.035 to 0.065 across, with a ring of its own centred round it, round
  too, and silver-grey on every colourway; it names four colourways, frozen, the first three exactly as they were; built
  in each, its body is that colourway's body colour and its stripes its trim; exactly one is near-black, and that one's body
  is over 0.15 of white and lighter than its seat, its fork's legs, its wheels but their tyres, its handlebar, its mirrors
  and its ring are silver-grey (no more than 0.08 between channels, 0.5 to 0.92 of white), it has no stripes, and it is
  the first colourway's bike part for part without them; and a `metal` that is not a colour, or `stripes` that is not
  `false`, leaves it the same bike. `test/prims.js` fails when
  `grow`'s list of keys and the place and size keys of the one list of what a part may say differ. Each fault planted in a
  copy outside the repository; the first round found a mirror raised near the rider's chin passed and a bad glass colour was
  reported as a filter fault, and both were closed and planted again red. The second round planted 23 faults in a copy
  outside the repository, among them the old pointed lamp, a ring left off, too small, stretched or red, a lamp shrunk to
  0.028, the black body pure black, mid grey or darker than its seat, gold or dark metal, a bar, mirrors or fork sliders
  that ignore the metal, stripes kept, a part added to the black one only, a body part in the trim, a first colourway
  changed by one step, a list of three or not frozen, a bad metal or `stripes:0` taken; every one was red in its own
  sentence, and the nothing-planted run was green. Then the shine: on the black colourway every part its metal reaches (each
  part whose colour changes when its metal is taken away) has a second colour, both grey, its top over 0.85 of white, its
  foot under 0.45, and its top lighter than its foot by at least 0.4 of white (it is drawn 0.66 apart); no part of its body
  carries a second colour; the other three colourways carry none on their metal; and the ring and the black one's metal
  count as bright metal when plain silver-grey or shined. Four faults planted in a copy outside the repository, each red in
  its own sentence: the shine left off, the shine upside down (dark top, light foot), a shine on the spine's cover where a
  tank would be, and the shine put on the red colourway's fork and ring; the nothing-planted run was green.
- **The pictures** (`docs/mocks/2026-12-11-motorbike-size-mirrors/`, the test garage, `test/garage.html`, at phone width):
  side, front, back, the colourways and the game's camera, before and after, each beside a stand-in person; the after
  frames show the round headlight and all four colourways, and two more show the black one from the front and in the
  game's camera (`after-front-black.png`, `after-game-black.png`). The after frames were taken again with the shine and the
  lamp's move, with one more of the black one side on (`after-side-black.png`) and the lamp enlarged, before its move and
  after, red and black (`after-lamp-zoom.png`). A colourway is chosen on the page with `?way=0` to `3`. The garage's
  camera is fitted to all eight corners of each box (it was fitted to two, and cut the tail off in front view) and each
  colourway's name floats over its own bike.
- **Not done.** The owner has seen the pictures of the size, the mirrors and the shine; he has not yet seen the frames taken
  again after the lamp's move, and the pull request waits for his yes on them. No world lays the bike, so it has not been seen in a street; no rider sits on it (a later step), the mirrors
  reflect nothing, and at the game's camera they read as two dark dots (silver ones on the black bike). The shine is paint,
  not a reflection: it does not move with the camera or the sun, and it is on the black colourway only. No phone measured.

### 2026-12-12 · a gable on any four corners, its two ends named (mq-v358)
- **The ask** (the owner's confirmed choice of 2026-12-12: roofs that come close to the real buildings, laid in four-cornered
  sections; this is the first section, the gable). A gable stood only on a rectangle with its sides along x and y, and most
  real buildings along a street have a slanted side or no two sides alike.
- **Built** (`engine/engine.js`, grep `A GABLE THAT SAYS ITS ENDS`; `engine/engine3d.js`, `t3Roof`). A gable may say `ends`
  (0 to 3) in place of `along`: that side and the side across from it are its two end walls, each peaked at its middle at
  `h + rise`, and the ridge runs from the one peak to the other. Each slope runs from an eave to the ridge as two triangles;
  where the eave does not run alongside the ridge its four corners are not flat, and it is folded on the diagonal that
  creases it upward, never into a hollow. One function lays the triangles (`olGableTris`), and both the 3D camera and the
  height every camera asks (`olRoofAt`, so the cutaway and a tile's height) read them, so the two cannot drift apart. It
  takes any four corners that turn the same way; three corners or six, a corner turned inward, a corner on a straight run,
  ends that are no side (4, -1, 0.5, "1", null), and `along` and `ends` both are each refused in a sentence, and the outline
  stands nothing. A gable that says `along` is built exactly as before. Cost: six triangles, as a gable along an axis, in
  the building's one mesh; no draw of its own.
- **Checked** (`node test/lib/outlines.js`, no browser). 12 new plants, each refused for its own reason, and 4 new good
  roofs named nothing; three buildings measured (the slanted ring with its ends on its slanted side and the side across,
  the same ring with its ends on the two sides that run alongside, and four corners with no two sides alongside): 14
  triangles each, an end wall on each named side and none on the others, a peak over each end's middle, the mesh's height
  equal to the height asked over a quarter-tile grid, each slope the higher of its two ways of folding, the eave's height
  asked just off every side, and on a rectangle the gable with its ends on sides 0 and 2 equal to the gable along y (1 and
  3, along x) over every point. Fourteen faults planted in a copy outside the repository, each red in its own sentence: the
  fold left one way, the fold into a hollow, the ends a side off, the height not asking the triangles, the end walls in the
  roof's colour, no end walls, `along` and `ends` both taken, a corner turned inward taken, a corner on a straight run
  taken, ends of 4 taken, the ridge's ends at a corner instead of a side's middle, the faces turned from the wrong inside
  point, a height off the ring above the eave, and the old roofs' clamp dropped. The first round found the clamp on this
  roof's height could never act; it was taken out, and the check that the eave's height is asked off the ring was added and
  planted red. It also found that a gable along an axis answers its ridge's height past its end walls (as it has since
  mq-v329; nothing asks a roof off its own ring), so that check asks the long sides of such a gable only.
- **The pictures** (`docs/mocks/2026-12-12-gable-four-corners/`, the 3D camera at phone size from four turns): a gable on a
  building with one slanted side, one on four corners with no two sides alike, and a gable along x on a rectangle beside
  them as it was, planted on plain floor by the picture script, in no pack.
- **Not done.** No world lays one yet: a building of five to sixteen corners takes its roof as several four-cornered
  sections, which comes in the next step. The browser part of the outline check plants no gable that says its ends
  (the height a tile and the cutaway ask is the same function the node part holds to the mesh). No phone measured.

### 2026-12-12 · a roof built in sections, over a building of many corners (mq-v359)
- **The ask** (the owner's confirmed choice of 2026-12-12: roofs that come close to the real buildings, laid in four-cornered
  sections as a real roof is built; the gable on any four corners, mq-v358, was the first piece). Most buildings along a real
  street have five to sixteen corners and many turn inward, and no single sloped roof the engine knew could stand on them.
- **Built** (`engine/engine.js`, grep `A ROOF IN SECTIONS`; `engine/engine3d.js`, `t3Roof`). A roof may say
  `{kind:"sections", sections:[…], c?}`: each section is a gable (`along` or `ends`) or a hip of its own on four corners of its
  own, each on a whole or a half tile. Its eaves stand at `h` on the building's flat top, which stays wherever no section
  covers it, so a corner the sections leave shows as flat roof and never as a hole; sections may cross, as the two halves of
  a cross gable do, and where they cross the higher slope shows (a valley, as on a real roof). Each section is asked and
  built as the roof of its kind on a ring of its own (`olSect`), so a section is exactly the roof it would be on its own: the
  check holds one section on a ring to the plain roof on that ring, triangle for triangle. A section must lie within the
  building: every side of it, cut wherever it meets the ring, within the ring (`olSegIn`), so a side that leaves through a
  notch and comes back is refused, and one that runs along the ring's edge is not. 1 to 12 sections (`OLSECTMAX`, the
  session's number, about seven being enough for sixteen corners). Cost: each section's own triangles (a gable 6, a hip 6, or 4
  on a square) and the flat top's, in the building's one mesh; no draw of its own.
- **Checked** (`node test/lib/outlines.js`, no browser; its browser part plants two roofs in sections on a page of its own and
  asks every camera, the map, the cutaway and the height of each tile). 37 new plants each refused in its own sentence, and 7
  new good roofs named nothing; five roofs in sections measured (their triangles, their top, the flat top kept, every slope
  in its own section's colour, and the height asked and drawn the highest section over every point, on a quarter-tile grid and
  on the whole and half lines where a tile's middle and a section's side lie), and three roofs in one section held to the
  plain roof. Run against the skeleton before its bodies were written, it went red. Twenty-five faults then planted in copies
  outside the repository: nineteen red at once; one changed nothing anyone can see (the building's wall colour handed to a
  section, which no reader of a gable or a hip reads); five stayed green, and each was a hole in the check, closed and planted
  red again: the cut where a side crosses the ring, the cut where it meets a corner (neither was needed by the one plant that
  ran outside, whose middle was already outside), the tallest section listed first in every roof, the words after the comma
  in an unknown kind's sentence, and no height asked on a section's own edge, where a tile's middle falls. An independent
  review found that a section whose corners are written out of their order (a bow tie) passed every test, since it has no
  area; it is now refused, as a building's own ring is, and planted red both ways.
- **Not done.** No world lays a roof in sections yet; laying them on real buildings comes next, read from pictures of the
  street. Two sections that lay the same slope twice (one ridge said twice, overlapping along it) draw it twice and may
  flicker where their colours differ; nothing refuses it. The flat cameras and the map show the roof's `c` (left out, the
  cap) over the whole building, as for any sloped roof, even where every section says its own. No phone measured.

### 2026-12-16 · the motorbike parked in 3D, lit by the hour (mq-v362)
- **Asked** (the motorbike ride's steps, confirmed by the owner on 2026-12-14, step 3 of 17): the motorbike a world parks
  stands in the 3D camera on its square, lit by the hour as the street is, with pictures of the red-and-cream motorbike four
  ways by day and by night. Nothing else of the ride: it is not in the way (step 4), the flat cameras draw nothing of it
  (their own slice, at the end), it has no lights of its own and no shadow (step 15).
- **Built** (`engine/engine3d.js`, grep `THE MOTORBIKE PARKED IN 3D`, `t3Bike`, called once from `t3Build` right after the
  structures). Where the boot parked one (`BIKEPARK.at`, engine/engine.js, grep `THE MOTORBIKE AT BOOT`) in the world being
  built, the library's own motorbike in the colourway it names, `SHAPES.motorbike(c)`, goes through the shape builder
  (`t3MeshOf`) as a structure does: one mesh in one material the hour washes, its screen a see-through child; it stands on
  the middle of its square, turned about the upright so the library's `.front` points the way `BIKETURN` names, worked out
  from DIRS and `.front` with no angles of its own. Its tag says no tile, so nothing that asks what stands on a tile counts
  it: it hides nobody and never goes to glass, and the hero still walks through its square. With nothing parked, or parked
  in another world, it builds nothing and every 3D frame is the engine's before it, byte for byte. `GAMEV` and `CACHE`
  mq-v362. No world parks one, so no world changed.
- **Cost**: 3320 triangles in red and cream, teal and graphite, and white and blue, 3296 in black and silver (no stripes);
  two draw calls, the body and the screen (a frame of the test street makes 200 with it and 198 without).
- **Checked** (`node test/lib/bike-3d.js --index <shell> [--base <ref>]`, also from test/engine.smoke.js's street part). On
  bike-boot's test street, a BIKEAT declared as a pack declares it: every turn and every colourway and none named, in both
  worlds; the mesh vertex for vertex the library's built by t3MeshOf; its place, its floor and its front; its materials
  washed by the hour and its own pixels darker and bluer at 22:00; nothing else in either world, nothing a flat camera draws,
  no row and nothing that can hide him changed; once when walked back into and once when rebuilt; the pack as it ships and
  the street with none held to the base engine. Each sentence red on a plant of its own (the check's header, PLANTED).
- **Looked at** (`docs/mocks/2026-12-16-ride-step-3/`, eight pictures at phone size, the hero beside it, turns 0 to 3, noon
  and 22:00). It stands whole on the floor, the way each turn says, red with cream rims by day and darker and bluer by
  night, about knee to waist high beside the hero. At phone size it is small, about 22 points long beside a hero about 26
  points tall, and seen head on or tail on (turns 0 and 2) it is a narrow upright sliver.
- **Not done.** No world parks one. It is not in the way and nobody walks round it (steps 4 and 5); the flat cameras and the
  map draw nothing of it; its headlight and tail light are not lit at night and there is no shadow under it (step 15: the
  hero stands on a soft round shadow and it does not, so it reads a little lighter on the ground than he does); it does not
  lean on its stand; a tap in the 3D picture (t3Pick) can land on it, which only a kitchen world reads, and there a tap on it
  opens nothing. No phone measured.

### 2026-12-17 · the motorbike parked in 3D is in your way (mq-v363, mq-v364)
- **Asked** (the motorbike ride's steps, confirmed by the owner on 2026-12-14, step 4 of 17): in the 3D camera the parked
  motorbike is in the way, as a wall is; in a flat camera, which draws nothing of it yet, its square is walked over as before.
  Nothing else of the ride: nobody who wanders walks round it yet (step 5), nobody gets on it (step 8).
- **Built** (`engine/engine.js`, grep `THE MOTORBIKE IN YOUR WAY`). `bikeInWay(x,y)` is true only on the square where the
  motorbike is parked, in the world it is parked in, while the 3D camera is really drawing it: the camera is 3D, three.js is
  here and the 3D has not been given up (`T3.fail`, which sends the camera to the flat front view). It reads `BIKEPARK` and
  never writes it. The step alone asks it (`tryStep`, beside `isSolid`): a step into it turns you to face it without moving,
  as a wall does. ASSUMED, said in the code: arriving or loading onto its square, or turning the camera to 3D while standing
  there, leaves you there, free to step off; the arrival, load and growth rescues do not ask it and do not change.
  `GAMEV` and `CACHE` mq-v363 (the question), then mq-v364 (the step asks it). No world parks one, so no step changed.
- **Checked.** `test/lib/bike-seam.js` reads the block as a second reader beside the 3D drawing: its mark, its function, the
  one name it reads and that it only reads it; red with the block missing, and on four plants (a write inside it, a read just
  outside it, its mark taken off, a name it does not read). `test/lib/bike-3d.js` sentence 11, on the test street: in 3D a
  step into it turns him where he stands; it is in the way on its own square alone, in its own world alone, and not once the
  3D is given up; in the top camera he walks onto its square; the pack as it ships is in the way nowhere in 3D (3432
  squares). Red on five plants, each alone (the step not asking it; every camera; every world; the 3D given up; its whole
  row). About 27 seconds alone.
- **Cost**: none drawn; one question per step.
- **Looked at** (`docs/mocks/2026-12-17-ride-step-4/`, two pictures at phone size, noon, red and cream, turn 0). In 3D, after a
  step east into it, he stands on the square beside it with the motorbike at his side; in the top camera, after the same step,
  he stands on its square and nothing is drawn there. In both his figure still faces the camera: the pictures are taken with
  the game's loop off, and the loop is what turns the figure; the check reads the way he faces from the game itself.
- **Not done.** Nobody who wanders walks round it (step 5); a walker who wanders into its square in 3D still stands in it.
  The front and iso cameras draw nothing of it, so it is never in the way there. No phone measured.

### 2026-12-17 · seated on the motorbike in 3D (mq-v368, mq-v369)
- **Asked** (the motorbike ride's steps, confirmed by the owner on 2026-12-14, step 7 of 17): while the motorbike is ridden, his
  3D body sits on it, turned the way it faces, at every height of his body. Nothing turns riding on yet: getting on and off is
  step 8, so nothing changes in play.
- **Built.** `engine/engine.js`, grep `THE MOTORBIKE RIDDEN`: `BIKERIDE` (on or off), written in its block alone, and
  `bikeRidden()`, which answers the place the motorbike is parked in this world while it is on, and null otherwise.
  `engine/engine3d.js`, grep `SEATED`: `t3BikeSeat(B)` sets his body on the bike's square at the seat the shape library gives
  (`SHAPES.motorbike.points.seat`, turned as the bike is turned), facing the bike's way, its hips raised to the seat's height
  plus `SITLIFT` (0.03) by a crouch below 0; his feet stay on the ground, so his legs hang, bent only where they are longer than
  the seat is high. `t3Body` asks it each frame; while seated he does not walk and the petal moment waits. ASSUMED, said in
  the code: his hands stay at his sides until a later step reaches them to the grips; changing world while on leaves it on,
  and it answers null until a world that parks it. `GAMEV` and `CACHE` mq-v368 (the state), then mq-v369 (the seat).
- **Checked.** `test/lib/bike-seam.js` reads two more blocks: the ridden state (its own `BIKERIDE` written there and nowhere
  else, read elsewhere through `bikeRidden()` alone, `BIKEPARK` only read) and the seat (it reads `BIKETURN` and nothing else);
  red with the block missing and on four plants. `test/lib/bike-3d.js` sentence 13, on the test street, turns 0 and 1, heights
  0.75, 1 and 1.25: ridden, his hips sit 0 to 0.08 above the seat (0.030 measured) and within 0.02 of it across the ground
  (0.000), facing the bike's way, worked out from the way it faces rather than by the engine's own turn; set off, he stands
  where he was and the frame is the one drawn before; ridden in no other world. Red on the old engine and on six plants (not
  seated, too high, the seat on the wrong end, facing backward, left raised after getting off, ridden in every world). A world
  that takes no body for him (the gauge's) says so and seats none.
- **Cost**: none drawn; one question a frame while his body stands.
- **Looked at** (`docs/mocks/2026-12-17-ride-step-7/`, a tablet-size page at noon, red and cream, turn 1, side on). At all
  three heights he sits on the seat facing the bike's front, his feet down on the ground beside it, as a rider stopped does.
  At 1.25 he is large against the bike: the bike's size against a tall body is a question for the owner, not changed here.
- **Not done.** On a screen under 480 pixels on its short side (`BODYSCREEN`, a phone held upright) his card is drawn, not a
  body, so nothing sits there yet: the card when ridden is a question for step 8 or 9. Hands to the grips, feet to the pegs,
  and getting on and off (step 8). No phone measured.

### 2026-12-20 · getting on and off the motorbike in 3D (mq-v370, mq-v371, mq-v372)
- **Asked** (the motorbike ride's steps, confirmed by the owner on 2026-12-14, step 8 of 17; how he gets on and off, his choice
  of 2026-12-20): beside the parked motorbike in the 3D camera a button gets him on, and on it the same button gets him off;
  Enter, Space or a tap presses it, and Escape gets him off. He never gets on by walking into it. Riding is step 9.
- **Built.** `engine/engine.js`, grep `THE MOTORBIKE, GETTING ON AND OFF`: `bikeSwap(go)` answers `"on"`, `"off"`, `"noroom"`
  or null, and moves him only when `go`. On: from a side square, onto the bike's square, facing its way. Off: onto its left,
  then its right, then behind, then ahead, the first square that is free and not a door; none free answers `"noroom"` and he
  stays on. grep `THE MOTORBIKE'S BUTTON`: the read button says Get on the motorbike / Subir a la moto beside it and Get off /
  Bajar de la moto on it (a pack may say its own words: `bikeOn`, `bikeOff`, `bikeNoRoom`); boxed in, pressing it says
  No room to get off here. / Aquí no hay espacio para bajar. Escape gets off when no panel or paper is open. Since 8c, on the
  motorbike the step keys move him nowhere (until step 9), and `bikeRidden()` gets him off where he stands in any camera but
  3D or in any world but its own. ASSUMED, said in the code: the motorbike stays where it is parked; getting off at a door is
  never chosen.
- **Checked.** `test/lib/bike-seam.js` reads one more block (getting on and off: reads `BIKEPARK` and `BIKETURN`, writes
  `BIKERIDE`), red before the code. `test/lib/bike-3d.js` sentence 14 (on from every free side, off onto the first free side
  in order, boxed in stays on, nothing two squares off, at a corner, while stepping, in the top camera or another world; where
  it is parked does not move), red on the engine before step 8; sentence 15 (the button in both languages, a tap on, Escape
  off, boxed in the words of no room and he stays on, none in the top camera), red on the engine without the button and on its
  Escape lines alone with Escape unhooked; sentence 16 (the four step keys move him nowhere; the top camera and another world
  get him off and he stays off), red on all four keys with the keys left live and on its camera and world lines with the
  getting off taken out.
- **Cost**: none drawn; one question each time the read button is placed.
- **Not done.** Riding (step 9: the same keys as walking, about twice walking speed, on its own street; a door or the district
  only after getting off, the owner's choice of 2026-12-20). Hands to the grips and feet to the pegs. The card on a phone held
  upright when ridden. No phone measured.

### 2026-12-21 · his feet on the footpegs (mq-v374)
- **Asked** (the motorbike ride's step 18, the first of hands and feet): while he rides, his feet rest on the motorbike's
  footpegs instead of hanging. The motorbike's size and seat stay as they are; its footpegs rise 0.026 (below).
- **Built.** `engine/engine3d.js`, grep `FEET ON THE FOOTPEGS`: while he is seated, after his stance is set, each leg is
  solved as two bones (`legReach`) so his ankle stands over its footpeg and the sole of his shoe rests on the peg's rubber
  (`PEGSOLE`). The knee bends forward and a little out, and the foot is kept flat. `t3BikeSeat` now also hands back `place`,
  which sets a point of the bike's own frame in the world. Nothing changes while he is not riding.
- **Checked.** `test/lib/bike-3d.js` sentence 18: ridden, at every height, each ankle over its peg and each sole on it;
  set off, each sole back on the street and each knee straight. Red first: every ankle was 0.022 to 0.033 off its peg. Three
  plants went red: no leg reach, the left leg only, and the legs reached when he is not riding. The last was green on its
  first run, which is why the set-off half of the sentence exists.
- **The footpegs raised.** With the pegs where they stood, the knee bent to 125° at height 0.75, 74° at 1 and 52° at 1.25 (180
  is straight). The pose confirmed on 2026-12-20 raises the footpegs 0.026 in the bike's drawing, and the motorbike's size is
  unchanged: now 92°, 57° and 40°. The check holds the middle height within 10° of 60°, and the shortest rider folded no more
  than the middle one; the pegs where they stood were red on it. The pegs' tops now stand 0.0002 under a standing person's
  knee, the bound the engine's smoke test holds, so they cannot go higher without that rule being revisited.
- **The side stand folded** (his yes of 2026-12-21). While he rides, the motorbike's side stand is folded up, swung back
  along the frame under the left footpeg's hanger, 0.087 above the floor at its lowest; parked, it is down as before. The
  shape library's `motorbike({..., stand: "up"})` draws it folded, and with nothing said it draws it exactly as before.
  `t3Bike` builds the parked motorbike with the world as before. The folded one is built once, the first frame he rides
  (`t3BikeFollow`), lit with the hour's colour the parked one carries (`t3BikeFolded`). The group swaps the two and always
  holds one. A world where it is only parked holds nothing more than before, so every parked frame is unchanged.
  `test/lib/bike-3d.js` sentence 19 asks it. It was red first, and three plants went red: the stand never folds, it stays
  folded once he is off, and two motorbikes in the scene.
- **Settled** (the answer confirmed on 2026-12-21): the ankle stays over the footpeg with the sole resting on its top, not
  the ball of the foot, and the footpegs stay where they are (raised 0.026). A check that asked for the ball of the foot was
  written and reverted the same day.
- **Not done.** Hands on the grips and leaning forward (built beside this one, the next entry). The short rider's toes held
  near the ground when stopped, and the left foot put down, are later.

### 2026-12-21 · riding the motorbike in 3D (mq-v373)
- **Asked** (the motorbike ride's step 9; the owner's choices of 2026-12-13 and 2026-12-20): on the motorbike the same keys
  and taps as walking ride it, about twice walking speed, on its own street. Walls and people stop it, and nothing else is
  added. A door, any other way into another place, or a stair turns him, with a line to get off first. A tram stop is ridden
  over with no menu. Closing and opening the game puts the motorbike back where the world parks it.
- **Built.** `engine/engine.js`, grep `THE MOTORBIKE'S PLACE`: `bikeAt()` answers where the motorbike stands now, frozen,
  starting where the world parks it. `bikeAt({x, y, dir})` moves it within its world, a new frozen place replacing the old.
  Every reader asks `bikeAt()` now, never the parking. In `tryStep`, while ridden the step moves him and the motorbike
  together, facing the key's way. A shut square turns them both where they stand. A door turns them and says "Get off the
  motorbike first." / "Bájate de la moto primero." once for a held key. The loop runs a ridden step at twice a walked one,
  and a tram stop opens no menu while ridden. `engine/engine3d.js`, grep `THE MOTORBIKE FOLLOWS`: every 3D frame sets the
  motorbike where it stands now, turned as it faces. While he rides a step it slides under him as far as his step has gone
  (`t3BikeSlide`), and the seat reads the same slide. ASSUMED, said in the code: its wheels stay still while it rolls.
- **Checked.** `test/lib/bike-seam.js` reads two more blocks: the place reads the parking and the turns and writes only its
  own state, and the follower reads the turns. Four plants went red on the place and one on the follower's reads.
  `test/lib/bike-3d.js` sentence 16, now about riding, checks five things:
  - each key rides it one square or turns it, the motorbike under him and facing the key's way;
  - a door planted beside it turns him and says the line once;
  - the 3D motorbike is drawn where it stands after a step, and halfway through one under him;
  - a ridden step runs 2.00 times a walked one, over one 16 ms frame each driven through the game's loop;
  - the top camera and another world get him off where he rode it, and forgetting its place parks it again.

  Each was red on its own plant: the engine before step 9 (the keys wait), walking speed, the door left open, the motorbike
  left behind, the frame's follow taken out, and the slide ignoring the step.
- **Cost**: no new mesh. Per frame, one position and one turn set, only in a world that parks one.
- **Not done.** Turning the wheels while it rolls, hands to the grips and feet to the pegs, and riding stairs, each a later
  slice. The tram stop's no-menu rule is in the code; the checks do not ask it, since their street has no stop. No phone
  measured.

### 2026-12-21 · hands on the grips (mq-v375)
- **Asked** (the motorbike ride's step 18; the confirmed decisions of 2026-12-20 and 2026-12-21): the rider's arms are short
  for his body, so the handlebar comes back toward him about 0.06 of a square in all. The motorbike keeps its size and only
  the bar's place changes. A rider of the middle height (1) holds the grips leaning forward about 15 degrees with his elbows
  at about 126. A shorter rider leans further (about 30 at 0.75) and a taller one less, so every rider's hands reach.
- **Built.** `engine/shapes.js`, grep `THE BAR BROUGHT BACK TO HIM`: `GRIP` moves from (0.093, 0.31, 0.092) to (0.093, 0.35,
  0.062) in the bike's own drawing, 0.03 back and 0.04 up. Once sized up (1.2) that is 0.036 back and 0.048 up, 0.06 in all,
  along the way from the grips to his shoulders. The handlebar, the grips, the mirrors and their stalks are drawn from it;
  the mirrors were at a place of their own and now stand over their grips wherever the bar is. `engine/engine3d.js`, grep
  `HIS HANDS ON THE GRIPS`: while he rides, after his stance, `t3BikeHands` leans his spine forward and reaches each wrist to
  its grip on the drawn motorbike with `armReach` at its whole weight. `t3BikeLean` works out the lean by halving between 0
  and 40 degrees: the angle at which each shoulder is as far from its grip as his arm spans with its elbow bent to 126. It is
  kept on the body, keyed by where the grips sit in his frame and how high his hips are. Off the motorbike nothing runs.
- **Measured** (the bar's place chosen by measuring in the page, not by guess). Back 0.036 and up 0.048 gave 31.4, 15.5 and
  12.1 degrees at heights 0.75, 1 and 1.25, the elbows at 126.0, each wrist 0.000 from its grip. Other moves of about 0.06
  were tried: 0.048 back and 0.036 up gave 26.3, 14.0 and 12.4; 0.042 back and up gave 28.7, 14.6 and 12.1; 0.06 straight
  back gave 32.0, 24.0 and 24.8. On the bar as it was, the medium rider would need more than 40 degrees.
- **Checked.** `test/lib/bike-3d.js` sentence 17 (in its skeleton): each wrist within 0.01 of its grip at every height; the
  medium rider's lean 15 within 4 and his elbows 126 within 12; a shorter rider leans at least as far as a taller one; off
  the motorbike, before riding and after, his back straight and his arms hanging. Red first on the engine before the step,
  18 FAIL lines. Five plants, each alone in a copy outside the repository, all red: no hand reaches, one arm only, the reach
  made off the motorbike too, no lean, and the grips left where they were. A reader then found an elbow folded up and in
  toward his middle green (the angle at the elbow the same), so the sentence also asks, at every height, that each elbow
  is bent out and down from the line between his shoulder and his wrist; three more plants on the arm's pole (up and in,
  in only, up only) are red.
- **Seen from three-quarter.** At heights 1 and 1.25 his hands sit in front of his chest and the bar is hidden behind them
  and his body, so nothing shows that they hold it; side-on, his sleeves reach forward to the bar. That follows from the
  bar brought back and up to his short arms at the lean asked for, not from a fault in the pose, and is left as it is.
- **Pictures**: him seated at heights 0.75, 1 and 1.25, side-on and three-quarter, by day, at phone size (390 by 844, a device
  scale of 2), kept outside the repository. Meridian draws cards, not bodies, on a phone (`BODYSCREEN` 480), so those were
  taken with that number set aside in the page.
- **Cost**: no new mesh. Per frame while he rides, one lean and two arm reaches; the lean itself is worked out once a body.
- **With his feet on the footpegs** (the entry above, mq-v374, built beside this one and joined to it after). Both steps' bike
  numbers stand on one line of `engine/shapes.js`: the footpegs raised 0.026, the grips brought back. The hands now find
  their grips through `t3BikeSeat`'s `place`, the same way his feet find their pegs, instead of through the drawn motorbike's
  mesh: the two agree (both turn a point of the bike's own frame by its turn and set it on its square as it slides), and one
  way leaves no second reading to drift. Per frame: his stance, then his feet reached to the pegs, then his back set straight
  by the stance's last step, then the lean and the hands. The feet move only his legs and the lean and the hands only his
  back and arms, so neither undoes the other; sentences 17, 18 and 19 of the check are all asked on the joined engine.
- **Not done.** His feet to the pegs is the entry above. The bar turning with the front wheel,
  and the wheels turning, both later. His head leans with his back; turning it up to look ahead is not asked.

### 2026-12-21 · getting on and off as a movement (mq-v376)
- **Asked** (the motorbike ride's step 19; the confirmed goal of 2026-12-21): getting on and off the parked motorbike in the
  3D camera is a short movement instead of a jump, and the motorbike stays upright the whole time. Getting on takes about
  1.3 s: he stands beside it, swings his right leg over the back, sits, feet on the footpegs, hands on the grips. Getting off
  takes about 1.2 s: the left foot goes down first, the right leg swings back over, and he stands beside it. Both timings are
  named numbers. While it runs, keys and taps wait. From in front or behind he gets on from its left side, with a short step
  round inside the same 1.3 s; from its right the movement is mirrored (left leg over); getting off keeps bikeSwap's choice of
  side (left first if free) and mirrors onto the right. He counts as riding only once seated at the end of getting on, and
  stops counting at the start of getting off. On a narrow screen, where his card is drawn, only the timing applies.
- **Built.** `engine/engine.js`, grep `THE MOVEMENT ON AND OFF`: `BIKEONMS` (1300) and `BIKEOFFMS` (1200), and `bikeMount`,
  which holds the movement (`BIKEMOUNT`: which way, from where to where, which side of the motorbike, its clock). bikeSwap
  starts it instead of moving him at once; the game's loop hands it each frame's time; he slides from his square to the
  motorbike's (or back) over its length. At the end of getting on the movement asks `bikeSwap("seated")` to set `BIKERIDE`,
  so the ridden state keeps the two writers it had (the ridden block and bikeSwap); getting off clears it as it starts. While it runs the world's keys, the read button, talk and the
  direction pad answer nothing. A flat camera, another world or a 3D failure ends it where it was meant to end, at once.
  `engine/engine3d.js`, grep `GETTING ON AND OFF, AS A MOVEMENT`: key poses on the movement's clock (`MOUNTON`, `MOUNTOFF`),
  each a track of where his middle stands, how high his hips are (standing, risen on the near footpeg, on the seat), where
  each ankle is, how far he leans and how much each hand holds its grip, eased between keys. Getting on: a step to the
  motorbike's side (and round it first, from in front or behind), the near foot up on its footpeg, rising on it, the far leg
  over the back, down onto the seat, the far foot onto its peg. Getting off: the near foot down to the street while he rises
  off the seat, the far leg back over the back, onto the street beside it, standing. The legs reach with the same leg reach
  the seated pose uses and the arms with the same arm reach, so the last frame of getting on is the seated pose of step 18.
- **The stand** folds as he is seated at the end of getting on and is down from the first frame of getting off. That needed
  no code of its own: t3BikeFollow folds it only while he counts as riding.
- **Measured against the reference poses** (the art reference's getting-on and getting-off sheets at 25, 50 and 75 percent;
  the game's body first, the reference's angles as targets). Spine lean matches each reference within a degree: on 21, 26,
  18; off 14, 26, 15. Hips and knees are close where his legs allow (on at 50%: hips 145 and 74, knees 148 and 121 against
  145 and 55, 143 and 98) and further off where they do not: his hips stand as high as the seat, so he rises on the near
  footpeg to clear the tail, and the knee of the standing leg is straighter than the reference's (off at 25%: 177 against 174
  and 104 against 68 on the bent one).
- **Checked.** `test/lib/bike-3d.js` sentence 20, on a screen the body is drawn on and on a narrow one (timing only). Red first
  on the engine before the step, 81 FAIL lines. Six plants, each alone in a copy outside the repository, all red: seated at
  once, keys moving him during it, the right foot down first getting off, ridden from the start, the motorbike rolling, the
  stand folded as getting on starts. `test/lib/bike-seam.js` extended (added to, not loosened) with the movement's block and
  its state name, `BIKEMOUNT`, and the movement's block given no right to write `BIKERIDE`; one plant reading `BIKEMOUNT`
  outside its block is red, and one writing `BIKERIDE` in the movement's block is red. Sentences 14, 15 and 16 let the movement finish
  where they press the button.
- **Pictures**: getting on and off from the left at 0, 25, 50, 75 and 100 percent, a low side view, from behind and from the
  game's own camera; from the right, from in front, at heights 0.75 and 1.25 and turned; kept outside the repository, taken
  with `BODYSCREEN` set aside in a copy. Low and behind they read well: the near foot on the peg and the lean, the right leg
  over the tail at half way, seated at the end; off, the left foot on the street, the right leg over the tail, standing
  beside it. From the game's own camera at phone size the figure is small, and the movement reads mostly as a slide with a
  bob; the leg over the back is hard to see.
- **Cost**: no new mesh. Per frame while it runs, one track lookup per key, two leg reaches and two arm reaches.
- **Not done.** Early in getting off the right leg passes through the seat and tail on its way to the far side (some
  clipping); while he stands beside it the far hand cannot quite reach its grip and the arm stretches toward it; there is a
  small pop from the walk pose into the first key; his facing at the end of getting off is close to, but not blended into,
  the way he walks off. The card on a narrow screen slides with the timing and draws nothing more.

### 2026-12-21 · riding the motorbike across a world's edge (mq-v377)
- **Asked** (the confirmed goal of 2026-12-21): a world may mark a way out on its edge, the arrow spot a player walks off the
  edge through (not a door, not a stair), as ridden through. Riding through it takes the rider and the motorbike into the next
  world together, still seated, on that way out's landing, the motorbike's place becoming that world and square; riding back
  through the next world's marked way out brings both back. There it rides exactly as in the first world: the same keys and
  taps, the same pace (about twice walking), walls and people stop it, and it goes through no door and up no stair (he gets off
  first, as today). Wherever he gets off, it stays, in either world, until the game is closed; reopened, it is back where the
  world parks it. Every other way out (a door, a stair, the map's travel, the tram, a warp, a way out that says nothing) still
  gets him off first. Closed by default: a way out that says nothing is not ridden through, and a mark said wrong is refused at
  boot with one warning. A world that parks no motorbike behaves as before, and no world here marks one.
- **Built.** `engine/engine.js`, grep `THE MOTORBIKE ACROSS A WORLD'S EDGE`: the seam is `ride:true` on a way out laid by its
  letter, `PORTALS[world][letter]`. `bikeWaysBoot`, called once at boot after `bikeBoot` and only where a motorbike is parked,
  asks each way out that says `ride` three rules in order and keeps those that pass in `BIKEWAYS` (frozen, its block's own):
  `ride` (exactly `true`), `edge` (a letter you walk onto, every square of it on the world's outer rows and columns, no door,
  no stair) and `land` (its landing in a world the pack lays, on a whole square a parked motorbike may stand on). The parking
  rules' square (bounds, floor, place, rails, reach) moved out of `bikeFaults` into `bikeTile`, inside the rules' own block, so
  the landing is held to the very rules BIKEAT is; a landing is a place by being one, so `place` is not asked of it. In play,
  `bikeWay(world, x, y)` answers the landing of a way out ridden through, asked again each time (still on the edge, still the
  pack's own entry with the same landing, the landing still plain floor). The step lets the rider onto a marked square as onto
  any; the door that swaps the world, when he is still on the motorbike as it swaps, carries it onto the landing read at boot
  (`bikeAt` now takes a world), and the 3D camera's scenes are built again, because a world built before held the motorbike or
  did not. Each refusal is one sentence of two halves, `CRIT bike: ride: …`, `edge: …` or `land: …`.
- **Checked.** `test/lib/bike-3d.js` sentence 21, on a page of its own (the test street laid again with edge spots, a third
  invented world, and marks right and wrong), driven through the game's own loop with the page's clock moved on each frame so
  the door shuts, swaps and opens as in play. Red first on the engine before the step, 16 FAIL lines; green after. Nine plants,
  each alone in a copy outside the repository, all red: the step not asking `bikeWay`, the door not carrying the motorbike,
  the scenes not built again, any `ride` taken as true, the edge rule not refusing a door, the landing not held to the parking
  rules, `bikeAt` ignoring the world, `bikeWay` answering every edge way out, and (for `test/lib/bike-seam.js`, extended with
  `bikeTile` among the rules' names and the new block among the readers, `BIKEWAYS` its own) the door naming `BIKEWAYS`.
  Meridian, the gauge and the oven world: `test/smoke.js`, `test/engine.smoke.js` and sentence 1 of `test/lib/bike-3d.js`.
- **Pictures**: three at 720 by 900 (`--cross-shots`, kept outside the repository): seated a square before the edge, just
  through into the next world, seated at its landing, and parked there once he is off. The edge spot reads as a gap in the
  wall with the door arrow over it; the motorbike and rider arrive one square in from it.
- **Cost**: nothing per frame where no way out is marked. Crossing on the motorbike rebuilds the 3D scenes once (as growth does).
- **Not done.** A mark on a way out laid only later by the city's growth is not read at boot (bikeWay asks it in play and it
  is not ridden through); getting off while standing on a marked spot, inside the moment after an arrival before its door
  will open again, leaves the motorbike on that spot, where it stands in the way of that way out until he rides it off; the
  flat cameras still get him off, as before; nothing is saved, so reopening the game puts it back where the world parks it.

### 2026-12-21 · the motorbike's wheels turn as he rides (mq-v378)
- **Asked** (the confirmed goal of 2026-12-21): while he rides the motorbike both its wheels turn about their own axles, forward
  as he rides forward, at the speed it moves: in one turn of a wheel it goes as far as the wheel's edge travels, so the tyre does
  not seem to skid. When he stops they stop; when he rides on they start from where they stopped, with no jump. Each whole wheel
  turns (tyre, rim, spokes, brake disc); the fork, the mudguards and the rest stay still. Parked, and while he gets on or off,
  they stay still. The same in every world the motorbike is in, and through a way out marked ride. Steering is not built; room is
  left for it.
- **Built.** `engine/engine3d.js`, grep `THE WHEELS TURN`. The shape library already names each wheel's parts
  (`SHAPES.motorbike.wheels`: `wheel_front` and `wheel_rear`, each the tyre, the rim, the hub, the five spokes and the brake disc)
  and the axle point each turns about. `t3BikeWheels`, called by `t3Bike` on each mesh it builds (parked and folded), finds each
  wheel's corners in the one mesh by its parts' place in the bake, keeps a copy of their positions and normals as built, and
  measures each wheel's radius from the shape: the furthest of its corners from its axle, the tyre's edge (0.1176 of a square,
  the axle's height above the floor). `t3BikeFollow` adds, each frame drawn, the way the motorbike went along its front to
  `T3BIKEROLL.d` while he rides it (not while he gets on or off), in the same world and no further than a frame can slide it
  (`T3BIKEJUMP`, half a square: the loop's longest frame at a ridden step's pace is 0.42), so a world crossed, a place forgotten
  or a scene built again counts nothing; it is never set back. `t3BikeRoll` sets the mesh drawn to that roll, each wheel turned
  by it over its own radius about its axle, from the copy, so nothing drifts; both meshes carry the roll, so getting off onto the
  parked mesh jumps nothing. Built in the one mesh rather than as child meshes, so the motorbike parked is the library's corner
  for corner until it rolls (sentences 2 and 19) and it still costs one mesh and its glass (sentence 8). The fork, swingarm,
  mudguards, belt and its pulley at the rear axle, and the axle rods stay still. The front wheel turns about its own axle point,
  so a later steering turn about the fork's line can be put on the same corners after the roll.
- **Checked.** `test/lib/bike-3d.js` sentence 22, on the street and across a world's edge, driven through the game's own loop:
  every frame each wheel turned whole about its axle and nothing else moved; between frames each wheel turned the way the
  motorbike went over its radius, within 0.005 radians, forward as it goes forward, and nothing parked, getting on or off,
  stopped, across the edge or at a jump in the same world; over each ride, 7 squares and 3, each wheel's edge went as far.
  Red first on the engine before the step, 16 FAIL lines; green after. Nine plants, each alone in a copy outside the
  repository, all red: the wheels never turned, half speed (radius doubled), backward, set back at each stop, the fork turned
  with the wheel, the normals left, every jump counted, a jump in the same world counted, the parked mesh left unrolled.
  Meridian, the gauge and the oven world: `test/smoke.js`, `test/engine.smoke.js` and sentence 1 of `test/lib/bike-3d.js`.
- **Pictures**: two at 720 by 900 (`--wheel-shots`, kept outside the repository), ridden left, a fifth and three fifths of the
  way through the same step: the rims' spokes and the disc stand at another angle (about 195 degrees on), the fork and the body
  where they were. At phone size the wheel is a few pixels across, so the turn reads as a flicker of the rim more than as spokes.
- **Cost**: nothing where no motorbike is parked, and nothing parked or stopped (the mesh is not touched while the roll stands).
  While it rolls, the wheels' 2,856 corners of the mesh's 9,924 are turned in place each frame and their positions and normals
  sent again (the wheels' parts lie together in the bake, so that run alone); no mesh and no draw call more.
- **Not done.** Steering (the front wheel and the fork turned about the fork's line as he turns), a later step. The roll is
  not saved, so reopening the game starts the wheels as built. The shine painted on the black colourway's silver rims (`cb`,
  by height) is in the corners and turns with them.

### 2026-12-22 · getting off, the motorbike shuts nothing (mq-v379)
- **Asked** (his confirmed goal of 2026-12-21): where getting off would leave the motorbike shutting a door, a way out or the only
  path between two sides, he and the motorbike first roll back, still seated, to the nearest square where it shuts nothing (one
  square where that is enough), and he gets off there with the same movement. Everywhere else getting off is as it was: the same
  square, movement and time. Where no such square is within 3 he stays seated and is told there is no room. A game that parks no
  motorbike does not change.
- **Built.** `engine/engine.js`, grep `THE MOTORBIKE SHUTS NOTHING`. `bikeShuts(x, y)` asks whether the free squares beside
  the motorbike can still all be reached from one another on foot with its square shut, by a search that stops the moment they are
  joined; a way out beside it must still be reached and is never walked through, and one laid over touching squares that lead to
  one place is one way out, open while any square of it is. Nor may it stand on the only square a person who never moves can be
  talked to from, one at a window, say. `bikeBackTo()` picks the square: straight behind first, one, two,
  three, then the nearest by steps he could ride; plain floor off the rails and the stops (`bikeTile`, the parking rules' own), no
  way out, floor beside it to get off onto. `bikeBack()` rolls there in ridden steps, 120 ms a square, the motorbike keeping the way
  it faces: only the slide goes the other way (the loop, and `t3BikeSlide` in `engine/engine3d.js`), so the wheels turn backward by
  the way it went. Where the way back bends it turns its back to the way it goes, never sliding sideways. When the last step ends
  he gets off by himself. `bikeSwap` asks only on a press; the button says Get off either way, so its label costs no search.
- **Two readings of the plan, each with its reason.** A person who wanders, and any animal, counts as free, since they move on;
  a person who never moves (`wanders()` false) counts as the furniture they are, as the reach checks already have it, because beside
  one the motorbike really does shut the path. And a way out two squares wide is not shut by a motorbike in front of one half.
- **Checked.** `test/lib/bike-3d.js` sentence 23, in an invented world of its own, driven through the game's own loop: eight places
  where it would shut something (a door with one approach, the mouth of a one-wide passage, in it, three squares into one, in one
  with a wall behind, on a way out itself, in a gap beside a person who never moves, in front of a person's window), each frame of the roll read off the mesh drawn; he
  walks round it to the door and through; nine places where it shuts nothing, frame for frame the engine before's; nowhere within
  three; the button and keys pressed throughout; a panel, the camera, a person and another world in the middle of a roll. Red first
  on the engine before the step, 16 FAIL lines; green after. The plants and what each printed are in the check's header. `BIKEBACK` is held to its own
  block by `test/lib/bike-seam.js`.
- **Cost**: nothing until he presses to get off. In the open the question takes about 0.05 ms here; in a 230 by 77 world cut in two
  halves by one long passage, 4 ms, and a press that finds nowhere to go 14 ms. No mesh and no draw call more.
- **Not done.** Leaving the 3D camera still gets him off where he stands, with no roll back (nothing is in the way in the flat
  cameras, but the motorbike is there when the 3D camera is turned back on). A tram stop is not counted as a way out, so
  getting off on one leaves the motorbike on it, as before. Where the way back bends, it turns a quarter in one frame, as riding does.

### 2026-12-23 · the canopy as one wide low gable, and four gaps in what may be joined (mq-v384)
- **Asked** (his confirmed goal of 2026-12-22): one wide, low, pointed roof over the whole entrance, open at the front, standing on
  the two buildings with nothing in the walkway; short posts holding it over their roofs, its open slats running past their edges;
  pale timber, ribbed metal on it, a large pale metal ring hanging level under the middle; one long dark board level across the
  front with a small palm between the words. And the four gaps left in the rules for joined structures, closed in the same work.
- **Built.** `engine/shapes.js`, grep `THE CANOPY`: the shape is redrawn in place of the four-sided one with its hoop of lamps.
  Alone it stands on four posts; each joined end stands on three piers on the building's roof instead, two short posts on each.
  New setting `palm`. Its ring carries no lamps. `engine/engine.js`, grep `structTop`: a canopy's beams are held to the top of every
  building they pass over, a pitched roof's peak, an entrance block and its crest and an urn with them; every corner of a pier has to
  stand on a building; an arcade's wall may end at a building level with any part of its end; and the last way through a structure is
  asked against all the others together, on any ground, a porch's way in with them, and the red says whether piers or a join close it.
- **Checked.** `test/structures/canopy.js` measures it alone, raised, and joined at either end and both. The planted faults and what
  each printed are in the headers of that file and of `test/lib/structures-seam.js`.
- **After two reviews.** The last way through is asked by walking it: a roof carried to a building with nothing on the ground is
  walked under all the way to that wall, and two pieces that each close half of it at opposite ends leave the way between them
  (both had been refused). A roof in sections is held at the sections under the beams only, and a neighbour's ledge as far out as it
  stands. The board goes up with the beams as the joins run out. The shape's check lets through nothing of the nine wrong shapes a
  reviewer got past it.
- **Rejected.** Laying the roof straight on the buildings with no short posts: it sat lower than what he had asked for, and he chose
  the raised one from pictures of both.
- **Cost**: 2244 triangles alone (2164 before), still one mesh and its name; with a palm, two names. No light of its own any more.
- **Not done.** A pitched roof is held at its highest point under the canopy, not along its slope, so a canopy that would just clear
  the slope can still be refused; it is never let through one.

### 2026-12-24 · the ridden motorbike shows through with its rider (mq-v387)
- **Asked** (a finding of 2026-12-23, taken up on 2026-12-24): behind a building, or under a roof, that has gone see-through, the
  rider shows clearly and the motorbike under them almost vanishes. It has to show as its rider does; a parked one stays as it was.
- **The cause.** What goes see-through is drawn last and lets through about a third of what is behind it (`T3GHOST`, 0.68). The person
  you steer is drawn a second time after it, over the street with the depth cleared (`t3BodyThrough`), so it never tints them. That
  second drawing holds only what is on layer 1, and the motorbike was not. Measured on the test street, in its own pixels: 0% of the
  motorbike kept the colour it has in the open, behind the building and under the roof, and 100% of its rider.
- **Built.** `engine/engine3d.js`, grep `THE MOTORBIKE UNDER HIM IS PART OF HIM`: while it is ridden, and while the rider steps on or off
  it, the motorbike drawn that frame joins the second drawing. It leaves the same mark on the screen as the rider's parts and is drawn
  first, so whoever stands nearer still stands in front of it, the animals too. Its panes are drawn again only over the two of them,
  so none is laid twice on the street. `t3Body` says when, from the seat and the movement that pose the body (`userData.astride`).
- **It changes the open street too, for the better.** The rider used to be painted whole over the motorbike there: seen from the front,
  the bar, the mirrors, the screen and the tank were hidden behind them. Drawn together, each hides what is behind it.
- **The animals nearer the camera, and what floats over them** (found in review, the same day). The first version drew again over the
  motorbike the bodies of the nearer dogs and cats alone, so it covered their thought bubbles, and a nearer pigeon, butterfly or parrot,
  bubble and all. A bubble is a flat picture (a sprite), not a shape, and a bird's hangs in the scene beside the bird, so neither was
  handed on. Now every nearer animal is, and so is what floats over it (a bubble, a note, a heart), each only over the two of them and by
  its own depth, and all put back as it was after the frame. The rider no longer covers those bubbles either while riding. A person's
  marks were already in front: they are painted on a card, and a nearer card is drawn again. On foot nothing of this runs.
- **Checked.** `test/lib/bike-3d.js` sentence 24, on the test street with a canopy six deep: turns 0 and 1, ridden by day and at night,
  halfway through getting on and off, 97% or more of the motorbike in its own colour behind the building and under the roof, its screen
  too, and 100% of the rider; a card, a body, a dog, a cat, a pigeon, a butterfly and a parrot nearer the camera stand in front of it, and
  so do the animals' bubbles; parked, every frame the engine before's, also with an animal nearer the camera than the
  person on foot. Red first on the engine before, 8 FAIL lines, and on the first version, 10; the plants are in the check's header.
- **Cost**: one more draw of the motorbike a frame while it is ridden (its body and its panes, two draw calls); nothing otherwise.
- **Not done.** On a screen too small for bodies the rider is a flat card, which is not drawn a second time: there both are tinted alike,
  as before. The ground shadow stays on the ground, tinted with it.

### 2026-12-24 · a head on its shoulders (mq-v393)
- **Asked** (his confirmed goal, and the pictures he approved): the ear over the middle of the shoulder; the neck follows the back; the
  skull runs into the neck in one curve; the jaw's edge fades a little before the ear; the face in profile unchanged. On the round, the
  oval and the square head. It takes the place of the round head's join and chin shadow of November; the eyes, the nose and the
  mouth keep their order. Saved characters open as they were and every choice still works at both its ends.
- **Built.** `engine/engine3d.js`, grep `A HEAD BUILT AS A SKULL IS`: one shape for the three heads, a row of `HEADSET` each, worked out once
  and kept (24 heads at most). Grep `HIS NECK, A PART OF ITS OWN`: one round part held by two joints, its foot by the neck's and its top
  by the head's, so no pose has to be told of it; it and the skull swell to the same join and carry one light. On a narrow body it draws
  in on its way down, so it goes into his shirt and not out through its back (`NECK.room`), and so does the light body's.
- **His hair** is still drawn round a head as deep as it is tall and drawn in with the skull (`far` for a direction, `near` for a spot), so no style was
  drawn again. Long hair and the mullet lie on his back and front as his clothes and arms stand (`M.torso`, `M.back`, `M.front`),
  and are held there by his back's joint as they are held by his head's where they grow (`M.falls`), so they stay on his back when he
  looks up or down, turns, or rides; and
  they lie as far behind him as his arms swing when he walks, so no sleeve comes out through them.
- **What he wears**: the hard hat and a raised hood follow the back of the skull; the hood comes down over the collar. The light body's
  head stands where the full body's does.
- **Checked.** `test/lib/heads.js`, in plain node: twenty sentences, on three heads, in eight poses, at both ends of eight choices and on builds from the narrowest to the widest, and its
  planted faults with `--selftest`. In `test/engine.smoke.js` the numbers the afro and the broccoli cut are held to were measured again
  where the smaller skull moves them, and the hood is asked to cover the skull where it is.
  `test/lib/bike-3d.js` held the street with a parked motorbike to the engine before, picture for picture with him in it, so any change of
  his head read as a change of the motorbike. It now compares them with the same plain figure in his place on both, and with him as he
  is wherever both make him the same: every pixel is still held, and only his own shape is let change.
- **Cost**: the first head worked out in a game 0.44 s on this machine, 1.0 s before; the same head again 0.15 s for the round one
  (0.13 before) and 0.13 s for the oval and the square (0.29 before). A round head with a neck not seen before costs about a third more than it did (0.24 s, 0.19 before). The heaviest body is 42332 triangles, of the 45000 allowed.
- **Rejected.** Pushing the old ball's points about to bend it into a skull: each fix made a crease somewhere else.
- **Not done.** A flat top still stands through a hard hat, as it did. The chest, the arms, the legs, the hands and the way he sits on the
  motorbike are as they were.

### 2026-12-24 · the rider sits as a rider does (mq-v390)
- **Asked** (confirmed 2026-12-24): the lower back tips forward and the back bends at the waist; the rider leans about 22, 13 and 11
  degrees at the shortest, middle and tallest height; hands on the grips and feet on the pegs; the shirt clear of the cover behind the
  seat at every height in the default build; the motorbike itself unchanged. Not asked: the tallest rider's bent knees.
- **The cause.** The back was one stiff piece hung on level hips, so leaning it swung the shirt's hem back and down: 0.0139 of a square
  into the cover at the middle height and 0.0339 at the tallest, and in it from height 0.9 up.
- **Built.** `engine/engine3d.js`, grep `THE RIDING POSE`: a table, `SITPOSE`, says for each height how far the hips tip (13, 10 and 9
  degrees), how bent the elbows are (135, 120, 118), how far ahead on the seat a deep body sits, how far the front of its clothes is
  drawn in, and that the head looks 4 degrees down however far the back leans. The lean is still worked out from the arms: it comes to
  21.7, 13.0 and 11.0. Grep `THE WAIST BENDS`: all that is worn on the torso is cut along level lines at the waist once and bent there,
  its edge drawn up to the seat (`SITWAIST`). Off the motorbike the pieces made with the body are worn again, not copies of them.
- **Getting on and off.** The hips, the head and the clothes follow the same share the seated lean already came and went by, so there is
  no jump at the seat. Where the movement is not drawn at all, the rider is seated, or on foot, at once, as before.
- **Checked.** `test/lib/bike-3d.js`. Sentence 25 is new: clear of the motorbike seated, on foot corner by corner the engine before's, the
  clothes changed on the way, no jump; no further into the mirrors nor past the handlebar's back than before, and the hands no deeper
  into what they hold. Red first on the engine before, 16 FAIL lines; the plants are in the check's header. Sentence 17
  held the old lean, so three of its numbers are the confirmed ones now, each asked closer than before: the medium rider's lean from
  15 within 4 to 13 within 1; the medium rider's elbows from 126 within 12 to 120 within 1; and both, asked of the medium rider alone, are
  asked at every height (22, 13, 11 and 135, 120, 118).
- **Measured, in squares.** The least gap to the cover behind the seat: 0.0370 at the shortest, 0.0184 at the middle, 0.0018 at the tallest,
  and clear at every height between, in steps of 0.05. On the way on and off nobody goes deeper into it than before; the middle and
  tallest riders go less deep.
- **Cost**: 800 triangles more on a plain shirt while it is ridden (1000 to 1800), 2592 with a jacket (1576 to 4168), cut once each time
  the rider comes to the seat, 2 to 4 ms in a desktop browser; about 0.3 ms a frame while getting on or off; nothing for one sitting still.
- **Not done.** The widest build: at the tallest its front goes as far into the bodywork ahead as before (0.0322, 0.0334 before) and into
  the top of it (0.0180, 0.0183 before; measured finely, where a coarse measure had it clear before), and its trousers 0.0033 into the
  cover behind (its shirt went 0.0324 in before). At the middle height the side of its shirt, not its hand, goes 0.0090 into a grip
  (0.0057 before): a third of a pixel on a phone, under the hand. Drawing its front in further takes it out of the bodywork and deeper
  into the grip, so that is left for the hands' own rebuild. The tallest rider's chest still touches the mirrors (0.0042, and 0.0053
  before) and comes 0.0078 past the back of the handlebar (0.0117 before), a corner of an apron touches a grip there (0.0092, clear before) and of a
  jacket too (0.0065, and 0.0027 before), and stepping off it the clothes come 0.0114 into a grip on the way (0.0089 before),
  and the middle rider's 0.0069 (clear before). With the head
  turned up, a sliver shows between a jacket's hood and its collar at the front. The angles of the hips and the place on the seat were
  chosen by eye and by these measures, not taken from a published table.

### 2026-12-24 · hands with fingers, elbows out, and room for other motorbikes (mq-v394)

- **Asked.** Everybody in 3D gets hands of four separate fingers and a thumb, with no hard edge at the palm, holding whatever hands hold today: a motorbike's
  grips, the hard hat or hood, the petal. On the motorbike the elbows point outward, and riders sit further back: 0.035 of a square the shortest,
  0.055 the middle, 0.07 the tallest, 0.065 the widest, the elbows at about 135, 120, 110 and 107 degrees; the lean and the motorbike as they were.
  Room for other motorbikes: the pose comes from the points a motorbike says about itself and a small table it may bring; no second model is built.
- **Built.** One hand, made in code as one skin (`engine/engine3d.js`, grep `const HAND=`), in three poses: at rest, closed round a rod, and a pinch. It takes the skin
  of the look and the width of the arm, starts inside the sleeve or the cuff, and is shared by everybody whose build closes it the same way. On a
  grip the hand is set first and the arm reaches to it, the elbow turned out about the line from shoulder to wrist (`HANDHOLD`). How far
  back a rider sits is `SITPOSE.back`, less where an arm would open past 140 degrees, and the trousers are dented to the shape of the cover behind the seat where
  they lean on it (`t3SitPress`). What a motorbike says about itself, and a table of its own: `docs/NEW-WORLD.md`, *A motorbike of another shape*.
- **Checked.** `test/lib/rider.js`, new, plain node, seven sentences; the made-up models are inside it alone. Red first on the engine before, and fifty-four planted
  faults, each red. `test/lib/bike-3d.js`, sentences 13, 17, 20 and 25: the hand where the wrist was, the seat and the elbows as asked.
- **Measured.** Hips 0.0350, 0.0550, 0.0679 and 0.0597 behind the seat's middle (the tallest and the widest have a small step forward of their own, for the depth of the
  body); lean 21.7, 13.0, 11.0 and 24.0; elbows 135, 120, 110 and 107, turned out 66, 57, 44 and 40 degrees. Nobody goes into the cover behind the seat.
  On the way on and off the near arm goes no deeper into the shirt than before.
- **Cost**: a hand is 488 triangles, two a person, where the ball was 140; no draw call more. Twelve people of twelve builds share eight shapes of hand. While somebody rides, the seat of the trousers is cut
  finer, 288 triangles to about 2300, once as the rider comes to the seat.
- **After a second reading.** On thick arms the round end of the forearm, bare or in its sleeve, came out through the back of the hand (by up to 0.59 of a hand);
  it is flatter now, and the sleeve, or the jacket's cuff, ends straight across the wrist. The first time a build got on there was a short stutter: a closed
  hand that lies slantwise on the bar took about 12 ms to make and takes about 2. A model's own table may say any setting as a number or a row by build, and
  one that says nothing usable is told so and ridden by the common ones. The browser's checks hold a forearm to the engine before down to the wrist, corner
  by corner, and read a bare arm with its hand, since the arm now ends inside it (`test/lib/bike-3d.js`, `test/engine.smoke.js`). That
  check found that the flatter end had also stretched a patterned sleeve's pattern: it is laid from where the end was, and lies as before.
- **Not done.** The widest rider's arms still touch the belly, and the tallest and the widest sit against the cover behind the seat. Standing beside the
  motorbike the near forearm still passes through the shirt, as before, a little less. Pulling the hood, seen close from behind, the finger tips
  come through the cloth. The shortest people on the thinnest limbs
  have hands too small to close all the way round a grip. No check tells the bar's slant stretched with the hand from one that is not. How a grip or a petal sits in the hand was chosen by eye.

### 2026-12-24 · the motorbike on the diagonals (mq-v395)

- **Asked.** Where a world asks for it, the motorbike rides on the diagonals as the person who rides it walks on them: two arrow keys or a corner of the
  pad, in every quarter turn of the camera, at its own pace, by the same rule about walls and doors. It points the way it rides, with the rider seated and
  the wheels rolling true. Parked it stands straight, as before: getting off after a diagonal, it turns straight first, with no jump. The drone stays four-way.
- **Built.** A word more in the switch, `DIAGTAKE=["player","motorbike"]` (`engine/engine.js`, grep `DIAGONAL STEPS`); either may be named alone. Grep `THE WAY THE
  MOTORBIKE FACES`: `bikeFace` is the one place that says which way it points, and both the motorbike and its rider are turned by it. Its parked turn is still
  one of four in every frame: on a diagonal it is the way of the key pressed last, or the side for a corner of the pad. Pressed to get off, it turns to that
  in 180 ms, eased at both ends, and only then is the getting off asked for, so the roll back and the movement off run as from a straight ride. The keys wait, as
  they do while getting on or off, and a panel opened over the world holds the turn until it is shut. With no room to get off it does not turn. Off the
  motorbike because the 3D camera is gone, in a world that names the motorbike alone, two keys still down walk him the way of the last one, and he stops when it is
  let go. A way out ridden through at a world's edge is entered straight, and a tram's stop is ridden over on a diagonal too.
- **The wheels.** The end of a step is drawn in the frame the next one begins, and was measured along the new front. On or off a diagonal it is measured along the
  front it was ridden with, so nothing of the way is lost; between two straight ways it is as it was, frame by frame.
- **Checked.** `test/lib/diagonal.js`: sentences 18 to 23 are new, red first on the engine before (29 FAIL lines); sentence 8 keeps the motorbike straight where the player alone is named,
  a whole walk and ride there held to the base frame by frame. The plants are in its header. `test/lib/bike-seam.js` keeps `BIKEHEAD` to its own block.
- **Measured.** Ridden straight 8.33 squares a second, on a diagonal 8.32. On one square, facing a diagonal and facing straight: 280 draw calls over the frame's passes, 55126 triangles and 117 meshes, both.
- **Not done.** Rounded corners, leaning, the front wheel steering, free steering: the way it faces is kept as an angle, so they have one place to write. A change of way while riding is still at
  once. At a corner between two straight ways the wheels still miss the last few hundredths of a square of the step before, as they did.

### 2026-12-25 · a moment to decide, on a page beside the world (mq-v396)

- **Asked.** Something happens in a room at a time on a clock, somebody says so in the language being learned, and the player chooses; the room stays in view and
  shows what came of it. The clock moves only when he chooses, and he can always go back and choose again.
- **Built.** Three things, each off unless a pack asks. A page that says `beside:true` stands at the right of the world, which is drawn live beside it
  (`engine/kitchen-room.js`, grep `A PAGE THAT ASKS`). The small card of a line, with who says it to whom, its meaning at its side, one action and one Listen that is slower
  on the second tap (`engine/lines.js`, `lnSmall`). And `engine/moments.js`, loaded only for a pack with `LINES` and `MOMENTS`. People are moved by `fx` and `fy` and nothing
  else; what a room's art shows it asks for with `momentShows`, and the room's shapes are built again only when that changes.
- **Checked.** `test/lib/moments.js`, new, red first; its plants are at its foot. Run against this game's shell and those of the other packs, one of which has no 3D camera.
- **Measured.** At 1280 by 680 the page is 500 wide and the room's view 734 by 587. Three choices with their lines, in Spanish on a device with no voice, leave 3 of its 660 in height to spare,
  so a fourth would scroll there. The page first stands beside the room at 1160.
- **Read again, and mended the same day.** A double click chose for the player, where the new page had put a choice under the mouse: one press is one step now, a slow second click in
  the same place included. In full screen the page lay over the right of the view and four of its buttons: the view now ends where the page begins, 780 of 1280 wide. Escape with
  Settings or the map open closed the moment under it: the panel goes first. What the rules ask of the real room had no check of its own, and has one.
- **Not done.** Nothing here declares a moment. On a phone the page covers the room, as every page does: a sheet under the room is a later step. The art that shows a thing burned or on a
  bench is each pack's own.

### 2026-12-25 · a neck as short and as thick as you like, seen from behind (mq-v398)

- **Asked.** Seen from behind, a person's neck looks far too long: let it thicken toward the skull, or give a slider that puts it right.
- **Measured.** From straight behind, short haired, the neck between hair and collar showed 41 % of the head's height on the round head (40 % on the oval and the
  square), where a real one shows a quarter to a third; and it was 27 % as wide as the head, one width all the way up, where a real one runs into the skull nearly as wide as its base.
- **Built.** Two sliders in the character maker's neck group (`BODYCHOICE`, `engine/engine.js`). *Length of the neck* is every head's now, the round one's too, and goes down to 0.2, where it
  went to 0.6 on the heads with a jaw; its number is the length drawn, and each stop moves the head as far as the next. *Neck: how much it thickens toward the head* (`neckf`, 0 to 1) is new: wider at the
  collar and a lot wider where it runs into the skull (`NECK`, `engine/engine3d.js`: `waist`, `head`), in one curve with no corner in it, never wider than the back of the skull, and no wider at the collar than the shirt has room
  for: on a narrow body the whole neck is drawn in, not only its foot. The plain body that stands in while the full one is made follows both.
- **Everybody starts with the third look,** shorter and thicker: 31 % of the head's height and 43 % of its width, seen from behind. `NECKSTART` (`engine/engine.js`) is the one line that says what neck a person has whose sliders
  nobody moved, with the numbers of the looks that were drawn beside each other. **It was chosen before this version went out, and could not be changed for everybody after:** a look is saved with every row written out, so a
  look this version has saved keeps its two numbers, and a start changed later reaches only characters made after that.
- **Looks saved before.** They name no `neckf`, and that is how they are known (`neckUnset`). Their length counts as their own only on the oval or the square head and where it is not 1. The round head kept, unseen, the length of
  any other head that had been tried, and would have grown a longer neck by itself; it starts where a new character does.
- **On the way.** On a short neck the bottom of a raised hood went down through its own collar and showed its lining behind; its foot stays at the collar now. On a neck longer than 1 the mullet opened and the
  neck showed between its locks; it hangs as much lower now as the neck is longer. So two looks that could already be made on the oval and the square head are drawn a little differently: a neck shorter than 1
  under a raised hood, round its foot, and one longer than 1 under a mullet.
- **The animals went with it.** A person is the measure the animals' heights are read against (170 cm), and the shorter neck took 3.7 % off a person, so a lab stood 71 cm at the shoulder where his height is 69. The same 3.7 % came
  off every build's `size`, their cards' numbers (`ANIMALCARDCM`) and the hummingbird's (`BIRDLONGAT`). Every pose was measured against the one before: the same pose, smaller, to within 0.002 of a tile (0.014 in the lab's curl).
  Two small things on him stopped showing from afar at the smaller size, and were drawn as much larger as brings them back to what showed before: the freckles across the beagle's back and the note over a howling dog.
  Checks that hold frames to an older engine draw that engine with the new sizes, and this one with the neck of then (`test/lib/resized.js`), so they still hold everything else to the pixel. That is also the proof that the two
  sliders at 1 and 0 bring back the old neck: 60 frames of 15 worlds came out the same.
- **Checked.** `test/lib/heads.js`: sentences 21 to 27 are new, each red first, and 7, 16 and 17 are asked at the ends of the two sliders too. Sentence 21 reads the untouched neck's width off its own edges, so 3 % more is red.
  **`--base <ref>` is the proof to run by hand before merging a change here:** it compares every point of dressed people, and of people saved before with a length of neck, with the engine at a git ref; the check that runs every time asks a few numbers only.
  Before the new start was switched on, `--base` found nobody moved; the starts were each tried in a copy, and every sentence holds with them.
- **Not done.** The plain body that stands in still takes no notice of the thickness slider (`neckw`), as before. Far off, past `PEOPLENEAR` squares and past `BODYNEAR` for the player, people are flat cards, which
  follow neither slider, as they follow no choice of the body. Looking far down on the shortest neck, the chin dips into the shirt, as it did at the shortest neck a head with a jaw could have, and by more; the mouth stays in view.

### 2026-12-25 · the bodies a person may start from (mq-v399)

- **Asked.** Two more lifelike starting bodies as rows of one table, every slider moving from the one picked, and all of the new look a choice of its own beside today's 3D
  look, which stays exactly as it is, supported and tested. The button that picks it is a later part; nothing is switched on for a player.
- **Built** (`engine/engine3d.js`, grep `THE STARTING BODIES`). `BODYSTART`, a frozen table whose first row is today's body and shapes nothing. `bodyStart()` says which row everybody is drawn
  from, and `bodyStartSet(name)` changes it: a name the table does not have is today's, no pack, save or look says one, and nothing the game loads calls it. A body's key says
  what it was drawn from (`bodyKey`, `peopleKey`), today's key being the string it was, so a change while the game runs makes each body again the next time it is shown.
- **Built, the quiet body** (grep `A BODY FROM A ROW`). `BODYQUIET`, the table's second row, is numbers alone: rings of a trunk and of a leg, how his shirt lies and ends, a shoe. `startBody` makes
  from it a shaped trunk, a leg that is one skin from hip to hem and bends at the knee with no seam (`legSkin`, `halfJoint`), and a laceless sneaker (`shoeMake`), at the proportions the game has. His arms, hands, neck, head,
  hair, joints and every choice are `bodyMake`'s own, and today's round parts are made only where the row is today's. An apron (`startApron`) and a jacket (`startJacket`) go round his trunk; his shirt
  lies over his thighs as he walks (`clothOver`), bends at his waist as he crouches, and clears the motorbike as he rides (`sitFit`).
- **Built, the fuller body.** `BODYFULLER`, one more row and no code of its own: a rounder chest and seat, a shirt that hangs from where he is widest, a heavier leg and a grey sneaker. The drawings it comes from
  had a thin line of light down the back of a thigh. It was where a leg's skin is sewn: the first and the last point of each ring stood a ten-millionth of a square apart, and a pixel now and then fell between them. They are
  now the very same point (`ringPoint`), on both bodies, on every skin made of rings.
- **Checked.** `test/lib/bodies.js`, new, plain node, nine sentences. The first holds today's body to the base to the last bit on 27 people in up to seven poses, asked after everybody else was made and ridden. Fifteen
  planted faults, each in a copy, are listed in its header. Looked at in a browser beside today's: front, side, behind, walking, crouching, riding, slim, heavy, in each garment.
- **Measured.** The heaviest person as the engine's check asks it (braids and a beard) 44,300 triangles, today's 43,028, the limit 45,000; in a jacket and an apron 51,820, today's 49,348, which that check does not ask. Drawn in six parts
  fewer. Laying his shirt over his thighs costs about half a millisecond of a frame for each person who walks, a whole one in a jacket, on the machine that builds this; today's body has no such work.
  The leg alone, against a colour nobody wears, 216 pictures of it from the front and behind, standing and walking: sewn a ten-millionth apart 21 pixels of light, sewn at one point none.
- **Not done.** Heads tall and kinds of shirt are later parts, and so is the button. His arm meets his trunk in a step at the shoulder and keeps its dark ring at the elbow, as today's. The light stand-in and the flat card
  keep today's shape, so he changes shape as one takes over. A joint a world moves by hand (`BODYREST`) moves the joint and not the rings.
- **Mended the same day, after somebody else had looked at both.** What he wears was asked in front and behind, in a shirt alone, and as he walked. Asked from eight sides, in an apron and a jacket, at the ends of his
  height, width, limbs and length of shirt together, cloth came through cloth: as he walked up to 212 spots of 0.004 of a square of his shirt through his apron, 670 of his apron through his jacket, 118 of his trousers
  through his shirt. Now the most is 23, 9 and 1.
  - *Walking* (grep `WHERE ONE CLOTH LIES OVER ANOTHER`). Each garment was set out to his legs by itself. Now each is held clear of the one under it, point by point and between the points: `clothUnder` works out once a
    body which triangle of the inner cloth lies under each point of the outer one. His shin is asked as well as his thigh, and a thigh thicker than the shirt is wide lets the shirt out at the side.
  - *Riding and crouching* (`sitFit`, `clothNets`). The same, inner garment first, and a hem is smoothed along its neighbours, so no corner of a jacket is thrown out as a spike beside a thigh. A shirt under a jacket rides
    up inside it. A crouch, which bent his waist and left his thighs to come through, now lays his clothes over them too.
  - *Hair* (`plaitOver`). A plait hung where today's rounder chest is; on a wide person 78 to 86 in a hundred of its points were inside his shirt, today's 55. It lies on the chest that is there.
  - *The jacket.* Its collar runs up from his chest in one curve (it stood out in a beak from the side), and its lining is drawn a hair behind its cloth (the two took turns along a fold, a pale line of dashes).
  - *The one place.* What says which body people are drawn from was a plain name any file on the page could write over. It is kept inside `bodyStart` and `bodyStartSet`, which are constants.
  - *The check* asks all of it: sentences 3, 5, 6 and 7 are wider and 10, his hair, is new. Seventeen faults planted in copies were each seen red on it.
- **What the mending costs.** A person of these bodies who walks takes about 0.7 of a millisecond of a frame, 1.4 in a jacket and an apron; the first step of all about a tenth of a second in both, once, as which cloth lies over which is worked
  out; a crouch 6 to 9 milliseconds a frame while he moves. All on the machine that builds this, busy. Today's body has none of it.
- **Still to be seen.** Bent, his knees truly stand before a hem, so what the check allows there is a number and not nothing. A short heavy fold of an apron can stand up over a knee, and a thin line of a jacket's lining shows under its hem beside a thigh.
  Half way onto the motorbike his knees still come through his shirt and his apron for the moment he takes to sit: the check does not ask that pose.

### 2026-12-25 · a tree that stands in a world, through the year (mq-v402)

- **What was missing.** The plant builder grew a tree from a file, and only a test page showed one. No world could stand one. Now a pack says `TREES` (`docs/NEW-WORLD.md`), in any world it lays; the cherry's
  four files are the first it was made for. A world that says nothing is the same as before, held by the check to the base's rows, steps, pictures and scene.
- **How.** One seam in `engine/engine.js` (grep `TREES STOOD IN A WORLD`) and one block in `engine/engine3d.js` (grep `TREES IN 3D`). The tree shuts its own square with the reserved letter `♣`, so walking, the
  animals and the motorbike needed no code of their own. The file is fetched and read as data, and the plant rules decide whether it stands. This is the first file the engine fetches for itself.
- **One tree in full, the rest light.** The cherry in blossom is 133,722 triangles, and thinning its clouds (`keep`) hardly lightens it, since each holds 24 leaves or fewer. So the budget is a count of trees and
  not a thinner tree: the one nearest the camera, inside `PLANTVIEW.farFrom`, is whole, and any other is its trunk and light leaves, 12,500. Growing it whole takes a quarter of a second, so it is grown one
  part of the plant a frame, from three tiles before it is wanted.
- **Light, and the same to look at.** The plant builder's own far view draws a leaf as one flat card. A bunch of flowers drawn so was a sheet of paper, and redder, since its one shade was half the shade of the
  flowers' dark hearts. A tree stood here wears `PLANTVIEW.light` instead: every leaf in its place, and a shape made of many parts as one triangle a part, a petal each, of the same surface and shade. Painted
  alone where the one takes over from the other, a small patch was 40 of 255 off before and is 6 now. The far view of the test garden is as it was.
- **Glass only where he is hidden.** The question was asked of a round pillar as wide as the crown, so the tree went to glass when he stood beside it in plain sight. Now it is asked of the tree's own trunk and leaves,
  against fifteen marks on him: more than half covered and it is glass. Glass is always the light leaves.
- **Measured** in the widest world that stands one, 1440 by 900, on a machine with no graphics card, the middle of twelve frames, with no tree and with it. Before it: 642,755 triangles and 95 to 98 ms, then 776,477 and 119.
  Beside it: 644,295 and 91, then 778,017 and 125 (146 before the two changes above). Right behind it, where it is glass: 687,947 and 97, then 713,023 and 108 (150 before). Far from it: 697,241 and 72, then 709,779 and
  73 to 77. In summer, autumn and winter beside it the tree is 21,808, 19,696 and 1,864.
- **Never a closed square with nothing on it.** Until its files are in, a bare trunk stands there in every camera.
- **Glass a crown deep is solid.** Hundreds of leaves, each a third there, hid him as well as solid ones. While it is glass, a skin that writes depth and no colour is drawn first, so only the nearest leaves
  show. The library draws a see-through sheet's back and its front in two goes; here it is told one (`forceSinglePass`), which saved a fifth of the triangles and changed no picture we could see.
- **Checked.** `test/lib/trees.js`, new, nine sentences, eleven seconds in a browser; the light bunch of flowers in `test/plants.js` too. The faults planted, each in a copy, are at its foot.
- **Still to be seen.** The flat cameras draw one small tree shape for every kind, in its file's own colours. No tree was
  timed on a laptop or a phone here.

### 2026-12-26 · a sign in Spanish, and a longer name on its front (mq-v403)

- **What was missing.** A shop's sign had a shape for A to Z and refused every letter with a mark, so a name in Spanish was refused or spelt wrong. And a name was held to a count
  of letters, 9 on a front 6 tiles wide, though the board already wrote its letters smaller where they would not fit.
- **The marks.** `Á É Í Ó Ú Ü Ñ` are their capitals, unchanged, with a mark over them (`T3MARKS`, `t3Glyph`): the acute a stroke that climbs to the right, the two dots, the wave.
  Each stands clear of its letter by more than a third of a stroke, or from the street the two run together. On a shop walked into the board grows upward by the room a mark
  needs, and only where a letter has one. On a shop of the old kind, whose letters are of one size and have no board, a marked name stands a little lower where the eave would cover the mark.
- **A longer name.** The count on a shop walked into is now about a third of a tile a letter (`olNameRoom`): 17 on 6 tiles, 19 on 7 or more. The smallest letter that comes of it, seventeen of the
  widest on 6 tiles, is 0.32 tall. The old kind keeps its count: a longer name there would cost more triangles than one shop is allowed, and its size was never the board's.
- **Refused as before, in words**: a letter with no shape (a small one, a digit, a space, `À`, a mark written apart from its letter) and one letter too many.
- **Nothing else moved.** With plain letters every shop, walked into or not, is the one before to the last bit.
- **Checked.** `test/lib/walkin-front.js`, sentence F4, reads each marked letter back off the sign as a person would, letter and mark apart, on both kinds of shop, and asks the counts from both
  sides; `test/lib/outlines.js` holds the longest name in the dearest letter, `Ó` nineteen times, to its triangles (54,446 of 55,000). The faults planted are at the foot of the first.

### 2026-12-26 · a painted doorway, with a picture on it (mq-v403)

- **What was missing.** Shops walked into differ by wall, roof and name, and from across a street none of those is read. Now a shop may ask for a doorway of its own colour with one of seven marks on it
  (`doorway` on `walk`; grep `A PAINTED DOORWAY` in both engine files).
- **Where it stands.** The building's side runs through the middle of a row of squares, so there is half a square of its own ground before the wall, and the doorway takes 0.48 of it. The two squares before the doors begin
  after that. Its legs stand on the squares beside the doors, which nobody walks on. No square, step or bump was touched.
- **The doors open less.** They used to swing a little past a quarter turn, which is into the legs. A shop with a doorway opens them a quarter turn and no more; the way between them is as wide.
- **It is part of the front.** Its parts go into the front's own list, so it costs no draw of its own, and it lifts and goes to glass with the front. Asked frame by frame, in and out, from each turn of the camera,
  he is hidden by it no longer than by the shop without it.
- **How it is made.** Two legs, a block across them, a stone shoe under each leg, a thin cap; one colour, a little deeper by the ground. A mark is a plate cut out and pinned on: laid once as its own shade and once
  as itself, lit. The pages of the book are cut through to the paint, or it was two white cards.
- **Its name stands beside it**, on the longer stretch. Twelve letters in 3.6 tiles come to about 0.27 tall, over the 0.24 that is the least read from the street.
- **Nothing else moved.** 216 shops that ask for no doorway, every roofline, window, height and awning, are the ones before to the last bit.
- **Checked.** `test/lib/walkin-doorway.js`, new, five sentences. Four in plain node, about five seconds: the rules, the way in, each mark read against a picture drawn by hand, the name. One on the game's page.
  The faults planted, each in a copy, are at its foot.
- **Still to be seen.** The flat cameras draw no front of any shop, so no doorway. On a middling colour, an amber, the pale mark stands out 2.4 to 1: read, and less sharp than on red or green.

### 2026-12-26 · a world's visitors stand as bodies (mq-v403)

- **What was missing.** The people a world names stand as bodies near you. Somebody added while the game runs had no name to be listed by, so a room full of visitors was flat cards beside a round person.
  Now a pack lists the worlds whose visitors have bodies (`VISITTAKE`).
- **Why two bodies.** Measured on sixteen looks, a full body is 14,244 to 38,452 triangles in 33 to 69 pieces. Six behind a window would cost more than the shop. So a visitor has a light body, one piece, wherever they stand, and
  the full one only near you in your own room.
- **The light one is not drawn, it is thinned.** The stand-in we had (`LIGHTTAKE`) has no face and 16 pieces, and is another shape. Here the visitor's own full body is made once and its near points are drawn together until
  2,900 triangles are left, each part keeping its joint and its colour, the pattern of a shirt kept as a small picture. So a new garment or a new hair style is in it the day the full body wears it, with nothing to
  draw twice. It costs about 40 ms beside the 35 of making the body, in an idle moment, once a visitor.
- **What went wrong on the way.** A cap's brim and thin hair came out black: two faces of a thin sheet were drawn into one point and their light cancelled. Such a point takes its upper face's light. A hat sank into the hair
  under it: a round thing thinned is a little smaller, so what lies over hair stands out by a hundredth of a square. The face was a smudge until its parts were cut finer than the rest.
- **The shadows are one piece for them all.** At first each light body had its shadow in its own piece. A piece counts as ground wherever it is drawn, its shadow too, so when the shop was seen through, its floor, laid later, was
  left out under each shadow: a pale disc at their feet, on every side. A fresh reader found it. The shadows are now one piece beside the bodies, however many stand, that is seen through and counts as nothing.
- **One bad entry costs one person.** Somebody added with no look stopped the camera for the page, because their look was read before anything stood round it. It is now read once a frame in one place, and whoever has none gets no body.
- **No flicker.** The light one goes in the frame the full one stands and not before, on one spot, facing one way; near is half a square further for one who is full already.
- **Measured.** Six in a shop, seen from the street: 17,269 triangles in 7 pieces, one of them their shadows. Forty in one yard: about a millisecond a frame of deciding. The mark over somebody with something to say is a picture beside the six, as it was over a card.
- **Checked.** `test/lib/visitors.js`, new, six sentences: the rules in plain node, the rest on a page of its own, the frames of walking in and out asked one by one, nine looks painted light and full and compared patch by
  patch, one of them through the shop from behind. The average over a patch passed a face with no eyes, so the eyes are asked by themselves, against the full one with them taken off. The faults planted, each in a copy, are at its foot.
- **Still to be seen.** A light one shows no sign of what they are busy with. Behind the glass a shop shows them in the glass's own light. No laptop or phone was timed.

### 2026-12-26 · a building's shape is kept, so riding back does not stop the picture (mq-v404)

- **What was missing.** The 3D view builds a scene again from nothing whenever something in it may have changed: he rides in on the motorbike, a season is picked, a tree changes its look. In a street of 26
  buildings laid from outlines that took over a second of the processor's time, and the picture stood still for it. Nine tenths went into the building fronts, which had not changed.
- **What is kept.** A building's three lists of points: walls and front, window glass, lights (grep `A BUILDING'S SHAPE, KEPT` in `engine/engine3d.js`). Its meshes, materials and tags are still new each time, so glass
  while he is behind it and bare while he is in its shop end with the scene, as before. A shop walked into, its doors, doorway and sign, is made each time as it was.
- **What decides that a kept shape still serves.** Everything one is worked out from: all the outline says, letter for letter (corners, height, colours, roof, each piece with its name, awning and display, each shop cut out of it), and the
  theme's own colour with dark or light. The season, the hour, the camera and where he stands reach no shape.
- **How long.** Worn by a scene, the shapes cost nothing more. Once no scene wears them they go after ten minutes, or at once in another theme; and those of all worlds together are held to 128 MB, the world left longest ago going first. One
  world's alone may be larger. The 26 buildings come to 101.5 MB. The graphics card holds none while he is away.
- **Measured** in the processor's time of the frame that builds, on a machine with no graphics card. Riding in: 1,221 and 1,130 ms before, 133 and 105 after. A season picked: 1,374 and 1,248, then 96 and 100. A tree's change: 1,245 and
  1,644, then 96 and 96. **The first ride in after the page opens is not helped** (1,422 and 1,483), nor the first in another theme.
- **Nothing else moved.** In that street, beside the engine before it, fourteen states (four places, in and before two shops, two themes, dark, no season, summer, a winter night) are the same picture and the same pieces to the last bit.
- **Checked.** `test/lib/kept-fronts.js`, new, seven sentences: two in plain node, five on a page, a lost graphics context among them. The 33 faults planted, each in a copy, are at its foot.
- **Still to be seen.** No laptop or phone was timed here.

### 2026-12-26 · learning, turned on by the player (mq-v405)

- **Asked.** Lessons that show only when they are wanted. A small button at the top beside the map turns learning on and off; off is how everybody starts, and then no lesson shows anywhere. On, there are
  two ways: a school, step by step, and the places themselves, in any order. Nothing is locked, turning it off loses nothing, and any world can have it.
- **Built.** A table a pack writes, `LEARN`, and one file that reads it, `engine/learn.js`, loaded for such a pack alone. In `engine/engine.js` there is one question, `lessonShut` (grep `ONE GATE FOR EVERY LESSON`), asked by
  everything that opens a page, names one or marks that somebody has one. It knows a page by its name and by being the same page under another name. A page open beside the room is written again when learning
  is turned on or off, if it has a part that goes with a lesson or a row that leads to one. A gate on the reader alone would have been enough to keep a lesson shut, and the mark over a head would still have promised one.
- **Off in the middle of a scene.** Everybody goes back where he was, as on any Close. The step is remembered until the page is reloaded, used once, and never written on the device. On a phone the page lies over the button and has to be closed first, so the
  step he closed is held until another page opens, and kept if learning is turned off before that.
- **Start.** He is put on the open square nearest the person that somebody walking in can reach, beside them before in front of them, facing them, with the page beside the room. What was under way ends first, each as the engine
  ends it: a door shutting, the tram, the drone, a step, a motorbike's movement. A motorbike he was riding is left where it stands, or, where it would shut a door or a way, on the square it would have rolled back to (`bikeSwap("leave")`).
- **The button has the keyboard after its card, where the world has no use for it.** The engine gives the keyboard back to the world whenever a panel closes. Put down by its cross, this card gives it to the button only with nobody to
  talk to and nothing to read beside him, and it goes to the world at his first step or as soon as somebody comes up to him. Turning learning off never leaves it there: the next Enter would have turned it on again.
- **Checked.** `test/lib/learn.js`, new: twelve rules in plain node on 80 plants, then a village and an island in a browser. The gate was asked of the engine before it, and was red on 24 lines. Its faults, planted each in a copy, are at its foot.
- **Not done.** The mark on the ground before a door, the card a hard place opens with, and somebody who keeps the school's page: the table holds what they need, and nothing shows it yet. On a phone the word on
  the button gives way to the book alone where the place's own chip is long. Nothing here declares a lesson.

### 2026-12-28 · find the piece: a question for a line taken apart (mq-v412)

- **Asked.** From the page of pieces, and only from there, a small game: the line's translation, one question of the pack's, and the pieces as buttons. Only what a piece means waits until it is pressed. Any press tells it, right or wrong; nothing is scored, counted, timed, locked or kept.
- **What is here.** `find` on a line, `{ask,piece}` (`engine/lines.js`, grep `A QUESTION FOR IT`), held to its rules as the pack is read. `engine/find.js`, loaded after `engine/pieces.js` and only for a pack with such a line and a table of lessons: the button on the page of pieces, the game's page
  and the button back to the pieces; a press on a piece tells what it means there, and says it aloud while the Sound switch is on. A pack with pieces and no question loads nothing more. The head of the page of pieces (the way back, the line, the switch) is one function, `pcHead`, for both pages; 64 pages of pieces were compared with
  the ones before it, four window sizes, both languages, with a voice and with none: the same to the letter and to the tenth of a pixel.
- **The game is a state of the page of pieces,** and no page over it. The box is the same one, and what is written in it is the game while `PC.now.find` is there, so the way back, Escape, learning turned off, Close, a change of language and the scene under it are asked once, for both.
- **The smallest shape.** One question to a line: with two, the game would need a way on from one to the next, and an end. No words about the answer: each piece already says what it means and does. The answer is a writing and not a number, so a line cut again cannot point at the wrong piece in silence. Two pieces with the same letters, a full stop or a comma aside, cannot be told apart by whoever has to choose, so neither can be the answer.
- **Checked.** `test/lib/lines.js`: 21 bad questions, each red on the engine before but one that was refused already, an answer with a comma its piece has not. `test/lib/pieces.js`, a part of its own, `find`: a sentence for each thing asked, in a browser, each red before the slice that built it, and two more on what is loaded and on a page with no question, which hold. 54 faults planted in the game, each alone, each red, after two sentences that let one through were mended.
- **After an independent reading.** The translation of a very long line went by with the rest of it in a low window; now it has a row of its own there and stays (`fnKeep`, `engine/find.js`), and the page of pieces is as it was. Red first with a line of 16 pieces and a translation of 160 letters, and 4 faults planted, each red. Two more sentences hold what the game did already and nothing asked: a press hides nothing (H6), and moves neither the page nor the keyboard (H7); 10 faults planted, each red.

### 2026-12-28 · a line to learn, taken apart (mq-v411): its button, its page and what is heard there

- **Asked.** While learning is on, a small button beside a line opens it in pieces: each with its writing, its sound, what it means and what it does there. One press goes back to the same page, a scene's clock and people untouched. A Sound switch,
  off at first; a small Listen for each piece. After a choice, the line he chose stands on the page that says what came of it.
- **What is here.** `pieces` on a line (`engine/lines.js`, grep `TAKEN APART`), read once and held to the rules a line has, and to one of its own: all the pieces together are the line. `engine/pieces.js`, loaded only for a pack with such a line and a table of
  lessons: the page of pieces, its way back and its Sound switch. The lines, the scene, the learning switch, Escape and the change of language each call it in one place. In a world with no such line nothing a player sees is another.
- **One box more, and not another page.** Opening a page empties the one before it, and a scene whose page is emptied puts everybody back and starts again. So the pieces stand in the same page, over what was there, which is hidden and not taken off.
- **The button and the page.** The button stands in the row the line's own buttons have, so a scene's card is no taller for it and three choices still fit in view. A double click that opens the pieces, or goes back, presses nothing on the page that comes. The whole line stays in view while
  the pieces go by under it, but in a window so low that it would take half of it.
- **What is heard.** The whole line keeps its Listen, each piece has one, and all of them are one button in the code (`lnHear`) and one way to speak (`lnSpeak`), with its sentence for a press that brings no sound. The Sound switch is kept as the learning switch is: the letter `1` under the
  pack's prefix and `pieces`, nothing while it is off. With the switch left on and no voice on the device, a press on a piece does nothing.
- **The line he chose.** While learning is on, the page after a choice shows it before what anybody says next, and says neither right nor wrong. Two choices may lead to one step, so a scene now keeps which was pressed beside the steps walked to, and so does the place kept when learning is turned off.
- **After an independent reading (the same day).** On a device with no voice, the language changed with the pieces open lost the scene its sentence about that: each page now asks only itself whether it has said it. Escape held down went back and then closed the page too, and
  Enter held on the button opened and closed the pieces: a key held is one press. A piece's sound needs a letter, as its writing does. And the check now opens the pieces, and turns learning on and off, in the middle of a walk.
- **Checked.** `test/lib/lines.js`: 28 bad lines taken apart, each red on the engine before. `test/lib/pieces.js`, new: a sentence for each thing asked, in a browser, all but two red on the engine with the empty functions.

### 2026-12-28 · in a scene of choices, people walk to their places (mq-v410)

- **Asked.** A longer scene, some 40 steps of it, where whoever has a new place after a choice walks there, the player never waits for them, and going back puts everybody in place at once.
- **Built.** Where a step has everybody is worked out as it was (`moPlace`, `engine/moments.js`), and that is where a walk ends, so a scene stands the same with a walk and without one. The way is the
  engine's one way-finder, `bfsStep`, which may now be told which squares are not walked; the pace is a neighbour's, `WANDER_MS`. One square is asked for at a time, so another choice only changes the
  end. Neighbours who change squares, or more in a ring, would each wait for the other: one steps aside on to open floor, lets the next by and goes on. The game's loop hands the walk its time, so the open map, which stops the world, stops it too. Only `fx`, `fy` and the way a step goes (`go`) are on a person, and none of it outlives the page.
- **In place at once,** as before: no way there; two who stand in each other's way for six steps' time, with nowhere to step aside; a page over the room, from the first or while they walk; less movement asked for; the player elsewhere.
- **The limits.** 48 steps where there were 12, and 4000 words, lists and numbers in one scene where there were 1500: a full step of three lines and three choices is some 80, so 40 of them are 3179. The other limits are each of one step, or
  of a pack, and stand as they were. A pack still holds 200 lines, which is five for each of 40 steps.
- **Checked.** `test/lib/moments.js`, sentence 14, red first; its plants are at its foot.
- **Not done.** The flat cameras draw a person walking as they draw a neighbour: he slides, facing the front. Nothing here declares a scene.

### 2026-12-26 · marigolds made of petals, in a brick bed (mq-v406)

- **What was wrong.** The flowers of the beds and the heaps beside them were built of squashed balls on dark discs: right for a small head on a garland, lumps on a flower at the
  walker's knee. A dark stripe came and went along the bed's edge. And the petals a walker leaves behind faded a little and then all went out at once near the 75th second, where in the flat cameras they
  fade to nothing at 90.
- **A petal is a part.** A tile's shape may hold one of the engine's own leaf shapes (`s:"leaf"`, and `leaf` for which; `docs/NEW-WORLD.md`), baked into the tile's one mesh by the code that bakes a plant's
  leaves. A shape with none is built byte for byte as before, held by `test/prims.js`. One leaf shape is new, `feathered_leaf_3`: nine leaflets, 20 triangles, a fifth of `feathered_leaf_2`.
- **The flower.** Thirty-four thin ruffled petals on a green cup, each a golden angle on from the last, long and nearly flat at the rim, short and steep at the crown, deep at the foot and paler at the
  edge. Ten to a bed, of three colours and no two of a height, with buds still shut, feathery leaves, and a few petals fallen flat on the ground round it that shut no way. The heaps are the same petals.
- **The stripe** was two faces in one plane: the soil ran out under the curb to the curb's own outer face. The bed is of brick now, on its one square, and the soil stops at the wall's inner face.
- **The fade.** Every pixel fainter than a fixed cut was left out, and the fade carried the whole petal under it. The cut follows the fade now.
- **Cost.** A bed was 30,780 triangles and is 16,188 to 16,828; a heap was 11,560 and 11,800 and is 9,760 and 9,952. The park is 115,486 where it was 175,742, and the draw calls are the same (100
  from the usual camera, before and after).
- **Two things the first drawing had wrong.** A bed hemmed in by a fence and a heap had only three fallen petals, so it goes on laying until it has a few. And a heap drifts toward what stopped it while its
  two whole flowers stayed where they were, one over bare ground: they go with it now.
- **Checked.** `test/smoke.js`: the check for a dark disc under every head asks the heads hung as decor, and two new ones ask the beds and heaps for their petals, colours, heights, buds, leaves and fallen
  petals, and the bed's faces, on every bed laid and beside every mix of beds, for two in one plane. `test/engine.smoke.js` holds the fade in 3D to the flat cameras' curve. Each was seen red on its
  planted fault, outside the repository.
- **Looked at** before and after from the same spots, in full day, in the evening and at night, at a phone's size and in the Day of the Dead dress.
- **Not done.** The small heads on the tree's garland, the altar's arch and the cart's lid are the old ones. The flat cameras draw the bed as they did, grey curb and all. No phone was timed.

### 2026-12-27 · where you stood in a large world, a doorway two squares wide, and a row of arches with every arch open (mq-v413)

- **Why.** A place meant for more people needs room for two side by side wherever one goes through today: a way in, a shop's doors, a row of arches. Three small things stood in the way, and each is off unless a world asks.
- **The square you stood on.** A save cut both of its numbers at 63. In a world wider or deeper than 64 squares you woke somewhere else, or at home when that square was a wall. They are now held to the last square of the world
  the save names, and to 63 where it is smaller, so nothing changes in any world of the usual size (1,826 saves compared). A number past the last square is still brought back to it, by a link too.
  `test/lib/save-place.js`, new: a real reload and a real press of Continue.
- **A doorway two squares wide.** `wide:2` on a shop walked into: its `door` and the square beside it, and one leaf of the doors to each. The first idea, today's leaves drawn twice as long, stood right across the walk when open. So a leaf a
  square long goes on past the quarter turn until it lies against the front (175 degrees), and to do that it hangs a little further out: at 0.27, where the short ones hang, it went through the stone foot of the wall at two thirds of its turn. It
  hangs at 0.345 and ends inside the half square that is the building's own. Round a painted doorway it hangs at the legs' face and folds back over them, 0.1 of a square over the walk, 0.4 from the middle of whoever passes.
  A scene built again while somebody stands where they sweep used to find them shut and half open them into him; now, where somebody is by the doorway already, they are built standing open.
- **What read one square reads both.** The rules on a front (each square on its side, clear of its ends, clear inside), the squares kept clear before the doors, how near somebody is, the motorbike's stop and where it may be left, the way out of the room for whoever is seen in it, the
  painted doorway and the room left for the name. `olDoorsOf` and `olDoorSwing` say the squares, once. The sweep takes in the squares on either side of the two in front, so those are kept clear as well, and the doors open 1.4 squares sooner: a dog comes at 160 ms a square, and they take 340 ms.
- **The arches.** `wide:6` on the arcade: three arches of two tiles, the piers on the lines between tiles, all six tiles open. The rule that shuts tiles did not change; it already read where each pier stands. A six stood on a half tile, or too deep, would shut some of them without a word,
  so the shape may now say that every way through it stays open (`whole`), and it is refused.
- **What stands across the way (2026-12-29).** Straight before a shop's doors, a building whose entrance block stands over its roof line lay over up to 86 in a hundred of the picture as he walked in or out, for 12 or 13 frames: only its roof was asked
  whether it stood in the way. The block is asked too now (`t3WalkGates`), and from two steps ahead of him, for going clear takes most of a step. A doorway one square wide had the same fault, and has the same mend. `test/lib/walkin-front.js`, F14, red first.
  Before any shop walked into, a building across the way now goes clear about a step sooner as he walks out, and worlds with no such shop are untouched. F15 holds that a block to one side, or too low, clears it for no more frames than no block does, give or take eight, and that four squares on is too soon; F16 that two squares on is soon enough and one is not.
  Asking of the ground further out from the doors was tried with it and left out: with the camera behind the shop, 8 in a hundred of the picture then changed in one frame (F12). Still to do: whoever stands still one square inside and then walks out sees the block
  for 10 frames, and one whose top is about as high as the camera shows for 3 to 6 frames on the way in; one with its top at 6.6 shows on the way in too, for 4 frames, over up to the whole picture.
- **As it was, everywhere else.** With no `wide` a shop's front, leaves and squares, and an arcade's parts, are the base's byte for byte. No world here asks for either.

### 2026-12-31 · a shop as wide as its building: two walls in one place (mq-v416)

Seen in play from the street: the building's side wall broke up into steps and stripes of a second colour. The block of a shop walked into
has a skin of its own round its sides, and in a shop as wide as its building that skin lay in the very place of the building's wall, so the
card drew now one and now the other. On such a side whatever of the shop comes out to the side of its block now stops 0.02 short of it
(`t3WalkTuck`), inside the building's wall, which is the one seen. The top of the wall keeps its width as a thin
lid, or rain would fall between the two: the question about rain (F5) caught that. A shop with room beside it is made as it was, byte for byte. The question
is I11 in `test/lib/walkin-inside.js`: rays from the four sides and from above, and no two faces in one place. It was red at 108 places.

### 2026-12-31 · a shop as wide as its building: the side walls that nothing took away (mq-v415)

A shop walked into is cut out of its building, and what is left goes nearly clear where it stands between the camera and him.
What was asked was whether any of the building beyond the shop's own block stood in the way. Where the shop reaches both
corners, the sides round those corners are still the building's from end to end, as thin as paper and with nothing behind them:
no point of the way lies in them, so none was ever found, and with the camera turned a quarter either way he was drawn over a
blank wall and the room was gone. The walls along the shop's block are now asked as a tall entrance is, by whether the way
crosses them (`t3WalkFlanks`). Asked by I9 on every open square in every turn: 40 places hid him before, none after. A
building that goes on past its shop is asked nothing new. In the same step the map drawn tile by tile shows a shop's furniture
as things, where it was bare floor (I10).

### 2026-12-29 · a shop that opens soon: its goods in the windows, its doors shut (mq-v414)

- **Why.** A street has shops nobody can walk into yet. A shop of the first kind is a front with a name and says nothing of that; one walked into needs a room, things and a keeper. Between them: a front with goods to look at,
  shut doors, a label across them, and a line that says so when somebody comes up to them.
- **What a world says.** `soon` on a `shop` piece of a front: `{door, goods, windows?, top?, h?, deep?, awn?, wood?, board?}`, and `OPENSOON` once for the whole game, the label's two lines and the sentence in each of its languages (`docs/TAGS.md`).
  Two looks, each a pair: round arches under clay tiles, and tall dark-framed glass under a flat band. Two kinds of goods, `beauty` and `clothes`. No world here asks for either.
- **The ground.** The front stamps nothing: his way there is what it is before a plain wall, on foot, on the motorbike and on a diagonal. Nothing else may be stood on the door's square or the two before it.
- **The line.** Said once each time he comes to the doors, after the same pause as a wall's words, and again only when he has taken a step. A key held for ten seconds says it once.
- **The label.** One board as wide as the doors, 0.94 by 0.54, straight, its words painted as they are written and never read as markup; one picture for all the fronts of a colour theme. It goes clear with its building and comes back with it.
- **Beside and behind.** The building across the way goes clear before such a front, as before a shop walked into. The building's own ledge ends at the front's side; before that, small blocks of it showed through where two stood half a square apart.
  Refused in words: a front lower than its building or over 6, a low wall that would stand through its roof, another front, a gate or a bay within 0.92 of an inside corner it stands by.
- **Cost.** At most 60 in a hundred of a shop of the first kind as wide, with the same name. The glass front came to 24 to 25. The arched one was 58 to 65, over at 6 and at 12 wide, and is 52 to 59: its roof tiles and its goods leave out the faces nobody sees.
  From the game's own camera the pictures before and after differ in at most 270 points of 515,264. Nothing in the glass front is lit by itself, and in the arched one the small lantern alone.
- **What was wrong on the way.** The goods made for the first shop's narrow cases looked like toys in windows this deep, so these have their own. The glass doors' foot rails lay in one plane with the uprights, and striped while the building was clear: they end at the uprights now.
  Letters lit from within, as a shop walked into has, were too yellow here; these are paler and not lit.
- **Checked.** `test/lib/soon.js`, new, with a file each for the doors, the neighbours, the pages, the view from the walk and the weight: twenty-six sentences, and two more held by `test/lib/walkin.js` (every shop walked into is the base's byte for byte) and
  `test/lib/kept-fronts.js`. `--node` asks the plain-node halves; `test/engine.smoke.js`, part `rest`, asks the page ones, by real keys. The last holds the game's own page to the base's engine in its fifteen places: the scenes, the pictures of every
  camera, the steps, the lines and the dice. The faults planted are at the foot of each file.
- **Not done, and known.** Turned round behind such a building while it is clear, its roof shows whole tiles where the older roof shows loose discs. One small striped patch stays at the lower corner of the glass bay's frame while the building is clear.
  At night the goods get no light of their own, and an open shop of the first kind beside them looks darker inside than they do. The weight was held with a name of seven letters at three widths: one of fourteen, at 6.5 wide, is 60.4 in a hundred.
  The flat cameras draw no shop front, as before. The pages ask the 3D camera unturned. No room stands behind the doors: `deep` keeps the place for one.

### 2026-12-30 · a count after a shop's name, and a lamp beside its sign (mq-v417)

- **Why.** A shop walked into has a name and nothing that changes. Two small things on its front may now say something about it from the walk: a number after the name, and a lamp that is lit or dark. What they mean is the world's to say. Each is off unless a world asks.
- **What a world says.** In the shop's `walk`: `count`, a whole number from 0 to 99, and `lamp`, `true` or `false`; or, for either, a function that answers one. The sign is baked once into the front's one mesh, so a plain value is read once. A function is asked when the rules are read and then
  once a frame while the shop is in the frame (`t3WalkSignTick`, where the doors are turned), and what is drawn changes only when the answer does. It is called inside a try: one that throws or answers anything else is refused at boot in a sentence, and later draws no count and a dark lamp.
- **The count.** After the name on the name's own board, on the capitals' foot line, eight tenths of a capital tall, in raised digits lit as the letters are and warmer, each with the shade it throws. The digits are a small mesh of their own, a child of the front's: made anew when the number changes,
  so the name's triangles are never touched. Room is kept for two digits whatever the count, and the rules take two letters off the longest name, so a name is never smaller than the longest one its front already takes.
- **The lamp.** A globe under a cap on an iron arm, a quarter of a tile past the end of the board that is farther from the doors, level with the board's middle: 2.85 up or more and under 0.5 out, all of it over the building's own half square. Beside a very short name it stands clear of the doors too.
  Dark, it is dull glass. Lit, a globe of light stands round it and a faint glow lies on the wall, 0.28 from its middle; both are drawn without the hour's light and no light is added to the scene. The first look stood it at the end of the front, a tile and more from a short name, and it read as a lamp of the wall and not of the sign.
- **What it costs the name.** Half a tile of the sign's stretch for the lamp, two letters each in the rules: 15 letters on 6 tiles with one, 13 with both, 17 with neither.
- **As it was, everywhere else.** A shop that asks for neither is the base's byte for byte: every mesh of nine looks, and the list of parts its front is made of. No world here asks for either.
- **Checked.** `test/lib/walkin-count.js`, new, six sentences. Five in plain node, about fifteen seconds: the rules, each digit read back against a picture drawn by hand, the name the same whatever the count, the lamp measured, and nothing where no shop asks. One on a page, by day, at dusk and at night
  (`test/engine.smoke.js`, part `rest`). Twenty-eight faults planted by its `--selftest`, and five more of the page by hand in a copy; the list is at the foot of the file.
- **Not done, and known.** The flat cameras draw neither, as they draw no name. The lamp is small: about ninety points of a picture 900 wide from four squares off. A count has no word beside it, so what it counts is the world's to make plain. The page asks the 3D camera unturned.
- **A world's visitors as bodies in its shops alone, the same version (2026-12-31).** `VISITTAKE=["yard:shops"]`. A street with a crowd on it went past the line of 200,000 triangles and 550 pieces when every visitor was a body (277,613 and 684, measured with eighteen of them), since each one near you is a full one. With `:shops` only those standing in a shop one walks into are bodies: light ones through its glass from the walk; once you are in, the two nearest you full and the rest light (`VISITFULL`: six full ones in one small room took a frame of 98,874 triangles to 297,326); and a card for everybody on open ground.
  `visitorOf` asks `olShopAt` for the square they stand on, so one who goes in or comes out changes with it. Held by sentence 7 of `test/lib/visitors.js`, red on seven plants: everybody a body, the wrong way round, the word not heeded, a world and its shops both let in, every one full, one full, and no grace, so a step to and fro changed them.
- **And the wall of a shop as wide as its building (mq-v416), finished.** `t3WalkTuck` drew in only one end of a piece as wide as the whole shop, the skins under its roof. Each flush side is now taken in turn. Held off the parts by I11, with the shop as wide as its building and with room on one side or the other: red on one end only, on a piece moved and not narrowed, and on a thin one left where it was.
- **A fresh reader, the same day.** One fault: the full body of a visitor who had stood by him in a shop and gone out again was kept for as long as they stayed in that world (40 kept, and 24 is the most), because the line that lets bodies go asked who *has* a body and not who *may have had* one (`visitHad`). Four of the reader's own plants were caught by nothing and are asked now: old numbers' shapes never let go, the lamp at the end nearer the doors, the sign not asked while he is inside, and two full bodies when there is room for one.
  And a thing to know when writing a `count`: it is first asked before the game has any people or places, so it reads a variable of the pack's own.
