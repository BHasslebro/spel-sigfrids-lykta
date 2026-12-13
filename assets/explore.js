/* Styrning, kameraföljning och återupptagning ute på kyrkbacken. */
function controlSettings(){
  const key='sigfrid-controls-v1';
  const defaults={floating:true,mirror:false,tapWalk:true,sensitivity:100};
  const prefs={...defaults,...Lykta.read(key)};
  const form=document.getElementById('steering');
  const range=document.getElementById('sensitivity');
  function apply(){
    document.body.classList.toggle('mirrored',prefs.mirror);
    document.getElementById('sensitivityValue').textContent=prefs.sensitivity+' %';
    for(const input of form.querySelectorAll('input')){
      if(input===range)input.value=prefs.sensitivity;
      else input.checked=prefs[input.id];
    }
  }
  form.addEventListener('input',e=>{
    const input=e.target;
    prefs[input.id]=input===range?input.valueAsNumber:input.checked;
    apply();Lykta.store(key,prefs);
  });
  document.getElementById('defaultControls').onclick=()=>{
    Object.assign(prefs,defaults);apply();Lykta.store(key,prefs);
  };
  apply();return prefs;
}

function createExploration({stick,options,canvas,scene,player,cam,defaults,state,save,click,free,collide}){
  const $=id=>document.getElementById(id);
  const clamp=THREE.MathUtils.clamp;
  const pointers=new Map();
  let gesture=null,manual=false,align=null,pullback=0;
  let changed=false,elapsed=0,still=0,lastPose;
  const readPose=()=>[player.position.x,player.position.z,player.rotation.y,cam.yaw,cam.pitch,cam.dist];
  const pose=state().place;
  const resumed=Array.isArray(pose)&&pose.length===6&&pose.every(Number.isFinite)&&
    Math.abs(pose[0])<=100&&pose[1]>=-80&&pose[1]<=44&&pose[4]>=-.26&&pose[4]<=1.35&&pose[5]>=2.8&&pose[5]<=28;
  if(resumed){
    player.position.set(pose[0],0,pose[1]);collide(player.position);
    player.rotation.y=pose[2];[cam.yaw,cam.pitch,cam.dist]=pose.slice(3);
  }
  lastPose=readPose();
  function storePlace(){
    if(!changed)return;
    state().place=lastPose;
    save();elapsed=0;changed=false;
  }
  function checkpoint(dt){
    const pose=readPose();
    if(pose.some((n,i)=>Math.abs(n-lastPose[i])>.001)){
      lastPose=pose;changed=true;still=0;
    }else still+=dt;
    if(changed){
      elapsed+=dt;
      if(still>.45||elapsed>3)storePlace();
    }
  }
  window.addEventListener('pagehide',storePlace);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)storePlace()});

  // Markeringen står på den sista nåbara punkten, även vid klick i en vägg.
  const pad=new THREE.Group();
  scene.add(pad);pad.visible=false;
  const ring=(inner,outer,color)=>{
    const mesh=new THREE.Mesh(new THREE.RingGeometry(inner,outer,48).rotateX(-Math.PI/2),
      new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false,toneMapped:false}));
    pad.add(mesh);return mesh;
  };
  ring(0,.098,0xffefb8);
  ring(.32,.357,0xffd77b);
  const ripple=ring(.39,.425,0xfff8d4);
  function newPath(goal){
    align=null;manual=false;
    pad.visible=!!goal;
    if(goal)pad.position.set(goal.x,.065,goal.z);
  }
  function cancel(){
    pointers.clear();gesture=null;align=null;stick.reset();
  }
  function center(){
    if(!free())return;
    manual=false;
    align=player.rotation.y+Math.PI;
    Lykta.play([330],.013);
  }
  $('centerView').onclick=center;
  const distance=()=>{
    const [a,b]=pointers.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  };
  canvas.addEventListener('pointerdown',e=>{
    if(!free()||pointers.size>=2||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2)gesture={zoom:distance(),drag:true};
    else{
      const width=canvas.clientWidth,height=canvas.clientHeight;
      const side=options.mirror?width-e.clientX:e.clientX;
      const drive=options.floating&&!stick.active&&e.pointerType==='touch'&&
        side<width*.44&&e.clientY>height*.56;
      gesture={x:e.clientX,y:e.clientY,drag:false,drive,noTap:stick.active};
    }
  });
  canvas.addEventListener('pointermove',e=>{
    if(stick.owns(e)){stick.move(e);return}
    const point=pointers.get(e.pointerId);
    if(!gesture||!point)return;
    const dx=e.clientX-point.x,dy=e.clientY-point.y;
    point.x=e.clientX;point.y=e.clientY;
    if(pointers.size===2){
      const size=distance();
      if(size>4&&gesture.zoom>4)cam.dist=clamp(cam.dist*gesture.zoom/size,2.8,28);
      gesture.zoom=size;return;
    }
    if(!gesture.drag&&Math.hypot(point.x-gesture.x,point.y-gesture.y)<7)return;
    if(gesture.drive&&!stick.active){
      pointers.delete(e.pointerId);
      stick.start(e,{x:gesture.x,y:gesture.y});
      gesture=null;return;
    }
    gesture.drag=true;manual=true;align=null;
    const gain=options.sensitivity/100;
    cam.yaw-=dx*.006*gain;cam.pitch=clamp(cam.pitch+dy*.004*gain,-.26,1.35);
  });
  function end(e){
    if(stick.owns(e)){stick.reset();return}
    if(!pointers.delete(e.pointerId)||pointers.size)return;
    const tap=e.type==='pointerup'&&gesture&&!gesture.drag&&!gesture.noTap&&!stick.active&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<7;
    gesture=null;
    if(tap&&free())click(e);
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,end);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{
    if(!free())return;
    e.preventDefault();cam.dist=clamp(cam.dist*(1+Math.sign(e.deltaY)*.1),2.8,28);
  },{passive:false});
  function frame(dt,now,walking,running){
    const still=Summer.reduced.matches;
    if(!walking)pad.visible=false;
    if(pad.visible){
      const phase=still?0:now%1250/1250;
      ripple.scale.setScalar(1+phase*.75);ripple.material.opacity=(1-phase)*.82;
    }
    if(align!==null||walking&&!manual&&!gesture&&!still){
      const delta=(align??player.rotation.y+Math.PI)-cam.yaw;
      const diff=Math.atan2(Math.sin(delta),Math.cos(delta));
      const k=still?1:1-Math.exp(-dt*(align===null?3.5:12));
      cam.yaw+=diff*k;
      if(align!==null){
        cam.pitch+=(defaults.pitch-cam.pitch)*k;cam.dist+=(defaults.dist-cam.dist)*k;
        if(Math.abs(diff)<.004&&Math.abs(cam.dist-defaults.dist)<.01&&Math.abs(cam.pitch-defaults.pitch)<.005)align=null;
      }
    }
    pullback+=((running&&!still ? .48 : 0)-pullback)*(1-Math.exp(-dt*5));
    checkpoint(dt);
    return cam.dist+pullback;
  }
  function reset(){
    cancel();newPath(null);lastPose=readPose();changed=false;still=elapsed=pullback=0;
  }
  return {resumed,frame,newPath,center,cancel,reset,manualTurn(){manual=true;align=null},get pad(){return pad}};
}

// Läs knappar även när en meny visas. Ett kvarhållet tryck får inte bli ett nytt hopp.
function gamepadReader(){
  let last=[],denied=false;
  function axisPair(axes,index){
    const x=axes[index]||0,y=axes[index+1]||0;
    const length=Math.hypot(x,y);
    if(length<=.17)return [0,0];
    const scale=Math.min(1,(length-.17)/.83)/length;
    return [x*scale,y*scale];
  }
  return ()=>{
    if(denied||!navigator.getGamepads)return null;
    let pad;
    try{pad=Array.from(navigator.getGamepads()).find(Boolean)}
    catch(error){
      // Inbäddade spel kan sakna behörighet för handkontroller.
      if(error.name!=='SecurityError')throw error;
      denied=true;return null;
    }
    if(!pad){last=[];return null}
    const previous=last;
    last=pad.buttons.map(button=>button.pressed);
    const [x,y]=axisPair(pad.axes,0),[rx,ry]=axisPair(pad.axes,2);
    return {x,y,rx,ry,held:i=>last[i],pressed:i=>last[i]&&!previous[i]};
  };
}

// Följ antalet kolumner på skärmen när mobilen vrids.
function moveRuneFocus(direction){
  const grid=document.getElementById('pkeys');
  const keys=Array.from(grid.children);
  const index=keys.indexOf(document.activeElement);
  if(!keys.length||keys[0].disabled)return false;
  const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const step={arrowup:-columns,arrowdown:columns,arrowleft:-1,arrowright:1}[direction];
  if(!step)return false;
  keys[index===-1?0:(index+step+keys.length)%keys.length].focus();
  return true;
}

function padSelect(root,pad){
  if(![0,12,13,14,15].some(pad.pressed))return;
  if(root.id==='puz'){
    const direction=[12,13,14,15].findIndex(i=>pad.pressed(i));
    if(direction>=0&&moveRuneFocus(['arrowup','arrowdown','arrowleft','arrowright'][direction]))return;
  }
  const items=Array.from(root.querySelectorAll('button:not(:disabled),input[type=checkbox]'))
    .filter(el=>el.getClientRects().length);
  if(!items.length)return;
  const index=items.indexOf(document.activeElement);
  const delta=pad.pressed(12)||pad.pressed(14)?-1:pad.pressed(13)||pad.pressed(15)?1:0;
  if(delta)items[index<0?0:(index+delta+items.length)%items.length].focus();
  if(pad.pressed(0)&&index>=0)items[index].click();
}
