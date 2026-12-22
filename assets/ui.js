// Shared controls, chimes and preferences. Storage may be disabled in private tabs.
const Lykta = (() => {
  const paths = {
    play:'<path fill="currentColor" d="M6 4.5q0-2 1.8-1l12 7.3q1.6 1.2 0 2.4l-12 7.3q-1.8 1-1.8-1Z"/>',
    map:'<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"/>',
    book:'<path d="M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5h-1m0 5h2m-1-9v.4"/>',
    full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
    exit:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q3.5 4 0 8m3-11q6 7 0 14"/>',
    muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
    close:'<path d="M5 5l14 14m0-14L5 19"/>',
    plus:'<path d="M4 12h16M12 4v16"/>', minus:'<path d="M4 12h16"/>',
    center:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',
    eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',
    pin:'<path d="M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12Z"/><circle cx="12" cy="10" r="3"/>',
    bag:'<rect x="4" y="6" width="16" height="15" rx="4"/><path d="M9 6V3h6v3m-7 8h8v4H8zM9 10h6"/>',
    mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M3 6l9 7 9-7"/>',
    church:'<path d="M3 21V10L7 2l4 8v11m2 0V10l4-8 4 8v11H3M7 12v3m10-3v3"/>',
    next:'<path d="M9 5l7 7-7 7"/>',
    lamp:'<circle cx="12" cy="4" r="2.5"/><path d="M4 10h16l-8-4zM6 10l1 10h10l1-10M5 22h14m-7-9-1 3 1 1 1-1z"/>'
  };
  const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+paths[key]+'</svg>';
  function read(key) {try {return JSON.parse(localStorage.getItem(key))} catch {return null}}
  function store(key, value) {try {localStorage.setItem(key,JSON.stringify(value))} catch {}}
  let sound = read('lykta-ljud') !== false, ctx;
  function play(notes=[392], volume=.06,durations) {
    if(!sound || !window.AudioContext || navigator.userActivation?.hasBeenActive===false) return;
    ctx ??= new AudioContext();
    if(ctx.state==='suspended') ctx.resume();
    notes.forEach((hz,i)=>{
      const t=ctx.currentTime+i*(durations ? .26 : .14),length=durations?.[i]??1.6;
      for(const ratio of [1,2.01]){
        const osc=ctx.createOscillator(), gain=ctx.createGain();
        osc.frequency.value=hz*ratio;
        gain.gain.setValueAtTime(0,t);
        gain.gain.linearRampToValueAtTime(volume/(ratio**2),t+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,t+length);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);osc.stop(t+length+.05);
      }
    });
  }
  function toggle(btn, glyph, label) {
    btn.innerHTML=icon(glyph);
    btn.title=label;
    btn.setAttribute('aria-label',label);
  }
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  const mute=document.querySelector('#audio'), full=document.querySelector('#fullscreen');
  if(mute){
    function sync(){toggle(mute,sound?'sound':'muted',sound?'Stäng av ljudeffekter':'Slå på ljudeffekter')}
    mute.onclick=()=>{sound=!sound;store('lykta-ljud',sound);sync();play([440,659]);window.dispatchEvent(new Event('ljud'))};
    window.addEventListener('pageshow',()=>{sound=read('lykta-ljud')!==false;sync()});
    sync();
  }
  if(full){
    full.hidden=!document.fullscreenEnabled;
    full.onclick=async()=>{
      try{if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen()}catch{full.hidden=true}
    };
    document.addEventListener('fullscreenchange',()=>document.fullscreenElement?toggle(full,'exit','Avsluta helskärm'):toggle(full,'full','Helskärm'));
  }
  document.querySelectorAll('[data-open]').forEach(btn=>btn.onclick=()=>{
    play([330,494]);
    document.getElementById(btn.dataset.open).showModal();
  });
  // Efter ett snabbt svep sväljer Chromium nästa tryck. Avbryt draget där touch-action redan stänger av rullningen.
  document.addEventListener('touchmove',e=>{
    if(!e.cancelable)return;
    let el=e.target,action='auto';
    for(;el instanceof Element&&action==='auto';el=el.parentElement)action=getComputedStyle(el).touchAction;
    if(action==='none')e.preventDefault();
  },{passive:false});
  document.querySelectorAll('dialog').forEach(d=>{
    d.querySelector('.close').onclick=()=>d.close();
    d.addEventListener('click',e=>{if(e.target===d){
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)d.close();
    }});
  });
  function webgl(){
    if(document.getElementById('cv').getContext('webgl2',{antialias:true})||document.getElementById('cv').getContext('webgl',{antialias:true}))return true;
    document.body.innerHTML='<main class="fallback"><div><h1>3D saknas i webbläsaren</h1><p>Aktivera WebGL eller spela i 2D.</p><a href="wexio-2d.html">Spela Stadens bud</a> · <a href="index.html">Huvudmeny</a></div></main>';
    return false;
  }
  return {read,store,icon,play,webgl,get sound(){return sound}};
})();
