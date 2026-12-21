/* Figurerna i Östrabo. Modellerna är Mixamo-riggade utan animationer, så alla rörelser räknas fram här.
   Leden vrids i modellens axlar: figuren tittar mot +z och vänster arm pekar mot +x i T-posen. */
const Rig=(()=>{
  const V=THREE.Vector3,S=THREE.MathUtils.smoothstep;
  const loader=new THREE.GLTFLoader();
  function load(name){
    return new Promise((resolve,reject)=>{
      const b64=window.SIGFRID_MODELS?.[name];
      if(!b64)return reject(Error('Modellen saknas: '+name));
      const bin=atob(b64),buf=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
      loader.parse(buf.buffer,'',g=>resolve(g.scene),reject);
    });
  }
  // Byt färg på kläder i texturen: allt inom ett nyansintervall får en ny ton men behåller skuggor och mönster.
  function recolor(skin,rules){
    const map=skin.material.map;
    if(!map?.image||!rules.length)return;
    const img=map.image,c=document.createElement('canvas');
    c.width=img.width;c.height=img.height;
    const g=c.getContext('2d');g.drawImage(img,0,0);
    const data=g.getImageData(0,0,c.width,c.height),px=data.data;
    const col=new THREE.Color(),hsl={h:0,s:0,l:0},target={h:0,s:0,l:0};
    const parsed=rules.map(r=>({...r,to:new THREE.Color(r.to).getHSL({h:0,s:0,l:0})}));
    for(let i=0;i<px.length;i+=4){
      col.setRGB(px[i]/255,px[i+1]/255,px[i+2]/255).getHSL(hsl);
      for(const r of parsed){
        const dh=Math.min(Math.abs(hsl.h-r.hue),1-Math.abs(hsl.h-r.hue));
        if(dh>r.range||hsl.s<r.minS||hsl.l<(r.minL??0)||hsl.l>(r.maxL??1))continue;
        Object.assign(target,r.to);
        const l=THREE.MathUtils.clamp(r.to.l+(hsl.l-r.mid)*(r.contrast??1),0,1);
        col.setHSL(target.h,r.to.s*(r.keepS?hsl.s/r.keepS:1),l);
        px[i]=col.r*255;px[i+1]=col.g*255;px[i+2]=col.b*255;
        break;
      }
    }
    g.putImageData(data,0,0);
    const tex=new THREE.CanvasTexture(c);
    tex.flipY=map.flipY;tex.encoding=map.encoding;tex.wrapS=map.wrapS;tex.wrapT=map.wrapT;
    skin.material=skin.material.clone();skin.material.map=tex;skin.material.needsUpdate=true;
  }

  // En klocklik kjol eller kåpa som hänger från höften.
  function robe(color,{waist=.17,hem=.36,length=.98,top=0}={}){
    const pts=[];
    for(let i=0;i<=10;i++){const u=i/10;pts.push(new THREE.Vector2(waist+(hem-waist)*Math.pow(u,1.35)+.012*Math.sin(u*9),-u*length+top))}
    const geo=new THREE.LatheGeometry(pts,28);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){const a=Math.atan2(pos.getZ(i),pos.getX(i)),y=-pos.getY(i);pos.setX(i,pos.getX(i)*(1+.035*Math.sin(a*9)*y));pos.setZ(i,pos.getZ(i)*(1+.035*Math.sin(a*9)*y))}
    geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide}));
    m.castShadow=true;return m;
  }

  /* opts: height i meter, rest = modellens höjd i T-pose, mouth = munnens höjd i modellens enheter,
     face = käkens skala mot Tykes modell (1 för modeller som är ungefär en enhet höga),
     recolor = färgregler, robe = {color,...} fäst vid höften, scarf = färg på huvudduk. */
  function actor(model,opts){
    const root=new THREE.Group();root.name=opts.name||'Figur';
    const skin=model.getObjectByProperty('isSkinnedMesh',true);
    model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}});
    if(opts.recolor)recolor(skin,opts.recolor);
    const scale=opts.height/opts.rest;
    model.scale.setScalar(scale);
    root.add(model);
    const {find,joint}=mixamoJoints(model,skin);
    const J={};
    for(const n of ['Hips','Spine','Spine1','Spine2','Neck','Head','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftShoulder','RightShoulder'])
      if(find(n))J[n]=joint(n);
    const hips=find('Hips'),hipsRest=hips.position.clone();
    const hand=find('RightHand'),leftHand=find('LeftHand'),head=find('Head');
    model.updateMatrixWorld(true);
    const unit=1/hips.parent.getWorldScale(new V()).y;
    // Käke som följer talets styrka, samma metod som för figurerna i kapitel 1.
    if(opts.mouth){
      const geo=skin.geometry,verts=geo.attributes.position,jaw=new THREE.BufferAttribute(new Float32Array(verts.count*3),3);
      const m=opts.mouth,k=opts.face??1,bell=x=>Math.exp(-x*x);
      for(let i=0;i<verts.count;i++){
        const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
        if(z>(opts.mouthZ??.03)&&Math.abs(x)<.05*k&&y>m-.045*k&&y<m+.006*k)
          jaw.setY(i,-.006*k*bell(x/(.024*k))*S(m+.006*k-y,0,.02*k));
      }
      geo.morphTargetsRelative=true;geo.morphAttributes.position=[jaw];skin.updateMorphTargets();
    }
    // Fäst ett föremål vid ett ben med en förskjutning i meter, upprätt i viloläget.
    function attach(bone,obj,offset=new V()){
      const inv=bone.getWorldQuaternion(new THREE.Quaternion()).invert(),k=1/bone.getWorldScale(new V()).y;
      obj.quaternion.premultiply(inv);
      obj.position.copy(offset).applyQuaternion(inv).multiplyScalar(k);
      obj.scale.multiplyScalar(k);
      bone.add(obj);return obj;
    }
    if(opts.robe){
      const r=attach(hips,robe(opts.robe.color,opts.robe),new V(0,opts.robe.offset??.02,0));
      root.userData.robe=r;
    }
    if(opts.scarf){
      const mat=new THREE.MeshLambertMaterial({color:opts.scarf,side:THREE.DoubleSide});
      const cap=new THREE.Mesh(new THREE.SphereGeometry(.118,18,10,0,Math.PI*2,0,Math.PI*.55),mat);
      cap.scale.set(1,1.05,1.12);cap.rotation.x=-.25;cap.castShadow=true;
      attach(head,cap,new V(0,opts.scarfY??.09,-.012));
      const tail=new THREE.Mesh(new THREE.ConeGeometry(.07,.2,8,1,true),mat);tail.rotation.x=.4;
      attach(head,tail,new V(0,-.02,-.11));
    }
    if(opts.extra)opts.extra({root,model,find,scale,attach});

    const state={speed:0,talk:0,look:0,lookUp:0,lantern:false,pose:'stand',gesture:0,row:0};
    let phase=0,blend=0,sit=0,row=0,kneel=0,t0=Math.random()*10,lastVoice=0;
    const tmp=new V();
    function update(dt,t){
      const sp=state.speed;
      phase+=dt*(sp>.05?Math.min(sp,6)*2.15+1.2:0);
      blend+=((sp>.1?1:0)-blend)*Math.min(1,dt*6);
      sit+=(((state.pose==='sit'||state.pose==='row')?1:0)-sit)*Math.min(1,dt*4);
      kneel+=((state.pose==='kneel'?1:0)-kneel)*Math.min(1,dt*3);
      row+=((state.pose==='row'?1:0)-row)*Math.min(1,dt*4);
      const run=S(sp,2.6,4.6),amp=(.42+.2*run)*blend*(1-sit);
      const s=Math.sin(phase),c2=Math.cos(phase);
      const breath=.012*Math.sin((t+t0)*2.4);
      const voice=state.talk;
      lastVoice+=(voice-lastVoice)*Math.min(1,dt*14);
      // Ben
      const legL=-amp*s,legR=amp*s;
      const kneeL=blend*(1-sit)*(.15+.75*Math.max(0,c2)*(.6+.5*run)),kneeR=blend*(1-sit)*(.15+.75*Math.max(0,-c2)*(.6+.5*run));
      J.LeftUpLeg?.(legL-1.5*sit-.9*kneel,0,.04*sit);J.RightUpLeg?.(legR-1.5*sit-.2*kneel,0,-.04*sit);
      J.LeftLeg?.(kneeL+1.5*sit+1.9*kneel);J.RightLeg?.(kneeR+1.5*sit+1.4*kneel);
      J.LeftFoot?.(-.3*sit+.4*kneel);J.RightFoot?.(-.3*sit);
      // Höften sjunker när man sätter sig och gungar i takt med stegen.
      hips.position.copy(hipsRest);
      const bob=blend*(1-sit)*(.012+.02*run)*Math.abs(c2);
      hips.position.y=hipsRest.y-(sit*.36+kneel*.42-bob)*unit;
      hips.position.z=hipsRest.z-sit*.05*unit;
      // Rygg, huvud och blick
      const lean=.06*run*blend+.05*sit+row*.25*Math.sin(state.row)+kneel*.12;
      J.Spine?.(lean*.5+breath,0,0);J.Spine1?.(lean*.4+state.gesture*.05,amp*.12*s,0);
      J.Neck?.(-lean*.3+.04*lastVoice,state.look*.4,0);
      J.Head?.(.05*Math.sin(t*1.3+t0)*.3+.06*lastVoice*Math.sin(t*9)-state.lookUp-lean*.2,state.look*.6,.02*Math.sin(t*.7+t0));
      // Armar
      const swing=amp*.9;
      const rowArm=row?(-.9-.55*Math.cos(state.row))*row:0;
      const leftX=swing*s*(1-row)+rowArm,rightX=-swing*s*(1-row)+rowArm;
      J.LeftArm?.(leftX-.04*state.gesture,0,-1.36+.06*Math.abs(s)*blend+.25*row+.5*state.gesture);
      J.LeftForeArm?.(0,-.25-.4*run*blend-1.0*row*(.5+.5*Math.cos(state.row))-.9*state.gesture,0);
      if(state.lantern){
        J.RightArm?.(-.34-.08*s*blend,0,1.24);
        J.RightForeArm?.(0,1.0+.06*Math.sin(t*1.7),0);
      }else{
        J.RightArm?.(rightX,0,1.36-.06*Math.abs(s)*blend-.25*row);
        J.RightForeArm?.(0,.25+.4*run*blend+1.0*row*(.5+.5*Math.cos(state.row)),0);
      }
      if(skin.morphTargetInfluences)skin.morphTargetInfluences[0]=lastVoice;
    }
    function handPoint(target=tmp){hand.getWorldPosition(target);return target}
    return {root,model,skin,state,update,handPoint,head,hand,leftHand,find};
  }

  // Lyktan hänger fritt i handen och pendlar när man går.
  function lanternSwing(lamp){
    const vel=new V(),prev=new V(),ang=new V();
    let first=true;
    return (hand,dt)=>{
      if(first){prev.copy(hand);first=false}
      vel.subVectors(hand,prev).divideScalar(Math.max(dt,1e-3));prev.copy(hand);
      ang.x+=(-vel.z*.03-ang.x*9)*Math.min(dt*5,1);
      ang.z+=(vel.x*.03-ang.z*9)*Math.min(dt*5,1);
      lamp.position.copy(hand);lamp.position.y-=.02;
      lamp.rotation.set(THREE.MathUtils.clamp(ang.x,-.5,.5),lamp.rotation.y,THREE.MathUtils.clamp(ang.z,-.5,.5));
    };
  }
  return {load,actor,recolor,robe,lanternSwing};
})();
