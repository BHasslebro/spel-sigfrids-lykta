function deskDrawer(audio,readNote,uncover) {
  const box=document.getElementById("deskDrawer");
  const find=id=>box.querySelector("#"+id);
  const receipt=find("receipt"),note=find("deskNote"),photo=find("deskPhoto"),hint=find("deskHint");
  function creak(){
    const ac=audio();
    if(!ac)return;
    const t=ac.currentTime;
    for(const [delay,length,hz,end] of [[.35,.07,1450,450],[.56,.64,190,76],[1.21,.12,100,38]]){
      const o=ac.createOscillator(),v=ac.createGain(),start=t+delay;
      o.type="triangle";
      o.frequency.setValueAtTime(hz,start);
      o.frequency.exponentialRampToValueAtTime(end,start+length);
      v.gain.setValueAtTime(.001,start);
      v.gain.linearRampToValueAtTime(.065,start+.02);
      v.gain.exponentialRampToValueAtTime(.001,start+length);
      o.connect(v).connect(ac.destination);
      o.start(start);o.stop(start+length);
    }
  }
  function focusNext(step){
    const choices=[...box.querySelectorAll("button:enabled")].filter(b=>!b.hidden);
    const i=choices.indexOf(document.activeElement);
    choices[(i+step+choices.length)%choices.length].focus();
  }
  function close(){
    box.close();
    box.classList.remove("unlock");
  }
  box.querySelector(".close").onclick=close;
  box.oncancel=e=>{e.preventDefault();close()};
  box.onkeydown=e=>{
    if(e.key.startsWith("Arrow")){
      e.preventDefault();
      focusNext(["ArrowUp","ArrowLeft"].includes(e.key)?-1:1);
    }else if(e.key.toLowerCase()==="e"&&!e.repeat&&e.target.matches("button"))e.target.click();
  };
  function reveal(){
    uncover();
    receipt.hidden=true;
    note.hidden=false;
    hint.textContent="En vikt lapp låg under kvittot.";
    note.focus();
  }
  receipt.onclick=reveal;
  note.onclick=()=>{
    close();
    readNote();
  };
  photo.onclick=()=>{
    const back=photo.classList.toggle("back");
    photo.setAttribute("aria-pressed",String(back));
    hint.textContent=back?"På baksidan står det med blyerts: ”Varför lyser den än?”":"En lykta vid Växjösjön. På bilden är tornen redan färdiga.";
  };
  const pencil=find("deskPencil");
  pencil.onclick=()=>{
    pencil.classList.toggle("aside");
    hint.textContent="En nött blyertspenna. Spetsen är alldeles svart.";
  };
  return {
    open(first,covered){
      receipt.hidden=!covered;
      note.hidden=covered;
      photo.classList.remove("back");
      photo.setAttribute("aria-pressed","false");
      pencil.classList.remove("aside");
      hint.textContent=covered?"Tryck på föremålen för att leta i lådan.":"Du kan läsa lappen igen.";
      box.classList.toggle("unlock",first);
      box.showModal();
      (covered?receipt:note).focus();
      if(first&&!Summer.reduced.matches)creak();
    },
    pad(pad){
      if(pad.pressed(1))close();
      else if(pad.pressed(0))document.activeElement.click();
      else if(pad.pressed(12)||pad.pressed(14))focusNext(-1);
      else if(pad.pressed(13)||pad.pressed(15))focusNext(1);
    }
  };
}
