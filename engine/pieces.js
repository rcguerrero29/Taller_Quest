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
     [data-play]               the button to the line's game, after its last piece: only for a line with a question (`find`; findKey, engine/find.js), and there is no other way in
   THE GAME STANDS IN THE SAME BOX. While `PC.now.find` is there, what pcDraw writes is the game's page (findDraw, engine/find.js) and not the pieces'. So the way back, Escape,
   learning turned off, the language, Close and a page written over are asked here, once, for both.
   Held by test/lib/pieces.js. */

/* ---- what the player reads, in his own language ---- The words for Listen, for how formal a line is and for a press that brought no sound are the
   lines' own (LNSAY). `unheard` stands under every line taken apart, for now: a line somebody has listened to would say so for itself */
const PCSAY=Object.freeze({
  en:{open:"Break it down",scene:"Back to the scene",page:"Back to the lines",sound:"Sound",on:"on",off:"off",how:"While it is on, pressing a piece says it.",unheard:()=>"No native speaker has listened to these lines yet."},
  es:{open:"Por partes",scene:"Volver a la escena",page:"Volver a las frases",sound:"Sonido",on:"encendido",off:"apagado",how:"Mientras está encendido, al presionar una parte se oye.",unheard:t=>"Todavía no ha escuchado estas frases una persona que hable "+t+" de nacimiento."}});
/* `now`, while a line is open in pieces: the line, who says it to whom, its box, what was hidden for it and where that was scrolled to, and which button
   opened it: `nth` of that line's on the page, for a scene written again in another language has new ones. `voice`, whether the device has one for it. `turned`: the last press opened this
   page or put it away. `find`, while the line's game is open: engine/find.js. `sound`, the switch, as it was left on this device: on only where exactly "1" is kept, read once here, and off where the device keeps nothing or refuses */
const PC={now:null,turned:false,sound:(()=>{try{return localStorage.getItem(SK("pieces"))==="1";}catch(e){return false;}})()};
/* the one place the switch changes, kept as the choice of learning is. It says nothing aloud, and a new game leaves it, for it is the device's and not the player's */
function pcSound(on){PC.sound=on===true;if(PC.sound)mqStore(SK("pieces"),"1");else try{localStorage.removeItem(SK("pieces"));}catch(e){}pcSwitch();}
function pcSwitch(){const b=PC.now&&PC.now.box.querySelector("[data-sound]"),S=PCSAY[lnTongue()];if(!b)return;b.textContent=S.sound+": "+(PC.sound?S.on:S.off);b.setAttribute("aria-checked",String(PC.sound));Object.assign(b.style,PC.sound?{background:"",color:""}:{background:"transparent",color:"inherit"});}
const pcKeys=id=>[...$("docBody").querySelectorAll("[data-pieces]")].filter(b=>b.dataset.pieces===id);

/* Opens line `l` in pieces over the page now in the reader; `key`, the button pressed. Nothing of a scene is touched but what is seen of its page: people still
   walking to their places go on. Copy and Download write a page's words, and these are not among them, so they are away while it stands */
function piecesOpen(l,key){if(!lnLearning()||$("reader").hidden)return;pcAway();lnStop();const B=$("docBody"),sc=$("paperScroll"),box=lnEl("div");box.dataset.taken=l.id;
  PC.now={l,who:LN.opens.get(key)||"",nth:pcKeys(l.id).indexOf(key),box,y:sc.scrollTop,hid:[...B.children].map(e=>[e,e.style.display])};PC.turned=true;
  PC.now.hid.forEach(([e])=>{e.style.display="none";});lrBar(true);B.append(box);pcDraw(true);sc.scrollTop=0;}
/* The page of pieces is away, and what was under it is seen again. Hands back what it was, or null where there was none, or where it had gone already: the
   reader shut, or its page written over. A scene, or a page of the lessons' own, has Copy and Download away for itself */
function pcAway(){const N=PC.now;if(!N)return null;const live=N.box.isConnected&&!$("reader").hidden;PC.now=null;N.box.remove();N.hid.forEach(([e,was])=>{e.style.display=was;});
  if(!(typeof MO!=="undefined"&&MO.now)&&!LR.box)lrBar(false);return live?N:null;}
/* THE WAY BACK: true where a page of pieces was open and is now put away. Escape asks it first (engine/engine.js), and so does learning turned off (engine/learn.js).
   Nothing on the page under it was built again; the keyboard is on the button it was opened with */
function piecesBack(){const N=pcAway();if(!N)return false;lnStop();PC.turned=true;const b=pcKeys(N.l.id)[N.nth];if(b)b.focus({preventScroll:true});$("paperScroll").scrollTop=N.y;return true;}
/* THE LANGUAGE CHANGED WHILE IT IS OPEN (applyLang, after a scene has written its step again): the same line in the new one, and who says it, as the page under it now has
   it. The keyboard stays on a button of a panel, if that is where he changed it */
function piecesTongue(){const N=PC.now;if(!N)return;lnStop();const a=document.activeElement,away=a&&a!==document.body&&!N.box.contains(a),b=pcKeys(N.l.id)[N.nth];if(b)N.who=LN.opens.get(b);pcDraw(!away);}

/* ---- THE PAGE ---- the way back and the whole line, which stay in view while the pieces go by under them; the Sound switch; the pieces, all of them, before anything else is asked of
   him; the button to the line's game, where it has a question; and that nobody has listened yet */
const PCFACE="'IBM Plex Sans',sans-serif";
function pcKey(css,run){const b=lnEl("button",Object.assign({width:"auto",margin:"0",minHeight:"44px",padding:"5px 12px",fontSize:"13.5px",lineHeight:"1.25",background:"transparent",color:"inherit"},css));b.type="button";b.className="dbtn";b.addEventListener("click",run);return b;}
/* WHAT THE PAGE OF PIECES AND THE GAME BOTH BEGIN WITH, written into `box`, which is on the page: the title, the way back and the line, then the Sound switch, or the sentence for a device with no voice. Hands
   back what to call once the rest is written: `each` is told whether there is a voice, now and as it comes or goes, and `focus` puts the keyboard on the way back */
function pcHead(box,title){const N=PC.now,l=N.l,S=PCSAY[lnTongue()],add=e=>{box.append(e);return e;};
  const top=add(lnEl("div",{position:"sticky",top:"0",zIndex:"1",paddingBottom:"8px",background:getComputedStyle($("paperSheet")).backgroundColor})),row=lnEl("div",{display:"flex",flexWrap:"wrap",gap:"6px 10px",alignItems:"center",marginBottom:"8px"});
  const back=pcKey({},()=>piecesBack());back.textContent=typeof MO!=="undefined"&&MO.now?S.scene:S.page;back.dataset.back="pieces";
  row.append(lnEl("h3",{flex:"1 1 120px",margin:"0",fontSize:"15px",lineHeight:"1.35",fontWeight:"600",fontFamily:PCFACE},title),back);
  const card=lnEl("div",{padding:"6px 9px 7px",border:"1px solid rgba(127,127,127,.45)",borderRadius:"12px"});top.append(row,card);
  const bar=add(lnEl("div",{display:"flex",flexWrap:"wrap",gap:"6px 10px",alignItems:"center",paddingBottom:"4px"})),sw=pcKey({},()=>pcSound(!PC.sound));sw.dataset.sound="";sw.setAttribute("role","switch");sw.setAttribute("aria-label",S.sound);
  bar.append(sw,lnEl("span",{flex:"1 1 150px",fontSize:"13px",lineHeight:"1.35",fontFamily:PCFACE},S.how));pcSwitch();const quiet=add(lnEl("div"));
  /* with no voice the switch and every small Listen are away, and one sentence says so, this page's own: the page hidden under it may have said it, and is not seen. Asked for
     before the whole line, so that the line's card does not say it too */
  return (each,focus)=>{lnPut({box:quiet,learn:l.learn,show:voice=>{N.voice=voice;bar.style.display=voice?"flex":"none";quiet.replaceChildren(...(voice?[]:[lnNote(l.learn)]));each(voice);}});lnSmall(card,l,{who:N.who,whole:true});
    if(top.offsetHeight>$("paperScroll").clientHeight/2)top.style.position="static";   /* a low window, or a very long line on a phone: it would leave the pieces no room */
    if(focus)back.focus({preventScroll:true});};}
function pcDraw(focus){const N=PC.now,l=N.l,box=N.box,add=e=>{box.append(e);return e;};box.replaceChildren();if(N.find){findDraw(focus);return;}
  const S=PCSAY[lnTongue()],done=pcHead(box,S.open),rows=l.pieces.map((p,i)=>pcRow(add(lnEl("div",{display:"flex",flexWrap:"wrap",gap:"6px 10px",alignItems:"flex-start",padding:"8px 0",borderBottom:"1px solid rgba(127,127,127,.35)"})),l,i));
  const play=typeof findKey==="function"?findKey(l):null;if(play)add(play);
  add(lnEl("p",{margin:"10px 0 0",fontSize:"12.5px",lineHeight:"1.4",opacity:".8",fontFamily:PCFACE},S.unheard(lnS().tongue[l.learn]))).dataset.unheard="";
  done(voice=>rows.forEach(f=>f(voice)),focus);}
/* a piece as a button, its writing over its sound: the same on both pages */
function pcPiece(l,p,css,run){const b=pcKey(Object.assign({},css,{minWidth:"44px",overflowWrap:"anywhere"}),run),w=lnEl("div",{fontSize:"17px",lineHeight:"1.3",fontWeight:"600",fontFamily:LNFACE[l.learn]},p.writing);w.lang=l.learn;b.append(w,lnEl("div",{fontSize:"12.5px",lineHeight:"1.3"},p.sound));return b;}
/* a piece is said by lnSpeak, with all it does for a press that brings no sound, so it is handed to it as a line is. PRESSED ITSELF, here or in the game, it is said only while the switch is on */
const pcAlone=(l,p)=>({learn:l.learn,say:p.say,parts:[[p.writing,p.sound]]});
function pcSay(l,p,btn,tell){if(PC.sound&&PC.now.voice)lnSpeak(pcAlone(l,p),LNRATE.listen,btn,tell);}
/* one piece: its writing over its sound, what it means and what it does there, and its small Listen, which speaks whether the switch is on or off. Hands back what to call as the
   device's voice comes or goes */
function pcRow(box,l,i){const p=l.pieces[i],me=lnTongue(),tell=lnEl("div",{flex:"1 0 100%",fontSize:"13px",lineHeight:"1.4",fontFamily:PCFACE});box.dataset.row=i;tell.setAttribute("role","status");
  const press=pcPiece(l,p,{flex:"0 1 110px",padding:"5px 8px"},()=>pcSay(l,p,press,tell));press.dataset.press="";
  const text=lnEl("div",{flex:"1 1 90px",minWidth:"0",overflowWrap:"anywhere",fontFamily:PCFACE}),means=lnEl("div",{fontSize:"14.5px",lineHeight:"1.35",fontWeight:"600"},p.mean[me]),does=lnEl("div",{fontSize:"13.5px",lineHeight:"1.4"},p.does[me]);means.dataset.means="";does.dataset.does="";text.append(means,does);box.append(press,text,tell);
  let hear=null;return voice=>{lnTell(tell,"");if(hear)hear.remove();hear=voice?lnHear(pcAlone(l,p),p.mean[me],tell,LNASIDE):null;if(hear){hear.dataset.hear="";tell.before(hear);}};}

/* Closed with the reader, or written over by another page: it is forgotten. And ONE PRESS, ONE PAGE: the second click of a double click that opened this page, or put it
   away, lands on whatever is there now, a piece, a Listen or another line's button, and is no press of his (a scene asks the same of its own; engine/moments.js). Nor is a key still held
   down: Enter would press the button the keyboard is on by then, and Escape close the page he went back to (engine/engine.js) */
(()=>{const R=$("reader"),see=new MutationObserver(()=>{if(PC.now&&(R.hidden||!PC.now.box.isConnected))pcAway();});
  see.observe(R,{attributes:true,attributeFilter:["hidden"]});see.observe($("docBody"),{childList:true});
  R.addEventListener("click",e=>{if(e.detail>1&&PC.turned){e.preventDefault();e.stopPropagation();}else PC.turned=false;},true);
  R.addEventListener("keydown",e=>{if(e.repeat&&PC.turned&&e.key==="Enter")e.preventDefault();},true);})();
