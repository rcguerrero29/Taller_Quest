---
name: check-speed
description: Make the checks faster without losing anything they catch, and report the result to a person in plain words. Use before changing how a check, a suite or the build check runs to save time, when the owner asks why the checks are slow or how long they take, when a pull request waits on its checks longer than the work took, and before telling anyone a check got faster. Carries the order to work in, the costs that recur here, the one rule that is never traded, and the shape of a report a person can read.
---

# Check speed — faster checks that still catch everything, said plainly

*Opened 2026-11-28, after the build check went from about 21 minutes to about 11 by running its parts side by side,
with the privacy scans first, and after the game's dice made a check's chance repeatable. Everything here was measured
on this repository's own runs. The owner's rule for it, confirmed the same day: the checks keep getting faster alongside
the work, never instead of it; nothing a check catches is given up for speed; every finding is written down; and any
change to how the checks run on GitHub comes to the owner before it merges.*

## The one rule that is never traded

**A check is faster only if it still catches everything it caught.** Nothing is skipped, loosened or turned off to save
time, and no wait is shortened until the thing it waits for is read instead. Prove it the way every guard here is
proved (the `guard` skill): the check's planted faults still go red after the change, and a check that now finds
nothing and passes is no speed-up at all, it is a hole. Count the rows a check asks before and after; a lower count is a
red, whatever the clock says.

## The order to work in

1. **Measure first, and alone.** Time each part of the suite on its own, then together. One run is a rumour: take at
   least three and use the middle one. Times on a shared machine are noisy; GitHub's are the ones a pull request waits
   for. Write down when and where each time was taken.
2. **Find what the clock actually waits for.** Parts that run side by side end when the slowest one ends, plus whatever
   runs before all of them and after all of them. That chain is the only thing worth shortening. Cutting a part that is
   not on it saves nothing a person can feel.
3. **Shorten the chain, one change at a time.** After each change, measure again. When several parts end at about the
   same time, splitting any one of them further buys little: say so and stop.
4. **Try it where it cannot hurt.** A change to how the build check runs goes on a branch and a draft pull request
   that is not merged, is run there at least three times, and goes to the owner with the times before it is marked
   ready.
5. **Write the finding down**, whatever it was, in the running findings document (see the end of this file).

## The costs that recur here

- **One long part holding up the rest.** The engine's check ran as one part of about 19 minutes; as three parts side by
  side the whole check took about 11. Splitting works when a check already has parts that need nothing from each other.
  A guard should know the parts exist, so a part added later is never left unrun, and that every check stands in exactly
  one of them, so a check added later is neither left unrun nor run twice (`test/gate.js` asks both).
- **A part that grew past its stop.** On 2026-12-25 one part of the engine's check passed its 480 s with nothing wrong in the
  game. The stop did not move: the part became two, cut between blocks where they stand. The log GitHub keeps has a time on
  every line, so where a part spends its minutes is read there, from several runs, without running anything again.
- **Work before or after everything else.** A step every part waits for, or a step that waits for every part, adds its
  whole length to every run. The cheap gate that must come first (the privacy scans take seconds) belongs first; long
  text checks that need no browser could run beside the other parts instead of after them.
- **Fixed sleeps.** A wait of a set time both wastes time and guarantees nothing. Wait for the thing itself, with a
  limit well above the old sleep, and make the limit running out a red with a sentence.
- **Reds that are no fault in the game.** A check that goes red by chance or on a slow machine costs a whole rerun, the
  most expensive minutes of all. Give its chance a set starting number so a red can be played again, read the thing it
  waits for instead of a clock, and fix the cause; never retry until green.
- **Setting up the same thing in every part.** Installing a browser takes about a minute in each part that needs one.
  Keeping it between runs is faster, but what is kept between runs is something a later run trusts, so it is a
  security choice: it goes to the owner as one, with what it would save and what it would trust.
- **Running checks a change cannot touch.** The check picker chooses the checks a change can affect. Make sure it knows
  every new check and what each reads, so it neither runs too much nor misses one.

## Long runs: keep every check, lower the risk

*Added 2026-12-12, after a full local run took most of an hour, one self-test ran past its own limit, and a run stopped by
its limit kept a red's starting number but not its message. The owner's word that day: keep the tests, and lower the risk
of long runs.*

1. **Commit first.** A run names one commit; a run over uncommitted work proves nothing anyone can find again.
2. **Give the run room.** Set its limit well above the time kept for those checks, and run it in the background, so a
   person is not waiting on it and the session's own limit does not cut it.
3. **A stopped run is not a result.** Neither green nor red: say it was stopped and which checks had ended, carry on from
   there, and do not start over or call it passed.
4. **Never fit a check to a limit.** Nothing is skipped, loosened, shortened or given a smaller limit to save time. A check
   too long for its limit is split into parts that run side by side, and every one of its planted faults still goes red.
5. **A red on a busy machine is run again alone, from its own starting number,** and its message and number are written
   down. It is never retried until green, and nothing goes to the owner on a red that was not run green alone or explained.
6. **Read every red's own message before the next step.** A tool that saves a red's message only when the whole run ends
   loses it when the run is stopped; save each red as that check ends.

## Reporting it to a person

The owner reads the result, not the code. Every report says, in plain words and in this order:

1. **What got faster, in minutes:** a small table, each part before and after, and the whole, with how many runs each
   number is the middle of. A percentage alone hides the minutes.
2. **What changed**, one sentence each, with no file names, flags or tool names a person would have to look up.
3. **What it still catches:** that its planted faults are still red, and how many rows it asks, before and after.
4. **What could break**, and how it would show: a red, a wait, a skipped part.
5. **What was not tried, and why**, including anything that needs the owner's word (a security choice, a change to
   how the checks run on GitHub).
6. **What it needs from them:** a yes, a merge, nothing.

Say what a number is of, and when it was taken. Say "about" when a time is a middle of a few runs. Do not round a
slower run away.

## The findings document

Every finding goes into one running document, kept with the owner's other notes, newest first. Each entry says: the
date; the check or part; its measured time and how it was measured; what was found slow and why; what was tried; what
it saved, or that it saved nothing; and whether it is waiting on the owner. A finding that saved nothing stays in the
document: the next person would otherwise try it again.
