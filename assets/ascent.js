/* Sidovyn har egna inmatningar och en fast fysiktakt, oberoende av 3D-världens bildfrekvens.
   x är avståndet från våningens start. Udda våningar speglas i renderingen. */
function createAscent({save,state,leave,arrive}){
  const $=id=>document.getElementById(id);
  const panel=$('cl'),canvas=$('roof'),menu=$('roofMenu');
  const paint=scaffoldArt(canvas);
  const gaps=[
    [[0,172],[231,420]],
    [[0,156],[241,420]],
    [[0,112],[180,254],[330,420]],
    [[0,100],[320,420]],
    [[0,113],[192,252],[330,420]],
    [[0,94],[331,420]],
    [[0,99],[191,243],[334,420]],
    [[0,420]]
  ];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const held=new Set(),pads=new Map();
  let run=null,lag=0;
  const easy=$('easy');
  easy.checked=!!Lykta.read('lugn-klattring');
  function setting(value){
    $('roofEasy').checked=easy.checked=value;
    Lykta.store('lugn-klattring',value);
  }
  easy.onchange=()=>setting(easy.checked);
  $('roofEasy').onchange=()=>setting($('roofEasy').checked);
  function resetInput(){
    held.clear();pads.clear();
    for(const btn of panel.querySelectorAll('.pressed'))btn.classList.remove('pressed');
    if(run)run.buffer=0;
  }
  function showMenu(first){
    run.paused=true;resetInput();
    $('roofPad').inert=$('roofHud').inert=true;
    $('roofTitle').textContent=first?'Över taken':'Paus';
    $('roofGoal').textContent=state().st===7&&!state().reply?'Rösten som svarade när du läste namnet kom från lyktan på nocken.':
      state().beam===1?'Hitta timmermannens märke på den översta bjälken.':'Ta dig upp till nocken, 28 meter över Växjö.';
    $('roofGo').textContent=first?'Börja klättra':'Fortsätt';
    $('roofRestart').hidden=first;
    menu.hidden=false;
    $('roofGo').focus({preventScroll:true});
  }
  function checkpoint(level){
    Object.assign(run,{lvl:level,x:35,y:0,vx:0,vy:0,ground:true,coyote:.11,buffer:0,
      rise:0,face:1,walk:0,landing:0,ride:false});
    $('roofLevel').textContent=(level*4)+' m  /  28 m';
    $('roofZone').textContent=level===7?'Nocken':level>=5?'Klockrummet':level>=3?'Bygghissarna':'Ställningen';
    $('roofProgress').style.width=level*100/7+'%';
  }
  function begin(){
    run={time:0,falls:0};lag=0;checkpoint(0);
    panel.hidden=false;document.body.classList.add('ascending');
    $('roofEasy').checked=easy.checked;
    showMenu(true);draw();
  }
  function resume(){
    run.paused=false;menu.hidden=true;
    $('roofPad').inert=$('roofHud').inert=false;resetInput();lag=0;
    canvas.focus({preventScroll:true});draw();
  }
  function close(){
    resetInput();run=null;panel.hidden=true;
    document.body.classList.remove('ascending');
  }
  $('roofGo').onclick=resume;
  $('roofPause').onclick=()=>showMenu(false);
  $('roofRestart').onclick=()=>{checkpoint(0);resume()};
  $('roofExit').onclick=()=>{close();leave()};
  function pause(){if(run&&!run.paused)showMenu(false)}
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  new ResizeObserver(()=>{if(run)draw()}).observe(panel);
  function jump(){if(run&&!run.paused)run.buffer=.15}
  window.addEventListener('keydown',e=>{
    if(!run)return;
    const k=e.key.toLowerCase();
    if(k==='escape'){
      e.preventDefault();if(!e.repeat){if(run.paused)resume();else pause()}return;
    }
    if(run.paused)return;
    if(k==='enter'&&document.activeElement===$('roofPause'))return;
    if(['arrowright','arrowleft','a','d',' ','arrowup','w'].includes(k)){
      e.preventDefault();
      if(!e.repeat&&[' ','arrowup','w'].includes(k))jump();
      held.add(k);
    }
  });
  window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
  const buttons=Array.from(panel.querySelectorAll('[data-move]'));
  function updatePad(id,direction){
    if(direction)pads.set(id,direction);
    else pads.delete(id);
    const active=new Set(pads.values());
    for(const button of buttons)button.classList.toggle('pressed',active.has(button.dataset.move));
  }
  for(const btn of buttons){
    btn.onpointerdown=e=>{
      if(!run||run.paused||e.button!==0)return;
      e.preventDefault();btn.setPointerCapture(e.pointerId);
      updatePad(e.pointerId,btn.dataset.move);
      if(btn.dataset.move==='jump')jump();
    };
    btn.onpointermove=e=>{
      const dir=pads.get(e.pointerId);
      if(!dir||dir==='jump')return;
      // Behåll riktningen i mellanrummet tills tummen tydligt passerat mitten.
      const left=buttons[0].getBoundingClientRect(),right=buttons[1].getBoundingClientRect();
      const midpoint=(left.right+right.left)/2;
      if(dir==='arrowleft'&&e.clientX>midpoint+4)updatePad(e.pointerId,'arrowright');
      if(dir==='arrowright'&&e.clientX<midpoint-4)updatePad(e.pointerId,'arrowleft');
    };
    btn.onpointercancel=btn.onpointerup=btn.onlostpointercapture=e=>updatePad(e.pointerId,null);
    btn.oncontextmenu=e=>e.preventDefault();
  }
  function platforms(level=run.lvl){
    if(easy.checked)return [[0,420]];
    const floor=gaps[level];
    if(level!==3&&level!==5)return floor;
    const hard=level===5;
    const x=210+Math.sin(run.time*(hard?2.45:1.75))*(hard?53:40);
    const half=hard?23:32;
    return [...floor,[x-half,x+half]];
  }
  function draw(){paint(run,platforms,state())}
  function step(dt,axis){
    const c=run;
    const old=platforms();
    c.time+=dt;
    const floor=platforms();
    if(c.rise){
      c.landing=0;
      c.rise+=dt*1.65;
      if(c.rise>=1){checkpoint(c.lvl+1);Lykta.play([330,494],.027)}
      return;
    }
    if(c.ride&&floor[2]&&old[2])c.x+=floor[2][0]-old[2][0];
    const drive=c.lvl%2?-axis:axis;
    if(drive)c.face=Math.sign(drive);
    const reversing=drive*c.vx<0;
    const push=(c.ground?1550:1040)*(reversing?2:1)*dt;
    c.vx+=clamp(drive*169-c.vx,-push,push);
    if(c.buffer>0&&c.coyote>0){
      c.vy=354;c.ground=false;c.ride=false;c.buffer=c.coyote=0;
      Lykta.play([262,392],.017);
    }
    c.buffer=Math.max(0,c.buffer-dt);
    c.x=clamp(c.x+c.vx*dt,30,385);
    const previous=c.y;
    c.vy-=930*dt;c.y+=c.vy*dt;
    const landing=floor.findIndex(([a,b])=>c.x>=a-4&&c.x<=b+4);
    if(previous>=0&&c.y<=0&&landing>=0){
      if(!c.ground){c.landing=.13;Lykta.play([98],.05)}
      c.ground=true;c.vy=c.y=0;c.coyote=.11;
      c.ride=landing===2&&(c.lvl===3||c.lvl===5);
      const beat=Math.floor(c.walk/Math.PI);
      c.walk+=Math.abs(c.vx)*dt/8;
      if(Math.floor(c.walk/Math.PI)!==beat)Lykta.play([beat%2?124:98],.011);
    }else{
      c.ground=c.ride=false;c.coyote=Math.max(0,c.coyote-dt);
    }
    c.landing=Math.max(0,c.landing-dt);
    if(c.y < -85){
      c.falls++;checkpoint(c.lvl);Lykta.play([185,139],.032);
      return;
    }
    if(c.lvl===7&&c.ground&&c.x>=204){
      if(state().beam!==3){state().beam=2;save()}
      close();arrive();return;
    }
    if(c.lvl<7&&c.ground&&c.x>=384){
      c.x=385;c.rise=.001;c.buffer=0;
    }
  }
  function frame(dt,pad){
    if(!run)return;
    if(pad?.pressed(9)){if(run.paused)resume();else pause();return}
    if(run.paused){
      if(pad)padSelect(menu,pad);
      return;
    }
    if(pad?.pressed(0))jump();
    const down=(d,k)=>held.has(d)||held.has(k)||Array.from(pads.values()).includes(d);
    const axis=Number(down('arrowright','d')||pad?.held(15)||pad?.x>.12)-
      Number(down('arrowleft','a')||pad?.held(14)||pad?.x<-.12);
    lag+=Math.min(.1,dt);
    while(run&&lag>=1/120){step(1/120,axis);lag-=1/120}
    if(run)draw();
  }
  return {begin,frame,close,get current(){return run}};
}
