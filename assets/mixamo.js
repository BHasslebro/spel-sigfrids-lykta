function mixamoJoints(model,skin){
  model.updateMatrixWorld(true);
  // Varje ben har egna lokala axlar. Utgå från viloläget i modellens koordinater.
  const find=name=>skin.skeleton.bones.find(b=>b.name.endsWith(name));
  function joint(name){
    const bone=find(name);
    const parent=bone.parent.getWorldQuaternion(new THREE.Quaternion());
    const inverse=parent.clone().invert(),rest=bone.getWorldQuaternion(new THREE.Quaternion());
    const angles=new THREE.Euler(),delta=new THREE.Quaternion();
    return (x,y=0,z=0)=>{
      delta.setFromEuler(angles.set(x,y,z));
      bone.quaternion.copy(inverse).multiply(delta).multiply(rest);
    };
  }
  return {find,joint};
}

/* Översätt spelets gång och mimik till Mixamo-skeletten på kyrkbacken. */
function bindMixamo(actor,model,role,carried){
  const u=actor.userData;
  const mason=role==='murare',hero=role==='hero';
  let skin;
  model.traverse(o=>{if(o.isSkinnedMesh)skin=o});
  if(!skin||!u.rig)return;
  const {find,joint}=mixamoJoints(model,skin);
  const neck=joint('Neck'),head=joint('Head'),torso=joint('Spine1');
  const sides=['Left','Right'].map(s=>({
    arm:joint(s+'Arm'),elbow:joint(s+'ForeArm'),thigh:joint(s+'UpLeg'),
    knee:joint(s+'Leg'),foot:joint(s+'Foot')
  }));
  // Ansiktszoner i respektive modells T-pose.
  const [mouth,eye,brow,scale]={
    hero:[.861,.901,.91,1.71/.999512],
    elsa:[.827,.8735,.885,1.74/.950684],
    murare:[.813,.861,.875,1.82/.946289],
    arch:[.862,.902,.915,1.88/.999512],
    vakt:[.748,.805,.824,1.71/.91748]
  }[role];
  const teacher=role==='elsa',keeper=role==='vakt';
  const geometry=skin.geometry,vertices=geometry.attributes.position;
  function shape(offset){
    const attr=new THREE.BufferAttribute(new Float32Array(vertices.count*3),3);
    for(let i=0;i<vertices.count;i++){
      const x=Math.abs(vertices.getX(i)),y=vertices.getY(i);
      if(vertices.getZ(i)>.03&&x<.05&&y>mouth-.03)attr.setY(i,offset(x,y));
    }
    return attr;
  }
  const bell=x=>Math.exp(-x*x);
  geometry.morphTargetsRelative=true;
  geometry.morphAttributes.position=[
    shape((x,y)=>!teacher?-.006*bell(x/(keeper?.025:.019))*bell((y-mouth+.004)/.012):
      -.006*bell(x/.014)*bell((y-.829)/.013)*THREE.MathUtils.smoothstep(.834-y,0,.003)),
    shape((x,y)=>!teacher?(eye-y)*.83*bell((x-(keeper?.027:.019))/.014)*bell((y-eye)/.009):0),
    shape((x,y)=>.003*bell((x-.02)/.016)*bell((y-brow)/.007))
  ];
  skin.updateMorphTargets();
  const face=teacher?elsaFace(skin.material):(mason||hero)?null:speakerFace(skin.material,mouth,keeper);
  // T-posens utsträckning med marginal för gång och utsträckta armar.
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.48,0),.7);
  skin.frustumCulled=true;
  if(!hero)skin.userData.it=role;
  const gear=hero?attachGear(actor,carried,find,joint,scale):null;
  if(role==="arch")attachPlans(find,joint,scale);
  const grip=mason?attachTrowel(u.slev,find,joint,scale):null;
  model.scale.setScalar(scale);
  // Den gamla figurens leder driver rörelserna men dess geometri lämnar scenen.
  actor.remove(u.body);
  actor.add(model);
  u.poseModel=(plastering=false)=>{
    const r=u.rig,h=r.head.rotation,turn=u.body.rotation.y;
    model.position.copy(u.body.position);
    if(!hero)model.position.y*=.54;
    model.rotation.y=turn*.35;
    torso(hero?(u.weight||0)*.085:0,turn*.65);
    neck(h.x*.35,h.y*.35,h.z*.35);
    head(h.x*.65,h.y*.65,h.z*.65);
    for(let i=0;i<2;i++){
      const b=sides[i],side=i?-1:1;
      const stride=hero?1:.72;
      const leg=u.legs[i].rotation.x*stride,knee=u.knees[i].rotation.x*stride;
      b.thigh(leg);b.knee(knee);b.foot(-.8*(leg+knee));
      const arm=u.arms[i].rotation;
      if(hero){
        const reach=i===1?(carried.visible?.1:.15*Math.max(0,arm.x)):0;
        b.arm(arm.x,0,-side*(1.36-reach));
        b.elbow(0,side*u.elbows[i].rotation.x);
      }else if(!teacher){
        b.arm(arm.x,0,-side*1.35+arm.z);
        b.elbow(0,side*u.elbows[i].rotation.x);
      }else{
        b.arm(arm.x*.76,0,-side*(1.29-Math.abs(arm.z)*.45));
        b.elbow(0,side*u.elbows[i].rotation.x*.75);
      }
    }
    if(gear)gear(turn);
    if(grip)grip(u.slev.visible,plastering);
    const weights=skin.morphTargetInfluences;
    weights[0]=(r.mouth.scale.y-1)/2.25;
    weights[1]=1-r.eye.scale.y;
    if(face)face.set(weights[0],weights[1]);
    weights[2]=(r.eyebrow.position.y-.197)/.012;
  };
  u.poseModel();
}

// Elsas målade ögon saknar tydliga pupiller. Lägg iris, ögonlock och munöppning
// i modellens lokala koordinater så att de följer huden även när huvudet vrids.
function elsaFace(material){
  const expression=new THREE.Vector2();
  material.onBeforeCompile=shader=>{
    shader.uniforms.expression={value:expression};
    shader.vertexShader='varying vec3 facePoint;\n'+shader.vertexShader.replace(
      '#include <morphtarget_vertex>','#include <morphtarget_vertex>\nfacePoint = transformed;');
    shader.fragmentShader='varying vec3 facePoint; uniform vec2 expression;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',`#include <map_fragment>
      if(facePoint.z>.029 && abs(facePoint.x)<.035){
        vec2 p=facePoint.xy*1000.;
        vec2 e=vec2(abs(p.x)-18.,p.y-873.5);
        if(abs(e.x)<11. && abs(e.y)<6.){
          float x=e.x/8.9;
          float y=e.y-.09*e.x;
          float arch=max(0.,1.-x*x);
          float top=arch*(3.25-5.8*expression.y);
          float bottom=-2.55*arch;
          float inside=min(top-y,y-bottom);
          float mask=1.-smoothstep(.85,1.14,length(vec2(x,y/3.65)));
          vec3 lid=vec3(.48,.212,.126)*(.89+.019*y);
          vec3 eye=mix(vec3(.48,.39,.33),vec3(.81,.73,.62),smoothstep(0.,2.8,inside));
          vec2 iris=vec2(abs(p.x)-17.5,p.y-874.);
          float r=length(iris);
          vec3 brown=mix(vec3(.125,.061,.023),vec3(.019,.008,.004),smoothstep(2.4,3.55,r));
          brown=mix(vec3(.008,.004,.002),brown,smoothstep(1.35,1.85,r));
          eye=mix(eye,brown,1.-smoothstep(3.1,3.65,r));
          eye+=vec3(.79)*(1.-smoothstep(.23,.82,length(iris-vec2(-sign(p.x)*1.12,1.1))));
          vec3 color=mix(lid,eye,smoothstep(-.32,.36,inside));
          color=mix(color,vec3(.043,.016,.009),1.-smoothstep(.28,1.06,abs(y-top)));
          diffuseColor.rgb=mix(diffuseColor.rgb,color,mask);
        }
        float open=expression.x;
        float width=13.7-2.1*open;
        float arch=max(0.,1.-pow(abs(p.x)/width,2.));
        float y=p.y-833.6+.5*arch+2.55*open;
        float gap=3.35*open*arch;
        float mask=1.-smoothstep(gap-.46,gap+.45,abs(y));
        vec3 mouth=mix(vec3(.105,.019,.016),vec3(.024,.003,.004),smoothstep(-2.8,.4,y));
        mouth=mix(mouth,vec3(.53,.4,.31),smoothstep(1.28,1.94,y)*smoothstep(.56,.92,open));
        diffuseColor.rgb=mix(diffuseColor.rgb,mouth,mask*smoothstep(0.,.16,arch));
      }`);
  };
  return expression;
}

// Ljudstyrka i talbandet 180–1500 Hz per 50 ms i elsa-halsning.mp3.
// Läs från ljudets speltid så att tysta stavelser och pauser sluts även vid låg fps.
function elsaSpeech(seconds){
  const levels='00269409887209738776699766397888766437457778598552009887537742000069763000764196236011078059765207744643220000000';
  return speechLevel(levels,seconds);
}

// Ljudstyrkan i intro.mp3 från respektive klipps start, 50 ms per värde.
const churchDialogue={
  accuse:'0000037638942107776531189996687899793022189988322111000000002935768875665115510059441057516650661995134794500142000000',
  deny:'00000111896752321110000032101001085568644699844300000002798207887745851942699731004321000000000000',
  question:'0000000012358976787591129877449742299522310233100000000000',
  wonder:'00000000018999765311111110125888977899887873541244210000000000000000000000000000000000',
};
function speechLevel(levels,seconds){
  const t=seconds*20,i=Math.floor(t);
  const a=Number(levels[i]||0),b=Number(levels[i+1]||0);
  return THREE.MathUtils.lerp(a,b,t-i)/9;
}

// Handen är vriden i skelettets viloläge. Använd T-posens axlar för greppet
// och kompensera för figurens skala så att sleven behåller sina mått i meter.
function attachTrowel(tool,find,joint,scale){
  const hand=find('LeftHand'),palm=new THREE.Group();
  palm.quaternion.copy(hand.getWorldQuaternion(new THREE.Quaternion())).invert();
  hand.add(palm);
  palm.add(tool);
  tool.scale.setScalar(1/scale);
  tool.position.set(.063,-.015,.004);
  tool.rotation.set(0,.15,1.35);
  const fingers=[];
  for(const name of ['Index','Middle','Ring','Pinky']){
    for(let i=1;i<=3;i++){
      const bone='LeftHand'+name+i;
      if(find(bone))fingers.push(joint(bone));
    }
  }
  const rest=tool.quaternion.clone(),position=new THREE.Vector3();
  const orientation=new THREE.Quaternion(),pitch=new THREE.Euler();
  return (holding,plastering)=>{
    if(plastering){
      // Sätt spetsen mot putsen (z=9,77). Bladet ligger 71 mm under
      // greppet och spetsen 317 mm framåt i slevens lokala koordinater.
      const reach=tool.getWorldPosition(position).z-9.772;
      const tilt=Math.asin(THREE.MathUtils.clamp(reach/Math.hypot(.317,.071),0,1))-Math.atan2(.071,.317);
      orientation.setFromEuler(pitch.set(tilt-Math.PI/2,Math.PI,0,'YXZ'));
      palm.getWorldQuaternion(tool.quaternion).invert().multiply(orientation);
    }else tool.quaternion.copy(rest);

    for(const curl of fingers)curl(0,0,holding?-.95:-.105);
  };
}

// Ritningen följer höger hand även när arkitekten gestikulerar.
function attachPlans(find,joint,scale){
  const hand=find('RightHand'),plans=new THREE.Group();
  plans.name='Ritningsrulle';
  plans.userData.it='arch';
  plans.quaternion.copy(hand.getWorldQuaternion(new THREE.Quaternion())).invert();
  plans.position.set(-.057,-.016,.005).applyQuaternion(plans.quaternion);
  plans.scale.setScalar(1/scale);
  const paper=new THREE.MeshLambertMaterial({color:0xefe1ba,side:THREE.DoubleSide});
  const band=new THREE.MeshLambertMaterial({color:0x845032});
  function cylinder(radius,length,z,material){
    const part=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,16,1,true),material);
    part.rotation.x=Math.PI/2;
    part.position.z=z;
    part.castShadow=true;
    plans.add(part);
  }
  cylinder(.03,.52,0,paper);
  cylinder(.026,.53,0,paper);
  cylinder(.031,.022,.085,band);
  hand.add(plans);
  for(const finger of ['Index','Middle','Ring','Pinky']){
    for(let i=1;i<=3;i++){
      const name='RightHand'+finger+i;
      if(find(name))joint(name)(0,0,.91);
    }
  }
}

// En smal mörk öppning mellan läpparna följer käken i modellens lokala rum.
function speakerFace(material,mouth,keeper){
  const expression=new THREE.Vector2();
  material.onBeforeCompile=shader=>{
    shader.uniforms.speech={value:expression};
    shader.uniforms.lipCenter={value:new THREE.Vector2(mouth,keeper?.02:.015)};
    shader.vertexShader='varying vec3 lipPoint;\n'+shader.vertexShader.replace(
      '#include <morphtarget_vertex>','#include <morphtarget_vertex>\nlipPoint=transformed;');
    shader.fragmentShader='varying vec3 lipPoint; uniform vec2 speech, lipCenter;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',`#include <map_fragment>
      if(lipPoint.z>.037 && speech.x>.01){
        float x=lipPoint.x/lipCenter.y;
        float y=lipPoint.y-lipCenter.x+.003*speech.x;
        float gap=.0036*speech.x*(1.-x*x);
        float mask=1.-smoothstep(gap-.0006,gap+.0006,abs(y));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.043,.008,.006),mask*min(1.,speech.x*4.));
      }`);
  };
  return expression;
}

// Sommarhjälpens väska följer stegen även när den gamla kroppen är dold.
function attachGear(actor,lamp,find,joint,scale){
  const body=actor.userData.body,bag=body.userData.bag;
  const harness=new THREE.Group(),carrier=new THREE.Group();
  carrier.scale.copy(body.scale);
  carrier.add(bag);
  bag.position.set(-.065,.89,-.202);
  bag.rotation.y=.18;
  const path=new THREE.CatmullRomCurve3([
    [-.09,.92,-.17],[-.035,1.1,-.134],[.04,1.225,-.155],[.117,1.335,-.142],
    [.134,1.382,-.077],[.13,1.382,-.006],[.101,1.34,.073],
    [.035,1.22,.11],[-.035,1.1,.116],[-.126,.95,.084],[-.18,.92,.014],[-.196,.92,-.171]
  ].map(p=>new THREE.Vector3(...p)));
  const strap=new THREE.Mesh(new THREE.TubeGeometry(path,48,.016,8),
    new THREE.MeshStandardMaterial({color:0x552c1c,roughness:.8}));
  harness.add(carrier,strap);
  actor.add(harness);

  const hand=find('RightHand'),pivot=new THREE.Group(),yaw=new THREE.Quaternion();
  pivot.name='Lyktgrepp';
  pivot.quaternion.copy(hand.getWorldQuaternion(yaw)).invert();
  pivot.position.set(-.054,-.014,0).applyQuaternion(pivot.quaternion);
  pivot.scale.setScalar(1/scale);
  hand.add(pivot);
  pivot.add(lamp);
  lamp.rotation.set(0,0,0);
  lamp.position.set(0,-1.119*lamp.scale.y,0);
  const fingers=[];
  for(const finger of ['Index','Middle','Ring','Pinky']){
    for(let i=1;i<=3;i++){
      const name='RightHand'+finger+i;
      if(find(name))fingers.push(joint(name));
    }
  }
  return turn=>{
    harness.position.copy(body.position);
    harness.rotation.y=turn;
    for(const curl of fingers)curl(0,0,lamp.visible?1.04:.21);
    if(!lamp.visible)return;
    // Ringen följer handen, men tyngden drar lyktan lodrätt under greppet.
    hand.getWorldQuaternion(pivot.quaternion).invert().multiply(actor.getWorldQuaternion(yaw));
    pivot.rotateX(-turn*1.6);
    lamp.rotation.x=0;
  };
}
