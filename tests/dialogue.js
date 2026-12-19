// Testa samtalsrörelserna utan att ladda modeller eller spela upp ljud.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const THREE=require('../vendor/three.min.js');
const Summer={reduced:{matches:false}};
const source=fs.readFileSync(__dirname+'/../assets/characters.js','utf8');
const {animate,converse}=vm.runInNewContext(source+'\nCharacters',{THREE,Summer});

function actor(role,y=0,z=0){
  const obj=new THREE.Group();
  obj.position.set(0,y,z);
  const part=()=>new THREE.Group();
  obj.userData={
    body:part(),arms:[part(),part()],elbows:[part(),part()],weight:0,
    rig:{role,phase:0,gesture:0,head:part(),mouth:part(),eye:part(),eyebrow:part()}
  };
  return obj;
}
function frame(obj,partner,t,line={index:0}){
  const speaking=!!partner&&obj.userData.rig.role!=='hero';
  animate(obj,t*1000,.05,speaking,t,false,3.6,true);
  converse(obj,partner,.05,t,line);
  return obj.userData.rig;
}
const player=actor('hero',0,3);
const arch=actor('arch'),keeper=actor('vakt'),mason=actor('murare',12);
const plan=frame(arch,player,.8);
assert.ok(plan.head.rotation.x>0 && plan.head.rotation.y<0);
assert.ok(arch.userData.elbows[1].rotation.x<-.97);
const pocket=frame(keeper,player,1,{index:1,cue:'pocket'});
assert.ok(pocket.head.rotation.x>.15 && pocket.dialogue.arm===0);
mason.userData.arms[0].rotation.x=-.3;
for(let i=0;i<5;i++)frame(mason,player,.05*i);
assert.ok(mason.userData.rig.head.rotation.x>.25);
for(let i=0;i<5;i++)frame(mason,player,1.3+.05*i,{index:1,cue:'roof'});
assert.ok(mason.userData.rig.head.rotation.x<-.15);
assert.equal(mason.userData.arms[0].rotation.x,-.3);
assert.ok(mason.userData.elbows[1].rotation.x<-.5);
player.userData.arms[1].rotation.x=-.24;
const listening=frame(player,mason,.5);
assert.ok(listening.head.rotation.x<0);
assert.equal(listening.mouth.scale.y,1);
assert.equal(player.userData.arms[1].rotation.x,-.24);
for(let i=0;i<16;i++)frame(player,null,i*.05);
assert.equal(listening.dialogue,null);
// Blicken mot nocken kommer senare i frågan än i minnet av pappan.
for(const [clip,peak] of [['murare-tak',5.6],['murare-minne',3.1]]){
  const line={clip,index:1,cue:'roof'};
  for(let i=0;i<6;i++)frame(mason,player,peak-.25+i*.05,line);
  assert.ok(mason.userData.rig.head.rotation.x<-.2);
  assert.equal(mason.userData.arms[0].rotation.x,-.3);
}
Summer.reduced.matches=true;
frame(arch,player,.8);
assert.equal(plan.head.rotation.x,0);
assert.equal(plan.dialogue.arm,0);
assert.equal(plan.mouth.scale.y,1);
console.log('Blickar, gester, lyssnande och minskad rörelse godkända');

const {repliker,spoken}=vm.runInNewContext(
  fs.readFileSync(__dirname+'/../assets/repliker.js','utf8')+'\n({repliker,spoken})');
const script=require('../assets/repliker/manus.json');
assert.deepEqual(Object.keys(repliker),Object.keys(script));
for(const [key,text] of Object.entries(script)){
  assert.equal(spoken(key).text,text);
  assert.match(repliker[key].levels,/^[0-9]*9[0-9]*0$/);
  assert.ok(fs.statSync(__dirname+'/../assets/repliker/'+key+'.mp3').size>0);
}
const line=spoken('elsa-koren','','<i>Knippan</i>');
assert.equal(line.clip,'elsa-koren');
assert.equal(line.text,'<i>Knippan</i>'+script['elsa-koren']);
console.log(Object.keys(script).length,'repliker med undertext, ljud och munrörelser godkända');
