/* Östra korväggen i blender/domkyrkan.py ligger vid x=33, z=-6…6.
   Alla smådetaljer använder ett lokalt frö för att lämna stadens slumpföljd ifred. */
function createChoir({scene,stone,compact,ctex,granite}){
  let seed=1959;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const group=new THREE.Group();
  group.name="Östra koret";
  scene.add(group);
  function add(geo,mat){
    const m=new THREE.Mesh(geo,mat);
    group.add(m);
    return m;
  }
  // Ett mjukt lövverk ritas en gång. Ljuset filtreras på samma sätt
  // på putsen och sockeln och tonar ut mot hörnen.
  const light={value:1},wind={value:0};
  const canopy=ctex(1024,512,(g,w,h)=>{
    g.fillStyle='white';g.fillRect(0,0,w,h);
    g.strokeStyle=g.fillStyle='#353535';
    function branch(x,y,a,len,b){
      const u=x+Math.cos(a)*len,v=y+Math.sin(a)*len;
      g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
      if(b>2){
        branch(u,v,a+.12+rand()*.65,len*.74,b*.58);
        branch(u,v,a-.1-rand()*.55,len*.8,b*.66);
      }else for(let i=0;i<36;i++){
        const d=rand()*50,t=rand()*6.28;
        g.beginPath();g.ellipse(u+d*Math.cos(t),v+d*Math.sin(t),4+rand()*9,3+rand()*3,a+t*.4,0,7);g.fill();
      }
    }
    branch(-30,60,.75,192,21);branch(1120,325,-2.36,180,22);
    branch(650,-40,1.9,105,14);branch(-50,420,-.4,106,11);
    g.filter='blur(3px)';g.drawImage(g.canvas,0,0);
  });
  canopy.encoding=THREE.LinearEncoding;
  function illuminate(sh){
    Object.assign(sh.uniforms,{leafMap:{value:canopy},summerLight:light,leafDrift:wind});
    sh.vertexShader='varying vec3 choirPos;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nchoirPos=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 choirPos; uniform sampler2D leafMap; uniform float summerLight,leafDrift;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec3 pChoir=choirPos;
      if(pChoir.x>=32.995 && pChoir.x<33.2 && abs(pChoir.z)<6.01){
        float h=pChoir.y;
        vec2 uvLeaf=vec2(.5+(3.1-pChoir.z)/7.6,h/3.8);
        float maskLeaf=texture2D(leafMap,uvLeaf+vec2(leafDrift*uvLeaf.y,0.)).r;
        float fadeLeaf=(1.-smoothstep(.34,.50,abs(uvLeaf.x-.5)))*(1.-smoothstep(.67,1.,uvLeaf.y));
        float sunLeaf=summerLight*fadeLeaf;
        diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.69,.78,.9),vec3(2.12,1.56,1.01),maskLeaf),sunLeaf);
        diffuseColor.rgb*=mix(.64,1.,smoothstep(.0,.8,h));
        vec2 castStone=(pChoir.zy-vec2(3.43,.34))/vec2(.46,.78);
        diffuseColor.rgb*=mix(.49,1.,smoothstep(.28,1.14,length(castStone)));
      }`);
  }

  // Fasade stenar i två skift, med fogar och varierande brytning i kanterna.
  const pos=[],rgb=[],uv=[];
  function tri(a,b,c,color){
    for(const v of [a,b,c]){
      pos.push(...v);rgb.push(color.r,color.g,color.b);uv.push(v[2]/.39,v[1]/.39);
    }
  }
  const tone=new THREE.Color();
  function batch(mat){
    const geo=new THREE.BufferGeometry();
    for(const [key,data,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]]){
      if(key!=='uv'||mat.map)geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
      data.length=0;
    }
    geo.computeVertexNormals();
    return add(geo,mat);
  }
  const joint=add(new THREE.BoxGeometry(.09,.50,12),new THREE.MeshLambertMaterial({color:0x514b41}));
  joint.position.set(33.01,.25,0);
  for(let row=0;row<2;row++){
    for(let start=-6;start<5.999;){
      const end=Math.min(6,start+.42+rand()*.53);
      const x=33.093+rand()*.019,y=row*.254;
      const rect=(d,inset)=>[[d,y+inset,start+inset],[d,y+.25-inset,start+inset],
        [d,y+.25-inset,end-inset],[d,y+inset,end-inset]];
      const back=rect(32.99,0),rim=rect(x-.018,.002),face=rect(x,.012+rand()*.012);
      for(const v of face){v[1]+=(rand()-.5)*.014;v[2]+=(rand()-.5)*.016}
      tone.setHex([0xcdd2d7,0xd1d6dd,0xb6c1cb,0xe3ded3,0xcacccd][Math.floor(rand()*5)]);
      tri(face[0],face[1],face[2],tone);tri(face[2],face[3],face[0],tone);
      for(const [outer,inner] of [[back,rim],[rim,face]])for(let i=0;i<4;i++){
        const j=(i+1)%4;
        tri(outer[i],outer[j],inner[j],tone);tri(inner[j],inner[i],outer[i],tone);
      }
      start=end;
    }
  }
  const foundation=batch(new THREE.MeshLambertMaterial({map:granite,vertexColors:true}));
  foundation.material.onBeforeCompile=illuminate;
  foundation.receiveShadow=true;

  // Tuvor, prästkragar, smörblommor och spridda småstenar i en enda mesh.
  for(let i=0;i<(compact?630:960);i++){
    const z=rand()*5.35+.55,x=33.12+rand()**1.6*1.35;
    const dist=Math.hypot((x-33.6)*.8,z-3.55);
    if(dist<.34)continue;
    if(dist<.57||rand()<.19){
      const r=.009+rand()**2*.036;
      tone.setHex([0xbaab8c,0x897562,0xcdc0a8,0x675747][i%4]);
      for(let j=0;j<5;j++){
        const a=j*1.257,b=a+1.257;
        tri([x,r*.68,z],[x+r*Math.cos(b),0,z+.7*r*Math.sin(b)],[x+r*Math.cos(a),0,z+.7*r*Math.sin(a)],tone);
      }
      continue;
    }
    const height=.07+rand()**2*.16;
    for(let j=0;j<9;j++){
      const a=rand()*6.28,dx=Math.sin(a),dz=Math.cos(a),h=height*(.45+rand()*.65);
      const bx=x+dx*.022,bz=z+dz*.022,w=.004+rand()*.006;
      tone.setHex([0x95ac41,0x65772b,0x536126,0xbcaf50,0x829739][j%5]);
      tri([bx-w*dz,0,bz+w*dx],[bx+w*dz,0,bz-w*dx],[bx+dx*h*.51,h,bz+dz*h*.51],tone);
    }
    if(rand()>.23)continue;
    const y=height+.075,r=.013+rand()*.012;
    tri([x,0,z-.004],[x,0,z+.004],[x+.035,y,z],tone.setHex(0x627536));
    tone.setHex(rand()<.55?0xffc526:0xfff8de);
    for(let j=0;j<7;j++){
      const a=j*.898;
      const tip=t=>[x+.035+Math.cos(t)*r,y+.008+Math.sin(t)*r*.6,z+Math.sin(t)*r];
      tri([x+.035,y,z],tip(a),tip(a+.77),tone);
    }
  }
  batch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  const face=stone.children[1].material;
  return {illuminate,update(t,sun){
    light.value=Math.min(1,sun/3);
    wind.value=.005*Math.sin(t*.72)+.002*Math.sin(t*1.7);
    face.color.setRGB(1+.85*light.value,1+.48*light.value,1+.14*light.value);
  }};
}
