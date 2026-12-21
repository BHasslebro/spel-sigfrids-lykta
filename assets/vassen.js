/* Scen 1.1. Spelaren kan gå och vrida kameran redan under det första årtaget.
   Båten driver i dimkanten tills spelaren har gett tecken med lyktan. */
function createReeds({scene,world,people,cam,camera,reduced,audio,whistle,playWhistle,signalled,onSignal,onChange}){
  const {smootherstep:ease,lerp}=THREE.MathUtils,boat=world.boat;
  const title=document.getElementById('shoreTitle');
  const start=reduced.matches||signalled?8.5:0;
  let guiding=!start,time=start,answer=signalled?0:-1,done=false,paused=false,missed=false;
  const forward=new THREE.Vector3(),eye=new THREE.Vector3(),target=new THREE.Vector3();
  // En slöja framför båten. Den sjunker under råseglet innan den släpper fram roddaren.
  const bank=new THREE.Mesh(new THREE.PlaneGeometry(46,8),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{mist:{value:1},time:world.uniforms.time},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float mist,time;
      void main(){
        float x=v.x*46., y=v.y*8.-.1;
        float drift=sin(x*1.6+time*.3)+.45*sin(x*3.1+y*2.-time*.6)+.7*sin(x*.72-time*.24);
        float veil=1.-smoothstep(.1,2.4,y+drift*.19-mist*3.2);
        float edges=smoothstep(.0,.32,v.x)*(1.-smoothstep(.68,1.,v.x))*smoothstep(-.1,.42,y);
        vec3 color=mix(vec3(.43,.50,.61),vec3(.88,.71,.61),.42+.2*sin(x*.3)+.04*drift);
        gl_FragColor=vec4(color,veil*edges*min(1.,mist*2.7));
      }`
  }));
  bank.position.set(-16,3.88,24);bank.rotation.y=-2.23;bank.renderOrder=1;
  bank.visible=false;scene.add(bank);
  const ready=()=>time>=7.4&&answer<0;
  function call(){
    if(!Lykta.sound||paused||done||!whistle.paused)return;
    // En ny flik kan behöva en första beröring för att få spela upp ljud.
    missed=false;
    playWhistle(()=>{missed=true});
  }
  function unlock(){
    if(paused||done||!Lykta.sound)return;
    audio.ctx();
    if(missed&&answer<0)call();
  }
  function signal(){
    if(!ready()||paused)return;
    answer=0;missed=false;onSignal();onChange();
  }
  function arrive(){
    time=Math.max(time,8.5);answer=10;done=true;onChange();
  }
  function update(dt,active){
    paused=!active;
    if(!active||done){
      bank.visible=false;title.hidden=true;
      return;
    }
    const before=time;
    time+=dt;
    if(before<.65&&time>=.65)audio.oar(.52);
    if((before<1.6&&time>=1.6)||(start&&before===start&&!signalled&&time>start))call();
    if(before<7.4&&time>=7.4)onChange();
    if(answer<0&&Math.floor(time/15)>Math.floor(before/15))call();
    if(answer>=0){
      const last=answer;answer+=dt;
      if(last<1.1&&answer>=1.1)call();
      if(answer>=10)arrive();
    }
    title.hidden=reduced.matches||time>6.7||answer>=0;
    if(!title.hidden)title.style.opacity=ease(time,3.4,4.2)*(1-ease(time,5.2,6.7));
    bank.material.uniforms.mist.value=(1-.86*ease(time,4.2,8.2))*(1-ease(answer,.5,4));
    bank.visible=bank.material.uniforms.mist.value>0;
  }
  function view(){
    // Öppna på speglingen, följ lyktan upp. Avbryt direkt när spelaren styr.
    if(time>=5||cam.manual||people.player.state.speed>0)guiding=false;
    if(!guiding)return;
    const p=people.player.root.position,u=ease(time,.6,5);
    forward.set(-Math.sin(cam.yaw),0,-Math.cos(cam.yaw));
    eye.copy(p).addScaledVector(forward,-1.7);eye.y=.56;
    eye.x-=forward.z*.68;eye.z+=forward.x*.68;
    target.copy(p).addScaledVector(forward,.62);target.y=.06;
    camera.position.lerp(eye,1-u);
    camera.lookAt(target.lerp(cam.target,u));
  }
  return {update,view,unlock,signal,arrive,
    get ready(){return ready()},get arrived(){return done},
    get hidden(){return time<4.2},
    get visibility(){return ease(time,4.2,8.2)},
    get light(){return ease(time,1.3,2.35)},
    get lifting(){return answer>=0&&answer<2.8},
    get attention(){return ease(time,1,2.2)*(1-ease(time,5,7))},
    get fog(){return 1-ease(answer,0,9.7)},
    get time(){return time},
    // Två mjuka inbromsningar, en när han lyssnar och en när han lägger till.
    get progress(){return .43*ease(time,0,8.5)+.57*ease(answer,.65,10)},
    get force(){return (1-ease(time,5,8))+ease(answer,.65,2)*(1-ease(answer,7.3,9.4))},
    get answering(){return answer>=0}
  };
}
