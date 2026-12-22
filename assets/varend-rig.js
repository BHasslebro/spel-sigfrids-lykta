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

  // Lös axel och armbåge mot en handledspunkt, med armbågen utåt och nedåt.
  function armReach(arm,elbow,hand,side){
    const Q=THREE.Quaternion;
    const shoulder=new V(),mid=new V(),end=new V(),pole=new V(),axis=new V();
    const from=new V(),to=new V(),delta=new Q(),parent=new Q();
    const a=arm.getWorldPosition(shoulder).distanceTo(elbow.getWorldPosition(mid));
    const b=mid.distanceTo(hand.getWorldPosition(end));
    function aim(bone,at,child,want){
      delta.setFromUnitVectors(from.subVectors(child,at).normalize(),to.subVectors(want,at).normalize());
      bone.parent.getWorldQuaternion(parent);
      bone.quaternion.premultiply(parent).premultiply(delta).premultiply(parent.invert());
    }
    return (target,rotation)=>{
      arm.getWorldPosition(shoulder);
      const d=THREE.MathUtils.clamp(axis.subVectors(target,shoulder).length(),.01,a+b-.0001);
      const along=(a*a+d*d-b*b)/(2*d);
      axis.normalize();
      pole.set(side*.68,-1,.3).applyQuaternion(rotation).addScaledVector(axis,-pole.dot(axis)).normalize();
      mid.copy(shoulder).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
      aim(arm,shoulder,elbow.getWorldPosition(end),mid);
      aim(elbow,mid,hand.getWorldPosition(end),target);
    };
  }
  // Årorna vrids kring årtullarna. Fingrarna ligger kvar runt skaftet.
  function rowingArm(find,joint,side){
    const name=side>0?'Right':'Left',arm=find(name+'Arm'),elbow=find(name+'ForeArm'),hand=find(name+'Hand');
    const Q=THREE.Quaternion,rest=hand.getWorldQuaternion(new Q()),relaxed=hand.quaternion.clone();
    const fingers=['Index','Middle','Ring','Pinky'].flatMap(f=>
      [1,2,3].map(i=>name+'Hand'+f+i).filter(find).map(joint));
    const grip=find(name+'HandMiddle1').getWorldPosition(new V())
      .lerp(find(name+'HandRing1').getWorldPosition(new V()),.5).add(new V(side*.009,-.023,0));
    hand.worldToLocal(grip);
    const target=new V(),mid=new V(),axis=new V(),parent=new Q(),orientation=new Q();
    const reach=armReach(arm,elbow,hand,side);
    return (oar,boat)=>{
      if(!boat){
        hand.quaternion.copy(relaxed);
        fingers.forEach(curl=>curl(0,0,side*.16));
        return;
      }
      orientation.setFromAxisAngle(axis.set(0,1,0),Math.PI+side*Math.PI/2).premultiply(boat.quaternion).multiply(rest);
      mid.copy(grip).multiply(hand.getWorldScale(axis)).applyQuaternion(orientation);
      oar.localToWorld(target.set(-side*.537,0,0)).sub(mid);
      reach(target,boat.quaternion);
      hand.quaternion.copy(elbow.getWorldQuaternion(parent).invert()).multiply(orientation);
      fingers.forEach((curl,i)=>curl(0,0,side*(i%3===0?1.18:.91)));
    };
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

    const state={speed:0,stepOver:0,talk:0,look:0,lookUp:0,lantern:false,lift:false,reach:0,pose:'stand',gesture:0,row:0,cup:0,heft:0};
    let lift=0,phase=0,blend=0,sit=opts.startsRowing?1:0,row=sit,kneel=0,t0=Math.random()*10,lastVoice=0;
    const arms=opts.rower?[-1,1].map(side=>rowingArm(find,joint,side)):null;
    // Vid omspelning och överhopp finns ingen tid för övergången mellan två poser.
    function snapPose(pose){
      state.pose=pose;row=pose==='row'?1:0;sit=pose==='sit'?1:row;blend=0;
    }
    function holdOars(boat){
      arms.forEach((pose,i)=>pose(boat?.userData.oars[i],boat));
    }
    const wrist=opts.carrier&&joint('RightHand');
    const fingers=opts.carrier&&['Index','Middle','Ring','Pinky'].flatMap(f=>
      [1,2,3].map(i=>'RightHand'+f+i).filter(find).map(joint));
    const thumb=opts.carrier&&joint('RightHandThumb2');
    // Mät greppunkten från knogarna i viloposen. Den följer handleden, även när armen vrids.
    const grip=new V();
    if(opts.carrier){
      find('RightHandMiddle1').getWorldPosition(grip);
      grip.lerp(find('RightHandRing1').getWorldPosition(new V()),.5);
      grip.add(new V(.009,-.022,0));
      hand.worldToLocal(grip);
    }
    function update(dt,t){
      const sp=state.speed;
      phase+=dt*(sp>.05?Math.min(sp,6)*2.15+1.2:0);
      state.foot=Math.floor(phase/Math.PI+.5);// ökar med ett vid varje isättning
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
      const legL=-amp*s-.96*state.stepOver,legR=amp*s+.36*state.stepOver;
      const kneeL=blend*(1-sit)*(.15+.75*Math.max(0,c2)*(.6+.5*run)),kneeR=blend*(1-sit)*(.15+.75*Math.max(0,-c2)*(.6+.5*run));
      J.LeftUpLeg?.(legL-1.5*sit-.24*row-.9*kneel,0,.04*sit);J.RightUpLeg?.(legR-1.5*sit-.24*row-.2*kneel,0,-.04*sit);
      J.LeftLeg?.(kneeL+.95*state.stepOver+1.5*sit+.24*row+1.9*kneel);J.RightLeg?.(kneeR+.63*state.stepOver+1.5*sit+.24*row+1.4*kneel);
      J.LeftFoot?.(-.3*sit+.4*kneel);J.RightFoot?.(-.3*sit);
      // Höften sjunker när man sätter sig och gungar i takt med stegen.
      hips.position.copy(hipsRest);
      const bob=blend*(1-sit)*(.012+.02*run)*Math.abs(c2);
      hips.position.y=hipsRest.y-(sit*.36+kneel*.42-bob)*unit;
      hips.position.z=hipsRest.z-sit*.05*unit;
      // Rygg, huvud och blick
      const lean=.06*run*blend+(state.sharpening?.31:.05)*sit+row*(.25-.46*state.row)+kneel*.12;
      J.Spine?.(lean*.5+breath,0,0);J.Spine1?.(lean*.4+state.gesture*.05,amp*.12*s,0);
      J.Neck?.(-lean*.3+.04*lastVoice,state.look*.4,0);
      J.Head?.(.05*Math.sin(t*1.3+t0)*.3+.06*lastVoice*Math.sin(t*9)-state.lookUp-lean*.2,state.look*.6,.02*Math.sin(t*.7+t0));
      // Armar
      const swing=amp*.9;
      const rowArm=-.32*row;
      const leftX=swing*s*(1-row)+rowArm,rightX=-swing*s*(1-row)+rowArm;
      const restHand=state.lantern?sit:0;
      const left=state.gesture,right=state.reach||0;
      J.LeftArm?.(leftX-(state.sharpening?.04:.96)*left-.36*restHand,0,-1.36+.06*Math.abs(s)*blend+.25*row+.5*left);
      J.LeftForeArm?.(0,-.25-.4*run*blend-.92*row-(state.sharpening?.9:.46)*left-.79*restHand,0);
      if(state.lantern){
        lift=THREE.MathUtils.clamp(lift+(state.lift?1:-1)*dt*1.65,0,1);
        const up=S(lift,0,1),step=blend*s*(1-.65*up);
        J.RightArm(-.32-.97*up-.13*step-.39*sit,0,1.06+.02*up-.49*sit);
        J.RightForeArm(0,1.13-.08*up+.035*Math.sin(t*1.7),0);
        wrist(1.37,-.13,-.07-.52*up);
        fingers.forEach((curl,i)=>curl(0,0,i%3===0?1.26:1.04));
        thumb(0,-.45,.16);
      }else{
        // cup: handen håller ett skaft framför kroppen. heft: väg det upp och ner.
        const cup=state.cup;
        J.RightArm?.(rightX-.98*right-(.3+.05*state.heft)*cup,0,1.36-.06*Math.abs(s)*blend-.25*row-.42*right-.06*cup);
        J.RightForeArm?.(0,.25+.4*run*blend+.92*row+.5*right+(1.12+.1*state.heft)*cup,0);
        if(wrist){
          fingers.forEach((curl,i)=>curl(0,0,.14+(i%3===0?1.05:.86)*cup));
          thumb(0,-.4*cup,.12*cup);
        }
      }
      if(skin.morphTargetInfluences)skin.morphTargetInfluences[0]=lastVoice;
    }
    // Tykes äldre modell saknar fingerleder. Styr handlederna mot skaftet och brynet.
    const wrists=opts.sharpener&&[-1,1].map(side=>{
      const name=side<0?'Right':'Left',wrist=find(name+'Hand'),elbow=find(name+'ForeArm');
      const reach=armReach(find(name+'Arm'),elbow,wrist,side);
      const relaxed=wrist.quaternion.clone();
      const rest=wrist.getWorldQuaternion(new THREE.Quaternion()),target=new V(),rot=new THREE.Quaternion();
      const direction=new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),-side*1.86).multiply(rest);
      return u=>{
        if(u===null){wrist.quaternion.copy(relaxed);return}
        if(side<0)target.set(-.19,.624,.153);
        else target.set(.154-.086*u,.67,.155+.045*u);
        reach(root.localToWorld(target),root.quaternion);
        wrist.quaternion.copy(elbow.getWorldQuaternion(rot).invert()).multiply(root.quaternion).multiply(direction);
      };
    });
    function sharpen(u){wrists.forEach(move=>move(u))}
    function handPoint(target=new V()){return target.copy(grip).applyMatrix4(hand.matrixWorld)}
    return {root,model,skin,state,update,snapPose,sharpen,holdOars,handPoint,head,hand,leftHand,find};
  }

  // Dämpad pendel kring bygeln. Filtrera handens fart så att små steg och
  // snabba vändningar inte rycker i lågan. Nollställ vid scenbyten.
  function lanternSwing(lamp){
    const prev=new V(),velocity=new V(),delta=new V(),angle=new V(),spin=new V();
    const length=lamp.scale.y*lamp.userData.gripY;
    let first=true;
    return (hand,yaw,dt)=>{
      delta.subVectors(hand,prev);prev.copy(hand);
      if(first||delta.lengthSq()>1){
        velocity.setScalar(0);angle.setScalar(0);spin.setScalar(0);first=false;
      }else if(dt>0){
        delta.divideScalar(dt).clampLength(0,3).sub(velocity).multiplyScalar(1-Math.exp(-9*dt));
        velocity.add(delta);
        spin.x-=delta.z*.85;spin.z+=delta.x*.85;
        spin.addScaledVector(angle,-32*dt).multiplyScalar(Math.exp(-4.2*dt));
        angle.addScaledVector(spin,dt).clampLength(0,.29);
      }
      lamp.rotation.set(angle.x,yaw,angle.z,'XZY');
      lamp.position.set(0,-length,0).applyQuaternion(lamp.quaternion).add(hand);
    };
  }
  return {load,actor,recolor,robe,lanternSwing};
})();
