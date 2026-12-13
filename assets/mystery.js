/* Frivilligt äventyr. Huvuduppdragets steg ändras aldrig av lågorna. */
function createMystery({scene,player,items,verbs,mainTarget,state,save,ui,release,stop,texture,path}){
  const $=id=>document.getElementById(id);
  const map=$('atlas'),seal=$('seal'),voyage=$('voyage');
  const sites=[
    {name:'Första lågan',at:[18,14.05],hint:'En blå låga dansar över gruset på gången söder om kyrkan.'},
    {name:'Andra lågan',at:[-30,4],hint:'Sök vid västporten, på stenplanen mellan tornen och lindarna.'},
    {name:'Tredje lågan',at:[39,42],hint:'Gå genom grinden i söder. Lyssna efter åror vid sjöstranden.'}
  ];
  const color=0x65fff4,group=new THREE.Group(),beads=new THREE.Group();
  scene.add(group,beads);
  const core=new THREE.Mesh(new THREE.SphereGeometry(.14,16,12),
    new THREE.MeshBasicMaterial({color:0xe6ffff,toneMapped:false}));
  group.add(core);
  // Bevara alfakanalen och låt det blågröna ljuset få en egen färg.
  const shine=texture(128,128,g=>{
    const f=g.createRadialGradient(64,64,0,64,64,64);
    f.addColorStop(0,'#ffffff');f.addColorStop(.14,'#5afff9');f.addColorStop(.5,'#00e7ed77');f.addColorStop(1,'#00e7ef00');
    g.fillStyle=f;g.fillRect(0,0,128,128);
  });
  const lamp=new THREE.Sprite(new THREE.SpriteMaterial({map:shine,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  lamp.scale.setScalar(2.4);group.add(lamp);
  for(let i=0;i<2;i++){
    const hoop=new THREE.Mesh(new THREE.TorusGeometry(.35+i*.09,.009,5,45),new THREE.MeshBasicMaterial({color:i?0xffde96:color,toneMapped:false}));
    hoop.rotation.x=i?.45:1.04;hoop.rotation.y=i?1.1:-.43;group.add(hoop);
  }
  const scatter=new THREE.BufferGeometry(),dots=[];
  for(let i=0;i<53;i++)dots.push(Math.cos(i*13.8)*.49,i/32-.7,Math.sin(i*18)*.48);
  scatter.setAttribute('position',new THREE.Float32BufferAttribute(dots,3));
  const flecks=new THREE.Points(scatter,new THREE.PointsMaterial({color,size:.048,transparent:true,opacity:.9}));
  group.add(flecks);
  const hit=new THREE.Mesh(new THREE.SphereGeometry(.79,10,8),new THREE.MeshBasicMaterial({visible:false}));
  group.add(hit);group.traverse(o=>o.userData.it='flame');
  const ring=new THREE.Mesh(new THREE.RingGeometry(.54,.57,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.88}));
  group.add(ring);
  items.flame={obj:group,reach:[0,0],name:'Lågan',show:()=>count()<3};
  verbs.flame='Rör vid lågan';
  const wisp=new THREE.SpriteMaterial({map:shine,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
  for(let i=0;i<19;i++){
    const spark=new THREE.Sprite(wisp);
    spark.scale.setScalar(.36-i*.011);beads.add(spark);
  }
  let selected=false,moment=0,sceneTime=0,previous=-1;
  let route=[],age=0,lastPosition=new THREE.Vector3(Infinity,0,0),lastTarget='';
  function count(){
    const n=state().flames;
    return Number.isInteger(n)&&n>=0&&n<=3?n:0;
  }
  const tracking=()=>count()<3&&(state().trackFlame||!mainTarget());
  const target=()=>tracking()?'flame':mainTarget();
  function notice(title,text,seconds=3.6){
    $('whisper').firstElementChild.textContent=title;
    $('whisper').lastElementChild.textContent=text;
    moment=seconds;
    $('whisper').classList.add('show');
  }
  function sync(){
    const n=count(),site=sites[n];
    const changed=previous!==n;
    if(changed){
      group.visible=!!site;
      if(site){
        const [x,z]=site.at;
        group.position.set(x,1.22,z);
        items.flame.reach=n===0?[x+1.6,z+.35]:[x,z+(n===2?-1.45:1.25)];items.flame.name=site.name;
      }
      previous=n;lastTarget='';age=0;
    }
    const active=tracking();
    document.body.dataset.track=active?'flame':'story';
    $('compass').classList.toggle('awake',!!state().dusk);
    $('compass').classList.toggle('need',n===0&&!active);
    $('compass').querySelector('em').textContent='Karta';
    $('compass').setAttribute('aria-label','Karta och De tre lågorna, '+n+' av 3');
    $('keepsake').hidden=n!==3||!state().sketch;
    $('tale').textContent=[
      'På gången söder om kyrkan svävar en blå låga. Jag undrar om någon annan ser den.',
      'Unaman. Det var namnet jag hörde. I skymningen ser jag ett spår av ljus.',
      'Sunaman. Jag hör åror bakom muren, fast sjön låg alldeles stilla nyss.',
      state().sketch?'Arkitektens teckning. Samma segel. Samma tre ljus. Jag kan se båten igen från kartan.':'Unaman, Sunaman och Vinaman. Jag måste berätta för arkitekten vad jag såg på sjön.'
    ][n];
    if(active&&$('sak').hidden){
      $('mission').textContent='De tre lågorna · '+(n+1)+'/3';
      $('goal').textContent=site.hint;
    }else if(!mainTarget()&&n===3){
      $('goal').textContent='Både runorna och lågorna har fått sina svar. Läs dina anteckningar i dagboken.';
    }
  }
  function showMap(){
    stop();release();selected=tracking()||!mainTarget();
    redraw();map.showModal();
  }
  function redraw(){
    const n=count(),key=selected?(n<3?'flame':null):mainTarget();
    const point=key?items[key].reach:null;
    $('mapMain').setAttribute('aria-pressed',String(!selected));
    $('mapSide').setAttribute('aria-pressed',String(selected));
    $('mapSide').textContent='Lågorna · '+n+'/3';
    $('mapText').textContent=selected?(sites[n]?.hint||'Alla tre lågorna är tända. I skymningen glider båten över Växjösjön.'):$('journalGoal').textContent;
    $('mapTrack').hidden=!key;
    $('mapTrack').textContent=selected?'Följ lågan':'Följ huvudspåret';
    $('mapLight').hidden=n===0;
    $('mapLight').textContent=state().dusk?'Dagsljus':'Skymning';
    $('mapReplay').hidden=n!==3||!selected;
    const goal=point?{x:point[0],z:point[1]}:null;
    drawMap($('mapArt'),player.position,goal,goal?path(goal):[],sites.slice(0,Math.min(n+1,3)),n);
  }
  $('mapMain').onclick=()=>{selected=false;redraw()};
  $('mapSide').onclick=()=>{selected=true;redraw()};
  $('compass').onclick=showMap;
  $('mapTrack').onclick=()=>{
    state().trackFlame=selected;save();
    map.close();ui();
    notice('Nytt spår',selected?items.flame.name:$('mission').textContent);
  };
  $('mapLight').onclick=()=>{
    state().dusk=!state().dusk;save();ui();map.close();
    Lykta.play(state().dusk?[294,440,587]:[587,440,294]);
  };
  function reveal(){
    moment=0;$('whisper').classList.remove('show');
    state().dusk=true;save();sync();release();stop();sceneTime=0;
    document.body.classList.add('crossing');voyage.hidden=false;
    $('stay').focus({preventScroll:true});
    Lykta.play([146.83,220,293.66,369.99,440,587.33],.069);
  }
  $('stay').onclick=()=>{
    document.body.classList.remove('crossing');voyage.hidden=true;
    notice('De tre lågorna','Mysteriet är löst');ui();
  };
  $('mapReplay').onclick=()=>{map.close();reveal()};
  const openSeal=makeSeals(n=>{
    if(count()!==n)return;
    state().flames=n+1;state().dusk=true;state().trackFlame=n<2;
    save();ui();
  });
  seal.addEventListener('close',()=>{
    if(!seal.querySelector('.kindled'))return;
    if(count()===3)reveal();
    else notice('Skymningen visar vägen','Byt spår eller ljus på kartan',4.6);
  });
  function touch(){
    if(count()===3||seal.open)return;
    stop();release();openSeal(count());
  }
  function reset(){
    previous=-1;moment=0;lastTarget='';route=[];
    $('whisper').classList.remove('show');beads.visible=false;
  }
  function tick(dt,time,free){
    const t=Summer.reduced.matches?0:time;
    if(moment>0&&free){
      moment-=dt;
      if(moment<=0)$('whisper').classList.remove('show');
    }
    if(group.visible){
      group.position.y=1.19+Math.sin(t*2.7)*.115;
      group.rotation.y=t*1.14;
      core.scale.y=1.55+.24*Math.cos(t*6);
      lamp.scale.setScalar(2.32+.25*Math.sin(t*4));
      flecks.rotation.y=-t*2.3;ring.position.y=.045-group.position.y;
    }
    const key=target();
    beads.visible=!!(state().dusk&&key&&free);
    if(!beads.visible)return;
    age+=dt;
    const p=player.position;
    if(lastTarget!==key||age>.55&&lastPosition.distanceToSquared(p)>2.25){
      const [x,z]=items[key].reach;
      route=path({x,z});lastPosition.copy(p);age=0;lastTarget=key;
    }
    // Visa bara närmaste delen av en faktiskt gångbar väg.
    beads.children.forEach((b,i)=>{
      let d=1.3+i*.72+(t*.82)%.72,start=p;
      b.visible=false;
      for(const end of route){
        const dx=end.x-start.x,dz=end.z-start.z,l=Math.hypot(dx,dz);
        if(d<=l){
          b.position.set(start.x+dx*d/l,.26+.085*Math.sin(t*3+i),start.z+dz*d/l);
          b.visible=true;break;
        }
        d-=l;start=end;
      }
    });
  }
  function frame(dt,cam,time){
    sceneTime+=dt;
    const u=Summer.reduced.matches?1:1-Math.exp(-sceneTime*.47);
    const boatX=Twilight.boatX(Summer.reduced.matches?0:time);
    const distance=Math.max(18,11.8/cam.aspect);
    cam.position.set(boatX+4-u*3,3.8-u*1.4,Math.max(47,Twilight.boatZ-distance-3+u*3));
    cam.lookAt(boatX,cam.aspect<.8?1.45:1.7,Twilight.boatZ);
  }
  return {sync,reset,target,touch,tick,frame,showMap,notice,count,
    get modal(){return seal.open||map.open},
    get crossing(){return !voyage.hidden}
  };
}

function drawMap(canvas,player,goal,route,sites,found){
  const g=canvas.getContext('2d');
  g.setTransform(2,0,0,2,0,0);
  const project=p=>[250+p.x*4.4,170+p.z*4.4];
  const line=(coords,width,color)=>{
    g.beginPath();coords.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.stroke();
  };
  const circle=(x,y,r,fill)=>{g.beginPath();g.arc(x,y,r,0,6.29);g.fillStyle=fill;g.fill()};
  g.fillStyle='#ddc99f';g.fillRect(0,0,500,402);
  const scale=Math.min(1,230/Math.abs(player.x*4.4),181/Math.abs(player.z*4.4-31));
  g.translate(250,201);g.scale(scale,scale);g.translate(-250,-201);
  g.fillStyle='#84997a';g.fillRect(93,70,354,201);
  for(let i=0;i<5000;i++){
    g.fillStyle=i%2?'#7553300b':'#fffee814';
    g.fillRect(i*357%503,i*133%397,2+i%4,1+i%3);
  }
  for(const [x,y,w,h] of [[138,6,96,32],[258,2,114,29],[385,5,76,37],[17,134,41,38],[10,46,57,51]]){
    g.fillStyle='#876748';g.fillRect(x+4,y+4,w,h);g.fillStyle='#bf8462';g.fillRect(x,y,w,h);
    line([[x,y+h/2],[x+w,y+h/2]],2,'#754a37');
  }
  const paths=[[[114,105],[426,105],[426,350]],[[114,236],[426,236]],[[114,105],[114,236]],[[303,105],[303,0]],[[20,170],[114,170]],[[30,347],[500,347]]];
  for(const p of paths)line(p,14,'#dfcb9f');
  for(const p of [[[93,138],[93,70],[285,70]],[[321,70],[450,70],[450,157]],[[450,183],[450,271],[440,271]],[[413,271],[93,271],[93,205]]])line(p,4,'#61513e');
  for(let i=0;i<50;i++){
    const x=i<12?152+i*22:16+(i*29%68),y=i<12?258:55+i*43%245;
    if(x<85&&Math.abs(y-170)<20)continue;
    circle(x+3,y+3,8,'#676338');circle(x,y,8,'#536b48');circle(x-2,y-2,5,'#74864d');
  }
  g.fillStyle='#558293';g.fillRect(0,372,500,34);
  for(let i=0;i<20;i++)line([[i*29,381+i%3*7],[i*29+23,381+i%3*7]],1,'#acc4b7');
  g.fillStyle='#866248';g.fillRect(150,129,250,90);
  g.fillStyle='#bc6344';g.fillRect(146,125,249,90);
  g.fillStyle='#713724';g.fillRect(146,168,250,4);
  for(const y of [146,193]){
    g.fillStyle='#482f21';g.fillRect(152,y-18,40,40);
    g.fillStyle='#394747';g.fillRect(149,y-19,38,38);
    line([[149,y-19],[187,y+19]],1.5,'#bea47a');line([[187,y-19],[149,y+19]],1.5,'#bea47a');
  }
  g.textAlign='center';g.fillStyle='#fff4c9';g.font='bold 22px Georgia';g.fillText('Domkyrkan',288,161);
  g.fillStyle='#34291c';g.font='bold 18px Georgia';g.fillText('Biblioteket',312,23);
  g.fillText('Växjösjön',245,363);g.fillText('N',478,35);line([[471,64],[478,44],[485,64],[478,56],[471,64]],2,'#4e3424');
  if(goal){
    g.setLineDash([6,6]);line([project(player),...route.map(project)],4,'#143543');g.setLineDash([]);
    const [x,y]=project(goal);circle(x,y,14,'#2c221b');circle(x,y,10,'#ffc450');
  }
  sites.forEach(({at},i)=>{
    const [x,y]=project({x:at[0],z:at[1]});
    circle(x,y,9,'#122733');circle(x,y,6,i<found?'#ffe9a8':'#45ffe9');
  });
  const [x,y]=project(player);
  circle(x,y,11,'#081826');circle(x,y,8,'#fff');circle(x,y,5,'#1554ac');
}
