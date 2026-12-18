/* Ytor för 1959. GLB-filerna innehåller färg och normaler men inga UV-koordinater.
   Beräkna dem en gång, så räcker en enda texturläsning per pixel för färgen. */
function createChurchMaterials({choir,images,gravel,wet,compact}){
  const textures={};
  for(const [key,src] of Object.entries(images||{})){
    textures[key]=new Promise(resolve=>{
      const img=new Image();
      img.onerror=()=>resolve(null); // Behåll de ritade reservmaterialen.
      img.onload=()=>{
        let image=img;
        if(key==='tegel'){
          // Arton hela skift mellan två liggfogar, så att förbandet fortsätter.
          image=document.createElement('canvas');
          image.width=image.height=img.width;
          image.getContext('2d').drawImage(img,0,0,img.width,img.height*1206/1254,0,0,img.width,img.height);
        }
        const t=new THREE.Texture(image);
        t.name=key;
        t.encoding=THREE.sRGBEncoding;
        t.wrapS=t.wrapT=key==='tegel'?THREE.RepeatWrapping:THREE.MirroredRepeatWrapping;
        t.anisotropy=compact?4:8;
        t.needsUpdate=true;
        resolve(t);
      };
      img.src=src;
    });
  }
  textures.grus?.then(t=>{
    if(!t)return;
    gravel.value.dispose();
    gravel.value=t;
  });

  function masonry(geo,brick){
    const {position:p,normal:n}=geo.attributes;
    const uv=new THREE.BufferAttribute(new Float32Array(p.count*2),2);
    // Åtta tegelstenar i bredd, 18 skift i höjd. Alla väggar delar höjdnollan.
    for(let i=0;i<p.count;i++){
      const side=Math.abs(n.getX(i))>.7,top=Math.abs(n.getY(i))>.7;
      const u=side?p.getZ(i):p.getX(i),v=top?p.getZ(i):p.getY(i);
      uv.setXY(i,u/(brick?2.16:3.4),v/(brick?1.62:3.4));
    }
    geo.setAttribute('uv',uv);
  }

  function lumber(geo){
    // Varje rektangulär sida har egna hörn. Triangelns längsta kant är
    // diagonalen och den näst längsta följer fibrerna, även på sneda stag.
    const index=geo.index,p=geo.attributes.position;
    const uv=new THREE.BufferAttribute(new Float32Array(p.count*2),2);
    const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
    const length=new THREE.Vector3(),width=new THREE.Vector3(),normal=new THREE.Vector3();
    for(let i=0;i<index.count;i+=3){
      const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)];
      a.fromBufferAttribute(p,ids[0]);b.fromBufferAttribute(p,ids[1]);c.fromBufferAttribute(p,ids[2]);
      const points=[a,b,c];
      // Välj det rätvinkliga hörnet som utgångspunkt.
      const ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a);
      const k=ab>=bc&&ab>=ca?2:bc>=ca?0:1;
      length.subVectors(points[(k+1)%3],points[k]);
      width.subVectors(points[(k+2)%3],points[k]);
      if(width.lengthSq()>length.lengthSq())length.copy(width);
      length.normalize();
      // Håll samma riktning på båda trianglarna i varje sida.
      if(length.x+length.y+length.z<0)length.negate();
      normal.fromBufferAttribute(geo.attributes.normal,ids[0]);
      width.crossVectors(normal,length).normalize();
      for(let j=0;j<3;j++)uv.setXY(ids[j],points[j].dot(length)/1.45,points[j].dot(width)/.76);
    }
    geo.setAttribute('uv',uv);
  }

  function rain(shader){
    shader.uniforms.uWet=wet;
    shader.fragmentShader='uniform float uWet;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\ndiffuseColor.rgb *= mix(1.,.72,uWet);');
  }
  return function apply(mesh){
    const m=mesh.material,key=m.name==='plank'?'virke':m.name;
    const fresh=key==='bruk';
    textures[fresh?'puts':key]?.then(t=>{
      if(!t)return;
      if(key==='virke')lumber(mesh.geometry);
      else masonry(mesh.geometry,key==='tegel');
      m.map=t;
      // Dämpa det gula i furu under den varma sommarsolen.
      if(key==='virke')m.color.setRGB(.62,.73,.92).multiplyScalar(m.name==='plank'?.74:1);
      else if(key==='tegel')m.color.setRGB(.72,.49,.42);
      else if(fresh){
        // Låt arbetsfältet övergå mjukt i den färdiga röda putsen nedtill.
        const p=mesh.geometry.attributes.position;
        const tint=new THREE.BufferAttribute(new Float32Array(p.count*3),3);
        for(let i=0;i<p.count;i++){
          const a=THREE.MathUtils.smoothstep(p.getY(i),12.43,13.35);
          tint.setXYZ(i,.59+.12*a,.124+.15*a,.069+.08*a);
        }
        mesh.geometry.setAttribute('color',tint);
        m.vertexColors=true;
        m.color.setScalar(1);
      }
      else m.color.setRGB(.59,.124,.069);
      if(!compact&&m.isMeshStandardMaterial){
        m.bumpMap=t;
        m.bumpScale=key==='tegel'?-.012:.006;
      }
      m.onBeforeCompile=key==="puts"?sh=>{rain(sh);choir.illuminate(sh)}:rain;
      m.needsUpdate=true;
    });
  };
}
