/* Kyrkbackens ljud skapas lokalt. Samma klocka styr ljuden och deras pauser. */
function churchyardSound(ac){
  const bus=ac.createGain();
  bus.gain.value=0;
  bus.connect(ac.destination);
  const random=(a,b)=>a+(b-a)*Math.random();
  const rate=ac.sampleRate;
  function sample(seconds,fill){
    const b=ac.createBuffer(1,Math.ceil(rate*seconds),rate);
    fill(b.getChannelData(0));
    return b;
  }
  function connect(gain,pan){
    if(!ac.createStereoPanner){gain.connect(bus);return}
    const p=ac.createStereoPanner();p.pan.value=pan;
    gain.connect(p).connect(bus);
  }
  function play(buffer,time,level,pan,pitch=1){
    const src=ac.createBufferSource(),gain=ac.createGain();
    src.buffer=buffer;src.playbackRate.value=pitch;
    gain.gain.value=level;
    src.connect(gain);
    connect(gain,pan);
    src.start(time);
  }

  // Hälen tar i först. Småsten rullar till när sulan skjuter ifrån.
  const steps=Array.from({length:6},()=>sample(.26,d=>{
    let low=0;
    for(let i=0;i<d.length;i++){
      const t=i/rate;
      low+=.075*(random(-1,1)-low);
      d[i]=(low+.054*Math.sin(2*Math.PI*(116-180*t)*t))*Math.exp(-25*t)*Math.min(1,t*240);
    }
  }));
  const crunch=steps.map(()=>sample(.26,d=>{
    for(let n=0;n<115;n++){
      const at=Math.floor(rate*((n<80 ? .01 : .115)+Math.random()**2*.09));
      const decay=random(180,580),f=random(700,5600),amp=random(.015,.095);
      for(let i=0;i<rate*.045;i++){
        const t=i/rate;
        d[at+i]+=amp*Math.exp(-decay*t)*(.6*Math.sin(6.283*f*t)+random(-1,1));
      }
    }
  }));
  function step(gravel,speed,side){
    if(!active)return;
    const i=Math.floor(Math.random()*steps.length),pitch=random(.9,1.1);
    const strength=speed>4 ? .37 : .27;
    play(steps[i],ac.currentTime,strength,side*.1,pitch);
    if(gravel>.02)play(crunch[i],ac.currentTime,strength*.78*gravel,side*.13,pitch);
  }

  // Två oberoende lövkronor med långsamma vindbyar.
  const leaves=[-1,1].map(side=>{
    const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
    src.buffer=sample(4,d=>{
      let flutter=0,low=0;
      for(let i=0;i<d.length;i++){
        flutter+=.002*(random(-1,1)-flutter);
        low+=.22*(random(-1,1)-low);
        d[i]=low*(.25+Math.abs(flutter)*14);
      }
    });
    src.loop=true;
    filter.type='bandpass';filter.frequency.value=side<0?1500:2300;filter.Q.value=.68;
    gain.gain.value=0;
    src.connect(filter).connect(gain);
    connect(gain,.68*side);
    src.start();
    return gain.gain;
  });

  // Kort anslag, träets resonans och en svag metallisk efterklang.
  const hammer=sample(.46,d=>{
    for(let i=0;i<d.length;i++){
      const t=i/rate;
      d[i]=random(-.65,.65)*Math.exp(-185*t);
      for(const [hz,amp,decay] of [[164,.24,27],[379,.18,60],[726,.14,49],[1750,.12,59],[3843,.062,22]])
        d[i]+=amp*Math.sin(2*Math.PI*hz*t)*Math.exp(-decay*t);
    }
  });
  // Korta fraser med böjda toner, drillar och andningspauser.
  const songs=[
    [[0,.21,1750,2350],[.26,.11,2200,1850],[.39,.16,1920,2650],[.59,.24,2390,1570]],
    [[0,.14,2470,2050],[.17,.09,1970,2610],[.29,.19,2200,2970],[.62,.12,3050,2250]],
    [[0,.26,1550,2110],[.32,.17,1960,1640],[.64,.21,1760,2420],[.87,.1,2480,3090],[1,.13,2600,2080]]
  ].map(notes=>sample(1.2,d=>{
    for(const [at,len,a,b] of notes){
      let phase=0;
      for(let i=0;i<len*rate;i++){
        const t=i/rate,u=t/len;
        phase+=2*Math.PI/rate*(a+(b-a)*u+135*Math.sin(u*4)+58*Math.sin(t*147));
        d[Math.round(at*rate)+i]=Math.sin(Math.PI*u)**.7*(Math.sin(phase)+.1*Math.sin(2*phase));
      }
    }
  }));
  let birdAt=0,workAt=0,hits=0,active=false,lastMix=-1;
  function update(enabled,pos,weather,dusk,quiet,now=ac.currentTime){
    if(enabled!==active){
      active=enabled;
      bus.gain.setTargetAtTime(active?1:0,now,active ? .35 : .035);
      if(active){birdAt=now+1.4;workAt=now+4.3;hits=0;lastMix=-1}
    }
    if(!active)return;
    const {x,z}=pos,{r:rain,w:wind}=weather;
    if(now-lastMix>.12){
      lastMix=now;
      const distance=Math.hypot(x-Math.max(-16.5,Math.min(x,32.5)),z-20.4);
      const volume=(.029+.065*wind)/Math.hypot(1,distance/13);
      leaves.forEach((g,i)=>g.setTargetAtTime(volume*(.85+.28*Math.sin(now*.81+i)+.18*Math.sin(now*1.7+3*i)),now,.23));
      bus.gain.setTargetAtTime(quiet ? .19 : 1,now,quiet ? .06 : .38);
    }
    if(quiet)return;
    if(now>=birdAt){
      birdAt=now+random(5,13);
      if(rain<.65)play(songs[Math.floor(Math.random()*songs.length)],now,random(.008,.015)*(1-rain)*(dusk ? .48 : 1),random(-.8,.8),random(.86,1.1));
    }
    if(now>=workAt){
      if(!hits)hits=Math.floor(random(2,5));
      workAt=now+(--hits?random(.32,.54):random(10,21));
      if(!dusk&&rain<.55){
        const level=random(.14,.21)/Math.hypot(1,Math.hypot(x+17,z-10.4)/10);
        const pitch=random(.94,1.04);
        play(hammer,now,level,0,pitch);
        play(hammer,now+.086,level*.18,.36,pitch);
      }
    }
  }
  return {update,step};
}
