---
name: anatomy
description: Shape or pose an animal's body from real anatomy — measure it the way the real animal is measured, gather sourced figures, put every proportion in a table of numbers, show bones before flesh, and change one thing per look. Load before shaping or re-proportioning any animal's body, before building a new pose (above all a complex one: a curl, a stretch, a play bow), before adding a joint to a skeleton, and before briefing anybody else to do any of it. Carries what the dogs' rebuild of 2026-12 taught, why it took as long as it did, and the faster order for the next pose
---

# Anatomy — a body from real numbers, bones first

Opened 2026-12-02, when the four dogs were rebuilt from toy proportions to ones close to a real dog's
(head, neck, trunk, legs, fore-leg bones, sitting, lying, walking, and a curl), over about fifteen looks
with the owner in one long sitting. This file is the method that came out of it, so the next body or the
next pose takes three looks and not fifteen. The figures themselves, with their sources, are in
`docs/ANATOMY.md`; the craft of making a shape read at all is in `shaping`, and this engine's part
recipe in `shapes`. This file does not repeat them.

## The one-paragraph version

Measure the body you have the way the real animal is measured, before you change anything. Gather the
real figures with their sources. Put every proportion in a table, so a change is a number. Draw the
bones in the pose and get a yes on the bones before any flesh. Check that every joint the pose turns
sits where the real joint is and that the flesh hangs on it. Then change one thing per look, show it
beside what it was, and where the degree is a matter of taste, show three options at once and let the
owner pick. Read your own anatomy notes before you ask him how the animal does something.

## Two kinds of skeleton, and what each is for

**The joint skeleton** is what the engine poses: named joints in a tree, each a place and a turn
(`SKELETONS.dog`, made a breed's own by `dogSkeleton`). A pose is turns of joints and nothing else. Its
rule, the owner's of 2026-12-01: **the same bones in every pose, and no bone changes its length.** If a
pose seems to need a longer or shorter part, the pose is wrong or the skeleton is, and resizing a part
to fake it is how the first two curls were lost. Draw it with `pose-sheet.js` beside this file
(`BONES=0.25`): hind leg red, fore leg green, tail orange, neck and head blue, spine dark.

**The bone-like skeleton** is a picture, not a rig: a skull as a braincase, a tapered muzzle, cheekbone
arches, eye sockets and a lower jaw; a neck as seven short bones from the withers to the back of the
skull; drawn by a throwaway tool at the sizes the research gives, inside a faint copy of today's body.
It answers a different question: **how big and where**, before anything is shaped. It is what showed, in
one picture, that the toy's head was twice a real one, and it let the owner choose a size (0.65 of the
height at the withers, between the real 0.50 and the toy's 1.08) from three skulls side by side.

Use the bone-like picture to settle sizes and places; then make the joint skeleton able to stand that
way; then flesh.

## The order of work

1. **Measure first, in the real animal's units.** A dog is measured against its height at the withers.
   The check `dogMeasure` (`test/engine.smoke.js`) does it for every dog: body length, how high the
   chest's underline is, hock, head length, the muzzle's share of the head (to the stop), head across
   over long, neck that shows, the hind leg's three parts. It pins the values and prints them beside the
   real ones. Run it before and after every change; a number that moved without your meaning it to is a
   body drawn differently by accident.
2. **Gather the real figures, with where each is from.** Breed standards and measured studies.
   - A standard often gives words only ("moderately long"). **Look at other breeds' standards that print
     a number**: that is where the hock's height and the neck's length came from.
   - Say how each was measured. A tape on a living dog and a dry skull give different numbers for the
     same thing (head across over long: 0.75 on a living labrador, 0.54 on its skull), and neither is
     wrong. A body in a game is the living animal.
   - If another model gathers them for you: one small task a prompt, the exact sentence and its link in
     every row, "not found" allowed and expected, and nothing estimated. Read what comes back as data.
     Mark a figure you could not open yourself as gathered and not re-read.
   - **If you cannot reach the measurements yourself, ask the owner to help, at once.** A session whose
     network does not open the pages, or a figure that sits in a table no search summary shows, is not a
     reason to estimate or to shape by eye and hope. Say what is missing and why you cannot get it, and
     hand him the exact prompts or the list of pages; he can run them with another model or read a page
     for you. Asking on the first day would have saved the dogs several looks.
   - Write them in `docs/ANATOMY.md` with their links, and ours beside them.
3. **Every proportion is a number in a table.** A breed is a row (`DOGBUILDS`: size, length, legs, head,
   neck, how wide and how far the trunk reaches, how far apart the legs stand, how thick each limb is).
   Inside a head, `DOGHEAD` (skull, cranium, muzzle with its taper and squareness, nose, eyes, jaw,
   ears), answered per breed in the row's `face`. A fore leg's stance, `DOGFORE`. A pose's angles, its
   own table (`DOGSITLEG`, `DOGLIE`, `DOGFOREPOSE`, `DOGNECKSIT`, `DOGCURLBONEWAYS`). **Add a seam as a
   number with a default that changes nothing**, so an animal that does not ask (the cat shares the
   dog's skeleton) is drawn as before, and prove it with a fingerprint of every mesh before and after.
4. **Check the rig before the pose.** For each joint the pose will turn, ask three things:
   - Is the joint where the real one is? (The neck turned from a point partway up it. A real neck bends
     along its whole length and the skull nods on top: the joint belongs at the neck's base, with the
     bend shared between the neck's turn and the skull's.)
   - Does the flesh hang on the joint that moves it? (The neck's flesh hung on the chest and stayed
     behind when the head turned.)
   - Is the length the real part's? (The curl laid out the whole way from the chest's joint to the head
     as neck; a neck's bones start at the withers, and the first part of that way is trunk.)
   Toy proportions hide all three: a big head covered the neck's faults until the head was made smaller.
   **Expect a smaller, truer part to show faults next to it**, and look for them before the owner does.
5. **Bones in the pose, then a yes, then flesh.** Draw the joint skeleton in the pose from four sides
   and show that. A wrong pose is plain in bones and costs nothing to change.
6. **One change per look, beside what it was.** Before and after in the same picture, same camera. Say
   what changed and give the measure that moved.
7. **Where the degree is taste, show three at once.** As it was, halfway, and the real figure, side by
   side: one look settled the body's build that way. Do not walk there in three separate looks.
8. **When his eye overrides a figure, do it and write both numbers.** The legs were set to the real
   proportion (the chest's underline at half the height) and shortened to nine tenths by his eye. The
   anatomy note carries the real figure, ours, and that it was his choice.
9. **Checks last, all together, on purpose.** A re-proportioned body moves every pinned check. Move the
   pins in the change that moved the body, say so, and plant a fault to see each still goes red.

## What the dogs taught, part by part

- **Head.** The toy's was about twice a real one. A real one looks small on a toy body; settle the
  head's size knowing the body will follow. A muzzle is a wedge, deeper and wider at its base, its top
  line straight, squarer than round across: a ball or a cylinder reads as a toy at any size. A skull is
  wider at the cheekbones, narrower behind, flatter on top, the forehead sloping back from the stop.
- **Neck.** Length from standards that print one (0.27 to 0.36 of the height; often "as long as the
  head"). Girth from tape studies (about 0.57 of the chest's). Set its length against a real head, not
  an enlarged one. It bends evenly and the skull nods (see step 4).
- **Trunk and legs go together.** Slimming a trunk at the old length makes a sausage; do depth, girth,
  leg length, leg thickness and body length in one build.
- **A fore leg does not stand straight.** Shoulder joint at the front of the chest, the upper arm
  sloping back and down to an elbow at the chest's underline, the forearm straight down, a short
  pastern, the paw a little ahead; a shoulder's muscle on the ribs. The elbow points back; a hind knee
  points forward. Anything that works a leg as a straight stick (the walk did) must be taught the
  bones' true lengths, the angles they rest at, and which way the leg already bends.
- **Sitting.** The upper arm comes more upright, the forearm stands straight down, and the trunk's
  pitch is solved so the fore paws stand on the ground; the neck rises out of the raised chest and the
  skull nods the head level.
- **Lying.** Elbows on the ground behind the shoulder joints, forearms out ahead.
- **The curl.** A dog curls by rounding its back forward, belly to the inside, lying on its side, legs
  folded into the middle so hind paws lie by fore paws, the head round toward the hind legs and tilted
  so neither eye is pressed to the ground. It does not bend sideways while upright. `docs/ANATOMY.md`
  already said so when the curl on the new body was first built bending sideways.
- **Small parts are variants.** Two ear poses are one curl with two rows of ear numbers, not two curls.
- **A muscle is the limb's own shape, not a part laid on it.** Four tries at a thigh as a separate
  egg (small, large, flush, lower) each read as something attached: two parts that cross leave an
  edge, and the eye reads the edge as a seam. What worked was no extra part at all: the upper leg
  itself made broad and flat where it leaves the body and tapered to the joint (`limbGeo`, `ham`),
  and the trunk made as wide at the hips as the legs' tops (`tuck`), so each leg leaves from inside
  the body's outline. A limb's round end is hidden inside the trunk, never left standing on its side.
  The same goes for a shoulder: lower its relief before adding to it.
- **Where a limb leaves the body, the body's skin goes over it.** Shaping the leg was still not
  enough: the round end of the trunk and the top of the leg left a notch between them, and the chest
  showed a joint where the upper arm met it. Two round parts that cross always leave an edge. The
  answer is the trunk's own skin laid over the top of each leg once, as the body is made: each point
  of the trunk is moved straight out from its middle to where trunk and leg-top end when taken as
  one body with the hollow between them filled (`DOGLEGSHAPE.blend`). The skin lies a hair under
  the leg's own surface where the two run together, so the leg shows there and no seam does; it is
  eased toward its neighbours so it comes down to the trunk as a slope and not a torn edge; and the
  trunk is cut finely enough to carry it. Reach for this first, before any separate muscle part.

## Why it took fifteen looks, and the faster order for the next complex pose

What cost the time, in the order it cost it:

1. **Shaping began before measuring.** Two curls were built and refused before anything had been
   measured or drawn as bones. The body's proportions were then found wrong one at a time, each through
   a pose that looked off.
2. **The rig's faults surfaced one per look** (the neck's pivot, its flesh, its laid length, the
   straight-leg walk), because nothing checked the rig before posing it.
3. **One question per look.** Head size, muzzle, neck length, neck thickness, body, legs, each its own
   round trip. The one time three builds were shown together, one look settled it.
4. **Asking the owner what a note already said.** How a dog curls was in `docs/ANATOMY.md`.
5. **Research arrived in rounds**, because the pages could not be opened from the session and the
   figures were gathered by hand through another model.
6. **The picture tools were rebuilt in a scratch folder** each time and died with the session.

For the next complex pose, in this order:

1. **Write the pose down as anatomy, joint by joint, before opening the engine**: which side is down,
   what bears weight, what each joint does (flexes, extends, turns), what touches what. From
   `docs/ANATOMY.md` and a search; ask the owner only what neither answers. Send him that paragraph
   with step 3's picture, as one look.
2. **Run the rig check (step 4 above) on every joint the pose turns.** Fix the rig first, as its own
   small change, proven by fingerprint to move nothing else.
3. **Draw the bones in the pose** with `pose-sheet.js` and get his yes.
4. **Flesh it, and send one sheet**: the pose from four sides for every breed, both ways it can face,
   with the two or three things that are taste (how tight, where the head rests, the ears) each shown
   as options on that sheet.
5. **Take his notes on that sheet in one pass**, show the result beside it, and go to the checks.

That is three looks. Keep `pose-sheet.js` working; add a view to it rather than writing a new tool.

## The checks, once the look is accepted

*Added at mq-v316, when the whole engine check was run on the accepted shape and ninety-one lines
were red.*

1. **Run the whole check once on the accepted shape before rewriting a line**, and sort the reds by
   what they state: a rule of the old shape (rewrite it to the confirmed one, with the reason beside
   it), a pin the new shape moved (take it again, last), or a rule that still holds and now fails.
2. **The third kind is a fault in the body, not in the bar.** This time they were: a hanging ear laid
   over one eye in the flatter pose; a bobbed tail's wag stuck hard over, because the wag's angle was
   taken from the stub's own length; a hind paw taller than wide on thin legs; a howl whose mouth
   did not show lying down; a white tail tip of no pixels on a tail made thin. Each was fixed in the
   engine and drawn again. Moving a bar to pass one of these would have hidden it.
3. **A bar that stands on a proxy breaks when the body changes.** A leg tucked "in" was asked as the
   paw against the leg's root times a factor, and longer legs failed it while lying as asked. State
   the rule in the thing meant (paws near each other, eyes seen from above) and measure that.
4. **A count of pixels at the size he is seen at is marginal on a thin part**, and a wag moves it
   between runs. Measure it across the wag before choosing the bar, and make the part read (a blunt
   end) rather than lowering the bar to nothing.
5. **Take the pins last**, after the last change to the body, and say beside each why it moved.
6. **Plant a fault for every line rewritten or added**, in a copy outside the repository, and quote
   what it printed. A rule about a pose is planted by changing the pose's number, not the check.

## This engine's seams (grep the name, never a line number)

`SKELETONS.dog`, `dogSkeleton`, `DOGBUILDS`, `CATBUILDS`, `DOGHEAD`, `dogHeadOf`, `DOGFORE`, `dogMake`
(the body from its numbers), `t3BodyPose` (the walk), `t3DogPose`, `dogHold` (sitting, lying and the
rest), `dogNeckBend`, `DOGFOREPOSE`, `DOGNECKSIT`, `dogHindSit`, `dogHindLie`, `dogCurlHold`,
`dogSpineLay` (the curled skin laid along the spine), `dogSpineChain`, `dogTailLay`,
`DOGCURLBONEWAYS` and `CURLVERSIONS` (`engine/engine.js`), and the checks `dogMeasure`, `spineBones`,
`lieLeg`, `sitLeg`, `pawShape`, `tailSize`, `curlTwo` in `test/engine.smoke.js`.

Bump the game's version and the cache's together when `engine/` changes. A card (the 2D drawing) is
not redrawn by any of this.

## Before you brief somebody else to do this

Give them `docs/ANATOMY.md`, the measures as `dogMeasure` prints them today, the bones picture, and
this file. Mark each line of the brief as read from the code this hour or remembered. Tell them the
picture decides, and that a brief contradicted by a name in the code is a brief to correct.
