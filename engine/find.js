/* ═══════════ FIND THE PIECE (mq-v412) ═══════════
   A line taken apart may say `find`, one question that one of its pieces answers (engine/lines.js, grep "A QUESTION FOR IT"). From the page of its pieces
   (engine/pieces.js), and from nowhere else, one button opens a small game: the line's translation, the question, and its pieces as buttons. Only what a piece means waits
   until it is pressed. The piece that answers says so; any other says what it means, and that he may try again.

   This file is written by engine/boot.js after engine/pieces.js, and ONLY for a pack with such a line and a table of lessons. NOTHING IS COUNTED, TIMED, LOCKED OR KEPT:
   there is no score, no clock, nothing that moves or speaks by itself, nothing on the device, in the save or in the log, and all there is to know of a game is which piece
   was pressed last, gone with the page. Words go on the page as text, never as markup.

   IT IS NO PAGE OF ITS OWN, but what the box of the pieces shows while `PC.now.find` is there: {told}, the place in the line (0, 1, …) of the piece pressed last, or -1. pcDraw hands the
   box over to findDraw then, so nothing is asked anew of the way back (piecesBack), Escape, learning turned off, Close or a change of language (piecesTongue): they are the page of pieces' own.

   What the check asks for by name (test/lib/pieces.js, part `find`), so these are part of the contract:
     [data-play]               on the page of pieces, once, after its last piece: the button to the game
     [data-finding=<line id>]  the game's page, inside [data-taken], alone there
     [data-line]               in it, once: the line, by lnSmall as on the page of pieces: who says it to whom, [data-tone], [data-mean], its Listen. It stays in view
     [data-ask]                the question
     [data-try=<0, 1, …>]      a piece, in order: a button whose two children are its writing and its sound. All look alike, and nothing in one tells the answer
     [data-told]               what he is told of the piece pressed last (role=status), empty before the first press. A second role=status, under it, is lnSpeak's, for a press that brings no sound
     [data-sound]              the Sound switch: pcSwitch finds it in the box        [data-again]   back to the page of pieces
     [data-back=pieces]        the way back to the page he first came from, the same as on the page of pieces
   Held by test/lib/pieces.js. */

/* ---- what the player reads, in his own language ---- The words for sound, for the ways back and for Listen are the page of pieces' and the lines' own (PCSAY, LNSAY) */
const FNSAY=Object.freeze({
  en:{play:"Play with it",title:"Find the piece",again:"See the pieces again",yes:"Yes, this is the piece.",no:"This is not the one. You can try again.",how:"Any piece you press tells you what it means."},
  es:{play:"Jugar con ella",title:"Encuentra la parte",again:"Ver las partes otra vez",yes:"Sí, esta es la parte.",no:"No es esta. Puedes intentarlo otra vez.",how:"Al presionar cualquier parte se ve qué significa."}});

/* TO BUILD. Each of these is empty, and what stands over it is what it must do. */

/* The button to the game of line `l`, for pcDraw to put after the last piece, or null for a line with no `find`. [data-play], in the look of pcKey but filled, for it is the one thing to go on to.
   Its press is findOpen */
function findKey(l){return null;}
/* The game over the page of pieces now open: the voice stops, PC.now.find is new ({told:-1}, whatever was pressed before), the box is written again (pcDraw), from its top, and the keyboard is on the
   way back, as there. PC.turned is set as piecesOpen sets it, so a second click, or Enter held, presses nothing on the page that comes. Nothing under the box is touched: not the scene, its clock, or anybody walking */
function findOpen(){}
/* The page of pieces again, as it was first opened: the voice stops, PC.now.find is gone, and with it what was pressed; the box from its top, and PC.turned, as in findOpen */
function findAgain(){}
/* THE PAGE, written into PC.now.box, which pcDraw has emptied. In order: the title, the way back and the line, which stay in view (as pcDraw does it, a low window included); the Sound switch and its
   sentence; the question; the pieces in a row that wraps; what he is told; the sentence that any press tells; and [data-again]. PC.now.voice, the switch and the one sentence for a device with no voice come and
   go as on the page of pieces (lnPut). Written again in another language it shows what it showed, `told` too, and says nothing aloud. `focus`, as pcDraw has it */
function findDraw(focus){}
/* One press on piece `i`, right or wrong, the first or the tenth: `told` is `i` and [data-told] is written: the piece's writing and sound, what it means and what it does, and FNSAY's `yes` where its writing is
   `find.piece`, or `no`. It says no more of the answer than that, and changes no other button. While the switch is on and there is a voice the piece is said, by lnSpeak at LNRATE.listen as a
   row of the page of pieces says it, its own `say` too. A key held down is one press, on a piece and on Listen: Enter's repeats inside [data-finding] are let go by */
function findPress(i){}
