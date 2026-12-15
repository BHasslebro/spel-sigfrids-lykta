/* Navigera mellan föremål i rumsordning. Varje vy rymmer både motivet och pekreglagen. */
function sacristyControls(room, use) {
  const $=id=>document.getElementById(id);
  const views={
    // kamerans position, blickpunkt, synfält i stående respektive liggande läge
    lucka:[[-.12,1.67,.56],[-3.4,1.64,-.3],57,44],
    skap:[[-.62,1.55,1.94],[-2.55,1.01,-1.89],56,53],
    avr:[[-.19,1.64,.27],[-.4,1.66,-2.44],50,38],
    lampa:[[.15,1.52,2.1],[0,2.55,0],54,44],
    lada:[[1.24,1.22,.19],[1.55,.61,-1.55],60,40],
    skrin:[[1.68,1.56,-.52],[2.02,.92,-2.08],53,36],
    portratt:[[1.05,1.69,-.88],[3.4,1.86,-1.45],52,41],
    klocka:[[-.75,1.55,.12],[3.2,1.13,.35],53,48]
  };
  const cardView=[[2.02,1.93,-1.47],[2.02,.92,-1.97],58,41];
  const order=Object.keys(views).map(id=>room.hot.findIndex(h=>h.id===id));
  const buttons=new Map();
  const destination=new THREE.Vector3(),focus=new THREE.Vector3();
  let swipe=null, first=true;
  const list=$('sakList');
  function select(index){
    room.sel=index;
    refresh();
    Lykta.play([330],.013);
  }
  for(const index of order){
    const h=room.hot[index],b=document.createElement('button');
    b.type='button';
    b.className='action';
    b.dataset.sak=h.id;
    b.textContent=h.name;
    b.onclick=()=>{list.close();select(index)};
    $('sakHs').append(b);
    buttons.set(index,b);
  }
  function cycle(step){
    select(order[(order.indexOf(room.sel)+step+order.length)%order.length]);
  }
  function refresh(){
    const h=room.hot[room.sel];
    $('sakName').textContent=h.name;
    $('sakCount').textContent=(order.indexOf(room.sel)+1)+' / '+order.length;
    $('sakInspect').setAttribute('aria-label','Undersök '+h.name.toLowerCase());
    for(const [index,b] of buttons)b.setAttribute('aria-pressed',String(index===room.sel));
  }
  // Direkt efter ett svep kan webbläsaren utelämna klicket på nästa tryck.
  function arrow(button,step){
    let press=null;
    button.addEventListener('touchstart',e=>{
      press=e.touches.length===1?e.touches[0].identifier:null;
    },{passive:true});
    button.addEventListener('touchcancel',()=>{press=null});
    button.addEventListener('touchend',e=>{
      const touch=e.changedTouches[0];
      if(touch.identifier!==press||!e.cancelable)return;
      press=null;
      e.preventDefault(); // Endast ett steg även om trycket annars skulle ge ett klick.
      const r=button.getBoundingClientRect();
      if(touch.clientX>=r.left&&touch.clientX<=r.right&&touch.clientY>=r.top&&touch.clientY<=r.bottom)cycle(step);
    },{passive:false});
    button.onclick=()=>cycle(step);
  }
  arrow($('sakPrev'),-1);
  arrow($('sakNext'),1);
  $('sakInspect').onclick=()=>use(room.sel);
  $('sakBrowse').onclick=()=>{
    list.showModal();
    buttons.get(room.sel).focus();
  };
  function render(dt,aspect){
    const [eye,at,tall,wide]=room.inspectCard?cardView:room.inspectKey?[[2.24,1.18,.40],[3.25,aspect<.85?1.04:1.07,.35],53,44]:views[room.hot[room.sel].id];
    const blend=first||Summer.reduced.matches?1:1-Math.exp(-11*dt);
    first=false;
    const cam=room.cam;
    cam.aspect=aspect;
    cam.fov+=((aspect<.85?tall:wide)-cam.fov)*blend;
    cam.position.lerp(destination.fromArray(eye),blend);
    room.look.lerp(focus.fromArray(at),blend);
    cam.updateProjectionMatrix();
    cam.lookAt(room.look);
  }
  function reset(){
    first=true;
    swipe=null;
    refresh();
  }
  const canvas=$('cv');
  function keyInView(){
    return room.inspectKey&&!$('dlg').hidden&&$('dlg').classList.contains('clockKey');
  }
  canvas.addEventListener('pointerdown',e=>{
    if($('sak').hidden||(!$('dlg').hidden&&!keyInView())||!$('lock').hidden||!e.isPrimary)return;
    swipe={x:e.clientX,y:e.clientY,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup',e=>{
    if(swipe?.id!==e.pointerId)return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
    swipe=null;
    if($('sak').hidden||(!$('dlg').hidden&&!keyInView())||!$('lock').hidden||list.open)return;
    if(keyInView()){
      // Utöka den smala nyckelns träffyta till minst 48 bildpunkter.
      if(Math.hypot(dx,dy)>10||room.clock.hinge.rotation.y>-.95)return;
      const rect=canvas.getBoundingClientRect();
      const p=room.clock.key.localToWorld(new THREE.Vector3(0,-.061,0)).project(room.cam);
      const x=rect.left+(p.x+1)*rect.width/2,y=rect.top+(1-p.y)*rect.height/2;
      if(Math.abs(e.clientX-x)<Math.max(24,rect.height*.046)&&Math.abs(e.clientY-y)<Math.max(24,rect.height*.12))
        $('opts').querySelector('.main').click();
      return;
    }
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)cycle(dx<0?1:-1);
    else if(Math.hypot(dx,dy)<10){
      const r=canvas.getBoundingClientRect();
      const p=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
      const ray=new THREE.Raycaster();
      ray.setFromCamera(p,room.cam);
      let obj=ray.intersectObjects(room.hot.map(h=>h.obj),true)[0]?.object;
      while(obj&&obj.userData.hs===undefined)obj=obj.parent;
      if(obj){select(obj.userData.hs);use(room.sel)}
    }
  });
  canvas.addEventListener('pointercancel',()=>{swipe=null});
  return {cycle,refresh,render,reset};
}
