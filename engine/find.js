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
     [data-line]               in it, once: the line, by lnSmall as on the page of pieces: who says it to whom, [data-tone], [data-mean], its Listen. It stays in view, or where it is too tall for that its translation does (fnKeep)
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

/* The button to the game of line `l`, for pcDraw to put after the last piece, or null for a line with no `find`. It is filled, as the switch is while it is on, for it is the one thing to go on to */
function findKey(l){if(!l.find)return null;const b=pcKey({display:"block",margin:"14px 0 4px",padding:"9px 22px",fontSize:"14.5px",background:"",color:""},findOpen);b.textContent=FNSAY[lnTongue()].play;b.dataset.play="";return b;}
/* One page of the box turned to the other, from its top, with the keyboard on the way back: `game`, or null for the pieces. The voice stops, and what was pressed is forgotten both ways. Nothing under the
   box is touched: not the scene, its clock, or anybody walking. The press that turned it presses nothing on the page that comes, be it a second click or Enter held (engine/pieces.js, ONE PRESS, ONE PAGE) */
function fnTurn(game){if(!PC.now)return;lnStop();PC.now.find=game;PC.turned=true;pcDraw(true);$("paperScroll").scrollTop=0;}
function findOpen(){fnTurn({told:-1});}
function findAgain(){fnTurn(null);}

/* THE PAGE, written into PC.now.box, which pcDraw has emptied: what both pages begin with (pcHead), the question, the pieces in a row that wraps, what he is told, that any press tells, and the way to the pieces.
   Each piece says here only its writing and its sound. Written again in another language, it tells again what it told. A key held down is one press on whatever is in it */
function findDraw(focus){const N=PC.now,l=N.l,me=lnTongue(),W=FNSAY[me],box=lnEl("div"),add=e=>{box.append(e);return e;};box.dataset.finding=l.id;N.box.append(box);
  const done=pcHead(box,W.title);add(lnEl("p",{margin:"10px 0",fontSize:"16px",lineHeight:"1.4",fontWeight:"600",fontFamily:PCFACE},l.find.ask[me])).dataset.ask="";
  const tries=add(lnEl("div",{display:"flex",flexWrap:"wrap",gap:"8px"}));l.pieces.forEach((p,i)=>{const b=pcPiece(l,p,{padding:"6px 12px"},()=>findPress(i));b.dataset.try=i;tries.append(b);});
  const told=add(lnEl("div",{fontFamily:PCFACE}));told.dataset.told="";told.setAttribute("role","status");
  const tell=add(lnEl("div",{fontSize:"13px",lineHeight:"1.4",fontFamily:PCFACE}));tell.setAttribute("role","status");
  add(lnEl("p",{margin:"12px 0",fontSize:"13px",lineHeight:"1.4",opacity:".8",fontFamily:PCFACE},W.how));const again=add(pcKey({display:"block",margin:"0 0 10px"},findAgain));again.textContent=W.again;again.dataset.again="";
  box.addEventListener("keydown",e=>{if(e.repeat&&e.key==="Enter")e.preventDefault();});fnTell();done(()=>lnTell(tell,""),focus);fnKeep(box.firstElementChild);}
/* THE TRANSLATION STAYS IN VIEW, however long the line and however low the window. `top`, the head pcHead wrote, stays whole where it leaves the pieces room. Where it does not, the page of pieces lets it go by
   (engine/pieces.js); here the translation has a row of its own then, at the foot of the head, and the head goes by only as far as that. Asked again as the window takes another size */
function fnKeep(top){const sc=$("paperScroll"),mean=top.querySelector("[data-mean]"),put=(up,flex,order)=>{Object.assign(top.style,{position:"sticky",top:-up+"px"});Object.assign(mean.parentNode.style,{flex,order});},
    fit=()=>{put(0,"1 1 0px","");if(top.offsetHeight<=sc.clientHeight/2)return;put(0,"1 0 100%","1");put(mean.getBoundingClientRect().top-top.getBoundingClientRect().top-6,"1 0 100%","1");};
  fit();const see=new ResizeObserver(()=>{if(top.isConnected)fit();else see.disconnect();});see.observe(sc);}
/* One press on piece `i`, right or wrong, the first or the tenth. It changes no button and says no more of the answer than whether this is it. While the switch is on the piece is said, as a row of the page of
   pieces says it (pcSay). The sentence for a press that brought no sound is about the piece pressed last alone, so another press takes it away, and the piece he pressed before is not spoken or waited for any more */
function findPress(i){const N=PC.now,at=q=>N.box.querySelector(q),tell=at("[data-told]+[role=status]");N.find.told=i;fnTell();if(LN.now&&LN.now.btn.dataset.try)lnStop();lnTell(tell,"");pcSay(N.l,N.l.pieces[i],at('[data-try="'+i+'"]'),tell);}
/* What he is told of the piece pressed last: whether it is the one, and the piece's own words, as the page of pieces has them. Nothing, before the first press */
function fnTell(){const N=PC.now,l=N.l,p=l.pieces[N.find.told],me=lnTongue(),W=FNSAY[me],told=N.box.querySelector("[data-told]");if(!p){told.replaceChildren();return;}
  const box=lnEl("div",{marginTop:"12px",padding:"8px 12px",borderLeft:"3px solid #7A3FE0",background:"rgba(127,127,127,.14)",overflowWrap:"anywhere"}),head=lnEl("div",{marginTop:"6px",fontSize:"13px",lineHeight:"1.35"}),w=lnEl("span",{marginRight:"4px",fontSize:"17px",fontWeight:"600",fontFamily:LNFACE[l.learn]},p.writing);w.lang=l.learn;
  head.append(w," "+p.sound);box.append(lnEl("div",{fontSize:"14.5px",lineHeight:"1.35",fontWeight:"600"},p.writing===l.find.piece?W.yes:W.no),head,lnEl("div",{fontSize:"14.5px",lineHeight:"1.4",fontWeight:"600"},p.mean[me]),lnEl("div",{fontSize:"13.5px",lineHeight:"1.4"},p.does[me]));told.replaceChildren(box);}
