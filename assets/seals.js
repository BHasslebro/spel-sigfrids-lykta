/* Tre sigill. Punkterna kan nås med pekskärm, mus eller tangentbord. */
function makeSeals(onSolve){
  const $=id=>document.getElementById(id);
  const panel=$('seal'),disc=$('disc'),hint=$('sealHint'),done=$('sealDone');
  const notes=[293.66,369.99,440,587.33,739.99];
  const titles=['Tecknet i gruset','De brutna linjerna','Svaret från sjön'];
  const runes=['ᚢ','ᛋ','ᛘ'];
  const names=['Unaman','Sunaman','Vinaman'];
  const clues=[
    'En röst viskar ”Unaman”. När du lyfter handen har dagen blivit skymning. Ett eko svarar från porten där solen går ner.',
    '”Sunaman.” En andra röst svarar den första. Bortom södra grinden hör du åror slå i vattnet.',
    '”Vinaman.” Tre namn, precis som i sägnen om Sigfrids systersöner. Ute på sjön glider tre ljus fram ur dimman.'
  ];
  let stage,solved,index,sequence,timers=[],pointer=null;
  const timer=(fn,ms)=>timers.push(setTimeout(fn,ms));
  function clear(){
    timers.forEach(clearTimeout);timers=[];pointer=null;
  }
  panel.addEventListener('close',clear);
  function node(x,y,label,hit){
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',label);
    button.style.left=x/3+'%';button.style.top=y/3+'%';
    button.className='starNode';
    button.onclick=hit;disc.append(button);
    return button;
  }
  function pattern(){
    let ticks='';
    for(let i=0;i<60;i++)ticks+='<path d="M150 14 v'+(i%5===0?10:4)+'" transform="rotate('+i*6+' 150 150)"/>';
    return '<svg class="rim" viewBox="0 0 300 300" aria-hidden="true"><g fill="none" stroke="#e9b86c">'+
      '<circle cx="150" cy="150" r="146"/><circle cx="150" cy="150" r="139"/>'+ticks+
      '<circle cx="150" cy="150" r="121" stroke-opacity=".6"/><path opacity=".36" d="M150 30L254 210H46Z M150 270L46 90H254Z"/>'+
      '<circle cx="150" cy="150" r="104" stroke-dasharray="1 6"/></g></svg>';
  }
  function finish(){
    if(solved)return;
    solved=true;clear();
    Lykta.play([notes[0],notes[2],notes[3],notes[4]],.055);
    disc.classList.add('kindled');
    disc.innerHTML=pattern()+'<span class="litRune">'+runes[stage]+'</span>';
    $('sealTitle').textContent=names[stage];
    hint.textContent=clues[stage];
    done.hidden=false;
    done.textContent=stage===2?'Se ut över sjön':'Fortsätt';
    $('again').hidden=$('assist').hidden=true;
    done.focus({preventScroll:true});
    onSolve(stage);
  }
  function trace(){
    const coords=[[96,223],[96,74],[168,104],[204,160],[204,223]];
    const paths=coords.map(p=>p.join(','));
    disc.insertAdjacentHTML('beforeend','<svg class="rim trace" viewBox="0 0 300 300" aria-hidden="true"><polyline points="'+paths.join(' ')+'"/><polyline id="engraved"/></svg>');
    const buttons=coords.map(([x,y],i)=>node(x,y,'Punkt '+(i+1),()=>choose(i)));
    buttons[0].classList.add('light');
    hint.textContent='Börja vid ljuset. Dra längs linjen eller tryck på punkterna i tur och ordning.';
    function choose(i){
      if(solved||i!==index)return;
      buttons[i].classList.add('set');buttons[i].classList.remove('light');
      $('engraved').setAttribute('points',paths.slice(0,++index).join(' '));
      Lykta.play([notes[i]],.035);
      if(index===coords.length){pointer=null;timer(finish,260)}

    }
    const sample=e=>{
      if(pointer!==e.pointerId||!coords[index])return;
      const r=disc.getBoundingClientRect();
      const x=(e.clientX-r.left)*300/r.width,y=(e.clientY-r.top)*300/r.height;
      if(Math.hypot(x-coords[index][0],y-coords[index][1])<31)choose(index);
    };
    disc.onpointerdown=e=>{
      if(!e.isPrimary||solved)return;
      pointer=e.pointerId;disc.setPointerCapture(pointer);sample(e);
    };
    disc.onpointermove=sample;
    disc.onpointerup=disc.onpointercancel=()=>{pointer=null};
  }
  function rotate(){
    hint.textContent='Vrid de tre delarna med ett tryck i taget. Bind ihop punkterna överst och nederst.';
    const pieces=['M100 48V116','M100 116L200 184','M200 184V252'];
    const angles=[1,3,2];
    disc.insertAdjacentHTML('beforeend','<svg class="rim trace" viewBox="0 0 300 300" aria-hidden="true"><path stroke-dasharray="4 7" d="'+pieces.join(' ')+'"/><circle cx="100" cy="48" r="6"/><circle cx="200" cy="252" r="6"/></svg>');
    let complete=false;
    pieces.forEach((path,i)=>{
      const x=[100,150,200][i],y=82+68*i;
      const b=node(x,y,'Vrid del '+(i+1),()=>{
        if(solved||complete)return;
        angles[i]++;sync();
        Lykta.play([angles[i]%4===0?notes[i+1]:196],.034);
        if(angles.every(a=>a%4===0)){complete=true;timer(finish,340)}
      });
      b.className='stoneWheel';
      b.innerHTML='<svg viewBox="0 0 300 300" aria-hidden="true"><path d="'+path+'"/><circle cx="'+x+'" cy="'+y+'" r="5"/></svg>';
      function sync(){
        b.style.setProperty('--turn',angles[i]*45+'deg');
        b.firstElementChild.style.left=-x/300*100/.30+50+'%';
        b.firstElementChild.style.top=-y/300*100/.30+50+'%';
        b.setAttribute('aria-pressed',String(angles[i]%4===0));
      }
      sync();
    });
  }
  function echo(){
    const coords=[[76,176],[150,88],[224,176]];
    sequence=[0,2,1,2];
    const buttons=coords.map(([x,y],i)=>{
      const b=node(x,y,['Vänster','Överst','Höger'][i],()=>press(i));
      b.textContent=['ᚢ','ᛋ','ᛘ'][i];b.classList.add('echoNote');
      return b;
    });
    let ready=false,help=false;
    function suggest(){
      for(const [i,b] of buttons.entries())b.classList.toggle('suggest',help&&ready&&i===sequence[index]);
    }
    $('assist').onclick=()=>{help=true;$('assist').hidden=true;suggest()};
    function pulse(i){
      const b=buttons[i];b.classList.add('light');Lykta.play([notes[i*2]],.06);
      timer(()=>b.classList.remove('light'),410);
    }
    function play(){
      clear();index=0;ready=false;suggest();
      buttons.forEach(b=>b.classList.remove('light'));
      hint.textContent='Se och lyssna. Fyra toner hörs från sjön.';
      sequence.forEach((i,j)=>timer(()=>pulse(i),470+670*j));
      timer(()=>{
        ready=true;
        hint.textContent='Svara genom att trycka i samma ordning.';
        suggest();
      },3100);
    }
    function press(i){
      if(!ready||solved)return;
      if(i!==sequence[index]){
        ready=false;suggest();$('assist').hidden=help;
        hint.textContent='Tonen klingar av. Lyssna efter ordningen igen.';
        Lykta.play([196,146.83],.04);timer(play,1350);return;
      }
      pulse(i);index++;
      hint.textContent='Din melodi   '+ '◆ '.repeat(index)+'◇ '.repeat(4-index);
      if(index===4){ready=false;suggest();$('again').hidden=$('assist').hidden=true;timer(finish,350)}
      else suggest();
    }
    $('again').onclick=play;$('again').hidden=false;play();
  }
  function open(which){
    clear();stage=which;index=0;solved=false;
    $('sealNumber').textContent='De tre lågorna  ·  '+(stage+1)+' av 3';
    $('sealTitle').textContent=titles[stage];
    done.hidden=$('again').hidden=$('assist').hidden=true;
    disc.classList.remove('kindled');
    disc.onpointerdown=disc.onpointermove=disc.onpointerup=disc.onpointercancel=null;
    disc.innerHTML=pattern();
    [trace,rotate,echo][stage]();
    panel.showModal();
  }
  done.onclick=()=>panel.close();
  return open;
}
