/* Samma dörr används vid nordfasaden och i sakristians öppning.
   Lokalt är +z utsidan och origo ligger mitt på tröskeln. */
function sacristyDoor(texture,granite){
  const door=new THREE.Group(),hinge=new THREE.Group(),handle=new THREE.Group();
  door.name='Sakristians port';
  door.position.set(24,0,-11.06);door.rotation.y=Math.PI;
  door.add(hinge);hinge.position.set(-.646,.07,0);
  hinge.add(handle);handle.position.set(1.115,1.005,.091);

  // Baka ihop de fasta beslagen per rörlig del.
  function fittings(parent,build){
    const positions=[],normals=[],colors=[];
    function part(geo,color,x,y,z,angle=0){
      const shape=geo.index?geo.toNonIndexed():geo;
      shape.rotateZ(angle);shape.translate(x,y,z);
      positions.push(...shape.attributes.position.array);
      normals.push(...shape.attributes.normal.array);
      const c=new THREE.Color(color);
      for(let i=0;i<shape.attributes.position.count;i++)colors.push(c.r,c.g,c.b);
    }
    const box=(c,w,h,d,x,y,z,a)=>part(new THREE.BoxGeometry(w,h,d),c,x,y,z,a);
    const stud=(c,r,x,y,z)=>part(new THREE.SphereGeometry(r,10,7),c,x,y,z);
    build(box,stud,part);
    const geo=new THREE.BufferGeometry();
    for(const [name,data] of [['position',positions],['normal',normals],['color',colors]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(data,3));
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.18}));
    parent.add(mesh);
  }
  const iron=0x302b29,edge=0x625746,gold=0xd29843;
  fittings(door,box=>{
    for(const sign of [-1,1]){
      box(0x413024,.115,2.38,.19,sign*.704,1.19,.01);
      box(0x835332,.024,2.36,.018,sign*.674,1.21,.112);
    }
    box(0x423126,1.51,.12,.19,0,2.37,.01);
    box(0x94613a,1.38,.022,.03,0,2.32,.11);
  });
  const stone=new THREE.MeshLambertMaterial({map:granite,color:0xfff1d8});
  function block(w,h,d,x,y,z){
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),stone);
    mesh.position.set(x,y,z);door.add(mesh);
  }
  for(const sign of [-1,1])block(.16,2.43,.2,sign*.83,1.215,.018);
  block(1.83,.17,.22,0,2.51,.02);
  block(1.97,.075,.29,0,2.63,.045);
  block(1.86,.075,.34,0,.037,.08);

  const oak=texture(512,1024,(g,w,h)=>{
    let seed=1813;
    const r=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let x=0;x<w;x+=64){
      g.fillStyle=['#7b4627','#794225','#864d29','#905730'][Math.floor(r()*4)];
      g.fillRect(x,0,64,h);
      for(let j=0;j<175;j++){
        const a=x+r()*64,y=r()*h,span=40+r()*440;
        g.strokeStyle=r()<.45?'#ffce821c':'#2d10092d';g.lineWidth=.4+2*r();
        g.beginPath();g.moveTo(a,y);
        g.bezierCurveTo(a+4,y-span*.3,a-4,y-span*.66,a+r()*5,y-span);g.stroke();
      }
      g.fillStyle='#28160f';g.fillRect(x,0,3,h);
      g.fillStyle='#ce8952';g.fillRect(x+3,0,1.5,h);
    }
    const wash=g.createLinearGradient(0,0,0,h);
    for(const [at,col] of [[0,'#1c0c05ad'],[.12,'#250f0500'],[.84,'#250f0500'],[1,'#23151299']])wash.addColorStop(at,col);
    g.fillStyle=wash;g.fillRect(0,0,w,h);
  });
  const panel=new THREE.Mesh(new THREE.BoxGeometry(1.292,2.24,.088),new THREE.MeshLambertMaterial({map:oak}));
  panel.position.set(.646,1.12,0);hinge.add(panel);
  fittings(hinge,(box,stud,part)=>{
    for(const y of [.34,1.86]){
      box(iron,.86,.074,.023,.42,y,.058);
      box(edge,.042,.20,.058,.021,y,.062);
      for(const sign of [-1,1]){
        box(iron,.29,.031,.023,.59,y+sign*.063,.058,sign*.46);
        stud(iron,.033,.72,y+sign*.129,.058);
      }
      box(iron,.105,.105,.025,.86,y,.057,Math.PI/4);
      for(const x of [.1,.29,.48,.86])stud(edge,.017,x,y,.074);
    }
    box(iron,.115,.33,.022,1.115,.95,.056);
    for(const y of [.785,1.115])box(iron,.083,.083,.024,1.115,y,.056,Math.PI/4);
    for(const y of [.79,1.11])stud(gold,.011,1.115,y,.073);
    part(new THREE.TorusGeometry(.045,.009,6,24),gold,1.115,1.005,.075);
    stud(0x110e0b,.019,1.115,.878,.065);
    box(0x100b08,.019,.045,.006,1.115,.85,.07);
  });
  fittings(handle,(box,stud)=>{
    stud(gold,.038,0,0,.018);
    box(gold,.168,.03,.044,-.073,0,.048);
    stud(0xffc36a,.026,-.155,0,.048);
  });
  return {door,hinge,handle};
}

// Korta syntetiserade ljud. Starta varje ljud vid motsvarande rörelse
// så att fotstegen följer kameran även om bildfrekvensen sjunker.
const thresholdCues=[
  [.22,'lock',.16,1480],[.41,'lock',.23,625],[.55,'hinge',1.22,175],
  [1.52,'step',.36,103],[2.04,'step',.38,88],[2.58,'step',.39,96]
];
function thresholdSound(kind,length,hz){
  const rate=24000,data=new Float32Array(Math.round(length*rate));
  let seed=hz,low=0,phase=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate,tau=t/length;
    const noise=(seed=seed*16807%2147483647)/1073741824-1;
    low+=(noise-low)*.12;
    if(kind==='hinge'){
      const pitch=hz+48*Math.sin(5*t)+13*Math.sin(13*t)+3*Math.sin(80*t)+low*35;
      phase+=Math.PI*2*pitch/rate;
      const rasp=Math.sin(phase)+.55*Math.sin(2.04*phase)+.27*Math.sin(4*phase)+low;
      data[i]=.042*rasp*Math.sin(Math.PI*tau)**2*(.74+.26*Math.cos(44*t));
    }else{
      const metal=kind==='lock';
      phase+=Math.PI*2*hz*(1+.5*Math.exp(-t*60))/rate;
      const hit=metal?noise*.12+Math.sin(phase)*.046+Math.sin(phase*2.7)*.03:
        low*.35+Math.sin(phase)*.12+noise*.014;
      data[i]=hit*Math.exp(-tau*7)+low*.05*Math.exp(-Math.abs(t-.084)*43);
    }
    // Korta reflexer från stengolvet och valvet.
    if(i>1130)data[i]+=data[i-1130]*.2;
    if(i>1850)data[i]+=data[i-1850]*.12;
  }
  return data;
}

function sacristyEntrance({portal,room,renderer,finish,audio}){
  const {door,hinge,handle}=portal;
  const outside=door.parent,skip=document.getElementById('skipDoor');
  const overlay=document.getElementById('threshold');
  const startPos=door.position.clone(),cam=room.cam;
  let elapsed=0,active=false,soundIndex=0;
  const playing=new Set();
  // Tillfällig utsida runt öppningen. Kameran går fysiskt in i det riktiga rummet.
  const surround=new THREE.Group();
  const wall=room.backWall.material;
  function slab(w,h,d,x,y,z,m=wall){
    const part=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
    part.position.set(x,y,z);surround.add(part);
  }
  for(const s of [-1,1])slab(7,6,.22,4.22*s,3,2.62);
  slab(1.45,3.6,.22,0,4.2,2.62);
  slab(10,.12,6,0,-.06,5.5,new THREE.MeshLambertMaterial({color:0x736344}));
  const daylight=new THREE.PointLight(0xffe6bc,2.4,4.7,1.4);
  daylight.position.set(-.86,2.5,4.2);surround.add(daylight);
  function pose(t){
    const ease=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
    handle.rotation.z=.38*(ease(.18,.48)-ease(.68,1.1));
    hinge.rotation.y=1.53*ease(.42,1.93);
    const walk=ease(.87,3.16),turn=ease(2.42,3.95);
    const bob=Math.sin(walk*Math.PI*5)*.032;
    const tall=cam.aspect<.85;
    const distance=Math.max(2.36,1.56/cam.aspect);
    cam.position.set((tall?.04:.27)*(1-walk)-.12*turn,1.44+.23*turn+bob,1.53+(1.19+distance)*(1-walk)-.97*turn);
    room.look.set((tall?.04:.26)*(1-walk)-3.4*turn,1.18+.46*turn,1.65-3.1*walk+1.15*turn);
    cam.fov=64+6*(1-walk)-(tall?7:20)*turn;cam.lookAt(room.look);cam.updateProjectionMatrix();
    daylight.intensity=2.4*(1-ease(1.42,2.66));
  }
  function play([,kind,len,hz]){
    const ac=audio()?.ac;
    if(!Lykta.sound||!ac||ac.state!=='running')return;
    const samples=thresholdSound(kind,len,hz);
    const source=ac.createBufferSource();
    source.buffer=ac.createBuffer(1,samples.length,24000);
    source.buffer.copyToChannel(samples,0);
    playing.add(source);source.onended=()=>playing.delete(source);
    source.connect(ac.destination);source.start();
  }
  function end(){
    if(!active)return;
    active=false;overlay.hidden=true;
    for(const source of playing)source.stop();
    playing.clear();
    document.body.classList.remove('opening');
    hinge.rotation.y=handle.rotation.z=0;
    outside.add(door);door.position.copy(startPos);door.rotation.y=Math.PI;
    room.scene.remove(surround);room.backWall.visible=true;
    finish();
  }
  skip.onclick=end;
  function start(){
    if(active)return;
    elapsed=soundIndex=0;active=true;
    overlay.style.removeProperty('--frame');
    room.backWall.visible=false;
    room.scene.add(surround,door);door.position.set(0,0,2.72);door.rotation.y=0;
    document.body.classList.add('opening');overlay.hidden=false;
    skip.focus({preventScroll:true});
  }
  function frame(dt,aspect){
    elapsed+=Math.min(.1,dt);
    if(elapsed>=3.95||Summer.reduced.matches){end();return}
    while(soundIndex<thresholdCues.length&&elapsed>=thresholdCues[soundIndex][0]){
      play(thresholdCues[soundIndex++]);
    }
    Summer.letterbox(overlay,3.95-elapsed,.85);
    cam.aspect=aspect;pose(elapsed);
    renderer.render(room.scene,cam);
  }
  return {start,end,frame,get active(){return active}};
}
