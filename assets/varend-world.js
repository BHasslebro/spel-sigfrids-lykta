/* Östrabo vid Växjösjön kring år 1008. Allt är fritt gestaltat: träkyrkan, båtlänningen och stranden.
   Koordinater i meter. Sjön ligger söderut (+z), kyrkan står på backen där domkyrkans kor står i dag. */
const Varend=(()=>{
  const V=THREE.Vector3;
  const SHORE=16;
  // Ett frö per värld så att vass, stenar och träd alltid hamnar på samma ställen.
  function random(seed){let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647}

  function height(x,z){
    let h=.135*(SHORE-z+1.4*Math.sin(x*.08)+1.1*Math.sin(x*.031+1));
    h+=.16*Math.sin(x*.29)*Math.sin(z*.23)+.1*Math.sin(x*.71+z*.43);
    // Kyrkbacken planas ut kring kyrkan.
    const d=Math.hypot((x-0)/9,(z+6)/7);
    if(d<1.6){const flat=2.75;h+=(flat-h)*THREE.MathUtils.smoothstep(1.6-d,0,.8)}
    h+=Math.max(0,-z-28)*.22+Math.max(0,Math.abs(x)-52)*.18;
    return Math.max(-1.7,h);
  }

  function canvasTexture(w,h,draw,repeat){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
    if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat)}
    t.anisotropy=4;
    return t;
  }
  function speckle(g,w,h,colors,n,size,R){
    for(let i=0;i<n;i++){g.fillStyle=colors[(R()*colors.length)|0];const s=size*(.4+R());g.fillRect(R()*w,R()*h,s,s*(.6+R()))}
  }

  function build(scene,{compact=false}={}){
    const R=random(1008);
    const group=new THREE.Group();group.name='Östrabo';scene.add(group);
    const uniforms={time:{value:0},wind:{value:.35}};
    const colliders=[],circles=[],spots={};
    const lam=(color,extra)=>new THREE.MeshLambertMaterial({color,...extra});
    function add(mesh,x=0,y=0,z=0,parent=group){
      mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
    }
    // Låt material svaja i vinden från ett gemensamt klockvärde.
    function sway(material,amount){
      material.onBeforeCompile=sh=>{
        sh.uniforms.time=uniforms.time;sh.uniforms.wind=uniforms.wind;
        sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float time,wind;')
          .replace('#include <begin_vertex>',`#include <begin_vertex>
            vec4 base=instanceMatrix*vec4(0.,0.,0.,1.);
            float lift=max(position.y,0.);
            float wave=sin(time*1.7+base.x*.37+base.z*.21)+.45*sin(time*3.1+base.x*.9);
            transformed.x+=wave*lift*lift*${amount.toFixed(3)}*wind;
            transformed.z+=.5*wave*lift*lift*${amount.toFixed(3)}*wind;`);
      };
      return material;
    }

    // ---------- marken ----------
    const groundTex=canvasTexture(512,512,(g,w,h)=>{
      g.fillStyle='#7d8a4a';g.fillRect(0,0,w,h);
      speckle(g,w,h,['#6c7a3c','#8f9a55','#76803f','#a3a462','#5e6a35','#8a7f4a'],9000,3,R);
      for(let i=0;i<900;i++){g.strokeStyle=R()<.5?'#9aa75c88':'#56632f88';g.lineWidth=1;const x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+R()*3-1.5,y-4-R()*6);g.stroke()}
    },[22,18]);
    const groundGeo=new THREE.PlaneGeometry(170,130,compact?85:136,compact?65:104).rotateX(-Math.PI/2);
    const pos=groundGeo.attributes.position,colors=[];
    const grass=new THREE.Color('#c9cfa0'),mud=new THREE.Color('#9b8463'),deep=new THREE.Color('#3f4a3d'),path=new THREE.Color('#b5a17a');
    const c=new THREE.Color();
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i)-5,y=height(x,z);
      pos.setY(i,y);pos.setZ(i,z);
      if(y<-.05)c.copy(deep).lerp(mud,THREE.MathUtils.clamp(1+y,0,1));
      else c.copy(mud).lerp(grass,THREE.MathUtils.smoothstep(y,.05,.75));
      // En trampad stig från båtlänningen upp till kyrkdörren.
      const trail=Math.abs(x-(13-(13+6)*THREE.MathUtils.clamp((14-z)/18,0,1)))-.9-.3*Math.sin(z*.6);
      if(z>-6&&z<15&&trail<.6)c.lerp(path,.55*THREE.MathUtils.smoothstep(.6-trail,0,.5));
      colors.push(c.r,c.g,c.b);
    }
    groundGeo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    groundGeo.computeVertexNormals();
    const ground=add(new THREE.Mesh(groundGeo,lam(0xffffff,{map:groundTex,vertexColors:true})));
    ground.castShadow=false;ground.name='Marken';

    // ---------- sjön ----------
    const ripple=canvasTexture(256,256,(g,w,h)=>{
      g.fillStyle='#8080ff';g.fillRect(0,0,w,h);
      for(let i=0;i<260;i++){
        const x=R()*w,y=R()*h,r=6+R()*22;
        const gr=g.createRadialGradient(x,y,0,x,y,r);
        gr.addColorStop(0,'#9a90ff');gr.addColorStop(.6,'#6f76ff');gr.addColorStop(1,'#8080ff00');
        g.fillStyle=gr;g.beginPath();g.ellipse(x,y,r*1.6,r*.5,0,0,7);g.fill();
      }
    },[34,22]);
    ripple.encoding=THREE.LinearEncoding;
    const waterMat=new THREE.MeshPhongMaterial({color:0x3d5d6b,specular:0x7a6a55,shininess:120,normalMap:ripple,
      normalScale:new THREE.Vector2(.3,.3),transparent:true,opacity:.95});
    const water=add(new THREE.Mesh(new THREE.PlaneGeometry(900,600).rotateX(-Math.PI/2),waterMat),0,-.02,250);
    water.castShadow=false;water.name='Växjösjön';

    // Motsatta stranden: låga skogsklädda åsar söderut.
    const farMat=lam(0x2e4434,{fog:true});
    const ridge=new THREE.Shape();ridge.moveTo(-460,0);
    for(let x=-460;x<=460;x+=20)ridge.lineTo(x,9+7*Math.sin(x*.013)+4*Math.sin(x*.041+2)+2*R());
    ridge.lineTo(460,0);
    const far=add(new THREE.Mesh(new THREE.ShapeGeometry(ridge),farMat),0,-.5,300);
    far.rotation.y=Math.PI;far.castShadow=false;
    const ridgeN=far.clone();ridgeN.position.set(0,-.5,-190);ridgeN.rotation.y=0;ridgeN.scale.set(1,2.1,1);group.add(ridgeN);

    // ---------- vass ----------
    const reedGeo=new THREE.PlaneGeometry(.028,1,1,4);reedGeo.translate(0,.5,0);
    const reedMat=sway(new THREE.MeshLambertMaterial({color:0xb3a565,side:THREE.DoubleSide}),.09);
    const reedSpots=[];
    function reedBed(cx,cz,rx,rz,n){
      for(let i=0;i<n;i++){
        const a=R()*Math.PI*2,r=Math.sqrt(R());
        const x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r;
        const y=height(x,z);if(y>.35)continue;
        reedSpots.push([x,Math.max(y,-.6),z,1.1+R()*1.4,R()*Math.PI,(R()-.5)*.35]);
      }
    }
    reedBed(-27,19,10,3.2,compact?900:1700);
    reedBed(-6,18.5,6,1.8,compact?260:520);
    reedBed(27,18,7,2.4,compact?360:700);
    reedBed(40,17,5,2,compact?200:380);
    const reeds=new THREE.InstancedMesh(reedGeo,reedMat,reedSpots.length);
    const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new V();
    reedSpots.forEach(([x,y,z,h,ry,tilt],i)=>{
      q.setFromEuler(e.set(tilt,ry,tilt*.5));m4.compose(new V(x,y,z),q,s.set(1,h,1));reeds.setMatrixAt(i,m4);
      reeds.setColorAt(i,c.setHSL(.13+R()*.05,.35+R()*.2,.42+R()*.2));
    });
    reeds.castShadow=false;reeds.receiveShadow=true;reeds.name='Vassen';group.add(reeds);
    // Vippor i toppen av vassen.
    const plumeGeo=new THREE.CylinderGeometry(.018,.03,.2,5);plumeGeo.translate(0,.1,0);
    const plumes=new THREE.InstancedMesh(plumeGeo,lam(0x6b4b32),Math.ceil(reedSpots.length/3));
    for(let i=0;i<plumes.count;i++){
      const [x,y,z,h,ry,tilt]=reedSpots[i*3];
      q.setFromEuler(e.set(tilt,ry,tilt*.5));
      const top=new V(0,h*.97,0).applyQuaternion(q).add(new V(x,y,z));
      m4.compose(top,q,s.set(1,1,1));plumes.setMatrixAt(i,m4);
    }
    plumes.castShadow=false;group.add(plumes);

    // ---------- gräs och blommor ----------
    const tuftGeo=new THREE.ConeGeometry(.07,.34,3,1,true);tuftGeo.translate(0,.15,0);
    const tufts=[];
    for(let i=0;i<(compact?1200:2600);i++){
      const x=(R()-.5)*120,z=-40+R()*55,y=height(x,z);
      if(y<.25||Math.hypot(x,z+6)<7.5)continue;
      tufts.push([x,y,z]);
    }
    const tuftMesh=new THREE.InstancedMesh(tuftGeo,sway(lam(0x6f8040,{side:THREE.DoubleSide}),.25),tufts.length);
    tufts.forEach(([x,y,z],i)=>{
      m4.compose(new V(x,y-.05,z),q.setFromEuler(e.set(0,R()*6,0)),s.set(1+R(),.6+R()*.8,1+R()));
      tuftMesh.setMatrixAt(i,m4);tuftMesh.setColorAt(i,c.setHSL(.2+R()*.07,.38,.26+R()*.12));
    });
    tuftMesh.castShadow=false;group.add(tuftMesh);
    const flowerGeo=new THREE.IcosahedronGeometry(.05,0);
    const flowers=new THREE.InstancedMesh(flowerGeo,lam(0xffffff),compact?300:700);
    const petal=['#f4f0e6','#f2d04a','#b77fd6','#f4f0e6','#e8576a'];
    for(let i=0;i<flowers.count;i++){
      let x,z,y;do{x=(R()-.5)*100;z=-34+R()*46;y=height(x,z)}while(y<.4);
      m4.compose(new V(x,y+.28+R()*.15,z),q.identity(),s.set(1,1,1));
      flowers.setMatrixAt(i,m4);flowers.setColorAt(i,c.set(petal[(R()*petal.length)|0]));
    }
    flowers.castShadow=false;group.add(flowers);

    // ---------- björkar och granar ----------
    const bark=canvasTexture(64,256,(g,w,h)=>{
      g.fillStyle='#ece6d8';g.fillRect(0,0,w,h);
      for(let i=0;i<70;i++){g.fillStyle=R()<.7?'#2a2622':'#6d655b';const y=R()*h;g.fillRect(R()*w*.7,y,6+R()*30,1+R()*4)}
      speckle(g,w,h,['#d8d0bf','#fffaf0'],400,2,R);
    });
    const leaf=canvasTexture(128,128,(g,w,h)=>{
      g.clearRect(0,0,w,h);
      for(let i=0;i<220;i++){
        g.fillStyle=['#7fa04a','#a2bd5c','#5e8137','#c4cf6b'][(R()*4)|0];
        const x=R()*w,y=R()*h;g.beginPath();g.ellipse(x,y,4+R()*4,3+R()*2,R()*3,0,7);g.fill();
      }
    });
    const trunkMat=lam(0xffffff,{map:bark});
    const leafMat=sway(new THREE.MeshLambertMaterial({map:leaf,alphaTest:.5,side:THREE.DoubleSide}),.012);
    const birchTrunks=[],birchCrowns=[];
    function birch(x,z,scale=1){
      const y=height(x,z),h=(7+R()*4)*scale;
      birchTrunks.push([x,y,z,h,.13*scale+R()*.05,(R()-.5)*.1]);
      for(let i=0;i<7;i++){
        const a=R()*Math.PI*2,r=(.4+R()*1.3)*scale,hy=h*(.55+R()*.45);
        birchCrowns.push([x+Math.cos(a)*r,y+hy,z+Math.sin(a)*r,(1.2+R()*1.1)*scale]);
      }
      circles.push([x,z,.4]);
    }
    const grove=[[-17,-13],[-14,-16],[-20,-9],[-11,-19],[-22,-15],[-16,-6],[-25,-11],[-9,-24]];
    grove.forEach(([x,z])=>birch(x,z));
    [[22,6],[30,-4],[-34,2],[34,10],[-8,12.5],[19,-14],[42,-12],[-40,-6]].forEach(([x,z])=>birch(x,z,.9));
    const trunkGeo=new THREE.CylinderGeometry(.6,1,1,7);trunkGeo.translate(0,.5,0);
    const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,birchTrunks.length);
    birchTrunks.forEach(([x,y,z,h,r,lean],i)=>{
      m4.compose(new V(x,y-.2,z),q.setFromEuler(e.set(lean,R()*6,lean*.6)),s.set(r,h,r));trunks.setMatrixAt(i,m4);
    });
    trunks.castShadow=true;group.add(trunks);
    const crownGeo=new THREE.IcosahedronGeometry(1,1);
    const crowns=new THREE.InstancedMesh(crownGeo,leafMat,birchCrowns.length);
    birchCrowns.forEach(([x,y,z,r],i)=>{
      m4.compose(new V(x,y,z),q.setFromEuler(e.set(R(),R()*6,R())),s.set(r,r*1.25,r));crowns.setMatrixAt(i,m4);
      crowns.setColorAt(i,c.setHSL(.22+R()*.04,.45,.5+R()*.12));
    });
    crowns.castShadow=true;crowns.name='Björkarna';group.add(crowns);
    spots.birches=new V(-15,height(-15,-12),-12);

    const spruceGeo=new THREE.ConeGeometry(1,1,7);spruceGeo.translate(0,.5,0);
    const spruces=[];
    for(let i=0;i<(compact?260:520);i++){
      const a=Math.PI*(1.05+R()*.9),r=48+R()*45;
      const x=Math.cos(a)*r*1.25,z=Math.sin(a)*r*.75-12;
      if(z>8)continue;
      spruces.push([x,height(x,z),z,7+R()*9]);
    }
    for(let i=0;i<60;i++){const x=34+R()*18,z=-30+R()*30;spruces.push([x,height(x,z),z,6+R()*8])}
    const spruceMesh=new THREE.InstancedMesh(spruceGeo,lam(0x2c4430),spruces.length);
    spruces.forEach(([x,y,z,h],i)=>{
      m4.compose(new V(x,y-.3,z),q.identity(),s.set(h*.27,h,h*.27));spruceMesh.setMatrixAt(i,m4);
      spruceMesh.setColorAt(i,c.setHSL(.36+R()*.05,.25+R()*.1,.2+R()*.1));
      if(Math.hypot(x,z)<60)circles.push([x,z,h*.22]);
    });
    spruceMesh.castShadow=!compact;group.add(spruceMesh);

    // ---------- stenar ----------
    const rockGeo=new THREE.IcosahedronGeometry(1,1);
    {const p=rockGeo.attributes.position;for(let i=0;i<p.count;i++){const k=.82+.3*Math.sin(p.getX(i)*5.1+p.getZ(i)*3.3);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.7,p.getZ(i)*k)}rockGeo.computeVertexNormals()}
    const rockList=[];
    for(let i=0;i<70;i++){const x=(R()-.5)*90,z=10+R()*8;rockList.push([x,height(x,z),z,.2+R()*.5])}
    for(let i=0;i<30;i++){const x=(R()-.5)*90,z=-30+R()*36;if(Math.hypot(x,z+6)>9)rockList.push([x,height(x,z),z,.2+R()*.7])}
    const rocks=new THREE.InstancedMesh(rockGeo,lam(0x8a857c),rockList.length);
    rockList.forEach(([x,y,z,r],i)=>{
      m4.compose(new V(x,y,z),q.setFromEuler(e.set(R(),R()*6,R()*.3)),s.set(r*1.3,r,r));rocks.setMatrixAt(i,m4);
      rocks.setColorAt(i,c.setHSL(.08,.05+R()*.06,.42+R()*.16));
      if(r>.45)circles.push([x,z,r*1.1]);
    });
    rocks.castShadow=true;group.add(rocks);

    // ---------- träkyrkan ----------
    const planks=canvasTexture(512,256,(g,w,h)=>{
      g.fillStyle='#4a3424';g.fillRect(0,0,w,h);
      for(let x=0;x<w;x+=16){
        g.fillStyle=`hsl(25,${30+R()*12}%,${17+R()*9}%)`;g.fillRect(x+1,0,14,h);
        g.fillStyle='#1a120c';g.fillRect(x,0,2,h);
        for(let k=0;k<5;k++){g.fillStyle='#ffffff0c';g.fillRect(x+3+R()*9,R()*h,1,20+R()*80)}
      }
    },[2,1]);
    const shingles=canvasTexture(256,256,(g,w,h)=>{
      g.fillStyle='#3a2a1e';g.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=16)for(let x=-(y/16%2)*8;x<w;x+=16){
        g.fillStyle=`hsl(24,${22+R()*12}%,${15+R()*12}%)`;
        g.beginPath();g.moveTo(x+1,y);g.lineTo(x+15,y);g.lineTo(x+15,y+13);g.quadraticCurveTo(x+8,y+18,x+1,y+13);g.fill();
      }
    },[3,3]);
    const wood=lam(0xffffff,{map:planks});
    const roof=lam(0xffffff,{map:shingles,side:THREE.DoubleSide});
    const beam=lam(0x3b2a1d);
    const church=new THREE.Group();church.name='Träkyrkan';
    const base=height(0,-6);
    church.position.set(0,base-.05,-6);group.add(church);
    // Långhuset är ihåligt så att man ser in genom den öppna dörren.
    const L=8.4,W=5.2,H=3.4;
    function wall(w,h,x,z,ry,door){
      const shape=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(w/2,h),new THREE.Vector2(-w/2,h)]);
      if(door){const hole=new THREE.Path();hole.moveTo(-.75,0);hole.lineTo(.75,0);hole.lineTo(.75,2.25);hole.quadraticCurveTo(0,2.7,-.75,2.25);hole.lineTo(-.75,0);shape.holes.push(hole)}
      const geo=new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:false});
      const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.25,uv.getY(i)*.25);
      const m=add(new THREE.Mesh(geo,wood),x,0,z,church);m.rotation.y=ry;return m;
    }
    wall(L,H,0,-W/2,0);wall(L,H,0,W/2-.16,0);
    wall(W,H,-L/2,0,Math.PI/2,true);wall(W,H,L/2-.16,0,Math.PI/2);
    // Gavlar och tak
    const gable=new THREE.Shape([new THREE.Vector2(-W/2,0),new THREE.Vector2(W/2,0),new THREE.Vector2(0,3.3)]);
    for(const x of [-L/2,L/2-.16]){
      const gg=new THREE.ExtrudeGeometry(gable,{depth:.16,bevelEnabled:false});
      const uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.25,uv.getY(i)*.25);
      const m=add(new THREE.Mesh(gg,wood),x,H,0,church);m.rotation.y=Math.PI/2;
    }
    const run=W/2+.5,rise=3.65,pitch=Math.PI/2-Math.atan2(rise,run);
    for(const side of [-1,1]){
      const r=add(new THREE.Mesh(new THREE.PlaneGeometry(L+1.1,Math.hypot(run,rise)),roof),0,H+3.3-rise/2,side*run/2,church);
      r.rotation.x=-side*pitch;
    }
    add(new THREE.Mesh(new THREE.BoxGeometry(L+1.2,.18,.18),beam),0,H+3.3,0,church);
    // Korsade vindskivor i gavelspetsarna
    for(const x of [-L/2-.55,L/2+.55]){
      for(const side of [-1,1]){
        const board=add(new THREE.Mesh(new THREE.BoxGeometry(.06,.24,1.7),beam),x,H+3.55,side*.42,church);
        board.rotation.x=side*.72;
      }
    }
    // Kor i öster med lägre tak
    const choir=new THREE.Group();choir.position.x=L/2+1.25;church.add(choir);
    add(new THREE.Mesh(new THREE.BoxGeometry(2.6,2.6,3.2),wood),0,1.3,0,choir);
    for(const side of [-1,1]){
      const r=add(new THREE.Mesh(new THREE.PlaneGeometry(3.1,Math.hypot(1.8,1.38)),roof),0,3.29,side*.9,choir);
      r.rotation.x=-side*(Math.PI/2-Math.atan2(1.38,1.8));
    }
    add(new THREE.Mesh(new THREE.BoxGeometry(3.1,.14,.14),beam),0,3.98,0,choir);
    // Golv, bänkar och altarljus inne i kyrkan
    add(new THREE.Mesh(new THREE.BoxGeometry(L-.3,.08,W-.3),lam(0x3d2c1f)),0,.04,0,church);
    for(let i=0;i<3;i++)for(const side of [-1,1])add(new THREE.Mesh(new THREE.BoxGeometry(1.8,.45,.35),beam),-1.6+i*1.6,.25,side*1.4,church);
    const altar=add(new THREE.Mesh(new THREE.BoxGeometry(.8,1,1.4),lam(0x6b5848)),L/2-.7,.5,0,church);
    const candleMat=new THREE.MeshBasicMaterial({color:0xfff1c4});
    const candles=[];
    for(const z of [-.45,.45]){add(new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.3,8),candleMat),0,.65,z,altar);candles.push(new V(L/2-.7,base+1.25,-6+z))}
    const cross=new THREE.Group();
    add(new THREE.Mesh(new THREE.BoxGeometry(.1,1.1,.1),beam),0,0,0,cross);
    add(new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.6),beam),0,.2,0,cross);
    cross.position.set(-L/2-.2,H+3.75,0);church.add(cross);
    const cross2=cross.clone();cross2.position.set(L/2+1.35,4.4,0);church.add(cross2);
    // Takbjälken där Sigfrids lykta hänger
    add(new THREE.Mesh(new THREE.BoxGeometry(.2,.2,W-.3),beam),-L/2+1.3,H-.25,0,church);
    spots.beam=new V(-L/2+1.3,base+H-.4,-6);
    spots.door=new V(-L/2-1.6,height(-L/2-1.6,-6),-6);
    spots.altar=new V(L/2-.7,base+1.2,-6);
    colliders.push([-L/2-.1,L/2+2.6,-6-W/2-.1,-6+W/2+.1]);

    // Klockstapeln vid dörren med Sigfrids bronsklocka
    const belfry=new THREE.Group();belfry.name='Klockstapeln';
    const bx=-L/2-1.9,bz=-6-W/2-1.3;
    belfry.position.set(bx,height(bx,bz)-.05,bz);group.add(belfry);
    for(const x of [-.7,.7]){const post=add(new THREE.Mesh(new THREE.BoxGeometry(.18,2.6,.18),beam),x,1.3,0,belfry);post.rotation.z=x>0?-.08:.08}
    add(new THREE.Mesh(new THREE.BoxGeometry(1.8,.18,.22),beam),0,2.55,0,belfry);
    const bronze=new THREE.MeshPhongMaterial({color:0x9a6b34,specular:0xffd08a,shininess:60,emissive:0x1c0f04});
    const bell=new THREE.Mesh(new THREE.LatheGeometry([[0,.42],[.09,.42],[.13,.36],[.15,.2],[.2,.05],[.25,0],[.24,-.02],[0,-.02]].map(([x,y])=>new THREE.Vector2(x,y)),24),bronze);
    bell.castShadow=true;
    const bellPivot=new THREE.Group();bellPivot.position.y=2.45;belfry.add(bellPivot);
    bell.position.y=-.45;bellPivot.add(bell);
    const rope=add(new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1.5,5),lam(0xb59c6a)),.12,-1.2,0,bellPivot);
    rope.castShadow=false;
    spots.bell=new V(bx+.2,height(bx,bz),bz+.9);
    colliders.push([bx-.85,bx+.85,bz-.2,bz+.2]);

    // Midsommarbrasa och bänkar framför kyrkan
    const fireX=-9.5,fireZ=-1.5,fy=height(fireX,fireZ);
    for(let i=0;i<7;i++){
      const a=i/7*Math.PI*2;const log=add(new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.9,6),beam),fireX+Math.cos(a)*.3,fy+.12,fireZ+Math.sin(a)*.3);
      log.rotation.set(Math.PI/2.4,a,0,'YXZ');
    }
    const ring=new THREE.InstancedMesh(rockGeo,lam(0x7d776f),12);
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;m4.compose(new V(fireX+Math.cos(a)*.75,fy,fireZ+Math.sin(a)*.75),q.identity(),s.set(.2,.15,.18));ring.setMatrixAt(i,m4)}
    group.add(ring);
    const benches=[[-12.5,-3.4,.6],[-12.2,.9,-.5],[-7,1.6,.25]];
    for(const [x,z,r] of benches){
      const b=add(new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,2.2,8),beam),x,height(x,z)+.22,z);
      b.rotation.set(0,r,Math.PI/2);circles.push([x,z,.6]);
    }
    spots.fire=new V(fireX,fy,fireZ);
    circles.push([fireX,fireZ,.9]);

    // ---------- båtlänningen och Gunnars båt ----------
    const jetty=new THREE.Group();jetty.name='Båtlänningen';group.add(jetty);
    const jx=14;
    for(let i=0;i<10;i++){
      const z=SHORE-2.2+i*1.05;
      add(new THREE.Mesh(new THREE.BoxGeometry(1.6,.09,.95),wood),jx,.42,z,jetty).rotation.y=(R()-.5)*.05;
      if(i%3===0)for(const x of [-.75,.75])add(new THREE.Mesh(new THREE.CylinderGeometry(.08,.09,1.9,6),beam),jx+x,-.4,z,jetty);
    }
    spots.landing=new V(jx,.47,SHORE+1);
    spots.jettyEnd=new V(jx,.47,SHORE+7);
    function hull(){
      const g=new THREE.Group();
      const len=5.6,beamW=1.45,depth=.72,n=18,m=8;
      const ptsTop=[],geo=new THREE.BufferGeometry(),verts=[],idx=[],uvs=[];
      for(let i=0;i<=n;i++){
        const u=i/n,zz=(u-.5)*len,shape=Math.pow(Math.sin(Math.PI*u),.72);
        const rise=.22*Math.pow(Math.abs(u-.5)*2,2.6);
        for(let j=0;j<=m;j++){
          const v=j/m,ang=Math.PI*v;
          const x=-Math.cos(ang)*beamW/2*shape;
          const y=-Math.sin(ang)*depth*(.25+.75*shape)+rise;
          verts.push(x,y+depth,zz);uvs.push(u*4,v*6);
        }
        ptsTop.push(new V(beamW/2*shape,depth+rise,zz));
      }
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;idx.push(a,b,a+1,b,b+1,a+1)}
      geo.setIndex(idx);geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();
      const strakes=canvasTexture(256,256,(gg,w,h)=>{
        for(let y=0;y<h;y+=32){gg.fillStyle=`hsl(28,${30+R()*10}%,${24+R()*8}%)`;gg.fillRect(0,y,w,32);gg.fillStyle='#1d140d';gg.fillRect(0,y+28,w,4);
          for(let x=8;x<w;x+=36){gg.fillStyle='#b8a274';gg.fillRect(x,y+29,3,3)}}
      });
      const hullMesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:strakes,side:THREE.DoubleSide}));
      hullMesh.castShadow=true;g.add(hullMesh);
      for(const z of [-1.1,0,1.2]){const thwart=new THREE.Mesh(new THREE.BoxGeometry(beamW*.86,.05,.24),beam);thwart.position.set(0,depth-.12,z);g.add(thwart)}
      // Stävarna, med Gunnars märke ristat i förstäven: en liten båt.
      for(const sgn of [-1,1]){
        const stem=new THREE.Mesh(new THREE.BoxGeometry(.09,1,.14),beam);stem.position.set(0,depth+.15,sgn*len/2);stem.rotation.x=sgn*.32;g.add(stem);
      }
      const sign=canvasTexture(384,256,(g,w,h)=>{
        const grain=random(34);
        g.fillStyle='#885330';g.fillRect(0,0,w,h);
        for(let i=0;i<500;i++){
          const y=grain()*h;
          g.strokeStyle=i%2?'#3b1a0c42':'#efc08433';
          g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(170,y+grain()*32,w,y-8);g.stroke();
        }
        for(const [dy,col] of [[4,'#fac17d'],[0,'#321604']]){
          g.save();g.translate(0,dy);g.lineWidth=12;g.strokeStyle=col;
          g.beginPath();g.moveTo(62,142);g.quadraticCurveTo(192,257,322,142);
          g.lineTo(62,142);g.moveTo(192,142);g.lineTo(192,37);g.lineTo(271,112);g.lineTo(192,112);g.stroke();g.restore();
        }
      });
      const mark=add(new THREE.Mesh(new THREE.BoxGeometry(.035,.2,.3),beam),-.062,depth+.46,len/2+.102,g);
      mark.name='Båtmärket';mark.rotation.x=.32;
      const carving=add(new THREE.Mesh(new THREE.PlaneGeometry(.3,.2),lam(0xffffff,{map:sign})),-.018,0,0,mark);
      carving.rotation.y=-Math.PI/2;
      for(const z of [-.128,.128])add(new THREE.Mesh(new THREE.SphereGeometry(.008,6,5),bronze),-.018,0,z,mark);
      // Mast och randigt segel
      const mast=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,4.4,6),beam);mast.position.set(0,depth+2.1,.6);g.add(mast);
      const yard=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.6,6),beam);yard.rotation.z=Math.PI/2;yard.position.set(0,depth+3.9,.62);g.add(yard);
      const sailTex=canvasTexture(256,256,(gg,w,h)=>{
        for(let x=0;x<w;x+=32){gg.fillStyle=(x/32)%2?'#e9dcc0':'#a8392c';gg.fillRect(x,0,32,h)}
        speckle(gg,w,h,['#00000010','#ffffff10'],1500,4,R);
      });
      const sailGeo=new THREE.PlaneGeometry(2.4,2.6,8,8);
      {const p=sailGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.32*Math.cos(x/2.4*Math.PI)*(1-((y/2.6)-.5)**2))}sailGeo.computeVertexNormals()}
      const sail=new THREE.Mesh(sailGeo,new THREE.MeshLambertMaterial({map:sailTex,side:THREE.DoubleSide}));
      sail.position.set(0,depth+2.6,.7);sail.castShadow=true;g.add(sail);
      g.userData={sail,len};
      // Årorna
      const oars=[];
      for(const sgn of [-1,1]){
        const oar=new THREE.Group();oar.position.set(sgn*.68,depth+.05,0);
        const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,2.6,5),beam);shaft.rotation.z=Math.PI/2;shaft.position.x=sgn*1.1;oar.add(shaft);
        const blade=new THREE.Mesh(new THREE.BoxGeometry(.5,.02,.16),beam);blade.position.x=sgn*2.3;oar.add(blade);
        g.add(oar);oars.push(oar);
      }
      g.userData.oars=oars;
      return g;
    }
    const boat=hull();boat.name='Gunnars båt';
    boat.position.set(-17,-.32,22.5);boat.rotation.y=-1.3;group.add(boat);
    spots.mooring=new V(jx+1.9,-.32,SHORE+3.6);

    // En sten i gräset vid stranden som ännu inte är rest.
    const slabGeo=new THREE.BoxGeometry(1.25,.3,.65,6,2,4);
    {const p=slabGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const k=1-.18*Math.abs(x/.62)**3;p.setXYZ(i,x*(1-.06*Math.abs(z/.33)),p.getY(i)*(.8+.2*Math.cos(x*4)),z*k)}slabGeo.computeVertexNormals()}
    const slab=add(new THREE.Mesh(slabGeo,lam(0x8d8780)),6.5,height(6.5,11.5)+.1,11.5);slab.rotation.set(.05,.4,.03);slab.name='Den oristade stenen';
    spots.slab=slab.position.clone();circles.push([6.5,11.5,.8]);
    // Unamans sten vid vattnet, där han sitter om natten.
    spots.seat=new V(3,height(3,15.2),15.2);
    const seat=add(new THREE.Mesh(rockGeo,lam(0x7a756c)),3,spots.seat.y+.1,15.2);seat.scale.set(.7,.45,.55);
    circles.push([3,15.2,.6]);
    // Akt 2. Föremålen byggs först vid gryningen.
    function morningProps(canvas){
      const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;
      document.fonts.ready.then(()=>{texture.needsUpdate=true});
      const staff=add(new THREE.Group(),-L/2-.035,1.31,-.78,church);
      staff.name='Budkaveln';
      staff.rotation.set(0,-Math.PI/2,.27,'YXZ');
      add(new THREE.Mesh(new THREE.BoxGeometry(.78,.15,.062),beam),0,0,0,staff);
      add(new THREE.Mesh(new THREE.PlaneGeometry(.78,.15),lam(0xffffff,{map:texture})),0,0,.033,staff);

      const sheen=canvasTexture(512,128,(g,w,h)=>{
        const light=g.createLinearGradient(0,0,w,0);
        ['#72747c','#fff0c8','#6b6365','#313645','#b9beca','#ffffea','#8d909e',
          '#383442','#c1cbd4','#fffff7','#49404a','#938475','#ffffff','#72747c']
          .forEach((col,i,a)=>light.addColorStop(i/(a.length-1),col));
        g.fillStyle=light;g.fillRect(0,0,w,h);
        speckle(g,w,h,['#f5f2d52a','#13162420'],5000,2,R);
      });
      const silver=new THREE.MeshPhongMaterial({map:sheen,shininess:38,specular:0xfff0cf,side:THREE.DoubleSide});
      altar.material=wood;
      const profile=[[0,0],[.083,0],[.081,.013],[.031,.037],[.02,.08],[.032,.094],[.019,.11],
        [.018,.14],[.067,.16],[.09,.205],[.102,.267],[.097,.267],[.083,.208],[.063,.17],[0,.148]];
      const cup=add(new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),28),silver),0,.5,0,altar);
      cup.name='Silverkalken';
      for(const y of [.021,.249])add(new THREE.Mesh(new THREE.TorusGeometry(y>.2?.099:.061,.004,6,28),bronze),
        0,y,0,cup).rotation.x=Math.PI/2;

      // Rensbrädan ligger på en kort stock bredvid Tyke.
      circles.push([11.2,14.6,.31]);
      const board=canvasTexture(512,256,(g,w,h)=>{
        g.fillStyle='#976038';g.fillRect(0,0,w,h);
        for(let i=0;i<850;i++){
          const y=R()*h;
          g.strokeStyle=i%2?'#35190a2b':'#f3bf7b40';
          g.beginPath();g.moveTo(0,y);g.bezierCurveTo(125,y+R()*14,300,y-12*R(),w,y+5);g.stroke();
        }
        for(let i=0;i<110;i++){
          const x=R()*w,y=R()*h;
          g.strokeStyle='#33170c60';g.beginPath();g.moveTo(x,y);g.lineTo(x+R()*100,y+R()*150);g.stroke();
        }
      });
      const block=add(new THREE.Group(),11.2,height(11.2,14.6),14.6);
      add(new THREE.Mesh(new THREE.CylinderGeometry(.28,.31,.43,12),beam),0,.21,0,block);
      add(new THREE.Mesh(new THREE.BoxGeometry(.74,.04,.39),lam(0xffffff,{map:board})),0,.45,0,block);
      const knife=add(new THREE.Group(),0,.49,0,block);knife.name='Tykes kniv';knife.rotation.y=.27;
      add(new THREE.Mesh(new THREE.CylinderGeometry(.023,.018,.155,9),lam(0x75381c)),-.112,0,0,knife).rotation.z=Math.PI/2;
      for(const x of [-.18,-.045])add(new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.012,10),bronze),x,0,0,knife).rotation.z=Math.PI/2;
      const shape=new THREE.Shape();
      shape.moveTo(-.04,-.026);shape.lineTo(.215,-.026);
      shape.quadraticCurveTo(.17,.025,.089,.025);shape.lineTo(-.04,.025);
      const steel=canvasTexture(256,64,(g,w,h)=>{
        const grad=g.createLinearGradient(0,0,0,h);
        ['#ccd0c4','#69696b','#636978','#cccbbc','#e3e6ee'].forEach((col,i)=>grad.addColorStop(i/4,col));
        g.fillStyle=grad;g.fillRect(0,0,w,h);
        for(let i=0;i<160;i++){
          g.fillStyle=i%3?'#671f1485':'#4813116f';
          g.fillRect(R()*175,9+R()*20,4+R()*65,1+R()*4);
        }
      });
      const blade=add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:false}),lam(0xffffff,{map:steel})),0,0,0,knife);
      const uv=blade.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+.04)/.255,(uv.getY(i)+.026)/.051);
      blade.rotation.x=-Math.PI/2;
      for(let i=0;i<8;i++){
        const flake=add(new THREE.Mesh(new THREE.CircleGeometry(.004+R()*.004,7),silver),-.03+R()*.04,.008,.017-R()*.024,knife);
        flake.rotation.x=-Math.PI/2;
      }
      const mark=boat.getObjectByName('Båtmärket');
      return {staff,cup,knife,mark};
    }

    // ---------- dimma över vattnet ----------
    const fogTex=canvasTexture(128,64,(g,w,h)=>{
      const gr=g.createRadialGradient(64,32,0,64,32,60);gr.addColorStop(0,'#ffffffb0');gr.addColorStop(1,'#ffffff00');
      g.fillStyle=gr;g.save();g.scale(1,.5);g.beginPath();g.arc(64,64,60,0,7);g.restore();g.fill();
    });
    const mist=[];
    for(let i=0;i<(compact?26:46);i++){
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:fogTex,transparent:true,depthWrite:false,opacity:.0,color:0xfff2e2}));
      sp.position.set((R()-.5)*140,.6+R()*1.6,SHORE+4+R()*50);sp.scale.set(18+R()*22,4+R()*4,1);
      sp.userData.phase=R()*7;group.add(sp);mist.push(sp);
    }

    // Kollision: vattnet söder om stranden, utom bryggan.
    function walkable(x,z){
      if(x>jx-.8&&x<jx+.8&&z>SHORE-2.5&&z<SHORE+7.4)return true;
      return height(x,z)>-.25&&Math.abs(x)<58&&z>-38;
    }
    function groundAt(x,z){
      if(x>jx-.8&&x<jx+.8&&z>SHORE-2.5&&z<SHORE+7.4)return Math.max(.47,height(x,z));
      return Math.max(height(x,z),-.3);
    }

    function update(t,{fog=1,night=0}={}){
      uniforms.time.value=t;
      ripple.offset.set(t*.004,t*.006);
      for(const sp of mist){
        sp.material.opacity=(.14+.1*Math.sin(t*.13+sp.userData.phase))*fog;
        sp.position.x+=Math.sin(t*.05+sp.userData.phase)*.004;
      }
      const sail=boat.userData.sail;
      sail.scale.z=1+.12*Math.sin(t*.9);
    }
    return {group,height,groundAt,walkable,colliders,circles,spots,morningProps,church,bell:bellPivot,boat,water,waterMat,
      reeds,candles,update,uniforms,hull,SHORE};
  }
  return {build,height,random,canvasTexture};
})();
