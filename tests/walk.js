// Kör med node tests/walk.js
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const game={};
vm.runInNewContext(fs.readFileSync(__dirname+'/../assets/walk.js','utf8'),game);
const boxes=game.churchFootprint();
function move(p){
  for(const box of boxes)game.slideAroundBox(p,box,.45);
  return p;
}
function passage(from,to){
  for(let i=0;i<=100;i++){
    const p={x:from.x+(to.x-from.x)*i/100,z:from.z+(to.z-from.z)*i/100};
    assert.deepEqual(move({...p}),p);
  }
  const route=game.walkingPath(from,to,boxes,[]);
  assert.equal(route.length,1);
  assert.deepEqual(route[0],to);
}
passage({x:35,z:7},{x:23.2,z:7});
passage({x:35,z:-7},{x:28.2,z:-7});
passage({x:28.3,z:-13},{x:28.3,z:-6.6});
passage({x:4,z:12},{x:4,z:10.1});
for(const [x,z] of [[30,6.1],[30,-6.1],[24,-11.2],[1,10.7],[33.8,3.55],[-21.4,11]]){
  assert.notDeepEqual(move({x,z}),{x,z});
}
const corner=move({x:33.33,z:6.21});
assert.ok(Math.abs(Math.hypot(corner.x-33.12,corner.z-6)-.45)<1e-6);
const start={x:30,z:8},end={x:30,z:-8};
const detour=game.walkingPath(start,end,boxes,[]);
assert.ok(detour.length>1);
assert.deepEqual(detour.at(-1),end);
console.log('Passager, hörn och vägval vid kyrkan godkända');
