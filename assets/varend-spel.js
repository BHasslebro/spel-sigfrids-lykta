/* Klockan i 1.3 och psalmen i 1.4. Båda spelas i den levande scenen: kameran går nära,
   panelen är genomskinlig och bara kontrollerna ligger ovanpå bilden. */
function createGames({scene,world,people,camera,cam,vaka,audio,hymn,sources,reduced,hide}){
  const V=THREE.Vector3,{clamp,lerp}=THREE.MathUtils;
  const $=id=>document.getElementById(id);
  let active=null,time=0,cut=false,turn=0;
  const eye=new V(),aim=new V(),want=new V(),look=new V(),point=new V();

  // ---------- gemensam scen ----------
  function enter(panel,name,from,to){
    active=name;time=0;cut=reduced.matches;
    want.copy(from);look.copy(to);aim.copy(cam.target);eye.copy(camera.position);
    document.body.classList.add('playing');hide(true);
    // Fokus på hela rutan. Annars hamnar markeringen på stängknappen.
    panel.showModal();panel.tabIndex=-1;panel.focus({preventScroll:true});
  }
  function leave(){
    if(!active)return;
    active=null;document.body.classList.remove('playing');hide(false);
    rope.pull=rope.held=0;
    rings.forEach(r=>r.life=0);
  }
  function view(dt){
    const k=cut?1:1-Math.exp(-dt*3.4);cut=false;
    eye.lerp(want,k);aim.lerp(look,k);
    camera.position.copy(eye);
    if(!reduced.matches){camera.position.x+=Math.sin(time*.5)*.025;camera.position.y+=Math.sin(time*.8)*.012}
    camera.lookAt(aim);cam.target.copy(aim);
    if(active==='psalm'){
      // Sunaman vänder sig mot den som ska svara.
      const r=people.sunaman.root;
      const d=Math.atan2(want.x-r.position.x,want.z-r.position.z)-.25-turn;
      turn+=Math.atan2(Math.sin(d),Math.cos(d))*(reduced.matches?1:1-Math.exp(-dt*3));
      r.rotation.y=turn;
    }
  }

  // ---------- ljudringar i luften och på sjön ----------
  const ringGeo=new THREE.RingGeometry(.972,1,72);
  const rings=Array.from({length:7},()=>{
    const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:0,depthWrite:false,
      blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
    m.visible=false;m.renderOrder=5;scene.add(m);
    return {m,life:0,span:1,size:1,flat:false,strength:1,wait:0};
  });
  function ring(at,{size=1.6,span=1.1,flat=false,strength=.6,wait=0,color=0xffd98a}={}){
    const r=rings.find(x=>x.life<=0);if(!r)return;
    r.life=r.span=span;r.size=size;r.flat=flat;r.strength=strength;r.wait=wait;
    r.m.position.copy(at);r.m.material.color.setHex(color);
    if(flat)r.m.rotation.set(-Math.PI/2,0,0);
  }
  function spread(dt){
    for(const r of rings){
      if(r.life<=0){r.m.visible=false;continue}
      if(r.wait>0){r.wait-=dt;continue}
      r.life-=dt;
      const a=1-r.life/r.span,out=1-(1-a)*(1-a);
      r.m.visible=r.life>0;
      r.m.scale.setScalar(.12+out*r.size);
      r.m.material.opacity=r.strength*(1-a)*Math.min(1,a*9);
      if(!r.flat)r.m.quaternion.copy(camera.quaternion);
    }
  }

  // ---------- klockan ----------
  // Repet är en fjäder. Draget lutar klockan, och när repet släpps gungar den tillbaka.
  const rope={pull:0,at:0,angle:0,speed:0,held:0};
  const ropeY=world.bellRope.position.y;
  let beats=null;
  function swing(force=2.6){rope.speed+=force}
  function strike(long){
    world.bell.getWorldPosition(point);point.y-=.5;
    ring(point,{size:long?2.6:1.5,span:long?1.9:.9});
    if(long){
      ring(point,{size:4.2,span:2.6,wait:.25,strength:.4});
      ring(new V(6,.12,24),{size:22,span:4.6,flat:true,wait:.5,strength:.32,color:0xffe9bd});
    }
    const v=people.vinaman;if(v)v.state.gesture=long?.4:.2;
  }
  function bell(done){
    const panel=$('bellPanel'),grab=$('bellRope'),marks=[...$('bellBeats').children];
    const LONG=520;
    let seq=[],down=0,voice=null,from=0,locked=false,timers=[];
    const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
    const mark=(i,state,p)=>{if(!marks[i])return;marks[i].className=(i===2?'long ':'')+state;marks[i].style.setProperty('--p',p??(state==='on'||state==='bad'?1:0))};
    function reset(text){
      seq=[];locked=false;marks.forEach((m,i)=>mark(i,i?'':'next'));
      $('bellHint').textContent=text||'Dra i repet. Två korta ryck, sedan ett långt drag som du håller kvar.';
    }
    function press(y){
      if(down||locked)return;
      down=performance.now();from=y;rope.pull=.75;grab.classList.add('down');
      voice=audio.bell(2.6,.24);strike(false);
    }
    function release(){
      if(!down)return;
      const held=performance.now()-down,long=held>LONG,i=seq.length;
      down=0;rope.pull=0;grab.classList.remove('down');
      // Ett kort ryck dämpas när repet slår tillbaka. Det långa får klinga ut.
      if(!long)voice?.damp();
      if(long!==(i===2)){
        locked=true;mark(i,'bad');
        later(()=>reset(long?'För långt. Börja om med två korta ryck.':'Håll kvar repet på det sista slaget, tills strecket är fullt.'),850);
        return;
      }
      seq.push(long);mark(i,'on');mark(i+1,'next');
      if(long){
        locked=true;strike(true);$('bellHint').textContent='Tonen går ut över sjön.';
        later(()=>panel.close('klar'),reduced.matches?900:2300);
      }else $('bellHint').textContent=i?'Och nu det långa. Dra och håll kvar.':'En till, lika kort.';
    }
    beats=()=>{if(down&&!locked)mark(seq.length,'held',clamp((performance.now()-down)/LONG/(seq.length===2?1.05:1),0,1))};
    grab.onpointerdown=e=>{if(e.button)return;e.preventDefault();grab.setPointerCapture(e.pointerId);press(e.clientY)};
    grab.onpointermove=e=>{if(down)rope.pull=clamp(.75+(e.clientY-from)/220,.35,1.35)};
    grab.onpointerup=grab.onpointercancel=grab.onlostpointercapture=release;
    grab.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press(0)}};
    grab.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release()}};
    grab.onblur=release;
    panel.onclose=()=>{
      timers.forEach(clearTimeout);beats=null;leave();
      const ok=panel.returnValue==='klar';panel.returnValue='';if(ok)done();
    };
    reset();
    const b=world.bell.getWorldPosition(new V());
    enter(panel,'klocka',b.clone().add(new V(.85,-.75,2.85)),b.clone().add(new V(.08,-1.02,0)));
    grab.focus({preventScroll:true});
  }

  // ---------- psalmen ----------
  const ICONS={
    artag:'<path d="M4 25 27 7M23 5l5 5-4 3-4-4zM3 29c4-3 7-3 10 0s7 3 11 0"/>',
    svala:'<path d="M3 11c6-1 9 1 12 5 2-6 6-9 14-10-3 6-6 9-10 11l3 10-6-7c-4 1-6 0-7-2 0-3-2-5-6-7z"/>',
    klocka:'<path d="M16 4v3M8 23c3-3 2-14 8-15 6 1 5 12 8 15zM13 26c1 2 5 2 6 0"/>',
    vind:'<path d="M3 12h15c5 0 5-7 1-7-3 0-3 3-1 4M3 18h23c5 0 4 7 0 7-3 0-3-3-1-4M3 24h12"/>'
  };
  // Ordningen på knapparna röjer inte melodin. Höjden på ringen gör det möjligt att spela utan ljud.
  const ORDER=['klocka','vind','artag','svala'];
  const top=Math.max(...hymn),low=Math.min(...hymn);
  const level=f=>(Math.log(f/low)/Math.log(top/low))||0;
  const song={notes:[],sparks:[]};
  function tones(done){
    const panel=$('tonePanel'),keysEl=$('toneKeys'),hint=$('toneHint'),line=$('toneLine');
    let idx=0,ready=false,help=false,timers=[];
    const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
    const buttons=ORDER.map((id,n)=>{
      const b=document.createElement('button'),f=sources[id].f;
      b.dataset.tone=id;b.style.setProperty('--h',level(f));
      b.innerHTML='<i class="pitch" aria-hidden="true"></i><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[id]+'</svg><span>'+sources[id].name+'</span><kbd aria-hidden="true">'+(n+1)+'</kbd>';
      b.onclick=()=>press(id,b);
      return b;
    });
    keysEl.replaceChildren(...buttons);
    const flash=b=>{b.classList.add('light');later(()=>b.classList.remove('light'),420)};
    const suggest=()=>buttons.forEach(b=>b.classList.toggle('suggest',help&&ready&&Math.abs(sources[b.dataset.tone].f-hymn[idx])<1));
    function play(){
      timers.forEach(clearTimeout);timers=[];idx=0;ready=false;suggest();
      song.notes=hymn.map(f=>({h:level(f),heard:0,hit:0}));song.wrong=0;
      hint.textContent='Sunaman sjunger. Lyssna och se var tonerna landar.';
      vaka.sing(2.8);audio.sing(hymn,{dur:.55,gap:.12,vol:.1});
      hymn.forEach((f,i)=>later(()=>{song.notes[i].heard=1;burst(i,'#bfe6ff',9)},60+i*670));
      later(()=>{ready=true;hint.textContent='Svara med kvällens ljud i samma ordning.';suggest()},2900);
    }
    function press(id,b){
      const f=sources[id].f;
      audio.tone(f,.6,.08,'triangle');flash(b);
      if(!ready)return;
      if(Math.abs(f-hymn[idx])>1){
        ready=false;suggest();song.wrong=1;$('toneHelp').hidden=help;
        hint.textContent='Barnen tystnar. Sunaman börjar om.';
        later(play,1400);return;
      }
      song.notes[idx].hit=1;burst(idx,'#ffd98a',22);
      point.copy(world.spots.fire);point.y+=1;ring(point,{size:.6+idx*.18,span:.9,strength:.4});
      idx++;suggest();
      if(idx===4){
        ready=false;hint.textContent='Barnen tar över sången.';
        vaka.sing(2);audio.sing(hymn.slice(2),{voices:4,vol:.07,dur:.5});
        later(()=>panel.close('klar'),reduced.matches?700:1500);
      }
    }
    song.canvas=line;song.sparks=[];
    song.notes=hymn.map(f=>({h:level(f),heard:0,hit:0}));
    $('toneAgain').onclick=play;$('toneHelp').hidden=true;
    $('toneHelp').onclick=()=>{help=true;$('toneHelp').hidden=true;suggest()};
    panel.onkeydown=e=>{const n='1234'.indexOf(e.key);if(n>=0&&!e.repeat){e.preventDefault();buttons[n].click()}};
    panel.onclose=()=>{
      timers.forEach(clearTimeout);song.canvas=null;leave();
      const ok=panel.returnValue==='klar';panel.returnValue='';if(ok)done();
    };
    // Kameran står på andra sidan elden, mitt emot Sunaman.
    const f=world.spots.fire,s=people.sunaman.root.position;
    const back=f.clone().sub(s).setY(0).normalize(),side=new V(back.z,0,-back.x);
    const from=f.clone().addScaledVector(back,1.35).addScaledVector(side,1.25);
    from.y=world.groundAt(from.x,from.z)+1.42;
    const to=f.clone().lerp(s,.8);to.y=world.groundAt(s.x,s.z)+.8;
    turn=people.sunaman.root.rotation.y;
    enter(panel,'psalm',from,to);
    later(play,400);
  }
  // Melodilinjen: fyra ringar på tonens höjd. Hörda toner lyser blått, spelarens guld.
  const noteAt=(i,w,h)=>[w*(.14+.24*i),h*(.8-.58*song.notes[i].h)];
  function burst(i,color,n){
    if(reduced.matches||!song.canvas)return;
    const c=song.canvas,[x,y]=noteAt(i,c.width,c.height);
    for(let k=0;k<n;k++){
      const a=Math.random()*6.28,v=40+Math.random()*150;
      song.sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,t:.5+Math.random()*.6,color});
    }
  }
  function draw(dt){
    const c=song.canvas;if(!c)return;
    const g=c.getContext('2d'),w=c.width,h=c.height;
    g.clearRect(0,0,w,h);g.lineCap='round';
    const pts=song.notes.map((n,i)=>noteAt(i,w,h));
    song.wrong=Math.max(0,(song.wrong||0)-dt*.8);
    g.beginPath();g.moveTo(...pts[0]);
    for(let i=1;i<4;i++){const m=(pts[i-1][0]+pts[i][0])/2;g.bezierCurveTo(m,pts[i-1][1],m,pts[i][1],...pts[i])}
    g.strokeStyle='#fff3d63a';g.lineWidth=3;g.setLineDash([2,11]);g.stroke();g.setLineDash([]);
    song.notes.forEach((n,i)=>{
      const [x,y]=pts[i];
      n.heard=Math.max(0,n.heard-dt*1.3);n.glow=lerp(n.glow||0,n.hit,1-Math.exp(-dt*9));
      const r=17+7*n.heard+4*n.glow*(.8+.2*Math.sin(time*5+i));
      const light=Math.max(n.heard,n.glow);
      if(light>.02){
        const halo=g.createRadialGradient(x,y,0,x,y,r*3.2),tint=n.glow>n.heard?'255,205,112':'160,220,255';
        halo.addColorStop(0,`rgba(${tint},${.6*light})`);halo.addColorStop(1,`rgba(${tint},0)`);
        g.fillStyle=halo;g.fillRect(x-r*3.2,y-r*3.2,r*6.4,r*6.4);
      }
      g.beginPath();g.arc(x,y,r,0,7);
      g.fillStyle=n.glow>.05?`rgba(255,221,150,${n.glow})`:`rgba(8,29,40,${.75-.4*n.heard})`;g.fill();
      g.lineWidth=3;g.strokeStyle=song.wrong>.3?'#ff9a7a':n.heard>.1?'#d5f1ff':'#ffdc94';g.stroke();
    });
    song.sparks=song.sparks.filter(p=>(p.t-=dt)>0);
    for(const p of song.sparks){
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=130*dt;
      g.globalAlpha=Math.min(1,p.t*2);g.fillStyle=p.color;g.fillRect(p.x-2,p.y-2,4,4);
    }
    g.globalAlpha=1;
  }

  function update(dt){
    time+=dt;
    // Repets fjäder räknas även när spelaren bara lyssnar på klockan.
    rope.at+=(rope.pull-rope.at)*(1-Math.exp(-dt*16));
    rope.speed+=((rope.at*.34-rope.angle)*52-rope.speed*(rope.pull?7:1.5))*dt;
    rope.angle+=rope.speed*dt;
    if(!rope.pull&&Math.abs(rope.angle)+Math.abs(rope.speed)<.002)rope.angle=rope.speed=0;
    world.bell.rotation.x=rope.angle;
    world.bellRope.position.y=ropeY-rope.at*.16;
    spread(dt);
    if(!active)return;
    beats?.();
    if(active==='psalm')draw(dt);
  }
  return {bell,tones,swing,ring,update,view,get active(){return active}};
}
