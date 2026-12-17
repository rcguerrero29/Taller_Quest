# The motorbike parked in 3D — ride step 3, the first pictures (2026-12-16)

Eight pictures of the game at phone size (390 by 844 points, at a device scale of 2), in the default 3D camera, on the check's
own test street (bike-boot's, never in any pack), the clock held. The hero stands one square to the motorbike's left, for
scale. The motorbike is parked at bk (10,6) in red and cream.

| file | turn | faces | hour | colourway |
|---|---|---|---|---|
| `turn0-1200.png` | 0 | down the map, toward the camera | 12:00 | red and cream |
| `turn0-2200.png` | 0 | down the map, toward the camera | 22:00 | red and cream |
| `turn1-1200.png` | 1 | left, toward the hero | 12:00 | red and cream |
| `turn1-2200.png` | 1 | left, toward the hero | 22:00 | red and cream |
| `turn2-1200.png` | 2 | up the map, away from the camera | 12:00 | red and cream |
| `turn2-2200.png` | 2 | up the map, away from the camera | 22:00 | red and cream |
| `turn3-1200.png` | 3 | right, away from the hero | 12:00 | red and cream |
| `turn3-2200.png` | 3 | right, away from the hero | 22:00 | red and cream |

Taken with:

    node test/lib/bike-3d.js --shots docs/mocks/2026-12-16-ride-step-3

(by hand, never in CI; `--index <shell>` picks another shell, `index.html` when it is left out).
