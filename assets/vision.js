/* Lyktans minne är en fri gestaltning av berättelsen om Tyke. */
function createVision({stone, grooves, tyke, water, glow, wood}) {
  const scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0xfaa773,.026);
  scene.background=new THREE.Color(0xffcc88);
  const camera=new THREE.PerspectiveCamera(47,1,.05,160);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(130,32,16),new THREE.ShaderMaterial({
    side:THREE.BackSide,
    vertexShader:`varying vec3 v;
    void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;
    void main(){
      vec3 d=normalize(v);
      float t=smoothstep(-.02,.52,d.y);
      vec3 color=mix(vec3(1.,.51,.19),vec3(.017,.041,.117),pow(t,.52));
      float s=max(0.,dot(d,normalize(vec3(.13,.135,-1.))));
      color+=pow(s,28.)*vec3(.8,.19,.02)+pow(s,680.)*vec3(.7,.5,.18)+smoothstep(.9989,.9991,s);
      gl_FragColor=vec4(color,1.);
      #include <encodings_fragment>
    }`
  }));
  scene.add(sky,new THREE.HemisphereLight(0xffd4bd,0x354366,1.2));
  const sun=new THREE.DirectionalLight(0xffaa47,4);
  sun.position.set(6,5,-11);scene.add(sun);
  const lamp=new THREE.PointLight(0xff9827,2.4,6);
  lamp.position.set(1,1.6,1.5);scene.add(lamp);

  const timber=new THREE.MeshLambertMaterial({color:0x805034,map:wood});
  const roof=new THREE.MeshLambertMaterial({color:0x322535});
  const fire=new THREE.MeshBasicMaterial({color:0xffc054});
  const block=new THREE.BoxGeometry();
  function box(parent,material,x,y,z,w,h,d){
    const piece=new THREE.Mesh(block,material);
    piece.scale.set(w,h,d);
    piece.position.set(x,y,z);
    parent.add(piece);
    return piece;
  }
  const bank=new THREE.MeshLambertMaterial({color:0x354138});
  box(scene,bank,0,-.55,2,70,1.1,14);
  box(scene,bank,-8,-.56,-10,19,1,20);
  const lake=new THREE.Mesh(new THREE.PlaneGeometry(200,150).rotateX(-Math.PI/2),water.material);
  lake.position.set(0,-.17,-40);
  scene.add(lake);

  const chapel=new THREE.Group();
  chapel.position.set(-3.4,-.06,-12.8);
  chapel.rotation.y=.55;
  scene.add(chapel);
  for(let i=0;i<18;i++)box(chapel,timber,0,.1+i*.2,0,4,.196,6);
  for(let i=0;i<14;i++)box(chapel,timber,0,3.7+i*.2,0,4-i*.276,.194,6);
  for(const s of [-1,1]){
    box(chapel,roof,s*1.14,4.87,0,.21,4.22,6.9).rotation.z=s*.62;
    box(chapel,roof,s*1.93,1.86,3,.18,3.76,.25);
    for(const z of [-2,-.5,1])box(chapel,fire,2.01*s,2.24,z,.04,.86,.27);
  }
  box(chapel,roof,0,1.16,3,1.55,2.32,.2);
  box(chapel,fire,0,1.08,3.11,1.2,2.16,.04);
  box(chapel,roof,0,6.88,3.1,.16,2,.15);
  box(chapel,roof,0,7.36,3.1,1.12,.15,.15);
  const forest=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,7),new THREE.MeshLambertMaterial({color:0x162834}),210);
  const dummy=new THREE.Object3D();
  for(let i=0;i<210;i++){
    const height=4+3*Math.sin(i*17)+3*Math.cos(i*.2)**2;
    dummy.scale.set(height*.22,height,height*.22);
    dummy.position.set((i*37%113)-56,height*.5-.3,-32-4*Math.sin(i*8));
    dummy.updateMatrix();
    forest.setMatrixAt(i,dummy.matrix);
  }
  scene.add(forest);
  const rune=stone.clone();
  rune.position.set(.74,0,-.8);rune.rotation.y=-.45;
  const face=rune.children[1];
  face.material=face.material.clone();
  face.material.emissive.set(0xffbf55);
  face.material.emissiveMap=grooves;
  face.material.emissiveIntensity=.69;
  scene.add(rune);
  const pose=tyke&&bindTyke(tyke,scene,wood);
  const fill=new THREE.DirectionalLight(0xfff1de,.64);
  fill.position.set(-2,3,4);
  scene.add(fill);
  const foot=new THREE.MeshBasicMaterial({color:0x261d1e,transparent:true,opacity:.58,map:glow,depthWrite:false});
  for(const x of [-.25,.74]){
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.7,3).rotateX(-Math.PI/2),foot);
    shadow.position.set(x,.012,-.72);scene.add(shadow);
  }
  const points=[];
  for(let i=0;i<500;i++)points.push(6*Math.sin(i*22.48),Math.cos(i*13.8)*2.8+2.7,3-i%19);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const sparks=new THREE.Points(geometry,new THREE.PointsMaterial({map:glow,size:.084,transparent:true,
    depthWrite:false,blending:THREE.AdditiveBlending}));
  scene.add(sparks);
  return (renderer,aspect,t,clip,voice,freeHeight)=>{
    pose?.(t,clip,voice);
    // Centrera mötet i den del av bilden som är fri ovanför dialogrutan.
    const visible=THREE.MathUtils.clamp(freeHeight,.24,1);
    const height=Math.max(2.15/aspect,2.28/visible);
    const distance=height/(2*Math.tan(camera.fov*Math.PI/360));
    chapel.position.x=aspect<.8?-3.6:-6.4;
    camera.position.set(.1,1.0,distance-.75);
    camera.setViewOffset(aspect,1,0,(1-visible)/2,aspect,1);
    sparks.position.set(.22*Math.sin(t*.34),.6*Math.sin(t*.6),.21*Math.sin(t));
    lamp.intensity=1.4+.16*Math.sin(t*5);
    renderer.render(scene,camera);
  };
}

// Tyke har ett eget Mixamo-skelett. Verktyget följer handens grepp i världskoordinater.
function bindTyke(model,scene,wood){
  const skin=model.getObjectByProperty('isSkinnedMesh',true);
  const {find,joint}=mixamoJoints(model,skin);
  const spine=joint('Spine1'),head=joint('Head'),neck=joint('Neck');
  const right=joint('RightArm'),elbow=joint('RightForeArm');
  const left=joint('LeftArm'),forearm=joint('LeftForeArm');
  const hand=find('RightHand'),grip=new THREE.Group();
  grip.quaternion.copy(hand.getWorldQuaternion(new THREE.Quaternion())).invert();
  hand.add(grip);
  const palm=new THREE.Object3D();
  palm.position.set(-.061,-.032,.003);
  grip.add(palm);
  model.name='Tyke';
  model.scale.setScalar(1.78/.96045);
  model.position.set(-.25,0,-.75);
  scene.add(model);

  // Låt underkäke och skägg följa talets styrka utan att dra med näsan.
  const geo=skin.geometry,verts=geo.attributes.position;
  const jaw=new THREE.BufferAttribute(new Float32Array(verts.count*3),3);
  for(let i=0;i<verts.count;i++){
    const y=verts.getY(i);
    if(y>.75&&y<.824&&verts.getZ(i)>.05)
      jaw.setY(i,-.006*Math.exp(-((verts.getX(i)/.035)**2))*THREE.MathUtils.smoothstep(.824-y,0,.026));
  }
  // Riggen saknar fingerleder. Böj fingrarna längs en båge runt skaftet.
  const fingers=new THREE.BufferAttribute(new Float32Array(verts.count*3),3);
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
    const length=Math.abs(x)-.436;
    if(length<=0||Math.abs(y-.738)>.045)continue;
    const angle=length/.022,radius=y-.714;
    fingers.setXYZ(i,Math.sign(x)*(Math.sin(angle)*radius-length),
      radius*(Math.cos(angle)-1),-z*.28*THREE.MathUtils.smoothstep(length,0,.045));
  }
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[jaw,fingers];
  skin.updateMorphTargets();

  const hammer=new THREE.Group();
  hammer.name="Tykes hammare";
  const haft=new THREE.Mesh(new THREE.CylinderGeometry(.016,.013,.37,10),
    new THREE.MeshLambertMaterial({map:wood,color:0xbb804a}));
  haft.position.y=.095;
  const iron=new THREE.Mesh(new THREE.BoxGeometry(.145,.065,.068),
    new THREE.MeshLambertMaterial({color:0x514b47}));
  iron.position.y=.24;
  hammer.add(haft,iron);
  scene.add(hammer);
  const rest=new THREE.Vector3(-.14,.036,-.32);
  let prev=null,change=0,from=0,turn=0;
  return (t,clip,voice)=>{
    if(clip!==prev){
      from=turn;change=t;prev=clip;
    }
    const age=t-change;
    const ease=(a,b)=>t?THREE.MathUtils.smoothstep(age,a,b):1;
    turn=THREE.MathUtils.lerp(from,clip?1:0,ease(0,.92));
    const home=clip==='tyke-hem',down=home?ease(.05,.85):0;
    const bow=home?down*(1-ease(.9,1.8)):0;
    const work=1-turn;
    const strike=clip||!t?0:1-ease(0,.19);
    const breath=.014*Math.sin(t*2.7);
    model.rotation.y=1.81-1.6*turn;
    spine(.27*work+bow*.96+breath);
    neck(.13*(1-turn)+.08*bow,-.06*turn);
    head(.18*(1-turn)+.035*voice+breath,-.085*turn,.042*turn);
    right(-.66*work-.19-.04*bow,0,1.38);
    elbow(0,.31+.19*work+.69*strike-.26*bow);
    left(-.05+breath,0,-1.42);
    forearm(0,-.18);
    skin.morphTargetInfluences[0]=t?voice:0;
    skin.morphTargetInfluences[1]=1-down*.78;
    palm.getWorldPosition(hammer.position);
    hammer.position.lerp(rest,down);
    hammer.rotation.set(1.84*work+1.96*turn-down*.39-strike*1.35,(model.rotation.y-.91*turn)*(1-down),-.08*(1-down),'YXZ');
  };
}
