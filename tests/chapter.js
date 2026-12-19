// Run in the browser test only. Drive the real game loop with a fixed clock.
() => {
  const game=window.sigfrid1959;
  const byId=id=>document.getElementById(id);
  const check=(test,message)=>{if(!test)throw Error(message)};
  let now=performance.now();
  function tick(){
    now+=50;
    window.nextFrame(now);
  }
  function finishDialog(){
    for(let i=0;i<12&&!byId('dlg').hidden;i++)document.querySelector('#opts .main').click();
    check(byId('dlg').hidden,'Dialog not dismissed');
  }
  function walk(){
    tick();
    check(byId('walk').hidden,'Help leaked between objectives');
    byId('tracker').click();
    byId('jobHelp').click();
    check(!byId('jobClue').hidden,'Hint');
    byId('jobHelp').click();
    tick();
    byId('walk').click();
    for(let i=0;i<900&&byId('dlg').hidden&&!game.climb;i++)tick();
    check(!byId('dlg').hidden||game.climb,'Route failed at stage '+game.S.st+' '+game.player.position.toArray());
    finishDialog();
  }
  check(!byId("film").hidden,"Opening");
  const lamp=game.scene.children.find(o=>o.name==="Sigfrids lykta");
  game.scene.updateMatrixWorld(true);
  const foot=new THREE.Box3().setFromObject(lamp.children[0]);
  const boards=[];
  game.scene.traverse(o=>{if(o.material?.name==="plank")boards.push(o)});
  for(const z of [foot.min.z,foot.max.z]){
    const ray=new THREE.Raycaster(new THREE.Vector3(lamp.position.x,foot.min.y+.1,z),new THREE.Vector3(0,-1,0));
    const hit=ray.intersectObjects(boards,false)[0];
    check(hit&&Math.abs(hit.point.y-foot.min.y)<.001,"Lantern foot rests on scaffold");
  }
  byId("film").querySelector("button").click();
  check(byId("film").hidden,"Skip opening");
  tick();
  const start=game.player.position.clone();
  game.keys.w=1;
  for(let i=0;i<3;i++)tick();
  const walked=game.player.position.distanceTo(start);
  check(walked>.2&&game.player.position.x<start.x,"Camera-relative walking");
  const afterWalk=game.player.position.clone();
  game.keys.shift=1;
  for(let i=0;i<3;i++)tick();
  check(game.player.position.distanceTo(afterWalk)>walked*1.5,"Sprint");
  game.keys.shift=game.keys.w=0;
  finishDialog();
  for(let n=1;n<=4;n++){walk();check(game.S.st===n,'Stage '+n)}
  walk();
  check(!byId('threshold').hidden&&!game.inSak,'Sacristy entrance');
  const door=game.IT.door.obj;
  for(let i=0;i<34;i++)tick();
  check(door.parent===game.SAK.scene&&door.children[0].rotation.y>1,'Door swings open');
  for(let i=0;i<50;i++)tick();
  check(byId('threshold').hidden&&game.inSak,'Enter sacristy');
  check(door.parent===game.scene&&game.SAK.backWall.visible,'Restore door and rear wall');
  const {sun,dust}=game.SAK.interior;
  check(!sun.visible&&!dust.visible,"Dark sacristy on entry");
  finishDialog();
  for(const name of ['lucka','klocka','lada','avr','skrin']){
    game.sakUse(game.SAK.hot.findIndex(h=>h.id===name));
    if(name==="avr"){
      check(byId("tracing").open,"Inspect drawing");
      byId("traceTake").click();
      check(game.S.inv.includes("draw")&&!game.S.sak.readBack,"Keep unread drawing");
    }
    if(name==="lada"){
      check(byId("deskDrawer").open&&!game.S.inv.includes("lkey"),"Unlock desk");
      byId("receipt").click();
      byId("deskNote").click();
      check(!byId("dlg").hidden,"Read note");
    }
    if(name==="klocka"){
      const clock=game.SAK.clock;
      byId('opts').querySelector('.main').click();
      byId('opts').querySelector('.main').click();
      for(let i=0;i<18;i++)tick();
      check(clock.hinge.rotation.y<-1.8&&clock.key.visible,"Key inside clock");
      byId('opts').firstElementChild.click();
      for(let i=0;i<18;i++)tick();
      check(!game.S.sak.lkey&&clock.hinge.rotation.y===0,"Leave key and close clock");
      game.sakUse(game.SAK.sel);
    }
    finishDialog();
    if(name==="klocka"){
      tick();
      check(!game.SAK.clock.key.visible&&game.S.inv.includes("lkey"),"Collect key");
    }
    if(name==="lucka"){
      for(let i=0;i<28;i++)tick();
      check(game.SAK.panels.every(p=>p.rotation.y*p.userData.s < -2),"Shutters fold into room");
      check(sun.visible&&dust.visible&&sun.material.opacity>.3,"Sunlight and dust");
    }
  }
  game.DIAL.splice(0,3,8,1,3);
  byId('lockTry').click();
  finishDialog();
  byId('sakOut').click();
  finishDialog();
  check(game.S.st===5,'Exit sacristy');
  check(!byId('entry').textContent.includes('Gunnar'),'Journal revealed the solution');
  walk();
  const grid=byId('pkeys');
  const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  grid.children[0].focus();
  for(const key of ['ArrowRight','ArrowDown'])window.dispatchEvent(new KeyboardEvent('keydown',{key}));
  check(document.activeElement===grid.children[columns+1],'Move by column and row');
  for(const i of [0,1,2]){
    for(const rune of byId('pword').textContent.replaceAll(' ','')){
      [...document.querySelectorAll('#pkeys .r')].find(el=>el.textContent===rune).click();
    }
    const choices=document.querySelectorAll('#pq .opts button');
    for(const option of choices)if(!option.disabled)option.click();
    document.querySelector('#pq .main').click();
  }
  finishDialog();
  check(game.PT,'Paint runes');
  const size=new THREE.Box3().setFromObject(game.IT.stone.obj).getSize(new THREE.Vector3());
  check(Math.abs(size.y-1.15)<.01 && Math.abs(size.z-.58)<.02,'Sm 10 scale');
  check(game.PT.cells.length>1500,'Missing rune band');
  game.stroke(300,1010);game.renderPaint();game.measure();
  check(game.PT.pct===0,'Paint stuck to the uncarved foot');
  game.PT.last=null;
  game.stroke(0,420);game.stroke(600,420);game.renderPaint();game.measure();
  check(game.PT.pct>0 && game.PT.pct<.2,'Brush missed the inscription');
  game.PT.last=null;
  for(let y=0;y<1120;y+=20){game.stroke(0,y);game.stroke(600,y)}
  game.renderPaint();
  game.measure();
  byId('pdone').click();
  tick();
  const choir=game.scene.getObjectByName('Östra koret');
  check(choir?.children.length && choir.children.every(m=>m.geometry.attributes.position.array.every(Number.isFinite)),'Choir geometry');
  check(byId('dlg').classList.contains('inscription')&&!game.player.visible,'Stone close-up');
  document.querySelector('#opts .main').click();
  document.querySelector('#opts .main').click();
  check(byId('dlg').classList.contains('tower'),'Look up at the lantern');
  tick();
  check(game.player.visible,'Leave stone close-up');
  finishDialog();
  check(game.S.st===7,'Paint completed');
  walk();
  check(game.climb?.paused,'Separate action intro');
  byId('roofGo').click();
  const press=(type,key)=>window.dispatchEvent(new KeyboardEvent(type,{key}));
  // A complete key press between frames must still trigger a jump.
  function jump(){press('keydown',' ');press('keyup',' ')}
  jump();tick();
  check(game.climb.y>0,'Tap buffered');
  press('keydown','ArrowRight');
  for(let i=0;i<30&&game.climb.falls===0;i++)tick();
  press('keyup','ArrowRight');
  check(game.climb.falls===1&&game.climb.lvl===0,'Checkpoint');
  const spots=[[146],[139],[92,223],[87,205],[99,225],[82,205],[88,218],[]];
  for(let i=0;i<8;i++){
    const key=i%2?'ArrowLeft':'ArrowRight';
    press('keydown',key);
    let next=0;
    for(let n=0;n<200&&game.climb?.lvl===i;n++){
      const c=game.climb;
      if(c.ground&&!c.rise&&c.x>=spots[i][next]){
        if(i===3||i===5){
          const half=i===3?32:23;
          const phase=i===3?1.75:2.45;
          const amplitude=i===3?40:53;
          // Wait for the suspended board to arrive or carry us to the far side.
          const future=210+Math.sin((c.time+.75)*phase)*amplitude;
          if(next===0?Math.abs(future-c.x-(c.vx>100?128:115))>half-6:c.x<226){
            press('keyup',key);tick();continue;
          }
          press('keydown',key);
        }
        jump();next++;
      }
      tick();
      if(game.climb?.falls>1)throw Error('Jump missed on floor '+i+' jump '+next);
    }
    press('keyup',key);
    check(i===7?!game.climb:game.climb?.lvl===i+1,'Floor '+i);
  }
  check(game.S.beam===2,'Found the carving on the way up');
  document.querySelector('#opts .main').click();
  tick();
  check(document.body.classList.contains('vision'),'Lantern memory');
  const tyke=window.renderedScene.getObjectByName('Tyke');
  const skin=tyke?.getObjectByProperty('isSkinnedMesh',true);
  check(skin?.geometry.index.count<=45000&&skin.material.map.image.width===1024,'Rigged Tyke and texture budget');
  check(tyke.rotation.y>1.5,'Tyke faces the stone');
  byId('speechBack').click();
  check(!document.body.classList.contains('vision')&&byId('dlg').classList.contains('tower'),'Read the roof scene again');
  document.querySelector('#opts .main').click();
  check(document.body.classList.contains('vision'),'Return to memory');
  document.querySelector('#opts .main').click();
  for(let i=0;i<22;i++)tick();
  check(tyke.rotation.y<.3&&window.renderedScene===tyke.parent,'Tyke turns toward the player');
  document.querySelector('#opts .main').click();
  document.querySelector('#opts .main').click();
  for(let i=0;i<40;i++)tick();
  check(window.renderedScene.getObjectByName('Tykes hammare').position.y<.05,'Hammer resting on the ground');
  finishDialog();
  check(game.S.st===7&&game.S.reply==='name'&&!game.climb,'Bring the answer back');
  check(byId('goal').textContent.includes('arkitekten'),'New goal after memory');
  walk();
  check(game.S.st===8,'Completed chapter');
  tick();
  for(const reply of ['name','school','whisper','boat','bird']){
    game.S.reply=reply;
    byId('inventory').click();
    byId('recall').click();
    check(!byId('journal').open&&document.body.classList.contains('vision'),'Replay memory');
    check(byId('lineVoice').src.endsWith('/tyke-'+reply+'.mp3'),'Replay Tyke '+reply);
    finishDialog();
    check(!document.body.classList.contains('vision')&&byId('lineVoice').paused,'Return to town');
  }
  game.S.reply='name';
}
