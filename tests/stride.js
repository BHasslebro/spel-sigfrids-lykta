// Kontrollera vilken fot som bär vikten under ett gång- respektive löpsteg.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const THREE=require('../vendor/three.min.js');
const source=fs.readFileSync(__dirname+'/../assets/characters.js','utf8');
const {walk}=vm.runInNewContext(source+'\nCharacters',{THREE});
const pair=()=>[new THREE.Group(),new THREE.Group()];
const u={rig:{},body:new THREE.Group(),legs:pair(),knees:pair(),arms:pair(),elbows:pair()};
const actor={userData:u};
const lamp=new THREE.Group();
u.body.userData.bag=new THREE.Group();
for(const speed of [3.3,6.2]){
  for(const stance of [0,1]){
    walk(actor,stance*Math.PI,1,speed,lamp,1);
    assert.ok(u.knees[stance].rotation.x<.05);
    assert.ok(u.knees[1-stance].rotation.x>(speed>4?1:.7));
    assert.ok(u.legs[1-stance].rotation.x<0);
    assert.ok(Math.abs(u.body.position.y)<.005);
  }
  walk(actor,Math.PI/2,1,speed,lamp,1);
  assert.ok(u.legs[0].rotation.x>0 && u.arms[0].rotation.x<0);
  assert.ok(u.arms[1].rotation.x<0);
  walk(actor,Math.PI/2,0,speed,lamp,1);
  assert.ok(Math.abs(u.body.rotation.y)<.001);
}
console.log('Gång, löpning och lyktarm godkända');
