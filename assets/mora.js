/* Moraklockan. Alla mått är lokala med urtavlan vänd mot +z. */
function moraClock(body,add,texture,oak,paint,blue,iron){
  const gold=new THREE.MeshStandardMaterial({color:0xe1ad59,roughness:.36,metalness:.34});
  const box=(w,h,d,x,y,z,mat,parent=body)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
  const ring=(r,t,x,y,z,parent)=>add(new THREE.TorusGeometry(r,t,8,36),gold,x,y,z,parent);
  const handle=(r,x,y,z,parent)=>add(new THREE.SphereGeometry(r,16,10),gold,x,y,z,parent);
  const panel=new THREE.MeshStandardMaterial({roughness:.8,map:texture(256,1024,(g,w,h)=>{
    // Målad spegel med stiliserade kurbitsblommor.
    g.fillStyle='#426477';g.fillRect(0,0,w,h);
    g.strokeStyle='#c9a76b';g.lineWidth=5;g.strokeRect(12,12,232,1000);
    g.lineWidth=2;g.strokeRect(22,22,212,980);
    for(const dir of [-1,1]){
      g.save();g.translate(128,512);g.scale(dir,dir);
      g.strokeStyle='#a8b099';g.lineWidth=6;
      g.beginPath();g.moveTo(0,90);g.bezierCurveTo(-85,195,54,211,0,350);g.stroke();
      for(const s of [-1,1]){
        g.save();g.scale(s,1);
        for(let i=0;i<3;i++){
          g.fillStyle=i%2?'#b9b689':'#809885';
          g.beginPath();g.ellipse(45,180+i*64,13,51,-.82,0,Math.PI*2);g.fill();
        }
        g.restore();
      }
      g.translate(0,375);
      for(let i=0;i<8;i++){
        g.rotate(Math.PI/4);g.fillStyle=i%2?'#a34f36':'#e1a15e';
        g.beginPath();g.ellipse(0,33,15,32,0,0,Math.PI*2);g.fill();
      }
      g.fillStyle='#f0cb78';g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.fill();g.restore();
    }
  })});
  box(.54,.44,.34,0,.22,0,paint);
  box(.59,.075,.38,0,.04,0,blue);
  box(.57,.06,.36,0,.44,0,blue);
  box(.42,1.3,.054,0,1.11,-.121,oak);
  for(const s of [-1,1]){
    box(.064,1.3,.31,s*.184,1.11,0,paint);
    box(.013,1.3,.016,s*.195,1.11,.16,gold);
  }
  box(.32,.046,.3,0,.49,0,oak);
  box(.32,.046,.3,0,1.735,0,oak);
  const hinge=new THREE.Group();
  hinge.position.set(-.153,1.11,.164);body.add(hinge);
  box(.306,1.203,.024,.153,0,0,oak,hinge);
  box(.305,1.2,.009,.153,0,.016,panel,hinge);
  ring(.084,.008,.153,0,.024,hinge);
  add(new THREE.CircleGeometry(.078,36),iron,.153,0,.025,hinge);
  handle(.041,.153,0,.027,hinge).scale.z=.65;
  handle(.016,.271,0,.031,hinge);
  for(const y of [-.42,.42])add(new THREE.CylinderGeometry(.012,.012,.09,10),gold,0,y,.014,hinge);

  // Pendeln står stilla. Nyckeln hänger längre in på bakstycket.
  box(.014,.78,.015,-.034,1.336,.043,gold);
  const bob=handle(.112,-.034,.945,.044,body);
  bob.scale.z=.34;
  ring(.088,.005,-.034,.945,.069,body);
  ring(.042,.003,-.034,.945,.079,body);
  const key=new THREE.Group();key.position.set(.058,1.28,-.058);body.add(key);
  key.rotation.z=-.12;
  add(new THREE.CylinderGeometry(.004,.004,.064,10).rotateX(Math.PI/2),iron,.058,1.307,-.067,body);
  handle(.008,.058,1.307,-.034,body);
  ring(.031,.0055,0,0,0,key);
  add(new THREE.CylinderGeometry(.007,.007,.115,12),gold,0,-.087,0,key);
  for(const y of [-.045,-.104])add(new THREE.CylinderGeometry(.011,.011,.008,12),gold,0,y,0,key);
  box(.037,.013,.012,.018,-.133,0,gold,key);
  for(const x of [.015,.033])box(.008,.017,.012,x,-.12,0,gold,key);
  const light=new THREE.PointLight(0xffdfad,0,.85,1.5);
  light.position.set(.07,1.37,.29);body.add(light);

  let progress=0;
  return {key,hinge,update(open,taken,dt,instant){
    progress=instant?Number(open):THREE.MathUtils.clamp(progress+(open?1:-1)*dt*1.65,0,1);
    const swing=THREE.MathUtils.smoothstep(progress,0,1);
    hinge.rotation.y=-1.98*swing;
    light.intensity=swing*.63;
    key.visible=!taken&&progress>0;
  }};
}
