/* Skymningsljuset och båten är fritt gestaltade efter legenden om ljuset på sjön. */
const Twilight=(()=>{
  const V=THREE.Vector3;
  const boatX=t=>39+Math.sin(t*.21)*1.8;
  const boatZ=74;
  const skyShader=`
    uniform vec3 top,hor;
    uniform float light,dusk,clock;
    varying vec3 p;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
    }
    void main(){
      vec3 d=normalize(p);
      float y=max(.0,d.y);
      float t=smoothstep(-.05,.69,y);
      float s=max(0.,dot(d,normalize(vec3(-.9,.34,.38))));
      vec3 col=mix(hor,top,pow(t,.48));
      vec2 uv=d.xz/(y+.065)*1.75+vec2(clock*.013,0.);
      float n=.54*noise(uv)+.28*noise(uv*2.7)+.13*noise(uv*6.)+.05*noise(uv*14.);
      float cloud=smoothstep(.48,.75,n)*smoothstep(.0,.13,y);
      col=mix(col,vec3(1.,.79,.61),cloud*light*.71);
      col+=light*(vec3(.49,.19,.04)*pow(s,6.)+vec3(1.,.55,.18)*pow(s,54.)+vec3(2.)*smoothstep(.9996,.99982,s));
      if(dusk>.001){
        vec3 night=mix(vec3(.25,.154,.255),vec3(.009,.058,.135),smoothstep(.0,.26,y));
        night=mix(night,vec3(.002,.006,.035),smoothstep(.15,.7,y));
        float a=d.x*4.+d.z*2.+clock*.035;
        float veil=y-.32-.065*sin(a*2.)-.08*sin(a*1.3);
        float curtain=exp(-abs(veil)*(veil<.0?37.:7.))*(.36+.65*noise(vec2(a*17.,clock*.12)));
        night+=curtain*mix(vec3(.0,.44,.34),vec3(.1,.18,.42),.5+.5*sin(a*2.));
        night+=vec3(.028,.022,.069)*cloud;
        vec2 st=d.xz/(y+.48)*96.;
        float id=hash(floor(st));
        float shine=(1.-smoothstep(.0,.145,length(fract(st)-.5)))*step(.977,id);
        night+=shine*smoothstep(.02,.23,y)*(.7+.3*sin(id*8342.+clock*2.));
        float moon=max(.0,dot(d,normalize(vec3(-.11,.255,1.))));
        night+=vec3(.84,.92,1.)*(smoothstep(.9992,.99936,moon)+.24*pow(moon,230.));
        col=mix(col,night,dusk);
      }
      gl_FragColor=vec4(col,1.);
      #include <encodings_fragment>
    }`;

  function makeBoat(scene,glow,texture){
    const ship=new THREE.Group();
    scene.add(ship);
    const brass=new THREE.MeshBasicMaterial({color:0xffcb71});
    const timber=new THREE.MeshBasicMaterial({color:0x492c30});
    function part(geometry,material,x=0,y=0,z=0){
      const o=new THREE.Mesh(geometry,material);ship.add(o);o.position.set(x,y,z);return o;
    }
    const line=(points,r,m)=>part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,r,6),m);
    // Borden böjs uppåt och smalnar av i båda stävarna.
    for(const side of [-1,1]){
      const edge=[],stripe=[],face=[],triangles=[];
      for(let j=0;j<=32;j++){
        const f=j/16-1,z=side*(1-f*f)*1.02,y=.88+1.6*f**6;
        edge.push(new V(4.65*f,y,z));stripe.push(new V(4.59*f,y-.23,z*.964));
        face.push(4.65*f,y,z,4.24*f,-.12,z*.7);
        const i=j*2;if(i)triangles.push(i-2,i-1,i,i,i-1,i+1);
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(face,3));geo.setIndex(triangles);
      part(geo,new THREE.MeshBasicMaterial({color:0x663727,side:THREE.DoubleSide}));
      line(edge,.045,brass);line(stripe,.025,brass);
      line([new V(side*4.29,.21,0),new V(side*4.66,2.4,0),new V(side*4.93,2.76,0),new V(side*5.12,2.57,0),new V(side*4.98,2.43,0)],.085,brass);
      line([new V(side*4.35,1.83,0),new V(side*1.9,3.54,0),new V(0,6.42,0)],.021,brass);
    }
    part(new THREE.CylinderGeometry(.065,.105,6.8,12),timber,0,3.35);
    part(new THREE.BoxGeometry(5.72,.1,.1),brass,0,5.84);
    const cloth=texture(512,512,g=>{
      const c=g.createLinearGradient(0,0,0,512);
      c.addColorStop(0,'#805339');c.addColorStop(.6,'#ebaf60');c.addColorStop(1,'#ffecaa');
      g.fillStyle=c;g.fillRect(0,0,512,512);
      for(let i=0;i<9;i++){
        g.fillStyle=i%2?'#8f231999':'#ffe49e26';g.fillRect(512*i/9,0,512/9,512);
      }
      g.strokeStyle='#ffefb0';g.lineWidth=7;g.strokeRect(10,10,492,492);
      g.fillStyle='#15364b';g.beginPath();g.arc(256,256,134,0,2*Math.PI);g.fill();g.stroke();
      for(let i=0;i<3;i++){
        g.save();g.translate(256,256);g.rotate(i*2*Math.PI/3);
        g.fillStyle='#ffeab0';g.beginPath();g.moveTo(0,-12);
        g.bezierCurveTo(-68,-54,-2,-66,0,-115);g.bezierCurveTo(48,-45,35,-40,0,-12);g.fill();g.restore();
      }
    });
    const sail=new THREE.PlaneGeometry(5.36,3.92,16,16);
    const p=sail.attributes.position;
    for(let i=0;i<p.count;i++){
      const bend=1-(p.getY(i)/1.96)**2;
      p.setZ(i,-.18-bend*(.72+.05*Math.sin(p.getX(i)*10)));
      p.setX(i,p.getX(i)*(1-.05*bend));
    }
    part(sail,new THREE.MeshBasicMaterial({map:cloth,side:THREE.DoubleSide,toneMapped:false}),0,3.83);
    const lamps=[];
    for(const x of [-2.7,0,2.7]){
      const ball=part(new THREE.SphereGeometry(.14,10,8),new THREE.MeshBasicMaterial({color:0xfffddb,toneMapped:false}),x,1.35,-1.05);
      const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
      sprite.scale.setScalar(1.7);ball.add(sprite);lamps.push(ball);
    }
    const sheen=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({
      transparent:true,color:0xffcd6b,opacity:.66,depthWrite:false,blending:THREE.AdditiveBlending
    }),120);
    const dummy=new THREE.Object3D();
    sheen.frustumCulled=false;scene.add(sheen);
    return (t,show)=>{
      sheen.visible=ship.visible=show;
      if(!show)return;
      ship.position.set(boatX(t),-.4+.065*Math.sin(t*1.6),boatZ);
      ship.rotation.set(.028*Math.sin(t*1.1),-.28,.026*Math.cos(t*1.3));
      lamps.forEach((lamp,i)=>lamp.position.y=1.38+Math.sin(t*1.6+i*3)*.14);
      for(let i=0;i<120;i++){
        const j=i%3,dist=i/120;
        dummy.position.set(ship.position.x+(j-1)*2.5+Math.sin(i*37+t)*(.14+dist*.72),-.465,boatZ-2-dist*18);
        dummy.scale.set((.42+.35*Math.sin(i*4+t*2))*(1-dist*.77),1,.22);
        dummy.updateMatrix();sheen.setMatrixAt(i,dummy.matrix);
      }
      sheen.instanceMatrix.needsUpdate=true;
    };
  }

  function build({scene,sky,sun,hemi,water,glow,texture,player,clouds,overcast}){
    let strength=0,boat;
    const uniforms=sky.material.uniforms;
    const colors=['#73adff','#92bcff','#41416b','#2d5475'].map(c=>new THREE.Color(c));
    const lantern=new THREE.PointLight(0xffac42,0,6.3,1.65);
    scene.add(lantern);
    const sparks=new THREE.Group();
    for(const [x,z] of [[-30,18],[0,18],[30,18],[44,0],[44,30],[-30,-18],[16,-18],[44,-30]]){
      const light=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
      light.position.set(x,4.2,z);light.scale.setScalar(3.2);sparks.add(light);
    }
    scene.add(sparks);
    // En avlägsen strand ger sjön djup även i dagsljus.
    const tree=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,7),new THREE.MeshLambertMaterial({color:0x1e494a}),210);
    const dummy=new THREE.Object3D();
    for(let i=0;i<210;i++){
      const h=7+Math.sin(i*8)*3+Math.cos(i*.164)*3.2;
      dummy.position.set(i*1.28-130,h*.5-1.6,112+8*Math.sin(i*.065)+4*Math.cos(i*13));
      dummy.scale.set(3.2,h,3.2);dummy.updateMatrix();tree.setMatrixAt(i,dummy.matrix);
    }
    scene.add(tree);
    return (dt,time,dark,complete)=>{
      const t=Summer.reduced.matches?0:time;
      strength=Summer.reduced.matches?Number(dark):THREE.MathUtils.damp(strength,Number(dark),2.1,dt);
      if(Math.abs(strength-Number(dark))<.002)strength=Number(dark);
      uniforms.dusk.value=strength;uniforms.clock.value=t;
      sun.color.lerp(colors[0],strength);sun.intensity*=1-strength*.8;
      hemi.color.lerp(colors[1],strength);hemi.intensity*=1-strength*.42;
      scene.fog.color.lerp(colors[2],strength);water.material.color.lerp(colors[3],strength);
      for(const cloud of clouds)cloud.material.opacity*=1-strength;
      overcast.material.opacity*=1-strength;
      lantern.position.copy(player.position);lantern.position.y+=1.4;
      lantern.intensity=strength*(3.25+.22*Math.sin(t*5));
      sparks.visible=strength>.01;
      for(const sprite of sparks.children)sprite.material.opacity=.8*strength;
      if(complete&&!boat)boat=makeBoat(scene,glow,texture);
      if(boat)boat(t,complete&&strength>.35);
    };
  }
  return {build,skyShader,boatX,boatZ};
})();
