/* Spårtavlan i Vem ringde? och Vilken Gunnar?. Varje spår är ett papper med en teckning.
   Klicka på två papper eller dra en tråd från det ena till det andra. */
const Sparvav=(()=>{
  const ink='fill="none" stroke="#4a2c1c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const art={
    kavel:`<path d="M8 40 82 22l3 13L11 54z" fill="#c98f4e"/><g ${ink}><path d="M8 40 82 22l3 13L11 54zM24 38v10M24 42l6-4M37 34v11M37 34l7 3v7M52 31v10M52 36l6-3M68 28v8c0 5-7 5-7 0"/></g>`,
    ylva:`<path d="M14 58C30 40 52 20 80 8l3 4C58 25 36 43 18 61z" fill="#c98f4e"/><path d="M52 47c8-8 18-8 25 0-7 8-17 8-25 0zm25 0 8-6v12z" fill="#8fb0ad"/><g ${ink}><path d="M14 58C30 40 52 20 80 8l3 4C58 25 36 43 18 61zM80 9c3 10-2 18-9 27M52 47c8-8 18-8 25 0-7 8-17 8-25 0zM77 47l8-6v12zM58 46h.5"/></g>`,
    bat:`<path d="M14 44h64c-4 12-12 16-32 16S18 56 14 44z" fill="#a96c3a"/><path d="M48 8c14 8 18 18 17 30H48z" fill="#e3c08a"/><path d="M52 11v27M58 16v22" stroke="#a5432e" stroke-width="4"/><g ${ink}><path d="M14 44h64c-4 12-12 16-32 16S18 56 14 44zM47 44V6M48 8c14 8 18 18 17 30H48M8 65c7-4 12-4 19 0s12 4 19 0 12-4 19 0 12 4 19 0"/></g>`,
    kniv:`<path d="M34 42 78 10c4 10-8 28-36 40z" fill="#c3ccca"/><path d="M34 42 14 56l5 8 23-14z" fill="#8a5630"/><path d="M62 24c4 3 2 9-3 9-3-1-3-6 3-9z" fill="#a5432e"/><g ${ink}><path d="M34 42 78 10c4 10-8 28-36 40zM34 42 14 56l5 8 23-14zM22 51l4 8M68 55a6 6 0 0 1 11 0M74 47a6 6 0 0 1 11 0"/></g>`,
    kalk:`<path d="M30 8h36c1 18-5 26-18 26S29 26 30 8zM44 34h8v14l13 12H31l13-12z" fill="#cfd5cf"/><g ${ink}><path d="M30 8h36c1 18-5 26-18 26S29 26 30 8zM44 34v14L31 60h34L52 48V34M31 17h34M41 41h14M74 14l6-3M76 24h7"/></g>`,
    bell:`<path d="M30 48c8-6 5-26 18-28 13 2 10 22 18 28z" fill="#d9a441"/><path d="M44 5h8v15h-8z" fill="#7a4526"/><g ${ink}><path d="M30 48c8-6 5-26 18-28 13 2 10 22 18 28zM44 5h8v15h-8zM42 48c1 8 11 8 12 0M20 30c-4 5-4 12 0 17M76 30c4 5 4 12 0 17"/></g>`,
    ledger:`<path d="M24 8h48v52H24z" fill="#f4e4bd"/><path d="M24 8h48v9H24z" fill="#a5432e"/><g ${ink}><path d="M24 8h48v52H24zM24 17h48M31 27h16M31 36h34M31 45h26M31 53h30M56 24l4 4 8-8"/></g>`,
    lesson:`<path d="M12 10h72v42H12z" fill="#3f5a4d"/><path d="M22 24h26M22 33h40M22 42h18" stroke="#f3ecd8" stroke-width="2.4" stroke-linecap="round"/><g ${ink}><path d="M12 10h72v42H12zM8 52h80M58 58h12"/></g>`,
    mason:`<path d="M46 26 84 36 50 54z" fill="#b8c2c2"/><path d="M10 14l22 9-3 8-22-9z" fill="#8a5630"/><g ${ink}><path d="M46 26 84 36 50 54zM10 14l22 9-3 8-22-9zM31 27c6 1 8 6 16 12M62 60h20M56 66h30"/></g>`
  };
  const sketch=id=>art[id]?'<svg class="sketch" viewBox="0 0 96 70" aria-hidden="true">'+art[id]+'</svg>':'';

  function board(list){
    const NS='http://www.w3.org/2000/svg';
    const wrap=document.createElement('div');wrap.className='clueBoard';
    list.before(wrap);wrap.append(list);
    const svg=document.createElementNS(NS,'svg');svg.classList.add('thread');svg.setAttribute('aria-hidden','true');
    const paths=['cast','yarn','twist'].map(c=>{const p=document.createElementNS(NS,'path');p.setAttribute('class',c);svg.append(p);return p});
    wrap.append(svg);
    let drag=null,swallow=null,shown='';
    const cards=()=>[...list.children];
    const picked=()=>cards().filter(c=>c.getAttribute('aria-pressed')==='true');
    function pin(card){
      const a=wrap.getBoundingClientRect(),b=card.getBoundingClientRect();
      return [b.left-a.left+b.width/2,b.top-a.top+11];
    }
    function draw(a,b){
      if(!a||!b){paths.forEach(p=>p.setAttribute('d',''));return}
      const sag=16+Math.hypot(b[0]-a[0],b[1]-a[1])*.13;
      const d=`M${a}Q${(a[0]+b[0])/2} ${(a[1]+b[1])/2+sag} ${b}`;
      paths.forEach(p=>p.setAttribute('d',d));
    }
    function refresh(mood=wrap.dataset.mood||''){
      wrap.dataset.mood=mood;
      const p=picked(),key=p.map(c=>cards().indexOf(c)).join('-');
      if(p.length===2)draw(pin(p[0]),pin(p[1]));else draw();
      // Tråden dras ut första gången paret syns.
      if(p.length===2&&key!==shown&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
        for(const el of paths.slice(0,2)){const n=el.getTotalLength();el.animate?.([{strokeDasharray:n,strokeDashoffset:n},{strokeDasharray:n,strokeDashoffset:0}],{duration:420,easing:'ease-out'})}
      shown=p.length===2?key:'';
    }
    list.addEventListener('pointerdown',e=>{
      const card=e.target.closest('button');
      if(!card||card.disabled||e.pointerType==='touch'||e.button)return;
      drag={card,x:e.clientX,y:e.clientY,on:false,over:null};
    });
    addEventListener('pointermove',e=>{
      if(!drag)return;
      if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
      if(!drag.on){drag.on=true;wrap.dataset.mood='';wrap.classList.add('pulling')}
      const r=wrap.getBoundingClientRect(),over=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
      drag.over?.classList.remove('over');
      drag.over=over&&over!==drag.card&&list.contains(over)&&!over.disabled?over:null;
      drag.over?.classList.add('over');
      draw(pin(drag.card),drag.over?pin(drag.over):[e.clientX-r.left,e.clientY-r.top]);
    });
    const drop=e=>{
      if(!drag)return;
      const {card,on,over}=drag;drag=null;
      if(!on)return;
      wrap.classList.remove('pulling');over?.classList.remove('over');
      swallow=e.type==='pointerup'?card:null;setTimeout(()=>swallow=null,0);
      if(over){
        swallow=null;
        for(const c of picked())if(c!==card)c.click();
        if(card.getAttribute('aria-pressed')!=='true')card.click();
        over.click();
      }else refresh();
    };
    addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
    // Släpper man tråden över samma papper ska det inte räknas som ett klick.
    list.addEventListener('click',e=>{if(swallow&&swallow.contains(e.target)){swallow=null;e.stopPropagation();e.preventDefault()}},true);
    new ResizeObserver(()=>refresh()).observe(list);
    return {refresh};
  }
  return {board,sketch};
})();
