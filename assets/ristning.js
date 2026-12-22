/* Runor i trä och sten under ett rörligt ljus. Används av runpusslet i 1959 och budkaveln i 1008.
   Lyktan följer muspekaren. Skåran får ljus på sidan som vetter bort från lågan och skugga på den andra.
   Spelets egen bildslinga anropar tick(), så att inget ritas när rutorna är stängda. */
const Ristning=(()=>{
  const live=new Set(),still=matchMedia('(prefers-reduced-motion:reduce)');
  const FONT='"Noto Sans Runic",serif';
  const looks={
    tra:{groove:'#341a0c',edge:'#ffe2a6',shade:'#160903',read:'#ffd27a',glow:'#ff9c33',dark:'#3b2a20',warm:'#ffc66b'},
    sten:{groove:'#3a3430',edge:'#fff4dc',shade:'#14110f',read:'#c8402a',glow:'#ff7a4d',dark:'#2c3238',warm:'#ffdca0'}
  };

  // Granit med fläckar i flera storlekar och glittrande korn.
  function granite(g,w,h){
    let seed=1813;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    g.fillStyle='#a39a8c';g.fillRect(0,0,w,h);
    for(const [cw,ch,a] of [[14,4,.5],[48,12,.36],[150,34,.26]]){
      const n=document.createElement('canvas');n.width=cw;n.height=ch;
      const c=n.getContext('2d');
      for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const v=rnd();c.fillStyle=v<.34?'#6f675d':v<.6?'#b39c86':v<.85?'#cfc6b4':'#8b938f';c.fillRect(x,y,1,1)}
      g.globalAlpha=a;g.imageSmoothingEnabled=true;g.drawImage(n,0,0,w,h);
    }
    for(let i=0;i<9000;i++){
      const v=rnd();g.globalAlpha=.25+rnd()*.4;g.fillStyle=v<.45?'#3f3b38':v<.8?'#efe7d6':'#a56f58';
      const s=1+rnd()*2.6;g.fillRect(rnd()*w,rnd()*h,s,s*(.5+rnd()*.7));
    }
    // Lav och en gammal spricka
    for(let i=0;i<9;i++){
      const x=rnd()*w,y=rnd()<.5?rnd()*40:h-rnd()*40,r=14+rnd()*34;g.fillStyle=rnd()<.5?'#c3c39a':'#8a9478';
      for(let k=0;k<70;k++){const a=rnd()*6.28,d=r*Math.sqrt(rnd());g.globalAlpha=.3;g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.7,1+rnd()*4,0,7);g.fill()}
    }
    g.globalAlpha=.5;g.strokeStyle='#4a433d';g.lineWidth=2;g.beginPath();g.moveTo(w*.03,h*.2);
    for(let i=1;i<9;i++)g.lineTo(w*.03+i*w*.03,h*.2+i*7+rnd()*14);g.stroke();g.globalAlpha=1;
  }

  function create(canvas,{look='sten',base=granite,extra=null}={}){
    const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,c=looks[look];
    const ground=document.createElement('canvas');ground.width=w;ground.height=h;
    let built=false,glyphs=[],read=0,time=0,pointer=null,sparks=[],dirty=true;
    const lamp={x:w*.2,y:h*.15},sight={x:w*.2,y:h*.15};
    canvas.parentElement.addEventListener('pointermove',e=>{
      const r=canvas.getBoundingClientRect();
      pointer={x:(e.clientX-r.left)/r.width*w,y:(e.clientY-r.top)/r.height*h,t:time};
    });
    // Ett tecken består av flera penseldrag: ljus kant, skugga, skåra.
    function cut(path,x,y,state){
      const dx=x-sight.x,dy=y-sight.y,d=Math.hypot(dx,dy)||1,near=Math.max(.16,1-d/(w*.55)),k=2+3*(1-near);
      const ox=dx/d*k,oy=dy/d*k;
      g.globalAlpha=.25+.75*near;path(ox,oy,c.edge);
      g.globalAlpha=1;path(-ox*.5,-oy*.5,c.shade);
      path(0,0,c.groove);
      if(state>0){
        g.save();g.globalAlpha=state;g.shadowColor=c.glow;g.shadowBlur=(still.matches?10:10+5*Math.sin(time*3+x))*(look==='sten'?.5:1);
        path(0,0,c.read);g.restore();
      }
    }
    function draw(){
      if(!built){base(ground.getContext('2d'),w,h);built=true}
      g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(ground,0,0);
      const flick=still.matches?1:1+.03*Math.sin(time*11)+.02*Math.sin(time*17.3);
      const R=w*.46*flick;
      const shade=g.createRadialGradient(sight.x,sight.y,h*.1,sight.x,sight.y,R);
      shade.addColorStop(0,'#fff');shade.addColorStop(.45,'#cbbda6');shade.addColorStop(1,c.dark);
      g.globalCompositeOperation='multiply';g.fillStyle=shade;g.fillRect(0,0,w,h);
      const warm=g.createRadialGradient(sight.x,sight.y,0,sight.x,sight.y,R*.8);
      warm.addColorStop(0,c.warm+'88');warm.addColorStop(1,c.warm+'00');
      g.globalCompositeOperation='soft-light';g.fillStyle=warm;g.fillRect(0,0,w,h);
      g.globalCompositeOperation='source-over';
      g.textAlign='center';g.textBaseline='middle';g.lineJoin=g.lineCap='round';
      glyphs.forEach((q,i)=>{
        g.font=q.size+'px '+FONT;
        if(i===read){
          // Runan som ska läsas får ett mjukt sken bakom sig.
          const halo=g.createRadialGradient(q.x,q.y,0,q.x,q.y,q.size*.8);
          halo.addColorStop(0,'rgba(255,214,130,'+(.42+(still.matches?0:.14*Math.sin(time*3.4)))+')');halo.addColorStop(1,'rgba(255,214,130,0)');
          g.fillStyle=halo;g.fillRect(q.x-q.size,0,q.size*2,h);
        }
        q.state+=((i<read?1:0)-q.state)*(still.matches?1:.18);
        cut((ox,oy,col)=>{g.fillStyle=g.strokeStyle=col;g.lineWidth=q.size*.026;g.fillText(q.r,q.x+ox,q.y+oy);g.strokeText(q.r,q.x+ox,q.y+oy)},q.x,q.y,q.state);
      });
      if(extra)extra(g,cut);
      for(const p of sparks){g.globalAlpha=Math.min(1,p.t*2);g.fillStyle=look==='sten'?'#ffb08a':'#ffe2a0';g.fillRect(p.x-2,p.y-2,4,4)}
      g.globalAlpha=1;dirty=false;
    }
    const board={
      word(list,done=0){glyphs=list.map(q=>({state:0,...q}));read=done;glyphs.forEach((q,i)=>q.state=i<done?1:0);dirty=true},
      read(n){
        const q=glyphs[n-1];
        if(q&&n>read&&!still.matches)for(let i=0;i<26;i++){const a=Math.random()*6.28,v=30+Math.random()*190;sparks.push({x:q.x,y:q.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,t:.35+Math.random()*.7})}
        read=n;dirty=true;
      },
      tick(dt){
        if(!canvas.offsetParent&&!canvas.getClientRects().length)return;
        time+=dt;
        // Utan mus gungar lyktan långsamt över ytan, nära runan som ska läsas.
        const q=glyphs[Math.min(read,glyphs.length-1)],follow=pointer&&time-pointer.t<4;
        lamp.x=follow?pointer.x:(q?.x??w/2)-60+(still.matches?0:120*Math.sin(time*.7));
        lamp.y=follow?pointer.y:h*.2+(still.matches?0:30*Math.sin(time*1.1));
        const k=still.matches?1:1-Math.exp(-dt*7);
        sight.x+=(lamp.x-sight.x)*k;sight.y+=(lamp.y-sight.y)*k;
        sparks=sparks.filter(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;return p.t>0});
        if(!still.matches||dirty||follow)draw();
      },
      draw
    };
    live.add(board);
    document.fonts?.load('90px '+FONT,'ᚴ').then(()=>{dirty=true}).catch(()=>{});
    return board;
  }

  // Bokstaven lyfter från kortet och landar på sin plats under runan.
  function fly(from,to,text){
    if(still.matches||!from?.animate||!to)return;
    const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
    const el=document.createElement('span');el.className='flyRune';el.textContent=text;el.setAttribute('aria-hidden','true');
    (from.closest('dialog,.modal')||document.body).append(el);
    const x=a.left+a.width/2,y=a.top+a.height/2,dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
    el.style.left=x+'px';el.style.top=y+'px';
    el.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},
      {transform:`translate(calc(-50% + ${dx*.5}px),calc(-50% + ${dy*.55-26}px)) scale(1.35)`,opacity:1,offset:.55},
      {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.9)`,opacity:.2}],{duration:380,easing:'cubic-bezier(.3,.1,.3,1)'}).onfinish=()=>el.remove();
  }
  const nudge=el=>{el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad')};
  return {create,fly,nudge,tick(dt){for(const b of live)b.tick(dt)}};
})();
