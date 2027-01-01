# Starting a new world — the template

*Opened 2026-09-05. The owner wants a template that any later custom game can start
from: a new world, a new town, a new city. Everything below was read off the tree at
`mq-v64`, not from memory; where the engine is not yet ready for a second world, it says so.*

A world is **a folder**. The engine never changes. Meridian is the worked example sitting next
to you — copy any file out of `content/meridian/` and edit it.

---

## 0 · Before a single file: the interview

Run `/game-brief` for the person whose world it is. It produces `docs/for-<name>/` — a README
written *to* them, `QUESTIONS.md`, and `AFFECTED.md` (which answer moves which file, and how
big the ask is). A questionnaire folder in the private repository is the reference. **Do not skip this to "just start building":**
every expensive reversal in Meridian's history was a thing nobody had asked for.

Then open a bible and a ledger on day one, empty:
- `docs/<name>/STORY.md` — who the player is, what the town wants from them, endings.
- `docs/<name>/CITY.md` — districts, open parcels, pending ❗ decisions, decision log.
- `docs/ASKS.md` — **every owner ask, written back to him as a goal with each decision a numbered
  rule and every requirement exact (every number, every "not", every condition), confirmed by him and
  logged before building, with personal details as `[stand-ins]` and nothing of his quoted.** Anyone
  else interviewed for the world is treated the same way: their words stay in the conversation, and
  only what they confirm is written down. This
  ledger is the single practice that stopped requirements from falling through here.
- `docs/OWNER.md` — the owner's standing rules. Meridian's are a good default; the ones that
  travel to any story are marked *(travels)* below.

**One question the interview must ask, every time (2026-09-05): "does this world have a star dog?"**
A star dog is a pack's choice, never the engine's: a pack marks him in `CRITTERS` with `role:"star"`, and
may declare `DOGNAMES`, a pool a new player's star dog is named from; the player may rename him (#264). A
world for someone else gets its own dog, or none. Ask before declaring a new world's `CRITTERS`.

## 0½ · Does your world END? — ask this before anything else (2026-09-09)

**The owner's decision, signed:** whether a world ends is the pack's choice, and **the template's
default is that it ends.** A pack that says nothing gets a last day, an epilogue and a grade.

    const ENDLESS = true;    // in the pack's config.js — this world never ends

Ask it first, because every later answer depends on it, and because getting it wrong is not a
setting you notice — it is Meridian's goodbye speech printing itself into somebody else's game.
That already happened to a second world before this flag existed.

| | **A world that ENDS** (the default) | **A world that does not** |
|---|---|---|
| Declares | `CHAPTERS`, and nothing else | `ENDLESS = true`, and **no** `CHAPTERS` |
| Has | a last day, an epilogue panel, a grade | none of those |
| Story shape | an arc with a last visit | people you keep returning to |
| Good for | a course, an engagement, a season | a place you inhabit; a backlog; a comfort world |

**Do not keep the chapter skeleton with the lesson removed.** Nacho's warning, and it is the whole
trap: *a last visit with nothing to graduate from is a countdown to nothing.* Pick one shape.

**✅ The fault this section used to warn about is FIXED — the warning itself had gone stale, which
is why it is rewritten rather than deleted.** `ENDLESS = true` once froze district progression: the
ending ceremony and the city's growth were the same switch, so an endless pack with two or more
districts sat in district one forever with no error. The two were **split** (`chOpenDue()` at
`engine/engine.js:311` is the city, `chDue()` at `:312` is the ceremony, and `chAdvance()` at `:315`
runs from the Next handler whether or not the world ends). L12's own recommendation — *split, not
rename* — is what shipped.

**This paragraph spent an unknown number of days telling a new world a fixed bug was unfixed, with
two line numbers that no longer pointed at anything.** That is the failure mode this whole file
exists to prevent, and it is recorded rather than quietly corrected: a doc that describes a game we
do not have has now cost this project time three times.

**❗ What IS still true, and it is a different fault.** The *engine* now handles endless-with-districts;
the **shared suite still forbids shipping it.** `test/engine.smoke.js:794` (`if (endless && chapters)`) fails any pack that
declares `ENDLESS` and `CHAPTERS` together — *"a world that does not end cannot also have a last
day"* — which was right before the split and is wrong after it, because `CHAPTERS` does double duty:
it is both **the endings** and **the districts**. A world that never ends may still have a second
neighbourhood. Until that assertion is corrected, the table below stands as written, not because the
engine cannot do it but because the gate will not let it out. Registered as L12 in `docs/TAGS.md`.

## 0¾ · How do people SEE your world? — the second question (2026-09-10)

Ask this right after *does your world end?*. Those two decide more downstream than anything else:
one shapes the story, the other shapes everything you will ever draw. **Ask it as a feel question,
never a technical one** — "which cameras do you want" is unanswerable before somebody has seen their
game, and it invites *all of them, why not*.

> **How do you want people to see your world?**
>
> **a — Face to face.** You walk up to someone and see their face. Rooms have walls you look past,
> things stand up and cast shadows. Warmer, and more to draw.
>
> **b — From above.** You see the whole room at once, laid out like a board. Clearer, calmer, less
> to build — and you still see people's faces here, they just do not turn to you.
>
> **c — Both, and let the player pick.** What Meridian does.

Then the follow-up that does the real work:

> **Is there anything in your world you would want somebody to lean in and look at?**

Yes means depth. No means the board. That question gets a true answer out of somebody who has never
thought about cameras, which is the point. **Tell them it can change later — it costs art, not
architecture.**

    const CAMERAS = ["top","front"];   // in the pack's config.js — say nothing and you get all four

A camera a pack does not declare has **no button** and cannot be reached, however it is asked for —
including by a saved choice from before a pack dropped one.

### And what a glyph looks like — one entry, FIVE slots

A glyph has five views. It used to be describable in two, with two holes: the leafy top of a tree
was hardcoded in the engine, and there was nowhere at all to describe the isometric view.

    TILEART["J"] = { top: fn, side: fn, crown: fn, iso: fn, mesh: fn }

Fill in the views you care about; the rest come back empty and the renderer decides. **A bare
function still means `top`**, so nothing already written changes. `crown` is what stands *above* the
tile — a tree's canopy, a lamp globe, a market umbrella.

`mesh` (2026-09-21) is the 3D one: a list of parts the camera merges into a single shape, so a
glyph that has one is never a box and never a picture. **Five primitives, and the fifth is
`torus`:**

    { s:"box"|"sph"|"cyl"|"cone"|"torus",
      x,y,z,            // tile units, y up from the floor, the tile's centre at (0,0)
      w,h,d,            // box
      r, rt,rb, h,      // sph / cone / cyl (rt,rb taper a cylinder into a thrown pot)
      r, t, arc,        // torus: ring radius, tube, and how much of the ring
      rx,ry,rz, sx,sy,sz,
      c:"#RRGGBB",
      cb:"#RRGGBB",     // a second colour: c at the part's highest point, cb at its lowest
      a: 0.55 }         // ANY `a` under 1 is GLASS — a second, transparent mesh under the tile's
    { s:"leaf", leaf:"round_petal_1", x,y,z, rx,ry,rz, sx,sy,sz, c, cb }   // a leaf or a petal (below)

`torus` is easy to miss and it is the one that stops things looking printed: a ring on a stove, an
arch over a door, the bones on a pan de muerto, the handle of a cup. The engine's own comment said
"box, sphere, cylinder, cone" for a year while the code had five; it says five now.

`cb` (2026-11-08) shades a part evenly from its own colour at its highest point to `cb` at its
lowest, by height as the part stands, after its turns: a leaning part shades by how it leans, not
along its own axis. It is worked out as the shape is built, one more pass over the part's corners, and
adds no triangle; nothing more is done while the thing stands, but a shape built again pays that pass
again (a kitchen's column is built again on every frame of a door's swing, and when a thing is put or
taken). Both colours go through the player's colour theme, and the time of day
tints them alike, because they are drawn with one material. A foot in shade or a toasted underside is
one part with a `cb`, not a second part. A part without `cb` is built exactly as before. A part that
imitates light (a second colour standing for shade, a colour chosen as shade or shine, a shadow or a
shine drawn as a part) is added to the list in `docs/3D-LOG.md` (grep `## Parts that imitate light`),
so a later upgrade of the engine's light knows what to revisit.

**A leaf or a petal is a part too** (2026-12-26). `s:"leaf"` is not a primitive but one of the engine's
leaf shapes, the ones its plants are grown from, and `leaf` says which by its name (`LEAFSHAPES`, in
`engine/engine3d.js`: `round_petal_1`, `frilled_petal_1`, `feathered_leaf_3` and the rest). It is a thin
sheet that grows up from where it is put, one unit long, so `sx`/`sy`/`sz` give it its length and width;
`c` is its tip and `cb` its foot. It is baked into the tile's one mesh with everything else, so a flower of
thirty petals is still one draw call; a shape that holds a leaf is drawn on both faces, and one that holds
none is built as it always was. A leaf counts for how tall the thing is and not for how far it reaches, so a
petal past the edge of a bed is no roof over the next tile. A name the engine does not hold is refused in a
sentence. What a kitchen keeps and what a crew builds take no leaf. `node scripts/leaf-uses.js --shape
<name>` says which plants use a shape and which world's drawings name it.

**Every key a part may say is in one list** in the engine, with what kind of thing each is (shape, leaf,
place, size, angle, stretch, colour, glass): `PARTKEYS`, in `engine/engine3d.js` (grep `THE ONE LIST
OF WHAT A PART MAY SAY`). Anything that reads parts takes its keys from there and keeps no list of its
own: in this repository, the kitchen's check of a thing's parts (each key held by its kind's bound),
what it makes smaller to fit a shelf, and the shape gate's harvest; code a world writes that reads parts
should do the same. A key that is not on it changes nothing the engine draws (a marker a world keeps on
a part for itself), but a kitchen refuses a thing whose part carries one.

### What the engine already has a shape for — and the ONE line you write to take it

`engine/shapes.js` ships thirty-nine shapes **named by what they are**, not by a letter (counted 2026-12-12):

    plant · tree · desk · table · crate · shelving · fridge · stove
    counter · draftingTable · picketFence · wellRail · doghouse
    hurdle · tunnel · weavePoles · planter · grass · siteSign · dogMess
    freezer · upperCupboard · lowerCupboard · drawers · wallShelf · worktop
    wardrobe · kitchenColumn
    lampPost · bowlPlanter · urn · bench · shortPost
    porch · arcade · canopy · pergola · planterBed
    motorbike

`SHAPEBIND` in that file is the engine's reading of its own letters, 31 of them: `P J D T H S W V K A F ◺ 9 3 4 5 b g X`,
the kitchen wall's six `▉ ⬒ ⬓ ☷ ⊤ ━` (2026-10-29), the closet `⎕` (2026-10-30) and the street's five `⫯ ◡ ⚱ ⨅ ⊺`
(2026-12-08), each a letter no world laid before it was bound. Eight shapes are bound to no letter: the five walkway
structures, `porch` to `planterBed`, which a world stands by name in `STRUCTURES` (§1, before `OUTLINES`); `dogMess`
and `kitchenColumn`, which the engine stands itself; and the `motorbike`.
`3 4 5` are the park's agility course; each is turned to the line the dog runs through it, which the
engine reads off the order the gear is laid on your park's map (mq-v232). `b g X` are the marigold
planter, a tuft of grass and the site sign (mq-v233).

**The desk, table, bookcase, counter and stove are the engine's own drawings, standing up** (mq-v233).
Each is built from what its letter's `TILEDRAW`/`TILESIDE` draws — the round table under a woven gingham
cloth with two plates and two chairs, the counter at a person's waist with the espresso machine on every
third tile, the charcoal range on feet, the bookcase against its wall with a dark gap over every row of
books — and says so on the shape (`.drawing`). Take them by name like any other letter. Until mq-v233
the gate refused all five, because the library's versions were plainer objects than their drawings, and a
world that laid them got boxes with a photograph of the thing on each face — which reads as 2D.
**It is an offer, not a default.** You take it by naming the letters you agree with, in one string
in your `art.js`:

    const SHAPETAKE = "PF◺AWJ9";        // the letters the engine may shape for me

**No `SHAPETAKE` means no shapes.** That is deliberate and it cost something to learn: the first
version of this gate bound every letter a pack had not spoken about, reading silence as agreement.
But a world that never mentioned a letter has not agreed about it — it has said nothing. A
second world lays six `H` and calls them RACKS in its houses; the engine's `H` is an open PRODUCE
CRATE. That world had never drawn `H` at all, so every question the gate knew how to ask ("did this
pack draw it? declare it? give it a mesh?") answered *no*, correctly, and six crates of tomatoes
stood up in the bedrooms. **Nothing in this engine records what a world MEANS by a letter it has
never drawn.** Only you know that, so only you can say it.

The gate in `engine/engine.js` then also refuses a letter you named if:

- you gave it a `mesh`, a `TILEART`, a `TILEART_SIDE` or a `TILEMETA` row — you already answered;
- it is walked across in your world and its shape is not one that stands on a walked tile — see the
  contact-shadow note below. The planter and the grass are (`.walk`): taken, the gate marks the letter
  as standing in your world, so the shape stands and its shadow has something on it. If you mean your
  beds to be walked round rather than through, put `b` in your `SOLIDX`;
- **it is already drawn standing up and the library's shape is not that drawing.** A solid with a
  `side` drawing is built as a box that wears its top-down art on its lid and its side art round its
  four faces. The `mesh` view has no texture channel at all — a part is a primitive, a place, a size,
  a colour and an alpha — so a shape that is not the drawing would DELETE it and put a different
  object where it stood. Since mq-v233 every library shape for such a letter is that letter's drawing
  and says so, so this refuses nothing the engine offers; it stays for the next one.

If you want a VARIANT of a library shape, write the mesh yourself and the first clause lets it
straight through — a table cleared for whatever your world sets on it, for instance:

    const TILEART_MESH = { T: o => SHAPES.table({ ...o, cleared: somethingOnIt(o) }) };

**Your world means something else by a letter?** One line, in your `art.js`, and it is the same
line whichever way you go:

    TILEMETA["I"] = { lift:13, kind:"facade" };   // MY I is a shopfront, not a grocery counter

That is a real example. A second world's `I` is a storefront face at wall height; the engine's `I`
is a waist-high counter. Without that row that world would have a counter standing inside twelve of
its shops.

**And to borrow a shape for a letter the engine spells differently:**

    const TILEART_MESH = { "▯": o => SHAPES.shelving(o) };  // my shelving is spelled ▯

**The arrow is mandatory and it is not style.** `engine/boot.js` is the last script tag in both
shells and it is what loads `engine/shapes.js`, so your pack file is evaluated BEFORE `SHAPES` and
`TILEMESH` exist. `TILEMESH["K"] = SHAPES.counter` throws *"TILEMESH is not defined"*, and even
`TILEART["K"] = { mesh: SHAPES.counter }` throws *"SHAPES is not defined"*, because the object
literal is built the moment your file runs. The arrow defers the lookup to draw time. **And you
must DECLARE the table**: a world that has never written a mesh has no `TILEART_MESH` to add a key
to, so `TILEART_MESH["K"] = …` throws *"TILEART_MESH is not defined"*. All three wrong forms and the
right one were planted against a second world on 2026-09-22 and only the right one printed OK. This
is written here because the eager form was documented in five places and not one of them ran.

**Why it is a line you write and not a default you inherit — three reasons, and all three were
bought.** *One:* a letter means what a WORLD says it means, and a default that overrode you would
be the engine deciding what your alphabet is. *Two:* a default cannot tell agreement from silence,
and the difference between them is six crates of produce in somebody's bedroom (above). *Three:* a
shape you did not ask for is not free even when it is invisible. The 3D ground bakes a soft contact shadow under any tile that HAS a mesh, without
asking whether that tile can stand — so binding a shape to a walkable letter paints a smudge on the
pavement with nothing over it, baked into a texture where no scene-graph dump will ever find it.

### The plant dials are locked unless your world turns them on (mq-v328, 2026-12-07)

A plant file can be drawn with three dials turned, without a new file: **leaves** (every cloud's count, from a quarter
to twice, at least one leaf a cloud), **trunk** (every cylinder and cone, the trunk and its branches together, from half
to one and a half times as thick) and **branches** (0 to 4 extra branches, each a copy of one of the plant's own branches
that names its wood, turned round the plant into the widest gap, its leaves from their own seed). The file is never
changed. **They are locked** unless your world says exactly this, in one of its own files:

    const PLANTDIALS = true;            // this world may turn its plants' dials

Anything else (no line, `1`, `"yes"`) leaves them locked: a dial asked for then changes nothing, and the engine says so.
A branch is marked for copying by its leaf cloud's `wood`, the number of the cylinder or cone it grows on in the same
file; a plant that marks none gets no extra branches. A plant the dials take past a ceiling is refused whole, like any
other file, and says why. The check is `node test/plants.js` (its part K).

A plant file (`content/<world>/plants/<kind>.json`, read as data and never run) is an object, `kind` `category` `height`
`leafTypes` and `parts`, whose `parts` is a list of parts. Each part is one of the
five primitives every mesh uses (`box` `sph` `cyl` `cone` `torus`) or one of a plant's own two kinds: `leaf`, one leaf of a
named leaf shape, and `leaf_fill`, a cloud of them (its `mode`, `shape`, `count`, `seed` and the rest). Each kind takes only the
keys listed for it in the engine (`engine/engine3d.js`, `PLANTKEYS`), and a key it does not list refuses the file. A world
that grows plants from files keeps its own record of which plants use each leaf shape, `content/<world>/leaf-uses.json`,
written by `node scripts/leaf-uses.js` and compared on every build by `node scripts/leaf-uses.js --check`, so the plants a
shape changes are known before anyone edits it. A world with no `plants` folder keeps none; today that is every world.

### A world with NO `mesh` anywhere, in 3D — so you can leave it blank on purpose

You do not have to draw a single part. Here is exactly what you get:

| what you laid | how it stands in 3D with no `mesh` |
|---|---|
| a wall or a facade (`kind:"wall"/"facade"`) | a full-height box wearing your `top` drawing on its face |
| any other solid (`kind:"furniture"`, `"appliance"`, `"prop"`…) with a `side` drawing | a box as tall as its `lift`, your side art on all four faces |
| a solid with NO side drawing | **a billboard — a flat picture standing in the street, turning to face the camera.** This is the thing `#39` exists to hunt |
| a tree (`kind:"tree"`) | a trunk box with a canopy billboard over it |
| a fence (`kind:"fence"`) | an upright plane with your drawing on both sides |
| a walkable tile | painted flat into the floor, as in every other camera |

**That is a real, shippable world** — it is what Meridian looked like until 2026-09-21 and what a
second world looked like until 2026-09-22. It reads as a board game with cardboard standees, which
for some worlds is exactly right. Choose it on purpose, and know that `test/engine.smoke.js` will
list every letter still standing as a picture (`Still flat in 3D (#39): …`) every single run, so
the cost is always in front of you and never a surprise.

**The recipe for giving a thing a shape yourself — from the 2D drawing to a frame at phone size,
and what the marigold taught — is `.claude/skills/shapes/SKILL.md`. Its step 0 is "look in `SHAPES`
first", because the cheapest shape is the one already written.**

**Three keys in the same table are not glyphs but KINDS** — things the engine builds itself and asks the pack to
dress: `prop:ofrenda` (the season's altar), `prop:bridge` (what stands on a plank deck — the engine keeps its deck
and rails and ADDS the pack's parts, laid at the deck's height and slope; the function gets `{x,y,ew,cam,slp,h,edges,pet}`)
and `prop:tram` (the trolley's body; the function gets `{len,h,fl,cab}`, +x is the direction of travel, and the
wheels and the driver stay the engine's). A part with `a:` under 1 is glass: a second, transparent mesh hung under
the tile's. A pack that answers none of them gets the boxes it always got. (Crew iteration 11, 2026-09-21.)

**A layer costs nothing to have.** It costs one drawing wherever you want to differ, and partial is
normal: a second world runs a whole map on **nine drawings** across 45 glyphs, and Meridian has
18 solid glyphs with no side drawing at all.

## 0⅞ · If the world is meant to be CALM, say what replaces the pressure — before you build (2026-09-11)

**This is the third question, and it is the one a new world is most likely to skip**, because
"relaxing" sounds like a description of a mood rather than a specification.

`[WEB]` Cook, Serve, Delicious! 3 shipped a Chill Mode that removed customer impatience and walkouts
entirely. The studio — a decade into the genre — **could find nothing to put in the hole, so it
capped the medal at silver instead.** That is an admission that the score was the content.
(https://www.thexboxhub.com/cook-serve-delicious-3-review/)

**So a world briefed as calm owes an answer to one question before a file is written: *what now
generates interest?* "The player enjoys the freedom" is not an answer.** The five that other games
have shipped are in `docs/GENRE-RULES.md` R1–R5, each with its trap: **comprehension** (the thing is
incomplete and you reconstruct it), **reading a person** (what you make is the reply, and it changes
what they say next), **fit** (a light constraint that yields instead of punishing — the expensive
one, it needs an inventory this engine does not have), **unrushable duration with abundance**, and
**tactility** (spend it last, on two or three objects).

Three rules that travel with this, and each is cheap to honour and expensive to retrofit:

- **`[CODE]` A pack that declares nothing inherits no stakes.** `STK()` defaults to `{mode:"none"}`
  (`engine/engine.js:359`) and `stakesCfg()` reads stakes **per chapter** (`:362`), so *"a calm world
  with exactly one scored thing in one district"* is already a seam. **The calm version is the cheap
  version here, which is unusual — do not spend engine work buying it.**
- **Never build a day budget.** `[WEB]` It is how a timer comes back wearing cozy clothes: it never
  counts down in front of you, it just makes every action cost something scarce. `[CODE]` The engine
  reads the real clock for light only (`drawDaylight`) and nothing in it spends a day. **That is a
  property to preserve, not an omission to fix.**
- **Decide what a mistake MEANS, and write it down.** Eight shipped answers are in
  `docs/research/2026-09-11-cooking-games.md` §3. The two cheapest: *the mistake becomes dialogue you
  would not otherwise have seen*, and *a named, blameless skip* ("Let It Be"). **A mistake is only a
  punishment if it SUBTRACTS.**

## 1 · The folder — nine files, and which ones the engine actually needs

```
content/<name>/
  strings.js     UI            — every word on screen, en + es (or one language)
  quests.en.js   QEN, FQEN     — the quests; FQ* is the pet's side quest
  quests.es.js   QES, FQES     — the mirror; the test suite holds them in lockstep
  npcs.js        NPCE NPCN NPCLOOK WNPC …   — who lives there, what they look like, where they stand
  maps.js        WORLD_DEFS PORTALS …       — the town as rows of characters
  art.js         TILEART TILEART_SIDE TILEMETA DECOART BUILDTPL …  — the pack's own drawings
  config.js      GAMEV MAXXP LEVELS CHAPTERS …  — version, progression, districts
  room.js        INTERVIEW     — the office intake (Meridian-specific; optional)
  docs.js        DOCS READS DOCUI  — the paper the world produces (optional)
```

**Nine is Meridian's number, not the engine's.** A pack may drop files and add its own — a
second world has no `room.js` and adds `record.js` (its `RECORDSRC`, §9). Two rules that only
became visible once a second world existed:

- **Dropping a file means dropping its `<script>` tag too.** A second world's shell loaded
  `content/room.js` for weeks with no such file behind it — a 404 on every load of that world since
  the folder was made. It was harmless (`INTERVIEW` stays undefined and the engine does less, which
  is the intended off state) and that is exactly why nothing noticed: a browser does not throw for
  a `<script>` that 404s, so `pageerror` never fires and an aborted-request harness never sees it.
  **Both halves are fixed and this paragraph is kept because the SHAPE of it recurs.** The tag is
  gone (in that world's `index.html`, where it stood there is now a comment saying why), and the check
  now exists: `test/engine.smoke.js` reads the shell's HTML **off disk** and fails on any
  `<script src=` with no file behind it — *"this shell loads "…" and there is no such file — every
  load of it is a 404 nobody sees"*. It runs against both shells on every CI build.
- **A file the shell loads before `engine/engine.js` may reference nothing from the engine at load
  time.** The town's `record.js` is loaded last of the content files and still only *defines* an
  object; everything that touches `WORLDS`, `SK()` or `docOpen` runs inside `boot()`, which the
  engine calls (`engine/engine.js:5129`).

**Required — the engine reads these bare and dies without them** (verified: no `typeof` guard):

| global | file | what it is |
|---|---|---|
| `WORLD_DEFS` | maps.js | every room, as rows of glyphs |
| `PORTALS` | maps.js | which glyph in which world leads where |
| `WNPC` | maps.js/npcs.js | which glyph in which world is which person; the glyph is drawn on the map as a small thing on the street, unless the person says `floor:true` (mq-v391) and stands on plain floor |
| `NPCE` `NPCN` `NPCLOOK` | npcs.js | emoji, names (en/es), and the look of every person |
| `QEN` `QES` `FQEN` `FQES` | quests.*.js | the quests, both languages |
| `UI` | strings.js | every UI string — **about eighty keys, not one line.** `applyLang()` bare-dereferences ~82 of them; a missing key is a crash on the title screen, not a blank label. Copy Meridian's file whole and edit the words (measured 2026-09-10, `docs/GAUGE.md`) |
| `MAXXP` `LEVELS` | config.js | how far the game goes and the level bands |
| `GAMENAME` `GAMEV` | config.js | the name and the version. **Both are required by the shared suite** — `test/engine.smoke.js:64-65` fails the build without either, and `:67` fails if the title screen does not print `GAMEV`. This file listed `GAMEV` as optional until 2026-09-10; it was wrong |

**Optional — guarded by `typeof`, the engine simply does less without them:**
`CAMDEF CAMERAS STAKES GROWTH SEASONS CHAPTERS ENDLESS INTERVIEW CRITTERS DOGNAMES EGGS CHATTER CHILL NPCACT TRV
DECOR DECOART READS DOCS DOCUI BUILDTPL BUILDS TILEART TILEART_SIDE TILEMETA MAPCOL MAPDOT OPENSOON
TOWNLBL PLANDRAW PLANZOOM PLANDIRECTORY PLANPAGE DOORS DOORLOOK SOLIDX PETPASS PLANTDIALS OUTLINES STRUCTURES TREES BIKEAT LINES MOMENTS CREWLOTS CREWBUILDS PLACES FLOORS ANIMALS READERLOOK RECORDSRC HUDFACT TROLLEYAT OUTFITTAKE BODYTAKE BODYREST PEOPLETAKE VISITTAKE SKYLOOK BODYSCREEN PANELTAKE DIAGTAKE` (the outfits a
world turns on, a list: §7; the jointed body of the person you steer and its joints moved by hand, §7; the other people who stand
as bodies, §7; the screens on which the bodies stand, §7; the customizing panel the engine builds, §7) — and a template part's `link`
(`{door:[dy,dx], landing:[x,y], exit:[x,y], interior:{rows, people, locs, arrive}}`, #10): the
build stamps the interior as a world named after the lot and keys both doors by place
(`PORTALSAT`), so one template can be stamped on many lots and every door opens — and, since `mq-v65`, **`STOREPFX`** (config.js): the prefix on
every storage key. Optional in the engine, **required in practice for any second world served
from the same origin**, or it loads the first world's save and overwrites it (§8). A world with none of these is a walkable town with people and
quests. Everything else is a layer you add when its answer arrives.

**`PETPASS`** (maps.js, a string, mq-v232) — letters an animal walks through and a person cannot: `const PETPASS="4";`
makes the agility tunnel a tube the dog runs through that nobody can walk into. Animals keep asking `SOLID`; everything
that decides where a person may stand (the player's step, a neighbour's wander, the reach audits, where a door or a
chat sets somebody down) asks the engine's `shutToPeople` instead. Say nothing and nothing changes. Before you
declare a letter, make sure it is not the only way anywhere: `test/engine.smoke.js` (grep `pets-only`) declares it on
a page of its own and fails if the player is cut off from a tile he could reach with it open.

**`STRUCTURES`** (maps.js, by world, mq-v354; stood in 3D from mq-v356) — the shape library's walkway structures, each bigger
than a tile and bound to no letter, stood by name: `const STRUCTURES={yard:[{shape:"arcade",x:6.5,y:4.5,turn:0}]};` — `shape`
one of `porch`, `arcade`, `canopy`, `pergola` or `planterBed`; `x` `y` the middle of its footprint, on a whole or a half tile;
`turn` 0 to 3, quarter turns of its front clockwise seen from above, 0 facing down the rows (an arcade stands across a
half tile: on a whole tile its piers shut every way through it, and it is refused; one six tiles wide, next, stands on a whole one); `set` only the settings its shape
lists (a porch its `side`, `wall` and `finials`; an arcade its `depth`, its `wide` and its `join`; a canopy its `name`, written on its board in the 3D camera from mq-v381, its `palm`, its `depth` along the walk (4 to 8 tiles, four unsaid, from mq-v385), its `rise` and its `join`; a planter bed its `plant`; a
pergola none). A
`join` carries an arcade or a canopy on to the buildings beside it, `join:[left,right]`, each `null` or how far: an arcade's wall
`{out, back}` (`out` up to 3 tiles past its end, `back` up to 1.5 turned back to a building behind its line), a canopy's roof
`{out, rest}` (its piers, three or more, stand 0.2 short of `out`, and its open slats run about a tile past them; `rest` how far under its
beams those piers stand on the roof, up to 2, half a tile unsaid), and `rise` lifts a canopy up to 2 tiles. A canopy is one wide,
low gable (mq-v384): alone it stands on four posts, and joined at both ends it stands on the two buildings, with nothing on the
ground; `palm:true` stands a small palm on its board between the name's first word and the rest. `wide:6` (mq-v413; left out, or 4, as it always was) builds an arcade six tiles across: each of
its three arches is two tiles, so two go through each side by side, and every one of the six stays open. It stands with its middle on a
whole tile, across and deep, and no more than half a tile deep, or it is refused in words. An arcade's wall has to end in a
building from an outline, whichever of its faces the building stands level with, and every corner of a canopy's piers has to
stand on one; its piers may not end in the air over that roof, nor its beams come lower than the top of any building they pass
over: a low wall, the peak of a pitched roof, an entrance block or its crest (from mq-v384 this is asked of every building on the
way, not only of the one it stands on). A join may not cross another structure or leave the world; and no structure may close the
last way through another, by its piers or by its join, alone or together with others (a porch's way is the one in from its
front). Each shape says how much ground it takes (a porch 2.9 by 2.3 tiles, an arcade 4 by 0.7 unless its `depth` or its `wide` says
otherwise, a canopy 4 by its `depth`, a pergola 2.3 by 1.5, a planter bed 2 by 0.9) and where it stands: `front`, with a building from
an outline (`OUTLINES`, the next paragraph) right behind the middle of its back edge (the porch and the pergola); `walkway`, over the paving (the arcade and
the canopy); `ground` (the planter bed). Only a post or a pier stops a person: the tiles it shuts alone are stamped with the
engine's reserved solid letter `▒`, and every other tile under it is walked as plain floor. `▒` is drawn as plain floor in
every camera, and the structure stands only in the 3D camera, for now, as today. It stands on plain floor inside the world,
never on a building from an outline, the spawn, a door's landing or a stop, and two may not overlap: a declaration with any
fault stands nothing and says why at boot (`CRIT structure: …`). Say nothing and nothing changes. `node test/lib/structures-seam.js`
(no browser) holds every rule to a red on its own plant.

**`TREES`** (by world, mq-v402) — trees that stand in a world, each on one square, grown from plant files:
`const TREES={yard:[{x:9,y:4,always:"blossom",looks:{`
`blossom:{file:"content/plants/cherry_blossom.json",from:[3,1],to:[5,31]},leaf:{file:"content/plants/cherry_blossom_summer.json",from:[6,1],to:[2,29]}}}]};`
`x` `y` a whole tile of plain floor inside the world, never a place a person is stood on; `turn` 0 to 3, or left out. `looks` is the
tree through the year, each look under a name of your own with its plant file and the first and last day it is worn, `[month, day]`;
a look may run over the new year, and together they cover every day once (29 February is a day). An evergreen has one look, from
`[1,1]` to `[12,31]`. It follows the game's seasons setting: on "auto" it wears today's look; with a season picked by name, the look
of that season's first day; switched off, the look named by `always`. Its square is closed, to a person and to the motorbike, and
every square round it is open, under its branches too. The 3D camera stands it whole while it is the nearest tree and within
`PLANTVIEW.farFrom` of the camera, and as a light one that looks the same otherwise; it is seen through where it hides the person you steer; the flat
cameras and the map draw something simple in its own colours. The files are fetched, only for a pack that names them, so three
things are the pack's (a bare trunk stands there until they are in): they are the page's own files, its content policy lets the page fetch them (`connect-src 'self'`), and they
are in its service worker's list, or the tree does not stand offline. A page opened straight from a disk fetches nothing, so it
stands no tree and says so. A file is read as data, never run, and held to the plant rules above; one that is missing or faulty stands no tree and says why
(`CRIT tree: …`), and the world is whole without it. A declaration with any fault stands nothing. Say nothing and nothing changes.
`node test/lib/trees.js --node` (no browser) holds every rule to a red on its own plant.

**`BIKEAT`** (maps.js, one object, mq-v360; read at boot from mq-v361) — where the shape library's motorbike stands parked:
`const BIKEAT={world:"yard",x:6,y:4,turn:0,way:"red and cream"};` — `world` a world the pack lays; `x` `y` a whole tile of
plain floor, inside the world, not a tile the game stands a person on (the spawn, a door's landing, a stop, a doorstep, a
person who stands still), off the tram's rails and its stops, with plain floor beside it on one side or more; `turn` 0 to 3,
as a structure's; `way` one of the motorbike's colourways by name, and left out, its first. A declaration with any fault parks
nothing and says one warning at boot, the first fault's (`CRIT bike: …`); a game whose `CAMERAS` leave out "3d" parks
nothing and says so, until the flat cameras' slice. Nothing is drawn and nothing is in the way yet (the ride's later steps).
Say nothing and nothing changes. `node test/lib/bike-seam.js` (no browser) holds every rule to a red on its own plant, and
`node test/lib/bike-boot.js --index index.html` (a browser, also called from `test/engine.smoke.js`) the boot.

**`LINES`** (a file of the pack's own, before `engine/boot.js`; mq-v391) — lines to learn in another language:
`const LINES={v:1,sets:[{id:"bakery",learn:"ja",name:{en:"At the bakery",es:"En la panadería"},lines:["bread"]}],`
`lines:[{id:"bread",learn:"ja",parts:[["パンを","pan o"],["ください。","kudasai."]],mean:{en:"Bread, please.",es:"Pan, por favor."},tone:"polite"}]};`
`learn` is `ja`, `es` or `en`; `parts` the line in pieces, each its writing and its sound in Latin letters; `mean` in both
languages; `tone` `formal`, `polite` or `casual`, told to the player in words. A line may add `area`, `{en,es}`, the place people
say it (it is read after "said in"), and `say`, what the voice is handed where it reads the writing wrong. A page of them is
`DOCS.bakery={title:{en:"The bakery",es:"La panadería"},build:()=>linesDoc("bakery")}`, and any other page may hold one line with
`lineBlock("bread")` among its sections. The writing stands on top, each sound under its piece, the meaning to the side
(below it, only where a long Spanish or English word leaves no room on a narrow phone).
A line may also be **taken apart** (mq-v411), for a player who wants to know what each piece of it does:
`pieces:[{writing:"パンを",sound:"pan o",mean:{en:"bread",es:"pan"},does:{en:"What you ask for. を (o) marks it.",es:"Lo que pides. を (o) lo marca."}},{writing:"ください",sound:"kudasai",mean:{en:"please",es:"por favor"},does:{en:"Makes it a polite request.",es:"Lo vuelve una petición cortés."}}]`.
In order, 1 to 16, each with its writing, its sound, its meaning (60 letters) and what it does there (120), and `say` where the voice would read it wrong on its own (は alone is *ha*). Cut it as you would explain it, not as `parts` lays it out:
a little word may stand alone, or joined to its neighbour in one piece, as を does here. Every piece has a letter in its writing and in its sound. Together the pieces are the line's own writing and sound, full stops and spaces aside, and a line with a bad piece is refused whole. They are for a pack that keeps a table of
lessons (`LEARN`): with both, `engine/pieces.js` is loaded, and a pack that lists its files anywhere must add it. While learning is on, a small button stands beside such a line, on a page of lines and on a scene's card, and opens it in pieces: the whole line, which stays in view, each piece with what it means and what it does, and that no native speaker has listened yet. One press, or Escape, goes back to the same page as it was, a scene's step, clock and people untouched. There each piece has a small Listen of its own, slower on the second press, and a Sound switch, off at first and kept on the device as he left it, makes a press on a piece say it. With no voice for the language those are away, and all that is written stays. In a scene (`MOMENTS`), while learning is on, the page after any choice also shows the line that was chosen, with its button where it has pieces.
A line taken apart in 2 pieces or more may also carry **a question that one of them answers** (mq-v412):
`find:{ask:{en:"Which piece says what you want?",es:"¿Qué parte dice lo que quieres?"},piece:"パンを"}`. `ask` is the question, in both languages (120 letters each), and `piece` the answer: the writing of that piece, letter for letter as `pieces` has it, and of no other piece of the line: two pieces that only a full stop, a comma or a capital tells apart count as the same, so neither can be the answer.
One question to a line. There is nothing to write about right or wrong: the player is told the pressed piece's own `mean` and `does`, so write those to be read there too, and see that no piece's `does` names the answer. A line with a bad question is refused whole, its pieces with it.
With such a line and a table of lessons, `engine/find.js` is loaded too, and a pack that lists its files anywhere must add it. It is a small game opened by one button on the page of pieces, and from nowhere else; it has no score, no count and no timer, and nothing of it is kept. The line's translation stays in view all through it: where the whole line would leave the pieces less than half the view, the translation has a row of its own and the rest of the line goes by. While the Sound switch of the page of pieces is on, a pressed piece is said, right or wrong, by the piece's own `say` where it has one.
Listen
and Slower come only where the device has a voice of its own for the language (one that would send the words away is never
used), and speak only on a tap; with no voice the page says so once and the written sound stays. A tap that brings no sound says so
under the line, and what to do about it (mq-v409): when the voice has not begun after 3 seconds, reports an error, or ends before it
can have said the line (under 40 ms a letter). A voice that begins late takes those words away; after 10 seconds it is given up. The most: 200 lines, 24 pages,
40 lines a page, 16 pieces a line, 16 letters a piece, 28 letters a word of a meaning. Letters nobody sees are refused, those that
come along with text copied from a web page among them. Everything is refused by default: a bad line alone, a bad page alone, each
said once at boot (`CRIT lines: …`, the first 20 and then how many more), and nothing written in a line is ever run or read as markup. Nothing is kept in the save. Copy
and Download on such a page write its headings and not its lines. Say nothing and `engine/lines.js` is not even loaded; a pack that
declares lines and lists its files anywhere (an offline list, a server's) must add that file. `node test/lib/lines.js` holds every
rule to a red.

**A page beside the world** (mq-v396): a document of `DOCS` may say `beside:true`. On a window 1160 wide or more it is read at the
right, with the world in view and drawn live at its left, in full screen too; narrower, a phone among them, it covers the view as
every page does. In full screen the view ends where the page begins, so the player still stands in the middle of what is seen and
the view's buttons stay in reach. Nobody walks while it is open; Escape puts down a panel opened over the world first, and then the page. Say nothing and the page stands where it always did.

**`MOMENTS`** (a file of the pack's own, before `engine/boot.js`, beside its `LINES`; mq-v396) — something happens in a room at a
time on a clock, somebody says so in a language the player is learning, and he chooses what to do:
`const MOMENTS={v:1,list:[{id:"toaster",world:"bakery",learn:"ja",start:"arrive",cast:{lamp:{en:"The lamp",es:"La lámpara"}},steps:[`
`{id:"arrive",clock:"8:06",say:[["ana","you","toaster-broke"]],choices:[{to:"choose",act:{en:"Decide",es:"Decidir"}}]},`
`{id:"choose",clock:"8:06",ask:{en:"What do you do?",es:"¿Qué haces?"},choices:[{to:"burned",say:["you","luis","fix-it"],act:{en:"Send Luis",es:"Mandar a Luis"}}]},`
`{id:"burned",clock:"8:11",say:[["luis","you","it-burned"]],tell:{en:"Nobody took the bread out.",es:"Nadie sacó el pan."},show:["burned"],at:[["luis",5,4]],choices:[]}]}]};`
and its page is `DOCS.toaster={title:{en:"The toaster",es:"El tostador"},beside:true,build:()=>momentDoc("toaster")}`.
Each step says its own time and the whole picture of its moment, so Back only shows the step before it; the clock moves when the player chooses and never by itself.
`say` is who says which of the pack's `LINES` to whom, in order (`you` is the player, a person is named by the `npc` of `WNPC`, and `cast` names those who have no body);
`board`, words to learn that say how the room stands, `[line,{en,es}]`; `ask` and `tell`, his own language; `note`, one sentence for the first page;
`at`, who stands on another square while the step is open, `[who,x,y]`, only somebody who stands still in that room; `show`, what the room's own art draws
while the step is open, by a name in `MOSHOWS` (`burned`, `on-bench`, `bread-out`, `answered`): the art asks `typeof momentShows==="function"&&momentShows("burned")`.
A step with no choices ends the event; one choice alone may have no line, and then it turns a page and the clock, the people and the things stay as they are.
Give a word of formal speech to whoever would use it: the page tells the player how formal each line is, and who says it to whom.
Everything is refused by default: a bad moment alone, once at boot (`CRIT moments: <rule>: …`), and nothing written in one is ever run or read as markup.
The most: 24 moments, 48 steps (and 4000 words, lists and numbers in one moment, some 80 a full step), 4 choices a step, 6 lines a step, 6 words on the board, 12 people moved, 6 in the cast; 240 letters told, 80 a question or a button.
After a choice, whoever has another square walks there at a neighbour's pace, round the player and round the others, where the room is in view beside the page; the page does not wait, and another choice sends them on (mq-v410).
Going back, a page over the whole view, a player who asks for less movement, a square with no way to it, or two in each other's way in a lane too narrow to step aside: they are in place at once.
Each line's card has one button, Listen, which turns into Slower once the voice begins; a tap that brought no sound leaves it at Listen (mq-v409).
People are moved only in how they are drawn, and with the page put away everybody is where he was. Nothing is kept in the save. One press is one step: a double click, or a second click in the same place, does not choose on the next page.
Say nothing and `engine/moments.js` is not even loaded; declare `MOMENTS` and no `LINES` and it is not loaded either, with one warning (`CRIT moments: line: …`); a pack that declares both and lists its files anywhere must add that file.
`node test/lib/moments.js` holds every rule to a red, and with `--index` plays one through in a browser.

**`LEARN`** (a file of the pack's own, before `engine/boot.js`; mq-v405) — which of the pack's pages are lessons. A small button then
stands at the top beside the map's, *Learn* while learning is off, which is how everybody starts, and *Learning* while it is on. Off, no
lesson shows anywhere: nobody offers one, no paper or row leads to one, and its page does not open. On, the button opens a card with two
ways: the school's page, step by step, whose Start puts the player in the lesson's own room beside its person; and the places' page, in any
order, where *Show on the map* sets the map's flag and he walks there himself: each row names the place and who is there, as the map does. Turning it off loses nothing:
`const LEARN={v:1,areas:{living:{en:"Everyday living",es:"Vida diaria"}},places:{en:"Practise in the village",es:"Practicar en la aldea"},school:{order:["first-loaf"]},list:[`
`{id:"first-loaf",area:"living",at:{world:"bakery",who:"ana"},minutes:4,name:{en:"The first loaf",es:"El primer pan"},place:{en:"The bakery",es:"La panadería"},`
`teaches:{en:"ask for bread, please",es:"pedir pan, por favor"},marks:[{world:"street",x:10,y:1}],first:[]}]};`
and its page is an ordinary one, `DOCS["first-loaf"]={title:{…},beside:true,build:()=>…}`: say `beside:true`, so its person stays in view beside it.
`opens` names the page where it is not the lesson's own name, and `pages` its other pages, 12 more at most: all of them are shut with it. `areas` are 1 to 8, and one with no lesson is
named nowhere. `places` is what the second way is called, the engine's own words without it. `school.order` is the school's steps, each lesson once; a lesson may be left out of it, and with none there is no school's page.
`teaches` finishes a sentence and begins small. `first` names what helps before a hard one, 4 at most: it is told, and nothing is locked.
`marks`, up to 3 open squares before its door, and `school.at`, who keeps the school's page, are read and held to the rules and shown by nothing yet.
A section of any page may say `learn:"first-loaf"` beside its words, and so may a line of somebody's `chat`, `{t:"…",learn:"first-loaf"}`: it is left out while learning is off. **Write what somebody says of a lesson that
way**, and give a person whose only page is a lesson a line of his own too, or he has nothing to say while it is off.
Everything is refused by default: a bad lesson alone, once at boot (`CRIT learn: <rule>: …`), and its pages stay shut, on or off (the page of its id, of `opens` and of `pages`, whichever of them was the slip); a table that cannot be read shuts every page it still names, and there is no button. Nothing written in one is ever run or read as markup.
The choice is kept on the device as one letter, `1`, by itself, never in the save, a pass, a report or a copied page. Turned off in the middle of a moment (`MOMENTS`), the room goes back as it was, and on again it opens at that step until the page is reloaded. On a phone the moment's page lies over the button and is closed first: turned off before another page is opened, that step is kept too.
A map button shows on a row only where the map can show the place, by a door from a street the plan draws. No person, room or street is named by the engine, so a table moves to another world with the pages and people it names.
Say nothing and `engine/learn.js` is not even loaded; a pack that declares it and lists its files anywhere must add that file. `node test/lib/learn.js` holds every rule to a red, and with `--index` turns learning on in a browser.

**`CREWLOTS` and `CREWBUILDS`** (a file of the pack's own, before `engine/boot.js`; mq-v392) — an empty lot, the person who
builds on it, and the ready-made builds a player may choose between:
`const CREWLOTS=[{id:"corner-lot",world:"yard",x:6,y:3,w:3,h:2,step:[5,4],crew:"mason",builds:["tent","hut"]}];`
`const CREWBUILDS={v:1,builds:[{id:"tent",name:{en:"The tent",es:"La carpa"},tell:{en:"…",es:"…"},stages:[{parts:[…]},{parts:[…]}]}]};`
A part is written as every part is (`PARTKEYS`), its `x` and `z` from the middle of the lot in squares, its `y` up from the
floor, its front +z. What is under 1 high stays inside the lot, what is higher may hang over by half a square, nothing is over 3
high, and a build has 260 parts at most. The person offers the builds on a page of the pack's own:
`DOCS.lot={title:{en:"The lot",es:"El lote"},build:()=>crewDoc("corner-lot")}`, named as his `doc` in `WNPC` with `chat:1`. The
choice is kept in the save. `step` is a square of open floor right beside the lot, from an edge and not a corner; with the lot shut,
every other square must still be reachable from it, and everybody who stands still there must still be reachable too. A lot that
offers one build shows that one, with "Build it" and nothing to choose; the page draws each build's picture itself. The page shows
its title and never its `sub`, so the title says what is built. A build stands in the 3D camera; the flat cameras mark its squares
as boards on the ground. Everything is refused by default: a bad build alone, a bad lot alone, each said once at boot
(`CRIT crew: …`), and nothing written in a build is ever run. Say nothing and `engine/crew-builds.js` is not even loaded; a pack
that declares lots and lists its files anywhere must add that file. `node test/lib/crew-builds.js` plants a fault for each thing the
rules ask.

**`ride:true`** on a way out in `PORTALS` (mq-v377) — a way out on a world's edge the motorbike is ridden through:
`PORTALS.yard["2"]={to:"lane",x:1,y:3,dir:"right",ride:true};` — riding onto it takes the rider and the motorbike through
together, seated, onto its landing; ridden back through the next world's way out marked the same way, both come back. Only an
edge spot is ridden through: a letter you walk onto, every square of it on the world's outermost rows and columns, and no door
and no stair. Its landing must be a square a parked motorbike may stand on (plain floor, inside the world, off the tram's
rails and stops, with plain floor beside it). `ride` is exactly `true` or it is refused; a refused mark says one warning at boot
(`CRIT bike: ride: …`, `edge: …` or `land: …`) and that way out is not ridden through. Every other way out (a door, a stair, a
way out that says nothing, the map's travel, the tram) still gets him off first. Read only where a motorbike is parked; say
nothing and nothing changes. Held by `node test/lib/bike-3d.js --index index.html`, sentence 21.

**A motorbike of another shape** (mq-v394; room for one, and none is built) — whoever rides is posed from what the motorbike says
about itself, never from numbers about the one the library has today (`engine/engine3d.js`, grep `WHAT A MOTORBIKE SAYS ABOUT ITSELF`).
A model is a shape in `engine/shapes.js`, a function that answers its parts, and it keeps on that function, in its own frame (+x its
left, +z its front, up from the floor, in squares):

| It says | What for |
|---|---|
| `points.seat` | the middle of the seat, where the hips go |
| `points.grip_l` `grip_r`, and `gripR` | the middle of each grip and how thick it is from its middle: the hands close round it |
| `points.peg_l` `peg_r` | the footpegs, where the feet rest |
| `points.cover` `cover_front` `cover_side` | the cover behind the seat, its top, its front edge and its left side where it is broadest: the leg swings over it, the rider sits no nearer to it, and the seat of the trousers gives where it leans on it |
| `points.axle_front` `axle_rear`, `wheels` | what turns as it rolls |
| `front` | the way it points |

That is all a motorbike of about the same shape needs: a taller bar, a lower seat or pegs further back move the hands, the hips and the feet,
and the way on and off with them. Where the bar is out of a rider's reach the rider sits further forward, as far as the middle of the seat, so no
elbow opens past 140 degrees. **How far that goes:** every build the
creator can make holds the grips up to 0.04 of a square further forward than the library's, 0.07 further back, 0.09 higher, 0.08 lower, or 0.05 wider
or 0.07 narrower; most hold them at twice that. Beyond it the shortest riders' arms come out straight and the hand leaves the grip. A bar further
forward needs a pose that sets riders nearer (`fore`); one much higher is out of the shortest riders' reach whatever the pose.
**A model may bring a pose of its own**, `pose`, a small table laid over the common one. It says only what it wants otherwise, by the
common names; what it leaves out is the common setting, and a model with no `pose` is ridden by the common ones whole:

```js
cruiser.pose={tilt:{mid:4,held:[3,6]},          /* the hips tipped less */
  elbow:{mid:140,held:[135,150]},              /* the back leans less: only as far as straighter arms ask */
  back:0.03,                                    /* everybody this far behind the seat's middle */
  hold:{seated:{swing:35}}};                    /* the elbows less far out */
```

The names are the rows of `SITPOSE` (`tilt` · `elbow` · `back` · `straight` · `fore` · `tuck` · `lean` · `look` · `neck`), `hold` (`HANDHOLD`: how the
hands lie on the grips, `seated` and `stand`), and `walk`, `on` and `off` (`MOUNTWALK`, `MOUNTON`, `MOUNTOFF`: the movement on and off). Every setting may
be said two ways, a number for everybody or a row by build: `mid` for the middle build, `less` and `more` for a whole height less and more, `wide` for a
whole width more, `both`, and `held`, the least and most it may be. What a row leaves out is the common row's, its `held` too, so a `mid` outside that says
a `held` of its own. Three rows are otherwise: `fore` and `tuck` are worked out from the chest (`from`, `per`, `held`), and a number is that number for every
body; `lean` has two ends, `least` and `most`, and a number is both, so everybody leans exactly so. A name, a word or a missing number the table has
no use for is said once in the console and the common setting stays. A model with a much higher
cover behind the seat needs an `off` of its own, or the leg goes through the cover. Which model stands in a world is not asked yet:
`t3BikeModel` answers the library's one, and a second is answered there. Held by `node test/lib/rider.js`, sentence 5, on made-up models.

**`DIAGTAKE`** (config.js or maps.js, a list, mq-v388) — who may step diagonally in your world:
`const DIAGTAKE=["player","motorbike"];`. `player` is the person you steer, on foot; `motorbike` (mq-v395) the motorbike you ride,
where you park one (`BIKEAT`). Either may be named without the other: what is not named goes four ways. Two arrow keys (or two of W A S D) held together walk him diagonally,
and the on-screen pad's four blank corners become buttons, named in your language (`diag` in your `UI`, or the engine's own
words). A diagonal takes as long as it is long, so he is no faster. It needs its own square and both squares it passes between
open; where it is shut he slides along whichever way is open, and between two corners that touch he stays. A door and
a tram's stop are stepped into straight, and he slides past one while his other way is open.
The motorbike goes by the same rules, at its own pace, but for the tram's stop, which it rides over as before; a way out marked `ride:true`
is ridden into straight. It points the way it rides, and when he gets off after a diagonal it first turns with him to a straight way,
so parked it always stands in one of its four turns. The joystick and a swipe still say four. Say nothing and nothing changes: no buttons, and the last key pressed wins, as before. Held by `node test/lib/diagonal.js --index index.html`.

**`OUTLINES`** (maps.js, by world, mq-v323) — a building laid as a SHAPE rather than as tiles:
`const OUTLINES={yard:[{pts:[[2,1],[6,1],[6,3],[2.5,3]],wall:"#B5653A",cap:"#6B3A26",h:2.4}]};` — corners in tile units, each on a
whole or a half tile and given once (the ring closes itself), `wall` its sides, `cap` its roof, `h` how tall in tiles. Every tile
whose centre is inside (or on the edge) is stamped solid with the engine's reserved letter `▓` before the world is built, so
walking, bumping and the reach audits need nothing new; the 3D camera stands one mesh per building from the shape, the flat
cameras and the map paint it in its own colours, and the cutaway ghosts the one building that hides the player. It may stand on
plain floor (`.`) only, never on a door, a portal, a spawn or a stop, and two may not overlap: a declaration with any fault
stands nothing and says why at boot (`CRIT outline: …`). Say nothing and nothing changes. `test/engine.smoke.js` (grep
`outlines:`) holds every rule to a red and plants two buildings on a page of its own to see them in every camera.

**A roof on an outline** (`roof`, mq-v329) — an outline may say one, an object that names its kind; heights are in tiles:
`{kind:"flat",wall:0.3}` a flat top at `h` with a low wall round its whole edge (0.05 to 0.6 tall), on any outline;
`{kind:"flat",ledge:{out:0.25,thick:0.3}}` (mq-v357) the same flat top with a heavy ledge round its whole edge instead of the
low wall, sticking out `out` beyond every side (0.05 to 0.6) and `thick` deep (0.1 to 0.6), its top at `h`, so nothing stands
above the roof (a flat roof says its low wall or its ledge, never both);
`{kind:"hip",rise:1.2}` sloped on all four sides to a ridge, or to a point on a square (rise 0.1 to 3);
`{kind:"gable",rise:1,along:"x"}` a ridge along `"x"` or `"y"`, its two end walls filled in the wall colour (rise 0.1 to 3);
`{kind:"gable",rise:1,ends:1}` (mq-v358) the same on any four corners that turn the same way: `ends` names a side (0 to 3,
side j running from corner j to the next) and that side and the one across from it are its end walls, each peaked at its
middle, the ridge running from peak to peak; where an eave does not run alongside the ridge its slope is creased upward
(a gable says `along` or `ends`, never both);
`{kind:"tower",rise:2.4}` a spire from the whole edge to one point over the outline's centre (rise 0.2 to 6);
`{kind:"sections",sections:[…]}` (mq-v359) a roof built in sections, as a real roof is over a building of many corners: each
section is `{pts:[[x,y],…four],kind:"gable"|"hip",rise,…}`, a gable (with `along` or `ends`) or a hip of its own on four corners
of its own, each on a whole or a half tile; its eaves stand at `h` on the building's flat top, which stays wherever no section
covers it (so a corner the sections leave shows as flat roof, not as a hole); 1 to 12 sections, each lying within the outline
(its sides may run along the outline's, never out past them), and sections may cross, as the two halves of a cross gable do.
A section's `c` is its own colour; left out, the roof's `c`; both left out, the `cap`. Any kind may add
`c:"#rrggbb"`: a sloped roof's colour (left out, the `cap`), or a flat roof's low wall (left out, the `wall`; its top stays the
`cap`). A hip and a gable that says `along` take only a rectangle with its sides along x and y (four corners); a gable that
says `ends`, four corners that each turn the same way (no corner on a straight run); a tower only a convex outline. In 3D the
roof is part of the building's one mesh (no extra draw), its slopes lit by their own tilt, and the cutaway and a tile's height
ask the roof where they cross it. The flat cameras and the map draw the building as before, its top in a sloped roof's own
colour. A fault in a roof (an unknown kind or key, a number out of its range or not a number, a colour not `#rrggbb`, a low
wall and a ledge both, a ledge that is not an object of its two numbers, a gable
with no axis or with an axis and its ends both, ends that are no side, a hip or a gable along an axis on anything but such a
rectangle, a gable that says its ends on anything but four corners that each turn the same way, a tower on an outline that
turns inward; a roof in sections that lists none or more than 12, or a section that is not a gable or a hip, says what its kind
does not, has not four corners on whole or half tiles, cannot carry its kind on them, or runs outside the outline) is a fault of its
outline, `CRIT outline: roof: …` with a sentence saying which, and stands nothing, like every other. An outline that says no
roof is built exactly as before. `node test/lib/outlines.js` (no browser) measures every kind and holds a building with no roof
byte for byte to the engine before it; `test/engine.smoke.js` plants one of each kind on pages of their own.

**Fronts on an outline** (`fronts`, mq-v330) — an outline may say a list of the sides that carry a front, each
`{edge:<j>, pieces:[…], trim?, upper?, urns?, tiles?}`, standing on the side from corner `j` to the next corner. Its pieces stand side
by side from corner `j`, each `{kind, w, …}` with `w` its width in tiles, and their widths add up to the side's length exactly.
The kinds: `bay` (1 to 4 wide: a round-arched window below, a framed window with two shutters above; it may say `awn` or
`canopy`, a colour each, one or the other, `shutter`, a colour, and `lamp:true`); `gate` (2 to 6 wide, `lift` 0.5 to 3: the
tall entrance block with a large round arch, standing `lift` above the wall; it may say `c`, its colour, and `crest:true`
(mq-v335: an upright arched parapet on its top, 0.6 above it, in `trim`)); `fan` (1 to 3 wide: a
fan-spoke arched window on two slim columns); `arch` (1 to 4 wide, mq-v334: a one-storey shop bay, one tall round arch to
the floor with a keystone, glass with slim bars and an iron fan in the arch, no upper window and no band across it; it may say
`awn`, a colour, and `display`, as a bay does); `niche` (1 to 2 wide, mq-v335: a shallow blind arch in the wall, no door and no
glass, a moulded arch and a sill round a back a shade darker than the wall, its crown a little under an arch's; it may say `c`,
the colour of its back); `portal` (2 to 4 wide, mq-v335: the way into a covered walkway, a tall round-arched opening from the
floor between two pilasters, with a keystone, its crown at the eave of a front without tiles, so above any shop arch's; it may
say `c`, the colour of its surround; the look only, the outline stays solid and nobody walks through it); `shop` (6 to 12
wide, mq-v386: a whole shop in a wall and under a roofline of its own: rough stucco on a stone foot, three wide openings under
low arches, the last one its door standing open, a room of goods seen through the glass, a hanging sign, a lantern and a clay
tile roof; it says `name`, a word in capitals, A to Z and `Á É Í Ó Ú Ü Ñ`, no longer than its width has room for, and
`rise` (0.3 to 1.5), how high its roof climbs over the building's own, and may say `c`, its stucco, and `roof`, its tiles; the
room is inside the building, and nobody walks into it: the building must be 3.3 tiles tall and two deep behind the whole of
the shop, clear of any other shop's room; a flat roof says no ledge there, and a low wall no higher than the shop's tiles clear
(0.33 at a `rise` of 0.65); and a front with `urns` has no shop at its ends. It costs about 35,000 triangles at 8 wide and under
55,000 at the widest, so say a few and not a street of them); `wall` (0.5 to 12
wide: plain stucco). Every front carries a cornice, a band at the upper storey (none across an arch, a niche, a portal or a shop) and a
pillar at each end and between pieces (none against a gate, a portal or a shop, which stand on their own), in `trim` (left out, the
wall a shade lighter); `upper` colours
the upper storey; `urns:true` sets an urn on the roofline at each end; `tiles` (a colour, mq-v334) lays a sloped clay-tile
band along the front at the eave with a cream band in `trim` under it, the wall above it standing as the parapet, and the band
stops at each `gate`, each `portal` and each `shop` and starts again after it. A bay, an arch, a niche, a gate and a fan need a building at
least 1.5 tiles tall, and so does a front that says `tiles`; a portal needs 2; an arch springs as high as its eave allows and
is pressed flatter where it is too wide for a round arch under it, and so is a portal under its crown. A front is part of the building's one mesh in 3D and stands in no other camera; walking and the tiles are as
before. Any fault in a front is a fault of its outline, `CRIT outline: front: …`, and stands nothing. An outline that says no
fronts is built exactly as before. `node test/lib/outlines.js` plants every rule and measures every kind.

**A shop that is walked into** (`walk` on a `shop` piece, mq-v400) — its inside is squares of the same world: whoever plays walks in
off the street with no change of place. Every square is a square of the WORLD, as people and doors are said:

```js
{kind:"shop", w:8, rise:0.4, name:"SOLPAN", c:"#E9C98F", roof:"#8A5A3A", walk:{
  deep:5.5,            // tiles from the building's side to the back wall: 3 to 8, on a half tile
  door:[12,14],        // the doorway's square; the building's side runs through the middle of this row of squares
  keeper:[10,9],       // where whoever keeps it stands: beside the counter
  things:[{kind:"counter",at:[9,10],w:3},{kind:"shelf",at:[15,9],d:4,goods:"bread"},{kind:"table",at:[13,11],d:2,goods:"bread"}],
                       // counter | shelf | table | rail | form | hooks | mirror | frame | stand; `at` the square nearest (0,0), w across x, d down y, 1 to 6
                       // goods bread | cakes | shirts | trousers | dresses | handbags | backpacks | marketbags
                       //       lamps | candles | notebooks | paper | pens | cards
  h:4.6,               // this shop's own height, 3.3 to 6 (left out, its building's)
  top:"tiles",         // or "ledge", or "steps", or "timber"
  windows:"arches",    // or "square"
  awn:"#2F6B5E", floor:"#B98A5E", inner:"#EFE3CF", wood:"#8E6B45",    // colours, each may be left out
  doorway:{c:"#B0302A", mark:"key"},   // a painted doorway round its doors (mq-v403), may be left out
  wide:2 }}            // a doorway two squares wide (mq-v413), may be left out: `door` and the square beside it, further from (0,0)
```

Refused at boot, `CRIT outline: front: …`, and nothing stands: a side along neither x nor y, or not through the middle of a row; a block
that does not lie whole in its building, or a building whose roof is not flat with a low wall; a thing not whole in the room; two things
without one clear square between them, corner to corner too; anything on the square inside the doors, or on the keeper's side of the
counter; no counter, or two; a square nobody can walk to; and anything but plain floor on the two squares in front of the doors. A person
the world lays on plain floor (`floor:true`) may stand on `keeper` and on no other square of a building. Two keys held beside the doorway
go in by it. A world that says no `walk` has the squares, the steps and the buildings it had.

*How it looks.* `c` its wall, bleached by the sun toward the top; `roof` the clay; `rise` how far its roofline climbs; `h` its own height,
whatever its building's. `top:"tiles"` is a sloped roof between two end walls, `"ledge"` a flat one behind a low wall that rises in a curve
over the middle, `"steps"` the same rising in steps, and `"timber"` (mq-v418) a low flat one whose deep edge of boards stands 0.74 out over the walk: there the edge is a little deeper than `rise`, and `roof` is the colour of its wood. On any of the last three, which are flat, `above` (mq-v420) sets `"plants"`, sun `"panels"` or roof `"windows"`. `windows:"arches"` or `"square"`, wide and clear: whoever passes sees the goods. `awn` hangs an awning; `wood` colours the
frames and the furniture; `floor` and `inner` the boards and the plaster. Its `name` is written in raised letters lit from within: every
capital from A to Z has a shape, and from mq-v403 so have the ones Spanish marks, `Á É Í Ó Ú Ü Ñ`, each typed as the one letter it is and
not as a letter with a mark after it. Any other letter, a small one, a digit, a space or an `À` is refused. A long name is written smaller, so it
fits its front: 17 letters on 6 tiles, 19 on 7 or more, and one more is refused in words. (A `shop` that is not walked into takes the marked letters too, in
its one size: 9 on 6 tiles, 12 on 8, 19 on 12.) With no `goods` a shelf, a table or a counter
stands empty; `goods` on the counter gives it a case of glass. By night its lamps light it. In the flat cameras
what stands in it is plain blocks, and the wall nearest whoever looks is let down while the person played is in the shop. A shelf stands with its back to the wall it runs along: of two, the longer.

*A painted doorway* (mq-v403). `doorway:{c, mark}` stands a thick doorway round the doors, in the colour `c`, so a shop is known from far
off: two legs a third of a tile wide and half a tile deep, a block over the doors, and on it a picture, `mark`, one of `key`, `stamp`, `brush`,
`book`, `hammer`, `wrench`, `gate`. Nothing else is taken: no drawing, no address of a picture. The mark is pale on a deep colour and dark on a
pale one, and lit, so it is read at night. It is a look and no more: the way in is as wide as it was, nobody's square changes, the two
squares before the doors stay clear, and it goes with the front when the front goes, so he is seen as much as without it. The `name`
goes on the longer stretch of the front beside it, smaller where it must be: 12 letters on 6 tiles with the door one square in from the end,
and one more is refused in words. An awning is parted by it. It stands in the 3D camera alone, as the front and its name do. Left out,
the shop is as it was. `test/lib/walkin-doorway.js` holds it (`--only doorway`).

*A doorway two squares wide* (mq-v413). `wide:2` gives the shop two doorway squares side by side along its front, `door` the one nearest (0,0),
and one leaf of glass to each, so two people go in or out together. What is asked of a doorway's square is asked of both, and since a leaf is a square long and
folds right back against the front, sweeping as it goes, the squares kept clear before the doors are six: the two in front, one more on either side of those, and
the second square out from each door. The doors open a square and a half sooner, for they take longer; a motorbike is stopped at both squares and left on none of the four the
leaves sweep over. With a `doorway`, the painted one is a square wider too, so the `name` has less room: 8 letters on 6 tiles with a door one square in from the end.
Left out, or `wide:1`, the shop is as it was. `test/lib/walkin-doors.js`, D9 to D11, holds it.

*A count after its name, and a lamp beside its sign* (mq-v417). Two more things a shop walked into may say in its `walk`, one or both.
`count` is a whole number from 0 to 99, or a function that answers one: it is written small after the name, on the name's own board, in lit
digits eight tenths as tall as the capitals, and 0 writes none. `lamp` is `true` or `false`, or a function that answers one: a small lamp on an iron
arm beside the board, at its end farther from the doors and over a person's head, lit while the answer is `true` and dark otherwise. A value is read
once, for the game keeps a copy of its own; a function is the world's own code, asked when the rules are read and then once a frame while its shop is
near enough to be drawn, so a world changes its count or its lamp with nothing built again. Keep such a function small: it runs every frame. One that throws,
or answers anything else, is refused at boot in a sentence, and every building of the pack with it. **The first time it is asked, nothing of the game
is there yet**: no `WORLDS`, nobody in them, no place he stands. So let it read a variable of the pack's own that starts at 0 (or `false`), and
set that when the people come and go; asked later, such an answer writes no count and leaves the lamp dark, and stops nothing.
Each takes room from the name whatever it shows, the room of two letters: 15 letters on 6 tiles with one of them and 13 with both, where 17 fit with
neither, and one more is refused in words. So the name is never written smaller for them than the longest name its front already takes, and it does
not move when the count changes. The lit lamp is a globe of light the night does not dim, with a small glow on the wall behind it; no light is added
to the scene, so the rest of the front is lit as it was. It stands on no square and narrows no way in. Both are drawn in the 3D camera alone, as the
name is. Left out, the shop is as it was. `test/lib/walkin-count.js` holds it.

*Clothes and bags.* `shirts`, `trousers` and `dresses`, `handbags`, `backpacks` and `marketbags` go on a counter, a shelf or a table as bread
does, folded or stood up; and four things are made for them. A `rail` is what goods hang from: clothes on hangers, side on and some facing
him, and bags on pegs over a bench of them. Its long side at a wall, it stands against that wall; out on the floor it is hung on both sides.
A `form` is a dressmaker's, two to a square, in shirts, trousers or dresses. `hooks` are a post of them, for the three kinds of bag. A
`mirror` holds nothing: a glass, and a stool to try things on. Anything else on one of the four is refused at boot. The first goods in
`things` say what trade the shop is, and so what stands on the two shelves behind its counter. `test/lib/walkin-wear.js` holds
them (`node test/lib/walkin.js --only wear`).

*Lamps and candles, paper and pens.* `lamps`, `candles`, `notebooks`, `paper`, `pens` and `cards` go on a counter, a shelf or a table too; and
two things are made for them. A `frame`, four posts and two beams on a low plinth, has lamps hung from it and standing under it. A `stand`
is a turning rack of cards, one to a square. Anything else on either is refused at boot. A lamp that is on stays bright at night and lights
nothing round it. `test/lib/walkin-lamps-paper.js` holds them (`--only lamps-paper`).

*How it opens.* Two glass doors on hinges fill the doorway's square (or its two) and swing out to the street. They open by themselves for a person, a dog
or a cat within 2.7 squares of the doorway and shut 0.6 of a second after nobody is within 3.75; somebody who never moves (its keeper) holds
them only by standing in the doorway, and nobody is ever passed through: a leaf waits. A motorbike is not ridden in: it stops at the doorway,
its rider is told to get off, and it is not left there nor on the two squares in front. While he is inside, the roof lifts and the wall the
camera looks through goes, in 220 ms; whatever furniture still hides him goes to glass; from behind, the shop goes clearer than its building. While
he stands before its front with the camera toward it, the building across the street goes nearly clear, so the shop is seen from its own street.
The drone flies over its roof and the shop stays shut. A canopy that crosses it is asked to clear its own height (`structTop`).

*A street of them.* Lay as many as the street needs: a place is stood up with none of them made. A shop the frame holds is made in that very
frame, whole, so nothing is ever seen arriving; one within 42 squares of what the camera looks at is made a little in each frame, before he
gets to it; the rest wait. One out of the frame is not drawn. One left 54
squares behind, and every one of a place that is left, gives back what it held on the graphics card. Its squares, its walls, its keeper, its
place on the map and its doors ask none of this, and work the same from the first moment (`T3WALKWAKE`, `test/lib/walkin-near.js`).

*Who keeps it.* A person laid on `keeper` (`floor:true, still:true`) faces the counter and is offered by Talk from every square along its
other side. Leave a way round him: a keeper who shuts off a square behind the counter is told at boot, `CRIT map`, as in any room.
`node test/lib/walkin.js` holds all of it: its rules on their plants, then the front, the doors, the inside, a street of them, and each two trades, each in a file beside it.

**A shop that opens soon** (`soon` on a `shop` piece, and `OPENSOON`, mq-v414) — a shop nobody can walk into yet: goods in its windows, its
doors shut and a label across them. The front is the 3D camera's alone. It stamps no square of its own: every square of its building stays
shut, the door's too, and whoever plays and walks up to the doors, in any camera, is told in a sentence that it is not open yet.

```js
const OUTLINES={yard:[{pts:[[5,14.5],[19,14.5],[19,5],[5,5]],wall:"#D9925A",cap:"#CDC4B2",h:4.2,roof:{kind:"flat",wall:0.3},fronts:[{edge:0,pieces:[
  {kind:"shop", w:7, rise:0.6, name:"SEGUNDA", c:"#FFE7C6", roof:"#A67B58", soon:{
    door:[8,14],         // the square its doors stand on; the building's side runs through the middle of this row of squares
    goods:"clothes",     // or "beauty": one word for all its windows
    h:4.6 }},            // this front's own height (left out, its building's)
  {kind:"shop", w:7, name:"PRIMERA", c:"#E6BD8E", soon:{
    door:[15,14], goods:"beauty", h:4.9,
    windows:"glass", top:"flat",     // a pair; left out, the other pair, "arches" and "tiles"
    deep:5.5,            // room kept behind it for the day it opens: 3 to 8, on a half tile; may be left out
    awn:"#3B3835", wood:"#2B2825", board:"#5A2F45" }}]}]}]};   // colours, each may be left out; `board`, behind the name, with "glass" only
const OPENSOON={label:["MUY PRONTO","VERY SOON"], say:{en:"{name} is not open yet.", es:"{name} abre muy pronto."}};
```

`soon` has those nine keys and no other. `OPENSOON` is said once for the whole game, in `config.js` or `maps.js`, and has two: `label`, its two lines, top to bottom, each 1 to
14 letters of the sign (capitals, the marked ones too), numbers and spaces; and `say`, one sentence of 1 to 100 characters for each language of your
game and no other, plain text on one line, `{name}` where the shop's name goes. The engine holds no words of its own for either.

Refused at boot, `CRIT outline: front: …`, and nothing stands: `walk` and `soon` on one piece; a front with no `OPENSOON` in the game, or a
fault in it; `goods`, `windows` or `top` not on its list, or a pair mixed; `rise` with a flat top (under tiles it is asked for, as on any shop); a
side along neither x nor y, or not through the middle of the door's row; a door nearer than 0.6 to the end of its front, 1.4 with `"glass"`; a front lower than its building, over 6 tall, or
under 3.8 (4.3 with `"glass"`); a low wall on the building that would stand through the front's roof (the message says the `h` that clears it); a
building not two deep behind the front, or, with `deep`, one that does not hold that room whole under a flat roof with a low wall; anything but plain
floor on the two squares before the doors; and, within 0.92 of an inside corner, another shop's front or any piece but plain `wall` on the side that comes out there. The `name`
has the room it has on a shop walked into, 17 letters on 6 tiles and 19 on 7, and with `"glass"` 16 on 6. A world that says no `soon` has the buildings it had.
`node test/lib/soon.js` holds it (`--node` for the half that needs no browser).

**Window displays on a bay** (`display`, mq-v331) — a `bay` may say `display`, one of `clothes`, `shoes`, `sport`, `bags`,
`jewellery` or `cafe`. Its lower window becomes a shallow glass case standing out from the wall, wider than the plain window
and under a flatter arch: a lit back panel, a stage, a light bar, clear glass at the front and sides, and the goods of its kind,
lifted on shelves and stands as a real window does. The panel and the bar keep their light at night, so the window glows after
dark. A wide bay holds two or more sets of goods side by side, each in its own colours and every other one mirrored. The goods
are drawn with finer balls and cylinders than the rest of the world, since they are seen up close behind glass. Any other
display is a fault of its outline; a bay with no display is built exactly as before. The shop's inside is not built.

**`PLANDRAW` and `PLANZOOM`** (maps.js or config.js, mq-v336) — your world's own drawing of the map, and zoom on it. The
engine draws the map (the ◉ button) from your rows, a tile at a time in `MAPCOL`'s colours. A world whose map should look
like something else — a hand-drawn chart, a printed guide — draws it itself: `PLANDRAW` is an object by world id, each
a function the engine calls **in place of its own tiles** for that world's panel of the map. Everything the engine draws
over the tiles still comes after yours: the paper's folds, your `TOWNLBL` labels, the quest marks, where the player is going
and the ◉. It is handed `(g, m)`: `g` the map's 2D context, already moved to your panel's top left corner, clipped to it
and zoomed, so you draw at 0,0 at `m.s` (10) canvas px a tile whatever the zoom; and `m`, which holds only what a drawing
needs: `world`, `rows` (your rows as they stand now, a copy you cannot change), `W` `H` (in tiles), `outlines` (your
`OUTLINES` buildings, a copy, `[]` where there are none), `s`, `zoom` (1 to the most you allow: use it to choose how much
detail to draw, never to scale; what you draw grows with the ground, so a word you want steady is drawn at its size
divided by `zoom`), `you` (where the player stands in this world, `{x, y}` in tiles, fractional while walking,
or `null` when he is elsewhere), `lang`, `mark` (how many times larger the marks are drawn on this map: 1, except on a wide
page of its own, `PLANPAGE` below) and `directory()`, which draws the engine's own directory look of your panel (`PLANDIRECTORY`,
below) where the context stands, so your drawing may start from it and add to it. Set any style you like; balance your own `save`/`restore`. A drawing for a world
the map shows no panel of is never called.

```js
const PLANDRAW={yard:(g,m)=>{
  const s=m.s;
  g.fillStyle="#F3EAD2";g.fillRect(0,0,m.W*s,m.H*s);                      /* the cream ground */
  [[1,1,4,3,"Hall A"],[6,1,3,2,"Kiosk"]].forEach(([x,y,w,h,name])=>{
    g.fillStyle="#CDBF9C";g.fillRect(x*s+2,y*s+3,w*s,h*s);                 /* a side, so it stands up a little */
    g.fillStyle="#FBF5E4";g.fillRect(x*s,y*s,w*s,h*s);
    g.fillStyle="#4A3E22";g.font="700 8px sans-serif";g.textAlign="center";
    g.fillText(name,(x+w/2)*s,(y+h/2)*s+3);
    if(m.zoom>=2){g.font="600 4px sans-serif";g.fillText("open 9–6",(x+w/2)*s,(y+h/2)*s+8);}   /* detail for a closer look */
  });}};
const PLANZOOM={max:4};
```

`PLANZOOM` — `true`, or `{max}` (held to 1.5–6; `true` is 3) — puts two buttons under the map, − and +, named in your
`UI` words `zoomOut` and `zoomIn` (the camera's zoom words; the engine's own where you name none). They step from the whole
map (1) by ×1.5 up to `max`, the last step landing on `max`; the map's ground (your drawing, or the engine's tiles) is drawn
larger round where the player is (the tile he stands on, or his building's door when he is in a room), never past the
paper's edge, while your `TOWNLBL` labels, the marks, where he is going and the ◉ move with their places and keep the size
they have at zoom 1. A tap on a mark is read back through the zoom. A button at its end says so to a screen reader and stays where the keyboard reaches it. The map takes no
pinch and no wheel: it has never read a touch other than a tap. With `PLANZOOM` the map's canvas is drawn finer (as many
times as the window's pixels need) and shown smoothed, so a close look stays sharp. Kept for the visit, never stored.

Either key alone works: `PLANZOOM` zooms the engine's own tiles, and `PLANDRAW` with no zoom is drawn once, at 1. Once
your drawing has drawn a panel, the line under the map leaves out "doors & stairs in gold", which only the engine's tiles
promise. A drawing that throws leaves its panel to the engine's tiles and is told once in the console (`CRIT plan: …`); a
key that names no world, or a value that is not a function, draws nothing and is told at boot. **Say neither and the map is
the engine's, pixel for pixel, with no buttons** — `test/lib/mapseam.js` (run by `test/engine.smoke.js`, grep `mapseam:`)
holds every world of every shell to the engine before the change, and plants a drawing and zoom on a page of its own.

**`PLANDIRECTORY`** (maps.js or config.js, mq-v339) — the engine's own drawing of your map in the look of a shopping
centre's printed directory, switched on with one key: `true` for every place the map draws a panel of, or a list of place
ids for only those. It draws from what your world already has, nothing new: a warm cream ground, walkable floor a lighter
cream, `nature` tiles soft green (grass where they are walked on, a planted bed where they are solid), `water` soft blue,
the engine's road (`≈`, or a tile you give `kind:"road"` in `TILEMETA`) light grey with a thin dashed middle on a road two
tiles or more across and stripes on the crossing (`-`). Every wall and facade tile stands up a little, seen at a slant from
the south: its top in your `MAPCOL` colour softened toward the cream, its south face a shade darker, a thin edge and a soft
shadow, so a room is a floor plan with raised walls and its furniture small flat shapes. Your `OUTLINES` buildings stand up
by their own `h`: the roof in its roof colour (a sloped roof's `c`, else `cap`), the walls that face south in `wall`, a
nearer building in front of a farther one. A door that leads somewhere is a gold mark on top of everything; every door is
a gap in its wall. Your `TOWNLBL` labels are written in small capitals with a light halo, in their own colour where it is
dark and a dark ink where it is light (a pale label was written for a dark building), and one standing on an outline
moves up with its roof. Labels, marks, where the player is going and the ◉ keep their size however near the map is.

```js
const PLANDIRECTORY=true;              /* every place the map draws */
/* const PLANDIRECTORY=["yard","hall"];   or only these */
```

With `PLANDIRECTORY` the map zooms (as `PLANZOOM: true`, to 3) unless you say `PLANZOOM` yourself: `false` for no zoom,
`{max}` for another depth. A place with a `PLANDRAW` of its own keeps it. A value that is neither `true` nor a list, and a
name that is no place, draw nothing and are told at boot in red (`CRIT plan: …`); if the look ever fails on a panel, that
panel is the engine's tiles and it is told once. **Leave it out and the map is the engine's, pixel for pixel** —
`test/lib/mapseam.js` holds that, and plants the look with buildings of two heights on a page of its own: every panel drawn,
each building raised, a room a floor plan, every mark tapped at the nearest zoom and the farthest.

**`PLANPAGE`** (maps.js or config.js, mq-v380) — a place with a map of its own. A world the map draws no panel of is shown
as a room is: the streets, with the ◉ on the door that leads to it. For a place as large as a street, name it here and the
map opened inside it shows **that place alone**; everywhere else the map is the one it was, and the place is added to no
other map.

```js
const PLANPAGE={yard:{zoom:4}};        /* {} for a page with no zoom buttons */
const PLANDRAW={yard:(g,m)=>{
  m.directory();                       /* the engine's directory look: buildings raised, walls, doors in gold */
  g.fillStyle="#C0392B";g.fillRect(12*m.s,19.8*m.s,6*m.s,1.6*m.s);       /* and an awning along a front */
}};
```

`zoom`, a number from 1.5 to 6, puts − and + under that page and no other, stepped as `PLANZOOM`'s are; `PLANZOOM` keeps its
meaning on the other maps and has none on a page. On a page wider than an ordinary map (38 tiles) the ◉, the marks, where
the player is going, your `TOWNLBL` labels and the line under the map are drawn larger on the paper by one number (`m.mark`),
so each keeps the size **on the screen** it has on an ordinary map, and what stands at a door on the page's edge is drawn a
little in from it, whole; a word you draw yourself is steady at its size times
`m.mark` divided by `m.zoom`. A label for the page names its `world`; one that names none stays on the street's map. Whoever
waits in another place is marked on the page at the door that leads there, and so is a place written down in `MAPDOT`, at the
door toward the street. A destination chosen on one map is drawn on another where that map puts it, and a tap there clears it.
A value that is no object of worlds, a name that is no world, a page that is not `{}` or `{zoom}` and a zoom out of range each
make no page and are told once at boot in red (`CRIT plan: …`). **Leave it out and the map is the one it was, pixel for
pixel** — `test/lib/mapseam.js` holds that, and `test/lib/mappage.js` (called by it) holds the page.

**`TROLLEYAT` — an optional seam with a boot audit of its own (as `OUTFITTAKE` is, §7), so it is worth its own paragraph.**
One entry per line: `{world, row, from, to, stops}`. `stops` is a **list of platform tiles — the tile
a person stands on to be served — beside the rails, never on them**, and it is a list rather than a
number because two different readers need it: *is this tile a stop* (the travel panel opens there)
and *which stop is the car's doors at* (the car waits there). Declare no `stops` and the line has
none: nothing calls the car, nothing opens the pass, and it simply runs. **Declaring half is what
hurts** (`docs/TAGS.md` L16), so `troAudit()` warns at boot about a second line in one world, any key
with no reader, and a stop that is off the map, inside something, **on the rails**, out of reach, or
past the end of the run. Read your console the first time.

Three behaviours come free and none of them is a Meridian choice: it **brakes** for anything alive on
the rails ahead (`TRO_LOOK` tiles); **critters keep clear of it themselves** (`TRO_SHY` tiles, and
`TRO_SHY > TRO_LOOK` is an invariant with a guard on it — reverse them and the car and the critter
deadlock for ever); and it **waits at a platform** for up to `TRO_DWELL` while somebody is within
`TRO_REACH` of it, then goes. All four are engine constants, deliberately not pack keys: `troAudit`
refuses a line that declares a word no reader exists for, so a `dwell:` key with no seam behind it
would be a promise the engine does not keep. If your game needs its own numbers, that is one seam,
added once, with an audit entry each.

## 1½ · Your world's PAPER — the tenth thing, and it is optional (2026-09-16)

*Added the day `ARCH-LOG.md` A15 was closed. Read this before you design a single document, because
the day it was written cost somebody an afternoon of drawing food inside a surface that could not be
changed.*

**A pack ships nine JavaScript files. The tenth thing it may declare is `PAPER` — a string of CSS —
and it is what stops your documents looking like Meridian's municipal paperwork.**

```js
const PAPER = `
  & { background:#0E1A24; color:#D9E6EF; font-family:Georgia,serif; }
  .dkv b { color:#7FB2CE; text-transform:none; letter-spacing:0; }
  .dnote { background:#14242F; border-left-color:#3E7FA6; font-style:normal; }
`;
```

- **`&` means the sheet itself.** Everything else is a selector inside it.
- **Omit it entirely and nothing changes.** Meridian declares none. This is not a thing you must
  answer at the start; it is a thing you will want on the afternoon your first document looks wrong.
- **The engine re-roots every selector at the reader.** You cannot style the HUD, the chrome, the
  world canvas or the page — not because we ask you not to, but because a selector that tries comes
  out the other side matching nothing. `docs/BOUNDARY.md`, "The paper seam", says exactly how.
- **`@import`, `@font-face`, `@keyframes` and `@property` are dropped**, and the log says so. They
  register a *global name* or fetch, and a name cannot be scoped to a subtree. (`@import` is never
  even fetched: the engine parses your paper in a constructed stylesheet, which drops it unread.)
  Use faces the system already has (`Georgia`, `ui-serif`, `ui-monospace`) — that is enough to stop
  looking like a form.
- **`position:fixed` is stripped**, for the same reason: it escapes the reader and can cover the HUD.

**The two questions A15 says to keep apart forever, and this is the template's copy of them:**

- *"Can the engine's reader draw this?"* — answer it by rendering in the reader.
- *"Would the person this is for want to open it?"* — **never answer this one with the reader.**
  Design the surface first, then judge. Three specialist reviewers measured, cold-read and corrected
  a drawing for a whole day and not one said the surface was a form, because every brief pointed at
  the picture.

## 2 · The switch — honest state: there is no pack selector

The pack is hardcoded in **three places**, and a new world means touching all three:

1. `index.html` lines ~604–612 — nine `<script src="content/meridian/…">` tags.
2. `sw.js` — `ASSETS` lists the same nine paths, and `CACHE` must equal `GAMEV`
   (the suite enforces the lockstep).
3. `manifest.webmanifest` — `name`, `short_name`, icons, colours.

Today the honest procedure is **copy the repo** (or a branch) and edit those three. A `?pack=`
switch or a build step that stamps them is a real piece of work nobody has asked for; log it
the day two worlds need to live in one deploy.

## 3 · The engine debt a second world will hit — say it now, not in month two

- ~~**Sixty-two hardcoded world ids in `engine/engine.js`.**~~ **Paid 2026-09-06 (`mq-v71`, #25).**
  The engine reads its rooms as ROLES from the pack's `PLACES` table: `home` and `spawn`
  (where a new game and a broken save land), `street` (the map dot follows you there), `park`
  with `parkIn` / `parkDog` / `parkDogHome` / `parkAdopt` (the leash, the dogs), `friends` (the
  worlds whose people a dog may befriend — only worlds you have), `upstairs` (the map's ⇧), `eateries`
  (the places that serve food, and who works there: a dog sings at the door and they bring him water).
  Pavement colours per world come from `FLOORS`. A pack that declares neither gets Meridian's
  table byte for byte; a pack with its own names declares its own, in its
  own `config.js`. The smoke fails the build if a world id is ever spelled in `engine/`
  again, and `test/engine.smoke.js` checks that every role a pack declares points at a real,
  walkable place. **The full table, every role the engine reads** (the owner, 2026-09-07, asked for it
  both in Meridian and in the template, so that both carry plenty of metadata about the roles;
  both packs carry it with a note per line, and Meridian's must equal the defaults key for key):

  | role | type | the engine uses it for | default (Meridian) |
  |---|---|---|---|
  | `home` | world id | where a new game and a broken save land | `hq` |
  | `spawn` | `[x,y]` | the tile in `home` you land on — must be walkable | `[10,11]` |
  | `street` | world id | the map's world; the 📍 dot follows you only here | `st` |
  | `park` | world id | the room the leash leads to; the park recap plays when you leave it | `pk` |
  | `parkIn` | `[x,y,dir]` | where you arrive in the park and which way you face | `[2,6,"right"]` |
  | `parkDog` | `[x,y]` | where the dog you brought stands on arrival | `[3,6]` |
  | `parkDogHome` | `[x,y]` | where that dog drifts back to while you play | `[8,6]` |
  | `parkAdopt` | `[[x,y],…]` | free spots an adopted dog may take, tried in order | six spots |
  | `friends` | world ids | the worlds whose people a dog may befriend; a world you do not have is skipped | `st me lc lo` |
  | `upstairs` | world id | the floor the map marks ⇧ | `f2` |
  | `eateries` | `[{world,who},…]` | places that serve food: a dog who sings at one's door is brought a bowl of water by `who` (a person who works in `world`; left out, the first person there). A world you do not have is skipped, so a pack with none gets none | `[{world:"lc"}]` (the first person there is Doña Rosa) |

  A role you leave out falls back to the default. Declare all eleven anyway: the table is the
  world's metadata, and a reader should not have to open the engine to learn what the engine
  will assume. Everything a pack may declare is listed in §2 (`PLACES FLOORS ANIMALS …`).
- **The name blocklist** in `test/smoke.js` (the portability guard) is Meridian's proper nouns.
  A new world adds its own list, or the guard becomes generic (scan the pack for capitalised
  names and forbid them in `engine/`).
- **The smoke suite is Meridian's**: 33 sections, ~113 lines naming Meridian people and
  places, ~101 hardcoded world ids. Roughly a third of it is *engine* invariants that every
  world wants (portability, the four cameras, stand tiles, the light ladder, the reader's
  geometry, EN/ES lockstep, reachability, discoverability). **Separating those into
  `test/engine.smoke.js` is the first task of a second world**, so the second pack gets a
  suite it didn't have to write.
- `room.js` (the office intake) and `docs.js` (deliverables, templates) are Meridian's
  career layer. Fully removable; drop them and nothing else breaks (the reference questionnaire's `AFFECTED.md`, in the private repository).

### 3¾ · A staircase — the template (#4, 2026-09-07)

The engine owns five glyphs for a flight that runs EAST: `⊓` the stair mass (solid, wall-height,
wears the flight in profile — bake per tile), `≡` a tread (walkable), `▲` the head, the way up
(a portal, `mark:"up"`), `▼` the way down (a portal, the deepest tile of a well), `◺` a rail
(solid, knee-high; beside a well it stands on the lip and faces it). A climbing flight's treads
rise toward `▲` and lift whoever stands on them; a well's treads sink toward `▼`, the floor is
cut away over them, and you sink as you go down (`stairRun`, `wellDepth`, `stairLift`). Lay them
as these four rows at the bottom of a 20-wide floor and its upstairs; nothing above them moves:

```
ground  ##########+⊓⊓⊓⊓#####     the door into the room at x10 · the mass x11–14 behind the flight
        #..........≡≡≡▲#####     the landing x10 · treads 11–13 · the head ▲ at x14 → upstairs (14, same row)
        #..................#     a lobby
        ##########E#########     the front door; the street lands you on the landing
upstairs #.........◺◺◺◺.....#    the rail, north side
        #........◺▼≡≡≡.....#     the rail at the head of the well · ▼ → ground (10, same row) · treads · (14,row) is the floor you step off onto
        #.........◺◺◺◺.....#     the rail, south side
        ####################
```

`PORTALS`: ground `"▲":{to:up,x:14,y:R,dir:"left",mark:"up"}`, upstairs `"▼":{to:ground,x:10,y:R,dir:"right"}`,
and the street's door lands on `(10,R)`. Meridian's HQ/f2 and the town's stall/loft carry exactly
this; `test/engine.smoke.js` checks the portals land on walkable tiles in any pack.

### 3⅞ · Seasons — the template (2026-09-08: the owner wants it in both packs and in the template)

A season is ONE block in `SEASONS` in the pack's config. The engine reads its keys and does less without any of
them; nothing else in the engine knows a holiday's name. Two packs carry the same two seasons today (Día de
Muertos with dates, Noche de alebrijes by name only); a third holiday is a third block, placed on the new
world's own maps, no engine change. The keys, all optional:

| Key | What the engine does with it |
|---|---|
| `label:{en,es}`, `from:[m,d]`, `to:[m,d]` | the Settings → Season button; the dates make it automatic ("By the calendar"); no dates = by name only |
| `bridge:[6 hexes, dark first]`, `bridgeStyle:"petals"` | the park's crossing: six bands year-round, a heap of cempasúchil in season (`^` tiles; the trail and the spill are the bridge's) |
| `papel:[hexes]`, `papelBridge:[hexes]` | the cut paper's palette; the marigold cut over the crossing |
| `swags:[{world,from:[x,y],to:[x,y],mount,reach}]` | a string of cut paper by place; `mount` says how it hangs. `"poles"` — the default, and what a swag that says nothing gets: two rows of flags over the ground, five to nine tiles, a gap between, tied to walls or trees, a pole where it ends on open ground; never over a door. `"wall"` — taped flat to the face of the wall on the row NORTH of its own row, at that wall's top, one row of flags; `from` and `to` name the floor row in front of the wall, not the wall's own row. Write it as ONE span along the whole wall, doors included: the engine breaks it at each door, opening or partition and at a window somebody works in (a person marked `win`), and pulls its ends in off the side walls; nothing is hung where no wall stands behind it, and a span written in pieces with gaps is a red. `"ceiling"` — strung along its row at the height of the walls round it, one row; there is no ceiling tile, so it hangs at the walls' height. The words are `SWAG_MOUNTS` in `engine/engine.js`, and any other word is a red in `test/engine.smoke.js`, which lays its probe rooms in a `#` wall, a `.` floor and one of your doors; see `docs/3D-LOG.md`, the taped papel picado entry. `reach`, on a `"wall"` string only — how far down its wall the flags hang: a number from `0` to `32`, the depth of their hems below the wall's top edge in 32nds of the wall's face (the 32 tile pixels you paint a wall's art in). Leave it out and the string hangs where a wall string always has; `0` keeps the flags wholly above the wall's face, so over none of what is painted on it; `32` puts their hems at the wall's foot. If your wall's paint starts lower — under a coping, say — write that depth and the flags hang just clear of it. Two touching spans with different reaches are two strings. Anything but a number in that range (`SWAG_REACH` in `engine/engine.js`) hangs as if left out, and is a red in `test/engine.smoke.js`; see `docs/3D-LOG.md`, the entry on how far a taped string hangs |
| `hangs:[{world,x,y,kind:"pinata"}]` | a piñata over open ground |
| `props:[{world,x,y,kind:"calaverita",sill:true,w,foil}]`, `[{world,x,y,kind:"ofrenda"}]` | sugar skulls on a facade's own window (`TILEMETA[g].win`; `w` picks the second window); the ofrenda at the foot of the bridge and on a table (it stands on a solid's top) |
| `bloom:"#hex"` | every planter and the jacarandas bloom |
| `sky:"#hex"` | the north window's dusk |
| `facepaint:true` or `{looks:[5]}` | calavera paint on everyone (the engine's five, or the pack's) |
| `alebrije:{looks:[5]}` | every animal tinted, marked and (the wingless) winged, keeping its silhouette |

Copy Meridian's `muertos` block from `content/meridian/config.js`, keep the palettes, and re-place every
`world/x/y` on your maps. A `props` entry with `sill:true` lands on a window of the facade it names: the
engine picks which window (`w` in the entry names one; without it, several candies on one front take
that front's windows in turn) and cuts the candy to two thirds of the pane, so it never covers the glass
(#131). A facade with narrow windows therefore gets a smaller sweet for free — nothing to hand-size. The smoke proves: every base world strung, every calaverita on a window, an ofrenda at
the bridge and on a table, the planters bloom, the bridge two tiles wide, and the ofrenda standing in 3D.

### 3⅚ · The world's height, and what `fov` costs you (2026-09-08)

The world used to be **width × 0.8** in every camera — the 2D tile grid's 5:4. Nobody chose that;
it fell out of ten-by-eight tiles, and on a phone it left the world 266px tall, **31% of the
screen**, with every panel and button hand-placed against it. A 3D camera has no picture to
protect, so when it is running the world takes a **share of the screen** instead (`svh`, so it does
not jump when the address bar slides away) — about 45%. The flat cameras keep their 5:4: they draw
a fixed bitmap, and stretching or letterboxing it would be worse than the crowding.

**The trap:** three.js's `fov` is the **vertical** angle. Make the box taller and narrower and you
get the same up-and-down and **less left-and-right** — measured here, 10.9 tiles of street across
became 7.7, which reads as the camera zooming in. Below the game's own aspect the vertical angle
must widen to hold the width. Above it, leave it alone: a wide screen already gains width.

**The apron.** Past the edge of the map the ground stopped and the background showed through. A
taller frame shows far more of that, so a dim plane in the world's floor colour sits a hair below
the ground and well outside it: the city carries on into the dark rather than ending at a cliff.

### 3¾½ · A bar that floats over a sheet (Rosa, 2026-09-08)

`position:sticky; bottom:0` on a bar at the foot of a scrolling panel does **not** merely sit at the
end of the paper. It hovers over whatever content happens to be in that band, so *which* control is
unreachable depends only on where the reader has scrolled. On a laptop the sheet fits and nothing
happens; on a phone it parked Copy/Download/Close on top of the town's three write buttons, and a
tap went to Copy with no sign anything was wrong.

Reserving space at the foot does not fix it — the overlap moves with the scroll. The panel has to be
a **column**: the content scrolls in its own box (`flex:1; min-height:0; overflow-y:auto` — without
`min-height:0` a flex child refuses to shrink and the column just grows past the screen), and the bar
sits under it in normal flow, where it cannot be on top of anything.

The same shape is the cure for a panel taller than the window generally — it is what §3⅝'s sibling
fix did for the barber's chair (#126). `test/engine.smoke.js` opens every document a pack declares at
390×560 and asks the browser what is on top of each visible button, so a new world gets the guard for
free.

### 3⅔ · What gets out of your way, and how (#140/#149, 2026-09-09)

A third-person camera has to answer one question over and over: *the player is behind that thing —
now what?* This template answers it twice, because a wall and a tree are not the same kind of thing.

**A wall is a plane you are meant to see over.** The nearest wall that hides you drops to a knee-high
stub in its own top colour. That reads as a cutaway. It has been the rule since #65, and the owner
signed it: only the nearest one, never automatically turning the camera.

**A tree, a lamp, a piñata is an object.** Half a tree is not a cutaway, it is a missing tree, and the
room stops making sense. A tall object that hides you turns to glass instead: still there, still in
its place, drawn at `T3GHOST` (0.55) with `depthWrite` off and a render order above the people, so
the crown is painted *over* you at 55% and one pixel holds both of you.

Two things this depends on, both easy to lose:

- **Ask about height, never about kind.** The old rule listed kinds — walls, facades, lintels, doors,
  window pieces — so a tree crown could never be considered no matter how much of you it covered.
  Worse, it read `geometry.parameters.height`, which a billboard does not have. `t3Top(o)` answers
  for a box and for a sprite; use it, and the list of kinds only ever decides *which cure*, not
  *whether*.
- **A see-through pixel must not write depth.** Every prop in 3D is a picture on a card and most of
  that card is empty. Empty pixels that still write depth punch holes in whatever is drawn after
  them — which is people. Every baked billboard carries `alphaTest: T3ALPHA` for that reason. A new
  world that bakes its own billboard and forgets it will lose quest marks near furniture and never
  work out why; `test/engine.smoke.js` fails the build instead.

Materials can be shared between pieces of one glyph, so the glass copy is made once **per piece** and
kept beside the solid one. Edit a material in place and one tree will fog its whole row.

A piece built again where it stands (a kitchen column whose doors swing, `t3Reshape`) is the same piece
to this rule (2026-11-11): it takes the old one's place among the things in your way, and its glass is
made from its own material, so it stays see-through while it is in your way and wears its own colour,
in the time of day's light, once it is not.

### 3⅝ · How 3D samples a pixel grid — free, and easy to lose (#134, 2026-09-08)

A new world inherits this from `engine/engine3d.js` and never sets it; it is written down because it
is the kind of thing a later change quietly undoes.

The art is a pixel grid. **Nothing may be sampled through a linear filter** — not between texels
(`magFilter`, `minFilter`), not between mip levels. Linear blending is what "blurry" means here; the
owner reported it and a measurement confirmed it (mean absolute Laplacian of a rendered street:
2.26 blurred, 2.72 fixed).

The **mip pyramid stays**. It was never the blur; drop it and the far half of the street crawls as you
walk. `NearestMipmapNearestFilter` plus max anisotropy gets both: the texel grid intact up close, a
smaller level chosen honestly at distance.

Ask for the pyramid **only under WebGL2** (`renderer.capabilities.isWebGL2`). Every texture here is
sized to its world, never to a power of two, and a non-power-of-two texture with mipmaps renders
**black** on a WebGL1 fallback.

A texture repainted every frame (the actor sprites) carries **no** pyramid — rebuilding one per frame
costs more than it buys — but it is still nearest at both ends.

`test/engine.smoke.js` holds all of this for any pack, so a new world gets the guard for free.

### 3½ · Two looks for the reader

`READERLOOK="night"` in a pack's config turns the reader's cream paper purple-dark (the town's
choice, 2026-09-06); leave it out and the paper stays cream (Meridian's). Both shells carry both
looks in CSS; the engine adds one class to the sheet. A new world picks either in one line.

## 4 · The rules that travel to any story *(from `docs/OWNER.md`)*

- **Nothing is ever taken away from the player.** No progress, no city, no save, no access.
- **Never a quest log or a to-do list that finds the player.** Markers in the world, yes.
- **Nothing goes into the world the player cannot use.** A house you cannot enter is scenery
  pretending to be a place — and now the engine's `buildSafe()` is meant to enforce it.
- **The world must be realistic — "not perfect but so if needed it can be upgraded."**
- **Four cameras or it doesn't exist.** Top, front, iso, 3D. A test counts which drawing each
  camera calls.
- **Build the ability, not the thing — unless the thing was asked for.**
- **Every ask is written back to the owner as a goal, every requirement exact, and nothing is built
  until he confirms it.** Paraphrase is how requirements die, and a goal the owner has not confirmed
  is one. Anyone else interviewed is treated the same way: only what they confirm is written down.
- **Contradictions are reported, never absorbed.**
- **Every new test assertion is proven to fail against broken code before it is kept.**

## 5 · Build order for a new world, smallest first

| step | what lands | proves |
|---|---|---|
| 1 | `docs/for-<name>/` from `/game-brief`; empty bible, ledger, ASKS | you know what they want, in their words |
| 2 | `content/<name>/` with only the **required** globals: one map, three people, one quest in one language; the three switch files | the engine boots a world that is not Meridian |
| 3 | `test/engine.smoke.js` split out; a new-world smoke with its own name list and invariants | the gate is real before anything is built on it |
| 4 | `node test/tilesheet.js` on any new glyph — the cold read | a stranger can name every tile |
| 5 | the second language, held in lockstep by the test | EN/ES cannot drift |
| 6 | the optional layers, one at a time, each with its answer from the interview: critters, growth, docs, decor, templates | each layer is a decision, not a default |
| 7 | `node test/shots.js --cams` on three spots; look at them | four cameras, actually looked at |
| 8 | a human plays it | the only gate that counts — Meridian's four newest districts have never passed it |

## 6 · The people you bring

`/nacho` (story), `/don-guero` (city), `/pili` (readability) and `/meeting-of-da-minds` are
written for Meridian, but the shape is the template: **one agent per discipline, each reading
the same bible and ledger, each returning ONE recommendation with a file it touched, never
writing code.** A new world either gives them a new bible to read or gets its own trio with
the same rules. The meeting skill's procedure — ground truth first, positions in parallel,
feasibility by someone loyal only to the code, synthesis, learning — is world-agnostic.

## 7 · What is free

The character creator, the wardrobe, day-and-night light, themes with contrast auto-fix, the
trolley, device saves, the offline installable app, QR save transfer, procedural music, name
easter eggs, pettable animals, a dog who follows you through doors, light props you can kick,
the stapled-paper reader, build templates with seeded variation, and the admin tools for
placing townsfolk by hand. None of it needs a line written for a second world.

**One line takes the builder's drone** (#271): `const BUILDER={};` in your `config.js`. B — or a row
the engine adds to Settings, for a phone — lifts a small drone off the person you play; the keys fly it tile by tile, over walls but never off the map;
the camera goes with it; a card names the tile under it; Escape flies it home. The person you play
stays exactly where he stood, and nothing about a flight is ever saved. It is a builder's tool, so it
is off until a pack asks for it, and Meridian does not. `name:{en:"…",es:"…"}` renames it; nothing
else in `BUILDER` is read, and the engine says so at boot if you write anything else.

**One line stands the person you steer up as a jointed body** (mq-v259): `const BODYTAKE=["person"];` in a pack file the
page loads before `engine/boot.js`. Within `BODYNEAR` (3) squares of the 3D camera's focus he is a body of rounded parts in his
own colours on a skeleton of 19 named joints, his feet flat on the ground standing and walking; past `BODYNEAR` plus half a
square he is his card again, and everyone else keeps theirs. To move a joint by hand, `const BODYREST={knee_l:[0,-0.19,0]};`
(its rest place from its parent, in squares, three numbers each under 1; anything else is ignored). Saying nothing is the card,
exactly as before. The skeleton, the maker and the walk are `engine/engine3d.js`, grep `THE JOINTED BODY`.

**One more line stands other people up as bodies** (mq-v274): `const PEOPLETAKE=["priya"];` beside `BODYTAKE=["person"]`, a list
of people by their station's `npc` name. Within `PEOPLENEAR` (8) squares of the 3D camera's focus, at most `PEOPLEMAX` (12) at once
and the nearest first, each is a body made from the look their card is painted with, their own body choices included (`body` in
their look). A body is made while the page is idle, one at a time, and their card stands in until it is. Walking, a body faces
where it walks; standing, it faces the camera, as a card does. Their marks (something to say, an emote) stay above them. A world
that names nobody, or takes no person's body, draws every person as a card, exactly as before. `engine/engine3d.js`, grep
`THE OTHER PEOPLE'S BODIES`; asked by `test/engine.smoke.js`, part `body`, at a phone's and a laptop's size.

**A sky and an open ground of its own** (mq-v419). In the 3D camera what is over a world and past its last square is near black. A world
under the open sky may name its own: `const SKYLOOK={yard:{sky:"#BBD6E4",ground:"#C9B183"}};`, either or both, by the world's id. `sky` is the
day's colour, and the evening's and the night's are made from it; or say them yourself, `sky:{day:"#BBD6E4",evening:"#E2B79A",night:"#1B1D2C"}`.
`ground` is lit by the hour as the floor is, so give it your floor's colour and the two meet. At the game's own height the camera looks
down, so most of what is seen is ground; the sky shows from low down, or on a tall narrow screen. A fault in the list turns all of it off and is told at boot.

**And one line gives a world's visitors bodies** (mq-v403): `const VISITTAKE=["yard"];` beside `BODYTAKE=["person"]`, a list of your
worlds by id. A visitor is somebody added while the game runs (`addChill`, `syncChill`), so no name of theirs can stand in
`PEOPLETAKE`. In a world on the list each is a body in the look they were added with, one of two:
- *far off, or in another room:* a light body, at most 2,900 triangles in **one** piece, and one piece more for the shadows of them all;
  six cost under 18,000 triangles and 7 pieces. It is their own full body thinned, so its clothes, pattern, hair and skin are theirs, and it walks as the full one does;
- *near you in your own room:* the full body, by the same lines as the people `PEOPLETAKE` names (8 squares, 12 bodies in all, the
  named first). A room is a shop walked into, or all that is not one.

`"yard:shops"` in place of `"yard"` (mq-v417) asks for its shops alone: the visitors standing in a shop one walks into are bodies,
the two nearest you full and the rest light, and everybody on its open ground stays a card. Ask for that where many wait outside: near you each of them would be a full body.

One of the two is drawn in every frame, never both and never neither, on one spot and facing one way. Until a visitor's bodies are made
(one at a time, while the page is idle) their card stands. The mark of one with something to say hangs over the head, a picture of its own
as it always was; what they are busy with is shown over the full body alone. At most 60 stand light, the nearest; the rest are cards. The
other cameras and small screens (`BODYSCREEN`) show cards. Somebody added with no look, or one that cannot be read, gets no body; the
others and the camera go on.
The list is read once at boot, all of it or nothing: 1 to 40 worlds your pack lays, none twice, in a pack that takes the person's body. A
fault turns nothing on and is told in words, `CRIT visitors: …`. Saying nothing, every visitor is a card, exactly as before.
`engine/engine3d.js`, grep `THE VISITORS' BODIES`; asked by `test/lib/visitors.js`.

**One number keeps the bodies off small screens** (mq-v277): `const BODYSCREEN=600;` beside `BODYTAKE`. On a screen whose shorter side
is under that many CSS pixels (a phone), every body (the person you steer, the people `PEOPLETAKE` names, a dog) stays its card and
the creator keeps its 2D preview; at or over it (a tablet, a laptop) they are bodies. Read every frame, so turning a tablet moves
between the two. A world that says nothing has bodies on every screen. Meridian sets 480 from mq-v277, with `BODYTAKE=["person"]`
and `PEOPLETAKE=["chuy","lupe","beto"]`. `engine/engine.js`, grep `ON WHICH SCREENS THE BODIES STAND`.

**One line opens the creator as the engine's customizing panel** (mq-v269): `const PANELTAKE=["creator"];` in a pack file the
page loads before `engine/boot.js`. The creator (a new game, the barber's chair, a closet) then opens as the browser's own modal
dialog: the page behind dimmed and inert, the title pinned at the top, the main button at the foot, every control at least 44 by
44, Escape doing what Done does except at a new game, and on a phone the screen's whole height. Saying nothing is the creator
exactly as before. `engine/engine.js`, grep `THE CUSTOMIZING PANEL A WORLD TAKES FROM THE ENGINE`. Meridian takes it from mq-v271
(`content/meridian/config.js`), at its new game and its barber's chair; `test/smoke.js` asks both at a phone's and a laptop's size.

**Clothes a world that takes the body can choose** (mq-v273): two rows of the body's table, the trousers' colour (`trousers`, "outfit" being
today's navy or charcoal) and the second colour a shirt's pattern is drawn in (`patcol`); the shirt's pattern is drawn on the body
too, a repeating one round the torso and sleeves, a one-mark one (`SHIRT_ONCE` in `engine/engine3d.js`) once on the chest; the
formal outfit wears its collar and tie on the body as on the card; and five more patterns a world may list in its own `patterns`
words: `grid`, `stamp`, `steps`, `spatter`, `fringe`. A world that lists none of them, and takes no body, draws what it drew before.

**One line puts an apron on a person** (mq-v257): `const OUTFITTAKE=["apron"];` in a pack file the page loads
before `engine/boot.js` (your `config.js` is one). The engine reads it once, as it loads, so a file
loaded after `engine/boot.js` is never seen, and nothing says so. It is a list, not a word: `"apron"` on its own, `["Apron"]`
in capitals or an object turns nothing on, and the engine says so once at boot, in one line of the browser's console:
`CRIT outfit: OUTFITTAKE is "apron", not a list of outfit words such as ["apron"], so this world turns no outfit on`,
or `CRIT outfit: OUTFITTAKE names "Apron": not an outfit this engine draws (casual, formal, apron), so nothing is turned on for it`.
The same line is kept in the game's log, of kind `outfit`. Read your console the first time. Then
offer the word in your creator's outfits in each language, `outfits:[["casual","None"],["apron","Apron"]]`:
None is the everyday clothes, and Apron puts an apron on the person, in the creator's preview and in
every camera. A world that says nothing draws every outfit word but `formal` as the everyday clothes,
an apron that arrives in a save or a Trolley Pass included (engine/engine.js, grep "THE OUTFITS A WORLD TURNS ON").

## 8 · What 2026-09-05 added to this template *(a private pack, the first world built from it)*

A private pack is the first second world, and building
its foundations changed four answers above. A world started after this date inherits them.

- **`STOREPFX` is the first line of a new `config.js`.** `mq-v65` put every storage key the
  engine touches (51 sites) behind `SK()`. Meridian's prefix is `"mq"`; a second world
  declares its own (`"ch"` for the town) or, on the same origin, it opens the first world's
  hero and then overwrites that save. GitHub Pages serves every project site on an account
  from **one origin**; `localStorage` is per-origin. The guarantee test fails a literal key.
- **The switch is a folder.** §2 said there is no pack selector; the chosen answer is a
  second `index.html` in its own folder that loads `../engine/` and its own
  `content/`. One CI covers both, and the first world's index is untouched.

  **⚠️ "Nothing is copied" was written of the engine and the content, and it is false of the
  shell.** Corrected 2026-09-10 by reading both files. That world's `index.html` is 791 lines
  against the public shell's 803, and roughly 770 of them are the same CSS and markup —
  including the comments that record *why* each rule is there (Rosa's findings, #126, #127, #130
  appear verbatim in both). The differences are real but small: there is no manifest and no service worker (`:788`), the title
  and script paths change, and the town adds `.dred` / `#toast.crit` for the red category (#8).

  **The only guard on those 770 lines is a line count**, one-directional:
  `test/town.smoke.js:23` fails when the town's index is more than 20 lines *shorter* than the
  public one. A CSS rule fixed in one shell and not the other changes no line count and is not
  detected. This is the exact rot `docs/GAUGE.md:53-58` describes, and the gauge pack chose the
  other answer for the same reason: **generate the shell from `index.html` and assert that every
  edit actually matched**, because "a `String.replace` that stops matching returns the input
  unchanged and would otherwise print success while testing the wrong thing." A third world
  should generate its shell. The town predates that decision and has not been converted;
  converting it is a real piece of work, not a documentation fix.
- **A service worker is per world, and optional.** A world that ships to players carries its
  own `sw.js` with its own `CACHE` name and its own `PFX` — the worker now deletes only caches
  it owns, serves only its own origin, and never stores a non-ok response. A world that runs
  only on `localhost` for one person **registers no worker at all**.
- **The public build's guarantee is a test, and it is the first world's.** `test/smoke.js`
  asserts the tracked shell of the *public* game mentions no API host or token, reads no URL
  query, keeps a pinned CSP, and that no URL flag turns admin on. A second world that widens
  its own CSP (to read GitHub, say) does it in **its** index, never the public one.
- **Three parts, not nine steps, when the world is tooling.** Foundations that ship to the
  first world behaviour-identical → the world itself, read-only → the world talks back. Each
  part is a PR that ends green. The nine steps of §5 still apply inside part two.
- **The rule of weight travels.** If the world reads a ledger (issues, a task list), a label
  picks the body: a named person carries a real task, townsfolk a small one, a note on a board
  the rest, and animals nothing.
- **What a second world must never do to the first** — five rules:
  the first world's purpose is fixed; every engine change is behaviour-identical for it and
  proven the same day; its content is never edited for another world's sake; its public build
  knows nothing about a personal one; sittings are ranked by the owner, not by the new world.
- **Two reviews before a word of code.** An engineering feasibility pass and a threat model,
  both against the real code with file:line, both adversarial to the plan. They found the
  storage collision, the cache poisoning and the hosting mistake the plan had written in. Run
  them for any world that touches a network.

---

## 9 · A world that is not a story — the five seams the town runs on *(added 2026-09-10)*

*Written after an audit that did the exercise the owner asked for: pretend the second world does not
exist and rebuild it from this file alone. Everything in §0–§8 was reachable. **Nothing below was.**
Every one of these is a real, guarded, tested engine seam that a stranger following this template
could only have found by reading `engine/engine.js`.*

**This is the shape of the gap.** §0–§8 describe a *story* world: districts, quests, chapters,
seasons, cameras. The second world is not a story, it is **a live view of something outside the game**,
and the engine already has seams for exactly that — they were simply never written down here.

### 9.1 · `RECORDSRC` — where a world's people come from something that is not a map

> `engine/engine.js:376-383`. A pack may declare `RECORDSRC = {enabled, boot()}`. The engine calls
> `boot()` **once**, after `NET`, and never again (`engine.js:5129`, inside a `try`). What the record
> holds and where it comes from is entirely the pack's business — a same-origin file, or an API the
> **pack's own** `index.html` allows in its CSP. The public build's CSP allows neither, by test.

This is the whole of the second world: its `record.js` declares it, and everything
else in that 649-line file hangs off `boot()`. Without this seam in the template, a second world that
wants to show live data has no idea the engine will hand it a starting gun at the right moment, and
would try to run at script-load time — before `WORLDS` exists.

**The ask this seam answers is not in §0's interview.** Add two questions to it:
*"Does your world show something that changes when you are not playing?"* and, if yes,
*"Can the player change it back?"* The first is `RECORDSRC`; the second is a token, a CSP entry, and
the two reviews above.

### 9.2 · `HUDFACT` — a world with no score

> `engine/engine.js:393-411`. A pack may declare `HUDFACT()`, a function returning a string. When it
> exists, the strip at the door prints that string instead of `NAME · RANK` and `N XP`, the XP bar is
> hidden (`:405`, and `:3468` / `:5102` hide the wrapper at boot and after a chapter), and the chip in
> the corner of the world carries the same fact. Return `""` and the strip stays **empty** rather than
> lying.

The reasoning is the part worth keeping, and it lives only in a code comment today
(`engine.js:393-400`, and again in the second world's `record.js`): *whatever XP counts, it
teaches* — and in a backlog neither filing more nor closing more is reliably good, while a permanent
`0 XP` is a verdict delivered at the door every session. **The rule: a fact must be able to go DOWN as
well as up, and neither direction is praised.** The town's is `HUDFACT()` at `record.js:638-648` —
*"14 waiting · 3 moved"*.

**Pair this with §0½.** A world that answers *"it does not end"* almost certainly also wants
`HUDFACT`, because the same argument applies: a place you inhabit does not grade you. §0½ never says
so, and the town shipped Meridian's rank ladder — Rookie to AI LEGEND — on its front door until
somebody looked (GitHub #154).

### 9.3 · The reader is an application surface, not a sheet of paper

§1 gives `DOCS READS DOCUI` one line — *"the paper the world produces (optional)"*. That is true of
Meridian and badly incomplete. The reader renders **thirteen** block kinds
(`h p note red blank kv t q btn sel form docs art`, `engine.js`, grep `function docRender`; `art` is a real canvas the pack draws on), and four of them are live:

| block | what it is | engine |
|---|---|---|
| `{btn, run}` | a button. The reader never learns what it does; content does | `engine.js:2939-2943` |
| `{sel, opts, value, run}` | a dropdown, options optionally grouped by `o.g` | `:2944-2953` |
| `{form:{fields, submit, cancel, onCancel, run, noFocus}}` | a whole form — `text`, `password`, `area`, `select`, `checks` — every field on one screen beside the paperwork. The reader collects the values and hands them to `run(v)` | `:2954-2975` |
| `{red}` | a line in red, for what is critical | `:2923` |
| `{art, aspect, wide, cap, grab}` | **a real canvas the pack draws on**, at 240–560 CSS px — or at its own `wide` width inside its own scroller, for a picture you walk along. `aspect` may be a function of the width. `grab:true` gives that canvas the POINTER: `touch-action:none`, a grab cursor and a place in the tab order | `engine.js`, grep `A DRAWING. The pack draws` and `A PICTURE MAY TAKE THE POINTER` |

And the two that make it composable:

- **A document may be an object, not an id.** `docDef()` returns `id` itself when `id` is an object
  (`engine.js:2883`), so `docOpen(self.commentDoc(i))` opens a sheet that was built one line earlier
  and never registered in `DOCS`. That is how the town gets a comment box per person
  (`record.js:434-436`).
- **`build()` runs on every open** (`engine.js:2884-2885`), so a document is *live*: the town's
  people cycle through three lines because `doc(i).build()` advances a counter each time
  (`record.js:503-506`).

**Why this matters more than it looks:** `docMarkdown()` (`engine.js:2887`) exports `h p note blank
kv t q docs` and deliberately **not** `btn sel form red`. So the Copy/Download buttons on any sheet
silently drop every interactive part. That is correct — a button is not text — but a new world that
promises "copy this document" has to know its form will not be in the copy.

#### 9.3a · A canvas in the reader is where a MECHANIC goes, and it is the only zoom this engine has

A tile is about 35 screen pixels and `T3CAMD`/`T3CAMH`/`T3FOV` are engine constants no pack can set,
so **there is no camera a world can pull in with.** The reader's canvas is the answer: 240–560 CSS px
against that 35, which is seven to sixteen times the linear size for free, and the owner's own picture
of it is described in the engine beside the code — tiles and icons seen from afar, and close up you
interact to see one full screen. A thing whose content is TEXTURE or a GESTURE — dough
coming together, a seam, a photograph, a wiring diagram — belongs there and cannot work on a tile.

Four things a second world needs to know before it builds one, all of them paid for once already:

1. **Say `grab:true` or lose every vertical drag.** `.dart` carries no `touch-action` rule in either
   shell, so on a phone a downward swipe on an un-`grab`bed canvas scrolls the sheet. It is opt-in
   because a wall of pictures you scroll PAST is the commoner case, and an engine that took the
   pointer from all of them would wall the page off behind them.
2. **Map the pointer with `getBoundingClientRect()`, never `offsetX`.** The non-`wide` branch CSS-scales
   the canvas (`cv.style.height="auto"`), so its layout box and its backing box are different sizes.
3. **Start any loop with `requestAnimationFrame`, never a direct call.** At `art()` time the canvas is
   not in the document yet — `docRender` appends it *after* it hands the pack the context — so a
   synchronous first frame measures an element with no box.
4. **Never refresh the card by calling `docOpen` again.** It re-runs `exitFsForCard`, which records
   `wasFs=false` because the first open already stripped `.fs`, and a fullscreen player is dropped out
   of fullscreen for good. A canvas that repaints itself has no such problem, which is why a live
   surface should carry its own changing sentence rather than rely on a paragraph beside it.

`content/horno/` is the worked example of all four: `docs.js`'s `masa` card and `art.js`, grep
`THE CARD'S SURFACE`.

### 9.4 · People who arrive and leave while the game is running

> `addChill(c)` → `engine.js:154`, returns a key or `null`. `removeChill(key)` → `:166`, *"the
> inverse `addChill` never had"*. §1 lists `CHILL` as an optional global — a **static** list read once
> at `:172` — and never says the pair exists.

Four rules the town paid for, none of them in this file until now:

1. **A placed person may carry a `doc`, and then behaves differently**: they wear the mark, stand
   still instead of wandering, and open the document when talked to (`engine.js:376-382`, and
   the second world's `record.js` sets `n.doc`, `n.tier`, `n.issue`).
2. **Placing a person writes `"N"` into the grid, and removing them must give the tile back.** Get
   this wrong and the map grows permanent invisible walls. `test/town.smoke.js:76` walks every tile of
   every world and fails on any `"N"` with nobody on it — **that check belongs in the shared suite,
   not the town's**, because it is a property of `addChill`/`removeChill` and not of a backlog.
3. **Anything you place at runtime can wall the player in, and there is a function that says so.**
   `auditReach(grown)` (`engine.js:219`) returns the places you can no longer reach; the engine runs
   it once at boot (`:252`) and the town runs it again after every placement
   (`record.js:624`). A world that adds people, props or buildings after boot **must** call it.
4. **Check the tile first.** `record.js:616` refuses to place on a solid or on an existing `"N"`.
   `addChill` does not do this for you.

### 9.5 · Decor is baked in 3D — changing content data does nothing until you say so

The engine draws `DECOR` entries through `DECODRAW`; `sign` prints `d.text`, **capped at four
characters** (`engine.js:1480-1484`). A pack may mutate `d.text` at runtime — the town's signs count
the open issues of each house (`record.js:182-186`).

**The trap, and it is a whole class of bug:** the 3D scene bakes its decor at build time, so the
mutation is invisible until `t3Invalidate()` is called. The town calls it, guarded, and only when
something actually changed (`record.js:184-186`, and again in `goBeside` at `:149`). A new world that
animates any content data and forgets this will see it work in three cameras and not in the fourth,
which reads as "3D is broken" rather than "the scene is stale".

### 9.6 · What this audit could NOT settle

Named rather than smoothed over, per the rule at the top of `docs/OPEN.md`:

- **Whether these five should stay pack seams or become template defaults.** `HUDFACT` in particular
  looks like it wants to be the default for `ENDLESS` worlds. That is a design decision nobody has
  made; it is not written down here as if it had been.
- **Whether the town's shell should be generated like the gauge's** (§8). Costed at "a real piece of
  work", not costed in hours.
- **Whether a pack that stores a credential needs an engine rule.** [An example from a private tool was taken out.] [An example from a private tool was taken out.] Nothing in the engine or the shared suite would stop a third world getting it wrong.

---

## The north star for this document — the owner, 2026-09-15

These teach the templates, but one day a template should come from one prompt
or one questionnaire.

**Where this document is going.** Today a new world is built by a person reading this file and making
a few hundred decisions in the right order. The destination is that a world is built from **one
prompt, or one answered questionnaire** — the questions carrying the decisions this file currently
explains.

Two rules follow from it, and they are what a session should check itself against:

1. **What a round of questions TEACHES belongs here. What the person ANSWERED does not.** [What the first questionnaire’s person answered stays with them.] What belongs here is the *shape* that produced it — that "do you want people
   in it?" is a question worth asking early, because the answer reorganises a whole chapter.
2. **Every decision this file explains in prose is a question somebody could be asked instead.** When a
   section is written or repaired, the useful question is not only "is this still true" but "what would
   we have to ASK to stop needing this paragraph." The questionnaire template
   (`docs/templates/questionnaire/`) is where those questions accumulate; the two rounds a playtester answered
   are its first evidence, and the comment box under every choice earned its keep in both rounds.

**A world will stay special-cased for a long time, and that is fine** — mini-games may go their own
way, and this one is a special case. The template is not a cage; it is what is left after a
special case is built and somebody asks which half of it was general.

---

## Before you fill the reader: your world gets a surface, not just content

*Added 2026-09-15, from a day that cost one. The full account is `docs/ARCH-LOG.md` A15 and
`docs/BEAUTIFY.md`, "The surface carries the screen".*

A new world arrives here and starts declaring content — quests, people, maps, documents. That is the
right order for everything **except how your documents look**, and this file has never said so.

**What you inherit whether you want it or not.** A pack ships **nine JavaScript files and no CSS**.
The shell owns every typeface, size, colour and margin in the reader. The blocks (`h · p · note ·
blank · kv · t · q · form · art · docs`) are shapes and they transfer honestly — a key/value pair is a
key/value pair in any world. **Their styling does not transfer: it is Meridian's civic-form voice**,
uppercase monospace labels and all, and today a second world has no way to decline it.

**So the first thing to know about your documents is this:** if your world's paperwork is a recipe
book, a ship's log, a sticker album or a court filing, **the reader will make it look like a permit
office**, and no amount of work on the *content* of a page will change that. Plan for it:

1. **Design your surface somewhere you control** — a page, a mock, anything — *before* deciding your
   documents are wrong. The same content laid out properly usually is not wrong.
2. **Judge the two questions separately.** *"Can the engine's reader draw this?"* is answered by
   rendering in the reader and is genuinely worth knowing. *"Would the person this is for want to open
   it?"* is **never** answered there.
3. **Set your content the way its own world sets it.** Dot leaders and tabular quantities for a recipe;
   a case number and a date stamp for a filing. The blocks allow far more than the default styling
   suggests, and the specific convention is what makes a surface belong to your world rather than to
   Meridian's.
4. **Read the decisions already taken before you draw.** A day was lost drawing on cream paper for a
   world whose owner had chosen night three days earlier. The register is faster than the argument.

**If your world needs its own paper**, say so early and loudly: the seam does not exist yet, it is
costed in A15 as one stylesheet scoped to the reader, and **you will be the first pack to meet this
wall on your first afternoon.** *(Built 2026-09-16 — §1½ above. This paragraph is kept as written
because the shape of the problem is the point: a wall you meet on your first afternoon is worth
saying out loud before you meet it.)*

**And the second half of that method, which took another day to name.** Designing the surface
somewhere you control is only half a technique. The other half is **porting it back through the
seam** — the [cooking world] recipe pages were designed as a page, and then expressed as `PAPER` + reader
blocks, and *that round trip is why the fifth attempt worked when four attempts at the drawing had
not*. Neither half works alone: design in the reader and you are designing a form; design outside it
and never port back and you have a picture nobody can open.

## How a thing gets drawn here

*Added 2026-09-17 on the owner's instruction — beautify should be everywhere. Everything
this project has learned about drawing lived in `docs/BEAUTIFY.md`, which is **Meridian's own**
register, full of Meridian's file names. A person building a second world reads THIS file and never
that one. These five are the ones that are true of any world, in the plainest words they fit into.*

**1 · A rectangle in the data is not a thing on the screen.**
When several drawings position themselves off one number and **nobody paints the number itself**,
every one of them is correct and the picture is wrong — and the fault is invisible in the code,
because each drawing reads right on its own. *Meridian declared two windows per facade, painted two
flat rectangles, and then hung a lit pane, a sugar skull and a stone ledge off the rect. All three
were in exactly the right place. There was no window. Four fixes argued about the size of the skull.*
**Grep who DRAWS a field before you tune anything that is placed by it.**

**2 · Grep every camera for a function's name before you believe the world has that fact.**
A height, a depth, a slope. `wellDepth` and `stairLift` returned the right answers for two versions
and only the 3D camera ever called them — so a stairwell was a flat floor with a chevron on it, and a
bridge was paint on the water. **The same rule as 1, with a number instead of a rect**, and it is the
fourth register entry on that one shape.

**3 · Draw a thing by the process that made it.** `.claude/skills/how-its-made` — load it before
drawing, modelling or texturing anything that was cooked, rolled, cut, cast, thrown, woven, welded,
printed, grown or assembled, and **always** when several of the same thing appear together. The rule
that fixes most of it: *variation enters at the step it actually entered, and nowhere earlier.* Six
slices of one roll are siblings, not strangers. And a made thing is made of made things — a carrot in
a roll was julienned, so it is not square.

**4 · Measure an accent against the ground it is painted on, not against the other accents.**
Doña Meche's shop emblem was 1.4 luma from the plaster it was painted on and was, in practice, not
there. A note in the map file defended the colour by comparing it to the other six emblems. **The
ground is what you can see it against.** Meridian's floor is 90 luma for an accent, 40 for two things
that must read as separate.

**5 · Render it and look, at 8×, before you tune anything.**
This one is embarrassing and it is the cheapest of the five. Four fixes to a sugar skull argued about
its size; one render at 8× said there was no window. If you are on the second attempt at a drawing
and somebody still says "off", **stop adjusting and take a picture of it.**

**And the one about people rather than pixels:** on the second attempt, say you cannot see the gap
and ask for a reference. *(Owner, 2026-09-16: it still did not look right, and he asked how something can be
made by someone who does not know what it looks like. Three versions went out called "better". Eight photographs fixed
in one pass what three passes of reasoning had not.)*
