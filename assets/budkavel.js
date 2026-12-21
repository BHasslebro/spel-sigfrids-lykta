/* Runradskortet och de första spåren i Vilken Gunnar? */
const Budkavel=(()=>{
  const inscription='ᚴᚢᚾᛅᚱᚴᛅᛚᛅᚱ';
  const traces={
    kavel:['Budkaveln','”Gunnar kallar.” Under orden finns en krok.'],
    ylva:['Ylvas ord','Gunnar kan inte rista runor. Ylva har sett honom försöka.'],
    bat:['Båtens märke','Gunnar märker det han äger med en båt med segel.'],
    kniv:['Tykes kniv','Det röda på eggen är fiskblod. Fjäll sitter kvar vid skaftet.'],
    kalk:['Silverkalken','Gröpe frågade Unaman hur mycket silvret väger.']
  };
  const reasons={
    ylva:'Ylvas bror kan inte rista runor. Vem har då skrivit hans namn?',
    bat:'På budkaveln finns en krok. Gunnar skulle ha ristat en båt.'
  };
  const $=id=>document.getElementById(id);
  const x=i=>140+i*88+(i>=5?60:0);

  // Samma snidade yta på käppen i kyrkdörren och i spelarens närbild.
  function carve(canvas){
    const c=canvas.getContext('2d');
    let seed=1057;
    const random=()=>(seed=seed*16807%2147483647)/2147483647;
    const wood=c.createLinearGradient(0,0,0,264);
    ['#58331e','#e7b877','#f6d29a','#c98a4f','#764024','#301e18'].forEach((col,i)=>wood.addColorStop(i/5,col));
    c.fillStyle=wood;c.fillRect(0,0,1280,264);
    for(let i=0;i<800;i++){
      const y=random()*264,a=random()*1400-380;
      c.beginPath();c.moveTo(a,y);
      c.bezierCurveTo(a+160,y-22*random(),a+240,y+17*random(),a+120+random()*620,y-5);
      c.strokeStyle=i%3?'#5c240e22':'#fff3c633';c.lineWidth=random()*3;c.stroke();
    }
    for(const a of [42,1205])for(let i=0;i<4;i++){
      const b=a+i*10;
      c.beginPath();c.moveTo(b,0);c.lineTo(b+9,264);
      for(const [w,col] of [[12,'#452515'],[8,'#97602d'],[3,'#daac64']]){
        c.lineWidth=w;c.strokeStyle=col;c.stroke();
      }
    }
    c.font='124px "Noto Sans Runic"';c.textAlign='center';c.textBaseline='middle';
    for(const [dy,col] of [[4,'#ffe0a2'],[0,'#452312']]){
      c.fillStyle=col;c.strokeStyle=col;c.lineWidth=3;
      [...inscription].forEach((r,i)=>{
        c.fillText(r,x(i),128+dy);
        c.strokeText(r,x(i),128+dy);
      });
      c.beginPath();c.moveTo(1126,64+dy);c.lineTo(1126,161+dy);
      c.bezierCurveTo(1126,209+dy,1055,209+dy,1055,151+dy);
      c.lineTo(1074,169+dy);c.lineWidth=11;c.stroke();
    }
  }

  function create({K,save,ui,release,read,tone}){
    const panel=$('staff'),canvas=$('carving');
    carve(canvas);
    document.fonts.load('124px "Noto Sans Runic"','ᚴ').then(()=>carve(canvas));
    const progress=()=>K.runor||0;
    function draw(){
      const i=progress(),done=i===inscription.length;
      $('runeCard').hidden=done;
      $('meaning').hidden=!done;
      $('runeHelp').textContent=done?'En runa kan stå för flera ljud. Dubbla bokstäver skrivs bara en gång. Vad står det?':
        'Hitta den markerade runan på kortet. '+i+' av 10 lästa.';
      $('letters').replaceChildren(...[...inscription].map((r,n)=>{
        const slot=document.createElement('span');
        slot.style.left=x(n)/12.8+'%';
        slot.textContent=n<i?R2L[r]:'';
        if(i===n)slot.className='current';
        return slot;
      }));
    }
    for(const [r,letter] of FUTH){
      const key=document.createElement('button');
      key.innerHTML='<span>'+r+'</span>'+letter;
      key.setAttribute('aria-label','Runan '+letter);
      key.onclick=()=>{
        if(inscription[progress()]!==r){
          $('runeHelp').textContent='Titta på streckens riktning. Försök igen med '+inscription[progress()]+'.';
          tone(146,.2);return;
        }
        K.runor=progress()+1;save();draw();tone(K.runor===5?587:392,.13);
        if(!$('meaning').hidden)$('meaning').firstElementChild.focus();
      };
      $('runes').append(key);
    }
    for(const button of $('meaning').children)button.onclick=()=>{
      if(button.value!=='kalar'){
        $('runeHelp').textContent='Det andra ordet börjar med k. Prova att läsa l två gånger.';
        tone(146,.2);return;
      }
      panel.close();tone(587,.55);read();
    };
    function inspect(){
      release();draw();panel.showModal();
      if(!$('meaning').hidden)$('meaning').firstElementChild.focus();
    }

    function journal(){
      const board=$('inquiry');
      board.hidden=!K.spar?.kavel;
      if(board.hidden)return;
      const result=$('deduction'),keep=$('keepPair'),list=$('traces');
      let pair=[];
      function update(){
        const other=pair.find(id=>id!=='kavel');
        const match=pair.includes('kavel')&&reasons[other];
        keep.hidden=!match||!!K.bevis;
        for(const b of list.children)b.setAttribute('aria-pressed',pair.includes(b.value));
        result.textContent=pair.length<2?(pair.length?'Välj ett spår till.':''):
          match|| (pair.includes('kniv')?'Kniven berättar vad Tyke åt till frukost. Vems märke sitter under runorna?':
          pair.includes('kalk')?'Silvret kan förklara ett motiv. Men vem kunde rista orden?':
          'Båda spåren gäller Gunnar. Jämför ett av dem med det som stod i dörren.');
      }
      list.replaceChildren();
      for(const [id,[title,text]] of Object.entries(traces)){
        if(!K.spar[id])continue;
        const b=document.createElement('button');
        b.value=id;b.innerHTML='<b>'+title+'</b>'+text;
        b.onclick=()=>{
          pair=pair.includes(id)?pair.filter(k=>k!==id):[...pair.slice(-1),id];
          update();
          if(pair.length===2)(keep.hidden?result:keep).scrollIntoView({block:'nearest'});
        };
        list.append(b);
      }
      $('caseTip').textContent=K.bevis?'Mitt försvar inför tinget · '+reasons[K.bevis]:
        list.children.length<2?'Leta efter ett andra spår vid sjön.':'Välj två spår som talar för Gunnar, Grims son.';
      keep.onclick=()=>{
        K.bevis=pair.find(id=>id!=='kavel');
        save();tone(493,.4);ui();journal();
        $('journalGoal').textContent='Nu: '+$('goal').textContent;
        $('journal').scrollTop=0;
      };
      if(K.bevis)pair=['kavel',K.bevis];
      update();
    }
    return {inspect,journal};
  }
  return {create};
})();
