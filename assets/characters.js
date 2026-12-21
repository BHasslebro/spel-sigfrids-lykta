/* Detaljer för huvudpersonerna. Modellen från Blender har ledpunkter i meter. */
const Characters=(()=>{
  const V=THREE.Vector3;
  const skinMaterial=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const orb=new THREE.SphereGeometry(1,14,10),cube=new THREE.BoxGeometry();
  // En gemensam geometri per rörlig del, även för tygveck, stickningar och ansiktsdrag.
  function batch(parent,name) {
    const positions=[],indices=[],normals=[],colors=[];
    function add(geo,color,x=0,y=0,z=0,w=1,h=1,d=1,tilt=0,yaw=0) {
      const offset=positions.length/3, tint=new THREE.Color(color);
      const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,yaw,tilt));
      const v=new V(),a=geo.attributes;
      for(let i=0;i<a.position.count;i++){
        v.fromBufferAttribute(a.position,i);
        v.set(v.x*w,v.y*h,v.z*d).applyQuaternion(q);
        positions.push(x+v.x,y+v.y,z+v.z);
        v.fromBufferAttribute(a.normal,i);
        v.set(v.x/w,v.y/h,v.z/d).normalize().applyQuaternion(q);
        normals.push(v.x,v.y,v.z);
        colors.push(tint.r,tint.g,tint.b);
      }
      if(geo.index)for(const i of geo.index.array)indices.push(offset+i);
      else for(let i=0;i<a.position.count;i++)indices.push(offset+i);
    }
    function seam(color,r,...points){
      const path=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
      add(new THREE.TubeGeometry(path,points.length*3,r,6),color);
    }
    function panel(color,...points){
      const geo=new THREE.BufferGeometry().setFromPoints(points.map(p=>new V(...p)));
      const faces=[];
      for(let i=1;i<points.length-1;i++)faces.push(0,i,i+1);
      geo.setIndex(faces);geo.computeVertexNormals();add(geo,color);
    }
    function finish(){
      const geo=new THREE.BufferGeometry();
      for(const [key,data] of Object.entries({position:positions,normal:normals,color:colors})){
        geo.setAttribute(key,new THREE.Float32BufferAttribute(data,3));
      }
      geo.setIndex(indices);
      const mesh=new THREE.Mesh(geo,skinMaterial);
      mesh.name=name;mesh.receiveShadow=true;parent.add(mesh);
      return mesh;
    }
    return {add,seam,panel,finish,oval:(...args)=>add(orb,...args),box:(...args)=>add(cube,...args)};
  }

  function build(actor,role){
    const u=actor.userData,p=u.body,part=name=>p.getObjectByName(name);
    const head=part('huvud'),hero=role==='hero',architect=role==='arch',keeper=role==='vakt';
    const skin=role==='elsa'?0xedb38c:hero?0xf3bd92:architect?0xe5ad83:keeper?0xdda17c:0xc9865f;
    const hair=hero?0x542619:keeper?0x9d8d79:architect?0x493027:0x442721;
    const brow=keeper?0x716153:hair;
    for(const id of ['ansikte','nasa','mun','ora-1','ora1','oga-1','oga1','bryn-1','bryn1','har_kort']){
      const original=part(id);if(original)original.visible=false;
    }
    const skull=batch(head,'ansiktsform');
    // Käke, kinder och panna. Käkens form varierar mellan personerna.
    const rows=[
      [.038,.022,.026,.057],[.048,.052,.059,.037],[.077,keeper?.095:.078,.092,.017],
      [.118,.106,.113,.002],[.151,.115,.121,0],[.179,.116,.118,-.002],
      [.205,.116,.124,-.004],[.241,.109,.117,-.006],[.279,.088,.089,-.007],
      [.304,.048,.052,-.007],[.309,.001,.001,0]
    ];
    const pts=[],faces=[],segments=32;
    rows.forEach(([y,width,depth,shift],i)=>{
      for(let j=0;j<segments;j++){
        const a=j*Math.PI*2/segments,m=i*segments+j,n=i*segments+(j+1)%segments;
        pts.push(new V(Math.sin(a)*width,y,Math.cos(a)*depth+shift));
        if(i)faces.push(m-segments,n-segments,m,m,n-segments,n);
      }
    });
    const form=new THREE.BufferGeometry().setFromPoints(pts);
    form.setIndex(faces);form.computeVertexNormals();
    skull.add(form,skin);
    skull.oval(skin,0,.151,.117,.013,.033,.014);
    skull.oval(hero?0xe6a078:0xd08b67,0,.134,.128,keeper?.022:.017,.014,.017);
    const eyes=batch(head,'ögon'),brows=batch(head,'ögonbryn');
    for(const s of [-1,1]){
      skull.oval(skin,s*.113,.145,-.004,.019,.032,.019,-s*.2);
      skull.oval(0xc17a5b,s*.121,.145,.009,.009,.017,.007);
      skull.oval(hair,s*.106,.204,-.018,.022,.058,.068,s*.13);
      skull.oval(hair,s*.104,.175,.038,.011,.034,.023,s*.06);
      skull.oval(0x9e5e46,s*.011,.128,.139,.004,.002,.003);
      const x=s*.047;
      eyes.oval(0x452a24,x,.002,.109,.023,.013,.008,0,s*.36);
      eyes.oval(0xffefd7,x,-.0005,.11,.022,.011,.008,0,s*.36);
      eyes.oval(hero?0x33564b:architect?0x344256:0x593725,x-s*.002,0,.117,.0105,.011,.004,0,s*.36);
      eyes.oval(0x231914,x-s*.002,0,.120,.006,.008,.003);
      eyes.oval(0xfff6df,x-.004,.004,.123,.0027,.0027,.002);
      brows.seam(brow,keeper?.006:.005,[s*.022,.002,.120],[s*.046,.008,.113],[s*.073,.002,.094]);
      if(architect){
        const metal=0x493126;
        skull.add(new THREE.TorusGeometry(.034,.0028,7,32),metal,x,.172,.134);
        skull.seam(metal,.0025,[s*.081,.176,.134],[s*.112,.178,.081],[s*.124,.17,-.004]);
      }
      if(keeper||role==='murare'){
        skull.oval(keeper?0xa29580:hair,s*.023,.113,.116,.031,.013,.015,-s*.31,s*.18);
      }
      if(hero)for(let i=0;i<4;i++){
        const a=.048+i*.009;
        skull.oval(0xb87550,s*a,.143+Math.sin(i*2)*.005,.122*Math.sqrt(1-(a/.115)**2),.0025,.002,.002);
      }
    }
    skull.oval(hair,0,.193,-.061,.124,.125,.095);
    skull.oval(hair,0,.267,.004,.122,.058,.129);
    if(hero){
      for(let i=0;i<14;i++){
        const a=i*2.4,r=i<9?.094:.046;
        skull.oval(i%3===0?0x72371e:hair,Math.sin(a)*r,.289-r*.55,.077*Math.cos(a)-.024,.049,.073,.058,.65+Math.cos(i)*.45);
      }
      for(let i=-2;i<=2;i++)skull.oval(i%2?0x632b18:0x74391c,i*.036,.272+i*.008,.093-.006*i*i,.036,.062,.032,-.86);
    }else if(role==='elsa'){
      skull.oval(hair,0,.24,-.157,.081,.078,.073);
      for(let i=0;i<6;i++)skull.oval(hair,-.09+i*.031,.268+i*.004,.088,.036,.042,.039,-.62);
      for(const s of [-1,1]){
        skull.oval(0xffe6a3,.119*s,.115,.008,.012,.014,.012);
        skull.oval(hair,s*.113,.212,-.002,.016,.063,.071);
      }
    }else if(architect){
      skull.seam(0x654431,.003,[-.014,.175,.133],[0,.18,.137],[.014,.175,.133]);
      skull.add(new THREE.CylinderGeometry(.123,.127,.032,32),0x6a4635,0,.29,0,1,1,1.12);
      skull.box(0xb89757,.109,.291,.062,.018,.02,.025);
    }else{
      skull.oval(keeper?0x414739:0xe2d7bd,0,.275,-.012,.144,.056,.153);
      skull.oval(0x6a5842,0,.33,-.006,.013,.006,.013);
    }
    const lips=batch(head,'munrörelse');
    lips.oval(0x672e29,0,0,.113,.029,.0033,.006);
    lips.oval(0xc8846b,0,-.004,.111,.021,.0027,.004);
    skull.finish().castShadow=true;
    const eye=eyes.finish(),eyebrow=brows.finish(),mouth=lips.finish();
    eye.position.y=.173;eyebrow.position.y=.197;mouth.position.y=.095;
    const width=keeper?1.09:hero?1.06:architect?.97:1.04;
    head.scale.set(width,hero?1.04:1,width);
    clothes(p,part,role);
    u.rig={head,eye,eyebrow,mouth,role,phase:actor.id*.71,gesture:0};
  }

  function clothes(p,part,role){
    const hero=role==='hero',architect=role==='arch',keeper=role==='vakt';
    const cloth=batch(part('kropp'),'sömnad');
    const shade=hero?0xc57922:architect?0x263344:keeper?0x263128:0x76604a;
    const fabric=hero?0xf3b24d:architect?0x526174:keeper?0x44503a:0x9c8060;
    for(const s of [-1,1]){
      if(role==='elsa'){
        cloth.panel(0xffe3b2,[s*.002,1.39,.161],[s*.088,1.345,.134],[s*.125,1.46,.107],[s*.044,1.5,.098]);
        for(let i=0;i<4;i++)cloth.oval(0xeecc85,.019*s,1.34-i*.103,.135,.009,.009,.007);
      }else if(architect||keeper){
        cloth.panel(fabric,[s*.012,1.16,.135],[s*.134,1.389,.117],[s*.103,1.407,.127],[s*.146,1.45,.104],[s*.078,1.498,.114]);
        cloth.seam(shade,.0034,[s*.013,1.16,.135],[s*.132,1.387,.116],[s*.106,1.41,.125]);
        cloth.box(fabric,s*.117,1.046,.101,.116,.027,.014,0,s*.38);
      }else if(hero){
        cloth.panel(0xffc867,[s*.024,1.456,.141],[s*.086,1.398,.128],[s*.106,1.493,.094],[s*.054,1.52,.083]);
        cloth.seam(shade,.003,[s*.004,1.418,-.134],[s*.095,1.412,-.122],[s*.174,1.4,-.085]);
        cloth.seam(shade,.0025,[s*.101,1.29,-.111],[s*.084,1.15,-.106],[s*.104,.921,-.093]);
        cloth.box(0xac6124,s*.096,.933,-.096,.017,.058,.018,0,-s*.45);
      }else{
        cloth.seam(0x77523c,.021,[s*.135,1.28,.144],[s*.144,1.45,.108],[s*.139,1.5,-.025],[s*.06,1.13,-.126]);
        cloth.oval(0xd8b46b,s*.135,1.284,.166,.011,.011,.006);
      }
      const arm=part(s>0?'arm_v':'arm_h');
      const sleeve=batch(arm,'ärmveck');
      sleeve.oval(part('jacka').material.color,s*.009,-.022,0,.069,.077,.075);
      for(let i=0;i<2;i++)sleeve.oval(i?fabric:shade,s*.031,-.252-i*.028,0,.059,.017,.061,.16*s);
      sleeve.finish();
      const wrist=batch(part(s>0?'armb_v':'armb_h'),'handled');
      wrist.oval(part('arm_v_hand').material.color,.024*s,-.289,0,.033,.066,.037);
      if(hero&&s<0){
        wrist.add(new THREE.CylinderGeometry(.043,.043,.027,16),0x523020,-.022,-.232,0);
        wrist.oval(0xc29d52,-.06,-.232,0,.01,.024,.024);
        wrist.oval(0xffebcb,-.066,-.232,0,.006,.02,.02);
      }
      wrist.finish();
      const leg=batch(part(s>0?'kna_v':'kna_h'),'skosula');
      leg.oval(0x271c19,0,-.428,.045,.059,.016,.126);
      leg.add(new THREE.CylinderGeometry(.074,.076,.035,16),0x1e2836,0,-.35,0);
      leg.finish();
    }
    if(hero){
      cloth.add(new THREE.CylinderGeometry(.091,.118,.053,24),fabric,0,1.505,0,1,1,.95);
      cloth.box(0xdeae54,0,.887,.139,.06,.044,.014);
      const satchel=batch(p.userData.bag,'sadelstygn');
      for(let i=0;i<21;i++)satchel.box(0xefbd75,-.154+i*.0154,.006,-.083,.009,.003,.002);
      for(const s of [-1,1])satchel.oval(0xf5c873,.106*s,.079,-.096,.006,.006,.003);
      satchel.finish();
    }else if(architect){
      cloth.box(0xe4c992,.117,1.326,.106,.068,.032,.014,.11,.39);
      cloth.box(0x415065,.117,1.304,.106,.093,.027,.022,0,.39);
      cloth.box(0xe0b874,0,1.296,.151,.046,.008,.01);
    }else if(keeper){
      for(let i=0;i<3;i++)cloth.oval(0xb78f51,0,1.08-i*.11,.128,.014,.014,.008);
      cloth.seam(0xb89658,.003,[.037,1.073,.128],[.078,.989,.115],[.15,1.044,.086]);
    }
    cloth.finish();
  }

  // Samma gångfas för steg, motrotation i axlarna och väskans tyngd.
  function walk(actor,phase,stride,speed,carrying,dt){
    const u=actor.userData;
    if(!u.rig)return;
    const run=speed>4, k=1-Math.exp(-dt*17);
    const weight=u.weight=(u.weight||0)+(stride-(u.weight||0))*k;
    const step=Math.sin(phase)*weight;
    let length=0;
    for(let i=0;i<2;i++){
      const side=i?-1:1;
      const swing=side*step;
      const lift=Math.max(0,-side*Math.cos(phase))*weight;
      const bend=.045+lift*(run?1.12:.72);
      const thigh=swing*(run?.63:.45)-bend*.46;
      u.legs[i].rotation.x=thigh;
      u.knees[i].rotation.x=bend;
      length=Math.max(length,.46*Math.cos(thigh)+.4*Math.cos(thigh+bend));
      u.arms[i].rotation.x=-swing*(run?.63:.41)+weight*(run?.31:.12);
      u.elbows[i].rotation.x=-.19-weight*(run?.91:.33)+swing*.17;
    }
    u.body.position.y=(length-.86)*u.body.scale.y;
    u.body.position.x=Math.cos(phase)*.023*weight;
    u.body.rotation.y=.076*step;
    const bag=u.body.userData.bag;
    if(!bag)return;
    bag.rotation.z=-.1+.14*step;
    bag.position.y=.89+weight*.024*Math.sin(phase*2-.55);
    if(carrying?.visible){
      u.arms[1].rotation.x=-.24+step*.14;
      u.elbows[1].rotation.x=-.16;
      carrying.rotation.x=.4-step*.19;
    }
  }

  function animate(actor,now,dt,chatting,elapsed,climbing,speechDuration=3.6,dialogue=false){
    const u=actor.userData,r=u.rig;
    if(!r)return;
    const {head,eye,eyebrow,mouth,role,phase}=r;
    const still=Summer.reduced.matches,t=still?0:now/1000;
    const speaking=chatting&&!still&&elapsed<speechDuration;
    const cinematic=chatting&&!dialogue;
    const emphasis=speaking&&cinematic?Math.sin(Math.PI*Math.min(elapsed/1.6,1)):0;
    const breath=still?0:Math.sin(t*2.35+phase);
    const blink=(t+phase)%4.13;
    eye.scale.y=still?1:Math.min(1,.08+Math.abs(blink-.088)*12);
    eyebrow.position.y=.197+.006*emphasis+.001*breath;
    mouth.scale.y=speaking?1+2.25*Math.abs(Math.sin(14*elapsed)*Math.cos(5*elapsed)):1;
    mouth.position.y=.095-(mouth.scale.y-1)*.002;
    head.rotation.x=(cinematic?.044:0)+breath*.017+emphasis*.056*Math.sin(6*elapsed);
    head.rotation.y=still||(chatting&&dialogue)?0:cinematic?.125+.04*Math.sin(elapsed*3):.087*Math.sin(t*.91+phase);
    head.rotation.z=cinematic?-.045*emphasis:.012*breath;
    if(role==='hero'){
      if(climbing){u.body.position.x=u.body.rotation.y=u.weight=0;return}
      u.body.position.y+=.004*breath*(1-u.weight);
      return;
    }
    if(role==="elsa"&&!chatting)return;
    u.body.position.y=.005*breath;
    if(role==='murare')return;
    r.gesture+=(emphasis-r.gesture)*Math.min(1,dt*9);
    const signal=r.gesture,desk=role==='arch';
    u.arms[0].rotation.x=-.06-.32*signal;
    u.arms[0].rotation.z=.055+.32*signal;
    u.elbows[0].rotation.x=-.15-.95*signal;
    u.arms[1].rotation.x=.075+.027*breath;
    u.arms[1].rotation.z=desk?-.08:-.15;
    u.elbows[1].rotation.x=desk?-.97-.12*signal:-.36-.04*breath;
  }
  // En mjuk rörelse med tydlig början och vila mellan betoningarna.
  function beat(t,start,end){
    if(t<=start||t>=end)return 0;
    return Math.sin(Math.PI*(t-start)/(end-start))**2;
  }

  // Lägg samtalets rörelser ovanpå grundposen som walk och animate nyss satte.
  function converse(actor,partner,dt,t,line){
    const u=actor.userData,r=u.rig;
    if(!r)return;
    const role=r.role,listener=role==='hero',mason=role==='murare';
    if(!partner&&!r.dialogue)return;
    const pose=r.dialogue??={pitch:0,yaw:0,tilt:0,arm:0,brow:0};
    const still=Summer.reduced.matches;
    const k=still?1:1-Math.exp(-dt*13);
    let pitch=0,yaw=0,tilt=0,arm=0,brow=0;
    if(partner&&!still){
      const dx=partner.position.x-actor.position.x,dz=partner.position.z-actor.position.z;
      const angle=Math.atan2(dx,dz)-actor.rotation.y;
      const clamp=THREE.MathUtils.clamp;
      yaw=clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-.48,.48);
      pitch=clamp(Math.atan2(actor.position.y-partner.position.y,Math.hypot(dx,dz)),-.36,.32);
      const late=line.index%2?.28:0;
      const emphasis=beat(t,.12+late,1.52+late);
      const answer=beat(t,1.5+late,2.7+late);
      if(listener){
        // Vänta in talaren och nicka utan att påverka lyktarmen.
        pitch+=.105*beat(t,.93+late,1.61+late);
        tilt=.048*answer;
      }else if(role==='elsa'){
        const pause=line.greeting?beat(t,2.85,3.83):answer;
        tilt=-.105*emphasis+.065*pause;
        pitch+=.075*pause;
        arm=.78*emphasis+(line.greeting?.52*beat(t,3.82,5.25):0);
        brow=emphasis;
        // Eleven drar i ärmen. Elsa sänker sedan rösten när hon citerar henne.
        if(line.clip==='elsa-elev'){
          pitch+=.19*beat(t,4.8,7.6);
          tilt-=.1*beat(t,7.6,11);
        }
        if(line.clip==='elsa-spik')pitch+=.23*beat(t,5.55,7.85);
        if(line.clip==='elsa-ljus')pitch-=.23*beat(t,2.1,4.7);
        if(line.clip==='elsa-koren')arm+=.72*beat(t,1.55,3.8);
        if(line.clip==='elsa-slag'){
          tilt-=.08*beat(t,2.1,4.7);
          pitch-=.15*beat(t,2.5,4.95);
        }
      }else if(role==='arch'){
        // Kasta en blick på ritningen i höger hand.
        if(line.clip!=='arch-fel'){
          arm=emphasis;
          yaw-=.23*emphasis;
          pitch+=.21*emphasis+.065*answer;
        }
        if(line.clip==='arch-rosten'){
          pitch-=.23*beat(t,4.3,7.2);
          yaw-=.33*beat(t,4.1,7.5);
          arm+=.42*beat(t,4.8,6.8);
        }
        if(line.clip==='arch-fel'){
          // Han håller kvar spelarens blick och låter ritningen vila.
          tilt=-.06*beat(t,.12,1.4);
        }
        if(line.clip==='arch-torn')pitch-=.39*beat(t,.12,2.65);
        if(line.clip==='arch-svar')pitch-=.22*beat(t,1.45,4.4);
        if(line.clip==='arch-kvinna')yaw+=.33*beat(t,.35,2.8);
        if(line.clip==='arch-efter')arm+=.55*beat(t,2.85,4.75);
        if(line.clip==='arch-gunnar')tilt+=.1*beat(t,4.35,7.2);
        brow=answer;
      }else if(role==='vakt'){
        const pocket=line.cue==='pocket'?beat(t,.15,1.9):0;
        pitch+=.38*pocket-.08*answer;
        yaw-=.26*pocket;
        arm=pocket?0:emphasis;
        brow=answer;
        tilt=.08*answer;
        if(line.clip==='vakt-nyckel')arm+=.78*beat(t,2.7,4.65);
        if(line.clip==='vakt-tid'){
          pitch+=.12*beat(t,2.85,4.95);
          tilt-=.11*beat(t,5.25,7.5);
        }
      }else if(mason){
        // Blicken följer orden om nocken och minnet av fadern.
        const roof=line.clip==='murare-tak'?beat(t,3.85,7.35):
          line.clip==='murare-minne'?beat(t,1.05,5.15):
          line.cue==='roof'?beat(t,.42,2.45):0;
        if(line.clip==='murare-nils'){
          tilt-=.11*beat(t,2.45,4.4);
          pitch+=.11*beat(t,4.25,5.8);
        }
        if(line.clip==='murare-grus'){
          yaw-=.32*beat(t,3.8,6.7);
          arm=.7*beat(t,4,6.6);
        }
        pitch-=.67*roof;
        yaw-=.28*roof;
        arm+=.65*emphasis+.48*roof;
        brow=roof;
      }
    }
    pose.pitch+=(pitch-pose.pitch)*k;
    pose.yaw+=(yaw-pose.yaw)*k;
    pose.tilt+=(tilt-pose.tilt)*k;
    pose.arm+=(arm-pose.arm)*k;
    pose.brow+=(brow-pose.brow)*k;
    if(!partner&&Math.abs(pose.pitch)+Math.abs(pose.yaw)+Math.abs(pose.tilt)+pose.arm+pose.brow<.001)
      r.dialogue=null;
    const h=r.head.rotation;
    h.x+=pose.pitch;h.y+=pose.yaw;h.z+=pose.tilt;
    r.eyebrow.position.y+=.007*pose.brow;
    if(listener)return;
    const side=mason||role==='arch'?1:0;
    const a=u.arms[side].rotation,e=u.elbows[side].rotation;
    if(mason){
      // Sleven är i vänster hand. Håll högerhanden fri även efter putsning.
      a.x=.06;a.z=-.12;e.x=-.26;
    }
    a.x-=(role==='arch'?.28:.39)*pose.arm;
    e.x-=(role==='arch'?.19:.82)*pose.arm;
  }

  return {build,walk,animate,converse};
})();
