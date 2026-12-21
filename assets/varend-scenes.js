/* Östrabo. Kameran och figurerna använder samma tidslinje även om spelaren
   tittar åt ett annat håll under rodden. Avslut och överhopp går samma väg. */
function createPassage({world,people,camera,cam,releaseKeys,stroke,stow,whistle,playWhistle,audio,
                        setNight,stageNight,finish,water,reduced}){
  const V=THREE.Vector3,{lerp,clamp,smootherstep:ease}=THREE.MathUtils,pi=Math.PI;
  const boat=world.boat,skip=document.getElementById('skipPassage'),hint=document.getElementById('lookAround');
  const shore=new V(-21.7,-.32,18.86),pier=world.spots.mooring;
  const route=new THREE.CatmullRomCurve3([shore,new V(-15,-.32,21.3),new V(-6,-.32,25),
    new V(6,-.32,28.6),new V(12,-.32,28.25),new V(15.7,-.32,25),pier]);
  const start=new V(),cameraStart=new V(),lookStart=new V(),walkEnd=new V(),tangent=new V();
  const aim=new V(),eye=new V(),offset=new V();
  let scene='',time=0,boardAt=0,orbit=0,tilt=0,stowed=false;
  function startScene(kind){
    if(scene)return;
    scene=kind;time=orbit=tilt=0;stowed=false;
    releaseKeys();
    const p=people.player.root;
    start.copy(p.position);cameraStart.copy(camera.position);
    lookStart.copy(cam.target);
    if(kind==='boat'){
      // Gunnar lägger aktern intill den vadande spelaren.
      walkEnd.copy(shore).add(offset.set(-1.45,0,-.96));
      walkEnd.y=world.groundAt(walkEnd.x,walkEnd.z);
      boardAt=Math.max(2.5,start.distanceTo(walkEnd)/1.85);
    }
    if(reduced.matches){end();return}
    document.body.classList.add('opening','passage');skip.hidden=false;
  }
  function end(){
    if(!scene)return;
    const kind=scene;
    scene='';skip.hidden=hint.hidden=true;
    document.body.classList.remove('opening','passage');
    water.wake.value=water.embers.value=0;
    whistle.pause();
    const p=people.player;
    p.state.speed=p.state.look=p.state.lookUp=p.state.stepOver=0;p.snapPose('stand');
    if(kind==='boat'){
      const g=people.gunnar;
      g.holdOars(null);g.snapPose('stand');g.state.stepOver=g.state.row=0;
      p.root.position.set(14,.47,21.8);p.root.rotation.set(0,pi,0);
      cam.yaw=0;cam.pitch=.19;cam.dist=4.8;
    }else{
      setNight(1);
      const seat=world.spots.seat;
      p.root.rotation.y=Math.atan2(seat.x-p.root.position.x,seat.z-p.root.position.z);
      cam.yaw=shoreView(p.root.position,seat);cam.pitch=.14;
    }
    cam.target.copy(p.root.position);cam.target.y+=1.45;
    cam.ready=false;releaseKeys();finish(kind);
  }
  skip.onclick=end;
  function pan(dx,dy){
    if(scene!=='boat')return;
    orbit=clamp(orbit-dx*.006,-1.7,1.7);tilt=clamp(tilt+dy*.004,-.11,.48);
  }
  function turn(actor,yaw,dt){
    const r=actor.root.rotation,d=yaw-r.y;
    r.set(0,r.y+Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-7*dt)),0);
  }
  function stepAcross(actor,from,to,u,arc){
    actor.root.position.copy(from).lerp(to,u);
    actor.state.stepOver=Math.sin(pi*u);
    actor.root.position.y+=arc*actor.state.stepOver;
  }
  function sail(dt,now,prev){
    const p=people.player,g=people.gunnar;
    // t=0 när båda har satt sig. Färden varar i 21 s, sedan följer angöringen.
    const t=time-boardAt-1.85,last=prev-boardAt-1.85;
    const approach=ease(time,0,boardAt),climb=ease(time,boardAt,boardAt+1.25);
    const depart=ease(t,-.6,1.8),arrival=ease(t,17.4,21);
    // Mjuk acceleration och inbromsning, jämn fart ute på sjön.
    const distance=t<0?0:t<3?t*t/6:t<18?t-1.5:t<21?18-(21-t)**2/6:18;
    route.getPointAt(distance/18,boat.position);
    route.getTangentAt(distance/18,tangent);
    boat.position.x+=1.85*(1-approach);boat.position.z+=2.74*(1-approach);
    boat.position.y+=.019*Math.sin(now*1.7)*(1-arrival);
    const yaw=lerp(lerp(2*pi-3.76,pi/2,approach),THREE.MathUtils.euclideanModulo(Math.atan2(tangent.x,tangent.z),2*pi),depart);
    boat.rotation.set(.012*Math.sin(now*1.4)*(1-arrival),lerp(yaw,pi,arrival),
      (.022*Math.sin(now*1.8)+.065*Math.sin(pi*climb))*(1-arrival),'YXZ');
    boat.updateMatrixWorld(true);
    water.wake.value=.38*(1-approach)+depart*(1-arrival);
    const glint=ease(t,6.8,8.5)*(1-ease(t,11,12.9));
    water.embers.value=glint;
    if((last<2&&t>=2)||(last<13&&t>=13))playWhistle();
    if(last<9&&t>=9)audio.loon();
    if(last<21&&t>=21)audio.tone(113,.41,.09,'triangle');
    hint.hidden=t<1||t>5.5||Math.abs(orbit)>.05;
    const force=ease(t,-.5,1.5)*(1-ease(t,16.3,18.6));
    if(t<18.6){
      stroke(g,t*pi*.75,force);
      g.state.look=-1.05*(1-approach);g.state.lookUp=.08*(1-approach);
    }else{
      if(!stowed){g.holdOars(null);stowed=true}
      stow(ease(t,18.6,20.35));
      g.state.pose='sit';g.state.row=0;
      g.state.look=-.72*ease(t,18.6,20);
    }
    const aboard=boat.localToWorld(new V(0,.27,-1.4));
    p.state.lift=false;p.state.look=-.62*glint;p.state.lookUp=-.28*glint;
    if(time<boardAt){
      const u=time/boardAt;
      p.root.position.lerpVectors(start,walkEnd,u);
      p.root.position.y=world.groundAt(p.root.position.x,p.root.position.z);
      p.state.speed=start.distanceTo(walkEnd)/boardAt;
      turn(p,Math.atan2(walkEnd.x-start.x,walkEnd.z-start.z),dt);
    }else if(t<22.6){
      p.state.speed=0;
      stepAcross(p,walkEnd,aboard,climb,.69);
      p.state.pose=climb>.78&&t<22.25?'sit':'stand';
      turn(p,lerp(0,boat.rotation.y,ease(climb,.38,.99)),dt);
    }else{
      const u=ease(t,22.6,23.96),walk=ease(t,24,24.8);
      stepAcross(p,aboard,new V(14,.47,22.44),u,.39);
      p.root.position.z-=walk*.64;
      p.state.speed=walk>0&&walk<1?1.1:0;
      turn(p,lerp(pi*1.5,pi,ease(t,23.55,24.34)),dt);
    }
    if(t>=20.55){
      // Gunnar kliver ur först och lämnar plats på bryggan.
      const u=ease(t,21,22.22),walk=clamp((t-22.22)/3.83,0,1);
      g.state.pose='stand';g.state.look=0;
      stepAcross(g,boat.localToWorld(new V(0,.191,.08)),new V(14,.47,20.96),u,.43);
      g.root.position.z-=6.16*walk;g.root.position.x+=1.6*ease(walk,.78,1);
      g.root.position.y=lerp(g.root.position.y,world.groundAt(g.root.position.x,g.root.position.z),ease(walk,.8,1));
      g.state.speed=walk>0&&walk<1?1.65:0;
      turn(g,lerp(-pi/2,-pi,ease(t,21.95,22.65))+ease(walk,.79,1)*.94,dt);
    }else if(stowed){
      boat.localToWorld(g.root.position.set(0,.191,.08));g.root.rotation.set(0,boat.rotation.y-pi,0);
    }
    // En sammanhängande kamerabana från strandkanten runt aktern till sjösidan.
    const narrow=clamp((1.12-camera.aspect)*1.5,0,1);
    const around=ease(t,-.45,6.3),wide=ease(t,10,15),dock=ease(t,17,22);
    const manual=ease(t,-.1,1.5)*(1-ease(t,16,20));
    const azimuth=-2.62+2.42*around+.66*wide-.94*dock+orbit*manual;
    const range=4.7+3.45*wide+3.4*narrow-2*dock;
    aim.copy(boat.position).add(offset.set(-.66,.99+.52*wide,0));
    aim.lerp(p.root.position,.47*(1-ease(t,-1,1)));
    aim.y+=.35*(1-ease(t,-1,1));
    aim.x-=.4*dock;
    eye.copy(aim).add(offset.set(range*Math.sin(azimuth),1.46-1.1*around+2.12*wide+range*tilt*manual,range*Math.cos(azimuth)));
    eye.y=Math.max(.31,eye.y);
    const enter=ease(time,0,1.6),leave=ease(t,22,26.1);
    aim.lerp(lookStart,1-enter).lerp(offset.set(14,1.92,21.8),leave);
    eye.lerp(cameraStart,1-enter).lerp(offset.set(14,1.92+Math.sin(.19)*4.8,21.8+Math.cos(.19)*4.8),leave);
    if(t>=26.1)end();
  }
  function shoreView(p,seat){
    return Math.atan2(p.x-seat.x,p.z-seat.z)+.29*Math.min(1,camera.aspect);
  }
  function twilight(prev,dt){
    const seat=world.spots.seat,p=people.player.root.position;
    const out=ease(time,0,3.8),back=ease(time,5.25,8.9);
    setNight(ease(time,.6,6.6));
    if(prev<2&&time>=2)audio.loon();
    if(prev<3.8&&time>=3.8)stageNight();
    const yaw=shoreView(p,seat);
    if(time>4.5)turn(people.player,Math.atan2(seat.x-p.x,seat.z-p.z),dt);
    aim.lerpVectors(lookStart,offset.set(2,3.54,27),out).lerp(offset.set(p.x,p.y+1.45,p.z),back);
    eye.lerpVectors(cameraStart,offset.set(7,3.12,16.3),out);
    eye.lerp(offset.set(p.x+Math.sin(yaw)*cam.dist*.99,p.y+1.45+cam.dist*.14,p.z+Math.cos(yaw)*cam.dist*.99),back);
    if(time>=8.9)end();
  }
  function update(dt,now){
    const prev=time;time+=dt;
    if(scene==='boat')sail(dt,now,prev);else twilight(prev,dt);
    if(scene){camera.position.copy(eye);camera.lookAt(aim)}
  }
  return {start:startScene,end,pan,update,get active(){return !!scene},get sailing(){return scene==='boat'}};
}
