// Murarslev med trähandtag, mässingshylsa och böjd tånge.
// Handens grepp är origo. Bladets undersida ligger 75 mm under greppet.
function masonryTrowel(){
  const tool=new THREE.Group();
  tool.name='slev';
  const steel=new THREE.MeshPhongMaterial({color:0x96a3aa,specular:0xc9d2d6,shininess:22,side:THREE.DoubleSide});
  const wood=new THREE.MeshPhongMaterial({color:0x854322,specular:0x553320});
  const brass=new THREE.MeshPhongMaterial({color:0xbf843d,specular:0xffe6a8});
  function add(shape,material){
    const part=new THREE.Mesh(shape,material);
    part.castShadow=true;
    tool.add(part);
    return part;
  }
  const grip=[[-.084,0],[-.084,.014],[-.077,.021],[-.063,.022],[-.012,.018],[.042,.016],[.055,.019],[.059,0]];
  add(new THREE.LatheGeometry(grip.map(([z,r])=>new THREE.Vector2(r,z)),16).rotateX(Math.PI/2),wood);
  add(new THREE.CylinderGeometry(.017,.019,.023,16).rotateX(Math.PI/2),brass).position.z=.066;
  const stem=new THREE.CatmullRomCurve3([
    new THREE.Vector3(0,0,.074),new THREE.Vector3(0,-.004,.095),
    new THREE.Vector3(0,-.055,.111),new THREE.Vector3(0,-.066,.13),
    new THREE.Vector3(0,-.067,.168)
  ]);
  add(new THREE.TubeGeometry(stem,16,.007,8,false),steel);
  const blade=new THREE.Shape();
  blade.moveTo(-.048,.09);
  blade.quadraticCurveTo(-.066,.09,-.061,.12);
  blade.lineTo(-.009,.302);
  blade.quadraticCurveTo(0,.325,.009,.302);
  blade.lineTo(.061,.12);
  blade.quadraticCurveTo(.066,.09,.048,.09);
  blade.closePath();
  const plate=new THREE.ExtrudeGeometry(blade,{depth:.003,bevelThickness:.001,bevelSize:.001,bevelSegments:1});
  plate.rotateX(Math.PI/2).translate(0,-.071,0);
  add(plate,steel);
  return tool;
}

// Beräkna banan från filmens tid så att även långsamma enheter får samma nedslag.
function trowelFlight(held,scene){
  const tool=held.clone();
  tool.name='Tappad murslev';
  scene.add(tool);
  const centre=new THREE.Vector3(0,-.04,.102);
  const origin=new THREE.Vector3(),release=new THREE.Quaternion();
  const offset=new THREE.Vector3(),spin=new THREE.Quaternion();
  const axis=new THREE.Vector3(1,0,0);
  const rest=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),1.08);
  const g=9.81;
  let impact=0;
  function launch(){
    held.updateWorldMatrix(true,false);
    held.matrixWorld.decompose(origin,release,tool.scale);
    centre.set(0,-.04,.102).multiply(tool.scale);
    origin.add(offset.copy(centre).applyQuaternion(release));
    impact=Math.sqrt(2*(origin.y-.035*tool.scale.y)/g);
  }
  function place(t){
    const air=Math.min(t,impact),u=air/impact;
    // Ett varv kring tyngdpunkten. Bladet slår i först och studsar lågt på gruset.
    tool.quaternion.copy(release).slerp(rest,u);
    tool.quaternion.multiply(spin.setFromAxisAngle(axis,2*Math.PI*u));
    tool.position.copy(origin);
    tool.position.x-=air*.14;
    tool.position.z+=air*.81;
    tool.position.y-=g*air*air/2;
    if(t>impact){
      let dt=t-impact;
      for(const speed of [1.32,.42]){
        const span=2*speed/g,phase=Math.min(dt,span);
        tool.position.z+=phase*speed*.27;
        if(dt<span){
          tool.position.y+=phase*(speed-g*phase/2);
          tool.rotateX(-.22*speed*Math.sin(Math.PI*phase/span));
          break;
        }
        dt-=span;
      }
    }
    tool.position.sub(offset.copy(centre).applyQuaternion(tool.quaternion));
  }
  return {tool,launch,place};
}
