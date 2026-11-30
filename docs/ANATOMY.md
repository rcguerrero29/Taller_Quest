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

Read on 2026-11-30 through a search's summaries, not page by page: before a number here is leaned on
hard, open its standard.
