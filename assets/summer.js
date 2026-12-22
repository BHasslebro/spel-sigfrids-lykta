/* Sommaren 1959. Scen, rekvisita och pekstyrning för Runorna vid koret. */
const Summer = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const V = THREE.Vector3;
  // Följ scenens klocka även när filmen pausas eller ljudet stängs av.
  function letterbox(panel,remaining,duration){
    const u=Math.min(1,Math.max(0,remaining/duration));
    panel.style.setProperty('--frame',u*u*(3-2*u));
  }
  function outfit(p) {
    const part = name => p.getObjectByName(name);
    function detail(parent, shape, color, x, y, z) {
      const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({color, roughness:.8}));
      mesh.position.set(x,y,z);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }
    part('jackskort').visible=false;
    for(const side of ['v','h']) {
      const arm = 'arm_'+side;
      part(arm+'_nedre').material=part(arm+'_hand').material;
      part(arm+'_manschett').visible=false;
      detail(part('armb_'+side),new THREE.CylinderGeometry(.065,.067,.067,14),0xffbd54,0,-.013,0);
    }
    detail(p,new THREE.CylinderGeometry(.181,.182,.056,24),0x432318,0,.886,0).scale.z=.73;
    const strap = new THREE.CatmullRomCurve3([
      [-.17,.92,-.16],[-.03,1.18,-.13],[.15,1.44,-.103],[.14,1.507,0],
      [.13,1.44,.125],[-.04,1.15,.137],[-.175,.96,.08],[-.2,.92,-.15]
    ].map(a=>new V(...a)));
    detail(p,new THREE.TubeGeometry(strap,40,.021,7),0x522d17,0,0,0);
    const bag=new THREE.Group();
    bag.position.set(-.128,.89,-.177);
    bag.rotation.y=.29;
    p.add(bag);
    const box=(w,h,d,col,x,y,z)=>detail(bag,new THREE.BoxGeometry(w,h,d),col,x,y,z);
    // Mjukt rundade läderkanter på väskan och locket.
    function leather(w,h,d,r,color,y,z){
      const shape=new THREE.Shape(),a=w/2-r,b=h/2-r;
      shape.moveTo(-a,-b);
      shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();
      const geo=new THREE.ExtrudeGeometry(shape,{
        depth:d-2*r,bevelThickness:r,bevelSize:r,bevelSegments:3
      });
      detail(bag,geo.center(),color,0,y,z);
    }
    leather(.32,.244,.124,.019,0x552c1c,0,0);
    leather(.342,.14,.026,.011,0x93542b,.056,-.069);
    leather(.344,.03,.146,.012,0x814420,.122,-.006);
    for(const x of [-.106,.106]) {
      box(.033,.21,.014,0x402016,x,.003,-.087);
      box(.045,.033,.016,0xe6b760,x,-.026,-.097);
    }
    p.userData.bag=bag;
  }

  function joystick(el,cancelWalk,options){
    const knob=el.firstElementChild;
    let owner=null,origin,base,radius;
    const stick={
      x:0,y:0,
      get active(){return owner!==null},
      owns(e){return owner===e.pointerId},
      reset(){
        owner=null;stick.x=stick.y=0;
        knob.style.transform=el.style.transform='';
        el.classList.remove('active','running');
      },
      start(e,point){
        if(owner!==null||el.hidden)return;
        owner=e.pointerId;
        const box=el.getBoundingClientRect();
        radius=box.width*.34;
        base={x:box.left+box.width/2,y:box.top+box.height/2};
        // En tumme på själva knoppen ska kunna vila utan att figuren rör sig.
        const center=Math.hypot(e.clientX-base.x,e.clientY-base.y)<radius*.53;
        origin=point||(center&&options.floating?{x:e.clientX,y:e.clientY}:{...base});
        cancelWalk();el.classList.add('active');
        move(e);
      },
      move
    };
    function move(e){
      if(!stick.owns(e))return;
      let x=e.clientX-origin.x,y=e.clientY-origin.y;
      const length=Math.hypot(x,y);
      // Låt basen följa långa drag. Det ska gå snabbt att vända även då.
      if(options.floating){
        const excess=length-radius*1.22;
        if(excess>0){
          origin.x+=x*excess/length;origin.y+=y*excess/length;
        }
        el.style.transform='translate('+(origin.x-base.x)+'px,'+(origin.y-base.y)+'px)';
      }
      const amount=THREE.MathUtils.clamp((length/radius-.13)/.87,0,1);
      const visual=1/Math.max(radius,length);
      knob.style.transform='translate('+x*visual*radius+'px,'+y*visual*radius+'px)';
      el.classList.toggle('running',amount>.85);
      // Tåla lite sidledsfel när tummen pekar rakt fram.
      const trim=n=>Math.sign(n)*Math.max(0,Math.abs(n)-length*.085);
      x=trim(x);y=trim(y);
      const gain=amount/(Math.hypot(x,y)||1);
      stick.x=x*gain;stick.y=y*gain;
    }
    el.onpointerdown=e=>{
      if(stick.active||e.button!==0)return;
      e.preventDefault();el.setPointerCapture(e.pointerId);stick.start(e);
    };
    el.onpointermove=move;
    el.onpointercancel=el.onlostpointercapture=el.onpointerup=e=>{
      if(stick.owns(e))stick.reset();
    };
    el.oncontextmenu=e=>e.preventDefault();
    return stick;
  }

  function opening(panel, glow, finish, stage, stone, lamp) {
    const track=panel.querySelector('audio'),play=panel.querySelector('.playIntro');
    const caption=panel.querySelector('p');
    const lines=[
      [0,'Växjö. Sommaren 1959.'],
      [4.85,'Över Växjösjön ligger morgondimman ännu kvar.'],
      [8.54,'Från kyrkbacken hörs hammarslag och röster.'],
      [12.68,'Efter alla dessa år ska domkyrkan äntligen få tillbaka sina två torn.'],
      [18.28,'Men gamla murar bär på gamla hemligheter.'],
      [23.09,'Och när den gamla putsen faller…'],
      [25.49,'…vaknar någonting som länge har legat glömt.'],
      [29.28,'Ett namn, ristat i sten.'],
      [32.31,'Ett löfte som aldrig infriades.'],
      [36.04,'Och en lykta…'],
      [37.4,'…som fortfarande brinner.']
    ];
    // Klockslagen ligger i ljudspåret vid 50, 51,5 och 55 sekunder.
    // Samma tidslinje används utan ljud och efter sista efterklangen.
    const cues=[
      [47.1,'light',''],
      [50,'bell','Ett kort klockslag.'],
      [51.5,'listen','Ett till.'],
      [55,'ring','Ett långt slag klingar över kyrkbacken.'],
      [56.76,'startle',''],
      [59.24,'drop',''],
      [60,'fall',''],
      [63,'accuse',''],
      [68.9,'deny',''],
      [73.8,'question',''],
      [76.7,'wonder',''],
      [81,'call','”Hallå! Du i rött! Vänta!”']
    ];
    // Rösten fortsätter över klippen till lyktan och den fallande sleven.
    const reactions=[
      [50.62,51.48,'Hm?'],
      [53.08,54.64,'Va i…'],
      [56.76,59.15,'Men… vad i all sin dar?!'],
      [59.24,60.32,'Oj!'],
      [60.43,62.63,'Se upp där nere!']
    ];
    // Texten ligger kvar under korta pauser. Munnen följer talet i ljudspåret.
    const dialogue=[
      [63.18,65.61,'Arkitekten','Men vad i all världen håller du på med?'],
      [66.03,68.59,'Arkitekten','Varför ringde du precis när jag skulle sätta upp skylten?'],
      [69.08,69.84,'Vaktmästaren','Jag?'],
      [70.13,71.28,'Vaktmästaren','Käre nån…'],
      [71.64,73.22,'Vaktmästaren','Kläppen ligger ju på verkstan!'],
      [74.06,76.1,'Arkitekten','Hur kan det då ha ringt?'],
      [77,77.49,'Vaktmästaren','Ja…'],
      [78.12,79.07,'Vaktmästaren','Det undrar jag också.']
    ];
    let start=null,playing=false,elapsed=0,run=0;
    function listen(){
      const id=++run;
      play.hidden=true;
      playing=true;
      track.play().catch(error=>{
        if(id!==run)return;
        playing=false;
        if(error.name==='NotAllowedError')play.hidden=false;
      });
    }
    function end(){
      if(panel.hidden)return;
      ++run;
      track.pause();
      panel.hidden=true;
      document.body.classList.remove('opening');
      glow(false);
      finish(elapsed>=84);
    }
    play.onclick=e=>{e.stopPropagation();listen()};
    panel.addEventListener('click',end);
    document.addEventListener('visibilitychange',()=>{
      if(panel.hidden||!playing)return;
      if(document.hidden){++run;track.pause()}
      else listen();
    });
    function prologue(t,cam,portrait){
      const shot=t<4.85?'lake':t<8.54?'water':t<12.68?'worker':t<18.28?'towers':
        t<29.28?'wall':t<36.04?'stone':t<39.69?'lantern':'title';
      if(panel.dataset.shot!==shot)panel.dataset.shot=shot;
      const text=lines.findLast(([at])=>at<=t)[1];
      if(caption.textContent!==text)caption.textContent=text;
      glow(t>=36.04);
      stage('intro',t,cam);
      if(t<8.54){
        const u=t/8.54;
        cam.position.set(44-u*24,7+u*10,105-u*26);
        cam.lookAt(-11,portrait?25:20,0);
      }else if(t<12.68){
        const u=(t-8.54)/4.14;
        cam.position.set(-14-u*1.6,14+u,16-u);
        cam.lookAt(-17,13.3,10.4);
      }else if(t<18.28){
        const u=(t-12.68)/5.6;
        // Sandgärdsgatans siktlinje. Låt även korsen rymmas innanför filmkanterna.
        cam.position.set(-119+u*18,19+u*13,5+u*27);
        cam.lookAt(-18.5,39+u*6,0);
      }else if(t<36.04){
        const u=(Math.min(t,29.28)-18.28)/11;
        const d=1.95+10*(1-u)**2+Math.max(0,36.04-t)*.05;
        cam.position.set(stone.x+d,stone.y+1+3*(1-u),stone.z+.44+5*(1-u));
        cam.lookAt(stone.x,.63+2*(1-u),stone.z);
      }else{
        const u=(t-36.04)/11.06;
        cam.position.set(lamp.x+1.08-u*.6,lamp.y+.28,lamp.z+2.94-u*1.32);
        cam.lookAt(lamp.x,lamp.y+.20-u*.14,lamp.z);
      }
    }
    return {
      get active(){return !panel.hidden},
      begin(){
        if(reduced.matches)return;
        elapsed=0;start=null;playing=false;
        play.hidden=true;
        panel.style.removeProperty('--frame');
        panel.hidden=false;
        panel.dataset.shot='lake';
        document.body.classList.add('opening');
        if(Lykta.sound){track.currentTime=0;listen()}
      },
      end,
      accept(){if(play.hidden)end();else listen()},
      frame(now,cam){
        if(reduced.matches){end();return}
        if(playing){
          elapsed=track.currentTime;
          if(track.ended||track.error)playing=false;
        }
        if(!playing&&play.hidden){
          if(start===null)start=now-elapsed*1000;
          elapsed=(now-start)/1000;
        }
        const portrait=cam.aspect<.82;
        if(elapsed<47.1){prologue(elapsed,cam,portrait);return}
        if(elapsed>=84){end();return}
        const [at,shot,text]=cues.findLast(([at])=>elapsed>=at);
        const voice=reactions.find(([from,to])=>elapsed>=from&&elapsed<to);
        const lineCue=dialogue.findLast(([from])=>from>=at&&from<=elapsed);
        const line=lineCue&&elapsed<80?lineCue[2]+': '+lineCue[3]:voice?'Muraren: '+voice[2]:text;
        if(panel.dataset.shot!==shot)panel.dataset.shot=shot;
        if(caption.textContent!==line)caption.textContent=line;
        glow(['light','bell','listen','ring','startle'].includes(shot));
        const speaking=lineCue&&elapsed<lineCue[1]?lineCue:voice;
        stage(shot,elapsed-at,cam,speaking?elapsed-speaking[0]:null);
        if(shot==='light'){
          const u=(elapsed-47.1)/2.9;
          cam.position.set(-12-u*4,25+u*3,23-u*7);
          cam.lookAt(lamp.x,lamp.y+.2,lamp.z);
        }else if(shot==='ring'){
          const u=Math.sin((elapsed-at)*.88)*.85;
          cam.position.set(lamp.x+1.1-.6*u,lamp.y+.32,lamp.z+3.1-u);
          cam.lookAt(lamp.x,lamp.y+.16,lamp.z);
        }else if(shot==='call'){
          letterbox(panel,84-elapsed,1.25);
        }
      }
    };
  }
  function landscape({scene, people, crowns, water, time, software, texture}) {
    let seed=127;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    const soft=texture(128,128,g=>{
      const fade=g.createRadialGradient(64,64,0,64,64,64);
      fade.addColorStop(0,'#08101cff');
      fade.addColorStop(.4,'#0c1826a0');
      fade.addColorStop(1,'#11152800');
      g.fillStyle=fade;
      g.fillRect(0,0,128,128);
    });
    const plane=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
    function shade(map,alpha) {
      return new THREE.MeshBasicMaterial({map,transparent:true,opacity:alpha,depthWrite:false});
    }
    const contact=shade(soft,.74);
    for(const [actor] of people) {
      const shadow=new THREE.Mesh(plane,contact);
      shadow.scale.set(1.13,1,.85);
      shadow.position.y=.044;
      actor.add(shadow);
    }
    // En gemensam skuggtextur för marken, även på enheter utan skuggkartor.
    const shadeMap=texture(1536,768,g=>{
      g.scale(12,12);
      g.translate(64,32);
      function spot(x,z,w,h,opacity){
        g.globalAlpha=opacity;
        g.drawImage(soft.image,x-w/2,z-h/2,w,h);
      }
      spot(4,0,88,28,.69);
      for(let x=-19;x<33;x+=3)for(const z of [-10,10])spot(x,z,8,4,.43);
      for(const x of [-12,8,24])spot(x,19.5,4,1.8,.89);
      for(const [,r,tree] of crowns){
        const {x,z}=tree.position;
        spot(x,z,6,6,.86);
        if(!software)continue;
        for(let i=0;i<30;i++)spot(x+i*.31,z-i*.13,.68,.59,.19);
        for(let i=0;i<1100;i++){
          const a=random()*6.28,d=Math.sqrt(random())*r;
          const size=.23+random()*.68;
          spot(x+10+Math.cos(a)*d*1.35,z-4.3+Math.sin(a)*d,size*1.6,size,.18+random()*.27);
        }
      }
    });
    const shadeLayer=new THREE.Mesh(plane,shade(shadeMap,.64));
    shadeLayer.position.y=.022;
    shadeLayer.scale.set(128,1,64);
    scene.add(shadeLayer);

    const flowers=texture(128,128,g=>{
      for(let i=0;i<9;i++){
        const x=12+random()*104,y=12+random()*70;
        g.strokeStyle='#657128';g.lineWidth=2;
        g.beginPath();g.moveTo(x,y);g.lineTo(x+random()*15-8,128);g.stroke();
        g.fillStyle=i%3?'#fff5cd':'#ffb431';
        for(let j=0;j<5;j++){
          g.beginPath();g.arc(x+5*Math.sin(j*1.257),y+5*Math.cos(j*1.257),3.7,0,6.29);g.fill();
        }
        g.fillStyle='#ffae18';g.fillRect(x-3,y-3,6,6);
      }
    });
    const blooms=new THREE.InstancedMesh(new THREE.PlaneGeometry(.53,.44),
      new THREE.MeshBasicMaterial({map:flowers,alphaTest:.47,side:THREE.DoubleSide}),900);
    const dummy=new THREE.Object3D();
    for(let i=0;i<450;i++){
      const side=random()>.5?1:-1;
      const x=-29+random()*61,z=side*(15+(random()>.47?1:-1)*(1.85+random()*1.24));
      const size=.41+random()*.6;
      dummy.position.set(x,size*.215,z);
      dummy.scale.setScalar(size);
      for(let j=0;j<2;j++){
        dummy.rotation.y=random()*.48+Math.PI*.5*j;
        dummy.updateMatrix();
        blooms.setMatrixAt(i*2+j,dummy.matrix);
      }
    }
    scene.add(blooms);
    // Solglitter och krusningar över Växjösjön.
    water.material.onBeforeCompile=shader=>{
      shader.uniforms.seconds=time;
      shader.vertexShader='varying vec2 lake;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nlake=position.xz;');
      shader.fragmentShader='varying vec2 lake;uniform float seconds;\n'+shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        float wave=sin(lake.y*11.+sin(lake.x*1.5+seconds)*2.+seconds*1.8)
            +.6*sin(lake.y*4.+lake.x*.55+seconds*1.1);
        normal=normalize(normal+vec3(.04*sin(lake.x*2.+seconds),.11*wave,.1*wave));
        diffuseColor.rgb+=vec3(.45,.32,.18)*smoothstep(1.28,1.56,wave);
        `);
    };
    const dots=[];
    for(let i=0;i<1200;i++)dots.push(random()*74-35,random()**2*5+.18,(i%2?1:-1)*(12+random()*9));
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(dots,3));
    const dust=new THREE.Points(geometry,new THREE.PointsMaterial({size:.035,color:0xffe6a3,transparent:true,depthWrite:false}));
    scene.add(dust);

    // Silhuetter av svalor. Varje fågel har två vingar med en gemensam skuldra.
    const birds=new THREE.Group(),wings=new THREE.BufferGeometry();
    const vertices=new THREE.BufferAttribute(new Float32Array(9*6*3),3);
    wings.setAttribute('position',vertices);
    const flock=new THREE.Mesh(wings,new THREE.MeshBasicMaterial({color:0x312c29,side:THREE.DoubleSide}));
    flock.frustumCulled=false;
    birds.add(flock);scene.add(birds);
    return (t,sun)=>{
      dust.visible=birds.visible=!reduced.matches;
      if(reduced.matches)return;
      dust.position.set(Math.sin(t*.16)*3,Math.sin(t*.75)*.14,Math.cos(t*.2));
      dust.material.opacity=sun*.73;
      birds.position.set(-7+33*Math.sin(.11*t),26+3*Math.sin(t*.5),30+14*Math.cos(.11*t));
      for(let i=0;i<9;i++){
        const x=i*1.64,y=Math.sin(i*17+t*.4)*1.6,z=Math.sin(i*2)*4;
        for(let j=0;j<2;j++){
          const k=i*6+j*3;
          vertices.setXYZ(k,x-.21,y,z);
          vertices.setXYZ(k+1,x+.18,y,z);
          vertices.setXYZ(k+2,x-.08,y+Math.sin(t*7+i)*.3,z+(j?.64:-.64));
        }
      }
      vertices.needsUpdate=true;
    };
  }
  // Korta fraser i d-moll. Stegen följer den sträcka som figuren faktiskt gått.
  function score(ac,noise){
    const bus=ac.createGain();
    bus.connect(ac.destination);
    let hushed=false;
    function sync(){
      const enabled=Lykta.sound&&!document.hidden;
      const fade=!enabled ? .015 : hushed ? .15 : .45;
      bus.gain.setTargetAtTime(enabled&&!hushed?1:0,ac.currentTime,fade);
    }
    sync();
    addEventListener('ljud',sync);
    document.addEventListener('visibilitychange',sync);
    function note(freq,delay,duration,volume,attack=.024){
      const start=ac.currentTime+delay;
      const osc=ac.createOscillator(),gain=ac.createGain();
      osc.frequency.value=freq;
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(volume,start+attack);
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
      osc.connect(gain).connect(bus);
      osc.start(start);osc.stop(start+duration+.01);
    }
    function knock(){
      const start=ac.currentTime,src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
      src.buffer=noise;
      filter.type='bandpass';
      filter.frequency.value=630;
      filter.Q.value=3;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.linearRampToValueAtTime(.32,start+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.14);
      src.connect(filter).connect(gain).connect(bus);
      src.start(start,Math.random());src.stop(start+.16);
      note(192,0,.36,.063,.004);
    }
    // Ett dämpat knarr följt av årbladet som går genom vattnet.
    function oar(){
      const start=ac.currentTime;
      note(153,0,.24,.026,.015);
      note(121,.045,.4,.014,.025);
      const splash=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
      splash.buffer=noise;
      filter.type='bandpass';filter.Q.value=.75;
      filter.frequency.setValueAtTime(370,start);
      filter.frequency.linearRampToValueAtTime(1350,start+.24);
      filter.frequency.exponentialRampToValueAtTime(260,start+1.1);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(.14,start+.23);
      gain.gain.exponentialRampToValueAtTime(.0001,start+1.5);
      splash.connect(filter).connect(gain).connect(bus);
      splash.start(start,Math.random()*.4);splash.stop(start+1.6);
    }
    let nextPhrase=0,bar=0,nextOar=0;
    const phrases=[
      [293.66,440,523.25,493.88,440],
      [261.63,392,440,329.63],
      [220,293.66,349.23,440,392],
      [196,293.66,329.63,293.66]
    ];
    return (stage,vision,crossing=false,quiet=false)=>{
      if(quiet!==hushed){hushed=quiet;sync()}
      if(hushed)return;
      if(!Lykta.sound||ac.state!=='running')return;
      if(crossing){
        if(ac.currentTime>=nextOar){oar();nextOar=ac.currentTime+2.55}
        return;
      }
      if(vision)knock();
      if(ac.currentTime<nextPhrase)return;
      const tune=phrases[bar++%phrases.length],tempo=stage===7?.44:.75;
      note(tune[0]/2,0,6,.035,.5);
      tune.forEach((f,i)=>{
        note(f,i*tempo,3,.023);
        note(f*2.005,i*tempo,1.6,.005);
      });
      nextPhrase=ac.currentTime+(stage===7?5:12);
    };
  }
  return {score,landscape,outfit,joystick,opening,letterbox,reduced};
})();
