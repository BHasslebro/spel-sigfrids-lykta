/* Kapitel 2 · Ljuset över sjön. Främlingen med lyktan och Vilken Gunnar?
   Berättelsen följer docs/kapitel-2.md. Sparas i S.k2 i samma omgång som kapitel 1. */
"use strict";
(()=>{
if(!Lykta.webgl())return;
const $=id=>document.getElementById(id);
const V=THREE.Vector3,MU=THREE.MathUtils;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

// ---------- sparning ----------
const KEY=Saves.current.key;
let S={st:0,inv:[]};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')S=Object.assign(S,s)}catch{}
const fresh=()=>({steg:0,fragat:[],toner:[],sag:null,klocka:false,slut:false});
S.k2=Object.assign(fresh(),S.k2||{});
const K=S.k2;
// Äldre sparningar har Ylvas spår under ett tidigare id.
if(K.spar?.asa){K.spar.ylva=K.spar.asa;delete K.spar.asa}
if(K.bevis==='asa')K.bevis='ylva';
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}

// ---------- 3D ----------
const cv=$('cv'),fig=$('fig');
const touch=matchMedia('(pointer:coarse)').matches;
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!touch});
const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');
const software=dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
const compact=software||touch;
renderer.setPixelRatio(software?.75:Math.min(devicePixelRatio||1,compact?1.2:1.6));
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
renderer.shadowMap.enabled=!software;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xe9b98e,60,330);
const camera=new THREE.PerspectiveCamera(50,1,.1,1600);
const hemi=new THREE.HemisphereLight(0xffd9b5,0x4a5560,.65);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffc48a,1.7);
sun.position.set(-70,22,-55);sun.castShadow=true;sun.shadow.mapSize.setScalar(compact?1024:2048);
Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:220});sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;
scene.add(sun,sun.target);
// Skuggkartan ritas om högst 30 gånger per sekund. Figurer och kamera följer varje bildruta.
sun.shadow.autoUpdate=false;let lastShadow=-Infinity;
// Himlen: midsommarskymning i nordväst som kan glida över i blå natt.
const skyU={morning:{value:0},night:{value:0},sunDir:{value:new V(-.75,.12,-.6).normalize()},time:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float night,time,morning;uniform vec3 sunDir;varying vec3 p;
  float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  float haze(vec2 q){
    vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);
  }
  void main(){
    vec3 dir=normalize(p);float y=max(dir.y,0.);
    vec3 dayTop=vec3(.28,.42,.66),dayHor=vec3(1.,.72,.46);
    dayTop=mix(dayTop,vec3(.21,.48,.74),morning);
    dayHor=mix(dayHor,vec3(1.,.91,.73),morning);
    vec3 nightTop=vec3(.04,.08,.2),nightHor=vec3(.33,.38,.55);
    vec3 top=mix(dayTop,nightTop,night),hor=mix(dayHor,nightHor,night);
    vec3 c=mix(hor,top,pow(y,.55));
    float s=max(dot(p,sunDir),0.);
    c+=mix(vec3(1.,.55,.25),vec3(.5,.45,.6),night)*(pow(s,6.)*.55+pow(s,60.)*.8)*(1.-.5*night);
    // Stråk av tunna moln och en låg måne över den södra stranden.
    vec2 uv=dir.xz*vec2(1.3,4.)/(y+.18)+vec2(time*.013,0.);
    float clouds=haze(uv)*.55+haze(uv*2.7)*.29+haze(uv*6.)*.16;
    float moon=length(dir-normalize(vec3(-.48,.175,1.)));
    c+=night*vec3(.69,.78,1.)*(.46*exp(-moon*10.)+.87*(1.-smoothstep(.021,.024,moon)));
    c=mix(c,mix(vec3(1.,.79,.65),vec3(.57,.63,.81),night),
       .4*smoothstep(.43,.81,clouds)*smoothstep(.01,.13,y));
    // Svag stjärnglimt högt upp när natten är som djupast.
    vec2 g=floor(p.xz/max(p.y,.05)*180.);
    float star=step(.997,h(g))*smoothstep(.07,.45,y)*night*.6*(.6+.4*sin(time*2.+h(g)*40.));
    c+=star;
    if(p.y<0.)c=mix(hor*.7,vec3(.1,.13,.16),clamp(-p.y*4.,0.,1.));
    gl_FragColor=vec4(c,1.);
  }`}));
sky.renderOrder=1;scene.add(sky);

const world=Varend.build(scene,{compact});
const SP=world.spots;
const glowTex=Varend.canvasTexture(128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,246,210,1)');gr.addColorStop(.3,'rgba(255,206,110,.75)');gr.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)});
const glow=(scale,color=0xffffff,opacity=1)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.scale.setScalar(scale);return s};

// Två lyktor: spelarens och den i takbjälken. De fladdrar alltid i takt.
const mine=sigfridLantern({bail:true}),theirs=sigfridLantern({bail:true});
const lamp=mine.lamp;lamp.scale.setScalar(.235);scene.add(lamp);
const lampLight=new THREE.PointLight(0xffb85c,1.1,9,1.6);scene.add(lampLight);
const lampHalo=glow(.67,0xffd28a,.8);scene.add(lampHalo);
theirs.lamp.rotation.y=1.35;theirs.lamp.scale.setScalar(.235);theirs.lamp.position.copy(SP.beam);scene.add(theirs.lamp);
const beamLight=new THREE.PointLight(0xffb85c,1.2,8,1.6);beamLight.position.copy(SP.beam);scene.add(beamLight);
const beamHalo=glow(.67,0xffd28a,.22);beamHalo.position.copy(SP.beam);scene.add(beamHalo);
// Kedjan löper från bygeln till den bärande bjälkens undersida.
const hook=theirs.lamp.userData.gripY*theirs.lamp.scale.y;
const chainLength=world.church.position.y+3.05-SP.beam.y-hook;
const chain=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,chainLength,6),new THREE.MeshBasicMaterial({color:0x2a2018}));
chain.position.copy(SP.beam).y+=hook+chainLength/2;scene.add(chain);
// Midsommarbrasan
const fire=new THREE.Group();fire.position.copy(SP.fire);scene.add(fire);
const fireClock={value:0};
const blaze=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.75).translate(0,.87,0),new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{time:fireClock},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time;varying vec2 p;
  float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
  void main(){
    float x=p.x*2.-1.,y=p.y;
    // Lågorna slits uppåt och vajar mer ju högre de når.
    float lick=n(vec2(x*2.6,y*2.4-time*1.9))*.62+n(vec2(x*6.,y*5.-time*3.3))*.38;
    x+=(n(vec2(time*.8,y*1.7-time))-.5)*.55*y;
    float body=1.-abs(x)*(1.02+1.55*y)-y*.86+(lick-.5)*(.62+1.5*y);
    float heat=smoothstep(.06,.72,body)*smoothstep(0.,.07,y);
    vec3 c=mix(vec3(.85,.13,.02),vec3(1.,.47,.08),smoothstep(.08,.5,heat));
    c=mix(c,vec3(1.,.86,.48),smoothstep(.55,1.,heat));
    gl_FragColor=vec4(c*heat*1.15,1.);
  }`}));
blaze.position.y=.02;blaze.name='Brasan';fire.add(blaze);
const fireGlow=glow(3.1,0xff8a3a,.3);fireGlow.position.y=.7;fire.add(fireGlow);
const embers=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5).rotateX(-Math.PI/2),
  new THREE.MeshBasicMaterial({map:glowTex,color:0xff6a22,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
embers.position.y=.07;fire.add(embers);
// Gnistor som stiger och slocknar
const sparks=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(48),3)),
  new THREE.PointsMaterial({map:glowTex,color:0xffa04a,size:.075,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
sparks.frustumCulled=false;fire.add(sparks);
function burn(t){
  fireClock.value=reduced.matches?0:t;
  blaze.rotation.y=Math.atan2(camera.position.x-SP.fire.x,camera.position.z-SP.fire.z);
  fireGlow.material.opacity=.27+.05*Math.sin(t*9)+.03*Math.sin(t*5.3);
  embers.material.opacity=.75+.2*Math.sin(t*2.1);
  const p=sparks.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=(t*(.16+.05*(i%4))+i*.37)%1,a=i*2.4+t*.7;
    p.setXYZ(i,Math.cos(a)*(.12+.5*u),.4+u*2.6,Math.sin(a)*(.12+.5*u));
  }
  p.needsUpdate=true;
}
const fireLight=new THREE.PointLight(0xff9a48,0,14,1.4);fireLight.position.copy(SP.fire).add(new V(0,1,0));scene.add(fireLight);
const candleGlows=world.candles.map(p=>{const g=glow(.35,0xffd08a,.9);g.position.copy(p);scene.add(g);return g});

// Spegla bara motiv nära vattenytan. En liten separat bild räcker när den
// bryts upp av vågorna. Vänd kamerans x-axel för att behålla rätt sidordning.
const lake=(()=>{
  const mirror=new THREE.PerspectiveCamera(),target=new THREE.WebGLRenderTarget(compact?320:640,compact?192:384);
  const surface=world.water.position.y;
  const reflect=new THREE.Matrix4().makeScale(1,-1,1).setPosition(0,2*surface,0);
  const flipX=new THREE.Matrix4().makeScale(-1,1,1);
  mirror.layers.set(1);mirror.matrixAutoUpdate=false;
  const boatPose=new THREE.Vector4(),wade=new V();
  const amount={value:0};
  function enable(obj){obj.traverse(o=>o.layers.enable(1))}
  for(const obj of [world.boat,world.reeds,world.group.getObjectByName('Båtlänningen'),hemi,sun,lampLight,lamp])enable(obj);
  world.waterMat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{reflection:{value:target.texture},mirrorAmount:amount,
      wake:world.uniforms.wake,embers:world.uniforms.embers,time:world.uniforms.time,boatPose:{value:boatPose},wade:{value:wade},night:skyU.night,morning:skyU.morning});
    const vary='varying vec4 clip; varying vec2 lakeXZ;\n';
    shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      clip=gl_Position;lakeXZ=(modelMatrix*vec4(position,1.)).xz;`);
    shader.fragmentShader=vary+`uniform sampler2D reflection;
      uniform float time,night,morning,mirrorAmount,wake,embers;
      uniform vec4 boatPose;
      uniform vec3 wade;
      `+shader.fragmentShader.replace('#include <output_fragment>',`
      vec2 uv=clip.xy/clip.w*.5+.5;
      vec2 p=lakeXZ;
      vec2 waves=texture2D(normalMap,p*vec2(.21,.76)+vec2(.012,-.056)*time).rg-.5;
      waves+=texture2D(normalMap,p*vec2(.095,.32)+vec2(-.025,.035)*time).rg-.5;
      float wave=waves.y+.032*sin(p.y*16.+sin(p.x*3.)+time*2.7+waves.x*24.)*exp(-clip.w*.04);
      vec2 rel=p-boatPose.xy;
      vec2 hull=vec2(dot(rel,boatPose.wz*vec2(1.,-1.)),dot(rel,boatPose.zw));
      float side=abs(hull.x)+.115*hull.y*hull.y;
      float dist=length(p-wade.xz);
      float rings=.56*sin(31.*dist-time*3.8+waves.x*4.)*exp(-dist*2.5)*wade.y;
      wave+=.16*rings;
      vec4 reflected=texture2D(reflection,vec2(1.-uv.x,uv.y)+vec2(.052*waves.x,.132*wave));
      float horizon=pow(clamp(1.-abs(cameraPosition.y+.02)/length(vViewPosition)+wave*.18,0.,1.),4.);
      vec3 dusk=mix(vec3(.58,.306,.17),vec3(.69,.8,.93),morning);
      vec3 shore=mix(dusk,vec3(.09,.127,.21),night);
      vec3 base=mix(vec3(.026,.093,.116),vec3(.012,.029,.065),night);
      vec3 water=mix(base,shore,horizon*.78)*(1.+wave*.74);
      water+=outgoingLight*.145+reflectedLight.directSpecular*.46;
      vec3 ray=normalize(vec3(p.x-cameraPosition.x,cameraPosition.y+.02,p.y-cameraPosition.z));
      vec3 lunar=ray-normalize(vec3(-.48,.175,1.));
      lunar.x+=waves.x*.71;lunar.y+=wave*.54;
      water+=night*vec3(.39,.55,.82)*exp(-length(lunar*vec3(19.,7.,6.)))*(.69+2.*wave);
      float shade=1.-smoothstep(.59,1.56,side+wave*.48);
      water*=1.-.53*shade-.25*wade.y*exp(-dist*dist*4.);
      water+=vec3(.12,.17,.16)*(max(0.,rings)+smoothstep(.21,.29,wave));
      outgoingLight=mix(water,reflected.rgb*.52+base*.28,reflected.a*mirrorAmount*.79);
      // Två stråk av skum och tre oroliga lågor i vattnet, bara under färden.
      float wakeDist=abs(hull.x)-.52+min(0.,hull.y)*.24+wave*.51;
      float foam=exp(-abs(wakeDist)*11.)*smoothstep(-10.,-1.,hull.y)*(1.-smoothstep(.2,2.4,hull.y));
      outgoingLight+=vec3(.42,.52,.5)*wake*foam*clamp(.24+2.6*wave+.15*sin(12.*hull.y+time*5.),0.,1.);
      if(embers>.0){
        for(int i=0;i<3;i++){
          vec2 light=hull-vec2(-1.36-.17*sin(float(i)*2.),(float(i)-1.)*.89);
          light.x+=wave*.57;
          float d=length(light*vec2(.55,1.35));
          outgoingLight+=vec3(1.,.51,.12)*embers*(exp(-d*8.)+.7*exp(-d*16.))*(1.3+wave*3.);
        }
      }
      #include <output_fragment>`);
  };
  function render(){
    const b=world.boat;
    boatPose.set(b.position.x,b.position.z,Math.sin(b.rotation.y),Math.cos(b.rotation.y));
    const p=player().root;
    wade.copy(p.position);wade.y=p.visible&&!passage.sailing?1-MU.smoothstep(wade.y,-.08,.04):0;
    amount.value=MU.smoothstep(camera.position.z,0,10);
    if(camera.position.z<0||camera.position.y<=surface){amount.value=0;return}
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    mirror.matrix.multiplyMatrices(reflect,camera.matrixWorld).multiply(flipX);
    mirror.matrixWorldNeedsUpdate=true;
    const alpha=renderer.getClearAlpha(),auto=renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate=false;
    renderer.setClearAlpha(0);renderer.setRenderTarget(target);renderer.render(scene,mirror);
    renderer.setRenderTarget(null);renderer.setClearAlpha(alpha);renderer.shadowMap.autoUpdate=auto;
  }
  return {render,enable};
})();

// ---------- figurerna ----------
const CAST={
  player:{carrier:true,name:'Du',model:'hero.glb',rest:.9995,height:1.71,mouth:.861},
  // Egna Meshy-modeller i meter, se docs/kapitel-2.md. face skalar käkens mått från Tykes modellenheter.
  gunnar:{rower:true,startsRowing:K.steg<=1,name:'Gunnar',model:'gunnar.glb',rest:1.8,height:1.8,mouth:1.594,mouthZ:.074,face:1.87},
  tyke:{sharpener:true,name:'Tyke',model:'tyke.glb',rest:.96045,height:1.78,mouth:.79,mouthZ:.05},
  unaman:{name:'Unaman',model:'unaman.glb',rest:1.8,height:1.8,mouth:1.584,mouthZ:.09,face:1.87},
  sunaman:{name:'Sunaman',model:'sunaman.glb',rest:1.76,height:1.76,mouth:1.558,mouthZ:.108,face:1.83},
  vinaman:{name:'Vinaman',model:'vinaman.glb',rest:1.6,height:1.6,mouth:1.391,mouthZ:.08,face:1.67},
  ylva:{name:'Ylva',model:'ylva.glb',rest:1.38,height:1.38,mouth:1.185,mouthZ:.089,face:1.44}
};
const people={};
const order=['player','gunnar','tyke','unaman','sunaman','vinaman','ylva'];
let loaded=false;
async function loadCast(){
  for(const id of order){
    const c=CAST[id];
    try{
      const model=await Rig.load(c.model);
      const a=Rig.actor(model,{...c,name:c.name});
      a.id=id;a.root.visible=id==='player';
      scene.add(a.root);people[id]=a;
      if(id==='player'||id==='gunnar')lake.enable(a.root);
      if(id==='tyke')a.root.add(world.tykeTools);
      a.target=null;a.goal=null;a.home=null;a.heading=0;
    }catch(e){console.warn('Figuren kunde inte byggas',id,e)}
  }
}
const player=()=>people.player;

// ---------- 1959 som tidsskimmer ----------
// Domkyrkan står med koret där träkyrkan står. Koret i kapitel 1 ligger kring x 27,5.
const ghost=new THREE.Group();ghost.name='Kyrkbacken 1959';ghost.visible=false;scene.add(ghost);
ghost.position.set(3-27.5,world.height(0,-6)-.05,-6);
const ghostFace=new THREE.MeshBasicMaterial({color:0x8fcfff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
const ghostLine=new THREE.LineBasicMaterial({color:0xa9dcff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
const towerLamp=glow(5,0xffd88a,0);towerLamp.position.set(-18.4,28.6,10.1);ghost.add(towerLamp);
function loadGhost(){
  for(const name of ['domkyrkan_spiror.glb','stallning.glb']){
    Rig.load(name).then(model=>{
      model.traverse(o=>{
        if(!o.isMesh)return;
        o.material=ghostFace;o.castShadow=o.receiveShadow=false;
        if(name==='domkyrkan_spiror.glb'){
          const edges=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,28),ghostLine);
          o.add(edges);
        }
      });
      ghost.add(model);
    }).catch(e=>console.warn(e));
  }
}
let ghostLevel=0,ghostWant=0;

// Synen: ett kar av trä med tre små ljus som driver ut ur dimman.
const tub=new THREE.Group();tub.name='Karet';tub.visible=false;scene.add(tub);
{
  const staves=new THREE.Mesh(new THREE.CylinderGeometry(.42,.34,.42,14,1,true),new THREE.MeshLambertMaterial({color:0x4b3626,side:THREE.DoubleSide}));
  const lid=new THREE.Mesh(new THREE.CylinderGeometry(.44,.44,.05,14),new THREE.MeshLambertMaterial({color:0x3d2b1e}));lid.position.y=.21;
  const hoop=new THREE.Mesh(new THREE.TorusGeometry(.4,.02,5,20),new THREE.MeshLambertMaterial({color:0x2a211b}));hoop.rotation.x=Math.PI/2;hoop.position.y=.08;
  tub.add(staves,lid,hoop);
  for(let i=0;i<3;i++){const l=glow(.5,0xffe2a0,.95);l.position.set(Math.cos(i*2.1)*.25,.62+.05*i,Math.sin(i*2.1)*.25);tub.add(l)}
  const tl=new THREE.PointLight(0xffcf80,0,7,1.6);tl.position.y=.7;tub.add(tl);tub.userData.light=tl;
}

// Svalor kring kyrkans östgavel
const swallows=[];
{
  const shape=new THREE.Shape();shape.moveTo(0,.12);shape.lineTo(.2,-.02);shape.lineTo(.05,0);shape.lineTo(.07,-.16);shape.lineTo(0,-.05);shape.lineTo(-.07,-.16);shape.lineTo(-.05,0);shape.lineTo(-.2,-.02);shape.closePath();
  const geo=new THREE.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);
  const mat=new THREE.MeshBasicMaterial({color:0x1d2633,side:THREE.DoubleSide});
  for(let i=0;i<4;i++){const b=new THREE.Mesh(geo,mat);b.scale.setScalar(.9);scene.add(b);swallows.push(b)}
}
SP.swallow=new V(6.5,world.height(6.5,-9.5),-9.5);

// ---------- kamera och styrning ----------
const cam={yaw:2.3,pitch:.22,dist:5.2,target:new V(),focus:null,shot:null,look:new V()};
const keys={};
let tapTarget=null,pending=null;
const stick=Summer.joystick($('stick'),()=>{tapTarget=null;pending=null},{floating:true});
$('stick').hidden=!touch;
addEventListener('keydown',e=>{
  if(e.target.closest?.('dialog')||!$('fade').hidden)return;
  if(e.target.closest?.('#tracker button')&&[' ','Enter'].includes(e.key))return;
  const k=e.key.toLowerCase();
  if(passage.active){
    if(k==='escape'||k==='enter'||k===' '){
      e.preventDefault();if(!e.repeat)passage.end();
    }else if(['arrowleft','arrowright','arrowup','arrowdown'].includes(k)){keys[k]=true;e.preventDefault()}
    return;
  }
  if(film.active){if(k==='escape'||k===' '||k==='enter'){e.preventDefault();film.end()}return}
  if(!$('dlg').hidden){
    if([' ','enter','e'].includes(k)){
      e.preventDefault();if(e.repeat)return;
      const a=document.activeElement;
      if($('dlg').contains(a)&&a.tagName==='BUTTON')a.click();else $('opts').lastElementChild?.click();
    }
    if(k==='arrowleft'){e.preventDefault();$('speechBack').click()}
    if(k==='arrowup'||k==='arrowdown'){
      e.preventDefault();const b=[...$('opts').children],i=b.indexOf(document.activeElement);
      b[(i+(k==='arrowup'?-1:1)+b.length)%b.length]?.focus();
    }
    return;
  }
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','z','x'].includes(k)){keys[k]=true;tapTarget=null;pending=null;e.preventDefault();return}
  if((k==='e'||k===' '||k==='enter')&&!e.repeat){e.preventDefault();use();return}
  if(k==='l'&&nearIt?.id==='threshold'&&!K.paired&&!e.repeat){use();return}
  if(k==='l'&&(inReeds()||!$('raise').hidden)){raise();return}
  if(k==='r'){centerCam();return}
  if(k==='j'){openJournal();return}
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
// Svep och dra för att vrida kameran, tryck för att gå.
const pointers=new Map();let drag=null;
cv.addEventListener('pointerdown',e=>{
  if(film.active||!loaded)return;
  cv.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()});
  if(pointers.size===2){const [a,b]=[...pointers.values()];drag={pinch:Math.hypot(a.x-b.x,a.y-b.y),dist:cam.dist}}
});
cv.addEventListener('pointermove',e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(passage.active){passage.pan(dx,dy);p.moved=true;return}
  if(pointers.size===2&&drag){const [a,b]=[...pointers.values()];cam.manual=performance.now();cam.dist=MU.clamp(drag.dist*drag.pinch/Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),2.6,11);return}
  if(Math.hypot(e.clientX-p.x0,e.clientY-p.y0)>8){p.moved=true;cam.yaw-=dx*.0062;cam.pitch=MU.clamp(cam.pitch+dy*.004,-.1,1.05);cam.manual=performance.now()}
});
const endPointer=e=>{
  const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(pointers.size<2)drag=null;
  if(p&&!p.moved&&performance.now()-p.t<500&&e.type==='pointerup')click(e);
};
cv.addEventListener('pointerup',endPointer);cv.addEventListener('pointercancel',endPointer);
cv.addEventListener('wheel',e=>{e.preventDefault();if(passage.active)return;cam.manual=performance.now();cam.dist=MU.clamp(cam.dist*(1+Math.sign(e.deltaY)*.1),2.6,11)},{passive:false});
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function click(e){
  if(passage.active||!$('dlg').hidden||!$('fade').hidden||!loaded)return;
  const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
  ray.setFromCamera(ndc,camera);
  // Personer och föremål först, sedan marken.
  let best=null,bestD=1e9;
  for(const it of interactables()){
    if(it.id==='threshold'){
      const point=threshold.approachPoint();
      const marker=labelEls.get('goal');
      if(marker?.dataset.seen&&marker.style.opacity==='1'){
        const box=marker.getBoundingClientRect();
        if(e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom){
          threshold.followTrail();return;
        }
      }
      if(point!==it.pos()||player().root.position.x>SP.door.x+1.5)continue;
    }
    const p=it.pos();const d=ray.ray.distanceToPoint(p.clone().add(new V(0,it.h??1,0)));
    if(d<(it.hit??.8)&&d<bestD){best=it;bestD=d}
  }
  if(best?.id==='threshold'){best.act();return}
  if(best?.id==='signal'||(inReeds()&&best?.id==='gunnar'&&nearIt?.id==='gunnar')){best.act();return}
  if(best){walkTo(best.pos(),best);return}
  const hit=ray.intersectObject(world.group.getObjectByName('Marken'),false)[0];
  if(hit&&world.walkable(hit.point.x,hit.point.z))walkTo(hit.point,null);
}
function walkTo(p,it){tapTarget=new V(p.x,0,p.z);pending=it}
function centerCam(){cam.yaw=player().root.rotation.y+Math.PI;cam.pitch=.22;cam.manual=performance.now()}
$('center').onclick=centerCam;

// Kollision mot väggar, stenar och personer.
function collide(p,r=.38){
  for(const [x0,x1,z0,z1] of world.colliders){
    if(p.x>x0-r&&p.x<x1+r&&p.z>z0-r&&p.z<z1+r){
      const dx=Math.min(p.x-(x0-r),(x1+r)-p.x),dz=Math.min(p.z-(z0-r),(z1+r)-p.z);
      if(dx<dz)p.x=p.x-x0<x1-p.x?x0-r:x1+r;else p.z=p.z-z0<z1-p.z?z0-r:z1+r;
    }
  }
  const circles=world.circles.concat(Object.values(people).filter(a=>a.id!=='player'&&a.root.visible&&!a.boat).map(a=>[a.root.position.x,a.root.position.z,.45]),vaka.circles());
  for(const [cx,cz,cr] of circles){const dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz),m=cr+r;if(d<m&&d>1e-4){p.x=cx+dx/d*m;p.z=cz+dz/d*m}}
}

// ---------- dialog ----------
const lineVoice=$('lineVoice');
let speech={actor:null,clip:null,open:false};
function L(key,fallback){return typeof repliker==='object'&&repliker[key]?{clip:key,text:repliker[key].text}:fallback}
function voiceLevel(){
  if(!speech.clip||lineVoice.paused)return 0;
  const lv=repliker[speech.clip]?.levels;if(!lv)return 0;
  return (+lv[Math.floor(lineVoice.currentTime*20)]||0)/9;
}
function syncVoice(){if(speech.clip&&(!Lykta.sound||document.hidden))lineVoice.pause();else if(speech.clip&&lineVoice.paused&&!lineVoice.ended)lineVoice.play().catch(()=>{})}
addEventListener('ljud',syncVoice);document.addEventListener('visibilitychange',syncVoice);
const NAMES={gunnar:'Gunnar',tyke:'Tyke',unaman:'Unaman',sunaman:'Sunaman',vinaman:'Vinaman',ylva:'Ylva',grope:'Gröpe',uno:'Uno, 7 år',barn:'Ett av barnen',du:'Du',tanke:'Du tänker',scen:''};
/* lines: [vem, text eller {clip,text}] där vem är en nyckel i NAMES.
   end: svarsval [text, funktion]. Sista valet är huvudvalet. */
// Tyke är en främling med kniv tills han själv eller Gunnar säger vem han är.
const STRANGER='Mannen med kniven';
const tykeKnown=()=>K.steg>5||!!K.tyke;
const introduce=line=>({...(typeof line==='string'?{text:line}:line),reveal(){K.tyke=true;save()}});
const nameOf=id=>id==='tyke'&&!tykeKnown()?STRANGER:NAMES[id];
function talk(lines,end,{onLine}={}){
  releaseKeys();
  const box=$('dlg'),opts=$('opts'),back=$('speechBack'),progress=$('speechProgress');
  let i=0;box.hidden=false;speech.open=true;Lykta.play([440],.02);
  const close=()=>{lineVoice.pause();speech={actor:null,clip:null,open:false};box.hidden=true;cam.focus=null;ui()};
  function show(){
    const [who,content]=lines[i];
    const c=typeof content==='string'?{text:content}:content;
    const unknown=who==='gunnar'&&K.steg===1&&c.clip!=='gunnar-namn';
    c.reveal?.();
    $('who').textContent=unknown?'Roddaren':who==='tyke'?nameOf('tyke'):who==='grope'&&K.steg===4?'Gästen':NAMES[who]??who;
    box.classList.toggle('thought',who==='tanke');
    $('txt').innerHTML=who==='tanke'||who==='scen'?'<i>'+c.text+'</i>':c.text;
    speech.actor=people[who]||null;speech.clip=c.clip||null;
    if(speech.actor)cam.focus=speech.actor;
    lineVoice.pause();
    if(c.clip){lineVoice.src='assets/repliker/'+c.clip+'.mp3';syncVoice()}
    onLine?.(i,who);c.cue?.();
    progress.replaceChildren();
    if(lines.length>1)lines.forEach((_,n)=>{const d=document.createElement('i');d.classList.toggle('read',n<=i);progress.append(d)});
    back.hidden=i===0;
    opts.replaceChildren();
    const more=i<lines.length-1;
    const list=more?[['Fortsätt',null]]:(end||[['Okej',null]]);
    opts.classList.toggle('choices',list.length>1);
    list.forEach(([label,fn],n)=>{
      const b=document.createElement('button');b.textContent=label;if(n===list.length-1)b.className='main';
      b.onclick=()=>{if(more){i++;show();return}close();fn?.()};
      opts.append(b);
    });
    opts.lastElementChild.focus({preventScroll:true});
    $('txt').onclick=more?()=>opts.lastElementChild.click():null;
  }
  back.onclick=()=>{if(i>0){i--;show()}};
  show();
}
function releaseKeys(){for(const k in keys)keys[k]=false;tapTarget=null;pending=null;stick.reset()}
function toast(text,ms=2600){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),ms)}
function fade(text,mid,ms=2600){
  const f=$('fade');f.hidden=false;f.innerHTML=text?'<p>'+text+'</p>':'';
  requestAnimationFrame(()=>f.classList.add('on'));
  setTimeout(()=>{mid?.();setTimeout(()=>{f.classList.remove('on');setTimeout(()=>f.hidden=true,1100)},ms)},1150);
}

// ---------- ljud ----------
const Audio=(()=>{
  let ac=null,master=null,amb=null;
  function ctx(){
    if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();master=ac.createGain();master.connect(ac.destination)}
    if(ac.state==='suspended')ac.resume();
    master.gain.value=Lykta.sound?1:0;
    return ac;
  }
  addEventListener('ljud',()=>{if(master)master.gain.value=Lykta.sound?1:0});
  // Bronsklockan: icke-harmoniska deltoner som klingar av.
  function bell(len=1.2,vol=.22,f=440){
    const a=ctx();if(!a)return;const t=a.currentTime;
    [[.5,1],[1,.8],[1.19,.5],[1.56,.35],[2,.45],[2.51,.2],[3.01,.12]].forEach(([r,g])=>{
      const o=a.createOscillator(),v=a.createGain();o.frequency.value=f*r;o.type='sine';
      v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol*g,t+.005);v.gain.exponentialRampToValueAtTime(.0001,t+len*(1.6-r*.25));
      o.connect(v).connect(master);o.start(t);o.stop(t+len*2);
    });
  }
  // En sjungande röst: sågtand genom formantfilter för ett öppet a.
  function sing(freqs,{dur=.6,gap=.08,voices=1,vol=.09,start=0}={}){
    const a=ctx();if(!a)return 0;let t=a.currentTime+.05+start;
    for(const f of freqs){
      for(let k=0;k<voices;k++){
        const o=a.createOscillator(),lfo=a.createOscillator(),lg=a.createGain(),v=a.createGain();
        o.type='sawtooth';o.frequency.value=f*(1+(k-voices/2)*.004);
        lfo.frequency.value=5+k*.3;lg.gain.value=f*.012;lfo.connect(lg).connect(o.frequency);
        const mix=a.createGain();mix.gain.value=1;
        for(const [ff,q,g] of [[800,6,1],[1150,7,.6],[2900,9,.25]]){const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=ff*(voices>1?1.15:1);bp.Q.value=q;const gg=a.createGain();gg.gain.value=g;o.connect(bp).connect(gg).connect(mix)}
        v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol/voices*1.6,t+.08);v.gain.setValueAtTime(vol/voices*1.6,t+dur-.1);v.gain.linearRampToValueAtTime(0,t+dur);
        mix.connect(v).connect(master);o.start(t);o.stop(t+dur+.05);lfo.start(t);lfo.stop(t+dur+.05);
      }
      t+=dur+gap;
    }
    return t-a.currentTime;
  }
  function tone(f,dur=.7,vol=.08,type='sine'){
    const a=ctx();if(!a)return;const t=a.currentTime;
    const o=a.createOscillator(),v=a.createGain();o.type=type;o.frequency.value=f;
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+.03);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(v).connect(master);o.start(t);o.stop(t+dur+.05);
  }
  // Vattnet som slår mot vassen, och en lom långt ute.
  function ambience(){
    const a=ctx();if(!a||amb)return;
    const n=a.createBuffer(1,a.sampleRate*4,a.sampleRate),d=n.getChannelData(0);
    let b=0;for(let i=0;i<d.length;i++){b=.985*b+.015*(Math.random()*2-1);d[i]=b*3.2}
    const src=a.createBufferSource();src.buffer=n;src.loop=true;
    const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;
    const g=a.createGain();g.gain.value=.0;
    const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=.23;lg.gain.value=.05;lfo.connect(lg).connect(g.gain);
    src.connect(lp).connect(g).connect(master);src.start();lfo.start();
    g.gain.linearRampToValueAtTime(.09,a.currentTime+3);
    amb={g};
  }
  function hush(){
    if(!amb||!Lykta.sound)return;
    const t=ac.currentTime,g=amb.g.gain;
    g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);
    g.linearRampToValueAtTime(.008,t+.36);g.setValueAtTime(.008,t+1.9);
    g.linearRampToValueAtTime(.09,t+4);
  }
  function loon(){
    const a=ctx();if(!a)return;const t=a.currentTime;
    const o=a.createOscillator(),v=a.createGain();o.type='sine';
    o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(780,t+.5);o.frequency.setValueAtTime(780,t+1.3);o.frequency.linearRampToValueAtTime(700,t+2.1);
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.025,t+.3);v.gain.linearRampToValueAtTime(.02,t+1.8);v.gain.linearRampToValueAtTime(0,t+2.3);
    o.connect(v).connect(master);o.start(t);o.stop(t+2.4);
  }
  function oar(volume=1){
    const a=ctx();if(!a)return;const t=a.currentTime;
    const n=a.createBuffer(1,a.sampleRate*.7,a.sampleRate),d=n.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);
    const s=a.createBufferSource();s.buffer=n;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=500;bp.Q.value=.8;
    const v=a.createGain();v.gain.value=.25*volume;s.connect(bp).connect(v).connect(master);s.start(t);
  }
  function scrape(distance){
    if(!Lykta.sound||distance>6)return;
    const a=ctx();if(!a)return;
    const t=a.currentTime,noise=a.createBuffer(1,Math.floor(a.sampleRate*.45),a.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/data.length);
    const src=a.createBufferSource(),bp=a.createBiquadFilter(),gain=a.createGain();
    src.buffer=noise;bp.type='bandpass';bp.Q.value=2;
    bp.frequency.setValueAtTime(1900,t);bp.frequency.linearRampToValueAtTime(3400,t+.45);
    gain.gain.value=.036*(1-distance/6);
    src.connect(bp).connect(gain).connect(master);src.start();
  }
  // Två toner från Hov, med ett fördröjt svar från skogsbrynet.
  function horn(){
    const a=ctx();if(!a)return;
    for(const [delay,freq,volume] of [[0,146.83,.07],[.7,220,.065],[1.16,220,.013]]){
      const start=a.currentTime+delay;
      const osc=a.createOscillator(),filter=a.createBiquadFilter(),gain=a.createGain();
      osc.type='sawtooth';filter.frequency.value=670;
      osc.frequency.setValueAtTime(freq*.96,start);
      osc.frequency.linearRampToValueAtTime(freq,start+.14);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(volume,start+.15);
      gain.gain.exponentialRampToValueAtTime(.0001,start+1.6);
      osc.connect(filter).connect(gain).connect(master);
      osc.start(start);osc.stop(start+1.65);
    }
  }
  return {ctx,bell,sing,tone,ambience,hush,loon,oar,scrape,horn};
})();
const whistle=new window.Audio('assets/gunnars-vissling.mp3');whistle.preload='auto';
addEventListener('ljud',()=>{if(!Lykta.sound)whistle.pause()});
function playWhistle(onBlocked){
  if(!Lykta.sound)return;
  whistle.currentTime=0;
  whistle.play().catch(()=>onBlocked?.());
}
// Psalmens fyra toner, samma som sjögåtan i kapitel 1: D, ljust Fiss, A, ljust Fiss.
const HYMN=[293.66,739.99,440,739.99];
const SOURCES={
  artag:{name:'Årtaget',glyph:'≈',f:HYMN[0],where:'vid båtlänningen'},
  svala:{name:'Svalan',glyph:'⌃',f:HYMN[1],where:'vid korets gavel'},
  klocka:{name:'Klockan',glyph:'◎',f:HYMN[2],where:'vid klockstapeln'},
  vind:{name:'Vinden i björkarna',glyph:'≋',f:HYMN[3],where:'i björkdungen'}
};

// ---------- berättelsen ----------
// ---------- Akt 2 · Vilken Gunnar? ----------
let props;
const morning=()=>K.steg>=8;
const canCompare=()=>K.spar?.ylva||K.spar?.bat;
const caseBook=Budkavel.create({K,save,ui,release:releaseKeys,tone:Audio.tone,read:readStaff});

function atChurch(){
  const p=player().root;
  p.position.copy(SP.door).add(new V(-3.6,0,1.1));
  p.rotation.y=1.86;cam.yaw=-1.28;cam.pitch=.17;
  cam.target.copy(p.position).y+=1.4;
}

function dawn(){
  if(K.steg!==7||!$('fade').hidden)return;
  $('actEnd').close();releaseKeys();
  const wake=()=>{
    nightTarget=nightLevel=0;
    atChurch();startStep(8);moor();
    Audio.sing(HYMN,{dur:.48,gap:.18,vol:.045});
  };
  if(reduced.matches)wake();
  else fade('Midsommardagen. Från kyrkan hörs Ylvas rop.',wake,1350);
}
$('nextDay').onclick=$('daybreak').onclick=dawn;
$('compare').onclick=openJournal;

function morningGoal(){
  if(K.steg===8)return K.runor?'Fortsätt tyda budkaveln':'Ylva ropar vid kyrkdörren';
  if(K.steg===10)return 'Nästa del: Tinget på Hov · Utforska stranden';
  if(K.bevis)return 'Visa Gunnar vad du kommit fram till';
  if(canCompare())return 'Jämför två spår i dagboken';
  return 'Följ Ylva till båtlänningen';
}
function morningEntry(){
  if(K.steg===8)return 'Någon har kilat fast en käpp i dörren under natten. Ylva vill att jag läser runorna.';
  if(K.steg===10)return 'Gunnar tänker gå till tinget. Någon vill att alla på Hov ska känna igen hans namn. Men vems är kroken?';
  if(K.bevis)return 'Jag vet vad jag ska säga om någon pekar ut Gunnar på tinget.';
  return '”Gunnar kallar.” Ylva tänker på sin bror. '+(K.vaka?'Jag tänker på mannen som vägde kalken. ':'')+'Vem har ristat kroken efter orden?';
}
function morningCast(P){
  if(!props)props=world.morningProps($('carving'));
  props.staff.visible=K.steg===8;
  // Gunnar är ute med näten före gryningen och lägger till medan Ylva visar budkaveln.
  world.boat.visible=K.steg!==8;
  P('ylva',K.steg===8?new V(-5.5,0,-4.15):new V(12.7,0,12.1),K.steg===8?-1.66:-2.28);
  P('tyke',SP.tyke,.2,'sit');
  P('gunnar',new V(16.1,0,14.4),-1.6,'stand',K.steg!==8);
  P('unaman',new V(-5.35,0,-7.55),-1);
  P('sunaman',new V(-11.25,0,-.8),1.2);
  P('vinaman',new V(-6.9,0,-8.7),-.5);
}

function askYlva(){
  if(K.runor){caseBook.inspect();return}
  talk([
    ['ylva',L('ylva-kapp','Här! Någon har kilat in en käpp mellan brädorna.')],
    ['scen','En käpp av ljust trä. I skårorna sitter ännu små flisor kvar.'],
    ['ylva',S.inquiry?.choice==='class'?L('ylva-froken','Kan du lära mig läsa, som din fröken gör? Vad står det?'):L('ylva-krok','Kan du läsa det? Vad är det för konstig krok på slutet?')]
  ],[['Ta fram runradskortet',caseBook.inspect]]);
}
function readStaff(){
  talk([
    ['du','Gunnar kallar.'],
    ['ylva',L('ylva-minbror','Min bror? Det är ju far som kallar männen till Hov. Om han tror att Gunnar har gjort det bakom hans rygg …')],
    ...(K.vaka?[['tanke','Gunnar. Jag har träffat två som heter så.']]:[]),
    ['scen','Du ritar av orden och kroken på baksidan av runradskortet. Unaman tar loss käppen.'],
    ['unaman',L('unaman-grim','Grim måste få se den här. Jag tar med den till tinget.')],
    ['ylva',L('ylva-kom','Kom ner till båten. Det är något jag vill visa dig.')]
  ],[['Följ efter Ylva',()=>{
    const leave=()=>{K.spar={kavel:true};startStep(9);cam.yaw=-2.38};
    if(reduced.matches)leave();
    else fade('Ylva springer före, ner mot bryggan.',leave,1100);
  }]]);
}
function note(id,title){
  if(K.spar[id])return;
  K.spar[id]=true;save();ui();
  Audio.tone(493,.42,.045);
  toast('Nytt spår · '+title);
}

// Visa det riktiga föremålet på sin plats. Sikta strax under det så texten får rum.
function inspectTrace(id,title,object,offset,lines){
  const center=object.getWorldPosition(new V());
  if(id==='kalk')center.y+=.13;
  clearTimeout(toast.t);$('toast').classList.remove('show');
  if(camera.aspect<1)offset.multiplyScalar(1/camera.aspect);
  const pos=center.clone().add(offset);
  const look=center.clone();
  look.y-=.105*offset.length();
  const previous=camera.position.clone();
  cam.shot={pos,look};
  camera.position.copy(pos);cam.look.copy(look);
  player().root.visible=lamp.visible=lampHalo.visible=false;
  talk(lines,[[K.spar[id]?'Tillbaka':'Anteckna',()=>{
    player().root.visible=lamp.visible=lampHalo.visible=true;
    cam.shot=null;camera.position.copy(previous);note(id,title);
  }]]);
}

function shoreYlva(){
  talk([
    ['ylva',L('ylva-metspo','Jag bad Gunnar rista mitt namn på mitt metspö en gång. Han fick börja om tre gånger.')],
    ['ylva',L('ylva-fisk','Till slut ritade han en liten fisk. ”Där står det Ylva”, sa han.')],
    ['ylva',L('ylva-marke','Titta på hans eget märke. Det sitter längst fram på båten.')]
  ],[[K.spar.ylva?'Tillbaka':'Anteckna',()=>note('ylva','Ylvas ord')]]);
}
function showGunnar(){
  if(K.steg===10){talk([['gunnar',L('gunnar-hov','Vi ses på Hov. Ta med dig det du ritat av.')]]);return}
  if(!K.bevis){talk([['gunnar',L('gunnar-naten','En budkavle? I mitt namn? Ylva såg mig ge mig ut med näten före gryningen.')]]);return}
  talk([
    ['du',K.bevis==='bat'?'Du ristar en båt på dina saker. På budkaveln var det en krok.':'Ylva berättade om metspöet. Du kan inte rista runor.'],
    ['gunnar',K.bevis==='bat'?L('gunnar-batmarke','Den där båten lärde far mig att rista innan jag fick gå ut själv.'):L('gunnar-lovade','Hon lovade att aldrig berätta det för någon.')],
    ['du','Om någon säger att du ristade budkaveln ska jag berätta vad jag vet.'],
    ['gunnar',L('gunnar-visa','Visa mig kroken.')],
    ['scen','Han vänder din avritning ett halvt varv. Leendet försvinner.'],
    ['gunnar',L('gunnar-dorr','Den har jag sett förut. Ovanför en dörr.')],
    ['scen','Ett horn ljuder från skogen.'],
    ['gunnar',L('gunnar-ting','Far kallar till ting på Hov. Skynda dig.')]
  ],[['Tillbaka till stranden',()=>{startStep(10);hornEnd()}]],{onLine:i=>{if(i===6)Audio.horn()}});
}
// Hornet från Hov avslutar den spelbara delen. Berätta vad spelaren bär med sig.
function hornEnd(){
  $('hornText').textContent='Unaman tar med budkaveln till tinget. Du har ritat av kroken'+
    (K.bevis==='bat'?', och du har sett Gunnars eget märke: en båt.':', och Ylva har berättat att Gunnar inte kan rista runor.');
  $('hornVaka').hidden=!K.vaka;
  $('hornVaka').textContent=K.vaka==='sjung'?'Till tinget kommer också mannen som ställde ifrån sig kalken när barnen sjöng.':'Till tinget kommer också mannen som vägde kalken i handen.';
  releaseKeys();$('hornEnd').showModal();
}
$('stayDay').onclick=()=>$('hornEnd').close();
function morningTalk(near){
  const st=K.steg,say=(id,verb,text)=>near(id,verb,()=>talk([[id,text]]));
  if(st===8){
    say('unaman','Prata med Unaman',L('unaman-kappen','Käppen satt där när jag öppnade för morgonbönen. Jag har inte rört den.'));
    say('tyke','Prata med Tyke',L('tyke-inte-mig','Gäddan är min. Ylva ropade på dig, inte på mig.'));
  }
  say('sunaman','Prata med Sunaman',st===8?L('sunaman-byte','En käpp i dörren och inget bröd till morgonmålet. Det är en dålig byteshandel.'):
    L('sunaman-vers','Jag har försökt skriva en vers om käppen. Ingenting rimmar på budkavel. Det är ett dåligt tecken.'));
  say('vinaman','Prata med Vinaman',st===8?L('vinaman-ingenting','Jag hörde ingenting i natt. Och jag sover bredvid klockan.'):
    L('vinaman-hord','Den som ristade käppen vill bli hörd men inte sedd. Annars hade han ringt i klockan.'));
}
function dayItems(near,list){
  morningTalk(near);
  if(K.steg===8){
    near('ylva','Fråga Ylva om käppen',askYlva,{goal:true});
    list.push({id:'kavel',name:'Budkaveln',pos:()=>SP.door,h:1.5,verb:'Undersök budkaveln',act:askYlva});
    return;
  }
  near('ylva','Fråga Ylva om Gunnar',shoreYlva,{goal:!canCompare()});
  near('gunnar',K.bevis&&K.steg===9?'Visa Gunnar dina spår':'Prata med Gunnar',showGunnar,{goal:!!K.bevis&&K.steg===9});
  near('tyke','Undersök Tykes kniv',()=>inspectTrace('kniv','Tykes kniv',props.knife,new V(.04,.65,.46),[
    ['scen','Det mörkröda på kniven glänser ännu.'],
    ['tyke',L('tyke-gadda','Vad stirrar du på? Har du aldrig sett någon rensa en gädda?')],
    ['scen','Mellan skaftet och bladet sitter ett silverblankt fiskfjäll.'],
    ['tyke',L('tyke-prasterna','Jag tycker inte om prästerna. Men Gunnar tycker om dem. Det räcker för mig.')]
  ]),{name:'Tyke · Kniven'});
  list.push({id:'bat',name:'Båtens märke',pos:()=>SP.jettyEnd,h:.65,r:3.3,
    verb:'Granska märket på stäven',act:()=>inspectTrace('bat','Båtens märke',props.mark,new V(-.82,.22,.07),[
      ['scen','En båt med ett litet segel, ristad djupt i stäven.'],
      ['tanke','Samma båt är skuren i årorna och på flötena till Gunnars nät. På käppen satt en krok.']
    ])});
  list.push({id:'kalk',name:'Silverkalken',pos:()=>SP.door,h:1.3,verb:'Titta in i kyrkan',
    act:()=>inspectTrace('kalk','Silverkalken',props.cup,new V(-1,.35,.08),[
      ['scen','Mellan altarljusen står en kalk av silver.'],
      ...(K.vaka?[
        ['du','Gröpe vägde den i handen på vakan.'],
        ['unaman',L('unaman-skamt','Sunaman berättade det. Han skämtade inte en enda gång.')],
        ['unaman',L('unaman-silver','För det silvret får man en hel gård. Gröpe behövde inte fråga vad det väger.')]
      ]:[
        ['unaman','Gröpe kom hit i går. Han frågade vad kalken vägde.'],
        ['du','Gröpe … Gunnar Gröpe? Vad svarade du?'],
        ['unaman','Att man kan köpa en gård för silvret. Så skulle jag aldrig ha svarat.']
      ])
    ])});
  near('unaman','Prata med Unaman',()=>talk(K.steg===10?[['unaman',L('unaman-minhand','Grim ska få budkaveln ur min hand, inte ur någon annans.')]]:[['unaman',K.sag==='ja'?L('unaman-integlomt','Jag har inte glömt vad du visade mig. Inte ett ord till mina bröder än.'):L('unaman-fragainte','Jag ska inte fråga igen vad du såg. Men du vet var jag finns.')],
    ['unaman',K.vaka==='sjung'?L('unaman-sjong','Barnen säger att du började sjunga när alla andra hade tystnat. De tänker göra likadant nästa gång.'):
      K.vaka==='altare'?L('unaman-altaret','Du ställde dig mellan Gröpe och altaret. Nästa gång kommer han kanske inte ensam.'):
      'Gröpe stod i dörren i går. Han hade bara ögon för kalken på altaret.']]));
}

const ACTS=['Akt 1 · Främlingen med lyktan','Akt 2 · Vilken Gunnar?'];
function goal(){
  switch(K.steg){
    case 0:case 1:return reeds.arrived?'Tala med mannen i båten':reeds.answering?'Båten närmar sig vassen':reeds.ready?'Fånga roddarens uppmärksamhet':'Följ visslingen från sjön';
    case 2:return K.paired?'Tala med bröderna vid porten':'Gå upp till träkyrkans port';
    case 3:return 'Lär dig klockans signal av Unaman';
    case 4:{const n=K.toner.length;return n===0&&!K.sunamanTalat?'Sunaman behöver hjälp vid brasan':n<4?'Lyssna efter psalmens toner ('+n+' av 4)':'Sjung psalmen med Sunaman'}
    case 5:return 'Någon slipar en kniv vid båtlänningen';
    case 6:return K.syn?'Lyft lyktan mot kyrkan':'Gå ner till stranden. Någon sitter vid vattnet.';
    case 7:return 'Unaman vakar vid sjön';
    default:return morningGoal();
  }
}
function entry(){
  if(morning())return morningEntry();
  if(K.steg===2&&K.paired)return 'Jag lyfte lyktan vid porten. Lågan över altargången fladdrade i takt med min.';
  if(K.steg===3&&K.svarVidPorten){
    const memory={tid:'Unaman undrade om jag var trollkarl.',hjalp:'Jag erbjöd min hjälp. Unaman tyckte att de redan hade en lykta för mycket.',namn:'Jag berättade om kyrkan med de två tornen. ”Då var det inte förgäves”, sa Unaman.'};
    return memory[K.svarVidPorten]+' Vinaman fick honom att låta mig behålla lyktan.';
  }
  if(K.steg===5&&K.vaka)return (K.vaka==='sjung'?'Gunnar Gröpe vägde silverkalken i handen på vakan. Jag började sjunga igen, och barnen följde med.':
    'Gunnar Gröpe vägde silverkalken i handen på vakan. Jag ställde mig mellan honom och altaret.')+' Tyke sitter vid båtlänningen.';
  if(K.steg===7&&K.sag==='nej')return 'Jag teg om synen. Unaman förstod ändå. Han stannar.';
  return ['',
    'Jag vaknade i vassen med lyktan i handen. Någon visslade fyra toner ute på sjön.',
    'Mannen i båten heter Gunnar, Grims son. Han som stenen restes efter.',
    'Bröderna har en likadan lykta i takbjälken. När den ena fladdrar, fladdrar den andra.',
    'Sunamans psalm har fyra toner. Barnen har glömt dem.',
    'Barnen sjunger psalmen. Tyke sitter vid båtlänningen.',
    'Natten blir aldrig riktigt mörk vid midsommar.',
    'Unaman har sett karet och de tre ljusen. Han stannar.'][Math.min(K.steg,7)];
}
function placeCast(night=K.steg===6||K.steg===7){
  const P=(id,v,ry,pose='stand',visible=true)=>{
    const a=people[id];if(!a)return;
    a.root.visible=visible;a.boat=false;a.path=null;a.state.look=a.state.lookUp=0;
    if(!visible)return;
    a.root.position.set(v.x,world.groundAt(v.x,v.z),v.z);a.root.rotation.set(0,ry,0);a.state.pose=pose;a.home={pos:a.root.position.clone(),ry};a.target=null;
  };
  if(morning()){morningCast(P);return}
  const door=SP.door;
  // Gunnar
  if(K.steg<=1){people.gunnar&&(people.gunnar.boat=true,people.gunnar.root.visible=true,people.gunnar.state.pose='row')}
  else P('gunnar',new V(15.6,0,SHORE()-1.2),-2.2,'stand',!night);
  P('tyke',SP.tyke,.9,'sit',!night&&(K.steg>=2||passage.sailing));
  if(K.steg<=2){
    threshold.place(P);
  }else if(K.steg===3){
    P('unaman',SP.bell.clone().add(new V(-1,0,.4)),-.6);
    P('vinaman',SP.bell.clone().add(new V(.9,0,.6)),-2.4);
    P('sunaman',SP.fire.clone().add(new V(1.4,0,-1.2)),-2.2);
  }else if(!night){
    P('unaman',door.clone().add(new V(-.6,0,.6)),-1.9);
    P('vinaman',SP.bell.clone().add(new V(.9,0,.6)),-2.4);
    P('sunaman',SP.fire.clone().add(new V(1.5,0,-1.1)),-2.2);
  }else{
    P('unaman',SP.seat.clone().add(new V(0,.05,-.25)),.18,'sit');
    P('sunaman',null,0,'stand',false);P('vinaman',null,0,'stand',false);
  }
  P('ylva',SP.fire.clone().add(new V(-1.3,0,1.2)),.9,'stand',K.steg>=3&&!night);
}
const SHORE=()=>world.SHORE;
function gather(){
  if(K.steg===4||K.steg===5)vaka.load().then(()=>vaka.gather(K.steg===4||K.steg===5)).catch(()=>{});
  else vaka.gather(false);
}
function startStep(n){K.steg=n;save();placeCast();ui();gather()}

// Personer, föremål och platser man kan använda. h = höjd för markören.
function interactables(){
  const list=[],a=people,st=K.steg;
  if(vaka.busy)return list;
  const near=(id,verb,fn,extra={})=>{if(a[id]?.root.visible)list.push({id,name:nameOf(id),verb,pos:()=>a[id].root.position,h:1.9,act:fn,...extra})};
  if(morning()){dayItems(near,list);return list}
  if(st===1&&reeds.ready)list.push({id:'signal',verb:'Ge tecken med lyktan',pos:()=>world.boat.position,h:1.55,hit:2.4,r:Infinity,act:reeds.signal});
  if(st===1&&reeds.arrived)list.push({id:'gunnar',verb:'Prata med mannen i båten',pos:()=>people.gunnar.root.position,h:1.32,r:7.5,act:meetGunnar});
  if(st===2){const item=threshold.item();if(item)list.push(item)}
  if(st===3&&threshold.leaving)return list;
  if(st===3){near('unaman','Prata med Unaman',signal);list.push({id:'bell',name:'Klockan',verb:'Ring i klockan',pos:()=>SP.bell,h:2.6,act:()=>K.klocka?bellLater():signal()})}
  if(st===4){
    near('sunaman',K.toner.length<4?'Prata med Sunaman':'Sjung psalmen med Sunaman',sunaman,{goal:!K.sunamanTalat||K.toner.length===4});
    near('ylva','Prata med Ylva',ylva);
    if(K.sunamanTalat){
      const spot=(id,pos,verb,h=1.2)=>{if(!K.toner.includes(id))list.push({id:'ton-'+id,name:SOURCES[id].name,verb,pos:()=>pos,h,act:()=>listen(id),goal:true,r:3.2})};
      spot('artag',SP.landing.clone().add(new V(0,0,1.2)),'Lyssna på årtaget');
      spot('svala',SP.swallow,'Lyssna på svalorna',3.4);
      spot('klocka',SP.bell,'Lyssna på klockan',2.6);
      spot('vind',SP.birches,'Lyssna på vinden i björkarna',2.4);
    }
  }
  if(st>=2&&st!==4)near('ylva','Prata med Ylva',ylva);
  if(st===4||st===5){
    near('unaman','Prata med Unaman',unamanWatch);
    const child=vaka.nearest(player().root.position);
    if(child)list.push({id:'barn',verb:'Prata med barnen',pos:()=>child,h:1.4,r:1.7,act:children});
  }
  if(st===5)near('tyke','Prata med mannen som slipar',meetTyke,{goal:true});
  else if(st>=2&&st<5)near('tyke','Prata med '+(tykeKnown()?'Tyke':'mannen som slipar'),tykeLater);
  if(st>=2&&st<6)near('gunnar','Prata med Gunnar',gunnarLater);
  if(st>=4&&st<6&&st!==4){near('sunaman','Prata med Sunaman',()=>talk([['sunaman',L('sunaman-somnar','Barnen somnar snart. Sedan sjunger vi igen i gryningen, om Gud vill.')]]))}
  if(st>=3&&st<6&&st!==3)near('vinaman','Prata med Vinaman',vinaman);
  if(st===6)near('unaman',K.syn?'Lyft lyktan mot kyrkan':'Sätt dig hos Unaman',K.syn?raise:night,{goal:true,r:3.2});
  if(st>=7)near('unaman','Sitt kvar hos Unaman',()=>talk([['unaman',L('unaman-vila','Gå och vila. Jag vakar. Det är det minsta jag kan göra.')]]));
  list.push({id:'slab',name:'Stenen',verb:'Titta på stenen i gräset',pos:()=>SP.slab,h:.7,r:2.2,act:slab});
  if(st>2)list.push({id:'beam',name:'Lyktan i taket',verb:'Titta på lyktan i takbjälken',pos:()=>SP.door,h:1.2,r:2.2,act:beamLamp});
  return list;
}

// 1.1 Vassen
const reeds=createReeds({scene,world,people,cam,camera,reduced,audio:Audio,whistle,playWhistle,
  signalled:K.signal,onSignal(){K.signal=true;save();releaseKeys()},onChange:ui});
const inReeds=()=>K.steg===1&&!passage.active&&!film.active;
function unlockShore(){if(loaded&&inReeds())reeds.unlock()}
addEventListener('pointerdown',unlockShore);
addEventListener('keydown',unlockShore);
addEventListener('ljud',unlockShore);
function meetGunnar(){
  const asked=new Set();
  const answers={
    var:['Var är jag?',[['gunnar',L('gunnar-var','Vid Östrabo, där prästerna har byggt sin kyrka. Det är midsommarafton. Vill du veta vilket år också får du fråga någon som är klokare än jag.')]]],
    vissla:['Vems melodi visslar du?',[['gunnar',L('gunnar-melodi','Sunamans. Han sjunger den i kyrkan. Jag kan inte orden, så jag visslar när jag ror. Fisken bryr sig inte.')]]],
    bat:['Jag har sett din båt förut.',[['gunnar',L('gunnar-teckning','Med tre små lågor? På min båt? Då har den som ritade sett något som inte jag har sett än.')]]]
  };
  function hub(first){
    const choices=Object.entries(answers).filter(([k])=>!asked.has(k)&&(k!=='bat'||S.sketch)).map(([k,[label,lines]])=>[label,()=>{asked.add(k);talk(lines,[['Fortsätt',afterAnswer]])}]);
    return choices;
  }
  function afterAnswer(){
    // Efter första svaret får Gunnar syn på lyktan.
    talk([
      ['gunnar',L('gunnar-lykta','Vänta. Den där lyktan hänger i prästernas kyrka. Hur kommer det sig att du har den?')],
      ['gunnar',L('gunnar-unaman','Det får du förklara för Unaman. Han är inte lika lätt att roa som jag.')],
      ['gunnar',L('gunnar-namn','Kliv i. Jag heter Gunnar. Grims son, från Hov.')],
      ['tanke',L('hjalp-gunnar','Gunnar, Grims son … Det är han. Han som stenen restes efter.')]
    ],[['Kliv i båten',row]]);
  }
  talk([['gunnar',L('gunnar-hager','Du står i vassen som en häger. Ska du över, eller ska du bara bli blöt?')]],hub());
}
function strokeBoat(a,stroke,force){
  const b=world.boat;
  a.state.row=force*Math.sin(stroke);
  const beat=Math.floor((stroke+Math.PI/2)/(2*Math.PI));
  if(force>.4&&beat!==a.lastStroke&&(!inReeds()||reeds.answering)){a.lastStroke=beat;if(!film.active)Audio.oar()}
  b.userData.oars.forEach((o,i)=>{
    const side=i?1:-1;
    // Bladet går på högkant genom vattnet och vrids plant på återvägen.
    const dip=Math.cos(stroke),feather=force*MU.smoothstep(dip,-.48,.15);
    o.rotation.set(1.48*side*feather,side*.33*a.state.row,-side*(.236+force*(.042+.106*dip)),'YZX');
  });
  b.updateMatrixWorld(true);
  b.localToWorld(a.root.position.set(0,.191,.08));
  a.root.quaternion.copy(b.quaternion);a.root.rotateY(Math.PI);
  a.state.pose='row';
}
// Fäll in årorna när båten glider in längs bryggan.
function stow(u=1){
  world.boat.userData.oars.forEach((o,i)=>{
    const side=i?1:-1;
    o.position.set(side*.34,.68,-.61).lerp(o.userData.pivot,1-u);
    o.position.y+=.13*Math.sin(u*Math.PI);
    o.rotation.set(0,-side*Math.PI/2*u,-side*.236*(1-u),'YZX');
  });
}
function moor(){
  const b=world.boat;
  // På morgonen har Gunnar vänt båten med stävmärket mot bryggans ände.
  b.position.copy(morning()?SP.morningMooring:SP.mooring);
  b.rotation.set(0,morning()?.05:Math.PI,0);stow();
}
const passage=createPassage({world,people,camera,cam,stroke:strokeBoat,stow,whistle,playWhistle,audio:Audio,
  water:world.uniforms,reduced,releaseKeys(){releaseKeys();pointers.clear();drag=null;nearIt=null},
  stageNight(){placeCast(true)},
  setNight(n){nightTarget=nightLevel=n},
  finish(kind){
    if(kind==='boat'){startStep(2);moor();cam.yaw=.54}
    else startStep(6);
  }
});
function row(){passage.start('boat');if(passage.sailing)placeCast()}
function gunnarLater(){
  const lines=K.steg===2?[['gunnar',L('gunnar-porten','Porten är däruppe, där det lyser. Följ stigen. Jag har nät att lägga i ordning.')],
      ['gunnar',introduce(L('gunnar-fosterbror','Han på stocken är Tyke, min fosterbror. Han biter inte. Han slipar bara.'))]]:
    K.steg===3?[['gunnar',L('gunnar-behalla','Har de låtit dig behålla den? Då tycker Vinaman om dig. Det är början.')]]:
    K.steg===4?[['gunnar',L('gunnar-artag','Sunamans psalm? Jag visslar den, men orden får du ta av honom. Mitt årtag kan du få gratis.')]]:
    [...(K.vaka?[['gunnar',L('gunnar-grope','Var Gröpe på vakan? Honom har jag aldrig hört sjunga.')]]:[]),['gunnar',L('gunnar-tyke','Tyke tycker inte om prästerna. Men han tycker om mig, så han står ut med dem.')]];
  talk(lines);
}

// 1.2 Två lyktor
const threshold=createThreshold({world,people,cam,camera,K,audio:Audio,reduced,save,ui,walkTo,talkToBrothers:twoLanterns});
function twoLanterns(){
  const intro=[
    ['unaman',L('unaman-lykta','Sigfrid gav oss den där lyktan att vårda när han red till kungen. Den hänger där inne. Ändå står du här med den i handen.')],
    ['vinaman',L('vinaman-lagor','Unaman, titta! Lågorna rör sig likadant. När den ena fladdrar, fladdrar den andra.')],
    ['sunaman',L('sunaman-psalm','Två lyktor och en låga. Det låter som början på en psalm, bror. Eller på ett bråk.')]
  ];
  const tail=[
    ['vinaman',L('vinaman-framtid','Låt främlingen behålla den. Om den är stulen, så är den stulen från framtiden. Här saknar ingen den än.')],
    ['unaman',L('unaman-behall','Behåll den då. Men den lämnar inte Östrabo.')]
  ];
  const go=(answer,lines)=>()=>talk(lines.concat(tail),[['Följ med till klockan',()=>{
    K.svarVidPorten=answer;threshold.depart(()=>startStep(3));
  }]]);
  talk(intro,[
    ['Jag kommer från en annan tid.',go('tid',[['du','Jag kommer från en annan tid.'],['unaman',L('unaman-trollkarl','Det säger trollkarlar också. Men Sigfrid har lärt oss att höra folk till slut innan vi dömer dem.')]])],
    ['Jag vill hjälpa er.',go('hjalp',[['du','Jag vill hjälpa er.'],['unaman',L('unaman-hjalpa','Med vad? Vi har tak, bröd och en lykta för mycket.')]])],
    ['Jag har hört era namn förut.',go('namn',[
      ['du','Jag har hört era namn förut.'],
      ['vinaman',L('vinaman-namn-forut','Av vem? Ingen härute kan säga dem. De säger Uman, Suman och … ingenting alls när det gäller mig.')],
      ['unaman',L('unaman-var','Var har du hört dem?')],
      ['du','Från ett blått ljus vid kyrkan. Om nästan tusen år.'],
      ['unaman',L('unaman-tusen','Tusen år. Står kyrkan kvar då?')],
      ['du','Den är av sten. Med två torn.'],
      ['unaman',L('unaman-forgaves','Då var det inte förgäves.')]
    ])]
  ]);
}
let flareT=-1e9;
function beamLamp(){
  flareT=performance.now();
  talk([['scen',K.steg>=2?'Lyktan i takbjälken har samma sotring och samma svala i överstycket som din. Du blåser försiktigt på din låga. Den andra lågan böjer sig åt samma håll.':
    'Genom dörren ser du en lykta i takbjälken. Den är likadan som din.']]);
}

// 1.3 Signalen
function signal(){
  const elsa=S.inquiry?.choice&&!S.inquiry?.help;
  talk([
    ['unaman',L('unaman-signal','Två korta och ett långt. Det betyder kom. Till mässan, till maten eller när det brinner. Vinaman ringer. Han har de snabbaste händerna.')],
    ['vinaman',L('vinaman-oron','Och de bästa öronen.')],
    ['vinaman',L('vinaman-forsok','Försök du! Dra kort två gånger. Sedan länge.')]
  ],[['Ring i klockan',()=>bellGame(()=>{
    K.klocka=true;save();
    talk([
      ['vinaman',L('vinaman-inteilla','Inte illa för en främling!')],
      ['tanke',L('hjalp-signal','Samma slag som i tornet. Innan allt började.')],
      ...(elsa?[['tanke',L('hjalp-elsa','Elsa ringde tre slag. Men någon fortsatte att ringa.')]]:[]),
      ['unaman',L('unaman-barnen','Nu kommer barnen. Sunaman ska lära dem en psalm till midsommarvakan.')]
    ],[['Fortsätt',()=>startStep(4)]]);
  })]]);
}
function bellLater(){Audio.bell(1.4);swingBell();toast('Klockan klingar ut över sjön.')}
let bellSwing=0;
function swingBell(){bellSwing=1}
function bellGame(done){
  const panel=$('bellPanel'),rope=$('bellRope'),beats=[...$('bellBeats').children];
  let seq=[],down=0;
  const reset=msg=>{seq=[];beats.forEach(b=>b.className=b.classList.contains('long')?'long':'');if(msg)$('bellHint').textContent=msg};
  reset('Två korta och ett långt. Tryck kort två gånger och håll sedan kvar.');
  const press=()=>{down=performance.now();rope.classList.add('down')};
  const release=()=>{
    if(!down)return;const d=performance.now()-down;down=0;rope.classList.remove('down');
    const long=d>520;
    Audio.bell(long?2.4:.7,long?.26:.18);swingBell();
    const want=seq.length<2?'short':'long',got=long?'long':'short';
    const b=beats[seq.length];
    if(want!==got){b?.classList.add('bad');setTimeout(()=>reset(got==='long'?'För långt. Börja om med två korta slag.':'Håll kvar längre på det sista slaget.'),700);return}
    b?.classList.add('on');seq.push(got);
    if(seq.length===3){rope.disabled=true;setTimeout(()=>{panel.close();rope.disabled=false;done()},1200)}
  };
  rope.onpointerdown=e=>{e.preventDefault();press()};
  rope.onpointerup=rope.onpointerleave=rope.onpointercancel=release;
  rope.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();press()}};
  rope.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release()}};
  panel.showModal();rope.focus();
}

// 1.4 Sunamans sång
function sunaman(){
  if(!K.sunamanTalat){
    talk([
      ['sunaman',L('sunaman-glomt','Barnen ska sjunga i natt, och de har glömt psalmen. Jag har också glömt den. Nästan.')],
      ['sunaman',L('sunaman-toner','Den har fyra toner. Jag hörde dem alla i kväll: ett årtag, en svala, klockan och vinden i björkarna. Hjälp mig att hitta dem igen.')],
      ['ylva',L('ylva-visslar','Gunnar visslar den när han ror. Han säger att det är det enda som fisken lyssnar på.')]
    ],[['Jag letar',()=>{K.sunamanTalat=true;save();ui();toast('Lyssna efter fyra toner i kvällen')}]]);
    return;
  }
  if(K.toner.length<4){
    const left=Object.keys(SOURCES).filter(k=>!K.toner.includes(k)).map(k=>SOURCES[k].name.toLowerCase()+' '+SOURCES[k].where);
    talk([['sunaman','Jag saknar fortfarande '+left.join(' och ')+'.']]);return;
  }
  toneGame(vaka.start);
}
// Vakan i träkyrkan. Gröpe kommer dit och väger silverkalken.
const vaka=createVaka({scene,world,people,camera,cam,K,S,audio:Audio,hymn:HYMN,L,talk,fade,reduced,save,finish(){startStep(5)}});
function listen(id){
  const s=SOURCES[id];
  if(id==='artag'){Audio.oar();setTimeout(()=>Audio.tone(s.f,1.4,.08,'triangle'),350);gunnarStroke=1}
  else if(id==='klocka'){Audio.bell(2.2,.2);swingBell()}
  else if(id==='svala'){for(let i=0;i<3;i++)setTimeout(()=>Audio.tone(s.f*(1+.03*i),.18,.05,'triangle'),i*170);setTimeout(()=>Audio.tone(s.f,1,.07),600)}
  else{Audio.tone(s.f,2,.06);world.uniforms.wind.value=1.4;setTimeout(()=>world.uniforms.wind.value=.35,2400)}
  if(!K.toner.includes(id))K.toner.push(id);save();ui();
  const text={artag:'Gunnar drar ett årtag. Vattnet ger ifrån sig en låg ton.',svala:'Svalorna skriker under gaveln. En ton hänger kvar, ljus och klar.',
    klocka:'Klockan surrar fortfarande efter ditt slag. En mellanton.',vind:'Vinden drar genom björkarna. Samma ljusa ton som svalornas.'}[id];
  toast(text+' ('+K.toner.length+' av 4)',3600);
  if(K.toner.length===4)setTimeout(()=>toast('Gå tillbaka till Sunaman vid brasan'),3800);
}
let gunnarStroke=0;
function toneGame(done){
  const panel=$('tonePanel'),keysEl=$('toneKeys'),dots=$('toneDots');
  keysEl.replaceChildren();dots.replaceChildren();
  const ids=['artag','svala','klocka','vind'];
  const btns=ids.map(id=>{const b=document.createElement('button');b.innerHTML='<b>'+SOURCES[id].glyph+'</b>'+SOURCES[id].name;b.onclick=()=>press(id,b);keysEl.append(b);return b});
  for(let i=0;i<4;i++)dots.append(document.createElement('i'));
  let idx=0,ready=false,help=false,timers=[];
  const clear=()=>{timers.forEach(clearTimeout);timers=[]};
  function light(b){b.classList.add('light');timers.push(setTimeout(()=>b.classList.remove('light'),420))}
  function suggest(){btns.forEach((b,i)=>b.classList.toggle('suggest',help&&ready&&Math.abs(SOURCES[ids[i]].f-HYMN[idx])<1))}
  function play(){
    clear();idx=0;ready=false;suggest();[...dots.children].forEach(d=>d.className='');
    $('toneHint').textContent='Sunaman sjunger. Lyssna.';
    Audio.sing(HYMN,{dur:.55,gap:.12,vol:.1});
    timers.push(setTimeout(()=>{ready=true;$('toneHint').textContent='Svara med kvällens ljud i samma ordning.';suggest()},2900));
  }
  function press(id,b){
    const f=SOURCES[id].f;Audio.tone(f,.6,.08,'triangle');light(b);
    if(!ready)return;
    if(Math.abs(f-HYMN[idx])>1){ready=false;suggest();$('toneHint').textContent='Barnen tystnar. Sunaman börjar om.';$('toneHelp').hidden=help;timers.push(setTimeout(play,1400));return}
    dots.children[idx].className='on';idx++;suggest();
    if(idx===4){ready=false;timers.push(setTimeout(()=>{panel.close();done()},700))}
  }
  $('toneAgain').onclick=play;$('toneHelp').hidden=true;$('toneHelp').onclick=()=>{help=true;$('toneHelp').hidden=true;suggest()};
  panel.onclose=clear;
  panel.showModal();timers.push(setTimeout(play,400));
}
function ylva(){
  const lines=K.steg<4?[['ylva',L('ylva-konstigt','Är du en sådan som Sigfrid? Från andra sidan havet? Du talar konstigt.')]]:
    K.steg===4?[['ylva',L('ylva-hogst','Sunaman säger att Gud sitter långt bak. Därför sjunger jag högst.')]]:
    [['ylva',L('ylva-imorgon','Gunnar har lovat att ta med mig ut på sjön i morgon. Han har lovat det förut också.')]];
  if(S.inquiry?.choice==='class'&&K.steg>=5)lines.push(['ylva',L('ylva-runor','Kan du läsa runor? Lär mig! Jag vill kunna läsa vad som står på stenarna.')]);
  talk(lines);
}
function vinaman(){
  talk([['vinaman',K.steg===5&&K.vaka?L('vinaman-gasten','Gästen hälsade när han gick förbi klockan. Han sa våra namn rätt, alla tre. Det gör ingen annan här.'):K.steg===3?L('vinaman-isomnen','Två korta, ett långt. Jag kan ringa det i sömnen. Sunaman säger att jag gör det också.'):
    L('vinaman-hem','Sigfrid kommer hem från kungen om några dagar. Han kommer att vilja veta var du fick lyktan ifrån. Det vill jag också.')]]);
}
function unamanWatch(){
  talk([['unaman',K.steg===5&&K.vaka?L('unaman-raknat','Jag har räknat altarsilvret två gånger sedan gästen gick. Inget saknas. Ändå räknar jag.'):
    L('unaman-vakaover','Lyktan i taket har brunnit sedan Sigfrid red. Vi turas om att vaka över den. Nu har vi en till att vaka över.')]]);
}
function children(){
  talk([['barn',K.steg===4?'Sunaman säger att han har glömt psalmen. Vi säger att vi också har det, annars blir han ledsen.':
    K.vaka==='sjung'?'När du började sjunga vågade vi också.':
    K.vaka==='altare'?'Var du inte rädd? Jag var inte rädd. Fast jag höll Ylva i handen.':
    'Vi kan hela psalmen nu. Nästan hela.']]);
}
function tykeLater(){talk([['tyke',L('tyke-slipar','Jag slipar. Du tittar. Gå och titta på något annat.')]])}

// 1.5 Tyke
function meetTyke(){
  const met=!!S.reply;
  let asked=false;
  const hub=()=>{
    const knife=['Vad ska du med kniven till?',()=>{
      asked=true;
      talk([['du','Vad ska du med kniven till?'],['tyke',L('tyke-fisk','Fisk. Den andra la jag i sjön när jag kom hem.')]],hub());
    }];
    return (asked?[]:[knife]).concat(farewell);
  };
  const farewell=met?[['Jag har mött dig förut.',()=>talk([
      ['du','Jag har mött dig förut.'],
      ['tyke',L('tyke-ansikte','Det har du inte. Jag glömmer aldrig ett ansikte. Men jag glömmer ibland vad jag har lovat.')],
      ['tanke',L('hjalp-gammal','Vid stenen var han gammal. Och han hade inte glömt.')]
    ],[['Fortsätt',nightFalls]])]]:
    [['Vem är du?',()=>talk([['du','Vem är du?'],['tyke',introduce(L('tyke-racker','Tyke. Gunnars fosterbror. Det räcker att du vet det.'))]],[['Fortsätt',nightFalls]])]];
  talk([
    ['scen','Ett ärr går tvärs över handen som håller kniven.'],
    ...(met?[['tanke','Den blicken känner jag igen. Den var äldre sist.'],
      ['tyke',introduce(K.tyke?L('tyke-fangst','Du är den som Gunnar fiskade upp ur vassen. Jag får alltid höra om fångsten sist.'):
        L('tyke-fangst-namn','Du är den som Gunnar fiskade upp ur vassen. Jag är Tyke, hans fosterbror. Jag får alltid höra om fångsten sist.'))]]:[]),
    ['tyke',L('tyke-england','Gunnar har fått för sig att deras gud lyssnar bättre än våra. Jag har varit i England. Där brann deras kyrkor lika bra som våra hov.')],
    ...(met?[['tyke',L('tyke-kande','Varför ser du på mig så? Som om du kände mig.')]]:[])
  ],hub());
}
function nightFalls(){
  passage.start('dusk');
}

// 1.6 Natten och lyktans syn
let nightLevel=K.steg>=6&&!morning()?1:0,nightTarget=nightLevel;
function night(){
  talk([
    ['unaman',L('unaman-sova','Du kan inte heller sova.')],
    ['unaman',L('unaman-ennatt','Sigfrid säger att man ska vaka en natt om året för att minnas vad ljuset är till för.')],
    ['tanke','Lyktan känns tung i handen. Som när den drog mig hit.']
  ],[['Lyft lyktan',()=>{K.syn=true;save();ui();raise()}]]);
}
let visionT=-1;
function raise(){
  if(inReeds()){reeds.signal();return}
  if(K.steg===6&&K.syn&&visionT<0){
    visionT=0;ghostWant=1;$('shimmer').hidden=false;
    cam.look.copy(camera.position).add(camera.getWorldDirection(new V()).multiplyScalar(6));
    cam.shot={pos:new V(6.5,world.groundAt(6.5,17)+2.2,17.5),look:new V(-14,13,-8)};
    Audio.tone(587.33,2.6,.05);setTimeout(()=>Audio.tone(739.99,2.6,.04),400);
    setTimeout(()=>talk([
      ['scen','Över kyrkan växer något fram ur ljuset. Ett torn av sten. En ställning av plankor. Högst upp brinner en lykta.'],
      ['unaman',L('unaman-ljushus','Vad är det där? Ett hus av ljus … där kyrkan står.')],
      ['scen',{text:'Sedan ändras bilden. Svart vatten. Ett kar av trä. Tre små ljus.',cue:()=>{tub.visible=true;tubT=0;cam.shot={pos:new V(4.5,2.1,16.8),look:new V(1.5,.2,26)}}}],
      ['uno',L('uno-mor','Mor? Är det du som ropar på mig?')],
      ['unaman',L('unaman-uno','Nej, lille vän. Men säg mitt namn, så finns det någon som minns det. Unaman.')],
      ['unaman',L('unaman-hordu','Hörde du? Ett barn. Långt borta. Vad är det din lykta gör?')]
    ],[
      ['Det är ingenting.',()=>vision('nej')],
      ['Den visar vad som kommer.',()=>vision('ja')]
    ]),1600);
    return;
  }
  // Utan något att visa lyser lyktan bara upp och släcks igen.
  flareT=performance.now();ghostWant=1;$('shimmer').hidden=false;
  setTimeout(()=>{ghostWant=0;$('shimmer').hidden=true},2600);
}
function vision(answer){
  K.sag=answer;save();
  const lines=answer==='ja'?[
    ['scen','Unaman ser karet. Han är tyst länge.'],
    ['unaman',L('unaman-davetjag','Då vet jag. Säg inget till mina bröder. Inte än.')]
  ]:[['unaman',L('unaman-ljuger','Du ljuger dåligt. Det är en god egenskap hos en vän.')],['scen','Han ser ut över vattnet, där karet nyss flöt.']];
  talk(lines.concat([
    ['tanke',L('hjalp-uno','Den rösten … Det är arkitekten. Sju år gammal.')],
    ['unaman',L('unaman-stanna','Vi skulle kunna vara långt inne i skogen före gryningen. Men vem tänder ljuset då?')],
    ['tanke',L('hjalp-sent','I sägnen kommer Sigfrid hem för sent.')]
  ]),[['Fortsätt',()=>{ghostWant=0;$('shimmer').hidden=true;tubFade=true;cam.shot=null;startStep(7);
    $('endText').textContent=entry();
    setTimeout(()=>{
      if(K.steg===7&&!document.querySelector('dialog[open]')&&!speech.open&&!film.active)$('actEnd').showModal();
    },900)}]]);
}
let tubT=-1,tubFade=false;
function slab(){
  talk([['scen',K.steg>=6?'Stenen är kall av daggen. Ingen har ristat i den än.':'En slät, grå sten ligger i gräset vid stranden. Ingen har ristat i den än.'],
    ...(S.painted?[['tanke','Jag har målat den här stenen.']]:[])]);
}

// ---------- uppdrag, etiketter och dagbok ----------
function ui(){
  $('goal').textContent=K.steg>=1?goal():'';
  $('act').textContent=ACTS[morning()?1:0];
  $('daybreak').hidden=K.steg!==7;
  $('compare').hidden=K.steg!==9||!canCompare()||!!K.bevis;
  $('eraText').textContent=morning()?'Värend · Midsommardagen':K.steg>=6?'Värend · Midsommarnatt':'Värend · Midsommarafton';
  $('raise').hidden=!(K.steg===6&&K.syn)&&!(K.steg>=7);
  $('raise').classList.toggle('pulse',K.steg===6&&K.syn);
}
function openJournal(){
  if(passage.active||speech.open||film.active||!$('fade').hidden)return;
  $('entry').textContent=entry()||'Lyktan är varm i handen.';
  $('journalGoal').textContent='Nu: '+goal();
  const cast=[['Gunnar, Grims son','Fiskare från Hov med randigt segel. Visslar Sunamans psalm när han ror.',K.steg>=2],
    ['Unaman','Präst och den äldste av Sigfrids systersöner.',K.steg>=3],['Sunaman','Diakon. Sjunger och skämtar.',K.steg>=3],
    ['Vinaman','Subdiakon, femton år. Ringer klockan.',K.steg>=3],['Ylva','Gunnars syster, elva år. Sjunger högst.',K.steg>=4],
    ['Gunnar Gröpe','Kom till vakan och frågade vad silverkalken vägde.',!!K.vaka&&K.steg>=5],
    ['Tyke','Gunnars fosterbror. Har varit i viking i England.',K.steg>=6]];
  $('cast').innerHTML=cast.filter(c=>c[2]).map(c=>'<li><b>'+c[0]+'</b> · '+c[1]+'</li>').join('')||'<li>Ingen ännu.</li>';
  $('tones').hidden=!K.toner.length;
  $('toneList').textContent=K.toner.map(k=>SOURCES[k].name).join(' · ');
  releaseKeys();caseBook.journal();
  $('journal').showModal();$('journal').scrollTop=0;
}
$('journalBtn').onclick=openJournal;
$('restart').onclick=()=>{if(confirm('Börja om kapitel 2? Kapitel 1 påverkas inte.')){S.k2=fresh();save();location.reload()}};
$('back1959').href=Saves.current.url;
$('stayNight').onclick=()=>{$('actEnd').close();K.slut=true;save()};
$('raise').onclick=raise;
const labels=$('labels');
const labelEls=new Map();
function label(key,text,pos,cls){
  let el=labelEls.get(key);
  if(!el){el=document.createElement('div');el.className='lbl';labels.append(el);labelEls.set(key,el)}
  el.textContent=text;el.className='lbl'+(cls?' '+cls:'');
  const v=pos.clone().project(camera);
  const vis=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;
  el.style.opacity=vis?1:0;
  el.style.transform=`translate(${(v.x+1)/2*fig.clientWidth}px,${(1-v.y)/2*fig.clientHeight}px) translate(-50%,-100%)`;
  el.dataset.seen=1;
}
let nearIt=null;
function use(){
  if(passage.active||!$('dlg').hidden||!$('fade').hidden||!loaded||film.active)return;
  if(nearIt){releaseKeys();nearIt.act();}
}
$('prompt').onclick=use;

// ---------- inledningsfilmen ----------
const film=(()=>{
  const el=$('film'),card=$('filmCard'),line=$('filmLine');
  let active=false,rowingStart=0,shots=[],idx=-1,onEnd=null,timers=[];
  const previousEye=new V();
  const narr=new window.Audio();narr.preload='auto';
  const N=(k,text)=>L(k,text);
  // Varje bild: varaktighet, kamerabana, text och vad som händer i världen.
  function build(){
    const ch=new V(0,world.height(0,-6),-6),door=SP.door;
    return [
      {d:9,from:[ch.x-30,10,30],to:[ch.x-24,6,22],look:[ch.x-18,14,-2],ghost:1,night:.55,line:N('k2-berattare-01','Namnet på stenen var räddat.'),line2:N('k2-berattare-02','Men lyktan visste något som ingen på kyrkbacken visste.')},
      {d:12,from:[ch.x-20,5,24],to:[ch.x-6,1.2,20],look:[ch.x,3,-6],ghost:0,night:.35,line:N('k2-berattare-03','För nästan tusen år sedan levde två män vid Växjösjön som hette Gunnar.')},
      {d:6.5,rowing:true,night:.76,onStart:showRowing},
      {d:4.5,from:[-28,1,22],to:[-27,1,24],look:[-7,1,55],card:'<div><em>Värend</em><small>Midsommar, omkring år 1008</small></div>'},
      {d:11,from:[-40,30,-60],to:[-30,34,-90],look:[-10,26,-260],night:.2,line:N('k2-berattare-06','I Västergötland döper en engelsk biskop en kung.'),line2:N('k2-berattare-07','Han heter Sigfrid. Hemma i Värend har han lämnat sina tre systersöner.')},
      {d:9,from:[door.x-7,door.y+1.8,door.z+5],to:[door.x-4.5,door.y+1.6,door.z+2.6],look:[door.x+.5,door.y+1.5,door.z],brothers:true,night:.1,line:N('k2-berattare-08','Unaman. Sunaman. Vinaman.'),line2:N('k2-berattare-09','Och en lykta som aldrig får slockna.')},
      {d:9,from:[30,6,8],to:[22,4,2],look:[40,3,-26],torches:true,night:.5,line:N('k2-berattare-10a','Sägnen minns en Gunnar.')},
      {d:6,from:[SP.slab.x+3,SP.slab.y+1.4,SP.slab.z+3],to:[SP.slab.x+1.6,SP.slab.y+.9,SP.slab.z+1.8],look:[SP.slab.x,SP.slab.y,SP.slab.z],night:.3,line:N('k2-berattare-10b','Stenen minns en Gunnar. Var det samma man?')},
      {d:7,from:[-23,.6,21],to:[-24.5,1.3,19.4],look:[-25,1,17.6],night:0,card:'<div><h1>Ljuset över sjön</h1><small>Kapitel 2</small></div>',cardAt:1.5}
    ];
  }
  function showRowing(){
    rowingStart=clock;
    const g=people.gunnar;
    g.root.visible=true;g.boat=true;g.snapPose('row');stow(0);
    world.uniforms.wake.value=1;
    Audio.oar();timers.push(setTimeout(playWhistle,1500));
  }
  function restoreBoat(){
    if(!shots[idx]?.rowing)return;
    world.uniforms.wake.value=0;whistle.pause();
    if(K.steg>1){people.gunnar.holdOars(null);people.gunnar.state.row=0;people.gunnar.snapPose('stand');placeCast();moor()}
  }
  function play(i){
    restoreBoat();clearTimers();idx=i;const s=shots[i];if(!s){end();return}
    s.t=performance.now();
    el.classList.toggle('black',!!s.black);
    card.classList.remove('show');card.innerHTML=s.card||'';
    if(s.card)timers.push(setTimeout(()=>card.classList.add('show'),(s.cardAt||.2)*1000));
    line.textContent='';
    ghostWant=s.ghost?1:0;if(s.ghost)ghostLevel=1;
    filmTorches=!!s.torches;filmBrothers=!!s.brothers;
    if(s.night!==undefined)nightLevel=s.night;
    s.onStart?.();
    const say=(l,at)=>timers.push(setTimeout(()=>{
      const c=typeof l==='string'?{text:l}:l;line.textContent=c.text;
      if(c.clip&&Lykta.sound){narr.src='assets/repliker/'+c.clip+'.mp3';narr.play().catch(()=>{})}
    },at));
    // Med ljud väntar andra repliken tills den första har klingat ut, och bilden räcker tills båda är sagda.
    const spoken=l=>Lykta.sound&&l?.clip&&repliker[l.clip]?repliker[l.clip].levels.length*50:0;
    const first=spoken(s.line),second=first?Math.max(first+1000,2200):s.d*500+200;
    if(s.line)say(s.line,300);
    if(s.line2)say(s.line2,second);
    const length=Math.max(s.d*1000,s.line2?second+spoken(s.line2)+800:300+first+800);
    s.len=length;timers.push(setTimeout(()=>play(i+1),length));
  }
  function clearTimers(){timers.forEach(clearTimeout);timers=[]}
  function start(done){
    previousEye.copy(camera.position);
    whistle.pause();onEnd=done;active=true;el.hidden=false;document.body.classList.add('opening');
    shots=build();Audio.ambience();
    play(0);
  }
  function end(){
    if(!active)return;
    restoreBoat();clearTimers();narr.pause();active=false;el.hidden=true;card.classList.remove('show');
    document.body.classList.remove('opening');ghostWant=0;ghostLevel=0;filmTorches=false;filmBrothers=false;
    nightLevel=nightTarget;camera.position.copy(previousEye);
    onEnd?.();
  }
  function camera_(cam3){
    const s=shots[idx];if(!active||!s||s.black)return false;
    const u=reduced.matches?.5:MU.smootherstep(Math.min(1,(performance.now()-s.t)/(s.len||s.d*1000)),0,1);
    if(s.rowing){
      const b=world.boat;
      cam3.position.set(4.6-u*1.1,1.5+u*.36,-3.3+u*3.1).multiplyScalar(Math.max(1,1/cam3.aspect*.77));
      b.localToWorld(cam3.position);cam3.lookAt(b.localToWorld(new V(0,1.03,0)));return true;
    }
    cam3.position.set(...s.from).lerp(new V(...s.to),u);cam3.lookAt(new V(...s.look));
    return true;
  }
  $('skipFilm').onclick=()=>end();
  return {start,end,camera:camera_,get rowingTime(){return active&&shots[idx]?.rowing?clock-rowingStart:0},get active(){return active},get black(){return active&&shots[idx]?.black}};
})();
let filmTorches=false,filmBrothers=false;
const torches=[];
for(let i=0;i<6;i++){const t=glow(1.2,0xff9b4a,.9);t.visible=false;scene.add(t);torches.push(t)}
$('replayFilm').onclick=()=>{$('journal').close();film.start(()=>{placeCast();ui()})};

// ---------- huvudslingan ----------
let last=performance.now(),clock=0,ambT=0;
function resize(){
  const w=fig.clientWidth,h=fig.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
addEventListener('resize',resize);resize();
const tmp=new V(),tmp2=new V(),handP=new V();
const swingLamp=Rig.lanternSwing(lamp);
function frame(now){
  requestAnimationFrame(frame);
  const elapsed=Math.max(0,(now-last)/1000),dt=Math.min(.05,elapsed);last=now;clock+=dt;
  if(passage.active&&!document.hidden){
    passage.pan(((keys.arrowright?1:0)-(keys.arrowleft?1:0))*dt*195,((keys.arrowdown?1:0)-(keys.arrowup?1:0))*dt*120);
    passage.update(Math.min(elapsed,.25),clock);
  }
  if(loaded&&K.steg===2&&!film.active&&!document.hidden&&!document.querySelector('dialog[open]'))
    threshold.update(Math.min(elapsed,.1),speech);
  const shore=loaded&&inReeds();
  const running=shore&&!document.hidden&&!document.querySelector('dialog[open]');
  reeds.update(running?Math.min(elapsed,.15):0,shore);
  const mist=shore?reeds.fog:0;
  const day=morning()&&!film.active;
  world.update(clock,{fog:day?.58:1+mist*.95});
  skyU.time.value=clock;
  // Natten glider fram långsamt.
  if(!film.active)nightLevel+=(nightTarget-nightLevel)*Math.min(1,dt*.35);
  // I skuggan under takfoten tränger kvällsljuset undan för lyktornas sken.
  const porch=vaka.active?.8:loaded&&!day&&!film.active?1-MU.smoothstep(player().root.position.distanceTo(SP.door),2.6,11):0;
  const n=nightLevel+mist*(.53+.31*(1-reeds.light));
  scene.fog.near=MU.lerp(60,5,mist);scene.fog.far=MU.lerp(330,25+14*reeds.visibility,mist);
  skyU.night.value=n;
  skyU.morning.value=day?1:0;
  sun.position.set(day?65:-70,day?37:22,-55);
  skyU.sunDir.value.set(day?.75:-.75,day?.33:.12,-.6).normalize();
  scene.fog.color.setRGB(MU.lerp(.91,.32,n),MU.lerp(.73,.38,n),MU.lerp(.56,.55,n));
  sun.intensity=MU.lerp(1.7,.18,n);sun.color.setRGB(1,MU.lerp(.77,.82,n),MU.lerp(.54,1,n));
  hemi.intensity=MU.lerp(.65,.38,n);hemi.color.setRGB(MU.lerp(1,.55,n),MU.lerp(.85,.65,n),MU.lerp(.71,1,n));
  sun.intensity*=1-.76*porch;
  hemi.intensity*=1-.32*porch;
  hemi.color.b+=.24*porch;
  world.waterMat.color.setRGB(MU.lerp(.3,.12,n),MU.lerp(.43,.2,n),MU.lerp(.49,.33,n));
  world.waterMat.specular.setRGB(MU.lerp(1,.45,n),MU.lerp(.84,.5,n),MU.lerp(.63,.7,n));
  renderer.toneMappingExposure=MU.lerp(.9,1.05,n);
  if(day){
    scene.fog.color.setHex(0xf6e6c6);sun.color.setHex(0xffecc8);hemi.color.setHex(0xd7eaff);
    world.waterMat.color.setHex(0x456b7d);
  }
  fireLight.intensity=(!day&&(K.steg>=3||film.active)?1.6:0)*(1+.15*Math.sin(clock*13)+.1*Math.sin(clock*7.3));
  fire.visible=!day&&(K.steg>=3||film.active);
  // På vakan lyser brasans ljuskälla från altarljusen i stället.
  fireLight.position.copy(vaka.active?SP.altar:SP.fire).add(tmp.set(vaka.active?-.75:0,vaka.active?.75:1,0));
  if(fire.visible)burn(clock);
  // Lyktorna fladdrar i takt; när en ny låga tänds flammar båda upp.
  const flare=MU.clamp(1-(now-flareT)/1600,0,1);
  const pulse=K.steg===2&&!film.active?threshold.light():0;
  world.shaft.material.opacity=.15+.11*porch+.15*pulse;
  mine.flicker(clock);theirs.flicker(clock);
  if(pulse){
    for(const light of [mine,theirs]){
      light.flame.scale.y*=1+.52*pulse;
      light.flame.material.rotation+=.34*pulse;
      light.flame.position.x+=.035*pulse;
    }
  }
  const fl=1+.12*Math.sin(clock*5)+.05*Math.sin(clock*13)+flare*1.2+pulse*2.35;
  lampLight.intensity=(n>.3?1.3:.88)*fl;beamLight.intensity=(K.steg>=2?1.2:.6)*fl;
  const lit=shore?reeds.light:1;
  lampHalo.material.opacity=.22*fl*lit;
  beamHalo.material.opacity=.22*fl;
  lampLight.intensity*=lit*(1+.72*porch);
  lampHalo.scale.setScalar(.67+.4*porch+.28*pulse);
  beamHalo.scale.copy(lampHalo.scale);
  mine.flame.material.opacity=lit;
  mine.glass.material.color.setRGB(.16+.84*lit,.21+.79*lit,.28+.72*lit);
  candleGlows.forEach((g,i)=>g.material.opacity=.7+.2*Math.sin(clock*8+i*3));
  // Tidsskimret
  ghostLevel+=(ghostWant-ghostLevel)*Math.min(1,dt*(ghostWant?.7:1.5));
  ghost.visible=ghostLevel>.01;
  ghostFace.opacity=.035*ghostLevel;ghostLine.opacity=.24*ghostLevel*(.8+.2*Math.sin(clock*2.3));
  towerLamp.material.opacity=ghostLevel*(.9+.1*Math.sin(clock*5));
  // Karet driver in från dimman
  if(tub.visible){
    tubT+=dt;
    const a=Math.min(1,tubT/6);tub.position.set(MU.lerp(-4,1.5,a),-.12+.03*Math.sin(clock*1.3),MU.lerp(34,24,a));
    tub.rotation.y=clock*.08;
    const fadeOut=tubFade?Math.max(0,1-(tubT-(tub.userData.fadeAt??(tub.userData.fadeAt=tubT)))/3):1;
    tub.children.forEach(c=>{if(c.material&&c.isSprite)c.material.opacity=.95*fadeOut*(.8+.2*Math.sin(clock*7+c.position.x*9))});
    tub.userData.light.intensity=1.4*fadeOut;
    if(tubFade&&fadeOut<=0){tub.visible=false;tubFade=false}
  }
  // Svalor
  swallows.forEach((b,i)=>{
    const a=clock*(.9+i*.13)+i*1.7,r=3+i*.8;
    b.position.set(SP.swallow.x+Math.cos(a)*r,SP.swallow.y+3.6+.8*Math.sin(a*2.3+i),SP.swallow.z+Math.sin(a)*r*.7);
    b.rotation.y=-a+Math.PI;b.rotation.z=.4*Math.sin(clock*12+i);b.visible=n<.6;
  });
  // Klockan svänger
  if(bellSwing>0){bellSwing=Math.max(0,bellSwing-dt*.6);world.bell.rotation.x=.35*bellSwing*Math.sin(clock*7)}
  // Facklor i skogsbrynet under filmen
  torches.forEach((t,i)=>{t.visible=filmTorches;if(filmTorches)t.position.set(34+i*2.2+Math.sin(clock*.6+i)*1.5,world.height(34+i*2,-18+i)+1.6+.1*Math.sin(clock*9+i),-18+i*1.4+clock*.4%4)});
  if(loaded&&!film.active&&!passage.active&&now-ambT>21000&&Math.random()<.004){ambT=now;Audio.loon()}

  if(loaded){
    updatePlayer(dt);
    updateCast(dt);
    vaka.update(dt,clock);
  }
  if(!passage.active)updateCamera(dt);
  if(shore)reeds.view();
  if(loaded){
    if(passage.active)camera.updateMatrixWorld();else updateHud();
    lake.render();
  }
  if(now-lastShadow>=30){lastShadow=now;sun.shadow.needsUpdate=true}
  renderer.render(scene,camera);
}
function updatePlayer(dt){
  const p=player();if(!p)return;
  const pos=p.root.position;
  if(passage.sailing){posePlayer(p,dt);return}
  if(vaka.active){vaka.player(p,dt);posePlayer(p,dt);return}
  let mx=0,mz=0;
  const canMove=!passage.active&&$('dlg').hidden&&$('fade').hidden&&!film.active&&!document.querySelector('dialog[open]');
  if(canMove){
    const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
    const sx=stick.x,sy=stick.y;
    let fwd=f-sy,side=r+sx;
    if(fwd||side){
      const ang=cam.yaw;
      // Kameran tittar mot -sin(yaw),-cos(yaw).
      mx=-Math.sin(ang)*fwd+Math.cos(ang)*side;mz=-Math.cos(ang)*fwd-Math.sin(ang)*side;
      const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
    }else if(tapTarget){
      const dx=tapTarget.x-pos.x,dz=tapTarget.z-pos.z,d=Math.hypot(dx,dz);
      const stop=pending?.stop??(pending?(pending.r?Math.min(pending.r-.6,1.6):1.4):.2);
      if(d<stop){tapTarget=null;if(pending){const it=pending;pending=null;it.act()}}
      else{mx=dx/d;mz=dz/d}
    }
    if(keys.z||keys.x)cam.manual=performance.now();
    if(keys.z)cam.yaw+=dt*1.6;if(keys.x)cam.yaw-=dt*1.6;
  }
  const run=keys.shift||Math.hypot(stick.x,stick.y)>.88||(tapTarget&&tapTarget.distanceTo(tmp.set(pos.x,0,pos.z))>12);
  const speed=Math.hypot(mx,mz)*(run?4.4:2.1);
  if(speed>.01){
    const before=pos.clone();
    pos.x+=mx*speed*dt;pos.z+=mz*speed*dt;
    collide(pos);
    if(!world.walkable(pos.x,pos.z)){pos.x=before.x;pos.z=before.z;if(tapTarget){tapTarget=null;pending=null}}
    const want=Math.atan2(mx,mz);
    let d=want-p.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));
    p.root.rotation.y+=d*Math.min(1,dt*10);
  }
  pos.y=world.groundAt(pos.x,pos.z);
  if(speech.open&&speech.clip!=='vinaman-framtid'&&cam.focus&&cam.focus.root.visible&&speed<.01){
    const f=cam.focus.root.position,want=Math.atan2(f.x-pos.x,f.z-pos.z);
    if(Math.hypot(f.x-pos.x,f.z-pos.z)<9){let d=want-p.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));p.root.rotation.y+=d*Math.min(1,dt*5)}
  }
  const actual=speed;
  if(inReeds()&&reeds.lifting&&speed<.01){
    const d=Math.atan2(world.boat.position.x-pos.x,world.boat.position.z-pos.z)-p.root.rotation.y;
    p.root.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*6);
  }
  p.state.look=inReeds()&&!speed?-.42*reeds.attention:0;
  p.state.lookUp=inReeds()?-.36*(1-reeds.light):0;
  p.state.speed=actual;p.state.lantern=true;p.state.lift=inReeds()?reeds.lifting:!!ghostWant&&!film.active;
  if(K.steg===2&&!film.active&&threshold.lifting&&!speed&&!speech.open){
    const d=Math.PI/2-p.root.rotation.y;
    p.root.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*7);
    p.state.lift=true;p.state.lookUp=.22;
  }
  if(speech.clip==='vinaman-framtid'){
    p.state.lift=true;
    const d=Math.PI/2-p.root.rotation.y;
    p.root.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*9);
  }
  p.state.talk=speech.actor===null&&speech.clip&&$('who').textContent==='Du'?voiceLevel():0;
  posePlayer(p,dt);
}
function posePlayer(p,dt){
  p.update(dt,clock);
  p.root.updateMatrixWorld(true);
  p.handPoint(handP);
  swingLamp(handP,p.root.rotation.y,dt);
  lampLight.position.set(0,.024,0).applyQuaternion(lamp.quaternion).add(lamp.position);lampHalo.position.copy(lampLight.position);
  // Steg 6: när man kommer nära Unaman visas lyftknappen.
}
function updateCast(dt){
  for(const id of [...order,'grope']){
    const a=people[id];if(!a||id==='player'||(!a.root.visible&&!a.boat))continue;
    if(id==='gunnar'&&passage.sailing){
      a.state.talk=0;a.update(dt,clock);
      if(a.state.pose==='row')a.holdOars(world.boat);
      continue;
    }
    if(id==='gunnar'&&a.boat){
      const b=world.boat;
      const t=film.active?film.rowingTime:reeds.time;
      const glide=film.active?Math.min(1,t/13):reeds.progress;
      const turn=MU.smootherstep(glide,.84,1);
      const stroke=t*Math.PI*.75,force=film.active?1:reeds.force;
      b.visible=a.root.visible=film.active||!reeds.hidden;
      // Gunnar driver tvärs i dimkanten. När lyktan höjs vänder han in mot vassen.
      const drift=film.active?0:MU.smootherstep(glide,.2,.43)*(1-MU.smootherstep(glide,.43,.58));
      b.position.set(MU.lerp(-2,-19.85,glide),-.32+.019*Math.sin(clock*1.7),MU.lerp(36,21.6,glide));
      b.rotation.set(.012*Math.sin(clock*1.4),-2.23-turn*1.53+drift*.48,.022*Math.sin(clock*1.8),'YXZ');
      strokeBoat(a,stroke,force);
      const notice=speech.clip==='gunnar-lykta'?1:0;
      a.state.look=-1.05*turn-.72*drift;
      a.state.lookUp+=(.08*turn-.41*notice-a.state.lookUp)*Math.min(1,dt*4);
    }
    // Vänd sig mot den man pratar med.
    const talking=speech.open&&(speech.actor===a||nearIt?.id===id&&!$('dlg').hidden);
    if(K.steg===3&&!film.active&&threshold.walk(a,dt)){a.state.talk=0;a.update(dt,clock);continue}
    const staged=vaka.pose(a,dt,speech);
    const atDoor=staged||K.steg===2&&!film.active&&threshold.pose(a,dt,speech);
    if(!atDoor&&talking&&!a.boat&&a.state.pose!=='sit'){
      const p=player().root.position,d=Math.atan2(p.x-a.root.position.x,p.z-a.root.position.z);
      let diff=d-a.root.rotation.y;diff=Math.atan2(Math.sin(diff),Math.cos(diff));a.root.rotation.y+=diff*Math.min(1,dt*4);
    }else if(!atDoor&&a.home&&!a.boat){
      let diff=a.home.ry-a.root.rotation.y;diff=Math.atan2(Math.sin(diff),Math.cos(diff));a.root.rotation.y+=diff*Math.min(1,dt*1.5);
    }
    a.state.talk=speech.actor===a?voiceLevel()||(speech.clip?0:(.35+.35*Math.sin(clock*11))*(clock%1<.75?1:0)):0;
    const sharpening=id==='tyke'&&!morning();
    if(id==='tyke'){
      if(a.state.sharpening&&!sharpening)a.sharpen(null);
      a.state.sharpening=world.tykeTools.visible=sharpening;
      const working=sharpening&&!talking;
      const before=a.state.gesture;
      a.state.gesture+=((working?.5+.5*Math.sin(clock*3):0)-a.state.gesture)*Math.min(1,dt*9);
      if(working&&before<.28&&a.state.gesture>=.28&&!film.active&&!passage.active)
        Audio.scrape(a.root.position.distanceTo(player().root.position));
      a.state.lookUp+=((working?-.55:0)-a.state.lookUp)*Math.min(1,dt*4);
    }
    if(!staged)a.state.speed=0;
    a.update(dt,clock);
    if(sharpening){world.sharpen(a.state.gesture);a.sharpen(a.state.gesture)}
    if(a.boat)a.holdOars(world.boat);
  }
  if(gunnarStroke>0)gunnarStroke=Math.max(0,gunnarStroke-dt);
  // I filmen står bröderna i dörren även om berättelsen är längre fram.
}

function updateCamera(dt){
  if(film.active){if(!film.camera(camera))camera.position.set(0,-100,0);return}
  if(vaka.active){vaka.view(dt);return}
  if(cam.shot){
    camera.position.lerp(cam.shot.pos,Math.min(1,dt*1.4));
    cam.look.lerp(cam.shot.look,Math.min(1,dt*1.6));camera.lookAt(cam.look);
    cam.target.copy(cam.look);return;
  }
  const p=player();
  if(!p||!loaded){camera.position.set(-30,8,30);camera.lookAt(0,2,0);return}
  if(K.steg===2&&!passage.active&&threshold.view(dt,speech))return;
  const head=tmp.copy(p.root.position).add(tmp2.set(0,1.45-(inReeds()?.32*reeds.fog:0),0));
  let target=head,dist=cam.dist,pitch=cam.pitch,yaw=cam.yaw;
  if(cam.focus?.boat){
    // Gunnar sitter lägre än en stående samtalspartner. Håll ansiktet ovanför svaren.
    const b=world.boat;
    const aim=b.localToWorld(new V(0,.99,-.07));
    const eye=b.localToWorld(new V(1.86,1.52,-1.47));
    cam.target.lerp(aim,Math.min(1,dt*4));
    camera.position.lerp(eye,Math.min(1,dt*4));
    camera.lookAt(cam.target);return;
  }
  if(cam.focus&&cam.focus.root.visible){
    const f=cam.focus.root.position;
    target=head.clone().lerp(tmp2.copy(f).add(new V(0,1.4,0)),.5);
    const away=Math.atan2(p.root.position.x-f.x,p.root.position.z-f.z);
    yaw=away+.55;dist=Math.max(3.2,p.root.position.distanceTo(f)*.9+2.2);pitch=.16;
    cam.yaw+=(Math.atan2(Math.sin(yaw-cam.yaw),Math.cos(yaw-cam.yaw)))*Math.min(1,dt*2);yaw=cam.yaw;
  }
  cam.target.lerp(target,Math.min(1,dt*6));
  const want=new V(Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist).add(cam.target);
  const gy=world.groundAt(want.x,want.z)+.4;if(want.y<gy)want.y=gy;
  if(want.y<.35)want.y=.35;
  if(!cam.ready){camera.position.copy(want);cam.ready=true}
  else camera.position.lerp(want,Math.min(1,dt*7));
  camera.lookAt(cam.target);
  // Kameran följer långsamt efter när man går rakt fram.
  if(!cam.focus&&p.state.speed>.3&&performance.now()-(cam.manual||0)>2500){
    const behind=p.root.rotation.y+Math.PI;let d=behind-cam.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));
    if(Math.abs(d)<2.2)cam.yaw+=d*Math.min(1,dt*.6);
  }
}
function updateHud(){
  camera.updateMatrixWorld();
  for(const el of labelEls.values())el.dataset.seen='';
  const p=player().root.position;
  const list=interactables();
  nearIt=null;let best=1e9;
  for(const it of list){
    const pos=it.pos(),d=Math.hypot(pos.x-p.x,pos.z-p.z);
    const r=it.r??2.4;
    if(d<r&&d<best){best=d;nearIt=it}
    if(it.name&&d<(it.goal?18:8)&&$('dlg').hidden)label(it.id,it.name,pos.clone().add(new V(0,(it.h??1.8)+.35,0)),it.goal?'goal':'');
  }
  // Namnskyltar för personer i närheten.
  for(const id of ['gunnar','tyke','unaman','sunaman','vinaman','ylva']){
    if((K.steg===2||threshold.leaving)&&['unaman','vinaman','sunaman'].includes(id))continue;
    const a=people[id];if(!a?.root.visible||list.some(it=>it.id===id)||!$('dlg').hidden)continue;
    const pos=a.root.position;if(pos.distanceTo(p)<12&&(id!=='gunnar'||K.steg>=2))label('n-'+id,nameOf(id),pos.clone().add(new V(0,2.1,0)));
  }
  // Målet: närmaste plats som hör till uppdraget.
  const g=goalPoint();
  const arrow=$('bearing');
  arrow.hidden=true;
  if(inReeds()&&!speech.open&&(reeds.ready||reeds.answering)){
    const mark=tmp.copy(world.boat.position);mark.y+=1.55;mark.project(camera);
    if(mark.z>1||Math.abs(mark.x)>.95){
      const right=(mark.z>1?-mark.x:mark.x)>0;
      arrow.hidden=false;arrow.style.left=right?'94%':'6%';arrow.style.top='50%';
      arrow.style.transform='translate(-50%,-50%) rotate('+(right?0:180)+'deg)';
    }
  }
  if(morning()&&g&&$('dlg').hidden&&!film.active&&g.pos.distanceTo(p)>6){
    // Visa vägen runt långhusets hörn på väg från porten till stranden.
    const dest=K.steg===9&&p.z< -2.6&&p.x< -4?new V(-5.6,0,-1.7):g.pos;
    const angle=Math.atan2(dest.x-p.x,dest.z-p.z)-cam.yaw;
    const dx=Math.sin(angle),dy=Math.cos(angle);
    arrow.style.left=(50+dx*40)+'%';arrow.style.top=(50+dy*28)+'%';
    arrow.style.transform='translate(-50%,-50%) rotate('+Math.atan2(dy,dx)+'rad)';
    arrow.hidden=false;
  }
  if(!morning()&&g&&$('dlg').hidden&&nearIt?.id!==g.id&&!labelEls.get(g.id)?.dataset.seen)label('goal',g.id==='threshold'?'Kyrkporten':'Mål',g.pos.clone().add(new V(0,g.h,0)),'goal');
  for(const [k,el] of labelEls){if(!el.dataset.seen)el.style.opacity=0}
  const prompt=$('prompt');
  $('tracker').hidden=K.steg===2&&(nearIt?.id==='threshold'||threshold.watching);
  prompt.hidden=!nearIt||!$('dlg').hidden||film.active||!!document.querySelector('dialog[open]');
  if(nearIt)$('ptxt').textContent=nearIt.verb;
}
function goalPoint(){
  const st=K.steg;
  if(vaka.busy)return null;
  if(morning()){
    const target=st===8?'ylva':st!==9?null:K.bevis?'gunnar':!canCompare()?'ylva':null;
    return target&&people[target]?{id:target,pos:people[target].root.position}:null;
  }
  if(st<=1)return null;
  if(st===2){
    const pos=threshold.approachPoint();
    return player().root.position.distanceTo(SP.door)>4?{id:'threshold',pos,h:pos.z>-3?1.3:2.6}:null;
  }
  if(st===3&&threshold.leaving)return null;
  if(st===3)return {id:'unaman',pos:people.unaman.root.position,h:2.3};
  if(st===4&&K.sunamanTalat&&K.toner.length<4)return null;
  if(st===4)return {id:'sunaman',pos:people.sunaman.root.position,h:2.3};
  if(st===5)return {id:'tyke',pos:people.tyke.root.position,h:1.9};
  if(st===6)return {id:'unaman',pos:people.unaman.root.position,h:1.8};
  return null;
}

// ---------- start ----------
async function start(){
  await loadCast();
  loadGhost();
  loaded=true;
  const p=player();
  // Nyvaken i vassen, eller där berättelsen slutade.
  if(K.steg===8)atChurch();
  else if(K.steg===2&&K.paired)threshold.resume(p.root);
  else if(K.steg<=1){
    const narrow=camera.aspect<.8;
    p.root.position.set(-25,0,17.6);p.root.rotation.y=narrow?.76:.88;
    cam.yaw=(narrow?1.04:1.22)-Math.PI;cam.pitch=.055;cam.dist=narrow?4.7:4.05;
  }
  else{p.root.position.set(SP.landing.x-.2,0,SP.landing.z-2);p.root.rotation.y=Math.PI;cam.yaw=K.steg===2?.54:0}
  if(K.steg!==8){cam.target.copy(p.root.position);cam.target.y=world.groundAt(cam.target.x,cam.target.z)+1.45}
  if(K.steg>=2)moor();
  placeCast();ui();gather();
  $('load').style.opacity=0;setTimeout(()=>$('load').remove(),900);
  if(K.steg===0)startStep(1);
  document.body.classList.remove('opening');Audio.ambience();
}
requestAnimationFrame(frame);
start();
// Testkrok, samma mönster som kapitel 1.
window.sigfrid1008={arrive:reeds.arrive,get K(){return K},get S(){return S},people,world,film,vaka,talk,startStep,interactables,use,raise,get near(){return nearIt},scene,camera,
  tick:()=>frame(performance.now())};
})();
