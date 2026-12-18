/* Översätt spelets gång och mimik till Elsa Linds Mixamo-skelett. */
function bindElsa(actor,model){
  const u=actor.userData;
  let skin;
  model.traverse(o=>{if(o.isSkinnedMesh)skin=o});
  if(!skin||!u.rig)return;
  model.updateMatrixWorld(true);
  // Varje ben har egna lokala axlar. Utgå från viloläget i modellens koordinater.
  function joint(name){
    const bone=skin.skeleton.bones.find(b=>b.name.endsWith(name));
    const parent=bone.parent.getWorldQuaternion(new THREE.Quaternion());
    const inverse=parent.clone().invert(),rest=bone.getWorldQuaternion(new THREE.Quaternion());
    const angles=new THREE.Euler(),delta=new THREE.Quaternion();
    return (x,y=0,z=0)=>{
      delta.setFromEuler(angles.set(x,y,z));
      bone.quaternion.copy(inverse).multiply(delta).multiply(rest);
    };
  }
  const neck=joint('Neck'),head=joint('Head'),torso=joint('Spine1');
  const sides=['Left','Right'].map(s=>({
    arm:joint(s+'Arm'),elbow:joint(s+'ForeArm'),thigh:joint(s+'UpLeg'),
    knee:joint(s+'Leg'),foot:joint(s+'Foot')
  }));
  // Lokala ansiktszoner i just denna GLB:s T-pose. Relativa former följer huvudet.
  const geometry=skin.geometry,vertices=geometry.attributes.position;
  function shape(offset){
    const attr=new THREE.BufferAttribute(new Float32Array(vertices.count*3),3);
    for(let i=0;i<vertices.count;i++){
      const x=Math.abs(vertices.getX(i)),y=vertices.getY(i);
      if(vertices.getZ(i)>.03&&x<.05&&y>.8)attr.setY(i,offset(x,y));
    }
    return attr;
  }
  const bell=x=>Math.exp(-x*x);
  geometry.morphTargetsRelative=true;
  geometry.morphAttributes.position=[
    shape((x,y)=>-.0045*bell(x/.019)*bell((y-.827)/.009)),
    shape((x,y)=>(.867-y)*.83*bell((x-.019)/.014)*bell((y-.867)/.009)),
    shape((x,y)=>.003*bell((x-.02)/.016)*bell((y-.878)/.007))
  ];
  skin.updateMorphTargets();
  skin.frustumCulled=false;
  skin.userData.it='elsa';
  model.scale.setScalar(1.74/.950684);
  // Den gamla figurens leder driver rörelserna men dess geometri lämnar scenen.
  actor.remove(u.body);
  actor.add(model);
  u.poseElsa=()=>{
    const r=u.rig,h=r.head.rotation,turn=u.body.rotation.y;
    model.position.copy(u.body.position);
    model.position.y*=.54;
    model.rotation.y=turn*.35;
    torso(0,turn*.65);
    neck(h.x*.35,h.y*.35,h.z*.35);
    head(h.x*.65,h.y*.65,h.z*.65);
    for(let i=0;i<2;i++){
      const b=sides[i],side=i?-1:1;
      const leg=u.legs[i].rotation.x*.72,knee=u.knees[i].rotation.x*.72;
      b.thigh(leg);b.knee(knee);b.foot(-.8*(leg+knee));
      b.arm(u.arms[i].rotation.x*.76,0,-side*(1.29-Math.abs(u.arms[i].rotation.z)*.45));
      b.elbow(0,side*u.elbows[i].rotation.x*.75);
    }
    const weights=skin.morphTargetInfluences;
    weights[0]=(r.mouth.scale.y-1)/2.25;
    weights[1]=1-r.eye.scale.y;
    weights[2]=(r.eyebrow.position.y-.197)/.012;
  };
  u.poseElsa();
}
