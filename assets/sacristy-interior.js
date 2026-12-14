/* Sakristian 1959. Egen slumpföljd så att samma böcker står på samma plats. */
function sacristyCraft(texture) {
  let seed=1959;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function grain(g,w,h,oak=false){
    g.fillStyle=oak?'#624331':'#e6dfd5';
    g.fillRect(0,0,w,h);
    for(let i=0;i<800;i++){
      const x=rand()*w, bend=rand()*5;
      g.strokeStyle=rand()<.48?'#220e08':'#ffe6b1';
      g.globalAlpha=rand()*.12;
      g.lineWidth=.2+rand()*1.8;
      g.beginPath();
      g.moveTo(x,0);
      g.bezierCurveTo(x+bend,90,x-2*bend,180,x,h);
      g.stroke();
    }
    for(let i=0;i<5000;i++){
      g.globalAlpha=rand()*.19;
      g.fillStyle=rand()<.5?'#281d12':'#fff4cf';
      g.fillRect(rand()*w,rand()*h,rand()*1.5,rand()**5*18+1);
    }
    g.globalAlpha=1;
    const edge=g.createLinearGradient(0,0,w,0);
    for(const [t,c] of [[0,'#ffd89980'],[.012,'#24160465'],[.07,'#16080000'],[.92,'#16080000'],[.99,'#24160466'],[1,'#ffdea17a']])edge.addColorStop(t,c);
    g.fillStyle=edge;g.fillRect(0,0,w,h);
  }
  function garden(g,w,h){
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#a1ceec');sky.addColorStop(.64,'#ffffe4');sky.addColorStop(1,'#7fa44d');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    function foliage(x,y,r,n){
      for(let i=0;i<n;i++){
        const a=rand()*Math.PI*2,d=Math.sqrt(rand())*r;
        g.fillStyle=['#486131','#729143','#b4c85a','#e9ed92','#96b843'][i%5];
        g.globalAlpha=.35+rand()*.6;
        g.beginPath();g.ellipse(x+d*Math.cos(a),y+d*Math.sin(a)*.75,2+rand()*8,1+rand()*4,a,0,7);g.fill();
      }
      g.globalAlpha=1;
    }
    for(let x=0;x<w;x+=37)foliage(x,358,50+rand()*40,420);
    for(const x of [133,169,390]){
      g.save();g.translate(x,400);g.rotate(x===169?.09:-.055);
      g.fillStyle='#fffae7';g.fillRect(-8,-420,16,420);
      g.fillStyle='#584e40';g.fillRect(-9,-420,3,420);
      for(let i=0;i<49;i++)g.fillRect(rand()*10-9,-rand()*420,rand()*8,rand()*5);
      g.restore();
      for(let j=0;j<7;j++)foliage(x+rand()*130-65,rand()*175,76,410);
    }
    g.fillStyle='#605c50';g.fillRect(0,363,w,71);
    for(let y=364;y<430;y+=23)for(let x=-rand()*50;x<w;){
      const size=28+rand()*51;
      g.fillStyle=['#998c72','#aaa28e','#797c6a','#bcb299'][Math.floor(rand()*4)];
      g.fillRect(x,y,size-2,21);g.fillStyle='#e3d6b7';g.fillRect(x,y,size-2,3);x+=size;
    }
    for(let x=0;x<w;x+=38)foliage(x,473,53,300);
    g.fillStyle='#fff9ce48';g.fillRect(0,0,w,h);
  }

  function furnish(room,compact){
    // Bygg en gemensam geometri för fasta snickerier och bokband.
    const cube=new THREE.BoxGeometry().toNonIndexed().attributes;
    const pos=[],norm=[],uv=[],colors=[];
    function box(x,y,z,w,h,d,tint){
      const color=new THREE.Color(tint);
      for(let i=0;i<cube.position.count;i++){
        pos.push(x+w*cube.position.getX(i),y+h*cube.position.getY(i),z+d*cube.position.getZ(i));
        norm.push(cube.normal.getX(i),cube.normal.getY(i),cube.normal.getZ(i));
        const u=cube.uv.getX(i),v=cube.uv.getY(i);
        uv.push(...(w>h?[v,u]:[u,v]));
        colors.push(color.r,color.g,color.b);
      }
    }
    const oak=0x875c40, dark=0x492c21, worn=0xbb8957, gilt=0xe3b865;
    box(0,.085,-2.478,7,.17,.04,dark);
    for(const s of [-1,1]){
      box(s*3.47,.085,0,.056,.17,5,dark);
      box(s*3.46,.175,0,.07,.022,5,oak);
    }
    // Djup fönsternisch med spröjs och profilerad bänk.
    box(-3.82,.966,-.3,1.02,.068,1.61,oak);
    box(-3.44,.912,-.3,.16,.042,1.5,dark);
    for(const z of [-.97,-.3,.37])box(-3.87,1.8,z,.055,1.6,.052,dark);
    for(const y of [1.035,1.8,2.565])box(-3.87,y,-.3,.065,.062,1.4,dark);
    // Fyllningsdörrar och listverk.
    for(const x of [-2.895,-2.205]){
      for(const [y,h] of [[.58,.75],[1.62,1.04]]){
        box(x,y,-1.827,.51,h,.028,dark);
        box(x,y,-1.806,.45,h-.067,.022,oak);
        for(const s of [-1,1]){
          box(x+s*.265,y,-1.803,.027,h+.04,.063,oak);
          box(x,y+s*h/2,-1.802,.52,.028,.064,worn);
        }
      }
    }
    for(const [y,h,w,c] of [[.08,.16,1.47,dark],[.173,.026,1.5,worn],[2.25,.065,1.48,dark],[2.29,.025,1.5,worn],[2.435,.035,1.57,oak]])
      box(-2.55,y,-2.12,w,h,.73,c);
    for(const x of [-3.21,-1.89])for(const y of [.36,1.95])box(x,y,-1.82,.067,.115,.045,0x443832);
    // Psalm- och protokollböcker.
    const covers=[0x99392a,0x345975,0x654425,0x436445,0x47262c,0x322d29];
    box(-.51,.49,-2.435,1.62,.9,.06,0x221811);
    for(const x of [-1.32,.30])box(x,.47,-2.233,.074,.94,.421,oak);
    for(const y of [.1,.51,.94]){
      box(-.51,y,-2.23,1.75,.06,.47,dark);
      box(-.51,y+.016,-1.991,1.76,.018,.018,worn);
      for(let x=-1.274;y<.9&&x<.138;){
        const w=.044+rand()*.055,h=.219+rand()*.121,z=-2.055-rand()*.065;
        const c=covers[Math.floor(rand()*covers.length)],base=y+.031;
        box(x+w/2,base+h/2,z-.133,w,h,.266,c);
        box(x+w/2,base+h-.002,z-.138,w*.85,.005,.236,0xcab081);
        for(const k of [.1,.72,.89])box(x+w/2,base+k*h,z,w,.007,.008,rand()<.55?gilt:oak);
        if(rand()<.61)box(x+w/2,base+h*.54,z,w*.69,.041,.005,0xcdac74);
        x+=w+.004;
      }
    }
    // Skrivbordets kant, svarvade fotlister och tre skinnband med läsband.
    box(1.55,.751,-2.05,1.72,.016,.817,dark);
    for(const x of [.75,2.35]){
      for(const y of [.065,.47,.52])box(x,y,-1.7,.1,.036,.1,oak);
      box(x,.24,-2.05,.05,.06,.68,dark);
    }
    for(let i=0;i<3;i++){
      const x=1.41+i*.017,y=.81+.061*i,z=-2.16-i*.024,w=.355-i*.025,c=covers[3-i];
      box(x,y+.03,z,w-.016,.045,.237,0xf4d9a1);
      for(const dy of [.004,.056])box(x,y+dy,z,w,.009,.255,c);
      box(x,y+.03,z+.122,w,.061,.019,c);
      for(const k of [-.43,-.35,.35,.43])box(x+k*w,y+.03,z+.133,.007,.058,.005,gilt);
      box(x,y+.03,z+.133,.087,.007,.003,gilt);
    }
    box(1.49,.965,-2.145,.021,.004,.26,0x9b2b1f);
    box(1.49,.905,-2.014,.021,.12,.004,0x9b2b1f);
    // Släckt veke och manschett.
    box(1,1.36,-2.2,.005,.023,.005,0x241815);
    box(1,1.127,-2.2,.082,.016,.082,gilt);
    const geo=new THREE.BufferGeometry();
    for(const [name,data,size] of [['position',pos,3],['normal',norm,3],['color',colors,3],['uv',uv,2]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    const furniture=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,map:texture(256,256,grain)}));
    furniture.receiveShadow=true;room.scene.add(furniture);
    return daylight(room,compact);
  }

  function daylight(room,compact){
    function surface(map,width,depth,x,y,z,additive=false){
      const mat=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,
        blending:additive?THREE.AdditiveBlending:THREE.NormalBlending});
      const plane=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),mat);
      plane.rotation.x=-Math.PI/2;plane.position.set(x,y,z);room.scene.add(plane);
      return plane;
    }
    // Mjuka kontaktskuggor även på enheter utan skuggkartor.
    function shadows(w,h,draw){
      return texture(w,h,g=>{
        g.shadowColor='#150f0bec';g.shadowOffsetX=800;
        draw((x,y,width,height,blur)=>{
          g.shadowBlur=blur;
          g.fillRect(x-800,y,width,height);
        });
      });
    }
    const wall=surface(shadows(700,320,shade=>{
      shade(13,85,171,250,42);shade(218,228,195,102,39);
      shade(275,95,82,106,13);shade(438,251,181,106,57);
    }),7,3.2,0,1.6,-2.496);
    wall.rotation.x=0;
    surface(shadows(510,240,shade=>{
      shade(64,57,51,43,17);shade(163,46,123,80,18);shade(327,59,157,98,19);
    }),1.7,.8,1.55,.811,-2.05);
    surface(shadows(700,500,shade=>{
      shade(0,-50,700,50,62);shade(-50,0,50,500,78);shade(700,0,50,500,78);
      shade(24,0,143,69,34);shade(212,0,175,49,26);shade(644,250,66,65,28);
      shade(420,2,170,70,53);
      for(const x of [425,585])shade(x-5,75,10,10,11);
    }),7,5,0,.011,0);
    const sun=surface(texture(512,256,g=>{
      g.filter='blur(8px)';g.fillStyle='#ffda8a';
      for(const x of [35,265])for(const y of [20,134])g.fillRect(x,y,212,102);
    }),3.7,1.66,-.88,.016,-.68,true);
    const count=compact?96:180;
    const points=new THREE.BufferGeometry(),xyz=new Float32Array(count*3);
    for(let i=0;i<xyz.length;i+=3){
      const x=rand()*4.25;
      xyz[i]=x-3.45;xyz[i+1]=Math.max(.09,1.84-x*.49+(rand()-.5)*1.48);xyz[i+2]=rand()*1.34-.97-x*.1;
    }
    points.setAttribute('position',new THREE.BufferAttribute(xyz,3));
    const sprite=texture(32,32,g=>{
      const glow=g.createRadialGradient(16,16,0,16,16,16);
      glow.addColorStop(0,'#fffada');glow.addColorStop(.28,'#ffecadb0');glow.addColorStop(1,'#ffda8300');
      g.fillStyle=glow;g.fillRect(0,0,32,32);
    });
    const dust=new THREE.Points(points,new THREE.PointsMaterial({map:sprite,size:.022,
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    dust.visible=sun.visible=false;room.scene.add(dust);
    let time=0;
    const rest=xyz.slice();
    room.win.shadow.autoUpdate=false;
    return {dust,sun,update(open,dt,reduced,moving){
      const light=THREE.MathUtils.smoothstep(open,.12,.87);
      room.win.intensity=light*1.12;room.amb.intensity=.34+light*.74;
      if(moving)room.win.shadow.needsUpdate=true;
      sun.visible=light>0;sun.material.opacity=light*.43;
      dust.visible=light>0&&!reduced;
      if(!dust.visible)return;
      dust.material.opacity=light*.66;
      time+=dt;
      for(let i=0;i<xyz.length;i+=3){
        xyz[i]=rest[i]+.063*Math.sin(time*.51+i);
        xyz[i+1]=rest[i+1]+.052*Math.cos(time*.73+i*3);
      }
      points.attributes.position.needsUpdate=true;
    }};
  }
  return {garden,oak:(g,w,h)=>grain(g,w,h,true),furnish};
}
