/* Handritad sidovy i samma koordinater som landningsytorna.
   Staden målas en gång per skärmstorlek och glider långsammare än tornet. */
function scaffoldArt(canvas){
  let g=canvas.getContext('2d'),sky,night,w,h,scale;
  const pitch=138;
  const ink='#102331',wood='#63352c',honey='#efb258';
  const rect=(x,y,b,d,c)=>{g.fillStyle=c;g.fillRect(x,y,b,d)};
  function line(a,b,x,y,s,c){
    g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.lineWidth=s;g.strokeStyle=c;g.stroke();
  }
  function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  function poly(points,c){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill();
  }
  function gradient(y,end,...colors){
    const fill=g.createLinearGradient(0,y,0,end);
    colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));
    return fill;
  }
  function glow(x,y,r,c){
    const light=g.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,c);light.addColorStop(1,'#ffb64700');
    dot(x,y,r,light);
  }
  function city(){
    let seed=217;
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    sky=document.createElement('canvas');sky.width=canvas.width;sky.height=Math.ceil(canvas.height*1.25);
    const original=g;g=sky.getContext('2d');g.scale(scale,scale);
    const horizon=h*.72;
    rect(0,0,w,h*1.26,night?gradient(0,horizon,'#071334','#16416a','#717293','#f29872'):
      gradient(0,horizon,'#154869','#5b8297','#f2a574','#ffd37e'));
    for(let i=0;i<200;i++)dot(w*rnd(),rnd()*h*.46,.2+rnd()*.65,'#fff5cd90');
    const sx=w*.79,sy=h*.39;
    glow(sx,sy,140,'#ffe690a0');dot(sx,sy,24,'#fff6c4');
    for(let i=0;i<36;i++){
      const x=w*rnd(),y=h*(.12+rnd()*.5),len=55+rnd()*148;
      g.beginPath();g.ellipse(x,y,len,1+rnd()*3,-.03,0,Math.PI*2);
      g.fillStyle=i%2?'#fce5c330':'#9a69762b';g.fill();
    }
    for(let layer=0;layer<3;layer++){
      const col=['#84607270','#7049579a','#404057'][layer];
      for(let x=-5;x<w+10;x+=5){
        const y=horizon+layer*11-10*Math.sin(x/69+layer)-rnd()*6;
        rect(x,y,6,h,col);
      }
    }
    const lake=horizon+25;
    rect(0,lake,w,h,gradient(lake,lake+90,'#e5ad7f','#716d82','#24425c'));
    for(let i=0;i<210;i++)rect(w*rnd(),lake+rnd()*88,rnd()*36,.8,'#ffebc775');
    for(let layer=0;layer<3;layer++){
      for(let x=-50;x<w;){
        const width=23+rnd()*61,y=lake+58+layer*72-rnd()*43;
        const wall=['#705365','#41394c','#172d40'][layer];
        rect(x,y,width,h,wall);
        poly([[x-4,y],[x+10,y-17],[x+width-10,y-17],[x+width+4,y]],layer?'#283245':'#995350');
        rect(x+10,y-24,5,12,wall);
        for(let i=6;i<width-6;i+=11)for(let f=0;f<3;f++)rect(x+i,y+6+f*16,4,8,rnd()>.72?'#ffc273':'#192e42');
        x+=width+3;
      }
    }
    g=original;
  }
  function tower(){
    rect(97,-1060,226,1370,gradient(-1090,230,'#663f45','#382e3b','#192534'));
    for(let i=-38;i<=8;i++){
      const y=i*28;
      for(let j=0;j<4;j++){
        const x=105+j*55+(i%2)*6;
        rect(x,y,53,26,['#ac685526','#0000001f','#edaa7022'][(i*i+j*7)%3]);
        rect(x,y,50,.8,'#eac6922b');
      }
    }
    for(const x of [97,303]){
      rect(x,-1060,20,1370,'#2b2735');rect(x+17,-1060,3,1370,'#e6ab775e');
      for(let i=-8;i<2;i++)rect(x-3,i*pitch+13,26,8,'#141f30');
    }
    for(let i=0;i<7;i++){
      const y=-i*pitch-23;
      if(i===5){
        dot(210,y-33,49,ink);dot(210,y-33,44,'#c68653');dot(210,y-33,42,'#1c3545');
        for(let j=0;j<12;j++){
          g.save();g.translate(210,y-33);g.rotate(j*Math.PI/6);rect(-1,-39,2,7,honey);g.restore();
        }
        line(210,y-33,209,y-66,2,honey);line(210,y-33,196,y-16,3,honey);dot(210,y-33,4,honey);
      }else for(const x of [166,210,254]){
        const arch=(r,c)=>poly([[x-r,y],[x-r,y-57],[x,y-84],[x+r,y-57],[x+r,y]],c);
        arch(18,'#8a5546');arch(15,'#101e2e');
        for(let j=0;j<5;j++)rect(x-12,y-11-j*11,24,7,i%3===0?'#523946':'#293242');
        line(x,y,x,y-70,3,ink);
      }
    }
    rect(88,-1069,244,20,'#212b36');rect(88,-1071,244,4,honey);
    poly([[95,-1071],[210,-1310],[325,-1071]],'#153444');
    poly([[210,-1310],[325,-1071],[243,-1071]],'#346068');
    line(210,-1310,325,-1071,3,honey);line(210,-1310,210,-1338,3,honey);
    line(198,-1328,222,-1328,3,honey);
  }
  function timber(a,b,y){
    rect(a,y,b-a,14,ink);
    rect(a,y,b-a,9,gradient(y,y+10,'#b5723e','#693a2d'));
    rect(a,y,b-a,2.7,'#ffce79');
    for(let i=a+4;i<b-8;i+=16){
      rect(i,y+4,Math.min(11,b-i),1,'#391e25a6');
      dot(i,y+6,1.3,ink);
    }
    for(const x of [a,b-6])rect(x,y+3,6,9,'#432831');
  }
  function ladder(x,y){
    for(let i=1;i<12;i++){
      rect(x-12,y-i*11,24,4,wood);rect(x-12,y-i*11,24,1.3,honey);
    }
    for(const d of [-13,10]){
      rect(x+d,y-pitch-8,5,pitch+8,wood);rect(x+d+3,y-pitch-8,2,pitch+8,honey);
    }
  }
  function scaffold(c,floor,state,t){
    tower();
    for(const x of [9,74,341,406]){
      rect(x,-1018,8,1310,ink);rect(x+5,-1018,2,1310,'#c48654');
      for(let i=-1;i<8;i++){
        const y=-i*pitch;
        rect(x-2,y+2,12,12,ink);
        for(let j=0;j<3;j++)line(x-1,y+j*3+4,x+10,y+j*3+2,1.5,'#c88a5e');
      }
    }
    for(let i=0;i<8;i++){
      const y=-i*pitch;
      if(i<7){
        for(const x of [12,344]){
          line(x,y,x+64,y-pitch,5,'#452d32');line(x,y-pitch,x+64,y,4,'#352932');
        }
        ladder(i%2?35:385,y);
      }

      g.save();if(i%2){g.translate(420,0);g.scale(-1,1)}
      const segments=floor(i);
      segments.forEach(([a,b],n)=>{
        if(n===2&&(i===3||i===5)){
          for(const x of [a+3,b-3])line(x,y,x,y-pitch+8,1.6,'#efbb7f');
          rect(a,y+6,b-a,18,'#91604a');
          for(let x=a+6;x<b;x+=9)rect(x,y+6,2,18,'#502f2b');
          line(a,y+22,b,y+9,3,'#c4804a');
        }
        timber(a,b,y);
        if(n===0&&i!==7){
          for(let j=0;j<3;j++)line(b-18+j*6,y+9,b-14+j*6,y+2,3,'#ffcd70');
        }
      });
      if(i<7){
        const x=367;
        rect(x,y-52,2,52,wood);
        poly([[x,y-52],[x-24,y-49+Math.sin(t*4)*2],[x-17,y-43],[x-24,y-36],[x,y-38]],i<c.lvl?'#50d5b9':'#cc4934');
      }
      g.restore();
    }
    const y=-pitch*7;
    rect(192,y-6,36,6,ink);
    if(state.st===7&&!state.reply){
      glow(210,y-26,65+Math.sin(t*3)*7,'#ffae22f0');
      g.beginPath();g.arc(210,y-49,4,0,Math.PI*2);g.strokeStyle=ink;g.lineWidth=2;g.stroke();
      poly([[196,y-34],[206,y-41],[207,y-46],[213,y-46],[214,y-41],[224,y-34]],ink);
      rect(196,y-35,28,2,honey);
      poly([[198,y-33],[222,y-33],[220,y-10],[200,y-10]],ink);
      poly([[201,y-29],[210,y-32],[219,y-29],[217,y-11],[203,y-11]],gradient(y-32,y-11,'#cc6324','#ffcb50','#bc6220'));
      glow(210,y-21,14,'#fff8b6');
      poly([[210,y-15],[207,y-19],[211+Math.sin(t*5),y-28],[213,y-19]],'#fffbe0');
      rect(197,y-11,26,5,ink);rect(198,y-11,24,1.5,honey);
    }else{
      rect(191,y-29,38,23,wood);rect(192,y-28,36,2,honey);
      for(const x of [198,213]){
        line(x,y-10,x,y-23,2,honey);line(x,y-23,x+7,y-10,2,honey);line(x+7,y-10,x+7,y-23,2,honey);
      }
    }
  }
  function hero(c,t){
    const climbing=c.rise>0,air=!climbing&&!c.ground;
    const wave=climbing?Math.sin(c.rise*26):Math.sin(c.walk)*Math.min(1,Math.abs(c.vx)/150);
    g.save();g.translate(c.lvl%2?420-c.x:c.x,-c.lvl*pitch-c.y-c.rise*pitch);
    g.scale(c.face*(c.lvl%2?-1:1),1-c.landing*.7);
    const bob=air?0:Math.abs(wave)*1.6;
    g.translate(0,-bob);
    g.lineCap='round';
    function limb(x,y,k,l,u,v,size,color){
      line(x,y,k,l,size+2,ink);line(k,l,u,v,size+2,ink);
      line(x,y,k,l,size,color);line(k,l,u,v,size,color);
    }
    for(const side of [-1,1]){
      const stride=side*wave;
      const x=air?side*10:climbing?side*6:stride*12;
      const y=air?-8:climbing?-9+stride*6:-3+Math.min(0,stride*5);
      limb(side*3,-23,air?x+7:x*.6+3,y*.5-11,x,y,6,side===1?'#476382':'#284058');
      line(x-1,y,x+4,y,5,'#251d26');
    }
    const skin='#f8ba84';
    const arm=side=>{
      const x=climbing?side*10:air?side*17:-side*wave*11;
      const y=climbing?-43+side*wave*8:air?-36-side*7:-21-Math.abs(wave)*7;
      const elbowX=x*.65-3,elbowY=climbing?-36:-26;
      limb(0,-35,elbowX,elbowY,x,y,4,skin);
      line(0,-35,elbowX,elbowY,6,'#da8928');
      dot(elbowX,elbowY,3.3,'#ffbe53');dot(x,y,3,skin);
    };
    arm(-1);
    poly([[-8,-38],[5,-40],[9,-24],[-8,-21]],'#eca035');
    line(5,-38,-8,-24,2.5,wood);
    rect(-13,-29,11,11,'#75361e');rect(-14,-29,12,5,'#ac5325');rect(-9,-25,2,3,honey);
    dot(1,-46,8,skin);dot(8,-45,2,skin);
    if(!climbing)dot(6,-47,1.2,ink);
    for(const [x,y,r] of [[-5,-46,5],[-5,-51,6],[1,-54,5],[6,-53,4],[9,-52,3]])dot(x,y,r,'#723721');
    if(climbing)dot(1,-48,8,'#65301a');
    line(-5,-56,3,-58,1.3,'#ce703d');rect(-6,-40,12,3,'#ffc460');
    arm(1);g.restore();
  }
  return (c,floor,state)=>{
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const width=Math.round(canvas.clientWidth*dpr),height=Math.round(canvas.clientHeight*dpr);
    if(!width||!height)return;
    if(canvas.width!==width||canvas.height!==height||night!==!!state.dusk){
      canvas.width=width;canvas.height=height;night=!!state.dusk;
      scale=Math.min(width/468,height/365);w=width/scale;h=height/scale;city();
    }
    const t=Summer.reduced.matches?0:c.time;
    const level=c.lvl+c.rise;
    g.setTransform(1,0,0,1,0,0);
    g.drawImage(sky,0,Math.round(-height*(.22-level*.029)));
    g.scale(scale,scale);
    for(let i=0;i<7;i++){
      const x=(t*12+i*11)%(w+120)-50,y=h*.23+Math.sin(i*81)*18,wing=3*Math.sin(t*4+i);
      line(x-5,y-wing,x,y,1.3,ink);line(x,y,x+5,y-wing,1.3,ink);
    }
    g.save();g.translate((w-420)/2,h*.61+level*pitch);
    scaffold(c,floor,state,t);
    if(c.landing>0&&!Summer.reduced.matches){
      const f=1-c.landing/.13;
      for(let j=0;j<10;j++){
        const x=(c.lvl%2?420-c.x:c.x)+(j-4.5)*(1+f*6);
        dot(x,-c.lvl*pitch-1-Math.sin(f*Math.PI)*(5+j%3*3),1.6*(1-f),'#ffc378');
      }
    }
    hero(c,t);
    g.restore();
    const vignette=g.createRadialGradient(w/2,h*.5,h*.21,w/2,h*.5,Math.hypot(w,h)*.54);
    vignette.addColorStop(0,'#030d1900');vignette.addColorStop(1,'#041220aa');
    rect(0,0,w,h,vignette);
    rect(0,h*.72,w,h*.28,gradient(h*.72,h,'#07101c00','#051828e6'));
  };
}
