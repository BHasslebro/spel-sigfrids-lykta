/* Scen 1.4, andra delen. Midsommarvakan i träkyrkan och Gröpes besök.
   Allt är placerat i kyrkans egna mått: x längs långhuset mot altaret, z tvärs över.
   Sidorna i samtalet driver handlingen. Den som bläddrar snabbt hoppar till rätt läge. */
function createVaka({scene,world,people,camera,cam,K,S,audio,hymn,L,talk,fade,reduced,save,finish}){
  const V=THREE.Vector3,{clamp,lerp,smootherstep:ease}=THREE.MathUtils,pi=Math.PI;
  const church=world.church,floor=.08,center=church.position;
  const at=(x,y,z)=>new V(x,y,z).add(center);
  const angle=d=>Math.atan2(Math.sin(d),Math.cos(d));
  const BARN=[
    {model:'ylva.glb',rest:1.38,height:1.22,mouth:1.185,mouthZ:.089,face:1.44,x:-.35,z:-1.02,
      recolor:[{hue:.27,range:.13,minS:.1,mid:.25,to:'#6e3b2c'}]},
    {model:'vinaman.glb',rest:1.6,height:1.3,mouth:1.391,mouthZ:.08,face:1.67,x:-1.5,z:-.98,
      recolor:[{hue:.08,range:.05,minS:.12,maxL:.34,mid:.26,to:'#33465a'}]},
    {model:'vinaman.glb',rest:1.6,height:1.12,mouth:1.391,mouthZ:.08,face:1.67,x:-.8,z:1,
      recolor:[{hue:.08,range:.05,minS:.12,maxL:.34,mid:.26,to:'#4b4a30'}]}
  ];
  const barn=[],altarSpot=new V(3.28,1,0),hand=new V(),eye=new V(),aim=new V(),spot=new V();
  const home=new V();
  let active=false,busy=false,loading=null,cup=null,shot=null,cut=false,song=0;
  let goal=null,facing=0,held=0,holding=false,heft=0,homeYaw=0,homeCam=0,time=0;

  // Gröpe och barnen hämtas först när psalmen börjar öva sig, inte vid kapitelstarten.
  function load(){
    return loading??=(async()=>{
      const g=Rig.actor(await Rig.load('grope.glb'),{carrier:true,name:'Gröpe',rest:1.84,height:1.84,mouth:1.622,mouthZ:.095,face:1.9});
      g.id='grope';g.root.visible=false;g.heading=0;
      for(const b of BARN){
        const a=Rig.actor(await Rig.load(b.model),{...b,name:'Barn'});
        a.root.visible=false;a.spot=b;scene.add(a.root);barn.push(a);
      }
      scene.add(g.root);people.grope=g;
    })();
  }
  function put(a,x,z,yaw,y=floor){
    a.root.visible=true;a.root.position.copy(at(x,y,z));a.root.rotation.set(0,yaw,0);
    a.path=null;a.target=null;a.home={pos:a.root.position.clone(),ry:yaw};a.state.speed=0;a.snapPose('stand');
  }
  // Före och efter vakan sitter barnen inte i kyrkan utan står samlade kring brasan.
  const RING=[[-1.75,-.55],[-.75,-1.65],[1.25,1.3]];
  let gathered=false;
  function gather(on){
    gathered=on;
    if(active||!barn.length)return;
    const f=world.spots.fire;
    barn.forEach((a,i)=>{
      a.root.visible=on;if(!on)return;
      const [x,z]=RING[i];
      a.root.position.set(f.x+x,world.groundAt(f.x+x,f.z+z),f.z+z);a.root.rotation.set(0,Math.atan2(-x,-z),0);
      a.home={pos:a.root.position.clone(),ry:a.root.rotation.y};a.state.speed=a.state.talk=0;a.snapPose('stand');
    });
  }
  const circles=()=>gathered&&!active?barn.map(a=>[a.root.position.x,a.root.position.z,.36]):[];
  function nearest(p){
    if(!gathered||active)return null;
    let best=null,d=1e9;
    for(const a of barn){const e=a.root.position.distanceToSquared(p);if(e<d){d=e;best=a.root.position}}
    return best;
  }
  const west=-pi/2,east=pi/2;
  function stage(){
    active=true;time=0;held=0;holding=false;goal=null;cut=true;
    const p=people.player;
    home.copy(p.root.position);homeYaw=p.root.rotation.y;homeCam=cam.yaw;
    cup=world.chalice();
    for(const a of Object.values(people))if(!['player','sunaman','ylva'].includes(a.id))a.root.visible=false;
    put(p,1.15,-1.08,.6);
    put(people.sunaman,2.5,.88,west-.35);
    put(people.ylva,1.55,1.2,west-.9);
    for(const a of barn)put(a,a.spot.x,a.spot.z,a.spot.z<0?.95:2.2);
  }
  function leave(){
    active=busy=false;shot=null;
    people.grope.root.visible=false;
    for(const a of barn)a.root.visible=false;
    cup.position.set(0,.5,0);cup.rotation.set(0,0,0);
    const p=people.player.root;p.position.copy(home);p.rotation.y=homeYaw;
    cam.yaw=homeCam;cam.ready=false;cam.target.copy(home).y+=1.45;
  }

  // Bildutsnitt i kyrkans mått. follow = titta på Gröpe medan han går.
  function view(from,to,{follow=false,drift=.12}={}){shot={from,to,follow,drift,t:0};cut=true}
  const views={
    kor:()=>view([-3.35,1.72,.1],[2.4,1.18,.05],{drift:.5}),
    sunaman:()=>view([1.02,1.5,.02],[2.5,1.42,.9]),
    ylva:()=>view([.62,1.2,.2],[1.55,1.08,1.15]),
    dorr:()=>view([1.5,1.42,-.42],[-4.2,1.28,0],{drift:.3}),
    gang:()=>view([3,1.66,-.9],[-1,1.3,0],{follow:true}),
    vag:()=>view([.42,1.5,-.62],[1.75,1.36,0]),
    svar:()=>view([1.12,1.5,.45],[2.5,1.42,.92]),
    altare:()=>view([.35,1.66,-.98],[2.45,1.16,0]),
    motalet:()=>view([2.42,1.62,.56],[1.5,1.47,-.02],{drift:.06}),
    ut:()=>view([2.6,1.5,.42],[-3,1.3,0],{follow:true}),
    troskel:()=>view([-1.35,1.55,.5],[-3.4,1.5,0]),
    viska:()=>view([1.25,1.2,1.62],[2.7,1.04,1.32])
  };
  const local=a=>spot.copy(a.root.position).sub(center);
  function grope(x,yaw){goal=null;facing=yaw;put(people.grope,x,0,yaw)}
  function walk(x,yaw){goal={x,yaw}}

  // Hela kören, sedan färre röster, till sist ingen.
  function tystna(){
    song=2.5;
    audio.sing(hymn.slice(0,2),{voices:5,vol:.1,dur:.6});
    audio.sing(hymn.slice(2,3),{voices:2,vol:.05,dur:.6,start:1.36});
    audio.sing(hymn.slice(3),{voices:1,vol:.026,dur:.5,start:2.04});
  }
  function borjaOm(){
    song=5;
    audio.sing(hymn.slice(0,1),{voices:1,vol:.055,dur:.7});
    audio.sing(hymn.slice(1,2),{voices:1,vol:.06,dur:.7,start:.8});
    audio.sing(hymn.slice(2),{voices:4,vol:.08,dur:.7,start:1.6});
    audio.sing(hymn,{voices:5,vol:.1,dur:.5,start:3.3});
  }
  const cue=(line,fn)=>({...(typeof line==='string'?{text:line}:line),cue:fn});

  function start(){
    if(busy)return;
    busy=true;
    const begin=()=>{stage();scen()};
    load().then(()=>{
      if(reduced.matches)begin();
      else fade('Midsommarvaka i träkyrkan',begin,700);
    }).catch(e=>{console.warn('Vakan kunde inte byggas',e);busy=false;finish()});
  }
  function scen(){
    talk([
      ['scen',cue('Barnen sjunger. Ylva sjunger falskt och högst.',()=>{views.kor();song=4.2;audio.sing(hymn,{voices:5,vol:.1,dur:.7})})],
      ['sunaman',cue(L('sunaman-sjung','Sjung inte vackert, Ylva. Sjung så att Gud hör dig. Han sitter långt bak.'),views.sunaman)],
      ['ylva',cue(L('ylva-fiskarna','Fiskarna hör oss också. Gunnar säger det.'),views.ylva)],
      ['tanke',cue('De fyra tonerna. De hördes från sjön, morgonen när skylten var klar.',()=>{people.grope.root.visible=false;views.kor()})],
      ['scen',cue('De sjunger psalmen från början till slut för första gången. Mitt i sista versen tystnar de, en röst i taget.',()=>{
        grope(-4.75,east);holding=false;held=0;tystna();views.dorr();
      })],
      ['scen',cue('En man har stått i dörren och lyssnat. Han går fram till altaret och lyfter silverkalken.',()=>{
        grope(-4.1,east);holding=false;held=0;walk(2.55,east);views.gang();
      })],
      ['grope',cue(L('grope-vaga','Vacker sång. Och ett vackert kärl. Vad tror ni att det väger?'),()=>{
        grope(1.78,west);holding=true;held=1;views.vag();
      })],
      ['sunaman',cue(L('sunaman-lagom','Lagom mycket för att dricka ur, Gunnar. För mycket för att bära hem.'),()=>{facing=.72;views.svar()})],
      ['scen',cue('Mannen ler, men han behåller kalken i handen. Barnen ser på dig.',()=>{facing=west;views.vag()})]
    ],[
      ['Ställ dig framför altaret',()=>svar('altare')],
      ['Börja sjunga igen',()=>svar('sjung')]
    ]);
  }
  function svar(val){
    K.vaka=val;save();
    const lines=val==='sjung'?[
      ['scen',cue('Du tar psalmens första ton. Ylva tar nästa. Sedan kommer de andra.',()=>{facing=west;borjaOm();views.kor()})],
      ['grope',cue(L('grope-sjung','Sjung ni. Det låter fint härifrån.'),()=>{views.vag()})]
    ]:[
      ['scen',cue('Du ställer dig mellan honom och altaret. Lyktan brinner lugnt. Han ser på den innan han ser på dig.',()=>{
        put(people.player,2.68,0,west);grope(1.55,east);views.altare();
      })],
      ['grope',cue(L('grope-lanat','Främlingen med prästernas lykta vaktar prästernas silver. Vi får se vem av oss som har lånat mest.'),views.motalet)]
    ];
    talk(lines.concat([
      ['scen',cue(val==='sjung'?'Han ställer tillbaka kalken och går. I dörren vänder han sig om.':'Han ställer kalken på altaret bakom dig och går. I dörren vänder han sig om.',()=>{
        holding=false;held=0;grope(1.2,west);walk(-3.45,east);views.ut();
      })],
      ['grope',cue(L('grope-bara','Allt går att bära. Om man är tillräckligt många.'),()=>{grope(-3.45,east);views.troskel()})],
      ['ylva',cue(L('ylva-grope','Han heter också Gunnar. Men alla säger Gröpe. Fast aldrig när han hör det.'),()=>{
        people.grope.root.visible=false;put(people.ylva,2.78,1.5,west);views.viska();
      })],
      ...(S.grope?[['tanke',cue(L('hjalp-grope','Gunnar Gröpe. Det var det namnet vaktmästaren sa.'),views.dorr)]]:[])
    ]),[['Fortsätt',()=>{
      const out=()=>{leave();finish()};
      if(reduced.matches)out();
      else fade('',out,250);
    }]]);
  }

  function pose(a,dt,speech){
    if(!active)return false;
    const r=a.root,s=a.state,speed=1-Math.exp(-dt*5);
    if(a.id==='grope'){
      const x=r.position.x-center.x;
      if(goal){
        const d=goal.x-x,step=Math.min(Math.abs(d),dt*1.42);
        r.position.x+=Math.sign(d)*step;s.speed=Math.abs(d)>.02?1.42:0;
        facing=s.speed?d>0?east:west:goal.yaw;
        if(!s.speed){if(goal.x>0)holding=true;goal=null}
      }else s.speed=0;
      // Golvet ligger högre än marken utanför tröskeln.
      const inside=ease(r.position.x-center.x,-5.2,-4.3);
      r.position.y=lerp(world.groundAt(r.position.x,r.position.z),center.y+floor,inside);
      r.rotation.y+=angle(facing-r.rotation.y)*speed;
      heft+=((holding&&held>.95&&speech.clip==='grope-vaga'?Math.sin(time*3.1):0)-heft)*speed;
      s.heft=heft;s.lookUp+=((holding&&speech.actor!==a?-.3:0)-s.lookUp)*speed;
      return true;
    }
    if(a.id!=='sunaman'&&a.id!=='ylva')return false;
    // Alla följer Gröpe med blicken så länge han är kvar.
    const g=people.grope.root,target=g.visible?g.position:people.player.root.position;
    const want=angle(Math.atan2(target.x-r.position.x,target.z-r.position.z)-a.home.ry);
    r.rotation.y+=angle(a.home.ry+clamp(want,-.7,.7)-r.rotation.y)*speed;
    s.look+=(clamp(want-clamp(want,-.7,.7),-.5,.5)-s.look)*speed;
    s.gesture+=((a.id==='sunaman'&&speech.actor===a?.5:0)-s.gesture)*speed;
    return true;
  }
  function player(p,dt){
    const r=p.root,g=people.grope.root;
    r.position.y=center.y+floor;
    const target=g.visible?g.position:people.sunaman.root.position;
    const want=Math.atan2(target.x-r.position.x,target.z-r.position.z);
    r.rotation.y+=angle(want-r.rotation.y)*(1-Math.exp(-dt*4));
    p.state.speed=0;p.state.look=p.state.lookUp=0;p.state.lantern=true;p.state.talk=0;
    p.state.lift=K.vaka==='altare'&&Math.abs(r.position.z-center.z)<.2;
  }
  function update(dt,clock){
    if(!active&&gathered){
      song=Math.max(0,song-dt);
      const p=people.player.root.position;
      barn.forEach((a,i)=>{
        // De tittar på Sunaman och på främlingen när någon kommer nära.
        const target=a.root.position.distanceTo(p)<3.2?p:people.sunaman.root.position;
        const want=angle(Math.atan2(target.x-a.root.position.x,target.z-a.root.position.z)-a.home.ry);
        a.state.look+=(clamp(want,-.9,.9)-a.state.look)*(1-Math.exp(-dt*2.5));
        a.state.talk=song>0?Math.max(0,.4+.4*Math.sin(clock*6+i)):0;a.update(dt,clock+i*1.7);
      });
      return;
    }
    if(!active)return;
    time+=dt;song=Math.max(0,song-dt);
    const g=people.grope;
    barn.forEach((a,i)=>{
      const target=g.root.visible?g.root.position:people.sunaman.root.position;
      const want=angle(Math.atan2(target.x-a.root.position.x,target.z-a.root.position.z)-a.home.ry);
      a.state.look+=(clamp(want,-1,1)-a.state.look)*(1-Math.exp(-dt*4));
      a.state.talk=song>0?Math.max(0,.45+.4*Math.sin(clock*5+i)):0;
      a.update(dt,clock);
    });
    held=clamp(held+(holding?1:-1)*dt*1.5,0,1);
    g.state.cup=ease(held,0,1);
    // Kalken lyfts från duken och följer sedan greppet runt skaftet.
    spot.copy(altarSpot);
    if(held>0){
      g.root.updateMatrixWorld(true);
      g.handPoint(hand).sub(center);hand.y-=.1;
      spot.lerp(hand,ease(held,.35,1));
    }
    cup.position.set(spot.x-3.5,spot.y-.5,spot.z);
  }
  function see(dt){
    if(!shot)return;
    shot.t+=dt;
    const narrow=clamp((1.15-camera.aspect)*.9,0,.5);
    aim.fromArray(shot.to);
    if(shot.follow&&people.grope.root.visible){local(people.grope);aim.x=spot.x;aim.y=1.36}
    eye.fromArray(shot.from);
    // Långsam kamerarörelse in mot motivet. Smala skärmar backar i stället.
    spot.fromArray(shot.to).sub(eye).normalize();
    eye.addScaledVector(spot,(reduced.matches?0:shot.drift*ease(shot.t,0,7))-narrow);
    eye.x=clamp(eye.x,-3.95,3);eye.z=clamp(eye.z,-2.3,2.3);
    aim.add(center);eye.add(center);
    camera.position.copy(eye);
    if(cut||reduced.matches)cam.target.copy(aim);
    else cam.target.lerp(aim,1-Math.exp(-dt*5));
    cut=false;camera.lookAt(cam.target);
  }
  return {load,sing(sec){song=sec},gather,circles,nearest,start,pose,player,update,view:see,get active(){return active},get busy(){return busy}};
}
