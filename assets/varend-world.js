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
    const uniforms={time:{value:0},wind:{value:.35},wake:{value:0},embers:{value:0}};
    const colliders=[],circles=[],spots={};
    const lam=(color,extra)=>new THREE.MeshLambertMaterial({color,...extra});
    function add(mesh,x=0,y=0,z=0,parent=group){
      mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
    }
    // Låt material svaja i vinden från ett gemensamt klockvärde.
    function sway(material,amount){
      material.customProgramCacheKey=()=>'sway'+amount;
      material.onBeforeCompile=sh=>{
        sh.uniforms.time=uniforms.time;sh.uniforms.wind=uniforms.wind;
        sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float time,wind;')
          .replace('#include <begin_vertex>',`#include <begin_vertex>
            vec4 base=instanceMatrix*vec4(0.,0.,0.,1.);
            float lift=abs(position.y);
            float wave=sin(time*1.7+base.x*.37+base.z*.21)+.45*sin(time*3.1+base.x*.9);
            transformed.x+=wave*lift*lift*${amount.toFixed(3)}*wind;
            transformed.z+=.5*wave*lift*lift*${amount.toFixed(3)}*wind;`);
      };
      return material;
    }

    // ---------- marken ----------
    const groundTex=canvasTexture(512,512,(g,w,h)=>{
      g.fillStyle='#7d8a4a';g.fillRect(0,0,w,h);
      speckle(g,w,h,['#6c7a3c'],9000,3,R);
      // Täck rutorna med mjuka korn i två storlekar. Slumptalen ovan styr var träd och
      // stenar hamnar längre ner, så de ska fortsätta att förbrukas i samma takt.
      const grain=random(77),tones=['#6c7a3c','#8f9a55','#76803f','#a3a462','#5e6a35','#8a7f4a'];
      g.fillStyle='#7d8a4a';g.fillRect(0,0,w,h);
      for(let i=0;i<9000;i++){
        const r=i<700?3+grain()*5:.5+grain()*1.3;
        g.globalAlpha=i<700?.22:.8;g.fillStyle=tones[(grain()*tones.length)|0];
        g.beginPath();g.ellipse(grain()*w,grain()*h,r,r*(.5+grain()*.5),grain()*3,0,7);g.fill();
      }
      g.globalAlpha=1;
      for(let i=0;i<900;i++){g.strokeStyle=R()<.5?'#9aa75c88':'#56632f88';g.lineWidth=1;const x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+R()*3-1.5,y-4-R()*6);g.stroke()}
    },[22,18]);
    const groundGeo=new THREE.PlaneGeometry(170,130,compact?136:204,compact?104:156).rotateX(-Math.PI/2);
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
    // Baka in gläntor och kontaktskuggor också för telefoner utan skuggkarta.
    const flora=random(1521);
    const shadeMap=canvasTexture(1024,1024,(g,w,h)=>{
      g.fillStyle='#efe8d4';g.fillRect(0,0,w,h);
      g.scale(w/128,h/128);g.translate(64,64);
    });
    shadeMap.encoding=THREE.LinearEncoding;
    function stain(x,z,rx,rz,tint){
      const ctx=shadeMap.image.getContext('2d');
      ctx.save();ctx.translate(x,z);ctx.scale(rx,rz);
      const gr=ctx.createRadialGradient(0,0,0,0,0,1);
      gr.addColorStop(0,tint);gr.addColorStop(1,tint.slice(0,7)+'00');
      ctx.fillStyle=gr;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    for(let i=0;i<3200;i++){
      const r=.3+flora()**3*6;
      stain(flora()*112-56,flora()*64-42,r*1.6,r,flora()<.56?'#355a4799':'#ffed8999');
    }
    stain(.5,-6,9,6,'#171318fa');stain(-9.5,-1.5,2.4,2.4,'#423422ed');
    ground.material.onBeforeCompile=shader=>{
      shader.uniforms.shadeMap={value:shadeMap};
      shader.vertexShader='varying vec3 land;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n land=position;');
      shader.fragmentShader='varying vec3 land; uniform sampler2D shadeMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float beach=land.y+diffuseColor.g*.36;
        vec3 sand=vec3(.17,.106,.066)*(.36+diffuseColor.r*12.)*mix(.52,1.,smoothstep(.0,.13,beach));
        float dx=abs(land.x-13.+19.*clamp((14.-land.z)/18.,0.,1.));
        float trail=(1.-smoothstep(.5,1.52,dx+.23*sin(land.z*1.8)+diffuseColor.g*1.3))
                   *(1.-smoothstep(8.,11.,abs(land.z-5.)));
        diffuseColor.rgb=mix(sand,mix(diffuseColor.rgb,sand,trail*.84),smoothstep(.15,.43,beach));
        diffuseColor.rgb*=texture2D(shadeMap,.5+land.xz*vec2(1.,-1.)/128.).rgb*1.1;
      `);
    };

    // ---------- sjön ----------
    const ripple=canvasTexture(256,256,(g,w,h)=>{
      g.fillStyle='#8080ff';g.fillRect(0,0,w,h);
      for(let i=0;i<260;i++){
        const x=R()*w,y=R()*h,r=6+R()*22;
        const gr=g.createRadialGradient(x,y,0,x,y,r);
        gr.addColorStop(0,'#9a90ff');gr.addColorStop(.6,'#6f76ff');gr.addColorStop(1,'#8080ff00');
        g.fillStyle=gr;g.beginPath();g.ellipse(x,y,r*1.6,r*.5,0,0,7);g.fill();
      }
    },[145,232]);
    ripple.encoding=THREE.LinearEncoding;
    const waterMat=new THREE.MeshPhongMaterial({color:0x3d5d6b,specular:0x7a6a55,shininess:120,normalMap:ripple,
      normalScale:new THREE.Vector2(.47,.52),transparent:true,opacity:.95});
    const water=add(new THREE.Mesh(new THREE.PlaneGeometry(900,600).rotateX(-Math.PI/2),waterMat),0,-.02,250);
    water.castShadow=false;water.name='Växjösjön';

    // Motsatta stranden: låga skogsklädda åsar söderut.
    const farMat=lam(0x2e4434,{fog:true});
    const ridge=new THREE.Shape();ridge.moveTo(-460,0);
    for(let x=-460;x<=460;x+=20)ridge.lineTo(x,(9+7*Math.sin(x*.013)+4*Math.sin(x*.041+2)+2*R())*THREE.MathUtils.smoothstep(460-Math.abs(x),0,100));
    ridge.lineTo(460,0);
    const far=add(new THREE.Mesh(new THREE.ShapeGeometry(ridge),farMat),0,-.5,300);
    far.rotation.y=Math.PI;far.castShadow=false;
    const ridgeN=far.clone();ridgeN.position.set(0,-.5,-190);ridgeN.rotation.y=0;ridgeN.scale.set(1,2.1,1);group.add(ridgeN);

    // Två skogssiluetter tvärs över sjön, med oregelbundna toppar mot himlen.
    for(const z of [239,179]){
      const profile=new THREE.Shape();profile.moveTo(-360,-3);
      for(let x=-360;x<=360;x+=.57){
        const y=5+3*Math.sin(x*.042+z)+2*Math.sin(x*.087)+1.2*Math.sin(x*.216);
        profile.lineTo(x,y);profile.lineTo(x+.28,y+.45+flora()*2.2);
      }
      profile.lineTo(360,-3);
      const forest=add(new THREE.Mesh(new THREE.ShapeGeometry(profile),farMat),0,0,z);
      forest.rotation.y=Math.PI;forest.castShadow=false;
    }

    // ---------- vass ----------
    const reedGeo=new THREE.PlaneGeometry(.017,1,1,4);reedGeo.translate(0,.5,0);
    const blade=reedGeo.attributes.position;
    for(let i=0;i<blade.count;i++){
      const h=blade.getY(i);
      blade.setX(i,blade.getX(i)*(1.3-h)+.06*h*h);
    }
    const reedMat=sway(new THREE.MeshLambertMaterial({color:0x8e994a,side:THREE.DoubleSide}),.09);
    const reedSpots=[];
    function reedBed(cx,cz,rx,rz,n){
      for(let i=0;i<n;i++){
        const a=R()*Math.PI*2,r=Math.sqrt(R());
        const x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r;
        const y=height(x,z);if(y>.35)continue;
        // En öppning mellan ruggarna där Gunnar lägger till.
        const lane=Math.abs(z-17.6-(x+25)*.66);
        const open=cx===-27?THREE.MathUtils.smoothstep(lane,1.3,3.8):1;
        const h=.7+R()*.94,ry=R()*Math.PI,tilt=(R()-.5)*.42;
        if(open>.06)reedSpots.push([x,Math.max(y,-.5),z,h*(.42+.58*open),ry,tilt]);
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
    const plumeGeo=new THREE.CylinderGeometry(.009,.015,.15,5);plumeGeo.translate(0,.06,0);
    const plumes=new THREE.InstancedMesh(plumeGeo,lam(0x6b4b32),Math.ceil(reedSpots.length/3));
    for(let i=0;i<plumes.count;i++){
      const [x,y,z,h,ry,tilt]=reedSpots[i*3];
      q.setFromEuler(e.set(tilt,ry,tilt*.5));
      const top=new V(.06,h,0).applyQuaternion(q).add(new V(x,y,z));
      m4.compose(top,q,s.set(1,1,1));plumes.setMatrixAt(i,m4);
    }
    plumes.castShadow=false;group.add(plumes);

    // ---------- gräs och blommor ----------
    // Korsade strån med böjda toppar och prästkragar i spridda bestånd.
    function meadowPatch(bloom){
      const map=canvasTexture(256,128,g=>{
        for(let i=0;i<145;i++){
          const x=45+166*flora(),dx=flora()*72-36,y=28+flora()*88;
          g.fillStyle=['#7b963e','#516620','#b8ba55','#9ab35e','#d1ba59'][i%5];
          g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+dx*.16,y+11,x+dx,y);
          g.quadraticCurveTo(x+dx*.25,y+18,x+2+flora()*4,128);g.fill();
        }
        for(let i=0;i<9;i++){
          const x=15+flora()*226,y=11+flora()*54;
          g.strokeStyle='#7d872e';g.lineWidth=2;g.beginPath();g.moveTo(64+x*.5,128);
          g.quadraticCurveTo(x,80,x,y);g.stroke();
          if(!bloom){
            g.fillStyle='#ceb270';g.beginPath();g.ellipse(x,y,1.6,9,0,0,7);g.fill();continue;
          }
          g.save();g.translate(x,y);g.scale(1,.4+flora()*.6);
          g.fillStyle=i%4?'#fffde9':'#bbc2ff';
          for(let j=0;j<9;j++){g.rotate(.698);g.beginPath();g.ellipse(6,0,4.7,1.8,0,0,7);g.fill()}
          g.fillStyle='#ffae18';g.beginPath();g.arc(0,0,3.8,0,7);g.fill();g.restore();
        }
      });
      const patches=[],n=bloom?(compact?75:165):(compact?680:1250);
      for(let i=0;i<n;i++){
        const cx=flora()*86-43,cz=17-flora()**1.8*45;
        for(let j=0;j<(bloom?3:6);j++){
          const x=cx+flora()*3-1.5,z=cz+flora()*3-1.5,y=height(x,z);
          if(y<.26||Math.hypot(x,z+6)<7||Math.hypot(x+9.5,z+1.5)<2)continue;
          if(z>-6&&z<16&&Math.abs(x-13+19*THREE.MathUtils.clamp((14-z)/18,0,1))<1.12)continue;
          // Inga strån genom bryggans plankor eller i brasans aska.
          if(Math.abs(x-14)<1.35&&z>SHORE-3.1)continue;
          if(Math.hypot(x+9.5,z+1.5)<2.3)continue;
          patches.push([x,y,z]);
        }
      }
      const bladeMat=sway(lam(0xffffff,{map,alphaTest:.37,side:THREE.DoubleSide}),.21);
      // Även baksidan av ett strå tar emot himmelsljus.
      const bend=bladeMat.onBeforeCompile;
      bladeMat.onBeforeCompile=shader=>{
        bend(shader);
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
          '#include <normal_fragment_begin>\n normal *= faceDirection;');
      };
      const blades=new THREE.PlaneGeometry(2,1,1,2).translate(0,.5,0);
      // Roten växer ned i sluttningen. Uppåtriktade normaler ger mjukare ljus när man går runt tuvan.
      const normals=blades.attributes.normal;
      for(let i=0;i<normals.count;i++)normals.setXYZ(i,0,1,0);
      const clumps=new THREE.InstancedMesh(blades,bladeMat,patches.length);
      patches.forEach(([x,y,z],i)=>{
        const h=.29+flora()*.28+(bloom?.08:0);
        m4.compose(new V(x,y-h*.28,z),q.setFromEuler(e.set(0,flora()*6.28,0)),s.set(h,h,h));
        clumps.setMatrixAt(i,m4);clumps.setColorAt(i,c.setRGB(.86,1,.81).multiplyScalar(bloom?1:.42+flora()*.43));
      });
      clumps.receiveShadow=true;group.add(clumps);
    }
    meadowPatch(false);meadowPatch(true);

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
      stain(x,z,2,2,'#192126da');stain(x+2,z+2,6,5,'#23383aaa');
      birchTrunks.push([x,y,z,h,.13*scale+R()*.05,(R()-.5)*.1]);
      for(let i=0;i<7;i++){
        const a=R()*Math.PI*2,r=(.4+R()*1.3)*scale,hy=h*(.55+R()*.45);
        birchCrowns.push([x+Math.cos(a)*r,y+hy,z+Math.sin(a)*r,(1.15+R()*.9)*scale]);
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
    const crownGeo=new THREE.IcosahedronGeometry(1,2);
    const canopy=crownGeo.attributes.position;
    for(let i=0;i<canopy.count;i++){
      const v=new V().fromBufferAttribute(canopy,i);
      v.multiplyScalar(.94+.16*Math.sin(v.x*14+v.y*7+v.z*9));
      canopy.setXYZ(i,v.x,v.y,v.z);
    }
    crownGeo.computeVertexNormals();
    const crowns=new THREE.InstancedMesh(crownGeo,leafMat,birchCrowns.length);
    birchCrowns.forEach(([x,y,z,r],i)=>{
      m4.compose(new V(x,y,z),q.setFromEuler(e.set(R(),R()*6,R())),s.set(r,r*1.25,r));crowns.setMatrixAt(i,m4);
      crowns.setColorAt(i,c.setHSL(.22+R()*.04,.45,.5+R()*.12));
    });
    crowns.castShadow=true;crowns.name='Björkarna';group.add(crowns);
    // Tunna hängande kvistar mjukar upp kronornas ytterkant.
    const fringe=canvasTexture(128,256,g=>{
      for(let i=0;i<11;i++){
        const x=10+flora()*108,h=80+flora()*165;
        g.beginPath();g.moveTo(64,0);g.quadraticCurveTo(x,44,x,h);g.strokeStyle='#544627';g.stroke();
        for(let j=0;j<25;j++){
          const u=j/25;
          g.fillStyle=['#bbcb60','#678c37','#91ad4c'][j%3];
          g.beginPath();g.ellipse(x+(64-x)*(1-u)**2+flora()*14-7,88*u*(1-u)+u*u*h,4,8,flora()*2-1,0,7);g.fill();
        }
      }
    });
    const sprays=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).translate(0,-.5,0),
      sway(lam(0xc9dcac,{map:fringe,alphaTest:.4,side:THREE.DoubleSide}),.16),birchCrowns.length*10);
    birchCrowns.forEach(([x,y,z,r],i)=>{
      for(let j=0;j<10;j++){
        const a=j*.628+flora()*.4;
        m4.compose(new V(x+r*.86*Math.sin(a),y+r*.22,z+r*.86*Math.cos(a)),
          q.setFromEuler(e.set(-.2,a,0,'YXZ')),s.set(r*.74,r*(.95+.75*flora()),1));
        sprays.setMatrixAt(i*10+j,m4);
      }
    });
    group.add(sprays);
    spots.birches=new V(-15,height(-15,-12),-12);

    // Oregelbundna grenvarv delar samma geometri även i den bortre skogsranden.
    const treeRand=random(414),tips=[],tints=[],needles=[];
    const bough=canvasTexture(256,256,g=>{
      for(let j=0;j<96;j++){
        const x=128+(flora()-.5)*208,drop=105+flora()*137;
        g.strokeStyle=['#acb8a1','#829470','#bccdac','#798873'][j%4];
        g.lineWidth=3.5;g.beginPath();g.moveTo(128,0);g.lineTo(x,drop);g.stroke();
        for(let k=0;k<15;k++){
          const u=flora(),px=128+(x-128)*u;
          g.beginPath();g.moveTo(px,drop*u);g.lineTo(px+flora()*44-22,drop*u+9+flora()*17);g.stroke();
        }
      }
    });
    function branch(v,light){
      tips.push(...v);tints.push(light*.73,light,light*.88);
    }
    for(let i=0;i<6;i++){
      const y=.062+i*.14,ring=[];
      for(let j=0;j<16;j++){
        const angle=j*Math.PI/8+i*.49;
        const r=(1-.119*i)*(j%2?.54:.83+.2*treeRand());
        ring.push([Math.cos(angle)*r,y+(j%2?.072:treeRand()*.04),Math.sin(angle)*r]);
      }
      for(let j=0;j<16;j++){
        branch(ring[(j+1)%16],.48+.15*treeRand());branch(ring[j],.46);
        branch([0,Math.min(1,y+.36),0],.82+i*.08);
        needles.push(1,0,0,0,.5,1);
      }
    }
    for(let i=0;i<5;i++){
      const trunk=j=>[.047*Math.sin(j*2*Math.PI/5),-.18,.047*Math.cos(j*2*Math.PI/5)];
      branch(trunk(i),.18);branch(trunk(i+1),.18);branch([0,.42,0],.28);needles.push(.45,.65,.55,.65,.5,.75);
    }
    const spruceGeo=new THREE.BufferGeometry();
    spruceGeo.setAttribute('position',new THREE.Float32BufferAttribute(tips,3));
    spruceGeo.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
    spruceGeo.setAttribute('uv',new THREE.Float32BufferAttribute(needles,2));
    spruceGeo.computeVertexNormals();
    const spruces=[];
    for(let i=0;i<(compact?260:520);i++){
      const a=Math.PI*(1.05+R()*.9),r=48+R()*45;
      const x=THREE.MathUtils.clamp(Math.cos(a)*r*1.25,-83,83),z=Math.max(-68,Math.sin(a)*r*.75-12);
      if(z>8)continue;
      spruces.push([x,height(x,z),z,7+R()*9]);
    }
    for(let i=0;i<60;i++){const x=34+R()*18,z=-30+R()*30;spruces.push([x,height(x,z),z,6+R()*8])}
    // Längre ut på udden syns skogen även bakom den roende Gunnar.
    const distant=spruces.length;
    for(let i=0;i<120;i++){
      const x=47+treeRand()*35,z=1+treeRand()*17;
      spruces.push([x,height(x,z),z,4+treeRand()*7]);
    }
    const spruceMesh=new THREE.InstancedMesh(spruceGeo,lam(0x97afa4,{map:bough,alphaTest:.36,vertexColors:true,side:THREE.DoubleSide}),spruces.length);
    spruces.forEach(([x,y,z,h],i)=>{
      m4.compose(new V(x,y-.3,z),q.setFromEuler(e.set(0,i*1.72,0)),s.set(h*.24,h,h*.24));spruceMesh.setMatrixAt(i,m4);
      if(z>-44)stain(x,z,h*.4,h*.36,'#102619b8');
      const shade=i<distant?R:treeRand;
      spruceMesh.setColorAt(i,c.setHSL(.31+shade()*.05,.18+shade()*.1,.26+shade()*.18));
      if(i<distant&&Math.hypot(x,z)<60)circles.push([x,z,h*.22]);
    });
    // Skogen står utanför solens skuggkarta. Dess skuggor är redan bakade i marken.
    group.add(spruceMesh);

    // ---------- stenar ----------
    const rockGeo=new THREE.IcosahedronGeometry(1,3);
    const rockPos=rockGeo.attributes.position,rockNorm=rockGeo.attributes.normal,lichen=[];
    for(let i=0;i<rockPos.count;i++){
      const x=rockPos.getX(i),y=rockPos.getY(i),z=rockPos.getZ(i);
      const k=.95+.12*Math.sin(x*5.1+z*3.3)+.046*Math.sin(13*y+6*x);
      rockPos.setXYZ(i,x*k,y*k*.68,z*k);
      const moss=THREE.MathUtils.smoothstep(y+.22*Math.cos(x*13+z*11),.28,.93);
      c.set(0xb9b5b2).lerp(new THREE.Color(0x89904c),moss).multiplyScalar(.69+.26*y+.15*Math.sin(z*26-x*18));
      lichen.push(c.r,c.g,c.b);
    }
    rockGeo.setAttribute('color',new THREE.Float32BufferAttribute(lichen,3));
    const smoothNormals=rockNorm.clone();rockGeo.computeVertexNormals();
    for(let i=0;i<rockNorm.count;i++){
      const normal=new V().fromBufferAttribute(rockNorm,i).lerp(new V().fromBufferAttribute(smoothNormals,i),.72).normalize();
      rockNorm.setXYZ(i,normal.x,normal.y,normal.z);
    }
    const rockList=[];
    for(let i=0;i<70;i++){const x=(R()-.5)*90,z=10+R()*8;rockList.push([x,height(x,z),z,.2+R()*.5])}
    for(let i=0;i<30;i++){const x=(R()-.5)*90,z=-30+R()*36;if(Math.hypot(x,z+6)>9)rockList.push([x,height(x,z),z,.2+R()*.7])}
    // Flytta undan stenar som annars skär genom bryggans plankor.
    for(const rock of rockList){
      const side=rock[0]-14,room=1.1+rock[3]*1.4;
      if(rock[2]>13&&Math.abs(side)<room){rock[0]=14+(side<0?-room:room);rock[1]=height(rock[0],rock[2])}
    }
    const rocks=new THREE.InstancedMesh(rockGeo,lam(0xdcdad3,{vertexColors:true}),rockList.length);
    rockList.forEach(([x,y,z,r],i)=>{
      stain(x,z,r*2.35,r*1.85,'#141814f8');
      m4.compose(new V(x,y-.095*r,z),q.setFromEuler(e.set(R()*.41,R()*6,R()*.3)),s.set(r*1.3,r,r));rocks.setMatrixAt(i,m4);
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
    // Västra väggen ligger nära kameran. Baka in ådring, springor och takskugga
    // i samma karta så att väggen också får djup när skuggkartor är avstängda.
    const west=canvasTexture(1024,672,(g,w,h)=>{
      const rand=random(1042);
      for(let x=0;x<w;x+=64){
        const l=14+rand()*8;
        const board=g.createLinearGradient(x,0,x+64,0);
        for(const [at,k] of [[0,0],[.045,.35],[.075,1.3],[.14,1],[.9,.86],[1,.32]])
          board.addColorStop(at,'hsl(24,38%,'+(l*k)+'%)');
        g.fillStyle=board;g.fillRect(x,0,64,h);
        const knot=90+rand()*550;
        for(let i=0;i<190;i++){
          const a=rand()*60+3,b=rand()*h;
          g.strokeStyle=i%3?'#1a0a0540':'#cc9f6b26';
          g.beginPath();
          for(let j=0;j<18;j++){
            const y=b-j*9;
            g.lineTo(x+a+Math.sin(y*.023+a)*1.5+Math.sign(a-31)*6*Math.exp(-(((y-knot)/27)**2)),y);
          }
          g.stroke();
        }
        g.fillStyle='#160906a0';g.beginPath();g.ellipse(x+32,knot,3,8,.1,0,Math.PI*2);g.fill();
      }
      const shade=g.createLinearGradient(0,0,0,h);
      for(const [at,color] of [[0,'#080614ec'],[.38,'#0b0c1c44'],[.75,'#160d170a'],[1,'#08050ce0']])shade.addColorStop(at,color);
      g.fillStyle=shade;g.fillRect(0,0,w,h);
      for(const x of [348,676]){
        const edge=g.createLinearGradient(x-62,0,x+62,0);
        edge.addColorStop(0,'#10090a00');edge.addColorStop(.5,'#10090af2');edge.addColorStop(1,'#10090a00');
        g.fillStyle=edge;g.fillRect(x-62,198,124,h);
      }
    });
    function wall(w,h,x,z,ry,door){
      const shape=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(w/2,h),new THREE.Vector2(-w/2,h)]);
      if(door){const hole=new THREE.Path();hole.moveTo(-.75,0);hole.lineTo(.75,0);hole.lineTo(.75,2.25);hole.quadraticCurveTo(0,2.7,-.75,2.25);hole.lineTo(-.75,0);shape.holes.push(hole)}
      const geo=new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:false});
      const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,door?.5+uv.getX(i)/w:uv.getX(i)*.25,uv.getY(i)/(door?h:4));
      const m=add(new THREE.Mesh(geo,door?lam(0xffffff,{map:west}):wood),x,0,z,church);m.rotation.y=ry;return m;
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
    // Grövre ek i porten. Mörkare virke i långhuset som ligger i takets skugga.
    const grain=canvasTexture(128,512,(g,w,h)=>{
      const rand=random(759);
      g.fillStyle='#775237';g.fillRect(0,0,w,h);
      for(let i=0;i<460;i++){
        const x=rand()*w,y=rand()*h;
        g.strokeStyle=i%3?'#1e0f0926':'#ffce8b26';g.beginPath();g.moveTo(x,y);
        g.bezierCurveTo(x+2,y-50,x-6,y-100,x+rand()*5,y-200*rand());g.stroke();
      }
      g.fillStyle='#361a0e';g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);
    });
    const oak=lam(0xffffff,{map:grain});
    const darkOak=lam(0x584638,{map:planks});
    const iron=lam(0x0b0908);
    add(new THREE.Mesh(new THREE.BoxGeometry(L-.3,.08,W-.3),darkOak),0,.04,0,church);
    for(const side of [-1,1]){
      add(new THREE.Mesh(new THREE.BoxGeometry(5,.12,.43),darkOak),0,.45,side*1.4,church);
      for(const x of [-2,0,2])add(new THREE.Mesh(new THREE.BoxGeometry(.14,.36,.34),darkOak),x,.22,side*1.4,church);
    }
    const altar=add(new THREE.Mesh(new THREE.BoxGeometry(.8,1,1.4),darkOak),L/2-.7,.5,0,church);
    const cloth=canvasTexture(128,192,(g,w,h)=>{
      g.fillStyle='#69221a';g.fillRect(0,0,w,h);
      g.fillStyle='#cea055';g.fillRect(58,36,12,100);g.fillRect(29,63,70,12);
      for(const y of [10,159,165])g.fillRect(0,y,w,3);
      for(let x=6;x<w;x+=12)g.fillRect(x,175,4,12);
    });
    const runner=add(new THREE.Mesh(new THREE.PlaneGeometry(.54,.84),lam(0xffffff,{map:cloth})),-.404,.08,0,altar);
    runner.rotation.y=-Math.PI/2;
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
    spots.beam=new V(-L/2+1.3,base+2.03,-6);
    // Sliten ektröskel och dörrposter med mörka järnband.
    for(let i=0;i<5;i++)add(new THREE.Mesh(new THREE.BoxGeometry(.267,.07,1.73),oak),-L/2-.14-i*.274,.04,0,church);
    for(const side of [-1,1]){
      add(new THREE.Mesh(new THREE.BoxGeometry(.16,2.38,.165),oak),-L/2-.07,1.19,side*.84,church);
      for(const y of [.23,2.17])add(new THREE.Mesh(new THREE.BoxGeometry(.175,.085,.178),iron),-L/2-.07,y,side*.84,church);
    }
    // Smala, flätade skärningar i dörrposterna.
    const carving=canvasTexture(64,512,(g,w,h)=>{
      for(let x of [5,59]){g.fillStyle='#241008';g.fillRect(x,0,2,h)}
      for(let phase of [-1,1]){
        for(const [dy,width,color] of [[1,9,'#30160b'],[-1,4,'#a77747']]){
          g.strokeStyle=color;g.lineWidth=width;g.beginPath();
          for(let y=0;y<=h;y++)g.lineTo(32+phase*17*Math.sin(y*Math.PI/64),y+dy);
          g.stroke();
        }
      }
    });
    const relief=lam(0xffffff,{map:carving,alphaTest:.5});
    for(const side of [-1,1]){
      const strip=add(new THREE.Mesh(new THREE.PlaneGeometry(.14,1.83),relief),-L/2-.152,1.2,side*.84,church);
      strip.rotation.y=-Math.PI/2;
    }
    const arch=new THREE.QuadraticBezierCurve3(new V(0,2.29,-.84),new V(0,2.9,0),new V(0,2.29,.84));
    add(new THREE.Mesh(new THREE.TubeGeometry(arch,16,.094,8),oak),-L/2-.07,0,0,church);
    // En enda lätt ljuskägla genom dammet i långhuset.
    const haze=canvasTexture(256,256,(g,w,h)=>{
      const rand=random(840);
      for(let y=0;y<h;y++){
        const u=y/h,center=54+u*123,spread=28+u*58;
        const grad=g.createLinearGradient(center-spread,0,center+spread,0);
        grad.addColorStop(0,'#ffb56a00');grad.addColorStop(.5,'#ffda88');grad.addColorStop(1,'#ffb56a00');
        g.globalAlpha=Math.sin(u*Math.PI)**.65*(1-u*.68);g.fillStyle=grad;g.fillRect(0,y,w,1);
      }
      g.fillStyle='#fff4cc';
      for(let i=0;i<70;i++){
        const u=rand();g.globalAlpha=rand()*.84;
        g.fillRect(54+123*u+(rand()-.5)*(50+100*u),u*h,1,1);
      }
    });
    const shaft=add(new THREE.Mesh(new THREE.PlaneGeometry(3.9,3.2),new THREE.MeshBasicMaterial({
      map:haze,transparent:true,opacity:.26,depthWrite:false,blending:THREE.AdditiveBlending
    })),-1.45,1.6,0,church);
    shaft.rotation.y=-Math.PI/2;shaft.castShadow=false;shaft.receiveShadow=false;
    spots.door=new V(-L/2-1.6,height(-L/2-1.6,-6),-6);
    spots.altar=new V(L/2-.7,base+1.2,-6);
    colliders.push([-L/2-.1,L/2+2.6,-6-W/2-.1,-6+W/2+.1]);

    // Klockstapeln vid dörren med Sigfrids bronsklocka
    const timber=lam(0xb29a83,{map:planks});
    const belfry=new THREE.Group();belfry.name='Klockstapeln';
    const bx=-L/2-1.9,bz=-6-W/2-1.3;
    belfry.position.set(bx,height(bx,bz)-.05,bz);group.add(belfry);
    for(const x of [-.7,.7]){const post=add(new THREE.Mesh(new THREE.BoxGeometry(.18,2.6,.18),timber),x,1.3,0,belfry);post.rotation.z=x>0?-.08:.08}
    add(new THREE.Mesh(new THREE.BoxGeometry(1.8,.18,.22),timber),0,2.55,0,belfry);
    // Snedsträvor bär upp klockans tyngd, ett litet spåntak skyddar den.
    for(const x of [-.5,.5]){const brace=add(new THREE.Mesh(new THREE.BoxGeometry(.09,.8,.1),timber),x,2.22,0,belfry);brace.rotation.z=x>0?.78:-.78}
    for(const side of [-1,1]){const lid=add(new THREE.Mesh(new THREE.PlaneGeometry(2.2,.62),roof),0,2.82,side*.24,belfry);lid.rotation.x=-side*Math.PI/2+side*.72}
    const bronze=new THREE.MeshPhongMaterial({color:0x7d5223,specular:0x8a6430,shininess:46,emissive:0x140a02,side:THREE.DoubleSide});
    const bell=new THREE.Mesh(new THREE.LatheGeometry([[0,.42],[.09,.42],[.13,.36],[.15,.2],[.2,.05],[.25,0],[.24,-.02],[0,-.02]].map(([x,y])=>new THREE.Vector2(x,y)),24),bronze);
    bell.castShadow=true;
    const bellPivot=new THREE.Group();bellPivot.position.y=2.45;belfry.add(bellPivot);
    bell.position.y=-.45;bellPivot.add(bell);
    const rope=add(new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1.7,6),lam(0xc9ae78)),.12,-1.1,0,bellPivot);
    rope.castShadow=false;
    // Greppet på repet och kläppen i klockan
    const grip=add(new THREE.Mesh(new THREE.CylinderGeometry(.032,.026,.3,8),lam(0x9a3328)),0,-.36,0,rope);
    const knot=add(new THREE.Mesh(new THREE.SphereGeometry(.038,8,6),lam(0xb59c6a)),0,-.7,0,rope);
    grip.castShadow=knot.castShadow=false;
    const clapper=add(new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),bronze),0,-.5,0,bellPivot);clapper.castShadow=false;
    spots.bell=new V(bx+.2,height(bx,bz),bz+.9);
    colliders.push([bx-.85,bx+.85,bz-.2,bz+.2]);

    const endgrain=canvasTexture(128,128,g=>{
      g.fillStyle='#cc9559';g.fillRect(0,0,128,128);
      for(let i=1;i<=21;i++){
        g.strokeStyle=i>18?'#452616':'#8c49167a';g.lineWidth=i>18?5:1.6;
        g.beginPath();g.ellipse(62,67,i*3.2,i*3.15,.12,0,7);g.stroke();
      }
    });
    // Midsommarbrasa och bänkar framför kyrkan
    const fireX=-9.5,fireZ=-1.5,fy=height(fireX,fireZ);
    const charred=lam(0x1c1411);
    for(let i=0;i<7;i++){
      const a=i/7*Math.PI*2;const log=add(new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.9,7),charred),fireX+Math.cos(a)*.3,fy+.12,fireZ+Math.sin(a)*.3);
      log.rotation.set(Math.PI/2.4,a,0,'YXZ');
    }
    const ring=new THREE.InstancedMesh(rockGeo,lam(0x5a5149,{vertexColors:true}),12);
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;m4.compose(new V(fireX+Math.cos(a)*.75,fy,fireZ+Math.sin(a)*.75),q.identity(),s.set(.2,.15,.18));ring.setMatrixAt(i,m4)}
    group.add(ring);
    const trunkWood=lam(0xb39a86,{map:planks}),cutEnd=lam(0xffffff,{map:endgrain});
    const benches=[[-12.5,-3.4,.6],[-12.2,.9,-.5],[-7,1.6,.25]];
    for(const [x,z,r] of benches){
      const b=add(new THREE.Mesh(new THREE.CylinderGeometry(.22,.24,2.2,12),[trunkWood,cutEnd,cutEnd]),x,height(x,z)+.2,z);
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
      const g=new THREE.Group(),len=5.6,depth=.72;
      const grain=random(177);
      const oak=canvasTexture(512,128,(ctx,w,h)=>{
        ctx.fillStyle='#edc892';ctx.fillRect(0,0,w,h);
        for(let i=0;i<1150;i++){
          const x=grain()*w,y=grain()*h;
          ctx.strokeStyle=i%3?'#3a160820':'#fff4cd43';ctx.lineWidth=.2+grain()*1.25;
          ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+65,y+grain()*9-4,x+180,y);ctx.stroke();
        }
        speckle(ctx,w,h,['#f9d09e44','#220e052e'],4500,1.3,grain);
      },[1,1]);
      // Samla de fasta delarna i samma mesh. Träets ådring följer bordens längd.
      function batch(parent){
        const xyz=[],uv=[],rgb=[],normals=[];
        function part(geo,color){
          if(!geo.attributes.normal)geo.computeVertexNormals();
          const {position,normal,uv:tex}=geo.attributes,tint=new THREE.Color(color);
          for(let i=0;i<(geo.index||position).count;i++){
            const j=geo.index?geo.index.getX(i):i;
            xyz.push(position.getX(j),position.getY(j),position.getZ(j));
            normals.push(normal.getX(j),normal.getY(j),normal.getZ(j));
            uv.push(tex.getX(j),tex.getY(j));rgb.push(tint.r,tint.g,tint.b);
          }
          geo.dispose();
        }
        const box=(x,y,z,w,h,d,col)=>part(new THREE.BoxGeometry(w,h,d).translate(x,y,z),col);
        const line=(points,r,col,n=12)=>part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(a=>new V(...a))),n,r,6),col);
        function finish(){
          const geo=new THREE.BufferGeometry();
          for(const [name,data,size] of [['position',xyz,3],['normal',normals,3],['uv',uv,2],['color',rgb,3]])
            geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
          add(new THREE.Mesh(geo,lam(0xffffff,{vertexColors:true,map:oak,side:THREE.DoubleSide})),0,0,0,parent);
        }
        return {part,box,line,finish};
      }
      const {part,box,line,finish}=batch(g);
      // Klinkbyggda bord med överlappande underkant och mörk nåt.
      const width=z=>.74*Math.max(0,1-(z/2.8)**2);
      const rise=z=>.27*(z/2.8)**2+.08*(z/2.8)**4;
      function section(side,z,v,lip=0){
        const w=width(z);
        const keel=.038+.12*(z/2.1)**2+.81*(z/2.8)**8;
        return [side*(w*Math.sin(.94*v+.63*Math.sqrt(v))+lip),keel+(depth+rise(z)-keel)*v,z];
      }
      for(const side of [-1,1]){
        for(let j=0;j<6;j++){
          const verts=[],uv=[],index=[];
          for(let i=0;i<=28;i++){
            const z=(i-14)*.2;
            for(const [k,v,lip] of [[0,j/6,0],[1,j/6,.017],[2,(j+1)/6,0]]){
              verts.push(...section(side,z,v,lip));uv.push(i/7,k/2);
              const a=i*3+k;
              if(i&&k)index.push(a-4,a-3,a,a-4,a,a-1);
            }
          }
          const plank=new THREE.BufferGeometry();
          plank.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
          plank.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
          plank.setIndex(index);
          part(plank,[0x412c25,0x56372c,0x74442c,0xac7448,0x995738,0x743420][j]);
          if(j>=3)line(Array.from({length:15},(_,i)=>section(side,(i-7)*.4,j/6,.013)),.009,0x281610,24);
        }
        line(Array.from({length:15},(_,i)=>section(side,(i-7)*.4,1)),.039,0x5a3626,28);
        line(Array.from({length:15},(_,i)=>section(side,(i-7)*.4,.953,.017)),.011,0xf6b957,28);
        for(let i=-9;i<=9;i++){
          for(const v of [.55,.88]){
            part(new THREE.IcosahedronGeometry(.014,0).translate(...section(side,i*.28,v,.018)),0x39211b);
          }
        }
        // Krökta stävar med lindning, järnband och knopp.
        line([[0,.13,side*1.74],[0,.39,side*2.35],[0,1.05,side*2.8],[0,1.23,side*2.91],[0,1.39,side*2.93]],.077,0x563321);
        for(let i=0;i<6;i++)part(new THREE.CylinderGeometry(.082,.082,.018,10).translate(0,1.29+i*.018,side*2.93),i===0||i===5?0x362925:0xe9b86b);
        part(new THREE.SphereGeometry(.085,10,7).scale(1,1.35,1).translate(0,1.432,side*2.93),0x6d3926);
      }
      // Durk över vattenytan, spant och tofter som följer skrovets bredd.
      for(let i=-3;i<=3;i++)box(.111*i,.351,0,.108,.042,3.71-.42*Math.abs(i),i%2?0x985e3c:0x875033);
      for(const z of [-2,-1.43,-.82,-.26,.46,1.05,1.65,2.1]){
        line([-.95,-.63,-.34,0,.34,.63,.95].map(v=>section(Math.sign(v),z,Math.abs(v),-.026)),.032,0x6b4028);
      }
      for(const z of [-1.4,.08,1.23]){
        box(0,.556+rise(z),z,width(z)*1.62,.07,.29,0xc08656);
        box(0,.468+rise(z)/2,z,.085,.24+rise(z),.086,0x70462c);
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
      const mark=add(new THREE.Mesh(new THREE.BoxGeometry(.035,.2,.3),beam),-.09,depth+.46,len/2+.102,g);
      mark.name='Båtmärket';mark.rotation.x=.32;
      const carving=add(new THREE.Mesh(new THREE.PlaneGeometry(.3,.2),lam(0xffffff,{map:sign})),-.018,0,0,mark);
      carving.rotation.y=-Math.PI/2;
      for(const z of [-.128,.128])add(new THREE.Mesh(new THREE.SphereGeometry(.008,6,5),bronze),-.018,0,z,mark);
      // Seglet är beslått kring rån under rodden. Vant och stag löper till relingen.
      const mastZ=1.23;
      part(new THREE.CylinderGeometry(.037,.063,3.18,10).translate(0,1.96,mastZ),0x8c542d);
      part(new THREE.CylinderGeometry(.031,.031,2.78,10).rotateZ(Math.PI/2).translate(0,3.15,mastZ+.06),0x59351e);
      for(const side of [-1,1]){
        line([[0,3.34,mastZ],[side*.64,.77,.71]],.012,0x453123,2);
        line([[0,3.44,mastZ],[side*1.18,3.15,mastZ+.06]],.012,0x785238,2);
      }
      line([[0,3.32,mastZ],[0,1.28,2.91]],.012,0x52382a,2);
      for(let i=0;i<9;i++){
        const x=(i-4)*.28;
        for(let f=0;f<3;f++){
          const y=3.12-f*.075,z=mastZ+.104+f*.025;
          line([[x-.14,y,z],[x,y-.025-.018*f,z+.012],[x+.14,y,z]],.068,i%2?0xfff0cc:0xb83f32,6);
        }
        if(i%2===0)part(new THREE.TorusGeometry(.181,.014,5,14).rotateY(Math.PI/2).translate(x,3.03,mastZ+.124),0x533527);
      }
      // Tågvirke på förtoften och en laggad bytta i aktern.
      for(let i=0;i<6;i++)part(new THREE.TorusGeometry(.121+i*.017,.012,5,22).rotateX(Math.PI/2).scale(1,.95,.62).translate(.302,.704+i*.008,1.23),0xeaca8c);
      part(new THREE.CylinderGeometry(.144,.112,.29,14,1,true).translate(.04,.53,-1.78),0xad754c);
      for(const h of [.436,.63])part(new THREE.CylinderGeometry(.123+(h-.43)*.1,.123+(h-.43)*.1,.029,14,1,true).translate(.04,h,-1.78),0x3e3330);
      const oars=[];
      for(const side of [-1,1]){
        const oar=new THREE.Group(),tools=batch(oar);
        for(const z of [-.265,-.105])box(side*.738,.822,z,.042,.27,.04,0x633822);
        oar.position.set(side*.738,.8229,-.27);oar.userData.pivot=oar.position.clone();g.add(oar);
        tools.part(new THREE.CylinderGeometry(.024,.031,2.18,9).rotateZ(Math.PI/2).translate(side*.435,0,0),0xca925b);
        tools.part(new THREE.CylinderGeometry(.094,.032,.64,8).rotateZ(-side*Math.PI/2).scale(1,.23,1).translate(side*1.74,0,0),0x975330);
        for(const x of [-.63,-.42,0,.04,1.56,1.61]){
          tools.part(new THREE.CylinderGeometry(.033,.033,.026,8).rotateZ(Math.PI/2).translate(side*x,0,0),x>1?0x9d3021:0x483027);
        }
        tools.finish();oars.push(oar);
      }
      finish();
      g.userData={oars,len};
      return g;
    }
    const boat=hull();boat.name='Gunnars båt';
    boat.position.set(-17,-.32,22.5);boat.rotation.y=-1.3;group.add(boat);
    spots.mooring=new V(jx+1.72,-.32,SHORE+5.04);
    spots.morningMooring=new V(jx+1.9,-.32,SHORE+3.6);

    // En sten i gräset vid stranden som ännu inte är rest.
    const slabGeo=new THREE.BoxGeometry(1.25,.3,.65,6,2,4);
    {const p=slabGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const k=1-.18*Math.abs(x/.62)**3;p.setXYZ(i,x*(1-.06*Math.abs(z/.33)),p.getY(i)*(.8+.2*Math.cos(x*4)),z*k)}slabGeo.computeVertexNormals()}
    const slab=add(new THREE.Mesh(slabGeo,lam(0x8d8780)),6.5,height(6.5,11.5)+.1,11.5);slab.rotation.set(.05,.4,.03);slab.name='Den oristade stenen';
    spots.slab=slab.position.clone();circles.push([6.5,11.5,.8]);
    // Unamans sten vid vattnet, där han sitter om natten.
    spots.seat=new V(3,height(3,15.2),15.2);
    const seat=add(new THREE.Mesh(rockGeo,lam(0xa6a198,{vertexColors:true})),3,spots.seat.y+.1,15.2);seat.scale.set(.7,.45,.55);
    circles.push([3,15.2,.6]);
    // Tykes sittstock ligger kvar när han har gått hem.
    spots.tyke=new V(11.2,height(11.2,13.6),13.6);
    const logGeo=new THREE.CylinderGeometry(.209,.227,1.56,14).rotateZ(Math.PI/2);
    const cut=cutEnd;
    const log=add(new THREE.Mesh(logGeo,[wood,cut,cut]),11.15,spots.tyke.y+.177,13.51);
    log.rotation.set(0,.52,.064,'YXZ');
    stain(11.15,13.51,1.25,.84,'#141914f2');
    circles.push([10.68,13.79,.22],[11.62,13.23,.22]);
    function makeKnife(stained){
      const knife=new THREE.Group();knife.name='Tykes kniv';
      add(new THREE.Mesh(new THREE.CylinderGeometry(.023,.018,.155,9),lam(0x75381c)),-.112,0,0,knife).rotation.z=Math.PI/2;
      for(const x of [-.18,-.045])add(new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.012,10),bronze),x,0,0,knife).rotation.z=Math.PI/2;
      const shape=new THREE.Shape();
      shape.moveTo(-.04,-.026);shape.lineTo(.215,-.026);
      shape.quadraticCurveTo(.17,.025,.089,.025);shape.lineTo(-.04,.025);
      const steel=canvasTexture(256,64,(g,w,h)=>{
        const grad=g.createLinearGradient(0,0,0,h);
        ['#ccd0c4','#69696b','#636978','#cccbbc','#e3e6ee'].forEach((col,i)=>grad.addColorStop(i/4,col));
        g.fillStyle=grad;g.fillRect(0,0,w,h);
        if(stained)for(let i=0;i<160;i++){
          g.fillStyle=i%3?'#671f1485':'#4813116f';
          g.fillRect(R()*175,9+R()*20,4+R()*65,1+R()*4);
        }
      });
      const blade=add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:false}),lam(0xffffff,{map:steel})),0,0,0,knife);
      const uv=blade.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+.04)/.255,(uv.getY(i)+.026)/.051);
      blade.rotation.x=-Math.PI/2;
      return knife;
    }
    const tykeTools=new THREE.Group();
    const knife=makeKnife(false);knife.rotation.x=.23;knife.position.set(-.043,.573,.254);tykeTools.add(knife);
    const whetstone=add(new THREE.Mesh(new THREE.BoxGeometry(.046,.036,.16),lam(0x545457)),0,0,0,tykeTools);
    whetstone.rotation.y=.28;
    function sharpen(u){
      whetstone.position.set(.103-.086*u,.601,.254+.045*u);
    }
    // Silverkalken behövs på vakan och vid gryningen. Den byggs en gång.
    let silver,cup;
    function chalice(){
      if(cup)return cup;
      const sheen=canvasTexture(512,128,(g,w,h)=>{
        const light=g.createLinearGradient(0,0,w,0);
        ['#72747c','#fff0c8','#6b6365','#313645','#b9beca','#ffffea','#8d909e',
          '#383442','#c1cbd4','#fffff7','#49404a','#938475','#ffffff','#72747c']
          .forEach((col,i,a)=>light.addColorStop(i/(a.length-1),col));
        g.fillStyle=light;g.fillRect(0,0,w,h);
        speckle(g,w,h,['#f5f2d52a','#13162420'],5000,2,R);
      });
      silver=new THREE.MeshPhongMaterial({map:sheen,shininess:38,specular:0xfff0cf,side:THREE.DoubleSide});
      const profile=[[0,0],[.083,0],[.081,.013],[.031,.037],[.02,.08],[.032,.094],[.019,.11],
        [.018,.14],[.067,.16],[.09,.205],[.102,.267],[.097,.267],[.083,.208],[.063,.17],[0,.148]];
      cup=add(new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),28),silver),0,.5,0,altar);
      cup.name='Silverkalken';
      for(const y of [.021,.249])add(new THREE.Mesh(new THREE.TorusGeometry(y>.2?.099:.061,.004,6,28),bronze),
        0,y,0,cup).rotation.x=Math.PI/2;
      return cup;
    }
    // Akt 2. Föremålen byggs först vid gryningen.
    function morningProps(canvas){
      const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;
      document.fonts.ready.then(()=>{texture.needsUpdate=true});
      const staff=add(new THREE.Group(),-L/2-.167,1.31,-.86,church);
      staff.name='Budkaveln';
      staff.rotation.set(0,-Math.PI/2,.27,'YXZ');
      add(new THREE.Mesh(new THREE.BoxGeometry(.78,.15,.062),beam),0,0,0,staff);
      add(new THREE.Mesh(new THREE.PlaneGeometry(.78,.15),lam(0xffffff,{map:texture})),0,0,.033,staff);

      altar.material=wood;chalice();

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
      add(new THREE.Mesh(new THREE.CylinderGeometry(.28,.31,.43,12),[trunkWood,cutEnd,cutEnd]),0,.21,0,block);
      add(new THREE.Mesh(new THREE.BoxGeometry(.74,.04,.39),lam(0xffffff,{map:board})),0,.45,0,block);
      const knife=add(makeKnife(true),0,.49,0,block);knife.rotation.y=.27;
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
      g.save();g.translate(64,32);g.scale(1,.5);g.translate(-64,-32);g.fillStyle=gr;g.fillRect(0,-32,128,128);g.restore();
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

    }
    return {group,shaft,height,groundAt,walkable,tykeTools,sharpen,colliders,circles,spots,morningProps,chalice,church,bell:bellPivot,bellRope:rope,boat,water,waterMat,
      reeds,candles,update,uniforms,hull,SHORE};
  }
  return {build,height,random,canvasTexture};
})();
