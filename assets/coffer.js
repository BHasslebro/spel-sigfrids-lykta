/* Runradskortet vilar i en filtklädd låda. Locket vrids kring bakkanten. */
function buildCoffer(parent,add,texture,oak,iron,brass,runes){
  parent.position.set(2.02,.81,-2.12);
  const slab=(w,h,d,x,y,z,material,group=parent)=>add(new THREE.BoxGeometry(w,h,d),material,x,y,z,group);
  const felt=new THREE.MeshStandardMaterial({color:0x502129,roughness:1});
  slab(.46,.036,.3,0,.018,0,oak);
  for(const s of [-1,1]){
    slab(.024,.204,.3,s*.218,.138,0,oak);
    slab(.412,.204,.022,0,.138,s*.139,oak);
    slab(.028,.24,.006,s*.16,.12,.152,iron);
    for(const y of [.033,.206])add(new THREE.SphereGeometry(.006,8,6),brass,s*.16,y,.156,parent);
  }
  slab(.41,.146,.254,0,.11,0,felt);
  slab(.148,.089,.012,0,.163,.157,brass);
  for(const x of [-.04,0,.04]){
    slab(.032,.057,.008,x,.163,.166,iron);
    add(new THREE.CylinderGeometry(.026,.026,.024,12).rotateZ(Math.PI/2),brass,x,.163,.165,parent);
  }
  const lid=new THREE.Group();
  lid.position.set(0,.24,-.15);parent.add(lid);
  slab(.478,.05,.315,0,.025,.15,oak,lid);
  slab(.401,.01,.245,0,-.005,.15,felt,lid);
  for(const x of [-.16,.16])slab(.029,.008,.318,x,.052,.15,iron,lid);
  slab(.049,.064,.008,0,-.002,.316,brass,lid);
  function paint(g,w,h){
    g.fillStyle='#ebd3a2';g.fillRect(0,0,w,h);
    g.strokeStyle='#986b39';g.lineWidth=4;g.strokeRect(12,12,w-24,h-24);
    g.fillStyle='#47291e';g.textAlign='center';
    runes.forEach(([r,l],i)=>{
      const x=50+(i%8)*77,y=97+Math.floor(i/8)*151;
      g.font='68px "Noto Sans Runic",serif';g.fillText(r,x,y);
      g.font='italic 40px Georgia';g.fillText(l,x,y+45);
    });
  }
  const map=texture(640,336,paint);
  document.fonts?.load('68px "Noto Sans Runic"','ᚠ').then(()=>{
    paint(map.image.getContext('2d'),640,336);map.needsUpdate=true;
  }).catch(()=>{});
  const card=add(new THREE.PlaneGeometry(.354,.186).rotateX(-Math.PI/2),
    new THREE.MeshStandardMaterial({map,roughness:.92}),0,.19,0,parent);
  card.rotation.y=-.065;
  return {lid,card};
}

// Håll kvar samma element under dragning och tangentbordsstyrning.
// Ett varv är tio steg. Fortsätt förbi noll utan att snurra baklänges.
function brassLock(digits,tryLock,audio){
  const el=id=>document.getElementById(id);
  const modal=el('lock'),wrap=el('dials'),message=el('lockMsg');
  let selected=0,previous=null;
  function click(hz,duration=.034,delay=0){
    const ac=audio();
    if(!ac||ac.state!=='running')return;
    const t=ac.currentTime+delay,o=ac.createOscillator(),gain=ac.createGain();
    o.type='triangle';o.frequency.setValueAtTime(hz,t);
    o.frequency.exponentialRampToValueAtTime(hz*.32,t+duration);
    gain.gain.setValueAtTime(.085,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(gain);gain.connect(ac.destination);o.start(t);o.stop(t+duration);
  }
  function select(index){
    selected=(index+digits.length)%digits.length;
    wheels.forEach((w,i)=>w.root.classList.toggle('sel',i===selected));
  }
  function turn(i,delta){
    select(i);
    const w=wheels[i];
    w.steps+=delta;
    digits[i]=((w.steps%10)+10)%10;
    w.rotor.style.transform='translateZ(-67.7px) rotateX('+(w.steps*36)+'deg)';
    w.window.setAttribute('aria-valuenow',digits[i]);
    if(delta){
      message.textContent='';
      click(1490+i*145);click(670,.025,.013);
    }
  }
  const wheels=digits.map((digit,i)=>{
    const root=document.createElement('div'),window=document.createElement('div'),rotor=document.createElement('div');
    root.className='dial';window.className='aperture';rotor.className='rotor';
    window.tabIndex=0;
    window.setAttribute('role','spinbutton');window.setAttribute('aria-label','Hjul '+(i+1));
    window.setAttribute('aria-valuemin','0');window.setAttribute('aria-valuemax','9');
    rotor.setAttribute('aria-hidden','true');
    for(let n=0;n<10;n++){
      const face=document.createElement('span');
      face.textContent=n;
      face.style.transform='rotateX('+(-36*n)+'deg) translateZ(67.7px)';
      rotor.append(face);
    }
    function arrow(delta){
      const b=document.createElement('button');
      b.textContent=delta>0?'＋':'−';
      b.setAttribute('aria-label','Hjul '+(i+1)+(delta>0?' upp':' ner'));
      b.onclick=()=>turn(i,delta);
      return b;
    }
    let drag=null;
    window.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      select(i);window.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,y:e.clientY};
    };
    window.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const delta=Math.trunc((drag.y-e.clientY)/28);
      if(delta){turn(i,delta);drag.y-=delta*28}
    };
    window.onlostpointercapture=window.onpointercancel=window.onpointerup=()=>{drag=null};
    window.onwheel=e=>{if(e.deltaY){e.preventDefault();turn(i,-Math.sign(e.deltaY))}};
    root.onfocusin=()=>select(i);
    window.append(rotor);root.append(arrow(1),window,arrow(-1));wrap.append(root);
    return {root,window,rotor,steps:digit};
  });
  function open(){
    previous=document.activeElement;
    modal.hidden=false;message.textContent='';
    el('lockBox').classList.remove('bad');
    wheels.forEach((w,i)=>{if((w.steps-digits[i])%10)w.steps=digits[i];turn(i,0)});
    select(0);el('lockTry').focus({preventScroll:true});
  }
  function close(){
    modal.hidden=true;
    if(previous?.isConnected)previous.focus({preventScroll:true});
  }
  function key(k,e){
    if(k==='tab'){
      const items=Array.from(modal.querySelectorAll('button,[tabindex="0"]'));
      const index=items.indexOf(document.activeElement);
      items[(index+(e.shiftKey?-1:1)+items.length)%items.length].focus();
    }else if(['arrowleft','a','arrowright','d'].includes(k)){
      select(selected+(['arrowleft','a'].includes(k)?-1:1));wheels[selected].window.focus();
    }else if(['arrowup','w','arrowdown','s'].includes(k)){
      turn(selected,['arrowup','w'].includes(k)?1:-1);
    }else if(k==='escape')close();
    else if(k==='e'||(['enter',' '].includes(k)&&document.activeElement?.tagName!=='BUTTON'))tryLock();
    else return;
    e?.preventDefault();
  }
  el('lockTry').onclick=tryLock;el('lockClose').onclick=close;
  return {open,close,key,feedback(success){
    if(success){click(970,.06);click(290,.14,.08);return}
    click(180,.1);click(125,.1,.09);
    const box=el('lockBox');box.classList.remove('bad');void box.offsetWidth;box.classList.add('bad');
    message.textContent='Låset sitter fast. Fel kod.';
  }};
}
