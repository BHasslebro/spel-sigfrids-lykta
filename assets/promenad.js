/* Folk som promenerar runt kyrkan: en mamma med barnvagn och en herre på trottoaren.
   Mått i meter. Vagnen rullar mot +z, handtaget sitter bakåt mot den som kör. */
const PRAM={ahead:1.02,grip:[.17,.985,-.64],wheel:.235};

function createPram(software){
  const pram=new THREE.Group(),wheels=[];
  const paint=(color,o={})=>software?new THREE.MeshLambertMaterial({color,side:o.side||THREE.FrontSide}):
    new THREE.MeshStandardMaterial({color,roughness:.8,...o});
  const navy=paint(0x30405e,{roughness:.32,metalness:.1,side:THREE.DoubleSide});
  const canvas=paint(0x37435a,{roughness:.88,side:THREE.DoubleSide});
  const chrome=paint(software?0xaeb4b8:0xdfe3e4,{roughness:.28,metalness:.5});
  const cream=paint(0xd9cda8),leather=paint(0x7a4726),wool=paint(0xcfc6b0,{roughness:1,side:THREE.DoubleSide}),skin=paint(0xe2a583);
  const steel=paint(0x35466a,{roughness:.35,metalness:.3});

  // Delar med samma material slås ihop, så att vagnen bara kostar några ritanrop.
  const parts=new Map();
  function add(geometry,material,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const matrix=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z);
    if(!parts.has(material))parts.set(material,[]);
    parts.get(material).push(geometry.toNonIndexed().applyMatrix4(matrix));
  }
  function build(target){
    for(const [material,list] of parts){
      const merged=new THREE.BufferGeometry();
      for(const name of ['position','normal']){
        const data=new Float32Array(list.reduce((n,g)=>n+g.attributes[name].array.length,0));
        let at=0;
        for(const g of list){data.set(g.attributes[name].array,at);at+=g.attributes[name].array.length}
        merged.setAttribute(name,new THREE.BufferAttribute(data,3));
      }
      const mesh=new THREE.Mesh(merged,material);
      mesh.castShadow=mesh.receiveShadow=true;
      target.add(mesh);
    }
    parts.clear();
  }
  // Yta från en funktion av (u, v) mellan 0 och 1.
  function surface(nu,nv,at){
    const position=[],index=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)position.push(...at(i/nu,j/nv));
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
      const a=j*(nu+1)+i,b=a+nu+1;
      index.push(a,b,a+1,b,b+1,a+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
    g.setIndex(index);g.computeVertexNormals();
    return g;
  }
  const tube=(points,r,closed=false,n=points.length*5)=>new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed),n,r,7,closed);
  const power=(v,p)=>Math.sign(v)*Math.abs(v)**p;

  // Båtformad korg med rundade hörn och uppsvängda ändar.
  const RIM=.9,LENGTH=.48,WIDTH=.235;
  const width=z=>WIDTH*Math.max(0,1-Math.abs(z/LENGTH)**7)**.4;
  const depth=z=>.335*Math.max(0,1-Math.abs(z/LENGTH)**2.7)**.55;
  const rim=z=>RIM+.03*(z/LENGTH)**2;
  const hull=(u,z,grow=0)=>{
    const a=Math.PI*u;
    return [(width(z)+grow)*power(Math.cos(a),.62),rim(z)-(depth(z)+grow)*Math.sin(a)**.75,z];
  };
  const along=v=>-LENGTH*Math.cos(Math.PI*v);
  add(surface(26,30,(u,v)=>hull(u,along(v))),navy);
  // Två linjer i gräddvitt längs varje sida.
  for(const [from,to] of [[.128,.147],[.156,.163]])for(const side of [0,1])
    add(surface(2,30,(u,v)=>{
      const level=from+(to-from)*u;
      return hull(side?1-level:level,LENGTH*.93*(2*v-1),.0025);
    }),paintedLine());
  function paintedLine(){return paintedLine.material||(paintedLine.material=paint(0xe6dab8,{side:THREE.DoubleSide,roughness:.4}))}
  const edge=[];
  for(let i=0;i<28;i++){
    const a=i/28*Math.PI*2;
    edge.push([WIDTH*power(Math.cos(a),.42),RIM+.03*Math.sin(a)**2,LENGTH*power(Math.sin(a),.42)]);
  }
  add(tube(edge,.014,true,110),canvas);

  // Täcke, kudde och ett sovande barn.
  add(surface(16,72,(u,v)=>{
    const x=2*u-1,z=v,round=Math.max(0,1-x**4)*Math.max(0,1-(2*v-1)**6);
    return [x*.215,.865+.075*round+.009*Math.sin(v*17+x*2)*round+.0022*Math.cos(v*150)+.03*Math.exp(-((x*1.7)**2+((v-.62)*4)**2)),-.43+z*.62];
  }),wool);
  const pillow=new THREE.SphereGeometry(1,18,12);pillow.scale(.18,.05,.13);
  add(pillow,wool,0,.92,.3,-.3);
  const head=new THREE.SphereGeometry(.066,18,14);head.scale(1,1.02,1.08);
  add(head,skin,0,.982,.235);
  add(new THREE.SphereGeometry(.072,18,12,0,Math.PI*2,0,Math.PI*.6),wool,0,.985,.246,1.05);

  // Slutna ögon, näsa och mun. Ansiktet är vänt mot mamman.
  const lash=paint(0x4a2c20),face=(x,y)=>[x,.982+y,.235-Math.sqrt(Math.max(0,1-(x/.066)**2-(y/.067)**2))*.0713-.0006];
  for(const s of [-1,1])add(tube([-1,-.4,.4,1].map(k=>face(s*.024+k*.011,-.004-.0035*(1-k*k))),.0014),lash);
  add(tube([face(-.009,-.032),face(0,-.0345),face(.009,-.032)],.0016),paint(0xb5604f));
  add(new THREE.SphereGeometry(.0085,10,8),skin,...face(0,-.016));

  // Suffletten: fem bågar i en solfjäder med duken lätt insjunken mellan dem.
  const pivot=[.93,.1],RIBS=5,OPEN=1.86;
  const hood=(u,v,grow=0)=>{
    const a=Math.PI*u,angle=.03+OPEN*v,sag=1-.028*Math.sin(Math.PI*((v*(RIBS-1))%1));
    const r=(.385+.02*Math.sin(angle)+grow)*sag*Math.sin(a)**.42;
    return [(.243+grow*.5)*power(Math.cos(a),.42),pivot[0]+r*Math.sin(angle),pivot[1]+r*Math.cos(angle)];
  };
  add(surface(28,32,(u,v)=>hood(u,v)),canvas);
  for(let i=1;i<RIBS;i++){
    const points=[];
    for(let k=0;k<=20;k++)points.push(hood(k/20,i/(RIBS-1),.002));
    add(tube(points,i===RIBS-1?.012:.005,false,60),canvas);
  }
  // Fällbeslag på sufflettens sidor.
  for(const s of [-1,1]){
    add(tube([[s*.256,.95,.09],[s*.262,1.07,.13],[s*.258,1.17,.19]],.006),chrome);
    for(const p of [[.95,.09],[1.07,.13],[1.17,.19]])add(new THREE.SphereGeometry(.013,10,8),chrome,s*.262,...p);
  }

  // Handtaget: två böjda rör och ett greppskydd på tvären.
  const [gx,gy,gz]=PRAM.grip;
  for(const s of [-1,1])add(tube([[s*.247,.84,-.2],[s*.25,.845,-.33],[s*.247,.9,-.43],[s*.238,.965,-.53],[s*.225,gy,-.61],[s*.2,gy,gz],[s*.12,gy,gz]],.0105),chrome);
  add(new THREE.CylinderGeometry(.0165,.0165,.36,14),cream,0,gy,gz,0,0,Math.PI/2);

  // Underredet: C-fjädrar, remmar och tvärgående axlar.
  const radius=PRAM.wheel,base=.31,track=.255;
  for(const s of [-1,1]){
    const x=s*.2;
    add(tube([[x,.64,-.39],[x,.66,-.46],[x,.6,-.52],[x,.46,-.525],[x,.34,-.45],[x,.3,-.3],[x,.29,0],[x,.3,.3],[x,.34,.45],[x,.46,.525],[x,.6,.52],[x,.66,.46],[x,.64,.39]],.0105,false,90),steel);
    for(const e of [-1,1]){
      add(new THREE.BoxGeometry(.035,.007,.12),leather,x,.645,e*.355,e*-.18);
      add(tube([[x,radius,e*base],[x,.3,e*.3]],.011),chrome);
      const coil=[];
      for(let i=0;i<=56;i++){const a=i/8*Math.PI*2;coil.push([s*.12+.02*Math.cos(a),.3+.3*i/56,e*.24+.02*Math.sin(a)])}
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil.map(p=>new THREE.Vector3(...p))),110,.0045,5),chrome);
    }
    add(new THREE.BoxGeometry(.006,.3,.03),leather,s*.206,.44,0);
  }
  for(const e of [-1,1]){
    add(new THREE.CylinderGeometry(.009,.009,track*2,10),chrome,0,radius,e*base,0,0,Math.PI/2);
    add(new THREE.CylinderGeometry(.009,.009,.4,8),steel,0,.3,e*.24,0,0,Math.PI/2);
  }
  build(pram);

  // Hjulen har ekrar och rullar lika långt som vagnen.
  add(new THREE.TorusGeometry(radius-.012,.0125,8,40),cream,0,0,0,0,Math.PI/2);
  add(new THREE.TorusGeometry(radius-.028,.006,6,40),chrome,0,0,0,0,Math.PI/2);
  for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2;
    add(new THREE.CylinderGeometry(.0022,.0022,radius-.03,4),chrome,(i%2-.5)*.018,Math.cos(a)*radius*.47,Math.sin(a)*radius*.47,a);
  }
  add(new THREE.CylinderGeometry(.02,.02,.05,14),chrome,0,0,0,0,0,Math.PI/2);
  add(new THREE.SphereGeometry(.017,12,8),chrome,.026);add(new THREE.SphereGeometry(.017,12,8),chrome,-.026);
  const wheel=new THREE.Group();build(wheel);
  for(const x of [-track,track])for(const z of [-base,base]){
    const w=wheel.clone();w.position.set(x,radius,z);pram.add(w);wheels.push(w);
  }
  pram.userData.roll=distance=>{for(const w of wheels)w.rotation.x+=distance/radius};
  return pram;
}

/* Mammans riggade figur. Händerna ligger kvar på handtaget medan kroppen går. */
function bindMother(actor,model,scale){
  let skin;
  model.traverse(o=>{if(o.isSkinnedMesh)skin=o});
  if(!skin)return;
  const {find,joint}=mixamoJoints(model,skin);
  const at=name=>find(name).getWorldPosition(new THREE.Vector3()).multiplyScalar(scale);
  const euler=new THREE.Euler(),pole=new THREE.Vector3(),reach=new THREE.Vector3(),bend=new THREE.Vector3();
  const lower=new THREE.Vector3(),upper=new THREE.Quaternion(),fore=new THREE.Quaternion();
  const arms=['Left','Right'].map((name,i)=>{
    const shoulder=at(name+'Arm'),elbow=at(name+'ForeArm'),wrist=at(name+'Hand');
    return {side:i?-1:1,shoulder,arm:joint(name+'Arm'),elbow:joint(name+'ForeArm'),
      first:elbow.clone().sub(shoulder),second:wrist.clone().sub(elbow)};
  });
  const legs=['Left','Right'].map(s=>({thigh:joint(s+'UpLeg'),knee:joint(s+'Leg'),foot:joint(s+'Foot')}));
  const neck=joint('Neck'),head=joint('Head'),torso=joint('Spine1');
  for(const [name,side] of [['LeftHand',1],['RightHand',-1]])
    for(const finger of ['Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++)
      if(find(name+finger+i))joint(name+finger+i)(0,0,-side*.8);
  function hold(a,drop){
    // Handleden stannar strax bakom och över greppet.
    reach.set(a.side*PRAM.grip[0],PRAM.grip[1]+.035-drop,PRAM.ahead+PRAM.grip[2]-.075).sub(a.shoulder);
    const l1=a.first.length(),l2=a.second.length();
    const d=Math.min(reach.length(),l1+l2-.004);
    reach.normalize();
    const along=(l1*l1-l2*l2+d*d)/(2*d),out=Math.sqrt(Math.max(0,l1*l1-along*along));
    pole.set(a.side*.55,-1,-.25);
    pole.addScaledVector(reach,-pole.dot(reach)).normalize();
    bend.copy(reach).multiplyScalar(along).addScaledVector(pole,out);
    upper.setFromUnitVectors(lower.copy(a.first).normalize(),pole.copy(bend).normalize());
    fore.setFromUnitVectors(lower.copy(a.second).normalize(),pole.copy(reach).multiplyScalar(d).sub(bend).normalize());
    euler.setFromQuaternion(upper);a.arm(euler.x,euler.y,euler.z);
    euler.setFromQuaternion(fore.premultiply(upper.invert()));a.elbow(euler.x,euler.y,euler.z);
  }
  skin.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.48,0),.7);
  skin.frustumCulled=true;
  model.scale.setScalar(scale);
  if(actor.userData.body)actor.remove(actor.userData.body);
  actor.add(model);
  actor.userData.pose=(phase,amount,look)=>{
    const swing=Math.sin(phase)*.3*amount,drop=(1-Math.cos(swing))*.9;
    model.position.y=-drop;
    torso(0,Math.sin(phase)*.03*amount);
    neck(.05,look*.4);head(.1*(1-Math.abs(look)),look*.6);
    legs.forEach((leg,i)=>{
      const a=i?-swing:swing,knee=.05+Math.max(0,a)*1.4;
      leg.thigh(a);leg.knee(knee);leg.foot(-.75*(a+knee));
    });
    for(const a of arms)hold(a,-drop);
  };
  actor.userData.pose(0,0,0);
}

/* Alla går längs sin runda, väjer i god tid och stannar om någon står i vägen. */
function createWalkers({people,pram,avoid}){
  const solids=[];
  for(const w of people){
    Object.assign(w,{i:0,shift:0,pace:1,phase:0,look:0});
    w.f.position.set(w.path[0][0],0,w.path[0][1]);
    const next=w.path[1],p=w.f.position;
    w.f.rotation.y=Math.atan2(next[0]-p.x,next[1]-p.z);
    w.solids=w.pram?[[0,.28],[PRAM.ahead-.27,.34],[PRAM.ahead+.2,.36]]:[[0,.28]];
    for(const s of w.solids)solids.push(s[2]=[0,0,s[1]]);
  }
  const turn=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
  function settle(w){
    const p=w.f.position,s=Math.sin(w.f.rotation.y),c=Math.cos(w.f.rotation.y);
    for(const [ahead,,circle] of w.solids){circle[0]=p.x+s*ahead;circle[1]=p.z+c*ahead}
    if(w.pram){pram.position.set(p.x+s*PRAM.ahead,0,p.z+c*PRAM.ahead);pram.rotation.y=w.f.rotation.y}
  }
  function walk(w,dt){
    const p=w.f.position,[ax,az]=w.path[w.i],[bx,bz]=w.path[(w.i+1)%w.path.length];
    const length=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/length,uz=(bz-az)/length;
    const along=(p.x-ax)*ux+(p.z-az)*uz,front=w.pram?2.2:.85;
    const s=Math.sin(w.f.rotation.y),c=Math.cos(w.f.rotation.y);
    let aside=0,free=1,look=0;
    for(const [index,q] of avoid().entries()){
      const dx=q.x-p.x,dz=q.z-p.z,distance=Math.hypot(dx,dz);
      if(distance>6.5)continue;
      const ahead=dx*ux+dz*uz,inner=((q.x-ax)*uz-(q.z-az)*ux)*w.inside;
      // Positiv inner är sidan in mot kyrkan. Där finns det mest plats att väja.
      if(ahead>-.6&&ahead<6.5&&Math.abs(inner)<1.25)aside=inner>.35?inner-1.3:inner+1.3;
      const near=dx*s+dz*c,across=Math.abs(dx*c-dz*s);
      if(near>0&&across<.95)free=Math.min(free,THREE.MathUtils.clamp((near-front-.35)/.8,0,1));
      if(!index&&distance<4.5&&near>.3)look=THREE.MathUtils.clamp(turn(w.f.rotation.y,Math.atan2(dx,dz)),-.9,.9);
    }
    w.shift+=THREE.MathUtils.clamp(aside*w.inside-w.shift,-dt*.75*w.pace,dt*.75*w.pace);
    w.pace+=(free-w.pace)*Math.min(1,dt*7);
    w.look+=(look-w.look)*Math.min(1,dt*3.5);
    const goal=Math.min(length,along+1.6);
    const tx=ax+ux*goal+uz*w.shift,tz=az+uz*goal-ux*w.shift;
    const step=w.pace<.03?0:w.v*w.pace*dt;
    if(length-along<.45)w.i=(w.i+1)%w.path.length;
    if(step){
      const away=turn(w.f.rotation.y,Math.atan2(tx-p.x,tz-p.z));
      w.f.rotation.y+=away*Math.min(1,dt*2.6*w.pace);
      const heading=w.f.rotation.y;
      p.x+=Math.sin(heading)*step;p.z+=Math.cos(heading)*step;
      w.phase+=step*5.9;
      if(w.pram)pram.userData.roll(step);
    }
    settle(w);
    w.animate(w,Math.min(1,w.pace*1.2));
  }
  people.forEach(settle);
  return {solids,update(dt){for(const w of people)walk(w,dt)}};
}
