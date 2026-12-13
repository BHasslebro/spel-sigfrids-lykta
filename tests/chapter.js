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
    byId('walk').click();
    for(let i=0;i<900&&byId('dlg').hidden&&!game.climb;i++)tick();
    check(!byId('dlg').hidden||game.climb,'Route failed at stage '+game.S.st+' '+game.player.position.toArray());
    finishDialog();
  }
  check(!byId("film").hidden,"Opening");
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
  check(game.inSak,'Enter sacristy');
  for(const name of ['lucka','klocka','lada','avr','skrin']){
    game.sakUse(game.SAK.hot.findIndex(h=>h.id===name));
    finishDialog();
  }
  game.DIAL.splice(0,3,8,1,3);
  byId('lockTry').click();
  finishDialog();
  byId('sakOut').click();
  finishDialog();
  check(game.S.st===5,'Exit sacristy');
  walk();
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
  for(let y=0;y<1120;y+=20){game.stroke(0,y);game.stroke(600,y)}
  game.renderPaint();
  game.measure();
  byId('pdone').click();
  finishDialog();
  check(game.S.st===7,'Paint completed');
  byId('easy').click();
  walk();
  for(let level=1;level<=7;level++){
    game.keys.arrowup=1;
    for(let i=0;i<100&&game.climb.lvl<level;i++)tick();
    game.keys.arrowup=0;
    check(game.climb.lvl===level,'Climb level '+level);
    const dir=level%2?'arrowright':'arrowleft';
    game.keys[dir]=1;
    for(let i=0;i<(level===7?21:40);i++)tick();
    game.keys[dir]=0;
  }
  check(game.near==='lantern','Reached lantern');
  byId('prompt').click();
  document.querySelector('#opts .main').click();
  tick();
  check(document.body.classList.contains('vision'),'Lantern memory');
  finishDialog();
  check(game.S.st===8&&!game.climb,'Completed chapter');
  tick();
  byId('inventory').click();
  byId('recall').click();
  check(!byId('journal').open&&document.body.classList.contains('vision'),'Replay memory');
  finishDialog();
  check(!document.body.classList.contains('vision'),'Return to town');
}
