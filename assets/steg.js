/* Stegljud för båda kapitlen. Varje steg är en hälisättning och ett tåfrånskjut som
   spelas var för sig, så att takten följer farten och två steg aldrig låter likadant.

   steps({grus,gras,tra,sten},fart,sida): vikterna 0–1 blandar underlagen. */
function footsteps(ac,output){
  const rate=ac.sampleRate,VARIANTS=7;
  const random=(a,b)=>a+(b-a)*Math.random();
  const spread=(a,b)=>a*(b/a)**Math.random();// jämnt fördelat i oktaver

  // Ett korn: en kort brusstöt genom en resonans.
  function grain(d,at,hz,decay,level){
    const w=2*Math.PI*hz/rate,r=Math.exp(-1/(decay*rate)),a=2*r*Math.cos(w),b=-r*r;
    const start=Math.max(0,Math.floor(at*rate)),length=Math.min(d.length-start,Math.ceil(decay*7*rate));
    const burst=Math.max(2,Math.round(rate*.0007)),scale=level*(1-r)*(1.4+Math.sin(w));
    let y1=0,y2=0;
    for(let i=0;i<length;i++){
      const y=(i<burst?random(-1,1):0)+a*y1+b*y2;
      y2=y1;y1=y;d[start+i]+=y*scale*3;
    }
  }
  // Filtrerat brus med mjuk början och slut.
  function rustle(d,at,length,low,high,level,attack=.25){
    const lp=1-Math.exp(-2*Math.PI*high/rate),hp=1-Math.exp(-2*Math.PI*low/rate);
    const start=Math.floor(at*rate),n=Math.min(d.length-start,Math.floor(length*rate));
    let a=0,b=0,c=0,wander=1;
    for(let i=0;i<n;i++){
      const u=i/n;
      a+=lp*(random(-1,1)-a);b+=lp*(a-b);c+=hp*(b-c);
      if(i%180===0)wander=random(.55,1.3);
      d[start+i]+=(b-c)*level*wander*Math.min(1,u/attack)*(1-u)**1.7;
    }
  }
  function thud(d,at,hz,decay,level){
    const start=Math.floor(at*rate);
    for(let i=0;start+i<d.length;i++){
      const t=i/rate;
      d[start+i]+=level*Math.sin(2*Math.PI*hz*t*(1-.9*Math.min(t,.05)))*Math.exp(-t/decay)*Math.min(1,t*600);
    }
  }
  const ground={
    // Småsten trycks ihop under hälen och sprätter när tån skjuter ifrån.
    grus(d,toe){
      const count=toe?95:75,length=toe?.15:.085;
      thud(d,0,random(82,100),.016,toe?.05:.16);
      rustle(d,0,length*1.2,420,2600,toe?.5:.75,toe?.4:.08);
      for(let i=0;i<count;i++){
        const at=length*Math.random()**(toe?1.1:1.8);
        grain(d,at,spread(900,6800),spread(.0009,.0042),.62*Math.random()**2.6+.05);
      }
      for(let i=0;i<(toe?7:3);i++)grain(d,length+random(0,.1),spread(1800,5200),spread(.001,.003),random(.04,.17));
    },
    // Dämpad häl och strån som stryker mot skon.
    gras(d,toe){
      thud(d,0,random(92,112),.018,toe?.04:.12);
      rustle(d,0,toe?.19:.12,260,1500,toe?.42:.62,toe?.45:.18);
      rustle(d,toe?.01:.03,toe?.2:.13,1900,6200,toe?.3:.17,.5);
      for(let i=0;i<(toe?24:12);i++)grain(d,random(0,toe?.17:.1),spread(1500,5200),spread(.0006,.0018),random(.02,.1));
    },
    // Plankan svarar med några få låga egentoner.
    tra(d,toe){
      const board=random(.86,1.18),force=toe?.42:1;
      for(const [hz,decay,level] of [[118,.034,.2],[204,.036,.28],[342,.028,.26],[587,.018,.19],[960,.011,.13],[1510,.006,.08]])
        thud(d,0,hz*board*random(.97,1.03),decay,level*force*random(.7,1.15));
      grain(d,0,random(1500,2300),.0016,.4*force);
      rustle(d,.004,toe?.09:.05,500,2600,toe?.2:.13,.3);
    },
    // Lädersula mot sten: kort klack, nästan ingen botten.
    sten(d,toe){
      thud(d,0,random(120,150),.012,toe?.08:.22);
      for(const [hz,decay,level] of [[760,.0042,.55],[1650,.0028,.5],[2900,.0016,.3]])
        grain(d,random(0,.0012),hz*random(.9,1.12),decay,level*(toe?.32:1));
      rustle(d,.006,toe?.12:.05,900,4600,toe?.26:.12,.4);
      for(let i=0;i<8;i++)grain(d,random(.01,.1),spread(2500,6500),.0009,random(.02,.07));
    }
  };
  // Samma ljudstyrka för alla varianter, i förhållande till underlaget.
  const loudness={grus:.05,gras:.037,tra:.05,sten:.036};
  function render(kind,toe){
    const buffer=ac.createBuffer(1,Math.ceil(rate*.34),rate),d=buffer.getChannelData(0);
    ground[kind](d,toe);
    const n=Math.floor(rate*.1);
    let power=0,peak=0;
    for(let i=0;i<n;i++)power+=d[i]*d[i];
    const gain=loudness[kind]*(toe?.62:1)/Math.sqrt(power/n);
    for(let i=0;i<d.length;i++){
      d[i]*=gain*Math.min(1,(d.length-i)/(rate*.03));
      peak=Math.max(peak,Math.abs(d[i]));
    }
    if(peak>.9)for(let i=0;i<d.length;i++)d[i]*=.9/peak;
    return buffer;
  }
  const bank={};
  function pick(kind,toe){
    const key=kind+toe,b=bank[key]||(bank[key]={list:Array.from({length:VARIANTS},()=>render(kind,toe)),last:0});
    b.last=(b.last+1+Math.floor(Math.random()*(VARIANTS-1)))%VARIANTS;// aldrig samma två gånger i rad
    return b.list[b.last];
  }
  function play(buffer,time,level,pan,pitch,bright){
    const src=ac.createBufferSource(),gain=ac.createGain(),tone=ac.createBiquadFilter();
    src.buffer=buffer;src.playbackRate.value=pitch;
    tone.type='lowpass';tone.frequency.value=bright;
    gain.gain.value=level;
    src.connect(tone).connect(gain);
    if(ac.createStereoPanner){
      const p=ac.createStereoPanner();p.pan.value=pan;
      gain.connect(p).connect(output);
    }else gain.connect(output);
    src.start(time);
  }
  return (surface,speed,side)=>{
    const run=Math.min(1,Math.max(0,(speed-2)/3.6)),now=ac.currentTime+.002;
    const level=(.62+.5*run)*random(.82,1.12),pitch=random(.93,1.06)+.03*run+side*.012;
    const roll=(.135-.07*run)*random(.9,1.12);
    for(const [kind,weight] of Object.entries(surface)){
      if(weight<.04)continue;
      const share=level*Math.sqrt(Math.min(1,weight)),bright=5200+6500*run;
      play(pick(kind,false),now,share,side*.13,pitch,bright);
      play(pick(kind,true),now+roll,share*(.8+.3*run),side*.1,pitch*random(.96,1.05),bright*1.25);
    }
  };
}
