// Kör med node tests/camera.js. Inga paket eller WebGL krävs.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../assets/explore.js'),'utf8');
function check(ok,message){if(!ok)throw Error(message)}
function events(){
  const handlers={};
  return {
    addEventListener(name,fn){(handlers[name]??=[]).push(fn)},
    emit(name,data={}){
      const event={preventDefault(){},stopImmediatePropagation(){this.stopped=true},...data};
      for(const fn of handlers[name]||[]){fn(event);if(event.stopped)break}
      return event;
    }
  };
}
const window=events(),document=events(),canvas=events();
let now=0;
const env={window,document,matchMedia:()=>({matches:true}),performance:{now:()=>now}};
vm.runInNewContext(source,env);

for(const hz of [30,60,120,144]){
  for(const [x,z,turn] of [[1,0,90],[-1,0,-90],[-1,1,-45],[1,1,45],[0,1,0],[0,-1,0],[1,-1,0]]){
    const keyboard=env.createKeyboardFollow();
    const start=3.1;
    let yaw=start;
    for(let i=0;i<hz*3;i++){
      const step=keyboard.heading(yaw,x,z,1/hz,true);
      check(step.move===start,'Kursen ändrades med kameran');
      check(Math.abs(step.view-yaw)<=3.26/hz,'För snabb sväng');
      yaw=step.view;
    }
    check(Math.abs(yaw-start-turn*Math.PI/180)<.001,'Fel kameravinkel vid '+hz+' Hz');
    keyboard.heading(yaw,0,0,1/hz,true);
    check(keyboard.heading(yaw,x,z,1/hz,true).move===yaw,'Ny förflyttning behöll gammal kurs');
    const manual=keyboard.heading(1,x,z,1/hz,false);
    check(manual.move===1&&manual.view===1,'Manuell styrning ändrades');
  }
}

const button={blur(){},setAttribute(){}};
let free=true,moved=0,used=0,cleared=0;
const look=env.createDesktopLook(canvas,button,()=>free,(dx,dy)=>moved+=dx+dy,
  ()=>used++,()=>{},()=>cleared++);
const key=key=>window.emit('keydown',{key});
const mouse=()=>document.emit('mousemove',{target:canvas,movementX:8,movementY:-3,buttons:0});
const click=()=>canvas.emit('pointerdown',{button:0,pointerType:'mouse'});
canvas.requestPointerLock=()=>{
  document.pointerLockElement=canvas;
  document.emit('pointerlockchange');
};
document.exitPointerLock=()=>{
  document.pointerLockElement=null;
  document.emit('pointerlockchange');
};
mouse();
check(!moved&&!click().stopped&&look.canFollow(),'Normala musklick blockerades');
key('f');
mouse();
check(moved===5&&!look.canFollow(),'Fri blick kräver en nedtryckt knapp');
check(click().stopped&&used===1,'Klick läckte till marknavigering');
key('Escape');
check(!look.active()&&!document.pointerLockElement&&cleared===1,'Esc släppte inte musen');
now+=500;
check(look.canFollow(),'Följningen återupptogs aldrig');
button.onclick();
document.exitPointerLock();
check(!look.active(),'Webbläsarens upplåsning missades');
key('f');
window.emit('blur');
check(!look.active()&&!document.pointerLockElement,'Musen satt kvar vid fokusbyte');
free=false;
key('f');
check(!look.active(),'Muslås aktiverades i en meny');
free=true;
canvas.requestPointerLock=()=>document.emit('pointerlockerror');
key('F');
mouse();
check(moved===10&&look.active(),'Reservläget fungerade inte');
window.emit('pointerdown',{pointerType:'touch'});
check(!look.active()&&!click().stopped,'Pekstyrning återställdes inte');
console.log('Kameratester godkända');
