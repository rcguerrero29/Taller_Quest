---
name: guard
description: The pre-flight for writing or trusting a guard — a test, a check, a scan, a CI step. Use when the user says /guard, before writing any new test or assertion, at step 5 of /crew-fix, whenever a suite is green and somebody is surprised, and whenever a guard is about to be believed. Carries the four ways a guard fools the person who wrote it, each with the run that found it. Reading a guard is not checking it; planting is.
---

# Guard — the pre-flight, and the four ways a guard fools its author

*Opened 2026-09-15, after four guards written in one day each went green while wrong — and each was
caught by a plant or by looking, never by reading. This file exists because the lesson had already
been written down twice that week, in this project's regression register and in the guards' own
comments, and a
rule in a document has never stopped anything. Pili painted that on the wall the same afternoon:
**the lamp is the instrument; the sentence in the file is not.***

**Keep a register of guards that read a PROXY** — asked one thing and meant
another. That is the biggest family and it has twenty-five rows. This file is the other half: four
ways a guard is asking the right question and still cannot answer it.

---

## Before you write the assertion

**1 · Say out loud what a person would notice if this broke.** Write the failure message first, in
that sentence. If the message needs a variable name in it to make sense, the guard is reading the
code and not the thing.

**2 · Decide what you will plant.** A guard you cannot describe a plant for is a guard you cannot
check. Plant in a copy **outside the repository**, and prove the working tree is clean afterwards.

**3 · Then write it, and run the plant.** Green before the plant and red after, in the sentence from
step 1. Anything else and you have not finished.

---

## The four ways it fools you

### 1 · It supplies its own inputs

*The quest-marker guard baked the 3D sprite with a lift and a scale it had **typed out itself**.
`engine3d.js` passed its own literals. Changing the numbers the engine actually ships walked
straight past the check, silently — the guard was testing its own arithmetic.*

**Ask:** where did every input come from? If the guard names a constant the code also names
separately, there is no guard — there are two copies of a number. Move the value to **one** place the
code reads at runtime and have the guard read the same one. Best: give the call site a *name*
(`drawSayMark(g,x,y,"bake")`) so there are no numbers at the call site to drift.

### 2 · It has nothing to measure, and passes anyway

*The bearing guard reported `Infinity%` for three directions and said nothing at all about the
fourth. The viewport was `0×0` behind the character panel, `0/0` is `NaN`, and every comparison
against `NaN` is false. **The one direction that looked fine was the one dividing nothing by
nothing.***

**Ask:** what does this guard do when the thing it measures is absent, empty, hidden or zero-sized?
Assert the *preconditions* out loud and fail on them. Nothing to look at is **not** a pass — that is
the silent-zero failure, and it is the most common way a check evaporates.

### 3 · It reads the clock

*The marker guard went green, then red on the next run with "3 pixels". The marker rides a sine of
`Date.now()`. One sample tests one phase of an animation and calls it the drawing.*

**Ask:** is anything here a function of time, of `Math.random`, of a date, of the device, of the
order tests ran in? Stub it and sweep the whole range — eight phases of a full period, not one. A
guard that passes or fails by the clock is worth **less than no guard**, because it teaches people
to re-run it until it is green.

### 4 · It measures the surface it was given, not the one that ships

*The first clip test asked "does the mark touch row 0 of the sprite?" — but the top row is there to
be used, so it failed good art and would have passed a mark that wanted to paint five rows higher.
Drawing the same mark onto a surface with forty extra rows of sky and counting what lands above the
real top reads the actual noun: **what does the bake throw away.***

**Ask:** am I measuring the thing, or the edge of the container I happened to put it in? Where a
limit is the subject, give yourself room beyond the limit and measure what falls outside it.

---

## And one that is not about guards at all

**A background job that never returns never reports.** Two jobs in one day ran for five and nine
hours having finished their work in seconds: a multi-line command was flattened to one line, so a
heredoc never terminated and `python3` / `node -c` sat reading stdin forever. Both looked like work
in progress and were not.

**Write the script to a file, then run the file.** Never put a heredoc, or any command whose meaning
depends on its newlines, into a background shell. And when a background job has been running far
longer than its work could take, `ps -eo pid,etime,cmd` first — the answer is usually that it is
waiting for input nobody is going to give it.

---

## Planted faults in slices that each finish

*The owner's confirmed rule of 2026-12-08.* That day
a browser test's self-test ran its 46 planted faults in one long browser run; the browser closed partway through, and the whole
run was lost and done again. A crash of the run is not a finding about the guard, and it should cost one slice, not the
day. So, for every run that plants faults to prove a browser test works:

1. A run of more than about 15 minutes, or one that has crashed once, runs in slices of at most **eight** faults, each slice
   in a browser of its own (`--selftest --from 0 --to 7`, then `--from 8 --to 15`, and on).
2. A slice that crashes is run again alone, smaller if needed. Slices already finished stay done.
3. The run with nothing planted is done once, on its own: a slice skips it.
4. A planted fault that comes back green is a gap in the guard, fixed before the pull request. Never run it again until it
   happens to pass.
5. A test whose planted faults cannot yet be run in slices gets that option (`--from N --to M`, numbered from 0, both ends
   included) the next time it is worked on.
6. The rework of the browser checks confirmed the same day carries this rule into every check it touches.

## Small tests in chunks that keep their results

*The owner's confirmed goal of 2026-12-09.* The same week, one self-test ran for more than 80 minutes and was stopped with
nothing kept, a study waited hours on runs it could have counted, and a one-line version change pulled in about 40
minutes of tests that could not be affected by it. No run should cost hours, and no stop should cost what was already
found. So, for every test and every self-test:

1. **Work out how long a run takes before starting it.** Count its planted faults and multiply by one fault's run, or read
   its last measured time. A run of more than about 15 minutes is not started whole: it runs in its chunks.
2. **Chunks are as small as is sensible.** A self-test's chunk is a slice of at most eight planted faults; an ordinary
   test's chunk takes about 15 minutes or less, and less where the test allows. Each planted fault runs only the part of
   the test it was planted for, not the whole test.
3. **A chunk keeps its result the moment it finishes.** It writes down its result, its time and the faults it caught,
   outside the repository, so a stop, a crash or a restart loses only the chunk in progress.
4. **The next run carries on.** It skips a chunk that already has a result for exactly the same code; any change to the
   code that chunk tests throws its result away, so an old green is not trusted.
5. **A change runs only the chunks it can affect.** A change that only moves the version number does not count as touching
   every test that reads the file it sits in.
6. **Nothing a test catches is given up.** Every fault is still caught in its own sentence, and the chunks together ask
   exactly what the whole test asked, counted before and after.
7. **Timing is counted, not waited for.** A study of how long the tests take multiplies a count by one measured run; it does
   not run a long test whole just to time it. While a chunk runs, other work goes on.
8. A test that cannot yet run in chunks gets them the next time it is worked on, longest first.

---

## The one line under all of it

Reading a guard tells you what its author meant. Only a plant tells you what it does.
