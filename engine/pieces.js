/* ═══════════ A LINE, PIECE BY PIECE (mq-v411) ═══════════
   A line to learn may say `pieces` (engine/lines.js, grep "TAKEN APART"): the same line cut as somebody learning it wants it explained.
   While learning is on (engine/learn.js) a small button stands beside such a line, on a page of lines and on a scene's card, and opens it
   here: the whole line, which stays in view, and under it each piece with its writing, its sound, what it means and what it does there.
   One press goes back to the very page he came from.

   This file is written by engine/boot.js after engine/moments.js, and ONLY for a pack that takes a line apart and keeps a table of lessons.
   Nothing of the pack is read here that engine/lines.js has not held to its rules. Words go on the page as text, never as markup. Nothing is
   asked of anywhere and nothing is written in the log. One thing is kept on the device: the Sound switch, as the one letter "1" under
   SK("pieces"), beside the choice of learning and no more in the save, a pass, a report or a copied page than that is.

   THE PAGE OF PIECES IS NO PAGE OF THE READER'S. docOpen would empty the page he came from, and a scene whose page is emptied puts everybody back
   and starts again. So it is one more box in #docBody, and what was there is hidden (display) and not taken off: the scene is still open, at its
   step, its clock and its people untouched, and the way back is to take the box away and show again what was there.

   What the check asks for by name (test/lib/pieces.js), so these are part of the contract:
     [data-pieces=<line id>]   the small button, on a line's box (lnOpener, engine/lines.js)
     [data-taken=<line id>]    the page of pieces, in #docBody
     [data-line]               in it, once: the whole line, by lnSmall, which writes its [data-piece], [data-mean], [data-tone] and its Listen
     [data-row=<0, 1, …>]      a piece, in order; in it [data-press], a button, the piece itself, whose two children are its writing and its sound;
                               [data-hear], its small Listen; [data-means] and [data-does]; and one role=status
     [data-sound]              the Sound switch (role=switch, aria-checked)        [data-unheard]   that nobody has listened yet
     [data-back=pieces]        the way back. `data-back` is the scene's own word (engine/moments.js, ONE PRESS, ONE STEP), so there a second click that
                               comes with the press that opened this page does not go back, nor one that comes with the way back choose
   Held by test/lib/pieces.js. */

/* ---- what the player reads, in his own language ---- The words for Listen, for how formal a line is and for a press that brought no sound are the
   lines' own (LNSAY). `unheard` stands under every line taken apart, for now: a line somebody has listened to would say so for itself */
const PCSAY=Object.freeze({
  en:{open:"Break it down",scene:"Back to the scene",page:"Back to the lines",sound:"Sound",on:"on",off:"off",how:"While it is on, pressing a piece says it.",unheard:()=>"No native speaker has listened to these lines yet."},
  es:{open:"Por partes",scene:"Volver a la escena",page:"Volver a las frases",sound:"Sonido",on:"encendido",off:"apagado",how:"Mientras está encendido, al presionar una parte se oye.",unheard:t=>"Todavía no ha escuchado estas frases una persona que hable "+t+" de nacimiento."}});
/* `now`, while a line is open in pieces: the line, who says it to whom, its box, what was hidden for it and where that was scrolled to, and which
   button opened it (the line's id and which of that line's buttons on the page it was: a scene written again in another language has new ones).
   `sound`, the switch */
const PC={now:null,sound:false};

/* ═══ TO BUILD: every function below is empty, and what stands over it is what it must do ═══ */

/* The switch, as it was left on this device: on only where exactly "1" is kept, read once here as the file loads; a device that keeps nothing, or
   throws, has it off. pcSound(on) is the one place it changes: mqStore(SK("pieces"),"1") for on, removeItem for off, and the switch on the page says so.
   It speaks nothing. A new game leaves it as it is, for it is the device's and not the player's. */
function pcSound(on){}

/* Opens line `l` in pieces over the page now in the reader. `key`, the button pressed; `who`, who says it to whom, or nothing. It stops the voice (lnStop),
   hides what is in #docBody without taking it off, stands the page there from its top, and gives the keyboard to its way back. Not while learning is off, nor where
   the reader is shut. It never touches MO.now's step, its clock or its people: people still walking to their places go on. Copy and Download, which write the page
   under it, are hidden while it stands, and are as they were before however it went: by the way back, by Close, or written over by another page. */
function piecesOpen(l,key,who){}

/* The way back: true where a page of pieces was open and is now put away, false where there was none (the reader shut, or its page written over, counts as
   none, and is forgotten). Escape asks it first (engine/engine.js). It stops the voice, shows again what was hidden, scrolled to where it was, and gives the
   keyboard to the button it was opened with. Nothing else on that page has changed, and nothing on it is built again. Close is still the reader's own, and closes it all. */
function piecesBack(){return false;}

/* The language changed (applyLang, after a scene has written its step again): the page of pieces is written again in the new one, the same line, the voice
   stopped, the switch as it was; the page under it stays hidden. The keyboard stays on a button of a panel, if that is where he changed it. */
function piecesTongue(){}

/* Writes the page: the way back; the whole line by lnSmall(box,l,{who,whole:true}), in a box that stays in view while the pieces scroll under it, on a laptop; the
   switch, with `how`; the pieces, all of them, before anything else is asked of him; and `unheard`. A game with the pieces will come under them: leave it a place,
   and build none. No voice for the line's language (lnPut tells when that changes, while the page stands too): the switch and every small Listen are away, one
   sentence says so (lnNote; the page hidden under this one may have said it already, and that one is not seen), and everything written stays. */
function pcDraw(){}

/* One piece, its row: its writing and its sound (the button [data-press]), what it means, what it does there, and its small Listen, which turns to Slower once
   the voice begins and back after the next, as lnSmall's does. Listen speaks whether the switch is on or off. Pressed itself, the piece is said, at the
   ordinary pace, only while PC.sound; else the press does nothing. Each of the two speaks only for his own press. */
function pcRow(l,i){}

/* A piece as lnSpeak (engine/lines.js) wants a line: {learn, say, parts}. Everything about a press that brings no sound (3 seconds, an error, too soon, given up at
   10, one sentence at a time) is lnSpeak's already, and is to be used and not written again. */
function pcLine(l,i){return null;}
