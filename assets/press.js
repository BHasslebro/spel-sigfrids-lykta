/* Fotografierna kommer från spelvärlden. Bilddata lagras separat från spelets små, täta sparningar. */
function createPressCamera({state,save,ui,release,stop,renderer,scene,cam,player,items,blocks,canvas,resize,hiddenProps,free,sky,trees}){
  const $=id=>document.getElementById(id);
  const panel=$('finder'),lens=$('negative'),ctx=lens.getContext('2d'),zoom=$('zoom');
  const eye=new THREE.PerspectiveCamera(52,1,.08,1400),ray=new THREE.Raycaster();
  const names={arch:'Arkitekten',vakt:'Vaktmästaren',stone:'Runstenen',extra:'Eget motiv'};
  const subjects=['arch','vakt','stone'];
  const storeKey='sigfrid-film-v1';
  const clamp=THREE.MathUtils.clamp;
  const shots={};
  const stored=Lykta.read(storeKey);
  for(const key of Object.keys(names)){
    if(typeof stored?.[key]==='string'&&stored[key].startsWith('data:image/jpeg;base64,'))shots[key]=stored[key];
  }
  const centers={arch:1.55,vakt:1.4,stone:.58};
  let yaw=0,pitch=0,dirty=false,expose=false,bw=false,current='extra',drag=null;
  const held=new Set();
  const found=()=>subjects.filter(key=>shots[key]);
  const complete=()=>found().length===3;
  const title=()=>found().length+' / 3';
  if(stored||state().photos)state().photos=found();
  function sync(){
    $('filmStatus').textContent=complete()?'Dina bilder är med i morgondagens tidning.':title()+' bilder till tidningen';
    $('exposures').textContent=title();
  }
  function reset(){
    for(const key of Object.keys(shots))delete shots[key];
    Lykta.store(storeKey,shots);$('album').classList.remove('ready');
  }
  function message(text){$('filmMessage').textContent=text}
  function refresh(){dirty=true}
  function open(album=false,aim=null){
    const outside=free();
    if(!album&&!outside)return;
    $('backLens').hidden=!outside;
    release();stop();
    eye.position.copy(player.position);eye.position.y=1.57;
    yaw=aim?player.rotation.y+Math.PI:cam.yaw;pitch=-.05;zoom.value=1;
    // När spelaren står framför ett motiv börjar sökaren i ögonhöjd.
    for(const key of subjects){
      const offset=items[key].obj.position.clone().sub(eye.position);
      const distance=Math.hypot(offset.x,offset.z);
      if(distance>5||distance<.5)continue;
      const direction=Math.atan2(-offset.x,-offset.z);
      if(Math.cos(direction-yaw)<.15)continue;
      yaw=direction;pitch=Math.atan2(centers[key]-eye.position.y,distance);
      break;
    }
    held.clear();drag=null;expose=false;
    $('cameraView').hidden=album;$('contactSheet').hidden=!album;
    message('Dra för att sikta. Fånga motivet i mitten.');
    panel.showModal();
    if(album)showAlbum();else $('shutter').focus({preventScroll:true});
    refresh();
  }
  $('photoMode').onclick=()=>open();
  $('jobCamera').onclick=()=>{$('atlas').close();open(complete())};
  $('showAlbum').onclick=()=>{$('journal').close();open(true)};
  panel.addEventListener('close',()=>{
    held.clear();drag=null;expose=false;
    if(!panel.open)resize();
  });
  const point=key=>{
    const v=items[key].obj.position.clone();
    v.y+=centers[key];
    if(key==='stone')v.x+=.1;
    return v;
  };
  function identify(){
    for(const key of subjects){
      const v=point(key),direction=v.clone().sub(eye.position),d=direction.length();
      if(d<.6||d>8*zoom.value||key==='stone'&&eye.position.x<=v.x)continue;
      v.project(eye);
      if(Math.abs(v.x)>.47||Math.abs(v.y)>.49||Math.abs(v.z)>1)continue;
      ray.set(eye.position,direction.normalize());ray.far=d-.25;
      if(!ray.intersectObjects(blocks,true).length)return key;
    }
    return 'extra';
  }
  function render(){
    eye.fov=2*Math.atan(Math.tan(Math.PI*52/360)/zoom.value)*180/Math.PI;
    eye.rotation.set(pitch,yaw,0,'YXZ');
    eye.updateProjectionMatrix();eye.updateMatrixWorld();
    current=identify();
    const hide=[player,...hiddenProps,...scene.children.filter(o=>o.userData.guide)];
    const original=hide.map(o=>o.visible);
    const foliage=trees.map(([leaf,,trunk])=>[leaf.visible,trunk.visible]);
    const oldSky=sky.position.clone();
    try{
      hide.forEach(o=>o.visible=false);
      for(const [leaf,,trunk] of trees)leaf.visible=trunk.visible=true;
      sky.position.copy(eye.position);
      if(canvas.width!==720||canvas.height!==720)renderer.setSize(720/renderer.getPixelRatio(),720/renderer.getPixelRatio(),false);
      renderer.render(scene,eye);
      ctx.drawImage(canvas,0,0,720,720);
      if(bw){
        const pixels=ctx.getImageData(0,0,720,720),data=pixels.data;
        for(let i=0;i<data.length;i+=4){
          const l=data[i]*.26+data[i+1]*.65+data[i+2]*.09;
          data[i]=l*1.04+4;data[i+1]=l+3;data[i+2]=l*.93+6;
        }
        ctx.putImageData(pixels,0,0);
      }
    }finally{
      sky.position.copy(oldSky);
      hide.forEach((o,i)=>o.visible=original[i]);
      trees.forEach(([leaf,,trunk],i)=>{[leaf.visible,trunk.visible]=foliage[i]});
    }
    $('subject').textContent=names[current]+(shots[current]?' · Ny tagning':'');
    $('focusBox').classList.toggle('locked',current!=='extra');
    $('zoomValue').textContent=Number(zoom.value).toLocaleString('sv-SE')+'×';
    dirty=false;
  }
  function shoot(){
    const before=complete();
    // Behåll bildkällan också när spelaren sparar en närbild på stenen.
    if(current==='stone'){
      ctx.save();
      ctx.fillStyle='#061822dc';ctx.fillRect(0,674,720,46);
      ctx.fillStyle='#fff4df';ctx.font='15px sans-serif';ctx.textAlign='center';
      ctx.fillText('Sm 10 · efter Pieter Kuiper · CC BY-SA 3.0 · creativecommons.org/licenses/by-sa/3.0/',360,691,700);
      ctx.fillText('commons.wikimedia.org/wiki/File:Runestone_Sm10.JPG',360,711);
      ctx.restore();
    }
    shots[current]=lens.toDataURL('image/jpeg',.87);
    dirty=true;
    Lykta.store(storeKey,shots);
    const saved=Lykta.read(storeKey)?.[current]===shots[current];
    state().photos=found();save();ui();
    const ready=complete()&&!before;
    message(!saved?'Lagringen är full. Hämta bilden i albumet nu.':ready?'Förstasidan är klar! Öppna albumet.':
      'Bilden finns nu i albumet.');
    $('album').classList.toggle('ready',ready);
    $('subject').textContent=names[current]+' · Ny tagning';
    if(!Summer.reduced.matches)lens.animate([{opacity:.14},{opacity:1}],{duration:270});
    Lykta.play(ready?[330,494,660,988]:[220,659],.045);
  }
  function frame(){
    if($('cameraView').hidden)return;
    const dx=Number(held.has('ArrowLeft'))-Number(held.has('ArrowRight'));
    const dy=Number(held.has('ArrowUp'))-Number(held.has('ArrowDown'));
    if(dx||dy){yaw+=dx*.016/zoom.value;pitch=clamp(pitch+dy*.016/zoom.value,-1.49,1.49);refresh()}
    if(dirty)render();
    if(expose){expose=false;shoot()}
  }
  lens.onpointerdown=e=>{
    if(drag)return;
    lens.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  lens.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const k=1.16/(lens.clientWidth*zoom.value);
    yaw-=(e.clientX-drag.x)*k;pitch=clamp(pitch+(e.clientY-drag.y)*k,-1.49,1.49);
    drag.x=e.clientX;drag.y=e.clientY;refresh();
  };
  lens.onpointercancel=lens.onlostpointercapture=lens.onpointerup=e=>{if(e.pointerId===drag?.id)drag=null};
  zoom.oninput=refresh;
  lens.addEventListener('wheel',e=>{
    e.preventDefault();zoom.value=Number(zoom.value)-Math.sign(e.deltaY)*.15;refresh();
  },{passive:false});
  $('mono').onclick=()=>{
    bw=!bw;$('mono').setAttribute('aria-pressed',String(bw));
    $('mono').querySelector('span').textContent=bw?'Svartvitt':'Färg';refresh();
  };
  $('shutter').onclick=()=>{expose=true};
  panel.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='c'&&!e.repeat){e.stopPropagation();panel.close();return}
    if($('cameraView').hidden)return;
    if(e.key.startsWith('Arrow')&&e.target!==zoom){held.add(e.key);e.preventDefault()}
    if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)expose=true}
  });
  window.addEventListener('keyup',e=>held.delete(e.key));
  window.addEventListener('blur',()=>held.clear());
  function showAlbum(){
    held.clear();$('album').classList.remove('ready');
    $('cameraView').hidden=true;$('contactSheet').hidden=false;
    $('prints').hidden=false;$('newspaper').hidden=true;
    $('frontPage').hidden=!complete();$('frontPage').textContent='Tidningen';
    const wall=$('photos');
    wall.replaceChildren();
    for(const [key,name] of Object.entries(names)){
      const print=document.createElement(shots[key]?'a':'div');
      if(shots[key]){
        const img=new Image();img.src=shots[key];img.alt=name;
        print.append(img);print.href=shots[key];print.download='Växjö-1959-'+name+'.jpg';
      }else{
        const blank=document.createElement('i');blank.textContent='+';print.append(blank);
      }
      const label=document.createElement('span');label.textContent=name+(shots[key]?' ↓':'');
      print.append(label);wall.append(print);
    }
    ($('backLens').hidden?panel.querySelector('.close'):$('backLens')).focus({preventScroll:true});
  }
  $('album').onclick=showAlbum;
  $('backLens').onclick=()=>{
    $('contactSheet').hidden=true;$('cameraView').hidden=false;
    refresh();$('shutter').focus({preventScroll:true});
  };
  $('frontPage').onclick=async()=>{
    if(!$('newspaper').hidden){showAlbum();return}
    const images=Array.from($('photos').querySelectorAll('img')).slice(0,3);
    await Promise.all(images.map(i=>i.decode()));
    await document.fonts.ready;
    const page=$('newsprint');
    printEdition(page,images,state().inquiry?.choice==='class');
    $('downloadPage').href=page.toDataURL('image/jpeg',.92);
    $('prints').hidden=true;$('newspaper').hidden=false;$('frontPage').textContent='Album';
    panel.scrollTop=0;
  };
  return {open,refresh,frame,sync,reset,get active(){return panel.open}};
}

function printEdition(page,photos,school){
  const g=page.getContext('2d');
  g.fillStyle='#eee2c3';g.fillRect(0,0,page.width,page.height);
  for(let i=0;i<28000;i++){
    g.fillStyle=i%2?'#50240809':'#fff9e42e';
    g.fillRect(i*349%1081,i*127%1373,2+i%4,1+i%3);
  }
  const rule=(y,h)=>{g.fillStyle='#362b22';g.fillRect(48,y,984,h)};
  const text=(line,y,size,style='Cormorant',x=540,width=980)=>{
    g.font='700 '+size+'px '+style+',Georgia,serif';g.textAlign='center';g.fillStyle='#2d231d';
    g.fillText(line,x,y,width);
  };
  rule(38,3);text('Kyrkbackens Tidning',144,108);rule(171,6);
  text('V Ä X J Ö       •       J U N I    1 9 5 9       •       E X T R A U P P L A G A',212,24,'Manrope');rule(232,2);
  text(school?'Fjärdeklassare synade skylten':'Stenen som kom fram ur muren',326,78);
  text(school?'En elevs fråga fick arkitekten att läsa runorna en gång till.':'Vid domkyrkan arbetar två män med ett namn som nästan försvann.',382,36);
  const picture=(i,x,y,s)=>{
    g.drawImage(photos[i],x,y,s,s);
    g.strokeStyle='#352920';g.lineWidth=3;g.strokeRect(x,y,s,s);
    g.fillStyle='#592f1919';g.fillRect(x,y,s,s);
  };
  picture(2,50,428,652);picture(0,728,428,300);picture(1,728,784,300);
  text('Arkitekten',764,32,'Cormorant',878);text('Vaktmästaren',1120,32,'Cormorant',878);
  text('Runstenen vid koret',1123,34,'Cormorant',376);
  rule(1153,2);
  text('År 1813 hittades runstenen i kyrkans östra mur. Nu står den åter i blickfånget.',1210,31);
  text('Med en gammal avritning och en ung medhjälpare får runorna nytt liv.',1252,31);
  rule(1285,5);text('B I L D R E P O R T A G E      /      D I N A   F O T O G R A F I E R',1332,21,'Manrope');
}
