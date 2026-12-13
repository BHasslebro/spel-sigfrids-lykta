/* Styrning, kameraföljning och återupptagning ute på kyrkbacken. */
function createExploration({canvas,scene,player,cam,defaults,state,save,click,free,collide}){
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
    pointers.clear();gesture=null;align=null;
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
    else gesture={x:e.clientX,y:e.clientY,drag:false};
  });
  canvas.addEventListener('pointermove',e=>{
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
    gesture.drag=true;manual=true;align=null;
    cam.yaw-=dx*.006;cam.pitch=clamp(cam.pitch+dy*.004,-.26,1.35);
  });
  canvas.addEventListener('pointerup',e=>{
    if(!pointers.delete(e.pointerId)||pointers.size)return;
    const tap=gesture&&!gesture.drag&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<7;
    gesture=null;
    if(tap&&free())click(e);
  });
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',e=>{if(pointers.has(e.pointerId))cancel()});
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
    pullback+=((running&&!still?.48:0)-pullback)*(1-Math.exp(-dt*5));
    checkpoint(dt);
    return cam.dist+pullback;
  }
  function reset(){
    cancel();newPath(null);lastPose=readPose();changed=false;still=elapsed=pullback=0;
  }
  return {resumed,frame,newPath,center,cancel,reset,manualTurn(){manual=true;align=null},get pad(){return pad}};
}
