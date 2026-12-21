/* Scen 1.2. Tiden för reaktioner följer spelet, även om man öppnar dagboken.
   Handlingen går vidare först när spelaren själv tilltalar bröderna. */
function createThreshold({world,people,cam,camera,K,audio,reduced,save,ui,walkTo,talkToBrothers}){
  const V=THREE.Vector3,{clamp,smootherstep:ease}=THREE.MathUtils;
  const {door,beam}=world.spots,mark=door.clone().add(new V(.64,0,0));
  // Från bryggan syns långhusets hörn före dörren. Låt stigen leda runt hörnet.
  const bend=new V(-6.48,world.groundAt(-6.48,-2.25),-2.25);
  const approachPoint=()=>people.player.root.position.z>-2.9&&people.player.root.position.x>-5.9?bend:mark;
  const eye=new V(),aim=new V(),brothers=['vinaman','unaman','sunaman'];
  let elapsed=-1,manual=0,following=false,gestureTime=0;
  let previousClip=null,lineTime=0;
  const angle=d=>Math.atan2(Math.sin(d),Math.cos(d));
  const waiting=()=>elapsed>=0&&elapsed<2.45;
  // Mjuka kontaktskuggor vid porten, även utan skuggkarta.
  const shade=Varend.canvasTexture(64,64,g=>{
    const radial=g.createRadialGradient(32,32,1,32,32,32);
    radial.addColorStop(0,'#000000dc');radial.addColorStop(1,'#00000000');
    g.fillStyle=radial;g.fillRect(0,0,64,64);
  });
  const mat=new THREE.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
  const shadows=new THREE.InstancedMesh(new THREE.PlaneGeometry(.86,.64).rotateX(-Math.PI/2),mat,3);
  shadows.visible=false;world.group.add(shadows);
  function place(P){
    P('vinaman',door.clone().add(new V(1.16,0,-1.23)),-.83);
    P('unaman',door.clone().add(new V(1.16,0,1.19)),-2.16);
    P('sunaman',door.clone().add(new V(.4,0,2.1)),-2.64);
    brothers.forEach((id,i)=>{
      const r=people[id].root.position;
      shadows.setMatrixAt(i,new THREE.Matrix4().makeTranslation(r.x,r.y+.022,r.z));
    });
    shadows.instanceMatrix.needsUpdate=true;
    shadows.visible=true;
  }
  function lift(){
    elapsed=0;manual=cam.manual;following=true;
    // En andhämtning innan de fyra tonerna från sjön får svar.
    audio.hush();
  }
  function approach(){
    if(waiting())return;
    const p=people.player.root.position;
    if(Math.hypot(p.x-mark.x,p.z-mark.z)<.22){
      if(K.paired)talkToBrothers();else lift();
      return;
    }
    // Gå runt den yttersta brodern, inte rakt genom honom. Vanlig styrning avbryter.
    const enter=()=>walkTo(mark,{stop:.13,act:approach});
    if(Math.abs(p.z-mark.z)>.7)walkTo(door.clone().add(new V(-.65,0,0)),{stop:.22,act:enter});
    else enter();
  }
  function followTrail(){
    // Kliv av bryggan först. Ta stigen öster om stenen och lämna lyftet åt spelaren.
    const p=people.player.root.position;
    const route=[];
    if(p.z>12.5&&p.x>12)route.push(new V(14,0,12.25));
    if(p.z>10&&p.x>8)route.push(new V(9.4,0,9.3));
    route.push(bend,new V(-6.48,0,door.z));
    const next=()=>walkTo(route.shift(),route.length?{stop:.22,act:next}:null);
    next();
  }
  function item(){
    if(waiting())return null;
    return {id:'threshold',pos:()=>mark,h:1.55,hit:1.85,r:2.55,act:approach,
      verb:K.paired?'Tala med bröderna':'Lyft lyktan vid porten'};
  }
  function update(dt,speech){
    lineTime=previousClip===speech.clip?lineTime+dt:0;previousClip=speech.clip;
    gestureTime=speech.clip==='vinaman-framtid'?gestureTime+dt:0;
    if(elapsed<0)return;
    const player=people.player;
    if(player.state.speed>.01||cam.manual!==manual)following=false;
    if(player.root.position.distanceTo(mark)>2.6){elapsed=-1;following=false;return}
    const prev=elapsed;elapsed+=dt;
    if(prev<.48&&elapsed>=.48)audio.sing([293.66,739.99,440,739.99],{dur:.38,gap:.08,vol:.026,voices:2});
    if(prev<2.45&&!waiting()){K.paired=true;save();ui()}
  }
  function light(){
    if(elapsed<0||elapsed>4)return 0;
    const peak=(at,width)=>Math.exp(-(((elapsed-at)/width)**2));
    return peak(.93,.18)+.78*peak(1.85,.26)+.24*peak(2.6,.6);
  }
  function pose(a,dt,speech){
    if(!brothers.includes(a.id))return false;
    const {state,root,id}=a,v=id==='vinaman',u=id==='unaman';
    const p=people.player.root.position,r=root.position;
    // Vinaman hör den första tonen. Sedan följer de andra hans blick.
    const looking=elapsed>(v?.12:u?.68:1.1)&&elapsed<(v?2.45:2.1);
    const reach=speech.clip==='vinaman-framtid';
    const seeChurch=speech.clip==='unaman-forgaves';
    const atLamp=looking||(speech.clip==='vinaman-lagor'&&lineTime<1.35)||(u&&seeChurch);
    const listens=speech.actor&&speech.actor!==a&&lineTime>.35&&lineTime<2.8;
    const target=atLamp?beam:reach&&v?people.unaman.root.position:listens?speech.actor.root.position:p;
    const toward=Math.atan2(target.x-r.x,target.z-r.z);
    const yaw=-Math.PI/2+clamp(angle(toward+Math.PI/2),-1.22,1.22);
    const delta=angle(yaw-root.rotation.y);
    const speed=Math.min(1,dt*5);
    const body=atLamp||speech.actor===a||reach?a.home.ry:yaw;
    root.rotation.y+=speed*angle((r.distanceTo(p)>7?a.home.ry:body)-root.rotation.y);
    state.look+=speed*(clamp(delta,-.51,.51)-state.look);
    const down=u&&reach||(!speech.open&&elapsed<0&&r.distanceTo(p)<4.5);
    const nod=u&&(speech.clip==='unaman-behall'||speech.clip==='unaman-hjalpa');
    const dip=nod?-.23*Math.sin(Math.PI*clamp((lineTime-.22)/1.18,0,1)):0;
    state.lookUp+=speed*((atLamp?.29:down?-.37:dip)-state.lookUp);
    if(u)state.reach+=speed*((reach?1-.83*ease(gestureTime,1.7,2.7):0)-state.reach);
    const gesture=reach&&v?ease(gestureTime,.32,.72):id==='sunaman'&&speech.actor===a?.55:0;
    state.gesture+=speed*(gesture-state.gesture);
    return true;
  }
  function view(dt,speech){
    const p=people.player.root.position;
    if(speech.open?p.distanceTo(mark)>.6:!following)return false;
    const tight=camera.aspect<.82;
    if(speech.clip==='vinaman-framtid'){
      // Båda händerna och lyktan i samma bild.
      eye.set(p.x-Math.max(2.55,3.15/camera.aspect),p.y+1.38,p.z+.25);
      aim.set(p.x+.5,p.y+1.18,p.z);
    }else if(speech.open&&speech.actor){
      const a=speech.actor,r=a.root.position,side=Math.sign(r.z-door.z);
      // Se ansiktet förbi spelarens axel. Håll ögonen ovanför svarsalternativen.
      const intimate=speech.clip==='unaman-forgaves'||speech.clip==='unaman-tusen';
      const push=reduced.matches?0:ease(lineTime,0,3.6)*(intimate?.47:.16);
      const distance=(tight?2.05:1.66)-push;
      eye.set(r.x-distance,r.y+1.47,r.z-side*(a.id==='sunaman'?1.42:.82));
      aim.set(r.x,r.y+(a.id==='vinaman'?1.16:1.32),r.z);
    }else{
      const wide=Math.max(2.3,3.03/camera.aspect);
      const back=reduced.matches||speech.open?wide:tight?
        THREE.MathUtils.lerp(wide,3.55,ease(elapsed,.55,2)):wide+.52*(1-ease(elapsed,.25,3.5));
      eye.set(p.x-back,p.y+1.24,p.z+back*.36);
      aim.set(p.x+.85,p.y+1.57,p.z+.05);
    }
    const blend=reduced.matches?1:1-Math.exp(-dt*4.2);
    camera.position.lerp(eye,blend);cam.target.lerp(aim,blend);
    camera.lookAt(cam.target);
    if(!speech.open){cam.yaw=-1.24;cam.pitch=.025}
    return true;
  }

  // Behåll figurernas positioner över stegsparningen och låt dem gå till sina nya platser.
  function depart(advance){
    shadows.visible=false;
    const paths={
      vinaman:[],
      unaman:[[-6.72,-5.22],[-6.95,-7.42]],
      sunaman:[[-6.45,-3.3]]
    };
    const from=brothers.map(id=>{
      const r=people[id].root;
      return {position:r.position.clone(),yaw:r.rotation.y};
    });
    advance();
    brothers.forEach((id,i)=>{
      const a=people[id],r=a.root;
      r.position.copy(from[i].position);r.rotation.y=from[i].yaw;
      a.path=paths[id].map(([x,z])=>new V(x,0,z)).concat(a.home.pos);
    });
  }
  function walk(a,dt){
    if(!a.path)return false;
    const r=a.root.position,goal=a.path[0],x=goal.x-r.x,z=goal.z-r.z;
    const d=Math.hypot(x,z),speed=a.id==='vinaman'?1.85:1.38;
    const step=Math.min(d,dt*speed),u=d?step/d:0;
    r.x+=u*x;r.z+=u*z;r.y=world.groundAt(r.x,r.z);
    a.root.rotation.y+=angle(Math.atan2(x,z)-a.root.rotation.y)*Math.min(1,dt*9);
    a.state.speed=speed;a.state.gesture*=1-Math.min(1,dt*6);a.state.reach=0;
    if(d<=step&&a.path.length===1){a.path=null;a.state.gesture=0}
    else if(d<=step)a.path.shift();
    return true;
  }
  return {place,item,followTrail,update,light,pose,view,depart,walk,approachPoint,
    get leaving(){return brothers.some(id=>people[id]?.path)},get lifting(){return elapsed>=0&&elapsed<4.2},
    get watching(){return waiting()},
    resume(p){p.position.copy(mark);p.rotation.y=Math.PI/2;cam.yaw=-1.24;cam.pitch=.025;cam.dist=4}};
}
