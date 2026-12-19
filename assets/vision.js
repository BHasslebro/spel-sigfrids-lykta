/* Lyktans minne är en fri gestaltning av berättelsen om Tyke. */
function createVision({stone, grooves, person, water, glow, wood}) {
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
  face.material.emissiveIntensity=1.6;
  scene.add(rune);
  const tyke=person?.clone();
  if(tyke){
    tyke.position.set(-.42,0,-.75);tyke.rotation.y=1.86;
    tyke.traverse(o=>{
      if(o.isMesh)o.material=roof;
      if(['hatt','hatt_kulle','rulle','slips','ansiktsform','sömnad','ögon','ögonbryn','munrörelse'].includes(o.name))o.visible=false;
      if(['ansikte','nasa','ora-1','ora1'].includes(o.name))o.visible=true;
    });
    const hair=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),roof);
    hair.position.set(0,1.69,-.066);
    hair.scale.y=1.38;
    tyke.add(hair);
    const beard=new THREE.Mesh(new THREE.ConeGeometry(.115,.23,10),roof);
    beard.position.set(0,1.54,.088);beard.rotation.x=Math.PI;
    tyke.add(beard);
    const cloak=new THREE.Mesh(new THREE.CylinderGeometry(.2,.44,1.24,10),roof);
    cloak.position.set(0,.84,-.09);tyke.add(cloak);
    scene.add(tyke);
  }
  const foot=new THREE.MeshBasicMaterial({color:0x261d1e,transparent:true,opacity:.58,map:glow,depthWrite:false});
  for(const x of [-.42,.74]){
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.7,3).rotateX(-Math.PI/2),foot);
    shadow.position.set(x,.012,-.36);scene.add(shadow);
  }
  const points=[];
  for(let i=0;i<500;i++)points.push(6*Math.sin(i*22.48),Math.cos(i*13.8)*2.8+2.7,3-i%19);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const sparks=new THREE.Points(geometry,new THREE.PointsMaterial({map:glow,size:.084,transparent:true,
    depthWrite:false,blending:THREE.AdditiveBlending}));
  scene.add(sparks);
  let previous=0;
  return (renderer,aspect,t,speaking)=>{
    // Tyke vänder sig från stenen mot den som lyssnar.
    const dt=Math.min(.1,Math.max(0,t-previous));
    previous=t;
    if(tyke)tyke.rotation.y+=((speaking ? .38 : 1.86)-tyke.rotation.y)*(t?1-Math.exp(-4*dt):1);
    camera.aspect=aspect;
    camera.updateProjectionMatrix();
    const portrait=aspect<.8;
    chapel.position.x=portrait?-1.65:-3.4;
    camera.position.set(0,1.4,portrait?7.3:6);
    camera.lookAt(0,portrait?1.12:1.04,0);
    sparks.position.set(.22*Math.sin(t*.34),.6*Math.sin(t*.6),.21*Math.sin(t));
    lamp.intensity=2.2+.22*Math.sin(t*5);
    renderer.render(scene,camera);
  };
}
