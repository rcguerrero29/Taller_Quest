# Real dogs' proportions: the reference a body is shaped from

*Opened 2026-11-30 at the owner's confirmed goal of that day: real proportions are gathered and kept, so
shaping goes on from them and not from the last guess. Read this before a dog's or a cat's body is
shaped or a pose is built. Every line carries its tag from `docs/SOURCES.md`.*

The game's animals are toys on purpose: big heads, short legs. That stays. What this page is for is
the part of a body that is off **against its own kind**, the way the office dog's neck and every
dog's tail were until mq-v311 and mq-v312. A proportion is corrected toward the real one, and how far
it stops short of it is said here, with its number.

## How a real dog is measured

| Measure | What a breed standard says | Tag |
|---|---|---|
| Height | From the ground to the withers (the top of the shoulders) | `[WEB]` every standard below |
| Body length | From the point of the shoulder to the point of the rump; a little longer than the height for all four of our breeds | `[WEB]` Labrador (Canadian Kennel Club), Chihuahua (Chihuahua Club of America), Australian Shepherd |
| Legs | From the withers to the elbow is about the same as from the elbow to the ground: half the height is leg | `[WEB]` Labrador (Canadian Kennel Club) |
| Tail, its length | Let down, it reaches no lower than the hock (Labrador: "no longer than to the hock"); the beagle's is "short as compared with size of the hound", and one standard puts its last bone at the hock | `[WEB]` Labrador (The Kennel Club, United Kennel Club), Beagle (National Beagle Club, Continental Kennel Club) |
| Tail, its shape | Thick at its root and tapering to its tip (the Labrador's "otter" tail very thick at the root); the beagle's "with slight curve", carried up, not forward over the back; the chihuahua's "moderately long, carried sickle either up or out, or in a loop over the back" | `[WEB]` the same standards; Chihuahua Club of America |
| Tail, the bob | The Australian Shepherd's is straight, docked or naturally bobbed, no longer than four inches on a dog about twenty inches tall: a fifth of his height | `[WEB]` Australian Shepherd Health and Genetics Institute, on the American standard |
| Hind leg | Hip, knee (stifle), hock and paw: a thigh, a lower leg and a foot. Standing, the knee is at the line of the belly and the hock a quarter of the way up the leg | `[TRAINING]` anatomy, no page cited |
| Tail against body | No standard gives a number. Measured studies of purebred dogs leave tails out, because docking makes the data unreliable | `[WEB]` Sutter and others 2008, "Morphometrics within dog breeds are highly reproducible" |

## What that makes of our skeleton

Numbers are in the skeleton's own units (the beagle's; a breed's build scales them). Grep the
identifier, not the line.

| Measure | Real | Ours, before | Ours, now | Where | Tag |
|---|---|---|---|---|---|
| Tail's length, let down from its root | To the hock at most: 0.18 from a root 0.245 high to a hock 0.063 high | 0.27, half as long again as that | beagle 0.17, lab 0.18, chihuahua 0.19 | `tailLen` in `DOGBUILDS`; the joints `tail_2`, `tail_tip` in `SKELETONS.dog` | `[CODE]` |
| Tail's thickness at its root | No number; "thick at the root, tapering" | 0.43 of his trunk's depth | 0.21 of it (the lab 0.24, the chihuahua 0.16) | `DOGTAIL`, and the breed's factor in `dogMake` | `[CODE]` `[TRAINING]` for the target |
| Neck that shows, standing | About a third of the body's length, carried forward | beagle 0.10, lab 0.14, office dog 0.29 of the trunk | office dog 0.13 | `neck` in `DOGBUILDS` | `[CODE]` |
| Head's height against the back's | A real head is carried a little above the back | beagle and lab 1.30, office dog 1.49 | office dog 1.31 | the same | `[CODE]` |
| Hind leg's bones | Thigh, lower leg, foot | one middle joint | hip, knee, hock, paw | `knee_l`, `hock_l` in `SKELETONS.dog` | `[CODE]` |
| Head across against the trunk's length | About 0.4 | 0.61 to 0.80 | unchanged: a toy's head, on purpose | `head` in `DOGBUILDS` | `[CODE]` |
| Leg below the belly against height | About half | about a third | unchanged: a toy's legs, on purpose | `legs` in `DOGBUILDS` | `[CODE]` |

## Paws

*Added at mq-v313, when a lying dog's hind feet read as balls: the owner asked for paw anatomy to be
looked up and the pose built again from it.*

| What | A real dog | Tag |
|---|---|---|
| Toes and pads | Four toes on each foot that bear weight, a small pad under each (digital pads), and one large pad behind them in the middle (metacarpal on a fore foot, metatarsal on a hind foot) | `[WEB]` Dogster; Outward Hound; University of Illinois Extension |
| Fore against hind | A fore foot also has a dewclaw on the inside of the leg and a carpal pad higher up at the wrist that does not touch the ground; a hind foot usually has neither. Hind feet are built the same and are a little smaller | `[WEB]` the same; the English Springer Spaniel standard as quoted by National Purebred Dog Day |
| Shape from above | Oval. A "cat foot" is round and compact; a "hare foot" has its two middle toes longer. The beagle's are asked "close and firm" | `[WEB]` Dogster; National Beagle Club |
| How he stands on it | On his toes: his heel (the hock) does not touch the ground | `[WEB]` Colorado State University Extension 4-H guide |
| The hock's height | A fifth to a quarter of his height at the withers (the Dalmatian's standard gives 20 to 25%); the part below it stands upright, and is longer on a hind leg than on a fore leg | `[WEB]` FCI standards: Dalmatian, Lagotto; AKC Great Pyrenees |
| Thigh against lower leg | About the same length | `[WEB]` AKC Great Pyrenees standard |
| A paw's height | Low: about a third of the height his hock stands at | `[TRAINING]` no page cited |
| Lying down | Straight ("sphinx"): both hips under him, the hind legs folded beneath, ready to get up. Relaxed: rolled onto one hip, both hind legs out to one side. Either way a hind foot rests on the ground from hock to toes, its sole down or half turned, its toes ahead | `[WEB]` for the two lies (a training guide and a breed forum, through a search's summaries); `[TRAINING]` for how the foot rests |

| Measure | Real | Ours, before | Ours, now | Where | Tag |
|---|---|---|---|---|---|
| Paw's top against the hock's height (hind) | About a third | 1.11: the foot's lower bone was inside the paw | 0.93 | `DOGPAW.tall` | `[CODE]`, measured by the paw check |
| Paw's length against its width | Oval, a little longer than wide | 1.45, an egg | 1.32 | `DOGPAW.long`, `lead` | `[CODE]` |
| Toes | Four, the middle two ahead | none | four, the middle two ahead | `dogPawGeo` | `[CODE]` |
| Heel against toes, across | Narrower at the heel | the same | 0.64 | `DOGPAW.heel` | `[CODE]` |
| Hind paw against fore paw | A little smaller | the same | 0.92 | `DOGPAW.hind` | `[CODE]` |
| Lower leg against thigh | About the same | 0.56 | unchanged: a toy's legs, on purpose | `knee_l`, `hock_l` in `SKELETONS.dog` | `[CODE]` |

A paw is still tall for a real one (0.93 of the hock's height, where a third is real): the toy's legs
are short, and a paw a third as high would be a sliver at the size a dog is seen at.

## The spine

*Added at mq-v314, when the curl was found to be a skin laid on a curve of its own, with the joints
bunched inside it: the owner asked for a simulated skeleton, the same bones in every pose, so that a
back curving is the same bones moving and no bone changes its length.*

| What | A real dog | Tag |
|---|---|---|
| The bones of the back | Seven in the neck, thirteen that carry ribs, seven in the loin, three joined in the pelvis, then the tail's (about twenty, by breed and tail) | `[WEB]` Auburn University canine osteology; Physiopedia |
| Where a back bends | At the loin, which has no ribs and is built to flex; the ribbed part moves little | `[WEB]` iHeartDogs on the spine; ShowSight; the ribs as the reason is `[TRAINING]` |
| Which way | The loin bends up and down freely, and sideways very little. A dog curls by rounding his back while lying on his side, so his belly faces the inside of the curl | `[WEB]` Physiopedia for the loin; how a dog curls is `[TRAINING]` |
| What hangs from it | The hind legs from a pelvis at the rear; the fore legs from a shoulder blade that lies on the side of the ribs, the elbow at the chest's lower line | `[OWNER]` an illustration of real skeletons studied in the session, kept out of the repository |
| The trunk's widths | The ribcage is the bulk of it; the loin and the pelvis are narrower | `[OWNER]` the same illustration |

| Measure | Real | Ours, before | Ours, now | Where | Tag |
|---|---|---|---|---|---|
| Bones from hips to head | 27, bending mostly at the loin and the neck | two straight trunk bones and one for the neck | 8, the same in every pose: 2 loin, 3 ribs, 3 on to the head | `dogSpineChain`, `DOGSPINEBONES`, `DOGSPINELOIN` | `[CODE]` |
| Tail's bones | About twenty | two and a tip | 5 in every pose | `dogTailChain` | `[CODE]` |
| Where the back bends, curled | At the loin | evenly, on a curve the joints did not follow | 54 degrees over the loin, 20 along the ribs, 92 more on to the head | `DOGCURLBONES` | `[CODE]`, measured by the spine check |
| Chest's middle to head's middle, against the back | A neck is short on a stocky dog | beagle 0.94, lab 1.10, office dog 0.94, chihuahua 1.27 | unchanged: most of it lies inside the chest and the head | `neck`, `head` in `SKELETONS.dog` | `[CODE]` |
| Neck that shows, standing, against the back | | beagle 0.08, lab 0.11, office dog 0.11, chihuahua 0.35 | unchanged | the same | `[CODE]`, measured 2026-12-01 |

**The neck, for whoever shapes a lying or curled body next.** The way from the chest's middle to the
head's middle is about as long as the whole back. Standing, the chest and the head cover nearly all
of it. Laid out flat as a thin tube it reads as a long neck: the closed ring did that. Curled, no
more neck shows than shows standing; the chest and the head keep their size round it.

The curl on these bones (`DOGCURLBONES`) is held ready and no dog picks it yet: the body is not
shaped on it. The cat has the same bones; its own bends are not set (a cat curls tighter and carries
a longer tail, `[TRAINING]`).

## What is still owed to a real dog

- **A tail is curved, not two straight lengths.** Ours is two straight parts and a tip; a real tail
  bends along its whole length, and a straight one reads as broken. It needs more joints, or one skin
  on a curve as the curled ring's tail already is, and then its own poses and movements (the owner's
  word of 2026-11-30; a goal of its own, later). `[OWNER]`
- **The fore leg has one middle joint** (named `wrist`), where a dog has a shoulder blade, an upper
  arm, an elbow and a wrist. The hind leg got its bones first because sitting, lying and the curl
  fold it. `[CODE]`
- **The cat** takes the dog's hind bones and its own build (`CATBUILDS`); its proportions have not
  been set beside a real cat's here. `[CODE]`

## Sources

- Labrador Retriever: The Kennel Club, <https://thekennelclub.org.uk/breed-standards/gundog/retriever-labrador>; United Kennel Club, <https://www.ukcdogs.com/docs/breeds/labrador-retriever.pdf>; Canadian Kennel Club, <https://ckc.ca/CanadianKennelClub/media/Breed-Standards/Group%201/Retriever-Labrador.pdf>
- Beagle: National Beagle Club, <https://nationalbeagleclub.org/Standard>; Continental Kennel Club, <https://ckcusa.com/breeds/beagle/>; The Kennel Club, <https://thekennelclub.org.uk/breed-standards/hound/beagle>
- Chihuahua: Chihuahua Club of America, <https://www.chihuahuaclubofamerica.org/thechihuahua/breedstandard>
- Australian Shepherd: The Kennel Club, <https://www.thekennelclub.org.uk/breed-standards/pastoral/australian-shepherd>; Australian Shepherd Health and Genetics Institute on tails, <https://ashgi.org/?p=5084>
- Measured dogs: Sutter and others, 2008, <https://pmc.ncbi.nlm.nih.gov/articles/PMC2748280>
- The spine: Auburn University canine osteology, <https://canineosteology.vetmed.auburn.edu/Vertebral_column/Vertebrae.html>; Physiopedia, <https://physio-pedia.com/Anatomy_of_the_Canine_Spine>; ShowSight, <https://showsightmagazine.com/a-closer-look-at-the-canine-spine/>; iHeartDogs, <https://iheartdogs.com/dog-spine-anatomy-function/>
- Paws: Dogster, <https://www.dogster.com/lifestyle/dog-paw-anatomy/>; Outward Hound, <https://outwardhound.com/furtropolis/dogs/dog-paw-anatomy>; University of Illinois Extension, <https://web.extension.illinois.edu/dogs/parts.cfm?slide=15>; National Purebred Dog Day on fore and hind feet, <https://nationalpurebreddogday.com/?p=52968>; Colorado State University Extension 4-H leader guide, <https://co4h.colostate.edu/wp-content/uploads/sites/27/2026/04/15.2-Leader-Guide-Anatomy-and-Physiology-.docx>
- The hock and the leg's bones: FCI Dalmatian, <https://www.fci.be/Nomenclature/Standards/153g06-en.pdf>; FCI Lagotto, <https://www.fci.be/Nomenclature/Standards/298g08-en.pdf>; AKC Great Pyrenees as quoted, <https://impyrial.com/akc-breed-standard/>
- Lying down: a training guide on the two lies, <https://spiritdogtraining.com/teach-your-dog-to-roll-over/>; a breed forum on the straight lie, <https://www.germanshepherds.com/threads/sphinx-down.147256/>

Read on 2026-11-30 through a search's summaries, not page by page: before a number here is leaned on
hard, open its standard.
