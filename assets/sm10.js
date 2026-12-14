/*
 * Sm 10. Kontur, ristning och spelmaterial efter Pieter Kuipers Runestone Sm10.JPG.
 * https://commons.wikimedia.org/wiki/File:Runestone_Sm10.JPG
 * Bearbetning under CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/
 */
function createSm10(art,painted){
  // Höjd, vänster och höger kant i referensens koordinater (1280 × 1912).
  // Samma profil styr både modellens form och penselns arbetsyta.
  const profile=[
    [130,611,634],[141,584,672],[151,575,718],[169,559,756],
    [180,549,876],[193,534,893],[211,527,904],[219,463,908],
    [236,426,919],[266,370,933],[306,344,955],[352,316,978],
    [405,300,1002],[455,285,1025],[502,258,1049],[552,245,1070],
    [605,238,1087],[668,236,1101],[711,242,1108],[750,249,1102],
    [810,236,1094],[866,248,1087],[915,239,1078],[978,234,1071],
    [1037,225,1064],[1090,231,1059],[1144,229,1056],[1186,225,1052],
    [1238,226,1049],[1270,211,1044],[1333,209,1046],[1388,214,1041],
    [1411,220,1028],[1442,237,1024],[1476,250,1012],[1505,277,1004],
    [1551,295,1002],[1602,311,1009],[1652,318,1003],[1695,325,1013],
    [1747,322,1032],[1770,325,1042]
  ];
  const W=600,H=1120,X=x=>(x-170)*.625,Y=y=>(y-60)*.625;
  function sheet(){
    const c=document.createElement('canvas');c.width=W;c.height=H;return c;
  }
  const outline=new Path2D();
  for(const [y,x] of profile)outline.lineTo(X(x),Y(y));
  for(const [y,,x] of profile.slice().reverse())outline.lineTo(X(x),Y(y));
  outline.closePath();

  // Välvd framsida, brutna kanter och avsmalnande rygg. Djupet är uppskattat.
  const stone=new THREE.Group(),cols=22;
  const front=[],sides=[],uv=[],sideUV=[];
  for(const [row,left,right] of profile){
    const y=(1770-row)*1.15/1640;
    const x0=(left-660)*.572/899,x1=(right-660)*.572/899;
    const depth=.112*Math.min(1,.22+(x1-x0)*2.8);
    for(let i=0;i<=cols;i++){
      const t=i/cols,x=x0+(x1-x0)*t;
      const bevel=.34*Math.pow(Math.abs(2*t-1),5);
      const z=depth*(1-bevel+.04*Math.sin(x*28+y*11)+.02*Math.sin(x*9-y*41));
      front.push(x,y,z);
      uv.push(X(left+(right-left)*t)/W,1-Y(row)/H);
    }
    const edge=front.length-3*(cols+1);
    const section=[
      [x1,front.at(-1)],[x1+.005,depth*.24],[x1-.018,-depth*.64],
      [x1-(x1-x0)*.13,-depth],[x0+(x1-x0)*.17,-depth*.95],
      [x0+.012,-depth*.62],[x0-.003,depth*.22],[x0,front[edge+2]]
    ];
    let u=0;
    section.forEach(([x,z],i)=>{
      if(i)u+=Math.hypot(x-section[i-1][0],z-section[i-1][1]);
      sides.push(x,y,z);sideUV.push(u/.55,y/.55);
    });
  }
  function mesh(vertices,uvs,stride){
    const geo=new THREE.BufferGeometry(),indices=[];
    for(let j=1;j<profile.length;j++)for(let i=0;i<stride-1;i++){
      const a=(j-1)*stride+i,b=a+stride;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
    geo.setIndex(indices);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0xb6ab99}));
    m.castShadow=m.receiveShadow=true;stone.add(m);
    return m;
  }
  const shell=mesh(sides,sideUV,8),face=mesh(front,uv,cols+1);
  // Slut krönet med samma material som ryggen.
  const cap=new THREE.Mesh(new THREE.BufferGeometry(),shell.material);
  cap.castShadow=cap.receiveShadow=true;stone.add(cap);
  const rim=front.slice(0,3*(cols+1)).concat(sides.slice(3,21));
  const top=cap.geometry;
  top.setAttribute('position',new THREE.Float32BufferAttribute(rim,3));
  top.setAttribute('uv',new THREE.Float32BufferAttribute(rim.filter((_,i)=>i%3!==1).map(v=>v*3),2));
  top.setIndex(Array.from({length:rim.length/3-2},(_,i)=>[0,i+1,i+2]).flat());
  top.computeVertexNormals();
  stone.name='Sm 10';
  stone.position.set(33.6,0,3.55);stone.rotation.y=Math.PI/2;

  const worn=sheet(),mask=sheet(),red=sheet();
  const wornMap=new THREE.CanvasTexture(worn),redMap=new THREE.CanvasTexture(red);
  const glow=new THREE.CanvasTexture(mask);
  for(const map of [wornMap,redMap]){map.encoding=THREE.sRGBEncoding;map.anisotropy=4}
  function show(){
    face.material.color.set(0xffffff);
    face.material.map=painted()?redMap:wornMap;
    face.material.needsUpdate=true;
  }
  function buildPaintArea(photo){
    const g=red.getContext('2d');
    g.save();g.clip(outline);
    g.drawImage(photo,X(0),Y(0),800,1195);
    g.restore();
    // Rödfärgen i fotografiet avgör var penseln får fäste. Uteslut
    // den röda väggen och enstaka järnfärgade korn mellan ristningarna.
    const pixels=g.getImageData(0,0,W,H),d=pixels.data;
    const ink=new Uint8Array(W*H);
    // Avgränsa slingans utsida så att skuggorna vid foten och krönet
    // aldrig räknas som omålade runor.
    const band=new Path2D('M 673 313 L 819 350 L 823 424 Q 1078 520 1053 836 L 1006 1326 L 1041 1445 L 967 1460 L 959 1610 L 831 1610 L 831 1514 L 888 1490 L 865 1458 L 761 1458 L 760 1309 L 500 1409 L 346 1341 L 295 1185 L 281 1040 L 345 649 Q 392 430 648 400 Z');
    const mg=mask.getContext('2d');
    mg.save();mg.scale(.625,.625);mg.translate(-170,-60);
    mg.fill(band);mg.restore();
    const inside=mg.getImageData(0,0,W,H).data;
    for(let y=Y(312)|0;y<Y(1610);y++)for(let x=X(284)|0;x<X(1050);x++){
      const p=y*W+x,i=p*4,r=d[i],v=d[i+1],b=d[i+2];
      if(inside[i+3]&&d[i+3]===255&&v<115&&r-v>20&&r>v*1.38&&v-b<21)ink[p]=1;
    }
    const marks=mg.createImageData(W,H);
    for(let p=W;p<ink.length-W;p++){
      let count=0;
      for(let j=-W;j<=W;j+=W)count+=ink[p+j-1]+ink[p+j]+ink[p+j+1];
      if(count<(ink[p]?3:5))continue;
      const i=p*4;
      marks.data[i]=marks.data[i+1]=marks.data[i+2]=marks.data[i+3]=255;
      // Behåll skuggningen i spåret också när den gamla färgen är sliten.
      const grey=57+d[i]*.55+d[i+1]*.35;
      d[i]=grey+9;d[i+1]=grey;d[i+2]=grey-11;
    }
    mg.putImageData(marks,0,0);
    worn.getContext('2d').putImageData(pixels,0,0);
    wornMap.needsUpdate=redMap.needsUpdate=glow.needsUpdate=true;
    show();
  }
  const side=new THREE.TextureLoader().load(art.side);
  side.encoding=THREE.sRGBEncoding;
  side.wrapS=side.wrapT=THREE.MirroredRepeatWrapping;
  shell.material.color.set(0x829cbd);shell.material.map=side;
  const photo=new Image();
  photo.src=art.front;
  const ready=photo.decode().then(()=>buildPaintArea(photo));
  function sketch(g){
    const drawing=sheet(),ctx=drawing.getContext('2d');
    ctx.fillStyle='#64523c';ctx.drawImage(mask,0,0);
    ctx.globalCompositeOperation='source-in';ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='source-over';ctx.strokeStyle='#77644a';ctx.lineWidth=3;ctx.stroke(outline);
    g.drawImage(drawing,70,30,200,370);
  }
  return {stone,worn,mask,red,glow,show,ready,sketch,
    closeup:()=> (painted()?red:worn).toDataURL('image/webp',.9)};
}
