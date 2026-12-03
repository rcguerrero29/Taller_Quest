# Real dogs' proportions: the reference a body is shaped from

*Opened 2026-11-30 at the owner's confirmed goal of that day: real proportions are gathered and kept, so
shaping goes on from them and not from the last guess. Read this before a dog's or a cat's body is
shaped or a pose is built. Every line carries its tag from `docs/SOURCES.md`.*

The game's animals were built as toys: big heads, short legs. **From 2026-12-02 the owner's confirmed
plan is dogs close to real ones, their cuteness kept**, in stages: the head first, then the legs and
the chest's depth, then the body's length, each stage a change of numbers and shown to him before it
ships; the cat after. Until a stage lands, the last section of this page says how far each measure
stands off a real dog's, with its number. A row further down that says "a toy's, on purpose" was true
when it was written and is that stage's work now. `[OWNER]`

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
- **The hind leg's parts are the skeleton's old shares** (41 / 23 / 35 where a real dog's are about
  36 / 34 / 30); the fore leg got its shoulder joint, elbow and wrist at mq-v316. `[CODE]`
- **Curled, the way from his chest to his head is shorter than standing** (0.65 to 0.82 of it by
  breed, counted by the spine check and not asked): the head is laid down by the curl's own numbers,
  and the neck's skin is laid at its bones' length from the withers. His back keeps its length in
  both curls (within 1%, asked). `[CODE]`
- **Fur is not a setting of its own yet.** A coat's length is part of a build's thickness today; fur
  that is thin and shaggy at the chest and neck, the back of the legs and the rump, apart from the
  build, is a goal for later (the owner's word of 2026-12-03). `[OWNER]`
- **Seen and not fixed at mq-v316:** a chihuahua's ears laid flat read as hoops from a low camera;
  a collar's edge is ragged on a curled trunk; the office dog's coat shows a pale square on his
  side; the trunk's finer skin (about 3,000 triangles a dog, where 800 were) has not been timed on
  a phone. `[CODE]`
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

## Measured dogs, and ours beside them

*Added at mq-v315, the stage before the first: the owner asked for dogs shaped from real research and
numbers, and for bodies made of primitives driven by numbers, so that a stage changes numbers and
nothing is built three times.*

**How these figures were gathered, and what that is worth.** They were collected from the pages linked
below into a sheet kept outside this repository. The session that wrote this section could not open
those pages itself (its network does not reach them), so every figure here is `[WEB]` by its link and
**has not been re-read by the session**; a search's summaries confirmed that the two studies exist and
how they measured, and no more. Check a figure against its page before a stage leans on it alone.

A real dog, his height at the withers as 1 unless the row says otherwise:

| Measure | Figure | How it was measured | Source |
|---|---|---|---|
| Head's length | Beagle 0.50: 23.3 cm on dogs 46.5 cm tall (the two parents' mean) | A tape on the living dog, between landmarks felt through the skin; which landmarks for the head could not be read. A large-bodied line, about 21 kg | `[WEB]` Helmsmüller and others 2013, "Ontogenetic allometry of the Beagle", https://pmc.ncbi.nlm.nih.gov/articles/PMC4124762/ |
| Head's length, bone alone | Labrador: one adult male's dry skull 24.2 cm; against the 56 to 57 cm his standard gives a male, about 0.42 | A skull in a collection, and another dog's height: two sources put together here, so a guide only | `[WEB]` http://skullbase.info/skulls/dogs/labrador_retriever.php ; https://www.fci.be/Nomenclature/Standards/122g08-en.pdf |
| Muzzle against the rest of the head | Muzzle over cranium: beagle 0.562, labrador 0.582, chihuahua 0.348, Australian Shepherd 0.590. As a share of the whole head: 0.36, 0.37, 0.26, 0.37 | A soft tape on living dogs: nose tip to the stop, over the stop to the back of the skull, along the head | `[WEB]` "That brachycephalic look", its table of breeds, https://pmc.ncbi.nlm.nih.gov/articles/PMC10936394/ |
| The same, by the standards | Beagle: the head divided by the stop as equally as possible (0.50). Labrador: skull and muzzle about the same length. Australian Shepherd: the muzzle as long as the back skull or a little shorter | A judge's eye, in a straight line | `[WEB]` https://www.fci.be/Nomenclature/Standards/161g06-en.pdf ; https://images.akc.org/pdf/breeds/standards/LabradorRetriever.pdf ; https://australianshepherds.org/finding-an-aussie/breed-standard/ |
| Head across over long, the living head | Beagle 0.66, labrador 0.75, chihuahua 0.67, Australian Shepherd 0.49 | On photographs of living dogs from above, across the widest part of the head, fur and flesh included | `[WEB]` the same table, https://pmc.ncbi.nlm.nih.gov/articles/PMC10936394/ |
| Head across over long, the skull | Labrador 0.54 (0.49 to 0.62, ten skulls). By kind of skull on CT scans: short 0.76 (11.4 cm long, 8.6 across), medium 0.56 (15.0, 8.4), long 0.49 (18.0, 8.8) | Dry skulls; CT scans of 50 dogs | `[WEB]` https://www.researchgate.net/publication/292989082_Skull_morphology_of_the_domestic_dog_in_relation_to_cephalic_index ; https://pmc.ncbi.nlm.nih.gov/articles/PMC10812588/ |
| Face against the whole skull | Short-skulled 0.33, medium 0.44, long 0.47 | The same CT scans: face length over the skull's length | `[WEB]` https://pmc.ncbi.nlm.nih.gov/articles/PMC10812588/ |
| The eye's socket | About 2.8 to 3.0 cm across in all three kinds of skull: a small dog's eyes are large for its head | The same CT scans | `[WEB]` the same |
| Chest's underline (the elbow) | Half the height: beagle, labrador | A standard's wording | `[WEB]` https://www.fci.be/Nomenclature/Standards/161g06-en.pdf ; https://images.akc.org/pdf/breeds/standards/LabradorRetriever.pdf |
| Body's length | Beagle's trunk 0.98 to 1.01 (45.6 and 47.0 cm on the two parents). Labrador: as long as tall or a little longer. Chihuahua and Australian Shepherd: a little longer than tall | The tape for the beagle; the standards for the rest | `[WEB]` https://pmc.ncbi.nlm.nih.gov/articles/PMC4124762/ ; the standards above; https://images.akc.org/pdf/breeds/standards/Chihuahua.pdf |
| Hind leg's parts | Thigh 36, lower leg 34, foot 30 of the leg (beagle, a year old) | The tape | `[WEB]` https://pmc.ncbi.nlm.nih.gov/articles/PMC4124762/ |
| Fore leg's parts | Shoulder blade 28, upper arm 25, forearm 27, foot 20 of the leg (beagle); shoulder blade and upper arm the same length (labrador, Australian Shepherd) | The tape; the standards | `[WEB]` the same; https://www.fci.be/Nomenclature/Standards/342g01-en.pdf |
| Chest's girth | Beagle 1.44: 66.8 cm round on dogs 46.5 cm tall | The tape | `[WEB]` https://pmc.ncbi.nlm.nih.gov/articles/PMC4124762/ |
| Neck's length | **No number in any of the twelve standards read, nor in a study**: wording only | | Settled by eye with the owner, under his rule that no more neck shows curled than standing `[OWNER]` |
| Not found at all | The head's height; the muzzle's depth and width; a tail's length as a number; leg lengths in centimetres; anything measured of a chihuahua's body; the cat | | |

Ours, as mq-v315 draws them (the same dogs as before it, measured whole for the first time by the check
`dogMeasure` in `test/engine.smoke.js`, which pins these and prints them beside the real ones on every
run). `[CODE]`

| Measure | Real | Beagle | Labrador | Chihuahua | Office dog | The stage that closes it |
|---|---|---|---|---|---|---|
| Head's length | 0.50 (beagle) | 1.08 | 1.00 | 1.12 | 1.01 | One |
| Muzzle's share of his head | 0.36 to 0.50; the chihuahua 0.26 | 0.25 | 0.25 | 0.15 | 0.23 | One |
| Head across over long | 0.49 to 0.75 by breed | 0.76 | 0.76 | 0.85 | 0.78 | One |
| Top of his head | no figure | 1.72 | 1.68 | 2.04 | 1.70 | One |
| Neck that shows, of his back | no figure | 0.03 | 0.08 | 0.24 | 0.07 | One, by eye |
| Chest's underline | 0.50 | 0.31 | 0.28 | 0.35 | 0.27 | Two |
| Hock | 0.20 to 0.25 | 0.20 | 0.20 | 0.20 | 0.19 | Two |
| Thigh, lower leg, foot | 36 / 34 / 30 | 42 / 23 / 35 | 42 / 23 / 35 | 41 / 23 / 35 | 42 / 23 / 35 | Two |
| Body's length | 1 or a little over | 1.23 | 1.11 | 1.19 | 1.27 | Three |

**Where the numbers live.** A breed's build is its row in `DOGBUILDS` (size, length, legs, head, neck,
chest and the rest). From mq-v315 every size and place inside a head is one table, `DOGHEAD`, in head
radii; a breed answers for any of them under the same names in its row's `face`, and `dogHeadOf` gives
a build's head with all of it settled, which is what a body is made from. The leg's bones are the
skeleton's own numbers (`SKELETONS.dog`). A stage changes those numbers, the check's pins move with it
on purpose, and this table is brought up to date in the same change. `[CODE]`

## The dogs rebuilt from these figures (mq-v316)

*Added at mq-v316, when the head, the neck, the trunk, the legs, the fore leg's bones and the curl
were rebuilt in one sitting with the owner, each shown to him before the next. The method is the
skill `anatomy` (`.claude/skills/anatomy/SKILL.md`); this section is the figures.*

More gathered figures, as before collected from the linked pages and **not re-read by the session**:

| Measure | Figure | Source |
|---|---|---|
| Neck's length against the head's | As long as the head: Volpino Italiano, Bolognese, Cirneco dell'Etna, Italian Greyhound, Toy Fox Terrier. Two thirds of it or more: Bracco Italiano. Four fifths at most: Maremma. 0.65 of it: Hellenic Hound | `[WEB]` https://www.fci.be/nomenclature/Standards/195g05-en.pdf ; https://www.fci.be/Nomenclature/Standards/196g09-en.pdf ; https://www.fci.be/nomenclature/Standards/199g05-en.pdf ; https://www.fci.be/Nomenclature/Standards/200g10-en.pdf ; https://images.akc.org/pdf/breeds/standards/ToyFoxTerrier.pdf ; https://chosenbyhunters.com/about-bracco-italiano/ (a copy of the standard) ; https://dogsaustralia.org.au/members/breeds/breed-standards/Maremma-Sheepdog ; https://fci.be/Nomenclature/Standards/214g06-en.pdf |
| Neck's length against the height | Cane Corso: 0.36 (as long as his head), and a third in another standard's copy | `[WEB]` https://www.cckc.ng/page/cc-breed-standard and https://www.phoghavencanecorso.com/akc-standard (both copies of a standard, not the body that wrote it) |
| Head's length against the height, by standard | 0.36 to 0.44 for the medium and large breeds that print it (Cane Corso, Neapolitan Mastiff, Bracco, Spinone, Maremma, Bergamasco, Komondor, Hellenic Hound); the Maltese 0.545, a toy breed's head being bigger for its size | `[WEB]` the standards above; http://www.fci.be/nomenclature/standards/202g07-en.pdf ; https://www.fci.be/nomenclature/Standards/165g07-en.pdf ; http://www.fci.be/nomenclature/Standards/197g02-en.pdf ; http://www.fci.be/nomenclature/Standards/194g01-en.pdf ; https://images.akc.org/pdf/breeds/standards/Komondor.pdf ; https://www.fci.be/nomenclature/Standards/065g09-en.pdf |
| So a neck, against the height | **0.27 to 0.36** | worked from the two rows above `[CODE]` for the sum |
| Neck's girth against the chest's | **0.565**: 35.7 and 36.1 cm at the middle of the neck, 63.0 and 64.2 cm just behind the fore legs, two observers, 15 and 16 dogs | `[WEB]` https://pmc.ncbi.nlm.nih.gov/articles/PMC11949135/ |
| How a neck bends | Each joint from the second bone to the seventh bends about as far as the next (bodies studied after death); the skull nods up to about 30 degrees on the first bone | `[WEB]` https://www.pubmed.gov/21770978/ ; https://frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2021.709967/text (through a search's summaries) |

Ours now, measured by `dogMeasure` and by the same reading of the neck (the withers' height as 1), taken again after the look was accepted:

| Measure | Real | Beagle | Labrador | Chihuahua | Office dog | Said |
|---|---|---|---|---|---|---|
| Head's length | 0.50 (beagle, measured) | 0.71 | 0.68 | 0.80 | 0.65 | The owner's choice: 0.65 for the beagle, shown beside 0.50 and 0.80; it rose as the legs were shortened and he stood lower |
| Muzzle's share of his head | 0.36 to 0.50; chihuahua 0.26 | 0.33 | 0.35 | 0.23 | 0.34 | Shortened by his eye; it is a wedge now, not a ball |
| Head across over long | 0.49 to 0.75 by breed | 0.70 | 0.78 | 0.76 | 0.64 | |
| Neck's length | 0.27 to 0.36 | 0.23 | 0.23 | 0.26 | 0.23 | Shortened twice by his eye; now a little under the range |
| Neck's girth over the chest's | 0.565 | 0.61 | 0.62 | 0.61 | 0.59 | Thinned by his eye toward the measured figure; still a little thicker, under a head larger than real |
| Chest's underline | 0.50 | 0.44 | 0.43 | 0.49 | 0.38 | Set at the real figure, then the legs shortened to nine tenths by his eye |
| Chest's girth | 1.44 (beagle, measured) | 1.79 | 1.81 | 1.70 | 1.97 | Was 2.20 for the beagle; taken round the trunk's skin, which now runs out over the tops of the legs |
| Body's length | 1 or a little over | 1.08 | 1.14 | 1.19 | 1.13 | Was 1.11 to 1.27 |
| Hock | 0.20 to 0.25 | 0.22 | 0.22 | 0.23 | 0.21 | |
| Thigh, lower leg, foot | 36 / 34 / 30 | 41 / 23 / 35 | 42 / 23 / 35 | 41 / 23 / 36 | 42 / 23 / 35 | Not yet touched: the hind leg's parts are the skeleton's old shares |

What was built, and where its numbers are (grep the name):

- **Head:** a skull that is not a ball and a muzzle that is a wedge (`DOGHEAD.cranium`, `DOGHEAD.muzzle`
  with `shaft`, `taper`, `square`), per breed in its row's `face`.
- **Neck:** tapered (`neckTaper`), carried further ahead (`neckOut`), turning from its base with its
  bend shared with the skull (`neckBase`, `dogNeckBend`); the collar closer and lower (`collarFit`,
  `collarDrop`).
- **Trunk and legs:** `thick`, `wide`, `over`, `stance`, `legs`, `length` in each row.
- **Fore leg:** a shoulder joint, an elbow, a wrist and a paw (`SKELETONS.dog`; the middle joint was
  named a wrist until now), standing as a dog's does for a row that asks (`fore`, `DOGFORE`), with a
  shoulder's muscle; the walk works a leg that stands bent (`t3BodyPose`); sitting and lying seat it
  (`DOGFOREPOSE`, `DOGNECKSIT`).
- **One skin over the legs' tops:** the trunk's skin is laid once, as the body is made, over the top
  of each leg with the hollow between them filled, a breast between the fore legs and the upper
  arm's line kept (`DOGLEGSHAPE.blend`, `breast`, `arm`); the rump is as wide as the thighs' tops
  (`tuck`), and no muscle is a part of its own. The method and what was tried and dropped are in
  the skill.
- **Paws and tail:** a paw is lower than it is wide (`DOGPAWREAL`, `PAWLOW`); a tail tapers by its
  build's own four numbers (`tailShape`: the beagle's ends blunt so its white tip shows at the size
  he is seen at), and a tail shorter than whole wags by the angle the whole one would (`tailLen`).
- **The howl:** the jaw drops far enough that the mouth's dark shows lying down too (`DOGJAW`).
- **The curl:** rounded forward, on his side, legs folded into the middle, the head tilted so both eyes
  show, in two ear poses (`DOGCURLBONEWAYS`), and both curls a dog picks between are it
  (`CURLVERSIONS`). An upright ear lies back along his neck in one and flat against his skull in the
  other; a hanging ear lies as it hangs in one and, in the other, a little back with its tip toward
  his tail, flat, clear of his eye. The neck is laid at its own bones' length, from the withers
  (`dogSpineLay`).
- **The cat** shares the skeleton and asks for none of it: drawn on the branch and on the main line in
  seven poses, it differs by about ten pixels a sheet, at the seam where its fore leg's lower part is
  now two pieces, and not at all curled. `[CODE]`

