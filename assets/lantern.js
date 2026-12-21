// Sex blyinfattade rutor kring en oljebrännare. Samma stomme används i handen.
function sigfridLantern({bail=false}={}){
  const lamp=new THREE.Group();
  lamp.name="Sigfrids lykta";
  const brass=new THREE.MeshPhongMaterial({color:0xb67430,specular:0xffdc91,shininess:25,emissive:0x301505});
  const black=new THREE.MeshPhongMaterial({color:0x271e18,specular:0x806444,shininess:18});
  function add(shape,material,y=0){
    const part=new THREE.Mesh(shape,material);
    part.position.y=y;lamp.add(part);
    return part;
  }
  function texture(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'));
    const map=new THREE.CanvasTexture(c);map.encoding=THREE.sRGBEncoding;
    return map;
  }
  // Svarvade kanter med mörka spår och slitna åsar.
  function turn(points,material,n=32){
    return add(new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),n),material);
  }
  turn([[0,-.45],[.36,-.45],[.39,-.43],[.39,-.395],[.34,-.38],[.32,-.305],[.355,-.28],[0,-.28]],black);
  turn([[.39,-.435],[.398,-.42],[.39,-.411],[.39,-.4]],brass);
  turn([[.336,-.33],[.357,-.317],[.36,-.29],[.352,-.275],[.30,-.27]],brass);
  turn([[0,-.275],[.19,-.275],[.18,-.247],[.103,-.211],[.1,-.17],[.065,-.155],[0,-.155]],brass);
  turn([[.02,-.16],[.02,-.115],[0,-.115]],black,10);

  const roof=texture(512,256,g=>{
    const patina=g.createLinearGradient(0,0,0,256);
    ['#50331f','#23413c','#442b20','#251a16','#89532a'].forEach((c,i)=>patina.addColorStop(i/4,c));
    g.fillStyle=patina;g.fillRect(0,0,512,256);
    for(let i=0;i<3200;i++){
      g.fillStyle=i%2?'#e7bb6221':'#17120c40';
      g.fillRect(i*71%512,(i*i*13+i*5)%257,1,3+i%11);
    }
    for(let x=0;x<512;x+=32){
      g.fillStyle='#160f08aa';g.fillRect(x,0,5,256);
      g.fillStyle='#da9655';g.fillRect(x,0,1.8,256);
    }
  });
  turn([[0,.425],[.437,.425],[.438,.455],[.29,.515],[.189,.591],[.145,.642],[0,.642]],
    new THREE.MeshPhongMaterial({map:roof,specular:0x886848,shininess:19}),48);
  turn([[.41,.4],[.447,.415],[.447,.431],[.436,.441]],brass);
  turn([[.143,.63],[.165,.644],[.164,.658],[.125,.668],[.125,.74],[.168,.744],[.165,.766],[.07,.805],[0,.805]],black);
  turn([[.166,.741],[.176,.751],[.169,.764]],brass);
  turn([[.06,.795],[.068,.829],[.039,.86],[0,.86]],brass);
  if(bail){
    // Bygel med plats för hela handen. Origo för pendlingen ligger mitt i lädergreppet.
    const path=new THREE.CatmullRomCurve3([
      [-.23,1.31,0],[-.30,1.24,0],[-.25,1.06,0],[0,.85,0],[.25,1.06,0],[.30,1.24,0],[.23,1.31,0]
    ].map(a=>new THREE.Vector3(...a)));
    add(new THREE.TubeGeometry(path,32,.023,8),brass);
    lamp.userData.gripY=1.31;
    add(new THREE.CylinderGeometry(.047,.047,.47,12),black,1.31).rotation.z=Math.PI/2;
    for(const sign of [-1,1]){
      const end=add(new THREE.CylinderGeometry(.052,.052,.036,12),brass,1.31);
      end.position.x=sign*.222;end.rotation.z=Math.PI/2;
    }
  }else{
    add(new THREE.TorusGeometry(.136,.022,10,40),brass,.983);
    add(new THREE.TorusGeometry(.136,.023,8,24,Math.PI),black,.983);
  }

  const panels=texture(256,512,g=>{
    const glow=g.createRadialGradient(128,315,14,128,280,275);
    glow.addColorStop(0,'#ffd26720');glow.addColorStop(.51,'#ffb33477');glow.addColorStop(1,'#904417e6');
    g.fillStyle=glow;g.fillRect(0,0,256,512);
    g.fillStyle='#fff5bd55';
    g.fillRect(36,164,5,243);g.fillRect(46,156,2,123);
    const arch=new Path2D('M0 512V0H256V512H238V155Q238 111 128 53Q18 111 18 155V512Z');
    g.fillStyle='#302018';g.fill(arch);g.lineWidth=6;g.strokeStyle='#c58843';g.stroke(arch);
    g.fillStyle='#edbf66';
    for(const x of [37,219]){
      g.beginPath();g.arc(x,44,8,0,2*Math.PI);g.fill();
    }
    // Svalan från bjälken som kontur i överstycket.
    g.fill(new Path2D('M64 13 Q101 15 126 27 L139 22 L149 26 L192 11 L150 38 L129 40 L106 49 L114 36 Z'));
    g.fillStyle='#382317';g.fillRect(0,472,256,40);
    g.fillStyle='#dca659';g.fillRect(0,472,256,5);
    for(let x=16;x<256;x+=32){
      g.save();g.translate(x,493);g.rotate(Math.PI/4);g.fillRect(-6,-6,12,12);g.restore();
    }
  });
  panels.wrapS=THREE.RepeatWrapping;panels.repeat.x=6;
  const glass=add(new THREE.CylinderGeometry(.397,.332,.698,6,1,true,-Math.PI/6),
    new THREE.MeshBasicMaterial({map:panels,transparent:true,depthWrite:false,toneMapped:false}),.068);
  glass.renderOrder=3;
  for(let i=0;i<6;i++){
    const angle=(i-.5)*Math.PI/3;
    const post=add(new THREE.CylinderGeometry(.019,.016,.72,8),brass);
    post.position.set(.366*Math.sin(angle),.065,.366*Math.cos(angle));
    post.rotation.y=angle;post.rotation.x=.093;
  }
  lamp.rotation.y=.34;
  const carried=lamp.clone();
  carried.children[lamp.children.indexOf(glass)].material=new THREE.MeshBasicMaterial({map:panels,color:0x677c85,transparent:true,depthWrite:false});
  carried.scale.setScalar(.235);
  carried.position.set(-.04,-.56,0);
  carried.visible=false;

  const fire=texture(256,512,g=>{
    const bloom=g.createRadialGradient(128,275,0,128,275,198);
    bloom.addColorStop(0,'#fffada');bloom.addColorStop(.32,'#ffcb41cc');bloom.addColorStop(1,'#ff7b0000');
    g.fillStyle=bloom;g.fillRect(0,0,256,512);
    g.shadowColor='#ffae24';g.shadowBlur=22;g.fillStyle='#ffdc59';
    g.fill(new Path2D('M128 450C14 420 146 258 144 77C207 286 229 424 128 450'));
    g.fillStyle='#fffef1';
    g.fill(new Path2D('M128 451C73 429 130 332 140 217C168 332 200 440 128 451'));
  });
  const flame=new THREE.Sprite(new THREE.SpriteMaterial({map:fire,depthWrite:false,toneMapped:false}));
  flame.renderOrder=2;lamp.add(flame);
  function flicker(t){
    const f=Math.sin(t*5)+.46*Math.sin(t*13);
    flame.scale.set(.32,.615+.024*f,1);
    flame.position.set(.008*Math.sin(t*4),.104+.009*f,0);
    flame.material.rotation=.04*Math.sin(t*3);
  }
  flicker(0);
  return {lamp,carried,flicker,flame,glass};
}
