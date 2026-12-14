// Planera en väg på ett meterrutnät. Stanna vid närmaste nåbara punkt
// om spelaren klickar inuti ett hus. Hoppa över siktfria mellanpunkter.
function walkingPath(start,end,boxes,circles){
  const width=201, height=125;
  const index=(x,z)=>(z+80)*width+x+100;
  const point=i=>({x:i%width-100,z:Math.floor(i/width)-80});
  function free(x,z){
    for(const [a,b,c,d] of boxes)
      if(x>a-.51&&x<b+.51&&z>c-.51&&z<d+.51)return false;
    for(const [cx,cz,r] of circles)
      if((x-cx)**2+(z-cz)**2<(r+.51)**2)return false;
    return true;
  }
  function clear(a,b){
    const steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*5);
    for(let i=1;i<=steps;i++){
      if(!free(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps))return false;
    }
    return true;
  }
  if(end.x>=-100&&end.x<=100&&end.z>=-80&&end.z<=44&&clear(start,end))return [end];
  const distance=p=>(p.x-end.x)**2+(p.z-end.z)**2;
  const queue=[],parent=new Int32Array(width*height).fill(-1);
  let nearest=-1, best=Infinity;
  for(let z=Math.floor(start.z);z<=Math.ceil(start.z);z++){
    for(let x=Math.floor(start.x);x<=Math.ceil(start.x);x++){
      if(free(x,z)){const i=index(x,z);queue.push(i);parent[i]=i}
    }
  }
  for(let j=0;j<queue.length;j++){
    const i=queue[j],p=point(i),d=distance(p);
    if(d<best){nearest=i;best=d;if(d<=.51)break}
    for(const n of [i-1,i+1,i-width,i+width]){
      if(parent[n]!==-1)continue;
      const q=point(n);
      if(Math.abs(p.x-q.x)>1||!free(q.x,q.z))continue;
      parent[n]=i;queue.push(n);
    }
  }
  if(nearest<0)return [];
  const path=[];
  for(let i=nearest;;i=parent[i]){
    path.push(point(i));
    if(parent[i]===i)break;
  }
  if(end.x>=-100&&end.x<=100&&end.z>=-80&&end.z<=44&&best<4&&clear(path[0],end))path.unshift(end);
  const route=[];
  let from=start;
  for(let i=path.length-1;i>=0;i--){
    while(i>0&&clear(from,path[i-1]))i--;
    from=path[i];
    route.push(from);
  }
  return route;
}

// Mått i meter från blender/domkyrkan.py och stallning.py. Blender-y blir -z.
// Kroppens radie läggs till av rörelsen respektive vägplaneringen.
function churchFootprint(){
  const boxes=[
    [-23.28,-13.52,-10.68,10.68], // ställningen
    [-21.7,-21.1,10.68,10.85], // stegen
    [-14.5,22.5,-9.5,9.5], // långhusets sockel
    [22,33.12,-6,6], // kor med sockel
    [20.5,27.5,-11,-6], // sakristia
    [23.07,24.93,-11.18,-11], // dörr
    [33.12,33.72,3.25,3.85] // Sm 10
  ];
  for(let x=-11;x<=19;x+=6){
    boxes.push([x-.6,x+.6,9,10.6],[x-.6,x+.6,-10.6,-9]);
  }
  return boxes;
}

// En cirkel kan glida runt hörnet utan att fastna i en fyrkantig marginal.
function slideAroundBox(p,box,r){
  const [a,b,c,d]=box;
  if(p.x<=a-r||p.x>=b+r||p.z<=c-r||p.z>=d+r)return;
  const dx=p.x-Math.max(a,Math.min(b,p.x)),dz=p.z-Math.max(c,Math.min(d,p.z));
  const dist=Math.hypot(dx,dz);
  if(dist>0){
    if(dist<r){p.x+=dx*(r/dist-1);p.z+=dz*(r/dist-1)}
    return;
  }
  // Ett äldre sparläge kan ligga inne i en modell.
  const side=Math.min(p.x-a,b-p.x,p.z-c,d-p.z);
  if(side===p.x-a)p.x=a-r;
  else if(side===b-p.x)p.x=b+r;
  else if(side===p.z-c)p.z=c-r;
  else p.z=d+r;
}
